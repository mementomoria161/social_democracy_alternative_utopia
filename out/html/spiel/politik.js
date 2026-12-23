// Politik-Reiter: Parteien, Strömungen und Interessengruppen
(function() {
  var SPIEL = window.SPIEL;
  var REAL_POLLS = SPIEL.REAL_POLLS; // umfragen.js
  var econNum = SPIEL.econNum, grpEsc = SPIEL.grpEsc, tinte = SPIEL.tinte; // gemeinsam.js

  // Politik-Reiter (neu gestaltet Dez. 2026): drei Ansichten, je eine Darstellung, die zu ihren Daten passt; keine Liste mehr darunter.
  // - Parteien: Liste wie im Bundestag, daneben Balken auf einer X-Achse von feindselig bis sehr freundlich, ab der neutralen Mitte;
  //   Balkenfarbe = Verhältnis (GRP_REL), wie der Unmut bei den Strömungen.
  // - Strömungen: oben ein Balken für die ganze Partei (100 %), bündig darunter ihre Strömungen, maßstäblich so breit wie ihr Anteil
  //   (Fläche = Unmut); von dort Wege zu den Interessengruppen, die sie stärken (grün) oder schwächen (rot).
  // - Interessengruppen: nur Netz und Legende. In der Mitte die eigene Partei mit kräftigen Linien zu jeder Gruppe (Farbe = Verhältnis),
  //   dünn dahinter die Bündnisse und Konflikte der Gruppen untereinander; Kreisgröße = Stärke, Pfeil = Trend.
  // Jede Interessengruppe hat überall ihre eigene Farbe (color in groups_data).
  // Daten und Modell: source/scenes/groups_data.scene.dry (dendryUI.game.GRP), Werte g_/gm_/gr_/ga_<id> und gl_<a>_<b> in den Qualities.
  // Kurs und Richtungsbeschlüsse über den Strömungen (Daten: source/scenes/richtung_data.scene.dry); Einzelheiten im Tooltip
  function kursZeile(Q) {
      var eng = dendryUI.dendryEngine;
      if (!dendryUI.game.RICHTUNG) eng._runActions(dendryUI.game.scenes.richtung_data.onArrival);
      var R = dendryUI.game.RICHTUNG, tip = '';
      var beschl = Object.keys(R.FRAGEN).map(function(k) {
          var f = R.FRAGEN[k], n = Q['linie_' + f.id];
          return n ? '<li>' + grpEsc(f.name) + ': <b>' + grpEsc(f[R.partei(Q)][n - 1][0]) + '</b></li>' : '';
      }).join('');
      var wider = R.widerspruch(Q).map(function(w) { return '<li>' + grpEsc(w[1]) + ' (' + grpEsc(Q[R.FN[w[0]]]) + ')</li>'; }).join('');
      tip = (beschl ? '<p>Beschlüsse des Parteitags:</p><ul>' + beschl + '</ul>' : '<p>Der Parteitag hat noch keine Richtungsfrage entschieden.</p>') +
          (wider ? '<p>Das sorgt für wachsenden Unmut:</p><ul>' + wider + '</ul>' : '');
      return '<p class="pol_kurs" tabindex="0" data-tip-title="Kurs der Partei" data-tip="' + tip.replace(/&/g, '&amp;').replace(/"/g, '&quot;') + '">Kurs: <b>' +
          (Q.ideology ? grpEsc(R.KURSE[R.partei(Q)][Q.ideology].name) : 'offen') + '</b>' + (Q.kurs_fest ? ' (im Grundsatzprogramm)' : '') + '</p>';
  }
  window.grpSel = null;
  window.grpView = 'groups'; // beim Start die Interessengruppen
  var GRP_FACTIONS = [['left', 'f_left'], ['labor', 'f_labor'], ['center', 'f_center'], ['reformist', 'f_reformist'], ['neorevisionist', 'f_neorev']];
  // Eine Farbskala für alle Verhältnisse (Gruppen, Parteien): Stufen wie source/qdisplays/relationships.qdisplay.dry
  var GRP_REL = [[5, 'feindselig', '#9d174d'], [14.9, 'eisig', '#d1334a'], [29.9, 'kalt', '#e8663d'], [39.9, 'kühl', '#e9a15f'],
                 [54.9, 'neutral', '#90939c'], [64.9, 'warm', '#7cc79a'], [74.9, 'freundlich', '#2fa774'], [Infinity, 'sehr freundlich', '#0d7a5f']];
  // Unmut der Strömungen (qdisplays/dissent) auf dieselben Farben: wenig Unmut grün, viel Unmut rot
  var GRP_DIS = [[4.999, 'sehr gering', 7], [14.999, 'gering', 5], [30.999, 'mittel', 3], [49.999, 'hoch', 2], [Infinity, 'sehr hoch', 0]];
  var GRP_STR = [[10, 'kaum vorhanden'], [25, 'schwach'], [45, 'mittel'], [65, 'stark'], [Infinity, 'sehr stark']];
  var GRP_FSTR = [[10, 'schwach'], [25, 'mittel'], [40, 'stark'], [60, 'sehr stark'], [Infinity, 'dominant']]; // qdisplays/strength
  var GRP_PARTIES = ['linke', 'gruene', 'fdp', 'union', 'afd', 'bsw']; // von links nach rechts
  var grpStep = function(tab, x) { for (var i = 0; i < tab.length; i++) if (x < tab[i][0]) return tab[i]; return tab[tab.length - 1]; };
  var grpRel = function(r) { return grpStep(GRP_REL, r); };
  var grpDis = function(x) { var s = grpStep(GRP_DIS, x); return [s[0], s[1], GRP_REL[s[2]][2]]; };
  var grpRad = function(x) { return x < 0.05 ? 'keine' : x < 0.14 ? 'sehr gering' : x < 0.24 ? 'gering' : x < 0.44 ? 'eher gering' : x < 0.69 ? 'mittel' : x < 1 ? 'hoch' : 'sehr hoch'; };
  window.grpStrengthWord = function(x) { return grpStep(GRP_STR, x || 0)[1]; }; // für glossar_daten.js
  var grpWord = function(txt, col) { return '<b class="grp_word" style="color:' + col + '">' + txt + '</b>'; };
  var grpList = function(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' und ' + a[a.length - 1]; };
  // lange Beschriftungen auf zwei Zeilen: am Leerzeichen, das der Mitte am nächsten liegt
  var grpLines = function(t) {
      if (t.length <= 14 || t.indexOf(' ') < 0) return [t];
      var best = -1;
      for (var i = 0; i < t.length; i++) if (t[i] == ' ' && (best < 0 || Math.abs(i - t.length / 2) < Math.abs(best - t.length / 2))) best = i;
      return [t.slice(0, best), t.slice(best + 1)];
  };

  window.drawGroups = function() {
      var box = document.getElementById('groups_view');
      var Q = dendryUI.dendryEngine.state.qualities;
      if (!box || !window.d3 || Q.year === undefined) return;
      if (!dendryUI.game.GRP) dendryUI.dendryEngine._runActions(dendryUI.game.scenes.groups_data.onArrival);
      var GRP = dendryUI.game.GRP, P = Q.player == 'linke' ? 'linke' : 'spd';
      var zur = 'zur ' + (Q.pp_dat || 'der SPD').replace(/^der /, '');
      // Werte (alte Spielstände ohne Gruppen: Startwerte)
      var G = GRP.groups.map(function(g) {
          var s = Q['g_' + g.id] !== undefined ? Q['g_' + g.id] : (g.link ? GRP.fromThousands(Q[g.link + '_strength']) : g.start);
          return {g: g, id: g.id, s: s, m: Q['gm_' + g.id] || 0, r: Q['gr_' + g.id] !== undefined ? Q['gr_' + g.id] : g.rel[P],
                  a: Q['ga_' + g.id] !== undefined ? Q['ga_' + g.id] : (s >= 10 ? 1 : 0), why: (Q.grp_why || {})[g.id] || ''};
      });
      var byId = {};
      G.forEach(function(d) { byId[d.id] = d; });
      var showNeo = Q.neorevisionism > 0;
      var facs = GRP_FACTIONS.filter(function(f) { return f[0] != 'neorevisionist' || showNeo; });
      var facName = {};
      facs.forEach(function(f) { facName[f[0]] = Q[f[1]] || f[0]; });
      var partyName = {spd: Q.pp_name || 'SPD', linke: Q.op_name || 'Linke', union: 'CDU/CSU', gruene: 'Grüne', fdp: 'FDP', bsw: 'BSW', afd: 'AfD',
                       sapd: 'Soziale Linke', srpd: 'Neue Mitte'};
      var partyColor = {spd: Q.pp_color || '#E3000F', linke: Q.op_color || '#BE3075', union: document.body.classList.contains('dark-mode') ? '#888888' : '#151518', gruene: '#46962B', fdp: '#E6C800', bsw: '#7D254F', afd: '#009EE0',
                        sapd: '#c40000', srpd: '#F4A460'};
      // Abspaltungen der eigenen Partei (events/soziale_linke_gegruendet: Parteilinke, events/neue_mitte_gegruendet: rechter Flügel) erscheinen,
      // sobald sie gegründet sind, an ihrem Platz im Spektrum: Soziale Linke neben der Linken, Neue Mitte zwischen Grünen und FDP
      var PL = GRP_PARTIES.slice();
      if (Q.sapd_formed) PL.splice(PL.indexOf('linke') + 1, 0, 'sapd');
      if (Q.srpd_formed) PL.splice(PL.indexOf('fdp'), 0, 'srpd');
      var splitOf = {sapd: 'Die Parteilinke', srpd: 'Der rechte Flügel'};
      // vor dem ersten Monatswechsel gibt es noch keine Spielumfrage: letzter realer Monatswert (Oktober 2024)
      var lastReal = REAL_POLLS[REAL_POLLS.length - 1];
      var votes = function(p) {
          if (Q[p + '_votes'] != null) return Math.max(0, Q[p + '_votes']);
          return lastReal[Q.player == 'linke' && (p == 'spd' || p == 'linke') ? (p == 'spd' ? 'linke' : 'spd') : p] || 0;
      };
      var trendWord = function(m) { return m > 0.4 ? 'wachsend' : m < -0.4 ? 'schwindend' : 'stabil'; };
      var view = window.grpView == 'facs' || window.grpView == 'parties' ? window.grpView : 'groups';

      var parties = PL.map(function(p) {
          return {p: p, r: Q[p + '_relation'],
                  members: G.filter(function(d) { return (d.g.parties || []).some(function(pn) { return GRP.slot(Q, pn) == p; }); }).map(function(d) { return d.id; })};
      });
      var hilfe = '<span class="gl" data-gl="politik_reiter" tabindex="0">So liest man die Grafik</span>';
      var html = '', edges = [], facPos = {}, W = box.clientWidth || 320;

      if (view == 'parties') {
          // beste Beziehung zuerst; Abspaltungen ohne Verhältniswert ans Ende
          var skala = [[0, 'feindselig'], [25, 'kalt'], [50, 'neutral'], [75, 'freundlich'], [100, 'sehr<br>freundlich']];
          if (W < 400) skala = [skala[0], skala[2], skala[4]];
          html = '<table class="gov_table pol_parteien">' +
              parties.slice().sort(function(a, b) { return (b.r === undefined ? -1 : b.r) - (a.r === undefined ? -1 : a.r); }).map(function(o) {
                  var hat = o.r !== undefined, von = Math.min(50, Math.max(0, o.r)), bis = Math.max(50, Math.min(100, o.r));
                  return '<tr data-key="p:' + o.p + '" tabindex="0"><td><span class="box" style="background-color:' + partyColor[o.p] + '"></span></td><td>' + partyName[o.p] + '</td>' +
                      '<td class="pol_achse">' + (hat ? '<i style="left:' + von + '%;right:' + (100 - bis) + '%;background:' + grpRel(o.r)[2] + '"></i>' : '<small>Abspaltung</small>') + '</td></tr>';
              }).join('') + '<tr class="pol_skala"><td></td><td></td><td class="pol_achse">' +
              skala.map(function(s) { return '<span style="left:' + s[0] + '%">' + s[1] + '</span>'; }).join('') + '</td></tr></table>';
      } else if (view == 'facs') {
          // Breite der Abschnitte = Anteil an der Partei, streng maßstäblich; ganze Prozente nach größtem Rest, zusammen 100
          var fuge = 3, frei = W - fuge * (facs.length - 1), summe = facs.reduce(function(a, f) { return a + (Q[f[0] + '_strength'] || 0); }, 0) || 1;
          var anteil = facs.map(function(f) { return 100 * (Q[f[0] + '_strength'] || 0) / summe; }), proz = anteil.map(Math.floor);
          var fehlt = 100 - proz.reduce(function(a, b) { return a + b; }, 0);
          anteil.map(function(a, i) { return i; }).sort(function(a, b) { return (anteil[b] - proz[b]) - (anteil[a] - proz[a]); }).slice(0, fehlt).forEach(function(i) { proz[i]++; });
          var x0 = 0;
          var gesamt = grpDis(Q.dissent_percent || 0);
          html = kursZeile(Q) + '<div class="pol_ganz" style="background:' + gesamt[2] + ';color:' + tinte(gesamt[2]) + '"><span class="no-gl"><b>' + partyName.spd + '</b> (Unmut ' + gesamt[1] + ')</span><b>100 %</b></div>' +
              '<div class="pol_kraefte">' + facs.map(function(f, i) {
              var h = (Q.fac_hist || {})[f[0]] || [], d = h.length >= 2 ? h[h.length - 1] - h[0] : 0; // Veränderung über die letzten Monate, ab einem Prozentpunkt
              var dis = grpDis(Q[f[0] + '_dissent'] || 0), b = frei * anteil[i] / 100;
              facPos[f[0]] = {x: x0, b: b};
              x0 += b + fuge;
              return '<div data-key="f:' + f[0] + '" tabindex="0" style="width:' + b.toFixed(1) + 'px;background:' + dis[2] + ';color:' + tinte(dis[2]) + '">' +
                  '<span class="pol_anteil">' + proz[i] + ' %' + (d >= 1 ? ' ▲' : d <= -1 ? ' ▼' : '') + '</span>' +
                  '<b class="no-gl">' + grpEsc(facName[f[0]]).replace(/(flügel|linke)$/, '\u00ad$1').replace('Gewerkschafts', 'Gewerk\u00adschafts') + '</b><span class="pol_unmut">(' + dis[1] + ')</span></div>';
          }).join('') + '</div><svg id="grp_graph" class="wege" role="img" aria-label="Welche Interessengruppen welche Strömung stärken oder schwächen"></svg>' +
              '<div class="econ_legend grp_legend"><span class="grp_scale">Unmut gering ' + GRP_DIS.map(function(x) { return '<i style="background:' + GRP_REL[x[2]][2] + '" title="' + x[1] + '"></i>'; }).join('') + ' hoch</span>' +
              '<span><i class="grp_line pos"></i>stärkt</span><span><i class="grp_line neg"></i>schwächt</span>' + hilfe + '</div>';
          G.forEach(function(d) {
              if (!d.a) return;
              var infl = d.g.infl[P] || {};
              for (var k in infl) if (facPos[k]) edges.push({a: d.id, b: 'f:' + k, d: d, f: k, cls: infl[k] > 0 ? 'pos' : 'neg', w: 1 + 6 * Math.abs(infl[k]) * d.s / 100});
          });
      } else {
          GRP.links.forEach(function(l) {
              var a = byId[l[0]], b = byId[l[1]];
              if (!a || !b) return;
              var r = GRP.linkVal(Q, l[0], l[1]);
              edges.push({a: a.id, b: b.id, von: a, nach: b, col: grpRel(r)[2], w: 1.5, aktiv: a.a && b.a});
          });
          // zuletzt, damit sie über den anderen Linien liegen
          G.forEach(function(d) { edges.push({a: 'wir', b: d.id, nach: d, wir: true, col: grpRel(d.r)[2], w: 4 + 4 * d.s / 100, aktiv: d.a}); });
          html = '<svg id="grp_graph" class="grp" role="img" aria-label="Verhältnis der Interessengruppen zu uns und untereinander"></svg>' +
              '<div class="econ_legend grp_legend"><span class="grp_scale">feindselig ' + GRP_REL.map(function(s) { return '<i style="background:' + s[2] + '" title="' + s[1] + '"></i>'; }).join('') + ' freundlich</span>' +
              '<span><i class="grp_line wir"></i>' + zur + '</span><span><i class="grp_line duenn"></i>untereinander</span><span>Kreisgröße: Stärke</span>' + hilfe + '</div>';
      }
      box.innerHTML = html;
      // schmale Abschnitte: Namen verkleinern, bis das längste Wort hineinpasst; geht es nicht, steht der Name unter dem Abschnitt (in der Grafik)
      var schmale = [];
      box.querySelectorAll('.pol_kraefte > div').forEach(function(el, i) {
          var b = el.querySelector('b');
          for (var g = 0.94; g > 0.74 && b.scrollWidth > b.clientWidth; g -= 0.04) b.style.fontSize = g.toFixed(2) + 'em';
          if (b.scrollWidth > b.clientWidth) { el.classList.add('schmal'); schmale.push(facs[i][0]); }
      });

      // Grafik über die ganze Breite, so hoch, dass alles auf die Seite passt
      var edgeSel = null, nodeSel = null;
      if (view != 'parties') {
          var schmal = W < 400, tools = document.getElementById('stats_sidebar'), svgEl = document.getElementById('grp_graph');
          var rest = [].slice.call(box.children).reduce(function(a, el) { return a + (el == svgEl ? 0 : el.offsetHeight); }, 0);
          var platz = tools.clientHeight - document.getElementById('ordner_fenster').offsetTop - rest - 114; // 114: Rahmen, Pillen, Innenabstand
          // Netz: Halbmesser aus Breite (Platz für die Namen) und Höhe, damit es immer ein Kreis ist; Strömungen: feste, flache Höhe
          var radius = Math.max(schmal ? 80 : 100, Math.min(W / 2 - (schmal ? 96 : 118), platz / 2 - 44));
          var H = view == 'facs' ? (schmal ? 270 : 288) : 2 * radius + 88;
          var svg = d3.select(svgEl).attr('width', W).attr('height', H).attr('viewBox', '0 0 ' + W + ' ' + H);
          G.forEach(function(d) { d.rad = (schmal ? 15 : view == 'groups' ? 23 : 18) * Math.sqrt(Math.max(4, d.s) / 100); }); // Fläche ~ Stärke
          var cx = W / 2, cy = H / 2, pfad;
          if (view == 'groups') {
              G.forEach(function(d, i) {
                  d.ang = i * 2 * Math.PI / G.length;
                  d.x = cx + radius * Math.sin(d.ang); d.y = cy - radius * Math.cos(d.ang);
              });
              pfad = function(e) {
                  if (e.wir) return 'M' + cx + ',' + cy + 'L' + e.nach.x + ',' + e.nach.y;
                  // zur Mitte gebogen, aber im Bogen um die eigene Partei herum
                  var a = e.von, b = e.nach, dx = (a.x + b.x) / 2 - cx, dy = (a.y + b.y) / 2 - cy, dm = Math.sqrt(dx * dx + dy * dy), frei = Math.min(52, radius * 0.7);
                  if (dm < 1) { dx = a.y - b.y; dy = b.x - a.x; }
                  var l = Math.sqrt(dx * dx + dy * dy) || 1, k = Math.max(0.65 * dm, 2 * frei - dm);
                  return 'M' + a.x + ',' + a.y + 'Q' + (cx + dx / l * k) + ',' + (cy + dy / l * k) + ' ' + b.x + ',' + b.y;
              };
          } else {
              // Gruppen unten, nach dem Schwerpunkt ihrer Einflüsse sortiert (wenig Kreuzungen), auf drei Höhen,
              // damit die Namen waagerecht Platz haben
              var mitteF = function(k) { return facPos[k].x + facPos[k].b / 2; };
              var schwer = function(d) {
                  var sw = 0, sx = 0, infl = d.g.infl[P] || {};
                  for (var k in infl) if (facPos[k]) { sw += Math.abs(infl[k]); sx += Math.abs(infl[k]) * mitteF(k); }
                  return sw ? sx / sw : W;
              };
              var reihen = 3, stufe = schmal ? 58 : 62, rand = schmal ? 20 : 30;
              G.slice().sort(function(a, b) { return schwer(a) - schwer(b); }).forEach(function(d, i) {
                  d.x = rand + (W - 2 * rand) * i / (G.length - 1);
                  d.y = H - 46 - stufe * (reihen - 1 - i % reihen);
                  d.ang = Math.PI; // Beschriftung unter dem Kreis
              });
              // die Wege verlassen den Abschnitt nebeneinander, in der Reihenfolge der Gruppen
              facs.forEach(function(f) {
                  var e = edges.filter(function(x) { return x.f == f[0]; }).sort(function(a, b) { return a.d.x - b.d.x; });
                  e.forEach(function(x, i) { x.x = facPos[f[0]].x + facPos[f[0]].b * (i + 1) / (e.length + 1); });
              });
              pfad = function(e) { var my = e.d.y * 0.5; return 'M' + e.x + ',0C' + e.x + ',' + my + ' ' + e.d.x + ',' + my + ' ' + e.d.x + ',' + e.d.y; };
          }
          edgeSel = svg.append('g').selectAll(null).data(edges).enter().append('path')
              .attr('class', function(e) { return 'grp_edge ' + (e.cls || (e.aktiv ? '' : 'inaktiv')); })
              .attr('stroke', function(e) { return e.col || null; }).attr('stroke-width', function(e) { return e.w; }).attr('d', pfad);
          nodeSel = svg.append('g').selectAll(null).data(G).enter().append('g')
              .attr('class', function(d) { return 'grp_node' + (d.a ? '' : ' inaktiv'); }).attr('data-key', function(d) { return d.id; })
              .attr('transform', function(d) { return 'translate(' + d.x + ',' + d.y + ')'; }).attr('tabindex', 0);
          nodeSel.each(function(d) {
              var g = d3.select(this), sin = Math.sin(d.ang), cos = Math.cos(d.ang), lines = grpLines(d.g.short), mitte = Math.abs(sin) < 0.3;
              g.append('circle').attr('r', d.rad).attr('class', 'grp_dot').attr('fill', d.g.color).attr('stroke', d.g.color);
              // Beschriftung waagerecht: oben und unten mittig, sonst außen neben dem Kreis
              var t = g.append('text').attr('class', 'grp_label').attr('text-anchor', mitte ? 'middle' : sin > 0 ? 'start' : 'end');
              var y0 = !mitte ? 0.35 - (lines.length - 1) * 0.525 : cos > 0 ? -0.4 - (lines.length - 1) * 1.05 : 0.95;
              t.attr('y', view == 'facs' ? 19 : mitte ? -cos * d.rad : 0); // Wege: alle Namen einer Reihe auf gleicher Höhe
              lines.forEach(function(line, i) { t.append('tspan').attr('x', mitte ? 0 : (sin > 0 ? 1 : -1) * (d.rad + 6)).attr('dy', (i ? 1.05 : y0) + 'em').text(line); });
              if (view == 'groups' && Math.abs(d.m) > 0.4) t.append('tspan').attr('class', 'grp_trend ' + (d.m > 0 ? 'up' : 'down')).text(d.m > 0 ? ' ▲' : ' ▼');
              if (mitte) { // am Rand der Grafik einrücken
                  var bb = t.node().getBBox(), schub = Math.max(0, -(d.x + bb.x)) - Math.max(0, d.x + bb.x + bb.width - W);
                  if (schub) t.attr('transform', 'translate(' + schub + ',0)');
              }
          });
          schmale.forEach(function(k, i) { // Namen zu schmaler Abschnitte, untereinander versetzt
              var f = facPos[k], rechts = f.x + f.b / 2 > W / 2;
              svg.append('text').attr('class', 'grp_label').attr('data-key', 'f:' + k).attr('x', rechts ? f.x + f.b : f.x).attr('y', 14 + 15 * i).attr('text-anchor', rechts ? 'end' : 'start')
                  .text(facName[k] + ' (' + grpDis(Q[k + '_dissent'] || 0)[1] + ')');
          });
          if (view == 'groups') {
              var wir = svg.append('g').attr('class', 'grp_node grp_wir').attr('data-key', 'wir').attr('transform', 'translate(' + cx + ',' + cy + ')').attr('tabindex', 0);
              wir.append('circle').attr('r', schmal ? 20 : 24).attr('class', 'grp_dot').attr('fill', partyColor.spd);
              wir.append('text').attr('text-anchor', 'middle').attr('dy', '0.35em').attr('fill', tinte(partyColor.spd)).text(partyName.spd);
          }
      }

      // Hervorhebung: ein Eintrag mit allem, was mit ihm verbunden ist
      var teile = [].slice.call(box.querySelectorAll('[data-key]'));
      var highlight = function(key) {
          var nb = {}; nb[key] = 1;
          edges.forEach(function(e) { if (e.a == key) nb[e.b] = 1; if (e.b == key) nb[e.a] = 1; });
          teile.forEach(function(el) {
              var k = el.getAttribute('data-key');
              el.classList.toggle('sel', k == key);
              el.classList.toggle('dim', !!key && !nb[k] && (view == 'facs' || !!el.closest('svg')));
          });
          if (edgeSel) edgeSel.classed('dim', function(e) { return !!key && e.a != key && e.b != key; });
      };
      var stat = function(label, word) { return label + ' ' + word; };
      var facts = function() { return '<p class="gl-facts">' + [].slice.call(arguments).filter(Boolean).join('<br>') + '</p>'; };
      var relTo = function(r) { var s = grpRel(r); return stat('Verhältnis ' + zur + ':', grpWord(s[1], s[2])); };
      // Erklärung zu einem Eintrag als Tooltip (glossar.js, data-tip-title / data-tip): [Titel, HTML]
      var card = function(key) {
          var t = '', h = '';
          if (byId[key]) {
              var d = byId[key], g = d.g;
              var infl = g.infl[P] || {}, up = [], down = [];
              for (var f in infl) if (facName[f]) (infl[f] > 0 ? up : down).push(facName[f]);
              var near = (g.parties || []).map(function(pn) { return partyName[GRP.slot(Q, pn)]; });
              var short = function(o) { return byId[o] ? byId[o].g.short : o; };
              var ally = GRP.allied(key, Q).map(short), opp = GRP.opposed(key, Q).map(short);
              // Fließtext aus Beschreibung und aktuellem Stand
              var txt = g.desc;
              if (g.link) txt += ' Derzeit mobilisiert die Bewegung rund ' + econNum(Q[g.link + '_strength'] || 0, 0) + ' Tausend Menschen, ihre Radikalisierung ist ' + grpRad(Q[g.link + '_radicalism'] || 0) + '.';
              if (d.why) txt += ' Was sie gerade bewegt: ' + d.why + '.';
              txt += ' Sie fordert derzeit: ' + g.demand(Q) + '.';
              if (near.length) txt += ' Nahe stehen ' + grpList(near) + '.';
              if (ally.length) txt += ' Verbündet mit ' + grpList(ally) + (opp.length ? ', im Konflikt mit ' + grpList(opp) : '') + '.';
              else if (opp.length) txt += ' Im Konflikt mit ' + grpList(opp) + '.';
              if (up.length || down.length) txt += ' In ' + (Q.pp_dat || 'der Partei') + ' ' + (up.length ? 'stärkt sie ' + grpList(up) : '') + (up.length && down.length ? ' und ' : '') +
                  (down.length ? 'schwächt ' + grpList(down) : '') + (d.s > g.base + 5 ? ', derzeit spürbar, weil sie stärker ist als gewöhnlich' : '') + '.';
              t = '<span class="econ_swatch" style="background:' + g.color + '"></span> ' + grpEsc(g.name);
              h = facts(d.a ? '' : 'derzeit kaum aktiv', stat('Stärke:', '<b>' + grpStep(GRP_STR, d.s)[1] + '</b>, ' + trendWord(d.m)), relTo(d.r)) +
                  '<p>' + grpEsc(txt) + '</p>';
          } else if (key == 'wir') {
              // Gruppen nach ihrem Verhältnis zu uns, das beste zuerst
              t = partyName.spd;
              h = '<p>Verhältnis der Interessengruppen ' + zur + ':</p>' + facts.apply(null, GRP_REL.slice().reverse().map(function(s) {
                  var liste = G.filter(function(d) { return grpRel(d.r)[1] == s[1]; }).map(function(d) { return grpEsc(d.g.short); });
                  return liste.length ? grpWord(s[1], s[2]) + ': ' + liste.join(', ') : '';
              }));
          } else if (key.slice(0, 2) == 'f:') {
              var fk = key.slice(2), up2 = [], down2 = [];
              G.forEach(function(d) {
                  var w = (d.g.infl[P] || {})[fk];
                  if (w && d.a) (w > 0 ? up2 : down2).push(d.g.short);
              });
              var dis = grpDis(Q[fk + '_dissent'] || 0);
              var ftxt = (GRP.FAC_DESC[P] || {})[fk] || '';
              if (fk == 'reformist' && P == 'spd' && Q.spd_prussia) ftxt += ' In den SPD-geführten Ländern haben sie großen Einfluss.'
              var ext = (up2.length ? 'Von außen gestärkt durch ' + grpList(up2) : '') + (up2.length && down2.length ? ', geschwächt durch ' : down2.length ? 'Von außen geschwächt durch ' : '') + grpList(down2);
              t = grpEsc(facName[fk] || fk);
              h = facts(stat('Stärke:', '<b>' + grpStep(GRP_FSTR, Q[fk + '_strength'] || 0)[1] + '</b>'), stat('Unmut:', grpWord(dis[1], dis[2]))) +
                  '<p>' + grpEsc(ftxt) + '</p>' + (ext ? '<p class="gl-facts">' + grpEsc(ext) + '.</p>' : '');
          } else if (key.slice(0, 2) == 'p:') {
              var pk = key.slice(2), o = parties.filter(function(x) { return x.p == pk; })[0];
              t = partyName[pk];
              h = facts(stat('Umfrage:', '<b>' + econNum(votes(pk), 0) + ' %</b>'), Q[pk + '_relation'] !== undefined ? relTo(Q[pk + '_relation']) : '') +
                  (splitOf[pk] ? '<p>Abspaltung ' + grpEsc(Q.pp_dat || 'der SPD') + ': ' + splitOf[pk] + ' hat die Partei verlassen und tritt mit eigenen Listen an.</p>' : '') +
                  (o.members.length ? '<p>Nahestehende Gruppen: ' + grpList(o.members.map(function(id) { return byId[id].g.short; })) + '.</p>' : '');
          }
          return [t, h];
      };
      teile.forEach(function(el) {
          var key = el.getAttribute('data-key'), c = card(key);
          el.setAttribute('data-tip-title', c[0]);
          el.setAttribute('data-tip', c[1]);
          el.addEventListener('mouseenter', function() { highlight(key); });
          el.addEventListener('mouseleave', function() { highlight(window.grpSel); });
          el.addEventListener('click', function() { window.grpSel = window.grpSel == key ? null : key; highlight(window.grpSel); });
          el.addEventListener('keydown', function(ev) { if (ev.key == 'Enter' || ev.key == ' ') { ev.preventDefault(); window.grpSel = key; highlight(key); } });
      });
      highlight(window.grpSel);
  };
}());
