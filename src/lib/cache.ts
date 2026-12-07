// Small in-memory cache for read-only queries. Pages stay fast because they do not hit the
// remote database on every click. Admin saves call bust(), so edits show at once.
const g = globalThis as unknown as { __memo?: Map<string, { at: number; value: Promise<unknown> }> };
const store = (g.__memo ??= new Map());
const TTL_MS = 60_000;

export function memo<T>(key: string, load: () => Promise<T>, ttl = TTL_MS): Promise<T> {
  const hit = store.get(key);
  if (hit && Date.now() - hit.at < ttl) return hit.value as Promise<T>;
  const value = load().catch((e) => { store.delete(key); throw e; });
  store.set(key, { at: Date.now(), value });
  return value;
}
export const bust = () => store.clear();
/** Drop the cached entries whose key starts with prefix. */
export const forget = (prefix: string) => { for (const k of store.keys()) if (k.startsWith(prefix)) store.delete(k); };
