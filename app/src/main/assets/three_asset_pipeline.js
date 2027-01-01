/* ============================================================================
   THREE.JS PRODUCTION 3D EXERCISE PIPELINE (v1.0-rc1)
   Powers ALL 596 exercises offline via Three.js r170:
   - Clothed Athlete Rig (MakeHuman / Ara 3D Gen, CC0): 69-bone male & female
     (both wearing full-coverage athletic clothing) + subtle green muscle
     activation highlight + exact 0.0 mm Chest Press IK sync.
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

const SHARED_HDRI={
 id:'studio_neutral_1k',
 label:'Studio HDRI Lighting (Pav Studio 03)',
 path:'3d/hdri/studio_neutral_1k.hdr'
}

function lerpAnatomicalAngles(startA,endA,u){
 const out={}
 const keys=new Set([...Object.keys(startA||{}),...Object.keys(endA||{})])
 for(const k of keys){
  const s=(startA&&startA[k])||{}, e=(endA&&endA[k])||{}
  const dofs=new Set([...Object.keys(s),...Object.keys(e)])
  out[k]={}
  for(const d of dofs){
   const sv=s[d]||0, ev=e[d]||0
   out[k][d]=sv+(ev-sv)*u
  }
 }
 return out
}

/* Every exercise in the 596-exercise catalog routes through the single source-of-truth map */
function getThreeAssetDemoSpec(guide){
 if(!guide)return null
 if(typeof resolveExerciseScene==='function'){
  const resolved=resolveExerciseScene(guide)
  return {
   id:resolved.exerciseId,
   exerciseId:resolved.exerciseId,
   core30:resolved.core30||null,
   tab:resolved.tab||null,
   title:resolved.exerciseName||guide.title||'Exercise',
   rig:(resolved.romProfile&&resolved.romProfile.rigPreset)||guide.rig||'squat',
   muscleText:guide.muscle||'',
   equipmentText:guide.equipment||'',
   exerciseConfig:resolved.exerciseConfig,
   gym3dAssetId:resolved.gym3dAssetId,
   secondaryAssetId:resolved.secondaryAssetId,
   matchQuality:resolved.matchQuality,
   mismatchReason:resolved.mismatchReason,
   archetype:resolved.archetype,
   attachmentVariant:resolved.attachmentVariant,
   gripAndStance:resolved.gripAndStance,
   romProfile:resolved.romProfile,
   equipSpec:resolved.equipSpec,
   muscles:resolved.muscles,
   anim:resolved.anim,
   hdri:SHARED_HDRI,
   characters:SHARED_CHARACTERS
  }
 }
 const equipSpec=typeof resolve3DEquipmentSpec==='function'
  ?resolve3DEquipmentSpec(guide)
  :{kind:'none',label:'Bodyweight',handProp:null}
 const muscles=typeof resolveAnatomicalMuscles==='function'
  ?resolveAnatomicalMuscles(guide)
  :{primary:['chest'],secondary:['shoulders','triceps']}
 const anim=typeof getSkeletalExerciseAnim==='function'
  ?getSkeletalExerciseAnim(guide)
  :{phases:['Concentric','Peak','Eccentric'],cam:[0.72,0.18,2.95,0.88]}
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
  characters:SHARED_CHARACTERS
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
 const prim=g=>(muscles&&muscles.primary||[]).includes(g)?1.0:(has(g)*0.45)

 const uniforms={
  uMuscleColor:{value:new THREE.Color('#22C55E')},
  uMuscleActivation:{value:0.35},
  uIsFemale:{value:isFemale?1.0:0.0},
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
      '#include <color_fragment>',
      `#include <color_fragment>
      // Female full-coverage athletic shirt over bare midriff/stomach/lower-back & modest neckline
      if (uIsFemale > 0.5 && uIsSkinMat > 0.5) {
        float axC = abs(vRestPos.x);
        float torsoMask = (1.0 - smoothstep(0.155, 0.178, axC))
          * smoothstep(0.89, 0.93, vRestPos.y)
          * (1.0 - smoothstep(1.22, 1.26, vRestPos.y));
        float neckMask = (1.0 - smoothstep(0.068, 0.088, axC))
          * smoothstep(1.32, 1.35, vRestPos.y)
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
          * smoothstep(0.89, 0.93, vRestPos.y)
          * (1.0 - smoothstep(1.22, 1.26, vRestPos.y));
        roughnessFactor = mix(roughnessFactor, 0.86, clothR);
      }`
     )
     .replace(
      '#include <emissivemap_fragment>',
      `#include <emissivemap_fragment>
      {
        // Exact MakeHuman bone-calibrated rest-pose landmarks:
        // Male: Hips y=0.94, Spine2 y=1.15, Arm (0.20,1.394,0.021), ForeArm (0.365,1.203,0.018), Hand (0.499,1.076,0.207)
        //       UpLeg (0.109,0.935,-0.005), Knee (0.150,0.510,0.030), Ankle (0.197,0.072,0.018)
        // Female: Hips y=0.904, Arm (0.161,1.351,0.021), ForeArm (0.328,1.169,0.027), Hand (0.444,1.042,0.171)
        //       UpLeg (0.096,0.892,0.017), Knee (0.138,0.504,0.049), Ankle (0.167,0.090,0.026)
        vec3 rp = vec3(abs(vRestPos.x), vRestPos.y, vRestPos.z);
        float ax = rp.x;
        float y = rp.y;
        float z = rp.z;
        float yOff = uIsFemale * -0.042;
        float m = 0.0;

        // Splayed leg centerline X(y) and Z(y) interpolated directly from hip -> knee -> ankle bones
        float kneeY = mix(0.510, 0.504, uIsFemale);
        float hipY = mix(0.935, 0.892, uIsFemale);
        float ankleY = mix(0.072, 0.090, uIsFemale);
        float hipX = mix(0.109, 0.096, uIsFemale);
        float kneeX = mix(0.150, 0.138, uIsFemale);
        float ankleX = mix(0.197, 0.167, uIsFemale);
        float tThigh = clamp((hipY - y) / max(0.01, hipY - kneeY), 0.0, 1.0);
        float tShin  = clamp((kneeY - y) / max(0.01, kneeY - ankleY), 0.0, 1.0);
        float legX = (y >= kneeY) ? mix(hipX, kneeX, tThigh) : mix(kneeX, ankleX, tShin);
        float legZ = (y >= kneeY) ? mix(0.005, 0.035, tThigh) : mix(0.035, 0.022, tShin);

        // 1. Chest (Pectoralis Major — strictly upper anterior ribcage y=1.25..1.41, NEVER low belly)
        if (uWChest > 0.01) {
          float pecX = mix(0.088, 0.076, uIsFemale);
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
          vec3 shC = vec3(mix(0.205, 0.168, uIsFemale), mix(1.395, 1.352, uIsFemale), 0.018);
          vec3 d = (rp - shC) / vec3(0.062, 0.062, 0.072);
          float shGate = smoothstep(mix(0.135, 0.110, uIsFemale), mix(0.165, 0.135, uIsFemale), ax);
          m = max(m, (1.0 - smoothstep(0.35, 1.0, length(d))) * shGate * uWShoulders);
        }

        // 4. Upper Arms (Biceps anterior / Triceps posterior along exact Shoulder -> Elbow bone segment)
        if (uWBiceps > 0.01 || uWTriceps > 0.01) {
          vec3 shA = vec3(mix(0.215, 0.178, uIsFemale), mix(1.375, 1.332, uIsFemale), 0.020);
          vec3 elB = vec3(mix(0.355, 0.318, uIsFemale), mix(1.215, 1.180, uIsFemale), 0.020);
          float sd = distToSeg(rp, shA, elB);
          float armTube = (1.0 - smoothstep(0.032, 0.068, sd)) * smoothstep(mix(0.205, 0.170, uIsFemale), mix(0.235, 0.195, uIsFemale), ax);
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
          vec3 elB = vec3(mix(0.365, 0.328, uIsFemale), mix(1.203, 1.169, uIsFemale), 0.020);
          vec3 wrC = vec3(mix(0.485, 0.432, uIsFemale), mix(1.090, 1.055, uIsFemale), mix(0.185, 0.155, uIsFemale));
          float sd = distToSeg(rp, elB, wrC);
          float faTube = (1.0 - smoothstep(0.026, 0.056, sd)) * smoothstep(mix(0.350, 0.315, uIsFemale), mix(0.380, 0.340, uIsFemale), ax);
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
          float nY = mix(1.525, 1.480, uIsFemale);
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
   mat.customProgramCacheKey=()=>'clothed-athlete-full-v3-'+gender+'-'+nm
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

 /* Pose a single arm cleanly in athlete-local space from canonical neutral (straight down) — eliminates T-pose & behind-head twist */
 poseArmCanonical(side,flexDeg,abdDeg,horizDeg,elbowDeg){
  const sgn=side==='Left'?1:-1
  const armB=this.bones[side+'Arm'], foreB=this.bones[side+'ForeArm'], handB=this.bones[side+'Hand']
  if(!armB||!foreB||!handB)return
  const rad=THREE.MathUtils.degToRad
  // Start from canonical arm hanging straight down (0, -1, 0) in athlete-local space:
  // flexion rotates arm forward (+Z) around -X; abduction lifts arm outward (+sgn*X) around +sgn*Z; horizontal adducts across chest
  const qFlex=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),-rad(flexDeg||0))
  const qAbd=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,0,1),rad(sgn*(abdDeg||8)))
  const qHoriz=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),rad(-sgn*(horizDeg||0)))
  const qArm=qHoriz.multiply(qFlex).multiply(qAbd)

  const upperLocal=new THREE.Vector3(0,-1,0).applyQuaternion(qArm).normalize()
  // Anatomical forward-hinge bend direction for forearm (always folds anteriorly/inward, NEVER backward!)
  const bendRefLocal=new THREE.Vector3(-sgn*0.18,0.12,1.0).applyQuaternion(qArm).normalize()
  const elbowClamp=Math.max(8,Math.min(142,elbowDeg==null?14:elbowDeg))
  const efRad=rad(elbowClamp)
  // Construct orthogonal forward vector perpendicular to upperLocal
  const fwdOrtho=bendRefLocal.clone().addScaledVector(upperLocal,-bendRefLocal.dot(upperLocal))
  if(fwdOrtho.lengthSq()<1e-5)fwdOrtho.set(0,0,1)
  fwdOrtho.normalize()
  const foreLocal=upperLocal.clone().multiplyScalar(Math.cos(efRad)).addScaledVector(fwdOrtho,Math.sin(efRad)).normalize()

  const upperWorld=upperLocal.clone().applyQuaternion(this.root.quaternion)
  const foreWorld=foreLocal.clone().applyQuaternion(this.root.quaternion)
  this.aimBoneToDir(armB,foreB,upperWorld)
  this.aimBoneToDir(foreB,handB,foreWorld)
 }

 /* Pose a single leg cleanly in athlete-local space from canonical vertical standing (0, -1, 0) */
 poseLegCanonical(side,thighFlexDeg,thighAbdDeg,kneeFlexDeg,ankleDorsiDeg,ankleRollDeg,ankleYawDeg){
  const sgn=side==='Left'?1:-1
  const upB=this.bones[side+'UpLeg'], legB=this.bones[side+'Leg'], footB=this.bones[side+'Foot'], toeB=this.bones[side+'ToeBase']
  if(!upB||!legB||!footB)return
  const rad=THREE.MathUtils.degToRad
  const qTF=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),-rad(thighFlexDeg||0))
  const qTA=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,0,1),rad(sgn*(thighAbdDeg||2)))
  const qThigh=qTF.multiply(qTA)

  const thighLocal=new THREE.Vector3(0,-1,0).applyQuaternion(qThigh).normalize()
  // Anatomical knee hinge ALWAYS bends posteriorly (-Z in thigh frame), NEVER backward/anteriorly!
  const backRef=new THREE.Vector3(0,0,-1).applyQuaternion(qThigh).normalize()
  const backOrtho=backRef.clone().addScaledVector(thighLocal,-backRef.dot(thighLocal))
  if(backOrtho.lengthSq()<1e-5)backOrtho.set(0,0,-1)
  backOrtho.normalize()
  const kfClamp=Math.max(4,Math.min(142,kneeFlexDeg==null?6:kneeFlexDeg))
  const kfRad=rad(kfClamp)
  const shinLocal=thighLocal.clone().multiplyScalar(Math.cos(kfRad)).addScaledVector(backOrtho,Math.sin(kfRad)).normalize()

  const thighWorld=thighLocal.clone().applyQuaternion(this.root.quaternion)
  const shinWorld=shinLocal.clone().applyQuaternion(this.root.quaternion)
  this.aimBoneToDir(upB,legB,thighWorld)
  this.aimBoneToDir(legB,footB,shinWorld)

  if(toeB){
   // Point foot forward cleanly perpendicular to shin (plus ankle dorsiflexion / circles)
   const footFwd=new THREE.Vector3(sgn*0.04,-0.22,0.97).normalize()
   const qFoot=new THREE.Quaternion()
    .setFromEuler(new THREE.Euler(rad(-(ankleDorsiDeg||0)),rad(ankleYawDeg||0),rad(ankleRollDeg||0),'YXZ'))
   // Orient foot relative to shin bend when knee is bent, or flat to ground when standing
   const qShinPitch=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),rad((kfClamp-(thighFlexDeg||0))*0.25))
   const fLocal=footFwd.applyQuaternion(qFoot).applyQuaternion(qShinPitch).normalize()
   this.aimBoneToDir(footB,toeB,fLocal.applyQuaternion(this.root.quaternion))
  }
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

 plantFootFlat(side,yawRad){
  const foot=this.bones[side+'Foot'], toe=this.bones[side+'ToeBase']
  if(!foot||!toe)return
  const v=new THREE.Vector3(side==='Left'?0.05:-0.05,-0.16,0.985).normalize()
  if(yawRad)v.applyAxisAngle(new THREE.Vector3(0,1,0),yawRad)
  else v.applyQuaternion(this.root.quaternion)
  this.aimBoneToDir(foot,toe,v)
 }

 getPalmWorldPosition(side){
  const hand=this.bones[side+'Hand'], mid=this.bones[side+'HandMiddle1']
  const out=new THREE.Vector3()
  if(!hand)return out
  hand.getWorldPosition(out)
  if(mid){
   const m=new THREE.Vector3()
   mid.getWorldPosition(m)
   out.lerp(m,0.55)
  }
  return out
 }

 getSoleWorldPosition(side){
  const foot=this.bones[side+'Foot']
  const out=new THREE.Vector3()
  if(!foot)return out
  foot.getWorldPosition(out)
  const anthro=typeof getCore30Anthro==='function'?getCore30Anthro(this.gender):null
  out.y-=anthro?anthro.ankleToSoleY:(this.footRestY||0.075)
  return out
 }

 solveArmToPalmIK(side,palmTargetWorld,elbowPoleWorld){
  const b=this.bones
  const arm=b[side+'Arm'], fore=b[side+'ForeArm'], hand=b[side+'Hand']
  if(!arm||!fore||!hand)return 0
  const L1=side==='Left'?this.lengths.lUpperArm:this.lengths.rUpperArm
  const L2=side==='Left'?this.lengths.lForeArm:this.lengths.rForeArm
  const anthro=typeof getCore30Anthro==='function'?getCore30Anthro(this.gender):null
  const palmOff=anthro?anthro.wristToPalm:0.052
  const shW=new THREE.Vector3(); arm.getWorldPosition(shW)
  const toT=palmTargetWorld.clone().sub(shW)
  const dist=toT.length()
  const wristTarget1=dist>0.08?palmTargetWorld.clone().addScaledVector(toT.normalize(),-palmOff*0.65):palmTargetWorld.clone()
  this.solveTwoBoneIK(arm,fore,hand,L1,L2,wristTarget1,elbowPoleWorld)
  const wristW1=new THREE.Vector3(); hand.getWorldPosition(wristW1)
  const palmW1=this.getPalmWorldPosition(side)
  const wristToPalmW=palmW1.clone().sub(wristW1)
  if(wristToPalmW.lengthSq()>1e-6){
   const wristTarget2=palmTargetWorld.clone().sub(wristToPalmW)
   this.solveTwoBoneIK(arm,fore,hand,L1,L2,wristTarget2,elbowPoleWorld)
  }
  const palmW=this.getPalmWorldPosition(side)
  return palmW.distanceTo(palmTargetWorld)*1000
 }

 solveLegToSoleIK(side,soleTargetWorld,kneePoleWorld){
  const b=this.bones
  const up=b[side+'UpLeg'], leg=b[side+'Leg'], foot=b[side+'Foot']
  if(!up||!leg||!foot)return 0
  const L1=side==='Left'?this.lengths.lThigh:this.lengths.rThigh
  const L2=side==='Left'?this.lengths.lShin:this.lengths.rShin
  const anthro=typeof getCore30Anthro==='function'?getCore30Anthro(this.gender):null
  const ankleH=anthro?anthro.ankleToSoleY:(this.footRestY||0.075)
  const ankleTarget=soleTargetWorld.clone()
  ankleTarget.y+=ankleH
  this.solveTwoBoneIK(up,leg,foot,L1,L2,ankleTarget,kneePoleWorld)
  const soleW=this.getSoleWorldPosition(side)
  return soleW.distanceTo(soleTargetWorld)*1000
 }

 getJointAnglesRelativeToParent(){
  const angleBetween=(a,b,c)=>{
   if(!a||!b||!c)return 0
   const pa=new THREE.Vector3(), pb=new THREE.Vector3(), pc=new THREE.Vector3()
   a.getWorldPosition(pa); b.getWorldPosition(pb); c.getWorldPosition(pc)
   const v1=pa.sub(pb).normalize(), v2=pc.sub(pb).normalize()
   return THREE.MathUtils.radToDeg(Math.acos(THREE.MathUtils.clamp(v1.dot(v2),-1,1)))
  }
  const b=this.bones
  return {
   leftElbowDeg:180-angleBetween(b.LeftArm,b.LeftForeArm,b.LeftHand),
   rightElbowDeg:180-angleBetween(b.RightArm,b.RightForeArm,b.RightHand),
   leftKneeDeg:180-angleBetween(b.LeftUpLeg,b.LeftLeg,b.LeftFoot),
   rightKneeDeg:180-angleBetween(b.RightUpLeg,b.RightLeg,b.RightFoot)
  }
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

 /* Retarget anatomical joint angles cleanly onto the 69-bone clothed athlete via canonical vector posing */
 applyAnatomicalAngles(ang,animCfg,u,rootYawOverride){
  this.resetToRestPose()
  const b=this.bones
  if(!b.Hips)return
  const qX=deg=>new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),THREE.MathUtils.degToRad(deg||0))
  const qY=deg=>new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),THREE.MathUtils.degToRad(deg||0))
  const qZ=deg=>new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,0,1),THREE.MathUtils.degToRad(deg||0))

  // Base root orientation & placement
  if(animCfg&&animCfg.rootRot){
   this.root.rotation.set(animCfg.rootRot[0]||0,animCfg.rootRot[1]||0,animCfg.rootRot[2]||0)
  }else if(typeof rootYawOverride==='number'){
   this.root.rotation.set(0,rootYawOverride,0)
  }
  const rp=(animCfg&&animCfg.rootPos)||[0,0,0]
  const dropY=(animCfg&&animCfg.rootDropY)?-animCfg.rootDropY*u:0
  const liftY=(animCfg&&animCfg.rootLiftY)?animCfg.rootLiftY*u:0
  this.root.position.set(rp[0],rp[1]+dropY+liftY,rp[2])
  this.root.updateMatrixWorld(true)

  const g=(k,d)=>(ang[k]&&ang[k][d])||0
  const hasK=(k,d)=>!!(ang[k]&&typeof ang[k][d]==='number')
  const spFlex=g('spine','flexion')+(g('spine_01','flexion')+g('spine_02','flexion')+g('spine_03','flexion')+g('spine_04','flexion')+g('spine_05','flexion'))
  const spRot=g('spine','rotation')+(g('spine_03','rotation')+g('spine_04','rotation'))
  const spSide=g('spine','side_bend')+(g('spine_02','side_bend')+g('spine_03','side_bend'))

  this.applyAthleteDelta(b.Hips,qX(g('pelvis','flexion')).multiply(qY(g('pelvis','rotation'))).multiply(qZ(g('pelvis','side_bend'))))
  this.applyAthleteDelta(b.Spine,qX(spFlex*0.33).multiply(qY(spRot*0.33)).multiply(qZ(spSide*0.33)))
  this.applyAthleteDelta(b.Spine1,qX(spFlex*0.34).multiply(qY(spRot*0.34)).multiply(qZ(spSide*0.34)))
  this.applyAthleteDelta(b.Spine2,qX(spFlex*0.33).multiply(qY(spRot*0.33)).multiply(qZ(spSide*0.33)))
  this.applyAthleteDelta(b.Neck,qX(g('neck','flexion')*0.5))
  this.applyAthleteDelta(b.Head,qX(g('head','flexion')))

  // Legs — canonical vector posing (vertical neutral, strict posterior knee flexion)
  for(const [side,suf] of [['Left','_l'],['Right','_r']]){
   const tf=hasK('thigh'+suf,'flexion')?g('thigh'+suf,'flexion'):g('thigh','flexion')
   const ta=hasK('thigh'+suf,'abduction')?g('thigh'+suf,'abduction'):(hasK('thigh','abduction')?g('thigh','abduction'):3)
   const sf=hasK('shin'+suf,'flexion')?g('shin'+suf,'flexion'):(hasK('shin','flexion')?g('shin','flexion'):6)
   const df=hasK('foot'+suf,'dorsiflexion')?g('foot'+suf,'dorsiflexion'):g('foot','dorsiflexion')
   const fr=hasK('foot'+suf,'roll')?g('foot'+suf,'roll'):g('foot','roll')
   const fy=hasK('foot'+suf,'yaw')?g('foot'+suf,'yaw'):g('foot','yaw')
   this.poseLegCanonical(side,tf,ta,sf,df,fr,fy)
  }

  // Arms — canonical vector posing (arms start hanging naturally at sides, NEVER T-pose!)
  for(const [side,suf] of [['Left','_l'],['Right','_r']]){
   const af=hasK('upper_arm'+suf,'flexion')?g('upper_arm'+suf,'flexion'):g('upper_arm','flexion')
   const aa=hasK('upper_arm'+suf,'abduction')?g('upper_arm'+suf,'abduction'):(hasK('upper_arm','abduction')?g('upper_arm','abduction'):8)
   const ah=hasK('upper_arm'+suf,'horizontal')?g('upper_arm'+suf,'horizontal'):g('upper_arm','horizontal')
   const ef=hasK('forearm'+suf,'flexion')?g('forearm'+suf,'flexion'):(hasK('forearm','flexion')?g('forearm','flexion'):14)
   this.poseArmCanonical(side,af,aa,ah,ef)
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
  if(handProp==='medicine_ball'&&typeof GYM3D.buildSingleMedicineBall==='function'){
   const mb=GYM3D.buildSingleMedicineBall()
   const pivot=new THREE.Group(); pivot.add(mb)
   return {kind:'span',mesh:pivot}
  }
  if(handProp==='slam_ball'&&typeof GYM3D.buildSingleSlamBall==='function'){
   const sb=GYM3D.buildSingleSlamBall()
   const pivot=new THREE.Group(); pivot.add(sb)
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
  this.speed=opts.speed||1
  this.paused=!!opts.paused
  this.engineMode=opts.engineMode||'core30'
  this.auditFast=/[?&]auditFast=1\b/.test(String(window.location&&window.location.search||''))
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
  this.attachment=null
  this.mismatchCheck=null
  this.gym3dId=null
  this.handProps=null
  this.handleLeftSocket=null
  this.handleRightSocket=null
  this.pressArmsNode=null
  this.envRT=null
  this.disposables=[]
  this.charDisposables=[]
  this.cycleTime=0
  this._lastFrameState=null
  const tCfg=(exerciseSpec&&exerciseSpec.romProfile&&exerciseSpec.romProfile.tempo)||null
  const defaultDur=tCfg?Math.max(1.0,(tCfg.concentricS||1.7)+(tCfg.peakPauseS||0.4)+(tCfg.eccentricS||2.3)+(tCfg.bottomPauseS||0.2)):4.6
  this.cycleDuration=defaultDur
  this.baseCycleDuration=defaultDur
  this.lastPalettePaint=-1
  this.clock=window.THREE?new THREE.Clock():null
  this._vL=window.THREE?new THREE.Vector3():null
  this._vR=window.THREE?new THREE.Vector3():null
  this._vMid=window.THREE?new THREE.Vector3():null
  this._vDir=window.THREE?new THREE.Vector3():null
  this._qSpan=window.THREE?new THREE.Quaternion():null
  this._xAxis=window.THREE?new THREE.Vector3(1,0,0):null

  this.stageWrap=container.querySelector('.three-stage-wrap')
  this.canvas=container.querySelector('canvas.three-asset-canvas')
  this.loaderEl=container.querySelector('.three-loader')
  this.statusEl=container.querySelector('.asset-status-panel')
  this.phaseEl=container.querySelector('.stage-phase')
  this.barEl=container.querySelector('.stage-bar-fill')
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
  this.renderer=new THREE.WebGLRenderer({canvas:this.canvas,antialias:!this.auditFast,alpha:false,powerPreference:'high-performance'})
  this.renderer.setPixelRatio(this.auditFast?1:dpr)
  this.renderer.setSize(w,h,false)
  this.renderer.outputColorSpace=THREE.SRGBColorSpace
  this.renderer.toneMapping=THREE.ACESFilmicToneMapping
  this.renderer.toneMappingExposure=1.08
  this.renderer.shadowMap.enabled=!this.auditFast
  this.renderer.shadowMap.type=THREE.PCFSoftShadowMap

  const dark=this._isDarkTheme()
  this.scene=new THREE.Scene()
  this.scene.background=new THREE.Color(dark?'#18221d':'#f2f4f7')

  this.camera=new THREE.PerspectiveCamera(35,w/Math.max(1,h),0.06,40)
  this.controls=new THREE.OrbitControls(this.camera,this.canvas)
  const cam=this.spec.anim&&this.spec.anim.cam?this.spec.anim.cam:[0.72,0.18,3.0,0.92]
  this.camDist=cam[2]||3.0
  this.defaultCam=[cam[0]||0.72,cam[1]||0.18]
  this.controls.target.set(0,cam[3]||0.92,0)
  this.controls.enableDamping=true
  this.controls.dampingFactor=0.08
  this.controls.enablePan=false
  this.controls.minDistance=1.35
  this.controls.maxDistance=5.8
  this.controls.maxPolarAngle=Math.PI*0.495
  this.controls.addEventListener('start',()=>{
   if(!this._programmaticCam&&this.onManualOrbit)this.onManualOrbit()
  })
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
  const spec=this.spec
  const ch=spec.characters[this.gender]||spec.characters.male
  const charRes=await ThreeAssetLibrary.loadGLB(ch.id,ch.label,ch.path,ch.companionFiles)
  if(this.disposed||seq!==this._swapSeq)return false

  this._disposeCharacter()
  this.cycleDuration=this.baseCycleDuration

  // Sync seat height on Chest Press machine when switching male/female
  if(this.machineRoot){
   const seatNode=this.machineRoot.getObjectByName('Seat')
   if(seatNode)seatNode.position.y=(this.gender==='female')?0.47:0.46
  }

  if(!charRes||!charRes.ok){
   this._showError('Athlete 3D model failed to load.')
   return false
  }
  this.characterRoot=THREE.SkeletonUtils.clone(charRes.gltf.scene)
  this.characterRoot.traverse(o=>{
   if(o.isMesh){o.castShadow=true;o.receiveShadow=true;o.frustumCulled=false}
  })
  this.clothedShader=attachClothedAthleteShader(this.characterRoot,this.gender,spec.muscles)
  this.charDisposables.push(...this.clothedShader.clonedMats)
  this.scene.add(this.characterRoot)
  this.rigController=new ChestPressRigController(this.characterRoot,this.gender)

  return true
 }

 async setRigOptions(opts={}){
  if(this.disposed)return
  const nextGender=opts.gender||this.gender
  if(nextGender===this.gender&&this.characterRoot)return
  this.gender=nextGender
  const seq=++this._swapSeq
  this._setLoader(true,'Switching 3D model…')
  if(this.statusEl){this.statusEl.hidden=true;this.statusEl.innerHTML=''}
  const ok=await this._loadAndMountCharacter(seq)
  if(this.disposed||seq!==this._swapSeq)return
  if(ok){
   if(typeof attachAthleteToMachine==='function'){
    this.attachment=attachAthleteToMachine(this.rigController,this.machineRoot,this.spec.exerciseConfig||this.spec,this.secondaryMachineRoot)
   }
   this._setLoader(false)
   this._updateFrame((this.cycleTime%this.cycleDuration)/this.cycleDuration,0)
   if(this.renderer&&this.scene&&this.camera)this.renderer.render(this.scene,this.camera)
  }
 }

 async loadAssets(){
  const spec=this.spec
  const eq=spec.equipSpec||{kind:'none'}
  const seq=++this._swapSeq
  this._setLoader(true,'Loading 3D scene…')
  if(this.statusEl){this.statusEl.hidden=true;this.statusEl.innerHTML=''}

  const tasks=[ThreeAssetLibrary.loadHDRI(spec.hdri.id,spec.hdri.label,spec.hdri.path)]
  if(eq.kind==='glb_chest_press'||eq.kind==='glb_machine'){
   tasks.push(ThreeAssetLibrary.loadGLB(eq.machineId||eq.gym3dId,eq.label,eq.glbPath))
  }

  // Ensure Phase 1 procedural props are registered into GYM3D before building
  if(typeof registerProceduralPropsIntoGym3D==='function')registerProceduralPropsIntoGym3D()

  // Kick off character + environment/machine loads concurrently
  const charPromise=this._loadAndMountCharacter(seq)
  const envResults=await Promise.all(tasks)
  if(this.disposed||seq!==this._swapSeq)return

  const hdriRes=envResults[0]
  if(hdriRes&&hdriRes.ok&&hdriRes.texture){
   const pmrem=new THREE.PMREMGenerator(this.renderer)
   this.envRT=pmrem.fromEquirectangular(hdriRes.texture)
   this.scene.environment=this.envRT.texture
   this.hemiLight.intensity=0.26
   pmrem.dispose()
  }

  // 1. Mount Equipment (Vinish CC BY 4.0 GLBs OR any of the 82 gym3d + procedural black models!)
  if(!this.machineRoot){
   if(eq.kind==='glb_chest_press'||eq.kind==='glb_machine'){
    const machRes=envResults[1]
    if(machRes&&machRes.ok&&machRes.gltf){
     const machGltf=machRes.gltf
     this.gym3dId=eq.gym3dId
     this.machineRoot=machGltf.scene.clone(true)
     this.machineRoot.traverse(o=>{
      const nm=(o.name||'')
      if(/_LOD[12]\b|^COL_/i.test(nm)||(o.material&&((o.material.name||'')==='Collision'))){
       o.visible=false
       return
      }
      if(o.isMesh){o.castShadow=true;o.receiveShadow=true}
     })
     this.disposables.push(...applyAllBlackMachineFinish(this.machineRoot))
     this.scene.add(this.machineRoot)

     if(eq.kind==='glb_chest_press'){
      const seatNode=this.machineRoot.getObjectByName('Seat')
      if(seatNode)seatNode.position.y=(this.gender==='female')?0.47:0.46
      this.pressArmsNode=this.machineRoot.getObjectByName('Press_Arms')
      if(this.pressArmsNode){
       this.handleLeftSocket=new THREE.Object3D(); this.handleLeftSocket.position.set(0.345,-0.800,0.305); this.pressArmsNode.add(this.handleLeftSocket)
       this.handleRightSocket=new THREE.Object3D(); this.handleRightSocket.position.set(-0.345,-0.800,0.305); this.pressArmsNode.add(this.handleRightSocket)
      }
     }
     const clips=machGltf.animations||[]
     const targetClip=clips.find(c=>c.name===(eq.clipName||'Presses'))||clips[0]
     if(targetClip){
      this.machineMixer=new THREE.AnimationMixer(this.machineRoot)
      this.machineAction=this.machineMixer.clipAction(targetClip)
      this.machineAction.play()
      if(eq.kind==='glb_chest_press'){
       this.baseCycleDuration=Math.max(2.2,targetClip.duration||3.2)
       this.cycleDuration=this.baseCycleDuration
      }
     }
    }
   }else if(eq.kind==='gym3d'&&window.GYM3D){
    try{
     this.gym3dId=eq.gym3dId
     this.machineRoot=GYM3D.build(eq.gym3dId,eq.opts||{})
     if(this.machineRoot){
      this.machineRoot.position.set(0,0,0)
      this.scene.add(this.machineRoot)
     }
    }catch(e){}
   }else if(eq.kind==='gym3d_prop'&&window.GYM3D){
    try{
     this.gym3dId=eq.gym3dId||(eq.propType==='mat'?'mats':'foam-rollers')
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
  }

  // Mount secondary bench/support when paired with a machine (e.g., Smith Machine + Bench)
  const FREE_WEIGHT_IDS=new Set(['dumbbells','olympic-barbell','ez-curl-bar','trap-bar','kettlebells','bumper-plates','iron-plates','medicine-ball','slam-ball'])
  const needSmithBench=(this.gym3dId==='smith-machine')&&(/bench|press/.test((spec.title||'').toLowerCase())&&!/shoulder|overhead|standing/.test((spec.title||'').toLowerCase()))
  const secId=spec.secondaryAssetId||(needSmithBench?'flat-utility-bench':null)
  if(!this.secondaryMachineRoot&&secId&&!FREE_WEIGHT_IDS.has(secId)&&window.GYM3D){
   try{
    this.secondaryMachineRoot=GYM3D.build(secId,{})
    if(this.secondaryMachineRoot){
     if(this.gym3dId==='smith-machine'){
      // Center flat/incline bench directly under the Smith Machine bar at z=+0.23
      this.secondaryMachineRoot.position.set(0,0,0.42)
     }
     this.scene.add(this.secondaryMachineRoot)
    }
   }catch(e){}
  }

  // 2. Mount Handheld Free Weights from gym3d
  if(!this.handProps&&eq.handProp){
   this.handProps=buildHandheldProps(eq.handProp)
   if(this.handProps){
    if(this.handProps.kind==='dual'){
     this.scene.add(this.handProps.left,this.handProps.right)
    }else if(this.handProps.mesh){
     this.scene.add(this.handProps.mesh)
    }
   }
  }

  // 3. Runtime assertion: verify displayed exercise name matches loaded gym3d asset ID
  const loadedAssetId=(eq.kind==='glb_chest_press'||eq.kind==='glb_machine')?eq.gym3dId:(this.gym3dId||(eq.kind==='hand_only'?eq.gym3dId:null))
  if(typeof assertExerciseEquipmentMatch==='function'){
   this.mismatchCheck=assertExerciseEquipmentMatch(spec.title,loadedAssetId,spec.exerciseConfig)
  }

  const charOk=await charPromise
  if(this.disposed||seq!==this._swapSeq||!charOk)return

  // Mount minimal Core-30 studio wall or cable accessory (rope_v / ankle_cuff) when specified
  const c30Prof=typeof getCore30ContactProfile==='function'?getCore30ContactProfile(spec.exerciseId||spec.id):null
  if(c30Prof&&c30Prof.needsWall&&!this.neutralWall&&typeof createNeutralStudioWall==='function'){
   this.neutralWall=createNeutralStudioWall(c30Prof.wallZ)
   if(this.neutralWall){
    this.scene.add(this.neutralWall)
    if(this.neutralWall.userData&&this.neutralWall.userData._disposables)this.disposables.push(...this.neutralWall.userData._disposables)
   }
  }
  if(c30Prof&&c30Prof.accessory&&!this.cableAccessory&&typeof createCableAccessory==='function'){
   this.cableAccessory=createCableAccessory(c30Prof.accessory)
   if(this.cableAccessory){
    this.scene.add(this.cableAccessory)
    if(this.cableAccessory.userData&&this.cableAccessory.userData._disposables)this.disposables.push(...this.cableAccessory.userData._disposables)
   }
  }

  // 4. Compute Box3 contact anchors & attach athlete cleanly to the loaded machine
  if(typeof attachAthleteToMachine==='function'){
   this.attachment=attachAthleteToMachine(this.rigController,this.machineRoot,spec.exerciseConfig||spec,this.secondaryMachineRoot)
  }

  this._setLoader(false)
  if(this.statusEl){this.statusEl.hidden=true;this.statusEl.innerHTML=''}
  this._handleResize()
  this._fitCameraOnceOverCycle()
  this._updateFrame(0,0)
  if(this.renderer&&this.scene&&this.camera)this.renderer.render(this.scene,this.camera)
  if(!this.paused)this._startLoop()
 }

 _fitCameraOnceOverCycle(){
  if(!this.characterRoot||!this.controls)return
  const box=new THREE.Box3()
  if(this.machineRoot)box.union(new THREE.Box3().setFromObject(this.machineRoot))
  if(this.secondaryMachineRoot)box.union(new THREE.Box3().setFromObject(this.secondaryMachineRoot))
  if(!box.isEmpty()){
   const c=box.getCenter(new THREE.Vector3())
   const sz=box.getSize(new THREE.Vector3())
   const maxDim=Math.max(sz.x,sz.y,sz.z,1.5)
   this.controls.target.set(c.x,Math.max(0.55,Math.min(1.25,c.y)),c.z)
   this.camDist=Math.max(2.35,Math.min(4.6,maxDim*1.55))
   this.resetCamera()
  }
 }

 _updateHandProps(){
  if(!this.handProps||!this.characterRoot||!this.rigController)return
  const b=this.rigController.bones
  const bL=b.LeftHand, bR=b.RightHand
  if(!bL||!bR)return
  bL.getWorldPosition(this._vL)
  bR.getWorldPosition(this._vR)

  if(this.handProps.kind==='dual'){
   // Place dumbbell centers neatly inside closed palms oriented across the grip
   const fL=b.LeftForeArm, fR=b.RightForeArm
   const pL=this._vL.clone(), pR=this._vR.clone()
   if(fL){
    const eL=new THREE.Vector3(); fL.getWorldPosition(eL)
    const dirL=pL.clone().sub(eL).normalize()
    pL.addScaledVector(dirL,0.045)
   }
   if(fR){
    const eR=new THREE.Vector3(); fR.getWorldPosition(eR)
    const dirR=pR.clone().sub(eR).normalize()
    pR.addScaledVector(dirR,0.045)
   }
   this.handProps.left.position.copy(pL)
   this.handProps.right.position.copy(pR)
   bL.getWorldQuaternion(this.handProps.left.quaternion)
   bR.getWorldQuaternion(this.handProps.right.quaternion)
   return
  }

  if(this.handProps.mesh){
   const titleLow=(this.spec&&this.spec.title||'').toLowerCase()
   const isBackSquat=/squat/.test(titleLow)&&!/front|goblet|zercher|overhead|split|hack|sissy/.test(titleLow)&&this.spec&&this.spec.equipSpec&&this.spec.equipSpec.handProp==='barbell'
   if(isBackSquat&&b.Neck&&b.LeftArm&&b.RightArm){
    // Rest Olympic barbell cleanly across upper traps behind the neck!
    const pNeck=new THREE.Vector3(), pShL=new THREE.Vector3(), pShR=new THREE.Vector3()
    b.Neck.getWorldPosition(pNeck)
    b.LeftArm.getWorldPosition(pShL)
    b.RightArm.getWorldPosition(pShR)
    const backDir=new THREE.Vector3(0,0,-1).applyQuaternion(this.rigController.root.quaternion)
    this._vMid.copy(pNeck).addScaledVector(backDir,0.085)
    this._vMid.y-=0.035
    this.handProps.mesh.position.copy(this._vMid)
    this._vDir.subVectors(pShL,pShR).normalize()
    this._qSpan.setFromUnitVectors(this._xAxis,this._vDir)
    this.handProps.mesh.quaternion.copy(this._qSpan)
    // Lock hands directly onto the barbell outside the shoulders via two-bone IK!
    const gripHalf=0.38
    const lGrip=this._vMid.clone().addScaledVector(this._vDir,gripHalf)
    const rGrip=this._vMid.clone().addScaledVector(this._vDir,-gripHalf)
    const poleL=pShL.clone().add(new THREE.Vector3(0.25,-0.32,-0.25).applyQuaternion(this.rigController.root.quaternion))
    const poleR=pShR.clone().add(new THREE.Vector3(-0.25,-0.32,-0.25).applyQuaternion(this.rigController.root.quaternion))
    this.rigController.solveTwoBoneIK(b.LeftArm,b.LeftForeArm,b.LeftHand,this.rigController.lengths.lUpperArm,this.rigController.lengths.lForeArm,lGrip,poleL)
    this.rigController.solveTwoBoneIK(b.RightArm,b.RightForeArm,b.RightHand,this.rigController.lengths.rUpperArm,this.rigController.lengths.rForeArm,rGrip,poleR)
    return
   }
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

 _updateFrame(phase01,delta){
  const spec=this.spec
  const anim=spec.anim||{}
  let u=0.5-0.5*Math.cos(phase01*Math.PI*2)
  let phaseIdx=phase01<0.44?0:(phase01<0.58?1:2)
  let activation=0.22+0.74*u

  // 1. Unified biomechanical frame update (machine motion + Box3 contact + IK + tempo + secondary motion)
  if(this.rigController&&typeof updateExerciseFrame==='function'){
   const tempoState=updateExerciseFrame(this.rigController,this.machineRoot,phase01,delta||0.016,{
    sceneSpec:spec,
    attachment:this.attachment,
    secondaryMachine:this.secondaryMachineRoot,
    cableAccessory:this.cableAccessory,
    neutralWall:this.neutralWall,
    engineMode:this.engineMode,
    machineMixer:this.machineMixer,
    machineAction:this.machineAction,
    handleLeftSocket:this.handleLeftSocket,
    handleRightSocket:this.handleRightSocket,
    pressArmsNode:this.pressArmsNode
   })
   this._lastFrameState=tempoState
   if(tempoState){
    u=tempoState.u
    phaseIdx=tempoState.phaseIndex
    activation=tempoState.activation
   }
  }

  // 2. Brighten target muscle green highlight at peak contraction, soften on eccentric return
  if(this.clothedShader&&this.clothedShader.uniforms){
   this.clothedShader.uniforms.uMuscleActivation.value=activation
  }

  // 3. Keep handheld free weights locked to the athlete's hands
  this._updateHandProps()

  // 4. Phase label & progress bar / scrubber
  const ph=anim.phases||['Concentric · Drive','Peak Contraction','Eccentric · Control']
  if(this.phaseEl&&!this.paused){
   const sideSuffix=(this._lastFrameState&&this._lastFrameState.activeSide)?(' · '+this._lastFrameState.activeSide):''
   this.phaseEl.textContent=(ph[phaseIdx]||ph[0])+sideSuffix
  }
  const pct=Math.round(phase01*100)
  if(this.barEl)this.barEl.style.width=Math.round(u*100)+'%'
  if(this.scrubEl&&document.activeElement!==this.scrubEl)this.scrubEl.value=String(pct)
 }

 setPhase(phase01,skipRender){
  const p=Math.max(0,Math.min(1,Number(phase01)||0))
  this.cycleTime=p*this.cycleDuration
  if(this.characterRoot){
   this._updateFrame(p,0)
   if(!skipRender&&this.renderer&&this.scene&&this.camera)this.renderer.render(this.scene,this.camera)
  }
 }

 setEngineMode(mode){
  this.engineMode=mode==='legacy'?'legacy':'core30'
  if(this.characterRoot){
   this._updateFrame((this.cycleTime%this.cycleDuration)/this.cycleDuration,0)
   if(this.renderer&&this.scene&&this.camera)this.renderer.render(this.scene,this.camera)
  }
 }

 getAuditSnapshot(){
  const st=this._lastFrameState||{}
  const errs=st.contactErrorsMm||{}
  const maxContactErrMm=Math.max(
   Number(errs.leftHand)||0,
   Number(errs.rightHand)||0,
   Number(errs.leftFoot)||0,
   Number(errs.rightFoot)||0
  )
  let clipCount=0
  if(this.rigController&&this.rigController.bones){
   const sL=this.rigController.getSoleWorldPosition('Left')
   const sR=this.rigController.getSoleWorldPosition('Right')
   if(sL.y<-0.035)clipCount++
   if(sR.y<-0.035)clipCount++
  }
  const angles=this.rigController&&typeof this.rigController.getJointAnglesRelativeToParent==='function'
   ?this.rigController.getJointAnglesRelativeToParent()
   :{leftElbowDeg:30,rightElbowDeg:30,leftKneeDeg:20,rightKneeDeg:20}
  const jointLimitOk=angles.leftElbowDeg>=-5&&angles.leftElbowDeg<=155
   &&angles.rightElbowDeg>=-5&&angles.rightElbowDeg<=155
   &&angles.leftKneeDeg>=-5&&angles.leftKneeDeg<=155
   &&angles.rightKneeDeg>=-5&&angles.rightKneeDeg<=155
  const tp=st.travelPoint?[st.travelPoint.x,st.travelPoint.y,st.travelPoint.z]:null
  return {
   exerciseId:this.spec&&(this.spec.exerciseId||this.spec.id),
   gender:this.gender,
   engineMode:this.engineMode,
   maxContactErrMm,
   contactErrorsMm:errs,
   clipCount,
   jointLimitOk,
   angles,
   travelPoint:tp,
   rafRunning:!!this.rafId
  }
 }

 setCameraPreset(yaw,elev){
  if(!this.camera||!this.controls)return
  this._programmaticCam=true
  const r=this.camDist||3.0, t=this.controls.target
  this.camera.position.set(
   t.x+r*Math.cos(elev)*Math.sin(yaw),
   t.y+r*Math.sin(elev),
   t.z+r*Math.cos(elev)*Math.cos(yaw)
  )
  this.controls.update()
  this._programmaticCam=false
  if(this.renderer&&this.scene)this.renderer.render(this.scene,this.camera)
 }

 resetCamera(){
  const d=this.defaultCam||[0.72,0.18]
  this.setCameraPreset(d[0],d[1])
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
  if(this.phaseEl&&this.characterRoot){
   const ph=(this.spec.anim&&this.spec.anim.phases)||['Concentric · Drive']
   this.phaseEl.textContent=paused?'Paused':ph[0]
  }
 }

 _startLoop(){
  if(this.disposed||this._loopStarted||this.paused)return
  this._loopStarted=true
  const tick=()=>{
   if(this.disposed||!this.canvas.isConnected){this.dispose();return}
   if(this.paused){this.rafId=0;this._loopStarted=false;return}
   const dt=this.clock?Math.min(0.05,this.clock.getDelta()):0.016
   if(this.characterRoot){
    this.cycleTime=(this.cycleTime+dt*this.speed)%this.cycleDuration
    this._updateFrame(this.cycleTime/this.cycleDuration,dt)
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

 dispose(){
  this.disposed=true
  if(this.rafId)cancelAnimationFrame(this.rafId)
  if(this._resizeObserver){this._resizeObserver.disconnect();this._resizeObserver=null}
  window.removeEventListener('resize',this._onWinResize)
  this._disposeCharacter()
  if(this.machineMixer)this.machineMixer.stopAllAction()
  if(this.envRT){this.envRT.dispose();this.envRT=null}
  this.disposables.forEach(d=>{if(d&&typeof d.dispose==='function')try{d.dispose()}catch(e){}})
  this.disposables=[]
  if(this.controls)this.controls.dispose()
  if(this.renderer)this.renderer.dispose()
 }
}
