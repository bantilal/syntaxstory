// Android app download page. The links are set in Admin, Settings, Android app.
import Breadcrumbs from '@/components/ui/Breadcrumbs';
import Icon from '@/components/ui/Icon';
import { getSettings } from '@/lib/settings';
import { pageMeta } from '@/lib/seo';

export async function generateMetadata() {
  const s = await getSettings();
  return pageMeta({ title: `${s.site_name} Android app - download free`, description: `Download the ${s.site_name} app for Android: photo, PDF and QR tools and calculators on your phone. Files stay on your device.`, path: '/app/', siteName: s.site_name });
}

const STEPS = [
  ['Download the file', 'Tap the button on your Android phone and wait for the download to finish.'],
  ['Allow this install', 'Android asks once whether your browser may install apps. Allow it, then open the file again.'],
  ['Open the app', 'Tap Install, then Open. The app works on Android 7 and newer.'],
];

export default async function AppPage() {
  const s = await getSettings();
  return (
    <main id="main" className="container narrow">
      <Breadcrumbs items={[{ name: 'Home', path: '/' }, { name: 'Android app', path: '/app/' }]} />
      <header className="card tool-head">
        <span className="logo-mark" style={{ width: 64, height: 64, borderRadius: 20 }}><Icon name="phone" size={30} /></span>
        <div><h1>{s.site_name} for Android</h1><p>Photo, PDF and QR tools and calculators on your phone. Your files stay on your device.</p>
          <div className="meta">{s.app_version && <span className="badge teal">Version {s.app_version}</span>}<span className="badge">Free</span></div></div>
      </header>
      <div className="actions section">
        {s.app_apk_url
          ? <a className="btn primary" href={s.app_apk_url} rel="nofollow"><Icon name="download" /> Download APK</a>
          : <span className="btn" aria-disabled="true">App download is coming soon</span>}
        {s.app_playstore_url && <a className="btn" href={s.app_playstore_url} rel="noopener">Get it on Google Play</a>}
      </div>
      {s.app_apk_url && (
        <section className="section">
          <h2>How to install</h2>
          <div className="grid">{STEPS.map(([title, text], i) => <div key={title} className="card"><span className="badge violet">Step {i + 1}</span><h3>{title}</h3><p>{text}</p></div>)}</div>
          <p className="small muted">Download the app only from this website or from Google Play.</p>
        </section>
      )}
    </main>
  );
}
