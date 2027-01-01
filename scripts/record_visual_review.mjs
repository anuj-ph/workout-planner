#!/usr/bin/env node
/**
 * Records honest human/agent visual review outcomes (PASS / FAIL / UNVERIFIED)
 * separately from numerical metrics into review/core30/audit_results.json and
 * regenerates Core-30-audit-results.csv, CORE30_AUDIT_REPORT.txt, and review/core30/index.html.
 *
 * Usage:
 *   node scripts/record_visual_review.mjs <exerciseId> <male|female|both> <PASS|FAIL|UNVERIFIED> "<notes>"
 */
import fs from 'node:fs'
import path from 'node:path'
import { regenerateOutputs } from './core30_audit.mjs'

const ROOT = process.cwd()
const MANIFEST_PATH = path.join(ROOT, 'app', 'src', 'main', 'assets', 'core30_manifest.json')
const RESULTS_JSON = path.join(ROOT, 'review', 'core30', 'audit_results.json')

const [exerciseId, genderArg, statusArg, ...noteParts] = process.argv.slice(2)
const status = (statusArg || '').toUpperCase()
if (!exerciseId || !genderArg || !['PASS', 'FAIL', 'UNVERIFIED'].includes(status)) {
 console.error('Usage: node scripts/record_visual_review.mjs <exerciseId> <male|female|both> <PASS|FAIL|UNVERIFIED> "<notes>"')
 process.exit(1)
}

const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'))
const ex = manifest.exercises.find(e => (e.exerciseId || e.id) === exerciseId)
if (!ex) {
 console.error(`Unknown Core-30 exerciseId: ${exerciseId}`)
 process.exit(1)
}

fs.mkdirSync(path.dirname(RESULTS_JSON), { recursive: true })
const db = fs.existsSync(RESULTS_JSON)
 ? JSON.parse(fs.readFileSync(RESULTS_JSON, 'utf8'))
 : { updatedAt: null, cases: {} }

const genders = genderArg === 'both' ? ['male', 'female'] : [genderArg]
const notes = noteParts.join(' ').trim()

for (const g of genders) {
 const key = `${exerciseId}__${g}`
 db.cases[key] = {
  ...(db.cases[key] || { order: ex.order, id: ex.id, gender: g }),
  visualStatus: status,
  visualNotes: notes,
  visualReviewedAt: new Date().toISOString()
 }
}
db.updatedAt = new Date().toISOString()
fs.writeFileSync(RESULTS_JSON, JSON.stringify(db, null, 2) + '\n', 'utf8')
regenerateOutputs(manifest, db)
console.log(`[record_visual_review] Recorded ${exerciseId} (${genders.join(',')}) -> VIS=${status}${notes ? ' | ' + notes : ''}`)
