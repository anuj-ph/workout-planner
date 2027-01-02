/* Chest, back, shoulder and arm movements. */
;(function (global) {
 'use strict'
 const { F, clone, put, both, feet, S0, HANG, ONHIP, P3, lift, lower, altern, hold, path, POST, post, HOLD, oneArm, isBar, loadGear, pull, underfoot, twoPosts, kit, word, SQ } = global.MoveBase
 const GR = { over: [-1, 0, 0], under: [1, 0, 0], neutral: [0, 1, 0] }
 const UPRIGHT = ['stand', 'split', 'kneel', 'half', 'single', 'seated', 'swiss']
 const BRACE = { a: [66, 12, 4], h: [0, -1, 0], loose: [0, 0, 1], g: [0, 1, 0] }

 F.press = o => {
  const p = post(o, 'lie'), bar = isBar(o), neutral = o.grip === 'neutral' && !bar, w = o.w || (bar ? 0.34 : 0.3), g = GR[o.grip || 'over'], floor = o.post === 'floor', up = UPRIGHT.includes(o.post)
  const far = { at: [neutral ? 0.16 : w, -0.04, 0.53], e: [0.5, -0.4, 0], g }
  const near = { at: [neutral ? 0.24 : w + (bar ? 0 : 0.08), o.high ? -0.02 : -0.16, floor ? 0.2 : 0.14], e: [w < 0.25 || neutral ? 0.12 : 0.42, -0.42, -0.3], g }
  const A = oneArm(put(p.S, { ...both(up ? near : far), sh: [4, 0] }), o), B = oneArm(put(p.S, { ...both(up ? far : near), sh: [4, 0] }), o)
  const go = up ? lift(A, B, ['Press out', 'Squeeze', 'Return slowly']) : o.alt ? altern(A, put(A, { l: near }), ['Left arm', 'Right arm']) : lower(A, B, ['Lower', 'Pause', 'Press up'])
  const grip = neutral ? 'Keep your palms facing each other.' : w < 0.25 ? 'Grip about shoulder-width.' : 'Grip a little wider than your shoulders.'
  return { ...go, gear: [...p.g, ...(o.line && !o.one ? twoPosts(o, 0.5, up ? 1.3 : 0.15, up ? -0.9 : -0.45) : kit(o, 'dumbbells', [0.2, 1.3, -1.2]))], cam: up ? [0.9, 0.16] : [0.75, 0.3],
   how: [['Set up', p.t + '. ' + grip],
    up ? ['Press', 'Push ' + word(o) + ' straight out from your chest until your arms are almost straight.'] : ['Lower', 'Bring ' + word(o) + ' down under control ' + (floor ? 'until your upper arms touch the floor' : 'to your chest') + ', forearms upright.'],
    up ? ['Return', 'Bring your hands back beside your chest slowly.'] : ['Press', 'Push back up until your arms are almost straight, shoulder blades down.']],
   pri: w < 0.25 ? ['triceps', 'chest'] : ['chest'], secd: w < 0.25 ? ['shoulders'] : ['shoulders', 'triceps'], sec: 4.6 }
 }

 F.fly = o => {
  const p = post(o, 'lie'), g = [0, 1, 0], up = UPRIGHT.includes(o.post), d = o.dirn || 0
  const open = { a: [88 + (up ? d * 24 : 0), 84, 26], h: [0, 0, 1], g }, shut = { a: [86 - (up ? d * 30 : 0), 4, 24], h: [-1, 0, 0], g }
  const A = oneArm(put(p.S, both(up ? open : shut)), o), B = oneArm(put(p.S, both(up ? shut : open)), o)
  return { ...(up ? lift(A, B, ['Squeeze in', 'Hold', 'Open slowly']) : lower(A, B, ['Open', 'Stretch', 'Squeeze up'])), gear: [...p.g, ...(o.line ? twoPosts(o, 0.9, up ? 1.25 + 0.75 * d : 0.15, up ? -0.35 : -0.45) : [loadGear(o)])], cam: up ? [0.35, 0.16] : [0.55, 0.42],
   how: [['Set up', p.t + '. Hold ' + word(o) + ' with your palms facing in and elbows slightly bent.'],
    up ? ['Squeeze', 'Bring your hands together in a wide arc in front of your chest.'] : ['Open', 'Lower your arms out to the sides in a wide arc until you feel a stretch across your chest.'],
    ['Return', 'Reverse the same arc. Keep the bend in your elbows the same throughout.']], pri: ['chest'], secd: ['shoulders'] }
 }

 F.ohp = o => {
  const p = post(o, 'stand'), bar = isBar(o), g = o.grip === 'neutral' ? [0, 0, -1] : o.grip === 'under' ? [1, 0, 0] : [-1, 0, 0], w = o.w || (bar ? 0.28 : 0.3), kb = o.gear === 'kettlebells'
  const dn = { at: o.behind ? [0.36, 0.08, -0.1] : bar ? [w, 0.07, 0.15] : kb ? [0.18, 0.02, 0.15] : [w + 0.05, 0.09, 0.05], e: [0.2, -0.5, o.behind ? -0.1 : 0.16], g }
  const up = { at: [o.behind ? 0.36 : bar ? w : w - 0.08, o.behind ? 0.45 : 0.5, 0.02], e: [0.5, 0, 0.1], g }
  const gr = loadGear(o); if (kb) gr.over = o.bottoms ? 0 : 1; if (o.bottoms) gr.up = 1
  const load = o.line ? underfoot(o) : [gr], A = oneArm(put(p.S, both(dn)), o), B = oneArm(put(p.S, { ...both(up), sh: [0, 10] }), o)
  if (o.dip) {
   const D = put(A, { hip: [0, 0.8, -0.03], ...feet(0.14, 0, 12, { k: SQ }) }), T = put(B, feet(0.14, 0, 12)), Z = put(A, feet(0.14, 0, 12))
   return { keys: [[0, Z], [0.14, D], [0.3, T], [0.44, T], [0.9, Z], [1, Z]], phases: [[0, 'Dip'], [0.14, 'Drive up'], [0.44, 'Lower']], gear: load, cam: [0.6, 0.16], how: [['Set up', 'Stand with ' + word(o) + ' at your shoulders and brace your middle.'], ['Dip', 'Bend your knees a little, keeping your chest upright.'], ['Drive', 'Push hard through your legs and press to lockout overhead. Lower to your shoulders with control.']], pri: ['shoulders'], secd: ['triceps', 'quads', 'glutes'] }
  }
  return { ...(o.alt ? altern(put(p.S, both(dn)), put(p.S, { l: up, r: dn }), ['Left arm', 'Right arm']) : lift(A, B, ['Press up', 'Lock out', 'Lower slowly'])), gear: [...p.g, ...load], cam: [0.6, 0.16],
   how: [['Set up', p.t + '. Hold ' + word(o) + (o.behind ? ' across the back of your shoulders.' : ' at shoulder height.')], ['Press', 'Push straight overhead until your arms are almost straight. Keep your ribs down and do not lean back.'], ['Lower', 'Bring ' + word(o) + ' back to your shoulders under control.']], pri: ['shoulders'], secd: ['triceps', 'traps'] }
 }

 F.arnold = o => {
  const p = post(o, 'seated'), S = (at, e, g) => oneArm(put(p.S, both({ at, e, g })), o)
  const A = S([0.12, -0.02, 0.2], [0.15, -0.5, 0.2], [1, 0, 0]), M = S([0.32, 0.12, 0.08], [0.35, -0.45, 0.1], [0, 0, -1]), B = S([0.2, 0.5, 0.02], [0.5, 0, 0.1], [-1, 0, 0])
  if (o.alt) { const half = (X, k) => put(A, { [k]: X[k] }); return { keys: [[0, A], [0.12, half(M, 'l')], [0.22, half(B, 'l')], [0.28, half(B, 'l')], [0.38, half(M, 'l')], [0.5, A], [0.62, half(M, 'r')], [0.72, half(B, 'r')], [0.78, half(B, 'r')], [0.88, half(M, 'r')], [1, A]], sec: 7, phases: [[0, 'Left arm'], [0.5, 'Right arm']], gear: [...p.g, loadGear(o)], cam: [0.5, 0.16], how: [['Set up', p.t + '. Hold the weights in front of your shoulders with your palms facing you.'], ['Press', 'Turn your palm forward as you press one arm overhead.'], ['Lower', 'Reverse the turn on the way down, then press the other arm.']], pri: ['shoulders'], secd: ['triceps'] } }
  return { keys: [[0, A], [0.2, M], [0.4, B], [0.48, B], [0.7, M], [0.94, A], [1, A]], phases: P3('Turn and press', 'Lock out', 'Turn back down'), gear: [...p.g, loadGear(o)], cam: [0.5, 0.16], how: [['Set up', p.t + '. Hold the dumbbells in front of your shoulders with your palms facing you.'], ['Press', 'Open your elbows out and turn your palms forward as you press overhead.'], ['Lower', 'Reverse the turn on the way down.']], pri: ['shoulders'], secd: ['triceps'] }
 }

 F.raise = o => { // dir: side, scap, front, rear, y
  const d = o.dir || 'side', hinge = d === 'rear' || (d === 'y' && !o.post), p = post(o, hinge ? 'hinge' : 'stand'), top = o.top || 88, gr = o.grip
  const fg = gr === 'neutral' ? [[0, 0, 1], [0, 1, 0]] : gr === 'under' ? [[1, 0, 0], [1, 0, 0]] : [[-1, 0, 0], [-1, 0, 0]]
  let sp = {
   side: [{ a: [8, 80, 12], h: [0, 0, 1], g: [0, 0, 1] }, { a: [top, 82, 14], h: [0, 0, 1], g: [0, 0, 1] }],
   scap: [{ a: [8, 50, 8], h: [0, 0, 1], g: [0, 0, 1] }, { a: [top, 55, 8], h: [-0.6, 0, 1], g: [-0.5, 0.6, 0.6] }],
   front: [{ a: [12, 4, 8], h: [0, 0, 1], g: fg[0] }, { a: [top, 2, 8], h: [0, 1, 0], g: fg[1] }],
   rear: [{ a: [66, 2, 16], h: [-1, 0, 0.2], g: [0, 1, 0] }, { a: [82, 86, 20], h: [0, 0, 1], g: [0, 1, 0] }],
   y: [{ a: [66, 6, 8], h: [-1, 0, 0], g: [0, 1, 0] }, { a: [146, 50, 30], h: [0, 0, 1], g: [0, 0, 1] }]
  }[d]
  if (isBar(o)) sp = [{ at: [0.2, -0.5, 0.14], g: fg[0], e: [0.3, 0, -0.4] }, { at: [0.2, top > 120 ? 0.48 : 0.02, top > 120 ? 0.1 : 0.53], g: fg[1], e: [0.4, -0.3, 0] }]
  if (['plate', 'medball', 'kettlebell1', 'dumbbell1'].includes(o.gear)) {
   const x = o.gear === 'plate' ? 0.215 : o.gear === 'medball' ? 0.13 : o.gear === 'kettlebell1' ? 0.05 : 0.07
   const hand = o.gear === 'kettlebell1' ? { g: [-1, 0, 0] } : { open: [-1, 0, 0], cl: 0.35 }
   sp = [{ at: [x, -0.5, 0.2], d: [0, -1, 0.3] }, { at: [x, top > 120 ? 0.44 : 0.02, top > 120 ? 0.14 : 0.5], d: top > 120 ? [0, 1, 0.3] : [0, 0, 1] }].map(v => ({ ...v, ...hand, e: [0.5, -0.3, -0.1], soft: 1 }))
  }
  const spare = hinge ? { a: [60, 20, 20], h: [0, -1, 0], loose: [0, 0, 1] } : ONHIP
  const A = oneArm(put(p.S, both(sp[0])), o, spare), B = oneArm(put(p.S, both(sp[1])), o, spare)
  const where = { side: 'out to the sides', scap: 'up at an angle between front and side', front: 'straight out in front', rear: 'out to the sides', y: 'up and out into a Y' }[d]
  const from = { side: [-0.5, 0.1, 0.25], scap: [0, 0.1, -0.5], front: [0, 0.1, -0.75], rear: [0, 0.1, 0.95], y: [0, 0.1, 0.95] }[d]
  return { ...(o.alt ? altern(A, put(A, { l: sp[1] }), ['Left arm', 'Right arm']) : lift(A, B, ['Raise', 'Hold', 'Lower slowly'])), gear: [...p.g, ...(o.none ? [] : o.line === 'band' ? underfoot(o) : kit(o, 'dumbbells', from))], cam: d === 'front' ? [0.95, 0.16] : hinge ? [0.5, 0.3] : [0.3, 0.16],
   how: [['Set up', p.t + '. Keep a slight bend in your elbows.'], ['Raise', 'Lift your ' + (o.one ? 'arm ' : 'arms ') + where + (top > 120 ? ' until overhead.' : ' to about shoulder height, without swinging.')], ['Lower', 'Take longer on the way down than on the way up.']], pri: hinge ? ['shoulders', 'upper_back'] : ['shoulders'], secd: ['traps'] }
 }

 F.upright = o => {
  const p = post(o, 'stand'), w = o.w || 0.13, A = oneArm(put(p.S, both({ at: [w, -0.52, 0.16], e: [0.4, 0, -0.4], g: [-1, 0, 0] })), o), B = oneArm(put(p.S, { ...both({ at: [w + (isBar(o) || o.line ? 0 : 0.06), -0.2, 0.16], e: [0.55, 0, 0.02], g: [-1, 0, 0], soft: 1 }), sh: [0, 8] }), o)
  return { ...lift(A, B, ['Pull up', 'Hold', 'Lower slowly']), gear: [...p.g, ...(o.line === 'band' ? underfoot(o) : kit({ ...o, handle: o.one ? 'D' : 'bar' }, 'barbell', [0, 0.12, 0.75]))], cam: [0.45, 0.16], how: [['Set up', p.t + '. Hold ' + word(o) + ' in front of your thighs, palms facing you.'], ['Pull', 'Lead with your elbows and draw your hands up close to your body. Stop at lower-chest height, or sooner if your shoulders pinch.'], ['Lower', 'Let your arms straighten slowly.']], pri: ['shoulders', 'traps'], secd: ['biceps'] }
 }

 F.shrug = o => {
  const p = post(o, 'stand'), a = isBar(o) || o.line === 'cable' ? { at: [0.27, -0.55, o.behind ? -0.19 : 0.15], e: [0.3, 0, -0.4], g: [-1, 0, 0] } : { a: [5, 90, 5], h: [0, 0, 1], g: [0, 0, 1], ref: 'world' }
  const A = oneArm(put(p.S, { ...both(a), sh: [0, -4] }), o), B = oneArm(put(p.S, { ...both(a), sh: [0, 20] }), o)
  return { ...lift(A, B, ['Shrug up', 'Squeeze', 'Lower slowly']), gear: [...p.g, ...(o.trap ? [{ t: 'trapbar' }] : o.line === 'band' ? underfoot(o) : o.line ? pull({ ...o, handle: 'bar', len: 0.7 }, [0, 0.1, 0.8]) : [loadGear(o)])], cam: [0.5, 0.14], how: [['Set up', p.t + '. Let your arms hang straight.'], ['Shrug', 'Lift your shoulders straight up towards your ears. Do not roll them.'], ['Lower', 'Pause at the top, then lower slowly.']], pri: ['traps'], secd: ['forearm_flexors'] }
 }

 F.row = o => {
  const d = o.post || 'hinge', p = post(o, 'hinge'), bar = isBar(o) || o.handle === 'bar', high = o.high, g = GR[o.grip || (bar ? 'over' : 'neutral')], line = o.line && d !== 'hinge', w = o.w || 0.25, sitting = d === 'seated' && o.line
  const hang = line ? { at: [bar ? w : 0.09, high ? 0.02 : -0.14, 0.53], e: [0.3, -0.4, 0], g } : bar ? { at: [w, -0.24, 0.49], e: [0.4, -0.2, 0], g } : { a: [d === 'proneinc' ? 48 : d === 'prone' ? 88 : 64, 0, 4], h: [0, -1, 0], g: high ? GR.over : g }
  const top = high ? { at: [bar ? 0.4 : 0.44, -0.04, 0.16], e: [0.55, 0.02, -0.3], g: bar ? g : GR.over } : { at: [bar ? w : 0.21, -0.3, bar ? 0.135 : 0.09], e: [bar && o.grip !== 'under' ? 0.24 : 0.08, -0.22, -0.6], g }
  if (bar && high) hang.at[0] = 0.4
  const spare = o.line && d !== 'hinge' ? ONHIP : BRACE
  const A = oneArm(put(p.S, { ...both(hang), sh: [10, 0] }), o, spare), B = oneArm(put(p.S, { ...both(top), sh: [-12, 0] }), o, spare)
  if (o.dead) { for (const S of [A, B]) { S.hip = [0, 0.8, -0.27]; S.pitch = 78; S.nk = [-26, 0, 0] } for (const k of ['l', 'r']) A[k] = { at: [(k === 'l' ? 1 : -1) * 0.27, 0.228, 0.24], ref: 'world', e: [0.4, 0, -0.3], g: [-1, 0, 0] } }
  const gear = [...p.g, ...kit(o, 'dumbbells', [0, sitting ? 0.75 : d === 'hinge' ? 0.3 : 1.25, 1.35])]
  if (sitting) { for (const S of [A, B]) Object.assign(S, feet(0.14, 0.72, 0, { hl: -30, k: [0.05, 0.6, 0.2] })), S.L.f[1] = S.R.f[1] = 0.12; A.pitch = 8; B.pitch = -4; gear.push({ t: 'box', w: 0.5, h: 0.3, d: 0.05, z: 0.84, kind: 'dark' }) }
  return { ...(o.alt ? altern(A, put(A, { l: top, sp: [4, -8, 0] }), ['Left arm', 'Right arm']) : lift(A, B, ['Row', 'Squeeze', 'Lower slowly'])), gear, cam: d === 'hinge' ? [1.0, 0.2] : [0.9, 0.18],
   how: o.dead ? [['Set up', 'Stand over the bar with your hips high, your torso level with the floor and your back flat.'], ['Row', 'Pull the bar hard from the floor to your lower chest without lifting your torso.'], ['Lower', 'Set it all the way down on the floor and reset before the next rep.']] : [['Set up', p.t + '. Let your arms reach out straight.'], ['Row', high ? 'Pull with your elbows high and wide until they pass your back.' : 'Pull your elbows back past your ribs and squeeze your shoulder blades together.'], ['Lower', 'Straighten your arms slowly without rounding your back.']], pri: high ? ['shoulders', 'upper_back'] : ['lats', 'upper_back'], secd: high ? ['traps'] : ['biceps', 'shoulders'] }
 }

 F.onearmrow = o => { // one knee and hand on the bench
  const S = put(S0, { hip: [0.02, 0.84, -0.3], pitch: 84, nk: [-24, 0, 0], L: { f: [0.24, 0, -0.26], ty: 8 }, R: { a: [0, 0, 88], ref: 'world', h: [0, 0, -1], pt: 70 }, r: { at: [-0.16, 0.42, 0.16], ref: 'world', open: [0, -1, 0], ow: 1, d: [0, 0, 1], e: [0.3, 0, -0.4], soft: 1 } }), g = o.high ? GR.over : GR.neutral
  const A = put(S, { l: { a: [86, 0, 4], h: [0, -1, 0], g }, shl: [8, 0], shr: [0, 0] }), B = put(S, { l: o.high ? { at: [0.45, -0.04, 0.14], e: [0.55, 0, -0.3], g } : { at: [0.22, -0.28, 0.08], e: [0.06, -0.2, -0.6], g }, shl: [-12, 0], shr: [0, 0], sp: [0, -4, 0] })
  return { ...lift(A, B, ['Row', 'Squeeze', 'Lower slowly']), one: 1, gear: [{ t: 'benchat', x: -0.14, z: 0.2 }, loadGear({ ...o, one: 1 })], cam: [0.9, 0.22], how: [['Set up', 'Put one knee and the same-side hand on a bench, back flat. Hold the weight in your other hand.'], ['Row', o.high ? 'Pull your elbow up and out to the side.' : 'Pull your elbow up past your ribs, keeping your hips level.'], ['Lower', 'Straighten your arm slowly. Finish one side, then swap.']], pri: ['lats', 'upper_back'], secd: ['biceps', 'shoulders'] }
 }

 F.curl = o => { // grip under/over/neutral; style drag, high, spider; cross
  const p = post(o, o.style === 'spider' ? 'proneinc' : 'stand'), gr = o.grip || 'under', ham = gr === 'neutral', G = k => gr === 'over' ? [-1, 0, 0] : ham ? (k ? [0, 0.8, -0.6] : [0, 0, 1]) : [1, 0, 0]
  let a = { a: [4, 70, 7], h: [0.1, 0, 1], g: G(0) }, b = { a: [10, 50, 136], h: o.cross ? [-0.9, 0, 1] : [0.1, 0, 1], g: o.cross ? [0.6, 0.6, 0] : G(1) }
  if (o.post === 'incline') { a.a = [-44, 0, 7]; b.a = [-34, 0, 130] }
  if (o.post === 'lie') { a.a = [70, 88, 7]; b.a = [70, 88, 130] }
  if (o.style === 'drag') { a.a = [4, 60, 8]; b.a = [-42, 0, 112] }
  if (o.style === 'high') { a = { a: [88, 86, 8], h: [0, 0.4, 1], g: [0, 1, 0.2] }; b = { a: [88, 86, 128], h: [-0.3, 1, 0.1], g: [0, 0, -1] } }
  if (o.style === 'spider') { a = { a: [46, 0, 6], h: [0, 1, 0.3], g: G(0) }; b = { a: [50, 0, 125], h: [0, 1, 0.3], g: ham ? [0, 0.3, -1] : G(1) } }
  const bar = (isBar(o) || o.handle === 'bar' || o.handle === 'rope') && o.style !== 'spider' && o.style !== 'high', w = o.w || (o.handle === 'rope' ? 0.1 : 0.21)
  if (bar) { a = { at: [w, -0.54, 0.12], e: [0.1, -0.5, -0.3], g: G(0) }; b = o.style === 'drag' ? { at: [w, -0.26, 0.14], e: [0.1, -0.2, -0.6], g: G(1) } : { at: [w, -0.1, 0.24], e: [0.03, -0.6, -0.06], g: G(1) } }
  const m = bar ? { at: [w, -0.34, o.style === 'drag' ? 0.15 : 0.37], e: o.style === 'drag' ? [0.1, -0.4, -0.5] : [0.05, -0.6, -0.12], g: ham ? [0, 1, 0.3] : G(0) } : { ...a, a: [6, 60, 88], g: ham ? [0, 1, 0] : G(0) }
  const S = v => oneArm(put(p.S, both(v)), o), A = S(a), B = S(b), M = S(m)
  const go = o.iso ? hold(M) : o.alt ? altern(A, put(A, { l: b }), ['Left arm', 'Right arm']) : bar ? { keys: [[0, A], [0.18, M], [0.36, B], [0.47, B], [0.7, M], [0.93, A], [1, A]], phases: P3('Curl up', 'Squeeze', 'Lower slowly') } : lift(A, B, ['Curl up', 'Squeeze', 'Lower slowly'])
  const gear = o.line === 'band' ? underfoot(o) : o.style === 'high' ? twoPosts({ ...o, line: 'cable' }, 1.45, 1.6, 0) : kit(o, 'dumbbells', [0, 0.15, 0.95])
  return { ...go, gear: [...p.g, ...gear], cam: [0.7, 0.16], how: [['Set up', p.t + '. Hold ' + word(o) + ' with your ' + { under: 'palms facing up', over: 'palms facing down', neutral: 'palms facing each other' }[gr] + '.'], o.iso ? ['Hold', 'Bend your elbows to 90° and keep them there.'] : ['Curl', 'Bend your elbows and bring your hands towards your shoulders. Keep your upper arms still.'], ['Lower', 'Straighten your arms slowly, all the way.']], pri: gr === 'over' ? ['forearm_extensors', 'biceps'] : ['biceps'], secd: ['forearm_flexors'] }
 }

 F.preacher = o => {
  const gr = o.grip || 'under', g = k => gr === 'over' ? [-1, 0, 0] : gr === 'neutral' ? (k ? [0, 0.6, -0.8] : [0, 1, 0.3]) : [1, 0, 0]
  const S = put(S0, { hip: [0, 0.6, -0.2], pitch: 10, sh: [18, 0], ...feet(0.22, 0.12, 10, { k: [0.25, 0.05, 0.5] }) }), arm = (b, k) => oneArm(put(S, both({ a: [46, 4, b], h: [0, 1, 0.6], g: g(k) })), o)
  return { ...lift(arm(10, 0), arm(118, 1), ['Curl up', 'Squeeze', 'Lower slowly']), gear: [{ t: 'stool', h: 0.485, z: -0.22 }, { t: 'preacherpad' }, loadGear(o)], cam: [0.95, 0.2], how: [['Set up', 'Sit at a preacher bench with the backs of your upper arms flat on the pad.'], ['Curl', 'Bring ' + word(o) + ' up towards your shoulders without lifting your elbows.'], ['Lower', 'Lower slowly and stop just before your elbows lock.']], pri: ['biceps'], secd: ['forearm_flexors'] }
 }

 F.concentration = o => {
  const S = put(S0, { hip: [0, 0.535, 0], pitch: 40, sp: [14, -6, 0], nk: [6, 0, 0], ...feet(0.34, 0.38, 24, { k: [0.5, 0.05, 0.5] }), r: { at: [-0.34, 0.56, 0.36], ref: 'world', open: [0, -1, 0], ow: 1, d: [0, 0, 1], e: [0.5, 0, 0], soft: 1 } }), arm = b => put(S, { l: { a: [6, 20, b], h: [-0.4, 0.2, 1], g: [1, 0, 0], ref: 'world' } })
  return { ...lift(arm(8), arm(128), ['Curl up', 'Squeeze', 'Lower slowly']), one: 1, gear: [{ t: 'bench' }, loadGear({ ...o, one: 1 })], cam: [0.5, 0.2], how: [['Set up', 'Sit with your legs wide, lean forward and rest your upper arm against your inner thigh.'], ['Curl', 'Bring the weight up towards your shoulder without moving your upper arm.'], ['Lower', 'Straighten slowly. Finish one arm, then swap.']], pri: ['biceps'], secd: ['forearm_flexors'] }
 }

 F.wrist = o => {
  const ext = o.way === 'ext', g = ext ? [-1, 0, 0] : [1, 0, 0], rest = { at: [-0.17, 0.6, 0.34], ref: 'world', open: [0, -1, 0], ow: 1, d: [0, 0, 1], e: [0.5, 0, 0], soft: 1 }
  const S = put(S0, { hip: [0, 0.535, 0], pitch: 30, sp: [10, 0, 0], ...feet(0.17, 0.4, 4) }), arm = c => { const at = [0.17, c > 0 ? 0.735 : 0.6, c > 0 ? 0.5 : 0.54], l = { at, ref: 'world', e: [0.1, -0.5, -0.3], g, c: [0, c, 0], soft: 1 }; return put(S, { l, r: o.one ? rest : put(l, { at: [-0.17, at[1], at[2]] }) }) }
  return { ...lift(arm(-0.7), arm(0.8), ['Bend up', 'Squeeze', 'Lower slowly']), one: o.one ? 1 : 0, gear: [{ t: 'bench' }, ...(o.line ? pull({ ...o, handle: 'bar' }, [0, 0.1, 1.3]) : [loadGear(o, 'barbell')])], cam: [0.95, 0.22], how: [['Set up', 'Sit with your forearms on your thighs and your hands past your knees, palms ' + (ext ? 'down' : 'up') + '.'], ['Lift', 'Bend only your wrists to raise ' + word(o) + '.'], ['Lower', 'Let your wrists drop slowly as far as is comfortable.']], pri: ext ? ['forearm_extensors'] : ['forearm_flexors'], secd: [] }
 }

 F.pronate = o => {
  const S = put(S0, { hip: [0, 0.535, 0], pitch: 22, sp: [6, 0, 0], ...feet(0.17, 0.4, 4), r: ONHIP }), a = g => put(S, { l: { at: [0.17, 0.7, 0.5], ref: 'world', e: [0.1, -0.5, -0.3], g, soft: 1 } }), M = a([0, 1, 0])
  return { keys: [[0, a([0.9, 0.35, 0])], [0.25, M], [0.5, a([-0.9, 0.35, 0])], [0.75, M], [1, a([0.9, 0.35, 0])]], phases: [[0, 'Turn in'], [0.5, 'Turn out']], one: 1, gear: [{ t: 'bench' }, loadGear({ ...o, one: 1 })], cam: [0.6, 0.2], how: [['Set up', 'Sit with your forearm supported and the weight upright in your hand.'], ['Turn', 'Rotate your palm up, then down, slowly.'], ['Control', 'Only your forearm turns. Swap sides.']], pri: ['forearm_flexors', 'forearm_extensors'], secd: [] }
 }

 F.ext = o => { // triceps: over, skull, push, kick
  const st = o.style || 'over', p = post(o, { over: 'seated', skull: 'lie', push: 'stand', kick: 'hinge' }[st]), rope = o.handle === 'rope', bar = isBar(o) || o.handle === 'bar', two = bar || o.both || rope
  const T = {
   over: { U: [[168, 20, 8], [164, 20, 122]], h: [0, 0.3, -1], g: [[0, 0, -1], [0, -1, 0]], P: [[0.52, 0.02], [0.2, -0.2]], e: [[0.3, 0.3, 0.3], [0.05, 0.6, 0.06]] },
   skull: { U: [[92, 4, 8], [102, 4, 108]], h: [0, 1, 0], g: [[0, 1, 0], [0, 0.3, -1]], P: [[0.06, 0.53], [0.2, 0.2]], e: [[0.3, -0.1, 0.3], [0.05, 0.03, 0.6]] },
   push: { U: [[6, 30, 8], [8, 20, 100]], h: [0, 0, 1], g: [[0, 0, 1], [0, 1, 0]], P: [[-0.5, 0.17], [-0.14, 0.3]], e: [[0.1, -0.5, -0.3], [0.05, -0.6, -0.04]] },
   kick: { U: [[-6, 0, 8], [-4, 0, 88]], h: [0, 0, 1], g: [[0, 0, 1], [0, 1, 0]], P: [[-0.5, -0.2], [-0.3, 0.2]], e: [[0.1, -0.2, -0.5], [0.05, -0.3, -0.4]] }
  }[st]
  const gb = o.grip === 'under' ? [1, 0, 0] : bar ? [-1, 0, 0] : null, w = o.w || (o.both ? 0.07 : rope ? 0.09 : 0.17)
  const arm = i => two ? { at: [w, ...T.P[i]], e: T.e[i], ...(o.both ? { open: i ? [-0.5, 0.2, 0.8] : [-0.5, 0.8, 0], d: i ? [0, -1, 0] : [0, 0, -1], cl: 0.3, soft: 1 } : { g: gb || T.g[i] }) } : { a: T.U[i], h: T.h, g: gb || T.g[i] }
  const spare = st === 'kick' ? BRACE : ONHIP, A = oneArm(put(p.S, both(arm(0))), o, spare), B = oneArm(put(p.S, both(arm(1))), o, spare)
  if (st === 'push') for (const s of [A, B]) s.pitch = 8
  const from = { over: [0, 0.15, -0.95], skull: [0, 0.15, -1.25], push: [0, 2.1, 0.55], kick: [0, 0.35, 1.0] }[st], down = st === 'push' || st === 'kick'
  const gear = o.both ? [{ t: 'dumbbell1', off: st === 'over' ? [0, -0.05, -0.03] : [0, 0, 0] }] : kit(o, 'dumbbells', from)
  return { ...(down ? lift(B, A, ['Straighten', 'Squeeze', 'Return slowly']) : lower(A, B, ['Lower', 'Pause', 'Straighten'])), gear: [...p.g, ...gear], cam: st === 'skull' ? [1.1, 0.25] : [1.0, 0.17],
   how: [['Set up', p.t + '. ' + { over: 'Hold ' + word(o) + ' overhead with your elbows pointing up.', skull: 'Hold ' + word(o) + ' over your shoulders with straight arms.', push: 'Pin your elbows to your sides with your forearms up.', kick: 'Keep your upper arms in line with your body.' }[st]],
    down ? ['Straighten', 'Straighten your elbows fully without moving your upper arms.'] : ['Lower', 'Bend only your elbows and lower ' + (st === 'over' ? 'behind your head.' : 'towards your forehead.')],
    down ? ['Return', 'Let your elbows bend again slowly.'] : ['Straighten', 'Push back up by straightening your elbows. Keep them from flaring out.']], pri: ['triceps'], secd: st === 'skull' ? [] : ['shoulders'] }
 }

 F.pullover = o => {
  const p = post(o, 'lie'), bar = isBar(o), x = bar ? 0.2 : o.gear === 'medball' ? 0.125 : 0.075, S = (y, z, open) => put(p.S, both(bar ? { at: [x, y, z], e: [0.4, 0.2, 0.2], g: [-1, 0, 0] } : { at: [x, y, z], e: [0.4, 0.2, 0.2], open, d: [-0.9, 0, 0.1], cl: 0.3, soft: 1 }))
  const A = S(-0.02, 0.52, [-0.3, 0, 1]), M = S(0.33, 0.4, [-0.3, 0.7, 0.7]), B = S(0.48, 0.1, [-0.3, 1, 0])
  return { keys: [[0, A], [0.25, M], [0.48, B], [0.54, B], [0.72, M], [0.92, A], [1, A]], phases: [[0, 'Lower back'], [0.48, 'Stretch'], [0.54, 'Pull over']], gear: [...p.g, bar ? loadGear(o) : o.gear === 'medball' ? { t: 'medball' } : { t: 'dumbbell1', axis: [0, 0, 1], off: [0, 0, -0.06] }], cam: [1.2, 0.22], how: [['Set up', p.t + '. Hold ' + (bar ? 'the bar' : 'one weight') + ' over your chest with your elbows soft.'], ['Lower', 'Take it back over your head in an arc until you feel a stretch along your sides.'], ['Pull', 'Bring it back over your chest along the same arc. Keep your ribs down.']], pri: ['lats', 'chest'], secd: ['triceps'] }
 }

 F.pulldown = o => {
  const gr = o.grip || 'over', w = o.w || (gr === 'neutral' ? 0.1 : gr === 'under' ? 0.2 : 0.4), g = gr === 'neutral' ? [0, 0, 1] : GR[gr], kneel = o.post === 'kneel', back = o.behind
  const S = kneel ? put(POST.kneel(o).S, { nk: [-8, 0, 0] }) : put(S0, { hip: [0, 0.6, 0], ...feet(0.18, 0.36, 8) })
  const A = oneArm(put(S, { ...both({ at: [w, w > 0.3 ? 0.42 : 0.5, 0.12], e: [0.5, 0, 0.1], g }), sh: [0, 14], pitch: back ? 10 : -4 }), o), B = oneArm(put(S, { ...both({ at: [w + (o.one ? 0.1 : 0), back ? 0.1 : 0, back ? -0.13 : 0.17], e: [w > 0.3 ? 0.3 : 0.12, -0.6, -0.08], g }), sh: [0, -4], pitch: back ? 14 : -14 }), o)
  const line = { line: o.line || 'cable', one: o.one, handle: gr === 'neutral' || o.one ? o.handle || 'D' : 'bar', len: 2 * w + 0.16 }
  return { ...lift(A, B, ['Pull down', 'Squeeze', 'Return slowly']), gear: [...(kneel ? [{ t: 'mat' }] : [{ t: 'stool', h: 0.485, z: -0.02 }, { t: 'box', w: 0.44, h: 0.1, d: 0.14, y: 0.68, z: 0.26, kind: 'pad' }, { t: 'box', w: 0.06, h: 0.72, d: 0.06, z: 0.36, kind: 'steel' }]), ...pull(line, [0, 2.15, 0.52])], cam: [-0.75, 0.14],
   how: [['Set up', (kneel ? 'Kneel below the cable. ' : 'Sit with your thighs under the pad. ') + 'Take ' + (o.one ? 'the handle in one hand.' : gr === 'under' ? 'a shoulder-width grip, palms facing you.' : gr === 'neutral' ? 'the handles with your palms facing each other.' : w > 0.3 ? 'a wide grip, palms facing away.' : 'a narrow grip, palms facing away.')], ['Pull', 'Drive your elbows down and bring your hands to ' + (back ? 'the base of your neck. Most people do better pulling to the front.' : 'the top of your chest.')], ['Return', 'Let your arms straighten slowly until you feel a stretch under your arms.']], pri: ['lats'], secd: ['biceps', 'upper_back'] }
 }

 F.straightpull = o => {
  const p = post(o, 'stand'), rope = o.handle === 'rope', w = rope ? 0.1 : 0.2, S = (y, z, g, e) => oneArm(put(p.S, { pitch: 16, nk: [-8, 0, 0], ...both({ at: [w, y, z], e, g: rope || o.one ? g : [-1, 0, 0] }) }), o)
  const A = S(0.16, 0.53, [0, 1, 0.2], [0.4, 0, -0.2]), M = S(-0.25, 0.47, [0, 0.8, 0.6], [0.4, 0, -0.3]), B = S(-0.52, 0.13, [0, 0, 1], [0.4, 0, -0.5])
  return { keys: [[0, A], [0.19, M], [0.37, B], [0.47, B], [0.7, M], [0.93, A], [1, A]], phases: P3('Sweep down', 'Squeeze', 'Return slowly'), gear: [...p.g, ...pull({ line: o.line || 'cable', one: o.one, handle: o.one ? 'D' : o.handle || 'bar' }, [0, 2.1, 1.1])], cam: [1.0, 0.16], how: [['Set up', 'Stand a step back from a high ' + (o.line || 'cable') + ', lean forward slightly and reach up with straight arms.'], ['Sweep', 'Pull your hands down to your thighs in an arc, keeping your elbows almost straight.'], ['Return', 'Let your hands rise slowly to head height.']], pri: ['lats'], secd: ['triceps', 'abs'] }
 }

 F.facepull = o => {
  const p = post(o, 'split'), A = put(p.S, { ...both({ at: [0.07, 0.06, 0.52], e: [0.5, 0, 0], g: [0, 1, 0.2] }), sh: [10, 0] }), B = put(p.S, { ...both({ at: [0.28, 0.16, 0.13], e: [0.6, 0.02, -0.05], g: [0, 0.3, -1] }), sh: [-12, 0] })
  return { ...lift(A, B, ['Pull', 'Squeeze', 'Return slowly']), gear: [...p.g, ...pull({ line: o.line || 'cable', handle: o.line === 'band' ? 'D' : 'rope' }, [0, 1.6, 1.35])], cam: [0.6, 0.16], how: [['Set up', 'Set the anchor at face height and step back until your arms are straight.'], ['Pull', 'Draw your hands apart towards your ears with your elbows high.'], ['Return', 'Straighten your arms slowly.']], pri: ['shoulders', 'upper_back'], secd: ['traps', 'rotator_cuff'] }
 }

 F.pullapart = o => {
  const p = post(o, 'stand'), A = put(p.S, { ...both({ a: [o.high ? 168 : 86, o.high ? 20 : 4, 6], h: [-1, 0, 0], g: [0, 1, 0] }), sh: [8, 0] }), B = put(p.S, { ...both({ a: [o.high ? 92 : 86, 84, 8], h: [0, 0, 1], g: [0, 1, 0] }), sh: [-12, 0] })
  return { ...lift(A, B, ['Pull apart', 'Squeeze', 'Return slowly']), gear: [...p.g, { t: 'lines', from: 'RightHandMiddle1', to: ['LeftHandMiddle1'], kind: 'green', r: 0.006 }], cam: [0.4, 0.2], how: [['Set up', p.t + '. Hold a band in front of you at shoulder height, arms straight.'], ['Pull', 'Stretch the band by moving your hands out to the sides and squeezing your shoulder blades together.'], ['Return', 'Bring your hands back slowly.']], pri: ['upper_back', 'shoulders'], secd: ['traps'] }
 }

 F.rotate = o => { // shoulder rotation, standing
  const ext = o.way !== 'int', high = o.high, p = post(o, 'stand'), e = high ? [88, 86, 90] : [6, 88, 90]
  const K = high ? [{ h: [0, -0.25, 1], g: [0, 1, 0.2] }, { h: [0, 0.6, 0.8], g: [0, 0.8, -0.6] }, { h: [0, 1, 0.1], g: [0, 0.1, -1] }] : [{ h: [-0.75, 0, 0.66], g: [0, 1, 0] }, { h: [0, 0, 1], g: [0, 1, 0] }, { h: [0.75, 0, 0.66], g: [0, 1, 0] }]
  const S = k => put(p.S, o.two ? both({ a: e, ...k }) : { l: { a: e, ...k }, r: ONHIP }), [A, M, B] = (ext ? K : K.slice().reverse()).map(S), x = ext ? -1.1 : 1.1, z = ext ? 1.1 : -1.1
  const gear = o.line ? [{ t: 'post', x: high ? 0.45 : x, z: high ? z : 0.15 }, { t: 'lines', from: high ? [0.45, 1.3, z] : [x, 1.1, 0.15], to: ['Left'], handle: 'D', kind: o.line === 'band' ? 'green' : 'rubber', r: o.line === 'band' ? 0.006 : 0.0035 }] : o.none ? [] : [loadGear({ ...o, one: o.two ? 0 : 1 })]
  return { keys: [[0, A], [0.19, M], [0.37, B], [0.47, B], [0.7, M], [0.93, A], [1, A]], phases: P3(ext ? 'Turn out' : 'Turn in', 'Hold', 'Return slowly'), one: o.two ? 0 : 1, gear: [...p.g, ...gear], cam: [0.3, 0.24], how: [['Set up', p.t + (high ? '. Hold your upper arm out at shoulder height with the elbow bent 90°.' : '. Tuck your elbow to your side and bend it to 90°.')], ['Turn', 'Rotate your forearm ' + (high ? (ext ? 'up' : 'down') : (ext ? 'away from' : 'across') + ' your body') + ' without moving your elbow.'], ['Return', 'Come back slowly. Use a light load.']], pri: ['rotator_cuff'], secd: ['shoulders'] }
 }

 F.lyingrotate = o => {
  const ext = o.way !== 'int', S = put(S0, { hip: [0, 0.17, 0], roll: 90, L: { a: [34, 0, 54], ref: 'body' }, R: { a: [30, 0, 50], ref: 'body' }, r: { a: [165, -12, 90], h: [-1, 0.4, 0], loose: [0, 0, 1] }, nk: [0, 0, 12] }), a = h => put(S, { l: { a: [4, 90, 90], h, g: [0, 1, 0] } }), A = a([-0.45, 0, 0.9]), B = a([0.6, 0, 0.8])
  return { ...lift(ext ? A : B, ext ? B : A, ['Turn', 'Hold', 'Lower slowly']), one: 1, gear: [{ t: 'matx' }, loadGear({ ...o, one: 1 })], cam: [0.2, 0.25], how: [['Set up', 'Lie on your side with your elbow tucked to your ribs and bent 90°.'], ['Turn', 'Rotate your forearm ' + (ext ? 'up towards the ceiling.' : 'towards your stomach.')], ['Lower', 'Return slowly. Use a light weight, then swap sides.']], pri: ['rotator_cuff'], secd: ['shoulders'] }
 }

 /* ---------- Hands on something fixed ---------- */
 F.pullup = o => { // grip, w, lsit, band, load, style hang/scap/flex, one
  const gr = o.grip || 'over', w = o.w || (gr === 'over' ? 0.33 : 0.21), H = 2.2, g = gr === 'neutral' ? [0, 0, 1] : GR[gr], leg = b => o.lsit ? { a: [86, 4, 6], ref: 'body' } : { a: [4, 0, b], ref: 'world', pt: 30 }
  const A = put(S0, { hip: [0, 1.15, -0.05], pin: { l: [o.one ? 0.06 : w, H, 0], r: o.one ? null : [-w, H, 0] }, L: leg(48), R: leg(54), ...both({ at: [o.one ? 0.12 : w, w > 0.3 ? 0.46 : 0.52, 0.02], e: [0.5, 0, 0.05], g }), sh: [0, 14], pitch: 2 })
  const B = put(A, { ...both({ at: [w, 0, 0.16], e: [w > 0.28 ? 0.3 : 0.1, -0.6, -0.02], g }), sh: [0, -6], pitch: -10 })
  if (o.one) A.r = B.r = HANG
  let go = lift(A, B, ['Pull up', 'Chin over', 'Lower slowly']), how = [['Set up', 'Hang from the bar with your palms facing ' + { over: 'away', under: 'you', neutral: 'each other' }[gr] + (o.band ? ' and your feet in the band' : '') + '.'], ['Pull', 'Drive your elbows down until your chin is over the bar.'], ['Lower', 'Lower all the way until your arms are straight. Do not swing.']]
  if (o.style === 'hang') { go = hold(A, put(A, { pitch: 4 })); how = [['Set up', 'Take a shoulder-width grip on the bar.'], ['Hang', 'Let your body hang with your arms straight and your shoulders active.'], ['Breathe', 'Hold steady and step down before your grip fails.']] }
  if (o.style === 'flex') { go = hold(B); how = [['Set up', 'Step or jump up so your chin is over the bar.'], ['Hold', 'Keep your elbows down and your chest up.'], ['Lower', 'Lower slowly when you tire.']] }
  if (o.style === 'scap') { A.sh = [0, 20]; go = lift(A, put(A, { sh: [0, -6], pitch: -6 }), ['Pull shoulders down', 'Hold', 'Relax slowly']); how = [['Set up', 'Hang from the bar with straight arms.'], ['Pull', 'Draw your shoulder blades down and back without bending your elbows.'], ['Relax', 'Let your shoulders rise slowly.']] }
  if (o.style === 'neg') { go = { keys: [[0, B], [0.1, B], [0.84, A], [0.9, A], [1, B]], sec: 8, phases: [[0, 'Start at the top'], [0.1, 'Lower slowly'], [0.84, 'Step back up']] }; how = [['Set up', 'Use a box or a small jump to start with your chin over the bar.'], ['Lower', 'Take three to five seconds to lower yourself until your arms are straight.'], ['Reset', 'Step back up to the top. Do not pull yourself up.']] }
  return { ...go, gear: [gr === 'neutral' ? { t: 'neutralbars', h: H, x: w } : { t: 'pullupbar', h: H }, ...(o.band ? [{ t: 'lines', from: [[0, H, 0], [0, H, 0]], to: ['LeftFoot', 'RightFoot'], kind: 'green', r: 0.007 }] : []), ...(o.load ? [{ t: 'beltplate' }] : [])], cam: [2.5, 0.06], how, pri: ['lats'], secd: ['biceps', 'upper_back', ...(o.lsit ? ['abs'] : [])] }
 }

 F.invrow = o => {
  const H = o.trx ? 1.0 : 0.95, w = o.trx ? 0.18 : 0.3, g = o.grip === 'under' ? [1, 0, 0] : o.trx ? [0, 1, 0] : [-1, 0, 0], legs = feet(0.1, o.trx ? 0.8 : 0.86, 6, { hl: -58, k: [0.02, 0.5, 0.1] })
  const A = put(S0, { hip: [0, 0.4, 0.45], pitch: -72, nk: [6, 0, 0], ...legs, ...both({ at: [w, -0.28, 0.43], e: [0.4, -0.3, 0], g }), pin: { l: [w, H, 0], r: [-w, H, 0], feet: [0, 0, 0], free: 1 }, sh: [8, 0] }), B = put(A, { pitch: -56, ...both({ at: [w, -0.2, 0.15], e: [0.25, -0.3, -0.5], g }), sh: [-12, 0] })
  return { ...lift(A, B, ['Pull up', 'Squeeze', 'Lower slowly']), gear: [o.trx ? { t: 'lines', from: [[0.05, 2.3, 0], [-0.05, 2.3, 0]], handle: 'D', kind: 'rubber', r: 0.007 } : { t: 'pullupbar', h: H }], cam: [1.2, 0.14], how: [['Set up', 'Hang under ' + (o.trx ? 'the straps' : 'a bar at about waist height') + ' with your body in a straight line and your heels on the floor.'], ['Pull', 'Bring your chest to your hands, squeezing your shoulder blades together.'], ['Lower', 'Straighten your arms slowly. Keep your hips from sagging.']], pri: ['upper_back', 'lats'], secd: ['biceps', 'shoulders'] }
 }

 /* A straight body on hands and toes. Also used by the core moves. */
 const plank = (o = {}) => { const w = o.w || 0.24, hy = o.hy || 0.02, sh = o.sh || [0.55, 0.47], rise = hy + sh[1] - 0.134 - (o.fy || 0), L = feet(0.09, sh[0] - Math.sqrt(1.7 - rise * rise) - 0.134 + (o.dz || 0), 2, { hl: 66, k: [0.02, 0, 0.3] }); L.L.f[1] = L.R.f[1] = o.fy || 0; return put(S0, { hip: [0, 0.62, 0], pitch: 75, nk: [-12, 0, 0], ...L, pin: { l: [w, hy, 0.5 + (o.dz || 0)], r: [-w, hy, 0.5 + (o.dz || 0)], free: 1, feet: [0, 0, 0] }, sh: [8, 0] }) }
 const PALM = (y, z, e, d) => ({ at: [0.24, y, z > 0.5 ? 0.465 : z], e, open: [0, -1, 0], ow: 1, d: d || [0, 0, 1], cl: 0.06 })
 Object.assign(global.MoveBase, { plank, PALM })

 F.pushup = o => { // w, up (hands raised), feetUp, knees, grip bar/para, pike, style, trx, load, leg
  if (o.wall) {
   const w = o.w || 0.25, S = (d, y, p, e) => put(global.MoveBase.stand(0.1), { hip: [0, 0.9, 0], pitch: p, nk: [-6, 0, 0], ...feet(0.1, -0.35, 4, { hl: 6, k: [0.02, 0, 0.4] }), pin: { l: [w, 1.3, 0.5], r: [-w, 1.3, 0.5], feet: [0, 0, 0] }, ...both({ at: [w, y, d], e, open: [0, 0, 1], ow: 1, d: [0, 1, 0], cl: 0.06 }) }), A = S(0.52, 0.07, 14, [0.35, -0.4, -0.1]), B = S(0.24, 0.17, 29, [0.4, -0.35, -0.3]), sc = o.style === 'scap'
   return { ...(sc ? lower(put(A, { sh: [14, 0] }), put(A, { sh: [-12, 0] }), ['Sink between your shoulders', 'Pause', 'Push away']) : lower(A, B, ['Lower', 'Pause', 'Push back'])), gear: [{ t: 'wall', z: 0.52 }], cam: [1.9, 0.12], how: [['Set up', 'Stand an arm’s length from a wall with your palms flat on it at chest height.'], ['Lower', sc ? 'Keep your elbows straight and let your chest sink towards the wall.' : 'Bend your elbows and bring your chest towards the wall with your body straight.'], ['Push', sc ? 'Push the wall away and spread your shoulder blades.' : 'Push back until your arms are straight.']], pri: ['chest'], secd: ['triceps', 'shoulders'] }
  }
  const w = o.w || 0.27, hy = o.up || 0.02, fy = o.feetUp || 0, H = (y, z, e) => o.grip ? { at: [w, y, z], e, g: o.grip === 'bar' ? [-1, 0, 0] : [0, 1, 0] } : PALM(y, z, e, [o.diamond ? -0.6 : 0, 0, 1])
  const A = put(plank({ w, hy, fy }), both(H(o.pike ? 0.52 : -0.06, o.pike ? 0.1 : 0.53, [0.4, -0.3, 0]))), B = put(A, { ...both(H(o.pike ? 0.2 : fy ? 0.04 : -0.13, o.pike ? 0.12 : 0.2, [w < 0.2 ? 0.1 : 0.35, -0.45, -0.3])), sh: [-2, 0] })
  for (const S of [A, B]) {
   if (o.knees) { S.pin.knee = 0.4275; S.pin.feet = [0, 0.065, -0.23]; S.L = S.R = { a: [0, 0, S === A ? 30 : 16], ref: 'body', pt: 60 } }
   if (o.pike) { delete S.pin.feet; S.pitch = fy ? 150 : 130; S.nk = [-4, 0, 0]; S.L.f[2] = S.R.f[2] = fy ? -0.66 : -0.72; S.L.hl = S.R.hl = 40 }
   if (fy && !o.pike) S.pitch = S === B ? 98 : 88
   if (o.leg) S.L = { a: [-14, 0, 4], ref: 'body', pt: 20 }
  }
  let go = lower(A, B, ['Lower', 'Pause', 'Push up'])
  if (o.style === 'scap') go = lower(put(A, { sh: [16, 0] }), put(A, { sh: [-14, 0] }), ['Sink between your shoulders', 'Pause', 'Push away'])
  if (o.style === 'plus') { const P = put(A, { sh: [-14, 0] }); go = path([[0, A], [0.3, B], [0.38, B], [0.62, A], [0.74, P], [0.84, P], [0.96, A], [1, A]], [[0, 'Lower'], [0.38, 'Push up'], [0.62, 'Spread your shoulder blades']], 5) }
  if (o.style === 'hold') go = hold(o.low ? B : A)
  if (o.style === 'clap') { const J = clone(A); J.pin.l[1] = J.pin.r[1] = hy + 0.14; go = path([[0, A], [0.35, B], [0.42, B], [0.58, J], [0.7, A], [1, A]], [[0, 'Lower'], [0.42, 'Explode up'], [0.7, 'Land softly']], 3) }
  if (o.style === 'rotate') { const T = put(A, { sp: [0, 55, 0], nk: [-10, 30, 0], l: { ...PALM(0, 0, [0.4, 0, 0]), at: [0.72, 0, 0.1], open: [0, 0, 1], d: [1, 0, 0], soft: 1 } }); T.pin.l = null; go = path([[0, A], [0.25, B], [0.45, A], [0.62, T], [0.72, T], [0.9, A], [1, A]], [[0, 'Lower'], [0.25, 'Push up'], [0.45, 'Reach up']], 6) }
  const gear = [{ t: 'mat', z: -0.2 }]
  if (o.trx) gear.push({ t: 'lines', from: [[0.05, 2.3, 0.35], [-0.05, 2.3, 0.35]], handle: 'D', kind: 'rubber', r: 0.007 })
  else if (o.up) gear.push(o.on === 'ball' ? { t: 'medball', r: o.up / 2, fix: [0, o.up / 2, 0.5] } : o.on === 'swiss' ? { t: 'swissball', at: [0, 0.3, 0.5], r: 0.3 } : o.grip === 'para' ? { t: 'parallettes', x: w, h: hy, z: 0.5 } : o.grip === 'bar' ? { t: 'pullupbar', h: hy, z: 0.5 } : o.on === 'bosu' ? { t: 'bosu', at: [0, 0.04, 0.5], flat: 1 } : { t: 'box', h: o.up - 0.02, w: 0.9, d: 0.4, z: 0.52 })
  if (fy) gear.push(o.feetOn === 'swiss' ? { t: 'swissball', at: [0, 0.3, A.L.f[2] + 0.06], r: 0.3 } : o.feetOn === 'trx' ? { t: 'lines', from: [[0.05, 2.2, -0.85], [-0.05, 2.2, -0.85]], to: ['LeftFoot', 'RightFoot'], kind: 'rubber', r: 0.007 } : { t: 'box', h: fy, w: 0.7, d: 0.34, z: A.L.f[2] - 0.02 })
  if (o.load) gear.push({ t: 'backplate' })
  const scap = o.style === 'scap'
  return { ...go, gear, cam: [1.15, 0.18], how: [['Set up', 'Place your hands ' + (w < 0.2 ? 'close together under your chest' : w > 0.33 ? 'well wider than your shoulders' : 'just wider than your shoulders') + (o.trx ? ' in the straps' : o.up ? ' on the raised support' : '') + (fy ? ', with your feet raised' : '') + (o.knees ? ' and your knees on the floor' : '') + '. Make ' + (o.pike ? 'an upside-down V with your hips high' + (fy ? ' over your hands.' : '.') : 'a straight line from head to ' + (o.knees ? 'knees.' : 'heels.'))], [o.style === 'hold' ? 'Hold' : 'Lower', o.style === 'hold' ? 'Keep your body straight and breathe.' : scap ? 'Keep your elbows straight and let your chest sink between your shoulder blades.' : 'Bend your elbows and lower ' + (o.pike ? 'the top of your head towards the floor.' : 'until your chest is just above your hands.')], ['Push', scap ? 'Push the floor away and spread your shoulder blades.' : 'Push back to straight arms without letting your hips sag.' + (o.style === 'plus' ? ' Then push a little further so your shoulder blades spread apart.' : '')]], pri: o.pike ? ['shoulders'] : w < 0.2 ? ['triceps', 'chest'] : ['chest'], secd: o.pike ? ['triceps'] : ['triceps', 'shoulders', 'abs'] }
 }

 F.handstand = o => {
  const leg = { a: [0, 0, 4], ref: 'body', pt: 60 }, S = (y, z) => put(S0, { hip: [0, 1.25, 0], pitch: 178, L: leg, R: leg, pin: { l: [0.24, 0.02, 0.04], r: [-0.24, 0.02, 0.04] }, nk: [-20, 0, 0], ...both({ at: [0.24, y, z], e: [0.5, 0, 0.2], open: [0, 1, 0], d: [0, 0, 1], cl: 0.05 }) }), A = S(0.53, 0.04), B = S(0.2, 0.1)
  return { ...(o.hold ? hold(A) : lower(A, B, ['Lower', 'Pause', 'Press up'])), gear: o.free ? [{ t: 'mat' }] : [{ t: 'wall', z: -0.2 }], cam: [0.9, 0.1], how: [['Set up', o.free ? 'Kick up into a balanced handstand away from the wall, hands shoulder-width and fingers spread.' : 'Kick up into a handstand with your heels near a wall and your hands shoulder-width.'], o.hold ? ['Hold', 'Push the floor away and keep your body tight from hands to toes.'] : ['Lower', 'Bend your elbows and lower your head to just above the floor.'], o.hold ? ['Come down', 'Lower one foot at a time before you tire.'] : ['Press', 'Push back to straight arms. Only try this if you can hold a ' + (o.free ? 'free' : 'wall') + ' handstand safely.']], pri: ['shoulders'], secd: ['triceps', 'abs'] }
 }

 F.dip = o => {
  if (o.bench) {
   const legs = o.feetUp ? feet(0.1, 1.05, 4, { hl: -60, k: [0.02, 0.5, 0.1] }) : o.bent ? feet(0.14, 0.6, 6) : feet(0.12, 0.92, 4, { hl: -50, k: [0.02, 0.5, 0.1] }); if (o.feetUp) legs.L.f[1] = legs.R.f[1] = 0.42
   const S = (y, z, e) => put(S0, { hip: [0, 0.5, 0.16], pitch: -4, ...legs, pin: { l: [0.24, 0.44, 0], r: [-0.24, 0.44, 0], free: 1 }, ...both({ at: [0.24, y, z], e, open: [0, -1, 0], d: [0, 0, 1], cl: 0.2, soft: 1 }) })
   return { ...lower(S(-0.5, -0.16, [0.1, 0, -0.5]), S(-0.24, -0.2, [0.06, 0.05, -0.6]), ['Lower', 'Pause', 'Push up']), gear: [...(o.load ? [{ t: 'lapweight', thigh: 1 }] : []), { t: 'box', w: 1.1, h: 0.42, d: 0.3, z: -0.08, kind: 'pad' }, ...(o.feetUp ? [{ t: 'box', w: 0.8, h: 0.42, d: 0.3, z: 1.05, kind: 'pad' }] : [])], cam: [1.1, 0.16], how: [['Set up', 'Sit on the edge of a bench, hands beside your hips, then slide your hips off the front.'], ['Lower', 'Bend your elbows straight back until your upper arms are close to level.'], ['Push', 'Push up until your arms are straight. Stop if the front of your shoulders hurts.']], pri: ['triceps'], secd: ['chest', 'shoulders'] }
  }
  const x = o.rings ? 0.26 : 0.29, h = 1.18, arm = (y, z, e) => both({ at: [x, y, z], e, g: [0, 0, 1], rad: 0.018 }), leg = b => ({ a: [10, 0, b], ref: 'world', pt: 30 })
  const A = put(S0, { hip: [0, 1.25, 0], pitch: 8, L: leg(70), R: leg(76), pin: { l: [x, h, 0], r: [-x, h, 0] }, ...arm(-0.53, 0.06, [0.1, 0, -0.5]), sh: [0, -4] }), B = put(A, { pitch: 26, nk: [-10, 0, 0], ...arm(-0.24, 0.07, [0.12, 0, -0.6]), sh: [0, 8] })
  if (o.lean) { A.pitch = 22; B.pitch = 40; B.nk = [-18, 0, 0] } else { B.pitch = 16 }
  const still = o.style === 'hold', neg = o.style === 'neg'
  return { ...(still ? hold(A) : o.style === 'shrug' ? lift(put(A, { sh: [0, 14] }), A, ['Push down', 'Hold', 'Relax']) : neg ? { keys: [[0, A], [0.1, A], [0.84, B], [0.9, B], [1, A]], sec: 8, phases: [[0, 'Start at the top'], [0.1, 'Lower slowly'], [0.84, 'Step back up']] } : lower(A, B, ['Lower', 'Pause', 'Push up'])), gear: [o.rings ? { t: 'lines', from: [[x, 2.5, 0], [-x, 2.5, 0]], handle: 'ring', kind: 'rubber', r: 0.008 } : { t: 'dipbars', x, h }, ...(o.load ? [{ t: 'beltplate' }] : []), ...(o.band ? [{ t: 'lines', from: [[x, h, 0], [-x, h, 0]], to: ['LeftLeg', 'RightLeg'], kind: 'green', r: 0.007 }] : [])], cam: [0.9, 0.12], how: still ? [['Set up', 'Push up to straight arms ' + (o.rings ? 'on the rings.' : 'between the bars.')], ['Hold', 'Keep your shoulders down away from your ears and your body still.'], ['Finish', 'Step down before your arms give way.']] : neg ? [['Set up', 'Step or jump up so you start with straight arms.'], ['Lower', 'Take three to five seconds to bend your elbows and lower yourself.'], ['Reset', 'Step back up to the top. Do not push yourself up.']] : [['Set up', 'Push up to straight arms, shoulders down.' + (o.band ? ' Kneel or stand in the band so it holds some of your weight.' : o.load ? ' Hang the weight from a dip belt, or hold a dumbbell between your feet.' : '') + (o.rings ? ' Keep the rings close to your body. Only use rings once bar dips feel easy.' : '')], ['Lower', (o.lean ? 'Lean your chest well forward' : 'Keep your torso close to upright') + ' and bend your elbows until your upper arms are about level.'], ['Push', 'Press back up to straight arms without swinging.']], pri: ['chest', 'triceps'], secd: ['shoulders'] }
 }
})(typeof window !== 'undefined' ? window : globalThis)
