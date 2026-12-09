import { describe, expect, it } from 'vitest';
import { classifyBmi } from './ClinicalSectionEditor';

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

  it.each([0, -1, Number.NaN, Number.POSITIVE_INFINITY])('does not classify invalid BMI %s', (bmi) => {
    expect(classifyBmi(bmi)).toBeNull();
  });
});
