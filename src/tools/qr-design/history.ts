// Saves and reads QR history from the browser. Signed-in members: saved in their account.
// Visitors without an account: saved only in this browser (localStorage). Pictures are never saved.
import type { HistoryEntry, NewEntry } from '@/lib/qr-history';

const LOCAL_KEY = 'qtb-qr-history';
const LOCAL_LIMIT = 100;
export const HISTORY_EVENT = 'qr-history';
export type Where = 'account' | 'browser';

function readLocal(): HistoryEntry[] {
  try { const v = JSON.parse(localStorage.getItem(LOCAL_KEY) || '[]'); return Array.isArray(v) ? v : []; } catch { return []; }
}
function writeLocal(items: HistoryEntry[]) {
  try { localStorage.setItem(LOCAL_KEY, JSON.stringify(items.slice(0, LOCAL_LIMIT))); } catch { /* storage full or blocked */ }
}
const changed = () => window.dispatchEvent(new Event(HISTORY_EVENT));

/** Adds one entry: to the account when signed in, otherwise to this browser. Never throws. */
export async function saveHistory(entry: NewEntry): Promise<Where> {
  try {
    const r = await fetch('/api/member/qr-history/', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(entry) });
    if (r.ok) { changed(); return 'account'; }
  } catch { /* offline: keep it in the browser */ }
  const { design: _design, ...small } = entry; // eslint-disable-line @typescript-eslint/no-unused-vars
  writeLocal([{ ...small, id: Date.now(), created_at: new Date().toISOString() }, ...readLocal()]);
  changed();
  return 'browser';
}

/** The list to show, and where it lives. */
export async function loadHistory(): Promise<{ items: HistoryEntry[]; where: Where }> {
  try {
    const r = await fetch('/api/member/qr-history/', { cache: 'no-store' });
    if (r.ok) return { items: (await r.json()).items, where: 'account' };
  } catch { /* fall back to the browser copy */ }
  return { items: readLocal(), where: 'browser' };
}

/** Deletes one entry, or all of them when id is 'all'. */
export async function deleteHistory(where: Where, id: number | 'all') {
  if (where === 'browser') {
    writeLocal(id === 'all' ? [] : readLocal().filter((x) => x.id !== id));
  } else {
    const r = await fetch('/api/member/qr-history/', { method: 'DELETE', headers: { 'content-type': 'application/json' }, body: JSON.stringify(id === 'all' ? { all: true } : { id }) });
    if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error || 'Could not delete. Try again.');
  }
  changed();
}
