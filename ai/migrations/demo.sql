BEGIN;
SET LOCAL ROLE knowledge_owner;
SET LOCAL search_path=knowledge,public;
INSERT INTO data_source(id,organization_id,reference)
SELECT ('10000000-0000-0000-0000-00000000000'||n)::uuid,
 ('00000000-0000-0000-0000-00000000000'||n)::uuid,'fixture' FROM generate_series(1,2) n
ON CONFLICT (id) DO NOTHING;
INSERT INTO document(id,organization_id,source_id,reference,version,content_hash,status)
SELECT id,organization_id,id,'sample',1,encode(sha256('Synthetic evidence'::bytea),'hex'),'ready'
FROM data_source WHERE id IN ('10000000-0000-0000-0000-000000000001','10000000-0000-0000-0000-000000000002')
ON CONFLICT (id) DO NOTHING;
INSERT INTO document_chunk(id,organization_id,document_id,ordinal,page,section,body)
SELECT id,organization_id,id,0,1,'Summary','Synthetic evidence' FROM document
WHERE id IN ('10000000-0000-0000-0000-000000000001','10000000-0000-0000-0000-000000000002')
ON CONFLICT (id) DO NOTHING;
INSERT INTO embedding(organization_id,chunk_id,model,value)
SELECT organization_id,id,'synthetic-v1',array_prepend(1::real,array_fill(0::real,ARRAY[383]))::vector
FROM document_chunk WHERE id IN ('10000000-0000-0000-0000-000000000001','10000000-0000-0000-0000-000000000002')
ON CONFLICT (organization_id,chunk_id,model) DO NOTHING;
COMMIT;
