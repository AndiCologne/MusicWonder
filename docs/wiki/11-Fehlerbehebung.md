# 11. Fehlerbehebung

Die folgenden Probleme sind beim Aufbau tatsächlich aufgetreten. Zu jedem stehen Ursache und Lösung.

## Deployments

### „Failed: unable to submit build job“

**Ursache:** Der Build-Dienst von Cloudflare ist gestört. Der Fehler passiert, bevor Cloudflare überhaupt etwas aus dem Repository liest, mit dem Code hat er nichts zu tun.

**Lösung:**
1. Auf [cloudflarestatus.com](https://www.cloudflarestatus.com) nach Störungen bei „Pages“ oder „Workers Builds“ schauen.
2. Später beim **obersten** Eintrag unter *Deployments* **Retry deployment** wählen.

Bis dahin bleibt die zuletzt erfolgreiche Version online.

### „Uploaded 0 files“ – und die Änderung fehlt trotzdem

**Ursache:** *Retry deployment* baut den Code-Stand genau **des Eintrags**, bei dem du es auswählst, nicht den neuesten Stand. Wer bei einem älteren Eintrag auf Retry tippt, veröffentlicht diese ältere Version erneut.

**Lösung:** Retry immer beim **obersten** Eintrag. „Uploaded 0 files“ allein ist dabei kein Fehler: Cloudflare lädt nur Dateien hoch, die es noch nicht kennt.

### Neues Deployment erfolgreich, aber die Hauptadresse zeigt den alten Stand

**Ursache:** Nach einem Retry eines älteren Deployments kann die Production-Adresse an diesem älteren Stand hängen bleiben.

**Lösung:**
1. *Deployments* öffnen.
2. Beim neuesten Deployment über die drei Punkte **„Rollback to this deployment“** wählen. Der Name klingt verwirrend, schaltet aber genau dieses Deployment live.

**Prüfen, welcher Stand live ist:** Jedes Deployment hat eine eigene Vorschau-Adresse (`https://<hash>.<projekt>.pages.dev`), auch zu sehen als „Cloudflare Pages“-Prüfung am Commit auf GitHub. Vergleiche die Vorschau mit der Hauptadresse.

### Im Assistenten steht „Deploy command: npx wrangler deploy“

**Ursache:** Du legst einen *Worker* statt eines *Pages*-Projekts an.

**Lösung:** Abbrechen und unter *Create application* ganz unten den Link „Looking to deploy Pages? Get started“ nehmen (siehe [Cloudflare Pages](04-Cloudflare-Pages-Projekt.md)).

## App

### Unter `/api/…` erscheint die Startseite statt einer Antwort

**Ursache:** Die Functions sind nicht (oder in einer älteren Version) aktiv. Für unbekannte Adressen liefert Cloudflare die Startseite aus.

**Lösung:** Prüfen, ob das letzte Deployment erfolgreich war und den aktuellen Code enthält. Der Ordner `functions/` muss im Hauptverzeichnis des Repositorys liegen.

### „Die Datenbank ist nicht verbunden“ / „Kein DJ-Passwort gesetzt“

**Lösung:** Binding `DB` bzw. Secret `DJ_PASSWORD` prüfen (Schreibweise!) und danach neu deployen (siehe [Bindings und Secrets](05-Bindings-und-Secrets.md)).

### Die Suche findet nichts oder meldet „Die Suche klappt gerade nicht“

**Ursache:** Deezer oder Apple haben das Limit für die geteilten Cloudflare-Adressen erreicht.

**Lösung:** [Spotify-Suche einrichten](07-Spotify-Suche.md). Prüfen mit `/api/search?q=queen`: Das Feld `source` zeigt, welche Quelle geantwortet hat.

### Änderungen sind auf dem Handy nicht zu sehen

**Lösung:** Den Browser-Tab schließen und die Seite neu öffnen. Am Mac zum Beispiel mit Cmd+Shift+R neu laden.

## Domain

### Custom Domain bleibt auf „Pending“ / „Verifying“

- CNAME beim DNS-Anbieter prüfen: Name nur `musik` (ohne Domain), Ziel exakt `<projekt>.pages.dev`.
- Gibt es für denselben Namen noch einen A- oder AAAA-Eintrag? Dann muss er weg.
- Geduld: Je nach Anbieter dauert die Übernahme bis zu einigen Stunden.

## Weiter

→ [12. Entscheidungen und Erkenntnisse](12-Entscheidungen-und-Erkenntnisse.md)
