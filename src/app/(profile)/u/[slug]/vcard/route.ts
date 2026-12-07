import { getProfile, linkHref } from '@/lib/link-hub';

const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/[;,]/g, (m) => '\\' + m).replace(/\r?\n/g, '\\n');
export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const p = await getProfile((await params).slug.toLowerCase());
  if (!p) return new Response('Not found', { status: 404 });
  const lines = ['BEGIN:VCARD', 'VERSION:3.0', `FN:${esc(p.name)}`, `N:${esc(p.name)};;;;`];
  if (p.title) lines.push(`TITLE:${esc(p.title)}`);
  for (const l of p.links) {
    const href = linkHref(l.kind, l.value); if (!href) continue;
    if (l.kind === 'phone' || l.kind === 'whatsapp') lines.push(`TEL;TYPE=CELL:${l.value.replace(/[^\d+]/g, '')}`);
    else if (l.kind === 'email') lines.push(`EMAIL:${esc(l.value)}`);
    else lines.push(`URL:${href}`);
  }
  lines.push('END:VCARD');
  return new Response(lines.join('\r\n') + '\r\n', { headers: { 'content-type': 'text/vcard; charset=utf-8', 'content-disposition': `attachment; filename="${p.slug}.vcf"` } });
}
