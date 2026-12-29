#!/usr/bin/env bash
# Baut Tourwerk ohne Gradle: ./build.sh play|direkt   Ergebnis in build/
#   play   = signiertes AAB für Google Play (nur interner Test), dazu dieselbe Fassung als APK zum Testen
#   direkt = letzte APK über GitHub mit Umzugshinweis, eingefroren bei 3.14 (44)
# Nötig: ANDROID_JAR (platforms/android-37.0/android.jar), BUILD_TOOLS (ab 36.1.0), BUNDLETOOL (bundletool-all 1.18.3, nur play),
#        TOURWERK_KEYSTORE und KS_PASS (Alias tourwerk), ORSKEY (Datei mit dem Schlüssel für die Routenplanung).
#        Schlüssel und Passwort gehören nicht ins Repo. OHNE_ROUTING=1 baut zum Testen ohne Routing-Schlüssel.
set -euo pipefail
F=${1:?play oder direkt}; cd "$(dirname "$0")"
: "${ANDROID_JAR:?}" "${BUILD_TOOLS:?}" "${TOURWERK_KEYSTORE:?}" "${KS_PASS:?}"; export KS_PASS
BT=$BUILD_TOOLS; A=android
case $F in
  # Versionscode bei Google Play: 100000 + Haupt * 1000 + Neben (3.14 = 103014), immer über dem der Direkt-Fassung
  play) VN=$(tr -d '[:space:]' < version.txt); VC=$((100000 + ${VN%%.*} * 1000 + ${VN#*.})) ;;
  direkt) VN=3.14; VC=44 ;;
  *) echo "play oder direkt"; exit 1 ;;
esac
grep -q "^const APP_VER='$VN';" $A/assets/app.js || { echo "APP_VER in app.js ist nicht $VN"; exit 1; }
O=build/$F; rm -rf "$O"; mkdir -p "$O"/{gen,cls,dex}
cp -r $A/assets "$O/assets"; cp $A/"$F"/assets/* "$O/assets/"
if [ -z "${OHNE_ROUTING:-}" ]; then
  K=$(tr -d '\n\r ' < "${ORSKEY:?Datei mit dem Routing-Schlüssel fehlt}"); [ -n "$K" ]
  grep -q "^const ORS_DEFAULT='';" "$O/assets/app.js"; sed -i "s|^const ORS_DEFAULT='';|const ORS_DEFAULT='$K';|" "$O/assets/app.js"
fi
if [ "$F" = direkt ]; then sed -e "/DIREKT-RECHTE/{r $A/direkt/rechte.xml
d}" -e "/DIREKT-TEILE/{r $A/direkt/teile.xml
d}" $A/AndroidManifest.xml > "$O/AndroidManifest.xml"; else sed '/<!-- DIREKT-/d' $A/AndroidManifest.xml > "$O/AndroidManifest.xml"; fi
"$BT/aapt2" compile --dir $A/res -o "$O/res.zip"
LINK=(-I "$ANDROID_JAR" --manifest "$O/AndroidManifest.xml" "$O/res.zip" -A "$O/assets" --min-sdk-version 26 --target-sdk-version 36 --version-code $VC --version-name "$VN" --no-version-vectors)
"$BT/aapt2" link -o "$O/raw.apk" --java "$O/gen" "${LINK[@]}"
javac --release 17 -XDstringConcat=inline -Xlint:-options -cp "$ANDROID_JAR" -d "$O/cls" $(find $A/src "$A/$F/src" "$O/gen" -name '*.java')
"$BT/d8" --release --min-api 26 --lib "$ANDROID_JAR" --output "$O/dex" $(find "$O/cls" -name '*.class')
OUT=build/tourwerk-$VN-$F
(cd "$O/dex" && zip -q -u ../raw.apk classes.dex)
"$BT/zipalign" -f -p 4 "$O/raw.apk" "$O/al.apk"
"$BT/apksigner" sign --ks "$TOURWERK_KEYSTORE" --ks-key-alias tourwerk --ks-pass env:KS_PASS --v4-signing-enabled false --out "$OUT.apk" "$O/al.apk"
if [ "$F" = play ]; then
  "$BT/aapt2" link --proto-format -o "$O/proto.apk" "${LINK[@]}"
  mkdir "$O/base"; (cd "$O/base"; unzip -q ../proto.apk; mkdir manifest dex; mv AndroidManifest.xml manifest/; cp ../dex/classes.dex dex/; zip -qr ../base.zip manifest dex res assets resources.pb)
  rm -f "$OUT.aab"; java -jar "${BUNDLETOOL:?}" build-bundle --modules="$O/base.zip" --output="$OUT.aab"
  jarsigner -keystore "$TOURWERK_KEYSTORE" -storepass:env KS_PASS -sigalg SHA256withRSA -digestalg SHA-256 "$OUT.aab" tourwerk > /dev/null
  java -jar "$BUNDLETOOL" validate --bundle="$OUT.aab" > /dev/null
  # APK zum Testen aus dem AAB erzeugen, so wie Google Play es tut
  java -jar "$BUNDLETOOL" build-apks --bundle="$OUT.aab" --output="$O/t.apks" --mode=universal --aapt2="$BT/aapt2" --ks="$TOURWERK_KEYSTORE" --ks-key-alias=tourwerk --ks-pass="pass:$KS_PASS"
  unzip -qo "$O/t.apks" universal.apk -d "$O"; mv "$O/universal.apk" "$OUT.apk"
fi
"$BT/apksigner" verify --print-certs "$OUT.apk" | grep SHA-256; "$BT/aapt2" dump badging "$OUT.apk" | grep -E "^package|permission|Sdk"; sha256sum "$OUT".*
