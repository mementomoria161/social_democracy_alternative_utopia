"""Zeichnet out/html/img/reichstag_illustration.svg: das Foto des Hauptmenüs (Reichstag mit Flagge) als Strichillustration.

Vorlage ist das Original von img/reichstag_flagge.jpg in voller Auflösung (2664 x 2645, Ввласенко, CC BY-SA 3.0, Adresse in
credits_images.txt); Perspektive und Ausschnitt bleiben die des Fotos. Schwarze Konturen auf dem Gold der Flagge, tiefe Schatten in
dunklerem Gold, Flagge in Farbe. Ablauf:
  1. Seitenflügel für Breitbild um ihre eigenen Fensterachsen verlängern (das Foto ist quadratisch; der Rest ist unverändert).
  2. Kanten entlang des Kantenflusses suchen (flow-based difference of Gaussians), grob für die Architektur, fein für
     Kapitelle, Giebelrelief, Türme und Inschrift; dazu die Umrisslinie gegen den Himmel.
  3. Striche, die im Foto Geraden sind (Gesimse, Säulen, Rahmen), erkennen, über Lücken verbinden und exakt gerade ziehen.
  4. Umrisse der übrigen Striche und der Schatten als Vektorpfade; Flagge, Mast und die Wand hinter dem Schlagschatten sind von Hand gezeichnet.

Aufruf: python -I tools/reichstag_svg.py original.jpg [kanten.npy]   (kanten.npy: Zwischenspeicher der Kantensuche; braucht numpy, scipy, pillow, scikit-image; etwa eine Minute)
Alle Koordinaten in Pixeln des Fotos bei 1920 px Breite.
"""
import os
import sys
from multiprocessing import Pool

import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import binary_dilation, binary_erosion, binary_opening, convolve, distance_transform_edt, gaussian_filter, label, map_coordinates
from skimage.measure import approximate_polygon, find_contours
from skimage.morphology import skeletonize

GRUND, SCHATTEN, INK = '#ffcc00', '#d99e00', '#140f0f'      # Grund = Gold der Flagge = --de-gold in game.css
FL_SCHWARZ, FL_ROT, FL_ROT_DUNKEL, FL_GOLD, FL_GOLD_DUNKEL = '#140f0f', '#e8202a', '#b3121b', '#ffcc00', '#dba400'
LINKS, RECHTS = 320, 380          # Verlängerung der Flügel
ACHSE_L, ACHSE_R = 157., 254.     # Abstand der Fensterachsen
OBEN = 90                         # leerer Himmel über der Flagge, der wegfällt
DST = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'out', 'html', 'img', 'reichstag_illustration.svg')


def neigung(y, k=0.066):
    """Steigung der waagrechten Gebäudelinien in Bildhöhe y (Fluchtpunktperspektive, am Fenstergesims fast 0)."""
    return -k * (1570 - y) / 420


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
            ys = yy - neigung(ys, 0.066 if links else 0.05) * dx
        for c in range(3):
            big[:, x, c] = map_coordinates(im[:, :, c], [ys * s, np.full(h, x0 * s)], order=1, mode='nearest')
        if not links and x0 < 1795:   # Stück der Kuppel nicht mitkopieren
            dach = 1099 - (x0 - 1650) * 0.075 + neigung(1090, 0.05) * dx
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
        u1, u2 = float(np.exp(-k * k / 2 / sig ** 2)), float(np.exp(-k * k / 2 / (1.6 * sig) ** 2))   # float: bleibt float32
        a1, w1, a2, w2 = a1 + u1 * v, w1 + u1, a2 + u2 * v, w2 + u2
    d = a1 / w1 - a2 / w2
    out, ws = d.copy(), 1.
    for sgn in (1, -1):
        px, py, dx, dy = xx.copy(), yy.copy(), sgn * tx, sgn * ty
        for k in range(1, 2 * sm + 1):
            px += dx
            py += dy
            w = float(np.exp(-k * k / 2 / sm ** 2))
            out += w * map_coordinates(d, [py, px], order=1, mode='nearest')
            ws += w
            i = (np.clip(py + .5, 0, lum.shape[0] - 1).astype(np.int32), np.clip(px + .5, 0, lum.shape[1] - 1).astype(np.int32))
            ax, ay = tx[i], ty[i]
            s = np.where(ax * dx + ay * dy < 0, np.float32(-1), np.float32(1))
            dx, dy = ax * s, ay * s
    return (out / ws).astype(np.float32)


def putzen(m, n):
    """Flecken unter n Pixeln entfernen."""
    lab, _ = label(m, np.ones((3, 3)))
    c = np.bincount(lab.ravel())
    c[0] = 0
    return c[lab] >= n


def wege(skel):
    """Mittellinien der Striche als geordnete Punktfolgen, an Verzweigungen getrennt."""
    nb = convolve(skel.astype(np.uint8), np.ones((3, 3), np.uint8), mode='constant') - skel
    rest = set(zip(*np.nonzero(skel & (nb <= 2))))
    enden = [p for p in rest if nb[p] <= 1 or sum((p[0] + a, p[1] + b) in rest for a in (-1, 0, 1) for b in (-1, 0, 1)) <= 2]
    out = []
    for start in enden + list(rest):
        if start not in rest:
            continue
        rest.discard(start)
        weg = [start]
        while True:
            y, x = weg[-1]
            n = next(((y + a, x + b) for a, b in ((0, 1), (0, -1), (1, 0), (-1, 0), (1, 1), (1, -1), (-1, 1), (-1, -1)) if (y + a, x + b) in rest), None)
            if n is None:
                break
            rest.discard(n)
            weg.append(n)
        out.append(np.array(weg, float)[:, ::-1])
    return out


def geraden(m, zier, s):
    """Striche der Maske m, die Geraden sind: Liste (x0, y0, x1, y1, Breite) in Pixeln, dazu die Maske ohne sie."""
    dist = distance_transform_edt(m)
    seg = []
    for weg in wege(skeletonize(m)):
        if len(weg) < 12:
            continue
        ecken = approximate_polygon(weg, 2.4)
        idx = [int(np.argmin(((weg - e) ** 2).sum(1))) for e in ecken]
        r = np.diff(weg[idx], axis=0)
        knick = np.abs((np.diff(np.degrees(np.arctan2(r[:, 1], r[:, 0]))) + 180) % 360 - 180) if len(r) > 1 else np.zeros(0)
        for i, (a, b) in enumerate(zip(idx, idx[1:])):
            t = weg[a:b + 1]
            if len(t) < 65 and any(5 < k < 40 for k in knick[max(i - 1, 0):i + 1]):    # Teil eines Bogens
                continue
            mitte = t[len(t) // 2].astype(int)
            if len(t) < (48 if zier[mitte[1], mitte[0]] else 24):
                continue
            c = t.mean(0)
            u = np.linalg.svd(t - c, full_matrices=False)[2][0]
            k = (t - c) @ u
            br = 2 * np.median(dist[t[:, 1].astype(int), t[:, 0].astype(int)])
            seg.append([c + u * k.min(), c + u * k.max(), br, k.max() - k.min()])
    # auf einer Linie liegende Stücke verbinden
    seg.sort(key=lambda g: -g[3])
    i = 0
    while i < len(seg):
        a0, a1, br, ln = seg[i]
        u = (a1 - a0) / ln
        rest = seg[i + 1:]
        if not rest:
            break
        b0, b1 = np.array([g[0] for g in rest]), np.array([g[1] for g in rest])
        lb = np.array([g[3] for g in rest])
        q = np.array([-u[1], u[0]])
        k0, k1 = (b0 - a0) @ u, (b1 - a0) @ u
        luecke = np.maximum(np.minimum(k0, k1) - ln, -np.maximum(k0, k1))
        gut = ((np.abs((b1 - b0) @ u) / lb > .9985 - .004 * (lb < 45)) & (np.abs((b0 - a0) @ q) < 3.2) & (np.abs((b1 - a0) @ q) < 3.2)
               & (luecke < np.minimum(70, .4 * (ln + lb))))
        if not gut.any():
            i += 1
            continue
        j = int(np.argmax(gut))
        pts, g = np.array([a0, a1, b0[j], b1[j]]), np.array([ln, ln, lb[j], lb[j]])
        c = (pts * g[:, None]).sum(0) / g.sum()
        u = np.linalg.svd((pts - c) * np.sqrt(g)[:, None], full_matrices=False)[2][0]
        kk = (pts - c) @ u
        seg[i] = [c + u * kk.min(), c + u * kk.max(), (br * ln + rest[j][2] * lb[j]) / (ln + lb[j]), kk.max() - kk.min()]
        del seg[i + 1 + j]
    seg = [g for g in seg if g[3] >= 34]
    weg = Image.new('1', (m.shape[1], m.shape[0]))
    d = ImageDraw.Draw(weg)
    for a, b, br, _ in seg:
        d.line([tuple(a), tuple(b)], fill=1, width=int(br + 4.5))
    return seg, m & ~np.asarray(weg)


def vektor(args):
    """Weichgezeichnete Maske -> Pfaddaten: Höhenlinie bei 0,5 (genauer als ein Pixel), auf wenige Punkte vereinfacht."""
    m, s, tol = args
    d = []
    for c in find_contours(np.pad(m, 1), .5):
        q = np.round(approximate_polygon(c, tol)[:-1, ::-1] / s * 10).astype(int)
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
         z(kurve(F_UNTEN) + 'L556,699C540,650 540,610 552,569L510,588z', FL_GOLD_DUNKEL),
         z('M742,495L790,485 830,470C812,520 806,550 804,580C790,600 775,615 753,630C748,580 744,540 742,495z', FL_GOLD_DUNKEL),
         z(kurve(F_SR) + kurve(F_LINKS, True) + rueck(F_RG) + 'z', FL_ROT, 3.5),
         z('M905,326L935,325C920,345 893,368 852,405C840,425 834,445 828,470L800,481C805,440 822,415 858,362z', FL_ROT_DUNKEL),
         z('M552,503C520,515 500,540 482,604' + kurve(F_RG[:6:-1], True) + 'C670,520 600,530 552,503z', FL_ROT_DUNKEL),
         z(kurve(F_OBEN) + 'L480,511' + rueck(F_SR) + 'z', FL_SCHWARZ, 3.5)]
    o.append(f'<g fill="none" stroke-linecap="round"><path d="{"".join(map(kurve, F_FALTEN))}" stroke="{INK}" stroke-width="2.6"/>'
             f'<path d="{"".join(map(kurve, F_FALTEN_HELL))}" stroke="#5a4a4a" stroke-width="2.4"/></g>')
    o.append(f'<path d="{kurve(F_RG)}{kurve(F_UNTEN, True)}{kurve(F_SAUM, True)}" fill="none" stroke="{INK}" stroke-width="3.5" stroke-linejoin="round"/>')
    o.append(z(MAST, INK) + f'<rect x="1010" y="143" width="29" height="17" rx="5" fill="{INK}"/>')
    o.append(f'<path d="M1021,170L992,830 972,1300 950,1906" fill="none" stroke="{GRUND}" stroke-width="3.5"/>')
    return o


# --- Portikus: Säulen und Wandpfeiler nach dem Foto gemessen (oben links/rechts/y, unten links/rechts/y). Dort laufen Schlagschatten
# über den Stein, die Kantensuche fände sonst deren Ränder statt der Bauteile.
SAEULEN = [((214, 273, 1362), (160, 223, 1853)), ((404, 464, 1350), (357, 423, 1857)), ((605, 666, 1345), (568, 636, 1865)),
           ((835, 898, 1335), (808, 881, 1873)), ((1060, 1127, 1327), (1047, 1121, 1880)), ((1302, 1369, 1319), (1306, 1377, 1888))]
KAPITELLE = [(193, 300, 1284), (381, 487, 1273), (578, 684, 1264), (808, 914, 1253), (1031, 1142, 1242), (1270, 1388, 1231)]
HINTEN = [((298, 360, 1398), (244, 315, 1906)), ((464, 540, 1396), (433, 502, 1906)), ((691, 746, 1396), (660, 725, 1890)),
          ((909, 963, 1380), (893, 942, 1890)), ((1124, 1190, 1366), (1118, 1181, 1906)), ((1372, 1425, 1368), (1377, 1430, 1906))]
HALLE = [(228, 1285), (1364, 1229), (1364, 1100), (1402, 1068), (1478, 1150), (1436, 1178), (1430, 1296), (1430, 1906), (190, 1906)]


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
    rand, n = 60, 8
    oben = int(550 * s)       # darüber nur Himmel und die von Hand gezeichnete Flagge
    grenzen = [oben + (h - oben) * i // n for i in range(n + 1)]
    streifen = [(max(a - rand, 0), a, b) for a, b in zip(grenzen, grenzen[1:])]
    with Pool(min(4, os.cpu_count() or 1)) as pool:
        if cache and os.path.exists(cache):
            grob, fein = np.load(cache)
        else:
            teile = pool.map(kanten, [(lum[o:b + rand],) + p for p in ((2.0, 4, 7), (1.15, 2.2, 4)) for o, a, b in streifen], chunksize=1)
            teile = [t[a - o:b - o] for t, (o, a, b) in zip(teile, streifen * 2)]
            leer = np.zeros((oben, w), np.float32)
            grob, fein = np.vstack([leer] + teile[:n]), np.vstack([leer] + teile[n:])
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
        linie = np.where(zier, putzen(fein < -.011, 60), putzen(grob < -.010, 170))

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
        # Portikus: saubere Schattenflächen, gemessene Kanten
        vier = lambda o, u, a=0, b=1: [(o[0] + (o[1] - o[0]) * a, o[2]), (o[0] + (o[1] - o[0]) * b, o[2]),
                                       (u[0] + (u[1] - u[0]) * b, u[2]), (u[0] + (u[1] - u[0]) * a, u[2])]
        vorn = flaeche(*(vier(o, u) for o, u in SAEULEN), *([(a, y), (b - 8, y), (o[1], o[2]), (o[0], o[2])] for (a, b, y), (o, _) in zip(KAPITELLE, SAEULEN)),
                       *([(u[0] - 16, u[2]), (u[1] + 16, u[2]), (u[1] + 22, 1910), (u[0] - 26, 1910)] for _, u in SAEULEN))
        innen = flaeche(*(vier(o, u) for o, u in HINTEN)) & ~vorn
        licht = flaeche(*(vier(o, u, 0, .5) for o, u in HINTEN), [(272, 1345), (298, 1345), (244, 1906), (215, 1906)], [(1232, 1345), (1304, 1340), (1306, 1906), (1228, 1906)])
        halle = flaeche(HALLE)
        schatten = (gaussian_filter(schatten.astype(np.float32), 6) > .5) & haus     # Ränder beruhigen
        schatten = (schatten & ~halle) | (halle & ~licht & ~vorn & ~flagge_m)
        linie &= ~binary_erosion(innen, iterations=2)
        schaft = flaeche(*(vier(o, u) for o, u in SAEULEN))
        kanten_soll = [(o[i], o[2], u[i], u[2], b) for t, b in ((SAEULEN, 3.6), (HINTEN, 2.8)) for o, u in t for i in (0, 1)]
        spur = Image.new('1', (w, h))
        for x0, y0, x1, y1, _ in kanten_soll:
            ImageDraw.Draw(spur).line([(x0 * s + nl, y0 * s), (x1 * s + nl, y1 * s)], fill=1, width=24)
        linie &= ~(np.asarray(spur) | binary_erosion(schaft, iterations=2))
        seg, rest = geraden(linie, zier, s)
        krumen = halle & ~vorn & ~flaeche([(1190, 1330), (1310, 1330), (1310, 1906), (1190, 1906)])
        rest = np.where(krumen, putzen(rest, 260), putzen(rest, 70))
        pfade = pool.map(vektor, [(gaussian_filter(m.astype(np.float32), r), s, tol) for m, r, tol in ((rest, 1.3, .42), (schatten, 2.5, 1.2))])

    # Geraden nach Strichstärke gebündelt
    gruppen = {}
    for a, b, br, _ in seg:
        x0, y0, x1, y1 = (round(v / s, 1) for v in (a[0] - nl, a[1], b[0] - nl, b[1]))
        gruppen.setdefault(round(min(max(br / s, 2), 5) * 2) / 2, []).append(f'M{x0:g},{y0:g}L{x1:g},{y1:g}')
    for k, (x0, y0, x1, y1, b) in enumerate(kanten_soll):
        # verdeckte Stücke der hinteren Kanten weglassen: nur sichtbare Abschnitte zeichnen
        n = 200
        t = np.linspace(0, 1, n)
        sicht = np.array([k < 2 * len(SAEULEN) or not vorn[min(int((y0 + (y1 - y0) * v) * s), h - 1), int((x0 + (x1 - x0) * v) * s) + nl] for v in t])
        i = 0
        while i < n:
            j = i
            while j < n and sicht[j]:
                j += 1
            if j - i > 5:
                q = [(x0 + (x1 - x0) * v, y0 + (y1 - y0) * v) for v in (t[i], t[j - 1])]
                gruppen.setdefault(b, []).append(f'M{q[0][0]:.1f},{q[0][1]:.1f}L{q[1][0]:.1f},{q[1][1]:.1f}')
            i = j + 1
    print(len(seg), 'Geraden')
    wand = ('M1436,1213L1576,1203M1436,1226L1576,1217M1436,1269L1582,1258M1436,1283L1578,1273'      # Wandpfeiler hinter dem Schlagschatten
            'M1600,1254L1700,1247')
    breite = LINKS + 1920 + RECHTS
    svg = ['<?xml version="1.0" encoding="UTF-8"?>',
           '<!-- Reichstagsgebäude mit Bundesflagge, Nachzeichnung des Fotos „Flag of the Federal Republic of Germany before of the Reichstag. '
           'Berlin, Germany.jpg“ von Ввласенко (Wikimedia Commons, CC BY-SA 3.0; diese Bearbeitung ebenfalls CC BY-SA 3.0; Seitenflügel für '
           'Breitbild verlängert). Erzeugt von tools/reichstag_svg.py -->',
           f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{-LINKS} {OBEN} {breite} {1906 - OBEN}" width="{breite}" height="{1906 - OBEN}">',
           f'<rect x="{-LINKS}" width="{breite}" height="1906" fill="{GRUND}"/>',
           f'<g transform="translate({-nl / s:.2f}) scale(.1)" fill-rule="evenodd"><path d="{pfade[1]}" fill="{SCHATTEN}"/><path d="{pfade[0]}" fill="{INK}"/></g>',
           f'<g fill="none" stroke="{INK}" stroke-linecap="round">',
           *(f'<path d="{"".join(d)}" stroke-width="{b:g}"/>' for b, d in sorted(gruppen.items())), '</g>',
           f'<path d="{wand}" fill="none" stroke="{INK}" stroke-width="2.6"/>',
           *flagge(), '</svg>']
    with open(DST, 'w', encoding='utf-8', newline='\n') as f:
        f.write('\n'.join(svg) + '\n')
    print(os.path.normpath(DST), os.path.getsize(DST) // 1024, 'KB')


if __name__ == '__main__':
    main(*sys.argv[1:3])
