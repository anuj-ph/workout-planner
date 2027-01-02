;/* ============================================================================
   CORE-30 BIOMECHANICAL MOTION PROFILES (ALL 30 EXERCISES)
   30 explicit per-exercise handlers driving:
     - Exact machine controls (machine.userData gym3d controls + Vinish GLB clips)
     - Independent male & female contact calibration
     - Live Box3 handle/pad/roller/footplate/pedal extraction from verified meshes
     - 2-pass exact palm & sole two-bone IK with anatomical joint limits
     - Bilateral L->R switching (#5, #18, #23-#26)
     - Static stretch ease-hold-release curves (#21-#26)
     - Seamless cardio loops (#27-#30)
   ============================================================================ */
;(function (global) {
 'use strict'

 function qX(deg) { return new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), THREE.MathUtils.degToRad(deg || 0)) }
 function qY(deg) { return new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), THREE.MathUtils.degToRad(deg || 0)) }
 function qZ(deg) { return new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), THREE.MathUtils.degToRad(deg || 0)) }
 function lerp(a, b, t) { return a + (b - a) * t }
 function smoothstep(t) { const x = Math.max(0, Math.min(1, t)); return x * x * (3 - 2 * x) }

 function ctrl(machine) {
  return (machine && machine.userData) || machine || {}
 }

 function evalStrengthCurve(p) {
  const x = ((p % 1) + 1) % 1
  if (x < 0.38) {
   const k = x / 0.38
   const u = 1 - Math.pow(1 - k, 2.2)
   return { u, phaseIndex: 0, activation: 0.28 + 0.66 * u, breath: -Math.sin(k * Math.PI) * 0.6 }
  }
  if (x < 0.48) {
   return { u: 1.0, phaseIndex: 1, activation: 0.96, breath: -0.35 }
  }
  if (x < 0.94) {
   const k = (x - 0.48) / 0.46
   const u = 1 - smoothstep(k)
   return { u, phaseIndex: 2, activation: 0.24 + 0.64 * u, breath: Math.sin(k * Math.PI) * 0.8 }
  }
  return { u: 0.0, phaseIndex: 2, activation: 0.22, breath: 0.3 }
 }

 function evalStretchCurve(p) {
  const x = ((p % 1) + 1) % 1
  if (x < 0.20) {
   const u = smoothstep(x / 0.20)
   return { u, phaseIndex: 0, activation: 0.25 + 0.55 * u, breath: Math.sin(x * Math.PI * 5) * 0.5 }
  }
  if (x < 0.82) {
   const holdK = (x - 0.20) / 0.62
   const u = 0.96 + 0.04 * Math.sin(holdK * Math.PI * 2)
   return { u, phaseIndex: 1, activation: 0.82 + 0.08 * Math.sin(holdK * Math.PI * 2), breath: Math.sin(holdK * Math.PI * 4) * 0.8 }
  }
  const u = 1 - smoothstep((x - 0.82) / 0.18)
  return { u, phaseIndex: 2, activation: 0.25 + 0.55 * u, breath: 0.4 }
 }

 function evalBilateral(p, curveFn) {
  const x = ((p % 1) + 1) % 1
  const side = x < 0.5 ? 'Left' : 'Right'
  const localP = (x % 0.5) * 2
  const st = curveFn(localP)
  st.activeSide = side
  return st
 }

 function applyGripCurl(athlete, side, gripMode) {
  const b = athlete.bones
  if (!b) return
  const sgn = side === 'Left' ? 1 : -1
  const roll = gripMode === 'supinated' ? -24 : (gripMode === 'neutral' ? -8 : 12)
  const hand = b[side + 'Hand']
  if (hand) hand.quaternion.multiply(qY(sgn * roll * 0.2))
  const curl = (name, deg) => {
   const bone = b[name]
   if (bone) bone.quaternion.multiply(qX(deg))
  }
  ;['Index', 'Middle', 'Ring', 'Pinky'].forEach((f, i) => {
   curl(side + 'Hand' + f + '1', 36 + i * 2)
   curl(side + 'Hand' + f + '2', 62)
   curl(side + 'Hand' + f + '3', 44)
  })
  curl(side + 'HandThumb1', 24)
  curl(side + 'HandThumb2', 34)
  curl(side + 'HandThumb3', 26)
  if (hand) hand.updateMatrixWorld(true)
 }

 function applySpineLean(athlete, pitchDeg, yawDeg, rollDeg) {
  const b = athlete.bones
  if (!b) return
  const p = pitchDeg || 0, y = yawDeg || 0, r = rollDeg || 0
  if (b.Spine)  athlete.applyAthleteDelta(b.Spine,  qX(p * 0.34).multiply(qY(y * 0.34)).multiply(qZ(r * 0.34)))
  if (b.Spine1) athlete.applyAthleteDelta(b.Spine1, qX(p * 0.33).multiply(qY(y * 0.33)).multiply(qZ(r * 0.33)))
  if (b.Spine2) athlete.applyAthleteDelta(b.Spine2, qX(p * 0.33).multiply(qY(y * 0.33)).multiply(qZ(r * 0.33)))
 }

 function placeRoot(athlete, x, hipsWorldY, z, yawRad) {
  const anthro = global.getCore30Anthro(athlete.gender)
  athlete.root.rotation.order = 'YXZ'
  athlete.root.position.set(x, hipsWorldY - anthro.hipsRestY, z)
  athlete.root.rotation.set(0, yawRad || 0, 0)
  athlete.root.updateMatrixWorld(true)
 }

 function placeHipsWorld(athlete, x, hipsWorldY, z, rotX, rotY, rotZ) {
  athlete.root.rotation.order = 'YXZ'
  athlete.root.position.set(x, hipsWorldY, z)
  athlete.root.rotation.set(rotX || 0, rotY || 0, rotZ || 0)
  athlete.root.updateMatrixWorld(true)
  if (athlete.bones && athlete.bones.Hips) {
   const hw = new THREE.Vector3()
   athlete.bones.Hips.getWorldPosition(hw)
   athlete.root.position.x += (x - hw.x)
   athlete.root.position.y += (hipsWorldY - hw.y)
   athlete.root.position.z += (z - hw.z)
   athlete.root.updateMatrixWorld(true)
  }
 }

 function solveArmPalm(athlete, side, targetWorld, poleOffsetLocal, gripMode) {
  const b = athlete.bones
  const sh = b[side + 'Arm']
  if (!sh) return 0
  const shW = new THREE.Vector3()
  sh.getWorldPosition(shW)
  const off = poleOffsetLocal.clone().applyQuaternion(athlete.root.quaternion)
  const pole = shW.clone().add(off)
  const err = athlete.solveArmToPalmIK(side, targetWorld, pole)
  if (gripMode) applyGripCurl(athlete, side, gripMode)
  return err
 }

 // Align the palm and fingers in the moving handle's frame, including wrist roll.
 function solvePressGrip(athlete, side, handleRotation, palmTarget, poleOffset) {
  const b = athlete.bones
  const hand = b[side + 'Hand']
  const index = b[side + 'HandIndex1']
  const middle = b[side + 'HandMiddle1']
  const pinky = b[side + 'HandPinky1']
  if (!hand || !index || !middle || !pinky) return null

  const along = middle.position.clone().normalize()
  const across = index.position.clone().sub(pinky.position)
  across.addScaledVector(along, -across.dot(along)).normalize()
  const localBasis = new THREE.Matrix4().makeBasis(across, along, across.clone().cross(along))
  const gripAcross = new THREE.Vector3(side === 'Left' ? -1 : 1, 0, 0).applyQuaternion(handleRotation)
  const gripForward = new THREE.Vector3(0, 0, 1).applyQuaternion(handleRotation)
  const gripBasis = new THREE.Matrix4().makeBasis(gripAcross, gripForward, gripAcross.clone().cross(gripForward))
  const handWorld = new THREE.Quaternion().setFromRotationMatrix(gripBasis.multiply(localBasis.invert()))
  const wristTarget = palmTarget.clone().sub(middle.position.clone().multiplyScalar(0.55).applyQuaternion(handWorld))
  const arm = b[side + 'Arm'], forearm = b[side + 'ForeArm']
  const left = side === 'Left'
  const pole = arm.getWorldPosition(new THREE.Vector3()).add(poleOffset)
  athlete.solveTwoBoneIK(arm, forearm, hand,
   left ? athlete.lengths.lUpperArm : athlete.lengths.rUpperArm,
   left ? athlete.lengths.lForeArm : athlete.lengths.rForeArm, wristTarget, pole)
  hand.quaternion.copy(hand.parent.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(handWorld))
  hand.updateMatrixWorld(true)

  // Bend toward the bar in its frame so both hands close in the same direction.
  const flexAxis = new THREE.Vector3(1, 0, 0).applyQuaternion(handleRotation)
  for (const finger of ['Index', 'Middle', 'Ring', 'Pinky']) {
   for (const [joint, angle] of [[1, 28], [2, 65], [3, 50]]) {
    const bone = b[side + 'Hand' + finger + joint]
    if (bone) athlete.applyWorldDelta(bone, new THREE.Quaternion().setFromAxisAngle(flexAxis, THREE.MathUtils.degToRad(angle)))
   }
  }
  return athlete.getPalmWorldPosition(side).distanceTo(palmTarget) * 1000
 }

 function solveChestPressGrip(athlete, side, socket, poleOffset) {
  return solvePressGrip(athlete, side, socket.getWorldQuaternion(new THREE.Quaternion()),
   socket.localToWorld(new THREE.Vector3(0, 0.019, -0.012)), poleOffset)
 }

 function getInclinePressGrip(mesh, side) {
  if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox()
  // The bundled foam grips angle inward, up and back from the lever ends.
  const inward = side === 'Left' ? -1 : 1
  const axis = new THREE.Vector3(1, inward * 0.20, -inward * 0.32).normalize()
  const up = new THREE.Vector3(0, 1, 0).addScaledVector(axis, -axis.y).normalize()
  const forward = axis.clone().cross(up)
  const surface = mesh.geometry.boundingBox.getCenter(new THREE.Vector3())
   .addScaledVector(up, 0.019).addScaledVector(forward, -0.012)
  const rotation = mesh.getWorldQuaternion(new THREE.Quaternion()).multiply(
   new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(axis, up, forward)))
  return { rotation, palm: mesh.localToWorld(surface) }
 }

 function solveLegSole(athlete, side, targetWorld, kneePoleOffsetLocal) {
  const b = athlete.bones
  const hip = b[side + 'UpLeg']
  if (!hip) return 0
  const hipW = new THREE.Vector3()
  hip.getWorldPosition(hipW)
  const off = kneePoleOffsetLocal.clone().applyQuaternion(athlete.root.quaternion)
  const pole = hipW.clone().add(off)
  const err = athlete.solveLegToSoleIK(side, targetWorld, pole)
  athlete.plantFootFlat(side)
  return err
 }

 function getCachedMeshes(machine, key, matchFn) {
  if (!machine) return []
  const ud = machine.userData || (machine.userData = {})
  const cache = ud._core30MeshCache || (ud._core30MeshCache = {})
  if (cache[key]) return cache[key]
  const list = []
  machine.traverse(o => {
   if (!o.isMesh || o.visible === false) return
   const nm = o.name || ''
   const pnm = (o.parent && o.parent.name) || ''
   if (matchFn(nm, pnm, o)) list.push(o)
  })
  cache[key] = list
  return list
 }

 function boxFromCached(machine, key, matchFn) {
  const list = getCachedMeshes(machine, key, matchFn)
  if (!list.length) return null
  const box = new THREE.Box3()
  let any = false
  for (const m of list) {
   m.updateWorldMatrix(true, false)
   const b = new THREE.Box3().setFromObject(m)
   if (!b.isEmpty()) { box.union(b); any = true }
  }
  return any ? box : null
 }

 function getSockets(ctx) {
  if (!ctx._core30Sockets && ctx.machine) {
   ctx._core30Sockets = global.extractCore30Sockets(ctx.machine, ctx.secondaryMachine)
  }
  return ctx._core30Sockets || {}
 }

 /* ==================== 30 EXPLICIT CORE-30 HANDLERS ==================== */
 const CORE30_MOTION_HANDLERS = {
  // 1. Seated Chest Press Machine (chest-press.glb)
  seated_chest_press_machine(athlete, machine, p, ctx, prof, cal) {
   const st = evalStrengthCurve(p)
   if (machine && ctx.machineMixer && ctx.machineAction) {
    const clip = ctx.machineAction.getClip()
    const dur = (clip && clip.duration) || 3.2
    const tNorm = lerp(cal.tStart, cal.tPeak, st.u)
    ctx.machineMixer.setTime(tNorm * dur * 0.5)
    machine.updateMatrixWorld(true)
   }
   if (machine) {
    const seatNode = machine.getObjectByName('Seat')
    if (seatNode) seatNode.position.y = cal.seatNodeY
   }
   athlete.resetToRestPose()
   placeRoot(athlete, cal.hipsX, cal.hipsY, cal.hipsZ, 0)
   applySpineLean(athlete, -4.5 + 1.5 * st.u, 0, 0)
   if (athlete.bones.Neck) athlete.applyAthleteDelta(athlete.bones.Neck, qX(4))

   const eFL = solveLegSole(athlete, 'Left',  new THREE.Vector3(cal.footX, 0, cal.footZ),  new THREE.Vector3(0.05, 0.14, 0.48))
   const eFR = solveLegSole(athlete, 'Right', new THREE.Vector3(-cal.footX, 0, cal.footZ), new THREE.Vector3(-0.05, 0.14, 0.48))

   const lW = new THREE.Vector3(0.35, 1.06, 0.34 + 0.24 * st.u)
   const rW = new THREE.Vector3(-0.35, 1.06, 0.34 + 0.24 * st.u)
   if (ctx.handleLeftSocket && ctx.handleRightSocket) {
    ctx.handleLeftSocket.getWorldPosition(lW)
    ctx.handleRightSocket.getWorldPosition(rW)
   }
   const leftPole = new THREE.Vector3(cal.elbowX, -0.18 + 0.08 * st.u, -0.22 + 0.16 * st.u)
   const rightPole = leftPole.clone()
   rightPole.x *= -1
   const eHL = (ctx.handleLeftSocket && solveChestPressGrip(athlete, 'Left', ctx.handleLeftSocket, leftPole))
    ?? solveArmPalm(athlete, 'Left', lW, leftPole, 'pronated')
   const eHR = (ctx.handleRightSocket && solveChestPressGrip(athlete, 'Right', ctx.handleRightSocket, rightPole))
    ?? solveArmPalm(athlete, 'Right', rW, rightPole, 'pronated')
   st.travelPoint = lW.clone().add(rW).multiplyScalar(0.5)
   st.contactErrorsMm = { leftHand: eHL, rightHand: eHR, leftFoot: eFL, rightFoot: eFR }
   return st
  },

  // 2. Lying Incline Chest Press Machine (iso-incline-press — ud.setArmsBoth, foam grips)
  lying_incline_chest_press_machine(athlete, machine, p, ctx, prof, cal) {
   const st = evalStrengthCurve(p)
   const ud = ctrl(machine)
   if (typeof ud.setArmsBoth === 'function') {
    ud.setArmsBoth(lerp(cal.pressMin, cal.pressMax, st.u))
    machine.updateMatrixWorld(true)
   }
   const seatBox = boxFromCached(machine, 'seat_vinyl', nm => /seat pad \(vinyl\)/i.test(nm))
   const seatTop = seatBox ? seatBox.max.y : 0.645
   const seatC = seatBox ? seatBox.getCenter(new THREE.Vector3()) : new THREE.Vector3(0, 0.587, 0.219)

   athlete.resetToRestPose()
   placeRoot(athlete, cal.hipsX, seatTop + cal.seatOffY, seatC.z + cal.hipsZOff, 0)
   applySpineLean(athlete, cal.spineLeanX, 0, 0)
   if (athlete.bones.Neck) athlete.applyAthleteDelta(athlete.bones.Neck, qX(16))

   const eFL = solveLegSole(athlete, 'Left',  new THREE.Vector3(cal.footX, 0, seatC.z + cal.footZOff),  new THREE.Vector3(0.06, 0.14, 0.46))
   const eFR = solveLegSole(athlete, 'Right', new THREE.Vector3(-cal.footX, 0, seatC.z + cal.footZOff), new THREE.Vector3(-0.06, 0.14, 0.46))

   // Foam meshes are named from the machine’s perspective.
   const [leftGrip] = getCachedMeshes(machine, 'r_arm_foam', name => /^right arm \(foam\)$/i.test(name))
   const [rightGrip] = getCachedMeshes(machine, 'l_arm_foam', name => /^left arm \(foam\)$/i.test(name))
   const left = leftGrip ? getInclinePressGrip(leftGrip, 'Left') : null
   const right = rightGrip ? getInclinePressGrip(rightGrip, 'Right') : null
   const tL = left?.palm ?? new THREE.Vector3(0.31, 0.98 + 0.58 * st.u, 0.35 + 0.32 * st.u)
   const tR = right?.palm ?? new THREE.Vector3(-0.31, 0.98 + 0.58 * st.u, 0.35 + 0.32 * st.u)
   const leftPole = new THREE.Vector3(0.46, -0.22, -0.18)
   const rightPole = new THREE.Vector3(-0.46, -0.22, -0.18)
   const eHL = (left && solvePressGrip(athlete, 'Left', left.rotation, tL, leftPole))
    ?? solveArmPalm(athlete, 'Left', tL, leftPole, 'pronated')
   const eHR = (right && solvePressGrip(athlete, 'Right', right.rotation, tR, rightPole))
    ?? solveArmPalm(athlete, 'Right', tR, rightPole, 'pronated')
   st.travelPoint = tL.clone().add(tR).multiplyScalar(0.5)
   st.contactErrorsMm = { leftHand: eHL, rightHand: eHR, leftFoot: eFL, rightFoot: eFR }
   return st
  },

  // 3. Standing Cable Flys (cable-crossover — single-pass analytical cable aiming!)
  standing_cable_flys(athlete, machine, p, ctx, prof, cal) {
   const st = evalStrengthCurve(p)
   athlete.resetToRestPose()
   const anthro = global.getCore30Anthro(athlete.gender)
   placeRoot(athlete, cal.standX, anthro.hipsRestY - 0.03, cal.standZ, 0)
   applySpineLean(athlete, cal.torsoLeanX, 0, 0)

   const eFL = solveLegSole(athlete, 'Left',  new THREE.Vector3(0.16, 0, cal.standZ + cal.stanceSplitZ), new THREE.Vector3(0.04, 0.10, 0.44))
   const eFR = solveLegSole(athlete, 'Right', new THREE.Vector3(-0.16, 0, cal.standZ - cal.stanceSplitZ), new THREE.Vector3(-0.04, 0.10, 0.44))

   // Sweep around each shoulder instead of interpolating through the middle
   // of the arc, which made the elbows bend almost like a press.
   const shoulder = athlete.bones.LeftArm.getWorldPosition(new THREE.Vector3())
   const angle = THREE.MathUtils.degToRad(lerp(8, 99, st.u))
   const radius = athlete.lengths.lUpperArm + athlete.lengths.lForeArm - lerp(0.01, 0.11, st.u)
   const hx = shoulder.x + radius * Math.cos(angle)
   const hz = shoulder.z + radius * Math.sin(angle)
   const hy = shoulder.y - 0.11
   const tL = new THREE.Vector3(hx, hy, hz)
   const tR = new THREE.Vector3(-hx, hy, hz)
   if (machine) global.aimCableCrossoverSinglePass(machine, prof.hole, tL, tR)

   const grip = (side, tower, target, pole) => {
    const hang = machine?.userData?.sides?.[tower]?.groups?.hang
    if (!hang) return solveArmPalm(athlete, side, target, pole, 'neutral')
    // The stock D-handle has its grip 250 mm below its attachment in local Y.
    target.copy(hang.localToWorld(new THREE.Vector3(0, -0.25, -0.0165)))
    const rotation = hang.getWorldQuaternion(new THREE.Quaternion()).multiply(qX(-90))
    return solvePressGrip(athlete, side, rotation, target, pole)
     ?? solveArmPalm(athlete, side, target, pole, 'neutral')
   }
   const eHL = grip('Left', 'R', tL, new THREE.Vector3(0.45, -0.26, -0.12))
   const eHR = grip('Right', 'L', tR, new THREE.Vector3(-0.45, -0.26, -0.12))
   st.travelPoint = tL.clone()
   st.contactErrorsMm = { leftHand: eHL, rightHand: eHR, leftFoot: eFL, rightFoot: eFR }
   return st
  },

  // 4. Machine Seated Shoulder Press (shoulder-press — ud.setPress, press arm (grip))
  machine_seated_shoulder_press(athlete, machine, p, ctx, prof, cal) {
   const st = evalStrengthCurve(p)
   const ud = ctrl(machine)
   if (typeof ud.setPress === 'function') {
    ud.setPress(lerp(cal.pressMin, cal.pressMax, st.u))
    machine.updateMatrixWorld(true)
   }
   const seatBox = boxFromCached(machine, 'seat_vinyl', nm => /seat pad \(vinyl\)/i.test(nm))
   const seatTop = seatBox ? seatBox.max.y : 0.439
   const seatC = seatBox ? seatBox.getCenter(new THREE.Vector3()) : new THREE.Vector3(cal.seatX, 0.395, 0.601)

   athlete.resetToRestPose()
   // Back pad is at z=0.21..0.42; sit cleanly at back of seat pad (z ~ seatC.z - 0.10)
   placeRoot(athlete, seatC.x, seatTop + cal.seatOffY, seatC.z - 0.10 + cal.hipsZOff, 0)
   applySpineLean(athlete, cal.spineLeanX, 0, 0)

   const eFL = solveLegSole(athlete, 'Left',  new THREE.Vector3(seatC.x + cal.footX, 0, seatC.z + 0.32), new THREE.Vector3(0.05, 0.14, 0.45))
   const eFR = solveLegSole(athlete, 'Right', new THREE.Vector3(seatC.x - cal.footX, 0, seatC.z + 0.32), new THREE.Vector3(-0.05, 0.14, 0.45))

   const gripBox = boxFromCached(machine, 'press_grip', nm => /press arm \(grip\)/i.test(nm))
   let tL, tR
   if (gripBox) {
    const gc = gripBox.getCenter(new THREE.Vector3())
    const half = Math.min(0.32, (gripBox.max.x - gripBox.min.x) * 0.38)
    tL = new THREE.Vector3(gc.x + half, gc.y, gc.z)
    tR = new THREE.Vector3(gc.x - half, gc.y, gc.z)
   } else {
    tL = new THREE.Vector3(seatC.x + 0.30, 1.04 + 0.56 * st.u, 0.52 - 0.22 * st.u)
    tR = new THREE.Vector3(seatC.x - 0.30, 1.04 + 0.56 * st.u, 0.52 - 0.22 * st.u)
   }
   const eHL = solveArmPalm(athlete, 'Left',  tL, new THREE.Vector3(0.45, -0.35, 0.18), 'pronated')
   const eHR = solveArmPalm(athlete, 'Right', tR, new THREE.Vector3(-0.45, -0.35, 0.18), 'pronated')
   st.travelPoint = tL.clone().add(tR).multiplyScalar(0.5)
   st.contactErrorsMm = { leftHand: eHL, rightHand: eHR, leftFoot: eFL, rightFoot: eFR }
   return st
  },

  // 5. Standing Low Pulley Deltoid Raise (cable-column, bilateral L->R)
  standing_low_pulley_deltoid_raise(athlete, machine, p, ctx, prof, cal) {
   const st = evalBilateral(p, evalStrengthCurve)
   const isLeft = st.activeSide === 'Left'
   const sgn = isLeft ? 1 : -1
   const anthro = global.getCore30Anthro(athlete.gender)

   athlete.resetToRestPose()
   const standX = sgn * cal.sideOffsetX
   placeRoot(athlete, standX, anthro.hipsRestY, cal.standZ, 0)
   const eFL = solveLegSole(athlete, 'Left',  new THREE.Vector3(standX + 0.13, 0, cal.standZ), new THREE.Vector3(0.03, 0.08, 0.45))
   const eFR = solveLegSole(athlete, 'Right', new THREE.Vector3(standX - 0.13, 0, cal.standZ), new THREE.Vector3(-0.03, 0.08, 0.45))

   const handX = standX + sgn * lerp(0.18, cal.reachOutX, st.u)
   const handY = lerp(cal.handLowY, cal.handHighY, st.u)
   const workTarget = new THREE.Vector3(handX, handY, cal.handZ)
   if (machine) global.aimCableColumnSinglePass(machine, prof.hole, workTarget)

   const eWork = solveArmPalm(athlete, st.activeSide, workTarget, new THREE.Vector3(sgn * 0.30, -0.18, -0.22), 'pronated')
   const idleSide = isLeft ? 'Right' : 'Left'
   athlete.poseArmCanonical(idleSide, 6, 12, 0, 18)
   st.travelPoint = workTarget.clone()
   st.contactErrorsMm = {
    leftHand: isLeft ? eWork : 0,
    rightHand: isLeft ? 0 : eWork,
    leftFoot: eFL,
    rightFoot: eFR
   }
   return st
  },

  // 6. Cable Face Pull With Rope Attachment (cable-column + rope_v)
  cable_face_pull_with_rope_attachment(athlete, machine, p, ctx, prof, cal) {
   const st = evalStrengthCurve(p)
   const anthro = global.getCore30Anthro(athlete.gender)
   athlete.resetToRestPose()
   placeRoot(athlete, cal.standX, anthro.hipsRestY - 0.02, cal.standZ, Math.PI)
   applySpineLean(athlete, -6 - 4 * st.u, 0, 0)

   const eFL = solveLegSole(athlete, 'Left',  new THREE.Vector3(-0.14, 0, cal.standZ - cal.stanceSplitZ), new THREE.Vector3(0.03, 0.10, 0.44))
   const eFR = solveLegSole(athlete, 'Right', new THREE.Vector3(0.14, 0, cal.standZ + cal.stanceSplitZ), new THREE.Vector3(-0.03, 0.10, 0.44))

   const hz = lerp(cal.startHandZ, cal.endHandZ, st.u)
   const hx = lerp(cal.startHandX, cal.endHandX, st.u)
   const tL = new THREE.Vector3(-hx, cal.handY, hz)
   const tR = new THREE.Vector3(hx, cal.handY, hz)
   const apex = new THREE.Vector3(0, cal.handY - 0.02, hz - 0.18)
   if (machine) global.aimCableColumnSinglePass(machine, prof.hole, apex)
   if (ctx.cableAccessory) global.updateRopeVAccessory(ctx.cableAccessory, apex, tL, tR)

   const eHL = solveArmPalm(athlete, 'Left',  tL, new THREE.Vector3(0.45, 0.10, -0.18), 'neutral')
   const eHR = solveArmPalm(athlete, 'Right', tR, new THREE.Vector3(-0.45, 0.10, -0.18), 'neutral')
   st.travelPoint = apex.clone()
   st.contactErrorsMm = { leftHand: eHL, rightHand: eHR, leftFoot: eFL, rightFoot: eFR }
   return st
  },

  // 7. Lat Pulldown Wide Grip (lat-pulldown — ud.setPull, lat bar (grip))
  lat_pulldown_wide_grip(athlete, machine, p, ctx, prof, cal) {
   const st = evalStrengthCurve(p)
   const ud = ctrl(machine)
   if (typeof ud.setPull === 'function') {
    ud.setPull(lerp(cal.pullMin, cal.pullMax, st.u))
    machine.updateMatrixWorld(true)
   }
   const seatBox = boxFromCached(machine, 'seat_vinyl', nm => /seat pad \(vinyl\)/i.test(nm))
   const seatTop = seatBox ? seatBox.max.y : 0.555
   const seatC = seatBox ? seatBox.getCenter(new THREE.Vector3()) : new THREE.Vector3(0, 0.513, 0.456)

   athlete.resetToRestPose()
   // Facing -Z (yaw=Math.PI): athlete Left is -X, athlete Right is +X
   placeRoot(athlete, seatC.x, seatTop + cal.seatOffY, seatC.z + cal.hipsZOff, Math.PI)
   applySpineLean(athlete, lerp(cal.leanStart, cal.leanPeak, st.u), 0, 0)

   const eFL = solveLegSole(athlete, 'Left',  new THREE.Vector3(seatC.x - 0.16, 0, seatC.z - 0.34), new THREE.Vector3(0.03, 0.14, 0.44))
   const eFR = solveLegSole(athlete, 'Right', new THREE.Vector3(seatC.x + 0.16, 0, seatC.z - 0.34), new THREE.Vector3(-0.03, 0.14, 0.44))

   const barBox = boxFromCached(machine, 'lat_bar_grip', nm => /lat bar \(grip\)/i.test(nm))
   let leftT, rightT
   if (barBox) {
    const bc = barBox.getCenter(new THREE.Vector3())
    const half = Math.min(cal.gripHalfX, (barBox.max.x - barBox.min.x) * 0.42)
    leftT = new THREE.Vector3(bc.x - half, bc.y, bc.z)
    rightT = new THREE.Vector3(bc.x + half, bc.y, bc.z)
   } else {
    leftT = new THREE.Vector3(seatC.x - cal.gripHalfX, lerp(1.75, 1.10, st.u), seatC.z)
    rightT = new THREE.Vector3(seatC.x + cal.gripHalfX, lerp(1.75, 1.10, st.u), seatC.z)
   }
   const eHL = solveArmPalm(athlete, 'Left',  leftT,  new THREE.Vector3(0.42, -0.30, 0.12), 'pronated')
   const eHR = solveArmPalm(athlete, 'Right', rightT, new THREE.Vector3(-0.42, -0.30, 0.12), 'pronated')
   st.travelPoint = leftT.clone().add(rightT).multiplyScalar(0.5)
   st.contactErrorsMm = { leftHand: eHL, rightHand: eHR, leftFoot: eFL, rightFoot: eFR }
   return st
  },

  // 8. Seated Row (iso-row — ud.setArmsBoth, athlete faces +Z toward chest pad & foam grips!)
  seated_row(athlete, machine, p, ctx, prof, cal) {
   const st = evalStrengthCurve(p)
   const ud = ctrl(machine)
   if (typeof ud.setArmsBoth === 'function') {
    ud.setArmsBoth(lerp(cal.rowMin, cal.rowMax, st.u))
    machine.updateMatrixWorld(true)
   }
   const seatBox = boxFromCached(machine, 'seat_vinyl', nm => /seat pad \(vinyl\)/i.test(nm))
   const seatTop = seatBox ? seatBox.max.y : 0.882
   const seatC = seatBox ? seatBox.getCenter(new THREE.Vector3()) : new THREE.Vector3(0, 0.827, -0.575)

   athlete.resetToRestPose()
   // Seat is at z=-0.575, chest pad is at z=-0.334 (+Z), grips are at z=+0.36 -> -0.21 (+Z) -> face +Z!
   placeRoot(athlete, seatC.x, seatTop + cal.seatOffY, seatC.z + cal.hipsZOff, 0)
   applySpineLean(athlete, 14 - 4 * st.u, 0, 0)

   // The feet rest on the raised tread between the seat and the arms.
   const treadBox = boxFromCached(machine, 'row_tread', nm => /^frame \(tread\)$/i.test(nm))
   const support = treadBox ? treadBox.getCenter(new THREE.Vector3())
    : new THREE.Vector3(seatC.x, 0.37, 0.01)
   const eFL = solveLegSole(athlete, 'Left',
    new THREE.Vector3(support.x + cal.footX, support.y, support.z), new THREE.Vector3(0.05, 0.16, 0.46))
   const eFR = solveLegSole(athlete, 'Right',
    new THREE.Vector3(support.x - cal.footX, support.y, support.z), new THREE.Vector3(-0.05, 0.16, 0.46))

   // Facing +Z: athlete Left = +X ('right arm (foam)'), athlete Right = -X ('left arm (foam)')
   const posXBox = boxFromCached(machine, 'r_arm_foam', nm => /right arm \(foam\)/i.test(nm))
   const negXBox = boxFromCached(machine, 'l_arm_foam', nm => /left arm \(foam\)/i.test(nm))
   const tL = posXBox ? posXBox.getCenter(new THREE.Vector3()) : new THREE.Vector3(0.25, 1.21, lerp(0.30, -0.18, st.u))
   const tR = negXBox ? negXBox.getCenter(new THREE.Vector3()) : new THREE.Vector3(-0.25, 1.21, lerp(0.30, -0.18, st.u))

   const eHL = solveArmPalm(athlete, 'Left',  tL, new THREE.Vector3(0.34, -0.22, -0.34), 'neutral')
   const eHR = solveArmPalm(athlete, 'Right', tR, new THREE.Vector3(-0.34, -0.22, -0.34), 'neutral')
   st.travelPoint = tL.clone().add(tR).multiplyScalar(0.5)
   st.contactErrorsMm = { leftHand: eHL, rightHand: eHR, leftFoot: eFL, rightFoot: eFR }
   return st
  },

  // 9. T-Bar Row (landmine — ud.setPitch in deg, ud.setYaw(0))
  t_bar_row(athlete, machine, p, ctx, prof, cal) {
   const st = evalStrengthCurve(p)
   const ud = ctrl(machine)
   const pitchDeg = lerp(cal.pitchStart, cal.pitchPeak, st.u)
   if (typeof ud.setYaw === 'function') ud.setYaw(0)
   if (typeof ud.setPitch === 'function') ud.setPitch(pitchDeg)
   if (machine) machine.updateMatrixWorld(true)

   const anthro = global.getCore30Anthro(athlete.gender)
   athlete.resetToRestPose()
   placeRoot(athlete, cal.standX, anthro.hipsRestY - 0.10, cal.standZ, 0)
   applySpineLean(athlete, cal.hipHingeDeg, 0, 0)
   if (athlete.bones.Neck) athlete.applyAthleteDelta(athlete.bones.Neck, qX(-22))

   const eFL = solveLegSole(athlete, 'Left',  new THREE.Vector3(cal.footX, 0, cal.standZ),  new THREE.Vector3(0.05, 0.12, 0.46))
   const eFR = solveLegSole(athlete, 'Right', new THREE.Vector3(-cal.footX, 0, cal.standZ), new THREE.Vector3(-0.05, 0.12, 0.46))

   // Compute grip point right behind collar along the barbell shaft
   const bushBox = boxFromCached(machine, 'bush_l', nm => /sleeve-left bronze bushing/i.test(nm))
   let handleY, handleZ
   if (bushBox) {
    const bc = bushBox.getCenter(new THREE.Vector3())
    // Step slightly back toward athlete along shaft from bushing so hands clear bumper plates
    const rad = THREE.MathUtils.degToRad(pitchDeg)
    handleY = bc.y - Math.sin(rad) * 0.22
    handleZ = bc.z - Math.cos(rad) * 0.22
   } else {
    const rad = THREE.MathUtils.degToRad(pitchDeg)
    handleY = 0.24 + Math.sin(rad) * 1.42
    handleZ = 0.10 + Math.cos(rad) * 1.42
   }
   const tL = new THREE.Vector3(0.09, handleY, handleZ)
   const tR = new THREE.Vector3(-0.09, handleY, handleZ)
   const eHL = solveArmPalm(athlete, 'Left',  tL, new THREE.Vector3(0.32, 0.18, -0.34), 'neutral')
   const eHR = solveArmPalm(athlete, 'Right', tR, new THREE.Vector3(-0.32, 0.18, -0.34), 'neutral')
   st.travelPoint = new THREE.Vector3(0, handleY, handleZ)
   st.contactErrorsMm = { leftHand: eHL, rightHand: eHR, leftFoot: eFL, rightFoot: eFR }
   return st
  },

  // 10. Seated Biceps Curl Machine (biceps-curl — requires handleAngle=48, ud.setCurl)
  seated_biceps_curl_machine(athlete, machine, p, ctx, prof, cal) {
   const st = evalStrengthCurve(p)
   const ud = ctrl(machine)
   if (!ud._core30CurlInit && typeof ud.setHandleAngle === 'function') {
    ud.setHandleAngle(48)
    ud._core30CurlInit = true
   }
   if (typeof ud.setCurl === 'function') {
    ud.setCurl(lerp(cal.curlMin, cal.curlMax, st.u))
    machine.updateMatrixWorld(true)
   }
   const seatBox = boxFromCached(machine, 'seat_vinyl', nm => /seat pad \(vinyl\)/i.test(nm))
   const seatTop = seatBox ? seatBox.max.y : 0.550
   const seatC = seatBox ? seatBox.getCenter(new THREE.Vector3()) : new THREE.Vector3(cal.seatX, 0.506, -0.192)

   athlete.resetToRestPose()
   placeRoot(athlete, seatC.x, seatTop + cal.seatOffY, seatC.z + cal.hipsZOff, 0)
   applySpineLean(athlete, cal.spineLeanX, 0, 0)

   const eFL = solveLegSole(athlete, 'Left',  new THREE.Vector3(seatC.x + 0.20, 0, seatC.z + 0.42), new THREE.Vector3(0.05, 0.14, 0.46))
   const eFR = solveLegSole(athlete, 'Right', new THREE.Vector3(seatC.x - 0.20, 0, seatC.z + 0.42), new THREE.Vector3(-0.05, 0.14, 0.46))

   const gripBox = boxFromCached(machine, 'handle_grip', nm => /handle \(grip\)/i.test(nm))
   let tL, tR
   if (gripBox) {
    const gc = gripBox.getCenter(new THREE.Vector3())
    const half = Math.min(0.20, (gripBox.max.x - gripBox.min.x) * 0.38)
    tL = new THREE.Vector3(gc.x + half, gc.y, gc.z)
    tR = new THREE.Vector3(gc.x - half, gc.y, gc.z)
   } else {
    tL = new THREE.Vector3(seatC.x + 0.18, lerp(0.84, 1.32, st.u), seatC.z + lerp(0.68, 0.38, st.u))
    tR = new THREE.Vector3(seatC.x - 0.18, lerp(0.84, 1.32, st.u), seatC.z + lerp(0.68, 0.38, st.u))
   }
   const eHL = solveArmPalm(athlete, 'Left',  tL, new THREE.Vector3(0.14, -0.34, 0.24), 'supinated')
   const eHR = solveArmPalm(athlete, 'Right', tR, new THREE.Vector3(-0.14, -0.34, 0.24), 'supinated')
   st.travelPoint = tL.clone().add(tR).multiplyScalar(0.5)
   st.contactErrorsMm = { leftHand: eHL, rightHand: eHR, leftFoot: eFL, rightFoot: eFR }
   return st
  },

  // 11. Triceps Extension Machine (triceps-extension — requires handleAngle=36, ud.setExtension)
  triceps_extension_machine(athlete, machine, p, ctx, prof, cal) {
   const st = evalStrengthCurve(p)
   const ud = ctrl(machine)
   if (!ud._core30ExtInit && typeof ud.setHandleAngle === 'function') {
    ud.setHandleAngle(36)
    ud._core30ExtInit = true
   }
   if (typeof ud.setExtension === 'function') {
    ud.setExtension(lerp(cal.extMin, cal.extMax, st.u))
    machine.updateMatrixWorld(true)
   }
   // seat and back pad (vinyl) spans y=0.548..0.826 -> seat cushion surface is near min.y + 0.06
   const seatBox = boxFromCached(machine, 'seat_vinyl', nm => /seat and back pad \(vinyl\)/i.test(nm))
   const seatTop = seatBox ? (seatBox.min.y + 0.07) : 0.618
   const seatC = seatBox ? seatBox.getCenter(new THREE.Vector3()) : new THREE.Vector3(cal.seatX, 0.687, -0.280)

   athlete.resetToRestPose()
   placeRoot(athlete, seatC.x, seatTop + cal.seatOffY, seatC.z + cal.hipsZOff, 0)
   applySpineLean(athlete, cal.spineLeanX, 0, 0)

   const eFL = solveLegSole(athlete, 'Left',  new THREE.Vector3(seatC.x + 0.18, 0.08, seatC.z + 0.44), new THREE.Vector3(0.05, 0.14, 0.46))
   const eFR = solveLegSole(athlete, 'Right', new THREE.Vector3(seatC.x - 0.18, 0.08, seatC.z + 0.44), new THREE.Vector3(-0.05, 0.14, 0.46))

   const gripBox = boxFromCached(machine, 'handle_grip', nm => /handle \(grip\)/i.test(nm))
   let tL, tR
   if (gripBox) {
    const gc = gripBox.getCenter(new THREE.Vector3())
    const half = Math.min(0.18, (gripBox.max.x - gripBox.min.x) * 0.36)
    tL = new THREE.Vector3(gc.x + half, gc.y, gc.z)
    tR = new THREE.Vector3(gc.x - half, gc.y, gc.z)
   } else {
    tL = new THREE.Vector3(seatC.x + 0.17, lerp(1.22, 0.88, st.u), seatC.z + lerp(0.46, 0.68, st.u))
    tR = new THREE.Vector3(seatC.x - 0.17, lerp(1.22, 0.88, st.u), seatC.z + lerp(0.46, 0.68, st.u))
   }
   const eHL = solveArmPalm(athlete, 'Left',  tL, new THREE.Vector3(0.14, -0.32, 0.24), 'pronated')
   const eHR = solveArmPalm(athlete, 'Right', tR, new THREE.Vector3(-0.14, -0.32, 0.24), 'pronated')
   st.travelPoint = tL.clone().add(tR).multiplyScalar(0.5)
   st.contactErrorsMm = { leftHand: eHL, rightHand: eHR, leftFoot: eFL, rightFoot: eFR }
   return st
  },

  // 12. Cable Tricep Pushdown (cable-column + rope_v)
  cable_tricep_pushdown(athlete, machine, p, ctx, prof, cal) {
   const st = evalStrengthCurve(p)
   const anthro = global.getCore30Anthro(athlete.gender)
   athlete.resetToRestPose()
   placeRoot(athlete, cal.standX, anthro.hipsRestY, cal.standZ, Math.PI)
   applySpineLean(athlete, cal.torsoLeanX, 0, 0)

   const eFL = solveLegSole(athlete, 'Left',  new THREE.Vector3(-0.14, 0, cal.standZ), new THREE.Vector3(0.03, 0.10, 0.44))
   const eFR = solveLegSole(athlete, 'Right', new THREE.Vector3(0.14, 0, cal.standZ),  new THREE.Vector3(-0.03, 0.10, 0.44))

   const hy = lerp(cal.startHandY, cal.endHandY, st.u)
   const hx = lerp(cal.startHandX, cal.endHandX, st.u)
   const tL = new THREE.Vector3(-hx, hy, cal.handZ)
   const tR = new THREE.Vector3(hx, hy, cal.handZ)
   const apex = new THREE.Vector3(0, hy + 0.18, cal.handZ - 0.04)
   if (machine) global.aimCableColumnSinglePass(machine, prof.hole, apex)
   if (ctx.cableAccessory) global.updateRopeVAccessory(ctx.cableAccessory, apex, tL, tR)

   const eHL = solveArmPalm(athlete, 'Left',  tL, new THREE.Vector3(0.14, -0.18, -0.34), 'neutral')
   const eHR = solveArmPalm(athlete, 'Right', tR, new THREE.Vector3(-0.14, -0.18, -0.34), 'neutral')
   st.travelPoint = apex.clone()
   st.contactErrorsMm = { leftHand: eHL, rightHand: eHR, leftFoot: eFL, rightFoot: eFR }
   return st
  },

  // 13. Smith Machine Bench Press (smith-machine + flat-utility-bench)
  smith_machine_bench_press(athlete, machine, p, ctx, prof, cal) {
   const st = evalStrengthCurve(p)
   const ud = ctrl(machine)
   if (!ud._core30SmithFree && typeof ud.setBarRotation === 'function') {
    ud.setBarRotation('free')
    ud._core30SmithFree = true
   }
   if (typeof ud.setBarHeight === 'function') {
    ud.setBarHeight(lerp(cal.barMin, cal.barMax, st.u))
    machine.updateMatrixWorld(true)
   }
   const sock = getSockets(ctx)
   const benchTop = sock.benchBox ? sock.benchBox.max.y : 0.406

   athlete.resetToRestPose()
   // Lie supine along +Z: head toward -Z (under Smith bar at z~0.24), feet toward +Z
   placeHipsWorld(athlete, 0, benchTop + cal.hipsYOff, cal.bodyZ, -Math.PI * 0.5, 0, 0)

   const eFL = solveLegSole(athlete, 'Left',  new THREE.Vector3(cal.footX, 0, cal.bodyZ + 0.56),  new THREE.Vector3(0.06, 0.36, 0.30))
   const eFR = solveLegSole(athlete, 'Right', new THREE.Vector3(-cal.footX, 0, cal.bodyZ + 0.56), new THREE.Vector3(-0.06, 0.36, 0.30))

   const barBox = boxFromCached(machine, 'smith_bar', nm => /bar \(knurl\)/i.test(nm))
   const barC = barBox ? barBox.getCenter(new THREE.Vector3()) : new THREE.Vector3(0, benchTop + 0.28 + 0.32 * st.u, 0.24)
   const tL = new THREE.Vector3(cal.gripHalfX, barC.y, barC.z)
   const tR = new THREE.Vector3(-cal.gripHalfX, barC.y, barC.z)
   const eHL = solveArmPalm(athlete, 'Left',  tL, new THREE.Vector3(0.45, -0.18, 0.20), 'pronated')
   const eHR = solveArmPalm(athlete, 'Right', tR, new THREE.Vector3(-0.45, -0.18, 0.20), 'pronated')
   st.travelPoint = barC.clone()
   st.contactErrorsMm = { leftHand: eHL, rightHand: eHR, leftFoot: eFL, rightFoot: eFR }
   return st
  },

  // 14. Leg Press (leg-press-45 — facing -Z, sledCompressed=near (u=0) -> sledExtended=far (u=1))
  leg_press(athlete, machine, p, ctx, prof, cal) {
   const st = evalStrengthCurve(p)
   const ud = ctrl(machine)
   if (!ud._core30HandlesReleased && typeof ud.setHandles === 'function') {
    ud.setHandles('released', { animate: false })
    ud._core30HandlesReleased = true
   }
   if (typeof ud.setSledTravel === 'function') {
    // u=0 bottom (knees bent, sled near), u=1 top (legs extended, sled far)
    ud.setSledTravel(lerp(cal.sledCompressed, cal.sledExtended, st.u))
    machine.updateMatrixWorld(true)
   }
   const seatBox = boxFromCached(machine, 'seat_vinyl', nm => /seat-pad \(vinyl\)/i.test(nm))
   const seatTop = seatBox ? seatBox.max.y : 0.505
   const seatC = seatBox ? seatBox.getCenter(new THREE.Vector3()) : new THREE.Vector3(0, 0.433, 0.375)

   athlete.resetToRestPose()
   // Back-pad is at z=+0.86, seat at z=+0.38, sled at z=-0.11..+0.25 -> athlete faces -Z (yaw=Math.PI)!
   placeRoot(athlete, seatC.x, seatTop + cal.seatOffY, seatC.z + cal.hipsZOff, Math.PI)
   applySpineLean(athlete, cal.spineLeanX, 0, 0)
   if (athlete.bones.Neck) athlete.applyAthleteDelta(athlete.bones.Neck, qX(24))

   const fpBox = boxFromCached(machine, 'sled_grip', nm => /sled \(grip\)/i.test(nm))
   const fc = fpBox ? fpBox.getCenter(new THREE.Vector3()) : new THREE.Vector3(0, lerp(0.84, 1.10, st.u), lerp(0.20, -0.06, st.u))
   // Facing -Z: athlete Left is -X, athlete Right is +X
   const fL = new THREE.Vector3(seatC.x - cal.footHalfX, fc.y, fc.z + 0.04)
   const fR = new THREE.Vector3(seatC.x + cal.footHalfX, fc.y, fc.z + 0.04)
   const eFL = solveLegSole(athlete, 'Left',  fL, new THREE.Vector3(0.08, 0.36, 0.24))
   const eFR = solveLegSole(athlete, 'Right', fR, new THREE.Vector3(-0.08, 0.36, 0.24))

   const eHL = solveArmPalm(athlete, 'Left',  new THREE.Vector3(seatC.x - 0.34, seatTop + 0.04, seatC.z - 0.04), new THREE.Vector3(0.28, -0.18, -0.24), 'neutral')
   const eHR = solveArmPalm(athlete, 'Right', new THREE.Vector3(seatC.x + 0.34, seatTop + 0.04, seatC.z - 0.04), new THREE.Vector3(-0.28, -0.18, -0.24), 'neutral')
   st.travelPoint = fL.clone().add(fR).multiplyScalar(0.5)
   st.contactErrorsMm = { leftHand: eHL, rightHand: eHR, leftFoot: eFL, rightFoot: eFR }
   return st
  },

  // 15. Leg Extensions (leg-extension — ud.setExtension, live shin roller (vinyl))
  leg_extensions(athlete, machine, p, ctx, prof, cal) {
   const st = evalStrengthCurve(p)
   const ud = ctrl(machine)
   if (typeof ud.setExtension === 'function') {
    ud.setExtension(lerp(cal.extMin, cal.extMax, st.u))
    machine.updateMatrixWorld(true)
   }
   const seatBox = boxFromCached(machine, 'seat_vinyl', nm => /seat \(vinyl\)/i.test(nm))
   const seatTop = seatBox ? seatBox.max.y : 0.722
   const seatC = seatBox ? seatBox.getCenter(new THREE.Vector3()) : new THREE.Vector3(cal.seatX, 0.606, 0.097)

   athlete.resetToRestPose()
   placeRoot(athlete, seatC.x, seatTop + cal.seatOffY, seatC.z + cal.hipsZOff, 0)
   applySpineLean(athlete, cal.spineLeanX, 0, 0)

   // Solve soles just behind the moving shin roller
   const rollBox = boxFromCached(machine, 'shin_roller', nm => /shin roller \(vinyl\)/i.test(nm))
   let eFL = 0, eFR = 0
   if (rollBox) {
    const rc = rollBox.getCenter(new THREE.Vector3())
    const fL = new THREE.Vector3(seatC.x + 0.13, rc.y - 0.05, rc.z - 0.06)
    const fR = new THREE.Vector3(seatC.x - 0.13, rc.y - 0.05, rc.z - 0.06)
    eFL = solveLegSole(athlete, 'Left',  fL, new THREE.Vector3(0.05, 0.18, 0.45))
    eFR = solveLegSole(athlete, 'Right', fR, new THREE.Vector3(-0.05, 0.18, 0.45))
   } else {
    const kneeFlex = lerp(92, 12, st.u)
    athlete.poseLegCanonical('Left',  86, 4, kneeFlex, 6, 0, 0)
    athlete.poseLegCanonical('Right', 86, 4, kneeFlex, 6, 0, 0)
   }

   const gripBox = boxFromCached(machine, 'frame_grip', nm => /frame \(grip\)/i.test(nm))
   const gc = gripBox ? gripBox.getCenter(new THREE.Vector3()) : new THREE.Vector3(seatC.x, seatTop - 0.14, seatC.z - 0.12)
   const eHL = solveArmPalm(athlete, 'Left',  new THREE.Vector3(seatC.x + 0.28, gc.y + 0.12, gc.z + 0.08), new THREE.Vector3(0.24, -0.16, -0.22), 'neutral')
   const eHR = solveArmPalm(athlete, 'Right', new THREE.Vector3(seatC.x - 0.28, gc.y + 0.12, gc.z + 0.08), new THREE.Vector3(-0.24, -0.16, -0.22), 'neutral')
   st.travelPoint = athlete.getSoleWorldPosition('Left')
   st.contactErrorsMm = { leftHand: eHL, rightHand: eHR, leftFoot: eFL, rightFoot: eFR }
   return st
  },

  // 16. Seated Leg Curl (seated-leg-curl — ud.setCurl, live ankle roller (vinyl))
  seated_leg_curl(athlete, machine, p, ctx, prof, cal) {
   const st = evalStrengthCurve(p)
   const ud = ctrl(machine)
   if (typeof ud.setCurl === 'function') {
    ud.setCurl(lerp(cal.curlMin, cal.curlMax, st.u))
    machine.updateMatrixWorld(true)
   }
   const seatBox = boxFromCached(machine, 'seat_vinyl', nm => /seat \(vinyl\)/i.test(nm))
   const seatTop = seatBox ? seatBox.max.y : 0.631
   const seatC = seatBox ? seatBox.getCenter(new THREE.Vector3()) : new THREE.Vector3(cal.seatX, 0.529, -0.099)

   athlete.resetToRestPose()
   placeRoot(athlete, seatC.x, seatTop + cal.seatOffY, seatC.z + cal.hipsZOff, 0)
   applySpineLean(athlete, cal.spineLeanX, 0, 0)

   const rollBox = boxFromCached(machine, 'ankle_roller', nm => /ankle roller \(vinyl\)/i.test(nm))
   let eFL = 0, eFR = 0
   if (rollBox) {
    const rc = rollBox.getCenter(new THREE.Vector3())
    const fL = new THREE.Vector3(seatC.x + 0.13, rc.y + 0.02, rc.z + 0.02)
    const fR = new THREE.Vector3(seatC.x - 0.13, rc.y + 0.02, rc.z + 0.02)
    eFL = solveLegSole(athlete, 'Left',  fL, new THREE.Vector3(0.05, 0.22, 0.45))
    eFR = solveLegSole(athlete, 'Right', fR, new THREE.Vector3(-0.05, 0.22, 0.45))
   } else {
    const kneeFlex = lerp(14, 102, st.u)
    athlete.poseLegCanonical('Left',  86, 4, kneeFlex, 4, 0, 0)
    athlete.poseLegCanonical('Right', 86, 4, kneeFlex, 4, 0, 0)
   }

   const gripBox = boxFromCached(machine, 'thigh_grip', nm => /thigh pad \(grip\)/i.test(nm))
   const gc = gripBox ? gripBox.getCenter(new THREE.Vector3()) : new THREE.Vector3(seatC.x, 1.00, 0.26)
   const eHL = solveArmPalm(athlete, 'Left',  new THREE.Vector3(seatC.x + 0.26, gc.y, gc.z), new THREE.Vector3(0.24, -0.18, -0.20), 'neutral')
   const eHR = solveArmPalm(athlete, 'Right', new THREE.Vector3(seatC.x - 0.26, gc.y, gc.z), new THREE.Vector3(-0.24, -0.18, -0.20), 'neutral')
   st.travelPoint = athlete.getSoleWorldPosition('Left')
   st.contactErrorsMm = { leftHand: eHL, rightHand: eHR, leftFoot: eFL, rightFoot: eFR }
   return st
  },

  // 17. Lying Hamstring Curl (lying-leg-curl — prone head -Z, legs +Z under ankle roller)
  lying_hamstring_curl(athlete, machine, p, ctx, prof, cal) {
   const st = evalStrengthCurve(p)
   const ud = ctrl(machine)
   if (typeof ud.setCurl === 'function') {
    ud.setCurl(lerp(cal.curlMin, cal.curlMax, st.u))
    machine.updateMatrixWorld(true)
   }
   const benchBox = boxFromCached(machine, 'bench_vinyl', nm => /bench \(vinyl\)/i.test(nm))
   const padTop = benchBox ? benchBox.max.y : 0.647
   const padC = benchBox ? benchBox.getCenter(new THREE.Vector3()) : new THREE.Vector3(cal.seatX, 0.537, -0.143)

   athlete.resetToRestPose()
   // rotY=PI, rotX=+PI/2 (order YXZ): head points -Z (toward front grips), face down (-Y), legs extend +Z under ankle roller!
   placeHipsWorld(athlete, padC.x, padTop + cal.hipsOffY, cal.hipsZ, Math.PI * 0.5, Math.PI, 0)

   const rollBox = boxFromCached(machine, 'ankle_roller', nm => /ankle roller \(vinyl\)/i.test(nm))
   let eFL = 0, eFR = 0
   if (rollBox) {
    const rc = rollBox.getCenter(new THREE.Vector3())
    // Prone facing -Z: athlete Left is -X, athlete Right is +X
    const fL = new THREE.Vector3(padC.x - 0.13, rc.y - 0.04, rc.z)
    const fR = new THREE.Vector3(padC.x + 0.13, rc.y - 0.04, rc.z)
    // Knee pole points down toward bench (-Y world = +Z local)
    eFL = solveLegSole(athlete, 'Left',  fL, new THREE.Vector3(0.05, 0.0, 0.45))
    eFR = solveLegSole(athlete, 'Right', fR, new THREE.Vector3(-0.05, 0.0, 0.45))
   } else {
    const kneeFlex = lerp(12, 108, st.u)
    athlete.poseLegCanonical('Left',  -6, 4, kneeFlex, -8, 0, 0)
    athlete.poseLegCanonical('Right', -6, 4, kneeFlex, -8, 0, 0)
   }

   const gripBox = boxFromCached(machine, 'frame_grip', nm => /frame \(grip\)/i.test(nm))
   const gc = gripBox ? gripBox.getCenter(new THREE.Vector3()) : new THREE.Vector3(padC.x, 0.25, -0.68)
   const eHL = solveArmPalm(athlete, 'Left',  new THREE.Vector3(padC.x - 0.16, gc.y + 0.14, gc.z + 0.06), new THREE.Vector3(0.24, -0.18, 0.22), 'neutral')
   const eHR = solveArmPalm(athlete, 'Right', new THREE.Vector3(padC.x + 0.16, gc.y + 0.14, gc.z + 0.06), new THREE.Vector3(-0.24, -0.18, 0.22), 'neutral')
   st.travelPoint = athlete.getSoleWorldPosition('Left')
   st.contactErrorsMm = { leftHand: eHL, rightHand: eHR, leftFoot: eFL, rightFoot: eFR }
   return st
  },

  // 18. Cable Hip Abduction (cable-column + ankle_cuff, bilateral L->R)
  cable_hip_abduction(athlete, machine, p, ctx, prof, cal) {
   const st = evalBilateral(p, evalStrengthCurve)
   const isLeft = st.activeSide === 'Left'
   const sgn = isLeft ? 1 : -1
   const anthro = global.getCore30Anthro(athlete.gender)

   athlete.resetToRestPose()
   const standX = sgn * cal.sideOffsetX
   placeRoot(athlete, standX, anthro.hipsRestY, cal.standZ, 0)

   const stanceSide = isLeft ? 'Right' : 'Left'
   const eStance = solveLegSole(athlete, stanceSide, new THREE.Vector3(standX - sgn * 0.12, 0, cal.standZ), new THREE.Vector3(-sgn * 0.03, 0.08, 0.45))

   const abdDeg = lerp(cal.abdStartDeg, cal.abdPeakDeg, st.u)
   athlete.poseLegCanonical(st.activeSide, 4, abdDeg, 8, 4, 0, 0)
   const ankleB = athlete.bones[st.activeSide + 'Foot']
   const ankleW = new THREE.Vector3()
   if (ankleB) ankleB.getWorldPosition(ankleW)

   if (machine) global.aimCableColumnSinglePass(machine, prof.hole, ankleW)
   if (ctx.cableAccessory) global.updateAnkleCuffAccessory(ctx.cableAccessory, ankleW, new THREE.Vector3(0, 0.20, 0.10))

   athlete.poseArmCanonical(stanceSide, 22, 36, 0, 24)
   athlete.poseArmCanonical(st.activeSide, 8, 16, 0, 32)
   st.travelPoint = ankleW.clone()
   st.contactErrorsMm = { leftHand: 0, rightHand: 0, leftFoot: isLeft ? 0 : eStance, rightFoot: isLeft ? eStance : 0 }
   return st
  },

  // 19. Cable Pull-Through (cable-column + rope_v)
  cable_pull_through(athlete, machine, p, ctx, prof, cal) {
   const st = evalStrengthCurve(p)
   const anthro = global.getCore30Anthro(athlete.gender)
   const hinge = lerp(cal.hingeDeg, 4, st.u)
   const hipsDrop = lerp(0.14, 0.0, st.u)
   const hipsBack = lerp(-0.16, 0.0, st.u)

   athlete.resetToRestPose()
   placeRoot(athlete, cal.standX, anthro.hipsRestY - hipsDrop, cal.standZ + hipsBack, 0)
   applySpineLean(athlete, hinge, 0, 0)
   if (athlete.bones.Neck) athlete.applyAthleteDelta(athlete.bones.Neck, qX(-hinge * 0.45))

   const eFL = solveLegSole(athlete, 'Left',  new THREE.Vector3(cal.footX, 0, cal.standZ),  new THREE.Vector3(0.05, 0.10, 0.46))
   const eFR = solveLegSole(athlete, 'Right', new THREE.Vector3(-cal.footX, 0, cal.standZ), new THREE.Vector3(-0.05, 0.10, 0.46))

   const hz = lerp(cal.standZ - 0.18, cal.standZ + 0.16, st.u)
   const hy = lerp(0.56, 0.78, st.u)
   const tL = new THREE.Vector3(0.08, hy, hz)
   const tR = new THREE.Vector3(-0.08, hy, hz)
   const apex = new THREE.Vector3(0, hy - 0.06, hz - 0.16)
   if (machine) global.aimCableColumnSinglePass(machine, prof.hole, apex)
   if (ctx.cableAccessory) global.updateRopeVAccessory(ctx.cableAccessory, apex, tL, tR)

   const eHL = solveArmPalm(athlete, 'Left',  tL, new THREE.Vector3(0.14, -0.18, -0.22), 'neutral')
   const eHR = solveArmPalm(athlete, 'Right', tR, new THREE.Vector3(-0.14, -0.18, -0.22), 'neutral')
   st.travelPoint = apex.clone()
   st.contactErrorsMm = { leftHand: eHL, rightHand: eHR, leftFoot: eFL, rightFoot: eFR }
   return st
  },

  // 20. Ab Crunch Machine (ab-crunch — reclined supine bench pad, shoulder pad, pad carriage grips)
  ab_crunch_machine(athlete, machine, p, ctx, prof, cal) {
   const st = evalStrengthCurve(p)
   const ud = ctrl(machine)
   if (typeof ud.setCrunch === 'function') {
    ud.setCrunch(lerp(cal.crunchMin, cal.crunchMax, st.u))
    machine.updateMatrixWorld(true)
   }
   athlete.resetToRestPose()
   // Reclined supine on bench pad (z=-0.02): hips at (0.225, cal.hipsY, cal.hipsZ), torso reclined back toward shoulder pad (-Z) then crunching up
   const reclineRad = THREE.MathUtils.degToRad(lerp(-74, -36, st.u))
   placeHipsWorld(athlete, cal.seatX, cal.hipsY, cal.hipsZ, reclineRad, 0, 0)
   applySpineLean(athlete, lerp(6, 32, st.u), 0, 0)
   if (athlete.bones.Neck) athlete.applyAthleteDelta(athlete.bones.Neck, qX(lerp(8, 16, st.u)))

   // Feet planted toward front brace at z=+0.58
   const footBox = boxFromCached(machine, 'foot_brace', nm => /frame \(grip\)/i.test(nm))
   const fc = footBox ? footBox.getCenter(new THREE.Vector3()) : new THREE.Vector3(cal.seatX, 0.50, 0.62)
   const eFL = solveLegSole(athlete, 'Left',  new THREE.Vector3(cal.seatX + 0.14, fc.y - 0.12, fc.z - 0.08), new THREE.Vector3(0.05, 0.36, 0.20))
   const eFR = solveLegSole(athlete, 'Right', new THREE.Vector3(cal.seatX - 0.14, fc.y - 0.12, fc.z - 0.08), new THREE.Vector3(-0.05, 0.36, 0.20))

   const gripBox = boxFromCached(machine, 'crunch_grip', nm => /pad carriage \(grip\)/i.test(nm))
   let tL, tR
   if (gripBox) {
    const gc = gripBox.getCenter(new THREE.Vector3())
    const half = Math.min(0.19, (gripBox.max.x - gripBox.min.x) * 0.42)
    tL = new THREE.Vector3(gc.x + half, gc.y, gc.z)
    tR = new THREE.Vector3(gc.x - half, gc.y, gc.z)
   } else {
    tL = new THREE.Vector3(cal.seatX + 0.18, lerp(0.80, 1.08, st.u), lerp(-0.68, -0.30, st.u))
    tR = new THREE.Vector3(cal.seatX - 0.18, lerp(0.80, 1.08, st.u), lerp(-0.68, -0.30, st.u))
   }
   const eHL = solveArmPalm(athlete, 'Left',  tL, new THREE.Vector3(0.28, 0.20, 0.32), 'neutral')
   const eHR = solveArmPalm(athlete, 'Right', tR, new THREE.Vector3(-0.28, 0.20, 0.32), 'neutral')
   st.travelPoint = tL.clone().add(tR).multiplyScalar(0.5)
   st.contactErrorsMm = { leftHand: eHL, rightHand: eHR, leftFoot: eFL, rightFoot: eFR }
   return st
  },

  // 21. Child's Pose (mats — stretch)
  child_s_pose(athlete, machine, p, ctx, prof, cal) {
   const st = evalStretchCurve(p)
   athlete.resetToRestPose()
   const hipY = lerp(0.46, 0.24, st.u)
   const hipZ = lerp(-0.14, cal.hipBackZ, st.u)
   placeHipsWorld(athlete, 0, hipY, hipZ, THREE.MathUtils.degToRad(lerp(52, 82, st.u)), 0, 0)

   applySpineLean(athlete, lerp(10, 22, st.u), 0, 0)
   athlete.poseLegCanonical('Left',  lerp(90, 128, st.u), 14, lerp(110, 138, st.u), -22, 0, 0)
   athlete.poseLegCanonical('Right', lerp(90, 128, st.u), 14, lerp(110, 138, st.u), -22, 0, 0)

   const tL = new THREE.Vector3(0.20, cal.matTopY + 0.04, lerp(0.46, cal.reachZ, st.u))
   const tR = new THREE.Vector3(-0.20, cal.matTopY + 0.04, lerp(0.46, cal.reachZ, st.u))
   const eHL = solveArmPalm(athlete, 'Left',  tL, new THREE.Vector3(0.28, 0.20, 0.10), null)
   const eHR = solveArmPalm(athlete, 'Right', tR, new THREE.Vector3(-0.28, 0.20, 0.10), null)
   st.travelPoint = tL.clone().add(tR).multiplyScalar(0.5)
   st.contactErrorsMm = { leftHand: eHL, rightHand: eHR, leftFoot: 0, rightFoot: 0 }
   return st
  },

  // 22. Seated Hamstring Stretch (mats — stretch)
  seated_hamstring_stretch(athlete, machine, p, ctx, prof, cal) {
   const st = evalStretchCurve(p)
   athlete.resetToRestPose()
   placeRoot(athlete, 0, cal.hipsY, -0.22, 0)
   applySpineLean(athlete, lerp(8, cal.reachDeg, st.u), 0, 0)
   if (athlete.bones.Neck) athlete.applyAthleteDelta(athlete.bones.Neck, qX(8 * st.u))

   athlete.poseLegCanonical('Left',  88, 5, 8, 12, 0, 0)
   athlete.poseLegCanonical('Right', 88, 5, 8, 12, 0, 0)

   const reachZ = lerp(0.18, 0.56, st.u)
   const reachY = lerp(0.36, 0.16, st.u)
   const tL = new THREE.Vector3(cal.legHalfX, reachY, reachZ)
   const tR = new THREE.Vector3(-cal.legHalfX, reachY, reachZ)
   const eHL = solveArmPalm(athlete, 'Left',  tL, new THREE.Vector3(0.22, -0.14, 0.10), null)
   const eHR = solveArmPalm(athlete, 'Right', tR, new THREE.Vector3(-0.22, -0.14, 0.10), null)
   st.travelPoint = tL.clone().add(tR).multiplyScalar(0.5)
   st.contactErrorsMm = { leftHand: eHL, rightHand: eHR, leftFoot: 0, rightFoot: 0 }
   return st
  },

  // 23. Calf Stretch Against Wall (neutralWall, bilateral L->R)
  calf_stretch_against_wall(athlete, machine, p, ctx, prof, cal) {
   const st = evalBilateral(p, evalStretchCurve)
   const isLeft = st.activeSide === 'Left'
   const anthro = global.getCore30Anthro(athlete.gender)

   athlete.resetToRestPose()
   const leanZ = lerp(0.0, 0.14, st.u)
   placeRoot(athlete, 0, anthro.hipsRestY - 0.05 - 0.04 * st.u, cal.standZ + leanZ, 0)
   applySpineLean(athlete, lerp(8, 22, st.u), 0, 0)

   const frontSide = isLeft ? 'Right' : 'Left'
   const backSide = st.activeSide
   const eFront = solveLegSole(athlete, frontSide, new THREE.Vector3(frontSide === 'Left' ? 0.14 : -0.14, 0, cal.frontFootZ), new THREE.Vector3(0, 0.12, 0.48))
   const eBack  = solveLegSole(athlete, backSide,  new THREE.Vector3(backSide === 'Left' ? 0.14 : -0.14, 0, cal.backFootZ),   new THREE.Vector3(0, 0.06, 0.48))

   const wallSurfaceZ = (prof.wallZ || 0.78) - 0.02
   const tL = new THREE.Vector3(cal.palmHalfX, cal.palmY, wallSurfaceZ)
   const tR = new THREE.Vector3(-cal.palmHalfX, cal.palmY, wallSurfaceZ)
   const eHL = solveArmPalm(athlete, 'Left',  tL, new THREE.Vector3(0.28, -0.22, -0.12), null)
   const eHR = solveArmPalm(athlete, 'Right', tR, new THREE.Vector3(-0.28, -0.22, -0.12), null)
   st.travelPoint = new THREE.Vector3(0, cal.palmY, cal.standZ + leanZ)
   st.contactErrorsMm = { leftHand: eHL, rightHand: eHR, leftFoot: isLeft ? eBack : eFront, rightFoot: isLeft ? eFront : eBack }
   return st
  },

  // 24. Wall Chest Stretch 90 Degrees (neutralWall, bilateral L->R)
  wall_chest_stretch_90_degrees(athlete, machine, p, ctx, prof, cal) {
   const st = evalBilateral(p, evalStretchCurve)
   const isLeft = st.activeSide === 'Left'
   const sgn = isLeft ? 1 : -1
   const anthro = global.getCore30Anthro(athlete.gender)

   athlete.resetToRestPose()
   const yawAway = -sgn * THREE.MathUtils.degToRad(lerp(8, cal.torsoTurnDeg, st.u))
   placeRoot(athlete, 0, anthro.hipsRestY, cal.standZ, yawAway)
   applySpineLean(athlete, 4, -sgn * lerp(4, 14, st.u), 0)

   const eFL = solveLegSole(athlete, 'Left',  new THREE.Vector3(0.14, 0, cal.standZ + 0.12), new THREE.Vector3(0.03, 0.10, 0.45))
   const eFR = solveLegSole(athlete, 'Right', new THREE.Vector3(-0.14, 0, cal.standZ - 0.12), new THREE.Vector3(-0.03, 0.10, 0.45))

   const wallZ = (prof.wallZ || 0.78) - 0.02
   const palmTarget = new THREE.Vector3(sgn * 0.44, cal.palmY, wallZ)
   const eWork = solveArmPalm(athlete, st.activeSide, palmTarget, new THREE.Vector3(sgn * 0.44, -0.14, 0.28), null)
   const idleSide = isLeft ? 'Right' : 'Left'
   athlete.poseArmCanonical(idleSide, 6, 12, 0, 18)
   st.travelPoint = palmTarget.clone()
   st.contactErrorsMm = { leftHand: isLeft ? eWork : 0, rightHand: isLeft ? 0 : eWork, leftFoot: eFL, rightFoot: eFR }
   return st
  },

  // 25. Triceps Stretch (standing, bilateral L->R)
  triceps_stretch(athlete, machine, p, ctx, prof, cal) {
   const st = evalBilateral(p, evalStretchCurve)
   const isLeft = st.activeSide === 'Left'
   const sgn = isLeft ? 1 : -1
   const anthro = global.getCore30Anthro(athlete.gender)

   athlete.resetToRestPose()
   placeRoot(athlete, 0, anthro.hipsRestY, 0, 0)
   const eFL = solveLegSole(athlete, 'Left',  new THREE.Vector3(cal.footX, 0, 0),  new THREE.Vector3(0.03, 0.08, 0.45))
   const eFR = solveLegSole(athlete, 'Right', new THREE.Vector3(-cal.footX, 0, 0), new THREE.Vector3(-0.03, 0.08, 0.45))

   athlete.poseArmCanonical(st.activeSide, lerp(110, cal.shoulderFlex, st.u), 16, 0, lerp(75, cal.elbowFlex, st.u))
   const elbowBone = athlete.bones[st.activeSide + 'ForeArm']
   const elbowW = new THREE.Vector3(sgn * 0.16, 1.62, 0.0)
   if (elbowBone) elbowBone.getWorldPosition(elbowW)
   const assistSide = isLeft ? 'Right' : 'Left'
   const eAssist = solveArmPalm(athlete, assistSide, elbowW, new THREE.Vector3(-sgn * 0.28, 0.22, 0.18), null)
   st.travelPoint = elbowW.clone()
   st.contactErrorsMm = { leftHand: isLeft ? 0 : eAssist, rightHand: isLeft ? eAssist : 0, leftFoot: eFL, rightFoot: eFR }
   return st
  },

  // 26. Side Neck Stretch (standing, bilateral L->R, drives uWNeck)
  side_neck_stretch(athlete, machine, p, ctx, prof, cal) {
   const st = evalBilateral(p, evalStretchCurve)
   const isLeft = st.activeSide === 'Left'
   const sgn = isLeft ? 1 : -1
   const anthro = global.getCore30Anthro(athlete.gender)

   athlete.resetToRestPose()
   placeRoot(athlete, 0, anthro.hipsRestY, 0, 0)
   const eFL = solveLegSole(athlete, 'Left',  new THREE.Vector3(cal.footX, 0, 0),  new THREE.Vector3(0.03, 0.08, 0.45))
   const eFR = solveLegSole(athlete, 'Right', new THREE.Vector3(-cal.footX, 0, 0), new THREE.Vector3(-0.03, 0.08, 0.45))

   const tilt = sgn * lerp(0, cal.neckTiltDeg, st.u)
   if (athlete.bones.Neck) athlete.applyAthleteDelta(athlete.bones.Neck, qZ(tilt * 0.55))
   if (athlete.bones.Head) athlete.applyAthleteDelta(athlete.bones.Head, qZ(tilt * 0.45))

   const headW = new THREE.Vector3(0, 1.62, 0.04)
   if (athlete.bones.Head) athlete.bones.Head.getWorldPosition(headW)
   headW.y += 0.09
   headW.x += -sgn * 0.06
   const assistSide = isLeft ? 'Right' : 'Left'
   const eAssist = solveArmPalm(athlete, assistSide, headW, new THREE.Vector3(-sgn * 0.34, 0.14, 0.16), null)
   athlete.poseArmCanonical(st.activeSide, 4, 10, 0, 10)
   st.travelPoint = headW.clone()
   st.contactErrorsMm = { leftHand: isLeft ? 0 : eAssist, rightHand: isLeft ? eAssist : 0, leftFoot: eFL, rightFoot: eFR }
   return st
  },

  // 27. Stationary Bike (exercise-bike-glb — live Mesh_Saddle_3, Pedal_Left/Right, Mesh_Handlebar_6)
  bike(athlete, machine, p, ctx, prof, cal) {
   const x = ((p % 1) + 1) % 1
   const st = { u: 0.5 - 0.5 * Math.cos(x * Math.PI * 2), phaseIndex: x < 0.5 ? 0 : 2, activation: 0.42 + 0.42 * (0.5 - 0.5 * Math.cos(x * Math.PI * 2)), breath: Math.sin(x * Math.PI * 2) }
   if (machine && ctx.machineMixer && ctx.machineAction) {
    const clip = ctx.machineAction.getClip()
    const dur = (clip && clip.duration) || 3.0
    ctx.machineMixer.setTime(x * 0.5 * dur)
    machine.updateMatrixWorld(true)
   }
   const saddleBox = boxFromCached(machine, 'saddle_top', nm => nm === 'Mesh_Saddle_3' || /saddle/i.test(nm))
   const seatTop = saddleBox ? saddleBox.max.y : 1.015
   const seatC = saddleBox ? saddleBox.getCenter(new THREE.Vector3()) : new THREE.Vector3(0, 0.99, -0.335)

   athlete.resetToRestPose()
   placeRoot(athlete, seatC.x, seatTop + cal.hipsOffY, seatC.z + cal.hipsZOff, 0)
   applySpineLean(athlete, cal.spineLeanX, 0, 0)

   const pedLBox = boxFromCached(machine, 'pedal_l', (nm, pnm) => pnm === 'Pedal_Left' || /Pedal_Left/i.test(nm))
   const pedRBox = boxFromCached(machine, 'pedal_r', (nm, pnm) => pnm === 'Pedal_Right' || /Pedal_Right/i.test(nm))
   let pL, pR
   if (pedLBox && pedRBox) {
    const cL = pedLBox.getCenter(new THREE.Vector3())
    const cR = pedRBox.getCenter(new THREE.Vector3())
    pL = new THREE.Vector3(cL.x, pedLBox.max.y - 0.02, cL.z)
    pR = new THREE.Vector3(cR.x, pedRBox.max.y - 0.02, cR.z)
   } else {
    const ang = x * Math.PI * 2
    const r = 0.165, cy = 0.375, cz = 0.0
    pL = new THREE.Vector3(0.17, cy + Math.sin(ang) * r, cz + Math.cos(ang) * r)
    pR = new THREE.Vector3(-0.17, cy - Math.sin(ang) * r, cz - Math.cos(ang) * r)
   }
   const eFL = solveLegSole(athlete, 'Left',  pL, new THREE.Vector3(0.05, 0.18, 0.46))
   const eFR = solveLegSole(athlete, 'Right', pR, new THREE.Vector3(-0.05, 0.18, 0.46))

   const hbBox = boxFromCached(machine, 'handlebar', nm => nm === 'Mesh_Handlebar_6')
   let hL, hR
   if (hbBox) {
    const hc = hbBox.getCenter(new THREE.Vector3())
    const half = Math.min(0.22, (hbBox.max.x - hbBox.min.x) * 0.44)
    hL = new THREE.Vector3(hc.x + half, hc.y + 0.02, hc.z + 0.04)
    hR = new THREE.Vector3(hc.x - half, hc.y + 0.02, hc.z + 0.04)
   } else {
    hL = new THREE.Vector3(0.21, 1.16, 0.28)
    hR = new THREE.Vector3(-0.21, 1.16, 0.28)
   }
   const eHL = solveArmPalm(athlete, 'Left',  hL, new THREE.Vector3(0.26, -0.22, -0.14), 'pronated')
   const eHR = solveArmPalm(athlete, 'Right', hR, new THREE.Vector3(-0.26, -0.22, -0.14), 'pronated')
   st.travelPoint = pL.clone()
   st.contactErrorsMm = { leftHand: eHL, rightHand: eHR, leftFoot: eFL, rightFoot: eFR }
   return st
  },

  // 28. Elliptical Cross Trainer (cross-trainer-glb — live Foot_Arm & Swing_Arm meshes!)
  cross_trainer_elliptical(athlete, machine, p, ctx, prof, cal) {
   const x = ((p % 1) + 1) % 1
   const ang = x * Math.PI * 2
   const st = { u: 0.5 - 0.5 * Math.cos(ang), phaseIndex: x < 0.5 ? 0 : 2, activation: 0.40 + 0.45 * (0.5 - 0.5 * Math.cos(ang)), breath: Math.sin(ang) }
   if (machine && ctx.machineMixer && ctx.machineAction) {
    const clip = ctx.machineAction.getClip()
    const dur = (clip && clip.duration) || 3.0
    ctx.machineMixer.setTime(x * 0.5 * dur)
    machine.updateMatrixWorld(true)
   }
   const footLBox = boxFromCached(machine, 'foot_l', nm => nm === 'Mesh_Foot_Arm_Left_4' || nm === 'Mesh_Foot_Arm_Left')
   const footRBox = boxFromCached(machine, 'foot_r', nm => nm === 'Mesh_Foot_Arm_Right_4' || nm === 'Mesh_Foot_Arm_Right')
   const swingLBox = boxFromCached(machine, 'swing_l', nm => nm === 'Mesh_Swing_Arm_Left_4')
   const swingRBox = boxFromCached(machine, 'swing_r', nm => nm === 'Mesh_Swing_Arm_Right_4')

   const pL = footLBox ? new THREE.Vector3(footLBox.getCenter(new THREE.Vector3()).x, footLBox.max.y - 0.04, footLBox.getCenter(new THREE.Vector3()).z) : new THREE.Vector3(0.225, 0.34 + 0.07 * Math.sin(ang), -0.18 + 0.16 * Math.cos(ang))
   const pR = footRBox ? new THREE.Vector3(footRBox.getCenter(new THREE.Vector3()).x, footRBox.max.y - 0.04, footRBox.getCenter(new THREE.Vector3()).z) : new THREE.Vector3(-0.225, 0.34 - 0.07 * Math.sin(ang), -0.18 - 0.16 * Math.cos(ang))

   const anthro = global.getCore30Anthro(athlete.gender)
   const avgFootY = (pL.y + pR.y) * 0.5
   const avgFootZ = (pL.z + pR.z) * 0.5
   athlete.resetToRestPose()
   placeRoot(athlete, 0, avgFootY + anthro.hipsRestY - 0.06 + cal.hipsYOff, avgFootZ + cal.hipsZOff, 0)
   applySpineLean(athlete, cal.spineLeanX, 4 * Math.sin(ang), 0)

   const eFL = solveLegSole(athlete, 'Left',  pL, new THREE.Vector3(0.04, 0.14, 0.46))
   const eFR = solveLegSole(athlete, 'Right', pR, new THREE.Vector3(-0.04, 0.14, 0.46))

   const hL = swingLBox ? swingLBox.getCenter(new THREE.Vector3()) : new THREE.Vector3(0.275, 1.44, 0.14 - 0.16 * Math.cos(ang))
   const hR = swingRBox ? swingRBox.getCenter(new THREE.Vector3()) : new THREE.Vector3(-0.275, 1.44, 0.14 + 0.16 * Math.cos(ang))
   const eHL = solveArmPalm(athlete, 'Left',  hL, new THREE.Vector3(0.24, -0.24, -0.18), 'neutral')
   const eHR = solveArmPalm(athlete, 'Right', hR, new THREE.Vector3(-0.24, -0.24, -0.18), 'neutral')
   st.travelPoint = pL.clone()
   st.contactErrorsMm = { leftHand: eHL, rightHand: eHR, leftFoot: eFL, rightFoot: eFR }
   return st
  },

  // 29. Rowing Machine (rower — ud.setStroke(0..1), live seat, foot, handle)
  rowing(athlete, machine, p, ctx, prof, cal) {
   const x = ((p % 1) + 1) % 1
   const drive = 0.5 - 0.5 * Math.cos(x * Math.PI * 2)
   const st = { u: drive, phaseIndex: x < 0.45 ? 0 : (x < 0.55 ? 1 : 2), activation: 0.30 + 0.62 * drive, breath: Math.sin(x * Math.PI * 2) }
   const ud = ctrl(machine)
   if (typeof ud.setStroke === 'function') {
    ud.setStroke(x)
    machine.updateMatrixWorld(true)
   }
   const seatBox = boxFromCached(machine, 'rower_seat', nm => /seat \(seat\)/i.test(nm))
   const seatTop = seatBox ? seatBox.max.y : 0.457
   const seatC = seatBox ? seatBox.getCenter(new THREE.Vector3()) : new THREE.Vector3(0, 0.420, lerp(-0.25, -0.81, drive))

   athlete.resetToRestPose()
   placeRoot(athlete, seatC.x, seatTop + cal.seatOffY, seatC.z, 0)
   applySpineLean(athlete, lerp(cal.catchLeanX, cal.finishLeanX, drive), 0, 0)

   const footBox = boxFromCached(machine, 'rower_foot', nm => /frame \(foot\)/i.test(nm))
   const fc = footBox ? footBox.getCenter(new THREE.Vector3()) : new THREE.Vector3(0, 0.284, 0.110)
   const eFL = solveLegSole(athlete, 'Left',  new THREE.Vector3(0.11, fc.y, fc.z),  new THREE.Vector3(0.05, 0.28, 0.30))
   const eFR = solveLegSole(athlete, 'Right', new THREE.Vector3(-0.11, fc.y, fc.z), new THREE.Vector3(-0.05, 0.28, 0.30))

   const gripBox = boxFromCached(machine, 'rower_grip', nm => /handle \(grip\)/i.test(nm))
   let tL, tR
   if (gripBox) {
    const gc = gripBox.getCenter(new THREE.Vector3())
    const half = Math.min(0.18, (gripBox.max.x - gripBox.min.x) * 0.36)
    tL = new THREE.Vector3(gc.x + half, gc.y, gc.z)
    tR = new THREE.Vector3(gc.x - half, gc.y, gc.z)
   } else {
    tL = new THREE.Vector3(0.14, lerp(0.51, 0.71, drive), lerp(0.09, -0.47, drive))
    tR = new THREE.Vector3(-0.14, lerp(0.51, 0.71, drive), lerp(0.09, -0.47, drive))
   }
   const eHL = solveArmPalm(athlete, 'Left',  tL, new THREE.Vector3(0.28, -0.14, -0.26), 'pronated')
   const eHR = solveArmPalm(athlete, 'Right', tR, new THREE.Vector3(-0.28, -0.14, -0.26), 'pronated')
   st.travelPoint = tL.clone().add(tR).multiplyScalar(0.5)
   st.contactErrorsMm = { leftHand: eHL, rightHand: eHR, leftFoot: eFL, rightFoot: eFR }
   return st
  },

  // 30. Treadmill Walk (treadmill — ud.setBeltPhase, facing +Z toward console!)
  treadmill(athlete, machine, p, ctx, prof, cal) {
   const x = ((p % 1) + 1) % 1
   const strides = prof.stridesPerLoop || 3
   const ang = x * strides * Math.PI * 2
   const st = { u: 0.5 - 0.5 * Math.cos(ang), phaseIndex: 0, activation: 0.42 + 0.32 * Math.abs(Math.sin(ang)), breath: Math.sin(ang) }
   const ud = ctrl(machine)
   if (typeof ud.setBeltPhase === 'function') {
    ud.setBeltPhase(x)
    machine.updateMatrixWorld(true)
   }
   const deckBox = boxFromCached(machine, 'tread_deck', nm => /deck \(accent\)|deck \(skirt\)/i.test(nm))
   const deckTop = deckBox ? Math.max(0.175, deckBox.max.y) : 0.19
   const deckC = deckBox ? deckBox.getCenter(new THREE.Vector3()) : new THREE.Vector3(0, 0.16, -0.10)
   const anthro = global.getCore30Anthro(athlete.gender)

   athlete.resetToRestPose()
   const bobY = 0.022 * Math.abs(Math.sin(ang))
   const standZ = deckC.z + cal.standZOff
   // Console & front roller are at +Z -> face +Z (yaw=0)!
   placeRoot(athlete, deckC.x, deckTop + anthro.hipsRestY - 0.02 + bobY, standZ, 0)
   applySpineLean(athlete, 4, 5 * Math.sin(ang), 0)

   const lSwing = Math.sin(ang)
   const rSwing = -lSwing
   const lLift = Math.max(0, Math.cos(ang)) * 0.08
   const rLift = Math.max(0, -Math.cos(ang)) * 0.08
   const fL = new THREE.Vector3(deckC.x + cal.footX, deckTop + cal.deckOffY + lLift, standZ + lSwing * cal.strideHalfM)
   const fR = new THREE.Vector3(deckC.x - cal.footX, deckTop + cal.deckOffY + rLift, standZ + rSwing * cal.strideHalfM)
   const eFL = solveLegSole(athlete, 'Left',  fL, new THREE.Vector3(0.03, 0.10, 0.46))
   const eFR = solveLegSole(athlete, 'Right', fR, new THREE.Vector3(-0.03, 0.10, 0.46))

   athlete.poseArmCanonical('Left',  -22 * lSwing + 6, 10, 0, 32 + 12 * Math.max(0, -lSwing))
   athlete.poseArmCanonical('Right', -22 * rSwing + 6, 10, 0, 32 + 12 * Math.max(0, -rSwing))
   st.travelPoint = fL.clone()
   st.contactErrorsMm = { leftHand: 0, rightHand: 0, leftFoot: eFL, rightFoot: eFR }
   return st
  }
 }

 function updateCore30ExerciseFrame(exerciseId, athlete, machine, phase01, delta, ctx) {
  const handler = CORE30_MOTION_HANDLERS[exerciseId]
  const prof = global.getCore30ContactProfile ? global.getCore30ContactProfile(exerciseId) : null
  if (!handler || !prof || !athlete) return null
  const cal = athlete.gender === 'female' ? prof.female : prof.male
  const res = handler(athlete, machine, phase01, ctx || {}, prof, cal)
  if (res && athlete.bones && athlete.bones.Spine2) {
   athlete.applyAthleteDelta(athlete.bones.Spine2, qX((res.breath || 0) * 0.8))
  }
  return res
 }

 global.CORE30_MOTION_HANDLERS = CORE30_MOTION_HANDLERS
 global.updateCore30ExerciseFrame = updateCore30ExerciseFrame
})(typeof window !== 'undefined' ? window : globalThis)
