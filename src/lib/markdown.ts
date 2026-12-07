// Small safe Markdown: ## / ### headings, lists, paragraphs, **bold**, *italic*, [links], ![images].
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const safeUrl = (u: string) => /^(https?:\/\/|\/(?!\/)|#|mailto:)/i.test(u) ? u : '#';
export const anchor = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

function inline(s: string) {
  return esc(s)
    .replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (_m, a, u) => `<img src="${safeUrl(u)}" alt="${a}" loading="lazy">`)
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_m, t, u) => `<a href="${safeUrl(u)}">${t}</a>`)
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*\s][^*]*)\*/g, '<em>$1</em>');
}
export const headings = (md: string) => [...md.matchAll(/^##\s+(.+)$/gm)].map((m) => ({ id: anchor(m[1]), text: m[1].trim() }));

export function markdown(md: string): string {
  const out: string[] = [];
  let list: string[] = [], para: string[] = [], ordered = false;
  const flush = () => {
    if (list.length) out.push(`<${ordered ? 'ol' : 'ul'}>${list.join('')}</${ordered ? 'ol' : 'ul'}>`);
    if (para.length) out.push(`<p>${inline(para.join(' '))}</p>`);
    list = []; para = [];
  };
  for (const line of md.replace(/\r/g, '').split('\n')) {
    const h = line.match(/^(#{2,3})\s+(.+)$/), ul = line.match(/^[-*]\s+(.+)$/), ol = line.match(/^\d+[.)]\s+(.+)$/), li = ul || ol;
    if (h) { flush(); out.push(`<h${h[1].length} id="${anchor(h[2])}">${inline(h[2])}</h${h[1].length}>`); }
    else if (li) { if (para.length || (list.length && ordered !== !!ol)) flush(); ordered = !!ol; list.push(`<li>${inline(li[1])}</li>`); }
    else if (!line.trim()) flush();
    else { if (list.length) flush(); para.push(line.trim()); }
  }
  flush();
  return out.join('\n');
}
