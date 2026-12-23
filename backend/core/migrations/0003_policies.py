from django.db import migrations

ROLES = (
    "System Administrator",
    "Organization Administrator",
    "Financial Manager",
    "Accountant",
    "Analyst",
    "Auditor",
    "Viewer",
)


def roles(apps, schema_editor):
    group = apps.get_model("auth", "Group")
    for name in ROLES:
        group.objects.get_or_create(name=name)


SQL = """
CREATE TRIGGER entry_terms BEFORE UPDATE OF currency_id,period_id,source_id,organization_id,"date" ON core_journalentry
FOR EACH ROW EXECUTE FUNCTION immutable();
CREATE TRIGGER budget_terms BEFORE UPDATE OF currency_id,period_id,organization_id ON core_budget
FOR EACH ROW EXECUTE FUNCTION immutable();
CREATE TRIGGER currency_terms BEFORE UPDATE OF minor_units ON core_currency
FOR EACH ROW EXECUTE FUNCTION immutable();
CREATE TRIGGER source_terms BEFORE UPDATE OR DELETE ON core_financialtransaction
FOR EACH ROW EXECUTE FUNCTION immutable();
CREATE FUNCTION check_precision() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE units integer; amount_value numeric;
BEGIN
 IF TG_TABLE_NAME='core_journalline' THEN
   SELECT c.minor_units INTO units FROM core_currency c JOIN core_journalentry e ON c.code=e.currency_id WHERE e.id=NEW.entry_id;
   amount_value=NEW.debit+NEW.credit;
 ELSIF TG_TABLE_NAME='core_budgetline' THEN
   SELECT c.minor_units INTO units FROM core_currency c JOIN core_budget b ON c.code=b.currency_id WHERE b.id=NEW.budget_id;
   amount_value=NEW.amount;
 ELSE
   SELECT minor_units INTO units FROM core_currency WHERE code=NEW.currency_id;
   amount_value=NEW.amount;
 END IF;
 IF round(amount_value,units)<>amount_value THEN
   RAISE EXCEPTION 'currency precision exceeded' USING ERRCODE='23514';
 END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER precision_check BEFORE INSERT OR UPDATE ON core_journalline FOR EACH ROW EXECUTE FUNCTION check_precision();
CREATE TRIGGER precision_check BEFORE INSERT OR UPDATE ON core_budgetline FOR EACH ROW EXECUTE FUNCTION check_precision();
CREATE TRIGGER precision_check BEFORE INSERT ON core_financialtransaction FOR EACH ROW EXECUTE FUNCTION check_precision();
ALTER TABLE core_financialtransaction ADD UNIQUE (id,currency_id);
ALTER TABLE core_journalentry ADD CONSTRAINT source_currency FOREIGN KEY(source_id,currency_id)
 REFERENCES core_financialtransaction(id,currency_id);
"""
BACK = """
ALTER TABLE core_journalentry DROP CONSTRAINT source_currency;
ALTER TABLE core_financialtransaction DROP CONSTRAINT core_financialtransaction_id_currency_id_key;
DROP TRIGGER entry_terms ON core_journalentry;
DROP TRIGGER budget_terms ON core_budget;
DROP TRIGGER currency_terms ON core_currency;
DROP TRIGGER source_terms ON core_financialtransaction;
DROP TRIGGER precision_check ON core_journalline;
DROP TRIGGER precision_check ON core_budgetline;
DROP TRIGGER precision_check ON core_financialtransaction;
DROP FUNCTION check_precision();
"""


class Migration(migrations.Migration):
    dependencies = (("core", "0002_integrity"),)
    operations = (
        migrations.RunSQL(SQL, BACK),
        migrations.RunPython(roles, migrations.RunPython.noop),
    )
