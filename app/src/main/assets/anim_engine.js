/* ============================================================================
   BIOMECHANICAL MACHINE & BODYWEIGHT ANIMATED EXERCISE ENGINE (24fps rAF IK)
   ============================================================================ */
const R=v=>+v.toFixed(1)
const lerp=(a,b,t)=>a+(b-a)*t
const ease=t=>0.5-0.5*Math.cos(Math.PI*t)
const pingPong=p=>ease(p<=0.5?p*2:2-p*2)

function ik(ax,ay,bx,by,l1,l2,bend=1){
 const dx=bx-ax,dy=by-ay
 const d=Math.max(0.01,Math.min(l1+l2-0.02,Math.hypot(dx,dy)))
 const a=(l1*l1-l2*l2+d*d)/(2*d)
 const h=Math.sqrt(Math.max(0,l1*l1-a*a))
 const px=ax+(a*dx)/d,py=ay+(a*dy)/d
 return [px+bend*(-dy/d)*h,py+bend*(dx/d)*h]
}
function pt(x,y,len,deg){const rad=deg*Math.PI/180;return [x+len*Math.cos(rad),y+len*Math.sin(rad)]}
const pathLine=(...pts)=>pts.map((p,i)=>(i?'L':'M')+R(p[0])+' '+R(p[1])).join('')

const EXERCISES={
 /* ===================== MACHINES & CABLE STATIONS ===================== */
 lat_pulldown:{
  label:'Lat Pulldown Machine',muscle:'Lats & Upper Back',equipment:'Lat Pulldown Machine',cat:'Machines',dur:2.1,
  cue:'Secure knees under the thigh pad, lean back slightly, and pull the bar smoothly to your upper chest.',
  steps:['Sit tall with thighs anchored firmly under the pad and grip the overhead bar.','Depress your shoulder blades and pull the bar smoothly down toward your upper chest.','Pause briefly, then control the bar back up to a full overhead stretch.'],
  pose(p){
   const t=pingPong(p)
   const barY=lerp(13,27.5,t),stackY=lerp(36,24,t)
   const hip=[36,41.5],sh=[37.5,27.5],hd=[37.5,21.5],knee=[26.5,41.5],ank=[26.5,53.5]
   const hand=[34,barY],elb=ik(sh[0],sh[1],hand[0],hand[1],8.4,8.4,1)
   const fHand=[31,barY+0.6],fElb=ik(sh[0]-1,sh[1]+0.5,fHand[0],fHand[1],8.4,8.4,1)
   return {
    floor:56,
    machine:['M10 56V7H35','M16 56V11','M25 38H32','M31 44H42M37 44V56'],
    machineCircles:[[13,9,2.2],[34,9,2.2]],
    stack:[10.5,stackY,5,9],
    cables:['M13 '+R(stackY)+'V9H34V'+R(barY)],
    dynMachine:['M27 '+R(barY)+'H41'],
    head:hd,
    back:[pathLine([sh[0]-1,sh[1]+0.5],fElb,fHand)],
    body:[pathLine(hip,sh)],
    front:[pathLine(hip,knee,ank,[ank[0]-3,53.5]),pathLine(sh,elb,hand)]
   }
  }
 },
 seated_cable_row:{
  label:'Seated Cable Row',muscle:'Back & Lats',equipment:'Cable Row Machine',cat:'Cables',dur:2.0,
  cue:'Sit upright with feet braced on the footplates and row the handle straight into your lower ribs.',
  steps:['Sit upright on the bench with knees slightly bent and feet planted on the footplate.','Pull the handle smoothly toward your abdomen while driving elbows straight back.','Squeeze your shoulder blades together, then extend arms with control.'],
  pose(p){
   const t=pingPong(p)
   const stackY=lerp(39,27,t)
   const hip=[42,41],lean=lerp(-10,10,t),sh=pt(hip[0],hip[1],14.5,-90+lean),hd=pt(sh[0],sh[1],5.5,-90+lean*0.7)
   const knee=[29,43.5],ank=[19.5,41.5]
   const hand=[lerp(24,39,t),lerp(35.5,36.5,t)],elb=ik(sh[0],sh[1],hand[0],hand[1],8.4,8.4,-1)
   return {
    floor:56,
    machine:['M8 56V14H15V56','M18 46L21 37','M34 44H49M41 44V56'],
    machineCircles:[[15,36,2]],
    stack:[9,stackY,5,9],
    cables:['M11.5 '+R(stackY)+'V36H'+R(hand[0])],
    dynMachine:['M'+R(hand[0])+' '+R(hand[1]-2.5)+'V'+R(hand[1]+2.5)],
    head:hd,back:[],body:[pathLine(hip,sh)],
    front:[pathLine(hip,knee,ank),pathLine(sh,elb,hand)]
   }
  }
 },
 leg_press:{
  label:'Leg Press Machine',muscle:'Quads & Glutes',equipment:'Leg Press Machine',cat:'Machines',dur:2.1,
  cue:'Keep your lower back pressed into the pad and drive the sled smoothly without locking knees harshly.',
  steps:['Sit with back and head flat against the angled backrest and feet shoulder-width on the sled.','Lower the weighted sled under control until knees bend to roughly 90°.','Press evenly through mid-foot and heels to extend legs smoothly.'],
  pose(p){
   const t=pingPong(p)
   const sled=lerp(0,11.5,t)
   const plateBot=[46-sled*0.78,44+sled*0.58],plateTop=[53-sled*0.78,31+sled*0.58]
   const hip=[23,46.5],sh=[14.5,34],hd=[11,29]
   const ank=[lerp(47.5,38.5,t),lerp(36.5,42.5,t)]
   const knee=ik(hip[0],hip[1],ank[0],ank[1],14.2,14.2,-1)
   return {
    floor:56,
    machine:['M10 31L22 49H30M18 49V56M34 56L56 38'],
    dynMachine:[pathLine(plateBot,plateTop),'M'+R(plateTop[0]+1)+' '+R(plateTop[1]+2)+'L'+R(plateTop[0]+5)+' '+R(plateTop[1]-1)],
    weights:[[plateTop[0]+4,plateTop[1]+4,4.2]],
    head:hd,back:[],body:[pathLine(sh,hip)],
    front:[pathLine(hip,knee,ank),pathLine(sh,[20,44],[26,46])]
   }
  }
 },
 leg_extension:{
  label:'Leg Extension Machine',muscle:'Quadriceps',equipment:'Leg Extension Machine',cat:'Machines',dur:2.0,
  cue:'Keep hips anchored to the seat and extend legs smoothly until knees straighten with a quad squeeze.',
  steps:['Adjust the backrest and align the machine pivot with your knee joints.','Extend both knees smoothly to lift the padded roller until legs are straight.','Pause at the top, then lower slowly back to 90° without letting the stack slam.'],
  pose(p){
   const t=pingPong(p)
   const stackY=lerp(38,26,t)
   const hip=[25,38],sh=[22,24],hd=[21.5,18],knee=[38,38]
   const ang=lerp(90,6,t),ank=pt(knee[0],knee[1],13.5,ang),pad=pt(knee[0],knee[1],12,ang)
   return {
    floor:56,
    machine:['M8 56V16H15V56','M19 23L22 41H39M28 41V56'],
    machineCircles:[[38,41,2.2]],
    stack:[9,stackY,5,9],
    cables:['M11.5 '+R(stackY)+'V44H38'],
    dynMachine:[pathLine([38,41],pad)],
    weights:[[pad[0]+1.5,pad[1],2.4]],
    head:hd,back:[],body:[pathLine(sh,hip)],
    front:[pathLine(hip,knee,ank),pathLine(sh,[26,35],[31,40])]
   }
  }
 },
 leg_curl_seated:{
  label:'Seated Leg Curl Machine',muscle:'Hamstrings',equipment:'Leg Curl Machine',cat:'Machines',dur:2.0,
  cue:'Lock the lap pad snugly over your thighs and curl heels smoothly down and under the seat.',
  steps:['Sit against the backrest with the lap pad secured over your thighs and ankles on top of the roller.','Drive heels downward and back beneath the seat by contracting your hamstrings.','Control the return until knees are nearly straight.'],
  pose(p){
   const t=pingPong(p)
   const stackY=lerp(38,26,t)
   const hip=[24,36],sh=[21,22],hd=[21,16],knee=[37.5,36]
   const ang=lerp(12,102,t),ank=pt(knee[0],knee[1],13.5,ang),pad=pt(knee[0],knee[1],12.5,ang)
   return {
    floor:56,
    machine:['M8 56V16H15V56','M18 22L21 39H37M27 39V56','M29 33H37'],
    machineCircles:[[37.5,39,2.2]],
    stack:[9,stackY,5,9],
    cables:['M11.5 '+R(stackY)+'V42H37.5'],
    dynMachine:[pathLine([37.5,39],pad)],
    weights:[[pad[0]-1,pad[1]+1.5,2.4]],
    head:hd,back:[],body:[pathLine(sh,hip)],
    front:[pathLine(hip,knee,ank),pathLine(sh,[26,33],[33,33])]
   }
  }
 },
 leg_curl_lying:{
  label:'Lying Leg Curl Machine',muscle:'Hamstrings',equipment:'Lying Leg Curl Machine',cat:'Machines',dur:2.0,
  cue:'Keep hips pressed gently into the bench and curl the ankle pad smoothly toward your glutes.',
  steps:['Lie face down on the angled pad with knees just past the bench edge and roller behind ankles.','Curl heels smoothly up toward your glutes while keeping hips anchored to the pad.','Lower the roller slowly with control to full stretch.'],
  pose(p){
   const t=pingPong(p)
   const stackY=lerp(39,28,t)
   const sh=[18,37.5],hd=[12,35.5],hip=[30.5,36.5],knee=[43,39.5]
   const ang=lerp(16,-78,t),ank=pt(knee[0],knee[1],13,ang),pad=pt(knee[0],knee[1],11.5,ang)
   return {
    floor:56,
    machine:['M15 41L31 39L44 42M20 40V56M40 42V56','M51 56V20H57V56'],
    machineCircles:[[43,42,2]],
    stack:[52,stackY,4.5,8],
    cables:['M54 '+R(stackY)+'V42H43'],
    dynMachine:[pathLine([43,42],pad)],
    weights:[[pad[0],pad[1]-1.5,2.3]],
    head:hd,back:[],body:[pathLine(sh,hip)],
    front:[pathLine(hip,knee,ank),pathLine(sh,[16,44],[20,46])]
   }
  }
 },
 chest_press_machine:{
  label:'Seated Chest Press Machine',muscle:'Chest & Triceps',equipment:'Chest Press Machine',cat:'Machines',dur:2.0,
  cue:'Keep shoulder blades pinned against the backrest and press handles forward evenly without shrugging.',
  steps:['Set the seat height so the handles line up with mid-chest and grip firmly.','Press the handles straight forward until arms reach near-full extension.','Control the handles back slowly until you feel a comfortable chest stretch.'],
  pose(p){
   const t=pingPong(p)
   const stackY=lerp(38,26,t)
   const hip=[27,42],sh=[24,27],hd=[24.5,21],knee=[38,42],ank=[39,54]
   const hand=[lerp(30,45.5,t),lerp(28,27.5,t)],elb=ik(sh[0],sh[1],hand[0],hand[1],10.5,10.5,1)
   return {
    floor:56,
    machine:['M9 56V13H17V56','M21 22V44H34M27 44V56','M17 15H33'],
    stack:[10.5,stackY,5,9],
    cables:['M13 '+R(stackY)+'V15H33'],
    dynMachine:['M33 15L'+R(hand[0])+' '+R(hand[1])+'L'+R(hand[0])+' '+R(hand[1]+3.5)],
    head:hd,back:[],body:[pathLine(sh,hip)],
    front:[pathLine(hip,knee,ank,[ank[0]+3.5,54]),pathLine(sh,elb,hand)]
   }
  }
 },
 pec_fly_machine:{
  label:'Pec Fly Machine',muscle:'Chest',equipment:'Pec Deck Machine',cat:'Machines',dur:2.1,
  cue:'Keep a slight soft bend in your elbows and squeeze the machine arms together smoothly in front of your chest.',
  steps:['Sit tall with back flat on the pad and hands gripping the wide lever handles at shoulder height.','Sweep both arms inward in a smooth hugging arc until hands nearly meet in front.','Control the opening back until you feel a gentle stretch across the chest.'],
  pose(p){
   const t=pingPong(p)
   const lSh=[26,25],rSh=[38,25],hd=[32,18.5],hip=[32,39]
   const spread=lerp(18,4.2,t)
   const lHand=[32-spread,lerp(25,27.5,t)],rHand=[32+spread,lerp(25,27.5,t)]
   const lElb=[lerp(18,23,t),lerp(27,29.5,t)],rElb=[lerp(46,41,t),lerp(27,29.5,t)]
   return {
    floor:56,
    machine:['M20 56V12H44V56','M27 22H37V41H27Z','M24 41H40'],
    dynMachine:['M20 15L'+R(lHand[0])+' '+R(lHand[1])+'V'+R(lHand[1]+5),'M44 15L'+R(rHand[0])+' '+R(rHand[1])+'V'+R(rHand[1]+5)],
    head:hd,back:[],body:[pathLine(lSh,rSh),pathLine([32,25],hip)],
    front:[pathLine([29,39],[26,46],[25,54]),pathLine([35,39],[38,46],[39,54]),pathLine(lSh,lElb,lHand),pathLine(rSh,rElb,rHand)]
   }
  }
 },
 rear_delt_machine:{
  label:'Rear Delt Machine',muscle:'Rear Deltoids & Upper Back',equipment:'Rear Delt Machine',cat:'Machines',dur:2.0,
  cue:'Press your chest gently into the front pad and sweep the handles backward using your rear shoulders.',
  steps:['Sit facing the chest pad with handles positioned in front at shoulder height.','Sweep both arms wide and backward with slightly bent elbows, squeezing shoulder blades.','Return the handles smoothly forward without letting the weight stack touch.'],
  pose(p){
   const t=pingPong(p)
   const hip=[36,41],sh=[33,26.5],hd=[32,20.5],knee=[26,43],ank=[27,54]
   const hand=[lerp(21,47,t),lerp(27,28,t)],elb=ik(sh[0],sh[1],hand[0],hand[1],8.8,8.8,1)
   return {
    floor:56,
    machine:['M15 56V13H28','M28 24V42','M30 43H43M37 43V56'],
    dynMachine:['M26 14L'+R(hand[0])+' '+R(hand[1])+'V'+R(hand[1]+3)],
    head:hd,back:[],body:[pathLine(sh,hip)],
    front:[pathLine(hip,knee,ank,[ank[0]-3,54]),pathLine(sh,elb,hand)]
   }
  }
 },
 shoulder_press_machine:{
  label:'Machine Seated Shoulder Press',muscle:'Shoulders',equipment:'Shoulder Press Machine',cat:'Machines',dur:2.0,
  cue:'Sit upright with core braced and press the machine handles cleanly overhead without locking elbows hard.',
  steps:['Adjust the seat so handles begin right at shoulder level and plant feet flat.','Press the handles smoothly overhead until arms extend nearly straight.','Lower slowly back to shoulder height with controlled tension.'],
  pose(p){
   const t=pingPong(p)
   const stackY=lerp(39,26,t)
   const hip=[34,42],sh=[32,27.5],hd=[32,21.5],knee=[44,42],ank=[45,54]
   const hand=[lerp(34,33,t),lerp(23,10.5,t)],elb=ik(sh[0],sh[1],hand[0],hand[1],8.6,8.6,-1)
   return {
    floor:56,
    machine:['M10 56V12H18V56','M28 22V44H41M34 44V56'],
    stack:[11.5,stackY,5,9],
    cables:['M14 '+R(stackY)+'V14H23'],
    dynMachine:['M23 23L'+R(hand[0])+' '+R(hand[1])+'H'+R(hand[0]+3)],
    head:hd,back:[],body:[pathLine(sh,hip)],
    front:[pathLine(hip,knee,ank,[ank[0]+3.5,54]),pathLine(sh,elb,hand)]
   }
  }
 },
 hip_abduction:{
  label:'Hip Abduction / Adduction Machine',muscle:'Glutes & Inner/Outer Thighs',equipment:'Hip Abduction Machine',cat:'Machines',dur:2.0,
  cue:'Sit tall with back supported and open or squeeze the thigh pads smoothly using your hips.',
  steps:['Sit upright against the backrest with feet resting on the footrests and pads against knees.','Press knees outward (abduction) or squeeze inward (adduction) smoothly through full range.','Pause briefly at peak contraction and return slowly with control.'],
  pose(p){
   const t=pingPong(p)
   const spread=lerp(5.5,14.5,t)
   const hd=[32,17.5],sh=[32,24],hip=[32,37]
   const lKnee=[32-spread,43],rKnee=[32+spread,43],lAnk=[32-spread*0.85,53],rAnk=[32+spread*0.85,53]
   return {
    floor:56,
    machine:['M18 56V14H46V56','M25 38H39','M22 53H42'],
    dynMachine:['M'+R(lKnee[0]-2.5)+' 40V46','M'+R(rKnee[0]+2.5)+' 40V46','M26 38L'+R(lKnee[0]-2.5)+' 43','M38 38L'+R(rKnee[0]+2.5)+' 43'],
    head:hd,back:[],body:[pathLine([26,24],[38,24]),pathLine(sh,hip)],
    front:[pathLine([29,37],lKnee,lAnk),pathLine([35,37],rKnee,rAnk),pathLine([26,24],[24,33],[26,38]),pathLine([38,24],[40,33],[38,38])]
   }
  }
 },
 smith_bench:{
  label:'Smith Machine Bench Press',muscle:'Chest & Triceps',equipment:'Smith Machine',cat:'Machines',dur:2.0,
  cue:'Unrack the guided bar over mid-chest, lower steadily along the vertical rails, and press straight up.',
  steps:['Position the bench squarely inside the Smith Machine so the bar aligns with mid-chest.','Unrack by rotating your wrists, then lower the guided bar steadily to your chest.','Press straight upward along the rails to smooth arm lockout.'],
  pose(p){
   const t=pingPong(p)
   const sh=[24,42.5],hd=[17,41],hip=[38,43],knee=[48,44],ank=[50,54]
   const hand=[28,lerp(24.5,37.5,t)],elb=ik(sh[0],sh[1],hand[0],hand[1],9.2,9.2,1)
   return {
    floor:56,
    machine:['M28 8V56','M25 8H31','M13 46H44M16 46V56M41 46V56'],
    dynMachine:['M24 '+R(hand[1])+'H32'],
    weights:[[hand[0],hand[1],4.6]],
    head:hd,back:[],body:[pathLine(sh,hip)],
    front:[pathLine(hip,knee,ank,[ank[0]+4,54]),pathLine(sh,elb,hand)]
   }
  }
 },
 cable_pushdown:{
  label:'Cable Triceps Pushdown',muscle:'Triceps',equipment:'Cable Machine',cat:'Cables',dur:1.8,
  cue:'Pin your elbows tight at your ribs and press the cable attachment down to full arm lockout.',
  steps:['Stand tall facing the high cable pulley with elbows tucked snugly at your sides.','Press the rope or bar straight downward until your arms fully extend and triceps squeeze.','Allow forearms to rise smoothly to 90° without letting elbows drift forward.'],
  pose(p){
   const t=pingPong(p)
   const stackY=lerp(39,28,t)
   const ank=[42,54],hip=[41.5,32.5],sh=[40,19],hd=[39.5,13],elb=[38,28.5]
   const hand=pt(elb[0],elb[1],10.5,lerp(185,102,t))
   return {
    floor:56,
    machine:['M11 56V9H24V56','M24 11H31'],
    machineCircles:[[29,12,2]],
    stack:[13,stackY,5,9],
    cables:['M15.5 '+R(stackY)+'V11H29L'+R(hand[0])+' '+R(hand[1])],
    dynMachine:['M'+R(hand[0]-2.5)+' '+R(hand[1])+'H'+R(hand[0]+2.5)],
    head:hd,back:[],body:[pathLine(hip,sh)],
    front:[pathLine(hip,[42,43],ank,[ank[0]-4,54]),pathLine(sh,elb,hand)]
   }
  }
 },
 cable_fly:{
  label:'Standing Cable Flyes',muscle:'Chest',equipment:'Cable Machine',cat:'Cables',dur:2.0,
  cue:'Step slightly forward between dual pulleys and bring both handles together in a smooth hugging arc.',
  steps:['Set both cable pulleys at chest height, step slightly forward into a staggered stance.','With a slight bend in elbows, sweep both hands smoothly together in front of your chest.','Control the cables back wide until you feel a strong chest stretch.'],
  pose(p){
   const t=pingPong(p)
   const hd=[32,16],lSh=[26,22.5],rSh=[38,22.5],hip=[32,36]
   const spread=lerp(18,3.2,t)
   const lHand=[32-spread,lerp(24,30,t)],rHand=[32+spread,lerp(24,30,t)]
   const lElb=[lerp(19,24.5,t),lerp(25,28,t)],rElb=[lerp(45,39.5,t),lerp(25,28,t)]
   return {
    floor:56,
    machine:['M7 56V10H11V56','M53 56V10H57V56'],
    machineCircles:[[11,22,1.8],[53,22,1.8]],
    cables:['M11 22L'+R(lHand[0])+' '+R(lHand[1]),'M53 22L'+R(rHand[0])+' '+R(rHand[1])],
    head:hd,back:[],body:[pathLine(lSh,rSh),pathLine([32,22.5],hip)],
    front:[pathLine([29.5,36],[27,45],[25.5,54]),pathLine([34.5,36],[37,45],[38.5,54]),pathLine(lSh,lElb,lHand),pathLine(rSh,rElb,rHand)]
   }
  }
 },
 cable_crunch:{
  label:'Kneeling Cable Crunch',muscle:'Abs & Core',equipment:'Cable Machine',cat:'Cables',dur:2.0,
  cue:'Keep hips stacked over knees and curl your ribcage smoothly toward your pelvis against the cable.',
  steps:['Kneel in front of a high pulley holding the rope attachment firmly beside your ears.','Exhale and flex your spine downward, curling elbows toward your thighs.','Slowly uncurl back upright while maintaining continuous tension on your abs.'],
  pose(p){
   const t=pingPong(p)
   const stackY=lerp(39,28,t)
   const knee=[42,54],ank=[52,54],hip=[44,41]
   const ang=lerp(-85,-145,t),sh=pt(hip[0],hip[1],14.5,ang),hd=pt(sh[0],sh[1],5.5,ang-8)
   const hand=[sh[0]-3,sh[1]-1.5],elb=[sh[0]-4,sh[1]+4.5]
   return {
    floor:56,
    machine:['M10 56V9H22V56'],
    machineCircles:[[22,12,2]],
    stack:[12,stackY,5,9],
    cables:['M14.5 '+R(stackY)+'V11H22L'+R(hand[0])+' '+R(hand[1])],
    head:hd,back:[],body:[pathLine(hip,sh)],
    front:[pathLine(hip,knee,ank),pathLine(sh,elb,hand)]
   }
  }
 },
 cable_kickback:{
  label:'One-Legged Cable Kickback',muscle:'Glutes',equipment:'Cable Machine',cat:'Cables',dur:2.0,
  cue:'Keep your torso steady facing the machine and drive your working heel straight back with a glute squeeze.',
  steps:['Attach an ankle strap to the low pulley and hold the frame upright for balance.','Brace your core and sweep the strapped leg smoothly backward until your glute contracts.','Return the leg slowly forward without swinging your lower back.'],
  pose(p){
   const t=pingPong(p)
   const stackY=lerp(40,30,t)
   const hip=[33,31],sh=[29,18.5],hd=[27.5,12.5]
   const sAnk=[33,54],kAng=lerp(88,142,t),kKnee=pt(hip[0],hip[1],12,kAng),kAnk=pt(kKnee[0],kKnee[1],12,kAng-8)
   return {
    floor:56,
    machine:['M10 56V11H19V56'],
    machineCircles:[[19,51,1.8]],
    stack:[11.5,stackY,4.5,8],
    cables:['M13.8 '+R(stackY)+'V51H19L'+R(kAnk[0])+' '+R(kAnk[1])],
    head:hd,back:[pathLine(hip,[33.5,43],sAnk,[sAnk[0]-3.5,54])],
    body:[pathLine(hip,sh)],
    front:[pathLine(hip,kKnee,kAnk),pathLine(sh,[23,22],[19,24])]
   }
  }
 },
 cable_curl:{
  label:'Cable Bicep Curl',muscle:'Biceps',equipment:'Cable Machine',cat:'Cables',dur:1.9,
  cue:'Keep constant cable tension from bottom to top, pinning elbows steady while curling to shoulders.',
  steps:['Stand tall facing the low pulley holding the handle with palms facing up.','Pin elbows near your sides and curl the handle smoothly toward your shoulders.','Lower slowly against the cable pull to full elbow extension.'],
  pose(p){
   const t=pingPong(p)
   const stackY=lerp(40,29,t)
   const ank=[42,54],hip=[42,32],sh=[42,18.5],hd=[41.5,12.5],elb=[40,29.5]
   const hand=pt(elb[0],elb[1],10.5,lerp(132,218,t))
   return {
    floor:56,
    machine:['M10 56V11H19V56'],
    machineCircles:[[19,52,1.8]],
    stack:[11.5,stackY,4.5,8],
    cables:['M13.8 '+R(stackY)+'V52H19L'+R(hand[0])+' '+R(hand[1])],
    head:hd,back:[],body:[pathLine(hip,sh)],
    front:[pathLine(hip,[41.5,43],ank,[ank[0]-4,54]),pathLine(sh,elb,hand)]
   }
  }
 },
 tricep_ext_machine:{
  label:'Seated Dip / Triceps Machine',muscle:'Triceps',equipment:'Triceps Machine',cat:'Machines',dur:1.9,
  cue:'Keep shoulders down away from your ears and press the handles straight down to full arm lockout.',
  steps:['Sit tall against the pad and grip the handles at rib height with elbows bent behind you.','Press the handles smoothly downward until your arms straighten and triceps tighten.','Control the handles smoothly back up without shrugging shoulders.'],
  pose(p){
   const t=pingPong(p)
   const stackY=lerp(39,27,t)
   const hip=[31,42],sh=[29,27],hd=[29,21],knee=[42,42],ank=[43,54]
   const hand=[lerp(32,33,t),lerp(31,42.5,t)],elb=ik(sh[0],sh[1],hand[0],hand[1],8.4,8.4,-1)
   return {
    floor:56,
    machine:['M9 56V14H17V56','M25 23V44H39M31 44V56'],
    stack:[10.5,stackY,5,9],
    cables:['M13 '+R(stackY)+'V24H21'],
    dynMachine:['M21 29L'+R(hand[0])+' '+R(hand[1])+'H'+R(hand[0]+3)],
    head:hd,back:[],body:[pathLine(sh,hip)],
    front:[pathLine(hip,knee,ank,[ank[0]+3.5,54]),pathLine(sh,elb,hand)]
   }
  }
 },
 belt_squat:{
  label:'Belt Squat Machine',muscle:'Quads & Glutes',equipment:'Belt Squat Machine',cat:'Machines',dur:2.1,
  cue:'Clip the hip belt securely to the lever arm, stand tall on the platforms, and squat deep without spinal load.',
  steps:['Attach the waist belt to the lower lever arm and step onto the raised platforms.','Unlock the machine and sit hips straight down between your heels with chest upright.','Drive evenly through both feet to stand tall while keeping tension on your quads.'],
  pose(p){
   const t=pingPong(p)
   const ank=[35,51],hip=[lerp(34,26,t),lerp(27,39,t)]
   const knee=ik(hip[0],hip[1],ank[0],ank[1],12.5,12.5,-1)
   const sh=pt(hip[0],hip[1],13.5,-90+lerp(2,22,t)),hd=pt(sh[0],sh[1],5.5,-85)
   const leverEnd=[31,lerp(42,50,t)]
   return {
    floor:56,
    machine:['M10 56V26M10 52H22','M28 52H48M30 52V56M46 52V56'],
    dynMachine:[pathLine([12,51],leverEnd)],
    cables:[pathLine(hip,leverEnd)],
    weights:[[17,lerp(46,51,t),4]],
    head:hd,back:[],body:[pathLine(hip,sh)],
    front:[pathLine(hip,knee,ank,[ank[0]+4,51]),pathLine(sh,[sh[0]-7,sh[1]+5],[14,29])]
   }
  }
 },

 /* ===================== CARDIO & ERG MACHINES ===================== */
 rowing_erg:{
  label:'Rowing Ergometer',muscle:'Full Body · Back & Cardio',equipment:'Rowing Machine',cat:'Cardio',dur:1.5,
  cue:'Drive hard with your legs first, lean back gently, then pull the handle cleanly to your lower ribs.',
  steps:['Strap feet onto the footplates and grab the handle with straight arms and compressed shins.','Drive powerfully through your legs, then hinge slightly back and pull the handle to your ribs.','Reverse smoothly: extend arms first, hinge forward, then slide knees back to the catch.'],
  pose(p){
   const t=pingPong(p)
   const seatX=lerp(26,45,t),hip=[seatX,44.5]
   const ank=[20,45.5],knee=ik(hip[0],hip[1],ank[0],ank[1],12,12,-1)
   const lean=lerp(-28,22,t),sh=pt(hip[0],hip[1],14.5,-90+lean),hd=pt(sh[0],sh[1],5.5,-90+lean*0.7)
   const hand=[lerp(20,seatX-3,t),lerp(36.5,35.5,t)],elb=ik(sh[0],sh[1],hand[0],hand[1],8.5,8.5,-1)
   return {
    floor:56,
    machine:['M15 48H55M17 48V56M52 48V56','M15 48L12 36'],
    machineCircles:[[12,36,5]],
    cables:['M17 36L'+R(hand[0])+' '+R(hand[1])],
    dynMachine:['M'+R(seatX-3)+' 46.5H'+R(seatX+3)],
    head:hd,back:[],body:[pathLine(hip,sh)],
    front:[pathLine(hip,knee,ank),pathLine(sh,elb,hand)]
   }
  }
 },
 ski_erg:{
  label:'Ski Erg',muscle:'Lats, Core & Cardio',equipment:'Ski Erg Machine',cat:'Cardio',dur:1.4,
  cue:'Reach tall at the top, engage your lats and abs, and pull both handles down past your hips in a hinge.',
  steps:['Stand facing the Ski Erg tower holding both handles high overhead with core tall.','Drive handles explosively downward by crunching your abs and hinging slightly at the hips.','Finish hands past your thighs, then rise smoothly tall to reset overhead.'],
  pose(p){
   const t=pingPong(p)
   const ank=[42,54],hip=[lerp(42,46,t),lerp(31,37.5,t)]
   const knee=ik(hip[0],hip[1],ank[0],ank[1],12,12,1)
   const lean=lerp(-5,-48,t),sh=pt(hip[0],hip[1],14.5,-90+lean),hd=pt(sh[0],sh[1],5.5,-90+lean*0.8)
   const hand=[lerp(31,45,t),lerp(13,41,t)],elb=ik(sh[0],sh[1],hand[0],hand[1],8.6,8.6,-1)
   return {
    floor:56,
    machine:['M12 56V10H22V56','M12 54H48'],
    machineCircles:[[17,45,4.2],[22,12,1.8]],
    cables:['M22 12L'+R(hand[0])+' '+R(hand[1])],
    head:hd,back:[],body:[pathLine(hip,sh)],
    front:[pathLine(hip,knee,ank,[ank[0]-4,54]),pathLine(sh,elb,hand)]
   }
  }
 },
 treadmill:{
  label:'Treadmill',muscle:'Cardio & Legs',equipment:'Treadmill',cat:'Cardio',dur:0.95,
  cue:'Keep tall posture with a gentle forward lean from your ankles and land lightly beneath your hips.',
  steps:['Set a comfortable speed and incline, keeping eyes forward rather than down at the belt.','Land softly mid-foot beneath your center of gravity with quick, light turnover.','Swing arms naturally at 90° to maintain rhythm and balance.'],
  pose(p){
   const a=p*Math.PI*2,bob=Math.abs(Math.sin(a))*2.2
   const hip=[29,28-bob],sh=pt(hip[0],hip[1],13,-76),hd=pt(sh[0],sh[1],5.2,-80)
   const leg=ph=>{const s=Math.sin(ph),c=Math.cos(ph),tA=90-s*36,k=pt(hip[0],hip[1],10.8,tA);return pathLine(hip,k,pt(k[0],k[1],10.5,tA+Math.max(8,(0.55-c*0.55)*72)))}
   const arm=ph=>{const uA=90+Math.sin(ph)*40,e=pt(sh[0],sh[1],7,uA);return pathLine(sh,e,pt(e[0],e[1],6.6,uA-76))}
   const tick=14+((p*26)%26)
   return {
    floor:56,
    machine:['M10 53L48 48L54 22H46','M10 55H48'],
    dynMachine:['M'+R(tick)+' 51.5L'+R(tick+5)+' 50.8'],
    head:hd,back:[leg(a+Math.PI),arm(a)],body:[pathLine(hip,sh)],front:[leg(a),arm(a+Math.PI)]
   }
  }
 },
 recumbent_bike:{
  label:'Recumbent Bike',muscle:'Quads & Cardio',equipment:'Recumbent Bike',cat:'Cardio',dur:1.1,
  cue:'Keep your lower back supported against the seat and pedal in smooth, full circles.',
  steps:['Adjust seat distance so your knee keeps a slight soft bend at the farthest pedal stroke.','Rest back comfortably against the backrest and grip the side handles.','Pedal smoothly in continuous circles at steady cadence.'],
  pose(p){
   const a=p*Math.PI*2,crank=[44,44.5],r=6.8
   const fPed=pt(crank[0],crank[1],r,a*180/Math.PI),bPed=pt(crank[0],crank[1],r,a*180/Math.PI+180)
   const hip=[24,42],sh=[17.5,28],hd=[16,22]
   const fKnee=ik(hip[0],hip[1],fPed[0],fPed[1],14.5,14.5,-1)
   const bKnee=ik(hip[0],hip[1],bPed[0],bPed[1],14.5,14.5,-1)
   return {
    floor:56,
    machine:['M12 24L18 45H28M22 45V55H48M44 45L50 24H44'],
    machineCircles:[[44,44.5,6.8]],
    dynMachine:[pathLine(crank,fPed),pathLine(crank,bPed)],
    head:hd,back:[pathLine(hip,bKnee,bPed)],body:[pathLine(sh,hip)],
    front:[pathLine(hip,fKnee,fPed),pathLine(sh,[22,38],[26,42])]
   }
  }
 },
 stair_climber:{
  label:'Stair Climber / Stairs',muscle:'Glutes, Quads & Cardio',equipment:'Stair Machine',cat:'Cardio',dur:1.15,
  cue:'Drive through each full foot as you climb upright without slumping over the handrails.',
  steps:['Stand tall with light fingertips on the rails for balance rather than leaning heavily.','Press through your entire foot to step cleanly up onto each successive step.','Maintain steady breathing and rhythmic cadence.'],
  pose(p){
   const a=p*Math.PI*2,lift=Math.abs(Math.sin(a))*2.5
   const hip=[31,26-lift],sh=pt(hip[0],hip[1],13,-80),hd=pt(sh[0],sh[1],5.2,-82)
   const fAnk=[lerp(27,37,0.5+0.5*Math.sin(a)),lerp(49,40,0.5+0.5*Math.sin(a))]
   const bAnk=[lerp(27,37,0.5-0.5*Math.sin(a)),lerp(49,40,0.5-0.5*Math.sin(a))]
   const fKnee=ik(hip[0],hip[1],fAnk[0],fAnk[1],12.5,12.5,-1)
   const bKnee=ik(hip[0],hip[1],bAnk[0],bAnk[1],12.5,12.5,-1)
   return {
    floor:56,
    machine:['M10 56V51H20V46H30V41H40V36H50V56','M48 36V18H40'],
    head:hd,back:[pathLine(hip,bKnee,bAnk)],body:[pathLine(hip,sh)],
    front:[pathLine(hip,fKnee,fAnk),pathLine(sh,[36,24],[41,22])]
   }
  }
 },
 sled_push:{
  label:'Sled Push / S Drive',muscle:'Full Body Power',equipment:'Weighted Sled',cat:'Cardio',dur:1.2,
  cue:'Lean into the sled at 45°, lock your core, and drive powerfully through each alternating stride.',
  steps:['Grip the upright sled poles with straight or bent arms and lean forward to ~45°.','Brace your abs tightly and drive knees forward one after another like a sprint start.','Push through the balls of your feet to glide the weighted sled smoothly forward.'],
  pose(p){
   const a=p*Math.PI*2,shift=Math.sin(a)*1.4
   const sh=[34+shift,30],hd=[37+shift,24.5],hip=[21+shift,38.5]
   const fAnk=[lerp(13,27,0.5+0.5*Math.sin(a)),lerp(54,48,Math.max(0,Math.sin(a)))]
   const bAnk=[lerp(13,27,0.5-0.5*Math.sin(a)),lerp(54,48,Math.max(0,-Math.sin(a)))]
   const fKnee=ik(hip[0],hip[1],fAnk[0],fAnk[1],12.5,12.5,-1)
   const bKnee=ik(hip[0],hip[1],bAnk[0],bAnk[1],12.5,12.5,-1)
   const sledX=45+shift
   return {
    floor:56,
    dynMachine:['M'+R(sledX-2)+' 54H'+R(sledX+11)+'M'+R(sledX)+' 54V26M'+R(sledX+8)+' 54V26','M'+R(sledX+2)+' 47H'+R(sledX+8)+'V53H'+R(sledX+2)+'Z'],
    head:hd,back:[pathLine(hip,bKnee,bAnk)],body:[pathLine(hip,sh)],
    front:[pathLine(hip,fKnee,fAnk),pathLine(sh,[40+shift,31],[sledX,30])]
   }
  }
 },

 /* ===================== FREE WEIGHTS & BARBELLS ===================== */
 squat:{
  label:'Squat',muscle:'Quads & Glutes',equipment:'Barbell / Bodyweight',cat:'Free Weights',dur:2.0,
  cue:'Feet stay flat on the floor, knees track over toes, hips drop to parallel with chest tall.',
  steps:['Stand with feet shoulder-width apart, core braced, and toes slightly turned out.','Send hips back and bend knees until thighs reach parallel while keeping chest tall.','Drive evenly through mid-foot and heels to stand tall at the top.'],
  pose(p){
   const t=pingPong(p)
   const ank=[30,54],fAnk=[35,53.2]
   const hip=[lerp(30,20.5,t),lerp(28,41.5,t)]
   const knee=ik(hip[0],hip[1],ank[0],ank[1],13.4,13.4,-1)
   const fHip=[hip[0]+2.2,hip[1]-0.4],fKnee=ik(fHip[0],fHip[1],fAnk[0],fAnk[1],13.4,13.4,-1)
   const lean=lerp(0,28,t),sh=pt(hip[0],hip[1],14.2,-90+lean),hd=pt(sh[0],sh[1],5.6,-90+lean*0.7)
   const hand=[sh[0]+2.5,sh[1]+2.5],elb=[sh[0]-2.5,sh[1]+8]
   return {
    floor:55.5,head:hd,
    weights:[[sh[0]-1,sh[1]-1,4.2]],
    back:[pathLine(fHip,fKnee,fAnk,[fAnk[0]+4.5,fAnk[1]])],
    body:[pathLine(hip,sh)],
    front:[pathLine(hip,knee,ank,[ank[0]+5,ank[1]]),pathLine(sh,elb,hand)]
   }
  }
 },
 deadlift:{
  label:'Deadlift',muscle:'Hamstrings, Glutes & Back',equipment:'Barbell',cat:'Free Weights',dur:2.2,
  cue:'Push hips back with a neutral spine, keep the bar close to your shins, and lock out tall.',
  steps:['Stand with mid-foot under the bar, brace your core, and hinge hips back with a flat back.','Drive feet into the floor to extend hips and knees together while keeping the bar close.','Stand tall and squeeze glutes at lockout, then hinge hips back to lower smoothly.'],
  pose(p){
   const t=pingPong(p),ank=[30.5,54],fAnk=[34.5,53.2]
   const hip=[lerp(29.5,19.5,t),lerp(29,34.5,t)]
   const knee=ik(hip[0],hip[1],ank[0],ank[1],13.2,13.2,-1),fKnee=ik(hip[0]+2,hip[1],fAnk[0],fAnk[1],13.2,13.2,-1)
   const lean=lerp(3,56,t),sh=pt(hip[0],hip[1],15.5,-90+lean),hd=pt(sh[0],sh[1],5.6,-90+lean*0.85)
   const hand=[sh[0]+lerp(3.2,2.4,t),sh[1]+16.5],elb=[(sh[0]+hand[0])/2-0.6,(sh[1]+hand[1])/2]
   return {
    floor:55.5,head:hd,
    back:[pathLine([hip[0]+2,hip[1]],fKnee,fAnk,[fAnk[0]+4.5,fAnk[1]])],
    body:[pathLine(hip,sh)],
    front:[pathLine(hip,knee,ank,[ank[0]+5,ank[1]]),pathLine(sh,elb,hand)],
    weights:[[hand[0],hand[1],5.2]]
   }
  }
 },
 olympic_lift:{
  label:'Clean / Snatch / Jerk',muscle:'Full Body Power',equipment:'Barbell',cat:'Free Weights',dur:2.0,
  cue:'Explode vertically through hips and knees, pull the bar close, and catch securely overhead or on shoulders.',
  steps:['Start with bar close to shins/thighs, flat back, and eyes forward.','Drive explosively upward through hips and ankles to launch the bar vertically.','Drop quickly underneath to catch cleanly overhead or in a front rack, then stand tall.'],
  pose(p){
   const t=pingPong(p)
   const hip=[32,lerp(40,32,t)],sh=[32,lerp(27,19.5,t)],hd=[32,sh[1]-5.8]
   const barY=lerp(44,9.5,t)
   const lHand=[20,barY],rHand=[44,barY]
   const lElb=ik(27,sh[1],lHand[0],lHand[1],8.8,8.8,-1),rElb=ik(37,sh[1],rHand[0],rHand[1],8.8,8.8,1)
   const lKnee=ik(29.5,hip[1],26,54,11.5,11.5,-1),rKnee=ik(34.5,hip[1],38,54,11.5,11.5,1)
   return {
    floor:55.5,head:hd,
    dynMachine:['M12 '+R(barY)+'H52'],
    weights:[[14,barY,4.2],[50,barY,4.2]],
    back:[],body:[pathLine([27,sh[1]],[37,sh[1]]),pathLine(sh,hip)],
    front:[pathLine([29.5,hip[1]],lKnee,[26,54]),pathLine([34.5,hip[1]],rKnee,[38,54]),pathLine([27,sh[1]],lElb,lHand),pathLine([37,sh[1]],rElb,rHand)]
   }
  }
 },
 bench:{
  label:'Bench / Floor Press',muscle:'Chest & Triceps',equipment:'Barbell & Bench',cat:'Free Weights',dur:2.0,
  cue:'Plant your feet firmly, lower the weight with control to mid-chest, and press evenly to lockout.',
  steps:['Lie flat on the bench with feet planted and shoulder blades gently pinched back.','Lower the weight smoothly toward mid-chest with elbows tucked at about 45°.','Press powerfully back up over shoulders until arms lock out.'],
  pose(p){
   const t=pingPong(p),sh=[23.5,42],hd=[16.5,40.5],hip=[38,42.5],knee=[47.5,43.5],ank=[49.5,54]
   const hand=[lerp(26.5,27.5,t),lerp(24.5,37.5,t)],elb=ik(sh[0],sh[1],hand[0],hand[1],9.2,9.2,1)
   return {
    floor:55.5,machine:['M12 45.5H44M15 45.5V55.5M41 45.5V55.5'],
    head:hd,back:[],body:[pathLine(sh,hip)],
    front:[pathLine(hip,knee,ank,[ank[0]+4.5,ank[1]]),pathLine(sh,elb,hand)],
    weights:[[hand[0],hand[1],4.8]]
   }
  }
 },
 skull_crusher:{
  label:'Skull Crusher / Lying Tricep Ext',muscle:'Triceps',equipment:'EZ Bar & Bench',cat:'Free Weights',dur:2.0,
  cue:'Keep upper arms vertical and still while hinging only at the elbows to lower the bar near your forehead.',
  steps:['Lie flat on the bench holding the bar straight over your shoulders.','Keep elbows locked in place and bend forearms smoothly back toward your forehead.','Extend elbows powerfully back to straight arms and squeeze your triceps.'],
  pose(p){
   const t=pingPong(p),sh=[24,42],hd=[17,40.5],hip=[38,42.5],knee=[47.5,43.5],ank=[49.5,54]
   const elb=[24,32],hand=pt(elb[0],elb[1],10,lerp(-92,-172,t))
   return {
    floor:55.5,machine:['M12 45.5H44M15 45.5V55.5M41 45.5V55.5'],
    head:hd,back:[],body:[pathLine(sh,hip)],
    front:[pathLine(hip,knee,ank,[ank[0]+4.5,ank[1]]),pathLine(sh,elb,hand)],
    weights:[[hand[0],hand[1],3.8]]
   }
  }
 },
 row:{
  label:'Bent-Over / T-Bar Row',muscle:'Back & Biceps',equipment:'Dumbbells / Barbell',cat:'Free Weights',dur:1.8,
  cue:'Hinge at the hips with a flat back; pull elbows high toward your ribs and squeeze shoulder blades.',
  steps:['Hinge forward about 45° with soft knees and a flat neutral spine.','Pull weights back toward your lower ribs, driving elbows cleanly behind your torso.','Lower smoothly with control to full arm extension.'],
  pose(p){
   const t=pingPong(p),ank=[24,54],fAnk=[29,53.2],hip=[20.5,31.5]
   const knee=ik(hip[0],hip[1],ank[0],ank[1],12.5,12.5,-1),fKnee=ik(hip[0]+2,hip[1],fAnk[0],fAnk[1],12.5,12.5,-1)
   const sh=pt(hip[0],hip[1],16,-31),hd=pt(sh[0],sh[1],5.8,-25)
   const hand=[lerp(36.5,29.5,t),lerp(40.5,30.5,t)],elb=ik(sh[0],sh[1],hand[0],hand[1],9.2,9.2,1)
   const fHand=[hand[0]+3.5,hand[1]-1],fElb=ik(sh[0]+2,sh[1]-0.5,fHand[0],fHand[1],9.2,9.2,1)
   return {
    floor:55.5,head:hd,
    back:[pathLine([hip[0]+2,hip[1]],fKnee,fAnk,[fAnk[0]+4.5,fAnk[1]]),pathLine([sh[0]+2,sh[1]-0.5],fElb,fHand)],
    body:[pathLine(hip,sh)],
    front:[pathLine(hip,knee,ank,[ank[0]+4.8,ank[1]]),pathLine(sh,elb,hand)],
    weights:[[hand[0],hand[1],4.2]]
   }
  }
 },
 press:{
  label:'Overhead / Military Press',muscle:'Shoulders',equipment:'Dumbbells / Barbell',cat:'Free Weights',dur:1.9,
  cue:'Brace your core and press straight overhead to full lockout without arching your lower back.',
  steps:['Hold weights at shoulder height with forearms vertical and ribs stacked over hips.','Press straight upward until arms lock out smoothly overhead.','Lower slowly back to shoulder height with elbows slightly forward.'],
  pose(p){
   const t=pingPong(p),lSh=[25,24],rSh=[39,24],hd=[32,17.5],hip=[32,37]
   const lHand=[lerp(18.5,24,t),lerp(21.5,8.5,t)],rHand=[lerp(45.5,40,t),lerp(21.5,8.5,t)]
   const lElb=ik(lSh[0],lSh[1],lHand[0],lHand[1],8.4,8.4,-1),rElb=ik(rSh[0],rSh[1],rHand[0],rHand[1],8.4,8.4,1)
   return {
    floor:55.5,head:hd,back:[],body:[pathLine(lSh,rSh),pathLine([32,24],hip)],
    front:[pathLine([29.5,37],[26.5,46],[25,54]),pathLine([34.5,37],[37.5,46],[39,54]),pathLine(lSh,lElb,lHand),pathLine(rSh,rElb,rHand)],
    weights:[[lHand[0],lHand[1],3.4],[rHand[0],rHand[1],3.4]]
   }
  }
 },
 lateral_raise:{
  label:'Lateral / Front Shoulder Raise',muscle:'Shoulders & Delts',equipment:'Dumbbells',cat:'Free Weights',dur:1.9,
  cue:'Keep a slight soft bend in elbows and raise weights smoothly out to shoulder height without swinging.',
  steps:['Stand tall holding weights at your sides with shoulders relaxed down.','Lift arms smoothly outward until hands reach shoulder height.','Pause briefly at the top, then lower slowly with full control.'],
  pose(p){
   const t=pingPong(p),lSh=[26,23.5],rSh=[38,23.5],hd=[32,17],hip=[32,36.5]
   const ang=lerp(82,4,t)
   const lElb=pt(lSh[0],lSh[1],7.8,180-ang),lHand=pt(lElb[0],lElb[1],7.4,180-ang+6)
   const rElb=pt(rSh[0],rSh[1],7.8,ang),rHand=pt(rElb[0],rElb[1],7.4,ang-6)
   return {
    floor:55.5,head:hd,back:[],body:[pathLine(lSh,rSh),pathLine([32,23.5],hip)],
    front:[pathLine([29.5,36.5],[27,45.5],[25.5,54]),pathLine([34.5,36.5],[37,45.5],[38.5,54]),pathLine(lSh,lElb,lHand),pathLine(rSh,rElb,rHand)],
    weights:[[lHand[0],lHand[1],3.2],[rHand[0],rHand[1],3.2]]
   }
  }
 },
 curl:{
  label:'Bicep / EZ Bar Curl',muscle:'Biceps & Forearms',equipment:'Dumbbells / EZ Bar',cat:'Free Weights',dur:1.8,
  cue:'Keep elbows pinned to your sides and curl the weight smoothly toward your shoulders.',
  steps:['Stand tall holding weights at your sides with core braced.','Keep upper arms still and curl weights smoothly up toward shoulders.','Lower slowly back to full extension without swinging your torso.'],
  pose(p){
   const t=pingPong(p),ank=[29,54],fAnk=[33,53.2],hip=[29,31],sh=[29,17.5],hd=[29.5,11.5],elb=[29.5,28.5]
   const hand=pt(elb[0],elb[1],10.5,lerp(78,-62,t))
   return {
    floor:55.5,head:hd,
    back:[pathLine([hip[0]+2,hip[1]],[32.5,42.5],fAnk,[fAnk[0]+4.2,fAnk[1]])],
    body:[pathLine(hip,sh)],
    front:[pathLine(hip,[30,42.5],ank,[ank[0]+4.6,ank[1]]),pathLine(sh,elb,hand)],
    weights:[[hand[0],hand[1],3.8]]
   }
  }
 },
 preacher_curl:{
  label:'Preacher Curl',muscle:'Biceps',equipment:'Preacher Bench & EZ Bar',cat:'Free Weights',dur:2.0,
  cue:'Rest the backs of your upper arms firmly against the angled pad and curl cleanly with zero momentum.',
  steps:['Sit on the preacher bench with armpits snug over the angled pad and arms extended.','Curl the bar smoothly up toward your shoulders while keeping upper arms glued to the pad.','Lower slowly almost to straight arms without letting shoulders lift.'],
  pose(p){
   const t=pingPong(p),hip=[22,42],sh=[25,27],hd=[26,21],knee=[33,44],ank=[31,54]
   const elb=[35,34],hand=pt(elb[0],elb[1],10.5,lerp(35,-72,t))
   return {
    floor:56,
    machine:['M15 45H28M21 45V56','M31 28L39 39M36 36V56M21 55H43'],
    head:hd,back:[],body:[pathLine(hip,sh)],
    front:[pathLine(hip,knee,ank),pathLine(sh,elb,hand)],
    weights:[[hand[0],hand[1],3.8]]
   }
  }
 },
 wrist_curl:{
  label:'Wrist Curl / Wrist Roller',muscle:'Forearms',equipment:'Bench & Weight',cat:'Free Weights',dur:1.5,
  cue:'Keep forearms flat and still while curling only your wrists through full controlled range.',
  steps:['Rest forearms across your thighs or a flat bench with wrists hanging just past the edge.','Curl the weight smoothly upward by flexing your wrists cleanly.','Lower steadily back to full wrist stretch without lifting forearms.'],
  pose(p){
   const t=pingPong(p),hip=[22,40],sh=[25,25],hd=[26,19],knee=[35,41],ank=[36,54]
   const elb=[27,36],wrist=[39,38],hand=pt(wrist[0],wrist[1],5.2,lerp(42,-42,t))
   return {
    floor:56,
    machine:['M16 43H30M22 43V56','M32 42H44M41 42V56'],
    head:hd,back:[],body:[pathLine(hip,sh)],
    front:[pathLine(hip,knee,ank,[ank[0]+3,54]),pathLine(sh,elb,wrist,hand)],
    weights:[[hand[0],hand[1],3.2]]
   }
  }
 },
 shrug:{
  label:'Shrug / Farmers Carry',muscle:'Traps & Forearms',equipment:'Dumbbells',cat:'Free Weights',dur:1.7,
  cue:'Keep arms completely straight and elevate shoulders straight toward your ears without rolling them.',
  steps:['Stand tall holding heavy weights at your sides with arms straight and chest proud.','Lift your shoulders straight upward toward your ears and squeeze your traps at the top.','Lower slowly back to a full stretch without bending your elbows.'],
  pose(p){
   const t=pingPong(p),lift=lerp(0,-4.2,t)
   const hd=[32,16.5],lSh=[25,23+lift],rSh=[39,23+lift],hip=[32,37]
   const lHand=[22,39+lift],rHand=[42,39+lift]
   return {
    floor:55.5,head:hd,back:[],body:[pathLine(lSh,rSh),pathLine([32,23+lift],hip)],
    front:[pathLine([29.5,37],[27,46],[25.5,54]),pathLine([34.5,37],[37,46],[38.5,54]),pathLine(lSh,[23.5,31+lift],lHand),pathLine(rSh,[40.5,31+lift],rHand)],
    weights:[[lHand[0],lHand[1],3.8],[rHand[0],rHand[1],3.8]]
   }
  }
 },
 tricep_kickback:{
  label:'Tricep Dumbbell Kickback',muscle:'Triceps',equipment:'Dumbbells',cat:'Free Weights',dur:1.8,
  cue:'Lock your elbow high alongside your torso and extend your forearm straight back to lockout.',
  steps:['Hinge forward with a flat back and lift your upper arm parallel to your torso.','Extend your forearm straight backward until your arm is fully straight and tricep squeezes.','Bend cleanly back to 90° without letting the elbow drop.'],
  pose(p){
   const t=pingPong(p),ank=[29,54],hip=[24,33],knee=ik(hip[0],hip[1],ank[0],ank[1],12,12,-1)
   const sh=pt(hip[0],hip[1],15.5,-22),hd=pt(sh[0],sh[1],5.5,-18),elb=[sh[0]-6.5,sh[1]+2]
   const hand=pt(elb[0],elb[1],9.5,lerp(92,188,t))
   return {
    floor:55.5,head:hd,back:[],body:[pathLine(hip,sh)],
    front:[pathLine(hip,knee,ank,[ank[0]+4.5,54]),pathLine(sh,elb,hand)],
    weights:[[hand[0],hand[1],3.4]]
   }
  }
 },
 kb_swing:{
  label:'Kettlebell Swing',muscle:'Posterior Chain & Full Body',equipment:'Kettlebell',cat:'Free Weights',dur:1.5,
  cue:'Hinge sharply at the hips and snap glutes forward explosively to float the kettlebell to chest height.',
  steps:['Stand wider than shoulder-width, hike the kettlebell high between your thighs with a flat back.','Snap hips powerfully forward and squeeze glutes to swing the bell to chest height with straight arms.','Let the bell fall smoothly and hinge back right before wrists meet thighs.'],
  pose(p){
   const t=pingPong(p),ank=[28,54],hip=[lerp(18,30,t),lerp(35,30,t)]
   const knee=ik(hip[0],hip[1],ank[0],ank[1],12.5,12.5,-1)
   const lean=lerp(48,0,t),sh=pt(hip[0],hip[1],15,-90+lean),hd=pt(sh[0],sh[1],5.5,-90+lean*0.7)
   const armAng=lerp(110,-4,t),hand=pt(sh[0],sh[1],16,armAng),elb=pt(sh[0],sh[1],8,armAng)
   return {
    floor:55.5,head:hd,back:[],body:[pathLine(hip,sh)],
    front:[pathLine(hip,knee,ank,[ank[0]+4.5,54]),pathLine(sh,elb,hand)],
    weights:[[hand[0]+1.5,hand[1]+1.5,4.4]]
   }
  }
 },

 /* ===================== BODYWEIGHT, SWISS BALL, TRX & CORE ===================== */
 pushup:{
  label:'Push-Up',muscle:'Chest & Triceps',equipment:'Bodyweight',cat:'Bodyweight',dur:1.9,
  cue:'Keep a rigid plank line from heels to head; lower chest smoothly while elbows tuck back at 45°.',
  steps:['Place hands slightly wider than shoulders and brace your core into a straight plank.','Lower your chest toward the floor with elbows tucked about 45° back.','Press evenly through palms back to full arm extension.'],
  pose(p){
   const t=pingPong(p),toe=[9,53.5],hand=[44.5,53.5],fHand=[48,52.8]
   const ang=lerp(-27,-9,t)
   const hip=pt(toe[0],toe[1],20.5,ang),sh=pt(toe[0],toe[1],37.2,ang),hd=pt(toe[0],toe[1],43.5,ang-1)
   const elb=ik(sh[0],sh[1],hand[0],hand[1],9.4,9.4,1)
   const fSh=[sh[0]+2,sh[1]-0.8],fElb=ik(fSh[0],fSh[1],fHand[0],fHand[1],9.4,9.4,1)
   return {floor:55.5,head:hd,back:[pathLine(fSh,fElb,fHand)],body:[pathLine(toe,hip,sh)],front:[pathLine(sh,elb,hand,[hand[0]+3.5,hand[1]])]}
  }
 },
 dip:{
  label:'Bench / Parallel Bar Dip',muscle:'Triceps & Chest',equipment:'Bench / Parallel Bars',cat:'Bodyweight',dur:1.9,
  cue:'Keep hips close to the support, bend elbows straight back, and press smoothly to lockout.',
  steps:['Grip the bench edge or parallel bars firmly with shoulders pressed down.','Bend elbows straight backward until upper arms are roughly parallel to the floor.','Press strongly back up to full lockout without shrugging shoulders.'],
  pose(p){
   const t=pingPong(p),hand=[23,37.5],heel=[51,54],yDrop=lerp(0,9,t)
   const sh=[27.5,24.5+yDrop],hd=[29,18.8+yDrop],hip=[32.5,37.5+yDrop]
   const elb=ik(sh[0],sh[1],hand[0],hand[1],8.4,8.4,1),knee=[(hip[0]+heel[0])/2,(hip[1]+heel[1])/2-1.5]
   return {floor:55.5,machine:['M9 39.5H24M12 39.5V55.5M21 39.5V55.5'],head:hd,back:[],body:[pathLine(sh,hip)],front:[pathLine(hip,knee,heel,[heel[0]+1.5,heel[1]-3]),pathLine(sh,elb,hand)]}
  }
 },
 pullup:{
  label:'Pull-Up / Chin-Up',muscle:'Lats, Back & Arms',equipment:'Pull-Up Bar',cat:'Bodyweight',dur:2.1,
  cue:'Pull smoothly from a full active hang until your chin clears the bar, driving elbows down.',
  steps:['Grip the overhead bar firmly in an active hang with ribs tucked.','Drive elbows down toward your sides until your chest rises and chin clears the bar.','Lower smoothly with control all the way to straight arms.'],
  pose(p){
   const t=pingPong(p),lHand=[21,11.5],rHand=[43,11.5],yOff=lerp(0,-10.5,t)
   const lSh=[26,26.5+yOff],rSh=[38,26.5+yOff],hd=[32,21.5+yOff]
   const lElb=ik(lSh[0],lSh[1],lHand[0],lHand[1],9.2,9.2,-1),rElb=ik(rSh[0],rSh[1],rHand[0],rHand[1],9.2,9.2,1)
   const hip=[32,40.5+yOff],lAnk=[29,55.5+yOff*0.85],rAnk=[35,55.5+yOff*0.85]
   const lKnee=[lerp(29.5,27.5,t),lerp(48,47.5+yOff*0.9,t)],rKnee=[lerp(34.5,36.5,t),lerp(48,47.5+yOff*0.9,t)]
   return {
    machine:['M11 11.5H53M13 11.5V56M51 11.5V56'],head:hd,back:[],
    body:[pathLine(lSh,rSh),pathLine([32,26.5+yOff],hip)],
    front:[pathLine(lSh,lElb,lHand),pathLine(rSh,rElb,rHand),pathLine([29.5,hip[1]],lKnee,lAnk),pathLine([34.5,hip[1]],rKnee,rAnk)]
   }
  }
 },
 hanging_leg_raise:{
  label:'Hanging Leg / Knee Raise',muscle:'Abs & Core',equipment:'Pull-Up / Parallel Bars',cat:'Bodyweight',dur:2.0,
  cue:'Avoid swinging; curl your pelvis upward smoothly as you lift knees or straight legs toward horizontal.',
  steps:['Hang steadily from the bar (or brace forearms on parallel bars) with shoulders engaged.','Exhale and curl hips upward as you raise legs cleanly to 90° or higher.','Lower slowly without letting your body swing backward.'],
  pose(p){
   const t=pingPong(p),hand=[29,11],sh=[29,24],hd=[30,19],hip=[29,37]
   const legAng=lerp(88,-8,t),knee=pt(hip[0],hip[1],11,legAng),ank=pt(knee[0],knee[1],10.5,legAng+lerp(4,16,t))
   return {
    machine:['M16 11H44M18 11V56'],head:hd,back:[],body:[pathLine(sh,hip)],
    front:[pathLine(sh,[29,17.5],hand),pathLine(hip,knee,ank)]
   }
  }
 },
 lunge:{
  label:'Lunge / Step-Up',muscle:'Quads & Glutes',equipment:'Bodyweight / Dumbbells',cat:'Bodyweight',dur:2.2,
  cue:'Step cleanly and lower until both knees reach 90° while keeping your torso upright and core braced.',
  steps:['Stand tall with core braced and weight centered.','Step into a split stance and bend both knees to 90° with front knee over ankle.','Drive evenly through your front foot to return cleanly to standing.'],
  pose(p){
   const t=pingPong(p),fAnk=[39.5,54],bStep=Math.min(1,t*1.35),lift=Math.sin(Math.PI*bStep)*3.5*(1-t)
   const bAnk=[lerp(36,14,bStep),lerp(54,52.8,bStep)-lift]
   const hip=[lerp(37.5,29,t),lerp(28,39.5,t)]
   const fKnee=ik(hip[0],hip[1],fAnk[0],fAnk[1],13.4,13.4,-1)
   const bKnee=ik(hip[0]-1,hip[1],bAnk[0],bAnk[1],13.4,13.4,-1)
   const sh=[hip[0]+lerp(0,0.8,t),hip[1]-14],hd=[sh[0]+0.4,sh[1]-5.6]
   const fElb=pt(sh[0],sh[1],7.4,lerp(95,120,t)),fHand=pt(fElb[0],fElb[1],6.8,lerp(82,55,t))
   const bElb=pt(sh[0]+1,sh[1],7.4,lerp(84,48,t)),bHand=pt(bElb[0],bElb[1],6.8,lerp(86,-10,t))
   return {floor:55.5,head:hd,back:[pathLine([hip[0]-1,hip[1]],bKnee,bAnk,[bAnk[0]-2.8,54]),pathLine([sh[0]+1,sh[1]],bElb,bHand)],body:[pathLine(hip,sh)],front:[pathLine(hip,fKnee,fAnk,[fAnk[0]+5,fAnk[1]]),pathLine(sh,fElb,fHand)]}
  }
 },
 bridge:{
  label:'Glute Bridge / Hip Thrust',muscle:'Glutes & Hamstrings',equipment:'Bodyweight / Bench',cat:'Bodyweight',dur:2.1,
  cue:'Press through flat heels and drive hips upward until shoulders, hips, and knees form a straight line.',
  steps:['Position upper back on the mat or bench edge with knees bent and shins vertical at the top.','Squeeze glutes and drive through heels to lift hips into full straight alignment.','Pause briefly at the top, then lower hips slowly with control.'],
  pose(p){
   const t=pingPong(p),sh=[13.5,51.5],hd=[7.6,49.8],ank=[46.5,54],fAnk=[49.5,53.3]
   const hip=pt(sh[0],sh[1],19.2,lerp(0,-25.5,t))
   const knee=ik(hip[0],hip[1],ank[0],ank[1],16.8,17,-1)
   const fKnee=ik(hip[0]+1.5,hip[1]-0.6,fAnk[0],fAnk[1],16.8,17,-1)
   return {floor:55.5,head:hd,back:[pathLine([hip[0]+1.5,hip[1]-0.6],fKnee,fAnk,[fAnk[0]+4.5,fAnk[1]])],body:[pathLine(sh,hip)],front:[pathLine(hip,knee,ank,[ank[0]+5,ank[1]]),pathLine(sh,[21,53.2],[29,53.4])]}
  }
 },
 calf_raise:{
  label:'Standing / Seated Calf Raise',muscle:'Calves',equipment:'Calf Block / Machine',cat:'Machines',dur:1.7,
  cue:'Lower heels deeply for a full calf stretch, then press tall onto the balls of your feet and squeeze.',
  steps:['Place the balls of your feet on the raised edge with heels hanging slightly lower.','Press smoothly upward onto your toes as high as possible, pausing briefly at peak height.','Lower heels slowly down below level for a deep controlled calf stretch.'],
  pose(p){
   const t=pingPong(p),lift=lerp(0,-5.5,t)
   const toe=[34,51],heel=[27,lerp(54,47.5,t)],ank=[30,50+lift]
   const hip=[30,29+lift],sh=[30,15.5+lift],hd=[30.5,9.5+lift]
   return {
    floor:56,machine:['M28 51H40V56H28Z'],
    head:hd,back:[],body:[pathLine(hip,sh)],
    front:[pathLine(hip,[30.5,39.5+lift],ank),pathLine(heel,toe),pathLine(sh,[29,25+lift],[30,33+lift])],
    weights:[[30,33+lift,3.4]]
   }
  }
 },
 plank:{
  label:'Plank / Hollow Hold',muscle:'Core & Abs',equipment:'Bodyweight',cat:'Bodyweight',dur:2.4,
  cue:'Keep a straight line from heels to crown of head; brace abs and glutes steadily.',
  steps:['Set elbows or hands directly beneath shoulders with legs extended straight onto toes.','Tuck pelvis slightly and brace abs and glutes so hips neither sag nor hike up.','Hold steadily while breathing calmly through your nose and mouth.'],
  pose(p){
   const t=pingPong(p),breath=lerp(0,-1.1,t)
   const toe=[10,53.5],elb=[45,53.5],hand=[53.5,53.5]
   const hip=[28,46.8+breath],sh=[45,42.5+breath*0.6],hd=[52,41.2+breath*0.5]
   return {floor:55.5,head:hd,back:[pathLine([sh[0]+2,sh[1]+0.4],[elb[0]+2,elb[1]-0.4],[hand[0]+1,hand[1]-0.4])],body:[pathLine(toe,hip,sh)],front:[pathLine(sh,elb,hand)],pulse:[hip[0]+3,hip[1],lerp(2.2,5.6,t),lerp(0.65,0.12,t)]}
  }
 },
 side_plank:{
  label:'Side Plank / Side Bridge',muscle:'Obliques & Core',equipment:'Bodyweight',cat:'Bodyweight',dur:2.2,
  cue:'Stack feet and hips in one clean diagonal line, lifting your bottom waist steadily away from the floor.',
  steps:['Support your body on one forearm directly beneath your shoulder with feet stacked.','Lift hips cleanly until ankles, hips, and shoulders form a straight line.','Hold steadily (or dip & lift gently) without letting your chest roll forward.'],
  pose(p){
   const t=pingPong(p),dip=lerp(0,-4.5,t)
   const foot=[11,53.5],elb=[44,53.5],hand=[50,53.5]
   const hip=[28,44.5+dip],sh=[44,39+dip*0.5],hd=[50,36+dip*0.4]
   const topHand=[42,24+dip*0.5]
   return {floor:55.5,head:hd,back:[],body:[pathLine(foot,hip,sh)],front:[pathLine(sh,elb,hand),pathLine(sh,[43,31+dip*0.5],topHand)],pulse:[hip[0],hip[1]+3,lerp(2,5,t),lerp(0.6,0.15,t)]}
  }
 },
 crunch:{
  label:'Crunch / Sit-Up / Leg Raise',muscle:'Abs & Core',equipment:'Bodyweight',cat:'Bodyweight',dur:1.9,
  cue:'Exhale as you curl shoulders toward knees with abs braced; lower smoothly without pulling your neck.',
  steps:['Lie on your back with knees bent, feet grounded, and fingertips resting lightly by temples.','Exhale and curl shoulder blades off the mat using your abdominal muscles.','Lower smoothly back down while keeping controlled core tension.'],
  pose(p){
   const t=pingPong(p),hip=[29,52.2],ank=[50,54],knee=ik(hip[0],hip[1],ank[0],ank[1],13.5,13.5,-1)
   const ang=lerp(174,126,t),sh=pt(hip[0],hip[1],16.2,ang),hd=pt(sh[0],sh[1],5.8,ang-12*t)
   const elb=pt(sh[0],sh[1],7.4,ang-lerp(42,58,t)),hand=pt(hd[0],hd[1],3.8,ang+45)
   return {floor:55.5,head:hd,back:[pathLine([hip[0]+2,hip[1]-0.5],[knee[0]+2.2,knee[1]-0.5],[ank[0]+2.5,ank[1]-0.5])],body:[pathLine(hip,sh)],front:[pathLine(hip,knee,ank,[ank[0]+4.5,ank[1]]),pathLine(sh,elb,hand)]}
  }
 },
 wood_chop:{
  label:'Wood Chop / Torso Rotation',muscle:'Obliques & Core',equipment:'Cable / Dumbbell',cat:'Cables',dur:1.8,
  cue:'Rotate smoothly through your torso and hips diagonally while keeping arms long and core braced.',
  steps:['Stand in an athletic stance holding the weight or cable handle high to one side.','Rotate torso smoothly across your body, chopping diagonally toward the opposite hip.','Control the return back to the high starting side without jerking your lower back.'],
  pose(p){
   const t=pingPong(p),hip=[32,37],sh=[lerp(34,30,t),23.5],hd=[lerp(34,30.5,t),17]
   const hand=[lerp(48,17,t),lerp(14,42,t)]
   const elb=ik(sh[0],sh[1],hand[0],hand[1],9,9,t>0.5?1:-1)
   return {
    floor:55.5,head:hd,back:[],body:[pathLine(hip,sh)],
    front:[pathLine([29,37],[25,46],[23,54]),pathLine([35,37],[39,46],[41,54]),pathLine(sh,elb,hand)],
    weights:[[hand[0],hand[1],3.6]]
   }
  }
 },
 mountain_climber:{
  label:'Mountain Climbers',muscle:'Core, Abs & Cardio',equipment:'Bodyweight',cat:'Bodyweight',dur:0.95,
  cue:'Hold shoulders stacked over hands and drive knees rapidly toward your chest while keeping hips low.',
  steps:['Start in a crisp high-plank position with palms directly beneath shoulders.','Drive one knee rapidly toward your chest while keeping hips level and abs tight.','Switch legs rhythmically with light, quick foot strikes.'],
  pose(p){
   const a=p*Math.PI*2,sh=[44,39],hd=[50,36.5],hand=[45,54],hip=[28,43]
   const fX=lerp(11,33,0.5+0.5*Math.sin(a)),bX=lerp(11,33,0.5-0.5*Math.sin(a))
   const fAnk=[fX,53.5],bAnk=[bX,53.5]
   const fKnee=ik(hip[0],hip[1],fAnk[0],fAnk[1],11.5,11.5,1),bKnee=ik(hip[0],hip[1],bAnk[0],bAnk[1],11.5,11.5,1)
   return {floor:55.5,head:hd,back:[pathLine(hip,bKnee,bAnk)],body:[pathLine(hip,sh)],front:[pathLine(hip,fKnee,fAnk),pathLine(sh,[44.5,46.5],hand)]}
  }
 },
 swiss_ball:{
  label:'Swiss Ball Exercise',muscle:'Core Stability & Strength',equipment:'Swiss Ball',cat:'Swiss Ball & TRX',dur:2.1,
  cue:'Stabilize the Swiss ball actively with your core and move smoothly without letting the ball wobble.',
  steps:['Center your upper back, hips, or feet evenly on the Swiss ball with core braced.','Perform each rep slowly with balanced control so the ball stays steady beneath you.','Breathe steadily and maintain neutral spine alignment throughout.'],
  pose(p){
   const t=pingPong(p)
   const sh=[25,36.5],hd=[18.5,35.5],hip=[39,38.5],knee=[48.5,39.5],ank=[49.5,54]
   const hand=[lerp(27,28,t),lerp(19.5,31.5,t)],elb=ik(sh[0],sh[1],hand[0],hand[1],9,9,1)
   return {
    floor:55.5,
    ball:[27,45.5,9.5],
    head:hd,back:[],body:[pathLine(sh,hip)],
    front:[pathLine(hip,knee,ank,[ank[0]+4,54]),pathLine(sh,elb,hand)],
    weights:[[hand[0],hand[1],3.4]]
   }
  }
 },
 swiss_ball_pullin:{
  label:'Swiss Ball Pull-In / Push-Up',muscle:'Core, Chest & Abs',equipment:'Swiss Ball',cat:'Swiss Ball & TRX',dur:2.0,
  cue:'Balance shins on the Swiss ball in a strong plank, then tuck knees smoothly toward your chest.',
  steps:['Set hands under shoulders in a high plank with shins resting evenly on the Swiss ball.','Brace your abs and roll the ball smoothly forward by pulling knees toward your chest.','Extend legs smoothly back into a tight straight plank without sagging hips.'],
  pose(p){
   const t=pingPong(p),ballX=lerp(16,28,t)
   const hand=[46,54],sh=[45,40],hd=[51,38.5]
   const hip=[lerp(29,34,t),lerp(42,35.5,t)],ank=[ballX,40.5]
   const knee=ik(hip[0],hip[1],ank[0],ank[1],10.5,10.5,1)
   return {
    floor:55.5,
    ball:[ballX,47.5,7.5],
    head:hd,back:[],body:[pathLine(hip,sh)],
    front:[pathLine(hip,knee,ank),pathLine(sh,[45.5,47],hand)]
   }
  }
 },
 trx:{
  label:'TRX Suspension Trainer',muscle:'Back, Arms & Core',equipment:'TRX Straps',cat:'Swiss Ball & TRX',dur:2.0,
  cue:'Keep your body rigid like a moving plank and keep continuous tension on both TRX straps.',
  steps:['Lean back holding both TRX handles with straight arms and a tight straight body line.','Pull your chest smoothly toward the handles by driving elbows back and squeezing shoulder blades.','Lower slowly back to straight arms while keeping straps taut.'],
  pose(p){
   const t=pingPong(p),heel=[45,54],ang=lerp(-144,-116,t)
   const hip=pt(heel[0],heel[1],19,ang),sh=pt(heel[0],heel[1],34,ang),hd=pt(heel[0],heel[1],40,ang)
   const hand=[lerp(24,sh[0]-3.5,t),lerp(24,sh[1]+2,t)],elb=ik(sh[0],sh[1],hand[0],hand[1],8.4,8.4,-1)
   return {
    floor:55.5,
    machine:['M10 8H24'],
    cables:['M15 8L'+R(hand[0])+' '+R(hand[1]),'M17 8L'+R(hand[0]+1.5)+' '+R(hand[1]+1)],
    head:hd,back:[],body:[pathLine(heel,hip,sh)],
    front:[pathLine(sh,elb,hand)]
   }
  }
 },
 foam_roller:{
  label:'Foam Roller Mobility',muscle:'Mobility & Recovery',equipment:'Foam Roller',cat:'Mobility',dur:2.4,
  cue:'Roll slowly back and forth over tight muscle fibers, pausing gently on tender spots while breathing.',
  steps:['Position the foam roller under the target muscle group and support weight with hands or opposite foot.','Glide your body slowly back and forth along the length of the muscle.','Pause gently on tight areas for a few slow breaths before continuing.'],
  pose(p){
   const t=pingPong(p),rollX=lerp(22,33,t),shift=lerp(-5,5,t)
   const sh=[22+shift,44],hd=[15.5+shift,42],hip=[35+shift,47.5],knee=[45+shift,42],ank=[49+shift,54]
   return {
    floor:55.5,
    ball:[rollX,51.5,4],
    head:hd,back:[],body:[pathLine(sh,hip)],
    front:[pathLine(hip,knee,ank),pathLine(sh,[24+shift,49],[29+shift,48])]
   }
  }
 },
 heavy_bag:{
  label:'Heavy Bag / Punches',muscle:'Shoulders, Core & Cardio',equipment:'Heavy Bag',cat:'Cardio',dur:1.05,
  cue:'Rotate hips behind each snappy jab-cross and keep your opposite guard hand high by your chin.',
  steps:['Take a balanced boxing stance with hands guarding your chin and knees soft.','Snap alternating punches straight into the bag by pivoting hips and shoulders.','Retract each fist quickly back to your chin while staying light on your feet.'],
  pose(p){
   const t=pingPong(p),sway=lerp(0,2.5,t)
   const hip=[23,35],sh=[24,22],hd=[25,16]
   const fHand=[lerp(30,43,t),lerp(21,21,t)],fElb=ik(sh[0],sh[1],fHand[0],fHand[1],9.5,9.5,1)
   const bHand=[lerp(42,29,t),lerp(23,22,t)],bElb=ik(sh[0],sh[1],bHand[0],bHand[1],9.5,9.5,1)
   return {
    floor:55.5,
    cables:['M48 8L'+R(48+sway*0.4)+' 15'],
    dynMachine:['M'+R(44+sway*0.4)+' 15H'+R(52+sway*0.4)+'L'+R(52+sway)+' 42H'+R(44+sway)+'Z'],
    head:hd,back:[pathLine(hip,[18,45],[15,54]),pathLine(sh,bElb,bHand)],
    body:[pathLine(hip,sh)],
    front:[pathLine(hip,[28,45],[31,54]),pathLine(sh,fElb,fHand)]
   }
  }
 },
 wall_ball:{
  label:'Wall Ball',muscle:'Legs, Core & Shoulders',equipment:'Medicine Ball & Wall',cat:'Free Weights',dur:1.9,
  cue:'Drop into a deep front squat holding the ball at your chest, then explode upward to launch it to the target.',
  steps:['Stand arm’s length from a sturdy wall holding the medicine ball at chest height.','Squat deeply with chest tall, then drive powerfully through your legs to launch the ball up the wall.','Catch the ball softly on the way down and flow smoothly into the next squat.'],
  pose(p){
   const t=pingPong(p),ank=[27,54],hip=[lerp(27,20,t),lerp(29,41,t)]
   const knee=ik(hip[0],hip[1],ank[0],ank[1],13,13,-1)
   const lean=lerp(0,22,t),sh=pt(hip[0],hip[1],14,-90+lean),hd=pt(sh[0],sh[1],5.5,-85)
   const hand=[lerp(36,31,t),lerp(13,30,t)],elb=ik(sh[0],sh[1],hand[0],hand[1],8.4,8.4,1)
   const ballPos=[lerp(47,34,t),lerp(11,29,t)]
   return {
    floor:55.5,machine:['M53 8V55.5'],
    ball:[ballPos[0],ballPos[1],4.2],
    head:hd,back:[],body:[pathLine(hip,sh)],
    front:[pathLine(hip,knee,ank,[ank[0]+4.5,54]),pathLine(sh,elb,hand)]
   }
  }
 },
 jump:{
  label:'Plyometric Jump / Jack',muscle:'Cardio & Full Body',equipment:'Bodyweight',cat:'Cardio',dur:1.15,
  cue:'Land softly on the balls of your feet as arms sweep smoothly in athletic rhythm.',
  steps:['Start tall with feet centered and knees softly unlocked.','Spring explosively upward while driving arms smoothly in rhythm.','Land quietly with soft knees and reset immediately into the next rep.'],
  pose(p){
   const t=pingPong(p),lift=Math.sin(Math.PI*t)*4.2,shY=23-lift,hipY=36-lift,hd=[32,16.5-lift]
   const lSh=[26.5,shY],rSh=[37.5,shY],armAng=lerp(74,-62,t)
   const lElb=pt(lSh[0],lSh[1],7.2,180-armAng),lHand=pt(lElb[0],lElb[1],7.2,180-armAng-lerp(4,-12,t))
   const rElb=pt(rSh[0],rSh[1],7.2,armAng),rHand=pt(rElb[0],rElb[1],7.2,armAng+lerp(4,-12,t))
   const spread=lerp(2.6,11.5,t),footY=54-lift*0.8
   return {floor:55.5,head:hd,back:[],body:[pathLine(lSh,rSh),pathLine([32,shY],[32,hipY])],front:[pathLine([30,hipY],[32-spread*0.58,(hipY+footY)/2],[32-spread,footY]),pathLine([34,hipY],[32+spread*0.58,(hipY+footY)/2],[32+spread,footY]),pathLine(lSh,lElb,lHand),pathLine(rSh,rElb,rHand)]}
  }
 },
 cardio:{
  label:'Run / March / Cardio Stride',muscle:'Cardio & Legs',equipment:'Bodyweight',cat:'Cardio',dur:0.95,
  cue:'Drive knees forward with tall posture and pump opposite arms cleanly from your shoulders.',
  steps:['Maintain tall athletic posture with a light forward lean from the ankles.','Drive knees rhythmically while landing lightly beneath your hips.','Swing opposite arms smoothly at 90° to power your pace.'],
  pose(p){
   const a=p*Math.PI*2,bob=Math.abs(Math.sin(a))*2.4,hip=[31,32.5-bob],sh=pt(hip[0],hip[1],13.5,-78),hd=pt(sh[0],sh[1],5.5,-82)
   const leg=ph=>{const s=Math.sin(ph),c=Math.cos(ph),tA=90-s*38,k=pt(hip[0],hip[1],11.5,tA);return pathLine(hip,k,pt(k[0],k[1],11.2,tA+Math.max(8,(0.55-c*0.55)*74)))}
   const arm=ph=>{const uA=90+Math.sin(ph)*42,e=pt(sh[0],sh[1],7.4,uA);return pathLine(sh,e,pt(e[0],e[1],7.0,uA-78))}
   return {floor:55.5,head:hd,back:[leg(a+Math.PI),arm(a)],body:[pathLine(hip,sh)],front:[leg(a),arm(a+Math.PI)]}
  }
 },
 neck_ext:{
  label:'Lying Neck Resistance',muscle:'Neck',equipment:'Bench & Plate',cat:'Free Weights',dur:2.2,
  cue:'Move slowly through a small, controlled neck range of motion—never jerk or overload the spine.',
  steps:['Lie on a flat bench with your head extending slightly off the end and support a light plate gently.','Nod or extend your head slowly through a comfortable, controlled range of motion.','Pause briefly and return smoothly without rushing.'],
  pose(p){
   const t=pingPong(p),sh=[25,41],hip=[40,41.5],knee=[49,43],ank=[50,54]
   const hd=pt(sh[0],sh[1],7.5,lerp(168,204,t))
   return {
    floor:55.5,machine:['M22 44.5H46M25 44.5V55.5M43 44.5V55.5'],
    head:hd,weights:[[hd[0],hd[1]-4.2,2.6]],
    back:[],body:[pathLine(sh,hip)],
    front:[pathLine(hip,knee,ank),pathLine(sh,[22,35],[hd[0]+1,hd[1]-3.5])]
   }
  }
 },
 stretch:{
  label:'Stretch & Mobility',muscle:'Mobility & Recovery',equipment:'Bodyweight',cat:'Mobility',dur:2.6,
  cue:'Move gently through full range of motion and breathe deeply at each end range without forcing.',
  steps:['Ease smoothly into the stretch until you feel gentle, comfortable tension.','Keep shoulders relaxed and take slow, deep breaths at end range.','Glide out smoothly and repeat evenly on both sides.'],
  pose(p){
   const sway=Math.sin(p*Math.PI*2),hip=[32,37],lAnk=[24,54],rAnk=[40,54]
   const sh=pt(hip[0],hip[1],14,-90+sway*20),hd=pt(sh[0],sh[1],5.8,-90+sway*24)
   const lUp=Math.max(0,sway),rUp=Math.max(0,-sway)
   const lElb=pt(sh[0]-3.5,sh[1]+1,7.4,lerp(132,-122+lUp*48,lUp)),lHand=pt(lElb[0],lElb[1],7.0,lerp(62,-72+lUp*52,lUp))
   const rElb=pt(sh[0]+3.5,sh[1]+1,7.4,lerp(48,-58-rUp*48,rUp)),rHand=pt(rElb[0],rElb[1],7.0,lerp(118,-108-rUp*52,rUp))
   return {floor:55.5,head:hd,back:[],body:[pathLine(hip,sh)],front:[pathLine([29.5,37],[26.5,45.5],lAnk),pathLine([34.5,37],[37.5,45.5],rAnk),pathLine([sh[0]-3.5,sh[1]+1],lElb,lHand),pathLine([sh[0]+3.5,sh[1]+1],rElb,rHand)]}
  }
 },
 ab_crunch_machine:{
  label:'Ab Crunch Machine',muscle:'Abs & Core',equipment:'Ab Crunch Machine',cat:'Machines',dur:2.0,
  cue:'Grip the upper machine handles, exhale, and flex your ribcage smoothly toward your pelvis against the stack.',
  steps:['Sit tall in the ab crunch machine with feet braced and hands gripping the upper handles.','Exhale and curl your chest smoothly downward by contracting your abs—avoid pulling with your neck.','Return slowly upright while keeping steady tension on the weight stack.'],
  pose(p){
   const t=pingPong(p),stackY=lerp(39,27,t)
   const hip=[33,42],knee=[44,42],ank=[44,54]
   const ang=lerp(-88,-42,t),sh=pt(hip[0],hip[1],14.5,ang),hd=pt(sh[0],sh[1],5.5,ang+10)
   const hand=pt(sh[0],sh[1],5.2,ang-25),elb=[sh[0]+4.5,sh[1]+4.5]
   return {
    floor:56,
    machine:['M9 56V14H17V56','M28 24V44H42M34 44V56'],
    stack:[10.5,stackY,5,9],
    cables:['M13 '+R(stackY)+'V20H24'],
    dynMachine:['M24 20L'+R(hand[0])+' '+R(hand[1])+'H'+R(hand[0]+3)],
    head:hd,back:[],body:[pathLine(hip,sh)],
    front:[pathLine(hip,knee,ank,[ank[0]+3,54]),pathLine(sh,elb,hand)]
   }
  }
 },
 ab_roller:{
  label:'Ab Roller / Barbell Rollout',muscle:'Abs & Core',equipment:'Ab Wheel / Barbell',cat:'Bodyweight',dur:2.2,
  cue:'Tuck your pelvis, keep arms straight, and roll smoothly forward only as far as your lower back stays flat.',
  steps:['Kneel on a mat holding the ab wheel directly beneath your shoulders with core tightly braced.','Roll smoothly forward with straight arms until torso nears the floor without arching your lower back.','Engage abs and lats strongly to pull the wheel back under your shoulders.'],
  pose(p){
   const t=pingPong(p),knee=[16,53.5],ank=[7,53.5],wheelX=lerp(33,52,t)
   const ang=lerp(-58,-16,t),hip=pt(knee[0],knee[1],14,ang-lerp(18,0,t)),sh=pt(hip[0],hip[1],17.5,ang),hd=pt(sh[0],sh[1],5.5,ang)
   const hand=[wheelX,50.5],elb=[(sh[0]+hand[0])/2,(sh[1]+hand[1])/2+0.6]
   return {
    floor:55.5,
    ball:[wheelX,51,4.2],
    head:hd,back:[],body:[pathLine(hip,sh)],
    front:[pathLine(ank,knee,hip),pathLine(sh,elb,hand)]
   }
  }
 },
 air_bike:{
  label:'Air Bike / Upright Cycle',muscle:'Full Body & Cardio',equipment:'Air Bike / Bike',cat:'Cardio',dur:1.0,
  cue:'Push and pull the dual arm handles in sync with strong, rhythmic pedal strokes.',
  steps:['Adjust seat height so your knee stays slightly bent at the bottom of each pedal stroke.','Drive pedals in smooth circles while pushing and pulling the moving arm levers in rhythm.','Keep torso upright and breathing steady through sprints or steady intervals.'],
  pose(p){
   const a=p*Math.PI*2,crank=[30,45],r=6.2
   const fPed=pt(crank[0],crank[1],r,a*180/Math.PI),bPed=pt(crank[0],crank[1],r,a*180/Math.PI+180)
   const hip=[23,31],sh=[29,18.5],hd=[31,13]
   const fKnee=ik(hip[0],hip[1],fPed[0],fPed[1],12,12,-1),bKnee=ik(hip[0],hip[1],bPed[0],bPed[1],12,12,-1)
   const sw=Math.sin(a)*5.5,fHand=[42+sw,21],bHand=[42-sw,22]
   const fElb=ik(sh[0],sh[1],fHand[0],fHand[1],8.4,8.4,1),bElb=ik(sh[0],sh[1],bHand[0],bHand[1],8.4,8.4,1)
   return {
    floor:56,
    machine:['M16 55H52M23 33V55M19 33H27M30 45L44 37'],
    machineCircles:[[45,38,8.5],[30,45,3]],
    dynMachine:[pathLine(crank,fPed),pathLine([43,36],fHand),pathLine([43,36],bHand)],
    head:hd,back:[pathLine(hip,bKnee,bPed),pathLine(sh,bElb,bHand)],
    body:[pathLine(hip,sh)],
    front:[pathLine(hip,fKnee,fPed),pathLine(sh,fElb,fHand)]
   }
  }
 },
 elliptical:{
  label:'Cross Trainer / Elliptical',muscle:'Cardio, Legs & Arms',equipment:'Elliptical Machine',cat:'Cardio',dur:1.15,
  cue:'Stand tall with core engaged and glide smoothly through full elliptical strides using both arms and legs.',
  steps:['Step onto both pedals and grip the tall moving handles with upright posture.','Drive legs in smooth oval strides while pushing and pulling the handles evenly.','Avoid leaning heavily on the console and keep cadence fluid.'],
  pose(p){
   const a=p*Math.PI*2,hip=[28,28.5],sh=[30,15.5],hd=[31,10]
   const fAnk=[29+Math.cos(a)*8.5,48+Math.sin(a)*3.8],bAnk=[29-Math.cos(a)*8.5,48-Math.sin(a)*3.8]
   const fKnee=ik(hip[0],hip[1],fAnk[0],fAnk[1],12.5,12.5,-1),bKnee=ik(hip[0],hip[1],bAnk[0],bAnk[1],12.5,12.5,-1)
   const sw=Math.cos(a)*5.5,fHand=[43-sw,19],bHand=[43+sw,20]
   const fElb=ik(sh[0],sh[1],fHand[0],fHand[1],8.4,8.4,1),bElb=ik(sh[0],sh[1],bHand[0],bHand[1],8.4,8.4,1)
   return {
    floor:56,
    machine:['M10 55H54M45 55V28H50'],
    machineCircles:[[46,47,6]],
    dynMachine:[pathLine([45,32],fHand),pathLine([45,32],bHand),pathLine([16,49],fAnk)],
    head:hd,back:[pathLine(hip,bKnee,bAnk),pathLine(sh,bElb,bHand)],
    body:[pathLine(hip,sh)],
    front:[pathLine(hip,fKnee,fAnk),pathLine(sh,fElb,fHand)]
   }
  }
 },
 battle_ropes:{
  label:'Battle Ropes',muscle:'Shoulders, Core & Cardio',equipment:'Battle Ropes',cat:'Cardio',dur:0.85,
  cue:'Drop into an athletic half-squat, brace your core, and whip alternating waves all the way down the ropes.',
  steps:['Stand in a sturdy quarter-squat gripping both rope ends with palms facing inward.','Pump arms rapidly up and down in alternating waves while keeping shoulders relaxed.','Brace your abs tightly to keep your torso still as continuous waves ripple forward.'],
  pose(p){
   const a=p*Math.PI*2,ank=[16,54],hip=[14,35],knee=ik(hip[0],hip[1],ank[0],ank[1],11.5,11.5,-1)
   const sh=[19,22.5],hd=[21,16.8]
   const fHand=[29,28+Math.sin(a)*6.5],bHand=[29,28-Math.sin(a)*6.5]
   const fElb=ik(sh[0],sh[1],fHand[0],fHand[1],7.8,7.8,1),bElb=ik(sh[0],sh[1],bHand[0],bHand[1],7.8,7.8,1)
   const r1='M'+R(fHand[0])+' '+R(fHand[1])+'Q37 '+R(28-Math.sin(a)*10)+' 45 '+R(34+Math.sin(a)*8)+'T58 53'
   const r2='M'+R(bHand[0])+' '+R(bHand[1])+'Q37 '+R(28+Math.sin(a)*10)+' 45 '+R(34-Math.sin(a)*8)+'T58 53'
   return {
    floor:56,
    cables:[r2],dynMachine:[r1],
    head:hd,back:[pathLine(sh,bElb,bHand)],body:[pathLine(hip,sh)],
    front:[pathLine(hip,knee,ank,[ank[0]+4,54]),pathLine(sh,fElb,fHand)]
   }
  }
 },
 back_extension:{
  label:'Back Extensions',muscle:'Lower Back & Glutes',equipment:'Hyperextension Bench',cat:'Machines',dur:2.1,
  cue:'Brace your core, hinge smoothly down from your hips, and lift only until your spine forms a straight line.',
  steps:['Hook heels snugly under the ankle pads with the hip pad positioned just below your hip crease.','Cross arms over chest and hinge smoothly downward with a flat back.','Squeeze glutes and lower back to rise back to a neutral straight body line—avoid over-arching.'],
  pose(p){
   const t=pingPong(p),ank=[15,51],hip=[33,36],knee=[24,43.5]
   const ang=lerp(-34,58,t),sh=pt(hip[0],hip[1],15.5,ang),hd=pt(sh[0],sh[1],5.5,ang+5)
   const hand=pt(sh[0],sh[1],4.5,ang+95)
   return {
    floor:56,
    machine:['M10 56H44M14 52L34 38M29 41V56M15 51V56'],
    head:hd,back:[],body:[pathLine(hip,sh)],
    front:[pathLine(ank,knee,hip),pathLine(sh,hand)]
   }
  }
 },
 assisted_pullup_machine:{
  label:'Assisted Pull-Up / Dip Machine',muscle:'Lats, Back & Arms',equipment:'Assisted Pull-Up Machine',cat:'Machines',dur:2.1,
  cue:'Rest knees smoothly on the counterweight pad and move cleanly through full range without bouncing.',
  steps:['Select counterweight assistance, step onto the side steps, and kneel centered on the assisted pad.','Pull smoothly upward (or press on dip handles) until chin clears the bar / arms lock out.','Lower slowly under full control to a comfortable stretch.'],
  pose(p){
   const t=pingPong(p),yOff=lerp(0,-9.5,t),stackY=lerp(28,39,t)
   const lHand=[25,11],rHand=[45,11],lSh=[29,25+yOff],rSh=[41,25+yOff],hd=[35,20+yOff]
   const lElb=ik(lSh[0],lSh[1],lHand[0],lHand[1],8.8,8.8,-1),rElb=ik(rSh[0],rSh[1],rHand[0],rHand[1],8.8,8.8,1)
   const hip=[35,37+yOff],padY=46+yOff
   return {
    floor:56,
    machine:['M9 56V9H51V56','M16 56V11'],
    stack:[10.5,stackY,4.5,9],
    cables:['M12.8 '+R(stackY)+'V11H22V'+R(padY)],
    dynMachine:['M25 '+R(padY)+'H45'],
    head:hd,back:[],body:[pathLine(lSh,rSh),pathLine([35,25+yOff],hip)],
    front:[pathLine(lSh,lElb,lHand),pathLine(rSh,rElb,rHand),pathLine([32,hip[1]],[31,padY]),pathLine([38,hip[1]],[39,padY])]
   }
  }
 },
 cable_face_pull:{
  label:'Cable Face Pull / Straight Arm Pulldown',muscle:'Rear Delts & Upper Back',equipment:'Cable Machine (Rope)',cat:'Cables',dur:1.9,
  cue:'Pull the rope directly toward your forehead while driving elbows high and squeezing shoulder blades.',
  steps:['Set the cable pulley at upper-chest or face height and grab the rope with thumbs pointing back.','Step back to create tension, then pull handles apart toward your temples with elbows high.','Pause briefly squeezing rear delts, then extend arms smoothly back forward.'],
  pose(p){
   const t=pingPong(p),stackY=lerp(39,28,t)
   const ank=[45,54],hip=[45,33],sh=[43.5,19.5],hd=[43,13.5]
   const hand=[lerp(28,41,t),lerp(18,16,t)],elb=ik(sh[0],sh[1],hand[0],hand[1],8.5,8.5,-1)
   return {
    floor:56,
    machine:['M10 56V10H20V56'],
    machineCircles:[[20,17,1.8]],
    stack:[11.5,stackY,5,9],
    cables:['M14 '+R(stackY)+'V17H20L'+R(hand[0])+' '+R(hand[1])],
    head:hd,back:[],body:[pathLine(hip,sh)],
    front:[pathLine(hip,[45,44],ank,[ank[0]-4,54]),pathLine(sh,elb,hand)]
   }
  }
 },
 ball_slam:{
  label:'Medicine Ball Slams',muscle:'Full Body Power & Core',equipment:'Slam Ball',cat:'Cardio',dur:1.6,
  cue:'Extend tall onto your toes with the ball overhead, then slam it forcefully down using your abs and hips.',
  steps:['Stand feet shoulder-width holding the slam ball firmly with both hands.','Reach tall overhead onto the balls of your feet, bracing your entire core.','Hinge forcefully and slam the ball straight down in front of your feet, then squat to gather it.'],
  pose(p){
   const t=pingPong(p),ank=[29,54],hip=[lerp(30,22,t),lerp(28,39,t)]
   const knee=ik(hip[0],hip[1],ank[0],ank[1],13,13,-1)
   const lean=lerp(-4,42,t),sh=pt(hip[0],hip[1],14.5,-90+lean),hd=pt(sh[0],sh[1],5.5,-90+lean*0.7)
   const hand=[lerp(31,41,t),lerp(8.5,48,t)],elb=ik(sh[0],sh[1],hand[0],hand[1],8.5,8.5,1)
   return {
    floor:55.5,
    ball:[hand[0]+1,Math.min(51.5,hand[1]+1.5),4.2],
    head:hd,back:[],body:[pathLine(hip,sh)],
    front:[pathLine(hip,knee,ank,[ank[0]+4.5,54]),pathLine(sh,elb,hand)]
   }
  }
 },
 burpee:{
  label:'Burpees',muscle:'Full Body HIIT & Cardio',equipment:'Bodyweight',cat:'Cardio',dur:1.8,
  cue:'Drop hands cleanly under shoulders, jump back to a tight plank, snap feet forward, and spring tall.',
  steps:['From standing, squat down and place both palms firmly on the floor.','Kick feet smoothly back into a tight straight plank without sagging hips.','Snap feet quickly back under hips and explode upward with hands reaching overhead.'],
  pose(p){
   const t=pingPong(p)
   if(t<0.5){
    const k=t*2,lift=Math.sin(Math.PI*(1-k))*4
    const hip=[32,lerp(32-lift,42,k)],sh=[lerp(32,37,k),lerp(19-lift,33,k)],hd=[sh[0]+1,sh[1]-5.5]
    const hand=[lerp(32,42,k),lerp(8-lift,52,k)],elb=ik(sh[0],sh[1],hand[0],hand[1],8.5,8.5,1)
    const ank=[lerp(32,26,k),lerp(53-lift,54,k)],knee=ik(hip[0],hip[1],ank[0],ank[1],12,12,-1)
    return {floor:55.5,head:hd,back:[],body:[pathLine(hip,sh)],front:[pathLine(hip,knee,ank),pathLine(sh,elb,hand)]}
   }else{
    const k=(t-0.5)*2,toe=[lerp(24,10,k),53.5],hand=[45,53.5]
    const ang=lerp(-40,-20,k),hip=pt(toe[0],toe[1],20,ang),sh=pt(toe[0],toe[1],36,ang),hd=pt(toe[0],toe[1],42,ang)
    const elb=ik(sh[0],sh[1],hand[0],hand[1],9,9,1)
    return {floor:55.5,head:hd,back:[],body:[pathLine(toe,hip,sh)],front:[pathLine(sh,elb,hand)]}
   }
  }
 },
 donkey_kick:{
  label:'Donkey Kick Backs / Clam Shell',muscle:'Glutes & Core',equipment:'Bodyweight',cat:'Bodyweight',dur:1.8,
  cue:'Keep your spine flat on all fours and drive one bent heel cleanly toward the ceiling using your glute.',
  steps:['Start in a strong tabletop position with hands under shoulders and knees under hips.','Keep your knee bent at 90° and press one heel smoothly toward the ceiling without arching your back.','Squeeze your glute at the top, then lower slowly with control.'],
  pose(p){
   const t=pingPong(p),sh=[42,37],hd=[49,35.5],hand=[42,54],hip=[24,38],sKnee=[24,54],sAnk=[14,54]
   const ang=lerp(95,182,t),kKnee=pt(hip[0],hip[1],11.5,ang),kAnk=pt(kKnee[0],kKnee[1],10.5,ang-85)
   return {
    floor:55.5,head:hd,
    back:[pathLine(hip,sKnee,sAnk)],
    body:[pathLine(hip,sh)],
    front:[pathLine(hip,kKnee,kAnk),pathLine(sh,[42,45.5],hand)]
   }
  }
 },
 generic:{
  label:'Strength Rep',muscle:'Full Body',equipment:'Dumbbells',cat:'Free Weights',dur:2.0,
  cue:'Control both the lifting and lowering phase with steady breathing and braced posture.',
  steps:['Set a balanced stance with core braced and shoulders down.','Lift smoothly through full range of motion while exhaling.','Lower with control to the starting position without rushing.'],
  pose(p){
   const t=pingPong(p),lSh=[25,24],rSh=[39,24],hd=[32,17.5],hip=[32,37]
   const lHand=[lerp(20,25.5,t),lerp(35,17,t)],rHand=[lerp(44,38.5,t),lerp(35,17,t)]
   const lElb=ik(lSh[0],lSh[1],lHand[0],lHand[1],8.4,8.4,-1),rElb=ik(rSh[0],rSh[1],rHand[0],rHand[1],8.4,8.4,1)
   return {floor:55.5,head:hd,back:[],body:[pathLine(lSh,rSh),pathLine([32,24],hip)],front:[pathLine([29.5,37],[27,46],[25.5,54]),pathLine([34.5,37],[37,46],[38.5,54]),pathLine(lSh,lElb,lHand),pathLine(rSh,rElb,rHand)],weights:[[lHand[0],lHand[1],3.4],[rHand[0],rHand[1],3.4]]}
  }
 }
}

const EXERCISE_KEYS=Object.keys(EXERCISES)

/* Smart fallback matcher for custom user-typed names */
const AUTO_RULES=[
 [/ab\s*crunch\s*machine/,'ab_crunch_machine'],
 [/ab\s*roll/,'ab_roller'],
 [/air\s*bike|upright\s*bike|\bbike\b|\bcycle\b/,'air_bike'],
 [/elliptical|cross\s*trainer/,'elliptical'],
 [/battle\s*rope/,'battle_ropes'],
 [/back\s*ext/,'back_extension'],
 [/assisted.*(pull|chin|dip)\s*machine/,'assisted_pullup_machine'],
 [/face\s*pull|straight\s*arm\s*lat|cable\s*pull\s*through/,'cable_face_pull'],
 [/ball\s*slam/,'ball_slam'],
 [/burpee/,'burpee'],
 [/donkey\s*kick|clam\s*shell/,'donkey_kick'],
 [/lat\s*pulldown|lat\s*machine/,'lat_pulldown'],
 [/seated.*row|cable\s*row/,'seated_cable_row'],
 [/leg\s*press/,'leg_press'],
 [/leg\s*ext/,'leg_extension'],
 [/seated.*leg\s*curl/,'leg_curl_seated'],
 [/leg\s*curl|hamstring\s*curl/,'leg_curl_lying'],
 [/chest\s*press\s*machine|plate\s*loaded\s*chest/,'chest_press_machine'],
 [/pec\s*fly/,'pec_fly_machine'],
 [/rear\s*delt\s*machine/,'rear_delt_machine'],
 [/machine.*shoulder\s*press/,'shoulder_press_machine'],
 [/hip\s*abduct|hip\s*adduct/,'hip_abduction'],
 [/smith\s*machine|decline\s*smith/,'smith_bench'],
 [/pushdown|cable.*tricep/,'cable_pushdown'],
 [/cable\s*fly|cable.*rotat/,'cable_fly'],
 [/cable\s*crunch/,'cable_crunch'],
 [/cable\s*kickback|cable\s*hip\s*abduct/,'cable_kickback'],
 [/cable.*curl/,'cable_curl'],
 [/tricep.*machine|seated\s*dip\s*machine/,'tricep_ext_machine'],
 [/belt\s*squat/,'belt_squat'],
 [/rowing|500m\s*row/,'rowing_erg'],
 [/ski\s*erg/,'ski_erg'],
 [/treadmill/,'treadmill'],
 [/recumbent\s*bike/,'recumbent_bike'],
 [/stair/,'stair_climber'],
 [/sled\s*push|s\s*drive/,'sled_push'],
 [/foam\s*roller/,'foam_roller'],
 [/trx/,'trx'],
 [/swiss\s*ball.*(pull|push|plank|roll|row)/,'swiss_ball_pullin'],
 [/swiss\s*ball/,'swiss_ball'],
 [/heavy\s*bag|ceiling\s*bag|punch|boxing/,'heavy_bag'],
 [/wall\s*ball/,'wall_ball'],
 [/preacher|spider\s*curl/,'preacher_curl'],
 [/wrist\s*curl|wrist\s*roller|plate\s*pinch/,'wrist_curl'],
 [/skull|lying.*tricep|overhead.*tricep|decline.*tricep/,'skull_crusher'],
 [/kickback/,'tricep_kickback'],
 [/clean|snatch|jerk|thruster/,'olympic_lift'],
 [/swing|halo|turkish|windmill/,'kb_swing'],
 [/hanging.*(knee|leg|pike)|parallel\s*bars|dead\s*hang/,'hanging_leg_raise'],
 [/mountain\s*climb|bear\s*crawl|crawl\s*out/,'mountain_climber'],
 [/wood\s*chop|pallof|torso\s*rot|twist|around\s*the\s*world/,'wood_chop'],
 [/side\s*plank|side\s*bridge|side\s*jackknife/,'side_plank'],
 [/neck\s*resist/,'neck_ext'],
 [/calf\s*raise/,'calf_raise'],
 [/shrug|farmers\s*walk/,'shrug'],
 [/lateral\s*raise|front\s*raise|front\s*delt|deltoid\s*raise|reverse\s*fly|rear\s*delt|shoulder\s*raise|side\s*raise|back\s*fly|iron\s*cross|external\s*rotat/,'lateral_raise'],
 [/squat/,'squat'],
 [/push[\s-]*up/,'pushup'],
 [/bridge|hip\s*thrust|hip\s*lift|hip\s*ext|pelvic/,'bridge'],
 [/lunge|step\s*up/,'lunge'],
 [/pull[\s-]*up|chin[\s-]*up/,'pullup'],
 [/deadlift|rdl|rack\s*pull|good\s*morning|hinge/,'deadlift'],
 [/row/,'row'],
 [/bench|floor\s*press|flye|pullover|pin\s*press|neck\s*press|chest\s*press/,'bench'],
 [/press/,'press'],
 [/curl/,'curl'],
 [/dip/,'dip'],
 [/plank|hollow|superman|dead\s*bug/,'plank'],
 [/crunch|sit[\s-]*up|leg\s*raise|leg\s*pull|scissor|toe\s*touch|pilates|bicycle|heel\s*touch/,'crunch'],
 [/jump|skip|hop|fast\s*feet|man\s*maker|agility\s*ladder|butt\s*kick/,'jump'],
 [/run|walk|march|high\s*knee|band\s*walk|leg\s*through/,'cardio'],
 [/stretch|rest|circle|disloc|cat|hug|balance|crossover|child/,'stretch']
]

function matchExerciseType(name,override){
 if(override&&EXERCISES[override])return override
 if(typeof CATALOG_MAP!=='undefined'&&name){
  const item=CATALOG_MAP[name.toLowerCase()]
  if(item&&EXERCISES[item.rig])return item.rig
 }
 const s=(name||'').toLowerCase()
 for(const [rx,k] of AUTO_RULES){if(rx.test(s))return k}
 return 'generic'
}

/* ============================================================================
   REALISTIC ANATOMICAL HUMAN SYNTHESIZER & 30FPS VIEWPORT-CULLED ANIMATOR
   ============================================================================ */
const UNILATERAL_RIGS=new Set(['side_plank','cable_kickback','donkey_kick','foam_roller','neck_ext','wood_chop'])

function parsePoly(d){
 const nums=(d.match(/-?\d+(\.\d+)?/g)||[]).map(Number)
 const pts=[]
 for(let i=0;i+1<nums.length;i+=2)pts.push([nums[i],nums[i+1]])
 return pts
}
const dist2=(a,b)=>(a[0]-b[0])*(a[0]-b[0])+(a[1]-b[1])*(a[1]-b[1])
const lerpPt=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]
function normVec(dx,dy,fx=0,fy=-1){
 const l=Math.hypot(dx,dy)
 return l>0.001?[dx/l,dy/l]:[fx,fy]
}
function addVec(p,v,s){return [p[0]+v[0]*s,p[1]+v[1]*s]}

/* Organic tapered muscle/limb capsule between joints a -> b with optional mid-belly contour */
function limbPath(a,b,r1,r2,bulgeL=0,bulgeR=0){
 const dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy)
 if(L<0.12){
  const r=Math.max(r1,r2)
  return 'M'+R(a[0]-r)+' '+R(a[1])+'A'+R(r)+' '+R(r)+' 0 1 0 '+R(a[0]+r)+' '+R(a[1])+'A'+R(r)+' '+R(r)+' 0 1 0 '+R(a[0]-r)+' '+R(a[1])+'Z'
 }
 const ux=dx/L,uy=dy/L,nx=-uy,ny=ux
 const aL=[a[0]+nx*r1,a[1]+ny*r1],aR=[a[0]-nx*r1,a[1]-ny*r1]
 const bL=[b[0]+nx*r2,b[1]+ny*r2],bR=[b[0]-nx*r2,b[1]-ny*r2]
 const mid=lerpPt(a,b,0.38),mr=r1*0.62+r2*0.38
 const mL=[mid[0]+nx*(mr+bulgeL),mid[1]+ny*(mr+bulgeL)]
 const mR=[mid[0]-nx*(mr+bulgeR),mid[1]-ny*(mr+bulgeR)]
 const bCap=[b[0]+ux*r2*1.05,b[1]+uy*r2*1.05]
 const bCL=[b[0]+ux*r2*0.95+nx*r2*0.72,b[1]+uy*r2*0.95+ny*r2*0.72]
 const bCR=[b[0]+ux*r2*0.95-nx*r2*0.72,b[1]+uy*r2*0.95-ny*r2*0.72]
 const aCap=[a[0]-ux*r1*1.05,a[1]-uy*r1*1.05]
 const aCL=[a[0]-ux*r1*0.95+nx*r1*0.72,a[1]-uy*r1*0.95+ny*r1*0.72]
 const aCR=[a[0]-ux*r1*0.95-nx*r1*0.72,a[1]-uy*r1*0.95-ny*r1*0.72]
 return 'M'+R(aL[0])+' '+R(aL[1])
  +'Q'+R(mL[0])+' '+R(mL[1])+' '+R(bL[0])+' '+R(bL[1])
  +'Q'+R(bCL[0])+' '+R(bCL[1])+' '+R(bCap[0])+' '+R(bCap[1])
  +'Q'+R(bCR[0])+' '+R(bCR[1])+' '+R(bR[0])+' '+R(bR[1])
  +'Q'+R(mR[0])+' '+R(mR[1])+' '+R(aR[0])+' '+R(aR[1])
  +'Q'+R(aCR[0])+' '+R(aCR[1])+' '+R(aCap[0])+' '+R(aCap[1])
  +'Q'+R(aCL[0])+' '+R(aCL[1])+' '+R(aL[0])+' '+R(aL[1])+'Z'
}

function circlePath(p,r){
 return 'M'+R(p[0]-r)+' '+R(p[1])+'A'+R(r)+' '+R(r)+' 0 1 0 '+R(p[0]+r)+' '+R(p[1])+'A'+R(r)+' '+R(r)+' 0 1 0 '+R(p[0]-r)+' '+R(p[1])+'Z'
}

function sneakerPaths(ank,toe,knee,fVec,isFront){
 let fd
 if(toe&&Math.hypot(toe[0]-ank[0],toe[1]-ank[1])>0.5){
  fd=normVec(toe[0]-ank[0],toe[1]-ank[1],1,0)
 }else if(isFront){
  fd=normVec(ank[0]-32,1.2,0.5,0.8)
 }else{
  const shin=normVec(ank[0]-knee[0],ank[1]-knee[1],0,1)
  const p1=[-shin[1],shin[0]],p2=[shin[1],-shin[0]]
  fd=(p1[0]*fVec[0]+p1[1]*fVec[1])>=(p2[0]*fVec[0]+p2[1]*fVec[1])?p1:p2
 }
 const shinDir=normVec(ank[0]-knee[0],ank[1]-knee[1],0,1)
 // Down direction points along shin (toward sole)
 const dn=shinDir
 const heel=addVec(ank,fd,-1.45)
 const heelBot=addVec(heel,dn,1.45)
 const toeTip=addVec(ank,fd,3.45)
 const toeBot=addVec(toeTip,dn,1.45)
 const vamp=addVec(addVec(ank,fd,1.45),dn,-0.35)
 const collar=addVec(addVec(ank,fd,-0.7),dn,-0.8)
 const shoe='M'+R(collar[0])+' '+R(collar[1])
  +'L'+R(vamp[0])+' '+R(vamp[1])
  +'Q'+R(toeTip[0]+fd[0]*0.6)+' '+R(toeTip[1]+fd[1]*0.6)+' '+R(toeBot[0])+' '+R(toeBot[1])
  +'L'+R(heelBot[0])+' '+R(heelBot[1])
  +'Q'+R(heel[0]-fd[0]*0.5)+' '+R(heel[1]-fd[1]*0.5)+' '+R(collar[0])+' '+R(collar[1])+'Z'
 const sole='M'+R(heelBot[0])+' '+R(heelBot[1])+'L'+R(toeBot[0])+' '+R(toeBot[1])
 return {shoe,sole}
}

function buildSideTorso(sh,hip,fVec){
 const u=normVec(hip[0]-sh[0],hip[1]-sh[1],0,1)
 const L=Math.max(6,Math.hypot(hip[0]-sh[0],hip[1]-sh[1]))
 const pTop=addVec(sh,u,-1.4)
 const pChest=addVec(sh,u,L*0.26)
 const pWaist=addVec(sh,u,L*0.70)
 const pHip=addVec(sh,u,L*0.96)
 const pPelv=addVec(sh,u,L*1.12)

 const shF=addVec(pTop,fVec,2.3),shB=addVec(pTop,fVec,-2.2)
 const chF=addVec(pChest,fVec,3.4),chB=addVec(pChest,fVec,-2.65)
 const wF=addVec(pWaist,fVec,2.35),wB=addVec(pWaist,fVec,-2.15)
 const hF=addVec(pHip,fVec,2.55),hB=addVec(pHip,fVec,-3.15)
 const plF=addVec(pPelv,fVec,1.8),plB=addVec(pPelv,fVec,-2.2)

 const shirt='M'+R(shF[0])+' '+R(shF[1])
  +'Q'+R(chF[0])+' '+R(chF[1])+' '+R(wF[0])+' '+R(wF[1])
  +'L'+R(wB[0])+' '+R(wB[1])
  +'Q'+R(chB[0])+' '+R(chB[1])+' '+R(shB[0])+' '+R(shB[1])
  +'Q'+R(sh[0]-u[0]*2.2)+' '+R(sh[1]-u[1]*2.2)+' '+R(shF[0])+' '+R(shF[1])+'Z'

 const shorts='M'+R(wF[0])+' '+R(wF[1])
  +'Q'+R(hF[0])+' '+R(hF[1])+' '+R(plF[0])+' '+R(plF[1])
  +'L'+R(plB[0])+' '+R(plB[1])
  +'Q'+R(hB[0])+' '+R(hB[1])+' '+R(wB[0])+' '+R(wB[1])+'Z'

 const trim='M'+R(addVec(sh,u,L*0.66)[0]+fVec[0]*2.3)+' '+R(addVec(sh,u,L*0.66)[1]+fVec[1]*2.3)
  +'L'+R(addVec(sh,u,L*0.66)[0]-fVec[0]*2.15)+' '+R(addVec(sh,u,L*0.66)[1]-fVec[1]*2.15)
 return {shirt,shorts,trim}
}

function buildFrontTorso(lSh,rSh,sh,hip){
 const u=normVec(hip[0]-sh[0],hip[1]-sh[1],0,1)
 const L=Math.max(6,Math.hypot(hip[0]-sh[0],hip[1]-sh[1]))
 const rVec=normVec(rSh[0]-lSh[0],rSh[1]-lSh[1],1,0)
 const sw=Math.max(4.6,Math.hypot(rSh[0]-lSh[0],rSh[1]-lSh[1])*0.56)
 const ww=sw*0.62,hw=sw*0.72

 const topL=addVec(addVec(sh,u,-1.4),rVec,-sw)
 const topR=addVec(addVec(sh,u,-1.4),rVec,sw)
 const chL=addVec(addVec(sh,u,L*0.28),rVec,-sw*0.92)
 const chR=addVec(addVec(sh,u,L*0.28),rVec,sw*0.92)
 const wL=addVec(addVec(sh,u,L*0.72),rVec,-ww)
 const wR=addVec(addVec(sh,u,L*0.72),rVec,ww)
 const hL=addVec(addVec(sh,u,L*1.04),rVec,-hw)
 const hR=addVec(addVec(sh,u,L*1.04),rVec,hw)
 const cr=addVec(sh,u,L*1.16)

 const shirt='M'+R(topL[0])+' '+R(topL[1])
  +'Q'+R(sh[0]-u[0]*2)+' '+R(sh[1]-u[1]*2)+' '+R(topR[0])+' '+R(topR[1])
  +'Q'+R(chR[0])+' '+R(chR[1])+' '+R(wR[0])+' '+R(wR[1])
  +'L'+R(wL[0])+' '+R(wL[1])
  +'Q'+R(chL[0])+' '+R(chL[1])+' '+R(topL[0])+' '+R(topL[1])+'Z'

 const shorts='M'+R(wL[0])+' '+R(wL[1])
  +'L'+R(wR[0])+' '+R(wR[1])
  +'Q'+R(hR[0])+' '+R(hR[1])+' '+R(addVec(cr,rVec,hw*0.65)[0])+' '+R(addVec(cr,rVec,hw*0.65)[1])
  +'L'+R(cr[0])+' '+R(cr[1])
  +'L'+R(addVec(cr,rVec,-hw*0.65)[0])+' '+R(addVec(cr,rVec,-hw*0.65)[1])
  +'Q'+R(hL[0])+' '+R(hL[1])+' '+R(wL[0])+' '+R(wL[1])+'Z'

 const neckCol=addVec(sh,u,1.2)
 const trim='M'+R(addVec(sh,rVec,-2.1)[0])+' '+R(addVec(sh,rVec,-2.1)[1])
  +'Q'+R(neckCol[0])+' '+R(neckCol[1])+' '+R(addVec(sh,rVec,2.1)[0])+' '+R(addVec(sh,rVec,2.1)[1])
  +'M'+R(wL[0])+' '+R(wL[1])+'L'+R(wR[0])+' '+R(wR[1])
 return {shirt,shorts,trim}
}

function buildMuscleGlow(info,muscleStr){
 const m=(muscleStr||'').toLowerCase()
 const paths=[]
 const {sh,hip,fVec,isFront,lSh,rSh,arms,legs}=info
 const u=normVec(hip[0]-sh[0],hip[1]-sh[1],0,1)
 const L=Math.max(6,Math.hypot(hip[0]-sh[0],hip[1]-sh[1]))

 const wantChest=/chest|pec/.test(m)
 const wantBack=/back|lat|trap|rhomb|rear/.test(m)
 const wantSh=/shoulder|delt|trap|neck/.test(m)
 const wantBi=/bicep|arm/.test(m)
 const wantTri=/tricep/.test(m)
 const wantFore=/forearm|wrist/.test(m)
 const wantAbs=/abs|core|oblique/.test(m)
 const wantQuad=/quad|leg|thigh|full\s*body|cardio/.test(m)
 const wantHam=/hamstring|posterior/.test(m)
 const wantGlute=/glute|hip/.test(m)
 const wantCalf=/calf|calves/.test(m)

 if(wantChest){
  if(isFront){
   const rVec=normVec(rSh[0]-lSh[0],rSh[1]-lSh[1],1,0)
   const c=addVec(sh,u,L*0.26)
   paths.push(circlePath(addVec(c,rVec,-2.1),2.1),circlePath(addVec(c,rVec,2.1),2.1))
  }else{
   paths.push(limbPath(addVec(addVec(sh,u,L*0.14),fVec,1.5),addVec(addVec(sh,u,L*0.42),fVec,1.7),1.6,1.3))
  }
 }
 if(wantBack){
  if(isFront){
   const rVec=normVec(rSh[0]-lSh[0],rSh[1]-lSh[1],1,0)
   paths.push(limbPath(addVec(addVec(sh,u,L*0.16),rVec,-3.4),addVec(addVec(sh,u,L*0.56),rVec,-2.4),1.4,1.1))
   paths.push(limbPath(addVec(addVec(sh,u,L*0.16),rVec,3.4),addVec(addVec(sh,u,L*0.56),rVec,2.4),1.4,1.1))
  }else{
   paths.push(limbPath(addVec(addVec(sh,u,L*0.14),fVec,-1.5),addVec(addVec(sh,u,L*0.58),fVec,-1.3),1.7,1.3))
  }
 }
 if(wantAbs){
  if(isFront){
   paths.push(limbPath(addVec(sh,u,L*0.38),addVec(sh,u,L*0.76),1.9,1.6))
  }else{
   paths.push(limbPath(addVec(addVec(sh,u,L*0.42),fVec,1.5),addVec(addVec(sh,u,L*0.78),fVec,1.4),1.4,1.3))
  }
 }
 if(wantSh){
  if(isFront){paths.push(circlePath(lSh,2.3),circlePath(rSh,2.3))}
  else{paths.push(circlePath(sh,2.5))}
 }
 if(wantBi||wantTri){
  arms.forEach(a=>{
   if(a.length>=2){
    const p1=lerpPt(a[0],a[1],0.26),p2=lerpPt(a[0],a[1],0.78)
    paths.push(limbPath(p1,p2,1.5,1.25))
   }
  })
 }
 if(wantFore){
  arms.forEach(a=>{
   if(a.length>=3){
    paths.push(limbPath(lerpPt(a[1],a[2],0.15),lerpPt(a[1],a[2],0.75),1.3,0.95))
   }
  })
 }
 if(wantGlute){
  if(isFront){paths.push(circlePath(addVec(hip,u,0.6),3.1))}
  else{paths.push(circlePath(addVec(hip,fVec,-1.6),2.6))}
 }
 if(wantQuad||wantHam){
  legs.forEach(lg=>{
   if(lg.length>=2){
    const p1=lerpPt(lg[0],lg[1],0.25),p2=lerpPt(lg[0],lg[1],0.82)
    paths.push(limbPath(p1,p2,2.05,1.45))
   }
  })
 }
 if(wantCalf){
  legs.forEach(lg=>{
   if(lg.length>=3){
    paths.push(limbPath(lerpPt(lg[1],lg[2],0.15),lerpPt(lg[1],lg[2],0.68),1.65,1.15))
   }
  })
 }
 return paths.join('')
}

/* Convert any kinematic pose from EXERCISES[type] into anatomical SVG geometry */
function synthesizeHuman(pose,spec,type,phase){
 const hd=pose.head||[32,18]
 const bodyPts=(pose.body||[]).map(parsePoly).filter(a=>a.length>=2)
 const frontPts=(pose.front||[]).map(parsePoly).filter(a=>a.length>=2)
 const backPts=(pose.back||[]).map(parsePoly).filter(a=>a.length>=2)

 let isFront=false,lSh=null,rSh=null,sh=[32,26],hip=[32,40],plankLeg=null
 if(bodyPts.length>=2&&bodyPts[0].length===2&&bodyPts[1].length===2){
  isFront=true
  lSh=bodyPts[0][0];rSh=bodyPts[0][1]
  if(lSh[0]>rSh[0]){const tmp=lSh;lSh=rSh;rSh=tmp}
  const b1=bodyPts[1]
  if(dist2(b1[0],hd)<=dist2(b1[1],hd)){sh=b1[0];hip=b1[1]}else{sh=b1[1];hip=b1[0]}
 }else if(bodyPts.length>=1){
  const b0=bodyPts[0]
  if(b0.length>=3){
   // Plank / Pushup / TRX / Burpee: 3-point chain [sh, hip, ank] or [ank, hip, sh]
   if(dist2(b0[0],hd)<=dist2(b0[b0.length-1],hd)){
    sh=b0[0];hip=b0[1];plankLeg=[b0[1],lerpPt(b0[1],b0[2],0.5),b0[2]]
   }else{
    sh=b0[b0.length-1];hip=b0[1];plankLeg=[b0[1],lerpPt(b0[1],b0[0],0.5),b0[0]]
   }
  }else{
   if(dist2(b0[0],hd)<=dist2(b0[1],hd)){sh=b0[0];hip=b0[1]}else{sh=b0[1];hip=b0[0]}
  }
 }

 // Classify limbs (arm vs leg) by whether first joint is nearer shoulder or hip
 const classify=chains=>{
  const arms=[],legs=[]
  chains.forEach(c=>{
   const dS=isFront?Math.min(dist2(c[0],sh),dist2(c[0],lSh),dist2(c[0],rSh)):dist2(c[0],sh)
   const dH=dist2(c[0],hip)
   if(dS<=dH)arms.push(c)
   else legs.push(c)
  })
  return {arms,legs}
 }
 const fr=classify(frontPts)
 const bk=classify(backPts)
 if(plankLeg)fr.legs.unshift(plankLeg)

 // Determine side-view facing perpendicular vector fVec (points toward chest / front of body)
 const u=normVec(hip[0]-sh[0],hip[1]-sh[1],0,1)
 const midT=lerpPt(sh,hip,0.5)
 let fVec=[1,0]
 if(!isFront){
  const p1=[-u[1],u[0]],p2=[u[1],-u[0]]
  // Average of knees, elbows, and hands reliably indicates which side is the front of the body
  let rx=0,ry=0,cnt=0
  fr.arms.forEach(a=>{const p=a[a.length-1];rx+=p[0]-midT[0];ry+=p[1]-midT[1];cnt++})
  fr.legs.forEach(l=>{if(l.length>=2){rx+=(l[1][0]-midT[0])*1.2;ry+=(l[1][1]-midT[1])*1.2;cnt+=1.2}})
  if(cnt>0){
   const dot1=rx*p1[0]+ry*p1[1],dot2=rx*p2[0]+ry*p2[1]
   fVec=dot1>=dot2?p1:p2
  }else{
   fVec=p1[0]>=0?p1:p2
  }
 }

 // Auto-synthesize subtle depth-offset far-side limbs for bilateral side-view rigs without explicit back limbs
 const bkArms=bk.arms.slice(),bkLegs=bk.legs.slice()
 if(!isFront&&!bkArms.length&&!bkLegs.length&&!UNILATERAL_RIGS.has(type)){
  const ox=fVec[0]>=0?-1.6:1.6,oy=-0.85
  const shift=c=>c.map(p=>[p[0]+ox,p[1]+oy])
  if(fr.legs.length===1)bkLegs.push(shift(fr.legs[0]))
  if(fr.arms.length===1)bkArms.push(shift(fr.arms[0]))
 }

 const buildLimbLayers=(arms,legs)=>{
  let shorts='',skin='',sleeve='',shoe='',sole=''
  legs.forEach(lg=>{
   if(lg.length>=2){
    const thighEnd=lerpPt(lg[0],lg[1],0.56)
    shorts+=limbPath(lg[0],thighEnd,2.95,2.45,0.2,0.1)
    skin+=limbPath(lerpPt(lg[0],lg[1],0.45),lg[1],2.45,1.85,0.2,0.1)
   }
   if(lg.length>=3){
    // Calf muscle curve
    skin+=limbPath(lg[1],lg[2],1.85,1.08,0.1,0.45)
    const sn=sneakerPaths(lg[2],lg[3]||null,lg[1],fVec,isFront)
    shoe+=sn.shoe;sole+=sn.sole
   }
  })
  arms.forEach(ar=>{
   if(ar.length>=2){
    const slEnd=lerpPt(ar[0],ar[1],0.34)
    sleeve+=limbPath(ar[0],slEnd,2.25,1.95,0.1,0.1)
    skin+=limbPath(lerpPt(ar[0],ar[1],0.22),ar[1],1.95,1.5,0.25,0.12)
   }
   if(ar.length>=3){
    skin+=limbPath(ar[1],ar[2],1.5,0.98,0.12,0.08)
    skin+=circlePath(ar[2],1.38) // anatomical hand/fist
   }else if(ar.length===2){
    skin+=circlePath(ar[1],1.38)
   }
  })
  return {shorts,skin,sleeve,shoe,sole}
 }

 const bkL=buildLimbLayers(bkArms,bkLegs)
 const frL=buildLimbLayers(fr.arms,fr.legs)
 const torso=isFront?buildFrontTorso(lSh,rSh,sh,hip):buildSideTorso(sh,hip,fVec)
 const neck=limbPath(sh,lerpPt(sh,hd,0.78),1.6,1.35)

 // Head transform: aligns local head (+y = down toward torso, +x = facing direction in side view)
 const up=normVec(hd[0]-sh[0],hd[1]-sh[1],0,-1)
 const headDeg=Math.atan2(up[1],up[0])*180/Math.PI+90
 let headFlip=1
 if(!isFront){
  // Local +x after rotating by headDeg is [cos(headDeg), sin(headDeg)] = [-up[1], up[0]]
  const localRight=[-up[1],up[0]]
  headFlip=(localRight[0]*fVec[0]+localRight[1]*fVec[1])>=0?1:-1
 }
 const headTx='translate('+R(hd[0])+' '+R(hd[1])+') rotate('+R(headDeg)+')'+(isFront?'':' scale('+headFlip+' 1)')

 // Ground contact shadow under lowest human point
 let minX=99,maxX=-99
 const track=p=>{if(p[0]<minX)minX=p[0];if(p[0]>maxX)maxX=p[0]}
 track(sh);track(hip);track(hd)
 fr.legs.forEach(l=>l.forEach(track))
 fr.arms.forEach(a=>a.forEach(track))
 const shCx=minX<maxX?(minX+maxX)*0.5:32
 const shRx=minX<maxX?Math.min(20,Math.max(8,(maxX-minX)*0.48)):12

 const intensity=pingPong(phase)
 const muscleGlow=buildMuscleGlow({sh,hip,fVec,isFront,lSh,rSh,arms:fr.arms,legs:fr.legs},spec.muscle)

 return {
  isFront,
  shadow:[shCx,pose.floor||56,shRx,2.0],
  bkShorts:bkL.shorts,bkSkin:bkL.skin,bkSleeve:bkL.sleeve,bkShoe:bkL.shoe,bkSole:bkL.sole,
  neck,
  torsoShirt:torso.shirt,torsoShorts:torso.shorts,torsoTrim:torso.trim,
  headTx,
  frShorts:frL.shorts,frSkin:frL.skin,frSleeve:frL.sleeve,frShoe:frL.shoe,frSole:frL.sole,
  muscleGlow,
  muscleOp:R(0.24+0.64*intensity)
 }
}

function renderExerciseSVG(type,opts={}){
 const dark=!!opts.dark,speed=opts.speed||1,paused=!!opts.paused
 const live=opts.live!==false&&!paused
 const spec=EXERCISES[type]||EXERCISES.generic
 const initP=live?0:0.42
 const pose=spec.pose(initP)
 const hu=synthesizeHuman(pose,spec,type,initP)

 const pal=dark
  ?{
    floor:'#ffffff22',shadow:'#07100c',
    machineOuter:'#3d5649',machineInner:'#789987',
    cable:'#c1fa76b8',equip:'#9ae652',equipDark:'#355c25',ballFill:'#87d65336',accent:'#c1fa76',
    skin:'#f0c1a2',skinEdge:'#b98160',bkSkin:'#c79273',
    hair:'#1b2220',hairHi:'#394842',eye:'#1b2220',
    shirt:'#2c6d51',shirtHi:'#4da37c',bkShirt:'#1f4d39',
    shorts:'#22302b',bkShorts:'#18221f',
    shoe:'#eef3ea',bkShoe:'#9fb0a4',sole:'#c1fa76',
    glow:'#ff6442'
   }
  :{
    floor:'#c9d4c0',shadow:'#192b23',
    machineOuter:'#6a7f73',machineInner:'#a2b4a8',
    cable:'#4a892a',equip:'#589d2f',equipDark:'#27471b',ballFill:'#67ad3828',accent:'#5a9e31',
    skin:'#e8b695',skinEdge:'#ba8160',bkSkin:'#c69274',
    hair:'#232b27',hairHi:'#45534c',eye:'#1e2723',
    shirt:'#1f3f33',shirtHi:'#3b6e59',bkShirt:'#162e25',
    shorts:'#2c373b',bkShorts:'#1e2629',
    shoe:'#ffffff',bkShoe:'#b9c4bc',sole:'#6eb83b',
    glow:'#ff5533'
   }

 let out='<svg class="ex-svg" data-ex="'+type+'" data-speed="'+speed+'" data-live="'+(live?1:0)+'" data-dark="'+(dark?1:0)+'" viewBox="0 0 64 64" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'

 // Floor & soft ground shadow
 if(pose.floor){
  out+='<line x1="4" y1="'+pose.floor+'" x2="60" y2="'+pose.floor+'" stroke="'+pal.floor+'" stroke-width="1.8"/>'
  out+='<ellipse data-p="shadow" cx="'+R(hu.shadow[0])+'" cy="'+R(hu.shadow[1])+'" rx="'+R(hu.shadow[2])+'" ry="'+R(hu.shadow[3])+'" fill="'+pal.shadow+'" opacity="'+(dark?'0.35':'0.12')+'"/>'
 }

 // Static gym machine frames (dual-pass metallic steel bevel)
 ;(pose.machine||[]).forEach(d=>{
  out+='<path d="'+d+'" stroke="'+pal.machineOuter+'" stroke-width="3.2"/>'
  out+='<path d="'+d+'" stroke="'+pal.machineInner+'" stroke-width="1.3"/>'
 })
 ;(pose.machineCircles||[]).forEach(c=>{
  out+='<circle cx="'+c[0]+'" cy="'+c[1]+'" r="'+c[2]+'" fill="'+pal.machineOuter+'" stroke="'+pal.machineInner+'" stroke-width="1.2"/>'
  out+='<circle cx="'+c[0]+'" cy="'+c[1]+'" r="0.7" fill="'+pal.equip+'"/>'
 })

 // Weight stack with individual plate lines
 if(pose.stack){
  const [sx,sy,sw,sh]=pose.stack
  out+='<g data-p="stackGrp" transform="translate('+R(sx)+' '+R(sy)+')">'
   +'<rect x="0" y="0" width="'+R(sw)+'" height="'+R(sh)+'" rx="1.2" fill="'+pal.equipDark+'" stroke="'+pal.equip+'" stroke-width="0.9"/>'
   +'<path d="M0.7 '+R(sh*0.33)+'H'+R(sw-0.7)+'M0.7 '+R(sh*0.66)+'H'+R(sw-0.7)+'" stroke="'+pal.equip+'" stroke-width="0.8" opacity=".85"/>'
   +'</g>'
 }
 ;(pose.cables||[]).forEach((d,i)=>{out+='<path data-p="cab:'+i+'" d="'+d+'" stroke="'+pal.cable+'" stroke-width="1.4"/>'})
 if(pose.ball)out+='<circle data-p="ball" cx="'+R(pose.ball[0])+'" cy="'+R(pose.ball[1])+'" r="'+R(pose.ball[2])+'" fill="'+pal.ballFill+'" stroke="'+pal.equip+'" stroke-width="2.0"/>'
 ;(pose.dynMachine||[]).forEach((d,i)=>{out+='<path data-p="dm:'+i+'" d="'+d+'" stroke="'+pal.equip+'" stroke-width="2.6"/>'})

 // Back (far-side) human limbs for 3D depth
 out+='<path data-p="bkShorts" d="'+hu.bkShorts+'" fill="'+pal.bkShorts+'"/>'
 out+='<path data-p="bkSkin" d="'+hu.bkSkin+'" fill="'+pal.bkSkin+'"/>'
 out+='<path data-p="bkSleeve" d="'+hu.bkSleeve+'" fill="'+pal.bkShirt+'"/>'
 out+='<path data-p="bkShoe" d="'+hu.bkShoe+'" fill="'+pal.bkShoe+'"/>'
 out+='<path data-p="bkSole" d="'+hu.bkSole+'" stroke="'+pal.sole+'" stroke-width="1.1" opacity=".7"/>'

 // Neck & Sculpted Athletic Torso
 out+='<path data-p="neck" d="'+hu.neck+'" fill="'+pal.skin+'"/>'
 out+='<path data-p="torsoShorts" d="'+hu.torsoShorts+'" fill="'+pal.shorts+'"/>'
 out+='<path data-p="torsoShirt" d="'+hu.torsoShirt+'" fill="'+pal.shirt+'"/>'
 out+='<path data-p="torsoTrim" d="'+hu.torsoTrim+'" stroke="'+pal.shirtHi+'" stroke-width="1.05" opacity=".85"/>'

 // Realistic Human Head with Hair & Facial Profile
 out+='<g data-p="headGrp" transform="'+hu.headTx+'">'
 if(hu.isFront){
  out+='<circle cx="-3.3" cy="0.3" r="0.8" fill="'+pal.skinEdge+'"/>'
   +'<circle cx="3.3" cy="0.3" r="0.8" fill="'+pal.skinEdge+'"/>'
   +'<ellipse cx="0" cy="0" rx="3.4" ry="3.85" fill="'+pal.skin+'" stroke="'+pal.skinEdge+'" stroke-width="0.45"/>'
   +'<path d="M-3.5 -0.4C-3.7 -3.0 -2.0 -4.2 0 -4.2C2.0 -4.2 3.7 -3.0 3.5 -0.4C2.5 -1.8 1.2 -2.2 0 -2.2C-1.2 -2.2 -2.5 -1.8 -3.5 -0.4Z" fill="'+pal.hair+'"/>'
   +'<circle cx="-1.25" cy="0.1" r="0.42" fill="'+pal.eye+'"/>'
   +'<circle cx="1.25" cy="0.1" r="0.42" fill="'+pal.eye+'"/>'
 }else{
  out+='<path d="M-2.2 -3.3C0.2 -4.1 2.7 -3.1 3.1 -1.1L3.85 0.15L3.0 0.9C2.8 2.5 1.4 3.7 -0.3 3.75C-2.3 3.75 -3.7 2.2 -3.7 0.1C-3.7 -1.5 -3.1 -2.8 -2.2 -3.3Z" fill="'+pal.skin+'" stroke="'+pal.skinEdge+'" stroke-width="0.45"/>'
   +'<path d="M-2.7 -2.9C-1.2 -4.4 1.8 -4.3 3.0 -2.4C1.8 -2.7 0.4 -2.3 -0.5 -1.3C-1.0 -0.7 -1.2 0.3 -1.6 1.2C-2.9 1.0 -3.9 -0.1 -3.8 -1.4C-3.7 -2.1 -3.2 -2.6 -2.7 -2.9Z" fill="'+pal.hair+'"/>'
   +'<circle cx="-0.95" cy="0.55" r="0.65" fill="'+pal.skinEdge+'" opacity=".65"/>'
   +'<circle cx="1.75" cy="-0.45" r="0.45" fill="'+pal.eye+'"/>'
 }
 out+='</g>'

 // Pulse ring (for ballistic/impact moves)
 if(pose.pulse)out+='<circle data-p="pulse" cx="'+R(pose.pulse[0])+'" cy="'+R(pose.pulse[1])+'" r="'+R(pose.pulse[2])+'" stroke="'+pal.accent+'" stroke-width="1.6" opacity="'+R(pose.pulse[3])+'"/>'

 // Front (near-side) sculpted human limbs + sneakers
 out+='<path data-p="frShorts" d="'+hu.frShorts+'" fill="'+pal.shorts+'"/>'
 out+='<path data-p="frSkin" d="'+hu.frSkin+'" fill="'+pal.skin+'" stroke="'+pal.skinEdge+'" stroke-width="0.42"/>'
 out+='<path data-p="frSleeve" d="'+hu.frSleeve+'" fill="'+pal.shirt+'"/>'
 out+='<path data-p="frShoe" d="'+hu.frShoe+'" fill="'+pal.shoe+'" stroke="'+pal.shorts+'" stroke-width="0.5"/>'
 out+='<path data-p="frSole" d="'+hu.frSole+'" stroke="'+pal.sole+'" stroke-width="1.35"/>'

 // Pulsing Anatomical Target Muscle Highlight
 out+='<path data-p="muscleGlow" d="'+hu.muscleGlow+'" fill="'+pal.glow+'" opacity="'+(dark?hu.muscleOp:R(hu.muscleOp*0.58))+'"/>'

 // Weights / Plates / Dumbbells (metallic hub + bumper ring)
 ;(pose.weights||[]).forEach((w,i)=>{
  out+='<g data-p="wg:'+i+'" transform="translate('+R(w[0])+' '+R(w[1])+')">'
   +'<circle cx="0" cy="0" r="'+w[2]+'" fill="'+pal.equipDark+'" stroke="'+pal.equip+'" stroke-width="1.3"/>'
   +'<circle cx="0" cy="0" r="'+R(Math.max(0.8,w[2]*0.34))+'" fill="'+pal.equip+'"/>'
   +'</g>'
 })

 return out+'</svg>'
}

/* Single lightweight 30fps viewport-culled animator */
const reduceMotion=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches
let animNodes=[],lastTick=0,rafId=0
function refreshAnimNodes(){
 animNodes=Array.from(document.querySelectorAll('svg.ex-svg[data-live="1"]'),svg=>{
  const type=svg.dataset.ex
  const spec=EXERCISES[type]||EXERCISES.generic
  const speed=parseFloat(svg.dataset.speed)||1
  const dark=svg.dataset.dark==='1'
  const parts={}
  svg.querySelectorAll('[data-p]').forEach(el=>{parts[el.dataset.p]=el})
  const stage=svg.closest('.modal-stage')
  const phaseEl=stage?stage.querySelector('.stage-phase'):null
  const barEl=stage?stage.querySelector('.stage-bar-fill'):null
  return {svg,type,spec,dark,durMs:(spec.dur/speed)*1000,parts,phaseEl,barEl}
 })
 if(!reduceMotion&&animNodes.length&&!rafId)rafId=requestAnimationFrame(stepAnim)
}
function applyPose(node,pose,phase){
 const {parts,spec,type,dark,phaseEl,barEl}=node
 const hu=synthesizeHuman(pose,spec,type,phase)
 if(parts.shadow){parts.shadow.setAttribute('cx',R(hu.shadow[0]));parts.shadow.setAttribute('rx',R(hu.shadow[2]))}
 if(pose.stack&&parts.stackGrp)parts.stackGrp.setAttribute('transform','translate('+R(pose.stack[0])+' '+R(pose.stack[1])+')')
 if(pose.cables)for(let i=0;i<pose.cables.length;i++){const el=parts['cab:'+i];if(el)el.setAttribute('d',pose.cables[i])}
 if(pose.ball&&parts.ball){parts.ball.setAttribute('cx',R(pose.ball[0]));parts.ball.setAttribute('cy',R(pose.ball[1]))}
 if(pose.dynMachine)for(let i=0;i<pose.dynMachine.length;i++){const el=parts['dm:'+i];if(el)el.setAttribute('d',pose.dynMachine[i])}
 if(parts.bkShorts)parts.bkShorts.setAttribute('d',hu.bkShorts)
 if(parts.bkSkin)parts.bkSkin.setAttribute('d',hu.bkSkin)
 if(parts.bkSleeve)parts.bkSleeve.setAttribute('d',hu.bkSleeve)
 if(parts.bkShoe)parts.bkShoe.setAttribute('d',hu.bkShoe)
 if(parts.bkSole)parts.bkSole.setAttribute('d',hu.bkSole)
 if(parts.neck)parts.neck.setAttribute('d',hu.neck)
 if(parts.torsoShorts)parts.torsoShorts.setAttribute('d',hu.torsoShorts)
 if(parts.torsoShirt)parts.torsoShirt.setAttribute('d',hu.torsoShirt)
 if(parts.torsoTrim)parts.torsoTrim.setAttribute('d',hu.torsoTrim)
 if(parts.headGrp)parts.headGrp.setAttribute('transform',hu.headTx)
 if(parts.frShorts)parts.frShorts.setAttribute('d',hu.frShorts)
 if(parts.frSkin)parts.frSkin.setAttribute('d',hu.frSkin)
 if(parts.frSleeve)parts.frSleeve.setAttribute('d',hu.frSleeve)
 if(parts.frShoe)parts.frShoe.setAttribute('d',hu.frShoe)
 if(parts.frSole)parts.frSole.setAttribute('d',hu.frSole)
 if(parts.muscleGlow){
  parts.muscleGlow.setAttribute('d',hu.muscleGlow)
  parts.muscleGlow.setAttribute('opacity',dark?hu.muscleOp:R(hu.muscleOp*0.58))
 }
 if(pose.pulse&&parts.pulse){parts.pulse.setAttribute('cx',R(pose.pulse[0]));parts.pulse.setAttribute('cy',R(pose.pulse[1]));parts.pulse.setAttribute('r',R(pose.pulse[2]));parts.pulse.setAttribute('opacity',R(pose.pulse[3]))}
 if(pose.weights)for(let i=0;i<pose.weights.length;i++){const el=parts['wg:'+i];if(el)el.setAttribute('transform','translate('+R(pose.weights[i][0])+' '+R(pose.weights[i][1])+')')}
 if(phaseEl)phaseEl.textContent=phase<0.5?'Engage · Contract':'Control · Return'
 if(barEl)barEl.style.width=Math.round(pingPong(phase)*100)+'%'
}
function stepAnim(now){
 rafId=0
 if(document.hidden||reduceMotion||!animNodes.length)return
 if(now-lastTick>=33){
  lastTick=now
  const vh=window.innerHeight||800
  for(let i=0;i<animNodes.length;i++){
   const n=animNodes[i]
   if(!n.svg.isConnected)continue
   const rect=n.svg.getBoundingClientRect()
   if(rect.bottom<0||rect.top>vh)continue
   const phase=(now%n.durMs)/n.durMs
   applyPose(n,n.spec.pose(phase),phase)
  }
 }
 rafId=requestAnimationFrame(stepAnim)
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!reduceMotion&&animNodes.length&&!rafId)rafId=requestAnimationFrame(stepAnim)})
