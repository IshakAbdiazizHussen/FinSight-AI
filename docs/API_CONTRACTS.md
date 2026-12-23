# Readiness contracts

| Service | Public GET | Dependency |
|---|---|---|
| Django REST | /health/ | SELECT 1 as financial |
| FastAPI | /health | vector distance as knowledge |
| Next.js | / | HTML development preview |

Both API probes return HTTP 200 with `{"status":"ok"}` or HTTP 503 with
`{"status":"unavailable"}` on database errors. POST returns 405.
No session, credentials or database details are required in the request.
No financial, AI or user API is available.

## Day 2

The HTTP surface is unchanged. Health probes check connectivity and vector
availability only. Verify schema readiness through scripts/database.sh migrate.
No login, posting, approval, retrieval or reporting endpoints exist.
