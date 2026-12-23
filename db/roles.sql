DO $$
BEGIN
 IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname='financial_owner') THEN
   CREATE ROLE financial_owner NOLOGIN;
 END IF;
 IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname='knowledge_owner') THEN
   CREATE ROLE knowledge_owner NOLOGIN;
 END IF;
END $$;
