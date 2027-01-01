#!/usr/bin/env node
/**
 * Core-30 Independent Movement Audit Harness
 * - Serves app/src/main/assets locally (offline, blocks external hosts)
 * - Reuses active ThreeAssetStage via setRigOptions({ gender }) across male -> female
 * - Hard internal watchdog + clean server/browser teardown + explicit process.exit()
 * - Evaluates numerical metrics (contact error, cycle travel, clipping, loop seam, joint limits)
 * - Optionally renders annotated contact sheets (ImageMagick DejaVuSans-Bold)
 * - Optionally renders silent H.264 MP4 previews (ffmpeg)
 * - Keeps numerical status and visual status strictly separate
 */
import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { createRequire } from 'node:module'

const ROOT = process.cwd()
const ASSETS_DIR = path.join(ROOT, 'app', 'src', 'main', 'assets')
const REVIEW_DIR = path.join(ROOT, 'review', 'core30')
const SHEETS_DIR = path.join(REVIEW_DIR, 'sheets')
const CLIPS_DIR = path.join(REVIEW_DIR, 'clips')
const RESULTS_JSON = path.join(REVIEW_DIR, 'audit_results.json')
const RESULTS_CSV = path.join(ROOT, 'Core-30-audit-results.csv')
const REPORT_TXT = path.join(ROOT, 'CORE30_AUDIT_REPORT.txt')
const INDEX_HTML = path.join(REVIEW_DIR, 'index.html')
const FONT_PATH = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'

let activeBrowser = null
let activeServer = null

async function forceCleanupAndExit(code) {
 try { activeServer?.closeAllConnections?.(); activeServer?.close() } catch {}
 try {
  if (activeBrowser) {
   await Promise.race([activeBrowser.close(), new Promise(r => setTimeout(r, 1500))])
  }
 } catch {}
 process.exit(code)
}

const WATCHDOG_MS = Number(process.env.CORE30_WATCHDOG_MS || 90000)
setTimeout(() => {
 console.error(`[core30_audit] HARD WATCHDOG EXCEEDED (${WATCHDOG_MS}ms) — forcing exit 124`)
 forceCleanupAndExit(124)
}, WATCHDOG_MS).unref()

function exIdOf(ex) {
 return ex.exerciseId || ex.id
}

function parseArgs(argv) {
 const opts = {
  numericOnly: false,
  pilot: false,
  noClips: false,
  clipsOnly: false,
  ids: null,
  range: null,
  genders: ['male', 'female'],
  verbose: false
 }
 for (const arg of argv.slice(2)) {
  if (arg === '--numeric-only') opts.numericOnly = true
  else if (arg === '--pilot') opts.pilot = true
  else if (arg === '--no-clips') opts.noClips = true
  else if (arg === '--clips-only') opts.clipsOnly = true
  else if (arg === '--verbose') opts.verbose = true
  else if (arg.startsWith('--ids=')) opts.ids = arg.slice(6).split(',').map(s => s.trim()).filter(Boolean)
  else if (arg.startsWith('--range=')) {
   const [a, b] = arg.slice(8).split('-').map(Number)
   if (a >= 1 && b >= a) opts.range = [a, b]
  } else if (arg.startsWith('--genders=')) {
   opts.genders = arg.slice(10).split(',').map(s => s.trim()).filter(Boolean)
  }
 }
 return opts
}

function assembleIndexHtml() {
 const read = name => fs.readFileSync(path.join(ASSETS_DIR, name), 'utf8')
 const html = read('index.html')
 const engine = [
  'anim_engine.js',
  'equipment_registry.js',
  'muscle_exercise_library.js',
  'gym3d_procedural_props.js',
  'core30_manifest.js',
  'exercise_model_map.js',
  'machine_contact_profiles.js',
  'core30_motion_profiles.js',
  'exercise_rig_controller.js',
  'three_asset_pipeline.js'
 ].map(read).join('\n')
 const catalog = read('catalog_part2.js') + '\n' + read('catalog_part1.js')
 return html
  .replace('/*__ANIM_ENGINE_JS__*/', () => engine)
  .replace('/*__CATALOG_JS__*/', () => catalog)
}

function guessMime(p) {
 const low = p.toLowerCase()
 if (low.endsWith('.html')) return 'text/html; charset=utf-8'
 if (low.endsWith('.js')) return 'application/javascript; charset=utf-8'
 if (low.endsWith('.json')) return 'application/json; charset=utf-8'
 if (low.endsWith('.css')) return 'text/css; charset=utf-8'
 if (low.endsWith('.glb')) return 'model/gltf-binary'
 if (low.endsWith('.gltf')) return 'model/gltf+json'
 if (low.endsWith('.png')) return 'image/png'
 return 'application/octet-stream'
}

function startLocalServer(assembledHtml) {
 return new Promise(resolve => {
  const srv = http.createServer((req, res) => {
   const urlObj = new URL(req.url, 'http://127.0.0.1')
   let rel = decodeURIComponent(urlObj.pathname).replace(/^\/assets\//, '').replace(/^\/+/, '')
   if (!rel || rel === 'index.html') {
    res.writeHead(200, {
     'Content-Type': 'text/html; charset=utf-8',
     'Access-Control-Allow-Origin': '*',
     'Connection': 'close'
    })
    res.end(assembledHtml)
    return
   }
   const fp = path.resolve(ASSETS_DIR, rel)
   if (!fp.startsWith(ASSETS_DIR) || !fs.existsSync(fp) || fs.statSync(fp).isDirectory()) {
    res.writeHead(404, { 'Connection': 'close' })
    res.end('Not found')
    return
   }
   res.writeHead(200, {
    'Content-Type': guessMime(fp),
    'Access-Control-Allow-Origin': '*',
    'Connection': 'close'
   })
   fs.createReadStream(fp).pipe(res)
  })
  srv.listen(0, '127.0.0.1', () => {
   const addr = srv.address()
   resolve({ server: srv, port: addr.port })
  })
 })
}

function csvEscape(v) {
 const s = String(v == null ? '' : v)
 return /[",\n\r]/.test(s) ? '"' + s.replaceAll('"', '""') + '"' : s
}

export function regenerateOutputs(manifest, db) {
 fs.mkdirSync(REVIEW_DIR, { recursive: true })
 fs.mkdirSync(SHEETS_DIR, { recursive: true })
 fs.mkdirSync(CLIPS_DIR, { recursive: true })

 const headers = [
  'Order', 'Exercise ID', 'Display Name', 'Tab', 'Equipment Asset', 'Gender',
  'Contact Error (mm)', 'Cycle Travel (mm)', 'Clipping Count', 'Loop Seam (mm)',
  'Joint Limit OK', 'New numerical result', 'New visual result',
  'Contact Sheet', 'Preview Clip', 'Visual Notes'
 ]
 const rows = [headers]
 let numPass = 0, numFail = 0, visPass = 0, visFail = 0, visUnverified = 0

 for (const ex of manifest.exercises) {
  const exId = exIdOf(ex)
  for (const gender of ['male', 'female']) {
   const key = `${exId}__${gender}`
   const r = db.cases[key] || {}
   const numStatus = r.numericalStatus || 'PENDING'
   const visStatus = r.visualStatus || 'UNVERIFIED'
   if (numStatus === 'PASS') numPass++
   else if (numStatus === 'FAIL') numFail++
   if (visStatus === 'PASS') visPass++
   else if (visStatus === 'FAIL') visFail++
   else visUnverified++

   rows.push([
    ex.order,
    exId,
    ex.displayName,
    ex.tab,
    ex.gym3dAssetId || 'bodyweight',
    gender,
    r.contactErrMm != null ? r.contactErrMm.toFixed(1) : '',
    r.travelMm != null ? Math.round(r.travelMm) : '',
    r.clipCount != null ? r.clipCount : '',
    r.seamMm != null ? r.seamMm.toFixed(1) : '',
    r.jointLimitOk != null ? (r.jointLimitOk ? 'YES' : 'NO') : '',
    numStatus,
    visStatus,
    r.sheetPath || '',
    r.clipPath || '',
    r.visualNotes || ''
   ])
  }
 }

 fs.writeFileSync(RESULTS_CSV, rows.map(r => r.map(csvEscape).join(',')).join('\n') + '\n', 'utf8')

 const reportLines = [
  'CORE-30 INDEPENDENT MOVEMENT AUDIT REPORT',
  `Generated: ${new Date().toISOString()}`,
  `Runtime environment: Headless Chromium (SwiftShader WebGL). Android WebView / physical device runtime: UNVERIFIED.`,
  `Total cases: ${manifest.exercises.length * 2} (30 exercises x male & female)`,
  `Numerical summary: PASS=${numPass}, FAIL=${numFail}, PENDING=${60 - numPass - numFail}`,
  `Visual review summary: PASS=${visPass}, FAIL=${visFail}, UNVERIFIED=${visUnverified}`,
  'Note: Numerical PASS never implies Visual PASS. Visual status is recorded only after inspecting rendered sheets/clips.',
  ''
 ]
 for (const row of rows.slice(1)) {
  reportLines.push(
   `#${String(row[0]).padStart(2, '0')} ${row[1]} [${row[5]}] | NUM=${row[11]} err=${row[6]}mm travel=${row[7]}mm clip=${row[8]} seam=${row[9]}mm | VIS=${row[12]} ${row[15]}`
  )
 }
 fs.writeFileSync(REPORT_TXT, reportLines.join('\n') + '\n', 'utf8')

 const cards = rows.slice(1).map(row => {
  const sheetRel = row[13] ? path.relative(REVIEW_DIR, path.join(ROOT, row[13])) : ''
  const clipRel = row[14] ? path.relative(REVIEW_DIR, path.join(ROOT, row[14])) : ''
  return `<div class="card">
   <h3>#${row[0]} ${row[2]} (${row[5]})</h3>
   <div class="meta">ID: <code>${row[1]}</code> · Asset: <code>${row[4]}</code></div>
   <div class="badges">
    <span class="badge num-${row[11].toLowerCase()}">NUM: ${row[11]}</span>
    <span class="badge vis-${row[12].toLowerCase()}">VIS: ${row[12]}</span>
   </div>
   <div class="metrics">Err: ${row[6] || '-'} mm · Travel: ${row[7] || '-'} mm · Clips: ${row[8] || '-'} · Seam: ${row[9] || '-'} mm</div>
   ${row[15] ? `<div class="notes">${row[15]}</div>` : ''}
   ${sheetRel ? `<a href="${sheetRel}" target="_blank">View Contact Sheet</a>` : ''}
   ${clipRel ? `<video src="${clipRel}" controls muted loop playsinline width="320"></video>` : ''}
  </div>`
 }).join('\n')

 const indexHtml = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Core-30 Independent Movement Review</title>
<style>
body{font-family:system-ui,sans-serif;margin:20px;background:#f6f7f9;color:#111}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(340px,1fr));gap:16px}
.card{background:#fff;border:1px solid #dde2e8;border-radius:12px;padding:14px}
.meta,.metrics,.notes{font-size:12.5px;color:#444;margin:4px 0}
.badges{display:flex;gap:8px;margin:8px 0}
.badge{padding:3px 8px;border-radius:999px;font-size:12px;font-weight:700}
.num-pass,.vis-pass{background:#dcfce7;color:#166534}
.num-fail,.vis-fail{background:#fee2e2;color:#991b1b}
.num-pending,.vis-unverified{background:#fef3c7;color:#92400e}
video{display:block;margin-top:8px;border-radius:8px;background:#000}
</style></head><body>
<h1>Core-30 Independent Movement Audit</h1>
<p>Numerical: PASS=${numPass}, FAIL=${numFail} | Visual: PASS=${visPass}, FAIL=${visFail}, UNVERIFIED=${visUnverified}</p>
<div class="grid">${cards}</div>
</body></html>`
 fs.writeFileSync(INDEX_HTML, indexHtml, 'utf8')
}

async function run() {
 const opts = parseArgs(process.argv)
 const manifest = JSON.parse(fs.readFileSync(path.join(ASSETS_DIR, 'core30_manifest.json'), 'utf8'))
 fs.mkdirSync(REVIEW_DIR, { recursive: true })
 fs.mkdirSync(SHEETS_DIR, { recursive: true })
 fs.mkdirSync(CLIPS_DIR, { recursive: true })

 const db = fs.existsSync(RESULTS_JSON)
  ? JSON.parse(fs.readFileSync(RESULTS_JSON, 'utf8'))
  : { updatedAt: null, cases: {} }

 let selected = manifest.exercises.slice()
 if (opts.pilot) {
  const pilotIds = new Set(['seated_chest_press_machine', 'lying_incline_chest_press_machine', 'standing_cable_flys', 'lat_pulldown_wide_grip'])
  selected = selected.filter(e => pilotIds.has(exIdOf(e)))
 } else if (opts.ids) {
  const idSet = new Set(opts.ids)
  selected = selected.filter(e => idSet.has(exIdOf(e)))
 } else if (opts.range) {
  selected = selected.filter(e => e.order >= opts.range[0] && e.order <= opts.range[1])
 }

 if (!selected.length) {
  console.error('[core30_audit] No exercises matched selection criteria!')
  process.exit(2)
 }

 const pwPath = fs.existsSync('/tmp/pw-audit/node_modules/playwright')
  ? '/tmp/pw-audit/node_modules/playwright'
  : 'playwright'
 const req = createRequire(import.meta.url)
 const { chromium } = req(pwPath)

 const assembledHtml = assembleIndexHtml()
 const { server, port } = await startLocalServer(assembledHtml)
 activeServer = server
 const baseUrl = `http://127.0.0.1:${port}`

 const browser = await chromium.launch({
  headless: true,
  args: [
   '--use-gl=angle',
   '--use-angle=swiftshader',
   '--enable-webgl',
   '--ignore-gpu-blocklist',
   '--no-sandbox',
   '--disable-dev-shm-usage'
  ]
 })
 activeBrowser = browser

 try {
  const context = await browser.newContext({ viewport: { width: 430, height: 840 } })
  const page = await context.newPage()
  page.setDefaultTimeout(15000)

  page.on('pageerror', err => console.error('[pageerror]', err.message))
  page.on('requestfailed', reqObj => {
   const failText = reqObj.failure()?.errorText || ''
   if (!failText.includes('ERR_BLOCKED_BY_CLIENT')) {
    console.error('[requestfailed]', reqObj.url(), failText)
   }
  })

  await page.route('**/*', route => {
   const u = route.request().url()
   const appAssetsPrefix = 'https://appassets.androidplatform.net/assets/'
   if (u.startsWith(appAssetsPrefix)) {
    const rel = decodeURIComponent(u.slice(appAssetsPrefix.length).split('?')[0])
    const fp = path.resolve(ASSETS_DIR, rel)
    if (!fp.startsWith(ASSETS_DIR) || !fs.existsSync(fp) || fs.statSync(fp).isDirectory()) {
     return route.fulfill({ status: 404, body: 'Not found' })
    }
    return route.fulfill({
     status: 200,
     contentType: guessMime(fp),
     headers: { 'Access-Control-Allow-Origin': '*' },
     body: fs.readFileSync(fp)
    })
   }
   if (u.startsWith(baseUrl) || u.startsWith('data:') || u.startsWith('blob:')) {
    return route.continue()
   }
   return route.abort('blockedbyclient')
  })

  await page.goto(`${baseUrl}/assets/index.html?auditFast=1`, { waitUntil: 'domcontentloaded' })
  await page.waitForFunction(() => typeof window.openGuideModal === 'function', { timeout: 12000 })

  const samplePhases = [0.0, 0.125, 0.25, 0.375, 0.45, 0.50, 0.625, 0.75, 0.875, 1.0]

  for (const ex of selected) {
   const exId = exIdOf(ex)
   for (let gi = 0; gi < opts.genders.length; gi++) {
    const gender = opts.genders[gi]
    const t0 = Date.now()
    const key = `${exId}__${gender}`
    const prev = db.cases[key] || {}

    if (gi === 0) {
     await page.evaluate(({ id, name, gender }) => {
      if (typeof window.closeAllModals === 'function') window.closeAllModals()
      window.openGuideModal({ exerciseId: id, name, gender, paused: true })
     }, { id: exId, name: ex.displayName, gender })
    } else {
     await page.evaluate(gender => {
      const st = window.__core30ActiveStage
      if (st && typeof st.setRigOptions === 'function') st.setRigOptions({ gender })
     }, gender)
    }

    await page.waitForFunction(({ expectedId, expectedGender }) => {
     const st = window.__core30ActiveStage
     const sid = st && st.spec && (st.spec.exerciseId || st.spec.id)
     return !!(st && st.characterRoot && st.rigController && sid === expectedId && st.gender === expectedGender && st.rigController.gender === expectedGender)
    }, { expectedId: exId, expectedGender: gender }, { timeout: 15000 })

    const metrics = await page.evaluate(phases => {
     const st = window.__core30ActiveStage
     let maxErr = 0, clipCount = 0, jointLimitOk = true
     let worstJoint = null, worstErrPart = ''
     const pts = []
     for (const ph of phases) {
      st.setPhase(ph, true)
      const snap = st.getAuditSnapshot ? st.getAuditSnapshot() : null
      if (!snap) continue
      if (snap.maxContactErrMm > maxErr) {
       maxErr = snap.maxContactErrMm
       const e = snap.contactErrorsMm || {}
       worstErrPart = Object.entries(e).sort((a, b) => (b[1] || 0) - (a[1] || 0))[0]?.[0] || ''
      }
      if (snap.clipCount > clipCount) clipCount = snap.clipCount
      if (!snap.jointLimitOk) {
       jointLimitOk = false
       worstJoint = snap.angles
      }
      if (snap.travelPoint) pts.push(snap.travelPoint)
     }
     let travelMm = 0
     for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
       const d = Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1], pts[i][2] - pts[j][2]) * 1000
       if (d > travelMm) travelMm = d
      }
     }
     const seamMm = pts.length >= 2
      ? Math.hypot(pts[0][0] - pts[pts.length - 1][0], pts[0][1] - pts[pts.length - 1][1], pts[0][2] - pts[pts.length - 1][2]) * 1000
      : 0
     return { maxErr, worstErrPart, travelMm, clipCount, seamMm, jointLimitOk, worstJoint }
    }, samplePhases)

    const minTravelMm = ex.tab === 'stretches' ? 25 : 80
    const numPass = metrics.maxErr <= 35 && metrics.travelMm >= minTravelMm && metrics.clipCount === 0 && metrics.seamMm <= 15 && metrics.jointLimitOk

    let sheetPath = prev.sheetPath || ''
    let clipPath = prev.clipPath || ''

    if (!opts.numericOnly && !opts.clipsOnly) {
     const tmpDir = `/tmp/core30_frames_${exId}_${gender}`
     fs.rmSync(tmpDir, { recursive: true, force: true })
     fs.mkdirSync(tmpDir, { recursive: true })
     const views = [
      { label: '3/4', yaw: null, elev: null },
      { label: 'Front', yaw: 0, elev: 0.14 },
      { label: 'Side', yaw: 1.54, elev: 0.14 }
     ]
     const sheetPhases = [0.0, 0.25, 0.45, 0.72, 0.95]
     const frameFiles = []
     const canvasEl = page.locator('canvas.three-asset-canvas').first()
     for (const v of views) {
      await page.evaluate(({ yaw, elev }) => {
       const st = window.__core30ActiveStage
       if (yaw == null) st.resetCamera()
       else st.setCameraPreset(yaw, elev)
      }, v)
      for (const ph of sheetPhases) {
       await page.evaluate(ph => window.__core30ActiveStage.setPhase(ph, false), ph)
       const fp = path.join(tmpDir, `${v.label.replace('/', '_')}_${Math.round(ph * 100)}.png`)
       await canvasEl.screenshot({ path: fp })
       frameFiles.push(fp)
      }
     }
     const outSheet = path.join(SHEETS_DIR, `${String(ex.order).padStart(2, '0')}_${exId}_${gender}.png`)
     execFileSync('montage', [
      ...frameFiles,
      '-tile', '5x3',
      '-geometry', '240x240+4+4',
      '-font', FONT_PATH,
      '-title', `#${ex.order} ${ex.displayName} (${gender}) | NUM=${numPass ? 'PASS' : 'FAIL'} err=${metrics.maxErr.toFixed(1)}mm travel=${Math.round(metrics.travelMm)}mm`,
      outSheet
     ])
     fs.rmSync(tmpDir, { recursive: true, force: true })
     sheetPath = path.relative(ROOT, outSheet)
    }

    if (!opts.numericOnly && !opts.noClips) {
     const tmpDir = `/tmp/core30_clip_${exId}_${gender}`
     fs.rmSync(tmpDir, { recursive: true, force: true })
     fs.mkdirSync(tmpDir, { recursive: true })
     await page.evaluate(() => window.__core30ActiveStage.resetCamera())
     const canvasEl = page.locator('canvas.three-asset-canvas').first()
     const totalFrames = 36
     for (let fi = 0; fi < totalFrames; fi++) {
      await page.evaluate(ph => window.__core30ActiveStage.setPhase(ph, false), fi / totalFrames)
      const fp = path.join(tmpDir, `f_${String(fi).padStart(3, '0')}.png`)
      await canvasEl.screenshot({ path: fp })
     }
     const outClip = path.join(CLIPS_DIR, `${String(ex.order).padStart(2, '0')}_${exId}_${gender}.mp4`)
     execFileSync('ffmpeg', [
      '-y', '-framerate', '12', '-i', path.join(tmpDir, 'f_%03d.png'),
      '-an', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-movflags', '+faststart',
      outClip
     ], { stdio: 'ignore' })
     fs.rmSync(tmpDir, { recursive: true, force: true })
     clipPath = path.relative(ROOT, outClip)
    }

    db.cases[key] = {
     ...prev,
     order: ex.order,
     id: exId,
     gender,
     contactErrMm: metrics.maxErr,
     travelMm: metrics.travelMm,
     clipCount: metrics.clipCount,
     seamMm: metrics.seamMm,
     jointLimitOk: metrics.jointLimitOk,
     numericalStatus: numPass ? 'PASS' : 'FAIL',
     visualStatus: prev.visualStatus || 'UNVERIFIED',
     visualNotes: prev.visualNotes || '',
     sheetPath,
     clipPath,
     updatedAt: new Date().toISOString()
    }
    db.updatedAt = new Date().toISOString()
    fs.writeFileSync(RESULTS_JSON, JSON.stringify(db, null, 2) + '\n', 'utf8')
    const sec = ((Date.now() - t0) / 1000).toFixed(1)
    const extra = !metrics.jointLimitOk ? ` angles=${JSON.stringify(metrics.worstJoint)}` : ''
    console.log(`#${String(ex.order).padStart(2, '0')} ${exId} [${gender}] NUM=${numPass ? 'PASS' : 'FAIL'} err=${metrics.maxErr.toFixed(1)}mm(${metrics.worstErrPart}) travel=${Math.round(metrics.travelMm)}mm clip=${metrics.clipCount} seam=${metrics.seamMm.toFixed(1)}mm joint=${metrics.jointLimitOk ? 'OK' : 'BAD'}${extra} (${sec}s)`)
   }
  }
 } finally {
  try {
   await Promise.race([browser.close(), new Promise(r => setTimeout(r, 2000))])
  } catch {}
  try { server.closeAllConnections?.(); server.close() } catch {}
 }

 regenerateOutputs(manifest, db)
 console.log(`[core30_audit] Outputs updated: ${RESULTS_CSV}, ${REPORT_TXT}, ${INDEX_HTML}`)
 process.exit(0)
}

if (import.meta.url === `file://${process.argv[1]}`) {
 run().catch(err => {
  console.error('[core30_audit] ERROR:', err)
  forceCleanupAndExit(1)
 })
}
