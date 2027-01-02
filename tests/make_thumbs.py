"""Re-render the exercise thumbnails from the real guides. Run after changing a pose."""
import io, time
from PIL import Image
from common import *
with sync_playwright() as p:
    page = open_app(p, device_scale_factor=2)
    page.evaluate("go('log')")
    (ASSETS / 'thumbs').mkdir(exist_ok=True)
    for x in page.evaluate("CATALOG.map(x=>({id:x.id,name:x.name,tab:x.tab}))"):
        open_guide(page, x['name'])
        page.evaluate("p=>activeThreeStage.setPhase(p)", 0.25 if x['tab'] == 'Cardio' else 0.43)
        page.add_style_tag(content='.stage-phase{display:none!important}')
        time.sleep(0.3)
        im = Image.open(io.BytesIO(page.locator('.three-asset-canvas').screenshot())).convert('RGB')
        w, h = im.size; m = int(w * 0.03)
        im.crop((m, m, w - m, h - m)).resize((224, 224), Image.LANCZOS).save(ASSETS / 'thumbs' / (x['id'] + '.webp'), quality=82)
    assert not page.errors, page.errors
