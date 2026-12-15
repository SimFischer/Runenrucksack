# Das Rätseltor der Zwergenmine

Am Morgen von Tag 7 steht die Klasse vor dem Tor der Zwergenmine. Auf der Steintafel stehen nacheinander drei Grammatikrätsel, auf dem Tor je drei Antworten.

- **Themen:** nur Themen, die die Lehrkraft eingeschaltet hat; die drei Rätsel kommen aus verschiedenen Themen. Sind zu wenige Themen an, fällt das Tor aus.
- **Wiederholung:** 37 Rätsel. Zuerst kommen die, die das Kind noch nicht hatte (`G.PROFIL.torGesehen`), danach die ältesten.
- **Fehler:** Nach dem ersten Fehler gibt es einen Tipp und einen zweiten Versuch. Danach steht die richtige Antwort mit dem Tipp da.
- **Lohn:** 2 Gold beim ersten, 1 Gold beim zweiten Versuch. Ab zwei gelösten Rätseln geht das Tor auf: 4 Gold dazu.
- **Anhalten:** Jede Antwort wird gespeichert (`run.tor`); „Zum Hauptmenü“ geht jederzeit.
- **Ausprobieren:** Lehrkraft-Bereich, „Minispiel ausprobieren“, „Rätseltor ausprobieren“.

Neue Rätsel kommen in `js/raetsel.js`: Thema, Rätsel (höchstens 110 Zeichen), drei Antworten (die erste ist richtig), Tipp. `tests/raetsel.test.mjs` prüft sie.
Bilder: `raetseltor-zu.png` und `raetseltor-offen.png` liegen genau übereinander, die Torflügel werden aus dem geschlossenen Bild ausgeschnitten und gedreht (`gestaltung.css`).
