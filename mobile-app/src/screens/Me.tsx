import Icon from '@/components/ui/Icon';
import { SITE, tool } from '../data';
import { openOutside } from '../native';
import { useStored, write, type Theme } from '../store';
import { Logo, ToolRow, TopBar } from '../ui';

const LINKS: [string, string, string][] = [
  ['qr', 'My link page', '/account/'], ['shield', 'Privacy policy', '/privacy-policy/'], ['file', 'Terms of use', '/terms/'], ['users', 'Contact us', '/contact/'],
];

export default function Me() {
  const [theme, setTheme] = useStored<Theme>('theme', 'system');
  const [favs] = useStored<string[]>('favourites', []);
  const list = favs.map(tool).filter((t) => !!t);
  return (
    <>
      <TopBar title="Me" />
      <section className="m-about"><Logo size={56} /><div><b>QuickToolBox</b><small>by NumSkillz · version 1.0</small></div></section>
      <div className="m-head"><h2>Favourite tools</h2></div>
      {list.length ? <div className="m-list">{list.map((t) => t && <ToolRow key={t.slug} t={t} />)}</div> : <p className="m-empty">Tap the star on any tool to keep it here.</p>}
      <div className="m-head"><h2>Appearance</h2></div>
      <div className="m-chips">{(['system', 'light', 'dark'] as Theme[]).map((t) => <button type="button" key={t} aria-pressed={theme === t} onClick={() => setTheme(t)}>{t === 'system' ? 'Same as phone' : t[0].toUpperCase() + t.slice(1)}</button>)}</div>
      <div className="m-note"><Icon name="shield" /><span><b>Your files stay on your phone.</b><small>Photo and PDF tools work here. Nothing is uploaded.</small></span></div>
      <div className="m-list">
        <button type="button" className="m-row" onClick={() => openOutside('https://numskillz.in')}><span className="m-well t-orange"><Icon name="book" /></span><span className="m-grow"><b>Learn with NumSkillz</b><small>Maths and aptitude practice</small></span><Icon name="right" /></button>
        {LINKS.map(([icon, label, path]) => (
          <button type="button" key={path} className="m-row" onClick={() => openOutside(SITE + path)}><span className="m-well t-violet"><Icon name={icon} /></span><span className="m-grow"><b>{label}</b></span><Icon name="right" /></button>
        ))}
        <button type="button" className="m-row" onClick={() => { write('recent', []); write('files', []); }}><span className="m-well t-pink"><Icon name="trash" /></span><span className="m-grow"><b>Clear history on this phone</b><small>Recently used tools and saved file names</small></span></button>
      </div>
    </>
  );
}
