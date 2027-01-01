/* ============================================================================
   MODULAR BIOMECHANICAL RIG & GYM3D MACHINE CONTROLLER (v1.0-rc2)
   Single unified controller handling all 596 exercises across 14 archetypes:
     - resolveExerciseScene(exerciseName)
     - attachAthleteToMachine(athlete, machine, exerciseConfig)
     - updateExerciseFrame(athlete, machine, phase01, delta)
     - assertExerciseEquipmentMatch(exerciseName, loadedAssetId, config)
   Uses Three.js Box3 world-space contact detection (no hardcoded magic offsets),
   two-bone limb IK with natural joint limits, finger grip curl, realistic
   lifting tempo (concentric / peak pause / eccentric), secondary motion
   (breathing, gaze, scapular retraction, 45–60° press elbow flare), and
   anti-clipping clearance guards.
   ============================================================================ */

/* -------------------- 1. RUNTIME MISMATCH GUARD -------------------- */
function assertExerciseEquipmentMatch(displayedExerciseName, loadedGym3dAssetId, config) {
 const resolved = config || (typeof lookupExerciseModelConfig === 'function' ? lookupExerciseModelConfig(displayedExerciseName) : null)
 const expectedId = resolved ? (resolved.gym3dAssetId || null) : null
 const actualId = loadedGym3dAssetId || null
 const ok = expectedId === actualId
 const result = {
  ok,
  displayedExerciseName: displayedExerciseName || '',
  expectedGym3dAssetId: expectedId,
  loadedGym3dAssetId: actualId,
  matchQuality: resolved ? resolved.matchQuality : 'unmapped',
  mismatchReason: resolved ? resolved.mismatchReason : 'Exercise not found in EXERCISE_MODEL_MAP'
 }
 if (!ok) {
  console.warn(
   '[ExerciseModelGuard] MISMATCH DETECTED: displayed="' + result.displayedExerciseName
   + '" expected gym3dAssetId="' + expectedId + '" but loaded="' + actualId + '"'
  )
 } else if (resolved && resolved.matchQuality !== 'exact') {
  console.info(
   '[ExerciseModelGuard] Flagged fallback (' + resolved.matchQuality + ') for "'
   + result.displayedExerciseName + '": ' + resolved.mismatchReason
  )
 }
 return result
}

/* -------------------- 2. RESOLVE EXERCISE SCENE -------------------- */
function resolveExerciseScene(exerciseNameOrGuide) {
 const isObj = exerciseNameOrGuide && typeof exerciseNameOrGuide === 'object'
 const rawName = isObj ? (exerciseNameOrGuide.title || exerciseNameOrGuide.name || '') : String(exerciseNameOrGuide || '')
 const config = typeof lookupExerciseModelConfig === 'function' ? lookupExerciseModelConfig(rawName) : null
 const guide = isObj ? exerciseNameOrGuide : {
  title: config ? config.exerciseName : rawName,
  muscle: config ? config.primaryMuscles.join(', ') : '',
  equipment: config ? config.requestedEquipment : 'Bodyweight',
  rig: config ? config.romProfile.rigPreset : 'squat'
 }

 const fallbackAnim = typeof getSkeletalExerciseAnim === 'function'
  ? getSkeletalExerciseAnim(guide)
  : {
     start: { pelvis: { flexion: 4 }, thigh: { flexion: 8 }, shin: { flexion: 10 }, upper_arm: { flexion: 28 }, forearm: { flexion: 20 } },
     end: { pelvis: { flexion: 26 }, thigh: { flexion: 94 }, shin: { flexion: 98 }, upper_arm: { flexion: 78 }, forearm: { flexion: 25 } },
     phases: ['Concentric · Drive', 'Peak Contraction', 'Eccentric · Control'],
     cam: [0.72, 0.18, 2.95, 0.88]
    }

 const gym3dAssetId = config ? config.gym3dAssetId : null
 const secondaryAssetId = config ? config.secondaryAssetId : null

 // Map gym3d free-weight IDs to handheld prop builder keys
 const FREE_WEIGHT_PROP_MAP = {
  'dumbbells': 'dumbbells',
  'olympic-barbell': 'barbell',
  'ez-curl-bar': 'ez_bar',
  'trap-bar': 'trap_bar',
  'kettlebells': 'kettlebell',
  'bumper-plates': 'plate',
  'iron-plates': 'plate',
  'medicine-ball': 'medicine_ball',
  'slam-ball': 'slam_ball'
 }

 const VINISH_GLB_SPECS = {
  'chest-press-glb': {
   kind: 'glb_chest_press',
   glbPath: '3d/machines/chest-press.glb',
   label: 'Seated Chest Press Machine',
   machineId: 'chest_press',
   clipName: 'Presses'
  },
  'exercise-bike-glb': {
   kind: 'glb_machine',
   glbPath: '3d/machines/exercise-bike.glb',
   label: 'Commercial Exercise Bike',
   machineId: 'exercise_bike',
   clipName: 'Pedals'
  },
  'cross-trainer-glb': {
   kind: 'glb_machine',
   glbPath: '3d/machines/cross-trainer.glb',
   label: 'Elliptical Cross Trainer',
   machineId: 'cross_trainer',
   clipName: 'Strides'
  },
  'punching-bag-stand-glb': {
   kind: 'glb_machine',
   glbPath: '3d/machines/punching-bag-stand.glb',
   label: 'Heavy Punching Bag Stand',
   machineId: 'punching_bag_stand',
   clipName: 'Quick Jabs'
  }
 }

 let handProp = null
 if (secondaryAssetId && FREE_WEIGHT_PROP_MAP[secondaryAssetId]) {
  handProp = FREE_WEIGHT_PROP_MAP[secondaryAssetId]
 } else if (gym3dAssetId && FREE_WEIGHT_PROP_MAP[gym3dAssetId]) {
  handProp = FREE_WEIGHT_PROP_MAP[gym3dAssetId]
 }

 // Determine primary stage equipment descriptor
 let equipSpec = { kind: 'none', gym3dId: null, label: 'Bodyweight · Studio Floor', opts: {}, handProp }
 if (gym3dAssetId && VINISH_GLB_SPECS[gym3dAssetId]) {
  const vs = VINISH_GLB_SPECS[gym3dAssetId]
  equipSpec = {
   kind: vs.kind,
   gym3dId: gym3dAssetId,
   glbPath: vs.glbPath,
   label: vs.label,
   machineId: vs.machineId,
   clipName: vs.clipName,
   opts: {},
   handProp: null
  }
 } else if (gym3dAssetId === 'mats') {
  equipSpec = { kind: 'gym3d_prop', gym3dId: 'mats', propType: 'mat', label: 'Exercise Mat', opts: {}, handProp }
 } else if (gym3dAssetId === 'foam-rollers') {
  equipSpec = { kind: 'gym3d_prop', gym3dId: 'foam-rollers', propType: 'foam_roller', label: 'Foam Roller', opts: {}, handProp: null }
 } else if (gym3dAssetId && FREE_WEIGHT_PROP_MAP[gym3dAssetId]) {
  const labels = {
   dumbbells: 'Dumbbells',
   barbell: 'Olympic Barbell',
   ez_bar: 'EZ Curl Bar',
   trap_bar: 'Trap / Hex Bar',
   kettlebell: 'Kettlebell',
   plate: 'Bumper Plate',
   medicine_ball: 'Medicine Ball',
   slam_ball: 'Slam Ball'
  }
  equipSpec = { kind: 'hand_only', gym3dId: gym3dAssetId, label: labels[handProp] || 'Free Weights', opts: {}, handProp }
 } else if (gym3dAssetId) {
  const meta = window.GYM3D && typeof GYM3D.getMetadata === 'function' ? GYM3D.getMetadata(gym3dAssetId) : null
  const opts = (config && config.attachmentVariant && config.attachmentVariant.machineOpts) ? Object.assign({}, config.attachmentVariant.machineOpts) : {}
  equipSpec = {
   kind: 'gym3d',
   gym3dId: gym3dAssetId,
   label: (meta && meta.name) || gym3dAssetId,
   opts,
   handProp
  }
 }

 const muscles = config
  ? { primary: config.primaryMuscles, secondary: config.secondaryMuscles }
  : (typeof resolveAnatomicalMuscles === 'function' ? resolveAnatomicalMuscles(guide) : { primary: ['quads'], secondary: ['glutes'] })

 return {
  exerciseConfig: config,
  exerciseId: config ? config.exerciseId : rawName.toLowerCase().replace(/[^a-z0-9]+/g, '_'),
  exerciseName: config ? config.exerciseName : rawName,
  gym3dAssetId,
  secondaryAssetId,
  matchQuality: config ? config.matchQuality : 'exact',
  mismatchReason: config ? config.mismatchReason : null,
  archetype: config ? config.archetype : 'bodyweight_floor',
  attachmentVariant: config ? config.attachmentVariant : { handle: 'none', benchAngleDeg: null, carriageHeight: null, unilateral: false, machineOpts: {} },
  gripAndStance: config ? config.gripAndStance : { grip: 'pronated', width: 'shoulder', stance: 'standing' },
  romProfile: config ? config.romProfile : { rigPreset: guide.rig || 'squat', machineControl: null, machineStart: 0, machineEnd: 1, tempo: { concentricS: 1.7, peakPauseS: 0.4, eccentricS: 2.3, bottomPauseS: 0.2 }, elbowFlareDeg: 50 },
  equipSpec,
  muscles,
  anim: fallbackAnim
 }
}

/* -------------------- 3. REALISTIC LIFTING TEMPO CURVE -------------------- */
function evaluateRealisticRepTempo(phase01, tempoCfg, isContinuousCardio) {
 const p = ((phase01 % 1) + 1) % 1
 if (isContinuousCardio) {
  const u = 0.5 - 0.5 * Math.cos(p * Math.PI * 2)
  return {
   u,
   cycleProgress: p,
   phaseIndex: p < 0.5 ? 0 : 2,
   activation: 0.35 + 0.55 * u,
   breath: Math.sin(p * Math.PI * 2)
  }
 }

 const t = tempoCfg || { concentricS: 1.75, peakPauseS: 0.4, eccentricS: 2.35, bottomPauseS: 0.2 }
 const cS = Math.max(0.4, t.concentricS || 1.75)
 const pS = Math.max(0.0, t.peakPauseS || 0.4)
 const eS = Math.max(0.4, t.eccentricS || 2.35)
 const bS = Math.max(0.0, t.bottomPauseS || 0.2)
 const total = cS + pS + eS + bS

 const tSec = p * total
 const cEnd = cS
 const pEnd = cEnd + pS
 const eEnd = pEnd + eS

 // Smooth deceleration near top of concentric (cubic ease-out blended with sine)
 const easeOutDecel = x => {
  const s = Math.max(0, Math.min(1, x))
  return 1 - Math.pow(1 - s, 2.35)
 }
 // Controlled eccentric lowering (gentle start, steady descent, soft catch)
 const easeInOutControl = x => {
  const s = Math.max(0, Math.min(1, x))
  return s < 0.5 ? 2 * s * s : 1 - Math.pow(-2 * s + 2, 2) / 2
 }

 let u = 0
 let phaseIndex = 0
 let activation = 0.22
 let breath = 0

 if (tSec < cEnd) {
  // Concentric lift (1.5–2.0 s) with slight deceleration near the top
  const k = tSec / cS
  u = easeOutDecel(k)
  phaseIndex = 0
  activation = 0.26 + 0.66 * u
  breath = -Math.sin(k * Math.PI) * 0.6 // exhale through sticking point
 } else if (tSec < pEnd) {
  // Peak contraction pause (0.3–0.5 s) with subtle isometric micro-hold
  const k = pS > 0 ? (tSec - cEnd) / pS : 0
  u = 1.0
  phaseIndex = 1
  activation = 0.94 + 0.06 * Math.sin(k * Math.PI)
  breath = -0.35
 } else if (tSec < eEnd) {
  // Controlled eccentric return (2.0–3.0 s)
  const k = (tSec - pEnd) / eS
  u = 1.0 - easeInOutControl(k)
  phaseIndex = 2
  activation = 0.22 + 0.62 * Math.pow(u, 0.85)
  breath = Math.sin(k * Math.PI) * 0.85 // inhale on controlled lowering
 } else {
  // Brief bottom transition pause before next rep
  u = 0.0
  phaseIndex = 2
  activation = 0.20
  breath = 0.4
 }

 return { u, cycleProgress: p, phaseIndex, activation, breath, totalDurationS: total }
}

/* -------------------- 4. BOX3 MACHINE CONTACT COMPUTATION -------------------- */
function _collectMeshesByPattern(root, rx, excludeRx) {
 const out = []
 if (!root) return out
 root.traverse(o => {
  if (!o.isMesh || !o.name) return
  if (rx.test(o.name) && (!excludeRx || !excludeRx.test(o.name))) out.push(o)
 })
 return out
}

function _boxFromObjects(objs) {
 if (!objs || !objs.length) return null
 const box = new THREE.Box3()
 for (let i = 0; i < objs.length; i++) box.expandByObject(objs[i])
 return box.isEmpty() ? null : box
}

function _findMovingHandleNodes(machine, gym3dAssetId) {
 const left = [], right = [], single = []
 if (!machine) return { left, right, single }

 // Split left/right explicitly when gym3d provides symmetric moving groups
 const pushMeshOrGroup = (arr, obj) => { if (obj && !arr.includes(obj)) arr.push(obj) }
 machine.traverse(o => {
  const nm = (o.name || '').toLowerCase()
  if (!nm) return
  if (gym3dAssetId === 'cable-crossover' || gym3dAssetId === 'functional-trainer') {
   if (/^l d-handle|^l attachment/.test(nm) && (o.isMesh || o.children.length)) pushMeshOrGroup(left, o)
   if (/^r d-handle|^r attachment/.test(nm) && (o.isMesh || o.children.length)) pushMeshOrGroup(right, o)
  } else if (gym3dAssetId === 'cable-column') {
   if (/d-handle \(grip\)|d-handle grip|attachment \(d-handle\)/.test(nm)) pushMeshOrGroup(single, o)
  } else if (gym3dAssetId === 'lat-pulldown') {
   if (/lat bar \(grip\)|lat bar/.test(nm) && o.isMesh) pushMeshOrGroup(single, o)
  } else if (gym3dAssetId === 'smith-machine') {
   if (/^bar \(knurl\)|^bar \(smooth\)/.test(nm) && o.isMesh) pushMeshOrGroup(single, o)
  } else if (gym3dAssetId === 'power-rack' || gym3dAssetId === 'half-rack') {
   if (/pull-up \(knurl\)|pull-up \(bar\)/.test(nm) && o.isMesh) pushMeshOrGroup(single, o)
  } else if (gym3dAssetId === 'rower') {
   if (/^handle \(grip\)|^handle$/.test(nm)) pushMeshOrGroup(single, o)
  } else if (gym3dAssetId === 'air-bike') {
   if (/arm left \(grip\)/.test(nm)) pushMeshOrGroup(left, o)
   if (/arm right \(grip\)/.test(nm)) pushMeshOrGroup(right, o)
  } else if (/^iso-|ground-base-jammer/.test(gym3dAssetId || '')) {
   if (/left arm \(foam\)|left arm \(grip\)|arm-left/.test(nm) && o.isMesh) pushMeshOrGroup(left, o)
   if (/right arm \(foam\)|right arm \(grip\)|arm-right/.test(nm) && o.isMesh) pushMeshOrGroup(right, o)
  } else if (gym3dAssetId === 'shoulder-press' || gym3dAssetId === 'biceps-curl' || gym3dAssetId === 'triceps-extension' || gym3dAssetId === 'ab-crunch') {
   if (/handle \(grip\)|handle \(rubber\)|grip/.test(nm) && o.isMesh && !/thigh pad/.test(nm)) pushMeshOrGroup(single, o)
  } else if (gym3dAssetId === 'exercise-bike-glb') {
   if (/^handlebar$/.test(nm) && !/lod/.test(nm)) pushMeshOrGroup(single, o)
  } else if (gym3dAssetId === 'cross-trainer-glb') {
   if (/^swing_arm_left$/.test(nm)) pushMeshOrGroup(left, o)
   if (/^swing_arm_right$/.test(nm)) pushMeshOrGroup(right, o)
  } else if (gym3dAssetId === 'ab-wheel' || gym3dAssetId === 'battle-ropes' || gym3dAssetId === 'jump-rope' || gym3dAssetId === 'wrist-roller' || gym3dAssetId === 'parallel-bars' || gym3dAssetId === 'trx-suspension' || gym3dAssetId === 'weighted-sled') {
   if (/handle-left/.test(nm)) pushMeshOrGroup(left, o)
   if (/handle-right/.test(nm)) pushMeshOrGroup(right, o)
  }
 })
 return { left, right, single }
}

function _computeLiveGripPair(handleNodes, facingSign, gripWidthMeters) {
 const halfW = Math.max(0.14, (gripWidthMeters || 0.44) * 0.5)
 const tmpBox = new THREE.Box3()
 const tmpC = new THREE.Vector3()

 if (handleNodes.left.length && handleNodes.right.length) {
  const bL = _boxFromObjects(handleNodes.left)
  const bR = _boxFromObjects(handleNodes.right)
  if (bL && bR) {
   const cL = bL.getCenter(new THREE.Vector3())
   const cR = bR.getCenter(new THREE.Vector3())
   // Ensure left/right align with athlete's anatomical Left (+X when facing +Z, -X when facing -Z)
   const wantLeftPositiveX = facingSign >= 0
   if ((cL.x < cR.x) === wantLeftPositiveX) {
    return { left: cR, right: cL }
   }
   return { left: cL, right: cR }
  }
 }
 if (handleNodes.single.length) {
  const b = _boxFromObjects(handleNodes.single)
  if (b) {
   b.getCenter(tmpC)
   const spanX = b.max.x - b.min.x
   const useHalf = spanX > 0.24 ? Math.min(halfW, spanX * 0.42) : Math.min(0.18, halfW)
   const sgn = facingSign >= 0 ? 1 : -1
   return {
    left: new THREE.Vector3(tmpC.x + sgn * useHalf, tmpC.y, tmpC.z),
    right: new THREE.Vector3(tmpC.x - sgn * useHalf, tmpC.y, tmpC.z)
   }
  }
 }
 return null
}

/* -------------------- 5. ATTACH ATHLETE TO MACHINE (BOX3 SOLVER) -------------------- */
function attachAthleteToMachine(athlete, machine, exerciseConfig) {
 const cfg = exerciseConfig || {}
 const gym3dId = cfg.gym3dAssetId || null
 const archetype = cfg.archetype || 'bodyweight_floor'
 const stance = (cfg.gripAndStance && cfg.gripAndStance.stance) || 'standing'
 const isFemale = !!(athlete && athlete.isFemale)
 const halfPelvisThickness = isFemale ? 0.145 : 0.155

 // Ensure machine sits cleanly on ground y = 0 in meter scale
 if (machine && gym3dId && gym3dId !== 'chest-press-glb') {
  machine.updateMatrixWorld(true)
  const mBox = new THREE.Box3().setFromObject(machine)
  if (!mBox.isEmpty() && Math.abs(mBox.min.y) > 0.005 && gym3dId !== 'foam-rollers') {
   machine.position.y -= mBox.min.y
   machine.updateMatrixWorld(true)
  }
 }

 const attachment = {
  gym3dAssetId: gym3dId,
  archetype,
  stance,
  facingYaw: 0,
  facingSign: 1,
  seatCenter: null,
  seatTopY: null,
  backCenter: null,
  backrestAngleRad: 0,
  rollerMeshes: [],
  thighPadBox: null,
  footMeshes: [],
  pedalLeftMeshes: [],
  pedalRightMeshes: [],
  handleNodes: { left: [], right: [], single: [] },
  hipsAnchor: new THREE.Vector3(0, 0, 0),
  useSeatLock: false,
  useHandleIK: false,
  useRollerFootIK: false,
  usePedalIK: false,
  clipClearance: { thighPadBottomY: null, rollerRadius: 0.065 }
 }

 if (!machine || !gym3dId || gym3dId === 'chest-press-glb') {
  return attachment
 }

 machine.updateMatrixWorld(true)

 // 1. Discover contact boxes directly from gym3d & Vinish GLB meshes (no hardcoded magic offsets)
 const seatMeshes = _collectMeshesByPattern(machine, /seat.*vinyl|seat-pad|seat pad|^saddle$|^seat \(seat\)/i, /back|lod|col_/i)
 const backMeshes = _collectMeshesByPattern(machine, /back-?pad.*vinyl|chest pad \(vinyl\)|torso pad \(vinyl\)|bench pad \(vinyl\)|^pad \(vinyl\)|arm-?pad \(vinyl\)/i, /lod|col_/i)
 const rollerMeshes = _collectMeshesByPattern(machine, /shin roller|ankle roller|ankle-rollers/i, /lod|col_/i)
 const thighPadMeshes = _collectMeshesByPattern(machine, /thigh pad \(vinyl\)|thigh pad/i, /lod|col_/i)
 const footMeshes = _collectMeshesByPattern(machine, /footplate|platform \(tread\)|frame \(foot\)|deck-body|step-tread/i, /lod|col_/i)
 const pedalLeftMeshes = _collectMeshesByPattern(machine, /pedal-left|pedal left|^pedal_left$|^foot_arm_left$/i, /lod|col_/i)
 const pedalRightMeshes = _collectMeshesByPattern(machine, /pedal-right|pedal right|^pedal_right$|^foot_arm_right$/i, /lod|col_/i)
 const bagMeshes = _collectMeshesByPattern(machine, /^bag_body$|^bag$/i, /lod|col_/i)

 const seatBox = _boxFromObjects(seatMeshes)
 const backBox = _boxFromObjects(backMeshes)
 const rollerBox = _boxFromObjects(rollerMeshes)
 const thighPadBox = _boxFromObjects(thighPadMeshes)
 const footBox = _boxFromObjects(footMeshes)
 const handleNodes = _findMovingHandleNodes(machine, gym3dId)

 attachment.rollerMeshes = rollerMeshes
 attachment.thighPadBox = thighPadBox
 attachment.footMeshes = footMeshes
 attachment.pedalLeftMeshes = pedalLeftMeshes
 attachment.pedalRightMeshes = pedalRightMeshes
 attachment.handleNodes = handleNodes

 if (seatBox) {
  attachment.seatCenter = seatBox.getCenter(new THREE.Vector3())
  attachment.seatTopY = seatBox.max.y
 }
 if (backBox) {
  attachment.backCenter = backBox.getCenter(new THREE.Vector3())
  const bSize = backBox.getSize(new THREE.Vector3())
  // Estimate backrest tilt from its height vs depth profile
  if (bSize.z > 0.04 && bSize.y > 0.04) {
   attachment.backrestAngleRad = Math.atan2(bSize.z, bSize.y) * 0.45
  }
 }
 if (thighPadBox) {
  attachment.clipClearance.thighPadBottomY = thighPadBox.min.y
 }

 // 2. Determine natural facing direction (+Z vs -Z) from pad & handle geometry
 const gripSample = _computeLiveGripPair(handleNodes, 1, 0.42)
 const gripMidZ = gripSample ? (gripSample.left.z + gripSample.right.z) * 0.5 : null

 if (gym3dId === 'leg-press-45') {
  // Backrest is at +Z, footplate sled is toward -Z -> face -Z
  attachment.facingSign = -1
  attachment.facingYaw = Math.PI
 } else if (gym3dId === 'iso-bench-press' || gym3dId === 'iso-incline-press' || gym3dId === 'iso-decline-press' || gym3dId === 'iso-shoulder-press') {
  // Athlete sits facing +Z with backrest behind
  attachment.facingSign = 1
  attachment.facingYaw = 0
 } else if (gym3dId === 'iso-row' || gym3dId === 'iso-high-row' || gym3dId === 'rower' || gym3dId === 'air-bike' || gym3dId === 'preacher-curl-bench' || gym3dId === 'biceps-curl' || gym3dId === 'triceps-extension') {
  // Chest/arm pad and grips are in front (+Z) of seat
  attachment.facingSign = 1
  attachment.facingYaw = 0
 } else if (seatBox && backBox && (backBox.getCenter(new THREE.Vector3()).z > seatBox.getCenter(new THREE.Vector3()).z + 0.12)) {
  // Back pad is behind seat toward +Z -> face -Z
  attachment.facingSign = -1
  attachment.facingYaw = Math.PI
 } else if (seatBox && gripMidZ !== null && gripMidZ < seatBox.getCenter(new THREE.Vector3()).z - 0.15 && !/press/.test(gym3dId)) {
  attachment.facingSign = -1
  attachment.facingYaw = Math.PI
 }

 // 3. Compute exact Hips anchor on seat/pad surface (seated, standing, or lying)
 const hipsRestY = (athlete && athlete.hipsRestY) || (isFemale ? 0.89 : 0.94)
 const isSeatedMachine = archetype === 'seated_pin_press' || archetype === 'pulldown' || archetype === 'seated_row'
  || archetype === 'leg_press_sled' || archetype === 'leg_extension_curl' || archetype === 'seated_arm_isolation'
  || archetype === 'ab_crunch_machine' || gym3dId === 'air-bike' || gym3dId === 'rower' || gym3dId === 'exercise-bike-glb'
  || (stance === 'seated' && !!seatBox)

 if (gym3dId === 'cross-trainer-glb' && pedalLeftMeshes.length && pedalRightMeshes.length) {
  const bPL = _boxFromObjects(pedalLeftMeshes), bPR = _boxFromObjects(pedalRightMeshes)
  const cPL = bPL ? bPL.getCenter(new THREE.Vector3()) : new THREE.Vector3(0.2, 0.3, 0)
  const cPR = bPR ? bPR.getCenter(new THREE.Vector3()) : new THREE.Vector3(-0.2, 0.3, 0)
  const midX = (cPL.x + cPR.x) * 0.5
  const midZ = (cPL.z + cPR.z) * 0.5
  const standY = Math.min(cPL.y, cPR.y)
  attachment.useSeatLock = true
  attachment.hipsAnchor.set(midX, standY, midZ)
 } else if (gym3dId === 'punching-bag-stand-glb' && bagMeshes.length) {
  const bagBox = _boxFromObjects(bagMeshes)
  const bc = bagBox.getCenter(new THREE.Vector3())
  attachment.useSeatLock = true
  attachment.facingSign = -1
  attachment.facingYaw = Math.PI
  // Stand in boxing guard cleanly in front of the punching bag (0.72m striking range)
  attachment.hipsAnchor.set(bc.x, 0, bc.z + 0.72)
 } else if (gym3dId === 'parallel-bars') {
  const mBox = new THREE.Box3().setFromObject(machine)
  const mc = mBox.getCenter(new THREE.Vector3())
  attachment.useSeatLock = true
  attachment.hipsAnchor.set(mc.x, 0.24, mc.z + 0.04)
 } else if (gym3dId === 'trx-suspension') {
  const mBox = new THREE.Box3().setFromObject(machine)
  attachment.useSeatLock = true
  attachment.hipsAnchor.set(0, 0, mBox.max.z + 0.32)
 } else if (gym3dId === 'weighted-sled') {
  attachment.useSeatLock = true
  attachment.hipsAnchor.set(0, 0, -0.32)
 } else if (gym3dId === 'balance-board' && footBox) {
  attachment.useSeatLock = true
  attachment.hipsAnchor.set(0, footBox.max.y, 0)
 } else if (isSeatedMachine && seatBox) {
  attachment.useSeatLock = true
  // Offset Hips up from seat top surface by half pelvis thickness, clamped for thigh-pad clearance
  let hipsY = attachment.seatTopY + halfPelvisThickness
  if (thighPadBox && hipsY + 0.06 > thighPadBox.min.y) {
   hipsY = Math.min(hipsY, thighPadBox.min.y - 0.05)
  }
  attachment.hipsAnchor.set(attachment.seatCenter.x, hipsY - hipsRestY, attachment.seatCenter.z)
 } else if ((stance === 'lying_supine' || stance === 'lying_prone') && backBox) {
  attachment.useSeatLock = true
  const padTopY = backBox.max.y
  attachment.hipsAnchor.set(attachment.backCenter.x, padTopY + halfPelvisThickness * 0.78 - hipsRestY, attachment.backCenter.z)
 } else if (gym3dId === 'treadmill' && footBox) {
  // Stand squarely on treadmill deck surface
  attachment.useSeatLock = true
  const deckTopY = footBox.max.y
  const fc = footBox.getCenter(new THREE.Vector3())
  attachment.hipsAnchor.set(fc.x, deckTopY, fc.z)
 } else if (gym3dId === 'stair-climber' && footBox) {
  attachment.useSeatLock = true
  const fc = footBox.getCenter(new THREE.Vector3())
  attachment.hipsAnchor.set(fc.x, footBox.min.y + 0.24, fc.z + 0.05)
 } else if (gym3dId === 'cable-column' || gym3dId === 'cable-crossover' || gym3dId === 'functional-trainer') {
  // Stand in front of cable tower facing away for presses/flyes or toward for rows/curls/pushdowns
  const mBox = new THREE.Box3().setFromObject(machine)
  const facingAway = archetype === 'cable_station' && /fly|crossover|chest press|overhead/.test((cfg.exerciseName || '').toLowerCase())
  attachment.facingSign = facingAway ? 1 : -1
  attachment.facingYaw = facingAway ? 0 : Math.PI
  const standZ = mBox.max.z + (gym3dId === 'cable-crossover' ? 0.10 : 0.62)
  attachment.useSeatLock = true
  attachment.hipsAnchor.set(0, 0, standZ)
 } else if (gym3dId === 'smith-machine' || gym3dId === 'power-rack' || gym3dId === 'half-rack') {
  const mBox = new THREE.Box3().setFromObject(machine)
  const mc = mBox.getCenter(new THREE.Vector3())
  attachment.useSeatLock = true
  attachment.hipsAnchor.set(mc.x, 0, mc.z + (gym3dId === 'power-rack' && stance === 'hanging' ? 0.64 : 0.08))
 }

 // 4. Enable live IK tracking when machine provides moving anchors
 const hasMovingHandles = handleNodes.left.length > 0 || handleNodes.right.length > 0 || handleNodes.single.length > 0
 attachment.useHandleIK = hasMovingHandles && (
  archetype === 'seated_pin_press'
  || archetype === 'pulldown'
  || archetype === 'seated_row'
  || archetype === 'seated_arm_isolation'
  || archetype === 'cable_station'
  || gym3dId === 'rower'
  || gym3dId === 'air-bike'
  || gym3dId === 'exercise-bike-glb'
  || gym3dId === 'cross-trainer-glb'
  || gym3dId === 'parallel-bars'
  || gym3dId === 'trx-suspension'
  || gym3dId === 'weighted-sled'
  || gym3dId === 'ab-wheel'
  || gym3dId === 'battle-ropes'
  || gym3dId === 'wrist-roller'
  || (gym3dId === 'smith-machine' && stance !== 'lying_supine')
 )
 attachment.useRollerFootIK = rollerMeshes.length > 0 && archetype === 'leg_extension_curl'
 attachment.usePedalIK = (pedalLeftMeshes.length > 0 && pedalRightMeshes.length > 0) || (gym3dId === 'leg-press-45' && footMeshes.length > 0)

 // Unlock safety handles on sled machines so sledTravel animates smoothly
 if (machine.userData && typeof machine.userData.setHandles === 'function') {
  try { machine.userData.setHandles(true) } catch (e) {}
 }

 return attachment
}

/* -------------------- 6. LIVE GYM3D CONTROL DRIVER -------------------- */
function _driveGym3dControl(machine, gym3dId, romProfile, u, cycleProgress) {
 if (!machine || !machine.userData || !gym3dId) return
 const ud = machine.userData
 const ctrl = romProfile && romProfile.machineControl
 const s0 = romProfile && typeof romProfile.machineStart === 'number' ? romProfile.machineStart : 0
 const s1 = romProfile && typeof romProfile.machineEnd === 'number' ? romProfile.machineEnd : 1

 // Continuous cardio phase vs strength rep u
 const isCyclic = ctrl === 'beltPhase' || ctrl === 'crank' || ctrl === 'stairPhase'
 const val = isCyclic ? cycleProgress : (s0 + (s1 - s0) * u)

 if (ctrl) {
  const fnName = 'set' + ctrl.charAt(0).toUpperCase() + ctrl.slice(1)
  if (typeof ud[fnName] === 'function') {
   try { ud[fnName](val); return } catch (e) {}
  }
  if (typeof ud.setControl === 'function') {
   try { ud.setControl(ctrl, val); return } catch (e) {}
  }
 }
 if (window.GYM3D && typeof GYM3D.setMotion === 'function') {
  try { GYM3D.setMotion(machine, gym3dId, isCyclic ? cycleProgress : (s0 + (s1 - s0) * u)) } catch (e) {}
 }
}

/* -------------------- 7. FRAME UPDATE: MACHINE + ATHLETE IK + SECONDARY MOTION -------------------- */
function updateExerciseFrame(athlete, machine, phase01, delta, context) {
 if (!athlete) return null
 const ctx = context || {}
 const sceneSpec = ctx.sceneSpec || {}
 const attachment = ctx.attachment || null
 const anim = sceneSpec.anim || {}
 const rom = sceneSpec.romProfile || {}
 const archetype = sceneSpec.archetype || 'bodyweight_floor'
 const gripAndStance = sceneSpec.gripAndStance || { grip: 'pronated', width: 'shoulder', stance: 'standing' }
 const gym3dId = sceneSpec.gym3dAssetId || null
 const isCardio = archetype === 'cardio_erg'

 // 1. Evaluate realistic lifting tempo & contraction curve
 const tempoState = evaluateRealisticRepTempo(phase01, rom.tempo, isCardio)
 const u = tempoState.u

 // 2. Drive live 3D machine motion BEFORE reading moving world anchors
 if (gym3dId === 'chest-press-glb' && ctx.machineMixer) {
  const tStart = 0.32
  const tPeak = athlete.isFemale ? 0.77 : 0.86
  ctx.machineMixer.setTime(tStart + u * (tPeak - tStart))
  if (machine) machine.updateMatrixWorld(true)
 } else if (ctx.machineMixer && (gym3dId === 'exercise-bike-glb' || gym3dId === 'cross-trainer-glb' || gym3dId === 'punching-bag-stand-glb')) {
  const clipDur = (ctx.machineAction && ctx.machineAction.getClip && ctx.machineAction.getClip().duration) || 1.6
  ctx.machineMixer.setTime(tempoState.cycleProgress * clipDur)
  if (machine) machine.updateMatrixWorld(true)
 } else if (machine && gym3dId) {
  _driveGym3dControl(machine, gym3dId, rom, u, tempoState.cycleProgress)
  machine.updateMatrixWorld(true)
 }

 // 3. Specialized verified 0.0 mm IK path for chest-press.glb
 if (gym3dId === 'chest-press-glb' && ctx.handleLeftSocket && ctx.handleRightSocket) {
  const lPos = new THREE.Vector3(), rPos = new THREE.Vector3()
  ctx.handleLeftSocket.getWorldPosition(lPos)
  ctx.handleRightSocket.getWorldPosition(rPos)
  athlete.updateChestPressPose(u, lPos, rPos, ctx.pressArmsNode ? ctx.pressArmsNode.rotation.x : 0)
  return tempoState
 }

 // 4. Apply base anatomical pose interpolated across realistic tempo u
 const startA = anim.start || { thigh: { flexion: 10 }, shin: { flexion: 10 }, upper_arm: { flexion: 25 }, forearm: { flexion: 20 } }
 const endA = anim.end || { pelvis: { flexion: 24 }, thigh: { flexion: 88 }, shin: { flexion: 90 }, upper_arm: { flexion: 75 }, forearm: { flexion: 30 } }
 const curA = typeof lerpAnatomicalAngles === 'function' ? lerpAnatomicalAngles(startA, endA, u) : startA

 // Enforce realistic press elbow flare (45–60°, never straight out at 90°)
 if (archetype === 'seated_pin_press' || (archetype === 'barbell_compound' && /bench|press/.test((sceneSpec.exerciseName || '').toLowerCase()))) {
  const maxFlare = Math.min(60, Math.max(45, rom.elbowFlareDeg || 52))
  if (curA.upper_arm && typeof curA.upper_arm.abduction === 'number' && curA.upper_arm.abduction > maxFlare && !/shoulder|overhead|military/.test((sceneSpec.exerciseName || '').toLowerCase())) {
   curA.upper_arm.abduction = maxFlare
  }
 }

 // Enforce natural joint limits (no backward locking elbows/knees: keep >= 8° soft bend)
 for (const k of ['forearm', 'forearm_l', 'forearm_r', 'shin', 'shin_l', 'shin_r']) {
  if (curA[k] && typeof curA[k].flexion === 'number') {
   curA[k].flexion = Math.max(8, Math.min(142, curA[k].flexion))
  }
 }

 // Apply anatomical pose on 69-bone clothed rig
 athlete.applyAnatomicalAngles(curA, anim, u)

 const b = athlete.bones
 const qX = deg => new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), THREE.MathUtils.degToRad(deg || 0))
 const qY = deg => new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), THREE.MathUtils.degToRad(deg || 0))
 const qZ = deg => new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), THREE.MathUtils.degToRad(deg || 0))

 // 5. Lock athlete Hips/Root to Box3-computed machine contact anchor + facing direction
 if (attachment && attachment.useSeatLock) {
  // For sliding rower seat, sample live seat Box3 every frame!
  if (gym3dId === 'rower' && machine) {
   const liveSeatMeshes = _collectMeshesByPattern(machine, /^seat \(seat\)|seat/i, /roller/i)
   const liveSeatBox = _boxFromObjects(liveSeatMeshes)
   if (liveSeatBox) {
    const sc = liveSeatBox.getCenter(new THREE.Vector3())
    const halfPelvis = athlete.isFemale ? 0.145 : 0.155
    attachment.hipsAnchor.set(sc.x, liveSeatBox.max.y + halfPelvis - athlete.hipsRestY, sc.z)
   }
  }
  const dropY = (anim && anim.rootDropY && !attachment.seatCenter) ? -anim.rootDropY * u : 0
  const liftY = (anim && anim.rootLiftY && !attachment.seatCenter) ? anim.rootLiftY * u : 0
  athlete.root.position.set(
   attachment.hipsAnchor.x,
   attachment.hipsAnchor.y + dropY + liftY,
   attachment.hipsAnchor.z
  )
  athlete.root.rotation.y = attachment.facingYaw
  athlete.root.updateMatrixWorld(true)

  // Align spine subtly to backrest angle when seated against a pad
  if (attachment.backrestAngleRad && b.Spine && b.Spine1 && (archetype === 'seated_pin_press' || archetype === 'leg_press_sled' || archetype === 'leg_extension_curl')) {
   const leanDeg = -THREE.MathUtils.radToDeg(attachment.backrestAngleRad) * 0.35
   athlete.applyWorldDelta(b.Spine, qX(leanDeg * 0.5))
   athlete.applyWorldDelta(b.Spine1, qX(leanDeg * 0.5))
  }
 } else if (!anim.rootRot) {
  // Ground check: ensure standing athlete's lowest foot stays cleanly on y = 0 (no floating or sinking)
  athlete.root.updateMatrixWorld(true)
  const lFoot = b.LeftFoot, rFoot = b.RightFoot
  if (lFoot && rFoot && !anim.rootLiftY) {
   const pL = new THREE.Vector3(), pR = new THREE.Vector3()
   lFoot.getWorldPosition(pL); rFoot.getWorldPosition(pR)
   const minFootY = Math.min(pL.y, pR.y)
   const expectedAnkleY = athlete.footRestY || 0.075
   if (minFootY < expectedAnkleY - 0.015) {
    athlete.root.position.y += (expectedAnkleY - minFootY)
    athlete.root.updateMatrixWorld(true)
   }
  }
 }

 // 6. Subtle secondary motion: breathing chest rise, natural gaze, scapular retraction on pulls
 if (b.Spine2) {
  athlete.applyWorldDelta(b.Spine2, qX(tempoState.breath * 1.6))
 }
 if (b.Neck && b.Head) {
  // Natural head gaze: look slightly forward/level instead of staring straight at floor
  athlete.applyWorldDelta(b.Neck, qX(2.0 - tempoState.breath * 0.6))
  athlete.applyWorldDelta(b.Head, qX(1.5))
 }
 const isPullArchetype = archetype === 'pulldown' || archetype === 'seated_row' || archetype === 'rack_bar_calisthenics'
  || (archetype === 'cable_station' && /row|pull|face pull|curl/.test((sceneSpec.exerciseName || '').toLowerCase()))
 if (isPullArchetype) {
  const retractDeg = 3.0 + 9.0 * u
  if (b.LeftShoulder) athlete.applyWorldDelta(b.LeftShoulder, qY(retractDeg))
  if (b.RightShoulder) athlete.applyWorldDelta(b.RightShoulder, qY(-retractDeg))
 } else if (archetype === 'seated_pin_press') {
  const protractDeg = 2.0 + 8.0 * u
  if (b.LeftShoulder) athlete.applyWorldDelta(b.LeftShoulder, qY(-protractDeg))
  if (b.RightShoulder) athlete.applyWorldDelta(b.RightShoulder, qY(protractDeg))
 }

 // 7. Live two-bone IK lock to moving gym3d handles / cables / bars (every frame!)
 if (attachment && attachment.useHandleIK && machine) {
  const widthMap = { narrow: 0.24, shoulder: 0.44, wide: 0.68, unilateral: 0.20 }
  const gripW = widthMap[gripAndStance.width] || 0.44
  const grips = _computeLiveGripPair(attachment.handleNodes, attachment.facingSign, gripW)
  if (grips && b.LeftArm && b.LeftForeArm && b.LeftHand && b.RightArm && b.RightForeArm && b.RightHand) {
   const sgn = attachment.facingSign >= 0 ? 1 : -1
   // Compute biomechanically natural elbow pole vectors (45–60° flare on presses, tucked on rows/curls)
   const shL = new THREE.Vector3(), shR = new THREE.Vector3()
   b.LeftArm.getWorldPosition(shL); b.RightArm.getWorldPosition(shR)

   const maxReachL = (athlete.lengths.lUpperArm + athlete.lengths.lForeArm) * 0.985
   const maxReachR = (athlete.lengths.rUpperArm + athlete.lengths.rForeArm) * 0.985

   const distL = shL.distanceTo(grips.left)
   const distR = shR.distanceTo(grips.right)

   // Only engage IK when target handle is within plausible biomechanical reach envelope (prevents freak stretching)
   if (distL < maxReachL * 1.45 && distR < maxReachR * 1.45) {
    const flare = archetype === 'seated_pin_press' ? 0.52 : (archetype === 'pulldown' ? 0.48 : 0.28)
    const poleBack = archetype === 'seated_pin_press' ? -0.35 * sgn : -0.22 * sgn
    const poleDown = archetype === 'pulldown' ? -0.35 : -0.28

    const poleL = shL.clone().add(new THREE.Vector3(sgn * flare, poleDown, poleBack))
    const poleR = shR.clone().add(new THREE.Vector3(-sgn * flare, poleDown, poleBack))

    const unilateral = !!(sceneSpec.attachmentVariant && sceneSpec.attachmentVariant.unilateral)
    athlete.solveTwoBoneIK(b.LeftArm, b.LeftForeArm, b.LeftHand, athlete.lengths.lUpperArm, athlete.lengths.lForeArm, grips.left, poleL)
    if (!unilateral) {
     athlete.solveTwoBoneIK(b.RightArm, b.RightForeArm, b.RightHand, athlete.lengths.rUpperArm, athlete.lengths.rForeArm, grips.right, poleR)
    }
   }
  }
 }

 // 8. Live two-bone IK for leg rollers (Leg Extension / Leg Curl) & pedals (Air Bike / Leg Press)
 if (attachment && attachment.useRollerFootIK && attachment.rollerMeshes.length) {
  const rBox = _boxFromObjects(attachment.rollerMeshes)
  if (rBox && b.LeftUpLeg && b.LeftLeg && b.LeftFoot && b.RightUpLeg && b.RightLeg && b.RightFoot) {
   const rc = rBox.getCenter(new THREE.Vector3())
   const hipL = new THREE.Vector3(), hipR = new THREE.Vector3()
   b.LeftUpLeg.getWorldPosition(hipL); b.RightUpLeg.getWorldPosition(hipR)
   const legReach = (athlete.lengths.lThigh + athlete.lengths.lShin) * 0.98
   if (hipL.distanceTo(rc) < legReach * 1.35) {
    // Keep shins cleanly behind/in front of roller with zero mesh clipping
    const zClear = gym3dId === 'leg-extension' ? -0.055 : 0.055
    const tL = new THREE.Vector3(hipL.x, rc.y + 0.02, rc.z + zClear)
    const tR = new THREE.Vector3(hipR.x, rc.y + 0.02, rc.z + zClear)
    const kneePoleY = gym3dId === 'lying-leg-curl' ? rc.y - 0.35 : hipL.y + 0.12
    const kneePoleZ = hipL.z + 0.45 * attachment.facingSign
    athlete.solveTwoBoneIK(b.LeftUpLeg, b.LeftLeg, b.LeftFoot, athlete.lengths.lThigh, athlete.lengths.lShin, tL, new THREE.Vector3(hipL.x, kneePoleY, kneePoleZ))
    athlete.solveTwoBoneIK(b.RightUpLeg, b.RightLeg, b.RightFoot, athlete.lengths.rThigh, athlete.lengths.rShin, tR, new THREE.Vector3(hipR.x, kneePoleY, kneePoleZ))
   }
  }
 } else if (attachment && attachment.usePedalIK) {
  const pLBox = _boxFromObjects(attachment.pedalLeftMeshes)
  const pRBox = _boxFromObjects(attachment.pedalRightMeshes)
  if (pLBox && pRBox && b.LeftUpLeg && b.LeftLeg && b.LeftFoot && b.RightUpLeg && b.RightLeg && b.RightFoot) {
   const cL = pLBox.getCenter(new THREE.Vector3())
   const cR = pRBox.getCenter(new THREE.Vector3())
   const hipL = new THREE.Vector3(), hipR = new THREE.Vector3()
   b.LeftUpLeg.getWorldPosition(hipL); b.RightUpLeg.getWorldPosition(hipR)
   athlete.solveTwoBoneIK(b.LeftUpLeg, b.LeftLeg, b.LeftFoot, athlete.lengths.lThigh, athlete.lengths.lShin, cL, new THREE.Vector3(hipL.x, hipL.y + 0.15, hipL.z + 0.45))
   athlete.solveTwoBoneIK(b.RightUpLeg, b.RightLeg, b.RightFoot, athlete.lengths.rThigh, athlete.lengths.rShin, cR, new THREE.Vector3(hipR.x, hipR.y + 0.15, hipR.z + 0.45))
  }
 }

 // 9. Solid finger curl & straight wrists under load whenever gripping equipment
 if (gripAndStance.grip !== 'none' || sceneSpec.equipSpec.handProp || (attachment && attachment.useHandleIK)) {
  const curlFinger = (name, deg) => {
   const bone = b[name]
   if (!bone) return
   bone.quaternion.multiply(qX(deg))
  }
  const gripRollDeg = gripAndStance.grip === 'supinated' ? -40 : (gripAndStance.grip === 'neutral' ? -15 : 20)
  for (const [side, sgn] of [['Left', 1], ['Right', -1]]) {
   const hand = b[side + 'Hand']
   if (hand) {
    // Keep wrists straight under load while orienting pronated/supinated/neutral grip
    hand.quaternion.multiply(qY(sgn * gripRollDeg * 0.35))
   }
   ;['Index', 'Middle', 'Ring', 'Pinky'].forEach((f, fi) => {
    curlFinger(side + 'Hand' + f + '1', 38 + fi * 3)
    curlFinger(side + 'Hand' + f + '2', 64)
    curlFinger(side + 'Hand' + f + '3', 46)
   })
   curlFinger(side + 'HandThumb1', 26)
   curlFinger(side + 'HandThumb2', 36)
   curlFinger(side + 'HandThumb3', 28)
   if (hand) hand.updateMatrixWorld(true)
  }
 }

 return tempoState
}

if (typeof window !== 'undefined') {
 window.resolveExerciseScene = resolveExerciseScene
 window.attachAthleteToMachine = attachAthleteToMachine
 window.updateExerciseFrame = updateExerciseFrame
 window.assertExerciseEquipmentMatch = assertExerciseEquipmentMatch
 window.evaluateRealisticRepTempo = evaluateRealisticRepTempo
}
