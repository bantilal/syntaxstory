const TONE: Record<string, string> = { live: 'ok', indexed: 'ok', ok: 'ok', 'needs review': 'warn', pending: 'warn', check: 'warn', draft: '', soon: '', 'not live': '', free: 'teal', new: 'teal', guide: 'violet', tool: 'teal', open: 'warn', replied: 'ok' };
export default function Badge({ children, tone }: { children: React.ReactNode; tone?: string }) {
  const key = tone ?? String(children).toLowerCase();
  return <span className={`badge ${TONE[key] ?? key}`}>{children}</span>;
}
