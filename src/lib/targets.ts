import type { Nutrients, Profile } from '../types';

const ACTIVITY = { sedentary: 1.2, light: 1.375, moderate: 1.55, active: 1.725, very_active: 1.9 } as const;
const GOAL = { lose: -500, maintain: 0, gain: 300 } as const;

export type ProfileInput = Omit<Profile, 'targets'>;

/** Mifflin-St Jeor + faktor aktivitas + penyesuaian tujuan. */
export function computeTargets(p: ProfileInput): Nutrients {
  const bmr = 10 * p.weightKg + 6.25 * p.heightCm - 5 * p.age + (p.sex === 'male' ? 5 : -161);
  const floor = p.sex === 'male' ? 1500 : 1200;
  const kcal = Math.max(floor, Math.round((bmr * ACTIVITY[p.activity] + GOAL[p.goal]) / 10) * 10);
  return {
    kcal,
    carbs: Math.round((kcal * 0.5) / 4),
    protein: Math.round((kcal * 0.2) / 4),
    fat: Math.round((kcal * 0.3) / 9),
    fiber: Math.round((kcal / 1000) * 14),
    sugar: Math.round((kcal * 0.1) / 4), // batas maksimum
    sodium: 2000, // batas maksimum
  };
}

export const DEFAULT_PROFILE_INPUT: ProfileInput = {
  sex: 'male',
  age: 30,
  weightKg: 65,
  heightCm: 168,
  activity: 'light',
  goal: 'maintain',
};

export function defaultProfile(): Profile {
  return { ...DEFAULT_PROFILE_INPUT, targets: computeTargets(DEFAULT_PROFILE_INPUT) };
}
