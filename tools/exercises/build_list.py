"""Turn names.csv (the audited exercise names) into app/src/main/assets/exercises.js.
Muscle group, equipment and unit are worked out from each name. Fix a wrong one in OVERRIDE."""
import collections, csv, json, pathlib, re, sys
HERE = pathlib.Path(__file__).parent
OUT = HERE.parent.parent / 'app/src/main/assets/exercises.js'
# Names that are the same exercise as one of the 3D guides, so they are not listed twice.
GUIDED = json.loads((HERE / 'guided.json').read_text())
# Equipment checked against published exercise databases.
EQUIPMENT_FIX = json.loads((HERE / 'equipment_fixes.json').read_text())
OVERRIDE = {  # name: (group, equipment, unit)
 'Adductor': ('Stretches', '', 'sec'), 'Adductor/Groin': ('Stretches', '', 'sec'), 'Kneeling Hip Flexor': ('Stretches', '', 'sec'),
 'Standing Hip Flexors': ('Stretches', '', 'sec'), 'Lying Glute': ('Stretches', '', 'sec'), 'Lying Hamstring': ('Stretches', '', 'sec'),
 'Seated Glute': ('Stretches', '', 'sec'), 'Seated Hamstring': ('Stretches', '', 'sec'), 'Seated Biceps': ('Stretches', '', 'sec'),
 'Seated Front Deltoid': ('Stretches', '', 'sec'), 'Overhead Lat': ('Stretches', '', 'sec'), 'Overhead Triceps': ('Stretches', '', 'sec'),
 'Prone Manual Hamstring': ('Stretches', '', 'sec'), 'Lying Bent Leg Groin': ('Stretches', '', 'sec'), 'Ankle on the Knee': ('Stretches', '', 'sec'),
 'Side-Lying Floor Stretch': ('Stretches', '', 'sec'), 'Looking at Ceiling': ('Stretches', '', 'sec'), 'Single-Leg Hop for Distance': ('Legs & Glutes', '', 'reps'), 'Triple Hop for Distance': ('Legs & Glutes', '', 'reps'), 'Push-Up Position Hand Tap Test': ('Abs & Core', '', 'reps'),
 'Full-ROM Lat Pulldown': ('Back', 'Machine', 'reps'), 'Bench Sprint': ('Cardio', 'Box or bench', 'sec'), 'Front Rack Position': ('Stretches', 'Barbell', 'sec'), 'Wall Slides': ('Shoulders', '', 'reps'), 'Wall Walk': ('Shoulders', '', 'reps'),
 'Reverse Snow Angel': ('Back', '', 'reps'), 'Spider Crawl': ('Full Body', '', 'sec'), 'Backward Walk': ('Cardio', '', 'min'), 'Stability Ball Pull-in': ('Abs & Core', 'Stability ball', 'reps'), 'Parallel Support Hold (Chairs/Bars)': ('Triceps', 'Dip bars', 'sec'),
 'Single-Arm Dumbbell Hammer Hold': ('Biceps', 'Dumbbell', 'sec'), 'BOSU Burpee and Press': ('Cardio', 'BOSU', 'reps'), 'Power Partials': ('Shoulders', 'Dumbbell', 'reps'), 'Reverse Pedal': ('Cardio', 'Machine', 'min'),
 'Bent-Knee Hip Raise': ('Abs & Core', '', 'reps'), 'Butterfly': ('Chest', 'Machine', 'reps'), 'Hip Hinge Drill': ('Legs & Glutes', '', 'reps'), 'Lying Spinal Twist': ('Stretches', '', 'sec'), 'Isometric Wipers': ('Chest', '', 'reps'),
}
def rx(s): return re.compile(s, re.I)
SPELLING = [(rx(r'\bCrunche\b'), 'Crunch'), (rx(r'\bFlye\b'), 'Fly'), (rx(r'\bPunche\b'), 'Punch'), (rx(r'\ba-Skips'), 'A-Skips'), (rx(r'\bTyre\b'), 'Tyre')]
STRETCH = rx(r"stretch|foam roll|child's pose|pigeon|half lotus|downward dog|cat-camel|cobra|mobility|mobiliz|\brom\b|range of motion|opener|circles?\b(?!.*(drill|outside))|(?<!body )rocks?\b|rock-backs|90/90|open book|thoracic|world's greatest|scorpion|thread the needle|pass-?throughs?\b(?!.*(kettlebell|lunge))|flexibility|neck retraction|hug knees|knees?[- ]to[- ]chest|one knee to chest|dislocates|pelvic tilt$|mermaid|elbows back|groiners|stomach vacuum|knee across|upper back-leg|one half locust|chin to chest")
CARDIO = rx(r"treadmill|running|\brun\b|jog|sprint|cycling|\bbike\b|bicycling|elliptical|rowing|row(er|ing) machine|swim|stroke\b|stair ?(climber|master)|step ?mill|jump rope|skipping|unders\b|jumping jack|star jump|high[- ]knees|butt kick|burpee|battle rope|rope (wave|slam)|waves?\b|ski ?erg|ski machine|skier|cross-country ski|versaclimber|arc trainer|hiking|walking$|fast walking|rucking|boxing|boxer|jab|uppercut|kick\b(?!back)|shuffle|carioca|skips?\b|skating|drill|cone|shuttle|agility|steady[- ]state|interval|tempo run|march in place|assault|hill climb|power stairs|step (jack|touch)|jacks?\b|backpedal|traverse|trail|suicide|freestyle|kickboard|hop ?scotch|figure 8$|ali shuffle|ground and pound|clinch|body shots|elbow strikes|sprawl|low kick|river dance|power bursts|tabata|slalom|endurance|stride|double time|side to side punch|wall ball relay|spiral whips|toe taps|180° turn|criss cross|snake|combo:|switch kick|jumps \(|step out")
GROUPS = [
 ('Legs & Glutes', r'deadlift(?!.*high pull)|(?<!plank )\blunge(?!.*(row lunge|throw))|step-? ?up|leg curl(?!.*(hip|dip))|leg extension|lever bridge|hamstring bridge|glute bridge|jump squat'),
 ('Back', r'jefferson curl|pulldown|(chest[- ]supported|back|bulgarian|towel|incline).*\brow\b|row to neck|push-up row'),
 ('Shoulders', r'reverse .*(fly|pec deck)|(external|internal) (shoulder )?rotation|cuban|behind[- ]the[- ]neck|behind neck|rear delt|half-kneeling single-arm press|shoulder-height'),
 ('Neck', r'\bneck\b'),
 ('Calves & Shins', r'calf|calves|soleus|tibialis|\bankle\b|heel drop|pogo|toe walk|heel digs|peroneal'),
 ('Forearms', r'wrist|forearm (roll|pron|twist)|controlled forearm|gripper|finger|plate pinch|plate hold|towel wring|hand squeeze|dead hang|bar hang|single-arm hang|towel hang|farmer|suitcase carry|pronation$|supination$|grip sim|band hold|perfect hang|flexed-arm'),
 ('Full Body', r"clean|snatch|\bjerk|thruster|turkish|man maker|devil press|bear crawl|sled|prowler|tyre (flip|bear|sledge)|tire flip|atlas|yoke|keg|log lift|carry|carries|sandbag (load|shoulder|get)|wall ball|medicine ball (slam|throw|scoop|rot)|ball slam|slam\b|(?<!leg )swing\b(?! lunge)|sledgehammer|\bdrag\b(?! (curl|biceps))|inchworm|walkout$|rope climb|crab walk|throw|curl (press extend|to shoulder press)|squat press|upright row into press|wheelbarrow|conan|rickshaw carry|car drivers|windmill|kettlebell figure 8|halo|around the world|slingshot|box handling|pick-up|half-kneeling lift|standing cable lift|press squat|squat to press"),
 ('Abs & Core', r'plank|knee(/hip)? raise|flutter|scissor|ab wheel'),
 ('Triceps', r'tricep|skull crusher|\bjm press|tate press|pushdown|close-grip (bench|dumbbell press|ez-bar press|barbell bench|push)|diamond push|bench dip|chair.*dip|dips between|chain handle|body-up|parallette dip|^dip|\bdip\b(?!.*(hip|drop|squat))|tiger|overhead extension|overhead cable extension|kneeling cable triceps|weighted bench dip|^dumbbell kickback'),
 ('Biceps', r'(?<!leg )(?<!hamstring )(?<!jefferson )(?<!nordic )(?<!back )(?<!neck )(?<!hip )curls?\b(?!.*(hamstring|leg))|biceps|brachialis|zottman'),
 ('Abs & Core', r'wood ?chop|\bchop\b|crunch|sit-?up|\bab\b|\babs\b|plank|oblique|russian twist|v-up|v-sit|\bl-? ?sit|hollow|dead bug|bird dog|mountain climber|leg raise|knee raise|pallof|side bend|rollout|fallout|jackknife|windshield|flutter|scissor|toe touch|toes-to-bar|heel (touch|tap)|bicycle|dragon|body saw|stir the pot|knee tuck|leg pull-in|pike(?! push)|twist|rotation(?!al)(?!.*(external|internal))|anti-rotation|copenhagen|bridge with cross|superman|core|cocoon|butt-ups|leg throw|leg tuck|wiper|hanging side|tuck-up|otis|roll-up|teaser|bottoms up$|seated tuck|side bridge|landmine 180|judo flip|elbow to knee|iron cross(?!.*(cable|dumb))|hip dip|prone swimmers|hand tap|in and outs|janda|torso|lying leg raise|gorilla chin|london bridges|suspension pike|corkscrew|lift with rotation|centipede|leg lift|wind wiper|hip twist|knee drive|flat bench lying leg'),
 ('Shoulders', r'shoulder|lateral raise|front raise|overhead (press|hold)|military|arnold|deltoid|\bdelt\b|face pull|upright row|external rotation|internal rotation|cuban|behind-the-neck (press|push)|behind neck push|press - behind|push press|z[- ]press|handstand|y-? ?raise|w-? ?raise|t-? ?raise|i raise|y-t|w hold|scaption|bradford|lu raise|side laterals|raises on incline|deltoid|pike push|bottoms?-up (press|kettlebell press|hold)|seesaw press|kettlebell press|para press|sots|no money|crucifix|plate front|plate raise|single-arm side laterals|standing (dumbbell|barbell|alternating dumbbell|neutral-grip dumbbell) press|landmine press|manual shoulder|bent press|anti-gravity|scarecrow|seated dumbbell press|kettlebell seated press|dumbbell raise|pull apart|band d2|bus driver|headstand|w press|overhead stretch|lateral slam|standing landmine|side wrist pull|one-arm against|arm circles|linear jammer|standing single-arm neutral'),
 ('Chest', r'chest|bench press|push-?up|\bfly\b|flyes|pec\b|crossover|floor press|svend|dumbbell press|squeeze press|hex press|board press|pin press|planche|neck press|incline press|guillotine|chain press|butterfly|press machine chest|breeding|claps$|hug a ball|clock press|decline press|ground press|press - medium'),
 ('Back', r"\brow\b|rows\b|pull-?up|pulldown|chin(-up|s|\b)|pullover|\blat\b|\bback\b(?!.*(squat|lunge|leg|rack))|shrug|good morning|rack pull|face|muscle-? ?up|lever|scap|rear delt|superman|yates|monkey|pull (down|back)|rope straight-arm|straight-arm|stone|hyperext|pulls?$|body-up|inverted|skin the cat|shotgun|renegade"),
 ('Legs & Glutes', r'squat|lunge|leg |legs|legged|deadlift|glute|hip|hamstring|quad|thigh|step-? ?up|step-down|step over|jump|hop|bound|adduct|abduct|clam|fire hydrant|donkey|monster walk|thrust|wall sit|nordic|leap|landing|knee|bridge|pull[- ]through|plie|lateral walk|band walk|frog|toe|sumo|skater|pistol|kickback|rdl|slider|duck walk|kick|balance|heel|stance|groin|bell jump|box|depth|iliac|straddle|drinking bird|pirate'),
]
GROUPS = [(g, rx(r)) for g, r in GROUPS]
EQUIPMENT = [
 ('Smith machine', r'smith machine|on smith'), ('Suspension & rings', r'suspen|\brings?\b|trx'), ('Kettlebell', r'kettlebell|bottoms-up|hand-to-hand swing'),
 ('Dumbbell', r'dumbbell|goblet|renegade|arnold|hammer curl|zottman|concentration curl|circus|tate press|gorilla row'), ('Landmine', r'landmine|t-bar|long bar|meadows|linear jammer'),
 ('EZ bar', r'ez-bar'), ('Trap bar', r'trap bar'),
 ('Band', r'\bband'), ('Cable', r'cable|pulley|pushdown|pallof|bayesian|straight-arm rope|face pull|v-bar (tri|pull(?!-up))|rope (crunch|straight|tri)'),
 ('Medicine ball', r'medicine ball|dead ball|wall ball|weighted ball|ball (slam|chest pass|russian)'), ('Stability ball', r'stability ball|\bball\b(?!.*relay)'), ('BOSU', r'bosu'),
 ('Sandbag', r'sandbag'), ('Ab wheel', r'ab (wheel|roller|rollout)'), ('Foam roller', r'foam roll'), ('Sliders', r'slider'), ('Sled', r'sled(?!ge)|prowler'), ('Tyre', r'tyre|tire flip|sledgehammer'),
 ('Battle ropes', r'battle rope|rope (wave|slam)|\bwave|spiral whips'), ('Jump rope', r'jump rope|unders'),
 ('Machine', r'machine|lever(age)?\b(?! raise)(?!$)|plate-loaded|hammer strength|selectorized|pec deck|leg press|leg extension|leg curl$|lat pulldown|pulldown|hack squat|pendulum|ghd|captain|reverse hyper|roman chair|treadmill|elliptical|bike|arc trainer|stair ?(cl|ma)|step ?mill|ski ?erg|versaclimber|assault|multi hip|calf press|seated calf raise$|thigh ab|thigh ad|torso rotation machine|belt squat|recumbent|seated row'),
 ('Barbell', r'barbell|bench press|deadlift|clean|snatch|\bjerk|overhead press|military|push press|front squat|back squat|good morning|rack pull|pendlay|yates|\bjm\b|zercher|olympic|floor press|pin press|board press|thruster|axle|bradford|skull crusher|power partial|jefferson|z press|guillotine|sumo dead|romanian|speed squat|bent-over row|box squat|with chains'),
 ('Plate', r'\bplate\b'), ('Box or bench', r'\bbox\b|bench|step-? ?up|step-down|\bchair'), ('Pull-up bar', r'pull-?up|chin-?up|hang|toes-to-bar|muscle-?up|front lever|back lever|skin the cat|flexed-arm'),
 ('Dip bars', r'\bdips?\b(?!.*(hip|squat|plank))|parallel|parallette'), ('Strongman', r'atlas|yoke|keg|log lift|farmer|conan|car dead|fireman|rickshaw|stones'),
]
EQUIPMENT = [(e, rx(r)) for e, r in EQUIPMENT]
SECONDS = rx(r"\bhold\b|holds\b|plank(?!.*(jack|tap|dip|lift|drive|knee|row|reach|up|lunge|pull|claps|clock|builder|toe|walk|crunch|raise|wave|drag))|hang(?!.*(clean|snatch|raise|knee|pike|wiper|crunch|good|power|jerk))|wall sit(?! pass)|\bl-? ?sit(?! pull)|isometric|carry\b|walk\b|planche lean|superman holds|stir the pot|squeezes?$|vacuum|swimmers|battle rope|wave|bear crawl|crawl|(sled|bear crawl|backward|plank|forward) drag|plate pinch|front lever$|balance (hold|board|reach)|single-leg (ankle )?balance$|facing balance|headstand|shadow|prowler|sled|skating")

def classify(name, kind):
    if name in OVERRIDE: return OVERRIDE[name]
    equip = next((e for e, r in EQUIPMENT if r.search(name)), '')
    if kind == 'assessment_or_mobility_measure' or STRETCH.search(name) and not re.search(r'(dumbbell|kettlebell|cable|barbell).*rotation', name, re.I):
        return 'Stretches', equip if equip in ('Foam roller', 'Band', 'Stability ball', 'Suspension & rings', 'Box or bench') else '', 'sec'
    if kind == 'drill' or CARDIO.search(name) and not re.search(r'squat|lunge|deadlift|curl|press|raise|plank|climbers|push-up|crunch|cable|\brow\b|glute kick|hip|swing|sit-up|walk\b.*(band|monster)|twist|donkey|flutter|scissor|kettlebell figure|swimmers', name, re.I):
        unit = 'reps' if re.search(r'burpee|jack|jump\b|hop|throw|star jump|drill|cone|turn|\(', name, re.I) and not re.search('rope|cycling|arms only|legs only|normal speed', name, re.I) else ('sec' if re.search(r'knees|kick|punch|jab|shuffle|skip|wave|slam|rope|strike|sprint|step (touch|out)|shots|unders', name, re.I) else 'min')
        return 'Cardio', equip, unit
    group = next((g for g, r in GROUPS if r.search(name)), 'Other')
    return group, equip, 'sec' if SECONDS.search(name) else 'reps'

def main():
    rows = list(csv.DictReader(open(HERE / 'names.csv', encoding='utf-8-sig')))
    taken = {n.lower() for n in GUIDED}
    items = {}
    for r in rows:
        name = r['simplified_name'].strip()
        for a, b in SPELLING: name = a.sub(b, name)
        name = name[0].upper() + name[1:]
        if name.lower() in taken: continue
        group, equip, unit = classify(name, r['entry_type'])
        it = items.setdefault(name.lower(), [name, group, EQUIPMENT_FIX.get(name, equip), unit, []])
        o = r['original_name'].strip()
        norm = lambda s: re.sub(r'[^a-z0-9]', '', s.lower())
        if norm(o) not in {norm(name), *map(norm, it[4])}: it[4].append(o)
    items = sorted(items.values(), key=lambda x: x[0].lower())
    groups = sorted({i[1] for i in items}); equip = sorted({i[2] for i in items}); units = ['reps', 'sec', 'min']
    lines = ['|'.join([i[0], str(groups.index(i[1])), str(equip.index(i[2])), str(units.index(i[3])), *i[4]]) for i in items]
    assert not any('`' in l or '\\' in l or '$' in l for l in lines)
    OUT.write_text('/* Made by tools/exercises/build_list.py. Each line: name|group|equipment|unit|other names... */\n'
                   f'const LIST_GROUPS={json.dumps(groups)}\nconst LIST_EQUIPMENT={json.dumps(equip)}\nconst LIST_UNITS={json.dumps(units)}\nconst LIST_RAW=`' + '\n'.join(lines) + '`\n')
    return items
if __name__ == '__main__':
    items = main()
    print(len(items), collections.Counter(i[1] for i in items).most_common(), collections.Counter(i[2] for i in items).most_common(), collections.Counter(i[3] for i in items), sep='\n')
    if '-v' in sys.argv:
        by = collections.defaultdict(list)
        for i in items: by[i[1]].append(i[0] + ('' if i[3] == 'reps' else ' «' + i[3] + '»'))
        for g in by: print(f'\n## {g}:', '; '.join(by[g]))
