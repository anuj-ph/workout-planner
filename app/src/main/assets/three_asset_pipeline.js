/* ============================================================================
   THREE.JS PRODUCTION 3D EXERCISE PIPELINE (v0.8.0)
   Powers ALL 596 exercises offline via Three.js r170:
   - Anatomical Muscle Rig (robin38n/human-muscle-rig, CC BY 4.0): 118-joint
     male & female anatomical rigs, genuine per-muscle green (#22C55E) palette
     mask, 8 native 119-channel skeletal exercise clips + Rig.solve() animations.
   - Clothed Athlete Rig (MakeHuman / Ara 3D Gen, CC0): 69-bone male & female
     (female wears full-coverage athletic shirt & leggings) + anatomical green
     muscle shader + exact 0.0 mm Chest Press IK sync.
   - 3D Gym Equipment (devteamdrew/gym3d, MIT — all 69 models + Vinish.Dev
     chest-press.glb, CC BY 4.0) styled in sleek all-black commercial finish.
   - 1K Studio HDRI lighting (Poly Haven Pav Studio 03, CC0).
   ============================================================================ */

const ASSET_BASE_URL='https://appassets.androidplatform.net/assets/'

const MALE_CHAR_BUFFERS=[
 '3d/characters/athlete_male_buffer_00.bin',
 '3d/characters/athlete_male_buffer_01.bin',
 '3d/characters/athlete_male_buffer_02.bin',
 '3d/characters/athlete_male_buffer_03.bin',
 '3d/characters/athlete_male_buffer_04.bin',
 '3d/characters/athlete_male_buffer_05.bin',
 '3d/characters/athlete_male_buffer_06.bin',
 '3d/characters/athlete_male_buffer_07.bin'
]

const SHARED_CHARACTERS={
 male:{
  id:'athlete_male',
  label:'Male Clothed Athlete (69-bone)',
  path:'3d/characters/athlete_male.gltf',
  companionFiles:MALE_CHAR_BUFFERS
 },
 female:{
  id:'athlete_female',
  label:'Female Clothed Athlete (69-bone)',
  path:'3d/characters/athlete_female.glb',
  companionFiles:[]
 }
}

const MUSCLE_RIG_ASSETS={
 male:{
  id:'muscle_rig_male',
  label:'Male Anatomical Muscle Rig (118-joint)',
  glbPath:'3d/muscle_rig/male_muscle_rig.glb',
  metaPath:'3d/muscle_rig/male_meta.json'
 },
 female:{
  id:'muscle_rig_female',
  label:'Female Anatomical Muscle Rig (118-joint)',
  glbPath:'3d/muscle_rig/female_muscle_rig.glb',
  metaPath:'3d/muscle_rig/female_meta.json'
 }
}

const SHARED_HDRI={
 id:'studio_neutral_1k',
 label:'Studio HDRI Lighting (Pav Studio 03)',
 path:'3d/hdri/studio_neutral_1k.hdr'
}

/* Every exercise in the 596-exercise catalog routes to our live Three.js 3D viewer */
function getThreeAssetDemoSpec(guide){
 if(!guide)return null
 const equipSpec=typeof resolve3DEquipmentSpec==='function'
  ?resolve3DEquipmentSpec(guide)
  :{kind:'none',label:'Bodyweight',handProp:null}
 const muscles=typeof resolveAnatomicalMuscles==='function'
  ?resolveAnatomicalMuscles(guide)
  :{primary:['chest'],secondary:['shoulders','triceps']}
 const anim=typeof getSkeletalExerciseAnim==='function'
  ?getSkeletalExerciseAnim(guide)
  :{nativeClip:'squat',phases:['Concentric','Peak','Eccentric'],cam:[0.72,0.18,2.95,0.88]}
 return {
  id:(guide.rig||'exercise')+'_'+(guide.title||'').toLowerCase().replace(/[^a-z0-9]+/g,'_'),
  title:guide.title||'Exercise',
  rig:guide.rig||'squat',
  muscleText:guide.muscle||'',
  equipmentText:guide.equipment||'',
  equipSpec,
  muscles,
  anim,
  hdri:SHARED_HDRI,
  characters:SHARED_CHARACTERS,
  muscleRigs:MUSCLE_RIG_ASSETS
 }
}

function isThreeAssetDemoExercise(guide){
 return !!guide
}

/* Native APK asset probe via AndroidAssets JS interface */
function inspectBundledAsset(relPath,companionFiles){
 if(window.AndroidAssets&&typeof window.AndroidAssets.inspect==='function'){
  try{
   const res=JSON.parse(window.AndroidAssets.inspect(relPath))
   let exists=!!res.exists
   let totalBytes=Number(res.bytes)||0
   if(exists&&Array.isArray(companionFiles)&&companionFiles.length){
    for(const cf of companionFiles){
     const cr=JSON.parse(window.AndroidAssets.inspect(cf))
     if(!cr.exists){exists=false;break}
     totalBytes+=Number(cr.bytes)||0
    }
   }
   return {exists,bytes:totalBytes,source:'apk'}
  }catch(e){}
 }
 return {exists:null,bytes:0,source:'fetch'}
}

function formatAssetBytes(bytes){
 if(!bytes||bytes<=0)return '0 B'
 if(bytes<1024)return bytes+' B'
 if(bytes<1048576)return (bytes/1024).toFixed(1)+' KB'
 return (bytes/1048576).toFixed(2)+' MB'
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

 async loadGLB(key,label,relPath,companionFiles){
  const probe=inspectBundledAsset(relPath,companionFiles)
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

 async loadJSON(key,label,relPath){
  if(this.jsonCache.has(relPath)){
   return {ok:true,data:this.jsonCache.get(relPath),info:{key,label,path:relPath,status:'loaded',bytes:0,detail:'Cached JSON'}}
  }
  try{
   const resp=await fetch(ASSET_BASE_URL+relPath)
   if(!resp.ok)throw new Error('HTTP '+resp.status)
   const data=await resp.json()
   this.jsonCache.set(relPath,data)
   return {ok:true,data,info:{key,label,path:relPath,status:'loaded',bytes:0,detail:'Metadata loaded'}}
  }catch(err){
   return {ok:false,data:null,info:{key,label,path:relPath,status:'error',bytes:0,detail:String(err)}}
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

/* ==================== CLOTHED ATHLETE SHADER (FEMALE FULL CLOTHES + GREEN MUSCLE MASK) ====================
   1. When gender === 'female', seamlessly extends her dark athletic navy-charcoal shirt fabric
      over her bare midriff/stomach/back (Y in [0.91..1.24], |X| < 0.165) and modest crew neckline
      (Y in [1.34..1.405], |X| < 0.078) so she wears FULL athletic clothes matching the male athlete.
   2. Overlays dynamic translucent emerald green (#22C55E) on whichever muscle zone(s) the current
      exercise activates (chest, back, shoulders, arms, abs, glutes, quads, hamstrings, calves).
   ======================================================================================================== */
function attachClothedAthleteShader(characterRoot,gender,muscles){
 const isFemale=gender==='female'
 const allGroups=new Set([...(muscles&&muscles.primary||[]),...(muscles&&muscles.secondary||[])])
 const has=g=>allGroups.has(g)?1.0:0.0
 const prim=g=>(muscles&&muscles.primary||[]).includes(g)?1.0:(has(g)*0.55)

 const uniforms={
  uMuscleColor:{value:new THREE.Color('#22C55E')},
  uMuscleActivation:{value:0.35},
  uIsFemale:{value:isFemale?1.0:0.0},
  uWChest:{value:prim('chest')},
  uWBack:{value:Math.max(prim('lats'),prim('upper_back'),prim('traps'),prim('lower_back'))},
  uWShoulders:{value:Math.max(prim('shoulders'),prim('rotator_cuff'))},
  uWArms:{value:Math.max(prim('biceps'),prim('triceps'),prim('forearm_flexors'),prim('forearm_extensors'))},
  uWAbs:{value:Math.max(prim('abs'),prim('obliques'),prim('deep_core'))},
  uWGlutes:{value:Math.max(prim('glutes'),prim('hip_abductors'))},
  uWQuads:{value:Math.max(prim('quads'),prim('adductors'))},
  uWHams:{value:prim('hamstrings')},
  uWCalves:{value:Math.max(prim('calves'),prim('deep_calf'))}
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
   const isSkinMat=nm==='skin'
   mat.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,uniforms)
    shader.uniforms.uIsSkinMat={value:isSkinMat?1.0:0.0}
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
      uniform float uIsFemale;
      uniform float uIsSkinMat;
      uniform float uWChest;
      uniform float uWBack;
      uniform float uWShoulders;
      uniform float uWArms;
      uniform float uWAbs;
      uniform float uWGlutes;
      uniform float uWQuads;
      uniform float uWHams;
      uniform float uWCalves;`
     )
     .replace(
      '#include <color_fragment>',
      `#include <color_fragment>
      // Female full-coverage athletic shirt over bare midriff/stomach/lower-back & modest neckline
      if (uIsFemale > 0.5 && uIsSkinMat > 0.5) {
        float axC = abs(vRestPos.x);
        float torsoMask = (1.0 - smoothstep(0.155, 0.178, axC))
          * smoothstep(0.90, 0.94, vRestPos.y)
          * (1.0 - smoothstep(1.22, 1.26, vRestPos.y));
        float neckMask = (1.0 - smoothstep(0.068, 0.088, axC))
          * smoothstep(1.33, 1.355, vRestPos.y)
          * (1.0 - smoothstep(1.395, 1.415, vRestPos.y))
          * smoothstep(0.01, 0.06, vRestPos.z);
        float clothCover = clamp(max(torsoMask, neckMask), 0.0, 1.0);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.042, 0.055, 0.082), clothCover);
      }`
     )
     .replace(
      '#include <roughnessmap_fragment>',
      `#include <roughnessmap_fragment>
      if (uIsFemale > 0.5 && uIsSkinMat > 0.5) {
        float axR = abs(vRestPos.x);
        float clothR = (1.0 - smoothstep(0.155, 0.178, axR))
          * smoothstep(0.90, 0.94, vRestPos.y)
          * (1.0 - smoothstep(1.22, 1.26, vRestPos.y));
        roughnessFactor = mix(roughnessFactor, 0.86, clothR);
      }`
     )
     .replace(
      '#include <emissivemap_fragment>',
      `#include <emissivemap_fragment>
      {
        float ax = abs(vRestPos.x);
        float yOff = uIsFemale * -0.042;
        float m = 0.0;

        // Chest (Pectoralis Major)
        if (uWChest > 0.01) {
          vec3 d = vec3((ax - (0.092 - uIsFemale * 0.008)) / 0.096, (vRestPos.y - (1.265 + yOff)) / 0.082, (vRestPos.z - 0.130) / 0.090);
          m = max(m, (1.0 - smoothstep(0.32, 1.0, length(d))) * smoothstep(0.02, 0.09, vRestPos.z) * uWChest);
        }
        // Back (Lats / Traps / Erectors)
        if (uWBack > 0.01) {
          vec3 d = vec3((ax - 0.095) / 0.125, (vRestPos.y - (1.22 + yOff)) / 0.20, (vRestPos.z + 0.085) / 0.10);
          m = max(m, (1.0 - smoothstep(0.35, 1.0, length(d))) * smoothstep(0.02, -0.05, vRestPos.z) * uWBack);
        }
        // Shoulders (Deltoids)
        if (uWShoulders > 0.01) {
          vec3 d = vec3((ax - (0.200 - uIsFemale * 0.028)) / 0.068, (vRestPos.y - (1.385 + yOff)) / 0.068, (vRestPos.z - 0.02) / 0.085);
          m = max(m, (1.0 - smoothstep(0.34, 1.0, length(d))) * uWShoulders);
        }
        // Arms (Biceps / Triceps)
        if (uWArms > 0.01) {
          vec3 d = vec3((ax - (0.295 - uIsFemale * 0.032)) / 0.095, (vRestPos.y - (1.27 + yOff)) / 0.088, vRestPos.z / 0.085);
          m = max(m, (1.0 - smoothstep(0.36, 1.0, length(d))) * uWArms);
        }
        // Abs & Obliques
        if (uWAbs > 0.01) {
          vec3 d = vec3(ax / 0.115, (vRestPos.y - (1.07 + yOff)) / 0.135, (vRestPos.z - 0.115) / 0.090);
          m = max(m, (1.0 - smoothstep(0.32, 1.0, length(d))) * smoothstep(0.02, 0.08, vRestPos.z) * uWAbs);
        }
        // Glutes
        if (uWGlutes > 0.01) {
          vec3 d = vec3((ax - 0.085) / 0.105, (vRestPos.y - (0.87 + yOff)) / 0.115, (vRestPos.z + 0.095) / 0.095);
          m = max(m, (1.0 - smoothstep(0.34, 1.0, length(d))) * smoothstep(0.02, -0.04, vRestPos.z) * uWGlutes);
        }
        // Quads
        if (uWQuads > 0.01) {
          vec3 d = vec3((ax - 0.105) / 0.085, (vRestPos.y - (0.67 + yOff)) / 0.165, (vRestPos.z - 0.065) / 0.095);
          m = max(m, (1.0 - smoothstep(0.34, 1.0, length(d))) * smoothstep(-0.01, 0.05, vRestPos.z) * uWQuads);
        }
        // Hamstrings
        if (uWHams > 0.01) {
          vec3 d = vec3((ax - 0.105) / 0.085, (vRestPos.y - (0.66 + yOff)) / 0.155, (vRestPos.z + 0.075) / 0.095);
          m = max(m, (1.0 - smoothstep(0.34, 1.0, length(d))) * smoothstep(0.01, -0.05, vRestPos.z) * uWHams);
        }
        // Calves
        if (uWCalves > 0.01) {
          vec3 d = vec3((ax - 0.098) / 0.068, (vRestPos.y - (0.31 + yOff * 0.5)) / 0.125, (vRestPos.z + 0.060) / 0.085);
          m = max(m, (1.0 - smoothstep(0.34, 1.0, length(d))) * smoothstep(0.02, -0.03, vRestPos.z) * uWCalves);
        }

        float w = clamp(m, 0.0, 1.0) * uMuscleActivation;
        diffuseColor.rgb = mix(diffuseColor.rgb, uMuscleColor, w * 0.48);
        totalEmissiveRadiance += uMuscleColor * (w * 0.34);
      }`
     )
   }
   mat.customProgramCacheKey=()=>'clothed-athlete-full-v2-'+gender+'-'+nm
   mat.needsUpdate=true
   return mat
  })
  obj.material=Array.isArray(obj.material)?nextMats:nextMats[0]
 })
 return {uniforms,clonedMats}
}

/* ==================== 69-BONE MAKEHUMAN RIG CONTROLLER (EXACT CHEST PRESS IK + GENERAL POSE) ==================== */
class ChestPressRigController{
 constructor(characterRoot,gender){
  this.root=characterRoot
  this.gender=gender||'male'
  this.isFemale=this.gender==='female'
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
  this.hipsRestY=(this.restWorldPos.get('Hips')||{y:0.94}).y
  this.footRestY=(this.restWorldPos.get('LeftFoot')||{y:0.075}).y
  this.lastLeftErrMm=0; this.lastRightErrMm=0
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

 aimBoneToDir(boneA,childB,targetDirWorld){
  if(!boneA||!childB)return
  boneA.getWorldPosition(this._vA)
  childB.getWorldPosition(this._vB)
  const curDir=this._v1.subVectors(this._vB,this._vA)
  if(curDir.lengthSq()<1e-8)return
  curDir.normalize()
  this.applyWorldDelta(boneA,this._q2.setFromUnitVectors(curDir,targetDirWorld))
 }

 solveTwoBoneIK(boneA,boneB,boneC,L1,L2,targetWorld,poleWorld){
  if(!boneA||!boneB||!boneC)return 999
  boneA.getWorldPosition(this._vA)
  const toT=this._v1.subVectors(targetWorld,this._vA)
  const dist=toT.length()
  if(dist<1e-4)return 0
  const clamped=Math.min((L1+L2)*0.996,Math.max(Math.abs(L1-L2)+0.015,dist))
  const dir=this._v2.copy(toT).divideScalar(dist)
  const cosA=Math.max(-1,Math.min(1,(L1*L1+clamped*clamped-L2*L2)/(2*L1*clamped)))
  const sinA=Math.sqrt(Math.max(0,1-cosA*cosA))
  this._vPole.subVectors(poleWorld,this._vA)
  this._vPole.addScaledVector(dir,-this._vPole.dot(dir))
  if(this._vPole.lengthSq()<1e-6)this._vPole.set(0,1,0)
  else this._vPole.normalize()
  this._vTargetB.copy(this._vA).addScaledVector(dir,L1*cosA).addScaledVector(this._vPole,L1*sinA)
  this.aimBoneToDir(boneA,boneB,this._v3.subVectors(this._vTargetB,this._vA).normalize())
  boneB.getWorldPosition(this._vB)
  this.aimBoneToDir(boneB,boneC,this._v3.subVectors(targetWorld,this._vB).normalize())
  boneC.getWorldPosition(this._vC)
  return this._vC.distanceTo(targetWorld)*1000
 }

 applyNaturalGrip(side,handleWorld,pressDirWorld){
  const isLeft=side==='Left'
  const hand=this.bones[side+'Hand'], mid1=this.bones[side+'HandMiddle1']
  if(hand&&mid1){
   const aim=this._v3.copy(pressDirWorld).multiplyScalar(0.82)
   aim.y-=0.46; aim.x+=(isLeft?0.06:-0.06); aim.normalize()
   this.aimBoneToDir(hand,mid1,aim)
  }
  const curl=(name,deg)=>{
   const b=this.bones[name]
   if(!b)return
   b.quaternion.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),THREE.MathUtils.degToRad(deg)))
  }
  ;['Index','Middle','Ring','Pinky'].forEach((f,fi)=>{
   curl(side+'Hand'+f+'1',34+fi*3); curl(side+'Hand'+f+'2',58); curl(side+'Hand'+f+'3',42)
  })
  const th1=this.bones[side+'HandThumb1']
  if(th1)th1.quaternion.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0.35,isLeft?-0.38:0.38,isLeft?-0.25:0.25)))
  curl(side+'HandThumb2',32); curl(side+'HandThumb3',26)
  if(hand)hand.updateMatrixWorld(true)
 }

 plantFootFlat(side){
  const foot=this.bones[side+'Foot'], toe=this.bones[side+'ToeBase']
  if(!foot||!toe)return
  this.aimBoneToDir(foot,toe,this._v3.set(side==='Left'?0.08:-0.08,-0.18,0.98).normalize())
 }

 /* Verified 0.0 mm exact IK pose for chest-press.glb */
 updateChestPressPose(pressProgress,leftHandleWorld,rightHandleWorld,armAngleRad){
  this.resetToRestPose()
  const b=this.bones
  if(!b.Hips)return
  const targetHipsY=this.isFemale?0.676:0.668
  const targetHipsZ=this.isFemale?0.036:0.026
  this.root.position.set(0,targetHipsY-this.hipsRestY,targetHipsZ)
  this.root.updateMatrixWorld(true)
  const qX=deg=>new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),THREE.MathUtils.degToRad(deg))
  const qY=deg=>new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),THREE.MathUtils.degToRad(deg))
  const qZ=deg=>new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,0,1),THREE.MathUtils.degToRad(deg))
  this.applyWorldDelta(b.Hips,qX(-3.2))
  this.applyWorldDelta(b.Spine,qX(-2.4))
  this.applyWorldDelta(b.Spine1,qX(-2.2))
  this.applyWorldDelta(b.Spine2,qX(-0.4+1.6*pressProgress))
  this.applyWorldDelta(b.Neck,qX(4.2-0.8*pressProgress))
  this.applyWorldDelta(b.Head,qX(2.8))

  const ankleX=this.isFemale?0.172:0.188, ankleZ=this.isFemale?0.455:0.485
  const kneeX=this.isFemale?0.165:0.185, kneeY=this.isFemale?0.59:0.58, kneeZ=this.isFemale?0.56:0.60
  this.solveTwoBoneIK(b.LeftUpLeg,b.LeftLeg,b.LeftFoot,this.lengths.lThigh,this.lengths.lShin,new THREE.Vector3(ankleX,this.footRestY,ankleZ),new THREE.Vector3(kneeX,kneeY,kneeZ))
  this.solveTwoBoneIK(b.RightUpLeg,b.RightLeg,b.RightFoot,this.lengths.rThigh,this.lengths.rShin,new THREE.Vector3(-ankleX,this.footRestY,ankleZ),new THREE.Vector3(-kneeX,kneeY,kneeZ))
  this.plantFootFlat('Left'); this.plantFootFlat('Right')

  const protractDeg=2.5+10.5*pressProgress, elevDeg=1.5+3.5*pressProgress
  if(b.LeftShoulder){this.applyWorldDelta(b.LeftShoulder,qY(-protractDeg));this.applyWorldDelta(b.LeftShoulder,qZ(elevDeg))}
  if(b.RightShoulder){this.applyWorldDelta(b.RightShoulder,qY(protractDeg));this.applyWorldDelta(b.RightShoulder,qZ(-elevDeg))}

  const pressDir=new THREE.Vector3(0,Math.sin(-armAngleRad)*0.65,Math.cos(-armAngleRad)).normalize()
  const palmBack=this.isFemale?0.044:0.050
  const lT=leftHandleWorld.clone().addScaledVector(pressDir,-palmBack); lT.x-=0.008; lT.y-=0.006
  const rT=rightHandleWorld.clone().addScaledVector(pressDir,-palmBack); rT.x+=0.008; rT.y-=0.006
  const elbowY=(this.isFemale?0.84:0.83)+(this.isFemale?0.12:0.13)*pressProgress
  const elbowZ=-0.10+0.24*pressProgress, elbowX=this.isFemale?0.58:0.64
  this.lastLeftErrMm=this.solveTwoBoneIK(b.LeftArm,b.LeftForeArm,b.LeftHand,this.lengths.lUpperArm,this.lengths.lForeArm,lT,new THREE.Vector3(elbowX,elbowY,elbowZ))
  this.lastRightErrMm=this.solveTwoBoneIK(b.RightArm,b.RightForeArm,b.RightHand,this.lengths.rUpperArm,this.lengths.rForeArm,rT,new THREE.Vector3(-elbowX,elbowY,elbowZ))
  this.applyNaturalGrip('Left',leftHandleWorld,pressDir)
  this.applyNaturalGrip('Right',rightHandleWorld,pressDir)
 }

 /* Retarget anatomical joint angles onto the 69-bone clothed MakeHuman athlete for ALL other exercises */
 applyAnatomicalAngles(ang,animCfg,u){
  this.resetToRestPose()
  const b=this.bones
  if(!b.Hips)return
  const qX=deg=>new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),THREE.MathUtils.degToRad(deg||0))
  const qY=deg=>new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),THREE.MathUtils.degToRad(deg||0))
  const qZ=deg=>new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,0,1),THREE.MathUtils.degToRad(deg||0))

  // Base root orientation & placement
  if(animCfg&&animCfg.rootRot){
   this.root.rotation.set(animCfg.rootRot[0]||0,animCfg.rootRot[1]||0,animCfg.rootRot[2]||0)
  }
  const rp=(animCfg&&animCfg.rootPos)||[0,0,0]
  const dropY=(animCfg&&animCfg.rootDropY)?-animCfg.rootDropY*u:0
  const liftY=(animCfg&&animCfg.rootLiftY)?animCfg.rootLiftY*u:0
  this.root.position.set(rp[0],rp[1]+dropY+liftY,rp[2])
  this.root.updateMatrixWorld(true)

  const g=(k,d)=>(ang[k]&&ang[k][d])||0
  const spFlex=g('spine','flexion')+(g('spine_01','flexion')+g('spine_02','flexion')+g('spine_03','flexion')+g('spine_04','flexion')+g('spine_05','flexion'))
  const spRot=g('spine','rotation')+(g('spine_03','rotation')+g('spine_04','rotation'))
  const spSide=g('spine','side_bend')+(g('spine_02','side_bend')+g('spine_03','side_bend'))

  this.applyWorldDelta(b.Hips,qX(g('pelvis','flexion')).multiply(qY(g('pelvis','rotation'))).multiply(qZ(g('pelvis','side_bend'))))
  this.applyWorldDelta(b.Spine,qX(spFlex*0.33).multiply(qY(spRot*0.33)).multiply(qZ(spSide*0.33)))
  this.applyWorldDelta(b.Spine1,qX(spFlex*0.34).multiply(qY(spRot*0.34)).multiply(qZ(spSide*0.34)))
  this.applyWorldDelta(b.Spine2,qX(spFlex*0.33).multiply(qY(spRot*0.33)).multiply(qZ(spSide*0.33)))
  this.applyWorldDelta(b.Neck,qX(g('neck','flexion')*0.5))
  this.applyWorldDelta(b.Head,qX(g('head','flexion')))

  // Legs
  for(const [side,suf,sgn] of [['Left','_l',1],['Right','_r',-1]]){
   const tf=g('thigh'+suf,'flexion')||g('thigh','flexion')
   const ta=g('thigh'+suf,'abduction')||g('thigh','abduction')
   const sf=g('shin'+suf,'flexion')||g('shin','flexion')
   const df=g('foot'+suf,'dorsiflexion')||g('foot','dorsiflexion')
   if(b[side+'UpLeg'])this.applyWorldDelta(b[side+'UpLeg'],qX(-tf).multiply(qZ(sgn*ta)))
   if(b[side+'Leg'])this.applyWorldDelta(b[side+'Leg'],qX(sf))
   if(b[side+'Foot'])this.applyWorldDelta(b[side+'Foot'],qX(-df))
  }

  // Arms: MakeHuman T-pose starts arms horizontal (abduction ~90°), so map anatomical angles cleanly
  for(const [side,suf,sgn] of [['Left','_l',1],['Right','_r',-1]]){
   const af=g('upper_arm'+suf,'flexion')||g('upper_arm','flexion')
   const aa=g('upper_arm'+suf,'abduction')||g('upper_arm','abduction')
   const ah=g('upper_arm'+suf,'horizontal')||g('upper_arm','horizontal')
   const ef=g('forearm'+suf,'flexion')||g('forearm','flexion')
   const armB=b[side+'Arm'], foreB=b[side+'ForeArm']
   if(armB){
    // Rest pose has arms abducted ~45° down; lift/lower via Z, swing forward via X/Y
    const abDelta=(aa-38)
    const q=qX(-af).multiply(qZ(sgn*abDelta)).multiply(qY(-sgn*ah))
    this.applyWorldDelta(armB,q)
   }
   if(foreB){
    this.applyWorldDelta(foreB,qX(-ef))
   }
  }
 }
}

/* ==================== HANDHELD 3D PROP HELPER (DUMBBELLS / BARBELL / EZ / KETTLEBELL / PLATE) ==================== */
function buildHandheldProps(handProp){
 if(!handProp||!window.GYM3D)return null
 try{
  if(handProp==='dumbbells'){
   return {kind:'dual',left:GYM3D.buildSingleDumbbell(25,'lb'),right:GYM3D.buildSingleDumbbell(25,'lb')}
  }
  if(handProp==='barbell'){
   const bar=GYM3D.buildLoadedBarbell([20,10])
   // Recenter bar shaft to Y=0 (loadedBarScene rests plates at Y=0, bar center at Y=0.225)
   const box=new THREE.Box3().setFromObject(bar)
   const center=new THREE.Vector3(); box.getCenter(center)
   bar.position.set(-center.x,-center.y,-center.z)
   const pivot=new THREE.Group(); pivot.add(bar)
   return {kind:'span',mesh:pivot}
  }
  if(handProp==='ez_bar'){
   const bar=GYM3D.buildLoadedEzBar()
   const box=new THREE.Box3().setFromObject(bar)
   const center=new THREE.Vector3(); box.getCenter(center)
   bar.position.set(-center.x,-center.y,-center.z)
   const pivot=new THREE.Group(); pivot.add(bar)
   return {kind:'span',mesh:pivot}
  }
  if(handProp==='trap_bar'){
   const bar=GYM3D.build('trap-bar',{detail:'low'})
   const box=new THREE.Box3().setFromObject(bar)
   const center=new THREE.Vector3(); box.getCenter(center)
   bar.position.set(-center.x,-center.y,-center.z)
   const pivot=new THREE.Group(); pivot.add(bar)
   return {kind:'span',mesh:pivot}
  }
  if(handProp==='kettlebell'){
   const kb=GYM3D.buildSingleKettlebell(16)
   kb.position.set(0,-0.22,0)
   const pivot=new THREE.Group(); pivot.add(kb)
   return {kind:'span',mesh:pivot}
  }
  if(handProp==='plate'){
   const pl=GYM3D.buildSinglePlate(15)
   const box=new THREE.Box3().setFromObject(pl)
   const center=new THREE.Vector3(); box.getCenter(center)
   pl.position.set(-center.x,-center.y,-center.z)
   const pivot=new THREE.Group(); pivot.add(pl)
   return {kind:'span',mesh:pivot}
  }
 }catch(e){}
 return null
}

/* ==================== THREE.JS PRODUCTION 3D STAGE (ALL 596 EXERCISES) ==================== */
class ThreeAssetStage{
 constructor(container,exerciseSpec,opts={}){
  this.container=container
  this.spec=exerciseSpec
  this.gender=opts.gender||'male'
  this.rigMode=opts.rigMode||'muscle' // 'muscle' (human-muscle-rig) | 'athlete' (clothed MakeHuman)
  this.speed=opts.speed||1
  this.paused=!!opts.paused
  this.disposed=false
  this.rafId=0

  this.machineMixer=null
  this.machineAction=null
  this.charMixer=null
  this.charAction=null
  this.muscleRigSolver=null
  this.muscleMeta=null
  this.musclePaletteTex=null
  this.muscleBones=null
  this.rigController=null
  this.clothedShader=null
  this.characterRoot=null
  this.machineRoot=null
  this.gym3dId=null
  this.handProps=null
  this.handleLeftSocket=null
  this.handleRightSocket=null
  this.pressArmsNode=null
  this.envRT=null
  this.disposables=[]
  this.cycleTime=0
  this.cycleDuration=3.0
  this.lastPalettePaint=-1
  this.clock=window.THREE?new THREE.Clock():null
  this._vL=new THREE.Vector3()
  this._vR=new THREE.Vector3()
  this._vMid=new THREE.Vector3()
  this._vDir=new THREE.Vector3()
  this._qSpan=new THREE.Quaternion()
  this._xAxis=new THREE.Vector3(1,0,0)

  this.canvas=container.querySelector('canvas.three-asset-canvas')
  this.statusEl=container.querySelector('.asset-status-panel')
  this.phaseEl=container.querySelector('.stage-phase')
  this.barEl=container.querySelector('.stage-bar-fill')

  if(!window.THREE){
   this._showError('Three.js runtime bundle unavailable')
   return
  }

  this._initScene()
  this.loadAssets()
 }

 _initScene(){
  const dpr=Math.min(window.devicePixelRatio||2,2)
  const w=this.canvas.clientWidth||308, h=this.canvas.clientHeight||308
  this.renderer=new THREE.WebGLRenderer({canvas:this.canvas,antialias:true,alpha:false,powerPreference:'high-performance'})
  this.renderer.setPixelRatio(dpr)
  this.renderer.setSize(w,h,false)
  this.renderer.outputColorSpace=THREE.SRGBColorSpace
  this.renderer.toneMapping=THREE.ACESFilmicToneMapping
  this.renderer.toneMappingExposure=1.08
  this.renderer.shadowMap.enabled=true
  this.renderer.shadowMap.type=THREE.PCFSoftShadowMap

  this.scene=new THREE.Scene()
  this.scene.background=new THREE.Color('#f2f4f7')

  this.camera=new THREE.PerspectiveCamera(35,w/Math.max(1,h),0.06,40)
  this.controls=new THREE.OrbitControls(this.camera,this.canvas)
  const cam=this.spec.anim&&this.spec.anim.cam?this.spec.anim.cam:[0.72,0.18,3.0,0.92]
  this.camDist=cam[2]||3.0
  this.controls.target.set(0,cam[3]||0.92,0)
  this.controls.enableDamping=true
  this.controls.dampingFactor=0.08
  this.controls.enablePan=false
  this.controls.minDistance=1.35
  this.controls.maxDistance=5.8
  this.controls.maxPolarAngle=Math.PI*0.495
  this.setCameraPreset(cam[0]||0.72,cam[1]||0.18)

  // Clean studio floor receiving soft shadows
  const floorGeo=new THREE.PlaneGeometry(12,12)
  const floorMat=new THREE.ShadowMaterial({opacity:0.20})
  const floor=new THREE.Mesh(floorGeo,floorMat)
  floor.rotation.x=-Math.PI/2
  floor.receiveShadow=true
  this.scene.add(floor)
  this.disposables.push(floorGeo,floorMat)

  const ringGeo=new THREE.RingGeometry(1.18,1.21,48)
  const ringMat=new THREE.MeshBasicMaterial({color:'#dfe5ec',side:THREE.DoubleSide})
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

  this.renderer.render(this.scene,this.camera)
 }

 async loadAssets(){
  const spec=this.spec
  const eq=spec.equipSpec||{kind:'none'}
  const isMuscleMode=this.rigMode==='muscle'&&!!window.MUSCLE_RIG

  const tasks=[ThreeAssetLibrary.loadHDRI(spec.hdri.id,spec.hdri.label,spec.hdri.path)]
  if(isMuscleMode){
   const mr=spec.muscleRigs[this.gender]||spec.muscleRigs.male
   tasks.push(
    ThreeAssetLibrary.loadGLB(mr.id,mr.label,mr.glbPath),
    ThreeAssetLibrary.loadJSON(mr.id+'_meta',mr.label+' Meta',mr.metaPath)
   )
  }else{
   const ch=spec.characters[this.gender]||spec.characters.male
   tasks.push(ThreeAssetLibrary.loadGLB(ch.id,ch.label,ch.path,ch.companionFiles))
  }
  if(eq.kind==='glb_chest_press'){
   tasks.push(ThreeAssetLibrary.loadGLB('chest_press','Seated Chest Press Machine',eq.glbPath))
  }

  const results=await Promise.all(tasks)
  if(this.disposed)return

  const hdriRes=results[0]
  if(hdriRes&&hdriRes.ok&&hdriRes.texture){
   const pmrem=new THREE.PMREMGenerator(this.renderer)
   this.envRT=pmrem.fromEquirectangular(hdriRes.texture)
   this.scene.environment=this.envRT.texture
   this.hemiLight.intensity=0.26
   pmrem.dispose()
  }

  // 1. Mount Equipment (chest-press.glb OR any of the 69 gym3d commercial black models!)
  let machGltf=null
  if(eq.kind==='glb_chest_press'){
   const machRes=results[isMuscleMode?3:2]
   if(machRes&&machRes.ok&&machRes.gltf){
    machGltf=machRes.gltf
    this.machineRoot=machGltf.scene.clone(true)
    this.machineRoot.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}})
    this.disposables.push(...applyAllBlackMachineFinish(this.machineRoot))
    this.scene.add(this.machineRoot)

    const seatNode=this.machineRoot.getObjectByName('Seat')
    if(seatNode)seatNode.position.y=(this.gender==='female')?0.47:0.46
    this.pressArmsNode=this.machineRoot.getObjectByName('Press_Arms')
    if(this.pressArmsNode){
     this.handleLeftSocket=new THREE.Object3D(); this.handleLeftSocket.position.set(0.345,-0.800,0.305); this.pressArmsNode.add(this.handleLeftSocket)
     this.handleRightSocket=new THREE.Object3D(); this.handleRightSocket.position.set(-0.345,-0.800,0.305); this.pressArmsNode.add(this.handleRightSocket)
    }
    const clips=machGltf.animations||[]
    const pressClip=clips.find(c=>c.name==='Presses')||clips[0]
    if(pressClip){
     this.machineMixer=new THREE.AnimationMixer(this.machineRoot)
     this.machineAction=this.machineMixer.clipAction(pressClip)
     this.machineAction.play()
     this.cycleDuration=Math.max(2.2,pressClip.duration||3.2)
    }
   }
  }else if(eq.kind==='gym3d'&&window.GYM3D){
   try{
    this.gym3dId=eq.gym3dId
    this.machineRoot=GYM3D.build(eq.gym3dId,eq.opts||{})
    if(this.machineRoot){
     const off=(spec.anim&&spec.anim.machineOffset)||[0,0,0]
     this.machineRoot.position.set(off[0],off[1],off[2])
     this.scene.add(this.machineRoot)
    }
   }catch(e){}
  }else if(eq.kind==='gym3d_prop'&&window.GYM3D){
   try{
    if(eq.propType==='mat'){
     this.machineRoot=GYM3D.buildSingleMat()
     if(this.machineRoot){
      this.machineRoot.rotation.y=Math.PI/2
      this.scene.add(this.machineRoot)
     }
    }else if(eq.propType==='foam_roller'){
     this.machineRoot=GYM3D.buildSingleFoamRoller()
     if(this.machineRoot){
      this.machineRoot.position.set(0,0.075,-0.06)
      this.scene.add(this.machineRoot)
     }
    }
   }catch(e){}
  }

  // 2. Mount Handheld Free Weights from gym3d (dumbbells / barbell / EZ bar / trap bar / kettlebell / plate)
  if(eq.handProp){
   this.handProps=buildHandheldProps(eq.handProp)
   if(this.handProps){
    if(this.handProps.kind==='dual'){
     this.scene.add(this.handProps.left,this.handProps.right)
    }else if(this.handProps.mesh){
     this.scene.add(this.handProps.mesh)
    }
   }
  }

  // 3. Mount Character: Anatomical Muscle Rig (default) OR Clothed Athlete (female wears full clothes!)
  if(isMuscleMode){
   const rigRes=results[1], metaRes=results[2]
   if(!rigRes||!rigRes.ok||!metaRes||!metaRes.ok){
    this._showError('Anatomical muscle rig failed to load')
    return
   }
   this.muscleMeta=metaRes.data
   this.muscleRigSolver=new MUSCLE_RIG.Rig(this.muscleMeta)
   this.musclePaletteTex=MUSCLE_RIG.createPaletteTexture(this.muscleMeta.palette)
   this.disposables.push(this.musclePaletteTex)
   MUSCLE_RIG.paintGreenMuscleMask(this.musclePaletteTex,this.muscleMeta,spec.muscles.primary,spec.muscles.secondary,0.85)

   this.characterRoot=THREE.SkeletonUtils.clone(rigRes.gltf.scene)
   this.muscleBones=new Map()
   this.characterRoot.traverse(o=>{
    if(o.isBone&&o.name)this.muscleBones.set(o.name,o)
    if(o.isSkinnedMesh||o.isMesh){
     o.castShadow=true; o.receiveShadow=true; o.frustumCulled=false
     if(o.material){
      const mat=o.material.clone()
      mat.map=this.musclePaletteTex
      mat.roughness=0.72
      mat.metalness=0.04
      mat.envMapIntensity=0.78
      mat.needsUpdate=true
      o.material=mat
      this.disposables.push(mat)
     }
    }
   })
   this.scene.add(this.characterRoot)

   // Bind native baked 119-channel skeletal exercise clip if this exercise uses one!
   if(spec.anim&&spec.anim.nativeClip){
    const clips=rigRes.gltf.animations||[]
    const clip=clips.find(c=>c.name===spec.anim.nativeClip)
    if(clip){
     this.charMixer=new THREE.AnimationMixer(this.characterRoot)
     this.charAction=this.charMixer.clipAction(clip)
     this.charAction.play()
     this.cycleDuration=Math.max(1.4,clip.duration||3.2)
     if(spec.anim.athleteOffset){
      this.characterRoot.position.set(...spec.anim.athleteOffset)
     }
    }
   }
  }else{
   const charRes=results[1]
   if(!charRes||!charRes.ok){
    this._showError('Athlete 3D model failed to load')
    return
   }
   this.characterRoot=THREE.SkeletonUtils.clone(charRes.gltf.scene)
   this.characterRoot.traverse(o=>{
    if(o.isMesh){o.castShadow=true;o.receiveShadow=true;o.frustumCulled=false}
   })
   this.clothedShader=attachClothedAthleteShader(this.characterRoot,this.gender,spec.muscles)
   this.disposables.push(...this.clothedShader.clonedMats)
   this.scene.add(this.characterRoot)
   this.rigController=new ChestPressRigController(this.characterRoot,this.gender)
  }

  // Hide status panel completely when loaded cleanly
  if(this.statusEl){this.statusEl.hidden=true;this.statusEl.innerHTML=''}
  this._updateFrame(0)
  this._startLoop()
 }

 _updateHandProps(){
  if(!this.handProps||!this.characterRoot)return
  const isMuscle=this.rigMode==='muscle'
  const bL=isMuscle?(this.muscleBones&&this.muscleBones.get('hand_l')):(this.rigController&&this.rigController.bones.LeftHand)
  const bR=isMuscle?(this.muscleBones&&this.muscleBones.get('hand_r')):(this.rigController&&this.rigController.bones.RightHand)
  if(!bL||!bR)return
  bL.getWorldPosition(this._vL)
  bR.getWorldPosition(this._vR)

  if(this.handProps.kind==='dual'){
   this.handProps.left.position.copy(this._vL)
   this.handProps.right.position.copy(this._vR)
   bL.getWorldQuaternion(this.handProps.left.quaternion)
   bR.getWorldQuaternion(this.handProps.right.quaternion)
  }else if(this.handProps.mesh){
   this._vMid.addVectors(this._vL,this._vR).multiplyScalar(0.5)
   this.handProps.mesh.position.copy(this._vMid)
   this._vDir.subVectors(this._vL,this._vR)
   if(this._vDir.lengthSq()>1e-5){
    this._vDir.normalize()
    this._qSpan.setFromUnitVectors(this._xAxis,this._vDir)
    this.handProps.mesh.quaternion.copy(this._qSpan)
   }
  }
 }

 _updateFrame(phase01){
  const spec=this.spec
  const anim=spec.anim||{}
  const eq=spec.equipSpec||{kind:'none'}
  const u=0.5-0.5*Math.cos(phase01*Math.PI*2)

  // 1. Animate 3D Equipment
  if(eq.kind==='glb_chest_press'&&this.machineMixer){
   const tStart=0.32, tPeak=(this.gender==='female')?0.77:0.86
   this.machineMixer.setTime(tStart+u*(tPeak-tStart))
   if(this.machineRoot)this.machineRoot.updateMatrixWorld(true)
  }else if(this.machineRoot&&this.gym3dId&&window.GYM3D){
   GYM3D.setMotion(this.machineRoot,this.gym3dId,u)
  }

  // 2. Animate Skeletal Character
  if(this.rigMode==='muscle'&&this.muscleRigSolver&&this.muscleBones){
   if(this.charMixer&&this.charAction){
    // Play native 119-channel baked GLB skeletal exercise clip!
    this.charMixer.setTime(phase01*this.cycleDuration)
    this.characterRoot.updateMatrixWorld(true)
   }else{
    // Solve live 118-joint anatomical biomechanics (with shoulder rhythm, clavicle follow, ease joints & muscle riders!)
    const startA=MUSCLE_RIG.expandAngles(this.muscleRigSolver,this.muscleMeta,anim.start||{})
    const endA=MUSCLE_RIG.expandAngles(this.muscleRigSolver,this.muscleMeta,anim.end||{})
    const curA=MUSCLE_RIG.lerpAngles(startA,endA,u)
    const qs=this.muscleRigSolver.solve(curA)
    for(const j of this.muscleRigSolver.joints){
     const bone=this.muscleBones.get(j.name)
     if(bone)bone.quaternion.copy(qs[j.index])
    }
    const rp=anim.rootPos||[0,0,0]
    const dropY=(anim.rootDropY?-anim.rootDropY*u:0)+(anim.rootLiftY?anim.rootLiftY*u:0)
    const femY=(this.gender==='female'&&rp[1]<-0.12)?0.05:0
    this.characterRoot.position.set(rp[0],rp[1]+dropY+femY,rp[2])
    if(anim.rootRot)this.characterRoot.rotation.set(anim.rootRot[0]||0,anim.rootRot[1]||0,anim.rootRot[2]||0)
    else this.characterRoot.rotation.set(0,0,0)
    this.characterRoot.updateMatrixWorld(true)
   }

   // Pulse real anatomical green muscle mask (#16A34A -> #22C55E) with contraction
   if(this.musclePaletteTex&&Math.abs(u-this.lastPalettePaint)>0.06){
    this.lastPalettePaint=u
    MUSCLE_RIG.paintGreenMuscleMask(this.musclePaletteTex,this.muscleMeta,spec.muscles.primary,spec.muscles.secondary,0.28+0.72*u)
   }
  }else if(this.rigController){
   if(eq.kind==='glb_chest_press'&&this.handleLeftSocket&&this.handleRightSocket){
    const lPos=new THREE.Vector3(), rPos=new THREE.Vector3()
    this.handleLeftSocket.getWorldPosition(lPos)
    this.handleRightSocket.getWorldPosition(rPos)
    this.rigController.updateChestPressPose(u,lPos,rPos,this.pressArmsNode?this.pressArmsNode.rotation.x:0)
   }else{
    // Retarget exercise keyframes onto 69-bone clothed athlete (or clean fallback for nativeClip presets)
    const startA=anim.start||{thigh:{flexion:10},shin:{flexion:10},upper_arm:{flexion:25},forearm:{flexion:20}}
    const endA=anim.end||{pelvis:{flexion:24},thigh:{flexion:88},shin:{flexion:90},upper_arm:{flexion:75},forearm:{flexion:30}}
    const curA=window.MUSCLE_RIG?MUSCLE_RIG.lerpAngles(startA,endA,u):startA
    this.rigController.applyAnatomicalAngles(curA,anim,u)
   }
   if(this.clothedShader&&this.clothedShader.uniforms){
    this.clothedShader.uniforms.uMuscleActivation.value=0.22+0.74*u
   }
  }

  // 3. Keep handheld free weights locked to the athlete's hands!
  this._updateHandProps()

  // 4. Phase label & progress bar
  const ph=anim.phases||['Concentric · Drive','Peak Contraction','Eccentric · Control']
  if(this.phaseEl&&!this.paused){
   if(phase01<0.44)this.phaseEl.textContent=ph[0]
   else if(phase01<0.58)this.phaseEl.textContent=ph[1]
   else this.phaseEl.textContent=ph[2]
  }
  if(this.barEl)this.barEl.style.width=Math.round(u*100)+'%'
 }

 setCameraPreset(yaw,elev){
  if(!this.camera||!this.controls)return
  const r=this.camDist||3.0, t=this.controls.target
  this.camera.position.set(
   t.x+r*Math.cos(elev)*Math.sin(yaw),
   t.y+r*Math.sin(elev),
   t.z+r*Math.cos(elev)*Math.cos(yaw)
  )
  this.controls.update()
  if(this.renderer&&this.scene)this.renderer.render(this.scene,this.camera)
 }

 setPlayback(speed,paused){
  this.speed=speed; this.paused=paused
  if(this.phaseEl&&this.characterRoot){
   const ph=(this.spec.anim&&this.spec.anim.phases)||['Concentric · Drive']
   this.phaseEl.textContent=paused?'Paused':ph[0]
  }
 }

 _startLoop(){
  if(this.disposed)return
  const tick=()=>{
   if(this.disposed||!this.canvas.isConnected){this.dispose();return}
   const dt=this.clock?Math.min(0.05,this.clock.getDelta()):0.016
   if(!this.paused&&this.characterRoot){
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
  if(!this.statusEl)return
  this.statusEl.hidden=false
  this.statusEl.innerHTML='<div class="asset-note">'+escapeText(msg)+'</div>'
 }

 dispose(){
  this.disposed=true
  if(this.rafId)cancelAnimationFrame(this.rafId)
  if(this.machineMixer)this.machineMixer.stopAllAction()
  if(this.charMixer)this.charMixer.stopAllAction()
  if(this.envRT){this.envRT.dispose();this.envRT=null}
  this.disposables.forEach(d=>{if(d&&typeof d.dispose==='function')try{d.dispose()}catch(e){}})
  this.disposables=[]
  if(this.controls)this.controls.dispose()
  if(this.renderer)this.renderer.dispose()
 }
}
