# Port 2026: Archiv (Tagebuch November und Dezember 2026)

Protokoll der Arbeitsschritte in der Reihenfolge ihrer Entstehung, unverändert aus `PORT_2026.md` übernommen. **Nicht der aktuelle Stand**:
Manches ist überholt (z. B. „nur noch ein Design“, inzwischen gibt es Magazin und Klassisch; Reiter-Code in `game.js`, jetzt in `out/html/spiel/`),
und einige Szenen heißen heute anders (Tabelle „Umbenannte Szenen“ in `PORT_2026.md`). Was gilt, steht in `AGENTS.md` und `PORT_2026.md`.

## Startwerte (Januar 2026; seit Durchgang 4.1 Zielwerte des Prologs, Startwerte November 2024 siehe unten)

- Bundestag (Wahl 23.02.2025, Sitzanteile): Union 33 %, AfD 24 %, SPD 19 %, Grüne 13,5 %, Linke 10 %, Sonstige (SSW) 0,5 %; FDP und BSW nicht vertreten.
- Umfragen Jan 2026 (Startwerte): Union 26, AfD 25, SPD 15, Grüne 12, Linke 10, BSW 4, FDP 4, Sonstige 4.
- Referenz Nov 2026 (realer Trend, Durchschnitt): AfD 27,6, Union 20,2, Grüne 15,4, SPD 13,8, Linke 10,1, FDP 4,3, BSW 3,3.
- Regierung: Kanzler Friedrich Merz (CDU); Bundespräsident Frank-Walter Steinmeier (Amtszeit bis März 2027).
- Wirtschaft: Arbeitslosigkeit ca. 6,3 %, Inflation ca. 2 %, Wachstum ca. 0,5 %.

## Events

Alle historischen Weimar-Events (Panzerkreuzer, Young-Plan, Blutmai, Hitler, Papen, Hindenburg, Preußenschlag …) werden entfernt.
Neue Events 2026–2030 (Auswahl):

- **2026:** Landtagswahlen BW und RP (März), Sachsen-Anhalt, Mecklenburg-Vorpommern, Berlin (September); Rentenkommission; Haushaltslücke 2027; Stromsteuer-Streit; Industriekrise (Auto, Stahl); US-Zölle; neuer Wehrdienst; Neue Grundsicherung; AfD-Verbotsverfahren; Heizungsgesetz.
- **2027:** Bundespräsidentenwahl (Februar); Landtagswahlen (u. a. NRW, Niedersachsen, Schleswig-Holstein, Bremen, Saarland); Schuldenbremse; Ukraine-Waffenstillstand und Wiederaufbau.
- **2028:** US-Präsidentschaftswahl; Bayern, Hessen; Konjunkturkrise.
- **2029:** Europawahl; Bundestagswahl; Landtagswahlen in Sachsen, Thüringen und Brandenburg.
- **Wiederkehrend:** Koalitionskrisen, Misstrauensvotum (konstruktiv), Skandale, Medienkampagnen.

## Status

- [x] Engine: IDs umbenannt, Startwerte, Statusanzeige, UI auf Deutsch, Bundestagswahl
- [x] Berater
- [x] Partei- und Regierungskarten (alle 20 Parteikarten, alle 22 Regierungskarten)
- [x] Events (alle Weimar-Events umgeschrieben, 12 neue Events 2026–2030)
- [x] Systemszenen (Bibliothek, Spielende/Erfolge, Credits, Wahlsimulation, Schwierigkeitsmenü)
- [x] Bilder und Credits (Wikimedia Commons, `credits_images.txt`, Credits-Szene)
- [x] Musik: entfällt (Dateien lagen nie im Repo, Weimar-Lieder passen nicht)
- [x] Build und Test (Headless-Simulation, Browser-Start)
- [x] Durchgang 4.1: Start am 6. November 2024 (Prolog bis zur Kanzlerwahl 2025)
- [x] Durchgang 4.2/4.3: Die Linke spielbar
- [x] Durchgang 4.4–4.6: Reiter Wirtschaft, Gruppen, Klima
- [x] Durchgang 4.7: Umfragemodell (real bis Nov. 2026, danach Treiber), Gesamttest, Übergabe
- [ ] Vollständiges Durchspielen mit Lesen aller Texte (beide Parteien)

## Übergabe (Stand: Ende Durchgang 3, Port vollständig)

Alles liegt auf `main` (kein Feature-Branch, Repo ist ein Fork). Build (`npx dendrynexus make-html`) fehlerfrei, `python -I tools/check_links.py` 0 kaputte Verweise.
Lokaler Test: `cp out/game.json out/html/` und dann `.claude/launch.json` (`python -m http.server 8765 -d out/html`).

### Fertig

- Grundgerüst, Berater, Partei- und Regierungskarten (siehe Durchgang 1/2 unten in der Git-Historie).
- **Events**: Alle Weimar-Events mit Mechanik und IDs übernommen und auf 2026–2030 umgeschrieben:
  - Koalitionsbruch (`vote_of_no_confidence`, `linke_vote_of_no_confidence`): wieder aktiv (Vertrauensfrage → Neuwahl wie beim Ampel-Aus), aber erst ab 2027 und bei Koalitionsstreit ≥ 5 (Kenia ≥ 6).
  - Jahres-Events: `1929` → 2027, `1930` → 2028, `1931` → 2029 (Wahljahr), `1932` → 2030, `1934` → „Halbzeit 2030“, `1934_end` → Spielende Dezember 2030.
  - `presidential_election_1932` → Bundespräsidentenwahl Feb 2027 in der Bundesversammlung (fiktive Kandidaturen: Lammert/Union, Schwesig/SPD, Trabert/Linke, Chrupalla/AfD).
  - `march_on_berlin` → „Sturm auf Berlin“ (Reichsbürger-Umsturzversuch, friedliche Gegenmobilisierung); nur ein AfD-Bundespräsident verhält sich wie Hindenburg.
  - `civil_war` → Staatskrise (Kräfteverhältnisse = Mobilisierung, keine Kriegsmechanik).
  - `panzerkreuzer*` → F-35-Kampfjets/Rüstungspaket, `black_thursday` → Zollkrieg 2027, `banking_crisis` → Bankenkrise, `capital_strike` → Investitionsstreik, `sklarek_affair` → fiktive Bauaffäre, `center_party_conference` → CDU-Parteitag 2028 (Linnemann vs. Wüst; bis Nov. 2026 Spahn vs. Wüst), `harzburg_front` → „Brandmauer wackelt“ (setzt `brandmauer = 0` bei schlechtem Verhältnis zur Union oder großem AfD-Vorsprung; Bedingungen in den Nachträgen „Realismus-Durchgang“ und „Spahn-Rücktritt“).
  - Abspaltungen: Soziale Linke (`sapd`), Neue Mitte (`srpd`, Seeheimer).
- **Neue Events**: `landtagswahlen_maerz_2026`, `landtagswahlen_september_2026`, `stromsteuer`, `haushaltsluecke_2027`, `industriekrise`, `wehrdienst`, `rentenkommission`, `ukraine_waffenstillstand`, `landtagswahlen_2027`, `us_wahl_2028`, `europawahl_2029`, `landtagswahlen_osten_2029`.
- **Systemszenen**: Bibliothek (Grundgesetz, Chronik bis 2025, Parteien, Bewegungen, Strömungen, Diagramme mit heutigen Parteifarben), Spielende mit deutschen Enden und Erfolgen (IDs behalten), Credits (Original-Credits + Port-Hinweis + Bildquellen), Wahlsimulation (nur noch aktueller Stand), Schwierigkeitsmenü.
- **Bilder**: 58 Bilder unter `out/html/img/` (Porträts aus Wikidata/Commons, Themenbilder per Commons-Suche, nur CC BY/CC BY-SA/CC0/gemeinfrei, 960 px). Nachweise in `credits_images.txt` und in der Credits-Szene.
- **Regierungs-Reiter**: Organigramm (Bundespräsident*in, Bundestagspräsident*in, Kanzler*in, Vizekanzler*in, Kabinett mit Fotos) und Bundestag mit 630 Sitzen. 35 weitere Porträts (480 px, teils Ausschnitte) für alle möglichen Ressortbesetzungen; Protschka hat kein freies Foto (Platzhalter). `bundestag_president` wird nach jeder Bundestagswahl aus der stärksten Fraktion außer AfD gesetzt. `post_event` ersetzt Ministernamen, deren Partei nicht mehr zum Ressort passt, durch die Standardbesetzung der neuen Partei.
- **Musik**: alle `audio:`-Zeilen entfernt.
- **Fehlerkorrekturen**: AfD-Kanzlerschaft nach Bundestagswahl setzte den Kanzler nicht um; Erfolg „Regenbogen“ (`hirschfeld`) wurde nie angezeigt; Lehrplan-Vergleich in `post_event`.
- **Balance**: Arbeitslosigkeitsspirale gedeckelt (Jahresschocks halbiert, Deflations-/Rezessionsschübe nur bis 10–11 %).

### Test (Headless, 20 Zufallsläufe je Runde, `node` mit der Dendry-Engine)

- Keine Laufzeitfehler, keine Endlosschleifen.
- Umfragen Nov 2026 im Mittel: SPD ~16, Union ~21, AfD ~27, Grüne ~13, Linke ~10 (Referenz real: 13,8 / 20,2 / 27,6 / 15,4 / 10,1).
- Etwa die Hälfte der Zufallsläufe erreicht das reguläre Spielende 2030; die übrigen enden mit AfD-Regierung (Zufallsspiel bekämpft die AfD nicht gezielt).

### Offen / Ideen

- Gezieltes manuelles Durchspielen (Texte im Zusammenhang lesen, Balance mit sinnvoller Strategie).
- Fakten prüfen: fiktive Kandidaturen zur Bundespräsidentenwahl, Landtagswahl-Texte 2026 (RP/BW-Zahlen aus der Recherche, MV/Berlin ungeprüft), Rolle von Jens Südekum.
- Einige Optionen hängen an Variablen, die kein Event setzt (`austrian_parliament_seen`, `wittorf_secret`, `young_plan_seen`, `hoover_memorandum_seen`): Österreich-Hilfe und Lagebild für die Linke bleiben unsichtbar.
- Die Arbeitslosigkeit erreicht ohne Investitionsprogramm weiterhin 12–14 % bis 2030; ggf. weiter senken.
- Bibliografie in den Credits gehört zum Original (englische Titel bleiben).

## Durchgang 4: Erweiterung (Plan, Nov. 2026)

Auftrag: Start auf den Bruch der Ampel vorverlegen, Die Linke als zweite spielbare Partei, neue Reiter Wirtschaft, Gruppen (Verbände und Bewegungen) und Klima, Umfragemodell für die Zukunft. Regeln: `AGENTS.md`.

| Schritt | Inhalt |
|---|---|
| 4.1 | **Start 6. November 2024** (Bruch der Ampel). Prolog: Streit um den Neuwahltermin, Vertrauensfrage, K-Frage, Wahlkampf, Bundestagswahl Februar 2025 (dynamisch berechnet), Koalitionsbildung, Kanzlerwahl, Ereignisse 2025. Danach läuft der bestehende Inhalt ab 2026 weiter. |
| 4.2 | **Die Linke spielbar**: Parteiwahl nach der Schwierigkeit. Mechanik, Strömungen, Berater, Startwerte. (erledigt, siehe unten) |
| 4.3 | Die Linke: Parteikarten, Events und Bilder; gemeinsame Szenen parteineutral. |
| 4.4 | **Reiter Wirtschaft**: Graphen (Arbeitslosigkeit, Inflation, Wachstum), Sektoren und ihr Anteil an der Wertschöpfung. |
| 4.5 | **Reiter Gruppen**: Gewerkschaften, Arbeitgeber- und Sozialverbände, Protestbewegungen (inkl. Palästina-Bewegung) mit eigener Stärke und Konjunktur, Einfluss auf Strömungen und Politik, Netzwerkgrafik. (erledigt, siehe unten) |
| 4.6 | **Reiter Klima**: Emissionen und Paris-Pfad, Energiemix, Energiepreise, Klimapolitik-Karten, Klima-Interessengruppen. (erledigt, siehe unten) |
| 4.7 | Umfragemodell nach heute (Nov. 2026), Gesamttest beider Parteien, Übergabe. (erledigt, siehe unten) |

## Durchgang 4.1 erledigt: Start mit dem Bruch der Ampel (Nov. 2026)

**Startzustand (November 2024)** in `root.start` (Intro: `root.intro_main`, früher `root.2026_main`; Schwierigkeiten `root.intro_easy/hard/historical/custom`):
Kanzler Scholz, rot-grüne Minderheitsregierung (`coalition_name = "Rot-Grün (Minderheit)"`, `in_weimar_coalition = 1`, `in_minority_government = 1`, `minority_government = 1`, `partner_party = "Grüne"`), Kabinett Baerbock/Faeser/Wissing (`parteilos`)/Heil/Pistorius/Habeck/Kukies/Özdemir, Vizekanzler Habeck (berechnet), Bundestagspräsidentin Bas.
Bundestag 20. WP mit 733 Sitzen (SPD 207, Union 196, Grüne 117, FDP 90, AfD 76, Linke 28, BSW 10, Fraktionslose 9). Umfragen kalibriert auf das Monatsmittel November 2024 (Union 32,6, AfD 18,1, SPD 15,4, Grüne 11,3, BSW 6,6, FDP 4,1, Linke 3,5). Wirtschaft: ALQ 6,0, Inflation 2,2, Wachstum −0,2. politisches Kapital 2 (früher „Haushaltsspielraum“, vorläufige Haushaltsführung). Berater: Klingbeil, Esken, Mützenich.

**Neue Qualities**: `bundestag_seats` (733, ab der Wahl 630; der Regierungs-Reiter rechnet die Mehrheit daraus), `election_scheduled`, `election_date_text`, `last_election_time`, `vf_year`/`vf_month`, `prolog_laws`, `bundestag_dissolved`, `spd_candidate` („Scholz“/„Pistorius“), `gruene_leader`, `wahlkampf_thema`, `sondervermoegen` (0/1/2), `mv_result`/`mv_base`, `brandmauer_tested`, `*_seen` der neuen Events. Die erste Wahl hat anfangs keinen Termin: `next_election_*` steht auf September 2025 (regulär), bis `ampel_aus` den Neuwahltermin setzt.

**Prolog-Kette** (Events unter `source/scenes/events/`):
`ampel_aus` (aus dem Intro; Wahltermin Januar/Februar/März 2025) → `k_frage` (Nov.) → `restgesetze` (Dez. bzw. Monat der Vertrauensfrage) → `vertrauensfrage` (`vf_month`) → `wahlprogramm_2025` → `migrationsdebatte_2025` (Jan. 2025) → `brandmauer_januar_2025` (Jan., nur bei Wahl ab Februar) → `tv_duell_2025` (Wahlmonat) → `bundestagswahl` (bestehend; setzt jetzt `last_election_time` und `bundestag_seats = 630`) → `sondervermoegen_2025` (+1 Monat) → `mitgliedervotum_2025` (+2) → `kanzlerwahl_2025` (+3).
Ereignisse 2025: `hamburg_2025` (März), `zollstreit_2025` (April), `spd_parteitag_2025` (Juni), `stromsteuer` (von 2026 auf Juli–Sept. 2025 verschoben), `verfassungsrichterwahl_2025` (Juli), `kommunalwahl_nrw_2025` (Sept.), `grundsicherung_2025` (Okt.), `rentenpaket_2025` (Nov./Dez.), `jahr_2026` (Übergang, ersetzt die alte Einleitung „Januar 2026“). Events mit Union-Bezug verlangen `union_in_government`.

**SPD-spezifisch** (für 4.2 mit `view-if: player = "spd"` versehen oder ein Gegenstück für die Linke schreiben): `k_frage`, `wahlprogramm_2025`, `mitgliedervotum_2025`, `spd_parteitag_2025` (Berater Esken → Bas), Beraterwechsel Mützenich → Miersch in `kanzlerwahl_2025`, Kanzleroption Scholz in `bundestagswahl` (`spd_candidate`), `restgesetze` und `vertrauensfrage` (Regierungsrolle der SPD). Weitgehend parteineutral: `ampel_aus` (Termin), `migrationsdebatte_2025`, `brandmauer_januar_2025`, `tv_duell_2025` (Text nennt die SPD), `sondervermoegen_2025`, `zollstreit_2025`, `verfassungsrichterwahl_2025`, `kommunalwahl_nrw_2025`, `grundsicherung_2025`, `rentenpaket_2025`.

**Umfragen**: „Historische Schwerkraft“ in `post_event` (Tabelle `GRAVITY`): Jeden Monat bis Januar 2026 bewegt sich jede Partei um die reale Veränderung des Monatsmittels (Nov. 2024 – Dez. 2025, Wahl 23.02.2025, Jan. 2026 = alte Startwerte); Abweichungen durch den Spieler bleiben erhalten. Die Jahresdrift 2026 beginnt erst im Februar 2026. Wachstum: +0,6 im Januar 2025, −0,2 durch `zollstreit_2025`, +0,6 im Januar 2026. Umfrage-Reiter (`out/html/game.js`): reale Daten = Bundestagswahl 2021 und Monatsmittel Jan.–Okt. 2024, ab November 2024 Spielverlauf.

**Test**: Build ok, `check_links` 0 Fehler, `node tools/sim.js . 20` ohne Fehler und Endlosschleifen, Läufe von Nov. 2024 bis höchstens Dez. 2030, alle neuen Events und die 2026er-Events werden gesehen. Mittel Dez. 2025: SPD 16, Union 25, AfD 26, Grüne 11, Linke 10 (real 14,1/25,0/25,9/11,6/10,6); Nov. 2026 wie vor dem Umbau (16,9/21,2/27,6/12,7/9,7). Das Zufallsspiel endet wie vorher meist mit AfD-Regierung (17 von 20; Vergleichslauf vor dem Umbau 15 von 20).

**Offen**:
- Nach der Wahl stehen Kanzler und Kabinett sofort fest (die Koalitionsmechanik setzt sie); das Kanzlerwahl-Event folgt drei Monate später, eine geschäftsführende Regierung Scholz wird dazwischen nicht angezeigt.
- Das Mitgliedervotum scheitert nie (mindestens 52 Prozent).
- Karten und Berater, die das Sondervermögen von 2025 oder die Merz-Koalition voraussetzen, sind noch nicht alle bedingt formuliert (z. B. `crisis_program`).
- `sim.js` wählt die Schwierigkeit zufällig (der Pick `root.intro_main` greift wie früher im Startmenü nicht).
- Neue Porträts: Scholz, Baerbock, Faeser, Wissing (Ausschnitt), Habeck, Kukies (Ausschnitt), Lindner (vorrätig, noch ohne Auftritt); Themenbild `brandmauer_demo.jpg`.

## Durchgang 4.2 erledigt: Die Linke spielbar, Mechanik und Grundgerüst (Nov. 2026)

**Ablauf**: Startmenü → Schwierigkeit (`root.intro_easy/hard/historical`, „normal“ direkt, `custom_difficulty` → `root.party_choice`) → `root.party_choice` mit `root.choose_spd` (→ `root.intro_main`) oder `root.choose_linke` (→ `root.intro_linke`, Hintergrund Karl-Liebknecht-Haus) → `events/ampel_aus` (Linke: Unterszene `@linke`, Termin wie historisch 23.02.2025).

**Tauschfunktion** `root.choose_linke` (einziger Ort, an dem die Startwerte für die Linke gesetzt werden): Namens-Qualities (Tabelle oben), Tausch `<gruppe>_spd` ↔ `<gruppe>_linke`, `spd_r`/`old_spd_r`/`spd_in_government` ↔ Linke-Slot, Kanzlerpartei und SPD-Ministerien → `'Linke'`, `in_weimar_coalition = 0`, `in_minority_government = 0`, `spd_prussia = 0`. Strömungen (Stärke 22/35/15/23/5) und Unmut nach `starting_dissent`, Beziehungen nach `starting_relations` (SPD 35/30/22, Grüne 35/30/25, Union 10/5/0, FDP 5/0/0, BSW 5, AfD 0), Bundespräsident 45, eine Ressource weniger, `direct_mandates = 2`, Berater Schwerdtner, van Aken, Reichinnek. Startumfrage damit wie real 3,5 Prozent (Monatsmittel Nov. 2024).

**Strömungen der Linken** (Slots wiederverwendet): left = Sozialistische Linke (AKL, SL, Marx21; radikal, Bewegung, Antimilitarismus), center = Bewegungslinke/Parteivorstand (Organizing), labor = Gewerkschaftsflügel (Betriebe, Mieten, Rente), reformist = Reformer\*innen (fds, Ost-Landesverbände, offen für R2G), neorevisionist (versteckt) = Friedensflügel (linkskonservative Mitglieder, die dem BSW nicht gefolgt sind; bewusst ohne reale Berater).

**Berater der Linken** (14, je zwei Aktionen, Timer 6 Monate): Bewegungslinke Schwerdtner, van Aken, Reichinnek (Start); Sozialistische Linke Koçak, Nguyen, Pantisano, Wissler; Gewerkschaftsflügel Pellmann, Schirdewan; Reformer\*innen Ramelow, Bartsch, Görke; ohne Strömung Gysi, Bünger. Gysi, Ramelow und Bartsch haben je eine „Silberlocke“-Aktion (vor der ersten Wahl, `*_dm`, `direct_mandates += 1`). Generator: das Python-Skript lag nur im Arbeitsverzeichnis; Änderungen künftig direkt in den Szenen.

**Grundmandatsklausel** (`bundestagswahl.post_election`, Paragraph 4 BWahlG, vom BVerfG am 30.07.2024 bestätigt): Unter 5 Prozent zieht eine Partei mit vollem Zweitstimmenanteil ein, wenn sie drei Wahlkreise gewinnt. Spielerslot als Linke: `direct_mandates >= 3`; sonst einfache Regel: Union immer (CSU), SPD ab 2 Prozent, Linke als KI ab 3 Prozent (Linke-Spiel: SPD ab 2), AfD ab 3 Prozent. `grundmandat = 1`, wenn die Spielerpartei so eingezogen ist (Hinweis im Wahlergebnis). Folge im SPD-Spiel: Die KI-Linke kommt auch bei einer frühen Wahl mit 3–5 Prozent in den Bundestag (Sitzanteil im Mittel 9,6 statt 6,8).

**Koalitionsbildung im Linke-Spiel** (`bundestagswahl.lk_menu`, aus `coalition_menu` per `go-to`): `lk_majority`, `lk_r2g` (SPD + Grüne + Linke; Kanzler*in von der stärksten Partei: `lk_chancellor_choice` Reichinnek/van Aken/Ramelow/Schwerdtner, `lk_spd_lead` Scholz bzw. Klingbeil, `gruene_lead`), `lk_rotrot`, `lk_toleration` (rot-grüne Minderheitsregierung, `spd_toleration = 1`), `far_right_coalition`, `brandmauer_coalition`, `lk_opposition` (JS: erste Koalition ohne die Linke mit Mehrheit, geführt von der stärkeren Partei aus Union und SPD; sonst Minderheitsregierung; `in_right_coalition = 1`). Ressortverhandlung `ministries` mit Linke-Namen (`labor_minister = "Reichinnek" if player = "linke"` usw.).

**Neue Events (nur Linke)**: `linke_spitzenduo` (Nov. 2024, Gegenstück zu `k_frage`), `silberlocke` (Dez. 2024, Direktmandate), `linke_parteitag_2025` (Chemnitz, Mai 2025, Gegenstück zu `spd_parteitag_2025`), `bundesversammlung_linke_2027` (Kurzfassung der Bundespräsidentenwahl). **Linke-Unterszenen** in `ampel_aus`, `vertrauensfrage`, `wahlprogramm_2025`, `tv_duell_2025`, `sondervermoegen_2025` (nur in der Opposition). Parteineutral gemacht: `brandmauer_januar_2025`, `kanzlerwahl_2025` (Beraterwechsel nur SPD), `jahr_2026`, `migrationsdebatte_2025` (Option „Härte“ nur SPD), Status-, Umfrage- und Regierungs-Reiter, Wahlergebnis, Bibliothek (Grafiken, aktuelle Regierung, Strömungen `library.factions_linke`), Spielende („[+ pp_Full +] regiert“, Erfolg „Sohn seiner Klasse“ slot-gerecht), Kabinett-Karte.

**Nur SPD** (`view-if: player = "spd"`): `k_frage`, `restgesetze`, `mitgliedervotum_2025`, `spd_parteitag_2025`, `hamburg_2025`, `kommunalwahl_nrw_2025`, `presidential_election_1932`, `linke_conference`, `linke_goals`, `linke_goals_2`, `linke_policy`, `linke_ultimatum`, `linke_vote_of_no_confidence`, `left_split`, `centrist_leaders_resign`, `reformist_leaders_resign`, `unions_declare_independence`, alle SPD-Berater, SPD-Koalitionsmenü.

**Für 4.3 noch offen (Liste der fehlenden Linke-Fassungen)**:
- Parteikarten: alle 20 `party_affairs`-Karten sind SPD-Texte (laufen im Linke-Spiel mit den richtigen Slots, aber falschen Namen: Seeheimer, Jusos, „Gespräche mit der Linken“ = jetzt mit der SPD, Willy-Brandt-Haus, `neorevisionism` entdeckt den Dänischen Kurs). Bilder `ortsverein.jpg`, `parteitag.jpg`, `volkspartei.jpg` (Willy-Brandt-Haus), `spd_fraktion.jpg` brauchen Linke-Gegenstücke (vorhanden: `linke_parteitag.jpg`, `karl_liebknecht_haus.jpg`).
- Regierungskarten und `cabinet`: Texte und Ministernamen SPD-zentriert.
- Events mit Linke-Fassung zu schreiben: `restgesetze` (Opposition), `mitgliedervotum_2025` (Mitgliederentscheid über R2G), `hamburg_2025` (Linke 11,2 Prozent), `kommunalwahl_nrw_2025`, `presidential_election_1932` (ausführlich statt `bundesversammlung_linke_2027`), Partnerereignisse der SPD als KI in R2G/Rot-Rot (statt `linke_goals`/`linke_policy`/`linke_ultimatum`/`linke_vote_of_no_confidence`), Abspaltungen und Rücktritte der Strömungen (`left_split`, `*_leaders_resign`, `unions_declare_independence`), Mitgliederboom 2025 (über 100.000), Landtagswahlen 2026 (Berlin: Linke stark; MV, Sachsen-Anhalt), `civil_war` (Text nennt die Linke als Verbündete), `landtagswahlen_*` (Texte aus SPD-Sicht), `vote_of_no_confidence` (SPD-Text).
- Bibliothek: Chronik und Parteienübersicht aus Linke-Sicht; `election_simulation` (Startmenü, ohne Parteiwahl) bleibt SPD.
- Porträt fehlt: Cansın Köktürk (kein freies Bild gefunden, daher keine Beraterin).

**Test**: Build ok, `check_links` 0 Fehler, `node tools/sim.js . 20 spd` und `node tools/sim.js . 20 linke` ohne Laufzeitfehler und Endlosschleifen (`sim.js` wählt die Partei per Argument, sonst abwechselnd; Snapshots: Spielerpartei/Union/AfD/Grüne/andere linke Partei/ALQ). SPD-Vergleich mit dem Stand vor 4.2 (je 60 Läufe): Dez. 2025 15,0 zu 15,1, Nov. 2026 15,1 zu 15,9 Prozent, Spielende 2030 erreicht 18 zu 14 Läufe. Linke-Spiel (20 Läufe): Feb. 2025 vor der Wahl 5,2, erste Wahl 12 Prozent der Sitze (real 10,2), Dez. 2025 12,7, Nov. 2026 13,6 Prozent; SPD als KI 14–16 Prozent; die Linke landet ohne gezielte Strategie fast immer in der Opposition. Headless-Stichprobe: Umfrage-Reiter (Linke magenta, SPD rot, reale Werte 2024 im richtigen Slot), Regierungs-Reiter (Scholz, SPD, rot; Linke nicht fett), Wahlergebnis und Sitzgrafik (spd=Linke, linke=SPD).

**Offen**: Die Linke liegt im Zufallsspiel nach der Wahl etwas über dem realen Verlauf (Spieleraktionen wirken wie im SPD-Spiel). Ein Browser-Test steht noch aus.

## Durchgang 4.3 erledigt: Die Linke inhaltlich spielbar (Nov. 2026)

**Parteikarten** (`party_affairs/lk_*`, je `view-if: player = "linke"`; die SPD-Fassungen haben `player = "spd"`): `lk_ideology` (Programmatik, Bild Karl-Liebknecht-Haus), `lk_inter_party_relationships` (Gespräche mit SPD, Grünen, BSW; Brandmauer), `lk_international_relations`, `lk_party_organizations` (Linksjugend, Sozialsprechstunden, Haustürgespräche; Bild `linke_infostand.jpg`), `lk_neorevisionism` (Friedensflügel wird sichtbar; `ostermarsch.jpg`), `lk_peoples_party` („Volkspartei im Osten“; `linke_wahlkampf.jpg`). Gemeinsame Karten (`campaigning`, `enemies`, `fundraising` mit Gehaltsdeckel, `media`, `rally`, `party_disunity`, `crisis_program` …) haben Linke-Optionen oder neutrale Texte. Regierungskarten und `cabinet`: Ministernamen und Texte slot-gerecht (`shuffle_cabinet`, `post_event` ersetzt unpassende Namen).

**Neue Events (nur Linke)**: `linke_mitgliederboom` (März/April 2025, über 100.000 Mitglieder), `linke_neumitglieder` (Integration, ab Okt. 2025), `linke_mietenkampagne` (Sept. 2025 – April 2026, `mietenkampagne` 0–3), `linke_nahost_debatte` (nach dem Parteitag Chemnitz), `linke_bsw_rueckkehrer` (BSW nicht im Bundestag), `lk_kampfjets` (Gegenstück zu `panzerkreuzer`), Partnerereignisse der SPD als KI in R2G/Rot-Rot `lk_spd_forderungen`, `lk_spd_parteitag`, `lk_spd_koalitionsbruch` (statt `linke_goals`/`linke_policy`/`linke_ultimatum`/`linke_conference`/`linke_vote_of_no_confidence`, die bleiben `player = "spd"`), Abspaltungen und Rücktritte `lk_left_split`, `lk_centrist_resign`, `lk_reformist_resign`, `lk_unions_independent`. **Linke-Unterszenen** (`@linke` bzw. `lk_*`-Optionen) in `restgesetze`, `mitgliedervotum_2025` (Mitgliederentscheid über R2G), `hamburg_2025` (11,2 %), `kommunalwahl_nrw_2025`, `grundsicherung_2025`, `stromsteuer`, `verfassungsrichterwahl_2025`, `rentenpaket_2025`, `rentenkommission`, `wehrdienst`, `industriekrise`, `labor_unrest`, `haushaltsluecke_2027`, allen Landtagswahl-Events (März 2026 mit `lk_sw_in`; September 2026 mit Berlin aus Linke-Sicht: Linke stärkste Kraft, R2G unter Elif Eralp oder Opposition, `berlin_2026`); Texte von `civil_war` und `vote_of_no_confidence` parteineutral. `bundesversammlung_linke_2027` ist zur vollständigen Linke-Fassung der Bundespräsidentenwahl ausgebaut (eigener Kandidat Trabert, Schwesig mit oder ohne Bedingungen, dritter Wahlgang); `presidential_election_1932` bleibt deshalb SPD. `popular_front_dispute` ist kein Event (Tag auskommentiert) und im Linke-Spiel unerreichbar. Spielende und Erfolge slot-gerecht (`red_tzar_of_prussia` nur SPD, „Sohn seiner Klasse“ auch mit Trabert).

**Neue Qualities** (alle in `root.start`): `haustuer_seen`, `mitgliederboom` (0/1/2), `neumitglieder_integriert`, `mietenkampagne` (0–3, Stärke der Mieten-Kampagne), `gehaltsdeckel`, `palestine_debate` (Stärke des innerparteilichen Nahost-Konflikts, wächst mit Events/Optionen), `palestine_stance` (−1 Israel-Solidarität/Reformer\*innen, 0 Ausgleich, 1 nah an der Palästina-Bewegung), `palestine_debate_seen`, `berlin_2026` (0 offen, 1 Linke stärkste Kraft, 2 Linke regiert in Berlin, 3 Opposition), `lk_sw_in` (Linke 2026 in BW und RP im Landtag), `lk_prev_support` (siehe Balance). Für den Reiter Gruppen (4.5) nutzbar: `palestine_debate`/`palestine_stance` (Palästina-Bewegung), `mietenkampagne` (Mieterbewegung), `unions_independent` und `labor_dissent` (Gewerkschaften), `demo_strength`, `klima_strength`, `bauern_strength`, `rechts_strength` (Bewegungen), `mitgliederboom`.

**Bibliothek**: Chronik getrennt nach Partei (`timeline_spd`/`timeline_linke`), beide bis zum Spielstart 6. Nov. 2024 (Linke: Landtagswahlen Sept. 2024, Parteitag Halle, Austritte in Berlin Okt. 2024, Spielstart), danach nichts vorweggenommen; die Jerusalemer Erklärung erscheint bei den Strömungen erst nach `linke_parteitag_2025`. Parteienübersicht und Wahlprognose mit `pp_name`/`op_name` (vorher stand im Linke-Spiel „SPD“ über den Linke-Werten), Kabinett mit `*_party_disp`.

**Fehler behoben**: Die Engine zeigt den Text einer Szene vor dem `go-to` an. `ampel_aus`, `vertrauensfrage`, `wahlprogramm_2025`, `tv_duell_2025` und `sondervermoegen_2025` zeigten im Linke-Spiel daher SPD-Text und Linke-Text untereinander („Reichinnek und Merz im TV-Duell“); der SPD-Text steht jetzt in einer Unterszene `@spd` (`go-to: linke if player = "linke"; spd if player = "spd"`). Regel für neue Szenen: Gemeinsamer Text oben, parteispezifischer Text nur in Unterszenen. `harzburg_front`: Die Brandmauer fiel im Linke-Spiel immer (Schwelle `union_relation < 35` gilt für die SPD; Linke jetzt `< 5`). Jahresdrift 2026–2028 in `post_event`: Änderungen für die reale SPD und Linke gehen in den richtigen Slot.

**Bilder** (alle frei lizenziert, in `credits_images.txt` und Credits-Szene): `linke_infostand.jpg` (Linke-Infostand Rostock 2016), `linke_wahlkampf.jpg` („Mission Silberlocke“, Erfurt 2025), `linke_fraktion.jpg` (Konferenz der Linksfraktion), `ostermarsch.jpg` (Berlin 2018), `mietendemo.jpg` (Mietenwahnsinn-Demo Berlin 2020, CC0), `bundesrat.jpg` (Plenarsaal; fehlte für `prussian_affairs`). Gemeinsame Szenen nennen das SPD-Bild, `window.PARTY_IMAGES` in `game.js` tauscht im Linke-Spiel `ortsverein`→`linke_infostand`, `parteitag`→`linke_parteitag`, `volkspartei`→`karl_liebknecht_haus`, `spd_fraktion`→`linke_fraktion`. Neues Prüfskript `python -I tools/check_image_credits.py` (jede Datei in `out/html/img/` hat einen Nachweis in beiden Listen und umgekehrt; 118 Bilder, 0 Lücken). `python -I tools/check_party_texts.py [spd]`: 0 offene Treffer in beiden Richtungen.

**Balance Linke** (`post_event`, nur Linke-Spiel in der Opposition): Zuwächse der Spielerpartei je Wählergruppe seit dem letzten Monatswechsel zählen nur zu 40 % (`LK_GAIN`, Begründung: weniger Aufmerksamkeit für eine kleine Oppositionspartei; Verluste voll, Schwerkraft unberührt). 60 Zufallsläufe: erste Wahl 11,1 % der Sitze (≈ 9,5 % der Stimmen; real 10,2/8,8; vorher 12,6), Dez. 2025 12,7 (vorher 15,6; real 10,6), Nov. 2026 12,9 (vorher 17,2), Ende 2027 12,4. SPD als KI 14–15. 13 von 60 Läufen erreichen 2030 (Union-Regierung), sonst AfD-Regierung nach der Wahl 2029. SPD-Spiel unverändert (je 60 Läufe vorher/nachher: Dez. 2025 14,9/14,7, Nov. 2026 16,1/16,0, erste Wahl 19,9/19,9 % der Sitze).

**Test**: Build, `check_links` 0 Fehler, `node tools/sim.js . 20 spd` und `. 20 linke` ohne Laufzeitfehler und Endlosschleifen.

**Offen**: Die Dämpfung trifft auch gezieltes Spiel in der Opposition (Feinjustierung einzelner Linke-Karten wäre genauer). Kein Browser-Test der neuen Bilder und Unterszenen. `election_simulation` (Startmenü) bleibt SPD. Porträt Cansın Köktürk fehlt weiterhin. Weitere `union_relation`-Schwellen in gemeinsamen Events sind auf das Verhältnis Union–SPD geeicht und im Linke-Spiel nicht einzeln geprüft.

## Durchgang 4.4 erledigt: Reiter Wirtschaft (Nov. 2026)

**Reiter** „Wirtschaft“ (Knopf `econ_tab` in `out/html/index.html`, Abschnitt `status.economy`, Zeichencode `window.drawEconomy` in `out/html/game.js`, Styles `.econ*` in `game.css`, hell und dunkel über CSS-Variablen `--econ-*`):
- **Kacheln**: Wachstum (Jahresrate), Arbeitslosenquote, Inflation, Haushaltsspielraum mit Pfeil und Veränderung gegenüber dem Vorjahresmonat (im ersten Spieljahr gegenüber dem realen Jahresmittel 2023). Grün/rot nach „besser/schlechter“ (Inflation: Abstand zu 2 %).
- **Verlauf seit 2019**: ein Liniendiagramm (alle drei Größen in %, eine Achse, Nulllinie). 2019–2024 reale Jahreswerte (BA-Arbeitslosenquote, VPI, BIP preisbereinigt; Quellen im Kommentar bei `REAL_ECON`), grau hinterlegt („real“), gestrichelte Linie am Spielstart, danach Monatswerte aus `economic_records`. Fadenkreuz mit Werten beim Zeigen. Farben aus der validierten Kategorienpalette (Wachstum blau, Arbeitslosigkeit orange, Inflation türkis), Legende und Beschriftung am Linienende.
- **Wachstum der Wirtschaftsbereiche**: 11 Bereiche nach VGR, sortiert, divergierende Balken (blau wachsend, rot schrumpfend, farbenblindentauglich statt grün/rot), aufklappbar mit Anteil an der Bruttowertschöpfung (jetzt und 2024), Mrd. Euro (Preise 2024), Veränderung zum Vorjahresmonat, Erwerbstätige (grob: Hälfte der Wertschöpfungsänderung), aktuelle Einflüsse (`sector_why`) und Beschreibung.
- **Anteile an der Wertschöpfung**: ein gestapelter Balken je Jahr (2024 real, dann Dezemberwerte, zuletzt aktueller Monat), 7 Farbgruppen + „Übrige“ (Energie, Finanzen, Landwirtschaft, Sonstige).
- Der Status-Reiter behält den kurzen Wirtschaftsblock mit Verweis auf den neuen Reiter.

**Sektormodell** (`post_event`, Block „Wirtschaftssektoren“ und nach dem Anhängen von `economic_records`): Reihenfolge `SECTORS` = industrie, energie, bau, handel, ikt, finanzen, wohnen, dienste, oeffentlich, sonstige, agrar. Startanteile 2024 aus Destatis (BWS 3 979,6 Mrd. Euro; Produzierendes Gewerbe ohne Bau, Bau, Handel/Verkehr/Gastgewerbe, Verarbeitendes Gewerbe, Dienstleistungen gesamt belegt; Aufteilung der übrigen Dienstleister geschätzt), Startraten = reale BWS-Veränderung 2024 (Destatis PM 017/2026). Jeden Monat: Ziel je Sektor = Gesamtwachstum + Grundtrend (`TREND`: Industrie −0,8, IKT +2, Öffentliche/Gesundheit +0,8, Bau −1,5 bis 2025, danach +0,3 …) + Konjunkturempfindlichkeit (`BETA`, Industrie 1,7, Bau 1,4 … Öffentliche 0,2) × (Wachstum − 1) + Politik + Schocks; die Rate läuft mit 20 % im Monat auf das Ziel zu, danach werden alle Raten so verschoben, dass ihr gewichtetes Mittel **genau** `economic_growth` ist. **Keine Rückwirkung** auf Wachstum, Arbeitslosigkeit oder Umfragen (Balancing unverändert).
Politik/Ereignisse zentral über vorhandene Flags: `tariffs` (Industrie), `sondervermoegen` ab 2026 (2: Bau + Industrie, ≥1: Rüstungsaufträge Industrie), `works_program` (Bau, Industrie), `bau_offensive` (Bau, Wohnungswesen), `welfare` (Öffentliche), `science_bonus` (IKT, Unternehmensdienstleister), `energy_price` (Industrie −, Energie +), Inflation > 4 (Handel −). Einmalige Schocks beim ersten Auftreten von `industriekrise_seen`, `zollstreit_2025_seen`, `black_thursday_seen`, `banking_crisis_seen`, `capital_strike_seen`, `ukraine_ceasefire_seen` (Zeitpunkt in `sector_done`, 18 Monate als Einfluss angezeigt).

**Neue Qualities** (alle in `root.start`; alte Spielstände ohne sie laufen: `post_event` legt die Sektoren beim nächsten Aufruf an, der Reiter zeigt bis dahin die Werte von 2024):
- `sector_value` (Mrd. Euro, Preise 2024), `sector_growth` (Jahresrate in %), `sector_why` (Text), `sector_records` (monatlich `{date, v: [11 Werte, 0,1 gerundet]}`), `sector_done`.
- **Schnittstelle für 4.5/4.6 und Ereignisse**: `shock_industrie`, `shock_energie`, `shock_bau`, `shock_handel`, `shock_ikt`, `shock_finanzen`, `shock_wohnen`, `shock_dienste`, `shock_oeffentlich`, `shock_sonstige`, `shock_agrar` (Prozentpunkte Jahresrate, klingen mit 8 % im Monat ab; in Szenen einfach `shock_bau += 2`), `energy_price` (Index 2024 = 100; das Klimamodell 4.6 soll ihn bewegen; ab ±5 wirkt er auf Industrie und Energie). Lesbar für Gruppen (4.5): `sector_growth[0]` (Industrie, z. B. für IG Metall/Arbeitgeberverbände), `sector_growth[2]` (Bau), `sector_growth[8]` (Pflege/Gesundheit, ver.di).
- `bau_offensive` (Zähler, gesetzt von Hubertz’ Aktion „Bau-Offensive“).
- `economic_records` enthalten jetzt auch `growth` und `budget` (gerundet; ältere Einträge ohne diese Felder werden im Diagramm übersprungen).
- `tools/sim.js` gibt zusätzlich `growth`, `sectors` (Raten am Ende) und `industry_share` aus.

**Test**: Build, `check_links` 0 Fehler, `node tools/sim.js . 20 spd` und `. 20 linke` ohne Laufzeitfehler und Endlosschleifen. Vergleich mit dem Stand vor 4.4 (je 40 Läufe, alter Stand in ein Scratch-Verzeichnis gebaut): ALQ SPD-Spiel Dez. 2025 6,26/6,24, Nov. 2026 6,53/6,38, Dez. 2027 9,00/8,95; Linke-Spiel 6,16/6,16, 6,62/6,63, 10,00/9,97 (Zufallsrauschen, erwartungsgemäß, da keine Rückwirkung). In normalen Jahren (2026) liegen die Raten etwa zwischen Industrie −1 und IKT +3; in den tiefen Rezessionen des Zufallsspiels (2028/29, Wachstum −5) schrumpft die Industrie um 9–13 % im Jahr, ihr Anteil fällt bis 2030 auf 15–17 % (2024: 19,9). Browser (Port 8769, Konfiguration `spiel-2`): Reiter in hell und dunkel, SPD- und Linke-Spiel, Graphen füllen sich, Hover, aufklappbare Bereiche, alter Spielstand ohne Sektorfelder.

**Offen**:
- Die tiefen Rezessionen ab 2027 stammen aus dem bestehenden Modell (Arbeitslosigkeit 9–14 %); die Industrie bricht dann stark ein. Falls das zu dramatisch wirkt: `BETA[0]` senken.
- Inflation bleibt im Spiel oft lange konstant (bestehendes Modell); 4.6 kann über `energy_price` auch die Inflation koppeln.
- Reallöhne, Tarifbindung und Beschäftigung nicht als eigene Anzeige (bewusst weggelassen, um den Reiter nicht zu überladen).
- Anteile der Dienstleistungsbereiche IKT, Finanzen, Wohnungswesen, Unternehmensdienstleister, Öffentliche, Sonstige 2024 geschätzt (Destatis-Tabelle mit nominaler BWS je Bereich nicht gefunden); bei Gelegenheit mit GENESIS 81000-0103 prüfen.

## Durchgang 4.5 erledigt: Interessengruppen und Bewegungen, Reiter „Gruppen“ (Nov. 2026)

**Datenmodell** (einzige Quelle: `source/scenes/groups_data.scene.dry`, eine Szene ohne Inhalt, deren `on-arrival` die Tabelle `this.game.GRP` anlegt; geladen mit `if (!this.game.GRP) this._runActions(this.game.scenes.groups_data.onArrival);` in `root.start`, `root.choose_linke`, `post_event`, Bündnisarbeit, `gruppen_wandel` und `game.js`). 17 Gruppen in 7 Lagern (`CAMPS`): Gewerkschaften (`dgb` DGB/IG Metall, `verdi`), Sozialverbände und Mieter\*innen (`vdk`, `mieter`, `sozialprotest` = Bündnisse gegen Sozialabbau, startet inaktiv), Arbeitgeber und Wirtschaft (`bda`, `mittelstand`, `autolobby` = VDA/BDEW), Rechte Mobilisierung und Bauernproteste (`bauern`, `rechts`), Kirchen und Religionsgemeinschaften (`kirchen`, `israel` = Jüdische Gemeinden und Israel-solidarische Gruppen), Demokratie-, Friedens- und Solidaritätsbewegungen (`demo`, `frieden`, `palaestina`), Umwelt und Klima (`umwelt`, `klima`). Die vier alten Protestbewegungen sind **nicht dupliziert**: `demo`, `klima`, `bauern`, `rechts` haben `link`, ihre Stärke wird aus `<link>_strength` abgeleitet (Tsd., logarithmisch: 10 Tsd. = 0, 3 Mio. = 100); Änderungen weiter über `demo_strength` usw.

**Qualities** (alle in `root.start` über `GRP.init`; alte Spielstände: `GRP.month` legt fehlende Gruppen beim nächsten Monatswechsel an, der Reiter zeigt bis dahin Startwerte):
- je Gruppe `g_<id>` Stärke 0–100, `gm_<id>` Konjunktur (−5 bis +5 pro Monat; Ereignisse geben mit `gm_x += 2` einen abklingenden Schub), `gr_<id>` Verhältnis zur Spielerpartei 0–100 (kehrt mit 3 % im Monat zum Grundwert `rel[partei]` zurück), `ga_<id>` aktiv (entsteht ab 12, vergeht unter 8).
- `grp_hist` (je Gruppe die letzten 36 Monatswerte als ganze Zahlen, für die Sparklines), `grp_why` (aktuelle Treiber als Text), `grp_news`/`grp_news_on`/`grp_news_up` (für `events/gruppen_wandel`), `grp_party` (für welche Partei die Verhältnisse angelegt sind; `root.choose_linke` ruft `GRP.initRelations`); Bündnisarbeit: `grp_target`, `grp_rel_now`, `grp_name`, `grp_info`, `grp_msg`, `buendnis_timer` (in `Q.timers`); `*_seen` der neuen Events.
- `palestine_debate` folgt jetzt auch der Palästina-Bewegung (+0,05 im Monat ab Stärke 55, −0,02 unter 30, höchstens 5).

**Monatliche Fortschreibung** (`GRP.month`, in `post_event` nach den Sektoren): Ziel = `base` + `drive(Q)` (Treiber: Industrie-Wachstum `sector_growth[0]`, Arbeitslosigkeit, Inflation, Wachstum, `welfare`, `tariffs`, `energy_price`, `sondervermoegen`, `wehrdienst_seen`, `ukraine_ceasefire_seen`, `mietenkampagne`, `bau_offensive`, `berlin_2026`, Gaza-Krieg bis Oktober 2025, Tarifrunden 2025/2027, Mitgliederschwund der Kirchen …); Momentum `m = 0,7·m + 0,06·(Ziel − Stärke) + Zufall (±0,6)`, Stärke += m.

**Wirkungen** (bewusst klein, keine Spiralen):
- Strömungen: nur wenn eine Gruppe stärker ist als gewöhnlich, `0,05 · infl · (Stärke − base)/20` pro Monat auf `<strömung>_strength`; Unmut +0,15 · … bei schlechtem Verhältnis (unter 30, nur bis Unmut 50), −0,08 · … bei gutem (ab 65). `infl` je Partei, z. B. Palästina: SPD +SPD-Linke/−Parteimitte, Linke +Sozialistische Linke/−Reformer\*innen; Frieden: Linke +Friedensflügel; DGB/ver.di → Gewerkschaftsflügel; BDA → Seeheimer; rechte Mobilisierung → Dänischer Kurs (SPD) bzw. Bewegungslinke (Linke). Der versteckte Slot `neorevisionist` wird erst nach seiner Entdeckung beeinflusst.
- Wählergruppen: nur die **Abweichung** des Verhältnisses vom Grundwert zählt (`0,03 · (gr − rel)/10 · Stärke/50`, je Klasse höchstens ±0,1 im Monat); ohne Bündnisarbeit also keine Verschiebung.
- Politik (im Text sichtbar): `government_affairs/labor_affairs` und `events/labor_unrest` (Unterstützung der Gewerkschaften kostet bei starken Arbeitgebern `union_relation` bzw. `capital_strike_progress`, bringt bei starken Gewerkschaften mehr Arbeitnehmerstimmen), `labor_rights` (Arbeitszeitgesetze gegen BDA ab 70 teurer), `social_welfare` (Kürzungen bei starken Sozialverbänden teurer; Ausbau auch bei Haushaltsspielraum 0, wenn VdK ab 65 und Verhältnis ab 60), `ruestungsexporte_israel` (Verteidigung der Exporte bei starker Palästina-Bewegung teurer), dazu Events mit Schwellen (`arbeitgeber_kampagne` ab BDA 62, `sozialverbaende_protest` ab VdK 55, `mietenstopp_kampagne` ab Mieter 50). Alle Tarif-, Sozial- und Nahost-Optionen ändern die passenden `gr_*`.

**Bündnisarbeit** (`party_affairs/buendnisarbeit`, beide Parteien, Timer 6): Gruppe wählen (alle aktiven außer rechter Mobilisierung) → Lagebild (Stärke, Trend, Verhältnis, Forderung, Verbündete, Gegenspieler) → Gespräche (+12 Verhältnis, Gegenspieler −4, Klientel +0,5) / Schulterschluss (1 Ressource, +20, Konjunktur +1,5, Strömungen und Klientel +, Verbündete +4, Gegenspieler −10) / Distanz (−20, Gegenspieler +8 und deren Klientel +0,4). Logik in `GRP.act`, Gegensätze und Bündnisse über `GRP.links` (z. B. Palästina ↔ Jüdische Gemeinden, Klima ↔ VDA/BDEW, DGB ↔ BDA).

**Neue Events** (beide Parteien, Text über `pp_*`/`player`): `resolution_antisemitismus` (Nov. 2024, Bundestagsresolution „Nie wieder ist jetzt“ vom 7.11.2024; eigene SPD- und Linke-Optionen), `vw_warnstreiks` (Dez. 2024), `verdi_tarifrunde` (März 2025), `palaestina_proteste` (April–Sept. 2025, neues Bild `palaestina_demo.jpg`), `ruestungsexporte_israel` (Aug./Sept. 2025, Teilstopp vom 8.8.2025, nur mit Kanzler Merz), `gaza_waffenruhe` (ab Okt. 2025, die Bewegung verliert an Schwung), fiktiv ab 2026: `arbeitgeber_kampagne`, `sozialverbaende_protest`, `mietenstopp_kampagne`; `gruppen_wandel` (eine Gruppe entsteht oder vergeht, bis zu 12-mal). `linke_nahost_debatte` setzt jetzt auch `gr_israel`/`gr_palaestina`. Regel bestätigt: Gender-Sternchen im Fließtext als `\*` schreiben (sonst Kursivsatz).

**Reiter „Gruppen“** (Knopf `paramilitary_tab`, früher „Bewegungen“; Abschnitt `status.paramilitaries`; Zeichencode `window.drawGroups` in `game.js`; Styles `.grp_*` in `game.css`, Lagerfarben aus der Palette des Wirtschafts-Reiters, rechts braun): Netzwerk mit d3. Gruppen auf einem Kreis in Tabellenreihenfolge mit Lücken zwischen den Lagern, Größe = Stärke, Pfeil = Konjunktur, gestrichelt = inaktiv. Drei Ansichten: „Einfluss auf die Strömungen“ (Strömungen der Spielerpartei innen; blau stärkt, rot gestrichelt schwächt, kräftig = Gruppe stärker als gewöhnlich), „Verhältnis zur SPD/Linken“, „Bündnisse und Gegner“ (Sehnen zwischen Gruppen; andere Parteien auf einem inneren Ring beim Mittel ihrer nahestehenden Gruppen). Die Anordnung hängt nur von Tabelle und Spielerpartei ab (springt nicht). Hover, Klick oder Tastatur heben die Nachbarn hervor und füllen die Infokarte (Stärke, Trend, Sparkline 24 Monate, Verhältnis, Mobilisierung und Radikalisierung der alten Bewegungen, Antrieb, Forderung, Wirkung in der Partei, nahe Parteien, Verbündete, Gegner, Beschreibung); Infokarten auch für Strömungen, Parteien und die Spielerpartei. Darunter eine Liste nach Lagern mit Balken, Trend und Verhältnis; die staatlichen Institutionen bleiben im Reiter. Die Bibliothek (Bewegungen) verweist auf den Reiter.

**Schnittstelle für 4.6 (Klima-Gruppen pro/contra)**:
- Neue Gruppe = ein Eintrag in `GRP.groups` (die Reihenfolge ist die Kreisreihenfolge; neben `umwelt`/`klima` einfügen ist sicher, weil alle Werte per ID gespeichert werden). Felder: `id`, `name`, `short` (höchstens etwa 14 Zeichen für die Grafik), `camp` (`umwelt` für pro, `wirt` für contra oder ein neues Lager in `CAMPS`, dann Farbe `.grp_c8` in `game.css` ergänzen), `base`, `start`, optional `startM`, `rel: {spd, linke}`, `infl: {spd: {...}, linke: {...}}`, `parties` (echte Namen: SPD, Linke, Union, Grüne, FDP, BSW, AfD), `voters` (Klassen), `desc`, `drive(Q, why)` (z. B. `energy_price`, Emissionspfad, Klimapolitik-Flags), `demand(Q)`. Gegner und Bündnisse in `GRP.links` (z. B. `['klima', 'neue_id', -1]`). Init, alte Spielstände, Fortschreibung, Wirkungen, Reiter und das Lagebild der Bündnisarbeit laufen automatisch; nur die Unterszene `@w_<id>` (und die Zeile `- @w_<id>` in beiden Listen) in `buendnisarbeit` von Hand ergänzen, wenn man mit der Gruppe arbeiten können soll.
- Vorhandene Pro-Gruppen: `umwelt` (BUND/NABU/Greenpeace, noch ohne Treiber, base 50) und `klima` (an `klima_strength` gekoppelt; Klimapolitik also über `klima_strength`/`klima_radicalism` bewegen). Contra: `autolobby` (VDA/BDEW; Treiber Industriekrise, Zölle, `energy_price` über 110), `bauern`, `mittelstand` (Energiekosten). Klima-Events können `g_umwelt`, `gm_autolobby`, `gr_*` direkt setzen.

**Test**: Build, `check_links` 0 Fehler, `check_image_credits` 119 Bilder/0 Lücken, `check_party_texts` 0 offene Treffer (beide Richtungen), `node tools/sim.js . 20 spd` und `. 20 linke` ohne Fehler und Endlosschleifen; alle neuen Events werden erreicht. `sim.js` meldet jetzt auch Fehler in Szenenskripten, die die Engine sonst verschluckt (ausgenommen die bekannten browserabhängigen Skripte mit d3/`window.dendryUI`), gibt `grp` (Stärke/Verhältnis je Gruppe), `dissent` und `pdeb` aus und lässt `buendnisarbeit.distanz` im „smart“-Modus aus. Vergleich mit dem Stand vor 4.5 (alter Stand als Scratch-Build, 80 bzw. 120 Läufe): Linke-Spiel unverändert (Spielerpartei Dez. 2025 12,6/12,6, Nov. 2026 12,5/12,3, Ende 2027 12,0/12,0); SPD-Spiel im Zufallsspiel etwa einen Punkt tiefer (15,8/15,0, 16,9/15,8, 12,3/12,0), weil die neue Karte andere Karten verdrängt (ohne die Karte 16,8 im Nov. 2026); das reguläre Spielende 2030 erreichen im SPD-Spiel 28 % statt 21 % der Läufe, im Linke-Spiel 19 % statt 21 %. Zwei Batches à 40 Läufe derselben Fassung streuen um bis zu 2,5 Punkte. Browser (Port 8769, `spiel-2`): beide Parteien, hell/dunkel, alle Ansichten, Hover/Klick, Bündnisarbeit, Gruppenwandel, alter Spielstand ohne Gruppenwerte, keine Konsolenfehler.

**Offen**:
- Die Stärken sind Spielmodell-Indizes, keine Mitgliederzahlen (die Beschreibungen nennen reale Größen: DGB knapp 5,6 Mio., ver.di rund 1,9 Mio., VdK über 2,3 Mio. Mitglieder).
- Kein eigenes Bild für die Bündnisarbeit (nutzt `kundgebung.jpg`; die Commons-Suche lieferte nur Mai-Kundgebungen der 1960er).
- Kopplung an Vorhaben nur an wenigen Stellen (Tarif, Arbeitsrechte, Sozialpolitik, Rüstungsexporte); weitere Karten (Wohnungsbau, Klimapolitik in 4.6) können `g_*`/`gr_*` in `choose-if` oder Folgen lesen.

## Durchgang 4.6 erledigt: Klima und Energie, Reiter „Klima“ (Nov. 2026)

**Modell** (einzige Quelle: `source/scenes/climate_data.scene.dry`, Datenszene wie `groups_data`; `this.game.CLIM`, geladen in `root.start`, `post_event` und `game.js`; Quellen im Kopfkommentar). Monatlich in `post_event` direkt nach `GRP.month` (vor der Phillips-Kurve):
- **Strom**: Kapazitäten Wind an Land/auf See/Photovoltaik (Start Nov. 2024: 63,0/9,1/96,7 GW, Zubau 2025 real 4,6/0,3/17,6 GW, ab 2026 5,5/1,5–2,5/15 GW plus Maßnahmen) × Volllaststunden × Wetter (jährlich zufällig, 2025 real: windschwach, sonnig, trocken, kühle Heizperiode), Abregelung ab 45 % Wind+Sonne. Der Rest kommt fossil: Braunkohle nach Kapazitätspfad des Kohleausstiegsgesetzes (15,6 → 9 GW 2030 → 0 2038) und CO2-Preis, Steinkohle nach Gas-/CO2-Preis, dann Erdgas. Kalibriert auf AG Energiebilanzen 2024/2025 (Mix) und UBA (Energiewirtschaft 189,7/189,1 Mt).
- **Übrige Sektoren** (KSG): strukturelle Minderung in Mt/Jahr (Grundtrend + Maßnahmen + CO2-Preis), kurz vor den Restemissionen langsamer. Industrie zusätzlich mit der Produktion aus dem Sektormodell (4.4): Eine Rezession senkt die Emissionen, wird aber als `cl_konj` („kein Klimaschutz“) ausgewiesen; die Prognose unterstellt Erholung. Gebäude wetterabhängig, Verkehr 2025 real +2,1 Mt.
- **Preise**: Großhandel = Gaskraftwerk (2 × Gas + 0,37 × CO2-ETS) je nach fossilem Anteil, Beschaffung geglättet; Haushaltsstrom (Start 40,9 ct, 2026 mit Netzentgeltzuschuss ≈ 37,4; real 37,0), Gas Haushalte (12,3 ct + BEHG/ETS 2), Industriestrom (17,2 ct). CO2-Preis national 45/55/60/65 €, ab 2028 EU-ETS 2 (70 € + 7/Jahr), ETS 1 72 € 2025 + 6/Jahr. **`energy_price`** (Index 2024 = 100) wird jetzt daraus gespeist (0,35 Industriestrom + 0,35 Haushaltsstrom + 0,3 Gas) und wirkt wie in 4.4/4.5 auf Sektoren und Gruppen; milde Inflationskopplung (0,03 × Indexänderung, höchstens ±0,3 im Monat); in der Regierung kosten Indexwerte über 105 etwas Zustimmung (mit Klimageld halb so viel).
- **Ziele und Prognose**: KSG 2030 = 438 Mt (−65 % ggü. 1 251 Mt 1990), Pfad 662 (2025) → 438 → 150 (2040) → 60 brutto 2045. **Paris-Budget** (Annahme nach SRU 2022): 4 800 Mt CO2 ab 1.1.2024 (1,75 Grad, 67 %); CO2 = 0,96 × (Gesamt − 0,9 × Landwirtschaft). Prognose = dasselbe Modell bis 2045 in Halbjahresschritten mit den beschlossenen Maßnahmen und normalem Wetter. `cl_status`: 2 = kumuliert im Budget („Auf Paris-Kurs“), 1 = Lücke 2030 höchstens 10 Mt oder Budget höchstens 15 % überzogen, 0 = nicht auf Kurs.
- **Kalibrierung** (Szenarioskript ohne Spiel): ohne Maßnahmen 2030 ≈ 511 Mt (Lücke ≈ 73 Mt; UBA-Projektion 2026: 468 Mt = −62,6 %, der Expertenrat ist skeptischer), Budget etwa 2034 aufgebraucht; neun Maßnahmen zwischen Ende 2025 und Mitte 2028 → 2030 ≈ 438 (gelb); fast alle Maßnahmen bis 2028 (inkl. Ausbauoffensive, Wärmenetze, Wasserstoff, höherer CO2-Pfad) → 2030 ≈ 400 und knapp Paris-Kurs; Rückschritte (Heizungsgesetz entschärft, Verbrenner-Aus aufgeweicht, Ausbau gebremst, CO2-Deckel) → 2030 ≈ 533.

**Qualities** (alle über `CLIM.init` in `root.start`; alte Spielstände: `CLIM.month` legt sie beim nächsten Monatswechsel an, der Reiter zeigt bis dahin einen Hinweis): `cl_st` (Zustand), `cl_sec`, `cl_total`, `cl_total_i`, `cl_konj`, `cl_mix`, `cl_ee`, `cl_cap`, `cl_price`, `cl_wl`, `cl_gwl`, `cl_gas_shock`, `cl_wx`, `cl_cum`, `cl_cum_2045`, `cl_proj`, `cl_p2030`, `cl_gap2030`, `cl_budget_year`, `cl_status`, `cl_y2030`/`cl_y2030_i`, `cl_why`, `cl_records` (monatlich `{date, e, s, m, p}`, gerundet), `cl_bremse`, `cl_pressure`, `cl_gaskrise`, `cl_court`, `duerre_year`, `flut_year`; Maßnahmen `kp_kohle` (+ `kp_kohle_t`), `kp_ee` (−1…2), `kp_netz`, `kp_waerme` (−1…2), `kp_bahn` (0–2), `kp_tempolimit` (einmalig −6,7 Mt), `kp_eauto` (−1…1), `kp_industrie` (0–2), `kp_h2` (ab 2028), `kp_co2` (−1…1), `kp_klimageld`, `stromsteuer_alle`; Timer `klimapolitik`, `klimakampagne` (in `Q.timers`); `*_seen` der Events, `klima_kohle_ost_choice`, `extremwetter_last_year`, `expertenrat_last_year`.

**Reiter „Klima“** (Knopf `klima_tab` nach „Wirtschaft“, Abschnitt `status.klima`, `window.drawClimate` in `game.js`, Styles `.kl_*` in `game.css` mit Variablen `--kl-*` für hell und dunkel): Ampel (rot/gelb/grün) mit Prognose 2030 und Budgetjahr; Kacheln (Emissionen ggü. Vorjahr und 1990, Prognose 2030, Paris-Restbudget, Erneuerbare); Warnhinweis bei konjunkturbedingtem Rückgang; Liniendiagramm 1990–2045 (real UBA, Spiel, Prognose gestrichelt, KSG-Pfad, Paris-Pfad, Ziel 2030; Fadenkreuz mit Werten); Sektoren mit Balken, Ziel-2030- und 2024-Marke, aufklappbar mit Einflüssen (`cl_why`); Strommix als Ring (aktuell) und gestapelte Jahresbalken (2024 real, Dezemberwerte, aktueller Monat), Leistung mit EEG-Zielen und Kohleausstiegsjahr; Energiepreise als Kacheln mit Sparklines (gestrichelt: 2024), Index und ETS-Preis; Übersicht der Klimapolitik mit Status. Der Status-Reiter hat einen kurzen Klima-Block mit Verweis.

**Aktionen**: Regierungskarte `government_affairs/klimapolitik` („Klimaschutz und Energie“, Timer 4, Bild `windpark.jpg`) mit vier Untermenüs: Strom (Kohleausstieg 2030, Ausbau beschleunigen/Ausbauoffensive, Netze und Speicher – mit Sondervermögen Infrastruktur ohne Haushaltskosten), Wärme (sozial gestaffelte Förderung, Wärmenetze, Heizungsgesetz entschärfen), Verkehr (Deutschlandticket/Bahn, Schienenoffensive, Tempolimit – mit der FDP gesperrt, Social Leasing, Verbrenner-Aus aufweichen), Industrie und Preise (Klimaschutzverträge, Industriestrompreis, Wasserstoff, höherer CO2-Pfad, CO2-Deckel, Klimageld). Kosten über `budget`, `coalition_dissent` je nach Partner (Union, FDP), Wählergruppen, Strömungen, `gr_*`/`gm_*`, `shock_*`. Parteikarte `party_affairs/klimakampagne` (beide Parteien, Bild `klimastreik.jpg`): Anträge (Opposition), mit der Klimabewegung auf die Straße, „Klimaschutz, den sich alle leisten können“, Revier-Tour, Mobilisierung gegen Rückschritte (`cl_pressure`; ab 2 verhindert die Opposition die Abschaffung des Heizungsgesetzes).

**Events** (alle für beide Parteien, Regierungs- und Oppositionsoptionen über `spd_in_government`): `klima_heizungsgesetz` (Feb.–Juni 2026, Union regiert; real: Koalitionsvertrag 2025 kündigt die Abschaffung an; ohne Spielerpartei in der Regierung `kp_waerme = −1`), `klima_extremwetter` (Dürresommer oder Hochwasser, zufällig ab 2026, Ahrtal-Erinnerung sachlich; Bild `hochwasser.jpg`), `klima_expertenrat` (jeden Mai bei Lücke > 15 Mt, höchstens dreimal; das Sofortprogramm setzt mehrere Maßnahmen), `klima_klage` (fiktives BVerfG-Urteil ab 2027 bei Lücke > 35 Mt), `klima_ets2` (Herbst 2027: Klimageld, Deckel oder Stromsteuer), `klima_kohle_ost` (nach dem Beschluss Kohleausstieg 2030: Strukturpaket, Markt, Lausitz-Pakt mit Woidke bzw. Jobgarantie der Linken; Bild `braunkohle.jpg`), `klima_gaspreis` (fiktiver Gaspreisschock ab Winter 2027, `cl_gas_shock`, Preisbremse `cl_bremse`; Bild `waermepumpe.jpg`). `stromsteuer` gekoppelt: „für alle senken“ setzt `stromsteuer_alle` (−2,3 ct), „Klimageld“ setzt `kp_klimageld`.

**Gruppen** (Schnittstelle aus 4.5): neu `ee_branche` (Erneuerbaren-Branche, Lager Umwelt), `kohle` (Kohleregionen und IG BCE, Lager Gewerkschaften), `eigentuemer` (Haus & Grund, Lager Wirtschaft), mit Bündnissen/Gegnerschaften und Bündnisarbeit-Unterszenen; Treiber für `umwelt` (Lücke 2030, Rückschritte, Extremwetter, Urteil) und Erklärungen für `klima`. Die Klimabewegung (`klima_strength`) wächst ab 2026 um 2 Tsd. im Monat, solange die Lücke über 30 Mt liegt, und schrumpft auf Paris-Kurs.

**Spielende**: Endungen `klima_paris`, `klima_ksg`, `klima_verfehlt` (mit Hinweis auf konjunkturbedingte Rückgänge); Erfolge **Auf Paris-Kurs** (`paris_kurs`, Spielende 2030 mit `cl_status = 2`) und **Klimaziel 2030** (`klimaziel_2030`, Mittel 2030 ≤ 438 Mt) in allen drei Listen.

**Bilder** (frei lizenziert, `credits_images.txt` und Credits-Szene; `check_image_credits` 124 Bilder, 0 Lücken): `windpark.jpg` (Windpark Schönfeld, CC BY-SA 3.0), `klimastreik.jpg` (Klimastreik Berlin 2019, CC BY 2.0), `braunkohle.jpg` (Tagebau Garzweiler, CC BY-SA 4.0), `hochwasser.jpg` (Elbe-Hochwasser Dresden 2013, CC BY-SA 3.0), `waermepumpe.jpg` (Luft-Wasser-Wärmepumpe, CC BY-SA 4.0).

**Test**: Build, `check_links` 0 Fehler, `check_party_texts` 0 offene Treffer (beide Richtungen), `check_image_credits` 0 Lücken, `node tools/sim.js . 20 spd`/`linke`, je 80 Läufe beider Parteien und 40 „smart“: keine Laufzeitfehler, keine Endlosschleifen, alle sieben Klima-Events erreicht. `sim.js` gibt jetzt `snap.cl` (Emissionen/Prognose 2030/Status/Erneuerbare/Haushaltsstrom/Index/Budgetjahr zu Dez. 2025, Nov. 2026, Dez. 2028, Dez. 2030) und `clim` (Mittel 2030, Prognose, Status, CO2 bis 2045, Budgetjahr, Maßnahmen) aus. Zufallsspiel: Dez. 2025 ≈ 640 Mt Jahresrate (real 2025: 649), 2030 meist 465–500 Mt (Rezessionen drücken), bestes Zufallsergebnis 440 (gelb). Vergleich mit dem Stand vor 4.6 (alter Stand als Scratch-Build): Umfragen unverändert (SPD Dez. 2025 15,0 zu 14,6–15,0, Nov. 2026 15,9 zu 15,3–16,0; Linke 12,2 zu 12,2–12,8); Werte bis Ende 2028 (AfD, Inflation, ALQ, Vertrauen, Unionsverhältnis, Brandmauer) gleich; reguläres Spielende 2030 im SPD-Spiel 27 zu 29 von 100, im Linke-Spiel 18 zu 16 von 80. Ein früher Fehler ist behoben: Oppositionsoptionen senkten `union_relation`, im Linke-Spiel fiel dadurch die Brandmauer (Schwelle 5) öfter. Browser (Port 8769, `spiel-2`): Reiter hell und dunkel, Hover, Linke-Text, alter Spielstand, Karte mit Untermenüs; keine Konsolenfehler.

**Offen / für 4.7**:
- Alte Spielstände starten das Klimamodell beim nächsten Monatswechsel mit den Werten von 2024 (Kapazitäten, Budget); bei Spielständen ab 2026 ist der erste Klimawert daher zu hoch.
- Die Inflationskopplung über `energy_price` ist bewusst schwach; der Index liegt ab 2026 meist bei 93–95 (günstiger Strom), ab 2028 mit ETS 2 bei 95–103.
- Paris-Kurs ist nur mit fast allen Maßnahmen früh erreichbar (gewollt schwer); Feinjustierung über `CLIM.step` (Raten `r`, Zubau) und `BUDGET`.
- Wasserstoff, CCS, Landwirtschaft (Tierhaltung) und Landnutzung sind nicht eigens modelliert; die Kernkraft-Debatte der Union fehlt.
- Das Umfragemodell (4.7) kann `cl_status`, `energy_price` und `klima_strength` als Treiber nutzen (z. B. Grüne bei großer Lücke, AfD bei hohen Preisen).

## Durchgang 4.7 erledigt: Umfragemodell nach heute, Gesamttest (Nov. 2026)

**Grundidee** (wie im Original): Wahlen werden nicht abgespielt, sondern aus der Unterstützung je Wählergruppe berechnet. Bis heute zieht der reale Verlauf die Umfragen mit, danach ist die Zukunft offen und folgt erklärbaren Treibern. Beides in `post_event` innerhalb des Monatswechsels, vor dem Schnappschuss `lk_prev_support` (die Linke-Dämpfung trifft beides nicht).

**1. Historische Schwerkraft bis November 2026** (`GRAVITY`): Tabelle jetzt monatlich bis `2026-11` mit den realen Monatsmitteln aller Institute (de.wikipedia.org/wiki/Wahl_zum_22._Deutschen_Bundestag/Umfragen_und_Prognosen, Tabellen „Monatliche Mittelwerte“/„Ältere Mittelwerte“, Stand 20.11.2026; November = 13 Umfragen bis 17.11.). Januar 2026 ist jetzt real (25,2/25,7/14,5/11,9/10,4) statt der alten Startwerte (das beseitigt einen Sprung SPD +1,2/Linke −1,1). BSW steht 2026 nur unter Sonstige, die FDP erst ab Mai: geschätzt FDP Jan.–Apr. 3,5, BSW 3,4 bzw. 3,3, Sonstige = Rest (im Code vermerkt). Die alte Jahresdrift 2026 ist entfernt; Bewegungen (`rechts_strength`, `bauern_strength`) und der Arbeitslosigkeitsschub ohne Investitionsprogramm bleiben. Linke-Spiel: Spalten SPD/Linke wie bisher getauscht.

**2. Umfragetrend ab Dezember 2026** (Block „Umfragetrend“ in `post_event`, ersetzt die festen Jahresdriften 2027–2029): Für jede Partei eine Verschiebung des Bundesanteils in Prozentpunkten pro Monat aus sieben Treibern; danach wird die Partei in allen Wählergruppen gleich skaliert (wie die Schwerkraft, die Gruppenstruktur bleibt). Begrenzung je Partei ±0,5 Punkte bzw. Faktor 0,9–1,1 im Monat.

| Treiber | Formel (pro Monat) |
|---|---|
| Wirtschaft | `econ = (ALQ − 6,5) + 0,5·max(0, Inflation − 2,5) − 0,4·(Wachstum − 1)`, begrenzt auf −3…4. Bei `econ > 0` verlieren die Regierungsparteien `0,04·econ` an die Opposition (AfD mit Gewicht 1,5); ab `econ > 2` zusätzlich „Krisenstimmung“ `0,03·(econ − 2)` von allen zur AfD und ohne `works_program` 0,02 von der Regierung zur AfD. Bei `econ < 0` gewinnt die Regierung `0,04·|econ|`. |
| Abnutzung im Amt | Kanzlerpartei −0,02 an die Opposition |
| Vertrauen (`pro_republic`) | unter 45: AfD + bis 0,06 (0,01 je 5 Punkte); über 60: AfD − bis 0,04. Der bestehende stärkere Mechanismus (Vertrauen unter der Mitte) bleibt. |
| Klima | Lücke 2030 (`cl_gap2030`) über 30 Mt: Grüne in der Opposition + bis 0,02 (+0,01 bei `klima_strength` > 400), in der Regierung −0,01. `energy_price` über 105: AfD + bis 0,04 von der Regierung; unter 95: Regierung +0,01. |
| Gruppen | `g_rechts` über 45: AfD + bis 0,04, unter 25: AfD −; aktive `g_sozialprotest` über 20: linke Opposition + bis 0,03 von der Regierung |
| Lagerstärken | nur KI-Parteien: `0,008·(Anker − Anteil)`; Anker etwa Mittel der Wahlen 2017–2025, auf 100 skaliert: Union 28, AfD 19, SPD 19, Grüne 12, Linke 7, FDP 7, BSW 3, Sonstige 5 (Linke-Spiel: Slots getauscht). Die Spielerpartei hat keinen Anker. |
| Zufall | ±0,08·√(Anteil/10) |

Regierung = Parteien mit `<partei>_in_government` plus Kanzlerpartei. Anzeige: `poll_why` (die vier stärksten Treiber ohne Zufall, je Partei gerundet) und `poll_trend` (Summe je Partei); der Umfrage-Reiter zeigt sie aufklappbar unter dem Diagramm („Was die Umfragen im letzten Monat bewegt hat“), die Fußnote erklärt den Wechsel real → Spielverlauf → Treiber. Bibliothek: neuer Eintrag `library.umfragen` („Wie sich Umfragen bewegen“, mit Linke-Absatz zur Aufmerksamkeit).

**3. Linke-Dämpfung** `LK_GAIN`: Gezieltes Spiel lohnt sich jetzt. Neue Quality `lk_orga` zählt Organisationsarbeit (Haustürgespräche in `campaigning.doors`, Sozialsprechstunden in `lk_party_organizations.welfare`, Mietwucher-Rechner in `linke_mietenkampagne.mietwucher`); `LK_GAIN = min(0,7; 0,35 + 0,07·lk_orga)`. Test mit einer Strategie, die diese Aktionen bevorzugt (40 Läufe): Linke Nov. 2026 14,3 % gegenüber 12,6 % im Zufallsspiel (vorher beide 13,3).

**4. Behobene Punkte aus 4.1–4.6**:
- **Geschäftsführende Regierung nach der Wahl 2025**: `bundestagswahl` speichert vor dem Zurücksetzen der Regierung bei der ersten Wahl den Schnappschuss `gf_gov` (Kanzler\*in, Kabinett, Koalition); der Regierungs-Reiter zeigt ihn bis zur Kanzlerwahl (`kanzlerwahl_seen`, höchstens 4 Monate nach der letzten Wahl) mit dem Hinweis „Bis zur Kanzlerwahl bleibt die Regierung Scholz geschäftsführend im Amt. Nach der Wahl verhandelt: …“. Nur Anzeige; die Mechanik regiert wie bisher sofort mit der neuen Koalition.
- **Sondervermögen**: `crisis_program` (Text und Option der SPD), die Investitionsoffensive in `economic_policy` und der Berater Südekum (Beauftragter nur mit Finanzminister Klingbeil) sind an `sondervermoegen` gekoppelt; die Klimakarte war es schon.
- **CDU-Parteitag 2028 im Linke-Spiel**: Die Wüst-Optionen verlangten `union_relation` 62/70 (Linke-Start 10, Ende 2028 meist −20…+10), Spahn (seit Nachtrag „Spahn-Rücktritt“: Linnemann) gewann immer und `harzburg_front` riss die Brandmauer ein. Neu (nur Linke): `lk_laender` (2 Ressourcen, Verhältnis ≥ 0; Thüringen/Sachsen, wo die CDU auf Stimmen der Linken angewiesen ist) und `lk_appell` (Wüst bei Verhältnis ≥ 5 und AfD < Union + 12); `harzburg_front` Linke-Schwelle `< 0` statt `< 5`. Übrige `union_relation`-Schwellen geprüft: nur SPD (Koalitionsmenü, `restgesetze`, Richterwahl) oder Regierungsoptionen, bei denen die Union der Linken plausibel nicht entgegenkommt.
- **Konsolenfehler** „circle attribute r negative“: Die Sitzgrafik im Wahlergebnis und in der Bibliothek rechnete `Breite − 50` auch bei verborgenem Inhalt (Breite 0); jetzt mindestens 200.
- **Status-Reiter**: Inflation, Arbeitslosigkeit und Wachstum mit Dezimalkomma; bei genau 0 blieb vorher der alte Wert stehen.
- **Alte Spielstände**: geprüft mit einem Spielstand 2028, aus dem alle Felder von 4.4–4.7 entfernt wurden (153 Qualities): drei Monate ohne Fehler, Sektoren, Gruppen, Klima und Umfragetrend legen sich neu an (Klima startet wie bekannt mit Werten von 2024).

**Test** (je 60 Zufallsläufe SPD und Linke, 40 „smart“; vorher = Stand 47d1ea6 als Scratch-Build; Werte = Bundesanteil in %):

| | Vorher | Nachher | Real |
|---|---|---|---|
| SPD-Spiel Dez. 2025 SPD/Union/AfD/Grüne/Linke | 15,2/25,0/26,2/11,5/10,5 | 15,4/24,9/26,3/11,4/10,4 | 14,1/25,0/25,9/11,6/10,6 |
| SPD-Spiel Nov. 2026 | 16,3/21,3/27,9/12,7/9,8 | 15,2/18,9/28,5/14,4/10,6 | 13,8/19,9/27,7/15,4/10,2 |
| SPD-Spiel Ende 2027 | 12,2/19,8/32,5/12,1/11,5 | 12,9/18,1/31,0/14,0/11,4 | – |
| SPD-Spiel März 2029 | 13,3/18,5/33,3/11,4/12,3 | 14,7/16,2/31,9/13,1/11,5 | – |
| Linke-Spiel Nov. 2026 Linke/SPD(KI) | 14,5/12,1 | 13,5/12,5 | 10,2/13,8 |
| Linke-Spiel März 2029 AfD | 33,1 | 31,0 | – |
| Reguläres Spielende 2030 SPD/Linke (Zufall) | 19/60 und 10/60 | 20/60 und 23/60 | – |
| „smart“ SPD/Linke | 4/20 und 4/20 | 9/20 und 12/20 | – |
| Emissionen 2030 (Mittel) | 482–488 Mt | 484–487 Mt | – |

Die Spielerpartei liegt im Nov. 2026 etwa 1,5 Punkte über dem realen Wert (Spieleraktionen); Union und Grüne je etwa 1 Punkt darunter, die AfD knapp darüber (Spielereignisse, Vertrauensmechanismus). Die AfD-Gefahr ist nicht verschärft (2029 1–2 Punkte unter dem alten Stand), die Union fällt etwas tiefer, weil sie meist regiert und die Wirtschaftslage im Zufallsspiel schlecht ist (ALQ 2029 12–14 %). Zwei Batches derselben Fassung streuen um bis zu 2 Punkte bzw. 5 Spielenden. Build, `check_links` (1706/0), `check_image_credits` (124/0), `check_party_texts` (beide Richtungen 0), `sim.js` ohne Laufzeitfehler und Endlosschleifen. `sim.js` gibt zusätzlich `snap.p` (alle Parteien zu Dez. 2025, Juni/Nov. 2026, Dez. 2027, März 2029) und `cdu` (CDU-Vorsitz/Brandmauer/Unionsverhältnis am Ende) aus.

**Browser** (Port 8769, eingebettete Vorschau; Spielzüge per Engine-Auswahl im laufenden Spiel): SPD- und Linke-Spiel über die Wahl 2025 bis Februar 2027 bzw. Januar 2028. Regierungs-Reiter im März/April 2025 mit geschäftsführender Regierung Scholz (im Linke-Spiel als SPD beschriftet) und Hinweis auf die Koalitionsverhandlung; nach der Kanzlerwahl verschwindet der Hinweis. Umfrage-Reiter ab Dezember 2026 mit Treiberliste (Linke-Spiel: „Linke“ = Spielerpartei, „SPD“ = KI-Partei), Diagramm vollständig. Alle sieben Reiter hell und dunkel: keine leeren Diagramme, keine Konsolenfehler (nach der Korrektur oben), Seitenleiste ohne Überlauf. Die Speicherplätze a0/a1 wurden dabei vom Autosave mit Testspielen überschrieben (localStorage nicht geleert).

## Durchgang 4 abgeschlossen (Nov. 2026)

**Was neu ist** (Einzelheiten in den Abschnitten 4.1–4.7):
- **Start am 6. November 2024** mit Prolog bis zur Kanzlerwahl 2025 und den realen Ereignissen 2025; danach der bestehende Inhalt 2026–2030.
- **Die Linke als zweite spielbare Partei** (Slot-Tausch, eigene Strömungen, 14 Berater, Parteikarten, Events, Koalitionsmenü, Grundmandatsklausel).
- **Reiter Wirtschaft** (Kennzahlen, Verlauf seit 2019, elf Wirtschaftsbereiche), **Gruppen** (20 Verbände und Bewegungen mit eigener Konjunktur und Netzwerkgrafik, Bündnisarbeit), **Klima** (Emissionen, Strommix, Energiepreise, Paris-Budget, Klimapolitik).
- **Umfragemodell**: realer Verlauf bis November 2026, danach Trend aus Wirtschaft, Amtsabnutzung, Vertrauen, Klima, Gruppen, Lagerstärken und Zufall, im Spiel erklärt.

**Testen**: siehe `AGENTS.md` (Build, `check_links`, `check_image_credits`, `check_party_texts` mit und ohne `spd`, `node tools/sim.js . 40 spd`, `. 40 linke`, `. 40 smart`); Browser über `.claude/launch.json` (`spiel` 8765 oder `spiel-2` 8769), nach jedem Build `out/game.json` nach `out/html/` kopieren.

**Offene Punkte und Ideen**:
- Balance: Im Zufallsspiel endet weiterhin die Mehrheit der Läufe mit einer AfD-Regierung nach der Wahl 2029; die Arbeitslosigkeit erreicht ohne Investitionsprogramm 12–14 %. Ein gezielt spielender Mensch sollte deutlich besser abschneiden (nicht systematisch geprüft).
- Ein vollständiges Durchspielen mit Lesen aller Texte im Zusammenhang steht für beide Parteien aus (bisher Headless-Läufe und Stichproben im Browser).
- Im Zufallsspiel scheitert die Koalitionsbildung 2025 oft und es folgen weitere Neuwahlen; die geschäftsführende Anzeige endet dann spätestens 4 Monate nach der letzten Wahl.
- Mitgliedervotum 2025 scheitert nie; `election_simulation` (Startmenü) bleibt SPD; Porträt Cansın Köktürk fehlt.
- Umfragetrend: Treiber wirken auf den Bundesanteil, nicht gezielt auf einzelne Wählergruppen (z. B. Arbeitslosigkeit vor allem bei Arbeitnehmer\*innen); Ausbau möglich, wenn die Gruppenstruktur wichtiger werden soll.
- Klima: alte Spielstände starten mit Werten von 2024; Wasserstoff, CCS, Landwirtschaft und die Kernkraft-Debatte fehlen.
- Wirtschaft: Anteile mehrerer Dienstleistungsbereiche 2024 geschätzt (GENESIS 81000-0103 prüfen).

## Nachtrag: Umfrage-Reiter ab Januar 2023, Vergleich mit dem realen Wert (Nov. 2026)

- Umfrage-Reiter beginnt im Januar 2023 (statt mit der Bundestagswahl 2021) und zeigt bis Oktober 2024 jeden Monat das reale Monatsmittel aller Institute (Wikipedia, „Ältere Mittelwerte“); ab November 2024 Spielverlauf, ebenfalls monatlich.
- Bis November 2026 ist der reale Verlauf die Grundlinie: `GRAVITY` addiert jeden Monat nur die reale Veränderung, alles, was Spielzüge und Ereignisse bewirken, bleibt als Abweichung. Neu: `Q.poll_real` (post_event, je Slot, 0 ab Dezember 2026) zeigt im Reiter neben jedem aktuellen Wert den realen Wert desselben Monats, damit die eigene Abweichung sichtbar wird.

## Nachtrag: Konjunktur erholt sich nach Schocks (Nov. 2026)

**Problem**: Die Jahres-Events 2027–2030 (`1929`–`1932`), Zollkrieg, Bankenkrise und Kürzungspaket senkten `economic_growth` stufenweise, und nichts hob es wieder an (Weimar-Vorlage). In jedem Zufallslauf lag das Wachstum 2030 bei −4 bis −9 % und die Arbeitslosigkeit bei 12–14 %, auch dort, wo die Regierung längst gegensteuerte.

**Änderung** (`post_event`, ab Dezember 2026, also nach dem realen Verlauf):
- `economic_growth` nähert sich jeden Monat um 4 % der Lücke dem Trend `growth_trend` (gut 40 % im Jahr). Trend = 0,4 % Potenzialwachstum (Sachverständigenrat, Frühjahrsgutachten Mai 2024: 0,5 % für 2024, danach sinkend; 0,4 % ist Spielannahme) + 0,4 je Stufe `works_program` (höchstens drei) + 0,3/0,5 bei `sondervermoegen` ≥ 1/2 + 0,25 je Punkt `science_bonus` (höchstens 1,5). Neue Quality `growth_trend` (in `root.start`).
- Arbeitslosigkeit sinkt ab 0,5 % Wachstum um 0,02, ab 1 % um weitere 0,02 Punkte im Monat (bis 5,5 %); in der Rezession steigt sie um 0,06 statt 0,08 im Monat.
- Feste Jahresstöße auf die Arbeitslosigkeit gedämpft: 2028 +0,7 (vorher +1,5), 2029 +0,6 (+1,2; mit Investitionsprogramm −0,4/−0,3 statt −0,8/−0,6), 2030 ohne Programm +0,5 (+1). Text 2030 unterscheidet jetzt Rezession und langsame Erholung.
- Bibliothek („Wie sich Umfragen bewegen“, Absatz Wirtschaft) erklärt den Trend in zwei Sätzen; der Wirtschafts-Reiter bleibt unverändert.

**Test** (`node tools/sim.js . 60`, alt → neu): Arbeitslosigkeit März 2029 12,3 → 10,8 %, Juni 2030 13,6 → 11,4 %; Wachstum März 2029 −4,4 → −2,5 %, Juni 2030 −5,1 → −1,4 %; reguläres Spielende Dezember 2030 in 22 → 26 von 60 Läufen. Die Krise 2027–2029 bleibt spürbar; wer investiert, kommt schneller heraus. `sim.js` zeigt in den Momentaufnahmen jetzt auch das Wachstum und gibt `wp` (`works_program`) aus.

## Nachtrag: Toter Inhalt freigeschaltet (Nov. 2026)

Suche nach Bedingungen auf Qualities, die nirgends gesetzt werden (Weimar-Reste und Tippfehler):
- `sozialverbaende_protest` fragte `haushaltsluecke_2027_seen` ab, das Ereignis `haushaltsluecke_2027` setzt aber `haushaltsluecke_seen`: Der Protest kam nur bei Kürzungen, nie nach der Haushaltsdebatte. Korrigiert.
- `bundestagswahl` (Einladung der Union): Satz „Nach den Kürzungen der letzten Jahre …“ hing an `austerity` (nie gesetzt), jetzt an `welfare <= -2`.
- `foreign_policy.wittorf` (SPD gibt der Linken Lagebilder zu russischer Einflussnahme): Bedingung `wittorf_secret` entfernt (Weimar: Wittorf-Affäre), Zeitfenster bleibt.
- `young_plan_seen` (Text „Die Ausnahme für Verteidigungsausgaben ist beschlossen“ bei den EU-Schuldenregeln): `post_event` setzt es ab August 2025 (nationale Ausweichklausel, im Juli 2025 für 15 Staaten aktiviert, bis Februar 2026 für 18 einschließlich Deutschlands; Rat der EU).
- Neues fiktives Ereignis `events/oesterreich_2029` (Oktober 2029, regulärer Termin der Nationalratswahl): FPÖ stärkste Kraft, Kanzler Kickl mit der ÖVP. Setzt `austrian_parliament_seen` und schaltet die beiden Österreich-Optionen der Außenpolitik-Karte frei (bisher unerreichbar). Text der materiellen Hilfe parteineutral (SPD: SPÖ, Linke: Opposition im Nationalrat). Ohne neues Bild (`international.jpg`).
- Neue Qualities in `root.start`: `young_plan_seen`, `austrian_parliament_seen`, `austrian_civil_war_seen` (bleibt 0).
- Bleibt harmlos ungesetzt: `hoover_memorandum_seen` (immer +2 Haushaltsspielraum), `hindenburg_dead` (Spielende läuft über das Datum).

## Nachtrag: Realismus-Durchgang AfD und Brandmauer (Nov. 2026)

**Frage**: Warum endete über die Hälfte der Zufallsläufe mit einer AfD-Regierung, und ist das realistisch oder Weimar-Mechanik?

**Analyse** (instrumentierte Läufe, AfD-Anteil je Auslöser ab Dezember 2026): Die AfD gewann pro Lauf gut 7 Punkte, davon nur 1,5 aus dem Umfragetrend. Der Rest kam aus Weimar-Mechaniken: Neuwahl nach gescheiterter Regierungsbildung (+3/+4 in jeder Gruppe, im Zufallsspiel oft mehrfach), Zollkrieg (+3 bis +5 in jeder Gruppe), Abwanderung, wenn `pro_republic` unter dem Stimmenanteil von SPD, Union und Grünen liegt, Wirtschaftskrise mit Sonderbonus nur für die AfD (Faktor 1,5, „Protest wählt rechts“). Wege zur Macht: Brandmauer fällt im Oktober 2028 schon bei einem SPD-Union-Verhältnis unter dem Startwert 35, danach erzwingt das Koalitionsmenü Union + AfD, auch mit AfD-Kanzlerschaft und obwohl eine Mehrheit der Mitte bestünde; AfD-Bundespräsident machte die AfD automatisch zur Kanzlerpartei.

**Belege**:
- Funke, Schularick, Trebesch, „Going to extremes: Politics after financial crises, 1870–2014“, European Economic Review 2016 (20 Länder, über 800 Wahlen): nach Finanzkrisen rund ein Drittel mehr Stimmen für Rechtsaußen in fünf Jahren, nach normalen Rezessionen und nicht-finanziellen Schocks nicht.
- SOEP 2014–2024 (Schröder, Rehm, Röcke 2026, berichtet im August 2026): Migrationssorgen erklären rund 75 % der erklärbaren AfD-Sympathie, Einkommen, Bildung und Job wenig.
- Forsa/Güllner (epd, 28.06.2026): 20 % der Wahlberechtigten wollen AfD wählen, weitere 8 % können es sich vorstellen, Potenzial „nahezu ausgeschöpft“ (Osten 41 %).
- YouGov 11.–14.09.2026: AfD 29, Union 18; 51 % gegen einen grundsätzlichen Ausschluss der Zusammenarbeit (August 44 %), Unionsanhänger\*innen 55 % dagegen, 38 % dafür; 69 % von ihnen halten die AfD für rechtsextrem.
- Art. 63, 68 GG: Den Kanzler wählt der Bundestag; der Bundespräsident setzt keine Regierung ein.

**Änderungen**:
- `post_event`: Weimar-Abwanderung über `pro_republic` entfernt. Wirtschaftstreiber: Unmut trifft die Regierung, die Opposition gewinnt nach Stärke, kein AfD-Sonderbonus mehr (ohne Investitionsprogramm in tiefer Krise ×1,25 gegen die Regierung). Neu: nach der Bankenkrise 60 Monate lang +0,55 % des AfD-Anteils im Monat (Funke/Schularick/Trebesch). Neu: Treiber „Wählerpotenzial der AfD weitgehend ausgeschöpft“ (Gewinne ab 28 % zunehmend gebremst, Potenzial 35 %, nach Bankenkrise 38 %). Lageranker AfD 24 statt 19.
- Ereignisse: Zollkrieg AfD +1/+2 statt +3 bis +5; „Brandmauer wackelt“ AfD +2 statt +5; Neuwahl nach gescheiterter Regierungsbildung halbiert.
- Brandmauer (`harzburg_front`): fällt bei AfD ≥ Union + 10 in den Umfragen (statt Sitzanteile 2025 + 12), bei einem Verhältnis zur SPD unter 25 (statt 35) oder mit Spahn (Spahn-Bedingung inzwischen entfernt, siehe Nachtrag „Spahn-Rücktritt“). Koalition (`bundestagswahl.brandmauer_coalition`): Union + AfD nur, wenn es keine Mehrheit der Mitte gibt (`mitte_coalition`, Union + SPD + Grüne) oder die Union vorn liegt und Spahn sie führt bzw. das Verhältnis zur SPD unter 40 liegt (inzwischen nur noch das Verhältnis). Hinweissatz im Wahlergebnis, wenn die Union trotz gefallener Brandmauer die Mitte wählt.
- Bundespräsidentenwahl: AfD-Präsident macht die AfD nicht mehr zur Kanzlerpartei (Art. 63 GG); Brandmauer fällt nur, wenn Unionsstimmen nötig waren. `afd_candidate` wird in `root.start` gesetzt (im Linke-Spiel fehlte der Name).
- `sim.js`: „smart“ lässt Koalitionsverhandlungen nach einer Wahl nicht mehr absichtlich scheitern.
- Neue Qualities in `root.start`: `mitte_coalition`, `afd_candidate`.

**Ergebnis** (60 Läufe je Zeile, gleiches `sim.js`, alt → neu):

| Läufe | AfD in Regierung am Ende | AfD März 2029 (Median, Spanne) | Spielende Dez. 2030 |
|---|---|---|---|
| SPD, plausibles Spiel (`smart`) | 15 → 4 | 30 (24–34) → 27 (24–30) | 45 → 56 |
| Zufall (SPD/Linke) | 27 → 10 | 30 (26–38) → 28 (25–31) | 33 → 50 |
| Linke, plausibles Spiel (40 Läufe) | 15 → 4 | 30,4 → 27,3 (Mittel) | 25 → 36 |

Die Brandmauer fällt weiterhin oft (plausibles Spiel 26 von 60, Zufall 44 von 60), wie es die Umfragen nahelegen; zur AfD-Regierung führt das nur, wenn die Mitte ihre Mehrheit verliert.

**Offen**: Migration als Treiber fehlte (seit dem nächsten Nachtrag eingebaut). Der CDU-Parteitag 2028 endet ohne gute Beziehungen zur Union fast immer mit dem Kandidaten des konservativen Flügels (bis Nov. 2026 Spahn, jetzt Linnemann); ob das plausibel ist, wäre eigens zu prüfen (Umfragen zur Unionsführung).

## Nachtrag: Soziale Linke erscheint nach der Abspaltung der Parteilinken (Nov. 2026)

- `left_split` kündigt die Gründung der Sozialen Linken an, die Partei (`sapd_formed`) entstand aber nur, wenn auch die Parteimitte zurückgetreten war (`centrists_resign`); sonst gingen die Stimmen an „Sonstige“, und die Partei fehlte in allen Reitern. Jetzt gründet `left_split` sie immer, zunächst klein (Arbeitnehmer\*innen 6, Arbeitslose 1, akademische Mittelschicht 1; rund 2 %). Treten die Funktionär\*innen der Mitte vorher oder später zurück, wächst sie auf die alte Stärke (+4/+1, `centrist_leaders_resign`).
- Politik-Reiter (`drawGroups` in `game.js`): Die Parteien kamen aus der festen Liste `GRP_PARTIES`. Gegründete Abspaltungen (Soziale Linke neben der Linken, Neue Mitte zwischen Grünen und FDP) erscheinen jetzt in Grafik, Übersicht und Karte („Abspaltung der SPD …“).

## Nachtrag: Migration als Umfragetreiber (Nov. 2026)

**Warum**: Laut SOEP-Studie (2014–2024) erklären Migrationssorgen rund 75 % der AfD-Sympathie; die Umfragewerte von Rechtsaußen-Parteien folgen eng der Bedeutung des Themas (Dennison/Geddes, „A Rising Tide?“, Political Quarterly 2019). Das Modell kannte Migration bisher nicht.

**Daten**:
- Bedeutung (`mig_sal`, ARD-DeutschlandTrend/infratest dimap, Zuwanderung/Flucht als wichtigstes oder zweitwichtigstes Problem, offene Frage): Juli 2025 33 %, November 2025 32 %, etwa Juni 2026 21 % (Wirtschaft erstmals vorn). November 2024 = 33 ist Annahme.
- Asylerstanträge (`mig_asyl`, BAMF, aufs Jahr in Tausend): 2024 229.751, 2025 113.236, Januar–August 2026 47.296 (≈ 71.000 im Jahr).
- Übernahme rechter Positionen durch Volksparteien schwächt Rechtsaußen nicht; Wechsel zu ihnen werden eher wahrscheinlicher (Krause/Cohen/Abou-Chadi, Political Science Research and Methods 2023; eine Nachprüfung von 2025 kommt mit Mediendaten zu einem anderen Ergebnis).

**Modell** (`post_event`, monatlich):
- Bis November 2026 der reale Verlauf (linear zwischen den Stützwerten) plus `mig_dev` (Abweichung durch Ereignisse und Spielzüge, klingt mit 8 % im Monat ab). Danach Grundlinie `10 + 0,15 × mig_asyl` (ergibt im November 2026 die realen ~21 %), minus ein Punkt je Prozentpunkt Arbeitslosigkeit über 7 % (Wirtschaftskrisen verdrängen das Thema, wie 2026). Der Asylzugang kehrt mit 4 % im Monat zu 71.000 zurück.
- Umfragetrend: Über 22 % gewinnt die AfD 0,006 Punkte je Prozentpunkt und Monat (höchstens 0,15), unter 18 % verliert sie bis 0,03. Etwa halb so steil wie 2015/16 (Thema zeitweise über 80 %, AfD binnen eines Jahres von gut 4 auf über 10 %). Das Wählerpotenzial bremst wie bei den anderen Treibern.
- Spielzüge und Ereignisse auf `mig_dev`: Wahlkampf über Migration 2025 +6 (Härte +2, Behörden −1), Brandmauer Januar 2025 +2, Dänischer Kurs +3 und dauerhaft +0,2 im Monat (Gleichgewicht ≈ +2,5), „Den Gegner verstehen“ (Dänischer Kurs) +2, Friedensflügel der Linken +1.
- Neues fiktives Ereignis `events/fluchtbewegung` in knapp jedem zweiten Spiel (`mig_crisis_year`, 2027–2029, ab Juni): Asylzugang +120.000 auf rund 190.000 im Jahr (weniger als 2023/2024), `mig_dev` +6. Antworten: europäische Lösung (SPD, −2), Kommunen und Integration (−1), mit der Union gleichziehen (SPD, +3, AfD +1 in zwei Gruppen), sichere Fluchtwege (Linke, ±0).
- Anzeige: Status-Reiter „Migration als wichtiges Problem: … % der Befragten“, Treiber im Umfrage-Reiter, Absatz „Migration“ in der Bibliothek (Wie sich Umfragen bewegen). `sim.js` gibt `mig` aus (Bedeutung/Asylzugang, `!` = Fluchtbewegung).
- Neue Qualities in `root.start`: `mig_sal`, `mig_dev`, `mig_asyl`, `mig_crisis_year`, `mig_crisis_seen`.

**Test** (`node tools/sim.js . 120`, Zufall, alt → neu): AfD in Regierung am Ende 26 → 25 von 120, AfD März 2029 im Mittel 27,6 → 27,6 ohne und 28,5 mit Fluchtbewegung (46 von 120 Läufen); AfD-Regierungsbeteiligung ohne Fluchtbewegung 19 %, mit 24 %. Ohne Krise liegt das Thema Ende 2030 bei 17–24 %. Plausibles Spiel (`. 60 spd smart`): AfD in Regierung 1 von 60, reguläres Spielende 59 von 60.

## Nachtrag: Spahn-Rücktritt Juli 2026 (Nov. 2026)

**Fakten**:
- 18.07.2026: Jens Spahn tritt als Vorsitzender der CDU/CSU-Bundestagsfraktion zurück, nach Kritik aus der eigenen Partei an einer Leihmutterschaft in den USA; Merz drängte laut dpa darauf ([ZDFheute](https://www.zdfheute.de/politik/deutschland/cdu-csu-jens-spahn-ruecktritt-unionsfraktion-leihmutter-debatte-100.html), [ZDFheute](https://www.zdfheute.de/politik/deutschland/spahn-cdu-ruecktritt-merz-100.html)).
- 29.07.2026: Thorsten Frei wird mit 91,9 % zum Fraktionsvorsitzenden gewählt ([Bundestag](https://www.bundestag.de/dokumente/textarchiv/2026/kw31-fraktionsvorsitz-1200664)). Kabinettsumbildung am selben Tag: Nina Warken Kanzleramtschefin, Carsten Linnemann Gesundheitsminister (bisher Generalsekretär), Steffen Bilger Verkehrsminister statt Patrick Schnieder ([Euronews](https://de.euronews.com/2026/07/23/kabinettsumbildung-warken-kanzleramtschefin-linnemann-gesundheitsminister)). Keins der acht Spiel-Ressorts ist betroffen; das Kabinett im Spiel bleibt.

**Änderungen**:
- `center_party_conference` (CDU-Parteitag November 2028, Fiktion): Kandidat des Wirtschaftsflügels und der Konservativen ist Carsten Linnemann statt Jens Spahn (härterer Kurs bei Bürgergeld, Rente und Migration, weniger Entgegenkommen gegenüber der SPD). Der Text sagt ausdrücklich, dass beide Kandidaten eine Zusammenarbeit mit der AfD ausschließen. `lk_appell` und `lk_laender` entsprechend neutral formuliert.
- `harzburg_front`: Brandmauer fällt nicht mehr wegen einer Person (Bedingung `union_party_leader == "Spahn"` entfernt); es bleiben AfD-Vorsprung von 10 Punkten und kaltes Verhältnis zur SPD.
- `bundestagswahl.brandmauer_coalition`: Union + AfD als stärkere Partei nur noch bei einem Verhältnis zur SPD unter 40; im Linke-Spiel (Verhältnis Union–SPD nicht modelliert) nur ohne Mehrheit der Mitte.
- Standard-Finanzminister der Union `Frei` statt `Spahn` (`post_event` und Koalitionen Kenia, Schwarz-Rot, Ressortverteilung in `bundestagswahl`).
- `union_party_leader` wird nirgends angezeigt; alte Spielstände mit „Spahn“ laufen weiter (keine Bedingung prüft den Namen mehr). Das Porträt `Spahn.jpg` bleibt in `out/html/img/portraits/` und in den Bildnachweisen (alte Spielstände).

## Nachtrag: Balance nach der Forschung (Nov. 2026)

**Leitbild**: Was im Spiel am meisten bringt, soll dem entsprechen, was die Politikwissenschaft als wirksam belegt. Prüfung mit `tools/strategie_karten.js` (Kartenstrategien) und `tools/strategie_koalition.js` (Koalitionsstrategien), je 60 Läufe auf dem plausiblen Grundspiel.

**Befund vorher**: Dominant war die Medienkarte (Social-Media-Offensive, bis zu neun Stufen, jede dauerhaft +3 bis +5 in mehreren Gruppen): SPD März 2029 20,7 statt 16,3 %, SPD-Kanzler in 39 statt 13 von 60 Läufen. Kundgebungen und Demokratie-Bündnis ähnlich. Investitionen und Forschung brachten nichts; ein Juniorpartner zahlte keine Kosten des Regierens, nur die Kanzlerpartei (0,02 im Monat); jeder Koalitionsbruch kostete gleich viel.

**Belege und Umsetzung**:
- Kampagnen überzeugen in Hauptwahlen im Mittel nicht, frühe Effekte verfliegen (Kalla/Broockman, APSR 2018, 49 Feldexperimente). Karten Medien, Kundgebung, Wahlkampf, Bündnis für Demokratie, Demokratiebewegung und „Der AfD entgegentreten“ setzen `kampagne_card`; `post_event` lässt 20 % des Zugewinns der Spielerpartei dauerhaft, die Hälfte des Rests wird zum Kampagneneffekt `kampagne` (Prozentpunkte, klingt mit 15 % im Monat ab, in den drei Monaten vor einer Wahl ×1,5). Grundlage ist `pp_snap` (Gruppenwerte nach der letzten Auswertung).
- Regierungen verlieren im Mittel rund 2¼ Punkte je Wahlperiode (Nannestad/Paldam 1999; Spanne 1,6–2,5): Umfragetrend „Kosten des Regierens“ 0,047 im Monat für alle Regierungsparteien nach Stärke (ersetzt „Abnutzung im Amt“).
- Juniorpartner verlieren zusätzlich (Klüver/Spoon, Journal of Politics 2020): 0,06 % ihres Anteils im Monat, für die Spielerpartei abgemildert durch `profil` (sichtbare Erfolge: Sozialleistungen, Arbeitszeit, Arbeitsschutz, Investitionsoffensive je +1 bzw. +0,5; offen ausgetragener Koalitionsstreit +0,5; klingt mit 4 % im Monat ab; ab 3 kein Zusatzverlust). Anzeige im Status-Reiter („Eigenes Profil in der Regierung“).
- Wirtschaftliche Verantwortung (Duch/Stevenson 2008; Duch/Falcó-Gimeno 2021): Gewichte im Wirtschaftstreiber Kanzlerpartei 2, Finanzressort mit sichtbarer Zuständigkeit (Investitionsprogramm oder Sondervermögen) 1,5, übrige 0,6. `shift` hat dafür Gewichte für die abgebende Seite.
- Koalitionsbruch (So, APSR 2024): nach sichtbarem Sachkonflikt (`coalition_dissent` ≥ 3) keine Verluste, Profil +2; sonst wie bisher −3 in vier Gruppen. Text unterscheidet beides.
- Bibliothek („Wie sich Umfragen bewegen“): Absätze Kosten des Regierens, Koalitionsbruch, Wahlkampf; Wirtschaft um Verantwortung ergänzt.
- Neue Qualities in `root.start`: `profil`, `kampagne`, `kampagne_applied`, `kampagne_card`, `pp_snap`.

**Ergebnis** (SPD, März 2029, je 60 Läufe; vorher → nachher):

| Strategie | Umfrage SPD | Bemerkung nachher |
|---|---|---|
| Basis (plausibles Spiel) | 16,3 → 14,8 % | real Nov. 2026: 13,8 % |
| Nur Medienkarte | 20,7 → 15,8 % | nicht mehr dominant |
| Medien + Kundgebung + Wahlkampf | 21,4 → 16,2 % | |
| Demokratie-Bündnis | 19,6 → 14,5 % | wirkt vor allem auf AfD und Vertrauen |
| Sozialstaat und Arbeit liefern | 18,5 → 17,2 % | SPD-Kanzler 22 von 60 |
| Investieren (ganze Kette) | 15,7 → 15,3 % | Arbeitslosigkeit 9,2 statt 10,4 % |
| Dänischer Kurs | 16,8 → 15,6 % | kein Gewinn, AfD in Regierung 9 von 60 |
| Forschungsbasiert (in der Koalition bleiben, liefern, investieren, Sachstreit offen, AfD als Gegner) | – → 18,1 % | AfD am schwächsten (26,5 %), SPD regiert am Ende 45, reguläres Ende 54 |
| Schwarz-Rot treu ohne Profil | 15,9 → 14,2 % | sichert Kenia (46), kostet Stimmen |
| Zickzack, Bruch 2028 | 16,1 → 14,7 % | SPD regiert am Ende 20, AfD in Regierung 20 von 60 |

Plausibles Spiel (`sim.js . 60 spd smart`): AfD in Regierung am Ende 9 von 60 (vorher 1–4); Zufall (`. 120`): 29 von 120 (vorher 25). Die Kosten des Regierens schwächen die Mitte, deren Mehrheit (Union, SPD, Grüne) real schon bei rund 49 % liegt.

**Offen**: Linke-Strategien nicht eigens abgeglichen (Linke im Grundspiel März 2029 13,3 statt 16,8 %, real Nov. 2026 10,2 %). Nach einem Debug-Schnellstart oder dem Laden eines alten Spielstands zählt die erste Kampagnenkarte noch voll (`pp_snap` fehlt bis zur ersten Auswertung).

## Nachtrag: Linke nach der Forschung abgeglichen, Testwerkzeug korrigiert (Nov. 2026)

**Fehler im Testwerkzeug**: `sim.js`, `strategie_karten.js` und `strategie_koalition.js` wählten im Startmenü zufällig auch „Debug: Schnellstart“ (seit Commit 364f7d3), der immer ein SPD-Spiel ohne Prolog startet. Etwa ein Drittel aller Läufe war betroffen, bei „Linke“-Läufen waren das SPD-Spiele. Jetzt ausgeschlossen (`SKIP`). Vergleiche alt/neu in den früheren Nachträgen nutzten dasselbe Werkzeug und bleiben als Richtung gültig; absolute Linke-Werte (auch die Kalibrierung von `LK_GAIN` in 4.3/4.7) waren zu hoch.

**Belege für die Linke** (zusätzlich zu den SPD-Belegen oben): Haustürwahlkampf überzeugt in Europa auch dauerhaft (Pons, American Economic Review 2018: Hollande 2012 +3,2 Punkte in besuchten Bezirken, noch 2014 messbar; Einschränkung: nur im Teil der Bezirke, der die Zufallszuteilung befolgte). Übernahme fremder Positionen hilft nicht (Krause/Cohen/Abou-Chadi 2023), Werbung wirkt kaum (Kalla/Broockman 2018).

**Änderungen**:
- `harzburg_front`: Im Linke-Spiel fiel die Brandmauer bei einem Verhältnis Union–Linke unter 0, also fast immer (58 von 60 Läufen). Bedingung entfernt; im Linke-Spiel zählt nur der AfD-Vorsprung in den Umfragen.
- `bundestagswahl`: Neue Entscheidung im Linke-Spiel, wenn die Brandmauer gefallen ist, Union + SPD + Grüne allein keine, mit der Linken aber eine Mehrheit hätten: `lk_duldung` („Eine Regierung der Mitte dulden, damit die AfD nicht mitregiert“, Vorbild Thüringen: Voigt am 12.12.2024 im ersten Wahlgang mit 51 Stimmen gewählt, Koalition 44 von 88 Sitzen, übrige Stimmen nach Berichten von der Linken) oder `lk_keine_duldung` (dann Union + AfD). Union + AfD ist im Linke-Spiel nur noch erzwungen, wenn auch Mitte + Linke keine Mehrheit haben oder das Verhältnis Union–Linke unter −20 liegt. Neue Quality `lk_duldung`. „smart“ wählt keine Ablehnung.
- `post_event`: `LK_GAIN` +0,04 je Organisationsaktion bis 0,55 (vorher +0,07 bis 0,7; Organisieren brachte +4 Punkte). Kampagnenkarten (`kampagne_card = 1`: Medien, Kundgebung, Bündnis für Demokratie, Demokratiebewegung, „Der AfD entgegentreten“, „Volkspartei“, „Wieder Volkspartei im Osten?“) behalten 10 % dauerhaft, Wahlkampf vor Ort (`kampagne_card = 2`, Karte Wahlkampf mit Haustürgesprächen) 30 % (vorher alle 20 %; die Medienkarte brachte so noch +2 Punkte).

**Ergebnis** (je 120 Läufe, plausibles Spiel, ohne Schnellstart):

| Partei | Strategie | Umfrage | Regierung / AfD in Regierung am Ende |
|---|---|---|---|
| SPD | Basis | 14,0 % (Jan. 2029) | SPD regiert 73, Kanzler 20, AfD 22 |
| SPD | Forschungsbasiert | 16,3 % (Jan. 2029) | SPD regiert 84, Kanzler 40, AfD 15 |
| SPD | Sozialstaat und Arbeit liefern | 16,4 % (März 2029) | SPD regiert 92, Kanzler 46, AfD 11 |
| SPD | Nur Medienkarte | 13,9 % (März 2029) | Kanzler 18, AfD 25 |
| SPD | Schwarz-Rot treu ohne Profil | 13,7 % (Jan. 2029) | SPD regiert 76, AfD 31 |
| SPD | Zickzack, Bruch 2028 | 13,7 % (Jan. 2029) | SPD regiert 26, AfD 38 |
| Linke | Basis | 11,6 % (März 2029) | AfD 4 |
| Linke | Forschungsbasiert (organisieren, soziale Klimapolitik, Einigkeit, AfD als Gegner, kein Friedensflügel-Kurs) | 14,7 % | AfD 0 |
| Linke | Organisieren | 13,7 % | AfD 2 |
| Linke | Medien | 10,6 % | AfD 0 |
| Linke | Friedensflügel | 10,3 % | AfD 5 |

Kalibrierung Linke (`sim.js . 60 linke`): Bundestagswahl 2025 rund 11 % der Sitze (real 10,2), November 2026 12,0 % (real 10,2). Standardläufe: `sim.js . 120 spd smart` AfD in Regierung 21 von 120, `sim.js . 120` (Zufall, je zur Hälfte SPD/Linke) 28 von 120, `sim.js . 60 linke` 5 von 60.

## Nachtrag: Weimarer Krisenverlauf durch Prognosen ersetzt (Nov. 2026)

- Wachstum 2026 +1,3 % statt +0,8 % (Gemeinschaftsdiagnose Herbst 2026, Sachverständigenrat 11.11.2026). Ab Dezember 2026 Grundpfad nach den Herbstprognosen: 2027 +1,1 %, 2028 +0,4 %, danach 0,6 % (Potenzial 0,4 plus Investitionen, Spielannahme); ohne Sondervermögen −0,5.
- Feste Jahresschocks 2027–2030 (Events `1929`–`1932`, Vorlage Weltwirtschaftskrise) entfernt; Neujahrstexte beschreiben die tatsächliche Lage.
- Zollkrieg (`black_thursday`) nur noch in rund einem Drittel der Spiele (`zollkrieg_roll`, Spielannahme), Stärke nach IAB-Forschungsbericht 9/2025 (BIP −1,4 % nach einem Jahr): Wachstum −1,2, Arbeitslosigkeit +0,5. Neue Qualities `zollkrieg_roll`, `zollkrieg_2027` (auch Sektorschock).
- „Zurück zur Normalität“ (Vorlage NSDAP-Krise 1932) nur nach einer echten Krise und ohne −8 für die AfD in allen Gruppen.
- Test (`sim.js . 60 spd smart`, `. 40 linke`): Arbeitslosigkeit 2029 6,3 / 7,0 % (vorher über 10 %), Wachstum 0,5–0,9 %, AfD rund 27 %, AfD in Regierung 1 von 60 / 0 von 40, keine Fehler.
- **Offen**: Strategie-Abgleich (`tools/strategie_*.js`) mit dem neuen Wirtschaftspfad nicht wiederholt; Bewertung der übrigen Weimar-Mechaniken (Umsturz, Bürgerkrieg, Straßenkämpfe, Polizei/Bundeswehr-Loyalität, `nazis_in_crisis`, Investitionsstreik) steht aus.

## Nachtrag: Weimar-Mechaniken auf Gegenwart geprüft (Nov. 2026)

Leitfrage: Was entscheidet heute über Umsturz, Staatskrise und Investitionen? Nicht mehr das Kräfteverhältnis von Demokratiebewegung und rechter Straße, sondern Sicherheitsbehörden, Gerichte, Verfassungsorgane und Wahlen.

**Entfernt oder ersetzt**:
- `civil_war` (Staatskrise mit Bundeswehr-Loyalität, Generalstreik, ausländischer Intervention) gelöscht. Alle Zugänge umgeschrieben: AfD-Regierung (`afd_takes_power`) nur noch verfassungsmäßiger Widerstand (Bundestag, Karlsruhe, Länder, Straße), Schluss nach der Forschung zum Demokratieabbau (Ungarn seit 2010, Polen 2023 abgewählt); Linke-Kanzlerin (`linke_vote_of_no_confidence.thalmann`) ohne putschende Offiziere; Trabert als Bundespräsident ohne Staatskrise.
- `march_on_berlin` („Sturm auf Berlin“, Vorlage Kapp-Putsch/Marsch auf Berlin) ersetzt durch „Umsturzpläne aufgedeckt“ nach der Razzia gegen die Reichsbürger-Gruppe um Heinrich XIII. Prinz Reuß (7.12.2022, 25 Festnahmen, rund 3.000 Einsatzkräfte): Behörden handeln, die Partei reagiert politisch (Netzwerke verbieten, AfD-Verbotsverfahren prüfen, besonnen bleiben). Erfolg „Drei Pfeile“ jetzt beim Verbot der Netzwerke.
- `nazis_in_crisis` (AfD −10 bis −12 in allen Gruppen, Vorlage NSDAP-Krise 1932) und `economic_recovery` (inaktiv) gelöscht.
- `capital_strike` heißt „Unternehmen halten Investitionen zurück“: Wachstum −1,5 statt −4, Arbeitslosigkeit +0,8 statt +2,5, Verschiebungen zur AfD +1/+2 statt bis +15 (Baker/Bloom/Davis, Quarterly Journal of Economics 2016: Unsicherheit dämpft Investitionen messbar, aber nicht in Weimar-Größe).
- Kundgebung: Polizeischutz immer möglich und erfolgreich (Art. 8 GG), nicht mehr nur bei SPD-Regierung in „Preußen“ und abhängig von Polizeiloyalität.
- Erfolge „Staatskrise“ und „Sieg für die Demokratie“ aus den Listen entfernt (nicht mehr erreichbar).

**Bleibt (zeitgemäß formuliert)**: Demokratiebewegung (Aktionstrainings, friedliche Blockaden), „Angriffe auf der Straße“ (Ordnerdienste, Gegenproteste), Gegenkundgebung bei Störungen, `coup_progress` als Maß der Radikalisierung, Bundeswehr-/Polizeiwerte als Spielwerte ohne Putschfolgen, Duldungen und Minderheitsregierungen, Kürzungspaket bei Tolerierung.

**Ergebnis** (je 120 Läufe, Wirtschaft nach Prognosen): SPD Basis 15,5 % (Jan. 2029), forschungsbasiert 17,0 % (SPD-Kanzler 18), Sozialstaat liefern 17,6 % (März 2029), Medien 15,3 %; Schwarz-Rot treu ohne Profil 14,3 %, aber am häufigsten in Regierung (101 von 120). Linke Basis 11,0 %, forschungsbasiert 13,7 %, Friedensflügel 9,2 %. Arbeitslosigkeit 2029 rund 6–7 %, AfD rund 26–27 %, AfD in Regierung bei plausiblem Spiel 0–6 von 120, Zufall 10 von 120. Keine Laufzeitfehler, 1627 Verweise, 0 kaputt.

## Design: ein gemeinsames Layout (Nov. 2026)

Das umschaltbare Design „Zeitung“ ist entfallen; es gibt nur noch ein Design. Grundlage ist das klassische Design (Farben, Schrift, Hell/Dunkel, Inhalte der Reiter), aus dem Zeitungsentwurf übernommen sind die Kopfleiste und das feste Layout. Der Entwurf bleibt als Muster in `design/zeitung_muster.html`.
- **Kopfleiste** über die ganze Breite: Titel in Archivo (seit Dez. 2026 Montserrat für die ganze Oberfläche, `out/html/fonts/`, OFL; siehe „Magazin-Stil“ in `AGENTS.md`; Archivo weiter im wählbaren Design „Klassisch“), Links rechts.
- **Links** die Seitenleiste als feste Spalte (rund 40 %, mitlaufend, eigene Scrollleiste), Inhalte wie gehabt. Die Lagebeschreibung des Monats (z. B. „Die Ampel ist Geschichte …“) steht im Reiter Status, nicht mehr über der Hand.
- **Rechts** die Spielfläche vor dem Reichstag (`set-bg: img/reichstag_flagge.jpg`). In der Handansicht (`body.hand-view`, gesetzt von `decorateContent` in `game.js`, wenn `ul.hand` im Inhalt ist) gibt es kein Fenster: Stapel oben rechts (als Stapel gezeichnet), Hand und Berater zusammen als Kartenfächer unten (Winkel über `--o` je Karte, `--fan-step`, `--fan-r`), Hover hebt die Karte an.
- **Karten** sind abgerundete Spielkarten mit Bild oben und Titel in der Karte (`.card-title`, von `decorateContent` eingefügt).
- **Wartezeit der Berater*innen** (`advisor_action_timer > 0`): Ihre Karten verlassen den Fächer, sinken grau halb unter den unteren Rand (`li.resting`, `body.has-resting`), die spielbaren Karten rücken zur Seite (unter 1366 px Breite: darüber). Beim Überfahren taucht eine Karte ganz auf, anklickbar bleibt sie zum Nachlesen. Kabinett und Führungsumbildung bleiben im Fächer.
- **Feste Höhe**: Die Seite ist immer genau so hoch wie das Fenster (`100dvh`), die Kopfleiste steht fest. Gescrollt wird nur in der Seitenleiste (Reiter bleiben oben stehen) und in der Spielfläche (`#stage`); `ui.endOutput` in `game.js` scrollt deshalb `#stage` statt der Seite.
- **Tablet und Handy** (bis 1023 px): nur eine Ansicht auf einmal, unten der Umschalter Infos (Seitenleiste) / Handlungen (Spielfläche), `window.setMobileView`, `body.view-info`. Ab 700 px abwärts kleinere Karten und engerer Fächer.
- **Gespielte Karte** bleibt groß links neben dem Szenenfenster (`#played_card`), solange die Szene der Karte läuft (gleiche Szenen-ID vor dem Punkt); Ereignisse danach erscheinen ohne Karte.

## Nachtrag: Realitätscheck November 2026, Sofort-Punkte (Nov. 2026)

Grundlage: `REALITAETSCHECK_2026-11.md` (Recherche Stand 28.11.2026, Mitschnitte, Simulation). Die übrigen Vorschläge stehen dort und im Artefakt „Utopie im Realitätscheck“.

**Bundespräsidentenwahl** (`events/presidential_election_1932`, `events/bundesversammlung_linke_2027`): Termin 30. Januar 2027 (Ereignis im Januar, Ausweich Februar). Ilse Aigner (CSU) als gemeinsame Kandidatin von Union, SPD und Grünen (real seit 9.11.2026), AfD: Thomas Berthold (real seit 14.11.2026), Linke: Trabert (Fiktion, real noch niemand nominiert), Schwesig nur als SPD-Gegenkandidatur (kostet 2 Ressourcen, Verhältnis zu Union und Grünen, im Bündnis `coalition_dissent`). Stimmen nicht mehr aus Umfragen, sondern Bundesversammlung mit 1260 Sitzen: Bundestagsteil aus den Sitzanteilen im Spiel, Länderteil fest nach der realen Zusammensetzung (Union 223, SPD 134, Grüne 109, AfD 107, Linke 14, FW 18, FDP 13, BSW 7, Sonstige 5; im Linke-Spiel SPD/Linke getauscht). Mehrheit 631, Anzeige in Stimmen. Die Grünen wechseln nur mit gutem Verhältnis und Zugeständnis zu Schwesig; die Union nie. Linke-Fassung: Trabert, Aigner wählen oder freigeben. Erfolg „Ilse Aigner im Schloss Bellevue“, AfD-Präsident über `afd_president` (alte Spielstände mit „Chrupalla“ werden in `post_event` umgesetzt). Neue Porträts Aigner, Schweitzer, Berthold (CC BY-SA, Nachweise in beiden Listen).

**Rücktritt von Bärbel Bas** (`events/bas_ruecktritt`, Oktober 2026, beide Parteien): öffentliche Gründe ohne Einzelheiten (Regel 3), Schweitzer wird Arbeitsminister, Bas verlässt den Beraterkreis und ist nicht mehr wählbar, Hinweis auf den Parteitag in Bremen (16./17.01.2027, als eigenes Ereignis noch offen). SPD-Standard im Arbeitsressort ab dann Schweitzer (`post_event`). Linke-Spiel: Die KI-SPD bekam 2025 die Namen des Kabinetts Scholz (Heil im Arbeitsministerium); `bundestagswahl.lk_opposition` setzt jetzt die realen Namen (Schwarz-Rot = Kabinett Merz). Beratertexte Bas und Miersch hängen vom Zustand ab (Ministerin, Koalition, Tolerierung, Opposition).

**Koalitionsbildung**: Die Union sagt Schwarz-Rot nur noch ab, wenn sie eine Mehrheit ohne SPD und AfD hat oder die Brandmauer gefallen ist (`union_alt`); sonst verteuert ein schlechtes Verhältnis die Koalition (−5 Verhandlungsmasse, `coalition_dissent` +1). Vorher lehnte sie in 16 von 58 plausiblen Läufen ab, jetzt in 0 von 57. Eine tolerierte Unions-Minderheitsregierung wird befristet: `events/minderheitsregierung` (7 Monate nach der Wahl, einmal je Wahlperiode): Koalition (Schwarz-Rot oder Kenia mit realen SPD-Ressorts), Tolerierungsvertrag für 12 Monate oder Neuwahl (wer sie erzwingt, verliert etwas); `events/minderheitsregierung_ende` nach Ablauf: Koalition oder Neuwahl. `sim.js` „smart“ erzwingt keine Neuwahl.

**Text und Anzeige**: 90 ungeschützte Gender-Sternchen (Kursivsatz) in Szenentexten als `\*`; bedingte Textteile direkt nach einem Wort mit Leerzeichen (vorher „Parteivorsitzenderund Vizekanzler“); Leerzeichen vor `?]` vor Satzzeichen entfernt, dazu in `game.js` (`decorateContent`) ein Glätter für „ .“, „ ,“ usw.; Anrede `[+ chancellor_title +]` (Bundeskanzler/Bundeskanzlerin, berechnet in `post_event` und `lk_opposition`) statt „Bundeskanzler\*in Merz“; Koalitionsanteile mit Komma und einer Nachkommastelle (`*_coalition_disp`, auch Wahlsimulation); „Debug: Schnellstart“ nur noch mit `?debug` in der Adresse.

**Neue Qualities** (alle in `root.start`): `afd_president`, `gruene_support_schwesig`, `linke_support_schwesig`, `spd_support_thalmann`, `schwesig_campaign`, `hitler_support_hindenburg`, `election_round`, `bv_mode`, `bv_round`, Stimmen `*_votes` der Kandidaturen, `bas_ruecktritt_seen`, `union_alt`, `minderheit_seen`, `minderheit_frist`, `chancellor_title`, `debug_menu` (Startmenü).

**Test**: Build, `check_links` (1609/0), `check_image_credits` (127/0), `check_party_texts` (unverändert eine bekannte Stelle in `status.scene.dry:22`), `sim.js` ohne Laufzeitfehler und Endlosschleifen. 80 plausible SPD-Läufe vorher/nachher: AfD in Regierung am Ende 14/8, Unions-Minderheitsregierung am Ende 10/0, Kenia 52/69; Bundespräsidentin Aigner in allen Läufen. Reiner Zufall (ohne Filter) erzwingt öfter Neuwahlen und landet häufiger bei AfD-Regierungen (Ketten von 4 bis 11 Wahlen); das betrifft kein plausibles Spiel. Browser: Regierungs-Reiter mit Aigner und Schweitzer, Startmenü ohne Debug-Eintrag, keine Konsolenfehler. Im Browser-Pane wurde dabei der localStorage von `localhost:8765` geleert (Testspielstände).

**Offen**: Parteitag Bremen, Ministerpräsidentenwahl Sachsen-Anhalt, Iran-Krieg/Tankrabatt, reale Wirtschaftswerte 2026, Rentenkommission 2026 und die übrigen Punkte aus `REALITAETSCHECK_2026-11.md`.

## Nachtrag: Realitätscheck, alle übrigen Vorschläge umgesetzt (Nov. 2026)

Vier Etappen (Commits a66dad2, dae08aa, e45e84e, cb1c023 und dieser Nachtrag); Einzelheiten in den Commit-Nachrichten und
Code-Kommentaren, Befunde in `REALITAETSCHECK_2026-11.md`.

**Etappe 1, Fakten und Wortlaut**: Restgesetze Dezember 2024 mit niedrigeren Schwellen (real: Kindergeld/kalte Progression und
BVerfG-Schutz 19.12., Deutschlandticket 20.12.2024 mit der Union); Weimar-Wortlaut ersetzt (Bauaffäre, Zollkrieg, Rüstungspaket),
Zollkrieg senkt die Inflation nur noch um 0,3; Kühnert-Comeback als Fiktion markiert; Grote, Fiedler, Wiese gehören zum Seeheimer
Kreis (der Dänische Kurs hat keine realen Berater mehr); Landtagswahltexte 2026 mit realen Zahlen und „Wirklich“-Hinweisen;
Expertenrat 2026 mit dem realen Prüfbericht; Europawahl ohne Sperrklausel (noch); BSW-Spitze und -Name zeitabhängig; Kartenbild
Parteiangelegenheiten = Willy-Brandt-Haus; VG-Köln-Beschluss zur AfD-Einstufung (26.02.2026) in „Der AfD entgegentreten“.
Neue Werkzeuge: `tools/check_text_style.py` (in AGENTS.md), `tools/playlog.js` (Textmitschnitt eines ganzen Spiels).

**Etappe 2, reale Ereignisse**: `golfkrieg_2026` (März), `tankrabatt_2026` (Mai), `tankrabatt_herbst_2026` (September),
`rentenkommission` (Juli 2026, realer Bericht, Umsetzungsgesetz; `rente_reform`), `sachsen_anhalt_mp_2026` (Dezember; `sa_mp`),
`spd_parteitag_2027` (Bremen, Januar; `spd_vorsitz_2027`), `berlin_r2g_2027` (SPD-Spiel), `saarland_2027` (18.04.2027),
`niedersachsen_2027` (Oktober), `bayern_hessen_2028` (Oktober; `csu_stark`), `haushaltswoche` (November 2027/2028;
`invest_bonus` im Wachstumstrend). Energiepreisindex mit Kraftstoffanteil 15 % (`oil_shock`, `tankrabatt`).

**Etappe 3, Modelle**: `REAL_ECON_M` in `post_event` (Arbeitslosenquote BA, Inflation Destatis, Wachstum als Jahresrate) bis
November 2026 wie `GRAVITY`; Start-Arbeitslosenquote 5,8 % (November 2024). Wirkungen von Karten und Ereignissen auf
Arbeitslosigkeit, Inflation und Wachstum laufen als Impulse (`impuls_alq`, `impuls_infl`, `impuls_bip`, 8 % je Monat);
Inflationswirkung von Politikkarten ×0,3. Umfragetrend ab Dezember 2026: Lageranker 0,004 statt 0,008, Zufall mit Gedächtnis
(`poll_mom`), Stimmungsumschwünge (`poll_shock`, 6 % je Monat, ±2–3,5 Punkte, mit Anlass im Umfrage-Reiter).

**Etappe 4, Spielverlauf**: `1934` (Halbzeit 2030) und `1934_end` (Bilanz) aus dem Zustand; `center_party_conference` ist jetzt
die K-Frage der Union (Merz, Wüst, Söder, Linnemann; `union_kandidat`, `union_leader`); `spd_kandidatur_2029` (Siegpfad mit
`spd_rueckenwind`), `lk_r2g_projekt`; acht Ziele bis 2030 im Status-Reiter (`ziel_1`–`ziel_8`, im Nov. 2026 wieder entfernt: keine Checkliste); Haushaltslücke und Industriekrise
mit Oppositionsfassung; `parteilinke_warnung` vor `left_split` (frühestens drei Monate später); `harzburg_front`: Verhältnis zur
SPD unter 15 statt 25. Porträts Wüst, Söder.

**Test** (je 40–60 Läufe): keine Laufzeitfehler, keine Endlosschleifen, alle neuen Ereignisse erreicht. Wirtschaft November 2026
im Mittel ALQ 6,1–6,2 % (real 6,2), Wachstum 1,3–1,4 (Prognose 1,3), Inflation 2026 im Mitschnitt 2,1/1,9/2,8/3,0/…/3,4/2,9
(real 2,1/1,9/2,7/2,9/…/3,3/2,8). Umfragen 2027/28: Spannweite der KI-Parteien 1–2,8 Punkte statt 0,6–1. Plausibles SPD-Spiel
(60 Läufe): SPD-Kanzlerschaft am Ende 10 (vorher 3 von 40), AfD in Regierung 4, Brandmauer gefallen 27 (wie vor dem Check).
Linke-Spiel: Kanzler meist aus der Union (Linnemann/Söder/Merz/Wüst je nach Lage), AfD in Regierung 0. Build, `check_links`
1686/0, `check_image_credits` 129/0, `check_text_style` 0, `check_party_texts` unverändert eine bekannte Stelle.

**Offen**: Die Linke regiert im Bund weiterhin praktisch nie; ob `lk_r2g_projekt` reicht, zeigt erst gezieltes Spiel.

### Nachtrag November 2026: Klima, Standort und Weltlage als Akzente („Weltlage im Ortsverein“)

Grundsatz: Klima, Wirtschaftsstandort und Geopolitik kommen nicht als neue Spielfelder hinzu, sondern als Ursachen von
Konflikten, die das Spiel schon kennt. Jede Entscheidung fällt im Inland und wirkt nur über vorhandene Größen (Wählergruppen,
Strömungen, Koalition, Haushalt, Verbände, Vertrauen, AfD). Keine neuen Karten, keine neuen Hauptwerte. Vorschlagsliste mit
20 Punkten (K1–K7, S1–S7, G1–G6) im Artefakt „Weltlage im Ortsverein“; umgesetzt sind Paket 1 und die günstigen Teile von Paket 2:

- **K1 Energiekosten je Wählergruppe**: im Dezember 2026 wieder entfernt (Modell `energie_last` und Anzeige „Wer trägt die Energiekosten?“). Geblieben ist, dass der CO2-Preis auch auf Kraftstoffe wirkt (0,16 Indexpunkte je Euro über 55).
- **K2** `co2_preis_2028` (ab März 2028): Folge der ETS-2-Entscheidung (`co2_weg`), Härtefallfonds oder Kurs halten.
- **K4** `transformationspakt` (ab 2027 nach großen Klimabeschlüssen): Bündnis mit Gewerkschaften, Klimabewegung oder beiden
  (`gl_dgb_klima`).
- **K5** `landtagswahlen_osten_2029`: Strukturhilfen für die Lausitz (`klima_kohle_ost_choice`) verschieben die Schwelle, ab der
  die SPD Brandenburg verliert.
- **S1** `post_event`: Schrumpft die Industrie um mehr als 2 %, wandern Arbeitnehmer\*innen zur AfD (und von der regierenden
  Spielerpartei weg); bewusst nur verteilend, die Arbeitslosigkeit folgt weiter dem Gesamtwachstum (sonst doppelt gezählt).
- **S3** `konditionalitaet`/`kond_time` (Industriestrompreis mit Standortgarantien, Beteiligung in der Industriekrise,
  Gewerkschaftsbündnis) und `verlagerung_trotz_hilfe` (frühestens zehn Monate später): zurückfordern, Kulanz oder Standortgesetz.
- **S4** `betriebsratswahlen_2030` (März 2030, § 13 BetrVG): Ergebnis aus Kampagne, DGB, Industriekonjunktur und AfD bei
  Arbeitnehmer\*innen (`br_wahl_result`).
- **G1** `wehrdienst_choice`, `musterung_2027` (ab 1.7.2027, real), `bedarfswehrpflicht_2028` (wenn die Freiwilligen nicht
  reichen; Fraktionsdisziplin, Gewissensentscheidung oder Nein).
- **G2** `haushaltswoche`: Verteidigungsetat nach dem Schwerpunkt (NATO-Pfad, strecken, zulasten des Sozialetats;
  `verteidigung_pfad`); Linke in der Opposition: „Kitas statt Kampfjets“.
- **G3** `ukraine_nachkrieg` (vier Monate nach dem Waffenstillstand, `ukraine_ceasefire_time`): Bleiberecht oder Rückkehr,
  im SPD-Spiel dazu die Gasfrage.
- **G4** `us_wahl_2028`: statt „Weiter“ das Wahlkampfthema (`us_antwort`).
- **G5** `hybride_angriffe` (bis drei Monate vor der Bundestagswahl, ab 2028).

Außerdem: Zeitangaben vor der Bundestagswahl (K-Frage der Union, SPD-Kandidatur, Rot-Grün-Rot-Projekt, Bayern/Hessen) folgen
`next_election_time`; regulär wird im Februar 2029 gewählt (Art. 39 GG).

**Test**: Build, `check_links` 1738/0, `check_text_style` 0, `check_party_texts` unverändert eine bekannte Stelle; 200 Läufe
(SPD plausibel, SPD zufällig, Linke, gemischt) ohne Laufzeitfehler und Endlosschleifen, alle neuen Ereignisse erreicht (im
Linke-Spiel die Regierungsereignisse selten). Wirtschaft im Rahmen der Streuung des alten Stands (Wachstum 2029 in Stichproben
zu je 40 Läufen 0,36–0,76 % alt, 0,37 % neu). Plausibles SPD-Spiel (60 Läufe): SPD-Kanzlerschaft 10, AfD in Regierung 3,
Brandmauer gefallen 33 (alt 80 Läufe: 7, 11, 43).

**Paket 3** (umgesetzt im zweiten Schritt):

- **K3** `waermeplan_2028` (ab Mai 2028, Frist 30.06.2028 nach Wärmeplanungsgesetz): Preisaufsicht für Fernwärme, Gasnetze
  länger oder Bundesprogramm für Wärmenetze (`waermeplan`); Preisaufsicht und Programm senken `energie_last` (K1).
- **K5, zweiter Teil** `revier_2030` (ab März 2030; Vereinbarung Bund, NRW, RWE 2022, Reserve bis 2033): Revierprogramm mit dem
  Land, Reserve oder Ausstieg ohne Reserve (`revier_choice`).
- **K6** `klima_expertenrat`: ab 2027 Warnung vor Zukäufen nach der EU-Lastenteilung, ab 2029 bei einer Lücke über 30 Mt je
  Bericht -1 Haushaltsspielraum; Hinweis im Status-Reiter.
- **K7** `klima_extremwetter`: Das Anpassungsprogramm setzt `extremwetter_vorsorge`; danach greift die Versicherung (neue
  Option ohne Haushaltskosten), ohne Vorsorge kostet jedes weitere Extremwetter Vertrauen.
- **S2** fünf Standortregionen: im Dezember 2026 wieder entfernt (Modell, Anzeige im Wirtschafts-Reiter und Wirkung auf die Landtagswahlen).
- **S5** `fachkraefte_2027` (ab April 2027): Fachkräftepaket, Westbalkanregelung mit Tarifbindung oder Dänischer Kurs;
  wirkt auf die Bedeutung des Themas Migration (`mig_dev`) und damit auf die AfD.
- **S6** `planungsbeschleunigung_2027` (ab Juni 2027, wenn das Sondervermögen beschlossen ist): Klagerechte einschränken,
  Personal oder Vorrang für Schiene und Netze (`invest_bonus`).
- **S7** `china_2028` (ab Februar 2028): Schutz, Offenheit oder Ansiedlung mit Bedingungen (`china_choice`, wirkt auf die
  Regionen Niedersachsen und Südwesten), im SPD-Spiel dazu die Frist für Huawei im Zugangsnetz.
- **G6** `eu_kredite_2028` (ab September 2028): gemeinsamer EU-Fonds aus Anleihen ja, nur für Verteidigung und Netze, oder
  nein (`eu_kredite`); wirkt auf Haushalt, Union und die Europawahl 2029.

**Test Paket 3**: Build, `check_links` 1775/0, `check_text_style` 0, `check_party_texts` unverändert; 140 Läufe ohne
Laufzeitfehler und Endlosschleifen, alle neuen Ereignisse erreicht. Wirtschaft im Rahmen (Wachstum 2029 0,38–0,44 %,
Arbeitslosenquote 6,8–7,1 %; alter Stand 0,36–0,76 % und 6,3–7,1 % je nach Stichprobe). Damit sind alle 20 Vorschläge umgesetzt.

### Nachtrag 30. November 2026: Eventkarten, Kartenarten, Sonderstapel statt Lagebild

- **Lagebild entfernt** (Briefing über der Hand, gezieltes Ziehen, Marke „Lage“; `lage_data.scene.dry` gelöscht).
- **Eventkarten**: 131 Ereignisse (`tags: eventkarte`) kommen nicht mehr zwischen den Monaten, sondern liegen im Monat
  ihres Datums als Karte auf der Hand. Spielen kostet keinen Monat; wer stattdessen eine Aktion spielt, bekommt offene
  Eventkarten vor dem Monatswechsel (`post_event.cards_choice`). Unterbrechend bleiben nur Bundestagswahl, Prolog,
  AfD-Machtübernahme und Spielende. Die kleinen Termine des Lagebilds (Bürgerschafts-, Landtags-, Europawahl usw.) sind
  ohnehin Ereignisse und damit jetzt Eventkarten. „Kampfjets“ (`panzerkreuzer*`) liegt nicht mehr zusätzlich im Regierungsstapel.
- **Kartenarten** mit eigenem Rahmen und Marke: Event (Ocker), Partei (Karmin), Regierung (Blau), Berater (Grün), Sonderstapel (Violett).
- **Sonderstapel Bundestagswahlkampf** (`main.wahlkampf`): sechs Monate vor der Wahl oder nach der Auflösung des Bundestags;
  Karten mit Tag `wahlkampf` (Wahlkampf, Kundgebung, Medien, Parteifinanzen, Der AfD entgegentreten, Bündnis für Demokratie, Demokratiebewegung).
- **Status „Aktuell“**: die eine wichtigste Sache des Monats; im Wahlkampf und vor Landtagswahlen mit der Umfrage und der
  Veränderung zu vor drei Monaten.
