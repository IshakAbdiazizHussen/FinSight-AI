#!/bin/sh
set -eu
docker compose config -q
docker compose exec -T backend python manage.py check
for service in backend ai; do
  docker compose exec -T "$service" sh -ec '
    ruff check --no-cache
    ruff format --check --no-cache
    python -m pytest -q -p no:cacheprovider
  '
done
docker compose exec -T db psql -U postgres -d finsight -v ON_ERROR_STOP=1 <<'SQL'
SHOW server_version;
SELECT extversion FROM pg_extension WHERE extname='vector';
SET ROLE knowledge;
DO $$
BEGIN
  IF ('[1,2]'::vector <-> '[4,6]'::vector) <> 5 OR
     has_schema_privilege('knowledge','financial','USAGE') OR
     has_schema_privilege('financial','knowledge','USAGE') OR
     has_schema_privilege('knowledge','public','CREATE') THEN
    RAISE EXCEPTION 'Vector or schema isolation check failed';
  END IF;
END $$;
SQL
for endpoint in 8000/health/ 8011/health; do
  curl -fsS "http://127.0.0.1:$endpoint" | grep -F '"status":"ok"'
done
curl -fsS http://127.0.0.1:3000/ | grep -q 'Development preview'
