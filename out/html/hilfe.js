// Hilfe „So funktioniert das Spiel“ (Dez. 2026): Fach der Kopfleiste (#hilfe, Fragezeichen links neben Speichern/Laden), füllt den
// ganzen Bildschirm unter der Kopfleiste. Nur im Debug-Modus (Q.debug aus root.debug_start, body.debug aus decorateContent).
// Jedes Thema: ein Satz (kern), eine Grafik mit den Werten des laufenden Spiels (bild), darunter zugeklappte Fragen (text);
// ganz unten, ebenfalls zugeklappt, die Rohwerte mit Quality-Namen und die Fundstellen im Code.
// Das normale Spiel zeigt davon nichts, dort gibt es nur die kurzen Tooltips (glossar_daten.js).
//
// WICHTIG: Die Zahlen hier sind von Hand aus dem Code übernommen. Wer eine Formel ändert, ändert auch den Text hier.
//
// Neues Thema: HILFE.add({id, titel, kern, bild(Q), nachher(Q, el, zeige), werte(Q), text(Q), code}) und die id in GRUPPEN eintragen.
//   kern     ein Satz: das Wichtigste (Text oder Funktion von Q)
//   bild     HTML der Grafik (HILFE.balken, HILFE.zahlen oder eigenes); nachher bindet Klicks oder zeichnet mit VIZ
//   text     Fragen mit frage(…), jede ein Absatz zum Aufklappen
//   werte    Liste [Name, Wert, Quality-Name]; code: Fundstellen
// Die Themen rund um die Umfragen (Wahlmodell) stehen in hilfe_wahl.js.
(function() {
  'use strict';
  var themen = [], offen = null;
  var HILFE = window.HILFE = {add: function(t) { themen.push(t); }};

  var num = function(v, d) {
      if (v === undefined || v === null || !isFinite(v)) return '–';
      return Number(v).toFixed(d === undefined ? 1 : d).replace('.', ',').replace('-', '−');
  };
  var plus = function(v, d) { return (v > 0 ? '+' : '') + num(v, d); };
  var pct = function(v, d) { return num(v, d) + ' %'; };
  var frage = function(f) { return '<details class="hilfe_frage"><summary>' + f + '</summary><div>' + [].slice.call(arguments, 1).map(function(t) { return /^</.test(t) && !/^<(b|code)>/.test(t) ? t : '<p>' + t + '</p>'; }).join('') + '</div></details>'; };
  var liste = function() { return '<ul>' + [].slice.call(arguments).map(function(t) { return '<li>' + t + '</li>'; }).join('') + '</ul>'; };
  var tabelle = function(kopf, zeilen) {
      return '<div class="hilfe_tab"><table><thead><tr>' + kopf.map(function(k) { return '<th>' + k + '</th>'; }).join('') + '</tr></thead><tbody>' +
          zeilen.map(function(z) { return '<tr>' + z.map(function(x) { return '<td>' + x + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
  };
  var GRUPPEN = {workers: 'Arbeitnehmer*innen', new_middle: 'Akademische Mittelschicht', old_middle: 'Selbstständige & Mittelstand',
                 rural: 'Ländlicher Raum', unemployed: 'Arbeitslose & Grundsicherung', rentner: 'Rentner*innen'};
  var STROEMUNGEN = [['left', 'f_left'], ['center', 'f_center'], ['labor', 'f_labor'], ['reformist', 'f_reformist'], ['neorevisionist', 'f_neorev']];

  // Balken mit gemeinsamer Nulllinie: [{name, wert, text, farbe, marke, hinweis}], o: {min, max, breit}
  var balken = function(zeilen, o) {
      o = o || {};
      var w = zeilen.reduce(function(a, z) { return a.concat([z.wert || 0], z.marke === undefined ? [] : [z.marke]); }, [0]);
      var min = o.min === undefined ? Math.min.apply(null, w) : o.min, max = o.max === undefined ? Math.max.apply(null, w) || 1 : o.max;
      var pos = function(v) { return 100 * (Math.max(min, Math.min(max, v)) - min) / ((max - min) || 1); };
      return '<div class="hb">' + zeilen.map(function(z) {
          var a = pos(Math.min(0, z.wert)), b = pos(Math.max(0, z.wert));
          return '<div class="hb_z"><span class="hb_n">' + z.name + '</span><span class="hb_b">' + (min < 0 ? '<i class="hb_null" style="left:' + pos(0) + '%"></i>' : '') +
              '<i class="hb_f" style="left:' + a + '%;width:' + (b - a) + '%;background:' + (z.farbe || 'var(--viz-s1)') + '"></i>' +
              (z.marke === undefined ? '' : '<i class="hb_m" style="left:' + pos(z.marke) + '%"></i>') + '</span><span class="hb_w">' + (z.text === undefined ? num(z.wert) : z.text) + '</span></div>';
      }).join('') + (o.marke ? '<p class="hb_leg"><i class="hb_m"></i>' + o.marke + '</p>' : '') + '</div>';
  };
  var zahlen = function(z) { return '<div class="hz">' + z.map(function(x) { return '<div><b>' + x[1] + '</b><span>' + x[0] + '</span></div>'; }).join('') + '</div>'; };
  Object.assign(HILFE, {num: num, plus: plus, pct: pct, frage: frage, liste: liste, tabelle: tabelle, balken: balken, zahlen: zahlen, GRUPPEN_NAMEN: GRUPPEN});
  // Reihenfolge und Gliederung der Themen links
  var REIHE = [['Überblick', ['ueberblick', 'monat']], ['Umfragen', ['warum', 'ursachen', 'afd', 'parteien', 'wirklichkeit', 'umfragen', 'kampagnen']],
      ['Wahl und Regierung', ['wahl', 'konflikte', 'ressourcen']], ['Das Land', ['wirtschaft', 'branchen', 'migration', 'klima']],
      ['Die Partei', ['stroemungen', 'richtung', 'gruppen']], ['Entwicklung', ['entwicklung']]];
  var gruenrot = function(v) { return v >= 0 ? 'var(--viz-pos)' : 'var(--viz-neg)'; };

  // ---------- Themen ----------
  HILFE.add({id: 'ueberblick', titel: 'Das Spiel auf einen Blick',
      kern: 'Unsere Karten verändern das Land und die Partei. Daraus entstehen Ursachen, die Umfragen bewegen, und am Ende entscheidet die Wahl, wer regiert.',
      bild: function(Q) {
          var k = function(id, titel, text) { return '<button type="button" data-thema="' + id + '"><b>' + titel + '</b><span>' + text + '</span></button>'; };
          return '<div class="hk"><div class="hk_s">' + k('monat', 'Karten', 'ein Zug, ein Monat') + '</div><div class="hk_s">' +
              k('wirtschaft', 'Wirtschaft', pct(Q.unemployed) + ' arbeitslos') + k('klima', 'Klima', num(Q.cl_total, 0) + ' Mio. t im Jahr') + k('migration', 'Migration', 'Problem für ' + pct(Q.mig_sal, 0)) +
              k('stroemungen', 'Partei', pct(100 * (Q.dissent || 0), 0) + ' Unmut') + '</div><div class="hk_s">' + k('ursachen', HILFE.ursachenZahl().replace(/^./, function(c) { return c.toUpperCase(); }) + ' Ursachen', 'bewegen die Umfragen') +
              k('parteien', 'Andere Parteien', 'handeln nach eigenen Regeln') + '</div><div class="hk_s">' + k('warum', 'Umfragen', Q.pp_name + ' ' + pct(window.pollNow(Q).spd)) + '</div><div class="hk_s">' +
              k('wahl', 'Bundestagswahl', 'in ' + num((Q.next_election_time || 0) - (Q.time || 0), 0) + ' Monaten') + '</div></div>';
      },
      nachher: function(Q, el, zeige) { el.querySelectorAll('.hk [data-thema]').forEach(function(b) { b.onclick = function() { zeige(b.dataset.thema); }; }); },
      text: function() {
          return frage('Was kann ich mit einer Karte erreichen?', 'Eine Karte wirkt auf zwei Wegen. Sofort: Sie bringt oder kostet Stimmen in einzelnen Wählergruppen. Und langsam: Sie verändert eine Ursache, etwa die Mieten, den Streit in der Koalition oder wie normal die AfD wirkt. Der zweite Weg hält länger.') +
              frage('Was passiert, wenn die eigene Partei zerstritten ist?', 'Der Unmut dämpft fast jeden Zugewinn: Bei 30 % Unmut kommen nur 70 % an. Ab 60 in einer Strömung brechen Teile der Partei weg.') +
              frage('Wie wirkt die Wirtschaft?', 'Arbeitslosigkeit, Inflation, Energiepreise und die Lage der Industrie ergeben zusammen die wirtschaftlichen Sorgen. Sie machen unzufrieden mit der Regierung und stärken Protestparteien.') +
              frage('Wann zerbricht eine Regierung?', 'Ab fünf Koalitionskonflikten, bei Rot-Grün, Ampel und Kenia ab sechs, frühestens 2027.');
      }, code: 'fast alles in source/scenes/post_event.scene.dry; Umfragen in wahl_data, Interessengruppen in groups_data, Klima in climate_data'});

  HILFE.add({id: 'monat', titel: 'Ablauf eines Monats',
      kern: 'Eine Partei- oder Regierungskarte beendet den Monat. Danach rechnet das Spiel das Land einmal durch.',
      bild: function(Q) {
          return '<ol class="hs">' + ['Karte spielen', 'Wirtschaft und Klima', 'Gruppen und Bewegungen', 'andere Parteien handeln', 'Ursachen und Umfragen', 'neue Ereignisse'].map(function(x) { return '<li>' + x + '</li>'; }).join('') + '</ol>';
      },
      werte: function(Q) { return [['Monat seit Spielstart', num(Q.time, 0), 'time'], ['Aktionen in diesem Monat', num(Q.month_actions, 0), 'month_actions'], ['Karten auf der Hand, höchstens', num(Q.hand_size, 0), 'hand_size']]; },
      text: function() {
          return frage('Wann endet ein Monat?', 'Eine Partei- oder Regierungskarte zählt als Aktion (<code>month_actions += 1</code>). Danach endet der Monat. Eventkarten und Berater*innen kosten keinen Monat. Liegen noch Eventkarten offen, bleiben nur sie spielbar, und der Monat endet nach der letzten.') +
              frage('Was passiert beim Monatswechsel, in dieser Reihenfolge?', '<ol>' + ['Datum weiter, im Januar die jährlichen Einnahmen (nur falls eingestellt)', 'alle Wartezeiten von Karten sinken um 1',
                  'Umfragen und Wirtschaftsdaten werden für die Verläufe gespeichert', 'Branchen', 'Interessengruppen', 'Klima und Energie', 'Inflation, Arbeitslosigkeit, Wachstum',
                  'Vertrauen in die Demokratie', 'Migration', 'Wahlmodell: Entscheidungen der anderen Parteien, dann alle Ursachen und ihre Wirkung auf die Umfragen',
                  'danach fällige Ereignisse'].map(function(x) { return '<li>' + x + '</li>'; }).join('') + '</ol>') +
              frage('Welche Karte wird gezogen?', 'Eine Karte liegt im Stapel, wenn ihre Bedingung (<code>view-if</code>) erfüllt und ihre Wartezeit abgelaufen ist, meist sechs Monate. Die Chance steigt mit <code>frequency</code> (Standard 100; Parteifinanzen 300, Frauenrechte 50).') +
              frage('Wie oft kann ich Berater*innen einsetzen?', 'Nach einer Beratungsaktion sind alle sechs Monate lang gesperrt (<code>advisor_action_timer</code>).') +
              frage('Was ändert der Schwierigkeitsgrad?', 'Nur die Startwerte und einige Regeln, keine Formeln:', tabelle(['', 'Leicht', 'Normal', 'Schwer', 'Historisch'], [
                  ['Parteiressourcen', '4', '2', '0', '2, dazu 2 im Jahr'], ['Ertrag der Karte Parteifinanzen', '3', '2', '1', '1'],
                  ['Politisches Kapital', '3', '2', '1', '1'], ['Handkarten', '4', '3', '3', '3'], ['Karten zurücklegen', 'ja', 'ja', 'nein', 'nein'], ['Speichern', 'ja', 'ja', 'ja', 'nein']]),
                  'Dazu kommen bei Schwer und Historisch mehr Unmut und schlechtere Verhältnisse. Die Linke startet mit einer Parteiressource weniger. Der Debug-Start nutzt Normal und spielt bis Januar 2025 zufällig.');
      }, code: 'post_event.scene.dry (Monatswechsel), main.scene.dry (Stapel), root.scene.dry (Schwierigkeit)'});

  HILFE.add({id: 'umfragen', titel: 'Wählergruppen',
      kern: 'Sechs Wählergruppen ergeben zusammen die Umfrage. Große Gruppen zählen mehr.',
      bild: function(Q) {
          var j = window.pollNow(Q), s = Q.classes.reduce(function(a, c) { return a + (Q[c] || 0); }, 0);
          return balken(Q.classes.map(function(c) { return {name: GRUPPEN[c] + ' <small>' + pct(100 * Q[c] / s, 0) + ' der Stimmen</small>', wert: j[c + '_spd'], text: pct(j[c + '_spd'], 0), farbe: Q.pp_color}; })) + '<p class="hilfe_leg">Unser Anteil in jeder Gruppe</p>';
      },
      werte: function(Q) { return [['Unser Wert', pct(window.pollNow(Q).spd), 'spd_normalized'], ['Unmut der Partei', pct(100 * (Q.dissent || 0)), 'dissent']]; },
      text: function(Q) {
          var jetzt = window.pollNow(Q), groesse = Q.classes.reduce(function(s, c) { return s + (Q[c] || 0); }, 0);
          var zeilen = Q.classes.map(function(c) {
              var test = Object.assign({}, Q);
              test[c + '_spd'] = (Q[c + '_spd'] || 0) + 1;
              return [GRUPPEN[c] + ' <code>' + c + '_spd</code>', pct(100 * Q[c] / groesse, 0), pct(jetzt[c + '_spd']), plus(window.pollNow(test).spd - jetzt.spd, 2) + ' Punkte'];
          });
          return frage('Wie entsteht der Wert?', 'Es gibt kein Würfeln. Für jede der sechs Wählergruppen speichert das Spiel Punkte je Partei, zum Beispiel <code>workers_spd</code>. Daraus wird in drei Schritten die Umfrage:',
                  '<ol><li>Punkte der Partei geteilt durch alle Punkte der Gruppe ergibt ihren Anteil in der Gruppe.</li><li>Dieser Anteil mal Größe der Gruppe, über alle Gruppen addiert.</li><li>Das Ergebnis aller Parteien wird auf 100 % gebracht.</li></ol>',
                  'Die Punkte einer Gruppe müssen deshalb nicht 100 ergeben. Verlieren andere Parteien Punkte, steigen wir mit.') +
              frage('Was bringt ein Punkt in einer Gruppe gerade?', tabelle(['Wählergruppe', 'Gewicht', 'Wir dort', '+1 Punkt bringt insgesamt'], zeilen),
                  'Die Größe der Gruppe „Arbeitslose“ ist die Arbeitslosenquote selbst. Steigt sie, zählt die Gruppe mehr.') +
              frage('Was machen Karten damit?', 'Sie zählen Punkte dazu oder ab. Zugewinne stehen fast immer als <code>workers_spd += 4*(1-dissent)</code> im Code: Bei 20 % Unmut kommen nur 80 % an. Verluste wirken voll.') +
              frage('Und die Ursachen?', 'Sie multiplizieren die Punkte einer Partei in allen Gruppen, in manchen stärker: Wirtschaftliche Sorgen treffen Arbeitslose mit 1,3, Rentner*innen mit 0,8. Die Summe der Punkte einer Gruppe bleibt gleich.');
      }, code: 'post_event.scene.dry (Normalisierung), wahl_data.scene.dry (WAHL.anwenden), election_algorithm.scene.dry, window.pollNow in spiel/umfragen.js, Startwerte in root.start'});

  HILFE.add({id: 'kampagnen', titel: 'Wahlkampf und Kampagnen',
      kern: 'Kampagnen wirken schnell und verfliegen schnell. Was bleibt, sind Taten.',
      bild: function(Q) {
          return balken([0, 1, 2, 3, 4, 6, 8, 12].map(function(m) { return {name: m ? 'nach ' + m + (m == 1 ? ' Monat' : ' Monaten') : 'sofort', wert: 10 + 45 * Math.pow(0.85, m), text: num(10 + 45 * Math.pow(0.85, m), 0) + ' %'}; }), {max: 60}) + '<p class="hilfe_leg">Was von einer Kundgebung oder einem Medienauftritt übrig ist, in Prozent des Zugewinns auf der Karte</p>';
      },
      werte: function(Q) {
          var w = [['Kampagneneffekt', plus(Q.kampagne || 0, 2) + ' Punkte', 'kampagne']];
          if (Q.player == 'linke') w.push(['Aufmerksamkeit', pct(100 * Math.min(0.55, 0.35 + 0.04 * (Q.lk_orga || 0)), 0), 'lk_orga']);
          return w;
      },
      text: function(Q) {
          return frage('Warum verschwindet ein Teil des Zugewinns wieder?', 'Kampagnen überzeugen kaum jemanden dauerhaft (Kalla und Broockman 2018). Deshalb bleibt nur ein Teil:', tabelle(['Karte', 'bleibt dauerhaft'], [
                  ['Medien, Kundgebung, Bündnis für Demokratie, Demokratiebewegung, Der AfD entgegentreten, Volkspartei', '10 %'], ['Wahlkampf mit Haustürgesprächen', '30 %'], ['alle anderen Karten', '100 %']]),
                  'Die Hälfte des Rests wirkt vorübergehend als Kampagneneffekt, in den drei Monaten vor einer Bundestagswahl anderthalbfach. Er sinkt jeden Monat um 15 %.') +
              frage('Wann gibt es den Wahlkampfstapel?', 'In den sechs Monaten vor einer Bundestagswahl und nach der Auflösung des Bundestags.') +
              (Q.player == 'linke' ? frage('Warum kommt bei der Linken weniger an?', 'In der Opposition zählen Zugewinne eines Monats nur zu 35 %. Jede Runde Haustürgespräche, Sozialsprechstunden oder Mietwucher-Rechner hebt das um 4 Punkte, höchstens auf 55 %. Verluste zählen voll.') : '');
      }, code: 'post_event.scene.dry (kampagne_card, LK_GAIN); Karten in party_affairs setzen kampagne_card = 1 oder 2'});

  HILFE.add({id: 'wahl', titel: 'Bundestagswahl und Koalition',
      kern: 'Die Wahl rechnet wie die Sonntagsfrage. Wer unter fünf Prozent bleibt, fliegt raus.',
      bild: function(Q) {
          var j = window.pollNow(Q), S = window.SPIEL, n = S.pollNames(Q), C = Object.assign({}, S.POLL_COLORS, {spd: Q.pp_color, linke: Q.op_color, union: 'var(--party-union)'});
          return balken(Q.parties.filter(function(p) { return p != 'other' && j[p] >= 0.05; }).sort(function(a, b) { return j[b] - j[a]; }).map(function(p) { return {name: n[p], wert: j[p], text: pct(j[p]), farbe: j[p] >= 5 ? C[p] : 'var(--viz-other)', marke: 5}; }), {marke: 'Fünf-Prozent-Hürde'});
      },
      werte: function(Q) { return [['Nächste Wahl in Monaten', num((Q.next_election_time || 0) - (Q.time || 0), 0), 'next_election_time'], ['Sitzanteil', pct(Q.spd_r), 'spd_r'], ['Sperrklausel', pct(Q.electoral_threshold, 0), 'electoral_threshold']]; },
      text: function() {
          return frage('Wie wird das Ergebnis berechnet?', 'Genau wie die Sonntagsfrage, ohne Zufall am Wahltag. Parteien unter 5 % fallen weg, die übrigen Stimmen werden auf 100 % hochgerechnet: Das ist der Sitzanteil. Er gilt bis zur nächsten Wahl, vier Jahre später oder nach vorgezogener Neuwahl.') +
              frage('Wer kommt trotz weniger als 5 % hinein?', 'Drei Direktmandate genügen (Grundmandatsklausel). Vereinfacht: die Union immer, die AfD ab 3 %. Im SPD-Spiel die SPD ab 2 % und die Linke ab 3 %. Im Linke-Spiel die SPD ab 2 % und die Linke ab drei eigenen Direktmandaten (<code>direct_mandates</code>).') +
              frage('Welche Koalitionen sind möglich?', 'Ein Bündnis erscheint ab 50 % der Sitze. Dazu muss das Verhältnis stimmen, für die SPD:', liste('Rot-Grün: Grüne ab 35', 'Ampel: Grüne ab 35 und FDP ab 30', 'Kenia: Union und Grüne ab 30', 'Rot-Grün-Rot: Linke ab 45 und Grüne ab 40, die Seeheimer dürfen nicht stärker als 40 sein', 'Schwarz-Rot: Die Union sagt nur ab, wenn das Verhältnis unter 25 liegt und sie eine andere Mehrheit hat'),
                  'Union und AfD regieren nur zusammen, wenn die Brandmauer gefallen ist und die Mitte keine Mehrheit hat oder unser Verhältnis zur Union schlecht ist.') +
              frage('Wie viele Ministerien bekommen wir?', 'Unsere Verhandlungsmasse ist unser Sitzanteil, dazu Zu- und Abschläge je nach Koalition und Kanzleramt. Arbeit, Justiz und Landwirtschaft kosten 5, alle anderen Ressorts 10. Der Rest verfällt.') +
              frage('Und die Landtagswahlen?', 'Sie werden nicht berechnet. Die Ereignisse vergleichen nur unsere Bundeswerte mit einer Schwelle und wählen danach den Text und die Folgen.');
      }, code: 'election_algorithm.scene.dry, events/bundestagswahl.scene.dry (post_election, coalition_menu, ministries_menu), events/landtagswahlen_*'});

  HILFE.add({id: 'konflikte', titel: 'Koalitionsstreit und Krisen',
      kern: 'Ein paar Zähler wachsen im Hintergrund. Erreichen sie die Marke, kracht es.',
      bild: function(Q) {
          return balken([['Koalitionskonflikte', Q.coalition_dissent, 5], ['Konflikte mit ' + Q.op_dat, Q.linke_coalition_dissent, 5], ['Investitionsstreik', Q.capital_strike_progress, 10], ['Umsturzgefahr', Q.coup_progress, 10]].map(function(x) {
              return {name: x[0], wert: Math.max(0, x[1] || 0), text: num(x[1] || 0, 0) + ' von ' + x[2], marke: x[2], farbe: (x[1] || 0) >= 0.6 * x[2] ? 'var(--viz-neg)' : 'var(--viz-s1)'}; }), {min: 0, max: 10, marke: 'ab hier passiert etwas'});
      },
      werte: function(Q) { return [['Koalitionskonflikte', num(Q.coalition_dissent || 0, 0), 'coalition_dissent'], ['Konflikte mit ' + Q.op_dat, num(Q.linke_coalition_dissent || 0, 0), 'linke_coalition_dissent'],
          ['Investitionsstreik', num(Q.capital_strike_progress || 0, 0) + ' von 10', 'capital_strike_progress'], ['Umsturzgefahr', num(Q.coup_progress || 0, 0) + ' von 10', 'coup_progress'], ['Brandmauer', Q.brandmauer ? 'hält' : 'gefallen', 'brandmauer']]; },
      text: function() {
          return frage('Wie entstehen die Zähler?', 'Sie ändern sich nur durch Karten und Ereignisse, nie von allein. Die folgenden Schwellen lösen etwas aus:', tabelle(['Zähler', 'Schwelle', 'Folge'], [
                  ['Koalitionskonflikte', 'ab 5 (Rot-Grün, Ampel, Kenia: ab 6), ab 2027', 'Partner will die Koalition verlassen'],
                  ['Konflikte links', 'Rot-Grün-Rot ab 5, Rot-Rot ab 6, ab 2027', 'Bündnis zerbricht'],
                  ['Investitionsstreik', '6 bis 9, nur wenn wir regieren', 'Unternehmen verlieren Vertrauen'],
                  ['Investitionsstreik', 'ab 10 oder politisches Kapital ab −5', 'Unternehmen halten Investitionen zurück: Arbeitslosigkeit +0,8, Wachstum −1,5'],
                  ['Umsturzgefahr', 'ab 6 (oder ab Oktober 2028)', 'Brandmauer wackelt'],
                  ['Umsturzgefahr', 'ab 10, ab 2027', 'Umsturzpläne aufgedeckt, Zähler −5'],
                  ['Inflation', 'ab 7 %, nur wenn wir regieren', 'Inflationskrise']])) +
              frage('Was treibt den Investitionsstreik?', 'Vor allem höhere Steuern für Reiche (Vermögensteuer +2, weitere Erhöhungen +1 und mehr), Wirtschaftsdemokratie und Vergesellschaftung (+6 bis +7). Kürzungen und Steuersenkungen senken ihn.') +
              frage('Kostet ein Koalitionsbruch Stimmen?', 'Nur, wenn er wie Taktik wirkt. Ab Koalitionskonflikten von 3 gilt der Streit als öffentlich sichtbar, dann bleibt die Strafe aus (So 2024).') +
              frage('Wie ändern sich Verhältnisse zu Parteien?', 'Nur durch Karten und Ereignisse, auf einer Skala von 0 (feindselig) bis 100 (sehr freundlich). Sie kehren nicht von allein zurück. Gespräche bringen meist 3 bis 8 Punkte mal (1 − Unmut).');
      }, code: 'view-if der Ereignisse vote_of_no_confidence, linke_vote_of_no_confidence, lk_spd_koalitionsbruch, businesses_lose_confidence, capital_strike, brandmauer_wackelt, umsturzplaene, high_inflation'});

  HILFE.add({id: 'ressourcen', titel: 'Ressourcen und Haushalt',
      kern: 'Es gibt drei Töpfe: Geld der Partei, Einfluss in der Regierung und Geld im Bundeshaushalt.',
      bild: function(Q) {
          return zahlen([['Parteiressourcen', num(Q.resources || 0, 0)], ['politisches Kapital', num(Q.budget || 0, 0)], ['Haushaltsspielraum', num(Q.hh_spielraum || 0, 0) + ' Mrd. €']]);
      },
      werte: function(Q) { return [['Parteiressourcen', num(Q.resources || 0, 0), 'resources'], ['Ertrag Parteifinanzen', num(Q.dues || 0, 0), 'dues'], ['Politisches Kapital', num(Q.budget || 0, 0), 'budget'], ['Haushaltsspielraum', num(Q.hh_spielraum || 0, 0) + ' Mrd. €', 'hh_spielraum']]; },
      text: function() {
          return frage('Woher kommen Parteiressourcen?', 'Es gibt kein monatliches Einkommen. Die Karte „Parteifinanzen“ bringt so viel wie <code>dues</code>, höchstens alle sechs Monate. Höhere Beiträge heben <code>dues</code>, kosten aber Stimmen; niedrigere senken den Unmut. Manche Berater*innen bringen denselben Betrag.') +
              frage('Woher kommt politisches Kapital?', 'Nur aus Karten und Ereignissen: Kürzungen, Zugeständnisse, das Sondervermögen (+1 oder +2). Große Vorhaben kosten es. Es wächst nicht von allein nach.',
                  '<b>Achtung, Altlast:</b> <code>budget</code> war früher der Staatshaushalt und wirkt noch so. Bei 0 oder weniger steigt die Inflation jeden Monat, ab −5 kommt der Investitionsstreik. Zum politischen Kapital passt das inhaltlich nicht mehr.') +
              frage('Wie funktioniert der Bundeshaushalt?', 'Grundlage sind die realen Sollwerte 2024 bis 2026, ab 2027 bleibt es bei 2026. Kürzungen und höhere Steuern erhöhen den Spielraum, neue Ausgaben verbrauchen ihn. Beispiele: Vermögensteuer +15, Mehrwertsteuer +17, Spitzensteuersatz +6, weniger Subventionen +8 Mrd. €.',
                  'Der Spielraum selbst wirkt auf nichts: weder auf Wachstum noch auf Inflation oder Umfragen. Erst die Karten, die ihn verteilen, haben Folgen.') +
              frage('Woher kommen die Kosten auf den Karten?', 'Das Spiel liest <code>resources -= n</code> und <code>budget -= n</code> aus allen Wegen durch die Karte und zeigt den höchsten Wert. Kosten, die in JavaScript-Blöcken stehen, erkennt es nicht.');
      }, code: 'party_affairs/fundraising, government_affairs/bundeshaushalt und fiscal_policy, spiel/haushalt.js (HH_REAL), cardCost in spiel/karten.js'});

  HILFE.add({id: 'wirtschaft', titel: 'Wirtschaft',
      kern: 'Programme wirken langsam, aber lange. Nach einem Jahr sind knapp zwei Drittel angekommen.',
      bild: function(Q) {
          return '<div class="hilfe_linie"></div>';
      },
      nachher: function(Q, el) {
          var r = (Q.economic_records || []), p = function(k) { return r.map(function(x) { return [new Date(x.date).getTime(), x[k]]; }); };
          if (r.length > 1) window.VIZ.line(el.querySelector('.hilfe_linie'), {time: true, height: 220, label: 'Wirtschaft im Spiel', xFormat: function(x) { return window.SPIEL.econDate(x); }, title: function(x) { return window.SPIEL.econDate(x); },
              value: function(v) { return pct(v); }, series: [{key: 'a', name: 'Arbeitslosigkeit', color: 'var(--viz-s1)', points: p('unemployment')}, {key: 'i', name: 'Inflation', color: 'var(--viz-s2)', points: p('inflation')}, {key: 'w', name: 'Wachstum', color: 'var(--viz-s3)', points: p('growth')}]});
      },
      werte: function(Q) { return [['Arbeitslosigkeit', pct(Q.unemployed), 'unemployed'], ['Inflation', pct(Q.inflation), 'inflation'], ['Wachstum', pct(Q.economic_growth), 'economic_growth'],
          ['Noch ausstehender Impuls', 'Arbeitslosigkeit ' + plus(Q.impuls_alq || 0) + ', Inflation ' + plus(Q.impuls_infl || 0) + ', Wachstum ' + plus(Q.impuls_bip || 0), 'impuls_*'],
          ['Investitionsprogramm, Stufe', num(Q.works_program || 0, 0), 'works_program'], ['Forschungsbonus', num(Q.science_bonus || 0), 'science_bonus']]; },
      text: function() {
          return frage('Was gilt bis November 2026?', 'Die Weltlage ist vorgegeben: Arbeitslosigkeit, Inflation und Wachstum bewegen sich jeden Monat so viel wie in Wirklichkeit (Bundesagentur für Arbeit, Destatis). Was wir durch Karten verändern, kommt dazu und bleibt. Für die Umfragen gibt es keine solche Vorgabe.') +
              frage('Wie wirken Programme?', 'Nicht sofort. Karten legen einen Impuls an (<code>impuls_alq</code>, <code>impuls_infl</code>, <code>impuls_bip</code>), davon wirken jeden Monat 8 % des Rests. Nach einem Jahr sind rund 63 % angekommen, nach anderthalb Jahren rund 78 %.') +
              frage('Wohin bewegt sich das Wachstum ab Dezember 2026?', 'Jeden Monat schließt es 4 % der Lücke zum Trend:', tabelle(['Baustein', 'Prozentpunkte'], [
                  ['Grundtrend', '2027: 1,1; 2028: 0,4; sonst 0,6'], ['Investitionsprogramm', '+0,4 je Stufe, höchstens drei'], ['Forschungsbonus', '+0,25 je Punkt, höchstens sechs'],
                  ['Schwerpunkte in der Haushaltswoche', '+0,1 je Punkt, höchstens vier'], ['ohne Sondervermögen', '−0,5'], ['nur Verteidigung im Sondervermögen', '−0,2']]),
                  'Ab 3 % Wachstum bremst es sich selbst (−0,1 im Monat), ab 5 % stärker.') +
              frage('Wovon hängt die Arbeitslosigkeit ab?', 'Ab Dezember 2026 vom Wachstum, die Zeilen addieren sich:', tabelle(['Wachstum', 'Prozentpunkte im Monat'], [
                  ['unter 0,5 %', '+0,02 (bis 7 %)'], ['unter −0,5 %', '+0,06 (bis 10 %)'], ['unter −3 %', '+0,1 (bis 11 %)'], ['ab 0,5 %', '−0,02 (über 5,5 %)'], ['ab 1 %', '−0,02 (über 5,5 %)'],
                  ['ab 1,5 %', '−0,05 (ab 5 %)'], ['ab 3 %', '−0,05 (ab 4 %)'], ['ab 4,5 %', '−0,05 (ab 3 %)']]), '2027 kommen ohne Investitionsprogramm 0,3 Punkte im Jahr dazu.') +
              frage('Wovon hängt die Inflation ab?', liste('Impulse aus Karten', 'politisches Kapital: bei 0 oder weniger +0,1 im Monat (bis 2,5 %), ab −2 +0,15 (bis 4 %), ab −5 +0,25 (bis 8 %); hohe Arbeitslosigkeit dämpft das', 'Energiepreise: 3 % der Veränderung des Index, höchstens 0,3 im Monat, ab Dezember 2026'),
                  'Einen eigenen Weg zurück zu 2 % gibt es nicht.');
      }, code: 'post_event.scene.dry (REAL_ECON_M, Impulse, Konjunktur und Trend), Anzeige: spiel/wirtschaft.js'});

  HILFE.add({id: 'branchen', titel: 'Branchen',
      kern: 'Jede Branche schwankt anders um das Gesamtwachstum. Am empfindlichsten ist die Industrie.',
      bild: function(Q) {
          var N = ['Industrie', 'Energie, Bergbau', 'Bau', 'Handel, Verkehr', 'Information', 'Finanzen', 'Wohnungswesen', 'Unternehmensdienste', 'Öffentliche Dienste', 'Sonstige Dienste', 'Landwirtschaft'];
          return (Q.sector_growth || []).length ? balken(Q.sector_growth.map(function(g, i) { return {name: N[i], wert: g, text: plus(g) + ' %', farbe: gruenrot(g)}; })) : '';
      },
      werte: function(Q) { return Q.sector_growth && Q.sector_growth.length ? [['Industrie', pct(Q.sector_growth[0]), 'sector_growth[0]'], ['Bau', pct(Q.sector_growth[2]), 'sector_growth[2]'], ['Gesamtwirtschaft', pct(Q.economic_growth), 'economic_growth']] : []; },
      text: function() {
          return frage('Wie entsteht das Wachstum einer Branche?', '<p><code>Ziel = Gesamtwachstum + eigener Trend + (Empfindlichkeit − 1) × (Gesamtwachstum − 1) + Politik + Schock</code></p>',
                  'Jeden Monat bewegt sich die Branche um 20 % auf dieses Ziel zu. Danach verschiebt das Spiel alle Branchen gleich weit, bis ihr gewichtetes Mittel genau dem Gesamtwachstum entspricht.') +
              frage('Welche Politik wirkt wo?', tabelle(['Politik oder Ereignis', 'Prozentpunkte'], [
                  ['Zölle', 'Industrie −0,6 je Stufe, höchstens drei'], ['Sondervermögen Infrastruktur', 'Bau +1,0, Industrie +0,3'], ['Rüstungsaufträge', 'Industrie +0,4'], ['Investitionsprogramm', 'Bau +0,6, Industrie +0,2 je Stufe'],
                  ['Bau-Offensive', 'Bau +0,6 je Stufe, Wohnen +0,2'], ['Ausbau des Sozialstaats', 'öffentlicher Dienst +0,25 je Stufe'], ['Forschungsbonus', 'IT +0,2 je Punkt, Dienste +0,05'],
                  ['Energiepreis', 'Industrie −0,03 je Indexpunkt über 100, ab 5 Punkten Abstand'], ['Inflation über 4 %', 'Handel −0,5']]),
                  'Krisen wirken als Schock, zum Beispiel die Industriekrise mit −2,5 oder die Bankenkrise mit −4 bei den Finanzen. Schocks klingen mit 8 % im Monat ab.') +
              frage('Wirken Branchen zurück?', 'Auf Wachstum und Arbeitslosigkeit nicht. Die Industrie beeinflusst Emissionen, Gewerkschaften und Wirtschaftsverbände. Schrumpft sie, steigen die wirtschaftlichen Sorgen, und das stärkt vor allem die AfD.');
      }, code: 'post_event.scene.dry (SECTORS, TREND, BETA, ONE_TIME), Namen in spiel/wirtschaft.js (ECON_SECTORS)'});

  HILFE.add({id: 'migration', titel: 'Migration',
      kern: 'Entscheidend ist nicht nur, wie viele Menschen kommen, sondern auch, wie viel darüber gestritten wird.',
      bild: function(Q) {
          return balken([{name: 'Aufnahmelage', wert: (Q.mig_sal || 0) - (Q.mig_dev || 0), text: pct((Q.mig_sal || 0) - (Q.mig_dev || 0), 0)}, {name: 'Debatte und Ereignisse', wert: Q.mig_dev || 0, text: plus(Q.mig_dev || 0) + ' %', farbe: 'var(--viz-s2)'}, {name: '<b>Wichtiges Problem für</b>', wert: Q.mig_sal, text: '<b>' + pct(Q.mig_sal, 0) + '</b>', farbe: 'var(--viz-s3)'}]);
      },
      werte: function(Q) { return [['Wichtiges Problem für', pct(Q.mig_sal, 0), 'mig_sal'], ['Abweichung durch unser Spiel', plus(Q.mig_dev || 0), 'mig_dev'], ['Asylerstanträge im Jahr', num(Q.mig_asyl, 0) + ' Tsd.', 'mig_asyl']]; },
      text: function() {
          return frage('Wie wird die Bedeutung des Themas berechnet?', '<p><code>13 + 0,105 × Asylerstanträge (Tsd. im Jahr) − Arbeitslosigkeit über 7 % + Debatte</code></p>',
                  'Das gilt im ganzen Spiel. Die Zahl der Anträge folgt bis Herbst 2026 der Weltlage (BAMF) und pendelt sich dann bei 71 000 im Jahr ein. Die Debatte kommt aus Karten, Ereignissen und Vorstößen anderer Parteien und klingt um 8 % im Monat ab.') +
              frage('Was bewirkt sie?', 'Je wichtiger das Thema, desto stärker die AfD, desto schwächer Grüne und Linke. Lässt es nach, geht auch die Wirkung zurück. Den Unterschied kannst du unter „Die Ursachen“ mit dem Regler ausprobieren.') +
              frage('Hilft ein härterer Kurs?', 'Beim Thema selbst nicht: Wer ständig darüber redet, hält es oben. Der Dänische Kurs der SPD hebt es dauerhaft um etwa 2,5 Punkte.') +
              frage('Kann eine neue Fluchtbewegung kommen?', 'In 45 % der Spiele, zwischen 2027 und 2029. Das Jahr wird beim Spielstart ausgewürfelt (<code>mig_crisis_year</code>).');
      }, code: 'post_event.scene.dry (Abschnitt „Migration“), events/fluchtbewegung.scene.dry'});

  HILFE.add({id: 'klima', titel: 'Klima und Energie',
      kern: 'Mehr erneuerbarer Strom senkt Emissionen und auf Dauer auch die Preise.',
      bild: function(Q) {
          return balken([{name: 'Emissionen heute', wert: Q.cl_total, text: num(Q.cl_total, 0) + ' Mio. t', marke: 438}, {name: 'Prognose für 2030', wert: Q.cl_p2030, text: num(Q.cl_p2030, 0) + ' Mio. t', marke: 438, farbe: 'var(--viz-s2)'}], {min: 0, marke: 'Klimaziel 2030: 438 Mio. t'});
      },
      werte: function(Q) { return [['Emissionen', num(Q.cl_total, 0) + ' Mio. t', 'cl_total'], ['Prognose 2030', num(Q.cl_p2030, 0) + ' Mio. t (Ziel 438)', 'cl_p2030'], ['Lücke zum Ziel', num(Q.cl_gap2030, 0) + ' Mio. t', 'cl_gap2030'],
          ['Erneuerbare', pct(Q.cl_ee), 'cl_ee'], ['Energiepreis', num(Q.energy_price) + ' (2024 = 100)', 'energy_price']]; },
      text: function() {
          return frage('Wie entsteht der Strommix?', 'Wind, Solar und Biomasse ergeben sich aus der Leistung, den Betriebsstunden und dem Wetter des Jahres. Ab 45 % Wind- und Solarstrom geht ein Teil verloren, mit ausgebauten Netzen nur halb so viel. Den Rest liefern Braunkohle, Steinkohle und Gas, je nach Leistung, CO2-Preis und Gaspreis.') +
              frage('Wie sinken die übrigen Emissionen?', 'Jeder Sektor hat eine Minderung je Jahr. Maßnahmen und CO2-Preis verstärken sie:', tabelle(['Sektor', 'ab 2026, Mio. t im Jahr', 'Maßnahmen'], [
                  ['Industrie', '−4,5', 'Klimaschutzverträge −2,5 je Stufe, Wasserstoff −3 ab 2028'], ['Gebäude', '−3,5', 'Förderung und Wärmenetze −2,5 je Stufe, entschärftes Heizungsgesetz +1,5'],
                  ['Verkehr', '−3,0', 'Bahn −1,5 je Stufe, Social Leasing −1,5, Tempolimit einmalig −6,7, aufgeweichtes Verbrenner-Aus +1'], ['Landwirtschaft', '−0,6', 'keine']]),
                  'Schwächelt die Industrie, sinken ihre Emissionen ebenfalls. Kalte Winter erhöhen die der Gebäude.') +
              frage('Woher kommt die Prognose?', 'Das Spiel rechnet dasselbe Modell mit den beschlossenen Maßnahmen, normalem Wetter und erholter Industrie bis 2045 weiter. Auf Paris-Kurs sind wir, wenn das CO2-Budget von 4 800 Mio. t ab 2024 reicht.') +
              frage('Wie entsteht der Energiepreis?', '<p><code>30 % Industriestrom + 30 % Haushaltsstrom + 25 % Gas + 15 % Kraftstoffe</code></p>',
                  'Strom folgt dem Großhandel, der vom Gaspreis, dem CO2-Preis und dem fossilen Anteil abhängt. Mehr Erneuerbare machen ihn günstiger. Die Preise reagieren verzögert. Ein Gaspreisschock klingt mit 7 % im Monat ab, ein Ölpreisschock mit 4 %.') +
              frage('Was ist Zufall?', 'Das Wetter jedes Jahr, Dürre (30 %) oder Hochwasser (sonst 20 %) ab 2026 und ein Gaspreisschock ab Herbst 2027 (30 % je Jahr, höchstens einmal).') +
              frage('Worauf wirkt das alles?', liste('Energiepreis: Industrie, Inflation, Umfragen, Wirtschaftsverbände', 'Lücke über 30 Mio. t: Umfragen der Grünen, Zulauf für die Klimabewegung', 'Lücke über 15 Mio. t: Kritik des Expertenrats, über 35 ab 2027: Klage in Karlsruhe'));
      }, code: 'climate_data.scene.dry (CLIM.step, CLIM.project, CLIM.month), Karte government_affairs/klimapolitik, Anzeige: spiel/klima.js'});

  HILFE.add({id: 'stroemungen', titel: 'Strömungen und Unmut',
      kern: 'Je unzufriedener die Strömungen, desto weniger kommt von unseren Zugewinnen an.',
      bild: function(Q) {
          return balken(STROEMUNGEN.filter(function(s) { return Q[s[0] + '_strength'] > 0; }).map(function(s) { var d = Q[s[0] + '_dissent'] || 0; return {name: Q[s[1]], wert: d, text: num(d, 0), marke: 60, farbe: d >= 45 ? 'var(--viz-neg)' : d >= 25 ? 'var(--viz-s4)' : 'var(--viz-pos)'}; }), {min: 0, max: 100, marke: 'Unmut, ab dem eine Strömung wegbricht'});
      },
      werte: function(Q) {
          return [['Unmut der Partei', pct(100 * (Q.dissent || 0)), 'dissent']].concat(STROEMUNGEN.filter(function(s) { return s[0] != 'neorevisionist' || Q.neorevisionism > 0; }).map(function(s) {
              return [Q[s[1]], 'Stärke ' + num(Q[s[0] + '_strength'], 0) + ', Unmut ' + num(Q[s[0] + '_dissent'], 0), s[0] + '_strength, ' + s[0] + '_dissent'];
          }));
      },
      text: function(Q) {
          return frage('Wie wird der Unmut der Partei berechnet?', 'Als Mittel des Unmuts aller Strömungen, gewichtet mit ihrer Stärke. Die Stärken ergeben zusammen immer 100.') +
              frage('Was bewirkt er?', 'Er verkleinert fast jeden Zugewinn: in den Umfragen, bei Parteien und bei Interessengruppen. Bei 30 % Unmut kommen 70 % an. Mehr als 95 % sind nicht möglich. Dahinter steht: Eine zerstrittene Partei überzeugt weniger. Die Regel stammt aus dem Originalspiel.') +
              frage('Was verändert Stärke und Unmut?', liste('Entscheidungen auf Karten, meist 2 bis 10 Punkte', 'Interessengruppen, die stärker oder schwächer sind als üblich', 'Bündnisarbeit mit einer Gruppe, die der Strömung nahesteht'),
                  'Von allein sinkt Unmut nicht. Liegt eine Strömung über 30 oder die Partei ab 30 %, erscheint eine Karte zum Schlichten.') +
              frage('Was passiert bei hohem Unmut?', Q.player == 'linke' ? 'Ab 60 bricht eine Strömung weg: Linke, Mitte, Gewerkschaftsflügel oder Reformer*innen.' :
                  'Ab 60 tritt die Parteimitte oder der Seeheimer Kreis zurück oder die Gewerkschaften gehen auf Abstand. Bei der Parteilinken kommt ab 45 zuerst eine Warnung, die Abspaltung frühestens drei Monate danach und ab 60.');
      }, code: 'post_event.scene.dry (re-calculate dissent), party_affairs/party_disunity, events/*_resign, left_split, unions_declare_independence, Pendants lk_*'});

  HILFE.add({id: 'richtung', titel: 'Kurs und Richtungsstreit',
      kern: 'Ein Kurs ist umso billiger, je mehr Strömungen ihn mittragen.',
      bild: function(Q) {
          var R = window.dendryUI.game.RICHTUNG; if (!R) return '';
          return balken(Object.keys(R.KURSE.spd).map(function(k) { return {name: R.KURSE[R.partei(Q)][k].name, wert: Q['rr_' + k] || 0, text: num(Q['rr_' + k] || 0, 0) + ' %', marke: 50}; }), {min: 0, max: 100, marke: 'Rückhalt in der Partei, ab dem ein Kurs nichts kostet'});
      },
      werte: function(Q) {
          var R = window.dendryUI.game.RICHTUNG;
          if (!R) return [];
          return [['Kurs', Q.kurs_name || 'offen', 'ideology, kurs_time, kurs_fest']].concat(Object.keys(R.KURSE.spd).map(function(k) {
              return [R.KURSE[R.partei(Q)][k].name, 'Rückhalt ' + num(Q['rr_' + k], 0) + ' %, Kosten ' + num(Q['rc_' + k], 0), 'rr_' + k + ', rc_' + k];
          }), Object.keys(R.FRAGEN).map(function(k) { var f = R.FRAGEN[k]; return [f.name, Q['linie_' + f.id + '_name'] || 'offen', 'linie_' + f.id]; }));
      },
      text: function(Q) {
          return frage('Wie wird der Rückhalt berechnet?', 'Stärke jeder Strömung mal ihre Haltung: dafür 1, trägt mit 0,5, skeptisch 0,25, dagegen 0. Alle zusammen ergeben höchstens 100 %.') +
              frage('Was kostet eine Entscheidung?', tabelle(['Rückhalt', 'Parteiressourcen'], [['ab 50 %', '0'], ['ab 40 %', '1'], ['ab 30 %', '2'], ['ab 20 %', '3'], ['darunter', '4']]),
                  'Ein Kurswechsel kostet 1 mehr, 2 mehr nach dem Programmparteitag 2027. Beschlüsse, die zum Kurs passen, kosten 1 weniger, solche gegen den Kurs 1 mehr. Einen alten Beschluss umzuwerfen kostet 1 mehr. Beim Krisenprogramm zählt nur, ob es zum Kurs passt.') +
              frage('Was passiert in der Partei?', 'Wer sich durchsetzt, wird stärker (Kurs +8, Beschluss +4,8) und zufriedener (−8 bzw. −4,8 Unmut). Wer dagegen war, bekommt mindestens 7 bzw. 4,2 Unmut dazu, umso mehr, je weiter der Rückhalt unter 50 % lag. Ein Kurswechsel kostet alle weitere 5.') +
              frage('Wie wirkt der Kurs nach?', '18 Monate lang verschiebt er jeden Monat die Wählergruppen, je Gruppe höchstens 0,15 Punkte. Zugewinne zählen mal (1 − Unmut).') +
              frage('Was sind Widersprüche?', 'Wenn Beschluss und Regierungsalltag nicht zusammenpassen, wächst der Unmut der betroffenen Strömung um 0,5 im Monat, bis 40.') +
              frage('Was schalten Beschlüsse frei?', liste('Vergesellschaftung: Verstaatlichungen auf Karten auch ohne linke Mehrheit in der Partei', 'Machtfrage: erlaubt oder verbietet Koalitionen zwischen SPD und Linken nach der Bundestagswahl'));
      }, code: 'richtung_data.scene.dry (RICHTUNG), Karten party_affairs/ideology, richtungsstreit, peoples_party und Pendants lk_*, events/programmparteitag_2027'});

  HILFE.add({id: 'gruppen', titel: 'Interessengruppen',
      kern: 'Starke Verbände und Bewegungen stärken die Strömungen, die ihnen nahestehen.',
      bild: function(Q) {
          var G = window.dendryUI.game.GRP; if (!G) return '';
          return balken(G.groups.map(function(g) { return {name: g.short, wert: Q['g_' + g.id] || 0, text: num(Q['g_' + g.id], 0), marke: g.base, farbe: g.color}; }), {min: 0, max: 100, marke: 'normale Stärke'});
      },
      werte: function(Q) {
          var G = window.dendryUI.game.GRP;
          return G ? G.groups.map(function(g) { return [g.short, 'Stärke ' + num(Q['g_' + g.id], 0) + ' (' + plus(Q['gm_' + g.id] || 0) + '), Verhältnis ' + num(Q['gr_' + g.id], 0), 'g_' + g.id + ', gr_' + g.id]; }) : [];
      },
      text: function(Q) {
          var G = window.dendryUI.game.GRP;
          return frage('Wie entwickelt sich die Stärke?', 'Jede Gruppe hat eine normale Stärke. Wirtschaft, Ereignisse und Politik verschieben dieses Ziel. Der Schwung (<code>gm_…</code>) zieht die Stärke dorthin:',
                  '<p><code>Schwung = 0,7 × alter Schwung + 0,06 × (Ziel − Stärke) + Zufall bis ±0,6</code></p>',
                  'Bauernproteste, rechte Mobilisierung, Demokratie- und Klimabewegung rechnen anders: Ihre Stärke kommt aus der Zahl der Menschen auf der Straße (<code>demo_strength</code> usw., in Tausend), logarithmisch umgerechnet.') +
              (G ? frage('Welche Strömungen stärken sie?', tabelle(['Gruppe', 'normale Stärke', 'Grundverhältnis', 'Verhältnis zu den Strömungen', 'Treiber im letzten Monat'], G.groups.map(function(g) {
                  var halt = G.haltung(Q, g);
                  return [g.short, num(g.base, 0), num(G.grund(Q, g), 0), Object.keys(halt).map(function(f) {
                      var s = STROEMUNGEN.filter(function(x) { return x[0] == f; })[0];
                      return (s ? Q[s[1]] : f) + ' ' + num(halt[f].v, 0);
                  }).join(', '), (Q.grp_why && Q.grp_why[g.id]) || '–'];
              }))) : '') +
              frage('Wie wirken sie auf die Partei?', 'Nur, wenn sie stärker oder schwächer sind als normal. 20 Punkte darüber bringen einer Strömung mit Verhältnis 100 im Monat 0,05 Stärke, einer mit Verhältnis 0 nehmen sie ebenso viel. Ist unser Verhältnis zu dieser Gruppe schlechter als 30, wächst auch der Unmut der Strömungen, die ihr nahestehen, ab 65 sinkt er.') +
              frage('Wie entsteht das Verhältnis zu uns?', 'Es ist die Summe der Verhältnisse zu den Strömungen, gewichtet mit deren Anteil an der Partei; 50 ist neutral. Karten und Ereignisse verschieben alle Strömungen gemeinsam. Gewinnt eine Strömung an Gewicht, rückt die Partei langsam zu deren Verbündeten.') +
              frage('Wie wirken sie auf Wahlen?', 'Über das Verhältnis zu uns: Weicht es vom Wert beim Spielstart ab, gewinnen oder verlieren wir langsam in ihren Wählergruppen, höchstens 0,1 Punkte im Monat. Jeden Monat schließt sich die Lücke zum Grundverhältnis um 3 %.') +
              frage('Was bringt Bündnisarbeit?', tabelle(['Aktion', 'Verhältnis', 'Gegner der Gruppe', 'weitere Folgen'], [
                  ['Gespräche', '+12 × (1 − Unmut)', '−4', '+0,5 Punkte bei ihren Wähler*innen'], ['Schulterschluss (1 Ressource)', '+20 × (1 − Unmut)', '−10', '+1 Punkt, Verbündete +4, nahe Strömungen stärker'], ['Distanz', '−20', '+8', '−0,3 Punkte, bei den Gegnern +0,4']]),
                  'Unter 40 gelten zwei Gruppen als Gegner, ab 55 als verbündet. Untereinander ändert sich das nur durch Karten und Ereignisse.');
      }, code: 'groups_data.scene.dry (GRP.month, GRP.act, Tabelle groups), Karte party_affairs/buendnisarbeit, Anzeige: spiel/politik.js'});

  HILFE.add({id: 'entwicklung', titel: 'Werte selbst nachsehen',
      kern: 'Alles, was das Spiel weiß, steht in einer einzigen Liste von Werten.',
      werte: function(Q) { return [['Spielerpartei', Q.pp_name, 'player'], ['Werte im Spielstand', num(Object.keys(Q).length, 0), 'Q']]; },
      text: function() {
          return frage('Wo sehe ich alle Werte?', 'In der Konsole des Browsers (F12): <code>dendryUI.dendryEngine.state.qualities</code>. Die Namen hinter den Werten oben in jedem Thema sind die Namen dort.') +
              frage('Wie probiere ich etwas aus?', 'Einen Wert in der Konsole setzen, zum Beispiel <code>dendryUI.dendryEngine.state.qualities.unemployed = 9</code>, dann den nächsten Monat spielen.') +
              frage('Warum heißt die Linke im Code manchmal „spd“?', 'Der Name <code>spd</code> steht immer für die gespielte Partei, <code>linke</code> für die andere linke Partei. Im Linke-Spiel sind beide vertauscht.') +
              frage('Wie teste ich viele Spiele auf einmal?', '<code>node tools/sim.js . 20</code> spielt 20 zufällige Durchläufe, <code>node tools/playlog.js . spd 7 datei.md</code> schreibt ein ganzes Spiel als Text mit.') +
              frage('Warum haben manche Namen nichts mit ihrem Inhalt zu tun?', 'Sie stammen aus der Weimar-Vorlage. <code>budget</code> ist heute politisches Kapital, <code>spd_prussia</code> steht für SPD-geführte Länder, <code>coup_progress</code> für die Gefahr eines Umsturzes. Umbenennen würde alte Spielstände brechen.');
      }, code: 'AGENTS.md (Architektur), PORT_2026.md (Namen und Konventionen)'});

  // ---------- Fach ----------
  var esc = function(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); };
  HILFE.an = function() {
      var e = window.dendryUI && window.dendryUI.dendryEngine, Q = (e && e.state && e.state.qualities) || {};
      // debug_autoplay: Debug-Spielstände von vor dem Dez. 2026 haben Q.debug noch nicht
      return !!(Q.started && Q.classes && (Q.debug || Q.debug_autoplay));
  };
  // seite(id, titel) aus menue.js legt Überschrift und Rahmen an
  HILFE.baue = function(seite) {
      var Q = window.dendryUI.dendryEngine.state.qualities, s = seite('hilfe', 'So funktioniert das Spiel').seite, fach = document.getElementById('hilfe');
      if (!this.gemessen) {
          // Das Fach beginnt unter der Kopfleiste und reicht bis zum unteren Rand
          var miss = function() { document.body.style.setProperty('--kopf-hoehe', document.querySelector('header').getBoundingClientRect().bottom + 'px'); };
          miss(); window.addEventListener('resize', miss); this.gemessen = true;
      }
      var raum = document.createElement('div'), nav = document.createElement('nav'), text = document.createElement('article');
      raum.className = 'hilfe'; nav.className = 'hilfe_themen'; text.className = 'hilfe_text';
      nav.setAttribute('aria-label', 'Themen');
      var finde = function(id) { return themen.filter(function(t) { return t.id == id; })[0]; };
      var zeige = function(id) {
          var t = finde(id) || themen[0], werte = t.werte ? t.werte(Q) : [];
          offen = t.id;
          nav.querySelectorAll('button').forEach(function(b) {
              if (b.dataset.thema == t.id) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
          });
          text.innerHTML = '<h3>' + t.titel + '</h3><p class="hilfe_kern">' + (typeof t.kern == 'function' ? t.kern(Q) : t.kern) + '</p>' + (t.bild ? '<div class="hilfe_bild">' + t.bild(Q) + '</div>' : '') +
              '<div class="hilfe_fragen">' + (t.text ? t.text(Q) : '') + '<details class="hilfe_frage technik"><summary>Werte und Fundstellen im Code</summary><div>' +
              (werte.length ? '<dl class="hilfe_werte">' + werte.map(function(w) { return '<div><dt>' + esc(w[0]) + '</dt><dd>' + esc(w[1]) + '</dd><code>' + esc(w[2]) + '</code></div>'; }).join('') + '</dl>' : '') +
              '<p class="hilfe_code">' + t.code + '</p></div></details></div>';
          if (t.nachher) t.nachher(Q, text, zeige);
          fach.scrollTop = 0;
      };
      REIHE.forEach(function(r) {
          var h = document.createElement('h4');
          h.textContent = r[0];
          nav.appendChild(h);
          r[1].map(finde).filter(Boolean).forEach(function(t) {
              var b = document.createElement('button');
              b.type = 'button'; b.textContent = t.titel; b.dataset.thema = t.id;
              b.onclick = function() { zeige(t.id); };
              nav.appendChild(b);
          });
      });
      raum.appendChild(nav);
      raum.appendChild(text);
      s.classList.add('breit');
      s.appendChild(raum);
      // Diagramme brauchen die Breite des sichtbaren Fachs
      fach.style.display = 'block';
      zeige(offen || 'ueberblick');
  };
}());
