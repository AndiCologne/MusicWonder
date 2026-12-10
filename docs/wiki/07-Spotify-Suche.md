# 7. Spotify-Suche einrichten (optional, empfohlen)

## Warum?

Die Songsuche fragt nacheinander mehrere Quellen und nimmt die erste, die antwortet:

1. **Spotify**, wenn Zugangsdaten hinterlegt sind
2. **Deezer**, ohne Schlüssel
3. **Apple (iTunes)**, ohne Schlüssel

Ohne Spotify läuft die Suche über Deezer. Das funktioniert, aber Deezer und Apple begrenzen ihre kostenlose Suche **pro IP-Adresse**. Cloudflare teilt sich ausgehende Adressen mit sehr vielen anderen Diensten, deshalb sind diese Grenzen manchmal schon erreicht, bevor deine Gäste überhaupt suchen. Bei Apple war das im Test praktisch immer der Fall (HTTP 429).

Spotify zählt dagegen **pro App**. Mit eigenen Zugangsdaten ist die Suche deshalb am zuverlässigsten.

## Spotify-App anlegen

1. [developer.spotify.com/dashboard](https://developer.spotify.com/dashboard) öffnen und mit deinem Spotify-Konto anmelden. Für Entwickler-Apps verlangt Spotify ein **Premium**-Konto. Beim ersten Mal musst du die Entwickler-Bedingungen akzeptieren und eventuell deine E-Mail-Adresse bestätigen.
2. **Create app** wählen und ausfüllen:
   - App name: z. B. `MusicWonder`
   - App description: z. B. `Songsuche für Musikwünsche`
   - Redirect URI: `https://musik.example.com/` eintragen und auf **Add** tippen. Das Feld ist Pflicht, wird für die Suche aber nicht genutzt.
   - Bei „Which API/SDKs are you planning to use?“: **Web API** ankreuzen
3. Den Bedingungen zustimmen und **Save** wählen.
4. In der App unter **Settings** die **Client ID** kopieren. Das **Client Secret** findest du unter *View client secret*.

## In Cloudflare hinterlegen

1. Pages-Projekt → **Settings → Variables and Secrets → Add**.
2. Type *Secret*, Name `SPOTIFY_CLIENT_ID`, Wert: Client ID.
3. Type *Secret*, Name `SPOTIFY_CLIENT_SECRET`, Wert: Client Secret.
4. Speichern und unter **Deployments** beim obersten Eintrag **Retry deployment** wählen.

⚠️ Das Client Secret gehört nur in Cloudflare. Nicht ins Repository, nicht in Chats, nicht in Screenshots.

## Testen

`https://<projekt>.pages.dev/api/search?q=queen` aufrufen:

- `"source":"spotify"` am Anfang → alles richtig.
- `"source":"deezer"` → Spotify hat nicht geklappt, meist wegen eines Tippfehlers im Namen der Secrets, eines Leerzeichens im Wert oder weil nicht neu deployt wurde. Die Suche funktioniert trotzdem, eben über Deezer.

## Gut zu wissen

- Spotify liefert pro Suche höchstens **10 Treffer** (Deezer bis zu 20). Für die Songsuche reicht das.
- Die Spotify-App bleibt im *Development Mode*. Das genügt, weil nur der Server sucht und sich keine Gäste bei Spotify anmelden.
- Läuft das Premium-Abo aus, scheitert der Spotify-Zugang. Die App wechselt dann automatisch zu Deezer.
- Suchergebnisse werden eine Stunde zwischengespeichert, das spart Anfragen.

## Weiter

→ [8. Bedienung: DJ-Dashboard](08-Bedienung-DJ.md)
