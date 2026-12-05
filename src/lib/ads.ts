// Reads the publisher ID from the environment, the config snippet or the admin setting.
import { ADSENSE_SNIPPET } from '../config/ads';

const find = (text: string | undefined) => (text || '').match(/ca-pub-\d{10,20}/)?.[0] ?? '';

export function adsClient(adminValue = '', env = process.env.ADSENSE_CLIENT, snippet = ADSENSE_SNIPPET): string {
  if (env?.trim().toLowerCase() === 'off') return '';
  return find(env) || find(snippet) || find(adminValue);
}
export const adsScriptUrl = (client: string) => `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${client}`;
export const adsTxtLine = (client: string) => (client ? `google.com, ${client.replace('ca-', '')}, DIRECT, f08c47fec0942fa0` : '');
