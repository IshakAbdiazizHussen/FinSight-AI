# Day 2 · Database engineering

## Completed

- Day 1 PR #1 merged at ab20470. Develop CI run 51308530507 passed at
  947bd28. The database feature branch had the same commit.
- PostgreSQL 16.16, vector 1.0.0 and btree_gist. Verified 24 financial and
  six knowledge tables under two NOLOGIN owners. Runtime roles have no DDL.
- Migrated the empty Day 1 volume after backup, then reran with no changes.
  Restored the original backup separately and verified owners and distance 5.
- Fresh and Day 1 fixture paths passed. Reversed and reapplied the clean
  application migrations. Fourteen financial tests ran on each path (28 runs).
  SQL role, vector, chunk, isolation and audit blocks also passed on both paths.
  Repeated seeding preserved five sources, five journals and ten lines.
- USD 40,000 income, 15,000 expenses, 25,000 net movement and 37.5% expense
  ratio. No demo records were added to the persistent database.
- Four Day 1 tests passed. Django checks, Ruff, ESLint, TypeScript, HTTP probes,
  Compose health and indexed EXPLAIN checks passed. Extended CI for migrations.

## Pending

Owner review before merge or Day 3. Establish request identity,
organization selection, membership checks and denial tests. Posting, reversal,
approval execution, retrieval and RLS remain deferred. Validate concurrent
posting and audit generation before accepting live financial writes.

## Failed

No unresolved local test failures. Early development runs exposed an unwritable
migration output directory and incomplete test harness paths. The rebuilt
backend and complete harness passed both database scenarios.

## Blocked

Hosted CI results will be recorded on the pull request. Visual references remain absent.
Local builds use the trusted CA override and sanitized PostgreSQL image from
Day 1. Starlette TestClient deprecation and ESLint 9 support need follow-up.

## Local final qualification

Confirmed migration login expiry within ten minutes. A SIGTERM during a
disposable run left no migration roles or test databases. Repeated both
database paths with narrower column privileges, pinned trigger paths and
negative tests for approval writes, revision tampering, posted line edits,
currency mismatch and privileged operations. Rebuilt Next.js and reran
Chromium successfully. Restored the Day 1 archive into an isolated database.

## Frontend-first branch

Implemented the landing story, mock sign-in, responsive dashboard and 15 sample views. Data, exports, assistant responses and review previews run entirely in the browser or build from static fixtures. Pending separate approval are service integration and authenticated access. No backend changes in this phase.

Local checks passed with Node 24. Production compilation, type checking, lint, one React test and six Chromium tests passed. Browser coverage includes all 15 views at 1440, 820 and 390 pixels, plus a demo login, themes, search, a local review, a visual answer and filtered reports. Other browsers and hosted CI remain unverified.

## Cinematic scroll qualification

Completed local production build, ESLint, TypeScript, one React test and 16 Chromium tests including five journey tests. No automated failures. Headless measurements used software compositing and varied across runs. Physical-device frame delivery remains unverified. Preview publication awaits owner approval.
