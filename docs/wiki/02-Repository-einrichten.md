# 2. Repository einrichten

Cloudflare baut die Website direkt aus einem GitHub-Repository. Du brauchst also eine eigene Kopie des Codes in deinem GitHub-Konto.

## Variante A: Fork (empfohlen)

1. Oben rechts auf der Projektseite auf **Fork** klicken.
2. Als Besitzer dein Konto wählen, Namen beibehalten oder ändern und auf **Create fork** klicken.

Dein Fork bleibt mit diesem Projekt verbunden. Über **Sync fork** holst du dir später Neuerungen.

## Variante B: Eigenes, privates Repository

Soll niemand sehen, dass du MusicWonder nutzt, oder möchtest du den Code frei verändern:

1. Auf github.com ein neues, **leeres** Repository anlegen, ohne README, `.gitignore` und Lizenz.
2. Den Code dieses Projekts hineinkopieren, zum Beispiel im Terminal:
   ```bash
   git clone https://github.com/<original-besitzer>/<repo>.git musicwonder
   cd musicwonder
   git remote set-url origin https://github.com/<dein-konto>/<dein-repo>.git
   git push -u origin main
   ```

## Aufbau des Repositorys

```
public/            Statische Seiten: Gästeseite, DJ-Dashboard, QR-Poster, CSS, JavaScript
functions/         Server-Funktionen (Cloudflare Pages Functions)
  api/             Schnittstelle für Gäste (state, wish, vote, unwish, search, config)
  api/dj/          Schnittstelle für den DJ (nur mit Passwort)
  p/[code].js      Liefert die Gästeseite unter /p/<CODE> aus
lib/db.js          Datenbank, Hilfsfunktionen, Schema
docs/wiki/         Diese Anleitung
```

**Wichtig:** Lege im Repository **keine** `wrangler.toml` an, solange du Datenbank und Secrets wie in dieser Anleitung in der Cloudflare-Oberfläche verwaltest. Liegt eine `wrangler.toml` im Repository, übernimmt Cloudflare die Einstellungen daraus, und die Bindings lassen sich in der Oberfläche nicht mehr bearbeiten.

## Weiter

→ [3. Cloudflare D1: Datenbank anlegen](03-Cloudflare-D1-Datenbank.md)
