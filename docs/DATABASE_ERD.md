# FinSight relational model

Each box uses its physical PostgreSQL table name. A solid link marks a
required parent and a dotted link marks an optional reference. Repeated
organization links in the second diagram make the isolation boundary explicit.
The two migration ledgers have no business FKs.

```mermaid
erDiagram
  core_user ||--o{ core_organizationmembership : joins
  core_organization ||--o{ core_organizationmembership : includes
  auth_group ||--o{ core_organizationmembership : role
  core_user ||--o{ core_user_groups : global
  auth_group ||--o{ core_user_groups : assigned
  auth_group ||--o{ auth_group_permissions : grants
  auth_permission ||--o{ auth_group_permissions : belongs
  core_user ||--o{ core_user_user_permissions : global
  auth_permission ||--o{ core_user_user_permissions : direct
  django_content_type ||--o{ auth_permission : identifies
  core_organizationmembership ||--o{ core_auditevent : performs
  core_organizationmembership ||--o{ core_approvalrequest : requests
  core_organizationmembership ||--o{ core_approvaldecision : reviews
  core_approvalrequest ||--o{ core_approvaldecision : receives
  core_journalentry ||--o{ core_approvalrequest : subject
```

```mermaid
erDiagram
  core_organization ||--o{ core_financialaccount : owns
  core_organization ||--o{ core_fiscalperiod : schedules
  core_organization ||--o{ core_counterparty : knows
  core_organization ||--o{ core_importbatch : imports
  core_organization ||--o{ core_importrecord : scopes
  core_organization ||--o{ core_financialtransaction : scopes
  core_organization ||--o{ core_journalentry : scopes
  core_organization ||--o{ core_journalline : scopes
  core_organization ||--o{ core_budget : scopes
  core_organization ||--o{ core_budgetline : scopes
  core_organization ||--o{ core_auditevent : scopes
  core_organization ||--o{ core_approvalrequest : scopes
  core_organization ||--o{ core_approvaldecision : scopes
  core_financialaccount o|..o{ core_financialaccount : parent
  core_importbatch ||--o{ core_importrecord : contains
  core_importrecord o|..o| core_financialtransaction : normalizes
  core_counterparty ||--o{ core_financialtransaction : party
  core_currency ||--o{ core_financialtransaction : denomination
  core_financialtransaction o|..o| core_journalentry : source
  core_currency ||--o{ core_journalentry : denomination
  core_fiscalperiod ||--o{ core_journalentry : dates
  core_journalentry ||--o{ core_journalline : contains
  core_financialaccount ||--o{ core_journalline : records
  core_fiscalperiod ||--o{ core_budget : dates
  core_currency ||--o{ core_budget : denomination
  core_budget ||--o{ core_budgetline : allocates
  core_financialaccount ||--o{ core_budgetline : plans
```

```mermaid
erDiagram
  core_organization ||--o{ data_source : owns
  data_source ||--o{ document : versions
  document ||--o{ document_access : permits
  core_organizationmembership ||--o{ document_access : reader
  document ||--o{ document_chunk : contains
  document_chunk ||--o{ embedding : encodes
```
