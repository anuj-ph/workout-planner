/* Loads the athlete, machine and lighting for a guide, and runs its 3D stage. */

const ASSET_BASE_URL=''

const ATHLETE={id:'athlete',label:'Athlete',path:'3d/characters/athlete_male.glb'}

const SHARED_HDRI={
 id:'studio_neutral_1k',
 label:'Studio HDRI Lighting (Pav Studio 03)',
 path:'3d/hdri/studio_neutral_1k.hdr'
}

/* Native APK asset probe via AndroidAssets JS interface */
function inspectBundledAsset(relPath){
 if(window.AndroidAssets&&typeof window.AndroidAssets.inspect==='function'){
  try{
   const res=JSON.parse(window.AndroidAssets.inspect(relPath))
   const exists=!!res.exists, totalBytes=Number(res.bytes)||0
   return {exists,bytes:totalBytes,source:'apk'}
  }catch(e){}
 }
 return {exists:null,bytes:0,source:'fetch'}
}

/* Reusable offline Three.js asset cache */
const ThreeAssetLibrary={
 gltfCache:new Map(),
 jsonCache:new Map(),
 hdriCache:new Map(),
 statusLog:new Map(),

 _setStatus(key,entry){
  this.statusLog.set(key,entry)
 },

 async loadGLB(key,label,relPath){
  const probe=inspectBundledAsset(relPath)
  if(probe.exists===false){
   const st={key,label,path:relPath,status:'missing',bytes:0,detail:'File not bundled in APK assets'}
   this._setStatus(key,st)
   return {ok:false,info:st,gltf:null}
  }
  if(this.gltfCache.has(relPath)){
   const cached=this.gltfCache.get(relPath)
   const st={key,label,path:relPath,status:'loaded',bytes:probe.bytes||cached.bytes||0,detail:cached.summary}
   this._setStatus(key,st)
   return {ok:true,info:st,gltf:cached.gltf}
  }
  if(!window.THREE||!THREE.GLTFLoader){
   const st={key,label,path:relPath,status:'error',bytes:probe.bytes,detail:'Three.js GLTFLoader unavailable'}
   this._setStatus(key,st)
   return {ok:false,info:st,gltf:null}
  }
  const loader=new THREE.GLTFLoader()
  try{
   const gltf=await loader.loadAsync(ASSET_BASE_URL+relPath)
   let meshCount=0,boneCount=0
   gltf.scene.traverse(obj=>{if(obj.isMesh)meshCount++;if(obj.isBone)boneCount++})
   const clips=(gltf.animations||[]).map(c=>c.name).filter(Boolean)
   const summary=meshCount+' meshes · '+boneCount+' bones'+(clips.length?' · '+clips.length+' clips':'')
   this.gltfCache.set(relPath,{gltf,summary,bytes:probe.bytes})
   const st={key,label,path:relPath,status:'loaded',bytes:probe.bytes,detail:summary,clips}
   this._setStatus(key,st)
   return {ok:true,info:st,gltf}
  }catch(err){
   const msg=String((err&&err.message)||err||'Load failed')
   const st={key,label,path:relPath,status:'error',bytes:probe.bytes,detail:msg}
   this._setStatus(key,st)
   return {ok:false,info:st,gltf:null}
  }
 },

 async loadHDRI(key,label,relPath){
  if(this.hdriCache.has(relPath)){
   return {ok:true,texture:this.hdriCache.get(relPath),info:{key,label,path:relPath,status:'loaded',bytes:0,detail:'HDRI cached'}}
  }
  if(!window.THREE||!THREE.RGBELoader)return {ok:false,texture:null,info:{key,label,path:relPath,status:'error',bytes:0,detail:'RGBELoader missing'}}
  try{
   const tex=await new THREE.RGBELoader().loadAsync(ASSET_BASE_URL+relPath)
   tex.mapping=THREE.EquirectangularReflectionMapping
   this.hdriCache.set(relPath,tex)
   return {ok:true,texture:tex,info:{key,label,path:relPath,status:'loaded',bytes:0,detail:'Studio HDRI active'}}
  }catch(err){
   return {ok:false,texture:null,info:{key,label,path:relPath,status:'error',bytes:0,detail:String(err)}}
  }
 }
}

/* ==================== ALL-BLACK COMMERCIAL FINISH FOR CHEST-PRESS.GLB ==================== */
function hasAncestorNamed(obj,name){
 let cur=obj
 while(cur){if(cur.name===name)return true;cur=cur.parent}
 return false
}

function applyAllBlackMachineFinish(machineRoot){
 const clonedMats=[]
 machineRoot.traverse(obj=>{
  if(!obj.isMesh||!obj.material)return
  const isArm=hasAncestorNamed(obj,'Press_Arms')
  const isStack=hasAncestorNamed(obj,'Weights_Stack')
  const isPin=hasAncestorNamed(obj,'Pin_Stack')
  const isCable=hasAncestorNamed(obj,'Arm_Cable_1')||hasAncestorNamed(obj,'Stack_Cable_1')
  const origMats=Array.isArray(obj.material)?obj.material:[obj.material]
  const nextMats=origMats.map(src=>{
   const mat=src.clone()
   clonedMats.push(mat)
   const nm=(mat.name||'').toLowerCase()
   if(nm==='seat_vinyl'){
    mat.color.set('#121418'); mat.roughness=0.76; mat.metalness=0.05
   }else if(nm==='paint_orange'||nm==='paint_white'||nm==='mach_grey'){
    mat.color.set(isStack?'#111419':(isArm?'#16191F':'#14171D'))
    mat.roughness=isArm?0.42:0.52; mat.metalness=0.30
   }else if(nm==='mach_yellow'||nm==='mach_red'||isPin){
    mat.color.set('#1D2128'); mat.roughness=0.40; mat.metalness=0.35
   }else if(nm==='steel_raw'||nm==='steel_bright'||nm==='chrome2'||isCable){
    mat.color.set('#252A32'); mat.roughness=0.32; mat.metalness=0.78
   }else{
    mat.color.set('#0E1014'); mat.roughness=0.86; mat.metalness=0.08
   }
   mat.envMapIntensity=0.82
   return mat
  })
  obj.material=Array.isArray(obj.material)?nextMats:nextMats[0]
 })
 return clonedMats
}

/* Tints the working muscles green, straight on the clothes and skin. */
function attachClothedAthleteShader(characterRoot,muscles){
 const allGroups=new Set([...(muscles&&muscles.primary||[]),...(muscles&&muscles.secondary||[])])
 const has=g=>allGroups.has(g)?1.0:0.0
 const prim=g=>(muscles&&muscles.primary||[]).includes(g)?1.0:(has(g)*0.45)

 const uniforms={
  uMuscleColor:{value:new THREE.Color('#22C55E')},
  uMuscleActivation:{value:0.35},
  uWChest:{value:prim('chest')},
  uWBack:{value:Math.max(prim('lats'),prim('upper_back'),prim('traps'),prim('lower_back'))},
  uWShoulders:{value:Math.max(prim('shoulders'),prim('rotator_cuff'))},
  uWBiceps:{value:prim('biceps')},
  uWTriceps:{value:prim('triceps')},
  uWForearms:{value:Math.max(prim('forearm_flexors'),prim('forearm_extensors'))},
  uWAbs:{value:Math.max(prim('abs'),prim('obliques'),prim('deep_core'))},
  uWGlutes:{value:Math.max(prim('glutes'),prim('hip_abductors'))},
  uWQuads:{value:Math.max(prim('quads'),prim('adductors'))},
  uWHams:{value:prim('hamstrings')},
  uWCalves:{value:Math.max(prim('calves'),prim('deep_calf'))},
  uWNeck:{value:prim('neck')}
 }

 const clonedMats=[]
 characterRoot.traverse(obj=>{
  if(!obj.isSkinnedMesh||!obj.material)return
  const origMats=Array.isArray(obj.material)?obj.material:[obj.material]
  const nextMats=origMats.map(src=>{
   const nm=(src.name||'').toLowerCase()
   const mat=src.clone()
   clonedMats.push(mat)
   mat.envMapIntensity=0.72
   if(nm!=='skin'&&nm!=='outfit')return mat
   mat.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,uniforms)
    shader.vertexShader=shader.vertexShader
     .replace('#include <common>','#include <common>\nvarying vec3 vRestPos;')
     .replace('#include <begin_vertex>','#include <begin_vertex>\nvRestPos = position;')
    shader.fragmentShader=shader.fragmentShader
     .replace(
      '#include <common>',
      `#include <common>
      varying vec3 vRestPos;
      uniform vec3 uMuscleColor;
      uniform float uMuscleActivation;
      uniform float uWChest;
      uniform float uWBack;
      uniform float uWShoulders;
      uniform float uWBiceps;
      uniform float uWTriceps;
      uniform float uWForearms;
      uniform float uWAbs;
      uniform float uWGlutes;
      uniform float uWQuads;
      uniform float uWHams;
      uniform float uWCalves;
      uniform float uWNeck;

      float distToSeg(vec3 p, vec3 a, vec3 b) {
        vec3 ab = b - a;
        float t = clamp(dot(p - a, ab) / max(1e-5, dot(ab, ab)), 0.0, 1.0);
        return length(p - (a + ab * t));
      }`
     )
     .replace(
      '#include <emissivemap_fragment>',
      `#include <emissivemap_fragment>
      {
        // Exact MakeHuman bone-calibrated rest-pose landmarks:
        // Male: Hips y=0.94, Spine2 y=1.15, Arm (0.20,1.394,0.021), ForeArm (0.365,1.203,0.018), Hand (0.499,1.076,0.207)
        //       UpLeg (0.109,0.935,-0.005), Knee (0.150,0.510,0.030), Ankle (0.197,0.072,0.018)
        vec3 rp = vec3(abs(vRestPos.x), vRestPos.y, vRestPos.z);
        float ax = rp.x;
        float y = rp.y;
        float z = rp.z;
        float yOff = 0.0;
        float m = 0.0;

        // Splayed leg centerline X(y) and Z(y) interpolated directly from hip -> knee -> ankle bones
        float kneeY = 0.510;
        float hipY = 0.935;
        float ankleY = 0.072;
        float hipX = 0.109;
        float kneeX = 0.150;
        float ankleX = 0.197;
        float tThigh = clamp((hipY - y) / max(0.01, hipY - kneeY), 0.0, 1.0);
        float tShin  = clamp((kneeY - y) / max(0.01, kneeY - ankleY), 0.0, 1.0);
        float legX = (y >= kneeY) ? mix(hipX, kneeX, tThigh) : mix(kneeX, ankleX, tShin);
        float legZ = (y >= kneeY) ? mix(0.005, 0.035, tThigh) : mix(0.035, 0.022, tShin);

        // 1. Chest (Pectoralis Major — strictly upper anterior ribcage y=1.25..1.41, NEVER low belly)
        if (uWChest > 0.01) {
          float pecX = 0.088;
          float pecY = 1.335 + yOff;
          vec3 d = vec3((ax - pecX) / 0.088, (y - pecY) / 0.068, (z - 0.115) / 0.085);
          float frontGate = smoothstep(0.055, 0.105, z) * smoothstep(1.235 + yOff, 1.275 + yOff, y) * (1.0 - smoothstep(1.405 + yOff, 1.44 + yOff, y));
          m = max(m, (1.0 - smoothstep(0.35, 1.0, length(d))) * frontGate * uWChest);
        }

        // 2. Back (Lats / Upper Back / Erectors — strictly posterior torso z < -0.025, NEVER chest/arms)
        if (uWBack > 0.01) {
          vec3 d = vec3((ax - 0.085) / 0.115, (y - (1.27 + yOff)) / 0.175, (z + 0.085) / 0.085);
          float backGate = smoothstep(-0.015, -0.055, z) * smoothstep(1.04 + yOff, 1.10 + yOff, y) * (1.0 - smoothstep(1.45 + yOff, 1.50 + yOff, y)) * (1.0 - smoothstep(0.185, 0.225, ax));
          m = max(m, (1.0 - smoothstep(0.35, 1.0, length(d))) * backGate * uWBack);
        }

        // 3. Shoulders (Deltoid caps right over LeftArm/RightArm joint, NEVER chest/neck)
        if (uWShoulders > 0.01) {
          vec3 shC = vec3(0.205, 1.395, 0.018);
          vec3 d = (rp - shC) / vec3(0.062, 0.062, 0.072);
          float shGate = smoothstep(0.135, 0.165, ax);
          m = max(m, (1.0 - smoothstep(0.35, 1.0, length(d))) * shGate * uWShoulders);
        }

        // 4. Upper Arms (Biceps anterior / Triceps posterior along exact Shoulder -> Elbow bone segment)
        if (uWBiceps > 0.01 || uWTriceps > 0.01) {
          vec3 shA = vec3(0.215, 1.375, 0.020);
          vec3 elB = vec3(0.355, 1.215, 0.020);
          float sd = distToSeg(rp, shA, elB);
          float armTube = (1.0 - smoothstep(0.032, 0.068, sd)) * smoothstep(0.205, 0.235, ax);
          if (uWBiceps > 0.01) {
            float ant = smoothstep(-0.005, 0.035, z);
            m = max(m, armTube * ant * uWBiceps);
          }
          if (uWTriceps > 0.01) {
            float post = smoothstep(0.025, -0.015, z);
            m = max(m, armTube * post * uWTriceps);
          }
        }

        // 5. Forearms along exact Elbow -> Wrist bone segment
        if (uWForearms > 0.01) {
          vec3 elB = vec3(0.365, 1.203, 0.020);
          vec3 wrC = vec3(0.485, 1.090, 0.185);
          float sd = distToSeg(rp, elB, wrC);
          float faTube = (1.0 - smoothstep(0.026, 0.056, sd)) * smoothstep(0.350, 0.380, ax);
          m = max(m, faTube * uWForearms);
        }

        // 6. Abs & Obliques (STRICTLY stomach above pelvis y=1.02..1.26, NEVER groin/crotch!)
        if (uWAbs > 0.01) {
          float absY = 1.145 + yOff;
          vec3 d = vec3(ax / 0.118, (y - absY) / 0.115, (z - 0.110) / 0.078);
          float absGate = smoothstep(1.015 + yOff, 1.055 + yOff, y)
            * (1.0 - smoothstep(1.255 + yOff, 1.290 + yOff, y))
            * smoothstep(0.045, 0.095, z)
            * (1.0 - smoothstep(0.135, 0.170, ax));
          m = max(m, (1.0 - smoothstep(0.34, 1.0, length(d))) * absGate * uWAbs);
        }

        // 7. Glutes (strictly posterior buttocks y=0.80..0.98)
        if (uWGlutes > 0.01) {
          vec3 d = vec3((ax - 0.085) / 0.100, (y - (0.88 + yOff * 0.7)) / 0.095, (z + 0.085) / 0.085);
          float gluteGate = smoothstep(-0.015, -0.055, z) * smoothstep(0.76, 0.81, y) * (1.0 - smoothstep(0.98, 1.03, y));
          m = max(m, (1.0 - smoothstep(0.34, 1.0, length(d))) * gluteGate * uWGlutes);
        }

        // 8. Quads (strictly anterior thigh along splayed leg centerline, y=0.54..0.88)
        if (uWQuads > 0.01) {
          float qY = 0.71 + yOff * 0.5;
          vec3 d = vec3((ax - legX) / 0.078, (y - qY) / 0.155, (z - (legZ + 0.055)) / 0.078);
          float quadGate = smoothstep(kneeY + 0.03, kneeY + 0.07, y) * (1.0 - smoothstep(hipY - 0.04, hipY, y)) * smoothstep(legZ - 0.01, legZ + 0.035, z);
          m = max(m, (1.0 - smoothstep(0.34, 1.0, length(d))) * quadGate * uWQuads);
        }

        // 9. Hamstrings (strictly posterior thigh along splayed leg centerline, y=0.54..0.85)
        if (uWHams > 0.01) {
          float hY = 0.70 + yOff * 0.5;
          vec3 d = vec3((ax - legX) / 0.076, (y - hY) / 0.145, (z - (legZ - 0.065)) / 0.078);
          float hamGate = smoothstep(kneeY + 0.03, kneeY + 0.07, y) * (1.0 - smoothstep(hipY - 0.06, hipY - 0.02, y)) * smoothstep(legZ + 0.005, legZ - 0.035, z);
          m = max(m, (1.0 - smoothstep(0.34, 1.0, length(d))) * hamGate * uWHams);
        }

        // 10. Calves (STRICTLY lower leg below knee y=0.14..0.46 along splayed shin centerline, visible from back & side!)
        if (uWCalves > 0.01) {
          float cY = 0.315;
          vec3 d = vec3((ax - legX) / 0.066, (y - cY) / 0.135, (z - (legZ - 0.032)) / 0.075);
          float calfGate = smoothstep(ankleY + 0.06, ankleY + 0.11, y)
            * (1.0 - smoothstep(kneeY - 0.045, kneeY - 0.005, y))
            * smoothstep(legZ + 0.040, legZ - 0.010, z);
          m = max(m, (1.0 - smoothstep(0.32, 1.0, length(d))) * calfGate * uWCalves);
        }

        // 11. Neck (lateral sternocleidomastoid / upper cervical side-neck zone)
        if (uWNeck > 0.01) {
          float nY = 1.525;
          vec3 d = vec3((ax - 0.032) / 0.052, (y - nY) / 0.068, (z - 0.005) / 0.062);
          float neckGate = smoothstep(nY - 0.075, nY - 0.035, y) * (1.0 - smoothstep(nY + 0.055, nY + 0.090, y)) * (1.0 - smoothstep(0.085, 0.115, ax));
          m = max(m, (1.0 - smoothstep(0.32, 1.0, length(d))) * neckGate * uWNeck);
        }

        float w = clamp(m, 0.0, 1.0) * uMuscleActivation;
        diffuseColor.rgb = mix(diffuseColor.rgb, uMuscleColor, w * 0.46);
        totalEmissiveRadiance += uMuscleColor * (w * 0.30);
      }`
     )
   }
   mat.customProgramCacheKey=()=>'athlete-'+nm
   mat.needsUpdate=true
   return mat
  })
  obj.material=Array.isArray(obj.material)?nextMats:nextMats[0]
 })
 return {uniforms,clonedMats}
}

/* The athlete's skeleton: rest pose, limb lengths and the two-bone solver. */
class AthleteRig{
 constructor(characterRoot){
  this.root=characterRoot
  this.bones={}
  this.restPos=new Map()
  this.restQuat=new Map()
  this.restWorldPos=new Map()
  this._vA=new THREE.Vector3(); this._vB=new THREE.Vector3(); this._vC=new THREE.Vector3()
  this._v1=new THREE.Vector3(); this._v2=new THREE.Vector3(); this._v3=new THREE.Vector3()
  this._vPole=new THREE.Vector3(); this._vTargetB=new THREE.Vector3()
  this._q1=new THREE.Quaternion(); this._q2=new THREE.Quaternion(); this._qP=new THREE.Quaternion()

  this.root.updateMatrixWorld(true)
  this.root.traverse(obj=>{
   if(obj.isBone&&obj.name){
    this.bones[obj.name]=obj
    this.restPos.set(obj.name,obj.position.clone())
    this.restQuat.set(obj.name,obj.quaternion.clone())
    const wp=new THREE.Vector3()
    obj.getWorldPosition(wp)
    this.restWorldPos.set(obj.name,wp)
   }
  })
  const d=(a,b)=>{
   const pa=this.restWorldPos.get(a), pb=this.restWorldPos.get(b)
   return (pa&&pb)?pa.distanceTo(pb):0.25
  }
  this.lengths={
   lUpperArm:d('LeftArm','LeftForeArm'), lForeArm:d('LeftForeArm','LeftHand'),
   rUpperArm:d('RightArm','RightForeArm'), rForeArm:d('RightForeArm','RightHand'),
   lThigh:d('LeftUpLeg','LeftLeg'), lShin:d('LeftLeg','LeftFoot'),
   rThigh:d('RightUpLeg','RightLeg'), rShin:d('RightLeg','RightFoot')
  }
 }

 resetToRestPose(){
  for(const [name,bone] of Object.entries(this.bones)){
   const rp=this.restPos.get(name), rq=this.restQuat.get(name)
   if(rp)bone.position.copy(rp)
   if(rq)bone.quaternion.copy(rq)
  }
  this.root.position.set(0,0,0)
  this.root.rotation.set(0,0,0)
  this.root.updateMatrixWorld(true)
 }

 applyWorldDelta(bone,qWorldDelta){
  if(!bone||!bone.parent)return
  bone.parent.getWorldQuaternion(this._qP)
  const invP=this._q1.copy(this._qP).invert()
  const localDelta=invP.multiply(qWorldDelta).multiply(this._qP)
  bone.quaternion.premultiply(localDelta)
  bone.updateMatrixWorld(true)
 }

 /* Apply a rotation expressed in athlete-root space (+X=Left, +Y=Up, +Z=Forward), invariant to root.rotation! */
 applyAthleteDelta(bone,qAthleteLocal){
  if(!bone||!bone.parent)return
  const rq=this.root.quaternion
  const qWorld=rq.clone().multiply(qAthleteLocal).multiply(rq.clone().invert())
  this.applyWorldDelta(bone,qWorld)
 }

 aimBoneToDir(boneA,childB,targetDirWorld){
  if(!boneA||!childB)return
  boneA.getWorldPosition(this._vA)
  childB.getWorldPosition(this._vB)
  const curDir=this._v1.subVectors(this._vB,this._vA)
  if(curDir.lengthSq()<1e-8)return
  curDir.normalize()
  const dot=curDir.dot(targetDirWorld)
  if(dot<-0.999){
   // Safe 180-deg flip around orthogonal axis
   const ortho=Math.abs(curDir.x)<0.8?new THREE.Vector3(1,0,0):new THREE.Vector3(0,1,0)
   ortho.cross(curDir).normalize()
   this.applyWorldDelta(boneA,this._q2.setFromAxisAngle(ortho,Math.PI))
   return
  }
  this.applyWorldDelta(boneA,this._q2.setFromUnitVectors(curDir,targetDirWorld))
 }

 /* Twist-stabilized Two-Bone IK with strict anatomical bend clamp (never locks straight or flips backward) */
 solveTwoBoneIK(boneA,boneB,boneC,L1,L2,targetWorld,poleWorld){
  if(!boneA||!boneB||!boneC)return 999
  boneA.getWorldPosition(this._vA)
  const toT=this._v1.subVectors(targetWorld,this._vA)
  const dist=toT.length()
  if(dist<1e-4)return 0
  // Enforce natural soft bend (>= 10 deg) and avoid degenerate collapsed joints
  const minD=Math.abs(L1-L2)+0.04
  const maxD=(L1+L2)*0.982
  const clamped=Math.min(maxD,Math.max(minD,dist))
  const dir=this._v2.copy(toT).divideScalar(dist)
  const cosA=Math.max(-1,Math.min(1,(L1*L1+clamped*clamped-L2*L2)/(2*L1*clamped)))
  const sinA=Math.sqrt(Math.max(0,1-cosA*cosA))
  this._vPole.subVectors(poleWorld,this._vA)
  this._vPole.addScaledVector(dir,-this._vPole.dot(dir))
  if(this._vPole.lengthSq()<1e-6){
   // Fallback pole perpendicular to dir
   this._vPole.set(0,0,-1).applyQuaternion(this.root.quaternion)
   this._vPole.addScaledVector(dir,-this._vPole.dot(dir))
   if(this._vPole.lengthSq()<1e-6)this._vPole.set(0,1,0)
  }
  this._vPole.normalize()
  this._vTargetB.copy(this._vA).addScaledVector(dir,L1*cosA).addScaledVector(this._vPole,L1*sinA)
  this.aimBoneToDir(boneA,boneB,this._v3.subVectors(this._vTargetB,this._vA).normalize())
  boneB.getWorldPosition(this._vB)
  const effTarget=dist>maxD?this._vA.clone().addScaledVector(dir,maxD):targetWorld
  this.aimBoneToDir(boneB,boneC,this._v3.subVectors(effTarget,this._vB).normalize())
  boneC.getWorldPosition(this._vC)
  return this._vC.distanceTo(targetWorld)*1000
 }

}

class ThreeAssetStage{
 constructor(container,exerciseSpec,opts={}){
  this.container=container
  this.spec=exerciseSpec // a CATALOG entry
  this.profile=getGuideProfile(exerciseSpec.id)||{cam:exerciseSpec.cam}
  this.speed=opts.speed||1
  this.paused=!!opts.paused
  this.onManualOrbit=typeof opts.onManualOrbit==='function'?opts.onManualOrbit:null
  this.disposed=false
  this.rafId=0
  this._swapSeq=0
  this._programmaticCam=false
  this._loopStarted=false

  this.machineMixer=null
  this.machineAction=null
  this.rigController=null
  this.clothedShader=null
  this.characterRoot=null
  this.machineRoot=null
  this.secondaryMachineRoot=null
  this.neutralWall=null
  this.cableAccessory=null
  this.envRT=null
  this.disposables=[]
  this.charDisposables=[]
  this.cycleTime=0
  this._lastFrameState=null
  this.cycleDuration=exerciseSpec.seconds||4.8
  this.clock=window.THREE?new THREE.Clock():null

  this.stageWrap=container.querySelector('.three-stage-wrap')
  this.canvas=container.querySelector('canvas.three-asset-canvas')
  this.loaderEl=container.querySelector('.three-loader')
  this.statusEl=container.querySelector('.asset-status-panel')
  this.phaseEl=container.querySelector('.stage-phase')
  this.scrubEl=container.querySelector('.stage-scrubber')
  this._resizeObserver=null
  this._onWinResize=()=>this._handleResize()

  if(!window.THREE){
   this._showError('3D engine failed to load.')
   return
  }

  this._initScene()
  this.loadAssets()
 }

 _setLoader(visible,label){
  if(!this.loaderEl)return
  if(!visible){
   this.loaderEl.hidden=true
   return
  }
  this.loaderEl.hidden=false
  this.loaderEl.innerHTML='<span class="three-spinner" aria-hidden="true"></span><span>'+escapeText(label||'Loading 3D model…')+'</span>'
 }

 _isDarkTheme(){
  return !!(window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches)
 }

 applyTheme(isDark){
  if(!this.scene)return
  const dark=typeof isDark==='boolean'?isDark:this._isDarkTheme()
  this.scene.background=new THREE.Color(dark?'#18221d':'#f2f4f7')
  if(this.floorRingMat)this.floorRingMat.color.set(dark?'#2d3f36':'#dfe5ec')
  if(this.floorShadowMat)this.floorShadowMat.opacity=dark?0.36:0.20
  if(this.renderer&&this.camera)this.renderer.render(this.scene,this.camera)
 }

 _handleResize(){
  if(this.disposed||!this.renderer||!this.camera||!this.canvas)return
  const target=this.stageWrap||this.canvas
  const w=Math.max(120,Math.round(target.clientWidth||this.canvas.clientWidth||308))
  const h=Math.max(120,Math.round(this.canvas.clientHeight||w))
  if(w===this._lastW&&h===this._lastH)return
  this._lastW=w; this._lastH=h
  const dpr=Math.min(window.devicePixelRatio||2,2)
  this.renderer.setPixelRatio(dpr)
  this.renderer.setSize(w,h,false)
  this.camera.aspect=w/Math.max(1,h)
  this.camera.updateProjectionMatrix()
  if(this.scene)this.renderer.render(this.scene,this.camera)
 }

 _initScene(){
  const dpr=Math.min(window.devicePixelRatio||2,2)
  const w=Math.max(120,Math.round(this.canvas.clientWidth||308))
  const h=Math.max(120,Math.round(this.canvas.clientHeight||w))
  this._lastW=w; this._lastH=h
  this.renderer=new THREE.WebGLRenderer({canvas:this.canvas,antialias:true,alpha:false,powerPreference:'high-performance'})
  this.renderer.setPixelRatio(dpr)
  this.renderer.setSize(w,h,false)
  this.renderer.outputColorSpace=THREE.SRGBColorSpace
  this.renderer.toneMapping=THREE.ACESFilmicToneMapping
  this.renderer.toneMappingExposure=1.08
  this.renderer.shadowMap.enabled=true
  this.renderer.shadowMap.type=THREE.PCFSoftShadowMap

  const dark=this._isDarkTheme()
  this.scene=new THREE.Scene()
  this.scene.background=new THREE.Color(dark?'#18221d':'#f2f4f7')

  this.camera=new THREE.PerspectiveCamera(35,w/Math.max(1,h),0.06,40)
  this.controls=new THREE.OrbitControls(this.camera,this.canvas)
  this.camDist=3.0
  this.defaultCam=this.profile.cam
  this.controls.target.set(0,0.92,0)
  this.controls.enableDamping=true
  this.controls.dampingFactor=0.08
  this.controls.enablePan=false
  this.controls.minDistance=1.35
  this.controls.maxDistance=5.8
  this.controls.maxPolarAngle=Math.PI*0.495
  this.controls.addEventListener('start',()=>{
   if(!this._programmaticCam&&this.onManualOrbit)this.onManualOrbit()
  })
  this.controls.addEventListener('change',()=>{if(this.paused&&!this._programmaticCam)this._settle()})
  this.setCameraPreset(this.defaultCam[0],this.defaultCam[1])

  // Clean studio floor receiving soft shadows
  const floorGeo=new THREE.PlaneGeometry(12,12)
  const floorMat=new THREE.ShadowMaterial({opacity:dark?0.36:0.20})
  this.floorShadowMat=floorMat
  const floor=new THREE.Mesh(floorGeo,floorMat)
  floor.rotation.x=-Math.PI/2
  floor.receiveShadow=true
  this.scene.add(floor)
  this.disposables.push(floorGeo,floorMat)

  const ringGeo=new THREE.RingGeometry(1.18,1.21,48)
  const ringMat=new THREE.MeshBasicMaterial({color:dark?'#2d3f36':'#dfe5ec',side:THREE.DoubleSide})
  this.floorRingMat=ringMat
  const ring=new THREE.Mesh(ringGeo,ringMat)
  ring.rotation.x=-Math.PI/2
  ring.position.y=0.002
  this.scene.add(ring)
  this.disposables.push(ringGeo,ringMat)

  // Studio 3-point + HDRI IBL lighting
  this.keyLight=new THREE.DirectionalLight('#ffffff',1.35)
  this.keyLight.position.set(2.4,4.2,3.0)
  this.keyLight.castShadow=true
  this.keyLight.shadow.mapSize.set(1024,1024)
  this.keyLight.shadow.camera.near=0.5
  this.keyLight.shadow.camera.far=14
  this.keyLight.shadow.camera.left=-2.4
  this.keyLight.shadow.camera.right=2.4
  this.keyLight.shadow.camera.top=2.6
  this.keyLight.shadow.camera.bottom=-0.6
  this.keyLight.shadow.bias=-0.0004
  this.scene.add(this.keyLight)

  this.rimLight=new THREE.DirectionalLight('#e6f4ea',0.48)
  this.rimLight.position.set(-2.6,2.8,-2.2)
  this.scene.add(this.rimLight)

  this.hemiLight=new THREE.HemisphereLight('#f8fafc','#cbd5e1',0.65)
  this.scene.add(this.hemiLight)

  if(typeof ResizeObserver==='function'&&this.stageWrap){
   this._resizeObserver=new ResizeObserver(()=>this._handleResize())
   this._resizeObserver.observe(this.stageWrap)
  }
  window.addEventListener('resize',this._onWinResize)
  this.renderer.render(this.scene,this.camera)
 }

 _disposeCharacter(){
  if(this.characterRoot&&this.scene){this.scene.remove(this.characterRoot);this.characterRoot=null}
  this.rigController=null
  this.clothedShader=null
  this.charDisposables.forEach(d=>{if(d&&typeof d.dispose==='function')try{d.dispose()}catch(e){}})
  this.charDisposables=[]
 }

 async _loadAndMountCharacter(seq){
  const charRes=await ThreeAssetLibrary.loadGLB(ATHLETE.id,ATHLETE.label,ATHLETE.path)
  if(this.disposed||seq!==this._swapSeq)return false

  this._disposeCharacter()
  if(!charRes||!charRes.ok){
   this._showError('Athlete 3D model failed to load.')
   return false
  }
  this.characterRoot=THREE.SkeletonUtils.clone(charRes.gltf.scene)
  this.characterRoot.traverse(o=>{
   if(o.isMesh){o.castShadow=true;o.receiveShadow=true;o.frustumCulled=false}
  })
  this.clothedShader=attachClothedAthleteShader(this.characterRoot,this.spec)
  this.charDisposables.push(...this.clothedShader.clonedMats)
  this.scene.add(this.characterRoot)
  this.rigController=new AthleteRig(this.characterRoot)

  return true
 }

 async loadAssets(){
  const gear=this.spec.gear
  const seq=++this._swapSeq
  this._setLoader(true,'Loading…')
  if(this.statusEl){this.statusEl.hidden=true;this.statusEl.innerHTML=''}

  const charPromise=this._loadAndMountCharacter(seq)
  const [hdri,machine]=await Promise.all([
   ThreeAssetLibrary.loadHDRI(SHARED_HDRI.id,SHARED_HDRI.label,SHARED_HDRI.path),
   gear.kind==='glb'?ThreeAssetLibrary.loadGLB(this.spec.id,this.spec.equipment,gear.path):null
  ])
  if(this.disposed||seq!==this._swapSeq)return

  if(hdri.ok&&!this.envRT){
   const pmrem=new THREE.PMREMGenerator(this.renderer)
   this.envRT=pmrem.fromEquirectangular(hdri.texture)
   this.scene.environment=this.envRT.texture
   this.hemiLight.intensity=0.26
   pmrem.dispose()
  }

  if(!this.machineRoot){
   try{this._mountMachine(gear,machine)}
   catch(e){this._showError('The machine model failed to load.');return}
  }
  const charOk=await charPromise
  if(this.disposed||seq!==this._swapSeq||!charOk)return

  const prof=this.profile
  if(prof.needsWall&&!this.neutralWall)this.neutralWall=this._addProp(createNeutralStudioWall(prof.wallZ))
  if(prof.accessory&&!this.cableAccessory)this.cableAccessory=this._addProp(createCableAccessory(prof.accessory))

  this._setLoader(false)
  this._handleResize()
  this._fitCameraOnceOverCycle()
  this._updateFrame(0)
  this.setPlayback(this.speed,this.paused)
  this.renderer.render(this.scene,this.camera)
 }

 _addProp(obj){
  this.scene.add(obj)
  this.disposables.push(...(obj.userData._disposables||[]))
  return obj
 }

 _mountMachine(gear,loaded){
  if(gear.kind==='glb'){
   if(!loaded||!loaded.ok)throw new Error('missing model')
   this.machineRoot=loaded.gltf.scene.clone(true)
   this.machineRoot.traverse(o=>{
    // Spare detail levels and collision shells stay hidden.
    if(/_LOD[12]\b|^COL_/i.test(o.name||'')||(o.material&&o.material.name==='Collision'))o.visible=false
    else if(o.isMesh){o.castShadow=true;o.receiveShadow=true}
   })
   this.disposables.push(...applyAllBlackMachineFinish(this.machineRoot))
   const clip=loaded.gltf.animations.find(c=>c.name===gear.clip)||loaded.gltf.animations[0]
   this.machineMixer=new THREE.AnimationMixer(this.machineRoot)
   this.machineAction=this.machineMixer.clipAction(clip)
   this.machineAction.play()
  }else if(gear.kind==='move'){
   this.machineRoot=buildMoveGear(this.spec.id)
   this.disposables.push(...this.machineRoot.userData.trash)
  }else if(gear.kind==='gym3d'){
   this.machineRoot=this._standOnFloor(GYM3D.build(gear.id,gear.opts||{}))
  }else if(gear.kind==='mat'){
   this.machineRoot=this._standOnFloor(GYM3D.buildSingleMat())
   this.machineRoot.rotation.y=Math.PI/2
  }
  if(this.machineRoot)this.scene.add(this.machineRoot)
  if(gear.bench){
   this.secondaryMachineRoot=this._standOnFloor(GYM3D.build(gear.bench,{}))
   this.secondaryMachineRoot.position.z=0.42
   this.scene.add(this.secondaryMachineRoot)
  }
 }

 _standOnFloor(obj){
  obj.updateMatrixWorld(true)
  const low=new THREE.Box3().setFromObject(obj).min.y
  if(Math.abs(low)>0.005)obj.position.y-=low
  return obj
 }

 // Remember everywhere his body goes during a rep, plus the machine right around him,
 // so every camera angle can frame the whole movement.
 _fitCameraOnceOverCycle(){
  if(!this.characterRoot||!this.controls)return
  const body=new THREE.Box3(), pts=[]
  const names=['HeadTop_End','Head','LeftArm','RightArm','LeftForeArm','RightForeArm','LeftHandMiddle2','RightHandMiddle2','Hips','LeftLeg','RightLeg','LeftFoot','RightFoot','LeftToeBase','RightToeBase']
  for(let i=0;i<8;i++){
   this._updateFrame(i/8)
   for(const n of names){
    const b=this.rigController.bones[n]
    if(!b)continue
    const p=b.getWorldPosition(new THREE.Vector3())
    pts.push(p); body.expandByPoint(p)
   }
  }
  const near=body.clone().expandByVector(new THREE.Vector3(0.22,0.12,0.22))
  for(const r of [this.machineRoot,this.secondaryMachineRoot]){
   if(!r)continue
   const m=new THREE.Box3().setFromObject(r).intersect(near)
   if(m.isEmpty())continue
   for(const x of [m.min.x,m.max.x])for(const y of [m.min.y,m.max.y])for(const z of [m.min.z,m.max.z])pts.push(new THREE.Vector3(x,y,z))
  }
  this._framePoints=pts
  this.resetCamera()
 }

 _updateFrame(phase01){
  const st=poseGuide(this.spec.id,this.rigController,this.machineRoot,phase01,{
   cableAccessory:this.cableAccessory,
   machineMixer:this.machineMixer,
   machineAction:this.machineAction
  })
  this._lastFrameState=st
  this.clothedShader.uniforms.uMuscleActivation.value=st.activation
  if(this.phaseEl&&!this.paused)this.phaseEl.textContent=this.spec.phases[st.phaseIndex]
  if(this.scrubEl&&document.activeElement!==this.scrubEl)this.scrubEl.value=String(Math.round(phase01*100))
 }

 setPhase(phase01,skipRender){
  const p=Math.max(0,Math.min(1,Number(phase01)||0))
  this.cycleTime=p*this.cycleDuration
  if(!this.characterRoot)return
  this._updateFrame(p)
  if(!skipRender)this.renderer.render(this.scene,this.camera)
 }

 setCameraPreset(yaw,elev){
  if(!this.camera||!this.controls)return
  this._programmaticCam=true
  const t=this.controls.target
  const back=new THREE.Vector3(Math.cos(elev)*Math.sin(yaw),Math.sin(elev),Math.cos(elev)*Math.cos(yaw))
  if(this._framePoints&&this._framePoints.length){
   const right=new THREE.Vector3(Math.cos(yaw),0,-Math.sin(yaw)), up=back.clone().cross(right)
   const tanV=Math.tan(THREE.MathUtils.degToRad(this.camera.fov/2)), tanH=tanV*this.camera.aspect
   const pad=0.13
   t.copy(new THREE.Box3().setFromPoints(this._framePoints).getCenter(new THREE.Vector3()))
   // Centre what the lens sees, then step back until everything fits.
   for(let k=0;k<4;k++){
    let d=1.35,l=Infinity,r=-Infinity,b=Infinity,a=-Infinity
    const rel=this._framePoints.map(p=>{const v=p.clone().sub(t);return [v.dot(right),v.dot(up),v.dot(back)]})
    for(const [x,y,z] of rel)d=Math.max(d,z+(Math.abs(x)+pad)/tanH,z+(Math.abs(y)+pad)/tanV)
    for(const [x,y,z] of rel){const w=d/Math.max(0.3,d-z);l=Math.min(l,x*w);r=Math.max(r,x*w);b=Math.min(b,y*w);a=Math.max(a,y*w)}
    this.camDist=d
    if(k<3)t.addScaledVector(right,(l+r)/2).addScaledVector(up,(a+b)/2)
   }
   this.controls.maxDistance=Math.max(5.8,this.camDist*1.6)
  }
  this.camera.position.copy(t).addScaledVector(back,this.camDist||3.0)
  this.controls.update()
  this._programmaticCam=false
  if(this.renderer&&this.scene)this.renderer.render(this.scene,this.camera)
 }

 // While paused nothing else draws, so dragging redraws until the camera comes to rest.
 _settle(){
  if(this._settling)return
  this._settling=true
  let frames=40
  const step=()=>{
   if(this.disposed||!this.paused||!frames--){this._settling=false;return}
   this.controls.update()
   this.renderer.render(this.scene,this.camera)
   requestAnimationFrame(step)
  }
  requestAnimationFrame(step)
 }

 resetCamera(){
  this.setCameraPreset(this.defaultCam[0],this.defaultCam[1])
 }

 setPlayback(speed,paused){
  this.speed=speed; this.paused=!!paused
  if(this.paused){
   if(this.rafId){cancelAnimationFrame(this.rafId);this.rafId=0}
   this._loopStarted=false
  }else if(this.characterRoot&&!this._loopStarted){
   if(this.clock)this.clock.getDelta()
   this._startLoop()
  }
  if(this.phaseEl&&this.characterRoot&&this.paused)this.phaseEl.textContent='Paused'
 }

 _startLoop(){
  if(this.disposed||this._loopStarted||this.paused)return
  this._loopStarted=true
  const tick=()=>{
   if(this.disposed||!this.canvas.isConnected){this.dispose();return}
   if(this.paused){this.rafId=0;this._loopStarted=false;return}
   const dt=Math.min(0.05,this.clock.getDelta())
   if(this.characterRoot){
    this.cycleTime=(this.cycleTime+dt*this.speed)%this.cycleDuration
    this._updateFrame(this.cycleTime/this.cycleDuration)
   }
   if(this.controls)this.controls.update()
   if(this.renderer&&this.scene&&this.camera)this.renderer.render(this.scene,this.camera)
   this.rafId=requestAnimationFrame(tick)
  }
  this.rafId=requestAnimationFrame(tick)
 }

 _showError(msg){
  this._setLoader(false)
  if(this.phaseEl)this.phaseEl.textContent='Unavailable'
  if(!this.statusEl)return
  this.statusEl.hidden=false
  this.statusEl.innerHTML='<div class="asset-note"><span>'+escapeText(msg)+'</span><button type="button" class="soft-btn asset-retry-btn">Retry</button></div>'
  const btn=this.statusEl.querySelector('.asset-retry-btn')
  if(btn)btn.onclick=()=>{
   this.statusEl.hidden=true
   if(window.THREE){
    if(!this.renderer)this._initScene()
    this.loadAssets()
   }
  }
 }

 // Cached models outlive the stage. Dropping their uploads here stops each closed
 // guide's renderer and graphics memory from staying alive through them.
 _releaseSceneMemory(){
  if(!this.scene)return
  this.scene.traverse(o=>{
   if(o.geometry)o.geometry.dispose()
   if(o.skeleton)o.skeleton.dispose()
   const mats=Array.isArray(o.material)?o.material:(o.material?[o.material]:[])
   mats.forEach(m=>{
    Object.values(m).forEach(v=>{if(v&&v.isTexture)v.dispose()})
    m.dispose()
   })
  })
  this.scene.clear()
 }

 dispose(){
  this.disposed=true
  if(this.rafId)cancelAnimationFrame(this.rafId)
  if(this._resizeObserver){this._resizeObserver.disconnect();this._resizeObserver=null}
  window.removeEventListener('resize',this._onWinResize)
  if(this.machineMixer)this.machineMixer.stopAllAction()
  if(this.envRT){this.envRT.dispose();this.envRT=null}
  this.disposables.forEach(d=>{if(d&&typeof d.dispose==='function')try{d.dispose()}catch(e){}})
  this.disposables=[]
  if(this.controls)this.controls.dispose()
  this._releaseSceneMemory()
  this._disposeCharacter()
  if(this.renderer){
   this.renderer.dispose()
   this.renderer.forceContextLoss()
   this.renderer=null
  }
 }
}

/* What the 3D stage needs to play a move from the movement engine. */
function moveSpec(id,name){
 const m=makeMove(id)
 return {id,name,equipment:'',seconds:m.sec,phases:m.phases.map(p=>p[1]),primary:m.pri,secondary:m.secd,cam:m.cam,gear:{kind:'move'},steps:m.how,one:m.one}
}
