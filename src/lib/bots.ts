// Tells real visitors apart from robots and link previews (Google, WhatsApp, Facebook and so on),
// so link page views and QR scans count people, not machines.

const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|whatsapp|telegram|discord|skype|embedly|vkshare|pinterest|headless|lighthouse|google-inspectiontool|googleother|apis-google|feedfetcher|curl|wget|python-requests|node-fetch|axios|go-http-client/i;

/** True when the user agent looks like a robot or a link preview, or is missing. */
export function isBot(userAgent: string | null | undefined): boolean {
  if (!userAgent) return true;
  return BOT.test(userAgent);
}

/** True when the browser is only prefetching the page (not a real open). */
export function isPrefetch(headers: Headers): boolean {
  const purpose = `${headers.get('purpose') || ''} ${headers.get('sec-purpose') || ''}`.toLowerCase();
  return purpose.includes('prefetch') || purpose.includes('prerender') || headers.has('next-router-prefetch');
}

/** True when this request should be counted as a real person. */
export function isRealVisit(headers: Headers): boolean {
  return !isBot(headers.get('user-agent')) && !isPrefetch(headers);
}
