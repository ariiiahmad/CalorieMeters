import { useEffect, useState } from 'react';
import { entriesInRange } from '../lib/db';
import { shiftDate, toDateKey, formatDate } from '../lib/date';
import { nutrientStatus, STATUS_COLOR } from '../lib/status';
import { NUTRIENT_KEYS, NUTRIENT_META, type Nutrients, type Profile } from '../types';
import { sumNutrients } from './Dashboard';

export function History({ profile, version }: { profile: Profile; version: number }) {
  const [days, setDays] = useState(7);
  const [rows, setRows] = useState<{ date: string; total: Nutrients; count: number }[]>([]);

  useEffect(() => {
    const today = toDateKey();
    const from = shiftDate(today, -(days - 1));
    entriesInRange(from, today).then((all) => {
      const out = [];
      for (let i = days - 1; i >= 0; i--) {
        const date = shiftDate(today, -i);
        const list = all.filter((e) => e.date === date);
        out.push({ date, total: sumNutrients(list), count: list.length });
      }
      setRows(out);
    });
  }, [days, version]);

  const logged = rows.filter((r) => r.count > 0);
  const avg = (k: keyof Nutrients) => (logged.length ? logged.reduce((s, r) => s + r.total[k], 0) / logged.length : 0);
  const maxKcal = Math.max(profile.targets.kcal * 1.3, ...rows.map((r) => r.total.kcal));

  return (
    <section>
      <h2>Riwayat</h2>
      <div className="seg">
        {[7, 14, 30].map((d) => (
          <button key={d} className={days === d ? 'active' : ''} onClick={() => setDays(d)}>
            {d} hari
          </button>
        ))}
      </div>

      <div className="card">
        <h4>Rata-rata harian ({logged.length} hari tercatat)</h4>
        {NUTRIENT_KEYS.map((k) => {
          const v = avg(k);
          const st = nutrientStatus(k, v, profile.targets[k]);
          return (
            <div className="row" key={k}>
              <span>{NUTRIENT_META[k].label}</span>
              <span style={{ color: logged.length ? STATUS_COLOR[st] : undefined }}>
                {Math.round(v)} / {profile.targets[k]} {NUTRIENT_META[k].unit} {logged.length ? `· ${st}` : ''}
              </span>
            </div>
          );
        })}
      </div>

      <div className="card">
        <h4>Kalori per hari</h4>
        <div className="chart">
          {rows.map((r) => {
            const st = nutrientStatus('kcal', r.total.kcal, profile.targets.kcal);
            return (
              <div className="col" key={r.date} title={`${formatDate(r.date)}: ${Math.round(r.total.kcal)} kkal`}>
                <div className="bar" style={{ height: `${(r.total.kcal / maxKcal) * 100}%`, background: r.count ? STATUS_COLOR[st] : '#e5e7eb' }} />
                {days <= 14 && <small>{r.date.slice(8)}</small>}
              </div>
            );
          })}
          <div className="target-line" style={{ bottom: `${(profile.targets.kcal / maxKcal) * 100}%` }} />
        </div>
        <small className="muted">Garis = target {profile.targets.kcal} kkal. Hijau cukup, kuning kurang, merah berlebih.</small>
      </div>
    </section>
  );
}
