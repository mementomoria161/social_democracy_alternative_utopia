// Haushalt-Reiter: Bundeshaushalt
(function() {
  var SPIEL = window.SPIEL;
  var econNum = SPIEL.econNum; // gemeinsam.js

  // Haushalt-Reiter: Bundeshaushalt in Mrd. Euro als beschrifteter Ring, darunter ausklappbar die ganze Liste. Reale Sollwerte (Ausgaben je Einzelplan) von bundeshaushalt.de
  // (internalapi/budgetData?year=JJJJ&account=expenses&quota=target&unit=single): 2024 Stand 28.03.2024, 2025 Stand 14.10.2025,
  // 2026 Stand 23.12.2025 (vom Bundestag beschlossen am 28.11.2025). Ohne Sondervermögen (Infrastruktur, KTF, Bundeswehr).
  // Posten zusammengefasst: Verkehr = EP 12 + 24, Bildung = EP 17 + 30, Wirtschaft = EP 09 + 16 + 25, Übrige = Rest
  // (v. a. EP 60 Allgemeine Finanzverwaltung, 06 Inneres, 05 + 23 Auswärtiges und Entwicklung). Verkehr sinkt 2026 vor allem,
  // weil Investitionen ins Sondervermögen Infrastruktur verlagert wurden. Ab 2027 Werte von 2026 (Spielannahme),
  // dazu die Änderungen im Spiel (Q.hh_<posten>, government_affairs/bundeshaushalt und fiscal_policy).
  var HH_POSTS = [['soziales', 'Arbeit und Soziales', '--viz-s1', 'Soziales'], ['verteidigung', 'Verteidigung', '--viz-s2', 'Verteidigung'],
      ['zinsen', 'Zinsen (Bundesschuld)', '--viz-s3', 'Zinsen'], ['bildung', 'Bildung, Forschung, Familie', '--viz-s4', 'Bildung'],
      ['verkehr', 'Verkehr und Digitales', '--viz-s5', 'Verkehr'], ['gesundheit', 'Gesundheit', '--viz-s6', 'Gesundheit'],
      ['wirtschaft', 'Wirtschaft, Klima, Wohnen', '--viz-s7', 'Wirtschaft'], ['uebrige', 'Übrige Ressorts und Finanzverwaltung', '--viz-other', 'Übrige']];
  // Gesamtausgaben, dann die Posten in der Reihenfolge von HH_POSTS ohne „Übrige“ (= Rest)
  var HH_REAL = {
      2024: [476.808, 175.675, 51.952, 39.572, 35.359, 44.145, 16.709, 20.222],
      2025: [502.546, 190.341, 62.307, 34.172, 36.563, 38.299, 19.283, 19.085],
      2026: [524.540, 197.341, 82.687, 33.649, 38.482, 29.261, 21.774, 16.421]
  };
  window.drawHaushalt = function() {
      var box = document.getElementById('hh_view');
      var Q = dendryUI.dendryEngine.state.qualities;
      if (!box || !window.d3 || Q.year === undefined) return;
      var year = Math.max(2024, Math.min(2026, Q.year)), real = HH_REAL[year];
      var rest = real[0] - real.slice(1).reduce(function(a, b) { return a + b; }, 0);
      // kleinste Einheit 1 Mrd.; kein Posten unter 0
      var rows = HH_POSTS.map(function(p, i) {
          var d = Math.round(Q['hh_' + p[0]] || 0);
          return {name: p[1], kurz: p[3], color: p[2], d: d, v: Math.max(0, Math.round(i < 7 ? real[i + 1] : rest) + d)};
      });
      var free = Math.max(0, Math.round(Q.hh_spielraum || 0));
      rows.push({name: 'Freier Haushaltsspielraum', kurz: 'Spielraum', color: '--viz-hatch', d: 0, v: free});
      var total = rows.reduce(function(a, r) { return a + r.v; }, 0);
      var pct = function(v) { return econNum(100 * v / total, 0) + ' %'; };
      var delta = function(r) { return r.d ? ' (' + (r.d > 0 ? '+' : '−') + Math.abs(r.d) + ')' : ''; };
      var offen = !!box.querySelector('details[open]');  // beim Neuzeichnen offen lassen
      box.innerHTML = '<div class="kreis_feld"><svg id="hh_ring"></svg><details id="hh_details"' + (offen ? ' open' : '') + '><summary>Alle Posten</summary>' + VIZ.kreisLegende(rows.map(function(r) {
              return {color: 'var(' + r.color + ')', tip: pct(r.v) + ' des Haushalts', werte: [r.v + ' Mrd.'],
                      name: r.name + (r.d ? ' <span class="hh_delta">' + delta(r) + '</span>' : '')};
          })) + '</details></div>' +
          '<p class="poll_note">Bundeshaushalt ' + year + (Q.year > 2026 ? ', fortgeschrieben' : '') + ', ohne Sondervermögen.' +
          (rows.some(function(r) { return r.d; }) ? ' In Klammern unsere Änderungen.' : '') + '</p>';
      VIZ.kreis(document.getElementById('hh_ring'), {
          label: 'Bundeshaushalt nach Bereichen', mitte: [total, 'Mrd. Euro'], namen: true,
          teile: rows.map(function(r) {
              return {v: r.v, color: 'var(' + r.color + ')', kurz: r.kurz,
                      wert: r.v + ' Mrd.' + delta(r), tip: r.name + ': ' + r.v + ' Mrd. Euro (' + pct(r.v) + ')'};
          })
      });
      VIZ.kreisZeigen(box);
  };
}());
