from datetime import date
from decimal import Decimal
from uuid import UUID

from django.contrib.auth.models import Group
from django.core.management.base import BaseCommand, CommandError
from django.db import transaction

from core import models as m

SAMPLES = (
    ("Customer payment", 25000),
    ("Service revenue", 15000),
    ("Salaries", -8000),
    ("Rent", -2000),
    ("Supplier payment", -5000),
)


class Command(BaseCommand):
    help = "Load fictional recognized receipts and expenses for a demo database"

    @transaction.atomic
    def handle(self, *args, **options):
        usd, _ = m.Currency.objects.get_or_create(code="USD", minor_units=2)
        for n in (1, 2):
            org, _ = m.Organization.objects.get_or_create(
                id=UUID(int=n), name=f"Fictional Studio {n}"
            )
            user, new = m.User.objects.get_or_create(
                username=f"synthetic-studio-{n}", defaults={"is_active": False}
            )
            if new:
                user.set_unusable_password()
                user.save()
            if user.is_active or user.has_usable_password():
                raise CommandError("Demo username already in use")
            role, _ = Group.objects.get_or_create(name="Accountant")
            m.OrganizationMembership.objects.get_or_create(
                organization=org, user=user, role=role, status="active"
            )
            period, _ = m.FiscalPeriod.objects.get_or_create(
                organization=org, start=date(2026, 1, 1), end=date(2026, 12, 31)
            )
            accounts = {}
            for code, kind in [
                ("100", "asset"),
                ("400", "revenue"),
                ("500", "expense"),
            ]:
                accounts[kind], _ = m.FinancialAccount.objects.get_or_create(
                    organization=org, code=code, kind=kind, name=kind.title()
                )
            party, _ = m.Counterparty.objects.get_or_create(
                organization=org, name="Synthetic Trading"
            )
            budget, _ = m.Budget.objects.get_or_create(
                organization=org, period=period, currency=usd
            )
            m.BudgetLine.objects.get_or_create(
                organization=org,
                budget=budget,
                account=accounts["expense"],
                amount=Decimal(16000),
            )
            if n == 2:
                continue
            batch, _ = m.ImportBatch.objects.get_or_create(
                organization=org, source="demo", digest="a" * 64
            )
            for row, (label, amount) in enumerate(SAMPLES, 1):
                record, _ = m.ImportRecord.objects.get_or_create(
                    organization=org, batch=batch, row=row
                )
                source, _ = m.FinancialTransaction.objects.get_or_create(
                    organization=org,
                    record=record,
                    external_id=f"demo:{row}",
                    description=label,
                    amount=Decimal(amount),
                    date=date(2026, 1, row),
                    currency=usd,
                    counterparty=party,
                )
                entry, new = m.JournalEntry.objects.get_or_create(
                    organization=org,
                    source=source,
                    date=source.date,
                    currency=usd,
                    period=period,
                )
                if new:
                    debit, credit = (
                        ("asset", "revenue") if amount > 0 else ("expense", "asset")
                    )
                    for side, kind in [("debit", debit), ("credit", credit)]:
                        m.JournalLine.objects.create(
                            organization=org,
                            entry=entry,
                            account=accounts[kind],
                            **{side: abs(source.amount)},
                        )
                    for status in ("pending", "posted"):
                        entry.status = status
                        entry.save(update_fields=["status"])
