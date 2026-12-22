
import os
import django
import random
import math

from datetime import timedelta
from decimal import Decimal

os.environ.setdefault(
    'DJANGO_SETTINGS_MODULE',
    'market_backend.settings'
)

django.setup()

from django.utils import timezone
from django.db import transaction
from django.contrib.auth import get_user_model
from market.models import Vessel, Region, DailyPerformance

random.seed(42)

vessels = list(Vessel.objects.order_by('id'))
regions = list(Region.objects.order_by('id'))

admin = get_user_model().objects.filter(
    is_staff=True
).first()

if not vessels or not regions or not admin:
    raise SystemExit(
        'Vessels, regions and an admin account are required.'
    )

today = timezone.localdate()

created_count = 0
skipped_count = 0

with transaction.atomic():

    for day in range(30):

        date = today - timedelta(days=29 - day)

        for index, vessel in enumerate(vessels):

            region = regions[
                (index + day // 7) % len(regions)
            ]

            base_rate = 15000 + index * 2000

            market_rate = round(
                base_rate
                + math.sin(day / 4) * 1800
                + random.randint(-800, 800),
                2
            )

            performance = random.uniform(-0.18, 0.20)

            if day % 10 == 0:
                performance = 0

            hire_rate = round(
                market_rate * (1 + performance),
                2
            )

            record, created = (
                DailyPerformance.objects.get_or_create(
                    vessel=vessel,
                    region=region,
                    date=date,
                    defaults={
                        'market_rate': Decimal(str(market_rate)),
                        'hire_rate': Decimal(str(hire_rate)),
                        'created_by': admin
                    }
                )
            )

            if created:
                created_count += 1
            else:
                skipped_count += 1

print('\nDemo data generation completed!')
print('Vessels:', len(vessels))
print('Regions:', len(regions))
print('New records:', created_count)
print('Existing records skipped:', skipped_count)
print('Total records:', DailyPerformance.objects.count())
