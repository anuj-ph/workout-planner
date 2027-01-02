# Workout Trainer

A single-user, offline Android workout planner. Build workouts, log sets by date, and see 30 exercises demonstrated in 3D.

The app is a WebView around the files in `app/src/main/assets`. All network access is blocked. Data is kept in the app's local storage, so uninstalling removes it: export a backup first (Home > Backup).

## Where things are

- `index.html`: screens, logging, backup
- `library.js`: the 30 exercises, their steps and which machine each one uses
- `guide_poses.js`: how the athlete moves in each guide
- `guide_props.js`: camera angles, rope, wall and cable aiming
- `three_asset_pipeline.js`: loads the models and runs the 3D view
- `thumbs/`: pictures rendered from the guides

`asset-library/` holds the full-size source models. They are not shipped.

## Test

    pip install playwright pillow
    python -m playwright install chromium
    python tests/test_planner.py
    python tests/test_guides.py

Set `CHROME` to use an installed Chrome instead. `test_guides.py` plays every exercise and fails if a hand or foot leaves the equipment, a limb jumps, or he goes out of frame.

After changing a pose, run `python tests/make_thumbs.py`. To rebuild the athlete, run `npm install && node slim.mjs <source.gltf> <out.glb>` in `tools/slim_athlete`.

## Build and release

With JDK 17 and Android SDK 36: `gradle :app:assembleDebug :app:bundleRelease`.

Every release is its own pull request:

1. Branch, and add the version to `CHANGELOG.md`. The version follows the build number (build 51 is 0.51, build 239 is 2.39), so use the number the build of `main` will get.
2. Open a pull request titled `Version X: what changed`. The checks run and a test APK is posted under Releases.
3. Squash and merge. The release is published from `main`, and the test APKs are deleted.

Each build has a throwaway signature, so uninstall the old version before installing a new one.
