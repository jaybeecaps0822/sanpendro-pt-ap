# Stage 6 — Stage 5 workflow QA follow-up

## API smoke checks (local development database)

- Student draft create → latest/resume → delete: passed.
- Clinical instructor denied access to student-only draft endpoints: passed (403).
- Re-evaluation appointment create → mark complete → cancel: passed; temporary appointment and notification were removed after the smoke check.
- Cross-student attempt to schedule on another student's patient: denied (403); no record created.
- Existing demo charts: read revision-history endpoints for 12 SOAP notes; all returned a baseline revision after the backfill below.

## Issue found and corrected

The first revision-history smoke check found 0 revisions for the 12 pre-existing demo SOAP notes. Stage 5 added snapshots for newly created/seeded notes, but the already-populated local database had not been reseeded. Added migration `20261124153000_backfill_soap_note_revisions`, which creates a single baseline snapshot for each existing note without revision history, using its current content/status and original update timestamp. Applied the migration locally and repeated the read check: 12/12 notes returned one baseline entry. This does not reconstruct edits made before revision tracking existed.

## Regression checks

- `npm run lint` — passed.
- `npm test` — passed, 8 API/shared tests; web test suite still has no test files.
- `npm run build` — passed.

## Browser UI acceptance pass

Using the local development app with seeded demo accounts:

- Student wizard autosave, page reload/resume, and discard: passed.
- Patient-chart revision history dialog: opened successfully.
- Appointment scheduling modal open/close: passed.
- Student calendar at 390 px viewport: no horizontal overflow.
- Clinical-instructor calendar route: loaded successfully at desktop viewport.
- Browser console/page errors during the successful run: none.

The first Playwright script run failed only because its heading locator matched both the app-shell title and page title; the locator was made exact, and the run passed. That was a test-selector issue, not an observed application defect.

## Not covered / next QA work

- No appointment was submitted through the UI in this pass; scheduling creation and status transitions were exercised through API smoke checks.
- Calendar month navigation and modal validation error states still need explicit browser checks.
- Smoke checks are not an exhaustive authorization matrix, concurrency test, or production security assessment.
- Keep using development-only demo data. No real patient information; not clinical-production approved.
