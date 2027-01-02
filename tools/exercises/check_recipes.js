// Lists which movement each exercise uses, and the names that have none. Usage: node check_recipes.js [-v]
const fs = require('fs'), path = require('path'), A = path.join(__dirname, '../../app/src/main/assets/')
global.window = globalThis
;(0, eval)(['exercises.js', 'families.js', 'library.js'].map(f => fs.readFileSync(A + f, 'utf8')).join('\n').replace(/^const /gm, 'var '))
;(0, eval)(fs.readFileSync(A + 'recipes.js', 'utf8'))
const by = {}, none = []; let near = 0
LIBRARY.filter(x => !x.own).forEach(x => { const r = recipeFor(x); if (!r) none.push(x.name); else { near += r.near; (by[r.id] = by[r.id] || []).push(x.name + (r.near ? ' ~' : '')) } })
const ids = Object.keys(by).sort()
if (process.argv.includes('-i')) process.stdout.write(JSON.stringify(ids.filter(i => i.includes('|')).map(i => [i, by[i]])))
else {
 console.log(ids.length + ' different demonstrations, ' + near + ' closest matches, ' + none.length + ' without: ' + none.join('; '))
 if (process.argv.includes('-v')) ids.forEach(i => console.log(i + ' :: ' + by[i].join('; ')))
}
