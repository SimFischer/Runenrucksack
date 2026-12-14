# Offene Bilder

Bilder, die noch fehlen oder ersetzt werden könnten. Bis dahin gibt es einen sauberen Ersatz aus CSS oder vorhandenen Bildern.

Es fehlen:

| Bild | Wofür | Ersatz bis dahin | Ablage |
| --- | --- | --- | --- |
| Laufbögen der fünf Helden | Reisekarte (die Figur läuft über den Weg) und später das Minispiel zum Herumlaufen | Figur im runden Medaillon | `assets/roh/laufen-<id>.png` → `assets/ui/laufen/<id>.webp` |

### Laufbögen der Helden (je ein Bild pro Held)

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
zu wenig Gold = Schulterzucken – jeweils mit kurzem Überblenden und leichtem Wippen.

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
