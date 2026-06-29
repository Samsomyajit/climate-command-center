# Mobile Builds

This app can be wrapped as native iOS and Android apps with Capacitor.

The frontend is bundled into the native app, but the Express API must be hosted separately for real mobile use. Do not put the OpenRouter API key in the mobile app. Keep it on the backend.

## Backend URL

Build the mobile frontend with a public backend API origin:

```bash
VITE_API_BASE_URL=https://your-api-domain.example.com npm run build
npm run mobile:sync
```

For local simulator testing, use a URL the simulator can reach:

- iOS simulator: usually `http://localhost:8787`
- Android emulator: usually `http://10.0.2.2:8787`
- physical devices: use the Mac LAN IP, for example `http://192.168.1.23:8787`

## First-Time Platform Setup

```bash
npm run mobile:add:ios
npm run mobile:add:android
```

Then sync the web build into the native projects:

```bash
npm run mobile:sync
```

## Open Native Projects

```bash
npm run mobile:open:ios
npm run mobile:open:android
```

Use Xcode to produce an iOS archive. Use Android Studio or Gradle to produce an APK/AAB.

## Android Release APK

After syncing the web build:

```bash
export JAVA_HOME=/opt/homebrew/opt/openjdk@21/libexec/openjdk.jdk/Contents/Home
export ANDROID_HOME=/opt/homebrew/share/android-commandlinetools
export ANDROID_SDK_ROOT=$ANDROID_HOME
cd android
./gradlew assembleRelease
```

The generated file is:

```text
android/app/build/outputs/apk/release/app-release-unsigned.apk
```

This APK is a release build, but it is unsigned until a production keystore is configured. App stores and normal production distribution require signing.

This workspace also includes a locally generated release keystore under:

```text
android/keystore/climate-command-center-release.jks
```

That folder is ignored by git. Keep it backed up securely. Android updates must be signed with the same key.

The signed APK artifact produced in this session is:

```text
dist/mobile/climate-command-center-android-release-signed.apk
```

## iOS Release

iOS does not produce an APK. It produces an `.ipa` or an Xcode archive.

Requirements:

- Full Xcode installation selected with `xcode-select`
- Apple Developer account
- valid signing certificate and provisioning profile

Then open the native project and archive from Xcode:

```bash
npm run mobile:open:ios
```

## Android JDK Requirement

The generated Android project uses Android Gradle Plugin 8.13. Use JDK 17 or JDK 21 for Android builds.

If `./gradlew assembleDebug` fails with `Unsupported class file major version`, switch Java before building:

```bash
export JAVA_HOME=$(/usr/libexec/java_home -v 21)
cd android
./gradlew assembleDebug
```

If JDK 21 is not installed, install JDK 21 first, then rerun the command.

## Release Notes

For a downloadable production app, deploy the backend first, set `VITE_API_BASE_URL` to that backend, then build and sign the native projects. The app will not work as a standalone offline climate intelligence system because live feeds and LLM calls are intentionally server-side.
