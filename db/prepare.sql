BEGIN;
REVOKE ALL ON DATABASE :"DBNAME" FROM PUBLIC;
REVOKE CREATE ON SCHEMA public FROM PUBLIC;
CREATE EXTENSION IF NOT EXISTS vector;
CREATE EXTENSION IF NOT EXISTS btree_gist;
DO $$
BEGIN
 IF to_regclass('financial.auth_user') IS NOT NULL THEN
   RAISE EXCEPTION 'Legacy auth_user detected. Stop for a reviewed identity conversion.';
 END IF;
END $$;
CREATE SCHEMA IF NOT EXISTS financial AUTHORIZATION financial_owner;
CREATE SCHEMA IF NOT EXISTS knowledge AUTHORIZATION knowledge_owner;
ALTER SCHEMA financial OWNER TO financial_owner;
ALTER SCHEMA knowledge OWNER TO knowledge_owner;
GRANT CONNECT ON DATABASE :"DBNAME" TO financial,knowledge,financial_owner,knowledge_owner;
GRANT USAGE ON SCHEMA financial TO financial;
GRANT USAGE ON SCHEMA knowledge TO knowledge;
ALTER ROLE financial_owner SET search_path=financial,public;
ALTER ROLE knowledge_owner SET search_path=knowledge,public;
ALTER DEFAULT PRIVILEGES FOR ROLE financial_owner REVOKE EXECUTE ON FUNCTIONS FROM PUBLIC;
ALTER DEFAULT PRIVILEGES FOR ROLE knowledge_owner REVOKE EXECUTE ON FUNCTIONS FROM PUBLIC;
COMMIT;
