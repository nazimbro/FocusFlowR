# FocusFlow for Android
Developer: Nazim Uddin. https://nazim-uddin-portfolio.web.app/

## Requirements
Node.js 22 or newer, and a current Android Studio (Otter 2025.2.1 or newer) with its bundled JDK and SDK.

## Open the project
1. Unzip, then in this folder run `npm ci`
2. `npx cap sync android`
3. `npx cap open android` (or open the `android` folder in Android Studio)
4. Wait for Gradle sync (needs internet the first time), then Run on a phone or emulator

## Build a signed release APK
1. In Android Studio choose Build > Generate Signed App Bundle or APK
2. Select APK, then Next
3. Click Create new. Save the keystore outside this project, set passwords and an alias, and enter your name
4. Next, choose `release`, then Create
5. The APK is at `android/app/release/app-release.apk` (use "locate" in the notification)
6. Copy it to your phone and allow installation from that source

Back up the keystore and passwords. Updates must use the same key, or Android will refuse them and uninstalling would erase your data.

## Updates
Edit files in `www/`, run `npx cap sync android`, raise `versionCode` and `versionName` in `android/app/build.gradle`, and sign again with the same key.

## Behaviour on Android
- Enable Browser notifications in Settings to get alerts in the background. They use the system notification sound, and Do Not Disturb can silence them.
- The selected alarm sound plays when the app is running in front.
- The next session auto-starts when the app is active, not while Android has it suspended.
- Data is stored on the device. History from the website is not transferred.

## Build on GitHub
Push this folder's contents to a repository. Actions > Build APK produces the `FocusFlow-APK` artifact.
Without secrets it is a debug APK. For a signed release add the secrets `KEYSTORE_BASE64`, `KEYSTORE_PASSWORD`, `KEY_ALIAS` and `KEY_PASSWORD`.
