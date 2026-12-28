# FinSight AI

**See Beyond the Numbers.** Financial intelligence and decision support for
businesses and finance teams. Founded by Ishak Abdiaziz Hussein.

Day 2 adds the Django ledger and governance schema, knowledge metadata and
vector storage. Authentication and business APIs remain future milestones.
See [database operations](docs/DATABASE_MIGRATIONS.md), [ER diagrams](docs/DATABASE_ERD.md),
[progress](docs/PROGRESS.md) and [roadmap](docs/DEVELOPMENT_ROADMAP.md).

## Local startup

Use a POSIX shell with Docker Engine, BuildKit, Compose v2, curl and OpenSSL.
Allow several GB of free disk for image layers and memory for npm and Next builds.
Run from the repository root.

```sh
sh scripts/init-env.sh  # once only, refuses to overwrite .env
docker compose config -q
docker compose up --build --wait --wait-timeout 180
docker compose ps
sh scripts/database.sh migrate
sh scripts/database.sh test  # disposable databases on development or CI only
sh scripts/check.sh
```

Open http://127.0.0.1:3000/ and check http://127.0.0.1:8000/health/
and http://127.0.0.1:8011/health. Database access stays inside Compose.
To diagnose startup, run `docker compose logs --tail 50` locally and redact
sensitive output before sharing. Use `docker compose down` to stop and
`docker compose up -d --wait` to resume. Rebuild after edits.
The named data volume persists. Keep the original ignored .env with it.
Editing passwords there does not rotate existing database roles.
Bootstrap SQL runs only on an empty data directory.

Behind an enterprise TLS proxy, supply the trusted PEM bundle through
a Compose override with a top-level secret named ca (file path to the bundle)
and build.secrets set to [ca] for backend, ai and frontend. Never disable TLS.

## Toolchain and tests

Python 3.12, Django 5.2.20, DRF 3.18.3, Gunicorn 27.0.1, FastAPI 0.168.4,
Pydantic 2.14.4, Uvicorn 0.58.0 and psycopg 3.3.10. Linux locks include
pytest 9.2.0 and Ruff 0.17.8. Run `uv pip compile requirements.in -o requirements.lock`
in each Python service only when updating dependencies. Use `ruff format .`
and `ruff check .` there. The check script runs checks in the built containers.

Node 24, npm 11, Next 16.5.3, React 19.3.1, TypeScript 5.9.3, Tailwind 4.3.5.
The image runs npm ci, unit tests, ESLint, type checking and the production build.
For local development stop the frontend container first, then run in frontend:

```sh
npm ci
npm run format
npm run lint
npm test
npm run build
npm run dev
```

With the preview running, use `npx playwright install chromium` and
`npx playwright test` in frontend for the browser smoke test.
PostgreSQL 16 with vector is provided by pgvector/pgvector:pg16.
Base image tags track patch releases. Application packages are locked.

## Frontend-only preview

Use Node 24 in `frontend/`. Run `npm ci` then `npm run dev -- --hostname 127.0.0.1`. Visit `/`, `/login` or `/dashboard`. The six navigation groups open their first workspace view. Expand the sidebar to see all 15. The demo is open to everyone who can reach the frontend. Use only the prefilled fictional details. No authentication request is sent. Keep this server private.

Theme preference stays in browser storage. Search, CSV downloads, review actions and assistant replies run locally. Changes to sample records reset when leaving a view. KPI totals describe illustrative periods and remain fixed. The reports and assistant use sample figures independent of the database fixtures. There is no live inference, file ingestion, account provisioning or financial posting.

Run `npm test`, `npm run lint` and `npm run build`. With the frontend running and Playwright Chromium installed, run `npx playwright test`. Set FRONTEND_URL for a different test origin.
