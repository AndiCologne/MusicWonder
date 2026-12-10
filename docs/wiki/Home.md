# MusicWonder – Musikwünsche per QR-Code

MusicWonder ist eine kleine Web-App für DJs. Gäste scannen auf der Party einen QR-Code, suchen auf ihrem Smartphone ihren Lieblingssong und schicken ihn als Wunsch an den DJ. Für die Wünsche der anderen können sie abstimmen. Der DJ sieht alle Wünsche nach Beliebtheit sortiert und entscheidet selbst, was er spielt.

Das Projekt ist für Hobby-DJs gedacht und läuft kostenlos bei Cloudflare. Es gibt keinen eigenen Server, keinen Build-Schritt und kein Framework.

## Was die App kann

**Gäste**
- QR-Code scannen oder Party-Code eingeben, ohne App und ohne Anmeldung
- Song suchen (Spotify, Deezer oder Apple) und wünschen
- Für Wünsche anderer Gäste abstimmen
- Eigene Wünsche wieder entfernen, solange der DJ sie noch nicht eingeplant oder gespielt hat
- Sehen, welche Songs eingeplant sind und was zuletzt lief

**DJ**
- Mehrere Partys anlegen, jede mit eigenem Code und eigenem QR-Poster
- Wünsche nach Stimmen sortiert, aufgeteilt in die Reiter *Offen*, *Eingeplant*, *Gespielt* und *Abgelehnt*
- „Kopieren“ übernimmt „Interpret Titel“ in die Zwischenablage, zum Einfügen in djay, Apple Music oder Spotify
- Wünsche pausieren, Wunsch-Limit pro Gast, Party beenden, zurücksetzen oder löschen

## So hängt alles zusammen

```mermaid
flowchart LR
  G[📱 Gast<br/>scannt QR-Code] -->|HTTPS| P
  D[🎧 DJ<br/>Dashboard /dj] -->|HTTPS + Passwort| P
  subgraph Cloudflare
    P[Pages<br/>statische Seiten + Functions] --> DB[(D1-Datenbank)]
  end
  P -->|Songsuche| S[Spotify / Deezer / Apple]
  DNS[DNS-Anbieter<br/>CNAME musik.example.com] -.-> P
```

- **Cloudflare Pages** liefert die Seiten aus und führt die kleinen Server-Funktionen (Pages Functions) aus.
- **Cloudflare D1** ist die Datenbank (SQLite) für Partys, Wünsche und Stimmen.
- **Songsuche:** Der Server fragt Spotify, Deezer oder Apple. Fällt eine Quelle aus, nimmt er die nächste.
- **Eigene Domain (optional):** Ein CNAME-Eintrag beim DNS-Anbieter zeigt auf Cloudflare. Das TLS-Zertifikat stellt Cloudflare automatisch aus.

## Anleitung

Die Seiten bauen aufeinander auf. Für eine eigene Installation gehst du sie der Reihe nach durch, insgesamt dauert das etwa 30 bis 45 Minuten.

1. [Voraussetzungen](01-Voraussetzungen.md)
2. [Repository einrichten](02-Repository-einrichten.md)
3. [Cloudflare D1: Datenbank anlegen](03-Cloudflare-D1-Datenbank.md)
4. [Cloudflare Pages: Webserver aufsetzen](04-Cloudflare-Pages-Projekt.md)
5. [Bindings und Secrets](05-Bindings-und-Secrets.md)
6. [Eigene Domain verbinden](06-Eigene-Domain.md)
7. [Spotify-Suche einrichten](07-Spotify-Suche.md)
8. [Bedienung: DJ-Dashboard](08-Bedienung-DJ.md)
9. [Bedienung: Gästeseite](09-Bedienung-Gaeste.md)
10. [Technik und API](10-Technik-und-API.md)
11. [Fehlerbehebung](11-Fehlerbehebung.md)
12. [Entscheidungen und Erkenntnisse](12-Entscheidungen-und-Erkenntnisse.md)
13. [Sicherheit, Datenschutz und Empfehlungen](13-Sicherheit-und-Empfehlungen.md)

> In dieser Anleitung steht `musik.example.com` als Beispiel für deine eigene Adresse, `<projekt>.pages.dev` für die Cloudflare-Adresse deines Projekts und `support@example.com` für deine Kontaktadresse. Ersetze sie jeweils durch deine eigenen Werte.
