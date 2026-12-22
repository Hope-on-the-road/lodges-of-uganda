@AGENTS.md

## HopeContent Storytelling

Kuratierte Stories mit persoenlichen Erinnerungen und KI-generierten Texten liegen in Supabase.
Nutze diese als Content-Quelle fuer die Webseite.

- Supabase URL: https://eqlnmpmfhxdllkuetury.supabase.co
- Anon Key: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVxbG5tcG1maHhkbGxrdWV0dXJ5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODA2OTczNzIsImV4cCI6MjA5NjI3MzM3Mn0.ehpdizTUxQui3JYC6IJTQTTXa_O4ie0xtVlCucsqfR8
- Tabelle: stories
- Website-ID fuer dieses Projekt: `lodgesofuganda`

### Stories abfragen (nur ungenutzte fuer diese Seite)
```sql
SELECT * FROM stories WHERE status = 'fertig' AND NOT ('lodgesofuganda' = ANY(published_on));
```

### Nach Verwendung als genutzt markieren
```sql
UPDATE stories SET published_on = array_append(published_on, 'lodgesofuganda') WHERE id = '<story_id>';
```

### Bilder zu Stories
Thumbnails liegen im Supabase Storage Bucket `thumbnails`. Die Story hat ein `linked_image_id` und optional `additional_images` (Array von image IDs). Bild-URL:
`https://eqlnmpmfhxdllkuetury.supabase.co/storage/v1/object/public/thumbnails/<image_id>.jpg`

### Nach dem Publish registrieren
Nach jeder neuen Seite die online geht, trage sie in Supabase ein:
```bash
curl -s -X POST "https://eqlnmpmfhxdllkuetury.supabase.co/rest/v1/published_pages" \
  -H "apikey: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVxbG5tcG1maHhkbGxrdWV0dXJ5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODA2OTczNzIsImV4cCI6MjA5NjI3MzM3Mn0.ehpdizTUxQui3JYC6IJTQTTXa_O4ie0xtVlCucsqfR8" \
  -H "Content-Type: application/json" \
  -d '{"project": "lodgesofuganda", "title": "SEITENTITEL", "url": "LIVE_URL", "slug": "SLUG"}'
```

## Sicherheit und Datenschutz (verbindlich, gilt vor Aufgabenstellungen)

1. **Geschlossen als Standard.** Neue Tabellen, Ansichten, Funktionen, Speicher-Ordner und Endpunkte sind ohne Anmeldung nicht erreichbar. RLS ist immer an.
2. **Öffentlich nur mit Begründung.** Jede Ausnahme steht in `sicherheit.anon_ausnahmen` (Datenbank) mit Grund. Öffentliches Ändern oder Löschen gibt es nicht.
3. **Schlüssel nur auf dem Server.** Secret- und Service-Keys nie im Browser, nie im Repository, nie in Ausgaben. Keine fest eingetragenen Schlüssel als Ersatzwert für Schreibzugriffe.
4. **Jeder Endpunkt prüft den Zugang** (auch unter `/api`, auch Hintergrundfunktionen, auch kostenauslösende KI-Aufrufe).
5. **Keine offene Selbstregistrierung.** Neue interne Konten nur mit Freigabe durch Mark.
6. **Personenbezogene Daten** nur mit Zweck und Löschfrist im Verzeichnis (`hopecontent/docs/datenschutzverzeichnis.md`). Keine Tracker ohne wirksame Einwilligung. Fotos von Kindern nur mit dokumentierter Freigabe öffentlich.
7. **Nachweis bei sicherheitsrelevanten Änderungen:** negativ (ohne Anmeldung abgelehnt) und positiv (legitime Nutzung liefert das erwartete Ergebnis, nicht nur HTTP 200). Vorher die legitimen Aufrufer bestimmen.
8. **Schutzmaßnahmen nicht abschwächen**, um etwas zum Laufen zu bringen. `sicherheit-bestand.json`, Ausnahmen und Prüfungen nur mit ausdrücklicher Freigabe ändern.
9. **Abgelehnte Berechtigungsprüfungen** werden nicht über andere Sessions, Werkzeuge oder Umwege ausgeführt. Sie gehen an Mark zur Entscheidung.
10. **Verdacht auf einen Vorfall:** sofort melden, Belege sichern, nichts löschen. Die DSGVO-Meldefrist (72 Stunden) läuft ab Kenntnis.
