/* Camera angles for each guide, plus the small parts the machines lack:
   the studio wall, rope, row handle and ankle cuff, and the cable aiming. */
;(function (global) {
 'use strict'

 // cam is the opening camera angle: [turn, height] in radians.
 const PROFILES = {
  seated_chest_press_machine: { cam: [0.8, 0.16] },
  lying_incline_chest_press_machine: { cam: [0.95, 0.16] },
  standing_cable_flys: { cam: [0.3, 0.14], hole: 13 },
  machine_seated_shoulder_press: { cam: [0.8, 0.14] },
  standing_low_pulley_deltoid_raise: { cam: [0.35, 0.12], hole: 2, oneSide: true },
  cable_face_pull_with_rope_attachment: { cam: [1.05, 0.14], hole: 12, accessory: 'rope_v', facingYaw: Math.PI },
  lat_pulldown_wide_grip: { cam: [0.7, 0.14], facingYaw: Math.PI },
  seated_row: { cam: [1.25, 0.14] },
  t_bar_row: { cam: [1.1, 0.14], accessory: 'row_handle' },
  seated_biceps_curl_machine: { cam: [0.85, 0.2] },
  triceps_extension_machine: { cam: [0.85, 0.2] },
  cable_tricep_pushdown: { cam: [1.25, 0.12], hole: 14, accessory: 'rope_v', facingYaw: Math.PI },
  smith_machine_bench_press: { cam: [1.0, 0.22] },
  leg_press: { cam: [1.3, 0.16], facingYaw: Math.PI },
  leg_extensions: { cam: [1.0, 0.16] },
  seated_leg_curl: { cam: [1.0, 0.18] },
  lying_hamstring_curl: { cam: [1.05, 0.24] },
  cable_hip_abduction: { cam: [0.3, 0.12], hole: 1, accessory: 'ankle_cuff', oneSide: true },
  cable_pull_through: { cam: [1.05, 0.14], hole: 1, accessory: 'rope_v' },
  ab_crunch_machine: { cam: [1.15, 0.18] },
  child_s_pose: { cam: [1.05, 0.24] },
  seated_hamstring_stretch: { cam: [1.05, 0.22] },
  calf_stretch_against_wall: { cam: [1.75, 0.12], wallZ: 0.78, needsWall: true, oneSide: true },
  wall_chest_stretch_90_degrees: { cam: [-2.35, 0.1], wallZ: 0.78, needsWall: true, oneSide: true },
  triceps_stretch: { cam: [2.45, 0.1], oneSide: true },
  side_neck_stretch: { cam: [0.25, 0.08], oneSide: true },
  bike: { cam: [1.1, 0.14] },
  cross_trainer_elliptical: { cam: [1.0, 0.14] },
  rowing: { cam: [1.15, 0.18] },
  treadmill: { cam: [1.05, 0.14], stridesPerLoop: 3 }
 }
 const getGuideProfile = id => PROFILES[id] || null

 /* ---- Minimal neutral studio wall for wall stretches (#23, #24) ---- */
 function createNeutralStudioWall(wallZ) {
  if (!global.THREE) return null
  const group = new THREE.Group()
  group.name = 'Core30_NeutralStudioWall'
  const geo = new THREE.BoxGeometry(2.4, 2.35, 0.08)
  const mat = new THREE.MeshStandardMaterial({
   color: '#e6eaef',
   roughness: 0.90,
   metalness: 0.02
  })
  // No back face: from behind the wall the athlete stays in view.
  const open = new THREE.MeshBasicMaterial({ visible: false })
  const wall = new THREE.Mesh(geo, [mat, mat, mat, mat, open, mat])
  wall.position.set(0, 1.175, (typeof wallZ === 'number' ? wallZ : 0.78) + 0.04)
  wall.receiveShadow = true
  wall.castShadow = false
  group.add(wall)
  const baseGeo = new THREE.BoxGeometry(2.4, 0.09, 0.095)
  const baseMat = new THREE.MeshStandardMaterial({ color: '#cfd6df', roughness: 0.85, metalness: 0.04 })
  const base = new THREE.Mesh(baseGeo, [baseMat, baseMat, baseMat, baseMat, open, baseMat])
  base.position.set(0, 0.045, (typeof wallZ === 'number' ? wallZ : 0.78) + 0.036)
  group.add(base)
  group.userData._disposables = [geo, mat, open, baseGeo, baseMat]
  return group
 }

 /* ---- Minimal cable accessories (rope V-handle & ankle cuff) ---- */
 function createCableAccessory(kind) {
  if (!global.THREE) return null
  const group = new THREE.Group()
  group.name = 'Core30_CableAccessory_' + kind
  const disposables = []
  if (kind === 'rope_v') {
   const ropeMat = new THREE.MeshStandardMaterial({ color: '#1b1f26', roughness: 0.85, metalness: 0.05 })
   const capMat = new THREE.MeshStandardMaterial({ color: '#111419', roughness: 0.65, metalness: 0.15 })
   const ringMat = new THREE.MeshStandardMaterial({ color: '#5b6370', roughness: 0.35, metalness: 0.8 })
   const segGeo = new THREE.CylinderGeometry(0.015, 0.015, 1.0, 10)
   const capGeo = new THREE.CylinderGeometry(0.026, 0.026, 0.036, 12)
   const ringGeo = new THREE.TorusGeometry(0.022, 0.006, 8, 16)
   const leftSeg = new THREE.Mesh(segGeo, ropeMat)
   const rightSeg = new THREE.Mesh(segGeo, ropeMat)
   const leftCap = new THREE.Mesh(capGeo, capMat)
   const rightCap = new THREE.Mesh(capGeo, capMat)
   const apexRing = new THREE.Mesh(ringGeo, ringMat)
   leftSeg.castShadow = true; rightSeg.castShadow = true
   group.add(leftSeg, rightSeg, leftCap, rightCap, apexRing)
   disposables.push(ropeMat, capMat, ringMat, segGeo, capGeo, ringGeo)
   group.userData = { kind, leftSeg, rightSeg, leftCap, rightCap, apexRing, _disposables: disposables }
   return group
  }
  if (kind === 'row_handle') {
   const steel = new THREE.MeshStandardMaterial({ color: '#3a414b', roughness: 0.4, metalness: 0.7 })
   const rubber = new THREE.MeshStandardMaterial({ color: '#15181d', roughness: 0.85, metalness: 0.05 })
   const gripGeo = new THREE.CylinderGeometry(0.014, 0.014, 0.15, 14)
   const crossGeo = new THREE.CylinderGeometry(0.011, 0.011, 0.17, 12)
   for (const x of [-0.085, 0.085]) {
    const grip = new THREE.Mesh(gripGeo, rubber)
    grip.position.x = x
    group.add(grip)
   }
   const cross = new THREE.Mesh(crossGeo, steel)
   cross.rotation.z = Math.PI / 2
   cross.position.y = 0.07
   group.add(cross)
   disposables.push(steel, rubber, gripGeo, crossGeo)
   group.userData = { kind, _disposables: disposables }
   return group
  }
  if (kind === 'ankle_cuff') {
   const cuffMat = new THREE.MeshStandardMaterial({ color: '#151921', roughness: 0.82, metalness: 0.08 })
   const ringMat = new THREE.MeshStandardMaterial({ color: '#6b7280', roughness: 0.32, metalness: 0.85 })
   const cuffGeo = new THREE.CylinderGeometry(0.055, 0.052, 0.085, 16, 1, true)
   const dRingGeo = new THREE.TorusGeometry(0.018, 0.004, 8, 14)
   const cuff = new THREE.Mesh(cuffGeo, cuffMat)
   const dRing = new THREE.Mesh(dRingGeo, ringMat)
   dRing.position.set(0, 0, -0.062)
   group.add(cuff, dRing)
   disposables.push(cuffMat, ringMat, cuffGeo, dRingGeo)
   group.userData = { kind, cuff, dRing, _disposables: disposables }
   return group
  }
  return null
 }

 // The app loads Three.js lazily, after this module is evaluated.
 let _upY, _tmpDir

 function _orientCylinderBetween(mesh, a, b) {
  if (!mesh || !a || !b) return
  if (!_tmpDir) {
   _upY = new THREE.Vector3(0, 1, 0)
   _tmpDir = new THREE.Vector3()
  }
  _tmpDir.subVectors(b, a)
  const len = _tmpDir.length()
  mesh.position.addVectors(a, b).multiplyScalar(0.5)
  mesh.scale.set(1, Math.max(0.02, len), 1)
  if (len > 1e-8) mesh.quaternion.setFromUnitVectors(_upY, _tmpDir.divideScalar(len))
 }

 function updateRopeVAccessory(accessory, apexWorld, leftHandWorld, rightHandWorld) {
  if (!accessory || !accessory.userData || accessory.userData.kind !== 'rope_v') return
  const u = accessory.userData
  // The tail and its stopper come out below each hand.
  const past = (h, by) => h.clone().addScaledVector(h.clone().sub(apexWorld).normalize(), by)
  leftHandWorld = past(leftHandWorld, 0.066); rightHandWorld = past(rightHandWorld, 0.066)
  if (u.apexRing) u.apexRing.position.copy(apexWorld)
  _orientCylinderBetween(u.leftSeg, apexWorld, leftHandWorld)
  _orientCylinderBetween(u.rightSeg, apexWorld, rightHandWorld)
  if (u.leftCap) {
   u.leftCap.position.copy(leftHandWorld)
   u.leftCap.quaternion.copy(u.leftSeg.quaternion)
  }
  if (u.rightCap) {
   u.rightCap.position.copy(rightHandWorld)
   u.rightCap.quaternion.copy(u.rightSeg.quaternion)
  }
 }

 function updateAnkleCuffAccessory(accessory, at, legUp) {
  accessory.position.copy(at)
  accessory.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), legUp)
 }

 // Close-grip handle hooked under the bar, its two grips running along it.
 function updateRowHandleAccessory(accessory, at, barAxis) {
  accessory.position.copy(at)
  accessory.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), barAxis)
 }

 /* ---- Box3 helper utilities (cached per machine/part so zero per-frame traversal bloat) ---- */
 function collectMeshes(root, includeRx, excludeRx) {
  const out = []
  if (!root) return out
  root.traverse(o => {
   if (!o.isMesh || !o.visible) return
   let cur = o, chain = ''
   while (cur && cur !== root) {
    chain = (cur.name || '') + '/' + chain
    cur = cur.parent
   }
   if (includeRx.test(chain) && (!excludeRx || !excludeRx.test(chain))) out.push(o)
  })
  return out
 }

 function boxFromMeshes(meshes) {
  if (!meshes || !meshes.length || !global.THREE) return null
  const b = new THREE.Box3()
  let any = false
  for (const m of meshes) {
   m.updateWorldMatrix(true, false)
   const mb = new THREE.Box3().setFromObject(m)
   if (!mb.isEmpty()) { b.union(mb); any = true }
  }
  return any ? b : null
 }

 /* ---- SINGLE-PASS ANALYTICAL CABLE AIMING (NO ITERATIVE LOOPS, CACHED CARRIAGE HOLE!) ---- */
 function _getCableAnchorApprox(machine, hole, side) {
  // Approximate pulley exit in machine-local/world space for single-pass analytical aiming.
  // Cached on machine.userData once hole is set so Box3 is computed at most ONCE per hole!
  const ud = (machine && machine.userData) ? machine.userData : {}
  const key = '_core30Pulley_' + (side || 'C') + '_' + hole
  if (ud[key]) return ud[key].clone()
  if (!machine) return new THREE.Vector3(0, 1.2, 0.12)
  machine.updateMatrixWorld(true)
  const pat = side === 'L'
   ? /carriage.*l|pulley.*l|handle.*l/i
   : (side === 'R' ? /carriage.*r|pulley.*r|handle.*r/i : /carriage|pulley|handle/i)
  const meshes = collectMeshes(machine, pat, /stack|weight|frame|base/i)
  const box = boxFromMeshes(meshes)
  let pt
  if (box) {
   pt = box.getCenter(new THREE.Vector3())
  } else {
   const mBox = new THREE.Box3().setFromObject(machine)
   const c = mBox.getCenter(new THREE.Vector3())
   const hFrac = Math.max(0.05, Math.min(0.95, (hole - 1) / 14))
   const xOff = side === 'L' ? 0.92 : (side === 'R' ? -0.92 : 0)
   pt = new THREE.Vector3(c.x + xOff, mBox.min.y + 0.18 + hFrac * (mBox.max.y - mBox.min.y - 0.36), c.z + 0.10)
  }
  ud[key] = pt.clone()
  return pt
 }

 function aimCableColumnSinglePass(machine, hole, targetWorld) {
  if (!machine || !targetWorld) return targetWorld ? targetWorld.clone() : new THREE.Vector3()
  const ud = machine.userData || (machine.userData = {})
  const setH = ud.setCarriageHeight || machine.setCarriageHeight
  const setDir = ud.setPullDirection || machine.setPullDirection
  const setPitch = ud.setPullPitch || machine.setPullPitch
  const setPull = ud.setPull || machine.setPull
  if (ud._core30LastHole !== hole && typeof setH === 'function') {
   setH(hole)
   ud._core30LastHole = hole
   delete ud['_core30Pulley_C_' + hole]
  }
  const origin = _getCableAnchorApprox(machine, hole, 'C')
  const dx = targetWorld.x - origin.x
  const dy = targetWorld.y - origin.y
  const dz = Math.max(0.08, targetWorld.z - origin.z)
  const horiz = Math.hypot(dx, dz)
  const dist = Math.hypot(horiz, dy)
  const yawDeg = THREE.MathUtils.clamp(THREE.MathUtils.radToDeg(Math.atan2(dx, dz)), -85, 85)
  const pitchDeg = THREE.MathUtils.clamp(THREE.MathUtils.radToDeg(Math.atan2(dy, Math.max(0.08, horiz))), -70, 70)
  const pull01 = THREE.MathUtils.clamp((dist - 0.18) / 1.45, 0.02, 0.98)
  if (typeof setDir === 'function') setDir(yawDeg)
  if (typeof setPitch === 'function') setPitch(pitchDeg)
  if (typeof setPull === 'function') setPull(pull01)
  machine.updateMatrixWorld(true)
  return targetWorld.clone()
 }

 function aimCableCrossoverSinglePass(machine, hole, leftTargetWorld, rightTargetWorld) {
  if (!machine) return
  const { sides, dims } = machine.userData
  if (!sides || !dims) return
  const aim = (side, target) => {
   if (!target) return
   const tower = side.groups.sideGroup
   const desired = tower.worldToLocal(target.clone())
   const origin = side.P(dims.uA, side.carriageY(hole))
   origin.y += dims.carriage.restLocal[1]
   const delta = desired.sub(origin)
   const yaw = THREE.MathUtils.radToDeg(Math.atan2(delta.z, side.inb * delta.x))
   const pitch = THREE.MathUtils.radToDeg(Math.atan2(delta.y, Math.hypot(delta.x, delta.z)))
   const pull = THREE.MathUtils.clamp((delta.length() - 0.36) / dims.travel, 0.06, 1)
   // One bundled control update rebuilds each cable and positions its real handle.
   side.set({ carriageHeight: hole, pullDirection: yaw, pullPitch: pitch, pull })
  }
  aim(sides.L, rightTargetWorld)
  aim(sides.R, leftTargetWorld)
  machine.updateMatrixWorld(true)
 }

 global.getGuideProfile = getGuideProfile
 global.createNeutralStudioWall = createNeutralStudioWall
 global.createCableAccessory = createCableAccessory
 global.updateRopeVAccessory = updateRopeVAccessory
 global.updateAnkleCuffAccessory = updateAnkleCuffAccessory
 global.updateRowHandleAccessory = updateRowHandleAccessory
 global.aimCableColumnSinglePass = aimCableColumnSinglePass
 global.aimCableCrossoverSinglePass = aimCableCrossoverSinglePass
})(typeof window !== 'undefined' ? window : globalThis)
