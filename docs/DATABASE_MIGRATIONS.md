# Database lifecycle

Use the repository root, Docker Compose v2 and OpenSSL. Use only trusted
source code. Run one migration operator at a time, outside serving traffic.
The application services do not automatically run schema changes.

## First installation and upgrade

1. For a fresh local installation run `sh scripts/init-env.sh` once. Keep the
   original ignored .env for an existing volume. Start with
   `docker compose up --build --wait`. db/init.sh creates runtime logins
   and vector on the first boot of an empty data directory.
2. On an existing volume, quiesce writes. Back up both schemas together.
   Use a protected location outside Git. Preserve role configuration and
   secret-manager references independently. Never overwrite a known good backup.
3. Run `sh scripts/database.sh migrate`. It verifies model consistency.
   Check the output for errors and role cleanup. Repeat to confirm no changes.
4. Run `sh scripts/check.sh` and `sh scripts/database.sh test`. Check application
   access before resuming traffic. Use `docker compose down` to stop while
   retaining the data volume.

Example backup and **isolated** restore for the same cluster with existing roles

```sh
umask 077
archive=$(mktemp /tmp/finsight.XXXXXXXX)
docker compose exec -T db pg_dump -U postgres -Fc finsight > "$archive"
recovery=restore_$(openssl rand -hex 8)
docker compose exec -T db createdb -T template0 -U postgres "$recovery"
docker compose exec -T db pg_restore --exit-on-error --single-transaction -U postgres -d "$recovery" < "$archive"
docker compose exec -T db psql -U postgres "$recovery" -c '\dn+' -c '\dx'
```

For real data, use encrypted durable storage and isolate the restore server
from application logins. Reapply database-level ACLs and connection settings,
check tenant counts, migration versions, balances, vector dimensions and
permissions. Switch traffic only after reconciliation and approval. Keep the
failed database for investigation. Never reset the persistent volume.

## Ordering and ownership

| Step | Effect |
|---|---|
| db/roles.sql and db/prepare.sql | Create NOLOGIN owners, create or transfer empty Day 1 schemas, install vector and btree_gist, restrict defaults |
| Django contenttypes and auth | Two content type and twelve auth migrations. AUTH_USER_MODEL selects core.User before the first migration |
| core.0001_initial | Identity, tenancy, financial, budget and governance models |
| core.0002_integrity | Tenant FKs, exclusion and finite checks, lifecycle and append-only triggers |
| core.0003_policies | Precision, source currency, immutable terms, seven Django groups |
| db/references.sql | Allow only the two cross-schema FK targets |
| ai/migrations/001_knowledge.sql | Knowledge tables, version ledger, vector storage and timestamps under knowledge_owner |
| db/grants.sql | Explicit runtime permissions |

The verified foundation had no Django tables. A financial.auth_user table
aborts preparation. Never fake migrations. If a different deployment contains
legacy users, freeze writes, back up, design an explicit ID, password hash,
membership and permission mapping, validate all dependency FKs on a restored
copy and obtain approval before cutover. That conversion is outside Day 2.

Each Django migration and the knowledge SQL migration have independent
transaction boundaries. Fix a failed step before rerunning. A temporary
migrate_* login is created for each operation. On abnormal termination
check pg_roles, disable orphan logins and review grants before cleanup.
The permanent owner roles never receive passwords.

## Test and rollback

The test command creates two uniquely named template0 databases in an
isolated development or CI cluster. It applies a fresh install, reverses the
knowledge tables with 001_down.sql, runs Django migrate core zero and reapplies
the schema. It separately restores Day 1's empty runtime-owned schemas via
db/day1_fixture.sql with the existing cluster logins. Each branch runs the
seed twice, then owner-level and runtime checks. Only databases created by
that command are dropped. Do not run this administrative test against production.

The down path removes business tables and data. It retains extensions, auth,
the knowledge version table and seeded group definitions to protect shared
resources. Never run it on valued data. Prefer a forward fix or recover a
verified backup. Fiscal history and append-only records must survive recovery.

## Optional demonstration

Only in an isolated demo installation run `sh scripts/database.sh seed-demo`.
The command uses deterministic identifiers. Never mix fixtures with customer
records. Users are inactive with unusable passwords. The first studio recognizes
USD 25,000 for Customer payment and USD 15,000 for Service revenue as income.
It recognizes Salaries 8,000, Rent 2,000 and Supplier payment 5,000 as expenses.
The second studio provides a separate tenant for rejection tests. The owner
creates balanced fixtures through a restricted transition. No live posting
API exists. Aggregate the first studio's posted lines only. Income is 40,000,
expenses 15,000, net cash movement 25,000 and expense/income 37.5 percent.
An opening balance is unspecified. The sources are evidence, never a second
set of amounts to sum.

### Qualification and interruption handling

Run the entire migrate command, including db/grants.sql, after restoring
a development database. This step reconciles runtime grants and trigger
settings and establishes the database default for journal revisions.
The launcher generates hex-only identifiers, creates a NOLOGIN principal
and uses psql's password prompt via stdin for client-side encryption.
The ten-minute expiration and membership are activated in one transaction.
On normal exit, command failure or handled termination, cleanup disables
login, clears the password, revokes membership and terminates remaining
sessions before dropping temporary resources. A host crash, SIGKILL or
unavailable PostgreSQL can prevent cleanup. Password expiration alone
does not end active sessions. A trusted administrator must check for
orphaned migration roles, revoke access and terminate their sessions before
restarting migrations. Keep backups outside Git and never publish an image.
