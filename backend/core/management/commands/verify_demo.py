import unittest
from decimal import Decimal

from django.core.management.base import BaseCommand, CommandError
from django.db import IntegrityError, connection, transaction
from django.db.models import Sum

from core import models as m


class LedgerTests(unittest.TestCase):
    def setUp(self):
        self.assertTrue(connection.settings_dict["NAME"].startswith("test_"))
        block = transaction.atomic()
        block.__enter__()
        self.addCleanup(block.__exit__, None, None, None)
        self.addCleanup(transaction.set_rollback, True)
        self.a, self.b = m.Organization.objects.order_by("id")
        self.period = m.FiscalPeriod.objects.get(organization=self.a)
        self.cash = m.FinancialAccount.objects.for_org(self.a).get(code="100")
        self.member = m.OrganizationMembership.objects.get(organization=self.a)
        self.other = m.OrganizationMembership.objects.get(organization=self.b)
        self.entry = m.JournalEntry.objects.first()

    def reject(self, call):
        with self.assertRaises(IntegrityError), transaction.atomic():
            call()

    def draft(self):
        return m.JournalEntry.objects.create(
            organization=self.a,
            period=self.period,
            currency_id="USD",
            date="2026-04-01",
        )

    def line(self, entry, debit, credit, account=None):
        return m.JournalLine.objects.create(
            organization=self.a,
            account=account or self.cash,
            entry=entry,
            debit=Decimal(debit),
            credit=Decimal(credit),
        )

    def test_membership(self):
        self.assertFalse(self.member.user.has_usable_password())
        self.assertEqual(m.Group.objects.count(), 7)
        m.OrganizationMembership.objects.create(
            organization=self.b, user=self.member.user, role=self.member.role
        )
        self.reject(
            lambda: m.OrganizationMembership.objects.create(
                organization=self.a, user=self.member.user, role=self.member.role
            )
        )

    def test_account_scope(self):
        self.assertEqual(m.FinancialAccount.objects.for_org(self.a).count(), 3)
        self.reject(
            lambda: m.FinancialAccount.objects.create(
                organization=self.a, code="100", name="duplicate"
            )
        )
        self.reject(
            lambda: m.FinancialAccount.objects.create(
                organization=self.b, code="900", name="foreign", parent=self.cash
            )
        )

    def test_precision(self):
        draft = self.draft()
        line = self.line(draft, "12345678901234.57", 0)
        line.refresh_from_db()
        self.assertEqual(line.debit, Decimal("12345678901234.5700"))
        self.reject(lambda: self.line(draft, "0.001", 0))

    def test_invalid_sides(self):
        draft = self.draft()
        for debit, credit in ((0, 0), (1, 1), (-1, 0), (0, -1)):
            self.reject(
                lambda debit=debit, credit=credit: self.line(draft, debit, credit)
            )

    def test_tenant(self):
        draft = self.draft()
        foreign = m.FinancialAccount.objects.for_org(self.b).first()
        self.reject(lambda: self.line(draft, 100, 0, foreign))
        self.reject(
            lambda: m.AuditEvent.objects.create(
                organization=self.a,
                actor=self.other,
                action="read",
                resource_type="test",
                resource_id="1",
            )
        )

    def test_import(self):
        item = m.FinancialTransaction.objects.first()
        item.pk = None
        item.record = None
        self.reject(lambda: item.save(force_insert=True))
        batch = m.ImportBatch.objects.get()
        batch.pk = None
        self.reject(lambda: batch.save(force_insert=True))

    def test_period(self):
        for start, end in [("2027-02-01", "2027-01-01"), ("2026-12-31", "2027-01-31")]:
            self.reject(
                lambda start=start, end=end: m.FiscalPeriod.objects.create(
                    organization=self.a, start=start, end=end
                )
            )
        self.reject(
            lambda: m.JournalEntry.objects.create(
                organization=self.a,
                period=self.period,
                currency_id="USD",
                date="2027-01-01",
            )
        )

    def test_budget(self):
        line = m.BudgetLine.objects.first()
        for amount in (0, -1, Decimal("1.001")):
            self.reject(
                lambda amount=amount: m.BudgetLine.objects.filter(pk=line.pk).update(
                    amount=amount
                )
            )
        line.pk = None
        self.reject(lambda: line.save(force_insert=True))

    def test_balance_guard(self):
        entry = self.draft()
        self.line(entry, 1, 0)
        qs = m.JournalEntry.objects.filter(pk=entry.pk)
        qs.update(status="pending")
        self.reject(lambda: qs.update(status="posted"))
        self.reject(lambda: self.line(entry, 0, 1))

    def test_history(self):
        self.reject(
            lambda: m.JournalEntry.objects.filter(pk=self.entry.pk).update(
                status="draft"
            )
        )
        self.reject(lambda: self.entry.lines.update(debit=0))
        self.reject(lambda: self.entry.lines.all().delete())
        self.reject(lambda: self.line(self.entry, 5, 0))

    def test_audit(self):
        event = m.AuditEvent.objects.create(
            organization=self.a,
            actor=self.member,
            action="view",
            resource_type="entry",
            resource_id=str(self.entry.pk),
        )
        self.reject(
            lambda: m.AuditEvent.objects.filter(pk=event.pk).update(action="changed")
        )
        self.reject(event.delete)

    def test_approvals(self):
        draft = self.draft()
        request = m.ApprovalRequest.objects.create(
            organization=self.a, requester=self.member, entry=draft
        )
        for reviewer in (self.member, self.other):
            self.reject(
                lambda reviewer=reviewer: m.ApprovalDecision.objects.create(
                    organization=self.a,
                    request=request,
                    reviewer=reviewer,
                    approved=True,
                )
            )

    def test_repeat_seed(self):
        self.assertEqual(
            [
                model.objects.count()
                for model in (
                    m.User,
                    m.OrganizationMembership,
                    m.FinancialAccount,
                    m.Counterparty,
                    m.Budget,
                    m.BudgetLine,
                    m.ImportBatch,
                    m.ImportRecord,
                    m.FinancialTransaction,
                    m.JournalEntry,
                    m.JournalLine,
                )
            ],
            [2, 2, 6, 2, 2, 2, 1, 5, 5, 5, 10],
        )

    def test_totals(self):
        lines = m.JournalLine.objects.for_org(self.a).filter(
            entry__status="posted", entry__currency_id="USD"
        )
        for entry in m.JournalEntry.objects.all():
            sums = entry.lines.aggregate(d=Sum("debit"), c=Sum("credit"))
            self.assertEqual(sums["d"], sums["c"])
        income = lines.filter(account__kind="revenue").aggregate(s=Sum("credit"))["s"]
        expense = lines.filter(account__kind="expense").aggregate(s=Sum("debit"))["s"]
        cash = lines.filter(account=self.cash).aggregate(
            d=Sum("debit"), c=Sum("credit")
        )
        self.assertEqual(
            (income, expense, cash["d"] - cash["c"], expense * 100 / income),
            (40000, 15000, 25000, Decimal("37.5")),
        )


class Command(BaseCommand):
    def handle(self, *args, **options):
        result = unittest.TextTestRunner(verbosity=2).run(
            unittest.defaultTestLoader.loadTestsFromTestCase(LedgerTests)
        )
        if not result.wasSuccessful():
            raise CommandError("Financial checks failed")
