# Prompts für Aldamar und die Rucksäcke (Stand 16.12.2026)

Aldamar ist spielbar. Gegner, Kampfhintergrund, Reisekarte und Rucksäcke sind fertig und eingebaut. Es fehlt nur noch Paket 3 (fünf Gegenstände); bis dahin stehen dort Platzhalter. Jedes Paket ist ein eigener Auftrag und lässt sich einzeln einbauen.

| Paket | Wofür | Bilder |
|---|---|---|
| **1. Gegner** (fertig, eingebaut) | Rammbock-Ork, Belagerer (starker Ork) und Ork-Kriegsherr mit acht Kampfposen, dazu besiegt | 3 |
| **2. Orte** (fertig, eingebaut; Fluss, Wege und Brücken der Karte nachgemalt) | Kampfhintergrund und Reisekarte. **Dazu `assets/roh/vorlagen/vorlage-wege-aldamar.png` anhängen!** | 2 |
| **3. Gegenstände** | Flügelhelm, Lanze, Banner, Mauerstein, Rittertasche | 1 |
| **4. Rucksäcke** (fertig, eingebaut) | Festtuch, Nachtleder, Kristallglanz, Drachenleder | 4 |

## Paket 1: Gegner

```text
Create 3 separate PNG pose sheets for the battles of a fantasy RPG for children aged 10 to 12. The game swaps the poses quickly, so each figure must look like the SAME individual in all poses and on all three sheets: same face, colours, clothes, weapon, proportions and size.

STYLE: exactly as in the repository SimFischer/Runenrucksack. Please open these files first and copy their look: assets/roh/ui/kampf-orks.png, assets/roh/ui/kampf-orks-2.png, assets/roh/ui/kampf-anfuehrer.png. Hand-painted storybook gouache, fine dark ink outlines, rich warm colours, crisp details, light from the upper left. Adult orc proportions as in kampf-orks.png, not chibi.

THE THREE FIGURES (one per row):
Row 1, RAM ORC: a very broad green-skinned orc with huge arms. Leather cap with iron rivets, padded brown tunic, rope around his waist. Weapon: a short, thick wooden battering ram with an iron ram's head at the front, held under his arm with both hands. The iron ram's head always points to the RIGHT.
Row 2, SIEGE CAPTAIN: a tall grey-green orc. Dark iron scale armour, a tattered rust-red cloak, a coiled rope with a grappling hook on his belt. Weapon: one heavy war hammer with a long handle, held in both hands.
Row 3, ORC WARLORD: the biggest and most impressive of the three. Dark green skin, grey braided beard, one broken tusk. Heavy black iron plate armour with bronze edges, a crown-like iron helmet with two short horns, a long dark red cape with a fur collar. Weapon: one broad, jagged greatsword in his right hand. Dangerous, but suitable for children: no blood, no skulls.

SHEETS 1 AND 2: 2560 x 1920 pixels, 4 columns x 3 rows, each cell exactly 640 x 640 pixels, fully TRANSPARENT background, no lines between the cells. One figure per row, one pose per column, full body, ALWAYS FACING RIGHT. Within a row the same scale in every cell of both sheets, everything stands on the same ground line, 40 pixels above the bottom edge. At least 25 pixels of empty space on every side, also around weapons, horns and cape. No cast shadow, no text, no speed lines.

SHEET 1: kampf-aldamar.png, columns:
1. STANDS: fighting stance, alert.
2. SWINGS BACK: weapon far back, body tense, just before the strike.
3. STRIKES: the strike at its strongest moment, body leaning to the right.
4. IS HIT: thrown back to the left, surprised, eyes wide, not injured.

SHEET 2: kampf-aldamar-2.png, columns:
1. PROTECTS ITSELF: ducked behind weapon and arms.
2. USES POWER: one hand stretched out to the right with spread fingers, the weapon in the other hand (the warlord gives his troops the order to attack).
3. CHEERS: triumphant, one fist up.
4. CONFUSED: scratches his head, puzzled.

SHEET 3: besiegt-aldamar.png, 1920 x 640 pixels, 3 columns x 1 row, each cell 640 x 640, transparent. The three figures defeated, funny, not injured: ram orc sitting dizzy on his own ram, siege captain tangled in his own rope, warlord sitting on the ground with his helmet slipped over his eyes.

NOT ALLOWED: no letters, numbers or runes, no emblems, no ornaments that resemble real-world or political symbols (no hooked crosses, no lightning-shaped letters), no figures from existing films.

BEFORE YOU FINISH: look at every cell at 100 %. Is every figure complete and not cut off? Exactly one head, two arms, two legs, five fingers per hand? Is the weapon really held in the hand, complete from end to end, only once and not bent? Does every figure face right? Is it clearly the same individual in all eight poses, with the same clothes and weapon? Is the background really transparent? Repaint every faulty cell. Deliver the three PNG files in one zip, in the folder assets/roh/ui/, with exactly these names.
```

## Paket 2: Kampfhintergrund und Reisekarte

Vorher `vorlage-wege-aldamar.png` anhängen.

```text
Create 2 separate PNG images for a fantasy RPG for children aged 10 to 12. Style exactly as in the repository SimFischer/Runenrucksack, please open first: assets/roh/hintergrund-hrossmark.png, assets/roh/ui/reisekarte-wege.png. Hand-painted storybook gouache, fine dark ink outlines. Mood: a white city in cool morning light, with warm light on the stones. Both images 1920 x 1080 pixels, not transparent, painted from edge to edge.

IMAGE 1: hintergrund-aldamar.png. In front of the besieged white city, seen at eye level. In the back, on a hill, a proud city of white stone with several rising rings of walls, slender towers with blue-grey roofs and plain silver banners. In the front city wall there are some visible gaps with scaffolding and piles of white stone blocks. On the far left and far right, small, a few dark orc tents and wooden siege ladders. The lower third is an EMPTY, calm meadow with a light path, because the fighting figures stand there. The middle of the picture stays calm, because game windows lie on top of it. No persons, no creatures. Design the city yourself: do not copy a city from any film or game.

IMAGE 2: reisekarte-aldamar.png. A map of the land around the city, seen slightly from above. Use the attached picture as an EXACT template: every path, every fork and every crossing stays at precisely the same position, no path added, no path missing. The light circles in the template only mark places that must stay free: do not paint the circles. The blue band is a river in exactly this position; each of the five paths that cross it gets a small stone bridge. Replace the things around the paths with one connected, beautifully painted landscape: at the far left the mountain with the dwarven gate the traveller comes from, then meadows, small woods, a mill and an abandoned farm, orc tents and a wooden siege tower in the middle and at the bottom, and at the far right, above the last circle, the large white city. Leave a calm area of about 400 x 90 pixels at the top centre for the name of the place. No persons, no text, no letters, no compass.

BEFORE YOU FINISH: look at both images at 100 %. Lay image 2 over the template: do all paths lie exactly on the paths of the template? Exactly five bridges? Are the towers straight, complete and not melted together? Do the walls continue without nonsense? Nothing doubled? Repaint every fault. Deliver both PNG files in one zip with exactly these names: hintergrund-aldamar.png in assets/roh/, reisekarte-aldamar.png in assets/roh/ui/.
```

## Paket 3: Gegenstände aus Aldamar

```text
Create 1 PNG image with item icons for a fantasy RPG for children: items-aldamar.png, 2560 x 1024 pixels, 5 columns x 1 row, each cell 512 wide x 1024 high, fully TRANSPARENT background. Style exactly as in the repository SimFischer/Runenrucksack, please open first: assets/roh/items-duramar.webp, assets/roh/items-hochkant.png and assets/roh/items-quadratisch.png. Hand-painted storybook gouache, fine dark ink outlines, rich colours, light from the upper left. Every icon has a clear silhouette that can still be recognised at 60 pixels, with at least 25 pixels of empty space on every side.

Cell 1: ONE polished silver knight's helmet with one small silver wing on each side. About 460 x 460 pixels, in the middle of the cell.
Cell 2: ONE knight's tournament lance, upright, complete from the steel tip to the end of the handle, blue and silver stripes, round hand guard. Straight! Fills the full height of the cell.
Cell 3: ONE banner on an upright wooden pole with a golden tip, deep blue cloth with a silver tower, gently waving. Fills the full height of the cell.
Cell 4: ONE block of white building stone, slightly chipped, with a bit of mortar. About 460 x 400 pixels, in the middle of the cell.
Cell 5: ONE brown leather belt bag with silver buckles and a small plain shield as a clasp. About 460 x 460 pixels, in the middle of the cell.

No ground, no cast shadow, no frame, no text, no letters, no runes. BEFORE YOU FINISH: check every cell at 100 %: exactly one complete object, nothing cut off, nothing doubled, lance and pole straight and in one piece, exactly two wings on the helmet, background really transparent. Deliver the file in the folder assets/roh/.
```

## Paket 4: Rucksäcke zum Finden

```text
Create 4 separate PNG images for a fantasy RPG for children: the inside of an open backpack, seen straight from above. The game lays a grid with items on it. Please open first in the repository SimFischer/Runenrucksack and copy format, viewing angle and frame width exactly: assets/ui/rucksack-zwergenstahl.webp, assets/ui/rucksack-elbenseide.webp, assets/ui/rucksack-reiterleder.webp, assets/ui/rucksack-silberbanner.webp. Hand-painted storybook gouache, fine dark ink outlines, light from the upper left.

ALL FOUR: 1448 x 1086 pixels, painted from edge to edge. A decorated frame runs around the outside, at most 140 pixels wide on every side. Its decoration is SYMMETRICAL left and right, and the four corners match, because the game stretches the middle of the edges. The large area inside is EMPTY, calm and even, without patterns, seams or objects, not too bright and not too dark, so that the items stay easy to see.

IMAGE 1: rucksack-festtuch.png. Harvest festival: warm orange cloth inside, the frame of braided straw with small pumpkins and autumn leaves in the corners.
IMAGE 2: rucksack-nachtleder.png. Night riders: dark blue-black leather inside, the frame of braided black leather with small silver moons in the corners and fine stars between them.
IMAGE 3: rucksack-kristallglanz.png. Crystal mine: dark slate-blue stone inside, the frame of grey rock from which glowing light-blue crystals grow, the largest in the corners.
IMAGE 4: rucksack-drachenleder.png. Dragon leather: deep red leather inside, the frame of overlapping red-brown dragon scales with golden edges and a golden claw in every corner.

NOT ALLOWED: no text, no letters, no runes, no figures, no real-world or political symbols.

BEFORE YOU FINISH: look at every image at 100 %. Is the inside really empty and even? Is the frame closed all round, equally wide and nowhere melted or cut off? Do the four corners match? Repaint every fault. Deliver the four PNG files in one zip, in the folder assets/roh/ui/, with exactly these names.
```
