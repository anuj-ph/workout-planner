"""Draw moves side by side for checking by eye. Usage: contact_sheet.py out.png 'press|{}' 'row|{"gear":"barbell"}' ..."""
import base64, io, sys
from PIL import Image, ImageDraw
from common import *
SHOT = """([id,name,phases])=>{
 window._sheet=window._sheet||(()=>{const b=document.createElement('div');b.innerHTML='<div class="three-stage-wrap" style="width:300px"><canvas class="three-asset-canvas" style="width:300px;height:300px"></canvas></div>';document.body.prepend(b);return b})()
 if(window._st)window._st.dispose(); _sheet.innerHTML='<div class="three-stage-wrap" style="width:300px"><canvas class="three-asset-canvas" style="width:300px;height:300px"></canvas></div>'
 window._st=new ThreeAssetStage(_sheet,id.includes('|')?moveSpec(id,name):CATALOG.find(x=>x.id===id),{paused:true})}"""
DRAW = """(phases)=>{const s=_st;let worst=0,low=9;const v=new THREE.Vector3();for(let i=0;i<24;i++){s._updateFrame(i/24);worst=Math.max(worst,s._lastFrameState.contactErrorsMm.worst);for(const n of ['LeftToeBase','RightToeBase','LeftFoot','RightFoot','LeftHand','RightHand','Head','Hips','LeftLeg','RightLeg'])low=Math.min(low,s.rigController.bones[n].getWorldPosition(v).y)}
 return [phases.map(p=>{s.setPhase(p);return s.canvas.toDataURL('image/jpeg',.9)}),worst,low]}"""
def sheet(ids, out, phases=(0.0, 0.5), cols=8, names=None, size=230):
    with sync_playwright() as p:
        page = open_app(p, 600, 900); page.evaluate("ensureThreeBundlesLoaded()"); page.wait_for_function("window.GYM3D&&window.THREE")
        cells = []
        for i, id in enumerate(ids):
            try:
                page.evaluate(SHOT, [id, '', []]); page.wait_for_function("_st._framePoints", timeout=30000)
                pics, worst, low = page.evaluate(DRAW, list(phases))
            except Exception as e:
                print('FAILED', id, str(e).split('\n')[0][:200], page.errors[-1:]); continue
            im = Image.new('RGB', (size * len(phases), size + 16), 'white')
            for k, d in enumerate(pics): im.paste(Image.open(io.BytesIO(base64.b64decode(d.split(',')[1]))).convert('RGB').resize((size, size)), (k * size, 16))
            note = (f' MISS{worst:.0f}' if worst > 25 else '') + (f' LOW{low*100:.0f}' if low < 0.01 else '')
            ImageDraw.Draw(im).text((3, 2), ((names or ids)[i])[:size * len(phases) // 6 - 10] + note, fill='red' if note else 'black'); cells.append(im)
        per = max(1, cols // len(phases)); w, h = cells[0].size; rows = -(-len(cells) // per)
        o = Image.new('RGB', (per * (w + 4), rows * (h + 4)), '#999')
        for i, c in enumerate(cells): o.paste(c, (i % per * (w + 4), i // per * (h + 4)))
        o.save(out); print(len(cells), 'drawn', page.errors[:3])
if __name__ == '__main__': sheet(sys.argv[2:], sys.argv[1])
