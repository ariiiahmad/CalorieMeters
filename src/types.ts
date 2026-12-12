export const NUTRIENT_KEYS = ['kcal', 'carbs', 'protein', 'fat', 'fiber', 'sugar', 'sodium'] as const;
export type NutrientKey = (typeof NUTRIENT_KEYS)[number];
export type Nutrients = Record<NutrientKey, number>;

export interface FoodItem extends Nutrients {
  name: string;
  grams: number;
}

export type Meal = 'sarapan' | 'siang' | 'malam' | 'camilan';

export interface Entry extends FoodItem {
  id: string;
  date: string; // YYYY-MM-DD (waktu lokal)
  ts: number;
  meal: Meal;
}

export interface Profile {
  sex: 'male' | 'female';
  age: number;
  weightKg: number;
  heightCm: number;
  activity: 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active';
  goal: 'lose' | 'maintain' | 'gain';
  targets: Nutrients; // bisa diubah manual
}

export const NUTRIENT_META: Record<NutrientKey, { label: string; unit: string; limit?: boolean }> = {
  kcal: { label: 'Kalori', unit: 'kkal' },
  carbs: { label: 'Karbohidrat', unit: 'g' },
  protein: { label: 'Protein', unit: 'g' },
  fat: { label: 'Lemak', unit: 'g' },
  fiber: { label: 'Serat', unit: 'g' },
  sugar: { label: 'Gula', unit: 'g', limit: true },
  sodium: { label: 'Natrium', unit: 'mg', limit: true },
};
