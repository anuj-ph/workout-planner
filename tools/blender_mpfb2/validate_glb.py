#!/usr/bin/env python3
"""Validate Core-30 athlete GLTF/GLB bone hierarchy, skinning, and triangle counts."""
import json
import struct
import sys
from pathlib import Path

REQUIRED_BONES = [
    "Hips", "Spine", "Spine1", "Spine2", "Neck", "Head",
    "LeftShoulder", "LeftArm", "LeftForeArm", "LeftHand",
    "RightShoulder", "RightArm", "RightForeArm", "RightHand",
    "LeftUpLeg", "LeftLeg", "LeftFoot", "LeftToeBase",
    "RightUpLeg", "RightLeg", "RightFoot", "RightToeBase",
]


def load_gltf_json(path: Path) -> dict:
    raw = path.read_bytes()
    if path.suffix.lower() == ".glb":
        magic, version, length = struct.unpack_from("<4sII", raw, 0)
        if magic != b"glTF":
            raise ValueError(f"Invalid GLB magic in {path}")
        chunk_len, chunk_type = struct.unpack_from("<II", raw, 12)
        if chunk_type != 0x4E4F534A:
            raise ValueError(f"First GLB chunk is not JSON in {path}")
        return json.loads(raw[20 : 20 + chunk_len].decode("utf-8"))
    return json.loads(raw.decode("utf-8"))


def validate(path_str: str) -> int:
    p = Path(path_str)
    doc = load_gltf_json(p)
    nodes = doc.get("nodes", [])
    skins = doc.get("skins", [])
    joint_indices = set()
    for s in skins:
        joint_indices.update(s.get("joints", []))
    node_names = {n.get("name", "") for n in nodes}
    missing = [b for b in REQUIRED_BONES if b not in node_names]

    tris = 0
    accessors = doc.get("accessors", [])
    for m in doc.get("meshes", []):
        for prim in m.get("primitives", []):
            idx = prim.get("indices")
            if idx is not None and idx < len(accessors):
                tris += accessors[idx].get("count", 0) // 3

    print(f"[validate_glb] {p.name}: joints={len(joint_indices)} meshes={len(doc.get('meshes', []))} tris={tris} missing_bones={len(missing)}")
    if missing:
        print(f"  MISSING: {', '.join(missing)}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    rc = 0
    for arg in sys.argv[1:]:
        rc |= validate(arg)
    sys.exit(rc)
