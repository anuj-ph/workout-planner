"""Render the picture at the top of the workout page from the app's own machines."""
import base64, io
from PIL import Image
from common import *
with sync_playwright() as p:
    page = open_app(p, color_scheme='dark')
    page.evaluate("ensureThreeBundlesLoaded()")
    page.evaluate("""()=>{const box=document.createElement('div');box.id='hero';box.innerHTML='<div class="three-stage-wrap" style="width:400px"><canvas class="three-asset-canvas"></canvas></div>';document.body.append(box);
      window.S=new ThreeAssetStage(box,CATALOG.find(x=>x.id==='t_bar_row'),{paused:true})}""")
    page.wait_for_function("window.S.characterRoot&&window.S._framePoints", timeout=40000)
    data = page.evaluate("""()=>{const s=S,T=THREE;s.setPhase(.3,true)
      const add=(id,x,z,r)=>{const m=s._standOnFloor(GYM3D.build(id,{}));m.position.x+=x;m.position.z+=z;m.rotation.y=r;s.scene.add(m);m.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true}})}
      add('smith-machine',-2.3,-1.9,.9);add('lat-pulldown',-.6,-3.1,.35);add('cable-crossover',3.1,-4.3,-.5);add('leg-press-45',-3.6,1.1,1.5);add('shoulder-press',1.9,-2.3,-.6);add('iso-row',-4.7,-3.6,.8)
      s.scene.background=new T.Color('#0d1712');s.scene.fog=new T.Fog('#0d1712',6,15)
      if(s.floorRingMat)s.floorRingMat.visible=false
      const floor=new T.Mesh(new T.PlaneGeometry(40,40),new T.MeshStandardMaterial({color:'#1d2b23',roughness:.55,metalness:.1}));floor.rotation.x=-Math.PI/2;floor.position.y=-.004;floor.receiveShadow=true;s.scene.add(floor)
      const lane=new T.Mesh(new T.PlaneGeometry(1.5,16),new T.MeshStandardMaterial({color:'#2c5419',roughness:.8}));lane.rotation.x=-Math.PI/2;lane.rotation.z=.5;lane.position.set(1.9,0,1.4);lane.receiveShadow=true;s.scene.add(lane)
      const bar=(x,y,z,w,r)=>{const b=new T.Mesh(new T.BoxGeometry(w,.05,.05),new T.MeshBasicMaterial({color:'#d8ff9e',fog:false}));b.position.set(x,y,z);b.rotation.y=r;s.scene.add(b)}
      bar(-3,3.5,-6,6,.3);bar(3,3.7,-6.5,7,-.25);bar(0,3.3,-4.6,4,.05)
      const g=new T.PointLight('#c1fa76',14,9);g.position.set(-2.2,2.6,-1.2);s.scene.add(g);const w=new T.PointLight('#ffffff',16,10);w.position.set(2.2,2.8,2.6);s.scene.add(w)
      const c=s.camera;c.fov=38;c.aspect=1240/760;s.renderer.setPixelRatio(1);s.renderer.setSize(1240,760,false);c.updateProjectionMatrix();c.position.set(3.5,1.35,3.6);c.lookAt(-.15,.95,.15)
      s.renderer.render(s.scene,c);return s.canvas.toDataURL('image/png')}""")
    im = Image.open(io.BytesIO(base64.b64decode(data.split(',')[1]))).convert('RGB')
    im.save(ASSETS / 'hero.webp', quality=80); im.save('/tmp/hero.png'); print(im.size, (ASSETS / 'hero.webp').stat().st_size)
