// Hilfe rund um das Wahlmodell (Dez. 2026): Warum steht wer wo, Ursachen (mit Reglern), AfD, andere Parteien, Vergleich mit der
// Wirklichkeit. Die Ursachen sind überall dieselben: alle FAKTOREN mit Stand (H.ursachen), nie eine eigene Auswahl oder Anzahl. Alle Zahlen kommen aus dem laufenden Spiel: Q.wm und game.WAHL (source/scenes/wahl_data.scene.dry); Aufbau eines
// Themas und Bausteine: hilfe.js. Aussehen: „Hilfe“ in game.css.
(function() {
  'use strict';
  var H = window.HILFE, num = H.num, plus = H.plus, pct = H.pct, frage = H.frage, liste = H.liste, tabelle = H.tabelle, balken = H.balken;
  var wahl = function() { return window.dendryUI.game.WAHL; };
  var bereit = function(Q) { return !!(wahl() && Q.wm && Q.wm.b); };
  var LEER = '<p class="hilfe_leg">Diese Grafik entsteht nach dem ersten gespielten Monat.</p>';
  var CODE = 'source/scenes/wahl_data.scene.dry (WAHL: FAKTOREN, ENT, LAGE, K, month), aufgerufen in post_event; Stand im Spiel: Q.wm; Prüfung: tools/realverlauf.js';
  var farben = function(Q) { return Object.assign({}, window.SPIEL.POLL_COLORS, {spd: Q.pp_color, linke: Q.op_color, union: 'var(--party-union)'}); };
  var namen = function(Q) { return window.SPIEL.pollNames(Q); };
  var parteien = function(Q) { return Q.parties.filter(function(p) { return (Q.wm.s[p] || 0) >= 0.5; }).sort(function(a, b) { return Q.wm.s[b] - Q.wm.s[a]; }); };
  var FEST = {eigen: 'Karten und Ereignisse'};
  var fname = function(f) { return FEST[f] || wahl().FAKTOREN[f].name.replace(/:.*/, ''); };
  // Die Ursachen: alles mit einem Stand. Ohne Stand sind Hürde und Entscheidungen der Parteien; sie heißen in der Hilfe nicht Ursache.
  var ursachen = H.ursachen = function() { var A = wahl(); return A ? A.TEILE.filter(function(f) { return !A.FAKTOREN[f].ohneStand; }) : []; };
  var anzahl = H.ursachenZahl = function() { var n = ursachen().length; return ['keine', 'eine', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn', 'elf', 'zwölf'][n] || String(n); };
  var gross = function(t) { return t.charAt(0).toUpperCase() + t.slice(1); };
  // Was in einer Grafik fehlt, weil es zu klein ist, wird darunter genannt
  var ohneWirkung = function(Q, gezeigt) {
      var f = Object.keys(Q.wm.b).filter(function(x) { return gezeigt.indexOf(x) < 0; });
      return f.length ? ' Bisher kaum Wirkung: ' + f.map(fname).join('; ') + '.' : '';
  };
  var MONAT = function(Q, zeit) { var n = Q.year * 12 + Q.month - 1 - (Q.time - zeit); return window.SPIEL.AKTUELL_MONTHS[n % 12] + ' ' + Math.floor(n / 12); };

  // Auswahl als Pillen; merkt sich die Wahl je Name
  var gewaehlt = {};
  var pillen = function(name, werte) {
      return '<div class="hp" data-name="' + name + '" role="group">' + werte.map(function(w) {
          return '<button type="button" data-wert="' + w[0] + '" aria-pressed="' + (gewaehlt[name] == w[0]) + '">' + w[1] + '</button>'; }).join('') + '</div>';
  };
  var binde = function(el, name, neu) {
      el.querySelectorAll('.hp[data-name="' + name + '"] button').forEach(function(b) { b.onclick = function() {
          gewaehlt[name] = b.dataset.wert;
          b.parentNode.querySelectorAll('button').forEach(function(x) { x.setAttribute('aria-pressed', x == b); });
          neu();
      }; });
  };

  // Vom Start bis heute: schwebende Balken, jede Ursache setzt da an, wo die vorige aufhört
  var treppe = function(Q, p) {
      var W = Q.wm, F = farben(Q), start = W.s0[p] || 0, heute = window.pollNow(Q)[p];
      var teile = Object.keys(W.b).map(function(f) { return [fname(f), W.b[f][p] || 0, f]; });
      // was seit dem letzten Monatswechsel gespielt wurde, zählt schon zu den Karten
      teile.forEach(function(t) { if (t[2] == 'eigen') t[1] += heute - (W.s[p] || 0); });
      teile = teile.filter(function(t) { return Math.abs(t[1]) >= 0.05; }).sort(function(a, b) { return b[1] - a[1]; });
      var lauf = start, hoch = start, tief = start;
      var zeilen = teile.map(function(t) { var a = lauf; lauf += t[1]; hoch = Math.max(hoch, lauf); tief = Math.min(tief, lauf); return [t[0], t[1], a, lauf]; });
      var von = Math.max(0, Math.floor(Math.min(tief, heute) - 2)), bis = Math.ceil(Math.max(hoch, heute) + 1), x = function(v) { return 100 * (v - von) / (bis - von); };
      var zeile = function(n, a, b, farbe, text, kl) {
          return '<div class="hb_z ' + (kl || '') + '"><span class="hb_n">' + n + '</span><span class="hb_b"><i class="hb_f" style="left:' + x(Math.min(a, b)) + '%;width:' + Math.max(0.4, x(Math.max(a, b)) - x(Math.min(a, b))) + '%;background:' + farbe + '"></i></span><span class="hb_w">' + text + '</span></div>';
      };
      return '<div class="hb treppe">' + zeile((W.seit <= 2 ? 'November 2024' : MONAT(Q, W.seit)), von, start, F[p], pct(start), 'summe') +
          zeilen.map(function(z) { return zeile(z[0], z[2], z[3], z[1] > 0 ? 'var(--viz-pos)' : 'var(--viz-neg)', plus(z[1])); }).join('') +
          zeile('heute', von, heute, F[p], pct(heute), 'summe') + '</div>' + '<p class="hilfe_leg">' + (von ? 'Die Skala beginnt bei ' + von + ' %.' : '') + ohneWirkung(Q, teile.map(function(t) { return t[2]; })) + '</p>';
  };

  // Alle Parteien: links die Ursachen, rechts die Parteien; Breite der Bänder = Punkte seit Spielbeginn
  var netz = function(Q) {
      var W = Q.wm, P = parteien(Q), N = namen(Q), F = farben(Q), T = Object.keys(W.b).map(function(f) {
          return [f, P.reduce(function(s, p) { return s + Math.abs(W.b[f][p] || 0); }, 0)]; }).filter(function(t) { return t[1] >= 0.8; }).sort(function(a, b) { return b[1] - a[1]; });
      if (!T.length) return LEER;
      var hoehe = Math.max(T.length, P.length) * 40, y = function(i, n) { return hoehe * (i + 0.5) / n; }, s = '';
      T.forEach(function(t, i) { P.forEach(function(p, j) {
          var v = W.b[t[0]][p] || 0;
          if (Math.abs(v) < 0.4) return;
          var a = y(i, T.length), b = y(j, P.length);
          s += '<path data-p="' + p + '" data-f="' + t[0] + '" d="M270 ' + a + ' C 400 ' + a + ', 430 ' + b + ', 560 ' + b + '" stroke="var(' + (v > 0 ? '--viz-pos' : '--viz-neg') + ')" stroke-width="' + Math.min(16, 1 + 2 * Math.abs(v)).toFixed(1) + '"><title>' + fname(t[0]) + ': ' + N[p] + ' ' + plus(v) + ' Punkte</title></path>';
      }); });
      return '<div class="hn"><svg viewBox="0 0 740 ' + hoehe + '" role="img" aria-label="Welche Ursache welcher Partei nützt oder schadet">' + s +
          T.map(function(t, i) { return '<text data-f="' + t[0] + '" x="258" y="' + (y(i, T.length) + 5) + '" text-anchor="end">' + fname(t[0]) + '</text>'; }).join('') +
          P.map(function(p, j) { var b = y(j, P.length); return '<g data-p="' + p + '"><rect x="566" y="' + (b - 9) + '" width="18" height="18" fill="' + F[p] + '"/><text x="594" y="' + (b + 5) + '">' + N[p] + ' ' + num(W.s[p], 0) + ' %</text></g>'; }).join('') +
          '</svg></div><p class="hilfe_leg"><i class="hl pos"></i>nützt <i class="hl neg"></i>schadet; je breiter, desto mehr Punkte seit Spielbeginn. Auf eine Partei oder Ursache zeigen hebt ihre Bänder hervor.' + ohneWirkung(Q, T.map(function(t) { return t[0]; })) + '</p>';
  };
  var netzBinden = function(el) {
      el.querySelectorAll('.hn text[data-f], .hn g[data-p]').forEach(function(n) {
          var k = n.dataset.f ? 'f' : 'p', w = n.dataset[k];
          n.onmouseenter = function() { el.querySelectorAll('.hn path').forEach(function(x) { x.classList.toggle('blass', x.dataset[k] != w); }); };
          n.onmouseleave = function() { el.querySelectorAll('.hn path').forEach(function(x) { x.classList.remove('blass'); }); };
      });
  };

  H.add({id: 'warum', titel: 'Warum steht wer wo?',
      kern: function() { return 'Jede Partei startet mit ihrem Umfragewert vom November 2024. Seitdem bewegen sie ' + anzahl() + ' Ursachen im Land, dazu die Entscheidungen der Parteien, unsere Karten und Ereignisse und die Fünf-Prozent-Hürde.'; },
      bild: function(Q) {
          if (!bereit(Q)) return LEER;
          var N = namen(Q);
          if (!gewaehlt.partei) gewaehlt.partei = 'alle';
          return pillen('partei', [['alle', 'Alle']].concat(parteien(Q).map(function(p) { return [p, N[p]]; }))) + '<div class="ziel"></div>';
      },
      nachher: function(Q, el) {
          if (!bereit(Q)) return;
          var ziel = el.querySelector('.ziel'), male = function() {
              ziel.innerHTML = gewaehlt.partei == 'alle' ? netz(Q) : treppe(Q, gewaehlt.partei);
              netzBinden(ziel);
          };
          binde(el, 'partei', male); male();
      },
      text: function() {
          return frage('Sind das echte Umfragen?', 'Nein. Echt ist nur der Startwert vom November 2024. Danach rechnet das Spiel vom ersten bis zum letzten Monat mit demselben Modell. Fällt eine Ursache weg, verschwindet auch ihre Wirkung.') +
              frage('Wie wird aus einer Ursache ein Umfragewert?', 'Jede Ursache macht Parteien anziehender oder abstoßender. Wähler*innen verteilen sich nach dieser Anziehungskraft. Gewinnt eine Partei, verlieren die anderen im Verhältnis ihrer Größe.',
                  'In der Wahlforschung heißt das multinomiales Logit-Modell: <code>Anteil = e^Nutzen ÷ Summe aller e^Nutzen</code>.') +
              frage('Was steckt in „Karten und Ereignisse“?', 'Alles, was direkt Stimmen in einer Wählergruppe bringt oder kostet: unsere Karten, ihre Nachwirkung und Eventkarten.') +
              frage('Ist Zufall dabei?', 'Kaum. Bis November 2026 gar nicht. Danach würfelt das Spiel nur, wann eine andere Partei etwas Neues tut.');
      }, werte: function(Q) { return bereit(Q) ? parteien(Q).map(function(p) { return [namen(Q)[p], pct(Q.wm.s[p]), 'wm.s.' + p]; }) : []; }, code: CODE});

  // ---------- Ursachen ----------
  // was die Ursache senkt oder hebt (Hebel im Spiel)
  var HEBEL = {
      regierung: ['Koalitionsstreit klein halten', 'Versprechen einhalten: keine Kürzungen, die niemand angekündigt hat', 'spürbare Erfolge: Investitionen, Wohnungsbau, Sozialstaat, Stromsteuer', 'als Juniorpartner ein eigenes Profil zeigen'],
      wirtschaft: ['Investitionsprogramm auflegen', 'Inflation und Energiepreise senken, zum Beispiel mit erneuerbarem Strom', 'die Industrie stützen'],
      migration: ['Integration in Arbeit und schnellere Anerkennung', 'das Thema nicht selbst hochziehen'],
      soziales: ['Mietenkampagne und Mietenstopp, Wohnungsbau', 'Entlastung bei Strom und Grundsicherung', 'Kürzungen verhindern, bei Rente und Bürgergeld hart bleiben'],
      vertrauen: ['Bündnis für Demokratie', 'Demokratiebildung im Lehrplan', 'hohe Arbeitslosigkeit und Inflation vermeiden'],
      normal: ['Brandmauer verteidigen, zu Demonstrationen aufrufen', 'die Demokratiebewegung stärken', 'der AfD entgegentreten, statt sie zu übergehen'],
      klima: ['Klimaziel 2030 schließen, damit die Grünen weniger Anlass haben'],
      frieden: ['bei der Wehrpflicht einen Mittelweg finden', 'Diplomatie für eine Waffenruhe']
  };
  var funken = function(Q, i, farbe) {
      var h = Q.wm.h; if (h.length < 2) return '';
      var w = h.map(function(z) { return z[i]; }), a = Math.min.apply(null, w), b = Math.max.apply(null, w); if (b - a < 6) { var m = (a + b) / 2; a = m - 3; b = m + 3; }
      return '<svg class="hu_f" viewBox="0 0 160 34" preserveAspectRatio="none" aria-hidden="true"><polyline fill="none" stroke="' + farbe + '" stroke-width="2.5" vector-effect="non-scaling-stroke" points="' +
          w.map(function(v, k) { return (160 * k / (w.length - 1)).toFixed(1) + ',' + (31 - 28 * (v - a) / (b - a)).toFixed(1); }).join(' ') + '"/></svg>';
  };
  // Bereich der Regler
  var BEREICH = {regierung: [40, 96], wirtschaft: [15, 100], migration: [5, 55], soziales: [20, 85], vertrauen: [30, 85], normal: [5, 85], klima: [10, 80], frieden: [0, 70]};
  H.add({id: 'ursachen', titel: 'Die Ursachen',
      kern: function() { return gross(anzahl()) + ' Ursachen im Land bewegen die Umfragen. Aufklappen zeigt, woraus sie bestehen und was wir tun können. Mit den Reglern kannst du ausprobieren: Was wäre, wenn? Dein Spiel ändert sich dadurch nicht.'; },
      bild: function(Q) {
          if (!bereit(Q)) return LEER;
          var A = wahl(), W = Q.wm, N = namen(Q);
          return '<div class="hw"><div class="hu">' + ursachen().map(function(f, i) {
              var F = A.FAKTOREN[f], x = W.x[f], farbe = 'var(' + F.farbe + ')', v = Math.round(x), r = BEREICH[f] || [v - 30, v + 30];
              var teile = (f == 'regierung' ? W.zufw : f == 'normal' ? W.normw : W.w[f]) || [];
              var wirkung = Q.parties.map(function(p) { return [p, W.b[f][p] || 0]; }).filter(function(x) { return Math.abs(x[1]) >= 0.1; }).sort(function(a, b) { return b[1] - a[1]; });
              return '<div class="hu_z"><button type="button" class="hu_k" aria-expanded="false" aria-controls="hu_' + f + '"><span>' + F.name + '</span>' + funken(Q, i + 1, farbe) + '<b></b><small></small></button>' +
                  '<input type="range" min="' + Math.min(r[0], v) + '" max="' + Math.max(r[1], v) + '" value="' + v + '" data-f="' + f + '" aria-label="' + F.name + '">' +
                  '<div class="hu_t" id="hu_' + f + '" hidden><h5>' + (f == 'regierung' ? 'Woraus sich die Zufriedenheit ergibt' : 'Woraus sie besteht') + '</h5>' +
                  balken(teile.filter(function(t) { return Math.abs(t[1]) >= 0.05; }).map(function(t) { return {name: t[0], wert: t[1], text: f == 'regierung' || f == 'normal' || teile.length > 1 ? plus(t[1], 0) : num(t[1], 0), farbe: farbe}; })) +
                  '<h5>Wem sie bisher nützt und schadet</h5>' + (wirkung.length ? balken(wirkung.map(function(x) { return {name: N[x[0]], wert: x[1], text: plus(x[1]), farbe: x[1] > 0 ? 'var(--viz-pos)' : 'var(--viz-neg)'}; })) : '<p>Noch hat sich wenig bewegt.</p>') +
                  '<h5>Was wir tun können</h5>' + liste.apply(null, HEBEL[f] || []) + '</div></div>';
          }).join('') + '</div><div class="hw_e"><h5>Umfragen auf Dauer</h5><div class="hw_b" aria-live="polite"></div><button type="button" class="hw_z">Zurück auf heute</button></div></div>' +
          '<h5>Was außerdem zählt</h5>' + liste('<b>Entscheidungen der Parteien:</b> siehe „Was die anderen Parteien tun“', '<b>Karten und Ereignisse:</b> bringen oder kosten direkt Stimmen in einzelnen Wählergruppen',
              '<b>Fünf-Prozent-Hürde:</b> Parteien ohne Fraktion werden weniger wahrgenommen');
      },
      nachher: function(Q, el) {
          if (!bereit(Q)) return;
          var A = wahl(), W = Q.wm, N = namen(Q), F = farben(Q), jetzt = A.anteile(Q), P = parteien(Q), regler = [].slice.call(el.querySelectorAll('.hu input'));
          var start = regler.map(function(r) { return r.value; }), zurueck = el.querySelector('.hw_z');
          var male = function() {
              var X = {};
              regler.forEach(function(r, i) {
                  var f = r.dataset.f, z = r.parentNode, einheit = A.FAKTOREN[f].einheit == '%' ? ' %' : '', d = W.x[f] - W.x0[f], anders = r.value != start[i];
                  if (anders) X[f] = +r.value;
                  z.classList.toggle('anders', anders);
                  z.querySelector('.hu_k b').textContent = r.value + einheit;
                  z.querySelector('.hu_k small').textContent = anders ? 'heute ' + start[i] + einheit : Math.abs(d) < 0.5 ? 'wie zu Beginn' : plus(d, 0) + ' seit Beginn';
              });
              var neu = A.probe(Q, X);
              el.querySelector('.hw_b').innerHTML = balken(P.map(function(p) {
                  var d = neu[p] - jetzt[p];
                  return {name: N[p], wert: neu[p], marke: jetzt[p], farbe: F[p], text: num(neu[p]) + ' <small>' + (Math.abs(d) < 0.05 ? '' : plus(d)) + '</small>'};
              }), {min: 0, max: 40, marke: 'heute'});
              zurueck.disabled = !Object.keys(X).length;
          };
          regler.forEach(function(r) { r.oninput = male; });
          zurueck.onclick = function() { regler.forEach(function(r, i) { r.value = start[i]; }); male(); };
          el.querySelectorAll('.hu_k').forEach(function(b) { b.onclick = function() {
              var auf = b.getAttribute('aria-expanded') != 'true';
              b.setAttribute('aria-expanded', auf); b.parentNode.querySelector('.hu_t').hidden = !auf;
          }; });
          male();
      },
      text: function() {
          return frage('Warum bekommt mal die Union und mal die AfD den Protest?', 'Ist die Union in der Opposition, sammelt sie Unzufriedene ein. Regiert sie selbst, geht dieser Protest nach und nach zur AfD. Dieselbe Unzufriedenheit nützt der AfD dann deutlich mehr.') +
              frage('Wie genau sind die Regler?', 'Die Rechnung ist dieselbe wie im Spiel. Sie zeigt das Ergebnis, wenn die Ursache lange so bliebe, und jede für sich. Im Spiel hängen sie zusammen: Wirtschaftliche Sorgen machen auch unzufriedener mit der Regierung.') +
              frage('Wie schnell wirkt eine Veränderung?', 'Wähler*innen reagieren verzögert. Jeden Monat kommt rund ein Drittel dessen an, was noch fehlt. Zufriedenheit und Normalisierung bewegen sich langsamer, mit etwa 15 % im Monat. Wer in der Regierung enttäuscht, verliert schnell und gewinnt langsam zurück.') +
              frage('Woher kommen die Stärken?', 'Die Richtung jeder Ursache ist durch Studien und Nachwahlbefragungen belegt. Wie stark sie wirkt, ist geschätzt: so eingestellt, dass dieselben Entscheidungen wie in Wirklichkeit etwa zu denselben Umfragen führen. Eine Messung ist das nicht.');
      }, werte: function(Q) { return bereit(Q) ? ursachen().map(function(f) { return [fname(f), num(Q.wm.x[f]), 'wm.x.' + f]; }) : []; }, code: 'Regler: WAHL.probe; ' + CODE});

  // ---------- AfD ----------
  var quelle = function(url, text) { return '<a href="' + url + '" target="_blank" rel="noopener">' + text + '</a>'; };
  // Richtung der Besserung um zehn Punkte: nur beim Vertrauen nach oben
  var besser = function(f) { return f == 'vertrauen' ? 10 : -10; };
  H.add({id: 'afd', titel: 'Warum ist die AfD so stark?',
      kern: 'Es ist nicht eine Ursache, es sind mehrere, die sich gegenseitig verstärken. Fast alle lassen sich durch Politik verändern.',
      bild: function(Q) {
          if (!bereit(Q)) return LEER;
          var jetzt = wahl().anteile(Q).afd, z = ursachen().map(function(f) {
              var X = {}; X[f] = Q.wm.x[f] + besser(f);
              return {f: f, name: fname(f) + ' ' + plus(besser(f), 0), wert: jetzt - wahl().probe(Q, X).afd, farbe: 'var(--viz-pos)'};
          }).sort(function(a, b) { return b.wert - a.wert; }), klein = z.filter(function(x) { return x.wert < 0.1; });
          return '<h5>Woher ihre Punkte kommen</h5>' + treppe(Q, 'afd') + '<h5>Was zehn Punkte Besserung der AfD auf Dauer nähmen</h5>' +
              balken(z.filter(function(x) { return x.wert >= 0.1; }).map(function(x) { x.text = plus(-x.wert); return x; }), {min: 0}) +
              (klein.length ? '<p class="hilfe_leg">Ohne spürbare Wirkung auf die AfD: ' + klein.map(function(x) { return fname(x.f); }).join('; ') + '.</p>' : '');
      },
      text: function() {
          return frage('Liegt es nicht einfach an der Migration?', 'Sie ist für AfD-Wähler*innen das wichtigste Thema, erklärt den Zuwachs aber nicht allein. 2025 und 2026 gab es immer weniger Asylanträge, und trotzdem stieg die AfD weiter. 85 % der Befragten führten ihre Stärke im April 2025 eher auf Unzufriedenheit mit den anderen Parteien zurück, 12 % auf ihre Politik.') +
              frage('Was ist der wichtigste Antrieb?', 'Enttäuschung über die Regierung: Streit, gebrochene Versprechen wie bei Schuldenbremse und Stromsteuer, steigende Preise. Entscheidend ist auch, wer regiert: Solange die Union in der Opposition war, fing sie einen Teil des Protests auf. Seit sie regiert, bleibt vielen Enttäuschten rechts der Mitte nur noch die AfD. Im Dezember 2026 waren nur noch 11 % mit der Bundesregierung zufrieden, im Juni 2025 waren es 40 %.') +
              frage('Welche Rolle spielen Geldsorgen?', 'Eine große. Unter Menschen, denen es wirtschaftlich schlecht geht, wählten bei der Bundestagswahl 39 % die AfD. Es geht auch um Angst vor dem Abstieg und das Gefühl, benachteiligt zu werden.') +
              frage('Was heißt „Normalisierung“?', 'Wie selbstverständlich die AfD als Partei wie jede andere gilt. Gemeinsame Abstimmungen, übernommener Ton und der Platz als größte Oppositionspartei heben den Wert. Proteste, Gegenrede und eine klare Brandmauer senken ihn.') +
              frage('Hilft es, ihre Positionen zu übernehmen?', 'Im Spiel nicht: Es macht das Thema größer und die AfD normaler. Eine große Vergleichsstudie findet im Mittel keinen Nutzen. Das ist in der Forschung aber umstritten.') +
              frage('Kann sie unbegrenzt wachsen?', 'Nein. Je näher sie 35 % kommt, desto weniger bewirkt dieselbe Ursache. So viele Menschen können sich nach Umfragen überhaupt vorstellen, sie zu wählen.') +
              frage('Worauf stützt sich das?', liste(
                  quelle('https://de.statista.com/statistik/daten/studie/1399943/umfrage/umfrage-schuld-am-erstarken-der-afd', 'ZDF-Umfrage, April 2025: Gründe für die Stärke der AfD'),
                  quelle('https://de.statista.com/statistik/daten/studie/2953/umfrage/zufriedenheit-mit-der-arbeit-der-bundesregierung', 'ARD-DeutschlandTrend: Zufriedenheit mit der Bundesregierung'),
                  quelle('https://www.bpb.de/themen/parteien/parteien-in-deutschland/afd/273131/wahlergebnisse-und-waehlerschaft-der-afd/', 'bpb: Wählerschaft der AfD'),
                  quelle('https://www.boeckler.de/de/pressemitteilungen-2675-afd-krisen-aengste-benachteiligungsgefuehle-70614.htm', 'WSI, Hans-Böckler-Stiftung 2025: Krisen, Ängste, Benachteiligungsgefühle'),
                  quelle('https://www.cambridge.org/core/journals/political-science-research-and-methods/article/does-accommodation-work-mainstream-party-strategies-and-the-success-of-radical-right-parties/5C3476FCD26B188C7399ADD920D71770', 'Krause, Cohen und Abou-Chadi 2023: Hilft Annäherung?')));
      }, code: CODE});

  // ---------- Andere Parteien ----------
  H.add({id: 'parteien', titel: 'Was die anderen Parteien tun',
      kern: 'Auch die anderen Parteien treffen Entscheidungen, die ihnen nützen oder schaden. Manche passieren nur, wenn die Lage danach ist.',
      bild: function(Q) {
          if (!bereit(Q)) return LEER;
          var A = wahl(), W = Q.wm, N = namen(Q), F = farben(Q), S = function(p) { return A.slot(Q, p); }, letzte = '';
          var marken = function(d) { return Object.keys(d.u || {}).map(function(p) {
              var s = S(p), a = W.s[s] || 0, v = d.u[p] * a * (1 - a / 100); return Math.abs(v) < 0.1 ? '' : '<span class="' + (v > 0 ? 'pos' : 'neg') + '">' + N[s] + ' ' + plus(v) + '</span>'; }).join(''); };
          var kommt = W.ent.slice().sort(function(a, b) { return b[1] - a[1]; }).map(function(e) {
              var d = A.entscheidung(e[0]), m = MONAT(Q, e[1]), kopf = m == letzte ? '' : m; letzte = m;
              return d ? '<li style="--p:' + F[S(d.wer)] + '"><time>' + kopf + '</time><div><b>' + N[S(d.wer)] + '</b> ' + d.t + '<p>' + marken(d) + '</p></div></li>' : '';
          }).join('');
          var fehlt = W.seit > 2 ? [] : A.ENT.filter(function(d) { return W.weg.indexOf(d.id) >= 0 && !W.ent.some(function(e) { return e[0] == d.id; }) && !(d.ki && S(d.wer) == 'spd'); });
          return (fehlt.length ? '<h5>In diesem Spiel ausgeblieben</h5>' + liste.apply(null, fehlt.map(function(d) { return '<b>' + N[S(d.wer)] + '</b> ' + d.t; })) + '<h5>Passiert</h5>' : '') + '<ol class="hv">' + (kommt || '<li>Noch keine.</li>') + '</ol>';
      },
      text: function() {
          return frage('Sind diese Entscheidungen echt?', 'Bis November 2026 ja, sie sind dokumentiert. Ob sie im Spiel vorkommen, hängt von der Lage ab: Ohne eine Union im Kanzleramt gibt es keine Kehrtwende bei der Schuldenbremse. Danach ist alles erfunden.') +
              frage('Und ab Dezember 2026?', 'Jede Partei hat jeden Monat eine kleine Chance (6 %), etwas Neues zu tun. Zur Auswahl steht nur, was zur Lage passt: Die Union streitet, wenn die Regierung unbeliebt ist, die Grünen machen Druck, wenn das Klimaziel wackelt.') +
              frage('Was bedeuten die Zahlen?', 'Ungefähre Prozentpunkte im ersten Monat, gerechnet mit der heutigen Größe der Partei. Danach klingt die Wirkung ab, ein Teil kann bleiben.') +
              frage('Warum fehlt unsere eigene Partei?', 'Über sie entscheiden wir selbst, mit den Karten.');
      }, code: 'ENT und LAGE in ' + CODE});

  // ---------- Vergleich mit der Wirklichkeit ----------
  H.add({id: 'wirklichkeit', titel: 'Spiel und Wirklichkeit',
      kern: 'Wer dieselben Entscheidungen trifft wie in Wirklichkeit, landet etwa bei den echten Umfragen. Jede andere Entscheidung führt davon weg.',
      bild: function(Q) {
          if (!bereit(Q)) return LEER;
          var N = namen(Q);
          if (!gewaehlt.real) gewaehlt.real = 'afd';
          return pillen('real', parteien(Q).map(function(p) { return [p, N[p]]; })) + '<div class="hilfe_linie"></div>';
      },
      nachher: function(Q, el) {
          if (!bereit(Q)) return;
          var R = window.UMFRAGEN_REAL, A = wahl(), F = farben(Q), male = function() {
              var p = gewaehlt.real, echt = A.slot(Q, p);
              var spiel = (Q.party_support_records || []).map(function(r) { return [new Date(r.date).getTime(), r[p]]; });
              spiel.push([new Date(Q.year, Q.month - 1).getTime(), window.pollNow(Q)[p]]);
              var real = Object.keys(R.MONATE).map(function(k) { var t = k.split('-'); return [new Date(+t[0], t[1] - 1).getTime(), R.wert(+t[0], +t[1], echt)]; }).sort(function(a, b) { return a[0] - b[0]; });
              window.VIZ.line(el.querySelector('.hilfe_linie'), {time: true, height: 280, label: 'Spiel und echte Umfragen', yDomain: [0, Math.ceil(Math.max.apply(null, spiel.concat(real).map(function(x) { return x[1]; })) / 5 + 0.2) * 5],
                  xFormat: function(x) { return window.SPIEL.econDate(x); }, title: function(x) { return window.SPIEL.econDate(x); }, value: function(v) { return pct(v); },
                  series: [{key: 'spiel', name: 'Dein Spiel', color: F[p], points: spiel, bold: true}, {key: 'real', name: 'Echte Umfragen', color: 'var(--viz-ink)', points: real, dash: 'proj'}]});
          };
          binde(el, 'real', male); male();
      },
      text: function() {
          return frage('Benutzt das Spiel die echten Umfragen?', 'Nur für diesen Vergleich und für den Start im November 2024. Die Rechnung kennt sie nicht.') +
              frage('Wie gut trifft das Modell?', 'Spielt man die Entscheidungen der SPD nach, weichen die Parteien zwischen Dezember 2024 und November 2026 im Mittel um knapp einen Punkt ab, in einzelnen Monaten um bis zu drei. Im Linke-Spiel ist die Abweichung etwas größer.') +
              frage('Was ist trotzdem vorgegeben?', 'Die Weltlage bis November 2026: Arbeitslosigkeit, Inflation, Wachstum und Asylanträge bewegen sich wie in Wirklichkeit, unsere Politik kommt dazu. Auch die Termine der bekannten Entscheidungen anderer Parteien stehen fest.') +
              frage('Heißt das, das Modell kann die Zukunft vorhersagen?', 'Nein. Die Stärken der Ursachen sind an genau diesem Zeitraum eingestellt. Was danach kommt, ist eine plausible Geschichte, keine Prognose.');
      }, code: 'tools/realverlauf.js (spielt die echten Entscheidungen nach), out/html/umfragen_real.js (Vergleichswerte mit Quellen), ' + CODE});
}());
