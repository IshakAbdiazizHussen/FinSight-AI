BEGIN;
-- Reconcile the previous development ACL before applying the allowlist.
REVOKE ALL ON ALL TABLES IN SCHEMA financial FROM financial;
REVOKE ALL ON ALL TABLES IN SCHEMA knowledge FROM knowledge;
REVOKE UPDATE(status,revision) ON financial.core_journalentry FROM financial;
REVOKE UPDATE(status) ON financial.core_approvalrequest FROM financial;
REVOKE EXECUTE ON ALL FUNCTIONS IN SCHEMA financial FROM PUBLIC,financial,knowledge;
REVOKE EXECUTE ON ALL FUNCTIONS IN SCHEMA knowledge FROM PUBLIC,financial,knowledge;
ALTER FUNCTION financial.immutable() SET search_path=pg_catalog,financial,pg_temp;
ALTER FUNCTION financial.independent_review() SET search_path=pg_catalog,financial,pg_temp;
ALTER FUNCTION financial.guard_entry() SET search_path=pg_catalog,financial,pg_temp;
ALTER FUNCTION financial.check_precision() SET search_path=pg_catalog,financial,pg_temp;
ALTER FUNCTION knowledge.touch() SET search_path=pg_catalog,knowledge,pg_temp;
-- Only this draft-line trigger may increment the parent revision.
ALTER FUNCTION financial.guard_line() SET search_path=pg_catalog,financial,pg_temp;
ALTER FUNCTION financial.guard_line() SECURITY DEFINER;
ALTER TABLE financial.core_journalentry ALTER COLUMN revision SET DEFAULT 0;

GRANT SELECT ON financial.core_organization,financial.core_organizationmembership,
 financial.core_user,financial.core_currency,financial.core_fiscalperiod,
 financial.core_journalentry,financial.core_journalline,financial.core_financialaccount,
 financial.core_financialtransaction,financial.core_importbatch,financial.core_importrecord,
 financial.core_counterparty,financial.core_budget,financial.core_budgetline,
 financial.core_approvalrequest,financial.core_approvaldecision,financial.core_auditevent,
 financial.auth_group,financial.auth_permission,financial.auth_group_permissions,
 financial.core_user_groups,financial.core_user_user_permissions,financial.django_content_type TO financial;
GRANT SELECT ON knowledge.data_source,knowledge.document,knowledge.document_chunk,
 knowledge.embedding,knowledge.document_access TO knowledge;
GRANT INSERT ON financial.core_auditevent,
 financial.core_financialtransaction,financial.core_importbatch,financial.core_importrecord TO financial;
GRANT INSERT ON financial.core_financialaccount,
 financial.core_counterparty,financial.core_budget TO financial;
GRANT INSERT(organization_id,period_id,source_id,currency_id,date,status),
 UPDATE(status) ON financial.core_journalentry TO financial;
GRANT UPDATE(name) ON financial.core_financialaccount,financial.core_counterparty TO financial;

GRANT INSERT,DELETE ON financial.core_journalline,financial.core_budgetline TO financial;
GRANT UPDATE(account_id,debit,credit) ON financial.core_journalline TO financial;
GRANT UPDATE(account_id,amount) ON financial.core_budgetline TO financial;

GRANT INSERT ON knowledge.data_source,knowledge.document,knowledge.document_chunk,knowledge.embedding TO knowledge;
GRANT UPDATE(status) ON knowledge.document TO knowledge;
COMMIT;
