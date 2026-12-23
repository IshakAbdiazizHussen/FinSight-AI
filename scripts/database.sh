#!/bin/sh
# Run from repo root. Only trusted operators with Docker access can migrate.
set +x
set -eu
db=finsight
sql() {
  docker compose exec -T db psql -X -v ON_ERROR_STOP=1 -U postgres -d "$db" "$@"
}
owner() {
  printf '%s\n' "$secret" | docker compose exec -T -e DB_NAME="$db" -e DB_USER="$login" backend sh -ec '
    read -r DB_PASSWORD
    export DB_PASSWORD
    exec python manage.py "$@"
  ' sh "$@"
}
migrate() {
  sql <db/prepare.sql
  sql <<SQL
GRANT CONNECT ON DATABASE "$db" TO $login;
ALTER ROLE $login IN DATABASE "$db" SET search_path=financial,public;
SQL
  owner migrate --noinput
  owner makemigrations --check --dry-run
  sql <db/references.sql
  sql <ai/migrations/001_knowledge.sql
  sql <db/grants.sql
}
cleanup() {
  # Invalidate credentials before attempting any cleanup that might fail.
  docker compose exec -T db psql -X -U postgres -v ON_ERROR_STOP=1 <<SQL
ALTER ROLE "$login" NOLOGIN PASSWORD NULL;
REVOKE financial_owner FROM "$login";
SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE usename='$login';
SQL
  if [ "$db" != finsight ]; then
    docker compose exec -T db dropdb -U postgres "$db"
  else
    sql -c "REVOKE CONNECT ON DATABASE finsight FROM $login;"
  fi
  docker compose exec -T db psql -X -U postgres -v ON_ERROR_STOP=1 -c "DROP ROLE $login"
}
case "${1:-}" in migrate|test|seed-demo) ;; *) echo 'Choose migrate, test or seed-demo'; exit 2;; esac
login=migrate_$(openssl rand -hex 8)
secret=$(openssl rand -hex 32)
sql <db/roles.sql
# All identifiers are fixed prefixes plus locally generated hex.
sql -c "CREATE ROLE $login NOLOGIN"
trap cleanup EXIT
trap 'exit 1' HUP INT TERM
# psql encrypts the password client-side. Keep plaintext out of SQL and argv.
printf '%s\n%s\n' "$secret" "$secret" | sql -c "\password $login"
sql <<SQL
BEGIN;
SELECT now()+interval '10 minutes' AS expires \gset
ALTER ROLE $login LOGIN VALID UNTIL :'expires';
GRANT financial_owner TO $login;
COMMIT;
SQL
if [ "$1" = test ]; then
  for mode in clean upgrade; do
    candidate=test_${mode}_$(openssl rand -hex 6)
    docker compose exec -T db createdb -T template0 -U postgres "$candidate"
    db=$candidate
    if [ "$mode" = upgrade ]; then
      sql <db/day1_fixture.sql
    fi
    migrate
    if [ "$mode" = clean ]; then
      sql <ai/migrations/001_down.sql
      owner migrate core zero --noinput
      migrate
    fi
    owner seed_demo
    sql <ai/migrations/demo.sql
    owner seed_demo
    sql <ai/migrations/demo.sql
    owner verify_demo
    sql <db/verify.sql
    docker compose exec -T db dropdb -U postgres "$db"
    db=finsight
  done
else
  migrate
  if [ "$1" = seed-demo ]; then
    owner seed_demo
    sql <ai/migrations/demo.sql
  fi
fi
