// Rätsel für das Rätseltor (js/raetseltor.js). Reine Daten und Auswahl, ohne Oberfläche.
// t: Thema (muss die Lehrkraft eingeschaltet haben), f: Rätsel, a: Antworten (die erste ist richtig), h: Tipp nach einem Fehler
const R = (id, t, f, a, h) => ({ id, t, f, a, h });
export const RAETSEL = [
  R('artikel-1', 'artikel', 'Ich stehe vor dem Nomen und zeige sein Genus. Wer bin ich?', ['der Artikel', 'das Verb', 'das Adjektiv'], 'Denk an diese Wörter: der, die, das, ein, eine.'),
  R('artikel-2', 'artikel', 'Nur eines dieser Nomen ist ein Femininum. Welches?', ['Laterne', 'Hammer', 'Tor'], 'Setze der, die oder das vor das Nomen. Ein Femininum hat den Artikel „die“.'),
  R('artikel-3', 'artikel', 'Nur eines dieser Nomen ist ein Neutrum. Welches?', ['Silber', 'Berg', 'Höhle'], 'Setze der, die oder das vor das Nomen. Ein Neutrum hat den Artikel „das“.'),
  R('mehrzahl-1', 'mehrzahl', 'Im Singular bin ich ein Zwerg. Wie heiße ich im Plural?', ['die Zwerge', 'die Zwergen', 'die Zwergs'], 'Probiere es mit „viele“: ein Zwerg – viele …'),
  R('mehrzahl-2', 'mehrzahl', 'Welches Nomen sieht im Singular und im Plural gleich aus?', ['Zimmer', 'Hammer', 'Kammer'], 'Probiere es aus: ein Zimmer – viele …, ein Hammer – viele …'),
  R('mehrzahl-3', 'mehrzahl', 'Welches Nomen bekommt im Plural einen Umlaut?', ['Schatz', 'Stein', 'Stern'], 'Umlaute sind ä, ö und ü. Sprich: viele …'),
  R('wortarten-1', 'wortarten', 'Ich sage, wie etwas ist: hell, alt, schwer. Welche Wortart bin ich?', ['das Adjektiv', 'das Nomen', 'das Verb'], 'Man kann mich steigern: hell, heller, am hellsten.'),
  R('wortarten-2', 'wortarten', 'Ich sage, was jemand tut: graben, öffnen, singen. Welche Wortart bin ich?', ['das Verb', 'das Adjektiv', 'der Artikel'], 'Man kann mich beugen: ich grabe, du gräbst, er gräbt.'),
  R('wortarten-3', 'wortarten', 'Ich vertrete ein Nomen: er, sie, es. Welche Wortart bin ich?', ['das Pronomen', 'der Artikel', 'das Adjektiv'], '„Der Zwerg gräbt. Er singt.“ Das Wort „er“ steht für den Zwerg.'),
  R('grossklein-1', 'grossklein', 'Was ist richtig geschrieben?', ['das dunkle Tor', 'das Dunkle Tor', 'das dunkle tor'], 'Nomen schreibt man groß, Adjektive klein.'),
  R('grossklein-2', 'grossklein', 'Vor mir steht „beim“, darum werde ich zum Nomen. Was ist richtig geschrieben?', ['beim Graben', 'beim graben', 'Beim graben'], '„Beim“ bedeutet „bei dem“. Nach dem Artikel wird das Verb zum Nomen.'),
  R('personal-1', 'personalformen', 'Welche Personalform fehlt? „Du … den Schlüssel.“', ['findest', 'findet', 'finden'], 'Bei „du“ endet das Verb im Präsens auf -st.'),
  R('personal-2', 'personalformen', 'Welche Personalform passt zum Pronomen „ihr“?', ['öffnet', 'öffne', 'öffnen'], 'Sprich: ich öffne, wir öffnen, ihr …'),
  R('zeit-1', 'zeitformen', 'Heute grabe ich. Wie heißt das im Präteritum?', ['ich grub', 'ich grabte', 'ich habe gegraben'], '„Graben“ ist ein starkes Verb: Der Vokal im Stamm ändert sich.'),
  R('zeit-2', 'zeitformen', 'Ich bestehe aus „haben“ oder „sein“ im Präsens und einem Partizip II. Welche Zeitform bin ich?', ['das Perfekt', 'das Präsens', 'das Präteritum'], 'Ein Beispiel für mich: „Der Zwerg hat gesungen.“'),
  R('zeit-3', 'zeitformen', 'In welcher Zeitform steht der Satz? „Der Zwerg öffnete das Tor.“', ['im Präteritum', 'im Präsens', 'im Perfekt'], 'Im Präsens heißt der Satz: „Der Zwerg öffnet das Tor.“'),
  R('steigerung-1', 'steigerung', 'Wie heißt der Superlativ von „hoch“?', ['am höchsten', 'am hochsten', 'höher'], 'Positiv: hoch. Komparativ: höher. Superlativ: am …'),
  R('steigerung-2', 'steigerung', 'Gut, besser, … Welche Form fehlt?', ['am besten', 'am gutesten', 'am bessersten'], 'Der Superlativ ist unregelmäßig, aber kurz.'),
  R('verlaengerung-1', 'verlaengerung', 'Ich glänze und liege tief im Berg. Wie schreibt man mich?', ['das Gold', 'das Golt', 'das Goldt'], 'Verlängere das Wort: golden.'),
  R('verlaengerung-2', 'verlaengerung', 'Auf mir liegt Schnee, in mir liegt die Mine. Wie schreibt man mich?', ['der Berg', 'der Berk', 'der Bergk'], 'Verlängere das Wort: viele Berge.'),
  R('ableitung-1', 'ableitung', 'Wir stehen im Wald und tragen Blätter. Wie schreibt man uns?', ['die Bäume', 'die Beume', 'die Boime'], 'Suche ein verwandtes Wort mit „au“: der Baum.'),
  R('ableitung-2', 'ableitung', 'Starke Zwerge haben viel von uns. Wie schreibt man uns?', ['die Kräfte', 'die Krefte', 'die Kräfde'], 'Suche ein verwandtes Wort mit „a“: die Kraft.'),
  R('doppel-1', 'doppel', 'Mit mir schlägt der Schmied zu. Wie schreibt man mich?', ['der Hammer', 'der Hamer', 'der Hahmer'], 'Sprich das Wort: Das a ist kurz. Danach steht ein Doppelkonsonant.'),
  R('doppel-2', 'doppel', 'Ich habe Stufen und führe in die Mine. Wie schreibt man mich?', ['die Treppe', 'die Trepe', 'die Trehpe'], 'Sprich das Wort: Das erste e ist kurz. Danach steht ein Doppelkonsonant.'),
  R('ie-1', 'ie', 'Auf mir wachsen Gras und Blumen. Wie schreibt man mich?', ['die Wiese', 'die Wise', 'die Wihse'], 'Das lange i schreibt man meistens „ie“.'),
  R('ie-2', 'ie', 'Das Gegenteil von hoch: Wie schreibt man mich?', ['tief', 'tif', 'tihf'], 'Das lange i schreibt man meistens „ie“.'),
  R('tzck-1', 'tzck', 'In einer Truhe liege ich gut. Wie schreibt man mich?', ['der Schatz', 'der Schaz', 'der Schazz'], 'Das a ist kurz. Nach einem kurzen Vokal steht „tz“.'),
  R('tzck-2', 'tzck', 'Auf mir trägst du deinen Rucksack. Wie schreibt man mich?', ['der Rücken', 'der Rüken', 'der Rükken'], 'Das ü ist kurz. Nach einem kurzen Vokal steht „ck“.'),
  R('komposita-1', 'komposita', 'Ich bestehe aus „der Berg“ und „das Werk“. Welchen Artikel habe ich?', ['das Bergwerk', 'der Bergwerk', 'die Bergwerk'], 'Das Grundwort steht hinten. Es bestimmt den Artikel.'),
  R('komposita-2', 'komposita', 'Wie heißt das Grundwort von „Silberschlüssel“?', ['Schlüssel', 'Silber', 'Schloss'], 'Das Grundwort steht am Ende des Kompositums.'),
  R('satz-1', 'satzglieder', '„Das Tor öffnet der Zwerg.“ Welches Satzglied ist das Subjekt?', ['der Zwerg', 'das Tor', 'öffnet'], 'Frage: Wer oder was öffnet?'),
  R('satz-2', 'satzglieder', 'Im Aussagesatz stehe ich mit meiner Personalform immer an zweiter Stelle. Wer bin ich?', ['das Prädikat', 'das Subjekt', 'das Objekt'], 'Frage nach mir: Was tut jemand? Was geschieht?'),
  R('satz-3', 'satzglieder', '„Der Zwerg singt im Stollen.“ Welches Satzglied ist „im Stollen“?', ['die Adverbiale des Ortes', 'das Subjekt', 'das Prädikat'], 'Frage: Wo singt der Zwerg?'),
  R('fall-1', 'faelle', 'Nach mir fragt man mit „Wem?“. Welcher Fall bin ich?', ['der Dativ', 'der Akkusativ', 'der Genitiv'], '„Ich helfe dem Zwerg.“ Wem helfe ich?'),
  R('fall-2', 'faelle', '„Der Zwerg trägt den Hammer.“ In welchem Fall steht „den Hammer“?', ['im Akkusativ', 'im Nominativ', 'im Dativ'], 'Frage: Wen oder was trägt der Zwerg?'),
  R('feld-1', 'wortfelder', 'Welches Verb gehört nicht zum Wortfeld „gehen“?', ['flüstern', 'schleichen', 'wandern'], 'Was davon machst du mit dem Mund und nicht mit den Füßen?'),
  R('feld-2', 'wortfelder', 'Welches Nomen gehört zur Wortfamilie „graben“?', ['das Grab', 'das Gras', 'der Graf'], 'Wörter einer Wortfamilie haben den gleichen Wortstamm: grab.'),
  // Klasse 7 und 8
  R('passiv-1', 'passiv', 'Bei mir ist wichtig, was geschieht, und nicht, wer es tut. Wer bin ich?', ['das Passiv', 'das Aktiv', 'das Präteritum'], 'Ein Beispiel: „Das Tor wird geöffnet.“ Wer das Tor öffnet, steht nicht da.'),
  R('passiv-2', 'passiv', '„Der Gang wird gegraben.“ Wie heißt das im Perfekt?', ['Der Gang ist gegraben worden.', 'Der Gang hat gegraben.', 'Der Gang wurde gegraben.'], 'Das Passiv im Perfekt endet auf „worden“.'),
  R('zeiten-1', 'zeiten', 'Ich nenne, was noch vor dem Präteritum geschah. Welche Zeitform bin ich?', ['das Plusquamperfekt', 'das Perfekt', 'das Futur II'], 'Ein Beispiel: „Nachdem der Zwerg gegraben hatte, schlief er.“'),
  R('zeiten-2', 'zeiten', 'In welcher Zeitform steht der Satz? „Der Zwerg wird das Tor öffnen.“', ['im Futur I', 'im Präsens', 'im Futur II'], 'Achte auf „wird“ und den Infinitiv am Ende.'),
  R('konjunktiv-1', 'konjunktiv', 'Ich zeige, was nur gedacht ist: ich wäre, ich hätte, ich käme. Wer bin ich?', ['der Konjunktiv II', 'der Indikativ', 'der Imperativ'], 'Man bildet mich aus dem Präteritum, oft mit Umlaut.'),
  R('konjunktiv-2', 'konjunktiv', 'Indirekte Rede: „Der Zwerg sagt, er … müde.“ Welches Wort fehlt?', ['sei', 'ist', 'war'], 'Die indirekte Rede steht im Konjunktiv I.'),
  R('dass-1', 'dass', 'Vor mir steht ein Komma, und „welches“ passt nicht an meine Stelle. Wie schreibt man mich?', ['dass', 'das', 'daß'], 'Passt „dieses“ oder „welches“ nicht, bist du bei der Konjunktion.'),
  R('dass-2', 'dass', '„Das Tor, … im Berg liegt, ist alt.“ Welches Wort fehlt?', ['das', 'dass', 'daß'], 'Mach die Ersatzprobe: Passt „welches“?'),
  R('nebensatz-1', 'nebensatz', 'Bei mir steht die Personalform am Ende, und allein kann ich nicht stehen. Wer bin ich?', ['der Nebensatz', 'der Hauptsatz', 'das Subjekt'], 'Ein Beispiel: „…, weil der Zwerg müde ist“.'),
  R('nebensatz-2', 'nebensatz', 'Welches Wort leitet einen Nebensatz ein?', ['obwohl', 'und', 'denn'], 'Bilde einen Satz und achte darauf, ob das Verb ans Ende rückt.'),
  R('adverbiale-1', 'adverbiale', 'Nach mir fragt man mit „Warum?“. Welche adverbiale Bestimmung bin ich?', ['die des Grundes', 'die des Ortes', 'die der Zeit'], 'Ein Beispiel: „Wegen des Sturms bleibt das Tor zu.“'),
  R('adverbiale-2', 'adverbiale', '„Der Zwerg gräbt mit großer Mühe.“ Was gibt „mit großer Mühe“ an?', ['die Art und Weise', 'den Ort', 'den Grund'], 'Frage: Wie gräbt der Zwerg?'),
  R('attribute-1', 'attribute', 'Ich bin kein eigenes Satzglied. Ich beschreibe ein Nomen genauer. Wer bin ich?', ['das Attribut', 'das Prädikat', 'das Objekt'], 'Bei „das alte Tor“ bin ich das Wort „alte“.'),
  R('attribute-2', 'attribute', '„Der Hammer des Schmieds ist schwer.“ Was für ein Attribut ist „des Schmieds“?', ['ein Genitivattribut', 'ein Adjektivattribut', 'ein Relativsatz'], 'Frage: Wessen Hammer ist schwer?'),
  // Oberstufe
  R('stilmittel-1', 'stilmittel', 'Ich übertrage ein Bild und brauche dafür kein „wie“. Wer bin ich?', ['die Metapher', 'der Vergleich', 'die Anapher'], 'Ein Beispiel für mich: „Der Berg hat ein Herz aus Gold.“'),
  R('stilmittel-2', 'stilmittel', '„Der Berg schläft und atmet schwer.“ Welches rhetorische Mittel steckt darin?', ['die Personifikation', 'die Hyperbel', 'die Ellipse'], 'Wer kann eigentlich schlafen und atmen?'),
  R('satzgefuege-1', 'satzgefuege', 'Ich nenne einen Gegengrund, der nichts ändert. Welcher Nebensatz bin ich?', ['der Konzessivsatz', 'der Kausalsatz', 'der Finalsatz'], 'Ich beginne oft mit „obwohl“.'),
  R('satzgefuege-2', 'satzgefuege', '„Wer das Wort kennt, öffnet das Tor.“ Was ist der Nebensatz?', ['ein Subjektsatz', 'ein Objektsatz', 'ein Attributsatz'], 'Frage: Wer oder was öffnet das Tor?'),
  R('nominalstil-1', 'nominalstil', '„Weil das Tor zerstört ist“ – wie heißt das im Nominalstil?', ['wegen der Zerstörung des Tores', 'trotz der Zerstörung des Tores', 'vor der Zerstörung des Tores'], '„Weil“ nennt einen Grund.'),
  R('nominalstil-2', 'nominalstil', 'Welches Nomen gehört zum Verb „fliehen“?', ['die Flucht', 'der Flug', 'der Fluch'], 'Wer flieht, ergreift sie.'),
  R('indirekt-1', 'indirekt', 'Der Zwerg sagt, die Gäste … willkommen. Welche Form fehlt in der indirekten Rede?', ['seien', 'sind', 'waren'], 'Gesucht ist der Konjunktiv I von „sein“.'),
  R('indirekt-2', 'indirekt', 'Der Zwerg fragt: „Kennst du das Wort?“ In der indirekten Rede beginnt der Nebensatz mit …', ['ob', 'dass', 'wenn'], 'Es ist eine Frage ohne Fragewort.'),
  R('komma-1', 'komma', 'Nach welchem Wort fehlt ein Komma? „Er gräbt weiter ohne zu schlafen.“', ['nach „weiter“', 'nach „ohne“', 'nach „gräbt“'], 'Die Infinitivgruppe beginnt mit „ohne“.'),
  R('komma-2', 'komma', 'Vor welchem Wort steht immer ein Komma, wenn es zwei Satzteile verbindet?', ['vor „sondern“', 'vor „oder“', 'vor „sowie“'], 'Das Wort braucht eine Verneinung davor: nicht Gold, … Silber.'),
  R('fremdwort-1', 'fremdwort', 'Ich lasse zwei Deutungen zu und bin zwiespältig. Welches Fremdwort bin ich?', ['ambivalent', 'prägnant', 'relevant'], 'Die Vorsilbe „ambi-“ bedeutet „beide“.'),
  R('fremdwort-2', 'fremdwort', 'Ich bin nur mitgemeint und werde nicht ausgesprochen. Welches Fremdwort bin ich?', ['implizit', 'explizit', 'objektiv'], 'Mein Gegenteil bedeutet „ausdrücklich“.'),
  R('stil-1', 'stil', '„Der Stollen ist tiefer … der See.“ Welches Wort fehlt?', ['als', 'wie', 'als wie'], '„Tiefer“ ist ein Komparativ.'),
  R('stil-2', 'stil', '„Wir gedenken …“ Wie geht es richtig weiter?', ['der alten Zwerge', 'den alten Zwergen', 'die alten Zwerge'], '„Gedenken“ verlangt den Genitiv.'),
];
export const TOR = { tag: 7, raetsel: 3, gold: [2, 1], offenAb: 2, schatz: 4 }; // gold: beim ersten / zweiten Versuch; schatz: wenn das Tor aufgeht

const mische = (liste, rng) => { const l = [...liste]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
// Drei Rätsel aus verschiedenen Themen, zuerst solche, die noch nicht dran waren. Leer, wenn zu wenige Themen eingeschaltet sind.
export function waehleRaetsel(an, gesehen = [], rng = Math.random) {
  const wahl = [];
  const pool = mische(RAETSEL.filter((r) => an(r.t)), rng).sort((a, b) => gesehen.lastIndexOf(a.id) - gesehen.lastIndexOf(b.id));
  for (const r of pool) if (wahl.length < TOR.raetsel && !wahl.some((w) => w.t === r.t)) wahl.push(r);
  for (const r of pool) if (wahl.length < TOR.raetsel && !wahl.includes(r)) wahl.push(r);
  return wahl.length < TOR.raetsel ? [] : wahl.map((r) => ({ id: r.id, folge: mische([0, 1, 2], rng) }));
}
