#!/usr/bin/env node
import http from 'http'
import fs from 'fs'
import path from 'path'
import { createRequire } from 'module'

const require = createRequire(import.meta.url)
const { chromium } = require('/tmp/pw-audit/node_modules/playwright')

const ASSETS_DIR = path.resolve('app/src/main/assets')
const OUT_DIR = path.resolve('visual_audit')
const TAG = process.argv[2] || 'baseline'
const GENDER = process.argv[3] || 'male'
if (GENDER !== 'male') throw new Error('The shipped app supports only the male athlete.')
const SHEET_FILTER = process.argv[4] ? Number(process.argv[4]) : null

fs.mkdirSync(OUT_DIR, { recursive: true })

// 20 exercises covering ALL 14 movement archetypes + key equipment & bodyweight/mobility groups
const AUDIT_EXERCISES = [
  // Sheet 1: Seated Machines & Upper Pin-Loaded
  { name: 'Seated Chest Press Machine', note: 'seated_pin_press (GLB)' },
  { name: 'Machine Seated Shoulder Press', note: 'seated_pin_press (gym3d)' },
  { name: 'Lat Pulldown Wide Grip', note: 'pulldown' },
  { name: 'Seated Row', note: 'seated_row' },
  { name: 'Ab Crunch Machine', note: 'ab_crunch_machine' },
  // Sheet 2: Lower Machines & Seated Arm Isolation
  { name: 'Leg Press', note: 'leg_press_sled' },
  { name: 'Leg Extensions', note: 'leg_extension_curl (ext)' },
  { name: 'Lying Hamstring Curl', note: 'leg_extension_curl (curl)' },
  { name: 'Dumbbell Preacher Curl', note: 'seated_arm_isolation' },
  { name: 'Bicep Cable Curl', note: 'cable_station' },
  // Sheet 3: Barbell, Smith, Dumbbell & Rack/Calisthenics
  { name: 'Barbell Back Squat', note: 'barbell_compound (rack)' },
  { name: 'Barbell Deadlift', note: 'barbell_compound (free)' },
  { name: 'Smith Machine Bench Press', note: 'smith_machine' },
  { name: 'Alternate Hammer Curl', note: 'dumbbell_kb_free' },
  { name: 'Bar Dip', note: 'rack_bar_calisthenics (dip)' },
  // Sheet 4: Pull-Up, Bodyweight/Mobility, Floor & Cardio
  { name: 'Assisted Pull Up Machine Wide Grip', note: 'rack_bar_calisthenics (pull)' },
  { name: 'Ankle Circles', note: 'bodyweight_floor (mobility)' },
  { name: 'Push Ups', note: 'bodyweight_floor (floor)' },
  { name: 'Bike', note: 'cardio_erg (Vinish GLB)' },
  { name: 'Air Bike', note: 'cardio_erg (gym3d)' }
]

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.gltf': 'model/gltf+json',
  '.glb': 'model/gltf-binary',
  '.bin': 'application/octet-stream',
  '.hdr': 'application/octet-stream',
  '.png': 'image/png',
  '.jpg': 'image/jpeg'
}

function buildHarnessHtml() {
  return `<!doctype html>
<html>
<head>
<meta charset="utf-8">
<style>
  html, body { margin:0; padding:0; background:#f2f4f7; overflow:hidden; font-family:sans-serif; }
  .three-stage-wrap { width:280px; height:280px; position:relative; }
  canvas.three-asset-canvas { width:280px; height:280px; display:block; }
  .three-loader, .asset-status-panel, .stage-phase, .stage-bar-fill, .stage-scrubber { display:none; }
</style>
</head>
<body>
<div id="host">
  <div class="three-stage-wrap">
    <canvas class="three-asset-canvas" width="280" height="280"></canvas>
    <div class="three-loader"></div>
    <div class="asset-status-panel"></div>
    <div class="stage-phase"></div>
    <div class="stage-bar-fill"></div>
    <input class="stage-scrubber" type="range" min="0" max="100" value="0" />
  </div>
</div>
<script>
  function escapeText(s){ return String(s==null?'':s) }
</script>
<script src="/assets/vendor/three_bundle.js"></script>
<script src="/assets/vendor/gym3d_bundle.js"></script>
<script src="/assets/gym3d_procedural_props.js"></script>
<script src="/assets/anim_engine.js"></script>
<script src="/assets/catalog_part1.js"></script>
<script src="/assets/catalog_part2.js"></script>
<script src="/assets/muscle_exercise_library.js"></script>
<script src="/assets/exercise_model_map.js"></script>
<script src="/assets/exercise_rig_controller.js"></script>
<script src="/assets/three_asset_pipeline_local.js"></script>
<script>
  if (typeof window.registerProceduralPropsIntoGym3D === 'function') {
    window.registerProceduralPropsIntoGym3D()
  }
  window._auditStage = null
  window._sharedRenderer = null
  window._sharedEnvRT = null

  // Reuse one WebGLRenderer + cached PMREM cubemap across all exercises so SwiftShader stays fast & stable
  const _origInitScene = ThreeAssetStage.prototype._initScene
  ThreeAssetStage.prototype._initScene = function() {
    const OrigWebGLRenderer = THREE.WebGLRenderer
    const canvas = this.canvas
    THREE.WebGLRenderer = function() {
      if (!window._sharedRenderer) {
        window._sharedRenderer = new OrigWebGLRenderer({
          canvas,
          antialias: true,
          alpha: false,
          preserveDrawingBuffer: true,
          powerPreference: 'default'
        })
      }
      return window._sharedRenderer
    }
    try {
      _origInitScene.call(this)
    } finally {
      THREE.WebGLRenderer = OrigWebGLRenderer
    }
    this.renderer.setPixelRatio(1)
    this.renderer.setSize(280, 280, false)
    this.camera.aspect = 1
    this.camera.updateProjectionMatrix()
    if (this.keyLight && this.keyLight.shadow) {
      this.keyLight.shadow.mapSize.set(512, 512)
    }
  }

  const _origDispose = ThreeAssetStage.prototype.dispose
  ThreeAssetStage.prototype.dispose = function() {
    const savedEnv = this.envRT
    this.renderer = null
    this.envRT = null
    try { _origDispose.call(this) } catch(e) {}
    if (savedEnv && !window._sharedEnvRT) window._sharedEnvRT = savedEnv
  }

  const _origPMREM = THREE.PMREMGenerator
  THREE.PMREMGenerator = class extends _origPMREM {
    fromEquirectangular(tex) {
      if (window._sharedEnvRT) return window._sharedEnvRT
      const rt = super.fromEquirectangular(tex)
      window._sharedEnvRT = rt
      return rt
    }
  }

  // Also prevent animation rAF loop from burning SwiftShader CPU while we scrub deterministically
  ThreeAssetStage.prototype._startLoop = function() {
    this._loopStarted = true
  }

  function findGuideByName(name) {
    const lower = name.toLowerCase()
    const raw = (typeof CATALOG !== 'undefined' ? CATALOG : []).find(c => (c.name || '').toLowerCase() === lower)
    if (typeof getExerciseGuide === 'function') {
      return getExerciseGuide(raw ? raw.name : name)
    }
    return {
      title: raw ? raw.name : name,
      muscle: raw ? raw.muscle : '',
      equipment: raw ? raw.equipment : '',
      rig: raw ? raw.rig : 'squat'
    }
  }

  window.loadAuditExercise = async function(name, gender) {
    if (window._auditStage) {
      window._auditStage.dispose()
      window._auditStage = null
    }
    const host = document.getElementById('host')
    const guide = findGuideByName(name)
    const spec = getThreeAssetDemoSpec(guide)
    const stage = new ThreeAssetStage(host, spec, { gender: gender || 'male', paused: true })
    window._auditStage = stage

    const t0 = performance.now()
    while (performance.now() - t0 < 25000) {
      if (stage.loaderEl && stage.loaderEl.hidden && stage.characterRoot) break
      await new Promise(r => setTimeout(r, 30))
    }
    stage.paused = true
    return {
      ok: !!stage.characterRoot,
      title: spec.title,
      archetype: spec.archetype,
      gym3dAssetId: spec.gym3dAssetId,
      matchQuality: spec.matchQuality,
      rigPreset: spec.rig,
      muscles: spec.muscles,
      facingYaw: stage.attachment ? stage.attachment.facingYaw : 0,
      useSeatLock: stage.attachment ? stage.attachment.useSeatLock : false,
      useHandleIK: stage.attachment ? stage.attachment.useHandleIK : false,
      mismatch: stage.mismatchCheck || null
    }
  }

  window.renderAuditFrame = function(phase01, angleMode) {
    const stage = window._auditStage
    if (!stage || !stage.renderer || !stage.scene || !stage.camera) return null
    stage.paused = true
    stage._updateFrame(phase01, 0)

    const box = new THREE.Box3()
    if (stage.characterRoot) box.expandByObject(stage.characterRoot)
    if (stage.machineRoot) box.expandByObject(stage.machineRoot)
    if (box.isEmpty()) box.set(new THREE.Vector3(-0.6, 0, -0.6), new THREE.Vector3(0.6, 1.8, 0.6))
    const center = box.getCenter(new THREE.Vector3())
    const size = box.getSize(new THREE.Vector3())
    const radius = Math.max(0.85, size.length() * 0.52)
    const dist = Math.max(2.35, Math.min(4.6, radius * 2.15))

    const facingYaw = (stage.attachment && typeof stage.attachment.facingYaw === 'number') ? stage.attachment.facingYaw : 0
    const az = angleMode === 'side' ? (facingYaw + Math.PI * 0.48) : (facingYaw + 0.18)
    const el = angleMode === 'side' ? 0.16 : 0.22
    const targetY = Math.max(0.45, Math.min(1.25, center.y))
    stage.controls.target.set(center.x, targetY, center.z)
    stage.camera.position.set(
      center.x + Math.sin(az) * Math.cos(el) * dist,
      targetY + Math.sin(el) * dist,
      center.z + Math.cos(az) * Math.cos(el) * dist
    )
    stage.camera.lookAt(stage.controls.target)
    stage.camera.updateMatrixWorld(true)
    stage.renderer.render(stage.scene, stage.camera)
    return stage.canvas.toDataURL('image/png')
  }
</script>
</body>
</html>`
}

const server = http.createServer((req, res) => {
  const urlPath = decodeURIComponent((req.url || '/').split('?')[0])
  if (urlPath === '/' || urlPath === '/harness.html') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })
    res.end(buildHarnessHtml())
    return
  }
  if (urlPath === '/assets/three_asset_pipeline_local.js') {
    let src = fs.readFileSync(path.join(ASSETS_DIR, 'three_asset_pipeline.js'), 'utf8')
    src = src.replace(
      "const ASSET_BASE_URL='https://appassets.androidplatform.net/assets/'",
      "const ASSET_BASE_URL='/assets/'"
    )
    res.writeHead(200, { 'Content-Type': 'application/javascript; charset=utf-8' })
    res.end(src)
    return
  }
  if (urlPath.startsWith('/assets/')) {
    const rel = urlPath.slice('/assets/'.length)
    const full = path.join(ASSETS_DIR, rel)
    if (!full.startsWith(ASSETS_DIR) || !fs.existsSync(full) || fs.statSync(full).isDirectory()) {
      res.writeHead(404)
      res.end('Not found: ' + rel)
      return
    }
    const ext = path.extname(full).toLowerCase()
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' })
    fs.createReadStream(full).pipe(res)
    return
  }
  res.writeHead(404)
  res.end('Not found')
})

await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
const port = server.address().port
const baseUrl = `http://127.0.0.1:${port}`
console.log(`Audit server running at ${baseUrl}`)

const browser = await chromium.launch({
  headless: true,
  args: [
    '--use-gl=angle',
    '--use-angle=swiftshader',
    '--enable-webgl',
    '--ignore-gpu-blocklist',
    '--no-sandbox'
  ]
})

const page = await browser.newPage({ viewport: { width: 320, height: 320 } })
const errors = []
page.on('pageerror', err => errors.push('PAGEERROR: ' + err.message))
page.on('console', msg => {
  if (msg.type() === 'error') errors.push('CONSOLE_ERR: ' + msg.text())
})

await page.goto(`${baseUrl}/harness.html`, { waitUntil: 'networkidle' })

const metadata = []
const frames = [
  { phase: 0.0, angle: 'front', label: 'Front 0.0' },
  { phase: 0.5, angle: 'front', label: 'Front 0.5' },
  { phase: 0.98, angle: 'front', label: 'Front 1.0' },
  { phase: 0.0, angle: 'side', label: 'Side 0.0' },
  { phase: 0.5, angle: 'side', label: 'Side 0.5' },
  { phase: 0.98, angle: 'side', label: 'Side 1.0' }
]

const CELL_W = 280
const CELL_H = 280
const HEADER_H = 34
const GAP = 4
const ROWS_PER_SHEET = 5
const totalSheets = Math.ceil(AUDIT_EXERCISES.length / ROWS_PER_SHEET)

for (let s = 0; s < totalSheets; s++) {
  if (SHEET_FILTER && (s + 1) !== SHEET_FILTER) continue
  const chunk = AUDIT_EXERCISES.slice(s * ROWS_PER_SHEET, (s + 1) * ROWS_PER_SHEET)
  const sheetData = []

  for (let ri = 0; ri < chunk.length; ri++) {
    const ex = chunk[ri]
    const globalIdx = s * ROWS_PER_SHEET + ri
    const info = await page.evaluate(({ n, g }) => window.loadAuditExercise(n, g), { n: ex.name, g: GENDER })
    metadata.push({ ...ex, ...info })
    console.log(`[${globalIdx + 1}/${AUDIT_EXERCISES.length}] ${ex.name} -> asset=${info.gym3dAssetId} rig=${info.rigPreset} ik=${info.useHandleIK} pri=${(info.muscles?.primary||[]).join(',')}`)

    const rowFrames = []
    for (let fi = 0; fi < frames.length; fi++) {
      const f = frames[fi]
      const dataUrl = await page.evaluate(({ p, a }) => window.renderAuditFrame(p, a), { p: f.phase, a: f.angle })
      rowFrames.push({
        dataUrl,
        title: `${ex.name} (${ex.note}) | ${f.label}`,
        sub: `asset:${info.gym3dAssetId || 'bodyweight'} | pri:${(info.muscles?.primary || []).join(',')} | sec:${(info.muscles?.secondary || []).join(',')}`
      })
    }
    sheetData.push(rowFrames)
  }

  const sheetDataUrl = await page.evaluate(async ({ rows, CELL_W, CELL_H, HEADER_H, GAP }) => {
    const cols = 6
    const nRows = rows.length
    const W = cols * CELL_W + (cols + 1) * GAP
    const H = nRows * (CELL_H + HEADER_H) + (nRows + 1) * GAP
    const c = document.createElement('canvas')
    c.width = W
    c.height = H
    const ctx = c.getContext('2d')
    ctx.fillStyle = '#0f172a'
    ctx.fillRect(0, 0, W, H)

    const loadImg = url => new Promise((res, rej) => {
      const img = new Image()
      img.onload = () => res(img)
      img.onerror = rej
      img.src = url
    })

    for (let r = 0; r < nRows; r++) {
      for (let col = 0; col < cols; col++) {
        const cell = rows[r][col]
        const x = GAP + col * (CELL_W + GAP)
        const y = GAP + r * (CELL_H + HEADER_H + GAP)
        ctx.fillStyle = '#111827'
        ctx.fillRect(x, y, CELL_W, HEADER_H)
        ctx.fillStyle = '#f9fafb'
        ctx.font = 'bold 10px sans-serif'
        ctx.fillText(cell.title.slice(0, 46), x + 5, y + 13)
        ctx.fillStyle = '#86efac'
        ctx.font = '9px sans-serif'
        ctx.fillText(cell.sub.slice(0, 52), x + 5, y + 27)
        const img = await loadImg(cell.dataUrl)
        ctx.drawImage(img, x, y + HEADER_H, CELL_W, CELL_H)
      }
    }
    return c.toDataURL('image/png')
  }, { rows: sheetData, CELL_W, CELL_H, HEADER_H, GAP })

  const outSheet = path.join(OUT_DIR, `${TAG}_${GENDER}_sheet_${s + 1}.png`)
  fs.writeFileSync(outSheet, Buffer.from(sheetDataUrl.replace(/^data:image\/png;base64,/, ''), 'base64'))
  console.log('WROTE SHEET:', outSheet)
}

fs.writeFileSync(path.join(OUT_DIR, `${TAG}_${GENDER}_meta.json`), JSON.stringify({ tag: TAG, gender: GENDER, errors, metadata }, null, 2))
console.log('PAGE ERRORS:', errors.length)
if (errors.length) console.log(errors.slice(0, 10).join('\n'))

await browser.close()
server.close()
