# Prompts für die Artefakte (Stand 19.12.2026)

Geliefert und eingebaut: Paket 1 (Elemente), Paket 3 (Kampf und Rucksack) und Paket 4 (Grammatik und Gold), 19.12.2026. Es fehlt noch Paket 2.

Die 24 Artefakte (artefakte.json) zeigten bisher nur ein Symbol aus dem Spiel. Mit diesen Prompts entsteht für jedes ein eigenes,
gemaltes Bild. Es erscheint im Auswahlfenster (groß, im runden Medaillon) und klein im Info-Feld.

**So kommen die Bilder ins Spiel:** Jedes Bild als `assets/roh/ui/artefakt-<id>.png` ablegen (die id steht in der Tabelle),
dann `node tools/zerschneide.mjs artefakte` und `node tools/packen.mjs`. Fehlt ein Bild, bleibt das Symbol.

Am besten zuerst **Paket 1** bestellen und prüfen, ob Stil und Größe passen, dann den Rest.

## Für alle Bilder gleich (vor jeden Auftrag kopieren)

```text
Create separate PNG images for a fantasy RPG for children aged 10 to 12. Each image is 1024 x 1024 pixels with a fully TRANSPARENT background.

STYLE: exactly as in the repository SimFischer/Runenrucksack. Open assets/roh/ui/runenbeutel-zu.png and assets/roh/lager-truhe.png first and copy their look: hand-painted storybook gouache, fine dark outlines, warm colours, soft light from the upper left.

EACH IMAGE: one single magical treasure object (an "artefact"), centred, filling about 75 percent of the image, seen slightly from the front and above. It must be easy to recognise even when shown very small (about 30 pixels): a clear silhouette, few details, strong shapes. A soft magical glow around the object in its own colour is welcome.

Not allowed: text, letters, numbers, people, faces, hands, weapons pointed at the viewer, blood, skulls, any symbol of a real religion, country, army or political movement. No shadow on the ground, no background, no frame.
Name the files exactly as listed.
```

## Paket 1: Elemente (6 Bilder)

| Datei | Name im Spiel | Bild |
|---|---|---|
| artefakt-ewige-glut.png | Ewige Glut | A small iron brazier bowl on three short legs, holding a glowing ember that burns with a calm, never-ending orange flame. Warm orange glow. |
| artefakt-schlangenzahn.png | Schlangenzahn | A single curved, ivory-white snake fang hanging on a thin leather cord, a green drop of poison at its tip. Soft green glow. |
| artefakt-frostkrone.png | Frostkrone | A small crown made of clear blue ice crystals, with frost sparkles and a little snowflake pattern. Cold light-blue glow. |
| artefakt-donnerhorn.png | Donnerhorn | A curved hunting horn made of dark horn with silver bands, small yellow lightning sparks jumping around its opening. Yellow glow. |
| artefakt-drachenatem.png | Drachenatem | A small round glass bottle with a cork, filled with swirling orange fire and green smoke, a tiny dragon scale tied to its neck. Orange-green glow. |
| artefakt-feuervogelfeder.png | Feder des Feuervogels | One long, elegant feather in red, orange and gold, its tip glowing like a flame, little sparks floating up. Golden-red glow. |

## Paket 2: Schutz und Leben (6 Bilder)

| Datei | Name im Spiel | Bild |
|---|---|---|
| artefakt-turmschild.png | Turmschild der Zwerge | A tall, rectangular dwarven shield of dark wood and iron rivets, with a carved mountain pattern (no letters). Steel-blue glow. |
| artefakt-lebensquell.png | Quell des Lebens | A small stone bowl with a tiny spring of clear, sparkling water bubbling up, a few green leaves on its rim. Soft green-white glow. |
| artefakt-riesenguertel.png | Gürtel des Riesen | A huge, thick leather belt rolled into a loop, with a big round bronze buckle. Warm red glow. |
| artefakt-berserkerblut.png | Berserkerblut | A small red glass vial with a silver stopper, filled with a dark red glowing liquid that swirls like a storm. Deep red glow. (No blood drops, no wounds.) |
| artefakt-klee.png | Vierblättriger Klee | A four-leaf clover with a short stem, made of shining green enamel with a golden rim, like a jewel. Bright green glow. |
| artefakt-windstiefel.png | Windstiefel | A pair of light leather boots with small white feathered wings at the heels and swirls of wind around them. Pale blue-white glow. |

## Paket 3: Kampf und Rucksack (6 Bilder)

| Datei | Name im Spiel | Bild |
|---|---|---|
| artefakt-funke.png | Funke des Anfangs | A small round flint stone and a steel striker, a bright spark flying between them. Yellow-white glow. |
| artefakt-sippenbanner.png | Banner der Sippe | A small cloth banner on a short wooden pole, deep green with a golden border and a simple embroidered tree (no letters, no real coat of arms). Golden glow. |
| artefakt-waffenbrueder.png | Kette der Waffenbrüder | A short, heavy silver chain whose links are shaped like tiny crossed swords, lying in a loose curve. Silver glow. |
| artefakt-zwergenamboss.png | Amboss von Duramar | A small dark iron anvil with a golden rune-like line pattern on its side (decorative lines, no letters), a few orange sparks on top. Golden glow. |
| artefakt-zauberfaden.png | Zauberfaden | A wooden spool with shimmering silver-violet thread, one loose end of the thread curling through the air in a magic swirl. Violet glow. |
| artefakt-gelehrtenbrille.png | Brille des Gelehrten | Round old-fashioned reading glasses with thin golden frames, resting on a small closed book with a leather cover. Warm amber glow. |

## Paket 4: Grammatik und Gold (6 Bilder)

| Datei | Name im Spiel | Bild |
|---|---|---|
| artefakt-runenhammer.png | Hammer des Runenschmieds | A small smith's hammer with a dark wooden handle and a silver head, faint glowing lines on the head (decorative, no letters). Blue-white glow. |
| artefakt-siegelring.png | Siegelring | A heavy golden ring with a large flat red stone as a seal, a small blob of red sealing wax next to it. Red-golden glow. |
| artefakt-wortkrone.png | Krone der Wortschmiede | A slim silver crown whose points are shaped like quill pens, a tiny ink bottle beside it. Silver-violet glow. |
| artefakt-geldbeutel.png | Bodenloser Geldbeutel | A small green velvet coin purse with a golden clasp, golden coins spilling out of it and seeming to never end. Golden glow. |
| artefakt-zinsstein.png | Zinsstein der Zwerge | A smooth, round grey stone with a thin golden band around it, a small stack of gold coins leaning against it. Warm golden glow. |
| artefakt-gluckswuerfel.png | Glückswürfel | A single wooden die with rounded edges, its dots made of tiny golden studs, a little four-leaf sparkle above it. Golden-green glow. |
