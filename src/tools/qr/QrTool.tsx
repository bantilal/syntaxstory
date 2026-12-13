'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import GenerateAd from '@/components/site/GenerateAd';
import Icon from '@/components/ui/Icon';
import MapPicker from '@/components/site/MapPicker';
import { coordsOf, formatLatLng } from '@/lib/map-location';
import { download, CopyButton } from '../shared/fields';
import { buildPayload, QR_TYPES, type Field, type QrType } from './payload';
import { saveHistory } from '../qr-design/history';

/** A safe short label for the history: links are kept, private details (Wi-Fi password, messages) are not. */
function historyLabel(kind: QrType, vals: Record<string, string>, text: string) {
  if (kind === 'url') return text;
  if (kind === 'wifi') return `Wi-Fi: ${vals.ssid || ''}`.trim();
  if (kind === 'social') return `${vals.network || ''} @${vals.handle || ''}`;
  if (kind === 'upi') return `UPI: ${vals.vpa || ''}`;
  return QR_TYPES[kind].label;
}

const lum = (hex: string) => { const n = parseInt(hex.slice(1), 16), c = [n >> 16, (n >> 8) & 255, n & 255].map((x) => { const s = x / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const STEPS = ['Checking your details', 'Building the QR pattern', 'Adding error correction', 'Applying colours and size'];
const STEP_MS = 650;
const DEFAULTS: Record<string, string> ={ security: 'WPA', hidden: 'no', network: 'instagram' };

function Input({ f, value, onChange }: { f: Field; value: string; onChange: (v: string) => void }) {
  const id = `qr-${f.key}`;
  return (
    <div className="field">
      <label htmlFor={id}>{f.label}{f.optional && <span className="muted small"> (optional)</span>}</label>
      {f.type === 'area' ? <textarea id={id} className="input" rows={3} maxLength={1000} placeholder={f.placeholder} value={value} onChange={(e) => onChange(e.target.value)} />
        : f.type === 'select' ? <select id={id} className="input" value={value} onChange={(e) => onChange(e.target.value)}>{f.options!.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
        : <input id={id} className="input" type={f.type === 'password' ? 'text' : f.type === 'number' ? 'text' : f.type || 'text'} inputMode={f.type === 'number' ? 'decimal' : f.type === 'tel' ? 'tel' : undefined} placeholder={f.placeholder} maxLength={300} value={value} onChange={(e) => onChange(e.target.value)} autoComplete="off" />}
    </div>
  );
}

/** QR code maker. Pass `type` to lock one kind (for example a Wi-Fi page), or leave it for a picker. */
export default function QrTool({ type }: { type?: QrType }) {
  const [kind, setKind] = useState<QrType>(type ?? 'url');
  const [vals, setVals] = useState<Record<string, string>>(DEFAULTS);
  const [fg, setFg] = useState('#14253D'), [bg, setBg] = useState('#FFFFFF'), [size, setSize] = useState(512), [ec, setEc] = useState<'L' | 'M' | 'Q' | 'H'>('M');
  const [png, setPng] = useState(''), [svg, setSvg] = useState(''), [err, setErr] = useState('');
  const payload = useMemo(() => buildPayload(kind, vals), [kind, vals]);
  const text = 'text' in payload ? payload.text : '';
  const touched = Object.keys(vals).some((k) => !(k in DEFAULTS) && vals[k]);
  // Nothing is made while typing. The button takes a snapshot of the details and builds the code from it.
  const [made, setMade] = useState<{ text: string; fg: string; bg: string; size: number; ec: 'L' | 'M' | 'Q' | 'H' } | null>(null), [step, setStep] = useState(-1);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  useEffect(() => () => { if (timer.current) clearInterval(timer.current); }, []);
  const working = step >= 0, stale = !!made && !working && (made.text !== text || made.fg !== fg || made.bg !== bg || made.size !== size || made.ec !== ec);
  function generate() {
    if (!text || working) return;
    const snap = { text, fg, bg, size, ec };
    setPng(''); setSvg(''); setErr(''); setMade(null); setStep(0);
    let n = 0;
    timer.current = setInterval(() => {
      n += 1;
      if (n >= STEPS.length) {
        if (timer.current) clearInterval(timer.current); setStep(-1); setMade(snap);
        saveHistory({ kind: 'qr', title: QR_TYPES[kind].label, target: historyLabel(kind, vals, snap.text), qr_type: kind, template: '', layout: '', format: 'png' });
      } else setStep(n);
    }, STEP_MS);
  }
  useEffect(() => {
    if (!made) return;
    let live = true;
    (async () => {
      try {
        const QR = (await import('qrcode')).default, o = { errorCorrectionLevel: made.ec, margin: 2, color: { dark: made.fg, light: made.bg } };
        const [p, s] = await Promise.all([QR.toDataURL(made.text, { ...o, width: made.size }), QR.toString(made.text, { ...o, type: 'svg' })]);
        if (live) { setPng(p); setSvg(s); setErr(''); }
      } catch { if (live) { setPng(''); setErr('This is too long for one QR code. Shorten the text.'); } }
    })();
    return () => { live = false; };
  }, [made]);
  const weak = lum(fg) > lum(bg) || Math.abs(lum(fg) - lum(bg)) < 0.4;
  const def = QR_TYPES[kind];
  return (
    <section className="card lg section">
      <div className="tool-panel" style={{ marginTop: 0 }}>
        <div>
          {!type && (
            <div className="field"><label htmlFor="qr-kind">What should the QR open?</label>
              <select id="qr-kind" className="input" value={kind} onChange={(e) => { setKind(e.target.value as QrType); setVals(DEFAULTS); }}>
                {(Object.keys(QR_TYPES) as QrType[]).map((k) => <option key={k} value={k}>{QR_TYPES[k].label}</option>)}
              </select></div>
          )}
          {kind === 'location' ? (
            <MapPicker id="qr-loc" showLink value={vals.lat && vals.lng ? formatLatLng({ lat: Number(vals.lat), lng: Number(vals.lng) }) : vals.link ?? ''}
              onPick={(v) => { const c = coordsOf(v); setVals((s) => ({ ...s, link: c ? '' : v, lat: c ? String(c.lat) : '', lng: c ? String(c.lng) : '' })); }} />
          ) : def.fields.map((f) => <Input key={kind + f.key} f={f} value={vals[f.key] ?? DEFAULTS[f.key] ?? (f.type === 'select' ? f.options![0][0] : '')} onChange={(v) => setVals((s) => ({ ...s, [f.key]: v }))} />)}
          <details className="field"><summary className="label" style={{ cursor: 'pointer' }}>Colours and size</summary>
            <div className="pair" style={{ marginTop: 12 }}>
              <div className="field"><label htmlFor="qr-fg">QR colour</label><input id="qr-fg" type="color" className="input" value={fg} onChange={(e) => setFg(e.target.value)} /></div>
              <div className="field"><label htmlFor="qr-bg">Background</label><input id="qr-bg" type="color" className="input" value={bg} onChange={(e) => setBg(e.target.value)} /></div>
              <div className="field"><label htmlFor="qr-size">Picture size</label><select id="qr-size" className="input" value={size} onChange={(e) => setSize(Number(e.target.value))}>{[256, 512, 1024, 2048].map((n) => <option key={n} value={n}>{n} px</option>)}</select></div>
              <div className="field"><label htmlFor="qr-ec">Error correction</label><select id="qr-ec" className="input" value={ec} onChange={(e) => setEc(e.target.value as 'L')}><option value="L">Low (smallest code)</option><option value="M">Medium</option><option value="Q">Quartile</option><option value="H">High (survives damage)</option></select></div>
            </div>
            {weak && <p className="error">Use a dark QR colour on a light background, or phones may not scan it.</p>}
          </details>
        </div>
        <div className="qr-out" aria-live="polite">
          <div className="qr-frame" style={{ background: made && png ? made.bg : bg }}>
            {working ? (
              <div className="small" role="status" style={{ textAlign: 'left', padding: 8 }}>
                <div className="vprog" aria-hidden="true" style={{ marginBottom: 10 }}><i style={{ width: `${((step + 1) / STEPS.length) * 100}%`, transition: 'width .6s ease' }} /></div>
                {STEPS.map((s, i) => <div key={s} className={i > step ? 'muted' : ''}>{i < step ? <Icon name="check" size={14} /> : i === step ? '...' : '·'} {s}</div>)}
              </div>
            ) : png ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={png} alt="Your QR code" width={240} height={240} />
              : <p className="muted small">{'error' in payload && touched ? payload.error : err || 'Fill in the details, then press Generate QR code.'}</p>}
          </div>
          {working && <GenerateAd />}
          {'error' in payload && touched && !working && !png && <p className="error" role="alert">{payload.error}</p>}
          <button className="btn primary" disabled={!text || working} onClick={generate}><Icon name="qr" size={16} /> {working ? 'Generating...' : png ? 'Generate again' : 'Generate QR code'}</button>
          {stale && png && <p className="small muted" style={{ textAlign: 'center' }}>Details changed. Press the button to update the QR code.</p>}
          <div className="actions" style={{ justifyContent: 'center' }}>
            <button className="btn primary" disabled={!png} onClick={() => fetch(png).then((r) => r.blob()).then((b) => download(b, 'qr-code.png'))}><Icon name="download" /> PNG</button>
            <button className="btn" disabled={!svg} onClick={() => download(new Blob([svg], { type: 'image/svg+xml' }), 'qr-code.svg')}><Icon name="download" /> SVG</button>
            {made && png && <CopyButton text={made.text} />}
          </div>
          <p className="small muted" style={{ textAlign: 'center' }}>Static QR codes never expire and are made on your device. Test-scan before you print.</p>
        </div>
      </div>
    </section>
  );
}
