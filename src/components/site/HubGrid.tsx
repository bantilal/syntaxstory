'use client';
import { useState } from 'react';
import Icon from '../ui/Icon';
import ToolCard from './ToolCard';
import type { Tool } from '@/collections/queries';

const GROUPS: Record<string, string[]> = {
  Loans: ['emi-calculator'], Savings: ['sip-calculator', 'fd-calculator', 'simple-interest'], Tax: ['gst-calculator', 'salary-breakup'],
  Currency: ['currency-converter', 'usd-to-inr', 'eur-to-inr', 'gbp-to-inr', 'aed-to-inr', 'sar-to-inr', 'aud-to-inr'],
  Convert: ['image-converter', 'jpg-to-png', 'png-to-jpg', 'webp-to-jpg', 'webp-to-png', 'jpg-to-webp', 'png-to-webp', 'pdf-to-jpg', 'pdf-to-png', 'image-to-pdf', 'jpg-to-pdf', 'png-to-pdf'],
  'Resize and shrink': ['resize-image', 'compress-image', 'photo-signature-resizer'], Combine: ['merge-pdf'],
  Messaging: ['whatsapp-qr-code-generator', 'sms-qr-code-generator', 'phone-qr-code-generator', 'email-qr-code-generator'], Payments: ['upi-qr-code-generator'],
  Share: ['qr-code-generator', 'link-hub', 'website-qr-code', 'social-media-qr-code-generator', 'vcard-qr-code-generator', 'wifi-qr-code-generator', 'text-qr-code-generator', 'location-qr-code-generator'],
};

export default function HubGrid({ tools, label, title, intro, icon = 'layers', tone = 'violet' }: { tools: Tool[]; label: string; title: string; intro: string; icon?: string; tone?: string }) {
  const [text, setText] = useState('');
  const [group, setGroup] = useState('All');
  const groups = Object.keys(GROUPS).filter((g) => tools.some((t) => GROUPS[g].includes(t.slug)));
  const shown = tools.filter((t) => (group === 'All' || GROUPS[group].includes(t.slug)) && `${t.name} ${t.short_promise}`.toLowerCase().includes(text.toLowerCase()));
  return (
    <>
      <div className="card tool-head hub-head2">
        <span className="iconwell" data-tone={tone}><Icon name={icon} size={30} /></span>
        <div><h1>{title}</h1><p>{intro}</p><div className="meta"><span className="badge ok">{tools.filter((t) => t.status === 'live').length} free tools</span><span className="badge teal">No sign-up</span></div></div>
        <label className="searchbar hub-search"><Icon name="search" /><input value={text} onChange={(e) => setText(e.target.value)} placeholder={`Search ${label} tools`} aria-label={`Search ${label} tools`} /></label>
      </div>
      {groups.length > 0 && <div className="chips" style={{ margin: '20px 0' }}>{['All', ...groups].map((g) => <button key={g} className="chip" aria-pressed={g === group} onClick={() => setGroup(g)}>{g}</button>)}</div>}
      <div className="tool-grid">{shown.map((t) => <ToolCard key={t.id} tool={t} heading="h2" />)}</div>
      {!shown.length && <p className="empty">No tool matches your search.</p>}
    </>
  );
}
