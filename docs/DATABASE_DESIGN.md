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

## Bootstrap ownership

The postgres administrator owns finsight and installs vector in public on first
volume initialization. PUBLIC has no database privileges or schema creation.
The financial and knowledge login roles have CONNECT and own only their
namesake schemas. Each resolves its own objects first, then shared extension
types. Neither inherits the other. No application tables exist yet.

Day 2 should define organization keys, tenant-scoped constraints, journal lines,
currency precision, idempotency keys and evidence provenance. Django migrations
own financial DDL. Keep knowledge DDL separate. Split schema owners from
runtime DML roles before granting application access to sensitive records.
