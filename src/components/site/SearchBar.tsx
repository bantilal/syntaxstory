'use client';
import { useState } from 'react';
import Link from 'next/link';
import Icon from '../ui/Icon';
import { find } from '@/lib/find';
import { track } from '@/lib/track';

export type SearchItem = { name: string; path: string; type: string; text?: string };
export default function SearchBar({ items, initial = '' }: { items: SearchItem[]; initial?: string }) {
  const [text, setText] = useState(initial);
  const [focus, setFocus] = useState(false);
  const t = text.trim();
  // Forgiving match: "pfd to jpg" or "photo compress" still finds the right tool.
  const hits = t ? find(items, t, (i) => `${i.name} ${i.text ?? ''}`).slice(0, 7) : [];
  return (
    <form className="searchbar" role="search" action="/search/" onSubmit={() => track('search_tool', { search_term: t, results: hits.length })} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setFocus(false); }}>
      <Icon name="search" />
      <input name="q" value={text} onChange={(e) => setText(e.target.value)} onFocus={() => setFocus(true)} placeholder="Search tools: compress photo, EMI, QR code..." aria-label="Search tools and guides" autoComplete="off" />
      <button className="btn primary"><span>Search</span><Icon name="right" size={16} /></button>
      {focus && t && (
        <div className="suggest glass">
          {hits.map((h) => <Link key={h.path} href={h.path} onClick={() => track('search_tool', { search_term: t, picked: h.path })}><span>{h.name}</span><span className="small muted">{h.type}</span></Link>)}
          {!hits.length && <div className="hint">No match yet. Press Enter to search everything.</div>}
        </div>
      )}
    </form>
  );
}
