# Tourwerk: Arbeitsregeln für Claude

## Updates: nur noch über Google Play (seit 29.12.2026)

Tourwerk (`de.hitzler.tourwerk`) ist zu Google Play umgezogen. Neue Versionen gehen in den **internen Test** und nicht mehr über GitHub.
Stand beim Umzug: 3.14 (103014).

**Nicht mehr machen**
- Keine neue Version über `latest.json`, `apk/` oder GitHub-Releases verteilen. Die Fassung `direkt` ist bei 3.14 (44) eingefroren. Kein eigener Play-Workflow in diesem Repo: Der Zugang zu Google Play besteht nur im Repo Play-Upload.
- Keinen eigenen Updater und keine Berechtigungen `REQUEST_INSTALL_PACKAGES`, `SYSTEM_ALERT_WINDOW` oder `USE_FULL_SCREEN_INTENT` in die Play-Fassung einbauen. Das gilt auch, wenn in einem älteren Chat noch ein Quellcode mit Updater liegt.
- Nie in einen anderen Track als „Interner Test“ veröffentlichen. Die App soll nie öffentlich werden.

**Neue Version herausbringen**
1. `version.txt` erhöhen (`3.15` ergibt Versionscode 103015) und Neuigkeiten unten in `NEWS` in `android/assets/app.js` ergänzen, dort auch `APP_VER` anheben.
2. AAB bauen: `LETZTES_AAB=<aab/tourwerk-….aab aus Play-Upload> ./build.sh play`. Die übrigen Variablen (Werkzeuge) stehen oben im Skript. Das AAB ist absichtlich **unsigniert**, ein Schlüssel oder das Laufwerk Z: wird nicht gebraucht.
3. Nicht mehr nachfragen: Chris hat am 30.12.2026 festgelegt, dass jede fertige Änderung ohne Rückfrage in den internen Test hochgeladen wird. Voraussetzung: Tests laufen durch. Danach Chris sagen, was hochgeladen wurde.
4. Im privaten Repo `catcar727/Play-Upload`: AAB nach `aab/` legen (altes AAB dieser App löschen), `freigaben/tourwerk.json` anpassen (`versionCode`, `name`, `notes`, `datei`, `sha256` und `"signieren": "tourwerk"`) und auf `main` bringen. Der Workflow `hochladen.yml` signiert das AAB und lädt es dann in den internen Test hoch.
5. Ergebnis des Workflows prüfen, erst dann als veröffentlicht melden.

Kein Schreibzugriff auf Play-Upload? Dann Chris das AAB mit Versionshinweisen geben und bitten, es im Claude-Projekt „Umzug Apps in PlayStore“ abzugeben. Dort wird es hochgeladen. Nicht auf GitHub-Updates ausweichen.

**Repo öffentlich lassen**, solange Nutzer noch die alte Fassung haben: Umzugshinweis (`latest.json`, `apk/`) lädt von hier.

**Routenplanung:** Der eingebaute Schlüssel für openrouteservice steht nicht im Repo. `build.sh` übernimmt ihn aus dem letzten AAB in Play-Upload (`LETZTES_AAB`). Ohne ihn fehlt den Nutzern die Routenplanung. Den Schlüssel nie ausgeben.

Schlüssel und Passwörter nie in ein Repo legen und nie in Texte schreiben. Den Signaturschlüssel nicht ersetzen: Er ist bei Google Play als App-Signaturschlüssel hinterlegt.
