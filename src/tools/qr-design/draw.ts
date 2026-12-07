// Draws a print-ready QR poster, card or banner on a canvas. Used for the live preview and the final file.
import { TEMPLATES, type Design } from '@/lib/link-hub-core';

export type Matrix = { size: number; get: (r: number, c: number) => number };
export const DPI: Record<string, number> = { sticker: 300, card: 300, tent: 300, a5: 300, a4: 220, banner: 100 };
export const pxSize = (key: string) => { const t = TEMPLATES[key], k = (DPI[key] ?? 300) / 25.4; return { w: Math.round(t.w * k), h: Math.round(t.h * k) }; };

const FAMILY: Record<string, string> = {
  sans: 'system-ui, "Segoe UI", Roboto, sans-serif', serif: 'Georgia, "Times New Roman", serif',
  rounded: 'ui-rounded, "Nunito", "Arial Rounded MT Bold", "Trebuchet MS", sans-serif', mono: 'ui-monospace, "Cascadia Mono", Consolas, monospace',
};
let family = FAMILY.sans; // set at the start of every drawDesign call
const rgba = (hex: string, a: number) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };
const onColor = (hex: string) => (lum(hex) > 0.45 ? '#14253D' : '#FFFFFF');
const lum = (hex: string) => { const n = parseInt(hex.slice(1), 16), c = [n >> 16, (n >> 8) & 255, n & 255].map((x) => { const s = x / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
function round(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function cover(ctx: CanvasRenderingContext2D, img: ImageBitmap, x: number, y: number, w: number, h: number) {
  const s = Math.max(w / img.width, h / img.height), dw = img.width * s, dh = img.height * s;
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh); ctx.restore();
}
function wrap(ctx: CanvasRenderingContext2D, text: string, maxW: number, maxLines: number) {
  const lines: string[] = []; let line = '';
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width > maxW && line) { lines.push(line); line = word; } else line = next;
  }
  if (line) lines.push(line);
  return lines.slice(0, maxLines);
}
function drawText(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, maxW: number, size: number, weight: number, color: string, align: CanvasTextAlign, maxLines = 2) {
  if (!text) return y;
  ctx.font = `${weight} ${size}px ${family}`; ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'top';
  const lines = wrap(ctx, text, maxW, maxLines);
  lines.forEach((l, i) => ctx.fillText(l, x, y + i * size * 1.18));
  return y + lines.length * size * 1.18;
}
export function drawQr(ctx: CanvasRenderingContext2D, m: Matrix, x: number, y: number, size: number, fg: string, dots: boolean) {
  const n = m.size, c = size / n; ctx.fillStyle = fg;
  for (let r = 0; r < n; r++) for (let q = 0; q < n; q++) {
    if (!m.get(r, q)) continue;
    const finder = (r < 7 && q < 7) || (r < 7 && q >= n - 7) || (r >= n - 7 && q < 7);
    if (dots && !finder) { ctx.beginPath(); ctx.arc(x + (q + 0.5) * c, y + (r + 0.5) * c, c * 0.46, 0, Math.PI * 2); ctx.fill(); }
    else ctx.fillRect(x + q * c - 0.3, y + r * c - 0.3, c + 0.6, c + 0.6);
  }
}
function qrCard(ctx: CanvasRenderingContext2D, m: Matrix, d: Design, x: number, y: number, s: number) {
  const pad = s * 0.06, fg = lum(d.bg) < 0.35 ? d.bg : '#14253D';
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.28)'; ctx.shadowBlur = s * 0.05; ctx.shadowOffsetY = s * 0.015;
  ctx.fillStyle = '#fff'; round(ctx, x, y, s, s, s * 0.07); ctx.fill(); ctx.restore();
  ctx.lineWidth = s * 0.012; ctx.strokeStyle = d.accent; round(ctx, x, y, s, s, s * 0.07); ctx.stroke();
  drawQr(ctx, m, x + pad, y + pad, s - pad * 2, fg, d.style === 'dots');
}
function hero(ctx: CanvasRenderingContext2D, img: ImageBitmap | null, d: Design, x: number, y: number, w: number, h: number) {
  if (img) { cover(ctx, img, x, y, w, h); return; }
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  ctx.fillStyle = d.accent; ctx.globalAlpha = 0.22; ctx.beginPath(); ctx.arc(x + w * 0.8, y + h * 0.2, Math.min(w, h) * 0.6, 0, Math.PI * 2); ctx.fill();
  ctx.globalAlpha = 0.14; ctx.beginPath(); ctx.arc(x + w * 0.1, y + h * 0.95, Math.min(w, h) * 0.5, 0, Math.PI * 2); ctx.fill(); ctx.restore();
}

function classic(ctx: CanvasRenderingContext2D, w: number, h: number, d: Design, m: Matrix, img: ImageBitmap | null) {
  const u = Math.min(w, h) / 100, square = d.template === 'sticker', wide = !square && w / h >= 1.4;
  ctx.fillStyle = d.bg; ctx.fillRect(0, 0, w, h);
  if (square) {
    const s = w * 0.72; qrCard(ctx, m, d, (w - s) / 2, w * 0.08, s);
    drawText(ctx, d.headline, w / 2, w * 0.08 + s + w * 0.05, w * 0.88, u * 7.5, 800, d.text, 'center', 2);
  } else if (wide) {
    const imgW = w * 0.3; hero(ctx, img, d, 0, 0, imgW, h);
    ctx.fillStyle = d.accent; ctx.fillRect(imgW, 0, h * 0.025, h);
    const s = Math.min(h * 0.78, w * 0.3), tx = imgW + h * 0.1, tw = w - imgW - s - h * 0.3;
    let y = h * 0.14;
    y = drawText(ctx, d.shop.toUpperCase(), tx, y, tw, h * 0.075, 700, d.accent, 'left', 1) + h * 0.03;
    y = drawText(ctx, d.headline, tx, y, tw, h * 0.14, 800, d.text, 'left', 2) + h * 0.04;
    drawText(ctx, d.sub, tx, y, tw, h * 0.07, 500, d.text, 'left', 3);
    qrCard(ctx, m, d, w - s - h * 0.11, (h - s) / 2, s);
  } else {
    const band = h * 0.36; hero(ctx, img, d, 0, 0, w, band);
    ctx.fillStyle = d.accent; ctx.fillRect(0, band, w, u * 1.4);
    let y = band + u * 5;
    y = drawText(ctx, d.shop.toUpperCase(), w / 2, y, w * 0.86, u * 3.6, 700, d.accent, 'center', 1) + u * 1.5;
    y = drawText(ctx, d.headline, w / 2, y, w * 0.86, u * 8.5, 800, d.text, 'center', 2) + u * 1.5;
    y = drawText(ctx, d.sub, w / 2, y, w * 0.8, u * 3.8, 500, d.text, 'center', 2) + u * 4;
    const s = Math.min(w * 0.62, h - y - u * 9); qrCard(ctx, m, d, (w - s) / 2, y, s);
    drawText(ctx, d.cta, w / 2, y + s + u * 2.5, w * 0.86, u * 3.4, 600, d.text, 'center', 1);
  }
}

const isSquare = (w: number, h: number) => w / h > 0.85 && w / h < 1.18;
function badgeCircle(ctx: CanvasRenderingContext2D, img: ImageBitmap | null, d: Design, cx: number, cy: number, r: number) {
  const letter = (d.shop || d.headline).trim().charAt(0).toUpperCase();
  if (!img && !letter) return false;
  ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip();
  if (img) cover(ctx, img, cx - r, cy - r, r * 2, r * 2);
  else { ctx.fillStyle = d.accent; ctx.fillRect(cx - r, cy - r, r * 2, r * 2); ctx.font = `800 ${r * 1.1}px ${family}`; ctx.fillStyle = onColor(d.accent); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(letter, cx, cy + r * 0.04); }
  ctx.restore(); ctx.lineWidth = r * 0.09; ctx.strokeStyle = d.accent; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
  return true;
}
function pill(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, size: number, d: Design, align: 'center' | 'left') {
  if (!text) return y;
  ctx.font = `700 ${size}px ${family}`; const tw = Math.min(ctx.measureText(text).width, size * 22), pw = tw + size * 2.2, ph = size * 2.2, px = align === 'center' ? x - pw / 2 : x;
  ctx.fillStyle = d.accent; round(ctx, px, y, pw, ph, ph / 2); ctx.fill();
  ctx.fillStyle = onColor(d.accent); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, px + pw / 2, y + ph / 2 + size * 0.04, tw);
  return y + ph;
}
type Body = { align: 'center' | 'left'; badge: boolean; pill: boolean; top?: number };
/** Text and QR placed on top of whatever background the layout painted. Handles square, wide and tall shapes. */
function body(ctx: CanvasRenderingContext2D, w: number, h: number, d: Design, m: Matrix, img: ImageBitmap | null, o: Body) {
  const u = Math.min(w, h) / 100, top = o.top ?? 0, left = o.align === 'left';
  if (isSquare(w, h)) {
    const s = w * 0.64; qrCard(ctx, m, d, (w - s) / 2, top + w * 0.07, s);
    drawText(ctx, d.headline, w / 2, top + w * 0.07 + s + w * 0.05, w * 0.88, u * 7.5, 800, d.text, 'center', 2); return;
  }
  if (w / h >= 1.4) { // wide: text on the left, QR on the right
    const pad = h * 0.1, s = Math.min(h * 0.76, w * 0.34); let x = pad;
    if (o.badge && w / h >= 2.2 && badgeCircle(ctx, img, d, pad + h * 0.3, h / 2, h * 0.3)) x = pad + h * 0.6 + h * 0.1;
    const tw = w - s - x - pad * 2; let y = h * 0.15;
    y = drawText(ctx, d.shop.toUpperCase(), x, y, tw, h * 0.075, 700, d.accent, 'left', 1) + h * 0.03;
    y = drawText(ctx, d.headline, x, y, tw, h * 0.15, 800, d.text, 'left', 2) + h * 0.04;
    y = drawText(ctx, d.sub, x, y, tw, h * 0.075, 500, d.text, 'left', 2) + h * 0.05;
    if (o.pill && y < h * 0.8) pill(ctx, d.cta, x, y, h * 0.06, d, 'left');
    qrCard(ctx, m, d, w - s - pad, (h - s) / 2, s); return;
  }
  const pad = u * 8, cx = left ? pad : w / 2, mw = left ? w - pad * 2 : w * 0.86, al: CanvasTextAlign = left ? 'left' : 'center';
  let y = top + (top ? u * 5 : u * 7);
  if (o.badge) { const r = u * 11; if (badgeCircle(ctx, img, d, left ? pad + r : w / 2, y + r, r)) y += r * 2 + u * 3.5; }
  y = drawText(ctx, d.shop.toUpperCase(), cx, y, mw, u * 3.6, 700, d.accent, al, 1) + u * 1.5;
  y = drawText(ctx, d.headline, cx, y, mw, u * 8.5, 800, d.text, al, 2) + u * 1.5;
  y = drawText(ctx, d.sub, cx, y, mw, u * 3.8, 500, d.text, al, 3) + u * 3;
  const foot = o.pill ? u * 14 : u * 11; let s = Math.min(w * (left ? 0.5 : 0.6), h * 0.42), qy = h - s - foot;
  if (qy < y) { qy = y; s = Math.max(w * 0.25, h - y - foot); }
  if (left) { qrCard(ctx, m, d, w - pad - s, qy, s); drawText(ctx, d.cta, pad, qy + s * 0.35, w - s - pad * 3, u * 4.2, 700, d.text, 'left', 4); return; }
  qrCard(ctx, m, d, (w - s) / 2, qy, s);
  if (o.pill) pill(ctx, d.cta, w / 2, qy + s + u * 3, u * 3.4, d, 'center'); else drawText(ctx, d.cta, w / 2, qy + s + u * 2.5, w * 0.86, u * 3.4, 600, d.text, 'center', 1);
}

/** Lays out the design. All sizes come from the canvas size, so the preview and the print file match. */
export function drawDesign(ctx: CanvasRenderingContext2D, w: number, h: number, d: Design, m: Matrix, img: ImageBitmap | null) {
  family = FAMILY[d.font] ?? FAMILY.sans;
  const wide = !isSquare(w, h) && w / h >= 1.4;
  if (d.layout === 'bold') {
    ctx.fillStyle = d.bg; ctx.fillRect(0, 0, w, h); hero(ctx, img, d, 0, 0, w, h);
    const g = wide ? ctx.createLinearGradient(0, 0, w, 0) : ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, rgba(d.bg, wide ? 0.93 : 0.55)); g.addColorStop(1, rgba(d.bg, wide ? 0.5 : 0.94)); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    body(ctx, w, h, d, m, img, { align: 'center', badge: false, pill: false });
  } else if (d.layout === 'minimal') {
    const u = Math.min(w, h) / 100; ctx.fillStyle = d.bg; ctx.fillRect(0, 0, w, h);
    ctx.lineWidth = u * 0.7; ctx.strokeStyle = d.accent; round(ctx, u * 3, u * 3, w - u * 6, h - u * 6, u * 4); ctx.stroke();
    body(ctx, w, h, d, m, img, { align: 'center', badge: true, pill: false });
  } else if (d.layout === 'frame') {
    const u = Math.min(w, h) / 100, mg = u * 4; ctx.fillStyle = d.accent; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = d.bg; round(ctx, mg, mg, w - mg * 2, h - mg * 2, u * 6); ctx.fill();
    ctx.save(); ctx.translate(mg, mg); body(ctx, w - mg * 2, h - mg * 2, d, m, img, { align: 'center', badge: true, pill: true }); ctx.restore();
  } else if (d.layout === 'split' && !wide && !isSquare(w, h)) {
    const band = h * 0.3; ctx.fillStyle = d.bg; ctx.fillRect(0, 0, w, h); hero(ctx, img, d, 0, 0, w, band);
    ctx.fillStyle = d.accent; ctx.fillRect(0, band, w, Math.min(w, h) * 0.014);
    body(ctx, w, h, d, m, img, { align: 'left', badge: false, pill: false, top: band });
  } else classic(ctx, w, h, d, m, img);
}
