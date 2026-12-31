# Locally Bundled 3D Production Assets (Three.js GLB Pipeline)

Place production-ready binary assets into these exact folders inside `app/src/main/assets/3d/`:

- `characters/athlete_male.glb` — MakeHuman / MPFB2 rigged male character (continuous skinned mesh + PBR textures)
- `characters/athlete_female.glb` — MakeHuman / MPFB2 rigged female character (continuous skinned mesh + PBR textures)
- `machines/ab_crunch_machine.glb` — Independently reusable Ab Crunch Machine GLB with named sockets & pivots:
  - Sockets: `Socket_Seat`, `Socket_Backrest`, `Socket_HandleLeft`, `Socket_HandleRight`, `Socket_FootrestLeft`, `Socket_FootrestRight`, `Socket_CableArm`, `Socket_CablePulley`, `Socket_CableStack`
  - Mechanical nodes: `Pivot_CrunchArm`, `Node_WeightStack`, `Node_PulleyTop`, `Node_PulleyCam`
- `animations/ab_crunch_machine.glb` — Retargeted skeletal animation clip (`AbCrunchMachine_Loop`)
- `masks/muscle_mask_abs_core.png` — UV-aligned anatomical muscle mask (white = active muscle, black = inactive)
- `hdri/studio_neutral_1k.hdr` — Equirectangular studio HDRI lighting map

All files are loaded 100% offline via `https://appassets.androidplatform.net/assets/3d/...`.
If any file is absent, the viewer honestly reports it as `missing` and never substitutes a procedural mannequin or machine.
