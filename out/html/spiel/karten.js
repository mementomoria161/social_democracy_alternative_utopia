// Spielfläche: Karten, Hand, Flug-Animationen, Zurück-Knopf, Kostenmarken, Bilder je Partei
(function() {
  var SPIEL = window.SPIEL;
  var reducedMotion = SPIEL.reducedMotion, AKTUELL_MONTHS = SPIEL.AKTUELL_MONTHS; // gemeinsam.js
  var LAGE_ICON = SPIEL.LAGE_ICON, LAGE_NAME = SPIEL.LAGE_NAME; // lage.js

  // Einstellungen und Speichern/Laden: menue.js

  // Spielfläche rechts (game.css „Layout“): Karten als Spielkarten mit Titel, Hand und Berater als Fächer,
  // die gespielte Karte bleibt neben dem Szenenfenster liegen, bis ihre Szene vorbei ist.
  var playedCard = null;
  // Lage einer Karte auf dem Bildschirm für die Flug-Animationen: Mitte (Mitte des Begrenzungsrechtecks, gilt auch gedreht),
  // Drehung und Breite aus den Transformationen aller Vorfahren. Unabhängig davon, wie game.css Fächer und Ablage baut.
  var cardPose = function(el) {
      var r = el.getBoundingClientRect(), rot = 0, scale = 1;
      for (var n = el; n && n != document.body; n = n.parentElement) {
          var m = new DOMMatrix(getComputedStyle(n).transform);
          rot += Math.atan2(m.b, m.a) * 180 / Math.PI;
          scale *= Math.hypot(m.a, m.b);
      }
      return {x: r.left + r.width / 2, y: r.top + r.height / 2, w: el.offsetWidth * scale, rot: rot};
  };
  document.addEventListener('click', function(e) {
      // Capture-Phase: läuft vor dem Klick-Handler der Engine, die danach den Inhalt ersetzt
      if (e.target.closest && e.target.closest('#content ul.choices a')) { backState = null; return; } // gewählt: kein Zurück mehr
      var a = e.target.closest && e.target.closest('#content ul.hand a.card, #content ul.pinned-cards a.card');
      if (!a || a.parentNode.classList.contains('unavailable-card')) return;
      var img = a.querySelector('.card-img'), kat = a.parentNode.getAttribute('data-kat');
      playedCard = {id: a.getAttribute('card-id') || '', title: a.getAttribute('title') || '', img: img ? img.getAttribute('src') : '',
          // Startpunkt, Drehung und Rahmenfarbe für die Ausspiel-Animation (Ende von decorateContent)
          from: cardPose(a),
          kat: getComputedStyle(a).borderTopColor};
      // „Zurück auf die Hand“ (decorateContent): Spielstand vor dem Ausspielen merken. Aktionskarten nur, wenn das Zurücklegen
      // nicht abgeschaltet ist (gleiche Regel wie easy_discard).
      var eng = window.dendryUI && window.dendryUI.dendryEngine, Q = eng && eng.state.qualities;
      backState = eng && (kat == 'event' || kat == 'berater' || !(Q.difficulty > 0 && Q.discard_disabled)) ?
          {id: playedCard.id, json: JSON.stringify(eng.getExportableState())} : null;
  }, true);
  var backState = null;
  var returning = null; // Karte, die gerade auf die Hand zurückfliegt (Zurück-Knopf → Handansicht)
  // Ziel des Rückflugs: die Karte in ihrer endgültigen Lage im Fächer (cardPose). Laufende CSS-Übergänge ihres li (Fächerwinkel,
  // Absinken wartender Berater*innen) werden dafür sofort beendet, sonst landet sie in einer Zwischenlage.
  var flyBack = function(content) {
      var ret = returning;
      returning = null;
      var target = ret && content.querySelector('a.card[card-id="' + ret.id + '"]');
      if (!target || reducedMotion()) return;
      var li = target.parentNode;
      li.getAnimations({subtree: true}).forEach(function(an) { an.finish(); });
      var to = cardPose(target);
      var el = ret.el, kat = getComputedStyle(target).borderTopColor;
      el.style.cssText = 'position:fixed;margin:0;z-index:1000;pointer-events:none;left:' + ret.rect.left + 'px;top:' + ret.rect.top + 'px';
      document.body.appendChild(el);
      li.style.visibility = 'hidden'; // samt Marke der Kartenart, bis die Karte liegt
      var dx = to.x - (ret.rect.left + ret.rect.width / 2), dy = to.y - (ret.rect.top + ret.rect.height / 2);
      var done = function() { li.style.visibility = ''; el.remove(); };
      el.animate([
          {transform: 'none'},
          {transform: 'translate(' + dx + 'px,' + dy + 'px) rotate(' + to.rot + 'deg) scale(' + (to.w / el.offsetWidth) + ')',
           borderColor: kat, borderWidth: '3px'}
      ], {duration: 550, easing: 'cubic-bezier(.4,0,.2,1)'}).finished.then(done, done);
  };
  // Debug-Modus (root.debug_start setzt Q.debug_autoplay): zufällige Auswahl, bis Q.time den Wert erreicht
  var debugBusy = false, debugSteps = 0;
  var debugStep = function() {
      debugBusy = false;
      var e = window.dendryUI.dendryEngine, Q = e.state.qualities;
      if (!(Q.debug_autoplay > (Q.time || 0))) return;
      var all = e.getCurrentChoices() || [];
      var ch = all.filter(function(c) { return c.canChoose !== false && !/debug_start|credits|backSpecialScene|cancel_advisor|easy_discard/.test(c.id); });
      if (!ch.length || ++debugSteps > 500) { Q.debug_autoplay = 0; return; }
      e.choose(all.indexOf(ch[Math.floor(Math.random() * ch.length)]));
  };

  // Art einer Karte bzw. ihrer Szene nach den Tags: Eventkarte, Berater, Regierungs- oder Parteiangelegenheit, sonst ''
  var kartenArt = function(id) {
      var scenes = window.dendryUI && window.dendryUI.game && window.dendryUI.game.scenes;
      var t = (scenes && scenes[id] && scenes[id].tags) || [];
      var has = function(x) { return t.indexOf(x) >= 0; };
      return has('eventkarte') || has('event') ? 'event' :
          (has('advisor') || id == 'shuffle_leadership_pinned') ? 'berater' :
          (has('govt_affairs') || /\.govt$/.test(id)) ? 'regierung' : (has('party_affairs') || /\.party$/.test(id)) ? 'partei' : '';
  };
  // Rubrik über der ersten Überschrift einer Szene („Ereignis · Januar 2025“), gesetzt wie „ARTIKEL 5“ im Grundgesetz-Magazin
  // (design_magazin.css; im klassischen Design ausgeblendet). Die Kartenart steht in #content[data-kat] und bestimmt die Farbe.
  var RUBRIK = {event: 'Ereignis', partei: 'Partei', regierung: 'Regierung', berater: 'Beratung'};
  var setRubrik = function(content, sceneId, Q) {
      var kat = kartenArt(sceneId.split('.')[0]);
      if (kat) content.setAttribute('data-kat', kat); else content.removeAttribute('data-kat');
      var h = content.querySelector('h1');
      if (!h || !Q || !Q.year || !Q.started || content.querySelector('.rubrik')) return;
      var monat = AKTUELL_MONTHS[(Q.month || 1) - 1] + ' ' + Q.year;
      if (h.textContent.indexOf(monat) >= 0) return; // steht schon in der Überschrift
      var r = document.createElement('p');
      r.className = 'rubrik';
      r.textContent = (kat ? RUBRIK[kat] + ' · ' : '') + monat;
      h.parentNode.insertBefore(r, h);
  };

  window.decorateContent = function() {
      var content = document.getElementById('content');
      if (!content) return;
      // Leerzeichen vor Satzzeichen entfernen: Bedingte Textteile ([? if … ?]) behalten ihr Leerzeichen am Ende, und wenn
      // der folgende Teil leer bleibt, stand im Spiel „hat .“ (Realitätscheck Nov. 2026)
      var walker = document.createTreeWalker(content, NodeFilter.SHOW_TEXT), tn;
      while ((tn = walker.nextNode())) {
          if (/\s[.,;!?]/.test(tn.nodeValue)) tn.nodeValue = tn.nodeValue.replace(/(\S)\s+([.,;!?])(?=\s|$|["“”»)])/g, '$1$2');
      }
      // Glossar-Begriffe als Tooltips (glossar.js)
      if (window.GLOSSAR) { window.GLOSSAR.cleanup(); window.GLOSSAR.link(content); }
      content.querySelectorAll('a.card').forEach(function(a) {
          if (a.querySelector('.card-title')) return;
          var cap = document.createElement('span');
          cap.className = 'card-title';
          cap.textContent = a.getAttribute('title') || '';
          a.appendChild(cap);
      });
      // Kartenarten (Nov. 2026): Rahmenfarbe je Kategorie (game.css „Kartenarten“): Eventkarte, Partei- und
      // Regierungsangelegenheiten, Berater (mit Kabinett und Führung umbilden)
      var scenes = window.dendryUI && window.dendryUI.game && window.dendryUI.game.scenes;
      // Stapel bekommen keinen Rahmen in Kartenfarbe
      content.querySelectorAll('li:not(.deck) > a.card[card-id]').forEach(function(a) {
          var kat = kartenArt(a.getAttribute('card-id'));
          if (kat) a.parentNode.setAttribute('data-kat', kat);
      });
      var hand = !!content.querySelector('ul.hand');
      document.body.classList.toggle('hand-view', hand);
      var engine = window.dendryUI && window.dendryUI.dendryEngine;
      var resting = [];
      if (hand) {
          playedCard = null;
          var lis = [].filter.call(content.querySelectorAll('ul.hand > li, ul.pinned-cards > li'), function(li) { return !li.querySelector('.blank-card'); });
          // Berater*innen in der Wartezeit sinken aus dem Fächer an den unteren Rand (Kabinett bleibt oben)
          var waiting = !!(engine && engine.state && engine.state.qualities.advisor_action_timer > 0);
          var fan = lis.filter(function(li) {
              var a = li.querySelector('a.card'), id = a && a.getAttribute('card-id');
              var scene = id && window.dendryUI.game.scenes[id];
              var rests = waiting && id != 'cabinet' && !!(scene && scene.tags && scene.tags.indexOf('advisor') >= 0);
              li.classList.toggle('resting', rests);
              if (rests) resting.push(li);
              return !rests;
          });
          // Reihenfolge im Fächer: Eventkarten links, dann Aktionskarten der Hand, dann Berater*innen
          var rank = function(li) { var k = li.getAttribute('data-kat'); return k == 'event' ? 0 : li.classList.contains('card-in-hand') ? 1 : 2; };
          fan.sort(function(a, b) { return rank(a) - rank(b) || lis.indexOf(a) - lis.indexOf(b); });
          // Zeile unter der Hand: Aktionskarten und Wartezeit der Berater*innen
          var desc = content.querySelector('.pinned-text-description'), cur = engine && engine.state, scene = cur && window.dendryUI.game.scenes[cur.sceneId];
          // zwei Leisten (game.css): Aktionskarten unter den Stapeln, Wartezeit der Berater*innen nur, solange sie warten (unten rechts)
          if (desc && scene) {
              var timer = cur.qualities.advisor_action_timer || 0, decks = content.querySelector('ul.decks');
              desc.textContent = timer > 0 ? 'Berater in ' + timer + (timer == 1 ? ' Monat' : ' Monaten') : '';
              if (decks) {
                  var info = decks.querySelector('.deck-info') || decks.appendChild(document.createElement('li'));
                  info.className = 'deck-info';
                  info.setAttribute('data-tip', '<p>Jede Aktionskarte kostet einen Monat. Eventkarten kosten keinen, müssen aber vor dem Monatswechsel gespielt werden.</p>');
                  info.textContent = ((cur.currentHands[cur.sceneId] || []).length) + ' von ' + scene.maxCards + ' Aktionskarten';
              }
          }
          [resting, fan].forEach(function(group, g) {
              group.forEach(function(li, i) {
                  li.style.setProperty('--o', i - (group.length - 1) / 2); // Abstand zur Mitte des Fächers
                  li.style.zIndex = i + 1 + g * resting.length;
              });
          });
      }
      if (hand && engine && engine.state) window.markCardCosts(content); // Kostenmarken auf den Handkarten (Lageleiste)
      document.body.classList.toggle('has-resting', resting.length > 0);
      document.body.style.setProperty('--rest-n', resting.length);
      if (hand) flyBack(content); // erst hier: has-resting verschiebt die Hand
      var sceneId = engine && engine.state && engine.state.sceneId ? String(engine.state.sceneId) : '';
      // Hauptmenü und Vorspiel (Einleitung, Parteiwahl, Chronik, Ende der Ampel) im Vollbild ohne Seitenleiste (game.css „Hauptmenü“)
      var titel = /^root\.start_menu/.test(sceneId);
      document.body.classList.toggle('titelbild', titel);
      document.body.classList.toggle('vorspiel', titel || !!(engine && engine.state &&
          (!engine.state.qualities.started || !engine.state.qualities.ampel_aus_seen || /^ampel_aus/.test(sceneId))));
      if (hand || titel) content.removeAttribute('data-kat'); else setRubrik(content, sceneId, engine && engine.state && engine.state.qualities);
      if (playedCard && sceneId.split('.')[0] != playedCard.id.split('.')[0]) playedCard = null;
      // Eventkarten, die das Monatsende erzwingt (post_event.cards_choice), liegen genauso links wie ausgespielte
      var topId = sceneId.split('.')[0], top = scenes && scenes[topId];
      if (!playedCard && top && top.tags && top.tags.indexOf('eventkarte') >= 0)
          playedCard = {id: topId, title: top.title || '', img: top.cardImage || ''};
      if (engine && engine.state && engine.state.qualities.debug_autoplay > (engine.state.qualities.time || 0) && !debugBusy) {
          debugBusy = true;
          setTimeout(debugStep, 0);
      }
      // „Zurück auf die Hand“ (Dez. 2026): einheitlich als Knopf unten rechts statt als Auswahlpunkt. Die Zurück-Optionen der Szenen
      // (easy_discard, cancel_advisor_action, „Zurück“ bei Beratern und Kabinett) verschwinden aus der Liste und laufen über den
      // Knopf. Solange auf einer frisch ausgespielten Karte nichts gewählt ist, stellt er den Spielstand vor dem Ausspielen her.
      if (hand) backState = null;
      var backChoice = null;
      if (engine && engine.state && content.querySelector('ul.choices')) {
          var adv = !!(top && top.tags && top.tags.indexOf('advisor') >= 0);
          (engine.getCurrentChoices() || []).forEach(function(c, i) {
              if (!(/^(easy_discard|cancel_advisor_action)$/.test(c.id) || (adv && (c.id == 'cabinet.back' || (c.id == 'root' && c.title == 'Zurück'))))) return;
              var ca = content.querySelector('ul.choices a[data-choice="' + i + '"]');
              if (!ca) return;
              ca.parentNode.style.display = 'none';
              if (backChoice === null) backChoice = i;
          });
      }
      // Seiten ohne new-page hängen an: ein Knopf, der nicht mehr am Ende steht, gehört zur vorigen Seite
      var oldBack = content.querySelector('.zurueck-hand'), wantBack = !!backState || backChoice !== null;
      if (oldBack && (!wantBack || oldBack !== content.lastElementChild)) oldBack.remove();
      if (wantBack && !content.querySelector('.zurueck-hand')) {
          var back = document.createElement('p'), link = document.createElement('a');
          back.className = 'zurueck-hand';
          link.href = '#';
          link.textContent = 'Zurück auf die Hand';
          link.addEventListener('click', function(ev) {
              ev.preventDefault();
              var pc = document.querySelector('#played_card .card');
              returning = pc && playedCard ? {id: playedCard.id, el: pc.cloneNode(true), rect: pc.getBoundingClientRect()} : null;
              var saved = backState;
              backState = null;
              playedCard = null;
              if (saved) engine.setState(JSON.parse(saved.json));
              else engine.choose(backChoice);
          });
          back.appendChild(link);
          content.appendChild(back);
      }
      var box = document.getElementById('played_card');
      if (!box) return;
      var key = playedCard ? playedCard.id : '';
      if (box.getAttribute('data-card') == key) return;
      box.setAttribute('data-card', key);
      box.innerHTML = '';
      if (!playedCard) return;
      var card = document.createElement('div');
      card.className = 'card played';
      if (kartenArt(playedCard.id)) card.setAttribute('data-kat', kartenArt(playedCard.id));
      if (playedCard.img) {
          var im = document.createElement('img');
          im.className = 'card-img';
          im.src = playedCard.img;
          im.alt = '';
          card.appendChild(im);
      }
      var t = document.createElement('span');
      t.className = 'card-title';
      t.textContent = playedCard.title;
      card.appendChild(t);
      box.appendChild(card);
      // Ausspielen: Karte fliegt aus der Hand an ihren Platz und wächst, der Kartenart-Rahmen blendet dabei aus, dann klappt der Text auf
      var from = playedCard.from;
      playedCard.from = null;
      if (!from || reducedMotion()) return;
      var to = card.getBoundingClientRect(), fly = 650;
      var start = 'translate(' + (from.x - to.left - to.width / 2) + 'px,' + (from.y - to.top - to.height / 2) + 'px) rotate(' + from.rot + 'deg) scale(' + (from.w / card.offsetWidth) + ')';
      card.animate([
          {transform: start, borderColor: playedCard.kat, borderWidth: '3px'},
          {transform: 'none'}
      ], {duration: fly, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'backwards'});
      content.animate([
          {opacity: 0, clipPath: 'inset(0 100% 0 0)'},
          {opacity: 1, clipPath: 'inset(0 0 0 0)'}
      ], {duration: 450, delay: fly, easing: 'ease-out', fill: 'backwards'});
  };

  // Party-specific pictures (card-image/face-image know no conditions): shared scenes name the SPD picture,
  // in the Linke game it is swapped for the Linke counterpart. Content-heavy cards have their own Linke file instead.
  window.PARTY_IMAGES = {
      'img/ortsverein.jpg': 'img/linke_infostand.jpg',
      'img/parteitag.jpg': 'img/linke_parteitag.jpg',
      'img/volkspartei.jpg': 'img/karl_liebknecht_haus.jpg',
      'img/spd_fraktion.jpg': 'img/linke_fraktion.jpg'
  };
  window.applyPartyImages = function(player) {
      player = player || 'spd';
      if (window._imagesParty === player) return;
      window._imagesParty = player;
      var scenes = dendryUI.game.scenes;
      for (var id in scenes) {
          ['cardImage', 'faceImage'].forEach(function(k) {
              var img = scenes[id]['_spd_' + k] || scenes[id][k];
              if (!img || !window.PARTY_IMAGES[img]) return;
              scenes[id]['_spd_' + k] = img;
              scenes[id][k] = player == 'linke' ? window.PARTY_IMAGES[img] : img;
          });
      }
  };

  // Kosten einer Karte (Dez. 2026) für die Marke auf der Handkarte: billigster und teuerster Weg durch die Karte in Parteiressourcen
  // und politischem Kapital, gelesen aus on-arrival (resources -= n, budget -= n) aller Szenen auf dem Weg: sichtbare Optionen,
  // Unterszenen und go-to, auch in eine andere Karte (Parteiorganisationen -> Medien). Zurück-Optionen und root zählen nicht.
  // Kosten als Zahl (resources -= 2) oder als Wert einer anderen Quality (budget -= nationalize_budget, aktueller Stand)
  var COST_RE = /Q\['(resources|budget)'\] = \(Q\['\1'\] \|\| 0\) - (?:(\d+(?:\.\d+)?)|\(Q\['(\w+)'\] \|\| 0\))/g;
  var COST_SKIP = /^(easy_discard|cancel_advisor_action|return|root|main)$/;
  function sceneCost(sc) {
      var c = {resources: 0, budget: 0};
      var Q = dendryUI.dendryEngine.state.qualities;
      (sc.onArrival || []).forEach(function(f) {
          String(f).replace(COST_RE, function(_, q, n, v) { c[q] += n !== undefined ? +n : Math.max(0, +Q[v] || 0); });
      });
      return c;
  }
  function cardCost(id, seen) {
      var scenes = dendryUI.game.scenes, sc = scenes[id], c = sc ? sceneCost(sc) : {resources: 0, budget: 0};
      var out = {resources: [c.resources, c.resources], budget: [c.budget, c.budget]};
      seen = seen || {};
      if (!sc || seen[id] || Object.keys(seen).length > 40) return out;
      seen[id] = true;
      // go-to springt sofort weiter (Alternativen je nach Bedingung), sonst die sichtbaren Optionen
      var next = [];
      if (sc.goTo && sc.goTo.length) next = sc.goTo.map(function(g) { return g.id; });
      else {
          var ids = {};
          (sc.options || []).forEach(function(o) { if (o.id && o.id.charAt(0) == '@') ids[o.id.slice(1)] = true; });
          next = Object.keys(dendryUI.dendryEngine.__filterViewable(ids));
      }
      next = next.filter(function(n) { return n && scenes[n] && !COST_SKIP.test(n) && !seen[n]; });
      next.forEach(function(n, i) {
          var sub = cardCost(n, Object.assign({}, seen));
          ['resources', 'budget'].forEach(function(q) {
              out[q][0] = i ? Math.min(out[q][0], c[q] + sub[q][0]) : c[q] + sub[q][0];
              out[q][1] = i ? Math.max(out[q][1], c[q] + sub[q][1]) : c[q] + sub[q][1];
          });
      });
      // Optionen, die zurück auf die Hand führen, sind ein kostenloser Weg
      if (!(sc.goTo && sc.goTo.length) && (sc.options || []).some(function(o) { return COST_SKIP.test(String(o.id).slice(1)); }) && next.length)
          ['resources', 'budget'].forEach(function(q) { out[q][0] = Math.min(out[q][0], c[q]); });
      return out;
  }
  // Marke oben rechts auf der Handkarte: höchste Kosten je Ressource; rot, wenn die Ressource dafür nicht reicht
  window.markCardCosts = function(content) {
      var Q = dendryUI.dendryEngine.state.qualities;
      content.querySelectorAll('ul.hand > li > a.card[card-id], ul.pinned-cards > li > a.card[card-id]').forEach(function(a) {
          var li = a.parentNode;
          if (li.getAttribute('data-kat') == 'event' || a.hasAttribute('data-cost')) return;
          a.setAttribute('data-cost', '');
          var cost = cardCost(a.getAttribute('card-id')), parts = [], knapp = false, tip = [];
          ['resources', 'budget'].forEach(function(q) {
              var lo = cost[q][0], hi = cost[q][1];
              if (hi <= 0) return;
              var miss = (Q[q] || 0) < hi;
              knapp = knapp || miss;
              parts.push('<span class="cc_teil' + (miss ? ' knapp' : '') + '">' + LAGE_ICON[q] + hi + '</span>');
              tip.push(LAGE_NAME[q] + ': ' + (lo == hi ? hi : lo + ' bis ' + hi) + (miss ? ' (du hast ' + (Q[q] || 0) + ')' : ''));
          });
          if (!parts.length) return;
          var chip = document.createElement('span');
          chip.className = 'card-cost' + (knapp ? ' knapp' : '');
          chip.setAttribute('aria-label', 'Kosten: ' + tip.join('; '));
          chip.innerHTML = parts.join('');
          a.appendChild(chip);
      });
  };
}());
