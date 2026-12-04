'use client';
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

// Anonymous counter: only the path and the day are stored.
export default function PageView() {
  const path = usePathname();
  useEffect(() => { navigator.sendBeacon?.('/api/view/', path); }, [path]);
  return null;
}
