import { useRef, useState } from 'react';
import { analyzePhoto, ApiError, resizeImage } from '../lib/api';
import { addEntries } from '../lib/db';
import { toDateKey } from '../lib/date';
import { foodFor, searchFoods } from '../lib/foods';
import { NUTRIENT_KEYS, type Entry, type FoodItem, type Meal } from '../types';
import { MEAL_LABEL } from './Dashboard';

interface Draft {
  id: string;
  base: FoodItem; // nilai awal; nutrisi diskalakan dari sini saat gram diubah
  name: string;
  grams: number;
  confidence?: number;
}

const uid = () => crypto.randomUUID();

function defaultMeal(): Meal {
  const h = new Date().getHours();
  return h < 10 ? 'sarapan' : h < 15 ? 'siang' : h < 21 ? 'malam' : 'camilan';
}

function scaled(d: Draft): FoodItem {
  const k = d.base.grams > 0 ? d.grams / d.base.grams : 0;
  const out = { name: d.name, grams: d.grams } as FoodItem;
  for (const key of NUTRIENT_KEYS) out[key] = Math.round(d.base[key] * k * 10) / 10;
  return out;
}

export function AddFood({ onSaved }: { onSaved: () => void }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string>();
  const [drafts, setDrafts] = useState<Draft[]>([]);
  const [meal, setMeal] = useState<Meal>(defaultMeal());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const [query, setQuery] = useState('');

  const onFile = async (file?: File) => {
    if (!file) return;
    setError(undefined);
    setBusy(true);
    try {
      const img = await resizeImage(file);
      setPreview(img.dataUrl);
      const items = await analyzePhoto(img.base64, img.mimeType);
      if (!items.length) setError('Tidak ada makanan yang terdeteksi. Coba foto lebih dekat atau tambah manual.');
      setDrafts((d) => [...d, ...items.map((it) => ({ id: uid(), base: it, name: it.name, grams: it.grams || 100, confidence: it.confidence }))]);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Gagal memproses foto.');
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const addManual = (name: string, serving: number) => {
    const f = foodFor(name, serving);
    if (f) setDrafts((d) => [...d, { id: uid(), base: f, name: f.name, grams: f.grams }]);
    setQuery('');
  };

  const addBlank = () => {
    const base = { name: query.trim() || 'Makanan', grams: 100, kcal: 0, carbs: 0, protein: 0, fat: 0, fiber: 0, sugar: 0, sodium: 0 };
    setDrafts((d) => [...d, { id: uid(), base, name: base.name, grams: 100 }]);
    setQuery('');
  };

  const patch = (id: string, p: Partial<Draft>) => setDrafts((d) => d.map((x) => (x.id === id ? { ...x, ...p } : x)));
  const patchBase = (id: string, key: keyof FoodItem, v: number) =>
    setDrafts((d) => d.map((x) => (x.id === id ? { ...x, base: { ...x.base, [key]: v } } : x)));

  const save = async () => {
    const now = Date.now();
    const entries: Entry[] = drafts.map((d, i) => ({ ...scaled(d), id: uid(), date: toDateKey(), ts: now + i, meal }));
    await addEntries(entries);
    onSaved();
  };

  const results = searchFoods(query);
  const total = drafts.reduce((s, d) => s + scaled(d).kcal, 0);

  return (
    <section>
      <h2>Tambah Makanan</h2>

      <input ref={fileRef} type="file" accept="image/*" capture="environment" hidden onChange={(e) => onFile(e.target.files?.[0])} />
      <button className="primary big-btn" disabled={busy} onClick={() => fileRef.current?.click()}>
        {busy ? 'Menganalisis foto…' : '📷 Foto Makanan / Kemasan'}
      </button>
      <p className="muted">Foto piring, kaleng, kemasan, minuman, atau tabel Informasi Nilai Gizi.</p>
      {preview && <img className="preview" src={preview} alt="Foto makanan" />}
      {error && <div className="error">{error}</div>}

      <div className="card">
        <h4>Atau cari manual</h4>
        <input placeholder="Cari: nasi, ayam, teh…" value={query} onChange={(e) => setQuery(e.target.value)} />
        {results.map((r) => (
          <button className="result" key={r.name} onClick={() => addManual(r.name, r.serving)}>
            {r.name} <small className="muted">· {r.serving} g</small>
          </button>
        ))}
        {query.trim() && (
          <button className="result" onClick={addBlank}>
            + Tambah “{query.trim()}” dan isi nutrisi sendiri
          </button>
        )}
      </div>

      {drafts.length > 0 && (
        <>
          <h3>Periksa hasil</h3>
          <p className="muted">Estimasi dari foto bisa meleset. Ubah nama, porsi (gram), atau nutrisi bila perlu.</p>
          {drafts.map((d) => {
            const s = scaled(d);
            return (
              <div className="card draft" key={d.id}>
                <div className="row">
                  <input value={d.name} onChange={(e) => patch(d.id, { name: e.target.value })} />
                  <button className="icon" aria-label="Buang" onClick={() => setDrafts((x) => x.filter((y) => y.id !== d.id))}>✕</button>
                </div>
                {d.confidence !== undefined && d.confidence < 0.6 && <small className="warn">Keyakinan AI rendah, mohon dicek.</small>}
                <div className="grid">
                  <label>Porsi (g)
                    <input type="number" inputMode="decimal" value={d.grams} onChange={(e) => patch(d.id, { grams: Math.max(0, Number(e.target.value) || 0) })} />
                  </label>
                  {(['kcal', 'carbs', 'protein', 'fat', 'fiber', 'sugar', 'sodium'] as const).map((k) => (
                    <label key={k}>
                      {{ kcal: 'Kkal', carbs: 'Karbo', protein: 'Protein', fat: 'Lemak', fiber: 'Serat', sugar: 'Gula', sodium: 'Natrium mg' }[k]}
                      <input type="number" inputMode="decimal" value={s[k]} onChange={(e) => patchBase(d.id, k, (Math.max(0, Number(e.target.value) || 0) * (d.base.grams || 1)) / (d.grams || 1))} />
                    </label>
                  ))}
                </div>
              </div>
            );
          })}

          <label className="card form">Waktu makan
            <select value={meal} onChange={(e) => setMeal(e.target.value as Meal)}>
              {(Object.keys(MEAL_LABEL) as Meal[]).map((m) => <option key={m} value={m}>{MEAL_LABEL[m]}</option>)}
            </select>
          </label>
          <button className="primary" onClick={save}>Simpan ({Math.round(total)} kkal)</button>
        </>
      )}
    </section>
  );
}
