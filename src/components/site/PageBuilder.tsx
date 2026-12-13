'use client';
// Drag and drop page builder: add blocks, put them in columns, set colours, fonts and pictures.
import { useState } from 'react';
import Icon from '../ui/Icon';
import { Tabs } from '@/tools/shared/fields';
import { decodeImage } from '@/tools/shared/image';
import PageRender from './PageRender';
import PromoBanner from './PromoBanner';
import { useHoldDrag } from './useHoldDrag';
import { KINDS, linkHref, type Link } from '@/lib/link-hub-core';
import { BLOCK_LABELS, LIMITS, PAGE_DESIGNS, PRESETS, makeBlock, newId, type Block, type BlockType, type Layout, type Style } from '@/lib/page-blocks';

type Profile = { slug: string; name: string; title: string; bio: string };
const ICONS: Record<BlockType, string> = { profile: 'users', heading: 'text', text: 'file', image: 'image', links: 'link', link: 'link2', button: 'share', actions: 'download', qr: 'qr', divider: 'menu', space: 'sliders', columns: 'layers' };
const ADDABLE = Object.keys(BLOCK_LABELS) as BlockType[];

/* ----- tree helpers (columns hold lists of blocks, one level deep) ----- */
type Key = string; // 'root' or '<columnsBlockId>#<columnIndex>'
function getList(l: Layout, key: Key): Block[] {
  if (key === 'root') return l.blocks;
  const [id, i] = key.split('#'), b = l.blocks.find((x) => x.id === id);
  return b?.type === 'columns' ? b.items[Number(i)] ?? [] : [];
}
function setList(l: Layout, key: Key, list: Block[]): Layout {
  if (key === 'root') return { ...l, blocks: list };
  const [id, i] = key.split('#');
  return { ...l, blocks: l.blocks.map((b) => (b.id === id && b.type === 'columns' ? { ...b, items: b.items.map((c, k) => (k === Number(i) ? list : c)) } : b)) };
}
function locate(l: Layout, id: string): { key: Key; index: number; block: Block } | null {
  const at = l.blocks.findIndex((b) => b.id === id);
  if (at >= 0) return { key: 'root', index: at, block: l.blocks[at] };
  for (const b of l.blocks) if (b.type === 'columns') for (const [k, col] of b.items.entries()) { const j = col.findIndex((x) => x.id === id); if (j >= 0) return { key: `${b.id}#${k}`, index: j, block: col[j] }; }
  return null;
}
function patchBlock(l: Layout, id: string, p: Partial<Block>): Layout {
  const f = (b: Block): Block => (b.id === id ? ({ ...b, ...p } as Block) : b.type === 'columns' ? { ...b, items: b.items.map((c) => c.map(f)) } : b);
  return { ...l, blocks: l.blocks.map(f) };
}
const clone = (b: Block): Block => (b.type === 'columns' ? { ...b, id: newId(), items: b.items.map((c) => c.map(clone)) } : { ...b, id: newId() });
function summary(b: Block, links: Link[]) {
  switch (b.type) {
    case 'heading': case 'text': return b.text.slice(0, 40);
    case 'button': return b.label;
    case 'link': { const l = links.find((x) => x.id === b.ref); return l ? l.label || KINDS[l.kind]?.label || '' : ''; }
    case 'columns': return `${b.cols} columns`;
    default: return '';
  }
}

/** Shrinks a picture so the page stays light: at most 900 px wide, about 120 KB. */
async function shrink(file: File, max = 900): Promise<string> {
  const bmp = await decodeImage(file), s = Math.min(1, max / Math.max(bmp.width, bmp.height)), c = document.createElement('canvas');
  c.width = Math.round(bmp.width * s); c.height = Math.round(bmp.height * s);
  c.getContext('2d')!.drawImage(bmp, 0, 0, c.width, c.height);
  for (const q of [0.82, 0.7, 0.55, 0.4]) { const u = c.toDataURL('image/webp', q); if (u.startsWith('data:image/webp') && u.length < LIMITS.imageChars) return u; }
  for (const q of [0.7, 0.5, 0.35]) { const u = c.toDataURL('image/jpeg', q); if (u.length < LIMITS.imageChars) return u; }
  throw new Error('This picture is too large. Choose a smaller one.');
}

export default function PageBuilder({ profile, links, layout, onChange, url, startTab = 'templates', colourField }: { profile: Profile; links: Link[]; layout: Layout; onChange: (l: Layout) => void; url: string; startTab?: 'templates' | 'blocks' | 'style'; colourField?: React.ReactNode }) {
  const [open, setOpen] = useState<string | null>(null), [error, setError] = useState('');
  const [tab, setTab] = useState(startTab);
  // Old: HTML5 draggable. It did not work on phones, it dragged the block while selecting text inside it,
  // and it only dropped on the thin gaps. Press-and-hold drag below fixes all three.
  const { root, drag, start } = useHoldDrag(
    (id, zone) => { const [key, i] = zone.split(':'); drop(id, key, Number(i)); },
    (id, zone) => { const key = zone.split(':')[0]; return !key.startsWith(id) && !(locate(layout, id)?.block.type === 'columns' && key !== 'root'); },
  );
  const shown = links.filter((l) => l.value.trim());
  const [ask, setAsk] = useState<string | null>(null);
  /** Applies a ready-made design. The photo or logo already chosen is kept. */
  function applyDesign(key: string) {
    const design = PAGE_DESIGNS.find((x) => x.key === key); if (!design) return;
    const old = layout.blocks.find((b) => b.type === 'profile'), next = design.make();
    const avatar = old?.type === 'profile' ? old.avatar : '';
    onChange({ ...next, blocks: next.blocks.map((b) => (b.type === 'profile' && avatar ? { ...b, avatar } : b)) });
    setAsk(null); setOpen(null);
  }

  const add = (key: Key, type: BlockType) => { const b = makeBlock(type); onChange(setList(layout, key, [...getList(layout, key), b])); setOpen(b.id); };
  const del = (id: string) => { const at = locate(layout, id); if (at) onChange(setList(layout, at.key, getList(layout, at.key).filter((b) => b.id !== id))); };
  const dup = (id: string) => { const at = locate(layout, id); if (!at) return; const list = getList(layout, at.key); onChange(setList(layout, at.key, [...list.slice(0, at.index + 1), clone(at.block), ...list.slice(at.index + 1)])); };
  const nudge = (id: string, d: -1 | 1) => { const at = locate(layout, id); if (!at) return; const list = [...getList(layout, at.key)], j = at.index + d; if (j < 0 || j >= list.length) return; [list[at.index], list[j]] = [list[j], list[at.index]]; onChange(setList(layout, at.key, list)); };
  function drop(id: string, key: Key, index: number) {
    const at = locate(layout, id);
    if (!at || (at.block.type === 'columns' && key !== 'root') || key.startsWith(id)) return;
    if (key !== 'root' && getList(layout, key).length >= LIMITS.perColumn && at.key !== key) { setError(`A column holds up to ${LIMITS.perColumn} blocks.`); return; }
    setError('');
    const without = setList(layout, at.key, getList(layout, at.key).filter((b) => b.id !== id));
    const list = [...getList(without, key)], idx = at.key === key && at.index < index ? index - 1 : index;
    list.splice(Math.max(0, Math.min(idx, list.length)), 0, at.block);
    onChange(setList(without, key, list));
  }
  const set = (id: string, p: Partial<Block>) => onChange(patchBlock(layout, id, p));
  const setStyle = (p: Partial<Style>) => onChange({ ...layout, style: { ...layout.style, ...p } });

  async function pickImage(id: string, file: File | undefined, field: 'src' | 'avatar') {
    if (!file) return; setError('');
    try { set(id, { [field]: await shrink(file, field === 'avatar' ? 400 : 900) } as Partial<Block>); } catch (e) { setError((e as Error).message); }
  }

  const colour = (label: string, value: string, onSet: (v: string) => void, id: string) => (
    <div className="field"><label htmlFor={id}>{label}</label>
      <div className="actions"><input id={id} type="color" className="input" style={{ width: 56, padding: 2 }} value={value || '#ffffff'} onChange={(e) => onSet(e.target.value)} /><button type="button" className="btn sm" onClick={() => onSet('')}>Site default</button></div></div>
  );

  function fields(b: Block) {
    const id = b.id, f = (name: string) => `${name}-${id}`;
    const align = 'align' in b ? <div className="field"><span className="label">Alignment</span><Tabs value={b.align} onChange={(v) => set(id, { align: v } as Partial<Block>)} options={[['left', 'Left'], ['center', 'Centre'], ['right', 'Right']]} /></div> : null;
    return (
      <div className="pb-fields">
        {b.type === 'heading' && <><div className="field"><label htmlFor={f('t')}>Heading</label><input id={f('t')} className="input" maxLength={120} value={b.text} onChange={(e) => set(id, { text: e.target.value })} /></div>
          <div className="field"><span className="label">Size</span><Tabs value={b.size} onChange={(v) => set(id, { size: v })} options={[['s', 'Small'], ['m', 'Medium'], ['l', 'Large']]} /></div></>}
        {b.type === 'text' && <div className="field"><label htmlFor={f('t')}>Text</label><textarea id={f('t')} className="input" rows={4} maxLength={800} value={b.text} onChange={(e) => set(id, { text: e.target.value })} /></div>}
        {(b.type === 'image' || b.type === 'profile') && (
          <div className="field"><span className="label">{b.type === 'profile' ? 'Your photo or logo' : 'Picture'}</span>
            <label className="btn sm" style={{ cursor: 'pointer' }}><Icon name="upload" size={14} /> {(b.type === 'image' ? b.src : b.avatar) ? 'Change' : 'Upload'}
              <input type="file" className="sr-only" accept="image/*" onChange={(e) => { pickImage(id, e.target.files?.[0], b.type === 'image' ? 'src' : 'avatar'); e.target.value = ''; }} /></label>
            {(b.type === 'image' ? b.src : b.avatar) && <button type="button" className="btn sm" style={{ marginLeft: 8 }} onClick={() => set(id, (b.type === 'image' ? { src: '' } : { avatar: '' }) as Partial<Block>)}>Remove</button>}
            <p className="small muted">JPG, PNG, WebP and more. It is made smaller for you.</p></div>)}
        {b.type === 'image' && <>
          <div className="field"><label htmlFor={f('alt')}>Describe it <span className="muted small">(for screen readers)</span></label><input id={f('alt')} className="input" maxLength={120} value={b.alt} onChange={(e) => set(id, { alt: e.target.value })} /></div>
          <div className="field"><span className="label">Shape</span><Tabs value={b.shape} onChange={(v) => set(id, { shape: v })} options={[['wide', 'Wide'], ['square', 'Square'], ['round', 'Round']]} /></div></>}
        {b.type === 'links' && <div className="field"><span className="label">Show links as</span><Tabs value={b.style} onChange={(v) => set(id, { style: v })} options={[['list', 'List'], ['buttons', 'Buttons'], ['icons', 'Icons']]} /><p className="small muted">Add or remove links in "Your links" above.</p></div>}
        {b.type === 'link' && <div className="field"><label htmlFor={f('r')}>Which link</label>
          <select id={f('r')} className="input" value={b.ref} onChange={(e) => set(id, { ref: e.target.value })}><option value="">Choose...</option>{shown.map((l) => <option key={l.id} value={l.id}>{l.label || KINDS[l.kind]?.label} ({l.value.slice(0, 24)})</option>)}</select></div>}
        {b.type === 'button' && <><div className="field"><label htmlFor={f('l')}>Button text</label><input id={f('l')} className="input" maxLength={40} value={b.label} onChange={(e) => set(id, { label: e.target.value })} /></div>
          <div className="field"><label htmlFor={f('u')}>Opens this address</label><input id={f('u')} className="input" maxLength={300} placeholder="yourshop.com/menu" value={b.url} onChange={(e) => set(id, { url: e.target.value })} />
            {!linkHref('website', b.url) && <span className="small muted">{b.url ? 'This is not a web address yet.' : 'The button shows on your page once it has an address.'}</span>}</div></>}
        {b.type === 'space' && <div className="field"><span className="label">Height</span><Tabs value={b.size} onChange={(v) => set(id, { size: v })} options={[['s', 'Small'], ['m', 'Medium'], ['l', 'Large']]} /></div>}
        {b.type === 'columns' && <div className="field"><span className="label">Columns</span><Tabs value={String(b.cols) as '2' | '3'} onChange={(v) => { const n = Number(v) as 2 | 3; set(id, { cols: n, items: Array.from({ length: n }, (_, k) => b.items[k] ?? []) } as Partial<Block>); }} options={[['2', '2 columns'], ['3', '3 columns']]} /></div>}
        {align}
        {b.type !== 'divider' && b.type !== 'space' && <div className="pair">
          {colour('Block background', b.bg ?? '', (v) => set(id, { bg: v }), f('bg'))}
          <div className="field"><span className="label">Spacing</span><Tabs value={b.pad ?? 'm'} onChange={(v) => set(id, { pad: v })} options={[['s', 'Tight'], ['m', 'Normal'], ['l', 'Roomy']]} /></div></div>}
      </div>
    );
  }

  const zone = (k: Key, i: number) => (
    <div key={`z${i}`} className={`pb-zone${drag ? ' live' : ''}${drag?.over === `${k}:${i}` ? ' on' : ''}`} data-zone={`${k}:${i}`} />
  );
  const addMenu = (k: Key) => (
    <details className="pb-add"><summary className="btn sm"><Icon name="plus" size={14} /> Add block</summary>
      <div className="pb-addgrid">{ADDABLE.filter((t) => k === 'root' || t !== 'columns').map((t) => <button key={t} type="button" className="chip" onClick={(e) => { add(k, t); (e.currentTarget.closest('details') as HTMLDetailsElement).open = false; }}><Icon name={ICONS[t]} size={14} /> {BLOCK_LABELS[t]}</button>)}</div></details>
  );
  function renderList(k: Key) {
    const list = getList(layout, k);
    return (
      <div className="pb-list">
        {zone(k, 0)}
        {list.map((b, i) => (
          <div key={b.id}>
            <div className={`pb-item${open === b.id ? ' open' : ''}${drag?.id === b.id ? ' dragging' : ''}`}>
              <div className="pb-head">
                <span className="pb-grip drag-handle" data-grip title="Drag to move" aria-hidden="true" onPointerDown={(e) => start(e, b.id, BLOCK_LABELS[b.type])}><Icon name="grip" size={16} /></span>
                <button type="button" className="pb-title drag-hold" onPointerDown={(e) => start(e, b.id, BLOCK_LABELS[b.type])} aria-expanded={open === b.id} onClick={() => setOpen(open === b.id ? null : b.id)}><Icon name={ICONS[b.type]} size={16} /> <b>{BLOCK_LABELS[b.type]}</b> <span className="muted small">{summary(b, links)}</span></button>
                <button type="button" className="btn sm" aria-label="Move up" disabled={i === 0} onClick={() => nudge(b.id, -1)}><Icon name="up" size={14} /></button>
                <button type="button" className="btn sm" aria-label="Move down" disabled={i === list.length - 1} onClick={() => nudge(b.id, 1)}><Icon name="down" size={14} /></button>
                <button type="button" className="btn sm" aria-label="Duplicate" onClick={() => dup(b.id)}><Icon name="copy" size={14} /></button>
                <button type="button" className="btn sm" aria-label="Delete block" onClick={() => del(b.id)}><Icon name="trash" size={14} /></button>
              </div>
              {open === b.id && fields(b)}
              {b.type === 'columns' && <div className={`pb-cols pb-c${b.cols}`}>{b.items.map((_, ci) => <div className="pb-col" key={ci}><div className="label small">COLUMN {ci + 1}</div>{renderList(`${b.id}#${ci}`)}{addMenu(`${b.id}#${ci}`)}</div>)}</div>}
            </div>
            {zone(k, i + 1)}
          </div>
        ))}
        {!list.length && <p className="small muted pb-empty">Nothing here yet. Drag a block here or add one.</p>}
      </div>
    );
  }

  return (
    <div className={`pb${drag ? ' is-dragging' : ''}`}>
      <div className="pb-main" ref={root}>
        <Tabs value={tab} onChange={setTab} options={[['templates', 'Templates'], ['blocks', 'Blocks'], ['style', 'Colours and style']]} />
        {error && <p className="error" role="alert">{error}</p>}
        {tab === 'templates' && <div className="pb-designs">
          <h3 style={{ margin: 0 }}>Page design</h3>
          <p className="small muted">Start from a ready design, then change anything below. Your name, photo and links stay.</p>
          <div className="pb-design-grid">
            {PAGE_DESIGNS.map((x) => (
              // Old: the whole card was a <button>, but the preview has its own buttons (nested buttons break hydration).
              <div key={x.key} className={`pb-design${ask === x.key ? ' is-on' : ''}`}>
                <div className="pb-mini" aria-hidden="true" inert><div className="pb-mini-in"><PageRender profile={{ ...profile, links: shown }} layout={x.make()} url={url} preview /></div></div>
                <button type="button" className="pb-design-pick" aria-pressed={ask === x.key} onClick={() => setAsk(x.key)}><b>{x.name}</b></button>
                <span className="small muted">{x.note}</span>
              </div>
            ))}
          </div>
          {ask && (
            <div className="pb-ask card" role="alertdialog" aria-label="Use this design">
              <span>Use <b>{PAGE_DESIGNS.find((x) => x.key === ask)?.name}</b>? It replaces the blocks and style below.</span>
              <span className="actions"><button type="button" className="btn sm primary" onClick={() => applyDesign(ask)}>Use this design</button><button type="button" className="btn sm" onClick={() => setAsk(null)}>Cancel</button></span>
            </div>
          )}
        </div>}
        {tab === 'blocks' && <>
        <div className="actions" style={{ justifyContent: 'space-between' }}><h3 style={{ margin: 0 }}>Page layout</h3>{addMenu("root")}</div>
        <p className="small muted">Drag a block by its dots, or press and hold its name, then drop it anywhere. The arrows work too. Put blocks side by side with a Columns block.</p>
        {renderList("root")}
        {drag && <div className="drag-ghost" style={{ left: drag.x, top: drag.y }}><Icon name="grip" size={14} /> {drag.label}</div>}
        </>}
        {tab === 'style' && <div className="pb-style">
          <div className="chips" style={{ margin: '10px 0' }}>{PRESETS.map(([n, p]) => <button key={n} type="button" className="chip" onClick={() => setStyle(p)}><span className="dot" style={{ background: p.bg || '#D5E3F4', marginRight: 6 }} />{n}</button>)}</div>
          <div className="pair">
            {colour('Page background', layout.style.bg, (v) => setStyle({ bg: v }), 'st-bg')}
            {colour('Text colour', layout.style.text, (v) => setStyle({ text: v }), 'st-tx')}
            {colour('Accent (buttons, icons)', layout.style.accent, (v) => setStyle({ accent: v }), 'st-ac')}
            {colour('Link card colour', layout.style.card, (v) => setStyle({ card: v }), 'st-cd')}
          </div>
          <div className="field"><span className="label">Font</span><Tabs value={layout.style.font} onChange={(v) => setStyle({ font: v })} options={[['sans', 'Modern'], ['serif', 'Classic'], ['rounded', 'Friendly'], ['mono', 'Techy']]} /></div>
          <div className="pair">
            <div className="field"><span className="label">Corners</span><Tabs value={layout.style.radius} onChange={(v) => setStyle({ radius: v })} options={[['sharp', 'Sharp'], ['soft', 'Soft'], ['round', 'Round']]} /></div>
            <div className="field"><span className="label">Buttons</span><Tabs value={layout.style.button} onChange={(v) => setStyle({ button: v })} options={[['solid', 'Solid'], ['outline', 'Outline'], ['soft', 'Soft']]} /></div>
          </div>
          {colourField}
        </div>}
      </div>
      <div className="pb-preview">
        <div className="label" style={{ textAlign: 'center', marginBottom: 6 }}>LIVE PREVIEW</div>
        <div className="pb-phone"><div className="pb-screen"><PageRender profile={{ ...profile, links: shown }} layout={layout} url={url} preview /><PromoBanner preview /></div></div>
        <p className="small muted" style={{ textAlign: 'center' }}>The bottom banner and ads are on every free page.</p>
      </div>
    </div>
  );
}
