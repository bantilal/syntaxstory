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

/** Reads any picture the browser can open (JPG, PNG, WebP, GIF, BMP, AVIF, SVG). */
export async function decodeImage(file: File): Promise<ImageBitmap> {
  if (file.size > MAX_FILE) throw new Error('File too large. The limit is 25 MB.');
  try { return await createImageBitmap(file); } catch { /* fall back to an <img> element */ }
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('x')); i.src = url; });
    const w = img.naturalWidth || 1024, h = img.naturalHeight || 1024;
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    c.getContext('2d')!.drawImage(img, 0, 0, w, h);
    return await createImageBitmap(c);
  } catch { throw new Error(`${file.name} could not be read as a picture.`); }
  finally { URL.revokeObjectURL(url); }
}

export type Format = 'jpg' | 'png' | 'webp' | 'bmp';
export const FORMATS: Record<Format, { mime: string; ext: string; label: string; lossy: boolean }> = {
  jpg: { mime: 'image/jpeg', ext: 'jpg', label: 'JPG', lossy: true },
  png: { mime: 'image/png', ext: 'png', label: 'PNG', lossy: false },
  webp: { mime: 'image/webp', ext: 'webp', label: 'WebP', lossy: true },
  bmp: { mime: 'image/bmp', ext: 'bmp', label: 'BMP', lossy: false },
};

/** Encodes a 24-bit BMP file (browsers cannot save BMP from a canvas). */
function bmpBlob(img: ImageBitmap): Blob {
  const w = img.width, h = img.height, c = document.createElement('canvas'); c.width = w; c.height = h;
  const ctx = c.getContext('2d')!; ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h); ctx.drawImage(img, 0, 0);
  const px = ctx.getImageData(0, 0, w, h).data, row = (w * 3 + 3) & ~3, size = 54 + row * h;
  const buf = new ArrayBuffer(size), v = new DataView(buf);
  v.setUint16(0, 0x4d42, true); v.setUint32(2, size, true); v.setUint32(10, 54, true); v.setUint32(14, 40, true);
  v.setInt32(18, w, true); v.setInt32(22, h, true); v.setUint16(26, 1, true); v.setUint16(28, 24, true); v.setUint32(34, row * h, true);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const s = ((h - 1 - y) * w + x) * 4, d = 54 + y * row + x * 3;
    v.setUint8(d, px[s + 2]); v.setUint8(d + 1, px[s + 1]); v.setUint8(d + 2, px[s]);
  }
  return new Blob([buf], { type: 'image/bmp' });
}
export async function encodeImage(img: ImageBitmap, format: Format, quality = 0.92): Promise<Blob> {
  if (format === 'bmp') return bmpBlob(img);
  const f = FORMATS[format];
  const blob = await render(img, img.width, img.height, f.mime, quality);
  if (blob.type !== f.mime) throw new Error(`This browser cannot save ${f.label}. Try another format.`);
  return blob;
}
