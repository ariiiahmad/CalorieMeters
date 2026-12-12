import type { FoodItem } from '../types';

/** Basis data lokal (perkiraan per 100 g) untuk input manual tanpa AI. */
interface Base { name: string; kcal: number; carbs: number; protein: number; fat: number; fiber: number; sugar: number; sodium: number; serving: number }

const DB: Base[] = [
  { name: 'Nasi putih', kcal: 130, carbs: 28, protein: 2.7, fat: 0.3, fiber: 0.4, sugar: 0, sodium: 1, serving: 150 },
  { name: 'Nasi goreng', kcal: 170, carbs: 25, protein: 4.5, fat: 6, fiber: 1, sugar: 1, sodium: 400, serving: 200 },
  { name: 'Mie instan (matang)', kcal: 180, carbs: 26, protein: 4, fat: 7, fiber: 1, sugar: 1, sodium: 500, serving: 250 },
  { name: 'Bubur ayam', kcal: 90, carbs: 14, protein: 4, fat: 2, fiber: 0.5, sugar: 0.5, sodium: 250, serving: 300 },
  { name: 'Roti tawar', kcal: 265, carbs: 49, protein: 9, fat: 3.2, fiber: 2.7, sugar: 5, sodium: 490, serving: 50 },
  { name: 'Ayam goreng', kcal: 260, carbs: 8, protein: 27, fat: 13, fiber: 0.3, sugar: 0, sodium: 400, serving: 100 },
  { name: 'Ayam bakar', kcal: 190, carbs: 2, protein: 28, fat: 8, fiber: 0, sugar: 1, sodium: 350, serving: 100 },
  { name: 'Telur rebus', kcal: 155, carbs: 1.1, protein: 13, fat: 11, fiber: 0, sugar: 1.1, sodium: 124, serving: 50 },
  { name: 'Telur dadar', kcal: 185, carbs: 1.5, protein: 11, fat: 15, fiber: 0, sugar: 1, sodium: 200, serving: 60 },
  { name: 'Ikan goreng', kcal: 230, carbs: 6, protein: 22, fat: 13, fiber: 0, sugar: 0, sodium: 300, serving: 100 },
  { name: 'Tempe goreng', kcal: 330, carbs: 12, protein: 19, fat: 23, fiber: 4, sugar: 0.5, sodium: 10, serving: 50 },
  { name: 'Tahu goreng', kcal: 270, carbs: 7, protein: 16, fat: 20, fiber: 1, sugar: 1, sodium: 15, serving: 50 },
  { name: 'Daging sapi rendang', kcal: 195, carbs: 5, protein: 22, fat: 10, fiber: 1, sugar: 1, sodium: 500, serving: 80 },
  { name: 'Sate ayam', kcal: 220, carbs: 8, protein: 22, fat: 11, fiber: 1, sugar: 5, sodium: 400, serving: 100 },
  { name: 'Bakso', kcal: 170, carbs: 10, protein: 11, fat: 9, fiber: 0.5, sugar: 1, sodium: 450, serving: 150 },
  { name: 'Soto ayam (berkuah)', kcal: 60, carbs: 4, protein: 5, fat: 3, fiber: 0.5, sugar: 0.5, sodium: 300, serving: 300 },
  { name: 'Gado-gado', kcal: 140, carbs: 12, protein: 6, fat: 8, fiber: 3, sugar: 4, sodium: 250, serving: 250 },
  { name: 'Sayur bayam', kcal: 35, carbs: 5, protein: 2.5, fat: 1, fiber: 2, sugar: 1, sodium: 150, serving: 100 },
  { name: 'Capcay', kcal: 70, carbs: 7, protein: 4, fat: 3, fiber: 2, sugar: 2, sodium: 300, serving: 150 },
  { name: 'Kentang goreng', kcal: 312, carbs: 41, protein: 3.4, fat: 15, fiber: 3.8, sugar: 0.3, sodium: 210, serving: 100 },
  { name: 'Pisang', kcal: 89, carbs: 23, protein: 1.1, fat: 0.3, fiber: 2.6, sugar: 12, sodium: 1, serving: 100 },
  { name: 'Apel', kcal: 52, carbs: 14, protein: 0.3, fat: 0.2, fiber: 2.4, sugar: 10, sodium: 1, serving: 150 },
  { name: 'Jeruk', kcal: 47, carbs: 12, protein: 0.9, fat: 0.1, fiber: 2.4, sugar: 9, sodium: 0, serving: 150 },
  { name: 'Susu sapi', kcal: 61, carbs: 4.8, protein: 3.2, fat: 3.3, fiber: 0, sugar: 5, sodium: 43, serving: 250 },
  { name: 'Teh manis', kcal: 40, carbs: 10, protein: 0, fat: 0, fiber: 0, sugar: 10, sodium: 2, serving: 250 },
  { name: 'Kopi susu gula', kcal: 55, carbs: 9, protein: 1.5, fat: 1.5, fiber: 0, sugar: 8, sodium: 25, serving: 250 },
  { name: 'Minuman soda', kcal: 42, carbs: 10.6, protein: 0, fat: 0, fiber: 0, sugar: 10.6, sodium: 5, serving: 330 },
  { name: 'Biskuit', kcal: 450, carbs: 70, protein: 7, fat: 16, fiber: 2, sugar: 20, sodium: 400, serving: 30 },
  { name: 'Cokelat batang', kcal: 535, carbs: 59, protein: 7.7, fat: 30, fiber: 3.4, sugar: 48, sodium: 80, serving: 40 },
  { name: 'Gorengan (bakwan)', kcal: 250, carbs: 28, protein: 4, fat: 14, fiber: 2, sugar: 2, sodium: 350, serving: 60 },
];

export function searchFoods(q: string): { name: string; serving: number }[] {
  const s = q.trim().toLowerCase();
  if (!s) return [];
  return DB.filter((f) => f.name.toLowerCase().includes(s)).map(({ name, serving }) => ({ name, serving }));
}

export function foodFor(name: string, grams: number): FoodItem | null {
  const b = DB.find((f) => f.name === name);
  if (!b) return null;
  const k = grams / 100;
  const r = (n: number) => Math.round(n * k * 10) / 10;
  return { name, grams, kcal: Math.round(b.kcal * k), carbs: r(b.carbs), protein: r(b.protein), fat: r(b.fat), fiber: r(b.fiber), sugar: r(b.sugar), sodium: Math.round(b.sodium * k) };
}
