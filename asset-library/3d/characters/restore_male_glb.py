"""Reassemble the exact original male GLB from the split, lossless source assets."""
from pathlib import Path
import json, hashlib
here=Path(__file__).resolve().parent
meta=json.loads((here/'athlete_male.gltf').read_text())
data=(here/'athlete_male_glb_prefix.bin').read_bytes()+b''.join((here/b['uri']).read_bytes() for b in meta['buffers'])
assert hashlib.sha256(data).hexdigest()=="c58eda0e71a98db01f344528ed3965a60ff0e7f8c20ee8ad1e9a531991a44e3e"
(here/'athlete_male.glb').write_bytes(data)
print('Reassembled original athlete_male.glb')
