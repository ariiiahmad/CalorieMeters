import { NUTRIENT_META, type NutrientKey } from '../types';
import { nutrientStatus, STATUS_COLOR } from '../lib/status';

export function NutrientBar({ k, value, target }: { k: NutrientKey; value: number; target: number }) {
  const meta = NUTRIENT_META[k];
  const status = nutrientStatus(k, value, target);
  const pct = target > 0 ? Math.min(100, (value / target) * 100) : 0;
  const remaining = Math.round(target - value);
  return (
    <div className="nbar">
      <div className="nbar-head">
        <strong>{meta.label}</strong>
        <span>
          {Math.round(value)} / {Math.round(target)} {meta.unit}
          {meta.limit ? ' (maks)' : ''}
        </span>
      </div>
      <div className="track">
        <div className="fill" style={{ width: `${pct}%`, background: STATUS_COLOR[status] }} />
      </div>
      <small style={{ color: STATUS_COLOR[status] }}>
        {status === 'kurang' && `Kurang, sisa ${remaining} ${meta.unit}`}
        {status === 'cukup' && 'Sudah tercukupi'}
        {status === 'berlebih' && `Berlebih ${-remaining} ${meta.unit}`}
        {status === 'aman' && `Aman, sisa ${remaining} ${meta.unit}`}
        {status === 'melebihi' && `Melebihi batas ${-remaining} ${meta.unit}`}
      </small>
    </div>
  );
}
