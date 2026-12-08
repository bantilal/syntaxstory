'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Icon from '../ui/Icon';

type Group = { title: string; items: [string, string, string][] };
export default function Sidebar({ siteName, groups }: { siteName: string; groups: Group[] }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [path]);
  return (
    <div>
      <div className="actions" style={{ justifyContent: 'space-between', marginBottom: 12 }}>
        <Link href="/admin/dashboard/" className="brand"><span className="logo-mark"><Icon name="layers" size={20} /></span>{siteName} <span className="badge violet">Admin</span></Link>
        <button className="btn iconbtn sidebar-toggle" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}><Icon name={open ? 'x' : 'menu'} /></button>
      </div>
      <nav className={`sidebar ${open ? 'open' : ''}`} aria-label="Admin">
        {groups.map((g) => (
          <div key={g.title || 'top'}>
            {g.title && <h4>{g.title}</h4>}
            {g.items.map(([name, href, icon]) => <Link key={href} href={href} aria-current={path.startsWith(href) ? 'page' : undefined}><Icon name={icon} />{name}</Link>)}
          </div>
        ))}
      </nav>
    </div>
  );
}
