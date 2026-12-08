'use client';
// "Your QR history": every QR code and poster this person made, with delete for one or all.
// Details only (what it opens, size, template); pictures are never stored.
import { useCallback, useEffect, useState } from 'react';
import Icon from '@/components/ui/Icon';
import { TEMPLATES } from '@/lib/link-hub-core';
import type { HistoryEntry } from '@/lib/qr-history';
import { deleteHistory, HISTORY_EVENT, loadHistory, type Where } from '@/tools/qr-design/history';

const when = (iso: string) => new Date(iso).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;
const isLink = (s: string) => /^https?:\/\//i.test(s);

export default function QrHistory({ title = 'Your QR history' }: { title?: string }) {
  const [items, setItems] = useState<HistoryEntry[] | null>(null), [where, setWhere] = useState<Where>('browser');
  const [error, setError] = useState(''), [confirmAll, setConfirmAll] = useState(false), [showAll, setShowAll] = useState(false);
  const load = useCallback(async () => {
    try { const r = await loadHistory(); setItems(r.items); setWhere(r.where); setError(''); }
    catch { setError('Could not load your history.'); setItems([]); }
  }, []);
  useEffect(() => {
    load();
    window.addEventListener(HISTORY_EVENT, load);
    return () => window.removeEventListener(HISTORY_EVENT, load);
  }, [load]);

  async function remove(id: number | 'all') {
    setError('');
    try { await deleteHistory(where, id); setConfirmAll(false); } catch (e) { setError((e as Error).message); }
  }

  if (items === null) return <section className="card section qr-history" aria-busy="true"><h2>{title}</h2><div className="skeleton"><i style={{ height: 64 }} /></div></section>;
  const posters = items.filter((x) => x.kind === 'poster').length, list = showAll ? items : items.slice(0, 8);
  return (
    <section className="card section qr-history" aria-labelledby="qrh-title">
      <div className="qrh-head">
        <div>
          <h2 id="qrh-title">{title}</h2>
          <p className="small muted">
            <b className="nums">{items.length}</b> made{items.length ? ` · ${plural(items.length - posters, 'QR code')}, ${plural(posters, 'poster')}` : ''}.{' '}
            {where === 'account' ? 'Saved in your account.' : 'Saved in this browser only. Sign in to keep it in your account.'} Pictures are never saved.
          </p>
        </div>
        {items.length > 0 && (confirmAll
          ? <span className="actions"><button type="button" className="btn sm danger" onClick={() => remove('all')}>Yes, delete all</button><button type="button" className="btn sm" onClick={() => setConfirmAll(false)}>Cancel</button></span>
          : <button type="button" className="btn sm" onClick={() => setConfirmAll(true)}><Icon name="trash" size={14} /> Delete all</button>)}
      </div>
      {error && <p className="error" role="alert">{error}</p>}
      {items.length === 0 ? (
        <p className="well empty small">No QR codes yet. Every QR code and poster you download shows up here.</p>
      ) : (
        <ul className="qrh-list">
          {list.map((x) => (
            <li key={x.id}>
              <span className="iconwell" data-tone={x.kind === 'poster' ? 'pink' : 'violet'}><Icon name={x.kind === 'poster' ? 'image' : 'qr'} size={16} /></span>
              <span className="qrh-main">
                <b>{x.title || (x.kind === 'poster' ? 'QR poster' : 'QR code')}</b>
                {x.target && (isLink(x.target) ? <a className="small" href={x.target} target="_blank" rel="noopener nofollow">{x.target.replace(/^https?:\/\//, '')}</a> : <span className="small muted">{x.target}</span>)}
                <small className="muted">{when(x.created_at)} · {x.kind === 'poster' ? `${TEMPLATES[x.template]?.label ?? 'Poster'} · ` : ''}{x.format.toUpperCase()}</small>
              </span>
              <button type="button" className="btn sm icon" aria-label={`Delete ${x.title || 'this entry'} from history`} onClick={() => remove(x.id)}><Icon name="trash" size={14} /></button>
            </li>
          ))}
        </ul>
      )}
      {items.length > 8 && <button type="button" className="btn sm" onClick={() => setShowAll((v) => !v)}>{showAll ? 'Show less' : `Show all ${items.length}`}</button>}
    </section>
  );
}
