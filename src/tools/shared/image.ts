// Canvas helpers. Everything runs in the browser; files never leave the device.
export const MAX_FILE = 25 * 1048576;
export async function readImage(file: File) {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) throw new Error('Unsupported type. Use JPG, PNG or WebP.');
  if (file.size > MAX_FILE) throw new Error('File too large. The limit is 25 MB.');
  try { return await createImageBitmap(file); } catch { throw new Error('This image could not be read.'); }
}
export function render(img: ImageBitmap, w: number, h: number, type: string, quality = 0.92, crop = false): Promise<Blob> {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const ctx = c.getContext('2d')!;
  if (type === 'image/jpeg') { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h); }
  ctx.imageSmoothingQuality = 'high';
  if (crop) { // centre crop to the target shape
    const s = Math.max(w / img.width, h / img.height);
    ctx.drawImage(img, (w - img.width * s) / 2, (h - img.height * s) / 2, img.width * s, img.height * s);
  } else ctx.drawImage(img, 0, 0, w, h);
  return new Promise((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error('Could not create the image.'))), type, quality));
}
/** Best JPEG under maxBytes: search quality, then (unless fixed) scale down. */
export async function toTarget(img: ImageBitmap, maxBytes: number, size?: { w: number; h: number }) {
  let w = size?.w ?? img.width, h = size?.h ?? img.height;
  for (let step = 0; step < 14; step++) {
    let lo = 0.2, hi = 0.95, best: Blob | null = null;
    for (let i = 0; i < 7; i++) {
      const mid = (lo + hi) / 2, blob = await render(img, w, h, 'image/jpeg', mid, !!size);
      if (blob.size <= maxBytes) { best = blob; lo = mid; } else hi = mid;
    }
    if (!best) { const low = await render(img, w, h, 'image/jpeg', 0.2, !!size); if (low.size <= maxBytes) best = low; }
    if (best) return { blob: best, w, h };
    if (size) break;
    w = Math.max(1, Math.round(w * 0.82)); h = Math.max(1, Math.round(h * 0.82));
  }
  throw new Error('Could not reach that size. Try a larger KB limit.');
}
