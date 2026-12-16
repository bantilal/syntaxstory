import Link from 'next/link';
import Topbar from '@/components/admin/Topbar';
import { requireUser } from '@/lib/auth';
import { getSettings, type Settings } from '@/lib/settings';
import { saveEmailSettings, saveSettings, sendTestEmail } from '../../actions';
import { getConfig } from '@/lib/config-store';
import { mailSetup } from '@/lib/mail';
import { adsClient } from '@/lib/ads';

const TABS = ['general', 'seo', 'analytics', 'ads', 'app', 'email', 'policies', 'appearance', 'backups'];
const LABEL: Record<string, string> = { seo: 'SEO', analytics: 'Analytics and marketing', email: 'Email', app: 'Android app' };
export default async function SettingsPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const me = await requireUser('settings');
  const raw = (await searchParams).tab ?? '', tab = TABS.includes(raw) ? raw : 'general';
  const s = await getSettings();
  const [c, mail] = tab === 'email' ? await Promise.all([getConfig(), mailSetup()]) : [{} as Awaited<ReturnType<typeof getConfig>>, null];
  const cv = (k: string) => c[k]?.value ?? '';
  const has = (k: string) => Boolean(c[k]?.value);
  const field = (key: keyof Settings, label: string, placeholder = '', area = false) => (
    <div className="field"><label htmlFor={key}>{label}</label>{area ? <textarea id={key} name={key} className="input" rows={8} defaultValue={s[key]} /> : <input id={key} name={key} className="input" defaultValue={s[key]} placeholder={placeholder} />}</div>
  );
  const toggle = (key: keyof Settings, label: string) => <label className="toggle-row"><span>{label}</span><input type="checkbox" className="toggle" name={key} defaultChecked={s[key] === '1'} /></label>;
  return (
    <>
      <Topbar title="Settings" sub="Site, analytics, ads and appearance" />
      <div className="settings-page">
        <nav className="tabs settings-tabs" aria-label="Settings">{TABS.map((t) => <Link key={t} href={`/admin/settings/?tab=${t}`} aria-current={t === tab ? 'page' : undefined}>{LABEL[t] ?? t[0].toUpperCase() + t.slice(1)}</Link>)}</nav>
        {tab === 'email' ? (
          <div className="settings-split">
            <form action={saveEmailSettings} className="card mail-form" autoComplete="off">
              <h3 style={{ marginTop: 0 }}>Provider</h3>
              <div className="field"><label htmlFor="mail_provider">Send email with</label>
<select id="mail_provider" name="mail_provider" className="input" defaultValue={cv('mail_provider')}>
<option value="">Environment variables (RESEND_API_KEY, MAIL_FROM)</option>
<option value="resend">Resend (API key)</option>
<option value="smtp">SMTP (Gmail, Zoho, Hostinger, Brevo...)</option>
</select></div>
              <div className="pair">
                <div className="field"><label htmlFor="mail_from_name">Sender name</label><input id="mail_from_name" name="mail_from_name" className="input" defaultValue={cv('mail_from_name') || s.site_name} placeholder="QuickToolBox" /></div>
                <div className="field"><label htmlFor="mail_reply_to">Reply-to email (optional)</label><input id="mail_reply_to" name="mail_reply_to" type="email" className="input" defaultValue={cv('mail_reply_to')} placeholder="support@numskillz.in" /></div>
              </div>
              <div className="field"><label htmlFor="mail_from_email">Sender email</label><input id="mail_from_email" name="mail_from_email" type="email" className="input" defaultValue={cv('mail_from_email')} placeholder="no-reply@numskillz.in" /><span className="small muted">Resend: an address on a domain verified in Resend (onboarding@resend.dev only reaches your own Resend email). Gmail SMTP: your Gmail address.</span></div>
              <fieldset className="mail-box only-resend">
                <legend>Resend</legend>
                <div className="field"><label htmlFor="resend_api_key">Resend API key</label><input id="resend_api_key" name="resend_api_key" type="password" className="input" placeholder={has('resend_api_key') ? 'Saved. Leave empty to keep it.' : c.resend_api_key?.unreadable ? 'Saved key cannot be read. Enter it again.' : 're_...'} autoComplete="new-password" /></div>
                {has('resend_api_key') && <label className="toggle-row"><span>Remove the saved Resend key</span><input type="checkbox" className="checkbox" name="clear_resend_api_key" /></label>}
              </fieldset>
              <fieldset className="mail-box only-smtp">
                <legend>SMTP</legend>
                <div className="pair pair-port">
                  <div className="field"><label htmlFor="smtp_host">SMTP server</label><input id="smtp_host" name="smtp_host" className="input" defaultValue={cv('smtp_host')} placeholder="smtp.gmail.com" /></div>
                  <div className="field"><label htmlFor="smtp_port">Port</label><input id="smtp_port" name="smtp_port" className="input" inputMode="numeric" defaultValue={cv('smtp_port') || '465'} placeholder="465" /></div>
                </div>
                <div className="pair">
                  <div className="field"><label htmlFor="smtp_user">SMTP username</label><input id="smtp_user" name="smtp_user" className="input" defaultValue={cv('smtp_user')} placeholder="you@gmail.com" autoComplete="off" /></div>
                  <div className="field"><label htmlFor="smtp_pass">SMTP password</label><input id="smtp_pass" name="smtp_pass" type="password" className="input" placeholder={has('smtp_pass') ? 'Saved. Leave empty to keep it.' : c.smtp_pass?.unreadable ? 'Saved password cannot be read. Enter it again.' : 'For Gmail: a 16 letter App password'} autoComplete="new-password" /></div>
                </div>
                <label className="toggle-row"><span>Secure connection (SSL, port 465)</span><input type="checkbox" className="toggle" name="smtp_secure" defaultChecked={cv('smtp_secure') !== '0'} /></label>
                {has('smtp_pass') && <label className="toggle-row"><span>Remove the saved SMTP password</span><input type="checkbox" className="checkbox" name="clear_smtp_pass" /></label>}
                <p className="small muted" style={{ margin: '4px 0 0' }}>Resend SMTP: server smtp.resend.com, port 465, username resend, password is your Resend API key.</p>
              </fieldset>
              <p className="small muted only-env">Using RESEND_API_KEY and MAIL_FROM from the server environment. Pick Resend or SMTP above to set email here instead.</p>
              <div className="actions" style={{ justifyContent: 'space-between' }}>
                <span className="small muted">Keys and passwords are stored encrypted and never shown again.</span>
                <span className="actions"><button type="reset" className="btn">Cancel</button><button className="btn primary">Save email settings</button></span>
              </div>
            </form>
            <aside className="stackv">
              <section className="card">
                <h3 style={{ marginTop: 0 }}>Email status</h3>
                <p style={{ margin: 0 }}><span className={`dot ${mail?.provider === 'none' ? 'bad' : 'ok'}`} />{mail?.provider === 'none' ? <><b>Not working:</b> {mail.reason}</> : <><b>Sending with {mail?.provider === 'smtp' ? 'SMTP' : 'Resend'}</b> from {'from' in (mail ?? {}) ? (mail as { from: string }).from : ''} ({mail?.source === 'admin' ? 'settings here' : 'environment variables'})</>}</p>
                <p className="small muted" style={{ marginBottom: 0 }}>Sign-up codes, password resets and notices use this. If the provider is empty, RESEND_API_KEY and MAIL_FROM from the environment are used.</p>
              </section>
              <form action={sendTestEmail} className="card">
                <h3 style={{ marginTop: 0 }}>Send a test email</h3>
                <div className="field"><label htmlFor="to">Send to</label><input id="to" name="to" type="email" className="input" defaultValue={me.email} /></div>
                <button className="btn primary block">Send test email</button>
                <p className="small muted" style={{ marginBottom: 0 }}>Save first. If it fails, the message shows the provider's exact reason.</p>
              </form>
            </aside>
          </div>
        ) : tab === 'backups' ? (
          <section className="card">
            <h3>Backups</h3>
            <p className="muted">Download all content as JSON. Also keep your database provider's daily backup on.</p>
            <a className="btn primary" href="/admin/backup/" download>Download backup</a>
          </section>
        ) : (
          <form key={tab} action={saveSettings} className="card">
            <input type="hidden" name="tab" value={tab} />
            {tab === 'general' && <>{field('site_name', 'Site name')}{field('tagline', 'Tagline')}{field('contact_email', 'Contact email')}{field('author_name', 'Author name on the About page')}</>}
            {tab === 'seo' && <>
              {field('home_title', 'Home page title (Google heading, under 65 characters)', `${s.site_name} by NumSkillz - Free Online Tools`)}
              {field('home_description', 'Home page description (under 160 characters)')}
              <div className="field"><label htmlFor="seo_keywords">Site keywords (comma separated)</label><textarea id="seo_keywords" name="seo_keywords" className="input" rows={4} defaultValue={s.seo_keywords} /><span className="small muted">Added to every public page. Page titles, headings and text matter more to Google than this list.</span></div>
              {field('search_verification', 'Google Search Console code (or paste the whole meta tag)', 'google-site-verification code')}
              {field('bing_verification', 'Bing Webmaster code (optional)', 'msvalidate.01 code')}
            </>}
            {tab === 'analytics' && <>{field('ga_id', 'Google Analytics ID', 'G-XXXXXXXXXX')}{field('gtm_id', 'Google Tag Manager ID (optional)', 'GTM-XXXXXXX')}{field('meta_pixel_id', 'Meta (Facebook) Pixel ID (optional)', '123456789012345')}<p className="small muted">These load only after a visitor accepts cookies.</p>{field('ad_earnings', 'Ad earnings for the dashboard (Rs, typed by you)')}</>}
            {tab === 'ads' && <>
              <div className="field"><label htmlFor="adsense_id">AdSense publisher ID</label><input id="adsense_id" name="adsense_id" className="input" placeholder={s.adsense_id ? `ca-pub-••••••••${s.adsense_id.slice(-4)}` : 'ca-pub-...'} autoComplete="off" /><span className="small muted">Never shown in full. Leave empty to keep the saved ID. This wins over ADSENSE_CLIENT. Now in use: {adsClient(s.adsense_id) ? `ca-pub-••••${adsClient(s.adsense_id).slice(-4)}` : 'none'}. Ad units are in Admin, Ads.</span></div>
              {s.adsense_id && <label className="toggle-row"><span>Remove the saved ID</span><input type="checkbox" className="checkbox" name="clear_adsense" /></label>}
            </>}
            {tab === 'app' && <>
              {field('app_apk_url', 'APK download link (https)', 'https://github.com/bantilal/syntaxstory/releases/download/v1.0.0/QuickToolBox.apk')}
              {field('app_version', 'Version shown on the download page', '1.0.0')}
              {field('app_playstore_url', 'Google Play link (after the app is published there)', 'https://play.google.com/store/apps/details?id=in.numskillz.quicktoolbox')}
              {field('app_min_version', 'Oldest version still allowed (users below it must update)', '')}
              {field('app_update_notes', 'What is new (shown in the update message)', 'New tools and fixes')}
              <p className="small muted">The page /app/ shows these. Leave the APK link empty to show "coming soon".</p>
            </>}
            {tab === 'policies' && <>{field('page_about', 'About text', '', true)}{field('page_privacy', 'Privacy Policy (use ## for headings)', '', true)}{field('page_terms', 'Terms', '', true)}{field('page_disclaimer', 'Disclaimer', '', true)}</>}
            {tab === 'appearance' && <>{toggle('admin_dark', 'Dark theme in admin')}{toggle('reduce_effects', 'Reduce effects on the public site')}</>}
            <div className="actions"><button className="btn primary">Save settings</button><button type="reset" className="btn">Cancel</button></div>
          </form>
        )}
      </div>
    </>
  );
}
