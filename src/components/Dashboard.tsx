import { useEffect, useState } from 'react';
import { deleteEntry, entriesForDate } from '../lib/db';
import { formatDate, shiftDate, toDateKey } from '../lib/date';
import { NUTRIENT_KEYS, type Entry, type Nutrients, type Profile, type Meal } from '../types';
import { NutrientBar } from './NutrientBar';

export const MEAL_LABEL: Record<Meal, string> = { sarapan: 'Sarapan', siang: 'Makan Siang', malam: 'Makan Malam', camilan: 'Camilan' };

export function sumNutrients(entries: Entry[]): Nutrients {
  const t = { kcal: 0, carbs: 0, protein: 0, fat: 0, fiber: 0, sugar: 0, sodium: 0 };
  for (const e of entries) for (const k of NUTRIENT_KEYS) t[k] += e[k];
  return t;
}

export function Dashboard({ profile, version, onChanged }: { profile: Profile; version: number; onChanged: () => void }) {
  const [date, setDate] = useState(toDateKey());
  const [entries, setEntries] = useState<Entry[]>([]);

  useEffect(() => {
    entriesForDate(date).then(setEntries);
  }, [date, version]);

  const total = sumNutrients(entries);
  const isToday = date === toDateKey();

  return (
    <section>
      <div className="daynav">
        <button onClick={() => setDate(shiftDate(date, -1))}>‹</button>
        <h2>{isToday ? 'Hari Ini' : formatDate(date)}</h2>
        <button disabled={isToday} onClick={() => setDate(shiftDate(date, 1))}>›</button>
      </div>

      <div className="card kcal">
        <div className="big">{Math.round(total.kcal)}</div>
        <div>dari {profile.targets.kcal} kkal</div>
        <div className="muted">
          {total.kcal <= profile.targets.kcal ? `Sisa ${Math.round(profile.targets.kcal - total.kcal)} kkal` : `Lebih ${Math.round(total.kcal - profile.targets.kcal)} kkal`}
        </div>
      </div>

      <div className="card">
        {NUTRIENT_KEYS.map((k) => (
          <NutrientBar key={k} k={k} value={total[k]} target={profile.targets[k]} />
        ))}
      </div>

      <h3>Makanan yang dicatat</h3>
      {entries.length === 0 && <p className="muted">Belum ada catatan. Buka tab Tambah untuk memotret makanan.</p>}
      {(Object.keys(MEAL_LABEL) as Meal[]).map((m) => {
        const list = entries.filter((e) => e.meal === m);
        if (!list.length) return null;
        return (
          <div className="card" key={m}>
            <h4>
              {MEAL_LABEL[m]} · {Math.round(list.reduce((s, e) => s + e.kcal, 0))} kkal
            </h4>
            {list.map((e) => (
              <div className="row" key={e.id}>
                <div>
                  <div>{e.name}</div>
                  <small className="muted">
                    {Math.round(e.grams)} g · {Math.round(e.kcal)} kkal · K {Math.round(e.carbs)} · P {Math.round(e.protein)} · L {Math.round(e.fat)}
                  </small>
                </div>
                <button
                  className="icon"
                  aria-label={`Hapus ${e.name}`}
                  onClick={async () => {
                    await deleteEntry(e.id);
                    onChanged();
                  }}
                >
                  🗑
                </button>
              </div>
            ))}
          </div>
        );
      })}
    </section>
  );
}
