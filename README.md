# Yet Another Workout Trainer

A single-user, offline Android workout planner. Select a date to plan one workout, then tap each set to log or undo it. History shows sessions with logged sets by scheduled date. The first launch creates an editable full-body session for today.

The Android WebView loads bundled HTML with network access blocked. Plans are stored in localStorage. Clearing app data or uninstalling removes them. Use an updated Android System WebView.

## Test an Android build

Open [GitHub Releases](https://github.com/anuj-ph/workout-planner/releases) and choose the APK for your PR number. Test only APKs from this repository. All PR builds share one installation and data store. The main branch test app and the Play app each have separate storage. Earlier APKs using the base package keep their data separately.

## Contribute

Branch from main, for example `v0.1-rc1`, update versionName in app/build.gradle for a new release, and open a PR to main. Review the [Actions checks](https://github.com/anuj-ph/workout-planner/actions) and try the APK before merging. See [SETUP.md](SETUP.md) for build and release details.

## Exercise library

Choose **Plan workout** or **Edit workout**, then **Add exercise**. Search by exercise or muscle, select multiple rows, and tap **Add to workout**. Customize sets and reps before saving. The five most recently saved library exercises appear first next time.

Open **How to do it** in the picker or a saved workout for offline start and movement illustrations. These are simplified diagrams. Check the setup instructions on your machine and work within a comfortable range.

### Lot 1 inventory

The picker has 484 distinct labels. The 21 screenshots contained 482 rows, including 19 already in the first release. Ab Crunch Machine and Ab Roller are the two earlier exercises outside this batch. Counts include rest and class entries. Similar labels with separate source rows are preserved, including both incline push-up entries.

| Screenshots in filename order | Selectable rows per screenshot |
|---|---|
| 1–7 | 24, 24, 24, 24, 20, 24, 20 |
| 8–14 | 19, 24, 24, 24, 24, 25, 25 |
| 15–21 | 25, 25, 25, 25, 24, 19, 14 |

Search covers every row. Use **All letters** to filter by initial and **Show more** to load another 36 rows. Selections survive filter changes. Most new diagrams show the shared movement pattern and omit equipment. They are simplified cues, especially for complex lifts. Seek qualified coaching for unfamiliar movements.

The source cuts off the end of “Seated Bent Over One Arm Dumbbell Triceps Extension P…”. Its basic extension guide does not infer the missing word. Two apparent label typos were corrected to “Horizontal Leg Press Wide Stance” and “Seated Biceps Stretch With Partner”. Where the screenshot omitted a muscle group, a suggested group was added.
