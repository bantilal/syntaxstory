import Link from 'next/link';
import Topbar from '@/components/admin/Topbar';
import { requireUser } from '@/lib/auth';
import { getSettings, type Settings } from '@/lib/settings';
import { saveSettings } from '../../actions';

const TABS = ['general', 'analytics', 'ads', 'policies', 'appearance', 'backups'];
export default async function SettingsPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  await requireUser('settings');
  const raw = (await searchParams).tab ?? '', tab = TABS.includes(raw) ? raw : 'general';
  const s = await getSettings();
  const field = (key: keyof Settings, label: string, placeholder = '', area = false) => (
    <div className="field"><label htmlFor={key}>{label}</label>{area ? <textarea id={key} name={key} className="input" rows={8} defaultValue={s[key]} /> : <input id={key} name={key} className="input" defaultValue={s[key]} placeholder={placeholder} />}</div>
  );
  const toggle = (key: keyof Settings, label: string) => <label className="toggle-row"><span>{label}</span><input type="checkbox" className="toggle" name={key} defaultChecked={s[key] === '1'} /></label>;
  return (
    <>
      <Topbar title="Settings" sub="Site, analytics, ads and appearance" />
      <div className="settings-grid">
        <nav className="sidebar settings-nav" aria-label="Settings">{TABS.map((t) => <Link key={t} href={`/admin/settings/?tab=${t}`} aria-current={t === tab ? 'page' : undefined} style={{ textTransform: 'capitalize' }}>{t}</Link>)}</nav>
        {tab === 'backups' ? (
          <section className="card">
            <h3>Backups</h3>
            <p className="muted">Download all content as JSON. Also keep your database provider's daily backup on.</p>
            <a className="btn primary" href="/admin/backup/" download>Download backup</a>
          </section>
        ) : (
          <form key={tab} action={saveSettings} className="card">
            <input type="hidden" name="tab" value={tab} />
            {tab === 'general' && <>{field('site_name', 'Site name')}{field('tagline', 'Tagline')}{field('contact_email', 'Contact email')}{field('author_name', 'Author name on the About page')}</>}
            {tab === 'analytics' && <>{field('ga_id', 'Google Analytics ID', 'G-XXXXXXXXXX')}{field('search_verification', 'Search Console verification code')}{field('ad_earnings', 'Ad earnings for the dashboard (Rs, typed by you)')}</>}
            {tab === 'ads' && <>
              <div className="field"><label htmlFor="adsense_id">AdSense publisher ID</label><input id="adsense_id" name="adsense_id" className="input" placeholder={s.adsense_id ? `ca-pub-••••••••${s.adsense_id.slice(-4)}` : 'ca-pub-...'} autoComplete="off" /><span className="small muted">Never shown in full. Leave empty to keep the saved ID.</span></div>
              {s.adsense_id && <label className="toggle-row"><span>Remove the saved ID</span><input type="checkbox" className="checkbox" name="clear_adsense" /></label>}
            </>}
            {tab === 'policies' && <>{field('page_about', 'About text', '', true)}{field('page_privacy', 'Privacy Policy (use ## for headings)', '', true)}{field('page_terms', 'Terms', '', true)}{field('page_disclaimer', 'Disclaimer', '', true)}</>}
            {tab === 'appearance' && <>{toggle('admin_dark', 'Dark theme in admin')}{toggle('reduce_effects', 'Reduce effects on the public site')}</>}
            <button className="btn primary">Save settings</button>
          </form>
        )}
      </div>
    </>
  );
}
