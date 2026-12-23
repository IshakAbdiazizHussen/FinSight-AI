BEGIN;
SET LOCAL ROLE knowledge_owner;
SET LOCAL search_path=knowledge,public;
CREATE TABLE IF NOT EXISTS schema_version(version integer PRIMARY KEY, applied_at timestamptz DEFAULT now());
SELECT NOT EXISTS (SELECT FROM schema_version WHERE version=1) AS install \gset
\if :install
CREATE TABLE data_source(
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 organization_id uuid NOT NULL REFERENCES financial.core_organization(id),
 reference text NOT NULL CHECK(reference<>''),
 created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE(organization_id,reference), UNIQUE(organization_id,id)
);
CREATE TABLE document(
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 organization_id uuid NOT NULL, source_id uuid NOT NULL,
 reference text NOT NULL, version integer NOT NULL CHECK(version>0),
 content_hash text NOT NULL CHECK(content_hash ~ '^[0-9a-f]{64}$'),
 status text NOT NULL DEFAULT 'queued' CHECK(status IN ('queued','processing','ready','failed')),
 created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(),
 FOREIGN KEY(organization_id,source_id) REFERENCES data_source(organization_id,id),
 UNIQUE(organization_id,source_id,reference,version), UNIQUE(organization_id,id)
);
CREATE INDEX document_queue ON document(organization_id,status);
CREATE TABLE document_access(
 organization_id uuid NOT NULL, document_id uuid NOT NULL, membership_id bigint NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(organization_id,document_id,membership_id),
 FOREIGN KEY(organization_id,document_id) REFERENCES document(organization_id,id),
 FOREIGN KEY(organization_id,membership_id) REFERENCES financial.core_organizationmembership(organization_id,id)
);
CREATE TABLE document_chunk(
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 organization_id uuid NOT NULL, document_id uuid NOT NULL,
 ordinal integer NOT NULL CHECK(ordinal>=0), page integer CHECK(page>0), section text,
 body text NOT NULL CHECK(body<>''),
 created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(),
 FOREIGN KEY(organization_id,document_id) REFERENCES document(organization_id,id),
 UNIQUE(organization_id,document_id,ordinal), UNIQUE(organization_id,id)
);
CREATE TABLE embedding(
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 organization_id uuid NOT NULL, chunk_id uuid NOT NULL,
 model text NOT NULL CHECK(model<>''), dimensions integer NOT NULL DEFAULT 384 CHECK(dimensions=384),
 value vector(384) NOT NULL CHECK(vector_norm(value)>0),
 created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(),
 FOREIGN KEY(organization_id,chunk_id) REFERENCES document_chunk(organization_id,id),
 UNIQUE(organization_id,chunk_id,model)
);
CREATE FUNCTION touch() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN NEW.updated_at=clock_timestamp(); RETURN NEW; END $$;
DO $$
DECLARE t text;
BEGIN
 FOREACH t IN ARRAY ARRAY['data_source','document','document_access','document_chunk','embedding'] LOOP
 EXECUTE format('CREATE TRIGGER touch BEFORE UPDATE ON %I FOR EACH ROW EXECUTE FUNCTION touch()',t);
 END LOOP;
END $$;
INSERT INTO schema_version(version) VALUES(1);
\endif
COMMIT;
