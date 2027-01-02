/* The movement engine behind most 3D guides.
   A move is a list of key poses in time. A pose is plain numbers, so poses blend, mirror and
   combine: a body position, what the legs do, what the arms do, and what is held.
   Metres and degrees. +x is his left, +y up, +z the way he faces. */
;(function (global) {
 'use strict'
 const K = () => global.GuideKit

 /* ---------- Blending ---------- */
 const mix = (a, b, t) => {
  if (typeof a === 'number') return typeof b === 'number' ? a + (b - a) * t : a
  if (Array.isArray(a)) return Array.isArray(b) ? a.map((x, i) => mix(x, b[i], t)) : a
  if (a && typeof a === 'object') {
   if (!b || typeof b !== 'object') return a
   const o = {}
   for (const k in a) o[k] = k in b ? mix(a[k], b[k], t) : a[k]
   return o
  }
  return t < 0.5 || b === undefined ? a : b
 }
 /* Limbs described in different ways (planted foot and free leg, say) are each solved, then blended. */
 const limbKind = l => !l ? '' : (l.f ? 'f' : l.at ? 'p' + (l.ref || '') : 'a' + (l.ref || '')) + (l.open ? 'o' + (l.ow || '') : l.loose ? 'l' : '')
 const mixState = (A, B, t) => {
  const S = mix(A, B, t)
  for (const k of ['L', 'R', 'l', 'r']) if (A[k] && B[k] && limbKind(A[k]) !== limbKind(B[k])) S[k] = t <= 0 ? A[k] : t >= 1 ? B[k] : { from: A[k], to: B[k], t }
  if (A.pin && B.pin) for (const k of ['l', 'r']) if (!A.pin[k] !== !B.pin[k]) { S.pin[k] = A.pin[k] || B.pin[k]; S.pin[k + 'w'] = A.pin[k] ? 1 - t : t }
  return S
 }
 const clone = o => JSON.parse(JSON.stringify(o))
 /* Left becomes right: limbs swap and sideways numbers change sign. */
 const mirror = S => {
  const o = clone(S)
  const flipFoot = l => { if (l && l.f) l.f[0] = -l.f[0]; return l }
  ;[o.L, o.R] = [flipFoot(o.R), flipFoot(o.L)]
  ;[o.l, o.r] = [o.r, o.l]
  if (o.pin) { const fx = v => v && [-v[0], v[1], v[2]]; [o.pin.l, o.pin.r] = [fx(o.pin.r), fx(o.pin.l)] }
  for (const k of ['l', 'r']) if (o[k] && o[k].ref === 'world' && o[k].at) o[k].at[0] = -o[k].at[0]
  o.hip[0] = -o.hip[0]; o.yaw = -(o.yaw || 0); o.roll = -(o.roll || 0)
  if (o.sp) { o.sp[1] = -o.sp[1]; o.sp[2] = -o.sp[2] }
  if (o.nk) { o.nk[1] = -(o.nk[1] || 0) }
  if (o.shl || o.shr) [o.shl, o.shr] = [o.shr, o.shl]
  return o
 }

 /* ---------- Posing ---------- */
 const DOWN = [0.06, 0.05, 0.5]
 /* Ankle, toe and sole directions for a foot on the floor. */
 function footPlan(side, leg, kit) {
  const { V, rad, rot, sgn } = kit, s = sgn(side), turn = rot(V(0, 1, 0), s * (leg.ty == null ? 7 : leg.ty)), F = kit.facing()
  const lift = rad(leg.hl || 0), toe = V(0, -Math.sin(lift), Math.cos(lift)), up = V(0, Math.cos(lift), Math.sin(lift))
  // A lifted heel pivots on the ball of the foot, lifted toes pivot on the heel.
  const d = leg.hl > 0 ? 0.115 : -0.055, ankle = V(0, 0, d).addScaledVector(up, 0.072).addScaledVector(toe, -d)
  for (const v of [toe, up, ankle]) v.applyQuaternion(turn).applyQuaternion(F)
  return { toe, up, ankle: ankle.add(V(...leg.f)) }
 }
 /* Keep a free leg out of the floor: raise the ankle just enough, bending the knee the way it already points. */
 function floorLeg(a, side) {
  const b = a.bones, v = new THREE.Vector3(), y = n => b[side + n].getWorldPosition(v).y
  const deep = Math.max(0.018 - y('ToeBase'), 0.045 - y('Foot')); if (deep <= 0) return
  const foot = b[side + 'Foot'], q = foot.getWorldQuaternion(new THREE.Quaternion()), at = foot.getWorldPosition(new THREE.Vector3()); at.y += deep
  const hip = b[side + 'UpLeg'].getWorldPosition(new THREE.Vector3()), knee = b[side + 'Leg'].getWorldPosition(new THREE.Vector3())
  const pole = knee.clone().add(knee.clone().sub(hip.clone().add(at).multiplyScalar(0.5)).multiplyScalar(4)).add(new THREE.Vector3(0, 0.1, 0))
  a.solveTwoBoneIK(b[side + 'UpLeg'], b[side + 'Leg'], foot, a.lengths.lThigh, a.lengths.lShin, at, pole)
  foot.quaternion.copy(b[side + 'Leg'].getWorldQuaternion(new THREE.Quaternion()).invert().multiply(q)); foot.updateMatrixWorld(true)
 }
 function applyLeg(a, side, leg, kit) {
  const { V, rad, sgn } = kit, s = sgn(side), b = a.bones
  if (leg.from) {
   const names = ['UpLeg', 'Leg', 'Foot'].map(n => side + n)
   applyLeg(a, side, leg.from, kit); const q = names.map(n => b[n].quaternion.clone())
   applyLeg(a, side, leg.to, kit); names.forEach((n, i) => b[n].quaternion.copy(q[i].slerp(b[n].quaternion, leg.t))); b[names[0]].updateMatrixWorld(true)
   return 0
  }
  if (leg.f) {
   const { toe, up, ankle } = footPlan(side, leg, kit), sole = ankle.addScaledVector(up, -0.072), k = leg.k || DOWN
   return kit.foot(a, side, sole, V(...k), toe, up)
  }
  // Free leg: thigh angle from straight down, which way it swings, and the knee bend.
  const Q = leg.ref === 'world' ? kit.facing() : a.root.quaternion
  const [el, az, bend] = leg.a, e = rad(el), z = rad(az)
  const thigh = V(Math.sin(e) * Math.sin(z) * s, -Math.cos(e), Math.sin(e) * Math.cos(z))
  const h = leg.h ? V(leg.h[0] * s, leg.h[1], leg.h[2]) : V(0, Math.sin(e) * Math.cos(z) > 0.5 ? -1 : -0.2, -1)
  h.addScaledVector(thigh, -h.dot(thigh)).normalize()
  const shin = thigh.clone().multiplyScalar(Math.cos(rad(bend))).addScaledVector(h, Math.sin(rad(bend)))
  const w = v => v.clone().applyQuaternion(Q)
  a.aimBoneToDir(b[side + 'UpLeg'], b[side + 'Leg'], w(thigh))
  a.aimBoneToDir(b[side + 'Leg'], b[side + 'Foot'], w(shin))
  // Foot at right angles to the shin, or pointed.
  const up = shin.clone().negate(), fwd = h.clone().multiplyScalar(-Math.cos(rad(bend))).addScaledVector(thigh, Math.sin(rad(bend)))
  const point = rad(leg.pt || 0)
  const toe = fwd.clone().multiplyScalar(Math.cos(point)).addScaledVector(shin, Math.sin(point))
  const u2 = up.clone().multiplyScalar(Math.cos(point)).addScaledVector(fwd, Math.sin(point))
  kit.orientFoot(a, side, w(toe), w(u2))
  return 0
 }

 function chestFrame(a) {
  const b = a.bones.Spine2, q = b.getWorldQuaternion(new THREE.Quaternion())
  return q.multiply(a._chestRest.clone().invert())
 }
 const GRIPR = 0.0145
 /* Poses are written as if the arm were 0.53 long from shoulder to grip. The real one is longer, so far
    targets move out until the elbow is nearly straight, and near ones stay where they are. */
 const FULL = 0.607
 const stretch = (d, full) => d < 0.36 ? d : Math.min(full, 0.36 + (d - 0.36) * (full - 0.36) / 0.15)
 /* Where an arm spec puts the hand, its elbow, and the directions it uses. */
 function armPlan(a, side, arm, kit, Qt) {
  if (arm.from) {
   const A = armPlan(a, side, arm.from, kit, Qt), B = armPlan(a, side, arm.to, kit, Qt), t = arm.t, near = t < 0.5 ? A : B
   const pole = A.pole.lerp(B.pole, t); pole.isVector3World = true
   if (A.g.dot(B.g) < -0.9) A.g.add(new THREE.Vector3(0.1, 0.1, 0.3).applyQuaternion(kit.facing()))
   return { at: A.at.lerp(B.at, t), pole, g: A.g.lerp(B.g, t).normalize(), w: near.w, fore: near.fore }
  }
  const { V, rad, sgn } = kit, s = sgn(side)
  const Q = arm.ref === 'chest' || !arm.ref ? Qt : (arm.ref === 'body' ? a.root.quaternion : kit.facing())
  const w = (v, q) => V(v[0] * s, v[1], v[2]).applyQuaternion(q || Q)
  const sh = kit.shoulderAt(a, side)
  const gq = arm.gw ? kit.facing() : Q
  const g = arm.g ? w(arm.g, gq).normalize() : w([0, 0, 1], gq)
  if (arm.at) {
   const mid = kit.shoulderAt(a, 'Left').add(kit.shoulderAt(a, 'Right')).multiplyScalar(0.5)
   const at = arm.ref === 'world' ? V(...arm.at) : mid.add(w(arm.at))
   // Hands placed in the room stay put, unless the weight hangs from them and is clear of the floor.
   const free = arm.ref !== 'world' ? 1 : arm.ws ? Math.max(0, Math.min(1, (at.y - 0.26) / 0.14)) : 0
   if (free) { const d = at.distanceTo(sh), k = 1 + (stretch(d, arm.fl || (arm.open ? 0.55 : FULL)) / d - 1) * free; at.sub(sh).multiplyScalar(k).add(sh) }
   const pole = sh.clone().add(w(arm.e || [0.3, -0.4, -0.2])); pole.isVector3World = true
   return { at, pole, g, w }
  }
  const [el, az, bend] = arm.a, e = rad(el), z = rad(az), h = arm.h || [0, 0, 1]
  const U = V(Math.sin(e) * Math.sin(z), -Math.cos(e), Math.sin(e) * Math.cos(z)), H = V(...h)
  H.addScaledVector(U, -H.dot(U)); if (H.lengthSq() < 1e-4) H.set(0, 0, 1); H.normalize()
  const F = U.clone().multiplyScalar(Math.cos(rad(bend))).addScaledVector(H, Math.sin(rad(bend)))
  const arr = v => w([v.x, v.y, v.z])
  const elbow = sh.clone().addScaledVector(arr(U), a.lengths.lUpperArm)
  const at = elbow.clone().addScaledVector(arr(F), a.lengths.lForeArm + (arm.loose ? 0.07 : 0.1))
  const pole = elbow.clone().addScaledVector(arr(H), -0.25); pole.isVector3World = true
  return { at, pole, g, w, fore: arr(F) }
 }

 function poseState(a, S, rig) {
  const kit = K(), { V, SIDES } = kit
  let hip = S.hip.slice(), pitch = S.pitch || 0
  const place = () => {
   kit.body(a, hip[0], hip[1], hip[2], pitch, S.yaw || 0, S.roll || 0)
   if (!a._chestRest) {
    const q = a.root.quaternion.clone()
    a._chestRest = q.invert().multiply(a.bones.Spine2.getWorldQuaternion(new THREE.Quaternion()))
   }
   const sp = S.sp || [0, 0, 0], nk = S.nk || [0, 0, 0]
   kit.spine(a, sp[0], sp[1], sp[2]); kit.neck(a, nk[0], nk[1] || 0, nk[2] || 0)
   SIDES.forEach((s, i) => { const v = (i ? S.shr : S.shl) || S.sh; if (v) kit.shoulder(a, s, v[0], v[1]) })
  }
  place()
  // Propped on one elbow: lift or lower the body until the upper arm stands on the floor.
  if (S.prop) { hip[1] += S.prop * (a.lengths.lUpperArm + 0.05 - kit.shoulderAt(a, 'Right').y); place() }
  const arms = { Left: S.l, Right: S.r }
  // Hands fixed to something solid: move the body so they land there.
  if (S.pin) {
   for (let k = 0; k < (S.pin.feet ? 4 : 2); k++) {
    const Qt = chestFrame(a), off = V(0, 0, 0); let n = 0
    SIDES.forEach((s, i) => {
     const to = i ? S.pin.r : S.pin.l, w = i ? S.pin.rw : S.pin.lw
     if (!to || w !== undefined) return
     off.add(V(...to)).sub(armPlan(a, s, arms[s], kit, Qt).at); n++
    })
    off.multiplyScalar(1 / n)
    hip = [hip[0] + (S.pin.free ? 0 : off.x), hip[1] + off.y, hip[2] + off.z]
    if (S.pin.feet) {
     // Turn about the hands until the legs are straight down to the feet.
     const ankle = S.L.f ? footPlan('Left', S.L, kit).ankle : S.R.f ? footPlan('Right', S.R, kit).ankle : V(...S.pin.feet), hand = S.pin.l || S.pin.r
     const ry = hip[1] - hand[1], rz = hip[2] - hand[2], want = S.pin.leg || 0.855
     const gap = d => { if (S.pin.knee) return hand[1] + ry * Math.cos(d) - rz * Math.sin(d) - S.pin.knee * Math.cos(kit.rad(pitch) + d) - 0.06; const c = Math.cos(d), q = Math.sin(d); return Math.hypot(hand[1] + ry * c - rz * q - ankle.y, hand[2] + ry * q + rz * c - ankle.z) - want }
     let best = 0, score = 9
     for (let d = -45; d <= 45; d += 0.5) { const e = Math.abs(gap(kit.rad(d))) + Math.abs(d) * 0.0004; if (e < score) { score = e; best = d } }
     pitch += best
    }
    place()
   }
  }
  const miss = []
  miss.push(applyLeg(a, 'Left', S.L, kit), applyLeg(a, 'Right', S.R, kit))
  SIDES.forEach((s, i) => { if (!(i ? S.R : S.L).f) floorLeg(a, s) })
  const Qt = chestFrame(a), held = {}
  a._held = {}
  SIDES.forEach((s, i) => {
   let arm = arms[s]
   if (!arm) return
   const plan = armPlan(a, s, arm, kit, Qt), pinned = S.pin && (i ? S.pin.r : S.pin.l)
   if (pinned) { const w = i ? S.pin.rw : S.pin.lw; if (w === undefined) plan.at.set(...pinned); else plan.at.lerp(V(...pinned), w) }
   // A hand travelling to or from the floor lifts on the way instead of sweeping through it.
   if (arm.from) { const low = Math.max(0, 1 - plan.at.y / 0.3); plan.at.y = Math.max(0.03, plan.at.y + 0.16 * low * Math.sin(Math.PI * arm.t)) }
   if (arm.from) arm = { ...(arm.t < 0.5 ? arm.from : arm.to), soft: 1 }
   if (arm.open) {
    const palm = plan.w(arm.open, arm.ow ? kit.facing() : null).normalize(), fingers = plan.w(arm.d || [0, 0, 1], arm.ow ? kit.facing() : null)
    const e = kit.rest(a, s, plan.at, fingers, palm, plan.pole, arm.cl == null ? 0.15 : arm.cl)
    if (!arm.soft) miss.push(e)
    held[s] = { at: plan.at, axis: plan.g, palm }
   } else if (arm.loose) {
    const fore = plan.fore || V(0, -1, 0)
    a.solveTwoBoneIK(a.bones[s + 'Arm'], a.bones[s + 'ForeArm'], a.bones[s + 'Hand'], a.lengths.lUpperArm, a.lengths.lForeArm, plan.at.clone().addScaledVector(fore, -0.07), plan.pole)
    kit.rest(a, s, plan.at, fore, plan.w(arm.loose), plan.pole, 0.4)
    held[s] = { at: plan.at, axis: plan.g }
   } else {
    const e = kit.hold(a, s, { point: plan.at, axis: plan.g }, null, plan.pole, arm.c ? { x: arm.c[0], y: arm.c[1], z: arm.c[2] } : null, arm.rad || GRIPR)
    if (!arm.soft) miss.push(e)
    held[s] = a._held[s]
   }
  })
  return { miss, held, Qt, hip, pitch }
 }

 /* ---------- Equipment ---------- */
 let mats = null
 const mat = () => mats || (mats = {
  pad: ['#15181d', 0.75, 0.05], steel: ['#3b424c', 0.38, 0.7], dark: ['#1c2026', 0.5, 0.35], rubber: ['#101216', 0.9, 0.02],
  wood: ['#b98d5a', 0.75, 0], green: ['#4c9a23', 0.55, 0.05], grey: ['#8d96a1', 0.8, 0.05], rope: ['#c9b28a', 0.95, 0], sand: ['#4a4f45', 0.9, 0]
 })
 class Props {
  constructor() { this.group = new THREE.Group(); this.trash = []; this.cache = {} }
  m(kind) {
   const k = 'm' + kind
   if (!this.cache[k]) { const [color, roughness, metalness] = mat()[kind]; this.trash.push(this.cache[k] = new THREE.MeshStandardMaterial({ color, roughness, metalness })) }
   return this.cache[k]
  }
  add(geo, kind, x, y, z, parent) {
   const o = new THREE.Mesh(geo, this.m(kind)); this.trash.push(geo)
   o.castShadow = o.receiveShadow = true; o.position.set(x || 0, y || 0, z || 0); (parent || this.group).add(o); return o
  }
  box(w, h, d, kind, x, y, z, parent) {
   // A rounded box reads as a cushion or welded tube rather than a plain block.
   const r = Math.min(0.018, w / 3, h / 3, d / 3), s = new THREE.Shape(), a = w / 2 - r, b = h / 2 - r
   s.absarc(a, b, r, 0, Math.PI / 2); s.absarc(-a, b, r, Math.PI / 2, Math.PI); s.absarc(-a, -b, r, Math.PI, Math.PI * 1.5); s.absarc(a, -b, r, Math.PI * 1.5, Math.PI * 2)
   const g = new THREE.ExtrudeGeometry(s, { depth: d - 2 * r, bevelThickness: r, bevelSize: 0, bevelSegments: 2, curveSegments: 4 }); g.translate(0, 0, -d / 2 + r)
   return this.add(g, kind, x, y, z, parent)
  }
  rod(r, len, kind, parent) { return this.add(new THREE.CylinderGeometry(r, r, len, 18), kind, 0, 0, 0, parent) }
  ball(r, kind) { return this.add(new THREE.SphereGeometry(r, 36, 24), kind) }
  gym(make) { const o = make(); o.traverse(x => { if (x.isMesh) { x.castShadow = true; x.receiveShadow = true } }); this.group.add(o); return o }
  /* A cylinder stretched between two points each frame. */
  line(r, kind) { const o = this.add(new THREE.CylinderGeometry(r, r, 1, 10), kind); o.userData.line = true; return o }
 }
 const between = (o, a, b) => {
  const d = b.clone().sub(a), n = d.length()
  o.position.copy(a).add(b).multiplyScalar(0.5); o.scale.set(1, Math.max(0.001, n), 1)
  if (n > 1e-5) o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.divideScalar(n))
 }
 const basis = (o, x, y) => { const X = x.clone().normalize(), Y = y.clone().addScaledVector(X, -y.dot(X)).normalize(); o.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, X.clone().cross(Y))) }
 const mid = h => h.Left.at.clone().add(h.Right.at).multiplyScalar(0.5)
 const V3 = (x, y, z) => new THREE.Vector3(x, y, z)

 /* Each item builds once and returns what to do every frame. f = {held, a, S, Qt, w} */
 const GEAR = {
  /* Loads in the hands */
  barbell: (P, o) => { const g = P.gym(() => GYM3D.buildLoadedBarbell(o.plates || [15])); centre(g, 'x'); return f => bar(g, f) },
  emptybar: (P, o) => { const g = P.gym(() => GYM3D.build('olympic-barbell', { detail: 'low' })); centre(g, 'all'); return f => bar(g, f) },
  /* Smith machine: fixed uprights with a carriage that slides with the bar. */
  rails: P => {
   const posts = [-1, 1].flatMap(s => { const r = P.rod(0.016, 2.25, 'steel'); r.position.set(s * 0.58, 1.13, 0); return [r, P.box(0.07, 2.3, 0.07, 'dark', s * 0.58, 1.15, 0), P.box(0.08, 0.06, 1.1, 'dark', s * 0.58, 0.03, 0)] })
   const top = P.box(1.24, 0.07, 0.07, 'dark', 0, 2.3, 0), cars = [-1, 1].map(s => [P.box(0.06, 0.13, 0.075, 'grey', s * 0.58, 1, 0), P.box(0.03, 0.045, 1, 'grey', s * 0.58, 1, 0)])
   let z0 = null
   return f => {
    const m = f.one ? f.held.Left.at : mid(f.held); if (z0 === null) { z0 = m.z - 0.1; posts.forEach((o, i) => { o.position.z = z0 - (i % 3 === 1 ? 0.07 : 0) }); top.position.z = z0 - 0.07 }
    cars.forEach(([c, arm]) => { c.position.y = m.y; c.position.z = z0; arm.position.y = m.y; arm.position.z = (z0 + m.z) / 2; arm.scale.z = Math.abs(m.z - z0) + 0.03 })
   }
  },
  ezbar: (P) => { const g = P.gym(() => GYM3D.buildLoadedEzBar()); centre(g, 'x'); return f => bar(g, f) },
  shortbar: (P, o) => { const g = new THREE.Group(); P.group.add(g); const r = P.rod(0.0145, o.len || 0.5, 'steel', g); r.rotation.z = Math.PI / 2; return f => bar(g, f) },
  dowel: (P, o) => { const g = new THREE.Group(); P.group.add(g); const r = P.rod(0.0145, o.len || 1.3, o.kind || 'wood', g); r.rotation.z = Math.PI / 2; return f => bar(g, f) },
  dumbbells: (P, o) => {
   const list = (o.hands || ['Left', 'Right']).map(s => [s, P.gym(() => GYM3D.buildSingleDumbbell())])
   return f => list.forEach(([s, g]) => { const h = f.held[s]; g.position.copy(h.at); basis(g, h.axis, Math.abs(h.axis.y) > 0.9 ? V3(0, 0, 1) : V3(0, 1, 0)) })
  },
  /* One dumbbell upright between two hands, as in a goblet squat */
  dumbbell1: (P, o) => { const g = P.gym(() => GYM3D.buildSingleDumbbell()); return f => { g.position.copy(mid(f.held)).add(f.w(o.off || [0, 0, 0])); basis(g, f.w(o.axis || [0, 1, 0]), f.w([0, 0, 1])) } },
  kettlebells: (P, o) => {
   const list = (o.hands || ['Left', 'Right']).map(s => [s, P.gym(() => GYM3D.buildSingleKettlebell())])
   return f => list.forEach(([s, g]) => {
    const h = f.held[s], hang = o.rack ? f.w([s === 'Left' ? 0.8 : -0.8, -0.25, 0.25]) : (o.up ? V3(0, 1, 0) : V3(0, -1, 0))
    // rest: 0 hangs from the hand in line with the arm, 1 has rolled over to lie on the back of the forearm.
    const turn = (f.S.rest || 0) * 2.63
    const fore = f.S.rest !== undefined ? h.along.clone().multiplyScalar(Math.cos(turn)).addScaledVector(h.palm, -Math.sin(turn)) : o.over ? h.along.clone().negate().addScaledVector(h.palm, -0.55) : hang
    basis(g, h.axis, fore.negate()); g.position.copy(h.at).add(V3(0, -0.262, 0).applyQuaternion(g.quaternion))
   })
  },
  kettlebell1: (P, o) => { const g = P.gym(() => GYM3D.buildSingleKettlebell()); return f => {
   const x = f.held.Left.at.clone().sub(f.held.Right.at), d = o.follow ? f.held.Left.along.clone().add(f.held.Right.along) : f.w(o.hang || [0, -1, 0])
   basis(g, x.lengthSq() > 1e-4 ? x : V3(1, 0, 0), d.negate()); g.position.copy(mid(f.held)).add(V3(0, -(o.low || 0.262), 0).applyQuaternion(g.quaternion)) } },
  plate: (P, o) => { const g = P.gym(() => GYM3D.buildSinglePlate()); return f => { basis(g, f.held.Left.at.clone().sub(f.held.Right.at), f.w(o.up || [0, 1, 0])); g.position.copy(mid(f.held)).add(V3(0, -0.225, 0).applyQuaternion(g.quaternion)) } },
  medball: (P, o) => { const g = P.ball(o.r || 0.125, 'dark'), b = P.add(new THREE.TorusGeometry((o.r || 0.125) * 0.99, 0.004, 8, 40), 'green', 0, 0, 0, g); b.rotation.x = 0.5; return f => { const m = o.fix || f.S.ball; if (m) g.position.set(...m); else g.position.copy(o.hand ? f.held[o.hand].at : mid(f.held)) } },
  sandbag: (P, o) => { const g = P.add(new THREE.CapsuleGeometry(0.11, 0.5, 8, 20), 'sand'); g.rotation.z = Math.PI / 2; return f => { g.position.copy(mid(f.held)).add(f.w(o.off || [0, 0, 0])) } },
  handles: (P, o) => { const list = (o.hands || ['Left', 'Right']).map(s => [s, P.rod(0.0145, 0.13, 'rubber')]); return f => list.forEach(([s, g]) => { g.position.copy(f.held[s].at); g.quaternion.setFromUnitVectors(V3(0, 1, 0), f.held[s].axis) }) },

  /* Lines from an anchor to the hands or feet: cables, bands, straps, ropes */
  lines: (P, o) => {
   const kind = o.kind || 'rubber', r = o.r || 0.0035, ends = o.to || ['Left', 'Right']
   const list = ends.map(() => P.line(r, kind)), straps = o.handle === 'D' ? ends.map(() => [P.line(0.005, 'rubber'), P.line(0.005, 'rubber'), P.rod(0.0165, 0.125, 'rubber')]) : o.handle === 'ring' ? ends.map(() => [P.add(new THREE.TorusGeometry(0.1, 0.0155, 14, 36), 'wood')]) : []
   const rope = o.handle === 'rope' ? ends.map(() => [P.line(0.0145, 'rubber'), P.add(new THREE.CylinderGeometry(0.023, 0.023, 0.035, 14), 'rubber')]) : []
   return f => {
    const point = e => e === 'Left' || e === 'Right' ? f.held[e].at : (e === 'mid' ? mid(f.held) : f.a.bones[e].getWorldPosition(V3(0, 0, 0)))
    ends.forEach((e, i) => {
     const from = Array.isArray(o.from[0]) ? o.from[i] : o.from
     const A = typeof from === 'string' ? f.a.bones[from].getWorldPosition(V3(0, 0, 0)) : V3(...from), B = point(e)
     if (o.handle === 'ring') {
      const c = B.clone().add(V3(0, 0.1, 0)); straps[i][0].position.copy(c); straps[i][0].rotation.y = Math.atan2(f.held[e].axis.x, f.held[e].axis.z) + Math.PI / 2; between(list[i], A, c.add(V3(0, 0.1, 0)))
     } else if (o.handle === 'D') {
      const ax = f.held[e].axis, toward = A.clone().sub(B).normalize(), join = B.clone().addScaledVector(toward, 0.13)
      between(straps[i][0], B.clone().addScaledVector(ax, 0.062), join); between(straps[i][1], B.clone().addScaledVector(ax, -0.062), join)
      straps[i][2].position.copy(B); straps[i][2].quaternion.setFromUnitVectors(V3(0, 1, 0), ax); between(list[i], A, join)
     } else if (o.handle === 'rope') {
      const c = mid(f.held), join = c.clone().addScaledVector(A.clone().sub(c).normalize(), o.knot || 0.2), out = B.clone().sub(join).normalize()
      between(rope[i][0], join, B.clone().addScaledVector(out, 0.06)); rope[i][1].position.copy(B).addScaledVector(out, 0.066); rope[i][1].quaternion.setFromUnitVectors(V3(0, 1, 0), out)
      between(list[i], A, join)
     } else between(list[i], A, B)
    })
   }
  },
  cuff: (P, o) => { const c = P.add(new THREE.CylinderGeometry(0.052, 0.05, 0.07, 18, 1, true), 'rubber'), l = P.line(0.0035, 'rubber'); return f => {
   const k = f.a.bones[o.leg + 'Foot'].getWorldPosition(V3(0, 0, 0)), n = f.a.bones[o.leg + 'Leg'].getWorldPosition(V3(0, 0, 0)), u = n.sub(k).normalize()
   c.position.copy(k).addScaledVector(u, 0.05); c.quaternion.setFromUnitVectors(V3(0, 1, 0), u); between(l, V3(...o.from), c.position) } },
  loopband: (P, o) => { const n = 14, seg = Array.from({ length: n }, () => P.line(0.006, 'green')); return f => {
   const at = s => { const b = f.a.bones, k = b[s + (o.at === 'ankle' ? 'Foot' : 'Leg')].getWorldPosition(V3(0, 0, 0)), h = b[s + (o.at === 'ankle' ? 'Leg' : 'UpLeg')].getWorldPosition(V3(0, 0, 0)); return [k.lerp(h, 0.16), h.sub(k).normalize()] }
   const [A, ua] = at('Left'), [B] = at('Right'), x = A.clone().sub(B), w = x.length() / 2 + 0.07; x.normalize()
   const z = x.clone().cross(ua).normalize(), c = A.clone().add(B).multiplyScalar(0.5), pt = i => { const t = i / n * Math.PI * 2; return c.clone().addScaledVector(x, Math.cos(t) * w).addScaledVector(z, Math.sin(t) * 0.075) }
   seg.forEach((g, i) => between(g, pt(i), pt(i + 1))) } },
  battleropes: P => { const n = 22, L = ['Left', 'Right'].map(s => [s, Array.from({ length: n }, () => P.line(0.018, 'rubber'))]); P.box(0.12, 0.12, 0.12, 'steel', 0, 0.06, 3.1); return f => L.forEach(([s, seg], k) => {
   const A = f.held[s].at, pt = i => { const t = i / n, env = Math.sin(Math.PI * Math.min(1, t * 1.15)) * (1 - t) ; return V3(A.x * (1 - t), A.y * (1 - t) ** 2.2 + 0.02 + 0.2 * env * (0.5 + 0.5 * Math.sin(t * 15 - f.p * Math.PI * 2 * (f.S.waves || 2) + k * (f.S.both ? 0 : Math.PI))), A.z + (3.1 - A.z) * t) }
   seg.forEach((g, i) => between(g, pt(i), pt(i + 1))) }) },
  jumprope: P => { const n = 24, seg = Array.from({ length: n }, () => P.line(0.004, 'green')); const hs = ['Left', 'Right'].map(s => [s, P.rod(0.0145, 0.16, 'rubber')]); return f => {
   hs.forEach(([s, g]) => { g.position.copy(f.held[s].at); g.quaternion.setFromUnitVectors(V3(0, 1, 0), f.held[s].axis) })
   const A = f.held.Left.at, B = f.held.Right.at, t = f.p * Math.PI * 2 * (f.S.turns || 1), c = A.clone().add(B).multiplyScalar(0.5), R = 0.98
   const pt = i => { const k = i / n, bow = Math.sin(Math.PI * k) ** 0.6; return A.clone().lerp(B, k).add(V3((k < 0.5 ? 1 : -1) * 0.0, -Math.cos(t) * (c.y + 0.0) * bow, Math.sin(t) * R * bow)) }
   seg.forEach((g, i) => between(g, pt(i), pt(i + 1))) } },

  /* Things that stay where they are */
  bench: (P, o) => {
   const h = o.h || 0.42, ang = o.angle || 0, t = 0.075, frame = 'steel'
   if (!ang) { P.box(0.28, t, 1.16, 'pad', 0, h - t / 2, -0.33); for (const z of [-0.78, 0.12]) { P.box(0.05, h - t, 0.05, frame, 0, (h - t) / 2, z); P.box(0.42, 0.045, 0.06, frame, 0, 0.0225, z) } P.box(0.05, 0.05, 0.9, frame, 0, h - t - 0.03, -0.33); return null }
   const r = ang * Math.PI / 180, back = new THREE.Group(); P.group.add(back)
   // The pad lies just behind his spine, which runs through the hips at this angle.
   back.position.set(0, h + 0.115 - 0.108 * Math.cos(r), -0.108 * Math.sin(r)); back.rotation.x = r
   P.box(0.28, t, 0.84, 'pad', 0, -t / 2, -0.48, back)
   if (o.hooks) { for (const x of [-0.13, 0.13]) { const k = P.rod(0.045, 0.2, 'pad'); k.rotation.z = Math.PI / 2; k.position.set(x, 0.3, 0.33) } P.box(0.05, 0.05, 0.5, frame, 0, 0.3, 0.12) }
   P.box(0.3, t, 0.36, 'pad', 0, h - t / 2, 0.1)
   P.box(0.06, 0.05, 1.0, frame, 0, 0.05, -0.25); for (const z of [-0.74, 0.24]) P.box(0.46, 0.05, 0.06, frame, 0, 0.025, z)
   P.box(0.06, h - t, 0.06, frame, 0, (h - t) / 2, 0.1)
   const s = P.line(0.022, frame); between(s, V3(0, 0.05, -0.62), V3(0, h + Math.sin(r) * 0.5 - 0.09, -0.16 - Math.cos(r) * 0.5)); return null
  },
  stool: (P, o) => { const h = o.h || 0.42; P.box(0.34, 0.07, 0.4, 'pad', o.x || 0, h - 0.035, o.z || 0); P.box(0.06, h - 0.07, 0.06, 'steel', o.x || 0, (h - 0.07) / 2, o.z || 0); P.box(0.4, 0.04, 0.4, 'steel', o.x || 0, 0.02, o.z || 0); return null },
  box: (P, o) => { P.box(o.w || 0.6, o.h, o.d || 0.5, o.kind || 'dark', o.x || 0, (o.y || 0) + o.h / 2, o.z || 0); return null },
  step: (P, o) => { P.box(o.w || 0.6, o.h || 0.12, o.d || 0.3, 'dark', o.x || 0, (o.h || 0.12) / 2, o.z || 0); return null },
  pullupbar: (P, o) => { const w = 1.3; const b = P.rod(0.0145, w, 'steel'); b.rotation.z = Math.PI / 2; b.position.set(0, o.h, o.z || 0); for (const x of [-w / 2, w / 2]) { P.box(0.07, o.h + 0.03, 0.07, 'dark', x, (o.h + 0.03) / 2, o.z || 0); P.box(0.07, 0.05, 1.0, 'dark', x, 0.025, o.z || 0) } return null },
  neutralbars: (P, o) => { for (const x of [-o.x, o.x]) { const b = P.rod(0.0145, 0.3, 'steel'); b.rotation.x = Math.PI / 2; b.position.set(x, o.h, 0) } GEAR.pullupbar(P, { h: o.h + 0.03, z: -0.17 }); return null },
  dipbars: (P, o) => { for (const x of [-o.x, o.x]) { const b = P.rod(0.018, 0.62, 'steel'); b.rotation.x = Math.PI / 2; b.position.set(x, o.h, o.z || 0); for (const z of [-0.27, 0.27]) P.box(0.05, o.h, 0.05, 'dark', x * 1.06, o.h / 2, z + (o.z || 0)) ; P.box(0.05, 0.045, 0.75, 'dark', x * 1.06, 0.022, o.z || 0) } if (o.back !== false) P.box(0.7, 0.05, 0.05, 'dark', 0, 0.022, -0.35 + (o.z || 0)); return null },
  parallettes: (P, o) => { for (const x of [-o.x, o.x]) { const b = P.rod(0.0145, 0.34, 'steel'); b.rotation.x = Math.PI / 2; b.position.set(x, o.h, o.z || 0); for (const z of [-0.13, 0.13]) P.box(0.03, o.h, 0.03, 'dark', x, o.h / 2, z + (o.z || 0)) } return null },
  wall: (P, o) => { const w = P.box(1.7, 2.3, 0.06, 'grey', 0, 1.15, (o.z || 0) + (o.z < 0 ? -0.03 : 0.03)); w.castShadow = false; return null },
  post: (P, o) => { P.box(0.08, o.h || 2.1, 0.08, 'dark', o.x || 0, (o.h || 2.1) / 2, o.z || 0); P.box(0.5, 0.05, 0.5, 'dark', o.x || 0, 0.025, o.z || 0); return null },
  mat: (P, o) => { P.box(0.66, 0.02, 1.85, 'dark', 0, 0.006, o.z || 0); return null },
  swissball: (P, o) => { const b = P.ball(o.r || 0.3, 'grey'); b.position.set(...(o.at || [0, 0.3, 0])); return f => { if (f.S.ball) b.position.set(...f.S.ball) } },
  bosu: (P, o) => { const g = P.add(new THREE.SphereGeometry(0.3, 36, 16, 0, Math.PI * 2, 0, Math.PI / 2), 'grey', ...(o.at || [0, 0.04, 0])); g.scale.y = o.flat ? -0.7 : 0.7; if (o.flat) { g.position.y = 0.23; g.material.side = THREE.DoubleSide } const b = P.add(new THREE.CylinderGeometry(0.32, 0.32, 0.045, 40), 'dark', g.position.x, o.flat ? 0.235 : 0.022, g.position.z); return null },
  roller: (P, o) => { const g = P.gym(() => GYM3D.buildSingleFoamRoller()); if (o.along) g.rotation.y = Math.PI / 2; g.position.set(...(o.at || [0, 0.07, 0])); return f => { if (f.S.ball) g.position.set(...f.S.ball) } },
  abwheel: P => { const g = new THREE.Group(); P.group.add(g); const w = P.add(new THREE.CylinderGeometry(0.085, 0.085, 0.05, 32), 'dark', 0, 0, 0, g); w.rotation.z = Math.PI / 2; const h = P.rod(0.0145, 0.36, 'steel', g); h.rotation.z = Math.PI / 2; return f => g.position.copy(mid(f.held)) },
  sliders: P => { const L = ['Left', 'Right'].map(s => [s, P.add(new THREE.CylinderGeometry(0.1, 0.1, 0.014, 28), 'dark')]); return f => L.forEach(([s, g]) => { const t = f.a.bones[s + 'ToeBase'].getWorldPosition(V3(0, 0, 0)); g.position.set(t.x, 0.004, t.z) }) },
  sled: (P, o) => { const g = new THREE.Group(); P.group.add(g); P.box(0.62, 0.06, 1.0, 'dark', 0, 0.05, 0, g); for (const x of [-0.24, 0.24]) { const r = P.rod(0.0175, 0.95, 'steel', g); r.position.set(x, 0.53, -0.42) } const q = P.gym(() => GYM3D.buildSinglePlate()); q.rotation.x = -Math.PI / 2; q.position.set(0, 0.12, 0.35); g.add(q); g.position.z = o.z; return null },
  tyre: (P, o) => { const g = P.add(new THREE.TorusGeometry(0.42, 0.16, 20, 48), 'rubber'); if (!o.stand) g.rotation.x = Math.PI / 2; g.position.set(0, o.stand ? 0.58 : 0.16, o.z || 0.8); return f => { const t = f.S.tyre; if (t) { g.rotation.x = Math.PI / 2 - t[0] * Math.PI / 180; g.position.set(0, t[1], t[2]) } } },
  tower: (P, o) => {
   // The real cable column, with its loose handle and last stretch of cable swapped for ours.
   const g = P.gym(() => GYM3D.build('cable-column', {})); g.userData.setCarriageHeight(o.hole); g.userData.setPull(0.02)
   g.traverse(x => { if (x.isMesh && /^(D-handle|carabiner|cable( |$)|cable stop)/i.test(x.name)) x.visible = false })
   g.updateMatrixWorld(true); const b = K().meshBox(g, /swivel head \(sheave\)/i).getCenter(V3(0, 0, 0))
   g.rotation.y = (o.turn || 0) * Math.PI / 180; const c = b.applyAxisAngle(V3(0, 1, 0), g.rotation.y)
   g.position.set(o.at[0] - c.x, 0, o.at[2] - c.z); o.at[1] = b.y; return null
  },
  /* A bar pivoting on the floor ahead of him, its near end at S.tip */
  mine: P => { const g = P.gym(() => GYM3D.build('olympic-barbell', { detail: 'low' })); centre(g, 'all'); const pl = P.gym(() => GYM3D.buildSinglePlate()), foot = V3(0, 0.08, 2.15); P.box(0.3, 0.05, 0.3, 'dark', 0, 0.025, 2.15); const pv = P.add(new THREE.SphereGeometry(0.06, 20, 14), 'steel'); pv.position.copy(foot); return f => { const t = V3(...f.S.tip), d = t.clone().sub(foot).normalize(); g.position.copy(t).addScaledVector(d, -1.02); basis(g, d, V3(0, 1, 0)); basis(pl, V3(1, 0, 0).addScaledVector(d, -d.x), d.clone().cross(V3(1, 0, 0)).normalize()); pl.position.copy(t).addScaledVector(d, -0.34).add(V3(0, -0.225, 0).applyQuaternion(pl.quaternion)) } },
  crookbar: P => { const g = P.gym(() => GYM3D.buildLoadedBarbell([15])); centre(g); return f => { const e = s => f.a.bones[s + 'ForeArm'].getWorldPosition(V3(0, 0, 0)), L = e('Left'), R = e('Right'); g.position.copy(L).add(R).multiplyScalar(0.5).add(f.w([0, 0.045, 0.06])); basis(g, L.sub(R), V3(0, 1, 0)) } },
  trapbar: P => { const g = P.gym(() => GYM3D.build('trap-bar', { detail: 'low' })); g.updateMatrixWorld(true); const plates = [-1, 1].map(x => { const q = GYM3D.buildSinglePlate(); q.rotation.y = Math.PI / 2; q.position.set(x * 0.84, 0, 0); g.add(q); return q }); const b = new THREE.Box3(); g.traverse(m => { if (m.isMesh && /raised handle left/i.test(m.name)) b.expandByObject(m) }); const hy = b.max.y - 0.016, ax = new THREE.Box3(); g.traverse(m => { if (m.isMesh && /sleeve-left pipe/i.test(m.name)) ax.expandByObject(m) }); plates.forEach(q => { q.position.y = ax.getCenter(V3(0, 0, 0)).y - 0.225 }); return f => { const m = mid(f.held); g.position.set(m.x, m.y - hy, m.z) } },
  chestpad: (P, o) => { const g = new THREE.Group(); P.group.add(g); g.position.set(...o.hip); g.rotation.x = o.pitch * Math.PI / 180; P.box(0.27, 0.62, 0.07, 'pad', 0, 0.14, 0.155, g); const low = 0.1; for (const q of [-0.05, 0.4]) { const t = V3(0, q, 0.2).applyEuler(g.rotation).add(g.position), l = P.line(0.025, 'steel'); between(l, t, V3(0, 0.03, t.z)); P.box(0.5, 0.05, 0.07, 'steel', 0, 0.025, t.z) } return null },
  benchat: (P, o) => { const g = new THREE.Group(), keep = P.group; P.group = g; GEAR.bench(P, { h: 0.4 }); P.group = keep; g.position.set(o.x, 0, o.z + 0.2); keep.add(g); return null },
  preacherpad: P => { const g = P.box(0.6, 0.06, 0.34, 'pad', 0, 0.905, 0.15); g.rotation.x = 0.82; P.box(0.07, 0.86, 0.07, 'steel', 0, 0.43, 0.24); P.box(0.5, 0.05, 0.07, 'steel', 0, 0.025, 0.24); P.box(0.06, 0.05, 0.5, 'steel', 0, 0.025, 0.02); return null },
  matx: P => { const m = P.box(1.85, 0.02, 0.66, 'dark', 0, 0.006, 0); return null },
  beltplate: P => { const g = P.gym(() => GYM3D.buildSinglePlate()), l = P.line(0.006, 'steel'); return f => { const h = f.a.bones.Hips.getWorldPosition(V3(0, 0, 0)).add(f.w([0, -0.05, 0.13])), b = h.clone().add(V3(0, -0.32, 0.03)); g.scale.setScalar(0.7); g.position.copy(b).add(V3(0, -0.3, 0)); between(l, h, b) } },
  backplate: P => { const g = P.gym(() => GYM3D.buildSinglePlate()); return f => { const b = f.a.bones.Spine2.getWorldPosition(V3(0, 0, 0)).add(f.w([0, 0.1, -0.15])); basis(g, f.w([1, 0, 0]), f.w([0, 1, 0])); g.position.copy(b).add(f.w([0, -0.225, 0])) } },
  lapweight: (P, o) => { const g = P.gym(() => GYM3D.buildSingleDumbbell()); g.scale.setScalar(1.2); return f => { if (o.thigh) { const n = ['LeftUpLeg', 'LeftLeg', 'RightUpLeg', 'RightLeg'].map(k => f.a.bones[k].getWorldPosition(V3(0, 0, 0))); g.position.copy(n[0]).add(n[1]).add(n[2]).add(n[3]).multiplyScalar(0.25); g.position.y += 0.14; return } const q = f.a.root.quaternion, h = f.a.bones.Hips.getWorldPosition(V3(0, 0, 0)).add(V3(0, 0.02, 0.2).applyQuaternion(q)); g.position.copy(h); basis(g, V3(1, 0, 0).applyQuaternion(q), V3(0, 0, 1).applyQuaternion(q)) } },
  kneepads: (P, o) => { const L = ['Left', 'Right'].map(s => [s, P.box(0.05, 0.16, 0.2, 'pad', 0, 0, 0)]), R = ['Left', 'Right'].map(() => P.line(0.02, 'steel')); return f => L.forEach(([s, g], i) => { const k = f.a.bones[s + 'Leg'].getWorldPosition(V3(0, 0, 0)), x = (s === 'Left' ? 1 : -1) * (o.inner ? -0.085 : 0.095); g.position.copy(k).add(V3(x, 0, -0.05)); between(R[i], g.position, V3(s === 'Left' ? 0.12 : -0.12, 0.2, 0.1)) }) },
  captain: P => { P.box(0.36, 0.75, 0.07, 'pad', 0, 1.42, -0.2); for (const x of [-0.27, 0.27]) { P.box(0.1, 0.05, 0.42, 'pad', x, 1.16, 0.03); P.box(0.06, 1.2, 0.06, 'dark', x, 0.6, -0.24); P.box(0.06, 0.05, 1.0, 'dark', x, 0.025, 0); const h = P.rod(0.0145, 0.16, 'rubber'); h.position.set(x, 1.27, 0.2) } return null },
  romanchair: P => { const g = P.box(0.42, 0.24, 0.09, 'pad', 0, 0.83, 0.12); g.rotation.x = 0.72; P.box(0.07, 0.8, 0.07, 'steel', 0, 0.4, 0.16); for (const x of [-0.15, 0.15]) { const k = P.rod(0.045, 0.16, 'pad'); k.rotation.z = Math.PI / 2; k.position.set(x, 0.42, -0.72) } P.box(0.07, 0.07, 1.2, 'steel', 0, 0.05, -0.35); P.box(0.07, 0.4, 0.07, 'steel', 0, 0.22, -0.76); const t = P.box(0.5, 0.03, 0.3, 'dark', 0, 0.24, -0.72); t.rotation.x = 0.75; return null },
  anklehold: P => { const k = P.rod(0.05, 0.5, 'pad'); k.rotation.z = Math.PI / 2; k.position.set(0, 0.17, -0.42); for (const x of [-0.28, 0.28]) P.box(0.05, 0.2, 0.05, 'steel', x, 0.1, -0.42); return null },
  hangrope: P => { const r = P.rod(0.018, 3.2, 'rope'); r.position.set(0, 1.6, 0.02); return null },
  cycle: P => { const w = P.add(new THREE.CylinderGeometry(0.24, 0.24, 0.05, 48), 'dark', 0, 0.3, 0.72); w.rotation.z = Math.PI / 2; P.box(0.24, 0.07, 0.27, 'pad', 0, 0.85, -0.13); const L = [[[0, 0.82, -0.12], [0, 0.3, 0.2]], [[0, 0.3, 0.26], [0, 0.3, 0.72]], [[0, 0.5, 0.06], [0, 0.98, 0.5]], [[0, 0.3, 0.26], [0, 0.06, -0.3]], [[0, 0.3, 0.72], [0, 0.06, 0.8]]]; L.forEach(([a, b]) => between(P.line(0.028, 'steel'), V3(...a), V3(...b))); P.box(0.5, 0.05, 0.06, 'dark', 0, 0.03, -0.3); P.box(0.5, 0.05, 0.06, 'dark', 0, 0.03, 0.8); for (const x of [-0.2, 0.2]) { const h = P.line(0.0145, 'rubber'); between(h, V3(x * 1.15, 1.085, 0.43), V3(x * 0.62, 1.145, 0.56)) } between(P.line(0.02, 'steel'), V3(0, 0.98, 0.5), V3(0, 1.13, 0.55)); between(P.line(0.0145, 'steel'), V3(-0.13, 1.14, 0.55), V3(0.13, 1.14, 0.55)); const c = P.line(0.014, 'steel'), pd = [1, -1].map(x => P.box(0.09, 0.02, 0.1, 'rubber', 0, 0, 0)); return f => ['Left', 'Right'].forEach((s, i) => { const t = f.a.bones[s + 'ToeBase'].getWorldPosition(V3(0, 0, 0)); pd[i].position.copy(t).add(V3(0, -0.045, 0)); if (!i) between(c, pd[0].position, V3(0, 0.3, 0.26)) }) },
  bag: P => { const b = P.add(new THREE.CapsuleGeometry(0.17, 0.85, 10, 30), 'dark', 0, 1.3, 0.78); between(P.line(0.008, 'steel'), V3(0, 1.9, 0.78), V3(0, 2.5, 0.78)); return null },
  doorway: P => { for (const x of [-0.58, 0.58]) P.box(0.1, 2.2, 0.14, 'grey', x, 1.1, 0.16); P.box(1.26, 0.1, 0.14, 'grey', 0, 2.2, 0.16); return null },
  hammer: P => { const h = P.line(0.016, 'wood'), d = P.add(new THREE.CylinderGeometry(0.05, 0.05, 0.17, 24), 'steel'); return f => { const A = f.held.Left.at, B = f.held.Right.at, u = A.clone().sub(B).normalize(), tip = A.clone().addScaledVector(u, 0.5); between(h, B.clone().addScaledVector(u, -0.12), tip); d.position.copy(tip); d.quaternion.setFromUnitVectors(V3(0, 1, 0), V3(1, 0, 0).cross(u).normalize()) } },
  kneeweight: P => { const g = P.gym(() => GYM3D.buildSingleDumbbell()); g.scale.setScalar(1.3); return f => { const k = f.a.bones.LeftLeg.getWorldPosition(V3(0, 0, 0)).add(f.a.bones.RightLeg.getWorldPosition(V3(0, 0, 0))).multiplyScalar(0.5); g.position.copy(k).add(V3(0, 0.15, -0.09)) } },
  feetball: P => { const b = P.ball(0.12, 'dark'); return f => { const L = f.a.bones.LeftFoot.getWorldPosition(V3(0, 0, 0)); b.position.copy(L.add(f.a.bones.RightFoot.getWorldPosition(V3(0, 0, 0))).multiplyScalar(0.5)) } },
  smallball: P => { const b = P.ball(0.045, 'green'); return f => { if (f.S.ball) b.position.set(f.S.ball[0], 0.045, f.S.ball[2]) } },
  machine: (P, o) => { const g = P.gym(() => GYM3D.build(o.id, o.opts || {})); g.updateMatrixWorld(true); const y = new THREE.Box3().setFromObject(g).min.y; g.position.set(o.x || 0, -y, o.z || 0); g.rotation.y = (o.turn || 0) * Math.PI / 180; return f => { if (f.S.mc) for (const k in f.S.mc) g.userData[k](f.S.mc[k]) } }
 }
 function centre(g, how) {
  // Bars are modelled standing on the floor. Move each so that its shaft runs through the origin.
  g.updateMatrixWorld(true); const b = new THREE.Box3()
  g.traverse(m => { if (m.isMesh && (how === 'all' ? /^sleeve-left collar/ : /^plate-/).test(m.name)) b.expandByObject(m) })
  const c = b.getCenter(V3(0, 0, 0)); g.children.forEach(o => { o.position.y -= c.y; o.position.z -= c.z })
 }
 function bar(g, f) { if (f.one) { const H = f.held.Left; if (H) { g.position.copy(H.at); basis(g, H.axis, V3(0, 1, 0)) } return } const L = f.held.Left, R = f.held.Right; if (!L || !R) return; g.position.copy(mid(f.held)); basis(g, L.at.clone().sub(R.at), V3(0, 1, 0)) }

 /* ---------- Playing a move ---------- */
 const moves = {}
 function buildMove(id) { return moves[id] || (moves[id] = global.makeMove(id)) }
 /* A pose held by its hands, rewritten as a plain one so it can blend with poses that are not. */
 const unpin = (S, a) => S._plain || Object.defineProperty(S, '_plain', { enumerable: false, value: (() => { const o = poseState(a, S), n = clone(S); delete n.pin; n.hip = o.hip; n.pitch = o.pitch; for (const [k, s] of [['l', 'Left'], ['r', 'Right']]) if (S.pin[k] && n[k]) { n[k] = { ...n[k], at: S.pin[k].slice(), ref: 'world', e: [0.35, -0.1, -0.35], soft: 1 }; delete n[k].a } return n })() })._plain
 function stateAt(mv, p, a) {
  const k = mv.keys
  let i = 0
  while (i < k.length - 2 && p >= k[i + 1][0]) i++
  let [t0, A] = k[i], [t1, B] = k[i + 1]
  if (a && A.pin && B.pin && !A.pin.feet !== !B.pin.feet) { A = unpin(A, a); B = unpin(B, a) }
  if (a && !A.pin !== !B.pin) { if (A.pin) A = unpin(A, a); else B = unpin(B, a) }
  const t = Math.max(0, Math.min(1, (p - t0) / Math.max(1e-6, t1 - t0)))
  return mixState(A, B, mv.linear ? t : K().ease(t))
 }
 global.poseMove = (a, machine, p, ctx, prof, id) => {
  const mv = buildMove(id), S = stateAt(mv, p, a), out = poseState(a, S)
  const w = v => V3(...v).applyQuaternion(out.Qt), f = { held: out.held, a, S, Qt: out.Qt, w, p, one: mv.oneBar }
  ;(machine && machine.userData.updaters || []).forEach(u => u(f))
  const e = mv.effort ? mv.effort(p) : 0.5 - 0.5 * Math.cos(p * Math.PI * 2)
  return { contactErrorsMm: { worst: Math.max(0, ...out.miss), list: out.miss }, activation: 0.35 + 0.6 * e, phaseIndex: mv.phaseAt(p) }
 }
 /* Builds the equipment for a move. The result stands in for a machine model. */
 global.buildMoveGear = id => {
  const mv = buildMove(id), P = new Props()
  P.group.userData.updaters = mv.gear.map(g => GEAR[g.t](P, g)).filter(Boolean)
  P.group.userData.trash = P.trash
  P.group.userData.isMove = true
  return P.group
 }
 global.MoveKit = { mix, clone, mirror, GEAR, moves, stateAt }
})(typeof window !== 'undefined' ? window : globalThis)
