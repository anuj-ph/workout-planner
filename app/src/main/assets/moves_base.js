/* Shared pieces for the movement families: body positions, what is held, timing and lines.
   makeMove('family|{"options"}') builds one family. See guide_moves.js for what the numbers mean. */
;(function (global) {
 'use strict'
 const { clone, mirror } = global.MoveKit
 const F = {}

 const put = (o, more) => { const n = clone(o); for (const k in more) n[k] = more[k] === undefined ? undefined : clone(more[k]); return n }
 const both = a => ({ l: a, r: a })
 const feet = (w, z, ty, more) => {
  const f = s => ({ f: [s * w, 0, z || 0], ty: ty == null ? 8 : ty, hl: 0, k: [0.06, 0.05, 0.5], ...more })
  return { L: f(1), R: f(-1) }
 }
 const S0 = { hip: [0, 0.925, 0], pitch: 0, yaw: 0, roll: 0, sp: [0, 0, 0], nk: [0, 0, 0], sh: [0, 0] }
 const HANG = { a: [6, 80, 10], h: [0, 0, 1], g: [0, 0, 1], loose: [-1, 0, 0] }
 const ONHIP = { at: [0.19, -0.42, 0.06], e: [0.6, -0.2, -0.35], open: [-1, 0, 0], d: [-0.4, -0.5, 0.8], soft: 1 }
 const stand = (w, ty) => put(S0, { ...feet(w || 0.12, 0, ty), ...both(HANG) })
 const KNEEL = { a: [0, 0, 90], h: [0, 0, -1], ref: 'world', pt: 86 }
 const SQ = [0.2, 0.05, 0.5]

 /* ---------- Timing ---------- */
 const P3 = (a, b, c) => [[0, a], [0.38, b], [0.48, c]]
 const lift = (A, B, n) => ({ keys: [[0, A], [0.36, B], [0.47, B], [0.92, A], [1, A]], phases: P3(...(n || ['Lift', 'Squeeze', 'Lower slowly'])), effort: p => p < 0.36 ? p / 0.36 : p < 0.47 ? 1 : Math.max(0, 1 - (p - 0.47) / 0.45) * 0.8 })
 const lower = (A, B, n) => ({ keys: [[0, A], [0.06, A], [0.48, B], [0.54, B], [0.88, A], [1, A]], phases: [[0, n[0]], [0.48, n[1]], [0.54, n[2]]], effort: p => p < 0.48 ? p : p < 0.88 ? 1 - Math.max(0, p - 0.6) : 0.2 })
 const altern = (A, B, n) => ({ keys: [[0, A], [0.2, B], [0.27, B], [0.47, A], [0.53, mirror(A)], [0.72, mirror(B)], [0.79, mirror(B)], [0.98, mirror(A)], [1, A]], phases: [[0, n[0]], [0.5, n[1]]], sec: 6.2 })
 const hold = (A, B) => ({ keys: [[0, A], [0.5, B || A], [1, A]], phases: [[0, 'Hold'], [0.5, 'Breathe']], effort: () => 0.8, sec: 5 })
 const reachHold = (A, B) => ({ keys: [[0, A], [0.25, B], [0.78, B], [1, A]], phases: [[0, 'Ease in'], [0.25, 'Hold'], [0.78, 'Release']], sec: 7, effort: p => p > 0.2 && p < 0.8 ? 1 : 0.3 })
 const path = (keys, phases, sec, linear) => ({ keys, phases, sec, linear: !!linear })
 const cycle = (list, name, sec) => ({ keys: list.concat([list[0]]).map((s, i) => [i / list.length, s]), phases: [[0, name]], sec })

 /* ---------- Body positions that arm work can be done in ---------- */
 const lieLegs = feet(0.25, 0.4, 12, { k: [0.15, 0.6, 0.35] })
 const POST = {
  stand: () => ({ S: stand(0.13), g: [], t: 'Stand tall with your feet hip-width apart' }),
  split: () => ({ S: put(stand(), { L: { f: [0.1, 0, 0.26], ty: 5, hl: 0 }, R: { f: [-0.1, 0, -0.3], ty: 12, hl: 30 }, hip: [0, 0.88, 0] }), g: [], t: 'Stand with one foot ahead of the other' }),
  single: () => ({ S: put(stand(), { hip: [-0.06, 0.925, 0], R: { f: [-0.07, 0, 0], ty: 5 }, L: { a: [22, 10, 55], ref: 'world' } }), g: [], t: 'Stand on one leg with the knee soft' }),
  seated: o => ({ S: put(stand(), { hip: [0, 0.535, 0], ...feet(0.2, 0.42, 12) }), g: [o.back ? { t: 'bench', angle: 82 } : { t: 'bench' }], t: o.back ? 'Sit with your back against the pad and your feet flat' : 'Sit tall on a bench with your feet flat' }),
  swiss: () => ({ S: put(stand(), { hip: [0, 0.69, 0], ...feet(0.22, 0.42, 12) }), g: [{ t: 'swissball', at: [0, 0.3, -0.02], r: 0.3 }], t: 'Sit tall on a stability ball with your feet wide and flat' }),
  floorsit: () => ({ S: put(stand(), { hip: [0, 0.115, 0], L: { a: [84, 12, 8], h: [0, -1, 0], ref: 'world' }, R: { a: [84, 12, 8], h: [0, -1, 0], ref: 'world' } }), g: [{ t: 'mat', z: 0.3 }], t: 'Sit tall on the floor with your legs out' }),
  lie: () => ({ S: put(S0, { hip: [0, 0.535, 0], pitch: -90, ...lieLegs }), g: [{ t: 'bench' }], t: 'Lie on a flat bench with your feet flat on the floor' }),
  floor: () => ({ S: put(S0, { hip: [0, 0.11, 0], pitch: -90, ...feet(0.16, 0.44, 8, { k: [0.06, 1, 0.2] }) }), g: [{ t: 'mat', z: -0.3 }], t: 'Lie on your back with your knees bent and feet flat' }),
  swisslie: () => ({ S: put(S0, { hip: [0, 0.52, 0.12], pitch: -86, ...feet(0.22, 0.56, 10, { k: [0.1, 0.6, 0.4] }) }), g: [{ t: 'swissball', at: [0, 0.3, -0.26], r: 0.3 }], t: 'Lie with your upper back on a stability ball, hips level and feet flat' }),
  incline: o => { const a = o.ang || 40; return { S: put(S0, { hip: [0, 0.535, 0], pitch: -(90 - a), nk: [4, 0, 0], ...feet(0.24, 0.45, 12) }), g: [{ t: 'bench', angle: a }], t: 'Set the bench to about ' + (a < 35 ? 30 : a > 50 ? 60 : 45) + '° and lie back with your feet flat' } },
  decline: () => ({ S: put(S0, { hip: [0, 0.57, 0], pitch: -106, L: { a: [84, 10, 84], ref: 'world', h: [0, -1, 0] }, R: { a: [84, 10, 84], ref: 'world', h: [0, -1, 0] } }), g: [{ t: 'bench', angle: -16, h: 0.455, hooks: 1 }], t: 'Hook your feet under the pads of a decline bench and lie back' }),
  proneinc: () => ({ S: put(S0, { hip: [0, 0.69, -0.12], pitch: 46, nk: [-16, 0, 0], ...feet(0.2, -0.52, 6, { hl: 35 }) }), g: [{ t: 'chestpad', pitch: 46, hip: [0, 0.69, -0.12] }], t: 'Lie chest-down on an incline bench with your toes on the floor' }),
  prone: () => ({ S: put(S0, { hip: [0, 0.75, -0.3], pitch: 90, nk: [-8, 0, 0], L: { a: [-4, 0, 8], ref: 'body' }, R: { a: [-4, 0, 8], ref: 'body' } }), g: [{ t: 'chestpad', pitch: 90, hip: [0, 0.75, -0.3] }], t: 'Lie face down on a raised bench' }),
  hinge: () => ({ S: put(stand(0.15), { hip: [0, 0.83, -0.2], pitch: 62, sp: [4, 0, 0], nk: [-22, 0, 0], ...feet(0.16, 0) }), g: [], t: 'Hinge at the hips until your torso is close to level, back flat and knees soft' }),
  kneel: () => ({ S: put(stand(), { hip: [0, 0.5, 0], L: KNEEL, R: KNEEL }), g: [{ t: 'mat' }], t: 'Kneel tall with your hips over your knees' }),
  half: () => ({ S: put(stand(), { hip: [0, 0.5, 0], R: { ...KNEEL, a: [4, 180, 94], pt: 20 }, L: { f: [0.1, 0, 0.42], ty: 4 } }), g: [{ t: 'mat' }], t: 'Kneel on one knee with the other foot flat in front' })
 }
 const post = (o, d) => (POST[o.post] || POST[d])(o)

 /* ---------- What is held during leg work ---------- */
 const HOLD = {
  none: { arms: { a: [72, -8, 20], h: [-0.6, 0, 0], g: [0, 1, 0], loose: [0, -1, 0], ref: 'world' }, gear: [], t: 'arms out in front for balance' },
  hips: { arms: ONHIP, gear: [], t: 'hands on your hips' },
  sidesfree: { arms: HANG, gear: [], t: 'arms by your sides' },
  back: { arms: { at: [0.37, 0.045, -0.115], e: [0.12, -0.5, -0.2], g: [-1, 0, 0] }, gear: [{ t: 'barbell' }], t: 'a barbell across your upper back' },
  front: { arms: { at: [0.24, 0.03, 0.135], e: [0.1, -0.16, 0.6], g: [-1, 0, 0], soft: 1 }, gear: [{ t: 'barbell' }], t: 'a barbell on the front of your shoulders, elbows high' },
  goblet: { arms: { at: [0.083, -0.15, 0.2], e: [0.25, -0.5, 0.05], open: [-1, 0, 0], d: [0, 0.75, 0.65], cl: 0.35, soft: 1 }, gear: [{ t: 'dumbbell1', off: [0, -0.06, 0.02] }], t: 'one dumbbell upright against your chest' },
  gobletkb: { arms: { at: [0.062, -0.15, 0.2], e: [0.25, -0.5, 0.05], g: [0, 1, 0], soft: 1 }, gear: [{ t: 'kettlebell1', low: 0.235 }], t: 'a kettlebell against your chest by its handle' },
  plate: { arms: { at: [0.2, -0.16, 0.2], e: [0.35, -0.5, 0], open: [-1, 0, 0], d: [0, 0.3, 1], cl: 0.3, soft: 1 }, gear: [{ t: 'plate' }], t: 'a weight plate against your chest' },
  ball: { arms: { at: [0.135, -0.16, 0.24], e: [0.35, -0.5, 0], open: [-1, 0, 0], d: [0, 0.3, 1], cl: 0.25, soft: 1 }, gear: [{ t: 'medball' }], t: 'a medicine ball against your chest' },
  sandbag: { arms: { at: [0.16, -0.12, 0.2], e: [0.3, -0.4, 0.3], open: [0, 0.3, -1], d: [-0.8, 0.5, 0], cl: 0.35, soft: 1 }, gear: [{ t: 'sandbag', off: [0, 0.02, -0.02] }], t: 'a sandbag hugged to your chest' },
  dbs: { arms: { a: [5, 90, 6], h: [0, 0, 1], g: [0, 0, 1], ref: 'world' }, gear: [{ t: 'dumbbells' }], t: 'a dumbbell in each hand by your sides' },
  kbs: { arms: { a: [6, 90, 6], h: [0, 0, 1], g: [0, 0, 1], ref: 'world' }, gear: [{ t: 'kettlebells' }], t: 'a kettlebell in each hand by your sides' },
  rackdb: { arms: { at: [0.22, 0.03, 0.12], e: [0.12, -0.5, 0.3], g: [0, 0.35, -1], soft: 1 }, gear: [{ t: 'dumbbells' }], t: 'a dumbbell on each shoulder' },
  rackkb: { arms: { at: [0.18, 0, 0.15], e: [0.2, -0.5, 0.16], g: [-1, 0, 0], soft: 1 }, gear: [{ t: 'kettlebells', over: 1 }], t: 'a kettlebell in each hand, resting on your forearms at shoulder height' },
  over: { arms: { at: [0.42, 0.44, -0.02], e: [0.5, 0, -0.3], g: [-1, 0, 0] }, gear: [{ t: 'barbell' }], t: 'a barbell locked out overhead' },
  overdb: { arms: { at: [0.24, 0.53, 0], e: [0.5, 0, -0.1], g: [0, 0, -1] }, gear: [{ t: 'dumbbells' }], t: 'the weights locked out overhead' },
  overkb: { arms: { at: [0.24, 0.53, 0], e: [0.5, 0, -0.1], g: [-1, 0, 0] }, gear: [{ t: 'kettlebells', over: 1 }], t: 'the kettlebell locked out overhead, resting on your forearm' },
  head: { arms: { at: [0.11, 0.2, -0.03], e: [0.6, 0.15, -0.1], open: [-0.6, 0, 1], d: [-0.6, 0.3, 0], cl: 0.3, soft: 1 }, gear: [], t: 'your hands behind your head, elbows wide' },
  zercher: { arms: { a: [22, 20, 118], h: [-0.25, 0.2, 1], g: [1, 0, 0], soft: 1, loose: [0, 0, -1] }, gear: [{ t: 'crookbar' }], t: 'a barbell in the crooks of your elbows' },
  trap: { arms: { a: [7, 90, 4], h: [0, 0, 1], g: [0, 0, 1], ref: 'world' }, gear: [{ t: 'trapbar' }], t: 'the trap bar by its handles' }
 }
 const withHold = (S, load) => put(S, both((HOLD[load] || HOLD.none).arms))
 const holdGear = o => clone((HOLD[o.load] || HOLD.none).gear)
 const START = o => o.load && !['none', 'hips', 'sidesfree'].includes(o.load) ? 'Hold ' + (o.one ? HOLD[o.load].t.replace('in each hand by your sides', 'in one hand by your side').replace('the weights', 'the weight').replace('on each shoulder', 'on one shoulder').replace('in each hand, resting on your forearms', 'in one hand, resting on your forearm') : HOLD[o.load].t) + '. ' : ''
 const oneArm = (S, o, spare) => o.one ? put(S, { r: spare || ONHIP }) : S

 /* ---------- Weights, cables and bands ---------- */
 const isBar = o => ['barbell', 'ezbar', 'emptybar', 'shortbar', 'dowel'].includes(o.gear)
 const loadGear = (o, d) => { const k = o.gear || d || 'dumbbells'; return { t: k, ...(o.one && ['dumbbells', 'kettlebells', 'handles'].includes(k) ? { hands: ['Left'] } : {}) } }
 /* Where a cable or band comes from, in metres, and what is on the end of it. */
 function pull(o, from) {
  const at = from.slice(), g = [], band = o.line === 'band', end = o.handle || 'D'
  if (o.line === 'cable') g.push({ t: 'tower', hole: from[1] < 0.5 ? 1 : from[1] < 1 ? 5 : from[1] < 1.35 ? 8 : from[1] < 1.7 ? 11 : 16, at, turn: from[2] > 0 ? 180 : 0 })
  else if (from[1] > 0.2) g.push({ t: 'post', x: from[0], z: from[2], h: 2.2 })
  g.push({ t: 'lines', from: at, to: end === 'bar' ? ['mid'] : o.one ? ['Left'] : ['Left', 'Right'], handle: end === 'bar' ? '' : end, kind: band ? 'green' : 'rubber', r: band ? 0.006 : 0.0035, knot: 0.17 })
  if (end === 'bar') g.push({ t: 'shortbar', len: o.len || 0.55 })
  return g
 }
 const underfoot = o => [{ t: 'lines', from: [[0.13, 0.02, 0.03], [-0.13, 0.02, 0.03]], to: o.one ? ['Left'] : ['Left', 'Right'], handle: 'D', kind: 'green', r: 0.006 }]
 const twoPosts = (o, x, y, z) => [{ t: 'post', x: x + 0.05, z }, { t: 'post', x: -x - 0.05, z }, { t: 'lines', from: [[x, y, z], [-x, y, z]], to: o.one ? ['Left'] : ['Left', 'Right'], handle: 'D', kind: o.line === 'band' ? 'green' : 'rubber', r: o.line === 'band' ? 0.006 : 0.0035 }]
 const kit = (o, d, from) => o.line ? pull(o, from) : [loadGear(o, d)]
 const word = o => o.line === 'cable' ? 'the cable' : o.line === 'band' ? 'the band' : isBar(o) ? 'the bar' : o.one ? 'the weight' : 'the weights'

 /* Hands placed at a point in the room, mirrored for the right. */
 const handsAt = (x, y, z, e, g, more) => { const l = { at: [x, y, z], ref: 'world', e: e || [0.3, 0, -0.4], g: g || [-1, 0, 0], soft: 1, ...more }; return { l, r: put(l, { at: [-x, y, z] }) } }
 const palms = (x, y, z, d, e) => handsAt(x, y, z, e || [0.3, 0.1, -0.3], 0, { open: [0, -1, 0], ow: 1, d: d || [0, 0, 1], cl: 0.06 })
 const squatAt = (deep, w, ty, lean) => put(S0, { hip: [0, 0.925 - 0.45 * deep, -0.21 * deep], pitch: (lean == null ? 34 : lean) * deep, sp: [-4 * deep, 0, 0], nk: [-16 * deep, 0, 0], ...feet(w, 0, ty, { k: SQ }) })

 global.MOVE_FAMILIES = F
 global.MoveBase = { F, clone, mirror, put, both, feet, S0, HANG, ONHIP, stand, KNEEL, SQ, P3, lift, lower, altern, hold, reachHold, path, cycle, POST, post, HOLD, withHold, holdGear, START, oneArm, isBar, loadGear, pull, underfoot, twoPosts, kit, word, handsAt, palms, squatAt }
 const FULL_REACH = { pullup: 0.68, 'pullup|under': 0.606, 'pullup|neutral': 0.606, pulldown: 0.648, hangraise: 0.592, lever: 0.64, arnold: 0.625, ohp: 0.622, rollout: 0.63, handstand: 0.53 }
 const HANGS = ['deadlift', 'swing', 'slrdl', 'clean']
 global.makeMove = id => {
  const cut = id.indexOf('|'), opts = JSON.parse(id.slice(cut + 1)), m = F[id.slice(0, cut)](opts)
  if (opts.rails && m.gear.some(g => g.t === 'barbell')) m.gear = [...m.gear, { t: 'rails' }]
  // How far the hand is from the wrist, seen from the shoulder, differs with the grip: this straightens the elbow for each.
  const fam = id.slice(0, cut), fl = fam === 'pullup' && opts.w > 0.4 ? 0.662 : opts.behind && fam !== 'shrug' ? 0.652 : opts.wall ? 0.515 : FULL_REACH[fam + '|' + (opts.grip || '')] || FULL_REACH[fam]
  if (fl) m.keys.forEach(([, S]) => { for (const k of ['l', 'r']) if (S[k] && S[k].at && S[k].ref !== 'world') S[k].fl = fl })
  if (HANGS.includes(fam)) m.keys.forEach(([, S]) => { for (const k of ['l', 'r']) if (S[k] && S[k].at && S[k].ref === 'world') S[k].ws = 1 })
  m.oneBar = !!(opts.one && m.gear.some(g => ['barbell', 'ezbar', 'emptybar'].includes(g.t)))
  m.cam = m.cam || [0.7, 0.16]; m.sec = m.sec || 4.8; m.secd = (m.secd || []).filter(x => !m.pri.includes(x))
  m.phaseAt = p => { let i = 0; m.phases.forEach(([t], n) => { if (p >= t) i = n }); return i }
  return m
 }
})(typeof window !== 'undefined' ? window : globalThis)
