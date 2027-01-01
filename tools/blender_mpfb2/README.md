# Core-30 athlete prototypes

The authoring script was tested in Blender 4.3.2 with MPFB2 2.0.19 from commit `113dd36d0fc07068651ce4a9b12e9afd437e0f8e`. It exports male and female GLBs with Mixamo-compatible joint names. Each file includes skin, clothes, eyes and shoes. The app's shipped athletes use different proportions and need separate contact calibration.

Enable MPFB2 in Blender, then extract the MakeHuman System Assets CC0 pack into a local folder. Pass that folder and a scratch output directory to the script.

```sh
blender --background --python-exit-code 1 \
  --python tools/blender_mpfb2/build_athletes.py -- \
  --assets /path/to/system-assets --out /path/to/prototypes
python3 tools/blender_mpfb2/validate_glb.py \
  /path/to/prototypes/prototype_male.glb \
  /path/to/prototypes/prototype_female.glb
```

The exporter writes `prototype_male.glb` and `prototype_female.glb`. It uses `male_casualsuit06`, `female_sportsuit01`, `low-poly` eyes and `shoes05` from the system pack. The male outfit and both skin materials use solid colors to keep the exports compact.

- [MPFB2 source and licenses](https://github.com/makehumancommunity/mpfb2/tree/113dd36d0fc07068651ce4a9b12e9afd437e0f8e)
- [MakeHuman System Assets and per-asset credits](https://static.makehumancommunity.org/assets/assetpacks/makehuman_system_assets.html)
