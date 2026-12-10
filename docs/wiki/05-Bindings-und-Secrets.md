# 5. Bindings und Secrets

Damit die App funktioniert, braucht das Pages-Projekt Zugriff auf die Datenbank und ein DJ-Passwort. Beides stellst du im Pages-Projekt ein, nicht im Code.

## Übersicht

| Name | Art | Pflicht | Zweck |
|---|---|---|---|
| `DB` | D1-Binding | **ja** | Verbindung zur Datenbank `musicwonder` |
| `DJ_PASSWORD` | Secret | **ja** | Passwort für das DJ-Dashboard |
| `SPOTIFY_CLIENT_ID` | Secret | nein | Spotify-Suche (siehe [Spotify-Suche](07-Spotify-Suche.md)) |
| `SPOTIFY_CLIENT_SECRET` | Secret | nein | Spotify-Suche |
| `SUPPORT_EMAIL` | Text-Variable | nein | Kontaktadresse ganz unten auf der Gästeseite („Probleme? …“) |

## Datenbank verbinden

1. Pages-Projekt öffnen → **Settings → Bindings → Add**.
2. **D1 database** wählen.
3. Variable name: **`DB`** (genau so, in Großbuchstaben).
4. D1 database: `musicwonder`.
5. **Save**.

## DJ-Passwort setzen

1. Pages-Projekt → **Settings → Variables and Secrets → Add**.
2. Type: **Secret**.
3. Variable name: **`DJ_PASSWORD`**.
4. Value: ein langes, eigenes Passwort (Empfehlung siehe unten).
5. **Save**.

## Optional: Support-Adresse

Soll auf der Gästeseite unten „Probleme? support@example.com“ stehen:

1. **Settings → Variables and Secrets → Add**.
2. Type: **Text**, Variable name: **`SUPPORT_EMAIL`**, Value: deine Adresse.

Ohne diese Variable bleibt der Fußbereich leer. Prüfe vorher, dass Mails an die Adresse wirklich ankommen.

## ⚠️ Danach neu deployen

Bindings und Variablen wirken erst ab dem **nächsten Deployment**:

1. Pages-Projekt → **Deployments**.
2. Beim **obersten** Eintrag über die drei Punkte **Retry deployment** wählen.

Wichtig: *Retry deployment* baut genau den Code-Stand **dieses** Eintrags neu. Nimm immer den obersten, sonst veröffentlichst du eine ältere Version (siehe [Fehlerbehebung](11-Fehlerbehebung.md)).

## Testen

- `https://<projekt>.pages.dev/dj` öffnen und mit dem Passwort anmelden. Die Partyliste erscheint.
- Fehlermeldung „Die Datenbank ist nicht verbunden (D1-Binding „DB“ fehlt)“ → Binding fehlt, falscher Name oder nicht neu deployt.
- Fehlermeldung „Kein DJ-Passwort gesetzt“ → `DJ_PASSWORD` fehlt oder nicht neu deployt.

## Empfehlungen

- **Passwort:** mindestens 16 Zeichen, zum Beispiel aus einem Passwort-Manager. Das Dashboard hat keine Sperre nach Fehlversuchen.
- **Production und Preview:** Cloudflare trennt Einstellungen für *Production* und *Preview*. Lege die Werte mindestens für *Production* an. Vorschau-Adressen einzelner Deployments funktionieren nur, wenn du die Werte auch für *Preview* setzt.

## Weiter

→ [6. Eigene Domain verbinden](06-Eigene-Domain.md)
