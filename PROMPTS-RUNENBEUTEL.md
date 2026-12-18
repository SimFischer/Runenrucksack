# Prompts für den Runenbeutel und die legendären Skins (Stand 18.12.2026)

Der Runenbeutel ist eingebaut und läuft mit Platzhaltern: Der Beutel ist gezeichnet. Ein Skin lässt die normale Figur
in seiner Farbe leuchten. Sobald die Bilder da sind, baue ich sie ein. Der Beutel und jeder Skin zeigen dann ihre eigenen Bilder.

| Paket | Wofür | Bilder |
|---|---|---|
| 1. Beutel | Der Runenbeutel zu und offen (Fenster beim Öffnen) | 2 |
| 2. Helden-Skins | Die fünf Helden in ihrer legendären Rüstung: Bild, Laufen, Kampf | je Held 4 |
| 3. Tier-Skins | Die sechs Begleiter-Tiere in legendärer Gestalt: Symbol, Laufen | je Tier 2 |

Am besten zuerst Paket 1 und **einen** Helden-Skin bestellen und prüfen, dann den Rest.

**So heißen die Dateien:** wie die normalen Bilder in `assets/roh/`, nur mit der Skin-id statt des Namens.
Beispiel Borga: `figur-borga.png` wird zu `figur-borga-glutschmied.png`, `ui/laufen-borga.png` zu `ui/laufen-borga-glutschmied.png`.

| Skin-id | Für | Name im Spiel |
|---|---|---|
| borga-glutschmied | Borga | Glutschmied-Rüstung |
| eadrun-sonnenross | Eadrun | Rüstung der Sonnenreiter |
| faelith-mondsilber | Faelith | Mondsilber-Gewand |
| theron-sternwacht | Theron | Rüstung der Sternwacht |
| ysolde-lichtritterin | Ysolde | Rüstung der Lichtritterin |
| eule-schneerune | Eule | Schneeeule mit Runenfedern |
| igel-kristall | Igel | Kristall-Igel |
| pony-silbermaehne | Pony | Pony mit Silbermähne |
| fuchs-glut | Fuchs | Glutfuchs |
| rabe-sturm | Rabe | Sturmrabe |
| falke-gold | Falke | Goldfalke |

## Paket 1: Der Runenbeutel

```text
Create 2 separate PNG images for a fantasy RPG for children aged 10 to 12, each 1024 x 1024 pixels with a fully TRANSPARENT background.

STYLE: exactly as in the repository SimFischer/Runenrucksack. Please open assets/roh/lager-truhe.png and assets/roh/ui/haendlerstand.png first and copy their look: hand-painted storybook gouache, fine dark outlines, warm colours, soft light from the upper left.

THE OBJECT: an old, round leather pouch, about as big as a loaf of bread, sitting on the ground, seen slightly from above. Worn brown leather with stitched seams and a small brass ring. Its neck is gathered with a braided cord. Five round stone beads hang on the cord, side by side, each carved with a simple straight-lined rune (no letters, no real alphabet). All five runes GLOW warm gold, as if lit from inside.

IMAGE 1: runenbeutel-zu.png. The pouch is closed, the cord tied in a knot. The five glowing runes are clearly visible at the front.
IMAGE 2: runenbeutel-auf.png. The same pouch, same size and position: the knot has come loose, the neck is open, and golden light and a few sparkles rise out of it. You cannot see what is inside.

No text, no shadow on the ground outside the pouch, nothing else in the picture.
```

## Paket 2: Helden-Skins (für jeden Helden ein eigener Auftrag)

Für jeden Helden braucht es dieselben vier Bilder wie für die normale Figur, nur in der legendären Rüstung:

| Datei | Wie die Vorlage |
|---|---|
| `figur-<skin>.png` | `assets/roh/figur-<held>.png` |
| `ui/laufen-<skin>.png` | `assets/roh/ui/laufen-<held>.png` |
| `ui/kampf-<skin>.png` | Zeile des Helden in `assets/roh/ui/kampf-helden.png` (eine Zeile mit 4 Posen) |
| `ui/kampf2-<skin>.png` | Zeile des Helden in `assets/roh/ui/kampf-helden-2.png` (eine Zeile mit 4 Posen) |

```text
Redraw ONE hero of my fantasy RPG for children aged 10 to 12 in a rare, legendary outfit. It must clearly be the SAME person: same face, hair, body shape, size and pose as in the original files. Only the armour, clothes and weapon change.

STYLE AND LAYOUT: exactly as in the repository SimFischer/Runenrucksack. Please open the original files first and copy them exactly: same canvas size, same grid of cells, same poses in the same order, same direction (facing right), fully TRANSPARENT background, no lines between the cells:
- assets/roh/figur-<HELD>.png → figur-<SKIN>.png
- assets/roh/ui/laufen-<HELD>.png → ui/laufen-<SKIN>.png
- the row of <HELD> in assets/roh/ui/kampf-helden.png → ui/kampf-<SKIN>.png (one row, 4 poses)
- the row of <HELD> in assets/roh/ui/kampf-helden-2.png → ui/kampf2-<SKIN>.png (one row, 4 poses)

THE LEGENDARY OUTFIT: <BESCHREIBUNG>
It should look precious and rare, with a soft glow and a few fine sparkles, but still readable at small size. No text, no logos, no real-world symbols.
```

Einsetzen für `<HELD>`, `<SKIN>` und `<BESCHREIBUNG>`:

- **borga, borga-glutschmied:** Dwarven armour forged in the deepest smithy: dark iron plates with glowing orange-red rune lines like embers, a hammer with a glowing head, small sparks around her.
- **eadrun, eadrun-sonnenross:** Golden rider armour like the morning sun over the steppe: polished gold and white, a cape the colour of sunrise, a sun emblem (simple circle with rays) on the shield, a warm golden glow.
- **faelith, faelith-mondsilber:** An elven garment woven from moonlight: silver-blue cloth and fine silver leaves, a silver bow, pale blue light along the edges.
- **theron, theron-sternwacht:** The armour of the old star guard: deep night-blue plates with small silver stars, a silver helmet crest, a faint cool blue glow.
- **ysolde, ysolde-lichtritterin:** Shining white and gold knight armour with a white cape, a golden sword, a bright soft halo of light around her.

## Paket 3: Tier-Skins

Für jedes Tier braucht es zwei Bilder:

| Datei | Wie die Vorlage |
|---|---|
| `begleiter-<skin>.png` | das Tier in `assets/roh/begleiter.webp` (Symbol, einzeln) |
| `ui/laufen-tier-<skin>.png` | `assets/roh/ui/laufen-tier-<tier>.png` |

```text
Redraw ONE companion animal of my fantasy RPG for children aged 10 to 12 in a rare, legendary form. It must clearly be the SAME animal: same shape, size, pose and accessories (scarf, helmet, cap, glasses, saddle cloth) as in the original files. Only colours, fur or feathers change.

STYLE AND LAYOUT: exactly as in the repository SimFischer/Runenrucksack. Please open the original files first and copy them exactly: same canvas size, same grid, same poses in the same order, facing right, fully TRANSPARENT background, no lines between the cells:
- the <TIER> in assets/roh/begleiter.webp → begleiter-<SKIN>.png (one single animal, 512 x 512)
- assets/roh/ui/laufen-tier-<TIER>.png → ui/laufen-tier-<SKIN>.png

THE LEGENDARY FORM: <BESCHREIBUNG>
Precious and rare, with a soft glow, still readable at small size. No text.
```

Einsetzen:

- **eule, eule-schneerune:** a snow-white owl; small runes glow pale blue in its feathers.
- **igel, igel-kristall:** its spines are clear, pale blue rock crystal that sparkles.
- **pony, pony-silbermaehne:** a mane and tail like liquid silver; small sparks at the hooves.
- **fuchs, fuchs-glut:** fur that glows like embers of a campfire, orange-red with a few floating sparks.
- **rabe, rabe-sturm:** deep violet-black feathers with tiny crackling lightning along the wings.
- **falke, falke-gold:** golden feathers like on an old royal banner, with a warm glow.
