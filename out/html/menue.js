// Einstellungen und Speichern/Laden (Dez. 2026): Inhalt der beiden Fächer der Kopfleiste (#options, #save in index.html),
// Stil in game.css „Einstellungen und Spielstände“. Ersetzt die Tabellen der Engine (dendrynexus ui/browser.js); das Format der
// Spielstände und ihre Schlüssel im localStorage sind unverändert, alte Stände bleiben lesbar.
// Entfallen: Musik (der Port hat keine) und der Knopf „Mods“.
(function() {
  'use strict';
  var ui;
  var MONATE = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];

  var el = function(tag, cls, text) {
      var e = document.createElement(tag);
      if (cls) e.className = cls;
      if (text !== undefined) e.textContent = text;
      return e;
  };
  var knopf = function(text, cls, fn) {
      var b = el('button', cls, text);
      b.type = 'button';
      b.onclick = fn;
      return b;
  };

  // Kurze Meldung am unteren Rand statt eines Browserdialogs
  var meldungTimer;
  var melde = function(text) {
      var m = document.getElementById('meldung');
      if (!m) {
          m = el('div');
          m.id = 'meldung';
          m.setAttribute('role', 'status');
          document.body.appendChild(m);
      }
      m.textContent = text;
      m.classList.add('da');
      clearTimeout(meldungTimer);
      meldungTimer = setTimeout(function() { m.classList.remove('da'); }, 2600);
  };

  // ---------- Fächer der Kopfleiste ----------
  // Es ist immer höchstens eines offen; null schließt alle. Offen heißt style.display = block (so setzt es auch die Engine).
  window.kopfFachOffen = function() {
      return ['options', 'save'].some(function(id) { return document.getElementById(id).style.display == 'block'; });
  };
  window.kopfFach = function(id) {
      var war = id && document.getElementById(id).style.display == 'block';
      ['options', 'save'].forEach(function(f) {
          var auf = f == id && !war;
          if (auf) (f == 'options' ? baueEinstellungen : baueSpielstaende)();
          document.getElementById(f).style.display = auf ? 'block' : 'none';
          var link = document.getElementById(f + '-link');
          if (link) { link.classList.toggle('offen', auf); link.setAttribute('aria-expanded', auf); }
      });
  };
  var oeffne = function(id) { if (document.getElementById(id).style.display != 'block') window.kopfFach(id); };
  window.showOptions = function() { oeffne('options'); };
  window.hideOptions = function() { window.kopfFach(null); };

  // Aufbau: Überschrift, darunter der Inhalt
  var seite = function(id, titel) {
      var fach = document.getElementById(id);
      fach.innerHTML = '';
      var s = el('div', 'fach_seite'), kopf = el('div', 'fach_kopf');
      kopf.appendChild(el('h3', '', titel));
      s.appendChild(kopf);
      fach.appendChild(s);
      fach.appendChild(knopf('Schließen', 'fach_zu', function() { window.kopfFach(null); }));
      return {kopf: kopf, seite: s};
  };

  // ---------- Einstellungen ----------
  // Ein Eintrag im localStorage für alle Einstellungen der Ansicht. Farbschema und Schriftgröße gingen früher beim Neuladen verloren.
  var ansicht = {design: 'magazin', farbe: 'hell', schrift: 1.1, bild: true, bewegung: true, fotos: false};
  var schluessel = function() { return ui.game.title + '_ansicht'; };
  var systemDunkel = window.matchMedia('(prefers-color-scheme: dark)');

  var ladeAnsicht = function() {
      var alt = null;
      try { alt = JSON.parse(localStorage[schluessel()] || 'null'); } catch (e) { /* unlesbar: Standard */ }
      if (alt) { Object.keys(ansicht).forEach(function(k) { if (typeof alt[k] == typeof ansicht[k]) ansicht[k] = alt[k]; }); }
      else { ansicht.fotos = !!ui.show_portraits; ansicht.bild = !ui.disable_bg; } // Einstellungen aus der alten Tabelle
  };
  var wendeAnsichtAn = function() {
      window.setzeDesign(ansicht.design); // index.html
      var k = document.body.classList;
      ui.dark_mode = ansicht.farbe == 'dunkel' || (ansicht.farbe == 'auto' && systemDunkel.matches);
      k.toggle('dark-mode', ui.dark_mode);
      k.toggle('ohne-bild', !ansicht.bild);
      k.toggle('ohne-bewegung', !ansicht.bewegung);
      ui.font_size = ansicht.schrift;
      // Klassisch, Größe „Normal“: wie früher nach game.css (auf dem Handy etwas kleiner)
      var nachCss = ansicht.design == 'klassisch' && ansicht.schrift == 1.1;
      document.getElementById('content').style.fontSize = nachCss ? '' : ansicht.schrift + 'em';
      document.getElementById('stats_sidebar').style.fontSize = nachCss ? '' : (ansicht.schrift - 0.1).toFixed(2) + 'em';
      ui.show_portraits = ansicht.fotos;
      ui.disable_bg = false; // sonst unterdrückt die Engine auch die Fotos im Text; das Hintergrundbild regelt body.ohne-bild
  };
  var setze = function(name, wert) {
      ansicht[name] = wert;
      try { localStorage[schluessel()] = JSON.stringify(ansicht); } catch (e) { melde('Der Browser erlaubt kein Speichern.'); }
      wendeAnsichtAn();
      if (name == 'design' || name == 'farbe') { // Diagramme lesen Schrift und Farben beim Zeichnen
          window.updateSidebar();
          window.decorateContent();
      }
  };

  var AN_AUS = [[true, 'An'], [false, 'Aus']];
  var EINSTELLUNGEN = [
      {name: 'design', titel: 'Design', wahl: [['magazin', 'Magazin'], ['klassisch', 'Klassisch']]},
      {name: 'farbe', titel: 'Farbschema', wahl: [['hell', 'Hell'], ['dunkel', 'Dunkel'], ['auto', 'Automatisch']]},
      {name: 'schrift', titel: 'Schriftgröße', wahl: [[1, 'Klein'], [1.1, 'Normal'], [1.25, 'Groß'], [1.4, 'Sehr groß']]},
      {name: 'bild', titel: 'Hintergrundbild', wahl: AN_AUS},
      {name: 'bewegung', titel: 'Animationen', wahl: AN_AUS},
      {name: 'fotos', titel: 'Fotos im Text', wahl: AN_AUS}
  ];
  var baueEinstellungen = function() {
      var s = seite('options', 'Einstellungen');
      EINSTELLUNGEN.forEach(function(e) {
          var zeile = el('fieldset', 'wahl');
          zeile.appendChild(el('legend', '', e.titel));
          var reihe = el('div', 'wahl_reihe');
          e.wahl.forEach(function(w) {
              var label = el('label'), input = el('input');
              input.type = 'radio';
              input.name = 'ansicht_' + e.name;
              input.checked = ansicht[e.name] === w[0];
              input.onchange = function() { setze(e.name, w[0]); };
              label.appendChild(input);
              label.appendChild(el('span', '', w[1]));
              reihe.appendChild(label);
          });
          zeile.appendChild(reihe);
          s.seite.appendChild(zeile);
      });
  };

  // ---------- Spielstände ----------
  // Eine Liste (Dez. 2026, vorher Kacheln mit festen Plätzen): „Neuer Spielstand“ belegt den nächsten freien von PLAETZE Plätzen,
  // der neueste steht oben. Darüber die beiden automatischen Stände a0/a1 (neu/davor), mit eigener Marke und ohne Überschreiben.
  // Was in der Zeile steht, kommt aus dem Spielstand selbst (Monat, Partei, Rolle, Umfrage), nicht mehr aus der Szenen-ID.
  var PLAETZE = 10;
  var platz = function(id) { return ui.save_prefix + '_' + id; };
  var zeitKey = function(id) { return ui.save_prefix + '_zeit_' + id; };

  var zeitVon = function(id) {
      var zeit = Number(localStorage[zeitKey(id)]);
      if (zeit) return zeit;
      var m = /\(([^)]*)\)\s*$/.exec(localStorage[ui.save_prefix + '_timestamp_' + id] || ''); // Stände von früher: Datum hinter der Szenen-ID
      return (m && Date.parse(m[1])) || 0;
  };
  var gespeichertAm = function(id) {
      var zeit = zeitVon(id);
      return zeit ? new Date(zeit).toLocaleString('de-DE', {day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'}) : '';
  };
  var liesStand = function(text) {
      try {
          var stand = JSON.parse(text);
          return stand && stand.qualities && ui.game.scenes[stand.sceneId] ? stand : null;
      } catch (e) { return null; }
  };
  var imSpiel = function() { return !!ui.dendryEngine.state.qualities.started; };

  var lade = function(text) {
      var stand = liesStand(text);
      if (!stand) { melde('Diese Datei ist kein Spielstand.'); return; }
      ui.dendryEngine.setState(stand);
      window.kopfFach(null);
      melde('Spielstand geladen');
  };
  var speichere = function(id) {
      try {
          localStorage[platz(id)] = JSON.stringify(ui.dendryEngine.getExportableState());
          localStorage[zeitKey(id)] = Date.now();
          localStorage[ui.save_prefix + '_timestamp_' + id] = '';
          melde('Gespeichert');
      } catch (e) { melde('Speichern fehlgeschlagen: Der Speicher des Browsers ist voll oder gesperrt.'); }
      baueSpielstaende();
  };
  var loesche = function(id) {
      [platz(id), zeitKey(id), ui.save_prefix + '_timestamp_' + id].forEach(function(k) { localStorage.removeItem(k); });
      melde('Gelöscht');
      baueSpielstaende();
  };
  var exportiere = function(text) {
      var Q = (liesStand(text) || {qualities: {}}).qualities, a = el('a');
      a.href = URL.createObjectURL(new Blob([text], {type: 'application/json'}));
      a.download = 'sozialdemokratie_' + (Q.player || 'spiel') + (Q.year ? '_' + Q.year + '-' + ('0' + Q.month).slice(-2) : '') + '.json';
      a.click();
      setTimeout(function() { URL.revokeObjectURL(a.href); }, 1000);
  };
  // Überschreiben und Löschen brauchen einen zweiten Klick auf denselben Knopf
  var zweimal = function(text, frage, fn) {
      var timer, b = knopf(text, '', function() {
          if (b.classList.contains('sicher')) { clearTimeout(timer); fn(); return; }
          b.classList.add('sicher');
          b.textContent = frage;
          timer = setTimeout(function() { b.classList.remove('sicher'); b.textContent = text; }, 4000);
      });
      return b;
  };

  var zeile = function(id) {
      var text = localStorage[platz(id)], auto = id.charAt(0) == 'a', stand = liesStand(text), Q = stand ? stand.qualities : {};
      var z = el('li', 'stand' + (auto ? ' auto' : ''));
      if (Q.started) z.style.setProperty('--stand', Q.pp_color || '#E3000F');
      var name = el('div', 'stand_name'), titel = el('h4', '', !stand ? 'Unlesbar' : Q.year && Q.started ? MONATE[(Q.month || 1) - 1] + ' ' + Q.year : 'Vor dem Start');
      if (auto) titel.appendChild(el('span', 'stand_auto', 'Automatisch'));
      name.appendChild(titel);
      if (Q.started) {
          var umfrage = Q.classes && Q.parties && window.pollNow ? window.pollNow(Q).spd : 0;
          name.appendChild(el('p', '', Q.pp_name + (Q.spd_in_government ? ' in der Regierung' : ' in der Opposition') +
              (umfrage ? ', ' + umfrage.toFixed(1).replace('.', ',') + ' %' : '')));
      }
      z.appendChild(name);
      z.appendChild(el('time', '', gespeichertAm(id)));
      var reihe = el('div', 'stand_knoepfe');
      if (stand) reihe.appendChild(knopf('Laden', 'haupt', function() { lade(text); }));
      if (!auto && imSpiel()) reihe.appendChild(zweimal('Überschreiben', 'Wirklich?', function() { speichere(id); }));
      reihe.appendChild(knopf('Export', '', function() { exportiere(text); }));
      if (!auto) reihe.appendChild(zweimal('Löschen', 'Wirklich?', function() { loesche(id); }));
      z.appendChild(reihe);
      return z;
  };

  var baueSpielstaende = function() {
      var s = seite('save', 'Spielstände');
      if (ui.dendryEngine.state.disableSaves) {
          s.seite.appendChild(el('p', 'stand_hinweis', 'In diesem Schwierigkeitsgrad sind Speichern und Laden abgeschaltet.'));
          return;
      }
      var belegt = [], frei = null;
      for (var i = 0; i < PLAETZE; i++) {
          if (localStorage[platz(i)]) belegt.push(String(i));
          else if (frei === null) frei = String(i);
      }
      belegt.sort(function(a, b) { return zeitVon(b) - zeitVon(a); });

      var datei = el('input');
      datei.type = 'file';
      datei.accept = '.json,.txt,application/json,text/plain';
      datei.hidden = true;
      datei.onchange = function() {
          if (!datei.files[0]) return;
          var leser = new FileReader();
          leser.onload = function() { lade(leser.result); };
          leser.readAsText(datei.files[0]);
          datei.value = '';
      };
      s.kopf.appendChild(el('span', 'stand_zahl', belegt.length + ' von ' + PLAETZE));
      s.kopf.appendChild(datei);
      s.kopf.appendChild(knopf('Aus Datei laden', 'fach_knopf neben', function() { datei.click(); }));
      if (frei !== null && imSpiel()) s.kopf.appendChild(knopf('+ Neuer Spielstand', 'fach_knopf', function() { speichere(frei); }));
      if (frei === null) s.seite.appendChild(el('p', 'stand_hinweis', 'Keine weiteren Spielstände verfügbar. Lösche oder überschreibe einen, um Platz zu schaffen.'));

      var liste = el('ul', 'staende');
      ['a0', 'a1'].filter(function(id) { return localStorage[platz(id)]; }).concat(belegt).forEach(function(id) { liste.appendChild(zeile(id)); });
      s.seite.appendChild(liste.children.length ? liste : el('p', 'stand_hinweis', 'Noch keine Spielstände.'));
  };

  window.MENUE = {
      init: function() {
          ui = window.dendryUI;
          ladeAnsicht();
          wendeAnsichtAn();
          systemDunkel.addEventListener('change', wendeAnsichtAn);

          // Engine: Dialog und automatisches Speichern
          ui.showSaveSlots = function() { oeffne('save'); };
          ui.hideSaveSlots = function() { window.kopfFach(null); };
          ui.populateSaveSlots = function() { if (document.getElementById('save').style.display == 'block') baueSpielstaende(); };
          var autosave = ui.autosave;
          ui.autosave = function() {
              if (localStorage[platz('a0')]) localStorage[zeitKey('a1')] = localStorage[zeitKey('a0')] || '';
              localStorage[zeitKey('a0')] = Date.now();
              return autosave.apply(this, arguments);
          };

          // Die Fächer hängen an der Kopfleiste (game.css „Fächer der Kopfleiste“). Ein Klick außerhalb schließt ein offenes Fach und
          // wirkt sonst nicht (keine Karte versehentlich ausspielen), Esc schließt ebenfalls.
          var kopf = document.querySelector('#mid_panel > header');
          ['options', 'save'].forEach(function(id) { kopf.appendChild(document.getElementById(id)); });
          document.addEventListener('click', function(evt) {
              // Ziel nicht mehr im Dokument: Knopf eines Fachs, das sich gerade neu aufgebaut hat
              if (!window.kopfFachOffen() || !evt.target.isConnected || evt.target.closest('header')) return;
              evt.preventDefault();
              evt.stopPropagation();
              window.kopfFach(null);
          }, true);
          document.addEventListener('keydown', function(evt) { if (evt.key == 'Escape' && window.kopfFachOffen()) window.kopfFach(null); });
      }
  };
}());
