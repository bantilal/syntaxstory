// QR history: what each signed-in member made with the QR tools. Only details are kept (no pictures),
// so the member can see how many QR codes they made, open the link again, and delete entries.
import { q, one } from './db';
import { cleanDesign } from './link-hub-core';

/** Most entries kept per member. The oldest are removed past this. */
export const HISTORY_LIMIT = 300;
export type HistoryKind = 'qr' | 'poster';
export type HistoryEntry = { id: number; kind: HistoryKind; title: string; target: string; qr_type: string; template: string; layout: string; format: string; created_at: string };
export type NewEntry = Omit<HistoryEntry, 'id' | 'created_at'> & { design?: unknown };

const text = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

/** Checks what the browser sent. Returns null when it is not a valid entry. */
export function cleanEntry(i: unknown): NewEntry | null {
  if (!i || typeof i !== 'object') return null;
  const o = i as Record<string, unknown>;
  const kind: HistoryKind | null = o.kind === 'qr' || o.kind === 'poster' ? o.kind : null;
  if (!kind) return null;
  const entry: NewEntry = {
    kind, title: text(o.title, 120), target: text(o.target, 500), qr_type: text(o.qr_type, 20),
    template: text(o.template, 20), layout: text(o.layout, 20), format: text(o.format, 8),
  };
  if (kind === 'poster') entry.design = cleanDesign(o.design);
  return entry;
}

/** Saves one entry and trims the member's history to the limit. */
export async function addEntry(memberId: number, e: NewEntry) {
  const row = await one<{ id: number }>('insert into qr_history (member_id,kind,title,target,qr_type,template,layout,format,design) values ($1,$2,$3,$4,$5,$6,$7,$8,$9) returning id',
    [memberId, e.kind, e.title, e.target, e.qr_type, e.template, e.layout, e.format, JSON.stringify(e.design ?? {})]);
  await q('delete from qr_history where member_id=$1 and id not in (select id from qr_history where member_id=$1 order by created_at desc, id desc limit $2)', [memberId, HISTORY_LIMIT]);
  return row?.id ?? 0;
}

/** The member's entries, newest first, and how many there are in total. */
export async function listEntries(memberId: number) {
  const rows = await q<HistoryEntry>('select id,kind,title,target,qr_type,template,layout,format,created_at from qr_history where member_id=$1 order by created_at desc, id desc limit $2', [memberId, HISTORY_LIMIT]);
  return rows.map((r) => ({ ...r, id: Number(r.id), created_at: new Date(r.created_at).toISOString() }));
}

/** Deletes one entry of this member. Returns false when it is not theirs. */
export async function removeEntry(memberId: number, id: number) {
  const rows = await q('delete from qr_history where member_id=$1 and id=$2 returning id', [memberId, id]);
  return rows.length > 0;
}

/** Deletes the member's whole history. */
export const clearEntries = (memberId: number) => q('delete from qr_history where member_id=$1', [memberId]);
