# Foundation decisions

1. Use a monorepo so contract, test and service changes can be reviewed together.
2. Use Django 5.2 LTS and DRF as the sole financial authority. Isolate AI workloads
   in FastAPI to prevent duplicated business logic and authentication.
3. Share PostgreSQL 16 for the academic MVP to keep operations simple.
   Separate schemas and roles prevent direct knowledge access to financial tables.
   Install vector once via bootstrap to avoid competing migrations.
4. Use exact Linux Python locks and npm ci. Build Next standalone with temporary
   dependencies to reduce disk usage. Use a development Compose stack with
   non-root application processes and loopback ports. Rebuild after source edits.
5. Keep readiness synchronous with short connection timeouts so dependency
   outages surface as 503. Defer public deployment, production hardening,
   provider choices and detailed design until their milestones.

## Local verification exception

Cloud Docker uses vfs, which duplicates layers on a constrained disk. The
standard pgvector/pgvector:pg16 initialized the volume. For the combined run
we exported its container filesystem without volumes and imported it as
finsight-local-pg:16 with the PostgreSQL entrypoint, data path and command
restored. An ignored docker-compose.override.yml selects that local image and
mounts the host CA bundle at build time. This file is specific to this machine.
Use the standard Compose file on a fresh development machine. Host port 8011
avoids an existing binding on 8001.

During qualification we retired the initial compact image after finding a
Debian test certificate key. The replacement, finsight-local-pg:sanitized,
excludes that pair and all mounted data. We checked regular files for the
generated secrets and PostgreSQL data paths, and verified the GnuTLS library
containing built-in key samples against Debian package metadata. Never push
these local images. The database volume stays separate.

The standard file uses the registry image and each service's own source
directory. Generate .env from the template or inject the four variables.
The optional BuildKit ca secret supplies a trusted PEM bundle to pip and
Node for this Cloud proxy only. Standard builds use default certificate
stores. Never bypass certificate verification. The FastAPI container still
listens on 8001. Use 127.0.0.1:8011 on the host.

## Day 2

Use one custom AbstractUser from the first migration. Membership points to
a Django Group so permission definitions are reused without copying identities.
Django migrations and versioned PostgreSQL SQL have disjoint owners. This
avoids another ORM and lets pgvector enforce dimensions. PostgreSQL btree_gist
supports inclusive fiscal exclusion by tenant. Composite FKs protect writes
independently of ORM filtering. Keep 384 dimensions provisional and provider
neutral. Use exact similarity for the small fixture corpus. Defer RLS until
request context exists. See SECURITY_REQUIREMENTS.md for residual exposure.

The two Day 1 CI runs passed on hosted runners. Pin checkout and setup-node
to reviewed v5 revisions whose action metadata declares node24. Continue on
ubuntu-latest and Node 24. Day 2 hosted execution awaits authorized publication.

## Frontend-first reference implementation

Use the supplied dark screenshots for composition and the archived light screenshots for the alternate palette. The archive names the interactive reference FinSight_Visual_Assistant_Charts_Fixed.html. Reuse its vector artwork and synthetic registers, rendering them with React and Recharts. Each workspace view has a URL. The top navigation selects the first view of each group. Demo routes are public, isolated from all service credentials and independent of the paused authentication work.

## Cinematic scroll rendering

Use the previous and current normalized progress to update only the stages crossed, including the exit state in either direction. Reset the cached progress when measuring the stage. Read Solutions geometry before writing transforms and text. Keep the approved artwork, blur, timeline and motion preferences intact. Compare browser callback timing separately from screen recording and qualify smoothness on physical hardware before release.
