# FinSight AI engineering rules

Read docs/PROJECT_SPECIFICATION.md, ARCHITECTURE.md, DATABASE_DESIGN.md,
SECURITY_REQUIREMENTS.md, AI_ENGINE.md and API_CONTRACTS.md under docs before changes.
Treat their boundaries, financial integrity and governance rules as mandatory.
Follow DEVELOPMENT_ROADMAP.md one approved milestone at a time. Prioritize correctness.
Keep this file, README and the nine documents current. Record rationale in DECISIONS.md
and completed, pending, failed and blocked items separately in PROGRESS.md.

Django alone owns identity, organization permissions, money, approvals and audit.
Use Decimal and NUMERIC, explicit currencies, atomic balanced double entries,
immutable postings, reversals, concurrency guards and idempotent imports.
No payments, transfers or autonomous decisions. FastAPI uses authorized read-only
financial interfaces. Filter evidence before retrieval. Require cited structured
answers and approved deterministic tools. Never run generated SQL or JavaScript.
Next.js receives no internal secrets. Use synthetic data only. Never commit credentials,
personal information or real financial data. Pin dependencies and update locks.
Run README checks, inspect the diff and report evidence with PASS, FAIL or BLOCKED.
Do not invent results. Defer detailed design until prototype references are available.

Check remote base before editing. Day 1 starts at 8f803c8 on work. Proposed head
codex/day-1-project-foundation targets feature/project-foundation, then separate
reviews into develop and main. Never edit main or develop directly, force push,
delete branches, merge or deploy. Obtain owner review and explicit approval before
publishing, opening a PR or starting the next milestone.

Enforce organization isolation, role checks and human approvals in Django.
Restrict database roles to owned schemas. Protect against injection, CSRF,
XSS and malicious document instructions. Never fabricate figures or silently
combine currencies. Require explicit insufficient-evidence responses.
Use accessible, responsive light and dark interfaces with reduced motion.
Keep TLS verification enabled and local image overrides out of publication.

For Day 2 the reviewed base is feature/database-engineering at 947bd28.
Keep changes local on codex/day-2-database-engineering until owner approval.
Follow docs/DATABASE_MIGRATIONS.md and DATABASE_PERMISSIONS.md. Test clean
and upgrade paths on disposable PostgreSQL databases with scripts/database.sh
test. Never reset volumes or run fixture rollback against persistent data.
Keep migration credentials out of runtime settings. Membership role checks
must precede tenant queries. Never count source and journal amounts together.
