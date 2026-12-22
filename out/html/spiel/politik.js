// Politik-Reiter: Parteien, Strömungen und Interessengruppen
(function() {
  var SPIEL = window.SPIEL;
  var REAL_POLLS = SPIEL.REAL_POLLS; // umfragen.js
  var econNum = SPIEL.econNum, grpEsc = SPIEL.grpEsc, tinte = SPIEL.tinte; // gemeinsam.js

  // Politik-Reiter (neu gestaltet Dez. 2026): drei Ansichten, je eine Darstellung, die zu ihren Daten passt; keine Liste mehr darunter.
  // - Parteien: Rangliste nach dem Verhältnis zur eigenen Partei, Balken von der neutralen Mitte nach links (schlecht) und rechts (gut).
  // - Strömungen: ein Balken mit den Anteilen in der Partei, darunter je Strömung Stärke, Unmut und welche Gruppen sie stärken oder schwächen.
  // - Interessengruppen: Netz der Bündnisse und Konflikte untereinander (Farbe des Kreises = Verhältnis zu uns), darunter Stärke und
  //   Verhältnis zu uns als zweispaltige Übersicht.
  // Daten und Modell: source/scenes/groups_data.scene.dry (dendryUI.game.GRP), Werte g_/gm_/gr_/ga_<id> und gl_<a>_<b> in den Qualities.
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
      var trend = function(m) { return m > 0.4 ? ' <span class="grp_trend up" title="wächst">▲</span>' : m < -0.4 ? ' <span class="grp_trend down" title="schrumpft">▼</span>' : ''; };
      var hilfe = '<span class="gl" data-gl="politik_reiter" tabindex="0">So liest man die Grafik</span>';
      var zeile = function(key, cls, html) { return '<div class="' + cls + '" data-key="' + key + '" tabindex="0">' + html + '</div>'; };
      var html = '', edges = [], W = box.clientWidth || 320;

      if (view == 'parties') {
          // beste Beziehung zuerst; Abspaltungen ohne Verhältniswert ans Ende
          html = '<div class="pol_kopf"><span>Umfrage</span><span></span><span class="pol_skala"><i>feindselig</i><i>neutral</i><i>freundlich</i></span><span></span></div>' +
              parties.slice().sort(function(a, b) { return (b.r === undefined ? -1 : b.r) - (a.r === undefined ? -1 : a.r); }).map(function(o) {
                  var c = partyColor[o.p], hat = o.r !== undefined, s = grpRel(o.r || 0);
                  var von = Math.min(50, Math.max(0, o.r)), bis = Math.max(50, Math.min(100, o.r));
                  return zeile('p:' + o.p, 'pol_partei',
                      '<b class="pol_wert" style="background:' + c + ';color:' + tinte(c) + '">' + econNum(votes(o.p), 0) + '<small> %</small></b>' +
                      '<span class="pol_name no-gl">' + partyName[o.p] + '</span>' +
                      '<span class="pol_achse">' + (hat ? '<i style="left:' + von + '%;right:' + (100 - bis) + '%;background:' + s[2] + '"></i>' : '') + '</span>' +
                      '<span class="pol_wort">' + (hat ? s[1] : 'Abspaltung') + '</span>');
              }).join('') +
              '<div class="econ_legend grp_legend"><span>Balken: Verhältnis ' + zur + '</span>' + hilfe + '</div>';
      } else if (view == 'facs') {
          var summe = facs.reduce(function(a, f) { return a + (Q[f[0] + '_strength'] || 0); }, 0) || 1;
          // Töne der Parteifarbe von dunkel (links) nach hell (rechts), deckend
          var ton = function(i) {
              var t = [-0.6, -0.32, 0, 0.42, 0.7][i];
              return d3.interpolateRgb(partyColor.spd, t < 0 ? '#000' : '#fff')(Math.abs(t));
          };
          html = '<h2 class="pol_titel">Kräfteverhältnis in ' + grpEsc(Q.pp_dat || 'der SPD') + '</h2><div class="pol_kraefte">' + facs.map(function(f, i) {
              var a = (Q[f[0] + '_strength'] || 0) / summe;
              return '<div data-key="f:' + f[0] + '" style="flex-grow:' + a.toFixed(4) + ';background:' + ton(i) + ';color:' + tinte(ton(i)) + '"><span class="no-gl">' + (a > 0.13 ? grpEsc(facName[f[0]]).replace('flügel', '\u00adflügel') : '') + '</span></div>';
          }).join('') + '</div>';
          facs.forEach(function(f, i) {
              var h = (Q.fac_hist || {})[f[0]] || [], d = h.length >= 2 ? h[h.length - 1] - h[0] : 0; // Veränderung über die letzten Monate, ab einem Prozentpunkt
              var dv = Q[f[0] + '_dissent'] || 0, dis = grpDis(dv), stufe = GRP_DIS.findIndex(function(x) { return dv <= x[0]; }) + 1;
              var liste = function(sign) {
                  return G.filter(function(g) { return g.a && ((g.g.infl[P] || {})[f[0]] || 0) * sign > 0; })
                      .sort(function(a, b) { return Math.abs(b.g.infl[P][f[0]]) * b.s - Math.abs(a.g.infl[P][f[0]]) * a.s; })
                      .map(function(g) { return g.s > g.g.base + 5 ? '<b>' + grpEsc(g.g.short) + '</b>' : grpEsc(g.g.short); }).join(', ');
              };
              var plus = liste(1), minus = liste(-1);
              html += zeile('f:' + f[0], 'pol_fac',
                  '<i class="pol_farbe" style="background:' + ton(i) + '"></i>' +
                  '<div class="pol_fac_kopf"><b class="no-gl">' + grpEsc(facName[f[0]]) + '</b><span>' + grpStep(GRP_FSTR, Q[f[0] + '_strength'] || 0)[1] + trend(Math.abs(d) >= 1 ? d : 0) + '</span></div>' +
                  '<div class="pol_unmut"><span>Unmut ' + dis[1] + '</span><span class="pol_stufen">' +
                      GRP_DIS.map(function(x, j) { return '<i' + (j < stufe ? ' style="background:' + dis[2] + '"' : '') + '></i>'; }).join('') + '</span></div>' +
                  '<div class="pol_einfluss">' + (plus ? '<p><i class="plus">+</i>' + plus + '</p>' : '') + (minus ? '<p><i class="minus">−</i>' + minus + '</p>' : '') + '</div>');
          });
          html += '<div class="econ_legend grp_legend"><span><i class="plus">+</i> stärkt</span><span><i class="minus">−</i> schwächt die Strömung</span><span><b>fett</b>: wirkt gerade spürbar</span>' + hilfe + '</div>';
      } else {
          GRP.links.forEach(function(l) {
              var a = byId[l[0]], b = byId[l[1]];
              if (!a || !b) return;
              var r = GRP.linkVal(Q, l[0], l[1]);
              edges.push({a: a, b: b, col: grpRel(r)[2], w: 1.5 + 3 * Math.min(a.s, b.s) / 100, aktiv: a.a && b.a});
          });
          html = '<svg id="grp_graph" class="grp" role="img" aria-label="Bündnisse und Konflikte der Interessengruppen"></svg>' +
              '<div class="econ_legend grp_legend"><span class="grp_scale">feindselig ' + GRP_REL.map(function(s) { return '<i style="background:' + s[2] + '" title="' + s[1] + '"></i>'; }).join('') + ' freundlich</span>' +
              '<span>Kreis: ' + zur + '</span><span>Linie: untereinander</span>' + hilfe + '</div><div class="pol_gruppen">' +
              G.slice().sort(function(a, b) { return b.s - a.s; }).map(function(d) {
                  var s = grpRel(d.r);
                  return zeile(d.id, 'pol_gruppe' + (d.a ? '' : ' inaktiv'),
                      '<span class="pol_name no-gl">' + grpEsc(d.g.short).replace(' -', ' \u2011') + trend(d.m) + '</span><span class="pol_wort">' + s[1] + '</span>' +
                      '<span class="pol_staerke" title="Stärke: ' + grpStep(GRP_STR, d.s)[1] + '"><i style="width:' + Math.max(2, Math.min(100, d.s)) + '%;background:' + s[2] + '"></i></span>');
              }).join('') + '</div>';
      }
      box.innerHTML = html;

      // Netz der Interessengruppen: Ellipse über die ganze Breite, so hoch, dass die Übersicht darunter noch auf die Seite passt
      var edgeSel = null, nodeSel = null;
      if (view == 'groups') {
          var schmal = W < 400, tools = document.getElementById('stats_sidebar'), rest = [].slice.call(box.children, 1).reduce(function(a, el) { return a + el.offsetHeight; }, 0);
          var platz = tools.clientHeight - document.getElementById('ordner_fenster').offsetTop - rest - 114; // 114: Rahmen, Pillen, Innenabstand
          var H = schmal ? 320 : Math.max(215, Math.min(360, platz));
          var cx = W / 2, cy = H / 2, rx = W / 2 - (schmal ? 84 : 120), ry = H / 2 - 38;
          G.forEach(function(d, i) {
              d.ang = i * 2 * Math.PI / G.length;
              d.x = cx + rx * Math.sin(d.ang); d.y = cy - ry * Math.cos(d.ang);
              d.rad = (schmal ? 14 : 18) * Math.sqrt(Math.max(4, d.s) / 100); // Fläche ~ Stärke
          });
          var svg = d3.select('#grp_graph').attr('width', W).attr('height', H).attr('viewBox', '0 0 ' + W + ' ' + H);
          edgeSel = svg.append('g').selectAll(null).data(edges).enter().append('path')
              .attr('class', function(e) { return 'grp_edge' + (e.aktiv ? '' : ' inaktiv'); })
              .attr('stroke', function(e) { return e.col; }).attr('stroke-width', function(e) { return e.w; })
              .attr('d', function(e) {
                  var mx = (e.a.x + e.b.x) / 2, my = (e.a.y + e.b.y) / 2;
                  return 'M' + e.a.x + ',' + e.a.y + 'Q' + (mx + 0.35 * (cx - mx)) + ',' + (my + 0.35 * (cy - my)) + ' ' + e.b.x + ',' + e.b.y;
              });
          nodeSel = svg.append('g').selectAll(null).data(G).enter().append('g')
              .attr('class', function(d) { return 'grp_node' + (d.a ? '' : ' inaktiv'); }).attr('data-key', function(d) { return d.id; })
              .attr('transform', function(d) { return 'translate(' + d.x + ',' + d.y + ')'; }).attr('tabindex', 0);
          nodeSel.each(function(d) {
              var g = d3.select(this), sin = Math.sin(d.ang), cos = Math.cos(d.ang), lines = grpLines(d.g.short), mitte = Math.abs(sin) < 0.3;
              g.append('circle').attr('r', d.rad).attr('class', 'grp_dot').attr('fill', grpRel(d.r)[2]).attr('stroke', grpRel(d.r)[2]);
              // Beschriftung waagerecht: oben und unten mittig, sonst außen neben dem Kreis
              var t = g.append('text').attr('class', 'grp_label').attr('text-anchor', mitte ? 'middle' : sin > 0 ? 'start' : 'end');
              var y0 = !mitte ? 0.35 - (lines.length - 1) * 0.525 : cos > 0 ? -0.4 - (lines.length - 1) * 1.05 : 0.95;
              t.attr('y', mitte ? -cos * d.rad : 0);
              lines.forEach(function(line, i) { t.append('tspan').attr('x', mitte ? 0 : (sin > 0 ? 1 : -1) * (d.rad + 6)).attr('dy', (i ? 1.05 : y0) + 'em').text(line); });
          });
      }

      // Hervorhebung: Gruppe mit ihren Verbündeten und Gegnern im Netz, dazu die Zeile in der Übersicht
      var teile = [].slice.call(box.querySelectorAll('[data-key]'));
      var highlight = function(key) {
          teile.forEach(function(el) { el.classList.toggle('sel', el.getAttribute('data-key') == key); });
          if (!nodeSel) return;
          var nb = {}; nb[key] = 1;
          edges.forEach(function(e) { if (e.a.id == key) nb[e.b.id] = 1; if (e.b.id == key) nb[e.a.id] = 1; });
          edgeSel.classed('dim', function(e) { return !!key && e.a.id != key && e.b.id != key; });
          nodeSel.classed('dim', function(d) { return !!key && !nb[d.id]; });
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
              t = '<span class="econ_swatch" style="background:' + grpRel(d.r)[2] + '"></span> ' + grpEsc(g.name);
              h = facts(d.a ? '' : 'derzeit kaum aktiv', stat('Stärke:', '<b>' + grpStep(GRP_STR, d.s)[1] + '</b>, ' + trendWord(d.m)), relTo(d.r)) +
                  '<p>' + grpEsc(txt) + '</p>';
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
