// Umfragen-Reiter: Sonntagsfrage, Umfrageentwicklung, Wählergruppen; reale Umfragen vor dem Spielstart
(function() {
  var SPIEL = window.SPIEL;
  var econDate = SPIEL.econDate; // gemeinsam.js

  // Bundestagswahlen vor dem Spielstart, Zweitstimmen in % (Bundeswahlleiterin, endgültige Ergebnisse 2017 und 2021); Wahlmarken im Umfrageverlauf
  var REAL_ELECTIONS = [
      {'date': new Date(2017, 8, 24), 'union': 32.9, 'spd': 20.5, 'afd': 12.6, 'fdp': 10.7, 'linke': 9.2, 'gruene': 8.9, 'other': 5.2},
      {'date': new Date(2021, 8, 26), 'spd': 25.7, 'union': 24.1, 'gruene': 14.8, 'fdp': 11.5, 'afd': 10.3, 'linke': 4.9, 'other': 8.7}
  ];
  // Realer Verlauf vor Spielbeginn (6. November 2024): Monatsmittel aller Institute Oktober 2021 bis Oktober 2024 aus
  // de.wikipedia.org/wiki/Bundestagswahl_2025/Umfragen_und_Prognosen, Tabelle „Monatliche Mittelwerte“/„Ältere Mittelwerte“
  // (Linke April-Oktober 2024 aus den Einzelumfragen gemittelt, BSW ab der Gründung im Januar 2024). Sonstige = Rest auf 100.
  // Erster Punkt September 2021 = amtliches Ergebnis der Bundestagswahl vom 26.09.2021 (Bundeswahlleiterin, wie REAL_ELECTIONS).
  // Ab November 2024 Spielverlauf aus dem Wahlmodell (wahl_data.scene.dry), ohne reale Umfragewerte. Wählergruppen liegen dafür nicht vor.
  var REAL_POLLS = [
      // Jahr, Monat, Union, AfD, SPD, Grüne, Linke, BSW, FDP
      [2021, 9, 24.1, 10.3, 25.7, 14.8, 4.9, null, 11.5],
      [2021, 10, 20.1, 10.3, 26.9, 16.2, 4.8, null, 13.8],
      [2021, 11, 21.3, 10.6, 25.7, 16.0, 5.3, null, 13.1],
      [2021, 12, 22.2, 10.8, 26.6, 15.5, 5.2, null, 11.8],
      [2022, 1, 23.5, 10.9, 25.7, 16.0, 5.7, null, 10.8],
      [2022, 2, 26.0, 11.0, 23.3, 15.9, 6.2, null, 10.0],
      [2022, 3, 25.6, 9.9, 25.1, 16.9, 5.4, null, 9.6],
      [2022, 4, 25.3, 10.3, 25.0, 18.3, 4.4, null, 9.0],
      [2022, 5, 27.2, 9.7, 22.1, 20.1, 4.1, null, 8.8],
      [2022, 6, 27.2, 9.8, 20.5, 22.0, 4.1, null, 8.4],
      [2022, 7, 26.5, 10.7, 19.6, 22.7, 4.7, null, 7.7],
      [2022, 8, 27.0, 11.8, 18.8, 22.6, 4.9, null, 7.4],
      [2022, 9, 27.4, 13.2, 18.6, 20.5, 5.2, null, 7.3],
      [2022, 10, 27.1, 14.7, 19.1, 19.4, 5.0, null, 7.2],
      [2022, 11, 27.7, 14.2, 19.8, 19.1, 4.9, null, 6.6],
      [2022, 12, 28.1, 14.1, 19.5, 18.4, 4.9, null, 6.9],
      [2023, 1, 27.9, 14.4, 19.7, 18.1, 5.0, null, 6.9],
      [2023, 2, 28.2, 14.9, 20.5, 17.0, 4.9, null, 6.8],
      [2023, 3, 29.0, 14.8, 19.9, 16.9, 4.9, null, 6.7],
      [2023, 4, 28.7, 15.4, 19.5, 16.3, 4.4, null, 7.4],
      [2023, 5, 28.9, 16.3, 18.8, 15.1, 4.7, null, 7.7],
      [2023, 6, 27.7, 18.9, 19.0, 14.2, 4.6, null, 7.2],
      [2023, 7, 26.8, 20.2, 18.2, 14.4, 4.8, null, 6.8],
      [2023, 8, 26.6, 20.6, 18.0, 14.4, 4.7, null, 6.9],
      [2023, 9, 26.9, 21.4, 17.0, 14.3, 4.7, null, 6.6],
      [2023, 10, 28.8, 21.4, 16.2, 13.9, 4.5, null, 5.6],
      [2023, 11, 29.6, 21.1, 15.8, 14.3, 4.1, null, 5.3],
      [2023, 12, 31.0, 21.7, 15.0, 13.7, 3.7, null, 5.1],
      [2024, 1, 30.8, 21.7, 14.5, 13.2, 3.9, 5.4, 4.8],
      [2024, 2, 30.5, 18.9, 15.0, 13.4, 3.2, 6.3, 4.3],
      [2024, 3, 30.3, 18.3, 15.4, 13.4, 3.1, 5.9, 4.8],
      [2024, 4, 30.2, 17.8, 15.6, 13.2, 3.4, 6.0, 4.9],
      [2024, 5, 30.6, 16.8, 15.6, 13.1, 3.4, 6.2, 5.0],
      [2024, 6, 30.4, 16.5, 15.3, 12.3, 3.0, 7.3, 5.1],
      [2024, 7, 30.6, 17.2, 14.7, 11.5, 3.0, 8.2, 5.1],
      [2024, 8, 31.1, 17.4, 15.2, 11.3, 3.0, 8.3, 4.9],
      [2024, 9, 32.3, 18.1, 14.7, 10.8, 2.9, 8.6, 4.0],
      [2024, 10, 31.5, 18.0, 15.9, 10.7, 3.0, 7.9, 3.9]
  ].map(function(r) {
      // Monatsmittel in der Monatsmitte, das Wahlergebnis am Wahltag
      var date = new Date(r[0], r[1] - 1, r[0] == 2021 && r[1] == 9 ? 26 : 15);
      var rec = {'date': date, 'union': r[2], 'afd': r[3], 'spd': r[4], 'gruene': r[5], 'linke': r[6],
                 'bsw': r[7], 'fdp': r[8]};
      rec.other = Math.round((100 - r.slice(2).reduce(function(s, x) { return s + (x || 0); }, 0)) * 10) / 10;
      return rec;
  });
  var POLL_COLORS = {'spd': '#E3000F', 'linke': '#BE3075', 'gruene': '#46962B', 'union': '#151518', 'fdp': '#E6C800',
                     'bsw': '#7D254F', 'afd': '#009EE0', 'other': '#a0a0a0', 'sapd': '#c40000', 'srpd': '#F4A460'};
  var POLL_GROUPS = {'workers': 'Arbeitnehmer*innen', 'new_middle': 'Akademische Mittelschicht',
                     'old_middle': 'Selbstständige & Mittelstand', 'rural': 'Ländlicher Raum',
                     'unemployed': 'Arbeitslose & Grundsicherung', 'rentner': 'Rentner*innen'};
  window.pollGroup = '';
  // Wahltagsbefragungen von infratest dimap für die ARD: einzige öffentlich belegte Werte nach Gruppen vor dem Spielstart
  // (Monatsumfragen nach Gruppen gibt es nicht frei). Zahlen wie veröffentlicht in den Tabellen der englischen Wikipedia
  // („2021 German federal election“, Abschnitt „Sociology of the electorate“, Quelle tagesschau.de vom 27.09.2021;
  // „2024 European Parliament election in Germany“, Abschnitt „Electorate“, Quelle tagesschau.de „Wer wählte wen bei der
  // Europawahl 2024?“ vom 09.06.2024). Freie Wähler 2021 zu Sonstige gezählt. Zuordnung zu den Wählergruppen des Spiels:
  // Rentner*innen = Rentner, Arbeitnehmer*innen = Arbeiter, Selbstständige & Mittelstand = Selbstständige,
  // Akademische Mittelschicht = hohe Bildung (nur 2024), Arbeitslose = Arbeitslose (nur 2021), Ländlicher Raum = sehr ländliche
  // Kreise (nur 2021, amtliches Ergebnis nach Thünen-Institut, keine Befragung).
  // Werte: Union, SPD, Grüne, FDP, AfD, Linke, BSW, Sonstige
  var EXIT_POLLS = [
      {date: new Date(2021, 8, 26), label: 'Bundestagswahl 2021', short: 'BTW 21', groups: {
          total: ['alle', 24.1, 25.7, 14.8, 11.5, 10.3, 4.9, null, 8.7],
          rentner: ['Rentner', 34, 35, 10, 7, 7, 4, null, 5],
          workers: ['Arbeiter', 20, 26, 8, 9, 21, 5, null, 11],
          old_middle: ['Selbstständige', 26, 16, 16, 19, 9, 5, null, 9],
          unemployed: ['Arbeitslose', 14, 23, 17, 8, 17, 11, null, 10],
          // Ländlicher Raum: keine Befragung, sondern das amtliche Ergebnis in den sehr ländlichen Kreisen (Thünen-Typologie):
          // Klärner/Osigus, Ergebnisse der Bundestagswahl 2021: ländliche Räume im Fokus, Thünen Working Paper 181 (2021), Tabellen 2-8
          rural: ['sehr ländliche Kreise, amtliches Ergebnis', 27.7, 26.0, 10.6, 10.8, 11.4, 3.8, null, 9.7]}},
      {date: new Date(2024, 5, 9), label: 'Europawahl 2024', short: 'EW 24', groups: {
          total: ['alle', 30.0, 13.9, 11.9, 5.2, 15.9, 2.7, 6.2, 14.2],
          rentner: ['Rentner', 41, 21, 8, 5, 11, 2, 7, 5],
          workers: ['Arbeiter', 24, 12, 6, 3, 33, 3, 6, 13],
          old_middle: ['Selbstständige', 30, 9, 15, 10, 17, 2, 6, 11],
          new_middle: ['hohe Bildung', 27, 13, 18, 7, 10, 3, 6, 16]}}
  ];
  // SCHÄTZUNG der Monatswerte einer Wählergruppe vor dem Spielstart (September 2021 bis Oktober 2024): Gesamtumfrage des Monats
  // mal Verhältnis Gruppe/alle je Partei. Das Verhältnis stammt aus den Wahltagsbefragungen (EXIT_POLLS, Gruppe geteilt durch
  // Gesamtergebnis derselben Befragung) und aus dem ersten Spielmonat (Startwerte in root.start) und wird dazwischen linear
  // über die Zeit verschoben; davor und danach bleibt es gleich. Danach auf 100 % normiert.
  var estimateGroup = function(group, Q, realRecs, startRec) {
      var tot = {};
      exitAnchors('total', Q).forEach(function(a) { tot[a.x] = a.values; });
      var ratios = exitAnchors(group, Q).map(function(a) {
          var r = {};
          for (var p in a.values) if (tot[a.x][p]) r[p] = a.values[p] / tot[a.x][p];
          return {t: a.x, r: r};
      });
      var r0 = {};
      for (var p in startRec) {
          var m = /^(.*)_([a-z]+)$/.exec(p);
          if (m && m[1] == group && startRec[m[2]] > 0) r0[m[2]] = startRec[p] / startRec[m[2]];
      }
      ratios.push({t: new Date(startRec.date).getTime(), r: r0});
      var ratio = function(p, t) {
          var pts = ratios.filter(function(x) { return isFinite(x.r[p]); });
          if (!pts.length) return 1;
          if (t <= pts[0].t) return pts[0].r[p];
          for (var i = 1; i < pts.length; i++) {
              if (t <= pts[i].t) return pts[i - 1].r[p] + (pts[i].r[p] - pts[i - 1].r[p]) * (t - pts[i - 1].t) / (pts[i].t - pts[i - 1].t);
          }
          return pts[pts.length - 1].r[p];
      };
      return realRecs.map(function(rec) {
          var t = new Date(rec.date).getTime(), out = {date: rec.date}, sum = 0;
          Q.parties.forEach(function(p) {
              if (rec[p] === null || rec[p] === undefined) return;
              out[p] = rec[p] * ratio(p, t);
              sum += out[p];
          });
          Q.parties.forEach(function(p) { if (out[p] !== undefined && sum) out[p] = 100 * out[p] / sum; });
          return out;
      });
  };
  var exitAnchors = function(group, Q) {
      var keys = ['union', 'spd', 'gruene', 'fdp', 'afd', 'linke', 'bsw', 'other'];
      if (Q.player == 'linke') keys = ['union', 'linke', 'gruene', 'fdp', 'afd', 'spd', 'bsw', 'other'];
      return EXIT_POLLS.filter(function(e) { return e.groups[group]; }).map(function(e) {
          var row = e.groups[group], values = {};
          keys.forEach(function(k, i) { if (row[i + 1] !== null) values[k] = row[i + 1]; });
          return {x: e.date.getTime(), label: e.label + (/amtlich/.test(row[0]) ? ': ' : ', Wahltagsbefragung: ') + row[0], short: e.short, values: values};
      });
  };

  // Ursachen der letzten Bewegung (Wahlmodell, wahl_data.scene.dry): Q.poll_why = [{t: Text, d: [[Partei, Punkte], ...]}]
  var pollWhy = function(Q, names) {
      if (!Q.poll_why || !Q.poll_why.length) return '';
      var num = function(v) { return (v > 0 ? '+' : '−') + Math.abs(v).toFixed(2).replace('.', ','); };
      return '<details class="poll_why"' + (window.pollWhyOpen ? ' open' : '') + ' ontoggle="window.pollWhyOpen = this.open;">' +
          '<summary>Was die Umfragen im letzten Monat bewegt hat</summary><ul>' +
          Q.poll_why.map(function(x) {
              return '<li>' + x.t + ': ' + x.d.map(function(e) { return (names[e[0]] || e[0]) + ' ' + num(e[1]); }).join(', ') + '</li>';
          }).join('') + '</ul><span class="poll_note">Prozentpunkte im letzten Monat.</span></details>';
  };

  var pollNames = function(Q) {
      return {'spd': Q.pp_name || 'SPD', 'linke': Q.op_name || 'Linke', 'gruene': Q.gruene_name || 'Grüne', 'union': 'CDU/CSU', 'fdp': 'FDP',
              'bsw': 'BSW', 'afd': 'AfD', 'other': 'Sonstige', 'sapd': 'Soziale Linke', 'srpd': 'Neue Mitte'};
  };

  // Sonntagsfrage (Umfragen-Reiter und Status „Aktuell“): Liste wie die Bundestagsliste im Regierungs-Reiter, rechts Säulen.
  // values: Prozent je Partei. Mit onPick(p) sind Zeilen und Säulen klickbar; der Klick hängt an data-pick (pollPickBind),
  // nicht an onclick-Attributen, damit das Glossar die Parteinamen verlinkt (glossar.js überspringt [onclick]).
  var pollSonntag = function(values, Q, focus) {
      var names = pollNames(Q);
      var colors = Object.assign({}, POLL_COLORS, {'spd': Q.pp_color || POLL_COLORS.spd, 'linke': Q.op_color || POLL_COLORS.linke});
      var col = function(p) { return p == 'union' ? 'var(--party-union)' : colors[p]; }; // im Dunkelmodus grau wie im Verlauf
      var sorted = Q.parties.filter(function(p) { return values[p] >= 0.05; }).sort(function(a, b) { return values[b] - values[a]; });
      var maxV = sorted.length ? values[sorted[0]] : 1;
      var attr = function(p) { return ' data-pick="' + p + '"' + (focus && focus != p ? ' class="dim"' : ''); };
      return '<div class="poll_sonntag"><table class="gov_table poll_list">' + sorted.map(function(p) {
              return '<tr' + attr(p) + '><td><span class="box" style="background-color:' + col(p) + '"></span></td><td>' + names[p] + '</td>' +
                  '<td style="text-align:right">' + VIZ.num(values[p], 1) + ' %</td></tr>';
          }).join('') + '</table>' +
          '<div class="poll_cols" aria-hidden="true">' + sorted.map(function(p) {
              return '<span' + attr(p) + ' title="' + names[p] + ' ' + VIZ.num(values[p], 1) + ' %" style="height:' +
                  (100 * values[p] / maxV) + '%;background:' + col(p) + '"></span>';
          }).join('') + '</div></div>';
  };
  var pollPickBind = function(box, onPick) {
      box.querySelectorAll('[data-pick]').forEach(function(el) {
          if (el.tagName == 'TR') {
              el.tabIndex = 0;
              el.onkeydown = function(ev) { if (ev.key == 'Enter') onPick(el.getAttribute('data-pick')); };
          }
          el.onclick = function(ev) { if (!ev.target.closest('.gl')) onPick(el.getAttribute('data-pick')); };
      });
  };

  // Sonntagsfrage im Spielstand Q in %, je Partei und je Gruppe; auch für die Kacheln der Spielstände (menue.js)
  window.pollNow = function(Q) {
      var parties = Q.parties;
      var now = {'date': new Date(Q.year, Q.month - 1)};
      var support = {}, total = 0;
      for (var c of Q.classes) {
          var classVotes = 0;
          for (var p of parties) classVotes += Math.max(0, Q[c + '_' + p] || 0);
          for (var p of parties) {
              var share = classVotes ? 100 * Math.max(0, Q[c + '_' + p] || 0) / classVotes : 0;
              now[c + '_' + p] = share;
              support[p] = (support[p] || 0) + (Q[c] || 0) * (Q.old_demographics ? Math.max(0, Q[c + '_' + p] || 0) : share);
          }
      }
      for (var p of parties) total += support[p];
      for (var p of parties) now[p] = total ? 100 * support[p] / total : 0;
      return now;
  };
  window.drawPolls = function() {
      var box = document.getElementById('poll_view');
      var Q = dendryUI.dendryEngine.state.qualities;
      if (!box || !window.d3 || !Q.classes || !Q.parties) return;
      // slot spd = player party, slot linke = the other left party (PORT_2026.md, "Spielbare Parteien")
      var names = pollNames(Q);
      var colors = Object.assign({}, POLL_COLORS, {'spd': Q.pp_color || POLL_COLORS.spd, 'linke': Q.op_color || POLL_COLORS.linke});
      var parties = Q.parties;
      var groups = Q.classes.filter(function(c) { return POLL_GROUPS[c]; });

      // aktueller Stand aus den Rohwerten, gleiche Formel wie in post_event (dort erst nach dem ersten Zug berechnet);
      // ersetzt einen Monatseintrag mit demselben Datum
      var now = window.pollNow(Q);
      var records = (Q.party_support_records || []).slice();
      var last = records[records.length - 1];
      if (last && new Date(last.date).getTime() == now.date.getTime()) records.pop();
      // the real SPD/Linke values belong into the swapped slots when the Linke is played
      var real = Q.player == 'linke' ? REAL_POLLS.map(function(r) {
          return Object.assign({}, r, {'spd': r.linke, 'linke': r.spd});
      }) : REAL_POLLS;
      records = real.concat(records, [now]);

      var group = groups.indexOf(window.pollGroup) >= 0 ? window.pollGroup : '';
      var data = records.map(function(r) {
          var d = {'date': r.date};
          for (var p of parties) d[p] = r[group ? group + '_' + p : p];
          return d;
      });
      // vor dem Spielstart gibt es keine Monatswerte nach Gruppen: geschätzt (estimateGroup), gepunktet gezeichnet
      var estTo = null;
      if (group && real.length) {
          var est = estimateGroup(group, Q, records.slice(0, real.length), records[real.length]);
          est.forEach(function(e, i) { data[i] = e; });
          estTo = new Date(records[real.length - 1].date).getTime();
      }

      var stack = function(values) {
          return '<span class="poll_stack">' + parties.filter(function(p) { return values[p] > 0; }).map(function(p) {
              return '<span class="' + p + '" title="' + names[p] + ' ' + Math.round(values[p]) + ' %" style="flex-grow:' +
                  values[p] + ';background:' + colors[p] + '"></span>';
          }).join('') + '</span>';
      };
      var groupValues = function(c) {
          var v = {};
          for (var p of parties) v[p] = now[c + '_' + p];
          return v;
      };

      // eine Auswahl der Wählergruppe für Verlauf und aktuelle Umfrage
      var select = function(current, varName) {
          return '<label class="poll_select">Wählergruppe: <select onchange="window.' + varName + ' = this.value; window.drawPolls();">' +
              '<option value="">Alle Wähler*innen</option>' + groups.map(function(c) {
                  return '<option value="' + c + '"' + (c == current ? ' selected' : '') + '>' + POLL_GROUPS[c] + '</option>';
              }).join('') + '</select></label>';
      };
      // drei Abschnitte: Sonntagsfrage (Liste wie die Bundestagsliste im Regierungs-Reiter, rechts Säulen; Klick auf eine Partei
      // hebt sie im Verlauf hervor), Umfrageentwicklung (Verlauf, wählbar nach Gruppe), Wählergruppen (Übersicht)
      var focus = parties.indexOf(window.pollFocus) >= 0 && now[window.pollFocus] >= 0.05 ? window.pollFocus : null;
      // drei Abschnitte der Szene (Pillen): #poll_view, #poll_trend_view, #poll_groups_view (status.scene.dry)
      var trendBox = document.getElementById('poll_trend_view'), groupsBox = document.getElementById('poll_groups_view');
      var wahltermin = Q.next_election_year ? '<p>Nächste Bundestagswahl: <b tabindex="0" data-tip="' +
          (Q.election_scheduled ? 'Termin angesetzt' : 'Noch nicht terminiert, regulärer Termin') + '">' +
          SPIEL.AKTUELL_MONTHS[Q.next_election_month - 1] + ' ' + Q.next_election_year + '</b></p>' : '';
      var html = '<div class="info_zeilen">' + wahltermin +
          '<p>Vertrauen in die Demokratie: <b>' + Math.round(Q.pro_republic || 0) + '\u00a0%</b></p></div>' +
          pollSonntag(now, Q, focus);
      var htmlTrend = select(group, 'pollGroup') +
          '<div id="poll_graph" class="viz_card"></div>' + pollWhy(Q, names);
      var htmlGroups = '<div class="poll_bars">' + groups.map(function(c) {
              var v = groupValues(c);
              var top = parties.reduce(function(a, b) { return v[b] > v[a] ? b : a; });
              return '<div class="poll_overview"><span class="poll_group_name">' + POLL_GROUPS[c] + '</span> <span class="poll_top">' +
                  names[top] + ' ' + Math.round(v[top]) + ' %</span>' + stack(v) + '</div>';
          }).join('') + '</div>';
      box.innerHTML = html;
      if (trendBox) trendBox.innerHTML = htmlTrend; else box.innerHTML += htmlTrend;
      if (groupsBox) groupsBox.innerHTML = htmlGroups; else box.innerHTML += htmlGroups;
      pollPickBind(box, function(p) { window.pollFocus = window.pollFocus == p ? null : p; window.drawPolls(); });

      VIZ.line(document.getElementById('poll_graph'), {
          time: true, legend: false, label: 'Umfrageverlauf seit der Bundestagswahl 2021', focus: focus,
          xFormat: function(t) {
              var d = new Date(t);
              return d.getMonth() ? ['', 'Feb', 'März', 'Apr', 'Mai', 'Juni', 'Juli', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'][d.getMonth()] : String(d.getFullYear());
          },
          // Bundestagswahlen (reale vor dem Spielstart und die im Spiel, events/bundestagswahl)
          events: REAL_ELECTIONS.concat(Q.election_records || []).map(function(e) {
              var d = new Date(e.date);
              return {x: new Date(d.getFullYear(), d.getMonth()).getTime(), label: 'Wahl', title: 'Bundestagswahl'};
          }),
          title: function(t) { return econDate(t); },
          value: function(v) { return VIZ.num(v, 1) + ' %'; },
          series: parties.map(function(p) {
              return {key: p, name: names[p], color: p == 'union' ? 'var(--party-union)' : colors[p],
                      points: data.map(function(d) { return [new Date(d.date).getTime(), d[p]]; }), estTo: estTo};
          })
      });
  };

  Object.assign(SPIEL, {REAL_POLLS: REAL_POLLS, pollSonntag: pollSonntag, pollNames: pollNames, POLL_COLORS: POLL_COLORS});
}());
