# Security and governance

Implement the following throughout the development lifecycle:

- Backend-enforced authentication and authorization.
- Organization-level data isolation.
- Role-based access control.
- Permission filtering before document retrieval.
- Least-privilege database access.
- Secure secret management.
- Input validation.
- Protection against SQL injection, XSS and CSRF.
- Protection against document-based prompt injection.
- Restricted read-only AI financial tools.
- Audit logging.
- Synthetic financial data for demonstrations.

Never commit credentials, API keys, personal information or real confidential financial data.

## Day 2 implemented boundary

Composite keys block cross-organization links. The knowledge runtime cannot
read or write financial tables. A Django queryset such as
`JournalEntry.objects.for_org(authorized_org)` filters by tenant. Resolve that
organization from an active membership on the server before any business query.
Django groups define permission bundles. Evaluate the role on that membership,
never union roles across tenants. The seven groups are definitions only.
System-wide powers must require an explicit system policy. No membership
automatically grants superuser rights.

RLS is deferred until the request and worker identity model exists. Runtime
logins can still read across tenants in their own schema. Missing filters can
leak data. Before real data, require fail-closed authorization, evaluate FORCE
ROW LEVEL SECURITY using a transaction-local validated tenant with pooling
and worker tests, and restrict raw SQL. Document access rows are metadata.
A future retriever must require active membership and matching grants before
similarity ranking. Do not expose unfiltered vector results.

Append-only triggers and role grants protect ordinary writers. Administrators
can modify database objects. External tamper-evident logging and mandatory
audit generation for every financial operation remain future work.

Authenticated organization isolation is a mandatory Day 3 release gate.
Runtime roles can currently read across organizations in their own schemas.
The Day 2 ACL denies direct runtime approval writes and protects trigger-managed
revisions. These controls do not authorize callers or verify claimed actors.
Validate monetary scale before persistence. Posting and reversal services and
concurrent posting stress tests are pending. Vector dimension 384 is provisional.
