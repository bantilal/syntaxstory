// Checks every public URL of a running server: status, one H1, title, description, canonical, valid JSON-LD.
const base = process.argv[2] || 'http://localhost:3100';
const sitemap = await (await fetch(base + '/sitemap.xml')).text();
const paths = [...sitemap.matchAll(/<loc>https?:\/\/[^/]+([^<]*)<\/loc>/g)].map((m) => m[1]);
let failed = 0;
const fail = (path, msg) => { failed++; console.log('FAIL', path, msg); };
for (const path of paths) {
  const res = await fetch(base + path);
  const html = await res.text();
  if (res.status !== 200) fail(path, 'status ' + res.status);
  const h1 = (html.match(/<h1[\s>]/g) || []).length;
  if (h1 !== 1) fail(path, `h1 count ${h1}`);
  if (!/<title>[^<]{10,}/.test(html)) fail(path, 'title');
  if (!/<meta name="description" content="[^"]{20,}/.test(html)) fail(path, 'description');
  if (!/<link rel="canonical"/.test(html)) fail(path, 'canonical');
  for (const m of html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)) { try { JSON.parse(m[1]); } catch { fail(path, 'json-ld'); } }
}
for (const [path, want] of [['/nope/', 404], ['/finance/nope/', 404], ['/finance/simple-interest/', 404], ['/robots.txt', 200], ['/ads.txt', 404], ['/api/health/', 200], ['/admin/backup/', 403], ['/og/default.png', 200], ['/search/?q=emi', 200]]) {
  const res = await fetch(base + path, { redirect: 'manual' });
  if (res.status !== want) fail(path, `status ${res.status}, want ${want}`);
}
const bot = await fetch(base + '/api/bot/drafts/', { method: 'POST' });
if (bot.status !== 404) fail('/api/bot/drafts/', 'should be disabled without a token: ' + bot.status);
console.log(`${paths.length} sitemap pages checked, ${failed} failures`);
process.exit(failed ? 1 : 0);
