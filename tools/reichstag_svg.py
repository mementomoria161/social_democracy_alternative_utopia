"""Zeichnet out/html/img/reichstag_illustration.svg: das Foto des Hauptmenüs (Reichstag mit Flagge) als ruhige Strichillustration.

Von Hand nach dem Foto gezeichnet (img/reichstag_flagge.jpg, Ввласенко, CC BY-SA 3.0, Nachweis in credits_images.txt): Alle
Koordinaten sind Pixel des Fotos (1920 px breit), Perspektive und Proportionen bleiben also erhalten. Nur Geraden und weiche
Kurven, Schmuck (Kapitelle, Giebelrelief, Türme) vereinfacht, keine Mauerfugen: schwarze Konturen auf Rot, Schatten in
Dunkelrot, Flagge in Farbe. Die Seitenflügel sind für Breitbild um ihre eigenen Fensterachsen verlängert.
Gezeichnet wird von hinten nach vorn; gefüllte Flächen verdecken, was dahinter liegt.

Aufruf: python -I tools/reichstag_svg.py
"""
import os

ROT_GRUND, SCHATTEN, INK = '#c4161c', '#8e0d13', '#140f0f'
FL_SCHWARZ, FL_ROT, FL_ROT_DUNKEL, FL_GOLD, FL_GOLD_DUNKEL = '#140f0f', '#e8202a', '#b3121b', '#ffce00', '#dba400'
LINKS, RECHTS = 320, 380          # Verlängerung der Flügel
ACHSE_L, ACHSE_R = 157., 254.     # Abstand der Fensterachsen
OBEN = 90                         # leerer Himmel über der Flagge, der wegfällt
DICK, MITTEL, FEIN = 3.6, 2.6, 2  # Strichstärken
DST = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'out', 'html', 'img', 'reichstag_illustration.svg')

out = []
lage = [lambda x, y: (x, y)]      # aktuelle Verschiebung (für wiederholte Fensterachsen und den zweiten Turm)


def neigung(y):
    """Steigung der waagrechten Gebäudelinien in Bildhöhe y (Fluchtpunktperspektive, am Fenstergesims fast 0)."""
    return -0.066 * (1570 - y) / 420


def kurve(p, weiter=False):
    """Weiche Kurve durch die Punkte (Catmull-Rom)."""
    d = [('L' if weiter else 'M') + f'{p[0][0]},{p[0][1]}']
    for i in range(len(p) - 1):
        a, b, c, e = p[max(i - 1, 0)], p[i], p[i + 1], p[min(i + 2, len(p) - 1)]
        d.append(f'C{b[0] + (c[0] - a[0]) / 6:.1f},{b[1] + (c[1] - a[1]) / 6:.1f} '
                 f'{c[0] - (e[0] - b[0]) / 6:.1f},{c[1] - (e[1] - b[1]) / 6:.1f} {c[0]},{c[1]}')
    return ''.join(d)


# --- Zeichenhilfen
def z(d, fill='none', sw=MITTEL):
    out.append(f'<path d="{d}"' + (f' fill="{fill}"' if fill != 'none' else ' fill="none"')
               + (f' stroke-width="{sw}"/>' if sw else ' stroke="none"/>'))


def P(pts):
    return [tuple(round(v, 1) for v in lage[-1](x, y)) for x, y in pts]


def flaeche(pts, fill=ROT_GRUND, sw=MITTEL):
    z('M' + ' '.join(f'{x},{y}' for x, y in P(pts)) + 'z', fill, sw)


def linie(*pts, sw=MITTEL):
    z('M' + ' '.join(f'{x},{y}' for x, y in P(pts)), sw=sw)


def bogen(pts, fill='none', sw=MITTEL, zu=False, danach=()):
    """Weiche Kurve durch pts, danach gerade weiter durch die Punkte in danach."""
    z(kurve(P(pts)) + ''.join(f'L{x},{y}' for x, y in P(danach)) + ('z' if zu else ''), fill, sw)


def kreis(x, y, r, fill='none', sw=FEIN):
    x, y = P([(x, y)])[0]
    z(f'M{x - r:.1f},{y}a{r},{r} 0 1,0 {2 * r},0a{r},{r} 0 1,0 {-2 * r},0', fill, sw)


def auf(a, b, x):
    """y auf der Geraden a-b an der Stelle x."""
    return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0])


def konsolen(a, b, n, w, h, band=True, sw=FEIN):
    """n Konsolen unter dem Gesims entlang der Geraden a-b, dahinter ein Schattenband."""
    if band:
        flaeche([a, b, (b[0], b[1] + h), (a[0], a[1] + h)], SCHATTEN, 0)
    for i in range(n):
        x = a[0] + (b[0] - a[0] - w) * i / (n - 1)
        y0, y1 = auf(a, b, x), auf(a, b, x + w)
        flaeche([(x, y0), (x + w, y1), (x + w - 2, y1 + h * .8), (x + 3, y0 + h * .8)], sw=sw)


def kapitell(x0, x1, y0, y1, n0, n1, hell=True, sw=FEIN):
    """Korinthisches Kapitell, vereinfacht: Deckplatte, zwei Voluten, ein Blattkranz. n0/n1: Breite am Hals."""
    f = ROT_GRUND if hell else SCHATTEN
    h, b = y1 - y0, x1 - x0
    m = -.045 * b
    bogen([(x0 + b * .1, y0 + h * .2), (n0 - 3, y0 + h * .55), (n0, y1)], f, MITTEL, True,
          [(n1, y1), (n1 + 3, y0 + h * .55), (x1 - b * .1, y0 + h * .2 + m)])
    w = (n1 - n0) / 3                                                    # Blattkranz
    for i in range(3):
        a = n0 + i * w
        bogen([(a, y1), (a - 1, y0 + h * .68), (a + w / 2, y0 + h * .52), (a + w + 1, y0 + h * .68), (a + w, y1)], sw=sw)
    r = h * .19
    for cx, cy, e in ((x0 + r + 2, y0 + h * .33, 1), (x1 - r - 2, y0 + h * .33 + m, -1)):
        kreis(cx, cy, r, f, sw)
        bogen([(cx + e * r * u, cy + r * v) for u, v in ((.95, -.2), (.3, -.62), (-.5, -.2), (-.3, .45), (.3, .3), (.2, -.1))], sw=sw)
    flaeche([(x0, y0), (x1, y0 + m), (x1 - 3, y0 + m + h * .15), (x0 + 3, y0 + h * .15)], f, MITTEL)


def saeule(kap, oben, unten, basis=None, hell=True):
    """kap = (x0, x1, y0, y1); oben/unten = (x links, x rechts, y) des Schafts."""
    (a, b, y), (c, d, u) = oben, unten
    f = ROT_GRUND if hell else SCHATTEN
    flaeche([(a, y), (b, y - 1), (d, u), (c, u)], f, 0)
    if hell:
        flaeche([(b - (b - a) * .27, y), (b, y), (d, u), (d - (d - c) * .27, u)], SCHATTEN, 0)
    linie((a, y), (c, u), sw=DICK)
    linie((b, y), (d, u), sw=DICK)
    if basis:
        for e, y0, y1 in ((8, u, u + 12), (15, u + 12, u + 27)):
            flaeche([(c - e, y0), (d + e, y0), (d + e, y1), (c - e, y1)], f)
        flaeche([(c - 28, u + 27), (d + 24, u + 27), (d + 24, 1930), (c - 28, 1930)], f)
    kapitell(*kap, a + 3, b - 3, hell)
    flaeche([(a - 4, y - 9), (b + 4, y - 11), (b + 4, y - 2), (a - 4, y)], f)


# --- Gebäude, von hinten nach vorn
def kuppel():
    bogen([(1000, 892), (1050, 858), (1100, 832), (1150, 814), (1200, 801), (1250, 792), (1300, 790), (1350, 799), (1400, 812), (1500, 845),
           (1578, 889), (1625, 930), (1662, 962), (1690, 1003), (1714, 1036), (1740, 1095)], ROT_GRUND, DICK, True, [(1000, 1095)])
    for ring in ([(1068, 848), (1150, 829), (1245, 814), (1330, 814), (1420, 826)], [(1030, 872), (1140, 848), (1240, 832), (1330, 832), (1420, 843)],
                 [(1060, 884), (1140, 868), (1235, 851), (1335, 851), (1420, 861)], [(1078, 902), (1145, 889), (1230, 872), (1338, 871), (1420, 880)]):
        bogen(ring, sw=FEIN)
    for rippe in ([(1160, 811), (1146, 850), (1122, 912)], [(1250, 792), (1238, 840), (1228, 902)], [(1318, 792), (1332, 840), (1340, 895)]):
        bogen(rippe, sw=FEIN)
    linie((1580, 892), (1690, 1100))
    for i in range(6):
        t = i / 6
        linie((1596 + 92 * t, 922 + 172 * t), [(1628, 933), (1650, 951), (1671, 976), (1690, 1003), (1711, 1032), (1727, 1066)][i], sw=FEIN)
    flaeche([(1080, 918), (1390, 890), (1390, 935), (1060, 950)])


def mittelbau():
    """Attika zwischen Giebel und rechtem Turm mit Girlanden, kleiner Aufbau links davon."""
    flaeche([(900, 898), (1058, 884), (1095, 923), (1095, 1000), (900, 1000)])
    flaeche([(1058, 884), (1095, 923), (1095, 960), (1046, 960), (1046, 905)], SCHATTEN)
    linie((900, 916), (1046, 904))
    flaeche([(1040, 943), (1350, 919), (1365, 1070), (1040, 1070)])
    for a, b in ((1050, 1146), (1146, 1242), (1242, 1338)):
        ya, yb = auf((1040, 943), (1350, 919), a) + 12, auf((1040, 943), (1350, 919), b) + 12
        bogen([(a, ya), ((a + b) / 2, (ya + yb) / 2 + 17), (b, yb)], sw=MITTEL)
    flaeche([(1040, 976), (1338, 951), (1350, 972), (1040, 997)])
    konsolen((1100, 993), (1358, 971), 9, 13, 22)
    linie((1100, 1017), (1364, 995))
    flaeche([(1240, 1026), (1358, 1016), (1410, 1066), (1300, 1080)], SCHATTEN)


def turmaufsatz():
    """Kartusche mit Krone auf dem rechten Turm; der linke ist derselbe, verkleinert."""
    flaeche([(1400, 824), (1410, 804), (1522, 797), (1549, 806), (1550, 824)])
    flaeche([(1522, 797), (1549, 806), (1550, 824), (1528, 824)], SCHATTEN)
    flaeche([(1407, 788), (1520, 779), (1544, 800), (1522, 799), (1416, 805)])
    bogen([(1430, 700), (1436, 740), (1428, 786)], ROT_GRUND, DICK, True, [(1520, 779), (1524, 740), (1532, 695)])
    bogen([(1504, 700), (1502, 740), (1506, 780)], SCHATTEN, MITTEL, True, [(1520, 779), (1527, 740), (1532, 695)])
    bogen([(1448, 712), (1447, 745), (1467, 770), (1488, 743), (1488, 709)], sw=MITTEL, zu=True)
    flaeche([(1410, 671), (1436, 659), (1512, 654), (1540, 679), (1532, 700), (1502, 704), (1430, 706), (1416, 696)])
    flaeche([(1512, 654), (1540, 679), (1532, 700), (1502, 704), (1502, 676)], SCHATTEN)
    linie((1410, 671), (1502, 676))
    kreis(1424, 692, 8, ROT_GRUND)
    kreis(1497, 691, 8, ROT_GRUND)
    flaeche([(1430, 651), (1452, 639), (1500, 636), (1510, 655), (1438, 660)])
    bogen([(1452, 639), (1449, 612), (1470, 600), (1494, 611), (1492, 637)], ROT_GRUND, MITTEL, True)
    linie((1450, 625), (1494, 623), sw=FEIN)
    bogen([(1470, 600), (1466, 612), (1467, 624)], sw=FEIN)
    kreis(1470, 595, 5, ROT_GRUND)
    linie((1470, 590), (1470, 574))
    linie((1464, 580), (1476, 580))


def turm_rechts():
    flaeche([(1545, 824), (1580, 888), (1571, 896), (1582, 913), (1692, 1100), (1650, 1115), (1618, 1137), (1560, 1140), (1530, 860)], SCHATTEN)
    flaeche([(1355, 955), (1556, 941), (1556, 1080), (1567, 1080), (1567, 1160), (1355, 1160)], sw=DICK)
    linie((1420, 1089), (1567, 1080))
    konsolen((1358, 955), (1556, 941), 9, 13, 24)
    linie((1360, 982), (1556, 968), sw=FEIN)
    flaeche([(1330, 937), (1352, 927), (1582, 912), (1560, 942), (1352, 957)], sw=DICK)
    linie((1336, 942), (1570, 926), sw=FEIN)
    flaeche([(1371, 891), (1547, 878), (1547, 914), (1371, 926)])
    flaeche([(1394, 860), (1531, 849), (1531, 879), (1394, 890)])
    flaeche([(1370, 841), (1400, 825), (1546, 822), (1534, 849), (1390, 861)], sw=DICK)
    linie((1375, 846), (1540, 834), sw=FEIN)
    turmaufsatz()


def turm_links():
    flaeche([(412, 890), (456, 922), (461, 950), (494, 974), (430, 1030), (405, 1030), (405, 950)], SCHATTEN)
    flaeche([(264, 1046), (420, 1034), (420, 1120), (264, 1120)], sw=DICK)
    konsolen((262, 1048), (420, 1036), 8, 12, 20)
    flaeche([(232, 1028), (275, 1018), (440, 1004), (430, 1034), (252, 1049)], sw=DICK)
    linie((240, 1034), (430, 1018), sw=FEIN)
    flaeche([(281, 991), (412, 979), (412, 1008), (281, 1019)])
    flaeche([(308, 960), (409, 950), (409, 979), (308, 989)])
    flaeche([(288, 945), (318, 934), (417, 926), (412, 949), (304, 961)], sw=DICK)
    linie((294, 950), (414, 938), sw=FEIN)
    lage.append(lambda x, y: (412 + .84 * (x - 1470) - .1 * (y - 574), 712 + .86 * (y - 574)))
    turmaufsatz()
    lage.pop()


def dachaufsatz(x, y, s):
    """Kleine Vase auf der Attika; x = Mitte, y = Fuß, s = Höhe."""
    q = lambda *p: [(x + a * s, y + b * s) for a, b in p]
    flaeche(q((-.27, 0), (-.22, -.2), (.22, -.21), (.27, -.02)))
    bogen(q((-.2, -.2), (-.1, -.42), (-.15, -.62)), ROT_GRUND, MITTEL, True, q((.15, -.63), (.1, -.42), (.2, -.21)))
    flaeche(q((-.2, -.78), (.2, -.79), (.15, -.63), (-.15, -.62)), SCHATTEN)
    bogen(q((-.13, -.78), (0, -1), (.13, -.79)), ROT_GRUND, MITTEL, True)


def fluegel(x0, x1, xr, ys, n):
    """Durchlaufende Gesimse eines Flügels von x0 bis x1; ys gelten an der Stelle xr."""
    g = lambda y: [(x, y + neigung(y) * (x - xr)) for x in (x0, x1)]
    dach, attika, gesims, kons, fries, arch, unten = ys
    flaeche(g(dach) + [(x1, 1930), (x0, 1930)], sw=0)
    flaeche(g(dach) + g(attika)[::-1], SCHATTEN)
    flaeche(g(gesims) + g(kons)[::-1], sw=DICK)
    a, b = g(kons)
    konsolen(a, b, n, 14, 20)
    for y in (fries, arch, arch + 8):
        linie(*g(y))
    flaeche(g(unten) + g(unten + 9)[::-1], SCHATTEN)


def achsen(schritt, ks, zeichne):
    for k in ks:
        lage.append(lambda x, y, d=k * schritt: (x + d, y + neigung(y) * d))
        zeichne()
        lage.pop()


def fenster_links():
    dachaufsatz(130, 1207, 100)
    flaeche([(92, 1210), (168, 1206), (160, 1214), (98, 1218)])
    linie((98, 1218), (98, 1246))
    linie((160, 1214), (160, 1242))
    flaeche([(117, 1426), (178, 1383), (240, 1419), (240, 1428), (120, 1435)])
    flaeche([(140, 1423), (178, 1397), (215, 1418)], SCHATTEN, FEIN)
    flaeche([(143, 1446), (213, 1443), (207, 1572), (134, 1573)], sw=FEIN)
    flaeche([(156, 1457), (204, 1455), (197, 1570), (149, 1571)], SCHATTEN)
    linie((153, 1511), (200, 1510), sw=FEIN)
    flaeche([(97, 1573), (225, 1571), (225, 1583), (97, 1585)])
    bogen([(90, 1722), (99, 1686), (124, 1657), (152, 1647), (180, 1655), (200, 1682), (205, 1720)], ROT_GRUND, MITTEL, False, [(192, 1906)])
    linie((90, 1722), (72, 1906))
    bogen([(120, 1724), (128, 1694), (144, 1673), (160, 1667), (176, 1675), (186, 1695), (189, 1722)], SCHATTEN, MITTEL, True, [(175, 1930), (104, 1930)])
    linie((118, 1742), (187, 1741), sw=FEIN)
    linie((112, 1802), (183, 1801), sw=FEIN)
    linie((106, 1862), (179, 1861), sw=FEIN)
    flaeche([(152, 1624), (172, 1622), (169, 1664), (154, 1665)])


def saeule_links():
    saeule((52, 136, 1372, 1428), (70, 123, 1438), (24, 80, 1878), True)


def fenster_rechts():
    flaeche([(1800, 1108), (1872, 1103), (1862, 1114), (1808, 1118)])
    linie((1808, 1118), (1808, 1150))
    linie((1862, 1114), (1862, 1147))
    dachaufsatz(1836, 1106, 122)
    flaeche([(1637, 1380), (1720, 1330), (1807, 1370), (1807, 1383), (1640, 1392)])
    flaeche([(1668, 1377), (1720, 1346), (1775, 1371)], SCHATTEN, FEIN)
    for x in (1655, 1783):
        flaeche([(x, 1391), (x + 16, 1390), (x + 13, 1446), (x + 4, 1446)], sw=FEIN)
    flaeche([(1677, 1403), (1781, 1398), (1788, 1563), (1681, 1564)], sw=FEIN)
    flaeche([(1689, 1420), (1771, 1416), (1776, 1560), (1692, 1562)], SCHATTEN)
    linie((1690, 1492), (1773, 1490))
    linie((1732, 1491), (1735, 1561), sw=FEIN)
    flaeche([(1641, 1565), (1836, 1563), (1836, 1577), (1641, 1579)])
    bogen([(1650, 1750), (1656, 1712), (1680, 1674), (1714, 1655), (1746, 1651), (1790, 1664), (1826, 1700), (1839, 1750)], ROT_GRUND, MITTEL, False, [(1846, 1906)])
    linie((1650, 1750), (1657, 1906))
    bogen([(1683, 1752), (1692, 1716), (1716, 1692), (1748, 1685), (1784, 1696), (1808, 1722), (1816, 1752)], SCHATTEN, MITTEL, True, [(1824, 1930), (1688, 1930)])
    linie((1650, 1751), (1683, 1751))
    linie((1816, 1752), (1839, 1752))
    linie((1684, 1772), (1817, 1773))
    linie((1686, 1846), (1821, 1848))
    linie((1750, 1772), (1754, 1906), sw=FEIN)
    flaeche([(1726, 1622), (1752, 1620), (1755, 1668), (1731, 1669)])


def saeule_rechts():
    saeule((1796, 1898, 1306, 1382), (1819, 1887, 1395), (1838, 1912, 1930))


def wandpfeiler():
    """Vorspringende Wand rechts neben dem Portikus und Pilaster in der Ecke."""
    flaeche([(1590, 1322), (1645, 1322), (1652, 1930), (1590, 1930)], SCHATTEN, 0)
    flaeche([(1603, 1390), (1634, 1388), (1650, 1930), (1612, 1930)])
    kapitell(1594, 1648, 1316, 1384, 1604, 1634)
    flaeche([(1425, 1180), (1576, 1172), (1577, 1290), (1594, 1930), (1425, 1930)], sw=DICK)
    flaeche([(1576, 1172), (1604, 1200), (1600, 1312), (1577, 1290)], SCHATTEN)
    for y in (1212, 1268, 1282):
        linie((1425, y), (1577, y - 9), (1602, y + 21))
    konsolen((1440, 1174), (1600, 1163), 4, 16, 22)
    flaeche([(1440, 1153), (1625, 1140), (1660, 1186), (1640, 1194), (1606, 1163), (1440, 1175)], sw=DICK)
    linie((1606, 1163), (1625, 1140))


def halle():
    """Tiefe des Portikus: Schatten, Wandpfeiler, innere Säulen, Glasfront, Wappenrelief."""
    flaeche([(228, 1280), (1430, 1222), (1430, 1930), (180, 1930)], SCHATTEN, 0)
    for (x0, y0), (x1, y1) in (((590, 1424), (842, 1419)), ((580, 1500), (838, 1497)), ((570, 1579), (834, 1577)), ((562, 1659), (828, 1658)),
                               ((555, 1741), (822, 1741)), ((548, 1822), (815, 1824))):
        linie((x0 + 40, y0), (1062, y1 - 5), sw=FEIN)
    linie((818, 1335), (794, 1906), sw=FEIN)
    linie((1026, 1325), (1010, 1906), sw=FEIN)
    flaeche([(268, 1345), (300, 1345), (300, 1392), (360, 1390), (318, 1930), (215, 1930)], sw=0)       # Wandpfeiler links
    linie((360, 1390), (318, 1930))
    kapitell(284, 372, 1332, 1392, 300, 358)
    flaeche([(462, 1398), (538, 1395), (502, 1930), (430, 1930)])
    kapitell(452, 552, 1328, 1390, 466, 536)
    linie((592, 1340), (556, 1930))
    saeule((672, 768, 1318, 1380), (691, 746, 1392), (661, 726, 1878), True)
    saeule((896, 985, 1306, 1366), (909, 963, 1378), (893, 950, 1884), True)
    flaeche([(1120, 1366), (1190, 1362), (1181, 1930), (1118, 1930)])
    kapitell(1108, 1200, 1298, 1358, 1122, 1188)
    flaeche([(1206, 1340), (1310, 1335), (1310, 1930), (1202, 1930)])                                    # Wappenrelief
    for y, b, h in ((1420, 34, 74), (1512, 38, 84), (1614, 34, 70), (1704, 38, 92), (1812, 36, 84)):
        x = 1256
        bogen([(x - b, y), (x - b, y + h * .55), (x, y + h), (x + b, y + h * .53), (x + b, y - 2)], ROT_GRUND, MITTEL, True)
        linie((x - b, y + h * .22), (x + b, y + h * .22 - 2), sw=FEIN)
    flaeche([(1360, 1368), (1424, 1364), (1430, 1930), (1368, 1930)])
    kapitell(1352, 1438, 1292, 1360, 1366, 1424)


RELIEF = [   # Umrisse der Figuren im Giebel
    [(652, 1048), (640, 1078), (612, 1120), (652, 1119), (662, 1070)],                                                            # Umhang
    [(665, 962), (683, 969), (688, 988), (684, 1002), (698, 1012), (703, 1036), (695, 1062), (690, 1086), (694, 1116), (680, 1117),
     (675, 1087), (668, 1072), (661, 1092), (654, 1118), (640, 1119), (648, 1086), (652, 1058), (649, 1030), (655, 1009), (661, 1000),
     (653, 986), (654, 970)],                                                                                                     # Krieger links
    [(588, 1033), (600, 1040), (602, 1053), (613, 1062), (615, 1082), (607, 1092), (612, 1121), (568, 1124), (576, 1101), (570, 1083),
     (573, 1062), (556, 1054), (557, 1048), (577, 1050), (577, 1040)],                                                            # Sitzender
    [(526, 1062), (535, 1068), (534, 1078), (542, 1088), (538, 1102), (546, 1125), (506, 1127), (516, 1104), (512, 1088), (519, 1078),
     (517, 1068)],                                                                                                                # Kind
    [(816, 973), (828, 981), (828, 997), (839, 1008), (847, 1026), (842, 1038), (837, 1032), (839, 1056), (841, 1080), (848, 1104),
     (833, 1106), (826, 1074), (816, 1062), (807, 1082), (800, 1108), (784, 1109), (795, 1078), (801, 1050), (795, 1020), (803, 1003),
     (809, 996), (805, 982)],                                                                                                     # Krieger rechts
    [(911, 1008), (920, 1016), (918, 1030), (930, 1039), (956, 1029), (958, 1036), (929, 1050), (926, 1060), (946, 1066), (939, 1084),
     (946, 1098), (896, 1101), (898, 1080), (890, 1062), (893, 1041), (904, 1031), (902, 1015)],                                  # Sitzende
    [(1020, 1023), (1030, 1031), (1040, 1045), (1043, 1070), (1037, 1090), (1004, 1093), (1016, 1080), (1006, 1062), (1008, 1043),
     (1010, 1030)],                                                                                                               # Kniender
]


def giebelrelief():
    """Relief vereinfacht: Wappenschild mit Adler und Krone, Figuren als ruhige Umrisse, Ranken an den Enden."""
    for ranke in ([(496, 1127), (478, 1100), (452, 1090), (434, 1100)], [(492, 1127), (476, 1112), (456, 1108), (444, 1118)],
                  [(498, 1127), (494, 1104), (482, 1084), (468, 1078)], [(1058, 1089), (1062, 1066), (1076, 1052), (1090, 1050)],
                  [(1060, 1089), (1072, 1074), (1088, 1068), (1100, 1074)], [(866, 1103), (858, 1070), (862, 1030), (880, 1010)],
                  [(842, 1000), (862, 1002), (880, 990), (884, 975)], [(648, 1008), (630, 1002), (614, 1008), (606, 1022)]):
        bogen(ranke, sw=MITTEL)
    for f in RELIEF:
        if f[0] == (665, 962):      # Abstand zum Gesims
            f = [(x, 1119 - (1119 - y) * .93) for x, y in f]
        bogen(f + f[:1], SCHATTEN, FEIN, True)
    linie((703, 1012), (697, 1117), sw=MITTEL)                                                             # Schwert
    bogen([(705, 1003), (706, 1056), (716, 1088), (748, 1111), (779, 1084), (790, 1054), (792, 998)], ROT_GRUND, DICK, True)
    for m in (1, -1):                                                                                     # Adler
        q = lambda *p: [(748 + m * x, y - .06 * m * x) for x, y in p]
        flaeche(q((4, 1034), (14, 1022), (29, 1020), (32, 1062), (25, 1055), (24, 1072), (17, 1060), (14, 1074), (7, 1058)), SCHATTEN, FEIN)
    flaeche([(744, 1062), (752, 1062), (760, 1092), (748, 1086), (736, 1093)], SCHATTEN, FEIN)
    bogen([(748, 1016), (755, 1024), (753, 1050), (748, 1070), (743, 1050), (741, 1024), (748, 1016)], SCHATTEN, FEIN, True)
    for m in (1, -1):                                                                                     # Krone mit Bügeln, Tuch seitlich
        q = lambda *p: [(748 + m * x, y - .06 * m * x) for x, y in p]
        bogen(q((40, 984), (54, 992), (60, 1010), (56, 1030)), sw=MITTEL)
        bogen(q((30, 970), (40, 956), (30, 943), (12, 943), (0, 953)), ROT_GRUND, FEIN, True, q((0, 972)))
    bogen([(740, 971), (737, 956), (748, 944), (759, 955), (757, 970)], ROT_GRUND, FEIN)
    linie((748, 944), (748, 932), sw=FEIN)
    linie((743, 937), (753, 936), sw=FEIN)
    flaeche([(714, 973), (781, 968), (778, 983), (718, 988)])
    for x in (731, 748, 765):
        kreis(x, 978 - .07 * (x - 748), 2.6, INK, 0)


BUCHSTABEN = {   # Striche der Inschrift im Einheitsfeld (Breite, Höhe 0 oben bis 1 unten); Kurven als Punktfolgen
    'D': [[(.15, .05), (.15, .97)], [(.02, .05), (.5, .06), (.88, .45), (.6, .9), (.05, .97)]],
    'E': [[(.85, .1), (.45, .04), (.12, .5), (.45, .96), (.88, .88)], [(.14, .5), (.75, .48)]],
    'M': [[(.1, .97), (.06, .4), (.3, .05), (.5, .3), (.5, .97)], [(.5, .3), (.75, .05), (.95, .4), (.93, .97)]],
    'U': [[(.08, .04), (.1, .7), (.45, .97), (.85, .75)], [(.86, .04), (.86, .97)]],
    'T': [[(.02, .1), (.95, .06)], [(.5, .08), (.32, .6), (.55, .96), (.85, .88)]],
    'S': [[(.85, .1), (.4, .04), (.2, .28), (.7, .6), (.65, .92), (.12, .92)]],
    'C': [[(.88, .12), (.45, .04), (.1, .5), (.45, .96), (.9, .86)]],
    'H': [[(.12, .02), (.12, .97)], [(.12, .5), (.55, .38), (.86, .6), (.82, .97)]],
    'N': [[(.1, .97), (.1, .08)], [(.1, .3), (.5, .05), (.88, .35), (.86, .97)]],
    'V': [[(.02, .06), (.45, .95)], [(.45, .95), (.8, .5), (.75, .06)]],
    'O': [[(.5, .04), (.1, .5), (.5, .97), (.9, .5), (.5, .04)]],
    'L': [[(.2, .04), (.2, .96)], [(.2, .96), (.85, .92)]],
    'K': [[(.15, .02), (.15, .97)], [(.85, .06), (.18, .5)], [(.3, .45), (.9, .96)]],
}


def inschrift():
    for wort, a, b in (('DEM', 503, 582), ('DEUTSCHEN', 617, 842), ('VOLK', 880, 985)):
        w = (b - a) / len(wort)
        for i, c in enumerate(wort):
            for strich in BUCHSTABEN[c]:
                pts = []
                for u, v in strich:
                    x = a + w * (i + .08 + .8 * u)
                    pts.append((x, 1220 - .058 * (x - 503) + 26 * v))
                (bogen(pts, sw=4) if len(pts) > 2 else linie(*pts, sw=4))


def portikus():
    halle()
    # Seitenfläche rechts, im Schatten
    flaeche([(1360, 1100), (1402, 1068), (1478, 1150), (1436, 1178), (1430, 1296), (1364, 1230)], SCHATTEN)
    for a, b in (((1364, 1137), (1436, 1206)), ((1364, 1196), (1431, 1262)), ((1364, 1205), (1431, 1272))):
        linie(a, b, sw=FEIN)
    for i in range(4):
        x, y = 1384 + i * 17, 1106 + i * 18
        flaeche([(x, y), (x + 13, y + 4), (x + 12, y + 17), (x + 1, y + 14)], sw=FEIN)
    # Gebälk mit Inschrift
    flaeche([(208, 1200), (1364, 1128), (1364, 1229), (212, 1286)], sw=DICK)
    konsolen((192, 1177), (1378, 1098), 36, 17, 23)
    linie((208, 1207), (1364, 1135))
    linie((212, 1257), (440, 1246))
    linie((1072, 1212), (1364, 1196))
    flaeche([(443, 1208), (1074, 1168), (1072, 1231), (439, 1264)])
    linie((452, 1256), (452, 1216), (1065, 1177), sw=FEIN)
    inschrift()
    # Giebel
    s, l, r = (741, 848), (153, 1152), (1408, 1063)
    flaeche([l, s, r, (1395, 1099), (166, 1177)], sw=DICK)
    flaeche([(243, 1155), (745, 888), (1348, 1082)], SCHATTEN)
    flaeche([(300, 1150), (745, 921), (1262, 1087)])
    for i in range(1, 14):
        x = 262 + i * 34.2
        o = lambda t: auf((243, 1155), (745, 888), t)
        flaeche([(x, o(x)), (x + 17, o(x + 17)), (x + 17, o(x) + 15), (x + 2, o(x) + 19)], sw=FEIN)
    for i in range(15):
        x = 770 + i * 37.4
        o = lambda t: auf((745, 888), (1348, 1082), t)
        flaeche([(x, o(x)), (x + 18, o(x + 18)), (x + 16, o(x) + 22), (x + 1, o(x) + 17)], sw=FEIN)
    flaeche([(736, 893), (745, 888), (755, 891), (753, 912), (738, 912)], sw=FEIN)
    linie((166, 1163), (742, 862), (1402, 1073), sw=FEIN)
    giebelrelief()
    linie((186, 1159), (1402, 1078), sw=DICK)
    for kap, oben, unten in (((193, 292, 1286, 1350), (214, 273, 1361), (160, 223, 1853)), ((381, 484, 1275, 1338), (404, 464, 1349), (357, 423, 1857)),
                             ((578, 682, 1266, 1332), (605, 666, 1344), (568, 636, 1865)), ((808, 912, 1255, 1322), (835, 898, 1334), (808, 881, 1873)),
                             ((1031, 1140, 1244, 1313), (1060, 1127, 1326), (1047, 1121, 1880)), ((1270, 1384, 1232, 1305), (1302, 1369, 1318), (1306, 1377, 1888))):
        saeule(kap, oben, unten, True)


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
    o.append(f'<path d="M1021,170L992,830 972,1300 950,1906" fill="none" stroke="{ROT_GRUND}" stroke-width="3.5"/>')
    return o


def main():
    kuppel()
    mittelbau()
    turm_rechts()
    turm_links()
    fluegel(-LINKS - 5, 260, 0, (1201, 1214, 1251, 1268, 1303, 1352, 1374), 18)
    achsen(-ACHSE_L, (2, 1, 0), fenster_links)
    achsen(-ACHSE_L, (2, 1, 0), saeule_links)
    fluegel(1600, 1925 + RECHTS, 1650, (1099, 1110, 1160, 1186, 1226, 1284, 1316), 16)
    achsen(ACHSE_R, (0, 1, 2), fenster_rechts)
    achsen(ACHSE_R, (0, 1), saeule_rechts)
    wandpfeiler()
    portikus()
    breite = LINKS + 1920 + RECHTS
    svg = ['<?xml version="1.0" encoding="UTF-8"?>',
           '<!-- Reichstagsgebäude mit Bundesflagge, Nachzeichnung des Fotos „Flag of the Federal Republic of Germany before of the Reichstag. '
           'Berlin, Germany.jpg“ von Ввласенко (Wikimedia Commons, CC BY-SA 3.0; diese Bearbeitung ebenfalls CC BY-SA 3.0; Seitenflügel für '
           'Breitbild verlängert). Erzeugt von tools/reichstag_svg.py -->',
           f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{-LINKS} {OBEN} {breite} {1906 - OBEN}" width="{breite}" height="{1906 - OBEN}">',
           f'<rect x="{-LINKS}" width="{breite}" height="1906" fill="{ROT_GRUND}"/>',
           f'<g stroke="{INK}" stroke-linejoin="round" stroke-linecap="round">', *out, '</g>', *flagge(), '</svg>']
    with open(DST, 'w', encoding='utf-8', newline='\n') as f:
        f.write('\n'.join(svg) + '\n')
    print(os.path.normpath(DST), os.path.getsize(DST) // 1024, 'KB')


if __name__ == '__main__':
    main()
