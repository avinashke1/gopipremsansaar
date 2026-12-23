# Gopi Prem Sansaar — mobile app (frontend preview)

Expo SDK 58 · React Native 0.88 · Expo Router · TypeScript. One codebase for Android and iOS.

All catalogue data is **synthetic DEMO data** (`src/data/catalog.ts`), served through `src/services/api.ts`,
which is the only file to change when the NestJS backend arrives. Payments, WhatsApp, courier tracking and
sign-in are clearly labelled demo/mock in the UI.

## Run on a phone during development

```bash
npm install
npx expo start          # scan the QR with Expo Go (Android) or the Camera app (iOS)
```

## Build an installable Android APK (no Play Store needed)

Needs a full JDK 17 (javac), not just a JRE. On this machine: `~/.jdks/jdk-17*`.

```bash
export ANDROID_HOME=~/Android/Sdk JAVA_HOME=$(ls -d ~/.jdks/jdk-17*)
npx expo prebuild --platform android --clean
cd android && ./gradlew assembleRelease -PreactNativeArchitectures=arm64-v8a,armeabi-v7a,x86_64
# → android/app/build/outputs/apk/release/app-release.apk
```

First build takes ~15–25 min (native C++ for 3 CPU types); later builds reuse the cache. A copy is kept at
`dist/gopi-prem-sansaar-preview.apk` (gitignored, ~80 MB).

### Put it on an Android phone

- **Share the file:** send the APK by WhatsApp, Google Drive or USB, open it on the phone, allow
  "Install unknown apps" for that app when asked, then tap Install. Play Protect may warn that the app is
  unrecognised; choose "Install anyway".
- **USB:** turn on Developer options → USB debugging, plug in, then `~/Android/Sdk/platform-tools/adb install -r dist/gopi-prem-sansaar-preview.apk`.
- To update, install the new APK over the old one; on-device demo data is kept.

The release APK is signed with the debug key: fine for sharing with testers, not for the Play Store.
For store builds use `npx eas-cli@latest build -p android` (AAB) and `-p ios` (needs an Apple developer account).

## Checks

```bash
npx tsc --noEmit && npx expo lint && node src/lib/pricing.test.ts
```

## Where things live

| Path | What |
| --- | --- |
| `src/app/` | Screens (file-based routes). `(tabs)/` holds Sansaar (`home`), Care, Jhula and Cart, on a floating dock. |
| `src/theme.ts` | Care, Jhula and Sansaar palettes, type roles, spacing, radius, elevation. See `MOBILE-DESIGN.md`. |
| `src/config/store.ts` | Store name, support contacts, origin PIN, shipping rates, GST mode, merchant QR. |
| `src/lib/pricing.ts` | Paise-based quote: discount, taxable value, CGST/SGST vs IGST, zone shipping. |
| `src/components/Jhula.tsx`, `Packshot.tsx`, `Motif.tsx` | Drawn demo swings and packs (placeholders for photos), brand mark. |
| `src/store/app.ts` | On-device state (cart, wishlist, addresses, demo orders). |
