"""Draws the logo ideas as app icons (SVG, ready for Figma) and one comparison sheet.

Run `python logo_options.py` inside this folder.
"""
from build import ACCENT, BRAND1, BRAND2, OUT, mark

FOLDER = OUT / "logo-options"
# userSpaceOnUse: cut-outs painted with the gradient line up with the background behind them.
GRAD = (f'<defs><linearGradient id="bg" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="512" y2="512">'
        f'<stop offset="0" stop-color="{BRAND1}"/><stop offset="1" stop-color="{BRAND2}"/></linearGradient></defs>')


def snap_q():
    return mark(102, 102, 308)


def bolt_q():
    bolt = "292,232 232,338 290,338 266,432 392,292 326,292 354,232"
    return ('<circle cx="246" cy="242" r="124" fill="none" stroke="#fff" stroke-width="60"/>'
            f'<polygon points="{bolt}" fill="url(#bg)" stroke="url(#bg)" stroke-width="34" stroke-linejoin="round"/>'
            f'<polygon points="{bolt}" fill="{ACCENT}" stroke="{ACCENT}" stroke-width="8" stroke-linejoin="round"/>')


def open_box():
    spark = "256,66 276,140 350,160 276,180 256,262 236,180 162,160 236,140"
    return ('<polygon points="256,200 392,276 256,352 120,276" fill="#2E2185"/>'
            '<polygon points="120,276 256,352 256,452 120,376" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="10" stroke-linejoin="round"/>'
            '<polygon points="392,276 256,352 256,452 392,376" fill="#CFC6FF" stroke="#CFC6FF" stroke-width="10" stroke-linejoin="round"/>'
            f'<polygon points="{spark}" fill="{ACCENT}" stroke="{ACCENT}" stroke-width="10" stroke-linejoin="round"/>')


def tool_case():
    return ('<rect x="188" y="100" width="136" height="120" rx="40" fill="none" stroke="#fff" stroke-width="36"/>'
            '<rect x="86" y="166" width="340" height="256" rx="64" fill="#fff"/>'
            '<rect x="86" y="262" width="340" height="18" fill="url(#bg)"/>'
            f'<polygon points="282,196 198,312 250,312 230,400 316,280 264,280" fill="{ACCENT}" stroke="url(#bg)" '
            'stroke-width="20" stroke-linejoin="round" paint-order="stroke"/>')


def swift_q():
    lines = "".join(f'<path d="M{x} {y}h{w}" stroke="#fff" stroke-width="30" stroke-linecap="round" opacity="{o}"/>'
                    for x, y, w, o in ((92, 190, 52, .55), (66, 256, 72, 1), (80, 322, 46, .55)))
    return (lines + '<g transform="translate(45 0) skewX(-10)">'
            '<rect x="200" y="138" width="194" height="232" rx="92" fill="none" stroke="#fff" stroke-width="56"/>'
            f'<path d="M340 312L420 398" stroke="url(#bg)" stroke-width="92" stroke-linecap="round"/>'
            f'<path d="M340 312L420 398" stroke="{ACCENT}" stroke-width="54" stroke-linecap="round"/></g>')


OPTIONS = [
    ("A", "snap-q", "Snap Q", "Four tools snap into a Q", snap_q),
    ("B", "bolt-q", "Bolt Q", "Q with a quick lightning tail", bolt_q),
    ("C", "open-box", "Spark Box", "A toolbox opening with a spark", open_box),
    ("D", "tool-case", "Quick Case", "A tool case with a bolt latch", tool_case),
    ("E", "swift-q", "Swift Q", "A Q moving fast", swift_q),
]


def icon(draw, radius):
    return f'<rect width="512" height="512" rx="{radius}" fill="url(#bg)"/>{draw()}'


def main():
    FOLDER.mkdir(exist_ok=True)
    cells = []
    for i, (letter, slug, name, why, draw) in enumerate(OPTIONS):
        (FOLDER / f"{letter}-{slug}.svg").write_text(
            f'<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">{GRAD}{icon(draw, 144)}</svg>',
            encoding="utf-8")
        x = 40 + i * 280
        label = 'font-family="Segoe UI, sans-serif" text-anchor="middle"'
        cells.append(
            f'<svg x="{x}" y="40" width="240" height="240" viewBox="0 0 512 512">{icon(draw, 144)}</svg>'
            f'<text x="{x + 120}" y="326" {label} font-size="26" font-weight="700" fill="#0F172A">{letter}. {name}</text>'
            f'<text x="{x + 120}" y="354" {label} font-size="15" fill="#525C70">{why}</text>'
            # how it looks on a phone: round and small
            f'<svg x="{x + 54}" y="386" width="72" height="72" viewBox="0 0 512 512">{icon(draw, 256)}</svg>'
            f'<svg x="{x + 150}" y="404" width="36" height="36" viewBox="0 0 512 512">{icon(draw, 144)}</svg>')
    (FOLDER / "compare.svg").write_text(
        f'<svg xmlns="http://www.w3.org/2000/svg" width="1440" height="500" viewBox="0 0 1440 500">{GRAD}'
        f'<rect width="1440" height="500" fill="#F6F6FB"/>{"".join(cells)}</svg>', encoding="utf-8")
    print("logo options written to", FOLDER)


if __name__ == "__main__":
    main()
