/* ============================================================================
   STUDIO 3D-SHADED HUMAN & COMMERCIAL GYM MACHINE CANVAS RENDERER (v0.5.1)
   ============================================================================ */

/* Commercial upholstered cushions & rollers per machine rig:
   Each pad: { type:'pad'|'roller', a:[x,y], b:[x,y], t:thickness } */
const MACHINE_PADS={
 lat_pulldown:[{type:'pad',a:[31,44],b:[42,44],t:3.2},{type:'roller',a:[25,38],b:[32,38],t:2.6}],
 seated_cable_row:[{type:'pad',a:[34,44],b:[49,44],t:3.2},{type:'pad',a:[18.5,45],b:[20.5,38],t:2.4}],
 leg_press:[{type:'pad',a:[10,31],b:[22,48.5],t:3.8},{type:'pad',a:[21.5,49],b:[30,49],t:3.2}],
 leg_extension:[{type:'pad',a:[19,23],b:[22,40.5],t:3.4},{type:'pad',a:[22,41],b:[38.5,41],t:3.4}],
 leg_curl_seated:[{type:'pad',a:[18,22],b:[21,39],t:3.4},{type:'pad',a:[21,39],b:[37,39],t:3.2},{type:'roller',a:[29,33],b:[37,33],t:2.5}],
 leg_curl_lying:[{type:'pad',a:[15,41],b:[31,39],t:3.4},{type:'pad',a:[31,39],b:[44,42],t:3.4}],
 chest_press_machine:[{type:'pad',a:[21,22],b:[21,43],t:3.4},{type:'pad',a:[21.5,44],b:[34.5,44],t:3.2}],
 pec_fly_machine:[{type:'pad',a:[32,22],b:[32,41],t:9.0},{type:'pad',a:[24,41.5],b:[40,41.5],t:3.0}],
 rear_delt_machine:[{type:'pad',a:[28,24],b:[28,41],t:3.2},{type:'pad',a:[30,43],b:[43,43],t:3.2}],
 shoulder_press_machine:[{type:'pad',a:[28,22],b:[28,43],t:3.4},{type:'pad',a:[28.5,44],b:[41,44],t:3.2}],
 hip_abduction:[{type:'pad',a:[32,22],b:[32,37],t:8.5},{type:'pad',a:[25,38.5],b:[39,38.5],t:3.2}],
 smith_bench:[{type:'pad',a:[13,46],b:[44,46],t:3.4}],
 tricep_ext_machine:[{type:'pad',a:[22,24],b:[22,43],t:3.2},{type:'pad',a:[22,44],b:[36,44],t:3.2}],
 bench:[{type:'pad',a:[12,45.5],b:[44,45.5],t:3.5}],
 skull_crusher:[{type:'pad',a:[12,45.5],b:[44,45.5],t:3.5}],
 preacher_curl:[{type:'pad',a:[24,33],b:[34,42],t:3.6},{type:'pad',a:[35,45],b:[46,45],t:3.0}],
 wrist_curl:[{type:'pad',a:[18,45],b:[44,45],t:3.4}],
 ab_crunch_machine:[{type:'pad',a:[22,26],b:[24,42],t:3.2},{type:'pad',a:[24,43],b:[38,43],t:3.2}],
 assisted_pullup_machine:[{type:'pad',a:[24,44],b:[40,44],t:3.0}],
 back_extension:[{type:'pad',a:[25,38],b:[33,38],t:3.4},{type:'roller',a:[17,48],b:[22,48],t:2.5}],
 recumbent_bike:[{type:'pad',a:[15,31],b:[19,44],t:3.4},{type:'pad',a:[18,45],b:[28,45],t:3.2}]
}

/* Complete SVG path tokenizer (M, L, H, V, Z) into polyline arrays for realistic steel tube drawing */
function parseSvgSubpaths(d){
 const tokens=(d||'').match(/[MLHVZmlhvz]|-?\d*\.?\d+/g)||[]
 const paths=[]
 let cur=[],cx=0,cy=0,sx=0,sy=0,cmd='M',i=0
 while(i<tokens.length){
  const tk=tokens[i]
  if(/^[A-Za-z]$/.test(tk)){cmd=tk;i++;if(cmd==='Z'||cmd==='z'){if(cur.length){cur.push([sx,sy]);paths.push(cur);cur=[]}}continue}
  const v=parseFloat(tk)
  if(cmd==='M'||cmd==='L'){
   const y=parseFloat(tokens[i+1]);i+=2
   if(cmd==='M'){if(cur.length)paths.push(cur);cur=[[v,y]];sx=v;sy=y;cmd='L'}
   else cur.push([v,y])
   cx=v;cy=y
  }else if(cmd==='H'){
   i++;cx=v;cur.push([cx,cy])
  }else if(cmd==='V'){
   i++;cy=v;cur.push([cx,cy])
  }else{i++}
 }
 if(cur.length)paths.push(cur)
 return paths
}

/* Extract raw joint chains for high-detail Canvas 2D rendering */
function extractStudioModel(pose,spec,type,phase){
 const hd=pose.head||[32,18]
 const bodyPts=(pose.body||[]).map(parsePoly).filter(a=>a.length>=2)
 const frontPts=(pose.front||[]).map(parsePoly).filter(a=>a.length>=2)
 const backPts=(pose.back||[]).map(parsePoly).filter(a=>a.length>=2)

 let isFront=false,lSh=null,rSh=null,sh=[32,26],hip=[32,40],plankLeg=null
 if(bodyPts.length>=2&&bodyPts[0].length===2&&bodyPts[1].length===2){
  isFront=true
  lSh=bodyPts[0][0];rSh=bodyPts[0][1]
  if(lSh[0]>rSh[0]){const t=lSh;lSh=rSh;rSh=t}
  const b1=bodyPts[1]
  if(dist2(b1[0],hd)<=dist2(b1[1],hd)){sh=b1[0];hip=b1[1]}else{sh=b1[1];hip=b1[0]}
 }else if(bodyPts.length>=1){
  const b0=bodyPts[0]
  if(b0.length>=3){
   if(dist2(b0[0],hd)<=dist2(b0[b0.length-1],hd)){
    sh=b0[0];hip=b0[1];plankLeg=[b0[1],lerpPt(b0[1],b0[2],0.5),b0[2]]
   }else{
    sh=b0[b0.length-1];hip=b0[1];plankLeg=[b0[1],lerpPt(b0[1],b0[0],0.5),b0[0]]
   }
  }else{
   if(dist2(b0[0],hd)<=dist2(b0[1],hd)){sh=b0[0];hip=b0[1]}else{sh=b0[1];hip=b0[0]}
  }
 }

 const classify=chains=>{
  const arms=[],legs=[]
  chains.forEach(c=>{
   const dS=isFront?Math.min(dist2(c[0],sh),dist2(c[0],lSh),dist2(c[0],rSh)):dist2(c[0],sh)
   const dH=dist2(c[0],hip)
   if(dS<=dH)arms.push(c);else legs.push(c)
  })
  return {arms,legs}
 }
 const fr=classify(frontPts),bk=classify(backPts)
 if(plankLeg)fr.legs.unshift(plankLeg)

 const u=normVec(hip[0]-sh[0],hip[1]-sh[1],0,1)
 const midT=lerpPt(sh,hip,0.5)
 let fVec=[1,0]
 if(!isFront){
  const p1=[-u[1],u[0]],p2=[u[1],-u[0]]
  let rx=0,ry=0,cnt=0
  fr.arms.forEach(a=>{const p=a[a.length-1];rx+=p[0]-midT[0];ry+=p[1]-midT[1];cnt++})
  fr.legs.forEach(l=>{if(l.length>=2){rx+=(l[1][0]-midT[0])*1.2;ry+=(l[1][1]-midT[1])*1.2;cnt+=1.2}})
  fVec=cnt>0?((rx*p1[0]+ry*p1[1])>=(rx*p2[0]+ry*p2[1])?p1:p2):(p1[0]>=0?p1:p2)
 }

 const bkArms=bk.arms.slice(),bkLegs=bk.legs.slice()
 if(!isFront&&!bkArms.length&&!bkLegs.length&&!UNILATERAL_RIGS.has(type)){
  const ox=fVec[0]>=0?-1.8:1.8,oy=-0.9
  const shift=c=>c.map(p=>[p[0]+ox,p[1]+oy])
  if(fr.legs.length===1)bkLegs.push(shift(fr.legs[0]))
  if(fr.arms.length===1)bkArms.push(shift(fr.arms[0]))
 }

 const up=normVec(hd[0]-sh[0],hd[1]-sh[1],0,-1)
 const headAngle=Math.atan2(up[1],up[0])+Math.PI/2
 let headFlip=1
 if(!isFront){
  const localRight=[-up[1],up[0]]
  headFlip=(localRight[0]*fVec[0]+localRight[1]*fVec[1])>=0?1:-1
 }

 return {hd,sh,hip,isFront,lSh,rSh,u,fVec,frArms:fr.arms,frLegs:fr.legs,bkArms,bkLegs,headAngle,headFlip,phase}
}

/* ==================== STUDIO BACKDROP ==================== */
function drawStudioBackdrop(ctx,floorY){
 // Bright architectural studio wall
 const wall=ctx.createLinearGradient(0,0,0,floorY)
 wall.addColorStop(0,'#f6f8fa')
 wall.addColorStop(0.75,'#edf0f4')
 wall.addColorStop(1,'#e3e7ec')
 ctx.fillStyle=wall
 ctx.fillRect(0,0,64,floorY)

 // Subtle studio corner wall perspective (like the reference photo)
 const rightWall=ctx.createLinearGradient(52,0,64,0)
 rightWall.addColorStop(0,'rgba(205,212,220,0)')
 rightWall.addColorStop(0.25,'rgba(195,203,212,0.28)')
 rightWall.addColorStop(1,'rgba(244,246,249,0.55)')
 ctx.fillStyle=rightWall
 ctx.fillRect(52,0,12,floorY)

 // Subtle vertical studio corner line
 ctx.strokeStyle='rgba(175,184,194,0.35)'
 ctx.lineWidth=0.35
 ctx.beginPath();ctx.moveTo(54,0);ctx.lineTo(54,floorY);ctx.stroke()

 // Crisp white baseboard trim
 ctx.fillStyle='#ffffff'
 ctx.fillRect(0,floorY-2.2,64,2.2)
 ctx.strokeStyle='rgba(180,188,198,0.45)'
 ctx.lineWidth=0.28
 ctx.beginPath();ctx.moveTo(0,floorY-2.2);ctx.lineTo(64,floorY-2.2);ctx.stroke()

 // Warm gray architectural studio floor
 const fl=ctx.createLinearGradient(0,floorY,0,64)
 fl.addColorStop(0,'#cbc7c0')
 fl.addColorStop(0.45,'#c1bdb5')
 fl.addColorStop(1,'#b2ada5')
 ctx.fillStyle=fl
 ctx.fillRect(0,floorY,64,64-floorY)

 // Subtle floor perspective edge line
 ctx.strokeStyle='rgba(120,115,108,0.32)'
 ctx.lineWidth=0.35
 ctx.beginPath();ctx.moveTo(0,floorY);ctx.lineTo(64,floorY);ctx.stroke()
}

function drawSoftShadow(ctx,cx,cy,rx,ry,alpha=0.26){
 const g=ctx.createRadialGradient(cx,cy,rx*0.1,cx,cy,rx)
 g.addColorStop(0,'rgba(28,32,38,'+alpha+')')
 g.addColorStop(0.65,'rgba(28,32,38,'+(alpha*0.42)+')')
 g.addColorStop(1,'rgba(28,32,38,0)')
 ctx.save()
 ctx.translate(cx,cy)
 ctx.scale(1,ry/Math.max(0.1,rx))
 ctx.beginPath()
 ctx.arc(0,0,rx,0,Math.PI*2)
 ctx.fillStyle=g
 ctx.fill()
 ctx.restore()
}

/* WebView-safe rounded rectangle path helper (compatible down to API 26 WebViews) */
function rrect(ctx,x,y,w,h,r){
 const rad=Math.min(Math.max(0,r),Math.abs(w)/2,Math.abs(h)/2)
 ctx.beginPath()
 ctx.moveTo(x+rad,y)
 ctx.lineTo(x+w-rad,y)
 ctx.quadraticCurveTo(x+w,y,x+w,y+rad)
 ctx.lineTo(x+w,y+h-rad)
 ctx.quadraticCurveTo(x+w,y+h,x+w-rad,y+h)
 ctx.lineTo(x+rad,y+h)
 ctx.quadraticCurveTo(x,y+h,x,y+h-rad)
 ctx.lineTo(x,y+rad)
 ctx.quadraticCurveTo(x,y,x+rad,y)
 ctx.closePath()
}

/* ==================== COMMERCIAL GYM EQUIPMENT ==================== */
function drawUpholsteredPad(ctx,pad){
 const {a,b,t,type}=pad
 const dx=b[0]-a[0],dy=b[1]-a[1],L=Math.max(0.1,Math.hypot(dx,dy))
 const ang=Math.atan2(dy,dx)
 ctx.save()
 ctx.translate((a[0]+b[0])/2,(a[1]+b[1])/2)
 ctx.rotate(ang)
 const halfL=L/2+0.7,halfT=t/2

 // Soft cast shadow under cushion
 ctx.fillStyle='rgba(20,24,30,0.18)'
 rrect(ctx,-halfL+0.3,-halfT+0.55,halfL*2,halfT*2,type==='roller'?halfT:1.3)
 ctx.fill()

 // 3D padded black leather cushion gradient
 const g=ctx.createLinearGradient(0,-halfT,0,halfT)
 g.addColorStop(0,'#4c535d')
 g.addColorStop(0.28,'#2c3138')
 g.addColorStop(0.75,'#1d2025')
 g.addColorStop(1,'#111317')
 ctx.fillStyle=g
 rrect(ctx,-halfL,-halfT,halfL*2,halfT*2,type==='roller'?halfT:1.3)
 ctx.fill()

 // Glossy vinyl leather specular rim along top edge
 ctx.strokeStyle='rgba(255,255,255,0.22)'
 ctx.lineWidth=0.35
 ctx.beginPath()
 ctx.moveTo(-halfL+1.1,-halfT+0.45)
 ctx.lineTo(halfL-1.1,-halfT+0.45)
 ctx.stroke()
 ctx.restore()
}

function drawSteelTube(ctx,pts,width=2.1,isChrome=false){
 if(pts.length<2)return
 const trace=()=>{
  ctx.beginPath()
  ctx.moveTo(pts[0][0],pts[0][1])
  for(let i=1;i<pts.length;i++)ctx.lineTo(pts[i][0],pts[i][1])
 }
 ctx.lineCap='round';ctx.lineJoin='round'
 // Soft drop shadow
 ctx.save()
 ctx.translate(0.35,0.45)
 trace();ctx.strokeStyle='rgba(25,30,36,0.16)';ctx.lineWidth=width+0.4;ctx.stroke()
 ctx.restore()
 // Main tubular steel body (#374151 charcoal frame, #16A34A emerald moving components)
 trace()
 ctx.strokeStyle=isChrome?'#16A34A':'#374151'
 ctx.lineWidth=width
 ctx.stroke()
 // Specular metallic ridge on lit edge
 ctx.save()
 ctx.translate(-0.22,-0.22)
 trace()
 ctx.strokeStyle=isChrome?'#4ADE80':'#9CA3AF'
 ctx.lineWidth=width*0.34
 ctx.stroke()
 ctx.restore()
}

function drawRealisticMachine(ctx,pose,type){
 const floorY=pose.floor||56
 // Static tubular commercial steel frame
 ;(pose.machine||[]).forEach(d=>{
  parseSvgSubpaths(d).forEach(pts=>{
   drawSteelTube(ctx,pts,2.15,false)
   // Rubber floor stabilizer feet where vertical posts touch the floor
   pts.forEach(p=>{
    if(Math.abs(p[1]-floorY)<1.2){
     drawSoftShadow(ctx,p[0],floorY+0.3,2.6,0.7,0.22)
     ctx.fillStyle='#181b1f'
     rrect(ctx,p[0]-1.6,floorY-0.9,3.2,1.1,0.4);ctx.fill()
    }
   })
  })
 })

 // Commercial weight stack tower (chrome twin guide rods + beveled cast-iron plates + red selector pin)
 if(pose.stack){
  const [sx,sy,sw,sh]=pose.stack
  // Brushed chrome guide rods behind the moving stack
  ctx.strokeStyle='#b4bdc7';ctx.lineWidth=0.55
  ctx.beginPath()
  ctx.moveTo(sx+sw*0.25,Math.min(12,sy-4));ctx.lineTo(sx+sw*0.25,floorY-1)
  ctx.moveTo(sx+sw*0.75,Math.min(12,sy-4));ctx.lineTo(sx+sw*0.75,floorY-1)
  ctx.stroke()

  // Stacked beveled iron plates
  const plateCount=5,ph=sh/plateCount
  for(let i=0;i<plateCount;i++){
   const py=sy+i*ph
   const pg=ctx.createLinearGradient(sx,py,sx+sw,py)
   pg.addColorStop(0,'#464e57');pg.addColorStop(0.35,'#2a2f36');pg.addColorStop(1,'#181b1f')
   ctx.fillStyle=pg
   rrect(ctx,sx,py+0.15,sw,ph-0.28,0.45);ctx.fill()
   ctx.fillStyle='rgba(255,255,255,0.16)'
   ctx.fillRect(sx+0.3,py+0.25,sw-0.6,0.25)
  }
  // Bright green adjustment selector pin (#4ADE80)
  ctx.fillStyle='#4ADE80'
  ctx.beginPath();ctx.arc(sx+sw*0.5,sy+sh*0.6,0.72,0,Math.PI*2);ctx.fill()
 }

 // Grooved aluminum pulley wheels
 ;(pose.machineCircles||[]).forEach(c=>{
  const [cx,cy,r]=c
  const pg=ctx.createRadialGradient(cx-r*0.3,cy-r*0.3,r*0.15,cx,cy,r)
  pg.addColorStop(0,'#cfd6de');pg.addColorStop(0.55,'#6b747e');pg.addColorStop(1,'#2a2f36')
  ctx.fillStyle=pg
  ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.fill()
  ctx.strokeStyle='#1f2429';ctx.lineWidth=0.45;ctx.stroke()
  ctx.fillStyle='#e5ebf2';ctx.beginPath();ctx.arc(cx,cy,r*0.28,0,Math.PI*2);ctx.fill()
 })

 // Tensioned braided steel cables
 ;(pose.cables||[]).forEach(d=>{
  parseSvgSubpaths(d).forEach(pts=>{
   if(pts.length<2)return
   ctx.beginPath();ctx.moveTo(pts[0][0],pts[0][1])
   for(let i=1;i<pts.length;i++)ctx.lineTo(pts[i][0],pts[i][1])
   ctx.strokeStyle='#3d454f';ctx.lineWidth=0.85;ctx.stroke()
   ctx.strokeStyle='rgba(220,230,240,0.55)';ctx.lineWidth=0.28;ctx.stroke()
  })
 })

 // Upholstered cushions & rollers for this machine
 ;(MACHINE_PADS[type]||[]).forEach(pad=>drawUpholsteredPad(ctx,pad))

 // 3D glossy emerald-green Swiss ball / exercise ball
 if(pose.ball){
  const [bx,by,br]=pose.ball
  drawSoftShadow(ctx,bx,Math.min(floorY+0.4,by+br+0.5),br*0.82,1.3,0.28)
  const bg=ctx.createRadialGradient(bx-br*0.34,by-br*0.36,br*0.1,bx,by,br)
  bg.addColorStop(0,'#86efac')
  bg.addColorStop(0.28,'#22C55E')
  bg.addColorStop(0.75,'#16A34A')
  bg.addColorStop(1,'#14532d')
  ctx.fillStyle=bg
  ctx.beginPath();ctx.arc(bx,by,br,0,Math.PI*2);ctx.fill()
  // Anti-burst molded horizontal grip rings
  ctx.save()
  ctx.beginPath();ctx.arc(bx,by,br,0,Math.PI*2);ctx.clip()
  ctx.strokeStyle='rgba(255,255,255,0.18)';ctx.lineWidth=0.35
  for(const off of [-br*0.32,0,br*0.32]){
   ctx.beginPath();ctx.ellipse(bx,by+off,br*0.98,br*0.22,0,0,Math.PI*2);ctx.stroke()
  }
  ctx.restore()
 }

 // Moving chrome bars / machine levers / handles
 ;(pose.dynMachine||[]).forEach(d=>{
  parseSvgSubpaths(d).forEach(pts=>drawSteelTube(ctx,pts,1.75,true))
 })
}

function drawRealisticWeights(ctx,pose,type){
 const isRoller=type==='leg_extension'||type==='leg_curl_seated'||type==='leg_curl_lying'
 ;(pose.weights||[]).forEach(w=>{
  const [wx,wy,wr]=w
  if(isRoller){
   // Cylindrical black leather ankle foam roller
   const rg=ctx.createRadialGradient(wx-wr*0.3,wy-wr*0.35,wr*0.1,wx,wy,wr)
   rg.addColorStop(0,'#545c66');rg.addColorStop(0.55,'#25292e');rg.addColorStop(1,'#111317')
   ctx.fillStyle=rg
   ctx.beginPath();ctx.arc(wx,wy,wr,0,Math.PI*2);ctx.fill()
   ctx.fillStyle='#9aa4af';ctx.beginPath();ctx.arc(wx,wy,wr*0.28,0,Math.PI*2);ctx.fill()
  }else{
   // Matte charcoal Olympic rubber bumper plate with chrome center sleeve
   const wg=ctx.createRadialGradient(wx-wr*0.3,wy-wr*0.3,wr*0.15,wx,wy,wr)
   wg.addColorStop(0,'#4f565f');wg.addColorStop(0.62,'#262a30');wg.addColorStop(1,'#131519')
   ctx.fillStyle=wg
   ctx.beginPath();ctx.arc(wx,wy,wr,0,Math.PI*2);ctx.fill()
   ctx.strokeStyle='rgba(255,255,255,0.18)';ctx.lineWidth=0.4
   ctx.beginPath();ctx.arc(wx,wy,wr*0.76,0,Math.PI*2);ctx.stroke()
   const hub=ctx.createRadialGradient(wx-wr*0.1,wy-wr*0.1,0.1,wx,wy,wr*0.36)
   hub.addColorStop(0,'#eef2f6');hub.addColorStop(1,'#6d7682')
   ctx.fillStyle=hub
   ctx.beginPath();ctx.arc(wx,wy,Math.max(0.85,wr*0.34),0,Math.PI*2);ctx.fill()
  }
 })
}

/* ==================== 3D-SHADED ANATOMICAL HUMAN ==================== */
function traceLimb(ctx,a,b,r1,r2,bulgeL=0,bulgeR=0){
 const dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy)
 ctx.beginPath()
 if(L<0.12){ctx.arc(a[0],a[1],Math.max(r1,r2),0,Math.PI*2);return}
 const ux=dx/L,uy=dy/L,nx=-uy,ny=ux
 const aL=[a[0]+nx*r1,a[1]+ny*r1],aR=[a[0]-nx*r1,a[1]-ny*r1]
 const bL=[b[0]+nx*r2,b[1]+ny*r2],bR=[b[0]-nx*r2,b[1]-ny*r2]
 const mid=lerpPt(a,b,0.38),mr=r1*0.62+r2*0.38
 const mL=[mid[0]+nx*(mr+bulgeL),mid[1]+ny*(mr+bulgeL)]
 const mR=[mid[0]-nx*(mr+bulgeR),mid[1]-ny*(mr+bulgeR)]
 const bCap=[b[0]+ux*r2*1.04,b[1]+uy*r2*1.04]
 const bCL=[b[0]+ux*r2*0.92+nx*r2*0.72,b[1]+uy*r2*0.92+ny*r2*0.72]
 const bCR=[b[0]+ux*r2*0.92-nx*r2*0.72,b[1]+uy*r2*0.92-ny*r2*0.72]
 const aCap=[a[0]-ux*r1*1.04,a[1]-uy*r1*1.04]
 const aCL=[a[0]-ux*r1*0.92+nx*r1*0.72,a[1]-uy*r1*0.92+ny*r1*0.72]
 const aCR=[a[0]-ux*r1*0.92-nx*r1*0.72,a[1]-uy*r1*0.92-ny*r1*0.72]
 ctx.moveTo(aL[0],aL[1])
 ctx.quadraticCurveTo(mL[0],mL[1],bL[0],bL[1])
 ctx.quadraticCurveTo(bCL[0],bCL[1],bCap[0],bCap[1])
 ctx.quadraticCurveTo(bCR[0],bCR[1],bR[0],bR[1])
 ctx.quadraticCurveTo(mR[0],mR[1],aR[0],aR[1])
 ctx.quadraticCurveTo(aCR[0],aCR[1],aCap[0],aCap[1])
 ctx.quadraticCurveTo(aCL[0],aCL[1],aL[0],aL[1])
 ctx.closePath()
}

/* Cylindrical 3D studio-lit gradient across any bone segment */
function fillCylindrical(ctx,a,b,r,cLit,cMid,cDark,outline){
 const dx=b[0]-a[0],dy=b[1]-a[1],L=Math.max(0.1,Math.hypot(dx,dy))
 // Choose normal pointing mostly upward/left toward studio key light
 let nx=-dy/L,ny=dx/L
 if(ny>0.25||(Math.abs(ny)<=0.25&&nx>0)){nx=-nx;ny=-ny}
 const m=lerpPt(a,b,0.5)
 const g=ctx.createLinearGradient(m[0]+nx*r,m[1]+ny*r,m[0]-nx*r,m[1]-ny*r)
 g.addColorStop(0,cLit);g.addColorStop(0.52,cMid);g.addColorStop(1,cDark)
 ctx.fillStyle=g;ctx.fill()
 if(outline){ctx.strokeStyle=outline;ctx.lineWidth=0.3;ctx.stroke()}
}

function drawStudioSneaker(ctx,ank,toe,knee,fVec,isFront,isFar){
 let fd
 if(toe&&Math.hypot(toe[0]-ank[0],toe[1]-ank[1])>0.5)fd=normVec(toe[0]-ank[0],toe[1]-ank[1],1,0)
 else if(isFront)fd=normVec(ank[0]-32,1.2,0.5,0.8)
 else{
  const shn=normVec(ank[0]-knee[0],ank[1]-knee[1],0,1)
  const p1=[-shn[1],shn[0]],p2=[shn[1],-shn[0]]
  fd=(p1[0]*fVec[0]+p1[1]*fVec[1])>=(p2[0]*fVec[0]+p2[1]*fVec[1])?p1:p2
 }
 const dn=normVec(ank[0]-knee[0],ank[1]-knee[1],0,1)
 const heel=addVec(ank,fd,-1.65)
 const heelBot=addVec(heel,dn,1.6)
 const toeTip=addVec(ank,fd,3.8)
 const toeBot=addVec(toeTip,dn,1.6)
 const vamp=addVec(addVec(ank,fd,1.4),dn,-0.55)
 const collar=addVec(addVec(ank,fd,-0.8),dn,-1.05)

 // Matte-black athletic knit upper (matching reference screenshot!)
 ctx.beginPath()
 ctx.moveTo(collar[0],collar[1])
 ctx.lineTo(vamp[0],vamp[1])
 ctx.quadraticCurveTo(toeTip[0]+fd[0]*0.7,toeTip[1]+fd[1]*0.7,toeBot[0],toeBot[1])
 ctx.lineTo(heelBot[0],heelBot[1])
 ctx.quadraticCurveTo(heel[0]-fd[0]*0.55,heel[1]-fd[1]*0.55,collar[0],collar[1])
 ctx.closePath()
 const ug=ctx.createLinearGradient(collar[0],collar[1],heelBot[0],heelBot[1])
 ug.addColorStop(0,isFar?'#282c31':'#3c4148')
 ug.addColorStop(0.6,isFar?'#191c20':'#23272c')
 ug.addColorStop(1,'#111316')
 ctx.fillStyle=ug;ctx.fill()

 // Crisp white sculpted running foam midsole
 ctx.lineCap='round'
 ctx.beginPath();ctx.moveTo(heelBot[0],heelBot[1]);ctx.lineTo(toeBot[0],toeBot[1])
 ctx.strokeStyle=isFar?'#d4d9df':'#f8fafc';ctx.lineWidth=1.05;ctx.stroke()

 // Dark rubber outsole tread under midsole
 const treadH=addVec(heelBot,dn,0.52),treadT=addVec(toeBot,dn,0.52)
 ctx.beginPath();ctx.moveTo(treadH[0],treadH[1]);ctx.lineTo(treadT[0],treadT[1])
 ctx.strokeStyle='#181b1f';ctx.lineWidth=0.4;ctx.stroke()
}

function drawStudioLimbSet(ctx,arms,legs,model,isFar){
 const skLit=isFar?'#d6a384':'#f6cfb0'
 const skMid=isFar?'#be8769':'#e3ad89'
 const skDrk=isFar?'#97654c':'#b87d5e'
 const skOut=isFar?'rgba(110,72,52,0.35)':'rgba(145,95,68,0.42)'
 const shLit=isFar?'#3a3f46':'#525963',shMid=isFar?'#292d33':'#393f47',shDrk=isFar?'#1b1e23':'#22262c'
 const slLit=isFar?'#2b3b57':'#3d5274',slMid=isFar?'#1e2a40':'#26354e',slDrk=isFar?'#121b2b':'#162033'

 legs.forEach(lg=>{
  if(lg.length>=3){
   // Calf / shin (3D shaded gastrocnemius)
   traceLimb(ctx,lg[1],lg[2],1.95,1.08,0.12,0.52)
   fillCylindrical(ctx,lg[1],lg[2],2.1,skLit,skMid,skDrk,skOut)
   drawStudioSneaker(ctx,lg[2],lg[3]||null,lg[1],model.fVec,model.isFront,isFar)
  }
  if(lg.length>=2){
   // Bare lower thigh + knee cap
   const midTh=lerpPt(lg[0],lg[1],0.42)
   traceLimb(ctx,midTh,lg[1],2.55,1.95,0.25,0.1)
   fillCylindrical(ctx,midTh,lg[1],2.6,skLit,skMid,skDrk,skOut)
   // Charcoal athletic shorts leg covering upper thigh
   const shEnd=lerpPt(lg[0],lg[1],0.56)
   traceLimb(ctx,lg[0],shEnd,3.1,2.6,0.22,0.12)
   fillCylindrical(ctx,lg[0],shEnd,3.1,shLit,shMid,shDrk,'rgba(20,24,30,0.25)')
  }
 })

 arms.forEach(ar=>{
  if(ar.length>=3){
   // Forearm
   traceLimb(ctx,ar[1],ar[2],1.55,0.98,0.16,0.08)
   fillCylindrical(ctx,ar[1],ar[2],1.6,skLit,skMid,skDrk,skOut)
   // Realistic sculpted hand/fist
   const h=ar[2]
   const hg=ctx.createRadialGradient(h[0]-0.45,h[1]-0.45,0.2,h[0],h[1],1.55)
   hg.addColorStop(0,skLit);hg.addColorStop(0.65,skMid);hg.addColorStop(1,skDrk)
   ctx.fillStyle=hg;ctx.beginPath();ctx.arc(h[0],h[1],1.45,0,Math.PI*2);ctx.fill()
   ctx.strokeStyle=skOut;ctx.lineWidth=0.28;ctx.stroke()
  }else if(ar.length===2){
   const h=ar[1]
   ctx.fillStyle=skMid;ctx.beginPath();ctx.arc(h[0],h[1],1.4,0,Math.PI*2);ctx.fill()
  }
  if(ar.length>=2){
   // Bare lower bicep/tricep
   const slStart=lerpPt(ar[0],ar[1],0.25)
   traceLimb(ctx,slStart,ar[1],2.0,1.52,0.28,0.16)
   fillCylindrical(ctx,slStart,ar[1],2.0,skLit,skMid,skDrk,skOut)
   // Fitted navy T-shirt short sleeve
   const slEnd=lerpPt(ar[0],ar[1],0.42)
   traceLimb(ctx,ar[0],slEnd,2.4,2.08,0.16,0.12)
   fillCylindrical(ctx,ar[0],slEnd,2.4,slLit,slMid,slDrk,'rgba(16,24,38,0.28)')
  }
 })
}

function drawStudioTorso(ctx,model){
 const {sh,hip,u,fVec,isFront,lSh,rSh}=model
 const L=Math.max(6,Math.hypot(hip[0]-sh[0],hip[1]-sh[1]))

 // 3D shaded neck
 traceLimb(ctx,sh,lerpPt(sh,model.hd,0.82),1.65,1.38,0.08,0.08)
 fillCylindrical(ctx,sh,model.hd,1.6,'#f4cca9','#dfa784','#b57a5b','rgba(140,92,65,0.3)')

 if(isFront){
  const rVec=normVec(rSh[0]-lSh[0],rSh[1]-lSh[1],1,0)
  const sw=Math.max(4.7,Math.hypot(rSh[0]-lSh[0],rSh[1]-lSh[1])*0.57)
  const ww=sw*0.62,hw=sw*0.73
  const topL=addVec(addVec(sh,u,-1.4),rVec,-sw),topR=addVec(addVec(sh,u,-1.4),rVec,sw)
  const chL=addVec(addVec(sh,u,L*0.28),rVec,-sw*0.92),chR=addVec(addVec(sh,u,L*0.28),rVec,sw*0.92)
  const wL=addVec(addVec(sh,u,L*0.73),rVec,-ww),wR=addVec(addVec(sh,u,L*0.73),rVec,ww)
  const hL=addVec(addVec(sh,u,L*1.05),rVec,-hw),hR=addVec(addVec(sh,u,L*1.05),rVec,hw)
  const cr=addVec(sh,u,L*1.16)

  // Charcoal shorts pelvis
  ctx.beginPath()
  ctx.moveTo(wL[0],wL[1]);ctx.lineTo(wR[0],wR[1])
  ctx.quadraticCurveTo(hR[0],hR[1],addVec(cr,rVec,hw*0.65)[0],addVec(cr,rVec,hw*0.65)[1])
  ctx.lineTo(cr[0],cr[1])
  ctx.lineTo(addVec(cr,rVec,-hw*0.65)[0],addVec(cr,rVec,-hw*0.65)[1])
  ctx.quadraticCurveTo(hL[0],hL[1],wL[0],wL[1]);ctx.closePath()
  const shg=ctx.createLinearGradient(wL[0],wL[1],wR[0],wR[1])
  shg.addColorStop(0,'#4e555f');shg.addColorStop(0.5,'#373c44');shg.addColorStop(1,'#22262b')
  ctx.fillStyle=shg;ctx.fill()

  // Navy athletic T-shirt
  ctx.beginPath()
  ctx.moveTo(topL[0],topL[1])
  ctx.quadraticCurveTo(sh[0]-u[0]*2,sh[1]-u[1]*2,topR[0],topR[1])
  ctx.quadraticCurveTo(chR[0],chR[1],wR[0],wR[1])
  ctx.lineTo(wL[0],wL[1])
  ctx.quadraticCurveTo(chL[0],chL[1],topL[0],topL[1]);ctx.closePath()
  const tg=ctx.createLinearGradient(topL[0],topL[1],topR[0],wR[1])
  tg.addColorStop(0,'#3f5578');tg.addColorStop(0.45,'#273752');tg.addColorStop(1,'#162133')
  ctx.fillStyle=tg;ctx.fill()
  ctx.strokeStyle='rgba(15,23,38,0.28)';ctx.lineWidth=0.35;ctx.stroke()

  // Crew neck collar trim
  const nc=addVec(sh,u,1.2)
  ctx.beginPath()
  ctx.moveTo(addVec(sh,rVec,-2.0)[0],addVec(sh,rVec,-2.0)[1])
  ctx.quadraticCurveTo(nc[0],nc[1],addVec(sh,rVec,2.0)[0],addVec(sh,rVec,2.0)[1])
  ctx.strokeStyle='rgba(150,175,210,0.35)';ctx.lineWidth=0.65;ctx.stroke()
 }else{
  const pTop=addVec(sh,u,-1.4),pCh=addVec(sh,u,L*0.26),pW=addVec(sh,u,L*0.72),pH=addVec(sh,u,L*0.97),pPl=addVec(sh,u,L*1.12)
  const shF=addVec(pTop,fVec,2.35),shB=addVec(pTop,fVec,-2.25)
  const chF=addVec(pCh,fVec,3.45),chB=addVec(pCh,fVec,-2.7)
  const wF=addVec(pW,fVec,2.4),wB=addVec(pW,fVec,-2.2)
  const hF=addVec(pH,fVec,2.6),hB=addVec(pH,fVec,-3.2)
  const plF=addVec(pPl,fVec,1.85),plB=addVec(pPl,fVec,-2.25)

  // Charcoal athletic shorts
  ctx.beginPath()
  ctx.moveTo(wF[0],wF[1]);ctx.quadraticCurveTo(hF[0],hF[1],plF[0],plF[1])
  ctx.lineTo(plB[0],plB[1]);ctx.quadraticCurveTo(hB[0],hB[1],wB[0],wB[1]);ctx.closePath()
  const sg=ctx.createLinearGradient(hF[0],hF[1],hB[0],hB[1])
  sg.addColorStop(0,'#535a64');sg.addColorStop(0.55,'#383e46');sg.addColorStop(1,'#22262c')
  ctx.fillStyle=sg;ctx.fill()

  // Fitted deep navy T-shirt
  ctx.beginPath()
  ctx.moveTo(shF[0],shF[1]);ctx.quadraticCurveTo(chF[0],chF[1],wF[0],wF[1])
  ctx.lineTo(wB[0],wB[1]);ctx.quadraticCurveTo(chB[0],chB[1],shB[0],shB[1])
  ctx.quadraticCurveTo(sh[0]-u[0]*2.2,sh[1]-u[1]*2.2,shF[0],shF[1]);ctx.closePath()
  const tg=ctx.createLinearGradient(chF[0],chF[1],chB[0],chB[1])
  tg.addColorStop(0,'#3f5476');tg.addColorStop(0.52,'#26354f');tg.addColorStop(1,'#152032')
  ctx.fillStyle=tg;ctx.fill()
  ctx.strokeStyle='rgba(15,23,38,0.28)';ctx.lineWidth=0.32;ctx.stroke()

  // Subtle fabric fold / shirt hem highlight
  ctx.beginPath();ctx.moveTo(wF[0],wF[1]);ctx.lineTo(wB[0],wB[1])
  ctx.strokeStyle='rgba(160,185,220,0.25)';ctx.lineWidth=0.45;ctx.stroke()
 }
}

function drawStudioHead(ctx,model){
 ctx.save()
 ctx.translate(model.hd[0],model.hd[1])
 ctx.rotate(model.headAngle)
 if(!model.isFront)ctx.scale(model.headFlip,1)

 if(model.isFront){
  // Ears
  ctx.fillStyle='#dca482'
  ctx.beginPath();ctx.ellipse(-3.3,0.3,0.75,1.0,0,0,Math.PI*2);ctx.fill()
  ctx.beginPath();ctx.ellipse(3.3,0.3,0.75,1.0,0,0,Math.PI*2);ctx.fill()
  // 3D shaded oval head
  const hg=ctx.createRadialGradient(-1.1,-1.4,0.4,0,0,4.2)
  hg.addColorStop(0,'#f9d6b8');hg.addColorStop(0.62,'#e5ae8a');hg.addColorStop(1,'#ba8060')
  ctx.fillStyle=hg
  ctx.beginPath();ctx.ellipse(0,0,3.35,3.85,0,0,Math.PI*2);ctx.fill()
  ctx.strokeStyle='rgba(135,88,62,0.38)';ctx.lineWidth=0.32;ctx.stroke()
  // Layered dark-brown hair crown
  const hrg=ctx.createLinearGradient(0,-4.4,0,-0.4)
  hrg.addColorStop(0,'#523d31');hrg.addColorStop(0.55,'#35261d');hrg.addColorStop(1,'#211712')
  ctx.fillStyle=hrg
  ctx.beginPath()
  ctx.moveTo(-3.45,-0.5)
  ctx.bezierCurveTo(-3.7,-3.2,-2.1,-4.35,0,-4.35)
  ctx.bezierCurveTo(2.1,-4.35,3.7,-3.2,3.45,-0.5)
  ctx.bezierCurveTo(2.4,-2.0,1.2,-2.45,0,-2.45)
  ctx.bezierCurveTo(-1.2,-2.45,-2.4,-2.0,-3.45,-0.5)
  ctx.closePath();ctx.fill()
  // Eyebrows & natural eyes
  ctx.strokeStyle='#35261d';ctx.lineWidth=0.38
  ctx.beginPath();ctx.moveTo(-1.85,-0.65);ctx.lineTo(-0.75,-0.75);ctx.moveTo(0.75,-0.75);ctx.lineTo(1.85,-0.65);ctx.stroke()
  ctx.fillStyle='#231c18'
  ctx.beginPath();ctx.arc(-1.25,-0.05,0.38,0,Math.PI*2);ctx.arc(1.25,-0.05,0.38,0,Math.PI*2);ctx.fill()
  // Subtle mouth line
  ctx.strokeStyle='rgba(145,86,66,0.55)';ctx.lineWidth=0.35
  ctx.beginPath();ctx.moveTo(-0.75,1.85);ctx.quadraticCurveTo(0,2.1,0.75,1.85);ctx.stroke()
 }else{
  // Sculpted side-profile skull with realistic brow, nose, lips & jaw (facing +x)
  const hg=ctx.createRadialGradient(1.2,-1.3,0.4,0,0.2,4.4)
  hg.addColorStop(0,'#fad8ba');hg.addColorStop(0.58,'#e5ae8a');hg.addColorStop(1,'#b57a5b')
  ctx.fillStyle=hg
  ctx.beginPath()
  ctx.moveTo(-2.1,-3.45)
  ctx.bezierCurveTo(0.3,-4.25,2.75,-3.2,3.1,-1.25)
  ctx.lineTo(3.95,0.05) // nose tip
  ctx.lineTo(3.15,0.55)
  ctx.lineTo(3.25,1.15) // lips
  ctx.lineTo(2.95,1.6)
  ctx.bezierCurveTo(2.75,2.9,1.55,3.75,-0.2,3.75) // sculpted chin/jaw
  ctx.bezierCurveTo(-2.25,3.75,-3.65,2.15,-3.65,0.05)
  ctx.bezierCurveTo(-3.65,-1.55,-3.05,-2.95,-2.1,-3.45)
  ctx.closePath();ctx.fill()
  ctx.strokeStyle='rgba(135,88,62,0.38)';ctx.lineWidth=0.32;ctx.stroke()

  // Textured short dark-brown hair (matching the reference photo!)
  const hrg=ctx.createLinearGradient(-3.6,-4.2,2.6,1.2)
  hrg.addColorStop(0,'#574235');hrg.addColorStop(0.5,'#35261d');hrg.addColorStop(1,'#1f1611')
  ctx.fillStyle=hrg
  ctx.beginPath()
  ctx.moveTo(-2.7,-3.1)
  ctx.bezierCurveTo(-1.1,-4.6,1.9,-4.5,3.1,-2.5)
  ctx.bezierCurveTo(1.8,-2.85,0.3,-2.45,-0.5,-1.4)
  ctx.bezierCurveTo(-1.0,-0.75,-1.15,0.35,-1.65,1.55)
  ctx.bezierCurveTo(-3.0,1.35,-3.95,0.1,-3.85,-1.35)
  ctx.bezierCurveTo(-3.75,-2.15,-3.25,-2.7,-2.7,-3.1)
  ctx.closePath();ctx.fill()

  // Ear + inner crease
  ctx.fillStyle='#e1a884'
  ctx.beginPath();ctx.ellipse(-0.95,0.55,0.68,0.92,0.15,0,Math.PI*2);ctx.fill()
  ctx.strokeStyle='rgba(135,85,58,0.55)';ctx.lineWidth=0.28;ctx.stroke()

  // Eyebrow + natural eye
  ctx.strokeStyle='#35261d';ctx.lineWidth=0.38
  ctx.beginPath();ctx.moveTo(1.25,-1.05);ctx.lineTo(2.45,-1.0);ctx.stroke()
  ctx.fillStyle='#231c18'
  ctx.beginPath();ctx.arc(1.85,-0.48,0.38,0,Math.PI*2);ctx.fill()
 }
 ctx.restore()
}

/* ==================== FEATHERED MUSCLE GLOW & MOTION ARROW ==================== */
function drawFeatheredGlowSpot(ctx,a,b,radius,op){
 const steps=4
 for(let i=0;i<=steps;i++){
  const p=lerpPt(a,b,i/steps)
  const g=ctx.createRadialGradient(p[0],p[1],0,p[0],p[1],radius)
  g.addColorStop(0,'rgba(34,197,94,'+R(op*0.62)+')')
  g.addColorStop(0.5,'rgba(74,222,128,'+R(op*0.28)+')')
  g.addColorStop(1,'rgba(34,197,94,0)')
  ctx.fillStyle=g
  ctx.beginPath();ctx.arc(p[0],p[1],radius,0,Math.PI*2);ctx.fill()
 }
}

function drawStudioMuscleGlow(ctx,model,muscleStr){
 const m=(muscleStr||'').toLowerCase()
 const {sh,hip,u,fVec,isFront,lSh,rSh,frArms,frLegs,phase}=model
 const L=Math.max(6,Math.hypot(hip[0]-sh[0],hip[1]-sh[1]))
 const op=0.38+0.55*pingPong(phase)

 if(/chest|pec/.test(m)){
  if(isFront){
   const rV=normVec(rSh[0]-lSh[0],rSh[1]-lSh[1],1,0),c=addVec(sh,u,L*0.27)
   drawFeatheredGlowSpot(ctx,addVec(c,rV,-2.3),addVec(c,rV,2.3),3.4,op)
  }else{
   drawFeatheredGlowSpot(ctx,addVec(addVec(sh,u,L*0.14),fVec,1.8),addVec(addVec(sh,u,L*0.44),fVec,1.8),3.3,op)
  }
 }
 if(/back|lat|trap|rhomb|rear/.test(m)){
  if(isFront){
   const rV=normVec(rSh[0]-lSh[0],rSh[1]-lSh[1],1,0)
   drawFeatheredGlowSpot(ctx,addVec(addVec(sh,u,L*0.16),rV,-3.2),addVec(addVec(sh,u,L*0.55),rV,-2.4),3.0,op)
   drawFeatheredGlowSpot(ctx,addVec(addVec(sh,u,L*0.16),rV,3.2),addVec(addVec(sh,u,L*0.55),rV,2.4),3.0,op)
  }else{
   drawFeatheredGlowSpot(ctx,addVec(addVec(sh,u,L*0.14),fVec,-1.7),addVec(addVec(sh,u,L*0.58),fVec,-1.5),3.3,op)
  }
 }
 if(/abs|core|oblique/.test(m)){
  const p1=isFront?addVec(sh,u,L*0.38):addVec(addVec(sh,u,L*0.40),fVec,1.6)
  const p2=isFront?addVec(sh,u,L*0.76):addVec(addVec(sh,u,L*0.76),fVec,1.5)
  drawFeatheredGlowSpot(ctx,p1,p2,3.1,op)
 }
 if(/shoulder|delt|trap|neck/.test(m)){
  if(isFront){drawFeatheredGlowSpot(ctx,lSh,lSh,3.5,op);drawFeatheredGlowSpot(ctx,rSh,rSh,3.5,op)}
  else drawFeatheredGlowSpot(ctx,sh,sh,3.6,op)
 }
 if(/bicep|tricep|arm/.test(m)){
  frArms.forEach(a=>{if(a.length>=2)drawFeatheredGlowSpot(ctx,lerpPt(a[0],a[1],0.25),lerpPt(a[0],a[1],0.78),2.8,op)})
 }
 if(/forearm|wrist/.test(m)){
  frArms.forEach(a=>{if(a.length>=3)drawFeatheredGlowSpot(ctx,lerpPt(a[1],a[2],0.18),lerpPt(a[1],a[2],0.75),2.4,op)})
 }
 if(/glute|hip/.test(m)){
  const gp=isFront?addVec(hip,u,0.5):addVec(hip,fVec,-1.8)
  drawFeatheredGlowSpot(ctx,gp,gp,3.8,op)
 }
 if(/quad|hamstring|posterior|leg|thigh|full\s*body|cardio/.test(m)){
  frLegs.forEach(lg=>{if(lg.length>=2)drawFeatheredGlowSpot(ctx,lerpPt(lg[0],lg[1],0.28),lerpPt(lg[0],lg[1],0.80),3.3,op)})
 }
 if(/calf|calves/.test(m)){
  frLegs.forEach(lg=>{if(lg.length>=3)drawFeatheredGlowSpot(ctx,lerpPt(lg[1],lg[2],0.18),lerpPt(lg[1],lg[2],0.68),2.8,op)})
 }
}

/* Crisp sky-blue directional arrow (like reference photo) showing live motion direction */
function drawMotionArrow(ctx,spec,type,phase,curModel){
 const nextP=(phase+0.04)%1
 const nextModel=extractStudioModel(spec.pose(nextP),spec,type,nextP)
 // Find the joint moving the fastest right now
 const pairs=[]
 if(curModel.frArms[0]&&nextModel.frArms[0]){
  const a=curModel.frArms[0],b=nextModel.frArms[0]
  pairs.push([a[a.length-1],b[b.length-1]])
 }
 if(curModel.frLegs[0]&&nextModel.frLegs[0]){
  const a=curModel.frLegs[0],b=nextModel.frLegs[0]
  pairs.push([a[a.length-1],b[b.length-1]])
 }
 pairs.push([curModel.hip,nextModel.hip])
 let best=null,bestD=0
 pairs.forEach(([p0,p1])=>{
  const d=Math.hypot(p1[0]-p0[0],p1[1]-p0[1])
  if(d>bestD){bestD=d;best=[p0,p1]}
 })
 if(!best||bestD<0.22)return
 const [p0,p1]=best
 const dir=normVec(p1[0]-p0[0],p1[1]-p0[1],1,0)
 // Place arrow slightly offset from the moving joint so it never obscures the limb
 const perp=[-dir[1],dir[0]]
 const origin=[
  Math.max(8,Math.min(56,p0[0]+perp[0]*4.5)),
  Math.max(8,Math.min(52,p0[1]+perp[1]*4.5))
 ]
 const tip=addVec(origin,dir,6.2)
 const headL=addVec(addVec(tip,dir,-2.0),perp,1.45)
 const headR=addVec(addVec(tip,dir,-2.0),perp,-1.45)

 ctx.save()
 ctx.lineCap='round';ctx.lineJoin='round'
 // Soft luminous green glow backing (#4ADE80)
 ctx.strokeStyle='rgba(74,222,128,0.36)';ctx.lineWidth=2.5
 ctx.beginPath();ctx.moveTo(origin[0],origin[1]);ctx.lineTo(tip[0],tip[1]);ctx.stroke()
 // Crisp emerald-green directional arrow shaft + head
 const ag=ctx.createLinearGradient(origin[0],origin[1],tip[0],tip[1])
 ag.addColorStop(0,'#4ADE80');ag.addColorStop(1,'#16A34A')
 ctx.strokeStyle=ag;ctx.lineWidth=1.2
 ctx.beginPath();ctx.moveTo(origin[0],origin[1]);ctx.lineTo(tip[0],tip[1]);ctx.stroke()
 ctx.fillStyle='#4ADE80'
 ctx.beginPath();ctx.moveTo(tip[0],tip[1]);ctx.lineTo(headL[0],headL[1]);ctx.lineTo(headR[0],headR[1]);ctx.closePath();ctx.fill()
 ctx.restore()
}

/* ==================== MAIN STUDIO FRAME RENDERER ==================== */
function drawStudioFrame(ctx,W,H,type,spec,phase){
 ctx.save()
 ctx.clearRect(0,0,W,H)
 const scale=Math.min(W,H)/64
 ctx.translate((W-64*scale)/2,(H-64*scale)/2)
 ctx.scale(scale,scale)

 const pose=spec.pose(phase)
 const model=extractStudioModel(pose,spec,type,phase)
 const floorY=pose.floor||56

 // 1. Clean bright studio backdrop & floor
 drawStudioBackdrop(ctx,floorY)

 // 2. Soft floor contact shadow under the athlete
 let minX=99,maxX=-99
 const track=p=>{if(p[0]<minX)minX=p[0];if(p[0]>maxX)maxX=p[0]}
 track(model.sh);track(model.hip);track(model.hd)
 model.frLegs.forEach(l=>l.forEach(track))
 model.frArms.forEach(a=>a.forEach(track))
 const shCx=minX<maxX?(minX+maxX)*0.5:32
 const shRx=minX<maxX?Math.min(20,Math.max(8,(maxX-minX)*0.48)):12
 drawSoftShadow(ctx,shCx,floorY+0.4,shRx,2.1,0.28)

 // 3. Realistic commercial gym machine, cables, pads & Swiss ball
 drawRealisticMachine(ctx,pose,type)

 // 4. Far-side human limbs (3D depth shaded)
 drawStudioLimbSet(ctx,model.bkArms,model.bkLegs,model,true)

 // 5. Torso (neck + navy athletic shirt + charcoal shorts) & photorealistic head
 drawStudioTorso(ctx,model)
 drawStudioHead(ctx,model)

 // 6. Near-side human limbs (3D cylindrical skin, sleeves, shorts, black/white sneakers)
 drawStudioLimbSet(ctx,model.frArms,model.frLegs,model,false)

 // 7. Soft feathered target-muscle glow (just like reference screenshot!)
 drawStudioMuscleGlow(ctx,model,spec.muscle)

 // 8. Olympic bumper weights / dumbbells / rollers
 drawRealisticWeights(ctx,pose,type)

 // 9. Crisp sky-blue motion direction arrow
 drawMotionArrow(ctx,spec,type,phase,model)

 ctx.restore()
}

function renderStudioCanvasHTML(type,opts={}){
 const speed=opts.speed||1,paused=!!opts.paused
 const live=opts.live!==false&&!paused
 return '<canvas class="studio-canvas" data-ex="'+type+'" data-speed="'+speed+'" data-live="'+(live?1:0)+'" aria-hidden="true"></canvas>'
}

/* Override animator to drive BOTH HiDPI Studio Canvases (30fps) AND lightweight SVGs */
let studioNodes=[]
const _baseRefreshAnimNodes=refreshAnimNodes
refreshAnimNodes=function(){
 _baseRefreshAnimNodes()
 const dpr=Math.min(window.devicePixelRatio||2,3)
 studioNodes=Array.from(document.querySelectorAll('canvas.studio-canvas:not(.studio-3d):not(.three-asset-canvas)'),cv=>{
  const type=cv.dataset.ex
  const spec=EXERCISES[type]||EXERCISES.generic
  const speed=parseFloat(cv.dataset.speed)||1
  const live=cv.dataset.live==='1'
  const cssW=cv.clientWidth||300,cssH=cv.clientHeight||300
  const W=Math.round(cssW*dpr),H=Math.round(cssH*dpr)
  if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}
  const ctx=cv.getContext('2d')
  const stage=cv.closest('.modal-stage')
  const phaseEl=stage?stage.querySelector('.stage-phase'):null
  const barEl=stage?stage.querySelector('.stage-bar-fill'):null
  // Always draw immediate crisp first frame (mid-rep pose if paused)
  const initP=live?0:0.42
  if(ctx)drawStudioFrame(ctx,W,H,type,spec,initP)
  if(barEl)barEl.style.width=Math.round(pingPong(initP)*100)+'%'
  return {cv,ctx,W,H,type,spec,live,durMs:(spec.dur/speed)*1000,phaseEl,barEl}
 })
 if(!reduceMotion&&studioNodes.some(n=>n.live)&&!rafId)rafId=requestAnimationFrame(stepAnim)
}

/* Replace stepAnim cleanly to animate both studio canvases and live SVGs in one 30fps loop */
stepAnim=function(now){
 rafId=0
 const hasLiveStudio=studioNodes.some(n=>n.live&&n.cv.isConnected)
 const hasLiveSvg=animNodes.some(n=>n.svg.isConnected)
 if(document.hidden||reduceMotion||(!hasLiveStudio&&!hasLiveSvg))return
 if(now-lastTick>=33){
  lastTick=now
  const vh=window.innerHeight||800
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
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!reduceMotion&&studioNodes.some(n=>n.live&&n.cv.isConnected)&&!rafId)rafId=requestAnimationFrame(stepAnim)})
