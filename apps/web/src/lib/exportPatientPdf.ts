import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

export interface ExportableSoapNote {
  id: string;
  section: string;
  status: string;
  content: any;
  updatedAt?: string;
  submittedAt?: string | null;
  reviewedAt?: string | null;
  reviewComment?: string | null;
}

export interface ExportablePatient {
  id: string;
  patientCode: string;
  fullName: string;
  sex: string | null;
  dateOfBirth: string | null;
  address: string | null;
  nationality?: string | null;
  language?: string | null;
  civilStatus?: string | null;
  contactNumber: string | null;
  occupation?: string | null;
  handedness?: string | null;
  religion?: string | null;
  typeOfPatient?: string | null;
  referringPhysician?: string | null;
  referringDate?: string | null;
  rehabilitationPhysician?: string | null;
  dateOfEvaluation: string | null;
  medicalDiagnosis: string | null;
  informantName: string | null;
  informantRelationship?: string | null;
  informantReliability?: string | null;
  createdAt?: string;
  updatedAt?: string;
  soapNotes: ExportableSoapNote[];
}

export interface ExportClinicianMeta {
  fullName?: string;
  role?: string;
  studentFacultyId?: string | null;
}

const NAVY: [number, number, number] = [2, 42, 75];
const TEAL: [number, number, number] = [75, 149, 169];
const SLATE_BG: [number, number, number] = [244, 247, 250];
const BORDER_GRAY: [number, number, number] = [218, 226, 234];
const TEXT_DARK: [number, number, number] = [15, 23, 42];
const TEXT_MUTED: [number, number, number] = [100, 116, 139];

const STATUS_LABELS: Record<string, string> = {
  DRAFT: 'Draft',
  IN_PROGRESS: 'In Progress',
  SUBMITTED_FOR_REVIEW: 'Submitted for Review',
  RETURNED_FOR_REVISION: 'Returned for Revision',
  COMPLETED: 'Completed',
};

function fmtDate(val: string | Date | null | undefined): string {
  if (!val) return '—';
  const d = val instanceof Date ? val : new Date(val);
  if (Number.isNaN(d.getTime())) return String(val);
  return d.toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' });
}

function calcAge(dob: string | null | undefined): string {
  if (!dob) return '';
  const d = new Date(dob);
  if (Number.isNaN(d.getTime())) return '';
  const yrs = Math.floor((Date.now() - d.getTime()) / (365.2425 * 86400000));
  return yrs >= 0 ? `${yrs} yrs` : '';
}

function valOrDash(v: unknown): string {
  if (v === null || v === undefined) return '—';
  if (typeof v === 'boolean') return v ? '+' : '−';
  const s = String(v).trim();
  return s.length > 0 ? s : '—';
}

function resolveSpecify(base: unknown, specify: unknown): string {
  const b = String(base ?? '').trim();
  const sp = String(specify ?? '').trim();
  if (!b) return sp || '—';
  if ((b === 'Other' || b === 'Other: Specify' || b === 'Others: Specify') && sp) {
    return `${b} (${sp})`;
  }
  return b;
}

function withUnit(v: unknown, unit: string): string {
  const s = String(v ?? '').trim();
  if (!s) return '—';
  return s.toLowerCase().includes(unit.toLowerCase()) ? s : `${s} ${unit}`;
}

function humanizeKey(key: string): string {
  return key
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, (c) => c.toUpperCase())
    .trim();
}

function hasAnyData(v: unknown): boolean {
  if (v === null || v === undefined || v === '') return false;
  if (typeof v === 'boolean') return true;
  if (typeof v === 'number') return !Number.isNaN(v);
  if (typeof v === 'string') return v.trim().length > 0;
  if (Array.isArray(v)) return v.some(hasAnyData);
  if (typeof v === 'object') {
    return Object.entries(v as Record<string, unknown>).some(([k, val]) => k !== 'id' && hasAnyData(val));
  }
  return false;
}

function ensureSpace(doc: jsPDF, y: number, needed = 28): number {
  const pageH = doc.internal.pageSize.getHeight();
  if (y + needed > pageH - 18) {
    doc.addPage();
    return 18;
  }
  return y;
}

function getLastY(doc: jsPDF, fallback: number): number {
  return ((doc as any).lastAutoTable?.finalY as number | undefined) ?? fallback;
}

function drawSectionHeading(doc: jsPDF, y: number, code: string, title: string, rightTag?: string): number {
  y = ensureSpace(doc, y, 20);
  const pageW = doc.internal.pageSize.getWidth();
  doc.setFillColor(...NAVY);
  doc.roundedRect(14, y, pageW - 28, 8.5, 1.5, 1.5, 'F');
  doc.setFillColor(...TEAL);
  doc.roundedRect(14, y, 10, 8.5, 1.5, 1.5, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(255, 255, 255);
  doc.text(code, 19, y + 5.7, { align: 'center' });
  doc.setFontSize(10);
  doc.text(title, 27, y + 5.7);

  if (rightTag) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.text(rightTag, pageW - 17, y + 5.7, { align: 'right' });
  }
  return y + 12;
}

function drawSubheading(doc: jsPDF, y: number, title: string): number {
  y = ensureSpace(doc, y, 14);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(...NAVY);
  doc.text(title, 14, y + 3.5);
  doc.setDrawColor(...BORDER_GRAY);
  doc.setLineWidth(0.3);
  doc.line(14, y + 5, doc.internal.pageSize.getWidth() - 14, y + 5);
  return y + 7;
}

function renderKeyValuePairs(
  doc: jsPDF,
  y: number,
  pairs: [string, string][],
  columns: 1 | 2 = 2
): number {
  const body: any[] = [];
  if (columns === 1) {
    for (const [k, v] of pairs) {
      body.push([
        { content: k, styles: { fontStyle: 'bold', fillColor: SLATE_BG, cellWidth: 46 } },
        { content: v || '—' },
      ]);
    }
  } else {
    for (let i = 0; i < pairs.length; i += 2) {
      const [k1, v1] = pairs[i];
      const second = pairs[i + 1];
      if (second) {
        body.push([
          { content: k1, styles: { fontStyle: 'bold', fillColor: SLATE_BG, cellWidth: 36 } },
          { content: v1 || '—', styles: { cellWidth: 55 } },
          { content: second[0], styles: { fontStyle: 'bold', fillColor: SLATE_BG, cellWidth: 36 } },
          { content: second[1] || '—', styles: { cellWidth: 55 } },
        ]);
      } else {
        body.push([
          { content: k1, styles: { fontStyle: 'bold', fillColor: SLATE_BG, cellWidth: 36 } },
          { content: v1 || '—', colSpan: 3 },
        ]);
      }
    }
  }

  autoTable(doc, {
    startY: y,
    margin: { left: 14, right: 14 },
    theme: 'grid',
    styles: {
      font: 'helvetica',
      fontSize: 8.2,
      cellPadding: 2.2,
      textColor: TEXT_DARK,
      lineColor: BORDER_GRAY,
      lineWidth: 0.25,
      overflow: 'linebreak',
    },
    body,
  });

  return getLastY(doc, y) + 4;
}

function renderDataTable(
  doc: jsPDF,
  y: number,
  headers: string[],
  rows: string[][]
): number {
  if (!rows.length) return y;
  y = ensureSpace(doc, y, 22);
  autoTable(doc, {
    startY: y,
    margin: { left: 14, right: 14 },
    theme: 'grid',
    head: [headers],
    body: rows,
    headStyles: {
      fillColor: NAVY,
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 7.8,
      cellPadding: 2.2,
    },
    styles: {
      font: 'helvetica',
      fontSize: 7.8,
      cellPadding: 2.1,
      textColor: TEXT_DARK,
      lineColor: BORDER_GRAY,
      lineWidth: 0.25,
      overflow: 'linebreak',
    },
    alternateRowStyles: {
      fillColor: [250, 252, 255],
    },
  });
  return getLastY(doc, y) + 4;
}

function filterNonEmptyRows(arr: unknown): Record<string, any>[] {
  if (!Array.isArray(arr)) return [];
  return arr.filter(
    (r) => r && typeof r === 'object' && Object.entries(r).some(([k, v]) => k !== 'id' && hasAnyData(v))
  );
}

export function exportPatientRecordToPdf(
  patient: ExportablePatient,
  clinician?: ExportClinicianMeta
): string {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();

  // Top Clinical Report Header Banner
  doc.setFillColor(...NAVY);
  doc.rect(0, 0, pageW, 28, 'F');
  doc.setFillColor(...TEAL);
  doc.rect(0, 28, pageW, 1.8, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(255, 255, 255);
  doc.text('APEX CLINICAL PHYSICAL THERAPY REPORT', 14, 11.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(210, 228, 240);
  doc.text('San Pedro College · Physical Therapy Department', 14, 17.5);
  const authorLine = clinician?.fullName
    ? `Prepared by: ${clinician.fullName}${clinician.studentFacultyId ? ` (${clinician.studentFacultyId})` : ''}`
    : 'Standardized PT Examination & Documentation';
  doc.text(authorLine, 14, 22.8);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(255, 255, 255);
  doc.text(patient.patientCode || 'PATIENT CHART', pageW - 14, 11.5, { align: 'right' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(210, 228, 240);
  doc.text(`Exported: ${new Date().toLocaleString('en-PH')}`, pageW - 14, 17.5, { align: 'right' });

  const allCompleted =
    patient.soapNotes.length > 0 && patient.soapNotes.every((n) => n.status === 'COMPLETED');
  doc.text(
    `Record Status: ${allCompleted ? 'Completed' : 'In Progress / Active Chart'}`,
    pageW - 14,
    22.8,
    { align: 'right' }
  );

  let y = 35;

  // SECTION 01: Patient Demographics & Informant Details
  y = drawSectionHeading(doc, y, '01', 'Patient Demographics & Referral Information');

  const ageStr = calcAge(patient.dateOfBirth);
  const dobDisplay = patient.dateOfBirth
    ? `${fmtDate(patient.dateOfBirth)}${ageStr ? ` (${ageStr})` : ''}`
    : '—';

  y = renderKeyValuePairs(doc, y, [
    ['Patient Name', valOrDash(patient.fullName)],
    ['Patient ID', valOrDash(patient.patientCode)],
    ['Sex', valOrDash(patient.sex)],
    ['Date of Birth', dobDisplay],
    ['Nationality', valOrDash(patient.nationality)],
    ['Civil Status', valOrDash(patient.civilStatus)],
    ['Language', valOrDash(patient.language)],
    ['Religion', valOrDash(patient.religion)],
    ['Contact Number', valOrDash(patient.contactNumber)],
    ['Occupation', valOrDash(patient.occupation)],
    ['Handedness', valOrDash(patient.handedness)],
    ['Type of Patient', valOrDash(patient.typeOfPatient)],
    ['Referring Physician', valOrDash(patient.referringPhysician)],
    ['Referring Date', fmtDate(patient.referringDate)],
    ['Rehab Physician', valOrDash(patient.rehabilitationPhysician)],
    ['Date of Evaluation', fmtDate(patient.dateOfEvaluation)],
  ]);

  y = renderKeyValuePairs(
    doc,
    y,
    [
      ['Address', valOrDash(patient.address)],
      ['Medical Diagnosis', valOrDash(patient.medicalDiagnosis)],
      [
        'Informant Details',
        [
          patient.informantName ? `Name: ${patient.informantName}` : null,
          patient.informantRelationship ? `Relationship: ${patient.informantRelationship}` : null,
          patient.informantReliability ? `Reliability: ${patient.informantReliability}` : null,
        ]
          .filter(Boolean)
          .join('  |  ') || '—',
      ],
    ],
    1
  );

  // SOAP Sections
  const order: Array<{ key: string; code: string; label: string }> = [
    { key: 'SUBJECTIVE', code: 'S', label: 'Subjective Examination' },
    { key: 'OBJECTIVE', code: 'O', label: 'Objective Examination' },
    { key: 'ASSESSMENT', code: 'A', label: 'Clinical Assessment' },
    { key: 'PLAN', code: 'P', label: 'Plan of Care' },
  ];

  for (const sec of order) {
    const note = patient.soapNotes.find((n) => n.section === sec.key);
    const c = note?.content ?? {};
    const statusText = note ? STATUS_LABELS[note.status] ?? note.status : 'Not Started';
    const metaTag = `Status: ${statusText}${note?.updatedAt ? ` · Updated ${fmtDate(note.updatedAt)}` : ''}`;

    y = drawSectionHeading(doc, y, sec.code, sec.label, metaTag);

    if (note?.reviewComment) {
      y = renderKeyValuePairs(doc, y, [['Instructor Feedback', note.reviewComment]], 1);
    }

    if (!note || !hasAnyData(c)) {
      y = ensureSpace(doc, y, 10);
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(8.5);
      doc.setTextColor(...TEXT_MUTED);
      doc.text('No clinical entries recorded for this section.', 14, y + 3);
      y += 8;
      continue;
    }

    if (sec.key === 'SUBJECTIVE') {
      const cc = c.chiefComplaint ?? {};
      if (hasAnyData(cc)) {
        y = drawSubheading(doc, y, 'S.1 · Chief Complaint');
        y = renderKeyValuePairs(
          doc,
          y,
          [
            ['Chief Complaint', valOrDash(cc.text)],
            ['Verbatim Statement', valOrDash(cc.verbatim)],
            ['Notes', valOrDash(cc.notes)],
          ],
          1
        );
      }

      const hpi = c.hpi ?? {};
      if (hasAnyData(hpi)) {
        y = drawSubheading(doc, y, 'S.2 · History of Present Illness (HPI)');
        if (hpi.text) {
          y = renderKeyValuePairs(doc, y, [['History', valOrDash(hpi.text)]], 1);
        } else {
          y = renderKeyValuePairs(doc, y, [
            ['Onset', valOrDash(hpi.onset)],
            ['Mechanism', valOrDash(hpi.mechanism)],
            ['Location', valOrDash(hpi.location)],
            ['Duration', valOrDash(hpi.duration)],
            ['Frequency', valOrDash(hpi.frequency)],
            ['Character', valOrDash(hpi.character)],
            ['NPRS (0–10)', hpi.nprs !== '' && hpi.nprs !== undefined ? `${hpi.nprs} / 10` : '—'],
            ['Irritability', valOrDash(hpi.irritability)],
          ]);
          y = renderKeyValuePairs(
            doc,
            y,
            [
              ['Aggravating Factors', valOrDash(hpi.aggravating)],
              ['Relieving Factors', valOrDash(hpi.relieving)],
              ['Chronological History', valOrDash(hpi.chronological)],
              ['Previous Consultations', valOrDash(hpi.previousConsultations)],
              ['Previous Treatments', valOrDash(hpi.previousTreatments)],
              ['Additional History', valOrDash(hpi.additional)],
            ],
            1
          );
        }
      }

      const subjectiveSections: [string, [string, string][]][] = [
        [
          'S.3 · Patient Goal(s)',
          [
            ['Patient Goals', valOrDash(c.patientGoals)],
            ['Informant Goals', valOrDash(c.informantGoals)],
            ['Family Goals', valOrDash(c.familyGoals)],
          ],
        ],
        ['S.4 · Prior Level of Function', [['Prior Level of Function', valOrDash(c.priorLevelFunction)]]],
        ['S.5 · Current Level of Function', [['Current Level of Function', valOrDash(c.currentLevelFunction)]]],
        ['S.6 · Social History', [['Social History', valOrDash(c.socialHistory)]]],
        ['S.7 · Employment Status', [['Employment Status', valOrDash(c.employmentStatus)]]],
        ['S.8 · General Health Status', [['General Health Status', valOrDash(c.generalHealthStatus)]]],
      ];
      for (const [title, pairs] of subjectiveSections) {
        if (pairs.some(([, v]) => v !== '—')) {
          y = drawSubheading(doc, y, title);
          y = renderKeyValuePairs(doc, y, pairs, 1);
        }
      }

      const fhxRaw = c.familyHealthHx;
      const fhxParagraph =
        typeof fhxRaw === 'string'
          ? fhxRaw
          : fhxRaw && typeof fhxRaw === 'object' && !Array.isArray(fhxRaw)
            ? fhxRaw.text ?? Object.values(fhxRaw).filter(Boolean).join(' ')
            : '';
      if (hasAnyData(fhxParagraph)) {
        y = drawSubheading(doc, y, 'S.9 · Family Health History');
        y = renderKeyValuePairs(doc, y, [['Family Health History', valOrDash(fhxParagraph)]], 1);
      } else {
        const fhxRows = filterNonEmptyRows(fhxRaw);
        if (fhxRows.length || hasAnyData(c.familyHxSignificance)) {
          y = drawSubheading(doc, y, 'S.9 · Family Health History');
          if (fhxRows.length) {
            y = renderDataTable(
              doc,
              y,
              ['Condition', 'Patient', 'Paternal', 'Maternal'],
              fhxRows.map((r) => [
                valOrDash(r.condition),
                valOrDash(r.patient),
                valOrDash(r.paternal),
                valOrDash(r.maternal),
              ])
            );
          }
          if (hasAnyData(c.familyHxSignificance)) {
            y = renderKeyValuePairs(doc, y, [['Significance', valOrDash(c.familyHxSignificance)]], 1);
          }
        }
      }

      const le = c.livingEnvironment ?? {};
      if (hasAnyData(le)) {
        y = drawSubheading(doc, y, 'S.10 · Living Environment');
        y = renderKeyValuePairs(
          doc,
          y,
          [
            ['Type of Residence', valOrDash(le.residenceType)],
            ['Number of Storeys', valOrDash(le.numberStoreys)],
            ['Living Arrangement', valOrDash(le.livingArrangement)],
            ['Bedroom Location', valOrDash(le.bedroomLocation)],
            ['Lives With', valOrDash(le.livesWith)],
            ['Primary Caregiver / Support Person', valOrDash(le.primaryCaregiverSupport)],
            ['Environmental Barriers / Accessibility', valOrDash(le.environmentalBarriers)],
            ['Additional Notes', valOrDash(le.additionalNotes)],
          ],
          1,
        );
        const mobilityRows = filterNonEmptyRows(le.mobilityDistances);
        if (mobilityRows.length) {
          y = renderDataTable(
            doc,
            y,
            ['From', 'To', 'Distance', 'Unit'],
            mobilityRows.map((row) => [
              valOrDash(row.from),
              valOrDash(row.to),
              valOrDash(row.distance),
              valOrDash(row.unit),
            ]),
          );
        }
      }

      const sh = c.socialHealthHabits ?? {};
      if (hasAnyData(sh)) {
        y = drawSubheading(doc, y, 'S.11 · Social / Health Habits');
        const habitsText = sh.text || Object.values(sh).filter(Boolean).join(' ');
        y = renderKeyValuePairs(doc, y, [['Social / Health Habits', valOrDash(habitsText)]], 1);
      }

      const meds = filterNonEmptyRows(c.medications);
      if (meds.length) {
        y = drawSubheading(doc, y, 'S.12 · Medications');
        y = renderDataTable(
          doc,
          y,
          ['Medication', 'Dosage', 'Frequency', 'Indication'],
          meds.map((m) => [
            valOrDash(m.medication),
            valOrDash(m.dosage),
            valOrDash(m.frequency),
            valOrDash(m.indication),
          ])
        );
      }

      const pmh = filterNonEmptyRows(c.pastMedicalSurgicalHistory);
      if (pmh.length) {
        y = drawSubheading(doc, y, 'S.13 · Past Medical / Surgical History');
        y = renderDataTable(
          doc,
          y,
          ['Procedure / Diagnosis', 'Date', 'Remarks / Status'],
          pmh.map((r) => [
            valOrDash(r.procedureDiagnosis),
            valOrDash(r.date),
            valOrDash(r.remarksStatus),
          ])
        );
      }

      const anc = filterNonEmptyRows(c.otherAncillaryProcedures);
      if (anc.length) {
        y = drawSubheading(doc, y, 'S.14 · Other Ancillary Procedures');
        y = renderDataTable(
          doc,
          y,
          ['Date', 'Test / Procedure', 'Findings'],
          anc.map((r) => [valOrDash(r.date), valOrDash(r.testProcedure), valOrDash(r.findings)])
        );
      }
    }

    if (sec.key === 'OBJECTIVE') {
      const sr = c.systemsReview ?? {};
      const vitals = filterNonEmptyRows(c.vitals).filter((vt) =>
        Object.entries(vt).some(([k, val]) => k !== 'id' && k !== 'parameter' && hasAnyData(val))
      );

      if (hasAnyData(sr) || vitals.length) {
        y = drawSubheading(doc, y, 'O.1 · Systems Review & Vital Signs');
        if (hasAnyData(sr.cardiovascularStatus) || hasAnyData(sr.edema)) {
          y = renderKeyValuePairs(doc, y, [
            ['Cardiovascular / Pulmonary Status', valOrDash(sr.cardiovascularStatus)],
            ['Edema', valOrDash(sr.edema)],
          ]);
        }

        if (vitals.length) {
          const vitalRows = vitals.map((vt) => {
            const pName = String(vt.parameter ?? '');
            let formattedVal = valOrDash(vt.value);
            if (pName === 'BP') formattedVal = withUnit(vt.value, 'mmHg');
            else if (pName === 'PR' || pName === 'HR') formattedVal = withUnit(vt.value, 'bpm');
            else if (pName === 'RR') formattedVal = withUnit(vt.value, 'cpm');
            else if (pName === 'Temperature') formattedVal = withUnit(vt.value, '°C');
            else if (pName === 'SpO₂') formattedVal = withUnit(vt.value, '%');

            const siteOrPattern =
              pName === 'RR'
                ? resolveSpecify(vt.breathingPattern, vt.breathingPatternSpecify)
                : resolveSpecify(vt.site, vt.siteSpecify);

            return [
              pName || '—',
              formattedVal,
              valOrDash(vt.side),
              siteOrPattern,
              resolveSpecify(vt.method, vt.methodSpecify),
              resolveSpecify(vt.position, vt.positionSpecify),
              resolveSpecify(vt.remarks, vt.remarksSpecify),
            ];
          });

          y = renderDataTable(
            doc,
            y,
            ['Vital Sign', 'Value', 'Side', 'Site / Breathing Pattern', 'Method', 'Position', 'Remarks'],
            vitalRows
          );
        }

        // Integumentary
        const integRows = [
          ['Overall Integumentary', valOrDash(sr.integumentaryStatus), valOrDash(sr.integumentaryRemarks)],
          ['Integrity', valOrDash(sr.skinIntegrityStatus), valOrDash(sr.skinIntegrity)],
          ['Texture', valOrDash(sr.skinTextureStatus), valOrDash(sr.skinTexture)],
          ['Color', valOrDash(sr.skinColorStatus), valOrDash(sr.skinColor)],
          ['Elasticity', valOrDash(sr.skinElasticityStatus), valOrDash(sr.skinElasticity)],
        ];
        if (integRows.some((r) => r[1] !== '—' || r[2] !== '—')) {
          y = renderDataTable(doc, y, ['Integumentary Parameter', 'Status', 'Remarks'], integRows);
        }

        // Musculoskeletal
        const mskRows = [
          ['Overall Musculoskeletal', valOrDash(sr.musculoskeletalStatus), valOrDash(sr.musculoskeletalRemarks)],
          ['Gross Symmetry', valOrDash(sr.grossSymmetryStatus), valOrDash(sr.grossSymmetry)],
          ['Gross ROM', valOrDash(sr.grossRomStatus), valOrDash(sr.grossRom)],
          ['Gross Muscle Strength', valOrDash(sr.grossStrengthStatus), valOrDash(sr.grossStrength)],
        ];
        if (mskRows.some((r) => r[1] !== '—' || r[2] !== '—')) {
          y = renderDataTable(doc, y, ['Musculoskeletal Parameter', 'Status', 'Remarks'], mskRows);
        }

        // Anthropometrics (Ht / Wt / BMI)
        if (hasAnyData(sr.heightCm) || hasAnyData(sr.weightKg) || hasAnyData(sr.bmi)) {
          y = renderKeyValuePairs(doc, y, [
            ['Height (Ht)', withUnit(sr.heightCm, 'cm')],
            ['Weight (Wt)', withUnit(sr.weightKg, 'kg')],
            ['Calculated BMI', valOrDash(sr.bmi)],
          ]);
        }

        // Neuromuscular & Cognitive / Communication
        const neuroPairs: [string, string][] = [
          ['Neuromuscular Status', valOrDash(sr.neuromuscularStatus)],
          ['Gait', valOrDash(sr.gait)],
          ['Locomotion', valOrDash(sr.locomotion)],
          ['Balance', valOrDash(sr.balance)],
          ['Motor Function', valOrDash(sr.motorFunction)],
          ['Motor Control', valOrDash(sr.motorControl)],
          ['Motor Learning', valOrDash(sr.motorLearning)],
          ['Neuromuscular Remarks', valOrDash(sr.neuromuscularRemarks)],
          ['Communication', valOrDash(sr.communication)],
          ['Affect', valOrDash(sr.affect)],
          ['Cognition', valOrDash(sr.cognition)],
          ['Learning Barriers', valOrDash(sr.learningBarriers)],
          ['Learning Style', valOrDash(sr.learningStyle)],
          ['Education Needs', valOrDash(sr.educationNeeds)],
        ];
        if (neuroPairs.some(([, v]) => v !== '—')) {
          y = renderKeyValuePairs(doc, y, neuroPairs);
        }
      }

      const obs = c.observation ?? {};
      if (hasAnyData(obs)) {
        y = drawSubheading(doc, y, 'O.2.1 · Observational Inspection (OI)');
        const posturalFindings = Array.isArray(obs.posturalFindings)
          ? obs.posturalFindings.map((finding: unknown) => String(finding ?? '').trim()).filter(Boolean).join('\n')
          : obs.posturalFindings;
        const observationPairs: [string, string][] = [
          ['Ambulation', valOrDash(obs.ambulatoryStatus)],
          ['Body Type', valOrDash(obs.bodyType)],
          ['Postural Deviation', valOrDash(obs.posturalGaitDeviations)],
          ['Postural Findings', valOrDash(posturalFindings)],
          ['Gait Deviation', valOrDash(obs.gaitDeviation)],
          ['Gait Deviation Remarks', valOrDash(obs.gaitDeviationRemarks)],
          ['Swelling', valOrDash(obs.swelling)],
          ['Swelling Remarks', valOrDash(obs.swellingRemarks)],
          ['Scar', valOrDash(obs.scar ?? obs.scarsWounds)],
          ['Scar Remarks', valOrDash(obs.scarRemarks)],
          ['Wounds', valOrDash(obs.wounds)],
          ['Wounds Remarks', valOrDash(obs.woundsRemarks)],
          ['Muscle Atrophy', valOrDash(obs.atrophy)],
          ['Muscle Atrophy Remarks', valOrDash(obs.atrophyRemarks)],
          ['Assistive Devices', valOrDash(obs.assistiveDevices)],
          ['Assistive Devices Remarks', valOrDash(obs.assistiveDevicesRemarks)],
          ['Orthosis / Brace', valOrDash(obs.orthoses)],
          ['Orthosis / Brace Remarks', valOrDash(obs.orthosesRemarks)],
          ['OI Notes', valOrDash(obs.notes)],
        ];
        if (Array.isArray(obs.otherFindings)) {
          obs.otherFindings.forEach((finding: Record<string, unknown>, index: number) => {
            const label = String(finding.finding ?? '').trim() || `Other Finding ${index + 1}`;
            observationPairs.push(
              [`${label} Status`, valOrDash(finding.status)],
              [`${label} Remarks`, valOrDash(finding.remarks)]
            );
          });
        }
        y = renderKeyValuePairs(doc, y, observationPairs);
      }

      const palp = c.palpation ?? {};
      if (hasAnyData(palp)) {
        y = drawSubheading(doc, y, 'O.2.2 · Palpation');
        y = renderKeyValuePairs(doc, y, [
          ['Temperature', resolveSpecify(palp.temperature, palp.temperatureSpecify)],
          ['Muscle Spasm', valOrDash(palp.spasm)],
          ['Tenderness', valOrDash(palp.tenderness)],
          ['Edema', valOrDash(palp.edema)],
          ['Palpation Notes', valOrDash(palp.notes)],
        ]);
      }

      const romRows = filterNonEmptyRows(c.rom);
      if (romRows.length || hasAnyData(c.romSignificance)) {
        y = drawSubheading(doc, y, 'O.2.3 · Range of Motion (ROM)');
        if (romRows.length) {
          y = renderDataTable(
            doc,
            y,
            ['Motion', 'Region', 'Side', 'AROM', 'PROM', 'Normal', 'AROM Diff', 'PROM Diff', 'End-Feel'],
            romRows.map((r) => [
              valOrDash(r.motion),
              valOrDash(r.region),
              valOrDash(r.side),
              valOrDash(r.arom),
              valOrDash(r.prom),
              valOrDash(r.normal),
              valOrDash(r.aromDiff),
              valOrDash(r.promDiff),
              valOrDash(r.endFeel),
            ])
          );
        }
        if (hasAnyData(c.romSignificance)) {
          y = renderKeyValuePairs(doc, y, [['ROM Significance', valOrDash(c.romSignificance)]], 1);
        }
      }

      const mmtRows = filterNonEmptyRows(c.mmt);
      if (mmtRows.length || hasAnyData(c.mmtSignificance)) {
        y = drawSubheading(doc, y, 'O.2.4 · Manual Muscle Testing (MMT)');
        if (mmtRows.length) {
          y = renderDataTable(
            doc,
            y,
            ['Muscle Group Summary', 'Region', 'Joint / Area', 'Side', 'MMT Grade'],
            mmtRows.map((r) => [
              valOrDash(r.motionMuscleGroup || r.muscleGroup),
              valOrDash(r.region),
              valOrDash(r.jointArea),
              valOrDash(r.side),
              valOrDash(r.grade),
            ])
          );
        }
        if (hasAnyData(c.mmtSignificance)) {
          y = renderKeyValuePairs(doc, y, [['MMT Significance', valOrDash(c.mmtSignificance)]], 1);
        }
      }

      const postural = filterNonEmptyRows(c.posturalAssessment);
      if (postural.length || hasAnyData(c.posturalSignificance)) {
        y = drawSubheading(doc, y, 'O.2.5 · Postural Assessment');
        if (postural.length) {
          y = renderDataTable(
            doc,
            y,
            ['Position', 'Anterior', 'Posterior', 'Lateral'],
            postural.map((r) => [
              valOrDash(r.position),
              valOrDash(r.anterior),
              valOrDash(r.posterior),
              valOrDash(r.lateral),
            ])
          );
        }
        if (hasAnyData(c.posturalSignificance)) {
          y = renderKeyValuePairs(doc, y, [['Postural Significance', valOrDash(c.posturalSignificance)]], 1);
        }
      }

      const special = filterNonEmptyRows(c.specialTests);
      if (special.length || hasAnyData(c.specialTestReference) || hasAnyData(c.specialTestSignificance)) {
        y = drawSubheading(doc, y, 'O.2.6 · Special Tests');
        if (special.length) {
          y = renderDataTable(
            doc,
            y,
            ['Test', 'Procedure', 'Positive Sign', 'Patient Response', 'Indication'],
            special.map((r) => [
              valOrDash(r.test),
              valOrDash(r.procedure),
              valOrDash(r.positiveSign),
              valOrDash(r.patientResponse),
              valOrDash(r.indication),
            ])
          );
        }
        y = renderKeyValuePairs(doc, y, [
          ['Approved Reference', valOrDash(c.specialTestReference)],
          ['Significance', valOrDash(c.specialTestSignificance)],
        ], 1);
      }

      const painScale = c.painScaleAssessment ?? {};
      if (hasAnyData(painScale)) {
        y = drawSubheading(doc, y, 'O.2.7 · Pain Scale Assessment');
        y = renderKeyValuePairs(doc, y, [
          ['Scale Used', valOrDash(painScale.scale)],
          ['Location', valOrDash(painScale.location)],
          ['Score', valOrDash(painScale.score)],
          ['Reference', valOrDash(painScale.reference)],
          ['Additional Findings', valOrDash(painScale.additionalFindings)],
        ]);
      }

      const outcomes = filterNonEmptyRows(c.outcomeMeasures);
      if (outcomes.length) {
        y = drawSubheading(doc, y, 'O.2.8 · Assessment Tools / Outcome Measures');
        y = renderDataTable(
          doc,
          y,
          ['Name', 'Date', 'Item Scores', 'Subscale Scores', 'Total', 'Reference', 'Significance'],
          outcomes.map((r) => [
            valOrDash(r.name),
            valOrDash(r.date),
            valOrDash(r.itemScores),
            valOrDash(r.subscaleScores),
            valOrDash(r.total),
            valOrDash(r.scoringReference),
            valOrDash(r.significance),
          ])
        );
      }

      const additionalCategories = Array.isArray(c.additionalTestCategories) ? c.additionalTestCategories : [];
      if (additionalCategories.length || hasAnyData(c.additionalTestsNotes)) {
        y = drawSubheading(doc, y, 'O.2.9 · Additional Tests and Measures');
        if (additionalCategories.length) {
          y = renderKeyValuePairs(doc, y, [['Selected Categories', additionalCategories.join(', ')]], 1);
        }
        if (hasAnyData(c.additionalTestsNotes)) {
          y = renderKeyValuePairs(doc, y, [['Additional Findings / Notes', valOrDash(c.additionalTestsNotes)]], 1);
        }
      }

      if (hasAnyData(c.significance)) {
        y = renderKeyValuePairs(doc, y, [['Objective Significance', valOrDash(c.significance)]], 1);
      }
    }

    if (sec.key === 'ASSESSMENT') {
      if (hasAnyData(c.diagnosis) || hasAnyData(c.prognosis)) {
        y = drawSubheading(doc, y, 'A.1–A.2 · Physical Therapy Diagnosis & Prognosis');
        y = renderKeyValuePairs(
          doc,
          y,
          [
            ['PT Diagnosis', valOrDash(c.diagnosis)],
            ['PT Prognosis', valOrDash(c.prognosis)],
          ],
          1
        );
      }

      const imp = filterNonEmptyRows(c.impairments);
      const act = filterNonEmptyRows(c.activityLimitations);
      const part = filterNonEmptyRows(c.participationRestrictions);
      if (imp.length || act.length || part.length) {
        y = drawSubheading(doc, y, 'A.3 · Problem List (ICF)');
        const combinedRows: string[][] = [
          ...imp.map((r) => ['Impairment', valOrDash(r.priority), valOrDash(r.problem)]),
          ...act.map((r) => ['Activity Limitation', valOrDash(r.priority), valOrDash(r.problem)]),
          ...part.map((r) => ['Participation Restriction', valOrDash(r.priority), valOrDash(r.problem)]),
        ];
        y = renderDataTable(doc, y, ['ICF Category', 'Priority', 'Problem / Finding'], combinedRows);
      }

      const goalGroups: [string, any[]][] = [
        ['A.4.1 · Impairment-Level Goals', filterNonEmptyRows(c.impairmentGoals)],
        ['A.4.2 · Activity-Level Goals', filterNonEmptyRows(c.activityGoals)],
        ['A.4.3 · Participation-Level Goals', filterNonEmptyRows(c.participationGoals)],
      ];
      for (const [title, goals] of goalGroups) {
        if (goals.length) {
          y = drawSubheading(doc, y, title);
          y = renderDataTable(
            doc,
            y,
            ['Horizon', 'Goal Statement', 'Sessions', 'Measure / Criterion'],
            goals.map((g) => [
              valOrDash(g.horizon),
              valOrDash(g.goal),
              valOrDash(g.sessions),
              valOrDash(g.measure),
            ])
          );
        }
      }
    }

    if (sec.key === 'PLAN') {
      if (hasAnyData(c.frequency) || hasAnyData(c.duration) || hasAnyData(c.plannedSessions) || hasAnyData(c.notes)) {
        y = drawSubheading(doc, y, 'P.1 · Plan of Care');
        y = renderKeyValuePairs(doc, y, [
          ['Frequency', valOrDash(c.frequency)],
          ['Duration', valOrDash(c.duration)],
          ['Planned Sessions', valOrDash(c.plannedSessions)],
          ['Plan Notes', valOrDash(c.notes)],
        ]);
      }

      const interventions = filterNonEmptyRows(c.interventions);
      if (interventions.length) {
        y = drawSubheading(doc, y, 'P.2 · PT Interventions');
        y = renderDataTable(
          doc,
          y,
          ['Intervention', 'Body Region', 'Position', 'Intensity', 'Duration', 'Reps', 'Sets', 'Parameters'],
          interventions.map((r) => [
            valOrDash(r.interventionName),
            valOrDash(r.bodyRegion),
            valOrDash(r.patientPosition),
            valOrDash(r.intensity),
            valOrDash(r.duration),
            valOrDash(r.repetitions),
            valOrDash(r.sets),
            valOrDash(r.otherParameters),
          ])
        );
      }

      const hep = filterNonEmptyRows(c.homeExerciseProgram);
      if (hep.length) {
        y = drawSubheading(doc, y, 'P.3 · Home Exercise Program');
        y = renderDataTable(
          doc,
          y,
          ['Exercise', 'Dosage', 'Frequency', 'Instructions'],
          hep.map((r) => [
            valOrDash(r.exercise),
            valOrDash(r.dosage),
            valOrDash(r.frequency),
            valOrDash(r.instructions),
          ])
        );
      }

      const edu = filterNonEmptyRows(c.education);
      if (edu.length) {
        y = drawSubheading(doc, y, 'P.4 · Patient / Caregiver Education');
        y = renderDataTable(
          doc,
          y,
          ['Topic', 'Recipient', 'Method', 'Notes'],
          edu.map((r) => [
            valOrDash(r.topic),
            valOrDash(r.recipient),
            valOrDash(r.method),
            valOrDash(r.responseNotes),
          ])
        );
      }

      const recs = filterNonEmptyRows(c.recommendations);
      if (recs.length) {
        y = drawSubheading(doc, y, 'P.5 · Additional Recommendations');
        y = renderDataTable(
          doc,
          y,
          ['Recommendation', 'Rationale', 'Follow-Up'],
          recs.map((r) => [
            valOrDash(r.recommendation),
            valOrDash(r.rationale),
            valOrDash(r.followUp),
          ])
        );
      }
    }

    // Fallback check: capture any extra custom top-level keys if present
    const knownKeys = new Set([
      'chiefComplaint',
      'hpi',
      'patientGoals',
      'priorLevelFunction',
      'currentLevelFunction',
      'socialHistory',
      'employmentStatus',
      'generalHealthStatus',
      'familyHealthHx',
      'familyHxSignificance',
      'livingEnvironment',
      'socialHealthHabits',
      'medications',
      'pastMedicalSurgicalHistory',
      'otherAncillaryProcedures',
      'systemsReview',
      'vitals',
      'observation',
      'palpation',
      'rom',
      'romSignificance',
      'mmt',
      'mmtSignificance',
      'posturalAssessment',
      'posturalSignificance',
      'specialTests',
      'specialTestReference',
      'specialTestSignificance',
      'painScaleAssessment',
      'outcomeMeasures',
      'additionalTestCategories',
      'additionalTestsNotes',
      'significance',
      'diagnosis',
      'prognosis',
      'impairments',
      'activityLimitations',
      'participationRestrictions',
      'goals',
      'impairmentGoals',
      'activityGoals',
      'participationGoals',
      'frequency',
      'duration',
      'plannedSessions',
      'notes',
      'interventions',
      'homeExerciseProgram',
      'education',
      'recommendations',
      'expandedLibrary',
    ]);
    const extraEntries = Object.entries(c).filter(([k, val]) => !knownKeys.has(k) && hasAnyData(val));
    if (extraEntries.length) {
      y = drawSubheading(doc, y, 'Additional Clinical Entries');
      y = renderKeyValuePairs(
        doc,
        y,
        extraEntries.map(([k, val]) => [
          humanizeKey(k),
          typeof val === 'object' ? JSON.stringify(val) : valOrDash(val),
        ]),
        1
      );
    }
  }

  // Footer on every page
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setDrawColor(...BORDER_GRAY);
    doc.setLineWidth(0.25);
    doc.line(14, pageH - 13, pageW - 14, pageH - 13);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(...TEXT_MUTED);
    doc.text(
      `APEX Clinical PT Report · ${patient.patientCode} · Confidential Patient Documentation`,
      14,
      pageH - 8.5
    );
    doc.text(`Page ${i} of ${pageCount}`, pageW - 14, pageH - 8.5, { align: 'right' });
  }

  const safeName = (patient.fullName || 'Patient')
    .replace(/[^a-zA-Z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '');
  const filename = `${patient.patientCode || 'PT'}_${safeName}_Clinical_Report.pdf`;
  doc.save(filename);
  return filename;
}
