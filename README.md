# Tourwerk

Eigene Outdoor-App für Wandern, Rad und Laufen (Android, Paket `de.hitzler.tourwerk`).

- `apk/` – fertige, signierte APKs
- `latest.json` – aktuelle Version für die Update-Prüfung der App
- `android/` – Quellcode: `assets/` (Oberfläche als HTML/CSS/JS in einer WebView), `src/` (Android-Hülle in Java), `res/`, `AndroidManifest.xml`
- `build.sh` – baut die APK ohne Gradle: `./build.sh <Version> <versionCode>`

Der Signaturschlüssel liegt bewusst nicht im Repo.
