ALTER TABLE "User" ADD COLUMN "invitationCode" TEXT;

UPDATE "User"
SET "invitationCode" = upper(substr(replace("id"::text, '-', ''), 1, 8))
WHERE "role" = 'CLINICAL_INSTRUCTOR'
  AND "invitationCode" IS NULL;

CREATE UNIQUE INDEX "User_invitationCode_key" ON "User"("invitationCode");
