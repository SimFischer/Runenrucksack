// Schwierigere Fälle für die kaputte Brücke und das zerbrochene Schwert (Klasse 7 und 8, Oberstufe).
// Gleiche Aufgaben wie in Klasse 5 und 6, aber mit Präpositionen, Adjektiven, schwachen Nomen, Appositionen
// und Verben mit Genitiv. Aufbau wie BRUECKEN_SAETZE (js/bruecke.js), STANGE_NOMEN und INSCHRIFTEN (js/schwert.js).
// satz mit {Wortgruppe}; kasus, numerus; grund: Nominativ Singular (daran erkennt man das Genus); frage: so findet man den Kasus
export const satzMitGruppe = (satz, kasus, numerus, grund, frage) => ({
  satz, kasus, numerus, grund, frage, gruppe: satz.match(/\{(.+)\}/)[1].replace(/^./, (c) => c.toLowerCase()), genus: { der: 'm', die: 'f', das: 'n' }[grund.split(' ')[0]],
});
const S = satzMitGruppe;

// satz mit {Wortgruppe}, Kasus, Numerus, Nominativ Singular, Frage (enthält das Fragewort des Kasus)
export const SAETZE_OBEN = {
  7: [
    S('Am Abend kehrt {der müde Hirte} heim.', 'N', 'sg', 'der Hirte', 'Wer kehrt am Abend heim?'),
    S('Auf dem Hof bellt {die junge Hündin}.', 'N', 'sg', 'die Hündin', 'Wer bellt auf dem Hof?'),
    S('Hinter der Scheune liegt {das alte Fass}.', 'N', 'sg', 'das Fass', 'Was liegt hinter der Scheune?'),
    S('{Die neuen Nachbarn} helfen beim Dreschen.', 'N', 'pl', 'der Nachbar', 'Wer hilft beim Dreschen?'),
    S('Im Herbst reifen {die süßen Birnen}.', 'N', 'pl', 'die Birne', 'Was reift im Herbst?'),
    S('Wegen {des starken Regens} steht die Mühle still.', 'G', 'sg', 'der Regen', 'Wegen wessen steht die Mühle still?'),
    S('Während {des Gewitters} bleiben alle im Haus.', 'G', 'sg', 'das Gewitter', 'Während wessen bleiben alle im Haus?'),
    S('Trotz {der großen Hitze} arbeitet die Bäuerin.', 'G', 'sg', 'die Hitze', 'Trotz wessen arbeitet die Bäuerin?'),
    S('Wir gedenken {der tapferen Helden}.', 'G', 'pl', 'der Held', 'Wessen gedenken wir?'),
    S('Die Ernte {der fleißigen Bäuerinnen} ist groß.', 'G', 'pl', 'die Bäuerin', 'Wessen Ernte ist groß?'),
    S('Der Müller spricht mit {dem jungen Boten}.', 'D', 'sg', 'der Bote', 'Mit wem spricht der Müller?'),
    S('Die Eule sitzt auf {dem hohen Dach}.', 'D', 'sg', 'das Dach', 'Auf wem oder was sitzt die Eule?'),
    S('Neben {der alten Scheune} wächst ein Kürbis.', 'D', 'sg', 'die Scheune', 'Neben wem oder was wächst ein Kürbis?'),
    S('{Dem Hasen} gefällt der Garten.', 'D', 'sg', 'der Hase', 'Wem gefällt der Garten?'),
    S('Das Mädchen erzählt {den staunenden Kindern} eine Geschichte.', 'D', 'pl', 'das Kind', 'Wem erzählt das Mädchen eine Geschichte?'),
    S('Die Katze springt auf {das hohe Dach}.', 'A', 'sg', 'das Dach', 'Auf wen oder was springt die Katze?'),
    S('Der Bauer wartet auf {den Nachbarn}.', 'A', 'sg', 'der Nachbar', 'Auf wen wartet der Bauer?'),
    S('{Den Bären} hat niemand gesehen.', 'A', 'sg', 'der Bär', 'Wen hat niemand gesehen?'),
    S('Die Kinder bauen {die neue Hütte} am Bach.', 'A', 'sg', 'die Hütte', 'Was bauen die Kinder am Bach?'),
    S('Die Hirtin treibt {die Schafe} in den Stall.', 'A', 'pl', 'das Schaf', 'Wen treibt die Hirtin in den Stall?'),
  ],
  11: [
    S('Am Ende siegte {die Vernunft}.', 'N', 'sg', 'die Vernunft', 'Was siegte am Ende?'),
    S('{Das Abkommen} galt nur für ein Jahr.', 'N', 'sg', 'das Abkommen', 'Was galt nur für ein Jahr?'),
    S('Kräftiger als der Schmied war nur {der alte Fährmann}.', 'N', 'sg', 'der Fährmann', 'Wer war kräftiger als der Schmied?'),
    S('Überall verbreiteten sich {die Gerüchte} über den Fürsten.', 'N', 'pl', 'das Gerücht', 'Was verbreitete sich überall?'),
    S('{Die Gelehrten} stritten bis in die Nacht.', 'N', 'pl', 'der Gelehrte', 'Wer stritt bis in die Nacht?'),
    S('Angesichts {der drohenden Gefahr} schloss man das Tor.', 'G', 'sg', 'die Gefahr', 'Angesichts wessen schloss man das Tor?'),
    S('Aufgrund {des anhaltenden Regens} fiel das Fest aus.', 'G', 'sg', 'der Regen', 'Aufgrund wessen fiel das Fest aus?'),
    S('Statt {des versprochenen Goldes} erhielt er nur Dank.', 'G', 'sg', 'das Gold', 'Statt wessen erhielt er nur Dank?'),
    S('Man verdächtigte den Schreiber {des Betrugs}.', 'G', 'sg', 'der Betrug', 'Wessen verdächtigte man den Schreiber?'),
    S('Die Ankunft {der Gesandtinnen} verzögerte sich.', 'G', 'pl', 'die Gesandtin', 'Wessen Ankunft verzögerte sich?'),
    S('Wir sprachen mit Ulf, {dem alten Fährmann}.', 'D', 'sg', 'der Fährmann', 'Mit wem sprachen wir? Die Apposition steht im selben Fall wie Ulf.'),
    S('Gemäß {dem Vertrag} gehört die Weide dem Dorf.', 'D', 'sg', 'der Vertrag', 'Gemäß wem oder was gehört die Weide dem Dorf?'),
    S('Der Kanzler empfahl {der Königin} Geduld.', 'D', 'sg', 'die Königin', 'Wem empfahl der Kanzler Geduld?'),
    S('Der Rat misstraute {dem Abkommen}.', 'D', 'sg', 'das Abkommen', 'Wem oder was misstraute der Rat?'),
    S('{Den Gelehrten} hörte das ganze Dorf zu.', 'D', 'pl', 'der Gelehrte', 'Wem hörte das ganze Dorf zu?'),
    S('{Den Fürsten} empfing der Kanzler persönlich.', 'A', 'sg', 'der Fürst', 'Wen empfing der Kanzler persönlich?'),
    S('Der Rat wählte {die erfahrene Ratsfrau} zur Kanzlerin.', 'A', 'sg', 'die Ratsfrau', 'Wen wählte der Rat zur Kanzlerin?'),
    S('Jeder kannte {das Gerücht}, kaum einer glaubte es.', 'A', 'sg', 'das Gerücht', 'Was kannte jeder?'),
    S('Wir verließen uns auf {den Boten}.', 'A', 'sg', 'der Bote', 'Auf wen verließen wir uns?'),
    S('Ein Fremder bat {die Wachen} um Einlass.', 'A', 'pl', 'die Wache', 'Wen bat ein Fremder um Einlass?'),
  ],
};

// Parierstange: schwache und gemischte Nomen (des Boten, des Namens). [Artikel, N G D A Singular, N G D A Plural]
const nomen = (artikel, sg, pl, beispiel) => ({ genus: { der: 'm', die: 'f', das: 'n' }[artikel], artikel, sg: sg.split(' '), pl: pl.split(' '), beispiel });
const LOEWE = ['der Löwe', 'des Löwen', 'dem Löwen', 'den Löwen'], GLAUBE = ['der Glaube', 'des Glaubens', 'dem Glauben', 'den Glauben'];
export const NOMEN_OBEN = {
  7: [
    nomen('der', 'Bote Boten Boten Boten', 'Boten Boten Boten Boten', LOEWE),
    nomen('der', 'Bär Bären Bären Bären', 'Bären Bären Bären Bären', LOEWE),
    nomen('der', 'Held Helden Helden Helden', 'Helden Helden Helden Helden', LOEWE),
    nomen('der', 'Hase Hasen Hasen Hasen', 'Hasen Hasen Hasen Hasen', LOEWE),
    nomen('der', 'Name Namens Namen Namen', 'Namen Namen Namen Namen', GLAUBE),
    nomen('das', 'Herz Herzens Herzen Herz', 'Herzen Herzen Herzen Herzen', ['das Herz', 'des Herzens', 'dem Herzen', 'das Herz']),
  ],
  11: [
    nomen('der', 'Fürst Fürsten Fürsten Fürsten', 'Fürsten Fürsten Fürsten Fürsten', LOEWE),
    nomen('der', 'Graf Grafen Grafen Grafen', 'Grafen Grafen Grafen Grafen', LOEWE),
    nomen('der', 'Herr Herrn Herrn Herrn', 'Herren Herren Herren Herren', LOEWE),
    nomen('der', 'Gedanke Gedankens Gedanken Gedanken', 'Gedanken Gedanken Gedanken Gedanken', GLAUBE),
    nomen('der', 'Buchstabe Buchstabens Buchstaben Buchstaben', 'Buchstaben Buchstaben Buchstaben Buchstaben', GLAUBE),
    nomen('der', 'Funke Funkens Funken Funken', 'Funken Funken Funken Funken', GLAUBE),
  ],
};

// Griff: {falsch|richtig}, Kasus, weitere falsche Wörter zur Wahl, Frage
export const INSCHRIFTEN_OBEN = {
  7: [
    ['Wegen {dem|des} Sturmes bleiben die Reiter hier.', 'G', 'den der', 'Wegen wessen bleiben die Reiter hier?'],
    ['Wir gedenken {den|der} gefallenen Reiter.', 'G', 'dem die', 'Wessen gedenken wir?'],
    ['Die Pferde stehen in {den|dem} Stall.', 'D', 'der des', 'Wo stehen die Pferde? In wem oder was?'],
    ['Mit {der|dem} Boten kam eine Nachricht.', 'D', 'des das', 'Mit wem kam eine Nachricht?'],
    ['Die Fahne hängt über {das|dem} Tor.', 'D', 'der des', 'Wo hängt die Fahne? Über wem oder was?'],
    ['Wir führen die Pferde in {dem|den} Stall.', 'A', 'der des', 'Wohin führen wir die Pferde? In wen oder was?'],
    ['Wir reiten durch {dem|den} Wald.', 'A', 'der des', 'Durch wen oder was reiten wir?'],
    ['Wir warten auf {dem|den} Hauptmann.', 'A', 'der des', 'Auf wen warten wir?'],
  ],
  11: [
    ['Angesichts {dem|des} nahenden Winters rüsten wir uns.', 'G', 'den der', 'Angesichts wessen rüsten wir uns?'],
    ['Man beschuldigte den Boten {den|des} Verrats.', 'G', 'dem der', 'Wessen beschuldigte man den Boten?'],
    ['Wir danken Ulf, {den|dem} Retter des Dorfes.', 'D', 'der des', 'Wem danken wir? Die Apposition steht im selben Fall wie Ulf.'],
    ['Gemäß {des|dem} Vertrag gehört die Weide uns.', 'D', 'den der', 'Gemäß wem oder was gehört die Weide uns?'],
    ['Wir zweifeln an {die|der} Treue des Kanzlers.', 'D', 'den dem', 'Woran zweifeln wir? An wem oder was?'],
    ['Wir ehren Ulf, {dem|den} Retter des Dorfes.', 'A', 'der des', 'Wen ehren wir? Die Apposition steht im selben Fall wie Ulf.'],
    ['Der Rat ernennt Edda, {der|die} klügste Ratsfrau, zur Kanzlerin.', 'A', 'den dem', 'Wen ernennt der Rat? Die Apposition steht im selben Fall wie Edda.'],
    ['Der Fremde ist kräftiger als {unseren|unser} Schmied.', 'N', 'unserem unseres', 'Wer ist kräftig? Nach als steht derselbe Fall wie beim Verglichenen.'],
  ],
};
