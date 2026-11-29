-- One current note per (patient, section)
CREATE UNIQUE INDEX soap_notes_current_unique ON "SoapNote" ("patientId", "section") WHERE "isCurrent";
