import assert from 'node:assert/strict';
import { register } from 'node:module';
register('../../riverscape/tests/three-loader.mjs', import.meta.url);
const THREE = await import('three');
const { GeometryBatch, vec } = await import('../../riverscape/src/math.js');
const { addLilyBlade } = await import('../src/plants.js');
const { LEAVES, SURFACE_LEAVES, CROWNS, floorHeight } = await import('../src/layout.js');

// Check the real blade surfaces at every authored placement, including the nearly
// horizontal pads. A collapsed basal sinus or reversed fan would corrupt shadows.
for (const [id, definition] of [...LEAVES, ...SURFACE_LEAVES].entries()) {
  const [crown, x, y, z, length, width, tilt, roll, yaw, , shape] = definition;
  const [rx, rz] = CROWNS[crown], root = vec(rx, floorHeight(rx, rz), rz);
  const attachment = vec(x, y, z), batch = new GeometryBatch();
  addLilyBlade(batch, { attachment, root, length, width, tilt, roll, yaw,
    color: new THREE.Color('#fff'), parent: { direction: vec(1, 0, 0), tangent: vec(0, 1, 0),
      distance: attachment.distanceTo(root), compliance: .11 }, seed: id * 1.91, floating: y > 10, shape });
  const geometry = batch.geometry(), positions = geometry.attributes.position;
  for (const attribute of Object.values(geometry.attributes)) {
    assert([...attribute.array].every(Number.isFinite), `Leaf ${id}: finite ${attribute.name || 'attributes'}`);
  }
  assert(positions.count > 2000);
  assert.deepEqual(Array.from(positions.array.slice(0, 3)), [x, y, z].map(Math.fround), 'Blade begins at the petiole attachment');
  const a = vec(0, 0, 0), b = a.clone(), c = a.clone(), ab = a.clone(), ac = a.clone();
  const indices = geometry.index.array;
  let tinyTriangles = 0;
  for (let i = 0; i < indices.length; i += 3) {
    for (const vertex of indices.slice(i, i + 3)) assert(vertex < positions.count);
    a.fromBufferAttribute(positions, indices[i]); b.fromBufferAttribute(positions, indices[i + 1]); c.fromBufferAttribute(positions, indices[i + 2]);
    ab.subVectors(b, a); ac.subVectors(c, a);
    if (ab.cross(ac).lengthSq() < 1e-17) tinyTriangles++;
  }
  assert.equal(tinyTriangles, 0, `Leaf ${id}: no zero-area triangles at the sinus`);
  for (let vertex = 0; vertex < geometry.attributes.normal.count; vertex++) {
    const normal = a.fromBufferAttribute(geometry.attributes.normal, vertex);
    assert(Math.abs(normal.length() - 1) < .001, `Leaf ${id}: usable shading normals`);
  }
}
console.log('PASS: all lily blades and floating pads have finite anatomy, attached petioles, valid indices, noncollapsed basal lobes and unit normals');
