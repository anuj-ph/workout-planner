"""Write steps_data.js: written steps for exercises matched by name to the Open Exercises Dataset (CC BY 4.0),
with our own steps (own_steps.json) for common ones it lacks. Input: match.json from the source matching.
Usage: build_steps.py /path/to/match.json"""
import json, pathlib, sys
HERE = pathlib.Path(__file__).parent
m = json.load(open(sys.argv[1]))
# Their version uses another position or weight than the one shown in 3D, so the app's own steps stay.
DIFFERS = ('Barbell Wrist Curl;Dumbbell Wrist Curl;Dumbbell Reverse Wrist Curl;Reverse Wrist Curl;Dumbbell Z Press;Overhead Carry;Overhead Triceps Extension;Single-Arm Lat Pulldown;Kettlebell Clean;'
 'Hip Thrust;Cable Rope Overhead Triceps Extension;Hamstring Stretch;Neck Flexion;Lateral Neck Raise;L-Sit;Single-Arm Dumbbell Row;Sled Pull;Body Saw;Handstand Push-Up;Handstand Hold;Cross-Body Hammer Curl;'
 'Barbell Calf Raise;Dumbbell Calf Raise;Single-Leg Calf Raise;Ankle Circles;Reverse Hyperextension;Skull Crusher').split(';')
own = json.load(open(HERE / 'own_steps.json')); out = {}
for n, s in m.items():
    o = s.get('open'); src = sorted({'open': 'Open Exercises Dataset', 'movekit': 'MoveKit', 'fed': 'free-exercise-db', 'longhaul': 'Longhaul Fitness'}[k] for k in s)
    e = {}
    if n in own: e['s'] = own[n]
    elif o and n not in DIFFERS: e['s'] = o['steps']; e['o'] = 1; e['t'] = (o.get('tips') or [])[:2]
    if src: e['m'] = src
    if s.get('movekit'): e['u'] = s['movekit']['url'].rsplit('/', 1)[1]
    if e: out[n] = e
for n in own:
    assert n in m, n
OUT = HERE.parent.parent / 'app/src/main/assets/steps_data.js'
OUT.write_text('/* Written by tools/exercises/build_steps.py. s: steps, t: tips, o: from the Open Exercises Dataset (CC BY 4.0), m: where the name was matched, u: MoveKit page. */\nconst STEPS=' + json.dumps(out, ensure_ascii=False, separators=(',', ':')).replace('},"', '},\n"') + '\n')
print(len(out), sum('s' in e for e in out.values()), OUT.stat().st_size // 1024, 'KB')
