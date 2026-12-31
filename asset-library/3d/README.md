# Workout Planner — 3D source asset library
This is an asset-only staging directory outside the Android APK. Copy selected assets into app/src/main/assets/3d when integrating the 0.7+ viewer. No Java, HTML, JavaScript, database, Gradle, version or release files have changed.

Included: all 34 equipment GLBs from the three Vinish collections (10 premium, 14 standard, 10 home), two 69-joint MakeHuman-derived rigged human GLBs, and the 1K studio HDRI. Eight standard models are alternatives to premium equipment, not eight additional machine categories. Premium models contain 61 mechanical animation clips across ten GLBs. No human exercise clips are included. Inspect the inventory for exact paths and animation names. Standard and home models have separate geometry but may require manual rigging.

Source licences: equipment CC BY 4.0, human exports MakeHuman-derived and commercially reusable (see notice), HDRI CC0. Credits must accompany any redistribution including in-app credits; preserve original files and note modifications. Do not use asset names to suggest endorsement.

Validation: GLB headers, JSON structure, size, embedded buffers and images, clip metadata, and SHA-256 verified. Character models were previously imported/rendered in Blender. Equipment animation and biomechanics have not been visually validated. No Android build or integration is claimed.

Missing: no verified seated Ab Crunch Machine, exercise-specific skeletal clips or anatomical masks. Do not substitute incorrect equipment, make up status, or change other demonstrations until one pilot is validated. Keep Ab Crunch marked incomplete. If user approves, start with chest press (premium/chest-press.glb) as a separate pilot.

## Male model storage
The male model is stored losslessly as characters/athlete_male.gltf and its associated numbered .bin buffers because the original 26 MB GLB exceeds the upload transport limit. Load the glTF directly with GLTFLoader; copy all its buffer files to the same directory. Alternatively run characters/restore_male_glb.py to recreate the original binary GLB (checksum verified). Do not treat the prefix bin as a scene buffer. Geometry, textures, skinning and rig are unchanged. The standalone ZIP retains the original male GLB.
