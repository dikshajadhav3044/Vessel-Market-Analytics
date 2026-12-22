
from django.contrib import admin
from .models import Vessel, Region, DailyPerformance


@admin.register(Vessel)
class VesselAdmin(admin.ModelAdmin):
    list_display = ('id', 'name', 'hs_code')
    search_fields = ('name', 'hs_code')
    list_per_page = 20


@admin.register(Region)
class RegionAdmin(admin.ModelAdmin):
    list_display = ('id', 'name')
    search_fields = ('name',)
    list_per_page = 20


@admin.register(DailyPerformance)
class DailyPerformanceAdmin(admin.ModelAdmin):
    list_display = (
        'id',
        'vessel',
        'region',
        'date',
        'market_rate',
        'hire_rate',
        'created_by'
    )

    list_filter = ('region', 'date')
    search_fields = ('vessel__name', 'region__name')
    date_hierarchy = 'date'
    list_per_page = 20
