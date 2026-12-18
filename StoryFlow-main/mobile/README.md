# StoryFlow Mobile

This folder contains the native mobile wrapper for StoryFlow using Capacitor.

## What it does

- wraps the live production app at `https://learning-english-two.vercel.app`
- gives you real Android and iPhone app projects
- enables store-style / native installation instead of relying only on browser PWA prompts

## Setup

From this folder:

```bash
npm install
npm run prepare:assets
npm run cap:add:android
npm run cap:add:ios
npm run cap:sync
```

## Open native projects

```bash
npm run cap:open:android
npm run cap:open:ios
```

## Build helpers

```bash
npm run build:android
npm run build:ios
npm run apk:debug
npm run install:android
```

## Notes

- Android one-tap install becomes possible by shipping an APK or Play Store build.
- iPhone one-tap install requires a real iOS app distributed through TestFlight or the App Store.
- This wrapper currently loads the live StoryFlow production site inside the native shell.
- A debug APK can be generated at `android/app/build/outputs/apk/debug/app-debug.apk`.
- A connected Android phone can install the built APK with `npm run install:android`.
- On this Mac, Android builds work with Homebrew `openjdk@21`.
- iOS still needs full Xcode selected with `xcode-select` before native builds/opening in Xcode are fully reliable.
