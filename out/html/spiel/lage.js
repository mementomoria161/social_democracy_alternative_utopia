// Status „Aktuell“ und Lageleiste in der Kopfleiste
(function() {
  var SPIEL = window.SPIEL;
  var AKTUELL_MONTHS = SPIEL.AKTUELL_MONTHS, grpEsc = SPIEL.grpEsc, reducedMotion = SPIEL.reducedMotion, klassisch = SPIEL.klassisch, econNum = SPIEL.econNum; // gemeinsam.js
  var pollSonntag = SPIEL.pollSonntag; // umfragen.js

  // Status-Reiter „Aktuell“ (Nov. 2026, ersetzt das Lagebild über der Hand): nur die eine wichtigste Sache des Monats.
  // Reihenfolge: Bundestagswahlkampf (Umfragen mit Veränderung zu vor drei Monaten), Landtagswahl in diesem oder im
  // nächsten Monat (Bundesumfrage), Koalitionskrise, Unruhe einer Strömung, Haushalt im Minus, Wirtschaftskrise.
  // Termine der Landtagswahlen wie die Eventkarten in source/scenes/events (landtagswahlen_*, saarland_2027 usw.).
  var AKTUELL_LTW = [[2025, 3, 'Bürgerschaftswahl in Hamburg'], [2026, 3, 'Landtagswahlen in Baden-Württemberg und Rheinland-Pfalz'],
      [2026, 9, 'Wahlen in Berlin, Mecklenburg-Vorpommern und Sachsen-Anhalt'], [2027, 4, 'Landtagswahl im Saarland'],
      [2027, 5, 'Landtagswahlen in NRW, Schleswig-Holstein und Bremen'], [2027, 10, 'Landtagswahl in Niedersachsen'],
      [2028, 10, 'Landtagswahlen in Bayern und Hessen'], [2029, 9, 'Landtagswahlen in Brandenburg, Sachsen und Thüringen']];

  window.drawAktuell = function() {
      var box = document.getElementById('aktuell_view');
      var Q = dendryUI.dendryEngine.state.qualities;
      if (!box || !Q.parties) return;
      var de = function(x) { return (Math.round(x * 10) / 10).toFixed(1).replace('.', ',').replace('-', '−'); };
      var gov = !!Q.spd_in_government, title = '', text = '', polls = false;
      var now = Q.year * 12 + Q.month, mw = (Q.next_election_time || 0) - (Q.time || 0);
      var ltw = AKTUELL_LTW.filter(function(e) { var d = e[0] * 12 + e[1] - now; return d >= 0 && d <= 1; })[0];
      var FAC = [['left', 'f_left'], ['center', 'f_center'], ['labor', 'f_labor'], ['reformist', 'f_reformist']];
      if ((Q.neorevisionism || 0) >= 1) FAC.push(['neorevisionist', 'f_neorev']);
      var fac = FAC.map(function(f) { return [Q[f[1]] || 'Eine Strömung', Q[f[0] + '_dissent'] || 0]; }).sort(function(a, b) { return b[1] - a[1]; })[0];
      var cd = (Q.in_left_front || Q.in_popular_front) ? (Q.linke_coalition_dissent || 0) : (Q.coalition_dissent || 0);
      if (Q.bundestag_dissolved || (mw >= 0 && mw <= 6)) {
          title = mw <= 0 ? 'Bundestagswahl in diesem Monat' : 'Bundestagswahl im ' + AKTUELL_MONTHS[(Q.next_election_month || 1) - 1] + ' ' + Q.next_election_year;
          text = 'Wahlkampf: Der Stapel „Bundestagswahlkampf“ liegt bei den Stapeln.';
          polls = true;
      } else if (ltw) {
          title = ltw[2] + (ltw[0] * 12 + ltw[1] == now ? ' in diesem Monat' : ' im ' + AKTUELL_MONTHS[ltw[1] - 1]);
          text = 'Landtagswahlen gelten als Stimmungstest für den Bund. Bundesumfrage:';
          polls = true;
      } else if (gov && !Q.in_spd_majority && cd >= 4) {
          title = 'Koalitionskrise';
          text = cd >= 5 ? 'Die Konflikte sind kritisch, die Koalition kann zerbrechen.' : 'Die Konflikte sind sehr hoch; wird es kritisch, droht der Bruch.';
      } else if (fac && fac[1] >= 75) {
          title = 'Unruhe in der Partei';
          text = fac[0] + ': Unmut ' + Math.round(fac[1]) + ' von 100.';
      } else if (gov && (Q.budget || 0) < 0) {
          title = 'Kein politisches Kapital mehr';
          text = 'Ohne Rückhalt lassen sich kaum noch Vorhaben durchsetzen.';
      } else if ((Q.unemployed || 0) >= 8 || (Q.economic_growth || 0) < 0) {
          title = (Q.economic_growth || 0) < 0 ? 'Die Wirtschaft schrumpft' : 'Hohe Arbeitslosigkeit';
          text = 'Arbeitslosenquote ' + de(Q.unemployed || 0) + ' %, Wachstum ' + de(Q.economic_growth || 0) + ' %.';
      }
      // eigener Abschnitt (Pille) im Status; ist etwas los, bekommt die Pille einen roten Punkt (sidebarPills, data-hinweis)
      if (!title) { box.removeAttribute('data-hinweis'); box.innerHTML = '<p class="poll_note">In diesem Monat steht nichts Besonderes an.</p>'; return; }
      box.setAttribute('data-hinweis', '1');
      var html = '<div class="viz_card"><p class="aktuell_text"><b>' + title + '.</b> ' + text + '</p>';
      // Umfragen erst nach dem ersten Monatswechsel (vorher noch nicht normalisiert)
      if (polls && (Q.spd_normalized || 0) > 0) {
          var values = {};
          Q.parties.forEach(function(p) { values[p] = 100 * (Q[p + '_normalized'] || 0); });
          html += pollSonntag(values, Q, null);
      }
      box.innerHTML = html + '</div>';
  };

  // ---------- Lageleiste (Dez. 2026, Rückmeldung aus dem ersten Testspiel: Datum und Ressourcen standen nur im Status-Ordner) ----------
  // Zweite Zeile der Kopfleiste (#lage in index.html, game.css „Lageleiste“): Datum, Zeitleiste vom Spielstart (Nov. 2024) bis zur
  // Bilanz Ende 2030 (events/bilanz_2030) mit Bundes- und Landtagswahlen, dazu die Ressourcen. Die Marke „heute“ rückt beim Monatswechsel
  // per CSS-Übergang weiter; deshalb wird das Gerüst nur neu gebaut, wenn sich die Wahltermine ändern.
  // Symbole (Strichzeichnung im 24er-Raster): Münzstapel = Parteiressourcen, Häkchen im Kasten = politisches Kapital,
  // Euro-Zeichen wie der Ordner „Haushalt“ = Haushaltsspielraum. Die Kostenmarken auf den Handkarten (decorateContent) nutzen dieselben.
  var LAGE_ICON = {
      resources: '<svg class="lage_icon" viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="12" cy="6" rx="7" ry="2.6"/><path d="M5 6v4.5c0 1.4 3.1 2.6 7 2.6s7-1.2 7-2.6V6M5 10.5V15c0 1.4 3.1 2.6 7 2.6s7-1.2 7-2.6v-4.5M5 15v3.4C5 19.8 8.1 21 12 21s7-1.2 7-2.6V15"/></svg>',
      budget: '<svg class="lage_icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 12.5l3 3 5.5-6.5"/></svg>',
      hh: '<svg class="lage_icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M15 8.8A4.2 4.2 0 1 0 15 15.2M7.5 11h6M7.5 13.5h6"/></svg>'
  };
  var LAGE_NAME = {resources: 'Parteiressourcen', budget: 'Politisches Kapital', hh: 'Haushaltsspielraum'};
  var LAGE_FROM = 2024 * 12 + 10, LAGE_TO = 2030 * 12 + 11; // Monatsindex Jahr * 12 + (Monat - 1): November 2024 bis Dezember 2030
  var lagePos = function(y, m) { return Math.max(0, Math.min(100, (y * 12 + m - 1 - LAGE_FROM) / (LAGE_TO - LAGE_FROM) * 100)); };
  var lageLast = {};
  var lageVar = function(v) { return getComputedStyle(document.body).getPropertyValue(v).trim(); }; // Farbe für Animationen
  window.drawLage = function() {
      var box = document.getElementById('lage');
      if (!box) return;
      var Q = dendryUI.dendryEngine.state.qualities;
      if (!Q.year) { box.hidden = true; return; }
      box.hidden = false;
      var month = AKTUELL_MONTHS[(Q.month || 1) - 1] + ' ' + Q.year;
      // Wahltermine: vergangene Bundestagswahlen im Spiel, die nächste (angesetzt oder regulär), Landtagswahlen nach dem Wahlkalender
      var marks = [], seen = {};
      (Q.election_records || []).forEach(function(e) {
          var d = new Date(e.date), y = d.getFullYear(), m = d.getMonth() + 1;
          seen[y * 12 + m] = true;
          marks.push({y: y, m: m, k: 'btw', t: 'Bundestagswahl ' + AKTUELL_MONTHS[m - 1] + ' ' + y});
      });
      if (Q.next_election_year && !seen[Q.next_election_year * 12 + Q.next_election_month])
          marks.push({y: Q.next_election_year, m: Q.next_election_month, k: 'btw next',
                      t: (Q.election_scheduled ? 'Nächste Bundestagswahl: ' : 'Nächste Bundestagswahl, regulär: ') +
                         AKTUELL_MONTHS[Q.next_election_month - 1] + ' ' + Q.next_election_year});
      AKTUELL_LTW.forEach(function(l) { marks.push({y: l[0], m: l[1], k: 'ltw', t: l[2] + ', ' + AKTUELL_MONTHS[l[1] - 1] + ' ' + l[0]}); });
      var key = marks.map(function(k) { return k.y + '-' + k.m + k.k; }).join('|');
      if (box.getAttribute('data-key') != key) {
          box.setAttribute('data-key', key);
          var years = '';
          for (var y = 2025; y <= 2030; y++) years += '<span class="zl_jahr" style="left:' + lagePos(y, 1) + '%">' + y + '</span>';
          // links die Ressourcen, rechts daneben der Monat; die Zeitleiste klappt beim Überfahren (oder Antippen) des Monats auf
          box.innerHTML = '<div class="lage_res"></div>' +
              '<div class="lage_monat" tabindex="0" role="button" aria-haspopup="true" aria-expanded="false"' +
              ' onclick="this.classList.toggle(\'offen\'); this.setAttribute(\'aria-expanded\', this.classList.contains(\'offen\'));"' +
              ' onmouseleave="this.classList.remove(\'offen\'); this.setAttribute(\'aria-expanded\', \'false\');">' +
              '<span class="lage_datum"></span><svg class="lage_pfeil" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9.5l6 6 6-6"/></svg>' +
              '<div class="lage_pop"><div class="lage_pop_titel">Spielzeit November 2024 bis Dezember 2030</div>' +
              '<div class="lage_zeit" role="img"><div class="zl_linie"><div class="zl_fill"></div></div>' + years +
              marks.map(function(k) {
                  return '<span class="zl_mark ' + k.k + '" style="left:' + lagePos(k.y, k.m) + '%" tabindex="0" data-tip="' + grpEsc(k.t) + '"></span>';
              }).join('') +
              '<span class="zl_jetzt"></span></div>' +
              '<p class="lage_pop_note"><span class="zl_legende btw"></span> Bundestagswahl <span class="zl_legende ltw"></span> Landtagswahl. ' +
              'Jede Aktionskarte (Partei- oder Regierungsangelegenheiten) kostet einen Monat; Eventkarten kosten keinen, ' +
              'offene Eventkarten müssen vor dem Monatswechsel gespielt werden.</p></div></div>';
      }
      var now = lagePos(Q.year, Q.month || 1);
      var datum = box.querySelector('.lage_datum');
      if (datum.textContent != month) {
          datum.textContent = month;
          if (lageLast.month && !reducedMotion())
              datum.animate([{color: lageVar(klassisch() ? '--link-color' : '--de-rot'), transform: 'scale(1.12)'}, {transform: 'none'}], {duration: 900, easing: 'ease-out'});
          lageLast.month = month;
      }
      box.querySelector('.zl_fill').style.width = now + '%';
      box.querySelector('.zl_jetzt').style.left = now + '%';
      box.querySelector('.lage_zeit').setAttribute('aria-label', 'Zeitleiste November 2024 bis Dezember 2030, heute ' + month);
      // Ressourcen: politisches Kapital und Haushaltsspielraum nur in der Regierung (wie im Status-Ordner)
      var gov = !!Q.spd_in_government;
      var res = [{k: 'resources', v: Q.resources || 0, txt: String(Q.resources || 0),
                  tip: 'Geld, Personal und Ehrenamt der Partei. Viele Parteikarten kosten 1 bis 3; die Kosten stehen auf der Karte (Münzstapel) und unter jeder Option. ' +
                       'Nachschub bringen vor allem die Karte „Parteifinanzen“ (Mitgliedsbeiträge, Spenden) und manche Berater*innen.' +
                       ((Q.annual_income || 0) > 0 ? ' Jedes Jahr im Januar kommen ' + Q.annual_income + ' dazu.' : '')}];
      if (gov) {
          res.push({k: 'budget', v: Q.budget || 0, txt: String(Q.budget || 0),
                    tip: 'Rückhalt in Koalition und Fraktion, um Vorhaben durchzusetzen. Regierungskarten kosten meist 1 bis 2 (Häkchen auf der Karte); ' +
                         'Kürzungen und Zugeständnisse bringen Kapital zurück. Unter null lässt sich kaum noch etwas durchsetzen.'});
          res.push({k: 'hh', v: Q.hh_spielraum || 0, txt: econNum(Q.hh_spielraum || 0, (Q.hh_spielraum || 0) % 1 ? 1 : 0) + ' Mrd. €',
                    tip: 'Frei verteilbares Geld im Bundeshaushalt: Kürzungen und Steuererhöhungen schaffen Spielraum, neue Ausgaben verbrauchen ihn. Einzelheiten im Ordner „Haushalt“.'});
      }
      var rbox = box.querySelector('.lage_res');
      var rkey = res.map(function(r) { return r.k; }).join(',');
      if (rbox.getAttribute('data-key') != rkey) {
          rbox.setAttribute('data-key', rkey);
          rbox.innerHTML = res.map(function(r) {
              return '<span class="lage_r" data-r="' + r.k + '" tabindex="0" data-tip-title="' + LAGE_NAME[r.k] + '">' + LAGE_ICON[r.k] +
                     '<span class="lage_rn">' + LAGE_NAME[r.k] + '</span><b></b></span>';
          }).join('');
      }
      res.forEach(function(r) {
          var el = rbox.querySelector('[data-r="' + r.k + '"]'), b = el.querySelector('b');
          el.setAttribute('data-tip', '<p>' + grpEsc(r.tip) + '</p>');
          el.setAttribute('aria-label', LAGE_NAME[r.k] + ': ' + r.txt);
          el.classList.toggle('leer', r.k == 'hh' ? r.v < 0 : r.v <= 0); // rot: nichts mehr da (Haushalt erst im Minus)
          if (b.textContent == r.txt) return;
          var old = lageLast[r.k];
          b.textContent = r.txt;
          lageLast[r.k] = r.v;
          if (old !== undefined && old != r.v && !reducedMotion())
              el.animate([{backgroundColor: lageVar(r.v > old ? '--viz-pos' : '--viz-neg'), color: lageVar('--content-bg-color')}, {}], {duration: 1200, easing: 'ease-out'});
      });
  };

  Object.assign(SPIEL, {LAGE_ICON: LAGE_ICON, LAGE_NAME: LAGE_NAME});
}());
