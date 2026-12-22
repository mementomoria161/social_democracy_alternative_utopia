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

  // Aufbau wie eine Doppelseite: links die große Überschrift, rechts der Inhalt
  var doppelseite = function(id, titel, text) {
      var fach = document.getElementById(id);
      fach.innerHTML = '';
      var seite = el('div', 'fach_seite'), links = el('div', 'fach_links'), rechts = el('div', 'fach_rechts');
      links.appendChild(el('h3', '', titel));
      links.appendChild(el('p', '', text));
      seite.appendChild(links);
      seite.appendChild(rechts);
      fach.appendChild(seite);
      fach.appendChild(knopf('Schließen', 'fach_zu', function() { window.kopfFach(null); }));
      return {links: links, rechts: rechts};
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
      if (name == 'design') { // Diagramme lesen Schrift und Farben beim Zeichnen
          window.updateSidebar();
          window.decorateContent();
      }
  };

  var AN_AUS = [[true, 'An'], [false, 'Aus']];
  var EINSTELLUNGEN = [
      {name: 'design', titel: 'Design', text: 'Farbige Flächen und große Überschriften oder das frühere Aussehen', wahl: [['magazin', 'Magazin'], ['klassisch', 'Klassisch']]},
      {name: 'farbe', titel: 'Farbschema', wahl: [['hell', 'Hell'], ['dunkel', 'Dunkel'], ['auto', 'Wie das Gerät']]},
      {name: 'schrift', titel: 'Schriftgröße', wahl: [[1, 'Klein'], [1.1, 'Normal'], [1.25, 'Groß'], [1.4, 'Sehr groß']]},
      {name: 'bild', titel: 'Hintergrundbild', text: 'Der gezeichnete Reichstag hinter der Spielfläche', wahl: AN_AUS},
      {name: 'bewegung', titel: 'Bewegung', text: 'Fliegende Karten und aufklappende Fenster', wahl: AN_AUS},
      {name: 'fotos', titel: 'Fotos im Text', text: 'Porträts und Bilder neben dem Szenentext, ab der nächsten Szene', wahl: AN_AUS}
  ];
  var baueEinstellungen = function() {
      var s = doppelseite('options', 'Einstellungen', 'Gelten sofort und bleiben auf diesem Gerät gespeichert.');
      EINSTELLUNGEN.forEach(function(e) {
          var zeile = el('fieldset', 'wahl wahl_' + e.name);
          zeile.appendChild(el('legend', '', e.titel));
          if (e.text) zeile.appendChild(el('p', '', e.text));
          var reihe = el('div', 'wahl_reihe');
          e.wahl.forEach(function(w) {
              var label = el('label'), input = el('input');
              input.type = 'radio';
              input.name = 'ansicht_' + e.name;
              input.checked = ansicht[e.name] === w[0];
              input.onchange = function() { setze(e.name, w[0]); };
              label.appendChild(input);
              if (e.name == 'farbe') label.appendChild(el('i', 'probe ' + w[0]));
              if (e.name == 'schrift') {
                  var aa = el('b', '', 'Aa');
                  aa.style.fontSize = (w[0] * 1.15) + 'em';
                  aa.setAttribute('aria-hidden', 'true');
                  label.appendChild(aa);
              }
              label.appendChild(el('span', '', w[1]));
              reihe.appendChild(label);
          });
          zeile.appendChild(reihe);
          s.rechts.appendChild(zeile);
      });
  };

  // ---------- Spielstände ----------
  // Plätze der Engine: a0/a1 automatisch (neu/davor), 0 bis 7 von Hand. Gezeigt werden sechs, die beiden letzten nur, wenn belegt.
  // Was auf der Kachel steht, kommt aus dem Spielstand selbst (Monat, Partei, Rolle, Umfrage), nicht mehr aus der Szenen-ID.
  var platz = function(id) { return ui.save_prefix + '_' + id; };
  var zeitKey = function(id) { return ui.save_prefix + '_zeit_' + id; };

  var gespeichertAm = function(id) {
      var zeit = Number(localStorage[zeitKey(id)]);
      if (!zeit) { // Stände von früher: Datum in Klammern hinter der Szenen-ID
          var m = /\(([^)]*)\)\s*$/.exec(localStorage[ui.save_prefix + '_timestamp_' + id] || '');
          zeit = m ? Date.parse(m[1]) : NaN;
          if (!zeit) return m ? m[1] : '';
      }
      return new Date(zeit).toLocaleString('de-DE', {day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'});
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

  var kachel = function(id, name) {
      var text = localStorage[platz(id)], auto = id.charAt(0) == 'a';
      if (!text) {
          var leer = !auto && imSpiel() ? knopf('', 'stand leer', function() { speichere(id); }) : el('div', 'stand leer');
          leer.appendChild(el('span', 'stand_ort', name));
          leer.appendChild(el('span', 'stand_plus', leer.tagName == 'BUTTON' ? 'Hier speichern' : 'Leer'));
          return leer;
      }
      var k = el('article', 'stand'), stand = liesStand(text), Q = stand ? stand.qualities : {};
      k.appendChild(el('p', 'stand_ort', name));
      k.appendChild(el('h4', '', !stand ? 'Unlesbar' : Q.year && Q.started ? MONATE[(Q.month || 1) - 1] + ' ' + Q.year : 'Vor dem Start'));
      if (Q.started) {
          k.style.setProperty('--stand', Q.pp_color || '#E3000F');
          var umfrage = Q.classes && Q.parties && window.pollNow ? window.pollNow(Q).spd : 0;
          k.appendChild(el('p', 'stand_info', Q.pp_name + (Q.spd_in_government ? ' in der Regierung' : ' in der Opposition') +
              (umfrage ? ', ' + umfrage.toFixed(1).replace('.', ',') + ' %' : '')));
          if (Q.chancellor) k.appendChild(el('p', 'stand_info', (Q.chancellor_title || 'Kanzleramt:') + ' ' + Q.chancellor));
      }
      k.appendChild(el('p', 'stand_zeit', gespeichertAm(id)));
      var reihe = el('div', 'stand_knoepfe');
      if (stand) reihe.appendChild(knopf('Laden', 'haupt', function() { lade(text); }));
      if (!auto && imSpiel()) reihe.appendChild(zweimal('Ersetzen', 'Ersetzen?', function() { speichere(id); }));
      reihe.appendChild(knopf('Export', '', function() { exportiere(text); }));
      reihe.appendChild(zweimal('Löschen', 'Löschen?', function() { loesche(id); }));
      k.appendChild(reihe);
      return k;
  };

  var baueSpielstaende = function() {
      var gesperrt = !!ui.dendryEngine.state.disableSaves;
      var s = doppelseite('save', 'Spielstände', gesperrt ?
          'In diesem Schwierigkeitsgrad sind Speichern und Laden abgeschaltet.' :
          'Das Spiel sichert sich nach jeder Seite selbst. Alles liegt nur in diesem Browser; zum Aufheben oder Weitergeben als Datei exportieren.');
      if (gesperrt) return;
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
      s.links.appendChild(datei);
      s.links.appendChild(knopf('Datei laden', 'fach_knopf', function() { datei.click(); }));
      s.rechts.classList.add('staende');
      s.rechts.appendChild(kachel('a0', 'Automatisch'));
      s.rechts.appendChild(kachel('a1', 'Automatisch, davor'));
      for (var i = 0; i < ui.max_slots; i++) {
          if (i < 6 || localStorage[platz(i)]) s.rechts.appendChild(kachel(String(i), 'Platz ' + (i + 1)));
      }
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
