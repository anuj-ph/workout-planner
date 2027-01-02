// Turn the full-detail source athlete into a phone-sized GLB.
// Usage: node slim.mjs <source.gltf> <out.glb>
import { NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS } from '@gltf-transform/extensions'
import { prune, dedup, weldPrimitive, simplifyPrimitive, compactPrimitive, textureCompress } from '@gltf-transform/functions'
import { MeshoptSimplifier } from 'meshoptimizer'
import sharp from 'sharp'
const [src, out] = process.argv.slice(2)
// Triangle budget per material. Skin includes the hands, which need detail to grip.
const BUDGET = { Skin: 26000, Outfit: 22000, Hair: 9000, Shoes: 7000 }
const SIZE = { hair_short02: 1024, skin_young_caucasian_male: 1024, outfit_male_casualsuit06: 1024, outfit_male_casualsuit06_normal: 1024 }
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS)
const doc = await io.read(src)
await MeshoptSimplifier.ready
for (const mesh of doc.getRoot().listMeshes()) {
  mesh.setWeights([]); mesh.setExtras({})
  for (const prim of mesh.listPrimitives()) {
    prim.listTargets().forEach(t => prim.removeTarget(t)) // face and body morphs, never animated
    const name = prim.getMaterial().getName()
    compactPrimitive(prim)
    weldPrimitive(prim)
    const tris = prim.getIndices().getCount() / 3
    if (BUDGET[name]) simplifyPrimitive(prim, { simplifier: MeshoptSimplifier, ratio: Math.min(1, BUDGET[name] / tris), error: 0.01, lockBorder: false })
    compactPrimitive(prim)
    console.log(name, tris, '->', prim.getIndices().getCount() / 3, 'tris', prim.getAttribute('POSITION').getCount(), 'points')
  }
}
await doc.transform(dedup(), prune({ keepLeaves: true }))
for (const tex of doc.getRoot().listTextures()) {
  const key = (tex.getName() || '').replace(/\.\w+$/, ''), max = SIZE[key] || 512
  const meta = await sharp(tex.getImage()).metadata()
  const img = await sharp(tex.getImage()).resize(Math.min(max, meta.width), Math.min(max, meta.height), { fit: 'inside' }).webp({ quality: 86 }).toBuffer()
  console.log(key, meta.width, tex.getImage().length, '->', img.length)
  tex.setImage(img).setMimeType('image/webp')
}
const { EXTTextureWebP } = await import('@gltf-transform/extensions')
doc.createExtension(EXTTextureWebP).setRequired(true)
const bufs = doc.getRoot().listBuffers()
doc.getRoot().listAccessors().forEach(a => a.setBuffer(bufs[0]))
bufs.slice(1).forEach(b => b.dispose())
await io.write(out, doc)
