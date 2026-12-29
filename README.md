# Tourwerk

Eigene Outdoor-App für Wandern, Rad und Laufen (Android, Paket `de.hitzler.tourwerk`).

Neue Versionen kommen nur noch über **Google Play** (interner Test, nur für Freunde und Familie). Ablauf: `CLAUDE.md`.

- `android/` – Quellcode: `assets/` (Oberfläche als HTML/CSS/JS in einer WebView), `src/` (Android-Hülle in Java), `res/`, `AndroidManifest.xml`
- `android/play/`, `android/direkt/` – Unterschiede der beiden Fassungen: Google Play und letzte Fassung über GitHub (mit Selbst-Update und Umzugshinweis)
- `build.sh` – baut ohne Gradle: `./build.sh play` oder `./build.sh direkt`
- `tools/umzugtest/` – prüft den Umstieg von der alten App im Emulator
- `apk/`, `latest.json` – alter Update-Weg, eingefroren bei 3.14
- `DATENSCHUTZ.md` – Datenschutzhinweis

Signaturschlüssel, Passwort und Routing-Schlüssel liegen bewusst nicht im Repo.
