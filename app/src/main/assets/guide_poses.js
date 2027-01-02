/* Exercise poses for the 3D guides.
   Each pose drives the machine first, then seats the body against its real pads,
   puts the soles on real surfaces and closes each hand round the actual grip.
   Units are metres. Poles and directions are in the athlete's facing frame:
   +x is his left, +y is up, +z is the way he faces. */
;(function (global) {
 'use strict'
 const SIDES = ['Left', 'Right']
 const REACH = 0.565            // shoulder to gripped bar, arm almost straight
 const SIT = 0.115              // hip centre above a pad under the thighs
 const BACK = 0.105             // spine line in front of a back pad
 const V = (x, y, z) => new THREE.Vector3(x, y, z)
 const rad = d => d * Math.PI / 180
 const lerp = (a, b, t) => a + (b - a) * t
 const ease = t => { const x = Math.max(0, Math.min(1, t)); return x * x * (3 - 2 * x) }
 const rot = (axis, deg) => new THREE.Quaternion().setFromAxisAngle(axis, rad(deg))
 const pos = o => o.getWorldPosition(new THREE.Vector3())
 const sgn = side => side === 'Left' ? 1 : -1
 const controls = m => (m && m.userData) || {}

 /* ---------- Timing ---------- */
 function lift(p) {
  if (p < 0.38) { const u = ease(p / 0.38); return { u, phaseIndex: 0, activation: 0.3 + 0.64 * u } }
  if (p < 0.48) return { u: 1, phaseIndex: 1, activation: 0.96 }
  if (p < 0.94) { const u = 1 - ease((p - 0.48) / 0.46); return { u, phaseIndex: 2, activation: 0.3 + 0.6 * u } }
  return { u: 0, phaseIndex: 2, activation: 0.3 }
 }
 function stretch(p) {
  if (p < 0.25) { const u = ease(p / 0.25); return { u, phaseIndex: 0, activation: 0.3 + 0.55 * u } }
  if (p < 0.78) return { u: 1, phaseIndex: 1, activation: 0.88 }
  const u = 1 - ease((p - 0.78) / 0.22)
  return { u, phaseIndex: 2, activation: 0.3 + 0.55 * u }
 }

 /* ---------- Machine geometry ---------- */
 function findMesh(machine, rx) {
  const store = machine.userData._guideMeshes || (machine.userData._guideMeshes = {})
  if (!(rx.source in store)) {
   store[rx.source] = null
   machine.traverse(o => { if (!store[rx.source] && o.isMesh && rx.test(o.name || '')) store[rx.source] = o })
  }
  return store[rx.source]
 }
 function meshBox(machine, rx) {
  const mesh = findMesh(machine, rx)
  if (!mesh) return null
  mesh.updateWorldMatrix(true, false)
  return new THREE.Box3().setFromObject(mesh)
 }
 /* Centre and long axis of one grip. Left and right grips often share a mesh, so
    only vertices accepted by keep(worldPoint) count. Measured once, then it moves with the mesh. */
 function gripOf(machine, key, rx, keep) {
  const store = machine.userData._guideGrips || (machine.userData._guideGrips = {})
  if (!(key in store)) {
   const mesh = findMesh(machine, rx)
   store[key] = null
   if (mesh) {
    mesh.updateWorldMatrix(true, false)
    const p = mesh.geometry.attributes.position, pts = [], w = V(0, 0, 0)
    for (let i = 0; i < p.count; i++) {
     const local = V(0, 0, 0).fromBufferAttribute(p, i)
     if (!keep || keep(w.copy(local).applyMatrix4(mesh.matrixWorld))) pts.push(local)
    }
    if (pts.length) {
     const box = new THREE.Box3().setFromPoints(pts), c = box.getCenter(V(0, 0, 0))
     let axis = V(0.53, 0.61, 0.59)
     for (let k = 0; k < 24; k++) {
      const next = V(0, 0, 0)
      for (const q of pts) { const d = q.clone().sub(c); next.addScaledVector(d, d.dot(axis)) }
      axis = next.normalize()
     }
     const off = pts.map(q => { const d = q.clone().sub(c); return d.addScaledVector(axis, -d.dot(axis)).length() }).sort((m, n) => m - n)
     store[key] = { mesh, c, axis, radius: off[Math.floor(off.length * 0.6)] }
    }
   }
  }
  const g = store[key]
  if (!g) return null
  g.mesh.updateWorldMatrix(true, false)
  return { key, memo: machine, radius: g.radius, point: g.c.clone().applyMatrix4(g.mesh.matrixWorld), axis: g.axis.clone().transformDirection(g.mesh.matrixWorld) }
 }
 /* Largest control value, going from lo towards hi, that his arms can still reach. */
 function reachable(machine, key, lo, hi, distanceAt, limit) {
  const store = machine.userData._guideTravel || (machine.userData._guideTravel = {})
  if (!(key in store)) {
   store[key] = lo
   for (let i = 0; i <= 40; i++) {
    const v = lerp(lo, hi, i / 40)
    if (distanceAt(v) > limit) break
    store[key] = v
   }
  }
  return store[key]
 }

 /* ---------- Body ---------- */
 let facing = null
 function dir(x, y, z) { return V(x, y, z).applyQuaternion(facing) }
 /* Hips at a point, whole body pitched (negative leans back) and turned. */
 function body(a, x, y, z, pitch, yaw, roll) {
  a.resetToRestPose()
  if (!a._soleRest) {
   a._soleRest = {}
   a._armFront = {}
   for (const s of SIDES) {
    a._soleRest[s] = a.bones[s + 'Foot'].getWorldQuaternion(new THREE.Quaternion())
    const f = fold(a, s)
    a._armFront[s] = f.front.applyQuaternion(a.bones[s + 'Arm'].getWorldQuaternion(new THREE.Quaternion()).invert())
   }
  }
  facing = rot(V(0, 1, 0), yaw || 0)
  a.root.rotation.order = 'YXZ'
  a.root.rotation.set(rad(pitch || 0), rad(yaw || 0), rad(roll || 0))
  a.root.updateMatrixWorld(true)
  a.root.position.add(V(x, y, z).sub(pos(a.bones.Hips)))
  a.root.updateMatrixWorld(true)
 }
 function bend(a, names, pitch, yaw, roll) {
  for (const n of names) {
   const q = rot(V(1, 0, 0), (pitch || 0) / names.length)
    .multiply(rot(V(0, 1, 0), (yaw || 0) / names.length)).multiply(rot(V(0, 0, 1), (roll || 0) / names.length))
   if (a.bones[n]) a.applyAthleteDelta(a.bones[n], q)
  }
 }
 const spine = (a, pitch, yaw, roll) => bend(a, ['Spine', 'Spine1', 'Spine2'], pitch, yaw, roll)
 const neck = (a, pitch, yaw, roll) => bend(a, ['Neck', 'Head'], pitch, yaw, roll)
 /* Shoulder blades: forward reaches the shoulder joint out, up shrugs it. */
 function shoulder(a, side, forward, up) {
  const b = a.bones[side + 'Shoulder'], s = sgn(side)
  if (b) a.applyAthleteDelta(b, rot(V(0, 1, 0), -s * (forward || 0)).multiply(rot(V(0, 0, 1), s * (up || 0))))
 }
 const shoulderAt = (a, side) => pos(a.bones[side + 'Arm'])

 /* ---------- Legs ---------- */
 function orientFoot(a, side, toe, up) {
  const u = up.clone().normalize(), f = toe.clone().addScaledVector(u, -toe.dot(u)).normalize()
  const world = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(u.clone().cross(f), u, f))
   .multiply(a._soleRest[side])
  const foot = a.bones[side + 'Foot']
  foot.quaternion.copy(foot.parent.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(world))
  foot.updateMatrixWorld(true)
 }
 /* Sole on a surface point. toe and up are world directions; knee is a facing-frame pole. */
 function foot(a, side, sole, knee, toe, up) {
  const b = a.bones, u = (up || V(0, 1, 0)).clone().normalize()
  const ankle = sole.clone().addScaledVector(u, 0.072)
  const pole = pos(b[side + 'UpLeg']).add(dir(knee.x * sgn(side), knee.y, knee.z))
  const err = a.solveTwoBoneIK(b[side + 'UpLeg'], b[side + 'Leg'], b[side + 'Foot'], a.lengths.lThigh, a.lengths.lShin, ankle, pole)
  orientFoot(a, side, toe || dir(0.12 * sgn(side), 0, 1), u)
  return err
 }
 function feet(a, halfWidth, y, z, knee) {
  const c = pos(a.bones.Hips)
  return SIDES.map(s => foot(a, s, V(c.x, y, z).add(dir(halfWidth * sgn(s), 0, 0)), knee || V(0.06, 0.05, 0.5)))
 }
 /* Thigh along a direction, then the shin laid against a roller.
    gap > 0: roller on the front of the shin. gap < 0: roller on the calf side. */
 function legOnRoller(a, side, thigh, roller, gap) {
  const b = a.bones, left = V(1, 0, 0).applyQuaternion(a.root.quaternion)
  a.aimBoneToDir(b[side + 'UpLeg'], b[side + 'Leg'], thigh.clone().normalize())
  const to = V(0, roller.y, roller.z).sub(pos(b[side + 'Leg']).setX(0))
  const shin = to.clone().normalize().applyAxisAngle(left, Math.asin(Math.max(-0.9, Math.min(0.9, gap / to.length()))))
  a.aimBoneToDir(b[side + 'Leg'], b[side + 'Foot'], shin)
  const up = shin.clone().negate()
  orientFoot(a, side, left.clone().cross(up).addScaledVector(up, 0.25), up)
 }

 /* ---------- Hands ---------- */
 /* Upper-arm line, and the side of it the forearm folds towards (the biceps side). */
 function fold(a, side) {
  const b = a.bones, e = pos(b[side + 'ForeArm'])
  const axis = e.clone().sub(pos(b[side + 'Arm'])).normalize(), fore = pos(b[side + 'Hand']).sub(e).normalize()
  const front = fore.clone().addScaledVector(axis, -fore.dot(axis)), flex = front.length()
  return { axis, fore, front: front.normalize(), flex }
 }
 /* An elbow is a hinge: roll the upper arm until its biceps side faces the fold. */
 function rollUpperArm(a, side) {
  const arm = a.bones[side + 'Arm'], f = fold(a, side)
  const now = a._armFront[side].clone().applyQuaternion(arm.getWorldQuaternion(new THREE.Quaternion()))
  const angle = Math.atan2(now.clone().cross(f.front).dot(f.axis), now.dot(f.front))
  a.applyWorldDelta(arm, new THREE.Quaternion().setFromAxisAngle(f.axis, angle * ease(f.flex / 0.35)))
  a.aimBoneToDir(a.bones[side + 'ForeArm'], a.bones[side + 'Hand'], f.fore)
 }
 function setHand(a, side, across, along, contact, pole, sink) {
  const b = a.bones, hand = b[side + 'Hand'], fore = b[side + 'ForeArm'], mid = b[side + 'HandMiddle1']
  const lAlong = mid.position.clone().normalize()
  const lAcross = b[side + 'HandIndex1'].position.clone().sub(b[side + 'HandPinky1'].position)
  lAcross.addScaledVector(lAlong, -lAcross.dot(lAlong)).normalize()
  const local = new THREE.Matrix4().makeBasis(lAcross, lAlong, lAcross.clone().cross(lAlong))
  const normal = across.clone().cross(along)
  const palm = normal.clone().multiplyScalar(-sgn(side))
  const world = new THREE.Quaternion().setFromRotationMatrix(
   new THREE.Matrix4().makeBasis(across, along, normal).multiply(local.invert()))
  const wrist = contact.clone().addScaledVector(palm, -sink)
   .sub(mid.position.clone().multiplyScalar(0.86).applyQuaternion(world))
  a.solveTwoBoneIK(b[side + 'Arm'], fore, hand, a.lengths.lUpperArm, a.lengths.lForeArm, wrist, pole)
  rollUpperArm(a, side)
  const miss = pos(hand).distanceTo(wrist) * 1000
  // Share the wrist's roll with the forearm so the skin does not wring.
  const axis = pos(hand).sub(pos(fore)).normalize()
  const delta = world.clone().multiply(hand.getWorldQuaternion(new THREE.Quaternion()).invert())
  const twist = 2 * Math.atan2(V(delta.x, delta.y, delta.z).dot(axis), delta.w)
  const wrapped = Math.atan2(Math.sin(twist), Math.cos(twist))
  a.applyWorldDelta(fore, new THREE.Quaternion().setFromAxisAngle(axis, wrapped * 0.55))
  hand.quaternion.copy(hand.parent.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(world))
  hand.updateMatrixWorld(true)
  // Where the bar now sits in the hand, even if the arm could not quite reach it.
  return { miss, palm, centre: contact.clone().add(pos(hand).sub(wrist)) }
 }
 /* Close each finger round a bar: every bone turns until it lies against the bar's surface,
    and the thumb comes round the other way to sit over the fingers.
    The result only depends on the bar's thickness, so it is worked out once. */
 const FINGERS = ['Index', 'Middle', 'Ring', 'Pinky']
 const fingerBones = side => FINGERS.concat('Thumb').flatMap(f => [1, 2, 3].map(j => side + 'Hand' + f + j))
 function closeOnBar(a, side, centre, across, along, palm, radius) {
  const b = a.bones, key = side + Math.round(radius * 1000), store = a._grips || (a._grips = {})
  if (!store[key]) {
   const R = radius + 0.0085
   for (const f of FINGERS) {
    let last = 0
    for (const [j, most] of [[1, 100], [2, 112], [3, 78]]) {
     const bone = b[side + 'Hand' + f + j], tip = b[side + 'Hand' + f + (j + 1)]
     const c = centre.clone().sub(pos(bone)), u = c.dot(along), v = c.dot(palm), D = Math.hypot(u, v)
     let angle = Math.atan2(v, u) - Math.asin(Math.min(1, R / D))
     while (angle < last - 1) angle += Math.PI * 2
     angle = Math.max(last + rad(j === 1 ? 0 : 6), Math.min(last + rad(most), angle))
     a.aimBoneToDir(bone, tip, along.clone().multiplyScalar(Math.cos(angle)).addScaledVector(palm, Math.sin(angle)))
     last = angle
    }
   }
   closeThumb(a, side, centre, across, along, palm, radius)
   store[key] = Object.fromEntries(fingerBones(side).map(n => [n, b[n].quaternion.clone()]))
  }
  for (const n in store[key]) b[n].quaternion.copy(store[key][n])
  b[side + 'Hand'].updateMatrixWorld(true)
 }
 function closeThumb(a, side, centre, across, along, palm, radius) {
  const b = a.bones, T = [1, 2, 3, 4].map(j => b[side + 'HandThumb' + j])
  const at = o => { const d = pos(o).sub(centre); return V(d.dot(across), d.dot(along), d.dot(palm)) }
  const index = at(b[side + 'HandIndex2']).x, middle = at(b[side + 'HandMiddle2']).x
  const out = radius + 0.026, goal = V(lerp(index, middle, 0.35), -0.42 * out, 0.9 * out)
  const len = [0, 1, 2].map(i => at(T[i + 1]).distanceTo(at(T[i])))
  const root = at(T[0]), rest = [0, 1, 2].map(i => at(T[i + 1]).sub(at(T[i])).normalize())
  const clear = radius + 0.0125
  const cost = d => {
   const q = root.clone(); let e = 0
   d.forEach((v, i) => {
    for (const t of [0.5, 1]) {
     const k = q.clone().addScaledVector(v, len[i] * t), gap = clear - Math.hypot(k.y, k.z)
     if (gap > 0 && Math.abs(k.x) < 0.07) e += gap * gap * 9
    }
    q.addScaledVector(v, len[i])
    const turn = i ? v.angleTo(d[i - 1]) : v.angleTo(rest[0]), most = [0.9, 0.95, 1.1][i]
    e += 4e-6 * turn * turn + (turn > most ? (turn - most) ** 2 * 2e-3 : 0)
   })
   return e + q.distanceToSquared(goal)
  }
  const d = rest.map(v => v.clone()); let best = cost(d), step = 0.3
  for (let k = 0; k < 90 && step > 0.004; k++) {
   let better = false
   for (let i = 0; i < 3; i++) for (const ax of [V(1, 0, 0), V(0, 1, 0), V(0, 0, 1)]) for (const s of [step, -step]) {
    const was = d.map(v => v.clone())
    for (let n = i; n < 3; n++) d[n].applyAxisAngle(ax, s)
    const now = cost(d)
    if (now < best) { best = now; better = true } else was.forEach((v, n) => d[n].copy(v))
   }
   if (!better) step *= 0.6
  }
  d.forEach((v, i) => a.aimBoneToDir(T[i], T[i + 1], across.clone().multiplyScalar(v.x).addScaledVector(along, v.y).addScaledVector(palm, v.z)))
 }
 function curl(a, side, across, along, palm, amount) {
  const b = a.bones, flex = along.clone().cross(palm)
  for (const f of ['Index', 'Middle', 'Ring', 'Pinky']) {
   [[1, 42], [2, 74], [3, 48]].forEach(([j, deg]) => {
    const bone = b[side + 'Hand' + f + j]
    if (bone) a.applyWorldDelta(bone, rot(flex, deg * amount))
   })
  }
  const wrap = across.clone().cross(palm)
  if (b[side + 'HandThumb1']) a.applyWorldDelta(b[side + 'HandThumb1'], rot(wrap, 38 * amount))
  if (b[side + 'HandThumb2']) a.applyWorldDelta(b[side + 'HandThumb2'], rot(flex, 30 * amount))
  if (b[side + 'HandThumb3']) a.applyWorldDelta(b[side + 'HandThumb3'], rot(flex, 30 * amount))
 }
 /* Close the hand round a bar. thumb: which way along the bar the thumb side points
    (null when grip.axis already points that way).
    elbow: pole. cock: tips the hand back from the line of the forearm. */
 function hold(a, side, grip, thumb, elbow, cock, radius) {
  const s = sgn(side), b = a.bones
  const across = grip.axis.clone().normalize()
  if (thumb) {
   // Decided once per grip, so a hand never flips over mid-rep.
   const store = grip.memo ? (grip.memo.userData._guideThumb || (grip.memo.userData._guideThumb = {})) : {}
   if (!(grip.key in store)) store[grip.key] = across.dot(dir(thumb.x * s, thumb.y, thumb.z)) < 0 ? -1 : 1
   across.multiplyScalar(store[grip.key])
  }
  const pole = elbow.isVector3World ? elbow : shoulderAt(a, side).add(dir(elbow.x * s, elbow.y, elbow.z))
  const tip = cock ? dir(cock.x * s, cock.y, cock.z) : V(0, 0, 0)
  a.solveTwoBoneIK(b[side + 'Arm'], b[side + 'ForeArm'], b[side + 'Hand'], a.lengths.lUpperArm, a.lengths.lForeArm, grip.point, pole)
  const R = radius != null ? radius : Math.min(0.024, Math.max(0.011, grip.radius || 0.014))
  let out, along
  for (let k = 0; k < 2; k++) {
   along = pos(b[side + 'Hand']).sub(pos(b[side + 'ForeArm'])).normalize().add(tip)
   along.addScaledVector(across, -along.dot(across)).normalize()
   out = setHand(a, side, across, along, grip.point, pole, 0.0135 + R)
  }
  closeOnBar(a, side, out.centre, across, along, out.palm, R)
  a._held = a._held || {}
  a._held[side] = { at: out.centre, axis: across.clone(), along: along.clone(), palm: out.palm }
  return out.miss
 }
 /* Open hand resting on a surface. fingers and palm are world directions. */
 function rest(a, side, point, fingers, palm, elbow, amount) {
  const s = sgn(side), along = fingers.clone().addScaledVector(palm, -fingers.dot(palm)).normalize()
  const across = along.clone().cross(palm.clone().multiplyScalar(-s)).normalize()
  const pole = elbow.isVector3World ? elbow : shoulderAt(a, side).add(dir(elbow.x * s, elbow.y, elbow.z))
  const out = setHand(a, side, across, along, point, pole, 0.02)
  curl(a, side, across, along, out.palm, amount == null ? 0.12 : amount)
  return out.miss
 }
 /* Relaxed arm: upper arm and forearm directions in the facing frame. */
 function armFree(a, side, upper, lower) {
  const b = a.bones, s = sgn(side)
  a.aimBoneToDir(b[side + 'Arm'], b[side + 'ForeArm'], dir(upper.x * s, upper.y, upper.z).normalize())
  a.aimBoneToDir(b[side + 'ForeArm'], b[side + 'Hand'], dir(lower.x * s, lower.y, lower.z).normalize())
  const along = pos(b[side + 'HandMiddle1']).sub(pos(b[side + 'Hand'])).normalize()
  const across = pos(b[side + 'HandIndex1']).sub(pos(b[side + 'HandPinky1']))
  across.addScaledVector(along, -across.dot(along)).normalize()
  curl(a, side, across, along, across.clone().cross(along).multiplyScalar(-s), 0.35)
 }
 const worst = (st, list) => { st.contactErrorsMm = { worst: Math.max(0, ...list), list }; return st }
 const bothHands = fn => SIDES.map(fn)

 /* ---------- Cable column ---------- */
 const attachmentOf = m => (controls(m).parts || {}).attachment || m.getObjectByName('attachment (D-handle)')
 /* Pull the cable until the real end of it, as read by where(), sits on target.
    Starting from the last frame's correction, one or two passes are enough. */
 function pullTo(machine, hole, target, where) {
  const fix = machine.userData._guideAimFix || (machine.userData._guideAimFix = V(0, 0, 0))
  for (let i = 0; i < 4; i++) {
   global.aimCableColumnSinglePass(machine, hole, target.clone().add(fix))
   const off = target.clone().sub(where())
   if (off.length() < 0.005) break
   fix.add(off)
   if (fix.length() > 0.5) fix.setLength(0.5)
  }
 }
 function ropeTo(machine, ctx, hole, apex, left, right) {
  const end = attachmentOf(machine)
  if (end) { end.visible = false; pullTo(machine, hole, apex, () => pos(end)) }
  const at = end ? pos(end) : apex
  if (ctx.cableAccessory) global.updateRopeVAccessory(ctx.cableAccessory, at, left, right)
  return { Left: left.clone().sub(at).normalize(), Right: right.clone().sub(at).normalize() }
 }

 const POSES = {
  seated_chest_press_machine(a, m, p, ctx) {
   const st = lift(p)
   ctx.machineMixer.setTime(0.265 * ctx.machineAction.getClip().duration * st.u)
   m.getObjectByName('Seat').position.y = 0.46
   m.updateMatrixWorld(true)
   body(a, 0, 0.672, 0.03, -5, 0)
   const f = feet(a, 0.18, 0, 0.5)
   for (const s of SIDES) shoulder(a, s, 4 + 8 * st.u, 0)
   const arms = m.getObjectByName('Press_Arms')
   return worst(st, f.concat(bothHands(s => hold(a, s,
    { key: s, memo: arms, point: arms.localToWorld(V(0.345 * sgn(s), -0.8, 0.305)), axis: V(1, 0, 0) }, V(-1, 0, 0), V(0.5, -0.24, -0.1), V(0, 0.6, 0)))))
  },

  standing_cable_flys(a, m, p, ctx, prof) {
   const st = lift(p), z = 0.52
   body(a, 0, 0.91, z, 6, 0)
   spine(a, 4); neck(a, -6)
   const f = [foot(a, 'Left', V(0.14, 0, z + 0.2), V(0.04, 0.05, 0.5)), foot(a, 'Right', V(-0.14, 0, z - 0.16), V(0.04, 0.05, 0.5))]
   for (const s of SIDES) shoulder(a, s, lerp(-6, 14, st.u), 0)
   // The hands sweep an arc round each shoulder with the elbows softly bent.
   const sh = shoulderAt(a, 'Left'), ang = rad(lerp(4, 106, st.u)), reach = lerp(0.545, 0.5, st.u)
   const at = V(Math.max(0.05, sh.x + reach * Math.cos(ang)), sh.y - 0.1, sh.z + reach * Math.sin(ang))
   global.aimCableCrossoverSinglePass(m, prof.hole, at, at.clone().setX(-at.x))
   return worst(st, f.concat(bothHands(s => {
    const hang = m.userData.sides[s === 'Left' ? 'R' : 'L'].groups.hang
    hang.rotateY(Math.PI / 2); hang.updateMatrixWorld(true)
    return hold(a, s, { key: s, memo: m, point: hang.localToWorld(V(0, -0.25, -0.0165)), axis: V(1, 0, 0).transformDirection(hang.matrixWorld) }, V(0, 1, 0), V(0.3, -0.12, -0.5))
   })))
  },

  lying_incline_chest_press_machine(a, m, p) {
   const st = lift(p), ud = controls(m)
   body(a, 0, 0.715, 0.11, -10, 0)
   const f = feet(a, 0.2, 0, 0.56)
   const grip = s => gripOf(m, s, s === 'Left' ? /^right arm \(foam\)$/i : /^left arm \(foam\)$/i)
   for (const s of SIDES) shoulder(a, s, 4 + 8 * st.u, 0)
   const end = reachable(m, 'press', 0, 1, v => { ud.setArmsBoth(v); return grip('Left').point.distanceTo(shoulderAt(a, 'Left')) }, REACH)
   ud.setArmsBoth(lerp(0, end, st.u))
   return worst(st, f.concat(bothHands(s => hold(a, s, grip(s), V(-1, 0, 0), V(0.42, -0.34, -0.12), V(0, 0.6, 0)))))
  },

  machine_seated_shoulder_press(a, m, p) {
   const st = lift(p), ud = controls(m), cx = 0.165
   body(a, cx, 0.59, 0.53, -24, 0)
   neck(a, 14)
   const f = feet(a, 0.2, 0, 0.98)
   const grip = s => gripOf(m, s, /press arm \(grip\)/i, v => (v.x - cx) * sgn(s) > 0.16)
   for (const s of SIDES) shoulder(a, s, 0, 12 * st.u)
   const end = reachable(m, 'press', 0, 1, v => { ud.setPress(v); return grip('Left').point.distanceTo(shoulderAt(a, 'Left')) }, REACH)
   ud.setPress(lerp(0, end, st.u))
   return worst(st, f.concat(bothHands(s => hold(a, s, grip(s), V(-1, 0, 0), V(0.34, -0.4, 0.12), V(0, 0.2, -0.3)))))
  },

  standing_low_pulley_deltoid_raise(a, m, p, ctx, prof) {
   const st = lift(p), x = 0.46, z = 0.92
   body(a, x, 0.935, z, 2, 0)
   const f = feet(a, 0.13, 0, z)
   const sh = shoulderAt(a, 'Left'), ang = rad(lerp(14, 84, st.u))
   const target = sh.clone().add(V(Math.sin(ang), -Math.cos(ang), lerp(-0.12, 0.06, st.u)).normalize().multiplyScalar(0.545))
   const grip = () => gripOf(m, 'handle', /D-handle grip/i)
   pullTo(m, prof.hole, target, () => grip().point)
   armFree(a, 'Right', V(0.16, -1, 0.02), V(0.08, -1, 0.22))
   return worst(st, f.concat(hold(a, 'Left', grip(), V(-0.3, 0, 1), V(0.2, 0.1, -0.5))))
  },

  cable_face_pull_with_rope_attachment(a, m, p, ctx, prof) {
   const st = lift(p), z = 1.2
   body(a, 0, 0.92, z, -3 - 5 * st.u, 180)
   const f = [foot(a, 'Left', V(-0.14, 0, z - 0.14), V(0.05, 0.05, 0.5)), foot(a, 'Right', V(0.14, 0, z + 0.18), V(0.05, 0.05, 0.5))]
   for (const s of SIDES) shoulder(a, s, lerp(10, -14, st.u), 0)
   const hx = lerp(0.07, 0.25, st.u), hy = lerp(1.45, 1.56, st.u), hz = z - lerp(0.49, 0.17, st.u)
   const L = V(-hx, hy, hz), R = V(hx, hy, hz)
   const line = ropeTo(m, ctx, prof.hole, V(0, hy + 0.02, hz - lerp(0.19, 0.16, st.u)), L, R)
   return worst(st, f.concat(bothHands(s => hold(a, s, { point: s === 'Left' ? L : R, axis: line[s] }, null, V(0.5, 0.06, 0.02), V(0, 0.5, 2)))))
  },

  lat_pulldown_wide_grip(a, m, p) {
   const st = lift(p), ud = controls(m)
   const seat = meshBox(m, /seat pad \(vinyl\)/i)
   body(a, 0, seat.max.y + SIT, 0.475, lerp(-5, -15, st.u), 180)
   neck(a, lerp(-14, 4, st.u))
   const f = feet(a, 0.16, 0, 0.08)
   for (const s of SIDES) shoulder(a, s, 0, lerp(16, -4, st.u))
   const grip = s => gripOf(m, s, /lat bar \(grip\)/i, v => { const d = -v.x * sgn(s); return d > 0.34 && d < 0.47 })
   ud.setPull(0)
   const start = 1 - reachable(m, 'pull', 0.4, 1, v => { ud.setPull(1 - v); return grip('Left').point.distanceTo(shoulderAt(a, 'Left')) }, REACH)
   ud.setPull(lerp(start, 0.84, st.u))
   return worst(st, f.concat(bothHands(s => hold(a, s, grip(s), V(-1, 0, 0), V(0.4, -0.4, 0.02)))))
  },

  seated_row(a, m, p) {
   const st = lift(p), ud = controls(m)
   body(a, 0, 1.01, -0.565, 12 - 4 * st.u, 0)
   neck(a, -10)
   const tread = meshBox(m, /^frame \(tread\)$/i).getCenter(V(0, 0, 0))
   const f = SIDES.map(s => foot(a, s, V(0.105 * sgn(s), tread.y + 0.02, tread.z), V(0.1, 0.1, 0.5), V(0, -0.3, 1), V(0, 1, 0.3)))
   for (const s of SIDES) shoulder(a, s, lerp(12, -16, st.u), 0)
   const grip = s => gripOf(m, s, s === 'Left' ? /^right arm \(foam\)$/i : /^left arm \(foam\)$/i)
   const start = 1 - reachable(m, 'row', 0, 1, v => { ud.setArmsBoth(1 - v); return grip('Left').point.distanceTo(shoulderAt(a, 'Left')) }, REACH)
   ud.setArmsBoth(lerp(start, 1, st.u))
   return worst(st, f.concat(bothHands(s => hold(a, s, grip(s), V(0, 1, 0), V(0.16, -0.34, -0.4)))))
  },

  t_bar_row(a, m, p, ctx) {
   const st = lift(p), ud = controls(m)
   ud.setYaw(0); ud.setPitch(lerp(15, 24.5, st.u))
   m.updateMatrixWorld(true)
   body(a, 0, 0.82, 0.9, 46, 0)
   spine(a, -4); neck(a, -30)
   const f = feet(a, 0.24, 0, 1.06, V(0.12, 0.05, 0.5))
   for (const s of SIDES) shoulder(a, s, lerp(12, -14, st.u), 0)
   const shaft = gripOf(m, 'shaft', /shaft-knurl/i)
   if (shaft.axis.z < 0) shaft.axis.negate()
   const along = m.userData._rowGripAt || (m.userData._rowGripAt = (1.33 - shaft.point.z) / shaft.axis.z)
   const centre = shaft.point.clone().addScaledVector(shaft.axis, along)
   if (ctx.cableAccessory) global.updateRowHandleAccessory(ctx.cableAccessory, centre, shaft.axis)
   return worst(st, f.concat(bothHands(s => hold(a, s,
    { point: centre.clone().add(V(0.085 * sgn(s), 0, 0)), axis: shaft.axis }, V(0, 0.2, 1), V(0.18, 0.1, -0.5)))))
  },

  seated_biceps_curl_machine(a, m, p) {
   const st = lift(p), ud = controls(m), cx = 0.0645
   if (!ud._guideReady) { ud.setHandleAngle(60); ud._guideReady = true }
   ud.setCurl(lerp(0.1, 0.86, st.u))
   body(a, cx, 0.74, -0.2, 20, 0)
   neck(a, -6)
   const f = feet(a, 0.2, 0, 0.16, V(0.25, 0.05, 0.5))
   for (const s of SIDES) shoulder(a, s, 20, 0)
   return worst(st, f.concat(bothHands(s => hold(a, s,
    gripOf(m, s, /handle \(grip\)/i, v => (v.x - cx) * sgn(s) > 0.02), V(1, 0, 0), V(0.02, -0.6, 0.35)))))
  },

  triceps_extension_machine(a, m, p) {
   const st = lift(p), ud = controls(m), cx = 0.1015
   if (!ud._guideReady) { ud.setHandleAngle(15); ud._guideReady = true }
   ud.setExtension(lerp(0.06, 0.94, st.u))
   body(a, cx, 0.745, -0.2, 20, 0)
   neck(a, -6)
   const f = feet(a, 0.2, 0.02, 0.17, V(0.25, 0.05, 0.5))
   for (const s of SIDES) shoulder(a, s, 20, 0)
   return worst(st, f.concat(bothHands(s => hold(a, s,
    gripOf(m, s, /handle \(grip\)/i, v => (v.x - cx) * sgn(s) > 0.02), V(-0.2, 1, 0.4), V(0.02, -0.6, 0.35)))))
  },

  cable_tricep_pushdown(a, m, p, ctx, prof) {
   const st = lift(p), z = 0.86
   body(a, 0, 0.935, z, 8, 180)
   const f = feet(a, 0.13, 0, z)
   // The elbows stay pinned; the hands swing round them.
   const ang = rad(lerp(-28, 62, st.u)), fore = 0.32
   const elbowY = 1.16, elbowZ = z - 0.07
   const hx = lerp(0.07, 0.17, st.u), hy = elbowY - Math.sin(ang) * fore, hz = elbowZ - Math.cos(ang) * fore
   const L = V(-hx, hy, hz), R = V(hx, hy, hz)
   const line = ropeTo(m, ctx, prof.hole, V(0, hy + 0.2, hz - 0.03), L, R)
   return worst(st, f.concat(bothHands(s => hold(a, s, { point: s === 'Left' ? L : R, axis: line[s].negate() }, null, V(0.05, -0.6, -0.08)))))
  },

  smith_machine_bench_press(a, m, p) {
   const st = lift(p), ud = controls(m)
   if (!ud._guideReady) { ud.setBarRotation('free'); ud._guideReady = true }
   ud.setBarHeight(lerp(0.255, 0.43, st.u))
   body(a, 0, 0.515, 0.63, -90, 0)
   neck(a, 4)
   const f = feet(a, 0.24, 0, 1.06, V(0.15, 0.6, 0.35))
   const bar = gripOf(m, 'bar', /^bar \(knurl\)$/i)
   return worst(st, f.concat(bothHands(s => hold(a, s,
    { point: bar.point.clone().setX(0.33 * sgn(s)), axis: V(1, 0, 0) }, V(-1, 0, 0), V(0.42, -0.4, 0.28), V(0, 0.2, -0.25)))))
  },

  leg_press(a, m, p) {
   const st = lift(p), ud = controls(m)
   if (!ud._guideReady) { ud.setHandles('released', { animate: false }); ud._guideReady = true }
   body(a, 0, 0.57, 0.555, -60, 180)
   neck(a, 18)
   const normal = V(0, -1, 1).normalize(), toes = V(0, 1, 1).normalize()
   const plate = () => meshBox(m, /^sled \(grip\)$/i).getCenter(V(0, 0, 0))
   const hip = pos(a.bones.LeftUpLeg)
   const far = 1 - reachable(m, 'sled', 0.1, 1, v => { ud.setSledTravel(1 - v); return plate().setX(hip.x).distanceTo(hip) }, 0.9)
   ud.setSledTravel(lerp(0.86, far, st.u))
   const c = plate()
   const f = SIDES.map(s => foot(a, s, c.clone().setX(-0.16 * sgn(s)).addScaledVector(normal, 0.02).addScaledVector(toes, -0.03), V(0.16, 0.6, 0.1), toes, normal))
   return worst(st, f.concat(bothHands(s => hold(a, s, { point: V(-0.19 * sgn(s), 0.47, 0.5), axis: V(0, 0.3, -1).normalize() }, V(0, 0, 1), V(0.45, -0.1, -0.3)))))
  },

  leg_extensions(a, m, p) {
   const st = lift(p), ud = controls(m), cx = 0.2633
   ud.setExtension(lerp(0.04, 0.95, st.u))
   body(a, cx, 0.69, -0.115, -26, 0)
   spine(a, 4); neck(a, 14)
   const roller = meshBox(m, /shin roller \(vinyl\)/i).getCenter(V(0, 0, 0))
   for (const s of SIDES) legOnRoller(a, s, V(0.06 * sgn(s), 0.2, 1), roller, 0.108)
   for (const s of SIDES) shoulder(a, s, 0, -8)
   return worst(st, bothHands(s => hold(a, s, gripOf(m, s, /frame \(grip\)/i, v => (v.x - cx) * sgn(s) > 0.15), V(0, 0.2, 1), V(0.3, -0.2, -0.45))))
  },

  seated_leg_curl(a, m, p) {
   const st = lift(p), ud = controls(m), cx = 0.2617
   ud.setCurl(lerp(0.04, 0.92, st.u))
   body(a, cx, 0.65, -0.19, -26, 0)
   spine(a, 6); neck(a, 14)
   const roller = meshBox(m, /ankle roller \(vinyl\)/i).getCenter(V(0, 0, 0))
   for (const s of SIDES) legOnRoller(a, s, V(0.06 * sgn(s), 0.22, 1), roller, -0.115)
   return worst(st, bothHands(s => hold(a, s, gripOf(m, s, /thigh pad \(grip\)/i, v => (v.x - cx) * sgn(s) > 0.1), V(0, 1, 0), V(0.3, -0.35, -0.1))))
  },

  lying_hamstring_curl(a, m, p) {
   const st = lift(p), ud = controls(m), cx = 0.2258
   ud.setCurl(lerp(0.05, 0.88, st.u))
   body(a, cx, 0.735, -0.05, 96, 180)
   spine(a, 10); neck(a, -14)
   const roller = meshBox(m, /ankle roller \(vinyl\)/i).getCenter(V(0, 0, 0))
   for (const s of SIDES) legOnRoller(a, s, V(-0.04 * sgn(s), -0.16, 1), roller, -0.115)
   return worst(st, bothHands(s => hold(a, s, gripOf(m, s, /frame \(grip\)/i, v => -(v.x - cx) * sgn(s) > 0.03), V(-1, 0, 0), V(0.5, -0.1, 0.1))))
  },

  cable_hip_abduction(a, m, p, ctx, prof) {
   const st = lift(p), x = 0.42, z = 0.74
   body(a, x, 0.935, z, 0, 0)
   spine(a, 0, 0, 5 * st.u)
   const f = [foot(a, 'Right', V(x - 0.1, 0, z), V(0.03, 0, 0.5))]
   const ang = rad(lerp(7, 34, st.u)), hip = pos(a.bones.LeftUpLeg), len = a.lengths.lThigh + a.lengths.lShin - 0.004
   const ankle = hip.clone().add(V(Math.sin(ang) * len, -Math.cos(ang) * len, 0.02))
   const up = hip.clone().sub(ankle).normalize()
   f.push(foot(a, 'Left', ankle.clone().addScaledVector(up, -0.072), V(0.1, 0, 0.5), V(0.1, 0, 1), up))
   const end = attachmentOf(m)
   if (end) { end.visible = false; pullTo(m, prof.hole, ankle.clone().add(V(-0.06, 0.03, -0.02)), () => pos(end)) }
   if (ctx.cableAccessory) global.updateAnkleCuffAccessory(ctx.cableAccessory, ankle.clone().addScaledVector(up, 0.05), up)
   armFree(a, 'Left', V(0.62, -0.8, -0.2), V(-0.75, -0.62, 0.3))
   armFree(a, 'Right', V(0.3, -1, 0.05), V(0.2, -0.85, 0.45))
   return worst(st, f)
  },

  cable_pull_through(a, m, p, ctx, prof) {
   const st = lift(p), z = 1.1
   const hinge = lerp(62, 0, st.u)
   body(a, 0, lerp(0.8, 0.915, st.u), z - 0.02 - lerp(0.22, 0, st.u), hinge, 0)
   neck(a, -hinge * 0.4)
   const f = feet(a, 0.25, 0, z, V(0.12, 0.05, 0.5))
   const hy = lerp(0.6, 0.83, st.u), hz = z + lerp(-0.15, 0.17, st.u)
   const L = V(0.05, hy, hz), R = V(-0.05, hy, hz)
   const line = ropeTo(m, ctx, prof.hole, V(0, hy - lerp(0.05, 0.1, st.u), hz - 0.18), L, R)
   return worst(st, f.concat(bothHands(s => hold(a, s, { point: s === 'Left' ? L : R, axis: line[s] }, null, V(0.4, -0.15, -0.1)))))
  },

  ab_crunch_machine(a, m, p) {
   const st = lift(p), ud = controls(m), cx = 0.2249
   ud.setCrunch(lerp(0.05, 0.88, st.u))
   body(a, cx, 0.585, -0.05, lerp(-65, -47, st.u), 0)
   spine(a, lerp(0, 20, st.u)); neck(a, lerp(6, 16, st.u))
   const f = SIDES.map(s => foot(a, s, V(cx + 0.12 * sgn(s), 0.44, 0.6), V(0.12, 0.6, 0.2), V(0, 0.55, 1), V(0, 1, -0.55)))
   return worst(st, f.concat(bothHands(s => hold(a, s,
    gripOf(m, s, /pad carriage \(grip\)/i, v => (v.x - cx) * sgn(s) > 0.08), V(0, 0.4, -1), V(0.35, 0.3, 0.45)))))
  },

  child_s_pose(a, m, p) {
   const st = stretch(p), kneeZ = 0.0, kneeY = 0.075
   const t = rad(lerp(2, 63, st.u))
   body(a, 0, kneeY + Math.cos(t) * 0.4275, kneeZ - Math.sin(t) * 0.4275, lerp(82, 98, st.u), 0)
   spine(a, lerp(0, 8, st.u)); neck(a, lerp(-8, -12, st.u))
   for (const s of SIDES) {
    const b = a.bones
    a.aimBoneToDir(b[s + 'UpLeg'], b[s + 'Leg'], V((0.12 + 0.1 * st.u) * sgn(s), -Math.cos(t), Math.sin(t)).normalize())
    a.aimBoneToDir(b[s + 'Leg'], b[s + 'Foot'], V(-0.1 * sgn(s), -0.03, -1).normalize())
    orientFoot(a, s, V(0, -0.12, -1), V(0, -1, 0.12))
    shoulder(a, s, 0, 14 * st.u)
   }
   return worst(st, bothHands(s => rest(a, s, V(0.19 * sgn(s), 0.02, 0.58), V(0, 0, 1), V(0, -1, 0), V(0.35, 0.3, -0.1))))
  },

  seated_hamstring_stretch(a, m, p) {
   const st = stretch(p)
   body(a, 0, 0.125, -0.3, lerp(-4, 26, st.u), 0)
   spine(a, lerp(0, 34, st.u)); neck(a, lerp(0, 4, st.u))
   const f = SIDES.map(s => foot(a, s, V(0.12 * sgn(s), 0.085, 0.63), V(0.05, 0.6, 0.2), V(0.1 * sgn(s), 1, 0.12), V(0, 0.12, -1)))
   for (const s of SIDES) shoulder(a, s, 14 * st.u, 0)
   return worst(st, f.concat(bothHands(s => rest(a, s, V(0.13 * sgn(s), lerp(0.215, 0.165, st.u), lerp(0.0, 0.44, st.u)), V(0, -0.1, 1), V(0, -1, -0.1).normalize(), V(0.35, 0, -0.2)))))
  },

  calf_stretch_against_wall(a, m, p, ctx, prof) {
   const st = stretch(p), wall = prof.wallZ
   body(a, 0, lerp(0.87, 0.8, st.u), lerp(0.17, 0.29, st.u), lerp(6, 14, st.u), 0)
   for (const s of SIDES) shoulder(a, s, 8, 0)
   neck(a, -4)
   const f = [
    foot(a, 'Right', V(-0.12, 0, 0.45), V(0.03, 0.05, 0.5)),
    foot(a, 'Left', V(0.12, 0, -0.14), V(0.03, 0.02, 0.5), V(0, 0, 1))]
   return worst(st, f.concat(bothHands(s => rest(a, s, V(0.2 * sgn(s), 1.34, wall), V(0, 1, 0), V(0, 0, 1), V(0.3, -0.5, -0.1), 0))))
  },

  wall_chest_stretch_90_degrees(a, m, p, ctx, prof) {
   const st = stretch(p), wall = prof.wallZ
   // Left forearm flat on the wall, elbow at shoulder height, body turning away from it.
   const turn = lerp(4, 34, st.u), elbow = V(0.16, 1.36, wall - 0.05)
   body(a, 0, 0.885, 0.3, 0, -90 - turn)
   const want = elbow.clone().addScaledVector(V(Math.sin(rad(turn * 0.9)), 0.02, Math.cos(rad(turn * 0.9))).normalize(), -a.lengths.lUpperArm)
   const move = want.sub(shoulderAt(a, 'Left'))
   a.root.position.add(V(move.x, Math.max(-0.03, Math.min(0.005, move.y)), move.z)); a.root.updateMatrixWorld(true)
   const f = [foot(a, 'Right', V(0.1, 0, 0.16), V(0.03, 0.03, 0.5), dir(-0.1, 0, 1)), foot(a, 'Left', V(-0.1, 0, 0.41), V(0.03, 0.03, 0.5), dir(0.1, 0, 1))]
   const b = a.bones
   a.aimBoneToDir(b.LeftArm, b.LeftForeArm, elbow.clone().sub(shoulderAt(a, 'Left')).normalize())
   const palm = pos(b.LeftForeArm).add(V(0, 0.33, 0.02)).setZ(wall)
   f.push(rest(a, 'Left', palm, V(0, 1, 0), V(0, 0, 1), elbow.clone().sub(shoulderAt(a, 'Left')).applyQuaternion(facing.clone().invert()), 0))
   armFree(a, 'Right', V(0.16, -1, 0.02), V(0.05, -1, 0.25))
   return worst(st, f)
  },

  triceps_stretch(a, m, p) {
   const st = stretch(p)
   body(a, 0, 0.935, 0, 0, 0)
   neck(a, 6)
   const f = feet(a, 0.13, 0, 0)
   shoulder(a, 'Left', -6, 26); shoulder(a, 'Right', -6, 26)
   const b = a.bones, sh = shoulderAt(a, 'Left')
   a.aimBoneToDir(b.LeftArm, b.LeftForeArm, V(lerp(0.18, -0.08, st.u), 1, lerp(-0.1, -0.3, st.u)).normalize())
   const el = pos(b.LeftForeArm)
   rest(a, 'Left', V(lerp(0.1, 0.05, st.u), lerp(1.45, 1.38, st.u), -0.145), V(-0.3, -1, 0), V(0, 0, 1), el.clone().sub(sh), 0.1)
   const now = pos(b.LeftForeArm)
   f.push(rest(a, 'Right', now.clone().add(V(-0.02, 0.035, -0.03)), V(0.5, -0.35, 0.8), V(-0.85, -0.1, 0.3).normalize(), V(0.1, 0.5, -0.5), 0.5))
   return worst(st, f)
  },

  side_neck_stretch(a, m, p) {
   const st = stretch(p), tilt = lerp(0, 34, st.u)
   body(a, 0, 0.935, 0, 0, 0)
   const f = feet(a, 0.13, 0, 0)
   neck(a, 0, 0, tilt)
   shoulder(a, 'Right', 0, 10)
   const head = a.bones.Head, q = rot(V(0, 0, 1), tilt)
   const at = pos(head).add(V(0.035, 0.155, 0.0).applyQuaternion(q))
   f.push(rest(a, 'Right', at, V(0.75, -0.3, 0.05).applyQuaternion(q), V(-0.35, -1, 0).normalize().applyQuaternion(q), V(0.4, 0.45, 0.05), 0.25))
   armFree(a, 'Left', V(0.12, -1, 0), V(0.06, -1, 0.14))
   return worst(st, f)
  },

  bike(a, m, p, ctx) {
   const t = p * Math.PI * 2
   const st = { u: 0.5 - 0.5 * Math.cos(t), phaseIndex: p < 0.5 ? 0 : 2, activation: 0.45 + 0.35 * (0.5 - 0.5 * Math.cos(t)) }
   if (ctx.machineMixer) { ctx.machineMixer.setTime(p * 0.5 * (ctx.machineAction.getClip().duration || 3)); m.updateMatrixWorld(true) }
   body(a, 0, 1.11, -0.315, 24, 0)
   spine(a, 10); neck(a, -14)
   const f = SIDES.map(s => {
    const c = meshBox(m, new RegExp('^Mesh_Pedal_' + s + '_2$'))
    const q = c.getCenter(V(0, 0, 0))
    return foot(a, s, V(q.x, c.max.y + 0.022, q.z - 0.05), V(0.04, 0.3, 0.5), V(0, -0.16, 1), V(0, 1, 0.16))
   })
   return worst(st, f.concat(bothHands(s => hold(a, s, { point: V(0.215 * sgn(s), 1.112, 0.09), axis: V(0, 0, 1) }, V(0, 0, 1), V(0.3, -0.5, -0.1), V(-0.3, 0, 0)))))
  },

  cross_trainer_elliptical(a, m, p, ctx) {
   const t = p * Math.PI * 2
   const st = { u: 0.5 - 0.5 * Math.cos(t), phaseIndex: p < 0.5 ? 0 : 2, activation: 0.45 + 0.35 * (0.5 - 0.5 * Math.cos(t)) }
   if (ctx.machineMixer) { ctx.machineMixer.setTime(p * 0.5 * (ctx.machineAction.getClip().duration || 3)); m.updateMatrixWorld(true) }
   const pad = s => meshBox(m, new RegExp('^Mesh_Foot_Arm_' + s + '$'))
   const at = {}
   for (const s of SIDES) { const b = pad(s), c = b.getCenter(V(0, 0, 0)); at[s] = { p: V(c.x, c.y + 0.02, c.z), tilt: (b.max.y - b.min.y - 0.03) / (b.max.z - b.min.z) } }
   body(a, 0, Math.min(at.Left.p.y, at.Right.p.y) + 0.875, (at.Left.p.z + at.Right.p.z) / 2 + 0.1, 6, 0)
   const f = SIDES.map(s => foot(a, s, at[s].p, V(0.04, 0.05, 0.5), V(0, at[s].tilt, 1), V(0, 1, -at[s].tilt)))
   return worst(st, f.concat(bothHands(s => hold(a, s, gripOf(m, s, new RegExp('^Mesh_Swing_Arm_' + s + '_4$')), V(0, 1, 0), V(0.3, -0.45, -0.25)))))
  },

  rowing(a, m, p) {
   const d = 0.5 - 0.5 * Math.cos(p * Math.PI * 2)
   const st = { u: d, phaseIndex: p < 0.45 ? 0 : (p < 0.55 ? 1 : 2), activation: 0.35 + 0.55 * d }
   const ud = controls(m)
   ud.setStroke(p); m.updateMatrixWorld(true)
   const seat = meshBox(m, /^seat \(seat\)$/i), c = seat.getCenter(V(0, 0, 0))
   body(a, 0, seat.max.y + 0.1, c.z + 0.045, lerp(8, -16, d * d), 0)
   spine(a, lerp(8, -6, d * d)); neck(a, lerp(-6, 4, d))
   const f = SIDES.map(s => foot(a, s, V(0.13 * sgn(s), 0.29, 0.1), V(0.1, 0.6, 0.2), V(0, 0.9, 1), V(0, 1, -0.9)))
   for (const s of SIDES) shoulder(a, s, lerp(16, -10, d), 0)
   return worst(st, f.concat(bothHands(s => hold(a, s, gripOf(m, s, /^handle \(grip\)$/i, v => v.x * sgn(s) > 0.1), V(-1, 0, 0), V(0.3, -0.2, -0.45)))))
  },

  treadmill(a, m, p, ctx, prof) {
   const t = p * (prof.stridesPerLoop || 3) * Math.PI * 2, swing = Math.sin(t), deck = 0.2, z = -0.16
   const st = { u: 0.5 - 0.5 * Math.cos(t), phaseIndex: 0, activation: 0.45 + 0.25 * Math.abs(swing) }
   const ud = controls(m)
   if (ud.setBeltPhase) { ud.setBeltPhase(p); m.updateMatrixWorld(true) }
   body(a, 0, deck + 0.905 + 0.018 * Math.cos(2 * t), z, 2, 0)
   spine(a, 2, 5 * swing)
   const f = SIDES.map(s => {
    const k = s === 'Left' ? 1 : -1, fwd = k * swing, rise = Math.max(0, k * Math.cos(t))
    const heel = fwd < -0.5 ? (-fwd - 0.5) * 0.9 : 0, toeUp = fwd > 0.6 && rise > 0 ? (fwd - 0.6) * 0.5 : 0
    return foot(a, s, V(0.095 * k, deck + 0.075 * rise + heel * 0.07, z + 0.27 * fwd), V(0.03, 0.1, 0.5), V(0, toeUp - heel, 1), V(0, 1, heel - toeUp))
   })
   for (const s of SIDES) {
    const k = (s === 'Left' ? -1 : 1) * swing
    armFree(a, s, V(0.12, -1, 0.4 * k - 0.3), V(-0.3, 0.05 + 0.15 * k, 1))
   }
   return worst(st, f)
  }
 }
 global.GUIDE_POSES = POSES
 global.GuideKit = { V, rad, lerp, ease, rot, pos, sgn, SIDES, body, spine, neck, shoulder, shoulderAt, foot, orientFoot, hold, rest, curl, facing: () => facing, meshBox }
 global.poseGuide = (id, rig, machine, phase, ctx) =>
  (POSES[id] || global.poseMove)(rig, machine, ((phase % 1) + 1) % 1, ctx || {}, global.getGuideProfile(id) || {}, id)
})(typeof window !== 'undefined' ? window : globalThis)
