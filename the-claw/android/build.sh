#!/usr/bin/env bash
# Builds the Android app: android/build.sh <keystore> [out.apk]
# Needs Node, a JDK, and these Ubuntu packages: aapt apksigner zipalign dalvik-exchange
# It does not need Android Studio.
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd); game=$(dirname "$here")
key=$(realpath "${1:?Give the path of the signing key. See android/README.md.}"); out=$(realpath -m "${2:-$game/dist/the-claw.apk}")
[ -f "$key" ] || { echo "No signing key at $key" >&2; exit 1; }
work=$(mktemp -d); trap 'rm -rf "$work"' EXIT

# The Android 10 class library, from Maven Central. It is only used to compile, and it is not in the app.
v=10-robolectric-5803371; sha=a0ad701eedd47bdaefbac1c2cc80dd400c0adea3cccd8a3ad286f79da1ca294c
sdk=${XDG_CACHE_HOME:-$HOME/.cache}/the-claw/android-all-$v.jar; mkdir -p "$(dirname "$sdk")"
[ -f "$sdk" ] || { curl -fsSL -o "$sdk.part" "https://repo1.maven.org/maven2/org/robolectric/android-all/$v/android-all-$v.jar"; mv "$sdk.part" "$sdk"; }
echo "$sha  $sdk" | sha256sum -c --quiet

(cd "$game" && node tools/build.js)
mkdir -p "$work"/{assets,gen,classes}
node "$here/page.mjs" "$game/dist/index.html" "$work/assets/index.html"

# Android only installs an update with a higher code. Minutes since 1970 always go up.
aapt package -f -m -J "$work/gen" -M "$here/AndroidManifest.xml" -S "$here/res" -A "$work/assets" -I "$sdk" \
  --min-sdk-version 26 --target-sdk-version 35 --version-code $(($(date +%s) / 60)) --version-name "$(date -u +%Y.%m.%d)" -0 arsc -F "$work/app.apk"
javac -nowarn -Xlint:-options --release 8 -classpath "$sdk" -d "$work/classes" $(find "$here/src" "$work/gen" -name '*.java')
dalvik-exchange --dex --min-sdk-version=26 --output="$work/classes.dex" "$work/classes"
(cd "$work" && aapt add app.apk classes.dex >/dev/null)
zipalign -f 4 "$work/app.apk" "$work/aligned.apk"
mkdir -p "$(dirname "$out")"
apksigner sign --ks "$key" --ks-pass "pass:${CLAW_KEY_PASS:-the-claw}" --min-sdk-version 26 --out "$work/signed.apk" "$work/aligned.apk"
apksigner verify --min-sdk-version 26 "$work/signed.apk"
cp "$work/signed.apk" "$out"; echo "$out $(du -h "$out" | cut -f1)"
