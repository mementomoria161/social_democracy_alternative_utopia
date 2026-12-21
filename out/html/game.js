(function() {
  var game;
  var ui;

  var DateOptions = {hour: 'numeric',
                 minute: 'numeric',
                 second: 'numeric',
                 year: 'numeric',
                 month: 'short',
                 day: 'numeric' };

  var main = function(dendryUI) {
    ui = dendryUI;
    game = ui.game;
    // Ordner starten geschlossen, kein Reiter ist gewählt (game.css „Seitenleiste als Ordnerreihe“)
    if (window.matchMedia('(min-width: 1024px)').matches) {
        document.body.classList.add('ordner-zu');
        document.getElementById('main_tab').classList.remove('active');
    }

    // Zentrale Zahlenformatierung für alle `[+ wert +]`-Einfügungen in Szenentexten.
    // Die Engine ruft ohne Anzeigeformat `value.toString()` auf und liefert dann
    // Fließkomma-Rauschen wie 68.39999999999999. Hier: Kommazahlen auf eine
    // Nachkommastelle runden, deutsches Komma, echtes Minuszeichen. Ganze Zahlen
    // und Texte bleiben unverändert; Einfügungen mit eigenem Format (`: month` usw.)
    // laufen weiter über die Engine. Der Haken sitzt am Prototyp, gilt also auch
    // für Engines, die beim Laden eines Spielstands neu entstehen.
    window.formatNumberDE = function(value) {
      if (typeof value !== 'number' || !isFinite(value) || Math.floor(value) === value) {
        return String(value);
      }
      var r = Math.round(Math.abs(value) * 10) / 10;
      if (r === 0 && value !== 0) { r = Math.round(Math.abs(value) * 100) / 100; } // sehr kleine Werte nicht zu 0 runden
      var s = String(r).replace('.', ',');
      return (value < 0 && r !== 0 ? '−' : '') + s;
    };
    var enginePrototype = Object.getPrototypeOf(ui.dendryEngine);
    var origEvaluate = enginePrototype._evaluateStateDependencies;
    var origQDisplay = enginePrototype._getQDisplay;
    enginePrototype._evaluateStateDependencies = function(defs) {
      return origEvaluate.call(this, defs.map(function(d) {
        return (d.type === 'insert' && !d.qdisplay) ? Object.assign({}, d, {qdisplay: '__number_de'}) : d;
      }));
    };
    enginePrototype._getQDisplay = function(value, qDisplayId) {
      if (qDisplayId === '__number_de') { return window.formatNumberDE(value); }
      return origQDisplay.apply(this, arguments);
    };

    // Engine-Texte (dendrynexus) ins Deutsche übertragen. Die Engine liegt in node_modules (nicht im Repo), deshalb
    // wird hier übersetzt statt dort geändert. Alle Strings: 'Continue...' (engine.js, Standardauswahl, wenn eine Szene
    // keine wählbare Option hat), 'Game Over (reload to read again)' (ui/browser.js). Die Dialoge zum Speichern und Laden
    // übersetzt window.onload weiter unten.
    var ENGINE_CHOICE_DE = {'Continue...': 'Weiter'};
    var origDisplayChoices = ui.displayChoices;
    ui.displayChoices = function(choices) {
      return origDisplayChoices.call(this, (choices || []).map(function(c) {
        return ENGINE_CHOICE_DE[c.title] ? Object.assign({}, c, {title: ENGINE_CHOICE_DE[c.title]}) : c;
      }));
    };
    ui.getGameOverMsg = function() { return 'Ende des Spiels (zum erneuten Lesen die Seite neu laden)'; };
    // Die Seite scrollt nicht mehr (game.css „Layout“), nur die Spielfläche: dort zur Lesemarke springen
    // statt html/body zu scrollen wie die Engine (ui/browser.js endOutput).
    ui.endOutput = function() {
      var stage = $('#stage'), marker = $('#read-marker');
      if (!stage.length) return;
      var top = marker.length ? marker.offset().top - stage.offset().top + stage.scrollTop() : 0;
      // neue Szene ohne alten Text davor: ganz nach oben, damit die gespielte Karte sichtbar bleibt
      if (marker.length && marker.offset().top - $('#content').offset().top < 100) top = 0;
      stage.stop().animate({scrollTop: top}, this.animate ? this.fade_time : 0);
    };
  };

  // Tablet und Handy: Umschalter unten zwischen Infos (Seitenleiste) und Handlungen (Spielfläche)
  window.setMobileView = function(view) {
    document.body.classList.toggle('view-info', view == 'info');
    document.getElementById('toggle_info').setAttribute('aria-pressed', view == 'info');
    document.getElementById('toggle_play').setAttribute('aria-pressed', view != 'info');
  };

  var TITLE = "Social Democracy: An Alternate History" + '_' + "Autumn Chen";

  // the url is a link to game.json
  // test url: https://aucchen.github.io/social_democracy_mods/v0.1.json
  // TODO; 
  window.loadMod = function(url) {
      ui.loadGame(url);
  };

  // save/load buttons
  window.updateSaveButtons = function() {
      if (window.dendryUI.language && window.dendryUI.language == "de") {
          for (var element of document.getElementsByClassName("save_button")) {
              if (element.textContent == "Save") {
                  element.textContent = "Speichern";
              } else if (element.textContent == "Load") {
                  element.textContent = "Laden";
              }
          } 
      }
      else {
          for (var element of document.getElementsByClassName("save_button")) {
              if (element.textContent == "Speichern") {
                  element.textContent = "Save";
              } else if (element.textContent == "Laden") {
                  element.textContent = "Load";
              }
          }
      }
  };

  window.onSave = function() {
      window.updateSaveButtons();
  };

  window.onPopulateSaveSlots = function() {
      window.updateSaveButtons();
  };

  window.showMods = function() {
    window.hideOptions();
    if (window.dendryUI.dendryEngine.state.sceneId.startsWith('mod_loader')) {
        window.dendryUI.dendryEngine.goToScene('backSpecialScene');
    } else {
        window.dendryUI.dendryEngine.goToScene('mod_loader');
    }
  };

  // TODO: update audio displays
  window.updateAudio = function(song) {
      var now_playing = document.getElementById('currently_playing');
      if (song) {
          var a = song.split('/');
          now_playing.textContent = a[a.length-1];
      } else {
          var s = window.dendryUI.currentAudioURL;
          var a = s.split('/');
          now_playing.textContent = a[a.length-1];
      }
  };

  // sets the volume
  window.setVolume = function(volume) {
      if (window.dendryUI.currentAudio) {
          window.dendryUI.volume = volume/100;
          window.dendryUI.currentAudio.volume = volume/100;
      }
  };

  // go to the next song - this just sets the time to 9999 lol.
  window.shuffle = function() {
      if (window.dendryUI.currentAudio) {
          window.dendryUI.currentAudio.currentTime = 9999;
      }
  };

  // toggles pause or play of music
  window.togglePausePlay = function() {
      if (window.dendryUI.currentAudio) {
          if (window.dendryUI.currentAudio.paused) {
            window.dendryUI.currentAudio.play();
            document.getElementById('pause-button-image').style.display = "inline";
            document.getElementById('play-button-image').style.display = "none";
            document.getElementById('pause-button');
            document.getElementById('pause-button-text').textContent = "Pause";
          } else {
            window.dendryUI.currentAudio.pause();
            document.getElementById('play-button-image').style.display = "inline";
            document.getElementById('pause-button-image').style.display = "none";
            document.getElementById('pause-button-text').textContent = "Abspielen";
          }
      }
  };
  
  window.showOptions = function() {
      var save_element = document.getElementById('options');
      window.populateOptions();
      save_element.style.display = "block";
      if (!save_element.onclick) {
          save_element.onclick = function(evt) {
              var target = evt.target;
              var save_element = document.getElementById('options');
              if (target == save_element) {
                  window.hideOptions();
              }
          };
      }
  };

  window.hideOptions = function() {
      var save_element = document.getElementById('options');
      save_element.style.display = "none";
  };

  // Fächer der Kopfleiste (Dez. 2026): Einstellungen ('options') und Speichern/Laden ('save'). Die Symbole schalten ihr Fach um,
  // es ist immer höchstens eines offen; null schließt alle. Offen heißt style.display = block (so setzt es auch die Engine).
  window.kopfFachOffen = function() {
      return ['options', 'save'].some(function(id) { var el = document.getElementById(id); return el && el.style.display == 'block'; });
  };
  window.kopfFach = function(id) {
      var war = id && document.getElementById(id).style.display == 'block';
      window.hideOptions();
      window.dendryUI.hideSaveSlots();
      if (war || !id) return;
      if (id == 'options') window.showOptions(); else window.dendryUI.showSaveSlots();
  };

  window.disableBg = function() {
      window.dendryUI.disable_bg = true;
      document.body.style.backgroundImage = 'none';
      window.dendryUI.saveSettings();
  };

  window.enableBg = function() {
      window.dendryUI.disable_bg = false;
      window.dendryUI.setBg(window.dendryUI.dendryEngine.state.bg);
      window.dendryUI.saveSettings();
  };

  window.disableAnimate = function() {
      window.dendryUI.animate = false;
      window.dendryUI.saveSettings();
  };

  window.enableAnimate = function() {
      window.dendryUI.animate = true;
      window.dendryUI.saveSettings();
  };

  window.disableAnimateBg = function() {
      window.dendryUI.animate_bg = false;
      window.dendryUI.saveSettings();
  };

  window.enableAnimateBg = function() {
      window.dendryUI.animate_bg = true;
      window.dendryUI.saveSettings();
  };

  window.disableAudio = function() {
      window.dendryUI.toggle_audio(false);
      window.dendryUI.saveSettings();
  };

  window.enableAudio = function() {
      window.dendryUI.toggle_audio(true);
      window.dendryUI.saveSettings();
  };

  window.enableImages = function() {
      window.dendryUI.show_portraits = true;
      window.dendryUI.saveSettings();
  };

  window.disableImages = function() {
      window.dendryUI.show_portraits = false;
      window.dendryUI.saveSettings();
  };

  window.enableLightMode = function() {
      window.dendryUI.dark_mode = false;
      document.body.classList.remove('dark-mode');
      window.dendryUI.saveSettings();
  };
  window.enableDarkMode = function() {
      window.dendryUI.dark_mode = true;
      document.body.classList.add('dark-mode');
      window.dendryUI.saveSettings();
  };

  // populates the checkboxes in the options view
  window.populateOptions = function() {
    var disable_bg = window.dendryUI.disable_bg;
    var animate = window.dendryUI.animate;
    var disable_audio = window.dendryUI.disable_audio;
    var show_portraits = window.dendryUI.show_portraits;
    if (disable_bg) {
        $('#backgrounds_no')[0].checked = true;
    } else {
        $('#backgrounds_yes')[0].checked = true;
    }
    if (animate) {
        $('#animate_yes')[0].checked = true;
    } else {
        $('#animate_no')[0].checked = true;
    }
    if (disable_audio) {
        $('#audio_no')[0].checked = true;
    } else {
        $('#audio_yes')[0].checked = true;
    }
    if (show_portraits) {
        $('#images_yes')[0].checked = true;
    } else {
        $('#images_no')[0].checked = true;
    }
    if (window.dendryUI.dark_mode) {
        $('#dark_mode')[0].checked = true;
    } else {
        $('#light_mode')[0].checked = true;
    }
  };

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
  var reducedMotion = function() { return !document.body.animate || window.matchMedia('(prefers-reduced-motion: reduce)').matches; };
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
          var id = a.getAttribute('card-id'), t = (scenes && scenes[id] && scenes[id].tags) || [];
          var has = function(x) { return t.indexOf(x) >= 0; };
          var kat = has('eventkarte') ? 'event' :
              (has('advisor') || id == 'shuffle_leadership_pinned') ? 'berater' :
              (has('govt_affairs') || /\.govt$/.test(id)) ? 'regierung' : (has('party_affairs') || /\.party$/.test(id)) ? 'partei' : '';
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


  
  // This function allows you to modify the text before it's displayed.
  // E.g. wrapping chat-like messages in spans.
  window.displayText = function(text) {
      return text;
  };

  // This function allows you to do something in response to signals.
  window.handleSignal = function(signal, event, scene_id) {
  };
  
  // This function runs on a new page. Right now, this auto-saves.
  window.onNewPage = function() {
    var scene = window.dendryUI.dendryEngine.state.sceneId;
    if (scene != 'root' && !window.justLoaded) {
        window.dendryUI.autosave();
    }
    if (window.justLoaded) {
        window.justLoaded = false;
    }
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

  // TODO: have some code for tabbed sidebar browsing.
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

  // Wirtschafts-Reiter (Durchgang 4.4)
  // Reale Jahreswerte vor dem Spielstart: Arbeitslosenquote der Bundesagentur für Arbeit (Jahresdurchschnitt, bezogen auf alle
  // zivilen Erwerbspersonen), Verbraucherpreisindex (Destatis, Veränderung zum Vorjahr), BIP preisbereinigt (Destatis:
  // 2019-2022 Pressemitteilung Nr. 017 vom 15.01.2026, 2023/2024 Inlandsprodukt-Tabelle Stand 30.09.2026 nach der Sommerrevision 2026).
  var REAL_ECON = [
      // Jahr, Arbeitslosenquote, Inflation, Wachstum
      [2019, 5.0, 1.4, 1.0], [2020, 5.9, 0.5, -4.1], [2021, 5.7, 3.1, 3.9],
      [2022, 5.3, 6.9, 1.8], [2023, 5.7, 5.9, -1.0], [2024, 6.0, 2.2, 0.0]
  ].map(function(r) {
      return {'date': new Date(r[0], 6, 1), 'unemployment': r[1], 'inflation': r[2], 'growth': r[3], 'real': true};
  });
  var GAME_START = new Date(2024, 10, 6);
  // Bundestagswahlen vor dem Spielstart, Zweitstimmen in % (Bundeswahlleiterin, endgültige Ergebnisse 2017 und 2021); Wahlmarken im Umfrageverlauf
  var REAL_ELECTIONS = [
      {'date': new Date(2017, 8, 24), 'union': 32.9, 'spd': 20.5, 'afd': 12.6, 'fdp': 10.7, 'linke': 9.2, 'gruene': 8.9, 'other': 5.2},
      {'date': new Date(2021, 8, 26), 'spd': 25.7, 'union': 24.1, 'gruene': 14.8, 'fdp': 11.5, 'afd': 10.3, 'linke': 4.9, 'other': 8.7}
  ];
  // Reihenfolge wie SECTORS in post_event (dort Modell und Quellen der Anteile). share = Anteil an der Bruttowertschöpfung 2024 in %,
  // jobs = Erwerbstätige 2024 in Tausend (Destatis, Arbeitnehmer und Erwerbstätige nach Wirtschaftsbereichen, Stand 18.08.2026;
  // Energie = Produzierendes Gewerbe ohne Bau minus Verarbeitendes Gewerbe; Öffentliche und Sonstige Dienstleister geschätzt aufgeteilt).
  // group = Farbgruppe in der Zusammensetzung (höchstens acht Farben, der Rest als „Übrige“).
  var ECON_SECTORS = [
      {id: 'industrie', name: 'Industrie', share: 19.9, jobs: 7415, group: 0,
       text: 'Verarbeitendes Gewerbe: Fahrzeugbau, Maschinenbau, Chemie und Pharma, Metall und Elektro. Exportabhängig und konjunkturempfindlich; belastet durch hohe Energiepreise, Konkurrenz aus China und den Umbruch zum Elektroauto.'},
      {id: 'energie', name: 'Energie, Wasser, Bergbau', share: 3.5, jobs: 649, group: 7,
       text: 'Energie- und Wasserversorgung, Entsorgung, Bergbau. Wächst mit dem Ausbau von Netzen und erneuerbaren Energien.'},
      {id: 'bau', name: 'Baugewerbe', share: 5.1, jobs: 2613, group: 1,
       text: 'Hoch- und Tiefbau, Ausbaugewerbe. Seit dem Zinsanstieg 2022 im Abschwung; öffentliche Investitionen und Wohnungsbau beleben ihn.'},
      {id: 'handel', name: 'Handel, Verkehr, Gastgewerbe', share: 16.3, jobs: 10079, group: 2,
       text: 'Einzel- und Großhandel, Logistik, Verkehr, Hotels und Gaststätten. Hängt am privaten Konsum und an den Reallöhnen.'},
      {id: 'ikt', name: 'Information und Kommunikation', share: 4.9, jobs: 1572, group: 6,
       text: 'Software, IT-Dienste, Telekommunikation, Verlage und Medien. Wächst strukturell durch die Digitalisierung.'},
      {id: 'finanzen', name: 'Finanzen und Versicherungen', share: 3.7, jobs: 1086, group: 7,
       text: 'Banken und Versicherungen; anfällig für Finanzkrisen.'},
      {id: 'wohnen', name: 'Grundstücks- und Wohnungswesen', share: 10.6, jobs: 523, group: 4,
       text: 'Vermietung und Immobilienwirtschaft, einschließlich des selbst genutzten Wohneigentums (unterstellte Mieten). Wenige Beschäftigte, kaum konjunkturabhängig.'},
      {id: 'dienste', name: 'Unternehmensdienstleister', share: 11.5, jobs: 6248, group: 5,
       text: 'Beratung, Recht und Steuern, Ingenieurbüros, Forschung, Werbung, Zeitarbeit, Gebäudereinigung. Folgt der Industrie und der Konjunktur.'},
      {id: 'oeffentlich', name: 'Öffentliche Dienste, Erziehung, Gesundheit', share: 19.7, jobs: 11900, group: 3,
       text: 'Verwaltung, Verteidigung, Schulen und Kitas, Krankenhäuser und Pflege. Wächst mit der alternden Gesellschaft und kaum abhängig von der Konjunktur.'},
      {id: 'sonstige', name: 'Sonstige Dienstleister', share: 3.9, jobs: 3310, group: 7,
       text: 'Kunst, Kultur, Sport, Vereine, Friseure und andere persönliche Dienstleistungen.'},
      {id: 'agrar', name: 'Land- und Forstwirtschaft', share: 0.9, jobs: 565, group: 7,
       text: 'Landwirtschaft, Forstwirtschaft und Fischerei.'}
  ];
  var ECON_GROUPS = ['Industrie', 'Bau', 'Handel, Verkehr, Gastgewerbe', 'Öffentliche Dienste, Erziehung, Gesundheit',
                     'Grundstücks- und Wohnungswesen', 'Unternehmensdienstleister', 'Information und Kommunikation',
                     'Übrige (Energie, Finanzen, Landwirtschaft, Sonstige)'];
  // [Feld, Name, Farbe, steigend ist gut]
  var ECON_LINES = [['growth', 'Wachstum', '--viz-s1', true], ['unemployment', 'Arbeitslose', '--viz-s2', false], ['inflation', 'Inflation', '--viz-s3', false]];
  var econNum = function(x, digits) {
      return (x < 0 ? '−' : '') + Math.abs(x).toFixed(digits === undefined ? 1 : digits).replace('.', ',');
  };
  var econDate = function(d) { return d3.timeFormat('%b %Y')(new Date(d)); };
  window.econOpen = {};
  window.econFocus = null; // hervorgehobene Reihe im Verlauf (Klick auf eine Kachel)
  window.drawEconomy = function() {
      var box = document.getElementById('econ_view');
      var Q = dendryUI.dendryEngine.state.qualities;
      if (!box || !window.d3 || Q.year === undefined) return;
      var now = {'date': new Date(Q.year, Q.month - 1), 'unemployment': Q.unemployed || 0, 'inflation': Q.inflation || 0,
                 'growth': Q.economic_growth || 0, 'budget': Q.budget || 0};
      var records = (Q.economic_records || []).filter(function(r) {
          return new Date(r.date).getTime() != now.date.getTime();
      });
      var game = records.concat([now]);

      var data = REAL_ECON.concat(game);
      // Kennzahlen als Liste wie die Bundestagsliste im Reiter Regierung: Kästchen (Farbe der Linie), Name, Wert, Veränderung zum
      // Wert vor etwa einem Jahr; Klick hebt die Reihe im Verlauf hervor
      var yearAgo = new Date(now.date.getFullYear() - 1, now.date.getMonth());
      var before = data.reduce(function(a, d) { return Math.abs(new Date(d.date) - yearAgo) < Math.abs(new Date(a.date) - yearAgo) ? d : a; });
      var html = '<table class="gov_table poll_list econ_list">' + ECON_LINES.map(function(l) {
          var v = now[l[0]], delta = v - before[l[0]], flat = Math.abs(delta) < 0.05;
          var mood = flat ? '' : (delta > 0) == l[3] ? ' good' : ' bad';
          var sel = window.econFocus == l[0];
          return '<tr tabindex="0"' + (window.econFocus && !sel ? ' class="dim"' : '') + ' aria-pressed="' + sel + '"' +
              ' onclick="window.econFocus = ' + (sel ? 'null' : '\'' + l[0] + '\'') + '; window.drawEconomy();"' +
              ' onkeydown="if (event.key == \'Enter\') this.click();">' +
              '<td><span class="box" style="background-color:var(' + l[2] + ')"></span></td><td>' + l[1] + '</td>' +
              '<td style="text-align:right">' + econNum(v) + ' %</td>' +
              '<td class="econ_delta' + mood + '">' + (flat ? '±' : delta > 0 ? '▲ ' : '▼ ') + econNum(Math.abs(delta)) + ' Pkt.</td></tr>';
      }).join('') + '</table><p class="viz_note">Veränderung zum Vorjahr</p><div id="econ_graph" class="viz_card"></div>';

      // Sektoren: schlichte Listen wie die Parteien im Reiter Regierung
      var started = Q.sector_value && Q.sector_value.length == ECON_SECTORS.length;
      var values = started ? Q.sector_value : ECON_SECTORS.map(function(s) { return s.share * 39.796; });
      var rates = started ? Q.sector_growth : ECON_SECTORS.map(function() { return null; });
      var vTotal = values.reduce(function(a, b) { return a + b; }, 0);
      var rows = ECON_SECTORS.map(function(s, i) {
          var start = s.share * 39.796;
          return {s: s, share: 100 * values[i] / vTotal, rate: rates[i], jobs: s.jobs * (1 + 0.5 * (values[i] / start - 1))};
      });
      var jTotal = rows.reduce(function(a, r) { return a + r.jobs; }, 0);
      rows.forEach(function(r) { r.jobShare = 100 * r.jobs / jTotal; });
      var VIEWS = [['rate', 'Wachstum', true], ['share', 'Wertschöpfung', false], ['jobShare', 'Beschäftigte', false]];
      var view = VIEWS.filter(function(v) { return v[0] == window.econView; })[0] || VIEWS[0];
      var key = view[0], diverging = view[2];
      var fmt = function(v) { return v === null || v === undefined ? '–' : (diverging && v > 0 ? '+' : '') + econNum(v) + ' %'; };
      var maxV = Math.max(diverging ? 3 : 1, d3.max(rows, function(r) { return Math.abs(r[key] || 0); }));
      // eigener Abschnitt „Wirtschaftsbereiche“ (Pille, status.scene.dry); ältere Szenenstände: unter dem Verlauf
      var secBox = document.getElementById('econ_sectors_view');
      // Ansicht (Wachstum, Wertschöpfung, Beschäftigte) wählen die Pillen des Ordners (SEC_SUB)
      var sec = '';
      var pie = null;
      if (diverging) {
          // Wachstum: Balken nach beiden Seiten
          sec += rows.slice().sort(function(a, b) { return (b[key] || 0) - (a[key] || 0); }).map(function(r) {
              var v = r[key] || 0, w = 100 * Math.abs(v) / maxV / 2;
              return '<div class="viz_row"><span class="viz_row_name">' + r.s.name + '</span><span class="viz_row_val">' + fmt(r[key]) + '</span>' +
                  '<span class="viz_track diverging"><span class="' + (v < 0 ? 'neg' : 'pos') + '" style="width:' + w + '%"></span></span></div>';
          }).join('');
      } else {
          // Anteile (Wertschöpfung, Beschäftigte) ergeben zusammen 100 %: Kreisdiagramm nach den acht Farbgruppen (ECON_GROUPS),
          // die kleinen Bereiche zusammen als „Übrige“; die einzelnen Bereiche im Tooltip
          var GC = ['--viz-s1', '--viz-s2', '--viz-s3', '--viz-s4', '--viz-s5', '--viz-s6', '--viz-s7', '--viz-other'];
          pie = ECON_GROUPS.map(function(name, g) {
              var members = rows.filter(function(r) { return r.s.group == g; });
              return {name: g == 7 ? 'Übrige' : name, full: name, color: GC[g], v: members.reduce(function(a, r) { return a + r[key]; }, 0),
                      tip: members.map(function(r) { return r.s.name + ' ' + econNum(r[key]) + ' %'; }).join(', ')};
          });
          var other = pie.pop();
          pie.sort(function(a, b) { return b.v - a.v; }).push(other);
          sec += '<div class="hh_panel econ_pie"><svg id="econ_pie" class="kl_ring" width="200" height="200" role="img" aria-label="' +
              view[1] + ' nach Wirtschaftsbereichen"></svg><div class="kl_ringlegend">' + pie.map(function(d) {
                  return '<div class="kl_leg" title="' + grpEsc(d.tip) + '"><span class="econ_swatch" style="background:var(' + d.color + ')"></span>' +
                      '<span class="kl_leg_name">' + d.name + '</span><span class="kl_leg_val">' + econNum(d.v) + ' %</span></div>';
              }).join('') + '</div></div>' +
              '<p class="poll_note">' + (key == 'share' ? 'Anteile an der Bruttowertschöpfung' : 'Anteile an den Erwerbstätigen (' +
              econNum(jTotal / 1000) + ' Mio.)') + '; Übrige: ' + other.tip + '.</p>';
      }
      if (secBox) secBox.innerHTML = sec; else html += '<div class="viz_card"><h1>Wirtschaftsbereiche</h1>' + sec + '</div>';
      box.innerHTML = html;
      if (pie) {
          var R = 96, g0 = d3.select('#econ_pie').append('g').attr('transform', 'translate(100,100)');
          g0.selectAll(null).data(d3.pie().sort(null)(pie.map(function(d) { return Math.max(0, d.v); }))).enter().append('path')
              .attr('class', 'kl_arc').style('fill', function(d, k) { return 'var(' + pie[k].color + ')'; })
              .attr('d', d3.arc().innerRadius(0).outerRadius(R))
              .append('title').text(function(d, k) { return pie[k].full + ': ' + econNum(pie[k].v) + ' % (' + pie[k].tip + ')'; });
      }

      // Liniendiagramm
      var time = function(d) { return new Date(d.date).getTime(); };
      var realTimes = {};
      REAL_ECON.forEach(function(d) { realTimes[time(d)] = true; });
      VIZ.line(document.getElementById('econ_graph'), {
          time: true, area: true, legend: false, focus: window.econFocus, label: 'Wachstum, Arbeitslosenquote und Inflation seit 2019',
          xDomain: [new Date(2019, 0, 1).getTime(), d3.max(data, time)],
          xFormat: function(t) { return d3.timeFormat('%Y')(new Date(t)); },
          title: function(t) { return realTimes[t] ? 'Jahr ' + new Date(t).getFullYear() : econDate(t); },
          value: function(v) { return econNum(v) + ' %'; },
          series: ECON_LINES.map(function(l) {
              return {key: l[0], name: l[1], color: 'var(' + l[2] + ')', points: data.map(function(d) { return [time(d), d[l[0]]]; })};
          })
      });
  };

  // Klima-Reiter in zwei Abschnitten: oben der Verlauf als Liniendiagramm mit fester Zeitachse 2020-2045 in drei Ansichten
  // (Emissionen gesamt, Emissionen aller Sektoren, Strommix), unten der aktuelle Stand (Ring der Emissionen nach Sektoren,
  // Ring des Strommixes; Energiepreise in fünf Stufen stehen im Status, drawEnergie). Daten und Modell: source/scenes/climate_data.scene.dry
  // (dendryUI.game.CLIM), Werte cl_* in den Qualities. Die beschlossenen Maßnahmen stehen auf der Karte „Klimaschutz und Energie“.
  // Reale Werte vor dem Spielstart (Jahresmittel, in der Jahresmitte eingezeichnet):
  // - Treibhausgase gesamt: CLIM.REAL (Umweltbundesamt).
  // - Haushaltsstrom 2020-2024: BDEW-Strompreisanalyse Dezember 2024 (31,81 / 32,16 / 37,91 / 45,73 / 40,92 ct/kWh, 3 500 kWh im Jahr).
  // - CO2-Preis Heizen und Tanken (BEHG): 2021 25, 2022 und 2023 je 30, 2024 45 Euro/t.
  // - Sektoren, Strommix, Gas und Industriestrom: real nur 2024 (Startwerte in CLIM).
  var KL_X0 = 2020, KL_X1 = 2045.5, KL_START = 2024 + 10 / 12;
  var KL_VIEWS = [['emis', 'Emissionen'], ['sek', 'Sektoren'], ['mix', 'Strommix']];
  // [Name, Einheit, Nachkommastellen, reale Jahreswerte]
  var HISTORY_KLIMA = Object.assign({haushaltsstrom: [], co2_national: [], sektoren: [], strommix: {}, eu_ets: [], gas_haushalte: [], industriestrom: [], geschaetzt: {}},
      window.HISTORY && window.HISTORY.klima);
  // geschätzte Werte (history_data.js, „geschaetzt“) bis einschließlich dieses Jahres, als Zeitpunkt in der Jahresmitte
  var klEst = function(key) { var y = HISTORY_KLIMA.geschaetzt[key]; return y ? y + 0.5 : null; }; // out/html/history_data.js
  var KL_P0 = [40.9, 12.3, 17.2, 45];
  // Einschätzung der Preise (ANNAHME des Spiels): Obergrenzen für sehr niedrig, niedrig, mittel, hoch, darüber sehr hoch, je Preis in Q.cl_price.
  // Grob an der Spanne 2020-2024 ausgerichtet (Haushaltsstrom 32-46 ct, Gas 7 bis über 15 ct, Industriestrom 17-43 ct).
  // Energiepreis Haushalte = Mittel der Stufen von Haushaltsstrom und Gas (gerundet), Industrie = Stufe des Industriestroms.
  // Farbe aus Sicht der Verbraucher*innen (grün günstig, rot teuer).
  var KL_LEVELS = [[28, 34, 40, 46], [7, 9.5, 12, 15], [12, 15, 19, 25]];
  var KL_WORDS = ['sehr niedrig', 'niedrig', 'mittel', 'hoch', 'sehr hoch'];
  var klLevel = function(i, v) { var b = KL_LEVELS[i]; return b.filter(function(x) { return v >= x; }).length; };
  // Strommix im Ring (aktueller Stand): [Name, Indizes in CLIM.MIX, Farbe]
  var KL_MIX_NOW = [['Wind', [0], '--kl-m1'], ['Photovoltaik', [1], '--kl-m2'], ['Biomasse, Wasser u. a.', [2, 3, 4], '--kl-m3'],
                    ['Erdgas', [5], '--kl-m6'], ['Kohle', [6, 7], '--kl-m8'], ['Sonstige', [8], '--kl-m9']];
  // Strommix zusammengefasst: [Name, Indizes in CLIM.MIX, Farbe]
  var KL_MIX = [['Erneuerbare', [0, 1, 2, 3, 4], '--kl-paris'], ['Wind', [0], '--kl-m1'], ['Photovoltaik', [1], '--kl-m2'],
                ['Erdgas', [5], '--kl-m6'], ['Kohle', [6, 7], '--kl-m8']];
  var KL_SEC_COLORS = ['--viz-s1', '--viz-s2', '--viz-s3', '--viz-s4', '--viz-s5', '--viz-s6'];
  window.klView = 'emis';
  window.klFocus = null;

  // Haushalt-Reiter: Bundeshaushalt in Mrd. Euro als Ring. Reale Sollwerte (Ausgaben je Einzelplan) von bundeshaushalt.de
  // (internalapi/budgetData?year=JJJJ&account=expenses&quota=target&unit=single): 2024 Stand 28.03.2024, 2025 Stand 14.10.2025,
  // 2026 Stand 23.12.2025 (vom Bundestag beschlossen am 28.11.2025). Ohne Sondervermögen (Infrastruktur, KTF, Bundeswehr).
  // Posten zusammengefasst: Verkehr = EP 12 + 24, Bildung = EP 17 + 30, Wirtschaft = EP 09 + 16 + 25, Übrige = Rest
  // (v. a. EP 60 Allgemeine Finanzverwaltung, 06 Inneres, 05 + 23 Auswärtiges und Entwicklung). Verkehr sinkt 2026 vor allem,
  // weil Investitionen ins Sondervermögen Infrastruktur verlagert wurden. Ab 2027 Werte von 2026 (Spielannahme),
  // dazu die Änderungen im Spiel (Q.hh_<posten>, government_affairs/bundeshaushalt und fiscal_policy).
  var HH_POSTS = [['soziales', 'Arbeit und Soziales', '--viz-s1'], ['verteidigung', 'Verteidigung', '--viz-s2'],
      ['zinsen', 'Zinsen (Bundesschuld)', '--viz-s3'], ['bildung', 'Bildung, Forschung, Familie', '--viz-s4'],
      ['verkehr', 'Verkehr und Digitales', '--viz-s5'], ['gesundheit', 'Gesundheit', '--viz-s6'],
      ['wirtschaft', 'Wirtschaft, Klima, Wohnen', '--viz-s7'], ['uebrige', 'Übrige Ressorts und Finanzverwaltung', '--viz-other']];
  // Gesamtausgaben, dann die Posten in der Reihenfolge von HH_POSTS ohne „Übrige“ (= Rest)
  var HH_REAL = {
      2024: [476.808, 175.675, 51.952, 39.572, 35.359, 44.145, 16.709, 20.222],
      2025: [502.546, 190.341, 62.307, 34.172, 36.563, 38.299, 19.283, 19.085],
      2026: [524.540, 197.341, 82.687, 33.649, 38.482, 29.261, 21.774, 16.421]
  };
  window.drawHaushalt = function() {
      var box = document.getElementById('hh_view');
      var Q = dendryUI.dendryEngine.state.qualities;
      if (!box || !window.d3 || Q.year === undefined) return;
      var year = Math.max(2024, Math.min(2026, Q.year)), real = HH_REAL[year];
      var rest = real[0] - real.slice(1).reduce(function(a, b) { return a + b; }, 0);
      // kleinste Einheit 1 Mrd.; kein Posten unter 0
      var rows = HH_POSTS.map(function(p, i) {
          var d = Math.round(Q['hh_' + p[0]] || 0);
          return {name: p[1], color: p[2], d: d, v: Math.max(0, Math.round(i < 7 ? real[i + 1] : rest) + d)};
      });
      var free = Math.max(0, Math.round(Q.hh_spielraum || 0));
      rows.push({name: 'Freier Haushaltsspielraum', color: '--viz-hatch', d: 0, v: free});
      var total = rows.reduce(function(a, r) { return a + r.v; }, 0);
      var pct = function(v) { return econNum(100 * v / total, 0) + ' %'; };
      box.innerHTML = '<div class="hh_panel"><svg id="hh_ring" class="kl_ring" width="220" height="220" role="img" aria-label="Bundeshaushalt nach Bereichen"></svg>' +
          '<div class="kl_ringlegend">' + rows.map(function(r) {
              return '<div class="kl_leg" title="' + pct(r.v) + ' des Haushalts"><span class="econ_swatch" style="background:var(' + r.color + ')"></span>' +
                  '<span class="kl_leg_name">' + r.name + (r.d ? ' <span class="hh_delta">(' + (r.d > 0 ? '+' : '−') + Math.abs(r.d) + ')</span>' : '') + '</span>' +
                  '<span class="kl_leg_val">' + r.v + ' Mrd.</span></div>';
          }).join('') + '</div></div>' +
          '<p class="poll_note">Ausgaben in Mrd. Euro, gerundet. Grundlage: Bundeshaushalt ' + year + ' (Soll, bundeshaushalt.de)' +
          (Q.year > 2026 ? ', fortgeschrieben' : '') + ', ohne Sondervermögen; in Klammern die Änderungen durch unsere Beschlüsse. ' +
          'Freien Haushaltsspielraum schaffen Kürzungen und Steuererhöhungen (Karten „Bundeshaushalt“ und „Finanzpolitik“).</p>';
      var R = 104, g0 = d3.select('#hh_ring').append('g').attr('transform', 'translate(110,110)');
      g0.selectAll(null).data(d3.pie().sort(null)(rows.map(function(r) { return r.v; }))).enter().append('path')
          .attr('class', 'kl_arc').style('fill', function(d, k) { return 'var(' + rows[k].color + ')'; })
          .attr('d', d3.arc().innerRadius(R * 0.62).outerRadius(R))
          .append('title').text(function(d, k) { return rows[k].name + ': ' + rows[k].v + ' Mrd. Euro (' + pct(rows[k].v) + ')'; });
      g0.append('text').attr('class', 'kl_ring_big').attr('text-anchor', 'middle').attr('y', 4).text(total);
      g0.append('text').attr('class', 'kl_ring_small').attr('text-anchor', 'middle').attr('y', 20).text('Mrd. Euro');
  };

  window.drawClimate = function() {
      var box = document.getElementById('klima_view');
      var Q = dendryUI.dendryEngine.state.qualities;
      if (!box || !window.d3 || Q.year === undefined) return;
      if (!dendryUI.game.CLIM) dendryUI.dendryEngine._runActions(dendryUI.game.scenes.climate_data.onArrival);
      var C = dendryUI.game.CLIM;
      if (!Q.cl_st) {
          box.innerHTML = '<p class="poll_note">Dieser Spielstand ist älter als der Reiter „Klima“. Die Diagramme erscheinen nach dem nächsten Monatswechsel.</p>';
          return;
      }
      var view = KL_VIEWS.filter(function(v) { return v[0] == window.klView; })[0] ? window.klView : 'emis';
      var toT = function(d) { var dt = new Date(d); return dt.getFullYear() + dt.getMonth() / 12; };
      var nowT = Q.year + (Q.month - 1) / 12;
      var recs = (Q.cl_records || []).map(function(r) { return {t: toT(r.date), e: r.e, s: r.s, m: r.m, p: r.p}; });
      var nowRec = {t: nowT, e: Q.cl_total || 649.8, s: Q.cl_sec || C.START, m: Q.cl_mix || C.MIX_2024, p: (Q.cl_price || KL_P0).slice(0, 4)};
      if (!recs.length || recs[recs.length - 1].t < nowT - 0.01) recs.push(nowRec);
      // Verlauf einer Größe: reale Jahreswerte, Startwert im November 2024, dann Monatswerte des Spiels
      var hist = function(real, start, get) {
          return real.map(function(r) { return [r[0] + 0.5, r[1]]; }).concat([[KL_START, start]],
              recs.filter(function(r) { return r.t > KL_START + 0.01; }).map(function(r) { return [r.t, get(r)]; }));
      };
      var sum = function(a, idx) { return idx.reduce(function(x, k) { return x + (a[k] || 0); }, 0); };

      // Serien je Ansicht: {pts, color, cls, label, end}
      var series = [], unit = '', marks = [];
      if (view == 'emis') {
          unit = 'Mio. t CO2-Äquivalente';
          var proj = Q.cl_proj && Q.cl_proj.length ? Q.cl_proj : null;
          if (!proj) {
              // vor dem ersten Monatswechsel: Prognose auf einer Kopie rechnen
              var Qc = Object.assign({}, Q);
              C.project(Qc);
              proj = Qc.cl_proj;
          }
          var past = C.REAL.filter(function(r) { return r[0] >= 2018 && r[0] < 2024; });
          series.push({pts: hist(past, 650, function(r) { return r.e; }), color: '--kl-game', cls: 'main', label: 'Emissionen'});
          series.push({pts: proj, color: '--kl-game', cls: 'proj', label: 'Prognose', end: 'Prognose'});
          series.push({pts: [[KL_START, 650]].concat(C.KSG.map(function(k) { return [k[0] + 0.5, k[1]]; })), color: '--kl-ksg', cls: 'ksg',
                       label: 'Klimaschutzgesetz', end: 'Gesetz'});
          var zeroT = 2024 + 2 * C.BUDGET / C.co2Of(C.START);
          series.push({pts: [[2024, 650], [zeroT, 0], [KL_X1, 0]], color: '--kl-paris', cls: 'paris', label: 'Paris-Pfad', end: 'Paris'});
          marks.push({t: 2030.5, v: C.TARGET_2030, color: '--kl-ksg', text: 'Ziel 2030'});
      } else if (view == 'sek') {
          unit = 'Mio. t CO2-Äquivalente';
          C.SECTORS.forEach(function(s, i) {
              series.push({pts: hist(HISTORY_KLIMA.sektoren[i] || [], C.START[i], function(r) { return r.s[i]; }), color: KL_SEC_COLORS[i], cls: 'main', label: s.name,
                           end: s.name.split(' ')[0]});
          });
      } else if (view == 'mix') {
          unit = 'Prozent der Stromerzeugung';
          KL_MIX.forEach(function(g) {
              series.push({pts: hist(HISTORY_KLIMA.strommix[g[0]] || [], sum(C.MIX_2024, g[1]), function(r) { return sum(r.m, g[1]); }), color: g[2],
                           cls: g[0] == 'Erneuerbare' ? 'main bold' : 'main', label: g[0], end: g[0], estTo: g[0] == 'Erneuerbare' ? null : klEst('strommix')});
          });
      }

      // Aktueller Stand auf einen Blick: Ring der Emissionen nach Sektoren, Ring des Strommixes (Energiepreise: drawEnergie im Status).
      // Ein Klick auf einen Ring wählt die Ansicht für den Verlauf darüber.
      // aus „Aktueller Stand“ zur Pille „Verlauf“ (erster Abschnitt) mit der passenden Ansicht
      var goVerlauf = function(v) { return 'window.klView = \'' + v + '\'; window.klFocus = null; window.sidebarSec[window.statusTab] = 0; window.updateSidebar();'; };
      var secNow = nowRec.s, secSum = secNow.reduce(function(a, b) { return a + b; }, 0);
      var rings = [
          {title: 'Emissionen', vals: secNow, colors: KL_SEC_COLORS, names: C.SECTORS.map(function(s) { return s.name; }),
           fmt: function(v) { return econNum(v, 0) + ' Mt'; }, big: econNum(secSum, 0), small: 'Mio. t',
           pick: function() { return goVerlauf('sek'); }, sel: null},
          {title: 'Strommix', vals: KL_MIX_NOW.map(function(g) { return sum(nowRec.m, g[1]); }), colors: KL_MIX_NOW.map(function(g) { return g[2]; }),
           names: KL_MIX_NOW.map(function(g) { return g[0]; }), fmt: function(v) { return econNum(v, 0) + ' %'; },
           big: econNum(sum(nowRec.m, [0, 1, 2, 3, 4]), 0) + ' %', small: 'erneuerbar',
           pick: function() { return goVerlauf('mix'); }, sel: null}
      ];
      var top = '<div class="kl_now_grid">' + rings.map(function(r, j) {
          return '<div class="kl_panel' + ((j == 0 && view != 'mix') || (j == 1 && view == 'mix') ? ' sel' : '') + '"><div class="kl_panel_title">' + r.title + '</div>' +
              '<svg id="kl_ring' + j + '" class="kl_ring" width="120" height="120" role="img" aria-label="' + r.title + '"></svg><div class="kl_ringlegend">' +
              r.vals.map(function(v, k) {
                  return '<div class="kl_leg' + (r.sel === String(k) ? ' sel' : '') + '" onclick="' + r.pick(k) + '">' +
                      '<span class="econ_swatch" style="background:var(' + r.colors[k] + ')"></span>' +
                      '<span class="kl_leg_name">' + r.names[k] + '</span><span class="kl_leg_val">' + r.fmt(v) + '</span></div>';
              }).join('') + '</div></div>';
      }).join('') + '</div>';
      // zwei Abschnitte (Pillen, status.scene.dry): Verlauf (#klima_view) und Aktueller Stand (#klima_now_view)
      var nowBox = document.getElementById('klima_now_view');
      // Ansicht (Emissionen, Sektoren, Strommix) wählen die Pillen des Ordners (SEC_SUB)
      box.innerHTML = '<div id="kl_graph" class="viz_card"></div>' +
          (nowBox ? '' : '<h1>Aktueller Stand</h1>' + top);
      if (nowBox) nowBox.innerHTML = top;
      rings.forEach(function(r, j) {
          var R = 56, g0 = d3.select('#kl_ring' + j).append('g').attr('transform', 'translate(60,60)');
          g0.selectAll(null).data(d3.pie().sort(null)(r.vals.map(function(v) { return Math.max(0, v); }))).enter().append('path')
              .attr('class', function(d, k) { return 'kl_arc' + (r.sel !== null && r.sel != String(k) ? ' dim' : ''); })
              .style('fill', function(d, k) { return 'var(' + r.colors[k] + ')'; })
              .on('click', function(ev, d) { (new Function(r.pick(d.index)))(); })
              .attr('d', d3.arc().innerRadius(R * 0.7).outerRadius(R))
              .append('title').text(function(d, k) { return r.names[k] + ': ' + r.fmt(r.vals[k]); });
          g0.append('text').attr('class', 'kl_ring_big').attr('text-anchor', 'middle').attr('y', 4).text(r.big);
          g0.append('text').attr('class', 'kl_ring_small').attr('text-anchor', 'middle').attr('y', 18).text(r.small);
      });

      // Diagramm. Die Achse beginnt bei der frühesten Reihe der Ansicht (mindestens 2020); ohne reale Werte beim Spielstart,
      // statt leere Vergangenheit zu zeigen. Historische Werte: out/html/history_data.js
      var firstT = d3.min(series, function(s) { return d3.min(s.pts.filter(function(d) { return d[1] !== null && d[1] !== undefined; }), function(d) { return d[0]; }); });
      var x0 = Math.max(KL_X0, Math.floor(firstT));
      var shortUnit = view == 'mix' ? ' %' : ' Mio. t';
      var col = function(c) { return 'var(' + c + ')'; };
      var hiV = d3.max(series, function(s) { return d3.max(s.pts.filter(function(d) { return d[0] >= x0 - 1; }), function(d) { return d[1]; }); }) || 1;
      marks.forEach(function(mk) { hiV = Math.max(hiV, mk.v); });
      VIZ.line(document.getElementById('kl_graph'), {
          label: unit, unit: unit, legend: true, area: true,
          focus: window.klFocus, onFocus: function(k) { window.klFocus = k; },
          xDomain: [x0, KL_X1], yDomain: [0, hiV * 1.08],
          xTicks: [2020, 2025, 2030, 2035, 2040, 2045],
          now: nowT,
          snap: function(t) { return t < KL_START ? Math.floor(t) + 0.5 : Math.floor(t * 12 + 0.001) / 12; },
          title: function(t) { return t < KL_START ? String(Math.floor(t)) : econDate(new Date(Math.floor(t), Math.floor((t % 1) * 12 + 0.001))); },
          value: function(v) { return econNum(Math.max(0, v), 0) + shortUnit; },
          marks: marks.map(function(mk) { return {x: mk.t, y: mk.v, color: col(mk.color), text: mk.text}; }),
          series: series.map(function(s, i) {
              return {key: String(i), name: s.label, color: col(s.color), points: s.pts, range: 0.5, estTo: s.estTo,
                      dash: s.cls == 'main' || s.cls == 'main bold' ? '' : s.cls, bold: s.cls == 'main bold',
                      dot: false};
          }).map(function(s, i) {
              // Punkt auf dem aktuellen Wert nur bei den Reihen des Spielverlaufs
              var pts = s.points.filter(function(d) { return d[1] !== null && d[1] !== undefined; });
              if (series[i].cls.indexOf('main') >= 0 && pts.length && pts[pts.length - 1][0] <= nowT + 0.01) delete s.dot;
              return s;
          })
      });
  };

  // Politik-Reiter (Durchgang 4.5, umgebaut Nov. 2026): Grafik mit drei Ansichten (Parteien, Strömungen, Interessengruppen), Infokarte,
  // darunter Übersicht aller Parteien, Strömungen und Gruppen. Daten und Modell: source/scenes/groups_data.scene.dry
  // (dendryUI.game.GRP), Werte g_/gm_/gr_/ga_<id> und gl_<a>_<b> in den Qualities. Anordnung: Gruppen gleichmäßig auf einem
  // Kreis (Reihenfolge der Tabelle), Parteien auf einem Kreis von links nach rechts, Strömungen um die Mitte.
  window.grpSel = null;
  window.grpView = 'groups'; // beim Start die Interessengruppen
  var GRP_FACTIONS = [['left', 'f_left', 270], ['labor', 'f_labor', 325], ['center', 'f_center', 35], ['reformist', 'f_reformist', 90], ['neorevisionist', 'f_neorev', 180]];
  // Eine Farbskala für alle Verhältnisse (Gruppen, Parteien): Stufen wie source/qdisplays/relationships.qdisplay.dry
  var GRP_REL = [[5, 'feindselig', '#9d174d'], [14.9, 'eisig', '#d1334a'], [29.9, 'kalt', '#e8663d'], [39.9, 'kühl', '#e9a15f'],
                 [54.9, 'neutral', '#90939c'], [64.9, 'warm', '#7cc79a'], [74.9, 'freundlich', '#2fa774'], [Infinity, 'sehr freundlich', '#0d7a5f']];
  // Unmut der Strömungen (qdisplays/dissent) auf dieselben Farben: wenig Unmut grün, viel Unmut rot
  var GRP_DIS = [[4.999, 'sehr gering', 7], [14.999, 'gering', 5], [30.999, 'mittel', 3], [49.999, 'hoch', 2], [Infinity, 'sehr hoch', 0]];
  var GRP_STR = [[10, 'kaum vorhanden'], [25, 'schwach'], [45, 'mittel'], [65, 'stark'], [Infinity, 'sehr stark']];
  var GRP_FSTR = [[10, 'schwach'], [25, 'mittel'], [40, 'stark'], [60, 'sehr stark'], [Infinity, 'dominant']]; // qdisplays/strength
  var GRP_PARTIES = ['linke', 'gruene', 'fdp', 'union', 'afd', 'bsw']; // Reihenfolge im Kreis der Parteien-Ansicht
  var grpStep = function(tab, x) { for (var i = 0; i < tab.length; i++) if (x < tab[i][0]) return tab[i]; return tab[tab.length - 1]; };
  var grpRel = function(r) { return grpStep(GRP_REL, r); };
  var grpDis = function(x) { var s = grpStep(GRP_DIS, x); return [s[0], s[1], GRP_REL[s[2]][2]]; };
  var grpRad = function(x) { return x < 0.05 ? 'keine' : x < 0.14 ? 'sehr gering' : x < 0.24 ? 'gering' : x < 0.44 ? 'eher gering' : x < 0.69 ? 'mittel' : x < 1 ? 'hoch' : 'sehr hoch'; };
  var grpEsc = function(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); };
  window.grpStrengthWord = function(x) { return grpStep(GRP_STR, x || 0)[1]; }; // für glossar_daten.js
  var grpWord = function(txt, col) { return '<b class="grp_word" style="color:' + col + '">' + txt + '</b>'; };
  var grpList = function(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' und ' + a[a.length - 1]; };
  // lange Beschriftungen auf zwei Zeilen: am Leerzeichen, das der Mitte am nächsten liegt
  var grpLines = function(t) {
      if (t.length <= 14 || t.indexOf(' ') < 0) return [t];
      var best = -1;
      for (var i = 0; i < t.length; i++) if (t[i] == ' ' && (best < 0 || Math.abs(i - t.length / 2) < Math.abs(best - t.length / 2))) best = i;
      return [t.slice(0, best), t.slice(best + 1)];
  };

  window.drawGroups = function() {
      var box = document.getElementById('groups_view');
      var Q = dendryUI.dendryEngine.state.qualities;
      if (!box || !window.d3 || Q.year === undefined) return;
      if (!dendryUI.game.GRP) dendryUI.dendryEngine._runActions(dendryUI.game.scenes.groups_data.onArrival);
      var GRP = dendryUI.game.GRP, P = Q.player == 'linke' ? 'linke' : 'spd';
      var zur = 'zur ' + (Q.pp_dat || 'der SPD').replace(/^der /, '');
      // Werte (alte Spielstände ohne Gruppen: Startwerte)
      var G = GRP.groups.map(function(g) {
          var s = Q['g_' + g.id] !== undefined ? Q['g_' + g.id] : (g.link ? GRP.fromThousands(Q[g.link + '_strength']) : g.start);
          return {g: g, id: g.id, s: s, m: Q['gm_' + g.id] || 0, r: Q['gr_' + g.id] !== undefined ? Q['gr_' + g.id] : g.rel[P],
                  a: Q['ga_' + g.id] !== undefined ? Q['ga_' + g.id] : (s >= 10 ? 1 : 0), why: (Q.grp_why || {})[g.id] || ''};
      });
      var byId = {};
      G.forEach(function(d) { byId[d.id] = d; });
      var showNeo = Q.neorevisionism > 0;
      var facs = GRP_FACTIONS.filter(function(f) { return f[0] != 'neorevisionist' || showNeo; });
      var facName = {};
      facs.forEach(function(f) { facName[f[0]] = Q[f[1]] || f[0]; });
      var partyName = {spd: Q.pp_name || 'SPD', linke: Q.op_name || 'Linke', union: 'CDU/CSU', gruene: 'Grüne', fdp: 'FDP', bsw: 'BSW', afd: 'AfD',
                       sapd: 'Soziale Linke', srpd: 'Neue Mitte'};
      var partyColor = {spd: Q.pp_color || '#E3000F', linke: Q.op_color || '#BE3075', union: '#151518', gruene: '#46962B', fdp: '#E6C800', bsw: '#7D254F', afd: '#009EE0',
                        sapd: '#c40000', srpd: '#F4A460'};
      // Abspaltungen der eigenen Partei (events/sapd_formed: Parteilinke, events/srpd_formed: rechter Flügel) erscheinen,
      // sobald sie gegründet sind, an ihrem Platz im Spektrum: Soziale Linke neben der Linken, Neue Mitte zwischen Grünen und FDP
      var PL = GRP_PARTIES.slice();
      if (Q.sapd_formed) PL.splice(PL.indexOf('linke') + 1, 0, 'sapd');
      if (Q.srpd_formed) PL.splice(PL.indexOf('fdp'), 0, 'srpd');
      var splitOf = {sapd: 'Die Parteilinke', srpd: 'Der rechte Flügel'};
      // vor dem ersten Monatswechsel gibt es noch keine Spielumfrage: letzter realer Monatswert (Oktober 2024)
      var lastReal = REAL_POLLS[REAL_POLLS.length - 1];
      var votes = function(p) {
          if (Q[p + '_votes'] != null) return Math.max(0, Q[p + '_votes']);
          return lastReal[Q.player == 'linke' && (p == 'spd' || p == 'linke') ? (p == 'spd' ? 'linke' : 'spd') : p] || 0;
      };
      var trendWord = function(m) { return m > 0.4 ? 'wachsend' : m < -0.4 ? 'schwindend' : 'stabil'; };
      var trendTxt = function(m) { return m > 0.4 ? '▲' : m < -0.4 ? '▼' : ''; };
      var view = window.grpView == 'facs' || window.grpView == 'parties' ? window.grpView : 'groups';

      // Geometrie
      var tree = view == 'facs'; // Strömungen: Baum statt Kreis (oben die eigene Partei, mittig die Strömungen, unten die Gruppen)
      var W = box.clientWidth || 320, H = Math.round(Math.min(W, 560) * (tree ? 1.02 : 0.98));
      var cx = W / 2, cy = H / 2, lab = W < 400 ? 64 : 76;
      var R = Math.min(W / 2, H / 2) - lab, k = Math.max(0.75, Math.min(1.2, W / 440));
      var slot = 2 * Math.PI / G.length;
      G.forEach(function(d, i) {
          d.ang = i * slot;
          d.x = cx + R * Math.sin(d.ang); d.y = cy - R * Math.cos(d.ang);
          // Fläche ~ Stärke, aber nicht größer als der Platz auf dem Kreis
          d.rad = Math.min((2 + 17 * Math.sqrt(Math.max(0, d.s) / 100)) * k, 0.45 * slot * R);
      });
      var parties = PL.map(function(p, i) {
          var a = (-120 + i * 360 / PL.length) * Math.PI / 180; // links die linken, rechts die rechten Parteien, das BSW unten dazwischen
          return {p: p, x: cx + 0.8 * R * Math.sin(a), y: cy - 0.8 * R * Math.cos(a), sz: (4 + 26 * Math.sqrt(votes(p) / 100)) * k,
                  members: G.filter(function(d) { return (d.g.parties || []).some(function(pn) { return GRP.slot(Q, pn) == p; }); }).map(function(d) { return d.id; })};
      });
      var playerSz = (4 + 26 * Math.sqrt(votes('spd') / 100)) * k; // Kästchen wie die anderen Parteien
      var facPos = {};
      facs.forEach(function(f) {
          var a = f[2] * Math.PI / 180, s = Q[f[0] + '_strength'] || 0;
          facPos[f[0]] = {x: cx + 0.38 * R * Math.sin(a), y: cy - 0.38 * R * Math.cos(a), s: s, rad: (3 + 20 * Math.sqrt(s / 100)) * k};
      });

      // Baum: Gruppen unten nach dem Schwerpunkt ihrer Einflüsse auf die Strömungen sortiert (wenig Kreuzungen), Beschriftung senkrecht
      var treeLab = W < 400 ? 96 : 108, tyP = 26, tyG = H - treeLab - 14, tyF = tree ? tyP + 0.42 * (tyG - tyP) : 0;
      if (tree) {
          var bary = function(d) {
              var infl = d.g.infl[P] || {}, sw = 0, sx = 0;
              facs.forEach(function(f, j) { var w = Math.abs(infl[f[0]] || 0); sw += w; sx += w * j; });
              return sw ? sx / sw : 99;
          };
          var mg = 16, gs = (W - 2 * mg) / G.length;
          G.slice().sort(function(a, b) { return bary(a) - bary(b) || G.indexOf(a) - G.indexOf(b); }).forEach(function(d, i) {
              d.x = mg + gs * (i + 0.5); d.y = tyG; d.ang = Math.PI; // ang = unten, für die Beschriftung
              d.rad = Math.min((2 + 17 * Math.sqrt(Math.max(0, d.s) / 100)) * k, 0.46 * gs);
          });
          facs.forEach(function(f, j) {
              facPos[f[0]].x = mg + (W - 2 * mg) * (j + 0.5) / facs.length;
              facPos[f[0]].y = tyF;
          });
          cy = tyP;
      }

      // Kanten der gewählten Ansicht. col = Farbe der Verhältnisskala
      var edges = [];
      var relEdge = function(a, b, x1, y1, x2, y2, r, w, extra) {
          var e = {a: a, b: b, x1: x1, y1: y1, x2: x2, y2: y2, col: grpRel(r)[2], w: w, o: 0.8};
          for (var key in extra) e[key] = extra[key];
          edges.push(e);
      };
      if (view == 'parties') {
          parties.forEach(function(o) {
              if (Q[o.p + '_relation'] !== undefined) relEdge('player', 'p:' + o.p, cx, cy, o.x, o.y, Q[o.p + '_relation'], 3 * k);
          });
      } else if (view == 'facs') {
          G.forEach(function(d) {
              if (!d.a) return;
              var infl = d.g.infl[P] || {};
              for (var f in infl) {
                  if (!facPos[f]) continue;
                  var p = (d.s - d.g.base) / 20;
                  edges.push({a: d.id, b: 'f:' + f, x1: d.x, y1: d.y, x2: facPos[f].x, y2: facPos[f].y, sign: infl[f] > 0 ? 1 : -1, tree: true,
                              w: 0.6 + 3.2 * Math.abs(infl[f]) * d.s / 100, o: 0.3 + 0.6 * Math.max(0, Math.min(1, p))});
              }
          });
          // Unmut der Strömungen gegenüber der Parteiführung
          facs.forEach(function(f) {
              var dis = Q[f[0] + '_dissent'] || 0;
              edges.push({a: 'player', b: 'f:' + f[0], x1: cx, y1: cy, x2: facPos[f[0]].x, y2: facPos[f[0]].y, col: grpDis(dis)[2], w: 2.5 * k, o: 0.9, tree: true});
          });
      } else {
          GRP.links.forEach(function(l) {
              var d1 = byId[l[0]], d2 = byId[l[1]];
              if (!d1 || !d2) return;
              relEdge(l[0], l[1], d1.x, d1.y, d2.x, d2.y, GRP.linkVal(Q, l[0], l[1]), 0.8 + 2.5 * Math.min(d1.s, d2.s) / 100, {curve: true, o: d1.a && d2.a ? 0.8 : 0.25});
          });
          G.forEach(function(d) {
              if (d.a) relEdge('player', d.id, cx, cy, d.x, d.y, d.r, 0.6 + 3.2 * d.s / 100, {o: 0.5});
          });
      }

      // HTML-Gerüst: Ansichten, Grafik, kurze Legende, Infokarte
      var scale = function(steps, from, to) {
          return '<span class="grp_scale">' + from + ' ' + steps.map(function(s) { return '<i style="background:' + s[0] + '" title="' + s[1] + '"></i>'; }).join('') + ' ' + to + '</span>';
      };
      var relScale = scale(GRP_REL.map(function(s) { return [s[2], s[1]]; }), 'feindselig', 'sehr freundlich');
      var legend = view == 'facs'
          ? '<span>Linien zur Partei: Unmut ' + scale(GRP_DIS.map(function(s) { return [GRP_REL[s[2]][2], s[1]]; }), 'gering', 'hoch') + '</span>' +
            '<span><span class="grp_line pos"></span>stärkt</span><span><span class="grp_line neg"></span>schwächt die Strömung</span>'
          : '<span>Verhältnis ' + relScale + '</span>';
      // Ansichten (Parteien, Strömungen, Interessengruppen) wählen die Pillen des Ordners (SEC_SUB)
      var html = '<svg id="grp_graph" class="grp" role="img" aria-label="Parteien, Strömungen und Interessengruppen"></svg>' +
          '<div class="econ_legend grp_legend">' + legend + '<span>Größe = Stärke</span></div>';

      // Übersicht im Stil der übrigen Abschnitte des Reiters (Überschrift, je Eintrag eine Zeile); Klick wählt in der Grafik aus
      var arrow = function(m) { return m > 0 ? ' <span class="grp_trend up">▲</span>' : m < 0 ? ' <span class="grp_trend down">▼</span>' : ''; };
      var line = function(key, v, name, txt) {
          return '<p class="grp_item' + (window.grpSel == key ? ' sel' : '') + '" onclick="window.grpView=\'' + v + '\'; window.grpSel=\'' + key + '\'; window.drawGroups(); window.syncSecPills();">' + name + ': ' + txt + '</p>';
      };
      var colTxt = function(txt, col) { return '<span style="color:' + col + '">' + txt + '</span>'; };
      var relTxt = function(r) { var s = grpRel(r); return 'Verhältnis ' + colTxt(s[1], s[2]); };
      // unter der Grafik nur der Abschnitt der gewählten Ansicht
      if (view == 'parties') html += '<h1>Parteien</h1>';
      if (view == 'parties') PL.forEach(function(p) {
          html += line('p:' + p, 'parties', partyName[p], econNum(votes(p), 0) + ' %' + (Q[p + '_relation'] !== undefined ? ', ' + relTxt(Q[p + '_relation']) : ''));
      });
      if (view == 'facs') html += '<h1>Strömungen</h1>';
      if (view == 'facs') facs.forEach(function(f) {
          // Konjunktur: Veränderung der Stärke über die letzten Monate (groups_data, fac_hist), ab einem Prozentpunkt
          var dis = grpDis(Q[f[0] + '_dissent'] || 0), h = (Q.fac_hist || {})[f[0]] || [];
          var ft = h.length >= 2 && Math.abs(h[h.length - 1] - h[0]) >= 1 ? h[h.length - 1] - h[0] : 0;
          html += line('f:' + f[0], 'facs', grpEsc(facName[f[0]]), grpStep(GRP_FSTR, Q[f[0] + '_strength'] || 0)[1] + arrow(ft) + ', Unmut ' + colTxt(dis[1], dis[2]));
      });
      if (view == 'groups') html += '<h1>Interessengruppen</h1>';
      if (view == 'groups') G.forEach(function(d) {
          html += line(d.id, 'groups', grpEsc(d.g.short), grpStep(GRP_STR, d.s)[1] + arrow(d.m > 0.4 ? 1 : d.m < -0.4 ? -1 : 0) + ', ' + relTxt(d.r) + (d.a ? '' : ' (kaum aktiv)'));
      });
      box.innerHTML = html;

      // Zeichnen
      var svg = d3.select('#grp_graph').attr('width', W).attr('height', H).attr('viewBox', '0 0 ' + W + ' ' + H);
      if (view == 'groups') svg.append('circle').attr('class', 'grp_ring').attr('cx', cx).attr('cy', cy).attr('r', R);
      var eg = svg.append('g');
      var path = function(e) {
          if (e.tree) { var ty = (e.y1 + e.y2) / 2; return 'M' + e.x1 + ',' + e.y1 + 'C' + e.x1 + ',' + ty + ' ' + e.x2 + ',' + ty + ' ' + e.x2 + ',' + e.y2; }
          if (!e.curve) return 'M' + e.x1 + ',' + e.y1 + 'L' + e.x2 + ',' + e.y2;
          var mx = (e.x1 + e.x2) / 2, my = (e.y1 + e.y2) / 2;
          return 'M' + e.x1 + ',' + e.y1 + 'Q' + (mx + 0.45 * (cx - mx)) + ',' + (my + 0.45 * (cy - my)) + ' ' + e.x2 + ',' + e.y2;
      };
      var edgeSel = eg.selectAll(null).data(edges).enter().append('path')
          .attr('class', function(e) { return 'grp_edge ' + (e.col ? 'rel' : e.sign > 0 ? 'pos' : 'neg'); })
          .style('stroke', function(e) { return e.col || null; })
          .attr('d', path).attr('stroke-width', function(e) { return e.w; }).attr('stroke-opacity', function(e) { return e.o; });
      // Knoten je Ansicht: Parteien, oder Gruppen (mit Strömungen), die Spielerpartei immer in der Mitte und zuletzt (oben)
      var ng = svg.append('g');
      var nodes = [];
      if (view == 'parties') parties.forEach(function(o) { nodes.push({key: 'p:' + o.p, p: o.p, x: o.x, y: o.y, kind: 'party', o: o}); });
      else {
          if (view == 'facs') facs.forEach(function(f) { nodes.push({key: 'f:' + f[0], f: f[0], x: facPos[f[0]].x, y: facPos[f[0]].y, kind: 'fac'}); });
          G.forEach(function(d) { nodes.push({key: d.id, d: d, x: d.x, y: d.y, kind: 'group'}); });
      }
      nodes.push({key: 'player', x: cx, y: cy, kind: 'player'});
      var nodeSel = ng.selectAll(null).data(nodes).enter().append('g')
          .attr('class', function(nd) { return 'grp_node ' + nd.kind + (nd.d && !nd.d.a ? ' inactive' : ''); })
          .attr('transform', function(nd) { return 'translate(' + nd.x + ',' + nd.y + ')'; })
          .attr('tabindex', 0);
      nodeSel.each(function(nd) {
          var g = d3.select(this);
          if (nd.kind == 'player') {
              g.append('rect').attr('x', -playerSz).attr('y', -playerSz).attr('width', 2 * playerSz).attr('height', 2 * playerSz).attr('rx', 2)
                  .attr('fill', partyColor.spd).attr('class', 'grp_player');
              if (tree) g.append('text').attr('class', 'grp_party_label').attr('x', playerSz + 5).attr('dy', '0.35em').attr('text-anchor', 'start').text(partyName.spd);
              else g.append('text').attr('class', 'grp_party_label').attr('y', playerSz + 11).attr('text-anchor', 'middle').text(partyName.spd);
          } else if (nd.kind == 'fac') {
              var fp = facPos[nd.f];
              g.append('circle').attr('r', fp.rad).attr('class', 'grp_fac').attr('fill', partyColor.spd);
              var a = GRP_FACTIONS.filter(function(f) { return f[0] == nd.f; })[0][2];
              var right = a > 0 && a < 180;
              if (tree) g.append('text').attr('class', 'grp_fac_label tree').attr('y', -fp.rad - 3).attr('text-anchor', 'middle').text(facName[nd.f]);
              else g.append('text').attr('class', 'grp_fac_label').attr('x', a == 180 ? 0 : (right ? 1 : -1) * (fp.rad + 3)).attr('y', a == 180 ? fp.rad + 3 : 0)
                  .attr('dy', a == 180 ? '0.8em' : '0.35em').attr('text-anchor', a == 180 ? 'middle' : right ? 'start' : 'end').text(facName[nd.f]);
          } else if (nd.kind == 'party') {
              var sz = nd.o.sz;
              g.append('rect').attr('x', -sz).attr('y', -sz).attr('width', 2 * sz).attr('height', 2 * sz).attr('rx', 2)
                  .attr('class', 'grp_party ' + nd.p).attr('fill', partyColor[nd.p]);
              g.append('text').attr('class', 'grp_party_label').attr('y', sz + 11).attr('text-anchor', 'middle').text(partyName[nd.p]);
          } else {
              var d = nd.d;
              g.append('circle').attr('r', d.rad).attr('class', 'grp_dot').attr('fill', d.g.color);
              var sin = Math.sin(d.ang), cos = Math.cos(d.ang);
              var lines = grpLines(d.g.short), tr = trendTxt(d.m);
              if (tree) {
                  // senkrecht unter dem Punkt, von oben nach unten lesbar
                  var tt = g.append('text').attr('class', 'grp_label tree').attr('transform', 'rotate(90)').attr('x', d.rad + 4).attr('text-anchor', 'start');
                  lines.forEach(function(line, i) {
                      tt.append('tspan').attr('x', d.rad + 4).attr('dy', (i == 0 ? 0.35 - (lines.length - 1) * 0.55 : 1.1) + 'em').text(line);
                      if (tr && i == lines.length - 1) tt.append('tspan').attr('class', 'grp_arrow ' + (d.m > 0 ? 'up' : 'down')).text(' ' + tr);
                  });
                  return;
              }
              var anchor = Math.abs(sin) < 0.3 ? 'middle' : sin > 0 ? 'start' : 'end';
              var lx = sin * (d.rad + 4), ly = -cos * (d.rad + 4);
              // oben: Text über dem Punkt endet am Punkt, unten beginnt er dort
              var dy0 = cos > 0.3 ? -(lines.length - 1) * 1.1 - 0.2 : cos < -0.3 ? 0.9 : 0.35 - (lines.length - 1) * 0.55;
              var t = g.append('text').attr('class', 'grp_label').attr('y', ly).attr('text-anchor', anchor);
              lines.forEach(function(line, i) {
                  var ts = t.append('tspan').attr('x', lx).attr('dy', (i == 0 ? dy0 : 1.1) + 'em').text(line);
                  if (tr && i == lines.length - 1) t.append('tspan').attr('class', 'grp_arrow ' + (d.m > 0 ? 'up' : 'down')).text(' ' + tr);
              });
          }
      });

      // Auswahl, Hervorhebung und Infokarte
      var neighbors = function(key) {
          var set = {}; set[key] = 1;
          edges.forEach(function(e) { if (e.a == key) set[e.b] = 1; if (e.b == key) set[e.a] = 1; });
          return set;
      };
      var highlight = function(key) {
          if (!key) { edgeSel.classed('dim', false).classed('hi', false); nodeSel.classed('dim', false).classed('sel', false); return; }
          var nb = neighbors(key);
          edgeSel.classed('dim', function(e) { return e.a != key && e.b != key; }).classed('hi', function(e) { return e.a == key || e.b == key; });
          nodeSel.classed('dim', function(nd) { return !nb[nd.key]; }).classed('sel', function(nd) { return nd.key == key; });
      };
      var stat = function(label, word) { return label + ' ' + word; };
      var facts = function() { return '<p class="gl-facts">' + [].slice.call(arguments).filter(Boolean).join('<br>') + '</p>'; };
      var relTo = function(r) { var s = grpRel(r); return stat('Verhältnis ' + zur + ':', grpWord(s[1], s[2])); };
      // Erklärung zu einem Knoten als Tooltip (glossar.js, data-tip-title / data-tip): [Titel, HTML]
      var card = function(key) {
          var t = '', h = '';
          if (byId[key]) {
              var d = byId[key], g = d.g;
              var infl = g.infl[P] || {}, up = [], down = [];
              for (var f in infl) if (facName[f]) (infl[f] > 0 ? up : down).push(facName[f]);
              var near = (g.parties || []).map(function(pn) { return partyName[GRP.slot(Q, pn)]; });
              var short = function(o) { return byId[o] ? byId[o].g.short : o; };
              var ally = GRP.allied(key, Q).map(short), opp = GRP.opposed(key, Q).map(short);
              // Fließtext aus Beschreibung und aktuellem Stand
              var txt = g.desc;
              if (g.link) txt += ' Derzeit mobilisiert die Bewegung rund ' + econNum(Q[g.link + '_strength'] || 0, 0) + ' Tausend Menschen, ihre Radikalisierung ist ' + grpRad(Q[g.link + '_radicalism'] || 0) + '.';
              if (d.why) txt += ' Was sie gerade bewegt: ' + d.why + '.';
              txt += ' Sie fordert derzeit: ' + g.demand(Q) + '.';
              if (near.length) txt += ' Nahe stehen ' + grpList(near) + '.';
              if (ally.length) txt += ' Verbündet mit ' + grpList(ally) + (opp.length ? ', im Konflikt mit ' + grpList(opp) : '') + '.';
              else if (opp.length) txt += ' Im Konflikt mit ' + grpList(opp) + '.';
              if (up.length || down.length) txt += ' In ' + (Q.pp_dat || 'der Partei') + ' ' + (up.length ? 'stärkt sie ' + grpList(up) : '') + (up.length && down.length ? ' und ' : '') +
                  (down.length ? 'schwächt ' + grpList(down) : '') + (d.s > g.base + 5 ? ', derzeit spürbar, weil sie stärker ist als gewöhnlich' : '') + '.';
              t = '<span class="econ_swatch" style="background:' + g.color + '"></span> ' + grpEsc(g.name);
              h = facts(d.a ? '' : 'derzeit kaum aktiv', stat('Stärke:', '<b>' + grpStep(GRP_STR, d.s)[1] + '</b>, ' + trendWord(d.m)), relTo(d.r)) +
                  '<p>' + grpEsc(txt) + '</p>';
          } else if (key.slice(0, 2) == 'f:') {
              var fk = key.slice(2), up2 = [], down2 = [];
              G.forEach(function(d) {
                  var w = (d.g.infl[P] || {})[fk];
                  if (w && d.a) (w > 0 ? up2 : down2).push(d.g.short);
              });
              var dis = grpDis(Q[fk + '_dissent'] || 0);
              var ftxt = (GRP.FAC_DESC[P] || {})[fk] || '';
              if (fk == 'reformist' && P == 'spd' && Q.spd_prussia) ftxt += ' In den SPD-geführten Ländern haben sie großen Einfluss.'
              var ext = (up2.length ? 'Von außen gestärkt durch ' + grpList(up2) : '') + (up2.length && down2.length ? ', geschwächt durch ' : down2.length ? 'Von außen geschwächt durch ' : '') + grpList(down2);
              t = grpEsc(facName[fk] || fk);
              h = facts(stat('Stärke:', '<b>' + grpStep(GRP_FSTR, Q[fk + '_strength'] || 0)[1] + '</b>'), stat('Unmut:', grpWord(dis[1], dis[2]))) +
                  '<p>' + grpEsc(ftxt) + '</p>' + (ext ? '<p class="gl-facts">' + grpEsc(ext) + '.</p>' : '');
          } else if (key.slice(0, 2) == 'p:') {
              var pk = key.slice(2), o = parties.filter(function(x) { return x.p == pk; })[0];
              t = partyName[pk];
              h = facts(stat('Umfrage:', '<b>' + econNum(votes(pk), 0) + ' %</b>'), Q[pk + '_relation'] !== undefined ? relTo(Q[pk + '_relation']) : '') +
                  (splitOf[pk] ? '<p>Abspaltung ' + grpEsc(Q.pp_dat || 'der SPD') + ': ' + splitOf[pk] + ' hat die Partei verlassen und tritt mit eigenen Listen an.</p>' : '') +
                  (o.members.length ? '<p>Nahestehende Gruppen: ' + grpList(o.members.map(function(id) { return byId[id].g.short; })) + '.</p>' : '');
          } else {
              var act = G.filter(function(d) { return d.a; });
              var good = act.filter(function(d) { return d.r >= 54.9; }), bad = act.filter(function(d) { return d.r < 29.9; });
              var names = function(a) { return grpList(a.map(function(d) { return d.g.short; })) || 'keine'; };
              var dis2 = grpDis(Q.dissent_percent || 0);
              t = grpEsc(Q.pp_Full || partyName.spd);
              h = facts(stat('Umfrage:', '<b>' + econNum(votes('spd'), 0) + ' %</b>'), stat('Unmut in der Partei:', grpWord(dis2[1], dis2[2]))) +
                  '<p>Gutes Verhältnis (warm oder besser): ' + names(good) + '. Schlechtes Verhältnis (kalt oder schlechter): ' + names(bad) + '.</p>';
          }
          return [t, h];
      };
      nodeSel.each(function(nd) { var c = card(nd.key); this.setAttribute('data-tip-title', c[0]); this.setAttribute('data-tip', c[1]); })
          .on('mouseenter', function(ev, nd) { highlight(nd.key); })
          .on('mouseleave', function() { highlight(window.grpSel); })
          .on('click', function(ev, nd) { window.grpSel = window.grpSel == nd.key ? null : nd.key; highlight(window.grpSel); })
          .on('keydown', function(ev, nd) { if (ev.key == 'Enter' || ev.key == ' ') { ev.preventDefault(); window.grpSel = nd.key; highlight(nd.key); } });
      highlight(window.grpSel);
  };

  // Umfrage-Tab: Verlauf seit der Bundestagswahl 2021, gesamt oder je Wählergruppe
  if (window.d3) {
      d3.timeFormatDefaultLocale({dateTime: '%A, der %e. %B %Y, %X', date: '%d.%m.%Y', time: '%H:%M:%S',
          periods: ['AM', 'PM'], days: ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'],
          shortDays: ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'],
          months: ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'],
          shortMonths: ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez']});
  }
  // Realer Verlauf vor Spielbeginn (6. November 2024): Monatsmittel aller Institute Oktober 2021 bis Oktober 2024 aus
  // de.wikipedia.org/wiki/Bundestagswahl_2025/Umfragen_und_Prognosen, Tabelle „Monatliche Mittelwerte“/„Ältere Mittelwerte“
  // (Linke April-Oktober 2024 aus den Einzelumfragen gemittelt, BSW ab der Gründung im Januar 2024). Sonstige = Rest auf 100.
  // Erster Punkt September 2021 = amtliches Ergebnis der Bundestagswahl vom 26.09.2021 (Bundeswahlleiterin, wie REAL_ELECTIONS).
  // Ab November 2024 Spielverlauf (bis November 2026 mit der Umfrageschwerkraft aus post_event). Wählergruppen liegen dafür nicht vor.
  var REAL_POLLS = [
      // Jahr, Monat, Union, AfD, SPD, Grüne, Linke, BSW, FDP
      [2021, 9, 24.1, 10.3, 25.7, 14.8, 4.9, null, 11.5],
      [2021, 10, 20.1, 10.3, 26.9, 16.2, 4.8, null, 13.8],
      [2021, 11, 21.3, 10.6, 25.7, 16.0, 5.3, null, 13.1],
      [2021, 12, 22.2, 10.8, 26.6, 15.5, 5.2, null, 11.8],
      [2022, 1, 23.5, 10.9, 25.7, 16.0, 5.7, null, 10.8],
      [2022, 2, 26.0, 11.0, 23.3, 15.9, 6.2, null, 10.0],
      [2022, 3, 25.6, 9.9, 25.1, 16.9, 5.4, null, 9.6],
      [2022, 4, 25.3, 10.3, 25.0, 18.3, 4.4, null, 9.0],
      [2022, 5, 27.2, 9.7, 22.1, 20.1, 4.1, null, 8.8],
      [2022, 6, 27.2, 9.8, 20.5, 22.0, 4.1, null, 8.4],
      [2022, 7, 26.5, 10.7, 19.6, 22.7, 4.7, null, 7.7],
      [2022, 8, 27.0, 11.8, 18.8, 22.6, 4.9, null, 7.4],
      [2022, 9, 27.4, 13.2, 18.6, 20.5, 5.2, null, 7.3],
      [2022, 10, 27.1, 14.7, 19.1, 19.4, 5.0, null, 7.2],
      [2022, 11, 27.7, 14.2, 19.8, 19.1, 4.9, null, 6.6],
      [2022, 12, 28.1, 14.1, 19.5, 18.4, 4.9, null, 6.9],
      [2023, 1, 27.9, 14.4, 19.7, 18.1, 5.0, null, 6.9],
      [2023, 2, 28.2, 14.9, 20.5, 17.0, 4.9, null, 6.8],
      [2023, 3, 29.0, 14.8, 19.9, 16.9, 4.9, null, 6.7],
      [2023, 4, 28.7, 15.4, 19.5, 16.3, 4.4, null, 7.4],
      [2023, 5, 28.9, 16.3, 18.8, 15.1, 4.7, null, 7.7],
      [2023, 6, 27.7, 18.9, 19.0, 14.2, 4.6, null, 7.2],
      [2023, 7, 26.8, 20.2, 18.2, 14.4, 4.8, null, 6.8],
      [2023, 8, 26.6, 20.6, 18.0, 14.4, 4.7, null, 6.9],
      [2023, 9, 26.9, 21.4, 17.0, 14.3, 4.7, null, 6.6],
      [2023, 10, 28.8, 21.4, 16.2, 13.9, 4.5, null, 5.6],
      [2023, 11, 29.6, 21.1, 15.8, 14.3, 4.1, null, 5.3],
      [2023, 12, 31.0, 21.7, 15.0, 13.7, 3.7, null, 5.1],
      [2024, 1, 30.8, 21.7, 14.5, 13.2, 3.9, 5.4, 4.8],
      [2024, 2, 30.5, 18.9, 15.0, 13.4, 3.2, 6.3, 4.3],
      [2024, 3, 30.3, 18.3, 15.4, 13.4, 3.1, 5.9, 4.8],
      [2024, 4, 30.2, 17.8, 15.6, 13.2, 3.4, 6.0, 4.9],
      [2024, 5, 30.6, 16.8, 15.6, 13.1, 3.4, 6.2, 5.0],
      [2024, 6, 30.4, 16.5, 15.3, 12.3, 3.0, 7.3, 5.1],
      [2024, 7, 30.6, 17.2, 14.7, 11.5, 3.0, 8.2, 5.1],
      [2024, 8, 31.1, 17.4, 15.2, 11.3, 3.0, 8.3, 4.9],
      [2024, 9, 32.3, 18.1, 14.7, 10.8, 2.9, 8.6, 4.0],
      [2024, 10, 31.5, 18.0, 15.9, 10.7, 3.0, 7.9, 3.9]
  ].map(function(r) {
      // Monatsmittel in der Monatsmitte, das Wahlergebnis am Wahltag
      var date = new Date(r[0], r[1] - 1, r[0] == 2021 && r[1] == 9 ? 26 : 15);
      var rec = {'date': date, 'union': r[2], 'afd': r[3], 'spd': r[4], 'gruene': r[5], 'linke': r[6],
                 'bsw': r[7], 'fdp': r[8]};
      rec.other = Math.round((100 - r.slice(2).reduce(function(s, x) { return s + (x || 0); }, 0)) * 10) / 10;
      return rec;
  });
  var POLL_COLORS = {'spd': '#E3000F', 'linke': '#BE3075', 'gruene': '#46962B', 'union': '#151518', 'fdp': '#E6C800',
                     'bsw': '#7D254F', 'afd': '#009EE0', 'other': '#a0a0a0', 'sapd': '#c40000', 'srpd': '#F4A460'};
  var POLL_GROUPS = {'workers': 'Arbeitnehmer*innen', 'new_middle': 'Akademische Mittelschicht',
                     'old_middle': 'Selbstständige & Mittelstand', 'rural': 'Ländlicher Raum',
                     'unemployed': 'Arbeitslose & Grundsicherung', 'rentner': 'Rentner*innen'};
  window.pollGroup = '';
  window.pollOpen = {};
  // Wahltagsbefragungen von infratest dimap für die ARD: einzige öffentlich belegte Werte nach Gruppen vor dem Spielstart
  // (Monatsumfragen nach Gruppen gibt es nicht frei). Zahlen wie veröffentlicht in den Tabellen der englischen Wikipedia
  // („2021 German federal election“, Abschnitt „Sociology of the electorate“, Quelle tagesschau.de vom 27.09.2021;
  // „2024 European Parliament election in Germany“, Abschnitt „Electorate“, Quelle tagesschau.de „Wer wählte wen bei der
  // Europawahl 2024?“ vom 09.06.2024). Freie Wähler 2021 zu Sonstige gezählt. Zuordnung zu den Wählergruppen des Spiels:
  // Rentner*innen = Rentner, Arbeitnehmer*innen = Arbeiter, Selbstständige & Mittelstand = Selbstständige,
  // Akademische Mittelschicht = hohe Bildung (nur 2024), Arbeitslose = Arbeitslose (nur 2021), Ländlicher Raum = sehr ländliche
  // Kreise (nur 2021, amtliches Ergebnis nach Thünen-Institut, keine Befragung).
  // Werte: Union, SPD, Grüne, FDP, AfD, Linke, BSW, Sonstige
  var EXIT_POLLS = [
      {date: new Date(2021, 8, 26), label: 'Bundestagswahl 2021', short: 'BTW 21', groups: {
          total: ['alle', 24.1, 25.7, 14.8, 11.5, 10.3, 4.9, null, 8.7],
          rentner: ['Rentner', 34, 35, 10, 7, 7, 4, null, 5],
          workers: ['Arbeiter', 20, 26, 8, 9, 21, 5, null, 11],
          old_middle: ['Selbstständige', 26, 16, 16, 19, 9, 5, null, 9],
          unemployed: ['Arbeitslose', 14, 23, 17, 8, 17, 11, null, 10],
          // Ländlicher Raum: keine Befragung, sondern das amtliche Ergebnis in den sehr ländlichen Kreisen (Thünen-Typologie):
          // Klärner/Osigus, Ergebnisse der Bundestagswahl 2021: ländliche Räume im Fokus, Thünen Working Paper 181 (2021), Tabellen 2-8
          rural: ['sehr ländliche Kreise, amtliches Ergebnis', 27.7, 26.0, 10.6, 10.8, 11.4, 3.8, null, 9.7]}},
      {date: new Date(2024, 5, 9), label: 'Europawahl 2024', short: 'EW 24', groups: {
          total: ['alle', 30.0, 13.9, 11.9, 5.2, 15.9, 2.7, 6.2, 14.2],
          rentner: ['Rentner', 41, 21, 8, 5, 11, 2, 7, 5],
          workers: ['Arbeiter', 24, 12, 6, 3, 33, 3, 6, 13],
          old_middle: ['Selbstständige', 30, 9, 15, 10, 17, 2, 6, 11],
          new_middle: ['hohe Bildung', 27, 13, 18, 7, 10, 3, 6, 16]}}
  ];
  // SCHÄTZUNG der Monatswerte einer Wählergruppe vor dem Spielstart (September 2021 bis Oktober 2024): Gesamtumfrage des Monats
  // mal Verhältnis Gruppe/alle je Partei. Das Verhältnis stammt aus den Wahltagsbefragungen (EXIT_POLLS, Gruppe geteilt durch
  // Gesamtergebnis derselben Befragung) und aus dem ersten Spielmonat (Startwerte in root.start) und wird dazwischen linear
  // über die Zeit verschoben; davor und danach bleibt es gleich. Danach auf 100 % normiert.
  var estimateGroup = function(group, Q, realRecs, startRec) {
      var tot = {};
      exitAnchors('total', Q).forEach(function(a) { tot[a.x] = a.values; });
      var ratios = exitAnchors(group, Q).map(function(a) {
          var r = {};
          for (var p in a.values) if (tot[a.x][p]) r[p] = a.values[p] / tot[a.x][p];
          return {t: a.x, r: r};
      });
      var r0 = {};
      for (var p in startRec) {
          var m = /^(.*)_([a-z]+)$/.exec(p);
          if (m && m[1] == group && startRec[m[2]] > 0) r0[m[2]] = startRec[p] / startRec[m[2]];
      }
      ratios.push({t: new Date(startRec.date).getTime(), r: r0});
      var ratio = function(p, t) {
          var pts = ratios.filter(function(x) { return isFinite(x.r[p]); });
          if (!pts.length) return 1;
          if (t <= pts[0].t) return pts[0].r[p];
          for (var i = 1; i < pts.length; i++) {
              if (t <= pts[i].t) return pts[i - 1].r[p] + (pts[i].r[p] - pts[i - 1].r[p]) * (t - pts[i - 1].t) / (pts[i].t - pts[i - 1].t);
          }
          return pts[pts.length - 1].r[p];
      };
      return realRecs.map(function(rec) {
          var t = new Date(rec.date).getTime(), out = {date: rec.date}, sum = 0;
          Q.parties.forEach(function(p) {
              if (rec[p] === null || rec[p] === undefined) return;
              out[p] = rec[p] * ratio(p, t);
              sum += out[p];
          });
          Q.parties.forEach(function(p) { if (out[p] !== undefined && sum) out[p] = 100 * out[p] / sum; });
          return out;
      });
  };
  var exitAnchors = function(group, Q) {
      var keys = ['union', 'spd', 'gruene', 'fdp', 'afd', 'linke', 'bsw', 'other'];
      if (Q.player == 'linke') keys = ['union', 'linke', 'gruene', 'fdp', 'afd', 'spd', 'bsw', 'other'];
      return EXIT_POLLS.filter(function(e) { return e.groups[group]; }).map(function(e) {
          var row = e.groups[group], values = {};
          keys.forEach(function(k, i) { if (row[i + 1] !== null) values[k] = row[i + 1]; });
          return {x: e.date.getTime(), label: e.label + (/amtlich/.test(row[0]) ? ': ' : ', Wahltagsbefragung: ') + row[0], short: e.short, values: values};
      });
  };

  // Treiber des Umfragetrends im letzten Monat (post_event, Durchgang 4.7): Q.poll_why = [{t: Text, d: [[Partei, Punkte], ...]}]
  var pollWhy = function(Q, names) {
      if (!Q.poll_why || !Q.poll_why.length) return '';
      var num = function(v) { return (v > 0 ? '+' : '−') + Math.abs(v).toFixed(2).replace('.', ','); };
      return '<details class="poll_why"' + (window.pollWhyOpen ? ' open' : '') + ' ontoggle="window.pollWhyOpen = this.open;">' +
          '<summary>Was die Umfragen im letzten Monat bewegt hat</summary><ul>' +
          Q.poll_why.map(function(x) {
              return '<li>' + x.t + ': ' + x.d.map(function(e) { return (names[e[0]] || e[0]) + ' ' + num(e[1]); }).join(', ') + '</li>';
          }).join('') + '</ul><span class="poll_note">Prozentpunkte im Monat, dazu kommen unsere Entscheidungen und Ereignisse.</span></details>';
  };

  var pollNames = function(Q) {
      return {'spd': Q.pp_name || 'SPD', 'linke': Q.op_name || 'Linke', 'gruene': Q.gruene_name || 'Grüne', 'union': 'CDU/CSU', 'fdp': 'FDP',
              'bsw': 'BSW', 'afd': 'AfD', 'other': 'Sonstige', 'sapd': 'Soziale Linke', 'srpd': 'Neue Mitte'};
  };

  // Sonntagsfrage (Umfragen-Reiter und Status „Aktuell“): Liste wie die Bundestagsliste im Regierungs-Reiter, rechts Säulen.
  // values: Prozent je Partei. Mit onPick(p) sind Zeilen und Säulen klickbar; der Klick hängt an data-pick (pollPickBind),
  // nicht an onclick-Attributen, damit das Glossar die Parteinamen verlinkt (glossar.js überspringt [onclick]).
  var pollSonntag = function(values, Q, focus) {
      var names = pollNames(Q);
      var colors = Object.assign({}, POLL_COLORS, {'spd': Q.pp_color || POLL_COLORS.spd, 'linke': Q.op_color || POLL_COLORS.linke});
      var col = function(p) { return p == 'union' ? 'var(--party-union)' : colors[p]; }; // im Dunkelmodus grau wie im Verlauf
      var sorted = Q.parties.filter(function(p) { return values[p] >= 0.05; }).sort(function(a, b) { return values[b] - values[a]; });
      var maxV = sorted.length ? values[sorted[0]] : 1;
      var attr = function(p) { return ' data-pick="' + p + '"' + (focus && focus != p ? ' class="dim"' : ''); };
      return '<div class="poll_sonntag"><table class="gov_table poll_list">' + sorted.map(function(p) {
              return '<tr' + attr(p) + '><td><span class="box" style="background-color:' + col(p) + '"></span></td><td>' + names[p] + '</td>' +
                  '<td style="text-align:right">' + VIZ.num(values[p], 1) + ' %</td></tr>';
          }).join('') + '</table>' +
          '<div class="poll_cols" aria-hidden="true">' + sorted.map(function(p) {
              return '<span' + attr(p) + ' title="' + names[p] + ' ' + VIZ.num(values[p], 1) + ' %" style="height:' +
                  (100 * values[p] / maxV) + '%;background:' + col(p) + '"></span>';
          }).join('') + '</div></div>';
  };
  var pollPickBind = function(box, onPick) {
      box.querySelectorAll('[data-pick]').forEach(function(el) {
          if (el.tagName == 'TR') {
              el.tabIndex = 0;
              el.onkeydown = function(ev) { if (ev.key == 'Enter') onPick(el.getAttribute('data-pick')); };
          }
          el.onclick = function(ev) { if (!ev.target.closest('.gl')) onPick(el.getAttribute('data-pick')); };
      });
  };

  // Status-Reiter „Aktuell“ (Nov. 2026, ersetzt das Lagebild über der Hand): nur die eine wichtigste Sache des Monats.
  // Reihenfolge: Bundestagswahlkampf (Umfragen mit Veränderung zu vor drei Monaten), Landtagswahl in diesem oder im
  // nächsten Monat (Bundesumfrage), Koalitionskrise, Unruhe einer Strömung, Haushalt im Minus, Wirtschaftskrise.
  // Termine der Landtagswahlen wie die Eventkarten in source/scenes/events (landtagswahlen_*, saarland_2027 usw.).
  var AKTUELL_LTW = [[2025, 3, 'Bürgerschaftswahl in Hamburg'], [2026, 3, 'Landtagswahlen in Baden-Württemberg und Rheinland-Pfalz'],
      [2026, 9, 'Wahlen in Berlin, Mecklenburg-Vorpommern und Sachsen-Anhalt'], [2027, 4, 'Landtagswahl im Saarland'],
      [2027, 5, 'Landtagswahlen in NRW, Schleswig-Holstein und Bremen'], [2027, 10, 'Landtagswahl in Niedersachsen'],
      [2028, 10, 'Landtagswahlen in Bayern und Hessen'], [2029, 9, 'Landtagswahlen in Brandenburg, Sachsen und Thüringen']];
  var AKTUELL_MONTHS = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
  // Energiepreise in Worten als Zeilen im Status-Abschnitt „Wirtschaft und Klima“ (#energie_view), Zahlen im Tooltip.
  // Q.cl_price = [Haushaltsstrom, Gas Haushalte, Industriestrom, CO2 national, CO2 EU-ETS]
  window.drawEnergie = function() {
      var box = document.getElementById('energie_view');
      if (!box) return;
      var Q = dendryUI.dendryEngine.state.qualities;
      var cp = Q.cl_price || KL_P0.concat([65]), ct = function(v) { return econNum(v, 1) + ' ct/kWh'; };
      var prices = [
          {name: 'Haushalte', lv: Math.round((klLevel(0, cp[0]) + klLevel(1, cp[1])) / 2),
           tip: 'Haushaltsstrom (' + ct(cp[0]) + ') und Gas für Haushalte (' + ct(cp[1]) + '); im Gaspreis steckt der CO2-Preis fürs Heizen (' + cp[3] + ' Euro/t).'},
          {name: 'Industrie', lv: klLevel(2, cp[2]),
           tip: 'Industriestrom (' + ct(cp[2]) + '); im Strompreis steckt der CO2-Preis im EU-Emissionshandel (' + (cp[4] || 65) + ' Euro/t).'}
      ];
      box.innerHTML = prices.map(function(p) {
          return '<p>Energiepreise ' + p.name + ': <span class="kl_word l' + p.lv + '" tabindex="0" data-tip="' + grpEsc(p.tip) + '">' + KL_WORDS[p.lv] + '</span></p>';
      }).join('');
  };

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
  // Bilanz Ende 2030 (events/1934_end) mit Bundes- und Landtagswahlen, dazu die Ressourcen. Die Marke „heute“ rückt beim Monatswechsel
  // per CSS-Übergang weiter; deshalb wird das Gerüst nur neu gebaut, wenn sich die Wahltermine ändern.
  // Symbole (24er-Raster wie die Ordner): Münzstapel = Parteiressourcen, Häkchen im Kasten = politisches Kapital,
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
              datum.animate([{color: lageVar('--link-color'), transform: 'scale(1.12)'}, {transform: 'none'}], {duration: 900, easing: 'ease-out'});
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

  window.drawPolls = function() {
      var box = document.getElementById('poll_view');
      var Q = dendryUI.dendryEngine.state.qualities;
      if (!box || !window.d3 || !Q.classes || !Q.parties) return;
      // slot spd = player party, slot linke = the other left party (PORT_2026.md, "Spielbare Parteien")
      var names = pollNames(Q);
      var colors = Object.assign({}, POLL_COLORS, {'spd': Q.pp_color || POLL_COLORS.spd, 'linke': Q.op_color || POLL_COLORS.linke});
      var parties = Q.parties;
      var groups = Q.classes.filter(function(c) { return POLL_GROUPS[c]; });

      // aktueller Stand aus den Rohwerten, gleiche Formel wie in post_event (dort erst nach dem ersten Zug berechnet);
      // ersetzt einen Monatseintrag mit demselben Datum
      var now = {'date': new Date(Q.year, Q.month - 1)};
      var support = {}, total = 0;
      for (var c of Q.classes) {
          var classVotes = 0;
          for (var p of parties) classVotes += Math.max(0, Q[c + '_' + p] || 0);
          for (var p of parties) {
              var share = classVotes ? 100 * Math.max(0, Q[c + '_' + p] || 0) / classVotes : 0;
              now[c + '_' + p] = share;
              support[p] = (support[p] || 0) + (Q[c] || 0) * (Q.old_demographics ? Math.max(0, Q[c + '_' + p] || 0) : share);
          }
      }
      for (var p of parties) total += support[p];
      for (var p of parties) now[p] = total ? 100 * support[p] / total : 0;
      var records = (Q.party_support_records || []).slice();
      var last = records[records.length - 1];
      if (last && new Date(last.date).getTime() == now.date.getTime()) records.pop();
      // the real SPD/Linke values belong into the swapped slots when the Linke is played
      var real = Q.player == 'linke' ? REAL_POLLS.map(function(r) {
          return Object.assign({}, r, {'spd': r.linke, 'linke': r.spd});
      }) : REAL_POLLS;
      records = real.concat(records, [now]);

      var group = groups.indexOf(window.pollGroup) >= 0 ? window.pollGroup : '';
      var data = records.map(function(r) {
          var d = {'date': r.date};
          for (var p of parties) d[p] = r[group ? group + '_' + p : p];
          return d;
      });
      // vor dem Spielstart gibt es keine Monatswerte nach Gruppen: geschätzt (estimateGroup), gepunktet gezeichnet
      var estTo = null;
      if (group && real.length) {
          var est = estimateGroup(group, Q, records.slice(0, real.length), records[real.length]);
          est.forEach(function(e, i) { data[i] = e; });
          estTo = new Date(records[real.length - 1].date).getTime();
      }

      var stack = function(values) {
          return '<span class="poll_stack">' + parties.filter(function(p) { return values[p] > 0; }).map(function(p) {
              return '<span class="' + p + '" title="' + names[p] + ' ' + Math.round(values[p]) + ' %" style="flex-grow:' +
                  values[p] + ';background:' + colors[p] + '"></span>';
          }).join('') + '</span>';
      };
      var groupValues = function(c) {
          var v = {};
          for (var p of parties) v[p] = now[c + '_' + p];
          return v;
      };

      // eine Auswahl der Wählergruppe für Verlauf und aktuelle Umfrage
      var select = function(current, varName) {
          return '<label class="poll_select">Wählergruppe: <select onchange="window.' + varName + ' = this.value; window.drawPolls();">' +
              '<option value="">Alle Wähler*innen</option>' + groups.map(function(c) {
                  return '<option value="' + c + '"' + (c == current ? ' selected' : '') + '>' + POLL_GROUPS[c] + '</option>';
              }).join('') + '</select></label>';
      };
      // drei Abschnitte: Sonntagsfrage (Liste wie die Bundestagsliste im Regierungs-Reiter, rechts Säulen; Klick auf eine Partei
      // hebt sie im Verlauf hervor), Umfrageentwicklung (Verlauf, wählbar nach Gruppe), Wählergruppen (Übersicht)
      var focus = parties.indexOf(window.pollFocus) >= 0 && now[window.pollFocus] >= 0.05 ? window.pollFocus : null;
      // drei Abschnitte der Szene (Pillen): #poll_view, #poll_trend_view, #poll_groups_view (status.scene.dry)
      var trendBox = document.getElementById('poll_trend_view'), groupsBox = document.getElementById('poll_groups_view');
      var html = pollSonntag(now, Q, focus) +
          '<p>Vertrauen in die Demokratie: ' + Math.round(Q.pro_republic || 0) + '\u00a0%</p>';
      var htmlTrend = select(group, 'pollGroup') +
          '<div id="poll_graph" class="viz_card"></div>' + pollWhy(Q, names);
      var htmlGroups = '<div class="poll_bars">' + groups.map(function(c) {
              var v = groupValues(c);
              var top = parties.reduce(function(a, b) { return v[b] > v[a] ? b : a; });
              return '<div class="poll_overview"><span class="poll_group_name">' + POLL_GROUPS[c] + '</span> <span class="poll_top">' +
                  names[top] + ' ' + Math.round(v[top]) + ' %</span>' + stack(v) + '</div>';
          }).join('') + '</div>';
      box.innerHTML = html;
      if (trendBox) trendBox.innerHTML = htmlTrend; else box.innerHTML += htmlTrend;
      if (groupsBox) groupsBox.innerHTML = htmlGroups; else box.innerHTML += htmlGroups;
      pollPickBind(box, function(p) { window.pollFocus = window.pollFocus == p ? null : p; window.drawPolls(); });

      VIZ.line(document.getElementById('poll_graph'), {
          time: true, legend: false, label: 'Umfrageverlauf seit der Bundestagswahl 2021', focus: focus,
          xFormat: function(t) {
              var d = new Date(t);
              return d.getMonth() ? ['', 'Feb', 'März', 'Apr', 'Mai', 'Juni', 'Juli', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'][d.getMonth()] : String(d.getFullYear());
          },
          // Bundestagswahlen (reale vor dem Spielstart und die im Spiel, events/bundestagswahl)
          events: REAL_ELECTIONS.concat(Q.election_records || []).map(function(e) {
              var d = new Date(e.date);
              return {x: new Date(d.getFullYear(), d.getMonth()).getTime(), label: 'Wahl', title: 'Bundestagswahl'};
          }),
          title: function(t) { return econDate(t); },
          value: function(v) { return VIZ.num(v, 1) + ' %'; },
          series: parties.map(function(p) {
              return {key: p, name: names[p], color: p == 'union' ? 'var(--party-union)' : colors[p],
                      points: data.map(function(d) { return [new Date(d.date).getTime(), d[p]]; }), estTo: estTo};
          })
      });
  };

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
      document.body.classList.remove('ordner-zu');
      q.scrollTop = 0;
      var tabButton = document.getElementById(tabId);
      var tabButtons = document.getElementsByClassName('tab_button');
      for (i = 0; i < tabButtons.length; i++) {
        tabButtons[i].className = tabButtons[i].className.replace(' active', '');
      }
      tabButton.className += ' active';
      // Fenster springt aus dem Ordner auf (wie das Szenenfenster beim Ausspielen einer Karte)
      if (ordner && zu && !reducedMotion()) {
          var b = tabButton.getBoundingClientRect(), r = q.getBoundingClientRect();
          q.style.transformOrigin = (b.left + b.width / 2 - r.left) + 'px ' + (b.bottom - r.top) + 'px';
          q.animate([{transform: 'scale(0.1)', opacity: 0}, {transform: 'none', opacity: 1}],
                    {duration: 380, easing: 'cubic-bezier(.2,.7,.3,1)'});
      }
      window.statusTab = newTab;
      window.updateSidebar();
  };

  window.closeOrdner = function() {
      document.body.classList.add('ordner-zu');
      var b = document.querySelector('.tab_button.active');
      if (b) b.classList.remove('active');
  };

  window.onDisplayContent = function() {
      window.updateSidebar();
  };

  /*
   * This function copied from the code for Infinite Space Battle Simulator
   *
   * quality - a number between max and min
   * qualityName - the name of the quality
   * max and min - numbers
   * colors - if true/1, will use some color scheme - green to yellow to red for high to low
   * */
  window.generateBar = function(quality, qualityName, max, min, colors) {
      var bar = document.createElement('div');
      bar.className = 'bar';
      var value = document.createElement('div');
      value.className = 'barValue';
      var width = (quality - min)/(max - min);
      if (width > 1) {
          width = 1;
      } else if (width < 0) {
          width = 0;
      }
      value.style.width = Math.round(width*100) + '%';
      if (colors) {
          value.style.backgroundColor = window.probToColor(width*100);
      }
      bar.textContent = qualityName + ': ' + quality;
      if (colors) {
          bar.textContent += '/' + max;
      }
      bar.appendChild(value);
      return bar;
  };


  window.justLoaded = true;
  window.statusTab = "status";
  window.dendryModifyUI = main;
  console.log("Modifying stats: see dendryUI.dendryEngine.state.qualities");

  window.increaseFontSize = function() {
        window.dendryUI.font_size += 0.1;
        var fs = window.dendryUI.font_size;
        var sidebar_fs = fs - 0.1;
        document.getElementById("content").setAttribute("style", "font-size: " + fs + "em;");
        document.getElementById("stats_sidebar").setAttribute("style", "font-size: " + sidebar_fs + "em;");
        document.getElementById('font_size_value').textContent = window.dendryUI.font_size.toFixed(1) + "em";
        window.dendryUI.saveSettings();
  }

  window.decreaseFontSize = function() {
        window.dendryUI.font_size -= 0.1;
        var fs = window.dendryUI.font_size;
        var sidebar_fs = fs - 0.1;
        document.getElementById("content").setAttribute("style", "font-size: " + fs + "em;");
        document.getElementById("stats_sidebar").setAttribute("style", "font-size: " + sidebar_fs + "em;");
        document.getElementById('font_size_value').textContent = window.dendryUI.font_size.toFixed(1) + "em";
        window.dendryUI.saveSettings();
  }

  window.onload = function() {
    window.dendryUI.loadSettings({show_portraits: false});
    // Engine-Texte (dendrynexus) ins Deutsche übertragen
    var alertDE = {'Saved.': 'Gespeichert.', 'Loaded.': 'Geladen.', 'No save available.': 'Kein Spielstand vorhanden.',
                   'Saving and loading is currently disabled.': 'Speichern und Laden ist derzeit deaktiviert.'};
    var origAlert = window.alert.bind(window);
    window.alert = function(msg) { origAlert(alertDE[msg] || msg); };
    var origPopulate = window.dendryUI.populateSaveSlots;
    window.dendryUI.populateSaveSlots = function() {
      origPopulate.apply(this, arguments);
      var de = {'Load': 'Laden', 'Save': 'Speichern', 'Empty': 'Leer'};
      document.querySelectorAll('[id^=save_button_], [id^=save_info_]').forEach(function(el) {
        if (de[el.textContent]) { el.textContent = de[el.textContent]; }
      });
    };
    window.dendryUI.language = "de";
    if (window.dendryUI.dark_mode) {
        document.body.classList.add('dark-mode');
    }
    // neue Inhalte (Szenentext, Auswahl, Karten) für die Spielfläche aufbereiten
    var ztTimer = null;
    new MutationObserver(function() {
        if (ztTimer) return;
        ztTimer = setTimeout(function() { ztTimer = null; window.decorateContent(); }, 0);
    }).observe(document.getElementById('content'), {childList: true, subtree: true}); // Karten ersetzt die Engine innerhalb der Listen
    window.decorateContent(); // die erste Seite (Hauptmenü) steht schon, bevor der Observer läuft
    // Einstellungen und Speichern/Laden klappen als Teil der Kopfleiste auf und legen sich über die Seite (game.css „Fenster“)
    ['options', 'save'].forEach(function(id) { document.querySelector('#mid_panel > header').appendChild(document.getElementById(id)); });
    // ein Klick außerhalb der Kopfleiste schließt ein offenes Fach und wirkt sonst nicht (keine Karte versehentlich ausspielen)
    document.addEventListener('click', function(evt) {
        if (!window.kopfFachOffen() || evt.target.closest('header')) return;
        evt.preventDefault(); evt.stopPropagation();
        window.kopfFach(null);
    }, true);
    document.addEventListener('keydown', function(evt) { if (evt.key == 'Escape' && window.kopfFachOffen()) window.kopfFach(null); });
    // fresh browser profiles have no saved font size yet
    if (typeof window.dendryUI.font_size !== 'number') {
        window.dendryUI.font_size = 1.1;
    }
    if (window.dendryUI.font_size != 1.1) {
        var fs = window.dendryUI.font_size;
        var sidebar_fs = fs - 0.1;
        document.getElementById("content").setAttribute("style", "font-size: " + fs + "em;");
        document.getElementById("stats_sidebar").setAttribute("style", "font-size: " + sidebar_fs + "em;");
    }
    document.getElementById('font_size_value').textContent = window.dendryUI.font_size.toFixed(1) + "em";
    window.pinnedCardsDescription = "Beraterkarten: Aktionen sind nur alle 6 Monate nutzbar.";
  };

  window.handDescription = "Hand – klicke auf eine Karte, um sie auszuspielen.";
  window.deckDescription = "Stapel – klicke auf einen Stapel, um eine Karte zu ziehen.";
  window.pinnedCardsDescription = window.pinnedCardsDescription || "Beraterkarten: Aktionen sind nur alle 6 Monate nutzbar.";
}());
