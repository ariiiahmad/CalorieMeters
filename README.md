# CalorieMeters
Aplikasi hitung kalori dan gizi harian (PWA). Foto makanan, kemasan, atau minuman, lalu catat kalori, karbohidrat, protein, lemak, serat, gula, dan natrium. Dasbor menunjukkan apakah target harian sudah tercukupi.

## Menjalankan
```bash
npm install
cp .env.example .env   # opsional, isi GEMINI_API_KEY untuk analisis foto
npm run dev            # web di http://localhost:5173, API di :8787
```
Produksi: `npm run build && npm start` (server menyajikan folder `dist` dan API di port 8787).

Kamera di HP butuh HTTPS (localhost dikecualikan).

## API key Gemini (gratis)
Buat key di https://aistudio.google.com/apikey lalu isi `GEMINI_API_KEY` di `.env`. Tanpa key, aplikasi tetap bisa dipakai lewat pencarian manual (basis data makanan Indonesia bawaan) dan input nutrisi sendiri. Foto hanya dikirim ke Gemini saat tombol foto dipakai.

## Struktur
- `src/` aplikasi React: dasbor harian, tambah makanan, riwayat, profil/target.
- `src/lib/db.ts` data tersimpan lokal di IndexedDB (tanpa login).
- `src/lib/targets.ts` target harian dari rumus Mifflin-St Jeor.
- `api/` fungsi serverless (Vercel); `analyze.ts` memanggil Gemini dan menjaga key tetap di server.
- `server/` server Express untuk pengembangan lokal, memakai handler yang sama dari `api/`.

Estimasi gizi dari foto hanya perkiraan dan bukan saran medis.

## Deploy dan install di HP
Aplikasi ini PWA, jadi bisa dipasang ke layar utama HP setelah di-deploy dengan HTTPS. Vercel (paket Hobby) gratis dan tanpa kartu.
1. Login di https://vercel.com dengan akun GitHub, lalu **Add New > Project** dan impor repo ini.
2. Di **Environment Variables**, tambahkan `GEMINI_API_KEY` (dan opsional `GEMINI_MODEL`).
3. Klik **Deploy**. Backend berjalan sebagai serverless function di folder `api/`.
4. Buka URL hasil deploy di HP. Android (Chrome): menu ⋮ lalu **Instal aplikasi**. iPhone (Safari): Bagikan lalu **Tambah ke Layar Utama**.
