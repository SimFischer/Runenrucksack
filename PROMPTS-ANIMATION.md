# Prompts für Animationen (Stand 15.12.2026)

Sieben Pakete; alle sind eingebaut. Jedes Paket ist ein eigener Prompt zum Kopieren. Am besten einzeln bestellen und erst das
nächste beginnen, wenn das vorige gut aussieht.

| Paket | Wofür | Bilder |
|---|---|---|
| 1. Helfer | Satzzauber: Fuchs, Igel, Zauberer, Zwerg, Adler, Bär und andere greifen an, helfen, werden getroffen | 3 |
| 2. Kämpfer | Wuchtige Kämpfe: Helden und Orks holen aus, schlagen zu, zucken zurück. Die Helden sind zugleich die **Gefährten** | 3 |
| 3. Effekte | Hiebe, Einschläge, Schutzkuppel, Heilung als kleine Bildfolgen | 1 |
| 4. Rätseltor | Tor der Zwergenmine, zu und offen | 2 |
| **5. Effekte 2 (eingebaut)** | Feuer, Eis, Gift, Tempo und Verschmelzen: Man sieht, was ein Gegenstand bewirkt | 1 |
| **6. Kämpfer 2 (eingebaut)** | Schützen, Kraft einsetzen, jubeln, erschöpft sein: passend zum Kampfverlauf | 3 |
| **7. Begegnungen (eingebaut)** | Rätselzwerg, Eule, Wirtin und andere reagieren auf die Antwort des Kindes | 2 |

**Idee für die Gefährten:** Die vier Helden, die das Kind nicht gewählt hat, schließen sich unterwegs an und stehen am letzten Tag neben ihm.
Dafür braucht es keine neuen Figuren, nur die Posen aus Paket 2.

## Paket 1: Helfer für den Satzzauber (geliefert und eingebaut am 15.12.2026)

```text
Create 3 separate PNG pose sheets for a fantasy RPG for children aged 10 to 12. The game swaps the poses quickly, so each figure must look like the SAME individual in all of its poses: same face, colours, clothes, proportions and size.

STYLE: exactly as in the repository SimFischer/Runenrucksack. Please open these files first and copy their look: assets/roh/begleiter.webp (the animals), assets/roh/figur-fenwick.png (the wizard), assets/roh/begegnungen.webp (the dwarf with the green hood). Hand-painted storybook gouache, fine dark ink outlines, rich warm colours, crisp details, light from the upper left.

EVERY SHEET: 2048 x 2048 pixels, 4 columns x 4 rows, each cell exactly 512 x 512 pixels, fully TRANSPARENT background, no lines between the cells. One figure per row, one pose per column. Full body, always seen from the side or three-quarter view and ALWAYS FACING RIGHT. Within a row the figure has the same scale in every cell and all feet stand on the same ground line, 40 pixels above the bottom edge of the cell (flying birds: body at the same height). At least 25 pixels of empty space on every side, nothing reaches into the next cell. No cast shadow on the ground, no text, no speed lines.

COLUMNS:
1. STANDS: calm, alert, ready to help.
2. ATTACKS: the most dynamic moment of the attack, body stretched to the right, full of energy, like a film still.
3. HELPS: a protective, kind magical gesture to the right, a soft golden glow around hands, paws or wings.
4. IS HIT: thrown back to the left, surprised and funny, eyes wide, not injured, no blood.

SHEET 1: helfer-1.png
Row 1: the fox with the green scarf (attack: leaps with open mouth). Row 2: the hedgehog with the acorn helmet (attack: rolls forward as a spiky ball, face still visible). Row 3: the old wizard Fenwick with blue hat and crystal staff (attack: thrusts the staff forward, blue light at the crystal). Row 4: a sturdy dwarf with a brown braided beard and green hood, FULL BODY with boots (attack: swings a big hammer).

SHEET 2: helfer-2.png
Row 1: the dark blue raven with the leather bag, without a coin (attack: dives with its beak forward). Row 2: the falcon with the leather cap (attack: claws forward). Row 3: the owl with glasses (attack: wings spread, claws forward). Row 4: the pony with the braided mane and green saddle cloth (attack: kicks with its front hooves).

SHEET 3: helfer-3.png, four new, majestic helpers in the same style
Row 1: a giant golden-brown eagle (attack: dives with huge wings and claws forward). Row 2: a big friendly brown bear with a leather collar (attack: strikes with its paw). Row 3: a young elf woman archer with a silver-green cloak and pointed ears (attack: shoots, the bow fully drawn, the arrow still on the string). Row 4: a tree giant, an old walking tree with a kind bark face, moss beard and branch arms (attack: swings a branch arm). The large figures also fit completely into their cells.

NOT ALLOWED: no letters, numbers or runes, no ornaments that resemble real-world or political symbols, no figures or costumes from existing films.

BEFORE YOU FINISH: look at every cell at 100 %. Is every figure complete and not cut off? Two arms, two legs, five fingers (birds two wings, two legs; fox, pony, bear and hedgehog four legs)? Does every figure face right in all columns? Is it clearly the same individual in its row? Is the background really transparent? Repaint every faulty cell. Deliver the three PNG files in one zip, in the folder assets/roh/ui/, with exactly these names.
```

## Paket 2: Kampfposen für Helden, Orks und Anführer (geliefert und eingebaut am 15.12.2026)

```text
Create 3 separate PNG pose sheets for the battles of a fantasy RPG for children aged 10 to 12. The game swaps the poses quickly, so each figure must look like the SAME individual in all of its poses: same face, colours, clothes, weapon, proportions and size.

STYLE AND FIGURES: exactly as in the repository SimFischer/Runenrucksack. Please open these files first and copy every figure precisely: assets/roh/figur-borga.png, figur-eadrun.png, figur-faelith.png, figur-theron.png, figur-ysolde.png, assets/roh/gegner-orks.png, boss-pluenderer.png, boss-wolfsreiter.png, assets/roh/ui/orks-stark.png. Hand-painted storybook gouache, fine dark ink outlines, rich colours, light from the upper left.

EVERY SHEET: 4 columns, each cell exactly 640 x 640 pixels, fully TRANSPARENT background, no lines between the cells. One figure per row, one pose per column, full body, ALWAYS FACING RIGHT (the orcs too, the game mirrors them). Within a row the same scale in every cell, all feet on the same ground line, 40 pixels above the bottom edge. At least 25 pixels of empty space on every side, also around weapons. No cast shadow, no text, no speed lines, no effects.

COLUMNS:
1. STANDS: fighting stance, weapon ready.
2. SWINGS BACK: weapon far back, body tense, just before the strike.
3. STRIKES: the strike at its strongest moment, body leaning to the right, one foot forward.
4. IS HIT: thrown back, shield or arm raised, teeth clenched, not injured, no blood.

SHEET 1: kampf-helden.png, 2560 x 3200 pixels, 5 rows: Borga (red braids, axe, WITHOUT the anvil), Eadrun (spear and horse shield), Faelith, Theron, Ysolde, each with the weapon from the original picture.

SHEET 2: kampf-orks.png, 2560 x 2560 pixels, 4 rows, the four orcs from gegner-orks.png: the scout with hood and dagger, the shield orc with spiked club, the shaman with staff, the wolf rider on his wolf (strike: the wolf leaps).

SHEET 3: kampf-anfuehrer.png, 2560 x 2560 pixels, 4 rows: the raider leader from boss-pluenderer.png, the chieftain from boss-wolfsreiter.png, and the two champions from orks-stark.png (copper pots and club; wolf fur cloak and round shield). Smooth EMPTY metal plates stay empty.

NOT ALLOWED: no letters, numbers or runes, no ornaments that resemble real-world or political symbols, no skull close-ups, no blood.

BEFORE YOU FINISH: look at every cell at 100 %. Is every figure complete, also its weapon? Exactly two arms, two legs, five fingers per hand, one weapon in the same hand in all four poses? Does every figure face right? Is the background really transparent? Repaint every faulty cell. Deliver the three PNG files in one zip, in the folder assets/roh/ui/, with exactly these names.
```

## Paket 3: Effekte als Bildfolgen (geliefert und eingebaut am 15.12.2026)

```text
Create ONE PNG image: effekte-folgen.png, 3072 x 3072 pixels, 6 columns x 6 rows, each cell exactly 512 x 512 pixels, fully TRANSPARENT background, no lines between the cells. Every row is a short animation of 6 frames from left to right: it appears, grows, reaches full strength in frames 3 and 4 and dissolves completely by frame 6. The centre of the effect is always exactly in the middle of the cell, nothing touches the edge (at least 20 pixels of empty space).

STYLE: hand-painted storybook magic for children aged 10 to 12, as in assets/roh/ui/effekte.png of the repository SimFischer/Runenrucksack: rich gouache colours, fine ink details, bright core, soft glow.

Row 1: SWORD SLASH: a bright silver-golden arc from the upper left to the lower right.
Row 2: IMPACT: a yellow-orange star burst with flying sparks and small wood splinters.
Row 3: SHIELD DOME: a translucent blue dome of light that closes and shimmers, the inside stays see-through.
Row 4: HEALING: green-golden leaves and light spiralling upwards.
Row 5: LIGHTNING: a violet-blue flash from the top edge area to the centre with small stars.
Row 6: MAGIC PORTAL: a round golden-blue light circle seen at an angle, lying on the ground, sparks rising.

NOT ALLOWED: no letters, numbers, runes or symbols inside the effects, no figures, no background, no hard rectangular edges.

BEFORE YOU FINISH: look at every cell at 100 %. Do the 6 frames of each row look like one fluent movement? Is every effect centred and not cut off? Is the background really transparent, without a dark or white halo? Deliver the PNG as assets/roh/ui/effekte-folgen.png.
```

## Paket 4: Das Rätseltor der Zwergenmine (geliefert und eingebaut am 15.12.2026)

```text
Create 2 separate PNG images for a fantasy RPG for children aged 10 to 12, 1920 x 1080 pixels each, landscape format, not transparent. Both show EXACTLY the same scene from the same position, only the gate changes. The game fades from the first to the second.

STYLE: exactly as in assets/roh/hintergrund-kleinwurzel.png and assets/roh/ui/welt-zwergenmine.png of the repository SimFischer/Runenrucksack: hand-painted storybook gouache, fine dark ink outlines, rich colours, crisp details.

SCENE: night in front of a steep mountain wall, moonlight from the upper left, two old holly trees left and right, a still dark pond in the foreground, some ferns and stones, warm light of two lanterns. In the middle of the picture stands a mighty round-arched dwarf gate of smooth grey stone with two door wings, as high as three quarters of the picture. The arch is decorated with simple carved hammers, leaves and stars. Above the gate there is one large EMPTY smooth stone tablet (about 900 x 150 pixels), the game writes the riddle there. Beside the gate, left and right, sits a friendly stone guardian: a dwarf statue with a closed mouth.

IMAGE 1: raetseltor-zu.png: the gate is closed, the thin carved lines of the arch glow in faint silver-blue moonlight.
IMAGE 2: raetseltor-offen.png: both door wings are open inwards, behind them a huge dwarf hall with pillars, golden light, glittering crystals and a stairway. The carved lines now shine bright golden. Everything else is unchanged.

NOT ALLOWED: no letters, numbers or runes anywhere, no ornaments that resemble real-world or political symbols, no people, no monsters, nothing taken from existing films.

BEFORE YOU FINISH: place both pictures on top of each other. Are trees, pond, guardians, arch and tablet in exactly the same position? Is the tablet empty? If not, repaint it. Deliver both PNG files in one zip, in the folder assets/roh/ui/, with exactly these names.
```

## Paket 5: Effekte 2 – Feuer, Eis, Gift, Tempo, Verschmelzen (geliefert und eingebaut am 16.12.2026)

Bisher sind Feuer, Eis und Gift nur kleine Standbilder, die zum Gegner fliegen. Mit diesem Paket sieht man den Einschlag.

```text
Create ONE PNG image: effekte-folgen-2.png, 3072 x 3072 pixels, 6 columns x 6 rows, each cell exactly 512 x 512 pixels, fully TRANSPARENT background, no lines between the cells. Every row is a short animation of 6 frames from left to right: it appears, grows, reaches full strength in frames 3 and 4 and dissolves completely by frame 6. The centre of the effect is always exactly in the middle of the cell, nothing touches the edge (at least 20 pixels of empty space).

STYLE: exactly like assets/roh/ui/effekte-folgen.png of the repository SimFischer/Runenrucksack (please open it first): hand-painted storybook magic for children aged 10 to 12, rich gouache colours, fine ink details, bright core, soft glow. The six effects must be easy to tell apart by SHAPE, not only by colour.

Row 1: FIRE: flames flare up from below, sway, and end as a few glowing sparks and a little smoke.
Row 2: ICE: pointed ice crystals grow outwards in a star shape, glitter, then shatter into small splinters and snowflakes.
Row 3: POISON: a green cloud with thick round bubbles swells up, bubbles burst, small drops remain.
Row 4: SPEED: golden-white swirls of wind with a few small feathers spin around an EMPTY centre.
Row 5: MERGING: many small golden light points fly from the edge to the centre, unite in a bright golden flash, then a ring of small stars spreads out.
Row 6: LUCKY HIT: one large golden four-leaf clover flashes up, with a burst of golden rays and sparks.

NOT ALLOWED: no letters, numbers, runes or symbols inside the effects, no figures, no background, no hard rectangular edges.

BEFORE YOU FINISH: look at every cell at 100 %. Do the 6 frames of each row look like one fluent movement? Is every effect centred and not cut off? Is the background really transparent, without a dark or white halo? Deliver the PNG as assets/roh/ui/effekte-folgen-2.png.
```

## Paket 6: Kampfposen 2 – schützen, Kraft einsetzen, jubeln, erschöpft (geliefert und eingebaut am 16.12.2026)

```text
Create 3 separate PNG pose sheets for the battles of a fantasy RPG for children aged 10 to 12. They CONTINUE three existing sheets. The game swaps quickly between old and new poses, so each figure must be the SAME individual as before: same face, colours, clothes, weapon, proportions and size.

STYLE AND FIGURES: please open these files of the repository SimFischer/Runenrucksack first and copy every figure precisely: assets/roh/ui/kampf-helden.png, kampf-orks.png, kampf-anfuehrer.png. Keep the same order of rows, the same scale and the same ground line as in these sheets.

EVERY SHEET: 4 columns, each cell exactly 640 x 640 pixels, fully TRANSPARENT background, no lines between the cells. One figure per row, one pose per column, full body, ALWAYS FACING RIGHT (the orcs too, the game mirrors them). All feet on the same ground line, 40 pixels above the bottom edge. At least 25 pixels of empty space on every side, also around weapons. No cast shadow, no text, no speed lines, no effects.

COLUMNS FOR THE HEROES:
1. PROTECTS: firm stance, shield or weapon held protectively in front of the body, determined look.
2. USES POWER: concentrated, as if sending a spell to the right. If one hand is free, it is stretched out to the right. If both hands are full (for example weapon and shield), the figure points its WEAPON to the right instead, the shield stays on its arm. Do not paint the spell.
3. CHEERS: weapon raised high, big happy laugh.
4. EXHAUSTED: down on one knee, leaning on the weapon, tired but brave, not injured, no blood.

COLUMNS FOR THE ORCS AND LEADERS:
1. PROTECTS: as above.
2. USES POWER: as above.
3. CHEERS: belly laugh, weapon raised high, the shield (if any) stays on its arm, funny, not cruel.
4. CONFUSED: stumbles, looks puzzled down at its own armour, very funny. It still holds its weapon and its shield (if any).

SHEET 1: kampf-helden-2.png, 2560 x 3200 pixels, 5 rows: Borga, Eadrun, Faelith, Theron, Ysolde.
SHEET 2: kampf-orks-2.png, 2560 x 2560 pixels, 4 rows as in kampf-orks.png.
SHEET 3: kampf-anfuehrer-2.png, 2560 x 2560 pixels, 4 rows as in kampf-anfuehrer.png. Smooth EMPTY metal plates stay empty.

NOT ALLOWED: no letters, numbers or runes, no ornaments that resemble real-world or political symbols, no skull close-ups, no blood.

LOGIC AND ANATOMY CHECK (do this for EVERY single cell, not only for the ones that look wrong):
Before painting, decide for each cell: What does the left hand do? What does the right hand do? What is in front, what is behind? Paint only poses that a real body could take with this equipment.
After painting, zoom in to 100 % and answer these questions for each cell:
1. ARMS: Follow each arm from shoulder to elbow to wrist to hand. Is it connected without a gap, the right length, with natural joints? Exactly two arms and two legs, five fingers per hand (animals: their natural number of limbs)?
2. HANDS: Does each hand do only ONE thing? A hand that holds something cannot gesture at the same time. Do the fingers really close around the handle?
3. OBJECTS: Is every object held, worn or standing on the ground? Nothing floats. A shield is strapped to the forearm and held by the hand BEHIND it, so this hand is hidden and this arm is not free.
4. SOLID THINGS: Nothing passes through anything else. No arm, hand, weapon, hair or cloth goes through a shield, armour or the body.
5. FRONT AND BEHIND: Do all overlaps fit the perspective? What is behind is covered, what is in front is complete.
6. BALANCE: Could the figure stand like this? Is the weight above the feet, do the feet touch the ground line?
7. SAMENESS: Does the figure have exactly the same equipment in every cell, on the same side of the body, in the same size? Nothing disappears, appears or changes sides.
If one answer is "no", repaint the WHOLE figure in this cell in a simpler, clear pose, do not just retouch the spot. Then check again. Deliver only when every cell passes all seven points, and list for each cell in one line what each hand does.

BEFORE YOU FINISH: put every new figure next to the old one. Is it clearly the same individual, at the same size? Is every figure complete, also its weapon? Two arms, two legs, five fingers per hand? Does every figure face right? Is the background really transparent? Repaint every faulty cell. Deliver the three PNG files in one zip, in the folder assets/roh/ui/, with exactly these names.
```

## Paket 7: Begegnungen reagieren auf die Antwort (geliefert und eingebaut am 16.12.2026)

```text
Create 2 separate PNG pose sheets for a fantasy RPG for children aged 10 to 12. The figures give the child a language task and react to the answer. Each figure must look like the SAME individual in all of its poses: same face, colours, clothes, proportions and size.

STYLE AND FIGURES: please open these files of the repository SimFischer/Runenrucksack first and copy every figure precisely: assets/ui/begegnung/ (eule.webp, zwerg.webp, wirtin.webp, haendler.webp, hirtin.webp, fundbuero.webp, kobold.webp). Hand-painted storybook gouache, fine dark ink outlines, rich warm colours, light from the upper left.

EVERY SHEET: 2560 pixels wide, 4 columns, each cell exactly 640 x 640 pixels, fully TRANSPARENT background, no lines between the cells. One figure per row, one pose per column, in the same view and framing as the original picture, with the same scale and the same bottom line in every cell. At least 25 pixels of empty space on every side. No cast shadow, no text.

COLUMNS:
1. GREETS: friendly, inviting gesture towards the viewer.
2. WAITS: curious, head tilted, hand, wing or paw at the chin.
3. IS DELIGHTED: beaming, arms or wings raised, the answer was right.
4. ENCOURAGES: kind, understanding smile, calming gesture, "try again". Never angry, sad or mocking.

SHEET 1: begegnung-posen-1.png, 2560 x 2560 pixels, rows: eule, zwerg, wirtin, haendler.
SHEET 2: begegnung-posen-2.png, 2560 x 1920 pixels, rows: hirtin, fundbuero, kobold (a cheeky goblin, in column 4 he scratches his head and grins sheepishly).

NOT ALLOWED: no letters, numbers or runes, also not on books, signs or scrolls, no ornaments that resemble real-world or political symbols, no figures from existing films.

LOGIC AND ANATOMY CHECK (do this for EVERY single cell, not only for the ones that look wrong):
Before painting, decide for each cell: What does the left hand do? What does the right hand do? What is in front, what is behind? Paint only poses that a real body could take with this equipment.
After painting, zoom in to 100 % and answer these questions for each cell:
1. ARMS: Follow each arm from shoulder to elbow to wrist to hand. Is it connected without a gap, the right length, with natural joints? Exactly two arms and two legs, five fingers per hand (animals: their natural number of limbs)?
2. HANDS: Does each hand do only ONE thing? A hand that holds something cannot gesture at the same time. Do the fingers really close around the handle?
3. OBJECTS: Is every object held, worn or standing on the ground? Nothing floats. A shield is strapped to the forearm and held by the hand BEHIND it, so this hand is hidden and this arm is not free.
4. SOLID THINGS: Nothing passes through anything else. No arm, hand, weapon, hair or cloth goes through a shield, armour or the body.
5. FRONT AND BEHIND: Do all overlaps fit the perspective? What is behind is covered, what is in front is complete.
6. BALANCE: Could the figure stand like this? Is the weight above the feet, do the feet touch the ground line?
7. SAMENESS: Does the figure have exactly the same equipment in every cell, on the same side of the body, in the same size? Nothing disappears, appears or changes sides.
If one answer is "no", repaint the WHOLE figure in this cell in a simpler, clear pose, do not just retouch the spot. Then check again. Deliver only when every cell passes all seven points, and list for each cell in one line what each hand does.

BEFORE YOU FINISH: look at every cell at 100 %. Is every figure complete and clearly the same individual in its row? Correct number of arms, hands and fingers? Can you tell the four feelings apart even when the picture is very small? Is the background really transparent? Repaint every faulty cell. Deliver both PNG files in one zip, in the folder assets/roh/ui/, with exactly these names.
```

## Korrektur: fertige Bilder auf Logik und Anatomie prüfen lassen

Für schon gelieferte Bilder im selben Chat. Der Block „LOGIC AND ANATOMY CHECK“ passt auch an jeden anderen Figuren-Prompt.

```text
The delivered pose sheets still contain logic errors. Example, the shield orc: in "protects" and "uses power" an arm goes through or past the shield although nobody holds the shield, in "cheers" the shield floats in front of the body while both hands are in the air, and in "confused" the shield is missing. These are only examples. Check ALL figures in ALL cells of ALL sheets, find every similar error yourself and repaint the faulty cells.

For figures with weapon AND shield in all four poses: one hand holds the weapon, the other arm is behind the shield and holds it, its hand is not visible. There is no free hand. "Uses power": the figure points its weapon to the right. "Cheers": only the weapon is raised, the shield stays on the arm. "Confused": weapon and shield are still held.

LOGIC AND ANATOMY CHECK (do this for EVERY single cell, not only for the ones that look wrong):
Before painting, decide for each cell: What does the left hand do? What does the right hand do? What is in front, what is behind? Paint only poses that a real body could take with this equipment.
After painting, zoom in to 100 % and answer these questions for each cell:
1. ARMS: Follow each arm from shoulder to elbow to wrist to hand. Is it connected without a gap, the right length, with natural joints? Exactly two arms and two legs, five fingers per hand (animals: their natural number of limbs)?
2. HANDS: Does each hand do only ONE thing? A hand that holds something cannot gesture at the same time. Do the fingers really close around the handle?
3. OBJECTS: Is every object held, worn or standing on the ground? Nothing floats. A shield is strapped to the forearm and held by the hand BEHIND it, so this hand is hidden and this arm is not free.
4. SOLID THINGS: Nothing passes through anything else. No arm, hand, weapon, hair or cloth goes through a shield, armour or the body.
5. FRONT AND BEHIND: Do all overlaps fit the perspective? What is behind is covered, what is in front is complete.
6. BALANCE: Could the figure stand like this? Is the weight above the feet, do the feet touch the ground line?
7. SAMENESS: Does the figure have exactly the same equipment in every cell, on the same side of the body, in the same size? Nothing disappears, appears or changes sides.
If one answer is "no", repaint the WHOLE figure in this cell in a simpler, clear pose, do not just retouch the spot. Then check again. Deliver only when every cell passes all seven points, and list for each cell in one line what each hand does.

Keep everything else unchanged: style, colours, clothes, scale, ground line, cell size, order of rows and columns, transparent background, file names. Deliver the complete corrected sheets again in one zip.
```
