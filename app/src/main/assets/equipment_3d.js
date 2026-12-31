/* ============================================================================
   REUSABLE 3D EQUIPMENT & COMMERCIAL GYM MACHINE RENDERER (v0.6.0)
   Material specification:
   - Machine frames:      Matte charcoal   #374151
   - Upholstery:          Dark grey        #252A34
   - Moving components:   Emerald green    #16A34A
   - Adjustment points:   Bright green     #4ADE80
   - Metal components:    Brushed silver   #9CA3AF
   ============================================================================ */

const EQ_MAT={
 frame:{rough:0.70,metal:0.25},
 upholstery:{rough:0.56,metal:0.04},
 moving:{rough:0.38,metal:0.20},
 adjust:{rough:0.28,metal:0.15,emissive:'#4ADE80',emStr:0.22},
 metal:{rough:0.22,metal:0.86},
 rubber:{rough:0.82,metal:0.05},
 ball:{rough:0.30,metal:0.06},
 band:{rough:0.62,metal:0.0},
 rope:{rough:0.90,metal:0.0}
}

/* Helper: draw a 3D commercial steel beam with twin bilateral side frames or single central frame */
function drawSteelFrame3D(r,a,b,rad=0.026,isMoving=false){
 const col=isMoving?EQUIP_PALETTE.moving:EQUIP_PALETTE.frame
 const mat=isMoving?EQ_MAT.moving:EQ_MAT.frame
 r.seg('cyl',a,b,rad,rad,col,mat)
 // Rubber floor stabilizer foot whenever a frame touches floor y <= 0.05
 if(a[1]<0.06)r.box([a[0],0.015,a[2]],[0.10,0.03,0.12],'#181c22',EQ_MAT.rubber)
 if(b[1]<0.06)r.box([b[0],0.015,b[2]],[0.10,0.03,0.12],'#181c22',EQ_MAT.rubber)
}

/* Helper: draw a realistic 3D upholstered dark-grey vinyl pad with charcoal steel backing plate */
function drawPad3D(r,a2,b2,floorY,thick,width=0.34,isRoller=false){
 const a=to3D(a2,floorY,0), b=to3D(b2,floorY,0)
 if(isRoller){
  const mid=lerp3(a,b,0.5)
  const rad=Math.max(0.045,(thick/RIG_SCALE)*0.55)
  r.seg('cyl',[mid[0],mid[1],-width*0.52],[mid[0],mid[1],width*0.52],rad,rad,EQUIP_PALETTE.upholstery,EQ_MAT.upholstery)
  // Brushed silver end-caps & bright green adjustment knob
  r.sph([mid[0],mid[1],width*0.54],[rad*0.42,rad*0.42,0.015],EQUIP_PALETTE.metal,EQ_MAT.metal)
  r.sph([mid[0],mid[1],-width*0.54],[rad*0.42,rad*0.42,0.015],EQUIP_PALETTE.metal,EQ_MAT.metal)
  return
 }
 const dx=b[0]-a[0],dy=b[1]-a[1],L=Math.max(0.18,Math.hypot(dx,dy)+0.06)
 const ang=Math.atan2(dy,dx)
 const t=Math.max(0.055,(thick/RIG_SCALE)*0.72)
 const mid=lerp3(a,b,0.5)
 // Dark grey vinyl cushion
 r.box(mid,[L,t,width],EQUIP_PALETTE.upholstery,EQ_MAT.upholstery,[0,0,ang])
 // Matte charcoal structural steel backing plate beneath cushion
 const nx=Math.sin(ang)*(t*0.55), ny=-Math.cos(ang)*(t*0.55)
 r.box([mid[0]+nx,mid[1]+ny,mid[2]],[L*0.92,0.018,width*0.84],EQUIP_PALETTE.frame,EQ_MAT.frame,[0,0,ang])
 // Bright green adjustment pop-pin beneath pad
 r.sph([mid[0]+nx*1.3,mid[1]+ny*1.3,width*0.44],0.022,EQUIP_PALETTE.adjustment,EQ_MAT.adjust)
}

/* Helper: draw rotating grooved aluminum pulley with emerald hub & rotating spoke */
function drawPulley3D(r,cx,cy,cz,rad,spinAngle){
 // Outer brushed silver grooved pulley wheel
 r.draw('torus',M4.trs([cx,cy,cz],Math.PI/2,0,0,[rad,rad*0.75,rad]),EQUIP_PALETTE.metal,EQ_MAT.metal)
 // Inner emerald green moving pulley hub
 r.seg('cyl',[cx,cy,cz-0.018],[cx,cy,cz+0.018],rad*0.72,rad*0.72,EQUIP_PALETTE.moving,EQ_MAT.moving)
 // Rotating bright-green indicator spoke to show true mechanical rotation
 const sx=cx+Math.cos(spinAngle)*rad*0.62, sy=cy+Math.sin(spinAngle)*rad*0.62
 r.seg('cyl',[cx,cy,cz+0.021],[sx,sy,cz+0.021],0.009,0.009,EQUIP_PALETTE.adjustment,EQ_MAT.adjust)
 r.sph([cx,cy,cz+0.022],0.015,EQUIP_PALETTE.metal,EQ_MAT.metal)
}

/* Helper: draw commercial selectorized weight stack tower (guide rods + moving iron plates + green selector pin) */
function drawWeightStack3D(r,stack2,floorY,phase){
 const [sx2,sy2,sw2,sh2]=stack2
 const topL=to3D([sx2,sy2],floorY,0), botR=to3D([sx2+sw2,sy2+sh2],floorY,0)
 const cx=(topL[0]+botR[0])*0.5
 const w=Math.max(0.24,Math.abs(botR[0]-topL[0])*1.15)
 const h=Math.max(0.26,Math.abs(topL[1]-botR[1]))
 const topY=Math.max(topL[1],botR[1]), botY=Math.min(topL[1],botR[1])
 const towerH=Math.max(1.62,topY+0.42)

 // Matte charcoal protective weight-stack tower cage
 r.seg('cyl',[cx-w*0.62,0.02,-0.16],[cx-w*0.62,towerH,-0.16],0.022,0.022,EQUIP_PALETTE.frame,EQ_MAT.frame)
 r.seg('cyl',[cx+w*0.62,0.02,-0.16],[cx+w*0.62,towerH,-0.16],0.022,0.022,EQUIP_PALETTE.frame,EQ_MAT.frame)
 r.seg('cyl',[cx-w*0.62,towerH,-0.16],[cx+w*0.62,towerH,-0.16],0.024,0.024,EQUIP_PALETTE.frame,EQ_MAT.frame)
 // Twin brushed-silver guide rods
 r.seg('cyl',[cx-w*0.32,0.04,-0.02],[cx-w*0.32,towerH-0.02,-0.02],0.011,0.011,EQUIP_PALETTE.metal,EQ_MAT.metal)
 r.seg('cyl',[cx+w*0.32,0.04,-0.02],[cx+w*0.32,towerH-0.02,-0.02],0.011,0.011,EQUIP_PALETTE.metal,EQ_MAT.metal)

 // Static lower base stack plates (resting on rubber bumpers)
 const basePlates=3
 for(let i=0;i<basePlates;i++){
  const py=0.07+i*0.048
  if(py<botY-0.04){
   r.box([cx,py,-0.02],[w,0.038,0.16],'#1f242c',EQ_MAT.frame)
  }
 }
 // Rising & lowering selected weight plates (emerald moving accent cap + charcoal iron slabs)
 const count=5, ph=h/count
 for(let i=0;i<count;i++){
  const py=botY+(i+0.5)*ph
  const isTop=i===count-1
  r.box([cx,py,-0.02],[w,ph*0.80,0.16],isTop?EQUIP_PALETTE.moving:'#262c35',isTop?EQ_MAT.moving:EQ_MAT.frame)
 }
 // Bright green selector pin inserted into active stack
 r.seg('cyl',[cx,botY+h*0.42,0.06],[cx,botY+h*0.42,0.13],0.014,0.014,EQUIP_PALETTE.adjustment,EQ_MAT.adjust)
 r.sph([cx,botY+h*0.42,0.135],0.024,EQUIP_PALETTE.adjustment,EQ_MAT.adjust)
}

/* Helper: draw Olympic rubber weight plate with brushed silver center hub */
function drawPlate3D(r,pos,rad=0.19,thick=0.042,axis='z'){
 if(axis==='z'){
  r.seg('cyl',[pos[0],pos[1],pos[2]-thick*0.5],[pos[0],pos[1],pos[2]+thick*0.5],rad,rad,'#232830',EQ_MAT.rubber)
  // Emerald rim stripe + silver Olympic hub
  r.draw('torus',M4.trs(pos,Math.PI/2,0,0,[rad*0.76,0.012,rad*0.76]),EQUIP_PALETTE.moving,EQ_MAT.moving)
  r.seg('cyl',[pos[0],pos[1],pos[2]-thick*0.58],[pos[0],pos[1],pos[2]+thick*0.58],rad*0.24,rad*0.24,EQUIP_PALETTE.metal,EQ_MAT.metal)
 }else{
  r.seg('cyl',[pos[0]-thick*0.5,pos[1],pos[2]],[pos[0]+thick*0.5,pos[1],pos[2]],rad,rad,'#232830',EQ_MAT.rubber)
  r.seg('cyl',[pos[0]-thick*0.58,pos[1],pos[2]],[pos[0]+thick*0.58,pos[1],pos[2]],rad*0.24,rad*0.24,EQUIP_PALETTE.metal,EQ_MAT.metal)
 }
}

/* ==================== INDEPENDENT 3D EQUIPMENT MODELS ==================== */
function drawFreeWeight3D(r,id,h3){
 const hands=h3.arms.map(a=>a[a.length-1]).filter(Boolean)
 if(!hands.length)return

 if(id==='dumbbells'){
  hands.forEach(h=>{
   const zDir=h3.isFront?0:1
   const a=zDir?[h[0],h[1],h[2]-0.11]:[h[0]-0.11,h[1],h[2]]
   const b=zDir?[h[0],h[1],h[2]+0.11]:[h[0]+0.11,h[1],h[2]]
   // Knurled brushed-silver handle directly inside hand
   r.seg('cyl',a,b,0.018,0.018,EQUIP_PALETTE.metal,EQ_MAT.metal)
   // Twin hexagonal matte-charcoal rubber heads + emerald accent rings
   const h1=lerp3(a,b,0.12), h2=lerp3(a,b,0.88)
   const h1b=lerp3(a,b,0.28), h2b=lerp3(a,b,0.72)
   r.seg('cyl',a,h1b,0.068,0.068,'#232830',EQ_MAT.rubber)
   r.seg('cyl',h2b,b,0.068,0.068,'#232830',EQ_MAT.rubber)
   r.seg('cyl',h1b,lerp3(a,b,0.32),0.056,0.056,EQUIP_PALETTE.moving,EQ_MAT.moving)
   r.seg('cyl',lerp3(a,b,0.68),h2b,0.056,0.056,EQUIP_PALETTE.moving,EQ_MAT.moving)
  })
 }else if(id==='barbell'||id==='ez_curl_bar'||id==='trap_bar'||id==='landmine_barbell'){
  // Compute bar centerline locked directly to the athlete's hands
  let c=hands[0]
  if(hands.length>=2)c=lerp3(hands[0],hands[hands.length-1],0.5)
  const alongZ=!h3.isFront
  const halfLen=id==='ez_curl_bar'?0.52:0.78
  const pA=alongZ?[c[0],c[1],-halfLen]:[c[0]-halfLen,c[1],c[2]]
  const pB=alongZ?[c[0],c[1],halfLen]:[c[0]+halfLen,c[1],c[2]]
  // Brushed-silver steel shaft
  r.seg('cyl',pA,pB,0.017,0.017,EQUIP_PALETTE.metal,EQ_MAT.metal)
  if(id==='trap_bar'){
   // Hexagonal charcoal trap-bar perimeter frame around athlete
   r.seg('cyl',[c[0]-0.24,c[1],-0.36],[c[0]+0.24,c[1],-0.36],0.020,0.020,EQUIP_PALETTE.frame,EQ_MAT.frame)
   r.seg('cyl',[c[0]-0.24,c[1],0.36],[c[0]+0.24,c[1],0.36],0.020,0.020,EQUIP_PALETTE.frame,EQ_MAT.frame)
  }
  if(id==='landmine_barbell'){
   // Anchored floor swivel sleeve behind athlete
   const anchor=[c[0]-0.85,0.06,0]
   r.box(anchor,[0.18,0.10,0.18],EQUIP_PALETTE.frame,EQ_MAT.frame)
   r.sph([anchor[0],0.11,0],0.028,EQUIP_PALETTE.adjustment,EQ_MAT.adjust)
   r.seg('cyl',anchor,c,0.019,0.019,EQUIP_PALETTE.metal,EQ_MAT.metal)
  }
  // Olympic bumper plates & bright green locking collars
  const plateRad=id==='ez_curl_bar'?0.135:0.195
  const plA=lerp3(pA,pB,0.12), plB=lerp3(pA,pB,0.88)
  const colA=lerp3(pA,pB,0.06), colB=lerp3(pA,pB,0.94)
  drawPlate3D(r,plA,plateRad,0.045,alongZ?'z':'x')
  drawPlate3D(r,plB,plateRad,0.045,alongZ?'z':'x')
  r.sph(colA,0.028,EQUIP_PALETTE.adjustment,EQ_MAT.adjust)
  r.sph(colB,0.028,EQUIP_PALETTE.adjustment,EQ_MAT.adjust)
 }else if(id==='kettlebell'||id==='ybell'){
  const h=hands.length>=2?lerp3(hands[0],hands[hands.length-1],0.5):hands[0]
  // Cast-iron matte charcoal body + emerald stripe + brushed handle
  r.draw('torus',M4.trs([h[0],h[1]-0.01,h[2]],0,0,0,[0.062,0.055,0.062]),EQUIP_PALETTE.frame,EQ_MAT.frame)
  r.sph([h[0],h[1]-0.115,h[2]],0.095,'#232830',EQ_MAT.frame)
  r.draw('torus',M4.trs([h[0],h[1]-0.115,h[2]],Math.PI/2,0,0,[0.088,0.016,0.088]),EQUIP_PALETTE.moving,EQ_MAT.moving)
 }else if(id==='weight_plates'){
  const h=hands.length>=2?lerp3(hands[0],hands[hands.length-1],0.5):hands[0]
  drawPlate3D(r,h,0.18,0.045,'z')
 }
}

function drawFunctional3D(r,id,h3,pose){
 const floorY=h3.floorY
 const t=pingPong(h3.phase)
 const hands=h3.arms.map(a=>a[a.length-1]).filter(Boolean)

 if(id==='stability_ball'||id==='small_exercise_ball'||id==='medicine_ball'){
  const isSmall=id==='small_exercise_ball'||id==='medicine_ball'
  const b2=pose.ball
  let center, rad
  if(b2){
   center=to3D([b2[0],b2[1]],floorY,0)
   rad=(b2[2]/RIG_SCALE)*(isSmall?0.85:1.0)
  }else if(id==='medicine_ball'&&hands.length){
   center=hands.length>=2?lerp3(hands[0],hands[hands.length-1],0.5):hands[0]
   rad=0.135
  }else{
   center=[0.35,0.32,0]; rad=isSmall?0.16:0.30
  }
  // Realistic ball compression under peak isometric / dynamic force!
  const compress=0.07*t
  const sx=rad*(1-compress), sy=rad*(1+compress*0.55), sz=rad*(1+compress*0.55)
  const col=id==='medicine_ball'?'#252A34':EQUIP_PALETTE.moving
  r.draw('sphere',M4.trs(center,0,0,0,[sx,sy,sz]),col,EQ_MAT.ball)
  // Molded anti-burst horizontal grip rings (like the reference photo!)
  for(const off of [-sy*0.32,0,sy*0.32]){
   const rr=Math.sqrt(Math.max(0.01,1-Math.pow(off/sy,2)))*sx*1.005
   r.draw('torus',M4.trs([center[0],center[1]+off,center[2]],0,0,0,[rr,0.005,rr*(sz/sx)]),'#4ADE80',{rough:0.35,alpha:0.45})
  }
  // Soft floor shadow under ball
  r.draw('sphere',M4.trs([center[0],0.005,0],0,0,0,[rad*0.85,0.003,rad*0.85]),'#1c2229',{alpha:0.24,unlit:true})
 }else if(id==='resistance_band'||id==='exercise_strap'||id==='towel'){
  const col=id==='towel'?'#e5e7eb':EQUIP_PALETTE.moving
  const anchor=id==='resistance_band'?[-0.68,Math.max(0.18,h3.hip[1]*0.7),0]:(hands[0]||[0,0.9,0])
  hands.forEach((h,i)=>{
   const a=id==='resistance_band'?anchor:(i===0?hands[hands.length-1]:hands[0])
   if(a===h)return
   const dist=Math.hypot(h[0]-a[0],h[1]-a[1],h[2]-a[2])
   // Realistic volume-preserving elastic thinning as band stretches
   const bandRad=Math.max(0.011,0.022/Math.sqrt(Math.max(0.5,dist*1.4)))
   r.seg('cyl',a,h,bandRad,bandRad*0.5,col,EQ_MAT.band)
  })
  if(id==='resistance_band'){
   r.sph(anchor,0.032,EQUIP_PALETTE.adjustment,EQ_MAT.adjust)
  }
 }else if(id==='foam_roller'){
  const b2=pose.ball
  const c=b2?to3D([b2[0],b2[1]],floorY,0):[0,0.085,0]
  r.seg('cyl',[c[0],0.085,-0.24],[c[0],0.085,0.24],0.082,0.082,EQUIP_PALETTE.moving,EQ_MAT.ball)
  r.seg('cyl',[c[0],0.085,-0.25],[c[0],0.085,0.25],0.042,0.042,'#1e232a',EQ_MAT.rubber)
 }else if(id==='exercise_mat'){
  r.box([0,0.012,0],[1.78,0.020,0.66],EQUIP_PALETTE.upholstery,EQ_MAT.rubber)
  r.box([0,0.023,0],[1.74,0.004,0.62],EQUIP_PALETTE.moving,{rough:0.85,alpha:0.45})
 }else if(id==='plyo_box'||id==='yoga_block'){
  const isBlk=id==='yoga_block'
  const w=isBlk?0.24:0.52, h=isBlk?0.15:0.42, d=isBlk?0.12:0.48
  const bx=h3.frLegs[0]?h3.frLegs[0][h3.frLegs[0].length-1][0]:0.25
  r.box([bx,h*0.5,0],[w,h,d],EQUIP_PALETTE.frame,EQ_MAT.frame)
  r.box([bx,h+0.006,0],[w*0.96,0.012,d*0.96],isBlk?EQUIP_PALETTE.moving:EQUIP_PALETTE.upholstery,EQ_MAT.rubber)
 }else if(id==='balance_board'||id==='bosu_ball'){
  const tilt=(t-0.5)*0.22
  r.box([0,0.09,0],[0.48,0.03,0.48],EQUIP_PALETTE.frame,EQ_MAT.frame,[0,0,tilt])
  r.sph([0,0.04,0],[0.20,0.06,0.20],EQUIP_PALETTE.moving,EQ_MAT.ball)
 }else if(id==='chair'){
  // Studio training chair (matches the exact black matte chair in the reference photo!)
  const cx=h3.hip[0]-0.08, seatY=Math.max(0.42,h3.hip[1]-0.06)
  // Matte charcoal metal tubular chair legs (4 legs)
  for(const lx of [-0.20,0.20])for(const lz of [-0.20,0.20]){
   r.seg('cyl',[cx+lx*1.08,0.01,lz],[cx+lx,seatY-0.02,lz],0.014,0.014,EQUIP_PALETTE.frame,EQ_MAT.frame)
  }
  // Dark grey upholstered seat cushion & backrest
  r.box([cx,seatY,0],[0.46,0.055,0.44],EQUIP_PALETTE.upholstery,EQ_MAT.upholstery)
  r.seg('cyl',[cx-0.20,seatY,-0.16],[cx-0.26,seatY+0.44,-0.16],0.014,0.014,EQUIP_PALETTE.frame,EQ_MAT.frame)
  r.seg('cyl',[cx-0.20,seatY,0.16],[cx-0.26,seatY+0.44,0.16],0.014,0.014,EQUIP_PALETTE.frame,EQ_MAT.frame)
  r.box([cx-0.25,seatY+0.28,0],[0.06,0.36,0.42],EQUIP_PALETTE.upholstery,EQ_MAT.upholstery,[0,0,0.14])
 }else if(id==='ab_wheel'){
  const h=hands[0]||[0.2,0.1,0]
  r.seg('cyl',[h[0],0.095,-0.16],[h[0],0.095,0.16],0.016,0.016,EQUIP_PALETTE.metal,EQ_MAT.metal)
  drawPlate3D(r,[h[0],0.095,0],0.095,0.045,'z')
 }else if(id==='agility_ladder'){
  for(let i=-3;i<=3;i++){
   r.box([i*0.26,0.008,0],[0.03,0.008,0.46],EQUIP_PALETTE.adjustment,EQ_MAT.adjust)
  }
  r.box([0,0.008,-0.23],[1.65,0.008,0.025],EQUIP_PALETTE.frame,EQ_MAT.frame)
  r.box([0,0.008,0.23],[1.65,0.008,0.025],EQUIP_PALETTE.frame,EQ_MAT.frame)
 }else if(id==='jump_rope'){
  const a=h3.phase*Math.PI*2
  const arcY=Math.max(0.02,0.95+Math.sin(a)*0.92), arcZ=Math.cos(a)*0.55
  if(hands.length>=2){
   r.seg('cyl',hands[0],[0,arcY,arcZ],0.008,0.008,EQUIP_PALETTE.moving,EQ_MAT.band)
   r.seg('cyl',hands[1],[0,arcY,arcZ],0.008,0.008,EQUIP_PALETTE.moving,EQ_MAT.band)
  }
 }else if(id==='wrist_roller'&&hands.length){
  const h=hands[0]
  r.seg('cyl',[h[0],h[1],-0.18],[h[0],h[1],0.18],0.020,0.020,EQUIP_PALETTE.frame,EQ_MAT.frame)
  const plateY=Math.max(0.18,h[1]-0.52+t*0.28)
  r.seg('cyl',[h[0],h[1],0],[h[0],plateY,0],0.007,0.007,EQUIP_PALETTE.metal,EQ_MAT.metal)
  drawPlate3D(r,[h[0],plateY,0],0.11,0.03,'z')
 }
}

function drawBenchOrRack3D(r,id,h3,hasMachinePads){
 if(id==='flat_bench'&&!hasMachinePads){
  const cx=(h3.sh[0]+h3.hip[0])*0.5, topY=Math.max(0.40,Math.min(h3.sh[1],h3.hip[1])-0.09)
  r.box([cx,topY,0],[1.18,0.075,0.32],EQUIP_PALETTE.upholstery,EQ_MAT.upholstery)
  drawSteelFrame3D(r,[cx-0.44,0.02,0],[cx-0.44,topY-0.03,0],0.026)
  drawSteelFrame3D(r,[cx+0.44,0.02,0],[cx+0.44,topY-0.03,0],0.026)
  drawSteelFrame3D(r,[cx-0.44,topY-0.05,0],[cx+0.44,topY-0.05,0],0.024)
 }else if(id==='incline_bench'){
  const cx=h3.hip[0]-0.05, seatY=0.44
  r.box([cx+0.18,seatY,0],[0.36,0.07,0.32],EQUIP_PALETTE.upholstery,EQ_MAT.upholstery,[0,0,-0.12])
  r.box([cx-0.28,seatY+0.28,0],[0.68,0.075,0.32],EQUIP_PALETTE.upholstery,EQ_MAT.upholstery,[0,0,-0.68])
  drawSteelFrame3D(r,[cx-0.42,0.02,0],[cx+0.38,0.02,0],0.026)
  drawSteelFrame3D(r,[cx-0.12,0.02,0],[cx-0.12,seatY+0.20,0],0.022)
  r.sph([cx-0.12,seatY+0.12,0.06],0.024,EQUIP_PALETTE.adjustment,EQ_MAT.adjust)
 }else if(id==='decline_bench'){
  const cx=h3.hip[0], seatY=0.42
  r.box([cx,seatY,0],[1.15,0.075,0.32],EQUIP_PALETTE.upholstery,EQ_MAT.upholstery,[0,0,0.22])
  drawSteelFrame3D(r,[cx-0.46,0.02,0],[cx-0.46,0.26,0],0.026)
  drawSteelFrame3D(r,[cx+0.44,0.02,0],[cx+0.44,0.56,0],0.026)
  r.seg('cyl',[cx+0.48,0.62,-0.22],[cx+0.48,0.62,0.22],0.048,0.048,EQUIP_PALETTE.upholstery,EQ_MAT.upholstery)
  r.sph([cx+0.44,0.48,0.06],0.024,EQUIP_PALETTE.adjustment,EQ_MAT.adjust)
 }else if(id==='squat_rack'||id==='power_rack'){
  const isPower=id==='power_rack'
  const xs=isPower?[-0.58,0.42]:[-0.36]
  for(const x of xs)for(const z of [-0.52,0.52]){
   drawSteelFrame3D(r,[x,0.02,z],[x,2.05,z],0.030)
   // Bright green J-cup & safety pin
   r.box([x+0.04,1.34,z],[0.07,0.07,0.07],EQUIP_PALETTE.adjustment,EQ_MAT.adjust)
  }
  if(isPower){
   for(const z of [-0.52,0.52]){
    drawSteelFrame3D(r,[-0.58,2.05,z],[0.42,2.05,z],0.026)
    drawSteelFrame3D(r,[-0.58,0.04,z],[0.42,0.04,z],0.026)
    drawSteelFrame3D(r,[-0.58,0.72,z],[0.42,0.72,z],0.018,true)
   }
  }
  drawSteelFrame3D(r,[xs[0],2.05,-0.52],[xs[0],2.05,0.52],0.024)
 }
}

/* Main 3D Equipment & Machine Orchestrator — loads ONLY equipment IDs required by this exercise! */
function drawEquipmentSystem3D(r,equipmentIds,h3,pose,type){
 // Pure bodyweight exercises display ZERO unnecessary equipment
 if(!equipmentIds||!equipmentIds.length)return

 const floorY=h3.floorY
 const spinAngle=h3.phase*Math.PI*4
 const hasMachineGeo=(pose.machine&&pose.machine.length)||(pose.dynMachine&&pose.dynMachine.length)||pose.stack||(pose.cables&&pose.cables.length)
 const hasMachinePads=!!(MACHINE_PADS[type]&&MACHINE_PADS[type].length)

 // 1. Commercial Gym Machine / Cardio / Support Rig Frame (matte charcoal #374151)
 if(hasMachineGeo){
  ;(pose.machine||[]).forEach(d=>{
   parseSvgSubpaths(d).forEach(pts=>{
    for(let i=1;i<pts.length;i++){
     const a=to3D(pts[i-1],floorY,-0.14), b=to3D(pts[i],floorY,-0.14)
     drawSteelFrame3D(r,a,b,0.028,false)
     // Twin bilateral side stabilizer frames on commercial machines for rich 3D depth
     if(Math.abs(a[1]-b[1])>0.25||a[1]<0.08){
      drawSteelFrame3D(r,[a[0],a[1],0.14],[b[0],b[1],0.14],0.020,false)
     }
    }
   })
  })

  // Selectorized weight stack rising/lowering with emerald cap & bright green pin
  if(pose.stack)drawWeightStack3D(r,pose.stack,floorY,h3.phase)

  // Rotating grooved aluminum pulleys with emerald hub
  ;(pose.machineCircles||[]).forEach(c=>{
   const p=to3D([c[0],c[1]],floorY,0)
   drawPulley3D(r,p[0],p[1],0,Math.max(0.055,(c[2]/RIG_SCALE)*1.15),spinAngle)
  })

  // Tensioned braided brushed-silver cables
  ;(pose.cables||[]).forEach(d=>{
   parseSvgSubpaths(d).forEach(pts=>{
    for(let i=1;i<pts.length;i++){
     r.seg('cyl',to3D(pts[i-1],floorY,0),to3D(pts[i],floorY,0),0.0085,0.0085,EQUIP_PALETTE.metal,EQ_MAT.metal)
    }
   })
  })

  // Mechanically moving emerald-green (#16A34A) lever arms / carriages + bright green pivot pins
  ;(pose.dynMachine||[]).forEach(d=>{
   parseSvgSubpaths(d).forEach(pts=>{
    for(let i=1;i<pts.length;i++){
     const a=to3D(pts[i-1],floorY,0), b=to3D(pts[i],floorY,0)
     drawSteelFrame3D(r,a,b,0.024,true)
    }
    if(pts.length>=2){
     const piv=to3D(pts[0],floorY,0.04)
     r.sph(piv,0.026,EQUIP_PALETTE.adjustment,EQ_MAT.adjust)
    }
   })
  })
 }

 // 2. Dark grey upholstered machine pads & thigh/ankle rollers (#252A34)
 if(hasMachinePads){
  const isWide=type==='pec_fly_machine'||type==='hip_abduction'
  MACHINE_PADS[type].forEach(pad=>{
   drawPad3D(r,pad.a,pad.b,floorY,pad.t,isWide?0.42:0.34,pad.type==='roller')
  })
 }

 // 3. Machine foam rollers or attached machine plates from pose.weights when no separate free weight overrides
 const hasFreeWeightId=equipmentIds.some(id=>['dumbbells','barbell','ez_curl_bar','kettlebell','weight_plates','trap_bar','landmine_barbell','ybell'].includes(id))
 if(!hasFreeWeightId&&pose.weights&&pose.weights.length){
  const isRoller=type==='leg_extension'||type==='leg_curl_seated'||type==='leg_curl_lying'
  pose.weights.forEach(w=>{
   const p=to3D([w[0],w[1]],floorY,0)
   const rad=Math.max(0.055,(w[2]/RIG_SCALE)*1.1)
   if(isRoller){
    r.seg('cyl',[p[0],p[1],-0.24],[p[0],p[1],0.24],rad*0.82,rad*0.82,EQUIP_PALETTE.upholstery,EQ_MAT.upholstery)
    r.sph([p[0],p[1],0.25],rad*0.35,EQUIP_PALETTE.adjustment,EQ_MAT.adjust)
   }else{
    drawPlate3D(r,p,rad,0.042,'z')
   }
  })
 }

 // 4. Independent Reusable 3D Equipment Assets by Registry ID (multi-equipment supported!)
 equipmentIds.forEach(id=>{
  if(['dumbbells','barbell','ez_curl_bar','kettlebell','weight_plates','trap_bar','landmine_barbell','ybell'].includes(id)){
   drawFreeWeight3D(r,id,h3)
  }else if(['flat_bench','incline_bench','decline_bench','squat_rack','power_rack'].includes(id)){
   drawBenchOrRack3D(r,id,h3,hasMachinePads)
  }else if(['stability_ball','small_exercise_ball','medicine_ball','resistance_band','exercise_strap','towel','foam_roller','exercise_mat','plyo_box','yoga_block','balance_board','bosu_ball','chair','ab_wheel','agility_ladder','jump_rope','wrist_roller'].includes(id)){
   drawFunctional3D(r,id,h3,pose)
  }
 })
}

/* ==================== FULL 3D STUDIO FRAME + INTERACTIVE CAMERA ORBIT ==================== */
function drawWebGLStudioFrame(renderer,W,H,node,phase){
 const {type,spec,muscle,equipmentIds,camYaw,camElev}=node
 const pose=spec.pose(phase)
 const h3=liftModel3D(pose,spec,type,phase)
 const isTall=equipmentIds.some(id=>['lat_pulldown','pullup_bar','assisted_pullup','cable_crossover','smith_machine','power_rack','squat_rack','suspension_trainer','heavy_bag','ski_erg','stair_climber'].includes(id))||type==='press'||type==='olympic_lift'||type==='hanging_leg_raise'||type==='jump'
 const target=[0,isTall?0.98:0.86,0]
 const dist=isTall?3.75:3.35
 // Default angle: slight cinematic 3/4 view (or user-dragged yaw) so 3D depth shines immediately
 const yaw=camYaw
 const elev=camElev
 const camPos=[
  target[0]+dist*Math.cos(elev)*Math.sin(yaw),
  target[1]+dist*Math.sin(elev),
  target[2]+dist*Math.cos(elev)*Math.cos(yaw)
 ]
 renderer.beginFrame(W,H,camPos,target)

 // 1. Clean bright architectural white-wall & concrete-floor studio room
 drawStudioRoom3D(renderer,equipmentIds.includes('wall'))

 // 2. Independent Reusable 3D Equipment & Mechanically Animated Gym Machines
 drawEquipmentSystem3D(renderer,equipmentIds,h3,pose,type)

 // 3. High-Detail Sculpted 3D Human Athlete (face, hair, anatomy, navy tee, charcoal shorts, black/white sneakers)
 drawHuman3D(renderer,h3,muscle||spec.muscle)

 // 4. Luminous Green (#4ADE80) 3D Directional Motion Arrow
 drawMotionArrow3D(renderer,spec,type,phase,h3)

 // 5. Flush translucent green active-muscle glow & soft shadows cleanly without z-fighting
 renderer.flushTranslucent()
}

/* Render WebGL 3D Studio Canvas HTML with metadata for multi-equipment loading */
function renderStudio3DHTML(type,opts={}){
 const speed=opts.speed||1, paused=!!opts.paused
 const live=opts.live!==false&&!paused
 const eqIds=Array.isArray(opts.equipmentIds)?opts.equipmentIds:resolveExerciseEquipment(opts.name||'',opts.equipment||'',type)
 const muscle=opts.muscle||((EXERCISES[type]||EXERCISES.generic).muscle)
 return '<canvas class="studio-canvas studio-3d" data-ex="'+type
  +'" data-speed="'+speed
  +'" data-live="'+(live?1:0)
  +'" data-eq="'+escapeText(eqIds.join(','))
  +'" data-muscle="'+escapeText(muscle)
  +'" aria-label="Interactive 3D exercise demonstration"></canvas>'
}

/* Hook animation engine to drive WebGL 3D Studio Canvases (with automatic 2D fallback) + SVG thumbnails */
let glNodes=[]
const _prevRefreshAnimNodes=refreshAnimNodes
refreshAnimNodes=function(){
 _prevRefreshAnimNodes()
 const dpr=Math.min(window.devicePixelRatio||2,2.5)
 glNodes=Array.from(document.querySelectorAll('canvas.studio-3d'),cv=>{
  const type=cv.dataset.ex
  const spec=EXERCISES[type]||EXERCISES.generic
  const speed=parseFloat(cv.dataset.speed)||1
  const live=cv.dataset.live==='1'
  const equipmentIds=(cv.dataset.eq||'').split(',').filter(Boolean)
  const muscle=cv.dataset.muscle||spec.muscle
  const cssW=cv.clientWidth||308, cssH=cv.clientHeight||308
  const W=Math.round(cssW*dpr), H=Math.round(cssH*dpr)
  if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}
  const stage=cv.closest('.modal-stage')
  const phaseEl=stage?stage.querySelector('.stage-phase'):null
  const barEl=stage?stage.querySelector('.stage-bar-fill'):null

  // Default 3/4 view angle (~22° yaw) so 3D human anatomy & commercial machines look unmistakably 3D
  const isFrontRig=!!extractStudioModel(spec.pose(0),spec,type,0).isFront
  let renderer=cv._glRenderer||null
  if(!renderer&&!cv._glFailed){
   try{renderer=new WebGLStudioRenderer(cv);cv._glRenderer=renderer}
   catch(e){cv._glFailed=true}
  }
  const node={
   cv,renderer,W,H,type,spec,muscle,equipmentIds,live,
   durMs:(spec.dur/speed)*1000,phaseEl,barEl,
   camYaw:isFrontRig?0.24:0.34,camElev:0.14,
   lastPhase:live?0:0.42
  }
  cv._glNode=node

  // Interactive drag-to-orbit 3D camera inspection
  if(!cv._orbitBound){
   cv._orbitBound=true
   let dragging=false,lastX=0,lastY=0
   const start=(x,y)=>{dragging=true;lastX=x;lastY=y}
   const move=(x,y)=>{
    if(!dragging||!cv._glNode)return
    const n=cv._glNode
    n.camYaw-=(x-lastX)*0.012
    n.camElev=Math.max(-0.08,Math.min(0.62,n.camElev+(y-lastY)*0.008))
    lastX=x;lastY=y
    if(!n.live&&n.renderer)drawWebGLStudioFrame(n.renderer,n.W,n.H,n,n.lastPhase)
   }
   const end=()=>{dragging=false}
   cv.addEventListener('pointerdown',e=>{start(e.clientX,e.clientY);if(cv.setPointerCapture)cv.setPointerCapture(e.pointerId)})
   cv.addEventListener('pointermove',e=>move(e.clientX,e.clientY))
   cv.addEventListener('pointerup',end)
   cv.addEventListener('pointercancel',end)
  }

  // Render crisp immediate initial frame
  if(renderer){
   drawWebGLStudioFrame(renderer,W,H,node,node.lastPhase)
  }else{
   const ctx2=cv.getContext('2d')
   if(ctx2)drawStudioFrame(ctx2,W,H,type,spec,node.lastPhase)
  }
  if(barEl)barEl.style.width=Math.round(pingPong(node.lastPhase)*100)+'%'
  return node
 })
 // Remove gl canvases from 2D studioNodes so they aren't double-drawn
 studioNodes=studioNodes.filter(n=>!n.cv.classList.contains('studio-3d'))
 if(!reduceMotion&&glNodes.some(n=>n.live)&&!rafId)rafId=requestAnimationFrame(stepAnim)
}

/* Unified 30fps loop driving WebGL 3D Studio + any 2D Canvas + SVG thumbnails */
stepAnim=function(now){
 rafId=0
 const hasLiveGL=glNodes.some(n=>n.live&&n.cv.isConnected)
 const hasLiveStudio=studioNodes.some(n=>n.live&&n.cv.isConnected)
 const hasLiveSvg=animNodes.some(n=>n.svg.isConnected)
 if(document.hidden||reduceMotion||(!hasLiveGL&&!hasLiveStudio&&!hasLiveSvg))return
 if(now-lastTick>=33){
  lastTick=now
  const vh=window.innerHeight||800
  for(let i=0;i<glNodes.length;i++){
   const n=glNodes[i]
   if(!n.live||!n.cv.isConnected)continue
   const rect=n.cv.getBoundingClientRect()
   if(rect.bottom<0||rect.top>vh)continue
   const phase=(now%n.durMs)/n.durMs
   n.lastPhase=phase
   if(n.renderer){
    drawWebGLStudioFrame(n.renderer,n.W,n.H,n,phase)
   }else{
    const ctx2=n.cv.getContext('2d')
    if(ctx2)drawStudioFrame(ctx2,n.W,n.H,n.type,n.spec,phase)
   }
   if(n.phaseEl)n.phaseEl.textContent=phase<0.5?'Engage · Contract':'Control · Return'
   if(n.barEl)n.barEl.style.width=Math.round(pingPong(phase)*100)+'%'
  }
  for(let i=0;i<studioNodes.length;i++){
   const n=studioNodes[i]
   if(!n.live||!n.cv.isConnected||!n.ctx)continue
   const rect=n.cv.getBoundingClientRect()
   if(rect.bottom<0||rect.top>vh)continue
   const phase=(now%n.durMs)/n.durMs
   drawStudioFrame(n.ctx,n.W,n.H,n.type,n.spec,phase)
   if(n.phaseEl)n.phaseEl.textContent=phase<0.5?'Engage · Contract':'Control · Return'
   if(n.barEl)n.barEl.style.width=Math.round(pingPong(phase)*100)+'%'
  }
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
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!reduceMotion&&glNodes.some(n=>n.live&&n.cv.isConnected)&&!rafId)rafId=requestAnimationFrame(stepAnim)})
