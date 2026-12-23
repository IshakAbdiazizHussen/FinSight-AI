BEGIN;
SET LOCAL ROLE knowledge_owner;
SET LOCAL search_path=knowledge,public;
DROP TABLE embedding,document_access,document_chunk,document,data_source;
DROP FUNCTION touch();
DELETE FROM schema_version WHERE version=1;
COMMIT;
