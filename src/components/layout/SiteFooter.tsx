import Link from 'next/link';
import Icon from '../ui/Icon';

export default function SiteFooter({ siteName }: { siteName: string }) {
  return (
    <footer className="footer">
      <div className="container">
        <div className="brand"><span className="iconwell"><Icon name="layers" /></span>{siteName} <span className="small muted" style={{ fontWeight: 400 }}>by <a href="https://numskillz.in" rel="noopener">NumSkillz</a> · NumSkillz Tools, free online tools</span></div>
        <nav aria-label="Footer">
          <Link href="/about/">About</Link><Link href="/contact/">Contact</Link><Link href="/privacy-policy/">Privacy Policy</Link><Link href="/terms/">Terms</Link><Link href="/disclaimer/">Disclaimer</Link><Link href="/blog/quicktoolbox-by-numskillz/">About QuickToolBox</Link><Link href="/blog/numskillz-tools/">NumSkillz Tools</Link>
        </nav>
      </div>
    </footer>
  );
}
