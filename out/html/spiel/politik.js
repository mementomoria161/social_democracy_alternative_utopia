// Politik-Reiter: Parteien, Strömungen und Interessengruppen
(function() {
  var SPIEL = window.SPIEL;
  var REAL_POLLS = SPIEL.REAL_POLLS; // umfragen.js
  var econNum = SPIEL.econNum, grpEsc = SPIEL.grpEsc, tinte = SPIEL.tinte; // gemeinsam.js

  // Politik-Reiter (neu gestaltet Dez. 2026): zwei Ansichten, je eine Darstellung, die zu ihren Daten passt; keine Liste mehr darunter.
  // - Parteien: Liste wie im Bundestag, daneben Balken auf einer X-Achse von feindselig bis sehr freundlich, ab der neutralen Mitte;
  //   Balkenfarbe = Verhältnis (GRP_REL), wie der Unmut bei den Strömungen.
  // - Strömungen und Interessengruppen: in der Mitte die Strömungen, maßstäblich so breit wie ihr Anteil (Fläche = Unmut), eingefasst von
  //   einem Rahmen in der Farbe der Partei; je fünf Interessengruppen darüber und darunter (Kreisgröße = Stärke, Pfeil = Trend).
  //   Ohne Auswahl (oder mit der Partei als Auswahl) führt eine Linie von jeder Gruppe zum Rahmen: ihr Verhältnis zu uns (gr_<id>).
  //   Mit einer Gruppe oder Strömung als Auswahl stehen dort die Verhältnisse zu den einzelnen Strömungen (GRP.haltung). Grün = gut, rot =
  //   schlecht (REL_FARBE), alle Linien gleich dick. Das Verhältnis zum Rahmen ist die Summe der einzelnen, gewichtet mit der Breite der Strömung.
  //   Das Verhältnis der Gruppen untereinander (gl_*) steht nur noch als Verbündete und Gegner im Tooltip.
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
  window.grpView = 'facs'; // beim Start Strömungen und Interessengruppen
  var GRP_FACTIONS = [['left', 'f_left'], ['labor', 'f_labor'], ['center', 'f_center'], ['reformist', 'f_reformist'], ['neorevisionist', 'f_neorev']];
  // Eine Farbskala für alle Verhältnisse (Gruppen, Parteien): Wörter wie source/qdisplays/relationships.qdisplay.dry, aber nur fünf Farben,
  // damit man sie an einer Linie auseinanderhält: rot, orange, grau (neutral), hellgrün, dunkelgrün
  var REL_FARBE = ['#c2183c', '#ee8a33', '#90939c', '#74c795', '#0d7a5f'];
  var GRP_REL = [[5, 'feindselig', REL_FARBE[0]], [14.9, 'eisig', REL_FARBE[0]], [29.9, 'kalt', REL_FARBE[1]], [39.9, 'kühl', REL_FARBE[1]],
                 [54.9, 'neutral', REL_FARBE[2]], [64.9, 'warm', REL_FARBE[3]], [74.9, 'freundlich', REL_FARBE[3]], [Infinity, 'sehr freundlich', REL_FARBE[4]]];
  // Unmut der Strömungen (qdisplays/dissent): wenig Unmut grün, viel Unmut rot
  var GRP_DIS = [[4.999, 'sehr gering', '#0d7a5f'], [14.999, 'gering', '#7cc79a'], [30.999, 'mittel', '#e9a15f'], [49.999, 'hoch', '#e8663d'], [Infinity, 'sehr hoch', '#9d174d']];
  var GRP_STR = [[10, 'kaum vorhanden'], [25, 'schwach'], [45, 'mittel'], [65, 'stark'], [Infinity, 'sehr stark']];
  var GRP_FSTR = [[10, 'schwach'], [25, 'mittel'], [40, 'stark'], [60, 'sehr stark'], [Infinity, 'dominant']]; // qdisplays/strength
  var GRP_PARTIES = ['linke', 'gruene', 'fdp', 'union', 'afd', 'bsw']; // von links nach rechts
  var grpStep = function(tab, x) { for (var i = 0; i < tab.length; i++) if (x < tab[i][0]) return tab[i]; return tab[tab.length - 1]; };
  var grpRel = function(r) { return grpStep(GRP_REL, r); };
  SPIEL.relHtml = function(r) { return grpWord(grpRel(r)[1], grpRel(r)[2]); }; // Wort in seiner Farbe, Tooltip im Regierungs-Reiter
  var grpDis = function(x) { return grpStep(GRP_DIS, x); };
  var grpRad = function(x) { return x < 0.05 ? 'keine' : x < 0.14 ? 'sehr gering' : x < 0.24 ? 'gering' : x < 0.44 ? 'eher gering' : x < 0.69 ? 'mittel' : x < 1 ? 'hoch' : 'sehr hoch'; };
  window.grpStrengthWord = function(x) { return grpStep(GRP_STR, x || 0)[1]; }; // für glossar_daten.js
  var grpWord = function(txt, col) { return '<b class="grp_word" style="color:' + col + '">' + txt + '</b>'; };
  var grpList = function(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' und ' + a[a.length - 1]; };
  // Beschriftung auf mehrere Zeilen verteilen, bis sie in die Spalte passt; lange Wörter an den Trennstellen (weicher Trennstrich)
  var grpLines = function(t, breite, messen) {
      t = t.replace(/([a-zäöü])(bewegung|verb|proteste|schaften)/g, '$1\u00ad$2');
      var lines = [], cur = '';
      t.split(/(?=[ \u00ad])/).forEach(function(teil) {
          var weich = teil[0] == '\u00ad', neu = cur + teil.replace('\u00ad', '');
          if (cur && messen(neu) > breite) { lines.push(cur + (weich ? '-' : '')); cur = teil.slice(1); }
          else cur = neu;
      });
      return lines.concat(cur);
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
          return {g: g, id: g.id, s: s, m: Q['gm_' + g.id] || 0, r: Q['gr_' + g.id] !== undefined ? Q['gr_' + g.id] : GRP.grund(Q, g), halt: GRP.haltung(Q, g),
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
      var view = window.grpView == 'parties' ? 'parties' : 'facs';

      var parties = PL.map(function(p) {
          return {p: p, r: Q[p + '_relation'],
                  members: G.filter(function(d) { return (d.g.parties || []).some(function(pn) { return GRP.slot(Q, pn) == p; }); }).map(function(d) { return d.id; })};
      });
      var hilfe = '<span class="gl" data-gl="politik_reiter" tabindex="0">So liest man die Grafik</span>';
      var html = '', edges = [], facPos = {}, proz = [], zusatz = {}, W = box.clientWidth || 320;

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
      } else {
          // Breite der Abschnitte = Anteil an der Partei, streng maßstäblich; ganze Prozente nach größtem Rest, zusammen 100
          var rahmen = 6, frei = W - 2 * rahmen, // rahmen wie in .pol_rahmen
               summe = facs.reduce(function(a, f) { return a + (Q[f[0] + '_strength'] || 0); }, 0) || 1;
          var anteil = facs.map(function(f) { return 100 * (Q[f[0] + '_strength'] || 0) / summe; });
          proz = anteil.map(Math.floor);
          var fehlt = 100 - proz.reduce(function(a, b) { return a + b; }, 0);
          anteil.map(function(a, i) { return i; }).sort(function(a, b) { return (anteil[b] - proz[b]) - (anteil[a] - proz[a]); }).slice(0, fehlt).forEach(function(i) { proz[i]++; });
          var x0 = rahmen, gesamt = grpDis(Q.dissent_percent || 0);
          html = kursZeile(Q) + '<div class="pol_netz" data-tip-neben="#ordner_fenster"><svg id="grp_graph" class="wege" role="img" aria-label="Verhältnis der Interessengruppen ' + zur + ' und ihr Einfluss auf die Strömungen"></svg>' +
              '<div class="pol_rahmen" data-key="wir" tabindex="0" style="--partei:' + partyColor.spd + ';--partei-tinte:' + tinte(partyColor.spd) + '"><div class="pol_name no-gl"><b>' + partyName.spd + '</b> (Unmut ' + gesamt[1] + ')</div>' +
              '<div class="pol_kraefte">' + facs.map(function(f, i) {
              var h = (Q.fac_hist || {})[f[0]] || [], d = h.length >= 2 ? h[h.length - 1] - h[0] : 0; // Veränderung über die letzten Monate, ab einem Prozentpunkt
              var dis = grpDis(Q[f[0] + '_dissent'] || 0), b = frei * anteil[i] / 100;
              facPos[f[0]] = {x: x0, b: b};
              x0 += b;
              zusatz[f[0]] = d >= 1 ? '\u00a0▲' : d <= -1 ? '\u00a0▼' : ''; // Unmut und Prozent stehen nur im Tooltip
              return '<div data-key="f:' + f[0] + '" tabindex="0" style="width:' + b.toFixed(1) + 'px;background:' + dis[2] + ';color:' + tinte(dis[2]) + '">' +
                  '<b class="no-gl">' + grpEsc(facName[f[0]]).replace(/(flügel|linke|mitte)$/, '\u00ad$1').replace('Gewerkschafts', 'Gewerk\u00adschafts').replace('*innen', '*\u00adinnen').replace('Sozialistische', 'Sozia\u00adlistische') + zusatz[f[0]] + '</b></div>';
          }).join('') + '</div></div></div>' +
              '<div class="econ_legend grp_legend">' +
              '<span class="grp_scale">Unmut gering ' + GRP_DIS.map(function(x) { return '<i style="background:' + x[2] + '" title="' + x[1] + '"></i>'; }).join('') + ' hoch</span>' +
              '<span class="grp_scale">Verhältnis feindselig ' + REL_FARBE.map(function(c) { return '<i class="linie" style="background:' + c + '"></i>'; }).join('') + ' sehr freundlich</span>' +
              '<span>▲▼ wird stärker, schwächer</span>' + hilfe + '</div>';
          G.forEach(function(d) {
              var linie = function(e, v) { e.a = d.id; e.d = d; e.col = grpRel(v)[2]; edges.push(e); };
              linie({b: 'wir', verh: true}, d.r);
              for (var k in d.halt) if (facPos[k]) linie({b: 'f:' + k, f: k}, d.halt[k].v);
          });
      }
      box.innerHTML = html;
      // schmale Abschnitte: Namen verkleinern, bis das längste Wort hineinpasst; geht es nicht, steht der Name unter dem Abschnitt (in der Grafik)
      var schmale = [];
      box.querySelectorAll('.pol_kraefte > div').forEach(function(el, i) {
          var b = el.querySelector('b');
          for (var g = 1.12; g > 0.7 && b.scrollWidth > b.clientWidth; g -= 0.04) b.style.fontSize = g.toFixed(2) + 'em';
          if (b.scrollWidth > b.clientWidth) { el.classList.add('schmal'); schmale.push(facs[i][0]); }
      });

      // Netz: Gruppen oben und unten, dazwischen der Rahmen; so hoch, dass alles auf die Seite passt
      var edgeSel = null;
      if (view == 'facs') {
          var schmal = W < 400, tools = document.getElementById('stats_sidebar'), svgEl = document.getElementById('grp_graph');
          var netz = box.querySelector('.pol_netz'), kasten = box.querySelector('.pol_rahmen');
          var rest = [].slice.call(box.children).reduce(function(a, el) { return a + (el == netz ? 0 : el.offsetHeight); }, 0);
          var platz = tools.clientHeight - document.getElementById('ordner_fenster').offsetTop - rest - 128; // 128: Rahmen, Pillen, Innenabstände
          var kh = kasten.offsetHeight, halb = Math.max(122, Math.min(165, (platz - kh) / 2)), H = 2 * halb + kh;
          kasten.style.top = halb + 'px';
          var svg = d3.select(svgEl).attr('width', W).attr('height', H).attr('viewBox', '0 0 ' + W + ' ' + H);
          G.forEach(function(d) { d.rad = (schmal ? 15 : 18) * Math.sqrt(Math.max(4, d.s) / 100); }); // Fläche ~ Stärke
          // feste Plätze (GRP.PLATZ), je Seite alle auf einer Höhe in gleich breiten Spalten; Gruppen ohne Platz kommen in die kürzere Reihe
          var seiten = GRP.PLATZ.map(function(r) { return r.map(function(id) { return byId[id]; }).filter(Boolean); });
          G.forEach(function(d) { if (seiten[0].concat(seiten[1]).indexOf(d) < 0) seiten[seiten[0].length <= seiten[1].length ? 0 : 1].push(d); });
          G.forEach(function(d) { d.oben = seiten[0].indexOf(d) >= 0; });
          var spalte = W / Math.max(seiten[0].length, seiten[1].length);
          seiten.forEach(function(reihe, unten) {
              reihe.forEach(function(d, i) { d.x = W * (i + 0.5) / reihe.length; d.y = unten ? H - 62 : 62; }); // 62: drei Zeilen Name und der Kreis
          });
          // Linien verlassen den Abschnitt nebeneinander, in der Reihenfolge der Gruppen, je Seite für sich
          facs.forEach(function(f) {
              [true, false].forEach(function(oben) {
                  var e = edges.filter(function(x) { return x.f == f[0] && x.d.oben == oben; }).sort(function(a, b) { return a.d.x - b.d.x; });
                  var p = facPos[f[0]];
                  e.forEach(function(x, i) { x.x = p.x + p.b * (i + 1) / (e.length + 1); });
              });
          });
          edgeSel = svg.append('g').selectAll(null).data(edges).enter().append('path')
              .attr('class', function(e) { return 'grp_edge' + (e.d.a ? '' : ' inaktiv') + (e.verh ? '' : ' aus'); })
              .attr('stroke', function(e) { return e.col; }).attr('stroke-width', schmal ? 4 : 5)
              .attr('d', function(e) {
                  var d = e.d, y = d.oben ? halb : halb + kh;
                  if (e.verh) return 'M' + d.x + ',' + d.y + 'V' + y;
                  var my = (d.y + y) / 2;
                  return 'M' + d.x + ',' + d.y + 'C' + d.x + ',' + my + ' ' + e.x + ',' + my + ' ' + e.x + ',' + y;
              });
          var probe = svg.append('text').attr('class', 'grp_label'), messen = function(t) { return probe.text(t).node().getComputedTextLength(); };
          svg.append('g').selectAll(null).data(G).enter().append('g')
              .attr('class', function(d) { return 'grp_node' + (d.a ? '' : ' inaktiv'); }).attr('data-key', function(d) { return d.id; })
              .attr('transform', function(d) { return 'translate(' + d.x + ',' + d.y + ')'; }).attr('tabindex', 0)
              .each(function(d) {
                  var g = d3.select(this), pfeil = Math.abs(d.m) > 0.4 ? (d.m > 0 ? '\u00a0▲' : '\u00a0▼') : '', lines = grpLines(d.g.short, spalte - 4, messen);
                  if (pfeil && messen(lines[lines.length - 1] + pfeil) > spalte - 2) pfeil = pfeil.slice(1);
                  g.append('circle').attr('r', d.rad).attr('class', 'grp_dot').attr('fill', d.g.color).attr('stroke', d.g.color);
                  // Beschriftung auf der Seite, die vom Rahmen abgewandt ist, alle Namen einer Reihe auf gleicher Höhe
                  var t = g.append('text').attr('class', 'grp_label').attr('text-anchor', 'middle').attr('y', d.oben ? -23 : 19);
                  lines.forEach(function(line, i) { t.append('tspan').attr('x', 0).attr('dy', (i ? 1.05 : d.oben ? -(lines.length - 1) * 1.05 : 0.95) + 'em').text(line); });
                  if (pfeil) t.append('tspan').attr('class', 'grp_trend ' + (d.m > 0 ? 'up' : 'down')).text(pfeil);
                  var bb = t.node().getBBox(), schub = Math.max(0, -(d.x + bb.x)) - Math.max(0, d.x + bb.x + bb.width - W); // am Rand einrücken
                  if (schub) t.attr('transform', 'translate(' + schub + ',0)');
              });
          probe.remove();
          schmale.forEach(function(k, i) { // Namen zu schmaler Abschnitte unter dem Rahmen, untereinander versetzt
              var f = facPos[k], rechts = f.x + f.b / 2 > W / 2;
              svg.append('text').attr('class', 'grp_label').attr('data-key', 'f:' + k).attr('x', rechts ? f.x + f.b : f.x).attr('y', halb + kh + 14 + 15 * i).attr('text-anchor', rechts ? 'end' : 'start')
                  .text(facName[k] + zusatz[k]);
          });
      }

      // Hervorhebung: ein Eintrag mit allem, was mit ihm verbunden ist
      var teile = [].slice.call(box.querySelectorAll('[data-key]'));
      var highlight = function(key) {
          var einfl = view == 'facs' && !!key && key != 'wir'; // einzelne Verhältnisse einer Gruppe oder Strömung, sonst das Verhältnis aller Gruppen zu uns
          var nb = {wir: 1}; nb[key] = 1;
          edges.forEach(function(e) { if (e.verh) return; if (e.a == key) nb[e.b] = 1; if (e.b == key) nb[e.a] = 1; });
          teile.forEach(function(el) {
              var k = el.getAttribute('data-key');
              el.classList.toggle('sel', k == key);
              el.classList.toggle('dim', einfl && !nb[k]);
          });
          if (edgeSel) edgeSel.classed('aus', function(e) { return e.verh ? einfl : !einfl || (e.a != key && e.b != key); });
      };
      var stat = function(label, word) { return label + ' ' + word; };
      var facts = function() { return '<p class="gl-facts">' + [].slice.call(arguments).filter(Boolean).join('<br>') + '</p>'; };
      var relTo = function(r) { var s = grpRel(r); return stat('Verhältnis ' + zur + ':', grpWord(s[1], s[2])); };
      // Erklärung zu einem Eintrag als Tooltip (glossar.js, data-tip-title / data-tip): [Titel, HTML]
      var card = function(key) {
          var t = '', h = '';
          if (byId[key]) {
              var d = byId[key], g = d.g;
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
              t = '<span class="econ_swatch" style="background:' + g.color + '"></span> ' + grpEsc(g.name);
              h = facts(d.a ? '' : 'derzeit kaum aktiv', stat('Stärke:', '<b>' + grpStep(GRP_STR, d.s)[1] + '</b>, ' + trendWord(d.m)), relTo(d.r)) +
                  facts.apply(null, facs.map(function(f) { var w = grpRel(d.halt[f[0]].v); return grpEsc(facName[f[0]]) + ': ' + grpWord(w[1], w[2]); })) +
                  '<p>' + grpEsc(txt) + '</p>';
          } else if (key == 'wir') {
              // Gruppen nach ihrem Verhältnis zu uns, das beste zuerst
              t = partyName.spd;
              var ges = grpDis(Q.dissent_percent || 0);
              h = facts(stat('Unmut im Schnitt:', grpWord(ges[1], ges[2]))) + '<p>Verhältnis der Interessengruppen ' + zur + ':</p>' + facts.apply(null, GRP_REL.slice().reverse().map(function(s) {
                  var liste = G.filter(function(d) { return grpRel(d.r)[1] == s[1]; }).map(function(d) { return grpEsc(d.g.short); });
                  return liste.length ? grpWord(s[1], s[2]) + ': ' + liste.join(', ') : '';
              }));
          } else if (key.slice(0, 2) == 'f:') {
              var fk = key.slice(2), up2 = [], down2 = [];
              G.forEach(function(d) {
                  var v = d.a ? d.halt[fk].v : 50;
                  if (v >= 54.9) up2.push(d.g.short); else if (v < 39.9) down2.push(d.g.short); // Stufen wie GRP_REL: ab warm, ab kühl
              });
              var dis = grpDis(Q[fk + '_dissent'] || 0);
              var ftxt = (GRP.FAC_DESC[P] || {})[fk] || '';
              if (fk == 'reformist' && P == 'spd' && Q.spd_prussia) ftxt += ' In den SPD-geführten Ländern haben sie großen Einfluss.'
              var ext = (up2.length ? 'Gutes Verhältnis: ' + grpList(up2) + '.' : '') + (up2.length && down2.length ? ' ' : '') + (down2.length ? 'Schlechtes Verhältnis: ' + grpList(down2) + '.' : '');
              t = grpEsc(facName[fk] || fk);
              h = facts(stat('Stärke:', '<b>' + grpStep(GRP_FSTR, Q[fk + '_strength'] || 0)[1] + '</b> (' + proz[facs.map(function(f) { return f[0]; }).indexOf(fk)] + '\u00a0%)' + (/▲/.test(zusatz[fk]) ? ', wachsend' : /▼/.test(zusatz[fk]) ? ', schwindend' : '')), stat('Unmut:', grpWord(dis[1], dis[2]))) +
                  '<p>' + grpEsc(ftxt) + '</p>' + (ext ? '<p class="gl-facts">' + grpEsc(ext) + '</p>' : '');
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
          // Strömungen liegen im Rahmen der Partei: jedes Ereignis gilt nur dem innersten Eintrag (nicht anhalten, glossar.js hört am Dokument mit)
          var gilt = function(ev) { return ev.target.closest('[data-key]') == el; };
          el.addEventListener('mouseover', function(ev) { if (gilt(ev)) highlight(key); });
          el.addEventListener('mouseleave', function() { highlight(window.grpSel); });
          el.addEventListener('click', function(ev) { if (gilt(ev)) { window.grpSel = window.grpSel == key ? null : key; highlight(window.grpSel); } });
          el.addEventListener('keydown', function(ev) { if (gilt(ev) && (ev.key == 'Enter' || ev.key == ' ')) { ev.preventDefault(); window.grpSel = key; highlight(key); } });
      });
      highlight(window.grpSel);
  };
}());
