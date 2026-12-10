# 3. Cloudflare D1: Datenbank anlegen

MusicWonder speichert Partys, Wünsche und Stimmen in **Cloudflare D1**, einer SQLite-Datenbank in der Cloud.

## Schritte

1. Bei [dash.cloudflare.com](https://dash.cloudflare.com) anmelden.
2. In der linken Leiste **Storage & Databases → D1 SQL Database** öffnen.
   - Die Datenbank liegt *nicht* unter „Workers & Pages“, sondern unter „Storage & Databases“.
3. Auf **Create** (bzw. *Create database*) klicken.
4. Als Namen `musicwonder` eintragen und mit **Create** anlegen.

Fertig. Tabellen musst du **nicht** selbst anlegen: Die App erstellt sie beim ersten Aufruf automatisch und bringt sie bei späteren Versionen selbst auf den neuesten Stand.

## Gut zu wissen

- **Speicherort:** Cloudflare schlägt eine Region vor. Für eine Party in Europa passt „Western Europe“ oder die automatische Auswahl.
- **Daten ansehen:** In der Datenbank unter **Console** kannst du SQL-Befehle ausführen, zum Beispiel:
  ```sql
  SELECT code, name, ended FROM parties ORDER BY created_at DESC;
  ```
- **Sicherung:** D1 bietet unter **Time Travel** eine Wiederherstellung auf einen früheren Zeitpunkt. Bevor du größere Änderungen am Code einspielst, lohnt sich ein Blick, wie weit sie zurückreicht.

## Datenbank-Schema (zur Info)

| Tabelle | Inhalt |
|---|---|
| `parties` | Party mit Code, Name, Wünsche an/aus, beendet, Wunsch-Limit |
| `wishes` | Wunsch mit Titel, Interpret, Album, Cover, Status (`open`, `queued`, `played`, `rejected`) und anonymer Gerätekennung |
| `votes` | Stimme: Wunsch + Gerätekennung |
| `meta` | Schema-Version (für automatische Aktualisierungen) |

## Weiter

→ [4. Cloudflare Pages: Webserver aufsetzen](04-Cloudflare-Pages-Projekt.md)
