import uuid

from django.contrib.auth.models import AbstractUser, Group
from django.db import models as m
from django.db.models import F, Q


def fk(target, **kwargs):
    return m.ForeignKey(target, on_delete=m.PROTECT, **kwargs)


def unique(*fields):
    return m.UniqueConstraint(
        fields=fields, name="%(class)s_" + "_".join(fields) + "_uq"
    )


def check(name, rule):
    return m.CheckConstraint(condition=rule, name="%(class)s_" + name)


def money(**kwargs):
    return m.DecimalField(max_digits=20, decimal_places=4, **kwargs)


def state(*values):
    return m.CharField(
        max_length=20, choices=[(v, v) for v in values], default=values[0]
    )


class User(AbstractUser):
    pass


class Organization(m.Model):
    id = m.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = m.CharField(max_length=160)
    status = state("active", "suspended", "archived")

    class Meta:
        constraints = (
            check("status", Q(status__in=["active", "suspended", "archived"])),
        )


class Scoped(m.QuerySet):
    def for_org(self, organization):
        return self.filter(organization=organization)


class Tenant(m.Model):
    organization = fk(Organization)
    objects = Scoped.as_manager()

    class Meta:
        abstract = True
        constraints = (unique("organization", "id"),)


class OrganizationMembership(Tenant):
    user = fk(User)
    role = fk(Group)
    status = state("invited", "active", "disabled")

    class Meta(Tenant.Meta):
        constraints = Tenant.Meta.constraints + (
            unique("organization", "user"),
            check("status", Q(status__in=["invited", "active", "disabled"])),
        )


class Currency(m.Model):
    code = m.CharField(primary_key=True, max_length=3)
    minor_units = m.PositiveSmallIntegerField()

    class Meta:
        constraints = (check("valid", Q(code__regex="^[A-Z]{3}$", minor_units__lte=4)),)


class FiscalPeriod(Tenant):
    start = m.DateField()
    end = m.DateField()

    class Meta(Tenant.Meta):
        constraints = Tenant.Meta.constraints + (
            check("dates", Q(start__lte=F("end"))),
        )


class FinancialAccount(Tenant):
    code = m.CharField(max_length=32)
    name = m.CharField(max_length=120)
    parent = fk("self", null=True)
    kind = state("asset", "liability", "equity", "revenue", "expense")

    class Meta(Tenant.Meta):
        constraints = Tenant.Meta.constraints + (
            unique("organization", "code"),
            check(
                "kind",
                Q(kind__in=["asset", "liability", "equity", "revenue", "expense"]),
            ),
            check("parent", ~Q(parent=F("id"))),
        )


class Counterparty(Tenant):
    name = m.CharField(max_length=160)


class ImportBatch(Tenant):
    source = m.CharField(max_length=80)
    digest = m.CharField(max_length=64)

    class Meta(Tenant.Meta):
        constraints = Tenant.Meta.constraints + (
            unique("organization", "source", "digest"),
        )


class ImportRecord(Tenant):
    batch = fk(ImportBatch)
    row = m.PositiveIntegerField()

    class Meta(Tenant.Meta):
        constraints = Tenant.Meta.constraints + (
            unique("batch", "row"),
            check("row", Q(row__gt=0)),
        )


class FinancialTransaction(Tenant):
    record = fk(ImportRecord, null=True)
    external_id = m.CharField(max_length=120)
    counterparty = fk(Counterparty)
    date = m.DateField()
    currency = fk(Currency)
    amount = money()
    description = m.CharField(max_length=160)

    class Meta(Tenant.Meta):
        indexes = (m.Index(fields=["organization", "date"]),)
        constraints = Tenant.Meta.constraints + (
            unique("organization", "external_id"),
            unique("record"),
            check("amount", ~Q(amount=0)),
            check("key", ~Q(external_id="")),
        )


class JournalEntry(Tenant):
    period = fk(FiscalPeriod)
    source = fk(FinancialTransaction, null=True)
    currency = fk(Currency)
    date = m.DateField()
    status = state("draft", "pending", "posted", "reversed")
    revision = m.PositiveBigIntegerField(default=0)

    class Meta(Tenant.Meta):
        indexes = (m.Index(fields=["organization", "status", "date"]),)
        constraints = Tenant.Meta.constraints + (
            unique("source"),
            check("state", Q(status__in=["draft", "pending", "posted", "reversed"])),
        )


class JournalLine(Tenant):
    entry = fk(JournalEntry, related_name="lines")
    account = fk(FinancialAccount)
    debit = money(default=0)
    credit = money(default=0)

    class Meta:
        constraints = (
            check("side", Q(debit__gt=0, credit=0) | Q(credit__gt=0, debit=0)),
        )


class Budget(Tenant):
    period = fk(FiscalPeriod)
    currency = fk(Currency)

    class Meta(Tenant.Meta):
        constraints = Tenant.Meta.constraints + (
            unique("organization", "period", "currency"),
        )


class BudgetLine(Tenant):
    budget = fk(Budget)
    account = fk(FinancialAccount)
    amount = money()

    class Meta:
        constraints = (unique("budget", "account"), check("positive", Q(amount__gt=0)))


class AuditEvent(Tenant):
    actor = fk(OrganizationMembership)
    action = m.CharField(max_length=64)
    resource_type = m.CharField(max_length=48)
    resource_id = m.CharField(max_length=64)
    timestamp = m.DateTimeField(auto_now_add=True)
    correlation_id = m.UUIDField(default=uuid.uuid4)

    class Meta:
        indexes = (m.Index(fields=["organization", "timestamp"]),)


class ApprovalRequest(Tenant):
    entry = fk(JournalEntry)
    requester = fk(OrganizationMembership)
    created = m.DateTimeField(auto_now_add=True)
    status = state("pending", "approved", "rejected", "cancelled")
    correlation_id = m.UUIDField(default=uuid.uuid4)

    class Meta(Tenant.Meta):
        indexes = (m.Index(fields=["organization", "status"]),)
        constraints = Tenant.Meta.constraints + (
            check(
                "status", Q(status__in=["pending", "approved", "rejected", "cancelled"])
            ),
            m.UniqueConstraint(
                fields=["entry"],
                condition=Q(status="pending"),
                name="one_pending_request",
            ),
        )


class ApprovalDecision(Tenant):
    request = fk(ApprovalRequest)
    reviewer = fk(OrganizationMembership)
    approved = m.BooleanField()
    created = m.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = (unique("request", "reviewer"),)
