GRANT USAGE ON SCHEMA financial TO knowledge_owner;
GRANT REFERENCES(id) ON financial.core_organization TO knowledge_owner;
GRANT REFERENCES(organization_id,id) ON financial.core_organizationmembership TO knowledge_owner;
