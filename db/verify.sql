BEGIN;
DO $$
BEGIN
 IF EXISTS (SELECT FROM pg_roles WHERE rolname IN ('financial','knowledge')
   AND (rolsuper OR rolcreaterole OR rolcreatedb OR rolbypassrls)) OR
   has_schema_privilege('financial','financial','CREATE') OR
   has_schema_privilege('knowledge','knowledge','CREATE') OR
   has_schema_privilege('knowledge','financial','USAGE') OR
   has_schema_privilege('financial','knowledge','USAGE') OR
   has_table_privilege('financial','financial.core_auditevent','UPDATE,DELETE,TRUNCATE') OR
   has_table_privilege('knowledge','knowledge.schema_version','INSERT,UPDATE,DELETE') OR
   EXISTS (SELECT FROM pg_tables WHERE schemaname IN ('financial','knowledge')
            AND tableowner<>schemaname||'_owner') THEN
   RAISE EXCEPTION 'privilege mismatch';
 END IF;
END $$;
DO $$
DECLARE r text;
BEGIN
 FOREACH r IN ARRAY ARRAY['financial','knowledge'] LOOP
   IF pg_has_role(r,'financial_owner','MEMBER') OR pg_has_role(r,'knowledge_owner','MEMBER')
      OR has_database_privilege(r,current_database(),'TEMP')
      OR has_schema_privilege(r,'public','CREATE')
      OR EXISTS (SELECT FROM pg_proc WHERE pronamespace IN ('financial'::regnamespace,'knowledge'::regnamespace)
                 AND (has_function_privilege(r,oid,'EXECUTE') OR proconfig IS NULL)) THEN
     RAISE EXCEPTION 'unsafe role or trigger permissions for %',r;
   END IF;
 END LOOP;
END $$;
SET LOCAL ROLE knowledge;
SET LOCAL search_path=knowledge,public;
DO $$
DECLARE org uuid='00000000-0000-0000-0000-000000000001';
 doc uuid='10000000-0000-0000-0000-000000000001';
 other uuid='00000000-0000-0000-0000-000000000002';
 probe vector= array_prepend(1::real,array_fill(0::real,ARRAY[383]))::vector;
 distance float;
BEGIN
 BEGIN
   UPDATE financial.core_journalentry SET status='posted';
   RAISE EXCEPTION 'financial update allowed';
 EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 BEGIN
   CREATE TABLE knowledge.illegal(id integer);
   RAISE EXCEPTION 'DDL allowed';
 EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 BEGIN
   INSERT INTO document_chunk(organization_id,document_id,ordinal,body) VALUES(other,doc,1,'foreign');
   RAISE EXCEPTION 'cross tenant chunk';
 EXCEPTION WHEN foreign_key_violation THEN NULL; END;
 BEGIN
   INSERT INTO document_chunk(organization_id,document_id,ordinal,body) VALUES(org,doc,0,'duplicate');
   RAISE EXCEPTION 'duplicate ordinal';
 EXCEPTION WHEN unique_violation THEN NULL; END;
 IF (SELECT count(*) FROM embedding)<>2 OR (SELECT count(*) FROM document_chunk)<>2
   OR (SELECT count(*) FROM data_source)<>2 OR (SELECT count(*) FROM document)<>2 THEN
   RAISE EXCEPTION 'knowledge fixtures duplicated';
 END IF;
 INSERT INTO embedding(organization_id,chunk_id,model,value) VALUES(org,doc,'test',probe);
 SELECT value <=> probe INTO STRICT distance FROM embedding
 WHERE organization_id=org AND model='test' ORDER BY value <=> probe LIMIT 1;
 IF distance IS DISTINCT FROM 0::float THEN RAISE EXCEPTION 'similarity failed'; END IF;
 BEGIN
   INSERT INTO embedding(organization_id,chunk_id,model,value) VALUES(org,doc,'bad','[1,2]');
   RAISE EXCEPTION 'wrong dimension';
 EXCEPTION WHEN data_exception THEN NULL; END;
END $$;
EXPLAIN SELECT * FROM document_chunk WHERE organization_id='00000000-0000-0000-0000-000000000001'
 AND document_id='10000000-0000-0000-0000-000000000001' ORDER BY ordinal;
SET LOCAL ROLE financial_owner;
SET LOCAL search_path=financial,public;
DO $$
DECLARE source bigint;
BEGIN
 INSERT INTO core_currency(code,minor_units) VALUES('EUR',2);
 INSERT INTO core_financialtransaction(organization_id,external_id,counterparty_id,date,currency_id,amount,description)
 SELECT organization_id,'test:fx',counterparty_id,date,'EUR',1,'fixture' FROM core_financialtransaction LIMIT 1 RETURNING id INTO STRICT source;
 BEGIN
   INSERT INTO core_journalentry(organization_id,period_id,source_id,currency_id,date,status)
   SELECT organization_id,id,source,'USD','2026-01-01','draft' FROM core_fiscalperiod
   WHERE organization_id='00000000-0000-0000-0000-000000000001';
   RAISE EXCEPTION 'mismatched source currency accepted';
 EXCEPTION WHEN foreign_key_violation THEN NULL; END;
END $$;
SET LOCAL ROLE financial;
SET LOCAL search_path=financial,public;
DO $$
BEGIN
 BEGIN
   CREATE TABLE financial.illegal(id integer);
   RAISE EXCEPTION 'DDL allowed';
 EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 BEGIN
   DELETE FROM core_auditevent;
   RAISE EXCEPTION 'audit deletion allowed';
 EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 BEGIN
   UPDATE core_journalentry SET status='draft';
   RAISE EXCEPTION 'posted mutation allowed';
 EXCEPTION WHEN check_violation THEN NULL; END;
END $$;
DO $$
DECLARE statement text;
BEGIN
 FOREACH statement IN ARRAY ARRAY[
   'UPDATE core_approvalrequest SET status=''approved''',
   'INSERT INTO core_approvalrequest DEFAULT VALUES',
   'INSERT INTO core_approvaldecision DEFAULT VALUES',
   'UPDATE core_journalentry SET revision=0',
   'UPDATE core_budgetline SET organization_id=organization_id',
   'UPDATE core_journalline SET entry_id=entry_id',
   'TRUNCATE core_auditevent',
   'ALTER TABLE core_journalentry DISABLE TRIGGER USER'
 ] LOOP
   BEGIN
     EXECUTE statement;
     RAISE EXCEPTION 'unexpected privilege for %',statement;
   EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 END LOOP;
END $$;
-- Exercise the application login's positive insert path too.
DO $$
DECLARE org uuid='00000000-0000-0000-0000-000000000001';
 entry bigint;
 account bigint;
BEGIN
 INSERT INTO core_journalentry(organization_id,period_id,currency_id,date,status)
 SELECT org,id,'USD','2026-02-01','draft' FROM core_fiscalperiod WHERE organization_id=org
 RETURNING id INTO STRICT entry;
 SELECT id INTO STRICT account FROM core_financialaccount WHERE organization_id=org AND code='100';
 INSERT INTO core_journalline(organization_id,entry_id,account_id,debit,credit)
 VALUES(org,entry,account,10,0),(org,entry,account,0,10);
 IF (SELECT revision FROM core_journalentry WHERE id=entry) IS DISTINCT FROM 2 THEN
   RAISE EXCEPTION 'line revision not maintained';
 END IF;
 BEGIN
   UPDATE core_journalline SET debit=debit WHERE entry_id<>entry;
   RAISE EXCEPTION 'posted line edit allowed';
 EXCEPTION WHEN check_violation THEN NULL; END;
 UPDATE core_journalentry SET status='pending' WHERE id=entry;
 BEGIN
   UPDATE core_journalentry SET status='posted' WHERE id=entry;
   RAISE EXCEPTION 'runtime posting allowed';
 EXCEPTION WHEN check_violation THEN NULL; END;
 INSERT INTO core_auditevent(organization_id,actor_id,action,resource_type,resource_id,timestamp,correlation_id)
 SELECT org,id,'validate','entry',entry::text,now(),gen_random_uuid() FROM core_organizationmembership WHERE organization_id=org;
END $$;
EXPLAIN SELECT * FROM core_journalentry WHERE organization_id='00000000-0000-0000-0000-000000000001'
 AND status='posted' ORDER BY date;
SELECT 'income, expense, cash movement' AS demo,
 sum(credit) FILTER(WHERE kind='revenue'),sum(debit) FILTER(WHERE kind='expense'),
 sum(debit-credit) FILTER(WHERE kind='asset')
 FROM core_journalline l JOIN core_financialaccount a ON a.id=l.account_id
 JOIN core_journalentry e ON e.id=l.entry_id WHERE e.status='posted' AND e.currency_id='USD'
 AND e.organization_id='00000000-0000-0000-0000-000000000001';
ROLLBACK;
