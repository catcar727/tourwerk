#!/bin/bash
# Tourwerk-APK ohne Gradle bauen:  ./build.sh <Version> <versionCode>
# Braucht: Android-SDK (build-tools + android.jar) unter $SDK, JDK 17, Keystore unter $KS (liegt NICHT im Repo).
set -e
V=${1:?Version fehlt, z. B. 3.7}; C=${2:?versionCode fehlt, z. B. 37}
R=$(cd "$(dirname "$0")" && pwd); A=$R/android; B=$R/build
SDK=${SDK:-/home/claude/apk/sdk}; KS=${KS:-/home/claude/keys/tourwerk.jks}
export PATH=$SDK/android-16:$PATH; AJ=$SDK/android-34/android.jar
grep -q "const APP_VER='$V';" $A/assets/app.js || { echo "APP_VER in app.js ist nicht $V"; exit 1; }
rm -rf $B; mkdir -p $B/gen $B/cls $B/dex $R/apk
# Oberfläche in den Build-Ordner kopieren und dort den Routing-Schlüssel einsetzen (Datei $ORSKEY, liegt NICHT im Repo)
cp -r $A/assets $B/assets; ORSKEY=${ORSKEY:-/home/claude/keys/ors.key}
if [ -f "$ORSKEY" ]; then K=$(tr -d '\n\r ' < "$ORSKEY"); grep -q "^const ORS_DEFAULT='';" $B/assets/app.js || { echo "ORS_DEFAULT nicht gefunden"; exit 1; }
  sed -i "s|^const ORS_DEFAULT='';|const ORS_DEFAULT='$K';|" $B/assets/app.js; echo "Routing-Schlüssel eingesetzt"; else echo "Kein Routing-Schlüssel (Datei $ORSKEY fehlt)"; fi
sed -i "s/android:versionCode=\"[0-9]*\" android:versionName=\"[0-9.]*\"/android:versionCode=\"$C\" android:versionName=\"$V\"/" $A/AndroidManifest.xml
aapt2 compile --dir $A/res -o $B/res.zip
aapt2 link -o $B/base.apk -I $AJ --manifest $A/AndroidManifest.xml --java $B/gen --auto-add-overlay -A $B/assets $B/res.zip --min-sdk-version 26 --target-sdk-version 36 --version-code $C --version-name $V
javac -source 17 -target 17 -XDstringConcat=inline -Xlint:-options -cp $AJ -d $B/cls $(find $B/gen $A/src -name '*.java') 2>&1 | grep -v "^Note\|Picked up" || true
d8 --release --min-api 26 --lib $AJ --output $B/dex $(find $B/cls -name '*.class') 2>&1 | grep -v "Picked up" || true
[ -f $B/dex/classes.dex ] || { echo "Kompilieren fehlgeschlagen"; exit 1; }
cp $B/base.apk $B/un.apk; (cd $B/dex && zip -q -u ../un.apk classes.dex)
zipalign -f -p 4 $B/un.apk $B/al.apk
O=$R/apk/tourwerk-$V-release.apk
apksigner sign --ks $KS --ks-key-alias tourwerk --ks-pass pass:tourwerk --key-pass pass:tourwerk --out $O $B/al.apk 2>&1 | grep -v "Picked up" || true
rm -f $O.idsig
apksigner verify -v $O 2>&1 | grep -v "Picked up" | head -4
ls -la $O; sha256sum $O
