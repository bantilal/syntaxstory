'use client';
import { useState } from 'react';
import Icon from '../ui/Icon';

type L = { id: string; kind: string; label: string; icon: string; href: string };
export default function ProfileActions({ slug, links, url, name, hasContact }: { slug: string; links: L[]; url: string; name: string; hasContact: boolean }) {
  const [copied, setCopied] = useState(false);
  const count = (id: string) => { try { navigator.sendBeacon('/api/link-hub/click/', new Blob([JSON.stringify({ slug, id })], { type: 'application/json' })); } catch { /* counting is optional */ } };
  async function share() {
    if (navigator.share) { try { await navigator.share({ title: name, url }); return; } catch { /* cancelled */ } }
    await navigator.clipboard?.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 1500);
  }
  return (
    <>
      <nav className="hub-links" aria-label="Links">
        {links.map((l) => (
          <a key={l.id} className="hub-link" href={l.href} target={l.href.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer nofollow" onClick={() => count(l.id)}>
            <span className="iconwell"><Icon name={l.icon} /></span><span className="grow">{l.label}</span><Icon name="right" size={16} />
          </a>
        ))}
      </nav>
      <div className="actions" style={{ justifyContent: 'center' }}>
        {hasContact && <a className="btn" href={`/u/${slug}/vcard/`}><Icon name="download" size={16} /> Save contact</a>}
        <button className="btn" onClick={share}><Icon name={copied ? 'check' : 'share'} size={16} /> {copied ? 'Link copied' : 'Share'}</button>
      </div>
    </>
  );
}
