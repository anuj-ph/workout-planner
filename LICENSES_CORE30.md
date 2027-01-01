# Core-30 Athlete Rebuild — Licences & Attribution

All assets and tools used in Workout Planner Core-30 are strictly free and open-source.

## 1. Clothed Rigged Athletes (Currently Bundled)
- **Files:** `app/src/main/assets/3d/characters/athlete_male.gltf` (+ `athlete_male_buffer_00..07.bin`), `app/src/main/assets/3d/characters/athlete_female.glb`
- **Source:** MakeHuman / Ara 3D Gen (`https://github.com/Jijjy/humanoid-maker`)
- **Licence:** CC0 1.0 Universal (Public Domain Dedication — Data Collection AB, Joel Palmius, Jonas Hauquier). Base repo acknowledges CMU Graphics Lab Motion Capture Database (NSF EIA-0196217).
- **Status:** Active 69-bone clothed rigs audited across all 60 Core-30 cases.

## 2. Blender + MPFB2 Authoring Pipeline (Replacement Rig Tooling)
- **Files:** `tools/blender_mpfb2/build_athletes.py`, `tools/blender_mpfb2/validate_glb.py`, `tools/blender_mpfb2/README.md`
- **Tools:** Blender (GPL v3 authoring tool; exported geometry/GLB outputs are unencumbered by GPL) + MPFB2 (MakeHuman Plugin for Blender, CC0 base human assets).
- **Status:** Blender 4.3.2 exported two 52-joint review prototypes using MPFB2 2.0.19. The review exports are separate from the shipped models. The base mesh, morphs and rig data are covered by the MPFB2 asset license (CC0). The outfits, eyes and shoes come from the [MakeHuman System Assets CC0 pack](https://static.makehumancommunity.org/assets/assetpacks/makehuman_system_assets.html). See the authoring README for the exact asset names and source revision.

## 3. Existing Gym Equipment (Preserved Unmodified)
- **gym3d (`app/src/main/assets/vendor/gym3d_bundle.js`):** devteamdrew (`https://github.com/devteamdrew/gym3d`) — **MIT Licence**.
- **Vinish.Dev GLBs (`chest-press.glb`, `exercise-bike.glb`, `cross-trainer.glb`, `punching-bag-stand.glb`):** vinish.dev (`https://vinish.dev/free-3d-models/premium-gym-machines`) — **CC BY 4.0**.
- **Studio HDRI (`studio_neutral_1k.hdr`):** Pav Studio 03 by Poly Haven (`https://polyhaven.com/a/pav_studio_03`) — **CC0 1.0 Universal**.
- **Three.js r170 (`app/src/main/assets/vendor/three_bundle.js`):** **MIT Licence**.
