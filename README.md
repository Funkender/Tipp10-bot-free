# Hans Dampf Arcade

Eine direkt kopierbare deutschsprachige Web-App mit `index.html` im Repository-Root, überarbeiteter Arcade und Hans Dampf als dialogfähigem Wikipedia-Chatbot. Die Seite benötigt für die Kernfunktionen keinen Build-Schritt und keine API-Schlüssel.

## Struktur

```text
.
├── index.html                 # bleibt bewusst im Root
├── games.html                 # Arcade-Übersicht
├── schlangeio.html            # mobiles Schlange.io
├── runner.html                # Cyber Runner bleibt erhalten
├── ttt.html                   # Tic-Tac-Toe mit Minimax-KI
├── viergewinnt.html           # Vier Gewinnt mit Alpha-Beta-KI
├── wordle.html                # Wordle mit fairer Coin-Bilanz
├── 2048.html                  # klassisches 2048 mit Touch-Steuerung
├── hansdampf.html             # Chatbot mit Kontext, Wiki-Quelle und Wetter
├── shop.html                  # Plus-, Premium- und Pro-Rang-Shop
├── server.js                  # optionaler Node-Server für Vorschau
├── package.json               # nur Node-Core, keine Abhängigkeiten
├── src/
│   ├── css/site.css           # bestehendes Portal-Design
│   ├── css/arcade.css         # Observatory-Design für Kernseiten
│   ├── css/arcade-overrides.css # Kartenraster der Arcade-Übersicht
│   ├── css/2048.css           # 2048-Brett und Kacheln
│   ├── css/shop.css           # Premium-Shop-Layout
│   └── js/
│       ├── site-ui.js         # Theme und Coin-Anzeige
│       ├── games/core.js      # gemeinsamer Spielstand
│       ├── games/ttt.js       # Tic-Tac-Toe-Regeln und KI
│       ├── games/connect4.js  # Vier-Gewinnt-Regeln und KI
│       ├── games/snake.js     # Schlange.io-Arena mit Bots und Boost
│       ├── games/2048.js      # 2048-Regeln und Touch-Swipe
│       ├── shop.js             # lokale Rang-Freischaltung
│       └── chat/chatbot.js     # Dialog, Wikipedia, Wetter und Quellen
├── public/assets/             # Brand- und Icon-Dateien
└── public/manus-routes.json   # Seitenmanifest für die Vorschau
```

## Lokal ansehen

Mit Node 18 oder neuer im Projektordner `npm start` ausführen und danach `http://localhost:3000` öffnen. Alternativ genügt für die statischen Seiten `python3 -m http.server 8000`; dann ist Hans Dampf ebenfalls nutzbar, solange der Browser Internetzugriff auf die Wikipedia-API hat.

## Spiele, Coins und Rang-Shop

Die Arcade enthält Schlange.io, Cyber Runner, Tic-Tac-Toe, Vier Gewinnt, Wordle, 2048 und den Hans-Dampf-Chatbot. Schlange.io läuft als kontinuierliche freie Arena ohne Raster mit Futter, KI-Bots, Kamera-Follow, Wrap-Around, Boost und Respawn-Button. Die vorhandenen SVG-Spielicons liegen unter `public/assets/icons/` und werden direkt in der Übersicht verwendet. Tic-Tac-Toe nutzt auf Schwer vollständiges Minimax; Vier Gewinnt verwendet Alpha-Beta-Suche und Brettbewertung. 2048 unterstützt Tastatur und Wischgesten auf Mobilgeräten.

Coins und Rang werden lokal im Browser gespeichert. Gewinne zahlen abhängig von Spiel und Schwierigkeit; Niederlagen und längere Spam-Serien haben spürbare Abzüge. Wordle nutzt ebenfalls reduzierte Belohnungen und eine Verluststrafe. Im Shop können Plus, Premium und Pro lokal freigeschaltet werden.

## Hans Dampf und Verlässlichkeit

Die Chatbot-Seite verwendet für Fakten standardmäßig die deutschsprachige Wikipedia-Suche, verlinkt die gefundene Seite und nutzt den letzten Themenkontext für kurze Rückfragen wie „mehr dazu“. Wetterfragen werden über Open-Meteo beantwortet; fehlt ein Ort, fragt Hans Dampf danach. Begrüßungen, Smalltalk, Witze und Rückfragen funktionieren lokal. Ohne Netzverbindung bleibt ein lokaler Gesprächs-Fallback aktiv. Eine Garantie für jede beliebige Frage kann kein statischer Client geben; für ein echtes LLM kann die Schnittstelle später serverseitig ergänzt werden, ohne geheime Schlüssel in HTML oder JavaScript zu legen.

## In dein leeres Repository übernehmen

Den kompletten Inhalt dieses Ordners hochladen. Wichtig ist, dass `index.html`, die anderen Root-HTML-Dateien sowie `src/` und `public/` auf derselben Ebene liegen. Danach funktionieren relative Links direkt auf GitHub Pages oder einem anderen statischen Hosting. `server.js` und `package.json` sind nur nötig, wenn du die Node-Vorschau verwenden möchtest.
