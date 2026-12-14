"""Builds the QuickToolBox Android design: logo, app icon, screens, opening animation.

Run `python build.py` inside this folder. Every SVG imports into Figma as editable layers
(drag the files onto the canvas). Change a colour or a text here and run it again.
"""
from pathlib import Path
from xml.sax.saxutils import escape

OUT = Path(__file__).parent
W, H = 412, 915  # Android "large phone" frame in dp
HEAD, BODY = "Plus Jakarta Sans", "Inter"

BRAND1, BRAND2, ACCENT = "#6D4AFF", "#4F7CFF", "#FBBF24"
LIGHT = dict(page="#F6F6FB", card="#FFFFFF", soft="#F4F2FF", text="#0F172A", muted="#525C70",
             line="#E6E8F2", primary="#5B3DF0", tint="#EFEAFF")
DARK = dict(page="#0C0E1D", card="#151A30", soft="#1C2140", text="#E9EBF8", muted="#A6ACC9",
            line="#262C4D", primary="#A78BFA", tint="#2A2356")
# Category colours: (tile background, icon)
TONES = {"violet": ("#EFEAFF", "#5B21B6"), "blue": ("#E6EFFF", "#1D4ED8"), "green": ("#DCFCE7", "#15803D"),
         "amber": ("#FEF3C7", "#B45309"), "pink": ("#FCE7F3", "#BE185D"), "orange": ("#FFEDD5", "#C2410C")}

ICONS = {
    "home": "M4 11l8-7 8 7M6 10v9h12v-9", "grid": "M5 5h5v5H5zM14 5h5v5h-5zM5 14h5v5H5zM14 14h5v5h-5z",
    "qr": "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h3v3h-3zM20 14v6h-4", "book": "M5 5a2 2 0 012-2h12v16H7a2 2 0 00-2 2zM5 19V5",
    "user": "M12 12a4 4 0 100-8 4 4 0 000 8zM5 20c1-4 4-6 7-6s6 2 7 6", "search": "M11 18a7 7 0 100-14 7 7 0 000 14zM20 20l-4-4",
    "image": "M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15.5 9h.1", "file": "M7 3h7l4 4v14H7zM14 3v4h4M10 13h5M10 17h5",
    "rupee": "M8 5h9M8 9h9M8 5c8 0 8 8 0 8l7 7", "text": "M5 6h14M12 6v13M9 19h6", "cap": "M3 9l9-4 9 4-9 4zM7 11v5c3 2 7 2 10 0v-5",
    "back": "M15 5l-7 7 7 7M8 12h12", "right": "M9 6l6 6-6 6", "upload": "M12 16V5M7 10l5-5 5 5M5 20h14",
    "download": "M12 4v11M7 11l5 5 5-5M5 20h14", "share": "M8 12l8-5M8 12l8 5M6 14a2 2 0 100-4 2 2 0 000 4zM18 8a2 2 0 100-4 2 2 0 000 4zM18 20a2 2 0 100-4 2 2 0 000 4z",
    "check": "M5 12.5l4.5 4.5L19 7", "shield": "M12 3l7 3v6c0 5-3 8-7 9-4-1-7-4-7-9V6z", "plus": "M12 5v14M5 12h14",
    "phone": "M6 3h4l2 5-3 2c1 3 2 4 5 5l2-3 5 2v4c0 1-1 2-2 2C10 20 4 14 4 5c0-1 1-2 2-2z",
    "chat": "M4 20l1-4a8 8 0 113 3z", "pin": "M12 21s7-6 7-11a7 7 0 10-14 0c0 5 7 11 7 11zM12 12a2 2 0 100-4 2 2 0 000 4z",
    "bell": "M6 10a6 6 0 0112 0c0 6 2 7 2 7H4s2-1 2-7M10 20h4", "moon": "M20 14A8 8 0 1110 4a7 7 0 0010 10z",
    "star": "M12 4l2.5 5 5.5.8-4 4 1 5.5-5-2.6-5 2.6 1-5.5-4-4 5.5-.8z",
}


# ---------- small drawing helpers ----------
def rect(x, y, w, h, fill, r=0, stroke=None, extra=""):
    s = f' stroke="{stroke}"' if stroke else ""
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{fill}"{s}{extra}/>'


def text(x, y, value, size=14, fill="#0F172A", weight=400, font=BODY, anchor="start"):
    return (f'<text x="{x}" y="{y}" font-family="{font}" font-size="{size}" font-weight="{weight}" '
            f'fill="{fill}" text-anchor="{anchor}">{escape(value)}</text>')


def icon(name, x, y, color, size=24, width=1.9):
    k = size / 24
    return (f'<g id="icon-{name}" transform="translate({x} {y}) scale({k})" fill="none" stroke="{color}" '
            f'stroke-width="{width}" stroke-linecap="round" stroke-linejoin="round"><path d="{ICONS[name]}"/></g>')


def group(name, *parts):
    return f'<g id="{name}">{"".join(parts)}</g>'


# ---------- the logo ----------
def rounded(x, y, size, tl, tr, br, bl):
    """A square with its own radius on every corner, as a path."""
    r, b = x + size, y + size
    return (f"M{x + tl} {y}H{r - tr}A{tr} {tr} 0 0 1 {r} {y + tr}V{b - br}A{br} {br} 0 0 1 {r - br} {b}"
            f"H{x + bl}A{bl} {bl} 0 0 1 {x} {b - bl}V{y + tl}A{tl} {tl} 0 0 1 {x + tl} {y}Z")


# "Snap Q": four tool tiles make a round Q; the amber tile steps out to become its tail. 108x108 grid.
TILES = {
    "tl": rounded(33, 33, 19, 15, 4, 4, 4),
    "tr": rounded(56, 33, 19, 4, 15, 4, 4),
    "bl": rounded(33, 56, 19, 4, 4, 4, 15),
    "br": rounded(59, 59, 19, 9, 5, 7, 5),
}


def mark(x, y, size, colors=("#FFFFFF", "#FFFFFF", "#FFFFFF", ACCENT), box=(30, 30, 51, 51)):
    """The four tiles, fitted into a size x size square."""
    k = size / box[2]
    paths = "".join(f'<path id="tile-{n}" d="{d}" fill="{c}"/>' for (n, d), c in zip(TILES.items(), colors))
    return f'<g id="logo-mark" transform="translate({x - box[0] * k} {y - box[1] * k}) scale({k})">{paths}</g>'


GRADIENT = (f'<defs><linearGradient id="brand" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="{BRAND1}"/>'
            f'<stop offset="1" stop-color="{BRAND2}"/></linearGradient></defs>')


def app_icon(x, y, size, radius=None):
    radius = size * .28 if radius is None else radius
    return group("app-icon", rect(x, y, size, size, "url(#brand)", radius), mark(x + size * .2, y + size * .2, size * .6))


def svg(name, w, h, *parts, folder="screens"):
    path = OUT / folder / f"{name}.svg"
    path.parent.mkdir(exist_ok=True)
    path.write_text(f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}">'
                    f'{GRADIENT}{"".join(parts)}</svg>', encoding="utf-8")


# ---------- shared screen parts ----------
def status(color):
    return group("status-bar", text(24, 30, "9:41", 13, color, 600),
                 rect(330, 20, 16, 10, color, 2), rect(352, 20, 10, 10, color, 5), rect(368, 19, 22, 12, "none", 3, color),
                 rect(370, 21, 15, 8, color, 1.5))


def gesture(color):
    return rect(150, 899, 112, 4, color, 2)


def nav(c, active):
    items = [("home", "Home"), ("grid", "Tools"), ("qr", "Create"), ("book", "Blogs"), ("user", "Me")]
    out = [rect(0, 819, W, 96, c["card"]), rect(0, 819, W, 1, c["line"])]
    for i, (ic, label) in enumerate(items):
        cx, on = 41 + i * 82.5, label == active
        if on:
            out.append(rect(cx - 30, 831, 60, 32, c["tint"], 16))
        col = c["primary"] if on else c["muted"]
        out += [icon(ic, cx - 12, 835, col), text(cx, 882, label, 12, col, 700 if on else 500, anchor="middle")]
    return group("bottom-nav", *out, gesture(c["muted"]))


def topbar(c, title, sub=None, back=True):
    out = []
    x = 20
    if back:
        out += [rect(16, 50, 44, 44, c["card"], 22, c["line"]), icon("back", 26, 60, c["text"])]
        x = 74
    out.append(text(x, 70 if sub else 79, title, 20, c["text"], 800, HEAD))
    if sub:
        out.append(text(x, 90, sub, 12.5, c["muted"]))
    return group("app-bar", *out)


def button(y, label, c=None, x=20, w=372, ic=None, filled=True):
    fill, col = ("url(#brand)", "#FFFFFF") if filled else (c["card"], c["text"])
    cx = x + w / 2 + (12 if ic else 0)
    out = [rect(x, y, w, 54, fill, 27, None if filled else c["line"]), text(cx, y + 33, label, 15.5, col, 700, HEAD, "middle")]
    if ic:
        out.append(icon(ic, cx - len(label) * 4.3 - 30, y + 16, col, 22))
    return group("button-" + label.lower().replace(" ", "-"), *out)


def tile(x, y, tone, ic, label, c, w=116):
    bg, fg = TONES[tone]
    return group("tool-" + label, rect(x, y, w, 108, c["card"], 22, c["line"]),
                 rect(x + w / 2 - 24, y + 14, 48, 48, bg, 16), icon(ic, x + w / 2 - 12, y + 26, fg),
                 text(x + w / 2, y + 88, label, 12.5, c["text"], 600, BODY, "middle"))


def row(y, tone, ic, title, sub, c, h=72):
    bg, fg = TONES[tone]
    return group("row-" + title, rect(20, y, 372, h, c["card"], 20, c["line"]), rect(34, y + h / 2 - 22, 44, 44, bg, 14),
                 icon(ic, 44, y + h / 2 - 12, fg), text(92, y + h / 2 - 3, title, 14.5, c["text"], 700, HEAD),
                 text(92, y + h / 2 + 17, sub, 12.5, c["muted"]), icon("right", 358, y + h / 2 - 11, c["muted"], 22))


def qr(x, y, size, color="#0F172A"):
    """A drawn stand-in for a QR code (not scannable)."""
    n, cell = 21, size / 21
    finder = lambda i, j: (i < 7 and j < 7) or (i > 13 and j < 7) or (i < 7 and j > 13)
    out = [rect(x + i * cell, y + j * cell, cell, cell, color) for i in range(n) for j in range(n)
           if not finder(i, j) and (i * 7 + j * 13 + i * j) % 5 < 2]
    for fx, fy in ((0, 0), (14, 0), (0, 14)):
        px, py = x + fx * cell, y + fy * cell
        out += [rect(px, py, 7 * cell, 7 * cell, color, cell * 1.6), rect(px + cell, py + cell, 5 * cell, 5 * cell, "#FFFFFF", cell),
                rect(px + 2 * cell, py + 2 * cell, 3 * cell, 3 * cell, color, cell * .7)]
    return group("qr-preview", *out)


# ---------- screens ----------
def splash():
    return [rect(0, 0, W, H, "url(#brand)"), status("#FFFFFF"), mark(146, 320, 120),
            text(206, 510, "QuickToolBox", 34, "#FFFFFF", 800, HEAD, "middle"),
            text(206, 540, "by NumSkillz", 15, "#E4DDFF", 600, BODY, "middle"),
            text(206, 860, "Your files never leave your phone", 13, "#E4DDFF", 500, BODY, "middle"), gesture("#FFFFFF")]


def onboarding(step, title, lines, art):
    c = LIGHT
    dots = [rect(176 + i * 22 if i <= step else 190 + i * 22, 742, 28 if i == step else 8, 8,
                 c["primary"] if i == step else "#CFC8F5", 4) for i in range(3)]
    return [rect(0, 0, W, H, c["page"]), status(c["text"]), text(392, 80, "Skip", 14, c["muted"], 600, BODY, "end"), art,
            text(206, 610, title, 26, c["text"], 800, HEAD, "middle"),
            *[text(206, 646 + i * 24, s, 15, c["muted"], 400, BODY, "middle") for i, s in enumerate(lines)],
            group("dots", *dots), button(790, "Get started" if step == 2 else "Next"), gesture(c["muted"])]


def art_tools():
    spots = [(70, 180, "blue", "image"), (226, 150, "pink", "file"), (60, 340, "green", "rupee"), (240, 320, "violet", "qr")]
    out = [rect(56, 130, 300, 340, "#EFEAFF", 150)]
    for x, y, tone, ic in spots:
        out += [rect(x, y, 112, 112, "#FFFFFF", 30), rect(x + 24, y + 24, 64, 64, TONES[tone][0], 20), icon(ic, x + 40, y + 40, TONES[tone][1], 32)]
    return group("art-tools", *out, app_icon(160, 254, 92))


def art_private():
    return group("art-private", rect(56, 130, 300, 340, "#DCFCE7", 150), rect(126, 180, 160, 250, "#FFFFFF", 30, "#BBF7D0"),
                 icon("shield", 150, 230, "#15803D", 112, 1.4), icon("check", 182, 260, "#15803D", 48, 2.6),
                 text(206, 390, "On your phone", 14, "#15803D", 700, HEAD, "middle"))


def art_qr():
    return group("art-qr", rect(56, 130, 300, 340, "#FEF3C7", 150), rect(106, 160, 200, 270, "#FFFFFF", 28),
                 qr(131, 190, 150), rect(136, 366, 140, 40, "url(#brand)", 20), text(206, 391, "Scan me", 14, "#FFFFFF", 700, HEAD, "middle"))


def home(c):
    tones = [("blue", "image", "Compress"), ("violet", "qr", "QR code"), ("pink", "file", "PDF to JPG"),
             ("pink", "file", "Merge PDF"), ("green", "rupee", "EMI"), ("orange", "cap", "Photo resize")]
    tiles = [tile(20 + (i % 3) * 128, 322 + (i // 3) * 120, *t, c) for i, t in enumerate(tones)]
    dark = c is DARK
    return [rect(0, 0, W, H, c["page"]), status(c["text"]),
            group("header", app_icon(20, 52, 44), text(76, 70, "Good morning", 12.5, c["muted"]),
                  text(76, 92, "What do you need?", 19, c["text"], 800, HEAD), rect(348, 52, 44, 44, c["card"], 22, c["line"]),
                  icon("moon" if dark else "bell", 358, 62, c["text"])),
            group("search", rect(20, 116, 372, 54, c["card"], 27, c["line"]), icon("search", 40, 131, c["muted"]),
                  text(76, 148, "Search 45 tools", 15, c["muted"])),
            group("link-page-card", rect(20, 188, 372, 90, "url(#brand)", 24), text(40, 222, "One QR for all your links", 17, "#FFFFFF", 800, HEAD),
                  text(40, 244, "Make your link page in 4 steps", 12.5, "#E4DDFF"), rect(40, 252, 96, 4, ACCENT, 2), qr_badge(316, 205)),
            text(20, 308, "Popular tools", 16, c["text"], 800, HEAD), text(392, 308, "See all", 13, c["primary"], 700, BODY, "end"),
            *tiles,
            text(20, 582, "Recent files", 16, c["text"], 800, HEAD),
            row(598, "blue", "image", "exam-photo.jpg", "Compressed to 48 KB", c),
            row(680, "pink", "file", "marksheet.pdf", "3 pages merged", c),
            nav(c, "Home")]


def qr_badge(x, y):
    return group("qr-badge", rect(x, y, 56, 56, "#FFFFFF", 16), icon("qr", x + 12, y + 12, "#5B3DF0", 32))


def all_tools():
    c = LIGHT
    chips, x = [], 20
    for label, w in (("All", 58), ("Image", 76), ("PDF", 62), ("QR code", 92), ("Money", 80)):
        on = label == "All"
        chips += [rect(x, 116, w, 36, c["primary"] if on else c["card"], 18, None if on else c["line"]),
                  text(x + w / 2, 139, label, 13, "#FFFFFF" if on else c["text"], 600, BODY, "middle")]
        x += w + 8
    data = [("blue", "image", "Image compressor", "Make a photo small, in KB"), ("blue", "image", "Image resizer", "Change width and height"),
            ("pink", "file", "PDF merger", "Join many PDFs into one"), ("pink", "file", "PDF to JPG", "Every page as a picture"),
            ("violet", "qr", "QR code generator", "Link, Wi-Fi, WhatsApp, UPI"), ("green", "rupee", "EMI calculator", "Monthly loan payment"),
            ("orange", "cap", "Photo and signature", "Exam form sizes"), ("amber", "text", "Word counter", "Words, letters, reading time")]
    return [rect(0, 0, W, H, c["page"]), status(c["text"]), topbar(c, "All tools", back=False),
            icon("search", 362, 62, c["text"]), group("filter-chips", *chips),
            *[row(170 + i * 80, *d, c) for i, d in enumerate(data)], nav(c, "Tools")]


def compress():
    c = LIGHT
    return [rect(0, 0, W, H, c["page"]), status(c["text"]), topbar(c, "Image compressor", "Works on your phone, no upload"),
            group("drop-zone", rect(20, 116, 372, 250, c["card"], 26, "#C4B5FD", ' stroke-dasharray="7 6" stroke-width="1.6"'),
                  rect(170, 160, 72, 72, c["tint"], 24), icon("upload", 190, 180, c["primary"], 32),
                  text(206, 266, "Choose a photo", 18, c["text"], 800, HEAD, "middle"),
                  text(206, 290, "JPG, PNG or WebP", 13, c["muted"], 400, BODY, "middle"),
                  button(304, "Open gallery", c, 116, 180)),
            text(20, 406, "Target size", 15, c["text"], 800, HEAD),
            *[group("size-" + s, rect(20 + i * 94, 420, 86, 46, c["tint"] if i == 1 else c["card"], 16, c["primary"] if i == 1 else c["line"]),
                    text(63 + i * 94, 448, s, 13.5, c["primary"] if i == 1 else c["text"], 700, BODY, "middle"))
              for i, s in enumerate(["20 KB", "50 KB", "100 KB", "Custom"])],
            text(20, 512, "Quality", 15, c["text"], 800, HEAD), text(392, 512, "80%", 14, c["primary"], 700, BODY, "end"),
            group("slider", rect(20, 532, 372, 8, "#E4E0FA", 4), rect(20, 532, 298, 8, "url(#brand)", 4), rect(304, 522, 28, 28, "#FFFFFF", 14, c["primary"])),
            group("privacy", rect(20, 580, 372, 62, "#DCFCE7", 18), icon("shield", 36, 599, "#15803D"),
                  text(72, 607, "Your photo stays on this phone.", 13.5, "#14532D", 600), text(72, 626, "Nothing is sent to a server.", 12.5, "#14532D")),
            button(830, "Compress photo", ic="check"), gesture(c["muted"])]


def result():
    c = LIGHT
    return [rect(0, 0, W, H, c["page"]), status(c["text"]), topbar(c, "Done"),
            rect(166, 122, 80, 80, "#DCFCE7", 40), icon("check", 186, 142, "#15803D", 40, 2.8),
            text(206, 244, "81% smaller", 30, c["text"], 800, HEAD, "middle"), text(206, 270, "248 KB  to  47 KB", 15, c["muted"], 500, BODY, "middle"),
            group("preview", rect(20, 300, 372, 270, c["card"], 26, c["line"]), rect(36, 316, 340, 200, "#E6EFFF", 18),
                  icon("image", 170, 380, "#1D4ED8", 72, 1.3), text(36, 550, "exam-photo-47kb.jpg", 14, c["text"], 700, HEAD),
                  text(376, 550, "600 x 800", 12.5, c["muted"], 500, BODY, "end")),
            button(640, "Save to phone", ic="download"), button(708, "Share", c, ic="share", filled=False),
            text(206, 806, "Compress another photo", 14, c["primary"], 700, BODY, "middle"), gesture(c["muted"])]


def create_qr():
    c = LIGHT
    types = [("violet", "qr", "Link"), ("green", "chat", "WhatsApp"), ("blue", "phone", "Call"), ("orange", "pin", "Location")]
    cards = []
    for i, (tone, ic, label) in enumerate(types):
        x, on = 20 + i * 94, i == 1
        cards += [rect(x, 116, 86, 86, c["tint"] if on else c["card"], 20, c["primary"] if on else c["line"]),
                  icon(ic, x + 31, 134, TONES[tone][1]), text(x + 43, 186, label, 12, c["text"], 600, BODY, "middle")]
    return [rect(0, 0, W, H, c["page"]), status(c["text"]), topbar(c, "Create QR code", back=False), group("types", *cards),
            text(20, 240, "WhatsApp number", 13, c["muted"], 600), rect(20, 252, 372, 56, c["card"], 18, c["primary"]),
            text(38, 286, "+91", 15, c["muted"], 600), text(80, 286, "98765 43210", 15, c["text"], 600),
            group("qr-card", rect(56, 334, 300, 330, c["card"], 30, c["line"]), qr(101, 362, 210),
                  text(206, 612, "Chat with Ravi", 17, c["text"], 800, HEAD, "middle"), text(206, 636, "Scan to open WhatsApp", 12.5, c["muted"], 400, BODY, "middle")),
            *[rect(150 + i * 32, 682, 24, 24, col, 12, c["primary"] if i == 0 else c["line"]) for i, col in enumerate(["#0F172A", "#5B3DF0", "#15803D", "#BE185D"])],
            button(732, "Download", ic="download"), nav(c, "Create")]


def link_page():
    c = LIGHT
    rows = [("green", "chat", "Chat on WhatsApp"), ("blue", "phone", "Call me"), ("orange", "pin", "Find my shop"), ("pink", "image", "See my work")]
    links = []
    for i, (tone, ic, label) in enumerate(rows):
        y = 350 + i * 70
        links += [rect(32, y, 348, 58, "#FFFFFF", 29, c["line"]), rect(40, y + 7, 44, 44, TONES[tone][0], 22),
                  icon(ic, 50, y + 17, TONES[tone][1]), text(206, y + 35, label, 15, c["text"], 700, HEAD, "middle")]
    return [rect(0, 0, W, H, "#F4F2FF"), rect(0, 0, W, 230, "url(#brand)"), status("#FFFFFF"),
            rect(16, 50, 44, 44, "#FFFFFF", 22), icon("back", 26, 60, c["text"]), rect(352, 50, 44, 44, "#FFFFFF", 22), icon("share", 362, 60, c["text"]),
            rect(154, 140, 104, 104, "#FFFFFF", 52), rect(162, 148, 88, 88, "#FEF3C7", 44), text(206, 204, "RK", 28, "#B45309", 800, HEAD, "middle"),
            text(206, 282, "Ravi Kumar", 22, c["text"], 800, HEAD, "middle"), text(206, 308, "Wedding photographer, Jaipur", 13.5, c["muted"], 400, BODY, "middle"),
            group("links", *links), group("page-qr", rect(146, 646, 120, 120, "#FFFFFF", 22), qr(161, 661, 90)),
            button(830, "Edit my page", ic="plus"), gesture(c["muted"])]


def blogs():
    c = LIGHT
    posts = [("violet", "QR code", "QR code scams: five checks", 588), ("blue", "Tech", "Passkeys explained simply", 670), ("green", "Money", "A new year money plan", 752)]
    return [rect(0, 0, W, H, c["page"]), status(c["text"]), topbar(c, "Blogs", "New technology and tool tips", back=False),
            group("featured", rect(20, 116, 372, 420, c["card"], 26, c["line"]), rect(32, 128, 348, 220, "url(#brand)", 18),
                  mark(150, 182, 112), rect(36, 368, 80, 26, c["tint"], 13), text(76, 385, "Featured", 12, c["primary"], 700, BODY, "middle"),
                  text(36, 428, "QR codes on product packs:", 20, c["text"], 800, HEAD), text(36, 454, "what 2027 changes", 20, c["text"], 800, HEAD),
                  text(36, 484, "Why the familiar barcode is getting", 13.5, c["muted"]), text(36, 504, "a partner, in simple words.", 13.5, c["muted"])),
            text(20, 572, "Latest", 16, c["text"], 800, HEAD),
            *[row(y, tone, "book", title, f"{cat} · 1 min read", c) for tone, cat, title, y in posts], nav(c, "Blogs")]


def profile():
    c = LIGHT
    data = [("violet", "qr", "My link pages", "1 page · 128 scans"), ("amber", "star", "Favourite tools", "4 saved"),
            ("blue", "moon", "Appearance", "Follow phone setting"), ("green", "shield", "Privacy", "Files stay on your phone"),
            ("orange", "cap", "Learn with NumSkillz", "Maths and aptitude practice")]
    return [rect(0, 0, W, H, c["page"]), status(c["text"]), topbar(c, "Me", back=False),
            group("account", rect(20, 116, 372, 108, "url(#brand)", 26), rect(40, 138, 64, 64, "#FFFFFF", 32),
                  text(72, 178, "RK", 20, "#5B3DF0", 800, HEAD, "middle"), text(120, 164, "Ravi Kumar", 18, "#FFFFFF", 800, HEAD),
                  text(120, 188, "ravi@example.com", 13, "#E4DDFF")),
            *[row(244 + i * 82, *d, c) for i, d in enumerate(data)], nav(c, "Me")]


SCREENS = [
    ("01-splash", splash()),
    ("02-onboarding-tools", onboarding(0, "45 tools in one box", ["Photos, PDFs, QR codes and", "calculators. No clutter."], art_tools())),
    ("03-onboarding-private", onboarding(1, "Private by design", ["Your files are worked on inside", "your phone. Nothing is uploaded."], art_private())),
    ("04-onboarding-qr", onboarding(2, "One QR, all your links", ["WhatsApp, phone, map and more", "on one page you can print."], art_qr())),
    ("05-home", home(LIGHT)), ("06-home-dark", home(DARK)), ("07-all-tools", all_tools()), ("08-image-compressor", compress()),
    ("09-result", result()), ("10-create-qr", create_qr()), ("11-link-page", link_page()), ("12-blogs", blogs()), ("13-profile", profile()),
]


# ---------- logo files ----------
def logos():
    svg("app-icon-512", 512, 512, app_icon(0, 0, 512, 0), folder="logo")  # Play Store: square, Google rounds it
    svg("app-icon-rounded", 512, 512, app_icon(0, 0, 512), folder="logo")
    svg("mark-colour", 512, 512, mark(56, 56, 400, (BRAND1, "#5E63FF", "#5E63FF", ACCENT)), folder="logo")
    svg("mark-mono", 512, 512, mark(56, 56, 400, ("#0F172A",) * 4), folder="logo")
    for name, ink, sub in (("lockup-light", "#0F172A", "#525C70"), ("lockup-dark", "#FFFFFF", "#C7CBE4")):
        back = [rect(0, 0, 660, 180, "#0C0E1D")] if name.endswith("dark") else []
        svg(name, 660, 180, *back, app_icon(24, 24, 132), text(184, 98, "QuickToolBox", 58, ink, 800, HEAD),
            text(188, 136, "by NumSkillz", 24, sub, 600), folder="logo")
    svg("adaptive-foreground", 108, 108, mark(30, 30, 51), folder="logo")
    svg("adaptive-background", 108, 108, rect(0, 0, 108, 108, "url(#brand)"), folder="logo")


# ---------- Android resources ----------
VD = '<vector xmlns:android="http://schemas.android.com/apk/res/android"'
AAPT = 'xmlns:aapt="http://schemas.android.com/aapt"'


def android():
    res = OUT / "android-res"
    for folder in ("drawable", "mipmap-anydpi-v26", "values"):
        (res / folder).mkdir(parents=True, exist_ok=True)
    head = f'{VD} android:width="108dp" android:height="108dp" android:viewportWidth="108" android:viewportHeight="108">'

    def paths(colors):
        return "".join(f'\n  <path android:pathData="{d}" android:fillColor="{col}"/>' for d, col in zip(TILES.values(), colors))

    (res / "drawable/ic_launcher_foreground.xml").write_text(head + paths(["#FFFFFF"] * 3 + [ACCENT]) + "\n</vector>\n", encoding="utf-8")
    (res / "drawable/ic_launcher_monochrome.xml").write_text(head + paths(["#FFFFFF"] * 4) + "\n</vector>\n", encoding="utf-8")
    (res / "drawable/ic_launcher_background.xml").write_text(
        '<shape xmlns:android="http://schemas.android.com/apk/res/android">\n'
        f'  <gradient android:angle="315" android:startColor="{BRAND1}" android:endColor="{BRAND2}"/>\n</shape>\n', encoding="utf-8")
    (res / "mipmap-anydpi-v26/ic_launcher.xml").write_text(
        '<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">\n'
        '  <background android:drawable="@drawable/ic_launcher_background"/>\n'
        '  <foreground android:drawable="@drawable/ic_launcher_foreground"/>\n'
        '  <monochrome android:drawable="@drawable/ic_launcher_monochrome"/>\n</adaptive-icon>\n', encoding="utf-8")

    # Opening animation: each tile starts outside its place and snaps in; the amber tail lands last.
    moves = {"tl": (-18, -18, 0), "tr": (18, -18, 80), "bl": (-18, 18, 160), "br": (24, 24, 320)}
    groups = "".join(
        f'\n      <group android:name="{n}" android:translateX="{x}" android:translateY="{y}">\n'
        f'        <path android:pathData="{TILES[n]}" android:fillColor="{ACCENT if n == "br" else "#FFFFFF"}"/>\n      </group>'
        for n, (x, y, _) in moves.items())
    targets = "".join(
        f'\n  <target android:name="{n}">\n    <aapt:attr name="android:animation">\n      <set>\n'
        + "".join(f'        <objectAnimator android:propertyName="translate{axis}" android:valueFrom="{v}" android:valueTo="0" '
                  f'android:startOffset="{delay}" android:duration="450" android:interpolator="@android:interpolator/overshoot"/>\n'
                  for axis, v in (("X", x), ("Y", y)))
        + '      </set>\n    </aapt:attr>\n  </target>'
        for n, (x, y, delay) in moves.items())
    (res / "drawable/splash_icon_animated.xml").write_text(
        f'<animated-vector xmlns:android="http://schemas.android.com/apk/res/android" {AAPT}>\n'
        f'  <aapt:attr name="android:drawable">\n    <vector android:width="108dp" android:height="108dp" '
        f'android:viewportWidth="108" android:viewportHeight="108">{groups}\n    </vector>\n  </aapt:attr>{targets}\n</animated-vector>\n',
        encoding="utf-8")
    (res / "values/colors.xml").write_text(
        f'<resources>\n  <color name="brand_start">{BRAND1}</color>\n  <color name="brand_end">{BRAND2}</color>\n'
        f'  <color name="accent">{ACCENT}</color>\n</resources>\n', encoding="utf-8")
    (res / "values/themes_splash.xml").write_text(
        '<resources>\n  <!-- Needs androidx.core:core-splashscreen -->\n  <style name="Theme.App.Starting" parent="Theme.SplashScreen">\n'
        '    <item name="windowSplashScreenBackground">@color/brand_start</item>\n'
        '    <item name="windowSplashScreenAnimatedIcon">@drawable/splash_icon_animated</item>\n'
        '    <item name="windowSplashScreenAnimationDuration">800</item>\n'
        '    <item name="postSplashScreenTheme">@style/Theme.App</item>\n  </style>\n</resources>\n', encoding="utf-8")


# ---------- preview pages ----------
ANIM_CSS = f"""
.splash{{position:relative;width:300px;height:650px;border-radius:36px;overflow:hidden;background:linear-gradient(135deg,{BRAND1},{BRAND2});
 display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff;box-shadow:0 30px 60px -30px #1f1b4b}}
.splash svg{{width:130px;height:130px;overflow:visible}}
.splash path{{animation:snap .6s cubic-bezier(.3,1.5,.5,1) both;transform-box:view-box}}
.splash path:nth-child(1){{--x:-28px;--y:-28px;animation-delay:.15s}}
.splash path:nth-child(2){{--x:28px;--y:-28px;animation-delay:.23s}}
.splash path:nth-child(3){{--x:-28px;--y:28px;animation-delay:.31s}}
.splash path:nth-child(4){{--x:36px;--y:36px;animation-delay:.55s}}
.splash .ring{{position:absolute;top:50%;left:50%;width:150px;height:150px;margin:-137px 0 0 -75px;border:2px solid #fff;border-radius:50%;opacity:0;animation:ring .7s 1s ease-out}}
.splash h2{{margin:28px 0 0;font:800 30px '{HEAD}',system-ui,sans-serif;animation:up .5s 1s ease both}}
.splash p{{margin:6px 0 0;font:600 14px {BODY},system-ui,sans-serif;opacity:.85;animation:up .5s 1.15s ease both}}
@keyframes snap{{from{{opacity:0;transform:translate(var(--x),var(--y))}}to{{opacity:1;transform:none}}}}
@keyframes up{{from{{opacity:0;transform:translateY(16px)}}}}
@keyframes ring{{0%{{opacity:.8;transform:scale(.6)}}100%{{opacity:0;transform:scale(1.7)}}}}
"""


def inline(path, width=None):
    """The SVG written into the page itself, so the web fonts apply to its text (an <img> cannot use them)."""
    markup = (OUT / path).read_text(encoding="utf-8")
    if width:
        head, rest = markup.split(">", 1)
        head = head.replace(f' width="{W}" height="{H}"', f' width="{width}" height="{round(width * H / W)}"')
        markup = f"{head}>{rest}"
    return markup


def preview():
    tiles = "".join(f'<path d="{d}" fill="{ACCENT if n == "br" else "#fff"}"/>' for n, d in TILES.items())
    splash_html = (f'<div class="splash" id="splash"><span class="ring"></span><svg viewBox="30 30 51 51">{tiles}</svg>'
                   '<h2>QuickToolBox</h2><p>by NumSkillz</p></div>')
    shots = "".join(f'<figure>{inline(f"screens/{n}.svg", 300)}<figcaption>{n[3:].replace("-", " ")}</figcaption></figure>'
                    for n, _ in SCREENS)
    logo_row = "".join(inline(f"logo/{n}.svg") for n in ("app-icon-rounded", "mark-colour", "mark-mono", "lockup-light", "lockup-dark"))
    (OUT / "index.html").write_text(f"""<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>QuickToolBox Android design</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@700;800&display=swap">
<style>body{{margin:0;padding:32px;background:#eceaf6;color:#0f172a;font:15px {BODY},system-ui,sans-serif}}h1,h3{{font-family:'{HEAD}',system-ui,sans-serif}}
.row{{display:flex;flex-wrap:wrap;gap:28px;align-items:flex-start}}figure{{margin:0;text-align:center}}figure svg{{border-radius:36px;box-shadow:0 24px 50px -30px #1f1b4b;max-width:100%}}
figcaption{{margin-top:8px;text-transform:capitalize;color:#525c70}}.logos svg{{height:100px;width:auto;border-radius:14px}}
[font-family="Inter"]{{font-family:Inter,"Segoe UI",sans-serif}}[font-family="Plus Jakarta Sans"]{{font-family:"Plus Jakarta Sans","Segoe UI",sans-serif}}button{{margin-top:14px;padding:10px 20px;border:0;border-radius:99px;background:#5b3df0;color:#fff;font-weight:700;cursor:pointer}}{ANIM_CSS}</style>
<h1>QuickToolBox: Android app design</h1>
<h3>Logo: "Snap Q"</h3><p>Four tool tiles make a round Q. The amber tile steps out as its tail.</p>
<div class="row logos">{logo_row}</div>
<h3>Opening animation (1.6 seconds)</h3>{splash_html}<br><button onclick="const s=document.getElementById('splash');s.replaceWith(s.cloneNode(true))">Play again</button>
<h3>Screens ({W} x {H})</h3><div class="row">{shots}</div>""", encoding="utf-8")


README = """# QuickToolBox Android design

- `index.html`: open in a browser to see the logo, the opening animation and all screens.
- `screens/*.svg`, `logo/*.svg`: drag into Figma. Layers stay editable. Fonts: Plus Jakarta Sans and Inter (both free in Figma).
- `android-res/`: copy into `app/src/main/res/` for the launcher icon and the animated splash screen.
- `build.py`: makes every file again after a change.

## Design tokens
| Token | Light | Dark |
|---|---|---|
""" + "".join(f"| {k} | {LIGHT[k]} | {DARK[k]} |\n" for k in LIGHT) + f"""
Brand gradient {BRAND1} to {BRAND2}. Accent {ACCENT} (fill only). Frame {W}x{H} dp. Spacing 4 dp steps.
Corner radius: 16 to 26 dp for cards, fully round for buttons. Touch targets at least 44 dp.

## Opening animation
0.15s to 0.31s: three white tiles snap in from their corners. 0.55s: the amber tile lands as the Q tail.
1.0s: a ring spreads and the name rises. Respect "remove animations" on the phone (Android does this for the splash icon).

## Getting it into Figma
Make a new design file, then drag all SVG files onto the canvas. For a click-through prototype,
join the frames in the Prototype tab: splash -> onboarding -> home -> tool -> result.

## Not done yet
The QR squares are drawings, not real codes. The Android resources have not been compiled in Android Studio.
"""

if __name__ == "__main__":
    for name, parts in SCREENS:
        svg(name, W, H, *parts)
    logos()
    android()
    preview()
    (OUT / "README.md").write_text(README, encoding="utf-8")
    print(f"{len(SCREENS)} screens, logo, Android resources and preview written to {OUT}")
