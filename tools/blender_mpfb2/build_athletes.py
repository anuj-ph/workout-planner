"""Export clothed athlete prototypes using Blender and the enabled MPFB2 extension."""
import argparse
from importlib import import_module
from pathlib import Path
import sys

import bpy


def asset_path(root, filename):
    matches = sorted(root.rglob(filename))
    if len(matches) != 1:
        raise ValueError(f"Expected one {filename} in {root}, found {len(matches)}")
    return str(matches[0])


def set_solid_material(obj, name, color, roughness):
    material = bpy.data.materials.new(name)
    material.diffuse_color = (*color, 1.0)
    material.use_nodes = True
    shader = material.node_tree.nodes.get("Principled BSDF")
    shader.inputs["Base Color"].default_value = material.diffuse_color
    shader.inputs["Roughness"].default_value = roughness
    obj.data.materials.clear()
    obj.data.materials.append(material)


def build_athlete(extension, assets, gender, outfit, output):
    services = import_module(f"{extension}.services")
    human_service = services.HumanService
    target_service = services.TargetService
    properties = import_module(f"{extension}.entities.objectproperties").HumanObjectProperties

    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete()
    mesh = human_service.create_human()
    mesh.name = f"{gender.capitalize()} athlete"
    for prop, value in {"gender": float(gender == "male"), "muscle": 0.78, "age": 0.5}.items():
        properties.set_value(prop, value, entity_reference=mesh)
    target_service.reapply_macro_details(mesh)

    rig = human_service.add_builtin_rig(mesh, "mixamo")
    if rig is None:
        raise RuntimeError("MPFB2 could not build the Mixamo deformation rig")
    garment = human_service.add_mhclo_asset(
        asset_path(assets, outfit), mesh, subdiv_levels=0, material_type="GAMEENGINE"
    )
    human_service.add_mhclo_asset(
        asset_path(assets, "low-poly.mhclo"), mesh, asset_type="Eyes",
        subdiv_levels=0, material_type="GAMEENGINE"
    )

    human_service.add_mhclo_asset(
        asset_path(assets, "shoes05.mhclo"), mesh, subdiv_levels=0, material_type="GAMEENGINE"
    )
    set_solid_material(mesh, "Skin", (0.40, 0.23, 0.15), 0.62)
    if gender == "male":
        set_solid_material(garment, "Outfit", (0.045, 0.075, 0.10), 0.83)
    else:
        garment.data.materials[0].name = "Outfit"

    # Blender updates weight-group names when an armature bone is renamed.
    for bone in rig.data.bones:
        bone.name = bone.name.removeprefix("mixamorig:")
    services.ExportService.bake_modifiers_remove_helpers(
        mesh, bake_masks=True, bake_subdiv=False, remove_helpers=True, also_proxy=False
    )
    result = bpy.ops.export_scene.gltf(
        filepath=str(output), export_format="GLB", export_animations=False,
        export_yup=True, export_skins=True, export_all_influences=False, export_apply=True
    )
    if "FINISHED" not in result or not output.is_file():
        raise RuntimeError(f"Failed to export {gender} athlete")
    print(f"{output} | {len(rig.data.bones)} bones")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--out", type=Path, required=True)
    parser.add_argument("--assets", type=Path, required=True)
    parser.add_argument("--male-outfit", default="male_casualsuit06.mhclo")
    parser.add_argument("--female-outfit", default="female_sportsuit01.mhclo")
    args = parser.parse_args(sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else [])
    extensions = [name for name in bpy.context.preferences.addons.keys() if name.split(".")[-1] == "mpfb"]
    if len(extensions) != 1:
        raise RuntimeError("Enable the MPFB2 extension in the active Blender profile")
    args.out.mkdir(parents=True, exist_ok=True)
    for gender, outfit in [("male", args.male_outfit), ("female", args.female_outfit)]:
        build_athlete(
            extensions[0], args.assets, gender, outfit, args.out / f"prototype_{gender}.glb"
        )


if __name__ == "__main__":
    main()
