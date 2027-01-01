;/* ============================================================================
   CORE-30 MACHINE CONTACT PROFILES & CABLE / STUDIO WALL ACCESSORIES
   Independent male & female anthropometric calibration for all 30 Core-30
   exercises, Box3 socket extraction, single-pass analytical cable aiming
   (cached carriage holes to avoid repeated BufferGeometry rebuilds), and
   minimal neutral props (studio wall, rope V-handle, ankle cuff).
   ============================================================================ */
;(function (global) {
 'use strict'

 const ANTHRO = {
  male: {
   hipsRestY: 0.940,
   ankleToSoleY: 0.0719,
   wristToPalm: 0.0566,
   upperArm: 0.2518,
   foreArm: 0.2640,
   thigh: 0.4275,
   shin: 0.4411,
   pelvisHalfY: 0.145,
   shoulderHalfX: 0.200
  },
  female: {
   hipsRestY: 0.904,
   ankleToSoleY: 0.0897,
   wristToPalm: 0.0471,
   upperArm: 0.2478,
   foreArm: 0.2239,
   thigh: 0.3913,
   shin: 0.4155,
   pelvisHalfY: 0.132,
   shoulderHalfX: 0.165
  }
 }

 const CORE30_PROFILES = {
  seated_chest_press_machine: {
   id: 'seated_chest_press_machine',
   kind: 'glb_chest_press',
   facingYaw: 0,
   // Stop the machine clip before the handles exceed the shipped athlete’s reach.
   male:   { seatNodeY: 0.46, hipsX: 0, hipsY: 0.668, hipsZ: 0.026, tStart: 0.0, tPeak: 0.53, footX: 0.188, footZ: 0.485, elbowX: 0.64 },
   female: { seatNodeY: 0.47, hipsX: 0, hipsY: 0.676, hipsZ: 0.135, tStart: 0.0, tPeak: 0.72, footX: 0.172, footZ: 0.465, elbowX: 0.56 },
   cam: [0.68, 0.18, 2.75, 0.96]
  },
  lying_incline_chest_press_machine: {
   id: 'lying_incline_chest_press_machine',
   kind: 'gym3d_press',
   facingYaw: 0,
   male:   { hipsX: 0, seatOffY: 0.13, hipsZOff: 0.06, spineLeanX: -24, footX: 0.22, footZOff: 0.46, pressMin: 0.0, pressMax: 0.80 },
   female: { hipsX: 0, seatOffY: 0.12, hipsZOff: 0.08, spineLeanX: -24, footX: 0.19, footZOff: 0.42, pressMin: 0.0, pressMax: 0.88 },
   cam: [0.76, 0.20, 2.95, 0.98]
  },
  standing_cable_flys: {
   id: 'standing_cable_flys',
   kind: 'cable_crossover',
   facingYaw: 0,
   hole: 13,
   male:   { standX: 0, standZ: 0.52, stanceSplitZ: 0.16, torsoLeanX: 12, startHandX: 0.66, endHandX: 0.10, handY: 1.24, startHandZ: 0.48, endHandZ: 0.96 },
   female: { standX: 0, standZ: 0.48, stanceSplitZ: 0.14, torsoLeanX: 12, startHandX: 0.58, endHandX: 0.09, handY: 1.18, startHandZ: 0.46, endHandZ: 0.88 },
   cam: [0.52, 0.18, 3.65, 1.10]
  },
  machine_seated_shoulder_press: {
   id: 'machine_seated_shoulder_press',
   kind: 'gym3d_press',
   facingYaw: 0,
   male:   { seatX: 0.17, seatOffY: 0.14, hipsZOff: 0.04, spineLeanX: -6, footX: 0.20, footZOff: 0.40, pressMin: 0.0, pressMax: 0.92 },
   female: { seatX: 0.17, seatOffY: 0.13, hipsZOff: 0.06, spineLeanX: -6, footX: 0.18, footZOff: 0.36, pressMin: 0.0, pressMax: 0.88 },
   cam: [0.72, 0.20, 2.90, 1.12]
  },
  standing_low_pulley_deltoid_raise: {
   id: 'standing_low_pulley_deltoid_raise',
   kind: 'cable_column',
   hole: 2,
   bilateral: true,
   male:   { sideOffsetX: 0.48, standZ: 0.72, handLowY: 0.78, handHighY: 1.38, reachOutX: 0.60, handZ: 0.76 },
   female: { sideOffsetX: 0.44, standZ: 0.68, handLowY: 0.74, handHighY: 1.30, reachOutX: 0.53, handZ: 0.72 },
   cam: [0.44, 0.16, 3.00, 1.04]
  },
  cable_face_pull_with_rope_attachment: {
   id: 'cable_face_pull_with_rope_attachment',
   kind: 'cable_column',
   accessory: 'rope_v',
   hole: 12,
   facingYaw: Math.PI,
   male:   { standX: 0, standZ: 1.12, stanceSplitZ: 0.16, startHandZ: 0.58, endHandZ: 0.96, startHandX: 0.10, endHandX: 0.24, handY: 1.44 },
   female: { standX: 0, standZ: 1.04, stanceSplitZ: 0.14, startHandZ: 0.54, endHandZ: 0.90, startHandX: 0.09, endHandX: 0.21, handY: 1.36 },
   cam: [0.85, 0.16, 3.10, 1.10]
  },
  lat_pulldown_wide_grip: {
   id: 'lat_pulldown_wide_grip',
   kind: 'gym3d_pull',
   facingYaw: Math.PI,
   male:   { seatOffY: 0.135, hipsZOff: 0.02, gripHalfX: 0.40, pullMin: 0.08, pullMax: 0.88, leanStart: -4, leanPeak: -14 },
   female: { seatOffY: 0.125, hipsZOff: 0.02, gripHalfX: 0.34, pullMin: 0.10, pullMax: 0.84, leanStart: -4, leanPeak: -13 },
   cam: [0.74, 0.20, 3.25, 1.24]
  },
  seated_row: {
   id: 'seated_row',
   kind: 'gym3d_row',
   facingYaw: 0,
   // The fully open lever is beyond arm reach with the chest supported.
   male:   { seatOffY: 0.14, hipsZOff: 0.04, rowMin: 0.50, rowMax: 0.94, footX: 0.105 },
   female: { seatOffY: 0.13, hipsZOff: 0.06, rowMin: 0.57, rowMax: 0.94, footX: 0.095 },
   cam: [0.78, 0.18, 2.95, 0.96]
  },
  t_bar_row: {
   id: 't_bar_row',
   kind: 'landmine_row',
   facingYaw: 0,
   male:   { standX: 0, standZ: 1.05, hipHingeDeg: 42, pitchStart: 14, pitchPeak: 34, footX: 0.22 },
   female: { standX: 0, standZ: 1.00, hipHingeDeg: 42, pitchStart: 14, pitchPeak: 32, footX: 0.19 },
   cam: [0.92, 0.18, 3.15, 0.86]
  },
  seated_biceps_curl_machine: {
   id: 'seated_biceps_curl_machine',
   kind: 'gym3d_arm',
   facingYaw: 0,
   male:   { seatX: 0.0645, seatOffY: 0.14, hipsZOff: 0.06, spineLeanX: 18, curlMin: 0.14, curlMax: 0.86 },
   female: { seatX: 0.0645, seatOffY: 0.13, hipsZOff: 0.08, spineLeanX: 18, curlMin: 0.14, curlMax: 0.82 },
   cam: [0.74, 0.20, 2.65, 0.92]
  },
  triceps_extension_machine: {
   id: 'triceps_extension_machine',
   kind: 'gym3d_arm',
   facingYaw: 0,
   male:   { seatX: 0.1015, seatOffY: 0.14, hipsZOff: 0.08, spineLeanX: 14, extMin: 0.08, extMax: 0.86 },
   female: { seatX: 0.1015, seatOffY: 0.13, hipsZOff: 0.10, spineLeanX: 14, extMin: 0.08, extMax: 0.82 },
   cam: [0.74, 0.20, 2.65, 0.92]
  },
  cable_tricep_pushdown: {
   id: 'cable_tricep_pushdown',
   kind: 'cable_column',
   accessory: 'rope_v',
   hole: 14,
   facingYaw: Math.PI,
   male:   { standX: 0, standZ: 0.72, torsoLeanX: 10, startHandY: 1.24, endHandY: 0.84, startHandX: 0.07, endHandX: 0.15, handZ: 0.48 },
   female: { standX: 0, standZ: 0.68, torsoLeanX: 10, startHandY: 1.18, endHandY: 0.80, startHandX: 0.06, endHandX: 0.13, handZ: 0.46 },
   cam: [0.82, 0.18, 2.95, 1.06]
  },
  smith_machine_bench_press: {
   id: 'smith_machine_bench_press',
   kind: 'smith_bench',
   facingYaw: 0,
   male:   { benchZ: 0.42, hipsYOff: 0.105, bodyZ: 0.56, gripHalfX: 0.36, barMin: 0.18, barMax: 0.42, footX: 0.22 },
   female: { benchZ: 0.42, hipsYOff: 0.095, bodyZ: 0.54, gripHalfX: 0.31, barMin: 0.17, barMax: 0.39, footX: 0.19 },
   cam: [0.84, 0.22, 3.20, 0.92]
  },
  leg_press: {
   id: 'leg_press',
   kind: 'gym3d_leg_press',
   facingYaw: Math.PI,
   male:   { seatOffY: 0.14, hipsZOff: 0.02, spineLeanX: -44, sledExtended: 0.12, sledCompressed: 0.88, footHalfX: 0.17 },
   female: { seatOffY: 0.13, hipsZOff: -0.02, spineLeanX: -44, sledExtended: 0.20, sledCompressed: 0.90, footHalfX: 0.15 },
   cam: [0.96, 0.20, 3.25, 0.92]
  },
  leg_extensions: {
   id: 'leg_extensions',
   kind: 'gym3d_leg_ext',
   facingYaw: 0,
   male:   { seatX: 0.2633, seatOffY: 0.14, hipsZOff: -0.02, spineLeanX: -14, extMin: 0.05, extMax: 0.92 },
   female: { seatX: 0.2633, seatOffY: 0.13, hipsZOff: 0.00, spineLeanX: -14, extMin: 0.05, extMax: 0.88 },
   cam: [0.92, 0.18, 2.75, 0.86]
  },
  seated_leg_curl: {
   id: 'seated_leg_curl',
   kind: 'gym3d_leg_curl_seated',
   facingYaw: 0,
   male:   { seatX: 0.2617, seatOffY: 0.14, hipsZOff: -0.02, spineLeanX: -12, curlMin: 0.05, curlMax: 0.92 },
   female: { seatX: 0.2617, seatOffY: 0.13, hipsZOff: 0.00, spineLeanX: -12, curlMin: 0.05, curlMax: 0.88 },
   cam: [0.92, 0.18, 2.75, 0.86]
  },
  lying_hamstring_curl: {
   id: 'lying_hamstring_curl',
   kind: 'gym3d_leg_curl_lying',
   facingYaw: 0,
   male:   { seatX: 0.2258, hipsOffY: 0.10, hipsZ: -0.06, curlMin: 0.05, curlMax: 0.88 },
   female: { seatX: 0.2258, hipsOffY: 0.09, hipsZ: -0.02, curlMin: 0.05, curlMax: 0.84 },
   cam: [0.96, 0.22, 2.85, 0.78]
  },
  cable_hip_abduction: {
   id: 'cable_hip_abduction',
   kind: 'cable_column',
   accessory: 'ankle_cuff',
   hole: 1,
   bilateral: true,
   male:   { sideOffsetX: 0.44, standZ: 0.66, abdStartDeg: 4, abdPeakDeg: 38 },
   female: { sideOffsetX: 0.40, standZ: 0.62, abdStartDeg: 4, abdPeakDeg: 36 },
   cam: [0.40, 0.16, 2.95, 0.92]
  },
  cable_pull_through: {
   id: 'cable_pull_through',
   kind: 'cable_column',
   accessory: 'rope_v',
   hole: 1,
   facingYaw: 0,
   male:   { standX: 0, standZ: 1.02, hingeDeg: 52, kneeFlexDeg: 18, footX: 0.22 },
   female: { standX: 0, standZ: 0.96, hingeDeg: 52, kneeFlexDeg: 18, footX: 0.19 },
   cam: [0.88, 0.18, 3.00, 0.92]
  },
  ab_crunch_machine: {
   id: 'ab_crunch_machine',
   kind: 'gym3d_crunch',
   facingYaw: 0,
   male:   { seatX: 0.2249, hipsY: 0.56, hipsZ: -0.04, crunchMin: 0.05, crunchMax: 0.88 },
   female: { seatX: 0.2249, hipsY: 0.55, hipsZ: -0.06, crunchMin: 0.05, crunchMax: 0.84 },
   cam: [0.92, 0.20, 2.75, 0.88]
  },
  child_s_pose: {
   id: 'child_s_pose',
   kind: 'stretch_mat',
   facingYaw: 0,
   male:   { matTopY: 0.015, reachZ: 0.72, hipBackZ: -0.34, kneeHalfX: 0.17 },
   female: { matTopY: 0.015, reachZ: 0.66, hipBackZ: -0.31, kneeHalfX: 0.15 },
   cam: [0.85, 0.24, 2.55, 0.44]
  },
  seated_hamstring_stretch: {
   id: 'seated_hamstring_stretch',
   kind: 'stretch_mat',
   facingYaw: 0,
   male:   { matTopY: 0.015, hipsY: 0.145, legHalfX: 0.12, reachDeg: 42 },
   female: { matTopY: 0.015, hipsY: 0.135, legHalfX: 0.10, reachDeg: 44 },
   cam: [0.86, 0.22, 2.55, 0.52]
  },
  calf_stretch_against_wall: {
   id: 'calf_stretch_against_wall',
   kind: 'stretch_wall',
   needsWall: true,
   wallZ: 0.78,
   bilateral: true,
   facingYaw: 0,
   male:   { standZ: 0.06, frontFootZ: 0.36, backFootZ: -0.30, palmY: 1.30, palmHalfX: 0.22 },
   female: { standZ: 0.10, frontFootZ: 0.38, backFootZ: -0.24, palmY: 1.24, palmHalfX: 0.19 },
   cam: [1.05, 0.16, 2.75, 0.92]
  },
  wall_chest_stretch_90_degrees: {
   id: 'wall_chest_stretch_90_degrees',
   kind: 'stretch_wall',
   needsWall: true,
   wallZ: 0.78,
   bilateral: true,
   facingYaw: 0,
   male:   { standZ: 0.48, elbowY: 1.34, palmY: 1.60, torsoTurnDeg: 28 },
   female: { standZ: 0.50, elbowY: 1.28, palmY: 1.52, torsoTurnDeg: 28 },
   cam: [0.64, 0.18, 2.65, 1.04]
  },
  triceps_stretch: {
   id: 'triceps_stretch',
   kind: 'stretch_standing',
   bilateral: true,
   facingYaw: 0,
   male:   { footX: 0.15, shoulderFlex: 162, elbowFlex: 132 },
   female: { footX: 0.13, shoulderFlex: 162, elbowFlex: 132 },
   cam: [0.46, 0.16, 2.55, 1.04]
  },
  side_neck_stretch: {
   id: 'side_neck_stretch',
   kind: 'stretch_standing',
   bilateral: true,
   facingYaw: 0,
   male:   { footX: 0.15, neckTiltDeg: 26 },
   female: { footX: 0.13, neckTiltDeg: 26 },
   cam: [0.28, 0.12, 2.30, 1.18]
  },
  bike: {
   id: 'bike',
   kind: 'glb_bike',
   facingYaw: 0,
   male:   { hipsOffY: 0.145, hipsZOff: 0.02, spineLeanX: 22 },
   female: { hipsOffY: 0.132, hipsZOff: 0.03, spineLeanX: 22 },
   cam: [0.92, 0.18, 2.75, 0.96]
  },
  cross_trainer_elliptical: {
   id: 'cross_trainer_elliptical',
   kind: 'glb_elliptical',
   facingYaw: 0,
   male:   { hipsZOff: 0.0, hipsYOff: 0.03, spineLeanX: 6 },
   female: { hipsZOff: 0.0, hipsYOff: 0.02, spineLeanX: 6 },
   cam: [0.92, 0.18, 2.95, 1.05]
  },
  rowing: {
   id: 'rowing',
   kind: 'gym3d_rower',
   facingYaw: 0,
   male:   { seatOffY: 0.142, catchLeanX: 26, finishLeanX: -20 },
   female: { seatOffY: 0.130, catchLeanX: 26, finishLeanX: -20 },
   cam: [0.96, 0.22, 3.15, 0.80]
  },
  treadmill: {
   id: 'treadmill',
   kind: 'gym3d_treadmill',
   facingYaw: 0,
   stridesPerLoop: 3,
   beltLoopM: 3.39,
   male:   { deckOffY: 0.005, standZOff: -0.08, strideHalfM: 0.26, footX: 0.11 },
   female: { deckOffY: 0.005, standZOff: -0.08, strideHalfM: 0.22, footX: 0.10 },
   cam: [0.96, 0.18, 3.15, 1.02]
  }
 }

 function getAnthro(gender) {
  return gender === 'female' ? ANTHRO.female : ANTHRO.male
 }

 function getCore30ContactProfile(exerciseId) {
  if (!exerciseId) return null
  return CORE30_PROFILES[exerciseId] || null
 }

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
  const wall = new THREE.Mesh(geo, mat)
  wall.position.set(0, 1.175, (typeof wallZ === 'number' ? wallZ : 0.78) + 0.04)
  wall.receiveShadow = true
  wall.castShadow = false
  group.add(wall)
  const baseGeo = new THREE.BoxGeometry(2.4, 0.09, 0.095)
  const baseMat = new THREE.MeshStandardMaterial({ color: '#cfd6df', roughness: 0.85, metalness: 0.04 })
  const base = new THREE.Mesh(baseGeo, baseMat)
  base.position.set(0, 0.045, (typeof wallZ === 'number' ? wallZ : 0.78) + 0.036)
  group.add(base)
  group.userData._disposables = [geo, mat, baseGeo, baseMat]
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

 function updateAnkleCuffAccessory(accessory, ankleWorld, pulleyWorld) {
  if (!accessory || !accessory.userData || accessory.userData.kind !== 'ankle_cuff') return
  accessory.position.copy(ankleWorld)
  if (pulleyWorld) {
   const dx = pulleyWorld.x - ankleWorld.x
   const dz = pulleyWorld.z - ankleWorld.z
   accessory.rotation.set(0, Math.atan2(dx, dz) + Math.PI, 0)
  }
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
  const ud = machine.userData || (machine.userData = {})
  const setHL = ud.setCarriageHeightL || machine.setCarriageHeightL
  const setHR = ud.setCarriageHeightR || machine.setCarriageHeightR
  if (ud._core30LastHole !== hole) {
   if (typeof setHL === 'function') setHL(hole)
   if (typeof setHR === 'function') setHR(hole)
   ud._core30LastHole = hole
   delete ud['_core30Pulley_L_' + hole]
   delete ud['_core30Pulley_R_' + hole]
  }
  // Note: In gym3d cable-crossover, L tower is at -X (facing-+Z athlete's RIGHT hand)
  // and R tower is at +X (facing-+Z athlete's LEFT hand). Positive swivel aims inward.
  const origNegX = _getCableAnchorApprox(machine, hole, 'L')
  const origPosX = _getCableAnchorApprox(machine, hole, 'R')

  if (rightTargetWorld) {
   const dx = rightTargetWorld.x - origNegX.x
   const dy = rightTargetWorld.y - origNegX.y
   const dz = Math.max(0.08, rightTargetWorld.z - origNegX.z)
   const horiz = Math.hypot(dx, dz)
   const dist = Math.hypot(horiz, dy)
   const yaw = THREE.MathUtils.clamp(THREE.MathUtils.radToDeg(Math.atan2(dx, dz)), -80, 80)
   const pitch = THREE.MathUtils.clamp(THREE.MathUtils.radToDeg(Math.atan2(dy, Math.max(0.08, horiz))), -38, 48)
   const pull = THREE.MathUtils.clamp((dist - 0.16) / 1.55, 0.04, 0.96)
   if (typeof ud.setPullDirectionL === 'function') ud.setPullDirectionL(yaw)
   if (typeof ud.setPullPitchL === 'function') ud.setPullPitchL(pitch)
   if (typeof ud.setPullL === 'function') ud.setPullL(pull)
  }
  if (leftTargetWorld) {
   const dx = origPosX.x - leftTargetWorld.x
   const dy = leftTargetWorld.y - origPosX.y
   const dz = Math.max(0.08, leftTargetWorld.z - origPosX.z)
   const horiz = Math.hypot(dx, dz)
   const dist = Math.hypot(horiz, dy)
   const yaw = THREE.MathUtils.clamp(THREE.MathUtils.radToDeg(Math.atan2(dx, dz)), -80, 80)
   const pitch = THREE.MathUtils.clamp(THREE.MathUtils.radToDeg(Math.atan2(dy, Math.max(0.08, horiz))), -38, 48)
   const pull = THREE.MathUtils.clamp((dist - 0.16) / 1.55, 0.04, 0.96)
   if (typeof ud.setPullDirectionR === 'function') ud.setPullDirectionR(yaw)
   if (typeof ud.setPullPitchR === 'function') ud.setPullPitchR(pitch)
   if (typeof ud.setPullR === 'function') ud.setPullR(pull)
  }
  machine.updateMatrixWorld(true)
 }

 /* ---- Extract live handle/pad/footplate anchors from a gym3d machine ---- */
 function extractMachineSockets(machine, secondaryMachine) {
  const out = {
   seatBox: null,
   backBox: null,
   footBox: null,
   rollerBox: null,
   handleNodes: [],
   pedalLeft: [],
   pedalRight: [],
   deckBox: null,
   barNode: null,
   benchBox: null
  }
  if (!machine || !global.THREE) return out
  machine.updateMatrixWorld(true)

  const seatMeshes = collectMeshes(machine, /seat|cushion|pad.*hip|thigh.*pad|bench.*pad/i, /back|roller|arm|foot|chest/i)
  const backMeshes = collectMeshes(machine, /back.*pad|backrest|chest.*pad|pad.*back/i, /seat/i)
  const footMeshes = collectMeshes(machine, /foot.*plate|footplate|foot.*rest|foot.*pad|sled.*plate/i, /rubber.*foot|level/i)
  const rollerMeshes = collectMeshes(machine, /roller|shin.*pad|ankle.*pad|leg.*pad/i, /seat|back/i)
  const handleMeshes = collectMeshes(machine, /handle|grip|bar(?!bell)|lever|arm.*handle|lat.*bar|v.*bar|rope/i, /frame|upright|stack|weight|guide|pin|base/i)
  const deckMeshes = collectMeshes(machine, /belt|deck|tread|run/i, /console|rail|upright/i)

  out.seatBox = boxFromMeshes(seatMeshes)
  out.backBox = boxFromMeshes(backMeshes)
  out.footBox = boxFromMeshes(footMeshes)
  out.rollerBox = boxFromMeshes(rollerMeshes)
  out.deckBox = boxFromMeshes(deckMeshes)
  out.handleNodes = handleMeshes

  // Detect left/right pedals for Vinish bike & elliptical GLBs
  machine.traverse(o => {
   const n = (o.name || '').toLowerCase()
   if (o.isMesh && o.visible) {
    if (/pedal.*l|left.*pedal|foot.*l|crank.*l/.test(n)) out.pedalLeft.push(o)
    else if (/pedal.*r|right.*pedal|foot.*r|crank.*r/.test(n)) out.pedalRight.push(o)
   }
   if (/smith.*bar|barbell|bar_assembly|barcarriage/i.test(n) && !out.barNode) out.barNode = o
  })

  if (secondaryMachine) {
   secondaryMachine.updateMatrixWorld(true)
   const bMeshes = collectMeshes(secondaryMachine, /pad|cushion|seat|bench/i, /leg|frame|foot/i)
   out.benchBox = boxFromMeshes(bMeshes) || new THREE.Box3().setFromObject(secondaryMachine)
  }
  return out
 }

 global.CORE30_ANTHRO = ANTHRO
 global.CORE30_CONTACT_PROFILES = CORE30_PROFILES
 global.getCore30Anthro = getAnthro
 global.getCore30ContactProfile = getCore30ContactProfile
 global.createNeutralStudioWall = createNeutralStudioWall
 global.createCableAccessory = createCableAccessory
 global.updateRopeVAccessory = updateRopeVAccessory
 global.updateAnkleCuffAccessory = updateAnkleCuffAccessory
 global.aimCableColumnSinglePass = aimCableColumnSinglePass
 global.aimCableCrossoverSinglePass = aimCableCrossoverSinglePass
 global.extractCore30Sockets = extractMachineSockets
})(typeof window !== 'undefined' ? window : globalThis)
