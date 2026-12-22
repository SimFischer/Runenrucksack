// Wörter und Sätze für Klasse 5 und 6 auf Gymnasialniveau (klasse5.js, themen.js). Alle Sätze sind von Hand geschrieben.
// Maßstab: Fachanforderungen Deutsch SH (Jahrgang 5/6) und die Unterrichtsreihe „Wortarten und Satzglieder“. Der
// Rechtschreib-Grundwortschatz SH gilt für Klasse 1 bis 4: Seine Wörter werden vorausgesetzt, hier stehen schwierigere.
// Eine Zeile je Aufgabe, Spalten durch | getrennt.
const zeilen = (text) => text.trim().split('\n').map((z) => z.trim());
const tabelle = (text, felder) => zeilen(text).map((z) => Object.fromEntries(z.split('|').map((w, i) => [felder[i], w])));

// ---------- Artikel ----------
// Nachsilben verraten das Genus. Endung, Artikel, Wörter; „ausnahme“: merken
export const NACHSILBEN = tabelle(`
  -ung|die|Hoffnung Rettung Belohnung Entdeckung Verteidigung Versammlung
  -heit|die|Dunkelheit Weisheit Freiheit Gesundheit Vergangenheit
  -keit|die|Tapferkeit Müdigkeit Einsamkeit Geschwindigkeit Dankbarkeit
  -schaft|die|Freundschaft Gesellschaft Landschaft Botschaft Wissenschaft
  -ion|die|Expedition Tradition Konzentration Information
  -tät|die|Qualität Rarität Elektrizität Realität
  -ling|der|Feigling Häuptling Lehrling Schmetterling Eindringling Säugling Schützling Sperling
  -ment|das|Instrument Dokument Pergament Experiment Element Argument
  -chen|das|Kästchen Glöckchen Fläschchen Veilchen Kaninchen
  -nis|das|Geheimnis Hindernis Gefängnis Ergebnis Bündnis Verständnis
  -tum|das|Eigentum Altertum Wachstum
  -nis|die|Finsternis Wildnis Erlaubnis|ausnahme
  -tum|der|Reichtum Irrtum|ausnahme
`, ['endung', 'artikel', 'woerter', 'ausnahme']).flatMap((z) => z.woerter.split(' ').map((wort) => ({ wort, artikel: z.artikel, endung: z.endung, ausnahme: !!z.ausnahme })));

export const KOMPOSITA_SCHWER = tabelle(`
  Schatzkammerschlüssel|der|Schlüssel
  Winterwanderung|die|Wanderung
  Freundschaftsbündnis|das|Bündnis
  Königsgeheimnis|das|Geheimnis
  Glockenschlag|der|Schlag
  Handelsgesellschaft|die|Gesellschaft
  Waffenstillstand|der|Stillstand
  Heldengedicht|das|Gedicht
  Reisegepäck|das|Gepäck
  Morgendämmerung|die|Dämmerung
  Zauberlehrling|der|Lehrling
  Ritterrüstung|die|Rüstung
  Wetterumschwung|der|Umschwung
  Goldgräberlager|das|Lager
  Sonnenuntergang|der|Untergang
  Ratsversammlung|die|Versammlung
  Schiffsunglück|das|Unglück
  Eisengitter|das|Gitter
  Festungsmauer|die|Mauer
  Bergwerksstollen|der|Stollen
  Drachengebrüll|das|Gebrüll
  Grenzbefestigung|die|Befestigung
`, ['wort', 'artikel', 'grundwort']);

// ---------- Mehrzahl ----------
// Artikel und Wort, Plural, zwei falsche Formen, Regel
export const PLURAL_2 = tabelle(`
  das|Bündnis|Bündnisse|Bündnise|Bündnissen|mehrzahl-nis
  das|Hindernis|Hindernisse|Hindernise|Hindernissen|mehrzahl-nis
  das|Geheimnis|Geheimnisse|Geheimnise|Geheimnissen|mehrzahl-nis
  das|Kloster|Klöster|Klosters|Klostern|mehrzahl-umlaut
  der|Mangel|Mängel|Mangeln|Mangels|mehrzahl-umlaut
  der|Schaden|Schäden|Schadens|Schaden|mehrzahl-umlaut
  der|Faden|Fäden|Fadens|Faden|mehrzahl-umlaut
  der|Graben|Gräben|Grabens|Graben|mehrzahl-umlaut
  die|Kunst|Künste|Kunsten|Künsten|mehrzahl-umlaut
  die|Macht|Mächte|Machten|Mächten|mehrzahl-umlaut
  die|Faust|Fäuste|Fausten|Fäusten|mehrzahl-umlaut
  die|Gruft|Grüfte|Gruften|Grüften|mehrzahl-umlaut
  die|Schlucht|Schluchten|Schlüchte|Schluchte|mehrzahl-en
  die|Burg|Burgen|Bürge|Bürger|mehrzahl-en
  das|Gespenst|Gespenster|Gespenste|Gespensten|mehrzahl-er
  das|Schwert|Schwerter|Schwerte|Schwerten|mehrzahl-er
  der|Irrtum|Irrtümer|Irrtums|Irrtume|mehrzahl-er
  der|Reichtum|Reichtümer|Reichtums|Reichtume|mehrzahl-er
  der|Muskel|Muskeln|Muskel|Müskel|mehrzahl-n
  der|Stachel|Stacheln|Stachel|Stächel|mehrzahl-n
  der|Splitter|Splitter|Splittern|Splitters|mehrzahl-gleich
  das|Gebirge|Gebirge|Gebirgen|Gebirges|mehrzahl-gleich
  der|Fürst|Fürsten|Fürste|Fürster|mehrzahl-en
  der|Strahl|Strahlen|Strähle|Strahle|mehrzahl-en
  die|Heldin|Heldinnen|Heldinen|Heldins|mehrzahl-in
`, ['artikel', 'wort', 'plural', 'f1', 'f2', 'regel']);
// Fremdwörter; auch: weitere richtige Formen (nur beim Eintippen)
export const PLURAL_3 = tabelle(`
  das|Museum|Museen|Museums|Museume|
  das|Album|Alben|Albume|Albumen|Albums
  der|Atlas|Atlanten|Atlase|Atlanti|Atlasse
  das|Lexikon|Lexika|Lexikas|Lexikone|Lexiken
  das|Thema|Themen|Themas|Themens|Themata
  der|Globus|Globen|Globuse|Globi|Globusse
  der|Kaktus|Kakteen|Kaktuse|Kakti|Kaktusse
  das|Datum|Daten|Datums|Datume|
  das|Zentrum|Zentren|Zentrums|Zentrume|
  das|Aquarium|Aquarien|Aquariums|Aquariume|
  der|Rhythmus|Rhythmen|Rhythmuse|Rhythmi|
  das|Material|Materialien|Materials|Materiale|
  das|Stadion|Stadien|Stadions|Stadione|
  das|Drama|Dramen|Dramas|Dramata|
  die|Firma|Firmen|Firmas|Firmata|
  das|Gymnasium|Gymnasien|Gymnasiums|Gymnasiume|
  das|Medium|Medien|Mediums|Mediume|
  die|Villa|Villen|Villas|Villens|
`, ['artikel', 'wort', 'plural', 'f1', 'f2', 'auch']);
// Ein Wort, zwei Bedeutungen, zwei Plurale
export const PLURAL_DOPPELT = tabelle(`
  Bank|Rund um den Marktplatz stehen hölzerne ___.|Bänke|Banken|Bänke zum Sitzen, Banken für das Geld
  Bank|In großen Städten verwahren ___ das Geld.|Banken|Bänke|Bänke zum Sitzen, Banken für das Geld
  Strauß|Die Gärtnerin bindet aus Rosen bunte ___.|Sträuße|Strauße|Sträuße aus Blumen, Strauße sind Vögel
  Strauß|In der Steppe rennen ___ schneller als Pferde.|Strauße|Sträuße|Sträuße aus Blumen, Strauße sind Vögel
  Mutter|Die ___ warten am Tor auf ihre Kinder.|Mütter|Muttern|Mütter haben Kinder, Muttern gehören zu Schrauben
  Mutter|Zu den Schrauben fehlen dem Schmied die passenden ___.|Muttern|Mütter|Mütter haben Kinder, Muttern gehören zu Schrauben
  Wort|Im Wörterbuch stehen die ___ nach dem Alphabet.|Wörter|Worte|einzelne Wörter, aber Worte für etwas Gesagtes
  Wort|Der König sprach zum Abschied bewegende ___.|Worte|Wörter|einzelne Wörter, aber Worte für etwas Gesagtes
`, ['wort', 'satz', 'richtig', 'falsch', 'merke']);

// ---------- Wortarten: Wort/Kürzel. N Nomen, V Verb, A Adjektiv, R Artikel, F Pronomen, P Präposition, K Konjunktion, D Adverb ----------
export const WORTARTEN_SAETZE = zeilen(`
  Gestern/D fand/V unser/F Späher/N eine/R verborgene/A Höhle/N hinter/P dem/R Wasserfall/N
  Die/R Zwerge/N arbeiten/V nachts/D und/K schlafen/V tagsüber/D
  Wir/F warten/V hier/D auf/P die/R mutige/A Ritterin/N
  Der/R Bote/N ritt/V sofort/D nach/P Hause/N aber/K niemand/F glaubte/V ihm/F
  Bald/D öffnet/V der/R Wächter/N das/R schwere/A Tor/N für/P uns/F
  Ich/F suche/V überall/D nach/P meinem/F alten/A Kompass/N
  Dort/D oben/D kreist/V ein/R gewaltiger/A Adler/N über/P der/R Schlucht/N
  Sie/F vertraut/V niemandem/F denn/K die/R Gefahr/N ist/V groß/A
  Manchmal/D leuchten/V die/R Runen/N ohne/P einen/R erkennbaren/A Grund/N
  Mit/P großer/A Geduld/N repariert/V er/F heute/D den/R zerbrochenen/A Schild/N
  Unser/F Proviant/N ist/V leider/D knapp/A und/K der/R Weg/N ist/V lang/A
  Zwischen/P den/R Felsen/N lauert/V vielleicht/D ein/R hungriger/A Wolf/N
  Der/R listige/A Kobold/N versteckte/V sich/F damals/D unter/P der/R Brücke/N
  Oft/D erzählt/V uns/F die/R Eule/N von/P vergessenen/A Königreichen/N
  Diese/F Festung/N ist/V uralt/A oder/K sogar/D verzaubert/A
  Morgen/D überqueren/V wir/F mit/P unseren/F Pferden/N das/R Gebirge/N
`).map((z) => z.split(' ').map((w) => { const [wort, art] = w.split('/'); return { wort, art }; }))
  // Komma vor „aber“ und „denn“: gehört zum Wort davor
  .map((s) => s.map((w, i) => ({ ...w, wort: ['aber', 'denn'].includes(s[i + 1]?.wort) ? w.wort + ',' : w.wort })));

// ---------- Groß- und Kleinschreibung ----------
export const GROSS_SAETZE = zeilen(`
  Der Mut der jungen Ritterin rettete das ganze Dorf
  Aus Angst vor der Dunkelheit zündete der Lehrling eine Kerze an
  Nach langer Wanderung sahen die Gefährten endlich das ferne Gebirge
  In seiner Jugend hatte der alte König viele Abenteuer erlebt
  Die Stille im verlassenen Bergwerk machte den Zwergen Sorgen
  Mit großer Freude nahm die Hirtin das wertvolle Geschenk an
  Der kluge Rat der Eule brachte uns auf eine gute Idee
  Wegen der Kälte trugen alle Wachen dicke Mäntel
  Zum Glück hatte niemand den lauten Streit gehört
  Ohne Geduld und Ausdauer gelingt keinem Schmied eine gute Klinge
  Das Geheimnis der leuchtenden Runen kennt nur ein alter Zauberer
  Vor lauter Hunger vergaßen die Kobolde ihre Höflichkeit
  Im Frühling kehrt das Leben in die verschneiten Täler zurück
  Seine Neugier führte den kleinen Igel in große Gefahr
`);
// v: Verb als Nomen, a: Adjektiv als Nomen, z: Zeitangabe, k: bleibt klein
export const GROSS_LUECKEN = tabelle(`
  Der Bote brachte leider nichts ___.|Neues|a
  In der Höhle funkelte etwas ___.|Goldenes|a
  Zum Abschied wünschten sie uns alles ___.|Gute|a
  Auf der Reise haben wir viel ___ erlebt.|Spannendes|a
  Über den Drachen hört man wenig ___.|Erfreuliches|a
  Im ___ sieht die Eule besser als wir.|Dunkeln|a
  Das ___ an der Reise war der Schneesturm.|Schlimmste|a
  Beim ___ durch den Wald müssen wir leise sein.|Wandern|v
  Nach langem ___ fanden sie den Eingang.|Suchen|v
  Das laute ___ der Orks weckte das ganze Dorf.|Brüllen|v
  Vom vielen ___ taten den Zwergen die Arme weh.|Graben|v
  Zum ___ brauchen wir trockenes Holz.|Heizen|v
  Ohne ___ stürmte die Ritterin los.|Zögern|v
  Sein ständiges ___ störte die anderen.|Jammern|v
  Am ___ sitzen alle zusammen am Feuer.|Abend|z
  Wir treffen uns heute ___ am Brunnen.|Abend|z
  Eines ___ stand ein Fremder vor dem Tor.|Morgens|z
  Die Wachen stehen ___ auf der Mauer.|nachts|z
  Der Müller steht ___ sehr früh auf.|morgens|z
  Sehr geehrter Herr Burgvogt, ich danke ___ für die Einladung.|Ihnen|p
  Sehr geehrte Frau Borga, darf ich ___ um Hilfe bitten?|Sie|p
  Sehr geehrter Herr Fenwick, ___ Brief hat mich sehr gefreut.|Ihr|p
  Sehr geehrte Frau Wirtin, haben ___ meinen Brief erhalten?|Sie|p
  Sehr geehrter Herr Schmied, die Zwerge grüßen Sie, weil ___ Ihre Arbeit bewundern.|sie|p
  Sehr geehrte Frau Königin, die Kinder staunten, als ich ___ von Ihrem Schloss erzählte.|ihnen|p
  Das Gasthaus öffnet erst ___.|abends|z
  Mir gefällt die rote Fahne besser als die ___.|blaue|k
  Von allen Riesen ist dieser am ___.|stärksten|k
  Morgen wollen wir zum See ___.|wandern|k
  Der alte Zwerg kann wunderbar ___.|singen|k
  Die ___ Rüstung gehört der Königin.|silberne|k
`, ['satz', 'richtig', 'art']);
export const GROSS_MERKE = {
  p: 'Die höfliche Anrede „Sie“, „Ihnen“, „Ihr“ schreibt man groß. Schreibst du über andere Personen, bleiben „sie“ und „ihnen“ klein.',
  v: 'Vor dem Verb steht ein Artikel, ein Pronomen, ein Adjektiv oder eine Präposition: Es ist hier ein Nomen.',
  a: 'Nach etwas, nichts, viel, wenig und alles und nach einem Artikel wird das Adjektiv zum Nomen.',
  z: 'Tageszeiten nach „am“, „eines“ oder „heute“ schreibt man groß. Mit -s am Ende und ohne Artikel schreibt man sie klein: abends, nachts.',
  k: 'Das Wort bleibt ein Verb oder ein Adjektiv. Ein Adjektiv bleibt auch dann klein, wenn das Nomen dazu schon genannt ist.',
};

// ---------- Verben ----------
export const IMPERATIV = tabelle(`
  lesen|Lies|Lese|Liest|___ den Brief noch einmal genau!
  nehmen|Nimm|Nehme|Nimmst|___ unbedingt den Schild mit!
  geben|Gib|Gebe|Gibst|___ dem Pferd frisches Wasser!
  werfen|Wirf|Werfe|Wirfst|___ mir das Seil herüber!
  helfen|Hilf|Helfe|Hilfst|___ dem verletzten Zwerg!
  essen|Iss|Esse|Isst|___ nicht von den roten Beeren!
  sprechen|Sprich|Spreche|Sprichst|___ den Zauberspruch deutlich!
  sehen|Sieh|Sehe|Siehst|___ dir diese Spuren an!
  vergessen|Vergiss|Vergesse|Vergisst|___ den Schlüssel nicht!
  treffen|Triff|Treffe|Triffst|___ mich um Mitternacht am Brunnen!
  brechen|Brich|Breche|Brichst|___ das Siegel erst zu Hause!
  messen|Miss|Messe|Misst|___ die Breite des Grabens!
  versprechen|Versprich|Verspreche|Versprichst|___ mir, dass du vorsichtig bist!
  empfehlen|Empfiehl|Empfehle|Empfiehlst|___ mir ein gutes Buch!
`, ['inf', 'richtig', 'f1', 'f2', 'satz']);
// *finites Verb* und _infinites Verb_
export const FINIT = zeilen(`
  Der Lehrling *möchte* heute länger _aufbleiben_
  Eadrun *hat* den Brief _gelesen_
  Morgen *werden* wir das Gebirge _überqueren_
  Du *darfst* die Truhe nicht _öffnen_
  Der König *ist* in die Schlacht _geritten_
  Nach dem Kampf *sollst* du dich _ausruhen_
  Borga *hat* _versprochen_, mir zu _helfen_
  Die Zwerge *haben* _beschlossen_, tiefer zu _graben_
  Hier *kann* niemand den Eingang _finden_
  Die Wachen *mussten* die ganze Nacht _wachen_
  Ich *habe* die Antwort leider _vergessen_
  Gleich *wird* der Drache _erwachen_
  *Willst* du mit uns _kommen_
  Der Bote *war* schon früh _aufgebrochen_
  Der Kobold *versucht*, den Ring zu _stehlen_
  Ihr *müsst* den Pfad im Nebel _suchen_
  Gestern *sind* die Schwalben _zurückgekehrt_
`);
export const PERSON_SCHWER = tabelle(`
  du|laden|lädst
  er|raten|rät
  du|halten|hältst
  er|gelten|gilt
  du|treten|trittst
  er|empfehlen|empfiehlt
  du|stehlen|stiehlst
  er|befehlen|befiehlt
  du|waschen|wäschst
  er|stoßen|stößt
  du|blasen|bläst
  er|verderben|verdirbt
  er|schmelzen|schmilzt
  du|verlassen|verlässt
  du|wissen|weißt
  er|graben|gräbt
  du|vergessen|vergisst
  er|werden|wird
  du|werden|wirst
  du|messen|misst
  er|schelten|schilt
`, ['person', 'inf', 'form']);

// ---------- Steigerung ----------
export const ALS_WIE = tabelle(`
  Der Riese ist größer ___ der Turm.|als
  Der Zwerg ist genauso stark ___ der Ork.|wie
  Heute ist es kälter ___ gestern.|als
  Die Eule sieht nachts besser ___ wir.|als
  Das Pony läuft fast so schnell ___ das Pferd.|wie
  Der Pfad war länger, ___ wir gedacht hatten.|als
  Der Ring ist doppelt so teuer ___ die Kette.|wie
  Niemand schmiedet schönere Schwerter ___ Borga.|als
  Der Fuchs ist ebenso schlau ___ die Eule.|wie
  Der Berg ist nicht so hoch ___ sein Nachbar.|wie
  Der Fluss ist tiefer ___ der See.|als
  Das zweite Rätsel war schwieriger ___ das erste.|als
`, ['satz', 'richtig']);
export const ADJEKTIV_ENDUNG = tabelle(`
  Der Ritter kämpft mit einem ___ Schwert.|scharf|scharfen|scharfem|scharfes
  Bei ___ Wetter bleiben die Zwerge im Berg.|schlecht|schlechtem|schlechten|schlechter
  Die Königin vertraut ihrer ___ Ritterin.|treu|treuen|treuer|treue
  Wir suchen einen ___ Weg durch das Moor.|sicher|sicheren|sicherer|sicherem
  Auf dem ___ Turm schläft ein Drache.|hoch|hohen|hochen|hohem
  Der Zauberer trinkt gern ___ Tee.|heiß|heißen|heißer|heißem
  Das Haus des ___ Müllers steht am Bach.|alt|alten|altes|alter
  Der Wirt bringt uns ___ Brot.|frisch|frisches|frischen|frischem
  Mit ___ Mut trat das Kind vor den Riesen.|groß|großem|großen|großer
  Sie folgten den ___ Spuren im Schnee.|tief|tiefen|tiefe|tiefem
  Nach einer ___ Nacht ging endlich die Sonne auf.|dunkel|dunklen|dunkler|dunkle
  Das ist die Höhle eines ___ Bären.|wild|wilden|wildes|wilder
`, ['satz', 'pos', 'richtig', 'f1', 'f2']);
export const STEIGERN_SCHWER = tabelle(`
  dunkel|dunkler|dunkelsten
  teuer|teurer|teuersten
  edel|edler|edelsten
  sauer|saurer|sauersten
  nah|näher|nächsten
  hoch|höher|höchsten
  gern|lieber|liebsten
  viel|mehr|meisten
  gut|besser|besten
  heiß|heißer|heißesten
  hart|härter|härtesten
  kurz|kürzer|kürzesten
  groß|größer|größten
  klug|klüger|klügsten
`, ['pos', 'komp', 'sup']);

// ---------- Komposita: erster Teil als Wort, Wortart des ersten Teils ----------
export const KOMPOSITA_ARTEN = tabelle(`
  Schreibtisch|schreiben|V
  Wanderweg|wandern|V
  Schleifstein|schleifen|V
  Rennpferd|rennen|V
  Brennholz|brennen|V
  Trinkhorn|trinken|V
  Kochlöffel|kochen|V
  Reitstall|reiten|V
  Waschbär|waschen|V
  Springbrunnen|springen|V
  Geheimgang|geheim|A
  Hochsitz|hoch|A
  Blaubeere|blau|A
  Edelstein|edel|A
  Rotfuchs|rot|A
  Süßwasser|süß|A
  Wildschwein|wild|A
  Altstadt|alt|A
  Kleingeld|klein|A
  Großmutter|groß|A
  Burggraben|die Burg|N
  Goldschmied|das Gold|N
  Mondschein|der Mond|N
  Sturmflut|der Sturm|N
  Silbermünze|das Silber|N
  Nebelhorn|der Nebel|N
  Bergspitze|der Berg|N
  Waldlichtung|der Wald|N
`, ['wort', 'teil', 'art']);
export const VERGLEICHE = tabelle(`
  so schnell wie ein Blitz|blitzschnell
  so hart wie Stein|steinhart
  so leicht wie eine Feder|federleicht
  so stark wie ein Bär|bärenstark
  so scharf wie ein Messer|messerscharf
  so kalt wie Eis|eiskalt
  so schwarz wie Pech|pechschwarz
  so groß wie ein Riese|riesengroß
  so süß wie Honig|honigsüß
  so rund wie eine Kugel|kugelrund
  so weiß wie Schnee|schneeweiß
  so klar wie Glas|glasklar
`, ['wie', 'wort']);
export const FUGEN_SCHWER = tabelle(`
  Rettung|Boot|s|Rettungsboot
  Freiheit|Kampf|s|Freiheitskampf
  Wohnung|Schlüssel|s|Wohnungsschlüssel
  Hoffnung|Zeichen|s|Hoffnungszeichen
  Freundschaft|Dienst|s|Freundschaftsdienst
  Held|Mut|en|Heldenmut
  Bär|Hunger|en|Bärenhunger
  Kleid|Haken|er|Kleiderhaken
  Gespenst|Haus|er|Gespensterhaus
  Pferd|Stärke|e|Pferdestärke
  König|Thron|s|Königsthron
  Auge|Zeuge|n|Augenzeuge
  Rabe|Feder|n|Rabenfeder
  Drache|Schuppe|n|Drachenschuppe
  Eisen|Tor||Eisentor
  Silber|Löffel||Silberlöffel
  Abenteuer|Geschichte||Abenteuergeschichte
`, ['bw', 'gw', 'fuge', 'wort']);

// ---------- Wortfelder ----------
export const WORTFELDER = [
  { art: 'v', name: 'gehen', woerter: ['schleichen', 'stolzieren', 'humpeln', 'schlendern', 'marschieren', 'watscheln', 'stapfen'] },
  { art: 'v', name: 'sagen', woerter: ['flüstern', 'murmeln', 'behaupten', 'erwidern', 'stammeln', 'verkünden', 'berichten'] },
  { art: 'v', name: 'sehen', woerter: ['betrachten', 'beobachten', 'erspähen', 'mustern', 'starren', 'erblicken'] },
  { art: 'v', name: 'denken', woerter: ['grübeln', 'überlegen', 'nachsinnen', 'knobeln', 'tüfteln'] },
  { art: 'v', name: 'essen', woerter: ['verschlingen', 'knabbern', 'schmausen', 'naschen', 'speisen'] },
  { art: 'a', name: 'mutig', woerter: ['tapfer', 'kühn', 'furchtlos', 'unerschrocken', 'beherzt'] },
  { art: 'a', name: 'müde', woerter: ['schläfrig', 'erschöpft', 'matt', 'übernächtigt'] },
  { art: 'a', name: 'wütend', woerter: ['zornig', 'erbost', 'aufgebracht', 'grimmig', 'erzürnt'] },
  { art: 'a', name: 'klein', woerter: ['winzig', 'zierlich', 'zwergenhaft', 'mickrig'] },
  { art: 'a', name: 'schlau', woerter: ['klug', 'gescheit', 'pfiffig', 'gewitzt', 'scharfsinnig'] },
];
export const GENAU = tabelle(`
  Damit ihn niemand hört, ___ der Dieb durch den Flur.|schleicht|stampft|trampelt
  Mit verletztem Fuß ___ der Ritter zur Heilerin.|humpelt|stolziert|schlendert
  Eitel wie ein Pfau ___ der Prinz durch den Saal.|stolziert|humpelt|kriecht
  „Psst, sei leise!“, ___ die Späherin.|flüstert|brüllt|jubelt
  Vor Aufregung bringt er kaum ein Wort heraus und ___ nur.|stammelt|verkündet|plaudert
  Der Herold ___ die Nachricht laut auf dem Marktplatz.|verkündet|flüstert|stammelt
  Der ausgehungerte Wolf ___ das Fleisch in wenigen Sekunden.|verschlingt|knabbert|kostet
  Mit gerunzelter Stirn ___ der Zauberer über das schwierige Rätsel.|grübelt|kichert|plaudert
  Nach dem langen Marsch waren alle ___ und schliefen sofort ein.|erschöpft|munter|ausgeruht
  Der Riese war so ___, dass er brüllend den Tisch umwarf.|zornig|gelassen|friedlich
  Das Feenkind war so ___, dass es in eine Nussschale passte.|winzig|stattlich|gewaltig
  Alle flohen, nur die Ritterin trat ___ vor den Drachen.|furchtlos|zaghaft|schüchtern
  Der Wächter ___ den Fremden misstrauisch von Kopf bis Fuß.|mustert|übersieht|vergisst
  Am freien Tag ___ wir gemütlich über den Markt.|schlendern|hetzen|marschieren
`, ['satz', 'richtig', 'f1', 'f2']);

// ---------- Rechtschreibung: Wort, falsche Form, Merkhilfe, Satz ----------
const RECHT = (text) => tabelle(text, ['wort', 'falsch', 'hilfe', 'satz']);
export const RECHTSCHREIBUNG = {
  verlaengerung: RECHT(`
    Abschied|Abschiet|Verlängere: die Abschiede|Der Abschied von den Freunden fiel uns schwer.
    Gewand|Gewant|Verlängere: die Gewänder|Die Königin trug ein prächtiges Gewand.
    Verstand|Verstant|Verwandt: verständig|Nur mit Verstand löst man dieses Rätsel.
    Geduld|Gedult|Verlängere: geduldig|Der Schmied arbeitet mit viel Geduld.
    Jugend|Jugent|Verlängere: die Jugendlichen|In seiner Jugend war der König ein Abenteurer.
    Betrug|Betruk|Verlängere: betrügen|Den Betrug des Händlers bemerkte zuerst niemand.
    Erfolg|Erfolk|Verlängere: die Erfolge|Der Angriff der Orks hatte keinen Erfolg.
    Rückzug|Rückzuk|Verlängere: die Rückzüge|Der Hauptmann befahl den Rückzug.
    Staub|Staup|Verlängere: staubig|Auf den alten Büchern liegt dicker Staub.
    Raub|Raup|Verlängere: rauben|Nach dem Raub flohen die Diebe in den Wald.
    Betrieb|Betriep|Verlängere: die Betriebe|Die alte Mühle ist noch immer in Betrieb.
    grob|grop|Verlängere: grobe Steine|Der Stein ist noch ziemlich grob.
    wütend|wütent|Verlängere: der wütende Drache|Der Drache schlug wütend mit den Flügeln.
    spannend|spannent|Verlängere: eine spannende Geschichte|Die Geschichte blieb bis zum Schluss spannend.
    schräg|schräk|Verlängere: schräge Wände|Das Bild im Thronsaal hängt schräg.
  `),
  ableitung: RECHT(`
    Gebäude|Gebeude|Kommt von: bauen|Das älteste Gebäude der Stadt ist der Turm.
    Geräusch|Gereusch|Kommt von: rauschen|Ein leises Geräusch weckte die Wache.
    häufig|heufig|Kommt von: der Haufen|Im Gebirge regnet es häufig.
    träumen|treumen|Kommt von: der Traum|Die Zwerge träumen von Gold und Silber.
    aufräumen|aufreumen|Kommt von: der Raum|Der Lehrling muss die Werkstatt aufräumen.
    Säugling|Seugling|Kommt von: saugen|Der Säugling schläft trotz des Lärms.
    Gepäck|Gepeck|Kommt von: packen|Unser Gepäck ist viel zu schwer.
    Erkältung|Erkeltung|Kommt von: kalt|Wegen einer Erkältung blieb der Bote im Bett.
    ängstlich|engstlich|Kommt von: die Angst|Der Hase schaut ängstlich aus dem Gebüsch.
    gefährlich|gefehrlich|Kommt von: die Gefahr|Der Weg durch das Moor ist gefährlich.
    Gelände|Gelende|Kommt von: das Land|Im steilen Gelände stolperte das Pony.
    Wärme|Werme|Kommt von: warm|Die Wärme des Feuers tut allen gut.
    kräftig|kreftig|Kommt von: die Kraft|Borga schlägt kräftig auf den Amboss.
    mächtig|mechtig|Kommt von: die Macht|Der Zauberer ist alt und mächtig.
    Erklärung|Erklerung|Kommt von: klar|Für das Leuchten gibt es keine Erklärung.
    täglich|teglich|Kommt von: der Tag|Die Ritterin übt täglich mit dem Schwert.
  `),
  doppel: RECHT(`
    Gewitter|Gewiter|Das i ist kurz: Ge-wit-ter|Das Gewitter zog über die Berge.
    Galopp|Galop|Das o ist kurz: galop-pieren|Das Pferd fiel in den Galopp.
    Kompass|Kompas|Das a ist kurz, darum ss: die Kompas-se|Ohne Kompass finden wir nie nach Hause.
    Kommando|Komando|Das o ist kurz: Kom-mando|Auf ein Kommando öffnete sich das Tor.
    Grammatik|Gramatik|Merke dir: Grammatik mit mm|Auch in der Grammatik gibt es Geheimnisse.
    Karussell|Karusell|Merke dir: Karussell mit ss und ll|Auf dem Jahrmarkt steht ein Karussell.
    Terrasse|Terasse|Merke dir: Terrasse mit rr und ss|Der König frühstückt auf der Terrasse.
    Appetit|Apetit|Merke dir: Appetit mit pp|Nach der Wanderung hatten alle großen Appetit.
    Interesse|Interese|Das zweite e ist betont und kurz: Interes-se|Der Händler zeigte Interesse an der Karte.
    Kontrolle|Kontrole|Das o ist kurz: Kontrol-le|Bei der Kontrolle fand die Wache nichts.
    Geschirr|Geschir|Das i ist kurz: die Geschir-re|Der Kobold zerbrach das ganze Geschirr.
    Erinnerung|Erinerung|Das i ist kurz: Erin-nerung|Die Erinnerung an das Fest macht ihn froh.
    Gesellschaft|Geselschaft|Verwandt: der Gesel-le|Die Gesellschaft wanderte durch den Wald.
    schlimm|schlim|Das i ist kurz: schlim-mer|Der Sturm war schlimm für die Bauern.
    hoffentlich|hofentlich|Verwandt: hof-fen|Morgen scheint hoffentlich wieder die Sonne.
    Quelle|Quele|Das e ist kurz: Quel-le|Aus der Quelle fließt klares Wasser.
  `),
  ie: RECHT(`
    Frieden|Friden|Langes i, also ie|Nach dem Krieg herrschte endlich Frieden.
    Paradies|Paradis|Langes i, also ie|Der Garten der Elfen ist ein Paradies.
    Turnier|Turnir|Fremdwörter auf -ier schreibt man mit ie|Beim Turnier siegte die jüngste Ritterin.
    Papier|Papir|Fremdwörter auf -ier schreibt man mit ie|Die Nachricht stand auf vergilbtem Papier.
    Fantasie|Fantasi|Fremdwörter auf -ie: Fantasie, Energie|Für dieses Rätsel braucht man Fantasie.
    probieren|probiren|Verben auf -ieren schreibt man mit ie|Wir probieren jeden Schlüssel aus.
    marschieren|marschiren|Verben auf -ieren schreibt man mit ie|Die Soldaten marschieren durch das Tor.
    reparieren|repariren|Verben auf -ieren schreibt man mit ie|Die Zwerge reparieren die Brücke.
    zufrieden|zufriden|Verwandt: der Frieden|Der Müller war mit der Ernte zufrieden.
    schwierig|schwirig|Langes i, also ie|Der Aufstieg war steil und schwierig.
    verlieren|verliren|Langes i, also ie|Im Nebel darf niemand den Weg verlieren.
    Riegel|Rigel|Langes i, also ie|Die Wache schob den Riegel vor das Tor.
    Maschine|Maschiene|Ausnahme: Fremdwörter auf -ine schreibt man nur mit i|Die Maschine der Zwerge hebt schwere Steine.
    Ruine|Ruiene|Ausnahme: Fremdwörter auf -ine schreibt man nur mit i|In der Ruine wohnt ein Gespenst.
    Lawine|Lawiene|Ausnahme: Fremdwörter auf -ine schreibt man nur mit i|Eine Lawine versperrte den Pass.
    Tiger|Tieger|Ausnahme zum Merken: Tiger nur mit i|Der Tiger schlich um das Lager.
    Medizin|Mediezin|Ausnahme: Fremdwörter auf -in schreibt man nur mit i|Die Medizin der Heilerin schmeckt bitter.
  `),
  tzck: RECHT(`
    plötzlich|plözlich|Kurzer Vokal: tz|Da erlosch plötzlich die Fackel.
    nützlich|nüzlich|Verwandt: nut-zen. Kurzer Vokal: tz|Ein Seil ist auf Reisen immer nützlich.
    Verletzung|Verlezung|Kurzer Vokal: tz|Die Heilerin versorgte seine Verletzung.
    Gesetz|Gesez|Kurzer Vokal: tz|Das Gesetz des Königs gilt für alle.
    Geschmack|Geschmak|Kurzer Vokal: ck|Der Trank hat einen seltsamen Geschmack.
    Rückkehr|Rükkehr|Rück- mit ck, dann kommt noch das k von Kehr|Alle feierten die Rückkehr der Reiter.
    Augenblick|Augenblik|Kurzer Vokal: ck|Der Zauber wirkte nur einen Augenblick.
    erschrocken|erschroken|Kurzer Vokal: ck|Der Kobold sprang erschrocken zurück.
    entdecken|entdeken|Kurzer Vokal: ck|Vielleicht entdecken wir den geheimen Gang.
    schmutzig|schmuzig|Kurzer Vokal: tz|Seine Stiefel waren nass und schmutzig.
    merken|mercken|Nach l, n, r steht kein ck: merken|Diesen Spruch kann sich jeder merken.
    Balken|Balcken|Nach l, n, r steht kein ck: Balken|Ein dicker Balken trägt das Dach.
    stolz|stoltz|Nach l, n, r steht kein tz: stolz|Der Lehrling zeigte stolz sein Werk.
    winzig|wintzig|Nach l, n, r steht kein tz: winzig|Die Fee war winzig und sehr flink.
    Kreuzung|Kreutzung|Nach eu, ei und au steht kein tz: Kreuzung|An der Kreuzung bogen wir nach links ab.
    heizen|heitzen|Nach eu, ei und au steht kein tz: heizen|Im Winter heizen die Zwerge mit Kohle.
    Paket|Packet|Merke dir: Paket nur mit k|Der Bote brachte ein schweres Paket.
  `),
  slaute: RECHT(`
    draußen|draussen|Nach au steht ß|Heute schlafen die Pferde draußen.
    fleißig|fleissig|Nach ei steht ß|Die Zwerge arbeiten fleißig im Berg.
    außerdem|ausserdem|Nach au steht ß|Der Wirt ist nett und außerdem lustig.
    Gefäß|Gefäss|Langes ä, also ß|In dem Gefäß schimmert ein Zaubertrank.
    Straße|Strasse|Langes a, also ß|Die Straße führt direkt zur Burg.
    Spieß|Spiess|Nach ie steht ß|Der Spieß lehnt an der Mauer.
    Strauß|Strauss|Nach au steht ß|Die Hirtin pflückt einen bunten Strauß.
    Verschluss|Verschluß|Kurzes u, also ss|Der Verschluss der Truhe klemmt.
    Engpass|Engpaß|Kurzes a, also ss|Im Engpass lauern die Orks.
    unvergesslich|unvergeßlich|Kurzes e, also ss|Dieses Fest bleibt für alle unvergesslich.
    Missgeschick|Mißgeschick|Die Vorsilbe Miss- schreibt man mit ss|Dem Lehrling passierte ein Missgeschick.
    hässlich|häßlich|Kurzes ä, also ss|Der Troll ist hässlich, aber freundlich.
    Beweis|Beweiß|Verlängere: die Beweise. Das s klingt weich|Für den Diebstahl fehlt der Beweis.
    Ausweis|Ausweiß|Verlängere: die Ausweise. Das s klingt weich|Am Tor zeigte der Händler seinen Ausweis.
    Verlies|Verließ|Merke dir: das Verlies (Kerker) mit s, er verließ das Haus mit ß|Tief unter der Burg liegt das Verlies.
    Zeugnis|Zeugniss|Die Nachsilbe -nis schreibt man mit einem s|Der Lehrling bekam ein gutes Zeugnis.
  `),
  dehnung: RECHT(`
    Gefahr|Gefar|Merkwort: Das h hört man nicht|Im Moor lauert eine große Gefahr.
    Höhle|Höle|Merkwort: Das h hört man nicht|Am Ende der Höhle schläft der Drache.
    erzählen|erzälen|Merkwort wie Zahl und zählen|Am Lagerfeuer erzählen alle von ihren Reisen.
    ungefähr|ungefär|Merkwort: Das h hört man nicht|Bis zur Burg sind es ungefähr drei Meilen.
    berühmt|berümt|Merkwort wie Ruhm|Der Schmied ist im ganzen Land berühmt.
    stehlen|stelen|Merkwort: Das h hört man nicht|Die Kobolde stehlen gern glänzende Dinge.
    ehrlich|erlich|Merkwort wie Ehre|Nur wer ehrlich ist, darf durch das Tor.
    Truhe|True|Das h ist hörbar: Tru-he|In der alten Truhe liegt eine Landkarte.
    Drohung|Droung|Das h ist hörbar: dro-hen|Die Drohung des Riesen machte niemandem Angst.
    fröhlich|frölich|Verlängere froh: fro-he. Dann hörst du das h|Nach dem Sieg sangen alle fröhlich.
    Moor|Mor|Merkwort mit oo|Wer vom Weg abkommt, versinkt im Moor.
    Moos|Mohs|Merkwort mit oo|Der Igel schläft auf weichem Moos.
    Speer|Sper|Merkwort mit ee|Die Jägerin wirft ihren Speer sehr weit.
    Armee|Armeh|Merkwort mit ee am Ende|Eine ganze Armee lagert vor der Stadt.
    Idee|Ideh|Merkwort mit ee am Ende|Der Lehrling hatte eine gute Idee.
    Seele|Sehle|Merkwort mit ee|Die Wirtin ist eine gute Seele.
    leer|lehr|leer hat ee, lehren hat eh|Der Wasserschlauch ist leider schon leer.
    Waage|Wahge|Merkwort mit aa|Der Händler legt das Gold auf die Waage.
    Saal|Sahl|Merkwort mit aa|Im großen Saal wird heute getanzt.
    Strom|Strohm|Kein h: Nach „str“ steht oft kein Dehnungs-h|Ein breiter Strom teilt das Land.
    Krone|Krohne|Kein h: Der lange Vokal wird hier nicht gekennzeichnet|Die Krone der Königin ist verschwunden.
    nämlich|nähmlich|Kommt von: der Name, darum ohne h|Die Brücke ist nämlich eingestürzt.
    Träne|Trähne|Kein h: Der lange Vokal wird hier nicht gekennzeichnet|Eine Träne lief über das Gesicht des Riesen.
  `),
  laute: RECHT(`
    Vorrat|Forrat|Die Vorsilbe vor- schreibt man mit v|Der Vorrat reicht noch für drei Tage.
    versprechen|fersprechen|Die Vorsilbe ver- schreibt man mit v|Wir versprechen dir unsere Hilfe.
    vollständig|follständig|Merkwort: voll schreibt man mit v|Die Karte ist nicht vollständig.
    vielleicht|fielleicht|Merkwort: viel schreibt man mit v|Morgen kommt vielleicht der Bote.
    Volk|Folk|Merkwort mit v|Das Volk feiert die Rückkehr der Königin.
    brav|braf|Verlängere: der brave Hund. Trotzdem ein Merkwort mit v|Das Pony wartet brav vor dem Gasthaus.
    Vulkan|Wulkan|Merkwort: v klingt hier wie w|Aus dem Vulkan steigt schwarzer Rauch.
    Vampir|Wampir|Merkwort: v klingt hier wie w|Im Turm soll ein Vampir wohnen.
    Kurve|Kurwe|Merkwort: v klingt hier wie w|Hinter der Kurve beginnt der Wald.
    Klavier|Klawier|Merkwort: v klingt hier wie w|Die Wirtin spielt abends Klavier.
    Hexe|Hekse|Merkwort mit x|Die Hexe braut einen Trank gegen Husten.
    Axt|Akst|Merkwort mit x|Mit einer scharfen Axt fällt Borga den Baum.
    Lexikon|Leksikon|Merkwort mit x|Im Lexikon steht nichts über Trolle.
    Fuchs|Fuks|Merkwort mit chs|Ein junger Fuchs folgt uns seit gestern.
    wachsen|waksen|Merkwort mit chs|Am Fluss wachsen seltene Kräuter.
    Ochse|Okse|Merkwort mit chs|Ein kräftiger Ochse zieht den Karren.
    wechseln|wekseln|Merkwort mit chs|An der Brücke wechseln die Reiter ihre Pferde.
    unterwegs|unterweks|Verlängere: die Wege, also gs|Wir sind seit drei Tagen unterwegs.
    mittags|mittaks|Verlängere: die Mittage, also gs|Der Markt schließt schon mittags.
    links|lings|Verlängere: der linke Weg, also ks|Am großen Stein müsst ihr nach links gehen.
    Glücksbringer|Glüksbringer|Zerlege: Glück + s + Bringer, also cks|Der kleine Stein ist mein Glücksbringer.
    Klecks|Kleks|Verwandt: kleckern, also cks|Auf dem Brief ist ein Klecks aus Tinte.
  `),
};
export const SLAUT_VERBEN = tabelle(`
  Gestern ___ der Bote den Brief liegen.|ließ|liess|lies|lassen: Nach ie steht ß
  Niemand ___, wo der Schatz liegt.|weiß|weiss|weis|wissen: Nach ei steht ß
  Das hat die Eule schon lange ___.|gewusst|gewußt|gewust|wissen: Nach kurzem u steht ss
  Der Bach ___ mitten durch das Dorf.|fließt|fliesst|fliest|fließen: Nach ie steht ß
  Das Wasser ist aus dem Krug ___.|geflossen|gefloßen|geflosen|fließen: Nach kurzem o steht ss
  Der Wolf ___ in den Schild.|biss|biß|bis|beißen: Nach kurzem i steht ss
  Der Riese ___ zehn Brote zum Frühstück.|aß|ass|as|essen: Nach langem a steht ß
  Die Kobolde haben schon alles ___.|gegessen|gegeßen|gegesen|essen: Nach kurzem e steht ss
  Die Wache ___ das Tor hinter uns.|schloss|schloß|schlos|schließen: Nach kurzem o steht ss
  Der Zauberer ___ stundenlang auf einem Stein.|saß|sass|sas|sitzen: Nach langem a steht ß
  Du ___ deinen Helm fast immer.|vergisst|vergißt|vergist|vergessen: Nach kurzem i steht ss
  Der Schmied ___ die Länge der Klinge.|misst|mißt|mist|messen: Nach kurzem i steht ss
  Der Sturm ___ das Segel in Stücke.|riss|riß|ris|reißen: Nach kurzem i steht ss
  Die Wanderer ___ freundlich zurück.|grüßen|grüssen|grüsen|grüßen: Nach langem ü steht ß
`, ['satz', 'richtig', 'f1', 'f2', 'merke']);

// ---------- Satzglieder und Fälle (Schreibweise wie in wortschatz.json) ----------
export const GLIEDER_5 = zeilen(`
  {Z:Nach dem langen Winter} {P:kehrten} {S:die Schwalben} {O:ins Dorf} {P:zurück}.
  {S:Die tapfere Ritterin und ihr Knappe} {P:überquerten} {Z:im Morgengrauen} {A:den reißenden Fluss}.
  {A:Den kostbaren Ring der Königin} {P:hat} {S:ein Rabe} {P:gestohlen}.
  {D:Dem verletzten Wanderer} {P:reichte} {S:die Heilerin} {A:einen bitteren Tee}.
  {G:Wegen des dichten Nebels} {P:verfehlten} {S:die Späher} {A:den richtigen Pfad}.
  {O:Hinter dem Wasserfall} {P:entdeckten} {S:die Zwerge} {A:einen geheimen Gang}.
  {S:Der Müller des Dorfes} {P:hat} {D:den hungrigen Kindern} {A:frisches Brot} {P:geschenkt}.
  {W:Mit zitternden Händen} {P:öffnete} {S:der Lehrling} {A:die schwere Truhe}.
  {Z:Während der Nacht} {P:bewachen} {S:zwei Riesen} {A:das Tor der Festung}.
  {G:Aus Dankbarkeit} {P:überreichte} {S:der König} {D:der Retterin} {A:eine goldene Kette}.
  {S:Das Heulen der Wölfe} {P:erschreckte} {Z:in jener Nacht} {A:die Pferde}.
  {O:Auf dem höchsten Turm der Burg} {P:weht} {S:eine rote Fahne}.
  {W:Ohne ein Geräusch} {P:schlich} {S:der Dieb} {O:durch den dunklen Flur}.
  {Z:Eines Morgens} {P:stand} {S:ein fremder Reiter} {O:vor dem Stadttor}.
  {S:Die Bewohner des Dorfes} {P:danken} {D:dem mutigen Mädchen}.
  {D:Meinem kleinen Bruder} {P:gefällt} {S:das Märchen vom Drachen}.
  {G:Aus Angst vor den Orks} {P:verriegelten} {S:die Bauern} {Z:jeden Abend} {A:ihre Türen}.
  {S:Wir} {P:wollen} {Z:morgen} {D:der alten Eule} {A:eine schwierige Frage} {P:stellen}.
  {A:Diesen verrosteten Schlüssel} {P:wird} {S:der Wächter} {Z:heute} {P:brauchen}.
  {D:Der klugen Königin} {P:glauben} {S:alle Bewohner der Stadt}.
`);
// Umstellprobe: neuer Anfang / finites Verb / Subjekt / Rest. Der Ausgangssatz beginnt mit dem Subjekt.
export const UMSTELLEN = zeilen(`
  Im Morgengrauen / überquerte / die Ritterin / den Fluss
  Nach dem Kampf / hat / der Schmied / alle Schwerter / repariert
  Wegen des Sturms / müssen / die Zwerge / in der Mine / bleiben
  Mit zitternder Hand / öffnete / der Lehrling / die Truhe
  Am nächsten Tag / wird / die Königin / den Boten / empfangen
  Hinter dem Wasserfall / haben / die Kinder / eine Höhle / entdeckt
  Aus Dankbarkeit / schenkte / der König / der Retterin / einen Ring
  In der Nacht / hat / ein Dieb / das Siegel / gestohlen
  Seit vielen Jahren / bewacht / der Drache / seinen Schatz
  Ohne Pause / sind / die Reiter / durch das Tal / galoppiert
  Vor dem Winter / sammeln / die Bewohner / genug Holz
  Trotz der Kälte / will / der Bote / sofort / aufbrechen
`).map((z) => z.split(' / '));
export const FAELLE_5 = zeilen(`
  {D:Dem verletzten Fuchs} hilft {N:die Heilerin}.
  {N:Die Rüstung} {G*:des tapferen Ritters} glänzt in der Sonne.
  {D:Den müden Wanderern} bringt {N:die Wirtin} {A:eine heiße Suppe}.
  {N:Die Soldaten} misstrauen {D*:dem fremden Händler}.
  {A:Das Geheimnis} {G*:der alten Mühle} kennt {N:niemand}.
  {N:Der Bote} überreicht {D*:der Königin} {A:einen versiegelten Brief}.
  {A:Die Spuren} {G*:des Wolfes} entdeckt {N:der Jäger} im Schnee.
  {N:Die Kinder} lauschen {D*:dem Gesang} {G:der Vögel}.
  Am Abend begegnet {N:die Hirtin} {D*:dem weißen Hirsch}.
  {N:Das Schwert} gehört {D*:dem jungen Ritter}.
  {N:Der Rabe} gehorcht {D*:der weisen Zauberin}.
  {A:Den Eingang} {G*:der Höhle} versperrt {N:ein riesiger Felsen}.
  {N:Die Mauern} {G*:der alten Festung} bröckeln.
  Nach der Schlacht danken {N:die Bewohner} {D*:der mutigen Ritterin}.
  {N:Der Zauberer} verzeiht {D*:dem frechen Kobold}.
  {A:Das Lied} {G*:des Nachtwächters} hört {N:das ganze Dorf}.
  {N:Ein Blitz} trifft {A*:den höchsten Turm} {G*:der Burg}.
  {D:Der klugen Eule} glaubt {N:jedes Tier} im Wald.
  {N:Der Schmied} folgt {D*:dem Rat} {G:seines Meisters}.
  {N:Die Wachen} verfolgen {A*:den flinken Dieb}.
  {A:Den Rucksack} {G*:des Zwerges} trägt heute {N:das Pony}.
  {N:Der König} verleiht {D*:dem tapferen Schmied} {A:einen Orden}.
`);
export const WECHSEL = tabelle(`
  Der Fuchs läuft in ___ Wald.|den|Wohin?|m
  Der Fuchs schläft in ___ Höhle.|der|Wo?|f
  Die Eule fliegt auf ___ Turm.|den|Wohin?|m
  Die Eule sitzt auf ___ Turm.|dem|Wo?|m
  Der Zwerg stellt die Axt an ___ Wand.|die|Wohin?|f
  Die Axt lehnt an ___ Wand.|der|Wo?|f
  Der Igel kriecht unter ___ Busch.|den|Wohin?|m
  Der Igel schläft unter ___ Busch.|dem|Wo?|m
  Die Kinder setzen sich neben ___ Brunnen.|den|Wohin?|m
  Die Kinder sitzen neben ___ Brunnen.|dem|Wo?|m
  Der Adler kreist über ___ Burg.|der|Wo?|f
  Der Händler legt den Ring in ___ Truhe.|die|Wohin?|f
  Der Ring liegt in ___ Truhe.|der|Wo?|f
  Der Ritter stellt sich vor ___ Thron.|den|Wohin?|m
`, ['satz', 'richtig', 'frage', 'genus']);

// ---------- Satzreihe und Satzgefüge ----------
export const SATZARTEN = tabelle(`
  Der Drache schläft seit hundert Jahren|Aussagesatz
  Am Ende des Tals liegt ein verlassenes Dorf|Aussagesatz
  Morgen reisen wir weiter nach Norden|Aussagesatz
  Niemand kennt den Weg durch das Moor|Aussagesatz
  Ich frage mich manchmal, wer dort wohnt|Aussagesatz
  Wer hat den Ring der Königin gestohlen|Fragesatz
  Kannst du mir den Weg zur Burg zeigen|Fragesatz
  Schläft der Riese etwa immer noch|Fragesatz
  Warum leuchten die Runen in der Nacht|Fragesatz
  Hast du schon einmal einen Drachen gesehen|Fragesatz
  Komm sofort zurück in die Burg|Aufforderungssatz
  Gebt den Pferden frisches Wasser|Aufforderungssatz
  Öffne niemals die schwarze Truhe|Aufforderungssatz
  Folgt der Eule in den Wald|Aufforderungssatz
  Halte dich gut an dem Seil fest|Aufforderungssatz
`, ['satz', 'art']);
// Teil 1, Konjunktion, Teil 2 und zwei falsche Konjunktionen. R: Satzreihe, G: Satzgefüge
export const SATZBAU = tabelle(`
  R|Der Himmel wird dunkel|und|die ersten Sterne leuchten||
  R|Die Zwerge graben tief|aber|sie finden kein Gold|obwohl|weil
  R|Wir müssen uns beeilen|denn|die Orks kommen näher|weil|obwohl
  R|Der Bote klopft an das Tor|doch|niemand öffnet ihm|obwohl|sodass
  R|Die Eule schläft am Tag|und|der Fuchs jagt in der Nacht||
  R|Ihr kommt sofort mit|oder|wir gehen allein||
  R|Eadrun sattelt das Pferd|und|Borga packt die Vorräte ein||
  R|Der Riese ist stark|aber|er fürchtet sich vor Mäusen|obwohl|weil
  R|Niemand sah den Dieb|denn|der Nebel war zu dicht|weil|obwohl
  R|Der Lehrling ist müde|aber|er arbeitet weiter|obwohl|damit
  G|Die Wachen schließen das Tor|weil|die Sonne untergeht|denn|ob
  G|Der Lehrling übt jeden Tag|damit|er ein Meister wird|denn|ob
  G|Die Ritterin kämpft weiter|obwohl|sie verletzt ist|aber|damit
  G|Der Zauberer merkte|dass|sein Stab verschwunden war|denn|damit
  G|Der Hund bellte laut|als|ein Fremder den Hof betrat|denn|ob
  G|Wir machen ein Feuer|bevor|es ganz dunkel wird|denn|ob
  G|Die Kinder schliefen ein|nachdem|die Eule ihre Geschichte erzählt hatte|denn|damit
  G|Das Pony frisst nur|wenn|niemand zusieht|denn|ob
  G|Borga singt laut|während|sie das Eisen schmiedet|denn|ob
  G|Der Händler fragt|ob|wir den Weg kennen|denn|damit
`, ['typ', 'a', 'konj', 'b', 'f1', 'f2']);
// Der Nebensatz steht vorn
export const GEFUEGE_VORN = tabelle(`
  Weil der Weg vereist war|kamen wir zu spät
  Da die Brücke zerstört ist|müssen wir durch den Fluss waten
  Obwohl alle müde waren|marschierten sie weiter
  Wenn der Mond aufgeht|beginnt das Fest der Elfen
  Als der Drache erwachte|bebte der ganze Berg
  Bevor wir aufbrechen|füllt jeder seine Wasserflasche
  Nachdem der Sturm vorbei war|reparierten die Bauern das Dach
  Damit niemand sich verirrt|hängen überall Laternen
`, ['neben', 'haupt']);
export const TEILSAETZE = {
  neben: ['weil der Weg vereist war', 'obwohl alle müde waren', 'als der Drache erwachte', 'wenn der Mond aufgeht', 'damit niemand sich verirrt', 'dass der Schatz verflucht ist', 'bevor wir aufbrechen'],
  haupt: ['wir kamen zu spät', 'alle waren müde', 'der Drache erwachte gestern', 'heute geht der Mond früh auf', 'niemand verirrt sich hier', 'der Schatz ist verflucht', 'morgen brechen wir auf'],
};
export const KOMMA_5 = tabelle(`
  Im Rucksack liegen ein Seil___ eine Laterne und ein Messer.|j|Die Teile einer Aufzählung trennt man durch Kommas.
  Im Rucksack liegen ein Seil, eine Laterne___ und ein Messer.|n|Vor „und“ steht in einer Aufzählung kein Komma.
  Der Drache schnaubt___ faucht und schlägt mit den Flügeln.|j|Die Teile einer Aufzählung trennt man durch Kommas.
  Wir brauchen Brot, Käse, Wasser___ und warme Decken.|n|Vor „und“ steht in einer Aufzählung kein Komma.
  Nimm die Axt___ oder das Schwert mit auf die Reise.|n|Vor „oder“ steht in einer Aufzählung kein Komma.
  Die Wache schläft nicht___ weil sie Geräusche hört.|j|Vor „weil“ beginnt ein Nebensatz.
  Der Riese ist freundlich___ aber ziemlich ungeschickt.|j|Vor „aber“ steht ein Komma.
  Ich glaube___ dass die Karte gefälscht ist.|j|Vor „dass“ beginnt ein Nebensatz.
  Wenn es dunkel wird___ kommen die Kobolde aus ihren Höhlen.|j|Nach dem Nebensatz steht ein Komma.
  Nach dem langen Marsch___ schliefen alle sofort ein.|n|„Nach dem langen Marsch“ ist ein Satzglied und kein Nebensatz.
  Am frühen Morgen___ reitet Eadrun zum Fluss.|n|„Am frühen Morgen“ ist ein Satzglied und kein Nebensatz.
  Wegen des starken Regens___ bleibt das Tor geschlossen.|n|„Wegen des starken Regens“ ist ein Satzglied und kein Nebensatz.
`, ['satz', 'komma', 'merke']);

// ---------- Pronomen ----------
export const PRONOMEN_ARTEN = tabelle(`
  Das ist {mein} Schwert.|b
  Leider haben wir {unsere} Karte verloren.|b
  Der Ritter sucht {seinen} Helm.|b
  Habt ihr {eure} Rucksäcke gepackt?|b
  {Dieser} Weg führt direkt zur Burg.|d
  {Jene} Höhle dort hinten ist gefährlich.|d
  Mit {diesem} Schlüssel öffnest du das Tor.|d
  Die Zwerge nahmen {denselben} Weg wie gestern.|d
  Der Riese hat {uns} nicht gesehen.|p
  Die Eule erzählt {ihm} eine Geschichte.|p
  Wartet bitte auf {mich}!|p
  Morgen besuchen {wir} den Schmied.|p
  Ich habe {euch} schon überall gesucht.|p
`, ['satz', 'art']);
export const PRONOMEN_WOERTER = {
  p: ['ich', 'mir', 'ihn', 'uns', 'euch', 'dich', 'wir', 'ihm'],
  b: ['mein', 'deine', 'unser', 'euer', 'seine', 'meinem'],
  d: ['dieser', 'jene', 'dieses', 'jener', 'derselbe', 'diesem'],
};
// Satz mit {Nomen}, passendes Pronomen, zwei falsche
export const PRONOMEN_ERSATZ = tabelle(`
  Der König vertraut {der Ritterin}.|ihr|sie|ihm
  Die Wachen verfolgen {den Dieb}.|ihn|ihm|er
  Der Zauberer hilft {dem Lehrling}.|ihm|ihn|er
  Wir begegnen {den Zwergen}.|ihnen|sie|ihn
  Die Kinder füttern {die Pferde}.|sie|ihnen|ihr
  Die Eule antwortet {dem Fuchs}.|ihm|ihn|er
  Der Händler verkauft {die Laterne}.|sie|ihr|es
  Borga repariert {das Schwert}.|es|ihm|ihn
  Der Bote dankt {der Wirtin}.|ihr|sie|ihm
  Die Hirtin sucht {den Hund}.|ihn|ihm|er
  Der Rabe folgt {den Reitern}.|ihnen|sie|ihn
  Der Riese hebt {den Felsen} hoch.|ihn|ihm|es
  Niemand glaubt {dem Kobold}.|ihm|ihn|er
  Der Drache bewacht {den Schatz}.|ihn|ihm|es
`, ['satz', 'richtig', 'f1', 'f2']);
export const PRONOMEN_FORM = tabelle(`
  Die Königin sucht ___ Ring.|ihren|seinen|ihre|Der Ring gehört der Königin: ihr Ring. Hier steht der Akkusativ: ihren
  Der Ritter putzt ___ Rüstung.|seine|ihre|seinen|Die Rüstung gehört dem Ritter: seine Rüstung
  Wir helfen ___ Freunden.|unseren|unsere|unserem|Wem helfen wir? Dativ Plural: unseren Freunden
  Die Wirtin vertraut ___ Mann.|ihrem|ihren|seinem|Wem vertraut die Wirtin? Dativ: ihrem Mann
  Der Schmied zeigt ___ Tochter die Werkstatt.|seiner|ihrer|seine|Wem zeigt er die Werkstatt? Dativ: seiner Tochter
  Mit ___ Schlüssel öffnest du das Tor.|diesem|diesen|dieser|Nach „mit“ steht der Dativ: diesem Schlüssel
  Hast du ___ Turm schon einmal gesehen?|diesen|dieser|diesem|Wen oder was? Akkusativ: diesen Turm
  Die Bewohner ___ Dorfes sind freundlich.|dieses|diesem|diesen|Wessen Bewohner? Genitiv: dieses Dorfes
  Ihr müsst auf ___ Pferde aufpassen.|eure|ihre|euren|Die Pferde gehören euch: eure Pferde
  Die Zwerge lieben ___ Berg.|ihren|seinen|ihrem|Der Berg gehört den Zwergen: ihr Berg. Hier steht der Akkusativ: ihren
`, ['satz', 'richtig', 'f1', 'f2', 'merke']);
export const PRONOMEN_BEZUG = tabelle(`
  Der Zwerg legte den Hammer weg, weil {er} müde war.|der Zwerg|der Hammer
  Der Zwerg legte den Hammer weg, weil {er} zerbrochen war.|der Hammer|der Zwerg
  Die Hirtin brachte die Kuh in den Stall, weil {sie} gemolken werden musste.|die Kuh|die Hirtin
  Die Ritterin nahm die Fackel mit, weil {sie} im Dunkeln nichts sah.|die Ritterin|die Fackel
  Der Kobold stahl den Ring und versteckte {ihn} unter einem Stein.|der Ring|der Kobold
  Der Wolf lief auf den Jäger zu, aber {dieser} blieb ruhig stehen.|der Jäger|der Wolf
  Die Königin öffnete die Truhe, doch {sie} war leer.|die Truhe|die Königin
  Der Bote gab dem Wächter den Brief, und {dieser} las ihn sofort.|der Wächter|der Bote
`, ['satz', 'richtig', 'falsch']);

// ---------- Wortbausteine ----------
export const NOMEN_BAUEN = tabelle(`
  dunkel|-heit|Dunkelheit
  krank|-heit|Krankheit
  gesund|-heit|Gesundheit
  frei|-heit|Freiheit
  einsam|-keit|Einsamkeit
  tapfer|-keit|Tapferkeit
  sauber|-keit|Sauberkeit
  fröhlich|-keit|Fröhlichkeit
  ehrlich|-keit|Ehrlichkeit
  hoffen|-ung|Hoffnung
  retten|-ung|Rettung
  verletzen|-ung|Verletzung
  erinnern|-ung|Erinnerung
  finster|-nis|Finsternis
  Freund|-schaft|Freundschaft
  Nachbar|-schaft|Nachbarschaft
`, ['von', 'silbe', 'wort']);
export const BAUSTEIN_WOERTER = {
  nomen: ['HOFFNUNG', 'FREIHEIT', 'GEHEIMNIS', 'FREUNDSCHAFT', 'TAPFERKEIT', 'REICHTUM', 'FEIGLING', 'ERINNERUNG'],
  adjektiv: ['EHRLICH', 'MUTIG', 'STÜRMISCH', 'FURCHTBAR', 'SPARSAM', 'SORGLOS', 'MÄRCHENHAFT', 'NEUGIERIG'],
};
export const ADJEKTIV_BAUEN = tabelle(`
  der Sturm|stürmisch|stürmig|stürmlich
  die Gefahr|gefährlich|gefährig|gefährisch
  die Neugier|neugierig|neugierlich|neugierisch
  die Angst|ängstlich|ängstig|ängstisch
  der Neid|neidisch|neidlich|neidhaftig
  die Geduld|geduldig|geduldlich|geduldisch
  der Riese|riesig|rieslich|riesisch
  der Regen|regnerisch|regenlich|regenisch
  das Gift|giftig|giftlich|giftisch
  der Freund|freundlich|freundig|freundisch
  die Magie|magisch|magig|maglich
  die Macht|mächtig|mächtlich|mächtisch
  die Hinterlist|hinterlistig|hinterlistlich|hinterlistisch
  der Frieden|friedlich|friedig|friedisch
  der Verräter|verräterisch|verräterig|verräterlich
`, ['nomen', 'richtig', 'f1', 'f2']);
export const STAMM = tabelle(`
  Verfolgung|folg|ung|ver|folgen
  unglaublich|glaub|lich|un|glauben
  Entdeckung|deck|ung|ent|decken
  zerbrechlich|brech|lich|zer|brechen
  Befreiung|frei|ung|be|frei
  Gefangenschaft|fang|schaft|ge|fangen
  Verzauberung|zauber|ung|ver|zaubern
  unzertrennlich|trenn|lich|un|trennen
  Erzählung|zähl|ung|er|zählen
  Bewachung|wach|ung|be|wachen
  Entscheidung|scheid|ung|ent|scheiden
`, ['wort', 'stamm', 'nach', 'vor', 'verwandt']);
export const VORSILBEN = tabelle(`
  Die Vase fiel vom Tisch und ist ___.|zerbrochen|erbrochen|verbrochen
  Der Dieb konnte im Nebel ___.|entkommen|bekommen|verkommen
  Im dichten Wald haben wir uns ___.|verlaufen|entlaufen|zerlaufen
  Das Pony ist aus dem Stall ___.|entlaufen|verlaufen|zerlaufen
  Zwei Riesen haben das Tor die ganze Nacht ___.|bewacht|erwacht|verwacht
  Um Mitternacht ist der Drache aus tiefem Schlaf ___.|erwacht|bewacht|überwacht
  Ich finde den Schlüssel nicht, ich habe ihn ___.|verlegt|belegt|zerlegt
  Der Schmied hat die Rüstung in Einzelteile ___.|zerlegt|verlegt|belegt
  Der Spion hat unser Versteck an die Orks ___.|verraten|erraten|beraten
  Die Eule hat das Rätsel sofort ___.|erraten|verraten|beraten
  Beim Aufprall ist der Krug in tausend Stücke ___.|zersprungen|entsprungen|besprungen
`, ['satz', 'richtig', 'f1', 'f2']);

// ---------- Speisekarte der Wirtin: Gericht, falsche Schreibung, Merkhilfe, Thema ----------
export const GERICHTE = tabelle(`
  Pfannkuchen|Pfankuchen|die Pfan-ne: kurzes a, also nn|doppel
  Zwiebelsuppe|Zwibelsuppe|die Zwiebel: langes i, also ie|ie
  Nusskuchen|Nußkuchen|die Nuss: kurzes u, also ss|slaute
  Kräutertee|Kreutertee|Kräuter kommt von: das Kraut|ableitung
  Grießbrei|Griesbrei|Grieß: nach ie steht ß|slaute
  Wackelpudding|Wakelpudding|wackeln: kurzer Vokal, also ck|tzck
  Schnitzel|Schnizel|Kurzer Vokal, also tz|tzck
  Apfelkompott|Apfelkompot|Kompott mit tt|doppel
  Bratkartoffeln|Bratkartofeln|die Kartof-fel: kurzes o, also ff|doppel
  Wildgulasch|Wiltgulasch|Wild: verlängern, die wilden Tiere|verlaengerung
  Fischfilet||
  Karottensalat|Karotensalat|die Karot-te: kurzes o, also tt|doppel
  Käseplatte||
  Quarkspeise||
  Honigmelone||
  Rosinenbrötchen|Rosienenbrötchen|Ausnahme: Rosine nur mit i|ie
  Gemüseauflauf||
  Bohneneintopf||
`, ['wort', 'falsch', 'hilfe', 'thema']);

// ---------- Wörter mit h: hört man das h beim Verlängern (silbenöffnend) oder ist es ein Merkwort? ----------
export const H_WOERTER = { hoerbar: ['drohen', 'ruhig', 'Mühe', 'fliehen', 'krähen', 'Reihe', 'Schuhe', 'ziehen', 'glühen', 'Truhe'], stumm: ['Fahne', 'Höhle', 'zählen', 'Mühle', 'fühlen', 'wohnen', 'Söhne', 'stehlen', 'Lehrer', 'zahme'] };
// ---------- v klingt wie f oder wie w ----------
export const V_WOERTER = { f: ['Vogel', 'Vater', 'Vieh', 'Vetter', 'Vollmond', 'Vorrat', 'Versteck', 'Volk'], w: ['Vase', 'Vulkan', 'Vampir', 'Klavier', 'Kurve', 'Ventil', 'Violine', 'Villa'] };
// ---------- Rechtschreibstrategien ----------
export const ERSTE_SILBE = { offen: ['Krone', 'Riese', 'Feder', 'Nebel', 'Besen', 'Wagen', 'Ofen', 'Rabe', 'Löwe', 'Flügel', 'Straße', 'Igel'], geschlossen: ['Ritter', 'Burgen', 'Kessel', 'Flamme', 'Winter', 'Wolke', 'Mantel', 'Hütte', 'Lampe', 'Felsen', 'Kanne', 'Gipfel'] };
// Silben schwingen: In den falschen Fassungen fehlt eine Silbe oder ein Teil davon
export const SCHWINGEN = tabelle(`
  Marmeladenbrot|Marmladenbrot|Marmeladbrot|Mar-me-la-den-brot
  Petersiliensuppe|Petersilensuppe|Petersiliesuppe|Pe-ter-si-li-en-sup-pe
  Pergamentrolle|Pergamtrolle|Permentrolle|Per-ga-ment-rol-le
  Karawanenführer|Karawaneführer|Karwanenführer|Ka-ra-wa-nen-füh-rer
  Regenbogenfarben|Regenbogfarben|Regbogenfarben|Re-gen-bo-gen-far-ben
  Schokoladenkuchen|Schokladenkuchen|Schokoladkuchen|Scho-ko-la-den-ku-chen
  Zitronenlimonade|Zitronlimonade|Zitronenlimnade|Zi-tro-nen-li-mo-na-de
  Bibliothekarin|Bibliothekrin|Biblothekarin|Bib-li-o-the-ka-rin
  Salamanderfeuer|Salmanderfeuer|Salamandfeuer|Sa-la-man-der-feu-er
  Orientierung|Orientrung|Orierung|O-ri-en-tie-rung
`, ['wort', 'f1', 'f2', 'silben']);
// Welche Strategie hilft an der {markierten} Stelle? V verlängern, Z zerlegen und verlängern, A ableiten, M merken
export const STRATEGIEN = tabelle(`
  Ber{g}|V|die Berge
  gesun{d}|V|gesünder
  Kor{b}|V|die Körbe
  Zwer{g}|V|die Zwerge
  mil{d}|V|milder
  Schil{d}|V|die Schilde
  gel{b}|V|gelber
  Han{d}schuh|Z|Hand + Schuh, die Hände
  Stau{b}wolke|Z|Staub + Wolke, staubig
  Ber{g}spitze|Z|Berg + Spitze, die Berge
  Lan{d}karte|Z|Land + Karte, die Länder
  Gol{d}münze|Z|Gold + Münze, golden
  Gra{b}stein|Z|Grab + Stein, die Gräber
  Zu{g}brücke|Z|Zug + Brücke, die Züge
  H{äu}ser|A|das Haus
  tr{äu}men|A|der Traum
  B{ä}cker|A|backen
  K{ä}lte|A|kalt
  R{äu}ber|A|rauben
  gl{ä}nzen|A|der Glanz
  Gel{äu}t|A|laut
  {V}ogel|M|Vogel mit V
  Sp{ee}r|M|Speer mit ee
  M{oo}r|M|Moor mit oo
  He{x}e|M|Hexe mit x
  Fu{chs}|M|Fuchs mit chs
  T{i}ger|M|Tiger mit i
  W{aa}ge|M|Waage mit aa
`, ['wort', 'art', 'beweis']);
// Welches Wort beweist die Schreibung?
export const BEWEISE = tabelle(`
  Handschuh|d|Hände|Handtuch|Schuhe
  Bergspitze|g|Berge|Bergwerk|Spitzen
  Staubwolke|b|staubig|Staubtuch|Wolken
  Landkarte|d|Länder|Landweg|Karten
  Abendstern|d|Abende|Abendrot|Sterne
  Grabstein|b|Gräber|Grabmal|Steine
  Goldmünze|d|golden|Goldstück|Münzen
  Raubtier|b|rauben|Raubzug|Tiere
  Zugbrücke|g|Züge|Zugluft|Brücken
  Kälte|ä|kalt|Kältewelle|Kelle
  Räuber|äu|rauben|Räuberhöhle|Reue
  er gräbt|b|graben|ihr grabt|das Grab
  er liegt|g|liegen|du liegst|sie lag
  er droht|h|drohen|du drohst|gedroht
`, ['wort', 'stelle', 'richtig', 'f1', 'f2']);
// ---------- Nomen deklinieren: Artikel, Nominativ, Genitiv (auch), Dativ/Akkusativ, Plural, Dativ Plural ----------
export const DEKLINATION = tabelle(`
  der|Ritter|Ritters||Ritter|Ritter|Rittern
  der|Zwerg|Zwerges|Zwergs|Zwerg|Zwerge|Zwergen
  das|Schwert|Schwertes|Schwerts|Schwert|Schwerter|Schwertern
  das|Geheimnis|Geheimnisses||Geheimnis|Geheimnisse|Geheimnissen
  das|Bündnis|Bündnisses||Bündnis|Bündnisse|Bündnissen
  der|Riese|Riesen||Riesen|Riesen|Riesen
  der|Drache|Drachen||Drachen|Drachen|Drachen
  der|Bär|Bären||Bären|Bären|Bären
  der|Name|Namens||Namen|Namen|Namen
  die|Burg|Burg||Burg|Burgen|Burgen
  die|Tochter|Tochter||Tochter|Töchter|Töchtern
  das|Haus|Hauses||Haus|Häuser|Häusern
  der|Wald|Waldes|Walds|Wald|Wälder|Wäldern
  der|Vogel|Vogels||Vogel|Vögel|Vögeln
`, ['artikel', 'wort', 'gen', 'auch', 'obl', 'pl', 'datpl']);
