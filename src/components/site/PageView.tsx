'use client';
// Counts one page view per page opened. Only the path is sent, nothing that identifies the visitor.
// Also reports tool actions to Google Analytics after consent (see src/lib/track.ts).
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { clickEvent, track } from '@/lib/track';

export default function PageView() {
  const path = usePathname();
  useEffect(() => {
    try { navigator.sendBeacon('/api/view/', path); } catch { /* counting is optional */ }
    if (/^\/blog\/[^/]+\/$/.test(path)) track('guide_read', { page_path: path });
  }, [path]);
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const el = (e.target as Element | null)?.closest('button, a[download], a.btn');
      if (!el) return;
      const inTool = !!el.closest('.tool-main');
      const event = clickEvent((el.textContent || el.getAttribute('aria-label') || '').trim(), inTool);
      if (event) track(event, { tool_path: location.pathname, action: (el.textContent || '').trim().slice(0, 40) });
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, []);
  return null;
}
