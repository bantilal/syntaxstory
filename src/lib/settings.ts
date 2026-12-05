import { q } from './db';

export const DEFAULTS = {
  site_name: 'SyntaxStory', tagline: 'Free online tools that just work', contact_email: 'contact@syntaxstory.in',
  ga_id: '', adsense_id: 'ca-pub-3066636654932578', ads_txt: 'google.com, pub-3066636654932578, DIRECT, f08c47fec0942fa0', max_ads: '3', consent_banner: '1', admin_dark: '0', reduce_effects: '0',
  search_verification: '', author_name: 'Editorial team', ad_earnings: '',
  page_about: 'Free tools made to be fast, clear and private. Built and checked by a real person.',
  page_privacy: `## Data we collect\nOur tools run in your browser. Files you choose are not uploaded. We count page views without identifying you. If you use the contact form, we store your name, email and message so we can reply.\n\n## Cookies\nWe set analytics or advertising cookies only if you accept them in the privacy banner.\n\n## Ads\nWhen ads are enabled, Google and its partners may use cookies to show ads, only with your consent.\n\n## Your rights\nWrite to us to ask for a copy or deletion of your message data.`,
  page_terms: `## Use of the tools\nThe tools are provided free, as they are, without any warranty.\n\n## Acceptable use\nDo not misuse the site or try to disrupt it.\n\n## Changes\nThese terms may be updated. The date above shows the latest version.`,
  page_disclaimer: `## Estimates only\nCalculator results are estimates for planning. They are not financial, tax or legal advice.\n\n## Check official sources\nConfirm important figures, rates and exam rules with the official source before acting.`,
  policies_updated: '2026-12-04',
};
export type Settings = typeof DEFAULTS;

export async function getSettings(): Promise<Settings> {
  const rows = await q<{ key: string; value: string }>('select key, value from site_settings');
  return { ...DEFAULTS, ...Object.fromEntries(rows.map((r) => [r.key, r.value])) };
}
export async function setSetting(key: keyof Settings, value: string) {
  await q('insert into site_settings (key,value) values ($1,$2) on conflict (key) do update set value=$2', [key, value]);
}
