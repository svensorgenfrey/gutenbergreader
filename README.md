# Gutenberg Reader

Eine passwortgeschützte Hörbibliothek für projekt-gutenberg.org.

![Screenshot von Gutenberg Reader](docs/gutenberg-reader_screenshot.png)

## Funktionen

- Globale Suche nach Titeln und Autoren
- Vorlesen mit Google Chirp 3 HD (Enceladus, Deutsch) und EPUB-Download
- Einstellbares Wiedergabetempo von 0,7× bis 1,3×, standardmäßig 0,9× und lokal im Browser gespeichert
- Hörliste und Wiedergabeposition in IndexedDB
- Lokaler Audiocache zur Vermeidung wiederholter API-Kosten
- Passwortschutz für Seiten und API-Routen

## Lokal prüfen

Node.js 20 oder neuer wird benötigt. Es gibt keine zusätzlichen npm-Abhängigkeiten.

```bash
node tests/password.mjs
node tests/search.mjs
node tests/key-diagnostics.mjs
node tests/library-state.mjs
node tests/audio-cache.mjs
node scripts/build.mjs
node --check dist/server/index.js
```

Der Build erzeugt einen Cloudflare-Worker unter `dist/server/index.js`. Die Tests benötigen keine echten Zugangsdaten.

## Deployment auf Sites

1. Repository auschecken und `node scripts/build.mjs` ausführen.
2. In Sites ein Projekt anlegen oder das bestehende Projekt öffnen. In `.openai/hosting.json` muss dessen `project_id` stehen. Die mitgelieferte ID gehört zur bestehenden Lesestimme-Site und muss für ein neues Projekt ersetzt werden.
3. In der Sites-Konfiguration unter Umgebungsvariablen zwei **Secrets** hinterlegen:
   - `LESSTIMME_PASSWORD` – Passwort für die Anmeldung
   - `GOOGLE_SERVICE_ACCOUNT_JSON` – vollständiger JSON-Schlüssel eines Google-Cloud-Dienstkontos
4. Den Quellcode über den Sites-Workflow synchronisieren, den Worker-Build zusammen mit `.openai/hosting.json` paketieren und die Version veröffentlichen. Nach Änderungen an Secrets erneut deployen.

Im Google-Cloud-Projekt die Cloud Text-to-Speech API aktivieren und die Abrechnung einrichten. Dem Dienstkonto bei Bedarf die Rolle „Service Usage Consumer“ (`roles/serviceusage.serviceUsageConsumer`) für das Abrechnungsprojekt geben. Den heruntergeladenen Dienstkontoschlüssel als einzeiligen JSON-Wert im Sites-Secret hinterlegen. Niemals den Schlüssel einchecken.

Der Worker liest beide Werte ausschließlich aus seiner Laufzeitumgebung. Fehlt das Passwort oder das Google-Dienstkonto, verweigert der jeweilige Dienst die Nutzung. Der Schlüssel wird nicht an den Browser ausgeliefert.

## Geheimnisse

`.gitignore` schließt `.env`, `.env.*`, `.dev.vars`, Schlüsseldateien und lokale Secret-Verzeichnisse aus. Echte Werte ausschließlich in der Sites-Secret-Verwaltung hinterlegen. Bereits früher eingecheckte Geheimnisse müssen separat aus der Git-Historie entfernt und rotiert werden.

## Lizenz

Dieses Projekt steht unter der [MIT-Lizenz](LICENSE).
