'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import Icon from '../ui/Icon';
import { track } from '@/lib/track';

// Tools this visitor opened before, kept only in their own browser (no account, nothing sent).
export type Recent = { name: string; path: string; icon: string; tone: string };
const KEY = 'qtb-recent';
const read = (): Recent[] => { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch { return []; } };

/** Put on a tool page: remembers the visit. */
export function ToolVisit(tool: Recent) {
  useEffect(() => {
    track('tool_open', { tool_name: tool.name, tool_path: tool.path });
    try { localStorage.setItem(KEY, JSON.stringify([tool, ...read().filter((r) => r.path !== tool.path)].slice(0, 8))); } catch { /* private mode */ }
  }, [tool.path]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}

/** Home page row of recently used tools; hidden for first-time visitors. */
export default function RecentTools() {
  const [list, setList] = useState<Recent[]>([]);
  useEffect(() => setList(read()), []);
  if (!list.length) return null;
  return (
    <section className="section" aria-labelledby="recent-h">
      <div className="sec-title"><div><span className="kicker">Welcome back</span><h2 id="recent-h">Continue where you left off</h2></div>
        <button type="button" className="btn sm" onClick={() => { localStorage.removeItem(KEY); setList([]); }}>Clear</button></div>
      <div className="recent">{list.map((r) => <Link key={r.path} href={r.path}><span className="iconwell" data-tone={r.tone}><Icon name={r.icon} size={16} /></span>{r.name}</Link>)}</div>
    </section>
  );
}
