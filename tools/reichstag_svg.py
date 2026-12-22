"""Zeichnet out/html/img/reichstag_illustration.svg: das Foto des Hauptmenüs (Reichstag mit Flagge) als Strichillustration.

Vorlage ist das Original von img/reichstag_flagge.jpg in voller Auflösung (2664 x 2645, Ввласенко, CC BY-SA 3.0, Adresse in
credits_images.txt); Perspektive und Ausschnitt bleiben die des Fotos. Schwarze Konturen auf Rot, tiefe Schatten in Dunkelrot,
Flagge in Farbe. Ablauf:
  1. Seitenflügel für Breitbild um ihre eigenen Fensterachsen verlängern (das Foto ist quadratisch; der Rest ist unverändert).
  2. Kanten entlang des Kantenflusses suchen (flow-based difference of Gaussians), grob für die Architektur, fein für
     Kapitelle, Giebelrelief, Türme und Inschrift; dazu die Umrisslinie gegen den Himmel.
  3. Umrisse der Flächen als Vektorpfade; Flagge, Mast und die Wand hinter dem Schlagschatten sind von Hand gezeichnet.

Aufruf: python -I tools/reichstag_svg.py original.jpg [kanten.npy]   (kanten.npy: Zwischenspeicher der Kantensuche; braucht numpy, scipy, pillow, scikit-image; unter einer Minute)
Alle Koordinaten in Pixeln des Fotos bei 1920 px Breite.
"""
import os
import sys
from multiprocessing import Pool

import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import binary_dilation, binary_erosion, binary_opening, gaussian_filter, label, map_coordinates
from skimage.measure import approximate_polygon, find_contours

ROT_GRUND, SCHATTEN, INK = '#c4161c', '#8e0d13', '#140f0f'
FL_SCHWARZ, FL_ROT, FL_ROT_DUNKEL, FL_GOLD, FL_GOLD_DUNKEL = '#140f0f', '#e8202a', '#b3121b', '#ffce00', '#dba400'
LINKS, RECHTS = 320, 380          # Verlängerung der Flügel
ACHSE_L, ACHSE_R = 157., 254.     # Abstand der Fensterachsen
OBEN = 90                         # leerer Himmel über der Flagge, der wegfällt
DST = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'out', 'html', 'img', 'reichstag_illustration.svg')


def neigung(y):
    """Steigung der waagrechten Gebäudelinien in Bildhöhe y (Fluchtpunktperspektive, am Fenstergesims fast 0)."""
    return -0.066 * (1570 - y) / 420


def verlaengern(im, s):
    h, w = im.shape[:2]
    nl, nr = int(LINKS * s), int(RECHTS * s)
    big = np.zeros((h, w + nl + nr, 3), np.float32)
    big[:, nl:nl + w] = im
    yy = np.arange(h) / s
    for x in list(range(nl)) + list(range(nl + w, big.shape[1])):
        links = x < nl
        x0 = (x - nl) / s
        k = 0
        while (x0 < 0) if links else (x0 >= 1919):
            x0 += ACHSE_L if links else -ACHSE_R
            k += 1
        dx = -ACHSE_L * k if links else ACHSE_R * k
        ys = yy
        for _ in range(3):
            ys = yy - neigung(ys) * dx
        for c in range(3):
            big[:, x, c] = map_coordinates(im[:, :, c], [ys * s, np.full(h, x0 * s)], order=1, mode='nearest')
        if not links and x0 < 1795:   # Stück der Kuppel nicht mitkopieren
            dach = 1099 - (x0 - 1650) * 0.075 + neigung(1090) * dx
            big[:int((dach - 3) * s), x] = (.2, .42, .68)
    return big, nl


def kanten(args):
    """Difference of Gaussians quer zur Kante, geglättet entlang der Kante."""
    lum, sig, st, sm = args
    b = gaussian_filter(lum, 1)
    gy, gx = np.gradient(b)
    e, f, g = (gaussian_filter(v, st) for v in (gx * gx, gx * gy, gy * gy))
    th = .5 * np.arctan2(2 * f, e - g)
    nx, ny = np.cos(th), np.sin(th)
    tx, ty = -ny, nx
    yy, xx = np.mgrid[0:lum.shape[0], 0:lum.shape[1]].astype(np.float32)
    n = int(4 * sig)
    a1 = a2 = w1 = w2 = 0
    for k in range(-n, n + 1):
        v = map_coordinates(b, [yy + ny * k, xx + nx * k], order=1, mode='nearest')
        u1, u2 = np.exp(-k * k / 2 / sig ** 2), np.exp(-k * k / 2 / (1.6 * sig) ** 2)
        a1, w1, a2, w2 = a1 + u1 * v, w1 + u1, a2 + u2 * v, w2 + u2
    d = a1 / w1 - a2 / w2
    out, ws = d.copy(), 1.
    for sgn in (1, -1):
        px, py, dx, dy = xx.copy(), yy.copy(), sgn * tx, sgn * ty
        for k in range(1, 2 * sm + 1):
            px += dx
            py += dy
            w = np.exp(-k * k / 2 / sm ** 2)
            out += w * map_coordinates(d, [py, px], order=1, mode='nearest')
            ws += w
            ax = map_coordinates(tx, [py, px], order=0, mode='nearest')
            ay = map_coordinates(ty, [py, px], order=0, mode='nearest')
            s = np.where(ax * dx + ay * dy < 0, -1, 1)
            dx, dy = ax * s, ay * s
    return (out / ws).astype(np.float32)


def putzen(m, n):
    """Flecken unter n Pixeln entfernen."""
    lab, _ = label(m, np.ones((3, 3)))
    c = np.bincount(lab.ravel())
    c[0] = 0
    return c[lab] >= n


def vektor(args):
    """Weichgezeichnete Maske -> Pfaddaten: Höhenlinie bei 0,5 (genauer als ein Pixel), auf wenige Punkte vereinfacht."""
    m, s = args
    d = []
    for c in find_contours(np.pad(m, 1), .5):
        q = np.round(approximate_polygon(c, .42)[:-1, ::-1] / s * 10).astype(int)
        if len(q) < 3:
            continue
        r = np.diff(q, axis=0)
        d.append(f'M{q[0][0]} {q[0][1]}l' + ' '.join(f'{x} {y}' for x, y in r) + 'z')
    return ''.join(d).replace(' -', '-')


def kurve(p, weiter=False):
    """Weiche Kurve durch die Punkte (Catmull-Rom)."""
    d = [('L' if weiter else 'M') + f'{p[0][0]},{p[0][1]}']
    for i in range(len(p) - 1):
        a, b, c, e = p[max(i - 1, 0)], p[i], p[i + 1], p[min(i + 2, len(p) - 1)]
        d.append(f'C{b[0] + (c[0] - a[0]) / 6:.1f},{b[1] + (c[1] - a[1]) / 6:.1f} '
                 f'{c[0] - (e[0] - b[0]) / 6:.1f},{c[1] - (e[1] - b[1]) / 6:.1f} {c[0]},{c[1]}')
    return ''.join(d)


# --- Flagge und Mast, von Hand nach dem Foto
F_OBEN = [(1018, 193), (950, 228), (900, 250), (850, 270), (790, 285), (740, 292), (690, 297), (640, 310), (600, 337), (560, 360),
          (520, 398), (495, 422), (480, 455), (470, 502)]
F_SR = [(1011, 313), (960, 322), (900, 325), (840, 338), (800, 352), (750, 382), (700, 402), (650, 418), (600, 426), (540, 434),
        (500, 450), (485, 467), (480, 511)]
F_RG = [(1004, 444), (940, 447), (875, 452), (830, 470), (790, 485), (742, 495), (720, 522), (700, 543), (670, 540), (640, 552), (600, 564),
        (550, 568), (510, 588), (478, 608)]
F_UNTEN = [(478, 608), (484, 628), (503, 652), (519, 690), (516, 710)]
F_SAUM = [(516, 710), (555, 700), (600, 690), (640, 676), (700, 660), (735, 652), (780, 626), (835, 602), (848, 589), (900, 584),
          (945, 570), (998, 572)]
F_LINKS = [(480, 511), (472, 550), (478, 608)]
F_FALTEN = [[(700, 404), (698, 470), (700, 540)], [(905, 327), (858, 362), (822, 415), (800, 480)], [(935, 330), (893, 368), (852, 405), (828, 468)],
            [(825, 474), (808, 530), (804, 580)], [(742, 499), (744, 560), (753, 628)], [(648, 552), (618, 588), (560, 606)],
            [(552, 570), (543, 620), (556, 690)], [(545, 505), (520, 520), (500, 545), (482, 590)], [(690, 440), (640, 462), (580, 466)],
            [(690, 505), (655, 520), (625, 540)], [(735, 580), (690, 600), (640, 606)], [(985, 470), (930, 510), (880, 530)],
            [(725, 645), (670, 648), (640, 672)], [(845, 588), (825, 575), (822, 555)]]
F_FALTEN_HELL = [[(1000, 214), (920, 262), (850, 310), (790, 347)], [(800, 297), (720, 330), (640, 352), (560, 372)],
                 [(1008, 250), (985, 290), (965, 318)], [(690, 372), (620, 392), (545, 415)]]
MAST = 'M1016,158L984,830 961,1300 934,1906H985L999,1300 1011,830 1032,158z'


def flagge():
    def z(d, fill, sw=0):
        return f'<path d="{d}" fill="{fill}"' + (f' stroke="{INK}" stroke-width="{sw}"/>' if sw else '/>')
    rueck = lambda p: kurve(p[::-1], True)
    o = [z(kurve(F_RG) + kurve(F_UNTEN, True) + kurve(F_SAUM, True) + 'z', FL_GOLD, 3.5),
         z('M478,608C500,592 530,574 552,570C540,610 540,650 556,699L516,710C520,690 505,650 484,628z', FL_GOLD_DUNKEL),
         z('M742,495L790,485 830,470C812,520 806,550 804,580C790,600 775,615 753,630C748,580 744,540 742,495z', FL_GOLD_DUNKEL),
         z(kurve(F_SR) + kurve(F_LINKS, True) + rueck(F_RG) + 'z', FL_ROT, 3.5),
         z('M905,326L935,325C920,345 893,368 852,405C840,425 834,445 828,470L800,481C805,440 822,415 858,362z', FL_ROT_DUNKEL),
         z('M552,503C520,515 500,540 484,600C510,585 530,572 552,568C590,566 620,560 640,552L698,541C670,520 600,530 552,503z', FL_ROT_DUNKEL),
         z(kurve(F_OBEN) + 'L480,511' + rueck(F_SR) + 'z', FL_SCHWARZ, 3.5)]
    o.append(f'<g fill="none" stroke-linecap="round"><path d="{"".join(map(kurve, F_FALTEN))}" stroke="{INK}" stroke-width="2.6"/>'
             f'<path d="{"".join(map(kurve, F_FALTEN_HELL))}" stroke="#5a4a4a" stroke-width="2.4"/></g>')
    o.append(f'<path d="{kurve(F_RG)}{kurve(F_UNTEN, True)}{kurve(F_SAUM, True)}" fill="none" stroke="{INK}" stroke-width="3.5" stroke-linejoin="round"/>')
    o.append(z(MAST, INK) + f'<rect x="1010" y="143" width="29" height="17" rx="5" fill="{INK}"/>')
    o.append(f'<path d="M1021,170L992,830 972,1300 950,1906" fill="none" stroke="{ROT_GRUND}" stroke-width="3.5"/>')
    return o


def main(src, cache=None):
    im = np.asarray(Image.open(src).convert('RGB')).astype(np.float32) / 255
    s = im.shape[1] / 1920
    big, nl = verlaengern(im, s)
    lum = big @ np.array([.35, .45, .2], np.float32)
    h, w = lum.shape

    def flaeche(*polys):
        m = Image.new('1', (w, h))
        for p in polys:
            if len(p) == 2:      # Rechteck
                (a, b), (c, d) = p
                p = [(a, b), (c, b), (c, d), (a, d)]
            ImageDraw.Draw(m).polygon([(x * s + nl, y * s) for x, y in p], fill=1)
        return np.asarray(m)

    # Kantensuche in waagrechten Streifen mit Überlappung, damit mehrere Kerne daran arbeiten
    rand, n = 60, 3
    grenzen = [h * i // n for i in range(n + 1)]
    streifen = [(max(a - rand, 0), a, b) for a, b in zip(grenzen, grenzen[1:])]
    with Pool(min(4, os.cpu_count() or 1)) as pool:
        if cache and os.path.exists(cache):
            grob, fein = np.load(cache)
        else:
            teile = pool.map(kanten, [(lum[o:b + rand],) + p for p in ((2.0, 4, 7), (1.15, 2.2, 4)) for o, a, b in streifen], chunksize=1)
            teile = [t[a - o:b - o] for t, (o, a, b) in zip(teile, streifen * 2)]
            grob, fein = np.vstack(teile[:n]), np.vstack(teile[n:])
            if cache:
                np.save(cache, np.stack([grob, fein]))

        zier = flaeche([(445, 1172), (975, 1262)],                                      # Inschrift
                       [(340, 700), (480, 960)], [(1395, 560), (1560, 830)],            # Türme
                       [(430, 1140), (735, 915), (1115, 1095)],                         # Giebelrelief
                       [(1040, 900), (1330, 960)],                                      # Girlande
                       [(1200, 1320), (1300, 1906)], [(335, 1410), (400, 1906)], [(440, 1410), (485, 1906)],
                       [(1800, 970), (2300, 1110)], [(-320, 1090), (152, 1225)],        # Dachaufsätze
                       [(185, 1275), (320, 1370)], [(378, 1262), (500, 1355)], [(575, 1255), (705, 1350)],
                       [(805, 1245), (930, 1335)], [(1030, 1235), (1150, 1330)], [(1268, 1225), (1400, 1315)],   # Kapitelle
                       [(1590, 1290), (2300, 1395)], [(-320, 1360), (145, 1440)])
        linie = np.where(zier, putzen(fein < -.011, 45), putzen(grob < -.010, 130))

        # Himmel: blau und mit dem oberen Bildrand verbunden; seine Grenze ist die Umrisslinie
        g = [gaussian_filter(big[:, :, c], 1) for c in range(3)]
        blau = binary_opening((g[2] - g[0] > .13) & (g[2] > g[1] + .04), iterations=2)
        flagge_m = flaeche(F_OBEN + [(480, 511)] + F_LINKS + F_UNTEN + F_SAUM, [(1008, 140), (1040, 140), (1034, 165), (1013, 830), (1001, 1300),
                                                                             (988, 1906), (931, 1906), (958, 1300), (981, 830), (1012, 165)])
        flagge_m = binary_dilation(flagge_m, iterations=9)
        lab, _ = label(blau | (flagge_m & flaeche([(400, 0), (1060, 880)])))
        himmel = lab == lab[5, 5]
        haus = putzen(~himmel, 4000)
        umriss = haus & ~binary_erosion(haus, iterations=5)
        umriss[:, :5] = umriss[:, -5:] = umriss[-5:] = False
        linie = (linie & binary_dilation(haus, iterations=2)) | umriss

        schatten = putzen(gaussian_filter(lum, 3.5) < .2, 1500) & haus
        # Schlagschatten auf der Wand rechts: kein Teil des Gebäudes
        weg = flaeche([(1462, 1165), (1500, 1190), (1564, 1262), (1530, 1275), (1512, 1300), (1518, 1400), (1492, 1450), (1488, 1906),
                       (1455, 1906), (1448, 1300), (1440, 1215)],
                      [(1603, 1262), (1665, 1200), (1700, 1212), (1640, 1278), (1618, 1312), (1606, 1300)])
        linie &= ~(weg | flagge_m)
        schatten &= ~(flaeche([(1438, 1205), (1600, 1205), (1600, 1906), (1438, 1906)]) | weg | flagge_m)
        glatt = [gaussian_filter(m.astype(np.float32), r) for m, r in ((linie, .9), (schatten, 3))]
        pfade = pool.map(vektor, [(m, s) for m in glatt])

    wand = ('M1436,1213L1576,1203M1436,1226L1576,1217M1436,1269L1582,1258M1436,1283L1578,1273'      # Wandpfeiler hinter dem Schlagschatten
            'M1600,1254L1700,1247')
    breite = LINKS + 1920 + RECHTS
    svg = ['<?xml version="1.0" encoding="UTF-8"?>',
           '<!-- Reichstagsgebäude mit Bundesflagge, Nachzeichnung des Fotos „Flag of the Federal Republic of Germany before of the Reichstag. '
           'Berlin, Germany.jpg“ von Ввласенко (Wikimedia Commons, CC BY-SA 3.0; diese Bearbeitung ebenfalls CC BY-SA 3.0; Seitenflügel für '
           'Breitbild verlängert). Erzeugt von tools/reichstag_svg.py -->',
           f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{-LINKS} {OBEN} {breite} {1906 - OBEN}" width="{breite}" height="{1906 - OBEN}">',
           f'<rect x="{-LINKS}" width="{breite}" height="1906" fill="{ROT_GRUND}"/>',
           f'<g transform="translate({-nl / s:.2f}) scale(.1)" fill-rule="evenodd"><path d="{pfade[1]}" fill="{SCHATTEN}"/><path d="{pfade[0]}" fill="{INK}"/></g>',
           f'<path d="{wand}" fill="none" stroke="{INK}" stroke-width="2.6"/>',
           *flagge(), '</svg>']
    with open(DST, 'w', encoding='utf-8', newline='\n') as f:
        f.write('\n'.join(svg) + '\n')
    print(os.path.normpath(DST), os.path.getsize(DST) // 1024, 'KB')


if __name__ == '__main__':
    main(*sys.argv[1:3])
