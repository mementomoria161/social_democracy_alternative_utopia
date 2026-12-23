// Monatswechsel: Klappkalender dreht den neuen Monat (und im Januar das neue Jahr) herein, darunter erscheinen die Ereigniskarten
// des Monats und gleiten auf die Hand. Reine Anzeige ohne Einfluss auf den Spielstand; Stil in game.css „Monatswechsel“.
(function() {
  var SPIEL = window.SPIEL;
  var reducedMotion = SPIEL.reducedMotion, AKTUELL_MONTHS = SPIEL.AKTUELL_MONTHS; // gemeinsam.js
  var cardPose = SPIEL.cardPose; // karten.js

  var zuletzt = null; // {m, y} der letzten Handansicht; null nach dem Laden: dann kein Übergang
  var lauf = null;    // laufender Übergang {box, karten: [li auf der Hand]}

  var div = function(cls, parent, text) {
      var d = document.createElement('div');
      d.className = cls;
      if (text !== undefined) d.textContent = text;
      if (parent) parent.appendChild(d);
      return d;
  };
  var warte = function(ms) { return new Promise(function(ok) { setTimeout(ok, ms); }); };

  // Beenden, auch vorzeitig (Klick, Taste, geladener Spielstand): Die echten Karten liegen schon auf der Hand und werden sichtbar.
  var ende = function() {
      if (!lauf) return;
      lauf.karten.forEach(function(li) { li.style.visibility = ''; });
      lauf.box.remove();
      lauf = null;
      document.removeEventListener('keydown', ende, true);
  };

  // Eine Klapptafel: hinten oben schon neu, hinten unten noch alt, davor die Klappe, die von oben nach unten fällt
  var tafel = function(parent, cls, alt, neu) {
      var t = div('klapp ' + cls, parent);
      var haelfte = function(k, text) { var h = div('klapp_h ' + k, t); div('klapp_t', h, text); return h; };
      haelfte('oben', neu);
      haelfte('unten', alt);
      var vorn = haelfte('oben', alt), hinten = haelfte('unten', neu);
      hinten.style.transform = 'rotateX(90deg)';
      return function() {
          if (alt == neu) return Promise.resolve();
          vorn.animate([{transform: 'none', filter: 'none'}, {transform: 'rotateX(-90deg)', filter: 'brightness(0.5)'}],
              {duration: 300, easing: 'ease-in', fill: 'forwards'});
          return hinten.animate([
              {transform: 'rotateX(90deg)', filter: 'brightness(1.6)', easing: 'ease-in'},
              {transform: 'none', filter: 'none', offset: 0.6, easing: 'ease-out'},
              {transform: 'rotateX(16deg)', offset: 0.78, easing: 'ease-in'},
              {transform: 'none'}
          ], {duration: 480, delay: 300, fill: 'forwards'}).finished;
      };
  };

  var zeige = async function(alt, neu, content) {
      var stage = document.getElementById('stage'), platz = stage.getBoundingClientRect();
      if (!platz.width || !platz.height) return; // Handy: Infos statt Handlungen offen
      var karten = [].slice.call(content.querySelectorAll('ul.pinned-cards > li[data-kat="event"], ul.hand > li[data-kat="event"]'))
          .sort(function(a, b) { return a.style.zIndex - b.style.zIndex; }); // Reihenfolge wie im Fächer
      var box = div('monatswechsel'), ich = lauf = {box: box, karten: karten};
      box.setAttribute('aria-hidden', 'true'); // Monat und Karten stehen für Vorleseprogramme in Kopfleiste und Hand
      box.style.top = platz.top + 'px';
      var grund = div('mw_grund', box), kalender = div('mw_kalender', box);
      var dreh = [tafel(kalender, 'mw_monat', AKTUELL_MONTHS[alt.m - 1], AKTUELL_MONTHS[neu.m - 1]), tafel(kalender, 'mw_jahr', alt.y, neu.y)];
      var reihe = karten.length ? div('mw_karten', box) : null;
      var kopien = karten.map(function(li) {
          var k = div('mw_karte', reihe), a = li.querySelector('a.card').cloneNode(true);
          k.setAttribute('data-kat', 'event');
          a.removeAttribute('href');
          a.removeAttribute('title');
          k.appendChild(a);
          li.style.visibility = 'hidden';
          return k;
      });
      document.body.appendChild(box);
      // viele Karten überlappen, statt aus dem Bild zu laufen
      if (kopien.length > 1) {
          var w = kopien[0].offsetWidth, schritt = Math.min(w + 24, (platz.width - 32 - w) / (kopien.length - 1));
          kopien.slice(1).forEach(function(k) { k.style.marginLeft = (schritt - w) + 'px'; });
      }
      box.addEventListener('click', ende);
      document.addEventListener('keydown', ende, true);

      box.animate([{opacity: 0}, {opacity: 1}], {duration: 180});
      kopien.forEach(function(k) { k.style.opacity = 0; });
      await warte(480);
      if (lauf !== ich) return;
      await Promise.all(dreh.map(function(f) { return f(); }));
      if (lauf !== ich) return;
      if (kopien.length) {
          await Promise.all(kopien.map(function(k, i) {
              return k.animate([
                  {opacity: 0, transform: 'translateY(-30px) scale(0.3)', easing: 'ease-out'},
                  {opacity: 1, transform: 'scale(1.08)', offset: 0.65, easing: 'ease-in-out'},
                  {opacity: 1, transform: 'none'}
              ], {duration: 380, delay: i * 140, fill: 'both'}).finished;
          }));
          if (lauf !== ich) return;
      }
      await warte(kopien.length ? 650 : 450);
      if (lauf !== ich) return;
      // Kalender und Grund blenden aus, die Karten gleiten an ihren Platz im Fächer
      var weg = [grund, kalender].map(function(el) { return el.animate([{opacity: 1}, {opacity: 0}], {duration: 350, fill: 'forwards'}).finished; });
      await Promise.all(weg.concat(kopien.map(function(k, i) {
          var von = k.getBoundingClientRect(), zu = cardPose(karten[i].querySelector('a.card'));
          return k.animate([{opacity: 1, transform: 'none'}, {opacity: 1, transform:
              'translate(' + (zu.x - von.left - von.width / 2) + 'px,' + (zu.y - von.top - von.height / 2) + 'px) rotate(' + zu.rot + 'deg) scale(' + (zu.w / k.offsetWidth) + ')'}],
              {duration: 650, delay: i * 110, easing: 'cubic-bezier(.45,0,.2,1)', fill: 'both'}).finished;
      })));
      if (lauf === ich) ende();
  };

  // Aus decorateContent nach jeder Änderung der Spielfläche. Der Vergleich läuft nur über Handansichten: Unterbricht ein Ereignis
  // (etwa die Bundestagswahl), kommt der Übergang, sobald die Hand wieder da ist.
  var monatswechsel = function(content, hand, Q) {
      if (lauf && (!hand || lauf.karten.some(function(li) { return !li.isConnected; }))) ende();
      if (!hand || !Q || !Q.year) return;
      var alt = zuletzt, neu = zuletzt = {m: Q.month || 1, y: Q.year};
      if (!alt || neu.y * 12 + neu.m <= alt.y * 12 + alt.m) return;
      if (reducedMotion() || Q.debug_autoplay > (Q.time || 0)) return;
      ende();
      zeige(alt, neu, content);
  };
  // Geladener oder zurückgesetzter Spielstand (game.js, setState)
  var monatVergessen = function() { ende(); zuletzt = null; };

  Object.assign(SPIEL, {monatswechsel: monatswechsel, monatVergessen: monatVergessen});
}());
