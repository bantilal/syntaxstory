import Link from 'next/link';
import Icon from '@/components/ui/Icon';
import Badge from '@/components/ui/Badge';
import JsonLd from '@/components/ui/JsonLd';
import FAQ from '@/components/site/FAQ';
import ToolCard from '@/components/site/ToolCard';
import GuideCard from '@/components/site/GuideCard';
import AdSlot from '@/components/site/AdSlot';
import SearchBar from '@/components/site/SearchBar';
import TutorialVideo from '@/components/site/TutorialVideo';
import { getCategories, getFaqs, getPosts, getTools, toolPath } from '@/collections/queries';
import { getSettings } from '@/lib/settings';
import { pageMeta } from '@/lib/seo';
import { siteSchema } from '@/lib/schema';

export async function generateMetadata() {
  const s = await getSettings();
  return pageMeta({ title: `${s.site_name} by NumSkillz - Free Online QR Code, PDF, Image Tools and Calculators`, description: 'QuickToolBox by NumSkillz: free QR code generator, link page, PDF to JPG, image to PDF, currency converter and calculators. No sign-up, files stay on your device.', path: '/', siteName: s.site_name, keywords: ['free online tools', 'QR code generator free', 'PDF to JPG online', 'image to PDF', 'currency converter USD to INR', 'EMI calculator India'] });
}

export default async function Home() {
  const [s, cats, tools, posts, faqs] = await Promise.all([getSettings(), getCategories(), getTools(), getPosts(), getFaqs('home')]);
  const live = tools.filter((t) => t.status === 'live');
  const pick = (list: string[]) => list.map((x) => live.find((t) => t.slug === x)).filter(Boolean) as typeof live;
  const popular = pick(['qr-code-generator', 'pdf-to-jpg', 'image-to-pdf', 'link-hub', 'image-converter', 'merge-pdf']);
  const chips = pick(['qr-code-generator', 'pdf-to-jpg', 'jpg-to-png', 'emi-calculator', 'link-hub']);
  const items = [...live.map((t) => ({ name: t.name, path: toolPath(t), type: 'Tool' })), ...posts.map((p) => ({ name: p.title, path: `/blog/${p.slug}/`, type: 'Guide' }))];
  // Design page 12: four tiles, with Text and Student sharing one.
  const of = (...slugs: string[]) => live.filter((t) => slugs.includes(t.category_slug));
  const SHORT: Record<string, string> = { 'qr-code-generator': 'QR maker', 'link-hub': 'link page', 'whatsapp-qr-code-generator': 'WhatsApp QR', 'wifi-qr-code-generator': 'Wi-Fi QR', 'image-converter': 'converter', 'pdf-to-jpg': 'PDF to JPG', 'image-to-pdf': 'image to PDF', 'jpg-to-png': 'JPG to PNG', 'emi-calculator': 'EMI', 'sip-calculator': 'SIP', 'gst-calculator': 'GST', 'fd-calculator': 'FD', 'resize-image': 'resize', 'compress-image': 'compress', 'merge-pdf': 'merge', 'word-counter': 'counter', 'age-calculator': 'age', 'percentage-calculator': 'percentage', 'photo-signature-resizer': 'photo' };
  const short = (list: typeof live) => list.slice(0, 4).map((t) => SHORT[t.slug] ?? t.name).join(', ');
  const tiles = cats.filter((c) => c.slug !== 'student').map((c) => {
    const merged = c.slug === 'text';
    const mine = merged ? of('text', 'student') : of(c.slug);
    return { slug: c.slug, icon: c.icon, name: merged ? 'Text and Student' : c.name, count: mine.length, names: short(mine) };
  });
  return (
    <main id="main" className="container">
      <JsonLd data={siteSchema(s.site_name)} />
      <section className="hero">
        <div>
          <span className="pill-note"><Icon name="shield" size={14} /> Free forever, runs in your browser</span>
          <h1 className="display">{s.tagline}</h1>
          <p className="muted" style={{ fontSize: 16, maxWidth: 440 }}>Calculators, QR codes, image and PDF tools for students and everyday work. No sign-up. Your files stay on your device.</p>
          <SearchBar items={items} />
          <div className="chips" style={{ marginTop: 16 }}>
            <span className="label">Popular</span>
            {chips.map((t) => <Link key={t.id} className="chip" href={toolPath(t)}>{t.slug === 'merge-pdf' ? 'PDF merge' : t.name}</Link>)}
          </div>
        </div>
        <div className="stack" aria-hidden="true">
          <span className="orb" /><span className="orb violet" />
          <div className="a card tilt float">
            <div className="tile-top"><span className="iconwell"><Icon name="calculator" /></span><Badge>Free</Badge></div>
            <h3>EMI calculator</h3>
            <div className="well" style={{ padding: 10 }}><div className="small muted">Monthly EMI</div><b style={{ fontSize: 22 }}>Rs 12,480</b></div>
            <div className="fakeslider"><i /></div>
          </div>
          <div className="b card tilt">
            <div className="tile-top"><span className="iconwell"><Icon name="image" /></span><Badge tone="violet">Image</Badge></div>
            <h3>Image compressor</h3>
            <div className="chips"><span className="chip">180 KB</span><span className="small muted">to</span><span className="chip">48 KB</span></div>
          </div>
          <div className="note glass"><Icon name="check" size={14} /> No file leaves your device</div>
        </div>
      </section>

      <section className="section" aria-label="Link page and QR code">
        <div className="card lg linkpromo">
          <div>
            <span className="pill-note"><Icon name="qr" size={14} /> New: your own link page</span>
            <h2 style={{ margin: '8px 0' }}>One link and one QR code for your phone number, WhatsApp and all your links</h2>
            <p className="muted" style={{ margin: 0 }}>Add WhatsApp, call, Instagram, Facebook, YouTube and more. Design the page like a mini website, print the QR poster, and see how many people scan it.</p>
            <div className="actions" style={{ marginTop: 16 }}>
              <Link className="btn primary" href="/account/"><Icon name="users" size={16} /> Create my page</Link>
              <Link className="btn" href="/tutorial/"><Icon name="eye" size={16} /> Watch the tutorial</Link>
              <Link className="btn" href="/account/">Open my panel</Link>
            </div>
          </div>
          <ul className="linkpromo-list">
            <li><Icon name="phone" size={16} /> Phone and WhatsApp in one tap</li>
            <li><Icon name="qr" size={16} /> One QR for every link</li>
            <li><Icon name="layers" size={16} /> Drag and drop page design</li>
            <li><Icon name="chart" size={16} /> Views, scans and taps tracked</li>
          </ul>
        </div>
      </section>

      <AdSlot place="home-top" />

      <section className="section grid tiles" aria-label="Categories">
        {tiles.map((c) => (
          <Link key={c.slug} href={`/${c.slug}/`} className="card tile lift">
            <div className="tile-top"><span className="iconwell"><Icon name={c.icon} /></span><span className="go"><Icon name="right" size={14} /></span></div>
            <h2 style={{ fontSize: 16, margin: 0 }}>{c.name}</h2>
            <p className="small">{c.count} {c.count === 1 ? 'tool' : 'tools'}: {c.names}</p>
          </Link>
        ))}
      </section>

      <section className="section">
        <div className="section-head"><h2>Popular tools</h2><Link className="btn sm" href="/search/">View all <Icon name="right" size={14} /></Link></div>
        <div className="grid">{popular.map((t) => <ToolCard key={t.id} tool={t} />)}</div>
      </section>

      <AdSlot place="home-middle" />
      <TutorialVideo />

      <section className="section">
        <h2>Why people use {s.site_name}</h2>
        <div className="grid">
          {[['shield', 'Private by design', 'Files are processed in your browser and never uploaded.'], ['bolt', 'Fast and free', 'No sign-up, no watermark, no limits on basic tools.'], ['check', 'Checked and dated', 'Formulas are tested and every guide shows when it was updated.']].map(([i, t, d]) => (
            <div key={t} className="card tile"><span className="iconwell"><Icon name={i} /></span><h3 style={{ margin: 0 }}>{t}</h3><p>{d}</p></div>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="section-head"><h2>Latest guides</h2><Link className="btn sm" href="/blog/">All guides <Icon name="right" size={14} /></Link></div>
        <div className="grid">{posts.slice(0, 3).map((p) => <GuideCard key={p.id} post={p} />)}</div>
      </section>
      <AdSlot place="home-bottom" />
      <FAQ items={faqs} />
    </main>
  );
}
