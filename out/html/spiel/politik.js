// Politik-Reiter: Parteien, Strömungen und Interessengruppen
(function() {
  var SPIEL = window.SPIEL;
  var REAL_POLLS = SPIEL.REAL_POLLS; // umfragen.js
  var econNum = SPIEL.econNum, grpEsc = SPIEL.grpEsc; // gemeinsam.js

  // Politik-Reiter (Durchgang 4.5, umgebaut Nov. 2026): Grafik mit drei Ansichten (Parteien, Strömungen, Interessengruppen), Infokarte,
  // darunter Übersicht aller Parteien, Strömungen und Gruppen. Daten und Modell: source/scenes/groups_data.scene.dry
  // (dendryUI.game.GRP), Werte g_/gm_/gr_/ga_<id> und gl_<a>_<b> in den Qualities. Anordnung: Gruppen gleichmäßig auf einem
  // Kreis (Reihenfolge der Tabelle), Parteien auf einem Kreis von links nach rechts, Strömungen um die Mitte.
  window.grpSel = null;
  window.grpView = 'groups'; // beim Start die Interessengruppen
  var GRP_FACTIONS = [['left', 'f_left', 270], ['labor', 'f_labor', 325], ['center', 'f_center', 35], ['reformist', 'f_reformist', 90], ['neorevisionist', 'f_neorev', 180]];
  // Eine Farbskala für alle Verhältnisse (Gruppen, Parteien): Stufen wie source/qdisplays/relationships.qdisplay.dry
  var GRP_REL = [[5, 'feindselig', '#9d174d'], [14.9, 'eisig', '#d1334a'], [29.9, 'kalt', '#e8663d'], [39.9, 'kühl', '#e9a15f'],
                 [54.9, 'neutral', '#90939c'], [64.9, 'warm', '#7cc79a'], [74.9, 'freundlich', '#2fa774'], [Infinity, 'sehr freundlich', '#0d7a5f']];
  // Unmut der Strömungen (qdisplays/dissent) auf dieselben Farben: wenig Unmut grün, viel Unmut rot
  var GRP_DIS = [[4.999, 'sehr gering', 7], [14.999, 'gering', 5], [30.999, 'mittel', 3], [49.999, 'hoch', 2], [Infinity, 'sehr hoch', 0]];
  var GRP_STR = [[10, 'kaum vorhanden'], [25, 'schwach'], [45, 'mittel'], [65, 'stark'], [Infinity, 'sehr stark']];
  var GRP_FSTR = [[10, 'schwach'], [25, 'mittel'], [40, 'stark'], [60, 'sehr stark'], [Infinity, 'dominant']]; // qdisplays/strength
  var GRP_PARTIES = ['linke', 'gruene', 'fdp', 'union', 'afd', 'bsw']; // Reihenfolge im Kreis der Parteien-Ansicht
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
      var partyColor = {spd: Q.pp_color || '#E3000F', linke: Q.op_color || '#BE3075', union: '#151518', gruene: '#46962B', fdp: '#E6C800', bsw: '#7D254F', afd: '#009EE0',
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
      var trendTxt = function(m) { return m > 0.4 ? '▲' : m < -0.4 ? '▼' : ''; };
      var view = window.grpView == 'facs' || window.grpView == 'parties' ? window.grpView : 'groups';

      // Geometrie
      var tree = view == 'facs'; // Strömungen: Baum statt Kreis (oben die eigene Partei, mittig die Strömungen, unten die Gruppen)
      var W = box.clientWidth || 320, H = Math.round(Math.min(W, 560) * (tree ? 1.02 : 0.98));
      var cx = W / 2, cy = H / 2, lab = W < 400 ? 64 : 76;
      var R = Math.min(W / 2, H / 2) - lab, k = Math.max(0.75, Math.min(1.2, W / 440));
      var slot = 2 * Math.PI / G.length;
      G.forEach(function(d, i) {
          d.ang = i * slot;
          d.x = cx + R * Math.sin(d.ang); d.y = cy - R * Math.cos(d.ang);
          // Fläche ~ Stärke, aber nicht größer als der Platz auf dem Kreis
          d.rad = Math.min((2 + 17 * Math.sqrt(Math.max(0, d.s) / 100)) * k, 0.45 * slot * R);
      });
      var parties = PL.map(function(p, i) {
          var a = (-120 + i * 360 / PL.length) * Math.PI / 180; // links die linken, rechts die rechten Parteien, das BSW unten dazwischen
          return {p: p, x: cx + 0.8 * R * Math.sin(a), y: cy - 0.8 * R * Math.cos(a), sz: (4 + 26 * Math.sqrt(votes(p) / 100)) * k,
                  members: G.filter(function(d) { return (d.g.parties || []).some(function(pn) { return GRP.slot(Q, pn) == p; }); }).map(function(d) { return d.id; })};
      });
      var playerSz = (4 + 26 * Math.sqrt(votes('spd') / 100)) * k; // Kästchen wie die anderen Parteien
      var facPos = {};
      facs.forEach(function(f) {
          var a = f[2] * Math.PI / 180, s = Q[f[0] + '_strength'] || 0;
          facPos[f[0]] = {x: cx + 0.38 * R * Math.sin(a), y: cy - 0.38 * R * Math.cos(a), s: s, rad: (3 + 20 * Math.sqrt(s / 100)) * k};
      });

      // Baum: Gruppen unten nach dem Schwerpunkt ihrer Einflüsse auf die Strömungen sortiert (wenig Kreuzungen), Beschriftung senkrecht
      var treeLab = W < 400 ? 96 : 108, tyP = 26, tyG = H - treeLab - 14, tyF = tree ? tyP + 0.42 * (tyG - tyP) : 0;
      if (tree) {
          var bary = function(d) {
              var infl = d.g.infl[P] || {}, sw = 0, sx = 0;
              facs.forEach(function(f, j) { var w = Math.abs(infl[f[0]] || 0); sw += w; sx += w * j; });
              return sw ? sx / sw : 99;
          };
          var mg = 16, gs = (W - 2 * mg) / G.length;
          G.slice().sort(function(a, b) { return bary(a) - bary(b) || G.indexOf(a) - G.indexOf(b); }).forEach(function(d, i) {
              d.x = mg + gs * (i + 0.5); d.y = tyG; d.ang = Math.PI; // ang = unten, für die Beschriftung
              d.rad = Math.min((2 + 17 * Math.sqrt(Math.max(0, d.s) / 100)) * k, 0.46 * gs);
          });
          facs.forEach(function(f, j) {
              facPos[f[0]].x = mg + (W - 2 * mg) * (j + 0.5) / facs.length;
              facPos[f[0]].y = tyF;
          });
          cy = tyP;
      }

      // Kanten der gewählten Ansicht. col = Farbe der Verhältnisskala
      var edges = [];
      var relEdge = function(a, b, x1, y1, x2, y2, r, w, extra) {
          var e = {a: a, b: b, x1: x1, y1: y1, x2: x2, y2: y2, col: grpRel(r)[2], w: w, o: 0.8};
          for (var key in extra) e[key] = extra[key];
          edges.push(e);
      };
      if (view == 'parties') {
          parties.forEach(function(o) {
              if (Q[o.p + '_relation'] !== undefined) relEdge('player', 'p:' + o.p, cx, cy, o.x, o.y, Q[o.p + '_relation'], 3 * k);
          });
      } else if (view == 'facs') {
          G.forEach(function(d) {
              if (!d.a) return;
              var infl = d.g.infl[P] || {};
              for (var f in infl) {
                  if (!facPos[f]) continue;
                  var p = (d.s - d.g.base) / 20;
                  edges.push({a: d.id, b: 'f:' + f, x1: d.x, y1: d.y, x2: facPos[f].x, y2: facPos[f].y, sign: infl[f] > 0 ? 1 : -1, tree: true,
                              w: 0.6 + 3.2 * Math.abs(infl[f]) * d.s / 100, o: 0.3 + 0.6 * Math.max(0, Math.min(1, p))});
              }
          });
          // Unmut der Strömungen gegenüber der Parteiführung
          facs.forEach(function(f) {
              var dis = Q[f[0] + '_dissent'] || 0;
              edges.push({a: 'player', b: 'f:' + f[0], x1: cx, y1: cy, x2: facPos[f[0]].x, y2: facPos[f[0]].y, col: grpDis(dis)[2], w: 2.5 * k, o: 0.9, tree: true});
          });
      } else {
          GRP.links.forEach(function(l) {
              var d1 = byId[l[0]], d2 = byId[l[1]];
              if (!d1 || !d2) return;
              relEdge(l[0], l[1], d1.x, d1.y, d2.x, d2.y, GRP.linkVal(Q, l[0], l[1]), 0.8 + 2.5 * Math.min(d1.s, d2.s) / 100, {curve: true, o: d1.a && d2.a ? 0.8 : 0.25});
          });
          G.forEach(function(d) {
              if (d.a) relEdge('player', d.id, cx, cy, d.x, d.y, d.r, 0.6 + 3.2 * d.s / 100, {o: 0.5});
          });
      }

      // HTML-Gerüst: Ansichten, Grafik, kurze Legende, Infokarte
      var scale = function(steps, from, to) {
          return '<span class="grp_scale">' + from + ' ' + steps.map(function(s) { return '<i style="background:' + s[0] + '" title="' + s[1] + '"></i>'; }).join('') + ' ' + to + '</span>';
      };
      var relScale = scale(GRP_REL.map(function(s) { return [s[2], s[1]]; }), 'feindselig', 'sehr freundlich');
      var legend = view == 'facs'
          ? '<span>Linien zur Partei: Unmut ' + scale(GRP_DIS.map(function(s) { return [GRP_REL[s[2]][2], s[1]]; }), 'gering', 'hoch') + '</span>' +
            '<span><span class="grp_line pos"></span>stärkt</span><span><span class="grp_line neg"></span>schwächt die Strömung</span>'
          : '<span>Verhältnis ' + relScale + '</span>';
      // Ansichten (Parteien, Strömungen, Interessengruppen) wählen die Pillen des Ordners (SEC_SUB)
      var html = '<svg id="grp_graph" class="grp" role="img" aria-label="Parteien, Strömungen und Interessengruppen"></svg>' +
          '<div class="econ_legend grp_legend">' + legend + '<span>Größe = Stärke</span></div>';

      // Übersicht im Stil der übrigen Abschnitte des Reiters (Überschrift, je Eintrag eine Zeile); Klick wählt in der Grafik aus
      var arrow = function(m) { return m > 0 ? ' <span class="grp_trend up">▲</span>' : m < 0 ? ' <span class="grp_trend down">▼</span>' : ''; };
      var line = function(key, v, name, txt) {
          return '<p class="grp_item' + (window.grpSel == key ? ' sel' : '') + '" onclick="window.grpView=\'' + v + '\'; window.grpSel=\'' + key + '\'; window.drawGroups(); window.syncSecPills();">' + name + ': ' + txt + '</p>';
      };
      var colTxt = function(txt, col) { return '<span style="color:' + col + '">' + txt + '</span>'; };
      var relTxt = function(r) { var s = grpRel(r); return 'Verhältnis ' + colTxt(s[1], s[2]); };
      // unter der Grafik nur der Abschnitt der gewählten Ansicht
      if (view == 'parties') html += '<h1>Parteien</h1>';
      if (view == 'parties') PL.forEach(function(p) {
          html += line('p:' + p, 'parties', partyName[p], econNum(votes(p), 0) + ' %' + (Q[p + '_relation'] !== undefined ? ', ' + relTxt(Q[p + '_relation']) : ''));
      });
      if (view == 'facs') html += '<h1>Strömungen</h1>';
      if (view == 'facs') facs.forEach(function(f) {
          // Konjunktur: Veränderung der Stärke über die letzten Monate (groups_data, fac_hist), ab einem Prozentpunkt
          var dis = grpDis(Q[f[0] + '_dissent'] || 0), h = (Q.fac_hist || {})[f[0]] || [];
          var ft = h.length >= 2 && Math.abs(h[h.length - 1] - h[0]) >= 1 ? h[h.length - 1] - h[0] : 0;
          html += line('f:' + f[0], 'facs', grpEsc(facName[f[0]]), grpStep(GRP_FSTR, Q[f[0] + '_strength'] || 0)[1] + arrow(ft) + ', Unmut ' + colTxt(dis[1], dis[2]));
      });
      if (view == 'groups') html += '<h1>Interessengruppen</h1>';
      if (view == 'groups') G.forEach(function(d) {
          html += line(d.id, 'groups', grpEsc(d.g.short), grpStep(GRP_STR, d.s)[1] + arrow(d.m > 0.4 ? 1 : d.m < -0.4 ? -1 : 0) + ', ' + relTxt(d.r) + (d.a ? '' : ' (kaum aktiv)'));
      });
      box.innerHTML = html;

      // Zeichnen
      var svg = d3.select('#grp_graph').attr('width', W).attr('height', H).attr('viewBox', '0 0 ' + W + ' ' + H);
      if (view == 'groups') svg.append('circle').attr('class', 'grp_ring').attr('cx', cx).attr('cy', cy).attr('r', R);
      var eg = svg.append('g');
      var path = function(e) {
          if (e.tree) { var ty = (e.y1 + e.y2) / 2; return 'M' + e.x1 + ',' + e.y1 + 'C' + e.x1 + ',' + ty + ' ' + e.x2 + ',' + ty + ' ' + e.x2 + ',' + e.y2; }
          if (!e.curve) return 'M' + e.x1 + ',' + e.y1 + 'L' + e.x2 + ',' + e.y2;
          var mx = (e.x1 + e.x2) / 2, my = (e.y1 + e.y2) / 2;
          return 'M' + e.x1 + ',' + e.y1 + 'Q' + (mx + 0.45 * (cx - mx)) + ',' + (my + 0.45 * (cy - my)) + ' ' + e.x2 + ',' + e.y2;
      };
      var edgeSel = eg.selectAll(null).data(edges).enter().append('path')
          .attr('class', function(e) { return 'grp_edge ' + (e.col ? 'rel' : e.sign > 0 ? 'pos' : 'neg'); })
          .style('stroke', function(e) { return e.col || null; })
          .attr('d', path).attr('stroke-width', function(e) { return e.w; }).attr('stroke-opacity', function(e) { return e.o; });
      // Knoten je Ansicht: Parteien, oder Gruppen (mit Strömungen), die Spielerpartei immer in der Mitte und zuletzt (oben)
      var ng = svg.append('g');
      var nodes = [];
      if (view == 'parties') parties.forEach(function(o) { nodes.push({key: 'p:' + o.p, p: o.p, x: o.x, y: o.y, kind: 'party', o: o}); });
      else {
          if (view == 'facs') facs.forEach(function(f) { nodes.push({key: 'f:' + f[0], f: f[0], x: facPos[f[0]].x, y: facPos[f[0]].y, kind: 'fac'}); });
          G.forEach(function(d) { nodes.push({key: d.id, d: d, x: d.x, y: d.y, kind: 'group'}); });
      }
      nodes.push({key: 'player', x: cx, y: cy, kind: 'player'});
      var nodeSel = ng.selectAll(null).data(nodes).enter().append('g')
          .attr('class', function(nd) { return 'grp_node ' + nd.kind + (nd.d && !nd.d.a ? ' inactive' : ''); })
          .attr('transform', function(nd) { return 'translate(' + nd.x + ',' + nd.y + ')'; })
          .attr('tabindex', 0);
      nodeSel.each(function(nd) {
          var g = d3.select(this);
          if (nd.kind == 'player') {
              g.append('rect').attr('x', -playerSz).attr('y', -playerSz).attr('width', 2 * playerSz).attr('height', 2 * playerSz).attr('rx', 2)
                  .attr('fill', partyColor.spd).attr('class', 'grp_player');
              if (tree) g.append('text').attr('class', 'grp_party_label').attr('x', playerSz + 5).attr('dy', '0.35em').attr('text-anchor', 'start').text(partyName.spd);
              else g.append('text').attr('class', 'grp_party_label').attr('y', playerSz + 11).attr('text-anchor', 'middle').text(partyName.spd);
          } else if (nd.kind == 'fac') {
              var fp = facPos[nd.f];
              g.append('circle').attr('r', fp.rad).attr('class', 'grp_fac').attr('fill', partyColor.spd);
              var a = GRP_FACTIONS.filter(function(f) { return f[0] == nd.f; })[0][2];
              var right = a > 0 && a < 180;
              if (tree) g.append('text').attr('class', 'grp_fac_label tree').attr('y', -fp.rad - 3).attr('text-anchor', 'middle').text(facName[nd.f]);
              else g.append('text').attr('class', 'grp_fac_label').attr('x', a == 180 ? 0 : (right ? 1 : -1) * (fp.rad + 3)).attr('y', a == 180 ? fp.rad + 3 : 0)
                  .attr('dy', a == 180 ? '0.8em' : '0.35em').attr('text-anchor', a == 180 ? 'middle' : right ? 'start' : 'end').text(facName[nd.f]);
          } else if (nd.kind == 'party') {
              var sz = nd.o.sz;
              g.append('rect').attr('x', -sz).attr('y', -sz).attr('width', 2 * sz).attr('height', 2 * sz).attr('rx', 2)
                  .attr('class', 'grp_party ' + nd.p).attr('fill', partyColor[nd.p]);
              g.append('text').attr('class', 'grp_party_label').attr('y', sz + 11).attr('text-anchor', 'middle').text(partyName[nd.p]);
          } else {
              var d = nd.d;
              g.append('circle').attr('r', d.rad).attr('class', 'grp_dot').attr('fill', d.g.color);
              var sin = Math.sin(d.ang), cos = Math.cos(d.ang);
              var lines = grpLines(d.g.short), tr = trendTxt(d.m);
              if (tree) {
                  // senkrecht unter dem Punkt, von oben nach unten lesbar
                  var tt = g.append('text').attr('class', 'grp_label tree').attr('transform', 'rotate(90)').attr('x', d.rad + 4).attr('text-anchor', 'start');
                  lines.forEach(function(line, i) {
                      tt.append('tspan').attr('x', d.rad + 4).attr('dy', (i == 0 ? 0.35 - (lines.length - 1) * 0.55 : 1.1) + 'em').text(line);
                      if (tr && i == lines.length - 1) tt.append('tspan').attr('class', 'grp_arrow ' + (d.m > 0 ? 'up' : 'down')).text(' ' + tr);
                  });
                  return;
              }
              var anchor = Math.abs(sin) < 0.3 ? 'middle' : sin > 0 ? 'start' : 'end';
              var lx = sin * (d.rad + 4), ly = -cos * (d.rad + 4);
              // oben: Text über dem Punkt endet am Punkt, unten beginnt er dort
              var dy0 = cos > 0.3 ? -(lines.length - 1) * 1.1 - 0.2 : cos < -0.3 ? 0.9 : 0.35 - (lines.length - 1) * 0.55;
              var t = g.append('text').attr('class', 'grp_label').attr('y', ly).attr('text-anchor', anchor);
              lines.forEach(function(line, i) {
                  var ts = t.append('tspan').attr('x', lx).attr('dy', (i == 0 ? dy0 : 1.1) + 'em').text(line);
                  if (tr && i == lines.length - 1) t.append('tspan').attr('class', 'grp_arrow ' + (d.m > 0 ? 'up' : 'down')).text(' ' + tr);
              });
          }
      });

      // Auswahl, Hervorhebung und Infokarte
      var neighbors = function(key) {
          var set = {}; set[key] = 1;
          edges.forEach(function(e) { if (e.a == key) set[e.b] = 1; if (e.b == key) set[e.a] = 1; });
          return set;
      };
      var highlight = function(key) {
          if (!key) { edgeSel.classed('dim', false).classed('hi', false); nodeSel.classed('dim', false).classed('sel', false); return; }
          var nb = neighbors(key);
          edgeSel.classed('dim', function(e) { return e.a != key && e.b != key; }).classed('hi', function(e) { return e.a == key || e.b == key; });
          nodeSel.classed('dim', function(nd) { return !nb[nd.key]; }).classed('sel', function(nd) { return nd.key == key; });
      };
      var stat = function(label, word) { return label + ' ' + word; };
      var facts = function() { return '<p class="gl-facts">' + [].slice.call(arguments).filter(Boolean).join('<br>') + '</p>'; };
      var relTo = function(r) { var s = grpRel(r); return stat('Verhältnis ' + zur + ':', grpWord(s[1], s[2])); };
      // Erklärung zu einem Knoten als Tooltip (glossar.js, data-tip-title / data-tip): [Titel, HTML]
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
          } else {
              var act = G.filter(function(d) { return d.a; });
              var good = act.filter(function(d) { return d.r >= 54.9; }), bad = act.filter(function(d) { return d.r < 29.9; });
              var names = function(a) { return grpList(a.map(function(d) { return d.g.short; })) || 'keine'; };
              var dis2 = grpDis(Q.dissent_percent || 0);
              t = grpEsc(Q.pp_Full || partyName.spd);
              h = facts(stat('Umfrage:', '<b>' + econNum(votes('spd'), 0) + ' %</b>'), stat('Unmut in der Partei:', grpWord(dis2[1], dis2[2]))) +
                  '<p>Gutes Verhältnis (warm oder besser): ' + names(good) + '. Schlechtes Verhältnis (kalt oder schlechter): ' + names(bad) + '.</p>';
          }
          return [t, h];
      };
      nodeSel.each(function(nd) { var c = card(nd.key); this.setAttribute('data-tip-title', c[0]); this.setAttribute('data-tip', c[1]); })
          .on('mouseenter', function(ev, nd) { highlight(nd.key); })
          .on('mouseleave', function() { highlight(window.grpSel); })
          .on('click', function(ev, nd) { window.grpSel = window.grpSel == nd.key ? null : nd.key; highlight(window.grpSel); })
          .on('keydown', function(ev, nd) { if (ev.key == 'Enter' || ev.key == ' ') { ev.preventDefault(); window.grpSel = nd.key; highlight(nd.key); } });
      highlight(window.grpSel);
  };
}());
