
from django.urls import path, include
from rest_framework.routers import DefaultRouter

from .views import (
    VesselViewSet,
    RegionViewSet,
    DailyPerformanceViewSet,
    user_profile
)

router = DefaultRouter()

router.register('vessels', VesselViewSet)
router.register('regions', RegionViewSet)
router.register('performance', DailyPerformanceViewSet)

urlpatterns = [
    path('profile/', user_profile, name='user_profile'),
    path('', include(router.urls)),
]
