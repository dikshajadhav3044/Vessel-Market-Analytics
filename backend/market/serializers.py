
from rest_framework import serializers
from .models import Vessel, Region, DailyPerformance


class VesselSerializer(serializers.ModelSerializer):

    class Meta:
        model = Vessel
        fields = [
            'id',
            'name',
            'hs_code'
        ]

    def get_fields(self):
        fields = super().get_fields()

        request = self.context.get('request')

        if (
            request is None
            or not request.user.is_authenticated
            or not request.user.is_staff
        ):
            fields.pop('hs_code', None)

        return fields


class RegionSerializer(serializers.ModelSerializer):

    class Meta:
        model = Region
        fields = [
            'id',
            'name'
        ]


class DailyPerformanceSerializer(serializers.ModelSerializer):

    vessel_name = serializers.CharField(
        source='vessel.name',
        read_only=True
    )

    region_name = serializers.CharField(
        source='region.name',
        read_only=True
    )

    class Meta:
        model = DailyPerformance

        fields = [
            'id',
            'vessel',
            'vessel_name',
            'region',
            'region_name',
            'date',
            'market_rate',
            'hire_rate',
            'created_by',
            'created_at',
        ]

        read_only_fields = [
            'created_by',
            'created_at',
        ]
