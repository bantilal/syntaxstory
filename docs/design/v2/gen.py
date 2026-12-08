# Builds QuickToolBox-UI-Design-v2.html; render.sh turns it into the PDF.
# Screens in img/ are real screenshots of the redesigned site (branch redesign/v2).
from pathlib import Path

CSS = r"""
@import url("https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@500;600;700;800&family=Inter:wght@400;500;600;700&display=swap");
:root{--b1:#6d4aff;--b2:#4f7cff;--brand:linear-gradient(135deg,#6d4aff,#4f7cff);--ink:#0f172a;--ink2:#334155;--mute:#5b6478;--line:#e6e8f2;--page:#f6f6fb;--s2:#f4f2ff;
--clay:0 10px 22px -10px rgba(76,29,149,.45),inset 0 -3px 0 rgba(30,20,90,.18),inset 0 2px 0 rgba(255,255,255,.35);--soft:0 1px 2px rgba(15,23,42,.05),0 6px 14px -8px rgba(31,27,75,.18);
--head:"Plus Jakarta Sans","Segoe UI",sans-serif;--body:"Inter","Segoe UI",sans-serif}
*{box-sizing:border-box;margin:0;padding:0}
@page{size:297mm 210mm;margin:0}
html,body{font-family:var(--body);color:var(--ink);-webkit-print-color-adjust:exact;print-color-adjust:exact}
.page{width:297mm;height:210mm;padding:12mm 14mm 12mm;position:relative;overflow:hidden;break-after:page;background:#fff}
.page:last-child{break-after:auto}
.foot{position:absolute;left:14mm;right:14mm;bottom:5mm;display:flex;justify-content:space-between;font-size:7pt;color:var(--mute);border-top:1px solid var(--line);padding-top:1.6mm}
h1,h2,h3,h4{font-family:var(--head);letter-spacing:-.01em}
.eb{font:800 7pt var(--head);letter-spacing:.14em;text-transform:uppercase;color:#5b3df0}
.pt{font-size:19pt;font-weight:800;margin:1mm 0 1.5mm;letter-spacing:-.02em}
.lead{font-size:9pt;color:var(--ink2);line-height:1.5;max-width:210mm}
.row{display:flex;gap:6mm}.col{display:flex;flex-direction:column;gap:3mm}.grow{flex:1;min-width:0}
.panel{border:1px solid var(--line);border-radius:4mm;padding:4mm;background:#fff}
.panel h3{font-size:10pt;margin-bottom:1.5mm}.panel p,.panel li{font-size:7.8pt;color:var(--ink2);line-height:1.5}.panel ul{padding-left:4mm}
.tint{background:var(--s2);border-color:#ddd6fe}
.small{font-size:7pt;color:var(--mute);line-height:1.45}
.tag{display:inline-block;font:600 6.3pt var(--body);padding:.6mm 2mm;border-radius:99px;background:#efeaff;color:#5b21b6;margin:0 1mm 1mm 0}
.tag.g{background:#dcfce7;color:#15803d}.tag.o{background:#fef3c7;color:#b45309}.tag.n{background:#f1f5f9;color:#334155}.tag.p{background:#fce7f3;color:#be185d}.tag.b{background:#e6efff;color:#1d4ed8}
table{width:100%;border-collapse:separate;border-spacing:0;font-size:7.2pt}
th{text-align:left;font:700 6.4pt var(--head);text-transform:uppercase;letter-spacing:.06em;color:var(--mute);padding:1.5mm 2mm;border-bottom:1.5px solid var(--line);background:#f8fafc}
td{padding:1.35mm 2mm;border-bottom:1px solid #f1f5f9;vertical-align:top;line-height:1.35;color:var(--ink2)}
td:first-child{font-weight:600;color:var(--ink)}
code{font-family:Consolas,monospace;font-size:6.6pt;background:#f1f5f9;padding:.2mm 1mm;border-radius:1mm;color:#5b21b6}
/* cover */
.cover{background:radial-gradient(120mm 90mm at 85% 15%,#a5b4fc 0,transparent 60%),radial-gradient(90mm 80mm at 8% 95%,#fde68a 0,transparent 60%),linear-gradient(135deg,#3b1fa8,#6d4aff 55%,#4f7cff);color:#fff;padding:20mm 22mm}
.cover h1{font-size:36pt;line-height:1.05;margin:7mm 0 5mm;max-width:125mm;letter-spacing:-.03em}
.cover .lead{color:#e0e7ff;font-size:11pt;max-width:120mm}
.logo{display:flex;align-items:center;gap:3mm;font:800 14pt var(--head)}
.lm{width:11mm;height:11mm;border-radius:3.4mm;display:grid;place-items:center;background:rgba(255,255,255,.18);box-shadow:inset 0 -2px 0 rgba(0,0,0,.15),0 4px 10px rgba(0,0,0,.2);font:800 13pt var(--head)}
.cover .meta{position:absolute;left:22mm;bottom:16mm;display:grid;grid-template-columns:repeat(2,52mm);gap:4mm 6mm;z-index:2;font-size:8.5pt;color:#ddd6fe}
.cover .meta b{display:block;color:#fff;font:700 10.5pt var(--head)}
.cover .shot{position:absolute;right:-24mm;top:26mm;width:138mm;border-radius:4mm;box-shadow:0 30px 60px -20px rgba(15,10,60,.6);transform:rotate(-4deg);border:2mm solid rgba(255,255,255,.35)}
.cover .ph{position:absolute;right:92mm;top:96mm;width:40mm;height:96mm;object-fit:cover;object-position:top;border-radius:5mm;box-shadow:0 20px 40px -14px rgba(15,10,60,.6);transform:rotate(3deg);border:1.6mm solid #fff}
/* screens */
.browser{border:1px solid var(--line);border-radius:3mm;overflow:hidden;background:#fff;box-shadow:0 14px 34px -18px rgba(31,27,75,.35)}
.browser .bar{height:5mm;display:flex;align-items:center;gap:1.2mm;padding:0 2.4mm;background:#f8fafc;border-bottom:1px solid var(--line)}
.browser .bar i{width:1.6mm;height:1.6mm;border-radius:50%;background:#e2e8f0}.browser .bar i:nth-child(1){background:#f87171}.browser .bar i:nth-child(2){background:#fbbf24}.browser .bar i:nth-child(3){background:#4ade80}
.browser .bar span{margin-left:2mm;font:600 5.6pt Consolas,monospace;color:#64748b;background:#fff;border:1px solid var(--line);border-radius:99px;padding:.3mm 2.4mm}
.browser img{display:block;width:100%}
.phone{border:2mm solid #111827;border-radius:6mm;overflow:hidden;background:#fff;box-shadow:0 14px 30px -14px rgba(0,0,0,.45)}
.phone img{display:block;width:100%}
.crop{overflow:hidden}.crop img{object-fit:cover;object-position:top}
.cap{font:600 6.4pt var(--body);color:var(--mute);text-align:center;margin-top:1.4mm}
.notes{font-size:7.4pt;color:var(--ink2);line-height:1.5}.notes li{margin-bottom:1mm}.notes ul{padding-left:4mm}.notes b{color:var(--ink)}
/* style board */
.style{border:1px solid var(--line);border-radius:3mm;padding:2.6mm;font-size:6.8pt;color:var(--ink2);line-height:1.4}
.style b{display:block;font:700 8pt var(--head);color:var(--ink);margin-bottom:.6mm}
.style.pick{border:1.5px solid #8b5cf6;background:var(--s2)}
.verdict{font:700 6.2pt var(--body);margin-top:1mm}
/* tokens */
.sw{height:13mm;border-radius:2.6mm;box-shadow:inset 0 -2px 0 rgba(0,0,0,.08)}
.swl{font:600 6.4pt var(--body);margin-top:1mm}.swl small{display:block;color:var(--mute);font-weight:500}
/* live components (same values as src/styles/clay.css) */
.c-btn{display:inline-flex;align-items:center;gap:1.4mm;height:8mm;padding:0 4mm;border-radius:99px;font:700 7.2pt var(--head);border:1px solid var(--line);background:#fff;box-shadow:var(--soft);color:var(--ink);white-space:nowrap}
.c-btn.p{border:0;background:var(--brand);color:#fff;box-shadow:var(--clay)}.c-btn.sm{height:6.4mm;padding:0 3mm;font-size:6.6pt}.c-btn.dis{opacity:.5}
.c-btn.ic{width:8mm;padding:0;justify-content:center}
.c-chip{display:inline-flex;align-items:center;height:6.4mm;padding:0 3mm;border-radius:99px;border:1px solid var(--line);background:#fff;font:600 6.6pt var(--body)}
.c-chip.on{background:#efeaff;border-color:#d9d2ff;color:#5b21b6}
.c-badge{display:inline-flex;align-items:center;gap:.8mm;padding:.4mm 2.2mm;border-radius:99px;font:700 6pt var(--body);background:#f4f2ff;color:#525c70}
.c-badge.g{background:#dcfce7;color:#15803d}.c-badge.v{background:#efeaff;color:#5b21b6}.c-badge.o{background:#fef3c7;color:#b45309}.c-badge.r{background:#fee2e2;color:#b91c1c}.c-badge.b{background:#e6efff;color:#1d4ed8}
.c-in{height:8.4mm;border-radius:3mm;border:1px solid var(--line);display:flex;align-items:center;padding:0 3mm;font:500 7pt var(--body);color:#94a3b8;background:#fff}
.c-in.f{border-color:#5b3df0;box-shadow:0 0 0 1.2mm rgba(109,74,255,.14);color:var(--ink)}.c-in.e{border-color:#dc2626}
.c-lbl{font:700 6.4pt var(--body);color:#525c70;margin:2mm 0 1mm}
.c-search{display:flex;align-items:center;gap:2mm;height:11mm;padding:0 1.4mm 0 4mm;border-radius:99px;border:1px solid var(--line);background:#fff;box-shadow:0 14px 30px -16px rgba(31,27,75,.25);font:500 7pt var(--body);color:#94a3b8}
.c-sug{margin-top:1.6mm;border:1px solid var(--line);border-radius:4mm;padding:1.4mm;background:#fff;box-shadow:0 14px 30px -16px rgba(31,27,75,.25)}
.c-sug div{display:flex;justify-content:space-between;padding:1.4mm 2.4mm;border-radius:2.4mm;font:600 6.8pt var(--body)}.c-sug div:first-child{background:#f4f2ff;color:#5b3df0}.c-sug small{color:#94a3b8;font-weight:500}
.c-tog{width:9mm;height:5mm;border-radius:99px;background:#6d4aff;position:relative;display:inline-block}.c-tog:after{content:"";position:absolute;right:.6mm;top:.6mm;width:3.8mm;height:3.8mm;border-radius:50%;background:#fff}
.c-tog.off{background:#e2e5ef}.c-tog.off:after{right:auto;left:.6mm}
.c-tabs{display:inline-flex;gap:.6mm;padding:.8mm;border-radius:99px;background:#f4f2ff;border:1px solid var(--line)}.c-tabs span{padding:1mm 3mm;border-radius:99px;font:700 6.6pt var(--body);color:#525c70}.c-tabs span.on{background:#fff;color:#5b3df0;box-shadow:var(--soft)}
.c-card{border:1px solid var(--line);border-radius:5mm;background:#fff;box-shadow:var(--soft);padding:3.4mm}
.ico{width:9mm;height:9mm;border-radius:3mm;display:grid;place-items:center;font:800 7pt var(--head);box-shadow:inset 0 -2px 0 rgba(76,29,149,.10),inset 0 1px 0 rgba(255,255,255,.7)}
.t-v{background:#efeaff;color:#5b21b6}.t-b{background:#e6efff;color:#1d4ed8}.t-g{background:#dcfce7;color:#15803d}.t-a{background:#fef3c7;color:#b45309}.t-p{background:#fce7f3;color:#be185d}.t-o{background:#ffedd5;color:#c2410c}
.c-tool{display:grid;grid-template-columns:auto 1fr;gap:.6mm 3mm;align-items:start}.c-tool .ico{grid-row:span 2}.c-tool b{font:700 7.6pt var(--head)}.c-tool span{font-size:6.6pt;color:#525c70;line-height:1.4}
.c-faq{border:1px solid var(--line);border-radius:3.4mm;padding:2.2mm 3mm;font:700 7pt var(--head);display:flex;justify-content:space-between;margin-bottom:1.4mm;background:#fff}
.c-faq.open{background:#f4f2ff;border-color:#d9d2ff;display:block}.c-faq.open p{font:500 6.6pt var(--body);color:#525c70;margin-top:1mm}
.c-ad{border:1px dashed #c4b5fd;border-radius:3mm;background:repeating-linear-gradient(135deg,#fff 0 2mm,#f4f2ff 2mm 4mm);display:grid;place-items:center;font:700 6.2pt var(--head);color:#5b21b6;letter-spacing:.08em;text-transform:uppercase}
.c-drop{border:2px dashed #cfc6ff;border-radius:4mm;background:#f4f2ff;display:grid;place-items:center;text-align:center;padding:4mm;font:700 7pt var(--head)}.c-drop small{display:block;font:500 6.2pt var(--body);color:#525c70}
.sk{border-radius:2mm;background:linear-gradient(90deg,#f4f2ff,#eceaf8,#f4f2ff);height:3mm;margin-bottom:1.4mm}
.band{border-radius:5mm;background:var(--brand);color:#fff;padding:4mm;box-shadow:var(--clay)}
.band b{font:800 9pt var(--head);display:block}.band span{font-size:6.6pt;color:#e0e7ff}
.dot{display:inline-block;width:2mm;height:2mm;border-radius:50%;margin-right:1.4mm;vertical-align:middle}
.k{display:grid;grid-template-columns:repeat(3,1fr);gap:3mm}
.done{color:#15803d;font-weight:700}.next{color:#b45309;font-weight:700}
"""

def foot(n, title):
    return f'<div class="foot"><span>QuickToolBox by NumSkillz · UI Design v2 · {title}</span><span>{n}</span></div>'

def browser(img, url, h=None, style=''):
    hs = f'style="height:{h}mm"' if h else ''
    return f'<div class="browser" style="{style}"><div class="bar"><i></i><i></i><i></i><span>{url}</span></div><div class="crop" {hs}><img src="img/{img}.jpg" style="width:100%;height:auto"></div></div>'

def phone(img, h, w=52):
    return f'<div class="phone" style="width:{w}mm"><div class="crop" style="height:{h}mm"><img src="img/{img}.jpg" style="width:100%;height:auto"></div></div>'

pages = []
P = pages.append

# 1 cover
P(f'''<section class="page cover">
<div class="logo"><span class="lm">Q</span>QuickToolBox <span style="font-weight:600;opacity:.8;font-size:10pt">by NumSkillz</span></div>
<h1>UI Design v2: one clean, calm tools site</h1>
<p class="lead">"Clay-Minimal": the NumSkillz design language applied to QuickToolBox. White cards on a soft page, one violet brand gradient, clay depth only on things you can press. Built, tested and screenshotted from the real site.</p>
<img class="shot" src="img/home-hero.jpg"><img class="ph" src="img/home-mobile-1.jpg">
<div class="meta"><div><b>Version</b>2.0 · Dec 2026</div><div><b>Branch</b>redesign/v2</div><div><b>Covers</b>Tokens · 20 components · 12 screens</div><div><b>Family</b>NumSkillz v3 Clay-Minimal</div></div>
</section>''')

# 2 style choice
styles = [
 ('Maximalism', 'Loud colour, many cards, dense finance UI.', 'Too busy for a tools site: the tool must be the hero.', ''),
 ('Claymorphism', 'Soft 3D tiles, pastel icons, friendly.', 'TAKEN for icon tiles, primary button and the link-page band. Matches the NumSkillz learner app.', 'pick'),
 ('Minimalism', 'Lots of white space, one accent, clear type.', 'TAKEN for layout, cards, text and tool screens: fastest to read and to load.', 'pick'),
 ('Glassmorphism', 'Frosted panels over colour.', 'Used only for the sticky header, menus and search suggestions. Hurts contrast if overused.', ''),
 ('Neumorphism', 'Grey on grey, double shadows.', 'This was v1. Low contrast, every block looks the same, so the page felt messy. REMOVED.', ''),
 ('Skeuomorphism', 'Real-world knobs and textures.', 'Heavy and slow; not right for quick tasks.', ''),
 ('Brutalism', 'Hard borders, loud type.', 'Strong for fashion, wrong mood for students and small shops.', ''),
]
cards = ''.join(f'<div class="style {c}"><b>{n}</b>{d}<div class="verdict" style="color:{"#5b21b6" if c else "#64748b"}">{v}</div></div>' for n, d, v, c in styles)
P(f'''<section class="page"><div class="eb">01 · Direction</div><h2 class="pt">Why "Clay-Minimal" out of the 7 styles</h2>
<p class="lead">You shared seven style boards. QuickToolBox must feel like part of NumSkillz and must stay fast and clear on a phone, so v2 mixes two of them and keeps the rest out.</p>
<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:3mm;margin-top:5mm">{cards}
<div class="style pick" style="background:var(--brand);color:#fff;border:0"><b style="color:#fff">Result: Clay-Minimal</b>Minimal layout + clay accents = the same family as numskillz.in and the NumSkillz LMS (same violet gradient, same fonts, same icon tiles).</div></div>
<div class="row" style="margin-top:5mm">
<div class="panel grow"><h3>What made v1 look messy</h3><ul><li>Blue-grey neumorphism: page, cards and buttons were the same colour, so nothing stood out.</li><li>Seven links in the top bar and four buttons beside them.</li><li>Every block had the same heavy double shadow.</li><li>Teal accent, unrelated to the NumSkillz brand.</li></ul></div>
<div class="panel grow tint"><h3>The v2 rules</h3><ul><li>White cards on a soft #f6f6fb page, thin borders, light shadow.</li><li>One brand gradient (#6d4aff → #4f7cff) for the main action only.</li><li>Each category has its own pastel icon colour, so you find things by colour.</li><li>Top bar: Tools menu, Link page, Guides, About. Nothing else.</li></ul></div>
<div class="panel grow"><h3>Shared with NumSkillz v3</h3><ul><li>Fonts: Plus Jakarta Sans (headings), Inter (text).</li><li>Brand gradient, violet scale, clay shadow.</li><li>Dark footer #0f1023 with "A NumSkillz product".</li><li>Same radius scale and pill buttons.</li></ul></div>
</div>{foot(2,'Direction')}</section>''')

# 3 audit mapping
rows = [
 ('Category cards with icons', 'Home "Tools by category": six cards, pastel icon per category, tool count', 'done'),
 ('Recently used tools', '"Continue where you left off" row; saved only in the visitor\'s browser', 'done'),
 ('Search suggestions + typo tolerance', 'Live suggestions; "pfd to jgp" still finds PDF to JPG; photo→image, loan→EMI', 'done'),
 ('Messy navigation', 'Tools mega menu (all categories and top tools), 3 links, one primary button', 'done'),
 ('Clear tool page: instructions, related tools', 'Header card (icon, H1, Free / Private / Updated badges) + sidebar of related tools and guides', 'done'),
 ('Last-updated date', 'Shown in the tool header, on every guide card and under each guide', 'done'),
 ('Internal links for SEO', 'Footer lists every category and popular tool; related tools fill up to 5 per page', 'done'),
 ('Mobile layout', 'Checked at 375-390 px: no sideways scroll, full-screen menu, three-column category tiles, simple popular list', 'done'),
 ('Ads that do not look like buttons', 'Ad slots sit between sections, never next to Compress / Download buttons', 'done'),
 ('Trending tools', 'Popular tools grid; ordering by real usage after 2 weeks of GA4 data', 'next'),
 ('GA4 events (tool_open, tool_complete, download, copy_result, search_tool, guide_read)', 'Done: sent only after consent, no file names or values', 'done'),
 ('Screenshots and before/after examples per tool', 'Content task in Admin → Tools → Guide', 'next'),
]
tr = ''.join(f'<tr><td>{a}</td><td>{b}</td><td class="{c}">{"Done in v2" if c=="done" else "Next"}</td></tr>' for a, b, c in rows)
P(f'''<section class="page"><div class="eb">02 · Audit to design</div><h2 class="pt">Every audit point, and where v2 answers it</h2>
<p class="lead">The website audit you pasted asked for clearer discovery, better tool pages, SEO depth and AdSense-safe layouts. This is the checklist v2 was built against.</p>
<div class="panel" style="margin-top:4mm;padding:0;overflow:hidden"><table><thead><tr><th style="width:30%">Audit point</th><th>Design answer</th><th style="width:13%">Status</th></tr></thead><tbody>{tr}</tbody></table></div>
{foot(3,'Audit')}</section>''')

# 4 tokens
sw = [('#6d4aff','Brand 1','buttons, links'),('#4f7cff','Brand 2','gradient end'),('#5b3df0','Accent text','4.9:1 on white'),('#0f172a','Ink','headings, text'),('#525c70','Muted','secondary text'),('#e6e8f2','Line','borders'),('#f6f6fb','Page','background'),('#f4f2ff','Surface 2','wells, hover'),('#15803d','Success','free, done'),('#b45309','Warning','pending'),('#dc2626','Danger','errors'),('#0f1023','Footer','dark footer')]
swh = ''.join(f'<div><div class="sw" style="background:{c}"></div><div class="swl">{n}<small>{c} · {u}</small></div></div>' for c, n, u in sw)
tones = [('t-g','Finance','green'),('t-b','Image','blue'),('t-p','PDF','pink'),('t-a','Text','amber'),('t-o','Student','orange'),('t-v','QR code','violet')]
toneh = ''.join(f'<div style="display:flex;align-items:center;gap:2mm"><span class="ico {c}">{n[0]}</span><span class="small"><b style="color:var(--ink)">{n}</b><br>data-tone="{t}"</span></div>' for c, n, t in tones)
P(f'''<section class="page"><div class="eb">03 · Tokens</div><h2 class="pt">Colour, type, shape and depth</h2>
<p class="lead">All values live in <code>src/styles/clay.css</code> as CSS variables. Change a token once and the whole site and admin follow; dark mode has its own set.</p>
<div class="row" style="margin-top:4mm">
<div class="grow"><div style="display:grid;grid-template-columns:repeat(6,1fr);gap:2.6mm">{swh}</div>
<div class="panel" style="margin-top:4mm"><h3>Category tones (icon tiles)</h3><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:2.6mm">{toneh}</div></div></div>
<div style="width:92mm" class="col">
<div class="panel"><h3>Type</h3>
<div style="font:800 22pt var(--head);letter-spacing:-.03em;line-height:1">Display 50/56</div><div class="small">Plus Jakarta Sans 800 · hero only</div>
<div style="font:800 14pt var(--head);margin-top:2mm">H1 tool 32/38 · H2 26/32</div>
<div style="font:700 10pt var(--head);margin-top:1mm">H3 card 15.5-17</div>
<div style="font:400 8.5pt var(--body);margin-top:1mm;color:#525c70">Body Inter 15/26 · small 13.5/20 · numbers tabular</div></div>
<div class="panel"><h3>Shape and depth</h3><div class="small" style="line-height:1.7">Radius: 10 · 14 · 20 (cards) · 28 (bands) · pill (buttons, chips)<br>Shadow ex-1: soft lift for cards · ex-3: hover lift<br>Clay: primary button, logo, link-page band only<br>Focus: 2px violet ring + 4px glow on inputs<br>Spacing: 4-pt scale (4 8 12 16 24 32 48 64)<br>Motion: 140 / 240 ms, off with reduced motion</div></div>
</div></div>{foot(4,'Tokens')}</section>''')

# 5 components A
P(f'''<section class="page"><div class="eb">04 · Components</div><h2 class="pt">Actions, inputs and search</h2>
<div class="k" style="margin-top:4mm">
<div class="panel"><h3>Buttons</h3><div style="display:flex;flex-wrap:wrap;gap:2mm"><span class="c-btn p">Compress image</span><span class="c-btn">Reset</span><span class="c-btn sm">All tools ›</span><span class="c-btn p dis">Working…</span><span class="c-btn ic">⌕</span><span class="c-btn ic">☾</span></div>
<p class="small" style="margin-top:2.4mm">One primary (gradient + clay) per screen area. Secondary is white with a border. Every button is at least 44 px high on touch screens; icon buttons are round.</p></div>
<div class="panel"><h3>Chips, tabs, badges, toggle</h3><div style="display:flex;flex-wrap:wrap;gap:1.6mm"><span class="c-chip on">All</span><span class="c-chip">Convert</span><span class="c-chip">Resize and shrink</span></div>
<div style="margin:2.4mm 0"><span class="c-tabs"><span class="on">Years</span><span>Months</span></span> &nbsp; <span class="c-tog"></span> <span class="c-tog off"></span></div>
<div style="display:flex;flex-wrap:wrap;gap:1.4mm"><span class="c-badge g">✓ Free</span><span class="c-badge v">Runs in your browser</span><span class="c-badge">Updated 7 Dec 2026</span><span class="c-badge b">New</span><span class="c-badge o">Pending</span><span class="c-badge r">Error</span></div></div>
<div class="panel"><h3>Inputs</h3><div class="c-lbl">Loan amount</div><div class="c-in">Rs 5,00,000</div><div class="c-lbl">Focused</div><div class="c-in f">8.5 %</div><div class="c-lbl">Error</div><div class="c-in e">Enter a number</div><div class="small" style="color:#dc2626;margin-top:.8mm;font-weight:600">Interest must be between 1 and 30.</div></div>
</div>
<div class="row" style="margin-top:4mm">
<div class="panel grow"><h3>Search with suggestions and typo tolerance</h3><div class="c-search"><span>⌕</span><span style="flex:1;color:#0f172a">pfd to jgp</span><span class="c-btn p sm">Search ›</span></div>
<div class="c-sug"><div>PDF to JPG converter <small>Tool</small></div><div>JPG to PDF <small>Tool</small></div><div>How to convert a PDF to JPG on mobile <small>Guide</small></div></div>
<p class="small" style="margin-top:2mm">Matches every word as typed, through common other words (photo → image, loan → EMI) or with one or two typing mistakes. Code: <code>src/lib/find.ts</code>, 5 tests.</p></div>
<div class="panel grow"><h3>File drop zone and states</h3><div class="c-drop">⇪ Drop an image here<small>or browse · JPG, PNG, WebP · stays on your device</small></div>
<div class="row" style="margin-top:2.4mm;gap:3mm"><div class="grow"><div class="small" style="font-weight:700;color:var(--ink)">Loading</div><div class="sk" style="width:90%"></div><div class="sk" style="width:70%"></div><div class="sk" style="width:80%"></div></div>
<div class="grow"><div class="small" style="font-weight:700;color:var(--ink)">Empty</div><div class="small">No tool matches your search.</div></div>
<div class="grow"><div class="small" style="font-weight:700;color:#dc2626">Error</div><div class="small">That file is not a picture. <u>Try again</u></div></div></div></div>
</div>{foot(5,'Components')}</section>''')

# 6 components B
P(f'''<section class="page"><div class="eb">04 · Components</div><h2 class="pt">Cards, content blocks and ad slots</h2>
<div class="row" style="margin-top:4mm">
<div class="col" style="width:88mm">
<div class="c-card"><div class="small" style="font-weight:700;margin-bottom:2mm">Category card</div><span class="ico t-b">▣</span><div style="font:700 9pt var(--head);margin-top:2mm">Image</div><div class="small">resize, compress, converter</div><div style="font:700 6.6pt var(--body);color:#5b3df0;margin-top:1.4mm">9 tools ›</div></div>
<div class="c-card c-tool"><span class="ico t-p">▤</span><b>PDF to JPG <span class="c-badge b">New</span></b><span>Save every PDF page as a JPG picture.</span></div>
<div class="c-card c-tool"><span class="ico t-g">▦</span><b>EMI calculator</b><span>Find your monthly loan payment in seconds.</span></div>
</div>
<div class="col grow">
<div class="c-card"><div class="small" style="font-weight:700;margin-bottom:2mm">Guide card</div><div style="height:16mm;border-radius:3mm;background:linear-gradient(135deg,#efeaff,#e6efff)"></div><div style="margin-top:2mm"><span class="c-badge v">Guides</span></div><div style="font:700 8pt var(--head);margin-top:1mm">NumSkillz Tools: every free online tool</div><div class="small">2 min read · Updated 7 Dec 2026</div></div>
<div class="band"><span style="color:#fde68a;font:800 6pt var(--head);letter-spacing:.14em">NEW · LINK PAGE</span><b>One link and one QR code for everything</b><span>Brand band: one per page, white button inside.</span></div>
</div>
<div class="col grow">
<div class="panel" style="padding:3mm"><h3 style="font-size:8.5pt">FAQ (with FAQPage schema)</h3><div class="c-faq open">Are the tools really free?<p>Yes. Every tool here is free to use with no sign-up.</p></div><div class="c-faq">Do you upload my files? <span>⌄</span></div><div class="c-faq">Can I rely on the calculators? <span>⌄</span></div></div>
<div class="panel" style="padding:3mm"><h3 style="font-size:8.5pt">Ad slot (AdSense)</h3><div class="c-ad" style="height:14mm">Advertisement</div><p class="small" style="margin-top:1.4mm">Labelled, dashed only while empty. Never inside the tool card or next to Download / Compress.</p></div>
</div></div>
<div class="row" style="margin-top:4mm"><div class="panel grow"><h3>Mini list (sidebar)</h3><div class="c-tool" style="gap:.4mm 2.4mm"><span class="ico t-b" style="width:7mm;height:7mm">▣</span><b>Image resizer</b><span>Change width and height without uploading.</span></div></div>
<div class="panel grow"><h3>Breadcrumbs</h3><div class="small">Home › Image › <b style="color:var(--ink)">Image compressor</b></div><p class="small">With BreadcrumbList schema on every tool and category page.</p></div>
<div class="panel grow"><h3>Recently used</h3><div style="display:flex;gap:1.6mm"><span class="c-chip"><span class="ico t-v" style="width:4.6mm;height:4.6mm;border-radius:50%;margin-right:1.2mm"></span>QR code</span><span class="c-chip"><span class="ico t-g" style="width:4.6mm;height:4.6mm;border-radius:50%;margin-right:1.2mm"></span>EMI</span></div></div></div>
{foot(6,'Components')}</section>''')

# 7 home desktop
P(f'''<section class="page"><div class="eb">05 · Screens</div><h2 class="pt">Home · desktop</h2>
<div class="row" style="margin-top:3mm"><div style="width:178mm">{browser('home-top','quicktoolbox.numskillz.in',140)}</div>
<div class="grow notes"><ul>
<li><b>Hero:</b> one headline, one line with "NumSkillz Tools" for brand search, the search box, five popular chips and four trust points.</li>
<li><b>Right side:</b> three small floating tool cards show what the site does without words (hidden on phones).</li>
<li><b>Tools by category:</b> six colour-coded cards with real tool counts from the database.</li>
<li><b>Popular tools:</b> compact cards, icon colour = category.</li>
<li><b>Header:</b> sticky, frosted, logo + "by NumSkillz", Tools menu, 3 links, search, dark mode, My account.</li>
<li><b>Ad slot A</b> (home-top) sits after categories, away from the search box.</li></ul></div></div>{foot(7,'Home')}</section>''')

P(f'''<section class="page"><div class="eb">05 · Screens</div><h2 class="pt">Home · lower half and Tools menu</h2>
<div class="row" style="margin-top:3mm"><div style="width:128mm">{browser('home-bottom','quicktoolbox.numskillz.in',150)}</div>
<div class="grow col"><div>{browser('mega-menu','Tools menu open',72)}</div>
<div class="notes"><ul><li><b>Link page band:</b> the only gradient block on the page, so it stands out.</li><li><b>Tutorial, Why, Guides, FAQ</b> follow in one rhythm: kicker, title, grid.</li><li><b>Tools mega menu:</b> every category with its first four tools and a "See all tools" button. Closes on Esc, outside click and page change.</li></ul></div></div></div>{foot(8,'Home')}</section>''')

# 9 mobile
P(f'''<section class="page"><div class="eb">05 · Screens</div><h2 class="pt">Home · mobile (390 px)</h2>
<div class="row" style="margin-top:3mm;align-items:flex-start">{phone('home-mobile-1',112)}{phone('home-mobile-2',112)}{phone('menu-mobile',112)}{phone('home-mobile-foot',112)}
<div class="grow notes"><ul><li><b>Simple, app-like home (v2.1):</b> short headline and one-line intro, one search box, popular tools in a single swipe row.</li><li><b>Categories:</b> three icon tiles per row, name and count only.</li><li><b>Popular tools:</b> one clean list, name only, six items.</li><li><b>Hidden on phones:</b> floating hero cards, trust row, tutorial video, "Why" cards, guide covers.</li><li><b>Menu:</b> full-screen plain list with search, categories (colour icon and count), links and My account.</li><li>Checked at 375 px: page width stays 375, no sideways scroll, tap targets 44 px.</li></ul></div></div>{foot(9,'Mobile')}</section>''')

# 10 tool page
P(f'''<section class="page"><div class="eb">05 · Screens</div><h2 class="pt">Tool page · the most important template</h2>
<div class="row" style="margin-top:3mm"><div style="width:170mm">{browser('tool-desktop','/image/compress-image/',140)}</div>
<div class="grow notes"><ul>
<li><b>Header card:</b> colour icon, H1 (keyword), one-line promise with brand, badges Free · Runs in your browser · Updated date.</li>
<li><b>Ad slot A</b> under the header, then the tool. The tool card fills the main column.</li>
<li><b>Guide below the tool:</b> how it works, steps, tips, limits, privacy, worked example, FAQ (schema).</li>
<li><b>Sidebar (sticky):</b> related tools (up to 5, filled from the same category), matching guides, link to the category.</li>
<li><b>Ad slots B and C</b> between guide sections, never beside buttons.</li>
<li>Every visit is remembered for "Recently used" (in the browser only).</li></ul></div></div>{foot(10,'Tool page')}</section>''')

P(f'''<section class="page"><div class="eb">05 · Screens</div><h2 class="pt">Tool page · calculator, QR and mobile</h2>
<div class="row" style="margin-top:3mm"><div class="col" style="width:112mm">{browser('emi-desktop','/finance/emi-calculator/',66)}{browser('qr-desktop','/qr-code/qr-code-generator/',66)}</div>
{phone('tool-mobile',140,58)}
<div class="grow notes"><ul><li>Same template for every tool type: calculators show the result card and donut beside the inputs; QR shows the live preview.</li><li>On phones the sidebar moves under the guide, the header badges wrap, and the tool comes first.</li><li>Tool inputs keep their own logic; only the look changed, so all 46 formula and component tests still pass.</li></ul></div></div>{foot(11,'Tool page')}</section>''')

# 12 category + search
P(f'''<section class="page"><div class="eb">05 · Screens</div><h2 class="pt">Category page and search</h2>
<div class="row" style="margin-top:3mm"><div class="grow">{browser('category-desktop','/image/',100)}<div class="cap">Category: header card with count, own search, group chips, tool grid, guides, "what each tool does".</div></div>
<div class="grow">{browser('search-fuzzy','/search/?q=pfd to jgp',100)}<div class="cap">Search page: the typo "pfd to jgp" still finds PDF to JPG first.</div></div></div>{foot(12,'Category and search')}</section>''')

# 13 blog
P(f'''<section class="page"><div class="eb">05 · Screens</div><h2 class="pt">Guides (blog)</h2>
<div class="row" style="margin-top:3mm"><div class="grow">{browser('blog-list','/blog/',100)}<div class="cap">Guide list.</div></div>
<div class="grow">{browser('blog-post','/blog/numskillz-tools/',100)}<div class="cap">Guide page: title, author and date, table of contents, body with internal links, FAQ.</div></div></div>{foot(13,'Guides')}</section>''')

# 14 dark + admin
P(f'''<section class="page"><div class="eb">05 · Screens</div><h2 class="pt">Dark mode and admin</h2>
<div class="row" style="margin-top:3mm"><div class="grow">{browser('home-dark','dark mode',95)}<div class="cap">Dark mode: deep navy page, same tones, lighter violet accent. Follows the phone setting; the moon button switches it.</div></div>
<div class="grow">{browser('admin-dash','/admin/dashboard/',95)}<div class="cap">Admin uses the same tokens, so every admin screen (tools, posts, ads, settings) moves to v2 automatically.</div></div></div>{foot(14,'Dark mode and admin')}</section>''')

# 15 seo + adsense + next
P(f'''<section class="page"><div class="eb">06 · Rules</div><h2 class="pt">SEO, AdSense and accessibility rules built into the design</h2>
<div class="k" style="margin-top:4mm">
<div class="panel"><h3>SEO</h3><ul><li>One H1 per page; tool H1 = main keyword.</li><li>"NumSkillz Tools" and "by NumSkillz" visible in hero, header, tool pages and footer.</li><li>Footer and sidebar give every page 10+ internal links.</li><li>Schema kept: WebSite, Organization, WebApplication, BreadcrumbList, FAQPage, Article, ItemList.</li><li>Fonts self-hosted by Next, so no extra request and better speed.</li></ul></div>
<div class="panel"><h3>AdSense-safe layout</h3><ul><li>Ads only in the slots: home top/middle/bottom, tool top/middle/bottom, category top/bottom, footer.</li><li>Never inside a tool card or beside a Download, Compress or Calculate button.</li><li>Labelled "Advertisement"; held until the visitor accepts cookies.</li><li>Ad slots are set in Admin → Ads (dynamic, not hard-coded).</li></ul></div>
<div class="panel"><h3>Accessibility</h3><ul><li>Text contrast 4.5:1 or more (accent #5b3df0 on white).</li><li>Visible violet focus ring on every control.</li><li>Skip link, labelled search, Esc closes menus.</li><li>Motion off with "reduce motion".</li><li>High-contrast mode adds borders.</li></ul></div></div>
<div class="panel tint" style="margin-top:4mm"><h3>Next steps (not in this build)</h3><ul><li><b>Done in this build:</b> GA4 events after consent, fuzzy search, recent tools, broken guide links fixed.</li><li><b>Trending:</b> order "Popular tools" by real usage once events run for 2 weeks.</li><li><b>Per tool content:</b> screenshot and a before/after example for the top 10 tools (Admin → Tools → Guide).</li><li><b>Search Console:</b> after deploy, submit the sitemap and inspect the top tool pages.</li></ul></div>
{foot(15,'Rules')}</section>''')

html = f'<!doctype html><html lang="en"><head><meta charset="utf-8"><title>QuickToolBox UI Design v2</title><style>{CSS}</style></head><body>{"".join(pages)}</body></html>'
Path(__file__).with_name('QuickToolBox-UI-Design-v2.html').write_text(html, encoding='utf-8')
print(len(pages), 'pages')
