# 6. Eigene Domain verbinden

Ohne eigene Domain ist die App unter `https://<projekt>.pages.dev` erreichbar, das reicht völlig. Schöner auf dem QR-Poster ist eine eigene Adresse wie `musik.example.com`.

## Welcher Weg passt?

| Weg | Wann | Aufwand |
|---|---|---|
| **A: Subdomain per CNAME** (empfohlen) | Die Domain bleibt bei deinem bisherigen Anbieter, nur eine Subdomain wie `musik.` zeigt auf Cloudflare | gering |
| **B: Ganze Domain zu Cloudflare** | Du willst die Hauptdomain (`example.com` ohne Subdomain) nutzen oder das DNS komplett bei Cloudflare verwalten | höher, Nameserver-Umzug |

Für eine Subdomain muss die Domain **nicht** zu Cloudflare umziehen. Mail, andere Websites und DynDNS beim bisherigen Anbieter laufen unverändert weiter.

## Weg A: Subdomain per CNAME

### Schritt 1: Bei Cloudflare (zuerst!)

1. Pages-Projekt → **Custom domains → Set up a custom domain**.
2. `musik.example.com` eingeben und auf **Continue** klicken.
3. Cloudflare zeigt den nötigen DNS-Eintrag an, meistens:
   - Typ `CNAME`, Name `musik`, Ziel `<projekt>.pages.dev`
4. **Activate domain** klicken. Der Status steht jetzt auf *Pending* bzw. *Verifying*.

Erst in diesem Schritt erfährst du das genaue Ziel. Darum zuerst Cloudflare, dann der DNS-Anbieter.

### Schritt 2: Beim DNS-Anbieter

Beim Anbieter deiner Domain einen neuen DNS-Eintrag anlegen:

| Feld | Wert |
|---|---|
| Typ | `CNAME` |
| Name / Host / Alias | `musik` (nur die Subdomain, ohne `.example.com`) |
| Ziel / Wert | `<projekt>.pages.dev` (genau der Wert aus Cloudflare) |
| TTL | Standard |

Gibt es für `musik` schon einen anderen Eintrag (z. B. einen A-Eintrag), musst du ihn vorher löschen. Für denselben Namen darf neben einem CNAME kein weiterer Eintrag existieren.

### Schritt 3: Warten und prüfen

- Sobald Cloudflare den CNAME sieht, stellt es automatisch ein TLS-Zertifikat aus, und der Status wechselt auf **Active**. Das dauert meist ein paar Minuten, je nach Anbieter bis zu einigen Stunden.
- Danach ist die App unter `https://musik.example.com` erreichbar, das Dashboard unter `https://musik.example.com/dj`.
- Das QR-Poster verwendet immer die Adresse, unter der du es geöffnet hast. Öffne es also über die eigene Domain, bevor du es druckst.

## Weg B: Ganze Domain zu Cloudflare

1. In Cloudflare **Add a domain** wählen und dem Assistenten folgen. Cloudflare übernimmt die vorhandenen DNS-Einträge.
2. Beim Domain-Anbieter die **Nameserver** auf die beiden Cloudflare-Nameserver umstellen. Das geht nicht bei jedem Anbieter oder Tarif.
3. Danach im Pages-Projekt unter *Custom domains* die Domain hinzufügen. Cloudflare legt den DNS-Eintrag selbst an.

⚠️ Prüfe vor dem Umzug, dass alle bisherigen Einträge (Mail: MX, SPF, DKIM, andere Subdomains) bei Cloudflare angekommen sind, sonst fällt zum Beispiel deine Mail aus.

## Weiter

→ [7. Spotify-Suche einrichten](07-Spotify-Suche.md)
