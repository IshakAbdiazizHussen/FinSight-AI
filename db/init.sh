#!/bin/sh
set -eu
psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" <<'SQL'
\getenv django_pw DJANGO_DB_PASSWORD
\getenv ai_pw AI_DB_PASSWORD
BEGIN;
REVOKE ALL ON DATABASE finsight FROM PUBLIC;
REVOKE CREATE ON SCHEMA public FROM PUBLIC;
CREATE EXTENSION vector;
CREATE ROLE financial LOGIN PASSWORD :'django_pw';
CREATE ROLE knowledge LOGIN PASSWORD :'ai_pw';
GRANT CONNECT ON DATABASE finsight TO financial, knowledge;
CREATE SCHEMA financial AUTHORIZATION financial;
CREATE SCHEMA knowledge AUTHORIZATION knowledge;
ALTER ROLE financial SET search_path = financial, public;
ALTER ROLE knowledge SET search_path = knowledge, public;
COMMIT;
SQL
