'use client';
// A thin moving list of tools and adverts at the bottom of the screen. It holds only our own links,
// never AdSense code (Google does not allow its ads in moving or floating boxes), and it steps aside
// while a Google ad is on screen so it never covers one. The visitor can close it for this visit.
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Icon from '../ui/Icon';

type Item = { label: string; href: string; ad?: boolean };

export default function FloatingStrip({ items }: { items: Item[] }) {
  const [closed, setClosed] = useState(true), [overAd, setOverAd] = useState(false);
  const path = usePathname();

  useEffect(() => {
    try { setClosed(sessionStorage.getItem('qtb-strip') === 'off'); } catch { setClosed(false); }
  }, []);

  useEffect(() => {
    if (closed) return;
    const check = () => setOverAd([...document.querySelectorAll('aside.ad')].some((a) => {
      const r = a.getBoundingClientRect();
      return r.height > 0 && r.bottom > innerHeight - 56 && r.top < innerHeight;
    }));
    check();
    addEventListener('scroll', check, { passive: true }); addEventListener('resize', check);
    const timer = setInterval(check, 2000); // ads arrive a while after the page
    return () => { removeEventListener('scroll', check); removeEventListener('resize', check); clearInterval(timer); };
  }, [closed, path]);

  if (closed || !items.length) return null;
  const list = (copy: boolean) => items.map((x) => {
    const inner = <>{x.ad && <small>{x.href.includes('numskillz.in') ? 'NumSkillz' : 'Ad'}</small>}{x.label}</>;
    const key = `${copy}${x.href}${x.label}`, props = { className: x.ad ? 'strip-item is-ad' : 'strip-item', tabIndex: copy ? -1 : undefined };
    return x.href.startsWith('/') ? <Link key={key} {...props} href={x.href}>{inner}</Link> : <a key={key} {...props} href={x.href} target="_blank" rel="noopener sponsored">{inner}</a>;
  });
  return (
    <>
      <div className="strip-space" aria-hidden="true" />
      <nav className={`strip${overAd ? ' is-away' : ''}`} aria-label="More tools and offers">
        <div className="strip-window">
          <div className="strip-track">
            {list(false)}
            <span className="strip-copy" aria-hidden="true">{list(true)}</span>
          </div>
        </div>
        <button type="button" className="strip-close" aria-label="Close this bar" onClick={() => { setClosed(true); try { sessionStorage.setItem('qtb-strip', 'off'); } catch { /* storage blocked */ } }}><Icon name="x" size={14} /></button>
      </nav>
    </>
  );
}
