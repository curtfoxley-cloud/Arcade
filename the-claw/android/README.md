# The Claw for Android

A small Android app around the same page that `npm run build` makes. The page is inside the app. The app needs no internet, and its only permission is vibration. It runs on Android 8 and newer.

## Build

```
npm ci
sudo apt-get install aapt apksigner zipalign dalvik-exchange
android/build.sh <signing key> dist/the-claw.apk
```

You also need a JDK. You do not need Android Studio. The first build downloads the Android 10 class library from Maven Central, about 130 MB.

## The signing key

Android installs an update over the old app only when both have the same key. A different key means removing the app first, and that erases its save. **Keep the key out of this repository.** Curt's key is `the-claw/android/signing-key.keystore` in the project files. `CLAW_KEY_PASS` sets the password if a key does not use the default one.

## How it fits together

- `shell.js` runs before the game. It swaps `localStorage` for a file the app owns, and it tells the Back button what to do. It uses `theClaw.mode` and `theClaw.input.onAction` from `src/main.js`.
- The app is always sideways. To let it turn upright too, change `screenOrientation` in `AndroidManifest.xml` to `sensor`.
- `page.mjs` puts `shell.js` in the page and hides the Full screen button.
- `MainActivity.java` shows the page full screen. Do not use lambdas in it. The packaging tool cannot convert them.

The app and the web page keep separate saves.
