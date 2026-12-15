# Wege auf der Reisekarte (gebaut, Version 45)

Idee (Simon, 15.12.2026): Man entscheidet auf der Reisekarte selbst, welchen Weg man geht, ähnlich wie in „Slay the Spire“ –
auch mal einen schwierigeren mit größerem Lohn.

## So funktioniert es

- Jeden Morgen geht die Reisekarte auf. Vom heutigen Punkt führen zwei oder drei Wege weiter. Man tippt den nächsten Halt an.
- Man sieht die Wege bis zum nächsten Anführer im Voraus und kann planen.
- Fest bleiben: Tag 1 (Start), Tag 5 und Tag 10 (Anführer, alle Wege treffen sich) und die verstreuten Runen nach Tag 4 und Tag 7.
- Der Halt ersetzt die Begegnung am Morgen. Der Kampf am Abend bleibt, ein Lauf dauert also nicht länger.

| Halt | Was passiert | Lohn |
|---|---|---|
| Begegnung | wie bisher: jemand braucht Hilfe | wie bisher |
| Brief | wie bisher: Lesetext mit Fragen | wie bisher |
| Händler | eine Aufgabe zum Feilschen | ein Gegenstand zum halben Preis |
| Lagerfeuer | eine Aufgabe in Ruhe | ein verlorenes Herz zurück, sonst ein Gegenstand, der im nächsten Kampf stärker ist |
| Schatztruhe | drei kurze Aufgaben öffnen drei Schlösser | je Schloss mehr Gold, beim dritten ein seltener Gegenstand |
| Starker Ork | der Gegner am Abend ist stärker und trägt eine schwerere Rüstungsaufgabe | nach dem Sieg einer von drei seltenen Gegenständen |

## Regeln, damit es gerecht und lehrreich bleibt

- An jedem Halt gibt es eine Aufgabe. Niemand kann dem Üben ausweichen.
- Vor dem starken Ork gibt es immer einen Weg daran vorbei. Auf jedem Wegstück (Tag 2–4 und Tag 6–9) liegt höchstens einer.
- Vor jedem Anführer liegt auf mindestens einem Weg ein Lagerfeuer.
- Die Wege entstehen aus dem festen Zufall des Laufs. Neu laden ändert nichts, und bei der Rune der Woche haben alle dieselben Wege.
- In den ersten beiden Läufen eines Kindes kommt höchstens eine Gabelung pro Gebiet, damit es nicht zu viel auf einmal ist.
- Die Lehrkraft kann die Wege ausschalten; dann läuft alles wie bisher. Der Heldencode ändert sich nicht.

## Bilder (geliefert am 15.12.2026): Prompt für ChatGPT

Ohne neue Bilder ginge es auch, aber auf der heutigen Karte ist der eine Weg fest eingemalt.

```text
Create 4 separate PNG images for a fantasy RPG for children aged 10 to 12. Make them one after another and keep exactly the same hand-painted storybook style in all of them: fine dark ink outlines, textured gouache, rich warm colours, crisp and highly detailed, light from the upper left. No text, no letters, no numbers, no runes and no symbols that resemble real-world signs anywhere.

STYLE REFERENCES (repository SimFischer/Runenrucksack, folder assets/roh/ui/): reisekarte.png (the travel map), boss-pluenderer.png (an orc leader), orks-besiegt.png, haendlerstand.png. Please open them first.

IMAGE 1: reisekarte-wege.png, 1920 x 1080 pixels, NOT transparent. A new version of the travel map reisekarte.png on the same old parchment with burnt edges, but WITHOUT ANY dotted line, road or footpath: the game draws the paths itself. The journey goes from left to right. Left: the hobbit village with round doors, small. Left of the centre: an old forest in the lower half, a mountain with the entrance to the dwarf mine in the upper half. Centre: the river from top to bottom with two stone bridges, one in the upper third and one in the lower third. Right of the centre: the golden hall of the horse riders, grassland with a few horses. Far right: rocks, heather, dark clouds and the dark tower. Between all these places there must be a lot of calm, light, open ground (meadow, sand-coloured parchment), at least half of the picture, so that three parallel routes with round markers of 90 pixels fit in the upper, middle and lower part of the picture. No compass, no frame, no people.

IMAGE 2: wege-symbole.png, 1536 x 768 pixels, 4 columns x 2 rows, each cell 384 x 384, fully TRANSPARENT background. Eight map icons, exactly one per cell, centred, at least 30 pixels of empty space on every side, very clear silhouette that can still be recognised at 50 pixels, strong dark outline, no round plate behind them, no cast shadow.
Row 1: a green speech bubble without any sign in it, held by a small waving hand; a sealed letter with a red wax seal; a bulging brown merchant's bag with three gold coins in front of it; a small campfire with three logs and bright flames.
Row 2: a closed treasure chest with a golden lock; a green orc head with a plain helmet, grim but not scary; a bigger green orc head with a horned golden helmet and two tusks; a grey standing stone with a blue glowing swirl.

IMAGE 3: wege-orte.png, 1536 x 1024 pixels, 3 columns x 2 rows, each cell 512 x 512, fully TRANSPARENT background, no cast shadow, one object or group per cell, standing on the same baseline, at least 25 pixels of empty space on every side.
Row 1: a cosy camp with a burning campfire, a copper kettle on a tripod and two log seats; a heavy treasure chest, CLOSED, with exactly three round locks side by side on its front; the SAME chest, same size and angle, OPEN, full of gold coins and a few gems.
Row 2: an open wooden signpost with exactly three empty arrow boards pointing left, right and up; a travelling merchant's handcart with rolled cloth, pots and lanterns; a small wooden shield rack with one sword, one round shield and one helmet as rewards.

IMAGE 4: orks-stark.png, 2048 x 1024 pixels, 2 columns x 1 row, each cell 1024 x 1024, fully TRANSPARENT background. Two strong orc champions in the style of boss-pluenderer.png, full body, standing, facing the viewer, grim but suitable for children, no blood, exactly two arms, two legs and five fingers per hand, completely inside the cell with at least 40 pixels of empty space on every side.
Cell 1: a broad champion for the hobbit village: stolen copper pots as shoulder armour, a heavy breastplate with a large EMPTY smooth metal plate in the middle of the chest, a wooden club.
Cell 2: a tall champion for the grassland: wolf fur cloak, horned golden helmet, a heavy breastplate with a large EMPTY smooth metal plate in the middle of the chest, a round shield with a plain leather cover.

BEFORE YOU FINISH: look at every image at 100 % and check it. Is the map really free of paths? Are images 2 to 4 really transparent? Is every object complete, not cut off, not doubled? Are there exactly three locks on both chests and three boards on the signpost? Count arms, legs and fingers. Check that no ornament or weave looks like a real-world or political symbol. Repaint every faulty cell. Deliver all four PNG files in one zip with exactly these file names, in the folder assets/roh/ui/.
```
