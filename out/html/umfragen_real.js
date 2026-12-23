// Reale Monatsmittel aller Institute, November 2024 bis November 2026: NUR zum Vergleich (Hilfe „Simulation und Wirklichkeit“,
// tools/realverlauf.js). Das Wahlmodell (source/scenes/wahl_data.scene.dry) liest diese Werte nie.
// Quellen: de.wikipedia.org/wiki/Bundestagswahl_2025/Umfragen_und_Prognosen (Nov. 2024 bis Jan. 2025; Linke aus den
// Einzelumfragen), amtliches Ergebnis vom 23.02.2025 (Bundeswahlleiterin), de.wikipedia.org/wiki/Wahl_zum_22._Deutschen_Bundestag/
// Umfragen_und_Prognosen (März 2025 bis Nov. 2026, Stand 20.11.2026). 2026 geschätzt: FDP Januar bis April 3,5; BSW 3,4 bzw. 3,3
// (dort nur unter Sonstige), Sonstige = ausgewiesene Sonstige minus diese.
(function() {
  var KOPF = ['union', 'afd', 'spd', 'gruene', 'linke', 'bsw', 'fdp', 'other'];
  var R = {
        '2024-11': [32.6, 18.1, 15.4, 11.3, 3.5, 6.6, 4.1, 8.4], '2024-12': [31.8, 18.8, 16.2, 12.7, 3.2, 6.2, 4.0, 7.1],
        '2025-1': [30.2, 20.5, 15.9, 13.5, 3.7, 5.4, 4.1, 6.7], '2025-2': [28.5, 20.8, 16.4, 11.6, 8.8, 5.0, 4.3, 4.6],
        '2025-3': [27.6, 22.3, 15.4, 11.7, 10.2, 4.3, 3.5, 5.0], '2025-4': [25.3, 24.5, 15.3, 11.4, 10.0, 4.2, 3.5, 5.8],
        '2025-5': [25.9, 24.1, 15.6, 11.3, 10.1, 3.9, 3.6, 5.5], '2025-6': [27.7, 23.2, 15.3, 11.4, 10.0, 3.9, 3.5, 5.0],
        '2025-7': [27.2, 24.0, 14.2, 11.4, 10.8, 4.0, 3.3, 5.1], '2025-8': [26.1, 24.9, 14.3, 11.4, 10.4, 4.0, 3.4, 5.5],
        '2025-9': [25.5, 25.6, 14.6, 11.3, 10.8, 3.8, 3.2, 5.2], '2025-10': [24.9, 25.9, 14.3, 11.4, 11.1, 4.0, 3.4, 5.0],
        '2025-11': [25.3, 25.9, 14.6, 11.6, 10.6, 3.7, 3.2, 5.1], '2025-12': [25.0, 25.9, 14.1, 11.6, 10.6, 3.7, 3.6, 5.5],
        '2026-1': [25.2, 25.7, 14.5, 11.9, 10.4, 3.4, 3.5, 5.4], '2026-2': [25.5, 24.8, 15.2, 11.7, 10.5, 3.4, 3.5, 5.4],
        '2026-3': [26.0, 24.7, 14.3, 12.8, 10.4, 3.4, 3.5, 4.9], '2026-4': [24.4, 26.4, 13.2, 13.4, 10.7, 3.4, 3.5, 5.0],
        '2026-5': [22.8, 27.6, 12.4, 14.1, 10.9, 3.3, 3.7, 5.3], '2026-6': [22.2, 27.9, 12.4, 14.0, 10.7, 3.3, 4.1, 5.4],
        '2026-7': [21.7, 27.6, 12.3, 13.9, 11.3, 3.3, 4.2, 5.6], '2026-8': [20.8, 28.1, 12.3, 14.3, 11.6, 3.3, 4.6, 5.1],
        '2026-9': [19.9, 28.2, 13.0, 14.7, 11.0, 3.3, 4.3, 5.6], '2026-10': [19.4, 28.5, 13.6, 14.9, 10.7, 3.3, 4.1, 5.5],
        '2026-11': [19.9, 27.7, 13.8, 15.4, 10.2, 3.3, 4.3, 5.4]
  };
  // gemessene Stände einzelner Faktoren (ARD-DeutschlandTrend, infratest dimap)
  var FAKTEN = {zufrieden: {'2025-6': 40, '2026-12': 11}, migration: {'2025-7': 33, '2025-11': 32, '2026-6': 21}};
  window.UMFRAGEN_REAL = {KOPF: KOPF, MONATE: R, FAKTEN: FAKTEN,
      // reale Partei -> Wert im Monat
      wert: function(jahr, monat, partei) { var z = R[jahr + '-' + monat]; return z ? z[KOPF.indexOf(partei)] : undefined; }};
}());
