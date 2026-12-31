// das/dass ab Klasse 7, Schwerpunkt der Oberstufe (js/aufgaben/dass.js). Alle Sätze sind selbst geschrieben.
// Spalten: Stufe | ab Klasse | Satz. Hinter jedem gefragten Wort steht seine Wortart:
// k Konjunktion, r Relativpronomen, d Demonstrativpronomen, a Artikel. Danach folgt immer ein Leerzeichen.
const zeilen = (t) => t.trim().split('\n').map((z) => { const [stufe, ab, satz] = z.trim().split('|'); return { stufe: +stufe, ab: +ab, satz }; });

export const DASS_OBEN = zeilen(`
  2|11|Der Autor behauptet, dass/k Lesen die Fantasie fördert.
  2|11|Es fällt auf, dass/k die Sätze immer kürzer werden.
  2|11|Daraus folgt, dass/k die These nicht haltbar ist.
  2|11|Dass/k er lügt, merkt sie erst am Ende.
  2|11|Kritiker wenden ein, dass/k solche Verbote wenig nützen.
  2|11|Es ist unbestritten, dass/k Schlaf beim Lernen hilft.
  2|11|Sie argumentiert, dass/k Zeitungen unverzichtbar seien.
  2|11|Der Text ist so dicht, dass/k man ihn zweimal lesen muss.
  2|11|Er geht, ohne dass/k ihn jemand aufhält.
  2|11|Die Szene wirkt dadurch bedrohlich, dass/k niemand spricht.
  2|11|Die Hoffnung, dass/k Eadrun zurückkehrt, bleibt bis zuletzt.
  2|11|Die Behauptung, dass/k früher alles besser war, überzeugt nicht.
  2|11|Dafür spricht, dass/k beide Quellen übereinstimmen.
  2|11|Dass/k der Turm noch steht, grenzt an ein Wunder.
  2|11|Das Gedicht, das/r sie vorträgt, stammt aus dem Barock.
  2|11|Er zitiert ein Argument, das/r längst widerlegt ist.
  2|11|Das Bild, das/r der Dichter entwirft, wirkt düster.
  2|11|Sie sucht ein Motiv, das/r sich durch den Roman zieht.
  2|11|Theron hütet ein Geheimnis, das/r niemand kennen darf.
  2|11|Es ist ein Problem, das/r viele Städte betrifft.
  2|11|Das Buch, auf das/r sich der Autor bezieht, ist vergriffen.
  2|11|Ein Thema, über das/r alle streiten, ist die Handynutzung.
  2|11|Das/d zeigt sich besonders in der zweiten Strophe.
  2|11|Der Erzähler weiß das/d und schweigt trotzdem.
  2|11|Er lügt, und das/d merkt der Leser sofort.
  2|11|Genau das/d macht die Figur so glaubwürdig.
  2|11|Viele glauben, das/d sei nur ein Zufall.
  2|11|Ob das/d gelingt, bleibt offen.
  2|11|Wer das/d behauptet, braucht Belege.
  2|11|Er meint, das/a Gedicht sei zu lang.
  2|11|Im Mittelpunkt steht das/a lyrische Ich.
  2|11|Borga glaubt, das/a Tor halte stand.
  2|11|Sie sagt, das/a Ende komme zu plötzlich.
  3|7|Es steht fest, dass/k das/d nicht stimmen kann.
  3|7|Dass/k das/d ein Irrtum ist, erkennt er zu spät.
  3|7|Sie weiß, dass/k er das/d nicht ernst meint.
  3|7|Das/a Gefühl, das/r ihn überkommt, ist Angst.
  3|7|Das/a Gefühl, dass/k jemand ihn beobachtet, lässt ihn nicht los.
  3|7|Theron ahnt, dass/k das/a Siegel, das/r er trägt, verflucht ist.
  3|7|Es ist das/a erste Mal, dass/k sie widerspricht.
  3|7|Das/a Schlimme ist, dass/k das/d niemand bemerkt hat.
  3|7|Sie tut so, als wüsste sie nicht, dass/k das/d verboten ist.
  3|7|Das/a Problem ist, dass/k das/a Geld fehlt.
  3|7|Dass/k das/a Volk hungert, kümmert den König nicht.
  3|7|Borga schwört, dass/k sie das/d allein geschafft hat.
  3|7|Das/a Versprechen, dass/k er zurückkehrt, hält er nicht.
  3|7|Das/a Versprechen, das/r er gab, hält er nicht.
  3|7|Dass/k sie das/d geahnt hat, sieht man ihr an.
  3|7|Sie hofft, dass/k das/a Kind, das/r dort spielt, nichts gehört hat.
  3|11|Der Autor zeigt, dass/k das/a Dorf seine Bewohner verändert.
  3|11|Das/a Argument, das/r sie nennt, beweist nur, dass/k sie den Text kennt.
  3|11|Das/d bedeutet, dass/k das/a lyrische Ich einsam ist.
  3|11|Er glaubt, das/d sei wahr, weil er hofft, dass/k es wahr ist.
  3|11|Es ist das/a einzige Kapitel, das/r in der Stadt spielt.
  3|11|Dadurch, dass/k das/a Fenster offen steht, hört er jedes Wort.
  3|11|Das/a Problem, das/r der Text beschreibt, ist, dass/k niemand zuhört.
  3|11|Man merkt, dass/k das/d dem Erzähler peinlich ist.
  3|11|Er sagt das/d nur, damit sie glaubt, dass/k er mutig sei.
  3|11|Das/a Verbot, das/r der Rat erließ, führte dazu, dass/k viele flohen.
  3|11|Dagegen spricht, dass/k das/d in keiner Quelle steht.
  3|11|Die Zwerge sind zu stolz, als dass/k sie das/d zugeben würden.
  3|11|Ich finde, das/d ist ein Zeichen dafür, dass/k er sich ändert.
  3|11|Die Kritik, dass/k das/a Stück zu lang sei, teilt kaum jemand.
  3|11|Das/a Motiv, das/r hier wiederkehrt, zeigt, dass/k die Zeit vergeht.
  3|11|Es überrascht nicht, dass/k das/a Drama, das/r so beginnt, tragisch endet.`);

export const DASS_ART = {
  k: ['Konjunktion', '„Dieses“, „jenes“ oder „welches“ passt hier nicht. Also steht die Konjunktion „dass“.'],
  r: ['Relativpronomen', 'Das Wort bezieht sich auf das Nomen davor. Du kannst „welches“ einsetzen, also „das“.'],
  d: ['Demonstrativpronomen', 'Du kannst „dies“ einsetzen, also „das“.'],
  a: ['Artikel', 'Hier steht ein Artikel vor dem Nomen. Du kannst „dieses“ einsetzen, also „das“.'],
};

// Komma und „das“ oder „dass“ zugleich. Häufigster Fehler: „versteht das“ statt „versteht, dass“.
// Spalten: Stufe | ab Klasse | Art | Satz, # steht vor dem gefragten Wort (das Wort davor gehört zur Lücke).
// k Nebensatz mit dass, o „das“ als Satzglied ohne Komma, r Relativsatz, h zweiter Hauptsatz, u „und dass“, v „ohne dass“
export const DASS_KOMMA = `
  2|7|k|Ich verstehe, #dass dich das ärgert.
  2|7|k|Die Wache glaubt, #dass die Orks kommen.
  2|7|k|Borga hofft, #dass das Seil hält.
  2|7|k|Wir wissen, #dass der Weg gefährlich ist.
  2|7|k|Eadrun merkt, #dass ihr Pferd lahmt.
  2|7|k|Alle freuen sich, #dass der Winter vorbei ist.
  2|7|k|Es stimmt, #dass die Brücke zerstört ist.
  2|7|k|Der Bote sagt, #dass er nichts gesehen hat.
  2|7|o|Ich verstehe #das nicht.
  2|7|o|Die Wache glaubt #das bis heute.
  2|7|o|Eadrun merkt #das sofort.
  2|7|o|Der Bote sagt #das jedes Mal.
  3|7|r|Theron öffnet das Buch, #das niemand lesen kann.
  3|7|r|Sie folgt dem Licht, #das im Wald tanzt.
  3|7|r|Der Troll bewacht ein Tor, #das nirgendwohin führt.
  3|7|h|Der Ork lügt, #das weiß jeder.
  3|7|h|Die Mauer hält nicht, #das sieht man doch.
  3|7|k|Mich wundert es nicht, #dass er das vergessen hat.
  3|7|k|Das Schwert ist so schwer, #dass keiner es heben kann.
  3|7|k|Der König hat Angst davor, #dass das Volk ihn verlässt.
  3|7|k|Sie hat mir gestern erzählt, #dass sie bald abreist.
  3|7|u|Sie sagt, dass sie müde ist und #dass sie schlafen will.
  3|7|v|Er verließ den Saal, ohne #dass es jemand merkte.
  2|11|k|Der Prinz hofft, #dass Emilia ihn erhört.
  2|11|k|Marinelli verschweigt, #dass er den Überfall geplant hat.
  2|11|k|Orsina erkennt, #dass der Prinz sie verlassen hat.
  2|11|k|Faust erkennt, #dass Bücher ihm nicht genügen.
  2|11|k|Woyzeck ahnt, #dass Marie ihn betrügt.
  2|11|k|Der Autor zeigt, #dass Macht einsam macht.
  2|11|k|Man sieht, #dass die Figur zweifelt.
  2|11|k|Die Autorin betont, #dass das Klima alle angeht.
  2|11|o|Der Autor zeigt #das an drei Beispielen.
  2|11|o|Man sieht #das an ihrer Wortwahl.
  2|11|o|Die Autorin betont #das im letzten Absatz.
  2|11|o|Faust erkennt #das zu spät.
  3|11|k|Mephisto ist sich sicher, #dass er die Wette gewinnt.
  3|11|k|Nathan macht deutlich, #dass jede Religion Achtung verdient.
  3|11|k|Aus der Regieanweisung geht hervor, #dass das Gespräch heimlich stattfindet.
  3|11|k|Ihr Schweigen deutet darauf hin, #dass sie das längst weiß.
  3|11|k|Die Metapher macht klar, #dass das lyrische Ich leidet.
  3|11|r|Der Dichter wählt ein Bild, #das an den Tod erinnert.
  3|11|r|Lessing schrieb ein Trauerspiel, #das am Hof eines Prinzen spielt.
  3|11|r|Der Text nennt ein Beispiel, #das nicht überzeugt.
  3|11|h|Der Erzähler übertreibt, #das fällt sofort auf.
  3|11|u|Er schreibt, dass Lesen bildet und #dass Kinder es brauchen.
  3|11|v|Die Szene endet, ohne #dass der Konflikt gelöst ist.`.trim().split('\n').map((z) => { const [stufe, ab, art, satz] = z.trim().split('|'); return { stufe: +stufe, ab: +ab, art, satz }; });

export const DASS_KOMMA_MERKE = {
  k: 'Hier beginnt ein Nebensatz mit „dass“. Davor steht ein Komma.',
  o: '„Das“ ist hier ein Satzglied, du kannst „dies“ einsetzen. Es beginnt kein neuer Teilsatz, also steht kein Komma.',
  r: 'Hier beginnt ein Relativsatz, du kannst „welches“ einsetzen. Davor steht ein Komma.',
  h: 'Hier beginnt ein zweiter Hauptsatz, du kannst „dies“ einsetzen. Davor steht ein Komma.',
  u: 'Zwei Nebensätze sind mit „und“ verbunden. Vor „und dass“ steht dann kein Komma.',
  v: '„Ohne dass“ gehört zusammen. Das Komma steht vor „ohne“.',
};
