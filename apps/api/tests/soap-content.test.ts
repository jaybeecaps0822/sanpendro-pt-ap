import { describe, expect, it } from 'vitest';
import { assessmentContentSchema, objectiveContentSchema, planContentSchema, subjectiveContentSchema } from '@apex/shared';

describe('SOAP content contracts', () => {
  it('defaults the kit family history conditions and accepts paragraph family history text', () => {
    const parsed = subjectiveContentSchema.parse({});
    if (!Array.isArray(parsed.familyHealthHx)) {
      throw new Error('Expected default familyHealthHx to be an array');
    }
    expect(parsed.familyHealthHx.map((row) => row.condition)).toEqual(['Hypertension','Diabetes Mellitus','Osteoarthritis','Rheumatoid Arthritis']);
    expect(parsed.familyHealthHx[0].patient).toBe('−');
    expect(subjectiveContentSchema.safeParse({ familyHealthHx: { text: 'Paternal hypertension.' } }).success).toBe(true);
    expect(subjectiveContentSchema.safeParse({ familyHealthHx: 'Maternal osteoarthritis.' }).success).toBe(true);
    expect(subjectiveContentSchema.safeParse({ hpi: { nprs: 11 } }).success).toBe(false);
  });
  it('accepts objective structured findings and keeps ROM, MMT, and postural significance separate', () => {
    const parsed = objectiveContentSchema.parse({
      vitals: [{ parameter: 'BP', value: '120/80', site: 'arm', method: 'manual', position: 'sitting' }],
      rom: [{ motion: 'knee flexion', arom: 120 }],
      romSignificance: 'Limited knee flexion',
      mmtSignificance: 'Quadriceps weakness',
      posturalSignificance: 'Antalgic shift',
    });
    expect(parsed.vitals).toHaveLength(1);
    expect(parsed.significance).toBe('');
    expect(parsed.romSignificance).toBe('Limited knee flexion');
    expect(parsed.mmtSignificance).toBe('Quadriceps weakness');
    expect(parsed.posturalSignificance).toBe('Antalgic shift');
  });
  it('enforces the kit session limits for student-authored goals', () => {
    expect(assessmentContentSchema.safeParse({ goals: [{ horizon: 'STG', sessions: 4 }] }).success).toBe(true);
    expect(assessmentContentSchema.safeParse({ goals: [{ horizon: 'STG', sessions: 5 }] }).success).toBe(false);
    expect(assessmentContentSchema.safeParse({ goals: [{ horizon: 'LTG', sessions: 9 }] }).success).toBe(false);
    expect(assessmentContentSchema.safeParse({ impairmentGoals: [{ horizon: 'STG', sessions: 5 }] }).success).toBe(false);
    expect(assessmentContentSchema.safeParse({ activityGoals: [{ horizon: 'LTG', sessions: 9 }] }).success).toBe(false);
    expect(assessmentContentSchema.safeParse({ participationGoals: [{ horizon: 'STG', sessions: 4 }] }).success).toBe(true);
  });
  it('accepts structured plan tables without manufacturing content', () => {
    const parsed=planContentSchema.parse({ interventions: [{ interventionName: 'Student-entered intervention' }], plannedSessions: 8 });
    expect(parsed.interventions[0].interventionName).toBe('Student-entered intervention');
  });
});
