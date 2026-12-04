import Breadcrumbs from '../ui/Breadcrumbs';
import { markdown, headings } from '@/lib/markdown';
import { date } from '@/lib/format';

export default function PolicyPage({ title, path, body, updated, children }: { title: string; path: string; body: string; updated: string; children?: React.ReactNode }) {
  return (
    <main id="main" className="container">
      <Breadcrumbs items={[{ name: 'Home', path: '/' }, { name: title, path }]} />
      <h1>{title}</h1>
      <p className="muted small">Last updated {date(updated)}</p>
      <div className="policy section">
        <nav className="glass" style={{ padding: 16 }} aria-label="Contents">
          <div className="label">CONTENTS</div>
          {headings(body).map((h) => <div key={h.id}><a href={`#${h.id}`} style={{ color: 'var(--text)' }}>{h.text}</a></div>)}
        </nav>
        <div><div className="prose" dangerouslySetInnerHTML={{ __html: markdown(body) }} />{children}</div>
      </div>
    </main>
  );
}
