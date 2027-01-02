"""Draw the small list picture for every movement that has none yet. Usage: make_move_thumbs.py [all]"""
import base64, io, sys, time
from PIL import Image
from contact_sheet import *
out, t0 = ASSETS / 'thumbs', time.time()
with sync_playwright() as p:
    page = open_app(p, 600, 900); page.evaluate("ensureThreeBundlesLoaded()"); page.wait_for_function("window.GYM3D&&window.THREE")
    want = dict(page.evaluate("[...new Map(LIBRARY.filter(x=>!x.own&&recipeFor(x)&&recipeFor(x).id.includes('|')).map(x=>[thumbName(x),recipeFor(x).id]))]"))
    for f in out.glob('m*.webp'):
        if f.stem not in want and '_' not in f.stem: f.unlink()
    todo = [(n, i) for n, i in want.items() if 'all' in sys.argv or not (out / f'{n}.webp').exists()]
    for n, id in todo:
        if time.time() - t0 > 540: print('more to do'); break
        page.evaluate(SHOT, [id, '', []]); page.wait_for_function("_st._framePoints", timeout=30000)
        d = page.evaluate("()=>{_st.setPhase(0.43);return _st.canvas.toDataURL('image/png')}")
        im = Image.open(io.BytesIO(base64.b64decode(d.split(',')[1]))).convert('RGB'); w, h = im.size; m = int(w * 0.03)
        im.crop((m, m, w - m, h - m)).resize((168, 168), Image.LANCZOS).save(out / f'{n}.webp', quality=76)
    print(len(want), 'wanted,', len(list(out.glob('m*.webp'))), 'on disk', page.errors[:3])
