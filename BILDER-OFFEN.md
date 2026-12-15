# Offene Bilder

Bilder, die noch fehlen oder ersetzt werden könnten. Bis dahin gibt es einen sauberen Ersatz aus CSS oder vorhandenen Bildern.

Es fehlen:

| Bild | Wofür | Ersatz bis dahin | Ablage |
| --- | --- | --- | --- |
| Minispiel: Wasser für Hrossmark (freiwillig) | Bodenmuster Fluss – geliefert wurde versehentlich eine Blumenwiese | per Code gemaltes Wasser | `assets/roh/ui/bau-hrossmark-muster-wasser.png` |

### Laufbögen der Helden (erledigt, als Vorlage für weitere Figuren)

Format wie in „Rettet das Krippenspiel“ (`player-sheet`): Draufsicht, 3 × 4 Felder. Jeweils das passende Heldenbild aus
`assets/figur-<id>.webp` als Vorlage mitgeben. Pro Held ein eigener Prompt, nichts mischen. Ungenaue Bögen sind kein Problem –
ich schneide die Felder aus und richte die Füße auf eine Linie.

**`assets/roh/laufen-borga.png`** – 768 × 1024, transparent, 3 Spalten × 4 Reihen (je 256 × 256)
> Top-down game character sprite sheet, seen from above at a slight 3/4 angle so the face is visible. Use the attached character as exact reference. Borga, a stout red-haired dwarf smith woman with thick braids, leather apron over chainmail, a big double-bladed axe on her back. Hand-painted storybook fantasy style, warm earthy palette, thick dark ink outline, small slightly chibi proportions (big head, short body). 4 rows = facing down, left, right, up. 3 columns = standing, left foot forward, right foot forward. Same size, centred, feet on the same line in every cell, no ground shadow, no background, no text, transparent background.

**`assets/roh/laufen-eadrun.png`** – 768 × 1024, transparent, 3 Spalten × 4 Reihen (je 256 × 256)
> Top-down game character sprite sheet, seen from above at a slight 3/4 angle so the face is visible. Use the attached character as exact reference. Eadrun, a young blonde rider with long braids, a winged helmet, green cloak, a round shield with a white horse and a spear. Hand-painted storybook fantasy style, warm earthy palette, thick dark ink outline, small slightly chibi proportions (big head, short body). 4 rows = facing down, left, right, up. 3 columns = standing, left foot forward, right foot forward. Same size, centred, feet on the same line in every cell, no ground shadow, no background, no text, transparent background.

**`assets/roh/laufen-faelith.png`** – 768 × 1024, transparent, 3 Spalten × 4 Reihen (je 256 × 256)
> Top-down game character sprite sheet, seen from above at a slight 3/4 angle so the face is visible. Use the attached character as exact reference. Faelith, an elf archer with long dark curly hair and pointed ears, a green leaf-patterned cloak, a quiver of arrows and a longbow. Hand-painted storybook fantasy style, warm earthy palette, thick dark ink outline, small slightly chibi proportions (big head, short body). 4 rows = facing down, left, right, up. 3 columns = standing, left foot forward, right foot forward. Same size, centred, feet on the same line in every cell, no ground shadow, no background, no text, transparent background.

**`assets/roh/laufen-theron.png`** – 768 × 1024, transparent, 3 Spalten × 4 Reihen (je 256 × 256)
> Top-down game character sprite sheet, seen from above at a slight 3/4 angle so the face is visible. Use the attached character as exact reference. Theron, a captain in dark steel armour with a winged helmet, a black cloak, a sword and a tall shield with a white tower and star. Hand-painted storybook fantasy style, warm earthy palette, thick dark ink outline, small slightly chibi proportions (big head, short body). 4 rows = facing down, left, right, up. 3 columns = standing, left foot forward, right foot forward. Same size, centred, feet on the same line in every cell, no ground shadow, no background, no text, transparent background.

**`assets/roh/laufen-ysolde.png`** – 768 × 1024, transparent, 3 Spalten × 4 Reihen (je 256 × 256)
> Top-down game character sprite sheet, seen from above at a slight 3/4 angle so the face is visible. Use the attached character as exact reference. Ysolde, a knight in shining silver armour with a blue tabard, a blue banner on a spear and a shield with a white heron. Hand-painted storybook fantasy style, warm earthy palette, thick dark ink outline, small slightly chibi proportions (big head, short body). 4 rows = facing down, left, right, up. 3 columns = standing, left foot forward, right foot forward. Same size, centred, feet on the same line in every cell, no ground shadow, no background, no text, transparent background.

### Minispiel: Begleiter laufen mit (erledigt, Vorlage für weitere Tiere)

Das gewählte Begleiter-Tier läuft oder fliegt im Minispiel hinter der Figur her (nur Schmuck, kein Vorteil). Gleiches Format wie
die Laufbögen der Helden. Als Vorlage `assets/roh/begleiter.webp` mitgeben. Ablage: `assets/roh/ui/`. Größe, Abstand und Flughöhe je Tier: `js/mitlaufen.js`.

```text
Create SIX separate images, one per animal. The attached picture (begleiter.webp) shows all six animals: use it as the exact reference for colours, fur or feathers, clothing and accessories. Do not mix the animals.

Same rules for every image:
- PNG, 768 x 1024 px, transparent background
- Sprite sheet with 3 columns x 4 rows, every cell exactly 256 x 256 px
- Top-down game view, seen from above at a slight 3/4 angle so the face is visible
- Row 1 = facing down (towards the viewer), row 2 = facing left, row 3 = facing right, row 4 = facing up (seen from behind)
- Exactly one animal per cell, centred, complete, with at least 16 px empty space to every cell edge
- Same size of the animal in all 12 cells, standing on the same line in every cell
- Hand-painted storybook fantasy style, warm earthy palette, thick dark ink outline, cute, big head, short body, readable when very small
- No ground, no shadow, no text, no letters, no grid lines, no frames, no ornaments with crosses or hooked shapes

Columns for walking animals: 1 = standing, 2 = step with one side forward, 3 = step with the other side forward.
Columns for flying animals: 1 = wings level, gliding, 2 = wings raised high, 3 = wings pushed down. Flying animals never touch the ground and have their feet tucked in. Wings must stay inside the cell.

1. laufen-tier-eule.png - FLYING. Round brown and white owl with small golden glasses, leather satchel and a rolled scroll with a green seal.
2. laufen-tier-igel.png - WALKING. Small round hedgehog with an acorn cap as a helmet, oak leaf and leather strap.
3. laufen-tier-pony.png - WALKING. Small chestnut pony with a long cream mane braided with white flowers, green saddle cloth, white hooves.
4. laufen-tier-fuchs.png - WALKING. Orange fox with a green scarf, a little golden bell and a big bushy tail with a white tip.
5. laufen-tier-rabe.png - FLYING. Blue-black raven with a small leather bag and a golden medallion, a golden coin in its beak.
6. laufen-tier-falke.png - FLYING. Brown and cream falcon with a leather cap with a green feather and a leather harness.
```

### Minispiel: Baukasten für Kleinwurzel (erledigt)

Wie bei Hrossmark. Wasser und Korn kommen von dort, die Blumenwiese (`bau-kleinwurzel-muster-wiese-hoch.png`) ist schon da.
Solange ein Bild fehlt, bleibt die gemalte Karte. Ablage: `assets/roh/ui/`, dann `node tools/baukasten.mjs`. Alles in einem Prompt:

```text
Create 5 separate PNG images for a top-down fantasy RPG map: a cosy hobbit-like village in green rolling hills. Make them one after another and keep exactly the same style in all of them.

STYLE REFERENCE (attached or in the repository SimFischer/Runenrucksack, use for style only): assets/roh/ui/bau-hrossmark-haeuser.png (quality, angle and level of detail), assets/roh/ui/runen-kleinwurzel.png (objects of this village), assets/roh/ui/welt-kleinwurzel.png (colours and mood), assets/roh/ui/bau-kleinwurzel-muster-wiese-hoch.png (the finished flower meadow, the new ground must match its green).

RULES FOR THE THREE SPRITE SHEETS (images 1 to 3): Hand-painted storybook look, fine dark ink outlines, textured gouache, warm cheerful palette. Every object is seen from above at the same slight 3/4 angle (we see the front and the top), light comes from the upper left. Crisp and highly detailed. Fully TRANSPARENT background: no ground, no grass patch around the object, no cast shadow, no glow, no frame, no grid lines, no text, no people. All cells are equally large. Exactly one object per cell, horizontally centred, standing on the same baseline near the bottom of its cell, completely inside its cell with at least 25 pixels of empty space on every side.

IMAGE 1: bau-kleinwurzel-haeuser.png, 1536 x 1536 pixels, 2 columns x 3 rows, each cell 768 x 512.
Row 1 left: a hobbit hole: a low, wide, rounded grassy hill with a round BLUE door in a stone arch, two round yellow-lit windows, a small brick chimney, flower pots beside the door.
Row 1 right: a second hobbit hole with a round YELLOW door, a wooden frame, climbing roses and sunflowers.
Row 2 left: a third hobbit hole with a round GREEN door, a crooked chimney, ivy and a small round dormer window.
Row 2 right: the big house of the mayor: a much wider and higher grassy hill with a large round RED door, stone steps, four round windows, two chimneys and flower boxes.
Row 3 left: a small watermill with stone base, timber walls, mossy shingle roof and ONE big wooden water wheel on its left side.
Row 3 right: a rectangular vegetable garden seen from above, about 1.6 times as wide as high, with a low wooden fence on all four sides, dark soil, neat rows of cabbages, carrots and lettuce.

IMAGE 2: bau-kleinwurzel-natur.png, 1536 x 1536 pixels, 4 columns x 4 rows, each cell 384 x 384.
Row 1: an apple tree with red apples; a round leafy green tree; a second leafy tree, taller and lighter green; a round green bush with small pink blossoms.
Row 2: a mossy grey boulder; a group of two smaller rocks; a round golden hay bale; a tall cone-shaped haystack.
Row 3: ONE single compact, neatly trimmed round hedge bush (about as wide as high, dense dark green, many of them will be placed side by side to form a hedge); ONE small wooden mailbox on a post; ONE straw beehive on a little wooden stand with two tiny bees; ONE friendly scarecrow with a straw hat and a patched shirt.
Row 4, small low plants: a loose patch of yellow and orange garden flowers; a loose patch of white daisies and blue bellflowers; a tuft of fresh green grass; a clump of reeds with brown cattails.

IMAGE 3: bau-kleinwurzel-leben.png, 1536 x 1024 pixels, 3 columns x 2 rows, each cell 512 x 512.
Row 1: a huge, very old party tree with a thick gnarled trunk, a broad round crown and small colourful paper lanterns in the branches, filling most of its cell; a wooden footbridge seen from above, running horizontally from the left to the right side of its cell, planks crosswise, low railing with flower garlands along the upper and the lower side, about 1.8 times as wide as high; ONE mallard duck swimming, seen from the side facing right, with no water around it.
Row 2: ONE brown hen standing, seen from the side facing right; ONE fluffy white sheep standing, seen from the side facing right; ONE small wooden garden bench, seen from the front.
Every animal has exactly one head at the right end and one tail at the left end; the hen and the sheep have the correct number of legs (hen 2, sheep 4).

RULES FOR THE TWO GROUND TEXTURES (images 4 and 5): 1024 x 1024 pixels, NOT transparent, filling the whole image from edge to edge, seen straight from above. Seamless and tileable: the left edge continues exactly at the right edge, the top edge at the bottom edge. Same hand-painted gouache style with crisp fine brush strokes. Completely even lighting: no large light or dark areas, no single eye-catching object, no border, no shadow, no text.

IMAGE 4: bau-kleinwurzel-muster-wiese.png: short, soft, fresh green meadow grass with fine blades and only very few tiny white flowers. Same basic green as the finished flower meadow.

IMAGE 5: bau-kleinwurzel-muster-weg.png: a light, sandy village path of trodden earth with fine gravel and a few small flat stones. ONLY earth, no grass.

BEFORE YOU FINISH: look at every image at 100 % and check it. Does each file really show what its name says? Is every object complete, not cut off, not doubled, not melted? Is the background of images 1 to 3 really transparent? Count doors, wheels, heads and legs. Repaint every faulty cell. Deliver all five PNG files in one zip with exactly these file names, in the folder assets/roh/ui/.
```

### Minispiel: Baukasten für Hrossmark (erledigt, Vorlage für die anderen Orte)

Das Spiel setzt die Karte aus einzelnen Teilen selbst zusammen (`js/baukasten.js`). Dadurch ist alles scharf, und ein misslungenes
Pferd tauscht man einmal aus. Solange auch nur ein Bild fehlt, bleibt die gemalte Karte im Spiel.
Als Stilvorlage bei **jedem** Bild mitgeben: `assets/roh/ui/runen-hrossmark.png` (die fertigen Stationen) und `assets/roh/ui/welt-hrossmark.png`.
Am besten alles in **einer** Unterhaltung erzeugen, damit der Stil gleich bleibt.

**Dieser Absatz steht am Anfang jedes Bogens:**

> Game asset sprite sheet for a top-down fantasy RPG map. Use the attached images ONLY as style reference (same hand-painted storybook look, fine dark ink outlines, textured gouache, warm earthy palette). Every object is seen from above at the same slight 3/4 angle (we see the front and the top), light comes from the upper left. Crisp and highly detailed. Fully TRANSPARENT background: no ground, no grass patch, no cast shadow, no glow, no frame, no grid lines, no text, no people. All cells are equally large. Exactly one object per cell, horizontally centred, standing on the same baseline near the bottom of its cell, and completely inside its cell with at least 25 pixels of empty space on every side. Objects never touch or overlap the neighbouring cell.
>
> Before you finish, zoom in to 100 % on every cell and check it: the object is complete and not cut off, nothing is doubled, melted or half finished. Repaint every faulty cell.

**1. `bau-hrossmark-haeuser.png`** – 1536 × 1536, transparent, **2 Spalten × 3 Reihen**

> Sheet of 1536 × 1536 pixels, 2 columns × 3 rows, each cell 768 × 512. Setting: a proud horse-riding people on wide windy grassland, wooden halls with golden thatched roofs. Row 1 left: the great golden hall of the king – very wide, steep golden thatched roof, carved crossed horse heads on the gable, stone steps to a dark open door, two identical green banners, each with the same simple emblem: a white galloping horse in clean silhouette, one head, flowing mane, four legs, long tail, no horns. Row 1 right: a wooden longhouse with straw roof, door on the long front side, small windows. Row 2 left: a second, different longhouse with a darker mossy straw roof, a small porch, shields hanging on the wall. Row 2 right: an open horse stable with a straw roof, two stalls with hay inside, saddles on a rail, NO horses. Row 3 left: a narrow, deep wooden house seen from its gable end, the roof running away from the viewer, door in the gable, taller than wide. Row 3 right: an empty rectangular horse paddock seen from above: only the wooden fence as a closed rectangle filling most of the cell, about 1.75 times as wide as high, sturdy posts and two rails on all four sides; the inside is completely TRANSPARENT and empty.

**2. `bau-hrossmark-natur.png`** – 1536 × 1536, transparent, **4 Spalten × 4 Reihen**

> Sheet of 1536 × 1536 pixels, 4 columns × 4 rows, each cell 384 × 384. Row 1: a birch tree with white trunk and light green crown; a second birch with a different, slimmer shape and slightly golden leaves; a broad old oak tree; a round green bush. Row 2: a grey boulder with moss; a group of two smaller rocks; a round golden hay bale; a tall cone-shaped haystack. Row 3: a grass-covered burial mound with a small stone entrance and tiny white flowers on top; a round stone well with a little wooden roof and bucket; ONE single upright palisade log (slim, sharpened top, rope binding, about three times as high as wide); ONE single thick gate post with a carved horse head on top and a small green ribbon (about three times as high as wide). Row 4, small low plants: a loose patch of yellow meadow flowers; a loose patch of white and violet meadow flowers; a tuft of long windblown grass; a clump of reeds with brown cattails.

**3. `bau-hrossmark-tiere.png`** – 1536 × 1024, transparent, **3 Spalten × 2 Reihen**

> Sheet of 1536 × 1024 pixels, 3 columns × 2 rows, each cell 512 × 512. All animals are seen from the side with a slight view from above, facing RIGHT. Row 1: a chestnut brown horse standing with its head raised; a white horse grazing with its head down on the right side; a black horse walking calmly. Row 2: a light brown foal with long legs; a wooden water trough filled with water; a wooden bridge seen from above, running horizontally from the left edge to the right edge of its cell, planks crosswise, a low railing along the upper and the lower side, about 1.8 times as wide as high. IMPORTANT for every horse: exactly ONE head, at the right end; exactly ONE long hair tail, at the left end (never a second head there); exactly four legs; anatomically correct. Count heads, tails and legs of each animal before you finish.

**4.–8. Bodenmuster** – fünf einzelne Bilder, je 1024 × 1024, **nicht** transparent. Gemeinsamer Anfang:

> Seamless tileable ground texture for a top-down RPG map, 1024 × 1024 pixels, seen straight from above, filling the whole image from edge to edge. The left edge continues exactly at the right edge, the top edge at the bottom edge. Hand-painted storybook gouache style like the attached map, with crisp fine brush strokes. Completely even lighting and even distribution: no large light or dark areas, no eye-catching single object, no border, no path, no shadow, no text.

- **`bau-hrossmark-muster-wiese.png`**
> Short green-golden steppe grass with fine single blades and very few tiny flowers.
- **`bau-hrossmark-muster-wiese-hoch.png`**
> Taller, denser windblown grass, slightly more yellow and straw coloured, all blades bent gently in the same direction.
- **`bau-hrossmark-muster-weg.png`**
> Trodden light brown dirt road with fine gravel, small pebbles and faint hoof marks.
- **`bau-hrossmark-muster-wasser.png`**
> Clear blue river water with small gentle ripples and fine light lines, no foam, no shore.
- **`bau-hrossmark-muster-korn.png`**
> Dense ripe golden wheat seen from above, ears of grain close together, no bare soil.

Ablage: alle acht Dateien nach `assets/roh/ui/`, dann `node tools/baukasten.mjs`. Das Werkzeug stellt frei, gleicht die Muster an den Rändern
an und meldet fehlende oder angeschnittene Teile. Kleinwurzel und die Zwergenmine folgen, wenn Hrossmark gefällt.

### Minispiel: Karten nach Vorlage (erledigt – Grundlage der jetzigen Karten)

Die Zwergenmine ist fertig und im Spiel. Kleinwurzel und Hrossmark sahen in der zweiten Runde gleich aus (Straßenraster wie ein
Spielteppich). Jetzt sind beide **Landschaften**: Die Wiese ist überall begehbar, Hindernisse sind nur Häuser, Hecken, Zäune,
Bäume, Felsen und Wasser. Die geschwungenen Wege sind nur Schmuck – man kann um jedes Haus herumlaufen. Den Grundriss gibt das
Spiel vor: Die **Skizze** (`assets/roh/vorlage-welt-<ort>.png`) wird der Bild-App **als Vorlage mitgegeben**, sie malt genau
diesen Grundriss aus. Nur dann passen Bild und Spiel zusammen. Neu erzeugen: `node tools/kartenvorlage.mjs`.

Wichtig: **so groß wie möglich** (am besten 4096 × 2731), Seitenverhältnis 3:2 wie die Skizze.

Gemeinsamer Anfang für beide Karten:

> Repaint the attached layout sketch as a beautiful hand-painted top-down game map. Keep the layout EXACTLY: every building, hedge, fence, paddock, field, tree, rock, river, bridge and path must stay at the same position, with the same size and shape as in the sketch. The whole green ground is open walkable meadow – keep it open (grass, flowers, small stones), do not add new buildings, walls, fences, trees or other obstacles anywhere. The sandy lines are winding dirt paths. Seen from directly above with a slight 3/4 tilt, so that buildings and trees show a little of their front side (like a classic top-down RPG). Hand-painted storybook fantasy illustration, fine dark ink outlines, textured gouache look, rich small details on the ground (flowers, clover, little stones, puddles, tufts of grass). No characters, no people, no animals outside of fences, no text, no letters. Landscape 3:2, the highest resolution possible (4096 × 2731 if possible), the same level of detail in every part of the image.

**`assets/roh/welt-kleinwurzel.png`** – Vorlage: `assets/roh/vorlage-welt-kleinwurzel.png`
> A cozy, playful hobbit countryside like the Shire, NOT a town grid: soft rolling green hills full of wildflowers. The large lighter oval in the upper left is "the Hill": a big grassy hill with hobbit holes dug into its slopes on winding terraces; the large one at the very top is the grandest hobbit hole with a big round green door and a bench in front. Every rounded green shape with a door is a round hobbit hole built into a small grassy mound, with a round green, yellow or red door, round windows, a smoking chimney, a mailbox and flower pots. Brown dotted patches are vegetable gardens with pumpkins and cabbages behind low wooden fences; long dark green rows are thick hedges; dark green circles are big old oaks and apple trees (the very big one at the left is the ancient party tree with lanterns in its branches). The creek winds from top to bottom with three small arched wooden bridges exactly where the sketch shows them; next to it the brown building is an old wooden watermill. The blue pond has reeds and water lilies. Golden rectangles are small wheat and barley fields, golden circles are hay bales. Sunny warm late-summer morning light, everything small, round, soft and friendly.

**`assets/roh/welt-hrossmark.png`** – Vorlage: `assets/roh/vorlage-welt-hrossmark.png`
> The proud hill town of a horse-riding people, inspired by early medieval Northern Europe, NOT a town grid: in the middle a broad green hill, ringed by a tall wooden palisade of sharpened logs with four wooden gate towers exactly at the gaps in the sketch. On top of the hill stands the great golden hall of the king: a long hall with a golden thatched roof, carved horse heads crossing on the gables, green and white banners and wide stone steps; next to it a stone well. Inside the palisade, wooden long houses with golden thatched roofs and carved gables, and wooden stables, stand loosely on the grassy slopes along a winding road that zigzags up from the south gate to the hall. Outside the wall: wide golden-green grassland. Fenced rectangles are horse paddocks with horses grazing inside the fences (horses stay inside). Along the road south of the gate, the green mounds are ancient burial mounds covered with small white flowers. Golden rectangles are wheat fields, golden circles are hay stacks, dark green circles are lone birch trees, grey shapes are boulders. In the west a river flows from top to bottom with two sturdy wooden bridges and a shallow stony ford exactly where the sketch shows the gaps. Bright windy afternoon light, long grass moving in the wind, wide open sky feeling.

### Minispiel: Steine, Stationen und Schätze passend zur Welt (erledigt)

Jede Welt bekommt ihren eigenen Bogen, damit alles in die Welt passt: Hobbit-Sachen in Kleinwurzel, geschnitztes Holz der
Reiter in Hrossmark, Stein, Eisen und Edelsteine in der Zwergenmine. Bis ein Bogen da ist, nimmt das Spiel den allgemeinen
Bogen (`runen-stationen.png`) und zeichnet den Schatz selbst.

Alle drei Bögen: **1536 × 1536, transparent, 3 × 3 Felder je 512 × 512**, immer in dieser Reihenfolge (Zeile für Zeile):
1. Station für Nomen · 2. Station für Verben · 3. Station für Adjektive · 4. Station für Artikel · 5. Station für Pronomen ·
6. Runenstein · 7. derselbe Stein, heller leuchtend · 8. Schatz zu · 9. Schatz offen

Gemeinsamer Anfang:

> Game object sprite sheet, 1536 × 1536, transparent background, exactly 3 columns × 3 rows of equal 512 × 512 cells. Seen from above at a slight 3/4 angle like objects on a top-down RPG map. Hand-painted storybook fantasy style, thick dark ink outline. Each object centred in its cell, all objects standing on the same ground line near the bottom of their cell, about the same size, wide transparent gaps, no ground shadow, no background, no text, no letters, no runes that look like letters. Order, row by row:

**`assets/roh/ui/runen-kleinwurzel.png`** – Hobbitdorf
> Style: a cozy hobbit village – round shapes, warm wood, green paint, flowers, brass. 1. an open wooden pantry chest and a wicker picnic basket full of jars, bread and cheese. 2. a small garden workbench with a saw, a hammer, a rake and a watering can. 3. a little flower-and-paint stall with pots of paint, flower baskets and colourful ribbons. 4. a mossy round garden stone with a small round brass seal on top. 5. a crooked wooden signpost with three round empty boards and flowers at its foot. 6. a smooth round river pebble with a bit of moss, lying flat, soft blue glowing rim, the top surface smooth and empty. 7. the same pebble glowing brighter with small sparkles. 8. a closed wooden pantry barrel with iron hoops and a round lid. 9. the same barrel open, filled to the top with red apples, bread loaves and a wheel of cheese.

**`assets/roh/ui/runen-hrossmark.png`** – Reiterstadt
> Style: a proud horse-riding people of early medieval Northern Europe – carved wood, horse heads, knotwork, green and gold. 1. an open carved wooden chest with horse-head carvings, full of bundles and pouches. 2. a farrier's anvil with horseshoes, tongs and a small glowing forge. 3. a weaver's stand with dyed cloth in green, gold and red, small paint pots and a brush. 4. a carved wooden post with a golden horse seal on top. 5. a tall wooden signpost with carved horse heads and three empty boards. 6. a flat weathered grey stone slab with a carved knotwork border, lying on the ground, soft blue glowing rim, the centre smooth and empty. 7. the same slab glowing brighter with small sparkles. 8. a long closed wooden weapon crate with iron corners and a rope. 9. the same crate open, with spears, a sword and a round wooden shield with a white horse inside.

**`assets/roh/ui/runen-zwergenmine.png`** – Zwergenmine
> Style: an ancient abandoned dwarf kingdom – carved stone, dark iron, gold, geometric patterns, glowing gems; dark but warm. 1. an open heavy stone-and-iron chest with geometric dwarven patterns, full of tools and ore. 2. a massive dwarven anvil next to a forge with glowing embers. 3. a gem-cutter's table with coloured crystals, small dye bowls and a brush. 4. a carved stone pedestal with a golden seal on top and geometric patterns. 5. an iron mine signpost with three empty metal plates and a small lantern. 6. a dark hexagonal stone tablet lying on the ground, its edge glowing soft blue with geometric lines, the centre smooth and empty. 7. the same tablet glowing brighter with small sparkles. 8. an ornate closed dwarven treasure chest with gold bands, a few gems glinting at the lid. 9. the same chest open, overflowing with glittering gems and gold coins.

### Minispiel: Laufbögen der Gegner (erledigt)

Gleiches Format wie die Helden: Draufsicht, 3 × 4 Felder (Blickrichtung unten, links, rechts, oben; Stand, linker Fuß, rechter Fuß).
Das passende Gegnerbild aus `assets/gegner/` als Vorlage mitgeben.

**`assets/roh/laufen-spaeher.png`** – 768 × 1024, transparent
> Top-down game character sprite sheet, seen from above at a slight 3/4 angle so the face is visible. Use the attached character as exact reference: a small green goblin-orc scout with a brown hood, big ears, a curved knife and a leather backpack. Hand-painted storybook fantasy style, thick dark ink outline, small slightly chibi proportions, a bit sneaky and funny, not scary. 4 rows = facing down, left, right, up. 3 columns = standing, left foot forward, right foot forward. Same size, centred, feet on the same line in every cell, no ground shadow, no background, no text, transparent background.

**`assets/roh/laufen-wolfsreiter.png`** – 768 × 1024, transparent
> Top-down game character sprite sheet, seen from above at a slight 3/4 angle. Use the attached character as exact reference: an orc riding a big grey wolf, spiked leather armour, a spear. Hand-painted storybook fantasy style, thick dark ink outline, slightly chibi proportions, fierce but not gory. 4 rows = facing down, left, right, up. 3 columns = standing, running pose 1, running pose 2 (the wolf's legs change). Same size, centred, paws on the same line in every cell, no ground shadow, no background, no text, transparent background.

**`assets/roh/laufen-hoehlenork.png`** – 768 × 1024, transparent
> Top-down game character sprite sheet, seen from above at a slight 3/4 angle. A stocky grey-green cave orc with a dented iron helmet and a burning torch held up in one hand. Hand-painted storybook fantasy style, thick dark ink outline, slightly chibi proportions, grumpy and a bit funny, not scary. 4 rows = facing down, left, right, up. 3 columns = standing, left foot forward, right foot forward. The torch is always in the hand that points in the walking direction. Same size, centred, feet on the same line in every cell, no ground shadow, no background, no text, transparent background.

### Minispiel: Runenstein und Stationen (erledigt)

**`assets/roh/runen-stationen.png`** – transparent, 4 Spalten × 2 Reihen, gleich große Felder
> Game object sprite sheet, seen from above at a slight 3/4 angle like objects on a top-down RPG map. Hand-painted storybook fantasy style, warm earthy palette, thick dark ink outline. 4 columns × 2 rows, each object centred in its cell, all objects standing on the same ground line, wide transparent gaps, no background, no text, no letters, no runes that look like letters. Row 1: 1. a flat grey rune stone lying on the ground with a soft blue glowing rim (no symbol on it, the top surface is empty and smooth). 2. the same stone glowing brighter with small sparkles (picked-up highlight). 3. a big wooden treasure chest with iron bands, lid open, warm light inside (station for nouns). 4. a dwarven blacksmith anvil next to a small glowing forge with tongs and a hammer (station for verbs). Row 2: 5. a colourful market stand with pots of paint, dyed cloth and a brush (station for adjectives). 6. a stone pedestal with a small golden article seal on top (station for articles). 7. a wooden signpost with three empty arrow boards (no writing). 8. a stone well with a wooden roof (start point and checkpoint).

### Händlerstand mit Platz für den Händler (erledigt)

Breitbild, weil der Laden sehr breit und flach ist (iPad etwa 2,8 : 1, PC über 3 : 1). Wichtig: **kein Händler im Bild** –
er kommt als eigene Figur dazu. Links und in der Mitte liegen später die Angebote auf dem Tresen, rechts steht der Händler.

> Hand-painted storybook fantasy illustration, warm earthy palette, fine dark ink outlines, textured gouache look, cozy medieval market town, same style as a children's fantasy adventure game. Wide panoramic view, 3:1 aspect ratio, of the inside of a merchant's market stall, seen from the customer's side. A long, sturdy wooden counter runs across the whole lower third of the image, its top surface flat, empty and clearly visible so that goods can be placed on it later. Two carved wooden posts frame the stall left and right, with hanging lanterns, dried herbs and a striped canvas awning at the top edge. On the right quarter of the image, behind the counter, there is a clear open space in front of a back wall with shelves, potion bottles, rolled carpets, a brass scale and a hanging lantern – the empty spot where the shopkeeper will stand. Through the open middle part of the stall you can see a sunny cobblestone market square with half-timbered houses. Keep the area directly above the counter in the left two thirds calm and uncluttered. No people, no shopkeeper, no characters, no text, no letters on signs.

### Händler in sieben Posen (erledigt)

Damit der Händler in allen Posen gleich aussieht, alle Posen **auf einem Bogen** erzeugen und das alte Händlerbild aus
`assets/roh/begegnungen.webp` (unten links) als Vorlage mitgeben. Jede Pose ist an der Hüfte waagerecht abgeschnitten –
dort verschwindet er hinter dem Tresen. Gleiche Größe, gleiche Höhe der Schnittkante, durchsichtige Lücken zwischen den Posen.

> Use the attached character as exact reference: the same friendly travelling merchant with a wide brown hat with a red feather, curly dark hair, mustache and small beard, patched red cloak, teal scarf, and a huge backpack full of rolled carpets, lanterns and pots. Hand-painted storybook fantasy illustration, warm earthy palette, fine dark ink outlines, textured gouache look. A character sheet with 7 poses of this merchant in a grid of 4 poses in the top row and 3 in the bottom row, every pose the same size and scale, facing slightly to the left, shown from the waist up, each pose cut off with a perfectly straight horizontal line at the waist (as if standing behind a counter), wide transparent gaps between the poses. Poses: 1. friendly idle smile, both hands resting in front of him. 2. exactly the same as pose 1 but with eyes closed (blink). 3. greeting: waving with one raised hand, big smile, mouth open. 4. happy: holding up a jingling coin pouch, delighted, eyebrows raised. 5. reaching over his shoulder into his backpack, rummaging, curious expression. 6. examining a small object through a brass magnifying glass, one eyebrow raised. 7. sympathetic shrug with open palms, apologetic smile. Same lighting and colors in every pose, no counter, no background, no text, transparent background.

Zuordnung später (Reihenfolge auf dem Bogen): `ruhig`, `blinzeln`, `gruss`, `freude` / `kramen`, `lupe`, `schulterzucken`.
Im Spiel: ruhig mit gelegentlichem Blinzeln; Morgen = Gruß, Kauf = Freude, Neu würfeln = Kramen, Verkauf = Lupe,
zu wenig Gold = Schulterzucken – jeweils mit kurzem Überblenden.

### Händler-Posen in doppelter Größe (freiwillig, nur für sehr große Bildschirme)

Die jetzigen Posen sind 430 Pixel groß – auf dem iPad und normalen PC-Bildschirmen reicht das. Wirkt der Händler auf einem
großen Bildschirm noch weich, denselben Prompt wie oben noch einmal nutzen, mit `assets/ui/haendler/ruhig.webp` als Vorlage und
diesem Zusatz am Ende:

> Very high resolution: the whole sheet at least 3600 × 1800 pixels, so that every single pose is at least 850 pixels wide. Crisp, sharp details, no blur.

Datei: `assets/roh/haendler-posen.png` (ersetzt den alten Bogen; ich passe das Raster dann an).

### Reisekarte (erledigt)

> Hand-painted storybook fantasy map in the style of an old illustrated parchment map from a classic fantasy novel, warm earthy palette, fine dark ink outlines, textured gouache look, aged paper with soft burnt edges. 16:9 landscape. A winding dotted footpath leads from the lower left to the upper right through these places: a cozy village of round hobbit-hole doors in green hills (lower left), a dark old forest, the stone entrance of a dwarven mine in a mountainside, wide grassy horse plains with a wooden hall and a river, rocky hills, and far away in the upper right a sinister dark tower under grey clouds. Small painted details: tiny trees, sheep, a bridge, a compass rose in one corner. Leave the path and the places clearly visible and uncluttered. No text, no letters, no labels, no names on the map.


## Prompts (Vorlage für neue Bilder)

So wurden die letzten Bilder erzeugt – als Vorlage für den Stil.

Jedes Bild einzeln erzeugen, als PNG mit transparentem (sonst reinweißem) Hintergrund. Der Stil passt zu den vorhandenen
Bildern: Begegnungsfiguren wie `assets/roh/begegnungen.webp`, Orks wie `assets/gegner/`, Symbole wie `assets/ui/symbole/`.

### Fundbüro-Hüterin (Begegnung)

> Hand-painted storybook fantasy illustration, warm earthy palette, fine dark ink outlines, textured gouache look, cozy medieval village style. Bust portrait from the waist up, three-quarter view, friendly older halfling woman who runs the lost-and-found office at a village market. Round cheeks, small round spectacles on her nose, grey hair in a loose bun with a pencil stuck in it, green knitted shawl over a mustard-yellow dress, leather apron with many small pockets. She holds up a slightly dented knight's helmet with a paper label tied to it with string, and a small wooden crate with a lost boot, a red scarf and a little round shield peeks over her shoulder. Cheerful, helpful, slightly flustered expression. Isolated character, no background scenery, no text, no letters on the label, transparent background, square 1:1 image.

### Strohpuppen-Ork (Übungsgegner im Tutorial)

> Hand-painted fantasy sticker illustration, warm earthy palette, thick dark ink outline around the whole figure, textured gouache look, same style as a cartoonish goblin-orc character for a children's game. A straw training dummy dressed up to look like an orc, full body, standing on a wooden post with a cross bar as arms. Burlap sack head with a funny painted green orc face and two carved wooden tusks, straw sticking out of the neck, sleeves and seams, an old dented cooking pot as a helmet, a patched wooden shield tied to one arm with rope, a red painted target circle on its chest. Friendly and harmless, slightly comical, not scary. Isolated figure, no ground, no background, no text, transparent background, square 1:1 image.

### Laterne aus und an (zwei Symbole)

> Game UI icon, hand-painted fantasy style, thick dark outline, warm brown and brass colors, soft shading, matching a set of cozy medieval UI icons like a wooden treasure chest and a gold coin. A small old iron-and-brass hanging lantern with a ring on top, front view, centered. Version 1: unlit, dark smoky glass, dull metal. Version 2: the same lantern lit, warm yellow-orange flame inside, bright glowing glass and a soft golden glow around it. No background, no text, transparent background, square 1:1 image, both lanterns exactly the same size and position.

Erledigt:

- Händlerstand mit Platz, Händler in sieben Posen (`assets/ui/haendler/`, feste Felder in `tools/zerschneide.mjs` → UI_RASTER), Reisekarte (`assets/ui/reisekarte.webp`, Wegpunkte in `js/reisekarte.js`).
- Fundbüro-Hüterin, Strohpuppen-Ork, Laterne aus/an (`assets/roh/fundbuero.png`, `strohpuppe.png`, `ui/laterne-*.png`; eingetragen in `tools/zerschneide.mjs`).

- Begleiter-Tiere (`assets/roh/begleiter.webp` → `assets/ui/begleiter/`) und Satzschmiede (`assets/roh/satzschmiede.webp` → `assets/ui/satzschmiede/`: Amboss – auch für den Schmied im Laden –, Wochenrune, Brief, Spruchrolle).

- Ork-Plünderer und Wolfsreiter-Häuptling besiegt (`assets/roh/anfuehrer-besiegt.webp` → `assets/ui/besiegt/`) – für die Sieg-Inszenierung.
- Die sechs Begegnungsfiguren (`assets/roh/begegnungen.webp` → `assets/ui/begegnung/`) – für die Auswahl am Morgen und das Begegnungsfenster.
- Alle zehn Oberflächen-Bilder aus „Neue Bilder.zip“ (`assets/ui/`).

Fehlt später wieder ein Bild, hier eintragen: Bild, wofür, Ersatz bis dahin.

### Wege auf der Reisekarte (4 Bilder, erledigt)

Geliefert und eingebaut (`assets/ui/wege`, `halte`, `stark`, `reisekarte-wege.webp`). Konzept und Prompt stehen in `WEGE.md`.

### Minispiel: Gesamtpaket – Fundstücke, Aufgaben in allen drei Orten, Baukasten Zwergenmine (9 Bilder)

Stand 15.12.2026: Alle neun Bilder sind da. Eingebaut sind Festschmaus, kaputte Brücke, Planke, Müller und die ganze
Zwergenmine. Eingebaut ist auch `bau-hrossmark-aufgaben.png`. Der Bogen `bau-zwergenmine-aufgaben.png` sowie Gartentor, Gärtnerin und
Bürgermeister liegen in `assets/roh/ui/` bereit und kommen mit den Aufgaben dazu. In den Goldfassungen der drei Edelsteine
ist das Flechtmuster übermalt, weil es an ein Hakenkreuz erinnerte. Bei neuen Bildern Ornamente immer vergrößert prüfen.

Plan der Aufgaben:
- Kleinwurzel (fertig): drei Planken für die Brücke, Lohn Festschmaus.
- Hrossmark (fertig): drei Schwertteile auf der Karte suchen, jedes mit einer Aufgabe; der Schmied setzt sie zusammen, Lohn Reiterschwert.
- Zwergenmine: drei Edelsteine suchen, jeder mit einer Aufgabe; sie öffnen das Zwergentor, Lohn Rüstung aus Zwergenstahl.

```text
Create 9 separate PNG images for a top-down fantasy RPG for children. Make them one after another and keep exactly the same style in all of them. If you cannot finish all of them in one go, deliver them in the given order.

STYLE REFERENCES (attached or in the repository SimFischer/Runenrucksack, folder assets/roh/ui/, use for style only): bau-kleinwurzel-leben.png and bau-kleinwurzel-haeuser.png (hobbit village), bau-hrossmark-haeuser.png (horse riders' town), runen-zwergenmine.png and welt-zwergenmine.png (dwarf mine).

RULES FOR THE SPRITE SHEETS (images 1 to 6): Hand-painted storybook look, fine dark ink outlines, textured gouache, rich colours. Crisp and highly detailed. Light comes from the upper left. Fully TRANSPARENT background: no ground, no grass, no water, no cast shadow, no glow around the object, no frame, no grid lines, no text, no letters. All cells of a sheet are equally large. Exactly one object per cell, horizontally centred, standing on the same baseline near the bottom of its cell, completely inside its cell with at least 25 pixels of empty space on every side. In images 2 to 6 every object is seen from above at the same slight 3/4 angle (we see the front and the top).
RULES FOR ALL CHARACTERS: full body, standing, facing the viewer, friendly, natural proportions for their people, exactly two arms, two legs and five fingers per hand.

IMAGE 1: fundstuecke.png, 1536 x 512 pixels, 3 columns x 1 row, each cell 512 x 512. Three precious item icons with a clear silhouette that can still be recognised at 60 pixels, each filling most of its cell.
Cell 1: a cosy village feast on ONE round wooden board: a golden pie, a loaf of bread, a wedge of cheese, a few mushrooms and red apples.
Cell 2: ONE noble early medieval rider's sword, upright with the point down: broad straight steel blade with a fuller, golden cross-guard shaped like two horse heads looking outwards, green leather grip, round golden pommel, fine knotwork engraving.
Cell 3: ONE dwarven breastplate with shoulder plates, seen from the front, heavy blue-grey steel with golden borders and angular geometric patterns, a red gem in the middle.

IMAGE 2: bau-kleinwurzel-aufgaben.png, 1536 x 1024 pixels, 3 columns x 2 rows, each cell 512 x 512.
Row 1: the SAME arched wooden footbridge with flower garlands as in bau-kleinwurzel-leben.png, same size, same angle, same position in the cell, but BROKEN: the planks in the middle third are missing, so there is a clear empty gap, the railings are broken at the gap, a few splintered ends; ONE single wooden plank lying horizontally, about 4 times as wide as high, smooth and light; ONE closed wooden garden gate between two posts, seen from the front, with a small flower arch and an iron lock.
Row 2: a hobbit miller, curly hair, flour on his apron, bare hairy feet, holding a wooden hammer; a hobbit gardener woman, straw hat, green dress with apron, basket of vegetables, bare feet; a round hobbit mayor, red waistcoat with golden buttons, small hat, rolled paper in one hand, bare feet. All three have the same height.

IMAGE 3: bau-hrossmark-aufgaben.png, 1536 x 1024 pixels, 3 columns x 2 rows, each cell 512 x 512.
Row 1, the three parts of the sword from image 1, each lying diagonally: ONLY the bare steel blade with fuller and knotwork engraving, with a short narrow tang at its upper end; ONLY the golden cross-guard shaped like two horse heads; ONLY the green leather grip with the round golden pommel.
Row 2: an open-air blacksmith's forge of the horse riders: anvil, glowing stone hearth, water trough and a small wooden roof with carved horse heads; a strong blacksmith with a blond braided beard, leather apron, hammer in one hand; a noble shield-maiden of the horse riders, long blond hair, green cloak, mail shirt, a round shield with a white horse in one hand. Both characters have the same height.

IMAGE 4: bau-zwergenmine-aufgaben.png, 1536 x 1024 pixels, 3 columns x 2 rows, each cell 512 x 512.
Row 1: a mighty CLOSED dwarven stone gate, seen from the front, golden angular patterns, with exactly three empty round sockets in a row above the middle; the SAME gate with the same size, angle and position, but OPEN: both stone wings opened inwards, the three sockets filled with a red, a blue and a green gem, behind it a small treasure chamber with the breastplate from image 1 on a stand; a sturdy dwarven smith, long red braided beard with golden rings, leather apron, big hammer.
Row 2: ONE round red gem in a golden setting; ONE round blue gem in the same golden setting; ONE round green gem in the same golden setting.

IMAGE 5: bau-zwergenmine-gebaeude.png, 1536 x 1536 pixels, 2 columns x 3 rows, each cell 768 x 512.
Row 1: a large solid block of dark rock, about 1.3 times as wide as high, flat rough top and a steep front wall, partly worked with dwarven stonework and a golden angular band; a second rock block of the same size, completely natural, with cracks, small ledges and a few small blue crystals.
Row 2: a heap of ruins made of a fallen broken stone column, carved blocks and rubble; a second heap of ruins made of a collapsed wooden mine support, beams, rocks and a broken cart wheel.
Row 3: a big dwarven smelting furnace of dark stone with golden fittings and glowing orange embers in its opening; a straight stone bridge seen from above, running horizontally from the left to the right side of its cell, massive slabs, low walls with golden patterns along the upper and the lower side, about 1.8 times as wide as high.

IMAGE 6: bau-zwergenmine-natur.png, 1536 x 1536 pixels, 4 columns x 4 rows, each cell 384 x 384.
Row 1: a tall square dwarven column with golden angular bands; the same column, cracked and with a broken top; the same column with ONE burning torch in an iron holder on its front; a stone statue of a standing dwarf king with an axe.
Row 2: a group of pointed stalagmites; a single large stalagmite; a dark grey boulder; a group of three smaller rocks.
Row 3: a cluster of blue crystals; a cluster of golden ore crystals in rock; a wooden mine cart with iron wheels, full of ore; an iron brazier on three legs with a small fire.
Row 4, small low things: a little group of pale blue glowing cave mushrooms; a flat patch of gravel and stone chips; a broken round shield with an old axe; a small heap of coal with a pickaxe.

RULES FOR THE THREE GROUND TEXTURES (images 7 to 9): 1024 x 1024 pixels, NOT transparent, filling the whole image from edge to edge, seen straight from above. Seamless and tileable: the left edge continues exactly at the right edge, the top edge at the bottom edge. Same hand-painted gouache style, crisp. Completely even lighting: no large light or dark areas, no single eye-catching object, no border, no text.
IMAGE 7: bau-zwergenmine-muster-boden.png: rough natural cave floor, dark warm grey-brown rock with fine cracks and a little gravel.
IMAGE 8: bau-zwergenmine-muster-weg.png: old dwarven stone paving, large worn rectangular slabs, clearly lighter than the cave floor, narrow dark joints, a few fine scratches.
IMAGE 9: bau-zwergenmine-muster-abgrund.png: a deep dark chasm, almost black blue-violet depth with very faint rock ledges and thin mist.

BEFORE YOU FINISH: look at every image at 100 % and check it. Does each file really show what its name says? Is every object complete, not cut off, not doubled, not melted? Is the background of images 1 to 6 really transparent? Does the broken bridge match the original bridge, and does the open gate match the closed gate in size and angle? Count arms, legs, fingers and gems. Repaint every faulty cell. Deliver all nine PNG files in one zip with exactly these file names, in the folder assets/roh/ui/.
```
