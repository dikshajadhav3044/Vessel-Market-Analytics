from django.db import models

# Create your models here.
from django.db import models
from django.core.validators import MinValueValidator
from django.conf import settings


class Vessel(models.Model):
    name = models.CharField(max_length=150)
    hs_code = models.CharField(max_length=50)

    def __str__(self):
        return self.name


class Region(models.Model):
    name = models.CharField(max_length=100, unique=True)

    def __str__(self):
        return self.name


class DailyPerformance(models.Model):
    vessel = models.ForeignKey(
        Vessel,
        on_delete=models.CASCADE
    )

    region = models.ForeignKey(
        Region,
        on_delete=models.CASCADE
    )

    date = models.DateField()

    market_rate = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        validators=[MinValueValidator(0)]
    )

    hire_rate = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        validators=[MinValueValidator(0)]
    )

    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True
    )

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['date']
        constraints = [
            models.UniqueConstraint(
                fields=['vessel', 'region', 'date'],
                name='unique_daily_performance'
            )
        ]

    def __str__(self):
        return f"{self.vessel} - {self.date}"