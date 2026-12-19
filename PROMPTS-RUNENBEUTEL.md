# Prompts für den Runenbeutel und die legendären Skins (Stand 18.12.2026)

Geliefert und eingebaut: Paket 1 (Beutel, 18.12.2026) , alle 27 Skins (Helden und Tiere) und die Runentafeln (Paket 4, `node tools/zerschneide.mjs runentafeln`) (19.12.2026). Neue Skins: Bilder nach assets/roh/ und assets/roh/ui/ legen, dann `node tools/bilder.mjs skins` und `node tools/zerschneide.mjs skins`. Ein Skin lässt die normale Figur
in seiner Farbe leuchten. Sobald Bilder da sind, baue ich sie ein; jeder Skin zeigt dann sein eigenes Aussehen.

**Wichtig:** Ein Skin ist eine **andere Rüstung oder Kleidung**, nicht nur eine andere Farbe. Gesicht, Haare, Körper, Größe und
die Posen bleiben gleich, damit man die Figur sofort wiedererkennt und die Bilder in die Spielfelder passen.

| Paket | Wofür | Bilder |
|---|---|---|
| 1. Beutel | Der Runenbeutel zu und offen (Fenster beim Öffnen) | 2 |
| 2. Helden-Skins | 15 Skins, je Held drei: Bild, Laufen, zwei Kampfbögen | je Skin 4 |
| 3. Tier-Skins | 12 Skins, je Tier zwei: Symbol, Laufen | je Skin 2 |

Am besten zuerst Paket 1 und **einen** Helden-Skin bestellen und prüfen, dann den Rest.

**So heißen die Dateien:** wie die normalen Bilder in `assets/roh/`, nur mit der Skin-id statt des Namens.
Beispiel: `figur-borga.png` wird zu `figur-borga-glutschmied.png`, `ui/laufen-borga.png` zu `ui/laufen-borga-glutschmied.png`.

## Paket 1: Der Runenbeutel

```text
Create 2 separate PNG images for a fantasy RPG for children aged 10 to 12, each 1024 x 1024 pixels with a fully TRANSPARENT background.

STYLE: exactly as in the repository SimFischer/Runenrucksack. Please open assets/roh/lager-truhe.png and assets/roh/ui/haendlerstand.png first and copy their look: hand-painted storybook gouache, fine dark outlines, warm colours, soft light from the upper left.

THE OBJECT: an old, round leather pouch, about as big as a loaf of bread, sitting on the ground, seen slightly from above. Worn brown leather with stitched seams and a small brass ring. Its neck is gathered with a braided cord. Five round stone beads hang on the cord, side by side, each carved with a simple straight-lined rune (no letters, no real alphabet). All five runes GLOW warm gold, as if lit from inside.

IMAGE 1: runenbeutel-zu.png. The pouch is closed, the cord tied in a knot. The five glowing runes are clearly visible at the front.
IMAGE 2: runenbeutel-auf.png. The same pouch, same size and position: the knot has come loose, the neck is open, and golden light and a few sparkles rise out of it. You cannot see what is inside.

No text, no shadow on the ground outside the pouch, nothing else in the picture.
```

## Paket 2: Helden-Skins (für jeden Skin ein eigener Auftrag)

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

| Skin-id | Name im Spiel |
|---|---|
| borga-glutschmied | Glutschmied-Rüstung |
| borga-bergkoenigin | Rüstung der Bergkönigin |
| borga-steinwacht | Rüstung der Steinwacht |
| eadrun-sonnenross | Rüstung der Sonnenreiter |
| eadrun-nachtreiterin | Rüstung der Nachtreiterin |
| eadrun-sturmkriegerin | Gewand der Sturmkriegerin |
| faelith-mondsilber | Mondsilber-Gewand |
| faelith-herbstlaub | Gewand aus Herbstlaub |
| faelith-sternenbogen | Umhang der Sternenschützin |
| theron-sternwacht | Rüstung der Sternwacht |
| theron-koenigsgarde | Rüstung der Königsgarde |
| theron-schattenhauptmann | Mantel des Schattenhauptmanns |
| ysolde-lichtritterin | Rüstung der Lichtritterin |
| ysolde-drachenritterin | Rüstung der Drachenritterin |
| ysolde-frostritterin | Rüstung der Frostritterin |

- **borga, borga-glutschmied** (Glutschmied-Rüstung): Heavy dwarven forge armour of blackened iron plates with glowing orange-red rune lines like embers, a leather smith apron over it, a big hammer with a glowing head, small sparks around her.
- **borga, borga-bergkoenigin** (Rüstung der Bergkönigin): A dwarven PARADE armour: polished silver plates with gold trim, a helmet shaped like a small crown, a long red velvet cape with fur collar, a ceremonial axe with gems.
- **borga, borga-steinwacht** (Rüstung der Steinwacht): Armour of the deep stone guard: slate-grey stone-like plates, moss and small glowing green crystals on the shoulders, a hooded cloak of dark green, a heavy stone-headed hammer.
- **eadrun, eadrun-sonnenross** (Rüstung der Sonnenreiter): PARADE armour of the golden riders: polished gold and white scale armour, a winged golden helmet, a sunrise-red cape, a sun emblem (a simple circle with rays) on her round shield.
- **eadrun, eadrun-nachtreiterin** (Rüstung der Nachtreiterin): A NIGHT rider: black and dark-blue leather armour with silver studs, a deep hood, a dark blue cloak with a silver crescent moon clasp, a dark spear with a silver tip.
- **eadrun, eadrun-sturmkriegerin** (Gewand der Sturmkriegerin): A wild WARRIOR of the first riders: a grey wolf-fur cloak, leather and iron armour, blue war paint stripes on her cheeks, extra braids with bone beads, a horned leather helmet.
- **faelith, faelith-mondsilber** (Mondsilber-Gewand): An elegant elven gown-armour woven from moonlight: silver-blue cloth, fine silver leaf-shaped plates, a long flowing silver cloak, a silver bow with pale blue light.
- **faelith, faelith-herbstlaub** (Gewand aus Herbstlaub): A forest ranger in AUTUMN colours: a red-gold hooded cloak made of overlapping leaves, brown leather armour, a quiver with red feathers, a wooden bow with leaf carvings.
- **faelith, faelith-sternenbogen** (Umhang der Sternenschützin): A deep night-blue cloak covered with glowing star constellations, a dark blue bodice with silver stars, a bow that glows faintly white, small starlight sparkles.
- **theron, theron-sternwacht** (Rüstung der Sternwacht): Old guard armour: deep night-blue plates with small silver stars, a tall silver helmet crest, a dark blue cape, a silver-hilted sword.
- **theron, theron-koenigsgarde** (Rüstung der Königsgarde): PARADE armour of the royal guard: shining red-lacquered and gold plates, a helmet with a tall red-and-white feather plume, a white tabard with a gold crown sign, a gold-hilted sword.
- **theron, theron-schattenhauptmann** (Mantel des Schattenhauptmanns): A SHADOW captain: black leather armour, a deep hood that hides the upper face only partly (face still recognisable), a long dark tattered cloak, two short dark blades.
- **ysolde, ysolde-lichtritterin** (Rüstung der Lichtritterin): Shining white enamel and gold knight armour, a white cape with golden border, a golden sword, a soft halo of light around her.
- **ysolde, ysolde-drachenritterin** (Rüstung der Drachenritterin): A dragon knight: armour of overlapping red dragon scales, a helmet shaped like a dragon head (face visible), small wing shapes on the shoulders, a sword with a flame-shaped blade.
- **ysolde, ysolde-frostritterin** (Rüstung der Frostritterin): A frost knight: ice-blue plates covered with white frost patterns, a thick white fur cloak, small icicles on the shoulders, a sword of pale blue ice-steel.

## Paket 3: Tier-Skins

Für jedes Tier braucht es zwei Bilder:

| Datei | Wie die Vorlage |
|---|---|
| `begleiter-<skin>.png` | das Tier in `assets/roh/begleiter.webp` (Symbol, einzeln) |
| `ui/laufen-tier-<skin>.png` | `assets/roh/ui/laufen-tier-<tier>.png` |

```text
Redraw ONE companion animal of my fantasy RPG for children aged 10 to 12 in a rare, legendary form. It must clearly be the SAME animal: same face, body shape, size and poses as in the original files. Its outfit may change completely: new clothes, armour, hats or a new colour of fur or feathers, as described below.

STYLE AND LAYOUT: exactly as in the repository SimFischer/Runenrucksack. Please open the original files first and copy them exactly: same canvas size, same grid, same poses in the same order, facing right, fully TRANSPARENT background, no lines between the cells:
- the <TIER> in assets/roh/begleiter.webp → begleiter-<SKIN>.png (one single animal, 512 x 512)
- assets/roh/ui/laufen-tier-<TIER>.png → ui/laufen-tier-<SKIN>.png

THE LEGENDARY FORM: <BESCHREIBUNG>
Precious and rare, with a soft glow, still readable at small size. No text.
```

Einsetzen:

| Skin-id | Name im Spiel |
|---|---|
| eule-schneerune | Schneeeule mit Runenfedern |
| eule-sternenhut | Eule mit Sternenhut |
| igel-kristall | Kristall-Igel |
| igel-ritter | Igel-Ritter |
| pony-silbermaehne | Pony mit Silbermähne |
| pony-schlachtross | Gepanzertes Schlachtpony |
| fuchs-glut | Glutfuchs |
| fuchs-wanderer | Wanderfuchs |
| rabe-sturm | Sturmrabe |
| rabe-bote | Königlicher Botenrabe |
| falke-gold | Goldfalke |
| falke-waechter | Wächterfalke |

- **eule, eule-schneerune** (Schneeeule mit Runenfedern): A snow-white owl (keep the glasses); small runes glow pale blue in its feathers.
- **eule, eule-sternenhut** (Eule mit Sternenhut): The owl wears a tall pointed wizard hat with golden stars and a small purple wizard cape (keep the glasses).
- **igel, igel-kristall** (Kristall-Igel): Its spines are clear, pale blue rock crystal that sparkles; it wears a small miner lamp instead of the acorn helmet.
- **igel, igel-ritter** (Igel-Ritter): A tiny knight: a small iron helmet with a red feather, a round shield made of a nut shell, a short red cape, a little wooden sword.
- **pony, pony-silbermaehne** (Pony mit Silbermähne): A mane and tail like liquid silver, a white-and-silver saddle cloth, small sparks at the hooves.
- **pony, pony-schlachtross** (Gepanzertes Schlachtpony): A war pony in full HORSE ARMOUR (barding): a steel head plate (chanfron), a chain-mail neck guard, steel plates on the chest, a red-and-gold caparison cloth with the riders' horse sign.
- **fuchs, fuchs-glut** (Glutfuchs): Fur that glows like the embers of a campfire, orange-red with a few floating sparks, the green scarf turned into a scarf of flames.
- **fuchs, fuchs-wanderer** (Wanderfuchs): A travelling fox: a brown hooded travel cloak, a wide-brimmed hat with a feather, a tiny backpack with a rolled blanket and a walking stick.
- **rabe, rabe-sturm** (Sturmrabe): Deep violet-black feathers with tiny crackling lightning along the wings, storm-grey eyes.
- **rabe, rabe-bote** (Königlicher Botenrabe): A royal messenger: a small red cape with gold trim, a leather letter bag with a wax seal, a tiny golden ring on one leg.
- **falke, falke-gold** (Goldfalke): Golden feathers like on an old royal banner, a warm glow, a golden leather cap.
- **falke, falke-waechter** (Wächterfalke): A guardian falcon: a leather hood with silver rivets, a small leather breastplate, silver guards on the front of the wings.

## Paket 4: Runentafeln (die verdeckten Fundstücke im Beutel)

Fünf Bilder, eines pro Seltenheit. Sie bilden die Rückseite der drei verdeckten Karten. Das Kind tippt sie an, sie drehen sich um und zeigen den Gegenstand oder den Skin.
Format: Hochformat 4:5 (zum Beispiel 800 × 1000 px), PNG mit durchsichtigem Hintergrund, die Tafel füllt das Bild fast ganz aus.
Dateinamen: `assets/roh/ui/runentafel-gewoehnlich.png`, `-selten.png`, `-episch.png`, `-legendaer.png`, `-skin.png`

Gemeinsamer Teil für alle fünf:
> A small carved stone tablet, slightly rounded rectangle, portrait orientation, seen straight from the front, fantasy storybook style matching a hand-painted leather rune pouch with grey rune stones and glowing amber runes. A single large rune is carved in the centre. A thin braided cord from the pouch is knotted around the top edge. Soft magical glow around the edges in the colour named below. No text, no letters, no numbers. Transparent background, no shadow on the ground.

Pro Seltenheit anhängen:
- gewöhnlich: `Plain grey river stone, rune glows faint warm white, almost no aura.`
- selten: `Blue-grey slate, rune and edge glow bright sky blue, a few small blue sparks.`
- episch: `Dark violet amethyst stone, rune and edge glow purple, small floating purple motes.`
- legendär: `Polished stone with gold inlay along the border, rune and edge glow golden orange, strong golden light rays.`
- skin: `Pearl-white moonstone with a silver rim, rune shimmers in shifting rainbow colours, sparkling stars around it, the most magical of all five.`

## Paket 5: Satzzauber-Posen (Tier-Skins und neuer Adler)

Im Satzzauber springen die Tiere mit vier Posen ins Bild: steht, greift an, hilft (heilt oder schützt), wird getroffen.
Bisher gibt es diese Posen nur in der normalen Gestalt. Mit diesen Bildern erscheint im Satzzauber der Skin, den das Kind trägt.
Einbauen: Bilder nach `assets/roh/ui/` legen, dann `node tools/zerschneide.mjs skins`.

### 5a: Die 12 Tier-Skins (je Skin ein Auftrag)

| Datei | Wie die Vorlage |
|---|---|
| `ui/helfer-<skin>.png` | das Tier in `assets/roh/ui/helfer-2.png` (Rabe, Falke, Eule, Pony) oder `helfer-1.png` (Fuchs, Igel): **eine** Reihe mit vier Posen |

```text
Redraw ONE row of my fantasy RPG for children aged 10 to 12: the <TIER> in its rare, legendary form <SKIN>. It must clearly be the SAME animal with the SAME four poses as in the original row: 1 stands calmly, 2 attacks, 3 helps (heals or protects), 4 is hit. Only the outfit changes, exactly as in its legendary form (see assets/ui/begleiter/<SKIN>.webp and assets/ui/laufen/tier-<SKIN>.webp in the repository SimFischer/Runenrucksack).

STYLE AND LAYOUT: exactly as in assets/roh/ui/helfer-1.png and helfer-2.png in the repository: same drawing style, same size of the animal, four poses side by side in ONE row (1600 x 512, each pose 400 x 512), facing right, fully TRANSPARENT background, no lines between the cells. No text.

POSE 3 (helps): the animal stays calm and friendly; soft golden light or small glowing runes float around it. NO single wing, paw or arm raised forward or upward.
```

Für `<SKIN>` und `<TIER>` dieselbe Liste wie in Paket 3. Die Beschreibung der Gestalt steht dort auch.

### 5b: Neuer Adler (wichtig)

Beim Helfen hebt der Adler bisher **einen einzelnen Flügel schräg nach vorn oben**. Das kann an einen verbotenen Gruß erinnern.
Bis das neue Bild da ist, zeigt das Spiel stattdessen die ruhige Standpose (`ERSATZ` in `js/posen.js`). Nach dem Einbau dort den Eintrag löschen.

| Datei | Wie die Vorlage |
|---|---|
| `ui/helfer-adler.png` | der Adler in `assets/roh/ui/helfer-3.png`: **eine** Reihe mit vier Posen |

```text
Redraw ONE row of my fantasy RPG for children aged 10 to 12: the eagle from assets/roh/ui/helfer-3.png (repository SimFischer/Runenrucksack). Keep poses 1, 2 and 4 exactly as they are. Only replace POSE 3 (the eagle helps: heals or protects).

NEW POSE 3: the eagle sits upright with BOTH wings spread wide and low to the sides, like a protective shelter, symmetrical, wing tips pointing down and outwards. A soft golden shield of light glows in front of its chest. Head slightly lowered, calm and kind.
IMPORTANT: NO single wing raised forward or upward, no gesture that looks like a raised arm or a salute.

STYLE AND LAYOUT: same drawing style, same size, four poses side by side in ONE row (1600 x 512, each pose 400 x 512), facing right, fully TRANSPARENT background, no lines between the cells. No text.
```
