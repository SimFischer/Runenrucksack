# Minispiel „Die verstreuten Runen“

Stand: Konzept, noch nicht gebaut. Die Bilder dafür stehen in `BILDER-OFFEN.md` unter „Minispiel“.

## Worum es geht

In der Nacht haben Orks Runensteine verstreut. Auf jedem Stein steht ein Wort. Die Heldin oder der Held läuft frei durch
eine große Karte, sammelt die Steine ein und bringt jeden zur richtigen Station. Ork-Späher streifen umher: Wer einem in die
Arme läuft, muss kämpfen.

- **Wann:** nach dem 4. und nach dem 7. Tag (statt einer Begegnung), etwa drei Minuten.
- **Wo:** passend zum Gebiet. Nach Tag 4 der Marktplatz von Kleinwurzel, nach Tag 7 Hrossmark. Die Zwergenmine kommt als
  dritte Karte dazu (zum Beispiel in der Rune der Woche oder als Bonus, wenn die Lehrkraft sie freigibt).
- **Belohnung:** Gold für jeden richtig abgegebenen Stein, für eine fehlerfreie Runde eine Rune für den Rucksack.

## Bewegung wie in „Rettet das Krippenspiel“, aber auf großer Karte

- **Steuerung:** Antippen, die Figur läuft hin und weicht Hindernissen aus (Wegsuche auf einem Raster wie in `walk.js`).
  Am PC zusätzlich Pfeiltasten und WASD.
- **Große Welt mit Kamera:** Die Karte ist etwa vier Bildschirme breit und drei hoch. Die Kamera folgt
  der Figur weich und hält am Kartenrand an. Wer nach rechts läuft, sieht neue Teile der Karte.
- **Jede Karte hat ihren eigenen Charakter, kein Straßenraster:**
  - Kleinwurzel: Hügelland wie im Auenland – der Bühl mit Höhlen in Terrassen, die Festwiese mit dem alten Baum, ein Bach mit
    Mühle und drei Brücken, Weiher, Obstgarten, Hecken und Gemüsegärten.
  - Hrossmark: Reiterstadt auf einem Hügel – Palisade mit vier Toren, oben die goldene Halle, Serpentine hinauf, Langhäuser
    und Ställe; draußen Grasland mit Koppeln, Kornfeldern, Hügelgräbern am Südweg und einem Fluss mit Brücken und Furt.
  - Zwergenmine: verlassene Gänge zwischen Felsmassen, Säulenhallen mit Feuerschalen, eine Schlucht mit drei Brücken.
- In Kleinwurzel und Hrossmark ist die Wiese begehbar, Hindernisse sind nur Häuser, Hecken, Zäune, Bäume und Wasser – man
  kann um jedes Haus herumlaufen und einem Ork immer ausweichen. Der Grundriss entsteht im Code (js/laufkarten.js), daraus die
  Skizze, nach der die Bild-App die Karte ausmalt (tools/kartenvorlage.mjs; mit --pruefen legt es die Hindernisse über das
  gemalte Bild).
- **Schatzkisten:** Auf jeder Karte liegen drei Kisten weit weg vom Start. Darin ist ein Gegenstand wie aus dem Laden, nur
  etwas besser. Er kommt sofort in den Rucksack (oder ins Lager) – so wird man stärker und schafft vielleicht doch einen Ork.
- **Laufbilder:** Bogen mit 3 × 4 Feldern (Blickrichtung unten, links, rechts, oben; Stand, linker Fuß, rechter Fuß) – derselbe
  Bogen wie für die Reisekarte.
- **Kleine Karte unten rechts:** zeigt, wo noch Steine liegen und wo die Stationen sind, damit niemand sucht und sucht.

## Grammatik

- **Stufe 1 – Wortarten:** drei Stationen. Nomen in die Truhe des Zwergs, Verben zur Schmiede, Adjektive zum Farbenstand.
  Die Steine sehen alle gleich aus (keine Farben, die die Wortart verraten). Die Wörter stehen in der Leseschrift und in
  normaler Groß- und Kleinschreibung – auch die Großschreibung der Nomen ist ein Hinweis, den die Kinder nutzen dürfen.
- **Stufe 2 – mehr Wortarten:** dazu Artikel und Pronomen (vier oder fünf Stationen).
- **Stufe 3 – die vier Fälle:** Statt Wörtern liegen verlorene Dinge herum (Helm, Schild, Laterne …). Bewohner fragen:
  „Wem gehört der Helm?“ Wer den Helm zum Zwerg bringt, wählt den Satz „Der Helm gehört dem Zwerg.“
  (Dativ) – passend zum Fundbüro.
- Die Wörter kommen aus den Themen, die die Lehrkraft eingeschaltet hat (wie bei allen Aufgaben im Spiel).
- **Falsch abgegeben:** Der Stein springt zurück, die Station erklärt kurz („Laufen ist etwas, das man tut – ein Verb.“), kein
  Gold für diesen Stein. Keine Strafe darüber hinaus.

## Orks

- Späher laufen feste Runden auf den Wegen und um Wahrzeichen, Wachen stehen und schwenken den Blick (wie im „anderen Heimweg“).
- **Läuft man in einen Ork:** kurzer Kampf mit dem eigenen Rucksack (der richtige Kampf, viermal so schnell,
  ohne Herzverlust). Der Ork ist etwas stärker als der Gegner der Nacht: Nur mit einem sehr guten Rucksack gewinnt man.
  - Gewonnen: Der Ork flieht, der Weg ist frei. Kein Gold – absichtlich in Orks zu laufen soll sich nicht lohnen.
  - Verloren: Der getragene Stein fällt zurück an seinen Platz, man beginnt wieder am Brunnen. Keine Herzen weg.
- In Hrossmark reiten Wolfsreiter (schneller, aber auf festen Wegen), in der Mine schleichen Höhlen-Orks mit Fackeln
  (ihr Lichtkegel zeigt, wohin sie schauen).

## Was es braucht

1. Laufbögen der fünf Helden (Prompts liegen schon vor).
2. Drei Karten in Draufsicht: Marktplatz Kleinwurzel, Hrossmark, Zwergenmine.
3. Laufbögen der Gegner: Ork-Späher, Wolfsreiter, Höhlen-Ork mit Fackel.
4. Runenstein (liegend und leuchtend) und die Stationen (Truhe, Schmiede, Farbenstand, später mehr).

Bauen lässt sich die Spielmechanik schon vorher mit gezeichneten Platzhaltern (wie im Krippenspiel): laufen, Kamera, Orks,
Steine, Stationen, Kampf. Sobald die Bilder kommen, ersetzen sie die Platzhalter; die Hindernisse messe ich dann an der
gemalten Karte aus.

## Baukasten statt großer Karte (zuerst Hrossmark)

- `js/baukasten.js` setzt die Karte aus einzelnen gemalten Teilen und nahtlosen Bodenmustern zusammen, sobald alle Bilder in
  `assets/ui/bau-<ort>/` liegen. Vorher bleibt die gemalte Karte. Grundriss und Hindernisse kommen unverändert aus `js/laufkarten.js`.
- Häuser und Bäume haben Tiefe: Man kann dahinter entlanglaufen, dann werden sie durchscheinend. Runen und Schätze liegen nie dahinter.
- Zuschneiden: `node tools/baukasten.mjs`. Prompts stehen in BILDER-OFFEN.md.

## Begleiter-Tiere laufen mit

Das gewählte Tier folgt der Spur der Figur (`js/mitlaufen.js`): Igel, Pony und Fuchs laufen, Eule, Rabe und Falke fliegen.
Es stößt nirgends an und wird von Orks nicht beachtet.

Jedes Tier kann etwas (Texte: `begleiter.json`, Feld `minispiel`; Regeln: `js/minispiel.js`):

| Tier | Fähigkeit |
|---|---|
| Igel | verjagt einmal einen Ork, ohne Kampf |
| Eule | gibt zweimal einen Tipp zur getragenen Rune; bei den Fällen bleiben zwei Fragen zur Wahl |
| Pony | man läuft gut 20 % schneller |
| Fuchs | Pfotenspuren zeigen zum nächsten Schatz, dazu gibt es einen zusätzlichen |
| Rabe | fünf Goldmünzen liegen auf der Karte |
| Falke | zeigt die Wege der Orks am Boden und auf der kleinen Karte |

## Aufgaben auf der Karte und Fundstücke (zuerst Kleinwurzel)

- Das Minispiel kommt nach Tag 4 (Kleinwurzel, vor dem ersten Anführer) und nach Tag 7. Auf der Reisekarte
  zeigt ein leuchtender Runenstein zwischen den Tagen, wo es kommt.
- **Die kaputte Brücke** (`js/bruecke.js`): drei Planken, je Planke Kasus, Numerus und Genus einer Wortgruppe bestimmen.
  Zuerst stehen nur die Fachbegriffe da; nach zwei Fehlversuchen kann man sich Hilfe holen. Die Aufgabe ist freiwillig,
  die anderen Brücken sind offen. Hat die Lehrkraft die Fälle ausgeschaltet, ist die Brücke ganz.
- **Das zerbrochene Schwert** (`js/schwert.js`, Hrossmark): Klinge (welche Wortgruppe steht in einem anderen Kasus?), Parierstange
  (eine Wortgruppe in den verlangten Kasus setzen) und Griff (falschen Artikel finden und verbessern), je zwei Aufgaben, Hilfe nach zwei
  Fehlversuchen. Der Schmied macht daraus gleich das Reiterschwert, nur einmal pro Lauf. Ohne das Thema Fälle entfällt es.
- **Fundstücke** (`js/fundstuecke.js`): Gegenstände, die es nur im Minispiel gibt. Man bekommt sie für alle Runen und die gelöste
  Aufgabe des Ortes. Kleinwurzel: Festschmaus (Heilung). Hrossmark: Reiterschwert (gibt der Schmied). Geplant: Zwergenmine eine Rüstung aus Zwergenstahl.
