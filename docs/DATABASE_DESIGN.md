# Financial integrity

Mandatory engineering rules:

- Use Decimal and PostgreSQL NUMERIC for authoritative monetary calculations.
- Implement balanced double-entry accounting.
- Require equal debits and credits before posting.
- Preserve immutable posted journal entries.
- Use reversal entries for corrections.
- Prevent duplicate imports.
- Use database transactions and concurrency controls.
- Require appropriate human approvals.
- Keep currencies explicit.
- Never silently combine different currencies.
- Maintain financial auditability.

## Physical catalog

Each financial table belongs to financial_owner. Django models use the
core_ prefix and lowercase model names. An unmarked PK is an identity
integer (bigint for application models). T means a required organization_id
FK to core_organization. Other FK columns use the suffix _id. Optional
references are marked ?. Tenant links also match the parent organization
through composite FKs on (organization_id,id). Tenant parents therefore
have a unique pair in addition to their primary key.

| Financial table | Purpose and keys | Integrity rules |
|---|---|---|
| core_user | Global AbstractUser identity | Unique username, Django password hashing |
| core_organization | Tenant root, UUID PK | active, suspended or archived |
| core_organizationmembership | T, user to core_user, role to auth_group | Unique tenant/user, fixed identity, invited/active/disabled |
| core_currency | Global denomination, code PK | Three uppercase letters, 0–4 minor units |
| core_fiscalperiod | T, inclusive accounting window | Start ≤ end, immutable dates, no overlap per tenant |
| core_financialaccount | T, parent? self FK for chart hierarchy | Unique tenant/code, five account kinds, fixed classification and parent, no self-parent |
| core_counterparty | T, named trading party | Reusable per tenant |
| core_importbatch | T, file provenance | Unique tenant/source/digest |
| core_importrecord | T, batch to importbatch | Unique positive row number per batch |
| core_financialtransaction | T, counterparty, currency, record? to importrecord | Signed nonzero source amount, unique tenant/external_id and at most one transaction per record, immutable |
| core_journalentry | T, period, currency, source? to financialtransaction | At most one per source, matching currency, date inside period, status and revision guards |
| core_journalline | T, entry to journalentry, account | Exactly one positive side, other zero, entry supplies currency |
| core_budget | T, period and currency | Unique tenant/period/currency, fixed terms |
| core_budgetline | T, budget and account | Unique allocation per account, positive amount in budget currency |
| core_auditevent | T, actor to membership, action, timestamp and correlation UUID | Append only. Resource type and ID are descriptive, not a polymorphic FK |
| core_approvalrequest | T, requester to membership, entry | One pending request per entry, immutable target/requester, correlation UUID |
| core_approvaldecision | T, request and reviewer membership | One boolean decision per reviewer/request, no self-review, append only |
| auth_group | Global role definitions | Unique name, seven initial groups |
| auth_permission | Permission, content_type to django_content_type | Unique type/codename |
| auth_group_permissions | Group and permission FKs | Unique pair |
| core_user_groups | User and group FKs | Unique global pair, never infer tenant rights from here |
| core_user_user_permissions | User and permission FKs | Unique global pair |
| django_content_type | ORM model registry | Unique app_label/model |
| django_migrations | Applied Django migration history | App, name and applied timestamp, controlled by migration executor |

The account hierarchy supplies reporting categories. Separate categorization
has no Day 2 business requirement. Delete protection uses PROTECT plus
database FKs. No cascading deletion of posted records is supported.

### Knowledge tables

Each belongs to knowledge_owner. Except for schema_version and document_access,
each has a generated UUID id PK. All five application tables carry organization_id
and created_at/updated_at with automatic update triggers. Child FKs include
organization_id. Root and access references use constrained financial keys.

| Knowledge table | Purpose and foreign keys | Other constraints |
|---|---|---|
| data_source | Origin, organization to financial.core_organization | Nonempty reference unique per tenant, unique tenant/id |
| document | Version of source material, source_id to data_source | Unique tenant/source/reference/version, positive version, lowercase SHA-256 hex, queued/processing/ready/failed, unique tenant/id |
| document_access | Read allowlist, document and financial membership | PK tenant/document/membership, absent grants mean deny in future retrieval |
| document_chunk | Citation text with page/section, document FK | Unique tenant/document/ordinal, zero-based, optional positive page, nonempty body, unique tenant/id |
| embedding | Vector for chunk FK and model | One per tenant/chunk/model, nonempty model, nonzero vector(384), dimensions=384 |
| schema_version | SQL version registry | Integer version PK, applied timestamp |

### Money and ledger

Use Decimal, NUMERIC(20,4), up to 16 integral digits. Reject NaN and
values not representable at the currency scale after storage conversion.
Before submission, validate finite Decimal inputs and reject excess precision.
PostgreSQL can round beyond four fractional digits before checks. For derived
amounts use ROUND_HALF_EVEN once at the currency boundary and retain the
original input separately. No exchange rates or implicit currency aggregation.

A source transaction describes an imported or manual observation. Only
posted journal lines drive reporting. A transaction cannot feed two entries.
Namespaced external keys must be stable across batches. A draft can move to
pending and return for revision. Pending lines are frozen. Direct posted inserts
and all runtime posting are blocked. The owner-only sample transition from
pending to posted requires at least two lines and equal totals. The line trigger
updates the draft header revision to serialize edits against status changes.
Posted headers and lines cannot be changed or deleted. Reversed is reserved
and cannot yet be assigned.

Day 4 must add a narrow posting service in one atomic transaction. Lock the
header FOR UPDATE, verify tenant and approver permissions, period, source,
currency, lines and latest approved revision, recompute both sums, write an
audit event and post once. Retry serialization failures as whole transactions.
Corrections need a linked equal-and-opposite posting, leaving the original
immutable. This design still needs concurrent load tests and authorization.

Requests start pending. Future service code must enforce transitions to
approved, rejected or cancelled, require an active independent reviewer,
check authority and invalidate stale approvals. The DB enforces the state
vocabulary, reviewer uniqueness and requester separation, not the full workflow.
Audit payloads have no arbitrary JSON. Use opaque references and action codes
only. Never store document text, passwords or tokens there.

### Query planning

Tenant-first unique keys cover account code, external ID and membership
lookups. Date indexes support transaction ranges and journal status/date
ordering. Approval queues, audit timelines and document processing use
tenant plus status or timestamp. A GiST exclusion index rejects overlapping
periods. The test EXPLAIN plans used index scans for journal status/date
and ordered document chunks. Small fixture plans do not predict production
latency. Exact cosine search is the reference path. Filter tenant, allowed
documents and model first. Benchmark HNSW recall and memory against IVFFlat
training and maintenance costs when the corpus grows. For incompatible
dimensions introduce a new typed column/table, re-embed and validate before
switching readers. Never compare vectors from different model versions.
