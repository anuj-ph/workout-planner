# Yet Another Workout Trainer

A single-user, offline Android workout planner. Select a date to plan one workout, then tap each set to log or undo it. History shows sessions with logged sets by scheduled date. The first launch creates an editable full-body session for today.

The Android WebView loads bundled HTML with network access blocked. Plans are stored in localStorage. Clearing app data or uninstalling removes them. Use an updated Android System WebView.

## Build

With JDK 17, Gradle 8.11.1 and Android SDK 36 configured, run
`gradle :app:assembleDebug :app:bundleRelease` from this directory.
Find the test APK and unsigned release bundle under app/build/outputs.
The Android builds workflow runs on pushes to main or by manual dispatch.

## Test

With Python Playwright and Chromium installed via `python -m playwright install chromium`, run `python tests/planner.py` from the project root. This tests the HTML interface. Also test installation, rotation, keyboard, persistence and system navigation on Android before release.

## Release

Confirm the permanent application ID and name before publishing. Use Android Studio's Generate Signed Bundle wizard with your private upload key. Keep keys and passwords outside Git. Complete Play Console testing, listing, privacy and health declarations before submitting for review. Test APK signatures can change across builds. Uninstalling to switch signing keys erases local data.
