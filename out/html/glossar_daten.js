// Glossar-Einträge (Dez. 2026), übernommen aus der Bibliothek (library.scene.dry): politisches System, Parteien, Wählergruppen,
// Strömungen, Interessengruppen und Protestbewegungen, Sicherheitsbehörden. Format und Regeln: glossar.js.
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

  // ---- Politisches System ----
  G.add({id: 'bundestag', title: 'Bundestag', terms: ['Bundestag(?:es|s)?'], text: p(
      'Das Parlament der Bundesrepublik, gewählt nach personalisierter Verhältniswahl: Parteien erhalten Sitze im Verhältnis zu ihren Zweitstimmen, sofern sie die Fünf-Prozent-Hürde überspringen.',
      'Der Bundestag wählt den Bundeskanzler oder die Bundeskanzlerin und kann die Regierung nur durch ein konstruktives Misstrauensvotum abwählen.')});
  G.add({id: 'huerde', title: 'Fünf-Prozent-Hürde', terms: ['Fünf-Prozent-Hürde', '5-Prozent-Hürde', '5-%-Hürde', 'Sperrklausel'], text: p(
      'Nur Parteien mit mindestens fünf Prozent der Zweitstimmen ziehen in den Bundestag ein. Ausgenommen sind Parteien nationaler Minderheiten wie der SSW.',
      'Ausnahme ist die Grundmandatsklausel: Wer drei Wahlkreise direkt gewinnt, zieht trotzdem mit allen Zweitstimmen ein.')});
  G.add({id: 'grundmandat', title: 'Grundmandatsklausel', terms: ['Grundmandatsklausel'], text: p(
      'Gewinnt eine Partei mindestens drei Wahlkreise direkt, zieht sie auch unter fünf Prozent entsprechend ihren Zweitstimmen in den Bundestag ein. 2021 rettete sie die Linke mit 4,9 Prozent.')});
  G.add({id: 'kanzler', title: 'Bundeskanzler*in', terms: ['Bundeskanzler(?:in|s|\\*in)?', 'Kanzler(?:in|s|\\*in)?', 'Kanzleramt(?:es|s)?'], text: p(
      'Wird vom Bundestag gewählt und bestimmt die Richtlinien der Politik. Abgewählt werden kann sie oder er nur durch ein konstruktives Misstrauensvotum; verliert die Regierung eine Vertrauensfrage, kann der Bundespräsident den Bundestag auflösen.')});
  G.add({id: 'misstrauen', title: 'Konstruktives Misstrauensvotum', terms: ['[Kk]onstruktive[ns]? Misstrauensvotum(?:s)?', 'Misstrauensvotum(?:s)?'], text: p(
      'Der Bundestag kann die Regierung nur abwählen, indem er zugleich mit absoluter Mehrheit einen Nachfolger wählt. So sollen Mehrheiten, die sich nur im Nein einig sind, keine Regierung stürzen können, eine Lehre aus Weimar.')});
  G.add({id: 'vertrauensfrage', title: 'Vertrauensfrage', terms: ['Vertrauensfrage'], text: p(
      'Der Bundeskanzler oder die Bundeskanzlerin lässt den Bundestag über das Vertrauen abstimmen. Verliert die Regierung, kann der Bundespräsident den Bundestag binnen 21 Tagen auflösen; dann gibt es Neuwahlen.')});
  G.add({id: 'praesident', title: 'Bundespräsident*in', terms: ['Bundespräsident(?:in|en)?', 'Bundesversammlung', 'Staatsoberhaupt(?:es|s)?'], text: p(
      'Das vor allem repräsentative Staatsoberhaupt. Gewählt von der Bundesversammlung, die aus den Bundestagsabgeordneten und ebenso vielen Delegierten der Länder besteht: In den ersten beiden Wahlgängen ist die absolute Mehrheit nötig, im dritten genügt die einfache.',
      'Die Amtszeit beträgt fünf Jahre, eine Wiederwahl ist einmal möglich. Notverordnungen wie in Weimar gibt es nicht.')});
  G.add({id: 'bundesrat', title: 'Bundesrat', terms: ['Bundesrat(?:es|s)?'], text: p(
      'Deutschland besteht aus 16 Ländern, die für Polizei, Schulen und vieles mehr zuständig sind. Über den Bundesrat wirken die Landesregierungen an der Gesetzgebung mit; viele Gesetze brauchen dort eine Mehrheit.')});
  G.add({id: 'bverfg', title: 'Bundesverfassungsgericht', terms: ['Bundesverfassungsgericht(?:es|s)?', 'Verfassungsgericht(?:es|s)?'], text: p(
      'Wacht über das Grundgesetz, kann Gesetze für nichtig erklären und verfassungswidrige Parteien verbieten.')});

  // ---- Parteien ----
  G.add({id: 'spd', title: 'SPD – Sozialdemokratische Partei Deutschlands', terms: ['SPD', 'Sozialdemokratische[n]? Partei Deutschlands', 'Sozialdemokrat(?:en|\\*innen)'],
      text: function(Q) {
          return spd(Q) ? p('Das sind wir: die älteste Partei Deutschlands, Partei der Arbeit, der sozialen Gerechtigkeit und der Demokratie. In Umfragen liegen wir weit unter dem Wahlergebnis von 2021, und wir kämpfen darum, wieder Volkspartei zu werden.',
                            'In der Partei ringen SPD-Linke, Parteimitte, Gewerkschaftsflügel und Seeheimer Kreis um den Kurs' + (Q.neorevisionism > 0 ? ', dazu der Dänische Kurs.' : '.')) +
                          facts('Innerparteilicher Unmut: ' + qd(Q.dissent_percent, 'dissent'))
              : p('Die älteste Partei Deutschlands. Bis zur Neuwahl führt Olaf Scholz eine rot-grüne Minderheitsregierung. Für ein Bündnis links der Union bräuchten wir sie, doch nach Hartz IV und Aufrüstung ist das Misstrauen auf beiden Seiten groß.') +
                facts(rel('linke_relation')(Q));
      }});
  G.add({id: 'linke', title: 'Die Linke', terms: ['Die Linke', 'Linke', 'Linken', 'Linkspartei'],
      text: function(Q) {
          return linke(Q) ? p('Das sind wir: die Partei, die aus PDS und WASG hervorgegangen ist und für Umverteilung, bezahlbare Mieten, Frieden und eine solidarische Gesellschaft kämpft. Nach der Abspaltung des BSW lag sie im Herbst 2024 bei drei Prozent; mit Ines Schwerdtner und Jan van Aken an der Spitze, Heidi Reichinnek als Spitzenkandidatin und einem Wahlkampf an den Haustüren will sie zurück in den Bundestag.',
                              'Seit der Abspaltung prägen fünf Strömungen die Partei: Sozialistische Linke, Bewegungslinke, Gewerkschaftsflügel, Reformer*innen und Friedensflügel. Die Namen im Spiel fassen mehrere reale Zusammenschlüsse zusammen.') +
                            facts('Innerparteilicher Unmut: ' + qd(Q.dissent_percent, 'dissent'))
              : p('Demokratisch-sozialistisch. Nach der Abspaltung des BSW in einer tiefen Krise; mit Ines Schwerdtner und Jan van Aken an der Spitze und Heidi Reichinnek als Spitzenkandidatin will sie zurück in den Bundestag. Möglicher Partner für Rot-Grün-Rot.') +
                facts(rel('linke_relation')(Q));
      }});
  G.add({id: 'union', title: 'CDU/CSU – die Union', terms: ['CDU/CSU', 'CDU', 'CSU', '(?<!Europäischen? )Union', 'Unionsparteien'],
      text: function(Q) {
          return p('Christdemokratisch und konservativ, in den Umfragen seit Langem klar stärkste Kraft. Friedrich Merz führt die CDU und ist Kanzlerkandidat, Markus Söder führt die CSU. Die Union hat jede Zusammenarbeit mit der AfD ausgeschlossen, die sogenannte Brandmauer.' +
                   (Q.brandmauer ? '' : ' Inzwischen ist sie gefallen.')) + facts(rel('union_relation')(Q));
      }});
  G.add({id: 'brandmauer', title: 'Brandmauer', terms: ['Brandmauer'], text: function(Q) {
      return p('So heißt die Abgrenzung der Union von der AfD: Seit einem Parteitagsbeschluss von 2018 schließt die CDU Koalitionen und ähnliche Formen der Zusammenarbeit mit der AfD (und ebenso mit der Linken) aus.',
               Q.brandmauer ? 'Im Spiel steht sie noch.' : 'Im Spiel ist sie gefallen: Die Union arbeitet mit der AfD zusammen.');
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
  G.add({id: 'bsw', title: 'BSW', terms: ['BSW', 'Bündnis Sahra Wagenknecht'],
      text: function(Q) {
          var ym = (Q.year || 0) * 12 + (Q.month || 0);
          return p('Ursprünglich „Bündnis Sahra Wagenknecht“. Linkskonservativ und populistisch: sozialpolitisch links, gesellschaftspolitisch konservativ, gegen Waffenlieferungen an die Ukraine. 2024 als Abspaltung der Linken gegründet und auf Anhieb in drei Landtage eingezogen.',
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
      return p('Die Streitkräfte der Bundesrepublik, eine Parlamentsarmee: Auslandseinsätze brauchen die Zustimmung des Bundestages.') +
             facts('Stärke: ' + Math.round(Q.bundeswehr_strength || 0) + ' Tausend Soldatinnen und Soldaten', 'Verfassungstreue: ' + qd(Q.bundeswehr_loyalty, 'loyalty'));
  }});
  G.add({id: 'polizei', title: 'Landespolizeien', terms: ['Landespolizei(?:en)?'], text: function(Q) {
      return p('Polizei ist Ländersache. Gezählt sind die Polizeien der Länder, in denen wir regieren.') +
             facts('Stärke: ' + Math.round(Q.prussian_police_strength || 0) + ' Tausend Beamtinnen und Beamte', 'Verfassungstreue: ' + qd(Q.prussian_police_loyalty, 'loyalty'));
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
  G.onReady(function() {
      if (!window.dendryUI.game.GRP) window.dendryUI.dendryEngine._runActions(window.dendryUI.game.scenes.groups_data.onArrival);
      window.dendryUI.game.GRP.groups.forEach(function(g) {
          G.add({id: 'g_' + g.id, title: g.name, terms: [G.escape(g.name), G.escape(g.short)].concat(GROUP_TERMS[g.id] || []), text: function(Q) {
              var r = [g.parties && g.parties.length ? 'Nahe Parteien: ' + g.parties.join(', ') : '',
                       'Stärke: ' + window.grpStrengthWord(Q['g_' + g.id]), 'Verhältnis zu uns: ' + qd(Q['gr_' + g.id], 'relationships')];
              if (g.link) r.push('Mobilisierung: ' + Math.round(Q[g.link + '_strength'] || 0) + ' Tausend', 'Radikalisierung: ' + qd(Q[g.link + '_radicalism'], 'militancy'));
              return p(g.desc) + facts.apply(null, r);
          }});
      });
  });
}());
