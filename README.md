# Voce

[![GitHub](https://img.shields.io/badge/GitHub-DOUGLASOFNIGERIA%2Fvoce-181717?logo=github)](https://github.com/DOUGLASOFNIGERIA/voce)
[![Portfolio](https://img.shields.io/badge/Portfolio-Afeez%20Moshood-22d3a7)](https://app-murex-alpha-26.vercel.app)

**Voce** is a voice-first mobile assistant that helps people get things done hands-free.  
Example command:

> "Voce, help me order my favourite food from Chowdeck."

This workspace contains **two complete implementations** of the same app:

- `react-native/` — React Native (Expo) app
- `flutter/` — Flutter app

Both deliver the full flow: onboarding -> permissions -> profile setup -> voice command -> intent handling -> order confirmation -> order status/history -> settings.

---

## What the app does

1. **Onboarding** introduces Voce and its purpose.
2. **Microphone permission** is requested so the app can listen for commands (with a typed-command fallback).
3. **Profile setup** captures the user's name and optional emergency contact.
4. **Home (voice hub)** listens for commands prefixed by the wake word **"voce"**.
5. **Intent parsing** understands requests like ordering a favourite meal from Chowdeck, showing favourites/history, or surfacing an emergency contact.
6. **Order flow** finds the user's default favourite meal, asks for confirmation, places a (simulated) Chowdeck order, and shows live-style tracking.
7. **History, favourites, settings** persist locally on device.

### The key demo command
Say or type:

`Voce, help me order my favourite food from Chowdeck`

Voce will:
- detect the wake word and intent,
- pick your default favourite (e.g. *Jollof Rice & Chicken — The Place*),
- ask you to confirm,
- place the order via the mock Chowdeck fulfilment service,
- speak back the confirmation and show an order status screen.

> **Note:** The Chowdeck ordering is a **mock/demo integration** (no real payment, no real dispatch). The service layer (`orderService` / `order_service.dart`) is isolated so a real Chowdeck API can be wired in later.

---

## React Native (Expo) app

### Stack
- Expo + React Native
- `@react-native-voice/voice` for speech-to-text
- `expo-speech` for text-to-speech
- React Navigation (native stack + bottom tabs)
- AsyncStorage for local persistence

### Project structure
```
react-native/
  App.js
  app.json
  package.json
  src/
    context/AppContext.js        # global state, persistence, command handling
    navigation/RootNavigator.js   # onboarding gate + tabs + stack
    screens/                     # Onboarding, Permissions, ProfileSetup, Home,
                                 # ConfirmOrder, OrderStatus, Favorites, History, Settings
    components/                  # PrimaryButton, OrderCard
    services/
      intentService.js           # wake-word + intent parsing
      orderService.js            # mock Chowdeck order placement
    theme/theme.js
    utils/constants.js
```

### Run it
```bash
cd react-native
npm install
npx expo start
```
Then press `a` for Android emulator/device, or `i` for iOS (macOS), or scan with Expo Go.

**Voice note:** `@react-native-voice/voice` requires a native build (Expo Go may not support it fully). For full voice support use a dev build:
```bash
npx expo run:android
# or
npx expo run:ios
```
Typed commands work everywhere as a fallback.

### Permissions
- Android: `RECORD_AUDIO` (declared in `app.json`)
- iOS: `NSMicrophoneUsageDescription`, `NSSpeechRecognitionUsageDescription` (declared in `app.json`)

---

## Flutter app

### Stack
- Flutter (Material 3)
- `speech_to_text` for speech-to-text
- `flutter_tts` for text-to-speech
- `provider` for state management
- `shared_preferences` for local persistence
- `permission_handler` for microphone permission

### Project structure
```
flutter/
  pubspec.yaml
  lib/
    main.dart                    # app entry, routes, onboarding gate, bottom nav shell
    providers/app_state.dart     # global state, persistence, command handling
    screens/                     # onboarding, permissions, profile_setup, home,
                                 # confirm_order, order_status, favorites, history, settings
    widgets/order_card.dart
    services/
      intent_service.dart        # wake-word + intent parsing
      order_service.dart         # mock Chowdeck order placement
    models/models.dart
    theme/app_theme.dart
```

### Run it
```bash
cd flutter
flutter pub get
flutter run
```

### Platform permission setup (required for real device builds)
**Android** (`android/app/src/main/AndroidManifest.xml`):
```xml
<uses-permission android:name="android.permission.RECORD_AUDIO"/>
<uses-permission android:name="android.permission.INTERNET"/>
```

**iOS** (`ios/Runner/Info.plist`):
```xml
<key>NSMicrophoneUsageDescription</key>
<string>Voce needs microphone access to hear your commands.</string>
<key>NSSpeechRecognitionUsageDescription</key>
<string>Voce uses speech recognition to understand your commands.</string>
```

> If you haven't generated the platform folders yet, run `flutter create .` inside `flutter/` first, then re-apply the permission entries above.

---

## Command / intent model

Both apps share the same intent logic (mirrored in JS and Dart):

| Example utterance | Intent | Action |
|---|---|---|
| "Voce, help me order my favourite food from Chowdeck" | `ORDER_FAVOURITE_FOOD` | Finds default favourite -> confirm -> place order |
| "Voce, order food" | `ORDER_FOOD` | Opens favourites to pick a meal |
| "Voce, what did I order last?" | `SHOW_HISTORY` | Opens history |
| "Voce, show my favourite meals" | `SHOW_FAVOURITES` | Opens favourites |
| "Voce, help me call my emergency contact" | `EMERGENCY_CONTACT` | Surfaces saved contact |
| "Hello Voce" | `GREETING` | Friendly response |

The wake word is **`voce`** (case-insensitive). Commands without the wake word are accepted but the app nudges the user to include it.

---

## End-to-end flow (maps to the acceptance criteria)

- **Onboarding to last end:** Onboarding -> Permissions -> Profile setup -> Home (voice) -> Confirm order -> Order placed/status -> History. Settings allows reset back to onboarding.
- **Speech processing:** microphone capture -> transcript -> wake-word/intent parse -> action dispatch -> spoken + on-screen response.
- **Order completion:** default favourite resolved -> confirmation screen -> mock Chowdeck placement -> persisted to history -> status/tracking screen.

---

## Production hardening (next steps)

- Replace `orderService` mock with real Chowdeck API (auth, cart, checkout, webhooks for status).
- Add real authentication (phone/OTP) and secure token storage.
- Add on-device wake-word detection ("always listening" for "Voce") with a background service.
- Add address/payment management and real order tracking updates (push notifications).
- Add accessibility pass (larger touch targets, screen-reader labels, high-contrast mode).
- Add analytics/crash reporting and error monitoring.
- Write unit tests for the intent parser and widget/integration tests for the order flow.
