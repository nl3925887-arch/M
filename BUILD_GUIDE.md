# Cloud Phone — how to get the app on your phone

This folder is the complete source code of **Cloud Phone** (an Expo / React Native app,
package id `com.owner.cloudphone`). It was not built into an installable file here: an
Android app has to be built and signed by a build service, and that build is yours, under
your own free Expo account.

You need a computer (Windows, macOS or Linux) with **Node.js 20 or newer**
(https://nodejs.org). No Android Studio, Java or Mac is needed.

## Android: get an installable APK (free)

1. Create a free account at https://expo.dev/signup.
2. Unzip this folder, open a terminal inside it, and run:

   ```bash
   npm install
   npm install -g eas-cli
   eas login
   eas init
   eas build --platform android --profile preview
   ```

   - `eas init` links the project to your account the first time; answer **Yes**.
   - When asked to generate a new Android keystore, answer **Yes**. Expo stores it for you,
     so every later build is signed with the same key and installs as an update.
3. The build runs in Expo's cloud. Free accounts wait in a low-priority queue, which at
   busy times can take over an hour. When it finishes, the terminal and the page on
   expo.dev show a link and a QR code. Open it on your Android phone, download the `.apk`
   and install it (allow "install unknown apps" for your browser when Android asks).

The free plan includes a limited number of builds per month (about 15 Android builds, see
https://expo.dev/pricing).

**Faster check first:** install **Expo Go** from the Play Store, run `npx expo start` in
the folder, and scan the QR code. The same app runs on your phone in seconds, without
waiting for a build.

## What the app needs from you

Cloud Phone is a remote-screen client. It does not include a server, GPU capacity or game
licenses. To get a working session you need:

- a **compatible, authorized cloud Android server with GPU acceleration** that you have
  access to, exposing an HTTPS `/health` endpoint and a stream page (default path
  `/stream`);
- a **properly licensed copy of PES/eFootball** installed on that server by you or your
  provider.

Open the **Connection** tab, enter the server address (and access token if your server
requires one), and tap **Connect**. The app makes a real HTTPS request to `/health` and
shows the actual result. If no server is configured or reachable, it says "No cloud
session" — it never fakes one.

## Settings you may need to fill in

- `app.json` → `name` (shown under the icon), `version`, and the icon files in
  `assets/images/`.
- `.env.example` → copy to `.env` and fill in `EXPO_PUBLIC_API_URL` only if you want a
  default server address baked in. Values in `.env` are bundled into the app and readable
  by anyone who has it: never put passwords or secret keys there.

## What was and was not checked

Checked before delivery: the code type-checks and the Android JavaScript bundle compiles.
Not checked: running on a real device. Test the installed app before sharing it, and report
anything that misbehaves together with a screenshot.
