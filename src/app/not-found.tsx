import Link from 'next/link';
import Icon from '@/components/ui/Icon';

export const metadata = { title: 'Page not found', robots: { index: false } };
export default function NotFound() {
  return (
    <main id="main" className="container narrow" style={{ textAlign: 'center', paddingTop: 48 }}>
      <div className="big404" aria-hidden="true">404</div>
      <h1>This page moved or does not exist</h1>
      <p className="muted">Try a popular tool instead.</p>
      <div className="list" style={{ textAlign: 'left' }}>
        <Link className="row" href="/finance/emi-calculator/"><Icon name="calculator" /><span className="grow">EMI calculator</span><Icon name="right" /></Link>
        <Link className="row" href="/image/resize-image/"><Icon name="image" /><span className="grow">Image resizer</span><Icon name="right" /></Link>
      </div>
      <p className="section"><Link className="btn" href="/"><Icon name="home" /> Back to home</Link></p>
    </main>
  );
}
