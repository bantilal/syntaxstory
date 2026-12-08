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
import RecentTools from '@/components/site/RecentTools';
import { toneOf } from '@/lib/tone';
import { getCategories, getFaqs, getPosts, getTools, toolPath } from '@/collections/queries';
import { getSettings } from '@/lib/settings';
import { pageMeta, splitKeywords } from '@/lib/seo';
import { siteSchema } from '@/lib/schema';

export async function generateMetadata() {
  const s = await getSettings();
  return pageMeta({ title: s.home_title || `${s.site_name} by NumSkillz - Free Online QR Code, PDF, Image Tools and Calculators`, description: s.home_description || `${s.site_name} by NumSkillz: free QR code generator, link page, PDF to JPG, image to PDF, currency converter and calculators. No sign-up, files stay on your device.`, path: '/', siteName: s.site_name, keywords: splitKeywords(s.seo_keywords) });
}

export default async function Home() {
  const [s, cats, tools, posts, faqs] = await Promise.all([getSettings(), getCategories(), getTools(), getPosts(), getFaqs('home')]);
  const live = tools.filter((t) => t.status === 'live');
  const pick = (list: string[]) => list.map((x) => live.find((t) => t.slug === x)).filter(Boolean) as typeof live;
  const popular = pick(['qr-code-generator', 'compress-image', 'pdf-to-jpg', 'photo-signature-resizer', 'image-to-pdf', 'merge-pdf', 'emi-calculator', 'resize-image', 'upi-qr-code-generator']);
  const chips = pick(['compress-image', 'pdf-to-jpg', 'qr-code-generator', 'emi-calculator', 'photo-signature-resizer']);
  const items = [...live.map((t) => ({ name: t.name, path: toolPath(t), type: 'Tool', text: `${t.short_promise} ${t.category_name}` })), ...posts.map((p) => ({ name: p.title, path: `/blog/${p.slug}/`, type: 'Guide', text: p.tags }))];
  const SHORT: Record<string, string> = { 'qr-code-generator': 'QR maker', 'link-hub': 'link page', 'whatsapp-qr-code-generator': 'WhatsApp QR', 'wifi-qr-code-generator': 'Wi-Fi QR', 'image-converter': 'converter', 'pdf-to-jpg': 'PDF to JPG', 'image-to-pdf': 'image to PDF', 'jpg-to-png': 'JPG to PNG', 'emi-calculator': 'EMI', 'sip-calculator': 'SIP', 'gst-calculator': 'GST', 'fd-calculator': 'FD', 'resize-image': 'resize', 'compress-image': 'compress', 'merge-pdf': 'merge', 'word-counter': 'word counter', 'age-calculator': 'age', 'percentage-calculator': 'percentage', 'photo-signature-resizer': 'photo and signature' };
  const tiles = cats.map((c) => {
    const mine = live.filter((t) => t.category_id === c.id);
    return { slug: c.slug, icon: c.icon, name: c.name, count: mine.length, names: mine.slice(0, 3).map((t) => SHORT[t.slug] ?? t.name).join(', ') };
  }).filter((c) => c.count > 0);
  return (
    <main id="main" className="container">
      <JsonLd data={siteSchema(s.site_name)} />
      <section className="hero2">
        <div>
          <span className="eyebrow"><b>FREE</b> {live.length} tools<span className="hide-sm"> · no sign-up · runs in your browser</span><span className="show-sm"> · no sign-up</span></span>
          <h1 className="display">{s.tagline || 'Free online tools that just work'}</h1>
          <p className="lead show-sm"><strong>NumSkillz Tools</strong>: free photo, PDF, QR code and money tools. Nothing is uploaded.</p>
          <p className="lead hide-sm"><strong>NumSkillz Tools</strong> by QuickToolBox: compress and resize photos, convert PDFs, make QR codes and work out EMI, SIP and GST in seconds. Your files never leave your device.</p>
          <SearchBar items={items} />
          <div className="chips hero-chips" style={{ marginTop: 16 }}>
            <span className="label">Popular:</span>
            {chips.map((t) => <Link key={t.id} className="chip" href={toolPath(t)}>{t.name}</Link>)}
          </div>
          <div className="trust hide-sm"><span><Icon name="check" size={16} /> 100% free</span><span><Icon name="check" size={16} /> No watermark</span><span><Icon name="check" size={16} /> Private: no upload</span><span><Icon name="check" size={16} /> Made in India</span></div>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="c c1 card">
            <div className="tile-top"><span className="iconwell" data-tone="green"><Icon name="calculator" /></span><Badge tone="ok">Finance</Badge></div>
            <h3>EMI calculator</h3>
            <div className="small muted">Monthly EMI</div><div className="num">Rs 12,480</div>
            <div className="bar"><i /></div>
          </div>
          <div className="c c2 card">
            <div className="tile-top"><span className="iconwell" data-tone="blue"><Icon name="image" /></span><Badge tone="violet">Image</Badge></div>
            <h3>Compress photo</h3>
            <div className="chips"><span className="chip">180 KB</span><Icon name="right" size={14} /><span className="chip" aria-current="true">48 KB</span></div>
          </div>
          <div className="c c3 card" style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
            <span className="qr-mini" /><div><h3 style={{ margin: 0 }}>UPI QR code</h3><div className="small muted">PNG and SVG, print ready</div></div>
          </div>
          <div className="note glass"><Icon name="shield" size={14} /> No file leaves your device</div>
        </div>
      </section>

      <RecentTools />

      <section className="section" aria-labelledby="cat-h">
        <div className="sec-title"><div><span className="kicker">Browse</span><h2 id="cat-h">Tools by category</h2></div></div>
        <div className="cat-grid">
          {tiles.map((c) => (
            <Link key={c.slug} href={`/${c.slug}/`} className="card cat-card lift">
              <span className="iconwell" data-tone={toneOf(c.slug)}><Icon name={c.icon} size={24} /></span>
              <h3>{c.name}</h3>
              <p>{c.names}</p>
              <span className="count">{c.count} {c.count === 1 ? 'tool' : 'tools'} <Icon name="right" size={14} /></span>
            </Link>
          ))}
        </div>
      </section>

      <AdSlot place="home-top" />

      <section className="section" aria-labelledby="pop-h">
        <div className="sec-title"><div><span className="kicker">Most used</span><h2 id="pop-h">Popular tools</h2><p className="hide-sm">The tools people open most, all free and private.</p></div><Link className="btn sm" href="/search/">All tools <Icon name="right" size={14} /></Link></div>
        <div className="tool-grid pop-grid">{popular.map((t) => <ToolCard key={t.id} tool={t} />)}</div>
      </section>

      <section className="section band" aria-label="Link page and QR code">
        <div>
          <span className="kicker">New · Link page</span>
          <h2>One link and one QR code for your phone, WhatsApp and all your links</h2>
          <p>Design your page like a mini website, print the QR poster and see how many people scan it.</p>
          <div className="actions" style={{ marginTop: 18 }}>
            <Link className="btn white" href="/account/"><Icon name="plus" size={16} /> Create my page</Link>
            <Link className="btn" href="/tutorial/"><Icon name="eye" size={16} /> Watch how</Link>
          </div>
        </div>
        <ul>
          <li><Icon name="phone" size={16} /> Phone and WhatsApp in one tap</li>
          <li><Icon name="qr" size={16} /> One QR for every link</li>
          <li><Icon name="chart" size={16} /> Views, scans and taps tracked</li>
        </ul>
      </section>

      <AdSlot place="home-middle" />
      <TutorialVideo />

      <section className="section hide-sm" aria-labelledby="why-h">
        <div className="sec-title"><div><span className="kicker">Why {s.site_name}</span><h2 id="why-h">Simple tools you can trust</h2></div></div>
        <div className="why3">
          {[['shield', 'violet', 'Private by design', 'Photos and PDFs are processed in your browser. Nothing is uploaded to a server.'], ['bolt', 'amber', 'Fast and free', 'Opens in a second on a phone. No sign-up, no watermark, no daily limit on basic tools.'], ['check', 'green', 'Checked and dated', 'Formulas are tested, worked examples are shown and every guide shows its update date.']].map(([i, tone, t, d]) => (
            <div key={t} className="card"><span className="iconwell" data-tone={tone}><Icon name={i} /></span><h3>{t}</h3><p>{d}</p></div>
          ))}
        </div>
      </section>

      {posts.length > 0 && (
        <section className="section" aria-labelledby="guides-h">
          <div className="sec-title"><div><span className="kicker">Learn</span><h2 id="guides-h">Latest guides</h2></div><Link className="btn sm" href="/blog/">All guides <Icon name="right" size={14} /></Link></div>
          <div className="grid guide-grid">{posts.slice(0, 3).map((p) => <GuideCard key={p.id} post={p} />)}</div>
        </section>
      )}
      <AdSlot place="home-bottom" />
      <FAQ items={faqs} />
    </main>
  );
}
