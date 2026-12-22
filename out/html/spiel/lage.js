// Lageleiste in der Kopfleiste
(function() {
  var SPIEL = window.SPIEL;
  var AKTUELL_MONTHS = SPIEL.AKTUELL_MONTHS, grpEsc = SPIEL.grpEsc, reducedMotion = SPIEL.reducedMotion, econNum = SPIEL.econNum; // gemeinsam.js

  // Termine der Landtagswahlen wie die Eventkarten in source/scenes/events (landtagswahlen_*, saarland_2027 usw.).
  var AKTUELL_LTW = [[2025, 3, 'Bürgerschaftswahl in Hamburg'], [2026, 3, 'Landtagswahlen in Baden-Württemberg und Rheinland-Pfalz'],
      [2026, 9, 'Wahlen in Berlin, Mecklenburg-Vorpommern und Sachsen-Anhalt'], [2027, 4, 'Landtagswahl im Saarland'],
      [2027, 5, 'Landtagswahlen in NRW, Schleswig-Holstein und Bremen'], [2027, 10, 'Landtagswahl in Niedersachsen'],
      [2028, 10, 'Landtagswahlen in Bayern und Hessen'], [2029, 9, 'Landtagswahlen in Brandenburg, Sachsen und Thüringen']];

  // ---------- Lageleiste (Dez. 2026, Rückmeldung aus dem ersten Testspiel: Datum und Ressourcen standen nur im Status-Ordner) ----------
  // Linker Teil der Kopfleiste (#lage in index.html, game.css „Lageleiste“): Datum, Zeitleiste vom Spielstart (Nov. 2024) bis zur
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
          // ganz links der Monat, daneben die Ressourcen; die Zeitleiste klappt beim Überfahren (oder Antippen) des Monats auf
          box.innerHTML =
              '<div class="lage_monat" tabindex="0" role="button" aria-haspopup="true" aria-expanded="false"' +
              ' onclick="if (event.target.closest(\'.lage_pop\')) return; this.classList.toggle(\'offen\'); this.setAttribute(\'aria-expanded\', this.classList.contains(\'offen\'));"' +
              ' onmouseleave="this.classList.remove(\'offen\'); this.setAttribute(\'aria-expanded\', \'false\');">' +
              '<span class="lage_datum"></span><svg class="lage_pfeil" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9.5l6 6 6-6"/></svg>' +
              '<div class="lage_pop"><div class="lage_zeit" role="img"><div class="zl_linie"><div class="zl_fill"></div></div>' + years +
              marks.map(function(k) {
                  return '<span class="zl_mark ' + k.k + '" style="left:' + lagePos(k.y, k.m) + '%" tabindex="0" data-tip="' + grpEsc(k.t) + '"></span>';
              }).join('') +
              '<span class="zl_jetzt"></span></div>' +
              '<p class="lage_pop_note"><span class="zl_legende btw"></span> Bundestagswahl <span class="zl_legende ltw"></span> Landtagswahl</p></div></div>' +
              '<span class="lage_wahl" tabindex="0"></span><div class="lage_res"></div>';
      }
      var wahl = box.querySelector('.lage_wahl'), wm = Q.next_election_month, wj = Q.next_election_year;
      var lang = wj ? AKTUELL_MONTHS[wm - 1] : '', kurz = lang.length > 4 ? lang.slice(0, 3) + '.' : lang; // Handy: Monat abgekürzt (game.css)
      wahl.innerHTML = wj ? 'Wahl: <span class="m_lang">' + lang + '</span><span class="m_kurz">' + kurz + '</span> ' + wj : '';
      wahl.setAttribute('data-tip', Q.election_scheduled ? 'Nächste Bundestagswahl, angesetzt' : 'Nächste Bundestagswahl: noch nicht terminiert, regulärer Termin');
      var now = lagePos(Q.year, Q.month || 1);
      var datum = box.querySelector('.lage_datum');
      if (datum.textContent != month) {
          datum.textContent = month;
          if (lageLast.month && !reducedMotion())
              datum.animate([{color: lageVar('--de-rot'), transform: 'scale(1.12)'}, {transform: 'none'}], {duration: 900, easing: 'ease-out'});
          lageLast.month = month;
      }
      box.querySelector('.zl_fill').style.width = now + '%';
      box.querySelector('.zl_jetzt').style.left = now + '%';
      box.querySelector('.lage_zeit').setAttribute('aria-label', 'Zeitleiste November 2024 bis Dezember 2030, heute ' + month);
      // Ressourcen: politisches Kapital und Haushaltsspielraum nur in der Regierung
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
