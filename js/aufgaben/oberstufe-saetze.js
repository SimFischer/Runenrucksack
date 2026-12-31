// Sätze für die Aufgaben der Oberstufe (oberstufe.js). Alle Sätze sind von Hand geschrieben.
// Eine Zeile je Aufgabe, Spalten durch | getrennt.
const zeilen = (text) => text.trim().split('\n').map((z) => z.trim());
const tabelle = (text, felder) => zeilen(text).map((z) => Object.fromEntries(z.split('|').map((w, i) => [felder[i], w])));

// Rhetorische Mittel: Stufe, Name, kurze Erklärung
export const MITTEL = tabelle(`
  1|Vergleich|Bild mit „wie“ oder „als“
  1|Metapher|Bild ohne „wie“
  1|Personifikation|Dinge handeln wie Menschen
  1|Alliteration|gleicher Anlaut
  1|Anapher|gleicher Satzanfang
  1|Hyperbel|starke Übertreibung
  1|rhetorische Frage|Frage ohne Antwort
  2|Antithese|Gegenüberstellung
  2|Parallelismus|gleicher Satzbau
  2|Ellipse|unvollständiger Satz
  2|Klimax|Steigerung
  2|Euphemismus|Beschönigung
  2|Ironie|Gegenteil des Gemeinten
  2|Oxymoron|Widerspruch in einem Begriff
  2|Litotes|Verneinung des Gegenteils
  2|Neologismus|neu gebildetes Wort
  2|Epipher|gleiches Satzende
  2|Tautologie|zwei Wörter, dieselbe Bedeutung
  3|Chiasmus|Überkreuzstellung
  3|Paradoxon|scheinbarer Widerspruch
  3|Pleonasmus|überflüssiger Zusatz
  3|Synästhesie|vermischte Sinne
  3|Pars pro toto|ein Teil für das Ganze
  3|Metonymie|verwandter Begriff als Ersatz
  3|Asyndeton|Reihung ohne Konjunktion
  3|Polysyndeton|Reihung mit vielen Konjunktionen`, ['stufe', 'name', 'was']);
// Name, Beispiel, andere Mittel, die man hier auch vertreten könnte (kommen nicht als falsche Antwort vor)
export const MITTEL_BEISPIELE = tabelle(`
  Vergleich|Der Drache schnaubt wie ein alter Blasebalg.|
  Vergleich|Das Tor ist härter als jeder Drachenzahn.|Hyperbel
  Vergleich|Eadrun reitet schnell wie der Wind.|Hyperbel
  Metapher|Seine Worte waren Pfeile.|Hyperbel
  Metapher|Die alte Königin steht im Herbst ihres Lebens.|
  Metapher|Ein Meer aus Fackeln umgab die Stadt.|Hyperbel
  Personifikation|Der Wind flüstert in den Mauern.|Metapher
  Personifikation|Die Nacht legt ihren Mantel um die Stadt.|Metapher
  Alliteration|Wilde Wölfe wandern durch den Wald.|
  Alliteration|Rasch ritten die Reiter durch den Regen.|
  Anapher|Wir halten die Mauer. Wir halten das Tor. Wir halten durch.|
  Anapher|Nie kam ein Brief. Nie kam ein Bote. Nie kam Hilfe.|Hyperbel
  Hyperbel|Ich habe dir das schon tausendmal gesagt.|
  Hyperbel|Vor Hunger könnte ich einen ganzen Ochsen essen.|
  rhetorische Frage|Wer will schon im Kerker schlafen?|
  rhetorische Frage|Wozu haben wir denn die Mauer gebaut?|
  Antithese|Der Einband ist alt, der Inhalt ist neu.|Parallelismus
  Antithese|Sein Geist ist stark, doch sein Körper ist schwach.|Parallelismus
  Ellipse|Je früher der Aufbruch, desto besser.|Parallelismus;Antithese
  Ellipse|Ende gut, alles gut.|Parallelismus;Antithese;Epipher
  Klimax|Erst ein Funke, dann eine Flamme, dann ein Flächenbrand.|Ellipse;Parallelismus
  Klimax|Der Wiederaufbau dauert Wochen, Monate, ja Jahre.|Ellipse
  Euphemismus|Der alte König ist sanft entschlafen.|
  Euphemismus|Die Orks haben das Dorf um sein Gold erleichtert.|Ironie
  Ironie|Du hast das Tor offen gelassen? Das hast du ja toll gemacht!|Euphemismus
  Ironie|Es regnet seit drei Tagen. Herrliches Wetter für eine Wanderung!|Ellipse;Euphemismus;Antithese
  Oxymoron|Im Saal herrschte beredtes Schweigen.|Antithese
  Oxymoron|Es war ein bittersüßer Abschied.|Antithese
  Litotes|Der Plan ist nicht übel.|Euphemismus;Ironie
  Litotes|Borga ist keine schlechte Schmiedin.|Euphemismus;Ironie
  Neologismus|Der Riese ist ein echter Bergverschieber.|Hyperbel
  Neologismus|Nach dem Fest waren alle völlig übertanzt.|Hyperbel;Euphemismus
  Neologismus|Heute ist wieder ein richtiger Drachentag.|Ironie
  Epipher|Der Rat ist müde. Die Wache ist müde. Das ganze Land ist müde.|Parallelismus;Klimax
  Epipher|Er wollte Gold. Sie hatten Gold. Am Ende blieb nur Gold.|Parallelismus;Klimax
  Tautologie|Die Stadt lag still und leise im Mondlicht.|
  Tautologie|Nie und nimmer gibt die Königin auf.|
  Tautologie|Das Versprechen gilt für immer und ewig.|
  Parallelismus|Die Zwerge graben im Berg, die Elfen singen im Wald.|Antithese
  Parallelismus|Das Tor war verschlossen, die Brücke war zerstört.|Antithese;Klimax
  Chiasmus|Groß war die Not, die Hilfe war klein.|Asyndeton
  Chiasmus|Kurz ist die Nacht, der Weg ist lang.|Asyndeton
  Chiasmus|Er liebte den Frieden, den Kampf hasste er.|Asyndeton
  Paradoxon|Ich weiß, dass ich nichts weiß.|
  Paradoxon|Je mehr er trank, desto durstiger wurde er.|
  Pleonasmus|Auf der Wiese stand ein weißer Schimmel.|
  Pleonasmus|Am Wegrand saß ein alter Greis.|
  Synästhesie|Das schreiende Rot der Banner blendete ihn.|
  Synästhesie|Sie sang mit warmer, dunkler Stimme.|Asyndeton
  Pars pro toto|Unter diesem Dach ist jeder willkommen.|Metonymie
  Pars pro toto|Die Truppe zählte hundert Köpfe.|Metonymie
  Metonymie|Ganz Aldamar jubelt über den Sieg.|Pars pro toto
  Metonymie|Nach dem Essen tranken sie noch ein Glas.|Pars pro toto
  Asyndeton|Die Reiter kamen, kämpften, siegten.|Klimax
  Asyndeton|Helme, Schilde, Speere lagen im Staub.|
  Polysyndeton|Es regnet und stürmt und donnert und blitzt.|
  Polysyndeton|Sie hatten weder Brot noch Wasser noch Feuer.|`, ['name', 'satz', 'nicht']);
export const BILD_KARTEN = {
  wie: ['hart wie Stein', 'kalt wie Eis', 'stark wie ein Bär', 'rot wie Blut'],
  ohne: ['Herz aus Stein', 'Strom der Zeit', 'Berg von Sorgen', 'Flut von Fragen'],
};

// Nebensätze: Der Nebensatz steht in {…}
export const ADVERBIAL = tabelle(`
  1|Kausalsatz|{Weil die Brücke brennt}, nehmen wir den Umweg.
  1|Kausalsatz|Theron schweigt, {da ihm die Beweise fehlen}.
  1|Konditionalsatz|{Falls das Tor nachgibt}, fliehen wir in den Turm.
  1|Konditionalsatz|{Sofern der Rat zustimmt}, brechen wir morgen auf.
  1|Konzessivsatz|{Obwohl sie verwundet ist}, reitet Eadrun weiter.
  1|Konzessivsatz|{Obgleich der Weg weit ist}, kehrt niemand um.
  1|Finalsatz|Borga härtet den Stahl, {damit er nicht bricht}.
  1|Finalsatz|Sie löschen das Licht, {damit niemand sie sieht}.
  1|Temporalsatz|{Nachdem der Rat getagt hatte}, öffnete man die Tore.
  1|Temporalsatz|{Sobald der Mond aufgeht}, beginnt der Angriff.
  1|Kausalsatz|{Weil der Proviant fehlt}, kehrt das Heer um.
  1|Konditionalsatz|{Falls der Damm bricht}, läutet die Glocke.
  1|Konzessivsatz|Der Bote reitet los, {obwohl es stürmt}.
  1|Finalsatz|Theron versiegelt den Brief, {damit ihn niemand liest}.
  1|Temporalsatz|Die Stadt feiert, {seit der Krieg vorbei ist}.
  3|Konsekutivsatz|Der Nebel war so dicht, {dass niemand den Turm sah}.
  3|Konsekutivsatz|Es regnete tagelang, {sodass der Fluss über die Ufer trat}.
  3|Modalsatz|Sie öffnete das Schloss, {indem sie die Rune berührte}.
  3|Modalsatz|Er schützte seine Freunde, {indem er schwieg}.
  3|Adversativsatz|Borga liebt den Lärm, {wohingegen Faelith die Stille sucht}.
  3|Adversativsatz|Der Norden hungert, {während der Süden im Überfluss lebt}.
  3|Komparativsatz|Der Kampf dauerte länger, {als alle gedacht hatten}.
  3|Komparativsatz|Sie ritt davon, {als ob Wölfe sie jagten}.
  3|Lokalsatz|{Wo einst der Palast stand}, wächst heute Gras.
  3|Lokalsatz|Sie bauten das Lager, {wo der Fluss sich teilt}.
  3|Konsekutivsatz|Er sprach so leise, {dass ihn niemand verstand}.
  3|Modalsatz|{Ohne dass es jemand merkte}, verließ er den Saal.
  3|Konditionalsatz|{Bricht der Damm}, ist die Stadt verloren.
  3|Konzessivsatz|{So klug er auch ist}, dieses Rätsel löst er nicht.
  3|Finalsatz|Er verbarg die Karte, {auf dass niemand sie finde}.
  3|Kausalsatz|Sie misstraut ihm, {zumal er schon einmal log}.
  3|Konditionalsatz|{Hätte er gewartet}, wäre die Falle leer geblieben.
  3|Konzessivsatz|{Wenngleich er alt ist}, führt er das Heer selbst.`, ['stufe', 'art', 'satz']);
export const ADV_SINN = {
  Kausalsatz: 'den Grund', Konditionalsatz: 'die Bedingung', Konzessivsatz: 'einen Gegengrund', Finalsatz: 'die Absicht', Temporalsatz: 'die Zeit',
  Konsekutivsatz: 'die Folge', Modalsatz: 'die Art und Weise', Adversativsatz: 'einen Gegensatz', Komparativsatz: 'einen Vergleich', Lokalsatz: 'den Ort',
};
// Diese Bezeichnung wäre hier auch vertretbar und kommt darum nicht als falsche Antwort vor
export const ADV_AUCH = { Komparativsatz: 'Modalsatz', Adversativsatz: 'Temporalsatz' };
export const KONJ_KARTEN = {
  Grund: ['weil', 'zumal'], Bedingung: ['falls', 'sofern'], Gegengrund: ['obwohl', 'obgleich'], Zeit: ['nachdem', 'sobald'], Absicht: ['damit', 'um … zu'],
};
export const GLIEDSATZ = tabelle(`
  Subjektsatz|{Dass der König schweigt}, beunruhigt alle.|Wer oder was beunruhigt alle?
  Subjektsatz|{Wer die Rune berührt}, vergisst seinen Namen.|Wer oder was vergisst seinen Namen?
  Subjektsatz|{Ob Hilfe kommt}, ist ungewiss.|Wer oder was ist ungewiss?
  Subjektsatz|{Dass der Bote lebt}, ist ein Wunder.|Wer oder was ist ein Wunder?
  Objektsatz|{Wie der Kampf ausgeht}, weiß niemand.|Wen oder was weiß niemand?
  Objektsatz|Eadrun bemerkt, {dass jemand ihr folgt}.|Wen oder was bemerkt Eadrun?
  Objektsatz|Der Bote fragt, {wo der Rat tagt}.|Was fragt der Bote?
  Objektsatz|{Was sie gesehen hat}, verschweigt sie.|Wen oder was verschweigt sie?
  Attributsatz|Der Brief, {den Theron fand}, war gefälscht.|Was für ein Brief?
  Attributsatz|Die Hoffnung, {dass Hilfe kommt}, bleibt.|Welche Hoffnung?
  Attributsatz|Die Frage, {ob der Krieg nötig war}, blieb offen.|Welche Frage?
  Subjektsatz|Es ist unklar, {wer den Brief geschrieben hat}.|Wer oder was ist unklar? „Es“ ist nur der Platzhalter.
  Objektsatz|{Ob die Mauer hält}, bezweifelt der Rat.|Wen oder was bezweifelt der Rat?
  Attributsatz|Der Gedanke, {dass sie versagt hat}, quält sie.|Welcher Gedanke?
  Adverbialsatz|{Obwohl er lügt}, glauben ihm alle.|Trotz welchen Umstands glauben ihm alle?
  Adverbialsatz|{Als der Mond aufging}, brach das Heer auf.|Wann brach das Heer auf?
  Adverbialsatz|Die Glocke läutet, {falls der Damm bricht}.|Unter welcher Bedingung läutet die Glocke?
  Adverbialsatz|Sie schweigt, {weil sie ihr Wort gab}.|Warum schweigt sie?`, ['art', 'satz', 'probe']);

// Verbalstil und Nominalstil: verbaler Satz, nominaler Satz, zwei falsche nominale Anfänge, zwei falsche Konjunktionen
export const STILWECHSEL = tabelle(`
  Weil es stark regnete, blieb das Tor zu.|Wegen des starken Regens blieb das Tor zu.|Trotz des starken Regens blieb das Tor zu.|Vor dem starken Regen blieb das Tor zu.|Obwohl|Bevor
  Obwohl er verletzt war, kämpfte er weiter.|Trotz seiner Verletzung kämpfte er weiter.|Wegen seiner Verletzung kämpfte er weiter.|Vor seiner Verletzung kämpfte er weiter.|Weil|Bis
  Nachdem der Rat getagt hatte, zogen sie los.|Nach der Tagung des Rates zogen sie los.|Während der Tagung des Rates zogen sie los.|Trotz der Tagung des Rates zogen sie los.|Obwohl|Falls
  Während sie verhandelten, ruhten die Waffen.|Während der Verhandlungen ruhten die Waffen.|Nach den Verhandlungen ruhten die Waffen.|Trotz der Verhandlungen ruhten die Waffen.|Obwohl|Bevor
  Bevor die Sonne aufging, ritten sie los.|Vor Sonnenaufgang ritten sie los.|Bei Sonnenaufgang ritten sie los.|Nach Sonnenaufgang ritten sie los.|Als|Weil
  Damit die Stadt geschützt ist, baut man Mauern.|Zum Schutz der Stadt baut man Mauern.|Trotz des Schutzes der Stadt baut man Mauern.|Nach dem Schutz der Stadt baut man Mauern.|Obwohl|Seit
  Wenn Gefahr droht, läutet die Glocke.|Bei drohender Gefahr läutet die Glocke.|Trotz drohender Gefahr läutet die Glocke.|Vor drohender Gefahr läutet die Glocke.|Obwohl|Bevor
  Indem sie hart arbeitete, wurde sie Meisterin.|Durch harte Arbeit wurde sie Meisterin.|Trotz harter Arbeit wurde sie Meisterin.|Vor harter Arbeit wurde sie Meisterin.|Obwohl|Bevor
  Weil er krank war, blieb er im Turm.|Wegen seiner Krankheit blieb er im Turm.|Trotz seiner Krankheit blieb er im Turm.|Vor seiner Krankheit blieb er im Turm.|Obwohl|Bevor
  Obwohl alle warnten, brach er auf.|Trotz aller Warnungen brach er auf.|Wegen aller Warnungen brach er auf.|Vor allen Warnungen brach er auf.|Weil|Bis
  Als der König starb, begann der Streit.|Beim Tod des Königs begann der Streit.|Vor dem Tod des Königs begann der Streit.|Trotz des Todes des Königs begann der Streit.|Obwohl|Bevor
  Wenn man übt, wird man besser.|Durch Übung wird man besser.|Trotz Übung wird man besser.|Vor der Übung wird man besser.|Obwohl|Bevor`, ['verbal', 'nominal', 'n1', 'n2', 'k1', 'k2']);
export const VERB_NOMEN = tabelle(`
  entscheiden|die Entscheidung
  verlieren|der Verlust
  ankommen|die Ankunft
  beweisen|der Beweis
  wachsen|das Wachstum
  fliehen|die Flucht
  zwingen|der Zwang
  erlauben|die Erlaubnis
  schreiben|die Schrift
  anwenden|die Anwendung
  scheitern|das Scheitern
  misstrauen|das Misstrauen`, ['verb', 'nomen']);
export const STIL_KARTEN = {
  verbal: ['als er ankam', 'weil es regnete', 'nachdem er floh', 'um zu helfen', 'wenn es dunkelt'],
  nominal: ['bei der Ankunft', 'wegen des Regens', 'nach der Flucht', 'zur Hilfe', 'bei Dunkelheit'],
};
// Feste Verbindungen aus Nomen und Verb
export const GEFUEGE = tabelle(`
  Der Rat muss heute eine Entscheidung ___.|treffen|machen|geben
  Theron will am Urteil des Königs Kritik ___.|üben|machen|stellen
  Die Händler wollen einen Antrag ___.|stellen|machen|legen
  Wir müssen auch eine Niederlage in Betracht ___.|ziehen|nehmen|stellen
  Die Stadt kann keinen Widerstand mehr ___.|leisten|machen|führen
  Das neue Gesetz soll morgen in Kraft ___.|treten|gehen|kommen
  Der König will die Frage zur Diskussion ___.|stellen|bringen|legen
  Die Reiter müssen voneinander Abschied ___.|nehmen|machen|geben
  Niemand will für den Verlust die Verantwortung ___.|übernehmen|machen|stellen`, ['satz', 'r', 'f1', 'f2']);

// Indirekte Rede. Stufe 1: Konjunktiv I, Stufe 2: Ersatzform, weil der Konjunktiv I wie der Indikativ aussieht
export const INDIREKT_11 = tabelle(`
  1|Theron sagt, er ___ den Brief gelesen.|habe|hat|hatte
  1|Der Bote berichtet, das Heer ___ geflohen.|sei|ist|war
  1|Eadrun erklärt, sie ___ morgen aufbrechen.|werde|wird|wurde
  1|Die Zeugin sagt, das Tor ___ offen gestanden.|habe|hat|hatte
  1|Der Autor schreibt, Macht ___ den Menschen.|verändere|verändert|veränderte
  1|Der Verfasser meint, jeder ___ die Folgen.|kenne|kennt|kannte
  1|Die Forscherin betont, die Sprache ___ sich ständig.|wandle|wandelt|wandelte
  1|Der Text behauptet, Freiheit ___ Mut.|erfordere|erfordert|erforderte
  1|Der Autor meint, Krieg ___ niemandem.|nütze|nützt|nützte
  1|Die Verfasserin betont, Bildung ___ Zeit.|brauche|braucht|brauchte
  1|Der Kritiker urteilt, der Roman ___ gut enden.|könne|kann|konnte
  1|Der Bericht besagt, der Damm ___ gebrochen.|sei|ist|war
  1|Die Chronik behauptet, der König ___ nie gelacht.|habe|hat|hatte
  1|Der Redner fordert, der Rat ___ handeln.|müsse|muss|musste
  2|Die Boten sagen, sie ___ nichts zu essen.|bekämen|bekommen|bekamen
  2|Die Autoren schreiben, viele Menschen ___ zu wenig.|läsen|lesen|lasen
  2|Die Schüler sagen, sie ___ den Text gelesen.|hätten|haben|hatten
  2|Die Alten erzählen, früher ___ hier Riesen gelebt.|hätten|haben|hatten
  2|Die Forscher betonen, sie ___ noch am Anfang.|stünden|stehen|standen
  2|Die Zwerge sagen, sie ___ keine Zeit.|hätten|haben|hatten
  2|Die Boten berichten, die Orks ___ näher.|kämen|kommen|kamen
  2|Die Wachen behaupten, sie ___ nichts davon.|wüssten|wissen|wussten
  2|Die Kinder sagen, sie ___ den Weg allein.|fänden|finden|fanden
  2|Die Späher melden, sie ___ Rauch.|sähen|sehen|sahen
  2|Die Ritter erklären, sie ___ morgen kämpfen.|würden|werden|wurden
  2|Die Elfen sagen, sie ___ nicht helfen.|könnten|können|konnten
  2|Die Bauern klagen, sie ___ zu viel zahlen.|müssten|müssen|mussten`, ['stufe', 'satz', 'r', 'f1', 'f2']);
export const FORM_KARTEN = {
  eins: ['er habe', 'sie komme', 'er wisse', 'es gebe', 'er sei', 'sie sehe'],
  ersatz: ['sie haben', 'wir kommen', 'sie geben', 'wir sehen', 'sie finden', 'wir fragen'],
};
export const UMFORMEN = tabelle(`
  Der König fragt: „Wo ist der Bote?“|Der König fragt, wo der Bote sei.|Der König fragt, wo ist der Bote.|Der König fragt, wo der Bote war.
  Eadrun ruft den Wachen zu: „Öffnet das Tor!“|Eadrun ruft, sie sollten das Tor öffnen.|Eadrun ruft, sie öffnen das Tor.|Eadrun ruft, öffnet das Tor.
  Theron sagte: „Ich reise morgen ab.“|Theron sagte, er reise am nächsten Tag ab.|Theron sagte, ich reise am nächsten Tag ab.|Theron sagte, er reiste am Vortag ab.
  Borga sagte: „Ich war gestern hier.“|Borga sagte, sie sei am Vortag dort gewesen.|Borga sagte, ich sei am Vortag dort gewesen.|Borga sagte, sie sei am nächsten Tag dort.
  Borga sagte: „Hätte ich Flügel, flöge ich heim.“|Borga sagte, hätte sie Flügel, flöge sie heim.|Borga sagte, habe sie Flügel, fliege sie heim.|Borga sagte, hätte ich Flügel, flöge ich heim.
  Der Bote sagte: „Ich habe hier niemanden gesehen.“|Der Bote sagte, er habe dort niemanden gesehen.|Der Bote sagte, er sehe dort niemanden.|Der Bote sagte, ich habe dort niemanden gesehen.
  Die Königin sagt: „Geh nach Hause, Bote!“|Die Königin sagt, der Bote solle nach Hause gehen.|Die Königin sagt, der Bote gehe nach Hause.|Die Königin sagt, geh nach Hause, Bote.
  Theron fragte: „Wer hat den Brief geschrieben?“|Theron fragte, wer den Brief geschrieben habe.|Theron fragte, wer den Brief schreibe.|Theron fragte, ob den Brief geschrieben habe.
  Die Zwerge sagen: „Wir finden den Weg.“|Die Zwerge sagen, sie fänden den Weg.|Die Zwerge sagen, wir fänden den Weg.|Die Zwerge sagen, sie hätten den Weg gefunden.
  Faelith sagte: „Das Heer wird morgen kommen.“|Faelith sagte, das Heer werde am nächsten Tag kommen.|Faelith sagte, das Heer sei am Vortag gekommen.|Faelith sagte, das Heer kam am nächsten Tag.
  Die Wache sagte: „Gestern brannte es hier.“|Die Wache sagte, am Vortag habe es dort gebrannt.|Die Wache sagte, am nächsten Tag brenne es dort.|Die Wache sagte, gestern brenne es dort.
  Der Wirt bat: „Zahlen Sie bitte sofort!“|Der Wirt bat, man möge sofort zahlen.|Der Wirt bat, man zahlte sofort.|Der Wirt bat, zahlen Sie sofort.
  Faelith fragt: „Kommt Hilfe?“|Faelith fragt, ob Hilfe komme.|Faelith fragt, dass Hilfe komme.|Faelith fragt, ob Hilfe kam.
  Der Rat sagt: „Wir haben keine Wahl.“|Der Rat sagt, er habe keine Wahl.|Der Rat sagt, wir haben keine Wahl.|Der Rat sagt, er hatte keine Wahl.`, ['direkt', 'r', 'f1', 'f2']);

// Kommas bei Infinitivgruppen, Vergleichen und mehrteiligen Konjunktionen. j: Komma, n: kein Komma
export const KOMMA_11 = tabelle(`
  1|Er ging hinaus___ ohne sich umzusehen.|j|Infinitivgruppen mit „ohne“, „um“ oder „statt“ trennt man mit Komma ab.
  1|Faelith kam___ um den Verwundeten zu helfen.|j|Infinitivgruppen mit „ohne“, „um“ oder „statt“ trennt man mit Komma ab.
  1|Borga arbeitet weiter___ statt endlich zu schlafen.|j|Infinitivgruppen mit „ohne“, „um“ oder „statt“ trennt man mit Komma ab.
  1|Der Turm ist höher___ als erwartet.|n|Vor „als“ steht nur dann ein Komma, wenn ein ganzer Nebensatz folgt.
  1|Sowohl Theron___ als auch Borga kennen das Rätsel.|n|Bei „sowohl … als auch“ steht kein Komma.
  1|Der Trupp zog weder nach Norden___ noch nach Süden.|n|Verbindet „weder … noch“ nur Satzteile, steht kein Komma.
  1|Einerseits will er Frieden___ andererseits rüstet er auf.|j|Bei „einerseits … andererseits“ steht ein Komma.
  1|Der Plan ist nicht nur kühn___ sondern auch klug.|j|Vor „sondern“ steht immer ein Komma.
  1|Wir nehmen entweder den Pass___ oder den Tunnel.|n|Verbindet „entweder … oder“ nur Satzteile, steht kein Komma.
  1|Je höher sie stiegen___ desto dünner wurde die Luft.|j|Bei „je … desto“ steht ein Komma.
  1|Der Trupp besteht teils aus Zwergen___ teils aus Elfen.|j|Bei „teils … teils“ steht ein Komma.
  1|Der Rat beriet lange___ und zwar bis Mitternacht.|j|Vor einer Erläuterung mit „und zwar“ steht ein Komma.
  1|Das Heer ist größer___ als man uns berichtet hat.|j|Nach „als“ folgt ein Nebensatz mit eigenem Verb.
  1|Wegen der Unruhen im Norden___ bleibt das Tor geschlossen.|n|„Wegen der Unruhen im Norden“ ist ein Satzglied, kein Nebensatz.
  1|Der Zauber wirkt nur bei Vollmond___ beziehungsweise bei Nebel.|n|Vor „beziehungsweise“ steht kein Komma, wenn es nur Satzteile verbindet.
  1|Sie sagt, dass sie müde ist___ und geht schlafen.|j|Der Nebensatz mit „dass“ ist hier zu Ende. Darum steht auch vor „und“ ein Komma.|komma-nebensatz
  1|Er schloss das Tor, weil es stürmte___ und legte sich hin.|j|Der Nebensatz mit „weil“ ist hier zu Ende. Darum steht auch vor „und“ ein Komma.|komma-nebensatz
  1|Sie hofft, dass er lebt___ und dass er heimkehrt.|n|„Und“ verbindet hier zwei gleichrangige Nebensätze. Darum steht kein Komma.|komma-nebensatz
  1|Dass der König lügt___ weiß inzwischen jeder.|j|Der Nebensatz mit „dass“ steht vorn und ist hier zu Ende.|komma-nebensatz
  1|Siegt der Norden___ ist der Krieg vorbei.|j|„Siegt der Norden“ heißt: „Wenn der Norden siegt“. Es ist ein Nebensatz ohne Konjunktion.|komma-nebensatz
  1|Niemand weiß___ wie alt der Turm ist.|j|Hier beginnt eine indirekte Frage. Sie ist ein Nebensatz.|komma-nebensatz
  1|Vor allem im tiefen Winter___ ist der Pass gefährlich.|n|„Vor allem im tiefen Winter“ ist ein Satzglied ohne Verb, kein Nebensatz.|komma-nebensatz
  1|Vor uns lag ein langer___ beschwerlicher Weg.|j|Die Adjektive sind gleichrangig: Du kannst „und“ einsetzen.|komma-adjektiv
  1|Ein kluger___ mutiger Bote trat vor den Rat.|j|Die Adjektive sind gleichrangig: Du kannst „und“ einsetzen.|komma-adjektiv
  1|Die wichtigsten___ politischen Fragen blieben offen.|n|„Politische Fragen“ gehört eng zusammen. „Und“ passt nicht dazwischen.|komma-adjektiv
  1|Das war ihr erster___ großer Sieg über die Orks.|n|„Großer Sieg“ gehört eng zusammen. „Und“ passt nicht dazwischen.|komma-adjektiv
  2|Theron bedauert___ den König nicht überzeugt zu haben.|j|„Den König nicht überzeugt zu haben“ ist ein infiniter Nebensatz. Er wird mit Komma abgetrennt.
  2|Die Elfe riet dem Boten___ den Wald zu meiden.|j|„Den Wald zu meiden“ ist ein infiniter Nebensatz. Er wird mit Komma abgetrennt.
  2|Sie waren froh___ dem Sturm entkommen zu sein.|j|Die Infinitivgruppe hängt von dem Adjektiv „froh“ ab. Dann steht ein Komma.
  2|Niemand rechnete damit___ die Stadt lebend zu erreichen.|j|Das Wort „damit“ weist auf die Infinitivgruppe hin. Dann steht ein Komma.
  2|Die Alten pflegen___ abends am Feuer zu sitzen.|n|„Pflegen zu sitzen“ ist ein mehrteiliges Prädikat. Darum steht kein Komma.
  2|Der Ork hat___ hier nichts zu befehlen.|n|„Hat zu befehlen“ ist ein mehrteiliges Prädikat. Darum steht kein Komma.
  2|Der Plan verspricht___ ein Erfolg zu werden.|n|„Verspricht zu werden“ ist hier ein mehrteiliges Prädikat. Darum steht kein Komma.
  2|Theron hat die Hoffnung___ den Brief zu finden.|j|Die Infinitivgruppe hängt von dem Nomen „Hoffnung“ ab. Dann steht ein Komma.
  2|Eadrun liebt es___ allein durch den Wald zu reiten.|j|Das Wort „es“ weist auf die Infinitivgruppe hin. Dann steht ein Komma.
  2|Er denkt daran___ das Land zu verlassen.|j|Das Wort „daran“ weist auf die Infinitivgruppe hin. Dann steht ein Komma.
  2|Der Plan___ die Stadt zu befreien, scheitert.|j|Die Infinitivgruppe hängt von dem Nomen „Plan“ ab und wird von zwei Kommas eingeschlossen.
  2|Die Eule scheint___ alles zu wissen.|n|„Scheint zu wissen“ ist ein mehrteiliges Prädikat. Darum steht kein Komma.
  2|Der Bote braucht___ nicht zu warten.|n|„Braucht zu warten“ ist ein mehrteiliges Prädikat. Darum steht kein Komma.
  2|Das alte Tor ist___ kaum zu öffnen.|n|„Ist zu öffnen“ ist ein mehrteiliges Prädikat. Darum steht kein Komma.
  2|Die Mauer droht___ jeden Moment einzustürzen.|n|„Droht einzustürzen“ ist hier ein mehrteiliges Prädikat. Darum steht kein Komma.`, ['stufe', 'satz', 'komma', 'merke', 'regel']);
export const KOMMA_SAETZE = zeilen(`
  Der König, alt und müde geworden, dankt ab.
  Sie hofft, dass er, sobald der Krieg endet, zurückkehrt.
  Theron, der den Brief kannte, schwieg und ging.
  Um die Stadt zu retten, öffnete sie das alte Buch.
  Die Frage, ob er schuldig sei, blieb offen.
  Er glaubte, was man ihm sagte, und folgte dem Boten.
  Anstatt zu fliehen, stellte sie sich dem Drachen.
  Er zögerte, weil er wusste, dass der Rat ihn beobachtete.
  Der Bote, ein junger Mann aus dem Süden, brachte schlechte Nachrichten.
  Ob die Brücke hält, weiß niemand, der sie je betreten hat.
  Sie kam nicht, um zu kämpfen, sondern um zu verhandeln.
  Das Buch, in dem der Zauber steht, ist verschwunden.
  Den Brief zu verbrennen, das war sein größter Fehler.
  Wenn der Damm, wie viele fürchten, bricht, sinkt die Stadt.
  Wer das Rätsel löst, darf das Tor öffnen.`);

// Fremdwörter: Stufe, Wort, Bedeutung
export const FREMD = tabelle(`
  1|ambivalent|zwiespältig
  1|plausibel|einleuchtend
  1|explizit|ausdrücklich
  1|implizit|indirekt enthalten
  1|subjektiv|persönlich gefärbt
  1|objektiv|sachlich
  1|redundant|überflüssig doppelt
  1|relevant|bedeutsam
  1|prägnant|kurz und treffend
  1|pragmatisch|an der Praxis orientiert
  1|authentisch|echt
  1|konstruktiv|hilfreich und aufbauend
  1|kontrovers|umstritten
  1|kontinuierlich|fortlaufend
  2|akribisch|äußerst genau
  2|eloquent|redegewandt
  2|legitim|berechtigt
  2|apathisch|teilnahmslos
  3|indifferent|gleichgültig
  3|kongruent|deckungsgleich
  3|lethargisch|träge und antriebslos
  3|pathetisch|übertrieben feierlich
  2|evident|offensichtlich
  2|obsolet|veraltet
  2|kohärent|zusammenhängend
  2|polemisch|scharf angreifend
  2|stringent|logisch zwingend
  2|marginal|nebensächlich
  2|diffus|verschwommen
  2|konträr|gegensätzlich
  2|suggestiv|unterschwellig lenkend
  2|fiktiv|erfunden
  3|anachronistisch|nicht in die Zeit passend
  3|apodiktisch|keinen Widerspruch duldend
  3|lakonisch|wortkarg und trocken
  3|dichotom|zweigeteilt
  3|larmoyant|weinerlich
  3|despektierlich|abfällig
  3|paradigmatisch|beispielhaft
  3|ubiquitär|überall verbreitet
  3|sakrosankt|unantastbar
  3|heterogen|uneinheitlich`, ['stufe', 'wort', 'was']);
export const SCHREIBUNG = tabelle(`
  1|Rhythmus|Rythmus|Rhytmus
  1|Metapher|Methapher|Metahper
  1|Standard|Standart|Standdard
  1|Interesse|Intresse|Interese
  1|Atmosphäre|Athmosphäre|Atmossphäre
  2|Rhetorik|Retorik|Rethorik
  2|Symmetrie|Symetrie|Symmethrie
  2|Parallele|Paralelle|Parralele
  2|Ellipse|Elipse|Ellypse
  2|Hypothese|Hypotese|Hyphothese
  3|Repertoire|Repertoir|Reportoire
  3|Renaissance|Renaisance|Rennaissance
  3|Katastrophe|Kathastrophe|Katastrofe
  3|Phänomen|Phenomän|Pfänomen
  3|Authentizität|Autentizität|Authentität`, ['stufe', 'r', 'f1', 'f2']);

// Grammatik und Stil: typische Zweifelsfälle (Schriftsprache)
export const STIL = tabelle(`
  1|Der Turm ist höher ___ die Mauer.|als|wie|als wie|Nach dem Komparativ steht „als“.
  1|Theron ist genauso alt ___ der König.|wie|als|als wie|Bei Gleichheit steht „wie“.
  1|Die Stadt hungert ___ dem Sommer.|seit|seid|seitdem|„Seit“ gibt eine Zeit an, „seid“ ist eine Form von „sein“.
  1|Wisst ihr, warum ihr hier ___?|seid|seit|sein|„Seid“ ist eine Form von „sein“, „seit“ gibt eine Zeit an.
  1|Wegen ___ kehrten sie um.|des Sturms|dem Sturm|den Sturm|Nach „wegen“ steht in der Schriftsprache der Genitiv.
  1|Das ist das Beste, ___ ich je gelesen habe.|was|das|dass|Nach einem substantivierten Superlativ steht „was“.
  1|Er tut, als ___ er von nichts.|wüsste|weiß|wisst|Nach „als“ im Sinn von „als ob“ steht meist der Konjunktiv II.
  1|Trotz ___ zogen sie weiter.|des Regens|den Regen|der Regen|Nach „trotz“ steht in der Schriftsprache der Genitiv.
  1|Statt ___ kam nur ein Brief.|des Königs|dem König|den König|Nach „statt“ steht in der Schriftsprache der Genitiv.
  1|Borga schmiedet besser ___ ich.|als|wie|als wie|„Besser“ ist ein Komparativ. Danach steht „als“.
  1|Der Sommer war so heiß ___ nie zuvor.|wie|als|als wie|Nach „so“ und der Grundform steht „wie“.
  1|Das ist alles, ___ wir wissen.|was|das|dass|Nach „alles“, „nichts“ und „etwas“ steht „was“.
  1|Ihr ___ mutiger, als ihr denkt.|seid|seit|sein|„Seid“ ist eine Form von „sein“, „seit“ gibt eine Zeit an.
  1|Das ist die ___ Lösung.|einzige|einzigste|einzigeste|„Einzig“ lässt sich nicht steigern.
  2|Infolge ___ blieb das Tor zu.|des Angriffs|dem Angriff|den Angriff|„Infolge“ verlangt den Genitiv.
  2|Angesichts ___ schwiegen sie.|des Feuers|dem Feuer|das Feuer|„Angesichts“ verlangt den Genitiv.
  2|Mithilfe ___ öffnete sie das Schloss.|eines Drahtes|einem Draht|einen Draht|„Mithilfe“ verlangt den Genitiv.
  2|Entgegen ___ blieb es trocken.|den Vorhersagen|der Vorhersagen|die Vorhersagen|„Entgegen“ verlangt den Dativ, nicht den Genitiv.
  2|Gemäß ___ wird heute gewählt.|dem Gesetz|des Gesetzes|das Gesetz|„Gemäß“ verlangt den Dativ, nicht den Genitiv.
  2|Er ist sich ___ bewusst.|seines Fehlers|seinem Fehler|seinen Fehler|„Sich bewusst sein“ verlangt den Genitiv.
  2|Der Zauber wirkte nur ___. In Wahrheit war nichts geschehen.|scheinbar|anscheinend|anscheinbar|„Scheinbar“: Es sieht nur so aus. „Anscheinend“: Es ist vermutlich so.
  3|Die Hoffnung der Flüchtlinge ___ mit jedem Tag.|wächst|wachsen|wachst|Das Verb richtet sich nach dem Subjekt „die Hoffnung“, also Singular.
  3|Jeder der Ritter ___ ein Pferd.|hat|haben|habt|„Jeder“ ist das Subjekt und steht im Singular.
  3|Er half dem ___ über den Fluss.|Boten|Bote|Botens|„Bote“ gehört zur n-Deklination: des Boten, dem Boten, den Boten.
  3|Sie begegnet im Wald einem ___.|Bären|Bär|Bärs|„Bär“ gehört zur n-Deklination: des Bären, dem Bären, den Bären.
  3|Das Dorf, ___ Brunnen vergiftet war, lag verlassen.|dessen|deren|derer|„Dessen“ ersetzt den Genitiv „des Dorfes“.
  3|Die Königin, ___ Rat alle suchten, schwieg.|deren|derer|dessen|„Deren“ ersetzt den Genitiv „der Königin“.
  2|Während ___ schwiegen alle.|des Mahls|dem Mahl|das Mahl|Nach der Präposition „während“ steht der Genitiv.
  2|Die Wache schläft nur ___. In Wahrheit lauscht sie.|scheinbar|anscheinend|anscheinbar|„Scheinbar“: Es sieht nur so aus. „Anscheinend“: Es ist vermutlich so.
  2|Das Feuer ist aus. Es hat ___ geregnet.|anscheinend|scheinbar|anscheinbar|„Anscheinend“: Es ist vermutlich so. „Scheinbar“: Es sieht nur so aus.
  2|Das Volk gedenkt ___.|der Gefallenen|den Gefallenen|die Gefallenen|„Gedenken“ verlangt den Genitiv.
  2|Der Rat enthält sich ___.|des Urteils|dem Urteil|das Urteil|„Sich enthalten“ verlangt den Genitiv.
  2|Man bezichtigt ihn ___.|des Verrats|dem Verrat|den Verrat|„Jemanden bezichtigen“ verlangt den Genitiv.
  2|Das ist die Stadt, ___ Mauern nie fielen.|deren|derer|dessen|„Deren“ ersetzt den Genitiv „der Stadt“.
  3|Die Zahl der Boten ___ gestiegen.|ist|sind|seid|Das Verb richtet sich nach dem Subjekt „die Zahl“, also Singular.
  3|Wir erinnern uns ___, die hier kämpften.|derer|deren|dessen|„Derer“ weist auf einen folgenden Relativsatz voraus.
  3|Der Bote spricht mit dem ___.|Fürsten|Fürst|Fürstens|„Fürst“ gehört zur n-Deklination: des Fürsten, dem Fürsten, den Fürsten.
  3|Der Rat glaubt dem ___ kein Wort.|Zeugen|Zeuge|Zeugens|„Zeuge“ gehört zur n-Deklination: des Zeugen, dem Zeugen, den Zeugen.
  3|Es ist eine der Städte, die nie erobert ___.|wurden|wurde|worden|Der Relativsatz bezieht sich auf „Städte“, also Plural.
  3|Er schwieg wider ___.|besseres Wissen|besserem Wissen|besseren Wissens|Nach „wider“ steht der Akkusativ.
  3|Kraft ___ ist sie Richterin.|ihres Amtes|ihrem Amt|ihr Amt|Nach der Präposition „kraft“ steht der Genitiv.
  3|Die Verletzten bedürfen ___.|der Hilfe|die Hilfe|den Hilfen|„Bedürfen“ verlangt den Genitiv.`, ['stufe', 'satz', 'r', 'f1', 'f2', 'merke']);
