# Vorgeschichte „Das zerrissene Buch“ (Stand 16.12.2026)

Eingebaut sind die acht Bilder mit Schriftrolle, die Gründe der Figuren und die geretteten Seiten. Alle Texte stehen in `geschichte.json`.
Die Bilder sind noch Platzhalter aus vorhandenen Teilen (`assets/ui/geschichte/`). Geplant: gemeinsamer Auftritt vor dem Turm, Name für den Wirrwarr.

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

## Prompt für ChatGPT

```text
Create 9 separate PNG images for the illustrated prologue of a fantasy RPG for children aged 10 to 12. The story is told like an old picture book: each picture is shown full screen and moves slowly, a parchment scroll with text covers the bottom. Make them one after another and keep exactly the same style, light and characters in all of them. If you cannot finish all of them in one go, deliver them in the given order.

STYLE: as in the repository SimFischer/Runenrucksack. Please open these files first: assets/roh/titelbild.png, assets/roh/hintergrund-kleinwurzel.png, assets/roh/hintergrund-hrossmark.png, assets/roh/figur-fenwick.png, assets/roh/figur-borga.png, figur-eadrun.png, figur-faelith.png, figur-theron.png, figur-ysolde.png, assets/roh/gegner-orks.png. Hand-painted storybook gouache, fine dark ink outlines, rich colours, cinematic light, strong depth with a clear foreground, middle ground and background. Epic and mysterious, suitable for children: no blood, no injured or dead people.

IMAGES 1 TO 8: each 1920 x 1080 pixels, not transparent, painted from edge to edge, no frame. The LOWER 30 PERCENT is calm and unimportant (ground, mist, darkness), because the scroll covers it. Everything important is in the upper 70 percent and at least 120 pixels away from the left and right edge, because the camera moves.

IMAGE 1: vorgeschichte-1.png. Wide golden morning view over the whole land: green hills with round doors, grassland with a golden hall, a forest, a snowy mountain, a white city on rings, the sea on the horizon. Fine golden sparks of light float above trees, houses and animals.
IMAGE 2: vorgeschichte-2.png. A bright round hall of white stone. In the middle a huge open book on a stone stand, golden light rising from its pages. Around it stand exactly five guardians, seen from the side and from behind: a dwarf, a horse rider in a green cloak, an elf, a city soldier in black and silver, a knight in blue and silver. NOT the five player heroes, but people of the same peoples.
IMAGE 3: vorgeschichte-3.png. A grey ash plain under a dark violet sky, in the distance a single slender black tower with one pale light. Above it a huge shadow made of smoke and swirling ink rises, with no face, only two faint, sad, pale eyes.
IMAGE 4: vorgeschichte-4.png. The same hall and the same book as in image 2, now at night, in a storm of ink and smoke. The great book is being torn in two in the air, hundreds of pages and small glowing blue and golden stones fly outwards towards the viewer. No persons.
IMAGE 5: vorgeschichte-5.png. A village market in the green hills, in grey light, the colours half faded. A signpost with arrows pointing in impossible directions, all its boards EMPTY. A baker and a customer look at each other helplessly, a child looks at an empty book page. Little dull grains of light fall from the things like dust.
IMAGE 6: vorgeschichte-6.png. Evening in the grassland. A column of orcs with torches (the orcs from gegner-orks.png) marches past, carrying a chest full of glowing stones. In the dark foreground a small fox hides behind a rock and watches.
IMAGE 7: vorgeschichte-7.png. The black tower seen from far below, enormous, above a river of dull red glow. At the very top, behind a window, the torn half of the book shines like a small golden heart. A narrow path winds up to the gate.
IMAGE 8: vorgeschichte-8.png. A warm room under the roof by candlelight. The old wizard Fenwick (exactly as in figur-fenwick.png) sits at a table, needle and golden thread beside him, and holds out a brown leather backpack towards the VIEWER, smiling, a soft golden light comes out of it. Through the round window you see the sunrise and, tiny and far away, the black tower.

IMAGE 9: schriftrolle.png, 1800 x 460 pixels, fully TRANSPARENT background. One wide unrolled parchment scroll, seen straight from the front, perfectly horizontal and symmetrical: at the left and at the right end a rolled-up roll with a wooden rod and golden knobs, each 130 pixels wide, between them an EVEN, completely empty, light parchment surface with slightly worn upper and lower edges. No text, no stains in the middle, no cast shadow.

NOT ALLOWED: no letters, numbers or readable text anywhere (book pages show only soft grey lines), no ornaments that resemble real-world or political symbols, no figures, buildings or costumes from existing films or games, no burning eye on the tower.

BEFORE YOU FINISH: look at every image at 100 %. Exactly two arms, two legs and five fingers per visible hand? Exactly five guardians in image 2? Is it the same book in images 2, 4 and 7, the same tower in images 3, 7 and 8? Does Fenwick look exactly like his reference picture? Nothing melted, doubled or cut off? Is the lower 30 percent really calm? Repaint every fault. Deliver all nine PNG files in one zip, in the folder assets/roh/ui/, with exactly these names.
```
