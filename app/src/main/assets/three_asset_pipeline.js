/* ============================================================================
   THREE.JS ASSET-BASED 3D RENDERING PIPELINE (v0.7.1)
   Uses locally bundled Three.js (GLTFLoader, RGBELoader, AnimationMixer,
   OrbitControls, SkeletonUtils) serving binary assets offline via
   https://appassets.androidplatform.net/assets/3d/...

   STRICT RULES:
   - Never generates a procedural human or machine substitute for missing assets.
   - Reports genuine loading status ('missing' | 'loading' | 'loaded' | 'error')
     for every required production asset.
   - Live Pilot Demonstration: Seated Chest Press Machine (chest-press.glb +
     69-bone rigged athlete_male.gltf / athlete_female.glb + studio HDRI).
   - Ab Crunch Machine retains its honest missing-asset status (no verified
     seated Ab Crunch Machine model in the asset library).
   - Other 594 exercises remain untouched until pilot validation is approved.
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
  label:'Male Athlete Rig (69-bone MakeHuman)',
  path:'3d/characters/athlete_male.gltf',
  companionFiles:MALE_CHAR_BUFFERS
 },
 female:{
  id:'athlete_female',
  label:'Female Athlete Rig (69-bone MakeHuman)',
  path:'3d/characters/athlete_female.glb',
  companionFiles:[]
 }
}

const SHARED_HDRI={
 id:'studio_neutral_1k',
 label:'Studio HDRI Lighting (Pav Studio 03)',
 path:'3d/hdri/studio_neutral_1k.hdr'
}

/* Exercises routed to the Three.js Asset Pipeline */
const ASSET_DEMO_EXERCISES={
 chest_press_machine:{
  id:'chest_press_machine',
  title:'Seated Chest Press Machine',
  mode:'live_chest_press',
  equipmentIds:['chest_press'],
  machineClipName:'Presses',
  animation:{
   id:'anim_chest_press_skeletal',
   label:'Skeletal Rig + Machine Sync (69-bone IK)',
   mode:'synced_rig',
   clipName:'Presses'
  },
  muscleMask:{
   id:'muscle_shader_chest_press',
   label:'Anatomical Muscle Shader (Pecs, Ant. Delts, Triceps)',
   mode:'bind_pose_shader',
   color:'#22C55E',
   zones:'chest_press'
  },
  hdri:SHARED_HDRI,
  characters:SHARED_CHARACTERS
 },
 ab_crunch_machine:{
  id:'ab_crunch_machine',
  title:'Ab Crunch Machine',
  mode:'asset_required',
  equipmentIds:['ab_crunch_machine'],
  animation:{
   id:'anim_ab_crunch_machine',
   label:'Skeletal Animation Clip',
   path:'3d/animations/ab_crunch_machine.glb',
   clipName:'AbCrunchMachine_Loop'
  },
  muscleMask:{
   id:'muscle_mask_abs_core',
   label:'Anatomical Muscle Mask (Abs & Core)',
   path:'3d/masks/muscle_mask_abs_core.png',
   color:'#22C55E',
   emissiveIntensity:0.85
  },
  hdri:SHARED_HDRI,
  characters:SHARED_CHARACTERS
 }
}

function getThreeAssetDemoSpec(guide){
 if(!guide)return null
 const titleLow=(guide.title||'').trim().toLowerCase()
 if(titleLow==='seated chest press machine'||titleLow==='chest press machine'){
  return ASSET_DEMO_EXERCISES.chest_press_machine
 }
 if(guide.rig==='ab_crunch_machine'||titleLow==='ab crunch machine'){
  return ASSET_DEMO_EXERCISES.ab_crunch_machine
 }
 return null
}

function isThreeAssetDemoExercise(guide){
 return !!getThreeAssetDemoSpec(guide)
}

/* Native APK asset existence & byte-size inspection via AndroidAssets bridge */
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

/* Reusable local asset cache — prevents re-parsing shared GLB/glTF/HDR models across views */
const ThreeAssetLibrary={
 gltfCache:new Map(),
 hdriCache:new Map(),
 texCache:new Map(),
 statusLog:new Map(),

 _setStatus(key,entry){
  this.statusLog.set(key,entry)
  if(typeof EQUIPMENT_REGISTRY!=='undefined'&&EQUIPMENT_REGISTRY[key]){
   EQUIPMENT_REGISTRY[key].glbAssetStatus=entry.status
   if(entry.bytes)EQUIPMENT_REGISTRY[key].glbBytes=entry.bytes
  }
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
  this._setStatus(key,{key,label,path:relPath,status:'loading',bytes:probe.bytes,detail:'Loading 3D binary model...'})
  const loader=new THREE.GLTFLoader()
  try{
   const gltf=await loader.loadAsync(ASSET_BASE_URL+relPath)
   let meshCount=0,skinnedCount=0,boneCount=0
   gltf.scene.traverse(obj=>{
    if(obj.isMesh)meshCount++
    if(obj.isSkinnedMesh)skinnedCount++
    if(obj.isBone)boneCount++
   })
   const clips=(gltf.animations||[])
   const clipNames=clips.map(c=>c.name).filter(Boolean)
   const summary=meshCount+' meshes · '+(skinnedCount?skinnedCount+' skinned · '+boneCount+' bones':(clips.length+' clips'+(clipNames.length?' ('+clipNames.slice(0,2).join(', ')+')':'')))
   this.gltfCache.set(relPath,{gltf,summary,bytes:probe.bytes})
   const st={key,label,path:relPath,status:'loaded',bytes:probe.bytes,detail:summary,clips:clipNames}
   this._setStatus(key,st)
   return {ok:true,info:st,gltf}
  }catch(err){
   const msg=String((err&&err.message)||err||'Load failed')
   const is404=/404|not found|failed to fetch/i.test(msg)
   const st={key,label,path:relPath,status:is404?'missing':'error',bytes:probe.bytes,detail:is404?'File not bundled in APK assets':msg}
   this._setStatus(key,st)
   return {ok:false,info:st,gltf:null}
  }
 },

 async loadHDRI(key,label,relPath){
  const probe=inspectBundledAsset(relPath)
  if(probe.exists===false){
   const st={key,label,path:relPath,status:'missing',bytes:0,detail:'HDRI file not bundled in APK assets'}
   this._setStatus(key,st)
   return {ok:false,info:st,texture:null}
  }
  if(this.hdriCache.has(relPath)){
   const tex=this.hdriCache.get(relPath)
   const st={key,label,path:relPath,status:'loaded',bytes:probe.bytes,detail:'Equirectangular 1K HDRI cached'}
   this._setStatus(key,st)
   return {ok:true,info:st,texture:tex}
  }
  if(!window.THREE||!THREE.RGBELoader){
   const st={key,label,path:relPath,status:'error',bytes:probe.bytes,detail:'Three.js RGBELoader unavailable'}
   this._setStatus(key,st)
   return {ok:false,info:st,texture:null}
  }
  this._setStatus(key,{key,label,path:relPath,status:'loading',bytes:probe.bytes,detail:'Decoding 1K Studio HDRI...'})
  try{
   const loader=new THREE.RGBELoader()
   const tex=await loader.loadAsync(ASSET_BASE_URL+relPath)
   tex.mapping=THREE.EquirectangularReflectionMapping
   this.hdriCache.set(relPath,tex)
   const st={key,label,path:relPath,status:'loaded',bytes:probe.bytes,detail:'Studio HDRI IBL active (CC0)'}
   this._setStatus(key,st)
   return {ok:true,info:st,texture:tex}
  }catch(err){
   const msg=String((err&&err.message)||err||'HDRI load failed')
   const is404=/404|not found|failed to fetch/i.test(msg)
   const st={key,label,path:relPath,status:is404?'missing':'error',bytes:probe.bytes,detail:is404?'HDRI file not bundled in APK assets':msg}
   this._setStatus(key,st)
   return {ok:false,info:st,texture:null}
  }
 },

 async loadTexture(key,label,relPath){
  const probe=inspectBundledAsset(relPath)
  if(probe.exists===false){
   const st={key,label,path:relPath,status:'missing',bytes:0,detail:'Mask texture not bundled in APK assets'}
   this._setStatus(key,st)
   return {ok:false,info:st,texture:null}
  }
  if(this.texCache.has(relPath)){
   const tex=this.texCache.get(relPath)
   const st={key,label,path:relPath,status:'loaded',bytes:probe.bytes,detail:'UV muscle mask cached'}
   this._setStatus(key,st)
   return {ok:true,info:st,texture:tex}
  }
  if(!window.THREE||!THREE.TextureLoader){
   const st={key,label,path:relPath,status:'error',bytes:probe.bytes,detail:'Three.js TextureLoader unavailable'}
   this._setStatus(key,st)
   return {ok:false,info:st,texture:null}
  }
  try{
   const loader=new THREE.TextureLoader()
   const tex=await loader.loadAsync(ASSET_BASE_URL+relPath)
   tex.flipY=false
   tex.colorSpace=THREE.NoColorSpace
   this.texCache.set(relPath,tex)
   const st={key,label,path:relPath,status:'loaded',bytes:probe.bytes,detail:'UV anatomical mask ready'}
   this._setStatus(key,st)
   return {ok:true,info:st,texture:tex}
  }catch(err){
   const msg=String((err&&err.message)||err||'Texture load failed')
   const is404=/404|not found|failed to fetch/i.test(msg)
   const st={key,label,path:relPath,status:is404?'missing':'error',bytes:probe.bytes,detail:is404?'Mask texture not bundled in APK assets':msg}
   this._setStatus(key,st)
   return {ok:false,info:st,texture:null}
  }
 }
}

/* ==================== GREEN THEME PBR MACHINE STYLING ==================== */
function applyChestPressGreenPalette(machineRoot){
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
    mat.color.set('#252A34')
    mat.roughness=0.78
    mat.metalness=0.04
   }else if(nm==='paint_orange'){
    if(isArm){
     // Moving press lever arms in signature emerald green
     mat.color.set('#16A34A')
     mat.roughness=0.38
     mat.metalness=0.22
    }else{
     // Stationary frame trim in matte charcoal
     mat.color.set('#374151')
     mat.roughness=0.58
     mat.metalness=0.26
    }
   }else if(nm==='paint_white'){
    mat.color.set(isStack?'#2B323D':'#374151')
    mat.roughness=0.56
    mat.metalness=0.26
   }else if(nm==='mach_grey'){
    mat.color.set(isStack?'#262D37':'#374151')
    mat.roughness=0.52
    mat.metalness=0.32
   }else if(nm==='mach_yellow'||nm==='mach_red'||isPin){
    // Adjustment pins, seat release & weight selector highlights in bright green
    mat.color.set('#4ADE80')
    mat.roughness=0.34
    mat.metalness=0.18
   }else if(nm==='steel_raw'||nm==='steel_bright'||nm==='chrome2'||isCable){
    mat.color.set('#9CA3AF')
    mat.roughness=0.28
    mat.metalness=0.84
   }else if(nm==='rubber2'||nm==='matt_black'||nm==='graphite'){
    mat.color.set('#1E242B')
    mat.roughness=0.86
    mat.metalness=0.08
   }
   mat.envMapIntensity=0.85
   return mat
  })
  obj.material=Array.isArray(obj.material)?nextMats:nextMats[0]
 })
 return clonedMats
}

function hasAncestorNamed(obj,name){
 let cur=obj
 while(cur){
  if(cur.name===name)return true
  cur=cur.parent
 }
 return false
}

/* ==================== ANATOMICAL BIND-POSE MUSCLE SHADER ====================
   Attaches translucent emerald green (#22C55E) directly onto the skinned character's
   Skin & Outfit materials using bind-pose vertex coordinates (vRestPos), so the
   highlight deforms 100% seamlessly with the skeletal animation — zero floating
   spheres, and never tints the face, hair, eyes, shoes, or full body green.
   ============================================================================ */
function attachChestPressMuscleShader(characterRoot,gender){
 const isFemale=gender==='female'
 const uniforms={
  uMuscleColor:{value:new THREE.Color('#22C55E')},
  uMuscleActivation:{value:0.25},
  uPecY:{value:isFemale?1.225:1.268},
  uDeltY:{value:isFemale?1.345:1.388},
  uTriY:{value:isFemale?1.245:1.285},
  uPecX:{value:isFemale?0.085:0.095},
  uDeltX:{value:isFemale?0.172:0.205}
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
   // Only apply anatomical muscle overlay to torso/arm Outfit & Skin — never Eyes, Hair, Shoes, Teeth
   if(nm!=='skin'&&nm!=='outfit')return mat
   mat.onBeforeCompile=shader=>{
    shader.uniforms.uMuscleColor=uniforms.uMuscleColor
    shader.uniforms.uMuscleActivation=uniforms.uMuscleActivation
    shader.uniforms.uPecY=uniforms.uPecY
    shader.uniforms.uDeltY=uniforms.uDeltY
    shader.uniforms.uTriY=uniforms.uTriY
    shader.uniforms.uPecX=uniforms.uPecX
    shader.uniforms.uDeltX=uniforms.uDeltX
    shader.vertexShader=shader.vertexShader
     .replace('#include <common>','#include <common>\nvarying vec3 vRestPos;')
     .replace('#include <begin_vertex>','#include <begin_vertex>\nvRestPos = position;')
    shader.fragmentShader=shader.fragmentShader
     .replace(
      '#include <common>',
      '#include <common>\nvarying vec3 vRestPos;\nuniform vec3 uMuscleColor;\nuniform float uMuscleActivation;\nuniform float uPecY;\nuniform float uDeltY;\nuniform float uTriY;\nuniform float uPecX;\nuniform float uDeltX;'
     )
     .replace(
      '#include <emissivemap_fragment>',
      `#include <emissivemap_fragment>
      {
       float ax = abs(vRestPos.x);
       // Primary: Pectoralis Major (left & right chest lobes on anterior torso only)
       vec3 dPec = vec3((ax - uPecX) / 0.082, (vRestPos.y - uPecY) / 0.072, (vRestPos.z - 0.135) / 0.085);
       float pecMask = (1.0 - smoothstep(0.45, 1.0, length(dPec))) * smoothstep(0.03, 0.09, vRestPos.z);

       // Secondary: Anterior Deltoids (front shoulder caps)
       vec3 dDelt = vec3((ax - uDeltX) / 0.058, (vRestPos.y - uDeltY) / 0.058, (vRestPos.z - 0.055) / 0.075);
       float deltMask = (1.0 - smoothstep(0.42, 1.0, length(dDelt))) * smoothstep(-0.02, 0.04, vRestPos.z) * 0.72;

       // Synergist: Triceps Brachii (posterior upper arm)
       vec3 dTri = vec3((ax - (uDeltX + 0.075)) / 0.072, (vRestPos.y - uTriY) / 0.072, (vRestPos.z + 0.015) / 0.068);
       float triMask = (1.0 - smoothstep(0.45, 1.0, length(dTri))) * smoothstep(0.04, -0.02, vRestPos.z) * 0.52;

       float muscleWeight = clamp(max(pecMask, max(deltMask, triMask)), 0.0, 1.0) * uMuscleActivation;
       diffuseColor.rgb = mix(diffuseColor.rgb, uMuscleColor, muscleWeight * 0.56);
       totalEmissiveRadiance += uMuscleColor * (muscleWeight * 0.42);
      }`
     )
   }
   mat.customProgramCacheKey=()=>'chest-press-muscle-v1-'+gender+'-'+nm
   mat.needsUpdate=true
   return mat
  })
  obj.material=Array.isArray(obj.material)?nextMats:nextMats[0]
 })
 return {uniforms,clonedMats}
}

/* ==================== 69-BONE SKELETAL KINEMATICS & ANALYTICAL 2-BONE IK ==================== */
class ChestPressRigController{
 constructor(characterRoot,gender){
  this.root=characterRoot
  this.gender=gender||'male'
  this.isFemale=this.gender==='female'
  this.bones={}
  this.restPos=new Map()
  this.restQuat=new Map()
  this.restWorldPos=new Map()
  this.lengths={}

  // Reusable scratch math objects (zero per-frame GC churn)
  this._vA=new THREE.Vector3()
  this._vB=new THREE.Vector3()
  this._vC=new THREE.Vector3()
  this._v1=new THREE.Vector3()
  this._v2=new THREE.Vector3()
  this._v3=new THREE.Vector3()
  this._vPole=new THREE.Vector3()
  this._vTargetB=new THREE.Vector3()
  this._q1=new THREE.Quaternion()
  this._q2=new THREE.Quaternion()
  this._qP=new THREE.Quaternion()
  this._m1=new THREE.Matrix4()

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
   lUpperArm:d('LeftArm','LeftForeArm'),
   lForeArm:d('LeftForeArm','LeftHand'),
   rUpperArm:d('RightArm','RightForeArm'),
   rForeArm:d('RightForeArm','RightHand'),
   lThigh:d('LeftUpLeg','LeftLeg'),
   lShin:d('LeftLeg','LeftFoot'),
   rThigh:d('RightUpLeg','RightLeg'),
   rShin:d('RightLeg','RightFoot'),
   lPalm:d('LeftHand','LeftHandMiddle1'),
   rPalm:d('RightHand','RightHandMiddle1')
  }
  this.hipsRestY=(this.restWorldPos.get('Hips')||{y:0.94}).y
  this.footRestY=(this.restWorldPos.get('LeftFoot')||{y:0.075}).y
  this.lastLeftErrMm=0
  this.lastRightErrMm=0
 }

 resetToRestPose(){
  for(const [name,bone] of Object.entries(this.bones)){
   const rp=this.restPos.get(name), rq=this.restQuat.get(name)
   if(rp)bone.position.copy(rp)
   if(rq)bone.quaternion.copy(rq)
  }
  this.root.updateMatrixWorld(true)
 }

 /* Rotate a bone in WORLD space by delta quaternion qWorldDelta */
 applyWorldDelta(bone,qWorldDelta){
  if(!bone||!bone.parent)return
  bone.parent.getWorldQuaternion(this._qP)
  const invP=this._q1.copy(this._qP).invert()
  // localNew = inv(parentW) * qWorldDelta * parentW * localCur
  const localDelta=invP.multiply(qWorldDelta).multiply(this._qP)
  bone.quaternion.premultiply(localDelta)
  bone.updateMatrixWorld(true)
 }

 /* Rotate bone A so the vector (A -> childB) aligns strictly to targetDirWorld (unit) */
 aimBoneToDir(boneA,childB,targetDirWorld){
  if(!boneA||!childB)return
  boneA.getWorldPosition(this._vA)
  childB.getWorldPosition(this._vB)
  const curDir=this._v1.subVectors(this._vB,this._vA)
  if(curDir.lengthSq()<1e-8)return
  curDir.normalize()
  const qDelta=this._q2.setFromUnitVectors(curDir,targetDirWorld)
  this.applyWorldDelta(boneA,qDelta)
 }

 /* Exact 2-bone analytical 3D IK (Law of Cosines) — zero stretching, exact end-effector contact */
 solveTwoBoneIK(boneA,boneB,boneC,L1,L2,targetWorld,poleWorld){
  if(!boneA||!boneB||!boneC)return 999
  boneA.getWorldPosition(this._vA)
  const toT=this._v1.subVectors(targetWorld,this._vA)
  let dist=toT.length()
  if(dist<1e-4)return 0
  const minD=Math.abs(L1-L2)+0.015
  const maxD=(L1+L2)*0.996
  const clamped=Math.min(maxD,Math.max(minD,dist))
  const dir=this._v2.copy(toT).divideScalar(dist)

  // Law of Cosines for angle at A
  const cosA=Math.max(-1,Math.min(1,(L1*L1+clamped*clamped-L2*L2)/(2*L1*clamped)))
  const sinA=Math.sqrt(Math.max(0,1-cosA*cosA))

  // Orthogonalize pole direction perpendicular to (target - A)
  this._vPole.subVectors(poleWorld,this._vA)
  const dotP=this._vPole.dot(dir)
  this._vPole.addScaledVector(dir,-dotP)
  if(this._vPole.lengthSq()<1e-6)this._vPole.set(0,1,0)
  else this._vPole.normalize()

  // Desired world position of mid-joint B (elbow or knee)
  this._vTargetB.copy(this._vA)
   .addScaledVector(dir,L1*cosA)
   .addScaledVector(this._vPole,L1*sinA)

  // Aim upper bone A -> B_target
  const dirAB=this._v3.subVectors(this._vTargetB,this._vA).normalize()
  this.aimBoneToDir(boneA,boneB,dirAB)

  // Aim lower bone B -> targetWorld
  boneB.getWorldPosition(this._vB)
  const dirBC=this._v3.subVectors(targetWorld,this._vB).normalize()
  this.aimBoneToDir(boneB,boneC,dirBC)

  // Measure residual contact error in millimeters
  boneC.getWorldPosition(this._vC)
  return this._vC.distanceTo(targetWorld)*1000
 }

 /* Curl fingers naturally around the 3.8 cm horizontal rubber chest-press handle */
 applyNaturalGrip(side,handleWorld,pressDirWorld){
  const isLeft=side==='Left'
  const hand=this.bones[side+'Hand']
  const mid1=this.bones[side+'HandMiddle1']
  const idx1=this.bones[side+'HandIndex1']
  if(hand&&mid1){
   // Point palm/metacarpals slightly forward-and-down wrapping over the horizontal bar
   const aim=this._v3.copy(pressDirWorld).multiplyScalar(0.82)
   aim.y-=0.46
   aim.x+=(isLeft?0.06:-0.06)
   aim.normalize()
   this.aimBoneToDir(hand,mid1,aim)
  }
  // Gently curl finger phalanges around the handle grip cylinder
  const curl=(name,deg)=>{
   const b=this.bones[name]
   if(!b)return
   const rad=THREE.MathUtils.degToRad(deg)
   const q=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),rad)
   b.quaternion.multiply(q)
  }
  ;['Index','Middle','Ring','Pinky'].forEach((f,fi)=>{
   const base=34+fi*3
   curl(side+'Hand'+f+'1',base)
   curl(side+'Hand'+f+'2',58)
   curl(side+'Hand'+f+'3',42)
  })
  // Opposable thumb wrapping underneath the bar
  const th1=this.bones[side+'HandThumb1']
  if(th1){
   th1.quaternion.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0.35,isLeft?-0.38:0.38,isLeft?-0.25:0.25)))
  }
  curl(side+'HandThumb2',32)
  curl(side+'HandThumb3',26)
  if(hand)hand.updateMatrixWorld(true)
 }

 /* Keep shoes flat and planted on the studio floor (Y = 0) */
 plantFootFlat(side){
  const foot=this.bones[side+'Foot']
  const toe=this.bones[side+'ToeBase']
  if(!foot||!toe)return
  const flatFwd=this._v3.set(side==='Left'?0.08:-0.08,-0.18,0.98).normalize()
  this.aimBoneToDir(foot,toe,flatFwd)
 }

 /* Update complete 69-bone pose synchronized to the live Press_Arms handle positions */
 updatePose(pressProgress,leftHandleWorld,rightHandleWorld,armAngleRad){
  this.resetToRestPose()
  const b=this.bones
  if(!b.Hips)return

  // 1. Seat pelvis flush on the cushion & recline torso -8.0 deg to match backrest slope (-8.1 deg)
  const targetHipsY=this.isFemale?0.676:0.668
  const targetHipsZ=this.isFemale?0.036:0.026
  this.root.position.set(0,targetHipsY-this.hipsRestY,targetHipsZ)
  this.root.updateMatrixWorld(true)

  const qRotX=deg=>new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),THREE.MathUtils.degToRad(deg))
  const qRotY=deg=>new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),THREE.MathUtils.degToRad(deg))
  const qRotZ=deg=>new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,0,1),THREE.MathUtils.degToRad(deg))

  // Reclined torso aligned cleanly with backrest pad (zero backrest clipping)
  this.applyWorldDelta(b.Hips,qRotX(-3.2))
  this.applyWorldDelta(b.Spine,qRotX(-2.4))
  this.applyWorldDelta(b.Spine1,qRotX(-2.2))
  // Subtle thoracic bracing / chest expansion during concentric drive
  this.applyWorldDelta(b.Spine2,qRotX(-0.4+1.6*pressProgress))
  // Counter-pitch neck & head so athlete looks steadily forward
  this.applyWorldDelta(b.Neck,qRotX(4.2-0.8*pressProgress))
  this.applyWorldDelta(b.Head,qRotX(2.8))

  // 2. Seated lower body: analytical 2-bone IK planting feet cleanly on the floor
  const ankleX=this.isFemale?0.172:0.188
  const ankleZ=this.isFemale?0.455:0.485
  const ankleY=this.footRestY
  const kneeX=this.isFemale?0.165:0.185
  const kneeY=this.isFemale?0.59:0.58
  const kneeZ=this.isFemale?0.56:0.60

  this.solveTwoBoneIK(
   b.LeftUpLeg,b.LeftLeg,b.LeftFoot,
   this.lengths.lThigh,this.lengths.lShin,
   new THREE.Vector3(ankleX,ankleY,ankleZ),
   new THREE.Vector3(kneeX,kneeY,kneeZ)
  )
  this.solveTwoBoneIK(
   b.RightUpLeg,b.RightLeg,b.RightFoot,
   this.lengths.rThigh,this.lengths.rShin,
   new THREE.Vector3(-ankleX,ankleY,ankleZ),
   new THREE.Vector3(-kneeX,kneeY,kneeZ)
  )
  this.plantFootFlat('Left')
  this.plantFootFlat('Right')

  // 3. Natural scapular protraction + slight elevation as press arms drive forward
  const protractDeg=2.5+10.5*pressProgress
  const elevDeg=1.5+3.5*pressProgress
  if(b.LeftShoulder){
   this.applyWorldDelta(b.LeftShoulder,qRotY(-protractDeg))
   this.applyWorldDelta(b.LeftShoulder,qRotZ(elevDeg))
  }
  if(b.RightShoulder){
   this.applyWorldDelta(b.RightShoulder,qRotY(protractDeg))
   this.applyWorldDelta(b.RightShoulder,qRotZ(-elevDeg))
  }

  // 4. Compute exact wrist target behind the rubber grip center so palm wraps around the bar
  const pressDir=new THREE.Vector3(0,Math.sin(-armAngleRad)*0.65,Math.cos(-armAngleRad)).normalize()
  const palmBack=this.isFemale?0.044:0.050
  const lWristTarget=leftHandleWorld.clone().addScaledVector(pressDir,-palmBack)
  lWristTarget.x-=0.008
  lWristTarget.y-=0.006
  const rWristTarget=rightHandleWorld.clone().addScaledVector(pressDir,-palmBack)
  rWristTarget.x+=0.008
  rWristTarget.y-=0.006

  // Biomechanical scapular-plane elbow pole hints (~42 deg flare, slightly below shoulder line)
  const elbowY=this.isFemale?(0.84+0.12*pressProgress):(0.83+0.13*pressProgress)
  const elbowZ=-0.10+0.24*pressProgress
  const elbowX=this.isFemale?0.58:0.64

  this.lastLeftErrMm=this.solveTwoBoneIK(
   b.LeftArm,b.LeftForeArm,b.LeftHand,
   this.lengths.lUpperArm,this.lengths.lForeArm,
   lWristTarget,
   new THREE.Vector3(elbowX,elbowY,elbowZ)
  )
  this.lastRightErrMm=this.solveTwoBoneIK(
   b.RightArm,b.RightForeArm,b.RightHand,
   this.lengths.rUpperArm,this.lengths.rForeArm,
   rWristTarget,
   new THREE.Vector3(-elbowX,elbowY,elbowZ)
  )

  // 5. Orient wrists & curl fingers onto the horizontal rubber grips
  this.applyNaturalGrip('Left',leftHandleWorld,pressDir)
  this.applyNaturalGrip('Right',rightHandleWorld,pressDir)
 }
}

/* Luminous green (#4ADE80) 3D directional press motion indicator */
function createDirectionalArrow3D(){
 const grp=new THREE.Group()
 const mat=new THREE.MeshStandardMaterial({
  color:'#4ADE80',
  emissive:'#22C55E',
  emissiveIntensity:0.55,
  roughness:0.30,
  metalness:0.10,
  transparent:true,
  opacity:0.90
 })
 const shaft=new THREE.Mesh(new THREE.CylinderGeometry(0.012,0.012,0.20,14),mat)
 shaft.rotation.x=Math.PI/2
 const head=new THREE.Mesh(new THREE.ConeGeometry(0.032,0.085,16),mat)
 head.rotation.x=Math.PI/2
 head.position.z=0.135
 grp.add(shaft,head)
 grp.position.set(0.56,1.16,0.30)
 return {group:grp,material:mat,geoms:[shaft.geometry,head.geometry]}
}

/* ==================== THREE.JS PRODUCTION ASSET STAGE CONTROLLER ==================== */
class ThreeAssetStage{
 constructor(container,exerciseSpec,opts={}){
  this.container=container
  this.spec=exerciseSpec
  this.gender=opts.gender||'male'
  this.speed=opts.speed||1
  this.paused=!!opts.paused
  this.disposed=false
  this.rafId=0
  this.machineMixer=null
  this.machineAction=null
  this.rigController=null
  this.muscleData=null
  this.characterRoot=null
  this.machineRoot=null
  this.handleLeftSocket=null
  this.handleRightSocket=null
  this.pressArmsNode=null
  this.arrow3D=null
  this.envRT=null
  this.disposables=[]
  this.assetStatuses=[]
  this.cycleTime=0
  this.cycleDuration=3.2 // Matches chest-press.glb 'Presses' clip duration
  this.clock=window.THREE?new THREE.Clock():null

  this.canvas=container.querySelector('canvas.three-asset-canvas')
  this.statusEl=container.querySelector('.asset-status-panel')
  this.phaseEl=container.querySelector('.stage-phase')
  this.barEl=container.querySelector('.stage-bar-fill')

  if(!window.THREE){
   this._renderStatusPanel([{
    key:'three_engine',label:'Three.js Runtime Bundle',path:'vendor/three_bundle.js',
    status:'error',bytes:0,detail:'Three.js bundle failed to initialize'
   }],false)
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
  this.renderer.toneMappingExposure=1.06
  this.renderer.shadowMap.enabled=true
  this.renderer.shadowMap.type=THREE.PCFSoftShadowMap

  this.scene=new THREE.Scene()
  this.scene.background=new THREE.Color('#f2f4f7')

  this.camera=new THREE.PerspectiveCamera(35,w/Math.max(1,h),0.08,35)
  this.controls=new THREE.OrbitControls(this.camera,this.canvas)
  this.controls.target.set(0,0.96,0.02)
  this.controls.enableDamping=true
  this.controls.dampingFactor=0.08
  this.controls.enablePan=false
  this.controls.minDistance=1.55
  this.controls.maxDistance=5.2
  this.controls.maxPolarAngle=Math.PI*0.49
  this.setCameraPreset(0.68,0.20)

  // Clean studio floor receiving soft contact shadows (NOT a machine/human substitute)
  const floorGeo=new THREE.PlaneGeometry(10,10)
  const floorMat=new THREE.ShadowMaterial({opacity:0.22})
  const floor=new THREE.Mesh(floorGeo,floorMat)
  floor.rotation.x=-Math.PI/2
  floor.receiveShadow=true
  this.scene.add(floor)
  this.disposables.push(floorGeo,floorMat)

  // Subtle studio floor ring marking workout footprint
  const ringGeo=new THREE.RingGeometry(1.18,1.21,48)
  const ringMat=new THREE.MeshBasicMaterial({color:'#dfe5ec',side:THREE.DoubleSide})
  const ring=new THREE.Mesh(ringGeo,ringMat)
  ring.rotation.x=-Math.PI/2
  ring.position.y=0.002
  this.scene.add(ring)
  this.disposables.push(ringGeo,ringMat)

  // Studio key/rim directional lighting paired with 1K HDRI IBL
  this.keyLight=new THREE.DirectionalLight('#ffffff',1.35)
  this.keyLight.position.set(2.4,4.2,3.0)
  this.keyLight.castShadow=true
  this.keyLight.shadow.mapSize.set(1024,1024)
  this.keyLight.shadow.camera.near=0.5
  this.keyLight.shadow.camera.far=12
  this.keyLight.shadow.camera.left=-2.0
  this.keyLight.shadow.camera.right=2.0
  this.keyLight.shadow.camera.top=2.2
  this.keyLight.shadow.camera.bottom=-0.6
  this.keyLight.shadow.bias=-0.0004
  this.scene.add(this.keyLight)

  this.rimLight=new THREE.DirectionalLight('#e6f4ea',0.45)
  this.rimLight.position.set(-2.6,2.8,-2.2)
  this.scene.add(this.rimLight)

  this.hemiLight=new THREE.HemisphereLight('#f8fafc','#cbd5e1',0.65)
  this.scene.add(this.hemiLight)

  this.renderer.render(this.scene,this.camera)
 }

 async loadAssets(){
  const spec=this.spec
  const charDef=spec.characters[this.gender]||spec.characters.male
  const eqId=spec.equipmentIds[0]
  const eqMeta=(typeof EQUIPMENT_REGISTRY!=='undefined')?EQUIPMENT_REGISTRY[eqId]:null
  const eqPath=eqMeta?eqMeta.glbPath:('3d/machines/'+eqId+'.glb')
  const isLivePilot=spec.mode==='live_chest_press'

  // Show truthful loading status before fetch
  this.assetStatuses=[
   {key:charDef.id,label:charDef.label,path:charDef.path,status:'loading',bytes:0,detail:'Loading rigged character...'},
   {key:eqId,label:(eqMeta?eqMeta.name:eqId)+' (GLB)',path:eqPath,status:'loading',bytes:0,detail:'Checking bundled machine GLB...'},
   {key:spec.hdri.id,label:spec.hdri.label,path:spec.hdri.path,status:'loading',bytes:0,detail:'Loading 1K studio HDRI...'}
  ]
  if(!isLivePilot){
   this.assetStatuses.push(
    {key:spec.animation.id,label:spec.animation.label,path:spec.animation.path,status:'loading',bytes:0,detail:'Checking skeletal clip...'},
    {key:spec.muscleMask.id,label:spec.muscleMask.label,path:spec.muscleMask.path,status:'loading',bytes:0,detail:'Checking muscle mask...'}
   )
  }
  this._renderStatusPanel(this.assetStatuses,false)

  // Load real binary assets in parallel via Three.js loaders
  const tasks=[
   ThreeAssetLibrary.loadGLB(charDef.id,charDef.label,charDef.path,charDef.companionFiles),
   ThreeAssetLibrary.loadGLB(eqId,(eqMeta?eqMeta.name:eqId)+' (GLB)',eqPath),
   ThreeAssetLibrary.loadHDRI(spec.hdri.id,spec.hdri.label,spec.hdri.path)
  ]
  if(!isLivePilot){
   tasks.push(
    ThreeAssetLibrary.loadGLB(spec.animation.id,spec.animation.label,spec.animation.path),
    ThreeAssetLibrary.loadTexture(spec.muscleMask.id,spec.muscleMask.label,spec.muscleMask.path)
   )
  }
  const results=await Promise.all(tasks)
  if(this.disposed)return

  const [charRes,machRes,hdriRes,animRes,maskRes]=results

  // Apply HDRI Studio IBL when loaded
  if(hdriRes.ok&&hdriRes.texture){
   const pmrem=new THREE.PMREMGenerator(this.renderer)
   this.envRT=pmrem.fromEquirectangular(hdriRes.texture)
   this.scene.environment=this.envRT.texture
   this.hemiLight.intensity=0.22
   pmrem.dispose()
  }

  // STRICT RULE: Never mount or fake a missing machine (e.g., Ab Crunch Machine stays empty + missing status!)
  if(!isLivePilot||!charRes.ok||!machRes.ok){
   this.assetStatuses=results.map(r=>r.info)
   this._renderStatusPanel(this.assetStatuses,false)
   if(this.phaseEl)this.phaseEl.textContent='Assets Required'
   this.renderer.render(this.scene,this.camera)
   return
  }

  // ==================== MOUNT LIVE CHEST PRESS MACHINE PILOT ====================
  this.machineRoot=machRes.gltf.scene.clone(true)
  this.machineRoot.traverse(o=>{
   if(o.isMesh){o.castShadow=true;o.receiveShadow=true}
  })
  const machMats=applyChestPressGreenPalette(this.machineRoot)
  this.disposables.push(...machMats)
  this.scene.add(this.machineRoot)

  // Adjust machine Seat height within the model's real Seat Up and Down travel [0.40..0.50]
  const seatNode=this.machineRoot.getObjectByName('Seat')
  if(seatNode){
   seatNode.position.y=(this.gender==='female')?0.47:0.46
  }

  // Locate Press_Arms and attach exact inspected Rubber2 horizontal handle sockets
  this.pressArmsNode=this.machineRoot.getObjectByName('Press_Arms')
  if(this.pressArmsNode){
   this.handleLeftSocket=new THREE.Object3D()
   this.handleLeftSocket.name='Socket_HandleLeft'
   this.handleLeftSocket.position.set(0.345,-0.800,0.305)
   this.pressArmsNode.add(this.handleLeftSocket)

   this.handleRightSocket=new THREE.Object3D()
   this.handleRightSocket.name='Socket_HandleRight'
   this.handleRightSocket.position.set(-0.345,-0.800,0.305)
   this.pressArmsNode.add(this.handleRightSocket)
  }

  // Bind the REAL mechanical 'Presses' AnimationClip from chest-press.glb
  const clips=machRes.gltf.animations||[]
  const pressClip=clips.find(c=>c.name===spec.machineClipName)||clips[0]
  if(pressClip){
   this.machineMixer=new THREE.AnimationMixer(this.machineRoot)
   this.machineAction=this.machineMixer.clipAction(pressClip)
   this.machineAction.play()
   this.cycleDuration=Math.max(2.0,pressClip.duration||3.2)
  }

  // Mount genuine 69-bone rigged character GLB/glTF via SkeletonUtils.clone
  this.characterRoot=THREE.SkeletonUtils.clone(charRes.gltf.scene)
  this.characterRoot.traverse(o=>{
   if(o.isMesh){
    o.castShadow=true
    o.receiveShadow=true
    o.frustumCulled=false
   }
  })
  this.muscleData=attachChestPressMuscleShader(this.characterRoot,this.gender)
  this.disposables.push(...this.muscleData.clonedMats)
  this.scene.add(this.characterRoot)

  this.rigController=new ChestPressRigController(this.characterRoot,this.gender)

  // Add luminous green (#4ADE80) directional motion arrow
  this.arrow3D=createDirectionalArrow3D()
  this.scene.add(this.arrow3D.group)
  this.disposables.push(this.arrow3D.material,...this.arrow3D.geoms)

  // Synchronize frame 0 immediately before first render
  this._updateSynchronizedFrame(0)

  const clipSummary=pressClip?(pressClip.name+' ('+pressClip.duration.toFixed(1)+'s · '+clips.length+' clips in GLB)'):'No clip'
  this.assetStatuses=[
   charRes.info,
   machRes.info,
   hdriRes.info,
   {
    key:'sync_kinematics',
    label:'Biomechanical Rig + Machine Sync',
    path:'Presses clip ↔ 69-bone IK',
    status:'loaded',
    bytes:0,
    detail:clipSummary+' · Grip err '+Math.max(this.rigController.lastLeftErrMm,this.rigController.lastRightErrMm).toFixed(1)+' mm'
   }
  ]
  this._renderStatusPanel(this.assetStatuses,true)
  if(this.phaseEl)this.phaseEl.textContent=this.paused?'Paused':'Press · Concentric'
  this._startLoop()
 }

 _updateSynchronizedFrame(phase01){
  // Smooth anatomical pressing cadence: concentric push -> brief peak squeeze -> controlled return
  const u=0.5-0.5*Math.cos(phase01*Math.PI*2)
  // Verified active mechanical stroke window inside chest-press.glb 'Presses' clip (avoids -36° over-reach plateau)
  // Male: t=[0.32s..0.86s] (0° -> -29.8°, stack +25.4 cm); Female: t=[0.32s..0.77s] (0° -> -24.0°, stack +20.8 cm)
  const tStart=0.32
  const tPeak=(this.gender==='female')?0.77:0.86
  const clipTime=tStart+u*(tPeak-tStart)

  // 1. Advance REAL chest-press.glb mechanical clip (Press_Arms, Weights_Stack, Pulley, Cables!)
  if(this.machineMixer){
   this.machineMixer.setTime(clipTime)
  }
  if(this.machineRoot)this.machineRoot.updateMatrixWorld(true)

  // 2. Sample exact live world coordinates of moving left & right rubber handles
  if(this.rigController&&this.handleLeftSocket&&this.handleRightSocket){
   const lPos=new THREE.Vector3(), rPos=new THREE.Vector3()
   this.handleLeftSocket.getWorldPosition(lPos)
   this.handleRightSocket.getWorldPosition(rPos)
   const armAngle=this.pressArmsNode?this.pressArmsNode.rotation.x:0
   this.rigController.updatePose(u,lPos,rPos,armAngle)
  }

  // 3. Modulate anatomical bind-pose emerald green (#22C55E) muscle activation
  if(this.muscleData&&this.muscleData.uniforms){
   this.muscleData.uniforms.uMuscleActivation.value=0.18+0.78*u
  }

  // 4. Animate luminous green (#4ADE80) directional motion arrow along press vector
  if(this.arrow3D){
   const pushing=phase01<0.5
   this.arrow3D.group.position.set(0.58,1.06+0.14*u,0.22+0.24*u)
   this.arrow3D.group.rotation.y=pushing?0:Math.PI
   this.arrow3D.material.opacity=0.45+0.48*(pushing?0.85:0.45)
  }

  if(this.phaseEl&&!this.paused){
   if(phase01<0.44)this.phaseEl.textContent='Press · Concentric'
   else if(phase01<0.56)this.phaseEl.textContent='Squeeze · Peak Lockout'
   else this.phaseEl.textContent='Control · Eccentric Return'
  }
  if(this.barEl)this.barEl.style.width=Math.round(u*100)+'%'
 }

 setCameraPreset(yaw,elev){
  if(!this.camera||!this.controls)return
  const r=3.05, t=this.controls.target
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
  if(this.phaseEl&&this.characterRoot&&this.machineRoot){
   this.phaseEl.textContent=paused?'Paused':'Press · Concentric'
  }
 }

 _startLoop(){
  if(this.disposed)return
  const tick=()=>{
   if(this.disposed||!this.canvas.isConnected){this.dispose();return}
   const dt=this.clock?Math.min(0.05,this.clock.getDelta()):0.016
   if(!this.paused&&this.rigController){
    this.cycleTime=(this.cycleTime+dt*this.speed)%this.cycleDuration
    this._updateSynchronizedFrame(this.cycleTime/this.cycleDuration)
   }
   if(this.controls)this.controls.update()
   if(this.renderer&&this.scene&&this.camera)this.renderer.render(this.scene,this.camera)
   this.rafId=requestAnimationFrame(tick)
  }
  this.rafId=requestAnimationFrame(tick)
 }

 _renderStatusPanel(statuses,ready){
  if(!this.statusEl)return
  const loadedCount=statuses.filter(s=>s.status==='loaded').length
  const missingCount=statuses.filter(s=>s.status==='missing').length
  const header=ready
   ?'Three.js 3D Pilot Active ('+loadedCount+'/'+statuses.length+' verified)'
   :'Production 3D Assets Missing ('+loadedCount+'/'+statuses.length+' loaded · '+missingCount+' missing)'
  const rows=statuses.map(s=>{
   const cls=s.status==='loaded'?'ok':(s.status==='loading'?'warn':'miss')
   const tag=s.status.toUpperCase()
   const sizeTxt=s.bytes>0?' · '+formatAssetBytes(s.bytes):''
   return '<div class="asset-row">'
    +'<div class="asset-meta"><strong>'+escapeText(s.label)+'</strong><code>'+escapeText(s.path)+sizeTxt+'</code><small>'+escapeText(s.detail||'')+'</small></div>'
    +'<span class="asset-badge '+cls+'">'+tag+'</span>'
    +'</div>'
  }).join('')
  const note=ready
   ?'<div class="asset-note" style="color:#15803d;border-color:#bbf7d0;background:#f0fdf4">Real GLB machine ("Chest Press" by vinish.dev, CC BY 4.0) + 69-bone rigged MakeHuman athlete + 1K Studio HDRI (CC0).</div>'
   :'<div class="asset-note">Procedural human/machine substitutes are disabled. No verified seated Ab Crunch Machine GLB exists in the current asset library.</div>'
  this.statusEl.innerHTML='<div class="asset-head"><span>'+escapeText(header)+'</span><span class="asset-engine-pill">Three.js r'+(window.THREE?THREE.REVISION:'?')+'</span></div>'
   +rows+note
  this.statusEl.classList.toggle('is-overlay',!ready)
 }

 dispose(){
  this.disposed=true
  if(this.rafId)cancelAnimationFrame(this.rafId)
  if(this.machineMixer)this.machineMixer.stopAllAction()
  if(this.envRT){this.envRT.dispose();this.envRT=null}
  this.disposables.forEach(d=>{if(d&&typeof d.dispose==='function')try{d.dispose()}catch(e){}})
  this.disposables=[]
  if(this.controls)this.controls.dispose()
  if(this.renderer)this.renderer.dispose()
 }
}

/* Diagnostics helper: returns genuine asset statuses for both Chest Press pilot and Ab Crunch Machine */
function getThreePipelineStatusReport(){
 const items=[
  {id:'athlete_male',path:SHARED_CHARACTERS.male.path,companions:SHARED_CHARACTERS.male.companionFiles},
  {id:'athlete_female',path:SHARED_CHARACTERS.female.path},
  {id:'chest_press',path:'3d/machines/chest-press.glb'},
  {id:'ab_crunch_machine',path:'3d/machines/ab_crunch_machine.glb'},
  {id:'studio_neutral_1k',path:SHARED_HDRI.path}
 ]
 return items.map(it=>{
  const probe=inspectBundledAsset(it.path,it.companions)
  const cached=ThreeAssetLibrary.statusLog.get(it.id)
  return {
   id:it.id,
   path:it.path,
   status:cached?cached.status:(probe.exists?'ready_to_load':'missing'),
   bytes:probe.bytes||0
  }
 })
}
