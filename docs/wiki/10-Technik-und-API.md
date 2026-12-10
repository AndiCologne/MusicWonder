# 10. Technik und API

Diese Seite richtet sich an alle, die den Code verstehen oder erweitern möchten.

## Bausteine

| Teil | Technik |
|---|---|
| Frontend | Reines HTML, CSS und JavaScript ohne Framework und ohne Build-Schritt (`public/`) |
| Backend | Cloudflare Pages Functions (`functions/`), dateibasiertes Routing |
| Datenbank | Cloudflare D1 (SQLite), Zugriff über das Binding `DB` (`lib/db.js`) |
| QR-Code | `public/qrcode.js`, lokal erzeugt (Kazuhiko Arase, MIT), keine externe Bibliothek |
| Songsuche | `functions/api/search.js`: Spotify → Deezer → Apple, Ergebnis 1 Stunde im Cloudflare-Cache |

## Seiten

| Adresse | Datei | Inhalt |
|---|---|---|
| `/` | `public/index.html` | Eingabefeld für den Party-Code |
| `/p/<CODE>` | `functions/p/[code].js` → `public/index.html` | Gästeseite einer Party |
| `/dj` | `public/dj.html` | DJ-Dashboard |
| `/qr.html?p=<CODE>` | `public/qr.html` | QR-Code-Poster |

Die Gästeseite liest den Party-Code aus der Adresse (`/p/<CODE>` oder `?p=<CODE>`) und schickt ihn bei jeder Anfrage im Header `x-party` mit.

## Erkennung der Gäste

Beim ersten Besuch erzeugt der Browser eine zufällige **Gerätekennung** (UUID) und speichert sie im `localStorage`. Sie geht bei jeder Anfrage im Header `x-device` mit und dient für:

- Stimmen (eine pro Gerät und Wunsch)
- Wunsch-Limit pro Gast und Party
- „Eigene Wünsche“ entfernen

Es gibt keine Anmeldung und keine personenbezogenen Daten. Die Kennung ist kein Schutz gegen Missbrauch: Wer den Browser-Speicher löscht, bekommt eine neue.

## Schnittstelle (API)

### Für Gäste

Alle Anfragen brauchen den Header `x-device`, die mit Party zusätzlich `x-party: <CODE>`.

| Methode | Pfad | Body | Zweck |
|---|---|---|---|
| GET | `/api/state` | – | Partyname, Wünsche an/aus, Limit, eigene Wunschzahl, Wunschliste (eingeplant + offen), zuletzt gespielt |
| POST | `/api/wish` | `{ title, artist, album, artwork, duration }` | Song wünschen. Ist der Song schon gewünscht, zählt der Aufruf als Stimme |
| POST | `/api/vote` | `{ id }` | Stimme abgeben bzw. zurücknehmen |
| POST | `/api/unwish` | `{ id }` | Eigenen Wunsch entfernen (nur Status `open`) |
| GET | `/api/search?q=…` | – | Songsuche, Antwort `{ source, results: [{ id, title, artist, album, artwork, duration }] }` |
| GET | `/api/config` | – | `{ support_email }` aus der Variable `SUPPORT_EMAIL` |

### Für den DJ

Alle Anfragen brauchen den Header `x-dj-password`.

| Methode | Pfad | Zweck |
|---|---|---|
| GET | `/api/dj/parties` | Alle Partys mit Anzahl offener und aller Wünsche |
| GET | `/api/dj/state?party=<ID>` | Eine Party mit den Listen `open`, `queued`, `played`, `rejected` und der Zahl aktiver Gäste |
| POST | `/api/dj/action` | Aktionen, siehe unten |

Aktionen für `/api/dj/action` (Feld `action`):

| action | weitere Felder | Wirkung |
|---|---|---|
| `login` | – | Prüft nur das Passwort |
| `create_party` | `name`, `max_wishes` | Neue Party, Antwort enthält `id` und `code` |
| `settings` | `party`, `name?`, `open?`, `max_wishes?` | Party ändern |
| `end_party` | `party`, `ended` | Party beenden oder wieder öffnen |
| `reset` | `party` | Alle Wünsche und Stimmen der Party löschen |
| `delete_party` | `party` | Party samt Wünschen löschen |
| `status` | `party`, `id`, `status` | Wunsch auf `open`, `queued`, `played` oder `rejected` setzen |
| `delete` | `party`, `id` | Einzelnen Wunsch löschen |

## Wunsch-Status

```mermaid
stateDiagram-v2
  [*] --> open: Gast wünscht
  open --> queued: Einplanen
  open --> played: Gespielt
  open --> rejected: Ablehnen
  open --> [*]: Gast entfernt
  queued --> played: Gespielt
  queued --> open: Zurück in die Liste
  queued --> rejected: Ablehnen
  played --> open: Zurück in die Liste
  rejected --> open: Zurück in die Liste
```

## Gleicher Song, verschiedene Quellen

Ein Song gilt als derselbe Wunsch, wenn **Interpret und Titel** übereinstimmen. Die Funktion `songKey()` vereinheitlicht dafür beides: Kleinbuchstaben, ohne Akzente, ohne Zusätze in Klammern, ohne „- Remastered …“ und ohne „feat. …“, nur der erste Interpret. Sie steht identisch in `lib/db.js` und `public/app.js`.

## Datenbank-Schema und Aktualisierung

`lib/db.js` prüft beim ersten Zugriff die Schema-Version in der Tabelle `meta`:

| Version | Änderung |
|---|---|
| 1 | Erste Fassung ohne Partys (veraltet, wird beim Aktualisieren verworfen) |
| 2 | Partys mit Code |
| 3 | Zusätzliche Spalte `wishes.apple_url` (derzeit ungenutzt) |

⚠️ Setze `SCHEMA_VERSION` nie auf einen niedrigeren Wert zurück. Eine unbekannte oder alte Version führt dazu, dass die Tabellen neu angelegt werden und alle Daten verloren gehen. Neue Spalten immer per `ALTER TABLE` in einem eigenen Versionsschritt ergänzen.

## Lokal testen

Mit der Cloudflare-CLI Wrangler (Node.js nötig) läuft die App inklusive Functions und D1 auch auf dem eigenen Rechner:

```bash
npx wrangler pages dev public --d1 DB=musicwonder-local --binding DJ_PASSWORD=test
```

Danach `http://localhost:8788/dj` öffnen.

## Weiter

→ [11. Fehlerbehebung](11-Fehlerbehebung.md)
