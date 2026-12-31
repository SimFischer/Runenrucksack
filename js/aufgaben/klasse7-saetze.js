// Sätze für die Aufgaben der Klassen 7 und 8 (klasse7.js). Alle Sätze sind von Hand geschrieben.
// Eine Zeile je Aufgabe, Spalten durch | getrennt.
const zeilen = (text) => text.trim().split('\n').map((z) => z.trim());
const tabelle = (text, felder) => zeilen(text).map((z) => Object.fromEntries(z.split('|').map((w, i) => [felder[i], w])));

// Aktiv und Passiv: wer, von wem, Präsens, Präteritum, Partizip, Infinitiv, m = handelnde Personen in der Mehrzahl,
// Akkusativobjekt, m = Objekt in der Mehrzahl
export const PASSIV = tabelle(`
  Die Wache|der Wache|schließt|schloss|geschlossen|schließen||das Tor|
  Borga|Borga|schmiedet|schmiedete|geschmiedet|schmieden||den Helm|
  Die Zwerge|den Zwergen|graben|gruben|gegraben|graben|m|den Gang|
  Der Bote|dem Boten|bringt|brachte|gebracht|bringen||die Briefe|m
  Die Köchin|der Köchin|kocht|kochte|gekocht|kochen||die Suppe|
  Der Zauberer|dem Zauberer|löscht|löschte|gelöscht|löschen||das Feuer|
  Die Orks|den Orks|zerstören|zerstörten|zerstört|zerstören|m|die Brücke|
  Eadrun|Eadrun|sattelt|sattelte|gesattelt|satteln||die Pferde|m
  Der König|dem König|ruft|rief|gerufen|rufen||die Reiter|m
  Die Kinder|den Kindern|finden|fanden|gefunden|finden|m|die Rune|
  Die Heilerin|der Heilerin|pflegt|pflegte|gepflegt|pflegen||die Verletzten|m
  Der Riese|dem Riesen|trägt|trug|getragen|tragen||den Felsen|
  Die Maurer|den Maurern|bauen|bauten|gebaut|bauen|m|die Mauer|
  Der Müller|dem Müller|mahlt|mahlte|gemahlen|mahlen||das Korn|
  Theron|Theron|liest|las|gelesen|lesen||die Karte|
  Faelith|Faelith|sieht|sah|gesehen|sehen||die Späher|m
  Die Späherin|der Späherin|öffnet|öffnete|geöffnet|öffnen||die Truhe|`,
['wer', 'von', 'praes', 'praet', 'part', 'inf', 'werM', 'was', 'wasM']);
// v: Vorgangspassiv (werden), z: Zustandspassiv (sein)
export const ZUSTAND = tabelle(`
  v|Das Tor wird geschlossen.
  z|Das Tor ist geschlossen.
  v|Der Brief wird versiegelt.
  z|Der Brief ist versiegelt.
  v|Die Brücke wurde gesperrt.
  z|Die Brücke war gesperrt.
  v|Die Pferde werden gesattelt.
  z|Die Pferde sind gesattelt.
  v|Der Tisch wurde gedeckt.
  z|Der Tisch war gedeckt.
  v|Der Schatz ist vergraben worden.
  z|Der Schatz ist unter der Eiche vergraben.
  v|Die Truhe ist geöffnet worden.
  z|Die Truhe ist seit gestern geöffnet.`, ['art', 'satz']);

// Konjunktiv II: nur gedacht (r: richtig, f1 und f2: falsch)
export const IRREAL = tabelle(`
  Wenn ich Flügel ___, würde ich über die Mauer fliegen.|hätte|hatte|habe
  Wenn die Brücke breiter ___, könnten zwei Pferde nebeneinander gehen.|wäre|war|ist
  Wenn der Drache wach wäre, ___ wir sofort fliehen.|müssten|mussten|müssen
  Wenn Theron den Zauberspruch wüsste, ___ er das Tor öffnen.|könnte|konnte|kann
  An deiner Stelle ___ ich den Umweg nehmen.|würde|wurde|werde
  Wenn ich mehr Gold ___, würde ich den Helm kaufen.|hätte|hatte|habe
  Wenn wir einen Adler ___, wären wir schon am Ziel.|hätten|hatten|haben
  Wenn du leiser ___, würde uns die Wache nicht hören.|wärst|warst|bist
  Wenn Borga hier wäre, ___ sie das Schloss reparieren.|würde|wurde|wird
  Wenn die Orks klüger wären, ___ sie die Falle erkennen.|würden|wurden|werden
  Wenn ich Königin ___, gäbe es jeden Tag Kuchen.|wäre|war|bin
  Wenn die Zwerge mehr Zeit ___, könnten sie den Stollen sichern.|hätten|hatten|haben`, ['satz', 'r', 'f1', 'f2']);
// Konjunktiv II, Präsens, Präteritum
export const GEDACHT = tabelle(`
  er hätte Zeit|er hat Zeit|er hatte Zeit
  sie wäre müde|sie ist müde|sie war müde
  wir könnten fliegen|wir können fliegen|wir konnten fliegen
  es gäbe Kuchen|es gibt Kuchen|es gab Kuchen
  ich müsste gehen|ich muss gehen|ich musste gehen
  sie käme mit|sie kommt mit|sie kam mit
  er wüsste den Weg|er weiß den Weg|er wusste den Weg
  das Pferd bliebe stehen|das Pferd bleibt stehen|das Pferd blieb stehen`, ['k', 'i', 'p']);
export const KONJ2 = tabelle(`
  gehen|geht|ging|ginge
  kommen|kommt|kam|käme
  geben|gibt|gab|gäbe
  finden|findet|fand|fände
  wissen|weiß|wusste|wüsste
  bleiben|bleibt|blieb|bliebe
  lassen|lässt|ließ|ließe
  nehmen|nimmt|nahm|nähme
  sehen|sieht|sah|sähe
  schlafen|schläft|schlief|schliefe
  tragen|trägt|trug|trüge
  fahren|fährt|fuhr|führe
  sprechen|spricht|sprach|spräche
  halten|hält|hielt|hielte
  bringen|bringt|brachte|brächte
  denken|denkt|dachte|dächte
  liegen|liegt|lag|läge
  sitzen|sitzt|saß|säße
  fliegen|fliegt|flog|flöge
  rufen|ruft|rief|riefe
  laufen|läuft|lief|liefe`, ['inf', 'praes', 'praet', 'k']);
// Konjunktiv I in der indirekten Rede (nur Verben, deren Konjunktiv I sich vom Präsens unterscheidet)
export const INDIREKT = tabelle(`
  Die Wache sagt, das Tor ___ verschlossen.|sei|ist|wäre
  Borga behauptet, sie ___ keine Angst.|habe|hat|hätte
  Der Bote berichtet, die Stadt ___ Hilfe.|brauche|braucht|brauchte
  Theron erklärt, der Weg ___ durch den Berg.|führe|führt|führte
  Eadrun meint, ihr Pferd ___ jeden Weg.|kenne|kennt|kannte
  Der Händler sagt, er ___ morgen wieder.|komme|kommt|käme
  Der Wirt erzählt, er ___ schlecht.|schlafe|schläft|schliefe
  Der Zwerg behauptet, er ___ den Schlüssel.|finde|findet|fände
  Die Köchin sagt, die Suppe ___ fertig.|sei|ist|wäre
  Faelith sagt, sie ___ die Spuren.|sehe|sieht|sähe
  Der König verspricht, er ___ allen.|helfe|hilft|half
  Der Wirt meint, das Wetter ___ besser.|werde|wird|würde
  Die Späherin meldet, der Feind ___ näher.|rücke|rückt|rückte
  Der Ork behauptet, er ___ lesen.|könne|kann|konnte`, ['satz', 'r', 'f1', 'f2']);
export const REDE_UM = tabelle(`
  Theron sagt: „Ich bin müde.“|Theron sagt, er sei müde.|Theron sagt, ich sei müde.|Theron sagt, er war müde.
  Borga sagt: „Ich habe einen Plan.“|Borga sagt, sie habe einen Plan.|Borga sagt, ich habe einen Plan.|Borga sagt, sie hatte einen Plan.
  Die Wache sagt: „Ich sehe nichts.“|Die Wache sagt, sie sehe nichts.|Die Wache sagt, ich sehe nichts.|Die Wache sagt, sie sah nichts.
  Eadrun ruft: „Mein Pferd kann nicht mehr.“|Eadrun ruft, ihr Pferd könne nicht mehr.|Eadrun ruft, mein Pferd könne nicht mehr.|Eadrun ruft, ihr Pferd konnte nicht mehr.
  Der Händler sagt: „Ich komme aus dem Süden.“|Der Händler sagt, er komme aus dem Süden.|Der Händler sagt, ich komme aus dem Süden.|Der Händler sagt, er kam aus dem Süden.
  Theron sagt: „Ich finde meinen Stab nicht.“|Theron sagt, er finde seinen Stab nicht.|Theron sagt, er finde meinen Stab nicht.|Theron sagt, er fand seinen Stab nicht.
  Die Köchin ruft: „Das Essen ist fertig!“|Die Köchin ruft, das Essen sei fertig.|Die Köchin ruft, das Essen ist fertig.|Die Köchin ruft, das Essen war fertig.
  Der Zwerg sagt: „Ich habe den Gang gegraben.“|Der Zwerg sagt, er habe den Gang gegraben.|Der Zwerg sagt, ich habe den Gang gegraben.|Der Zwerg sagt, er grabe den Gang.
  Faelith sagt: „Der Fluss wird steigen.“|Faelith sagt, der Fluss werde steigen.|Faelith sagt, der Fluss wird steigen.|Faelith sagt, der Fluss sei gestiegen.
  Der Müller fragt: „Wer hilft mir?“|Der Müller fragt, wer ihm helfe.|Der Müller fragt, wer mir helfe.|Der Müller fragt, wer ihm half.
  Eadrun fragt: „Ist der Weg frei?“|Eadrun fragt, ob der Weg frei sei.|Eadrun fragt, dass der Weg frei sei.|Eadrun fragt, ob der Weg frei war.
  Der Bote sagt: „Ich brauche Wasser.“|Der Bote sagt, er brauche Wasser.|Der Bote sagt, ich brauche Wasser.|Der Bote sagt, sie brauchten Wasser.`, ['direkt', 'r', 'f1', 'f2']);

// das oder dass. art: k = Konjunktion, a = Artikel, r = Relativpronomen, d = Demonstrativpronomen
export const DASS = tabelle(`
  1|k|Die Wache glaubt, ___ die Orks kommen.
  1|k|Theron weiß, ___ der Weg gefährlich ist.
  1|k|Borga hofft, ___ der Stahl hält.
  1|k|Es ist schön, ___ ihr da seid.
  1|k|Ich sehe, ___ die Brücke wackelt.
  1|k|Eadrun sagt, ___ ihr Pferd müde ist.
  1|k|Der König befiehlt, ___ alle Tore geschlossen werden.
  1|k|Wir freuen uns, ___ der Kampf vorbei ist.
  1|a|Die Wache öffnet ___ große Tor.
  1|a|Theron liest ___ alte Buch.
  1|a|Am Abend brennt ___ Feuer im Kamin.
  1|a|Die Zwerge suchen ___ Gold im Berg.
  1|a|Eadrun sattelt ___ Pferd.
  1|a|Im Wald steht ___ kleine Haus.
  1|k|Der Zwerg behauptet, ___ er nie müde wird.
  1|k|Alle merken, ___ der Zauber wirkt.
  1|k|Ich verspreche dir, ___ wir pünktlich ankommen.
  1|k|Die Wirtin fürchtet, ___ das Brot nicht reicht.
  1|a|Der Troll bewacht ___ Lager am Fluss.
  1|a|Morgen beginnt ___ Fest im Dorf.
  1|a|Wer hat ___ Seil an den Baum gebunden?
  1|a|Der Nebel verdeckt ___ ganze Tal.
  2|r|Das Schwert, ___ im Stein steckt, ist alt.
  2|r|Ich kenne das Dorf, ___ am Bach liegt.
  2|r|Das Lied, ___ die Elfe singt, ist traurig.
  2|r|Wir folgen dem Reh, ___ den Weg kennt.
  2|r|Das Kind, ___ dort winkt, kennt uns.
  2|r|Siehst du das Licht, ___ im Turm brennt?
  2|d|Kannst du mir ___ erklären?
  2|d|Hat ___ jemand gesehen?
  2|d|Woher weißt du ___ alles?
  2|d|Borga hat ___ sofort bemerkt.
  2|k|Niemand ahnt, ___ der Drache wach ist.
  2|k|Der Bote meldet, ___ die Brücke gesperrt ist.
  2|k|Mich wundert, ___ der Troll uns hilft.
  2|k|Wir hoffen, ___ die Mauer hält.
  2|k|Hast du gehört, ___ der Schatz verschwunden ist?
  2|k|Fenwick vermutet, ___ der Brief gefälscht ist.
  2|k|Mir gefällt, ___ alle mithelfen.
  2|r|Das Boot, ___ am Ufer liegt, hat ein Loch.
  2|r|Sie öffnet das Tor, ___ lange verschlossen war.
  2|r|Das Amulett, ___ Borga trägt, leuchtet im Dunkeln.
  2|d|Der Schmied kann ___ bis morgen reparieren.
  2|d|Wer hat dir ___ erzählt?
  3|k|Das Schwert ist so schwer, ___ Theron es kaum heben kann.
  3|k|Die Zwerge graben, ohne ___ jemand sie hört.
  3|k|Das Beste ist, ___ wir gewonnen haben.
  3|k|Ich glaube, ___ das Pferd lahmt.
  3|a|Ich glaube, ___ Pferd lahmt.
  3|a|Die Wache sagt, ___ Tor sei zu.
  3|k|Ich weiß, ___ du das kannst.
  3|r|Das Rätsel, ___ die Eule stellt, ist schwer.
  3|k|Es stimmt, ___ das Seil gerissen ist.
  3|r|Das Seil, ___ gerissen ist, war alt.
  3|k|Der Troll schläft, anstatt ___ er uns hilft.
  3|k|Der Wind heult so laut, ___ niemand schlafen kann.
  3|k|Der Bote ist traurig, weil er weiß, ___ er zu spät kommt.
  3|r|Das Dorf, in ___ wir reiten, ist verlassen.
  3|r|Das Pferd, ___ Eadrun gerufen hat, kommt sofort.
  3|a|Ich hoffe, ___ Seil hält uns alle.
  3|d|Die Brücke ist zerstört, aber ___ stört den Riesen nicht.
  3|d|Der Ork lügt, und ___ weiß jeder.`, ['stufe', 'art', 'satz']);
export const DASS_MERKE = {
  k: '„Dieses“ oder „welches“ passt hier nicht. Also steht die Konjunktion „dass“.',
  a: 'Hier steht ein Artikel vor dem Nomen. Du kannst „dieses“ einsetzen, also „das“.',
  r: 'Das Wort bezieht sich auf das Nomen davor. Du kannst „welches“ einsetzen, also „das“.',
  d: 'Du kannst „dies“ einsetzen, also „das“.',
};

// Nebensätze und Kommas
export const HAUPT = ['es ist kalt', 'Borga hat Zeit', 'wir haben Hunger', 'der Ork ist weg', 'das Tor ist zu', 'sie ruft laut',
  'darum schweigt der Bote', 'gestern kam ein Brief', 'trotzdem reitet er los', 'im Wald brennt Licht', 'nun ruht das Heer', 'dort steht ein Turm'];
export const NEBEN = ['weil es kalt ist', 'obwohl Borga Zeit hat', 'wenn wir Hunger haben', 'dass der Ork weg ist', 'bis das Tor zu ist', 'ob sie laut ruft',
  'warum der Bote schweigt', 'nachdem ein Brief kam', 'bevor er losreitet', 'wo ein Licht brennt', 'während das Heer ruht', 'der am Turm steht'];
export const KONJUNKTION = tabelle(`
  Die Reiter rasten|weil|der Nebel dicht ist|damit|ob
  Borga arbeitet weiter|obwohl|sie sehr müde ist|damit|ob
  Faelith löscht das Feuer|damit|niemand das Lager findet|ob|dass
  Die Zwerge ruhen sich aus|nachdem|sie den Gang gegraben haben|damit|ob
  Eadrun fragt den Wirt|ob|noch ein Zimmer frei ist|damit|dass
  Wir müssen ankommen|bevor|die Sonne untergeht|ob|dass
  Theron zündet die Laterne an|weil|es im Stollen dunkel ist|ob|damit
  Der Troll lässt uns durch|wenn|wir sein Rätsel lösen|ob|dass
  Die Wache pfeift ein Lied|während|sie auf der Mauer steht|ob|dass
  Der Bote reitet die ganze Nacht|damit|der Brief pünktlich ankommt|ob|dass
  Die Heilerin hilft dem Ork|obwohl|er ihr Feind ist|ob|damit
  Die Späherin meldet|dass|die Orks näher kommen|damit|obwohl
  Das Fest beginnt|sobald|alle Gäste da sind|ob|dass`, ['haupt', 'konj', 'rest', 'f1', 'f2']);
export const KONJ_SINN = {
  weil: 'nennt einen Grund', obwohl: 'nennt einen Gegengrund', damit: 'nennt ein Ziel', nachdem: 'sagt, was vorher geschah', ob: 'leitet eine indirekte Frage ein',
  bevor: 'sagt, was danach geschieht', wenn: 'nennt eine Bedingung', während: 'sagt, was gleichzeitig geschieht', dass: 'steht oft nach Verben wie melden, sagen oder glauben', sobald: 'nennt einen Zeitpunkt',
};
export const KOMMA = zeilen(`
  Weil der Nebel dicht ist, warten die Reiter.
  Die Wache, die auf der Mauer steht, ruft laut.
  Ich glaube, dass der Drache schläft.
  Als die Sonne aufging, brachen wir auf.
  Borga weiß, wo der Schlüssel liegt.
  Wenn der Troll schläft, schleichen wir vorbei.
  Der Weg, den Eadrun kennt, ist kürzer.
  Theron fragt, ob noch Suppe da ist.
  Obwohl die Brücke wackelt, gehen wir hinüber.
  Das Buch, das du suchst, liegt im Turm.
  Wir warten, bis der Regen aufhört.
  Nachdem die Orks geflohen sind, feiert das Dorf.`);
// j: In der Lücke steht ein Komma, n: kein Komma
export const KOMMA_LUECKE = tabelle(`
  Die Wache ruft___ weil sie Rauch sieht.|j|Mit „weil“ beginnt ein Nebensatz.
  Borga schmiedet___ und singt dabei.|n|Vor „und“ steht hier kein Komma: Beide Verben haben dasselbe Subjekt.
  Der Troll schläft___ aber der Drache ist wach.|j|Vor „aber“ steht ein Komma.
  Wir nehmen Brot___ und Käse mit.|n|In einer Aufzählung ersetzt „und“ das Komma.
  Ich hoffe___ dass die Mauer hält.|j|Mit „dass“ beginnt ein Nebensatz.
  Nach dem langen Marsch___ ruhen die Reiter.|n|„Nach dem langen Marsch“ ist ein Satzglied ohne Verb, kein Nebensatz.
  Wenn es dunkel wird___ schließen die Tore.|j|Der Nebensatz mit „wenn“ ist hier zu Ende.
  Wegen des starken Regens___ bleibt die Brücke gesperrt.|n|„Wegen des starken Regens“ ist ein Satzglied ohne Verb, kein Nebensatz.
  Die Eule kennt einen Weg___ den sonst niemand kennt.|j|Hier beginnt ein Relativsatz.
  Eadrun ist schneller___ als der Wind.|n|Nach „als“ folgt nur ein Vergleich ohne Verb.
  Eadrun ist schneller___ als alle dachten.|j|Nach „als“ folgt ein Nebensatz mit dem Verb „dachten“.
  Eadrun sattelt das Pferd___ um nach Norden zu reiten.|j|Mit „um“ beginnt eine Infinitivgruppe. Man trennt sie mit Komma ab.
  Die Wache hat vergessen___ das Tor zu schließen.|j|„Das Tor zu schließen“ ist eine Infinitivgruppe. Man trennt sie mit Komma ab.
  Theron___ der alte Zauberer, schweigt.|j|Hier beginnt eine Apposition. Sie steht zwischen zwei Kommas.
  Trotz der Kälte___ schlafen die Zwerge draußen.|n|„Trotz der Kälte“ ist ein Satzglied ohne Verb, kein Nebensatz.
  Wir nehmen entweder das Boot___ oder die Brücke.|n|Verbindet „entweder … oder“ nur Satzteile, steht kein Komma.
  Kommst du mit___ Borga?|j|Die Anrede trennt man mit einem Komma ab.
  Die Brücke ist nicht alt___ sondern neu.|j|Vor „sondern“ steht immer ein Komma.
  Während des Essens___ erzählt die Wirtin Geschichten.|n|„Während des Essens“ ist ein Satzglied ohne Verb, kein Nebensatz.
  Der Ork ist so stark___ wie ein Bär.|n|Nach „wie“ folgt nur ein Vergleich ohne Verb.`, ['satz', 'komma', 'merke']);

// Adverbiale Bestimmungen. Satzglieder durch | getrennt, T: Zeit, L: Ort, M: Art und Weise, K: Grund
export const ADV = {
  T: { name: 'temporal (Zeit)', kurz: 'Zeit', frage: 'Wann? Wie lange?', der: 'der Zeit' },
  L: { name: 'lokal (Ort)', kurz: 'Ort', frage: 'Wo? Wohin? Woher?', der: 'des Ortes' },
  M: { name: 'modal (Art und Weise)', kurz: 'Art und Weise', frage: 'Wie? Auf welche Weise?', der: 'der Art und Weise' },
  K: { name: 'kausal (Grund)', kurz: 'Grund', frage: 'Warum? Weshalb?', der: 'des Grundes' },
};
export const ADV_SAETZE = zeilen(`
  Borga|schmiedet|T:am Abend|einen Helm
  Die Wache|steht|T:seit dem Morgen|L:auf der Mauer
  Eadrun|reitet|M:in vollem Galopp|L:über die Wiese
  Theron|liest|L:in der Bibliothek|ein altes Buch
  K:Wegen des Sturms|bleiben|die Schiffe|L:im Hafen
  Die Zwerge|graben|M:mit großer Geduld|einen Gang
  T:Nach dem Kampf|ruhen|die Reiter|L:am Feuer
  Faelith|schleicht|M:lautlos|L:durch den Wald
  K:Vor Angst|zittert|der kleine Ork
  Der Bote|kommt|T:kurz vor Mitternacht|L:aus dem Dorf
  K:Aus Neugier|öffnet|die Späherin|die Truhe
  Die Köchin|schneidet|M:sehr sorgfältig|das Gemüse
  T:Jeden Morgen|füttert|die Hirtin|L:im Hof|die Pferde
  Der Drache|schläft|T:seit hundert Jahren|L:unter dem Berg
  Die Händlerin|verkauft|M:mit einem Lächeln|ihre Äpfel
  Der Adler|kreist|M:ruhig|L:über dem Tal
  T:Im Winter|gefriert|der See
  K:Aus Dankbarkeit|schenkt|der König|den Kindern|einen Kuchen
  Die Orks|fliehen|M:in großer Eile|L:in die Berge
  T:Zwei Tage lang|suchen|die Zwerge|L:im Stollen|den Schlüssel
  K:Wegen des Nebels|verfehlt|der Bote|den Weg
  Die Elfe|singt|T:nach dem Essen|M:mit leiser Stimme|ein Lied`)
  .map((z) => z.split('|').map((g) => (/^[TLMK]:/.test(g) ? { art: g[0], text: g.slice(2) } : { text: g })));
export const ADV_KARTEN = {
  T: ['am frühen Morgen', 'nach dem Kampf', 'seit gestern', 'zwei Tage lang', 'im Winter'],
  L: ['hinter der Mauer', 'im tiefen Wald', 'auf dem Turm', 'aus dem Dorf', 'in die Mine'],
  M: ['mit großer Mühe', 'ganz leise', 'ohne Eile', 'in vollem Galopp', 'sehr sorgfältig'],
  K: ['wegen des Regens', 'aus Neugier', 'vor Angst', 'wegen der Orks', 'aus Dankbarkeit'],
};

// Attribute. Das Attribut steht in {…}, danach das Nomen, zu dem es gehört
export const ATTR = { A: 'Adjektivattribut', G: 'Genitivattribut', P: 'präpositionales Attribut', R: 'Relativsatz', X: 'Apposition' };
export const ATTR_WIE = {
  A: 'Ein Adjektiv steht vor dem Nomen: ein Adjektivattribut.',
  G: 'Es steht im Genitiv und antwortet auf „Wessen?“: ein Genitivattribut.',
  P: 'Es beginnt mit einer Präposition: ein präpositionales Attribut.',
  R: 'Es ist ein Nebensatz mit einem Relativpronomen: ein Relativsatz.',
  X: 'Ein anderes Nomen erklärt das Nomen, eingeschoben zwischen zwei Kommas: eine Apposition.',
};
export const ATTR_SAETZE = tabelle(`
  A|Der {alte} Turm steht am Fluss.|Turm
  A|Borga trägt einen {schweren} Hammer.|Hammer
  A|Die {mutige} Reiterin überquert die Brücke.|Reiterin
  A|In der Mine liegt ein {blauer} Kristall.|Kristall
  A|Theron sucht seine {verlorene} Karte.|Karte
  A|Der {müde} Bote klopft an das Tor.|Bote
  G|Der Schlüssel {des Königs} ist verschwunden.|Schlüssel
  G|Das Dach {der Mühle} ist undicht.|Dach
  G|Die Stimme {der Sängerin} klingt sanft.|Stimme
  G|Der Bart {des Zwerges} reicht bis zum Boden.|Bart
  G|Die Schuppen {des Drachen} glänzen golden.|Schuppen
  G|Das Fell {des Fuchses} ist ganz weich.|Fell
  P|Die Brücke {über den Fluss} ist alt.|Brücke
  P|Das Mädchen {aus dem Nachbardorf} kennt den Weg.|Mädchen
  P|Die Truhe {unter der Treppe} ist leer.|Truhe
  P|Der Brief {an die Königin} ist versiegelt.|Brief
  P|Die Suppe {ohne Salz} schmeckt niemandem.|Suppe
  P|Der Ritter {mit dem Banner} reitet voran.|Ritter
  R|Das Schwert, {das im Stein steckt}, gehört niemandem.|Schwert
  R|Der Zwerg, {der die Laterne trägt}, geht voran.|Zwerg
  R|Die Burg, {die auf dem Hügel steht}, ist sehr alt.|Burg
  R|Die Kinder, {denen die Heilerin hilft}, lachen wieder.|Kinder
  R|Der Weg, {den Eadrun kennt}, ist kürzer.|Weg
  X|Borga, {die beste Schmiedin}, repariert das Tor.|Borga
  X|Der Fuchs, {ein schlaues Tier}, findet den Ausgang.|Fuchs
  X|Theron, {der alte Zauberer}, schweigt.|Theron
  X|Kleinwurzel, {das Dorf am Bach}, feiert ein Fest.|Kleinwurzel`, ['art', 'satz', 'nomen']);
export const MIT_ATTR = ['der alte Turm', 'das Dach der Mühle', 'die Suppe ohne Salz', 'ein blauer Kristall', 'der Bart des Zwerges', 'die Brücke am Fluss'];
export const OHNE_ATTR = ['der Turm', 'die Reiterin', 'ein Hammer', 'das Tor', 'die Burg', 'ein Bote'];
export const ATTR_KARTEN = {
  A: ['der alte Turm', 'ein blauer Kristall', 'die mutige Reiterin', 'dichter Nebel'],
  G: ['der Helm des Königs', 'das Dach der Mühle', 'der Bart des Zwerges', 'das Fell des Fuchses'],
  P: ['der Turm am Fluss', 'das Haus im Wald', 'die Suppe ohne Salz', 'die Truhe im Keller'],
};
// a: Attribut (np: Nomen, zu dem es gehört), v: adverbiale Bestimmung
export const ATTR_ADV = tabelle(`
  a|Der Turm {am Fluss} stürzt ein.|Der Turm
  v|Eadrun rastet {am Fluss}.|
  a|Die Wache {auf der Mauer} gähnt.|Die Wache
  v|Die Wache steht {auf der Mauer}.|
  a|Der Händler {aus dem Süden} bringt Gewürze.|Der Händler
  v|Der Händler kommt {aus dem Süden}.|
  a|Das Buch {auf dem Tisch} ist alt.|Das Buch
  v|Das Buch liegt {auf dem Tisch}.|
  a|Die Truhe {im Keller} ist leer.|Die Truhe
  v|Die Truhe steht {im Keller}.|`, ['art', 'satz', 'np']);
export const RELATIV = tabelle(`
  Das Schwert, ___ im Stein steckt, gehört niemandem.|das|dass|dem
  Der Zwerg, ___ die Laterne trägt, geht voran.|der|den|dem
  Die Kinder, ___ die Heilerin hilft, lachen wieder.|denen|den|deren
  Der Weg, ___ Eadrun kennt, ist kürzer.|den|der|dem
  Die Burg, ___ auf dem Hügel steht, ist sehr alt.|die|der|das
  Der Ork, ___ der Helm gehört, sucht ihn überall.|dem|den|der
  Der Zauberer, ___ Stab zerbrochen ist, flucht.|dessen|dem|deren
  Der Turm, in ___ das Licht brennt, gehört einer Hexe.|dem|den|der
  Die Mine, durch ___ wir gehen, ist verlassen.|die|der|den
  Die Freunde, mit ___ Borga reist, sind mutig.|denen|den|die
  Die Elfe, ___ Lied alle kennen, verlässt den Wald.|deren|dessen|der
  Der Drache, ___ die Zwerge fürchten, schläft.|den|dem|der
  Das Dorf, aus ___ der Bote kommt, liegt am Meer.|dem|das|den
  Das Pferd, ___ Eadrun reitet, ist schnell.|das|dass|dem`, ['satz', 'r', 'f1', 'f2']);

// Zeitenfolge
export const ZEITFOLGE = tabelle(`
  Nachdem die Zwerge gegessen ___, gingen sie in die Mine.|hatten|haben|waren
  Nachdem der Drache eingeschlafen ___, schlichen wir vorbei.|war|ist|hatte
  Bis morgen ___ die Boten das Dorf erreicht haben.|werden|wurden|sind
  Bevor die Sonne aufging, ___ Eadrun schon losgeritten.|war|ist|hatte
  Als wir ankamen, ___ die Orks die Brücke schon zerstört.|hatten|haben|waren
  In hundert Jahren ___ niemand mehr von der Schlacht sprechen.|wird|wurde|ist
  Theron war müde, weil er die ganze Nacht gelesen ___.|hatte|hat|war
  Sobald der Regen aufgehört ___, brachen sie auf.|hatte|hat|war
  Nachdem die Wache das Tor geöffnet hat, ___ die Händler in die Stadt.|gehen|gingen|gegangen
  Der Bote war erschöpft, weil er zu schnell gelaufen ___.|war|ist|hatte
  Morgen um diese Zeit ___ wir das Gebirge überquert haben.|werden|wurden|sind
  Bis zum Abend ___ Borga den Helm fertiggestellt haben.|wird|wurde|hat`, ['satz', 'r', 'f1', 'f2']);

// Verben mit zwei Reihen von Formen: etwas hängen (hängte), irgendwo hängen (hing)
export const VERBPAARE = tabelle(`
  Borga ___ gestern den Helm an den Haken.|hängte|hing|hang|Jemand hängt etwas auf: hängte, gehängt.
  Der Helm ___ gestern am Haken.|hing|hängte|hang|Etwas hängt irgendwo: hing, gehangen.
  Das Feuer ___ mitten in der Nacht.|erlosch|löschte|erlöschte|Das Feuer geht von selbst aus: erlosch, erloschen.
  Die Wache ___ gestern das Feuer.|löschte|erlosch|losch|Jemand löscht etwas: löschte, gelöscht.
  Der Ork ___ gestern vor der Eule.|erschrak|erschreckte|erschrakte|Man erschrickt selbst: erschrak, erschrocken.
  Die Eule ___ gestern den Ork.|erschreckte|erschrak|erschrakte|Man erschreckt einen anderen: erschreckte, erschreckt.
  Die Künstlerin ___ damals ein großes Werk.|schuf|schaffte|schuff|„Schaffen“ heißt hier „neu gestalten“: schuf, geschaffen.
  Der Bote ___ den Weg gestern in zwei Stunden.|schaffte|schuf|schafft|„Schaffen“ heißt hier „fertig werden“: schaffte, geschafft.
  Der Brief ___ gestern auf dem Tisch.|lag|legte|liegte|Etwas liegt irgendwo: lag, gelegen.
  Theron ___ den Brief gestern auf den Tisch.|legte|lag|liegte|Jemand legt etwas hin: legte, gelegt.
  Das Schiff ___ damals im Sturm.|sank|senkte|sinkte|Etwas sinkt: sank, gesunken.
  Der Ritter ___ gestern die Lanze.|senkte|sank|sinkte|Jemand senkt etwas: senkte, gesenkt.`, ['satz', 'r', 'f1', 'f2', 'merke']);
// Präpositionalobjekt (o, mit Verb und fester Präposition) oder adverbiale Bestimmung (a, mit Tauschprobe)
export const PRAEP_OBJEKT = tabelle(`
  o|Theron wartet {auf den Boten}.|warten auf
  a|Theron wartet {auf der Mauer}.|auf der Mauer, hinter der Mauer
  o|Eadrun denkt {an ihr Pferd}.|denken an
  a|Das Seil hängt {an der Wand}.|an der Wand, neben der Wand
  o|Borga freut sich {über das Lob}.|sich freuen über
  a|Der Adler kreist {über dem Tal}.|über dem Tal, in dem Tal
  o|Die Zwerge streiten {um das Gold}.|streiten um
  a|Die Kinder laufen {um den Brunnen}.|um den Brunnen, zu dem Brunnen
  o|Der Ork fürchtet sich {vor der Eule}.|sich fürchten vor
  a|Der Ork schläft {vor der Höhle}.|vor der Höhle, in der Höhle
  o|Die Elfen glauben {an den alten Zauber}.|glauben an
  a|Der Bote kommt {nach dem Essen}.|nach dem Essen, vor dem Essen
  o|Der Riese fragt {nach dem Weg}.|fragen nach
  a|Die Katze schläft {auf dem Ofen}.|auf dem Ofen, unter dem Ofen
  o|Der König verlässt sich {auf die Wache}.|sich verlassen auf
  a|Die Boten treffen sich {in der Mühle}.|in der Mühle, vor der Mühle
  o|Faelith kümmert sich {um den Verletzten}.|sich kümmern um`, ['art', 'satz', 'probe']);
