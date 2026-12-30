# Satzzauber (gebaut, Version 46; gemalte Helfer seit Version 47)

Einmal pro Kampf (ab Tag 2) hält die Zeit an. Das Kind legt aus Karten einen Satz mit Verb an zweiter Stelle, und genau das passiert auf der Bühne.

- **Der Fall entscheidet:** „Den Ork beißt der Fuchs“ hilft. „Den Fuchs beißt der Ork“ ist ein richtiger Satz, hilft aber nicht.
- **Verben:** Angriff, Betäubung, Schutz, Heilung. Angriff und Betäubung brauchen „den Ork“, Schutz und Heilung „mich“.
- **Objekt voran** macht den Zauber um ein Viertel stärker. So üben die Kinder, nicht nur auf die Stellung zu achten.
- **Stufe 1:** Helfer mit „der“. **Stufe 2:** die, das, Plural (drei Helfer) und der Dativ als Falle. **Stufe 3:** Adjektive und „helfen“ mit „mir“.
- **Fehler:** eine Erklärung mit der Fall-Frage, ein zweiter Versuch mit halber Kraft, danach die Auflösung.
- Die Stufe folgt dem Thema „Die vier Fälle“. Schaltet die Lehrkraft das Thema aus, gibt es keinen Satzzauber.
- **Balance:** Gegner tragen 5 % mehr im Rucksack. Geprüft in `tests/satzzauber.test.mjs`.

Regeln: `js/satzzauber.js`, Bühne: `js/satzzauber-ui.js`. Zwölf Helfer mit je vier Posen (steht, greift an, hilft, wird getroffen) liegen als Streifen in `assets/ui/helfer/<id>.webp`,
zugeschnitten aus `assets/roh/ui/helfer-1.png` bis `-3.png` (`node tools/zerschneide.mjs helfer`, 512 Pixel je Pose; Größe auf der Bühne: `masse` in `js/satzzauber.js`). Elfe und Zauberer schießen aus der Ferne, Vögel kommen im Bogen von oben.
