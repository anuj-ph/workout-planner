// Finds repeated names in the list (the same exercise written differently) and writes families.js.
// Usage: node tools/exercises/build_families.js [-v]. Correct a wrong merge in KEEP or SAME below.
const fs = require('fs'), path = require('path'), A = path.join(__dirname, '../../app/src/main/assets/')
global.window = globalThis
;(0, eval)(fs.readFileSync(A + 'exercises.js', 'utf8').replace(/^const /gm, 'var '))
;(0, eval)(fs.readFileSync(A + 'recipes.js', 'utf8'))
const { SAME, KEEP, COMMON, LADDERS, HIDDEN, EXTRA } = require('./families_data.js')
const rows = LIST_RAW.split('\n').map(l => { const [name, g, e, u] = l.split('|'); return { name, g, e, u } })
// Words that only repeat what the movement already is: its usual position, equipment or a longer way of saying it.
const FILL = 'standing regular standard bodyweight the with a an on in from of and your medium conventional powerlifting two both simultaneous strict flat dumbbell dumbbells barbell cable band kettlebell kettlebells rope bar straight machine ez seated bench bent over grip arm single one alternating incline decline floor kneeling neutral suspension smith plate double leverage leg'.split(' ')
const SYN = [[/biceps?|triceps?/g, ''], [/shoulder (press|rotation)/g, '$1'], [/overhead press|military press|overhead military/g, 'press'], [/chest (press|fly)/g, '$1'], [/behind the neck|behind neck/g, 'btn'], [/crossover/g, 'fly'], [/deltoid|delt/g, 'delt'], [/side lateral|side laterals|lateral raise/g, 'lateral raise'], [/step jack|step out jacks/g, 'stepjack'], [/get up/g, 'getup'], [/press down|pushdown|push down/g, 'pushdown'], [/variation|unspecified|position/g, ''], [/extensions/g, 'extension'], [/palms? up/g, ''], [/stretches/g, 'stretch']]
const key = x => {
 let n = x.name.toLowerCase().replace(/[^a-z0-9°/ ]+/g, ' ').replace(/\s+/g, ' '); SYN.forEach(([a, b]) => { n = n.replace(a, b) })
 const r = recipeFor(x)
 const w = n.split(' ').filter(t => t && (r && !r.near && r.id.includes('|') ? !FILL.includes(t) : !['the', 'with', 'a', 'on', 'standing', 'regular'].includes(t))).map(t => t.replace(/s$/, '')).sort().join(' ')
 return (r ? r.id : '-') + '#' + (r && r.near ? 'near' : '') + '#' + w
}
const groups = {}
rows.forEach(x => { if (!KEEP.includes(x.name)) (groups[key(x)] = groups[key(x)] || []).push(x) })
const hidden = HIDDEN.join(';').split(';'), extra = EXTRA.join(';').split(';'), common = COMMON.join(';').split(';').map(s => s.trim()).filter(Boolean), same = {}
const fixed = Object.fromEntries(Object.entries(SAME).flatMap(([to, l]) => l.split(';').map(n => [n.trim(), to])))
Object.values(groups).forEach(g => {
 if (g.length < 2) return
 // The best known name stands for the group, else the one that names its equipment, else the shortest.
 const gear = n => /barbell|dumbbell|cable|kettlebell|band|machine|suspension/i.test(n)
 const to = g.slice().sort((a, b) => !!fixed[a.name] - !!fixed[b.name] || common.includes(b.name) - common.includes(a.name) || gear(b.name) - gear(a.name) || a.name.length - b.name.length)[0].name
 g.forEach(x => { if (x.name !== to) same[x.name] = to })
})
Object.assign(same, fixed)
for (const n in same) { let t = same[n], k = 0; while (same[t] && k++ < 9) t = same[t]; same[n] = t }
const out = {}; Object.entries(same).forEach(([n, t]) => { (out[t] = out[t] || []).push(n) })
const known = new Set(rows.map(x => x.name)), guided = JSON.parse(fs.readFileSync(path.join(__dirname, 'guided.json'), 'utf8'))
const text = JSON.stringify([...Object.keys(out)])
;(0, eval)(fs.readFileSync(A + 'library.js', 'utf8').replace(/^const /gm, 'var ').split('/* Every exercise')[0].split('/* The demonstration')[0])
CATALOG.forEach(x => known.add(x.name))
const bad = [...Object.keys(same), ...Object.values(same), ...common, ...hidden, ...extra, ...LADDERS.flatMap(l => l.steps), ...KEEP].filter(n => !known.has(n))
const main = n => same[n] || n
const keep = new Set([...common, ...extra, ...LADDERS.flatMap(l => l.steps)].map(main)), own = new Set(CATALOG.map(x => x.name))
const left = rows.filter(x => !same[x.name] && !own.has(x.name) && !keep.has(x.name) && (hidden.includes(x.name) || !recipeFor(x) || recipeFor(x).near)).map(x => x.name)
const merged = [...common, ...LADDERS.flatMap(l => l.steps)].filter(n => same[n])
if (bad.length) console.log('NOT IN THE LIST:', [...new Set(bad)].join('; '))
if (merged.length) console.log('COMMON BUT MERGED:', merged.map(n => n + ' -> ' + same[n]).join('; '))
console.log(Object.keys(same).length + ' repeats merged into ' + Object.keys(out).length + '; ' + common.length + ' common; ' + (known.size - Object.keys(same).length) + ' left, ' + (known.size - Object.keys(same).length - left.length) + ' shown')
if (process.argv.includes('-v')) Object.entries(out).sort().forEach(([t, l]) => console.log(t + ' = ' + l.join('; ')))
fs.writeFileSync(A + 'families.js', `/* Written by tools/exercises/build_families.js. Edit families_data.js there instead.
   Repeated names, the everyday exercises, and the easier-to-harder ladders. */
const SAME_RAW=\`${Object.entries(out).map(([t, l]) => t + '|' + l.join('|')).join('\n')}\`
const COMMON_RAW=\`${[...new Set(common.map(main))].join('|')}\`
const HIDDEN_RAW=\`${left.join('|')}\`
const LADDERS=${JSON.stringify(LADDERS.map(l => ({ ...l, steps: l.steps.map(main) }))).replace(/\},\{/g, '},\n {')}
`)
