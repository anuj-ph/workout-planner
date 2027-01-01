/* ============================================================================
   ANATOMICAL MUSCLE MASK, SKELETAL EXERCISE ANIMATION & GYM3D EQUIPMENT LIBRARY
   Integrates:
   - robin38n/human-muscle-rig (CC BY 4.0): 44 anatomical muscle groups, 8 baked
     119-channel skeletal exercise clips, 29 baked poses, and 118-joint Rig.solve()
     keyframe biomechanics for all 72 exercise rigs (596 catalog exercises).
   - devteamdrew/gym3d (MIT): All 69 parametric 3D gym equipment models in
     all-black commercial finish with live mechanical motion controls.
   - Vinish.Dev (CC BY 4.0): Verified chest-press.glb for Seated Chest Press Machine.
   ============================================================================ */

/* ==================== 1. ANATOMICAL GREEN MUSCLE MASK RESOLVER ==================== */
const MUSCLE_MASK_BY_RIG={
 chest_press_machine:{primary:['chest'],secondary:['shoulders','triceps']},
 bench:{primary:['chest'],secondary:['shoulders','triceps']},
 smith_bench:{primary:['chest'],secondary:['shoulders','triceps']},
 pec_fly_machine:{primary:['chest'],secondary:['shoulders','biceps']},
 cable_fly:{primary:['chest'],secondary:['shoulders']},
 pushup:{primary:['chest','triceps'],secondary:['shoulders','abs']},
 dip:{primary:['chest','triceps'],secondary:['shoulders']},

 lat_pulldown:{primary:['lats','upper_back'],secondary:['biceps','forearm_flexors']},
 pullup:{primary:['lats','upper_back'],secondary:['biceps','forearm_flexors','abs']},
 assisted_pullup_machine:{primary:['lats','upper_back'],secondary:['biceps']},
 seated_cable_row:{primary:['lats','upper_back','traps'],secondary:['biceps','shoulders']},
 row:{primary:['lats','upper_back','traps'],secondary:['biceps','lower_back']},
 rear_delt_machine:{primary:['shoulders','upper_back'],secondary:['traps','rotator_cuff']},
 cable_face_pull:{primary:['shoulders','upper_back','rotator_cuff'],secondary:['traps']},
 shrug:{primary:['traps'],secondary:['upper_back','forearm_flexors']},
 back_extension:{primary:['lower_back','glutes'],secondary:['hamstrings']},

 shoulder_press_machine:{primary:['shoulders'],secondary:['triceps','traps']},
 press:{primary:['shoulders'],secondary:['triceps','traps']},
 lateral_raise:{primary:['shoulders'],secondary:['traps','rotator_cuff']},
 neck_ext:{primary:['neck'],secondary:['traps']},

 curl:{primary:['biceps'],secondary:['forearm_flexors']},
 preacher_curl:{primary:['biceps'],secondary:['forearm_flexors']},
 cable_curl:{primary:['biceps'],secondary:['forearm_flexors']},
 tricep_ext_machine:{primary:['triceps'],secondary:['forearm_extensors']},
 cable_pushdown:{primary:['triceps'],secondary:['forearm_extensors']},
 skull_crusher:{primary:['triceps'],secondary:['forearm_extensors']},
 tricep_kickback:{primary:['triceps'],secondary:['shoulders']},
 wrist_curl:{primary:['forearm_flexors','forearm_extensors'],secondary:['biceps']},

 squat:{primary:['quads','glutes'],secondary:['hamstrings','lower_back','abs']},
 belt_squat:{primary:['quads','glutes'],secondary:['hamstrings']},
 leg_press:{primary:['quads','glutes'],secondary:['hamstrings','calves']},
 leg_extension:{primary:['quads'],secondary:['hip_flexors']},
 leg_curl_seated:{primary:['hamstrings'],secondary:['calves']},
 leg_curl_lying:{primary:['hamstrings'],secondary:['glutes','calves']},
 deadlift:{primary:['hamstrings','glutes','lower_back'],secondary:['traps','quads','forearm_flexors']},
 olympic_lift:{primary:['quads','glutes','hamstrings','shoulders'],secondary:['traps','lower_back']},
 lunge:{primary:['quads','glutes'],secondary:['hamstrings','calves','abs']},
 bridge:{primary:['glutes','hamstrings'],secondary:['lower_back','abs']},
 hip_abduction:{primary:['hip_abductors','glutes'],secondary:['adductors']},
 donkey_kick:{primary:['glutes'],secondary:['hamstrings','abs']},
 cable_kickback:{primary:['glutes'],secondary:['hamstrings']},
 calf_raise:{primary:['calves','deep_calf'],secondary:['shins']},
 kb_swing:{primary:['glutes','hamstrings'],secondary:['lower_back','shoulders','abs']},

 ab_crunch_machine:{primary:['abs'],secondary:['obliques','hip_flexors']},
 crunch:{primary:['abs'],secondary:['obliques','hip_flexors']},
 cable_crunch:{primary:['abs'],secondary:['obliques']},
 ab_roller:{primary:['abs','deep_core'],secondary:['lats','shoulders','triceps']},
 plank:{primary:['abs','deep_core','obliques'],secondary:['shoulders','glutes']},
 side_plank:{primary:['obliques','deep_core'],secondary:['abs','shoulders','hip_abductors']},
 wood_chop:{primary:['obliques','abs'],secondary:['shoulders','deep_core']},
 hanging_leg_raise:{primary:['abs','hip_flexors'],secondary:['obliques','forearm_flexors']},
 mountain_climber:{primary:['abs','hip_flexors'],secondary:['shoulders','quads']},
 swiss_ball:{primary:['abs','deep_core'],secondary:['glutes','shoulders']},
 swiss_ball_pullin:{primary:['abs','hip_flexors'],secondary:['shoulders','quads']},

 treadmill:{primary:['quads','hamstrings','calves'],secondary:['glutes','abs']},
 air_bike:{primary:['quads','glutes','shoulders'],secondary:['hamstrings','calves','biceps','triceps']},
 recumbent_bike:{primary:['quads','hamstrings'],secondary:['glutes','calves']},
 rowing_erg:{primary:['lats','upper_back','quads'],secondary:['biceps','hamstrings','abs']},
 stair_climber:{primary:['quads','glutes','calves'],secondary:['hamstrings']},
 elliptical:{primary:['quads','glutes','hamstrings'],secondary:['shoulders','calves']},
 ski_erg:{primary:['lats','triceps','abs'],secondary:['shoulders','glutes']},
 cardio:{primary:['quads','calves','glutes'],secondary:['abs','shoulders']},
 jump:{primary:['quads','glutes','calves'],secondary:['hamstrings','abs']},
 burpee:{primary:['quads','chest','shoulders','abs'],secondary:['triceps','glutes','calves']},
 battle_ropes:{primary:['shoulders','abs','forearm_flexors'],secondary:['lats','quads']},
 sled_push:{primary:['quads','glutes','calves'],secondary:['shoulders','abs']},
 heavy_bag:{primary:['shoulders','obliques','triceps'],secondary:['chest','abs','calves']},
 ball_slam:{primary:['abs','lats','shoulders'],secondary:['quads','glutes']},
 wall_ball:{primary:['quads','glutes','shoulders'],secondary:['triceps','abs']},
 trx:{primary:['lats','abs','chest'],secondary:['shoulders','biceps','glutes']},
 foam_roller:{primary:['quads','hamstrings','upper_back'],secondary:['glutes','calves']},
 stretch:{primary:['hamstrings','lower_back','shoulders'],secondary:['glutes','chest','quads']}
}

function resolveAnatomicalMuscles(guide){
 const txt=((guide&&guide.muscle)||'')+' '+((guide&&guide.title)||'')
 const low=txt.toLowerCase()
 const rig=(guide&&guide.rig)||'generic'
 const base=MUSCLE_MASK_BY_RIG[rig]||{primary:[],secondary:[]}
 const prim=new Set()
 const isGenericMobility=(rig==='stretch'||rig==='foam_roller'||rig==='generic')
 const sec=new Set(isGenericMobility?[]:base.secondary)

 // Parse explicit muscle keywords from guide.muscle first for surgical accuracy
 const mLow=((guide&&guide.muscle)||'').toLowerCase()
 if(/chest|pec/.test(mLow))prim.add('chest')
 if(/lat|back/.test(mLow)&&!/lower back/.test(mLow)){prim.add('lats');prim.add('upper_back')}
 if(/lower back|erector|lumbar/.test(mLow))prim.add('lower_back')
 if(/trap/.test(mLow))prim.add('traps')
 if(/shoulder|delt/.test(mLow))prim.add('shoulders')
 if(/rotator|cuff/.test(mLow))prim.add('rotator_cuff')
 if(/bicep/.test(mLow))prim.add('biceps')
 if(/tricep/.test(mLow))prim.add('triceps')
 if(/forearm|wrist|grip/.test(mLow)){prim.add('forearm_flexors');prim.add('forearm_extensors')}
 if(/abs|abdom|core/.test(mLow)){prim.add('abs');prim.add('deep_core')}
 if(/oblique/.test(mLow))prim.add('obliques')
 if(/glute|hip/.test(mLow))prim.add('glutes')
 if(/abduct/.test(mLow))prim.add('hip_abductors')
 if(/adduct|groin/.test(mLow))prim.add('adductors')
 if(/quad/.test(mLow))prim.add('quads')
 if(/hamstring/.test(mLow))prim.add('hamstrings')
 if(/calf|calves|ankle/.test(mLow)){prim.add('calves');prim.add('deep_calf')}
 if(/leg/.test(mLow)&&!prim.has('quads')&&!prim.has('hamstrings')&&!prim.has('calves')){prim.add('quads');prim.add('hamstrings');prim.add('glutes')}
 if(/arm/.test(mLow)&&!prim.has('biceps')&&!prim.has('triceps')&&!prim.has('chest')&&!prim.has('shoulders')){prim.add('biceps');prim.add('triceps')}
 if(/neck/.test(mLow))prim.add('neck')
 if(/full body|cardio|hiit/.test(mLow)){prim.add('quads');prim.add('glutes');prim.add('abs');prim.add('shoulders')}

 // Title refinements (e.g. "Chest Stretch", "Hamstring Stretch", "Ankle Circles")
 if(isGenericMobility||!prim.size){
  if(/pec|chest/.test(low))prim.add('chest')
  if(/hamstring|toe touch|pike|split/.test(low))prim.add('hamstrings')
  if(/quad|thigh/.test(low))prim.add('quads')
  if(/calf|achilles|ankle/.test(low)){prim.add('calves');prim.add('deep_calf')}
  if(/glute|piriformis|pigeon|hip/.test(low))prim.add('glutes')
  if(/lat|child|cat|cow|back/.test(low)){prim.add('lats');prim.add('lower_back')}
  if(/shoulder|delt|cross.body|doorway/.test(low))prim.add('shoulders')
  if(/tricep/.test(low))prim.add('triceps')
  if(/bicep/.test(low))prim.add('biceps')
  if(/neck/.test(low))prim.add('neck')
  if(/oblique|side bend|twist|torso/.test(low))prim.add('obliques')
  if(/adduct|butterfly|groin/.test(low))prim.add('adductors')
 }

 // Fallback to rig-level primary muscles only if nothing matched explicitly
 if(!prim.size){
  base.primary.forEach(g=>prim.add(g))
  if(isGenericMobility)base.secondary.forEach(g=>sec.add(g))
 }
 if(!prim.size){
  prim.add('quads');prim.add('abs');prim.add('shoulders')
 }
 // Remove primary groups from secondary so primary stays bright emerald
 prim.forEach(g=>sec.delete(g))
 return {primary:Array.from(prim),secondary:Array.from(sec)}
}

/* ==================== 2. GYM3D + GLB 3D EQUIPMENT MAPPER ==================== */
function resolve3DEquipmentSpec(guide){
 const titleLow=((guide&&guide.title)||'').trim().toLowerCase()
 const eqLow=((guide&&guide.equipment)||'').toLowerCase()
 const rig=(guide&&guide.rig)||'generic'
 const ids=(guide&&Array.isArray(guide.equipmentIds))?guide.equipmentIds:[]

 // Verified Vinish.Dev GLB pilot for Seated Chest Press Machine
 if(titleLow==='seated chest press machine'||titleLow==='chest press machine'){
  return {kind:'glb_chest_press',glbPath:'3d/machines/chest-press.glb',label:'Seated Chest Press Machine (GLB)',machineId:'chest_press',handProp:null}
 }

 // Pure bodyweight -> zero equipment
 if(!ids.length&&/bodyweight|recovery|partner|hiit/.test(eqLow)&&!/(bench|bar|machine|cable|rack|ball|band|mat|roller|box|bike|treadmill|rower|stair)/.test(titleLow)){
  return {kind:'none',label:'Bodyweight · No Equipment',handProp:null}
 }

 // Determine handheld prop (moves dynamically with athlete hands!)
 let handProp=null
 if(ids.includes('dumbbells')||/dumbbell/.test(titleLow))handProp='dumbbells'
 else if(ids.includes('ez_curl_bar')||/ez bar|ez-bar/.test(titleLow))handProp='ez_bar'
 else if(ids.includes('trap_bar')||/trap bar|hex bar/.test(titleLow))handProp='trap_bar'
 else if(ids.includes('barbell')&&!ids.includes('smith_machine')&&!ids.includes('landmine_barbell'))handProp='barbell'
 else if(ids.includes('kettlebell')||ids.includes('ybell')||/kettlebell/.test(titleLow))handProp='kettlebell'
 else if(ids.includes('weight_plates')||/plate/.test(titleLow)&&!/plate-loaded/.test(eqLow))handProp='plate'

 // Specific gym3d commercial machines (priority over benches/props)
 const m=(gym3dId,label,opts)=>({kind:'gym3d',gym3dId,label,opts:opts||{},handProp:null})
 if(ids.includes('ab_crunch_machine')||rig==='ab_crunch_machine')return m('ab-crunch','Ab Crunch Machine (gym3d)')
 if(ids.includes('chest_press')||rig==='chest_press_machine'){
  if(/incline/.test(titleLow))return m('iso-incline-press','Incline Chest Press (gym3d)')
  if(/decline/.test(titleLow))return m('iso-decline-press','Decline Chest Press (gym3d)')
  return m('iso-bench-press','Chest Press Machine (gym3d)')
 }
 if(ids.includes('shoulder_press')||rig==='shoulder_press_machine')return m('shoulder-press','Shoulder Press Machine (gym3d)')
 if(ids.includes('lat_pulldown')||rig==='lat_pulldown')return m('lat-pulldown','Lat Pulldown Machine (gym3d)')
 if(ids.includes('seated_row')||rig==='seated_cable_row'){
  return /high/.test(titleLow)?m('iso-high-row','High Row Machine (gym3d)'):m('iso-row','Seated Row Machine (gym3d)')
 }
 if(ids.includes('leg_press')||rig==='leg_press')return m('leg-press-45','45° Leg Press Machine (gym3d)')
 if(ids.includes('leg_extension')||rig==='leg_extension')return m('leg-extension','Leg Extension Machine (gym3d)')
 if(ids.includes('leg_curl_seated')||rig==='leg_curl_seated')return m('seated-leg-curl','Seated Leg Curl Machine (gym3d)')
 if(ids.includes('leg_curl_lying')||rig==='leg_curl_lying')return m('lying-leg-curl','Lying Leg Curl Machine (gym3d)')
 if(ids.includes('hack_squat')||/hack squat/.test(titleLow))return m('hack-squat','Hack Squat Machine (gym3d)')
 if(ids.includes('belt_squat_machine')||rig==='belt_squat')return m('pendulum-squat','Pendulum / Belt Squat (gym3d)')
 if(ids.includes('smith_machine')||rig==='smith_bench')return m('smith-machine','Smith Machine (gym3d)')
 if(ids.includes('preacher_curl_machine')||(/bicep.*machine|curl machine/.test(titleLow)))return m('biceps-curl','Biceps Curl Machine (gym3d)')
 if(ids.includes('tricep_extension_machine')||rig==='tricep_ext_machine')return m('triceps-extension','Triceps Extension Machine (gym3d)')
 if(ids.includes('pec_deck')||rig==='pec_fly_machine'||ids.includes('rear_delt_machine')||rig==='rear_delt_machine')return m('functional-trainer','Cable Fly / Functional Trainer (gym3d)')
 if(ids.includes('cable_crossover')||/^cable_/.test(rig)){
  if(rig==='cable_fly')return m('cable-crossover','Cable Crossover (gym3d)')
  return m('cable-column','Cable Column (gym3d)')
 }
 if(ids.includes('landmine_barbell')||/landmine/.test(titleLow))return m('landmine','Landmine Barbell (gym3d)',{yaw:0,pitch:32,barbell:'mens20',load:'2x25'})

 // Cardio machines from gym3d
 if(ids.includes('treadmill')||rig==='treadmill')return m('treadmill','Commercial Treadmill (gym3d)')
 if(ids.includes('air_bike')||ids.includes('stationary_bike')||ids.includes('recumbent_bike')||rig==='air_bike'||rig==='recumbent_bike')return m('air-bike','Air Bike (gym3d)')
 if(ids.includes('rowing_machine')||rig==='rowing_erg'||ids.includes('ski_erg')||rig==='ski_erg')return m('rower','Indoor Rower (gym3d)')
 if(ids.includes('stair_climber')||rig==='stair_climber'||ids.includes('elliptical_trainer')||rig==='elliptical')return m('stair-climber','Stair Climber (gym3d)')

 // Benches & racks from gym3d (paired with handProp if barbell/dumbbells present!)
 const withProp=(gym3dId,label,opts)=>({kind:'gym3d',gym3dId,label,opts:opts||{},handProp})
 if(ids.includes('preacher_bench')||rig==='preacher_curl')return withProp('preacher-curl-bench','Preacher Curl Bench (gym3d)')
 if(ids.includes('incline_bench')||/incline/.test(titleLow)&&ids.includes('flat_bench')){
  if(handProp==='barbell')return withProp('olympic-incline-bench','Olympic Incline Bench (gym3d)')
  return withProp('adjustable-bench','Adjustable Incline Bench (gym3d)')
 }
 if(ids.includes('decline_bench')||/decline/.test(titleLow)&&ids.includes('flat_bench')){
  if(handProp==='barbell')return withProp('olympic-decline-bench','Olympic Decline Bench (gym3d)')
  return withProp('ab-bench','Decline / Ab Bench (gym3d)')
 }
 if(ids.includes('flat_bench')||rig==='bench'||rig==='skull_crusher'){
  if(handProp==='barbell'&&rig==='bench')return withProp('olympic-flat-bench','Olympic Flat Bench (gym3d)')
  return withProp('flat-utility-bench','Flat Utility Bench (gym3d)')
 }
 if(ids.includes('pullup_bar')||ids.includes('power_rack')||ids.includes('squat_rack')||ids.includes('assisted_pullup')||ids.includes('dip_station')||rig==='pullup'||rig==='dip'||rig==='hanging_leg_raise'||rig==='assisted_pullup_machine'){
  return withProp('power-rack','Power Rack (gym3d)')
 }
 if(ids.includes('roman_chair')||rig==='back_extension')return withProp('ab-bench','Hyperextension / Ab Bench (gym3d)')
 if(ids.includes('foam_roller')||rig==='foam_roller')return {kind:'gym3d_prop',propType:'foam_roller',label:'Foam Roller (gym3d)',handProp:null}
 if(ids.includes('exercise_mat')||rig==='crunch'||rig==='plank'||rig==='side_plank'||rig==='bridge'||rig==='stretch'||rig==='donkey_kick'){
  if(ids.includes('exercise_mat')||rig==='crunch'||rig==='plank'||rig==='side_plank'||rig==='bridge'||rig==='donkey_kick'){
   return {kind:'gym3d_prop',propType:'mat',label:'Exercise Mat (gym3d)',handProp}
  }
 }
 if(ids.includes('resistance_band')&&!handProp)return withProp('band-board','Resistance Band Station (gym3d)')

 // Pure free-weight exercises (athlete holds real gym3d dumbbells/barbell/kettlebell/plate!)
 if(handProp){
  const labels={dumbbells:'Dumbbells (gym3d)',barbell:'Olympic Barbell (gym3d)',ez_bar:'EZ Curl Bar (gym3d)',trap_bar:'Hex Trap Bar (gym3d)',kettlebell:'Kettlebell (gym3d)',plate:'Bumper Plate (gym3d)'}
  return {kind:'hand_only',label:labels[handProp]||'Free Weights (gym3d)',handProp}
 }

 return {kind:'none',label:'Bodyweight · Studio Floor',handProp:null}
}

/* ==================== 3. SKELETAL EXERCISE ANIMATION DEFINITIONS ====================
   Each definition provides anatomical start -> end joint angles mapped directly
   onto the clothed 69-bone Male & Female MakeHuman athlete rigs.
   Coordinate frame: +Y up, +Z forward, +X athlete's left.
   ============================================================================ */
const SKELETAL_ANIM_PRESETS={
 // ---- CORE COMPOUND & BODYWEIGHT ANIMATIONS ----
 squat:{
  start:{pelvis:{flexion:4},thigh:{flexion:8},shin:{flexion:10},upper_arm:{flexion:28,abduction:12},forearm:{flexion:20}},
  end:{pelvis:{flexion:26},thigh:{flexion:94},shin:{flexion:98},foot:{dorsiflexion:18},upper_arm:{flexion:78,abduction:16},forearm:{flexion:25}},
  rootPos:[0,0,0],rootDropY:0.40,
  phases:['Descend · Eccentric','Depth · Pause','Drive Up · Concentric'],
  cam:[0.72,0.18,2.95,0.88]
 },
 pushup:{
  start:{pelvis:{flexion:0},spine:{flexion:2},upper_arm:{flexion:86,abduction:32},forearm:{flexion:10}},
  end:{pelvis:{flexion:0},spine:{flexion:2},upper_arm:{flexion:26,abduction:62},forearm:{flexion:94}},
  rootPos:[0,0.44,0],rootRot:[1.36,0,0],rootDropY:0.24,
  phases:['Lower · Eccentric','Chest Near Floor','Press Up · Concentric'],
  cam:[0.95,0.22,2.75,0.38]
 },
 crunch:{
  start:{pelvis:{flexion:10},spine:{flexion:4},thigh:{flexion:68},shin:{flexion:88},upper_arm:{flexion:115,abduction:38},forearm:{flexion:108}},
  end:{pelvis:{flexion:16},spine:{flexion:46},neck:{flexion:18},thigh:{flexion:68},shin:{flexion:88},upper_arm:{flexion:120,abduction:34},forearm:{flexion:110}},
  rootPos:[0,0.12,0.12],rootRot:[-1.54,0,0],
  phases:['Curl Up · Concentric','Peak Abs Squeeze','Lower · Eccentric'],
  cam:[1.05,0.28,2.55,0.32]
 },
 pullup:{
  start:{thigh:{flexion:8},shin:{flexion:28},upper_arm:{flexion:152,abduction:38},forearm:{flexion:12}},
  end:{thigh:{flexion:14},shin:{flexion:42},upper_arm:{flexion:46,abduction:56},forearm:{flexion:118}},
  rootPos:[0,0.22,0],rootLiftY:0.38,
  phases:['Pull Up · Concentric','Chin Over Bar','Control Down · Eccentric'],
  cam:[0.62,0.12,3.15,1.25]
 },
 jump:{
  start:{pelvis:{flexion:10},thigh:{flexion:22},shin:{flexion:26},upper_arm:{flexion:14,abduction:12},forearm:{flexion:18}},
  end:{pelvis:{flexion:0},thigh:{flexion:6,abduction:18},shin:{flexion:8},upper_arm:{flexion:20,abduction:150},forearm:{flexion:14}},
  rootPos:[0,0,0],rootLiftY:0.24,
  phases:['Explode · Up','Peak Extension','Land Softly'],
  cam:[0.58,0.14,3.10,0.95]
 },
 wood_chop:{
  start:{pelvis:{rotation:-20},spine:{rotation:-24,side_bend:-10},thigh:{flexion:16},shin:{flexion:18},upper_arm:{flexion:128,abduction:22,horizontal:-22},forearm:{flexion:18}},
  end:{pelvis:{rotation:22},spine:{rotation:28,side_bend:12,flexion:14},thigh:{flexion:28},shin:{flexion:30},upper_arm:{flexion:38,abduction:18,horizontal:26},forearm:{flexion:22}},
  rootPos:[0,0,0],rootDropY:0.08,
  phases:['Rotate & Engage','Peak Oblique Tension','Return Control'],
  cam:[0.52,0.14,2.95,0.92]
 },

 // ---- SEATED UPPER-BODY MACHINES & PRESSES ----
 chest_press_machine:{
  rootPos:[0,-0.25,0.06],
  start:{spine:{flexion:-8},thigh:{flexion:90,abduction:10},shin:{flexion:88},upper_arm:{flexion:68,abduction:24,horizontal:-22},forearm:{flexion:88},radius:{supination:-90},fingers_01:{flexion:50},fingers_02:{flexion:65}},
  end:{spine:{flexion:-6},thigh:{flexion:90,abduction:10},shin:{flexion:88},upper_arm:{flexion:88,abduction:10,horizontal:18},forearm:{flexion:14},radius:{supination:-90},fingers_01:{flexion:50},fingers_02:{flexion:65}},
  phases:['Press Forward · Concentric','Peak Chest Squeeze','Controlled Return'],
  cam:[0.72,0.20,3.10,0.94],
  machineOffset:[0,0,-0.12]
 },
 shoulder_press_machine:{
  rootPos:[0,-0.24,0.06],
  start:{spine:{flexion:-5},thigh:{flexion:90,abduction:10},shin:{flexion:88},upper_arm:{abduction:82,flexion:12,rotation:42},forearm:{flexion:96},radius:{supination:-90},fingers_01:{flexion:55},fingers_02:{flexion:65}},
  end:{spine:{flexion:-3},thigh:{flexion:90,abduction:10},shin:{flexion:88},upper_arm:{abduction:155,flexion:16,rotation:15},forearm:{flexion:12},radius:{supination:-90},fingers_01:{flexion:55},fingers_02:{flexion:65}},
  phases:['Press Overhead · Concentric','Lockout · Squeeze','Lower Controlled'],
  cam:[0.68,0.20,3.15,1.02],
  machineOffset:[0,0,-0.10]
 },
 press:{
  rootPos:[0,0,0],
  start:{thigh:{abduction:7},upper_arm:{abduction:78,flexion:18,rotation:48},forearm:{flexion:98},radius:{supination:-90},fingers_01:{flexion:60},fingers_02:{flexion:70}},
  end:{thigh:{abduction:7},upper_arm:{abduction:162,flexion:14,rotation:12},forearm:{flexion:12},radius:{supination:-90},fingers_01:{flexion:60},fingers_02:{flexion:70}},
  phases:['Drive Overhead · Concentric','Top Lockout','Lower to Shoulders'],
  cam:[0.62,0.16,3.05,1.02]
 },
 lat_pulldown:{
  rootPos:[0,-0.28,0.10],
  start:{spine:{flexion:-6},thigh:{flexion:92,abduction:8},shin:{flexion:90},upper_arm:{abduction:145,flexion:18,rotation:20},forearm:{flexion:14},radius:{supination:-90},fingers_01:{flexion:65},fingers_02:{flexion:70}},
  end:{spine:{flexion:-12},thigh:{flexion:92,abduction:8},shin:{flexion:90},upper_arm:{abduction:38,flexion:-6,rotation:45},forearm:{flexion:105},radius:{supination:-90},fingers_01:{flexion:65},fingers_02:{flexion:70}},
  phases:['Pull Down · Concentric','Squeeze Lats','Control Stretch Up'],
  cam:[0.72,0.18,3.25,1.12],
  machineOffset:[0,0,-0.18]
 },
 seated_cable_row:{
  rootPos:[0,-0.28,0.08],
  start:{spine:{flexion:12},thigh:{flexion:86,abduction:8},shin:{flexion:72},upper_arm:{flexion:78,abduction:10},forearm:{flexion:14},radius:{supination:-45},fingers_01:{flexion:60},fingers_02:{flexion:70}},
  end:{spine:{flexion:-6},thigh:{flexion:86,abduction:8},shin:{flexion:72},upper_arm:{flexion:-24,abduction:18},forearm:{flexion:102},radius:{supination:-45},fingers_01:{flexion:60},fingers_02:{flexion:70}},
  phases:['Row Back · Concentric','Squeeze Shoulder Blades','Extend Forward'],
  cam:[0.76,0.18,3.15,0.92],
  machineOffset:[0,0,0.05]
 },
 row:{
  rootPos:[0,-0.08,0],
  start:{pelvis:{flexion:42},spine:{flexion:6},thigh:{flexion:26,abduction:8},shin:{flexion:26},upper_arm:{flexion:58,abduction:8},forearm:{flexion:14},radius:{supination:-60},fingers_01:{flexion:60},fingers_02:{flexion:70}},
  end:{pelvis:{flexion:40},spine:{flexion:2},thigh:{flexion:26,abduction:8},shin:{flexion:26},upper_arm:{flexion:-22,abduction:24},forearm:{flexion:98},radius:{supination:-60},fingers_01:{flexion:60},fingers_02:{flexion:70}},
  phases:['Pull to Ribs · Concentric','Squeeze Back','Lower with Control'],
  cam:[0.82,0.18,2.95,0.88]
 },
 bench:{
  rootPos:[0,-0.32,-0.12],
  rootRot:[-Math.PI/2,0,0],
  start:{thigh:{flexion:48,abduction:14},shin:{flexion:85},upper_arm:{flexion:62,abduction:32,horizontal:-22},forearm:{flexion:92},radius:{supination:-90},fingers_01:{flexion:60},fingers_02:{flexion:70}},
  end:{thigh:{flexion:48,abduction:14},shin:{flexion:85},upper_arm:{flexion:92,abduction:8,horizontal:10},forearm:{flexion:12},radius:{supination:-90},fingers_01:{flexion:60},fingers_02:{flexion:70}},
  phases:['Press Up · Concentric','Top Lockout','Lower to Chest'],
  cam:[0.82,0.28,3.00,0.62],
  machineOffset:[0,0,-0.05]
 },
 smith_bench:{
  rootPos:[0,-0.32,-0.12],
  rootRot:[-Math.PI/2,0,0],
  start:{thigh:{flexion:48,abduction:14},shin:{flexion:85},upper_arm:{flexion:62,abduction:32,horizontal:-22},forearm:{flexion:92},radius:{supination:-90},fingers_01:{flexion:60},fingers_02:{flexion:70}},
  end:{thigh:{flexion:48,abduction:14},shin:{flexion:85},upper_arm:{flexion:92,abduction:8,horizontal:10},forearm:{flexion:12},radius:{supination:-90},fingers_01:{flexion:60},fingers_02:{flexion:70}},
  phases:['Press Up · Concentric','Top Lockout','Lower to Chest'],
  cam:[0.82,0.28,3.25,0.72],
  machineOffset:[0,0,0]
 },
 pec_fly_machine:{
  rootPos:[0,-0.25,0.18],
  start:{thigh:{flexion:90,abduction:10},shin:{flexion:88},upper_arm:{abduction:85,flexion:8,horizontal:-24},forearm:{flexion:28},radius:{supination:-45},fingers_01:{flexion:55}},
  end:{thigh:{flexion:90,abduction:10},shin:{flexion:88},upper_arm:{abduction:18,flexion:82,horizontal:36},forearm:{flexion:26},radius:{supination:-45},fingers_01:{flexion:55}},
  phases:['Bring Together · Concentric','Peak Pec Squeeze','Open with Control'],
  cam:[0.62,0.18,3.20,0.96],
  machineOffset:[0,0,-0.32]
 },
 cable_fly:{
  rootPos:[0,0,0.16],
  start:{pelvis:{flexion:10},thigh:{abduction:8},upper_arm:{abduction:82,flexion:16,horizontal:-24},forearm:{flexion:26},radius:{supination:-45},fingers_01:{flexion:55}},
  end:{pelvis:{flexion:14},thigh:{abduction:8},upper_arm:{abduction:12,flexion:78,horizontal:42},forearm:{flexion:24},radius:{supination:-45},fingers_01:{flexion:55}},
  phases:['Sweep In · Concentric','Cross & Squeeze','Stretch Back'],
  cam:[0.56,0.16,3.45,1.04],
  machineOffset:[0,0,-0.35]
 },
 rear_delt_machine:{
  rootPos:[0,-0.25,0.16],
  start:{thigh:{flexion:90,abduction:8},shin:{flexion:88},upper_arm:{flexion:85,abduction:8,horizontal:18},forearm:{flexion:22},radius:{supination:-90},fingers_01:{flexion:55}},
  end:{thigh:{flexion:90,abduction:8},shin:{flexion:88},upper_arm:{abduction:88,flexion:6,horizontal:-32},forearm:{flexion:24},radius:{supination:-90},fingers_01:{flexion:55}},
  phases:['Sweep Back · Concentric','Squeeze Rear Delts','Return Slow'],
  cam:[0.68,0.20,3.15,0.96],
  machineOffset:[0,0,-0.30]
 },
 cable_face_pull:{
  rootPos:[0,0,0.34],
  start:{pelvis:{flexion:-4},thigh:{abduction:10},upper_arm:{flexion:92,abduction:12},forearm:{flexion:14},radius:{supination:-85},fingers_01:{flexion:55}},
  end:{pelvis:{flexion:-8},thigh:{abduction:10},upper_arm:{abduction:86,flexion:12,rotation:68},forearm:{flexion:104},radius:{supination:-85},fingers_01:{flexion:55}},
  phases:['Pull to Face · Concentric','External Rotate · Squeeze','Extend Forward'],
  cam:[0.72,0.16,3.25,1.04],
  machineOffset:[0,0,-0.55]
 },
 lateral_raise:{
  rootPos:[0,0,0],
  start:{thigh:{abduction:7},upper_arm:{abduction:10,flexion:6},forearm:{flexion:16},radius:{supination:-90},fingers_01:{flexion:60},fingers_02:{flexion:70}},
  end:{thigh:{abduction:7},upper_arm:{abduction:92,flexion:10},forearm:{flexion:18},radius:{supination:-90},fingers_01:{flexion:60},fingers_02:{flexion:70}},
  phases:['Raise Out · Concentric','Pause at Shoulder Level','Lower Slowly'],
  cam:[0.52,0.14,2.95,0.98]
 },
 shrug:{
  rootPos:[0,0,0],
  start:{thigh:{abduction:7},shoulder:{elevation:-4},upper_arm:{abduction:8},forearm:{flexion:8},radius:{supination:-90},fingers_01:{flexion:65}},
  end:{thigh:{abduction:7},shoulder:{elevation:24},scapula:{elevation:18},upper_arm:{abduction:8},forearm:{flexion:10},radius:{supination:-90},fingers_01:{flexion:65}},
  phases:['Shrug Up · Concentric','Hold Peak Traps','Lower Controlled'],
  cam:[0.52,0.14,2.85,1.04]
 },

 // ---- ARMS: BICEPS, TRICEPS, FOREARMS ----
 curl:{
  rootPos:[0,0,0],
  start:{thigh:{abduction:7},upper_arm:{flexion:6,abduction:8},forearm:{flexion:14},radius:{supination:0},fingers_01:{flexion:62},fingers_02:{flexion:72}},
  end:{thigh:{abduction:7},upper_arm:{flexion:18,abduction:6},forearm:{flexion:132},radius:{supination:0},fingers_01:{flexion:62},fingers_02:{flexion:72}},
  phases:['Curl Up · Concentric','Peak Bicep Squeeze','Lower Controlled'],
  cam:[0.62,0.14,2.85,0.98]
 },
 preacher_curl:{
  rootPos:[0,-0.28,0.12],
  start:{spine:{flexion:14},thigh:{flexion:90,abduction:12},shin:{flexion:88},upper_arm:{flexion:58,abduction:8},forearm:{flexion:18},radius:{supination:0},fingers_01:{flexion:60}},
  end:{spine:{flexion:14},thigh:{flexion:90,abduction:12},shin:{flexion:88},upper_arm:{flexion:60,abduction:8},forearm:{flexion:128},radius:{supination:0},fingers_01:{flexion:60}},
  phases:['Curl Up · Concentric','Squeeze Biceps','Lower Slowly'],
  cam:[0.74,0.20,2.95,0.88],
  machineOffset:[0,0,0.20]
 },
 cable_curl:{
  rootPos:[0,0,0.34],
  start:{thigh:{abduction:8},upper_arm:{flexion:10,abduction:6},forearm:{flexion:14},radius:{supination:0},fingers_01:{flexion:62}},
  end:{thigh:{abduction:8},upper_arm:{flexion:20,abduction:6},forearm:{flexion:130},radius:{supination:0},fingers_01:{flexion:62}},
  phases:['Curl Up · Concentric','Squeeze Biceps','Lower Controlled'],
  cam:[0.68,0.16,3.20,1.00],
  machineOffset:[0,0,-0.55]
 },
 tricep_ext_machine:{
  rootPos:[0,-0.26,0.06],
  start:{thigh:{flexion:90,abduction:10},shin:{flexion:88},upper_arm:{flexion:54,abduction:8},forearm:{flexion:118},radius:{supination:-90},fingers_01:{flexion:60}},
  end:{thigh:{flexion:90,abduction:10},shin:{flexion:88},upper_arm:{flexion:32,abduction:8},forearm:{flexion:12},radius:{supination:-90},fingers_01:{flexion:60}},
  phases:['Extend · Concentric','Lockout Triceps','Control Return'],
  cam:[0.74,0.18,3.05,0.92],
  machineOffset:[0,0,-0.12]
 },
 cable_pushdown:{
  rootPos:[0,0,0.32],
  start:{pelvis:{flexion:8},thigh:{abduction:8},upper_arm:{flexion:10,abduction:6},forearm:{flexion:115},radius:{supination:-90},fingers_01:{flexion:60}},
  end:{pelvis:{flexion:8},thigh:{abduction:8},upper_arm:{flexion:4,abduction:6},forearm:{flexion:12},radius:{supination:-90},fingers_01:{flexion:60}},
  phases:['Push Down · Concentric','Lockout Triceps','Control Up'],
  cam:[0.72,0.16,3.25,1.00],
  machineOffset:[0,0,-0.55]
 },
 skull_crusher:{
  rootPos:[0,-0.32,-0.12],
  rootRot:[-Math.PI/2,0,0],
  start:{thigh:{flexion:48,abduction:14},shin:{flexion:85},upper_arm:{flexion:96,abduction:6},forearm:{flexion:112},radius:{supination:-90},fingers_01:{flexion:60}},
  end:{thigh:{flexion:48,abduction:14},shin:{flexion:85},upper_arm:{flexion:92,abduction:6},forearm:{flexion:12},radius:{supination:-90},fingers_01:{flexion:60}},
  phases:['Extend Up · Concentric','Squeeze Triceps','Lower Behind Head'],
  cam:[0.82,0.28,3.00,0.62],
  machineOffset:[0,0,-0.05]
 },
 tricep_kickback:{
  rootPos:[0,-0.08,0],
  start:{pelvis:{flexion:48},thigh:{flexion:28,abduction:8},shin:{flexion:28},upper_arm:{flexion:-24,abduction:8},forearm:{flexion:102},radius:{supination:-45},fingers_01:{flexion:60}},
  end:{pelvis:{flexion:48},thigh:{flexion:28,abduction:8},shin:{flexion:28},upper_arm:{flexion:-30,abduction:8},forearm:{flexion:8},radius:{supination:-45},fingers_01:{flexion:60}},
  phases:['Kick Back · Concentric','Peak Tricep Squeeze','Return Controlled'],
  cam:[0.88,0.16,2.85,0.84]
 },
 dip:{
  rootPos:[0,0.18,0],
  start:{pelvis:{flexion:12},thigh:{flexion:14},shin:{flexion:62},upper_arm:{flexion:-44,abduction:16},forearm:{flexion:104},radius:{supination:-45},fingers_01:{flexion:65}},
  end:{pelvis:{flexion:6},thigh:{flexion:10},shin:{flexion:54},upper_arm:{flexion:-6,abduction:10},forearm:{flexion:12},radius:{supination:-45},fingers_01:{flexion:65}},
  phases:['Press Up · Concentric','Top Support Lockout','Lower Controlled'],
  cam:[0.72,0.16,3.15,1.08],
  machineOffset:[0,0,-0.12]
 },
 wrist_curl:{
  rootPos:[0,-0.26,0.08],
  start:{spine:{flexion:16},thigh:{flexion:90,abduction:12},shin:{flexion:88},upper_arm:{flexion:34,abduction:10},forearm:{flexion:92},hand:{flexion:-38},fingers_01:{flexion:60}},
  end:{spine:{flexion:16},thigh:{flexion:90,abduction:12},shin:{flexion:88},upper_arm:{flexion:34,abduction:10},forearm:{flexion:92},hand:{flexion:62},fingers_01:{flexion:65}},
  phases:['Flex Wrists · Concentric','Squeeze Forearms','Extend Controlled'],
  cam:[0.68,0.20,2.75,0.82]
 },
 neck_ext:{
  rootPos:[0,-0.26,0.06],
  start:{thigh:{flexion:90,abduction:10},shin:{flexion:88},neck:{flexion:28},head:{flexion:18}},
  end:{thigh:{flexion:90,abduction:10},shin:{flexion:88},neck:{flexion:-24},head:{flexion:-16}},
  phases:['Extend · Concentric','Hold Controlled','Flex Slowly'],
  cam:[0.92,0.14,2.55,1.05]
 },

 // ---- LOWER BODY: LEGS, GLUTES, HINGE, CALVES ----
 deadlift:{
  rootPos:[0,0,0],
  start:{pelvis:{flexion:54},spine:{flexion:4},thigh:{flexion:34,abduction:5},shin:{flexion:36},upper_arm:{flexion:4,abduction:6},forearm:{flexion:8},radius:{supination:-90},fingers_01:{flexion:65}},
  end:{pelvis:{flexion:0},spine:{flexion:0},thigh:{flexion:4,abduction:5},shin:{flexion:6},upper_arm:{flexion:4,abduction:6},forearm:{flexion:8},radius:{supination:-90},fingers_01:{flexion:65}},
  phases:['Drive Hips · Concentric','Stand Tall · Lockout','Hinge Down · Eccentric'],
  cam:[0.82,0.16,3.00,0.88]
 },
 olympic_lift:{
  rootPos:[0,-0.08,0],
  start:{pelvis:{flexion:52},thigh:{flexion:58,abduction:10},shin:{flexion:62},upper_arm:{flexion:48,abduction:8},forearm:{flexion:10},radius:{supination:-90},fingers_01:{flexion:65}},
  end:{pelvis:{flexion:-4},thigh:{flexion:4,abduction:10},shin:{flexion:4},upper_arm:{abduction:158,flexion:18,rotation:15},forearm:{flexion:10},radius:{supination:-90},fingers_01:{flexion:65}},
  phases:['Explode Up · Triple Extension','Catch & Overhead Lockout','Lower Controlled'],
  cam:[0.72,0.16,3.15,1.02]
 },
 kb_swing:{
  rootPos:[0,-0.06,0],
  start:{pelvis:{flexion:56},thigh:{flexion:32,abduction:14},shin:{flexion:30},upper_arm:{flexion:22,abduction:4},forearm:{flexion:8},radius:{supination:-90},fingers_01:{flexion:65}},
  end:{pelvis:{flexion:-4},thigh:{flexion:0,abduction:14},shin:{flexion:0},upper_arm:{flexion:96,abduction:4},forearm:{flexion:8},radius:{supination:-90},fingers_01:{flexion:65}},
  phases:['Hip Snap · Drive','Float at Chest Height','Hinge Back · Load'],
  cam:[0.86,0.16,2.95,0.88]
 },
 lunge:{
  rootPos:[0,-0.04,0],
  start:{thigh_l:{flexion:18},shin_l:{flexion:16},thigh_r:{flexion:-14},shin_r:{flexion:18},upper_arm:{abduction:10},forearm:{flexion:18}},
  end:{pelvis:{flexion:8},thigh_l:{flexion:88},shin_l:{flexion:92},thigh_r:{flexion:-24},shin_r:{flexion:94},foot_r:{dorsiflexion:24},upper_arm:{abduction:10},forearm:{flexion:22}},
  phases:['Step & Lower · Eccentric','Bottom Lunge Depth','Drive Up · Concentric'],
  cam:[0.86,0.16,2.95,0.82],
  rootDropY:0.24
 },
 leg_press:{
  rootPos:[0,-0.16,-0.18],
  rootRot:[-0.78,0,0],
  start:{thigh:{flexion:112,abduction:12},shin:{flexion:112},foot:{dorsiflexion:12},upper_arm:{flexion:22,abduction:18},forearm:{flexion:24}},
  end:{thigh:{flexion:54,abduction:12},shin:{flexion:14},foot:{dorsiflexion:4},upper_arm:{flexion:22,abduction:18},forearm:{flexion:24}},
  phases:['Press Sled · Concentric','Soft Knee Lockout','Lower Controlled'],
  cam:[0.86,0.22,3.45,0.86],
  machineOffset:[0,0,0.08]
 },
 belt_squat:{
  rootPos:[0,-0.04,0.12],
  start:{pelvis:{flexion:8},thigh:{flexion:12,abduction:14},shin:{flexion:12},upper_arm:{flexion:34,abduction:12},forearm:{flexion:38}},
  end:{pelvis:{flexion:28},thigh:{flexion:96,abduction:16},shin:{flexion:98},upper_arm:{flexion:42,abduction:12},forearm:{flexion:46}},
  phases:['Squat Down · Eccentric','Bottom Depth','Drive Up · Concentric'],
  cam:[0.84,0.20,3.50,0.96],
  machineOffset:[0,0,-0.15]
 },
 leg_extension:{
  rootPos:[0,-0.22,0.10],
  start:{spine:{flexion:-8},thigh:{flexion:90,abduction:8},shin:{flexion:94},upper_arm:{flexion:18,abduction:18},forearm:{flexion:24}},
  end:{spine:{flexion:-8},thigh:{flexion:90,abduction:8},shin:{flexion:8},foot:{dorsiflexion:14},upper_arm:{flexion:18,abduction:18},forearm:{flexion:24}},
  phases:['Extend Knees · Concentric','Peak Quad Squeeze','Lower Slowly'],
  cam:[0.82,0.20,3.05,0.86],
  machineOffset:[0,0,-0.12]
 },
 leg_curl_seated:{
  rootPos:[0,-0.22,0.12],
  start:{spine:{flexion:-6},thigh:{flexion:88,abduction:8},shin:{flexion:12},upper_arm:{flexion:24,abduction:18},forearm:{flexion:26}},
  end:{spine:{flexion:-6},thigh:{flexion:88,abduction:8},shin:{flexion:112},upper_arm:{flexion:24,abduction:18},forearm:{flexion:26}},
  phases:['Curl Heels Back · Concentric','Peak Hamstring Squeeze','Extend Controlled'],
  cam:[0.82,0.20,3.05,0.86],
  machineOffset:[0,0,-0.12]
 },
 leg_curl_lying:{
  rootPos:[0,-0.18,-0.12],
  rootRot:[Math.PI/2,0,0],
  start:{thigh:{flexion:-6,abduction:8},shin:{flexion:12},upper_arm:{flexion:130,abduction:18},forearm:{flexion:48}},
  end:{thigh:{flexion:-8,abduction:8},shin:{flexion:118},upper_arm:{flexion:130,abduction:18},forearm:{flexion:48}},
  phases:['Curl Heels Up · Concentric','Squeeze Hamstrings','Lower Slowly'],
  cam:[0.88,0.24,3.15,0.72],
  machineOffset:[0,0,0]
 },
 calf_raise:{
  rootPos:[0,0,0],
  start:{thigh:{abduction:6},foot:{dorsiflexion:14},upper_arm:{abduction:8},forearm:{flexion:10}},
  end:{thigh:{abduction:6},foot:{dorsiflexion:-44},toes:{extension:36},upper_arm:{abduction:8},forearm:{flexion:10}},
  phases:['Rise Onto Toes · Concentric','Peak Calf Hold','Lower Heels Slowly'],
  cam:[0.72,0.14,2.85,0.84],
  rootLiftY:0.07
 },
 hip_abduction:{
  rootPos:[0,-0.24,0.06],
  start:{thigh:{flexion:90,abduction:6},shin:{flexion:88},upper_arm:{flexion:16,abduction:16},forearm:{flexion:22}},
  end:{thigh:{flexion:90,abduction:46},shin:{flexion:88},upper_arm:{flexion:16,abduction:16},forearm:{flexion:22}},
  phases:['Press Knees Out · Concentric','Peak Glute Medius Hold','Control Inward'],
  cam:[0.44,0.20,2.95,0.86]
 },
 bridge:{
  rootPos:[0,-0.68,-0.10],
  rootRot:[-Math.PI/2,0,0],
  start:{pelvis:{flexion:28},thigh:{flexion:82,abduction:10},shin:{flexion:98},upper_arm:{abduction:16},forearm:{flexion:10}},
  end:{pelvis:{flexion:-8},thigh:{flexion:14,abduction:10},shin:{flexion:92},upper_arm:{abduction:16},forearm:{flexion:10}},
  phases:['Drive Hips Up · Concentric','Squeeze Glutes at Top','Lower Hips Slowly'],
  cam:[0.96,0.26,2.70,0.38],
  rootLiftY:0.18
 },
 donkey_kick:{
  rootPos:[0,-0.46,0],
  rootRot:[Math.PI/2-0.06,0,0],
  start:{thigh_l:{flexion:88},shin_l:{flexion:90},thigh_r:{flexion:88},shin_r:{flexion:90},upper_arm:{flexion:88},forearm:{flexion:8}},
  end:{thigh_l:{flexion:88},shin_l:{flexion:90},thigh_r:{flexion:-24},shin_r:{flexion:92},upper_arm:{flexion:88},forearm:{flexion:8}},
  phases:['Kick Heel Up · Concentric','Squeeze Glute','Return Controlled'],
  cam:[0.98,0.24,2.65,0.44]
 },
 cable_kickback:{
  rootPos:[0,0,0.32],
  start:{pelvis:{flexion:18},thigh_r:{flexion:16},shin_r:{flexion:18},upper_arm:{flexion:68},forearm:{flexion:20}},
  end:{pelvis:{flexion:22},thigh_r:{flexion:-36},shin_r:{flexion:12},upper_arm:{flexion:68},forearm:{flexion:20}},
  phases:['Drive Leg Back · Concentric','Squeeze Glute','Return Controlled'],
  cam:[0.92,0.16,3.15,0.92],
  machineOffset:[0,0,-0.55]
 },

 // ---- CORE, ABS & FLOOR ----
 ab_crunch_machine:{
  rootPos:[0,-0.26,0.08],
  start:{spine:{flexion:-6},thigh:{flexion:90,abduction:10},shin:{flexion:88},upper_arm:{flexion:118,abduction:14},forearm:{flexion:98}},
  end:{spine:{flexion:48},thigh:{flexion:90,abduction:10},shin:{flexion:88},upper_arm:{flexion:98,abduction:14},forearm:{flexion:104}},
  phases:['Crunch Forward · Concentric','Peak Abs Squeeze','Return Controlled'],
  cam:[0.78,0.20,3.10,0.92],
  machineOffset:[0,0,-0.12]
 },
 cable_crunch:{
  rootPos:[0,-0.34,0.34],
  start:{pelvis:{flexion:8},spine:{flexion:0},thigh:{flexion:8,abduction:12},shin:{flexion:128},upper_arm:{flexion:136,abduction:14},forearm:{flexion:104}},
  end:{pelvis:{flexion:26},spine:{flexion:54},thigh:{flexion:18,abduction:12},shin:{flexion:128},upper_arm:{flexion:114,abduction:14},forearm:{flexion:108}},
  phases:['Crunch Down · Concentric','Squeeze Abs Tight','Control Up'],
  cam:[0.82,0.20,3.10,0.80],
  machineOffset:[0,0,-0.55]
 },
 plank:{
  rootPos:[0,-0.62,0],
  rootRot:[Math.PI/2-0.14,0,0],
  start:{spine:{flexion:2},upper_arm:{flexion:86,abduction:8},forearm:{flexion:88},foot:{dorsiflexion:24}},
  end:{spine:{flexion:6},upper_arm:{flexion:88,abduction:8},forearm:{flexion:88},foot:{dorsiflexion:24}},
  phases:['Brace Core · Isometric','Hold Flat Line','Steady Breath'],
  cam:[0.98,0.24,2.65,0.34]
 },
 side_plank:{
  rootPos:[0,-0.58,0],
  rootRot:[0,0,-Math.PI/2+0.18],
  start:{upper_arm_r:{abduction:84},forearm_r:{flexion:86},upper_arm_l:{abduction:82},spine:{side_bend:2}},
  end:{upper_arm_r:{abduction:86},forearm_r:{flexion:86},upper_arm_l:{abduction:92},spine:{side_bend:-6}},
  phases:['Lift Hips · Engage Obliques','Hold Alignment','Steady Control'],
  cam:[0.42,0.22,2.75,0.42]
 },
 mountain_climber:{
  rootPos:[0,-0.56,0],
  rootRot:[Math.PI/2-0.24,0,0],
  start:{thigh_l:{flexion:96},shin_l:{flexion:104},thigh_r:{flexion:8},shin_r:{flexion:10},upper_arm:{flexion:86},forearm:{flexion:8}},
  end:{thigh_l:{flexion:8},shin_l:{flexion:10},thigh_r:{flexion:96},shin_r:{flexion:104},upper_arm:{flexion:86},forearm:{flexion:8}},
  phases:['Drive Left Knee','Switch Fast · Brace Core','Drive Right Knee'],
  cam:[0.98,0.24,2.70,0.40]
 },
 hanging_leg_raise:{
  rootPos:[0,0.16,0],
  start:{upper_arm:{abduction:166,flexion:10},forearm:{flexion:8},thigh:{flexion:4},shin:{flexion:8},fingers_01:{flexion:70}},
  end:{upper_arm:{abduction:166,flexion:10},forearm:{flexion:8},pelvis:{flexion:-24},spine:{flexion:26},thigh:{flexion:96},shin:{flexion:18},fingers_01:{flexion:70}},
  phases:['Raise Legs · Concentric','Peak Lower Abs Hold','Lower Without Swing'],
  cam:[0.74,0.14,3.35,1.18],
  machineOffset:[0,0,-0.10]
 },
 ab_roller:{
  rootPos:[0,-0.50,0],
  rootRot:[Math.PI/2-0.44,0,0],
  start:{thigh:{flexion:82},shin:{flexion:96},upper_arm:{flexion:96},forearm:{flexion:10}},
  end:{thigh:{flexion:18},shin:{flexion:86},upper_arm:{flexion:154},forearm:{flexion:8},spine:{flexion:6}},
  phases:['Roll Out · Anti-Extension','Full Reach Hold','Pull Back with Abs'],
  cam:[0.96,0.24,2.75,0.44]
 },
 back_extension:{
  rootPos:[0,-0.16,0.06],
  rootRot:[0.62,0,0],
  start:{pelvis:{flexion:58},spine:{flexion:22},upper_arm:{flexion:48,horizontal:36},forearm:{flexion:96}},
  end:{pelvis:{flexion:-6},spine:{flexion:-10},upper_arm:{flexion:42,horizontal:36},forearm:{flexion:96}},
  phases:['Extend Back · Concentric','Squeeze Glutes & Erectors','Hinge Down Slowly'],
  cam:[0.86,0.20,2.95,0.78],
  machineOffset:[0,0,-0.10]
 },
 swiss_ball:{
  rootPos:[0,-0.22,0],
  start:{pelvis:{flexion:12},thigh:{flexion:86,abduction:12},shin:{flexion:88},upper_arm:{flexion:56,abduction:18},forearm:{flexion:42}},
  end:{pelvis:{flexion:8},thigh:{flexion:86,abduction:12},shin:{flexion:88},upper_arm:{flexion:96,abduction:10},forearm:{flexion:18}},
  phases:['Stabilize & Drive','Peak Control','Return Smoothly'],
  cam:[0.72,0.18,2.95,0.86]
 },
 swiss_ball_pullin:{
  rootPos:[0,-0.56,0],
  rootRot:[Math.PI/2-0.22,0,0],
  start:{thigh:{flexion:8},shin:{flexion:8},upper_arm:{flexion:88},forearm:{flexion:8}},
  end:{pelvis:{flexion:18},spine:{flexion:22},thigh:{flexion:96},shin:{flexion:104},upper_arm:{flexion:88},forearm:{flexion:8}},
  phases:['Tuck Knees In · Concentric','Squeeze Core','Extend Back to Plank'],
  cam:[0.96,0.24,2.70,0.40]
 },

 // ---- CARDIO, CONDITIONING & FULL BODY ----
 treadmill:{
  rootPos:[0,0.14,0.02],
  start:{pelvis:{flexion:6},thigh_l:{flexion:42},shin_l:{flexion:26},thigh_r:{flexion:-24},shin_r:{flexion:54},upper_arm_l:{flexion:-26},forearm_l:{flexion:88},upper_arm_r:{flexion:44},forearm_r:{flexion:92}},
  end:{pelvis:{flexion:6},thigh_l:{flexion:-24},shin_l:{flexion:54},thigh_r:{flexion:42},shin_r:{flexion:26},upper_arm_l:{flexion:44},forearm_l:{flexion:92},upper_arm_r:{flexion:-26},forearm_r:{flexion:88}},
  phases:['Stride Left · Drive','Mid-Stance Cadence','Stride Right · Drive'],
  cam:[0.82,0.20,3.40,1.02],
  machineOffset:[0,0,0.06]
 },
 air_bike:{
  rootPos:[0,-0.04,-0.08],
  start:{pelvis:{flexion:18},thigh_l:{flexion:78},shin_l:{flexion:74},thigh_r:{flexion:24},shin_r:{flexion:28},upper_arm_l:{flexion:72},forearm_l:{flexion:26},upper_arm_r:{flexion:30},forearm_r:{flexion:88}},
  end:{pelvis:{flexion:18},thigh_l:{flexion:24},shin_l:{flexion:28},thigh_r:{flexion:78},shin_r:{flexion:74},upper_arm_l:{flexion:30},forearm_l:{flexion:88},upper_arm_r:{flexion:72},forearm_r:{flexion:26}},
  phases:['Push & Pedal Left','High Output Tempo','Push & Pedal Right'],
  cam:[0.84,0.20,3.20,0.96],
  machineOffset:[0,0,0.04]
 },
 recumbent_bike:{
  rootPos:[0,-0.24,-0.16],
  start:{spine:{flexion:-12},thigh_l:{flexion:82},shin_l:{flexion:78},thigh_r:{flexion:32},shin_r:{flexion:24},upper_arm:{flexion:22,abduction:16},forearm:{flexion:28}},
  end:{spine:{flexion:-12},thigh_l:{flexion:32},shin_l:{flexion:24},thigh_r:{flexion:82},shin_r:{flexion:78},upper_arm:{flexion:22,abduction:16},forearm:{flexion:28}},
  phases:['Pedal Drive Left','Smooth Cadence','Pedal Drive Right'],
  cam:[0.84,0.20,3.20,0.88],
  machineOffset:[0,0,0.04]
 },
 rowing_erg:{
  rootPos:[0,-0.46,0.18],
  start:{pelvis:{flexion:24},spine:{flexion:14},thigh:{flexion:104,abduction:8},shin:{flexion:102},upper_arm:{flexion:82},forearm:{flexion:10}},
  end:{pelvis:{flexion:-14},spine:{flexion:-10},thigh:{flexion:42,abduction:8},shin:{flexion:16},upper_arm:{flexion:-24,abduction:16},forearm:{flexion:102}},
  phases:['Catch · Drive Legs','Finish · Pull to Chest','Recovery · Slide Forward'],
  cam:[0.90,0.22,3.45,0.68],
  machineOffset:[0,0,0]
 },
 stair_climber:{
  rootPos:[0,0.34,0.06],
  start:{pelvis:{flexion:10},thigh_l:{flexion:66},shin_l:{flexion:68},thigh_r:{flexion:10},shin_r:{flexion:12},upper_arm:{flexion:36,abduction:16},forearm:{flexion:42}},
  end:{pelvis:{flexion:10},thigh_l:{flexion:10},shin_l:{flexion:12},thigh_r:{flexion:66},shin_r:{flexion:68},upper_arm:{flexion:36,abduction:16},forearm:{flexion:42}},
  phases:['Step Up Left','Steady Climb','Step Up Right'],
  cam:[0.84,0.18,3.45,1.18],
  machineOffset:[0,0,0.02]
 },
 elliptical:{
  rootPos:[0,0.26,0.04],
  start:{thigh_l:{flexion:46},shin_l:{flexion:42},thigh_r:{flexion:-18},shin_r:{flexion:36},upper_arm_l:{flexion:54},forearm_l:{flexion:36},upper_arm_r:{flexion:10},forearm_r:{flexion:78}},
  end:{thigh_l:{flexion:-18},shin_l:{flexion:36},thigh_r:{flexion:46},shin_r:{flexion:42},upper_arm_l:{flexion:10},forearm_l:{flexion:78},upper_arm_r:{flexion:54},forearm_r:{flexion:36}},
  phases:['Stride Forward','Fluid Glide','Alternate Stride'],
  cam:[0.84,0.18,3.40,1.12],
  machineOffset:[0,0,0.04]
 },
 ski_erg:{
  rootPos:[0,0,0.28],
  start:{pelvis:{flexion:-4},thigh:{flexion:6,abduction:8},upper_arm:{flexion:152,abduction:8},forearm:{flexion:18}},
  end:{pelvis:{flexion:46},spine:{flexion:18},thigh:{flexion:36,abduction:8},shin:{flexion:38},upper_arm:{flexion:-26,abduction:8},forearm:{flexion:14}},
  phases:['Pull Down · Hinge','Finish Past Hips','Reach Overhead'],
  cam:[0.80,0.16,3.25,0.96],
  machineOffset:[0,0,-0.45]
 },
 cardio:{
  rootPos:[0,0,0],
  start:{thigh_l:{flexion:68},shin_l:{flexion:74},thigh_r:{flexion:-12},shin_r:{flexion:18},upper_arm_l:{flexion:-24},forearm_l:{flexion:90},upper_arm_r:{flexion:58},forearm_r:{flexion:92}},
  end:{thigh_l:{flexion:-12},shin_l:{flexion:18},thigh_r:{flexion:68},shin_r:{flexion:74},upper_arm_l:{flexion:58},forearm_l:{flexion:92},upper_arm_r:{flexion:-24},forearm_r:{flexion:90}},
  phases:['Drive Knee High','Athletic Rhythm','Alternate Fast'],
  cam:[0.68,0.14,2.95,0.92]
 },
 burpee:{
  rootPos:[0,0,0],
  start:{pelvis:{flexion:42},thigh:{flexion:86,abduction:12},shin:{flexion:96},upper_arm:{flexion:62},forearm:{flexion:12}},
  end:{pelvis:{flexion:-4},thigh:{flexion:0,abduction:8},shin:{flexion:0},upper_arm:{abduction:158,flexion:14},forearm:{flexion:10}},
  phases:['Drop & Drive','Explosive Jump Up','Reset Stance'],
  cam:[0.72,0.16,3.05,0.94],
  rootDropY:0.28
 },
 battle_ropes:{
  rootPos:[0,-0.08,0],
  start:{pelvis:{flexion:22},thigh:{flexion:32,abduction:14},shin:{flexion:32},upper_arm_l:{flexion:76},forearm_l:{flexion:24},upper_arm_r:{flexion:18},forearm_r:{flexion:56}},
  end:{pelvis:{flexion:22},thigh:{flexion:32,abduction:14},shin:{flexion:32},upper_arm_l:{flexion:18},forearm_l:{flexion:56},upper_arm_r:{flexion:76},forearm_r:{flexion:24}},
  phases:['Wave Left Arm','Alternating Power','Wave Right Arm'],
  cam:[0.68,0.18,2.95,0.88]
 },
 sled_push:{
  rootPos:[0,-0.06,0],
  rootRot:[0.38,0,0],
  start:{thigh_l:{flexion:62},shin_l:{flexion:64},thigh_r:{flexion:-18},shin_r:{flexion:24},upper_arm:{flexion:78},forearm:{flexion:14}},
  end:{thigh_l:{flexion:-18},shin_l:{flexion:24},thigh_r:{flexion:62},shin_r:{flexion:64},upper_arm:{flexion:78},forearm:{flexion:14}},
  phases:['Drive Forward','Powerful Leg Push','Alternate Stride'],
  cam:[0.86,0.16,2.95,0.88]
 },
 heavy_bag:{
  rootPos:[0,0,0],
  start:{pelvis:{rotation:-18},spine:{rotation:-16},thigh_l:{flexion:14},thigh_r:{flexion:-14},upper_arm_l:{flexion:54},forearm_l:{flexion:104},upper_arm_r:{flexion:48},forearm_r:{flexion:108}},
  end:{pelvis:{rotation:24},spine:{rotation:28},thigh_l:{flexion:16},thigh_r:{flexion:-16},upper_arm_l:{flexion:48},forearm_l:{flexion:108},upper_arm_r:{flexion:94},forearm_r:{flexion:10}},
  phases:['Guard & Pivot','Snap Strike · Concentric','Return to Guard'],
  cam:[0.72,0.16,2.95,0.94]
 },
 ball_slam:{
  rootPos:[0,0,0],
  start:{pelvis:{flexion:-6},thigh:{flexion:4,abduction:10},upper_arm:{flexion:162,abduction:10},forearm:{flexion:16}},
  end:{pelvis:{flexion:52},spine:{flexion:18},thigh:{flexion:56,abduction:12},shin:{flexion:58},upper_arm:{flexion:34,abduction:8},forearm:{flexion:16}},
  phases:['Reach Overhead','Slam Down · Explosive','Gather & Rise'],
  cam:[0.74,0.16,3.05,0.96]
 },
 wall_ball:{
  rootPos:[0,0,0],
  start:{pelvis:{flexion:26},thigh:{flexion:88,abduction:14},shin:{flexion:92},upper_arm:{flexion:54,abduction:12},forearm:{flexion:104}},
  end:{pelvis:{flexion:-4},thigh:{flexion:4,abduction:10},shin:{flexion:4},upper_arm:{flexion:142,abduction:10},forearm:{flexion:14}},
  phases:['Squat & Catch','Drive & Throw Up','Control Descent'],
  cam:[0.72,0.16,3.05,0.96],
  rootDropY:0.24
 },
 trx:{
  rootPos:[0,-0.04,0.12],
  rootRot:[-0.36,0,0],
  start:{upper_arm:{flexion:86,abduction:10},forearm:{flexion:12}},
  end:{upper_arm:{flexion:-18,abduction:24},forearm:{flexion:104}},
  phases:['Pull Chest Up · Concentric','Squeeze Back & Core','Lower Controlled'],
  cam:[0.78,0.16,3.00,0.92]
 },
 assisted_pullup_machine:{
  rootPos:[0,0.14,0],
  start:{thigh:{flexion:14},shin:{flexion:88},upper_arm:{abduction:148,flexion:14},forearm:{flexion:16},fingers_01:{flexion:70}},
  end:{thigh:{flexion:14},shin:{flexion:88},upper_arm:{abduction:32,flexion:-6},forearm:{flexion:108},fingers_01:{flexion:70}},
  phases:['Pull Up · Concentric','Chin Over Bar','Control Descent'],
  cam:[0.72,0.14,3.30,1.18],
  machineOffset:[0,0,-0.10]
 },

 // ---- RECOVERY, MOBILITY & STRETCHES ----
 foam_roller:{
  rootPos:[0,-0.64,-0.06],
  rootRot:[-Math.PI/2+0.12,0,0],
  start:{thigh:{flexion:46,abduction:10},shin:{flexion:84},upper_arm:{flexion:118,abduction:12},forearm:{flexion:88},spine:{flexion:-12}},
  end:{thigh:{flexion:58,abduction:10},shin:{flexion:76},upper_arm:{flexion:126,abduction:12},forearm:{flexion:88},spine:{flexion:8}},
  phases:['Roll Slowly','Pause on Tight Spot','Release Tension'],
  cam:[0.96,0.28,2.65,0.36],
  machineOffset:[0,0,0]
 },
 ankle_circles:{
  rootPos:[0,0,0],
  start:{pelvis:{flexion:0},spine:{flexion:0},thigh_l:{flexion:2,abduction:3},shin_l:{flexion:6},thigh_r:{flexion:34,abduction:4},shin_r:{flexion:42},foot_r:{dorsiflexion:30,roll:-20,yaw:-16},upper_arm:{flexion:4,abduction:12},forearm:{flexion:16}},
  end:{pelvis:{flexion:0},spine:{flexion:0},thigh_l:{flexion:2,abduction:3},shin_l:{flexion:6},thigh_r:{flexion:34,abduction:4},shin_r:{flexion:42},foot_r:{dorsiflexion:-32,roll:24,yaw:20},upper_arm:{flexion:4,abduction:12},forearm:{flexion:16}},
  isAnkleCircle:true,
  phases:['Rotate Ankle · Slow Circle','Full Range Mobility','Reverse Direction'],
  cam:[0.62,0.12,2.75,0.82]
 },
 calf_stretch:{
  rootPos:[0,0,0],
  start:{pelvis:{flexion:6},spine:{flexion:0},thigh_l:{flexion:18,abduction:4},shin_l:{flexion:20},thigh_r:{flexion:-16,abduction:4},shin_r:{flexion:6},foot_r:{dorsiflexion:18},upper_arm:{flexion:22,abduction:10},forearm:{flexion:32}},
  end:{pelvis:{flexion:14},spine:{flexion:2},thigh_l:{flexion:34,abduction:4},shin_l:{flexion:38},thigh_r:{flexion:-24,abduction:4},shin_r:{flexion:6},foot_r:{dorsiflexion:30},upper_arm:{flexion:28,abduction:10},forearm:{flexion:36}},
  phases:['Lean Forward · Stretch Calf','Hold Deep Stretch','Ease Back Gently'],
  cam:[0.82,0.14,2.85,0.86]
 },
 upper_stretch:{
  rootPos:[0,0,0],
  start:{pelvis:{flexion:0},spine:{flexion:0},thigh:{flexion:4,abduction:4},shin:{flexion:6},upper_arm:{flexion:26,abduction:28,horizontal:-10},forearm:{flexion:28}},
  end:{pelvis:{flexion:0},spine:{flexion:-6},thigh:{flexion:4,abduction:4},shin:{flexion:6},upper_arm:{flexion:16,abduction:64,horizontal:-28},forearm:{flexion:24}},
  phases:['Open Gently · Stretch','Hold & Breathe','Release Slowly'],
  cam:[0.58,0.14,2.85,0.96]
 },
 stretch:{
  rootPos:[0,0,0],
  start:{pelvis:{flexion:8},spine:{flexion:4},thigh:{flexion:8,abduction:5},shin:{flexion:10},upper_arm:{flexion:18,abduction:10},forearm:{flexion:18}},
  end:{pelvis:{flexion:44},spine:{flexion:16},thigh:{flexion:14,abduction:5},shin:{flexion:14},upper_arm:{flexion:48,abduction:8},forearm:{flexion:16}},
  phases:['Ease Into Stretch','Hold & Breathe Deeply','Return Gently'],
  cam:[0.76,0.16,2.95,0.90]
 }
}

function getSkeletalExerciseAnim(guide){
 const rig=(guide&&guide.rig)||'squat'
 const titleLow=((guide&&guide.title)||'').toLowerCase()
 const muscleLow=((guide&&guide.muscle)||'').toLowerCase()
 if(rig==='ankle_circles'||/ankle circle|ankle rotation|ankle mobility|foot circle/.test(titleLow)){
  return SKELETAL_ANIM_PRESETS.ankle_circles
 }
 if(rig==='stretch'&&(/calf|achilles|soleus|ankle/.test(titleLow)||/calves|calf/.test(muscleLow))){
  return SKELETAL_ANIM_PRESETS.calf_stretch
 }
 if(rig==='stretch'&&(/chest|pec|shoulder|delt|bicep|tricep|arm|wrist|neck|doorway|lat/.test(titleLow)||/chest|shoulder|bicep|tricep|neck/.test(muscleLow))){
  return SKELETAL_ANIM_PRESETS.upper_stretch
 }
 if(rig==='press'&&/handstand/.test(titleLow)){
  return {
   start:{upper_arm:{flexion:166,abduction:22},forearm:{flexion:10},thigh:{flexion:4},shin:{flexion:4}},
   end:{upper_arm:{flexion:118,abduction:58},forearm:{flexion:96},thigh:{flexion:8},shin:{flexion:8}},
   rootPos:[0,1.72,0],rootRot:[Math.PI,0,0],rootDropY:0.26,
   phases:['Lower · Eccentric','Head Near Floor','Press Up · Concentric'],
   cam:[0.68,0.14,3.15,0.92]
  }
 }
 if(rig==='pushup'&&/pike/.test(titleLow)){
  return {
   start:{pelvis:{flexion:68},thigh:{flexion:66},shin:{flexion:10},upper_arm:{flexion:148,abduction:28},forearm:{flexion:12}},
   end:{pelvis:{flexion:76},thigh:{flexion:72},shin:{flexion:16},upper_arm:{flexion:98,abduction:60},forearm:{flexion:96}},
   rootPos:[0,0.68,0],rootRot:[0.95,0,0],rootDropY:0.22,
   phases:['Lower Head · Eccentric','Bottom Pike','Press Up · Concentric'],
   cam:[0.86,0.20,2.85,0.58]
  }
 }
 if(SKELETAL_ANIM_PRESETS[rig])return SKELETAL_ANIM_PRESETS[rig]
 return SKELETAL_ANIM_PRESETS.squat
}
