# 1. Voraussetzungen

## Konten

| Konto | Wofür | Kosten |
|---|---|---|
| **GitHub** | Hier liegt der Code. Cloudflare holt ihn sich bei jeder Änderung automatisch. | kostenlos |
| **Cloudflare** | Webserver (Pages), Datenbank (D1), TLS-Zertifikat | kostenlos (Free-Plan) |
| **Domain** (optional) | Eigene Adresse wie `musik.example.com` statt `<projekt>.pages.dev` | je nach Anbieter, oft wenige Euro im Jahr |
| **Spotify Premium** (optional) | Zugang zur Spotify-Suche über eine Spotify-Entwickler-App | Premium-Abo |

**Tipp:** Bei Cloudflare kannst du dich direkt mit deinem GitHub-Konto anmelden. Dann musst du dir kein weiteres Passwort merken, und die Verbindung zum Repository ist schnell eingerichtet.

## Was du nicht brauchst

- **Keinen eigenen Server** und keinen Webspace: Cloudflare stellt Webserver und Datenbank.
- **Kein Node.js, npm oder Build-Werkzeug:** Die App besteht aus fertigen HTML-, CSS- und JavaScript-Dateien.
- **Keine Programmierkenntnisse** für die Installation. Alles passiert in der Weboberfläche von GitHub und Cloudflare.

## Grenzen des kostenlosen Plans

Für eine Party mit einigen Hundert Gästen reicht der Free-Plan von Cloudflare locker. Die genauen aktuellen Grenzen für Pages Functions (Anfragen pro Tag) und D1 (Speicher, Lese- und Schreibzugriffe) stehen in der Cloudflare-Dokumentation. Die App fragt pro geöffneter Gästeseite etwa alle fünf Sekunden den aktuellen Stand ab, das Dashboard alle vier Sekunden.

**Beispielrechnung:** 50 Gäste mit offener Seite über 4 Stunden ergeben rund 50 × 12 × 60 × 4 ≈ 144.000 Anfragen. Prüfe bei sehr großen Veranstaltungen die aktuellen Limits. Geschlossene oder gesperrte Handys fragen nicht ab, die Seite pausiert dann automatisch.

## Weiter

→ [2. Repository einrichten](02-Repository-einrichten.md)
