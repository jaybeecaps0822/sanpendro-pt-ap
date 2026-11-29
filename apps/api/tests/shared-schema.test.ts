import { describe, expect, it } from 'vitest';
import { loginSchema, registerSchema, patientSchema, MMT_GRADES, DTR_LEGEND } from '@apex/shared';

describe('shared validation and clinical legends', () => {
  it('normalizes email addresses at login', () => {
    expect(loginSchema.parse({ email: '  AJ@SANPEDRO.EDU.PH ', password: 'x' }).email).toBe('aj@sanpedro.edu.ph');
  });
  it('requires matching passwords and institutional identity fields at registration', () => {
    const input = { firstName: 'AJ', middleName: '', lastName: 'Reyes', email: 'aj@sanpedro.edu.ph', studentFacultyId: 'PT-1', role: 'STUDENT', password: 'Apex2026!', confirmPassword: 'wrong' };
    expect(registerSchema.safeParse(input).success).toBe(false);
    expect(registerSchema.safeParse({ ...input, confirmPassword: input.password }).success).toBe(true);
  });
  it('requires a patient name and tolerates optional demographics', () => {
    expect(patientSchema.safeParse({ fullName: '' }).success).toBe(false);
    expect(patientSchema.safeParse({ fullName: 'Demo Patient' }).success).toBe(true);
  });
  it('ships kit-aligned MMT and DTR legends', () => {
    expect(MMT_GRADES.map((item) => item.grade)).toContain('5+');
    expect(MMT_GRADES.map((item) => item.grade)).toContain('1');
    expect(DTR_LEGEND.map((item) => item.grade)).toEqual(['1+', '2+', '3+', '4+']);
  });
});
