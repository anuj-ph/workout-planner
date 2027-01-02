/* Which movement, grip, position and equipment shows each exercise, worked out from its name.
   recipeFor returns {id, near}: near means the closest movement we can show, not an exact match. */
;(function (global) {
 'use strict'
 const has = (n, rx) => rx.test(n)
 /* What the name says about equipment, side, position and grip. */
 function read(n) {
  const o = {}
  if (has(n, /single[- ]arm|one[- ]arm|contralateral/)) o.one = 1
  if (has(n, /alternating/)) o.alt = 1
  if (has(n, /ez[- ]bar|cambered/)) o.gear = 'ezbar'
  else if (has(n, /dumbbell|two-arm dumb/)) o.gear = 'dumbbells'
  else if (has(n, /kettlebell|bottoms-up/)) o.gear = 'kettlebells'
  else if (has(n, /\bplate\b(?!-load)/)) o.gear = 'plate'
  else if (has(n, /medicine ball|dead ball|weighted ball|atlas/)) o.gear = 'medball'
  else if (has(n, /barbell|smith|axle|fat bar|straight bar|pin press|board press|\bbar\b/)) o.gear = 'barbell'
  if (has(n, /cable|pulley|rope(?! climb)/) && !has(n, /battle|jump rope/)) { o.line = 'cable'; delete o.gear; if (has(n, /rope/)) o.handle = 'rope'; else if (has(n, /\bbar\b/)) o.handle = 'bar' }
  else if (has(n, /\bbands?\b/) && !o.gear) o.line = 'band'
  if (has(n, /stability ball|swiss/)) o.post = 'swiss'
  else if (has(n, /half-kneeling/)) o.post = 'half'
  else if (has(n, /kneeling/)) o.post = 'kneel'
  else if (has(n, /incline/)) o.post = 'incline'
  else if (has(n, /decline/)) o.post = 'decline'
  else if (has(n, /floor/)) o.post = 'floor'
  else if (has(n, /seated|sitting/)) o.post = 'seated'
  else if (has(n, /standing/)) o.post = 'stand'
  if (has(n, /reverse[- ]grip|underhand|supinated|palms[- ]up/)) o.grip = 'under'
  else if (has(n, /neutral|hammer|palms in\b|hex press|squeeze press/)) o.grip = 'neutral'
  else if (has(n, /overhand|pronated|palms[- ]down/)) o.grip = 'over'
  if (has(n, /close[- ]grip|narrow/)) o.w = 0.17
  else if (has(n, /wide/)) o.w = 0.44
  return o
 }
 const pick = (o, ...keys) => Object.fromEntries(keys.filter(k => o[k] !== undefined).map(k => [k, o[k]]))
 const load = (o, n) => has(n, /goblet/) ? (o.gear === 'kettlebells' ? 'gobletkb' : 'goblet') : has(n, /sandbag|backpack|keg|log\b|bag\b/) ? 'sandbag' : o.gear === 'plate' ? 'plate' : o.gear === 'medball' ? 'ball'
  : has(n, /zercher/) ? 'zercher' : has(n, /overhead/) ? (o.gear === 'barbell' || !o.gear ? 'over' : 'overdb')
  : has(n, /front/) && !has(n, /front-foot|front foot/) ? (o.gear === 'kettlebells' ? 'rackkb' : o.gear === 'dumbbells' ? 'rackdb' : 'front') : has(n, /racked/) ? 'rackkb'
  : o.gear === 'dumbbells' ? 'dbs' : o.gear === 'kettlebells' ? 'kbs' : o.gear === 'barbell' || o.gear === 'ezbar' ? 'back' : has(n, /weighted/) ? 'goblet' : undefined
 const rails = (n, id) => id // smith frame is added below
 const N = { near: 1 }

 /* First match wins. Each gives [family, options, {near}] or a guide id, or null for "can't be shown". */
 const R = [
  /* No honest demonstration in a gym scene */
  [/(?<!prone )swim(?!mers)|aqua|mount\)|grappling|arm wrestl|piggyback run|kickboard|snakes\b|snake move|moving claw|pyramid|de hover|spell caster|rolling hills|runner's 5|upper body freeze|cluster$|circus bell|tap backs|rack delivery|climb hand|partner help|side to side$|single-arm against wall|pass through \/ shoot|the straddle|flat-footed|leap frog|car driv|conan|tabata|freestyle|pirate ships|hip toss|judo flip/, () => null],

  /* Machines with their own guide */
  [/^machine (horizontal )?leg press|single-leg (45° )?leg press|seated leg press|narrow stance leg press|partner leg press|smith leg press/, (n) => has(n, /partner|smith/) ? ['@leg_press', {}, N] : '@leg_press'],
  [/lying .*leg curl|leg curl.*lying/, (n, o) => o.line ? ['legcurl', { line: 'band' }, N] : ['@lying_hamstring_curl', {}, has(n, /single|alternat/) ? N : 0]],
  [/stair|step ?mill|versaclimber/, n => ['stairs', {}, has(n, /versa/) ? N : 0]],
  [/arc trainer|elliptical/, () => ['@cross_trainer_elliptical', {}, 0]],
  [/rower|rowing|ergometer/, n => ['@rowing', {}, has(n, /outdoor/) ? N : 0]],
  [/recumbent|air bike|assault bike|fan bike|spin bike|cycling|steady state ride|triathlon|endurance steady|stationary cycl|reverse pedal/, n => ['@bike', {}, has(n, /recumbent|air|assault|fan|reverse|triath/) ? N : 0]],
  [/ski ?erg|ski machine|double poling/, () => ['straightpull', { line: 'cable', handle: 'rope' }, N]],
  [/treadmill|assault runner/, n => has(n, /walk/) ? ['walk', { on: 'treadmill' }] : ['run', { on: 'treadmill', ...(has(n, /sprint/) ? { knee: 74, sec: 0.6 } : {}) }]],
  [/(?<!lunge with )torso rotation|cable twist|horizontal cable twist|cable russian|resisted rotation/, (n, o) => ['chop', { dir: 'flat', line: 'cable' }, has(n, /machine|selector|russian|suspension/) ? N : 0]],
  [/hack squat|pendulum|v-squat|lying machine squat/, (n, o) => has(n, /barbell hack/) ? ['deadlift', { gear: 'barbell' }, N] : has(n, /landmine/) ? ['landmine', { style: 'squat' }, N] : has(n, /good morning/) ? ['morning', {}, N] : ['squat', { load: 'back', lean: 14, rails: 1 }, N]],

  /* Foam rolling */
  [/foam roll|massage/, n => ['roll', { part: has(n, /quad/) ? 'quads' : has(n, /adduct/) ? 'adductor' : has(n, /tibialis/) ? 'shins' : has(n, /calf/) ? 'calves' : has(n, /hamstring/) ? 'hams' : has(n, /it band/) ? 'itb' : has(n, /peron/) ? 'peroneal' : has(n, /\blat\b/) ? 'lats' : has(n, /lower back/) ? 'lowerback' : has(n, /neck/) ? 'neck' : has(n, /piriformis|glute/) ? 'glutes' : 'upperback' }, has(n, /brachialis|extension/) ? N : 0], n => !has(n, /foot foam|over foam/)],
  [/foot foam/, () => ['footroll', {}]],

  /* Whole-body lifts */
  [/get-?up\b/, (n, o) => ['getup', { gear: has(n, /dumbbell/) ? 'dumbbells' : undefined }, has(n, /sandbag|squat|lunge/) ? N : 0]],
  [/windmill/, (n, o) => ['windmill', { gear: n === 'windmills' ? 'none' : o.gear === 'dumbbells' ? 'dumbbells' : undefined }, has(n, /double/) ? N : 0]],
  [/thruster|squat press|press squat|wall ball$|ball squat press|squat with overhead raise/, (n, o) => has(n, /landmine/) ? ['landmine', { style: 'squat', press: 1, one: 0 }, o.one ? N : 0] : ['thruster', { load: has(n, /ball|tyre/) ? 'ball' : o.gear === 'kettlebells' ? 'rackkb' : o.gear === 'dumbbells' ? 'rackdb' : has(n, /bodyweight/) ? 'ball' : 'front', one: o.one }, has(n, /tyre|bodyweight/) ? N : 0]],
  [/devil press|man maker/, () => ['burpee', { load: 'dumbbells' }, N]],
  [/swing(?!.*lunge)(?! punch)/, (n, o) => has(n, /leg/) ? ['stretch', { kind: 'legswing', side: has(n, /side/) ? 1 : 0 }] : has(n, /(?<!single-)arm swing/) ? ['stretch', { kind: 'armswing' }] : has(n, /sledge/) ? ['sledge', {}] : ['swing', { one: o.one || has(n, /hand-to/) ? 1 : 0, gear: o.gear === 'dumbbells' ? 'dumbbells' : undefined }, has(n, /side|high pull|hand-to|vertical/) ? N : 0]],
  [/sledgehammer/, () => ['sledge', {}]],
  [/landmine clean/, () => ['landmine', { style: 'squat', press: 1 }, N]],
  [/snatch[- ]grip.*press/, (n, o) => ['ohp', { gear: 'barbell', behind: 1, w: 0.44, post: o.post === 'seated' ? 'seated' : undefined, back: o.post === 'seated' ? 1 : 0 }]],
  [/snatch balance|jerk balance|squat jerk|jerk dip|drop snatch/, n => ['jerk', { squat: has(n, /squat|snatch/) ? 1 : 0, behind: has(n, /snatch/) ? 1 : 0, split: has(n, /jerk balance/) ? 1 : 0 }, has(n, /dip/) ? N : 0]],
  [/^(?!.*clean).*\bjerk\b/, (n, o) => ['jerk', { split: has(n, /split/) ? 1 : 0, gear: o.gear, one: o.one }]],
  [/\b(clean|snatch)\b(?!.*(deadlift|balance))|log lift|keg load|sandbag load|shouldering|dead ball clean|atlas stone/, (n, o) => {
   if (has(n, /clean[- ]grip/)) return ['squat', { load: 'front' }]
   const sn = has(n, /snatch/), odd = has(n, /sandbag|log|keg|dead ball|atlas|load/)
   return ['clean', { kind: sn ? 'snatch' : undefined, gear: odd || !o.gear || o.gear === 'medball' ? undefined : o.gear, one: o.one || (o.gear === 'kettlebells' && !has(n, /double|two-arm|alternating hang/)) ? 1 : 0, hang: has(n, /hang|block/) && o.gear !== 'kettlebells' ? 1 : 0, squat: !has(n, /power|muscle|press|pull|shrug|kettlebell|dumbbell|sandbag|log|keg|ball|hang clean/) ? 1 : 0, pull: has(n, /high pull/) ? 'high' : has(n, /pull|shrug/) ? 'shrug' : undefined, dead: /kettlebell|dead clean|hang clean$/.test(n) && has(n, /dead clean/) ? 1 : 0, then: has(n, /split jerk|and jerk|& jerk/) ? 'split' : has(n, /press/) ? 'press' : undefined }, odd || has(n, /split (clean|snatch)|circus|alternating|bottoms/) ? N : 0] }],
  [/high pull(?!ey|-?down)/, (n, o) => ['clean', { pull: 'high', gear: o.gear === 'medball' || !o.gear ? undefined : o.gear, one: o.gear === 'kettlebells' ? 1 : 0, hang: has(n, /sumo/) || o.gear === 'kettlebells' ? 0 : 1 }, has(n, /sumo|sandbag/) ? N : 0]],
  [/tyre flip|tire flip/, () => ['tyre', {}]],
  [/sled|prowler|drag with press|backward drag|\brickshaw carry|resisted bear/, (n, o) => has(n, /bear crawl/) ? ['crawl', {}, N] : has(n, /rickshaw/) ? ['carry', { load: 'trap' }, N] : has(n, /pull|row|backward|drag/) && !has(n, /forward|harness/) ? ['sled', { pull: 1 }, has(n, /row|overhead|triceps/) ? N : 0] : ['sled', {}, has(n, /harness|drag|sprint|fly|triceps/) ? N : 0]],
  [/carry|farmer|one-hand plate hold|overhead hold|walk.*(yoke)|yoke walk|waiter|suitcase walk|rucking|front rack march/, (n, o) => has(n, /lunge/) ? 0 : ['carry', { load: has(n, /sandbag|bear hug|fireman/) ? 'sandbag' : has(n, /yoke|ruck/) ? 'back' : has(n, /trap/) ? 'trap' : has(n, /front rack|racked|march/) ? (o.gear === 'dumbbells' ? 'rackdb' : 'rackkb') : has(n, /overhead|waiter/) ? 'overdb' : has(n, /plate|pinch/) ? 'dbs' : o.gear === 'kettlebells' ? 'kbs' : 'dbs', one: o.one || has(n, /waiter|suitcase/) ? 1 : 0 }, has(n, /yoke|ruck|fireman|plate|pinch|hold/) ? N : 0]],
  [/battle rope|rope (wave|slam)|(alternating|in and out|in-out|double|side to side|outside|inside) (rope )?wave|(inside|outside) circles/, n => ['ropes', { both: has(n, /slam|double|jack/) ? 1 : 0 }, has(n, /in.?(and)?.?out|side to side|jack|circles|russian|snake/) ? N : 0]],
  [/rope climb|climb/, n => has(n, /mountain|hill/) ? 0 : ['ropeclimb', {}], n => !has(n, /mountain|hill/)],
  [/(ball|overhead|lateral|rainbow|seated|rotational|jump|dead ball|burpee) ?(rotational |pick-up and |seated )?(slam|throwdown)/, (n, o) => has(n, /burpee/) ? ['burpee', {}, N] : ['slam', { side: has(n, /lateral|rainbow|rotational/) ? 1 : 0 }, has(n, /seated|jump|single/) ? N : 0]],
  [/throw|chest pass|scoop|ball toss|medicine ball.*pass|heavy bag thrust|chest push|ball pass/, n => ['slam', { style: has(n, /chest|push|thrust/) ? 'chest' : has(n, /rotation|side/) ? 'side' : 'over', scoop: has(n, /scoop|backward/) ? 1 : 0 }, has(n, /supine|seated|partner|leg throw|catch|lunge|shoulder|sit-up|single|backward|stance|heavy/) ? N : 0]],
  [/halo|around the world|around-the-body|figure 8|figure-8|round the world/, (n, o) => has(n, /superman/) ? ['superman', { style: 'angel' }, N] : has(n, /squat/) ? ['squat', { load: 'gobletkb' }, N] : ['chop', { gear: o.gear === 'dumbbells' ? 'dumbbells' : 'kettlebells', dir: 'flat' }, N]],

  /* Floor movement and cardio */
  [/burpee|squat thrust|sprawl/, (n, o) => ['burpee', { push: has(n, /half|squat thrust|sprawl|low/) ? 0 : undefined, jump: has(n, /thrust|sprawl/) ? 0 : undefined }, has(n, /box|over|bosu|partner|sandbag|slider|suspension|tyre|slam|double/) ? N : 0]],
  [/inchworm|walkout|walk-out/, n => has(n, /hamstring/) ? ['hipthrust', { march: 1 }, N] : ['inchworm', {}, has(n, /wheel|push-up/) ? N : 0]],
  [/crab walk/, () => ['crawl', { crab: 1 }]],
  [/bear plank/, () => ['crawl', { hold: 1 }]],
  [/crawl|centipede|alligator|wheelbarrow walk/, n => ['crawl', {}, has(n, /bear crawl$/) ? 0 : N]],
  [/jump rope|unders\b|skipping$|^skipping|criss cross|double bounce/, n => has(n, /row|face pull/) ? ['@cable_face_pull_with_rope_attachment', {}, N] : ['skip', { alt: has(n, /alternating/) ? 1 : 0, double: has(n, /double unders/) ? 1 : 0 }, has(n, /criss/) ? N : 0]],
  [/jumping jacks?|star jump|step jack|seal jack|jacks$/, n => has(n, /plank/) ? ['plank', { style: 'jack', on: has(n, /slider/) ? 'slide' : undefined }] : has(n, /star/) ? ['jump', { star: 1 }] : has(n, /battle/) ? ['jack', { half: 1 }, N] : ['jack', { step: has(n, /step/) ? 1 : 0 }]],
  [/mountain climb/, (n, o) => ['plank', { style: 'climb', cross: has(n, /cross|twist/) ? 1 : 0, feetUp: has(n, /decline/) ? 0.4 : has(n, /suspension/) ? 0.3 : undefined, on: has(n, /suspension/) ? 'trx' : has(n, /slider/) ? 'slide' : undefined }, has(n, /bosu|incline|medicine|parallette|wheel|bridge/) ? N : 0]],
  [/high knees|knees? drive$|a-skip|b-skip|clinch knees|lateral high|running in place|linear acceleration wall|cross knee/, n => has(n, /plank/) ? ['plank', { style: 'climb', cross: 1 }] : has(n, /step-up|hanging/) ? 0 : ['run', { knee: 90, place: 1, sec: has(n, /skip/) ? 1.2 : 0.8 }, has(n, /b-skip|clinch|lateral|wall|linear/) ? N : 0], n => !has(n, /step-up|hanging/)],
  [/butt kick/, n => ['run', { butt: 1, place: 1 }, has(n, /single|double/) ? N : 0]],
  [/march(?!.*(bridge|press))|knee hugs|standing knee (raise|drive)|warrior lunge/, n => has(n, /bridge/) ? ['hipthrust', { march: 1 }] : ['march', {}, has(n, /band|hug|warrior/) ? N : 0]],
  [/frankenstein|toy soldier|front leg raise|switch kick(?!.*flutter)/, n => has(n, /squat/) ? ['squat', { load: 'front' }, N] : ['march', { straight: 1 }, has(n, /switch/) ? N : 0]],
  [/kick(?!.*(back|flutter|scissor|donkey|stand))(?!stand)|teep|knee strike/, n => has(n, /squat kick/) ? ['squat', {}, N] : has(n, /low kick.*jab|combo/) ? ['punch', { bag: 1 }, N] : has(n, /side kicks/) ? ['hipside', { band: 1 }] : ['kick', { bag: has(n, /low|round|teep|back/) ? 1 : 0, side: has(n, /round|side/) ? 1 : 0 }, has(n, /low|round|mummy|spin|dragon|butter/) ? N : 0], n => !has(n, /flutter|scissor|donkey|swim/)],
  [/spinning back kick/, () => ['kick', { bag: 1 }, N]],
  [/punch|jab|boxing|boxer|uppercut|hooks?\)|hook$|body shots|elbow strikes|ali shuffle/, n => has(n, /sit-up/) ? ['crunch', { sit: 1, arms: 'reach' }, N] : has(n, /superman/) ? ['superman', {}, N] : has(n, /hamstring/) ? ['legcurl', {}, N] : ['punch', { up: has(n, /upper/) ? 1 : 0, hook: has(n, /hook|elbow/) ? 1 : 0, bag: has(n, /body|elbow/) ? 1 : 0 }, has(n, /elbow|shuffle|step|side/) ? N : 0]],
  [/lateral shuffle|shuffle|carioca|agility|ladder|icky|slalom|cone|-drill|drill$|mirror|river dance|quick step|step touch|step out|in and outs?\b(?!.*wave)|suicide|shuttle|zig-?zag|hop ?scotch/, n => has(n, /hip hinge drill/) ? ['morning', { load: 'hips' }] : has(n, /in and outs/) ? ['seatedknee', {}] : has(n, /hop|scotch/) ? ['jump', { style: 'side' }, N] : has(n, /kneeling arm/) ? ['march', {}, N] : has(n, /lateral|shuffle|carioca|mirror|step/) ? ['shuffle', {}, has(n, /lateral shuffle$/) ? 0 : N] : ['run', { knee: 60, sec: 0.7 }, N]],
  [/skater|skating/, () => ['jump', { style: 'skater' }]],
  [/toe taps?|box skip|box shuffle/, n => ['steptap', { ball: has(n, /ball|bosu/) ? 1 : 0, tyre: has(n, /tyre/) ? 1 : 0 }, has(n, /bosu|shuffle/) ? N : 0]],
  [/duck walk/, () => ['squat', { iso: 1 }, N]],
  [/monster walk|band lateral walk|x band walk|band walk/, () => ['shuffle', { band: 1, slow: 1 }]],
  [/backpedal|backward run/, () => ['run', { back: 1, knee: 30, lean: -2 }]],
  [/hiking|^(outdoor |fast |backward )?walking$|backward walk|fast walking|trail running|calf raise walk|toe walk|heel walk/, n => ['walk', { back: has(n, /backward/) ? 1 : 0, toes: has(n, /calf|toe/) ? 1 : 0 }, has(n, /hiking|trail|heel/) ? N : 0]],
  [/sprint|snake drill|parachute|run\b|running|runs$|jog|stride|stop-and-go|two-foot|power bursts|hill (climb|sprint)|relay|traverse|double time/, n => has(n, /lunge/) ? ['lunge', { jump: 1 }, N] : has(n, /traverse/) ? null : ['run', has(n, /sprint|power|hill/) ? { knee: 74, lean: 14, sec: 0.6 } : {}, has(n, /bench|hill|partner|suspension|sandbag|stop|two-foot|stride|relay|side|snake|parachute/) ? N : 0], n => !has(n, /push-up|stretch/)],
  [/box jump|bench jump|tyre box jump|jump into tyre|rocket jump$/, n => ['jump', { style: has(n, /rocket/) ? 'up' : 'box' }, has(n, /lateral|seated|single|repeated|tyre|dumbbell/) ? N : 0]],
  [/depth jump|drop to|landing|snap-down/, n => has(n, /push-up/) ? ['pushup', { style: 'clap' }, N] : ['jump', { style: 'drop', jump: has(n, /jump|leap/) ? 1 : 0 }, has(n, /single|2-to-1|snap/) ? N : 0]],
  [/broad jump|long jump|\bbounds?\b|backward jumping|frog (hop|jump)|hurdle|quick leap/, n => ['jump', { style: has(n, /lateral/) ? 'skater' : 'broad' }, has(n, /broad jump$/) ? 0 : N]],
  [/tuck jump|knee tuck jump/, () => ['jump', { tuck: 1 }]],
  [/(single-leg|one-leg).*(hop|jump|push-off)|triple hop|hop-over|jumps? over|lateral (hop|jump)|skiers?\b|side hop/, n => has(n, /single|triple/) ? ['jump', { style: has(n, /lateral/) ? 'side' : 'one' }, has(n, /romanian|progression|triple|off/) ? N : 0] : ['jump', { style: 'side' }, has(n, /bosu|plank|skier/) ? N : 0]],
  [/(lunge|split|scissors) jump|jump lunge|plyo lunge|split squat jump/, () => ['lunge', { jump: 1 }]],
  [/jump squat|squat jump|pop squat|speed squat/, (n, o) => ['squat', { jump: 1, load: has(n, /weighted/) ? 'dbs' : o.gear && !has(n, /pistol/) ? load(o, n) : undefined }, has(n, /pistol|kneeling|tyre|suspension|double|bosu/) ? N : 0]],
  [/vertical jump|bell jump|power skip|jumps \(|rocket|180° turn|leap/, n => ['jump', {}, has(n, /vertical/) ? 0 : N]],

  /* Stretches and mobility */
  [/world's greatest|spiderman stretch|groiners|runner's stretch/, n => ['stretch', { kind: 'worlds' }, has(n, /greatest/) ? 0 : N]],
  [/cat[- ](cow|camel|stretch)/, () => ['stretch', { kind: 'catcow' }]],
  [/downward dog|downward facing/, () => ['stretch', { kind: 'downdog' }]],
  [/cobra|press-up mobility|locust|ab stretch/, n => ['stretch', { kind: 'cobra', move: has(n, /press-up/) ? 1 : 0 }, has(n, /locust|ab str/) ? N : 0]],
  [/child|rock-backs/, n => has(n, /frog|adductor/) ? ['stretch', { kind: 'frog' }, N] : ['stretch', { kind: 'child' }]],
  [/thread the needle/, () => ['stretch', { kind: 'trot', thread: 1 }]],
  [/thoracic rotation|open book|supine t chest/, n => ['stretch', { kind: 'trot' }, has(n, /quadruped/) ? 0 : N]],
  [/pigeon/, () => ['stretch', { kind: 'pigeon' }]],
  [/figure-?\s?four stretch|ankle on the knee|lying glute|seated glute|it band and glute|90\/90 hip|half lotus|piriformis/, n => ['stretch', { kind: 'figure4', sit: has(n, /seated/) ? 1 : 0 }, has(n, /90|lotus|it band/) ? N : 0]],
  [/knees?[- ]to[- ]chest|hug knees|one knee to|knee across|lying spinal twist|spinal stretch|crossover$|iron cross|side-lying floor|windshield wiper with bent|lower back stretch|hip flexion range/, n => has(n, /cable/) ? ['fly', { post: 'stand', line: 'cable' }, N] : has(n, /across|twist|spinal|iron|side-lying|wiper|crossover/) && !has(n, /band|lying crossover/) ? ['stretch', { kind: 'lietwist', move: has(n, /wiper|iron/) ? 1 : 0 }] : has(n, /crossover/) ? ['fly', { post: has(n, /lying/) ? 'lie' : 'stand', line: 'band' }] : has(n, /chair/) ? ['stretch', { kind: 'seatfold' }, N] : ['stretch', { kind: 'kneechest', both: has(n, /knees/) ? 1 : 0 }], n => !has(n, /crossover (push|rev)|suspension|cable crossover|low cable/)],
  [/butterfly stretch|seated groin|bent leg groin|^adductor$|adductor\/groin$|groin and back/, () => ['stretch', { kind: 'butterfly' }]],
  [/(adductor|groin).*stretch|side lunge adductor/, n => ['stretch', { kind: 'sidelunge' }, has(n, /side lunge/) ? 0 : N]],
  [/hip flexor/, n => ['stretch', { kind: 'hipflexor' }, has(n, /kneeling/) ? 0 : N]],
  [/quad stretch/, n => ['stretch', { kind: 'quad', lie: has(n, /side|prone|back/) ? 1 : 0 }, has(n, /prone|back|quadruped|elevated|couch/) ? N : 0]],
  [/hamstring.*stretch|hamstring and calf|^(seated|lying|prone manual) hamstring$|leg-up|leg extended stretch|upper back-leg grab|rom hamstring/, n => ['stretch', has(n, /seated/) ? { kind: 'seatfold' } : has(n, /lying|90\/90|band|prone/) ? { kind: 'lyingham', strap: has(n, /band/) ? 1 : 0 } : has(n, /leg-up|extended|elevated/) ? { kind: 'heelup', h: 0.42 } : { kind: 'hamstring' }, has(n, /suspension|prone|grab/) ? N : 0]],
  [/calf stretch|soleus|achilles|peroneals stretch|posterior tibialis|dorsiflexion|ankle rocks/, n => ['stretch', { kind: 'calf', bent: has(n, /soleus|achilles|dorsi|rocks/) ? 1 : 0 }, has(n, /seated|peron|posterior|band/) ? N : 0]],
  [/ankle (circles|flexion|dorsi|plantar|inversion|eversion|pump)|foot (circles|eversion|inversion)/, () => ['stretch', { kind: 'ankle' }]],
  [/wrist (ext|flex).*(stretch|mobility)|wrist flexion\/|forearm stretch/, n => ['stretch', { kind: 'wrist', up: has(n, /extensor/) ? 1 : 0 }]],
  [/wrist circles|finger/, () => ['stretch', { kind: 'wrist' }, N]],
  [/triceps.*stretch|overhead triceps$/, () => ['stretch', { kind: 'triceps' }]],
  [/cross-body shoulder|shoulder stretch|rear delt stretch|posterior shoulder/, () => ['stretch', { kind: 'cross' }]],
  [/(chest|doorway|biceps|deltoid).*stretch|doorway stretch|elbows back|seated biceps|seated front deltoid|shoulder opening/, n => ['stretch', { kind: 'chest', door: has(n, /door|wall|post/) ? 1 : 0 }, has(n, /ball|biceps|deltoid|suspension|chin/) ? N : 0], n => !has(n, /chin to/)],
  [/chin to chest|chin tuck|neck retraction/, () => ['stretch', { kind: 'neck', dir: 'front' }]],
  [/looking at ceiling|neck extension/, () => ['stretch', { kind: 'neck', dir: 'back', move: 1 }]],
  [/neck (flexion|curl)/, () => ['stretch', { kind: 'neck', dir: 'front', move: 1 }]],
  [/neck (head )?turns?/, () => ['stretch', { kind: 'neck', dir: 'turn', move: 1 }]],
  [/lateral neck|neck raise|neck endurance/, () => ['stretch', { kind: 'neck', move: 1 }]],
  [/neck (hold|resistance|press)|isometric neck|harness neck/, n => has(n, /behind/) ? 0 : ['stretch', { kind: 'neckiso', dir: has(n, /side|lateral/) ? 'side' : has(n, /prone|harness/) ? 'back' : 'front' }, has(n, /plate|harness|press/) ? N : 0], n => !has(n, /behind|guillotine/)],
  [/overhead lat|lat stretch/, () => ['stretch', { kind: 'lat' }, 0]],
  [/upper back stretch|middle back stretch|dynamic back|upper body stretch/, () => ['stretch', { kind: 'upperback' }]],
  [/overhead stretch|upward stretch|thoracic extension/, () => ['stretch', { kind: 'overhead' }, 0]],
  [/lateral stretch|side bend stretch|mermaid|side stretch/, n => ['sidebend', { stretch: 1 }, has(n, /mermaid/) ? N : 0]],
  [/seated (oblique twist|spinal twist)|chair.*twist/, n => ['stretch', { kind: 'sittwist', chair: 0 }]],
  [/arm circles|shoulder circles|elbow circles/, n => has(n, /slider/) ? ['plank', { style: 'reach', high: 1 }, N] : has(n, /shoulder/) ? ['stretch', { kind: 'shrugroll' }] : ['stretch', { kind: 'circles', small: has(n, /elbow/) ? 1 : 0 }]],
  [/dynamic chest|^claps$/, () => ['stretch', { kind: 'armswing' }]],
  [/wall slide|wall walk/, n => has(n, /walk/) ? ['handstand', { hold: 1 }, N] : ['stretch', { kind: 'wallslide' }]],
  [/hip circles|knee circles/, n => ['stretch', { kind: 'hipcircle', leg: has(n, /knee|standing/) ? 1 : 0 }, has(n, /prone/) ? N : 0]],
  [/pelvic tilt(?! into)|stomach vacuum/, () => ['stretch', { kind: 'pelvic' }]],
  [/pass-?through|dislocate/, n => has(n, /lunge/) ? ['lunge', { load: 'kbs', alt: 1 }, N] : ['raise', { dir: 'front', top: 168, gear: 'dowel' }, N]],
  [/dead hang|bar hang|^hang$/, () => ['pullup', { style: 'hang' }]],
  [/\brom\b(?! lat)|range of motion|on-bike|front rack position|hip internal/, n => has(n, /shoulder/) ? ['stretch', { kind: 'circles' }, N] : has(n, /ankle/) ? ['stretch', { kind: 'ankle' }, N] : has(n, /knee/) ? ['legcurl', {}, N] : has(n, /elbow/) ? ['curl', { gear: 'dumbbells', alt: 1 }, N] : has(n, /front rack/) ? ['squat', { load: 'front', iso: 1 }, N] : ['stretch', { kind: 'figure4', sit: 1 }, N]],

  /* Hands on a bar, rings or the floor */
  [/muscle-?\s?up/, () => ['pullup', {}, N]],
  [/renegade row|plank.*row/, (n, o) => ['plank', { style: 'row', gear: o.gear === 'kettlebells' ? 'kettlebells' : undefined }]],
  [/(l-sit|l sit).*pull/, () => ['pullup', { lsit: 1 }]],
  [/scap(ular)? pull|scap pulls/, () => ['pullup', { style: 'scap' }]],
  [/isometric pull-up|flexed[- ]arm/, () => ['pullup', { style: 'flex' }]],
  [/monkey bar|single-arm hang|perfect hang|^rings single/, () => ['pullup', { style: 'hang' }, N]],
  [/pull-?ups?\b|chin-?ups?\b|chins?\b/, (n, o) => has(n, /triceps press|suspension chin/) ? 0 : ['pullup', { grip: has(n, /chin-up|chins?\b/) && !has(n, /side to side/) ? 'under' : has(n, /neutral|v-bar|commando/) ? 'neutral' : undefined, w: has(n, /wide/) ? 0.46 : undefined, one: o.one, load: has(n, /weighted/) ? 1 : 0, band: has(n, /assisted/) ? 1 : 0 }, has(n, /machine|archer|typewriter|rocky|towel|mixed|sternum|rear|foot|bench|kipping|commando|gorilla/) ? N : 0]],
  [/inverted row|suspension (face pull|shoulder scare)|table.*row|ring.*row|suspension.*(row|pull$)|doorway row|doorframe|towel row|bodyweight mid row/, (n, o) => ['invrow', { trx: has(n, /suspension|ring|strap|towel|door/) ? 1 : 0, grip: has(n, /underhand/) ? 'under' : undefined }, has(n, /feet|single|squat|power|door|towel|table|face|scare/) ? N : 0]],
  [/handstand|wall walk|headstand/, n => ['handstand', { hold: has(n, /push/) ? 0 : 1 }, has(n, /headstand|kipping|wall walk/) ? N : 0]],
  [/pike push|pike press|hindu push/, n => ['pushup', { pike: 1 }, has(n, /hindu/) ? N : 0]],
  [/planche/, () => ['pushup', { style: has(0, /x/) ? '' : 'hold' }, N]],
  [/push-?ups?\b|supine push/, (n, o) => {
   const hands = has(n, /(^|\s)incline/) ? 0.42 :  has(n, /medicine ball/) ? 0.25 : has(n, /deficit|deep|parallette|handlebar|dip bar/) ? 0.16 : has(n, /kettlebell/) ? 0.27 : has(n, /bosu|tilt/) ? 0.24 : has(n, /suspen|hands in rings|rings archer|ring /) ? 0.4 : undefined
   const feet = has(n, /decline|feet[- ]elevated|elevated push|feet in rings|suspension feet/) ? 0.4 : undefined
   return ['pushup', { wall: has(n, /wall/) ? 1 : 0, w: has(n, /diamond|close|narrow|triceps/) ? 0.14 : has(n, /wide/) ? 0.42 : undefined, diamond: has(n, /diamond/) ? 1 : 0, knees: has(n, /knee|kneeling/) && !has(n, /knee to|knee drive/) ? 1 : 0, up: feet ? undefined : hands, feetUp: feet, feetOn: has(n, /stability/) ? 'swiss' : has(n, /rings|suspension/) ? 'trx' : undefined, trx: !feet && has(n, /suspen|rings/) ? 1 : 0, grip: has(n, /parallette|handlebar|kettlebell|suspen|rings/) && !feet ? 'para' : undefined, on: has(n, /medicine/) ? 'ball' : has(n, /bosu|tilt/) ? 'bosu' : undefined, style: has(n, /scap|plus/) ? 'scap' : has(n, /clap|plyo|explosive|depth|drop/) ? 'clap' : has(n, /rotat|t-push|side plank/) ? 'rotate' : has(n, /hold/) ? 'hold' : undefined, load: has(n, /weighted/) ? 1 : 0, leg: has(n, /single-leg|one-leg/) ? 1 : 0 },
    has(n, /single-arm|archer|clock|commando|side to|side push|supine|spiderman|sphinx|slider|tunnel|partner|tyre|atomic|resisted|ball rolling|tap|release|negative|close- and|walkout|wheelbarrow|platform|reverse|row|backward/) ? N : 0] }],
  [/\bdips?\b(?!.*(hip|jerk|leg curl))(?! bar)/, (n, o) => has(n, /side plank|plank|hip/) ? 0 : ['dip', { bench: has(n, /bench|tyre|floor|chair/) ? 1 : 0, rings: has(n, /ring|suspension/) ? 1 : 0, load: has(n, /weighted/) ? 1 : 0, band: has(n, /assisted|band/) ? 1 : 0 }, has(n, /machine|tyre|floor|assisted machine|korean|leg curl/) ? N : 0], n => !has(n, /side plank|plank|hip dip|knee raise/)],
  [/parallel support|support hold|ring support/, n => ['dip', { style: 'hold', rings: has(n, /ring/) ? 1 : 0 }]],
  [/\bl-?\s?sit|tuck planche/, n => ['lsit', { floor: has(n, /floor/) ? 1 : 0 }, has(n, /hang|straddle|single|tuck/) ? N : 0]],
  [/front lever|back lever|dragon flag|dragonfly|skin the cat/, n => ['lever', { kind: has(n, /back/) ? 'back' : undefined, tuck: has(n, /tuck/) ? 1 : 0, pull: has(n, /raise|skin/) ? 1 : 0 }, has(n, /dragon|skin/) ? N : 0]],

  /* Core */
  [/stir the pot|ball plank/, () => ['plank', { on: 'swiss' }, N]],
  [/(copenhagen|side) ?(plank|bridge|jackknife)|star plank|plank side/, (n, o) => has(n, /jackknife/) ? ['sidecrunch', {}] : ['sideplank', { high: has(n, /hand/) ? 1 : 0, knees: has(n, /knee|modified/) ? 1 : 0, style: has(n, /hip (dip|lift)/) ? 'dip' : has(n, /leg|star/) ? 'leg' : has(n, /crunch|tuck|raise/) ? 'twist' : undefined, arm: has(n, /star/) ? 1 : 0 }, has(n, /copenhagen|bosu|suspension|slider|lateral raise|oblique|dumbbell/) ? N : 0]],
  [/reverse plank/, n => ['revplank', {}, has(n, /bench/) ? N : 0]],
  [/body saw/, n => ['plank', { style: 'saw', on: has(n, /suspension/) ? 'trx' : has(n, /slider/) ? 'slide' : undefined, feetUp: has(n, /suspension/) ? 0.3 : undefined }]],
  [/wheel (pike|knee tuck)|(stability ball|slider|suspension|ball|hanging)? ?(pike|knee tuck|pull-in)$|atomic/, n => has(n, /hanging/) ? 0 : has(n, /seated|flat bench|leg pull/) ? ['seatedknee', {}] : n === 'knee tuck' ? ['seatedknee', {}, N] : ['plank', { style: has(n, /pike/) ? 'pike' : 'tuck', on: has(n, /ball/) ? 'swiss' : has(n, /suspension/) ? 'trx' : 'slide', feetUp: has(n, /ball/) ? 0.6 : has(n, /suspension/) ? 0.35 : undefined }, has(n, /wheel|plank/) ? N : 0], n => !has(n, /hanging|v-sit/)],
  [/plank|hollow plank|around plank|london bridges/, (n, o) => ['plank', { high: has(n, /hand|high plank|kettlebell|medicine|tap|lateral|reach|lunge|jump|clap|clock|walk/) ? 1 : 0, knees: has(n, /^knee/) ? 1 : 0, style: has(n, /tap/) ? 'tap' : has(n, /pull-through|drag/) ? 'drag' : has(n, /reach|arm-and-leg|superman|wave|clap|clock|single-(arm|hand)/) ? 'reach' : has(n, /up[- ]down|builders|london/) ? 'updown' : has(n, /jack/) ? 'jack' : has(n, /hip dip|twist/) ? 'hip' : has(n, /leg lift/) ? 'leg' : has(n, /knee to elbow|spider|lunge/) ? 'climb' : undefined, wide: has(n, /spider|lunge/) ? 1 : 0, slow: 1, gear: has(n, /drag/) ? undefined : undefined, on: has(n, /suspension/) ? 'trx' : undefined, feetUp: has(n, /suspension/) ? 0.3 : undefined }, has(n, /bosu|box|partner|wheel|claps?|clocks|walk|jump|handle|ball|lunge|tilt|arm-and-leg|through|drag/) ? N : 0]],
  [/(wall|ramp|barbell|ab|oblique|single-arm|narrow|v-|suspension|standing|kneeling|ball).*(rollout|fallout|roller|wheel)|^ab roller|wheel isometric/, n => ['rollout', { on: has(n, /stability|ball/) ? 'swiss' : has(n, /suspension/) ? 'trx' : has(n, /barbell/) ? 'barbell' : undefined, stand: has(n, /standing/) ? 1 : 0 }, has(n, /wall|ramp|oblique|single|narrow|v-|bench|isometric/) ? N : 0]],
  [/hanging|toes[- ]to[- ]bar|captain|dip-bar|parallel-bar|knee raise$/, (n, o) => ['hangraise', { chair: has(n, /captain|dip-bar|parallel/) ? 1 : 0, toes: has(n, /toes|pike/) ? 1 : 0, straight: has(n, /straight|leg raise|l-sit/) ? 1 : 0, twist: has(n, /oblique|side/) ? 1 : 0, wiper: has(n, /wiper/) ? 1 : 0, alt: has(n, /alternating|bicycle/) ? 1 : 0, iso: has(n, /l-sit|hold/) ? 1 : 0 }, has(n, /bicycle/) ? N : 0], n => !has(n, /good morning|standing|step/)],
  [/russian twist|full twist|seated barbell twist|plate twist/, (n, o) => ['twist', { load: has(n, /barbell twist/) ? 'back' : has(n, /battle|bodyweight/) ? undefined : o.gear === 'dumbbells' ? 'goblet' : o.gear === 'plate' ? 'plate' : o.gear === 'medball' || has(n, /ball|sandbag/) ? 'ball' : undefined, feet: has(n, /straight/) ? 1 : 0 }, has(n, /bosu|battle|partner|sandbag|straight|barbell/) ? N : 0]],
  [/broomstick|standing twister|hip twist|^torso/, n => ['twist', { stand: 1, load: has(n, /stick/) ? 'stick' : undefined }, has(n, /bent/) ? N : 0]],
  [/wood ?chop|\bchop\b|cable lift|half-kneeling lift|corkscrew/, (n, o) => ['chop', { dir: has(n, /horizontal/) ? 'flat' : has(n, /low-to-high|lift/) ? 'up' : 'down', line: o.line || (has(n, /cable|half-kneeling|standing/) ? 'cable' : undefined), gear: o.line ? undefined : o.gear, post: has(n, /half/) ? 'half' : undefined }, has(n, /corkscrew/) ? N : 0]],
  [/pallof|anti-rotation/, (n, o) => ['pallof', { line: o.line, post: o.post === 'kneel' ? 'kneel' : undefined, iso: has(n, /hold/) ? 1 : 0, twist: has(n, /rotation$/) && !has(n, /anti/) ? 1 : 0 }, has(n, /partner/) ? N : 0]],
  [/landmine (180|rotation|twist)/, () => ['landmine', { style: 'twist' }]],
  [/side bend/, (n, o) => ['sidebend', { load: o.line ? undefined : has(n, /barbell/) ? 'back' : 'dumbbells', line: o.line }, has(n, /45|ball|bosu|crunch/) ? N : 0]],
  [/bicycle|elbow to knee|otis/, n => has(n, /standing/) ? ['march', {}, N] : ['bicycle', {}]],
  [/heel (touch|tap)|toe ?touch(es|ers)?/, n => has(n, /standing/) ? ['stretch', { kind: 'hamstring' }] : has(n, /toe/) ? ['crunch', { legs: 'up', arms: 'reach' }] : ['heeltap', {}]],
  [/dead bug/, () => ['deadbug', {}]], [/bird dog/, n => ['birddog', {}, has(n, /bosu/) ? N : 0]],
  [/hollow/, n => ['legraise', { style: 'hold', arms: 'over', rock: has(n, /rock/) ? 1 : 0 }]],
  [/flutter/, () => ['legraise', { style: 'flutter' }]], [/scissor/, () => ['legraise', { style: 'scissor' }]],
  [/wiper/, () => ['legraise', { style: 'wiper' }]],
  [/reverse crunch|butt-up|bottoms up$|cocoons|reverse crunch/, (n, o) => has(n, /cocoon/) ? ['crunch', { v: 1, tuck: 1, arms: 'over' }] : ['legraise', { style: 'reverse' }, has(n, /cable|decline|suspen/) ? N : 0]],
  [/v-?up|v crunch|jackknife|teaser|^v-sit|v-sit|tuck-up|tuck crunch|star crunch/, n => ['crunch', { v: 1, tuck: has(n, /tuck/) ? 1 : 0, arms: 'over' }, has(n, /single|bosu|slider|star|ball/) ? N : 0]],
  [/seated (flat bench )?(leg|knee) (pull-in|tuck)|leg pull-in/, () => ['seatedknee', {}]],
  [/side-lying leg raise|side leg raise|^leg lift$|rear leg raise/, n => has(n, /rear/) ? ['superman', {}, N] : ['hipside', { post: 'lying' }]],
  [/leg raises?|leg lift|straight-leg raise|heel slide/, (n, o) => ['legraise', { style: has(n, /alternating|single/) ? 'single' : undefined }, has(n, /slide|bench/) ? N : 0], n => !has(n, /bridge|calf/)],
  [/superman|prone swimmers|superman pulldown|t raise hold|prone (hold|lift)/, n => ['superman', { style: has(n, /swimmer|alternating/) ? 'swim' : has(n, /pull/) ? 'angel' : undefined, iso: has(n, /hold/) ? 1 : 0 }, has(n, /bosu|dumbbell|punch/) ? N : 0]],
  [/snow angel/, () => ['superman', { style: 'angel' }]],
  [/(cable|rope|kneeling cable|standing rope|seated cable) ?.*crunch/, (n, o) => ['cablecrunch', { post: has(n, /standing|bosu/) ? 'stand' : undefined, twist: has(n, /oblique|side/) ? 1 : 0 }, has(n, /bosu|seated/) ? N : 0]],
  [/oblique crunch|cross-body crunch|chest lift with rot|crunch.*(side)/, n => has(n, /standing/) ? ['march', {}, N] : ['crunch', { twist: 1, alt: 1, on: has(n, /decline/) ? 'decline' : undefined }, has(n, /stability/) ? N : 0]],
  [/sit-?up|roll-up|get-ups?$/, (n, o) => has(n, /forearm/) ? 0 : ['crunch', { sit: 1, legs: has(n, /frog|diamond|butterfly/) ? 'frog' : has(n, /roll-up/) ? 'flat' : undefined, twist: has(n, /oblique|twist/) ? 1 : 0, alt: has(n, /oblique/) ? 1 : 0, arms: o.gear || has(n, /weighted/) ? 'load' : has(n, /roll-up|overhead/) ? 'over' : undefined, gear: o.gear === 'medball' ? 'medball' : undefined, on: has(n, /decline|hyperext|roman/) ? 'decline' : undefined }, has(n, /partner|janda|3\/4|hold|bands|press|barbell|hyper|ball pass/) ? N : 0]],
  [/crunch/, (n, o) => ['crunch', { on: has(n, /decline/) ? 'decline' : has(n, /^stability/) ? 'swiss' : undefined, legs: has(n, /raised leg|legs on/) ? 'table' : undefined, arms: has(n, /weighted|dumbbell|plate/) ? 'load' : has(n, /straight|overhead/) ? 'reach' : undefined }, has(n, /gorilla|frog|brazil|behind head|legs on/) ? N : 0]],
  [/hyperextension|back extension|lower back curl/, (n, o) => ['backext', { reverse: has(n, /reverse/) ? 1 : 0, on: has(n, /^ball/) ? 'swiss' : undefined, load: o.gear || has(n, /weighted/) ? 1 : 0 }, has(n, /machine|single|no bench|floor/) ? N : 0]],
  [/reverse plank|back squeeze|scapular retraction/, () => ['row', { post: 'stand', line: 'band' }, N]],

  /* Hips and legs */
  [/clam/, n => ['hipside', { post: 'lying', clam: 1, band: has(n, /band/) ? 1 : 0 }, has(n, /standing/) ? N : 0]],
  [/hydrant|hip circles \(prone/, () => ['kickback', { quad: 1, hyd: 1 }]],
  [/donkey kick$|quadruped.*hip ext|glute kickback|cable kickback|leg kickback|straight-leg kickback|band hip extension|prone hip extension|standing glute/, (n, o) => has(n, /squeeze/) ? ['hipthrust', { iso: 1 }, N] : has(n, /cable|band|machine|standing/) ? ['kickback', { line: has(n, /band/) ? undefined : 'cable', band: has(n, /band/) ? 1 : 0 }, has(n, /machine|bench/) ? N : 0] : ['kickback', { quad: 1, straight: has(n, /straight|prone/) || n === 'quadruped hip extension' ? 1 : 0 }, has(n, /prone/) ? N : 0]],
  [/pull[- ]through/, n => has(n, /band/) ? ['@cable_pull_through', {}, N] : '@cable_pull_through'],
  [/(hip|thigh) (ab|ad)duct(?!.*stretch)/, (n, o) => { const way = has(n, /adduct/) ? 'add' : undefined; return has(n, /machine|multi|thigh|^hip/) ? ['hipside', { post: 'machine', way }, has(n, /multi/) ? N : 0] : ['hipside', { way, line: o.line === 'cable' ? 'cable' : undefined, band: o.line === 'band' && !way ? 1 : 0, post: has(n, /seated/) ? 'machine' : undefined }, has(n, /band.*add|seated/) ? N : 0] }],
  [/hip flexion|pelvic drop|hip hike|hip airplane|kneestand/, n => ['march', {}, N]],
  [/balance reach|star excursion|y-balance/, () => ['balance', { reach: 1 }]],
  [/balance|stork/, n => ['balance', {}, has(n, /board|lunge/) ? N : 0], n => !has(n, /snatch|jerk|step/)],
  [/nordic|glute-ham|hamstring curl \(partner|partner manual hamstring/, n => ['nordic', { reverse: has(n, /reverse/) ? 1 : 0 }, has(n, /ghd|machine/) ? N : 0]],
  [/kneeling sissy|knee thrust/, () => ['nordic', { reverse: 1 }]],
  [/sissy/, n => ['sissy', {}, has(n, /weighted|machine/) ? N : 0]],
  [/(stability ball|ball|slider|suspension|towel|platform).*(hamstring|leg curl|leg slide|slides)/, n => ['hamslide', { on: has(n, /ball/) ? 'swiss' : has(n, /suspension/) ? 'trx' : undefined, one: has(n, /single/) ? 1 : 0 }, 0]],
  [/(leg|hamstring) curl/, (n, o) => has(n, /standing/) || o.line ? ['legcurl', { line: o.line ? 'cable' : undefined }, has(n, /machine|band/) ? N : 0] : has(n, /dip/) ? ['dip', { bench: 1 }, N] : has(n, /thrust/) ? ['hipthrust', { bench: 1 }, N] : has(n, /seated/) ? '@seated_leg_curl' : has(n, /^hamstring curl$|^alternating/) ? ['legcurl', {}] : ['@lying_hamstring_curl', {}, has(n, /dumbbell|single/) ? N : 0]],
  [/(leg|knee) extension/, (n, o) => ['@leg_extensions', {}, has(n, /band|dumbbell|single|seated/) ? N : 0]],
  [/tibialis|toe raise|dorsi/, () => ['calf', { tib: 1 }, 0]],
  [/calf|calves|heel raise|ankle hop|pogo/, (n, o) => has(n, /hop|pogo|jump/) ? ['calf', { hop: 1 }, has(n, /barbell/) ? N : 0] : ['calf', { seated: has(n, /seated/) ? 1 : 0, one: has(n, /single-leg|one-leg/) ? 1 : 0, step: has(n, /floor/) ? 0 : 1, load: has(n, /seated/) ? (o.gear || has(n, /machine/) ? 1 : undefined) : o.gear === 'barbell' ? 'back' : o.gear === 'kettlebells' ? 'kbs' : o.gear ? 'dbs' : undefined }, has(n, /press|donkey|machine|shrug|squat|band|sled|tyre|stretch|partner/) ? N : 0]],
  [/frog pump/, () => ['hipthrust', { frog: 1 }]],
  [/(hip thrust|glute bridge|hip lift|hip raise|hip press|hip bridge|hamstring bridge|lever bridge|^bridge|heel march|into bridge|tyre elevated glute|figure four heels)/, (n, o) => { const bench = has(n, /hip thrust/) && !has(n, /suspension/); return ['hipthrust', { bench: bench ? 1 : 0, load: has(n, /barbell|smith/) ? 'barbell' : o.gear || has(n, /weighted|machine|sandbag/) ? 'dumbbell' : undefined, one: has(n, /single-leg|b-stance|figure four/) ? 1 : 0, band: has(n, /^band|bands/) ? 1 : 0, march: has(n, /march|alternating leg/) ? 1 : 0, iso: has(n, /hold/) ? 1 : 0, feetUp: !bench && has(n, /elevated|suspension|ball hip/) ? 0.4 : undefined, on: has(n, /ball hip/) ? 'swiss' : undefined }, has(n, /b-stance|figure|bosu|machine|sandbag|dead ball|kettlebell|suspension|straight-leg|long-lever|hamstring bridge|feet|tyre|cross-body/) ? N : 0] }],
  [/jefferson curl/, (n, o) => ['deadlift', { style: 'stiff', gear: o.gear || 'dumbbells' }, N]],
  [/good morning|drinking bird|hip hinge$/, (n, o) => ['morning', { load: o.gear === 'dumbbells' ? 'goblet' : has(n, /sandbag/) ? 'sandbag' : o.gear === 'medball' ? 'ball' : has(n, /bodyweight|band|suspension|hinge/) ? 'hips' : 'back', line: has(n, /band/) ? 'band' : undefined, seated: has(n, /seated/) ? 1 : 0 }, has(n, /hanging|machine|pins|bird|pull through|suspension/) ? N : 0]],
  [/landmine.*(romanian|deadlift)/, () => ['landmine', { style: 'rdl' }]],
  [/(single-leg|kickstand|b-stance|hinge).*(deadlift|romanian|hinge)|single-leg deadlift/, (n, o) => ['slrdl', { gear: o.gear || (has(n, /suspension|^single-leg (deadlift|romanian deadlift)$/) ? 'none' : 'dumbbells'), kick: has(n, /kickstand|b-stance/) ? 1 : 0, one: has(n, /cross-body/) ? 1 : 0 }, has(n, /suspension|partner|deficit/) ? N : 0]],
  [/deadlift|rack pull|pendlay setup/, (n, o) => { const g = has(n, /trap|hex/) ? undefined : o.gear === 'kettlebells' ? (has(n, /sumo|^kettlebell deadlift/) ? 'kettlebell1' : 'kettlebells') : o.gear === 'dumbbells' ? 'dumbbells' : undefined; return ['deadlift', { style: has(n, /sumo/) ? 'sumo' : has(n, /romanian/) ? 'rdl' : has(n, /stiff/) ? 'stiff' : has(n, /suitcase|side deadlift/) ? 'suitcase' : undefined, gear: has(n, /suitcase|side deadlift/) ? 'dumbbells' : g, one: has(n, /suitcase|side deadlift/) ? 1 : 0, trap: has(n, /trap|rickshaw|car /) ? 1 : 0, def: has(n, /deficit/) ? 1 : 0, rack: has(n, /rack pull/) ? 1 : 0, snatch: has(n, /snatch/) ? 1 : 0, line: has(n, /^(cable|band) /) ? o.line : undefined }, has(n, /rickshaw|car |sandbag|bodyweight|bands|chains|lever|machine|t-bar|reverse|cross-body|single-arm/) ? N : 0] }],
  [/wide-stance stiff|hamstring sweeps/, () => ['deadlift', { style: 'stiff' }, N]],
  [/landmine.*lunge/, () => ['landmine', { style: 'lunge' }]],
  [/wall squat with ball|stability ball wall squat/, () => ['squat', { swiss: 1 }]],
  [/wall sit|isometric wall|wall squat/, n => ['squat', { wall: 1 }, has(n, /pass/) ? N : 0]],
  [/bulgarian|suspended (split|lunge)|suspension lunge/, (n, o) => ['lunge', { dir: 'bulgarian', load: load(o, n) || (has(n, /assisted/) ? 'hips' : undefined), trx: has(n, /suspen/) ? 1 : 0 }, has(n, /tyre|single-arm/) ? N : 0]],
  [/curtsy|crossover reverse/, (n, o) => ['lunge', { dir: 'curtsy', load: load(o, n), alt: o.alt }, has(n, /slider/) ? N : 0]],
  [/cossack|switch squat/, (n, o) => ['lunge', { dir: 'side', cossack: 1, load: has(n, /barbell/) ? 'back' : o.gear ? 'goblet' : undefined }]],
  [/(lateral|side) (lunge|split)|bosu side lunge/, (n, o) => ['lunge', { dir: 'side', alt: o.alt, load: o.gear ? (o.gear === 'barbell' ? 'back' : 'goblet') : undefined }, has(n, /bosu|suspension|slider|pull/) ? N : 0]],
  [/split squat|static lunge|lunge puls|lunge pulse/, (n, o) => ['lunge', { dir: 'split', load: load(o, n), frontUp: has(n, /front-foot|elevated/) ? 1 : 0, iso: has(n, /isometric|hold/) ? 1 : 0 }, has(n, /side split|knee over|puls/) ? N : 0]],
  [/lunge/, (n, o) => ['lunge', { dir: has(n, /reverse|back lunge|step-back/) ? 'back' : 'fwd', alt: o.alt || has(n, /walking/) ? 1 : 0, walk: has(n, /walking/) ? 1 : 0, twist: has(n, /rotat|twist/) ? 1 : 0, load: load(o, n), kneeUp: has(n, /knee (drive|raise)/) ? 1 : 0 }, has(n, /walking|slider|suspension|wave|tactical|swing|elevated|deficit|single-arm|row lunge|dead ball|ball lunge|throw|band/) && !has(n, /^(walking|barbell walking|dumbbell walking|kettlebell walking|bodyweight walking) lunge$/) ? N : 0]],
  [/step-?\s?(up|down|over)|step up/, (n, o) => ['stepup', { h: has(n, /low|down/) ? 0.25 : undefined, knee: has(n, /knee/) ? 1 : 0, lat: has(n, /lateral/) ? 1 : 0, load: load(o, n) || undefined }, has(n, /lateral|overs|tyre|single-arm|dead ball|sandbag|down|alternating/) ? N : 0]],
  [/pistol|single-leg.*squat|shrimp/, (n, o) => ['pistol', { shrimp: has(n, /shrimp/) ? 1 : 0, load: o.gear === 'barbell' ? undefined : o.gear ? 'gobletkb' : undefined, trx: has(n, /suspension|assisted/) ? 1 : 0, box: has(n, /box|elevated|bench/) ? 1 : 0 }, has(n, /partner|barbell|elevated|^assisted/) ? N : 0]],
  [/landmine.*squat/, () => ['landmine', { style: 'squat' }]],
  [/squat|sit to stand|pass between the legs/, (n, o) => ['squat', { load: has(n, /prisoner|bodyweight|air|hindu|pulse|deck|suspension|chair|sit squat|partner|piggy|squat hold|narrow stance squat$|plate movers|squat to stand|kneeling squat/) ? (has(n, /prisoner/) ? 'hips' : undefined) : has(n, /weighted squat|belt/) ? 'goblet' : load(o, n) || (/^(back|box|pause|eccentric|olympic|full|squat with|reverse band|speed|wide|sumo \/|jefferson|safety)/.test(n) ? 'back' : undefined), w: has(n, /sumo|wide|plie|jefferson/) ? 0.31 : has(n, /narrow|close/) ? 0.11 : undefined, ty: has(n, /sumo|wide|plie/) ? 32 : undefined, deep: has(n, /half|shallow|quarter|partial/) ? 0.6 : undefined, box: has(n, /box|bench|chair|pins/) ? 1 : 0, iso: has(n, /hold|iso/) ? 1 : 0, pulse: has(n, /pulse/) ? 1 : 0, heels: has(n, /heel/) ? 1 : 0, band: has(n, /^band/) ? 1 : 0, trx: has(n, /suspension/) ? 1 : 0, one: o.one && o.gear ? 1 : 0 }, has(n, /bosu|chains|bands|reverse band|partner|piggy|deck|hindu|kickstand|offset|jefferson|belt|tyre|kneeling|plate movers|machine|pass|waves|curtsy|to stand|figure|bottom-up|chair/) ? N : 0]],
  [/monkey row|gorilla row/, () => ['row', { alt: 1, gear: 'kettlebells' }]],

  /* Arms, shoulders, chest, back */
  [/forearm roll-up|wrist curl|wrist (flexion|extension|roller)|reverse wrist|palms[- ](up|down).*(wrist)/, (n, o) => ['wrist', { way: has(n, /reverse|palms[- ]down|extension|extensor/) ? 'ext' : undefined, gear: o.line ? undefined : o.gear === 'dumbbells' || has(n, /dumbbell/) ? 'dumbbells' : undefined, line: o.line, one: o.one }, has(n, /behind|roller|roll-up|kneel|standing/) ? N : 0]],
  [/pronation|supination|wrist rotation|radial|ulnar|lever bar/, () => ['pronate', { gear: 'dumbbells' }, 0]],
  [/plate pinch|pinch grip|gripper|hand (grip|squeeze)|towel hang|grip (hold|crush)|fingertip|hub/, () => ['carry', { load: 'dbs' }, N]],
  [/preacher/, (n, o) => ['preacher', { gear: o.line || !o.gear ? 'ezbar' : o.gear, one: o.one, grip: has(n, /reverse/) ? 'over' : has(n, /hammer/) ? 'neutral' : undefined }, o.line || has(n, /machine/) ? N : 0]],
  [/concentration/, (n, o) => ['concentration', { gear: o.gear === 'kettlebells' ? 'kettlebells' : 'dumbbells' }, o.line ? N : 0]],
  [/machine.*(biceps|curl)|(biceps|curl).*machine/, () => '@seated_biceps_curl_machine'],
  [/curl.*press|curl and press/, (n, o) => ['ohp', { gear: o.gear || 'dumbbells' }, N]],
  [/curl|biceps/, (n, o) => { const rev = has(n, /reverse/), bar = o.gear === 'barbell' || o.gear === 'ezbar'; return ['curl', { gear: o.line ? undefined : o.gear === 'plate' || o.gear === 'medball' ? 'dumbbells' : o.gear || (has(n, /backpack|towel|bodyweight|suspension/) ? 'dumbbells' : undefined), line: o.line, handle: o.line === 'cable' ? (has(n, /rope/) ? 'rope' : o.one ? undefined : 'bar') : undefined, one: o.one, alt: o.alt && !bar ? 1 : 0, grip: rev ? 'over' : has(n, /hammer|neutral|zottman|rope/) ? 'neutral' : undefined, post: has(n, /incline|lying against/) ? 'incline' : has(n, /seated/) ? 'seated' : has(n, /kneel/) ? 'kneel' : undefined, style: has(n, /drag/) ? 'drag' : has(n, /spider|prone|high bench/) ? 'spider' : has(n, /overhead|high (cable|pulley)|high-pulley|crucifix|bayesian/) && !has(n, /press/) ? 'high' : undefined, cross: has(n, /cross/) ? 1 : 0, iso: has(n, /isometric|hold|static/) ? 1 : 0, w: has(n, /close|narrow/) ? 0.13 : has(n, /wide/) ? 0.34 : undefined }, has(n, /suspension|zottman|backpack|towel|lap|21|lying|squat|partner|bodyweight|chain|bayesian|supine/) ? N : 0] }],
  [/kickback/, (n, o) => ['ext', { style: 'kick', line: o.line, one: o.one || o.line === 'cable' ? 1 : 0, gear: o.line ? undefined : o.gear === 'kettlebells' ? 'kettlebells' : undefined }]],
  [/push-?down|press-?down|triceps pull(?!-over)/, (n, o) => has(n, /straight-arm/) ? ['straightpull', { line: 'cable' }, N] : ['ext', { style: 'push', line: o.line || 'cable', handle: has(n, /rope/) ? 'rope' : o.one ? 'D' : o.line === 'band' ? 'D' : 'bar', one: o.one, grip: o.grip === 'under' ? 'under' : undefined }]],
  [/skull|triceps pull-over|triceps press to chin|french press|lying.*(triceps|extension)|(triceps|extension).*lying|nose ?breaker|tate|floor.*triceps ext|rolling.*ext|decline.*triceps ext|incline.*triceps ext/, (n, o) => has(n, /bodyweight/) ? ['pushup', { w: 0.14, up: 0.42 }, N] : ['ext', { style: 'skull', gear: o.line ? undefined : o.gear === 'barbell' || !o.gear ? 'ezbar' : o.gear === 'plate' || o.gear === 'medball' ? 'dumbbells' : o.gear, line: o.line, handle: o.line ? (has(n, /rope/) ? 'rope' : 'bar') : undefined, one: o.one, grip: o.grip === 'under' ? 'under' : undefined, post: has(n, /decline/) ? 'decline' : has(n, /incline/) ? 'incline' : has(n, /floor/) ? 'floor' : undefined }, has(n, /tate|rolling|french|machine|seated|standing/) ? N : 0]],
  [/triceps.*(extension)|overhead.*(extension|triceps)|triceps ext/, (n, o) => has(n, /machine/) ? '@triceps_extension_machine' : has(n, /bodyweight|suspension|bench triceps/) ? ['pushup', { w: 0.14, up: 0.42, trx: has(n, /suspension/) ? 1 : 0, grip: has(n, /suspension/) ? 'para' : undefined }, N] : ['ext', { style: 'over', post: has(n, /standing/) ? 'stand' : has(n, /kneel/) ? 'kneel' : undefined, line: o.line, handle: o.line ? (has(n, /rope/) ? 'rope' : o.one ? 'D' : 'bar') : undefined, one: o.one, both: !o.line && !o.one && !['barbell', 'ezbar'].includes(o.gear) ? 1 : 0, gear: o.line || (!o.one && !['barbell', 'ezbar'].includes(o.gear)) ? undefined : o.gear === 'plate' || o.gear === 'medball' ? 'dumbbells' : o.gear }, has(n, /low pulley|concentration|incline|plate|ball/) ? N : 0]],
  [/close[- ]grip.*(press|bench)|jm press|triceps press|california/, (n, o) => ['press', { gear: o.line ? undefined : o.gear === 'dumbbells' ? 'dumbbells' : 'barbell', w: 0.18, post: has(n, /incline/) ? 'incline' : has(n, /decline/) ? 'decline' : has(n, /floor/) ? 'floor' : undefined, grip: o.gear === 'dumbbells' ? 'neutral' : undefined }, has(n, /jm|machine|smith|triceps press|california/) ? N : 0]],
  [/landmine.*press|angled press|long bar press|jammer/, (n, o) => ['landmine', { one: o.one, post: o.post === 'kneel' ? 'kneel' : o.post === 'half' ? 'half' : undefined }, has(n, /floor/) ? N : 0]],
  [/arnold/, (n, o) => ['arnold', { post: o.post === 'stand' ? 'stand' : undefined, one: o.one }]],
  [/push press/, (n, o) => ['ohp', { dip: 1, gear: o.line ? undefined : o.gear === 'medball' ? 'dumbbells' : o.gear || 'barbell', line: o.line, one: o.one, behind: has(n, /behind/) ? 1 : 0 }, o.gear === 'medball' ? N : 0]],
  [/upright row/, (n, o) => ['upright', { gear: o.line ? undefined : o.gear || 'barbell', line: o.line, one: o.one }, has(n, /press/) ? N : 0]],
  [/shrug/, (n, o) => ['shrug', { gear: o.line ? undefined : has(n, /trap/) ? undefined : o.gear || 'dumbbells', line: o.line, trap: has(n, /trap bar/) ? 1 : 0, behind: has(n, /behind/) ? 1 : 0, post: has(n, /seated/) ? 'seated' : undefined, one: o.one }, has(n, /decline|machine|leverage|middle|30°|incline|snatch|clean|dips?/) ? N : 0]],
  [/(external|internal).*rotation|rotation.*(external|internal)|cuban|scarecrow/, (n, o) => has(n, /fly/) ? ['raise', { dir: 'rear' }, N] : has(n, /lying/) ? ['lyingrotate', { way: has(n, /internal/) ? 'int' : undefined, gear: 'dumbbells' }] : ['rotate', { way: has(n, /internal/) ? 'int' : undefined, line: o.line, high: has(n, /cuban|90|scarecrow|abduct|high/) ? 1 : 0, two: has(n, /cuban|scarecrow/) ? 1 : 0, gear: o.line ? undefined : o.gear === 'barbell' && has(n, /cuban/) ? 'dumbbells' : o.gear === 'kettlebells' ? 'kettlebells' : 'dumbbells' }, 0]],
  [/suspension (face pull|shoulder scare)/, () => ['invrow', { trx: 1 }, N]],
  [/face[- ]?pull/, (n, o) => ['facepull', { line: o.line === 'band' ? 'band' : undefined }, has(n, /suspension|dumbbell|kneeling|lying/) ? N : 0]],
  [/pull[- ]?apart/, n => ['pullapart', { high: has(n, /overhead/) ? 1 : 0 }]],
  [/(rear delt|reverse|bent-over|rear lateral|posterior).*(fly|raise|machine|crossover|pec deck)|reverse (fly|pec)|rear[- ]delt$|(^|prone |y-)t[- ]raise|bent-over (lateral|rear|low)/, (n, o) => ['raise', { dir: 'rear', line: o.line, one: o.one, gear: o.line ? undefined : o.gear === 'kettlebells' ? 'kettlebells' : undefined, post: has(n, /incline|prone|lying|chest-supported|bench/) ? 'proneinc' : undefined, none: has(n, /suspension|bodyweight/) ? 1 : 0 }, has(n, /machine|pec deck|suspension|seated|crossover|standing|shoulder-height|chest supported|head-supported/) ? N : 0]],
  [/rear delt.*(row|pull)|(elbows? out|wide).*row|high row.*rear|row.*rear delt/, (n, o) => o.one && o.gear ? ['onearmrow', { high: 1 }] : ['row', { high: 1, post: has(n, /chest|incline/) ? 'proneinc' : o.line ? (has(n, /seated|wide-grip/) ? 'seated' : 'split') : undefined, gear: o.line ? undefined : o.gear, line: o.line, handle: o.line && !o.one ? (has(n, /rope/) ? 'rope' : 'bar') : undefined, one: o.line ? o.one : undefined }]],
  [/\by[- ]t? ?raise|\by press|incline y\b|^y |prone i raise|suspension i raise/, (n, o) => ['raise', { dir: 'y', post: 'proneinc' }, has(n, /cable|suspen/) ? N : 0]],
  [/(front|forward|anterior).*raise|front (cable|plate|delt)|svend raise|front two|straight raises on/, (n, o) => ['raise', { dir: 'front', gear: o.line ? undefined : o.gear, line: o.line, handle: o.line ? (o.one ? 'D' : 'bar') : undefined, one: o.one, alt: o.alt, grip: o.grip, top: has(n, /overhead|full/) ? 168 : undefined, post: o.post === 'seated' ? 'seated' : has(n, /incline/) ? 'proneinc' : undefined }, has(n, /suspension|incline|lateral|to lateral/) ? N : 0]],
  [/scaption|scapular plane/, (n, o) => ['raise', { dir: 'scap', gear: 'dumbbells' }]],
  [/(lateral|side|delt(oid)?).*raise|power partial|iron man|crucifix/, (n, o) => ['raise', { gear: o.line ? undefined : o.gear === 'kettlebells' ? 'kettlebells' : 'dumbbells', line: o.line, one: o.one || o.line === 'cable' ? 1 : 0, post: o.post === 'seated' ? 'seated' : undefined, top: has(n, /partial/) ? 50 : undefined, alt: o.alt }, has(n, /machine|leaning|lying|prone|incline|suspension|plate|barbell|crucifix|iron/) ? N : 0]],
  [/arm (lift|hold|raise)|horizontal arm/, () => ['raise', { none: 1 }, N]],
  [/pec deck|butterfly|machine (chest )?fly|machine fly/, () => ['fly', { post: 'seated', line: 'cable' }, N]],
  [/fly|flye|crossovers?|breeding|hug a ball/, (n, o) => { const up = has(n, /standing|crossover|pec fly|high-to-low|low-to-high|low cable|low chest|band|suspension|hug/) && !has(n, /lying|bench|incline|flat/); return ['fly', { post: up ? 'split' : o.post === 'incline' ? 'incline' : o.post === 'decline' ? 'decline' : o.post === 'floor' ? 'floor' : undefined, line: o.line || (has(n, /crossover|high-to-low|low-to-high|suspension/) ? 'cable' : undefined), dirn: has(n, /high-to-low/) ? 1 : has(n, /low-to-high|low cable|low chest/) ? -1 : undefined, one: o.one, gear: o.line ? undefined : o.gear === 'kettlebells' ? 'kettlebells' : undefined }, has(n, /suspension|slider|bodyweight|twisted|arm crossovers|hug/) ? N : 0] }],
  [/svend|chest squeeze/, () => ['press', { post: 'stand', gear: 'plate', w: 0.215, grip: 'over' }, N]],
  [/pullover/, (n, o) => ['pullover', { gear: o.gear === 'barbell' || o.gear === 'ezbar' ? o.gear : undefined, post: has(n, /stability/) ? 'swisslie' : has(n, /decline/) ? 'decline' : undefined }, o.line || has(n, /machine/) ? N : 0]],
  [/straight[- ]arm.*(pull|press)|lat prayer|(rope|bar) (straight|pullover)/, (n, o) => ['straightpull', { line: o.line, handle: has(n, /rope/) ? 'rope' : undefined, one: o.one }]],
  [/pull-?down|high row|high (cable|pulley).*row|high pulley row|incline bench pull$|straight bar cable pull/, (n, o) => has(n, /incline bench/) ? ['row', { post: 'proneinc', gear: 'dumbbells' }] : ['pulldown', { grip: has(n, /neutral|v-bar/) ? 'neutral' : o.grip, w: has(n, /close|narrow/) ? 0.17 : has(n, /shoulder-width/) ? 0.21 : undefined, one: o.one, line: o.line, post: has(n, /kneel/) ? 'kneel' : undefined, behind: has(n, /behind/) ? 1 : 0 }, has(n, /machine|hammer|lever|high row|pulley row|chest-supported|to reverse/) ? N : 0]],
  [/landmine.*row|meadows|long bar row|t-bar|row with handle/, (n, o) => o.one || has(n, /meadows/) ? ['landmine', { style: 'row', one: 1 }] : ['@t_bar_row', {}, has(n, /chest|lying|machine/) ? N : 0]],
  [/(machine|hammer strength|leverage|lever).*row/, () => ['@seated_row', {}, 0], n => !has(n, /smith/)],
  [/half-kneeling single-arm row|shotgun|^partner standing row|close-grip seated row/, n => has(n, /seated/) ? ['row', { line: 'cable', post: 'seated' }] : has(n, /partner/) ? ['row', { line: 'band', post: 'split' }, N] : ['row', { line: 'cable', one: 1, post: has(n, /half/) ? 'half' : 'split' }]],
  [/row\b|rows\b/, (n, o) => { const sup = has(n, /chest-supported|incline|seal|lying|bench (mid )?row|bench pull/); if (o.one && o.gear && !sup) return ['onearmrow', { gear: o.gear === 'kettlebells' ? 'kettlebells' : undefined }, has(n, /barbell/) ? N : 0]; return ['row', { post: o.line ? (has(n, /seated|close-grip|wide-grip|supinating|low/) && o.line === 'cable' ? 'seated' : has(n, /half/) ? 'half' : has(n, /kneel/) ? 'kneel' : 'split') : sup ? 'proneinc' : undefined, gear: o.line ? undefined : o.gear || (has(n, /yates|pendlay|bent-over row$|reverse-grip/) ? 'barbell' : has(n, /cambered/) ? 'ezbar' : undefined), line: o.line, handle: o.line === 'cable' && has(n, /wide|bar|straight/) ? 'bar' : undefined, grip: has(n, /yates/) ? 'under' : o.grip, w: has(n, /wide/) ? 0.38 : undefined, alt: o.alt, one: o.one }, has(n, /backpack|sandbag|shotgun|supinating|haney|partner|jump|push-up|neck|elevated/) ? N : 0] }],
  [/(machine|lever|leverage|plate-loaded|hammer strength).*(incline)|incline.*machine/, () => '@lying_incline_chest_press_machine', n => !has(n, /smith/)],
  [/(machine|lever|leverage|plate-loaded|hammer strength).*(bench|chest)|eccentric chest press/, n => ['@seated_chest_press_machine', {}, has(n, /decline|lying|bench/) ? N : 0], n => !has(n, /smith/)],
  [/(machine|lever|leverage).*(shoulder|overhead|military)|overhead press machine/, () => '@machine_seated_shoulder_press', n => !has(n, /smith/)],
  [/bench press|chest press|floor press|incline press|decline press|board press|pin press|guillotine|chain press|squeeze press|hex press|cable.*press$|band chest/, (n, o) => { const sm = has(n, /smith/), g = o.line ? undefined : o.gear === 'medball' || o.gear === 'plate' ? 'dumbbells' : o.gear || (has(n, /dumbbell|chest press/) || o.one || o.alt ? 'dumbbells' : 'barbell'); return ['press', { gear: g, line: o.line, post: has(n, /stability|swiss/) ? 'swisslie' : o.post === 'floor' || has(n, /floor/) ? 'floor' : has(n, /incline/) ? 'incline' : has(n, /decline/) ? 'decline' : o.line && !has(n, /bench/) || has(n, /standing/) ? 'split' : has(n, /kneel/) ? 'kneel' : undefined, ang: has(n, /high[- ]incline/) ? 58 : undefined, grip: o.grip, w: has(n, /wide/) ? 0.46 : undefined, one: o.one, alt: o.alt, rails: sm ? 1 : 0 }, has(n, /suspension|feet-up|chain|band|reverse band|sandbag|dead ball|leg-over|guillotine|clock|medicine|extended/) && !has(n, /^(band chest press|cable)/) ? N : 0] }, n => !has(n, /shoulder|overhead/)],
  [/(shoulder|overhead|military|strict|z|bradford|log|viking|behind[- ]the[- ]neck|neck|dumbbell|kettlebell|barbell|band|bottoms-up|see-?saw|cable|circus|seated|one|two)[- ]?.*press|^press|press$/, (n, o) => has(n, /bodyweight|tyre/) ? ['pushup', { pike: 1 }, N] : ['ohp', { gear: o.line ? undefined : o.gear === 'plate' || o.gear === 'medball' ? 'dumbbells' : o.gear || (has(n, /military|overhead press|strict|neck|log|bradford/) && !o.one ? 'barbell' : 'dumbbells'), line: o.line ? 'band' : undefined, behind: has(n, /behind|bradford|rocky/) ? 1 : 0, post: o.post === 'seated' ? 'seated' : o.post === 'kneel' ? 'kneel' : o.post === 'half' ? 'half' : o.post === 'floor' || has(n, /\bz[- ]?press/) ? 'floorsit' : has(n, /swiss|stability/) ? 'swiss' : undefined, back: o.post === 'seated' ? 1 : 0, one: o.one, alt: o.alt || has(n, /see-?saw/) ? 1 : 0, grip: o.grip === 'neutral' ? 'neutral' : o.grip === 'under' ? 'under' : undefined, bottoms: has(n, /bottoms[- ]up/) ? 1 : 0, rails: has(n, /smith/) ? 1 : 0 }, has(n, /leg|log|bradford|viking|cable|circus|suspension|chain|sandbag|scott|side press|rolling|bent press|tyre|gravity|rocky/) ? N : 0]],
  [/shoulder taps/, () => ['plank', { style: 'tap', high: 1 }]],
  [/body-up/, () => ['pushup', { w: 0.14 }, N]], [/heel drop/, () => ['calf', { step: 1, one: 1 }]], [/heel digs/, () => ['march', {}, N]],
  [/wrist-(ext|flex)|towel wring|side wrist/, n => ['wrist', { gear: 'dumbbells', one: 1, way: has(n, /extensor/) ? 'ext' : undefined }, has(n, /towel|side/) ? N : 0]],
  [/forearm twist/, () => ['pronate', { gear: 'dumbbells' }]], [/no money/, () => ['rotate', { line: 'band', two: 1 }, N]],
  [/hammer hold/, () => ['curl', { gear: 'dumbbells', grip: 'neutral', iso: 1, one: 1 }]],
  [/bottoms-up hold/, () => ['ohp', { gear: 'kettlebells', one: 1, post: 'half', bottoms: 1 }, N]],
  [/hands-clasped/, () => ['stretch', { kind: 'chest' }, N]], [/shoulder extension|shoulder blade|band hold/, n => has(n, /extension/) ? ['straightpull', { line: 'band' }] : ['row', { post: 'split', line: 'band' }, N]],
  [/supine shoulder flexion/, () => ['pullover', {}, N]], [/prone w/, () => ['raise', { dir: 'rear', post: 'proneinc' }, N]],
  [/shoulder abduction|(dumbbell|shoulder|lu) raise|side laterals|plate front hold|d2 flexion/, (n, o) => has(n, /front hold/) ? ['raise', { dir: 'front', gear: 'plate' }, N] : ['raise', { gear: o.line ? undefined : 'dumbbells', line: o.line, one: o.one || o.line ? 1 : 0, top: has(n, /lu /) ? 160 : undefined, post: undefined }, has(n, /lu |incline|d2|single dumb/) ? N : 0]],
  [/chain handle/, () => ['ext', { style: 'over', both: 1 }, N]], [/seated rainbows/, () => ['twist', { load: 'ball' }, N]],
  [/(single-leg (drill|partner))/, () => ['balance', {}, N]], [/foot step/, () => ['steptap', {}, N]], [/in-in-out/, () => ['shuffle', {}, N]],
  [/triceps/, (n, o) => ['ext', { style: 'push', line: 'cable', handle: 'bar' }, N]],
  [/wave/, () => ['ropes', {}, N]],
  [/lat pull|chest pull|hip hinge|back hold|plate push/, n => has(n, /plate push/) ? ['sled', {}, N] : has(n, /hinge/) ? ['morning', { load: 'hips' }] : ['row', { post: 'split', line: 'band' }, N]],
  [/spiral whips/, () => ['ropes', {}, N]]
 ]
 const clean = o => { const r = {}; for (const k of Object.keys(o).sort()) if (o[k] !== undefined && o[k] !== 0 && o[k] !== '' || (k === 'push' || k === 'jump') && o[k] === 0) r[k] = o[k]; return r }
 const cache = new Map()
 global.recipeFor = entry => {
  const name = typeof entry === 'string' ? entry : entry.name
  if (cache.has(name)) return cache.get(name)
  const n = name.toLowerCase().replace(/’/g, "'").replace(/–/g, '-').replace('smith machine', 'smith'), o = read(n); let out = null
  for (const [rx, fn, only] of R) {
   if (!rx.test(n) || (only && !only(n))) continue
   let v = fn(n, o)
   if (v === 0) continue
   if (!v) break
   if (typeof v === 'string') v = [v, {}, 0]
   const fam = v[0], opts = clean(v[1]); if (fam === 'burpee' && opts.jump === undefined) delete opts.jump
   out = { id: fam[0] === '@' ? fam.slice(1) : fam + '|' + JSON.stringify(opts), near: !!(v[2] && v[2].near) }
   break
  }
  if (/smith/.test(n) && out && out.id.includes('|')) { const c = out.id.indexOf('|'), q = JSON.parse(out.id.slice(c + 1)); if (/^(squat|pistol)/.test(out.id) && !q.load) q.load = 'back'; if (q.gear !== 'dumbbells') q.rails = 1; if (/romanian|stiff|deadlift|squat|good morning/.test(n)) out.near = /chair|hack|pistol/.test(n); out.id = out.id.slice(0, c) + '|' + JSON.stringify(clean(q)) }
  cache.set(name, out); return out
 }
})(typeof window !== 'undefined' ? window : globalThis)
