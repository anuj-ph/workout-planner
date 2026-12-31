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

### Lot 2 inventory

The library now contains **695 selectable entries**. The 11 screenshots showed 231 rows in filename order (7, 9, 23, 24, 25, 24, 25, 24, 20, 25, 25). Overlapping screenshots repeated 18 rows, leaving 213 distinct labels. Ab Crunch Machine and Ab Roller were already in the picker.

The 211 additions include 21 under A, 65 under B, 53 under C and 72 under D. Dynamic Calf Stretch joins the previous batch at Dynamic Chest Stretch. The partial Alternating Hang Clean row was readable in full in the next screenshot. Bar Dip, Battle Ropes and Dumbbell Swiss Ball Chest Press use suggested muscle groups. Decline Reverses Crunch was corrected to Decline Reverse Crunch.

### Lot 1 inventory

The first batch brought the picker to 484 distinct labels. The 21 screenshots contained 482 rows, including 19 already in the first release. Ab Crunch Machine and Ab Roller are the two earlier exercises outside this batch. Counts include rest and class entries. Similar labels with separate source rows are preserved, including both incline push-up entries.

| Screenshots in filename order | Selectable rows per screenshot |
|---|---|
| 1–7 | 24, 24, 24, 24, 20, 24, 20 |
| 8–14 | 19, 24, 24, 24, 24, 25, 25 |
| 15–21 | 25, 25, 25, 25, 24, 19, 14 |

Search covers every row. Scroll continuously through the full list or use **All letters** to filter by initial. Thumbnails load near the screen and guides open on demand. Selections survive filter changes. Choose **Enlarge diagrams** for full-width start and movement views. Related exercises can share illustrations and some equipment and grip details are omitted. They are simplified cues, especially for complex lifts. Seek qualified coaching for unfamiliar movements.

### Illustration audit

The previous thumbnail cache used only the first pose name. That let the dedicated squat and hinge drawings collide with other guides. The picker now caches by exercise and chooses a representative phase. The diagrams remain offline SVGs.

| Across 695 entries | Before (aa185df) | Revised |
| --- | ---: | ---: |
| Distinct start drawings | 85 | 309 |
| Distinct movement drawings | 139 | 367 |
| Distinct pairs | 191 | 394 |

These counts measure unique SVG markup. Related exercises can share poses. The browser test checks all 695 thumbnails against their guides, renders each distinct pair on a canvas, and checks for blank images, edge clipping and identical start and movement pixels. It also tests the enlarged view. These tests cannot assess exercise technique.

The source cuts off the end of “Seated Bent Over One Arm Dumbbell Triceps Extension P…”. Its basic extension guide does not infer the missing word. Two apparent label typos were corrected to “Horizontal Leg Press Wide Stance” and “Seated Biceps Stretch With Partner”. Where the screenshot omitted a muscle group, a suggested group was added.
