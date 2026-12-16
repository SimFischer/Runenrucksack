# Vorgeschichte „Das zerrissene Buch“ (Stand 16.12.2026)

Eingebaut sind die acht Bilder mit Schriftrolle, die Gründe der Figuren und die geretteten Seiten. Alle Texte stehen in `geschichte.json`.
Fertig sind die Bilder 2 bis 8 (Originale: `assets/roh/ui/vorgeschichte-*.webp`), Bild 1 und die Schriftrolle sind noch Platzhalter (`assets/ui/geschichte/`). Geplant: gemeinsamer Auftritt vor dem Turm, Name für den Wirrwarr.

Vor der ersten Reise erzählt Meister Fenwick in acht gemalten Bildern, warum das Kind loszieht. Jedes Bild bewegt sich langsam (heranfahren oder
vorbeiziehen), unten entrollt sich eine Schriftrolle mit zwei bis drei kurzen Sätzen. Tippen blättert weiter, „Überspringen“ ist immer sichtbar.
Dauer etwa eine Minute. Sie läuft bei „Ich bin zum ersten Mal hier“ und sonst einmal je iPad vor einem neuen Lauf. Im Startmenü lässt sie sich wieder ansehen. Keine Musik, keine Geräusche.

## Der rote Faden

- **Was passiert ist:** Der Wirrwarr hat das Buch der Wörter zerrissen. Darum zerbrechen die Wörter in den Wanderlanden.
- **Warum Orks umherziehen:** Sie sammeln für ihn die verstreuten Runen ein. Auf ihren Rüstungen steht nur noch Unsinn.
- **Warum der Runenrucksack:** Er ist das Einzige, worin gerettete Wörter heil bleiben. Das Buch der Wörter im Spiel füllt sich wieder.
- **Warum zum Turm:** Dort liegt das Herz des Buches. Nur dort lässt es sich wieder zusammenfügen.
- **Das Geheimnis für das Ende:** Der Wirrwarr hat als Einziger keinen Namen. Darum hasst er die Wörter. Am Schluss besiegt man ihn nicht nur,
  man gibt ihm einen Namen.

## Text der acht Bilder

| Bild | Text auf der Schriftrolle |
|---|---|
| 1 | Die Wanderlande waren einmal ein Land voller Geschichten. Jedes Ding hatte seinen Namen, und jeder Name hatte Kraft. |
| 2 | Alle Wörter standen im Buch der Wörter. Fünf Völker bewachten es gemeinsam. |
| 3 | Doch im Aschland erwachte ein Schatten. Er allein hatte keinen Namen. Darum hasste er alle Wörter. Die Leute nannten ihn den Wirrwarr. |
| 4 | In einer dunklen Nacht zerriss er das Buch. Seiten und Runen flogen in alle Himmelsrichtungen davon. |
| 5 | Seitdem zerbrechen die Wörter. Schilder zeigen in die Irre, und Freunde verstehen einander nicht mehr. |
| 6 | Die Orks des Wirrwarrs ziehen durch das Land. Sie rauben die letzten Runen, und auf ihren Rüstungen steht nur noch Unsinn. |
| 7 | Das Herz des Buches liegt im Schattenturm. Nur dort kann man das Buch wieder zusammenfügen. |
| 8 | Ich, Meister Fenwick, habe einen Rucksack genäht, in dem Wörter heil bleiben. Nun suche ich jemanden, der ihn trägt. Dich! |

## Danach geht die Geschichte weiter

- **Jede Figur hat einen eigenen Grund**, zwei Sätze nach der Figurenwahl:
  - Borga: „In meinem Berg sind die Schmieden still. Ohne das richtige Wort brennt kein Feuer.“
  - Eadrun: „Unsere Pferde hören nicht mehr auf ihre Namen. Ich hole die Namen zurück.“
  - Faelith: „Der Wald hat seine Lieder vergessen. Ich habe sie nicht vergessen.“
  - Theron: „Ich hatte Wache in der Nacht, als das Buch zerriss. Das mache ich wieder gut.“
  - Ysolde: „Mein Vater kann meinen Namen nicht mehr aussprechen. Ich reite, bis er es wieder kann.“
- **Nach jedem Anführer** kommt beim ersten Sieg eine gerettete Seite zurück: ein Bild und zwei Sätze. Darüber sieht man, wie viele Seiten schon heil sind.
- **Vor dem Turm** stehen alle fünf Figuren zusammen.

## Prompts für ChatGPT (zweite Fassung, 16.12.2026)

Die erste Lieferung war nicht gut genug: falsche Figuren, Buch von vorn und hinten zugleich, Turm wie ein Leuchtturm, springende Orks,
Dorfleute mit zu großen Gesichtern. Behalten wird nur Bild 8, dort muss der Turm im Fenster neu.

**So geht es am besten**

1. Neuen Chat öffnen und diese Dateien aus `assets/roh/vorlagen/` anhängen: `vorlage-helden.png`, `vorlage-dorfleute.png`, `vorlage-orks.png`,
   `vorlage-turm-buch.png`. Dazu `assets/roh/titelbild.png` für den Malstil und das gelungene Bild mit Fenwick.
2. **Schritt 1** schicken. Erst wenn Turm und Buch gefallen, geht es weiter: Sie kommen in fast jedem Bild vor.
3. Danach die Bilder **einzeln** bestellen, immer im selben Chat. Gefällt eines nicht, nur dieses wiederholen lassen.

### Schritt 1: Turm und Buch festlegen

```text
We are painting the illustrated prologue of a fantasy RPG for children aged 10 to 12, ONE picture per message. These rules are valid for the whole chat.

ATTACHED: titelbild.png = the painting style of the game. vorlage-helden.png = the five heroes. vorlage-dorfleute.png = the villagers. vorlage-orks.png = the orcs. vorlage-turm-buch.png = simple sketches that show the correct SHAPE of the tower, the eyes and the book (copy the shapes, not the flat drawing style). The picture with the wizard = already finished, same style and level of detail.

STYLE: hand-painted storybook gouache, fine dark ink outlines, rich colours, cinematic light, clear foreground, middle ground and background. Natural proportions. No cartoon faces, no oversized heads, no big shiny eyes.
FORMAT of every story picture: landscape 16:9, 1920 x 1080 pixels, painted from edge to edge, no frame. The lower 30 percent is calm (ground, mist, darkness), because a text scroll covers it. Everything important is in the upper 65 percent and not close to the left and right edge.
NEVER: letters, numbers, readable text or labels from the reference sheets, real-world or political symbols, blood, figures or buildings from existing films, a burning eye on the tower.

TASK NOW: paint ONE design sheet, 1920 x 1080 pixels, with three separate things on a plain grey background:
LEFT, THE SHADOW TOWER, as tall as the sheet. It must look threatening, ancient and magical. Shape exactly as in the sketch: a needle of black volcanic rock that has grown out of a jagged cliff, sharp edges, deep cracks, slightly twisted. At the top it splits into a broken crown of long, uneven, blade-like spikes. A few very narrow slits glow pale violet from inside, violet mist creeps around the base. No golden or warm light anywhere on it.
It must NOT look like a lighthouse: no roof, no smooth or round walls, no bricks, no big window, no balcony, no lamp, no door that is visible from afar.
TOP RIGHT, THE BOOK OF WORDS, whole: a very large open book, tilted towards us, so that we look straight onto the two open pages. We see ONLY the two pages and a narrow rim of the brown leather cover with golden corners around them. Spine, clasp and outside of the cover are NOT visible, because they are behind the book. Soft golden light.
BOTTOM RIGHT, THE SAME BOOK, TORN: two separate halves seen from the same direction. Each half is a stack of pages lying on ONE cover board. The torn edge is on the INNER side of each half, with ragged paper. No spine, no outside of the cover.

Show me only this sheet. Wait for my OK before you paint the first picture.
```

### Schritt 1b: Turm und Buch verbessern

```text
Good start: the view of the book is correct now (we look onto the pages, no spine), and the tower no longer looks like a lighthouse. Keep both of these. But the book is still an ordinary book and the tower is not dark enough. Paint the design sheet again, same layout, 1920 x 1080 pixels, plain grey background. The flat sketch was only for the viewing angle, NOT for the design.

THE SHADOW TOWER: remove the golden light at the top completely. No gold and no warm light anywhere on the tower, also no golden edges on the rock. It swallows light: black volcanic rock, cold blue-violet reflections only on the sharpest edges. The crown is too neat and symmetrical, like a candlestick: make the spikes broken, uneven, massive, two of them snapped off, some bent inwards like claws. The whole tower leans a little and looks as if it had been torn out of the earth. Black smoke flows slowly down from the crown. The violet glow comes only from a few thin cracks, weak, like embers. Add tiny details that show its enormous size: narrow stairs cut into the cliff, broken stone bridges, thin chains between the rocks.

THE BOOK OF WORDS: the most powerful magical object of this world, a thousand years old, as big as a table and as thick as a treasure chest. Same viewing angle as before, but:
- PAGES: hundreds of thick, old parchment pages, uneven, slightly wavy edges with gold leaf. Both open pages are richly painted like a medieval illuminated manuscript: wide borders of golden leaves and vines, and in the middle small painted scenes, on the left a mountain with a gate and a great tree, on the right a running horse and a white city. Between the pictures only fine glowing golden ornamental lines, no letters.
- MAGIC: the painted things come alive. Directly above the pages they rise as small figures of golden light: a bird, a horse, a tree, a star. Warm light streams out of the fold in the middle, sparks float upwards.
- COVER: only its rim is visible, but it is magnificent: dark red-brown dragon leather, a broad rim of worked dark gold with leaf and knot patterns, heavy corner pieces like small dragon claws. FIVE large gems are set into the rim, one for each people of this world: red, green, amber, white, blue.
- Two broad ribbons as bookmarks, dark red and dark blue, hang over the lower edge.
The spine and the outside of the cover are still NOT visible.

THE TORN BOOK: exactly the same magnificent book in two halves, same angle as before. The tear goes right through the painted pictures. Three gems are on the left half, two on the right half, their light is almost out. The golden lines break off at the torn edge and crumble into sparks, single pages come loose. The gold rim is bent and broken at the tear.

NEVER: letters, numbers or runes, real-world religious or political symbols, hooked crosses in the knot patterns.
CHECK before you show me the sheet: no light at the top of the tower? Five gems on the whole book, three plus two on the torn one, in the same colours? Is it clearly the same book both times? Would a child immediately say "this is a magic book"?
Show me only this sheet and wait for my OK.
```

**Stand:** Turm und Buch sind festgelegt, siehe `assets/roh/vorlagen/entwurf-turm-buch.webp`. In einem neuen Chat dieses Blatt mit anhängen.

### Bild 2: Die Wächter

```text
Picture 2: vorgeschichte-2.png. Use the BOOK from our design sheet.
A bright round hall of white stone with tall windows, warm morning light. In the centre, on a low stone stand, the large open book, tilted towards us: we look onto the two open pages, golden light and small figures of light (bird, horse, tree, star) rise from them.
In a half circle BEHIND the book stand exactly FIVE people, all facing us, looking down at the book with respect. They are exactly the five heroes from vorlage-helden.png, from left to right:
1. BORGA, a dwarf WOMAN: red braided hair, NO beard, about two thirds as tall as the others, brown leather apron, holds her battle axe upright, the axe head on the floor. No anvil.
2. EADRUN, a WOMAN of the horse riders: long blonde hair, helmet, green cloak, spear upright, round shield with the horse.
3. FAELITH, an elf WOMAN: long dark brown hair, pointed ears, green leaf cloak, bow in her hand. She stands directly behind the book, we see her from the waist up.
4. THERON, a MAN: black and silver armour, winged helmet, black cloak. His drawn sword stands upright in front of him, the point on the floor, both hands rest on the pommel. No scabbard, nothing hangs from his belt.
5. YSOLDE, a WOMAN: short brown hair, silver armour, blue cloak, blue shield with the white heron.
Copy faces, hair, clothes and colours from the sheet. Nobody is covered by another person.
CHECK: five people, four women and one man? Borga without a beard? All weapons straight and in one piece from end to end? Two arms, two legs, five fingers per visible hand? No book spine visible? If something is wrong, repaint it before you show me the picture.
```

### Bild 3: Der Schatten erwacht

```text
Picture 3: vorgeschichte-3.png. Use the TOWER from our design sheet.
A cracked plain of grey ash under a black-violet sky, cold light, thin violet lightning far away. Low camera. In the right third stands the shadow tower on its cliff, huge and threatening. Directly behind it the sky is lighter, pale violet, so that its black broken crown is clearly visible as a silhouette.
From the spikes rises a gigantic shadow of smoke and swirling black ink and fills more than half of the sky. It leans forward over the land, two long smoke arms with claw-like fingers reach towards us. No face and no mouth, only TWO LARGE, pale glowing eyes, clearly visible, narrow and slanted exactly as in the sketch: the INNER corners near the middle are LOW, the OUTER corners are HIGH, like angry eyebrows. He looks furious and dangerous, not sad, not tired.
In the foreground a few broken signposts and stones without any writing. No persons.
CHECK: Do the eyes look angry? Is there no roof, no big window, nothing of a lighthouse?
```

### Bild 4: Das Buch zerreißt

```text
Picture 4: vorgeschichte-4.png. The same hall as in picture 2, now at night, the windows broken open by a storm. Use the TORN BOOK from our design sheet.
High above the empty stone stand the book is being torn apart: two separate halves float in the air, about two hand widths apart, both tilted towards us. We look onto the pages of both halves. Each half is a stack of pages on ONE cover board, the ragged torn edge on the inner side. IMPORTANT, different from the design sheet: the tear cuts right THROUGH the paintings. On the left half a part of the great tree is missing, on the right half the back part of the running horse is missing. There is NO golden border along the torn edge, the border exists only on the other three sides. The gems are almost dark. A last golden flash bursts out between the halves. NO spine, NO clasp, NO outside of the cover is visible.
Two dark smoke hands of the shadow hold the outer edges of the halves and pull them apart. Dozens of loose pages and small glowing rune stones, smooth flat pebbles in blue and gold, fly outwards and towards us, the closest ones large and slightly blurred. No persons.
CHECK: Do you see only pages and narrow cover rims, never the back of the book? Exactly two halves?
```

### Bild 5: Die Wörter zerbrechen

```text
Picture 5: vorgeschichte-5.png. The village Kleinwurzel: green hills, round doors, small market stalls, old oak. A grey, heavy day, the colours are fading.
This is a WIDE landscape picture. The people are small: nobody is taller than one quarter of the picture height. No close-ups.
In the middle distance stand four villagers, exactly the people from vorlage-dorfleute.png: the same natural faces, small eyes, curly hair, pointed ears, bare feet. The miller and the gardener woman talk past each other, he points left, she points right, both shrug. The mayor holds an empty sheet of paper and scratches his head. A child in front of a round door looks at the empty wooden sign above it.
In the foreground on the right, large, an old crooked signpost with four wooden arrows that point in impossible directions, one into the ground, one into the sky. All boards are EMPTY.
From the doors, signs and stalls fine golden dust falls off and blows away, the things lose their colour where it leaves them.
CHECK: Do the people look like vorlage-dorfleute.png, without big heads and without big round eyes? Is there no writing?
```

### Bild 6: Die Orks ziehen durchs Land

```text
Picture 6: vorgeschichte-6.png. Evening in the wide grassland, last orange light on the horizon, dark clouds above. Use the TOWER from our design sheet, small and far away on the horizon in the centre.
We stand behind a column of orcs and see them FROM BEHIND. They march away from us on a muddy road towards the tower, two by two, about ten orcs, getting smaller into the distance. They look like vorlage-orks.png, right side: hooded scouts, orcs with round iron helmets and fur collars, some with torches, one wolf rider at the side. High grass covers their legs up to the knees. They walk calmly and heavily, the weight on the ground, shoulders bent forward. NOBODY jumps, runs or spreads his legs.
In the middle of the column two orcs pull a simple wooden cart with two wheels. On it stands an open chest full of glowing blue and golden rune stones. A few stones have fallen onto the road and still glow.
In the dark foreground on the left a small fox hides behind a rock, seen from the side, and watches them.
CHECK: Are all orcs seen from behind? Do all feet stand on the ground or in the grass? Two arms per orc? Cart with two round, complete wheels?
```

### Bild 7: Der Schattenturm

```text
Picture 7: vorgeschichte-7.png. Use the TOWER from our design sheet, this is its big moment.
Seen from far below, strong perspective: the shadow tower rises above a black gorge with a dull red glow at the bottom, so tall that clouds swirl around its middle. Behind its crown the sky is torn open and pale violet, so that the black spikes stand out clearly. Violet lightning, ash in the air, broken stone arches on the cliffs. A narrow, dangerous path with hundreds of steps and two broken bridges winds up to its foot.
The tower itself is completely dark and cold, no golden light on it. But from the whole land thin threads of golden light, the stolen words, are pulled through the air towards the tower. They become weaker and weaker and disappear in a narrow black cleft in its middle. There the heart of the book is held prisoner. We do NOT see a book.
At the very bottom of the path stands one tiny hooded figure with a backpack, seen from behind, so that we feel how enormous the tower is.
CHECK: No roof, no window, no lighthouse, no lamp, no light at the top, no burning eye, no book? Does the tower look exactly like on the design sheet?
```

### Bild 8: Fenwick (nur den Turm im Fenster ändern)

```text
Picture 8: vorgeschichte-8.png. Take the attached finished picture of the wizard with the backpack. Keep EVERYTHING exactly as it is: the wizard, his face, hands, the backpack, the room, the light. Change ONLY the tower outside the round window: replace it with the SHADOW TOWER from our design sheet, small and far away on its jagged cliff, black against the sunrise, with the broken crown of spikes. No roof, no lit window. 1920 x 1080 pixels.
```

### Bild 1 und die Schriftrolle

Nur nötig, wenn sie dir in der ersten Lieferung nicht gefallen.

```text
Picture 1: vorgeschichte-1.png. Wide golden morning view from a hill over the whole land, the same landscape as in titelbild.png, but without the wanderer: green hills with round doors in the foreground, behind them grassland with a golden hall, the mountain with the dwarf gate on the left, the white city in the distance. NO tower, the world is still whole. Fine golden sparks of light float above trees, houses and animals, as if every thing had its own small light. No persons.
```

```text
Now a game element: schriftrolle.png, 1800 x 460 pixels, fully TRANSPARENT background. One wide unrolled parchment scroll, seen straight from the front, perfectly horizontal and symmetrical: at the left and at the right end a rolled-up roll with a wooden rod and golden knobs, each exactly 130 pixels wide, between them an EVEN, completely empty, light parchment surface with slightly worn upper and lower edges. No text, no stains in the middle, no cast shadow.
```
