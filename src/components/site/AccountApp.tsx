'use client';
import { useCallback, useEffect, useState } from 'react';
import Icon from '../ui/Icon';
import { CopyButton, Tabs } from '@/tools/shared/fields';
import QrStudio from '@/tools/qr-design/QrStudio';
import { DEFAULT_DESIGN, KINDS, MAX_LINKS, THEMES, maxValue, type Design, type Profile } from '@/lib/link-hub-core';
import MapPicker from './MapPicker';
import { defaultLayout, type Layout } from '@/lib/page-blocks';
import PageBuilder from './PageBuilder';

type Stats = { views: number; scans: number; clicks: number; days: { day: string; view: number; scan: number; click: number }[]; byLink: Record<string, number> };
type Page = Profile & { stats: Stats };
type Row = { id: string; kind: string; value: string; label: string };
const nameOf = (r: { kind: string; label?: string }) => r.label?.trim() || KINDS[r.kind]?.label || r.kind;
type Member = { id: number; name: string; email: string };
const THEME_DOT: Record<string, string> = { blue: '#0B6E8A', violet: '#6D4AE0', teal: '#0F8F7E', sunset: '#D9532B' };

async function api(url: string, method: string, data?: unknown) {
  const r = await fetch(url, { method, headers: { 'content-type': 'application/json' }, body: data ? JSON.stringify(data) : undefined });
  const j = await r.json().catch(() => ({ error: 'Something went wrong.' }));
  if (!r.ok) throw Object.assign(new Error(j.error || 'Something went wrong.'), { data: j });
  return j;
}
const freeId = (rows: Row[]) => { for (let n = 0; n < 40; n++) if (!rows.some((r) => r.id === `l${n}`)) return `l${n}`; return 'l39'; };

/* ---------- sign in, sign up, email code ---------- */
function Auth({ onDone }: { onDone: () => void }) {
  const [mode, setMode] = useState<'login' | 'signup' | 'verify' | 'forgot' | 'reset'>('login'), [f, setF] = useState({ name: '', email: '', password: '', code: '' });
  const [busy, setBusy] = useState(false), [error, setError] = useState(''), [note, setNote] = useState('');
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: e.target.value });
  const codeMode = mode === 'verify' || mode === 'reset';
  async function go(action: string) {
    setBusy(true); setError(''); setNote('');
    try {
      await api('/api/member/auth/', 'POST', { action, ...f });
      if (action === 'signup') { setMode('verify'); setNote(`We sent a 6 digit code to ${f.email}.`); }
      else if (action === 'forgot') { setMode('reset'); setF((x) => ({ ...x, code: '', password: '' })); setNote(`If ${f.email} has an account, we sent a 6 digit code to it.`); }
      else if (action === 'resend') setNote('A new code is on its way.');
      else if (action === 'reset') { setMode('login'); setF((x) => ({ ...x, code: '', password: '' })); setNote('Password changed. Sign in with your new password.'); }
      else onDone();
    } catch (e) {
      const err = e as Error & { data?: { unverified?: boolean } };
      setError(err.message);
      if (err.data?.unverified) { setMode('verify'); await api('/api/member/auth/', 'POST', { action: 'resend', email: f.email }).catch(() => {}); setNote(`We sent a new code to ${f.email}.`); }
    } finally { setBusy(false); } // always unlock the buttons, so nothing stays on "Please wait"
  }
  return (
    <section className="card lg section narrow">
      <h2 style={{ fontSize: 24 }}>Your account</h2>
      <p className="muted">Create and manage your link pages, see who opens them, and design printable QR posters.</p>
      {(mode === 'login' || mode === 'signup') && <Tabs value={mode} onChange={(m) => { setMode(m); setError(''); setNote(''); }} options={[['login', 'Sign in'], ['signup', 'Create account']]} />}
      {mode === 'forgot' && <h3 style={{ margin: '8px 0 0' }}>Forgot your password?</h3>}
      {mode === 'reset' && <h3 style={{ margin: '8px 0 0' }}>Choose a new password</h3>}
      <form style={{ marginTop: 16 }} onSubmit={(e) => { e.preventDefault(); go(mode); }}>
        {mode === 'signup' && <div className="field"><label htmlFor="a-name">Your name</label><input id="a-name" className="input" value={f.name} onChange={set('name')} maxLength={60} autoComplete="name" required /></div>}
        <div className="field"><label htmlFor="a-email">Email</label><input id="a-email" type="email" className="input" value={f.email} onChange={set('email')} autoComplete="email" required readOnly={codeMode} /></div>
        {(mode === 'login' || mode === 'signup' || mode === 'reset') && <div className="field"><label htmlFor="a-pass">{mode === 'reset' ? 'New password' : 'Password'} {mode !== 'login' && <span className="muted small">(8 or more characters)</span>}</label><input id="a-pass" type="password" className="input" value={f.password} onChange={set('password')} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} minLength={mode === 'login' ? undefined : 8} required /></div>}
        {codeMode && <div className="field"><label htmlFor="a-code">6 digit code from your email</label><input id="a-code" className="input nums" inputMode="numeric" maxLength={6} value={f.code} onChange={set('code')} autoComplete="one-time-code" required autoFocus /></div>}
        {mode === 'forgot' && <p className="muted small">We will send a 6 digit code to the email you signed up with.</p>}
        {note && <p className="muted" role="status">{note}</p>}
        {error && <p className="error" role="alert">{error}</p>}
        <div className="actions">
          <button className="btn primary" disabled={busy} type="submit"><Icon name={codeMode ? 'check' : 'lock'} size={16} /> {busy ? 'Please wait...' : mode === 'login' ? 'Sign in' : mode === 'signup' ? 'Send me a code' : mode === 'forgot' ? 'Send reset code' : mode === 'reset' ? 'Change password' : 'Verify and sign in'}</button>
          {mode === 'verify' && <button type="button" className="btn" disabled={busy} onClick={() => go('resend')}>Send a new code</button>}
          {mode === 'reset' && <button type="button" className="btn" disabled={busy} onClick={() => go('forgot')}>Send a new code</button>}
          {mode === 'login' && <button type="button" className="btn" disabled={busy} onClick={() => { setMode('forgot'); setError(''); setNote(''); }}>Forgot password?</button>}
          {(mode === 'forgot' || mode === 'reset') && <button type="button" className="btn" disabled={busy} onClick={() => { setMode('login'); setError(''); setNote(''); }}>Back to sign in</button>}
        </div>
      </form>
      <p className="small muted">Only real email addresses can sign up. Temporary email services are blocked, and one email makes one account.</p>
    </section>
  );
}

/* ---------- tracking ---------- */
function Bars({ days }: { days: Stats['days'] }) {
  const max = Math.max(1, ...days.map((d) => d.view + d.scan));
  return (
    <div className="bars" role="img" aria-label="Views and scans for the last 14 days">
      {days.map((d) => <span key={d.day} title={`${d.day}: ${d.view} views, ${d.scan} scans, ${d.click} taps`} style={{ height: `${Math.max(4, ((d.view + d.scan) / max) * 100)}%` }} className={d.view + d.scan ? 'on' : ''} />)}
    </div>
  );
}
function PageCard({ p, origin, onEdit, onDesign }: { p: Page; origin: string; onEdit: () => void; onDesign: () => void }) {
  const url = `${origin}/u/${p.slug}/`;
  return (
    <article className="card">
      <div className="actions" style={{ justifyContent: 'space-between' }}>
        <div><h3 style={{ margin: 0 }}>{p.name}</h3><a className="small" href={url} target="_blank" rel="noopener">{url.replace(/^https?:\/\//, '')}</a></div>
        <div className="actions"><CopyButton text={url} /><button className="btn" onClick={onEdit}><Icon name="pen" size={16} /> Edit</button><button className="btn primary" onClick={onDesign}><Icon name="qr" size={16} /> QR poster</button></div>
      </div>
      <div className="stats3">
        <div className="well"><div className="label">PAGE VIEWS</div><b className="big2 nums">{p.stats.views}</b></div>
        <div className="well"><div className="label">QR SCANS</div><b className="big2 nums">{p.stats.scans}</b></div>
        <div className="well"><div className="label">LINK TAPS</div><b className="big2 nums">{p.stats.clicks}</b></div>
      </div>
      <div className="label" style={{ margin: '12px 0 4px' }}>LAST 14 DAYS</div>
      <Bars days={p.stats.days} />
      <div className="label" style={{ margin: '12px 0 4px' }}>TAPS PER LINK</div>
      {p.links.map((l) => <div className="kv" key={l.id}><span>{l.label || KINDS[l.kind]?.label}</span><b>{p.stats.byLink[l.id] ?? 0}</b></div>)}
      <p className="small muted" style={{ marginBottom: 0 }}>{p.qr_mode === 'page' ? 'QR opens your page.' : `QR goes straight to ${KINDS[p.links.find((l) => l.id === p.qr_mode)?.kind ?? '']?.label ?? 'a link'}.`}</p>
    </article>
  );
}

/* ---------- create or edit a page ---------- */
// One order for everything: details, links, design, then the QR poster.
const STEPS = ['Your details', 'Links', 'Design', 'QR poster'];
function Steps({ at, onGo, locked }: { at: number; onGo: (n: number) => void; locked?: (n: number) => boolean }) {
  return (
    <ol className="pagesteps" aria-label="Page creation steps">
      {STEPS.map((label, i) => (
        <li key={label}><button type="button" aria-current={at === i + 1 ? 'step' : undefined} disabled={locked?.(i + 1)} onClick={() => onGo(i + 1)}><span>{i + 1}</span> {label}</button></li>
      ))}
    </ol>
  );
}
/** Which step holds the thing an error message is about. */
const stepFor = (message: string) => (/button|picture|column/i.test(message) ? 3 : /link|value/i.test(message) ? 2 : /page name|your name/i.test(message) ? 1 : 0);

function Editor({ page, origin, startAt = 1, onBack, onSaved }: { page: Page | null; origin: string; startAt?: number; onBack: () => void; onSaved: (slug: string) => void }) {
  const [step, setStep] = useState(startAt);
  const [f, setF] = useState({ slug: page?.slug ?? '', name: page?.name ?? '', title: page?.title ?? '', bio: page?.bio ?? '', theme: page?.theme ?? 'blue', qr_mode: page?.qr_mode ?? 'page' });
  const [rows, setRows] = useState<Row[]>(page ? page.links.map((l) => ({ id: l.id, kind: l.kind, value: l.value, label: l.label ?? '' })) : [{ id: 'l0', kind: 'whatsapp', value: '', label: '' }, { id: 'l1', kind: 'phone', value: '', label: '' }, { id: 'l2', kind: 'instagram', value: '', label: '' }]);
  const [layout, setLayout] = useState<Layout>(page?.layout ?? defaultLayout());
  const [busy, setBusy] = useState(false), [error, setError] = useState('');
  const set = (k: keyof typeof f, v: string) => setF((x) => ({ ...x, [k]: v }));
  const setRow = (id: string, p: Partial<Row>) => setRows((r) => r.map((x) => (x.id === id ? { ...x, ...p } : x)));
  const filled = rows.filter((r) => r.value.trim());
  const step1Ok = Boolean(f.name.trim()) && (Boolean(page) || /^[a-z0-9][a-z0-9-]{1,28}[a-z0-9]$/.test(f.slug));
  function go(n: number) {
    if (n > 1 && !step1Ok) { setStep(1); setError('First add your name and a page name of 3 to 30 letters, numbers or hyphens.'); return; }
    if (n === 4) { save(); return; } // the QR poster needs the saved page
    setError(''); setStep(n); window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  async function save() {
    setBusy(true); setError('');
    try {
      const body = { ...f, qr_mode: filled.some((r) => r.id === f.qr_mode) ? f.qr_mode : 'page', links: rows, design: page?.design ?? DEFAULT_DESIGN, layout };
      await api('/api/member/pages/', page ? 'PUT' : 'POST', body);
      onSaved(f.slug);
    } catch (e) { const m = (e as Error).message; setError(m); setStep((n) => stepFor(m) || n); }
    setBusy(false);
  }
  async function remove() {
    if (!page || !confirm('Delete this page for good? Its link and QR codes will stop working.')) return;
    setBusy(true);
    try { await api('/api/member/pages/', 'DELETE', { slug: page.slug }); onBack(); } catch (e) { setError((e as Error).message); }
    setBusy(false);
  }
  return (
    <section className="card lg section">
      <div className="actions" style={{ justifyContent: 'space-between' }}><h2 style={{ margin: 0 }}>{page ? 'Edit page' : 'New page'}</h2><button className="btn" onClick={onBack}><Icon name="left" size={16} /> Back</button></div>
      <Steps at={step} onGo={go} locked={(n) => busy || (!page && n === 4)} />
      {step === 1 && <>
      <div className="pair">
        <div className="field"><label htmlFor="e-name">Your name or brand</label><input id="e-name" className="input" maxLength={60} value={f.name} onChange={(e) => set('name', e.target.value)} /></div>
        <div className="field"><label htmlFor="e-title">Headline <span className="muted small">(optional)</span></label><input id="e-title" className="input" maxLength={80} value={f.title} onChange={(e) => set('title', e.target.value)} /></div>
      </div>
      <div className="field"><label htmlFor="e-bio">About <span className="muted small">(optional)</span></label><textarea id="e-bio" className="input" rows={2} maxLength={240} value={f.bio} onChange={(e) => set('bio', e.target.value)} /></div>
      {!page && <div className="field"><label htmlFor="e-slug">Page name (your link)</label><input id="e-slug" className="input" maxLength={30} value={f.slug} onChange={(e) => set('slug', e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))} placeholder="ravi" autoComplete="off" /></div>}
      </>}
      {step === 2 && <>
      <div className="label" style={{ margin: '8px 0' }}>Your links</div>
      <div className="list">
        {rows.map((r) => (
          <div className="linkitem" key={r.id}>
          <div className="linkrow">
            <select className="input" aria-label="Link type" value={r.kind} onChange={(e) => setRow(r.id, { kind: e.target.value })}>{Object.entries(KINDS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}</select>
            <input className="input" aria-label={`${KINDS[r.kind].label} value`} placeholder={KINDS[r.kind].placeholder} maxLength={maxValue(r.kind)} value={r.value} onChange={(e) => setRow(r.id, { value: e.target.value })} />
            <button type="button" className="btn sm" aria-label="Remove link" onClick={() => setRows(rows.filter((x) => x.id !== r.id))}><Icon name="x" size={14} /></button>
          </div>
          <input className="input linkname" aria-label={`Name shown for ${KINDS[r.kind].label}`} maxLength={40} value={r.label} onChange={(e) => setRow(r.id, { label: e.target.value })}
            placeholder={r.kind === 'custom' ? 'Your own name, for example "Our menu"' : `Name on your page (optional, for example "${r.kind === 'maps' ? 'Visit our shop' : KINDS[r.kind].label + ' us'}")`} />
          {r.kind === 'maps' && <MapPicker id={`map-${r.id}`} value={r.value} onPick={(v) => setRow(r.id, { value: v })} />}
          </div>
        ))}
      </div>
      <div className="actions" style={{ margin: '12px 0' }}><button className="btn sm" disabled={rows.length >= MAX_LINKS} onClick={() => setRows([...rows, { id: freeId(rows), kind: 'website', value: '', label: '' }])}><Icon name="plus" size={14} /> Add link</button></div>
      <div className="field"><label htmlFor="e-qr">When someone scans your QR code</label>
        <select id="e-qr" className="input" value={filled.some((r) => r.id === f.qr_mode) ? f.qr_mode : 'page'} onChange={(e) => set('qr_mode', e.target.value)}>
          <option value="page">Open my page with all links</option>
          {filled.map((r) => <option key={r.id} value={r.id}>Go straight to {nameOf(r)} ({r.value.slice(0, 24)})</option>)}
        </select>
        <span className="small muted">Straight to WhatsApp or a call means one less tap. Every scan is still counted.</span></div>
      </>}
      {step === 3 && <PageBuilder profile={{ slug: f.slug || 'yourname', name: f.name || 'Your name', title: f.title, bio: f.bio }} links={rows.map((r) => ({ id: r.id, kind: r.kind, value: r.value, label: r.label.trim() || undefined }))} layout={layout} onChange={setLayout} url={`${origin}/u/${f.slug || 'yourname'}/`}
        startTab={page ? 'blocks' : 'templates'}
        colourField={<div className="field" style={{ marginTop: 16 }}><span className="label">Main colour (used when you do not pick colours above)</span><div className="chips">{THEMES.map((t) => <button key={t} type="button" className="chip" aria-pressed={f.theme === t} onClick={() => set('theme', t)}><span className="dot" style={{ background: THEME_DOT[t], marginRight: 6 }} />{t}</button>)}</div></div>} />}
      {error && <p className="error" role="alert">{error}</p>}
      <div className="actions stepnav">
        {step > 1 && <button type="button" className="btn" disabled={busy} onClick={() => go(step - 1)}><Icon name="left" size={16} /> {STEPS[step - 2]}</button>}
        {step < 3 && <button type="button" className={`btn${page ? '' : ' primary'}`} disabled={busy} onClick={() => go(step + 1)}>Next: {STEPS[step]} <Icon name="right" size={16} /></button>}
        {(page || step === 3) && <button type="button" className="btn primary" disabled={busy || !f.name || !f.slug} onClick={save}><Icon name="check" size={16} /> {busy ? 'Saving...' : 'Save and design QR'}</button>}
        <button type="button" className="btn" disabled={busy} onClick={onBack}><Icon name="x" size={16} /> Cancel</button>
        {page && <button type="button" className="btn" disabled={busy} onClick={remove}><Icon name="trash" size={16} /> Delete</button>}
      </div>
    </section>
  );
}

/* ---------- change password ---------- */
function ChangePassword() {
  const [f, setF] = useState({ current: '', next: '' }), [busy, setBusy] = useState(false), [error, setError] = useState(''), [note, setNote] = useState('');
  async function save(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setError(''); setNote('');
    try { await api('/api/member/auth/', 'POST', { action: 'change-password', ...f }); setF({ current: '', next: '' }); setNote('Password changed. We sent a note to your email.'); }
    catch (err) { setError((err as Error).message); } finally { setBusy(false); }
  }
  return (
    <details className="card section" style={{ marginTop: 16 }}>
      <summary className="label" style={{ cursor: 'pointer' }}>Change password</summary>
      <form onSubmit={save} style={{ marginTop: 12 }}>
        <div className="pair">
          <div className="field"><label htmlFor="cp-cur">Current password</label><input id="cp-cur" type="password" className="input" value={f.current} onChange={(e) => setF({ ...f, current: e.target.value })} autoComplete="current-password" required /></div>
          <div className="field"><label htmlFor="cp-new">New password <span className="muted small">(8 or more characters)</span></label><input id="cp-new" type="password" className="input" value={f.next} onChange={(e) => setF({ ...f, next: e.target.value })} autoComplete="new-password" minLength={8} required /></div>
        </div>
        {note && <p className="muted" role="status">{note}</p>}
        {error && <p className="error" role="alert">{error}</p>}
        <div className="actions"><button className="btn primary" disabled={busy} type="submit">{busy ? 'Please wait...' : 'Change password'}</button><button type="button" className="btn" disabled={busy} onClick={() => { setF({ current: '', next: '' }); setError(''); setNote(''); }}>Cancel</button></div>
      </form>
    </details>
  );
}

/* ---------- the whole account area ---------- */
// siteUrl comes from the server (SITE_URL), so links and QR codes always use the real domain,
// even when this page was opened from a preview or www address.
export default function AccountApp({ siteUrl = '' }: { siteUrl?: string }) {
  const [member, setMember] = useState<Member | null | undefined>(undefined), [pages, setPages] = useState<Page[]>([]), [max, setMax] = useState(5);
  const [view, setView] = useState<{ kind: 'list' } | { kind: 'edit'; slug: string | null; step?: number } | { kind: 'design'; slug: string }>({ kind: 'list' });
  const [origin, setOrigin] = useState(''), [error, setError] = useState('');
  // Old: useEffect(() => setOrigin(window.location.origin), []); // QR got the wrong domain on preview/www addresses
  useEffect(() => setOrigin(siteUrl || window.location.origin), [siteUrl]);
  const load = useCallback(async () => {
    try { const j = await api('/api/member/pages/', 'GET'); setMember(j.member); setPages(j.pages); setMax(j.max); }
    catch { setMember(null); }
  }, []);
  useEffect(() => { load(); }, [load]);
  async function saveDesign(slug: string, design: Design) {
    const p = pages.find((x) => x.slug === slug); if (!p) return;
    setPages((list) => list.map((x) => (x.slug === slug ? { ...x, design } : x))); // reopening shows the latest design
    try { await api('/api/member/pages/', 'PUT', { ...p, design }); } catch (e) { setError((e as Error).message); }
  }
  if (member === undefined) return <section className="card lg section narrow muted">Loading your account...</section>;
  if (!member) return <Auth onDone={load} />;
  const cur = view.kind !== 'list' ? pages.find((p) => p.slug === (view as { slug: string | null }).slug) ?? null : null;
  return (
    <>
      <div className="actions" style={{ justifyContent: 'space-between', margin: '16px 0' }}>
        <div><h2 style={{ margin: 0 }}>Hello, {member.name.split(' ')[0]}</h2><p className="muted" style={{ margin: 0 }}>{member.email}</p></div>
        <button className="btn" onClick={async () => { await api('/api/member/auth/', 'POST', { action: 'logout' }); setMember(null); setPages([]); }}>Sign out</button>
      </div>
      {error && <p className="error" role="alert">{error}</p>}
      {view.kind === 'list' && (
        <>
          <div className="actions" style={{ justifyContent: 'space-between', marginBottom: 12 }}>
            <h2 style={{ margin: 0 }}>Your pages ({pages.length}/{max})</h2>
            <button className="btn primary" disabled={pages.length >= max} onClick={() => setView({ kind: 'edit', slug: null })}><Icon name="plus" size={16} /> New page</button>
          </div>
          {!pages.length && <div className="well empty section">You have no pages yet. Create one to get your link and QR code.</div>}
          <div className="grid two">{pages.map((p) => <PageCard key={p.slug} p={p} origin={origin} onEdit={() => setView({ kind: 'edit', slug: p.slug })} onDesign={() => setView({ kind: 'design', slug: p.slug })} />)}</div>
          <ChangePassword />
        </>
      )}
      {view.kind === 'edit' && <Editor key={view.slug ?? 'new'} page={cur} origin={origin} startAt={view.step} onBack={() => { setView({ kind: 'list' }); load(); }} onSaved={async (slug) => { await load(); setView({ kind: 'design', slug }); }} />}
      {view.kind === 'design' && cur && (
        <section className="card lg section">
          <div className="actions" style={{ justifyContent: 'space-between' }}>
            <div><h2 style={{ margin: 0 }}>QR template studio for {cur.name}</h2><p className="muted small" style={{ margin: 0 }}>The QR opens <b>{origin.replace(/^https?:\/\//, '')}/q/{cur.slug}/</b>, counts the scan, and sends people to your page or straight to {cur.qr_mode === 'page' ? 'your page' : 'your chosen link'}.</p></div>
            <button className="btn" onClick={() => { setView({ kind: 'list' }); load(); }}><Icon name="left" size={16} /> Done</button>
          </div>
          <Steps at={4} onGo={(n) => { if (n < 4) setView({ kind: 'edit', slug: cur.slug, step: n }); }} />
          <div style={{ marginTop: 16 }}><QrStudio url={`${origin}/q/${cur.slug}/`} initial={cur.design} onChange={(d) => saveDesign(cur.slug, d)} title={`${cur.name} (link page)`} /></div>
        </section>
      )}
    </>
  );
}
