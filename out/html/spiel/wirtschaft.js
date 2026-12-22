// Wirtschafts-Reiter: Konjunktur und Wirtschaftsbereiche
(function() {
  var SPIEL = window.SPIEL;
  var econNum = SPIEL.econNum, grpEsc = SPIEL.grpEsc; // gemeinsam.js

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
  var ECON_LINES = [['growth', 'Wachstum', '--viz-s1', true], ['unemployment', 'Arbeitslosigkeit', '--viz-s2', false], ['inflation', 'Inflation', '--viz-s3', false]];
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
      // Je Kennzahl eine Zeile: links Name, aktueller Wert und Veränderung zum Wert vor etwa einem Jahr, rechts Säulen je Jahr (VIZ.saeulen).
      // Vergangene Jahre: reale Jahreswerte, ab 2025 Mittel der Monate im Spiel; das laufende Jahr zeigt den aktuellen Monat wie die Zahl links.
      var yearAgo = new Date(now.date.getFullYear() - 1, now.date.getMonth());
      var before = data.reduce(function(a, d) { return Math.abs(new Date(d.date) - yearAgo) < Math.abs(new Date(a.date) - yearAgo) ? d : a; });
      var jahre = function(feld) {
          var out = [];
          for (var y = 2019; y < Q.year; y++) {
              var real = REAL_ECON.filter(function(r) { return r.date.getFullYear() == y; });
              var werte = (real.length ? real : records.filter(function(r) { return new Date(r.date).getFullYear() == y; })).map(function(r) { return r[feld]; });
              if (werte.length) out.push([y, d3.mean(werte)]);
          }
          return out.concat([[Q.year, now[feld]]]);
      };
      var reihen = ECON_LINES.map(function(l) { return jahre(l[0]); });
      // gleicher Maßstab für alle drei; in schweren Krisen kleiner, damit alles auf eine Seite passt
      var punkte = d3.sum(reihen, function(r) { return Math.max(0, d3.max(r, function(d) { return d[1]; })) - Math.min(0, d3.min(r, function(d) { return d[1]; })); });
      var proPunkt = Math.min(13, 300 / punkte);
      var html = ECON_LINES.map(function(l, i) {
          var v = now[l[0]], delta = v - before[l[0]], flat = Math.abs(delta) < 0.05;
          var mood = flat ? '' : (delta > 0) == l[3] ? ' good' : ' bad';
          return '<div class="konj"><div class="konj_text"><h2>' + l[1] + '</h2><div class="konj_wert">' + econNum(v) + ' %</div>' +
              '<div class="konj_delta' + mood + '" title="Veränderung zum Vorjahr in Prozentpunkten">' + (flat ? '±' : delta > 0 ? '▲ ' : '▼ ') + econNum(Math.abs(delta)) + ' zum Vorjahr</div></div>' +
              '<div class="konj_bild" id="konj_' + l[0] + '"></div></div>';
      }).join('');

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
      // eigener Abschnitt „Wirtschaftsbereiche“ (Pille, status.scene.dry); ältere Szenenstände: unter dem Verlauf
      var secBox = document.getElementById('econ_sectors_view');
      // Ansicht (Branchenwachstum oder Branchenanteile) wählen die Pillen des Ordners (SEC_SUB)
      var sec = '', pie = null;
      if (window.econView != 'share') {
          // Wachstum: Balken an einer durchgehenden Nulllinie, die so weit links liegt, wie das stärkste Minus Platz braucht
          var min = Math.min(0, d3.min(rows, function(r) { return r.rate || 0; })), max = Math.max(1, d3.max(rows, function(r) { return r.rate || 0; }));
          var prozent = function(v) { return (100 * v / (max - min)).toFixed(2) + '%'; };
          sec = '<div class="branchen" style="--null:' + prozent(-min) + '">' + rows.slice().sort(function(a, b) { return (b.rate || 0) - (a.rate || 0); }).map(function(r) {
              var v = r.rate || 0;
              return '<div class="branche"><span>' + r.s.name + '</span><span class="branche_bild"><i class="' + (v < 0 ? 'neg' : 'pos') + '" style="left:' +
                  prozent(Math.min(v, 0) - min) + ';width:' + prozent(Math.abs(v)) + '"></i></span><b>' +
                  (r.rate === null || r.rate === undefined ? '–' : (v > 0 ? '+' : '') + econNum(v) + ' %') + '</b></div>';
          }).join('') + '</div>';
      } else {
          // Anteile an Wertschöpfung und Beschäftigten: zwei Kreise nebeneinander nach den acht Farbgruppen (ECON_GROUPS) in derselben
          // Reihenfolge, darunter eine gemeinsame Legende; die kleinen Bereiche zusammen als „Übrige“, einzeln im Tooltip
          var GC = ['--viz-s1', '--viz-s2', '--viz-s3', '--viz-s4', '--viz-s5', '--viz-s6', '--viz-s7', '--viz-other'];
          pie = ECON_GROUPS.map(function(name, g) {
              var members = rows.filter(function(r) { return r.s.group == g; }), summe = function(k) { return d3.sum(members, function(r) { return r[k]; }); };
              return {name: g == 7 ? 'Übrige' : name, color: 'var(' + GC[g] + ')', share: summe('share'), jobShare: summe('jobShare'),
                      tip: g == 7 ? members.map(function(r) { return r.s.name; }).join('; ') : ''};
          });
          var other = pie.pop();
          pie.sort(function(a, b) { return b.share - a.share; }).push(other);
          sec = '<div class="kreis_paar"><div class="kreis_feld"><h2>Wertschöpfung</h2><svg id="econ_pie_share"></svg></div>' +
              '<div class="kreis_feld"><h2>Beschäftigte</h2><svg id="econ_pie_jobShare"></svg></div></div>' +
              VIZ.kreisLegende(pie.map(function(d) {
                  return {color: d.color, name: d.name, tip: grpEsc(d.tip), werte: [econNum(d.share) + ' %', econNum(d.jobShare) + ' %']};
              }), ['Wertschöpfung', 'Beschäftigte']);
      }
      if (secBox) secBox.innerHTML = sec; else html += '<div class="viz_card"><h1>Wirtschaftsbereiche</h1>' + sec + '</div>';
      box.innerHTML = html;
      if (pie) {
          [['share', 'Wertschöpfung'], ['jobShare', 'Beschäftigte']].forEach(function(k) {
              VIZ.kreis(document.getElementById('econ_pie_' + k[0]), {
                  label: k[1] + ' nach Wirtschaftsbereichen',
                  teile: pie.map(function(d) { return {v: d[k[0]], color: d.color, tip: d.name + ': ' + econNum(d[k[0]]) + ' %' + (d.tip ? ' (' + d.tip + ')' : '')}; })
              });
          });
          VIZ.kreisZeigen(secBox || box);
      }
      ECON_LINES.forEach(function(l, i) {
          VIZ.saeulen(document.getElementById('konj_' + l[0]), {werte: reihen[i], color: 'var(' + l[2] + ')', proPunkt: proPunkt,
              unten: i == ECON_LINES.length - 1, label: l[1] + ' in Prozent seit 2019'});
      });
  };
}());
