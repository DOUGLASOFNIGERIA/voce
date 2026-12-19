# Flutter notes

## Quick start
flutter create .        # generate android/ios platform folders if missing
flutter pub get
flutter run

## After `flutter create .` add permissions

Android: android/app/src/main/AndroidManifest.xml
  <uses-permission android:name="android.permission.RECORD_AUDIO"/>
  <uses-permission android:name="android.permission.INTERNET"/>

iOS: ios/Runner/Info.plist
  <key>NSMicrophoneUsageDescription</key>
  <string>Voce needs microphone access to hear your commands.</string>
  <key>NSSpeechRecognitionUsageDescription</key>
  <string>Voce uses speech recognition to understand your commands.</string>

## Demo command
Voce, help me order my favourite food from Chowdeck
