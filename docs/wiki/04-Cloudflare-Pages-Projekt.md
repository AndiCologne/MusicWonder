# 4. Cloudflare Pages: Webserver aufsetzen

**Cloudflare Pages** ist der Webserver. Es holt den Code aus deinem GitHub-Repository, liefert die Seiten aus und führt die Server-Funktionen im Ordner `functions/` aus. Bei jeder Änderung im Repository veröffentlicht Cloudflare automatisch die neue Version.

## Schritte

1. Im Cloudflare-Dashboard **Compute → Workers & Pages** öffnen und auf **Create application** klicken.
2. ⚠️ **Nicht** „From Git repository“, „Hello World“, „Template“ oder „Upload“ wählen. Diese Optionen legen einen *Worker* an, MusicWonder braucht aber ein *Pages*-Projekt.
   Ganz nach unten scrollen und den kleinen Link **„Looking to deploy Pages? Get started“** antippen.
3. **Import an existing Git repository** wählen.
4. Beim ersten Mal fragt Cloudflare nach Zugriff auf GitHub. Gib nur dein MusicWonder-Repository frei („Only select repositories“).
5. Repository auswählen und **Begin setup** klicken.
6. Einstellungen:

   | Feld | Wert |
   |---|---|
   | Project name | ein Name deiner Wahl, z. B. `meine-wunschliste` (daraus entsteht `meine-wunschliste.pages.dev`; ist der Name vergeben, hängt Cloudflare ein Kürzel an) |
   | Production branch | `main` |
   | Framework preset | **None** |
   | Build command | *leer lassen* |
   | Build output directory | **`public`** |

7. **Save and Deploy** klicken.

Nach etwa einer Minute erscheint **„Success! Your project is deployed to Region: Earth“**. Die Seite ist jetzt unter `https://<projekt>.pages.dev` erreichbar, funktioniert aber erst, wenn Datenbank und Passwort verbunden sind (nächster Schritt).

### Woran du erkennst, dass du versehentlich einen Worker anlegst

Siehst du ein Feld **„Deploy command“** mit `npx wrangler deploy`, bist du im Worker-Assistenten. Brich ab und nimm den Pages-Link aus Schritt 2.

## Automatische Deployments

- Jede Änderung im Branch `main` löst ein neues **Production-Deployment** aus.
- Jedes Deployment hat zusätzlich eine eigene Vorschau-Adresse wie `https://1a2b3c4d.<projekt>.pages.dev`. So kannst du alte und neue Version vergleichen.
- Den Verlauf siehst du im Pages-Projekt unter **Deployments**.

## Weiter

→ [5. Bindings und Secrets](05-Bindings-und-Secrets.md)
