# Prompts für Kapitel 2, Gebiet Duramar (Stand 16.12.2026)

**Pakete 1 und 2 sind fertig und eingebaut.** Auf der gelieferten Karte lag das Wegenetz aus Kapitel 1; die Wege sind von Hand ersetzt
(Original: `assets/roh/ui/reisekarte-duramar-original.webp`). Auch Paket 3 ist eingebaut (`assets/roh/items-duramar.webp`): Alle Bilder für Duramar sind fertig.

| Paket | Wofür | Bilder |
|---|---|---|
| **1. Gegner** | Höhlen-Ork, Stollen-Hauptmann und Drachenwurm mit acht Kampfposen, dazu besiegt | 3 |
| **2. Orte** | Kampfhintergrund und Reisekarte im Berg | 2 |
| **3. Gegenstände** | Vier neue Gegenstände und eine Tasche, die es nur in Duramar gibt | 1 |

Zu Paket 2 die Datei `assets/roh/vorlagen/vorlage-wege-duramar.png` als Vorlage anhängen: Die Wege müssen genau dort bleiben.

## Paket 1: Gegner

```text
Create 3 separate PNG pose sheets for the battles of a fantasy RPG for children aged 10 to 12. The game swaps the poses quickly, so each figure must look like the SAME individual in all poses and on all three sheets: same face, colours, clothes, weapon, proportions and size.

STYLE: exactly as in the repository SimFischer/Runenrucksack. Please open these files first and copy their look: assets/roh/ui/kampf-orks.png, assets/roh/ui/kampf-orks-2.png, assets/roh/ui/kampf-anfuehrer.png, assets/roh/ui/laufen-hoehlenork.png (this is the cave orc). Hand-painted storybook gouache, fine dark ink outlines, rich warm colours, crisp details, light from the upper left.

THE THREE FIGURES (one per row):
Row 1, CAVE ORC: exactly the orc from laufen-hoehlenork.png: green skin, dented rusty iron helmet, brown fur collar, leather tunic, shoulder bag, a burning torch as his weapon. Adult orc proportions as in kampf-orks.png, not chibi.
Row 2, TUNNEL CAPTAIN: a broad, strong orc leader in stolen dwarven armour that is too small for him: blue-grey steel breastplate with golden angular bands, one shoulder plate, a miner's lantern on his belt, a huge heavy pickaxe in both hands.
Row 3, DRAGON WORM: a long wingless dragon with a snake-like body and two strong front legs with claws, NO hind legs, NO wings. Dark red-brown scales, glowing orange cracks between the scales, golden belly plates, two curved horns, amber eyes. Its coiled tail rests on a few gold coins. Impressive and dangerous, but suitable for children: no blood, no gore. It fills its cell much more than the orcs do.

SHEETS 1 AND 2: 2560 x 1920 pixels, 4 columns x 3 rows, each cell exactly 640 x 640 pixels, fully TRANSPARENT background, no lines between the cells. One figure per row, one pose per column, full body, ALWAYS FACING RIGHT. Within a row the same scale in every cell of both sheets, everything stands on the same ground line, 40 pixels above the bottom edge. At least 25 pixels of empty space on every side, also around weapons, horns and tail. No cast shadow, no text, no speed lines.

SHEET 1: kampf-duramar.png, columns:
1. STANDS: fighting stance, alert.
2. SWINGS BACK: weapon (dragon: head and neck) far back, body tense, just before the strike.
3. STRIKES: the strike at its strongest moment, body leaning to the right (dragon: snaps forward with open jaws).
4. IS HIT: thrown back to the left, surprised, eyes wide, not injured.

SHEET 2: kampf-duramar-2.png, columns:
1. PROTECTS ITSELF: ducked behind weapon or arms (dragon: curled up behind its own tail).
2. USES POWER: one hand stretched out to the right with spread fingers (dragon: mouth wide open, glowing throat, but NO flames in the picture, the game adds them).
3. CHEERS: triumphant, one fist up (dragon: neck raised high, proud look).
4. CONFUSED: scratches its head, puzzled (dragon: head tilted, eyes looking in different directions).

SHEET 3: besiegt-duramar.png, 1920 x 640 pixels, 3 columns x 1 row, each cell 640 x 640, transparent. The three figures defeated, asleep and funny, not injured: cave orc lying on his back with the extinguished torch beside him, tunnel captain sitting with his helmet over his eyes, dragon worm curled up and fast asleep.

NOT ALLOWED: no letters, numbers or runes, no ornaments that resemble real-world or political symbols (look closely at the golden bands: no hooked crosses), no figures from existing films.

BEFORE YOU FINISH: look at every cell at 100 %. Is every figure complete and not cut off? Orcs: exactly two arms, two legs, five fingers per hand, the weapon held in the hand and complete from end to end. Dragon: exactly one head, two horns, two front legs, one tail, no wings. Does every figure face right? Is it clearly the same individual in all eight poses? Is the background really transparent? Repaint every faulty cell. Deliver the three PNG files in one zip, in the folder assets/roh/ui/, with exactly these names.
```

## Paket 2: Kampfhintergrund und Reisekarte

```text
Create 2 separate PNG images for a fantasy RPG for children aged 10 to 12. Style exactly as in the repository SimFischer/Runenrucksack, please open first: assets/roh/hintergrund-hrossmark.png, assets/roh/ui/raetseltor-offen.png, assets/roh/ui/reisekarte-wege.png, assets/roh/ui/bau-zwergenmine-natur.png. Hand-painted storybook gouache, fine dark ink outlines, warm torchlight against cool dark stone. Both images 1920 x 1080 pixels, not transparent, painted from edge to edge.

IMAGE 1: hintergrund-duramar.png. The great pillar hall inside the dwarf mountain, seen at eye level. Two rows of mighty square dwarven columns with golden angular bands lead to a glowing forge far in the back. On the far left and far right large blue crystals, a mine cart full of ore, iron lanterns that are NOT lit. The lower third is an EMPTY, calm stone floor, because the fighting figures stand there. The middle of the picture stays calm and rather dark, because game windows lie on top of it. No persons, no creatures.

IMAGE 2: reisekarte-duramar.png. A map of the mountain seen slightly from above: dark cave floor with light paved dwarven paths. Use the attached picture as an EXACT template: every path, every fork and every crossing stays at precisely the same position, no path added, no path missing. The light circles in the template only mark places that must stay free: do not paint the circles. Replace the things around the paths with one connected, beautifully painted cave landscape: the great gate at the far left, a deep chasm at about 42 % of the width, exactly where the template shows it; every path that crosses it becomes a stone bridge (five bridges), a glowing smithy, a crystal grotto, an old mine with cart rails, and at the far right the treasure cave of the dragon worm with a heap of gold, its dark outline and glowing eyes. Keep the places on the paths free, because the game puts round symbols there. No persons, no frame.

NOT ALLOWED in both: no letters, numbers or runes, no text, no ornaments that resemble real-world or political symbols.

BEFORE YOU FINISH: look at both images at 100 %. Do the paths of image 2 lie exactly on the paths of the template? Are the columns straight, complete and equally wide? Nothing melted or doubled? Repaint every fault. Deliver both PNG files in one zip with exactly these names: hintergrund-duramar.png in assets/roh/, reisekarte-duramar.png in assets/roh/ui/.
```

## Paket 3: Gegenstände aus Duramar

Im Spiel: **die Spitzhacke**, **der Amboss**, **der Edelstein**, **die Grubenlampe** und **die Werkzeugtasche** (Wortfeld Schmieden und Handwerk).

```text
Create 1 PNG image with item icons for a fantasy RPG for children: items-duramar.png, 2560 x 512 pixels, 5 columns x 1 row, each cell 512 x 512, fully TRANSPARENT background. Style exactly as in the repository SimFischer/Runenrucksack, please open first: assets/roh/items-quadratisch.png and assets/roh/items-nachtrag.webp. Hand-painted storybook gouache, fine dark ink outlines, rich colours, light from the upper left. Every icon has a clear silhouette that can still be recognised at 60 pixels and fills most of its cell, with at least 25 pixels of empty space on every side.

Cell 1: ONE miner's pickaxe, diagonal, wooden handle, steel head with two points, golden band.
Cell 2: ONE heavy dwarven anvil with a golden angular band.
Cell 3: ONE big cut gemstone, deep blue, sparkling, without a setting.
Cell 4: ONE small miner's lamp with an iron cage and a warm flame, clearly different from a street lantern.
Cell 5: ONE leather tool bag with a flap, a hammer and tongs look out at the top.

No ground, no cast shadow, no frame, no text, no letters, no runes. BEFORE YOU FINISH: check every cell at 100 %: exactly one complete object, nothing cut off, nothing doubled, tools with a correct shape, background really transparent. Deliver the file in the folder assets/roh/.
```
