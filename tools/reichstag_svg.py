"""Zeichnet out/html/img/reichstag_illustration.svg: Westportal des Reichstagsgebäudes mit Flagge als Strichillustration.

Nachgezeichnet nach dem Foto des Hauptmenüs (img/reichstag_flagge.jpg, CC BY-SA 3.0, Nachweis in credits_images.txt),
geradegerückt als Frontansicht: Goldgrund, Gebäude als schwarze Konturen, Flagge Schwarz-Rot-Gold. Bäume, Himmel und
Menschen sind weggelassen. Aufruf: python -I tools/reichstag_svg.py
"""
import os

W, H = 1600, 1000
SKY = 50  # etwas Luft über der Flagge (CSS: oben bündig, unten wird abgeschnitten)
GOLD_BG = '#e9b81f'   # Grund (etwas dunkler als das Gold der Flagge, damit der goldene Streifen sich abhebt)
GOLD = '#ffd21a'      # Flaggengold
ROT = '#dd0000'
INK = '#151515'
out = []
add = out.append


def r(x, y, w, h, fill=GOLD_BG, sw=3, extra=''):
    add(f'<rect x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" fill="{fill}" stroke="{INK}" stroke-width="{sw}" {extra}/>')


def line(x1, y1, x2, y2, sw=1.6, op=1):
    add(f'<line x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}" stroke="{INK}" stroke-width="{sw}" opacity="{op}"/>')


def path(d, fill='none', sw=3, op=1, extra=''):
    add(f'<path d="{d}" fill="{fill}" stroke="{INK}" stroke-width="{sw}" opacity="{op}" stroke-linejoin="round" stroke-linecap="round" {extra}/>')


def dentils(x0, x1, y, h=9, step=14, w=7):
    x = x0 + 4
    while x + w < x1:
        add(f'<rect x="{x:.1f}" y="{y}" width="{w}" height="{h}" fill="{INK}"/>')
        x += step


def ashlar(x0, x1, y0, y1, row=32, joint=64, op=0.4):
    """Quaderfugen: waagrechte Lagen, senkrechte Fugen versetzt."""
    k = 0
    y = y0
    while y < y1:
        line(x0, y, x1, y, 1.2, op)
        x = x0 + (joint / 2 if k % 2 else 0) + joint
        while x < x1 - 6:
            line(x, y, x, min(y + row, y1), 1.2, op)
            x += joint
        y += row
        k += 1


def shield(cx, cy, s=1.0, sw=1.6):
    d = (f'M{cx - 14 * s:.1f},{cy - 16 * s:.1f} L{cx + 14 * s:.1f},{cy - 16 * s:.1f} L{cx + 14 * s:.1f},{cy + 2 * s:.1f} '
         f'Q{cx + 14 * s:.1f},{cy + 14 * s:.1f} {cx:.1f},{cy + 20 * s:.1f} Q{cx - 14 * s:.1f},{cy + 14 * s:.1f} {cx - 14 * s:.1f},{cy + 2 * s:.1f} Z')
    path(d, sw=sw)


def capital(cx, y, w):
    """Korinthisches Kapitell, vereinfacht: Abakus, Voluten, zwei Blattreihen."""
    r(cx - w * 0.8, y, w * 1.6, 10, sw=2.4)
    path(f'M{cx - w * 0.5:.1f},{y + 52} C{cx - w * 0.55:.1f},{y + 30} {cx - w * 0.7:.1f},{y + 18} {cx - w * 0.72:.1f},{y + 10} '
         f'L{cx + w * 0.72:.1f},{y + 10} C{cx + w * 0.7:.1f},{y + 18} {cx + w * 0.55:.1f},{y + 30} {cx + w * 0.5:.1f},{y + 52}', GOLD_BG, 2.4)
    for sx in (-1, 1):
        add(f'<circle cx="{cx + sx * w * 0.62:.1f}" cy="{y + 18}" r="6" fill="{GOLD_BG}" stroke="{INK}" stroke-width="1.8"/>')
        add(f'<circle cx="{cx + sx * w * 0.62:.1f}" cy="{y + 18}" r="2" fill="{INK}"/>')
    for row, (yy, hh) in enumerate(((y + 52, 16), (y + 38, 14))):
        n = 4 if row == 0 else 3
        for i in range(n):
            lx = cx - w * 0.5 + (i + 0.5) * (w / n) + (0 if row == 0 else w / (2 * n) - w / (2 * n))
            path(f'M{lx - 6:.1f},{yy} Q{lx - 7:.1f},{yy - hh} {lx:.1f},{yy - hh - 3} Q{lx + 7:.1f},{yy - hh} {lx + 6:.1f},{yy}', sw=1.4)
    line(cx - w * 0.5, y + 52, cx + w * 0.5, y + 52, 2)


def column(cx, top, bottom, w0, w1, flutes=4):
    """Säule mit leichter Verjüngung nach oben (w0 oben, w1 unten) und Kanneluren."""
    path(f'M{cx - w0 / 2:.1f},{top} L{cx - w1 / 2:.1f},{bottom} L{cx + w1 / 2:.1f},{bottom} L{cx + w0 / 2:.1f},{top} Z', GOLD_BG, 3)
    for i in range(1, flutes + 1):
        f = i / (flutes + 1) - 0.5
        line(cx + f * w0, top + 6, cx + f * w1, bottom, 1.2, 0.55)
    # Trommelfugen
    y = top + 70
    while y < bottom:
        line(cx - w1 / 2 + 2, y, cx + w1 / 2 - 2, y, 1, 0.35)
        y += 74


def window(cx, top, w, h, pediment=True):
    if pediment:
        path(f'M{cx - w / 2 - 12:.1f},{top - 6} L{cx:.1f},{top - 34} L{cx + w / 2 + 12:.1f},{top - 6} Z', GOLD_BG, 2.4)
    r(cx - w / 2 - 7, top, w + 14, h + 7, sw=2.4)
    r(cx - w / 2, top + 7, w, h - 7, fill=INK, sw=0)
    line(cx, top + 7, cx, top + h, 2.2)
    line(cx - w / 2, top + 7 + (h - 7) * 0.38, cx + w / 2, top + 7 + (h - 7) * 0.38, 2.2)
    add(f'<g stroke="{GOLD_BG}" stroke-width="2"><line x1="{cx:.1f}" y1="{top + 8}" x2="{cx:.1f}" y2="{top + h - 1}"/>'
        f'<line x1="{cx - w / 2:.1f}" y1="{top + 7 + (h - 7) * 0.38:.1f}" x2="{cx + w / 2:.1f}" y2="{top + 7 + (h - 7) * 0.38:.1f}"/></g>')
    r(cx - w / 2 - 12, top + h + 7, w + 24, 7, sw=2)


def arch_window(cx, top, w, bottom):
    rr = w / 2
    path(f'M{cx - rr - 10:.1f},{bottom} L{cx - rr - 10:.1f},{top + rr + 10} A{rr + 10:.1f},{rr + 10:.1f} 0 0 1 {cx + rr + 10:.1f},{top + rr + 10} L{cx + rr + 10:.1f},{bottom}', GOLD_BG, 2.6)
    path(f'M{cx - rr:.1f},{bottom} L{cx - rr:.1f},{top + rr + 10} A{rr:.1f},{rr:.1f} 0 0 1 {cx + rr:.1f},{top + rr + 10} L{cx + rr:.1f},{bottom} Z', INK, 0)
    add(f'<g stroke="{GOLD_BG}" stroke-width="2" fill="none"><line x1="{cx:.1f}" y1="{top + 10}" x2="{cx:.1f}" y2="{bottom}"/>'
        f'<line x1="{cx - rr:.1f}" y1="{top + rr + 10:.1f}" x2="{cx + rr:.1f}" y2="{top + rr + 10:.1f}"/>'
        f'<line x1="{cx - rr:.1f}" y1="{top + rr + 60:.1f}" x2="{cx + rr:.1f}" y2="{top + rr + 60:.1f}"/></g>')
    # Schlussstein
    path(f'M{cx - 8:.1f},{top - 2} L{cx + 8:.1f},{top - 2} L{cx + 5:.1f},{top + 16} L{cx - 5:.1f},{top + 16} Z', GOLD_BG, 2)


def finial(cx, base, w):
    """Aufsatz der Ecktürme: Sockelstufen, Figurengruppe als Umriss, Krone."""
    r(cx - w / 2, base - 40, w, 40, sw=2.6)
    r(cx - w / 2 + 16, base - 78, w - 32, 38, sw=2.6)
    for sx in (-1, 1):  # Figuren an den Ecken
        fx = cx + sx * (w / 2 - 30)
        path(f'M{fx - 12:.1f},{base - 78} Q{fx - 14:.1f},{base - 110} {fx:.1f},{base - 116} Q{fx + 14:.1f},{base - 110} {fx + 12:.1f},{base - 78}', GOLD_BG, 2.2)
        add(f'<circle cx="{fx:.1f}" cy="{base - 124}" r="8" fill="{GOLD_BG}" stroke="{INK}" stroke-width="2.2"/>')
    path(f'M{cx - 26:.1f},{base - 78} L{cx - 20:.1f},{base - 150} L{cx + 20:.1f},{base - 150} L{cx + 26:.1f},{base - 78}', GOLD_BG, 2.6)
    shield(cx, base - 112, 0.8, 1.8)
    path(f'M{cx - 24:.1f},{base - 150} L{cx - 28:.1f},{base - 172} L{cx - 12:.1f},{base - 160} L{cx:.1f},{base - 180} '
         f'L{cx + 12:.1f},{base - 160} L{cx + 28:.1f},{base - 172} L{cx + 24:.1f},{base - 150} Z', GOLD_BG, 2.4)
    add(f'<circle cx="{cx:.1f}" cy="{base - 188}" r="7" fill="{GOLD_BG}" stroke="{INK}" stroke-width="2.2"/>')
    line(cx, base - 195, cx, base - 214, 2.4)


def pinnacle(cx, base):
    r(cx - 14, base - 24, 28, 24, sw=2.2)
    path(f'M{cx - 9:.1f},{base - 24} L{cx - 4:.1f},{base - 78} L{cx + 4:.1f},{base - 78} L{cx + 9:.1f},{base - 24}', GOLD_BG, 2.2)
    add(f'<circle cx="{cx:.1f}" cy="{base - 85}" r="6" fill="{GOLD_BG}" stroke="{INK}" stroke-width="2"/>')


add(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -{SKY} {W} {H + SKY}" width="{W}" height="{H + SKY}" preserveAspectRatio="xMidYMin slice">')
add('<!-- Reichstagsgebäude (Westportal) mit Bundesflagge, Strichillustration nach dem Foto „Flag of the Federal Republic of Germany '
    'before of the Reichstag. Berlin, Germany.jpg“ von Ввласенко (Wikimedia Commons, CC BY-SA 3.0); diese Nachzeichnung ebenfalls '
    'CC BY-SA 3.0. Erzeugt von tools/reichstag_svg.py -->')
add(f'<rect y="-{SKY}" width="{W}" height="{H + SKY}" fill="{GOLD_BG}"/>')

# Glaskuppel hinter dem Dach: Halbellipse mit Rippen und Ringen
dcx, dby, drx, dry = 1060, 528, 230, 150
path(f'M{dcx - drx},{dby} A{drx},{dry} 0 0 1 {dcx + drx},{dby} Z', GOLD_BG, 3)
for k in range(1, 10):
    t = k / 10 - 0.5
    x = dcx + t * 2 * drx
    path(f'M{dcx:.1f},{dby - dry} Q{dcx + t * 2.3 * drx:.1f},{dby - dry * 0.75:.1f} {x:.1f},{dby}', sw=1.4, op=0.7)
for frac in (0.25, 0.5, 0.75):
    yy = dby - dry * frac
    half = drx * (1 - frac ** 2) ** 0.5
    path(f'M{dcx - half:.1f},{yy:.1f} Q{dcx:.1f},{yy + 14:.1f} {dcx + half:.1f},{yy:.1f}', sw=1.4, op=0.7)
r(dcx - 26, dby - dry - 14, 52, 16, sw=2.2)

# Dachgeschoss hinter dem Portikus
r(300, 520, 1000, 58, sw=3)
dentils(300, 1300, 560)

# Flügel links und rechts
for x0, x1 in ((-10, 170), (1230, 1610)):
    r(x0, 575, x1 - x0, H - 575 + 10, sw=3)
    r(x0, 575, x1 - x0, 26, sw=2.6)
    dentils(x0, x1, 601, 8, 13, 6)
    line(x0, 625, x1, 625, 2)
    line(x0, 800, x1, 800, 2.4)
    line(x0, 808, x1, 808, 1.4)
    ashlar(x0, x1, 812, H, 30, 58, 0.35)
for cx in (1341, 1499, 85):
    window(cx, 668, 64, 100)
    arch_window(cx, 845, 66, H)
for cx in (1262, 1420, 1578, 160, 12):
    column(cx, 680, H, 30, 34, 2)
    capital(cx, 628, 30)
for cx in (60, 1560):
    pinnacle(cx, 575)

# Ecktürme
for x0 in (170, 1070):
    w = 160
    r(x0, 430, w, H - 430 + 10, sw=3)
    r(x0 - 8, 430, w + 16, 22, sw=2.6)
    dentils(x0 - 8, x0 + w + 8, 452, 8, 13, 6)
    ashlar(x0, x0 + w, 470, H, 32, 52, 0.38)
    r(x0 + 34, 720, w - 68, 270, sw=2.4)
    for k in range(3):
        shield(x0 + w / 2, 770 + k * 85, 1.1, 1.8)
    finial(x0 + w / 2, 430, w - 20)

# Portikus: Rückwand, Glastür, Säulen, Gebälk, Giebel
r(330, 650, 740, H - 650 + 10, sw=3)
for bx0, bx1 in ((410, 482), (918, 990)):
    r(bx0, 735, bx1 - bx0, 260, sw=2.2)
    for k in range(3):
        shield((bx0 + bx1) / 2, 785 + k * 80, 1.0, 1.6)
r(522, 735, 356, 270, fill=INK, sw=3)
add(f'<g stroke="{GOLD_BG}" stroke-width="2">' + ''.join(
    f'<line x1="{x}" y1="737" x2="{x}" y2="{H}"/>' for x in range(546, 878, 26)) + ''.join(
    f'<line x1="523" y1="{y}" x2="877" y2="{y}"/>' for y in range(765, H, 40)) + '</g>')
cols = [380 + i * 128 for i in range(6)]
for cx in cols:
    column(cx, 712, H, 48, 56, 4)
    capital(cx, 660, 48)
# Gebälk mit Inschrift
r(318, 560, 764, 100, sw=3)
line(318, 585, 1082, 585, 2)
dentils(318, 1082, 588, 9, 14, 7)
line(318, 640, 1082, 640, 2)
line(318, 648, 1082, 648, 1.4)
r(470, 600, 460, 34, sw=2)
add(f'<text x="700" y="626" text-anchor="middle" font-family="Georgia, \'Times New Roman\', serif" font-size="24" '
    f'letter-spacing="7" fill="{INK}">DEM DEUTSCHEN VOLKE</text>')
# Giebel
path('M310,562 L700,404 L1090,562 Z', GOLD_BG, 3.4)
path('M372,548 L700,428 L1028,548 Z', GOLD_BG, 2.4)
dentils_y = 553
x = 380
while x < 1022:
    add(f'<rect x="{x}" y="{dentils_y}" width="6" height="7" fill="{INK}"/>')
    x += 13
# Giebelrelief: Wappenschild in der Mitte, Figuren zu beiden Seiten
shield(700, 500, 1.6, 2.2)
path('M672,468 L680,452 L690,462 L700,446 L710,462 L720,452 L728,468', sw=2)
for sx in (-1, 1):
    # stehende Figuren neben dem Wappen, zu den Ecken hin sitzende und liegende
    for k, dx in enumerate((58, 100, 142, 186, 232, 280)):
        fx = 700 + sx * dx
        roof = 428 + (dx / 328) * 120   # Unterkante des Giebels über der Figur
        base = 546
        if k < 3:
            hh = min(60, (base - roof) - 18)
            path(f'M{fx - 11:.1f},{base} L{fx - 9:.1f},{base - hh * 0.55:.1f} Q{fx - 8:.1f},{base - hh:.1f} {fx:.1f},{base - hh:.1f} '
                 f'Q{fx + 8:.1f},{base - hh:.1f} {fx + 9:.1f},{base - hh * 0.55:.1f} L{fx + 11:.1f},{base}', sw=1.8)
            line(fx + sx * 6, base - hh * 0.75, fx + sx * 22, base - hh * 0.95 - (k * 4), 1.8)
            add(f'<circle cx="{fx:.1f}" cy="{base - hh - 7:.1f}" r="6" fill="none" stroke="{INK}" stroke-width="1.8"/>')
        else:
            ln = 34 - (k - 3) * 6
            hgt = 16 - (k - 3) * 3
            path(f'M{fx - sx * ln / 2:.1f},{base} Q{fx - sx * ln / 2:.1f},{base - hgt:.1f} {fx:.1f},{base - hgt:.1f} '
                 f'L{fx + sx * ln / 2:.1f},{base - hgt * 0.7:.1f} L{fx + sx * ln / 2:.1f},{base}', sw=1.8)
            add(f'<circle cx="{fx - sx * (ln / 2 + 4):.1f}" cy="{base - hgt - 2:.1f}" r="5" fill="none" stroke="{INK}" stroke-width="1.8"/>')
pinnacle(700, 404)

# Fahnenmast
path('M826,26 L822,1000 L834,1000 L832,26 Z', INK, 0)
add(f'<circle cx="829" cy="22" r="8" fill="{INK}"/>')

# Flagge: obere und untere Kante als je zwei Bézierkurven vom Mast nach links (Welle); die Streifengrenzen sind Mittelwerte
# der Kontrollpunkte, Falten nur innerhalb der Flagge (clipPath)
top = [(828, 44), (770, 12), (700, 18), (628, 66), (560, 112), (482, 148), (404, 146)]
bot = [(828, 312), (762, 296), (702, 326), (632, 362), (562, 398), (492, 424), (426, 404)]


def mix(t):
    return [(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t) for a, b in zip(top, bot)]


def c(p):
    return ' '.join(f'{x:.1f},{y:.1f}' for x, y in p)


def edge(p, rev=False):
    if not rev:
        return f'C{c(p[1:4])} C{c(p[4:7])}'
    q = p[::-1]
    return f'C{c(q[1:4])} C{c(q[4:7])}'


def band(t0, t1, fill):
    a, b = mix(t0), mix(t1)
    lx = (a[6][0] + b[6][0]) / 2 - 10
    d = f'M{c([a[0]])} {edge(a)} Q{lx:.1f},{(a[6][1] + b[6][1]) / 2:.1f} {c([b[6]])} {edge(b, True)} Z'
    add(f'<path d="{d}" fill="{fill}"/>')


lx = (top[6][0] + bot[6][0]) / 2 - 10
outline = f'M{c([top[0]])} {edge(top)} Q{lx:.1f},{(top[6][1] + bot[6][1]) / 2:.1f} {c([bot[6]])} {edge(bot, True)} Z'
add(f'<clipPath id="fahne"><path d="{outline}"/></clipPath>')
band(0, 1 / 3, INK)
band(1 / 3, 2 / 3, ROT)
band(2 / 3, 1, GOLD)
add('<g clip-path="url(#fahne)">')
# Falten: dunkle Täler und helle Grate quer über die Flagge
for x0, x1, op, col in ((640, 618, 0.30, INK), (612, 590, 0.18, '#ffffff'), (500, 480, 0.28, INK), (470, 452, 0.16, '#ffffff')):
    add(f'<path d="M{x0},0 Q{x0 + 30},230 {x1},460" fill="none" stroke="{col}" stroke-width="10" opacity="{op}"/>')
add('</g>')
path(outline, sw=3.4)
add('</svg>')

dst = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'out', 'html', 'img', 'reichstag_illustration.svg')
with open(dst, 'w', encoding='utf-8') as f:
    f.write('\n'.join(out) + '\n')
print(dst, sum(len(s) for s in out), 'bytes')
