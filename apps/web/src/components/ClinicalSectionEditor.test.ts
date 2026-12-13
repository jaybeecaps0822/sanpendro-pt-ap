import { describe, expect, it } from 'vitest';
import { classifyBmi, classifyGestationalAge } from './ClinicalSectionEditor';

describe('classifyBmi', () => {
  it.each([
    [15.9, 'Underweight — Severe thinness', '<16.0'],
    [16, 'Underweight — Moderate thinness', '16.0–<17.0'],
    [17, 'Underweight — Mild thinness', '17.0–<18.5'],
    [18.5, 'Normal', '18.5–<25.0'],
    [25, 'Overweight', '25.0–<30.0'],
    [30, 'Obese, Class I', '30.0–<35.0'],
    [35, 'Obese, Class II', '35.0–<40.0'],
    [40, 'Obese, Class III', '≥40.0'],
  ])('classifies BMI %s using the matching adult range', (bmi, label, range) => {
    expect(classifyBmi(bmi)).toEqual({ label, range });
  });

  describe('classifyGestationalAge', () => {
    it('keeps the computed fields empty when no age is entered', () => {
      expect(classifyGestationalAge(0, 0)).toEqual({ totalDays: '', classification: '' });
    });

    it.each([
      [36, 6, 'Preterm'],
      [37, 0, 'Early Term'],
      [38, 6, 'Early Term'],
      [39, 0, 'Full Term'],
      [40, 6, 'Full Term'],
      [41, 0, 'Late Term'],
      [41, 6, 'Late Term'],
      [42, 0, 'Postterm'],
    ])('classifies %s weeks and %s days as %s', (weeks, days, label) => {
      expect(classifyGestationalAge(weeks, days)).toEqual({
        totalDays: weeks * 7 + days,
        classification: label,
      });
    });
  });

  it.each([0, -1, Number.NaN, Number.POSITIVE_INFINITY])('does not classify invalid BMI %s', (bmi) => {
    expect(classifyBmi(bmi)).toBeNull();
  });
});
