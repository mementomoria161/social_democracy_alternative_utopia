// Glossar-Einträge (Dez. 2026), übernommen aus der früheren Bibliothek (library.scene.dry, gelöscht Dez. 2026): politisches System, Parteien, Wählergruppen,
// Strömungen, Interessengruppen und Protestbewegungen, Sicherheitsbehörden. Texte wörtlich wie dort. Format und Regeln: glossar.js.
// Spielt man die Linke, stehen deren Werte in den Slots der SPD und umgekehrt (PORT_2026.md, „Spielbare Parteien“): Verhältnis zur
// SPD ist dann Q.linke_relation, die Strömungswerte left_/center_/… gehören immer zur Spielerpartei.
(function() {
  var G = window.GLOSSAR;
  var qd = function(v, d) { return window.dendryUI.dendryEngine._getQDisplay(v || 0, d); };
  var p = function() { return [].slice.call(arguments).filter(Boolean).map(function(t) { return '<p>' + t + '</p>'; }).join(''); };
  var facts = function() { return '<p class="gl-facts">' + [].slice.call(arguments).filter(Boolean).join('<br>') + '</p>'; };
  var rel = function(q) { return function(Q) { return 'Aktuelles Verhältnis: ' + qd(Q[q], 'relationships'); }; };
  var spd = function(Q) { return Q.player != 'linke'; };
  var linke = function(Q) { return Q.player == 'linke'; };

  // ---- Politisches System: Sätze wörtlich aus dem früheren Abschnitt „Das politische System“ ----
  G.add({id: 'bundestag', title: 'Bundestag', terms: ['Bundestag(?:es|s)?'], text: p(
      'Die Bundesrepublik Deutschland ist eine parlamentarische Demokratie mit einem starken Bundestag und einem vor allem repräsentativen Staatsoberhaupt. Die Väter und Mütter des Grundgesetzes haben 1949 bewusst aus dem Scheitern der Weimarer Republik gelernt.',
      'Der Bundestag wird nach personalisierter Verhältniswahl gewählt. Parteien erhalten Sitze im Verhältnis zu ihren Zweitstimmen, sofern sie die Fünf-Prozent-Hürde überspringen. Der Bundestag wählt den Bundeskanzler oder die Bundeskanzlerin, die die Richtlinien der Politik bestimmt. Abwählen kann er die Regierung nur durch ein konstruktives Misstrauensvotum, also indem er zugleich einen Nachfolger wählt. Verliert die Regierung eine Vertrauensfrage, kann der Bundespräsident den Bundestag auflösen.')});
  G.add({id: 'huerde', title: 'Fünf-Prozent-Hürde', terms: ['Fünf-Prozent-Hürde', '5-Prozent-Hürde', '5-%-Hürde', 'Sperrklausel'], text: p(
      'Der Bundestag wird nach personalisierter Verhältniswahl gewählt. Parteien erhalten Sitze im Verhältnis zu ihren Zweitstimmen, sofern sie die Fünf-Prozent-Hürde überspringen.')});
  G.add({id: 'kanzler', title: 'Bundeskanzler*in', terms: ['Bundeskanzler(?:in|s|\\*in)?', 'Kanzler(?:in|s|\\*in)?', 'Kanzleramt(?:es|s)?'], text: p(
      'Der Bundestag wählt den Bundeskanzler oder die Bundeskanzlerin, die die Richtlinien der Politik bestimmt. Abwählen kann er die Regierung nur durch ein konstruktives Misstrauensvotum, also indem er zugleich einen Nachfolger wählt. Verliert die Regierung eine Vertrauensfrage, kann der Bundespräsident den Bundestag auflösen.')});
  G.add({id: 'misstrauen', title: 'Konstruktives Misstrauensvotum', terms: ['[Kk]onstruktive[ns]? Misstrauensvotum(?:s)?', 'Misstrauensvotum(?:s)?'], text: p(
      'Abwählen kann der Bundestag die Regierung nur durch ein konstruktives Misstrauensvotum, also indem er zugleich einen Nachfolger wählt.')});
  G.add({id: 'vertrauensfrage', title: 'Vertrauensfrage', terms: ['Vertrauensfrage'], text: p(
      'Verliert die Regierung eine Vertrauensfrage, kann der Bundespräsident den Bundestag auflösen.')});
  G.add({id: 'praesident', title: 'Bundespräsident*in', terms: ['Bundespräsident(?:in|en|\\*in)?', 'Bundesversammlung', 'Staatsoberhaupt(?:es|s)?'], text: p(
      'Das Staatsoberhaupt wird von der Bundesversammlung gewählt, die aus den Bundestagsabgeordneten und ebenso vielen Delegierten der Länder besteht. In den ersten beiden Wahlgängen ist die absolute Mehrheit nötig, im dritten genügt die einfache. Die Amtszeit beträgt fünf Jahre, eine Wiederwahl ist einmal möglich. Notverordnungen wie in Weimar gibt es nicht.')});
  G.add({id: 'bundesrat', title: 'Bundesrat', terms: ['Bundesrat(?:es|s)?'], text: p(
      'Deutschland besteht aus 16 Ländern, die für Polizei, Schulen und vieles mehr zuständig sind und über den Bundesrat an der Gesetzgebung mitwirken.')});
  G.add({id: 'bverfg', title: 'Bundesverfassungsgericht', terms: ['Bundesverfassungsgericht(?:es|s)?', 'Verfassungsgericht(?:es|s)?'], text: p(
      'Das Bundesverfassungsgericht wacht über das Grundgesetz und kann verfassungswidrige Parteien verbieten.')});

  // ---- Parteien ----
  G.add({id: 'spd', title: 'SPD – Sozialdemokratische Partei Deutschlands', terms: ['SPD', 'Sozialdemokratische[n]? Partei Deutschlands', 'Sozialdemokrat(?:en|\\*innen)'],
      text: function(Q) {
          return spd(Q) ? p('Das sind wir: die älteste Partei Deutschlands, Partei der Arbeit, der sozialen Gerechtigkeit und der Demokratie. In Umfragen liegen wir weit unter dem Wahlergebnis von 2021, und wir kämpfen darum, wieder Volkspartei zu werden.') +
                          facts('Gesamter Unmut: ' + qd(Q.dissent_percent, 'dissent'))
              : p('Die älteste Partei Deutschlands. Bis zur Neuwahl führt Olaf Scholz eine rot-grüne Minderheitsregierung. Für ein Bündnis links der Union bräuchten wir sie, doch nach Hartz IV und Aufrüstung ist das Misstrauen auf beiden Seiten groß.') +
                facts(rel('linke_relation')(Q));
      }});
  G.add({id: 'linke', title: 'Die Linke', terms: ['Die Linke', 'Linke', 'Linken', 'Linkspartei'],
      text: function(Q) {
          return linke(Q) ? p('Das sind wir: die Partei, die aus PDS und WASG hervorgegangen ist und für Umverteilung, bezahlbare Mieten, Frieden und eine solidarische Gesellschaft kämpft. Nach der Abspaltung des BSW lag sie im Herbst 2024 bei drei Prozent; mit Ines Schwerdtner und Jan van Aken an der Spitze, Heidi Reichinnek als Spitzenkandidatin und einem Wahlkampf an den Haustüren will sie zurück in den Bundestag.',
                              'Nach der Abspaltung des BSW im Januar 2024 hat sich die Linke neu sortiert. Die alten Lager um Sahra Wagenknecht gibt es nicht mehr; heute prägen fünf Strömungen die Partei. Die Namen im Spiel fassen mehrere reale Zusammenschlüsse zusammen.') +
                            facts('Gesamter Unmut: ' + qd(Q.dissent_percent, 'dissent'))
              : p('Demokratisch-sozialistisch. Nach der Abspaltung des BSW in einer tiefen Krise; mit Ines Schwerdtner und Jan van Aken an der Spitze und Heidi Reichinnek als Spitzenkandidatin will sie zurück in den Bundestag. Möglicher Partner für Rot-Grün-Rot.') +
                facts(rel('linke_relation')(Q));
      }});
  G.add({id: 'union', title: 'CDU/CSU – Union', terms: ['CDU/CSU', 'CDU', 'CSU', '(?<!Europäischen? )Union', 'Unionsparteien'],
      text: function(Q) {
          return p('Christdemokratisch und konservativ, in den Umfragen seit Langem klar stärkste Kraft. Friedrich Merz führt die CDU und ist Kanzlerkandidat, Markus Söder führt die CSU. Die Union hat jede Zusammenarbeit mit der AfD ausgeschlossen, die sogenannte Brandmauer.' +
                   (Q.brandmauer ? '' : ' Inzwischen ist sie gefallen.')) + facts(rel('union_relation')(Q));
      }});
  G.add({id: 'gruene', title: 'Bündnis 90/Die Grünen', terms: ['Bündnis 90/Die Grünen', 'Die Grünen', 'Grünen', 'Grüne'],
      text: function(Q) {
          return p('Ökologisch und linksliberal, stark in der akademischen Mittelschicht und in den Städten. Bis zur Neuwahl ' + (spd(Q) ? 'mit uns' : 'mit der SPD') +
                   ' in einer Minderheitsregierung; Robert Habeck ist ihr Kanzlerkandidat.') + facts(rel('gruene_relation')(Q));
      }});
  G.add({id: 'fdp', title: 'FDP – Freie Demokratische Partei', terms: ['FDP', 'Freie[n]? Demokratische[n]? Partei', 'Liberalen'],
      text: function(Q) {
          return p('Wirtschaftsliberal. Nach dem Bruch der Ampel unter Christian Lindner in der Opposition; in den Umfragen bangt sie um den Wiedereinzug in den Bundestag.') + facts(rel('fdp_relation')(Q));
      }});
  // BSW: Parteitag Magdeburg Dez. 2025 (De Masi 93,3 %, Mohamed Ali 82,6 %), Umbenennung zum 1.10.2026 (ZDF, ORF).
  G.add({id: 'bsw', title: 'BSW – Bündnis Sahra Wagenknecht', terms: ['BSW', 'Bündnis Sahra Wagenknecht'],
      text: function(Q) {
          var ym = (Q.year || 0) * 12 + (Q.month || 0);
          return p('Linkskonservativ und populistisch: sozialpolitisch links, gesellschaftspolitisch konservativ, gegen Waffenlieferungen an die Ukraine. 2024 als Abspaltung der Linken gegründet und auf Anhieb in drei Landtage eingezogen.',
                   ym >= 2025 * 12 + 12 ? 'Seit Dezember 2025 führen Fabio De Masi und Amira Mohamed Ali die Partei, Sahra Wagenknecht leitet die Grundwertekommission.' : '',
                   ym >= 2026 * 12 + 10 ? 'Seit Oktober 2026 heißt sie „Bündnis Soziale Gerechtigkeit und Wirtschaftliche Vernunft“, das Kürzel bleibt.' : '') +
                 facts(rel('bsw_relation')(Q));
      }});
  G.add({id: 'afd', title: 'AfD – Alternative für Deutschland', terms: ['AfD', 'Alternative für Deutschland'],
      text: function(Q) {
          return p('Rechtspopulistisch bis rechtsextrem; der Verfassungsschutz stuft sie als gesichert rechtsextremistisch ein (die Einstufung ist gerichtlich umstritten). In Umfragen zweitstärkste Kraft, im Osten vielerorts die stärkste.') + facts(rel('afd_relation')(Q));
      }});
  G.add({id: 'sapd', title: 'Soziale Linke', terms: ['Soziale[n]? Linke[n]?'], when: function(Q) { return Q.sapd_formed; },
      text: p('Eine Abspaltung der SPD-Linken, die sich zwischen SPD und Linker positioniert.')});
  G.add({id: 'srpd', title: 'Neue Mitte', terms: ['Neue[n]? Mitte'], when: function(Q) { return Q.srpd_formed; },
      text: p('Eine Abspaltung des Seeheimer Kreises, sozialliberal und pragmatisch.')});
  G.add({id: 'sonstige', title: 'Sonstige Parteien', terms: ['Sonstige[n]? Parteien', 'Freie[n]? Wähler', 'SSW'], text: p(
      'Freie Wähler, der SSW als Partei der dänischen Minderheit (von der Fünf-Prozent-Hürde befreit) und zahlreiche Kleinparteien.')});

  // ---- Wählergruppen (Q.<gruppe>_<partei>, gewichtet mit Q.<gruppe>) ----
  G.add({id: 'v_workers', title: 'Arbeitnehmer*innen', terms: ['Arbeitnehmer\\*innen'], text: p(
      'Beschäftigte in Industrie, Handwerk, Handel, Pflege und Logistik. Früher die Stammwählerschaft der SPD, heute stark umkämpft; viele wählen inzwischen AfD.')});
  G.add({id: 'v_old_middle', title: 'Selbstständige & Mittelstand', terms: ['Selbstständige & Mittelstand', 'Selbstständige[n]?', 'Mittelstand(?:es|s)?'], text: p(
      'Handwerksmeister, Ladenbesitzer, kleine Unternehmer. Sie neigen zu Union und FDP, in Krisenzeiten zunehmend zur AfD.')});
  G.add({id: 'v_new_middle', title: 'Akademische Mittelschicht', terms: ['[Aa]kademische[n]? Mittelschicht'], text: p(
      'Angestellte mit Hochschulabschluss, Beamte, Lehrkräfte. Hochburg der Grünen, aber auch wichtig für SPD und Linke.')});
  G.add({id: 'v_rural', title: 'Ländlicher Raum', terms: ['[Ll]ändliche[nr]? Raum(?:es|s)?'], text: p(
      'Landwirtschaft und Menschen in Dörfern und Kleinstädten, oft weit weg von Bahn, Arzt und Schule. Die Union ist hier stark, im Osten die AfD.')});
  G.add({id: 'v_unemployed', title: 'Arbeitslose & Grundsicherung', terms: ['Arbeitslose & Grundsicherung'], text: p(
      'Menschen ohne Arbeit oder mit sehr kleinen Einkommen. Sie gehen seltener wählen; wenn, dann oft Linke, AfD oder SPD.')});
  G.add({id: 'v_rentner', title: 'Rentner*innen', terms: ['Rentner\\*innen'], text: p(
      'Die größte und wahlfreudigste Gruppe. Union und SPD sind hier traditionell stark.')});

  // ---- Strömungen der Spielerpartei: Texte aus GRP.FAC_DESC (groups_data.scene.dry), wie im Reiter „Politik“ ----
  var faction = function(id, slot, title, terms, when) {
      G.add({id: id, title: title, terms: terms, when: when, text: function(Q) {
          var P = linke(Q) ? 'linke' : 'spd', t = window.dendryUI.game.GRP.FAC_DESC[P][slot];
          if (slot == 'reformist' && P == 'spd' && Q.spd_prussia) t += ' In den SPD-geführten Ländern haben sie großen Einfluss.';
          return p(t) + facts('Stärke: ' + qd(Q[slot + '_strength'], 'strength'), 'Unmut: ' + qd(Q[slot + '_dissent'], 'dissent'));
      }});
  };
  faction('f_spd_left', 'left', 'SPD-Linke', ['SPD-Linke[n]?', 'Parlamentarische[n]? Linke[n]?', 'Jusos', 'Forum DL21'], spd);
  faction('f_spd_center', 'center', 'Parteimitte', ['Parteimitte', 'Netzwerk Berlin'], spd);
  faction('f_spd_labor', 'labor', 'Gewerkschaftsflügel', ['Gewerkschaftsflügel(?:s)?'], spd);
  faction('f_spd_reformist', 'reformist', 'Seeheimer Kreis', ['Seeheimer Kreis(?:es)?', 'Seeheimer[n]?'], spd);
  faction('f_spd_neorev', 'neorevisionist', 'Dänischer Kurs', ['Dänische[nrs]? Kurs(?:es)?'], spd);
  faction('f_linke_left', 'left', 'Sozialistische Linke', ['Sozialistische[n]? Linke[n]?', 'Antikapitalistische[n]? Linke[n]?', 'Marx21'], linke);
  faction('f_linke_center', 'center', 'Bewegungslinke', ['Bewegungslinke[n]?'], linke);
  faction('f_linke_labor', 'labor', 'Gewerkschaftsflügel', ['Gewerkschaftsflügel(?:s)?'], linke);
  faction('f_linke_reformist', 'reformist', 'Reformer*innen', ['Reformer\\*innen', 'Forum Demokratischer Sozialismus', 'Regierungslinke[n]?'], linke);
  faction('f_linke_neorev', 'neorevisionist', 'Friedensflügel', ['Friedensflügel(?:s)?'], linke);
  G.add({id: 'nahost', title: 'Streit um Nahost', terms: ['Nahost(?:konflikt|streit)?', 'Jerusalemer Erklärung'], when: linke, text: function(Q) {
      return p('Quer zu allen Strömungen verläuft der Streit um Nahost: Wo endet Kritik an der israelischen Regierung, wo beginnt Antisemitismus?',
               Q.linke_parteitag_2025_seen ? 'Seit dem Parteitag in Chemnitz gilt die Jerusalemer Erklärung als Arbeitsdefinition.' : '',
               Q.palestine_debate >= 3 ? 'Der Konflikt ist derzeit heftig und kostet die Partei Kraft.' : Q.palestine_debate >= 1 ? 'Der Konflikt schwelt.' : '');
  }});

  // ---- Sicherheitsbehörden ----
  G.add({id: 'bundeswehr', title: 'Bundeswehr', terms: ['Bundeswehr'], text: function(Q) {
      return p(Math.round(Q.bundeswehr_strength || 0) + ' Tausend Soldatinnen und Soldaten.') +
             facts( 'Verfassungstreue: ' + qd(Q.bundeswehr_loyalty, 'loyalty'));
  }});
  G.add({id: 'polizei', title: 'Landespolizeien', terms: ['Landespolizei(?:en)?'], text: function(Q) {
      return p('Länder, in denen wir regieren: ' + Math.round(Q.prussian_police_strength || 0) + ' Tausend Beamtinnen und Beamte.') +
             facts( 'Verfassungstreue: ' + qd(Q.prussian_police_loyalty, 'loyalty'));
  }});

  // ---- Interessengruppen und Protestbewegungen: alle Gruppen aus GRP.groups (groups_data.scene.dry), Name und Kurzname als
  // Begriff, dazu die Zusatzbegriffe hier. Neue Gruppen bekommen so automatisch einen Tooltip. ----
  var GROUP_TERMS = {
      dgb: ['Gewerkschaft(?:en)?', 'DGB', 'IG Metall', 'ver\\.di', 'IG BCE'],
      bda: ['Wirtschaftsverbände[n]?', 'Arbeitgeberverbände[n]?', 'BDA', 'BDI'],
      bauern: ['Bauernproteste[n]?', 'Bauern- und Mittelstandsproteste[n]?'],
      rechts: ['[Rr]echte[n]? Mobilisierung', '[Rr]echte[n]? Straßenmobilisierung'],
      kirchen: ['Kirchen', 'Diakonie', 'Caritas'],
      israel: ['Jüdische[n]? Gemeinden', 'Zentralrat(?:es|s)? der Juden'],
      demo: ['Demokratiebewegung', 'Omas gegen Rechts'],
      klima: ['Klimabewegung', 'Umweltbewegung', 'Fridays for Future', 'Umweltverbände[n]?'],
      palaestina: ['Friedensbewegung', 'Palästinabewegung'],
      vdk: ['Sozialverbände[n]?', 'VdK', 'Mieterbund(?:es)?']
  };
  // Die vier Protestbewegungen behalten den Text der früheren Bibliothek; die übrigen Gruppen zeigen GRP.desc wie der Politik-Reiter.
  var GROUP_DESC = {
      demo: 'Die Demonstrationen gegen Rechts, die Omas gegen Rechts und lokale Bündnisse für Demokratie. Nah an SPD, Grünen und Zivilgesellschaft.',
      klima: 'Fridays for Future und radikalere Gruppen. Nah an Grünen und Linken.',
      bauern: 'Landwirte, Handwerker und Spediteure, die gegen Kürzungen und Auflagen protestieren. Teilweise von Rechtsextremen unterwandert.',
      rechts: 'Neonazis, Reichsbürger und das Umfeld der AfD.'
  };
  G.onReady(function() {
      if (!window.dendryUI.game.GRP) window.dendryUI.dendryEngine._runActions(window.dendryUI.game.scenes.groups_data.onArrival);
      window.dendryUI.game.GRP.groups.forEach(function(g) {
          G.add({id: 'g_' + g.id, title: g.name, terms: [G.escape(g.name), G.escape(g.short)].concat(GROUP_TERMS[g.id] || []), text: function(Q) {
              var r = [GROUP_DESC[g.id] || !g.parties || !g.parties.length ? '' : 'Nahe Parteien: ' + g.parties.join(', '),
                       'Stärke: ' + window.grpStrengthWord(Q['g_' + g.id]), 'Verhältnis zu uns: ' + qd(Q['gr_' + g.id], 'relationships')];
              if (g.link) r.push('Mobilisierung: ' + Math.round(Q[g.link + '_strength'] || 0) + ' Tausend', 'Radikalisierung: ' + qd(Q[g.link + '_radicalism'], 'militancy'));
              return p(GROUP_DESC[g.id] || g.desc) + facts.apply(null, r);
          }});
      });
  });
  // ---- Erklärungen zu den Reitern (früher eigene Seiten der Bibliothek): Tooltip auf der Überschrift ----
  G.add({id: 'politik_reiter', title: 'So liest man den Reiter „Politik“', wide: true, terms: ['Parteien, Strömungen und Interessengruppen'], text: p(
      '<b>Parteien</b>: Der Balken zeigt das Verhältnis zu uns, von der neutralen Mitte aus nach links (schlechter) oder rechts (besser). Oben steht, wer uns am nächsten ist.',
      '<b>Strömungen</b>: Je breiter ein Abschnitt des Balkens, desto stärker ist die Strömung in der Partei. Seine Farbe zeigt ihren Unmut, von Grün (gering) bis Rot (hoch). Die Wege führen zu den Interessengruppen, die sie stärken (grün) oder schwächen (rot); je dicker, desto mehr.',
      '<b>Interessengruppen</b>: In der Mitte stehen wir. Die dicken Linien zeigen das Verhältnis jeder Gruppe zu uns, von Rot (feindselig) bis Grün (freundlich), die dünnen das Verhältnis der Gruppen untereinander. Je größer ein Kreis, desto stärker die Gruppe. Darunter steht die Länge des Balkens für die Stärke, das Kästchen für das Verhältnis zu uns; ▲ und ▼ zeigen, ob eine Gruppe gerade wächst oder schrumpft.',
      'Die Stärke einer Interessengruppe folgt Wirtschaftslage, Ereignissen und Politik. Starke Gruppen verschieben die Strömungen in der Partei und machen manche Vorhaben leichter oder schwerer. Mit der Karte „Bündnisarbeit“ lässt sich das Verhältnis zu einer Gruppe gezielt verbessern oder auf Abstand gehen.')});
  // Umfragemodell (post_event: GRAVITY bis November 2026, danach Umfragetrend), Text wörtlich aus der früheren Bibliotheksseite
  G.add({id: 'sonntagsfrage', title: 'Wie sich Umfragen bewegen', wide: true, terms: ['Sonntagsfrage'], text: function(Q) {
      return p(
          'Wahlen werden im Spiel nicht ausgewürfelt, sondern aus der Stimmung in sechs Wählergruppen berechnet: Arbeitnehmer*innen, Selbstständige, akademische Mittelschicht, ländlicher Raum, Arbeitslose und Rentner*innen. Jede Entscheidung und jedes Ereignis verschiebt diese Stimmung.',
          '<b>Bis November 2026: der reale Verlauf.</b> Jeden Monat bewegt sich jede Partei um die reale Veränderung im Monatsmittel aller Umfrageinstitute. Was wir anders machen als die reale Politik, bleibt als Abweichung erhalten: Wer klug spielt, liegt über dem realen Wert, wer Fehler macht, darunter.',
          '<b>Ab Dezember 2026: die offene Zukunft.</b> Reale Werte gibt es dann nicht mehr. Die Umfragen folgen erklärbaren Treibern, meist nur um Zehntelpunkte im Monat, aber sie summieren sich:',
          '<b>Wirtschaft.</b> Arbeitslosigkeit über 6,5 Prozent, Inflation über 2,5 Prozent und schwaches Wachstum (die Reallöhne sinken) kosten die Regierungsparteien Zustimmung, erst recht, wenn die Regierung in einer tiefen Krise kein Investitionsprogramm auflegt. Davon profitiert die Opposition, jede Partei nach ihrer Stärke. Eine gute Wirtschaftslage gibt der Regierung Rückenwind. Lob und Tadel treffen vor allem die Partei, die den Kanzler oder die Kanzlerin stellt; die Partei des Finanzministeriums bekommt einen größeren Anteil, wenn ihre Zuständigkeit sichtbar ist, etwa durch ein eigenes Investitionsprogramm (Duch und Stevenson, 2008; Duch und Falcó-Gimeno, 2021). Einen Sonderfall bilden Finanzkrisen: Nach Bankenkrisen haben Rechtsaußen-Parteien historisch in den folgenden fünf Jahren rund ein Drittel an Stimmen hinzugewonnen, nach gewöhnlichen Rezessionen nicht (Funke, Schularick und Trebesch, 2016). Krisen klingen mit der Zeit ab: Die Konjunktur kehrt langsam zu ihrem Trend zurück, ohne Gegensteuern zu etwa 0,4 Prozent Wachstum im Jahr. Ein Investitionsprogramm, das Sondervermögen und Forschung heben diesen Trend; die Arbeitslosigkeit sinkt erst, wenn die Wirtschaft wieder spürbar wächst.',
          '<b>Kosten des Regierens.</b> Regierungen verlieren im Mittel gut zwei Prozentpunkte je Wahlperiode (Nannestad und Paldam, 1999), verteilt auf alle Regierungsparteien. Juniorpartner verlieren zusätzlich, weil ihr Profil neben der Kanzlerpartei verwischt (Klüver und Spoon, 2020). Schützen kann sich ' + (Q.pp_full || 'die SPD') + ' mit einem eigenen Profil: sichtbare Erfolge bei Sozialstaat, Arbeit und Investitionen oder ein offen ausgetragener Sachstreit. Den Stand zeigt der Reiter „Status“.',
          '<b>Koalitionsbruch.</b> Wer eine Koalition nach monatelangem, offenem Streit in der Sache verlässt, wird dafür nicht bestraft. Ein Bruch, der wie Taktik wirkt, kostet Vertrauen (So, 2024).',
          '<b>Wahlkampf.</b> Kampagnen, Social Media, Kundgebungen und Bündnisse überzeugen kaum jemanden dauerhaft: In Feldexperimenten liegt die Überzeugungswirkung von Wahlkampf in Hauptwahlen im Mittel bei null, frühe Effekte verfliegen (Kalla und Broockman, 2018). Im Spiel bleibt davon nur ein kleiner Teil, der Rest wirkt einige Monate und klingt dann ab. Kurz vor einer Wahl mobilisiert er stärker.',
          '<b>Vertrauen in die Demokratie.</b> Sinkt es unter 45 Prozent, gewinnt die AfD; liegt es über 60 Prozent, verliert sie.',
          '<b>Klima und Energie.</b> Eine große Lücke zum Klimaziel 2030 hilft den Grünen in der Opposition und schadet ihnen in der Regierung. Hohe Energiepreise treiben der AfD Wähler*innen zu, günstige Energie stärkt die Regierung.',
          '<b>Bewegungen.</b> Eine starke rechte Mobilisierung stärkt die AfD, Proteste gegen Sozialabbau stärken die linke Opposition.',
          '<b>Migration.</b> Kein Thema bewegt die AfD so stark: Migrationssorgen erklären den Großteil ihrer Sympathie, und die Umfragewerte von Rechtsaußen-Parteien folgen eng der Frage, wie wichtig den Menschen das Thema ist. 2026 nannte nur noch rund ein Fünftel Zuwanderung als eines der wichtigsten Probleme (ARD-DeutschlandTrend), die Asylanträge hatten sich seit 2024 mehr als halbiert. Steigen die Zahlen wieder oder beherrscht das Thema die Debatte, legt die AfD zu; liegt es weit hinten, verliert sie etwas. Wer ihre Forderungen übernimmt, hält das Thema oben und schwächt sie nicht (Krause, Cohen und Abou-Chadi, 2023). Eine tiefe Wirtschaftskrise verdrängt es.',
          '<b>Wählerpotenzial.</b> Die AfD kann nicht beliebig wachsen. Im Juni 2026 wollten laut Forsa 20 Prozent der Wahlberechtigten sie wählen, weitere 8 Prozent konnten es sich vorstellen; das entspricht gut einem Drittel der Stimmen. Je näher sie dieser Grenze kommt, desto langsamer legt sie zu.',
          '<b>Langfristige Lagerstärken.</b> Die anderen Parteien kehren langsam zu ihren langfristigen Stärken zurück (etwa dem Mittel der Wahlen 2017 bis 2025). Ausreißer nach oben und unten bilden sich also mit der Zeit zurück. Unser eigenes Ergebnis bleibt unsere Leistung.',
          '<b>Zufall.</b> Ein wenig Rauschen, wie in echten Umfragen.',
          linke(Q) ? '<b>Aufmerksamkeit.</b> Als kleine Oppositionspartei bekommt die Linke weniger Aufmerksamkeit als die Regierung: Zugewinne kommen nur zum Teil an. Organisationsarbeit verschafft Gehör: Jede Runde Haustürgespräche, Sozialsprechstunden oder Werbung für den Mietwucher-Rechner lässt mehr davon ankommen.' : '',
          'Die wichtigsten Treiber des letzten Monats stehen unter dem Diagramm.');
  }});
}());
