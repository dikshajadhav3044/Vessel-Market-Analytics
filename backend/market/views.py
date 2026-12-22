
from rest_framework.decorators import (
    api_view,
    permission_classes,
    action
)
from rest_framework.permissions import IsAuthenticated
from rest_framework import viewsets
from rest_framework.response import Response
from django.db.models import Avg, Count, F, Sum

from .models import Vessel, Region, DailyPerformance
from .serializers import (
    VesselSerializer,
    RegionSerializer,
    DailyPerformanceSerializer
)
from .permissions import AdminWriteUserRead


class VesselViewSet(viewsets.ModelViewSet):
    queryset = Vessel.objects.all()
    serializer_class = VesselSerializer
    permission_classes = [AdminWriteUserRead]


class RegionViewSet(viewsets.ModelViewSet):
    queryset = Region.objects.all()
    serializer_class = RegionSerializer
    permission_classes = [AdminWriteUserRead]


class DailyPerformanceViewSet(viewsets.ModelViewSet):

    queryset = DailyPerformance.objects.select_related(
        'vessel', 'region'
    ).all()

    serializer_class = DailyPerformanceSerializer
    permission_classes = [AdminWriteUserRead]

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)

    @action(detail=False, methods=['get'])
    def analytics(self, request):

        queryset = self.get_queryset()

        # Dashboard filters
        vessel = request.query_params.get('vessel')
        region = request.query_params.get('region')
        start_date = request.query_params.get('start_date')
        end_date = request.query_params.get('end_date')

        if vessel:
            queryset = queryset.filter(vessel_id=vessel)

        if region:
            queryset = queryset.filter(region_id=region)

        if start_date:
            queryset = queryset.filter(date__gte=start_date)

        if end_date:
            queryset = queryset.filter(date__lte=end_date)

        # Average rates
        averages = queryset.aggregate(
            avg_market=Avg('market_rate'),
            avg_hire=Avg('hire_rate')
        )

        avg_market = float(averages['avg_market'] or 0)
        avg_hire = float(averages['avg_hire'] or 0)

        difference = avg_hire - avg_market

        performance_percentage = (
            (difference / avg_market) * 100
            if avg_market > 0 else None
        )

        # Individual vessel analytics
        vessel_performance = queryset.values(
            'vessel_id',
            'vessel__name'
        ).annotate(
            avg_market_rate=Avg('market_rate'),
            avg_hire_rate=Avg('hire_rate'),
            total_records=Count('id')
        ).order_by('vessel__name')

        # Daily average trend analytics
        daily_trends = queryset.values(
            'date'
        ).annotate(
            avg_market_rate=Avg('market_rate'),
            avg_hire_rate=Avg('hire_rate'),
            total_records=Count('id')
        ).order_by('date')

        trend_data = []

        for item in daily_trends:

            market = float(item['avg_market_rate'] or 0)
            hire = float(item['avg_hire_rate'] or 0)

            daily_difference = hire - market

            daily_percentage = (
                (daily_difference / market) * 100
                if market > 0 else None
            )

            trend_data.append({
                'date': item['date'].isoformat(),
                'market_rate': round(market, 2),
                'hire_rate': round(hire, 2),
                'difference': round(daily_difference, 2),
                'performance_percentage': (
                    round(daily_percentage, 2)
                    if daily_percentage is not None
                    else None
                ),
                'total_records': item['total_records']
            })

        # Aggregated performance across all vessels
        # Retain region and date filters
        aggregated_queryset = self.get_queryset()

        if region:
            aggregated_queryset = aggregated_queryset.filter(
                region_id=region
            )

        if start_date:
            aggregated_queryset = aggregated_queryset.filter(
                date__gte=start_date
            )

        if end_date:
            aggregated_queryset = aggregated_queryset.filter(
                date__lte=end_date
            )

        aggregated_daily = aggregated_queryset.values(
            'date'
        ).annotate(
            market_rate_sum=Sum('market_rate'),
            hire_rate_sum=Sum('hire_rate'),
            total_records=Count('id'),
            vessel_count=Count('vessel_id', distinct=True)
        ).order_by('date')

        aggregated_trends = []

        for item in aggregated_daily:

            market_sum = item['market_rate_sum']
            hire_sum = item['hire_rate_sum']

            aggregated_trends.append({
                'date': item['date'].isoformat(),
                'market_rate_sum': float(market_sum),
                'hire_rate_sum': float(hire_sum),
                'difference': float(hire_sum - market_sum),
                'total_records': item['total_records'],
                'vessel_count': item['vessel_count']
            })

        # Selected vessel details
        # HS code is only returned to Office Admins
        selected_vessel = None

        if vessel:
            vessel_object = Vessel.objects.filter(
                id=vessel
            ).first()

            if vessel_object:
                selected_vessel = {
                    'id': vessel_object.id,
                    'name': vessel_object.name
                }

                if request.user.is_staff:
                    selected_vessel['hs_code'] = (
                        vessel_object.hs_code
                    )

        # Final analytics response
        return Response({
            'total_vessels': Vessel.objects.count(),

            'total_regions': Region.objects.count(),

            'total_records': queryset.count(),

            'average_market_rate': round(avg_market, 2),

            'average_hire_rate': round(avg_hire, 2),

            'rate_difference': round(difference, 2),

            'performance_percentage': (
                round(performance_percentage, 2)
                if performance_percentage is not None
                else None
            ),

            'above_market': queryset.filter(
                hire_rate__gt=F('market_rate')
            ).count(),

            'below_market': queryset.filter(
                hire_rate__lt=F('market_rate')
            ).count(),

            'at_market': queryset.filter(
                hire_rate=F('market_rate')
            ).count(),

            'vessel_performance': list(vessel_performance),

            'daily_trends': trend_data,

            'aggregated_trends': aggregated_trends,

            'selected_vessel': selected_vessel
        })


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def user_profile(request):

    return Response({
        'id': request.user.id,

        'username': request.user.username,

        'is_admin': request.user.is_staff,

        'role': (
            'Office Admin'
            if request.user.is_staff
            else 'Office User'
        )
    })
