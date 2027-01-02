# Workout Trainer

A single-user, offline Android workout planner. Build workouts from 2,519 exercises, log weights and reps, follow progress, and see nearly all of them demonstrated in 3D.

The app is a WebView around the files in `app/src/main/assets`. All network access is blocked; "Find a video" opens YouTube outside the app. Data is kept in the app's local storage, so uninstalling removes it: export a backup first (Home > Backup).

## Where things are

- `index.html`: styles, data, planning, library and backup
- `workout.js`: the workout page, logging, and the progress page of an exercise
- `library.js`: the 30 exercises with a guide of their own, and the lookup over the full list
- `families.js`: repeated names, the common list and the progression ladders (written by `tools/exercises/build_families.js`; edit `families_data.js`)
- `recipes.js`: works out from each name which movement, grip, position and equipment to show
- `guide_moves.js` and `moves_*.js`: the movement engine and about 110 kinds of movement
- `exercises.js`: the rest of the list. Generated, so don't edit it: see below
- `guide_poses.js`: how the athlete grips, and how he moves in the 30 machine guides
- `guide_props.js`: camera angles, rope, wall and cable aiming
- `three_asset_pipeline.js`: loads the models and runs the 3D view
- `thumbs/` and `hero.webp`: pictures rendered from the guides (`tests/make_thumbs.py`, `tests/make_move_thumbs.py`, `tests/make_hero.py`)

`asset-library/` holds the full-size source models. They are not shipped.

## The exercise list

`tools/exercises/names.csv` is the list. `python tools/exercises/build_list.py` works out each one's muscle group, equipment and unit from its name and writes `exercises.js`; add `-v` to print the result. To correct one, add it to the overrides in that script. `guided.json` holds the names the 3D guides already cover.

## Test

    pip install playwright pillow
    python -m playwright install chromium
    python tests/test_planner.py
    python tests/test_guides.py

Set `CHROME` to use an installed Chrome instead. `node tools/exercises/check_recipes.js -v` lists which movement each name uses. `check_moves.py` plays every one of those movements, which takes about ten minutes; `contact_sheet.py` draws any of them for checking by eye. `test_guides.py` plays the 30 machine guides and fails if a hand or foot leaves the equipment, a limb jumps, or he goes out of frame.

After changing a pose, run `python tests/make_thumbs.py`. To rebuild the athlete, run `npm install && node slim.mjs <source.gltf> <out.glb>` in `tools/slim_athlete`.

## Build and release

With JDK 17 and Android SDK 36: `gradle :app:assembleDebug :app:bundleRelease`.

Every release is its own pull request:

1. Branch, and add the version to `CHANGELOG.md`. The version follows the build number (build 51 is 0.51, build 239 is 2.39), so use the number the build of `main` will get.
2. Open a pull request titled `Version X: what changed`. The checks run and a test APK is posted under Releases.
3. Squash and merge. The release is published from `main`, and the test APKs are deleted.

Each build has a throwaway signature, so uninstall the old version before installing a new one.
