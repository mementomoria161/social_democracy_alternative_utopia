// Alte Spielstände übersetzen: Szenen, die bis Dezember 2026 noch Namen aus der Weimar-Vorlage trugen, heißen seitdem nach ihrem
// Inhalt. Ein Stand merkt sich Szenen-IDs (aktuelle Szene, Besuche, Handkarten), deshalb werden sie beim Laden umgeschrieben.
// Wird eine Szene umbenannt, kommt sie hier dazu; bestehende Einträge bleiben stehen.
(function() {
  var SPIEL = window.SPIEL;

  var NEUE_IDS = {
      '1934_end': 'bilanz_2030', 'game_over_1934': 'spielende_2030', 'black_thursday': 'zollkrieg',
      'panzerkreuzer': 'kampfjets', 'panzerkreuzer_ministry': 'kampfjets_ministerium', 'panzerkreuzer_b': 'ruestungspaket',
      'presidential_election_1932': 'bundespraesidentenwahl_2027', 'harzburg_front': 'brandmauer_wackelt',
      'sklarek_affair': 'bauaffaere', 'march_on_berlin': 'umsturzplaene', 'center_party_conference': 'unionsparteitag',
      'unemployment_insurance_1': 'sozialkassen_streit', 'unemployment_insurance_weimar': 'arbeitslosenversicherung_krise',
      'sapd_formed': 'soziale_linke_gegruendet', 'srpd_formed': 'neue_mitte_gegruendet', 'deport_hitler': 'afd_verbotsverfahren',
      'iron_front': 'demokratiebuendnis', 'reichsbanner': 'demokratiebewegung', 'prussian_affairs': 'laenderpolitik',
      'war_guilt': 'rechte_netzwerke'
  };
  // Karten, deren Timer nach der Szene heißt (easy_discard setzt card.id + '_timer' zurück)
  var NEUE_TIMER = ['iron_front', 'reichsbanner', 'prussian_affairs', 'war_guilt'];
  var hat = function(o, k) { return Object.prototype.hasOwnProperty.call(o, k); };

  var neueId = function(id) {
      var teile = id.split('.');
      if (hat(NEUE_IDS, teile[0])) teile[0] = NEUE_IDS[teile[0]];
      return teile.join('.');
  };
  // Szenen-IDs in Texten, Listen und als Schlüssel ersetzen
  var uebersetze = function(x) {
      if (typeof x == 'string') return neueId(x);
      if (Array.isArray(x)) return x.map(uebersetze);
      if (!x || typeof x != 'object') return x;
      var neu = {};
      Object.keys(x).forEach(function(k) { neu[neueId(k)] = uebersetze(x[k]); });
      return neu;
  };

  // Ändert den Spielstand (state der Engine) an Ort und Stelle; neue Stände bleiben, wie sie sind
  SPIEL.uebersetzeStand = function(state) {
      ['sceneId', 'sceneIdsSinceGoTo', 'rootSceneId', 'visits', 'prevSpecialSceneId', 'prevSceneId', 'prevTopSceneId', 'jumpSceneId',
          'sceneStack', 'currentHands', 'lastDrawnCard', 'lastPlayedCard'].forEach(function(k) {
          if (state[k]) state[k] = uebersetze(state[k]);
      });
      var Q = state.qualities || {};
      // Zwischenseite „Bevor der Monat endet“ (bis Dez. 2026): offene Eventkarten liegen jetzt auf der Hand
      if (state.sceneId == 'post_event.cards_choice') state.sceneId = Q.difficulty < 0 || Q.hand_size == 4 ? 'main.main_easy' : 'main';
      // Schwierigkeit und Parteiwahl (bis Dez. 2026 eigene Seiten) stehen jetzt gemeinsam auf root.start_page
      if (/^root\.(party_choice|difficulty_choice)$/.test(state.sceneId)) state.sceneId = 'root.start_page';
      NEUE_TIMER.forEach(function(alt) {
          var a = alt + '_timer';
          if (!hat(Q, a)) return;
          Q[NEUE_IDS[alt] + '_timer'] = Q[a];
          delete Q[a];
      });
      if (Array.isArray(Q.timers)) {
          Q.timers = Q.timers.map(function(t) { return NEUE_TIMER.indexOf(t) >= 0 ? NEUE_IDS[t] : t; });
      }
      return state;
  };
}());
