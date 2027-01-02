"""Every guide: hands and feet stay on the equipment, nothing jumps mid-rep, and the whole body stays in view."""
from common import *

CHECK = """()=>{
 const s=activeThreeStage,N=90,bones=['LeftHand','RightHand','LeftForeArm','RightForeArm','LeftFoot','RightFoot','LeftLeg','RightLeg','Head','Hips']
 const v=new THREE.Vector3(),view=['HeadTop_End','LeftHandMiddle2','RightHandMiddle2','LeftToeBase','RightToeBase','LeftForeArm','RightForeArm']
 let prev=null,jump=0,at='',miss=0,missAt=0,floor=9,out=0
 const t0=performance.now()
 for(let k=0;k<=N;k++){
  s.setPhase(k===N?0:k/N,true)
  const e=s._lastFrameState.contactErrorsMm.worst
  if(e>miss){miss=e;missAt=k/N}
  const now=bones.map(n=>s.rigController.bones[n].getWorldPosition(new THREE.Vector3()))
  now.forEach((p,i)=>{floor=Math.min(floor,p.y);if(!p.toArray().every(Number.isFinite))jump=9;if(prev&&p.distanceTo(prev[i])>jump){jump=p.distanceTo(prev[i]);at=bones[i]+' at '+(k/N).toFixed(2)}})
  for(const n of view){s.rigController.bones[n].getWorldPosition(v).project(s.camera);out=Math.max(out,Math.abs(v.x),Math.abs(v.y))}
  prev=now
 }
 return {ms:(performance.now()-t0)/N,jump:jump*1000*Math.min(1,s.cycleDuration/4.8),at,miss,missAt,floor,out}
}"""

with sync_playwright() as p:
    page = open_app(p)
    bad = []
    for name in page.evaluate("CATALOG.map(x=>x.name)"):
        open_guide(page, name)
        r = page.evaluate(CHECK)
        problems = [m for ok, m in (
            (r['miss'] < 25, f"contact off by {r['miss']:.0f} mm at {r['missAt']:.2f}"),
            (r['jump'] < 60, f"{r['at']} jumps {r['jump']:.0f} mm"),
            (r['floor'] > 0.02, 'below the floor'),
            (r['out'] < 1, 'out of frame')) if not ok]
        print(f"{name:27}{r['miss']:5.0f} mm {r['jump']:5.0f} mm/step {r['ms']:6.2f} ms  {'; '.join(problems) or 'ok'}")
        bad += [name] * bool(problems)
    # Closing a guide must give its graphics memory back.
    page.evaluate("closeAllModals()")
    assert page.evaluate("activeThreeStage") is None
    assert not page.errors, page.errors
    assert not bad, bad
    print('Passed')
