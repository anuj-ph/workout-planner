# Yet Another Workout Trainer

A single-user, offline Android workout planner. Select a date to plan one workout, then tap each set to log or undo it. History shows sessions with logged sets by scheduled date. The first launch creates an editable full-body session for today.

The Android WebView loads bundled HTML with network access blocked. Plans are stored in localStorage. Clearing app data or uninstalling removes them. Use an updated Android System WebView.

## Test an Android build

Open [GitHub Releases](https://github.com/anuj-ph/workout-planner/releases) and choose the APK for your PR number. Test only APKs from this repository. All PR builds share one installation and data store. The main branch test app and the Play app each have separate storage. Earlier APKs using the base package keep their data separately.

## Contribute

Branch from main, for example `v0.1-rc1`, update versionName in app/build.gradle for a new release, and open a PR to main. Review the [Actions checks](https://github.com/anuj-ph/workout-planner/actions) and try the APK before merging. See [SETUP.md](SETUP.md) for build and release details.
