// Run with node tests/core30_rope.cjs. Match the WebView's lazy bundle order.
const assert = require('node:assert/strict')
global.window = global
require('../app/src/main/assets/machine_contact_profiles.js')
assert.equal(global.THREE, undefined)
require('../app/src/main/assets/vendor/three_bundle.js')

const rope = createCableAccessory('rope_v')
const apex = new THREE.Vector3(0, 1.2, 0)
for (const width of [0.3, 0.1, 0, 0.4]) {
  const left = new THREE.Vector3(-width, 1.2 - width, width)
  const right = new THREE.Vector3(width, 1.2 - width, width)
  updateRopeVAccessory(rope, apex, left, right)
  for (const [segment, target] of [[rope.userData.leftSeg, left], [rope.userData.rightSeg, right]]) {
    assert.ok(Math.abs(segment.quaternion.length() - 1) < 1e-6)
    assert.ok(segment.position.distanceTo(apex.clone().lerp(target, 0.5)) < 1e-6)
    if (width) {
      const end = new THREE.Vector3(0, segment.scale.y / 2, 0)
      end.applyQuaternion(segment.quaternion).add(segment.position)
      assert.ok(end.distanceTo(target) < 1e-6)
    }
  }
}
