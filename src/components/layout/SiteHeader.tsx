'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Icon from '../ui/Icon';

type Item = { name: string; path: string; icon: string };
export default function SiteHeader({ siteName, items }: { siteName: string; items: Item[] }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, []);
  const brand = <Link href="/" className="brand"><span className="iconwell"><Icon name="layers" /></span>{siteName}</Link>;
  return (
    <header className="container header">
      {brand}
      <nav className="nav" aria-label="Main">{items.map((i) => <Link key={i.path} href={i.path} aria-current={path.startsWith(i.path) ? 'page' : undefined}>{i.name}</Link>)}</nav>
      <div className="header-actions">
        <Link href="/search/" className="btn iconbtn" aria-label="Search"><Icon name="search" /></Link>
        <Link href="/search/" className="btn primary all-tools">All tools</Link>
        <button className="btn iconbtn menu-btn" aria-label="Open menu" aria-expanded={open} onClick={() => setOpen(true)}><Icon name="menu" /></button>
      </div>
      {open && (
        <div className="drawer" onClick={(e) => e.target === e.currentTarget && setOpen(false)}>
          <div className="glass rise" role="dialog" aria-label="Menu">
            <div className="actions" style={{ justifyContent: 'space-between' }}>{brand}<button autoFocus className="btn iconbtn" aria-label="Close menu" onClick={() => setOpen(false)}><Icon name="x" /></button></div>
            <form action="/search/"><input className="input" name="q" placeholder="Search" aria-label="Search" /></form>
            {items.map((i) => <Link key={i.path} href={i.path} className="row" onClick={() => setOpen(false)}><Icon name={i.icon} /><span className="grow">{i.name}</span><Icon name="right" /></Link>)}
            <div className="small muted" style={{ textAlign: 'center' }}><Link href="/about/">About</Link> · <Link href="/contact/">Contact</Link> · <Link href="/privacy-policy/">Privacy</Link> · <Link href="/terms/">Terms</Link></div>
          </div>
        </div>
      )}
    </header>
  );
}
