# AI4REALNET – Prototypen zur Mensch-KI-Interaktion in der Bahndisposition

Dieses Repository enthält die Klick-Prototypen (React + Vite + Tailwind, erstellt mit Figma Make).
Jede Variante liegt vollständig in einem eigenen Ordner und wird unabhängig von den anderen gestartet.

| Ordner | Bedingung | Szenario |
| --- | --- | --- |
| `co-learning_door-blockage/` | Co-Learning-KI | Türstörung IC 815, Sektor Basel |
| `co-learning_snowstorm/` | Co-Learning-KI | Schneefall, Sektor Basel |
| `recommendation_door-blockage/` | Empfehlungsbasierte KI | Türstörung IC 815, Sektor Basel |
| `recommendation_snowstorm/` | Empfehlungsbasierte KI | Schneefall, Sektor Basel |

## Starten

Im Ordner der gewünschten Variante:

```
npm i
npm run dev
```

Die Ordner `.figma/` gehören zu Figma Make und sollten im Repository bleiben.

## Ablauf der Varianten

**Empfehlungsbasiert:** Einführung → Überwachung der Streckenkarte → KI-Empfehlung mit drei Optionen → Entscheidung → Konsequenz.

**Co-Learning:** Einführung → Überwachung der Streckenkarte → Zielauswahl → KI-Interaktion → Entscheidung → Konsequenz → Reflexion → Sandbox.

## Neue Variante hinzufügen

Den Figma-Export vollständig in einen neuen Ordner auf oberster Ebene entpacken
(Schema `<bedingung>_<szenario>/`) und die Tabelle oben ergänzen. `node_modules` nicht hochladen.
