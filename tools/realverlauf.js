// Prüft das Wahlmodell (wahl_data.scene.dry) am realen Verlauf: spielt die Entscheidungen nach, die die gespielte Partei bis
// November 2026 wirklich getroffen hat, ohne zusätzliche Aktionskarten, und vergleicht jeden Monat mit den realen Umfragen.
// Usage (nach dem Build): node tools/realverlauf.js [spd|linke] [kurz]     Das Modell kennt die realen Werte nicht.
const path = require('path'), fs = require('fs'), repo = path.resolve(__dirname, '..');
const engine = require(path.join(repo, 'node_modules/dendrynexus/lib/engine.js'));
const log = console.log, player = process.argv[2] === 'linke' ? 'linke' : 'spd', kurz = process.argv.includes('kurz');
global.window = {}; global.document = { getElementById: () => null };
require(path.join(repo, 'out/html/umfragen_real.js'));
const REAL = window.UMFRAGEN_REAL;
// reale Entscheidungen je Szene (Reihenfolge = Vorrang)
const WEG = {
  spd: ['ampel_aus.frueh', 'restgesetze.kindergeld', 'restgesetze.deutschlandticket', 'restgesetze.fertig', 'k_frage.scholz', 'spd_kandidatur', 'vertrauensfrage.angriff',
    'wahlprogramm_2025.investitionen', 'migrationsdebatte_2025.behoerden', 'brandmauer_januar_2025.kritik', 'tv_duell_2025.kompetenz', 'bundestagswahl.grand_coalition', 'bundestagswahl.join_union',
    'bundestagswahl.union_chancellor', 'sondervermoegen_2025.gross', 'mitgliedervotum_2025.laufen', 'kanzlerwahl_2025.vertrauen', 'zollstreit_2025.deal', 'spd_parteitag_2025.afd_verbot',
    'verfassungsrichterwahl_2025.neu', 'kommunalwahl_nrw_2025.analyse', 'stromsteuer.industrie', 'grundsicherung_2025.mittragen', 'rentenpaket_2025.kommission', 'klima_heizungsgesetz.mittragen',
    'landtagswahlen_maerz_2026.analyse', 'golfkrieg_2026.diplomatie', 'tankrabatt_2026.mittragen', 'wehrdienst.freiwillig', 'landtagswahlen_september_2026.weiter'],
  linke: ['ampel_aus.linke_basis', 'restgesetze.lk_angebot', 'vertrauensfrage.linke_preise', 'wahlprogramm_2025.linke_mieten', 'migrationsdebatte_2025.zusammenhalt', 'brandmauer_januar_2025.demos',
    'tv_duell_2025.linke_netz', 'bundestagswahl.right_coalition', 'sondervermoegen_2025.linke_bundesrat', 'kanzlerwahl_2025.opposition', 'grundsicherung_2025.lk_rede', 'rentenpaket_2025.lk_enthalten',
    'landtagswahlen_september_2026.lk_berlin_r2g']
}[player];
// Aktionskarten, die zum realen Verlauf gehören: der Haustürwahlkampf der Linken im Winter 2024/25
const AKTION = player === 'linke' ? { '2024-12': 'campaigning.doors', '2025-1': 'campaigning.doors', '2025-2': 'campaigning.doors' } : {};
const fehler = []; console.log = (a, b) => { if (a === 'Error:' && !/d3 is not defined|dendryEngine/.test(String(b))) fehler.push(String(b && b.stack || b).split('\n').slice(0, 3).join(' ').slice(0, 260)); };
function UI() {} engine.UserInterface.makeParentOf(UI);
const json = fs.readFileSync(path.join(repo, 'out/game.json'), 'utf8');
engine.convertJSONToGame(json, (err, game) => {
  if (err) throw err;
  const seed = { v: 7 }; Math.random = () => (seed.v = (seed.v * 16807) % 2147483647) / 2147483647; // Lauf wiederholbar
  const ui = new UI(), e = new engine.DendryEngine(ui, game); ui.dendryEngine = e; e.beginGame();
  const P = REAL.KOPF, rows = [], offen = new Set(); let schritt = 0, last = '';
  while (schritt++ < 1500 && !e.state.gameOver) {
    const Q = e.state.qualities, k = Q.year + '-' + Q.month;
    if (Q.wm && k !== last && e.state.sceneId.startsWith('main')) {
      last = k; const s = Q.wm.s, sl = p => game.WAHL.slot(Q, p);
      rows.push({ k, m: P.map(p => s[sl(p)]), z: Q.wm.zuf, w: Object.assign({}, Q.wm.x), mig: Q.mig_sal, pr: Q.pro_republic, cd: Q.coalition_dissent, norm: Q.wm.norm, gov: Q.coalition_name });
      if (k === '2026-11') break;
    }
    const all = e.getCurrentChoices() || [], ch = all.filter(c => c.canChoose !== false && !/debug_start|easy_discard|cancel_advisor|credits|custom/.test(c.id));
    let c;
    if (e.state.sceneId.startsWith('main')) {
      c = ch.find(x => ((game.scenes[x.id] || {}).tags || []).includes('eventkarte'));
      if (!c && AKTION[k]) {
        const [karte, wahl] = [AKTION[k].split('.')[0], AKTION[k]]; delete AKTION[k];
        Q.resources = Math.max(1, Q.resources); e.goToScene(karte);
        const da = e.getCurrentChoices() || [], i = da.findIndex(x => x.id === wahl); if (i >= 0) { e.choose(i); continue; }
      }
      if (!c) { Q.month_actions = 1; e.goToScene('post_event'); continue; }   // Monat ohne eigene Aktionskarte beenden
    } else {
      const i = WEG.findIndex(w => ch.some(x => x.id.startsWith(w)));
      c = (i >= 0 && ch.find(x => x.id.startsWith(WEG[i]))) || ch.find(x => x.id === 'root.choose_' + player) || ch.find(x => x.id === 'root.party_' + player) || ch.find(x => /^root\.(start|intro_normal)$/.test(x.id)) || ch[ch.length - 1];
      if (i < 0 && Q.started && ch.length > 1) offen.add(k + ' ' + e.state.sceneId + ' → ' + (c && c.id));
    }
    if (!c) break;
    e.choose(all.indexOf(c));
  }
  console.log = log; if (fehler.length) log(fehler.length + ' FEHLER: ' + [...new Set(fehler)].slice(0, 5).join('\n'));
  if (!rows.length) log('steht bei ' + e.state.sceneId + ' ' + JSON.stringify((e.getCurrentChoices() || []).map(c => c.id)));
  const n1 = x => (x < 0 ? '' : ' ') + x.toFixed(1).padStart(4);
  if (!kurz) log('Monat    ' + P.map(p => p.padEnd(13)).join('') + 'zuf  mig  vert norm sozial wirt klima Koalition');
  let su = P.map(() => 0), n = 0, mx = 0, endmax = 0;
  rows.forEach(r => {
    const real = REAL.MONATE[r.k]; if (!real) return;
    const d = r.m.map((v, i) => v - real[i]); d.forEach((x, i) => { su[i] += Math.abs(x); mx = Math.max(mx, Math.abs(x)); }); n++;
    if (!kurz) log(r.k.padEnd(8) + r.m.map((v, i) => n1(v) + '(' + (d[i] >= 0 ? '+' : '') + d[i].toFixed(1) + ')  ').join('') + [r.z, r.mig, r.pr, r.norm, r.w.soziales, r.w.wirtschaft, r.w.klima].map(x => String(Math.round(x)).padStart(4)).join(' ') + ' ' + r.gov + ' ' + r.cd);
  });
  log('Mittlere Abweichung in Punkten, ' + player + '-Spiel, ' + n + ' Monate: ' + P.map((p, i) => p + ' ' + (su[i] / n).toFixed(2)).join(', ') + ' | alle ' + (su.reduce((a, b) => a + b) / n / P.length).toFixed(2) + ', größte ' + mx.toFixed(1));
  if (!kurz && offen.size) log('Ohne Vorgabe (letzte Option):\n  ' + [...offen].join('\n  '));
});
