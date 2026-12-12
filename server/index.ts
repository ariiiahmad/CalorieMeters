import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { existsSync } from 'node:fs';
import { analyzeImage, AnalyzeError } from '../api/analyze.js';

const app = express();
app.use(express.json({ limit: '8mb' }));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, aiEnabled: Boolean(process.env.GEMINI_API_KEY) });
});

app.post('/api/analyze', async (req, res) => {
  const { image, mimeType } = req.body ?? {};
  if (typeof image !== 'string' || !/^image\/(jpeg|png|webp)$/.test(mimeType ?? '')) {
    res.status(400).json({ error: 'BAD_REQUEST', message: 'Gambar tidak valid.' });
    return;
  }
  try {
    res.json(await analyzeImage(image, mimeType));
  } catch (e) {
    if (e instanceof AnalyzeError) {
      res.status(e.status).json({ error: e.code, message: e.message });
    } else {
      console.error(e);
      res.status(500).json({ error: 'INTERNAL', message: 'Terjadi kesalahan di server.' });
    }
  }
});

const dist = path.resolve('dist');
if (existsSync(dist)) {
  app.use(express.static(dist));
  app.get('*', (_req, res) => res.sendFile(path.join(dist, 'index.html')));
}

const port = Number(process.env.PORT ?? 8787);
app.listen(port, () => console.log(`API berjalan di http://localhost:${port}`));
