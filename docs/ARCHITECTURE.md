# Architecture boundaries

Django is the authoritative financial backend.

Django owns authentication, authorization, organizations, users, financial records, financial calculations, approvals and audit records.

FastAPI owns AI orchestration, document processing, embedding generation, retrieval and structured AI responses.

FastAPI must not independently modify financial records.

Financial information must be accessed through authorized interfaces.

Use separate database roles and clearly defined schema ownership. Avoid duplicate financial models, authentication systems and migration ownership.

Next.js provides the landing page, dashboard and user interactions.

Do not expose internal service credentials to the frontend.

## Day 1 runtime

Compose starts db, then backend and ai in parallel, then frontend.
Each readiness probe hits its own loopback interface. Django and FastAPI
resolve db over Compose DNS. Only application ports bind host loopback.
The static Next.js preview requires no service credentials. No cross-service
business requests exist yet. Future browser requests enter Django for permission
checks before any delegated knowledge request.

## Day 2 persistence

The Compose operator runs scripts/database.sh after startup. Django ORM and
core migrations own financial. FastAPI owns the SQL migration under ai/migrations
and will use psycopg for knowledge. Only two tenant-key FKs cross schemas.
They allow validation without AI financial reads. The backend migration process
assumes a time-limited operator identity. Normal services retain separate DML
credentials. The frontend never connects to PostgreSQL. See DATABASE_ERD.md,
DATABASE_PERMISSIONS.md and DATABASE_MIGRATIONS.md.
