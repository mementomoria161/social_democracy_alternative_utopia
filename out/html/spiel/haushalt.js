// Haushalt-Reiter: Bundeshaushalt
(function() {
  var SPIEL = window.SPIEL;
  var econNum = SPIEL.econNum; // gemeinsam.js

  // Haushalt-Reiter: Bundeshaushalt in Mrd. Euro als Ring. Reale Sollwerte (Ausgaben je Einzelplan) von bundeshaushalt.de
  // (internalapi/budgetData?year=JJJJ&account=expenses&quota=target&unit=single): 2024 Stand 28.03.2024, 2025 Stand 14.10.2025,
  // 2026 Stand 23.12.2025 (vom Bundestag beschlossen am 28.11.2025). Ohne Sondervermögen (Infrastruktur, KTF, Bundeswehr).
  // Posten zusammengefasst: Verkehr = EP 12 + 24, Bildung = EP 17 + 30, Wirtschaft = EP 09 + 16 + 25, Übrige = Rest
  // (v. a. EP 60 Allgemeine Finanzverwaltung, 06 Inneres, 05 + 23 Auswärtiges und Entwicklung). Verkehr sinkt 2026 vor allem,
  // weil Investitionen ins Sondervermögen Infrastruktur verlagert wurden. Ab 2027 Werte von 2026 (Spielannahme),
  // dazu die Änderungen im Spiel (Q.hh_<posten>, government_affairs/bundeshaushalt und fiscal_policy).
  var HH_POSTS = [['soziales', 'Arbeit und Soziales', '--viz-s1'], ['verteidigung', 'Verteidigung', '--viz-s2'],
      ['zinsen', 'Zinsen (Bundesschuld)', '--viz-s3'], ['bildung', 'Bildung, Forschung, Familie', '--viz-s4'],
      ['verkehr', 'Verkehr und Digitales', '--viz-s5'], ['gesundheit', 'Gesundheit', '--viz-s6'],
      ['wirtschaft', 'Wirtschaft, Klima, Wohnen', '--viz-s7'], ['uebrige', 'Übrige Ressorts und Finanzverwaltung', '--viz-other']];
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
          return {name: p[1], color: p[2], d: d, v: Math.max(0, Math.round(i < 7 ? real[i + 1] : rest) + d)};
      });
      var free = Math.max(0, Math.round(Q.hh_spielraum || 0));
      rows.push({name: 'Freier Haushaltsspielraum', color: '--viz-hatch', d: 0, v: free});
      var total = rows.reduce(function(a, r) { return a + r.v; }, 0);
      var pct = function(v) { return econNum(100 * v / total, 0) + ' %'; };
      box.innerHTML = '<div class="hh_panel"><svg id="hh_ring" class="kl_ring" width="220" height="220" role="img" aria-label="Bundeshaushalt nach Bereichen"></svg>' +
          '<div class="kl_ringlegend">' + rows.map(function(r) {
              return '<div class="kl_leg" title="' + pct(r.v) + ' des Haushalts"><span class="econ_swatch" style="background:var(' + r.color + ')"></span>' +
                  '<span class="kl_leg_name">' + r.name + (r.d ? ' <span class="hh_delta">(' + (r.d > 0 ? '+' : '−') + Math.abs(r.d) + ')</span>' : '') + '</span>' +
                  '<span class="kl_leg_val">' + r.v + ' Mrd.</span></div>';
          }).join('') + '</div></div>' +
          '<p class="poll_note">Ausgaben in Mrd. Euro, gerundet. Grundlage: Bundeshaushalt ' + year + ' (Soll, bundeshaushalt.de)' +
          (Q.year > 2026 ? ', fortgeschrieben' : '') + ', ohne Sondervermögen; in Klammern die Änderungen durch unsere Beschlüsse. ' +
          'Freien Haushaltsspielraum schaffen Kürzungen und Steuererhöhungen (Karten „Bundeshaushalt“ und „Finanzpolitik“).</p>';
      var R = 104, g0 = d3.select('#hh_ring').append('g').attr('transform', 'translate(110,110)');
      g0.selectAll(null).data(d3.pie().sort(null)(rows.map(function(r) { return r.v; }))).enter().append('path')
          .attr('class', 'kl_arc').style('fill', function(d, k) { return 'var(' + rows[k].color + ')'; })
          .attr('d', d3.arc().innerRadius(R * 0.62).outerRadius(R))
          .append('title').text(function(d, k) { return rows[k].name + ': ' + rows[k].v + ' Mrd. Euro (' + pct(rows[k].v) + ')'; });
      g0.append('text').attr('class', 'kl_ring_big').attr('text-anchor', 'middle').attr('y', 4).text(total);
      g0.append('text').attr('class', 'kl_ring_small').attr('text-anchor', 'middle').attr('y', 20).text('Mrd. Euro');
  };
}());
