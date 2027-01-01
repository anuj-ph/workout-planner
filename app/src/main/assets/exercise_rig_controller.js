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
 const rawId = isObj ? (exerciseNameOrGuide.exerciseId || exerciseNameOrGuide.id || '') : ''
 const rawName = isObj ? (exerciseNameOrGuide.title || exerciseNameOrGuide.name || '') : String(exerciseNameOrGuide || '')
 const core30 = typeof lookupCore30 === 'function' ? (lookupCore30(rawId) || lookupCore30(rawName)) : null
 const lookupKey = core30 ? (core30.legacyName || core30.displayName || core30.id) : rawName
 const config = typeof lookupExerciseModelConfig === 'function' ? (lookupExerciseModelConfig(lookupKey) || lookupExerciseModelConfig(rawName)) : null
 const guide = isObj ? exerciseNameOrGuide : {
  exerciseId: core30 ? core30.id : undefined,
  title: core30 ? core30.displayName : (config ? config.exerciseName : rawName),
  muscle: core30 ? (core30.primaryMuscles || []).join(', ') : (config ? config.primaryMuscles.join(', ') : ''),
  equipment: core30 ? core30.equipmentLabel : (config ? config.requestedEquipment : 'Bodyweight'),
  rig: (core30 && core30.rigPreset) || (config ? config.romProfile.rigPreset : 'squat')
 }

 const fallbackAnim = typeof getSkeletalExerciseAnim === 'function'
  ? getSkeletalExerciseAnim(guide)
  : {
     start: { pelvis: { flexion: 4 }, thigh: { flexion: 8 }, shin: { flexion: 10 }, upper_arm: { flexion: 28 }, forearm: { flexion: 20 } },
     end: { pelvis: { flexion: 26 }, thigh: { flexion: 94 }, shin: { flexion: 98 }, upper_arm: { flexion: 78 }, forearm: { flexion: 25 } },
     phases: ['Concentric · Drive', 'Peak Contraction', 'Eccentric · Control'],
     cam: [0.72, 0.18, 2.95, 0.88]
    }
 if (core30 && typeof getCore30ContactProfile === 'function') {
  const cp = getCore30ContactProfile(core30.id)
  if (cp && cp.cam) fallbackAnim.cam = cp.cam.slice()
 }

 const gym3dAssetId = core30 ? (core30.gym3dAssetId || null) : (config ? config.gym3dAssetId : null)
 const secondaryAssetId = core30 ? (core30.secondaryAssetId || null) : (config ? config.secondaryAssetId : null)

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

 const muscles = core30
  ? { primary: core30.primaryMuscles || [], secondary: core30.secondaryMuscles || [] }
  : (config
   ? { primary: config.primaryMuscles, secondary: config.secondaryMuscles }
   : (typeof resolveAnatomicalMuscles === 'function' ? resolveAnatomicalMuscles(guide) : { primary: ['quads'], secondary: ['glutes'] }))

 return {
  exerciseConfig: config,
  core30: core30 || null,
  tab: core30 ? core30.tab : null,
  exerciseId: core30 ? core30.id : (config ? config.exerciseId : rawName.toLowerCase().replace(/[^a-z0-9]+/g, '_')),
  exerciseName: core30 ? core30.displayName : (config ? config.exerciseName : rawName),
  gym3dAssetId,
  secondaryAssetId,
  matchQuality: core30 ? 'exact' : (config ? config.matchQuality : 'exact'),
  mismatchReason: core30 ? null : (config ? config.mismatchReason : null),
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
  if (!o.isMesh || o.visible === false) return
  const ownName = o.name || ''
  const parName = (o.parent && o.parent.name) || ''
  const label = ownName + ' ' + parName
  if (rx.test(label) && (!excludeRx || !excludeRx.test(label))) out.push(o)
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

 const pushNode = (arr, obj) => { if (obj && !arr.includes(obj)) arr.push(obj) }
 machine.traverse(o => {
  if (!o.isMesh || o.visible === false) return
  const own = (o.name || '').toLowerCase()
  const par = ((o.parent && o.parent.name) || '').toLowerCase()
  const nm = own + ' ' + par
  if (!nm.trim() || /_lod[12]\b|^col_/i.test(nm)) return

  if (gym3dAssetId === 'cable-crossover' || gym3dAssetId === 'functional-trainer') {
   if (/^l d-handle|^l attachment/.test(own)) pushNode(left, o)
   if (/^r d-handle|^r attachment/.test(own)) pushNode(right, o)
  } else if (gym3dAssetId === 'cable-column') {
   if (/d-handle grip \(knurl\)|d-handle \(grip\)/.test(own)) pushNode(single, o)
  } else if (gym3dAssetId === 'lat-pulldown') {
   if (/lat bar \(grip\)/.test(own)) pushNode(single, o)
  } else if (gym3dAssetId === 'smith-machine') {
   if (/^bar \(knurl\)/.test(own)) pushNode(single, o)
  } else if (gym3dAssetId === 'power-rack' || gym3dAssetId === 'half-rack') {
   if (/pull-up \(knurl\)|pull-up \(bar\)/.test(own)) pushNode(single, o)
  } else if (gym3dAssetId === 'rower') {
   if (/^handle \(grip\)|^handle$/.test(own)) pushNode(single, o)
  } else if (gym3dAssetId === 'air-bike') {
   if (/arm left \(grip\)/.test(own)) pushNode(left, o)
   if (/arm right \(grip\)/.test(own)) pushNode(right, o)
  } else if (/^iso-|ground-base-jammer/.test(gym3dAssetId || '')) {
   if (/left arm \(foam\)|left arm \(grip\)|arm-left/.test(own)) pushNode(left, o)
   if (/right arm \(foam\)|right arm \(grip\)|arm-right/.test(own)) pushNode(right, o)
  } else if (gym3dAssetId === 'ab-crunch') {
   if (/pad carriage \(grip\)/.test(own)) pushNode(single, o)
  } else if (gym3dAssetId === 'shoulder-press') {
   if (/press arm \(grip\)/.test(own)) pushNode(single, o)
  } else if (gym3dAssetId === 'leg-extension' || gym3dAssetId === 'lying-leg-curl' || gym3dAssetId === 'seated-leg-curl') {
   if (/frame \(grip\)/.test(own)) pushNode(single, o)
  } else if (gym3dAssetId === 'leg-press-45') {
   if (/release-left \(foam\)/.test(own)) pushNode(left, o)
   if (/release-right \(foam\)/.test(own)) pushNode(right, o)
  } else if (gym3dAssetId === 'biceps-curl' || gym3dAssetId === 'triceps-extension') {
   if (/handle \(grip\)|handle \(rubber\)|\(grip\)/.test(own) && !/thigh pad|frame/.test(own)) pushNode(single, o)
  } else if (gym3dAssetId === 'exercise-bike-glb') {
   if (/\bhandlebar\b/.test(nm)) pushNode(single, o)
  } else if (gym3dAssetId === 'cross-trainer-glb') {
   if (/swing_arm_left/.test(nm)) pushNode(left, o)
   if (/swing_arm_right/.test(nm)) pushNode(right, o)
  } else if (gym3dAssetId === 'ab-wheel' || gym3dAssetId === 'battle-ropes' || gym3dAssetId === 'jump-rope' || gym3dAssetId === 'wrist-roller' || gym3dAssetId === 'parallel-bars' || gym3dAssetId === 'trx-suspension' || gym3dAssetId === 'weighted-sled') {
   if (/handle-left/.test(nm)) pushNode(left, o)
   if (/handle-right/.test(nm)) pushNode(right, o)
  }
 })
 return { left, right, single }
}

function _sortPairByAnatomicalSide(cA, cB, facingSign) {
 // Anatomical Left is +X when facing +Z (facingSign >= 0), and -X when facing -Z (facingSign < 0)
 const wantLeftPositiveX = facingSign >= 0
 if ((cA.x < cB.x) === wantLeftPositiveX) {
  return { left: cB, right: cA }
 }
 return { left: cA, right: cB }
}

function _computeLiveGripPair(handleNodes, facingSign, gripWidthMeters) {
 const halfW = Math.max(0.10, (gripWidthMeters || 0.44) * 0.5)
 if (handleNodes.left.length && handleNodes.right.length) {
  const bL = _boxFromObjects(handleNodes.left)
  const bR = _boxFromObjects(handleNodes.right)
  if (bL && bR) {
   return _sortPairByAnatomicalSide(
    bL.getCenter(new THREE.Vector3()),
    bR.getCenter(new THREE.Vector3()),
    facingSign
   )
  }
 }
 if (handleNodes.single.length) {
  const b = _boxFromObjects(handleNodes.single)
  if (b) {
   const c = b.getCenter(new THREE.Vector3())
   const spanX = b.max.x - b.min.x
   const useHalf = spanX > 0.20 ? Math.min(halfW, spanX * 0.44) : Math.min(0.10, halfW)
   const sgn = facingSign >= 0 ? 1 : -1
   return {
    left: new THREE.Vector3(c.x + sgn * useHalf, c.y, c.z),
    right: new THREE.Vector3(c.x - sgn * useHalf, c.y, c.z),
    center: c,
    box: b
   }
  }
 }
 return null
}

function _computeLivePedalPair(leftMeshes, rightMeshes, facingSign) {
 const bA = _boxFromObjects(leftMeshes)
 const bB = _boxFromObjects(rightMeshes)
 if (!bA || !bB) return null
 return _sortPairByAnatomicalSide(
  bA.getCenter(new THREE.Vector3()),
  bB.getCenter(new THREE.Vector3()),
  facingSign
 )
}

/* -------------------- 5. ATTACH ATHLETE TO MACHINE (BOX3 SOLVER) -------------------- */
function attachAthleteToMachine(athlete, machine, exerciseConfig, secondaryMachine) {
 const cfg = exerciseConfig || {}
 const gym3dId = cfg.gym3dAssetId || null
 const archetype = cfg.archetype || 'bodyweight_floor'
 const stance = (cfg.gripAndStance && cfg.gripAndStance.stance) || 'standing'
 const rigPreset = (cfg.romProfile && cfg.romProfile.rigPreset) || ''
 const titleLow = (cfg.exerciseName || cfg.title || '').toLowerCase()
 const isFemale = !!(athlete && athlete.isFemale)
 const halfPelvis = isFemale ? 0.135 : 0.145
 const hipsRestY = (athlete && athlete.hipsRestY) || (isFemale ? 0.904 : 0.940)

 // Ensure machines sit cleanly on ground y = 0 in meter scale
 for (const mObj of [machine, secondaryMachine]) {
  if (mObj && gym3dId !== 'chest-press-glb' && gym3dId !== 'foam-rollers') {
   mObj.updateMatrixWorld(true)
   const mBox = new THREE.Box3().setFromObject(mObj)
   if (!mBox.isEmpty() && Math.abs(mBox.min.y) > 0.005) {
    mObj.position.y -= mBox.min.y
    mObj.updateMatrixWorld(true)
   }
  }
 }

 const attachment = {
  gym3dAssetId: gym3dId,
  archetype,
  stance,
  mode: 'free',
  facingYaw: 0,
  facingSign: 1,
  seatCenter: null,
  seatTopY: null,
  seatBox: null,
  backCenter: null,
  backBox: null,
  backrestAngleRad: 0,
  benchBox: null,
  armPadBox: null,
  shoulderPadMeshes: [],
  headPadMeshes: [],
  abFootMeshes: [],
  rollerMeshes: [],
  thighPadBox: null,
  footMeshes: [],
  sledFootMeshes: [],
  pedalLeftMeshes: [],
  pedalRightMeshes: [],
  handleNodes: { left: [], right: [], single: [] },
  hipsAnchor: new THREE.Vector3(0, 0, 0),
  useSeatLock: false,
  useHandleIK: false,
  useRollerFootIK: false,
  usePedalIK: false,
  cableCarriageH: null,
  clipClearance: { thighPadBottomY: null, rollerRadius: 0.065 }
 }

 if (!machine || !gym3dId || gym3dId === 'chest-press-glb') {
  return attachment
 }

 // Unlock safety catches on Leg Press so sledTravel animates smoothly!
 if (machine.userData && typeof machine.userData.setHandles === 'function') {
  try { machine.userData.setHandles('open', { animate: false }) } catch (e) {}
 }

 // Configure cable-column carriage height before reading Box3 anchors
 if (gym3dId === 'cable-column' && machine.userData && typeof machine.userData.setCarriageHeight === 'function') {
  let ch = cfg.attachmentVariant && typeof cfg.attachmentVariant.carriageHeight === 'number'
   ? cfg.attachmentVariant.carriageHeight
   : null
  if (ch === null) {
   if (/curl|upright row|lateral raise|front raise|kickback|pull through|low/.test(titleLow)) ch = 0.08
   else if (/pushdown|pulldown|face pull|crunch|tricep|overhead|high/.test(titleLow)) ch = 0.88
   else ch = 0.50
  }
  attachment.cableCarriageH = ch
  try { machine.userData.setCarriageHeight(ch) } catch (e) {}
 }

 machine.updateMatrixWorld(true)
 if (secondaryMachine) secondaryMachine.updateMatrixWorld(true)

 // 1. Discover contact boxes directly from gym3d & Vinish GLB meshes
 const seatMeshes = _collectMeshesByPattern(machine, /seat pad \(vinyl\)|seat-pad|seat \(vinyl\)|saddle \(saddle\)|\bsaddle\b|^seat \(seat\)/i, /back|lod|col_|frame/i)
 const backMeshes = _collectMeshesByPattern(machine, /back-?pad.*vinyl|chest pad \(vinyl\)|torso pad \(vinyl\)|^pad \(vinyl\)/i, /lod|col_/i)
 const benchMeshes = _collectMeshesByPattern(machine, /bench pad \(vinyl\)|^bench \(vinyl\)/i, /lod|col_/i)
 const armPadMeshes = _collectMeshesByPattern(machine, /arm-?pad.*vinyl/i, /lod|col_/i)
 const rollerMeshes = _collectMeshesByPattern(machine, /shin roller \(vinyl\)|ankle roller \(vinyl\)|ankle-rollers/i, /lod|col_/i)
 const thighPadMeshes = _collectMeshesByPattern(machine, /thigh roller.*vinyl|thigh pad.*vinyl/i, /lod|col_/i)
 const footMeshes = _collectMeshesByPattern(machine, /footplate|platform \(tread\)|frame \(foot\)|deck-body|step-tread/i, /lod|col_/i)
 const sledFootMeshes = _collectMeshesByPattern(machine, /sled \(grip\)/i, /lod|col_/i)
 const pedalLeftMeshes = _collectMeshesByPattern(machine, /pedal-left|pedal left \(pedal\)|\bpedal_left\b|foot_arm_left/i, /lod|col_/i)
 const pedalRightMeshes = _collectMeshesByPattern(machine, /pedal-right|pedal right \(pedal\)|\bpedal_right\b|foot_arm_right/i, /lod|col_/i)
 const bagMeshes = _collectMeshesByPattern(machine, /\bbag_body\b|\bbag\b/i, /lod|col_/i)

 const seatBox = _boxFromObjects(seatMeshes)
 const backBox = _boxFromObjects(backMeshes)
 const benchBox = _boxFromObjects(benchMeshes)
 const armPadBox = _boxFromObjects(armPadMeshes)
 const thighPadBox = _boxFromObjects(thighPadMeshes)
 const footBox = _boxFromObjects(footMeshes)
 const handleNodes = _findMovingHandleNodes(machine, gym3dId)

 attachment.seatBox = seatBox
 attachment.backBox = backBox
 attachment.benchBox = benchBox
 attachment.armPadBox = armPadBox
 attachment.rollerMeshes = rollerMeshes
 attachment.thighPadBox = thighPadBox
 attachment.footMeshes = footMeshes
 attachment.sledFootMeshes = sledFootMeshes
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
  if (bSize.z > 0.04 && bSize.y > 0.04) {
   attachment.backrestAngleRad = Math.atan2(bSize.z, bSize.y) * 0.45
  }
 }
 if (thighPadBox) {
  attachment.clipClearance.thighPadBottomY = thighPadBox.min.y
 }

 // 2. Exact archetype & machine-geometry attachment modes (all Box3-driven)
 if (gym3dId === 'ab-crunch') {
  attachment.mode = 'ab_crunch_bench'
  attachment.shoulderPadMeshes = _collectMeshesByPattern(machine, /shoulder pad \(vinyl\)/i)
  attachment.headPadMeshes = _collectMeshesByPattern(machine, /head pad \(vinyl\)/i)
  attachment.abFootMeshes = _collectMeshesByPattern(machine, /frame \(grip\)/i)
  attachment.useSeatLock = true
  attachment.useHandleIK = true
  attachment.facingSign = 1
  attachment.facingYaw = 0
  const bc = benchBox ? benchBox.getCenter(new THREE.Vector3()) : new THREE.Vector3(0.22, 0.44, -0.02)
  const topY = benchBox ? benchBox.max.y : 0.61
  // Pelvis sits on the rear-center of bench pad, torso reclines onto hinged shoulder/head pad
  attachment.hipsAnchor.set(bc.x, (topY + 0.04) - hipsRestY, bc.z - 0.06)
 } else if (gym3dId === 'lying-leg-curl') {
  attachment.mode = 'prone_leg_curl'
  attachment.useSeatLock = true
  attachment.useHandleIK = handleNodes.single.length > 0
  attachment.useRollerFootIK = rollerMeshes.length > 0
  attachment.facingSign = -1
  attachment.facingYaw = Math.PI
  const bc = benchBox ? benchBox.getCenter(new THREE.Vector3()) : new THREE.Vector3(0.23, 0.54, -0.14)
  const topY = benchBox ? benchBox.max.y : 0.65
  // Hips world target on top of bench near front half so knees sit cleanly at bench front edge (+0.35)
  attachment.hipsAnchor.set(bc.x, topY + 0.11, bc.z + 0.14)
 } else if (gym3dId === 'leg-press-45') {
  attachment.mode = 'leg_press_sled'
  attachment.useSeatLock = true
  attachment.useHandleIK = true
  attachment.usePedalIK = sledFootMeshes.length > 0
  attachment.facingSign = -1
  attachment.facingYaw = Math.PI
  const sc = seatBox ? seatBox.getCenter(new THREE.Vector3()) : new THREE.Vector3(0, 0.43, 0.38)
  const topY = seatBox ? seatBox.max.y : 0.51
  attachment.hipsAnchor.set(sc.x, (topY + 0.09) - hipsRestY, sc.z + 0.08)
 } else if (gym3dId === 'leg-extension' || gym3dId === 'seated-leg-curl') {
  attachment.mode = 'seated_leg_roller'
  attachment.useSeatLock = true
  attachment.useHandleIK = handleNodes.single.length > 0
  attachment.useRollerFootIK = rollerMeshes.length > 0
  attachment.facingSign = 1
  attachment.facingYaw = 0
  const sc = seatBox ? seatBox.getCenter(new THREE.Vector3()) : new THREE.Vector3(0.26, 0.61, 0.10)
  const topY = seatBox ? seatBox.max.y : 0.72
  // Tuck hips slightly back toward back pad so knees align cleanly over front edge of seat
  attachment.hipsAnchor.set(sc.x, (topY + 0.11) - hipsRestY, sc.z - 0.08)
 } else if (gym3dId === 'lat-pulldown') {
  attachment.mode = 'seated_pulldown'
  attachment.useSeatLock = true
  attachment.useHandleIK = true
  // Thigh rollers are at -Z relative to seat -> face -Z toward weight stack!
  attachment.facingSign = -1
  attachment.facingYaw = Math.PI
  const sc = seatBox ? seatBox.getCenter(new THREE.Vector3()) : new THREE.Vector3(0, 0.51, 0.46)
  const topY = seatBox ? seatBox.max.y : 0.55
  let hipsY = topY + halfPelvis
  if (thighPadBox) hipsY = Math.min(hipsY, thighPadBox.min.y - 0.035)
  attachment.hipsAnchor.set(sc.x, hipsY - hipsRestY, sc.z + 0.02)
 } else if (gym3dId === 'shoulder-press' || gym3dId === 'iso-bench-press' || gym3dId === 'iso-incline-press' || gym3dId === 'iso-decline-press' || gym3dId === 'iso-shoulder-press') {
  attachment.mode = 'seated_press'
  attachment.useSeatLock = true
  attachment.useHandleIK = true
  attachment.facingSign = 1
  attachment.facingYaw = 0
  const sc = seatBox ? seatBox.getCenter(new THREE.Vector3()) : new THREE.Vector3(0.17, 0.39, 0.60)
  const topY = seatBox ? seatBox.max.y : 0.44
  attachment.hipsAnchor.set(sc.x, (topY + halfPelvis) - hipsRestY, sc.z - 0.07)
 } else if (gym3dId === 'iso-row' || gym3dId === 'iso-high-row') {
  attachment.mode = 'seated_row'
  attachment.useSeatLock = true
  attachment.useHandleIK = true
  attachment.facingSign = 1
  attachment.facingYaw = 0
  const sc = seatBox ? seatBox.getCenter(new THREE.Vector3()) : new THREE.Vector3(0, 0.83, -0.58)
  const topY = seatBox ? seatBox.max.y : 0.88
  attachment.hipsAnchor.set(sc.x, (topY + halfPelvis * 0.95) - hipsRestY, sc.z + 0.05)
 } else if (gym3dId === 'preacher-curl-bench') {
  attachment.mode = 'preacher_curl'
  attachment.useSeatLock = true
  attachment.useHandleIK = false
  attachment.facingSign = 1
  attachment.facingYaw = 0
  const sc = seatBox ? seatBox.getCenter(new THREE.Vector3()) : new THREE.Vector3(0, 0.48, -0.29)
  const topY = seatBox ? seatBox.max.y : 0.53
  attachment.hipsAnchor.set(sc.x, (topY + halfPelvis) - hipsRestY, sc.z + 0.03)
 } else if (gym3dId === 'smith-machine' && (stance === 'lying_supine' || rigPreset === 'smith_bench' || (/bench|press/.test(titleLow) && !/shoulder|overhead|standing/.test(titleLow)))) {
  attachment.mode = 'smith_bench_supine'
  attachment.useSeatLock = true
  attachment.useHandleIK = true
  attachment.facingSign = 1
  attachment.facingYaw = 0
  const secPads = secondaryMachine ? _collectMeshesByPattern(secondaryMachine, /pad|vinyl|cushion|bench/i, /frame|leg|foot/i) : []
  const secBox = _boxFromObjects(secPads) || (secondaryMachine ? new THREE.Box3().setFromObject(secondaryMachine) : null)
  const padTopY = secBox ? secBox.max.y : 0.41
  const barGrips = _computeLiveGripPair(handleNodes, 1, 0.54)
  const barZ = barGrips ? barGrips.center.z : 0.23
  // Chest sits directly under Smith barZ; hips are +0.44m toward foot end (+Z)
  attachment.benchBox = secBox
  attachment.hipsAnchor.set(0, padTopY + 0.11, barZ + 0.44)
 } else if (gym3dId === 'parallel-bars') {
  attachment.mode = 'dip_suspended'
  attachment.useSeatLock = true
  attachment.useHandleIK = true
  attachment.facingSign = 1
  attachment.facingYaw = 0
  const grips = _computeLiveGripPair(handleNodes, 1, 0.56)
  const railY = grips ? (grips.left.y + grips.right.y) * 0.5 : 1.24
  const railZ = grips ? (grips.left.z + grips.right.z) * 0.5 : 0.06
  attachment.railY = railY
  attachment.hipsAnchor.set(0, railY - 0.10 - hipsRestY, railZ)
 } else if ((gym3dId === 'power-rack' || gym3dId === 'half-rack') && (stance === 'hanging' || rigPreset === 'pullup' || rigPreset === 'assisted_pullup_machine' || rigPreset === 'hanging_leg_raise' || /pull.?up|chin.?up|hanging/.test(titleLow))) {
  attachment.mode = 'pullup_suspended'
  attachment.useSeatLock = true
  attachment.useHandleIK = true
  attachment.facingSign = 1
  attachment.facingYaw = 0
  const grips = _computeLiveGripPair(handleNodes, 1, 0.64)
  const barY = grips ? grips.center.y : 2.18
  const barZ = grips ? grips.center.z : 0.67
  attachment.barY = barY
  attachment.hipsAnchor.set(0, barY - 1.02 - hipsRestY, barZ)
 } else if (gym3dId === 'exercise-bike-glb' || gym3dId === 'air-bike') {
  attachment.mode = 'seated_bike'
  attachment.useSeatLock = true
  attachment.useHandleIK = handleNodes.single.length > 0 || (handleNodes.left.length > 0 && handleNodes.right.length > 0)
  attachment.usePedalIK = pedalLeftMeshes.length > 0 && pedalRightMeshes.length > 0
  attachment.facingSign = 1
  attachment.facingYaw = 0
  const sc = seatBox ? seatBox.getCenter(new THREE.Vector3()) : new THREE.Vector3(0, 0.96, -0.40)
  const topY = seatBox ? seatBox.max.y : 0.99
  attachment.hipsAnchor.set(sc.x, (topY + 0.08) - hipsRestY, sc.z)
 } else if (gym3dId === 'cross-trainer-glb' && pedalLeftMeshes.length && pedalRightMeshes.length) {
  attachment.mode = 'standing_elliptical'
  const bPL = _boxFromObjects(pedalLeftMeshes), bPR = _boxFromObjects(pedalRightMeshes)
  const cPL = bPL ? bPL.getCenter(new THREE.Vector3()) : new THREE.Vector3(0.2, 0.3, 0)
  const cPR = bPR ? bPR.getCenter(new THREE.Vector3()) : new THREE.Vector3(-0.2, 0.3, 0)
  attachment.useSeatLock = true
  attachment.useHandleIK = handleNodes.left.length > 0 && handleNodes.right.length > 0
  attachment.usePedalIK = true
  attachment.hipsAnchor.set((cPL.x + cPR.x) * 0.5, Math.min(cPL.y, cPR.y), (cPL.z + cPR.z) * 0.5)
 } else if (gym3dId === 'punching-bag-stand-glb' && bagMeshes.length) {
  const bc = _boxFromObjects(bagMeshes).getCenter(new THREE.Vector3())
  attachment.useSeatLock = true
  attachment.facingSign = -1
  attachment.facingYaw = Math.PI
  attachment.hipsAnchor.set(bc.x, 0, bc.z + 0.72)
 } else if (gym3dId === 'cable-column' || gym3dId === 'cable-crossover' || gym3dId === 'functional-trainer') {
  attachment.mode = 'cable_standing'
  const mBox = new THREE.Box3().setFromObject(machine)
  const facingAway = /fly|crossover|chest press|overhead/.test(titleLow)
  attachment.facingSign = facingAway ? 1 : -1
  attachment.facingYaw = facingAway ? 0 : Math.PI
  const standZ = gym3dId === 'cable-crossover' ? (mBox.max.z + 0.12) : (gym3dId === 'cable-column' ? 1.18 : (mBox.max.z + 0.45))
  attachment.useSeatLock = true
  attachment.useHandleIK = true
  attachment.hipsAnchor.set(0, 0, standZ)
 } else if (gym3dId === 'rower') {
  attachment.mode = 'seated_rower'
  attachment.useSeatLock = true
  attachment.useHandleIK = true
  attachment.facingSign = 1
  attachment.facingYaw = 0
  const sc = seatBox ? seatBox.getCenter(new THREE.Vector3()) : new THREE.Vector3(0, 0.34, 0)
  const topY = seatBox ? seatBox.max.y : 0.38
  attachment.hipsAnchor.set(sc.x, (topY + halfPelvis) - hipsRestY, sc.z)
 } else if (gym3dId === 'treadmill' && footBox) {
  const fc = footBox.getCenter(new THREE.Vector3())
  attachment.useSeatLock = true
  attachment.hipsAnchor.set(fc.x, footBox.max.y, fc.z)
 } else if (gym3dId === 'stair-climber' && footBox) {
  const fc = footBox.getCenter(new THREE.Vector3())
  attachment.useSeatLock = true
  attachment.hipsAnchor.set(fc.x, footBox.min.y + 0.24, fc.z + 0.05)
 } else if (gym3dId === 'trx-suspension') {
  const mBox = new THREE.Box3().setFromObject(machine)
  attachment.useSeatLock = true
  attachment.useHandleIK = true
  attachment.hipsAnchor.set(0, 0, mBox.max.z + 0.32)
 } else if (gym3dId === 'weighted-sled') {
  attachment.useSeatLock = true
  attachment.useHandleIK = true
  attachment.hipsAnchor.set(0, 0, -0.32)
 } else if (gym3dId === 'balance-board' && footBox) {
  attachment.useSeatLock = true
  attachment.hipsAnchor.set(0, footBox.max.y, 0)
 } else if (seatBox && (stance === 'seated' || archetype === 'seated_arm_isolation')) {
  attachment.useSeatLock = true
  attachment.useHandleIK = handleNodes.single.length > 0 || handleNodes.left.length > 0
  attachment.hipsAnchor.set(attachment.seatCenter.x, (attachment.seatTopY + halfPelvis) - hipsRestY, attachment.seatCenter.z)
 } else if (gym3dId === 'smith-machine' || gym3dId === 'power-rack' || gym3dId === 'half-rack') {
  const mc = new THREE.Box3().setFromObject(machine).getCenter(new THREE.Vector3())
  attachment.useSeatLock = true
  attachment.useHandleIK = gym3dId === 'smith-machine'
  attachment.hipsAnchor.set(mc.x, 0, mc.z + 0.14)
 }

 return attachment
}

/* -------------------- 6. LIVE GYM3D CONTROL DRIVER -------------------- */
function _driveGym3dControl(machine, gym3dId, romProfile, attachment, u, cycleProgress) {
 if (!machine || !machine.userData || !gym3dId) return
 const ud = machine.userData
 const ctrl = romProfile && romProfile.machineControl
 let s0 = romProfile && typeof romProfile.machineStart === 'number' ? romProfile.machineStart : 0
 let s1 = romProfile && typeof romProfile.machineEnd === 'number' ? romProfile.machineEnd : 1

 // Exact biomechanical travel overrides for key machines
 if (gym3dId === 'leg-press-45') {
  // Unlocked sledTravel: 1 = bottom (knees bent), 0 = extended lockout
  s0 = 1.0; s1 = 0.0
  if (typeof ud.setSledTravel === 'function') {
   try { ud.setSledTravel(s0 + (s1 - s0) * u); return } catch (e) {}
  }
 } else if (gym3dId === 'smith-machine' && attachment && attachment.mode === 'smith_bench_supine') {
  // Bench press bar travel: 0.27 (y=0.67 chest) -> 0.50 (y=1.08 full press lockout)
  if (typeof ud.setBarHeight === 'function') {
   try { ud.setBarHeight(0.27 + 0.23 * u); return } catch (e) {}
  }
 } else if (gym3dId === 'cable-column') {
  // Aim cable carriage & D-handle smoothly into standing athlete's hands (setPullPitch takes DEGREES!)
  if (typeof ud.setCarriageHeight === 'function' && attachment && typeof attachment.cableCarriageH === 'number') {
   try { ud.setCarriageHeight(attachment.cableCarriageH) } catch (e) {}
  }
  const ch = (attachment && typeof attachment.cableCarriageH === 'number') ? attachment.cableCarriageH : 0.5
  const p0 = ch < 0.25 ? 0.36 : (ch > 0.7 ? 0.30 : 0.30)
  const p1 = ch < 0.25 ? 0.56 : (ch > 0.7 ? 0.54 : 0.54)
  if (typeof ud.setPull === 'function') {
   try { ud.setPull(p0 + (p1 - p0) * u) } catch (e) {}
  }
  if (typeof ud.setPullPitch === 'function') {
   // Positive degrees angle low-pulley cable up to curled hands; negative degrees angle high-pulley down
   const pitchDeg = ch < 0.25 ? (46 + 18 * u) : (ch > 0.7 ? (-24 - 30 * u) : 0)
   try { ud.setPullPitch(pitchDeg) } catch (e) {}
  }
  return
 }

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
  try { GYM3D.setMotion(machine, gym3dId, val) } catch (e) {}
 }
}

/* -------------------- 7. HELPER: ATHLETE-LOCAL TO WORLD VECTOR -------------------- */
function _athleteLocalOffset(athlete, x, y, z) {
 return new THREE.Vector3(x, y, z).applyQuaternion(athlete.root.quaternion)
}

function _plantSeatedFeet(athlete, seatCenter, seatTopY, facingSign, footZOffset, floorY) {
 const b = athlete.bones
 if (!b.LeftUpLeg || !b.RightUpLeg) return
 const sgn = facingSign >= 0 ? 1 : -1
 const hipL = new THREE.Vector3(), hipR = new THREE.Vector3()
 b.LeftUpLeg.getWorldPosition(hipL); b.RightUpLeg.getWorldPosition(hipR)
 const fy = typeof floorY === 'number' ? floorY : (athlete.footRestY || 0.075)
 const fz = seatCenter.z + sgn * (footZOffset || 0.36)
 const ankleSpread = athlete.isFemale ? 0.16 : 0.18
 const tL = new THREE.Vector3(seatCenter.x + sgn * ankleSpread, fy, fz)
 const tR = new THREE.Vector3(seatCenter.x - sgn * ankleSpread, fy, fz)
 const kneeY = Math.max(fy + 0.34, seatTopY + 0.08)
 const kneeZ = seatCenter.z + sgn * ((footZOffset || 0.36) + 0.14)
 athlete.solveTwoBoneIK(b.LeftUpLeg, b.LeftLeg, b.LeftFoot, athlete.lengths.lThigh, athlete.lengths.lShin, tL, new THREE.Vector3(tL.x, kneeY, kneeZ))
 athlete.solveTwoBoneIK(b.RightUpLeg, b.RightLeg, b.RightFoot, athlete.lengths.rThigh, athlete.lengths.rShin, tR, new THREE.Vector3(tR.x, kneeY, kneeZ))
 athlete.plantFootFlat('Left')
 athlete.plantFootFlat('Right')
}

/* -------------------- 8. FRAME UPDATE: MACHINE + ATHLETE IK + SECONDARY MOTION -------------------- */
function updateExerciseFrame(athlete, machine, phase01, delta, context) {
 if (!athlete) return null
 const ctx = context || {}
 const sceneSpec = ctx.sceneSpec || {}
 const exId = sceneSpec.exerciseId || sceneSpec.id || null
 if (ctx.engineMode !== 'legacy' && exId && typeof updateCore30ExerciseFrame === 'function') {
  const coreRes = updateCore30ExerciseFrame(exId, athlete, machine, phase01, delta, Object.assign({}, ctx, { machine }))
  if (coreRes) return coreRes
 }
 const attachment = ctx.attachment || null
 const anim = sceneSpec.anim || {}
 const rom = sceneSpec.romProfile || {}
 const archetype = sceneSpec.archetype || 'bodyweight_floor'
 const gripAndStance = sceneSpec.gripAndStance || { grip: 'pronated', width: 'shoulder', stance: 'standing' }
 const gym3dId = sceneSpec.gym3dAssetId || null
 const titleLow = (sceneSpec.exerciseName || sceneSpec.title || '').toLowerCase()
 const isCardio = archetype === 'cardio_erg' || !!anim.isAnkleCircle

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
  _driveGym3dControl(machine, gym3dId, rom, attachment, u, tempoState.cycleProgress)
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

 const b = athlete.bones
 const qX = deg => new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), THREE.MathUtils.degToRad(deg || 0))
 const qY = deg => new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), THREE.MathUtils.degToRad(deg || 0))
 const qZ = deg => new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), THREE.MathUtils.degToRad(deg || 0))

 // 4. Apply base anatomical pose interpolated across realistic tempo u
 const startA = anim.start || { thigh: { flexion: 8 }, shin: { flexion: 10 }, upper_arm: { flexion: 20 }, forearm: { flexion: 16 } }
 const endA = anim.end || { pelvis: { flexion: 24 }, thigh: { flexion: 88 }, shin: { flexion: 90 }, upper_arm: { flexion: 72 }, forearm: { flexion: 24 } }
 const curA = typeof lerpAnatomicalAngles === 'function' ? lerpAnatomicalAngles(startA, endA, u) : Object.assign({}, startA)

 // Continuous 360° ankle circle mobility animation (keeps body tall & upright!)
 if (anim.isAnkleCircle) {
  const ang = tempoState.cycleProgress * Math.PI * 2
  curA.foot_r = {
   dorsiflexion: Math.cos(ang) * 32,
   roll: Math.sin(ang) * 26,
   yaw: Math.sin(ang) * 24
  }
 }

 // Alternating dumbbell curl / raise rhythm (out-of-phase cosine so 0.0=R up, 0.5=L up, 1.0=R up!)
 if (/alternat/.test(titleLow) && (rom.rigPreset === 'curl' || rom.rigPreset === 'press' || rom.rigPreset === 'lateral_raise')) {
  const uL = 0.5 - 0.5 * Math.cos(tempoState.cycleProgress * Math.PI * 2)
  const uR = 0.5 + 0.5 * Math.cos(tempoState.cycleProgress * Math.PI * 2)
  const aL = typeof lerpAnatomicalAngles === 'function' ? lerpAnatomicalAngles(startA, endA, uL) : curA
  const aR = typeof lerpAnatomicalAngles === 'function' ? lerpAnatomicalAngles(startA, endA, uR) : curA
  if (aL.upper_arm) curA.upper_arm_l = aL.upper_arm
  if (aL.forearm) curA.forearm_l = aL.forearm
  if (aR.upper_arm) curA.upper_arm_r = aR.upper_arm
  if (aR.forearm) curA.forearm_r = aR.forearm
 }

 // Natural joint limits (soft bend >= 8° on elbows, >= 6° on knees)
 for (const k of ['forearm', 'forearm_l', 'forearm_r']) {
  if (curA[k] && typeof curA[k].flexion === 'number') curA[k].flexion = Math.max(8, Math.min(140, curA[k].flexion))
 }
 for (const k of ['shin', 'shin_l', 'shin_r']) {
  if (curA[k] && typeof curA[k].flexion === 'number') curA[k].flexion = Math.max(6, Math.min(142, curA[k].flexion))
 }

 const mode = attachment ? attachment.mode : 'free'
 const useCustomRoot = mode === 'ab_crunch_bench' || mode === 'prone_leg_curl' || mode === 'leg_press_sled'
  || mode === 'seated_leg_roller' || mode === 'seated_pulldown' || mode === 'seated_press' || mode === 'seated_row'
  || mode === 'preacher_curl' || mode === 'smith_bench_supine' || mode === 'dip_suspended' || mode === 'pullup_suspended'
  || mode === 'seated_bike'

 // Apply canonical anatomical pose on 69-bone clothed rig
 athlete.applyAnatomicalAngles(curA, useCustomRoot ? null : anim, u, attachment ? attachment.facingYaw : 0)

 // 5. MODE-SPECIFIC EXACT BIOMECHANICAL LOCKING (Box3 anchors + live IK + anti-clipping)
 if (mode === 'ab_crunch_bench' && attachment) {
  athlete.resetToRestPose()
  athlete.root.rotation.set(0, 0, 0)
  athlete.root.position.copy(attachment.hipsAnchor)
  athlete.root.updateMatrixWorld(true)

  // Compute exact torso recline angle live from the hinged shoulder pad / head pad!
  const shPadBox = _boxFromObjects(attachment.shoulderPadMeshes)
  const hdPadBox = _boxFromObjects(attachment.headPadMeshes)
  const hipsW = new THREE.Vector3(); b.Hips.getWorldPosition(hipsW)
  let torsoBackDeg = -(70 - 54 * u) // fallback: -70° supine -> -16° crunched
  if (hdPadBox) {
   const hc = hdPadBox.getCenter(new THREE.Vector3())
   const dy = Math.max(0.02, (hc.y + 0.08) - hipsW.y)
   const dz = Math.max(0.05, hipsW.z - hc.z)
   // Angle backward from vertical +Y toward -Z
   torsoBackDeg = -THREE.MathUtils.radToDeg(Math.atan2(dz, dy))
   torsoBackDeg = Math.max(-78, Math.min(-10, torsoBackDeg))
  }
  const crunchCurve = 10 + 26 * u
  athlete.applyAthleteDelta(b.Hips, qX(torsoBackDeg * 0.72))
  athlete.applyAthleteDelta(b.Spine, qX(torsoBackDeg * 0.28 + crunchCurve * 0.35))
  athlete.applyAthleteDelta(b.Spine1, qX(crunchCurve * 0.35))
  athlete.applyAthleteDelta(b.Spine2, qX(crunchCurve * 0.30))
  athlete.applyAthleteDelta(b.Neck, qX(12 + 8 * u))
  athlete.applyAthleteDelta(b.Head, qX(8))
  athlete.root.updateMatrixWorld(true)

  // Hook BOTH ankles cleanly onto stationary ankle roller `frame (grip)`!
  const footBarBox = _boxFromObjects(attachment.abFootMeshes)
  const benchTopY = attachment.benchBox ? attachment.benchBox.max.y : 0.61
  if (footBarBox && b.LeftUpLeg && b.RightUpLeg) {
   const fc = footBarBox.getCenter(new THREE.Vector3())
   const hipL = new THREE.Vector3(), hipR = new THREE.Vector3()
   b.LeftUpLeg.getWorldPosition(hipL); b.RightUpLeg.getWorldPosition(hipR)
   const tL = new THREE.Vector3(fc.x + 0.13, fc.y - 0.03, fc.z - 0.03)
   const tR = new THREE.Vector3(fc.x - 0.13, fc.y - 0.03, fc.z - 0.03)
   // Knees stay cleanly ABOVE bench pad front edge (z ≈ +0.28)
   const kPoleL = new THREE.Vector3(tL.x, benchTopY + 0.38, fc.z - 0.36)
   const kPoleR = new THREE.Vector3(tR.x, benchTopY + 0.38, fc.z - 0.36)
   athlete.solveTwoBoneIK(b.LeftUpLeg, b.LeftLeg, b.LeftFoot, athlete.lengths.lThigh, athlete.lengths.lShin, tL, kPoleL)
   athlete.solveTwoBoneIK(b.RightUpLeg, b.RightLeg, b.RightFoot, athlete.lengths.rThigh, athlete.lengths.rShin, tR, kPoleR)
  }

  // Lock BOTH hands directly onto live moving `pad carriage (grip)` with elbows pointing cleanly FORWARD/DOWN (NEVER behind head!)
  const grips = _computeLiveGripPair(attachment.handleNodes, 1, 0.38)
  if (grips && b.LeftArm && b.RightArm) {
   const shL = new THREE.Vector3(), shR = new THREE.Vector3()
   b.LeftArm.getWorldPosition(shL); b.RightArm.getWorldPosition(shR)
   const poleL = shL.clone().add(new THREE.Vector3(0.22, 0.08, 0.52))
   const poleR = shR.clone().add(new THREE.Vector3(-0.22, 0.08, 0.52))
   athlete.solveTwoBoneIK(b.LeftArm, b.LeftForeArm, b.LeftHand, athlete.lengths.lUpperArm, athlete.lengths.lForeArm, grips.left, poleL)
   athlete.solveTwoBoneIK(b.RightArm, b.RightForeArm, b.RightHand, athlete.lengths.rUpperArm, athlete.lengths.rForeArm, grips.right, poleR)
  }
 } else if (mode === 'prone_leg_curl' && attachment) {
  // Exact orthonormal basis for PRONE (face down) ON TOP OF bench (vinyl):
  // local +X (Left) -> -X, local +Y (Head/Torso) -> -Z (handle end), local +Z (Chest/Belly) -> -Y (FACE DOWN!)
  athlete.resetToRestPose()
  const proneMat = new THREE.Matrix4().makeBasis(
   new THREE.Vector3(-1, 0, 0),
   new THREE.Vector3(0, 0.04, -0.9992).normalize(),
   new THREE.Vector3(0, -0.9992, -0.04).normalize()
  )
  athlete.root.quaternion.setFromRotationMatrix(proneMat)
  athlete.root.position.set(0, 0, 0)
  athlete.root.updateMatrixWorld(true)
  const rawHips = new THREE.Vector3(); b.Hips.getWorldPosition(rawHips)
  athlete.root.position.subVectors(attachment.hipsAnchor, rawHips)
  athlete.root.updateMatrixWorld(true)

  // Slight natural chest lift & level gaze toward front handles
  athlete.applyAthleteDelta(b.Spine1, qX(-4))
  athlete.applyAthleteDelta(b.Spine2, qX(-5))
  athlete.applyAthleteDelta(b.Neck, qX(-16))
  athlete.applyAthleteDelta(b.Head, qX(-10))
  athlete.root.updateMatrixWorld(true)

  // Lock BOTH hands down onto front `frame (grip)`
  const grips = _computeLiveGripPair(attachment.handleNodes, -1, 0.24)
  if (grips && b.LeftArm && b.RightArm) {
   const shL = new THREE.Vector3(), shR = new THREE.Vector3()
   b.LeftArm.getWorldPosition(shL); b.RightArm.getWorldPosition(shR)
   // Left is -X in world, Right is +X; elbows tuck neatly downward/outward
   const poleL = shL.clone().add(new THREE.Vector3(-0.24, -0.22, -0.10))
   const poleR = shR.clone().add(new THREE.Vector3(0.24, -0.22, -0.10))
   athlete.solveTwoBoneIK(b.LeftArm, b.LeftForeArm, b.LeftHand, athlete.lengths.lUpperArm, athlete.lengths.lForeArm, grips.left, poleL)
   athlete.solveTwoBoneIK(b.RightArm, b.RightForeArm, b.RightHand, athlete.lengths.rUpperArm, athlete.lengths.rForeArm, grips.right, poleR)
  }

  // Lock BOTH ankles cleanly UNDER live moving `ankle roller (vinyl)` with knees resting flat on bench edge!
  const rBox = _boxFromObjects(attachment.rollerMeshes)
  if (rBox && b.LeftUpLeg && b.RightUpLeg) {
   const rc = rBox.getCenter(new THREE.Vector3())
   const hipL = new THREE.Vector3(), hipR = new THREE.Vector3()
   b.LeftUpLeg.getWorldPosition(hipL); b.RightUpLeg.getWorldPosition(hipR)
   // Posterior ankle/Achilles stays flush under the roller pad as it arcs up from y=0.44 to y=0.95!
   const tL = new THREE.Vector3(hipL.x, rc.y - 0.055, rc.z + 0.02)
   const tR = new THREE.Vector3(hipR.x, rc.y - 0.055, rc.z + 0.02)
   const kneePoleL = new THREE.Vector3(hipL.x, hipL.y - 0.65, hipL.z + 0.42)
   const kneePoleR = new THREE.Vector3(hipR.x, hipR.y - 0.65, hipR.z + 0.42)
   athlete.solveTwoBoneIK(b.LeftUpLeg, b.LeftLeg, b.LeftFoot, athlete.lengths.lThigh, athlete.lengths.lShin, tL, kneePoleL)
   athlete.solveTwoBoneIK(b.RightUpLeg, b.RightLeg, b.RightFoot, athlete.lengths.rThigh, athlete.lengths.rShin, tR, kneePoleR)
  }
 } else if (mode === 'leg_press_sled' && attachment) {
  athlete.resetToRestPose()
  athlete.root.rotation.set(0, Math.PI, 0)
  athlete.root.position.copy(attachment.hipsAnchor)
  athlete.root.updateMatrixWorld(true)

  // Recline back cleanly along the 45° back-pad (+Z behind athlete)
  athlete.applyAthleteDelta(b.Hips, qX(-48))
  athlete.applyAthleteDelta(b.Spine, qX(-5))
  athlete.applyAthleteDelta(b.Spine1, qX(-3))
  athlete.applyAthleteDelta(b.Neck, qX(22))
  athlete.applyAthleteDelta(b.Head, qX(16))
  athlete.root.updateMatrixWorld(true)

  // Hands gripping the side release/support handles neatly by the hips
  const grips = _computeLiveGripPair(attachment.handleNodes, -1, 0.62)
  if (grips && b.LeftArm && b.RightArm) {
   const shL = new THREE.Vector3(), shR = new THREE.Vector3()
   b.LeftArm.getWorldPosition(shL); b.RightArm.getWorldPosition(shR)
   const poleL = shL.clone().add(new THREE.Vector3(-0.24, -0.22, 0.25))
   const poleR = shR.clone().add(new THREE.Vector3(0.24, -0.22, 0.25))
   athlete.solveTwoBoneIK(b.LeftArm, b.LeftForeArm, b.LeftHand, athlete.lengths.lUpperArm, athlete.lengths.lForeArm, grips.left, poleL)
   athlete.solveTwoBoneIK(b.RightArm, b.RightForeArm, b.RightHand, athlete.lengths.rUpperArm, athlete.lengths.rForeArm, grips.right, poleR)
  }

  // Lock BOTH feet directly onto live moving `sled (grip)` footplate!
  const sledBox = _boxFromObjects(attachment.sledFootMeshes)
  if (sledBox && b.LeftUpLeg && b.RightUpLeg) {
   const sc = sledBox.getCenter(new THREE.Vector3())
   const hipL = new THREE.Vector3(), hipR = new THREE.Vector3()
   b.LeftUpLeg.getWorldPosition(hipL); b.RightUpLeg.getWorldPosition(hipR)
   const footSpread = athlete.isFemale ? 0.14 : 0.16
   // Anatomical Left is -X when facing -Z
   const tL = new THREE.Vector3(sc.x - footSpread, sc.y - 0.02, sc.z + 0.09)
   const tR = new THREE.Vector3(sc.x + footSpread, sc.y - 0.02, sc.z + 0.09)
   const kPoleL = new THREE.Vector3(tL.x - 0.06, sc.y + 0.35, hipL.z - 0.35)
   const kPoleR = new THREE.Vector3(tR.x + 0.06, sc.y + 0.35, hipR.z - 0.35)
   athlete.solveTwoBoneIK(b.LeftUpLeg, b.LeftLeg, b.LeftFoot, athlete.lengths.lThigh, athlete.lengths.lShin, tL, kPoleL)
   athlete.solveTwoBoneIK(b.RightUpLeg, b.RightLeg, b.RightFoot, athlete.lengths.rThigh, athlete.lengths.rShin, tR, kPoleR)
   // Point toes cleanly UP along the angled 45° footplate
   const footUp = new THREE.Vector3(0, 0.72, -0.69).normalize()
   if (b.LeftFoot && b.LeftToeBase) athlete.aimBoneToDir(b.LeftFoot, b.LeftToeBase, footUp)
   if (b.RightFoot && b.RightToeBase) athlete.aimBoneToDir(b.RightFoot, b.RightToeBase, footUp)
  }
 } else if (mode === 'seated_leg_roller' && attachment) {
  athlete.resetToRestPose()
  athlete.root.rotation.set(0, 0, 0)
  athlete.root.position.copy(attachment.hipsAnchor)
  athlete.root.updateMatrixWorld(true)

  athlete.applyAthleteDelta(b.Hips, qX(-10))
  athlete.applyAthleteDelta(b.Spine, qX(-5))
  athlete.applyAthleteDelta(b.Spine1, qX(-3))
  athlete.applyAthleteDelta(b.Neck, qX(8))
  athlete.root.updateMatrixWorld(true)

  // Grip side handles (`frame (grip)`) cleanly down by the seat
  const grips = _computeLiveGripPair(attachment.handleNodes, 1, 0.50)
  if (grips && b.LeftArm && b.RightArm) {
   const shL = new THREE.Vector3(), shR = new THREE.Vector3()
   b.LeftArm.getWorldPosition(shL); b.RightArm.getWorldPosition(shR)
   const poleL = shL.clone().add(new THREE.Vector3(0.18, -0.25, -0.22))
   const poleR = shR.clone().add(new THREE.Vector3(-0.18, -0.25, -0.22))
   athlete.solveTwoBoneIK(b.LeftArm, b.LeftForeArm, b.LeftHand, athlete.lengths.lUpperArm, athlete.lengths.lForeArm, grips.left, poleL)
   athlete.solveTwoBoneIK(b.RightArm, b.RightForeArm, b.RightHand, athlete.lengths.rUpperArm, athlete.lengths.rForeArm, grips.right, poleR)
  }

  // Lock ankles cleanly BEHIND live moving `shin roller (vinyl)` with thighs resting horizontally on seat!
  const rBox = _boxFromObjects(attachment.rollerMeshes)
  if (rBox && b.LeftUpLeg && b.RightUpLeg) {
   const rc = rBox.getCenter(new THREE.Vector3())
   const hipL = new THREE.Vector3(), hipR = new THREE.Vector3()
   b.LeftUpLeg.getWorldPosition(hipL); b.RightUpLeg.getWorldPosition(hipR)
   const zClear = gym3dId === 'leg-extension' ? -0.068 : 0.068
   const tL = new THREE.Vector3(hipL.x, rc.y + 0.01, rc.z + zClear)
   const tR = new THREE.Vector3(hipR.x, rc.y + 0.01, rc.z + zClear)
   const seatFrontZ = attachment.seatBox ? attachment.seatBox.max.z : (hipL.z + 0.36)
   const kPoleL = new THREE.Vector3(hipL.x, hipL.y + 0.14, seatFrontZ + 0.16)
   const kPoleR = new THREE.Vector3(hipR.x, hipR.y + 0.14, seatFrontZ + 0.16)
   athlete.solveTwoBoneIK(b.LeftUpLeg, b.LeftLeg, b.LeftFoot, athlete.lengths.lThigh, athlete.lengths.lShin, tL, kPoleL)
   athlete.solveTwoBoneIK(b.RightUpLeg, b.RightLeg, b.RightFoot, athlete.lengths.rThigh, athlete.lengths.rShin, tR, kPoleR)
   athlete.plantFootFlat('Left')
   athlete.plantFootFlat('Right')
  }
 } else if (mode === 'seated_pulldown' && attachment) {
  athlete.resetToRestPose()
  athlete.root.rotation.set(0, Math.PI, 0)
  athlete.root.position.copy(attachment.hipsAnchor)
  athlete.root.updateMatrixWorld(true)

  // Slight athletic backward lean (-10° -> -16° as pulling bar to upper chest)
  const leanBack = -(9 + 7 * u)
  athlete.applyAthleteDelta(b.Hips, qX(leanBack * 0.45))
  athlete.applyAthleteDelta(b.Spine, qX(leanBack * 0.35))
  athlete.applyAthleteDelta(b.Spine1, qX(leanBack * 0.20))
  athlete.applyAthleteDelta(b.Neck, qX(6))
  athlete.root.updateMatrixWorld(true)

  // Plant BOTH feet cleanly on floor with thighs tucked squarely UNDER the thigh rollers!
  const sc = attachment.seatCenter || new THREE.Vector3(0, 0.51, 0.46)
  _plantSeatedFeet(athlete, sc, attachment.seatTopY || 0.55, -1, 0.38, athlete.footRestY || 0.075)

  // Lock BOTH hands onto live moving `lat bar (grip)` with wide/shoulder grip
  const widthMap = { narrow: 0.28, shoulder: 0.52, wide: 0.78, unilateral: 0.24 }
  const grips = _computeLiveGripPair(attachment.handleNodes, -1, widthMap[gripAndStance.width] || 0.74)
  if (grips && b.LeftArm && b.RightArm) {
   const shL = new THREE.Vector3(), shR = new THREE.Vector3()
   b.LeftArm.getWorldPosition(shL); b.RightArm.getWorldPosition(shR)
   // Anatomical Left is -X when facing -Z; drive elbows out & down cleanly!
   const poleL = shL.clone().add(new THREE.Vector3(-0.42, -0.45, 0.12))
   const poleR = shR.clone().add(new THREE.Vector3(0.42, -0.45, 0.12))
   athlete.solveTwoBoneIK(b.LeftArm, b.LeftForeArm, b.LeftHand, athlete.lengths.lUpperArm, athlete.lengths.lForeArm, grips.left, poleL)
   athlete.solveTwoBoneIK(b.RightArm, b.RightForeArm, b.RightHand, athlete.lengths.rUpperArm, athlete.lengths.rForeArm, grips.right, poleR)
  }
 } else if (mode === 'seated_press' && attachment) {
  athlete.resetToRestPose()
  athlete.root.rotation.set(0, 0, 0)
  athlete.root.position.copy(attachment.hipsAnchor)
  athlete.root.updateMatrixWorld(true)

  // Recline back cleanly against backrest pad
  const recline = gym3dId === 'shoulder-press' ? -14 : -10
  athlete.applyAthleteDelta(b.Hips, qX(recline * 0.55))
  athlete.applyAthleteDelta(b.Spine, qX(recline * 0.30))
  athlete.applyAthleteDelta(b.Spine1, qX(recline * 0.15))
  athlete.applyAthleteDelta(b.Neck, qX(8))
  athlete.root.updateMatrixWorld(true)

  const sc = attachment.seatCenter || new THREE.Vector3(0.17, 0.39, 0.60)
  _plantSeatedFeet(athlete, sc, attachment.seatTopY || 0.44, 1, 0.34, athlete.footRestY || 0.075)

  const grips = _computeLiveGripPair(attachment.handleNodes, 1, 0.58)
  if (grips && b.LeftArm && b.RightArm) {
   const shL = new THREE.Vector3(), shR = new THREE.Vector3()
   b.LeftArm.getWorldPosition(shL); b.RightArm.getWorldPosition(shR)
   const isOverhead = gym3dId === 'shoulder-press' || gym3dId === 'iso-shoulder-press'
   // Overhead press: elbows stay under/slightly in front of wrists; bench press: 50° flare slightly back/down
   const poleL = shL.clone().add(isOverhead ? new THREE.Vector3(0.42, -0.45, 0.18) : new THREE.Vector3(0.48, -0.28, -0.28))
   const poleR = shR.clone().add(isOverhead ? new THREE.Vector3(-0.42, -0.45, 0.18) : new THREE.Vector3(-0.48, -0.28, -0.28))
   athlete.solveTwoBoneIK(b.LeftArm, b.LeftForeArm, b.LeftHand, athlete.lengths.lUpperArm, athlete.lengths.lForeArm, grips.left, poleL)
   athlete.solveTwoBoneIK(b.RightArm, b.RightForeArm, b.RightHand, athlete.lengths.rUpperArm, athlete.lengths.rForeArm, grips.right, poleR)
  }
 } else if (mode === 'seated_row' && attachment) {
  athlete.resetToRestPose()
  athlete.root.rotation.set(0, 0, 0)
  athlete.root.position.copy(attachment.hipsAnchor)
  athlete.root.updateMatrixWorld(true)

  // Lean chest cleanly forward against chest pad
  athlete.applyAthleteDelta(b.Hips, qX(10))
  athlete.applyAthleteDelta(b.Spine, qX(4))
  athlete.applyAthleteDelta(b.Neck, qX(-6))
  athlete.root.updateMatrixWorld(true)

  // Place feet cleanly forward-down on row foot pegs (seat is elevated at y=0.88)
  const sc = attachment.seatCenter || new THREE.Vector3(0, 0.83, -0.58)
  const pegY = Math.max(athlete.footRestY || 0.075, (attachment.seatTopY || 0.88) - 0.56)
  _plantSeatedFeet(athlete, sc, attachment.seatTopY || 0.88, 1, 0.42, pegY)

  const grips = _computeLiveGripPair(attachment.handleNodes, 1, 0.50)
  if (grips && b.LeftArm && b.RightArm) {
   const shL = new THREE.Vector3(), shR = new THREE.Vector3()
   b.LeftArm.getWorldPosition(shL); b.RightArm.getWorldPosition(shR)
   const poleL = shL.clone().add(new THREE.Vector3(0.32, -0.28, -0.40))
   const poleR = shR.clone().add(new THREE.Vector3(-0.32, -0.28, -0.40))
   athlete.solveTwoBoneIK(b.LeftArm, b.LeftForeArm, b.LeftHand, athlete.lengths.lUpperArm, athlete.lengths.lForeArm, grips.left, poleL)
   athlete.solveTwoBoneIK(b.RightArm, b.RightForeArm, b.RightHand, athlete.lengths.rUpperArm, athlete.lengths.rForeArm, grips.right, poleR)
  }
 } else if (mode === 'preacher_curl' && attachment) {
  athlete.resetToRestPose()
  athlete.root.rotation.set(0, 0, 0)
  athlete.root.position.copy(attachment.hipsAnchor)
  athlete.root.updateMatrixWorld(true)

  // Lean torso slightly forward so armpits tuck right behind the preacher pad top edge
  athlete.applyAthleteDelta(b.Hips, qX(14))
  athlete.applyAthleteDelta(b.Spine, qX(8))
  athlete.applyAthleteDelta(b.Neck, qX(-10))
  athlete.root.updateMatrixWorld(true)

  const sc = attachment.seatCenter || new THREE.Vector3(0, 0.48, -0.29)
  _plantSeatedFeet(athlete, sc, attachment.seatTopY || 0.53, 1, 0.34, athlete.footRestY || 0.075)

  // Rest upper arms cleanly DOWN the slanted front face of `arm-pad (vinyl)` so elbows sit at lower pad edge!
  const pad = attachment.armPadBox
  const padFrontZ = pad ? (pad.max.z + 0.03) : 0.13
  const padLowY = pad ? (pad.min.y + 0.01) : 0.88
  for (const [side, sgn] of [['Left', 1], ['Right', -1]]) {
   const armB = b[side + 'Arm'], foreB = b[side + 'ForeArm'], handB = b[side + 'Hand']
   if (!armB || !foreB || !handB) continue
   const sh = new THREE.Vector3(); armB.getWorldPosition(sh)
   // Upper arm slopes cleanly downward (~45°) along the slanted preacher pad face
   const elbowTarget = new THREE.Vector3(sgn * 0.16, padLowY, padFrontZ)
   const upperDir = elbowTarget.clone().sub(sh).normalize()
   athlete.aimBoneToDir(armB, foreB, upperDir)
   // Curl forearm smoothly from extended down the pad (16°) to curled up toward shoulders (116° — NEVER overhead!)
   const curlAngle = THREE.MathUtils.degToRad(16 + 100 * u)
   const foreDir = upperDir.clone().applyAxisAngle(new THREE.Vector3(1, 0, 0), -curlAngle).normalize()
   athlete.aimBoneToDir(foreB, handB, foreDir)
  }
 } else if (mode === 'smith_bench_supine' && attachment) {
  // Lie SUPINE (face up) on secondary flat bench directly under Smith bar!
  athlete.resetToRestPose()
  athlete.root.rotation.set(-Math.PI / 2, 0, 0)
  athlete.root.position.set(0, 0, 0)
  athlete.root.updateMatrixWorld(true)
  const rawHips = new THREE.Vector3(); b.Hips.getWorldPosition(rawHips)
  athlete.root.position.subVectors(attachment.hipsAnchor, rawHips)
  athlete.root.updateMatrixWorld(true)

  // Plant BOTH feet solidly on the floor astride the foot end of the bench!
  const hipL = new THREE.Vector3(), hipR = new THREE.Vector3()
  b.LeftUpLeg.getWorldPosition(hipL); b.RightUpLeg.getWorldPosition(hipR)
  const fy = athlete.footRestY || 0.075
  const tL = new THREE.Vector3(0.24, fy, hipL.z + 0.42)
  const tR = new THREE.Vector3(-0.24, fy, hipR.z + 0.42)
  const kPoleL = new THREE.Vector3(0.24, hipL.y + 0.30, hipL.z + 0.42)
  const kPoleR = new THREE.Vector3(-0.24, hipR.y + 0.30, hipR.z + 0.42)
  athlete.solveTwoBoneIK(b.LeftUpLeg, b.LeftLeg, b.LeftFoot, athlete.lengths.lThigh, athlete.lengths.lShin, tL, kPoleL)
  athlete.solveTwoBoneIK(b.RightUpLeg, b.RightLeg, b.RightFoot, athlete.lengths.rThigh, athlete.lengths.rShin, tR, kPoleR)
  const footFwd = new THREE.Vector3(0, -0.18, 0.98).normalize()
  if (b.LeftFoot && b.LeftToeBase) athlete.aimBoneToDir(b.LeftFoot, b.LeftToeBase, footFwd)
  if (b.RightFoot && b.RightToeBase) athlete.aimBoneToDir(b.RightFoot, b.RightToeBase, footFwd)

  // Lock BOTH hands directly onto live moving Smith Machine `bar (knurl)` with 50° press elbow flare!
  const grips = _computeLiveGripPair(attachment.handleNodes, 1, 0.56)
  if (grips && b.LeftArm && b.RightArm) {
   const shL = new THREE.Vector3(), shR = new THREE.Vector3()
   b.LeftArm.getWorldPosition(shL); b.RightArm.getWorldPosition(shR)
   const poleL = shL.clone().add(new THREE.Vector3(0.45, -0.35, 0.32))
   const poleR = shR.clone().add(new THREE.Vector3(-0.45, -0.35, 0.32))
   athlete.solveTwoBoneIK(b.LeftArm, b.LeftForeArm, b.LeftHand, athlete.lengths.lUpperArm, athlete.lengths.lForeArm, grips.left, poleL)
   athlete.solveTwoBoneIK(b.RightArm, b.RightForeArm, b.RightHand, athlete.lengths.rUpperArm, athlete.lengths.rForeArm, grips.right, poleR)
  }
 } else if (mode === 'dip_suspended' && attachment) {
  // Suspend athlete between parallel bars: u=0 = bottom dip (elbows ~95°), u=1 = top support lockout!
  athlete.resetToRestPose()
  athlete.root.rotation.set(0, 0, 0)
  const railY = attachment.railY || 1.24
  const hipsRestY = athlete.hipsRestY || 0.94
  const targetHipsY = (railY - 0.32) + 0.28 * u // 0.92 (bottom dip) -> 1.20 (top lockout)
  athlete.root.position.set(attachment.hipsAnchor.x, targetHipsY - hipsRestY, attachment.hipsAnchor.z)
  athlete.root.updateMatrixWorld(true)

  // Slight forward chest dip lean & cleanly bent knees suspended well above floor!
  const dipLean = 18 - 10 * u
  athlete.applyAthleteDelta(b.Hips, qX(dipLean))
  athlete.applyAthleteDelta(b.Spine, qX(4))
  athlete.applyAthleteDelta(b.Neck, qX(-10))
  athlete.poseLegCanonical('Left', 12, 4, 82, -10, 0, 0)
  athlete.poseLegCanonical('Right', 12, 4, 82, -10, 0, 0)
  athlete.root.updateMatrixWorld(true)

  // Lock BOTH hands directly onto parallel bar rails with elbows strictly pointing BACKWARD (-Z)!
  const grips = _computeLiveGripPair(attachment.handleNodes, 1, 0.58)
  if (grips && b.LeftArm && b.RightArm) {
   const shL = new THREE.Vector3(), shR = new THREE.Vector3()
   b.LeftArm.getWorldPosition(shL); b.RightArm.getWorldPosition(shR)
   const poleL = shL.clone().add(new THREE.Vector3(0.18, 0.16, -0.55))
   const poleR = shR.clone().add(new THREE.Vector3(-0.18, 0.16, -0.55))
   athlete.solveTwoBoneIK(b.LeftArm, b.LeftForeArm, b.LeftHand, athlete.lengths.lUpperArm, athlete.lengths.lForeArm, grips.left, poleL)
   athlete.solveTwoBoneIK(b.RightArm, b.RightForeArm, b.RightHand, athlete.lengths.rUpperArm, athlete.lengths.rForeArm, grips.right, poleR)
  }
 } else if (mode === 'pullup_suspended' && attachment) {
  // Suspend athlete directly under Power Rack pull-up bar: u=0 = dead hang, u=1 = chin over bar!
  athlete.resetToRestPose()
  athlete.root.rotation.set(0, 0, 0)
  const barY = attachment.barY || 2.18
  const hipsRestY = athlete.hipsRestY || 0.94
  const isLegRaise = rom.rigPreset === 'hanging_leg_raise' || /leg raise|knee raise|toes to bar/.test(titleLow)
  const targetHipsY = isLegRaise ? (barY - 1.00) : ((barY - 1.02) + 0.44 * u)
  athlete.root.position.set(attachment.hipsAnchor.x, targetHipsY - hipsRestY, attachment.hipsAnchor.z - 0.04)
  athlete.root.updateMatrixWorld(true)

  // Slight hollow-body core brace & bent knees so feet stay cleanly suspended above floor
  if (isLegRaise) {
   athlete.applyAthleteDelta(b.Hips, qX(-16 * u))
   athlete.applyAthleteDelta(b.Spine, qX(18 * u))
   const tf = 8 + 86 * u
   athlete.poseLegCanonical('Left', tf, 4, 16, 0, 0, 0)
   athlete.poseLegCanonical('Right', tf, 4, 16, 0, 0, 0)
  } else {
   athlete.applyAthleteDelta(b.Hips, qX(-6 - 6 * u))
   athlete.applyAthleteDelta(b.Spine, qX(-4 * u))
   athlete.poseLegCanonical('Left', 10, 4, 72, -12, 0, 0)
   athlete.poseLegCanonical('Right', 10, 4, 72, -12, 0, 0)
  }
  athlete.root.updateMatrixWorld(true)

  const widthMap = { narrow: 0.30, shoulder: 0.50, wide: 0.72, unilateral: 0.24 }
  const grips = _computeLiveGripPair(attachment.handleNodes, 1, widthMap[gripAndStance.width] || 0.64)
  if (grips && b.LeftArm && b.RightArm) {
   const shL = new THREE.Vector3(), shR = new THREE.Vector3()
   b.LeftArm.getWorldPosition(shL); b.RightArm.getWorldPosition(shR)
   // Elbows drive down & slightly forward/out during pull-up
   const poleL = shL.clone().add(new THREE.Vector3(0.42, -0.45, 0.24))
   const poleR = shR.clone().add(new THREE.Vector3(-0.42, -0.45, 0.24))
   athlete.solveTwoBoneIK(b.LeftArm, b.LeftForeArm, b.LeftHand, athlete.lengths.lUpperArm, athlete.lengths.lForeArm, grips.left, poleL)
   athlete.solveTwoBoneIK(b.RightArm, b.RightForeArm, b.RightHand, athlete.lengths.rUpperArm, athlete.lengths.rForeArm, grips.right, poleR)
  }
 } else if (mode === 'seated_bike' && attachment) {
  athlete.resetToRestPose()
  athlete.root.rotation.set(0, 0, 0)
  athlete.root.position.copy(attachment.hipsAnchor)
  athlete.root.updateMatrixWorld(true)

  // Athletic cycling forward lean toward handlebars
  const lean = gym3dId === 'air-bike' ? 16 : 24
  athlete.applyAthleteDelta(b.Hips, qX(lean * 0.65))
  athlete.applyAthleteDelta(b.Spine, qX(lean * 0.25))
  athlete.applyAthleteDelta(b.Spine1, qX(lean * 0.10))
  athlete.applyAthleteDelta(b.Neck, qX(-12))
  athlete.root.updateMatrixWorld(true)

  // Lock BOTH hands onto Handlebar (exercise-bike) or moving arm grips (air-bike), sorted by world X!
  const grips = _computeLiveGripPair(attachment.handleNodes, 1, 0.38)
  if (grips && b.LeftArm && b.RightArm) {
   const shL = new THREE.Vector3(), shR = new THREE.Vector3()
   b.LeftArm.getWorldPosition(shL); b.RightArm.getWorldPosition(shR)
   const poleL = shL.clone().add(new THREE.Vector3(0.24, -0.35, -0.10))
   const poleR = shR.clone().add(new THREE.Vector3(-0.24, -0.35, -0.10))
   athlete.solveTwoBoneIK(b.LeftArm, b.LeftForeArm, b.LeftHand, athlete.lengths.lUpperArm, athlete.lengths.lForeArm, grips.left, poleL)
   athlete.solveTwoBoneIK(b.RightArm, b.RightForeArm, b.RightHand, athlete.lengths.rUpperArm, athlete.lengths.rForeArm, grips.right, poleR)
  }

  // Lock BOTH feet onto X-sorted rotating pedals (prevents leg crossing!)
  const pedals = _computeLivePedalPair(attachment.pedalLeftMeshes, attachment.pedalRightMeshes, 1)
  if (pedals && b.LeftUpLeg && b.RightUpLeg) {
   const hipL = new THREE.Vector3(), hipR = new THREE.Vector3()
   b.LeftUpLeg.getWorldPosition(hipL); b.RightUpLeg.getWorldPosition(hipR)
   const tL = pedals.left.clone(); tL.y += 0.04
   const tR = pedals.right.clone(); tR.y += 0.04
   const kPoleL = new THREE.Vector3(hipL.x + 0.04, hipL.y + 0.12, hipL.z + 0.55)
   const kPoleR = new THREE.Vector3(hipR.x - 0.04, hipR.y + 0.12, hipR.z + 0.55)
   athlete.solveTwoBoneIK(b.LeftUpLeg, b.LeftLeg, b.LeftFoot, athlete.lengths.lThigh, athlete.lengths.lShin, tL, kPoleL)
   athlete.solveTwoBoneIK(b.RightUpLeg, b.RightLeg, b.RightFoot, athlete.lengths.rThigh, athlete.lengths.rShin, tR, kPoleR)
   athlete.plantFootFlat('Left')
   athlete.plantFootFlat('Right')
  }
 } else if (mode === 'cable_standing' && attachment) {
  athlete.root.position.set(attachment.hipsAnchor.x, 0, attachment.hipsAnchor.z)
  athlete.root.rotation.set(0, attachment.facingYaw, 0)
  athlete.root.updateMatrixWorld(true)

  // Ground standing feet cleanly on y = 0
  if (b.LeftFoot && b.RightFoot) {
   const pL = new THREE.Vector3(), pR = new THREE.Vector3()
   b.LeftFoot.getWorldPosition(pL); b.RightFoot.getWorldPosition(pR)
   const minY = Math.min(pL.y, pR.y)
   athlete.root.position.y += ((athlete.footRestY || 0.075) - minY)
   athlete.root.updateMatrixWorld(true)
  }

  // Lock hands onto live moving D-handle / dual cable handles with athlete-local elbow poles!
  const grips = _computeLiveGripPair(attachment.handleNodes, attachment.facingSign, 0.24)
  if (grips && b.LeftArm && b.RightArm) {
   const shL = new THREE.Vector3(), shR = new THREE.Vector3()
   b.LeftArm.getWorldPosition(shL); b.RightArm.getWorldPosition(shR)
   const maxReach = (athlete.lengths.lUpperArm + athlete.lengths.lForeArm) * 1.45
   if (shL.distanceTo(grips.left) < maxReach && shR.distanceTo(grips.right) < maxReach) {
    const isCurlOrPush = /curl|pushdown|tricep/.test(titleLow)
    const poleL = shL.clone().add(_athleteLocalOffset(athlete, isCurlOrPush ? 0.16 : 0.34, -0.42, isCurlOrPush ? -0.18 : -0.32))
    const poleR = shR.clone().add(_athleteLocalOffset(athlete, isCurlOrPush ? -0.16 : -0.34, -0.42, isCurlOrPush ? -0.18 : -0.32))
    const unilateral = !!(sceneSpec.attachmentVariant && sceneSpec.attachmentVariant.unilateral)
    athlete.solveTwoBoneIK(b.LeftArm, b.LeftForeArm, b.LeftHand, athlete.lengths.lUpperArm, athlete.lengths.lForeArm, grips.left, poleL)
    if (!unilateral) {
     athlete.solveTwoBoneIK(b.RightArm, b.RightForeArm, b.RightHand, athlete.lengths.rUpperArm, athlete.lengths.rForeArm, grips.right, poleR)
    }
   }
  }
 } else if (rom.rigPreset === 'pushup' && !/pike|wall|incline/.test(titleLow)) {
  // Grounded military Push-Up: toes AND palms stay 100% planted on floor y = 0 at every phase!
  athlete.resetToRestPose()
  // Inclination angle from horizontal: high plank (~22° = 0.38 rad) -> low pushup (~7° = 0.12 rad)
  const tilt = 0.36 - 0.24 * u
  athlete.root.rotation.set(Math.PI / 2 - tilt, 0, 0)
  athlete.root.position.set(0, 0, 0)
  athlete.root.updateMatrixWorld(true)

  // Rigid straight athletic plank torso + legs + dorsiflexed toes
  athlete.applyAthleteDelta(b.Hips, qX(2))
  athlete.applyAthleteDelta(b.Neck, qX(-16))
  athlete.poseLegCanonical('Left', 2, 4, 6, 38, 0, 0)
  athlete.poseLegCanonical('Right', 2, 4, 6, 38, 0, 0)
  athlete.root.updateMatrixWorld(true)

  // Ground toes cleanly onto y = 0.035 and center body horizontally along Z!
  const toeL = new THREE.Vector3(), toeR = new THREE.Vector3(), shL = new THREE.Vector3(), shR = new THREE.Vector3()
  if (b.LeftToeBase && b.RightToeBase) {
   b.LeftToeBase.getWorldPosition(toeL); b.RightToeBase.getWorldPosition(toeR)
   b.LeftArm.getWorldPosition(shL); b.RightArm.getWorldPosition(shR)
   const minToeY = Math.min(toeL.y, toeR.y)
   const midZ = (toeL.z + shL.z) * 0.5
   athlete.root.position.y += (0.035 - minToeY)
   athlete.root.position.z -= midZ
   athlete.root.updateMatrixWorld(true)
  }

  // Lock BOTH palms directly onto the studio floor (y = 0.035) directly below shoulders with 45° elbow flare!
  if (b.LeftArm && b.RightArm) {
   b.LeftArm.getWorldPosition(shL); b.RightArm.getWorldPosition(shR)
   const palmZ = (shL.z + shR.z) * 0.5 + 0.02
   const palmHalfX = athlete.isFemale ? 0.26 : 0.30
   const tL = new THREE.Vector3(palmHalfX, 0.035, palmZ)
   const tR = new THREE.Vector3(-palmHalfX, 0.035, palmZ)
   const poleL = shL.clone().add(new THREE.Vector3(0.32, 0.30, -0.36))
   const poleR = shR.clone().add(new THREE.Vector3(-0.32, 0.30, -0.36))
   athlete.solveTwoBoneIK(b.LeftArm, b.LeftForeArm, b.LeftHand, athlete.lengths.lUpperArm, athlete.lengths.lForeArm, tL, poleL)
   athlete.solveTwoBoneIK(b.RightArm, b.RightForeArm, b.RightHand, athlete.lengths.rUpperArm, athlete.lengths.rForeArm, tR, poleR)
  }
 } else {
  // General machines, benches, and free-standing / floor exercises
  if (attachment && attachment.useSeatLock) {
   if (gym3dId === 'rower' && machine) {
    const liveSeatMeshes = _collectMeshesByPattern(machine, /^seat \(seat\)|seat/i, /roller/i)
    const liveSeatBox = _boxFromObjects(liveSeatMeshes)
    if (liveSeatBox) {
     const sc = liveSeatBox.getCenter(new THREE.Vector3())
     const hp = athlete.isFemale ? 0.135 : 0.145
     attachment.hipsAnchor.set(sc.x, liveSeatBox.max.y + hp - athlete.hipsRestY, sc.z)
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
  } else if (!anim.rootRot) {
   // Standing ground lock: keep lowest foot planted squarely on floor y = 0 (no floating, no sinking!)
   athlete.root.updateMatrixWorld(true)
   if (b.LeftFoot && b.RightFoot && !anim.rootLiftY) {
    const pL = new THREE.Vector3(), pR = new THREE.Vector3()
    b.LeftFoot.getWorldPosition(pL); b.RightFoot.getWorldPosition(pR)
    const minFootY = Math.min(pL.y, pR.y)
    const expectedAnkleY = athlete.footRestY || 0.075
    athlete.root.position.y += (expectedAnkleY - minFootY)
    athlete.root.updateMatrixWorld(true)
   }
  } else {
   // Generic floor-lying poses (plank, crunch, bridge, donkey kick): clamp lowest point cleanly above y = 0
   athlete.root.updateMatrixWorld(true)
   const pts = [b.Hips, b.Spine2, b.LeftFoot, b.RightFoot, b.LeftHand, b.RightHand].filter(Boolean)
   let minY = Infinity
   const tmp = new THREE.Vector3()
   for (const p of pts) { p.getWorldPosition(tmp); if (tmp.y < minY) minY = tmp.y }
   if (minY < 0.03 || minY > 0.14) {
    athlete.root.position.y += (0.045 - minY)
    athlete.root.updateMatrixWorld(true)
   }
  }

  // Generic live handle IK & pedal IK fallback for remaining machines (rower, elliptical, trx, sled, etc.)
  if (attachment && attachment.useHandleIK && machine) {
   const widthMap = { narrow: 0.24, shoulder: 0.44, wide: 0.68, unilateral: 0.20 }
   const grips = _computeLiveGripPair(attachment.handleNodes, attachment.facingSign, widthMap[gripAndStance.width] || 0.44)
   if (grips && b.LeftArm && b.RightArm) {
    const shL = new THREE.Vector3(), shR = new THREE.Vector3()
    b.LeftArm.getWorldPosition(shL); b.RightArm.getWorldPosition(shR)
    const maxReach = (athlete.lengths.lUpperArm + athlete.lengths.lForeArm) * 1.45
    if (shL.distanceTo(grips.left) < maxReach && shR.distanceTo(grips.right) < maxReach) {
     const poleL = shL.clone().add(_athleteLocalOffset(athlete, 0.30, -0.32, -0.24))
     const poleR = shR.clone().add(_athleteLocalOffset(athlete, -0.30, -0.32, -0.24))
     athlete.solveTwoBoneIK(b.LeftArm, b.LeftForeArm, b.LeftHand, athlete.lengths.lUpperArm, athlete.lengths.lForeArm, grips.left, poleL)
     athlete.solveTwoBoneIK(b.RightArm, b.RightForeArm, b.RightHand, athlete.lengths.rUpperArm, athlete.lengths.rForeArm, grips.right, poleR)
    }
   }
  }
  if (attachment && attachment.usePedalIK && attachment.pedalLeftMeshes.length && attachment.pedalRightMeshes.length) {
   const pedals = _computeLivePedalPair(attachment.pedalLeftMeshes, attachment.pedalRightMeshes, attachment.facingSign)
   if (pedals && b.LeftUpLeg && b.RightUpLeg) {
    const hipL = new THREE.Vector3(), hipR = new THREE.Vector3()
    b.LeftUpLeg.getWorldPosition(hipL); b.RightUpLeg.getWorldPosition(hipR)
    const kPoleL = hipL.clone().add(_athleteLocalOffset(athlete, 0.04, 0.14, 0.48))
    const kPoleR = hipR.clone().add(_athleteLocalOffset(athlete, -0.04, 0.14, 0.48))
    athlete.solveTwoBoneIK(b.LeftUpLeg, b.LeftLeg, b.LeftFoot, athlete.lengths.lThigh, athlete.lengths.lShin, pedals.left, kPoleL)
    athlete.solveTwoBoneIK(b.RightUpLeg, b.RightLeg, b.RightFoot, athlete.lengths.rThigh, athlete.lengths.rShin, pedals.right, kPoleR)
   }
  }
 }

 // 6. Subtle secondary motion in athlete-local frame (breathing chest rise & scapular motion)
 if (b.Spine2 && !anim.isAnkleCircle) {
  athlete.applyAthleteDelta(b.Spine2, qX(tempoState.breath * 1.2))
 }
 const isPullArchetype = archetype === 'pulldown' || archetype === 'seated_row' || mode === 'pullup_suspended'
 if (isPullArchetype) {
  const retractDeg = 2.0 + 6.0 * u
  if (b.LeftShoulder) athlete.applyAthleteDelta(b.LeftShoulder, qY(retractDeg))
  if (b.RightShoulder) athlete.applyAthleteDelta(b.RightShoulder, qY(-retractDeg))
 }

 // 7. Solid finger curl & straight wrists under load whenever gripping equipment
 if (gripAndStance.grip !== 'none' || (sceneSpec.equipSpec && sceneSpec.equipSpec.handProp) || (attachment && attachment.useHandleIK)) {
  const curlFinger = (name, deg) => {
   const bone = b[name]
   if (!bone) return
   bone.quaternion.multiply(qX(deg))
  }
  const gripRollDeg = gripAndStance.grip === 'supinated' ? -36 : (gripAndStance.grip === 'neutral' ? -12 : 18)
  for (const [side, sgn] of [['Left', 1], ['Right', -1]]) {
   const hand = b[side + 'Hand']
   if (hand) hand.quaternion.multiply(qY(sgn * gripRollDeg * 0.30))
   ;['Index', 'Middle', 'Ring', 'Pinky'].forEach((f, fi) => {
    curlFinger(side + 'Hand' + f + '1', 36 + fi * 3)
    curlFinger(side + 'Hand' + f + '2', 62)
    curlFinger(side + 'Hand' + f + '3', 44)
   })
   curlFinger(side + 'HandThumb1', 24)
   curlFinger(side + 'HandThumb2', 34)
   curlFinger(side + 'HandThumb3', 26)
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
