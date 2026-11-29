# Stage 1 — Inspection & Setup Report

**Date:** 24 November 2026  
**Status:** Completed as an initial application scaffold; full functional parity remains in later stages.

## Completed

- Inspected the uploaded design and programmer-kit references and recorded the source-of-truth split in the blueprint.
- Initialized an npm-workspaces monorepo with React/Vite web app, Express API, shared package, CI workflow, and PWA shell.
- Installed and started PostgreSQL locally; created development and test databases and the `apex` role.
- Created Prisma schema/migrations for users, patient records, SOAP section documents, tasks, notifications, audit log, refresh tokens, verification tokens, and password-reset tokens. Added a partial unique index for one current note per patient/section.
- Added shared role/status/task enums, MMT and DTR legends, validation schemas, and branding assets.
- Implemented a functional first slice: institutional-domain account registration and email verification (dev email to console), login/logout, refresh rotation using an HttpOnly cookie, password reset, role-aware routes, patient creation/list/detail, draft SOAP editing/submission, instructor review/return, tasks, notifications, and CI student list.
- Added fictitious demo seed accounts and records. No system-generated clinical content is produced.
- Added README, CI workflow, environment template, and this report.

## Files created/modified (key files)

- Root: `package.json`, `package-lock.json`, `.gitignore`, `.env.example`, `README.md`, `.github/workflows/ci.yml`
- API: `apps/api/src/**`, `apps/api/prisma/schema.prisma`, `apps/api/prisma/migrations/**`, `apps/api/prisma/seed.ts`, `apps/api/.env` (local-only, ignored)
- Web: `apps/web/src/**`, `apps/web/public/**`, `apps/web/vite.config.ts`, `apps/web/tailwind.config.js`, `apps/web/tsconfig.json`, `apps/web/package.json`
- Shared: `packages/shared/src/index.ts`, package and TS config
- `docs/STAGE_1_REPORT.md`

## What works / checks run

- `npm run lint` — passed (API and web TypeScript checks).
- `npm run build` — passed (shared, API, and web production builds).
- Prisma migrations — applied; schema reported up to date.
- PostgreSQL health route — returned `status: ok`, `db: up`.
- Demo student login — returned an access token and HttpOnly refresh cookie; refresh endpoint returned 200.
- Vite served the application at port 5173 and accepted the preview host after allowlist configuration.

## Known limitations / remaining

- The UI is only a first functional slice, not exact all-screen parity. Many detailed kit fields/tables (full 18 demographics, systems review, ROM/MMT/posture/special tests/outcome measures, family-history matrix, medication and PMH rows, typed problem/goals/intervention tables) still need full structured forms and validations.
- The patient wizard presently creates the record and four SOAP note documents; subsequent wizard steps route to the chart instead of implementing the complete eight-step form progression.
- Not all workflow edges, CI task assignment screens, return-revision re-edit/versioning semantics, search indexing, calendar views, and audit/event edge cases are complete.
- Automated test suites are not yet authored; CI currently typechecks and builds, with test command ready to expand.
- Capacitor Android project/APK signing and desktop install packaging are later stages. PWA install shell is in place.
- Local PostgreSQL and node_modules are sandbox-only and will need reinstall/recreation after workspace restore. `.env` is local and ignored; regenerate secrets for any environment.
- `npm install` reported 5 dependency advisories (3 moderate, 2 high); review `npm audit` before release.
- The demo seed credentials are intentionally development-only and must never be used in production.

## Exact next step

**Stage 2 — Implement and validate the complete data/workflow specification**, beginning with the kit’s structured demographic + S/O/A/P data schemas and the complete eight-step patient workflow, then fill all 29 design screen states and role-specific navigation before claiming feature completeness.
