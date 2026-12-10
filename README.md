# MusicWonder 🎧

Musikwunsch-Web-App für DJs: Gäste scannen auf der Party einen QR-Code, suchen ihren Lieblingssong und stimmen für die Wünsche der anderen ab. Der DJ sieht alle Wünsche nach Beliebtheit sortiert in einem Dashboard und entscheidet selbst, was er spielt.

- **Für Gäste ohne Hürden:** keine App, keine Anmeldung, nur QR-Code scannen
- **Partys mit eigenem Code:** Ohne Code kommt niemand an eine Wunschliste
- **Wünschen, Abstimmen, eigene Wünsche wieder entfernen**
- **DJ-Dashboard** mit den Reitern Offen, Eingeplant, Gespielt und Abgelehnt sowie einem QR-Poster pro Party
- **Songsuche** über Spotify, Deezer oder Apple (automatischer Wechsel, wenn eine Quelle ausfällt)
- **Kostenloser Betrieb** auf Cloudflare Pages mit einer D1-Datenbank, ohne Build-Schritt und ohne Framework

## Dokumentation

Die komplette Schritt-für-Schritt-Anleitung steht im **[Wiki](../../wiki)**. Die Wiki-Seiten liegen auch im Ordner [`docs/wiki`](docs/wiki).

| Thema | Seite |
|---|---|
| Überblick und Architektur | [Home](docs/wiki/Home.md) |
| Was du brauchst | [Voraussetzungen](docs/wiki/01-Voraussetzungen.md) |
| Code in dein GitHub-Konto holen | [Repository einrichten](docs/wiki/02-Repository-einrichten.md) |
| Datenbank anlegen | [Cloudflare D1](docs/wiki/03-Cloudflare-D1-Datenbank.md) |
| Webserver aufsetzen | [Cloudflare Pages](docs/wiki/04-Cloudflare-Pages-Projekt.md) |
| Passwort und Einstellungen | [Bindings und Secrets](docs/wiki/05-Bindings-und-Secrets.md) |
| Eigene Domain | [Domain verbinden](docs/wiki/06-Eigene-Domain.md) |
| Zuverlässige Songsuche | [Spotify-Suche](docs/wiki/07-Spotify-Suche.md) |
| Bedienung | [DJ-Dashboard](docs/wiki/08-Bedienung-DJ.md) · [Gästeseite](docs/wiki/09-Bedienung-Gaeste.md) |
| Für Entwickler | [Technik und API](docs/wiki/10-Technik-und-API.md) |
| Wenn etwas hakt | [Fehlerbehebung](docs/wiki/11-Fehlerbehebung.md) |
| Hintergrund | [Entscheidungen und Erkenntnisse](docs/wiki/12-Entscheidungen-und-Erkenntnisse.md) |
| Betrieb | [Sicherheit, Datenschutz, Empfehlungen](docs/wiki/13-Sicherheit-und-Empfehlungen.md) |

## Schnellstart

1. Repository forken
2. Bei Cloudflare eine D1-Datenbank anlegen
3. Ein Pages-Projekt mit dem Fork verbinden: Framework *None*, kein Build-Befehl, Ausgabeordner `public`
4. Im Pages-Projekt die Datenbank als `DB` binden und das Secret `DJ_PASSWORD` setzen
5. Neu deployen, `https://<projekt>.pages.dev/dj` öffnen, Party anlegen, QR-Poster ausdrucken

Optional: `SPOTIFY_CLIENT_ID` / `SPOTIFY_CLIENT_SECRET` für die Spotify-Suche und `SUPPORT_EMAIL` für eine Kontaktadresse auf der Gästeseite.

## Lizenz

MIT, siehe [LICENSE](LICENSE). Der QR-Code-Generator in `public/qrcode.js` stammt von Kazuhiko Arase (MIT-Lizenz).
