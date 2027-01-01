#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const ASSETS = path.join(ROOT, 'app/src/main/assets');
const manifestPath = path.join(ASSETS, 'core30_manifest.json');
const manifestJsPath = path.join(ASSETS, 'core30_manifest.js');
const mapJsonPath = path.join(ASSETS, 'exerciseModelMap.json');
const mapJsPath = path.join(ASSETS, 'exercise_model_map.js');

const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
if (!Array.isArray(manifest.exercises) || manifest.exercises.length !== 30) {
  throw new Error('core30_manifest.json must contain exactly 30 exercises');
}

function normalizeTab(tab) {
  const t = String(tab || 'strength').trim().toLowerCase();
  if (t === 'stretches' || t === 'stretch') return 'Stretches';
  if (t === 'cardio') return 'Cardio';
  return 'Strength';
}

const normalizedExercises = manifest.exercises.map(ex => {
  const id = ex.exerciseId || ex.id;
  const legacyName = ex.originalName || ex.legacyName || ex.displayName;
  const cues = ex.cues || ex.guide || {};
  const tab = normalizeTab(ex.tab);
  return Object.assign({}, ex, {
    id,
    exerciseId: id,
    legacyName,
    originalName: legacyName,
    tab,
    category: ex.category || tab,
    cues,
    guide: cues
  });
});

const normalizedManifest = Object.assign({}, manifest, { exercises: normalizedExercises });

const jsOut = `/* Auto-generated from core30_manifest.json by scripts/sync_core30_maps.mjs */
const CORE30_MANIFEST = ${JSON.stringify(normalizedManifest, null, 1)};
const CORE30_LIST = CORE30_MANIFEST.exercises;
const CORE30_BY_ID = {};
const CORE30_BY_NAME = {};
CORE30_LIST.forEach(ex => {
  CORE30_BY_ID[ex.exerciseId.toLowerCase()] = ex;
  CORE30_BY_NAME[ex.displayName.toLowerCase()] = ex;
  if (ex.originalName) CORE30_BY_NAME[ex.originalName.toLowerCase()] = ex;
  if (ex.legacyName) CORE30_BY_NAME[ex.legacyName.toLowerCase()] = ex;
  (ex.aliases || []).forEach(a => { if (a) CORE30_BY_NAME[String(a).toLowerCase()] = ex; });
});
function getCore30ById(id) {
  return id ? (CORE30_BY_ID[String(id).trim().toLowerCase()] || null) : null;
}
function getCore30ByName(name) {
  if (!name) return null;
  const k = String(name).trim().toLowerCase();
  return CORE30_BY_NAME[k] || CORE30_BY_ID[k] || null;
}
function lookupCore30(nameOrId) {
  if (!nameOrId) return null;
  const raw = String(nameOrId).trim().toLowerCase();
  if (CORE30_BY_ID[raw]) return CORE30_BY_ID[raw];
  if (CORE30_BY_NAME[raw]) return CORE30_BY_NAME[raw];
  const slug = raw.replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
  return CORE30_BY_ID[slug] || CORE30_BY_NAME[slug] || null;
}
if (typeof window !== 'undefined') {
  window.CORE30_MANIFEST = CORE30_MANIFEST;
  window.CORE30_LIST = CORE30_LIST;
  window.CORE30_BY_ID = CORE30_BY_ID;
  window.CORE30_BY_NAME = CORE30_BY_NAME;
  window.getCore30ById = getCore30ById;
  window.getCore30ByName = getCore30ByName;
  window.lookupCore30 = lookupCore30;
}
`;
fs.writeFileSync(manifestJsPath, jsOut);

const modelMap = JSON.parse(fs.readFileSync(mapJsonPath, 'utf8'));
const entries = Array.isArray(modelMap.entries)
  ? modelMap.entries
  : (Array.isArray(modelMap.exercises) ? modelMap.exercises : []);
if (!Array.isArray(modelMap.entries)) {
  modelMap.entries = entries;
  delete modelMap.exercises;
}

const byId = new Map();
const byName = new Map();
for (const e of entries) {
  if (e.exerciseId) byId.set(String(e.exerciseId).toLowerCase(), e);
  if (e.exerciseName) byName.set(String(e.exerciseName).toLowerCase(), e);
}

let matched = 0;
for (const c of normalizedExercises) {
  const keys = [c.exerciseId, c.displayName, c.originalName, ...(c.aliases || [])].filter(Boolean);
  let target = byId.get(c.exerciseId.toLowerCase());
  if (!target) {
    for (const k of keys) {
      const hit = byName.get(String(k).toLowerCase());
      if (hit) { target = hit; break; }
    }
  }
  if (target) {
    target.exerciseId = c.exerciseId;
    target.gym3dAssetId = c.gym3dAssetId;
    target.secondaryAssetId = c.secondaryAssetId || null;
    target.primaryMuscles = c.primaryMuscles;
    target.secondaryMuscles = c.secondaryMuscles;
    target.matchQuality = 'exact';
    target.mismatchReason = null;
    target.core30 = true;
    matched++;
  } else {
    entries.push({
      exerciseId: c.exerciseId,
      exerciseName: c.originalName || c.displayName,
      category: c.category,
      requestedEquipment: c.equipmentLabel,
      gym3dAssetId: c.gym3dAssetId,
      secondaryAssetId: c.secondaryAssetId || null,
      matchQuality: 'exact',
      mismatchReason: null,
      archetype: c.tab === 'Cardio' ? 'cardio_erg' : (c.tab === 'Stretches' ? 'bodyweight_floor' : 'machine_press'),
      attachmentVariant: { handle: 'none', benchAngleDeg: null, carriageHeight: null, unilateral: false, machineOpts: {} },
      gripAndStance: { grip: 'neutral', width: 'shoulder', stance: 'standing' },
      primaryMuscles: c.primaryMuscles,
      secondaryMuscles: c.secondaryMuscles,
      romProfile: { rigPreset: c.rigPreset, machineControl: null, machineStart: 0, machineEnd: 1, tempo: { concentricS: 1.7, peakPauseS: 0.4, eccentricS: 2.3, bottomPauseS: 0.2 }, elbowFlareDeg: 50 },
      core30: true
    });
    matched++;
  }
}

modelMap.totalExercises = entries.length;
fs.writeFileSync(mapJsonPath, JSON.stringify(modelMap, null, 2));

const mapJsOut = `/* Auto-synced single source-of-truth Exercise -> gym3d Model Map (${entries.length} exercises) */
const EXERCISE_MODEL_MAP = ${JSON.stringify(modelMap)};
const EXERCISE_MODEL_MAP_LIST = Array.isArray(EXERCISE_MODEL_MAP.entries) ? EXERCISE_MODEL_MAP.entries : [];
const EXERCISE_MODEL_MAP_BY_NAME = {};
const EXERCISE_MODEL_MAP_BY_ID = {};
EXERCISE_MODEL_MAP_LIST.forEach(entry => {
  if (!entry) return;
  if (entry.exerciseName) {
    EXERCISE_MODEL_MAP_BY_NAME[entry.exerciseName] = entry;
    EXERCISE_MODEL_MAP_BY_NAME[entry.exerciseName.toLowerCase()] = entry;
  }
  if (entry.exerciseId) {
    EXERCISE_MODEL_MAP_BY_ID[entry.exerciseId] = entry;
    EXERCISE_MODEL_MAP_BY_ID[entry.exerciseId.toLowerCase()] = entry;
  }
});
if (typeof CORE30_LIST !== 'undefined' && Array.isArray(CORE30_LIST)) {
  CORE30_LIST.forEach(c => {
    const hit = EXERCISE_MODEL_MAP_BY_ID[(c.exerciseId || '').toLowerCase()] || EXERCISE_MODEL_MAP_BY_NAME[(c.originalName || '').toLowerCase()] || EXERCISE_MODEL_MAP_BY_NAME[(c.displayName || '').toLowerCase()];
    if (!hit) return;
    [c.displayName, c.originalName, c.legacyName, ...(c.aliases || [])].filter(Boolean).forEach(alias => {
      EXERCISE_MODEL_MAP_BY_NAME[alias] = hit;
      EXERCISE_MODEL_MAP_BY_NAME[String(alias).toLowerCase()] = hit;
    });
  });
}
function lookupExerciseModelConfig(nameOrId) {
  if (!nameOrId) return null;
  const raw = String(nameOrId).trim();
  if (EXERCISE_MODEL_MAP_BY_NAME[raw]) return EXERCISE_MODEL_MAP_BY_NAME[raw];
  const low = raw.toLowerCase();
  if (EXERCISE_MODEL_MAP_BY_NAME[low]) return EXERCISE_MODEL_MAP_BY_NAME[low];
  if (EXERCISE_MODEL_MAP_BY_ID[low]) return EXERCISE_MODEL_MAP_BY_ID[low];
  const slug = low.replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
  if (EXERCISE_MODEL_MAP_BY_ID[slug]) return EXERCISE_MODEL_MAP_BY_ID[slug];
  return null;
}
if (typeof window !== 'undefined') {
  window.EXERCISE_MODEL_MAP = EXERCISE_MODEL_MAP_BY_NAME;
  window.EXERCISE_MODEL_MAP_LIST = EXERCISE_MODEL_MAP_LIST;
  window.EXERCISE_MODEL_MAP_BY_NAME = EXERCISE_MODEL_MAP_BY_NAME;
  window.EXERCISE_MODEL_MAP_BY_ID = EXERCISE_MODEL_MAP_BY_ID;
  window.lookupExerciseModelConfig = lookupExerciseModelConfig;
}
`;
fs.writeFileSync(mapJsPath, mapJsOut);

console.log(`Synced 30 Core-30 entries (matched ${matched} in ${entries.length}-entry map)`);
