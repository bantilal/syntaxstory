'use client';
// Draws a member's page from its blocks. The public page and the editor preview both use this,
// so what you see while building is what visitors get.
import { useState } from 'react';
import Icon from '../ui/Icon';
import { KINDS, linkHref, type Link } from '@/lib/link-hub-core';
import { FONT_STACKS, type Block, type Layout } from '@/lib/page-blocks';
import { appleHref, isAppleDevice } from '@/lib/map-location';

type View = { slug: string; name: string; title: string; bio: string; links: Link[] };
type Ctx = { p: View; url: string; qr: string; preview: boolean; count: (id: string) => void; hrefs: Map<string, string> };

const initials = (n: string) => n.split(/\s+/).slice(0, 2).map((x) => x[0]?.toUpperCase()).join('') || '?';
const labelOf = (l: Link) => l.label || KINDS[l.kind]?.label || l.kind;

function LinkItem({ l, c, mode }: { l: Link; c: Ctx; mode: 'list' | 'buttons' | 'icons' }) {
  const href = c.hrefs.get(l.id) || '#', icon = KINDS[l.kind]?.icon || 'link';
  const go = (e: React.MouseEvent) => {
    if (c.preview) { e.preventDefault(); return; }
    c.count(l.id);
    // iPhone, iPad and Mac open an exact spot in Apple Maps.
    const apple = l.kind === 'maps' && isAppleDevice(navigator.userAgent) ? appleHref(l.value, labelOf(l)) : null;
    if (apple) { e.preventDefault(); window.location.href = apple; }
  };
  const attrs = { href, onClick: go, target: href.startsWith('http') && !c.preview ? '_blank' : undefined, rel: 'noopener noreferrer nofollow' };
  if (mode === 'icons') return <a {...attrs} className="pv-icon" aria-label={labelOf(l)} title={labelOf(l)}><Icon name={icon} size={20} /></a>;
  if (mode === 'buttons') return <a {...attrs} className="pv-btn"><Icon name={icon} size={16} /> {labelOf(l)}</a>;
  return <a {...attrs} className="hub-link pv-link"><span className="iconwell"><Icon name={icon} /></span><span className="grow">{labelOf(l)}</span><Icon name="right" size={16} /></a>;
}

function Actions({ c }: { c: Ctx }) {
  const [copied, setCopied] = useState(false);
  const hasContact = c.p.links.some((l) => l.kind === 'phone' || l.kind === 'email');
  async function share() {
    if (c.preview) return;
    if (navigator.share) { try { await navigator.share({ title: c.p.name, url: c.url }); return; } catch { /* cancelled */ } }
    await navigator.clipboard?.writeText(c.url); setCopied(true); setTimeout(() => setCopied(false), 1500);
  }
  return (
    <div className="actions" style={{ justifyContent: 'center' }}>
      {hasContact && <a className="btn" href={c.preview ? '#' : `/u/${c.p.slug}/vcard/`} onClick={(e) => c.preview && e.preventDefault()}><Icon name="download" size={16} /> Save contact</a>}
      <button type="button" className="btn" onClick={share}><Icon name={copied ? 'check' : 'share'} size={16} /> {copied ? 'Link copied' : 'Share'}</button>
    </div>
  );
}

function Inner({ b, c }: { b: Block; c: Ctx }) {
  switch (b.type) {
    case 'profile': return (
      <div className="pv-profile" style={{ textAlign: b.align, justifyItems: b.align === 'left' ? 'start' : b.align === 'right' ? 'end' : 'center' }}>
        {b.avatar ? /* eslint-disable-next-line @next/next/no-img-element */ <img className="pv-avatar" src={b.avatar} alt="" /> : <span className="pv-avatar pv-initials" aria-hidden="true">{initials(c.p.name)}</span>}
        {c.preview ? <div className="pv-name">{c.p.name}</div> : <h1 className="pv-name">{c.p.name}</h1>}
        {c.p.title && <p className="pv-sub">{c.p.title}</p>}
        {c.p.bio && <p className="pv-bio">{c.p.bio}</p>}
      </div>
    );
    case 'heading': { const T = b.size === 'l' ? 'h2' : b.size === 'm' ? 'h3' : 'h4'; return <T className={`pv-h pv-h-${b.size}`} style={{ textAlign: b.align }}>{b.text}</T>; }
    case 'text': return <p className="pv-text" style={{ textAlign: b.align }}>{b.text}</p>;
    case 'image':
      if (!b.src) return c.preview ? <div className={`pv-img pv-${b.shape} pv-empty`}>Add a picture</div> : null;
      // eslint-disable-next-line @next/next/no-img-element
      return <img className={`pv-img pv-${b.shape}`} src={b.src} alt={b.alt} loading="lazy" />;
    case 'links': return <nav aria-label="Links" className={`pv-links pv-links-${b.style}`}>{c.p.links.map((l) => <LinkItem key={l.id} l={l} c={c} mode={b.style} />)}</nav>;
    case 'link': { const l = c.p.links.find((x) => x.id === b.ref); return l ? <LinkItem l={l} c={c} mode="list" /> : c.preview ? <div className="pv-empty pv-note">Choose a link</div> : null; }
    case 'button': { const href = linkHref('website', b.url); return href ? <div style={{ textAlign: 'center' }}><a className="pv-btn" href={href} target={c.preview ? undefined : '_blank'} rel="noopener noreferrer nofollow" onClick={(e) => c.preview && e.preventDefault()}>{b.label}</a></div> : c.preview ? <div className="pv-empty pv-note">Add the button address</div> : null; }
    case 'actions': return <Actions c={c} />;
    case 'qr': return c.qr ? <div className="pv-qr"><div className="qr-frame" style={{ background: '#fff' }} dangerouslySetInnerHTML={{ __html: c.qr }} /><p className="small pv-note">Scan to open this page on another phone.</p></div> : <div className="pv-empty pv-note">QR code of your page</div>;
    case 'divider': return <hr className="pv-hr" />;
    case 'space': return <div className={`pv-space pv-space-${b.size}`} aria-hidden="true" />;
    case 'columns': return <div className={`pv-cols pv-c${b.cols}`}>{b.items.map((col, i) => <div key={i} className="pv-col">{col.map((x) => <Wrap key={x.id} b={x} c={c} />)}</div>)}</div>;
  }
}
function Wrap({ b, c }: { b: Block; c: Ctx }) {
  return <div className={`pv-b pv-pad-${b.pad ?? 'm'}${b.bg ? ' pv-has-bg' : ''}`} style={b.bg ? { background: b.bg } : undefined}><Inner b={b} c={c} /></div>;
}

export default function PageRender({ profile, layout, url, qrSvg = '', preview = false, fill = false, children }: { profile: View; layout: Layout; url: string; qrSvg?: string; preview?: boolean; fill?: boolean; children?: React.ReactNode }) {
  const s = layout.style;
  const vars: Record<string, string> = { '--pv-font': FONT_STACKS[s.font] };
  if (s.bg) vars['--pv-bg'] = s.bg;
  if (s.text) vars['--pv-text'] = s.text;
  if (s.accent) vars['--pv-accent'] = s.accent;
  if (s.card) vars['--pv-card'] = s.card;
  const hrefs = new Map(profile.links.map((l) => [l.id, linkHref(l.kind, l.value) || '#']));
  const count = (id: string) => { try { navigator.sendBeacon('/api/link-hub/click/', new Blob([JSON.stringify({ slug: profile.slug, id })], { type: 'application/json' })); } catch { /* counting is optional */ } };
  const c: Ctx = { p: profile, url, qr: qrSvg, preview, count, hrefs };
  return (
    <div className={`pv pv-r-${s.radius} pv-bt-${s.button}${s.bg ? ' pv-custom-bg' : ''}${s.card ? ' pv-custom-card' : ''}${fill ? ' pv-fill' : ''}`} style={vars as React.CSSProperties}>
      <div className="pv-in">{layout.blocks.map((b) => <Wrap key={b.id} b={b} c={c} />)}{children}</div>
    </div>
  );
}
