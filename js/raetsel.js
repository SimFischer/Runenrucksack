// Rätsel für das Rätseltor (js/raetseltor.js). Reine Daten und Auswahl, ohne Oberfläche.
// t: Thema (muss die Lehrkraft eingeschaltet haben), f: Rätsel, a: Antworten (die erste ist richtig), h: Tipp nach einem Fehler
const R = (id, t, f, a, h) => ({ id, t, f, a, h });
export const RAETSEL = [
  R('artikel-1', 'artikel', 'Ich bin eine Nachsilbe. Alle Nomen mit mir haben den Artikel „der“: Feigling, Häupt…', ['-ling', '-keit', '-ment'], 'Denk an Lehrling und Schmetterling.'),
  R('artikel-2', 'artikel', 'Nur eines dieser Nomen ist ein Femininum. Welches?', ['Finsternis', 'Geheimnis', 'Hindernis'], 'Die meisten Nomen auf -nis sind Neutra. Setze den Artikel davor.'),
  R('artikel-3', 'artikel', 'Nur eines dieser Nomen ist ein Neutrum. Welches?', ['Eigentum', 'Reichtum', 'Irrtum'], 'Zwei Nomen auf -tum sind Ausnahmen und haben den Artikel „der“.'),
  R('mehrzahl-1', 'mehrzahl', 'Ein Stadion, viele … Wie heiße ich im Plural?', ['die Stadien', 'die Stadions', 'die Stadione'], 'Es geht wie bei „das Gymnasium“ und „das Aquarium“.'),
  R('mehrzahl-2', 'mehrzahl', 'Welches Nomen sieht im Singular und im Plural gleich aus?', ['Splitter', 'Kloster', 'Stachel'], 'Probiere es mit „viele“. Achte auf Umlaut und Endung.'),
  R('mehrzahl-3', 'mehrzahl', 'Ich habe zwei Plurale: Auf den einen sitzt man, in den anderen liegt Geld. Wer bin ich?', ['die Bank', 'der Stuhl', 'die Truhe'], 'Die Plurale heißen Bänke und Banken.'),
  R('wortarten-1', 'wortarten', 'Ich verändere meine Form nie und sage, wann oder wo etwas geschieht: heute, dort, oft. Wer bin ich?', ['das Adverb', 'das Adjektiv', 'das Verb'], 'Ein Adjektiv könnte man vor ein Nomen setzen und beugen: das helle Licht.'),
  R('wortarten-2', 'wortarten', 'Ich verbinde Wörter und Sätze: und, weil, obwohl. Welche Wortart bin ich?', ['die Konjunktion', 'die Präposition', 'das Pronomen'], 'Präpositionen stehen vor einem Nomen: hinter dem Tor.'),
  R('wortarten-3', 'wortarten', 'Welche Wortart ist „ohne“? „Der Zwerg geht ohne den Helm.“', ['Präposition', 'Konjunktion', 'Adverb'], 'Das Wort steht vor einem Nomen mit Artikel und bestimmt dessen Kasus.'),
  R('grossklein-1', 'grossklein', 'Was ist richtig geschrieben?', ['etwas Geheimnisvolles', 'etwas geheimnisvolles', 'Etwas geheimnisvolles'], 'Nach „etwas“ wird das Adjektiv zum Nomen.'),
  R('grossklein-2', 'grossklein', 'Vor mir steht „beim“, darum werde ich zum Nomen. Was ist richtig geschrieben?', ['beim Graben', 'beim graben', 'Beim graben'], '„Beim“ bedeutet „bei dem“. Nach dem Artikel wird das Verb zum Nomen.'),
  R('personal-1', 'personalformen', 'Welcher Imperativ ist richtig?', ['Nimm den Schlüssel!', 'Nehme den Schlüssel!', 'Nehm den Schlüssel!'], 'Denk an „du nimmst“. Der Vokal bleibt im Imperativ gleich.'),
  R('personal-2', 'personalformen', '„Der Zwerg will das Tor öffnen.“ Welches Verb ist finit?', ['will', 'öffnen', 'keines von beiden'], 'Das finite Verb verändert sich, wenn das Subjekt im Plural steht.'),
  R('zeit-1', 'zeitformen', 'Wie heißt das Präteritum von „ich schließe“?', ['ich schloss', 'ich schließte', 'ich schloß'], 'Der Vokal ändert sich und ist kurz. Danach steht ss.'),
  R('zeit-2', 'zeitformen', 'Ich bestehe aus „haben“ oder „sein“ im Präsens und einem Partizip II. Welche Zeitform bin ich?', ['das Perfekt', 'das Präsens', 'das Präteritum'], 'Ein Beispiel für mich: „Der Zwerg hat gesungen.“'),
  R('zeit-3', 'zeitformen', 'In welcher Zeitform steht der Satz? „Der Zwerg wird das Tor öffnen.“', ['im Futur', 'im Präsens', 'im Perfekt'], 'Achte auf „wird“ und den Infinitiv am Ende.'),
  R('steigerung-1', 'steigerung', 'Wie heißt der Superlativ von „hoch“?', ['am höchsten', 'am hochsten', 'höher'], 'Positiv: hoch. Komparativ: höher. Superlativ: am …'),
  R('steigerung-2', 'steigerung', 'Gut, besser, … Welche Form fehlt?', ['am besten', 'am gutesten', 'am bessersten'], 'Der Superlativ ist unregelmäßig, aber kurz.'),
  R('verlaengerung-1', 'verlaengerung', 'Wer mich hat, kann warten. Wie schreibt man mich?', ['die Geduld', 'die Gedult', 'die Geduldt'], 'Verlängere das Wort: geduldig.'),
  R('verlaengerung-2', 'verlaengerung', 'So ruft der Hauptmann, wenn alle umkehren sollen. Wie schreibt man mich?', ['der Rückzug', 'der Rückzuk', 'der Rükzug'], 'Verlängere das Wort: die Rückzüge. Und das ü ist kurz.'),
  R('ableitung-1', 'ableitung', 'Mich hört man, aber man sieht mich nicht. Wie schreibt man mich?', ['das Geräusch', 'das Gereusch', 'das Geroisch'], 'Suche ein verwandtes Wort mit „au“: rauschen.'),
  R('ableitung-2', 'ableitung', 'Das Gegenteil von selten: Wie schreibt man mich?', ['häufig', 'heufig', 'häuffig'], 'Suche ein verwandtes Wort mit „au“: der Haufen.'),
  R('doppel-1', 'doppel', 'Ich zeige dir immer, wo Norden ist. Wie schreibt man mich?', ['der Kompass', 'der Kompas', 'der Kompaß'], 'Der Plural heißt: die Kompas-se.'),
  R('doppel-2', 'doppel', 'Mich hat man vor dem Essen. Wie schreibt man mich?', ['der Appetit', 'der Apetit', 'der Appetitt'], 'Am Anfang steht ein Doppelkonsonant, am Ende nicht.'),
  R('ie-1', 'ie', 'In mir wohnen Gespenster, denn meine Mauern sind verfallen. Wie schreibt man mich?', ['die Ruine', 'die Ruiene', 'die Ruihne'], 'Ich bin eine Ausnahme wie „die Maschine“.'),
  R('ie-2', 'ie', 'Soldaten tun es im Gleichschritt. Wie schreibt man mich?', ['marschieren', 'marschiren', 'maschieren'], 'Verben auf -ieren schreibt man immer mit „ie“.'),
  R('tzck-1', 'tzck', 'Ich bin sehr, sehr klein. Wie schreibt man mich?', ['winzig', 'wintzig', 'winzich'], 'Nach l, n und r steht nie „tz“.'),
  R('tzck-2', 'tzck', 'Ich dauere nur ganz kurz. Wie schreibt man mich?', ['der Augenblick', 'der Augenblik', 'der Augenplick'], 'Das i ist kurz. Nach einem kurzen Vokal steht „ck“.'),
  R('komposita-1', 'komposita', 'Welches Kompositum beginnt mit einem Verb?', ['Schleifstein', 'Edelstein', 'Mauerstein'], 'Was macht man mit der Klinge? Man schleift sie.'),
  R('komposita-2', 'komposita', 'Wie heißt das Grundwort von „Silberschlüssel“?', ['Schlüssel', 'Silber', 'Schloss'], 'Das Grundwort steht am Ende des Kompositums.'),
  R('satz-1', 'satzglieder', '„Das Tor öffnet der Zwerg.“ Welches Satzglied ist das Subjekt?', ['der Zwerg', 'das Tor', 'öffnet'], 'Frage: Wer oder was öffnet?'),
  R('satz-2', 'satzglieder', 'Im Aussagesatz stehe ich mit meiner Personalform immer an zweiter Stelle. Wer bin ich?', ['das Prädikat', 'das Subjekt', 'das Objekt'], 'Frage nach mir: Was tut jemand? Was geschieht?'),
  R('satz-3', 'satzglieder', '„Der Zwerg singt im Stollen.“ Welches Satzglied ist „im Stollen“?', ['die Adverbiale des Ortes', 'das Subjekt', 'das Prädikat'], 'Frage: Wo singt der Zwerg?'),
  R('fall-1', 'faelle', 'Nach mir fragt man mit „Wem?“. Welcher Fall bin ich?', ['der Dativ', 'der Akkusativ', 'der Genitiv'], '„Ich helfe dem Zwerg.“ Wem helfe ich?'),
  R('fall-2', 'faelle', '„Der Zwerg trägt den Hammer.“ In welchem Fall steht „den Hammer“?', ['im Akkusativ', 'im Nominativ', 'im Dativ'], 'Frage: Wen oder was trägt der Zwerg?'),
  R('feld-1', 'wortfelder', 'Welches Verb gehört nicht zum Wortfeld „gehen“?', ['flüstern', 'schleichen', 'wandern'], 'Was davon machst du mit dem Mund und nicht mit den Füßen?'),
  R('feld-2', 'wortfelder', 'Welches Nomen gehört zur Wortfamilie „graben“?', ['das Grab', 'das Gras', 'der Graf'], 'Wörter einer Wortfamilie haben den gleichen Wortstamm: grab.'),
  R('steigerung-3', 'steigerung', '„Der Riese ist genauso alt … der Drache.“ Welches Wort fehlt?', ['wie', 'als', 'als wie'], 'Beide sind gleich alt. „Als“ steht nur nach dem Komparativ.'),
  R('feld-3', 'wortfelder', 'Welches Verb passt? „Mit verletztem Fuß … der Zwerg nach Hause.“', ['humpelt', 'stolziert', 'stürmt'], 'Mit einem verletzten Fuß geht man ungleichmäßig.'),
  R('satzbau-1', 'satzbau', 'Ich bestehe nur aus Hauptsätzen. Wer bin ich?', ['die Satzreihe', 'das Satzgefüge', 'der Nebensatz'], 'Ein Beispiel für mich: „Der Zwerg gräbt und die Eule schläft.“'),
  R('satzbau-2', 'satzbau', '„… das Tor klemmt, kommen wir nicht hinein.“ Welches Wort fehlt?', ['Weil', 'Denn', 'Aber'], 'Das finite Verb „klemmt“ steht am Ende des Teilsatzes.'),
  R('satzbau-3', 'satzbau', 'Welcher Satz ist ein Satzgefüge?', ['Er gräbt, obwohl er müde ist.', 'Er ist müde, aber er gräbt.', 'Er gräbt und er singt.'], 'Suche den Nebensatz: Dort steht das finite Verb am Ende.'),
  R('pronomen-1', 'pronomen', 'Ich zeige, wem etwas gehört: mein, dein, euer. Wer bin ich?', ['das Possessivpronomen', 'das Personalpronomen', 'das Demonstrativpronomen'], '„Possessiv“ kommt von besitzen.'),
  R('pronomen-2', 'pronomen', '„Der Zwerg hilft der Eule.“ Welches Pronomen ersetzt „der Eule“?', ['ihr', 'sie', 'ihm'], 'Frage: Wem hilft der Zwerg? Das Pronomen steht auch im Dativ.'),
  R('wortbildung-1', 'wortbildung', 'Wie heißt der Wortstamm von „Verfolgung“?', ['folg', 'ver', 'ung'], 'Suche den Teil, der auch in „folgen“ und „Gefolge“ steckt.'),
  R('wortbildung-2', 'wortbildung', 'Welches Adjektiv gehört zu „der Neid“?', ['neidisch', 'neidig', 'neidlich'], 'Es endet wie „regnerisch“ und „stürmisch“.'),
  R('slaute-1', 'slaute', 'Ich bin ein Kerker tief unter der Burg. Wie schreibt man mich?', ['das Verlies', 'das Verließ', 'das Verliess'], '„Er verließ das Haus“ ist ein anderes Wort. Der Plural klingt weich: die Verliese.'),
  R('slaute-2', 'slaute', 'Das Wasser fließt. Gestern … es auch.', ['floss', 'floß', 'flos'], 'Im Präteritum ist das o kurz.'),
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
