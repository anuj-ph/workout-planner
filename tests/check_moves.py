"""Play every mapped movement and report hands or feet that miss, go through the floor, or fail to build.
Usage: check_moves.py [only ids containing this text, or every=9 for one in nine]"""
import json, re, subprocess, sys
from contact_sheet import *
CHECK = """(id)=>{const t=performance.now(),spec=moveSpec(id,'x');window._st&&_st.dispose();_sheet.innerHTML='<div class="three-stage-wrap" style="width:120px"><canvas class="three-asset-canvas" style="width:120px;height:120px"></canvas></div>';window._st=new ThreeAssetStage(_sheet,spec,{paused:true})}"""
READ = """()=>{const s=_st,v=new THREE.Vector3();let worst=0,low=9,who='',jump=0,prev={},arm=0;const P=n=>s.rigController.bones[n].getWorldPosition(new THREE.Vector3());for(let i=0;i<=48;i++){s._updateFrame((i%48)/48);for(const h of ['Left','Right']){const e=P(h+'ForeArm');arm=Math.max(arm,P(h+'Arm').sub(e).angleTo(P(h+'Hand').sub(e))*57.3)}worst=Math.max(worst,s._lastFrameState.contactErrorsMm.worst);for(const n of ['LeftToeBase','RightToeBase','LeftFoot','RightFoot','LeftHand','RightHand','Head','Hips','LeftLeg','RightLeg','LeftForeArm','RightForeArm']){const p=s.rigController.bones[n].getWorldPosition(v);if(!(p.y>-9))return ['NaN',0,n,0,0];if(p.y<low){low=p.y;who=n}if(prev[n])jump=Math.max(jump,prev[n].distanceTo(p));prev[n]=p.clone()}}return [worst,low,who,jump,arm]}"""
def main(only=''):
    rows = json.loads(subprocess.check_output(['node', str(ROOT) + '/tools/exercises/check_recipes.js', '-i'], text=True)); bad = []
    with sync_playwright() as p:
        page = open_app(p, 600, 900); page.evaluate("ensureThreeBundlesLoaded()"); page.wait_for_function("window.GYM3D&&window.THREE"); page.evaluate(SHOT, ['squat|{}', '', []])
        rows = rows[::int(only[6:])] if only.startswith('every=') else [r for r in rows if only in r[0]]
        for id, names in rows:
            try:
                page.evaluate(CHECK, id); page.wait_for_function("_st._framePoints", timeout=30000); worst, low, who, jump, arm = page.evaluate(READ)
            except Exception as e: bad.append((id, 'FAILED ' + str(e).split('\n')[0][:160])); continue
            note = (worst == 'NaN' and 'NaN ' or (worst > 45 and f'miss {worst:.0f}mm ' or '')) + (low < -0.08 and f'{who} {low*100:.0f}cm ' or '') + (jump > 0.55 and not id.startswith('jump') and f'jump {jump:.2f}' or '')
            straight = re.match(r'(ohp|arnold|press|jerk|pulldown|handstand)\|', id) or re.match(r'(pullup|dip)\|', id) and 'flex' not in id or re.search(r'"(then|over|overdb|overkb)"', id) and not id.startswith('slam')
            if straight and arm < 142 and '"alt"' not in id: note += f'arms only reach {arm:.0f} degrees'
            if note: bad.append((id, note + '  ' + names[0]))
    for b in bad: print(*b)
    print(f'{len(rows)} movements played, {len(bad)} to look at', page.errors[:3]); return bad
if __name__ == '__main__': sys.exit(1 if main(*sys.argv[1:2]) else 0)
