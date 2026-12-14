import Link from 'next/link';
import Icon from '../ui/Icon';
import ConsentLink from '../site/ConsentLink';
import { Brand, type MenuGroup } from './SiteHeader';

/** Dark footer with every category and the popular tools: helps visitors and gives Google internal links. */
export default function SiteFooter({ siteName, groups = [], popular = [] }: { siteName: string; groups?: MenuGroup[]; popular?: { name: string; path: string }[] }) {
  const year = new Date().getFullYear();
  return (
    <footer className="footer dark">
      <div className="container">
        <div className="foot-grid">
          <div>
            <Brand siteName={siteName} />
            <p><b style={{ color: '#fff' }}>NumSkillz Tools</b>: free QR code, PDF, image and calculator tools. No sign-up, and your files stay on your device.</p>
            <a className="foot-pill" href="https://numskillz.in" rel="noopener"><Icon name="layers" size={14} /> A NumSkillz product</a>
          </div>
          <nav aria-label="Categories"><h2>Categories</h2><ul>{groups.map((g) => <li key={g.path}><Link href={g.path}>{g.name}</Link></li>)}<li><Link href="/search/">All tools</Link></li></ul></nav>
          <nav aria-label="Popular tools"><h2>Popular tools</h2><ul>{popular.map((t) => <li key={t.path}><Link href={t.path}>{t.name}</Link></li>)}</ul></nav>
          <nav aria-label="Company"><h2>Company</h2><ul><li><Link href="/about/">About</Link></li><li><Link href="/blog/quicktoolbox-by-numskillz/">About QuickToolBox</Link></li><li><Link href="/blog/numskillz-tools/">NumSkillz Tools</Link></li><li><Link href="/blog/">Blogs</Link></li><li><Link href="/app/">Android app</Link></li><li><Link href="/contact/">Contact</Link></li></ul></nav>
          <nav aria-label="Legal"><h2>Legal</h2><ul><li><Link href="/privacy-policy/">Privacy Policy</Link></li><li><Link href="/terms/">Terms</Link></li><li><Link href="/disclaimer/">Disclaimer</Link></li><li><ConsentLink className="link" /></li></ul></nav>
        </div>
        <div className="foot-base"><span>© {year} NumSkillz. {siteName} by NumSkillz.</span><span>Made in India for students and small businesses.</span></div>
      </div>
    </footer>
  );
}
