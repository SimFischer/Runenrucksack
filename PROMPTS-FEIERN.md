# Prompts für die Freischalt-Feiern (Stand 19.12.2026)

Geliefert und eingebaut (19.12.2026).

Drei Bilder für die goldenen Fenster „Neu freigeschaltet!“ am Ende eines Laufs. Bis sie da sind, zeigt das Spiel die Feder des
Feuervogels (Artefakte), den Mond (Endlos-Wacht) und die kleine Flamme (Glutstufe).

**So kommen die Bilder ins Spiel:** als `assets/roh/ui/feier-artefakte.png`, `feier-wacht.png` und `feier-glut.png` ablegen, dann
`node tools/zerschneide.mjs feiern` und `node tools/packen.mjs`. Fehlt ein Bild, bleibt das bisherige.

```text
Create 3 separate PNG images for a fantasy RPG for children aged 10 to 12. Each image is 1024 x 1024 pixels with a fully TRANSPARENT background.

STYLE: exactly as in the repository SimFischer/Runenrucksack. Open assets/roh/ui/runenbeutel-zu.png, assets/roh/ui/artefakt-feuervogelfeder.png and assets/roh/lager-truhe.png first and copy their look: hand-painted storybook gouache, fine dark outlines, warm colours, soft light from the upper left.

EACH IMAGE: one festive emblem-like object, centred, filling about 80 percent of the image, seen slightly from the front. It is shown large in a golden "You unlocked something new!" window, so it should feel like a reward: a warm glow and a few golden sparkles around it. Clear silhouette, not too many small details.

Not allowed: text, letters, numbers, people, faces, hands, blood, skulls, any symbol of a real religion, country, army or political movement. No background, no frame, no shadow on the ground.

IMAGE 1: feier-artefakte.png. An old wooden treasure chest with iron bands, its lid wide open. Inside lie a few magical treasures that shine in different colours: a red-golden feather, a small ice-blue crown, a green four-leaf clover and a little golden ring. Golden light pours out of the chest.

IMAGE 2: feier-wacht.png. A small round stone watchtower on a rocky hill at night, with a wooden roof, two burning torches at its door and a warm light in its window. Behind it a large silver crescent moon and a few stars. Calm and brave, not scary: no enemies, no weapons.

IMAGE 3: feier-glut.png. A round bronze medallion with a glowing ember in its centre, from which a bright orange-red flame rises in an elegant curl. Around the rim of the medallion small decorative flame patterns (no letters, no numbers). Warm orange glow.
```
