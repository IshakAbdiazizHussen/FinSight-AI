from django.db import migrations

# Keep the historical relationship list independent of future model changes.
LINKS = {
    "financialaccount": {"parent": "financialaccount"},
    "importrecord": {"batch": "importbatch"},
    "financialtransaction": {"record": "importrecord", "counterparty": "counterparty"},
    "journalentry": {"period": "fiscalperiod", "source": "financialtransaction"},
    "journalline": {"entry": "journalentry", "account": "financialaccount"},
    "budget": {"period": "fiscalperiod"},
    "budgetline": {"budget": "budget", "account": "financialaccount"},
    "auditevent": {"actor": "organizationmembership"},
    "approvalrequest": {"entry": "journalentry", "requester": "organizationmembership"},
    "approvaldecision": {
        "request": "approvalrequest",
        "reviewer": "organizationmembership",
    },
}
FORWARD = """
ALTER TABLE core_fiscalperiod ADD CONSTRAINT no_overlap EXCLUDE USING gist
(organization_id WITH =, daterange(start,"end",'[]') WITH &&);
ALTER TABLE core_financialtransaction ADD CONSTRAINT finite CHECK(amount <> 'NaN');
ALTER TABLE core_budgetline ADD CONSTRAINT finite CHECK(amount <> 'NaN');
ALTER TABLE core_journalline ADD CONSTRAINT finite CHECK(debit <> 'NaN' AND credit <> 'NaN');

CREATE FUNCTION immutable() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 RAISE EXCEPTION 'immutable record' USING ERRCODE='23514';
END $$;
CREATE TRIGGER audit_lock BEFORE UPDATE OR DELETE ON core_auditevent
FOR EACH ROW EXECUTE FUNCTION immutable();
CREATE TRIGGER decision_lock BEFORE UPDATE OR DELETE ON core_approvaldecision
FOR EACH ROW EXECUTE FUNCTION immutable();
CREATE TRIGGER period_lock BEFORE UPDATE OF start,"end",organization_id ON core_fiscalperiod
FOR EACH ROW EXECUTE FUNCTION immutable();
CREATE TRIGGER member_lock BEFORE UPDATE OF user_id,organization_id ON core_organizationmembership
FOR EACH ROW EXECUTE FUNCTION immutable();
CREATE TRIGGER request_lock BEFORE UPDATE OF requester_id,entry_id,organization_id ON core_approvalrequest
FOR EACH ROW EXECUTE FUNCTION immutable();
CREATE TRIGGER account_lock BEFORE UPDATE OF kind,code,parent_id,organization_id ON core_financialaccount
FOR EACH ROW EXECUTE FUNCTION immutable();

CREATE FUNCTION independent_review() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF EXISTS (SELECT FROM core_approvalrequest WHERE id=NEW.request_id AND requester_id=NEW.reviewer_id) THEN
   RAISE EXCEPTION 'self review' USING ERRCODE='23514';
 END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER review_check BEFORE INSERT ON core_approvaldecision
FOR EACH ROW EXECUTE FUNCTION independent_review();

CREATE FUNCTION guard_entry() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF TG_OP <> 'INSERT' AND OLD.status IN ('posted','reversed') THEN
   RAISE EXCEPTION 'posted entry locked' USING ERRCODE='23514';
 END IF;
 IF TG_OP='DELETE' THEN RETURN OLD; END IF;
 IF NOT EXISTS (SELECT FROM core_fiscalperiod WHERE id=NEW.period_id
   AND NEW.date BETWEEN start AND "end") THEN
   RAISE EXCEPTION 'outside period' USING ERRCODE='23514';
 END IF;
 IF TG_OP='INSERT' AND NEW.status <> 'draft' OR NEW.status='reversed' THEN
   RAISE EXCEPTION 'invalid transition' USING ERRCODE='23514';
 END IF;
 IF NEW.status='posted' THEN
   IF current_user <> 'financial_owner' OR OLD.status <> 'pending'
     OR NOT EXISTS (SELECT FROM core_journalline WHERE entry_id=NEW.id
       HAVING count(*)>=2 AND sum(debit)=sum(credit)) THEN
     RAISE EXCEPTION 'posting refused' USING ERRCODE='23514';
   END IF;
 END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER entry_check BEFORE INSERT OR UPDATE OR DELETE ON core_journalentry
FOR EACH ROW EXECUTE FUNCTION guard_entry();

CREATE FUNCTION guard_line() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF TG_OP='UPDATE' AND NEW.entry_id<>OLD.entry_id THEN
   RAISE EXCEPTION 'line cannot move' USING ERRCODE='23514';
 END IF;
 -- Serialize line edits with status changes, including concurrent snapshots.
 UPDATE core_journalentry SET revision=revision+1
 WHERE id=CASE WHEN TG_OP='DELETE' THEN OLD.entry_id ELSE NEW.entry_id END AND status='draft';
 IF NOT FOUND THEN RAISE EXCEPTION 'entry not editable' USING ERRCODE='23514'; END IF;
 IF TG_OP='DELETE' THEN RETURN OLD; END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER line_check BEFORE INSERT OR UPDATE OR DELETE ON core_journalline
FOR EACH ROW EXECUTE FUNCTION guard_line();
"""
REVERSE = """
DROP TRIGGER line_check ON core_journalline;
DROP TRIGGER entry_check ON core_journalentry;
DROP TRIGGER review_check ON core_approvaldecision;
DROP TRIGGER audit_lock ON core_auditevent;
DROP TRIGGER decision_lock ON core_approvaldecision;
DROP TRIGGER period_lock ON core_fiscalperiod;
DROP TRIGGER member_lock ON core_organizationmembership;
DROP TRIGGER request_lock ON core_approvalrequest;
DROP TRIGGER account_lock ON core_financialaccount;
DROP FUNCTION guard_line(),guard_entry(),independent_review(),immutable();
ALTER TABLE core_fiscalperiod DROP CONSTRAINT no_overlap;
ALTER TABLE core_financialtransaction DROP CONSTRAINT finite;
ALTER TABLE core_budgetline DROP CONSTRAINT finite;
ALTER TABLE core_journalline DROP CONSTRAINT finite;
"""
for table, fields in LINKS.items():
    for field, target in fields.items():
        FORWARD += f"""ALTER TABLE core_{table} ADD CONSTRAINT tenant_{field}
    FOREIGN KEY (organization_id,{field}_id) REFERENCES core_{target}(organization_id,id);"""
        REVERSE += f"ALTER TABLE core_{table} DROP CONSTRAINT tenant_{field};"


class Migration(migrations.Migration):
    dependencies = (("core", "0001_initial"),)
    operations = (migrations.RunSQL(FORWARD, REVERSE),)
