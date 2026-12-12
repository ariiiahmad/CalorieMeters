import type { FoodItem } from '../types';

export class ApiError extends Error {
  constructor(public code: string, message: string) {
    super(message);
  }
}

/** Perkecil foto agar upload ringan dan hemat kuota AI. */
export async function resizeImage(file: File, maxSide = 1024): Promise<{ base64: string; mimeType: string; dataUrl: string }> {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, maxSide / Math.max(bmp.width, bmp.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bmp.width * scale);
  canvas.height = Math.round(bmp.height * scale);
  canvas.getContext('2d')!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
  return { base64: dataUrl.split(',')[1], mimeType: 'image/jpeg', dataUrl };
}

export async function analyzePhoto(base64: string, mimeType: string): Promise<(FoodItem & { confidence: number })[]> {
  let res: Response;
  try {
    res = await fetch('/api/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ image: base64, mimeType }),
    });
  } catch {
    throw new ApiError('NETWORK', 'Tidak bisa menghubungi server.');
  }
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(body.error ?? 'UNKNOWN', body.message ?? 'Analisis gagal.');
  return body.items;
}
