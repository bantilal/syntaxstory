import { useState } from 'react';
import Icon from '@/components/ui/Icon';
import { CATEGORIES, TOOLS } from '../data';
import { ToolRow, TopBar } from '../ui';

export default function Tools({ params }: { params: URLSearchParams }) {
  const [text, setText] = useState('');
  const cat = params.get('c') ?? '';
  const words = text.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const list = TOOLS.filter((t) => (!cat || t.cat === cat) && words.every((w) => `${t.name} ${t.promise}`.toLowerCase().includes(w)));
  // Changing the filter replaces the address, so Back leaves the screen instead of stepping through filters.
  const choose = (c: string) => location.replace(c ? `#/tools?c=${c}` : '#/tools');
  return (
    <>
      <TopBar title="All tools" sub={`${TOOLS.length} tools, free`} />
      <label className="m-search"><Icon name="search" /><input aria-label="Search tools" placeholder="Search tools" value={text} autoFocus={params.has('q')} onChange={(e) => setText(e.target.value)} /></label>
      <div className="m-chips">
        {[{ slug: '', name: 'All' }, ...CATEGORIES].map((c) => <button type="button" key={c.slug} aria-pressed={cat === c.slug} onClick={() => choose(c.slug)}>{c.name}</button>)}
      </div>
      <div className="m-list">{list.map((t) => <ToolRow key={`${t.cat}/${t.slug}`} t={t} />)}</div>
      {!list.length && <p className="m-empty">No tool matches "{text}". Try another word.</p>}
    </>
  );
}
