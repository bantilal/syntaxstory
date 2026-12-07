'use client';
import { startTransition, useActionState, useState } from 'react';
import Link from 'next/link';
import Badge from '../ui/Badge';
import Icon from '../ui/Icon';
import { Notice } from './Forms';
import { FaqEditor, RichEditor } from './Editor';
import { saveTool } from '@/app/(admin)/admin/actions';
import { seoChecks } from '@/lib/seo';
import type { Tool } from '@/collections/queries';

type Props = {
  tool: Partial<Tool>; categories: { id: number; name: string; slug: string }[]; siblings: { slug: string; name: string }[];
  faqs: { question: string; answer: string }[]; presets: { name: string; width: number; height: number; max_kb: number }[];
  componentKeys: string[]; statusLabel: string; schedule: string; versions: React.ReactNode; host: string;
};
const TABS = ['Content', 'SEO', 'FAQ', 'Related', 'Presets', 'Versions'];

export default function ToolEditor({ tool, categories, siblings, faqs, presets, componentKeys, statusLabel, schedule, versions, host }: Props) {
  const [state, action, busy] = useActionState(saveTool, null);
  const [tab, setTab] = useState('Content');
  const [f, setF] = useState({
    name: tool.name ?? '', slug: tool.slug ?? '', category_id: tool.category_id ?? categories[0]?.id, short_promise: tool.short_promise ?? '',
    guide_body: tool.guide_body ?? '', formula_text: tool.formula_text ?? '', seo_title: tool.seo_title ?? '', seo_description: tool.seo_description ?? '', seo_keywords: tool.seo_keywords ?? '',
    component_key: tool.component_key ?? '', icon: tool.icon ?? 'calculator', tag: tool.tag ?? '', publish_at: schedule, visible: tool.visible ?? true,
  });
  const [rows, setRows] = useState(() => presets.map((p, i) => ({ ...p, key: i })));
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });
  const category = categories.find((c) => c.id === Number(f.category_id));
  const checks = seoChecks({ seo_title: f.seo_title, seo_description: f.seo_description, guide: f.guide_body, faqCount: faqs.length });
  const input = (k: keyof typeof f, label: string, extra: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div className="field"><label htmlFor={k}>{label}</label><input id={k} name={k} className="input" value={String(f[k])} onChange={set(k)} {...extra} /></div>
  );
  const panel = (name: string) => ({ hidden: tab !== name });
  // onSubmit keeps React from resetting the form after the action runs.
  return (
    <>
    <form data-own-busy onSubmit={(e) => { e.preventDefault(); const data = new FormData(e.currentTarget, (e.nativeEvent as SubmitEvent).submitter); startTransition(() => action(data)); }}>
      <input type="hidden" name="id" value={tool.id ?? 0} />
      <input type="hidden" name="status" value={tool.status === 'soon' ? 'soon' : ''} />
      <div className="kv small" style={{ marginBottom: 12 }}>
        <span className="muted"><Link href="/admin/tools/">Tools</Link> › <b>{f.name || 'New tool'}</b></span>
        <span className="muted">{busy ? 'Saving...' : state?.ok ? '✓ All changes saved' : ''}</span>
      </div>
      <Notice state={state} />
      <div className="split">
        <section className="card">
          <div className="tabs" role="group" style={{ marginBottom: 16 }}>{TABS.map((t) => <button type="button" key={t} aria-pressed={t === tab} onClick={() => setTab(t)}>{t}</button>)}</div>
          <div {...panel('Content')}>
            <div className="pair">
              {input('name', 'Tool name', { required: true, maxLength: 80 })}
              {input('slug', `URL  /${category?.slug ?? ''}/`, { placeholder: 'made from the name' })}
            </div>
            <div className="pair">
              <div className="field"><label htmlFor="category_id">Category</label><select id="category_id" name="category_id" className="input" value={f.category_id} onChange={set('category_id')}>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
              <div className="field"><label htmlFor="component_key">Tool code that runs</label><select id="component_key" name="component_key" className="input" value={f.component_key} onChange={set('component_key')}><option value="">Not built yet</option>{[...new Set([...componentKeys, ...(f.component_key ? [f.component_key] : [])])].map((k) => <option key={k}>{k}</option>)}</select></div>
            </div>
            <div className="pair">
              <div className="field"><label htmlFor="icon">Icon</label><select id="icon" name="icon" className="input" value={f.icon} onChange={set('icon')}>{['calculator', 'chart', 'percent', 'rupee', 'image', 'file', 'text', 'users'].map((i) => <option key={i}>{i}</option>)}</select></div>
              <div className="field"><label htmlFor="tag">Card tag</label><select id="tag" name="tag" className="input" value={f.tag} onChange={set('tag')}><option value="">Free</option><option>New</option></select></div>
            </div>
            {input('short_promise', 'Short promise (under 110 characters)', { maxLength: 110 })}
            <div className="small muted" style={{ marginTop: -10, marginBottom: 12 }}>{f.short_promise.length} of 110</div>
            {input('formula_text', 'How it works (formula)')}
            <div className="label" style={{ marginBottom: 6 }}>Guide text</div>
            <RichEditor name="guide_body" value={f.guide_body} onChange={(v) => setF({ ...f, guide_body: v })} />
          </div>
          <div {...panel('SEO')}>
            {input('seo_title', `Title (${f.seo_title.length} characters)`, { maxLength: 100 })}
            <div className="field"><label htmlFor="seo_description">Meta description ({f.seo_description.length} characters)</label><textarea id="seo_description" name="seo_description" className="input" maxLength={220} value={f.seo_description} onChange={set('seo_description')} /></div>
            <div className="field"><label htmlFor="seo_keywords">Keywords (comma separated, optional)</label><textarea id="seo_keywords" name="seo_keywords" className="input" rows={3} maxLength={600} value={f.seo_keywords} onChange={set('seo_keywords')} placeholder="image resizer, resize photo online, resize image to 50 kb" /><span className="small muted">The tool name, brand and phrases like &quot;free {f.name.toLowerCase() || 'tool'} online&quot; are added for you.</span></div>
          </div>
          <div {...panel('FAQ')}><FaqEditor initial={faqs} /></div>
          <div {...panel('Related')}>
            <p className="muted small">Pick up to 3 related tools.</p>
            {siblings.map((s) => <label key={s.slug} className="toggle-row"><span>{s.name}</span><input type="checkbox" className="checkbox" name="related" value={s.slug} defaultChecked={(tool.related ?? '').split(',').includes(s.slug)} /></label>)}
          </div>
          <div {...panel('Presets')}>
            <p className="muted small">Used by the photo and signature resizer: name, width, height, maximum KB.</p>
            {rows.map((r) => (
              <div key={r.key} className="preset-row">
                <input className="input" name="preset_name" defaultValue={r.name} aria-label="Preset name" />
                <input className="input" name="preset_w" type="number" defaultValue={r.width || ''} aria-label="Width" />
                <input className="input" name="preset_h" type="number" defaultValue={r.height || ''} aria-label="Height" />
                <input className="input" name="preset_kb" type="number" defaultValue={r.max_kb || ''} aria-label="Maximum KB" />
                <button type="button" className="btn sm" aria-label="Remove preset" onClick={() => setRows(rows.filter((x) => x.key !== r.key))}><Icon name="x" size={14} /></button>
              </div>
            ))}
            <button type="button" className="btn" onClick={() => setRows([...rows, { name: '', width: 0, height: 0, max_kb: 0, key: Date.now() }])}><Icon name="plus" /> Add preset</button>
          </div>
          <div {...panel('Versions')}><p className="muted small">Saved versions are listed below the editor.</p></div>
        </section>
        <aside className="stackv">
          <section className="card">
            <div className="kv"><h3>Publish</h3><span><Badge>{statusLabel}</Badge></span></div>
            <label className="toggle-row"><span>Visible on site</span><input type="checkbox" className="toggle" name="visible" checked={f.visible} onChange={(e) => setF({ ...f, visible: e.target.checked })} /></label>
            {input('publish_at', 'Schedule (India time)', { type: 'datetime-local' })}
            <div className="actions">
              <button className="btn" name="intent" value="save" disabled={busy}>Save draft</button>
              <button className="btn" name="intent" value="review" disabled={busy}>Send to review</button>
              <button className="btn primary" name="intent" value="publish" disabled={busy}>Publish</button>
              <Link className="btn" href="/admin/tools/">Cancel</Link>
            </div>
            {tool.id && <p className="small muted" style={{ margin: '12px 0 0' }}>Version {tool.version}</p>}
          </section>
          <section className="card">
            <h3>SEO checklist</h3>
            <ul className="checks">{checks.map((c, i) => <li key={i} className={c.ok ? 'good' : 'warnline'}><Icon name={c.ok ? 'check' : 'alert'} size={15} />{c.text}</li>)}</ul>
          </section>
          <section className="card">
            <h3>Search preview</h3>
            <div className="well serp"><b>{f.seo_title || 'Add a title'}</b><span>{host} › {category?.slug} › {f.slug}</span>{f.seo_description || 'Add a meta description.'}</div>
          </section>
        </aside>
      </div>
    </form>
    {tab === 'Versions' && versions}
    </>
  );
}
