# Blender + MPFB2 Athlete Pipeline (Core-30)

This directory contains the reproducible free/open-source authoring pipeline for replacement clothed male and female athlete GLB rigs using **Blender 4.x** + **MPFB2** (CC0 assets).

## Usage (Workstation with Blender + MPFB2)
```bash
blender --background --python tools/blender_mpfb2/build_athletes.py -- --out app/src/main/assets/3d/characters
python3 tools/blender_mpfb2/validate_glb.py \
  app/src/main/assets/3d/characters/athlete_male.glb \
  app/src/main/assets/3d/characters/athlete_female.glb
```

## Validating Currently Shipped 69-Bone Clothed Rigs
```bash
python3 tools/blender_mpfb2/validate_glb.py \
  app/src/main/assets/3d/characters/athlete_male.gltf \
  app/src/main/assets/3d/characters/athlete_female.glb
```
