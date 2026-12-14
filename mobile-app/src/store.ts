// Small saved settings on the phone (localStorage).
import { useEffect, useState } from 'react';

const EVENT = 'qtb-store';
function read<T>(key: string, fallback: T): T {
  try { const v = localStorage.getItem(`qtb-app-${key}`); return v === null ? fallback : (JSON.parse(v) as T); } catch { return fallback; }
}
export function write(key: string, value: unknown) {
  try { localStorage.setItem(`qtb-app-${key}`, JSON.stringify(value)); } catch { /* storage blocked or full */ }
  window.dispatchEvent(new Event(EVENT));
}
export function useStored<T>(key: string, fallback: T): [T, (v: T) => void] {
  const [value, setValue] = useState<T>(() => read(key, fallback));
  useEffect(() => {
    const again = () => setValue(read(key, fallback));
    window.addEventListener(EVENT, again);
    return () => window.removeEventListener(EVENT, again);
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  return [value, (v: T) => write(key, v)];
}

export type SavedFile = { name: string; size: number; at: number };
export const addFile = (f: SavedFile) => write('files', [f, ...read<SavedFile[]>('files', [])].slice(0, 6));
export const addRecent = (slug: string) => write('recent', [slug, ...read<string[]>('recent', []).filter((s) => s !== slug)].slice(0, 6));

export type Theme = 'system' | 'light' | 'dark';
export function applyTheme(theme: Theme) {
  const dark = theme === 'dark' || (theme === 'system' && matchMedia('(prefers-color-scheme: dark)').matches);
  if (dark) document.documentElement.setAttribute('data-theme', 'dark'); else document.documentElement.removeAttribute('data-theme');
}
