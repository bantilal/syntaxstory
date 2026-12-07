'use client';
import { useEffect } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';

/** Forms with data-own-busy show their own waiting state and are skipped here.
 * Shows at once that a click is being handled: a bar at the top and a dimmed form, until the page answers. */
export default function Pending() {
  const path = usePathname(), params = useSearchParams();
  useEffect(() => {
    const done = () => {
      document.documentElement.classList.remove('admin-busy');
      document.querySelectorAll('form.is-busy').forEach((f) => f.classList.remove('is-busy'));
    };
    done();
    let timer: ReturnType<typeof setTimeout> | undefined;
    const start = (form?: HTMLFormElement) => {
      // Wait a tick so the browser and React read the form before it is dimmed.
      setTimeout(() => { document.documentElement.classList.add('admin-busy'); form?.classList.add('is-busy'); }, 0);
      clearTimeout(timer);
      timer = setTimeout(done, 15000);
    };
    // Capture phase: React form actions call preventDefault later, in their own listener.
    const onSubmit = (e: SubmitEvent) => { if (e.target instanceof HTMLFormElement && !e.target.hasAttribute('data-own-busy')) start(e.target); };
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest?.('a');
      if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank' || a.hasAttribute('download')) return;
      const url = new URL(a.href, location.href);
      if (url.origin === location.origin && url.pathname.startsWith('/admin') && url.href !== location.href) start();
    };
    document.addEventListener('submit', onSubmit, true);
    document.addEventListener('click', onClick);
    return () => { document.removeEventListener('submit', onSubmit, true); document.removeEventListener('click', onClick); clearTimeout(timer); };
  }, [path, params]);
  return <div className="admin-progress" aria-hidden="true" />;
}
