# Database permissions

PostgreSQL has one database, finsight. All four application principals
receive CONNECT. PUBLIC lacks database privileges and CREATE on public.
The public schema provides shared vector and btree_gist extensions.
Search paths put the principal's own schema before public. PostgreSQL
implicitly checks pg_catalog first. No application role has TEMP, database
CREATE, superuser, bypass RLS or role administration rights.

| Principal | Login and scope | Rights |
|---|---|---|
| postgres | Local operator via db container | Bootstrap roles, database, extensions, grants, backup and recovery |
| financial_owner | NOLOGIN | Owns financial and Django objects. No knowledge access |
| knowledge_owner | NOLOGIN | Owns knowledge SQL objects. USAGE on financial and REFERENCES only on organization(id) and membership(organization_id,id) |
| migrate_random | Generated per script, 10-minute password lifetime | Temporary financial_owner membership and target connection. Django assumes owner role. Removed on normal exit |
| financial | Django login, USAGE financial | Read listed financial business and identity tables, restricted writes below |
| knowledge | FastAPI login, USAGE knowledge | Read five knowledge tables, insert sources, documents, chunks and embeddings, update document status only |

Neither runtime owns schema objects, inherits the migration owners, can
change migration history or can use the other application schema. Neither
can CREATE, TRUNCATE or administer privileges. Identity columns generate keys
without general sequence grants. No automatic runtime grants on future objects.
Owner default function EXECUTE is revoked from PUBLIC. Review all new grants.

| Financial tables | Runtime privileges beyond SELECT |
|---|---|
| Organizations, memberships, users, role and permission tables, content types, currencies and periods | None |
| Audit events, source transactions, import batches and records | INSERT |
| Accounts and counterparties | INSERT and UPDATE name |
| Journal headers | INSERT excluding id and revision, UPDATE status only |
| Approval requests and decisions | None until authorized workflows exist |
| Budgets | INSERT |
| Journal and budget lines | INSERT, DELETE and UPDATE account plus amounts only |
| django_migrations, knowledge.schema_version | No runtime access including SELECT |

See db/grants.sql for exact table names. Knowledge references never grant
financial SELECT or mutation. Direct ACL changes require an authorized
operator until an access-management interface exists. The operator must
trust the Compose host. The script passes the short-lived password over
stdin to a dedicated manage.py process, never to the web process or frontend.
Do not enable shell tracing or statement logging of credentials. Use a
dedicated isolated migration runner and managed secrets before deployment.

db/grants.sql reconciles application table grants on each migration.
All trigger functions pin pg_catalog first, their own schema next and
pg_temp last. The only SECURITY DEFINER function is financial.guard_line.
Its fixed SQL increments revisions on draft headers only and runs as
financial_owner. Neither runtime has EXECUTE on any trigger function,
TRIGGER on tables or TEMP in the database. Approval writes are reserved
for a future authorized workflow. No direct runtime approval transitions.
