import { useState } from 'react';
import { computeTargets, type ProfileInput } from '../lib/targets';
import { NUTRIENT_KEYS, NUTRIENT_META, type Nutrients, type Profile } from '../types';

export function ProfileForm({ profile, onSave }: { profile: Profile; onSave: (p: Profile) => void }) {
  const [p, setP] = useState<Profile>(profile);
  const [saved, setSaved] = useState(false);

  const change = <K extends keyof ProfileInput>(k: K, v: ProfileInput[K]) => {
    const next = { ...p, [k]: v };
    const { targets: _t, ...input } = next;
    setP({ ...next, targets: computeTargets(input) }); // hitung ulang target otomatis
    setSaved(false);
  };
  const num = (v: string) => Math.max(0, Number(v) || 0);

  return (
    <section>
      <h2>Profil & Target</h2>
      <div className="card form">
        <label>Jenis kelamin
          <select value={p.sex} onChange={(e) => change('sex', e.target.value as Profile['sex'])}>
            <option value="male">Laki-laki</option>
            <option value="female">Perempuan</option>
          </select>
        </label>
        <label>Usia (tahun)
          <input type="number" inputMode="numeric" value={p.age} onChange={(e) => change('age', num(e.target.value))} />
        </label>
        <label>Berat badan (kg)
          <input type="number" inputMode="decimal" value={p.weightKg} onChange={(e) => change('weightKg', num(e.target.value))} />
        </label>
        <label>Tinggi badan (cm)
          <input type="number" inputMode="decimal" value={p.heightCm} onChange={(e) => change('heightCm', num(e.target.value))} />
        </label>
        <label>Aktivitas
          <select value={p.activity} onChange={(e) => change('activity', e.target.value as Profile['activity'])}>
            <option value="sedentary">Jarang olahraga</option>
            <option value="light">Ringan (1-3x/minggu)</option>
            <option value="moderate">Sedang (3-5x/minggu)</option>
            <option value="active">Aktif (6-7x/minggu)</option>
            <option value="very_active">Sangat aktif</option>
          </select>
        </label>
        <label>Tujuan
          <select value={p.goal} onChange={(e) => change('goal', e.target.value as Profile['goal'])}>
            <option value="lose">Turunkan berat badan</option>
            <option value="maintain">Jaga berat badan</option>
            <option value="gain">Naikkan berat badan</option>
          </select>
        </label>
      </div>

      <div className="card form">
        <h4>Target harian (bisa diubah manual)</h4>
        {NUTRIENT_KEYS.map((k) => (
          <label key={k}>
            {NUTRIENT_META[k].label} ({NUTRIENT_META[k].unit}{NUTRIENT_META[k].limit ? ', batas maks' : ''})
            <input
              type="number"
              inputMode="numeric"
              value={p.targets[k]}
              onChange={(e) => {
                setP({ ...p, targets: { ...p.targets, [k]: num(e.target.value) } as Nutrients });
                setSaved(false);
              }}
            />
          </label>
        ))}
        <small className="muted">Dihitung dengan rumus Mifflin-St Jeor. Ini perkiraan umum, bukan saran medis.</small>
      </div>

      <button className="primary" onClick={() => { onSave(p); setSaved(true); }}>
        {saved ? 'Tersimpan ✓' : 'Simpan'}
      </button>
    </section>
  );
}
