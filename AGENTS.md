# AGENTS.md – Regeln für alle, die an diesem Spiel arbeiten (Menschen und KI-Agenten)

Spiel: **Sozialdemokratie: Eine alternative Utopie**, ein Port von *Social Democracy: An Alternate History* (Autumn Chen, MIT) in die Bundesrepublik der Gegenwart.
Gesamtplan und Entscheidungen: `PORT_2026.md`. Diese Datei hier ist verbindlich.

## Verbindliche Regeln

1. **Bildlizenzen.** Jedes Bild im Spiel muss frei verwendbar sein: **gemeinfrei (Public Domain), CC0, CC BY oder CC BY-SA** (jede Version). Verboten: NC (nicht kommerziell), ND (keine Bearbeitung), „Fair Use“, Pressefotos, Agenturbilder, Screenshots aus Medien, KI-Bilder mit unklarer Herkunft, alles ohne nachprüfbare Lizenz. Quelle ist in der Regel Wikimedia Commons.
   - Jedes neue Bild bekommt sofort einen Eintrag in `credits_images.txt` **und** in der Szene `source/scenes/credits.scene.dry` (Abschnitt „Bildquellen“): Datei, Urheber*in, Titel, Quell-URL, Lizenz mit Lizenz-URL. Bearbeitungen (Ausschnitt) vermerken.
   - Werkzeug: `python -I tools/commons_images.py jobs.json` (lädt nur erlaubte Lizenzen, hängt den Nachweis an `credits_images.txt` an; die Credits-Szene danach selbst nachziehen).
   - Ablage: `out/html/img/` (Themenbilder 960 px breit), Porträts `out/html/img/portraits/Name.jpg` (480 px, Umlaute als ae/oe/ue/ss, Leerzeichen als `_`).
   - Bilder für allgemeine Themen sollen für beide spielbaren Parteien passen; parteispezifische Szenen (Parteitag, Infostand, Wahlkampf) bekommen je ein eigenes Bild pro Partei.
2. **Sprache.** Alle Spieltexte direkt auf Deutsch im Quelltext, gendern mit Sternchen (`Arbeitnehmer*innen`). Kommentare im Code dürfen englisch oder deutsch sein.
3. **Reale Personen** respektvoll und politisch plausibel darstellen; nichts über ihr Privatleben erfinden. Was ab dem Spielstart passiert, ist Fiktion und wird als solche gekennzeichnet.
4. **Fakten bis heute** (Stand der Arbeit: November 2026) sollen stimmen: Wahlergebnisse, Umfragen, Wirtschafts- und Klimadaten mit Quelle (Destatis, Bundesagentur für Arbeit, Umweltbundesamt, AG Energiebilanzen, Bundeswahlleiterin, Wikipedia-Umfragetabellen). Quellen im Code-Kommentar nennen.
5. **Git.** Direkt auf `main` committen (das Repo ist ein Fork), ein Commit pro Meilenstein, deutsche Commit-Nachricht. Nicht pushen.
6. **Keine Git-Worktrees mit verlinktem `node_modules`** (Junction/Symlink): `git worktree remove --force` löscht sonst das echte `node_modules`. Für Vorher/Nachher-Vergleiche lieber `git stash` oder einen Build des alten Stands in ein Scratch-Verzeichnis. Lokaler Patch nach `npm ci`: in `node_modules/dendrynexus/lib/cli/utils.js` `sourcePath.replace(/\\/g, '/')` (Windows-Pfade).
7. **Vor jedem Commit**: Build, Linkprüfung und Simulation müssen sauber laufen (siehe unten). Keine Laufzeitfehler, keine Endlosschleifen.

## Bauen und testen

```
npx dendrynexus make-html          # baut out/game.json (Warnung "Overwriting existing HTML content" ist normal)
cp out/game.json out/html/
python -I tools/check_links.py     # 0 kaputte Verweise
node tools/sim.js . 20             # 20 Zufallsläufe headless; meldet Fehler, Endlosschleifen, gesehene Events
python -I tools/check_text_style.py # 0 Fundstellen: Gender-Sternchen als \*, Leerzeichen an [? … ?], Kanzleranrede
node tools/playlog.js . spd 7 /tmp/spd.md   # optional: kompletter Textmitschnitt eines Spiels zum Gegenlesen
```

Browser: `.claude/launch.json` (`python -m http.server 8765 -d out/html`), dann `http://localhost:8765`.

## Architektur in Kürze

- **Engine**: dendrynexus (Dendry-Fork). Inhalte sind Szenen in `source/scenes/**/*.scene.dry`. Eine Datei = eine Szene, `@id` darin = Unterszene (`datei.id`).
- **Kopfzeilen**: `title`, `subtitle`, `tags` (`event`, `party_affairs`, `govt_affairs`, Berater-Tags), `view-if`, `choose-if`, `unavailable-subtitle`, `on-arrival` (einfache Syntax `a += 1; b = 2 if c > 3` oder JS in `{! ... !}` mit `Q` = Qualities), `go-to: ziel if bedingung; ...`, `max-visits`, `priority`, `card-image`, `face-image`, `set-bg`, `new-page`.
- **Text**: `[+ quality +]` fügt einen Wert ein, `[+ q : qdisplay +]` mit Anzeigeformat (`source/qdisplays/`), `[? if bedingung : Text ?]` bedingt. JS-Blöcke `{! ... !}` auch als `on-display` (z. B. für Diagramme).
- **Ablauf**: `root` (Hauptmenü `root.start_menu`: Neues Spiel, Spiel laden, Einstellungen, Mitwirkende über `img/hauptmenue.jpg`; Startwerte in `root.start`, dort auch „Beginnen (Debug)“; vor dem Spielstart und bis zum Ende von `ampel_aus` ohne Kopf- und Seitenleiste: `body.vorspiel`/`body.titelbild` aus `decorateContent`, Abschnitt „Hauptmenü“ in `game.css`) → `main` (Hand mit Partei-/Regierungsstapel und Beratern) → nach jeder Aktion `post_event`: Monatswechsel, Wirtschaftsmodell, jährliche Umfragedrift, dann unterbrechende Events (`#event`, sortiert nach `priority`), sonst zurück zu `main`.
- **Kartenarten**: Eventkarten (`tags: eventkarte` plus `is-pinned-card: true` und `card-image`) liegen im Monat ihres Ereignisses bei den angehefteten Karten in `main`, kosten keinen Monat und kommen spätestens vor dem Monatswechsel (`post_event.cards_choice`). Nur Bundestagswahl, Prolog (`ampel_aus`), AfD-Machtübernahme und Spielende bleiben `#event` und unterbrechen; sie kommen erst, wenn keine Eventkarte mehr offen ist. Aktionskarten aus den Stapeln Partei- und Regierungsangelegenheiten, dazu Berater; im Bundestagswahlkampf (sechs Monate vor der Wahl) der Sonderstapel `main.wahlkampf` mit allen Karten `#wahlkampf`. Rahmenfarbe je Art: `data-kat` aus `decorateContent` (`game.js`), Abschnitt „Kartenarten“ in `game.css`. Die gerade gespielte Eventkarte (auch die vom Monatsende erzwungene) liegt links neben dem Szenentext (`#played_card`). „Zurück auf die Hand“ ist für alle Karten ein Knopf unten rechts (`decorateContent`): Er stellt den Spielstand vor dem Ausspielen her, solange nichts gewählt ist, sonst löst er die Zurück-Option der Szene aus (`easy_discard`, `cancel_advisor_action`, „Zurück“ bei Beratern), die dafür aus der Liste verschwindet. Neue Karten brauchen keine eigene Zurück-Option.
- **Status „Aktuell“**: ganz unten im Status-Reiter genau die eine wichtigste Sache (Bundestagswahlkampf mit Umfragen, Landtagswahl, Koalitionskrise …), `drawAktuell` in `game.js`.
- **Wahlen**: Unterstützung je Wählergruppe und Partei (`Q.<gruppe>_<partei>`, z. B. `workers_spd`), gewichtet mit der Größe der Gruppe (`Q.workers` …), normalisiert in `post_event` bzw. `election_algorithm`. Sitzanteile `Q.<partei>_r`. Bundestagswahl: `events/bundestagswahl.scene.dry` (5-%-Hürde, Koalitionsbildung).
- **Einstellungen und Speichern/Laden** (`#options`, `#save` in `index.html`) hängt `game.js` beim Start in `#mid_panel`; sie öffnen als Kasten in der Spielfläche (Abschnitt „Fenster“ in `game.css`).
- **Seitenleiste** (ab 1024 px eine Reihe kleiner Ordner oben links mit gezeichnetem SVG-Symbol; Klick öffnet links ein scrollbares Fenster, `body.ordner-zu` = geschlossen, Abschnitt „Seitenleiste als Ordnerreihe“ in `game.css`; darunter Reiter oben): Knöpfe in `out/html/index.html` (`window.changeTab('status.<abschnitt>', '<button-id>')`), Inhalte als Abschnitte in `source/scenes/status.scene.dry`, Zeichencode in `out/html/game.js` (`updateSidebar`, `drawPolls`) oder in `on-display`-Blöcken. d3 v7 ist geladen (`d3-parliament.js` als Helfer). Styles in `out/html/game.css` (Hell- und Dunkelmodus beachten: `body.dark-mode`).
- **Diagramme**: Liniendiagramme immer über `VIZ.line` (`out/html/charts.js`; senkrechte Marken wie Wahlen über `events`). Farben, Kennzahlen, Umschalter und Balken kommen aus dem Abschnitt „Diagramme“ in `game.css` (Stil einer gedruckten Statistik: keine Karten, Schatten oder Rundungen; `--viz-s1` … `--viz-s6` in fester Reihenfolge, hell und dunkel); keine eigenen Hexwerte, Parteifarben ausgenommen. Schrift, Größen und Überschriften aller Reiter regelt der Abschnitt „Seitenleiste“ am Ende von `game.css` (eine Schrift; Text 1em, klein `--side-small`; `h1` Abschnitt, `h2` Unterabschnitt mit Auswahl darunter): neue Inhalte nutzen diese Klassen statt eigener Schriftgrößen. Reale Werte vor dem Spielstart gehören in jede Zeitreihe (`history_data.js`, `REAL_*` in `game.js`, mit Quelle). Lücken notfalls schätzen, aber kennzeichnen: Begründung im Kommentar, im Tooltip mit „≈“ (`estTo` in `VIZ.line`); Liste in `HISTORY.missing`.
- **Zeitreihen**: `Q.party_support_records`, `Q.economic_records` werden in `post_event` monatlich angehängt. Neue Zeitreihen genauso anlegen und in Spielständen kompakt halten (Zahlen runden).
- **Strömungstexte**: einzige Quelle ist `GRP.FAC_DESC` in `groups_data.scene.dry` (Politik-Reiter und Tooltips).
- **Glossar-Tooltips**: Erklärungen zu Begriffen (Parteien, Wählergruppen, Strömungen, Interessengruppen, Institutionen) stehen als Einträge in `out/html/glossar_daten.js` (`GLOSSAR.add({id, title, terms, text, when})`, Regeln oben in `out/html/glossar.js`). Jeder Begriff wird dann überall automatisch verlinkt: Szenentext, Reiter links, andere Tooltips (verschachtelt). Interessengruppen kommen automatisch aus `GRP.groups`. Erklärtexte zu einem Reiter hängen als Eintrag an dessen Überschrift (z. B. „Sonntagsfrage“, „Parteien, Strömungen und Interessengruppen“). Freier Tooltip an einem Element: `data-tip="HTML"`. Eine Bibliothek gibt es nicht mehr; die Chronik der Spielerpartei kommt beim Spielstart (`chronik.scene.dry`).
- **Verhältnisse** (zu Parteien, Gruppen, zwischen Gruppen) immer auf der Skala 0–100 mit den Wörtern aus `qdisplays/relationships.qdisplay.dry` (feindselig … sehr freundlich); der Politik-Reiter färbt sie von Dunkelrot bis Grün (`GRP_REL` in `game.js`).
- **Drei Ressourcen**: Parteiressourcen (`resources`), politisches Kapital (`budget`, Kosten der Regierungskarten; hieß früher „Haushaltsspielraum“) und der Haushaltsspielraum in Mrd. Euro (`hh_spielraum`). Der Bundeshaushalt (Reiter „Haushalt“, `drawHaushalt` in `game.js`) sind reale Sollwerte (`HH_REAL`) plus Änderungen je Posten (`hh_soziales`, `hh_verteidigung` …); Karten kürzen einen Posten oder erhöhen Steuern (+ `hh_spielraum`) und verteilen den Spielraum (− `hh_spielraum`, + Posten), siehe `government_affairs/bundeshaushalt` und `fiscal_policy`.
- **Neue Qualities** immer in `root.start` initialisieren (sonst `undefined` in alten Szenen und Spielständen; im JS defensiv mit `|| 0` lesen).

## Konventionen für mehrere spielbare Parteien

Siehe Abschnitt „Spielbare Parteien“ in `PORT_2026.md` (wird beim Einbau der Linken festgelegt und ist dann verbindlich).
