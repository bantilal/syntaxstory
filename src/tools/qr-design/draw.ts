// Draws a print-ready QR poster, card or banner on a canvas. Used for the live preview and the final file.
// Every movable part (QR, texts, badge, picture) is drawn through `part()`, which applies the person's
// own move and resize, and records the part's box so the preview can be dragged with a mouse or finger.
import { SCREEN, TEMPLATES, type Design, type Part } from '@/lib/link-hub-core';
import { keepInside } from '@/lib/drag';

export type Matrix = { size: number; get: (r: number, c: number) => number };
/** One part's box on the canvas, in canvas pixels. 'photo' is the picture (dragging it pans the picture). */
export type Box = { key: Part | 'photo'; x: number; y: number; w: number; h: number };

export const DPI: Record<string, number> = { sticker: 300, card: 300, tent: 300, a5: 300, a4: 220, banner: 100, a6: 300, a3: 150, square: 200, standee: 50 };
export const pxSize = (key: string) => {
  const t = TEMPLATES[key];
  if (SCREEN.has(key)) return { w: t.w, h: t.h }; // phone and social sizes are already in pixels
  const k = (DPI[key] ?? 300) / 25.4;
  return { w: Math.round(t.w * k), h: Math.round(t.h * k) };
};

const FAMILY: Record<string, string> = {
  sans: 'system-ui, "Segoe UI", Roboto, sans-serif', serif: 'Georgia, "Times New Roman", serif',
  rounded: 'ui-rounded, "Nunito", "Arial Rounded MT Bold", "Trebuchet MS", sans-serif', mono: 'ui-monospace, "Cascadia Mono", Consolas, monospace',
};

// Settings for the drawing in progress. Set at the start of every drawDesign call.
let family = FAMILY.sans;
let D: Design;
let W = 1, H = 1;
let boxes: Box[] = [];

const rgba = (hex: string, a: number) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };
const onColor = (hex: string) => (lum(hex) > 0.45 ? '#14253D' : '#FFFFFF');
const lum = (hex: string) => { const n = parseInt(hex.slice(1), 16), c = [n >> 16, (n >> 8) & 255, n & 255].map((x) => { const s = x / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
function round(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
const usePhotoBg = (img: ImageBitmap | null) => !!img && D.photoBg;

/** Saves a box in canvas pixels, whatever translate or scale is active right now. */
function record(ctx: CanvasRenderingContext2D, key: Box['key'], x: number, y: number, w: number, h: number) {
  const m = ctx.getTransform(), a = m.transformPoint(new DOMPoint(x, y)), b = m.transformPoint(new DOMPoint(x + w, y + h));
  boxes.push({ key, x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), w: Math.abs(b.x - a.x), h: Math.abs(b.y - a.y) });
}
/** Draws one movable part. Its default box comes from the template; the person's move and size are applied around its centre. */
function part(ctx: CanvasRenderingContext2D, key: Part, x: number, y: number, w: number, h: number, draw: () => void) {
  const p = D.pos[key];
  ctx.save();
  if (p) {
    const cx = x + w / 2, cy = y + h / 2, base = ctx.getTransform(); // some designs already draw inside a margin
    // A moved or enlarged part never leaves the card.
    const dx = keepInside(p.x, (base.e + cx - (w * p.s) / 2) / W, (w * p.s) / W), dy = keepInside(p.y, (base.f + cy - (h * p.s) / 2) / H, (h * p.s) / H);
    ctx.translate(cx + dx * W, cy + dy * H); ctx.scale(p.s, p.s); ctx.translate(-cx, -cy);
  }
  draw();
  record(ctx, key, x, y, w, h);
  ctx.restore();
}

/** Fills a box with the picture like CSS cover, then applies the person's pan and zoom. */
function cover(ctx: CanvasRenderingContext2D, img: ImageBitmap, x: number, y: number, w: number, h: number) {
  const z = D.photo.z, s = Math.max(w / img.width, h / img.height) * z, dw = img.width * s, dh = img.height * s;
  const left = x + (w - dw) / 2 + D.photo.x * (dw - w) / 2, top = y + (h - dh) / 2 + D.photo.y * (dh - h) / 2;
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.drawImage(img, left, top, dw, dh); ctx.restore();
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
/** Writes wrapped text and returns where the next line may start (the template flow ignores moves). */
function drawText(ctx: CanvasRenderingContext2D, key: Part, text: string, x: number, y: number, maxW: number, size: number, weight: number, color: string, align: CanvasTextAlign, maxLines = 2) {
  if (!text) return y;
  ctx.font = `${weight} ${size}px ${family}`;
  const lines = wrap(ctx, text, maxW, maxLines), lineH = size * 1.18;
  const widest = Math.max(...lines.map((l) => ctx.measureText(l).width)), h = lines.length * lineH;
  const left = align === 'center' ? x - widest / 2 : align === 'right' || align === 'end' ? x - widest : x;
  part(ctx, key, left, y, widest, h, () => {
    ctx.font = `${weight} ${size}px ${family}`; ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'top';
    lines.forEach((l, i) => ctx.fillText(l, x, y + i * lineH));
  });
  return y + h;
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
  // Quiet zone of 4 modules (QR standard), so Google Lens and phone cameras read it first time.
  // Old: const pad = s * 0.06 // was about 2 modules, too thin on dark posters
  const pad = s * Math.max(0.06, 4 / (m.size + 8)), fg = lum(d.bg) < 0.35 ? d.bg : '#14253D';
  part(ctx, 'qr', x, y, s, s, () => {
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.28)'; ctx.shadowBlur = s * 0.05; ctx.shadowOffsetY = s * 0.015;
    ctx.fillStyle = '#fff'; round(ctx, x, y, s, s, s * 0.07); ctx.fill(); ctx.restore();
    ctx.lineWidth = s * 0.012; ctx.strokeStyle = d.accent; round(ctx, x, y, s, s, s * 0.07); ctx.stroke();
    drawQr(ctx, m, x + pad, y + pad, s - pad * 2, fg, d.style === 'dots');
  });
}
/** The picture area of a template. With a full background picture it stays empty, so the background shows. */
function hero(ctx: CanvasRenderingContext2D, img: ImageBitmap | null, d: Design, x: number, y: number, w: number, h: number) {
  if (usePhotoBg(img)) return;
  if (img) { cover(ctx, img, x, y, w, h); record(ctx, 'photo', x, y, w, h); return; }
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  ctx.fillStyle = d.accent; ctx.globalAlpha = 0.22; ctx.beginPath(); ctx.arc(x + w * 0.8, y + h * 0.2, Math.min(w, h) * 0.6, 0, Math.PI * 2); ctx.fill();
  ctx.globalAlpha = 0.14; ctx.beginPath(); ctx.arc(x + w * 0.1, y + h * 0.95, Math.min(w, h) * 0.5, 0, Math.PI * 2); ctx.fill(); ctx.restore();
}
/** Plain background colour, skipped when the picture already fills the page. */
function fillBg(ctx: CanvasRenderingContext2D, w: number, h: number, d: Design, img: ImageBitmap | null) {
  if (usePhotoBg(img)) return;
  ctx.fillStyle = d.bg; ctx.fillRect(0, 0, w, h);
}

function classic(ctx: CanvasRenderingContext2D, w: number, h: number, d: Design, m: Matrix, img: ImageBitmap | null) {
  const u = Math.min(w, h) / 100, square = isSquare(w, h), wide = !square && w / h >= 1.4;
  fillBg(ctx, w, h, d, img);
  if (square) {
    const s = w * 0.62, top = w * 0.07;
    const y0 = drawText(ctx, 'shop', d.shop.toUpperCase(), w / 2, top, w * 0.86, u * 4, 700, d.accent, 'center', 1);
    const qy = d.shop ? y0 + u * 2 : top;
    qrCard(ctx, m, d, (w - s) / 2, qy, s);
    drawText(ctx, 'headline', d.headline, w / 2, qy + s + w * 0.04, w * 0.88, u * 7, 800, d.text, 'center', 2);
  } else if (wide) {
    const imgW = w * 0.3; hero(ctx, img, d, 0, 0, imgW, h);
    if (!usePhotoBg(img)) { ctx.fillStyle = d.accent; ctx.fillRect(imgW, 0, h * 0.025, h); }
    const s = Math.min(h * 0.78, w * 0.3), tx = (usePhotoBg(img) ? h * 0.1 : imgW + h * 0.1), tw = w - tx - s - h * 0.25;
    let y = h * 0.14;
    y = drawText(ctx, 'shop', d.shop.toUpperCase(), tx, y, tw, h * 0.075, 700, d.accent, 'left', 1) + h * 0.03;
    y = drawText(ctx, 'headline', d.headline, tx, y, tw, h * 0.14, 800, d.text, 'left', 2) + h * 0.04;
    drawText(ctx, 'sub', d.sub, tx, y, tw, h * 0.07, 500, d.text, 'left', 3);
    qrCard(ctx, m, d, w - s - h * 0.11, (h - s) / 2, s);
  } else {
    const band = h * 0.36; hero(ctx, img, d, 0, 0, w, band);
    if (!usePhotoBg(img)) { ctx.fillStyle = d.accent; ctx.fillRect(0, band, w, u * 1.4); }
    let y = band + u * 5;
    y = drawText(ctx, 'shop', d.shop.toUpperCase(), w / 2, y, w * 0.86, u * 3.6, 700, d.accent, 'center', 1) + u * 1.5;
    y = drawText(ctx, 'headline', d.headline, w / 2, y, w * 0.86, u * 8.5, 800, d.text, 'center', 2) + u * 1.5;
    y = drawText(ctx, 'sub', d.sub, w / 2, y, w * 0.8, u * 3.8, 500, d.text, 'center', 2) + u * 4;
    const s = Math.max(w * 0.3, Math.min(w * 0.62, h - y - u * 9)); qrCard(ctx, m, d, (w - s) / 2, y, s);
    drawText(ctx, 'cta', d.cta, w / 2, y + s + u * 2.5, w * 0.86, u * 3.4, 600, d.text, 'center', 1);
  }
}

const isSquare = (w: number, h: number) => w / h > 0.85 && w / h < 1.18;
function badgeCircle(ctx: CanvasRenderingContext2D, img: ImageBitmap | null, d: Design, cx: number, cy: number, r: number) {
  const letter = (d.shop || d.headline).trim().charAt(0).toUpperCase();
  if (!img && !letter) return false;
  part(ctx, 'badge', cx - r, cy - r, r * 2, r * 2, () => {
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip();
    if (img) cover(ctx, img, cx - r, cy - r, r * 2, r * 2);
    else { ctx.fillStyle = d.accent; ctx.fillRect(cx - r, cy - r, r * 2, r * 2); ctx.font = `800 ${r * 1.1}px ${family}`; ctx.fillStyle = onColor(d.accent); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(letter, cx, cy + r * 0.04); }
    ctx.restore(); ctx.lineWidth = r * 0.09; ctx.strokeStyle = d.accent; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
  });
  return true;
}
function pill(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, size: number, d: Design, align: 'center' | 'left') {
  if (!text) return y;
  ctx.font = `700 ${size}px ${family}`; const tw = Math.min(ctx.measureText(text).width, size * 22), pw = tw + size * 2.2, ph = size * 2.2, px = align === 'center' ? x - pw / 2 : x;
  part(ctx, 'cta', px, y, pw, ph, () => {
    ctx.fillStyle = d.accent; round(ctx, px, y, pw, ph, ph / 2); ctx.fill();
    ctx.font = `700 ${size}px ${family}`; ctx.fillStyle = onColor(d.accent); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, px + pw / 2, y + ph / 2 + size * 0.04, tw);
  });
  return y + ph;
}
type Body = { align: 'center' | 'left'; badge: boolean; pill: boolean; top?: number };
/** Text and QR placed on top of whatever background the layout painted. Handles square, wide and tall shapes. */
function body(ctx: CanvasRenderingContext2D, w: number, h: number, d: Design, m: Matrix, img: ImageBitmap | null, o: Body) {
  const u = Math.min(w, h) / 100, top = o.top ?? 0, left = o.align === 'left';
  if (isSquare(w, h)) {
    const s = w * 0.6; qrCard(ctx, m, d, (w - s) / 2, top + w * 0.07, s);
    drawText(ctx, 'headline', d.headline, w / 2, top + w * 0.07 + s + w * 0.05, w * 0.88, u * 7.5, 800, d.text, 'center', 2); return;
  }
  if (w / h >= 1.4) { // wide: text on the left, QR on the right
    const pad = h * 0.1, s = Math.min(h * 0.76, w * 0.34); let x = pad;
    if (o.badge && w / h >= 2.2 && badgeCircle(ctx, img, d, pad + h * 0.3, h / 2, h * 0.3)) x = pad + h * 0.6 + h * 0.1;
    const tw = w - s - x - pad * 2; let y = h * 0.15;
    y = drawText(ctx, 'shop', d.shop.toUpperCase(), x, y, tw, h * 0.075, 700, d.accent, 'left', 1) + h * 0.03;
    y = drawText(ctx, 'headline', d.headline, x, y, tw, h * 0.15, 800, d.text, 'left', 2) + h * 0.04;
    y = drawText(ctx, 'sub', d.sub, x, y, tw, h * 0.075, 500, d.text, 'left', 2) + h * 0.05;
    if (o.pill && y < h * 0.8) pill(ctx, d.cta, x, y, h * 0.06, d, 'left');
    qrCard(ctx, m, d, w - s - pad, (h - s) / 2, s); return;
  }
  const pad = u * 8, cx = left ? pad : w / 2, mw = left ? w - pad * 2 : w * 0.86, al: CanvasTextAlign = left ? 'left' : 'center';
  let y = top + (top ? u * 5 : u * 7);
  if (o.badge) { const r = u * 11; if (badgeCircle(ctx, img, d, left ? pad + r : w / 2, y + r, r)) y += r * 2 + u * 3.5; }
  y = drawText(ctx, 'shop', d.shop.toUpperCase(), cx, y, mw, u * 3.6, 700, d.accent, al, 1) + u * 1.5;
  y = drawText(ctx, 'headline', d.headline, cx, y, mw, u * 8.5, 800, d.text, al, 2) + u * 1.5;
  y = drawText(ctx, 'sub', d.sub, cx, y, mw, u * 3.8, 500, d.text, al, 3) + u * 3;
  const foot = o.pill ? u * 14 : u * 11; let s = Math.min(w * (left ? 0.5 : 0.6), h * 0.42), qy = h - s - foot;
  if (qy < y) { qy = y; s = Math.max(w * 0.25, h - y - foot); }
  if (left) { qrCard(ctx, m, d, w - pad - s, qy, s); drawText(ctx, 'cta', d.cta, pad, qy + s * 0.35, w - s - pad * 3, u * 4.2, 700, d.text, 'left', 4); return; }
  qrCard(ctx, m, d, (w - s) / 2, qy, s);
  if (o.pill) pill(ctx, d.cta, w / 2, qy + s + u * 3, u * 3.4, d, 'center'); else drawText(ctx, 'cta', d.cta, w / 2, qy + s + u * 2.5, w * 0.86, u * 3.4, 600, d.text, 'center', 1);
}

/* ---------- Business card and Wave designs (logo, contact row, feature band) ---------- */
const mix = (hex: string, a: number) => rgba(hex, a);
const darkOf = (d: Design) => (lum(d.bg) < 0.35 ? d.bg : '#14253D');
/** Logo tile: the person's logo, or the first letter of the shop name on an accent tile. */
function logoTile(ctx: CanvasRenderingContext2D, logo: ImageBitmap | null, d: Design, x: number, y: number, s: number) {
  const letter = (d.shop || d.headline || 'Q').trim().charAt(0).toUpperCase();
  part(ctx, 'logo', x, y, s, s, () => {
    ctx.save(); round(ctx, x, y, s, s, s * 0.22); ctx.clip();
    if (logo) { const k = Math.min(s / logo.width, s / logo.height), lw = logo.width * k, lh = logo.height * k; ctx.fillStyle = '#fff'; ctx.fillRect(x, y, s, s); ctx.drawImage(logo, x + (s - lw) / 2, y + (s - lh) / 2, lw, lh); }
    else { const g = ctx.createLinearGradient(x, y, x + s, y + s); g.addColorStop(0, d.accent); g.addColorStop(1, darkOf(d)); ctx.fillStyle = g; ctx.fillRect(x, y, s, s); ctx.font = `800 ${s * 0.58}px ${family}`; ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(letter, x + s / 2, y + s * 0.54); }
    ctx.restore();
  });
}
function globe(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, color: string) {
  ctx.save(); ctx.fillStyle = color; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#fff'; ctx.lineWidth = r * 0.14; ctx.beginPath(); ctx.arc(cx, cy, r * 0.62, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(cx, cy, r * 0.26, r * 0.62, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx - r * 0.62, cy); ctx.lineTo(cx + r * 0.62, cy); ctx.stroke(); ctx.restore();
}
function phoneIcon(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, color: string) {
  ctx.save(); ctx.fillStyle = color; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff'; round(ctx, cx - r * 0.3, cy - r * 0.5, r * 0.6, r * 1, r * 0.14); ctx.fill();
  ctx.fillStyle = color; ctx.fillRect(cx - r * 0.2, cy - r * 0.36, r * 0.4, r * 0.62); ctx.restore();
}
/** Website and phone on one line (or two when narrow), with small round icons. */
function contactRow(ctx: CanvasRenderingContext2D, d: Design, x: number, y: number, maxW: number, size: number, color: string, align: 'left' | 'center') {
  const items = [d.website && { t: d.website.replace(/^https?:\/\//, ''), icon: globe }, d.phone && { t: d.phone, icon: phoneIcon }].filter(Boolean) as { t: string; icon: typeof globe }[];
  if (!items.length) return y;
  ctx.font = `600 ${size}px ${family}`;
  const r = size * 0.62, gap = size * 0.5, widths = items.map((i) => r * 2 + gap + ctx.measureText(i.t).width), sep = size * 1.4;
  const one = widths.reduce((a, b) => a + b, 0) + sep * (items.length - 1) <= maxW;
  const rows = one ? [items] : items.map((i) => [i]), rowH = size * 1.7;
  const boxW = one ? widths.reduce((a, b) => a + b, 0) + sep * (items.length - 1) : Math.max(...widths), boxX = align === 'center' ? x - boxW / 2 : x;
  part(ctx, 'contact', boxX, y, boxW, rows.length * rowH, () => {
    rows.forEach((row, ri) => {
      const rw = row.reduce((a, i) => a + r * 2 + gap + ctx.measureText(i.t).width, 0) + sep * (row.length - 1);
      let cx = align === 'center' ? x - rw / 2 : x; const cy = y + ri * rowH + rowH / 2;
      row.forEach((i, k) => {
        i.icon(ctx, cx + r, cy, r, d.accent);
        ctx.font = `600 ${size}px ${family}`; ctx.fillStyle = color; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(i.t, cx + r * 2 + gap, cy, maxW);
        cx += r * 2 + gap + ctx.measureText(i.t).width;
        if (k < row.length - 1) { ctx.fillStyle = mix(color, 0.35); ctx.fillRect(cx + sep / 2 - size * 0.04, cy - size * 0.55, size * 0.08, size * 1.1); cx += sep; }
      });
    });
  });
  return y + rows.length * rowH;
}
/** Dark band at the bottom with up to three features, split by thin lines. */
function featureBand(ctx: CanvasRenderingContext2D, d: Design, x: number, y: number, w: number, h: number) {
  const list = d.features.split('|').map((f) => f.trim()).filter(Boolean).slice(0, 3);
  ctx.fillStyle = darkOf(d); ctx.fillRect(x, y, w, h);
  if (!list.length) return;
  part(ctx, 'features', x, y, w, h, () => {
    const cell = w / list.length; let size = h * 0.3;
    ctx.font = `600 ${size}px ${family}`;
    const widest = Math.max(...list.map((f) => ctx.measureText(f).width));
    if (widest > cell * 0.86) { size *= (cell * 0.86) / widest; ctx.font = `600 ${size}px ${family}`; }
    list.forEach((f, i) => {
      const cx = x + cell * (i + 0.5);
      ctx.fillStyle = d.accent; ctx.beginPath(); ctx.arc(cx - ctx.measureText(f).width / 2 - size * 0.7, y + h / 2, size * 0.28, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(f, cx + size * 0.2, y + h / 2);
      if (i > 0) { ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(x + cell * i - 1, y + h * 0.28, 2, h * 0.44); }
    });
  });
}
/** Soft accent waves in two corners. */
function waves(ctx: CanvasRenderingContext2D, d: Design, w: number, h: number, strong: boolean) {
  const u = Math.min(w, h);
  ctx.save();
  let g = ctx.createLinearGradient(w * 0.55, 0, w, h * 0.3); g.addColorStop(0, mix(d.accent, 0)); g.addColorStop(1, mix(d.accent, strong ? 0.9 : 0.55));
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(w * 0.5, 0); ctx.bezierCurveTo(w * 0.7, u * 0.12, w * 0.82, u * 0.02, w, u * 0.26); ctx.lineTo(w, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = mix(d.accent, strong ? 0.35 : 0.18); ctx.beginPath(); ctx.moveTo(w * 0.62, 0); ctx.bezierCurveTo(w * 0.78, u * 0.2, w * 0.9, u * 0.08, w, u * 0.36); ctx.lineTo(w, 0); ctx.closePath(); ctx.fill();
  g = ctx.createLinearGradient(0, h, w * 0.4, h * 0.7); g.addColorStop(0, mix(d.accent, strong ? 0.9 : 0.6)); g.addColorStop(1, mix(d.accent, 0));
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, h - u * 0.34); ctx.bezierCurveTo(w * 0.16, h - u * 0.16, w * 0.3, h - u * 0.3, w * 0.5, h); ctx.lineTo(0, h); ctx.closePath(); ctx.fill();
  ctx.restore();
}
/** Dotted pattern for a light page corner. */
function dots(ctx: CanvasRenderingContext2D, d: Design, x: number, y: number, step: number, n: number) {
  ctx.save(); ctx.fillStyle = mix(d.accent, 0.25);
  for (let r = 0; r < n; r++) for (let c = 0; c < n - r; c++) { ctx.beginPath(); ctx.arc(x + c * step, y + r * step, step * 0.14, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
}
/** Logo, shop name and tagline on one row. Returns the bottom of the row. */
function brandRow(ctx: CanvasRenderingContext2D, d: Design, logo: ImageBitmap | null, x: number, y: number, size: number, color: string, align: 'left' | 'center') {
  ctx.font = `800 ${size}px ${family}`;
  const nameW = ctx.measureText(d.shop).width; ctx.font = `500 ${size * 0.42}px ${family}`;
  const tagW = d.tagline ? ctx.measureText(d.tagline).width : 0, tile = size * 1.5, gap = size * 0.45;
  const textW = Math.max(nameW, tagW), total = tile + (d.shop || d.tagline ? gap * 2 + textW : 0), left = align === 'center' ? x - total / 2 : x;
  logoTile(ctx, logo, d, left, y, tile);
  if (d.shop || d.tagline) {
    ctx.fillStyle = mix(color, 0.3); ctx.fillRect(left + tile + gap * 0.9, y + tile * 0.1, Math.max(2, size * 0.05), tile * 0.8);
    const tx = left + tile + gap * 2, ty = d.tagline ? y + tile * 0.08 : y + (tile - size * 1.18) / 2;
    const after = drawText(ctx, 'shop', d.shop, tx, ty, textW + 2, size, 800, color, 'left', 1);
    drawText(ctx, 'tagline', d.tagline, tx, after + size * 0.08, textW + 2, size * 0.42, 500, mix(color, 0.75), 'left', 1);
  }
  return y + tile;
}

function business(ctx: CanvasRenderingContext2D, w: number, h: number, d: Design, m: Matrix, img: ImageBitmap | null, logo: ImageBitmap | null) {
  const u = Math.min(w, h) / 100, dark = darkOf(d), wide = w / h >= 1.4, square = isSquare(w, h);
  if (!usePhotoBg(img)) { ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = mix(d.accent, 0.06); ctx.fillRect(0, 0, w, h); }
  waves(ctx, d, w, h, false); dots(ctx, d, u * 4, u * 4, u * 2.4, 5);
  const ink = usePhotoBg(img) ? d.text : dark, soft = usePhotoBg(img) ? d.text : mix(dark, 0.8);
  if (wide) {
    const band = h * 0.15, pad = w * 0.06, s = Math.min(h * 0.52, w * 0.27), qx = w - s - w * 0.07, qy = h * 0.13, colW = qx - pad - w * 0.06;
    let y = brandRow(ctx, d, logo, pad, h * 0.1, h * 0.085, ink, 'left') + h * 0.07;
    y = drawText(ctx, 'headline', d.headline, pad, y, colW, h * 0.088, 800, ink, 'left', 2) + h * 0.02;
    ctx.fillStyle = mix(d.accent, 0.7); ctx.fillRect(pad, y, Math.min(colW * 0.7, w * 0.3), Math.max(2, h * 0.006)); y += h * 0.035;
    y = drawText(ctx, 'sub', d.sub, pad, y, colW, h * 0.048, 500, soft, 'left', 2) + h * 0.035;
    contactRow(ctx, d, pad, Math.min(y, h - band - h * 0.12), colW, h * 0.042, ink, 'left');
    qrCard(ctx, m, d, qx, qy, s);
    pill(ctx, d.cta, qx + s / 2, qy + s + h * 0.03, h * 0.036, d, 'center');
    featureBand(ctx, d, 0, h - band, w, band);
    return;
  }
  const band = square ? h * 0.12 : h * 0.08, cx = w / 2;
  let y = brandRow(ctx, d, logo, cx, u * 8, u * (square ? 6 : 6.5), ink, 'center') + u * (square ? 3 : 6);
  if (!square) {
    y = drawText(ctx, 'headline', d.headline, cx, y, w * 0.86, u * 8.5, 800, ink, 'center', 2) + u * 1.5;
    y = drawText(ctx, 'sub', d.sub, cx, y, w * 0.8, u * 4, 500, soft, 'center', 2) + u * 4;
  }
  const reserve = band + u * (d.website || d.phone ? 12 : 4) + (d.cta ? u * 9 : 0) + (square ? u * 10 : 0);
  const s = Math.max(w * 0.3, Math.min(w * (square ? 0.46 : 0.6), h - y - reserve));
  qrCard(ctx, m, d, cx - s / 2, y, s); y += s + u * 2.5;
  if (d.cta) y = pill(ctx, d.cta, cx, y, u * 3.2, d, 'center') + u * 2.5;
  if (square) y = drawText(ctx, 'headline', d.headline, cx, y, w * 0.86, u * 5.5, 800, ink, 'center', 1) + u * 1.5;
  contactRow(ctx, d, cx, y, w * 0.9, u * 3.4, ink, 'center');
  featureBand(ctx, d, 0, h - band, w, band);
}

function wave(ctx: CanvasRenderingContext2D, w: number, h: number, d: Design, m: Matrix, img: ImageBitmap | null, logo: ImageBitmap | null) {
  const u = Math.min(w, h) / 100, wide = w / h >= 1.4, square = isSquare(w, h);
  if (!usePhotoBg(img)) { const g = ctx.createLinearGradient(0, 0, w, h); g.addColorStop(0, d.bg); g.addColorStop(1, mix(d.accent, 0.55)); ctx.fillStyle = d.bg; ctx.fillRect(0, 0, w, h); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h); }
  waves(ctx, d, w, h, true);
  if (wide) {
    const pad = w * 0.06, s = Math.min(h * 0.7, w * 0.3), qx = w - s - w * 0.07, colW = qx - pad - w * 0.05;
    let y = brandRow(ctx, d, logo, pad, h * 0.12, h * 0.08, d.text, 'left') + h * 0.08;
    y = drawText(ctx, 'headline', d.headline, pad, y, colW, h * 0.1, 800, d.text, 'left', 2) + h * 0.03;
    y = drawText(ctx, 'sub', d.sub, pad, y, colW, h * 0.05, 500, d.text, 'left', 2) + h * 0.05;
    contactRow(ctx, d, pad, y, colW, h * 0.045, d.text, 'left');
    qrCard(ctx, m, d, qx, (h - s) / 2 - (d.cta ? h * 0.04 : 0), s);
    pill(ctx, d.cta, qx + s / 2, (h + s) / 2 - h * 0.01, h * 0.035, d, 'center');
    return;
  }
  const cx = w / 2;
  let y = brandRow(ctx, d, logo, cx, u * 8, u * 6, d.text, 'center') + u * (square ? 3 : 6);
  if (!square) {
    y = drawText(ctx, 'headline', d.headline, cx, y, w * 0.86, u * 8.5, 800, d.text, 'center', 2) + u * 1.5;
    y = drawText(ctx, 'sub', d.sub, cx, y, w * 0.8, u * 4, 500, d.text, 'center', 2) + u * 4;
  }
  const reserve = u * (d.website || d.phone ? 14 : 6) + (d.cta ? u * 9 : 0) + (square ? u * 10 : 0);
  const s = Math.max(w * 0.3, Math.min(w * (square ? 0.48 : 0.62), h - y - reserve));
  qrCard(ctx, m, d, cx - s / 2, y, s); y += s + u * 2.5;
  if (d.cta) y = pill(ctx, d.cta, cx, y, u * 3.2, d, 'center') + u * 2.5;
  if (square) y = drawText(ctx, 'headline', d.headline, cx, y, w * 0.86, u * 5.5, 800, d.text, 'center', 1) + u * 1.5;
  contactRow(ctx, d, cx, y, w * 0.9, u * 3.4, d.text, 'center');
}

/**
 * Lays out the design. All sizes come from the canvas size, so the preview and the print file match.
 * Returns the boxes of the movable parts, bottom first, for dragging on the preview.
 */
export function drawDesign(ctx: CanvasRenderingContext2D, w: number, h: number, d: Design, m: Matrix, img: ImageBitmap | null, logo: ImageBitmap | null = null): Box[] {
  family = FAMILY[d.font] ?? FAMILY.sans; D = d; W = w; H = h; boxes = [];
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, w, h);
  const wide = !isSquare(w, h) && w / h >= 1.4;
  if (usePhotoBg(img)) { // the whole page is the picture, with a colour shade so the text stays readable
    cover(ctx, img!, 0, 0, w, h); record(ctx, 'photo', 0, 0, w, h);
    ctx.fillStyle = rgba(d.bg, d.shade); ctx.fillRect(0, 0, w, h);
  }
  if (d.layout === 'business') business(ctx, w, h, d, m, img, logo);
  else if (d.layout === 'wave') wave(ctx, w, h, d, m, img, logo);
  else if (d.layout === 'bold') {
    fillBg(ctx, w, h, d, img);
    if (!usePhotoBg(img)) {
      hero(ctx, img, d, 0, 0, w, h);
      const g = wide ? ctx.createLinearGradient(0, 0, w, 0) : ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, rgba(d.bg, wide ? 0.93 : 0.55)); g.addColorStop(1, rgba(d.bg, wide ? 0.5 : 0.94)); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    }
    body(ctx, w, h, d, m, img, { align: 'center', badge: false, pill: false });
  } else if (d.layout === 'minimal') {
    const u = Math.min(w, h) / 100; fillBg(ctx, w, h, d, img);
    ctx.lineWidth = u * 0.7; ctx.strokeStyle = d.accent; round(ctx, u * 3, u * 3, w - u * 6, h - u * 6, u * 4); ctx.stroke();
    body(ctx, w, h, d, m, img, { align: 'center', badge: true, pill: false });
  } else if (d.layout === 'frame') {
    const u = Math.min(w, h) / 100, mg = u * 4;
    if (usePhotoBg(img)) { ctx.lineWidth = mg; ctx.strokeStyle = d.accent; round(ctx, mg / 2, mg / 2, w - mg, h - mg, u * 6); ctx.stroke(); }
    else { ctx.fillStyle = d.accent; ctx.fillRect(0, 0, w, h); ctx.fillStyle = d.bg; round(ctx, mg, mg, w - mg * 2, h - mg * 2, u * 6); ctx.fill(); }
    ctx.save(); ctx.translate(mg, mg); body(ctx, w - mg * 2, h - mg * 2, d, m, img, { align: 'center', badge: true, pill: true }); ctx.restore();
  } else if (d.layout === 'split' && !wide && !isSquare(w, h)) {
    const band = h * 0.3; fillBg(ctx, w, h, d, img); hero(ctx, img, d, 0, 0, w, band);
    if (!usePhotoBg(img)) { ctx.fillStyle = d.accent; ctx.fillRect(0, band, w, Math.min(w, h) * 0.014); }
    body(ctx, w, h, d, m, img, { align: 'left', badge: false, pill: false, top: band });
  } else classic(ctx, w, h, d, m, img);
  return boxes;
}
