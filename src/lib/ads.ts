// Reads the publisher ID: Admin, Settings, Ads first, then ADSENSE_CLIENT, then the config snippet.
// ADSENSE_CLIENT=off switches ads off everywhere.
import { ADSENSE_SNIPPET } from '../config/ads';

const find = (text: string | undefined) => (text || '').match(/ca-pub-\d{10,20}/)?.[0] ?? '';

export function adsClient(adminValue = '', env = process.env.ADSENSE_CLIENT, snippet = ADSENSE_SNIPPET): string {
  if (env?.trim().toLowerCase() === 'off') return '';
  return find(adminValue) || find(env) || find(snippet);
}
export const adsScriptUrl = (client: string) => `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${client}`;
export const adsTxtLine = (client: string) => (client ? `google.com, ${client.replace('ca-', '')}, DIRECT, f08c47fec0942fa0` : '');
