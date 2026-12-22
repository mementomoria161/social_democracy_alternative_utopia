// Gemeinsame Helfer der Dateien in spiel/: Zahlen und Datum formatieren, Design und Bewegung abfragen, Monatsnamen, d3 auf Deutsch.
// Jede Datei kapselt ihre Namen; was andere Dateien brauchen, steht in window.SPIEL. Reihenfolge der Dateien: index.html.
(function() {
  var SPIEL = window.SPIEL = {};

  var klassisch = function() { return document.documentElement.getAttribute('data-design') == 'klassisch'; }; // Design (index.html)
  var reducedMotion = function() { return document.body.classList.contains('ohne-bewegung') || window.matchMedia('(prefers-reduced-motion: reduce)').matches; };
  var econNum = function(x, digits) {
      return (x < 0 ? '−' : '') + Math.abs(x).toFixed(digits === undefined ? 1 : digits).replace('.', ',');
  };
  var econDate = function(d) { return d3.timeFormat('%b %Y')(new Date(d)); };
  var grpEsc = function(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); };

  // Schriftfarbe auf einer Farbfläche: Weiß, solange der Kontrast für große oder fette Schrift reicht (3,5 : 1), sonst Schwarz
  var tinte = function(farbe) {
      var c = d3.rgb(farbe), l = [c.r, c.g, c.b].map(function(v) { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
      return 1.05 / (0.2126 * l[0] + 0.7152 * l[1] + 0.0722 * l[2] + 0.05) >= 3.5 ? '#fff' : '#151515';
  };

  // Umfrage-Tab: Verlauf seit der Bundestagswahl 2021, gesamt oder je Wählergruppe
  if (window.d3) {
      d3.timeFormatDefaultLocale({dateTime: '%A, der %e. %B %Y, %X', date: '%d.%m.%Y', time: '%H:%M:%S',
          periods: ['AM', 'PM'], days: ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'],
          shortDays: ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'],
          months: ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'],
          shortMonths: ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez']});
  }
  var AKTUELL_MONTHS = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];

  Object.assign(SPIEL, {reducedMotion: reducedMotion, AKTUELL_MONTHS: AKTUELL_MONTHS, econNum: econNum, grpEsc: grpEsc, econDate: econDate, klassisch: klassisch, tinte: tinte});
}());
