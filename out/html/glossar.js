// Glossar-Tooltips (Dez. 2026). Begriffe erklären sich dort, wo sie stehen: im Szenentext (#content), in den Reitern links
// (#qualities) und in Tooltips selbst. Zeigt man auf einen Begriff, folgt der Tooltip dem Mauszeiger; füllt sich der Kreis oben
// rechts, ist er fest (Rahmen wechselt) und man kann hineinfahren und dort weitere Begriffe öffnen. Klick oder Tastatur öffnen
// ihn sofort fest; Escape oder ein Klick daneben schließen alle.
//
// Einträge stehen in glossar_daten.js:  GLOSSAR.add({id, title, terms, text, when})
//   terms  Liste regulärer Ausdrücke als String (Groß-/Kleinschreibung zählt, nur ganze Wörter, Gruppen nur als (?:…), kein \-).
//          Passen mehrere, gewinnt der längste Ausdruck („SPD-Linke“ vor „SPD“).
//   title, text  String oder function(Q) mit HTML.  when(Q)  nur dann verlinken (z. B. je Spielerpartei).  wide: true  breiter (lange Texte).
// Freier Tooltip ohne Eintrag: Attribut data-tip="HTML" (und optional data-tip-title) an einem beliebigen Element.
// Nicht verlinkt wird in Links, Knöpfen, Karten, SVG und in allem mit class="no-gl"; sonst jedes Vorkommen (im eigenen Tooltip nicht).
(function() {
  var LOCK_MS = 900, GRACE_MS = 350;
  var TRIG = '[data-gl],[data-tip]';
  var SKIP = 'a,button,input,textarea,select,script,style,svg,[onclick],[role=button],.card,.card-title,.gl,.no-gl,.gl-pop-title,.viz_tip';
  var entries = [], byId = {}, loaders = [], cache = null;

  var G = window.GLOSSAR = {
      add: function(e) {
          if (byId[e.id]) entries.splice(entries.indexOf(byId[e.id]), 1);
          entries.push(e);
          byId[e.id] = e;
          cache = null;
      },
      get: function(id) { return byId[id]; },
      // Einträge, die Spieldaten brauchen (z. B. Interessengruppen aus groups_data): laufen einmal, sobald das Spiel geladen ist
      onReady: function(fn) { loaders.push(fn); },
      escape: function(s) { return String(s).replace(/[.*+?^${}()|[\]\\\/]/g, '\\$&'); }
  };
  var quals = function() {
      var e = window.dendryUI && window.dendryUI.dendryEngine;
      return (e && e.state && e.state.qualities) || {};
  };
  var val = function(x, Q) { return typeof x == 'function' ? x(Q) : x; };

  // ein regulärer Ausdruck für alle aktiven Begriffe, längste zuerst, je Begriff eine Gruppe
  var matcher = function(Q) {
      while (loaders.length) loaders.shift()();
      var act = entries.filter(function(e) { return !e.when || e.when(Q); });
      var key = act.map(function(e) { return e.id; }).join(',');
      if (cache && cache.key == key) return cache;
      var list = [];
      act.forEach(function(e) { e.terms.forEach(function(t) { list.push([t, e.id]); }); });
      list.sort(function(a, b) { return b[0].length - a[0].length; });
      cache = {key: key, ids: list.map(function(l) { return l[1]; }), re: !list.length ? null :
          new RegExp('(?<![\\p{L}\\p{N}])(?:' + list.map(function(l) { return '(' + l[0] + ')'; }).join('|') + ')(?![\\p{L}\\p{N}*])', 'gu')};
      return cache;
  };

  G.link = function(root, skipId) {
      var Q = quals();
      if (!root || !Q.year || !window.dendryUI.game) return; // Startmenü: noch keine Spielwerte
      var m = matcher(Q);
      if (!m.re) return;
      var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {acceptNode: function(n) {
          var p = n.parentElement;
          return !p || p.closest(SKIP) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
      }});
      var nodes = [];
      while (walker.nextNode()) nodes.push(walker.currentNode);
      nodes.forEach(function(n) {
          var s = n.nodeValue, last = 0, frag = null, r;
          m.re.lastIndex = 0;
          while ((r = m.re.exec(s))) {
              var id = m.ids[r.slice(1).findIndex(function(x) { return x !== undefined; })];
              if (id == skipId) continue;
              frag = frag || document.createDocumentFragment();
              frag.appendChild(document.createTextNode(s.slice(last, r.index)));
              var sp = document.createElement('span');
              sp.className = 'gl';
              sp.setAttribute('data-gl', id);
              sp.tabIndex = 0;
              sp.textContent = r[0];
              frag.appendChild(sp);
              last = r.index + r[0].length;
          }
          if (frag) {
              frag.appendChild(document.createTextNode(s.slice(last)));
              n.parentNode.replaceChild(frag, n);
          }
      });
  };

  // Stapel offener Tooltips; stack[d] hat die Tiefe d (0 = aus dem Text, 1 = aus einem Tooltip …)
  var stack = [], pruneTimer = null;
  var closeFrom = function(d) {
      while (stack.length > d) {
          var p = stack.pop();
          clearTimeout(p.lockT);
          p.el.remove();
          p.anchor.removeAttribute('aria-describedby');
      }
  };
  var lock = function(p) {
      if (p.locked) return;
      p.locked = true;
      clearTimeout(p.lockT);
      p.el.classList.add('locked');
  };
  // rechts oberhalb des Zeigers, an den Fensterrändern gespiegelt
  // mit data-tip-neben am Auslöser oder darüber: neben dem genannten Element, wenn dort Platz ist (Grafiken, die der Tooltip sonst verdeckt)
  var place = function(el, x, y, trig) {
      var w = el.offsetWidth, h = el.offsetHeight, vw = window.innerWidth, vh = window.innerHeight;
      var left = x + 14, top = y - 14 - h;
      var n = trig && trig.closest('[data-tip-neben]'), neben = n && document.querySelector(n.getAttribute('data-tip-neben'));
      var rechts = neben ? neben.getBoundingClientRect().right + 10 : vw;
      if (rechts + w <= vw - 8) { left = rechts; top = Math.min(vh - h - 8, y - h / 2); }
      if (left + w > vw - 8) left = Math.max(8, x - 14 - w);
      if (top < 8) top = Math.min(vh - h - 8, y + 18);
      el.style.left = left + 'px';
      el.style.top = Math.max(8, top) + 'px';
  };
  var open = function(trig, d, x, y, locked) {
      closeFrom(d);
      var Q = quals(), id = trig.getAttribute('data-gl'), e = id && byId[id];
      var title = e ? val(e.title, Q) : trig.getAttribute('data-tip-title') || '';
      var html = e ? val(e.text, Q) : trig.getAttribute('data-tip') || '';
      if (!title && !html) return;
      var el = document.createElement('div');
      el.className = 'gl-pop' + (e && e.wide ? ' wide' : '');
      el.id = 'gl-pop-' + d;
      el.setAttribute('role', 'tooltip');
      el.setAttribute('data-depth', d);
      el.style.setProperty('--gl-lock', LOCK_MS + 'ms');
      el.innerHTML = '<svg class="gl-ring" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6"/>' +
          '<circle class="gl-ring-fill" cx="8" cy="8" r="6"/></svg>' +
          (title ? '<div class="gl-pop-title">' + title + '</div>' : '') + '<div class="gl-pop-body">' + html + '</div>';
      document.body.appendChild(el);
      G.link(el, id);
      trig.setAttribute('aria-describedby', el.id);
      var p = {el: el, anchor: trig, locked: false};
      stack.push(p);
      place(el, x, y, trig);
      if (locked) lock(p);
      else p.lockT = setTimeout(function() { lock(p); }, LOCK_MS);
  };
  var depthOf = function(el) {
      var p = el && el.closest && el.closest('.gl-pop');
      return p ? +p.getAttribute('data-depth') : -1;
  };
  // alles tiefer als keep schließen: noch lose Tooltips sofort, feste nach einer Gnadenfrist (Weg vom Begriff in den Tooltip)
  var prune = function(keep) {
      clearTimeout(pruneTimer);
      for (var i = stack.length - 1; i > keep; i--) if (!stack[i].locked) closeFrom(i);
      if (stack.length > keep + 1) pruneTimer = setTimeout(function() { closeFrom(keep + 1); }, GRACE_MS);
  };
  var hover = function(t, x, y, locked) {
      if (!t || !t.closest) return;
      var trig = t.closest(TRIG), keep = depthOf(t);
      if (trig) {
          var d = depthOf(trig) + 1;
          if (!(stack[d] && stack[d].anchor === trig)) open(trig, d, x, y, locked);
          else if (locked) lock(stack[d]);
          keep = d;
      }
      prune(keep);
  };
  // Seitenwechsel und neu gezeichnete Reiter: Tooltips zu verschwundenen Begriffen schließen
  G.cleanup = function() {
      for (var i = 0; i < stack.length; i++) if (!stack[i].anchor.isConnected) { closeFrom(i); return; }
  };

  document.addEventListener('mouseover', function(ev) { hover(ev.target, ev.clientX, ev.clientY, false); });
  document.addEventListener('mousemove', function(ev) {
      var p = stack[stack.length - 1];
      if (p && !p.locked && p.anchor.contains(ev.target)) place(p.el, ev.clientX, ev.clientY, p.anchor);
  });
  document.addEventListener('click', function(ev) {
      if (ev.target.closest && ev.target.closest(TRIG)) hover(ev.target, ev.clientX, ev.clientY, true);
      else if (depthOf(ev.target) < 0) closeFrom(0);
  });
  document.addEventListener('focusin', function(ev) {
      var t = ev.target;
      if (t.closest && t.closest(TRIG)) {
          var r = t.getBoundingClientRect();
          hover(t, r.right, r.top, true);
      } else if (depthOf(t) < 0) closeFrom(0);
  });
  document.addEventListener('keydown', function(ev) { if (ev.key == 'Escape') closeFrom(0); });

  // Reiter links: neu gezeichnete Inhalte verlinken (Szenentext: decorateContent in spiel/karten.js)
  window.addEventListener('load', function() {
      var side = document.getElementById('ordner_fenster'), t = null; // Pillen und Inhalt
      if (!side) return;
      new MutationObserver(function() {
          if (t) return;
          t = setTimeout(function() { t = null; G.cleanup(); G.link(side); }, 120);
      }).observe(side, {childList: true, subtree: true});
  });
}());
