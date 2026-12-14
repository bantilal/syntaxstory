import Icon from '@/components/ui/Icon';
import { TONES, type Post, type Tool } from './data';

export const go = (path: string) => { location.hash = path; };

/** The "Snap Q" logo: four tool tiles make a Q; the amber tile is its tail. */
export function Logo({ size = 44 }: { size?: number }) {
  return (
    <span className="m-logo" style={{ width: size, height: size }} aria-hidden="true">
      <svg viewBox="30 30 51 51">
        <path fill="#fff" d="M48 33A4 4 0 0 1 52 37V48A4 4 0 0 1 48 52H37A4 4 0 0 1 33 48A15 15 0 0 1 48 33Z" />
        <path fill="#fff" d="M60 33A15 15 0 0 1 75 48A4 4 0 0 1 71 52H60A4 4 0 0 1 56 48V37A4 4 0 0 1 60 33Z" />
        <path fill="#fff" d="M37 56H48A4 4 0 0 1 52 60V71A4 4 0 0 1 48 75A15 15 0 0 1 33 60A4 4 0 0 1 37 56Z" />
        <path fill="#fbbf24" d="M68 59H73A5 5 0 0 1 78 64V71A7 7 0 0 1 71 78H64A5 5 0 0 1 59 73V68A9 9 0 0 1 68 59Z" />
      </svg>
    </span>
  );
}

export function TopBar({ title, sub, back, action }: { title: string; sub?: string; back?: boolean; action?: React.ReactNode }) {
  return (
    <header className="m-bar">
      {back && <button type="button" className="m-round" aria-label="Back" onClick={() => (history.length > 1 ? history.back() : go('/home'))}><Icon name="left" /></button>}
      <div className="m-bar-title"><h1>{title}</h1>{sub && <p>{sub}</p>}</div>
      {action}
    </header>
  );
}

const NAV = [['home', 'Home', 'home'], ['tools', 'Tools', 'grid'], ['create', 'Create', 'qr'], ['blogs', 'Blogs', 'book'], ['me', 'Me', 'users']];
export function BottomNav({ active }: { active: string }) {
  return (
    <nav className="m-nav" aria-label="Main">
      {NAV.map(([id, label, icon]) => (
        <a key={id} href={`#/${id}`} aria-current={active === id ? 'page' : undefined}><span><Icon name={icon} /></span>{label}</a>
      ))}
    </nav>
  );
}

export const ToolIcon = ({ t }: { t: Tool }) => <span className={`m-well t-${TONES[t.cat] ?? 'violet'}`}><Icon name={t.icon} /></span>;

export const ToolTile = ({ t }: { t: Tool }) => (
  <a className="m-tile" href={`#/tool/${t.slug}`}><ToolIcon t={t} /><span>{t.name}</span></a>
);

export const ToolRow = ({ t }: { t: Tool }) => (
  <a className="m-row" href={`#/tool/${t.slug}`}><ToolIcon t={t} /><span className="m-grow"><b>{t.name}</b><small>{t.promise}</small></span><Icon name="right" /></a>
);

export const PostRow = ({ p }: { p: Post }) => (
  <a className="m-row" href={`#/blog/${p.slug}`}><span className="m-well t-violet"><Icon name="book" /></span><span className="m-grow"><b>{p.title}</b><small>{p.category}</small></span><Icon name="right" /></a>
);
