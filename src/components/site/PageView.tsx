'use client';
// Counts one page view per page opened. Only the path is sent, nothing that identifies the visitor.
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

export default function PageView() {
  const path = usePathname();
  useEffect(() => {
    try { navigator.sendBeacon('/api/view/', path); } catch { /* counting is optional */ }
  }, [path]);
  return null;
}
