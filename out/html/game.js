// Einstieg: Anbindung an die Engine (dendrynexus), Autospeichern, Start. Spielfläche, Reiter und Lageleiste: spiel/*.js
(function() {
  var ui;

  var main = function(dendryUI) {
    ui = dendryUI;
    // Ordner starten geschlossen, kein Reiter ist gewählt (game.css „Seitenleiste als Ordnerreihe“)
    if (window.matchMedia('(min-width: 1024px)').matches) {
        document.body.classList.add('ordner-zu');
        document.getElementById('government_tab').classList.remove('active');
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

    // Spielstände mit alten Szenennamen beim Laden übersetzen (spiel/spielstand.js)
    var origSetState = enginePrototype.setState;
    enginePrototype.setState = function(state) { window.SPIEL.monatVergessen(); return origSetState.call(this, window.SPIEL.uebersetzeStand(state)); };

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

  window.onDisplayContent = function() {
      window.updateSidebar();
  };

  window.justLoaded = true;
  window.statusTab = "status.government";
  window.dendryModifyUI = main;
  console.log("Modifying stats: see dendryUI.dendryEngine.state.qualities");

  window.onload = function() {
    window.dendryUI.loadSettings({show_portraits: false});
    window.dendryUI.language = "de";
    window.MENUE.init(); // Ansicht anwenden, Fächer „Einstellungen“ und „Speichern/Laden“ aufbauen (menue.js)
    // neue Inhalte (Szenentext, Auswahl, Karten) für die Spielfläche aufbereiten
    var ztTimer = null;
    new MutationObserver(function() {
        if (ztTimer) return;
        ztTimer = setTimeout(function() { ztTimer = null; window.decorateContent(); }, 0);
    }).observe(document.getElementById('content'), {childList: true, subtree: true}); // Karten ersetzt die Engine innerhalb der Listen
    window.decorateContent(); // die erste Seite (Hauptmenü) steht schon, bevor der Observer läuft
    window.pinnedCardsDescription = "Beraterkarten: Aktionen sind nur alle 6 Monate nutzbar.";
  };

  window.handDescription = "Hand – klicke auf eine Karte, um sie auszuspielen.";
  window.deckDescription = "Stapel – klicke auf einen Stapel, um eine Karte zu ziehen.";
  window.pinnedCardsDescription = window.pinnedCardsDescription || "Beraterkarten: Aktionen sind nur alle 6 Monate nutzbar.";
}());
