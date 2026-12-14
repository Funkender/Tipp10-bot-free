# Hans Dampf Arcade — Architektur und Design

## Ziel
Die Website bleibt eine statische, direkt herunterladbare Web-App mit `index.html` im Root. Gemeinsame Oberflächen- und Spiellogik liegt unter `src/`; unveränderliche Icons und Branding liegen unter `public/assets/`. Jede Root-HTML-Seite lädt nur noch relative, klar benannte Ressourcen.

## Designentscheidung
Drei mögliche Richtungen wurden geprüft: Neon Arcade (0,07), Paper Machine (0,06) und Midnight Observatory (0,07). Gewählt wurde **Midnight Observatory**: ruhige dunkle Flächen, kupferfarbene Signale und mintgrüne Statusfarben statt einer überladenen Arcade-Optik.

- **Design Movement:** kontrollierte Kontrollraum-/Observatoriums-Ästhetik mit ruhigen Flächen, feinen Messlinien und klaren Statussignalen.
- **Core Principles:** Fokus vor Dekoration; ein sichtbarer Status pro Ansicht; große Touch-Ziele; Informationen in kurzen, lesbaren Blöcken.
- **Color Philosophy:** Tiefes Blaugrün bildet einen ruhigen Hintergrund. Kupfer markiert Aktionen, Mint markiert Erfolg und Cyan markiert interaktive Spielzustände.
- **Layout Paradigm:** asymmetrische Split-Layouts, gestapelte Arbeitsbereiche und breite Spielflächen; die Arcade nutzt bewusst ein klares, responsives Kartenraster zur direkten Auswahl.
- **Signature Elements:** nummerierte Kicker, feine Messlinien und ein kupferner Aktivitätsindikator.
- **Interaction Philosophy:** Jede Ansicht zeigt zuerst „Was kann ich hier tun?“ und dann die nächste Aktion. Statusänderungen bleiben im Layout sichtbar statt in blockierenden Alerts.
- **Animation:** kurze 160–220-ms-Transitions, sanftes Board-Feedback, reduzierte Bewegung bei `prefers-reduced-motion`.
- **Typography System:** systemnahe Sans-Schrift für Lesbarkeit, `ui-monospace` für technische Statuswerte; starke, aber nicht riesige Überschriften.
- **Brand Essence:** Ein ruhiger deutschsprachiger Spiel- und Wissensraum für neugierige Menschen. Persönlich, taktisch, verlässlich.
- **Brand Voice:** direkt, freundlich, leicht norddeutsch. Beispiel: „Dein Zug. Ich rechne kurz.“ / „Dazu suche ich eine Quelle, statt zu raten.“
- **Wordmark & Logo:** ein kleines `H`-Monogramm in einer Messkapsel neben dem Namen Hans Dampf.
- **Signature Brand Color:** Kupfer `#d49a6a`.

## Laufzeit
Die Seite funktioniert ohne Build-Schritt als statische Website. Optional kann `node server.js` die Dateien ausliefern und den Platzhalter-Endpunkt `/api/chat` bereitstellen. Der Chatbot nutzt standardmäßig die deutschsprachige Wikipedia-Suche direkt im Browser und fällt bei Offline-Betrieb auf lokale Gesprächsantworten zurück.

## Module
- `src/js/site-ui.js`: Theme und gemeinsame Coin-Anzeige.
- `src/js/games/core.js`: gemeinsamer Spielstand und Statushelfer.
- `src/js/games/ttt.js`: Tic-Tac-Toe-Minimax-KI.
- `src/js/games/connect4.js`: Vier-Gewinnt-Minimax mit Alpha-Beta-Pruning und Bewertungsfunktion.
- `src/js/games/snake.js`: kontinuierliche Snake.io-ähnliche Arena mit freier Lenkrichtung, Bots, Futter, Kamera-Follow, Boost und Respawn.
- `src/js/games/2048.js`: lokales 2048 mit Tastatur, Wischgesten, Gewinn- und Verluststatus.
- `src/js/shop.js`: lokale Rang-Freischaltung für Plus, Premium und Pro.
- `src/js/chat/chatbot.js`: Gesprächskontext, Smalltalk, Wetter über Open-Meteo, Wikipedia-Suche und Quellenanzeige.

Cyber Runner bleibt als bestehende Root-Spielseite `runner.html` erhalten. Die Arcade nutzt die vorhandenen SVG-Icons unter `public/assets/icons/` direkt in den Spielkarten. Auf mobilen Breiten bleibt die Hauptnavigation horizontal erreichbar, während die Spielflächen auf einspaltige Layouts und größere Touch-Ziele wechseln.

## Verlässlichkeit
Hans Dampf behauptet bei unbekannten Fakten nichts als sicher. Faktische Antworten kommen aus der Wikipedia-Suche und erhalten eine Quelle. Für spätere LLM-Anbindung ist der Client vorbereitet, aber es werden keine privaten API-Schlüssel in den Browser ausgeliefert.
