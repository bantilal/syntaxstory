// Tool usage events for Google Analytics 4 (or Tag Manager).
// Sends nothing until the visitor accepts analytics cookies (gtag / dataLayer only exist after that),
// and never sends file names, file contents or numbers typed into a tool: only which tool and which action.
type Params = Record<string, string | number>;

export function track(event: string, params: Params = {}) {
  if (typeof window === 'undefined') return;
  const w = window as unknown as { gtag?: (...a: unknown[]) => void; dataLayer?: unknown[]; __gtm?: number };
  const clean: Params = {};
  for (const [k, v] of Object.entries(params)) clean[k] = typeof v === 'string' ? v.slice(0, 80) : v;
  try {
    if (w.gtag) w.gtag('event', event, clean);
    else if (w.__gtm && w.dataLayer) w.dataLayer.push({ event, ...clean });
  } catch { /* analytics must never break a tool */ }
}

/** Which event a click on a button means, from its visible label. */
export function clickEvent(label: string, inTool: boolean): string | null {
  const l = label.toLowerCase();
  if (/download|save (png|svg|jpg|pdf)|export|csv/.test(l)) return 'download';
  if (/\bcopy\b/.test(l)) return 'copy_result';
  if (inTool && /compress|convert|merge|resize|calculate|generate|create|make|split|count|swap/.test(l)) return 'tool_complete';
  return null;
}
