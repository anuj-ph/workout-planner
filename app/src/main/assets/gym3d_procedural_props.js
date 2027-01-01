/* ============================================================================
   GYM3D PROCEDURAL THREE.JS PROPS EXTENSION (14 COMMERCIAL PROPS)
   Exact meter scale, +Y up, ground at y = 0, facing +Z, matching gym3d
   all-black commercial PBR materials and semantic Box3 anchor node names.
   Automatically registers into window.GYM3D once GYM3D is loaded.
   ============================================================================ */
(function () {
 function createMats(T) {
  return {
   frame: new T.MeshStandardMaterial({ color: '#14171d', roughness: 0.48, metalness: 0.35 }),
   frameDark: new T.MeshStandardMaterial({ color: '#0d0f13', roughness: 0.56, metalness: 0.25 }),
   steel: new T.MeshStandardMaterial({ color: '#272c35', roughness: 0.30, metalness: 0.80 }),
   chrome: new T.MeshStandardMaterial({ color: '#3b424e', roughness: 0.24, metalness: 0.86 }),
   rubber: new T.MeshStandardMaterial({ color: '#101216', roughness: 0.84, metalness: 0.06 }),
   vinyl: new T.MeshStandardMaterial({ color: '#171b22', roughness: 0.68, metalness: 0.08 }),
   ballMatte: new T.MeshStandardMaterial({ color: '#1b2028', roughness: 0.62, metalness: 0.06 }),
   woodDark: new T.MeshStandardMaterial({ color: '#1d1c1a', roughness: 0.72, metalness: 0.05 }),
   rope: new T.MeshStandardMaterial({ color: '#15181e', roughness: 0.90, metalness: 0.04 }),
   strap: new T.MeshStandardMaterial({ color: '#191d24', roughness: 0.82, metalness: 0.05 }),
   accent: new T.MeshStandardMaterial({ color: '#222831', roughness: 0.45, metalness: 0.22 })
  }
 }

 function markShadows(root) {
  root.traverse(o => {
   if (o.isMesh) {
    o.castShadow = true
    o.receiveShadow = true
   }
  })
  return root
 }

 const PROP_META = {
  'swiss-ball': {
   id: 'swiss-ball', name: 'Anti-Burst Swiss Ball (65 cm)', category: 'functional',
   dims_m: [0.65, 0.65, 0.65],
   controls: [{ key: 'compression', min: 0, max: 1, live: true }]
  },
  'bosu-ball': {
   id: 'bosu-ball', name: 'BOSU Balance Trainer (65 cm)', category: 'functional',
   dims_m: [0.65, 0.25, 0.65],
   controls: [{ key: 'compression', min: 0, max: 1, live: true }]
  },
  'plyo-box': {
   id: 'plyo-box', name: '3-in-1 Wooden Plyo Box (51×61×76 cm)', category: 'functional',
   dims_m: [0.76, 0.51, 0.61],
   controls: []
  },
  'medicine-ball': {
   id: 'medicine-ball', name: 'Textured Medicine Ball (28 cm)', category: 'functional',
   dims_m: [0.28, 0.28, 0.28],
   controls: []
  },
  'slam-ball': {
   id: 'slam-ball', name: 'Dead-Bounce Slam Ball (30 cm)', category: 'functional',
   dims_m: [0.30, 0.30, 0.30],
   controls: []
  },
  'ab-wheel': {
   id: 'ab-wheel', name: 'Dual-Grip Ab Wheel Roller (18 cm)', category: 'functional',
   dims_m: [0.32, 0.18, 0.18],
   controls: [{ key: 'roll', min: 0, max: 1, live: true }]
  },
  'battle-ropes': {
   id: 'battle-ropes', name: 'Heavy Braided Battle Ropes', category: 'conditioning',
   dims_m: [0.75, 0.90, 3.20],
   controls: [{ key: 'wave', min: 0, max: 1, live: true }]
  },
  'jump-rope': {
   id: 'jump-rope', name: 'Commercial Speed Jump Rope', category: 'conditioning',
   dims_m: [1.05, 1.85, 0.85],
   controls: [{ key: 'spin', min: 0, max: 1, live: true }]
  },
  'agility-ladder': {
   id: 'agility-ladder', name: 'Flat-Rung Agility Ladder (2.6 m)', category: 'conditioning',
   dims_m: [0.50, 0.02, 2.60],
   controls: []
  },
  'wrist-roller': {
   id: 'wrist-roller', name: 'Plate-Loaded Wrist Roller', category: 'functional',
   dims_m: [0.40, 0.95, 0.24],
   controls: [{ key: 'wind', min: 0, max: 1, live: true }]
  },
  'balance-board': {
   id: 'balance-board', name: 'Wobble Balance Board (44 cm)', category: 'functional',
   dims_m: [0.44, 0.10, 0.44],
   controls: [{ key: 'tilt', min: 0, max: 1, live: true }]
  },
  'parallel-bars': {
   id: 'parallel-bars', name: 'Commercial Parallel Dip Station', category: 'racks',
   dims_m: [0.74, 1.28, 1.05],
   controls: []
  },
  'trx-suspension': {
   id: 'trx-suspension', name: 'TRX Suspension Trainer Rig', category: 'functional',
   dims_m: [0.95, 2.24, 1.10],
   controls: [{ key: 'pull', min: 0, max: 1, live: true }]
  },
  'weighted-sled': {
   id: 'weighted-sled', name: 'Commercial Prowler Weighted Sled', category: 'conditioning',
   dims_m: [0.78, 0.98, 1.12],
   controls: [{ key: 'push', min: 0, max: 1, live: true }]
  }
 }

 const BUILDERS = {
  'swiss-ball': (T, m, opts) => {
   const r = (opts && opts.diameter ? opts.diameter * 0.5 : 0.325)
   const root = new T.Group(); root.name = 'swiss-ball'
   const ballWrap = new T.Group(); ballWrap.name = 'ball-body'
   ballWrap.position.y = r

   const sphere = new T.Mesh(new T.SphereGeometry(r, 36, 28), m.ballMatte)
   sphere.name = 'seat-pad (vinyl)'
   ballWrap.add(sphere)

   // Anti-burst molded horizontal grip ribs
   for (const yRatio of [-0.42, -0.22, 0, 0.22, 0.42]) {
    const rr = Math.sqrt(Math.max(0.01, 1 - yRatio * yRatio)) * r
    const rib = new T.Mesh(new T.TorusGeometry(rr, 0.0045, 8, 48), m.rubber)
    rib.rotation.x = Math.PI / 2
    rib.position.y = yRatio * r
    rib.name = 'ball-rib'
    ballWrap.add(rib)
   }
   const plug = new T.Mesh(new T.CylinderGeometry(0.012, 0.012, 0.008, 14), m.accent)
   plug.position.set(0, 0, r - 0.002)
   plug.rotation.x = Math.PI / 2
   ballWrap.add(plug)

   root.add(ballWrap)
   root.userData = {
    _gym3dMeta: PROP_META['swiss-ball'],
    setCompression(v) {
     const c = Math.max(0, Math.min(1, v || 0))
     const sy = 1 - c * 0.07
     const sxz = 1 + c * 0.035
     ballWrap.scale.set(sxz, sy, sxz)
     ballWrap.position.y = r * sy
    }
   }
   return markShadows(root)
  },

  'bosu-ball': (T, m) => {
   const r = 0.325
   const root = new T.Group(); root.name = 'bosu-ball'

   // Flat commercial black base platform + 6 rubber feet touching y = 0
   const baseH = 0.034
   const footH = 0.012
   for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2
    const foot = new T.Mesh(new T.CylinderGeometry(0.026, 0.028, footH, 14), m.rubber)
    foot.position.set(Math.cos(a) * (r - 0.045), footH * 0.5, Math.sin(a) * (r - 0.045))
    foot.name = 'bosu-foot'
    root.add(foot)
   }
   const base = new T.Mesh(new T.CylinderGeometry(r, r * 1.01, baseH, 40), m.frameDark)
   base.position.y = footH + baseH * 0.5
   base.name = 'bosu-base'
   root.add(base)

   const rim = new T.Mesh(new T.TorusGeometry(r - 0.008, 0.014, 12, 48), m.rubber)
   rim.rotation.x = Math.PI / 2
   rim.position.y = footH + baseH
   root.add(rim)

   // Recessed side grab slots on base
   for (const sgn of [-1, 1]) {
    const grip = new T.Mesh(new T.BoxGeometry(0.03, 0.016, 0.14), m.accent)
    grip.position.set(sgn * (r - 0.016), footH + baseH * 0.5, 0)
    root.add(grip)
   }

   // 0.65m hemisphere dome (0.25m total height -> dome height ~0.204m)
   const domeWrap = new T.Group(); domeWrap.position.y = footH + baseH
   const domeGeo = new T.SphereGeometry(r - 0.012, 36, 20, 0, Math.PI * 2, 0, Math.PI * 0.5)
   const dome = new T.Mesh(domeGeo, m.ballMatte)
   dome.scale.set(1, 0.204 / (r - 0.012), 1)
   dome.name = 'seat-pad (vinyl)'
   domeWrap.add(dome)

   for (const hFrac of [0.35, 0.68]) {
    const rr = Math.cos(hFrac * Math.PI * 0.5) * (r - 0.012)
    const ring = new T.Mesh(new T.TorusGeometry(rr, 0.004, 8, 44), m.rubber)
    ring.rotation.x = Math.PI / 2
    ring.position.y = Math.sin(hFrac * Math.PI * 0.5) * 0.204
    domeWrap.add(ring)
   }
   root.add(domeWrap)

   root.userData = {
    _gym3dMeta: PROP_META['bosu-ball'],
    setCompression(v) {
     const c = Math.max(0, Math.min(1, v || 0))
     domeWrap.scale.set(1 + c * 0.025, 1 - c * 0.09, 1 + c * 0.025)
    }
   }
   return markShadows(root)
  },

  'plyo-box': (T, m, opts) => {
   // 3-in-1 wooden plyo box: 0.51m × 0.61m × 0.76m with beveled edges & side grab slots
   const h = (opts && opts.height) || 0.51
   const w = (opts && opts.width) || 0.76
   const d = (opts && opts.depth) || 0.61
   const root = new T.Group(); root.name = 'plyo-box'

   const body = new T.Mesh(new T.BoxGeometry(w - 0.02, h - 0.02, d - 0.02), m.woodDark)
   body.position.y = h * 0.5
   body.name = 'plyo-body'
   root.add(body)

   // Anti-slip rubber top tread (Box3 footplate/seat target)
   const topPad = new T.Mesh(new T.BoxGeometry(w - 0.01, 0.014, d - 0.01), m.rubber)
   topPad.position.y = h - 0.007
   topPad.name = 'footplate'
   root.add(topPad)

   // Rounded corner trim rails (12 edges)
   const edgeR = 0.012
   const mkEdge = (len, x, y, z, rx, ry, rz) => {
    const e = new T.Mesh(new T.CylinderGeometry(edgeR, edgeR, len, 10), m.frameDark)
    e.position.set(x, y, z); e.rotation.set(rx, ry, rz); root.add(e)
   }
   for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
     mkEdge(h - 0.02, sx * (w * 0.5 - edgeR), h * 0.5, sz * (d * 0.5 - edgeR), 0, 0, 0)
    }
    for (const sy of [edgeR, h - edgeR]) {
     mkEdge(d - 0.02, sx * (w * 0.5 - edgeR), sy, 0, Math.PI / 2, 0, 0)
    }
   }
   for (const sz of [-1, 1]) {
    for (const sy of [edgeR, h - edgeR]) {
     mkEdge(w - 0.02, 0, sy, sz * (d * 0.5 - edgeR), 0, 0, Math.PI / 2)
    }
   }

   // Recessed side grab slots on both left and right panels
   for (const sx of [-1, 1]) {
    const slot = new T.Mesh(new T.BoxGeometry(0.016, 0.048, 0.14), m.rubber)
    slot.position.set(sx * (w * 0.5 - 0.006), h * 0.64, 0)
    slot.name = 'plyo-grab-slot'
    root.add(slot)
   }

   root.userData = { _gym3dMeta: PROP_META['plyo-box'] }
   return markShadows(root)
  },

  'medicine-ball': (T, m, opts) => {
   const r = (opts && opts.diameter ? opts.diameter * 0.5 : 0.14)
   const centered = !!(opts && opts.centered)
   const root = new T.Group(); root.name = 'medicine-ball'
   const wrap = new T.Group()
   wrap.position.y = centered ? 0 : r

   const sph = new T.Mesh(new T.SphereGeometry(r, 28, 22), m.rubber)
   sph.name = 'medicine-ball-sphere'
   wrap.add(sph)

   // Basketball-style molded grip seams
   for (const rot of [[0, 0, 0], [Math.PI / 2, 0, 0], [0, Math.PI / 2, 0]]) {
    const seam = new T.Mesh(new T.TorusGeometry(r + 0.0015, 0.004, 8, 36), m.accent)
    seam.rotation.set(rot[0], rot[1], rot[2])
    wrap.add(seam)
   }
   root.add(wrap)
   root.userData = { _gym3dMeta: PROP_META['medicine-ball'] }
   return markShadows(root)
  },

  'slam-ball': (T, m, opts) => {
   const r = (opts && opts.diameter ? opts.diameter * 0.5 : 0.15)
   const centered = !!(opts && opts.centered)
   const root = new T.Group(); root.name = 'slam-ball'
   const wrap = new T.Group()
   wrap.position.y = centered ? 0 : r

   const sph = new T.Mesh(new T.SphereGeometry(r, 28, 22), m.rubber)
   sph.name = 'slam-ball-sphere'
   wrap.add(sph)

   // Heavy tire-tread dead-bounce grip ridges
   for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI
    const tread = new T.Mesh(new T.TorusGeometry(r + 0.002, 0.005, 8, 32), m.frameDark)
    tread.rotation.y = a
    wrap.add(tread)
   }
   root.add(wrap)
   root.userData = { _gym3dMeta: PROP_META['slam-ball'] }
   return markShadows(root)
  },

  'ab-wheel': (T, m) => {
   const r = 0.09 // 0.18m rubber wheel
   const root = new T.Group(); root.name = 'ab-wheel'
   const roller = new T.Group(); roller.name = 'ab-wheel-roller'
   roller.position.set(0, r, 0.25)

   // Dual-tread rubber wheel + hub
   const tire = new T.Mesh(new T.CylinderGeometry(r, r, 0.046, 32), m.rubber)
   tire.rotation.z = Math.PI / 2
   tire.name = 'wheel-tire'
   roller.add(tire)

   const hub = new T.Mesh(new T.CylinderGeometry(r * 0.62, r * 0.62, 0.052, 24), m.frame)
   hub.rotation.z = Math.PI / 2
   roller.add(hub)

   // Steel axle + dual padded handles
   const axle = new T.Mesh(new T.CylinderGeometry(0.011, 0.011, 0.34, 16), m.steel)
   axle.rotation.z = Math.PI / 2
   roller.add(axle)

   for (const [side, sgn] of [['left', 1], ['right', -1]]) {
    const h = new T.Mesh(new T.CylinderGeometry(0.017, 0.017, 0.125, 16), m.vinyl)
    h.rotation.z = Math.PI / 2
    h.position.x = sgn * 0.105
    h.name = 'handle-' + side + ' (grip)'
    roller.add(h)
   }
   root.add(roller)

   root.userData = {
    _gym3dMeta: PROP_META['ab-wheel'],
    setRoll(v) {
     const u = Math.max(0, Math.min(1, v || 0))
     const travel = u * 0.68
     roller.position.z = 0.25 + travel
     tire.rotation.x = travel / r
    }
   }
   return markShadows(root)
  },

  'battle-ropes': (T, m) => {
   const root = new T.Group(); root.name = 'battle-ropes'
   const anchorZ = 1.65

   // Heavy bolted black steel floor anchor ring
   const plate = new T.Mesh(new T.BoxGeometry(0.24, 0.016, 0.24), m.frame)
   plate.position.set(0, 0.008, anchorZ)
   root.add(plate)
   const ring = new T.Mesh(new T.TorusGeometry(0.055, 0.012, 10, 24), m.steel)
   ring.position.set(0, 0.06, anchorZ)
   ring.rotation.y = Math.PI / 2
   root.add(ring)

   const buildRopeCurve = (sgn, phaseRad) => {
    const pts = []
    const steps = 20
    for (let i = 0; i <= steps; i++) {
     const t = i / steps // 0 = athlete hand, 1 = floor anchor
     const z = 0.28 + t * (anchorZ - 0.28)
     const env = Math.sin(t * Math.PI)
     const handY = 0.84 + Math.sin(phaseRad) * 0.22
     const y = (1 - t) * handY + t * 0.05 + Math.sin(t * Math.PI * 3 - phaseRad) * 0.16 * env
     const x = sgn * (0.24 * (1 - t) + 0.04 * t + Math.sin(t * Math.PI) * 0.06)
     pts.push(new T.Vector3(x, Math.max(0.024, y), z))
    }
    return new T.CatmullRomCurve3(pts)
   }

   const ropeL = new T.Mesh(new T.TubeGeometry(buildRopeCurve(1, 0), 32, 0.022, 10, false), m.rope)
   ropeL.name = 'battle-rope-left'
   const ropeR = new T.Mesh(new T.TubeGeometry(buildRopeCurve(-1, Math.PI), 32, 0.022, 10, false), m.rope)
   ropeR.name = 'battle-rope-right'
   root.add(ropeL, ropeR)

   const gripL = new T.Mesh(new T.CylinderGeometry(0.024, 0.024, 0.16, 12), m.rubber)
   gripL.rotation.x = Math.PI / 2; gripL.position.set(0.24, 0.84, 0.22); gripL.name = 'handle-left (grip)'
   const gripR = new T.Mesh(new T.CylinderGeometry(0.024, 0.024, 0.16, 12), m.rubber)
   gripR.rotation.x = Math.PI / 2; gripR.position.set(-0.24, 0.84, 0.22); gripR.name = 'handle-right (grip)'
   root.add(gripL, gripR)

   root.userData = {
    _gym3dMeta: PROP_META['battle-ropes'],
    setWave(u) {
     const ph = (u || 0) * Math.PI * 2
     const gL = new T.TubeGeometry(buildRopeCurve(1, ph), 28, 0.022, 8, false)
     const gR = new T.TubeGeometry(buildRopeCurve(-1, ph + Math.PI), 28, 0.022, 8, false)
     ropeL.geometry.dispose(); ropeL.geometry = gL
     ropeR.geometry.dispose(); ropeR.geometry = gR
     gripL.position.y = 0.84 + Math.sin(ph) * 0.22
     gripR.position.y = 0.84 + Math.sin(ph + Math.PI) * 0.22
    }
   }
   return markShadows(root)
  },

  'jump-rope': (T, m) => {
   const root = new T.Group(); root.name = 'jump-rope'
   const pivot = new T.Group(); pivot.position.set(0, 0.94, 0)

   for (const [side, sgn] of [['left', 1], ['right', -1]]) {
    const h = new T.Mesh(new T.CylinderGeometry(0.014, 0.016, 0.14, 14), m.frame)
    h.rotation.z = Math.PI / 2
    h.position.set(sgn * 0.36, 0.94, 0.12)
    h.name = 'handle-' + side + ' (grip)'
    root.add(h)
   }

   const pts = []
   for (let i = 0; i <= 24; i++) {
    const t = i / 24
    const a = t * Math.PI
    const x = Math.cos(a) * 0.44
    const y = -Math.sin(a) * 0.92
    const z = Math.sin(a) * 0.42
    pts.push(new T.Vector3(x, y, z))
   }
   const cord = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 32, 0.005, 8, false), m.rubber)
   cord.name = 'jump-rope-cable'
   pivot.add(cord)
   root.add(pivot)

   root.userData = {
    _gym3dMeta: PROP_META['jump-rope'],
    setSpin(u) {
     pivot.rotation.x = (u || 0) * Math.PI * 2
    }
   }
   return markShadows(root)
  },

  'agility-ladder': (T, m) => {
   const root = new T.Group(); root.name = 'agility-ladder'
   const len = 2.60, w = 0.50, rungs = 8

   for (const sgn of [-1, 1]) {
    const rail = new T.Mesh(new T.BoxGeometry(0.028, 0.005, len), m.strap)
    rail.position.set(sgn * (w * 0.5), 0.0025, 0)
    root.add(rail)
   }
   for (let i = 0; i < rungs; i++) {
    const z = -len * 0.5 + 0.12 + (i / (rungs - 1)) * (len - 0.24)
    const rung = new T.Mesh(new T.BoxGeometry(w, 0.008, 0.038), m.accent)
    rung.position.set(0, 0.004, z)
    rung.name = 'ladder-rung-' + i
    root.add(rung)
   }
   root.userData = { _gym3dMeta: PROP_META['agility-ladder'] }
   return markShadows(root)
  },

  'wrist-roller': (T, m) => {
   const root = new T.Group(); root.name = 'wrist-roller'
   const barY = 1.12, barZ = 0.38

   const barGroup = new T.Group(); barGroup.position.set(0, barY, barZ)
   const shaft = new T.Mesh(new T.CylinderGeometry(0.018, 0.018, 0.40, 18), m.steel)
   shaft.rotation.z = Math.PI / 2
   barGroup.add(shaft)

   for (const [side, sgn] of [['left', 1], ['right', -1]]) {
    const g = new T.Mesh(new T.CylinderGeometry(0.022, 0.022, 0.13, 16), m.rubber)
    g.rotation.z = Math.PI / 2
    g.position.x = sgn * 0.12
    g.name = 'handle-' + side + ' (grip)'
    barGroup.add(g)
   }
   root.add(barGroup)

   // Hanging strap + 5 kg commercial black steel plate
   const cord = new T.Mesh(new T.BoxGeometry(0.026, 0.78, 0.006), m.strap)
   cord.position.set(0, barY - 0.39, barZ)
   root.add(cord)

   const plate = new T.Mesh(new T.CylinderGeometry(0.115, 0.115, 0.028, 28), m.frameDark)
   plate.rotation.x = Math.PI / 2
   plate.position.set(0, barY - 0.78, barZ)
   plate.name = 'hanging-plate'
   root.add(plate)

   root.userData = {
    _gym3dMeta: PROP_META['wrist-roller'],
    setWind(v) {
     const u = Math.max(0, Math.min(1, v || 0))
     const len = 0.78 - u * 0.56
     cord.scale.y = len / 0.78
     cord.position.y = barY - len * 0.5
     plate.position.y = barY - len
     barGroup.rotation.x = u * Math.PI * 6
    }
   }
   return markShadows(root)
  },

  'balance-board': (T, m) => {
   const root = new T.Group(); root.name = 'balance-board'
   const r = 0.22

   // Central rubber wobble fulcrum touching y = 0
   const fulcrum = new T.Mesh(new T.SphereGeometry(0.078, 24, 14, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5), m.rubber)
   fulcrum.position.y = 0.078
   root.add(fulcrum)

   const deckPivot = new T.Group(); deckPivot.position.y = 0.078
   const deck = new T.Mesh(new T.CylinderGeometry(r, r, 0.022, 36), m.frameDark)
   deck.position.y = 0.011
   deck.name = 'footplate'
   deckPivot.add(deck)

   const gripPad = new T.Mesh(new T.CylinderGeometry(r * 0.90, r * 0.90, 0.004, 32), m.rubber)
   gripPad.position.y = 0.023
   deckPivot.add(gripPad)
   root.add(deckPivot)

   root.userData = {
    _gym3dMeta: PROP_META['balance-board'],
    setTilt(v) {
     const a = Math.sin((v || 0) * Math.PI * 2) * 0.14
     deckPivot.rotation.z = a
     deckPivot.rotation.x = Math.cos((v || 0) * Math.PI * 2) * 0.06
    }
   }
   return markShadows(root)
  },

  'parallel-bars': (T, m) => {
   const root = new T.Group(); root.name = 'parallel-bars'
   const spanX = 0.58 // comfortable dip grip width (0.58m center-to-center)
   const barH = 1.24
   const depth = 1.02

   // Floor base H-frame + rubber feet touching y = 0
   for (const sgn of [-1, 1]) {
    const footRail = new T.Mesh(new T.BoxGeometry(0.065, 0.055, depth), m.frame)
    footRail.position.set(sgn * (spanX * 0.5), 0.0275, 0)
    root.add(footRail)

    for (const fz of [-depth * 0.48, depth * 0.48]) {
     const cap = new T.Mesh(new T.BoxGeometry(0.078, 0.024, 0.075), m.rubber)
     cap.position.set(sgn * (spanX * 0.5), 0.012, fz)
     root.add(cap)
    }

    // Dual upright posts + top horizontal dip rail with rubber grip sleeve
    for (const uz of [-0.30, 0.28]) {
     const post = new T.Mesh(new T.BoxGeometry(0.055, barH - 0.04, 0.055), m.frame)
     post.position.set(sgn * (spanX * 0.5), (barH - 0.04) * 0.5 + 0.04, uz)
     root.add(post)
    }
    const bar = new T.Mesh(new T.CylinderGeometry(0.022, 0.022, 0.72, 18), m.steel)
    bar.rotation.x = Math.PI / 2
    bar.position.set(sgn * (spanX * 0.5), barH, 0.02)
    root.add(bar)

    const grip = new T.Mesh(new T.CylinderGeometry(0.025, 0.025, 0.42, 18), m.rubber)
    grip.rotation.x = Math.PI / 2
    grip.position.set(sgn * (spanX * 0.5), barH, 0.06)
    grip.name = (sgn > 0 ? 'handle-left' : 'handle-right') + ' (grip)'
    root.add(grip)
   }

   // Rear stabilizer crossbar
   const rearCross = new T.Mesh(new T.BoxGeometry(spanX + 0.06, 0.055, 0.055), m.frame)
   rearCross.position.set(0, 0.055, -0.34)
   root.add(rearCross)
   const midCross = new T.Mesh(new T.BoxGeometry(spanX, 0.045, 0.045), m.frameDark)
   midCross.position.set(0, 0.65, -0.30)
   root.add(midCross)

   root.userData = { _gym3dMeta: PROP_META['parallel-bars'] }
   return markShadows(root)
  },

  'trx-suspension': (T, m) => {
   const root = new T.Group(); root.name = 'trx-suspension'
   const rigH = 2.22, rigZ = -0.68

   // Commercial black steel suspension frame touching y = 0
   for (const sgn of [-1, 1]) {
    const base = new T.Mesh(new T.BoxGeometry(0.07, 0.05, 1.05), m.frame)
    base.position.set(sgn * 0.46, 0.025, rigZ + 0.16)
    root.add(base)
    const upright = new T.Mesh(new T.BoxGeometry(0.065, rigH, 0.065), m.frame)
    upright.position.set(sgn * 0.46, rigH * 0.5, rigZ)
    root.add(upright)
   }
   const topBar = new T.Mesh(new T.BoxGeometry(1.00, 0.065, 0.065), m.frame)
   topBar.position.set(0, rigH - 0.032, rigZ)
   root.add(topBar)

   // Suspension straps pivoting cleanly from top carabiner
   const pivot = new T.Group(); pivot.position.set(0, rigH - 0.07, rigZ)
   const carabiner = new T.Mesh(new T.TorusGeometry(0.032, 0.007, 8, 18), m.chrome)
   pivot.add(carabiner)

   const strapLen = 1.24
   for (const [side, sgn] of [['left', 1], ['right', -1]]) {
    const arm = new T.Group()
    arm.rotation.z = sgn * 0.18
    const webbing = new T.Mesh(new T.BoxGeometry(0.036, strapLen, 0.006), m.strap)
    webbing.position.y = -strapLen * 0.5
    arm.add(webbing)

    const buckle = new T.Mesh(new T.BoxGeometry(0.048, 0.042, 0.018), m.steel)
    buckle.position.y = -strapLen * 0.62
    arm.add(buckle)

    const grip = new T.Mesh(new T.CylinderGeometry(0.018, 0.018, 0.14, 14), m.rubber)
    grip.rotation.z = Math.PI / 2
    grip.position.y = -strapLen
    grip.name = 'handle-' + side + ' (grip)'
    arm.add(grip)

    // Soft foot cradle loop below handle
    const cradle = new T.Mesh(new T.TorusGeometry(0.052, 0.008, 8, 18, Math.PI), m.strap)
    cradle.rotation.z = Math.PI
    cradle.position.y = -strapLen - 0.02
    arm.add(cradle)

    pivot.add(arm)
   }
   pivot.rotation.x = 0.42
   root.add(pivot)

   root.userData = {
    _gym3dMeta: PROP_META['trx-suspension'],
    setPull(v) {
     const u = Math.max(0, Math.min(1, v || 0))
     pivot.rotation.x = 0.46 - u * 0.16
    }
   }
   return markShadows(root)
  },

  'weighted-sled': (T, m) => {
   const root = new T.Group(); root.name = 'weighted-sled'
   const sled = new T.Group(); sled.name = 'sled-carriage'
   sled.position.set(0, 0, 0.62)

   // Dual heavy commercial black steel ski runners touching y = 0
   for (const sgn of [-1, 1]) {
    const ski = new T.Mesh(new T.BoxGeometry(0.11, 0.018, 1.08), m.frameDark)
    ski.position.set(sgn * 0.30, 0.009, 0)
    sled.add(ski)
    // Upturned front & rear ski tips
    for (const tz of [-0.55, 0.55]) {
     const tip = new T.Mesh(new T.BoxGeometry(0.11, 0.016, 0.10), m.frameDark)
     tip.position.set(sgn * 0.30, 0.032, tz)
     tip.rotation.x = tz > 0 ? -0.45 : 0.45
     sled.add(tip)
    }
    // Vertical push poles (Box3 handle targets)
    const pole = new T.Mesh(new T.CylinderGeometry(0.024, 0.024, 0.94, 18), m.frame)
    pole.position.set(sgn * 0.28, 0.49, -0.34)
    sled.add(pole)

    const grip = new T.Mesh(new T.CylinderGeometry(0.027, 0.027, 0.36, 18), m.rubber)
    grip.position.set(sgn * 0.28, 0.78, -0.34)
    grip.name = (sgn > 0 ? 'handle-left' : 'handle-right') + ' (grip)'
    sled.add(grip)
   }

   // Cross deck + central plate-loading horn + two 20 kg black bumper plates
   const deck = new T.Mesh(new T.BoxGeometry(0.68, 0.038, 0.48), m.frame)
   deck.position.set(0, 0.052, 0.02)
   sled.add(deck)

   const horn = new T.Mesh(new T.CylinderGeometry(0.024, 0.024, 0.48, 16), m.steel)
   horn.position.set(0, 0.30, 0.05)
   sled.add(horn)

   for (let p = 0; p < 2; p++) {
    const plate = new T.Mesh(new T.CylinderGeometry(0.225, 0.225, 0.052, 32), m.rubber)
    plate.position.set(0, 0.10 + p * 0.058, 0.05)
    sled.add(plate)
   }
   root.add(sled)

   root.userData = {
    _gym3dMeta: PROP_META['weighted-sled'],
    setPush(v) {
     const u = Math.max(0, Math.min(1, v || 0))
     sled.position.z = 0.56 + u * 0.28
    }
   }
   return markShadows(root)
  }
 }

 const PROCEDURAL_IDS = Object.keys(BUILDERS)

 function registerProceduralPropsIntoGym3D() {
  if (!window.GYM3D || !window.THREE) return false
  if (window.GYM3D._proceduralPropsRegistered) return true

  const origBuild = window.GYM3D.build.bind(window.GYM3D)
  const origMeta = window.GYM3D.getMetadata ? window.GYM3D.getMetadata.bind(window.GYM3D) : (() => null)
  const origSetMotion = window.GYM3D.setMotion ? window.GYM3D.setMotion.bind(window.GYM3D) : (() => false)

  for (const id of PROCEDURAL_IDS) {
   if (Array.isArray(window.GYM3D.ASSET_IDS) && !window.GYM3D.ASSET_IDS.includes(id)) {
    window.GYM3D.ASSET_IDS.push(id)
   }
  }
  window.GYM3D.COUNT = Array.isArray(window.GYM3D.ASSET_IDS) ? window.GYM3D.ASSET_IDS.length : 83

  window.GYM3D.build = function (id, opts) {
   if (BUILDERS[id]) {
    const mats = createMats(window.THREE)
    return BUILDERS[id](window.THREE, mats, opts || {})
   }
   return origBuild(id, opts)
  }

  window.GYM3D.getMetadata = function (id) {
   if (PROP_META[id]) return PROP_META[id]
   return origMeta(id)
  }

  window.GYM3D.setMotion = function (obj, id, u) {
   if (PROP_META[id] && obj && obj.userData) {
    const ctrls = PROP_META[id].controls || []
    if (ctrls.length) {
     const k = ctrls[0].key
     const fn = 'set' + k.charAt(0).toUpperCase() + k.slice(1)
     if (typeof obj.userData[fn] === 'function') {
      obj.userData[fn](u)
      return true
     }
    }
    return false
   }
   return origSetMotion(obj, id, u)
  }

  window.GYM3D.buildSingleMedicineBall = function () {
   return BUILDERS['medicine-ball'](window.THREE, createMats(window.THREE), { centered: true })
  }
  window.GYM3D.buildSingleSlamBall = function () {
   return BUILDERS['slam-ball'](window.THREE, createMats(window.THREE), { centered: true })
  }
  window.GYM3D.PROCEDURAL_PROP_IDS = PROCEDURAL_IDS.slice()
  window.GYM3D._proceduralPropsRegistered = true
  return true
 }

 window.GYM3D_PROCEDURAL_PROP_IDS = PROCEDURAL_IDS.slice()
 window.registerProceduralPropsIntoGym3D = registerProceduralPropsIntoGym3D
 if (window.GYM3D && window.THREE) registerProceduralPropsIntoGym3D()
})()
