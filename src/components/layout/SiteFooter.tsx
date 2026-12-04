import Link from 'next/link';
import Icon from '../ui/Icon';

export default function SiteFooter({ siteName }: { siteName: string }) {
  return (
    <footer className="footer">
      <div className="container">
        <div className="brand"><span className="iconwell"><Icon name="layers" /></span>{siteName} <span className="small muted" style={{ fontWeight: 400 }}>Free online tools</span></div>
        <nav aria-label="Footer">
          <Link href="/about/">About</Link><Link href="/contact/">Contact</Link><Link href="/privacy-policy/">Privacy Policy</Link><Link href="/terms/">Terms</Link><Link href="/disclaimer/">Disclaimer</Link>
        </nav>
      </div>
    </footer>
  );
}
