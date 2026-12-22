// Wirtschafts-Reiter: Konjunktur und Wirtschaftsbereiche
(function() {
  var SPIEL = window.SPIEL;
  var econNum = SPIEL.econNum, grpEsc = SPIEL.grpEsc, econDate = SPIEL.econDate; // gemeinsam.js

  // Wirtschafts-Reiter (Durchgang 4.4)
  // Reale Jahreswerte vor dem Spielstart: Arbeitslosenquote der Bundesagentur für Arbeit (Jahresdurchschnitt, bezogen auf alle
  // zivilen Erwerbspersonen), Verbraucherpreisindex (Destatis, Veränderung zum Vorjahr), BIP preisbereinigt (Destatis:
  // 2019-2022 Pressemitteilung Nr. 017 vom 15.01.2026, 2023/2024 Inlandsprodukt-Tabelle Stand 30.09.2026 nach der Sommerrevision 2026).
  var REAL_ECON = [
      // Jahr, Arbeitslosenquote, Inflation, Wachstum
      [2019, 5.0, 1.4, 1.0], [2020, 5.9, 0.5, -4.1], [2021, 5.7, 3.1, 3.9],
      [2022, 5.3, 6.9, 1.8], [2023, 5.7, 5.9, -1.0], [2024, 6.0, 2.2, 0.0]
  ].map(function(r) {
      return {'date': new Date(r[0], 6, 1), 'unemployment': r[1], 'inflation': r[2], 'growth': r[3], 'real': true};
  });
  // Reihenfolge wie SECTORS in post_event (dort Modell und Quellen der Anteile). share = Anteil an der Bruttowertschöpfung 2024 in %,
  // jobs = Erwerbstätige 2024 in Tausend (Destatis, Arbeitnehmer und Erwerbstätige nach Wirtschaftsbereichen, Stand 18.08.2026;
  // Energie = Produzierendes Gewerbe ohne Bau minus Verarbeitendes Gewerbe; Öffentliche und Sonstige Dienstleister geschätzt aufgeteilt).
  // group = Farbgruppe in der Zusammensetzung (höchstens acht Farben, der Rest als „Übrige“).
  var ECON_SECTORS = [
      {id: 'industrie', name: 'Industrie', share: 19.9, jobs: 7415, group: 0,
       text: 'Verarbeitendes Gewerbe: Fahrzeugbau, Maschinenbau, Chemie und Pharma, Metall und Elektro. Exportabhängig und konjunkturempfindlich; belastet durch hohe Energiepreise, Konkurrenz aus China und den Umbruch zum Elektroauto.'},
      {id: 'energie', name: 'Energie, Wasser, Bergbau', share: 3.5, jobs: 649, group: 7,
       text: 'Energie- und Wasserversorgung, Entsorgung, Bergbau. Wächst mit dem Ausbau von Netzen und erneuerbaren Energien.'},
      {id: 'bau', name: 'Baugewerbe', share: 5.1, jobs: 2613, group: 1,
       text: 'Hoch- und Tiefbau, Ausbaugewerbe. Seit dem Zinsanstieg 2022 im Abschwung; öffentliche Investitionen und Wohnungsbau beleben ihn.'},
      {id: 'handel', name: 'Handel, Verkehr, Gastgewerbe', share: 16.3, jobs: 10079, group: 2,
       text: 'Einzel- und Großhandel, Logistik, Verkehr, Hotels und Gaststätten. Hängt am privaten Konsum und an den Reallöhnen.'},
      {id: 'ikt', name: 'Information und Kommunikation', share: 4.9, jobs: 1572, group: 6,
       text: 'Software, IT-Dienste, Telekommunikation, Verlage und Medien. Wächst strukturell durch die Digitalisierung.'},
      {id: 'finanzen', name: 'Finanzen und Versicherungen', share: 3.7, jobs: 1086, group: 7,
       text: 'Banken und Versicherungen; anfällig für Finanzkrisen.'},
      {id: 'wohnen', name: 'Grundstücks- und Wohnungswesen', share: 10.6, jobs: 523, group: 4,
       text: 'Vermietung und Immobilienwirtschaft, einschließlich des selbst genutzten Wohneigentums (unterstellte Mieten). Wenige Beschäftigte, kaum konjunkturabhängig.'},
      {id: 'dienste', name: 'Unternehmensdienstleister', share: 11.5, jobs: 6248, group: 5,
       text: 'Beratung, Recht und Steuern, Ingenieurbüros, Forschung, Werbung, Zeitarbeit, Gebäudereinigung. Folgt der Industrie und der Konjunktur.'},
      {id: 'oeffentlich', name: 'Öffentliche Dienste, Erziehung, Gesundheit', share: 19.7, jobs: 11900, group: 3,
       text: 'Verwaltung, Verteidigung, Schulen und Kitas, Krankenhäuser und Pflege. Wächst mit der alternden Gesellschaft und kaum abhängig von der Konjunktur.'},
      {id: 'sonstige', name: 'Sonstige Dienstleister', share: 3.9, jobs: 3310, group: 7,
       text: 'Kunst, Kultur, Sport, Vereine, Friseure und andere persönliche Dienstleistungen.'},
      {id: 'agrar', name: 'Land- und Forstwirtschaft', share: 0.9, jobs: 565, group: 7,
       text: 'Landwirtschaft, Forstwirtschaft und Fischerei.'}
  ];
  var ECON_GROUPS = ['Industrie', 'Bau', 'Handel, Verkehr, Gastgewerbe', 'Öffentliche Dienste, Erziehung, Gesundheit',
                     'Grundstücks- und Wohnungswesen', 'Unternehmensdienstleister', 'Information und Kommunikation',
                     'Übrige (Energie, Finanzen, Landwirtschaft, Sonstige)'];
  // [Feld, Name, Farbe, steigend ist gut]
  var ECON_LINES = [['growth', 'Wachstum', '--viz-s1', true], ['unemployment', 'Arbeitslose', '--viz-s2', false], ['inflation', 'Inflation', '--viz-s3', false]];
  window.econFocus = null; // hervorgehobene Reihe im Verlauf (Klick auf eine Kachel)
  window.drawEconomy = function() {
      var box = document.getElementById('econ_view');
      var Q = dendryUI.dendryEngine.state.qualities;
      if (!box || !window.d3 || Q.year === undefined) return;
      var now = {'date': new Date(Q.year, Q.month - 1), 'unemployment': Q.unemployed || 0, 'inflation': Q.inflation || 0,
                 'growth': Q.economic_growth || 0, 'budget': Q.budget || 0};
      var records = (Q.economic_records || []).filter(function(r) {
          return new Date(r.date).getTime() != now.date.getTime();
      });
      var game = records.concat([now]);

      var data = REAL_ECON.concat(game);
      // Kennzahlen als Liste wie die Bundestagsliste im Reiter Regierung: Kästchen (Farbe der Linie), Name, Wert, Veränderung zum
      // Wert vor etwa einem Jahr; Klick hebt die Reihe im Verlauf hervor
      var yearAgo = new Date(now.date.getFullYear() - 1, now.date.getMonth());
      var before = data.reduce(function(a, d) { return Math.abs(new Date(d.date) - yearAgo) < Math.abs(new Date(a.date) - yearAgo) ? d : a; });
      var html = '<table class="gov_table poll_list econ_list">' + ECON_LINES.map(function(l) {
          var v = now[l[0]], delta = v - before[l[0]], flat = Math.abs(delta) < 0.05;
          var mood = flat ? '' : (delta > 0) == l[3] ? ' good' : ' bad';
          var sel = window.econFocus == l[0];
          return '<tr tabindex="0"' + (window.econFocus && !sel ? ' class="dim"' : '') + ' aria-pressed="' + sel + '"' +
              ' onclick="window.econFocus = ' + (sel ? 'null' : '\'' + l[0] + '\'') + '; window.drawEconomy();"' +
              ' onkeydown="if (event.key == \'Enter\') this.click();">' +
              '<td><span class="box" style="background-color:var(' + l[2] + ')"></span></td><td>' + l[1] + '</td>' +
              '<td style="text-align:right">' + econNum(v) + ' %</td>' +
              '<td class="econ_delta' + mood + '">' + (flat ? '±' : delta > 0 ? '▲ ' : '▼ ') + econNum(Math.abs(delta)) + ' Pkt.</td></tr>';
      }).join('') + '</table><p class="viz_note">Veränderung zum Vorjahr</p><div id="econ_graph" class="viz_card"></div>';

      // Sektoren: schlichte Listen wie die Parteien im Reiter Regierung
      var started = Q.sector_value && Q.sector_value.length == ECON_SECTORS.length;
      var values = started ? Q.sector_value : ECON_SECTORS.map(function(s) { return s.share * 39.796; });
      var rates = started ? Q.sector_growth : ECON_SECTORS.map(function() { return null; });
      var vTotal = values.reduce(function(a, b) { return a + b; }, 0);
      var rows = ECON_SECTORS.map(function(s, i) {
          var start = s.share * 39.796;
          return {s: s, share: 100 * values[i] / vTotal, rate: rates[i], jobs: s.jobs * (1 + 0.5 * (values[i] / start - 1))};
      });
      var jTotal = rows.reduce(function(a, r) { return a + r.jobs; }, 0);
      rows.forEach(function(r) { r.jobShare = 100 * r.jobs / jTotal; });
      var VIEWS = [['rate', 'Wachstum', true], ['share', 'Wertschöpfung', false], ['jobShare', 'Beschäftigte', false]];
      var view = VIEWS.filter(function(v) { return v[0] == window.econView; })[0] || VIEWS[0];
      var key = view[0], diverging = view[2];
      var fmt = function(v) { return v === null || v === undefined ? '–' : (diverging && v > 0 ? '+' : '') + econNum(v) + ' %'; };
      var maxV = Math.max(diverging ? 3 : 1, d3.max(rows, function(r) { return Math.abs(r[key] || 0); }));
      // eigener Abschnitt „Wirtschaftsbereiche“ (Pille, status.scene.dry); ältere Szenenstände: unter dem Verlauf
      var secBox = document.getElementById('econ_sectors_view');
      // Ansicht (Wachstum, Wertschöpfung, Beschäftigte) wählen die Pillen des Ordners (SEC_SUB)
      var sec = '';
      var pie = null;
      if (diverging) {
          // Wachstum: Balken nach beiden Seiten
          sec += rows.slice().sort(function(a, b) { return (b[key] || 0) - (a[key] || 0); }).map(function(r) {
              var v = r[key] || 0, w = 100 * Math.abs(v) / maxV / 2;
              return '<div class="viz_row"><span class="viz_row_name">' + r.s.name + '</span><span class="viz_row_val">' + fmt(r[key]) + '</span>' +
                  '<span class="viz_track diverging"><span class="' + (v < 0 ? 'neg' : 'pos') + '" style="width:' + w + '%"></span></span></div>';
          }).join('');
      } else {
          // Anteile (Wertschöpfung, Beschäftigte) ergeben zusammen 100 %: Kreisdiagramm nach den acht Farbgruppen (ECON_GROUPS),
          // die kleinen Bereiche zusammen als „Übrige“; die einzelnen Bereiche im Tooltip
          var GC = ['--viz-s1', '--viz-s2', '--viz-s3', '--viz-s4', '--viz-s5', '--viz-s6', '--viz-s7', '--viz-other'];
          pie = ECON_GROUPS.map(function(name, g) {
              var members = rows.filter(function(r) { return r.s.group == g; });
              return {name: g == 7 ? 'Übrige' : name, full: name, color: GC[g], v: members.reduce(function(a, r) { return a + r[key]; }, 0),
                      tip: members.map(function(r) { return r.s.name + ' ' + econNum(r[key]) + ' %'; }).join(', ')};
          });
          var other = pie.pop();
          pie.sort(function(a, b) { return b.v - a.v; }).push(other);
          sec += '<div class="hh_panel econ_pie"><svg id="econ_pie" class="kl_ring" width="200" height="200" role="img" aria-label="' +
              view[1] + ' nach Wirtschaftsbereichen"></svg><div class="kl_ringlegend">' + pie.map(function(d) {
                  return '<div class="kl_leg" title="' + grpEsc(d.tip) + '"><span class="econ_swatch" style="background:var(' + d.color + ')"></span>' +
                      '<span class="kl_leg_name">' + d.name + '</span><span class="kl_leg_val">' + econNum(d.v) + ' %</span></div>';
              }).join('') + '</div></div>' +
              '<p class="poll_note">' + (key == 'share' ? 'Anteile an der Bruttowertschöpfung' : 'Anteile an den Erwerbstätigen (' +
              econNum(jTotal / 1000) + ' Mio.)') + '; Übrige: ' + other.tip + '.</p>';
      }
      if (secBox) secBox.innerHTML = sec; else html += '<div class="viz_card"><h1>Wirtschaftsbereiche</h1>' + sec + '</div>';
      box.innerHTML = html;
      if (pie) {
          var R = 96, g0 = d3.select('#econ_pie').append('g').attr('transform', 'translate(100,100)');
          g0.selectAll(null).data(d3.pie().sort(null)(pie.map(function(d) { return Math.max(0, d.v); }))).enter().append('path')
              .attr('class', 'kl_arc').style('fill', function(d, k) { return 'var(' + pie[k].color + ')'; })
              .attr('d', d3.arc().innerRadius(0).outerRadius(R))
              .append('title').text(function(d, k) { return pie[k].full + ': ' + econNum(pie[k].v) + ' % (' + pie[k].tip + ')'; });
      }

      // Liniendiagramm
      var time = function(d) { return new Date(d.date).getTime(); };
      var realTimes = {};
      REAL_ECON.forEach(function(d) { realTimes[time(d)] = true; });
      VIZ.line(document.getElementById('econ_graph'), {
          time: true, area: true, legend: false, focus: window.econFocus, label: 'Wachstum, Arbeitslosenquote und Inflation seit 2019',
          xDomain: [new Date(2019, 0, 1).getTime(), d3.max(data, time)],
          xFormat: function(t) { return d3.timeFormat('%Y')(new Date(t)); },
          title: function(t) { return realTimes[t] ? 'Jahr ' + new Date(t).getFullYear() : econDate(t); },
          value: function(v) { return econNum(v) + ' %'; },
          series: ECON_LINES.map(function(l) {
              return {key: l[0], name: l[1], color: 'var(' + l[2] + ')', points: data.map(function(d) { return [time(d), d[l[0]]]; })};
          })
      });
  };
}());
