export class AnalyzeError extends Error {
  constructor(public status: number, public code: string, message: string) {
    super(message);
  }
}

const PROMPT = `Kamu ahli gizi. Analisis foto ini. Foto bisa berisi makanan di piring, makanan/minuman kemasan atau kaleng, atau tabel "Informasi Nilai Gizi".
Aturan:
- Pisahkan setiap jenis makanan/minuman menjadi satu item (misal nasi, ayam goreng, sayur terpisah).
- Estimasi berat porsi dalam gram (minuman: ml dianggap gram) dari ukuran visual.
- Jika ada label gizi yang terbaca, gunakan angkanya dan hitung untuk seluruh isi kemasan/porsi yang terlihat.
- Nilai nutrisi adalah TOTAL untuk porsi tersebut, bukan per 100 g.
- Gunakan nama dalam Bahasa Indonesia.
- Jika tidak ada makanan di foto, kembalikan items kosong.
- confidence 0 sampai 1.`;

const num = { type: 'NUMBER' };
const SCHEMA = {
  type: 'OBJECT',
  properties: {
    items: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          name: { type: 'STRING' },
          grams: num,
          kcal: num,
          carbs: num,
          protein: num,
          fat: num,
          fiber: num,
          sugar: num,
          sodium: { type: 'NUMBER', description: 'natrium dalam mg' },
          confidence: num,
        },
        required: ['name', 'grams', 'kcal', 'carbs', 'protein', 'fat', 'fiber', 'sugar', 'sodium', 'confidence'],
      },
    },
  },
  required: ['items'],
};

const FIELDS = ['grams', 'kcal', 'carbs', 'protein', 'fat', 'fiber', 'sugar', 'sodium', 'confidence'] as const;

export async function analyzeImage(base64: string, mimeType: string) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) {
    throw new AnalyzeError(503, 'NO_API_KEY', 'Analisis foto belum aktif: GEMINI_API_KEY belum diatur di server.');
  }
  const model = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;

  const r = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
    body: JSON.stringify({
      contents: [{ parts: [{ text: PROMPT }, { inline_data: { mime_type: mimeType, data: base64 } }] }],
      generationConfig: { responseMimeType: 'application/json', responseSchema: SCHEMA, temperature: 0.2 },
    }),
  });
  if (!r.ok) {
    const status = r.status === 429 ? 429 : 502;
    throw new AnalyzeError(status, 'UPSTREAM', r.status === 429 ? 'Kuota AI habis, coba lagi nanti.' : `AI gagal merespons (${r.status}).`);
  }
  const data: any = await r.json();
  const text: string | undefined = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new AnalyzeError(502, 'EMPTY', 'AI tidak mengembalikan hasil.');

  let parsed: any;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new AnalyzeError(502, 'BAD_JSON', 'Format hasil AI tidak valid.');
  }
  const items = (Array.isArray(parsed.items) ? parsed.items : []).map((it: any) => {
    const out: Record<string, unknown> = { name: String(it.name ?? 'Makanan').slice(0, 80) };
    for (const f of FIELDS) {
      const v = Number(it[f]);
      out[f] = Number.isFinite(v) && v >= 0 ? v : 0;
    }
    return out;
  });
  return { items };
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

/** Handler serverless (Vercel): POST /api/analyze */
export async function POST(request: Request) {
  const body: any = await request.json().catch(() => null);
  const { image, mimeType } = body ?? {};
  if (typeof image !== 'string' || !/^image\/(jpeg|png|webp)$/.test(mimeType ?? '')) {
    return json({ error: 'BAD_REQUEST', message: 'Gambar tidak valid.' }, 400);
  }
  try {
    return json(await analyzeImage(image, mimeType));
  } catch (e) {
    if (e instanceof AnalyzeError) return json({ error: e.code, message: e.message }, e.status);
    console.error(e);
    return json({ error: 'INTERNAL', message: 'Terjadi kesalahan di server.' }, 500);
  }
}
