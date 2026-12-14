'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Icon from '../ui/Icon';

export type MenuGroup = { name: string; path: string; icon: string; tone: string; tools: { name: string; path: string }[] };
type Item = { name: string; path: string; icon: string };

/** Logo used in the header, menu and footer: gradient tile plus the two-line name. */
export function Brand({ siteName }: { siteName: string }) {
  return <Link href="/" className="brand" aria-label={`${siteName} by NumSkillz, home`}><span className="logo-mark"><Icon name="layers" size={20} /></span><span className="brand-text">{siteName}<small>by NumSkillz</small></span></Link>;
}

export default function SiteHeader({ siteName, groups, items }: { siteName: string; groups: MenuGroup[]; items: Item[] }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLDetailsElement>(null);
  useEffect(() => { setOpen(false); if (menu.current) menu.current.open = false; }, [path]);
  useEffect(() => {
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); if (menu.current) menu.current.open = false; } };
    const away = (e: MouseEvent) => { if (menu.current?.open && !menu.current.contains(e.target as Node)) menu.current.open = false; };
    window.addEventListener('keydown', esc); document.addEventListener('click', away);
    return () => { window.removeEventListener('keydown', esc); document.removeEventListener('click', away); };
  }, []);
  const [dark, setDark] = useState(false);
  useEffect(() => setDark(document.documentElement.getAttribute('data-theme') === 'dark'), []);
  const toggle = () => {
    const next = !dark; setDark(next);
    if (next) document.documentElement.setAttribute('data-theme', 'dark'); else document.documentElement.removeAttribute('data-theme');
    try { localStorage.setItem('qtb-theme', next ? 'dark' : 'light'); } catch { /* private mode */ }
  };
  const onTools = groups.some((g) => path.startsWith(g.path));
  // The drawer sits next to the header, not inside it: the header's blur would trap a fixed panel inside its 68px.
  return (
    <>
    <header className="site-header">
      <div className="container header">
        <Brand siteName={siteName} />
        <nav className="nav" aria-label="Main">
          <details className="nav-menu" ref={menu}>
            <summary aria-current={onTools ? 'page' : undefined}>Tools <Icon name="down" size={14} /></summary>
            <div className="mega glass rise">
              {groups.map((g) => (
                <div key={g.path} className="mega-col">
                  <Link href={g.path} className="mega-head"><span className="iconwell" data-tone={g.tone}><Icon name={g.icon} size={18} /></span>{g.name}</Link>
                  {g.tools.slice(0, 4).map((t) => <Link key={t.path} href={t.path}>{t.name}</Link>)}
                </div>
              ))}
              <div className="mega-foot"><span className="muted">Free, no sign-up. Files stay on your device.</span><span className="mega-actions"><Link href="/blog/" className="btn sm"><Icon name="book" size={14} /> Read blogs</Link><Link href="/search/" className="btn sm primary">See all tools <Icon name="right" size={14} /></Link></span></div>
            </div>
          </details>
          {items.map((i) => <Link key={i.path} href={i.path} aria-current={path.startsWith(i.path) ? 'page' : undefined}><span className="nav-ico"><Icon name={i.icon} size={16} /></span>{i.name}</Link>)}
        </nav>
        <div className="header-actions">
          <Link href="/search/" className="btn iconbtn" aria-label="Search tools"><Icon name="search" /></Link>
          <button type="button" className="btn iconbtn" aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'} aria-pressed={dark} onClick={toggle}><Icon name={dark ? 'sun' : 'moon'} /></button>
          <Link href="/account/" className="btn primary all-tools"><Icon name="users" size={16} /> My account</Link>
          <button className="btn iconbtn menu-btn" aria-label="Open menu" aria-expanded={open} onClick={() => setOpen(true)}><Icon name="menu" /></button>
        </div>
      </div>
    </header>
      {open && (
        <div className="drawer" onClick={(e) => e.target === e.currentTarget && setOpen(false)}>
          <div className="glass rise" role="dialog" aria-label="Menu">
            <div className="actions" style={{ justifyContent: 'space-between' }}><Brand siteName={siteName} /><button autoFocus className="btn iconbtn" aria-label="Close menu" onClick={() => setOpen(false)}><Icon name="x" /></button></div>
            <form action="/search/"><input className="input" name="q" placeholder="Search a tool" aria-label="Search" /></form>
            {groups.map((g) => <Link key={g.path} href={g.path} className="row" onClick={() => setOpen(false)}><span className="iconwell" data-tone={g.tone}><Icon name={g.icon} size={18} /></span><span className="grow">{g.name}<small>{g.tools.length} {g.tools.length === 1 ? 'tool' : 'tools'}</small></span><Icon name="right" /></Link>)}
            {items.map((i) => <Link key={i.path} href={i.path} className="row" onClick={() => setOpen(false)}><span className="iconwell"><Icon name={i.icon} size={18} /></span><span className="grow">{i.name}</span><Icon name="right" /></Link>)}
            <Link href="/account/" className="btn primary block"><Icon name="users" size={16} /> My account</Link>
            <div className="small muted" style={{ textAlign: 'center' }}><Link href="/about/">About</Link> · <Link href="/contact/">Contact</Link> · <Link href="/privacy-policy/">Privacy</Link> · <Link href="/terms/">Terms</Link></div>
          </div>
        </div>
      )}
    </>
  );
}
