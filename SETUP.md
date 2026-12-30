# Android checks and releases

GitHub Actions runs Playwright against the packaged HTML source, builds a candidate APK, runs Android release lint, checks the APK signature and package, then builds and verifies a signed bundle. The workflow run number supplies versionCode. Keep the workflow filename stable to preserve the counter.

- A same-repository pull request produces a GitHub prerelease tagged `test-<run>` with a direct APK download. The package ends in `.next`. Fork PRs only run checks and upload the test artifact.
- Closing a PR removes its numbered test prereleases and tags. Only matching titles and test tags qualify. GitHub can skip pull_request events on conflicting branches.
- On main, each new versionName creates a latest release with generated notes and a test APK ending in package suffix `.debug`. Existing version tags are preserved.
- Manual runs on main follow the same release rules. Other manual branches produce standalone test prereleases.
- The candidate keystore is an intentionally public, test-only fixture for updates between builds. Anyone can sign with it. Never trust it for production or install third-party builds. Local debug builds use `.local`.

## Play signing

Only main can use the repository Actions secrets `KEYSTORE_BASE64` (base64 of a dedicated upload keystore) and `KEYSTORE_PASSWORD` (same password for the store and key, alias `upload`). Keep the upload key backed up privately and out of Git. Configure these secrets only when ready. Review workflow changes before merging.

Without a real key, signing is checked with a disposable key and the bundle is discarded. With the real key the main workflow retains the signed bundle as the `google-play-aab` Actions artifact. No workflow submits to Google Play.

Before merging, test installation, keyboard, rotation and persistence on an Android device. Browser checks do not run the Android WebView.
