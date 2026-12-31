/* ============================================================================
   WEBGL 3D PBR STUDIO ENGINE & ANATOMICAL HUMAN RENDERER (v0.6.0)
   100% offline hardware-accelerated WebGL studio matching the architectural
   white-wall / concrete-floor studio with green accents (#16A34A / #22C55E / #4ADE80).
   ============================================================================ */

/* Compact 4x4 matrix math (column-major for WebGL) */
const M4={
 id(){const m=new Float32Array(16);m[0]=m[5]=m[10]=m[15]=1;return m},
 mul(a,b){
  const o=new Float32Array(16)
  for(let c=0;c<4;c++)for(let r=0;r<4;r++){
   o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3]
  }
  return o
 },
 persp(fovRad,aspect,near,far){
  const f=1/Math.tan(fovRad*0.5),nf=1/(near-far),m=new Float32Array(16)
  m[0]=f/aspect;m[5]=f;m[10]=(far+near)*nf;m[11]=-1;m[14]=2*far*near*nf
  return m
 },
 lookAt(eye,tgt,up){
  let zx=eye[0]-tgt[0],zy=eye[1]-tgt[1],zz=eye[2]-tgt[2]
  let zl=Math.hypot(zx,zy,zz)||1;zx/=zl;zy/=zl;zz/=zl
  let xx=up[1]*zz-up[2]*zy,xy=up[2]*zx-up[0]*zz,xz=up[0]*zy-up[1]*zx
  let xl=Math.hypot(xx,xy,xz)||1;xx/=xl;xy/=xl;xz/=xl
  let yx=zy*xz-zz*xy,yy=zz*xx-zx*xz,yz=zx*xy-zy*xx
  const m=new Float32Array(16)
  m[0]=xx;m[1]=yx;m[2]=zx;m[3]=0
  m[4]=xy;m[5]=yy;m[6]=zy;m[7]=0
  m[8]=xz;m[9]=yz;m[10]=zz;m[11]=0
  m[12]=-(xx*eye[0]+xy*eye[1]+xz*eye[2])
  m[13]=-(yx*eye[0]+yy*eye[1]+yz*eye[2])
  m[14]=-(zx*eye[0]+zy*eye[1]+zz*eye[2])
  m[15]=1
  return m
 },
 trs(t,rx,ry,rz,s){
  const cx=Math.cos(rx),sx=Math.sin(rx),cy=Math.cos(ry),sy=Math.sin(ry),cz=Math.cos(rz),sz=Math.sin(rz)
  // R = Ry * Rx * Rz
  const r00=cy*cz+sy*sx*sz, r01=-cy*sz+sy*sx*cz, r02=sy*cx
  const r10=cx*sz,          r11=cx*cz,           r12=-sx
  const r20=-sy*cz+cy*sx*sz,r21=sy*sz+cy*sx*cz,  r22=cy*cx
  const m=new Float32Array(16)
  m[0]=r00*s[0];m[1]=r10*s[0];m[2]=r20*s[0]
  m[4]=r01*s[1];m[5]=r11*s[1];m[6]=r21*s[1]
  m[8]=r02*s[2];m[9]=r12*s[2];m[10]=r22*s[2]
  m[12]=t[0];m[13]=t[1];m[14]=t[2];m[15]=1
  return m
 },
 /* Build transform aligning local +Y axis from point a to point b with elliptical radii [rx, rz] */
 segment(a,b,rx,rz){
  const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2]
  const L=Math.hypot(dx,dy,dz)
  if(L<0.0005)return M4.trs(a,0,0,0,[rx,rx,rz])
  const ux=dx/L,uy=dy/L,uz=dz/L
  // Pick stable reference axis not collinear with u
  let refX=0,refY=0,refZ=1
  if(Math.abs(uz)>0.92){refX=1;refZ=0}
  // xAxis = normalize(cross(u, ref))
  let xx=uy*refZ-uz*refY,xy=uz*refX-ux*refZ,xz=ux*refY-uy*refX
  let xl=Math.hypot(xx,xy,xz)||1;xx/=xl;xy/=xl;xz/=xl
  // zAxis = cross(xAxis, u)
  const zx=xy*uz-xz*uy,zy=xz*ux-xx*uz,zz=xx*uy-xy*ux
  const mx=(a[0]+b[0])*0.5,my=(a[1]+b[1])*0.5,mz=(a[2]+b[2])*0.5
  const m=new Float32Array(16)
  m[0]=xx*rx; m[1]=xy*rx; m[2]=xz*rx; m[3]=0
  m[4]=ux*L;  m[5]=uy*L;  m[6]=uz*L;  m[7]=0
  m[8]=zx*rz; m[9]=zy*rz; m[10]=zz*rz;m[11]=0
  m[12]=mx;   m[13]=my;   m[14]=mz;   m[15]=1
  return m
 }
}

function hexRGB(hex){
 const h=(hex||'#888888').replace('#','')
 const n=parseInt(h.length===3?h.replace(/(.)/g,'$1$1'):h,16)
 return [((n>>16)&255)/255,((n>>8)&255)/255,(n&255)/255]
}

/* ==================== GLSL STUDIO PBR SHADER ==================== */
const VS_STUDIO=`
attribute vec3 aPos;
attribute vec3 aNorm;
uniform mat4 uVP;
uniform mat4 uModel;
varying vec3 vWorldPos;
varying vec3 vNorm;
void main(){
 vec4 wp=uModel*vec4(aPos,1.0);
 vWorldPos=wp.xyz;
 // Safe normal transform supporting non-uniform scaling via cofactor of upper 3x3
 vec3 m0=uModel[0].xyz;
 vec3 m1=uModel[1].xyz;
 vec3 m2=uModel[2].xyz;
 vec3 c0=cross(m1,m2);
 vec3 c1=cross(m2,m0);
 vec3 c2=cross(m0,m1);
 vec3 tn=mat3(c0,c1,c2)*aNorm;
 vNorm=normalize(length(tn)>1e-5?tn:vec3(0.0,1.0,0.0));
 gl_Position=uVP*wp;
}
`

const FS_STUDIO=`
precision mediump float;
varying vec3 vWorldPos;
varying vec3 vNorm;
uniform vec3 uCamPos;
uniform vec3 uColor;
uniform vec4 uMat;     // x:roughness, y:metallic, z:subsurface, w:alpha
uniform vec3 uEmissive;
uniform float uUnlit;
void main(){
 if(uUnlit>0.5){
  gl_FragColor=vec4(uColor+uEmissive,uMat.w);
  return;
 }
 vec3 N=normalize(vNorm);
 vec3 V=normalize(uCamPos-vWorldPos);
 float rough=clamp(uMat.x,0.08,0.98);
 float metal=clamp(uMat.y,0.0,1.0);
 float sss=uMat.z;

 // Soft architectural studio hemisphere light (white ceiling + warm concrete floor bounce)
 float hemi=N.y*0.5+0.5;
 vec3 amb=mix(vec3(0.46,0.45,0.43),vec3(0.76,0.79,0.83),hemi);

 // Main studio softbox key light (upper front-left)
 vec3 L1=normalize(vec3(-0.52,0.84,0.72));
 float ndl1=max(dot(N,L1),0.0);
 float wrap1=max((dot(N,L1)+0.35)/1.35,0.0);
 vec3 H1=normalize(L1+V);
 float specPow=mix(96.0,10.0,rough*rough);
 float spec1=pow(max(dot(N,H1),0.0001),specPow)*mix(0.65,0.06,rough);

 // Secondary studio fill/rim light (right-rear crisp studio wall reflection)
 vec3 L2=normalize(vec3(0.72,0.42,-0.55));
 float ndl2=max(dot(N,L2),0.0);
 vec3 H2=normalize(L2+V);
 float spec2=pow(max(dot(N,H2),0.0001),specPow*0.7)*mix(0.35,0.03,rough);

 // Subtle grazing Fresnel rim so muscles & machines pop against bright white walls
 float fres=pow(max(1.0-max(dot(N,V),0.0),0.0001),3.2);

 // Warm terracotta skin subsurface wrap on human flesh
 vec3 sssTint=vec3(0.95,0.48,0.34)*sss*pow(max(1.0-ndl1,0.0001),1.6)*wrap1*0.28;

 vec3 diffColor=uColor*(1.0-metal*0.65);
 vec3 specColor=mix(vec3(1.0),uColor,metal);

 vec3 col=diffColor*(amb*0.68+vec3(0.98,0.97,0.95)*ndl1*0.68+vec3(0.84,0.89,0.95)*ndl2*0.24)
         +sssTint
         +specColor*(spec1*0.78+spec2*0.32)
         +mix(vec3(0.88,0.91,0.95),specColor,metal)*fres*(0.10+metal*0.22)
         +uEmissive;

 // Subtle studio floor bounce attenuation near y=0
 float ao=mix(0.88,1.0,clamp(vWorldPos.y*1.6,0.0,1.0));
 col*=ao;

 // Soft filmic tone curve for crisp studio contrast
 col=col/(col+vec3(0.82))*1.62;
 gl_FragColor=vec4(clamp(col,0.0,1.0),uMat.w);
}
`

/* ==================== PROCEDURAL 3D GEOMETRY PRIMITIVES ==================== */
function makeMesh(gl,pos,norm,idx){
 const pBuf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,pBuf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(pos),gl.STATIC_DRAW)
 const nBuf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,nBuf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(norm),gl.STATIC_DRAW)
 const iBuf=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,iBuf);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(idx),gl.STATIC_DRAW)
 return {pBuf,nBuf,iBuf,count:idx.length}
}

function buildBoxMesh(gl){
 const p=[],n=[],idx=[]
 const faces=[
  [[0,0,1],[[-0.5,-0.5,0.5],[0.5,-0.5,0.5],[0.5,0.5,0.5],[-0.5,0.5,0.5]]],
  [[0,0,-1],[[0.5,-0.5,-0.5],[-0.5,-0.5,-0.5],[-0.5,0.5,-0.5],[0.5,0.5,-0.5]]],
  [[0,1,0],[[-0.5,0.5,0.5],[0.5,0.5,0.5],[0.5,0.5,-0.5],[-0.5,0.5,-0.5]]],
  [[0,-1,0],[[-0.5,-0.5,-0.5],[0.5,-0.5,-0.5],[0.5,-0.5,0.5],[-0.5,-0.5,0.5]]],
  [[1,0,0],[[0.5,-0.5,0.5],[0.5,-0.5,-0.5],[0.5,0.5,-0.5],[0.5,0.5,0.5]]],
  [[-1,0,0],[[-0.5,-0.5,-0.5],[-0.5,-0.5,0.5],[-0.5,0.5,0.5],[-0.5,0.5,-0.5]]]
 ]
 faces.forEach(([nm,vs],fi)=>{
  const base=fi*4
  vs.forEach(v=>{p.push(v[0],v[1],v[2]);n.push(nm[0],nm[1],nm[2])})
  idx.push(base,base+1,base+2,base,base+2,base+3)
 })
 return makeMesh(gl,p,n,idx)
}

function buildSphereMesh(gl,segs=20,rings=14){
 const p=[],n=[],idx=[]
 for(let r=0;r<=rings;r++){
  const v=r/rings,phi=v*Math.PI,sp=Math.sin(phi),cp=Math.cos(phi)
  for(let s=0;s<=segs;s++){
   const th=(s/segs)*Math.PI*2,ct=Math.cos(th),st=Math.sin(th)
   const x=sp*ct,y=cp,z=sp*st
   p.push(x,y,z);n.push(x,y,z)
  }
 }
 const stride=segs+1
 for(let r=0;r<rings;r++)for(let s=0;s<segs;s++){
  const a=r*stride+s,b=a+stride
  idx.push(a,b,a+1,b,b+1,a+1)
 }
 return makeMesh(gl,p,n,idx)
}

/* Smooth anatomical lofted limb / muscle belly mesh along Y in [-0.5, +0.5] */
function buildLoftMesh(gl,profileFn,segs=18,slices=12){
 const p=[],n=[],idx=[]
 for(let i=0;i<=slices;i++){
  const t=i/slices,y=t-0.5
  const [rx,rz,ox,oz]=profileFn(t)
  const eps=0.02
  const [rx1,rz1]=profileFn(Math.min(1,t+eps)),[rx0,rz0]=profileFn(Math.max(0,t-eps))
  const drx=(rx1-rx0)/(2*eps),drz=(rz1-rz0)/(2*eps)
  for(let s=0;s<=segs;s++){
   const th=(s/segs)*Math.PI*2,ct=Math.cos(th),st=Math.sin(th)
   p.push(ox+rx*ct,y,oz+rz*st)
   let nx=ct/Math.max(0.05,rx),nz=st/Math.max(0.05,rz),ny=-(drx*ct*ct+drz*st*st)*0.75
   if(i===0){nx=0;ny=-1;nz=0}
   else if(i===slices){nx=0;ny=1;nz=0}
   const nl=Math.hypot(nx,ny,nz)||1
   n.push(nx/nl,ny/nl,nz/nl)
  }
 }
 const stride=segs+1
 for(let i=0;i<slices;i++)for(let s=0;s<segs;s++){
  const a=i*stride+s,b=a+stride
  idx.push(a,a+1,b,b,a+1,b+1)
 }
 return makeMesh(gl,p,n,idx)
}

/* High-detail sculpted 3D anatomical male head (cranium, brow, eye sockets, nose, cheekbones, lips, jaw)
   Faces +X in local coordinates so side-view profiles align naturally with our rigs! */
function buildSculptedHeadMesh(gl,segs=28,rings=22){
 const p=[],n=[],idx=[]
 const evalHead=(phi,th)=>{
  const sp=Math.sin(phi),cp=Math.cos(phi),ct=Math.cos(th),st=Math.sin(th)
  // Base cranial proportions: slightly taller oval, narrower temples, fuller back cranium
  let x=sp*ct*0.92, y=cp*1.12, z=sp*st*0.80
  // Taper lower jaw & chin cleanly
  if(y<0){
   const jawT=Math.min(1,-y/1.12)
   z*=(1-jawT*0.30)
   if(x<0)x*=(1-jawT*0.24) // hollow under occiput
  }
  // Strong front facial plane (+x)
  const front=Math.max(0,ct)
  const midFace=Math.exp(-Math.pow((y-0.02)/0.55,2))
  // Brow ridge
  const brow=Math.exp(-Math.pow((y-0.25)/0.13,2))*Math.pow(front,3)
  x+=brow*0.10
  // Recessed eye sockets (left & right of nose bridge)
  const eyeL=Math.exp(-Math.pow((y-0.10)/0.12,2)-Math.pow((z-0.28)/0.16,2))*Math.pow(front,3)
  const eyeR=Math.exp(-Math.pow((y-0.10)/0.12,2)-Math.pow((z+0.28)/0.16,2))*Math.pow(front,3)
  x-=(eyeL+eyeR)*0.11
  // Sculpted nose bridge & tip
  const nose=Math.exp(-Math.pow((y+0.05)/0.19,2)-Math.pow(z/0.12,2))*Math.pow(front,5)
  const noseTip=Math.exp(-Math.pow((y+0.13)/0.08,2)-Math.pow(z/0.10,2))*Math.pow(front,6)
  x+=nose*0.22+noseTip*0.12
  // Cheekbones (zygomatic arch)
  const cheekL=Math.exp(-Math.pow((y+0.06)/0.18,2)-Math.pow((z-0.46)/0.22,2))*Math.pow(front,1.8)
  const cheekR=Math.exp(-Math.pow((y+0.06)/0.18,2)-Math.pow((z+0.46)/0.22,2))*Math.pow(front,1.8)
  x+=(cheekL+cheekR)*0.07
  z+=(cheekL-cheekR)*0.05
  // Upper & lower lips
  const lipUp=Math.exp(-Math.pow((y+0.34)/0.06,2)-Math.pow(z/0.22,2))*Math.pow(front,5)
  const lipLo=Math.exp(-Math.pow((y+0.44)/0.065,2)-Math.pow(z/0.19,2))*Math.pow(front,5)
  x+=lipUp*0.09+lipLo*0.075
  // Defined athletic chin & jawline
  const chin=Math.exp(-Math.pow((y+0.78)/0.22,2)-Math.pow(z/0.26,2))*Math.pow(front,3)
  x+=chin*0.14
  // Fuller cranium crown
  if(y>0.25)x-=Math.max(0,-ct)*0.06*midFace
  return [x,y,z]
 }
 const grid=[]
 for(let r=0;r<=rings;r++){
  const phi=(r/rings)*Math.PI
  for(let s=0;s<=segs;s++){
   const th=(s/segs)*Math.PI*2
   const pt=evalHead(phi,th)
   grid.push(pt);p.push(pt[0],pt[1],pt[2])
   n.push(0,0,0)
  }
 }
 const stride=segs+1
 for(let r=0;r<rings;r++)for(let s=0;s<segs;s++){
  const a=r*stride+s,b=a+stride
  idx.push(a,b,a+1,b,b+1,a+1)
 }
 // Compute smooth vertex normals from triangle faces
 for(let i=0;i<idx.length;i+=3){
  const i0=idx[i]*3,i1=idx[i+1]*3,i2=idx[i+2]*3
  const e1x=p[i1]-p[i0],e1y=p[i1+1]-p[i0+1],e1z=p[i1+2]-p[i0+2]
  const e2x=p[i2]-p[i0],e2y=p[i2+1]-p[i0+1],e2z=p[i2+2]-p[i0+2]
  const nx=e1y*e2z-e1z*e2y,ny=e1z*e2x-e1x*e2z,nz=e1x*e2y-e1y*e2x
  n[i0]+=nx;n[i0+1]+=ny;n[i0+2]+=nz
  n[i1]+=nx;n[i1+1]+=ny;n[i1+2]+=nz
  n[i2]+=nx;n[i2+1]+=ny;n[i2+2]+=nz
 }
 for(let i=0;i<n.length;i+=3){
  const l=Math.hypot(n[i],n[i+1],n[i+2])||1
  n[i]/=l;n[i+1]/=l;n[i+2]/=l
 }
 return makeMesh(gl,p,n,idx)
}

function buildConeMesh(gl,segs=16){
 const p=[0,0.5,0],n=[0,1,0],idx=[]
 for(let s=0;s<=segs;s++){
  const th=(s/segs)*Math.PI*2,ct=Math.cos(th),st=Math.sin(th)
  p.push(ct,-0.5,st)
  const nl=Math.hypot(ct,0.5,st)
  n.push(ct/nl,0.5/nl,st/nl)
 }
 for(let s=1;s<=segs;s++)idx.push(0,s+1,s)
 const bc=p.length/3;p.push(0,-0.5,0);n.push(0,-1,0)
 for(let s=1;s<=segs;s++)idx.push(bc,s,s+1)
 return makeMesh(gl,p,n,idx)
}

function buildTorusMesh(gl,R=1.0,r=0.22,segs=20,tubeSegs=10){
 const p=[],n=[],idx=[]
 for(let i=0;i<=segs;i++){
  const u=(i/segs)*Math.PI*2,cu=Math.cos(u),su=Math.sin(u)
  for(let j=0;j<=tubeSegs;j++){
   const v=(j/tubeSegs)*Math.PI*2,cv=Math.cos(v),sv=Math.sin(v)
   const rad=R+r*cv
   p.push(rad*cu,r*sv,rad*su)
   n.push(cv*cu,sv,cv*su)
  }
 }
 const st=tubeSegs+1
 for(let i=0;i<segs;i++)for(let j=0;j<tubeSegs;j++){
  const a=i*st+j,b=a+st
  idx.push(a,b,a+1,b,b+1,a+1)
 }
 return makeMesh(gl,p,n,idx)
}

/* ==================== WEBGL STUDIO RENDERER CLASS ==================== */
class WebGLStudioRenderer{
 constructor(canvas){
  this.cv=canvas
  const gl=canvas.getContext('webgl',{antialias:true,alpha:false,preserveDrawingBuffer:false})
  if(!gl)throw new Error('WebGL unavailable')
  this.gl=gl
  this.prog=this._compile(VS_STUDIO,FS_STUDIO)
  gl.useProgram(this.prog)
  this.loc={
   aPos:gl.getAttribLocation(this.prog,'aPos'),
   aNorm:gl.getAttribLocation(this.prog,'aNorm'),
   uVP:gl.getUniformLocation(this.prog,'uVP'),
   uModel:gl.getUniformLocation(this.prog,'uModel'),
   uCamPos:gl.getUniformLocation(this.prog,'uCamPos'),
   uColor:gl.getUniformLocation(this.prog,'uColor'),
   uMat:gl.getUniformLocation(this.prog,'uMat'),
   uEmissive:gl.getUniformLocation(this.prog,'uEmissive'),
   uUnlit:gl.getUniformLocation(this.prog,'uUnlit')
  }
  gl.enable(gl.DEPTH_TEST)
  gl.depthFunc(gl.LEQUAL)
  gl.enable(gl.BLEND)
  gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA)

  // Reusable GPU primitive library
  this.meshes={
   box:buildBoxMesh(gl),
   sphere:buildSphereMesh(gl,20,14),
   cyl:buildLoftMesh(gl,t=>t===0||t===1?[0.01,0.01,0,0]:[1,1,0,0],18,6),
   capsule:buildLoftMesh(gl,t=>{
    const s=Math.sin(t*Math.PI)
    const r=Math.pow(Math.max(0.01,s),0.42)
    return [r,r,0,0]
   },18,12),
   /* Sculpted muscular limb belly: fuller upper-mid muscle, natural tendon taper */
   muscle:buildLoftMesh(gl,t=>{
    const s=Math.sin(t*Math.PI)
    const belly=0.72+0.36*Math.exp(-Math.pow((t-0.36)/0.28,2))
    const taper=1.08-0.30*t
    const r=Math.pow(Math.max(0.02,s),0.36)*belly*taper
    return [r,r*0.92,0,0]
   },18,12),
   /* Sculpted calf: high diamond gastrocnemius + slim Achilles ankle */
   calf:buildLoftMesh(gl,t=>{
    const s=Math.sin(t*Math.PI)
    const gastro=0.68+0.44*Math.exp(-Math.pow((t-0.28)/0.22,2))
    const taper=1.05-0.46*t
    const r=Math.pow(Math.max(0.02,s),0.35)*gastro*taper
    return [r*0.94,r*0.92,-0.10*Math.exp(-Math.pow((t-0.28)/0.22,2)),0]
   },18,12),
   /* Sculpted athletic torso: V-taper lats/shoulders, defined chest, narrower waist */
   torso:buildLoftMesh(gl,t=>{
    // t=0 bottom waist/pelvis, t=1 top shoulders
    const s=Math.sin(t*Math.PI)
    const cap=Math.pow(Math.max(0.04,s),0.26)
    const rx=(0.74+0.36*Math.pow(t,0.75)+0.10*Math.exp(-Math.pow((t-0.76)/0.16,2)))*cap
    const rz=(0.64+0.26*Math.exp(-Math.pow((t-0.72)/0.22,2))-0.08*Math.exp(-Math.pow((t-0.25)/0.18,2)))*cap
    return [rx,rz,0,0]
   },20,14),
   head:buildSculptedHeadMesh(gl,28,22),
   cone:buildConeMesh(gl,16),
   torus:buildTorusMesh(gl,1.0,0.22,20,10)
  }
  this.translucentQueue=[]
 }

 _compile(vsSrc,fsSrc){
  const gl=this.gl
  const mk=(t,s)=>{
   const sh=gl.createShader(t);gl.shaderSource(sh,s);gl.compileShader(sh)
   if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(sh))
   return sh
  }
  const p=gl.createProgram()
  gl.attachShader(p,mk(gl.VERTEX_SHADER,vsSrc))
  gl.attachShader(p,mk(gl.FRAGMENT_SHADER,fsSrc))
  gl.linkProgram(p)
  if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p))
  return p
 }

 beginFrame(W,H,camPos,camTgt){
  const gl=this.gl
  gl.viewport(0,0,W,H)
  gl.clearColor(0.955,0.963,0.973,1.0)
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
  gl.useProgram(this.prog)
  const proj=M4.persp(34*Math.PI/180,W/Math.max(1,H),0.1,25)
  const view=M4.lookAt(camPos,camTgt,[0,1,0])
  this.vp=M4.mul(proj,view)
  gl.uniformMatrix4fv(this.loc.uVP,false,this.vp)
  gl.uniform3fv(this.loc.uCamPos,new Float32Array(camPos))
  this.translucentQueue=[]
 }

 draw(meshName,modelMat,colorHex,matOpts={}){
  const alpha=matOpts.alpha!=null?matOpts.alpha:1
  if(alpha<0.99){
   this.translucentQueue.push({meshName,modelMat,colorHex,matOpts})
   return
  }
  this._drawNow(meshName,modelMat,colorHex,matOpts)
 }

 flushTranslucent(){
  const gl=this.gl
  gl.depthMask(false)
  for(let i=0;i<this.translucentQueue.length;i++){
   const q=this.translucentQueue[i]
   this._drawNow(q.meshName,q.modelMat,q.colorHex,q.matOpts)
  }
  gl.depthMask(true)
  this.translucentQueue=[]
 }

 _drawNow(meshName,modelMat,colorHex,matOpts){
  const gl=this.gl,m=this.meshes[meshName]||this.meshes.box
  gl.bindBuffer(gl.ARRAY_BUFFER,m.pBuf)
  gl.enableVertexAttribArray(this.loc.aPos)
  gl.vertexAttribPointer(this.loc.aPos,3,gl.FLOAT,false,0,0)
  gl.bindBuffer(gl.ARRAY_BUFFER,m.nBuf)
  gl.enableVertexAttribArray(this.loc.aNorm)
  gl.vertexAttribPointer(this.loc.aNorm,3,gl.FLOAT,false,0,0)
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,m.iBuf)
  gl.uniformMatrix4fv(this.loc.uModel,false,modelMat)
  const rgb=Array.isArray(colorHex)?colorHex:hexRGB(colorHex)
  gl.uniform3fv(this.loc.uColor,new Float32Array(rgb))
  gl.uniform4f(
   this.loc.uMat,
   matOpts.rough!=null?matOpts.rough:0.55,
   matOpts.metal!=null?matOpts.metal:0.0,
   matOpts.sss!=null?matOpts.sss:0.0,
   matOpts.alpha!=null?matOpts.alpha:1.0
  )
  const em=matOpts.emissive?hexRGB(matOpts.emissive):[0,0,0]
  const emStr=matOpts.emStr!=null?matOpts.emStr:0.4
  gl.uniform3f(this.loc.uEmissive,em[0]*emStr,em[1]*emStr,em[2]*emStr)
  gl.uniform1f(this.loc.uUnlit,matOpts.unlit?1.0:0.0)
  gl.drawElements(gl.TRIANGLES,m.count,gl.UNSIGNED_SHORT,0)
 }

 /* Convenience builders */
 seg(meshName,a,b,rx,rz,col,mat){
  this.draw(meshName,M4.segment(a,b,rx,rz!=null?rz:rx),col,mat)
 }
 box(pos,size,col,mat,rot=[0,0,0]){
  this.draw('box',M4.trs(pos,rot[0],rot[1],rot[2],size),col,mat)
 }
 sph(pos,rad,col,mat){
  const s=Array.isArray(rad)?rad:[rad,rad,rad]
  this.draw('sphere',M4.trs(pos,0,0,0,s),col,mat)
 }
}

/* ==================== 2D RIG -> 3D WORLD BIOMECHANICS LIFT ==================== */
const RIG_SCALE=22.5 // 22.5 SVG units = 1 meter (~1.78m athletic male height)
function to3D(pt2,floorY,z=0){
 return [(pt2[0]-32)/RIG_SCALE,Math.max(0.015,(floorY-pt2[1])/RIG_SCALE),z]
}
function lerp3(a,b,t){return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]}
function add3(a,v,s=1){return [a[0]+v[0]*s,a[1]+v[1]*s,a[2]+v[2]*s]}
function norm3(x,y,z,fx=0,fy=1,fz=0){const l=Math.hypot(x,y,z);return l>1e-5?[x/l,y/l,z/l]:[fx,fy,fz]}

/* Lift our 2D anatomical model into full bilateral 3D skeleton with zero clipping */
function liftModel3D(pose,spec,type,phase){
 const m2=extractStudioModel(pose,spec,type,phase)
 const floorY=pose.floor||55.5
 const isFront=m2.isFront
 const sh=to3D(m2.sh,floorY,0), hip=to3D(m2.hip,floorY,0), hd=to3D(m2.hd,floorY,0)

 // Compute 3D facing & lateral basis
 const upV=norm3(sh[0]-hip[0],sh[1]-hip[1],sh[2]-hip[2],0,1,0)
 const fwd=isFront?[0,0,1]:norm3(m2.fVec[0],-m2.fVec[1],0,1,0,0)
 // side axis = cross(up, fwd)
 const right=isFront?[1,0,0]:norm3(
  upV[1]*fwd[2]-upV[2]*fwd[1],
  upV[2]*fwd[0]-upV[0]*fwd[2],
  upV[0]*fwd[1]-upV[1]*fwd[0],
  0,0,1
 )

 // Bilateral shoulder/hip z-offsets for rich 3D depth
 const shZ=0.195, hipZ=0.125
 const liftChain=(chain,zBase,isLeg,sideSign)=>{
  return chain.map((p,idx)=>{
   let z=zBase
   if(isFront){
    // Slight realistic forward knee/elbow/toe offset in front view
    if(isLeg&&idx===1)z=0.06
    else if(isLeg&&idx>=2)z=idx===3?0.18:0.02
    else if(!isLeg&&idx>=1)z=0.07
   }else{
    // Subtle natural anatomical taper from shoulder/hip to hand/foot
    z=zBase*(idx===0?1.0:idx===1?0.96:0.92)
   }
   return to3D(p,floorY,z)
  })
 }

 const nearSign=isFront?1:(right[2]>=0?1:-1)
 const frArms=m2.frArms.map((c,i)=>liftChain(c,isFront?0.02:nearSign*shZ,false,1))
 const bkArms=m2.bkArms.map((c,i)=>liftChain(c,isFront?-0.02:-nearSign*shZ,false,-1))
 const frLegs=m2.frLegs.map((c,i)=>liftChain(c,isFront?0.02:nearSign*hipZ,true,1))
 const bkLegs=m2.bkLegs.map((c,i)=>liftChain(c,isFront?-0.02:-nearSign*hipZ,true,-1))

 // Ensure both arms & both legs always exist in 3D space (mirror bilateral limbs for side-view symmetry)
 if(!isFront){
  if(!bkArms.length&&frArms.length)frArms.forEach(a=>bkArms.push(a.map(p=>[p[0],p[1],-p[2]])))
  if(!bkLegs.length&&frLegs.length)frLegs.forEach(l=>bkLegs.push(l.map(p=>[p[0],p[1],-p[2]])))
 }

 return {
  m2,pose,floorY,isFront,sh,hip,hd,upV,fwd,right,
  arms:[...bkArms,...frArms],
  legs:[...bkLegs,...frLegs],
  frArms,bkArms,frLegs,bkLegs,
  phase
 }
}

/* ==================== ARCHITECTURAL STUDIO ROOM (MATCHES REFERENCE PHOTO) ==================== */
function drawStudioRoom3D(r,hasWallEquip){
 // Clean warm concrete studio floor
 r.box([0,-0.02,0],[9.0,0.04,9.0],'#c3bfb8',{rough:0.86,metal:0.0})
 // Matte bright white architectural back wall
 r.box([0,2.2,-1.65],[9.0,4.6,0.06],'#f3f5f8',{rough:0.94,metal:0.0})
 // Crisp white 3D baseboard along back wall
 r.box([0,0.055,-1.60],[9.0,0.11,0.04],'#ffffff',{rough:0.55,metal:0.0})
 // Right architectural return wall (just like the reference photo!)
 const wallX=hasWallEquip?1.08:1.85
 r.box([wallX,2.2,0.2],[0.08,4.6,4.2],'#eceff3',{rough:0.92,metal:0.0})
 r.box([wallX-0.04,0.055,0.2],[0.03,0.11,4.2],'#ffffff',{rough:0.55,metal:0.0})
}

/* ==================== REALISTIC 3D HUMAN + FACE + MUSCLES ==================== */
const HUMAN_MAT={
 skin:{rough:0.52,metal:0.0,sss:0.85},
 hair:{rough:0.68,metal:0.05},
 shirt:{rough:0.84,metal:0.0},
 shorts:{rough:0.82,metal:0.0},
 shoeUpper:{rough:0.74,metal:0.04},
 shoeSole:{rough:0.48,metal:0.0},
 eyeWhite:{rough:0.20,metal:0.0},
 eyeDark:{rough:0.15,metal:0.1}
}

function drawSneaker3D(r,ank,toe,knee,fwd,isFront){
 let fd
 if(toe&&Math.hypot(toe[0]-ank[0],toe[1]-ank[1],toe[2]-ank[2])>0.03){
  fd=norm3(toe[0]-ank[0],toe[1]-ank[1],toe[2]-ank[2],fwd[0],0,fwd[2])
 }else{
  fd=isFront?[0,0,1]:[fwd[0],0,fwd[2]]
 }
 const heel=add3(ank,fd,-0.06)
 const toePt=add3(ank,fd,0.165)
 const midFoot=lerp3(heel,toePt,0.52)
 const footBotY=Math.max(0.014,Math.min(heel[1],toePt[1])-0.032)

 // Crisp thick white running foam midsole (exact match to reference photo!)
 r.seg('capsule',[heel[0],footBotY+0.014,heel[2]],[toePt[0],footBotY+0.014,toePt[2]],0.048,0.044,'#f8fafc',HUMAN_MAT.shoeSole)
 // Dark rubber outsole tread under midsole
 r.seg('capsule',[heel[0],footBotY,heel[2]],[toePt[0],footBotY,toePt[2]],0.045,0.042,'#14171c',{rough:0.85})
 // Matte-black athletic knit upper + heel collar + sculpted toe box
 r.seg('capsule',[heel[0],footBotY+0.042,heel[2]],[toePt[0]-fd[0]*0.015,footBotY+0.030,toePt[2]-fd[2]*0.015],0.046,0.040,'#1f2329',HUMAN_MAT.shoeUpper)
 r.sph([ank[0]-fd[0]*0.01,footBotY+0.058,ank[2]-fd[2]*0.01],[0.044,0.038,0.040],'#262b33',HUMAN_MAT.shoeUpper)
 // Subtle knit lace bridge & heel counter
 r.sph([midFoot[0],footBotY+0.048,midFoot[2]],[0.040,0.025,0.036],'#2d333d',HUMAN_MAT.shoeUpper)
}

function drawHead3D(r,h3){
 const {hd,sh,isFront,fwd,m2}=h3
 // Sculpted anatomical neck + trapezius slope
 const neckTop=lerp3(sh,hd,0.78)
 r.seg('cyl',add3(sh,[0,-0.02,0]),neckTop,0.062,0.058,'#dfa684',HUMAN_MAT.skin)
 // Subtle sternocleidomastoid / collarbone shoulder bridge
 const shW=isFront?0.21:0.05, shD=isFront?0.05:0.18
 r.sph(add3(sh,[0,0.01,0]),[shW,0.072,shD],'#24344c',HUMAN_MAT.shirt)

 // Head orientation: sculptedHead faces +X in local space
 let yaw=0
 if(isFront){
  yaw=-Math.PI/2 // Rotate +X face toward +Z camera
 }else{
  yaw=fwd[0]>=0?0:Math.PI
 }
 const tilt=isFront?0:Math.max(-0.45,Math.min(0.45,-m2.headAngle*0.65*(fwd[0]>=0?1:-1)))
 const hs=0.118
 const headMat=M4.trs(hd,0,yaw,tilt,[hs,hs,hs])
 r.draw('head',headMat,'#e6b18f',HUMAN_MAT.skin)

 // Helper to place head-local features in world space using headMat
 const localPart=(mesh,pos,scale,col,mat,rot=[0,0,0])=>{
  const lm=M4.trs(pos,rot[0],rot[1],rot[2],scale)
  r.draw(mesh,M4.mul(headMat,lm),col,mat)
 }

 // Sculpted dark-brown layered wavy hair (matching the reference photo athlete!)
 localPart('sphere',[-0.14,0.46,0],[0.96,0.76,0.84],'#36271e',HUMAN_MAT.hair)
 localPart('sphere',[0.14,0.68,0],[0.76,0.52,0.74],'#463327',HUMAN_MAT.hair)
 localPart('sphere',[-0.48,0.12,0],[0.62,0.76,0.74],'#2b1e17',HUMAN_MAT.hair)
 localPart('sphere',[0.36,0.80,0.18],[0.44,0.30,0.42],'#4f3b2e',HUMAN_MAT.hair)
 localPart('sphere',[0.32,0.78,-0.18],[0.44,0.30,0.42],'#433025',HUMAN_MAT.hair)
 // Sideburns
 localPart('capsule',[-0.08,0.02,0.74],[0.14,0.32,0.10],'#2e211a',HUMAN_MAT.hair)
 localPart('capsule',[-0.08,0.02,-0.74],[0.14,0.32,0.10],'#2e211a',HUMAN_MAT.hair)

 // Sculpted ears (left & right)
 localPart('sphere',[-0.18,-0.02,0.78],[0.16,0.26,0.11],'#d99e7b',HUMAN_MAT.skin)
 localPart('sphere',[-0.18,-0.02,-0.78],[0.16,0.26,0.11],'#d99e7b',HUMAN_MAT.skin)

 // Natural eyes (sclera + dark iris/pupil) & sculpted eyebrows
 for(const s of [-1,1]){
  localPart('sphere',[0.76,0.10,s*0.29],[0.10,0.075,0.11],'#f8fafc',HUMAN_MAT.eyeWhite)
  localPart('sphere',[0.83,0.10,s*0.29],[0.055,0.06,0.065],'#231b16',HUMAN_MAT.eyeDark)
  localPart('capsule',[0.82,0.24,s*0.29],[0.05,0.16,0.055],'#33241c',HUMAN_MAT.hair,[0,0,Math.PI/2])
 }
 // Subtle natural lips
 localPart('sphere',[0.86,-0.36,0],[0.09,0.055,0.22],'#c78870',HUMAN_MAT.skin)
}

function drawHuman3D(r,h3,muscleStr){
 const {sh,hip,isFront,fwd,upV,arms,legs,phase}=h3
 const torsoLen=Math.max(0.28,Math.hypot(sh[0]-hip[0],sh[1]-hip[1],sh[2]-hip[2]))

 // 1. Soft floor contact shadow directly under athlete
 let minX=9,maxX=-9
 const trk=p=>{if(p[0]<minX)minX=p[0];if(p[0]>maxX)maxX=p[0]}
 trk(sh);trk(hip);trk(h3.hd)
 legs.forEach(l=>l.forEach(trk))
 arms.forEach(a=>a.forEach(trk))
 const shCx=(minX+maxX)*0.5, shRx=Math.max(0.28,Math.min(0.82,(maxX-minX)*0.48))
 r.draw('sphere',M4.trs([shCx,0.004,0],0,0,0,[shRx,0.003,0.34]),'#1e242c',{alpha:0.22,unlit:true})

 // 2. Sculpted Athletic Torso (navy T-shirt + charcoal shorts pelvis)
 const waist=lerp3(hip,sh,0.28)
 const chestTop=add3(sh,upV,0.03)
 const rxShirt=isFront?0.215:0.135, rzShirt=isFront?0.125:0.210
 // Upper navy athletic T-shirt with defined pectoral / lat volume
 r.seg('torso',waist,chestTop,rxShirt,rzShirt,'#25364f',HUMAN_MAT.shirt)
 // Subtle pectoral definition contour under fitted T-shirt
 const pecCenter=lerp3(waist,chestTop,0.68)
 const pecOff=add3(pecCenter,fwd,0.045)
 r.sph(pecOff,isFront?[0.16,0.095,0.095]:[0.105,0.095,0.165],'#2a3d59',HUMAN_MAT.shirt)
 // Athletic charcoal shorts pelvis & glutes
 const pelvBot=add3(hip,upV,-0.06)
 r.seg('capsule',pelvBot,add3(waist,upV,0.03),isFront?0.175:0.135,isFront?0.125:0.180,'#373d46',HUMAN_MAT.shorts)

 // 3. Sculpted 3D Head & Face
 drawHead3D(r,h3)

 // 4. Bilateral Legs (shorts upper thigh + sculpted quadriceps/hamstrings + knee + diamond calf + black/white sneaker)
 legs.forEach(lg=>{
  if(lg.length>=2){
   const hipP=lg[0], kneeP=lg[1]
   const shortsEnd=lerp3(hipP,kneeP,0.54)
   // Charcoal athletic shorts leg
   r.seg('muscle',hipP,shortsEnd,0.092,0.088,'#373d46',HUMAN_MAT.shorts)
   // Bare lower quadriceps / hamstring muscle
   const bareStart=lerp3(hipP,kneeP,0.44)
   r.seg('muscle',bareStart,kneeP,0.082,0.076,'#e4ae8b',HUMAN_MAT.skin)
   // Sculpted patella / knee joint
   r.sph(kneeP,[0.056,0.056,0.054],'#dfa683',HUMAN_MAT.skin)
  }
  if(lg.length>=3){
   const kneeP=lg[1], ankP=lg[2]
   // Sculpted gastrocnemius calf + slim ankle
   r.seg('calf',kneeP,ankP,0.060,0.056,'#e1aa87',HUMAN_MAT.skin)
   r.sph(ankP,[0.036,0.036,0.036],'#d89d79',HUMAN_MAT.skin)
   drawSneaker3D(r,ankP,lg[3]||null,kneeP,fwd,isFront)
  }
 })

 // 5. Bilateral Arms (deltoid short sleeve + sculpted biceps/triceps + elbow + forearm + hand)
 arms.forEach(ar=>{
  if(ar.length>=2){
   const shP=ar[0], elbP=ar[1]
   const sleeveEnd=lerp3(shP,elbP,0.44)
   // Deltoid shoulder cap & fitted navy T-shirt short sleeve
   r.sph(shP,[0.072,0.072,0.072],'#25364f',HUMAN_MAT.shirt)
   r.seg('muscle',shP,sleeveEnd,0.068,0.066,'#25364f',HUMAN_MAT.shirt)
   // Sculpted bare biceps & triceps
   const bareStart=lerp3(shP,elbP,0.34)
   r.seg('muscle',bareStart,elbP,0.056,0.052,'#e5af8c',HUMAN_MAT.skin)
   r.sph(elbP,[0.042,0.042,0.042],'#dda380',HUMAN_MAT.skin)
  }
  if(ar.length>=3){
   const elbP=ar[1], handP=ar[2]
   // Sculpted tapered forearm
   r.seg('muscle',elbP,handP,0.046,0.042,'#e2ab88',HUMAN_MAT.skin)
   // Realistic sculpted hand / gripping fist
   r.sph(handP,[0.044,0.038,0.036],'#dfa683',HUMAN_MAT.skin)
  }else if(ar.length===2){
   r.sph(ar[1],[0.042,0.038,0.036],'#dfa683',HUMAN_MAT.skin)
  }
 })

 // 6. Translucent Green Active Muscle Highlight (#22C55E) pulsing smoothly with contraction!
 drawActiveMuscle3D(r,h3,muscleStr)
}

/* Smooth translucent emerald-green (#22C55E) volumetric muscle activation glow */
function drawActiveMuscle3D(r,h3,muscleStr){
 const m=(muscleStr||'').toLowerCase()
 const {sh,hip,upV,fwd,isFront,arms,legs,phase}=h3
 const pulse=pingPong(phase)
 const alpha=0.30+0.36*pulse
 const mat={alpha,emissive:'#22C55E',emStr:0.75,rough:0.35}
 const col='#22C55E'

 if(/chest|pec/.test(m)){
  const p=add3(lerp3(hip,sh,0.70),fwd,0.085)
  r.sph(p,isFront?[0.165,0.095,0.085]:[0.095,0.105,0.165],col,mat)
 }
 if(/back|lat|trap|rhomb|rear/.test(m)){
  const p=add3(lerp3(hip,sh,0.62),fwd,-0.085)
  r.sph(p,isFront?[0.18,0.14,0.085]:[0.095,0.15,0.175],col,mat)
 }
 if(/abs|core|oblique/.test(m)){
  const p=add3(lerp3(hip,sh,0.36),fwd,0.085)
  r.sph(p,isFront?[0.12,0.13,0.075]:[0.08,0.135,0.13],col,mat)
 }
 if(/shoulder|delt|trap|neck/.test(m)){
  arms.forEach(a=>{if(a.length>=1)r.sph(a[0],[0.092,0.092,0.092],col,mat)})
 }
 if(/bicep|tricep|arm/.test(m)){
  arms.forEach(a=>{
   if(a.length>=2)r.seg('muscle',lerp3(a[0],a[1],0.26),lerp3(a[0],a[1],0.86),0.074,0.072,col,mat)
  })
 }
 if(/forearm|wrist/.test(m)){
  arms.forEach(a=>{
   if(a.length>=3)r.seg('muscle',lerp3(a[1],a[2],0.15),lerp3(a[1],a[2],0.82),0.060,0.058,col,mat)
  })
 }
 if(/glute|hip/.test(m)){
  const p=add3(hip,fwd,-0.075)
  r.sph(p,isFront?[0.165,0.11,0.095]:[0.10,0.115,0.175],col,mat)
 }
 if(/quad|hamstring|posterior|leg|thigh|full\s*body|cardio/.test(m)){
  legs.forEach(lg=>{
   if(lg.length>=2)r.seg('muscle',lerp3(lg[0],lg[1],0.26),lerp3(lg[0],lg[1],0.86),0.102,0.096,col,mat)
  })
 }
 if(/calf|calves/.test(m)){
  legs.forEach(lg=>{
   if(lg.length>=3)r.seg('calf',lerp3(lg[1],lg[2],0.12),lerp3(lg[1],lg[2],0.76),0.078,0.074,col,mat)
  })
 }
}

/* Luminous green (#4ADE80) 3D directional motion arrow synchronized with live movement */
function drawMotionArrow3D(r,spec,type,phase,cur3){
 const nextP=(phase+0.04)%1
 const next3=liftModel3D(spec.pose(nextP),spec,type,nextP)
 const pairs=[]
 if(cur3.frArms[0]&&next3.frArms[0]){
  const a=cur3.frArms[0],b=next3.frArms[0]
  pairs.push([a[a.length-1],b[b.length-1]])
 }
 if(cur3.frLegs[0]&&next3.frLegs[0]){
  const a=cur3.frLegs[0],b=next3.frLegs[0]
  pairs.push([a[a.length-1],b[b.length-1]])
 }
 pairs.push([cur3.hip,next3.hip])
 let best=null,bestD=0
 pairs.forEach(([p0,p1])=>{
  const d=Math.hypot(p1[0]-p0[0],p1[1]-p0[1],p1[2]-p0[2])
  if(d>bestD){bestD=d;best=[p0,p1]}
 })
 if(!best||bestD<0.012)return
 const [p0,p1]=best
 const dir=norm3(p1[0]-p0[0],p1[1]-p0[1],p1[2]-p0[2],1,0,0)
 // Place cleanly in front of the moving limb so it's unmistakable and never clips
 const origin=[p0[0],Math.max(0.18,p0[1]),p0[2]+0.24]
 const shaftEnd=add3(origin,dir,0.20)
 const tipEnd=add3(shaftEnd,dir,0.10)
 const arrowMat={emissive:'#4ADE80',emStr:0.95,rough:0.25}
 r.seg('cyl',origin,shaftEnd,0.017,0.017,'#4ADE80',arrowMat)
 r.seg('cone',shaftEnd,tipEnd,0.046,0.046,'#4ADE80',arrowMat)
}
