/* ============================================================================
   CENTRAL REUSABLE 3D EQUIPMENT & GYM MACHINE REGISTRY (v0.6.0)
   Every equipment asset is an independent reusable 3D object with geometry,
   PBR materials, dimensions (meters), adjustable settings, moving components,
   pivots, attachment sockets, collision bounds, alternatives, and load status.
   ============================================================================ */

const EQUIP_PALETTE={
 frame:'#374151',        // Matte charcoal machine frames
 upholstery:'#252A34',   // Dark grey commercial vinyl upholstery
 moving:'#16A34A',       // Emerald green mechanically moving components
 adjustment:'#4ADE80',   // Bright green pins, knobs, & adjustment points
 metal:'#9CA3AF',        // Brushed silver rods, barbells, tracks, cables
 activeMuscle:'#22C55E', // Translucent green active muscle highlight
 arrow:'#4ADE80'         // Luminous green directional motion arrows
}

function defEquip(id,name,category,cfg){
 const folder=(category==='Gym Machines'||category==='Cardio Equipment')?'3d/machines/':'3d/equipment/'
 return {
  id,
  name,
  category,
  modelRef:'mesh3d:'+id,
  glbPath:cfg.glbPath||(folder+id+'.glb'),
  glbAssetStatus:cfg.glbAssetStatus||'missing',
  glbBytes:cfg.glbBytes||0,
  dimensions:cfg.dim||{w:0.6,h:0.6,d:0.6},
  adjustments:cfg.adj||[],
  movingComponents:cfg.moving||[],
  pivots:cfg.pivots||{},
  attachments:cfg.attach||{},
  collisionBounds:cfg.bounds||[{min:[-0.3,0,-0.3],max:[0.3,0.6,0.3]}],
  compatibleExercises:[],
  alternatives:cfg.alt||[],
  status:'ready'
 }
}

const EQUIPMENT_REGISTRY={
 /* ===================== 1. FREE WEIGHTS ===================== */
 dumbbells:defEquip('dumbbells','Dumbbells','Free Weights',{
  dim:{w:0.34,h:0.15,d:0.15},
  adj:['weightSelection'],
  moving:['leftDumbbell','rightDumbbell'],
  attach:{leftHand:[0,0,0],rightHand:[0,0,0]},
  bounds:[{min:[-0.17,-0.08,-0.08],max:[0.17,0.08,0.08]}],
  alt:['kettlebell','barbell','resistance_band']
 }),
 barbell:defEquip('barbell','Olympic Barbell','Free Weights',{
  dim:{w:2.20,h:0.45,d:0.45},
  adj:['plateLoad','collarLock'],
  moving:['barShaft','leftPlates','rightPlates'],
  attach:{leftHand:[-0.34,0,0],rightHand:[0.34,0,0]},
  bounds:[{min:[-1.1,-0.22,-0.22],max:[1.1,0.22,0.22]}],
  alt:['dumbbells','smith_machine','trap_bar']
 }),
 ez_curl_bar:defEquip('ez_curl_bar','EZ Curl Bar','Free Weights',{
  dim:{w:1.25,h:0.30,d:0.30},
  adj:['plateLoad','gripAngle'],
  moving:['camberedShaft','leftPlates','rightPlates'],
  attach:{leftHand:[-0.22,0,0],rightHand:[0.22,0,0]},
  bounds:[{min:[-0.63,-0.15,-0.15],max:[0.63,0.15,0.15]}],
  alt:['dumbbells','barbell','cable_crossover']
 }),
 kettlebell:defEquip('kettlebell','Kettlebell','Free Weights',{
  dim:{w:0.22,h:0.28,d:0.22},
  adj:['weightSelection'],
  moving:['kettlebellBody'],
  attach:{handle:[0,0.11,0]},
  bounds:[{min:[-0.11,-0.14,-0.11],max:[0.11,0.14,0.11]}],
  alt:['dumbbells','weight_plates']
 }),
 weight_plates:defEquip('weight_plates','Weight Plates','Free Weights',{
  dim:{w:0.45,h:0.45,d:0.06},
  adj:['plateWeight'],
  moving:['plateDisc'],
  attach:{gripLeft:[-0.18,0,0],gripRight:[0.18,0,0]},
  bounds:[{min:[-0.23,-0.23,-0.04],max:[0.23,0.23,0.04]}],
  alt:['dumbbells','kettlebell']
 }),
 trap_bar:defEquip('trap_bar','Hex Trap Bar','Free Weights',{
  dim:{w:1.45,h:0.45,d:0.75},
  adj:['highLowHandles','plateLoad'],
  moving:['hexFrame','leftPlates','rightPlates'],
  attach:{leftHand:[0,0,-0.32],rightHand:[0,0,0.32]},
  bounds:[{min:[-0.73,-0.22,-0.38],max:[0.73,0.22,0.38]}],
  alt:['barbell','dumbbells']
 }),
 landmine_barbell:defEquip('landmine_barbell','Landmine Barbell','Free Weights',{
  dim:{w:2.20,h:0.45,d:0.45},
  adj:['plateLoad','anchorSwivel'],
  moving:['pivotSleeve','barShaft','plates'],
  pivots:{floorSwivel:[-0.85,0.08,0]},
  attach:{handle:[0.35,0.95,0]},
  bounds:[{min:[-0.95,0,-0.25],max:[0.85,1.2,0.25]}],
  alt:['barbell','dumbbells']
 }),
 ybell:defEquip('ybell','YBell','Free Weights',{
  dim:{w:0.24,h:0.24,d:0.24},
  adj:['gripPosition'],
  moving:['ybellBody'],
  attach:{handle:[0,0.09,0]},
  bounds:[{min:[-0.12,-0.12,-0.12],max:[0.12,0.12,0.12]}],
  alt:['kettlebell','dumbbells']
 }),

 /* ===================== 2. GYM MACHINES ===================== */
 leg_press:defEquip('leg_press','45° Leg Press Machine','Gym Machines',{
  dim:{w:1.25,h:1.48,d:2.15},
  adj:['backrestAngle','safetyStop','plateLoad'],
  moving:['sledCarriage','footplate','weightPlates'],
  pivots:{railAxis:[0.62,0.78,0]},
  attach:{seat:[-0.36,0.48,0],backrest:[-0.72,0.82,0],footplate:[0.45,0.95,0]},
  bounds:[{min:[-0.95,0,-0.55],max:[0.95,1.48,0.55]}],
  alt:['hack_squat','barbell']
 }),
 leg_extension:defEquip('leg_extension','Leg Extension Machine','Gym Machines',{
  dim:{w:1.05,h:1.58,d:1.35},
  adj:['backPadDepth','shinRollerDepth','rangeLimiter','weightPin'],
  moving:['weightStack','cable','pulley','leverArm','ankleRoller'],
  pivots:{leverPivot:[0.24,0.54,0],pulleyTop:[-0.68,1.45,0]},
  attach:{seat:[-0.08,0.56,0],backrest:[-0.36,0.95,0],roller:[0.45,0.22,0]},
  bounds:[{min:[-0.85,0,-0.48],max:[0.65,1.58,0.48]}],
  alt:['dumbbells','resistance_band']
 }),
 leg_curl_seated:defEquip('leg_curl_seated','Seated Leg Curl Machine','Gym Machines',{
  dim:{w:1.05,h:1.58,d:1.38},
  adj:['backPadDepth','thighLapPad','ankleRoller','weightPin'],
  moving:['weightStack','cable','pulley','leverArm','ankleRoller'],
  pivots:{leverPivot:[0.22,0.54,0],pulleyTop:[-0.68,1.45,0]},
  attach:{seat:[-0.08,0.58,0],backrest:[-0.38,0.96,0],lapPad:[0.10,0.76,0],roller:[0.44,0.24,0]},
  bounds:[{min:[-0.85,0,-0.48],max:[0.68,1.58,0.48]}],
  alt:['leg_curl_lying','stability_ball']
 }),
 leg_curl_lying:defEquip('leg_curl_lying','Lying Leg Curl Machine','Gym Machines',{
  dim:{w:0.95,h:1.45,d:1.68},
  adj:['ankleRoller','startAngle','weightPin'],
  moving:['weightStack','cable','pulley','leverArm','ankleRoller'],
  pivots:{leverPivot:[0.38,0.56,0],pulleyTop:[-0.74,1.38,0]},
  attach:{chestPad:[-0.36,0.58,0],hipPad:[0.05,0.62,0],roller:[0.58,0.48,0]},
  bounds:[{min:[-0.88,0,-0.45],max:[0.78,1.45,0.45]}],
  alt:['leg_curl_seated','stability_ball']
 }),
 chest_press:defEquip('chest_press','Seated Chest Press Machine','Gym Machines',{
  glbPath:'3d/machines/chest-press.glb',
  glbAssetStatus:'bundled',
  dim:{w:1.36,h:1.945,d:1.93},
  adj:['seatHeight','weightPin'],
  moving:['Press_Arms','Weights_Stack','Pin_Stack','Pulley','Arm_Cable_1','Stack_Cable_1','Seat'],
  pivots:{pressArmsPivot:[0,1.80,-0.16],pulley:[0,1.76,-0.73]},
  attach:{seat:[0,0.518,0.125],backrest:[0,0.90,-0.13],leftHandle:[0.345,1.00,0.145],rightHandle:[-0.345,1.00,0.145]},
  bounds:[{min:[-0.68,0,-1.08],max:[0.68,1.945,0.85]}],
  alt:['flat_bench','dumbbells']
 }),
 shoulder_press:defEquip('shoulder_press','Overhead Shoulder Press Machine','Gym Machines',{
  dim:{w:1.15,h:1.78,d:1.38},
  adj:['seatHeight','gripWidth','weightPin'],
  moving:['weightStack','cable','pulley','pressArms','handles'],
  pivots:{leverPivot:[-0.36,1.12,0],pulleyTop:[-0.66,1.68,0]},
  attach:{seat:[0.08,0.52,0],backrest:[-0.12,0.94,0],handles:[0.05,1.45,0]},
  bounds:[{min:[-0.82,0,-0.55],max:[0.55,1.78,0.55]}],
  alt:['dumbbells','barbell']
 }),
 lat_pulldown:defEquip('lat_pulldown','Lat Pulldown Machine','Gym Machines',{
  dim:{w:1.18,h:2.12,d:1.48},
  adj:['thighPadHeight','seatHeight','weightPin'],
  moving:['weightStack','cable','pulleyTop','pulleyGuide','latBar'],
  pivots:{pulleyTop:[0.08,2.04,0],pulleyStack:[-0.58,2.04,0]},
  attach:{seat:[0.14,0.52,0],thighRoller:[-0.08,0.72,0],handles:[0.10,1.65,0]},
  bounds:[{min:[-0.82,0,-0.52],max:[0.58,2.12,0.52]}],
  alt:['pullup_bar','assisted_pullup','resistance_band']
 }),
 seated_row:defEquip('seated_row','Seated Cable Row Machine','Gym Machines',{
  dim:{w:0.96,h:1.75,d:1.95},
  adj:['chestPad','footPlate','weightPin'],
  moving:['weightStack','cable','pulleyLow','pulleyTop','rowHandle'],
  pivots:{pulleyLow:[-0.55,0.68,0],pulleyTop:[-0.68,1.66,0]},
  attach:{seat:[0.32,0.50,0],footplate:[-0.44,0.48,0],handles:[-0.05,0.88,0]},
  bounds:[{min:[-0.88,0,-0.45],max:[0.76,1.75,0.45]}],
  alt:['cable_crossover','dumbbells','resistance_band']
 }),
 smith_machine:defEquip('smith_machine','Smith Machine','Gym Machines',{
  dim:{w:2.10,h:2.15,d:1.35},
  adj:['safetyCatches','barHookLevel','plateLoad'],
  moving:['guidedBar','linearBearings','leftPlates','rightPlates'],
  pivots:{guideRailLeft:[-0.78,0,0],guideRailRight:[0.78,0,0]},
  attach:{bar:[0,1.15,0]},
  bounds:[{min:[-1.05,0,-0.65],max:[1.05,2.15,0.65]}],
  alt:['power_rack','barbell']
 }),
 hack_squat:defEquip('hack_squat','Hack Squat Machine','Gym Machines',{
  dim:{w:1.25,h:1.68,d:2.05},
  adj:['safetyStop','footplateAngle','plateLoad'],
  moving:['backSled','shoulderPads','weightPlates'],
  pivots:{railAxis:[-0.55,0.85,0]},
  attach:{backrest:[-0.25,1.05,0],shoulderPads:[-0.22,1.38,0],footplate:[0.42,0.22,0]},
  bounds:[{min:[-0.95,0,-0.55],max:[0.95,1.68,0.55]}],
  alt:['leg_press','barbell']
 }),
 pec_deck:defEquip('pec_deck','Pec Deck / Fly Machine','Gym Machines',{
  dim:{w:1.45,h:1.88,d:1.22},
  adj:['seatHeight','armStartAngle','weightPin'],
  moving:['weightStack','cable','pulley','leftFlyArm','rightFlyArm'],
  pivots:{leftArmPivot:[-0.36,1.62,0],rightArmPivot:[0.36,1.62,0]},
  attach:{seat:[0,0.56,0],backrest:[0,1.02,-0.12],leftHandle:[-0.45,1.12,0.18],rightHandle:[0.45,1.12,0.18]},
  bounds:[{min:[-0.75,0,-0.58],max:[0.75,1.88,0.58]}],
  alt:['cable_crossover','dumbbells']
 }),
 rear_delt_machine:defEquip('rear_delt_machine','Rear Delt Machine','Gym Machines',{
  dim:{w:1.38,h:1.85,d:1.25},
  adj:['seatHeight','armCamPosition','weightPin'],
  moving:['weightStack','cable','pulley','flyArms','handles'],
  pivots:{armPivot:[-0.14,1.60,0]},
  attach:{seat:[0.14,0.54,0],chestPad:[-0.08,0.98,0],handles:[0.06,1.08,0]},
  bounds:[{min:[-0.72,0,-0.55],max:[0.68,1.85,0.55]}],
  alt:['pec_deck','cable_crossover','dumbbells']
 }),
 cable_crossover:defEquip('cable_crossover','Functional Cable Machine','Gym Machines',{
  dim:{w:1.85,h:2.15,d:1.10},
  adj:['pulleyCarriageHeight','attachmentType','weightPin'],
  moving:['weightStack','cable','pulley','handleAttachment'],
  pivots:{pulleyCarriage:[-0.68,1.52,0]},
  attach:{handle:[0.15,1.12,0]},
  bounds:[{min:[-0.92,0,-0.52],max:[0.92,2.15,0.52]}],
  alt:['resistance_band','dumbbells']
 }),
 assisted_pullup:defEquip('assisted_pullup','Assisted Pull-Up & Dip Machine','Gym Machines',{
  dim:{w:1.18,h:2.18,d:1.32},
  adj:['counterweightPin','dipHandlesFold'],
  moving:['weightStack','cable','kneePadCarriage'],
  pivots:{pulleyTop:[-0.58,2.08,0]},
  attach:{kneePad:[0,0.48,0],pullupHandles:[0,2.06,0],dipHandles:[0,1.25,0]},
  bounds:[{min:[-0.75,0,-0.62],max:[0.75,2.18,0.62]}],
  alt:['pullup_bar','dip_station','resistance_band']
 }),
 hip_abduction:defEquip('hip_abduction','Hip Abduction / Adduction Machine','Gym Machines',{
  dim:{w:1.25,h:1.58,d:1.45},
  adj:['padRotation','rangePin','weightPin'],
  moving:['weightStack','cable','leftThighArm','rightThighArm'],
  pivots:{leftPivot:[-0.18,0.52,0.12],rightPivot:[0.18,0.52,0.12]},
  attach:{seat:[0,0.56,-0.08],backrest:[0,0.98,-0.22]},
  bounds:[{min:[-0.65,0,-0.68],max:[0.65,1.58,0.68]}],
  alt:['resistance_band','cable_crossover']
 }),
 calf_raise_machine:defEquip('calf_raise_machine','Calf Raise Machine','Gym Machines',{
  dim:{w:0.95,h:1.82,d:1.35},
  adj:['shoulderPadHeight','weightPin'],
  moving:['weightStack','leverArm','shoulderPads'],
  pivots:{leverPivot:[-0.58,1.52,0]},
  attach:{footBlock:[0.15,0.14,0],shoulderPads:[0.14,1.48,0]},
  bounds:[{min:[-0.72,0,-0.45],max:[0.58,1.82,0.45]}],
  alt:['dumbbells','smith_machine']
 }),
 hip_thrust_machine:defEquip('hip_thrust_machine','Hip Thrust Machine','Gym Machines',{
  dim:{w:1.15,h:1.05,d:1.65},
  adj:['beltTension','footplateDepth','plateLoad'],
  moving:['hipLeverArm','lapPad','weightPlates'],
  pivots:{leverPivot:[-0.55,0.34,0]},
  attach:{backPad:[-0.36,0.48,0],footplate:[0.48,0.12,0]},
  bounds:[{min:[-0.75,0,-0.55],max:[0.75,1.05,0.55]}],
  alt:['barbell','flat_bench']
 }),
 preacher_curl_machine:defEquip('preacher_curl_machine','Preacher Curl Machine','Gym Machines',{
  dim:{w:0.98,h:1.42,d:1.28},
  adj:['seatHeight','weightPin'],
  moving:['weightStack','cable','pulley','curlArm','handles'],
  pivots:{leverPivot:[-0.18,0.72,0]},
  attach:{seat:[0.26,0.48,0],armPad:[-0.08,0.88,0],handles:[-0.18,0.95,0]},
  bounds:[{min:[-0.72,0,-0.48],max:[0.58,1.42,0.48]}],
  alt:['preacher_bench','ez_curl_bar','dumbbells']
 }),
 ab_crunch_machine:defEquip('ab_crunch_machine','Ab Crunch Machine','Gym Machines',{
  dim:{w:1.02,h:1.62,d:1.35},
  adj:['seatHeight','weightPin'],
  moving:['weightStack','cable','pulley','crunchArm','upperHandles'],
  pivots:{leverPivot:[-0.12,0.68,0]},
  attach:{seat:[0.06,0.52,0],backrest:[-0.18,0.92,0],handles:[0.02,1.26,0]},
  bounds:[{min:[-0.78,0,-0.48],max:[0.58,1.62,0.48]}],
  alt:['cable_crossover','stability_ball']
 }),
 tricep_extension_machine:defEquip('tricep_extension_machine','Triceps Extension Machine','Gym Machines',{
  dim:{w:1.02,h:1.58,d:1.32},
  adj:['seatHeight','weightPin'],
  moving:['weightStack','cable','pulley','extensionArm','handles'],
  pivots:{leverPivot:[-0.06,0.76,0]},
  attach:{seat:[-0.08,0.52,0],backrest:[-0.30,0.94,0],handles:[0.24,0.82,0]},
  bounds:[{min:[-0.78,0,-0.48],max:[0.56,1.58,0.48]}],
  alt:['cable_crossover','ez_curl_bar']
 }),
 belt_squat_machine:defEquip('belt_squat_machine','Belt Squat Machine','Gym Machines',{
  dim:{w:1.25,h:1.18,d:1.65},
  adj:['beltChainLink','plateLoad'],
  moving:['leverArm','cableBelt','weightPlates'],
  pivots:{leverPivot:[-0.64,0.28,0]},
  attach:{platform:[0.12,0.12,0],hipHook:[0.12,0.88,0]},
  bounds:[{min:[-0.82,0,-0.58],max:[0.72,1.18,0.58]}],
  alt:['barbell','leg_press']
 }),
 torso_rotation_machine:defEquip('torso_rotation_machine','Torso Rotation Machine','Gym Machines',{
  dim:{w:1.05,h:1.52,d:1.25},
  adj:['startRotation','weightPin'],
  moving:['weightStack','swivelSeat','cable'],
  pivots:{seatAxis:[0.12,0.52,0]},
  attach:{seat:[0.12,0.52,0],handles:[0.12,1.02,0]},
  bounds:[{min:[-0.72,0,-0.52],max:[0.58,1.52,0.52]}],
  alt:['cable_crossover','resistance_band']
 }),
 pilates_reformer:defEquip('pilates_reformer','Pilates Reformer','Gym Machines',{
  dim:{w:0.75,h:0.48,d:2.25},
  adj:['springTension','footbarAngle'],
  moving:['slidingCarriage','springs','straps'],
  attach:{carriage:[0,0.42,0],footbar:[0.85,0.52,0]},
  bounds:[{min:[-1.1,0,-0.38],max:[1.1,0.58,0.38]}],
  alt:['exercise_mat','resistance_band']
 }),

 /* ===================== 3. BENCHES AND SUPPORTS ===================== */
 flat_bench:defEquip('flat_bench','Flat Weight Bench','Benches and Supports',{
  dim:{w:0.48,h:0.46,d:1.28},
  adj:[],
  moving:[],
  attach:{padTop:[0,0.46,0]},
  bounds:[{min:[-0.64,0,-0.24],max:[0.64,0.46,0.24]}],
  alt:['incline_bench','stability_ball','exercise_mat']
 }),
 incline_bench:defEquip('incline_bench','Adjustable Incline Bench','Benches and Supports',{
  dim:{w:0.52,h:0.96,d:1.34},
  adj:['backrestIncline','seatTilt'],
  moving:['backrestLadder'],
  pivots:{hinge:[-0.08,0.44,0]},
  attach:{seat:[0.18,0.46,0],backrest:[-0.32,0.78,0]},
  bounds:[{min:[-0.68,0,-0.26],max:[0.68,0.96,0.26]}],
  alt:['flat_bench','stability_ball']
 }),
 decline_bench:defEquip('decline_bench','Decline Bench','Benches and Supports',{
  dim:{w:0.52,h:0.68,d:1.42},
  adj:['declineAngle','legRollerLock'],
  moving:['declineSupport'],
  pivots:{hinge:[0.22,0.46,0]},
  attach:{pad:[-0.12,0.38,0],legRoller:[0.52,0.62,0]},
  bounds:[{min:[-0.72,0,-0.26],max:[0.72,0.68,0.26]}],
  alt:['flat_bench']
 }),
 preacher_bench:defEquip('preacher_bench','Preacher Curl Bench','Benches and Supports',{
  dim:{w:0.78,h:0.98,d:1.05},
  adj:['seatHeight','barCatchHeight'],
  moving:[],
  attach:{seat:[0.28,0.48,0],armPad:[-0.12,0.86,0],barRest:[-0.34,0.66,0]},
  bounds:[{min:[-0.52,0,-0.38],max:[0.52,0.98,0.38]}],
  alt:['preacher_curl_machine','incline_bench']
 }),
 squat_rack:defEquip('squat_rack','Squat Rack','Benches and Supports',{
  dim:{w:1.28,h:2.12,d:1.15},
  adj:['jCupHeight','spotterArms'],
  moving:[],
  attach:{jCups:[0,1.42,-0.35]},
  bounds:[{min:[-0.65,0,-0.58],max:[0.65,2.12,0.58]}],
  alt:['power_rack','smith_machine']
 }),
 power_rack:defEquip('power_rack','Power Rack','Benches and Supports',{
  dim:{w:1.34,h:2.18,d:1.42},
  adj:['jCupHeight','safetyPins','bandPegs'],
  moving:[],
  attach:{jCups:[0,1.42,-0.42],pullupBar:[0,2.14,0.42]},
  bounds:[{min:[-0.68,0,-0.72],max:[0.68,2.18,0.72]}],
  alt:['squat_rack','smith_machine']
 }),
 pullup_bar:defEquip('pullup_bar','Pull-Up Bar','Benches and Supports',{
  dim:{w:1.28,h:2.22,d:0.65},
  adj:['gripSpacing'],
  moving:[],
  attach:{leftHand:[-0.34,2.14,0],rightHand:[0.34,2.14,0]},
  bounds:[{min:[-0.64,0,-0.32],max:[0.64,2.22,0.32]}],
  alt:['assisted_pullup','lat_pulldown']
 }),
 dip_station:defEquip('dip_station','Parallel Dip Station','Benches and Supports',{
  dim:{w:0.82,h:1.32,d:1.05},
  adj:['gripWidth'],
  moving:[],
  attach:{leftHandle:[0,1.26,-0.28],rightHandle:[0,1.26,0.28]},
  bounds:[{min:[-0.45,0,-0.52],max:[0.45,1.32,0.52]}],
  alt:['assisted_pullup','flat_bench']
 }),
 roman_chair:defEquip('roman_chair','Roman Chair / Hyperextension Bench','Benches and Supports',{
  dim:{w:0.78,h:0.96,d:1.25},
  adj:['hipPadHeight','ankleRollerLock'],
  moving:[],
  attach:{hipPad:[0.06,0.78,0],ankleRoller:[-0.36,0.26,0]},
  bounds:[{min:[-0.62,0,-0.38],max:[0.62,0.96,0.38]}],
  alt:['stability_ball','exercise_mat']
 }),

 /* ===================== 4. FUNCTIONAL EQUIPMENT ===================== */
 resistance_band:defEquip('resistance_band','Resistance Band','Functional Equipment',{
  dim:{w:1.20,h:0.05,d:0.03},
  adj:['tensionLevel','anchorPoint'],
  moving:['elasticBand'],
  attach:{anchor:[-0.55,0.65,0],handle:[0.18,0.95,0]},
  bounds:[{min:[-0.65,0,-0.20],max:[0.65,1.2,0.20]}],
  alt:['cable_crossover','dumbbells']
 }),
 suspension_trainer:defEquip('suspension_trainer','TRX Suspension Trainer','Functional Equipment',{
  dim:{w:0.65,h:2.15,d:0.45},
  adj:['strapLength'],
  moving:['leftStrap','rightStrap','handles'],
  pivots:{topAnchor:[-0.68,2.14,0]},
  attach:{handles:[-0.18,1.18,0]},
  bounds:[{min:[-0.75,0,-0.32],max:[0.35,2.15,0.32]}],
  alt:['pullup_bar','resistance_band']
 }),
 medicine_ball:defEquip('medicine_ball','Medicine / Slam Ball','Functional Equipment',{
  dim:{w:0.28,h:0.28,d:0.28},
  adj:['ballWeight'],
  moving:['ballSphere'],
  attach:{center:[0,0,0]},
  bounds:[{min:[-0.14,-0.14,-0.14],max:[0.14,0.14,0.14]}],
  alt:['kettlebell','dumbbells']
 }),
 stability_ball:defEquip('stability_ball','Stability / Swiss Ball','Functional Equipment',{
  dim:{w:0.65,h:0.65,d:0.65},
  adj:['inflationPressure','diameter'],
  moving:['compressedBall'],
  attach:{top:[0,0.62,0],side:[0.32,0.32,0]},
  bounds:[{min:[-0.33,0,-0.33],max:[0.33,0.65,0.33]}],
  alt:['flat_bench','bosu_ball']
 }),
 bosu_ball:defEquip('bosu_ball','BOSU Balance Trainer','Functional Equipment',{
  dim:{w:0.64,h:0.25,d:0.64},
  adj:['domeOrientation'],
  moving:['compressedDome'],
  attach:{top:[0,0.25,0]},
  bounds:[{min:[-0.32,0,-0.32],max:[0.32,0.25,0.32]}],
  alt:['balance_board','stability_ball']
 }),
 battle_ropes:defEquip('battle_ropes','Battle Ropes','Functional Equipment',{
  dim:{w:0.65,h:0.12,d:3.20},
  adj:['ropeDiameter'],
  moving:['leftWaveRope','rightWaveRope'],
  pivots:{anchor:[0.95,0.06,0]},
  attach:{handles:[-0.32,0.78,0]},
  bounds:[{min:[-0.45,0,-0.35],max:[1.05,0.95,0.35]}],
  alt:['ski_erg','rowing_machine']
 }),
 plyo_box:defEquip('plyo_box','Plyometric Box','Functional Equipment',{
  dim:{w:0.60,h:0.50,d:0.50},
  adj:['boxHeightOrientation'],
  moving:[],
  attach:{top:[0,0.50,0]},
  bounds:[{min:[-0.30,0,-0.25],max:[0.30,0.50,0.25]}],
  alt:['flat_bench','chair']
 }),
 exercise_mat:defEquip('exercise_mat','Exercise Mat','Functional Equipment',{
  dim:{w:1.85,h:0.02,d:0.68},
  adj:[],
  moving:[],
  attach:{surface:[0,0.02,0]},
  bounds:[{min:[-0.92,0,-0.34],max:[0.92,0.02,0.34]}],
  alt:['towel']
 }),
 foam_roller:defEquip('foam_roller','Foam Roller','Functional Equipment',{
  dim:{w:0.16,h:0.16,d:0.48},
  adj:['density'],
  moving:['rollingCylinder'],
  attach:{contact:[0,0.16,0]},
  bounds:[{min:[-0.08,0,-0.24],max:[0.08,0.16,0.24]}],
  alt:['small_exercise_ball']
 }),
 weighted_sled:defEquip('weighted_sled','Weighted Push Sled','Functional Equipment',{
  dim:{w:0.78,h:0.98,d:1.12},
  adj:['plateLoad'],
  moving:['sledFrame','pushPoles','weightPlates'],
  attach:{pushHandles:[0.18,0.78,0]},
  bounds:[{min:[-0.45,0,-0.38],max:[0.65,0.98,0.38]}],
  alt:['treadmill']
 }),
 ab_wheel:defEquip('ab_wheel','Ab Wheel Roller','Functional Equipment',{
  dim:{w:0.32,h:0.18,d:0.18},
  adj:[],
  moving:['wheelDisc','axleHandles'],
  attach:{handles:[0,0.09,0]},
  bounds:[{min:[-0.16,0,-0.09],max:[0.16,0.18,0.09]}],
  alt:['stability_ball','barbell']
 }),
 heavy_bag:defEquip('heavy_bag','Heavy Punching Bag','Functional Equipment',{
  dim:{w:0.42,h:1.45,d:0.42},
  adj:['chainHeight'],
  moving:['hangingBag','topChain'],
  pivots:{ceilingMount:[0.64,2.15,0]},
  attach:{strikeZone:[0.44,1.25,0]},
  bounds:[{min:[0.42,0.55,-0.22],max:[0.86,2.15,0.22]}],
  alt:['battle_ropes']
 }),
 agility_ladder:defEquip('agility_ladder','Agility Ladder','Functional Equipment',{
  dim:{w:0.50,h:0.01,d:2.20},
  adj:['rungSpacing'],
  moving:[],
  attach:{floor:[0,0.01,0]},
  bounds:[{min:[-0.95,0,-0.26],max:[0.95,0.02,0.26]}],
  alt:['jump_rope']
 }),
 jump_rope:defEquip('jump_rope','Speed Jump Rope','Functional Equipment',{
  dim:{w:1.10,h:1.85,d:0.85},
  adj:['ropeLength'],
  moving:['ropeArc','handles'],
  attach:{leftHand:[-0.36,0.95,0],rightHand:[0.36,0.95,0]},
  bounds:[{min:[-0.55,0,-0.45],max:[0.55,1.85,0.45]}],
  alt:['agility_ladder']
 }),
 wrist_roller:defEquip('wrist_roller','Wrist Roller','Functional Equipment',{
  dim:{w:0.42,h:0.95,d:0.18},
  adj:['plateLoad'],
  moving:['rollerGrip','cord','hangingPlate'],
  attach:{handles:[0,1.08,0]},
  bounds:[{min:[-0.22,0.18,-0.10],max:[0.22,1.12,0.10]}],
  alt:['dumbbells','barbell']
 }),

 /* ===================== 5. CARDIO EQUIPMENT ===================== */
 treadmill:defEquip('treadmill','Commercial Treadmill','Cardio Equipment',{
  dim:{w:0.92,h:1.52,d:1.98},
  adj:['speed','inclinePercent'],
  moving:['runningBelt','beltRollers'],
  attach:{deck:[0,0.18,0],handrails:[0.42,1.05,0]},
  bounds:[{min:[-0.98,0,-0.46],max:[0.98,1.52,0.46]}],
  alt:['elliptical_trainer','stair_climber']
 }),
 stationary_bike:defEquip('stationary_bike','Stationary Upright Bike','Cardio Equipment',{
  dim:{w:0.62,h:1.32,d:1.25},
  adj:['seatHeight','handlebarReach','resistanceKnob'],
  moving:['flywheel','crankArms','pedals'],
  pivots:{crankCenter:[0.05,0.34,0]},
  attach:{seat:[-0.28,0.88,0],handles:[0.34,1.12,0],pedals:[0.05,0.34,0]},
  bounds:[{min:[-0.64,0,-0.32],max:[0.64,1.32,0.32]}],
  alt:['air_bike','recumbent_bike']
 }),
 air_bike:defEquip('air_bike','Air Assault Bike','Cardio Equipment',{
  dim:{w:0.68,h:1.38,d:1.34},
  adj:['seatHeight','seatForeAft'],
  moving:['fanWheel','leftArmLever','rightArmLever','crankArms','pedals'],
  pivots:{crankCenter:[0.06,0.34,0],fanAxis:[0.44,0.52,0]},
  attach:{seat:[-0.32,0.86,0],handles:[0.26,1.14,0],pedals:[0.06,0.34,0]},
  bounds:[{min:[-0.68,0,-0.35],max:[0.68,1.38,0.35]}],
  alt:['stationary_bike','elliptical_trainer']
 }),
 rowing_machine:defEquip('rowing_machine','Indoor Rowing Machine','Cardio Equipment',{
  dim:{w:0.64,h:1.05,d:2.25},
  adj:['damperSetting','footStraps'],
  moving:['slidingSeat','chain','flywheel','rowHandle'],
  pivots:{flywheelAxis:[-0.78,0.48,0]},
  attach:{seat:[0.22,0.36,0],footplate:[-0.44,0.32,0],handle:[-0.18,0.72,0]},
  bounds:[{min:[-1.05,0,-0.32],max:[1.05,1.05,0.32]}],
  alt:['ski_erg','air_bike']
 }),
 elliptical_trainer:defEquip('elliptical_trainer','Elliptical Cross Trainer','Cardio Equipment',{
  dim:{w:0.75,h:1.68,d:1.85},
  adj:['resistanceLevel','strideRamp'],
  moving:['flywheel','leftStridePedal','rightStridePedal','leftHandle','rightHandle'],
  pivots:{flywheelAxis:[0.58,0.42,0],handlePivot:[0.48,1.42,0]},
  attach:{pedals:[0,0.38,0],handles:[0.38,1.25,0]},
  bounds:[{min:[-0.92,0,-0.38],max:[0.92,1.68,0.38]}],
  alt:['treadmill','stair_climber']
 }),
 stair_climber:defEquip('stair_climber','Stair Climber Machine','Cardio Equipment',{
  dim:{w:0.86,h:1.92,d:1.45},
  adj:['stepSpeed'],
  moving:['revolvingSteps'],
  attach:{steps:[0,0.58,0],handrails:[0.32,1.38,0]},
  bounds:[{min:[-0.72,0,-0.44],max:[0.72,1.92,0.44]}],
  alt:['treadmill','plyo_box']
 }),
 ski_erg:defEquip('ski_erg','SkiErg Machine','Cardio Equipment',{
  dim:{w:0.62,h:2.12,d:1.18},
  adj:['damperSetting'],
  moving:['flywheel','pullCords','handles'],
  pivots:{topPulley:[-0.58,2.05,0],flywheelAxis:[-0.58,0.52,0]},
  attach:{handles:[-0.12,1.35,0]},
  bounds:[{min:[-0.72,0,-0.32],max:[0.45,2.12,0.32]}],
  alt:['rowing_machine','battle_ropes']
 }),
 recumbent_bike:defEquip('recumbent_bike','Recumbent Bike','Cardio Equipment',{
  dim:{w:0.68,h:1.18,d:1.68},
  adj:['seatSlide','resistanceLevel'],
  moving:['flywheel','crankArms','pedals'],
  pivots:{crankCenter:[0.46,0.42,0]},
  attach:{seat:[-0.36,0.44,0],backrest:[-0.58,0.78,0],pedals:[0.46,0.42,0]},
  bounds:[{min:[-0.84,0,-0.35],max:[0.84,1.18,0.35]}],
  alt:['stationary_bike','air_bike']
 }),

 /* ===================== 6. REHABILITATION & HOME EQUIPMENT ===================== */
 chair:defEquip('chair','Studio Training Chair','Rehabilitation and Home Equipment',{
  dim:{w:0.52,h:0.92,d:0.54},
  adj:[],
  moving:[],
  attach:{seat:[0,0.46,0],backrest:[-0.22,0.78,0]},
  bounds:[{min:[-0.28,0,-0.26],max:[0.28,0.92,0.26]}],
  alt:['flat_bench','plyo_box']
 }),
 wall:defEquip('wall','Architectural Studio Wall','Rehabilitation and Home Equipment',{
  dim:{w:0.12,h:2.40,d:1.80},
  adj:[],
  moving:[],
  attach:{surface:[0.88,1.0,0]},
  bounds:[{min:[0.84,0,-0.90],max:[0.96,2.40,0.90]}],
  alt:[]
 }),
 towel:defEquip('towel','Stretch / Grip Towel','Rehabilitation and Home Equipment',{
  dim:{w:0.85,h:0.03,d:0.22},
  adj:[],
  moving:['towelCloth'],
  attach:{leftEnd:[-0.35,0,0],rightEnd:[0.35,0,0]},
  bounds:[{min:[-0.42,0,-0.12],max:[0.42,0.05,0.12]}],
  alt:['exercise_strap','resistance_band']
 }),
 yoga_block:defEquip('yoga_block','Yoga Support Block','Rehabilitation and Home Equipment',{
  dim:{w:0.23,h:0.15,d:0.10},
  adj:['blockOrientation'],
  moving:[],
  attach:{top:[0,0.15,0]},
  bounds:[{min:[-0.12,0,-0.06],max:[0.12,0.15,0.06]}],
  alt:['plyo_box']
 }),
 balance_board:defEquip('balance_board','Wobble Balance Board','Rehabilitation and Home Equipment',{
  dim:{w:0.44,h:0.10,d:0.44},
  adj:[],
  moving:['tiltDeck'],
  pivots:{fulcrum:[0,0.04,0]},
  attach:{top:[0,0.10,0]},
  bounds:[{min:[-0.22,0,-0.22],max:[0.22,0.10,0.22]}],
  alt:['bosu_ball']
 }),
 exercise_strap:defEquip('exercise_strap','Mobility Exercise Strap','Rehabilitation and Home Equipment',{
  dim:{w:1.30,h:0.04,d:0.02},
  adj:['loopSelection'],
  moving:['tensionStrap'],
  attach:{leftEnd:[-0.45,0,0],rightEnd:[0.45,0,0]},
  bounds:[{min:[-0.65,0,-0.04],max:[0.65,0.04,0.04]}],
  alt:['resistance_band','towel']
 }),
 small_exercise_ball:defEquip('small_exercise_ball','Small Exercise / Rehab Ball','Rehabilitation and Home Equipment',{
  dim:{w:0.32,h:0.32,d:0.32},
  adj:['inflationPressure'],
  moving:['compressedBall'],
  attach:{center:[0,0.16,0]},
  bounds:[{min:[-0.16,0,-0.16],max:[0.16,0.32,0.16]}],
  alt:['stability_ball','medicine_ball']
 })
}

/* Automatic equipment ID resolver for EVERY exercise in the 596-exercise database.
   Supports multi-equipment exercises (e.g. ['barbell','incline_bench','resistance_band']).
   Bodyweight exercises return [] so ZERO unnecessary equipment is rendered. */
function resolveExerciseEquipment(exerciseName,equipText,rig){
 const raw=((equipText||'')+'').trim()
 const low=raw.toLowerCase()
 const nameLow=((exerciseName||'')+'').toLowerCase()
 const ids=[]
 const add=id=>{if(id&&!ids.includes(id))ids.push(id)}

 // Pure bodyweight / recovery / partner exercises with no equipment
 if((low==='bodyweight'||low==='recovery'||low==='partner'||low==='full body hiit')&&!/(wall|chair|bench|box|bar|ball|band|mat|towel|roller|strap|block)/.test(nameLow)){
  return []
 }

 // 1. Specific commercial gym machines
 if(/leg press/.test(low)||rig==='leg_press')add('leg_press')
 if(/leg extension/.test(low)||rig==='leg_extension')add('leg_extension')
 if(/lying leg curl/.test(low)||rig==='leg_curl_lying')add('leg_curl_lying')
 else if(/leg curl/.test(low)||rig==='leg_curl_seated')add('leg_curl_seated')
 if(/chest press machine/.test(low)||rig==='chest_press_machine')add('chest_press')
 if(/shoulder press machine|lateral raise machine/.test(low)||rig==='shoulder_press_machine')add('shoulder_press')
 if(/lat pulldown/.test(low)||rig==='lat_pulldown')add('lat_pulldown')
 if(/cable row|seated row|t-bar row/.test(low)||rig==='seated_cable_row')add('seated_row')
 if(/smith machine/.test(low)||rig==='smith_bench')add('smith_machine')
 if(/hack squat/.test(low)||/hack squat/.test(nameLow))add('hack_squat')
 if(/pec fly|pec deck/.test(low)||rig==='pec_fly_machine')add('pec_deck')
 if(/rear delt/.test(low)||rig==='rear_delt_machine')add('rear_delt_machine')
 if(/cable machine|cable\s*\//.test(low)||/^cable_/.test(rig||''))add('cable_crossover')
 if(/assisted.*(pull|chin|dip)/.test(low)||rig==='assisted_pullup_machine')add('assisted_pullup')
 if(/hip abduction|hip adduction/.test(low)||rig==='hip_abduction')add('hip_abduction')
 if(/calf.*machine/.test(low)||(rig==='calf_raise'&&/machine/.test(low)))add('calf_raise_machine')
 if(/hip thrust machine/.test(low))add('hip_thrust_machine')
 if(/bicep curl machine|preacher curl machine/.test(low))add('preacher_curl_machine')
 if(/ab crunch machine/.test(low)||rig==='ab_crunch_machine')add('ab_crunch_machine')
 if(/tricep.*machine|seated dip machine/.test(low)||rig==='tricep_ext_machine')add('tricep_extension_machine')
 if(/belt squat/.test(low)||rig==='belt_squat')add('belt_squat_machine')
 if(/torso rotation/.test(low))add('torso_rotation_machine')
 if(/pilates reformer/.test(low))add('pilates_reformer')

 // 2. Cardio equipment
 if(/treadmill|s-drive/.test(low)||rig==='treadmill')add('treadmill')
 if(/air bike/.test(low)||rig==='air_bike')add('air_bike')
 else if(/recumbent bike/.test(low)||rig==='recumbent_bike')add('recumbent_bike')
 else if(/stationary bike|bike \/ cycle/.test(low))add('stationary_bike')
 if(/rowing machine/.test(low)||rig==='rowing_erg')add('rowing_machine')
 if(/elliptical|cross trainer/.test(low)||rig==='elliptical')add('elliptical_trainer')
 if(/stair/.test(low)||rig==='stair_climber')add('stair_climber')
 if(/ski erg/.test(low)||rig==='ski_erg')add('ski_erg')

 // 3. Benches & supports
 if(/preacher bench/.test(low)||rig==='preacher_curl')add('preacher_bench')
 if(/incline bench/.test(low))add('incline_bench')
 else if(/decline bench/.test(low))add('decline_bench')
 else if(/flat bench|\bbench\b/.test(low)&&!/hyperextension|preacher|sissy/.test(low))add('flat_bench')
 if(/hyperextension|roman chair/.test(low)||rig==='back_extension')add('roman_chair')
 if(/power rack/.test(low))add('power_rack')
 else if(/\brack\b/.test(low))add('squat_rack')
 if(/pull-up bar/.test(low)||rig==='pullup')add('pullup_bar')
 if(/parallel bars/.test(low)||(rig==='dip'&&!ids.includes('flat_bench')))add('dip_station')

 // 4. Free weights
 if(/ez bar/.test(low))add('ez_curl_bar')
 if(/trap bar/.test(low))add('trap_bar')
 if(/landmine/.test(low))add('landmine_barbell')
 else if(/barbell|\bbar\b/.test(low)&&!/parallel|pull-up|ez bar|trap bar|v-bar/.test(low))add('barbell')
 if(/dumbbell/.test(low))add('dumbbells')
 if(/kettlebell/.test(low)||rig==='kb_swing')add('kettlebell')
 if(/ybell/.test(low))add('ybell')
 if(/weight plate|\/ plate|\bplate\b|\/ weight/.test(low)&&!/plate-loaded/.test(low))add('weight_plates')
 if(/plate-loaded machine/.test(low))add('chest_press')

 // 5. Functional equipment
 if(/resistance band|bands|\bband\b/.test(low))add('resistance_band')
 if(/trx|suspension/.test(low)||rig==='trx')add('suspension_trainer')
 if(/swiss ball|stability ball/.test(low)||rig==='swiss_ball'||rig==='swiss_ball_pullin')add('stability_ball')
 if(/medicine ball|slam ball/.test(low)||rig==='ball_slam'||rig==='wall_ball')add('medicine_ball')
 if(/bosu/.test(low)||/bosu/.test(nameLow))add('bosu_ball')
 if(/battle rope/.test(low)||rig==='battle_ropes')add('battle_ropes')
 if(/plyo box|box|blocks|step|platform/.test(low))add('plyo_box')
 if(/\bmat\b/.test(low))add('exercise_mat')
 if(/foam roller/.test(low)||rig==='foam_roller')add('foam_roller')
 if(/sled/.test(low)||rig==='sled_push')add('weighted_sled')
 if(/ab wheel/.test(low)||rig==='ab_roller')add('ab_wheel')
 if(/heavy bag|boxing|bag/.test(low)||rig==='heavy_bag')add('heavy_bag')
 if(/agility ladder/.test(low))add('agility_ladder')
 if(/jump rope/.test(low))add('jump_rope')
 if(/wrist roller/.test(low))add('wrist_roller')

 // 6. Rehabilitation & home equipment
 if(/chair/.test(low)||/chair/.test(nameLow))add('chair')
 if(/\bwall\b/.test(low)||/\bwall\b/.test(nameLow))add('wall')
 if(/towel/.test(low)||/towel/.test(nameLow))add('towel')
 if(/yoga block/.test(low)||/yoga block/.test(nameLow))add('yoga_block')
 if(/balance board/.test(low)||/balance board/.test(nameLow))add('balance_board')
 if(/dowel|strap/.test(low)&&!ids.includes('suspension_trainer'))add('exercise_strap')
 if(/small.*ball|mini.*ball/.test(low)||/ball squeeze/.test(nameLow))add('small_exercise_ball')

 // Fallback for rig-defined bench/equipment when equipText wasn't passed
 if(!ids.length&&!low){
  if(rig==='bench'||rig==='skull_crusher'||rig==='neck_ext'||rig==='wrist_curl')add('flat_bench')
  if(rig==='bench'||rig==='deadlift'||rig==='olympic_lift')add('barbell')
  if(rig==='skull_crusher'||rig==='preacher_curl')add('ez_curl_bar')
  if(rig==='press'||rig==='curl'||rig==='lateral_raise'||rig==='row'||rig==='shrug'||rig==='tricep_kickback'||rig==='generic')add('dumbbells')
  if(rig==='calf_raise')add('plyo_box')
 }
 return ids
}

/* Hydrate every exercise entry in CATALOG with equipmentIds and populate registry compatibleExercises */
function indexEquipmentRegistry(catalogArr){
 Object.values(EQUIPMENT_REGISTRY).forEach(eq=>{eq.compatibleExercises=[]})
 const missing=new Set()
 ;(catalogArr||[]).forEach(item=>{
  const ids=resolveExerciseEquipment(item.name,item.equipment||item.equip,item.rig)
  item.equipmentIds=ids
  ids.forEach(id=>{
   const eq=EQUIPMENT_REGISTRY[id]
   if(eq){
    if(eq.compatibleExercises.length<40)eq.compatibleExercises.push(item.name)
   }else{
    missing.add(id)
    EQUIPMENT_REGISTRY[id]={
     id,name:id,category:'Unregistered',modelRef:null,
     dimensions:{w:0,h:0,d:0},adjustments:[],movingComponents:[],
     pivots:{},attachments:{},collisionBounds:[],
     compatibleExercises:[item.name],alternatives:[],status:'missing'
    }
   }
  })
 })
 return {totalEquip:Object.keys(EQUIPMENT_REGISTRY).length,missing:Array.from(missing)}
}

/* ============================================================================
   INSPECTED 34-MODEL VINISH.DEV 3D EQUIPMENT LIBRARY (CC BY 4.0)
   Generated from direct binary GLB inspection of asset-library/3d/equipment/.
   Only chest-press.glb is bundled into APK assets for v0.7.1 pilot; the other
   33 models remain staged in asset-library/3d/ to keep APK lean.
   ============================================================================ */
const INSPECTED_3D_EQUIPMENT_LIBRARY=[
 {id:'premium/chest-press',equipId:'chest_press',tier:'premium',bundled:true,apkPath:'3d/machines/chest-press.glb',src:'asset-library/3d/equipment/vinish/premium/chest-press.glb',bytes:1362728,tris:27130,nodes:29,dim:{w:1.36,h:1.945,d:1.93},lods:['LOD1','LOD2'],collision:true,clips:['Presses','Quick Presses','Half Press Hold','Seat Up and Down','Weight Pin Moves'],movable:['Press_Arms','Weights_Stack','Pin_Stack','Pulley','Arm_Cable_1','Stack_Cable_1','Seat']},
 {id:'premium/cable-machine',equipId:'cable_crossover',tier:'premium',bundled:false,src:'asset-library/3d/equipment/vinish/premium/cable-machine.glb',bytes:2675256,tris:51558,nodes:67,dim:{w:2.9,h:2.285,d:1.47},lods:['LOD1','LOD2'],collision:true,clips:['Both Handles Pull','Left Side Pulls','Right Side Pulls','One After the Other','Pulleys Slide Down','Weight Pins Pull Out'],movable:['Carriage_Left','Carriage_Right','Carriage_Pulley_Left','Carriage_Pulley_Right']},
 {id:'premium/cross-trainer',equipId:'elliptical_trainer',tier:'premium',bundled:false,src:'asset-library/3d/equipment/vinish/premium/cross-trainer.glb',bytes:1667332,tris:34021,nodes:37,dim:{w:1.16,h:1.599,d:2.1},lods:['LOD1','LOD2'],collision:true,clips:['Strides','Fast Strides','Strides Backwards','Slow Rocking','Screen Blinks'],movable:['Crank','Foot_Arm_Left','Foot_Arm_Right','Link_Left','Link_Right']},
 {id:'premium/exercise-bike',equipId:'stationary_bike',tier:'premium',bundled:false,src:'asset-library/3d/equipment/vinish/premium/exercise-bike.glb',bytes:1584776,tris:34540,nodes:196,dim:{w:1.0,h:1.257,d:1.7},lods:['LOD1','LOD2'],collision:true,clips:['Pedals','Sprint','Saddle Up and Down','Handlebar Up and Down','Resistance Knob','Heart Lamp Beats'],movable:['Crank','Drive_Belt_1']},
 {id:'premium/lat-pulldown',equipId:'lat_pulldown',tier:'premium',bundled:false,src:'asset-library/3d/equipment/vinish/premium/lat-pulldown.glb',bytes:1472820,tris:29721,nodes:34,dim:{w:1.4,h:2.243,d:1.75},lods:['LOD1','LOD2'],collision:true,clips:['Pulls Down','Quick Pulls','Bar Swings','Pin Moves to a Heavier Plate','Seat Up and Down','Thigh Pads Up and Down'],movable:['Pull_Bar','Bar_Cable_1','Pin_Stack','Pulley_Front','Pulley_Back','Seat']},
 {id:'premium/leg-press',equipId:'leg_press',tier:'premium',bundled:false,src:'asset-library/3d/equipment/vinish/premium/leg-press.glb',bytes:2604000,tris:52298,nodes:27,dim:{w:1.44,h:1.584,d:2.7},lods:['LOD1','LOD2'],collision:true,clips:['Presses','Quick Presses','Safety Hooks Turn','Back Rest Reclines','Sled Slides to the Top'],movable:['Sled','Back_Rest','Safety_Hook_Left','Safety_Hook_Right']},
 {id:'premium/punching-bag-stand',equipId:'heavy_bag',tier:'premium',bundled:false,src:'asset-library/3d/equipment/vinish/premium/punching-bag-stand.glb',bytes:2621872,tris:47546,nodes:18,dim:{w:1.88,h:2.243,d:1.8},lods:['LOD1','LOD2'],collision:true,clips:['Bag Swings','Hard Hit','Bag Spins','Quick Jabs','Speed Ball Rattles','Speed Ball Circles'],movable:['Bag','Bag_Body','Speed_Ball']},
 {id:'premium/rowing-machine',equipId:'rowing_machine',tier:'premium',bundled:false,src:'asset-library/3d/equipment/vinish/premium/rowing-machine.glb',bytes:1597632,tris:33058,nodes:38,dim:{w:1.0,h:1.103,d:2.65},lods:['LOD1','LOD2'],collision:true,clips:['Rows','Rows Fast','Fan Spins','Seat Slides','Screen Arm Swings','Air Lever','Stands Up','Lies Down'],movable:['Handle','Fan','Chain_1','Rower','Air_Lever','Screen_Arm']},
 {id:'premium/stair-climber',equipId:'stair_climber',tier:'premium',bundled:false,src:'asset-library/3d/equipment/vinish/premium/stair-climber.glb',bytes:1182444,tris:34502,nodes:43,dim:{w:1.1,h:2.156,d:2.0},lods:['LOD1','LOD2'],collision:true,clips:['Climbs','Climbs Fast','One Step','Runs Backwards','Stop Button','Bottle Lifts Out'],movable:['Step_1','Step_2','Step_3','Step_4','Screen','Bottle']},
 {id:'premium/treadmill',equipId:'treadmill',tier:'premium',bundled:false,src:'asset-library/3d/equipment/vinish/premium/treadmill.glb',bytes:2118532,tris:62805,nodes:176,dim:{w:1.24,h:1.401,d:2.25},lods:['LOD1','LOD2'],collision:true,clips:['Walks','Runs Fast','Starts and Stops','Deck Tilts Up','Folds Up','Folds Down','Screen Blinks','Safety Key Pulled'],movable:['Belt_1']},
 {id:'standard/adjustable-bench',equipId:'incline_bench',tier:'standard',bundled:false,src:'asset-library/3d/equipment/vinish/standard/adjustable-bench.glb',bytes:935812,tris:15747,nodes:4,dim:{w:0.62,h:1.127,d:1.306},lods:[],collision:false,clips:[],movable:[]},
 {id:'standard/bench-press',equipId:'flat_bench',tier:'standard',bundled:false,src:'asset-library/3d/equipment/vinish/standard/bench-press.glb',bytes:1492700,tris:23597,nodes:2,dim:{w:2.2,h:1.223,d:1.75},lods:[],collision:false,clips:[],movable:[]},
 {id:'standard/cable-crossover',equipId:'cable_crossover',tier:'standard',altOf:'premium/cable-machine',bundled:false,src:'asset-library/3d/equipment/vinish/standard/cable-crossover.glb',bytes:1389304,tris:31080,nodes:5,dim:{w:4.022,h:2.301,d:0.862},lods:[],collision:false,clips:[],movable:[]},
 {id:'standard/dumbbell-rack',equipId:'dumbbells',tier:'standard',bundled:false,src:'asset-library/3d/equipment/vinish/standard/dumbbell-rack.glb',bytes:1056016,tris:18032,nodes:19,dim:{w:1.932,h:1.143,d:0.866},lods:[],collision:false,clips:[],movable:[]},
 {id:'standard/elliptical-trainer',equipId:'elliptical_trainer',tier:'standard',altOf:'premium/cross-trainer',bundled:false,src:'asset-library/3d/equipment/vinish/standard/elliptical-trainer.glb',bytes:877616,tris:15860,nodes:6,dim:{w:0.622,h:1.652,d:1.841},lods:[],collision:false,clips:[],movable:[]},
 {id:'standard/heavy-bag-stand',equipId:'heavy_bag',tier:'standard',altOf:'premium/punching-bag-stand',bundled:false,src:'asset-library/3d/equipment/vinish/standard/heavy-bag-stand.glb',bytes:1184584,tris:25754,nodes:2,dim:{w:1.58,h:2.262,d:1.308},lods:[],collision:false,clips:[],movable:[]},
 {id:'standard/kettlebell-rack',equipId:'kettlebell',tier:'standard',bundled:false,src:'asset-library/3d/equipment/vinish/standard/kettlebell-rack.glb',bytes:1679912,tris:40246,nodes:11,dim:{w:1.372,h:0.909,d:0.622},lods:[],collision:false,clips:[],movable:[]},
 {id:'standard/lat-pulldown',equipId:'lat_pulldown',tier:'standard',altOf:'premium/lat-pulldown',bundled:false,src:'asset-library/3d/equipment/vinish/standard/lat-pulldown.glb',bytes:1163540,tris:18653,nodes:3,dim:{w:1.236,h:2.271,d:1.545},lods:[],collision:false,clips:[],movable:[]},
 {id:'standard/leg-press',equipId:'leg_press',tier:'standard',altOf:'premium/leg-press',bundled:false,src:'asset-library/3d/equipment/vinish/standard/leg-press.glb',bytes:2182036,tris:40942,nodes:6,dim:{w:1.328,h:1.52,d:2.078},lods:[],collision:false,clips:[],movable:[]},
 {id:'standard/power-rack',equipId:'power_rack',tier:'standard',bundled:false,src:'asset-library/3d/equipment/vinish/standard/power-rack.glb',bytes:3258464,tris:68734,nodes:14,dim:{w:2.2,h:2.33,d:1.774},lods:[],collision:false,clips:[],movable:[]},
 {id:'standard/rowing-machine',equipId:'rowing_machine',tier:'standard',altOf:'premium/rowing-machine',bundled:false,src:'asset-library/3d/equipment/vinish/standard/rowing-machine.glb',bytes:900912,tris:15658,nodes:4,dim:{w:0.622,h:1.194,d:2.627},lods:[],collision:false,clips:[],movable:[]},
 {id:'standard/spin-bike',equipId:'stationary_bike',tier:'standard',altOf:'premium/exercise-bike',bundled:false,src:'asset-library/3d/equipment/vinish/standard/spin-bike.glb',bytes:656384,tris:11110,nodes:7,dim:{w:0.542,h:1.311,d:1.356},lods:[],collision:false,clips:[],movable:[]},
 {id:'standard/training-set',equipId:'barbell',tier:'standard',bundled:false,src:'asset-library/3d/equipment/vinish/standard/training-set.glb',bytes:1599752,tris:31406,nodes:8,dim:{w:2.082,h:0.596,d:2.124},lods:[],collision:false,clips:[],movable:[]},
 {id:'standard/treadmill',equipId:'treadmill',tier:'standard',altOf:'premium/treadmill',bundled:false,src:'asset-library/3d/equipment/vinish/standard/treadmill.glb',bytes:854108,tris:13616,nodes:3,dim:{w:0.867,h:1.376,d:1.803},lods:[],collision:false,clips:[],movable:[]},
 {id:'home/aerobic-step',equipId:'plyo_box',tier:'home',bundled:false,src:'asset-library/3d/equipment/vinish/home/aerobic-step.glb',bytes:122760,tris:3251,nodes:1,dim:{w:0.9,h:0.154,d:0.36},lods:[],collision:false,clips:[],movable:[]},
 {id:'home/exercise-mat',equipId:'exercise_mat',tier:'home',bundled:false,src:'asset-library/3d/equipment/vinish/home/exercise-mat.glb',bytes:130268,tris:1788,nodes:1,dim:{w:0.61,h:0.154,d:1.327},lods:[],collision:false,clips:[],movable:[]},
 {id:'home/foam-roller',equipId:'foam_roller',tier:'home',bundled:false,src:'asset-library/3d/equipment/vinish/home/foam-roller.glb',bytes:674928,tris:11648,nodes:1,dim:{w:0.33,h:0.162,d:0.292},lods:[],collision:false,clips:[],movable:[]},
 {id:'home/hex-dumbbell-set',equipId:'dumbbells',tier:'home',bundled:false,src:'asset-library/3d/equipment/vinish/home/hex-dumbbell-set.glb',bytes:109388,tris:3475,nodes:1,dim:{w:0.65,h:0.71,d:0.57},lods:[],collision:false,clips:[],movable:[]},
 {id:'home/pilates-chair',equipId:'chair',tier:'home',bundled:false,src:'asset-library/3d/equipment/vinish/home/pilates-chair.glb',bytes:827868,tris:13825,nodes:1,dim:{w:0.62,h:0.735,d:0.95},lods:[],collision:false,clips:[],movable:[]},
 {id:'home/pilates-reformer',equipId:'pilates_reformer',tier:'home',bundled:false,src:'asset-library/3d/equipment/vinish/home/pilates-reformer.glb',bytes:1133780,tris:19644,nodes:1,dim:{w:0.78,h:0.93,d:2.4},lods:[],collision:false,clips:[],movable:[]},
 {id:'home/pilates-ring-and-ball',equipId:'small_exercise_ball',tier:'home',bundled:false,src:'asset-library/3d/equipment/vinish/home/pilates-ring-and-ball.glb',bytes:223956,tris:8160,nodes:1,dim:{w:0.684,h:0.402,d:0.337},lods:[],collision:false,clips:[],movable:[]},
 {id:'home/resistance-bands',equipId:'resistance_band',tier:'home',bundled:false,src:'asset-library/3d/equipment/vinish/home/resistance-bands.glb',bytes:100408,tris:3724,nodes:1,dim:{w:1.31,h:0.033,d:0.545},lods:[],collision:false,clips:[],movable:[]},
 {id:'home/stability-ball',equipId:'stability_ball',tier:'home',bundled:false,src:'asset-library/3d/equipment/vinish/home/stability-ball.glb',bytes:137800,tris:6208,nodes:1,dim:{w:0.65,h:0.628,d:0.65},lods:[],collision:false,clips:[],movable:[]},
 {id:'home/vinyl-kettlebells',equipId:'kettlebell',tier:'home',bundled:false,src:'asset-library/3d/equipment/vinish/home/vinyl-kettlebells.glb',bytes:127184,tris:6592,nodes:1,dim:{w:0.475,h:0.247,d:0.225},lods:[],collision:false,clips:[],movable:[]}
]

/* Hydrate EQUIPMENT_REGISTRY with real inspected 3D asset metadata (preferring premium animated models) */
;(function hydrateInspectedLibrary(){
 INSPECTED_3D_EQUIPMENT_LIBRARY.forEach(m=>{
  const eq=EQUIPMENT_REGISTRY[m.equipId]
  if(!eq)return
  if(!eq.libraryModels)eq.libraryModels=[]
  eq.libraryModels.push(m)
  // Prefer premium animated GLB over standard/home static GLB
  const cur=eq.preferredModel
  if(!cur||(m.tier==='premium'&&cur.tier!=='premium')){
   eq.preferredModel=m
   eq.sourceLibraryPath=m.src
   eq.dimensions=m.dim
   eq.inspectedTriangles=m.tris
   eq.inspectedNodes=m.nodes
   eq.inspectedClips=m.clips
   eq.inspectedLods=m.lods
   eq.hasCollisionScene=m.collision
   eq.credit='vinish.dev (CC BY 4.0)'
   if(m.bundled){
    eq.glbPath=m.apkPath
    eq.glbAssetStatus='bundled'
    eq.glbBytes=m.bytes
   }else if(eq.glbAssetStatus!=='bundled'){
    eq.glbAssetStatus='staged_in_library'
    eq.glbBytes=m.bytes
   }
  }
 })
})()

