import Link from 'next/link';
import Icon from '@/components/ui/Icon';
import JsonLd from '@/components/ui/JsonLd';
import TutorialVideo from '@/components/site/TutorialVideo';
import { getSettings } from '@/lib/settings';
import { abs, pageMeta } from '@/lib/seo';
import { breadcrumbSchema } from '@/lib/schema';

export async function generateMetadata() {
  const s = await getSettings();
  return pageMeta({ title: 'How to make one link and one QR code for all your links - Tutorial', description: 'Step by step: make a free page with your phone number, WhatsApp and social links, design it with drag and drop, print a QR poster and track scans.', path: '/tutorial/', siteName: s.site_name });
}

const STEPS: [string, string][] = [
  ['Create your free account', 'Open [Your account](/account/) and press Create account. Enter your name, a real email and a password. We send a 6 digit code to your email. Type it and press Verify. Only real emails work, so each account is a genuine person.'],
  ['Press New page and add your links', 'Give your page a name and a short link name, for example ravi-sweets. Under Your links choose WhatsApp, Call, Instagram, Facebook, YouTube, LinkedIn, Website, Location and more. For WhatsApp and Call just type the mobile number. For social sites type the username. Press Add link for as many as you need, up to 30.'],
  ['Choose what the QR code does', 'Under "When someone scans your QR code" choose Open my page with all links, or Go straight to WhatsApp (or a call). Both are counted in your tracking.'],
  ['Design the page', 'In Page design add blocks: heading, text, picture of your shop or product, buttons, your links as a list, buttons or icons. Use Columns to put blocks side by side. Drag blocks by the dots to reorder them. Pick colours, a font and corner style. The phone preview on the side shows exactly what visitors will see.'],
  ['Save and share your page', 'Press Save page. Your page lives at your own link, and you can copy it and share it on WhatsApp or Instagram. Visitors can tap any link, share the page or save your contact.'],
  ['Make the QR poster', 'Press QR poster. Pick a size: sticker, visiting card, table stand, A5, A4 or wide banner. Add your shop name, a heading, and your shop or product picture. Download PNG, JPG, WebP or a print ready PDF.'],
  ['Print it and put it up', 'Take the PDF to any print shop. Put the stand on your counter, the sticker on your products or the banner on your shop front. Scan it with two phones first to be sure.'],
  ['Check your tracking', 'Open Your account any time. For each page you see page views, QR scans and link taps, a 14 day chart and taps for each link, so you know whether customers prefer WhatsApp or calls.'],
];
const body = (t: string) => t.split(/(\[[^\]]+\]\([^)]+\))/g).map((p, i) => { const m = p.match(/^\[([^\]]+)\]\(([^)]+)\)$/); return m ? <Link key={i} href={m[2]}>{m[1]}</Link> : p; });

export default async function Tutorial() {
  const s = await getSettings();
  const howTo = { '@context': 'https://schema.org', '@type': 'HowTo', name: 'How to make one link and one QR code for all your links', step: STEPS.map(([name, text], i) => ({ '@type': 'HowToStep', position: i + 1, name, text: text.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1') })) };
  return (
    <main id="main" className="container">
      <JsonLd data={howTo} />
      <JsonLd data={breadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Tutorial', path: '/tutorial/' }])} />
      <nav aria-label="Breadcrumb" className="crumbs small"><Link href="/">Home</Link> / <span>Tutorial</span></nav>
      <h1 className="display">One link and one QR code for all your links</h1>
      <p className="muted" style={{ maxWidth: 640 }}>Put your mobile number, WhatsApp, Instagram, Facebook and website on one page, get one QR code for it, print it and see how many people scan it. It takes about five minutes and is free on {s.site_name}.</p>
      <div className="actions"><Link className="btn primary" href="/account/"><Icon name="users" size={16} /> Create my page</Link><Link className="btn" href="/qr-code/qr-code-designer/"><Icon name="qr" size={16} /> Just design a QR poster</Link></div>
      <TutorialVideo />
      <section className="section">
        <h2>Step by step</h2>
        <ol className="steps">{STEPS.map(([t, d]) => <li key={t}><div><h3>{t}</h3><p className="muted" style={{ margin: 0 }}>{body(d)}</p></div></li>)}</ol>
      </section>
      <section className="section card lg">
        <h2 style={{ marginTop: 0 }}>Good to know</h2>
        <ul>
          <li>Your account is your panel: all your pages, tracking and password settings are at <Link href="/account/">/account/</Link>.</li>
          <li>Forgot your password? Press Forgot password on the sign in box. A code goes to the email you signed up with.</li>
          <li>You can make up to 5 pages, for example one for each shop or product.</li>
          <li>Pictures stay light: they are made smaller before they are saved.</li>
          <li>Need only a QR code, with no account? Use the <Link href="/qr-code/qr-code-generator/">QR code generator</Link> or the <Link href="/qr-code/qr-code-designer/">QR poster designer</Link>.</li>
        </ul>
        <p className="small muted" style={{ marginBottom: 0 }}>Page address: {abs('/tutorial/')}</p>
      </section>
    </main>
  );
}
