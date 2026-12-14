import Icon from '@/components/ui/Icon';
import { kb } from '@/lib/format';
import { POPULAR, TOOLS, tool } from '../data';
import { useStored, type SavedFile } from '../store';
import { go, Logo, ToolRow, ToolTile } from '../ui';

const greeting = () => { const h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'; };

export default function Home() {
  const [recent] = useStored<string[]>('recent', []);
  const [files] = useStored<SavedFile[]>('files', []);
  const used = recent.map(tool).filter((t) => !!t).slice(0, 3);
  return (
    <>
      <header className="m-hello">
        <Logo />
        <div><p>{greeting()}</p><h1>What do you need?</h1></div>
      </header>
      <button type="button" className="m-search" onClick={() => go('/tools?q=1')}><Icon name="search" /> Search {TOOLS.length} tools</button>
      <a className="m-hero" href="#/create">
        <span><b>Make a QR code</b><small>Link, WhatsApp, Wi-Fi, location and more</small></span>
        <span className="m-hero-qr"><Icon name="qr" size={30} /></span>
      </a>
      <div className="m-head"><h2>Popular tools</h2><a href="#/tools">See all</a></div>
      <div className="m-grid">{POPULAR.map(tool).map((t) => t && <ToolTile key={t.slug} t={t} />)}</div>
      {used.length > 0 && (<><div className="m-head"><h2>Used recently</h2></div><div className="m-list">{used.map((t) => t && <ToolRow key={t.slug} t={t} />)}</div></>)}
      {files.length > 0 && (
        <>
          <div className="m-head"><h2>Saved files</h2></div>
          <div className="m-list">{files.slice(0, 3).map((f) => (
            <div key={f.at} className="m-row"><span className="m-well t-blue"><Icon name="file" /></span><span className="m-grow"><b>{f.name}</b><small>{kb(f.size)}</small></span></div>
          ))}</div>
        </>
      )}
    </>
  );
}
