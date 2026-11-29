-- Preserve the current state of notes that existed before revision history was introduced.
-- This is a baseline snapshot, not a claim of reconstructing earlier edits.
INSERT INTO "SoapNoteRevision" (
  "id", "noteId", "revisionNumber", "content", "status", "changeType", "changedById", "createdAt"
)
SELECT
  gen_random_uuid()::text,
  n."id",
  1,
  n."content",
  n."status",
  'DRAFT_SAVE'::"RevisionChangeType",
  n."authorId",
  n."updatedAt"
FROM "SoapNote" n
WHERE NOT EXISTS (
  SELECT 1 FROM "SoapNoteRevision" r WHERE r."noteId" = n."id"
);
