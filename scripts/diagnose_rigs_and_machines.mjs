#!/usr/bin/env node
import http from 'http'
import fs from 'fs'
import path from 'path'
import { createRequire } from 'module'

const require = createRequire(import.meta.url)
const { chromium } = require('/tmp/pw-audit/node_modules/playwright')

const ASSETS_DIR = path.resolve('app/src/main/assets')
const OUT_DIR = path.resolve('review/core30')
fs.mkdirSync(OUT_DIR, { recursive: true })

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.gltf': 'model/gltf+json',
  '.glb': 'model/gltf-binary',
  '.bin': 'application/octet-stream',
  '.hdr': 'application/octet-stream'
}

const server = http.createServer((req, res) => {
  const urlPath = decodeURIComponent((req.url || '/').split('?')[0])
  if (urlPath === '/') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })
    res.end(`<!doctype html><html><body>
      <script src="/assets/vendor/three_bundle.js"></script>
      <script src="/assets/vendor/gym3d_bundle.js"></script>
      <script src="/assets/gym3d_procedural_props.js"></script>
      <script>if (window.registerProceduralPropsIntoGym3D) window.registerProceduralPropsIntoGym3D()</script>
    </body></html>`)
    return
  }
  if (urlPath.startsWith('/assets/')) {
    const full = path.join(ASSETS_DIR, urlPath.slice('/assets/'.length))
    if (!full.startsWith(ASSETS_DIR) || !fs.existsSync(full) || fs.statSync(full).isDirectory()) {
      res.writeHead(404); res.end('404'); return
    }
    const ext = path.extname(full).toLowerCase()
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' })
    fs.createReadStream(full).pipe(res)
    return
  }
  res.writeHead(404); res.end('404')
})

await new Promise(r => server.listen(0, '127.0.0.1', r))
const port = server.address().port
const browser = await chromium.launch({
  headless: true,
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist', '--no-sandbox']
})
const page = await browser.newPage()
await page.goto(`http://127.0.0.1:${port}/`, { waitUntil: 'networkidle' })

const report = await page.evaluate(async () => {
  const loader = new THREE.GLTFLoader()
  const round = n => Math.round(n * 10000) / 10000
  const v3 = v => [round(v.x), round(v.y), round(v.z)]
  const boxObj = b => b && !b.isEmpty() ? {
    min: v3(b.min), max: v3(b.max),
    center: v3(b.getCenter(new THREE.Vector3())),
    size: v3(b.getSize(new THREE.Vector3()))
  } : null

  // 1. Diagnose male & female rigs
  const rigs = {}
  for (const [gender, rel] of [
    ['male', '/assets/3d/characters/athlete_male.gltf'],
    ['female', '/assets/3d/characters/athlete_female.glb']
  ]) {
    const gltf = await loader.loadAsync(rel)
    gltf.scene.updateMatrixWorld(true)
    const bones = {}
    const boneList = []
    const meshes = []
    const sceneBox = new THREE.Box3().setFromObject(gltf.scene)
    gltf.scene.traverse(o => {
      if (o.isBone) {
        const wp = new THREE.Vector3()
        o.getWorldPosition(wp)
        bones[o.name] = { wp, obj: o }
        boneList.push({
          name: o.name,
          parent: o.parent ? o.parent.name : null,
          worldPos: v3(wp),
          localPos: v3(o.position),
          localQuat: [round(o.quaternion.x), round(o.quaternion.y), round(o.quaternion.z), round(o.quaternion.w)]
        })
      }
      if (o.isMesh) {
        const geo = o.geometry
        const pos = geo.attributes.position
        const skinIdx = geo.attributes.skinIndex
        const skinW = geo.attributes.skinWeight
        let maxWeightSumErr = 0, zeroWeightVerts = 0
        if (skinW) {
          for (let i = 0; i < skinW.count; i++) {
            const s = skinW.getX(i) + skinW.getY(i) + skinW.getZ(i) + skinW.getW(i)
            if (s < 0.01) zeroWeightVerts++
            const e = Math.abs(s - 1.0)
            if (e > maxWeightSumErr) maxWeightSumErr = e
          }
        }
        const mats = (Array.isArray(o.material) ? o.material : [o.material]).map(m => m && m.name)
        meshes.push({
          name: o.name,
          isSkinned: !!o.isSkinnedMesh,
          vertices: pos ? pos.count : 0,
          triangles: geo.index ? geo.index.count / 3 : (pos ? pos.count / 3 : 0),
          materials: mats,
          hasNormals: !!geo.attributes.normal,
          hasUV: !!geo.attributes.uv,
          zeroWeightVerts,
          maxWeightSumErr: round(maxWeightSumErr)
        })
      }
    })
    const dist = (a, b) => bones[a] && bones[b] ? round(bones[a].wp.distanceTo(bones[b].wp)) : null
    const keyBones = [
      'Hips', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head',
      'LeftShoulder', 'LeftArm', 'LeftForeArm', 'LeftHand', 'LeftHandMiddle1', 'LeftHandMiddle2',
      'RightShoulder', 'RightArm', 'RightForeArm', 'RightHand', 'RightHandMiddle1', 'RightHandMiddle2',
      'LeftUpLeg', 'LeftLeg', 'LeftFoot', 'LeftToeBase',
      'RightUpLeg', 'RightLeg', 'RightFoot', 'RightToeBase'
    ]
    const landmarks = {}
    for (const k of keyBones) if (bones[k]) landmarks[k] = v3(bones[k].wp)

    // Estimate palm center (midpoint between Hand and HandMiddle1) and sole bottom (sceneBox.min.y)
    const lPalm = bones.LeftHand && bones.LeftHandMiddle1
      ? bones.LeftHand.wp.clone().lerp(bones.LeftHandMiddle1.wp, 0.5)
      : null
    const rPalm = bones.RightHand && bones.RightHandMiddle1
      ? bones.RightHand.wp.clone().lerp(bones.RightHandMiddle1.wp, 0.5)
      : null

    rigs[gender] = {
      boneCount: boneList.length,
      animationClips: (gltf.animations || []).map(c => ({ name: c.name, duration: round(c.duration), tracks: c.tracks.length })),
      sceneBounds: boxObj(sceneBox),
      meshes,
      landmarks,
      measurements: {
        height: round(sceneBox.max.y - sceneBox.min.y),
        soleBottomY: round(sceneBox.min.y),
        ankleToSoleY: bones.LeftFoot ? round(bones.LeftFoot.wp.y - sceneBox.min.y) : null,
        wristToPalmDist: bones.LeftHand && lPalm ? round(bones.LeftHand.wp.distanceTo(lPalm)) : null,
        leftPalmWorld: lPalm ? v3(lPalm) : null,
        rightPalmWorld: rPalm ? v3(rPalm) : null,
        lUpperArm: dist('LeftArm', 'LeftForeArm'),
        lForeArm: dist('LeftForeArm', 'LeftHand'),
        rUpperArm: dist('RightArm', 'RightForeArm'),
        rForeArm: dist('RightForeArm', 'RightHand'),
        lThigh: dist('LeftUpLeg', 'LeftLeg'),
        lShin: dist('LeftLeg', 'LeftFoot'),
        rThigh: dist('RightUpLeg', 'RightLeg'),
        rShin: dist('RightLeg', 'RightFoot'),
        shoulderWidth: dist('LeftArm', 'RightArm'),
        hipWidth: dist('LeftUpLeg', 'RightUpLeg'),
        torsoHipsToShoulders: bones.Hips && bones.LeftArm ? round(bones.LeftArm.wp.y - bones.Hips.wp.y) : null
      }
    }
  }

  // 2. Inspect ALL 18 Core-30 machines
  const gym3dList = [
    { id: 'iso-incline-press', ctrl: 'press' },
    { id: 'cable-crossover', ctrl: 'pull' },
    { id: 'shoulder-press', ctrl: 'press' },
    { id: 'cable-column', ctrl: 'pull' },
    { id: 'lat-pulldown', ctrl: 'pull' },
    { id: 'iso-row', ctrl: 'pull' },
    { id: 'landmine', ctrl: 'pitch', opts: { yaw: 0, pitch: 28, barbell: 'mens20', load: '2x25' } },
    { id: 'biceps-curl', ctrl: 'curl' },
    { id: 'triceps-extension', ctrl: 'extend' },
    { id: 'smith-machine', ctrl: 'barHeight' },
    { id: 'flat-utility-bench', ctrl: null },
    { id: 'leg-press-45', ctrl: 'sledTravel' },
    { id: 'leg-extension', ctrl: 'extension' },
    { id: 'seated-leg-curl', ctrl: 'curl' },
    { id: 'lying-leg-curl', ctrl: 'curl' },
    { id: 'ab-crunch', ctrl: 'crunch' },
    { id: 'rower', ctrl: 'stroke' },
    { id: 'treadmill', ctrl: 'beltPhase' }
  ]

  const machines = {}
  for (const item of gym3dList) {
    const obj = GYM3D.build(item.id, item.opts || {})
    obj.updateMatrixWorld(true)
    const rawBox = new THREE.Box3().setFromObject(obj)
    if (!rawBox.isEmpty() && Math.abs(rawBox.min.y) > 0.005) {
      obj.position.y -= rawBox.min.y
      obj.updateMatrixWorld(true)
    }
    if (obj.userData && typeof obj.userData.setHandles === 'function') {
      try { obj.userData.setHandles('open', { animate: false }) } catch (e) {}
    }
    const controls = obj.userData ? Object.keys(obj.userData).filter(k => typeof obj.userData[k] === 'function') : []
    const meta = GYM3D.getMetadata ? GYM3D.getMetadata(item.id) : null

    const sampleMeshes = () => {
      obj.updateMatrixWorld(true)
      const list = {}
      obj.traverse(o => {
        if (!o.isMesh || o.visible === false) return
        const nm = o.name || (o.parent && o.parent.name) || ''
        if (/seat|back|pad|bench|roller|grip|handle|bar|knurl|foam|foot|sled|pedal|deck|belt|platform|cable|arm|sleeve|plate|pivot|carriage|pulley|thigh|chest|head|shoulder/i.test(nm)) {
          const b = new THREE.Box3().setFromObject(o)
          const key = nm
          if (!list[key]) list[key] = boxObj(b)
        }
      })
      return list
    }

    const states = {}
    const setCtrl = v => {
      if (item.id === 'cable-column') {
        if (obj.userData.setCarriageHeight) obj.userData.setCarriageHeight(v.ch)
        if (obj.userData.setPull) obj.userData.setPull(v.pull)
        if (obj.userData.setPullPitch) obj.userData.setPullPitch(v.pitch)
        if (obj.userData.setPullYaw) obj.userData.setPullYaw(v.yaw || 0)
      } else if (item.id === 'landmine') {
        if (obj.userData.setPitch) obj.userData.setPitch(v)
        else if (GYM3D.setMotion) GYM3D.setMotion(obj, item.id, v)
      } else if (item.ctrl) {
        const fn = 'set' + item.ctrl.charAt(0).toUpperCase() + item.ctrl.slice(1)
        if (obj.userData && typeof obj.userData[fn] === 'function') obj.userData[fn](v)
        else if (GYM3D.setMotion) GYM3D.setMotion(obj, item.id, v)
      }
    }

    if (item.id === 'cable-column') {
      for (const [label, cfg] of [
        ['low_0', { ch: 0.08, pull: 0.2, pitch: 20, yaw: 0 }],
        ['low_1', { ch: 0.08, pull: 0.6, pitch: 55, yaw: 0 }],
        ['high_0', { ch: 0.88, pull: 0.2, pitch: -20, yaw: 0 }],
        ['high_1', { ch: 0.88, pull: 0.6, pitch: -55, yaw: 0 }],
        ['face_0', { ch: 0.72, pull: 0.25, pitch: -5, yaw: 0 }],
        ['face_1', { ch: 0.72, pull: 0.65, pitch: 0, yaw: 0 }]
      ]) {
        setCtrl(cfg)
        states[label] = sampleMeshes()
      }
    } else if (item.id === 'landmine') {
      for (const [label, val] of [['p15', 15], ['p30', 30], ['p48', 48]]) {
        setCtrl(val)
        states[label] = sampleMeshes()
      }
    } else {
      for (const val of [0, 0.5, 1]) {
        if (item.ctrl) setCtrl(val)
        states['u_' + val] = sampleMeshes()
      }
    }

    machines[item.id] = {
      bounds: boxObj(new THREE.Box3().setFromObject(obj)),
      controls,
      metaControls: meta && meta.controls ? meta.controls : null,
      states
    }
  }

  // Also inspect Vinish GLB machines (chest-press, exercise-bike, cross-trainer)
  for (const [id, rel, clipName] of [
    ['chest-press-glb', '/assets/3d/machines/chest-press.glb', 'Presses'],
    ['exercise-bike-glb', '/assets/3d/machines/exercise-bike.glb', 'Pedals'],
    ['cross-trainer-glb', '/assets/3d/machines/cross-trainer.glb', 'Strides']
  ]) {
    const gltf = await loader.loadAsync(rel)
    const root = gltf.scene
    root.traverse(o => {
      if (/_LOD[12]\b|^COL_/i.test(o.name || '') || (o.material && o.material.name === 'Collision')) o.visible = false
    })
    root.updateMatrixWorld(true)
    const box = new THREE.Box3().setFromObject(root)
    if (id !== 'chest-press-glb' && !box.isEmpty() && Math.abs(box.min.y) > 0.005) {
      root.position.y -= box.min.y
      root.updateMatrixWorld(true)
    }
    const clips = gltf.animations || []
    const clip = clips.find(c => c.name === clipName) || clips[0]
    const mixer = clip ? new THREE.AnimationMixer(root) : null
    if (mixer && clip) mixer.clipAction(clip).play()

    const states = {}
    const times = clip ? [0, 0.25, 0.5, 0.75] : [0]
    for (const frac of times) {
      if (mixer && clip) mixer.setTime(frac * clip.duration)
      root.updateMatrixWorld(true)
      const list = {}
      root.traverse(o => {
        if (!o.isMesh || !o.visible) return
        const nm = o.name + (o.parent && o.parent.name ? ' [' + o.parent.name + ']' : '')
        if (/seat|saddle|back|handle|arm|pedal|foot|crank|press|bar/i.test(nm)) {
          list[nm] = boxObj(new THREE.Box3().setFromObject(o))
        }
      })
      states['t_' + frac] = list
    }
    machines[id] = {
      bounds: boxObj(new THREE.Box3().setFromObject(root)),
      clips: clips.map(c => ({ name: c.name, duration: round(c.duration), tracks: c.tracks.length })),
      states
    }
  }

  return { rigs, machines }
})

const outPath = path.join(OUT_DIR, 'diagnostics_rigs_machines.json')
fs.writeFileSync(outPath, JSON.stringify(report, null, 2))
console.log('Wrote diagnostics to', outPath)
console.log('MALE measurements:', JSON.stringify(report.rigs.male.measurements))
console.log('FEMALE measurements:', JSON.stringify(report.rigs.female.measurements))
console.log('MALE clips:', JSON.stringify(report.rigs.male.animationClips))
console.log('FEMALE clips:', JSON.stringify(report.rigs.female.animationClips))
console.log('Machines inspected:', Object.keys(report.machines).length)

await browser.close()
server.close()
