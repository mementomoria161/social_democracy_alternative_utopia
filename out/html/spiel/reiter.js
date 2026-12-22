// Ordner der Seitenleiste: Öffnen und Schließen, Pillen, Neuzeichnen des offenen Reiters
(function() {
  var SPIEL = window.SPIEL;
  var reducedMotion = SPIEL.reducedMotion, klassisch = SPIEL.klassisch; // gemeinsam.js

  window.updateSidebar = function() {
      window.drawLage();
      $('#qualities').empty();
      // Startmenü: Vor Spielbeginn sind alle Werte 0 („Rolle 0“, „regulär 0 0“); dann nur einen Hinweis zeigen.
      if (!dendryUI.dendryEngine.state.qualities.year) {
          $('#qualities').append('<h1>Übersicht</h1><p>Hier stehen während des Spiels die Lage deiner Partei, Umfragen, Regierung, Wirtschaft und Klima. Die Reiter füllen sich, sobald das Spiel beginnt.</p>');
          return;
      }
      // the Linke as player party swaps the colours of the seat slots spd/linke (game.css)
      document.body.classList.toggle('player-linke', dendryUI.dendryEngine.state.qualities.player == 'linke');
      window.applyPartyImages(dendryUI.dendryEngine.state.qualities.player);
      var scene = dendryUI.game.scenes[window.statusTab];
      dendryUI.dendryEngine._runActions(scene.onArrival);
      var displayContent = dendryUI.dendryEngine._makeDisplayContent(scene.content, true);
      $('#qualities').append(dendryUI.contentToHTML.convert(displayContent));
      dendryUI.dendryEngine._runActions(scene.onDisplay);
      window.drawAktuell();
      window.drawEnergie();
      window.drawPolls();
      window.drawEconomy();
      window.drawGroups();
      window.drawClimate();
      window.drawHaushalt();
      sidebarPills();
  };

  // Kopf eines Ordners (Dez. 2026): oben genau eine Überschrift mit dem Namen des Ordners (Text des Ordnerknopfs), darunter die
  // Pillen. Jede Überschrift „= …“ der Szene in status.scene.dry (h1 direkt in #qualities) beginnt einen Abschnitt; sie wird
  // ausgeblendet, ihr Text ist die Beschriftung der Pille (kürzer: SEC_PILL). Gezeigt wird nur der gewählte Abschnitt, damit
  // jeder Ordner auf eine Seite passt; mit nur einem Abschnitt gibt es keine Pillen. Gezeichnet wird vorher alles (Diagramme
  // brauchen die Breite), danach werden die anderen ausgeblendet. Die Wahl merkt sich window.sidebarSec je Ordner; ein
  // Abschnitt mit [data-hinweis] (Aktuell) bekommt einen roten Punkt. Erklärungen aus dem Glossar, die an den früheren
  // Überschriften hingen, hängen jetzt an der Pille bzw. am Ordnertitel (SEC_GL, data-gl, glossar_daten.js).
  // Höchstens eine Pillenebene (Dez. 2026): Hat ein Abschnitt selbst Ansichten (SEC_SUB), stehen sie als eigene Pillen in derselben
  // Leiste statt als zweite Pillenreihe im Abschnitt. Eine solche Pille wählt den Abschnitt und setzt window[key] auf ihre Ansicht;
  // reset nennt Auswahlen, die beim Wechsel verfallen. Auch ein einzelner Abschnitt mit Ansichten bekommt so seine Pillen (Politik).
  window.sidebarSec = {};
  var SEC_PILL = {'Staatliche Institutionen': 'Institutionen'};
  var SEC_GL = {'Sonntagsfrage': 'sonntagsfrage', 'Parteien, Strömungen und Interessengruppen': 'politik_reiter'};
  var SEC_SUB = {
      'Wirtschaftsbereiche': {key: 'econView', views: [['rate', 'Branchenwachstum'], ['share', 'Wertschöpfung'], ['jobShare', 'Beschäftigte']]},
      'Verlauf': {key: 'klView', reset: ['klFocus'], views: [['emis', 'Emissionen'], ['sek', 'Sektoren'], ['mix', 'Strommix']]},
      'Parteien, Strömungen und Interessengruppen': {key: 'grpView', reset: ['grpSel'],
          views: [['parties', 'Parteien'], ['facs', 'Strömungen'], ['groups', 'Interessengruppen']]}
  };
  var subView = function(sub) {
      var v = window[sub.key];
      return sub.views.some(function(x) { return x[0] == v; }) ? v : sub.views[0][0];
  };
  // aktive Pille nachziehen, wenn ein Diagramm die Ansicht selbst wechselt (Klick in eine Liste), ohne den Ordner neu zu bauen
  window.syncSecPills = function() {
      var k = window.sidebarSec[window.statusTab] || 0;
      document.querySelectorAll('#qualities .sec_pills button').forEach(function(b) {
          var sub = b.dataset.sub && SEC_SUB[b.dataset.sub];
          var on = b.dataset.sec == k && (!sub || subView(sub) == b.dataset.view);
          b.classList.toggle('active', on);
          b.setAttribute('aria-selected', on);
      });
  };
  function sidebarPills() {
      var q = document.getElementById('qualities');
      var secs = [];
      Array.prototype.forEach.call(q.children, function(el) {
          if (el.tagName == 'H1') secs.push({head: el, name: el.textContent.trim(), els: []});
          if (secs.length) secs[secs.length - 1].els.push(el);
      });
      var knopf = document.querySelector('.tab_button.active');
      var titel = document.createElement('h1');
      titel.className = 'ordner_titel';
      titel.textContent = knopf ? knopf.textContent.trim() : (secs[0] ? secs[0].name : '');
      secs.forEach(function(sec) { sec.head.classList.add('sec_kopf'); });
      if (secs.length == 1 && SEC_GL[secs[0].name]) titel.setAttribute('data-gl', SEC_GL[secs[0].name]);
      q.insertBefore(titel, q.firstChild);
      var tab = window.statusTab, k = Math.min(window.sidebarSec[tab] || 0, Math.max(secs.length - 1, 0));
      secs.forEach(function(sec, i) { sec.els.forEach(function(el) { el.classList.toggle('sec_aus', i != k); }); });
      var pills = [];
      secs.forEach(function(sec, i) {
          var sub = SEC_SUB[sec.name];
          var hinweis = sec.els.some(function(el) { return el.matches('[data-hinweis]') || el.querySelector('[data-hinweis]'); });
          if (!sub) { pills.push({sec: i, label: SEC_PILL[sec.name] || sec.name, title: SEC_PILL[sec.name] ? sec.name : '', gl: SEC_GL[sec.name], hinweis: hinweis}); return; }
          sub.views.forEach(function(v, j) {
              pills.push({sec: i, sub: sec.name, view: v[0], label: v[1], title: secs.length > 1 ? sec.name + ': ' + v[1] : '', hinweis: hinweis && j == 0});
          });
      });
      if (pills.length < 2) return;
      var bar = document.createElement('div');
      bar.className = 'sec_pills';
      bar.setAttribute('role', 'tablist');
      pills.forEach(function(p) {
          var b = document.createElement('button');
          b.type = 'button';
          b.textContent = p.label;
          if (p.title) b.title = p.title;
          if (p.gl) b.setAttribute('data-gl', p.gl);
          b.setAttribute('role', 'tab');
          b.dataset.sec = p.sec;
          if (p.sub) { b.dataset.sub = p.sub; b.dataset.view = p.view; }
          if (p.hinweis) b.classList.add('hinweis');
          b.onclick = function() {
              var sub = p.sub && SEC_SUB[p.sub];
              var gleich = (window.sidebarSec[tab] || 0) == p.sec;
              if (gleich && (!sub || subView(sub) == p.view)) return;
              window.sidebarSec[tab] = p.sec;
              if (sub) {
                  window[sub.key] = p.view;
                  (sub.reset || []).forEach(function(r) { window[r] = null; });
              }
              window.updateSidebar();
              if (!gleich) q.scrollTop = 0;
          };
          bar.appendChild(b);
      });
      q.insertBefore(bar, titel.nextSibling);
      window.syncSecPills();
  }

  window.changeTab = function(newTab, tabId) {
      if (tabId == 'poll_tab' && dendryUI.dendryEngine.state.qualities.historical_mode) {
          window.alert('Im historischen Modus sind keine Umfragen verfügbar.');
          return;
      }
      // Ordnerreihe (game.css „Seitenleiste als Ordnerreihe“): Klick auf den offenen Ordner schließt ihn
      var ordner = window.matchMedia('(min-width: 1024px)').matches;
      var q = document.getElementById('qualities');
      var zu = document.body.classList.contains('ordner-zu');
      if (ordner && !zu && newTab == window.statusTab) { window.closeOrdner(); return; }
      var tabButton = document.getElementById(tabId);
      var alt = document.querySelector('.tab_button.active');
      var altFarbe = alt && getComputedStyle(alt).getPropertyValue('--kachel').trim();
      var umschalten = function() {
          document.body.classList.remove('ordner-zu');
          if (alt) alt.classList.remove('active');
          tabButton.classList.add('active');
          window.statusTab = newTab;
          // vor der Bewegung zeichnen: Diagramme kosten sonst deren erste Bilder
          window.updateSidebar();
          q.scrollTop = 0;
      };
      if (!ordner || reducedMotion()) { umschalten(); return; }
      if (klassisch()) {
          umschalten();
          if (zu) { // Fenster springt aus dem Ordner auf
              var b = tabButton.getBoundingClientRect(), r = q.getBoundingClientRect();
              q.style.transformOrigin = (b.left + b.width / 2 - r.left) + 'px ' + (b.bottom - r.top) + 'px';
              q.animate([{transform: 'scale(0.1)', opacity: 0}, {transform: 'none', opacity: 1}],
                        {duration: 380, easing: 'cubic-bezier(.2,.7,.3,1)'});
          }
          return;
      }
      if (zu) {
          ordnerRuecken(umschalten);
          ordnerFenster(tabButton, true);
          return;
      }
      umschalten();
      // Wechsel bei offenem Fenster: Kopf blendet von der alten in die neue Farbe
      var kopf = q.querySelector('.ordner_titel');
      if (kopf && altFarbe) kopf.animate([{backgroundColor: altFarbe}, {}], {duration: 200, easing: 'ease-out'});
  };

  window.closeOrdner = function() {
      var b = document.querySelector('.tab_button.active');
      var zuklappen = function() { document.body.classList.add('ordner-zu'); };
      if (!b || klassisch() || reducedMotion() || !window.matchMedia('(min-width: 1024px)').matches) {
          zuklappen();
          if (b) b.classList.remove('active');
          return;
      }
      document.getElementById('qualities').classList.add('geht-zu');
      ordnerRuecken(zuklappen);
      ordnerFenster(b, false);
  };

  // Öffnen und Schließen eines Ordners (game.css „Seitenleiste als Ordnerreihe“). Das Fenster wird nicht skaliert, sondern aus
  // der Breite des Ordners heraus freigelegt (clip-path); so bleiben Steg und Kopf in jedem Bild bündig. Ein Klick mitten in
  // der Bewegung kehrt sie an der erreichten Stelle um.
  var ORDNER_STEG = 90, ORDNER_AUF = 380, ORDNER_ZU = 260, ORDNER_KURVE = 'cubic-bezier(.22,.8,.3,1)';
  var ordnerLauf = null;
  function ordnerFenster(knopf, auf) {
      var q = document.getElementById('qualities');
      var stand = ordnerLauf ? getComputedStyle(q).clipPath : null;
      if (ordnerLauf) { ordnerLauf.onfinish = null; ordnerLauf.cancel(); ordnerLauf = null; }
      if (auf) q.classList.remove('geht-zu');
      var b = knopf.getBoundingClientRect(), r = q.getBoundingClientRect();
      var klein = 'inset(0px ' + Math.max(0, r.right - b.right) + 'px ' + r.height + 'px ' + Math.max(0, b.left - r.left) + 'px)';
      var gross = 'inset(0px 0px 0px 0px)';
      var lauf = ordnerLauf = q.animate([{clipPath: stand && stand != 'none' ? stand : (auf ? klein : gross)}, {clipPath: auf ? gross : klein}],
          auf ? {duration: ORDNER_AUF, delay: stand ? 0 : ORDNER_STEG, easing: ORDNER_KURVE, fill: 'both'}
              : {duration: ORDNER_ZU, easing: 'cubic-bezier(.5,0,.7,.4)', fill: 'both'});
      lauf.onfinish = function() {
          ordnerLauf = null;
          if (!auf) {
              q.classList.remove('geht-zu');
              knopf.classList.remove('active'); // jetzt erst zieht sich der Steg ein
          }
          lauf.cancel();
      };
  }
  // Szenentext und Karten: aendern() verschiebt sie auf einen Schlag, danach gleiten sie von der alten an die neue Stelle.
  // Eigenschaft translate statt transform, damit die Drehung der Karten im Fächer bleibt.
  function ordnerRuecken(aendern) {
      var teile = Array.prototype.slice.call(document.querySelectorAll(document.body.classList.contains('hand-view') ?
          '#content .card-in-hand, #content .pinned-card, #content .deck, #content .pinned-text-description' : '#content, #played_card'));
      var mitte = function(el) { var r = el.getBoundingClientRect(); return r.width ? r.left + r.width / 2 : null; };
      var vorher = teile.map(mitte);
      teile.forEach(function(el) { if (el.ordnerGleiten) el.ordnerGleiten.cancel(); });
      aendern();
      var nachher = teile.map(mitte);
      teile.forEach(function(el, i) {
          if (vorher[i] === null || nachher[i] === null || Math.abs(vorher[i] - nachher[i]) < 1) return;
          el.ordnerGleiten = el.animate([{translate: (vorher[i] - nachher[i]) + 'px 0'}, {translate: '0 0'}],
              {duration: ORDNER_STEG + ORDNER_AUF, easing: ORDNER_KURVE});
      });
  }
}());
