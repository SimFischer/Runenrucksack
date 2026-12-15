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

## Neue Karte: durchgehende Landschaft mit festem Wegenetz (geliefert und eingebaut am 15.12.2026)

Die erste Karte wirkte wie aufgeklebt: leeres Pergament, Bilder unter den Halten. Die neue ist ganz gemalt, Wege und Plätze gehören
zum Bild. Das Wegenetz ist dadurch immer gleich; nur was an den Plätzen wartet, wechselt von Lauf zu Lauf. Die Skizze
`assets/roh/vorlage-reisekarte.png` (aus `tools/wegvorlage.mjs`) wird beim Erzeugen mitgegeben.

```text
Paint ONE image: reisekarte-wege.png, 1920 x 1080 pixels, landscape format, not transparent.

I attach a layout sketch (vorlage-reisekarte.png). It is only a plan with flat colours. Turn it into a magnificent, fully painted fantasy travel map for a children's RPG (age 10 to 12), as in a lovingly illustrated storybook. Keep the POSITIONS of the sketch exactly, but do not copy its flat look.

WHAT IT SHOULD FEEL LIKE: one single continuous living landscape, seen from above at an angle, like a bird flying over it. You travel from left to right, from a sunny, safe home to a dark, dangerous fortress. Every part of the picture is painted land: grass, woods, fields, rocks, water. There is NO empty parchment, NO blank background and NO isolated picture that looks glued on. The regions flow softly into each other. Only the outermost 15 pixels may show a narrow burnt parchment edge.

THE ROADS (most important): paint the light lines of the sketch as real, well-trodden sandy footpaths winding through the land, about 22 pixels wide, with grass edges, small stones, a few wheel tracks. Keep every connection of the sketch, add none, leave none out, and never let two roads cross. The roads must stay clearly visible everywhere, also in the dark forest and in the dark land (there they are paler and stony).

THE RESTING PLACES: at each of the 24 circles of the sketch, paint a round, EMPTY, level clearing that belongs to its region, at exactly the same position and size (22 small ones about 92 pixels wide, 2 large ones about 116 pixels wide). The game places its own symbol there, so nothing at all may stand in a clearing. Also keep a calm strip about 35 pixels high directly below each clearing free of houses, animals and details: the game writes the name there.

THE REGIONS, FROM LEFT TO RIGHT:
1. x 0 to 400, the green hills: bright morning light, round grassy hills with cosy burrow homes with round coloured doors, little gardens, flowers, hedges, vegetable fields, a small mill with a red roof at the bottom. Clearings: trampled grass with a ring of flowers.
2. x 400 to 870, the old dark forest: the light becomes dim and greenish, huge twisted old trees, thick roots, mushrooms, mist, some spider webs between the branches, a few warm glowing lanterns. Along the top edge there are grey mountains with a torch-lit dwarf gate. Clearings: mossy forest floor with a ring of roots and stones.
3. x 870 to 1030, the river: it flows from the top edge to the bottom edge of the picture. In the middle there is one broad old stone bridge; all roads of both sides meet on it, and the large round clearing is a stone plaza on this bridge. There is no other bridge.
4. x 1030 to 1400, the land of the horse riders: wide golden grassland in the wind under warm afternoon light, at the top a great wooden hall with a golden roof on a hill with a small village and a palisade, at the bottom a small herd of horses. Clearings: flattened golden grass with a ring of low wooden posts.
5. x 1400 to 1650, the barren heath: the grass becomes grey-brown, boulders, purple heather, bare crooked trees, ruined watchtowers, the light fades. Clearings: grey gravel with a ring of stones.
6. x 1650 to 1920, the dark land: almost night, black jagged rocks, dark storm clouds over the top right corner, thin glowing orange cracks in the ground, a mighty black fortress with a few red lit windows at the upper right. The last large clearing lies in front of its gate. Clearings: dark stone slabs, with a paler surface so that they remain visible. Eerie and exciting, but suitable for children: no skulls, no bones, no blood, no monsters.

SIZES: between the roads only small scenery (bushes, trees, rocks, tiny huts). The large landmarks stand in the top strip (y 0 to 230) and in the bottom strip (y 920 to 1080), as in the sketch, and never cover a road or a clearing. Trees of the forest may stand close to the roads but not on them.

STYLE: hand-painted gouache with fine dark ink outlines, rich colours, crisp and highly detailed, light from the upper left. If you can open the repository SimFischer/Runenrucksack, use assets/roh/ui/reisekarte.png as the style reference.

NOT ALLOWED: no text, letters, numbers or runes, no flags or ornaments that resemble real-world or political symbols, no compass, no people, no dotted lines, no icons or markers in the clearings.

BEFORE YOU FINISH: put the sketch on top of your picture and compare. Are there exactly 24 empty clearings, each within 15 pixels of its circle? 3 roads leave the first clearing, 3 enter and 3 leave the bridge, 3 enter the last one? Is every connection there and none added? Is there any blank area left? If something is wrong, repaint it. Deliver the PNG with exactly the file name reisekarte-wege.png.
```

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
