# 13. Sicherheit, Datenschutz und Empfehlungen

## Sicherheit

| Thema | Stand | Empfehlung |
|---|---|---|
| DJ-Zugang | Ein gemeinsames Passwort (`DJ_PASSWORD`), keine Sperre nach Fehlversuchen | Langes Passwort (16+ Zeichen) aus einem Passwort-Manager, nicht weitergeben |
| Passwort im Browser | Das Dashboard speichert das Passwort im `localStorage` des Geräts | Auf fremden Geräten nach der Party **Abmelden** tippen |
| Party-Codes | 6 zufällige Zeichen (ca. 887 Mio. Kombinationen) | Partys nach der Veranstaltung **beenden** |
| Gästeeingaben | Titel, Interpret usw. werden gekürzt und nur als Text angezeigt (kein HTML), Cover-Bilder nur von Apple, Spotify oder Deezer | – |
| Missbrauch | Wunsch-Limit pro Gerät; wer den Browser-Speicher löscht, kann es umgehen | Bei Bedarf Wünsche pausieren oder einzelne ablehnen |
| Secrets | Liegen nur in Cloudflare, nicht im Repository | Nie in den Code, in Chats oder Screenshots kopieren |
| TLS | Cloudflare stellt das Zertifikat automatisch aus | – |

## Datenschutz

MusicWonder kommt ohne personenbezogene Daten im engeren Sinn aus:

- keine Namen, E-Mail-Adressen oder Konten der Gäste
- keine Cookies; nur eine zufällige Gerätekennung im `localStorage` des Browsers
- gespeichert werden Songwünsche, Stimmen und die Gerätekennung

Trotzdem gilt:

- **Cloudflare** verarbeitet als Hoster technisch bedingt IP-Adressen (z. B. in Logs). Cloudflare bietet dafür eine Auftragsverarbeitungsvereinbarung (DPA).
- **Songsuche:** Suchbegriffe gehen über den Server an Spotify, Deezer oder Apple. Im Ausweichfall fragt der Browser des Gastes Apple bzw. Deezer direkt, dann sehen diese Dienste die IP-Adresse des Gastes.
- **Cover-Bilder** lädt der Browser direkt von Apple, Spotify oder Deezer.

**Empfehlung:** Betreibst du die App öffentlich unter eigener Domain, ergänze je nach Situation ein **Impressum** und einen **Datenschutzhinweis** (z. B. als Link im Fußbereich). Für eine private Feier im Freundeskreis ist das meist entspannter, im Zweifel lass dich beraten. Diese Anleitung ist keine Rechtsberatung.

**Aufräumen:** Lösche Partys, die du nicht mehr brauchst. Damit verschwinden auch Wünsche, Stimmen und Gerätekennungen.

## Betrieb: Checkliste vor der Party

- [ ] Party angelegt, Name passt
- [ ] QR-Poster über die eigene Domain geöffnet, ausgedruckt und mit dem eigenen Handy gescannt
- [ ] Einen Testwunsch abgegeben und im Dashboard gesehen, danach entfernt
- [ ] Suche geprüft (`/api/search?q=test` → `source` ist `spotify`)
- [ ] Dashboard auf dem DJ-Gerät angemeldet, Akku geladen
- [ ] WLAN bzw. Mobilfunk am Veranstaltungsort geprüft: Gäste brauchen Internet, ein Gäste-WLAN hilft
- [ ] Wunsch-Limit passend zur Gästezahl gewählt

## Nach der Party

- [ ] Party **beenden**
- [ ] Gespielte Wünsche bei Bedarf als Playlist nachpflegen (Reiter „Gespielt“, „Kopieren“)
- [ ] Party später **löschen**

## Weiterentwickeln

- Änderungen in einem eigenen Branch machen und die Vorschau-Adresse des Deployments testen, bevor sie in `main` landen
- Vor größeren Änderungen an der Datenbank die Hinweise in [Technik und API](10-Technik-und-API.md) zur Schema-Version beachten
- Ideen: Spotify-Link pro Wunsch, Anzeige für einen Beamer („Gleich läuft …“), Export der gespielten Songs als Liste

← [Zurück zur Startseite](Home.md)
