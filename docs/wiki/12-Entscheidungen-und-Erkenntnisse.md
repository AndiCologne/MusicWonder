# 12. Entscheidungen und Erkenntnisse

Warum ist MusicWonder so gebaut, wie es ist? Hier stehen die wichtigsten Entscheidungen und die Sackgassen, die beim Aufbau ausprobiert wurden, damit niemand sie noch einmal gehen muss.

## Eigenbau statt fertigem Dienst

Es gibt fertige Musikwunsch-Apps. Die meisten sind aber nur eingeschränkt kostenlos, oder sie spielen die Musik selbst ab und passen damit nicht zu einer DJ-Software wie djay. MusicWonder ist bewusst klein gehalten und läuft dauerhaft kostenlos.

## Cloudflare Pages statt eigenem Server

- Kein Server, um den man sich kümmern muss, keine Updates, kein offener Port zu Hause
- Kostenlos, mit automatischem TLS-Zertifikat
- Deployments laufen automatisch aus GitHub
- Alternative wäre ein NAS mit Reverse Proxy und Let's Encrypt gewesen. Dann hinge die Party aber am eigenen Internetanschluss.

## Songsuche mit mehreren Quellen

Ursprünglich lief die Suche nur über Apple (iTunes Search API), weil der DJ mit Apple Music auflegte. Das hat nicht funktioniert:

- **Im Browser auf dem iPhone** lässt Safari die Anfrage an Apple aus einer fremden Seite nicht zu, weder per `fetch` noch als Skript (JSONP). Direkt in Safari aufgerufen funktioniert dieselbe Adresse.
- **Über den Cloudflare-Server** antwortet Apple mit „Rate limit exceeded“ bzw. HTTP 429. Apple begrenzt pro IP-Adresse, und Cloudflare teilt sich ausgehende Adressen mit sehr vielen anderen Diensten.

Deshalb fragt der Server heute nacheinander Spotify, Deezer und Apple. Nur wenn das scheitert, versucht der Browser des Gastes selbst Apple und Deezer.

## Direkter „In Apple Music öffnen“-Link: ausprobiert und verworfen

Ziel war ein Knopf im Dashboard, der einen Wunsch direkt in der Musik-App öffnet, um ihn dort einer Playlist hinzuzufügen.

**Was grundsätzlich funktioniert:** Ein Link im Format

```
https://music.apple.com/de/album/<album-name>/<album-id>?i=<song-id>
```

öffnet auf iPhone und Mac die Musik-App (nach einer Rückfrage), **wenn man direkt auf den Link tippt**. Setzt eine Seite dieselbe Adresse per Skript (z. B. nach einer Suche in einem neuen Tab), bleibt iOS im Browser.

**Woran es scheitert:** Für den Link braucht man Album- und Song-ID von Apple. Die lassen sich weder im iPhone-Browser noch über den Cloudflare-Server zuverlässig ermitteln (siehe oben). Weitere geprüfte Wege:

| Versuch | Ergebnis |
|---|---|
| Suchseiten-Link `music.apple.com/de/search?term=…` | Musik-App zeigte ein leeres Fenster bzw. stürzte ab |
| `music://`-Link | Bringt nichts, solange die Song-ID fehlt |
| Odesli/song.link-API (Spotify → Apple) | Seit 31.7.2026 abgeschaltet |
| Apple Music API (offiziell) | Braucht ein kostenpflichtiges Apple-Entwicklerkonto |

**Ergebnis:** Der Knopf **„Kopieren“** legt „Interpret Titel“ in die Zwischenablage, eingefügt wird dann in der Suche von djay, Apple Music oder Spotify. Das ist simpel und funktioniert überall.

**Mögliche Erweiterungen:**
- **Apple Music API** mit eigenem Entwicklerkonto: Damit ließen sich Songs sogar direkt in eine Playlist schreiben. Einschränkung: Die API kann Songs hinzufügen, aber **nicht wieder entfernen**. Deshalb sollte ein Song erst nach einem bewussten Tipp im Dashboard in die Playlist wandern, nicht automatisch bei jedem Wunsch.
- **Spotify:** djay unterstützt Spotify seit 2025 wieder. Da die Suche schon über Spotify läuft, wäre ein Link `https://open.spotify.com/track/<id>` ohne zusätzliche Abfrage möglich. Dafür müsste die Spotify-ID beim Wunsch gespeichert werden.

## Partys mit Code

Anfangs gab es nur eine einzige Wunschliste, die jeder mit der Adresse aufrufen konnte. Mit Party-Codes sieht nur, wer vor Ort den QR-Code scannt, und der DJ kann mehrere Veranstaltungen sauber trennen.

## Eigene Wünsche entfernen

Wunsch aus dem ersten Test mit Gästen: Ein Gast hatte sich vertippt und konnte den falschen Song nicht mehr loswerden. Gäste dürfen deshalb ihre eigenen Wünsche entfernen, aber nur solange der DJ sie nicht eingeplant oder gespielt hat. Dafür kam der Status **„eingeplant“** dazu.

## QR-Code ohne fremde Bibliothek

Der QR-Code wurde zuerst über eine Bibliothek von einem CDN erzeugt. Damit das Poster nicht von einem fremden Server abhängt, liegt der Generator jetzt im Projekt (`public/qrcode.js`).

## Weiter

→ [13. Sicherheit, Datenschutz und Empfehlungen](13-Sicherheit-und-Empfehlungen.md)
