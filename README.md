# TestDaF Studio (Modular Edition)

Eine modulare, mobile-first Web-Applikation zur gezielten Vorbereitung auf den papierbasierten **TestDaF (TDN 4 / TDN 5)** — optimiert für das Hosting über **GitHub Pages**.

## Projektstruktur

```text
testdaf-studio/
├── index.html                    # Haupt-App-Shell & Modals
├── .nojekyll                     # Verhindert Jekyll-Verarbeitung auf GitHub Pages
├── manifest.json                 # PWA-Konfiguration ("Zum Home-Bildschirm")
├── sw.js                         # Service Worker für Offline-Caching
├── assets/                       # PWA-App-Icons (192px & 512px)
├── styles/
│   ├── base.css                  # Design-System, Mobile-Bottom-Bar & Logs-Konsole
│   ├── exam.css                  # Split-Pane Lesemodus, Antwortbogen & Wortschatz-UI
│   └── print.css                 # A4 2-Seiten Auto-Fit Drucklayout
└── src/
    ├── main.js                   # App-Initialisierung & Tab-Navigation
    ├── config/
    │   ├── models.js             # Gemini Free-Tier Modell-Fallback-Kette & Themen
    │   └── schemas.js            # Strikte JSON-Schemas & C1-Prompts
    ├── core/
    │   ├── store.js              # Reaktiver State-Store & localStorage-Persistenz
    │   ├── firebase.js           # Firebase Auth (Google/E-Mail) & Firestore Cloud-Sync
    │   ├── gemini-client.js      # Parallele API-Generierung, 503/429-Retry & Live-Logs
    │   └── print-engine.js       # 2-Seiten A4-Skalierung & Druckvorschau
    ├── modules/
    │   ├── leseverstehen.js      # Lesetext 1–3, Kompletter Modelltest (1–30) & Auswertung
    │   ├── wortschatz.js         # Anki SM-2 Karten, Clozemaster-Trainer & CSV-Export
    │   └── upcoming.js           # Roadmap & Redemittel für Schreiben, Hören & Sprechen
    └── data/
        ├── demo-exams.js         # Offline-Beispielprüfungen (Lesetext 1, 2 & 3)
        └── redemittel.js         # 24 kuratierte C1-Starterkarten
```

## Deployment auf GitHub Pages

1. Neues öffentliches Repository auf GitHub erstellen (z. B. `testdaf-studio`).
2. Alle Dateien aus diesem Ordner in das Stammverzeichnis (`root`) des Repos hochladen.
3. Im Repository unter **Settings → Pages → Build and deployment**:
   - **Source:** `Deploy from a branch`
   - **Branch:** `main` / `/ (root)` → **Save**.
4. Nach ca. 1 Minute ist die App unter `https://<dein-username>.github.io/testdaf-studio/` live.
