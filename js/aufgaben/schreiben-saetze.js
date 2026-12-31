// Sätze für die Rechtschreibthemen ab Klasse 7 (schreiben.js). Alle Sätze sind von Hand geschrieben.
// Eine Zeile je Aufgabe, Spalten durch | getrennt. Schreibungen, die es zweimal gibt (kennenlernen, kennen lernen),
// kommen nicht vor. Maßstab ist das amtliche Regelwerk von 2024.
const zeilen = (text) => text.trim().split('\n').map((z) => z.trim());
const tabelle = (text, felder) => zeilen(text).map((z) => Object.fromEntries(z.split('|').map((w, i) => [felder[i], w])));

// ---------- Groß oder klein: schwierige Fälle ----------
export const GROSS_KLEIN = tabelle(`
  1|Dem Lehrling wird beim Abstieg ___.|angst|v
  1|Vor lauter ___ ließ er die Fackel fallen.|Angst|o
  1|Der Händler ist seit dem Winter ___.|pleite|v
  1|Die ___ des Händlers überrascht niemanden.|Pleite|o
  1|Borga ist an dem Streit nicht ___.|schuld|v
  1|Die Zwerge geben dem Nebel die ___.|Schuld|o
  1|Theron ist das lange Warten ___.|leid|v
  1|Der Krieg brachte großes ___ über das Land.|Leid|o
  1|Sie fanden den Stollen ___ einer alten Karte.|dank|p
  1|Zum ___ schenkte ihnen die Elfe ein Seil.|Dank|o
  1|Die Reiter brachen ___ des Sturms auf.|trotz|p
  1|Aus ___ blieb der kleine Troll im Regen stehen.|Trotz|o
  1|Das Tor schließt ___ Vertrag bei Sonnenuntergang.|laut|p
  1|Im Keller hörten sie keinen einzigen ___.|Laut|o
  1|Wir brauchen nur ein ___ Geduld.|bisschen|z
  1|Am Ufer lagen nur ein ___ Steine.|paar|z
  1|Eadrun kaufte ein neues ___ Stiefel.|Paar|o
  2|Im ___ und Ganzen ist der Plan gelungen.|Großen|n
  2|Im ___ hören die Kinder auf die Eule.|Allgemeinen|n
  2|Im ___ erklärt Theron den Plan.|Folgenden|n
  2|Als ___ prüft Borga das Schloss.|Nächstes|n
  2|Die Wache hat das ___ verhindert.|Schlimmste|n
  2|Jeder ___ muss auf seine Laterne achten.|Einzelne|n
  2|Faelith kam als ___ durch das Tor.|Erste|n
  2|Nach langem ___ und Her stimmte der Rat zu.|Hin|n
  2|Das ständige ___ der Kobolde weckt den Troll.|Kichern|n
  2|Die Elfe bot dem Zwerg das ___ an.|Du|n
  2|Auf ein klares ___ wartete der Bote vergeblich.|Ja|n
  2|Dieser Weg ist am ___.|kürzesten|s
  2|Von allen Wachen ruft sie am ___.|lautesten|s
  2|Bei Vollmond wirkt der Zauber am ___.|besten|s
  2|Die ___ kennen sich seit ihrer Kindheit.|beiden|z
  2|Davon hat ___ etwas gewusst.|niemand|z
  2|Die alten Stiefel drücken, die ___ passen gut.|neuen|k
  2|Von den Truhen ist nur die ___ verschlossen.|große|k
  2|Borga trägt den leichten Helm, Theron den ___.|schweren|k
  2|Morgen ___ treffen wir uns am Tor.|Abend|t
  2|Seit gestern ___ schneit es.|Mittag|t
  2|Am ___ brechen wir auf.|Dienstagmorgen|t
  2|Theron übt jeden ___ einen Zauber.|Morgen|t
  2|Die Wache trinkt ___ nur Wasser.|nachts|u
  2|Der Markt öffnet nur ___.|samstags|u
  2|Die Händler kommen ___ ins Dorf.|montagabends|u
  2|Wir reiten erst ___ weiter.|übermorgen|u
  3|Karl der ___ ließ viele Burgen bauen.|Große|e
  3|Der ___ Ozean ist größer als alle Kontinente zusammen.|Stille|e
  3|Am Nordhimmel leuchtet der ___ Wagen.|Große|e
  3|Das ___ Kreuz hilft auf der ganzen Welt.|Rote|e
  3|Der ___ Weltkrieg endete 1918.|Erste|e
  3|Am ___ Abend brennen viele Kerzen.|Heiligen|e
  3|Die ___ Mauer ist viele Tausend Kilometer lang.|Chinesische|e
  3|Die ___ Revolution begann 1789.|Französische|e
  3|Der ___ Dom steht am Rhein.|Kölner|r
  3|Wir besuchten den ___ Hafen.|Hamburger|r
  3|Auf dem Markt gibt es ___ Käse.|Schweizer|r
  3|Die Händlerin trinkt gern ___ Tee.|indischen|i
  3|Er singt ein altes ___ Lied.|irisches|i
  3|Sie liest einen ___ Roman.|französischen|i
  3|Im Schiff versteckte sich ein ___ Passagier.|blinder|f
  3|Für die Königin liegt der ___ Teppich bereit.|rote|f
  3|Der ___ Kern der Gruppe blieb bis zuletzt.|harte|f`, ['stufe', 'satz', 'r', 'art']);
export const GROSS_KLEIN_MERKE = {
  v: ['fall-verblasst', 'Mit „sein“, „bleiben“ und „werden“ schreibt man angst, leid, pleite und schuld klein.'],
  p: ['fall-verblasst', 'Hier ist das Wort eine Präposition wie „wegen“. Darum schreibt man es klein.'],
  o: ['fall-verblasst', 'Hier ist das Wort ein echtes Nomen. Ein Artikel oder ein Adjektiv steht davor oder passt davor.'],
  z: ['fall-nomen', 'Zahlwörter und Pronomen wie „ein bisschen“, „ein paar“, „beide“ und „niemand“ schreibt man klein.'],
  n: ['fall-nomen', 'Das Wort wird wie ein Nomen gebraucht. Oft steckt der Artikel in „im“, „am“ oder „zum“.'],
  s: ['fall-nomen', 'Frage: „Wie?“ Beim Superlativ mit „am“ bleibt das Adjektiv klein.'],
  k: ['fall-nomen', 'Das Nomen wurde schon genannt und lässt sich ergänzen. Das Adjektiv bleibt klein.'],
  t: ['fall-zeit', 'Tageszeiten und Wochentage sind Nomen, auch nach „heute“, „gestern“ und „morgen“.'],
  u: ['fall-zeit', 'Das ist ein Adverb, denn es steht kein Artikel davor. Viele dieser Wörter enden auf -s.'],
  e: ['fall-name', 'Das Adjektiv gehört zu einem Eigennamen. Darum schreibt man es groß.'],
  r: ['fall-name', 'Ableitungen von Ortsnamen auf -er schreibt man immer groß.'],
  i: ['fall-name', 'Ableitungen auf -isch schreibt man klein, wenn sie nicht zu einem Eigennamen gehören.'],
  f: ['fall-name', 'Das ist eine feste Wendung, aber kein Eigenname. Das Adjektiv bleibt klein.'],
};

// ---------- Getrennt oder zusammen ----------
// Stufe, Satz, getrennt, zusammen, richtig (g oder z), Merksatz oder Schlüssel in GETRENNT_MERKE
export const GETRENNT = tabelle(`
  1|Im Sommer wollen die Kinder ___.|Rad fahren|radfahren|g|nv
  1|Am Abend will Borga ___.|Karten spielen|kartenspielen|g|nv
  1|Vor dem Drachen muss niemand ___.|Angst haben|angsthaben|g|nv
  1|Der kleine Drache muss erst ___.|fliegen lernen|fliegenlernen|g|vv
  1|Die Reiter wollen heute früh ___.|schlafen gehen|schlafengehen|g|vv
  1|Am Fluss wollen die Zwerge ___.|baden gehen|badengehen|g|vv
  1|Bis zum Abend muss der Helm ___.|fertig sein|fertigsein|g|se
  1|Nach dem Kampf wollen die Freunde ___.|zusammen sein|zusammensein|g|se
  1|Bald wird der Winter ___.|vorbei sein|vorbeisein|g|se
  1|Das ___ macht den Kindern Spaß.|Rad Fahren|Radfahren|z|no
  1|Beim ___ verliert Theron immer.|Karten Spielen|Kartenspielen|z|no
  1|Zum ___ braucht der Drache Platz.|Fliegen Lernen|Fliegenlernen|z|no
  1|Der Bote soll sofort ___.|zurück kommen|zurückkommen|z|pa
  1|Sie müssen den schweren Stein ___.|weg rollen|wegrollen|z|pa
  1|Wir wollen leise am Troll ___.|vorbei schleichen|vorbeischleichen|z|pa
  1|Die Wache darf niemanden ___.|herein lassen|hereinlassen|z|pa
  1|Eadrun will das Pferd ___.|los binden|losbinden|z|pa
  2|Viele Ritter wollen am Turnier ___.|Teil nehmen|teilnehmen|z|bl
  2|Die Mauer muss dem Sturm ___.|Stand halten|standhalten|z|bl
  2|Das Fest soll im Mai ___.|statt finden|stattfinden|z|bl
  2|Das wird dem Ork noch ___.|Leid tun|leidtun|z|bl
  2|Auf dem See kann man im Winter ___.|Eis laufen|eislaufen|z|bl
  2|Das alte Brot ist ___.|Stein hart|steinhart|z|ad
  2|Der Schnee liegt ___.|Meter hoch|meterhoch|z|ad
  2|Nach dem Regen war der Mantel ___.|tropf nass|tropfnass|z|ad
  2|In der Nacht wird es ___.|bitter kalt|bitterkalt|z|vs
  2|Die Suppe ist nur noch ___.|lau warm|lauwarm|z|vs
  2|Hat ___ den Schlüssel gesehen?|irgend jemand|irgendjemand|z|ir
  2|Im Wald knackte ___.|irgend etwas|irgendetwas|z|ir
  2|Das Boot treibt ___.|Strom abwärts|stromabwärts|z|wi
  2|Der Adler stürzte sich ___ ins Tal.|Kopf über|kopfüber|z|wi
  2|Der Troll ist ___ böse.|gar nicht|garnicht|g|ge
  2|Im Keller gibt es ___ Licht.|gar kein|garkein|g|ge
  2|Für die Reise haben wir ___ Zeit.|zu wenig|zuwenig|g|zu
  2|Der Esel trägt ___ Gepäck.|zu viel|zuviel|g|zu
  2|Weißt du, ___ Orks dort warten?|wie viele|wieviele|g|zu
  2|Heute Nacht soll Borga ___.|Wache halten|wachehalten|g|nv
  3|Das Wort „Burgtor“ musst du ___.|zusammen schreiben|zusammenschreiben|z|„Zusammenschreiben“ heißt hier: als ein Wort schreiben.
  3|Den Brief an den König wollen wir ___.|zusammen schreiben|zusammenschreiben|g|„Zusammen“ heißt hier: gemeinsam.
  3|Nach der Heilung konnte der Zwerg endlich ___.|wieder sehen|wiedersehen|g|„Wieder“ heißt hier: erneut. Der Zwerg war blind und sieht nun wieder.
  3|Im Frühling wollen sich die Freunde ___.|wieder sehen|wiedersehen|z|„Sich wiedersehen“ heißt: sich noch einmal treffen.
  3|Das Gericht will die Angeklagte ___.|frei sprechen|freisprechen|z|„Freisprechen“ heißt: für unschuldig erklären.
  3|Eine gute Rednerin kann ohne Zettel ___.|frei sprechen|freisprechen|g|„Frei“ sagt hier, wie sie spricht.
  3|Das Rechnen wird dem Troll ___.|schwer fallen|schwerfallen|z|„Schwerfallen“ heißt: Mühe machen.
  3|Auf dem nassen Eis kann man ___.|schwer fallen|schwerfallen|g|„Schwer“ sagt hier, wie man fällt.
  3|Die Kinder dürfen beim Schmieden ___.|zu sehen|zusehen|z|„Zusehen“ heißt: zuschauen.
  3|Im Nebel gibt es nichts ___.|zu sehen|zusehen|g|„Zu“ gehört hier zum Infinitiv „sehen“.
  3|Der neue Plan wird der Königin ___.|zu sagen|zusagen|z|„Zusagen“ heißt hier: gefallen.
  3|Dazu hat der Bote nichts ___.|zu sagen|zusagen|g|„Zu“ gehört hier zum Infinitiv „sagen“.
  3|Du kannst bleiben, ___ du willst.|so lange|solange|z|Die Konjunktion „solange“ leitet einen Nebensatz ein.
  3|Warum hast du ___ gewartet?|so lange|solange|g|„So lange“ nennt hier eine Dauer.
  3|Ich rufe, ___ ich Rauch sehe.|so bald|sobald|z|Die Konjunktion „sobald“ leitet einen Nebensatz ein.
  3|Komm bitte ___ wie möglich zurück.|so bald|sobald|g|„So … wie“ ist ein Vergleich.
  3|Das Tor ist zu, ___ ich weiß.|so viel|soviel|z|Die Konjunktion „soviel“ leitet einen Nebensatz ein.
  3|Iss nicht ___ Kuchen vor der Reise!|so viel|soviel|g|„So viel“ nennt hier eine Menge.
  3|Wir helfen dir gern, ___ wir Zeit haben.|so fern|sofern|z|Die Konjunktion „sofern“ heißt „falls“ und leitet einen Nebensatz ein.
  3|Die Berge sind noch ___.|so fern|sofern|g|„So fern“ heißt: so weit weg.
  3|Das Dorf ist sicher, ___ man es sehen kann.|so weit|soweit|z|Die Konjunktion „soweit“ leitet einen Nebensatz ein.
  3|Der Weg war ___, dass alle hinkten.|so weit|soweit|g|„So weit“ nennt hier eine Entfernung.
  3|Der Pass ist ___ gesperrt.|zur Zeit|zurzeit|z|„Zurzeit“ heißt: im Moment.
  3|Der Turm entstand ___ der ersten Könige.|zur Zeit|zurzeit|g|„Zur Zeit“ nennt hier eine Epoche. Danach folgt ein Genitiv.
  3|Der Rat lobt sie ___.|zu Recht|zurecht|g|„Zu Recht“ heißt: mit gutem Grund.
  3|Im Nebel findet sich niemand ___.|zu Recht|zurecht|z|„Sich zurechtfinden“ ist ein zusammengesetztes Verb.
  3|Der Rat will den König auf sein Wort ___.|fest nageln|festnageln|z|„Festnageln“ heißt hier: auf etwas verpflichten.`, ['stufe', 'satz', 'g', 'z', 'r', 'art']);
export const GETRENNT_MERKE = {
  nv: 'Nomen und Verb schreibt man meist getrennt: Rad fahren, Feuer machen.',
  vv: 'Zwei Verben schreibt man meist getrennt: fliegen lernen.',
  se: 'Verbindungen mit „sein“ schreibt man getrennt: fertig sein.',
  no: 'Aus der Verbindung ist ein Nomen geworden. Man schreibt sie zusammen und groß: das Radfahren.',
  pa: 'Der erste Teil gehört fest zum Verb und wird betont: zurückkommen, wegrollen.',
  bl: 'Bei einigen Verben ist das Nomen verblasst: teilnehmen, standhalten, stattfinden, leidtun, eislaufen.',
  ad: 'Das Adjektiv verkürzt eine Wortgruppe: hart wie Stein, also steinhart.',
  vs: 'Der erste Teil verstärkt oder schwächt das Adjektiv: bitterkalt, lauwarm.',
  ir: 'Verbindungen mit „irgend-“ schreibt man zusammen.',
  wi: 'Dieses Adverb ist zu einem Wort geworden: stromabwärts, kopfüber.',
  ge: '„Gar nicht“ und „gar kein“ schreibt man immer getrennt.',
  zu: '„Zu viel“, „zu wenig“ und „wie viele“ schreibt man getrennt.',
};
export const GETRENNT_REGEL = { nv: 'getrennt-verb', vv: 'getrennt-verb', se: 'getrennt-verb', no: 'getrennt-verb', pa: 'getrennt-verb' };
export const GETRENNT_KARTEN = {
  1: { g: ['Rad + fahren', 'fliegen + lernen', 'fertig + sein', 'Feuer + machen', 'baden + gehen'], z: ['zurück + kommen', 'weg + rollen', 'los + binden', 'herein + lassen', 'vorbei + reiten'] },
  2: { g: ['gar + nicht', 'zu + viel', 'wie + viele', 'gar + kein', 'zu + wenig'], z: ['stein + hart', 'irgend + wo', 'teil + nehmen', 'bitter + kalt', 'strom + abwärts'] },
};

// ---------- Schwierige Wörter ----------
export const SCHWIERIG = tabelle(`
  1|Die Glocke läutet schon ___.|wieder|wider|w
  1|Dein ___ ärgert den König.|Widerspruch|Wiederspruch|w
  1|Die Burg kann dem Angriff ___.|widerstehen|wiederstehen|w
  1|Theron wartet auf eine ___ des Zaubers.|Wiederholung|Widerholung|w
  1|Der alte Baum ist seit Jahren ___.|tot|tod|t
  1|Die Eule blickte uns ___ an.|todernst|toternst|t
  1|Nach drei Tagen war die Reise ___ vorbei.|endlich|entlich|e
  1|Der Weg durch die Wüste scheint ___.|endlos|entlos|e
  1|Das ist die ___ Fassung des Vertrags.|endgültige|entgültige|e
  1|Vor dem Tor müssen wir uns ___.|entscheiden|endscheiden|e
  1|Die Händlerin verlangt dafür kein ___.|Entgelt|Endgelt|e
  1|Ihr ___ gestern sehr mutig.|wart|ward|„Wart“ gehört zu „war“: ich war, ihr wart.
  1|Die Elfe singt ein trauriges ___.|Lied|Lid|Ein Lied singt man. Das Lid gehört zum Auge.
  1|Dem müden Riesen fällt ein ___ zu.|Lid|Lied|Das Lid gehört zum Auge. Ein Lied singt man.
  1|Im Ofen liegt ein frischer ___ Brot.|Laib|Leib|Brot und Käse gibt es als Laib. Der Leib ist der Körper.
  1|Auf der Harfe ist eine ___ gerissen.|Saite|Seite|Harfe und Geige haben Saiten. Ein Buch hat Seiten.
  1|Das alte Buch hat hundert ___.|Seiten|Saiten|Ein Buch hat Seiten. Harfe und Geige haben Saiten.
  1|Der Wächter verzog keine ___.|Miene|Mine|Die Miene ist der Gesichtsausdruck. In der Mine arbeiten Zwerge.
  1|Die Quelle ist sehr ___.|ergiebig|ergibig|„Ergiebig“ und „nachgiebig“ schreibt man mit ie, aber „er gibt“ nur mit i.
  1|Der Pass ist ___ drei Tagen gesperrt.|seit|seid|„Seit“ nennt eine Zeit. „Seid“ gehört zu „sein“: ihr seid.
  1|Ihr ___ schneller als der Wind.|seid|seit|„Seit“ nennt eine Zeit. „Seid“ gehört zu „sein“: ihr seid.
  1|Alles ist anders, ___ der König fort ist.|seit|seid|„Seit“ nennt eine Zeit. „Seid“ gehört zu „sein“: ihr seid.
  1|Nach dem Marsch waren alle ___.|todmüde|totmüde|t
  1|Der Riese hat sich fast ___.|totgelacht|todgelacht|Verben schreibt man mit t: totlachen, totärgern.
  2|Der Aufsatz endet mit einer kurzen ___.|Reflexion|Reflektion|„Reflexion“ schreibt man mit x, das Verb „reflektieren“ mit k.
  2|Im ___ des Romans steht eine Familie.|Fokus|Focus|„Fokus“ schreibt man im Deutschen mit k.
  2|Im ___ läuft ein Stück über Drachen.|Theater|Teater|h
  2|Der Rat spricht über ein schwieriges ___.|Thema|Tema|h
  2|In der ___ liegen tausend Bücher.|Bibliothek|Bibliotek|h
  2|Der Brand war eine ___ für das Dorf.|Katastrophe|Katastrofe|h
  2|Das Gedicht hat vier ___.|Strophen|Strofen|h
  2|Die Trommel gibt den ___ vor.|Rhythmus|Rytmus|h
  2|Der Erzähler benutzt eine ___.|Metapher|Methapher|„Metapher“ hat nur ein h, und zwar im ph.
  2|Die ___ im Saal war feierlich.|Atmosphäre|Athmosphäre|„Atmosphäre“ hat nur ein h, und zwar im ph.
  2|Das Muster ist vollkommen ___.|symmetrisch|symetrisch|d
  2|Der Rat hat großes ___ an der Karte.|Interesse|Interresse|„Interesse“ beginnt mit der Vorsilbe „inter-“. Nur das s ist doppelt.
  2|Die beiden Wege verlaufen ___.|parallel|paralell|d
  2|Der Bote schrieb die ___ auf den Brief.|Adresse|Addresse|„Adresse“ hat nur ein d, aber zwei s.
  2|Im Turm steht ein seltsamer ___.|Apparat|Aparat|d
  2|Theron ___ seinen Fehler sofort.|korrigiert|korigiert|d
  2|Der Rat ___ die ganze Nacht.|diskutiert|diskutirt|Verben auf -ieren schreibt man mit ie: diskutieren, korrigieren.
  2|Das Objekt steht hier im ___.|Akkusativ|Akusativ|d
  3|Morgen fällt ___ der erste Schnee.|wahrscheinlich|warscheinlich|„Wahrscheinlich“ kommt von „wahr“.
  3|Sie blieb im Turm. Sie war ___ krank.|nämlich|nähmlich|„Nämlich“ kommt von „Name“ und hat kein h vor dem m.
  3|Hinter dem Hügel wartet ___ ein Troll.|vielleicht|vieleicht|„Vielleicht“ besteht aus „viel“ und „leicht“, also mit zwei l.
  3|Der Abstieg war ___ gefährlich.|ziemlich|ziehmlich|„Ziemlich“ hat kein h: Das ie ist schon lang.
  3|Der Kobold gibt eine ___ Antwort.|aggressive|agressive|d
  3|Wir danken dir im ___.|Voraus|Vorraus|„Voraus“ besteht aus „vor“ und „aus“, also mit einem r.
  3|Der Streit endet mit einem ___.|Kompromiss|Kompromis|d
  3|Der Zwerg führt ein genaues ___.|Verzeichnis|Verzeichniss|Die Nachsilbe -nis hat nur ein s. Erst der Plural hat zwei: Verzeichnisse.
  3|Die Wache hat davon keine ___.|Kenntnis|Kentnis|„Kenntnis“ kommt von „kennen“, also mit zwei n.
  3|Das alte Haus bekommt eine neue ___.|Fassade|Fasade|d
  3|Für die ___ braucht Borga drei Tage.|Reparatur|Reperatur|„Reparatur“ schreibt man mit „para“, genau wie „reparieren“.
  3|Auf dem Jahrmarkt dreht sich ein ___.|Karussell|Karusell|„Karussell“ hat ein r, zwei s und zwei l.
  3|Unter der Burg liegt ein dunkles ___.|Verlies|Verließ|Der Plural heißt „Verliese“. „Er verließ den Raum“ kommt von „verlassen“.
  3|Seine ganze ___ wohnt im Süden.|Verwandtschaft|Verwandschaft|„Verwandtschaft“ kommt von „verwandt“, also mit t.
  3|Faelith hatte eine ___ Idee.|brillante|brilliante|„Brillant“ hat nur ein i vor dem a.
  3|Der Helm entspricht dem ___.|Standard|Standart|„Standard“ endet auf d: die Standards.
  3|Die Zwerge schlafen in einem ___ Raum.|separaten|seperaten|„Separat“ schreibt man mit „para“, genau wie „Reparatur“.`, ['stufe', 'satz', 'r', 'f', 'merke']);
export const SCHWIERIG_MERKE = {
  w: '„Wieder“ heißt „noch einmal“, „wider“ heißt „gegen“.',
  t: '„Tot“ ist ein Adjektiv. „Tod“ ist ein Nomen und steckt auch in „todernst“ und „todmüde“.',
  e: '„End-“ kommt von „Ende“. Passt „Ende“ nicht, schreibt man „ent-“.',
  h: 'Viele Wörter aus dem Griechischen schreibt man mit th, ph oder rh.',
  d: 'Achte auf den doppelten Konsonanten. Merke dir das Wortbild.',
};
