# React Native (Expo) notes

## Quick start
npm install
npx expo start

For full native voice recognition support (recommended):
npx expo run:android
# or
npx expo run:ios

## Why a dev build for voice?
`@react-native-voice/voice` uses native speech APIs. Expo Go may not include this native module.
The app still works without it because you can type commands into the text box on the Home screen.

## Demo command
Voce, help me order my favourite food from Chowdeck
