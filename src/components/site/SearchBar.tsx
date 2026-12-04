'use client';
import { useState } from 'react';
import Link from 'next/link';
import Icon from '../ui/Icon';

export type SearchItem = { name: string; path: string; type: string };
export default function SearchBar({ items, initial = '' }: { items: SearchItem[]; initial?: string }) {
  const [text, setText] = useState(initial);
  const [focus, setFocus] = useState(false);
  const t = text.trim().toLowerCase();
  const hits = t ? items.filter((i) => i.name.toLowerCase().includes(t)).slice(0, 6) : [];
  return (
    <form className="searchbar" role="search" action="/search/" onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setFocus(false); }}>
      <Icon name="search" />
      <input name="q" value={text} onChange={(e) => setText(e.target.value)} onFocus={() => setFocus(true)} placeholder="Search a tool, for example EMI or resize image" aria-label="Search tools and guides" autoComplete="off" />
      <button className="btn primary">Search</button>
      {focus && hits.length > 0 && (
        <div className="suggest glass">{hits.map((h) => <Link key={h.path} href={h.path}><span>{h.name}</span><span className="small muted">{h.type}</span></Link>)}</div>
      )}
    </form>
  );
}
