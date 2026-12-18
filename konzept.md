# Runenrucksack – Spielkonzept

Oct 26, 2026 · @Simon

## Überblick

Runenrucksack ist ein Fantasy-Backpack-Battler fürs iPad, in dem Wörter Gegenstände sind und Grammatik das Regelwerk der Kombos bildet. Wer stärker werden will, muss grammatisch richtig bauen – das Lernen steckt in der Mechanik, nicht in einem vorgeschalteten Quiz.

| Punkt | Festlegung |
| --- | --- |
| Zielgruppe | Schnellere Schülerinnen und Schüler, Klassen 5, 6, 7 und 11 |
| Hauptziel | Motivation: „noch ein Tag, noch ein Run, noch eine Kombination“ |
| Nebenziel | Grammatik spielerisch üben und wiederholen |
| Vorbilder | Backpack Battles (Rucksack, Laden, Kämpfe), Oaken Tower (Begegnungen, Boni, Aufwerten, Build-Codes), Heldensammler (Freischaltungen) |
| Plattform | Web-App (PWA) auf GitHub Pages, läuft in Safari und als Symbol auf dem Home-Bildschirm |
| Datenschutz | Keine Accounts, keine Namen; Fortschritt über Codes |
| Länge eines Laufs | 10–15 Minuten, jederzeit unterbrechbar |

Alle Namen, Orte und Wappen sind eigene Erfindungen. Die Stimmung lehnt sich an klassische High Fantasy an, ohne Namen oder Designs aus bestehenden Werken zu übernehmen.

## Welt und Geschichte

In den Wanderlanden zerfällt die Sprache: Der Wirrwarr, ein Schatten aus dem Aschland, lässt Wörter zerbrechen, und seine Orks tragen die Fehler auf ihren Rüstungen. Eine junge Heldin oder ein junger Held aus dem Hügeldorf Kleinwurzel zieht mit einem Runenrucksack los, um die Wörter zu retten.

### Gebiete der Reise

Die Reise ist die Karte. Jedes Gebiet bringt neue Items, Gegner, Begegnungen und ein Wortfeld.

| Gebiet | Stimmung | Wortfeld | Boss |
| --- | --- | --- | --- |
| Kleinwurzel | grüne Hügel, runde Türen im Hang, Gärten | Haus und Garten | Ork-Plünderer |
| Hrossmark | weite Graslande, Holzhallen mit goldenen Dächern | Pferd und Reiten | Wolfsreiter-Häuptling |
| Tal Lindrael | Wasserfälle, helle Elbenhallen, Bibliotheken | Bücher und Wissen | Irrlicht-Hexer |
| Dornwald | dunkler, wilder Wald, Baumhäuser, Netze | Wald und Tiere | Riesenspinne |
| Khazrûm, die Verlorene Tiefe | leere Säulenhallen unter dem Berg | Höhle und Gestein | Höhlentroll |
| Eisenberg Duramar | wiedergewonnenes Zwergenreich, Schmieden, Gold | Schmieden und Handwerk | Drachenwurm |
| Weiße Feste Aldamar | weiße Stadt auf sieben Ringen, Banner | Burg und Rittertum | Ork-Kriegsherr |
| Silberbucht | Hafenstadt der Reiherritter am Meer | Meer und Schiffe | Seeschlange |
| Schattenturm im Aschland | Endgebiet | gemischt | Der Wirrwarr |

Die Gebiete verteilen sich auf **Kapitel** (`js/kapitel.js`), jedes etwa eine Schulstunde lang:

| Kapitel | Gebiete | Stand |
| --- | --- | --- |
| 1. Der Aufbruch | Kleinwurzel, Hrossmark (10 Tage) | fertig |
| 2. Berg und Feste | Duramar (Tage 1–5), danach Aldamar (Tage 6–10) | Duramar fertig (Bilder: `PROMPTS-KAPITEL2.md`), Aldamar spielbar, Bilder sind Platzhalter (`PROMPTS-ALDAMAR.md`) |
| 3. Ins Aschland | zerstörte Flussstadt, Aschland, Schattenturm | geplant |

Es bleibt bei drei Kapiteln (entschieden am 16.12.2026). Offen: Khazrûm könnte in Kapitel 3 die Flussstadt ersetzen, als Weg unter den
Bergen hindurch ins Aschland. Lindrael, Dornwald und Silberbucht gehören zu keinem Kapitel, sie wären etwas für die freie Welt.

Kapitel 2 ist frei, sobald Kapitel 1 geschafft ist (steht im Heldencode) oder wenn die Lehrkraft es für alle freigibt. Man nimmt drei
Lieblingsstücke mit, sonst leihen die Zwerge welche, und hat drei Herzen. In der Mine zündet jede gelöste Aufgabe eine Laterne an.

### Aldamar (gebaut, Bilder fehlen noch)

Nach dem Drachenwurm (Tag 5 des Kapitels) führt der Weg aus dem Berg zur Weißen Feste. Die Orks belagern sie.

- **Spielidee:** Die Stadtmauer hat Lücken. Jede richtig gelöste Aufgabe setzt einen Stein ein (höchstens vier am Tag), jeder Stein gibt im
  nächsten Kampf Startblock. Am nächsten Morgen hat die Mauer wieder Lücken. Gegenstück zu den Laternen in Duramar.
- **Wortfeld:** Burg und Rittertum (im Wortschatz schon vorhanden).
- **Neues Grammatikthema:** wörtliche Rede. Stufe 1: Was wird gesprochen? Stufe 2: Begleitsatz vorn mit Doppelpunkt und Anführungszeichen.
  Stufe 3: Begleitsatz hinten mit Komma. Die Boten und Wachen liefern die Sätze.
- **Gegner:** Rammbock-Ork, Schild-Ork und Schamane, starker Ork ist der Belagerer; Boss ist der Ork-Kriegsherr am letzten Tag des Kapitels.
- **Gegenstände (nur hier):** der Flügelhelm, die Lanze, das Banner, der Mauerstein, die Rittertasche.
- **Briefe:** acht, von Wachen, Botinnen und der Köchin der Burg, Schwierigkeit 1 bis 3.
- **Bildpakete:** 1. Gegner mit Kampfposen, 2. Hintergrund und Karte, 3. Gegenstände.
- **Technik:** Kapitel 2 ist zehn Tage lang. Bei der Ankunft in Aldamar sind alle drei Herzen wieder da. Gute Läufe schaffen das Kapitel zu
  gut 60 %. Alte Heldencodes und laufende Spiele bleiben gültig. Klassencodes von vorher lassen die wörtliche Rede aus.

### Rucksäcke zum Finden

Auf jeder Karte der verstreuten Runen liegt eine geheime Truhe, die nicht auf der kleinen Karte steht. Wer sie findet und eine Aufgabe löst,
bekommt ein Rucksack-Design: Festtuch (Kleinwurzel), Nachtleder (Hrossmark), Kristallglanz (Zwergenmine). Drachenleder gibt es für den Sieg über
den Drachenwurm. Gefundene Designs bleiben auf dem Gerät, der kurze Heldencode hat dafür keinen Platz.

### Völker

- **Pferdesippen von Hrossmark:** nordisch, Langhäuser, grüne Mäntel, Rundschilde, Speere; Wappen: springendes Pferd und Sonne.
- **Weiße Feste Aldamar:** erhabene Steinstadt, schwarz-silberne Plattenrüstung, Flügelhelme; Wappen: silberner Stern über einem Turm.
- **Reiherritter von Silberbucht:** blaue Banner, silberne Rüstung, Lanzen; Wappen: silberner Reiher.
- **Elben von Lindrael und vom Dornwald:** helle Hallen und dunkler Wald, Bögen, Lampen, Gift und Ranken.
- **Zwerge von Khazrûm und Duramar:** verlorene und wiedergewonnene Bergreiche, Äxte, Hämmer, Runensteine.

### Gegner

Die Wirrwarr-Orks tragen falsch geschriebene Wörter auf der Rüstung („Schwerdt“, „das Axt“). Varianten: Späher-Ork (schnell), Schild-Ork (zäh), Ork-Schamane (verflucht Adjektive), Wolfsreiter. Wer vor dem Kampf einen Fehler auf dem Gegner korrigiert, schwächt ihn.

## Spielablauf

Ein Lauf besteht aus Tagen mit je drei Phasen und endet nach 10 Siegen oder wenn alle 5 Herzen verloren sind. Ein Lauf dauert 10–15 Minuten.

&#91;embedded content: Ablauf eines Laufs · Morgen, Tag, Nacht\]

### Morgen: Begegnung

Man trifft eine Figur am Wegesrand und wählt aus zwei bis drei Boni. Jede Begegnung ist eine kleine Übung in Spielverpackung.

| Begegnung | Aufgabe | Belohnung |
| --- | --- | --- |
| Eulenbibliothekarin | Sortieren (z. B. der/die/das, groß/klein, d/t) | Rucksack +1 Feld |
| Rätselzwerg | Baukasten: Komposita aus Bausteinen bauen | seltenes Item |
| Wirtin vom „Krummen Kessel“ | Fehler finden: 2–3 falsch geschriebene Gerichte auf der Speisekarte | Gold |
| Fahrender Händler | Passt nicht: welches Wort gehört nicht dazu? | Rabatt auf die nächsten Käufe |
| Pferdehirtin (Hrossmark) | Satz ordnen: Satzglieder in die richtige Reihenfolge | schnellere Schriftrollen |
| Zwielichtiger Kobold | Buchstaben ergänzen: den verdrehten Namen reparieren | sehr starkes Item, sonst schadet es dir |

### Tag: Laden und Rucksack

- Gold pro Tag, steigend mit den Tagen; die Goldanzeige ist groß und zählt beim Ausgeben und Bekommen mit.
- Laden mit 5 Items; Items lassen sich reservieren. **Neu würfeln:** die ersten 3 Würfe am Tag kosten 1 Gold, jeder weitere 2 Gold; der Knopf zeigt immer den aktuellen Preis. Ein leuchtendes Abzeichen „1/2“ mit „= sofort ★★“ zeigt Items, von denen man schon eins besitzt; solche Items erscheinen etwas häufiger. Ein Ketten-Symbol zeigt Items, die mit etwas im Rucksack ein Kompositum ergeben („Mit deiner Axt wird daraus sofort: die Feueraxt“).
- **Händler-Vertrauen** (wie in Oaken Tower): 5 Stufen, jeder Lauf beginnt auf Stufe 1. Für 6, 9, 12 und 15 Gold steigt das Vertrauen, höchstens eine Stufe am Tag. Jede Stufe macht seltene, epische und legendäre Gegenstände häufiger (Stufe 4: legendäre schon früh möglich); der jetzige Laden bleibt, Neu-Würfeln und der nächste Tag nutzen die neue Stufe. Laternen am Stand zeigen die Stufe, eine Tafel erklärt die aktuelle und die nächste Stufe in Worten.
- **Schmied:** Ein Gegenstand aus Rucksack oder Lager auf den Amboss gezogen wird für Gold eine Sternstufe stärker – ohne zweites Exemplar. Teuer (3 × Grundpreis × Zielstufe), einmal am Tag, höchstens bis ★★★; Siegel und Taschen nie. Vorher kommt die passende Aufgabe wie beim Verbinden; Abbrechen kostet nichts.
- Ziel der drei Ausgaben: Gold bleibt bis zum Ende knapp und wertvoll, auch wenn der Rucksack ab etwa Tag 4 voll ist.
- Items kaufen, verkaufen, verschieben, drehen. Alles Verbinden passiert sofort, wie in Backpack Rush: zwei gleiche Items werden zur nächsten Sternstufe, ein Kristall links neben oder über einem Träger wird zum Kompositum (siehe „Kombinieren“).

### Nacht: Kampf

- Der Rucksack kämpft automatisch gegen einen Ork-Rucksack; zuschauen, Kombos feiern.
- Vorher optional: einen Fehler auf der Gegnerrüstung korrigieren (ein Versuch), dann startet der Ork mit 15 % weniger Leben.
- Ab Tag 3 bringen Orks auch Items mit ★★ mit, ab Tag 6 auch mit ★★★; der Boss an Tag 10 hat immer ein legendäres ★★★★-Item. Orks kaufen intern bei einem Händler, dem sie mit den Tagen mehr vertrauen (etwa so wie ein Kind im Schnitt).
- Sieg = Trophäe, Niederlage = 1 Herz weniger.

### Ende eines Laufs

Neue Einträge im Buch der Wörter, Fortschritt bei Figuren und Rang, Heldencode und Rucksack-Code für die Arena.

### Morgen: Brief statt Begegnung (Leseverständnis)

Ab Tag 2 bringt ein Bote manchmal einen versiegelten Brief (nie zwei Tage hintereinander). Der Text bleibt beim Antworten sichtbar; die Fragen prüfen Information finden, Schlussfolgern und Wortbedeutung. Falsch beantwortet? Die passende Stelle wird markiert – das Kind sieht, wo die Antwort stand. Das Thema „Leseverständnis“ hat eigene Stufen: Wer zweimal alles richtig hat, bekommt schwierigere Briefe.

### Morgen: Satzschmiede (Satzglieder)

Nach Begegnung oder Brief hat die Satzschmiede geöffnet – freiwillig, einmal am Tag. Aus farbigen Satzglied-Karten (Form-Zeichen statt nur Farbe) baut das Kind einen Satz. Nur sinnvolle Sätze sind möglich: Jedes Verb kennt seine passenden Objekte und Adverbiale. Der Satz wird zur Spruchrolle, und jedes Satzglied hat eine sichtbare Aufgabe: Prädikat = was passiert, Subjekt = wer (die Figur oder der Begleiter gibt einen Bonus), Objekt = Ziel, Adverbiale der Zeit = wann, der Art und Weise = wie stark oder schnell, des Ortes = kleiner Bonus. So wird Grammatik zur Spielmechanik statt zur Abfrage.

Auf Stufe 3 folgt die **Umstellprobe**: Wer den Satz umstellt und das Prädikat an zweiter Stelle lässt, macht die Spruchrolle stärker – „Satzglieder kann man umstellen, das Prädikat bleibt an zweiter Stelle.“ Ein falscher Satz ist nie stärker als ein richtiger: Er ergibt gar keine Rolle, nur eine Erklärung.

Klasse 7 und 8 und die Oberstufe bauen hier Satzgefüge: passende Konjunktion, Verb am Ende des Nebensatzes, in der Oberstufe nach Fachbegriffen bestellt. Das Minispiel „Die verstreuten Runen“ hat dort ebenfalls eigenen Stoff: adverbiale Bestimmungen, Attribute und Fälle (7/8), Adverbialsätze, rhetorische Mittel und Gliedsätze (Oberstufe).

## Rucksack und Items

Jede Wortart ist eine Item-Sorte mit eigener Form und Rolle, und die Stern-Felder der Items sind grammatische Beziehungen. Ein Adjektiv-Stern muss auf ein Nomen zeigen, ein Artikel wirkt nur beim passenden Genus.

### Der Rucksack

- Raster, anfangs etwa 4×3 Felder; Items lassen sich verschieben und drehen.
- Daneben ein **Lager**: Items dort sind gesammelt, aber wirkungslos.
- **Sternstufen** entstehen durch Verbinden zweier gleicher Items – oder teuer beim **Schmied** (bis ★★★, einmal am Tag). ★★★★ (legendär) gibt es nur durch Verbinden.
- **Taschen** erweitern das Raster und sind Wortfelder: Die Waldtasche stärkt Wörter aus dem Wortfeld Wald, die Schmiedetasche Wörter rund ums Schmieden.

### Item-Sorten

| Wortart | Im Spiel | Form | Rolle |
| --- | --- | --- | --- |
| Nomen (Träger) | Schwert, Bogen, Schild, Stab, Axt, Helm, Stiefel, Laterne | groß (2×2, 1×3) | macht Schaden, blockt, heilt |
| Nomen (Kraft) | Feuer, Gift, Eis, Blitz, Stein, Mond, Gold, Sturm | 1×1 Kristall | wird mit einem Träger zum Kompositum |
| Adjektiv | Edelsteine und Runen: scharf, schwer, schnell, golden, edel | 1×1 | Stern zeigt auf ein Nomen und verändert es wörtlich |
| Artikel | Siegel in Genusfarben: der, die, das | 1×1 | aktiviert ein benachbartes Nomen mit passendem Genus |
| Verb | Schriftrollen: schlagen, schützen, heilen, stürmen, stechen, schießen, brennen, leuchten | 1×2 | Pfeil zeigt auf das Subjekt; das Verb bestimmt, was passiert |

Bedeutung und Wirkung fallen zusammen: Ein scharfes Schwert macht mehr Schaden, schnelle Stiefel lassen alles schneller wirken, ein schwerer Schild blockt mehr.

### Verben brauchen ein Subjekt

- Jede Verb-Rolle hat einen Pfeil, der sich mitdreht. Zeigt er auf ein Nomen, ist das das Subjekt.
- Beim ersten Verbinden fragt das Spiel nach der Personalform: „Das Feuerschwert ___ (schlagen)“ → schlägt. Bei Items mit ★★ oder ★★★ steht das Subjekt in der Mehrzahl: „Die Speere ___“ → schlagen.
- Mit richtigem Subjekt wirkt die Rolle voll, und das Subjekt löst zusätzlich seine eigene Wirkung aus. Ohne Subjekt oder mit falscher Form wirkt die Rolle nur halb.
- Passende Subjekte geben Extras: stechen mit Speer oder Dolch, schießen mit dem Bogen, leuchten mit der Laterne, brennen mit Feuer-Komposita (+Brand).

### Sternstufen: zwei gleiche ergeben sofort einen besseren

- Jedes Item hat eine Sternstufe: ★ → ★★ → ★★★ → ★★★★. ★★★★ zählt als legendär, mit eigenem Rahmen und Glanz.
- Jede Stufe ist deutlich stärker als zwei Items der Stufe darunter zusammen, weil man dabei auch Platz spart: ★★ wirkt 2,2-fach, ★★★ 5-fach, ★★★★ 11-fach (Werte zentral in `js/logic.js`). Auch der Verkaufspreis steigt.
- Zwei Items mit gleicher id und gleicher Stufe verbinden sich **sofort** zur nächsten Stufe – nicht erst am Morgen oder nach dem Kampf:
  - **beim Kaufen:** Besitzt man schon ein gleiches (egal ob im Rucksack oder Lager), verbinden sie sich. Das neue Item liegt dort, wo das vorhandene lag. Das klappt auch, wenn gerade kein Feld frei ist.
  - **beim Ziehen:** Ein Item direkt auf ein gleiches Item fallen lassen.
  - **bei Belohnungen** aus Begegnungen: wie beim Kaufen.
  - **als Kette:** Gibt es zum neuen Item wieder ein gleiches, geht es gleich weiter (★★ + vorhandenes ★★ → ★★★), jeweils mit eigener Animation nacheinander.
- Gilt für Nomen, Träger, Kraft-Kristalle, Komposita, Verben und Adjektiv-Runen. Artikel-Siegel und Taschen verbinden sich nicht, zwei verschiedene Komposita (Feueraxt + Eisaxt) auch nicht.
- Vorher eine Grammatik-Frage: Nomen, Träger, Komposita und Kristalle → **Mehrzahl** („zwei ___“: Äxte / Axts / Axten), Verben → **Präteritum** („Gestern ___ der Ritter“), Adjektiv-Runen → **Steigerung**. Kristall + Träger → **Artikel** des Kompositums.
- Belohnung: Beide Teile fliegen zusammen, kurzer Lichtblitz, die Sterne erscheinen nacheinander, „+120 % Schaden“ steigt auf. Bei ★★★★ glänzt der ganze Rucksack.

### Zeitformen als Wirkung (ab Pfad 2)

- **Präsens:** wirkt sofort.
- **Präteritum / Perfekt:** Echo, wiederholt eine bereits geschehene Wirkung.
- **Futur:** lädt auf und wirkt später sehr stark.

Beim Aufwerten wählt das Kind die richtige Form („heilen → er heilte“).

### Seltenheit

Gewöhnlich, selten, episch, legendär – jeweils mit eigenem Rahmen und Leuchten. Mit jeder Runde steigt die Chance auf seltenere Items im Laden. Jedes Item mit ★★★★ zählt als legendär.

### Kampfwerte

Abklingzeit, Schaden, Block, Heilung sowie Zustände, die zu den Kräften passen: Feuer = Brand (Schaden über Zeit), Gift = Gift, Eis = Kälte (Gegner langsamer), Blitz = Betäubung, Gold = Glück, Mond = Heilung über Zeit, Stein = Block, Sturm = Tempo.

## Kombinieren

Das Kombinieren ist die größte Stärke des Spiels, und es belohnt sofort wie in Backpack Rush: Ein Kristall neben einem Träger wird im selben Moment zum Kompositum, zwei gleiche Items werden sofort zur nächsten Sternstufe, und es entsteht immer etwas Neues. Die Regeln dahinter sind echte deutsche Grammatik.

### Grammatik-Fragen ohne Bremse

- Die Frage erscheint als kleines, schnelles Fenster direkt über dem Item, mit großen Antwortknöpfen; ein Tipp genügt.
- Richtig: sofort verbinden mit Animation. Falsch: eine kurze Erklärzeile, dann ein neuer Versuch; ab dem zweiten Versuch kostet jeder weitere 1 Gold.
- Das Item bestimmt das Thema der Aufgabe, die Item-Stufe ihren Schwierigkeitsbereich. Statt gekonnte Fragen wegzulassen, werden die Themen schwerer (siehe „Lernsicherung“).
- Jedes Fenster hat einen kleinen Knopf „Nicht verbinden“: Das Item wird ohne Verbinden abgelegt (beim Kaufen ins Lager, falls kein Platz).

### Komposita: Kraft + Träger

- **Bestimmungswort (vorne)** = die Kraft: Feuer, Gift, Eis, Blitz …
- **Grundwort (hinten)** = der Gegenstand und sein Artikel: Schwert, Bogen, Schild …
- Feuer + Schwert = **das Feuerschwert**, Gift + Bogen = **der Giftbogen**, Eis + Schild = **der Eisschild**.
- Sobald ein Kristall direkt links neben oder direkt über einem Träger liegt (durch Kaufen, Ziehen oder Drehen), entsteht sofort das Kompositum. Das Kind wählt den Artikel. Merksatz im Feedback: „Das letzte Wort bestimmt den Artikel.“
- Das Kompositum hat die Stufe des Trägers; ein höherstufiger Kristall gibt eine stärkere Kraftwirkung. Danach verbinden sich gleiche Komposita wie alle Items: Feueraxt ★ + Feueraxt ★ → Feueraxt ★★.
- **Reihenfolge zählt:** Schwert + Feuer ergibt ein Schwertfeuer – eine Feuerwand aus Klingen, also ein anderes Item. Das lädt zum Experimentieren ein.
- **Dreifach-Komposita** sind legendär: Drache + Feuer + Schwert = das Drachenfeuerschwert.
- **Unsinn-Kombinationen** dürfen witzig sein (Stiefelsuppe), sind aber schwach.

### Steigerung: zweimal dasselbe Adjektiv

- Zwei gleiche Adjektiv-Runen irgendwo in Rucksack oder Lager werden sofort gesteigert – nach derselben Regel wie die Sternstufen: ★★ = Komparativ, ★★★ = Superlativ, ★★★★ = Superlativ mit leuchtender Krone (ohne neue Frage).
- scharf → schärfer → am schärfsten → am schärfsten 👑
- Unregelmäßige Formen (gut → besser → am besten, viel → mehr → am meisten) sind seltene, besonders starke Rezepte.

### Weitere Rezepte (höhere Pfade)

- Verb + Endungsrune „-ung“ → Nomen: heilen → die Heilung. Ab hier gilt Großschreibung – ein Aha-Moment zur Nominalisierung.
- Fugenelemente: Liebe + Brief = der Liebesbrief, Sonne + Schild = der Sonnenschild.
- Präfix-Runen bei Verben: rufen → herbeirufen, schlagen → zurückschlagen.

### Grafiktrick: wenige Bilder, viele Kombinationen

Nur die Träger werden als Bild gemalt (etwa 10–15 Bilder). Die Kräfte legt der Code als Effekt darüber: Flammen, grüne Gifttropfen, Eiskristalle, Blitzfunken, farbiges Leuchten. So entstehen hunderte Kombinationen mit wenigen generierten Bildern, und jede sieht anders aus.

## Begleiter-Tiere

Nach der Figur wählt das Kind einen Begleiter: Eule und Igel von Anfang an, Pony, Fuchs, Rabe und Falke mit steigendem Rang. Das Tier liegt auf einem Feld im Rucksack und hilft seinen Nachbarn (Eule: Nomen, Pony: Tempo, Igel: Startblock) oder dem ganzen Lauf (Fuchs: kostenlos würfeln, Rabe: Fehler auf der Ork-Rüstung markieren und Gold je Sieg, Falke: erster Angriff doppelt). Damit wird die Platzfrage im Rucksack spannender, und jüngere Kinder bekommen mit Eule und Igel eine sanfte Lernhilfe.

## Startfiguren

Jede Figur steht für ein Volk und einen Spielstil, sodass man jede einmal ausprobieren will. Zu Beginn sind zwei Figuren frei, die übrigen werden freigeschaltet.

| Figur | Volk | Stärke | Start-Items | Freischaltung |
| --- | --- | --- | --- | --- |
| Borga Eisenfaust | Zwerge von Duramar | Meisterin der Komposita: Verschmelzungen geben Bonusschaden | Axt, Feuerkristall | von Anfang an |
| Eadrun die Reiterin | Pferdesippen von Hrossmark | Verb-Schriftrollen wirken schneller | Speer, Rolle „stürmen“ | von Anfang an |
| Faelith die Bogenschützin | Elben vom Dornwald | Komposita mit „Bogen“ stärker, entdeckt Rezepte schneller | Bogen, Giftkristall | Dornwald erreichen |
| Hauptmann Theron | Weiße Feste Aldamar | Nomen mit richtigem Artikel bekommen Rüstung | Langschwert, Turmschild | 3 Läufe gewinnen |
| Ritterin Ysolde | Reiherritter von Silberbucht | Adjektive haben doppelte Sterne | Lanze, Rune „edel“ | 25 Einträge im Buch der Wörter |
| Meister Fenwick | Wanderzauberer | darf einmal pro Kampf eine Zeitform umwandeln | Stab, Rolle „rufen“ | Pfad 2 |

### Unterklasse ab Tag 8

Ab Tag 8 wählt man eine Spezialisierung aus zwei Angeboten, z. B. „Feuerschmiedin“ (alle Feuer-Komposita +50 %), „Wortweber“ (Adjektive wirken auf zwei Nomen) oder „Zeitwandler“ (Futur lädt doppelt so schnell).

## Motivation

Der stärkste Antrieb ist die Entdeckung: Unbekannte Kombinationen stehen als „???“ mit Silhouette im Buch der Wörter, und jede leere Stelle will gefüllt werden. Dazu kommen kurze Läufe, die jedes Mal anders verlaufen, und dauerhafter Fortschritt zwischen den Läufen.

### Innerhalb eines Laufs

- Kurze, spannende Kämpfe unter einer Minute, mit Treffereffekten, Schadenszahlen und Geräuschen.
- Zufälliger Laden, zufällige Begegnungen, zufällige **Schicksalsrune** zu Beginn (z. B. „Eis-Items heute doppelt so stark“).
- Builds entstehen von selbst: Feuer-, Gift-, Eis-, Schild- oder Verb-Build.
- Legendäre Funde mit besonderem Glanz.
- **Runenbeutel:** Fünf Runen an der Schnur. Jede Aufgabe, die beim ersten Versuch stimmt, lässt eine leuchten, ein Fehler löscht eine. Leuchten alle fünf, geht der Beutel auf: drei verdeckte Karten, die in ihrer Seltenheit leuchten (gewöhnlich bis legendär), eine darf das Kind behalten. Selten liegt ein **legendärer Skin** darin: eine andere Rüstung für einen Helden oder ein neues Aussehen für ein Tier (27 Stück). Skins bleiben im Heldencode und werden in der Sammlung gewählt.

### Zwischen den Läufen

- **Buch der Wörter:** Sammelalbum und persönliches Wörterbuch zugleich. Seiten: Komposita (Kraft + Träger), Sternstufen (★★ bis ★★★★), Steigerungen, Sätze (Verb + Subjekt, z. B. „Die Äxte schlagen.“) und Schätze. Jede mögliche Kombination steht von Anfang an im Buch – unentdeckt als dunkle Silhouette mit „???“, entdeckt mit Bild, Name, Artikel, Wirkung und Lernhinweis („Das Grundwort Axt bestimmt den Artikel → die Feueraxt“). Die Einträge entstehen automatisch aus den Inhalten. Neue Entdeckungen erscheinen kurz mit Glanz, ohne das Spiel anzuhalten. Das Buch liegt auf dem iPad, auf dem es entsteht.
- **Erfahrung und Ränge:** Erfahrung am Ende jedes Laufs: pro Sieg, pro neuer Entdeckung und pro Grammatik-Frage beim ersten Versuch richtig. Ränge: Lehrling → Wanderer → Runenkundige → Wortmeister → Hüter der Sprache – Rang 2 nach etwa zwei Läufen, Rang 5 nach etwa 25–30 Läufen; der Aufstieg wird gefeiert.
- **Alles Freischaltbare hängt nur an der Erfahrung** – so passt es in den kurzen Heldencode und ist auf jedem iPad sofort wieder da.
- **Neue Figuren:** Faelith die Bogenschützin (ab Rang Wanderer), Hauptmann Theron (ab Runenkundige), Ritterin Ysolde (ab Wortmeister).
- **Neue Items** im Laden erst ab einem Rang: Drachenfeuerschwert und Runenstein ab Runenkundige, Runenkrone ab Wortmeister.
- **Rucksack-Designs** als kosmetische Belohnung, über die Ränge verteilt: Leder (von Anfang an), Zwergenstahl (Wanderer), Elbenseide (Runenkundige), Reiterleder (Wortmeister), Silberbanner (Hüter der Sprache). Die **Sammlung** zeigt alle Figuren, Designs und Erfolge, gesperrte mit einem Hinweis, wie man sie bekommt.
- **Erfolge** (18, auf dem iPad gespeichert), z. B. „Erstes Kompositum“, „Erste ★★★★“, „Fehlerjäger: 10 Ork-Fehler verbessert“, „Satzbauer“, „Ohne Fehlversuch gewonnen“, „Lauf mit jeder Figur gewonnen“, „Alle Feuer-Komposita entdeckt“.
- **Lernbericht** am Ende jedes Laufs, nur für das Kind: Siege, neue Entdeckungen, Rangfortschritt und „Das sitzt schon / Das üben wir noch“ mit einer kurzen Merkhilfe zu jeder Regel, bei der es Fehler gab – freundlich, ohne Noten und ohne Prozentzahlen.
- **Neue Gebiete** auf der Karte (später).

### Bewusst weggelassen

Keine täglichen Belohnungen, die man verpassen kann, keine Echtgeld-Mechaniken, keine Ranglisten mit Namen. Der Reiz soll aus dem Spiel kommen, nicht aus Druck.

## Pfade für die Klassenstufen

Der Spielablauf bleibt in allen Stufen gleich; es wechselt nur das Sprachpaket, also welche Grammatik in den Items steckt. Zu Beginn wählt man einen Pfad, jeder Pfad enthält auch alles aus den Pfaden darunter.

| Pfad | Stufe | Neue Grammatik im Spiel |
| --- | --- | --- |
| Pfad des Lehrlings | 5 | Nomen, Artikel und Genus, Adjektive, Steigerung, einfache Komposita, Verben im Präsens |
| Pfad des Wanderers | 6 | Zeitformen als Wirkungen, Fugenelemente, Plural, unregelmäßige Steigerung, Nominalisierung mit „-ung“ |
| Pfad des Kundschafters | 7 | Präpositionen als Brücken zwischen Items (verbinden nur im richtigen Fall), Satzglieder, Aktiv und Passiv |
| Pfad der Meister | 11 | Konjunktiv II als „Wunschzauber“ (wäre, hätte: Illusionen), Konjunktiv I als „Botenzauber“ (indirekte Rede: spiegelt gegnerische Fähigkeiten), Adjektivdeklination, Satzgefüge und Kommas |

Auf jedem Pfad gibt es zusätzlich die Stufen **leicht / normal / schwer**. Sie steuern, wie oft Grammatik-Entscheidungen auftauchen und wie viel Hilfe angezeigt wird. Für die 11. Klasse ist der Reiz: dasselbe Spiel wie die Fünftklässler, aber mit deutlich anspruchsvolleren Items.

## Speichern per Code und Klassenarena

Das Spiel erzeugt einen kurzen Heldencode, den die Kinder ins Heft schreiben. So funktioniert es auch auf geteilten Geräten, ganz ohne Accounts. Der Code trägt nur, was man zum Weiterspielen auf einem anderen iPad wirklich braucht; alles andere bleibt auf dem Gerät (localStorage, abgesichert für den privaten Modus).

### Codes

| Code | Inhalt | Form | Beispiel |
| --- | --- | --- | --- |
| Heldencode | Erfahrung und „Tutorial geschafft“ – daraus folgen Rang, Figuren und Rucksack-Designs | genau 6 Zeichen in zwei Dreiergruppen | K7Q-M2X |
| Klassen-Code | Themen und Höchststufen der Lehrkraft (auf dem Gerät gespeichert, nicht im Heldencode) | `THEMEN-` und wenige Zeichen | THEMEN-3DFTS-R8UD8 |
| Rucksack-Code | ein fertiger Rucksack für die Arena (später) | mittellang | – |

- **Aufbau:** 5 Inhaltszeichen aus 31 Zeichen (Version 2 Bit, Tutorial 1 Bit, Erfahrung 21 Bit – mehr Erfahrung wird gekappt, weit über dem höchsten Rang) und 1 Prüfzeichen.
- **Zeichen:** Großbuchstaben und Ziffern ohne verwechselbare Zeichen (kein 0/O, 1/I/L). Beim Eingeben ist der Bindestrich optional, Kleinbuchstaben werden automatisch groß.
- Das **Prüfzeichen** (Gewichte 1–6, Summe durch 31 teilbar) erkennt jedes einzelne falsch abgeschriebene Zeichen und jeden Dreher zweier Nachbarzeichen und meldet es freundlich („Da hat sich ein Tippfehler eingeschlichen – oder zwei Zeichen sind vertauscht“, „Im Code gibt es kein O und keine Null“).
- **Nur auf dem Gerät:** Buch der Wörter, Erfolge, Regelkarten, Statistik, Lernstand, Klassen-Einstellung und ein unterbrochener Lauf („Lauf unterbrechen“ im Menü). Der Lernstand wird nach einem Gerätewechsel beim Laufstart kurz neu eingeschätzt.
- Am Ende jedes Laufs und im Menü erscheint der Code groß in der Leseschrift mit dem Hinweis „Schreib ihn in dein Heft“ – ohne QR-Code.
- **Alte, lange Codes** (Helden- und Reisecodes aus der ersten Version) werden weiter gelesen: Erfahrung und Tutorial werden übernommen. Dafür bleibt `registry.json` erhalten und wird nur hinten ergänzt.
- „Neu beginnen“ im Menü löscht den Stand auf dem iPad (mit Sicherheitsabfrage).
- Fälschen ist möglich, aber unwichtig: Es gibt nichts zu gewinnen außer Spaß.

### Rune der Woche

Eine Woche lang spielen alle dieselbe Reise: Figur, Begleiter, Schicksalsrune, Läden, Gegner, Begegnungen und Briefe stehen fest (Seed aus Kalenderwoche und Klassen-Code). Am Ende gibt es Punkte und ein Ergebnis-Siegel aus vier Zeichen, das Woche und Punkte enthält und Tippfehler erkennt. Die Lehrkraft tippt Kürzel und Siegel am Beamer ein und sieht die Rangliste – ohne Server, ohne Konten. Es zählen Siege, Herzen, erreichter Tag und Aufgaben beim ersten Versuch richtig, damit sich sorgfältiges Lesen lohnt.

### Klassenarena

- **Duell:** Ein Kind gibt den Rucksack-Code eines anderen ein und kämpft gegen dessen Rucksack.
- **Turnier am Beamer:** Die Lehrkraft sammelt Codes im Turniermodus, die Rucksäcke treten im K.-o.-System automatisch gegeneinander an, alle schauen zu.
- **Champion der Woche:** Der beste Rucksack kann als fester Gegner ins Spiel eingetragen werden.
- **Fairness:** Nur Rucksäcke vom gleichen Pfad und vom gleichen Tag treten gegeneinander an.
- **Gegner ohne Server:** Im normalen Lauf kämpft man gegen vorgefertigte Ork-Rucksäcke, deren Stärke mit den Tagen wächst.

## Lernsicherung und Lehrkraft-Modus

Spaß hat Vorrang, aber eine Regel ist unverhandelbar: Eine grammatisch falsche Kombination darf nie stärker sein als eine richtige. Sonst lernen die Kinder, Grammatik zu ignorieren.

### Damit Lernen passiert

- **Raten bremsen:** Der erste Versuch ist frei, jeder weitere kostet 1 Gold. Auf der Ork-Rüstung gibt es nur einen Versuch.
- **Erklärung nach jeder Antwort** mit Merkhilfe – auch nach einer richtigen: „Brot + Korb = Brotkorb: Das Grundwort steht hinten und bestimmt, was es ist.“
- **Großer Wortschatz statt fester Fragen:** über 500 Nomen mit Artikel, Mehrzahl, Pluralmuster, Silben, Wortfeld, Schwierigkeit und Rechtschreib-Phänomenen, dazu Verben, Adjektive, Komposita, Wortfamilien und Sätze. Mehrdeutige Wörter kommen nicht vor. Falsche Antworten entstehen aus typischen Fehlermustern und sind nie zufällig ein echtes Wort – die Tests prüfen das.
- **15 Themen mit je drei Stufen** (Artikel, Mehrzahl, Wortarten, Groß/klein, Personalformen, Zeitformen, Steigerung, Verlängerung, Ableitung, Doppelkonsonant, ie, tz/ck, Komposita, Satzglieder, Wortfelder) und **elf Aufgabenformate**, damit dieselbe Regel in verschiedenen Formen geübt wird.
- **Klassenstufe:** Vor dem ersten Spiel fragt das Spiel „In welcher Klasse bist du?“ (Klasse 5 und 6, Klasse 7 und 8 oder Oberstufe). Reise, Kämpfe und Gegenstände bleiben gleich, nur die Aufgaben ändern sich. Klasse 7 und 8 übt Aktiv und Passiv, die sechs Zeitformen, Konjunktiv I und II, das oder dass, Nebensätze und Kommas, adverbiale Bestimmungen und Attribute, dazu schwerere Stufen von Fällen, Groß- und Kleinschreibung, wörtlicher Rede, Wortarten, Satzgliedern und Leseverständnis. Die Oberstufe übt rhetorische Mittel, Arten von Nebensätzen, Nominal- und Verbalstil, indirekte Rede mit Ersatzformen, schwierige Kommas, Fremdwörter sowie Grammatik und Stil. Die Wahl steht im Profil auf dem iPad und lässt sich im Startmenü ändern. Welche Themen wohin gehören, steht in `themen.json` (`klassen`), die Sätze stehen in `js/aufgaben/klasse7-saetze.js` und `js/aufgaben/oberstufe-saetze.js`, eigene Briefe für 7/8 (Schlussfolgerungen, Ironie, Widersprüche) und für die Oberstufe (Absicht, Subtext, Argumentation) in `botschaften-oben.json`. Hauptzielgruppe bleiben Klasse 5 und 6.
- **Das Item bestimmt das Thema**, der Lernstand die Stufe, die Item-Stufe nur die Untergrenze (★★ ab 1, ★★★ ab 2, ★★★★ = 3). Jede Begegnung hat ihr eigenes Format.
- **Kein Ausschlussverfahren:** Nach einem Fehlversuch kommt eine neue Aufgabe zur selben Regel statt derselben mit ausgegrauter Antwort.
- **Selbst bilden statt wiedererkennen:** Ab Stufe 2 überwiegen Buchstaben ergänzen und Eintippen.
- **Briefe belegen und nutzen:** Ab Schwierigkeit 2 tippt das Kind den Satz an, der seine Antwort belegt. Manche Briefe verraten Schwächen der Gegner, die im Kampf nur wirken, wenn man sie sich merkt und passend packt.
- **Lernstand je Thema:** zweimal gleich richtig → nächste Stufe. Statt „nach dreimal richtig nicht mehr fragen“ werden die Themen schwerer.
- **Verteilte Wiederholung:** Ein Fehler kommt zwei bis vier Aufgaben später wieder – in anderer Form und mit anderem Wort. Jedes Wort höchstens einmal pro Thema und Lauf.
- **Belohnung für Können:** Stufe 2 gleich richtig +1 Gold, Stufe 3 +2 Gold und Glanz (+10 % im nächsten Kampf). Regelkarten werden im Buch gesammelt.
- **Sinnvolle Sätze:** Jedes Wort hat eigene, kindgerechte Sätze – Nomen eine Bedeutungsgruppe (Gegenstand, Essen, Tier, Person, Ort, Pflanze, Wetter und Natur, Zeit, Gefühl und Abstraktes), zwei Sätze und einen Mehrzahl-Satz; Verben Sätze mit wechselnden Personen in Präsens, Präteritum und Perfekt; Adjektive Sätze mit Grundform, Komparativ und Superlativ. Es gibt keine Schablonen, in die beliebige Wörter eingesetzt werden; ohne passenden Satz kommt die Aufgabe ohne Satz. Alle Sätze stehen in der Prüfliste.
- **Lerninhalte in der Leseschrift:** Antworten, Sätze, Item-Namen, Buch und Heldencode stehen in Andika in normaler Groß- und Kleinschreibung – nie in Großbuchstaben oder Kapitälchen, damit die Schreibung sichtbar bleibt.
- **Aufgabe und Rucksack zugleich sehen:** Das Aufgabenfenster liegt neben dem Rucksack; die beteiligten Items leuchten und sind mit einer Linie mit dem Fenster verbunden.
- **Lernaufgaben bleiben kurz** und stecken im Aufbau (Laden, Begegnungen, Verbinden), nie mitten im Kampf.
- **Lernbericht am Ende eines Laufs:** Sterne je geübtem Thema und ein Tipp, wo es noch hakt – keine Prozente, keine Noten, nur für das Kind sichtbar.
- Der **Lernstand bleibt auf dem Gerät.** Fehlt er (neues iPad), beginnt jedes Thema auf einer Stufe passend zum Rang; der erste Fehler senkt sie sofort, der erste Treffer bestätigt sie.

### Lehrkraft-Modus

- **„Für Lehrkräfte“** im Startmenü, geschützt mit einem Lehrkraft-Code aus `lehrkraft.json` (kein Passwort, kein Server).
- Themen an- und ausschalten und je Thema die **höchste Stufe** festlegen. Ohne Einstellung: alle Themen, Stufe 1–3. Dazu gehören auch „Leseverständnis“ (Briefe) und „Satzglieder“ (Satzschmiede, Stufe 3 mit Adverbialen und Umstellprobe).
- **Rune der Woche prüfen:** Kürzel und Ergebnis-Siegel eintippen, die Rangliste erscheint sortiert.
- Daraus entsteht ein **Klassen-Code** wie `THEMEN-3DFTS-R8UD8`. Die Kinder tippen ihn bei „Heldencode eingeben“ ein; er wird auf dem iPad gespeichert (nicht im Heldencode) – auf einem anderen iPad tippt man ihn noch einmal ein.
- Alle Wörter und Themen stehen in **JSON-Dateien**. Neue Wörter, etwa aus dem aktuellen Lesetext, lassen sich ohne Programmieren ergänzen; `tools/pruefliste.mjs` erzeugt eine sortierbare Prüfliste zum Abhaken, mit allen Sätzen (unsichere markiert).
- Später denkbar: **Turniermodus** für die Klassenarena am Beamer, **Champion-Rucksack** per Code als festen Gegner.

### Offene Fragen

- Kennen die Kinder Genusfarben aus der Grundschule (z. B. blau = der, rot = die, grün = das), oder nehmen wir Symbole?
- Welche Grammatik steht in Klasse 5 als Nächstes an? Danach richtet sich die Wortliste für Kleinwurzel.

## Grafikstil und Bildprompts

### Haltung der Oberfläche

Das Spiel soll sich wie eine Welt anfühlen, nicht wie eine Web-App: Holzhallen, Pergament, Gold, Eisen und Leder im Stil klassischer High Fantasy.

- **Das Bild ist der Bildschirm.** Titelbild und Gebietshintergründe füllen den Bildschirm; darüber liegen nur Material-Flächen, keine großen hellen Kästen.
- **Eigene Schriften, lokal im Projekt:** Andika zum Lesen (sehr gut lesbar für Kinder), Cinzel für Titel. Titel haben helle Füllung, dunkle Kontur und Schatten.
- **Materialien statt Flächen:** Farben nach Materialien (dunkles Holz, Holz, Pergament, Tinte, Gold, Eisen, Moos, Glut). Knöpfe haben Kante und Druckeffekt: Gold für die Hauptaktion, Holz für Nebenaktionen, rund für Symbole, mindestens 56 px hoch. Tafeln sind Pergament im Holzrahmen (9-teiliger Rahmen aus `tafel-rahmen`).
- **Keine Emojis:** Alle Symbole (Gold, Herzen, Pokal, Tag, Nacht, Menü, Würfel, Schloss, Sterne, Zustände) sind gemalte Bilder. Nur Items ohne eigenes Bild zeigen ersatzweise ihr Emoji.
- **Wenig Text:** Karten zeigen Bild, Name und ein Wort; Details stehen in Tafeln, die man antippt.
- **Alles auf einen Bildschirm:** kein Scrollen auf Start, Figurenwahl, Spielfeld und Kampf (1024×768 bis 1366×1024 quer, mit Safari-Leiste); nur lange Listen scrollen innerhalb ihrer Tafel.
- **Szenen statt Dialoge:** Der Kampf zeigt beide Figuren groß, Treffer fliegen als Effekte, Sieg und Niederlage werden mit Bannern inszeniert.
- **Keine Töne:** keine Musik, keine Geräusche, keine Sprachausgabe.

Ein fester Grundprompt vor jedem Bild hält die Sammlung einheitlich. Film- oder Buchnamen gehören nicht in die Prompts, sonst versucht der Generator, das Original nachzubauen.

### Grundprompt

```
Hand-painted high fantasy game art, epic but cozy, warm earthy palette with gold accents, thick dark outlines, simple shading, clean readable shapes, storybook illustration style, no text
```

### Motiv-Zusätze

| Motiv | Zusatz nach dem Grundprompt |
| --- | --- |
| Item-Icon | `… dwarven war axe with glowing runes, single item icon, centered, transparent background` |
| Sprite-Sheet | `… sprite sheet, 4x4 grid of 16 different fantasy weapons, each centered in its cell, evenly spaced, transparent background` |
| Figur | `… Nordic horse-lord warrior, Anglo-Saxon style, green cloak, gold-trimmed helmet with horsehair plume, round wooden shield, full body, transparent background` |
| Figur | `… noble knight in black and silver plate armor with winged helmet, silver star emblem, full body, transparent background` |
| Figur | `… elven archer with pale wooden longbow, dark forest green cloak, full body, transparent background` |
| Gegner | `… cartoonish orc warrior with crude armor painted with scribbled letters, comedic not scary, full body, transparent background` |
| Hintergrund | `… rolling green hills with round wooden doors in the hillsides, gardens, warm golden evening light, wide landscape` |
| Hintergrund | `… white stone city built in seven rings on a mountainside, banners in the wind, wide landscape` |

### Sparsam generieren

- Items als **Sprite-Sheets** zu 16 Stück; Claude Code schneidet sie in Einzelbilder.
- Nur **Träger-Items** malen lassen, Kräfte (Feuer, Gift, Eis …) als Code-Effekte.
- Pro Figur ein Porträt und eine Kampfpose.
- Bis das Spiel Spaß macht: **Platzhalter** (Emojis oder einfache Formen).

## Technik und Bauplan

Gebaut wird eine Web-App ohne Server, in Etappen: Erst muss der Kern Spaß machen, dann kommen Inhalte, Grafik und Codes. Nach jeder Etappe wird auf dem iPad getestet.

### Technik

- **HTML, CSS, JavaScript** (gern mit Vite und TypeScript), Darstellung im Canvas oder mit PixiJS für Effekte.
- **PWA** mit Manifest und Service Worker: offline spielbar, Symbol auf dem Home-Bildschirm.
- **Hosting** auf GitHub Pages.
- **Touch zuerst:** Drag and Drop mit dem Finger, große Felder, Querformat auf dem iPad.
- **Inhalte als JSON:** `items.json`, `recipes.json`, `encounters.json`, `enemies.json` je Pfad.
- **Kein Tracking, keine externen Dienste, keine personenbezogenen Daten.**

### Etappen

1. **Kern-Prototyp:** Rucksack-Raster mit Drehen und Verschieben, Laden mit 5 Items, Neu-würfeln, automatischer Kampf gegen einen Ork, Herzen und Siege. Platzhaltergrafik.
2. **Grammatik-Synergien:** Artikel-Siegel, Adjektiv-Sterne, Kraft + Träger = Kompositum mit Artikelwahl, Feedback-Zeile.
3. **Pfad 1 vollständig:** etwa 30 Items, 20 Rezepte, Kleinwurzel und Hrossmark, 6 Begegnungen, 2 Startfiguren.
4. **Fortschritt:** Buch der Wörter mit Silhouetten, Freischaltungen, Ränge, Heldencode.
5. **Grafik und Effekte:** generierte Bilder, Kraft-Effekte, Animationen, Geräusche.
6. **Arena:** Rucksack-Codes, Duell, Turniermodus.
7. **Weitere Pfade:** Pfad 2, 3 und 11 als neue JSON-Pakete.

### Start-Prompt für Claude Code oder Codex

```
Baue eine Web-App (PWA) für das iPad im Querformat: einen Backpack-Battler namens "Runenrucksack". Etappe 1: Rucksack-Raster 4x3, Items mit Formen (1x1, 1x2, 2x2), per Touch verschieben und drehen; Lager neben dem Rucksack; Laden mit 5 zufälligen Items, Neu-würfeln für 1 Gold; danach automatischer Kampf gegen einen Computer-Gegner mit Abklingzeiten, Schaden und Block; 5 Herzen, 10 Siege gewinnen den Lauf. Alle Items kommen aus einer Datei items.json. Grafik vorerst als Emojis. Kein Server, keine Accounts, keine externen Dienste. Hosting auf GitHub Pages. Das vollständige Spielkonzept liegt in konzept.md.
```

Tipp: Dieses Dokument als `konzept.md` ins Repository legen, damit Claude Code oder Codex es bei jeder Etappe nachlesen kann.
