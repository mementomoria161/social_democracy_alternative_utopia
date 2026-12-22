"""Schriftdatei auf lateinische Zeichen verkleinern und als WOFF ablegen (alle Achsen, z. B. die Stärke, bleiben erhalten).

Aufruf:  python -I tools/font_subset.py QUELLE.ttf ZIEL.woff
Braucht nur die Systembibliothek libharfbuzz-subset (Linux), kein fontTools. Nur Schriften mit freier Lizenz (OFL) verwenden,
Lizenztext nach out/html/fonts/OFL-<Name>.txt, Nachweis in source/scenes/credits.scene.dry.
"""
import ctypes
import struct
import sys
import zlib

BEREICHE = [(0x20, 0x7E), (0xA0, 0x17F), (0x218, 0x21B), (0x2010, 0x2015), (0x2018, 0x201E), (0x2020, 0x2022), (0x2026, 0x2026),
            (0x202F, 0x2030), (0x2032, 0x2033), (0x2039, 0x203A), (0x20AC, 0x20AC), (0x2122, 0x2122), (0x2212, 0x2212)]


def subset(daten):
    hb = ctypes.CDLL('libharfbuzz-subset.so.0')
    hb_core = ctypes.CDLL('libharfbuzz.so.0')
    P = ctypes.c_void_p
    for lib, name, res, args in [
            (hb_core, 'hb_blob_create', P, [ctypes.c_char_p, ctypes.c_uint, ctypes.c_int, P, P]),
            (hb_core, 'hb_face_create', P, [P, ctypes.c_uint]),
            (hb_core, 'hb_face_reference_blob', P, [P]),
            (hb_core, 'hb_blob_get_data', P, [P, ctypes.POINTER(ctypes.c_uint)]),
            (hb_core, 'hb_set_add_range', None, [P, ctypes.c_uint, ctypes.c_uint]),
            (hb, 'hb_subset_input_create_or_fail', P, []),
            (hb, 'hb_subset_input_unicode_set', P, [P]),
            (hb, 'hb_subset_or_fail', P, [P, P])]:
        f = getattr(lib, name)
        f.restype, f.argtypes = res, args
    face = hb_core.hb_face_create(hb_core.hb_blob_create(daten, len(daten), 0, None, None), 0)
    eingabe = hb.hb_subset_input_create_or_fail()
    zeichen = hb.hb_subset_input_unicode_set(eingabe)
    for von, bis in BEREICHE:
        hb_core.hb_set_add_range(zeichen, von, bis)
    neu = hb.hb_subset_or_fail(face, eingabe)
    if not neu:
        sys.exit('Verkleinern fehlgeschlagen')
    laenge = ctypes.c_uint()
    zeiger = hb_core.hb_blob_get_data(hb_core.hb_face_reference_blob(neu), ctypes.byref(laenge))
    return ctypes.string_at(zeiger, laenge.value)


def woff(sfnt):
    """WOFF 1.0: Tabellen einzeln mit zlib gepackt."""
    flavor, anzahl = struct.unpack('>4sH', sfnt[:6])
    eintraege = [struct.unpack('>4sLLL', sfnt[12 + 16 * i:28 + 16 * i]) for i in range(anzahl)]
    kopf, rumpf, pos = b'', b'', 44 + 20 * anzahl
    for tag, summe, start, laenge in sorted(eintraege):
        roh = sfnt[start:start + laenge]
        gepackt = zlib.compress(roh, 9)
        if len(gepackt) >= laenge:
            gepackt = roh
        kopf += struct.pack('>4sLLLL', tag, pos, len(gepackt), laenge, summe)
        gepackt += b'\0' * (-len(gepackt) % 4)
        rumpf += gepackt
        pos += len(gepackt)
    gesamt = 12 + 16 * anzahl + sum((e[3] + 3) & ~3 for e in eintraege)
    return struct.pack('>4s4sLHHLHHLLLLL', b'wOFF', flavor, pos, anzahl, 0, gesamt, 1, 0, 0, 0, 0, 0, 0) + kopf + rumpf


if __name__ == '__main__':
    quelle, ziel = sys.argv[1:3]
    with open(quelle, 'rb') as f:
        daten = f.read()
    ergebnis = woff(subset(daten))
    with open(ziel, 'wb') as f:
        f.write(ergebnis)
    print('%s: %d KB -> %d KB' % (ziel, len(daten) // 1024, len(ergebnis) // 1024))
