import { NUTRIENT_META, type NutrientKey } from '../types';

export type Status = 'kurang' | 'cukup' | 'berlebih' | 'aman' | 'melebihi';

export function nutrientStatus(key: NutrientKey, value: number, target: number): Status {
  const ratio = target > 0 ? value / target : 0;
  if (NUTRIENT_META[key].limit) return ratio > 1 ? 'melebihi' : 'aman';
  if (ratio < 0.85) return 'kurang';
  if (ratio <= 1.15) return 'cukup';
  return 'berlebih';
}

export const STATUS_COLOR: Record<Status, string> = {
  kurang: '#f59e0b',
  cukup: '#16a34a',
  berlebih: '#dc2626',
  aman: '#16a34a',
  melebihi: '#dc2626',
};
