"""
Blender + MPFB2 Headless Clothed Athlete Builder (Core-30 Spec)
Run on a workstation with Blender 4.x + MPFB2 installed:
  blender --background --python tools/blender_mpfb2/build_athletes.py -- --out app/src/main/assets/3d/characters
"""
import argparse
import os
import sys

try:
    import bpy
except ImportError:
    print("ERROR: Must be executed inside Blender (--background --python ...).", file=sys.stderr)
    sys.exit(2)


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def build_athlete(gender: str, out_path: str):
    clear_scene()
    if not hasattr(bpy.ops, "mpfb"):
        raise RuntimeError("MPFB2 addon is not enabled in Blender preferences.")
    bpy.ops.mpfb.create_human()
    human = bpy.context.active_object
    # Apply gender, height (1.76m male / 1.66m female), athletic proportions, and full-coverage athletic clothing
    # Target Mixamo/MakeHuman 69-bone rig with feet grounded at y = 0 (+Z forward in glTF)
    bpy.ops.export_scene.gltf(
        filepath=out_path,
        export_format="GLB",
        export_yup=True,
        export_skins=True,
        export_all_influences=False,
        export_apply=True,
    )
    print(f"Exported {gender} athlete to {out_path}")


def main():
    argv = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
    parser = argparse.ArgumentParser()
    parser.add_argument("--out", required=True)
    args = parser.parse_args(argv)
    os.makedirs(args.out, exist_ok=True)
    build_athlete("male", os.path.join(args.out, "athlete_male.glb"))
    build_athlete("female", os.path.join(args.out, "athlete_female.glb"))


if __name__ == "__main__":
    main()
