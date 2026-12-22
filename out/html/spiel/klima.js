// Klima-Reiter: Verlauf und aktueller Stand, dazu die Energiepreise im Status
(function() {
  var SPIEL = window.SPIEL;
  var econNum = SPIEL.econNum, econDate = SPIEL.econDate, grpEsc = SPIEL.grpEsc; // gemeinsam.js

  // Klima-Reiter in zwei Abschnitten: oben der Verlauf als Liniendiagramm mit fester Zeitachse 2020-2045 in drei Ansichten
  // (Emissionen gesamt, Emissionen aller Sektoren, Strommix), unten der aktuelle Stand (Ring der Emissionen nach Sektoren,
  // Ring des Strommixes; Energiepreise in fünf Stufen stehen im Status, drawEnergie). Daten und Modell: source/scenes/climate_data.scene.dry
  // (dendryUI.game.CLIM), Werte cl_* in den Qualities. Die beschlossenen Maßnahmen stehen auf der Karte „Klimaschutz und Energie“.
  // Reale Werte vor dem Spielstart (Jahresmittel, in der Jahresmitte eingezeichnet):
  // - Treibhausgase gesamt: CLIM.REAL (Umweltbundesamt).
  // - Haushaltsstrom 2020-2024: BDEW-Strompreisanalyse Dezember 2024 (31,81 / 32,16 / 37,91 / 45,73 / 40,92 ct/kWh, 3 500 kWh im Jahr).
  // - CO2-Preis Heizen und Tanken (BEHG): 2021 25, 2022 und 2023 je 30, 2024 45 Euro/t.
  // - Sektoren, Strommix, Gas und Industriestrom: real nur 2024 (Startwerte in CLIM).
  var KL_X0 = 2020, KL_X1 = 2045.5, KL_START = 2024 + 10 / 12;
  var KL_VIEWS = [['emis', 'Emissionen'], ['sek', 'Sektoren'], ['mix', 'Strommix']];
  // [Name, Einheit, Nachkommastellen, reale Jahreswerte]
  var HISTORY_KLIMA = Object.assign({haushaltsstrom: [], co2_national: [], sektoren: [], strommix: {}, eu_ets: [], gas_haushalte: [], industriestrom: [], geschaetzt: {}},
      window.HISTORY && window.HISTORY.klima);
  // geschätzte Werte (history_data.js, „geschaetzt“) bis einschließlich dieses Jahres, als Zeitpunkt in der Jahresmitte
  var klEst = function(key) { var y = HISTORY_KLIMA.geschaetzt[key]; return y ? y + 0.5 : null; }; // out/html/history_data.js
  var KL_P0 = [40.9, 12.3, 17.2, 45];
  // Einschätzung der Preise (ANNAHME des Spiels): Obergrenzen für sehr niedrig, niedrig, mittel, hoch, darüber sehr hoch, je Preis in Q.cl_price.
  // Grob an der Spanne 2020-2024 ausgerichtet (Haushaltsstrom 32-46 ct, Gas 7 bis über 15 ct, Industriestrom 17-43 ct).
  // Energiepreis Haushalte = Mittel der Stufen von Haushaltsstrom und Gas (gerundet), Industrie = Stufe des Industriestroms.
  // Farbe aus Sicht der Verbraucher*innen (grün günstig, rot teuer).
  var KL_LEVELS = [[28, 34, 40, 46], [7, 9.5, 12, 15], [12, 15, 19, 25]];
  var KL_WORDS = ['sehr niedrig', 'niedrig', 'mittel', 'hoch', 'sehr hoch'];
  var klLevel = function(i, v) { var b = KL_LEVELS[i]; return b.filter(function(x) { return v >= x; }).length; };
  // Strommix im Ring (aktueller Stand): [Name, Indizes in CLIM.MIX, Farbe]
  var KL_MIX_NOW = [['Wind', [0], '--kl-m1'], ['Photovoltaik', [1], '--kl-m2'], ['Biomasse, Wasser u. a.', [2, 3, 4], '--kl-m3'],
                    ['Erdgas', [5], '--kl-m6'], ['Kohle', [6, 7], '--kl-m8'], ['Sonstige', [8], '--kl-m9']];
  // Strommix zusammengefasst: [Name, Indizes in CLIM.MIX, Farbe]
  var KL_MIX = [['Erneuerbare', [0, 1, 2, 3, 4], '--kl-paris'], ['Wind', [0], '--kl-m1'], ['Photovoltaik', [1], '--kl-m2'],
                ['Erdgas', [5], '--kl-m6'], ['Kohle', [6, 7], '--kl-m8']];
  var KL_SEC_COLORS = ['--viz-s1', '--viz-s2', '--viz-s3', '--viz-s4', '--viz-s5', '--viz-s6'];
  window.klView = 'emis';
  window.klFocus = null;

  window.drawClimate = function() {
      var box = document.getElementById('klima_view');
      var Q = dendryUI.dendryEngine.state.qualities;
      if (!box || !window.d3 || Q.year === undefined) return;
      if (!dendryUI.game.CLIM) dendryUI.dendryEngine._runActions(dendryUI.game.scenes.climate_data.onArrival);
      var C = dendryUI.game.CLIM;
      if (!Q.cl_st) {
          box.innerHTML = '<p class="poll_note">Dieser Spielstand ist älter als der Reiter „Klima“. Die Diagramme erscheinen nach dem nächsten Monatswechsel.</p>';
          return;
      }
      var view = KL_VIEWS.filter(function(v) { return v[0] == window.klView; })[0] ? window.klView : 'emis';
      var toT = function(d) { var dt = new Date(d); return dt.getFullYear() + dt.getMonth() / 12; };
      var nowT = Q.year + (Q.month - 1) / 12;
      var recs = (Q.cl_records || []).map(function(r) { return {t: toT(r.date), e: r.e, s: r.s, m: r.m, p: r.p}; });
      var nowRec = {t: nowT, e: Q.cl_total || 649.8, s: Q.cl_sec || C.START, m: Q.cl_mix || C.MIX_2024, p: (Q.cl_price || KL_P0).slice(0, 4)};
      if (!recs.length || recs[recs.length - 1].t < nowT - 0.01) recs.push(nowRec);
      // Verlauf einer Größe: reale Jahreswerte, Startwert im November 2024, dann Monatswerte des Spiels
      var hist = function(real, start, get) {
          return real.map(function(r) { return [r[0] + 0.5, r[1]]; }).concat([[KL_START, start]],
              recs.filter(function(r) { return r.t > KL_START + 0.01; }).map(function(r) { return [r.t, get(r)]; }));
      };
      var sum = function(a, idx) { return idx.reduce(function(x, k) { return x + (a[k] || 0); }, 0); };

      // Serien je Ansicht: {pts, color, cls, label, end}
      var series = [], unit = '', marks = [];
      if (view == 'emis') {
          unit = 'Mio. t CO2-Äquivalente';
          var proj = Q.cl_proj && Q.cl_proj.length ? Q.cl_proj : null;
          if (!proj) {
              // vor dem ersten Monatswechsel: Prognose auf einer Kopie rechnen
              var Qc = Object.assign({}, Q);
              C.project(Qc);
              proj = Qc.cl_proj;
          }
          var past = C.REAL.filter(function(r) { return r[0] >= 2018 && r[0] < 2024; });
          series.push({pts: hist(past, 650, function(r) { return r.e; }), color: '--kl-game', cls: 'main', label: 'Emissionen'});
          series.push({pts: proj, color: '--kl-game', cls: 'proj', label: 'Prognose', end: 'Prognose'});
          series.push({pts: [[KL_START, 650]].concat(C.KSG.map(function(k) { return [k[0] + 0.5, k[1]]; })), color: '--kl-ksg', cls: 'ksg',
                       label: 'Klimaschutzgesetz', end: 'Gesetz'});
          var zeroT = 2024 + 2 * C.BUDGET / C.co2Of(C.START);
          series.push({pts: [[2024, 650], [zeroT, 0], [KL_X1, 0]], color: '--kl-paris', cls: 'paris', label: 'Paris-Pfad', end: 'Paris'});
          marks.push({t: 2030.5, v: C.TARGET_2030, color: '--kl-ksg', text: 'Ziel 2030'});
      } else if (view == 'sek') {
          unit = 'Mio. t CO2-Äquivalente';
          C.SECTORS.forEach(function(s, i) {
              series.push({pts: hist(HISTORY_KLIMA.sektoren[i] || [], C.START[i], function(r) { return r.s[i]; }), color: KL_SEC_COLORS[i], cls: 'main', label: s.name,
                           end: s.name.split(' ')[0]});
          });
      } else if (view == 'mix') {
          unit = 'Prozent der Stromerzeugung';
          KL_MIX.forEach(function(g) {
              series.push({pts: hist(HISTORY_KLIMA.strommix[g[0]] || [], sum(C.MIX_2024, g[1]), function(r) { return sum(r.m, g[1]); }), color: g[2],
                           cls: g[0] == 'Erneuerbare' ? 'main bold' : 'main', label: g[0], end: g[0], estTo: g[0] == 'Erneuerbare' ? null : klEst('strommix')});
          });
      }

      // Aktueller Stand auf einen Blick: Ring der Emissionen nach Sektoren, Ring des Strommixes (Energiepreise: drawEnergie im Status).
      // Ein Klick auf einen Ring wählt die Ansicht für den Verlauf darüber.
      // aus „Aktueller Stand“ zur Pille „Verlauf“ (erster Abschnitt) mit der passenden Ansicht
      var goVerlauf = function(v) { return 'window.klView = \'' + v + '\'; window.klFocus = null; window.sidebarSec[window.statusTab] = 0; window.updateSidebar();'; };
      var secNow = nowRec.s, secSum = secNow.reduce(function(a, b) { return a + b; }, 0);
      var rings = [
          {title: 'Emissionen', vals: secNow, colors: KL_SEC_COLORS, names: C.SECTORS.map(function(s) { return s.name; }),
           fmt: function(v) { return econNum(v, 0) + ' Mt'; }, big: econNum(secSum, 0), small: 'Mio. t',
           pick: function() { return goVerlauf('sek'); }, sel: null},
          {title: 'Strommix', vals: KL_MIX_NOW.map(function(g) { return sum(nowRec.m, g[1]); }), colors: KL_MIX_NOW.map(function(g) { return g[2]; }),
           names: KL_MIX_NOW.map(function(g) { return g[0]; }), fmt: function(v) { return econNum(v, 0) + ' %'; },
           big: econNum(sum(nowRec.m, [0, 1, 2, 3, 4]), 0) + ' %', small: 'erneuerbar',
           pick: function() { return goVerlauf('mix'); }, sel: null}
      ];
      var top = '<div class="kl_now_grid">' + rings.map(function(r, j) {
          return '<div class="kl_panel' + ((j == 0 && view != 'mix') || (j == 1 && view == 'mix') ? ' sel' : '') + '"><div class="kl_panel_title">' + r.title + '</div>' +
              '<svg id="kl_ring' + j + '" class="kl_ring" width="120" height="120" role="img" aria-label="' + r.title + '"></svg><div class="kl_ringlegend">' +
              r.vals.map(function(v, k) {
                  return '<div class="kl_leg' + (r.sel === String(k) ? ' sel' : '') + '" onclick="' + r.pick(k) + '">' +
                      '<span class="econ_swatch" style="background:var(' + r.colors[k] + ')"></span>' +
                      '<span class="kl_leg_name">' + r.names[k] + '</span><span class="kl_leg_val">' + r.fmt(v) + '</span></div>';
              }).join('') + '</div></div>';
      }).join('') + '</div>';
      // zwei Abschnitte (Pillen, status.scene.dry): Verlauf (#klima_view) und Aktueller Stand (#klima_now_view)
      var nowBox = document.getElementById('klima_now_view');
      // Ansicht (Emissionen, Sektoren, Strommix) wählen die Pillen des Ordners (SEC_SUB)
      box.innerHTML = '<div id="kl_graph" class="viz_card"></div>' +
          (nowBox ? '' : '<h1>Aktueller Stand</h1>' + top);
      if (nowBox) nowBox.innerHTML = top;
      rings.forEach(function(r, j) {
          var R = 56, g0 = d3.select('#kl_ring' + j).append('g').attr('transform', 'translate(60,60)');
          g0.selectAll(null).data(d3.pie().sort(null)(r.vals.map(function(v) { return Math.max(0, v); }))).enter().append('path')
              .attr('class', function(d, k) { return 'kl_arc' + (r.sel !== null && r.sel != String(k) ? ' dim' : ''); })
              .style('fill', function(d, k) { return 'var(' + r.colors[k] + ')'; })
              .on('click', function(ev, d) { (new Function(r.pick(d.index)))(); })
              .attr('d', d3.arc().innerRadius(R * 0.7).outerRadius(R))
              .append('title').text(function(d, k) { return r.names[k] + ': ' + r.fmt(r.vals[k]); });
          g0.append('text').attr('class', 'kl_ring_big').attr('text-anchor', 'middle').attr('y', 4).text(r.big);
          g0.append('text').attr('class', 'kl_ring_small').attr('text-anchor', 'middle').attr('y', 18).text(r.small);
      });

      // Diagramm. Die Achse beginnt bei der frühesten Reihe der Ansicht (mindestens 2020); ohne reale Werte beim Spielstart,
      // statt leere Vergangenheit zu zeigen. Historische Werte: out/html/history_data.js
      var firstT = d3.min(series, function(s) { return d3.min(s.pts.filter(function(d) { return d[1] !== null && d[1] !== undefined; }), function(d) { return d[0]; }); });
      var x0 = Math.max(KL_X0, Math.floor(firstT));
      var shortUnit = view == 'mix' ? ' %' : ' Mio. t';
      var col = function(c) { return 'var(' + c + ')'; };
      var hiV = d3.max(series, function(s) { return d3.max(s.pts.filter(function(d) { return d[0] >= x0 - 1; }), function(d) { return d[1]; }); }) || 1;
      marks.forEach(function(mk) { hiV = Math.max(hiV, mk.v); });
      VIZ.line(document.getElementById('kl_graph'), {
          label: unit, unit: unit, legend: true, area: true,
          focus: window.klFocus, onFocus: function(k) { window.klFocus = k; },
          xDomain: [x0, KL_X1], yDomain: [0, hiV * 1.08],
          xTicks: [2020, 2025, 2030, 2035, 2040, 2045],
          now: nowT,
          snap: function(t) { return t < KL_START ? Math.floor(t) + 0.5 : Math.floor(t * 12 + 0.001) / 12; },
          title: function(t) { return t < KL_START ? String(Math.floor(t)) : econDate(new Date(Math.floor(t), Math.floor((t % 1) * 12 + 0.001))); },
          value: function(v) { return econNum(Math.max(0, v), 0) + shortUnit; },
          marks: marks.map(function(mk) { return {x: mk.t, y: mk.v, color: col(mk.color), text: mk.text}; }),
          series: series.map(function(s, i) {
              return {key: String(i), name: s.label, color: col(s.color), points: s.pts, range: 0.5, estTo: s.estTo,
                      dash: s.cls == 'main' || s.cls == 'main bold' ? '' : s.cls, bold: s.cls == 'main bold',
                      dot: false};
          }).map(function(s, i) {
              // Punkt auf dem aktuellen Wert nur bei den Reihen des Spielverlaufs
              var pts = s.points.filter(function(d) { return d[1] !== null && d[1] !== undefined; });
              if (series[i].cls.indexOf('main') >= 0 && pts.length && pts[pts.length - 1][0] <= nowT + 0.01) delete s.dot;
              return s;
          })
      });
  };
  // Energiepreise in Worten als Zeilen im Status-Abschnitt „Wirtschaft und Klima“ (#energie_view), Zahlen im Tooltip.
  // Q.cl_price = [Haushaltsstrom, Gas Haushalte, Industriestrom, CO2 national, CO2 EU-ETS]
  window.drawEnergie = function() {
      var box = document.getElementById('energie_view');
      if (!box) return;
      var Q = dendryUI.dendryEngine.state.qualities;
      var cp = Q.cl_price || KL_P0.concat([65]), ct = function(v) { return econNum(v, 1) + ' ct/kWh'; };
      var prices = [
          {name: 'Haushalte', lv: Math.round((klLevel(0, cp[0]) + klLevel(1, cp[1])) / 2),
           tip: 'Haushaltsstrom (' + ct(cp[0]) + ') und Gas für Haushalte (' + ct(cp[1]) + '); im Gaspreis steckt der CO2-Preis fürs Heizen (' + cp[3] + ' Euro/t).'},
          {name: 'Industrie', lv: klLevel(2, cp[2]),
           tip: 'Industriestrom (' + ct(cp[2]) + '); im Strompreis steckt der CO2-Preis im EU-Emissionshandel (' + (cp[4] || 65) + ' Euro/t).'}
      ];
      box.innerHTML = prices.map(function(p) {
          return '<p>Energiepreise ' + p.name + ': <span class="kl_word l' + p.lv + '" tabindex="0" data-tip="' + grpEsc(p.tip) + '">' + KL_WORDS[p.lv] + '</span></p>';
      }).join('');
  };
}());
