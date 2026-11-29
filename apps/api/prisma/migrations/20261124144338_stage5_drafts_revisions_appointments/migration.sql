-- CreateEnum
CREATE TYPE "RevisionChangeType" AS ENUM ('DRAFT_SAVE', 'SUBMIT', 'RETURN', 'REVIEW_COMPLETE');

-- CreateEnum
CREATE TYPE "AppointmentType" AS ENUM ('PT_SESSION', 'REEVALUATION', 'CONSULTATION', 'OTHER');

-- CreateEnum
CREATE TYPE "AppointmentStatus" AS ENUM ('SCHEDULED', 'COMPLETED', 'CANCELLED');

-- AlterEnum
ALTER TYPE "NotificationType" ADD VALUE 'APPOINTMENT';

-- CreateTable
CREATE TABLE "SoapNoteRevision" (
    "id" TEXT NOT NULL,
    "noteId" TEXT NOT NULL,
    "revisionNumber" INTEGER NOT NULL,
    "content" JSONB NOT NULL,
    "status" "NoteStatus" NOT NULL,
    "changeType" "RevisionChangeType" NOT NULL,
    "comment" TEXT,
    "changedById" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SoapNoteRevision_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PatientDraft" (
    "id" TEXT NOT NULL,
    "ownerId" TEXT NOT NULL,
    "form" JSONB NOT NULL,
    "notes" JSONB NOT NULL,
    "currentStep" INTEGER NOT NULL DEFAULT 1,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PatientDraft_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Appointment" (
    "id" TEXT NOT NULL,
    "patientId" TEXT NOT NULL,
    "assigneeId" TEXT NOT NULL,
    "createdById" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "type" "AppointmentType" NOT NULL DEFAULT 'PT_SESSION',
    "status" "AppointmentStatus" NOT NULL DEFAULT 'SCHEDULED',
    "startsAt" TIMESTAMP(3) NOT NULL,
    "endsAt" TIMESTAMP(3) NOT NULL,
    "location" TEXT,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Appointment_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "SoapNoteRevision_noteId_createdAt_idx" ON "SoapNoteRevision"("noteId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "SoapNoteRevision_noteId_revisionNumber_key" ON "SoapNoteRevision"("noteId", "revisionNumber");

-- CreateIndex
CREATE INDEX "PatientDraft_ownerId_updatedAt_idx" ON "PatientDraft"("ownerId", "updatedAt");

-- CreateIndex
CREATE INDEX "Appointment_patientId_startsAt_idx" ON "Appointment"("patientId", "startsAt");

-- CreateIndex
CREATE INDEX "Appointment_assigneeId_startsAt_idx" ON "Appointment"("assigneeId", "startsAt");

-- AddForeignKey
ALTER TABLE "SoapNoteRevision" ADD CONSTRAINT "SoapNoteRevision_noteId_fkey" FOREIGN KEY ("noteId") REFERENCES "SoapNote"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SoapNoteRevision" ADD CONSTRAINT "SoapNoteRevision_changedById_fkey" FOREIGN KEY ("changedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PatientDraft" ADD CONSTRAINT "PatientDraft_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Appointment" ADD CONSTRAINT "Appointment_patientId_fkey" FOREIGN KEY ("patientId") REFERENCES "Patient"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Appointment" ADD CONSTRAINT "Appointment_assigneeId_fkey" FOREIGN KEY ("assigneeId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Appointment" ADD CONSTRAINT "Appointment_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
