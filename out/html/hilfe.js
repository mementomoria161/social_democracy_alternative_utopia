// Hilfe „So funktioniert das Spiel“ (Dez. 2026): Fach der Kopfleiste (#hilfe, Fragezeichen links neben Speichern/Laden), nur im
// Debug-Modus (Q.debug aus root.debug_start, body.debug aus decorateContent). Erklärt uns beim Entwickeln, wie Werte berechnet
// werden, was sie beeinflusst und wo das im Code steht; oben in jedem Thema die aktuellen Werte des laufenden Spiels.
// Das normale Spiel zeigt davon nichts, dort gibt es nur die kurzen Tooltips (glossar_daten.js).
//
// WICHTIG: Die Zahlen hier sind von Hand aus dem Code übernommen. Wer eine Formel ändert, ändert auch den Text hier.
//
// Neues Thema: HILFE.add({id, titel, werte(Q), text(Q), code})
//   werte  Liste [Name, Wert, Quality-Name] der aktuellen Werte (optional)
//   text   HTML; Abschnitte mit frage(…), Formeln mit <code>
//   code   Fundstellen im Code (Dateien, Funktionen)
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
  var frage = function(f) { return '<h4>' + f + '</h4>' + [].slice.call(arguments, 1).map(function(t) { return /^</.test(t) && !/^<(b|code)>/.test(t) ? t : '<p>' + t + '</p>'; }).join(''); };
  var liste = function() { return '<ul>' + [].slice.call(arguments).map(function(t) { return '<li>' + t + '</li>'; }).join('') + '</ul>'; };
  var tabelle = function(kopf, zeilen) {
      return '<div class="hilfe_tab"><table><thead><tr>' + kopf.map(function(k) { return '<th>' + k + '</th>'; }).join('') + '</tr></thead><tbody>' +
          zeilen.map(function(z) { return '<tr>' + z.map(function(x) { return '<td>' + x + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
  };
  var GRUPPEN = {workers: 'Arbeitnehmer*innen', new_middle: 'Akademische Mittelschicht', old_middle: 'Selbstständige & Mittelstand',
                 rural: 'Ländlicher Raum', unemployed: 'Arbeitslose & Grundsicherung', rentner: 'Rentner*innen'};
  var STROEMUNGEN = [['left', 'f_left'], ['center', 'f_center'], ['labor', 'f_labor'], ['reformist', 'f_reformist'], ['neorevisionist', 'f_neorev']];

  // ---------- Themen ----------
  HILFE.add({id: 'ueberblick', titel: 'Was beeinflusst was?',
      text: function() {
          return frage('Die wichtigsten Zusammenhänge', 'Jede Zeile wirkt einmal im Monat, sofern nichts anderes dabeisteht. Einzelheiten stehen in den Themen links.', tabelle(['Ursache', 'wirkt auf', 'wie'], [
              ['Entscheidung auf einer Karte', 'Wählergruppen, Unmut, Verhältnisse, Kosten', 'sofort; Zugewinne für uns mal (1 − Unmut der Partei)'],
              ['Unmut in den Strömungen', 'Zugewinne in den Umfragen', 'dämpft sie; ab 60 brechen Teile der Partei weg'],
              ['Stimmung in den sechs Wählergruppen', 'Sonntagsfrage, Bundestagswahl', 'gewichtet mit der Größe der Gruppe'],
              ['Arbeitslosigkeit, Inflation, Wachstum', 'Umfragen der Regierungsparteien', 'ab Dezember 2026'],
              ['Wachstum', 'Arbeitslosigkeit, Branchen', 'Arbeitslosigkeit erst ab Dezember 2026'],
              ['Politisches Kapital bei 0 oder weniger', 'Inflation, Investitionsstreik', 'die Inflation steigt, ab −5 kommt der Investitionsstreik'],
              ['Klimapolitik, Gas- und Ölpreis', 'Energiepreis', 'über Strommix, CO2-Preis und Netze'],
              ['Energiepreis', 'Industrie, Inflation, Umfragen von AfD und Regierung', 'als Index, 2024 = 100'],
              ['Lücke zum Klimaziel 2030', 'Umfragen der Grünen, Stärke der Klimabewegung', 'ab 30 Mio. t'],
              ['Industrie', 'Stärke von Gewerkschaften und Wirtschaftsverbänden, Emissionen, Arbeitnehmer*innen', 'schrumpft sie um mehr als 2 %, gewinnt die AfD'],
              ['Stärke der Interessengruppen', 'Stärke und Unmut unserer Strömungen', 'nur die Abweichung von der normalen Stärke'],
              ['Verhältnis zu den Interessengruppen', 'nahestehende Wählergruppen', 'nur die Abweichung vom Grundverhältnis'],
              ['Migration als Thema', 'Umfragen der AfD', 'über 22 % gewinnt sie, unter 18 % verliert sie'],
              ['Vertrauen in die Demokratie', 'Umfragen der AfD', 'unter 45 % gewinnt sie, über 60 % verliert sie'],
              ['Koalitionskonflikte', 'Bestand der Regierung', 'ab 5 zerbricht sie (Rot-Grün, Ampel und Kenia ab 6), frühestens 2027']
          ]));
      }, code: 'fast alles in source/scenes/post_event.scene.dry; Interessengruppen in groups_data, Klima in climate_data'});

  HILFE.add({id: 'monat', titel: 'Ablauf eines Monats',
      werte: function(Q) { return [['Monat seit Spielstart', num(Q.time, 0), 'time'], ['Aktionen in diesem Monat', num(Q.month_actions, 0), 'month_actions'], ['Karten auf der Hand, höchstens', num(Q.hand_size, 0), 'hand_size']]; },
      text: function() {
          return frage('Wann endet ein Monat?', 'Eine Partei- oder Regierungskarte zählt als Aktion (<code>month_actions += 1</code>). Danach endet der Monat. Eventkarten und Berater*innen kosten keinen Monat. Liegen noch Eventkarten offen, müssen sie zuerst gespielt werden.') +
              frage('Was passiert beim Monatswechsel, in dieser Reihenfolge?', '<ol>' + ['Datum weiter, im Januar die jährlichen Einnahmen (nur falls eingestellt)', 'alle Wartezeiten von Karten sinken um 1',
                  'Umfragen und Wirtschaftsdaten werden für die Verläufe gespeichert', 'Branchen', 'Interessengruppen', 'Klima und Energie', 'Inflation, Arbeitslosigkeit, Wachstum',
                  'Vertrauen in die Demokratie', 'bis November 2026: reale Umfragen und reale Wirtschaftsdaten', 'Migration', 'ab Dezember 2026: Umfragetrend',
                  'danach fällige Ereignisse'].map(function(x) { return '<li>' + x + '</li>'; }).join('') + '</ol>') +
              frage('Welche Karte wird gezogen?', 'Eine Karte liegt im Stapel, wenn ihre Bedingung (<code>view-if</code>) erfüllt und ihre Wartezeit abgelaufen ist, meist sechs Monate. Die Chance steigt mit <code>frequency</code> (Standard 100; Parteifinanzen 300, Frauenrechte 50).') +
              frage('Wie oft kann ich Berater*innen einsetzen?', 'Nach einer Beratungsaktion sind alle sechs Monate lang gesperrt (<code>advisor_action_timer</code>).') +
              frage('Was ändert der Schwierigkeitsgrad?', 'Nur die Startwerte und einige Regeln, keine Formeln:', tabelle(['', 'Leicht', 'Normal', 'Schwer', 'Historisch'], [
                  ['Parteiressourcen', '4', '2', '0', '2, dazu 2 im Jahr'], ['Ertrag der Karte Parteifinanzen', '3', '2', '1', '1'],
                  ['Politisches Kapital', '3', '2', '1', '1'], ['Handkarten', '4', '3', '3', '3'], ['Karten zurücklegen', 'ja', 'ja', 'nein', 'nein'], ['Speichern', 'ja', 'ja', 'ja', 'nein']]),
                  'Dazu kommen bei Schwer und Historisch mehr Unmut und schlechtere Verhältnisse. Die Linke startet mit einer Parteiressource weniger. Der Debug-Start nutzt Normal und spielt bis Januar 2025 zufällig.');
      }, code: 'post_event.scene.dry (Monatswechsel), main.scene.dry (Stapel), root.scene.dry (Schwierigkeit)'});

  HILFE.add({id: 'umfragen', titel: 'Sonntagsfrage',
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
              frage('Und bis November 2026?', 'Jeden Monat bewegt sich jede Partei zusätzlich um die reale Veränderung im Mittel aller Institute. Beispiel: Die Union verliert real einen Punkt, dann verliert sie ihn auch im Spiel, egal wo sie steht. Unsere Abweichung vom realen Verlauf bleibt so erhalten.',
                  'Ab Dezember 2026 gilt der Umfragetrend (eigenes Thema).');
      }, code: 'post_event.scene.dry (Normalisierung, GRAVITY), election_algorithm.scene.dry, window.pollNow in spiel/umfragen.js, Startwerte in root.start'});

  HILFE.add({id: 'trend', titel: 'Umfragetrend ab Dezember 2026',
      werte: function(Q) {
          var w = [];
          Object.keys(Q.poll_trend || {}).forEach(function(p) { if (p == 'spd' || p == 'union' || p == 'afd') w.push([{spd: Q.pp_name, union: 'Union', afd: 'AfD'}[p] + ', letzter Monat', plus(Q.poll_trend[p], 2) + ' Punkte', 'poll_trend.' + p]); });
          return w.concat([['Vertrauen in die Demokratie', pct(Q.pro_republic, 0), 'pro_republic'], ['Eigenes Profil', num(Q.profil), 'profil']]);
      },
      text: function(Q) {
          return frage('Wie funktioniert der Trend?', 'Mehrere Treiber verschieben jeden Monat Prozentpunkte zwischen den Parteien. Die Summe ist je Partei auf 0,5 Punkte im Monat begrenzt. Sie gilt in allen Wählergruppen gleich stark, die Struktur einer Partei bleibt also erhalten. Unter der Umfrageentwicklung stehen die vier stärksten Treiber des letzten Monats.') +
              frage('Welche Treiber gibt es?', tabelle(['Treiber', 'Bedingung', 'Punkte im Monat', 'von → zu'], [
                  ['Wirtschaftslage', 'Wert siehe unten', '0,04 × Wert', 'Regierung → Opposition, bei guter Lage umgekehrt'],
                  ['Kosten des Regierens', 'immer', '0,047', 'Regierung → Opposition'],
                  ['Juniorpartner', 'in der Regierung ohne Kanzleramt', '0,06 % des eigenen Anteils', 'Juniorpartner → Opposition'],
                  ['Geringes Vertrauen', 'unter 45 %', '0,01 je 5 Punkte, höchstens 0,06', 'demokratische Parteien → AfD'],
                  ['Hohes Vertrauen', 'über 60 %', '0,01 je 5 Punkte, höchstens 0,04', 'AfD → demokratische Parteien'],
                  ['Klimaziel 2030', 'Lücke über 30 Mio. t', 'bis 0,03', 'zu den Grünen; regieren sie mit, verlieren sie 0,01'],
                  ['Teure Energie', 'Index über 105', 'bis 0,04', 'Regierung → AfD'],
                  ['Günstige Energie', 'Index unter 95', '0,01', 'Opposition → Regierung'],
                  ['Migration', 'über 22 % oder unter 18 %', '0,006 je Punkt, höchstens 0,15 bzw. 0,03', 'zur AfD bzw. von der AfD weg'],
                  ['Rechte Mobilisierung', 'über 45 oder unter 25', 'bis 0,04 bzw. 0,03', 'zur AfD bzw. von der AfD weg'],
                  ['Sozialproteste', 'Sozialverbände über 70', 'bis 0,03', 'Regierung → linke Opposition'],
                  ['Bankenkrise', '60 Monate lang danach', '0,55 % des AfD-Anteils', 'alle → AfD'],
                  ['Langfristige Stärke', 'immer, nicht für uns', '0,4 % des Abstands', 'zurück zu Union 28, AfD 24, ' + (Q.player == 'linke' ? 'SPD 19' : 'Linke 7') + ', Grüne 12, FDP 7, BSW 3'],
                  ['Potenzial der AfD', 'ab 28 %', 'bremst Gewinne, bei 35 % ganz (nach einer Bankenkrise 38 %)', 'AfD → alle'],
                  ['Stimmungsumschwung', '6 % Chance im Monat, nicht für uns', '2 bis 3,5 Punkte, jeden Monat ein Viertel des Rests', 'eine zufällige Partei'],
                  ['Zufall', 'immer', 'klein, 60 % wirken im nächsten Monat nach', 'jede Partei']])) +
              frage('Wie wird die Wirtschaftslage bewertet?', '<p><code>(Arbeitslosigkeit − 6,5) + 0,5 × (Inflation − 2,5, mindestens 0) − 0,4 × (Wachstum − 1)</code></p>',
                  'Das Ergebnis liegt zwischen −3 und 4. Über 0 verliert die Regierung, unter 0 gewinnt sie. Über 2 ohne Investitionsprogramm wiegt der Unmut ein Viertel schwerer. Lob und Tadel zählen für die Kanzlerpartei mit Gewicht 2, für das Finanzministerium 1,5 (bei Investitionsprogramm oder Sondervermögen), sonst 0,6.') +
              frage('Wie schützen wir uns als Juniorpartner?', 'Mit eigenem Profil (<code>profil</code>). Ab 3 entfällt der Zusatzverlust ganz, darunter anteilig. Es wächst um 0,5 bis 2 durch Erfolge bei Sozialstaat, Arbeit und Investitionen und durch offen ausgetragenen Streit und sinkt jeden Monat um 4 %.') +
              frage('Was verändert das Vertrauen in die Demokratie?', 'Vor allem Karten und Ereignisse. Dazu jeden Monat: −0,5 bei Arbeitslosigkeit über 8 %, noch einmal −1 über 11 %, −1 bei Inflation ab 5 %. Demokratiebildung im Lehrplan hebt es bis 65 %.') +
              frage('Worauf stützt sich das?', 'Die Größenordnungen kommen aus der Wahlforschung: Kosten des Regierens (Nannestad und Paldam 1999), Juniorpartner (Klüver und Spoon 2020), Verantwortung in Koalitionen (Duch und Stevenson 2008; Duch und Falcó-Gimeno 2021), Finanzkrisen (Funke, Schularick und Trebesch 2016), Migration (Dennison und Geddes 2019; Krause, Cohen und Abou-Chadi 2023). Das AfD-Potenzial folgt Forsa (Juni 2026). Die genauen Faktoren sind Spielannahmen.');
      }, code: 'post_event.scene.dry, Abschnitt „Umfragetrend ab Dezember 2026“; Anzeige: pollWhy in spiel/umfragen.js'});

  HILFE.add({id: 'kampagnen', titel: 'Wahlkampf und Kampagnen',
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
      werte: function(Q) { return [['Arbeitslosigkeit', pct(Q.unemployed), 'unemployed'], ['Inflation', pct(Q.inflation), 'inflation'], ['Wachstum', pct(Q.economic_growth), 'economic_growth'],
          ['Noch ausstehender Impuls', 'Arbeitslosigkeit ' + plus(Q.impuls_alq || 0) + ', Inflation ' + plus(Q.impuls_infl || 0) + ', Wachstum ' + plus(Q.impuls_bip || 0), 'impuls_*'],
          ['Investitionsprogramm, Stufe', num(Q.works_program || 0, 0), 'works_program'], ['Forschungsbonus', num(Q.science_bonus || 0), 'science_bonus']]; },
      text: function() {
          return frage('Was gilt bis November 2026?', 'Arbeitslosigkeit, Inflation und Wachstum folgen den realen Monatswerten (Bundesagentur für Arbeit, Destatis). Es kommt immer die reale Veränderung dazu, unsere Abweichung bleibt.') +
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
      werte: function(Q) { return Q.sector_growth && Q.sector_growth.length ? [['Industrie', pct(Q.sector_growth[0]), 'sector_growth[0]'], ['Bau', pct(Q.sector_growth[2]), 'sector_growth[2]'], ['Gesamtwirtschaft', pct(Q.economic_growth), 'economic_growth']] : []; },
      text: function() {
          return frage('Wie entsteht das Wachstum einer Branche?', '<p><code>Ziel = Gesamtwachstum + eigener Trend + (Empfindlichkeit − 1) × (Gesamtwachstum − 1) + Politik + Schock</code></p>',
                  'Jeden Monat bewegt sich die Branche um 20 % auf dieses Ziel zu. Danach verschiebt das Spiel alle Branchen gleich weit, bis ihr gewichtetes Mittel genau dem Gesamtwachstum entspricht.') +
              frage('Welche Politik wirkt wo?', tabelle(['Politik oder Ereignis', 'Prozentpunkte'], [
                  ['Zölle', 'Industrie −0,6 je Stufe, höchstens drei'], ['Sondervermögen Infrastruktur', 'Bau +1,0, Industrie +0,3'], ['Rüstungsaufträge', 'Industrie +0,4'], ['Investitionsprogramm', 'Bau +0,6, Industrie +0,2 je Stufe'],
                  ['Bau-Offensive', 'Bau +0,6 je Stufe, Wohnen +0,2'], ['Ausbau des Sozialstaats', 'öffentlicher Dienst +0,25 je Stufe'], ['Forschungsbonus', 'IT +0,2 je Punkt, Dienste +0,05'],
                  ['Energiepreis', 'Industrie −0,03 je Indexpunkt über 100, ab 5 Punkten Abstand'], ['Inflation über 4 %', 'Handel −0,5']]),
                  'Krisen wirken als Schock, zum Beispiel die Industriekrise mit −2,5 oder die Bankenkrise mit −4 bei den Finanzen. Schocks klingen mit 8 % im Monat ab.') +
              frage('Wirken Branchen zurück?', 'Auf Wachstum und Arbeitslosigkeit nicht. Die Industrie beeinflusst Emissionen, Gewerkschaften und Wirtschaftsverbände. Ab Dezember 2026 wechseln bei mehr als 2 % Rückgang einige Arbeitnehmer*innen zur AfD und, wenn wir regieren, weg von uns; bei mehr als 2 % Wachstum umgekehrt.');
      }, code: 'post_event.scene.dry (SECTORS, TREND, BETA, ONE_TIME), Namen in spiel/wirtschaft.js (ECON_SECTORS)'});

  HILFE.add({id: 'migration', titel: 'Migration',
      werte: function(Q) { return [['Wichtiges Problem für', pct(Q.mig_sal, 0), 'mig_sal'], ['Abweichung durch unser Spiel', plus(Q.mig_dev || 0), 'mig_dev'], ['Asylerstanträge im Jahr', num(Q.mig_asyl, 0) + ' Tsd.', 'mig_asyl']]; },
      text: function() {
          return frage('Wie wird die Bedeutung des Themas berechnet?', 'Bis November 2026 folgt sie realen Umfragen (ARD-DeutschlandTrend). Danach:',
                  '<p><code>10 + 0,15 × Asylerstanträge (Tsd.) − Arbeitslosigkeit über 7 % + Abweichung</code></p>',
                  'Die Abweichung kommt aus Karten und Ereignissen und sinkt um 8 % im Monat. Die Anträge kehren langsam zu 71 000 im Jahr zurück.') +
              frage('Was bewirkt sie?', 'Nur eines: Über 22 % gewinnt die AfD, unter 18 % verliert sie, solange sie nicht regiert.') +
              frage('Hilft ein härterer Kurs?', 'Beim Thema selbst nicht. Der Dänische Kurs der SPD hält es dauerhaft um etwa 2,5 Punkte höher.') +
              frage('Kann eine neue Fluchtbewegung kommen?', 'In 45 % der Spiele, zwischen 2027 und 2029. Das Jahr wird beim Spielstart ausgewürfelt (<code>mig_crisis_year</code>).');
      }, code: 'post_event.scene.dry (Abschnitt „Migration“), events/fluchtbewegung.scene.dry'});

  HILFE.add({id: 'klima', titel: 'Klima und Energie',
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
      werte: function(Q) {
          return [['Unmut der Partei', pct(100 * (Q.dissent || 0)), 'dissent']].concat(STROEMUNGEN.filter(function(s) { return s[0] != 'neorevisionist' || Q.neorevisionism > 0; }).map(function(s) {
              return [Q[s[1]], 'Stärke ' + num(Q[s[0] + '_strength'], 0) + ', Unmut ' + num(Q[s[0] + '_dissent'], 0), s[0] + '_strength, ' + s[0] + '_dissent'];
          }));
      },
      text: function(Q) {
          return frage('Wie wird der Unmut der Partei berechnet?', 'Als Mittel des Unmuts aller Strömungen, gewichtet mit ihrer Stärke. Die Stärken ergeben zusammen immer 100.') +
              frage('Was bewirkt er?', 'Er verkleinert fast jeden Zugewinn: in den Umfragen, bei Parteien und bei Interessengruppen. Bei 30 % Unmut kommen 70 % an. Mehr als 95 % sind nicht möglich.') +
              frage('Was verändert Stärke und Unmut?', liste('Entscheidungen auf Karten, meist 2 bis 10 Punkte', 'Interessengruppen, die stärker oder schwächer sind als üblich', 'Bündnisarbeit mit einer Gruppe, die der Strömung nahesteht'),
                  'Von allein sinkt Unmut nicht. Liegt eine Strömung über 30 oder die Partei ab 30 %, erscheint eine Karte zum Schlichten.') +
              frage('Was passiert bei hohem Unmut?', Q.player == 'linke' ? 'Ab 60 bricht eine Strömung weg: Linke, Mitte, Gewerkschaftsflügel oder Reformer*innen.' :
                  'Ab 60 tritt die Parteimitte oder der Seeheimer Kreis zurück oder die Gewerkschaften gehen auf Abstand. Bei der Parteilinken kommt ab 45 zuerst eine Warnung, die Abspaltung frühestens drei Monate danach und ab 60.');
      }, code: 'post_event.scene.dry (re-calculate dissent), party_affairs/party_disunity, events/*_resign, left_split, unions_declare_independence, Pendants lk_*'});

  HILFE.add({id: 'richtung', titel: 'Kurs und Richtungsstreit',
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
      werte: function(Q) {
          var G = window.dendryUI.game.GRP;
          return G ? G.groups.map(function(g) { return [g.short, 'Stärke ' + num(Q['g_' + g.id], 0) + ' (' + plus(Q['gm_' + g.id] || 0) + '), Verhältnis ' + num(Q['gr_' + g.id], 0), 'g_' + g.id + ', gr_' + g.id]; }) : [];
      },
      text: function(Q) {
          var G = window.dendryUI.game.GRP;
          return frage('Wie entwickelt sich die Stärke?', 'Jede Gruppe hat eine normale Stärke. Wirtschaft, Ereignisse und Politik verschieben dieses Ziel. Der Schwung (<code>gm_…</code>) zieht die Stärke dorthin:',
                  '<p><code>Schwung = 0,7 × alter Schwung + 0,06 × (Ziel − Stärke) + Zufall bis ±0,6</code></p>',
                  'Bauernproteste, rechte Mobilisierung, Demokratie- und Klimabewegung rechnen anders: Ihre Stärke kommt aus der Zahl der Menschen auf der Straße (<code>demo_strength</code> usw., in Tausend), logarithmisch umgerechnet.') +
              (G ? frage('Welche Strömungen stärken sie?', tabelle(['Gruppe', 'normale Stärke', 'Grundverhältnis', 'Strömungen', 'Treiber im letzten Monat'], G.groups.map(function(g) {
                  var P = G.player(Q), infl = g.infl[P] || {};
                  return [g.short, num(g.base, 0), num(g.rel[P], 0), Object.keys(infl).map(function(f) {
                      var s = STROEMUNGEN.filter(function(x) { return x[0] == f; })[0];
                      return (s ? Q[s[1]] : f) + ' ' + plus(infl[f]);
                  }).join(', '), (Q.grp_why && Q.grp_why[g.id]) || '–'];
              }))) : '') +
              frage('Wie wirken sie auf die Partei?', 'Nur, wenn sie stärker oder schwächer sind als normal. 20 Punkte darüber bringen einer Strömung mit Einfluss 1 im Monat 0,05 Stärke. Ist unser Verhältnis zu dieser Gruppe schlechter als 30, wächst auch der Unmut der Strömung, ab 65 sinkt er.') +
              frage('Wie wirken sie auf Wahlen?', 'Über das Verhältnis zu uns: Weicht es vom Grundverhältnis ab, gewinnen oder verlieren wir langsam in ihren Wählergruppen, höchstens 0,1 Punkte im Monat. Jeden Monat schließt sich die Lücke um 3 %.') +
              frage('Was bringt Bündnisarbeit?', tabelle(['Aktion', 'Verhältnis', 'Gegner der Gruppe', 'weitere Folgen'], [
                  ['Gespräche', '+12 × (1 − Unmut)', '−4', '+0,5 Punkte bei ihren Wähler*innen'], ['Schulterschluss (1 Ressource)', '+20 × (1 − Unmut)', '−10', '+1 Punkt, Verbündete +4, nahe Strömungen stärker'], ['Distanz', '−20', '+8', '−0,3 Punkte, bei den Gegnern +0,4']]),
                  'Unter 40 gelten zwei Gruppen als Gegner, ab 55 als verbündet. Untereinander ändert sich das nur durch Karten und Ereignisse.');
      }, code: 'groups_data.scene.dry (GRP.month, GRP.act, Tabelle groups), Karte party_affairs/buendnisarbeit, Anzeige: spiel/politik.js'});

  HILFE.add({id: 'entwicklung', titel: 'Werte selbst nachsehen',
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
      var Q = window.dendryUI.dendryEngine.state.qualities, s = seite('hilfe', 'So funktioniert das Spiel').seite;
      if (!themen.some(function(t) { return t.id == offen; })) offen = themen[0].id;
      var raum = document.createElement('div'), nav = document.createElement('nav'), text = document.createElement('article');
      raum.className = 'hilfe';
      nav.className = 'hilfe_themen';
      nav.setAttribute('aria-label', 'Themen');
      text.className = 'hilfe_text';
      var zeige = function(t) {
          offen = t.id;
          nav.querySelectorAll('button').forEach(function(b) {
              if (b.dataset.thema == t.id) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
          });
          var werte = t.werte ? t.werte(Q) : [];
          text.innerHTML = '<h3>' + t.titel + '</h3>' +
              (werte.length ? '<dl class="hilfe_werte">' + werte.map(function(w) { return '<div><dt>' + esc(w[0]) + '</dt><dd>' + esc(w[1]) + '</dd><code>' + esc(w[2]) + '</code></div>'; }).join('') + '</dl>' : '') +
              t.text(Q) + '<p class="hilfe_code">Im Code: ' + t.code + '</p>';
      };
      themen.forEach(function(t) {
          var b = document.createElement('button');
          b.type = 'button';
          b.textContent = t.titel;
          b.dataset.thema = t.id;
          b.onclick = function() { zeige(t); document.getElementById('hilfe').scrollTop = 0; };
          nav.appendChild(b);
      });
      raum.appendChild(nav);
      raum.appendChild(text);
      s.classList.add('breit');
      s.appendChild(raum);
      zeige(themen.filter(function(t) { return t.id == offen; })[0]);
  };
}());
