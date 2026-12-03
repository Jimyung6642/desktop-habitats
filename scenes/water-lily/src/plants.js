import * as THREE from 'three';
import { GeometryBatch, vec, randomGenerator } from '../../riverscape/src/math.js';
import { foliageMaterial, foliageDepth, stem, stemStrand, blade } from '../../riverscape/src/foliage.js';
import { CROWNS, LEAVES, SURFACE_LEAVES, floorHeight } from './layout.js';
import { createLeafTextures } from './leaf-textures.js';

const TAU = Math.PI * 2;

// A cordate blade is a single cupped surface with a real basal cleft, two lobes,
// irregular margins and radial corrugation. Its texture follows the surface UVs.
export function addLilyBlade(batch, { attachment, root, length, width, tilt, roll, yaw,
  color, parent, seed, floating = false, shape = {} }) {
  let across = vec(Math.cos(yaw), 0, -Math.sin(yaw));
  let up = vec(-Math.sin(yaw) * Math.cos(tilt), Math.sin(tilt), -Math.cos(yaw) * Math.cos(tilt));
  const normal = new THREE.Vector3().crossVectors(across, up).normalize();
  const oldAcross = across;
  across = oldAcross.clone().multiplyScalar(Math.cos(roll)).addScaledVector(up, Math.sin(roll));
  up = up.clone().multiplyScalar(Math.cos(roll)).addScaledVector(oldAcross, -Math.sin(roll));
  const rows = 34, cols = 112;
  const cup = shape.cup ?? .22, arch = shape.arch ?? .14, twist = shape.twist ?? .18;
  const droop = shape.droop ?? .15, fold = shape.fold ?? 0;
  const strandAt = (r) => ({ ...parent, direction: parent.direction.clone().lerp(normal, r * .2).normalize(),
    distance: parent.distance + r * length * .16, compliance: floating ? .012 : .11 });
  const center = batch.vertex(attachment, [.5, .3 / 1.3], color, root, strandAt(0), .63);
  for (let row = 1; row <= rows; row++) {
    const r = row / rows;
    for (let col = 0; col <= cols; col++) {
      const theta = -.985 * Math.PI + col / cols * 1.97 * Math.PI;
      const gap = Math.PI - Math.abs(theta);
      const sinus = THREE.MathUtils.smoothstep(gap, 0, .42);
      const ripple = 1 + .022 * Math.sin(theta * 5 + seed) + .014 * Math.sin(theta * 9.5 - seed * .7);
      const x = Math.sin(theta) * width * ripple * sinus;
      const y = (.35 + .65 * Math.cos(theta)) * length * ripple * sinus;
      const u = x * r / width, v = y * r / length;
      const positiveV = Math.max(0, v);
      // Curvature lives in the actual lamina, so its sides and curled tip cast
      // shadows onto one another. The two lobes have different torsion.
      let acrossDistance = x * r + width * .08 * Math.sin(seed * 2.1) * positiveV ** 2;
      let relief = length * (arch * Math.sin(Math.PI * positiveV) - droop * positiveV ** 3)
        - width * cup * u * u * (.38 + .62 * r)
        + width * twist * u * Math.sin(Math.PI * (v + .3) / 1.3) * r;
      const wrinkle = floating ? .22 : 1;
      relief += wrinkle * width * (.055 * Math.sin(theta * 4.8 + seed) + .020 * Math.sin(theta * 9.3 - seed)) * r ** 4;
      relief += wrinkle * width * .009 * Math.cos(theta * 9 + seed * .2) * Math.sin(Math.PI * r) * r;
      relief += wrinkle * width * .032 * Math.exp(-u * u / .003) * Math.sin(Math.PI * positiveV);
      if (fold) {
        const angle = u * fold;
        acrossDistance = width * Math.sin(angle) / fold;
        relief += width * (1 - Math.cos(angle)) / fold;
      }
      const tipTurn = length * .085 * positiveV ** 4;
      const p = attachment.clone().addScaledVector(across, acrossDistance)
        .addScaledVector(up, y * r - tipTurn).addScaledVector(normal, relief);
      const tint = color.clone().multiplyScalar(.96 + .04 * Math.sin(theta * 2.1 + r * 4.7 + seed));
      const tissue = floating ? .40 : .48 + .20 * Math.abs(u) + .04 * Math.sin(theta * 2 + seed);
      batch.vertex(p, [.5 + x * r / (2 * width), (y * r / length + .3) / 1.3], tint, root, strandAt(r), tissue);
      if (row === 1 && col < cols) batch.indices.push(center, center + 1 + col + 1, center + 1 + col);
      if (row < rows && col < cols) {
        const a = center + 1 + (row - 1) * (cols + 1) + col;
        batch.indices.push(a, a + 1, a + cols + 1, a + 1, a + cols + 2, a + cols + 1);
      }
    }
  }
}

export function createLilyPlants(scene, { anisotropy = 8 } = {}) {
  const green = new GeometryBatch(), bronze = new GeometryBatch(), stalks = new GeometryBatch();
  const random = randomGenerator(723143), between = (a, b) => a + (b - a) * random();
  let id = 0;
  for (const definition of [...LEAVES, ...SURFACE_LEAVES]) {
    const [crown, x, y, z, length, width, tilt, roll, yaw, isBronze, shape] = definition;
    const [rx, rz] = CROWNS[crown], root = vec(rx, floorHeight(rx, rz), rz);
    const attachment = vec(x, y, z);
    const tall = y > 10;
    const offset = tall ? (crown === 1 ? 2.7 : -.65) : between(-.65, .65);
    const points = [root,
      root.clone().lerp(attachment, .32).add(vec(offset * .3, .2, -.35)),
      root.clone().lerp(attachment, .72).add(vec(offset, tall ? -.8 : .30, -.25)), attachment];
    const smoothPoints = new THREE.CatmullRomCurve3(points).getPoints(tall ? 24 : 16);
    const petiole = stem(stalks, smoothPoints, tall ? .035 : between(.026, .044),
      new THREE.Color(isBronze ? '#34391c' : '#394528'), root, tall ? .012 : .11);
    const parent = stemStrand(petiole.curve, 1, petiole.length, tall ? .012 : .11);
    addLilyBlade(isBronze ? bronze : green, { attachment, root, length, width, tilt, roll, yaw,
      color: new THREE.Color().setHSL(isBronze ? .12 : between(.25,.29), between(.07,.15), between(.68,.84)),
      parent, seed: id++ * 1.91, floating: tall, shape });
  }
  const textures = createLeafTextures(anisotropy);
  const meshes = [];
  for (const [batch, map, name] of [[green, textures.green, 'Curved green lily leaves'],
    [bronze, textures.bronze, 'Young bronze lily leaves']]) {
    const material = foliageMaterial({ detail: false, cacheKey: 'water-lily-lamina-v2' });
    material.map = map; material.bumpMap = textures.bump; material.bumpScale = .014;
    material.roughness = .86; material.specularIntensity = .025;
    const original = material.onBeforeCompile;
    material.onBeforeCompile = shader => {
      original(shader);
      shader.fragmentShader = shader.fragmentShader.replace('#include <color_fragment>',
        '#include <color_fragment>\nif(!gl_FrontFacing) diffuseColor.rgb *= vec3(.87,.85,.73);');
      shader.fragmentShader = shader.fragmentShader.replace('#include <opaque_fragment>', `
        float rearDepth=smoothstep(2.,13.,-vWaterPosition.z);
        outgoingLight*=1.-rearDepth*.22;
        outgoingLight=mix(outgoingLight,vec3(.10,.17,.13),rearDepth*.19);
        #include <opaque_fragment>
      `);
    };
    const mesh = new THREE.Mesh(batch.geometry(), material);
    mesh.name = name; mesh.castShadow = true; mesh.receiveShadow = true;
    mesh.customDepthMaterial = foliageDepth(); scene.add(mesh); meshes.push(mesh);
  }
  const petioles = new THREE.Mesh(stalks.geometry(), foliageMaterial());
  petioles.name = 'Curved lily petioles'; petioles.castShadow = true; petioles.receiveShadow = true;
  petioles.customDepthMaterial = foliageDepth(); scene.add(petioles); meshes.push(petioles);

  const grass = new GeometryBatch();
  // Tufts follow the planted banks. The foreground and diagonal channel stay
  // sparse, so the aquasoil remains a visible route into the rear of the tank.
  const grassBanks = [
    [-8.3, 1.0, 3.7, 3.0, 23], [-5.5, -4.5, 2.4, 2.8, 13],
    [8.1, -7.3, 2.7, 3.2, 15], [4.4, -11.1, 1.9, 2.4, 9], [3.9, -3.0, 1.1, 1.2, 5],
  ];
  for (const [cx, cz, spanX, spanZ, count] of grassBanks) for (let clump = 0; clump < count; clump++) {
    const angle = between(0, TAU), radius = Math.sqrt(random());
    const x = cx + Math.cos(angle) * spanX * radius, z = cz + Math.sin(angle) * spanZ * radius;
    const blades = Math.floor(between(9, 18));
    for (let leaf = 0; leaf < blades; leaf++) {
      const root = vec(x + between(-.15, .15), 0, z + between(-.12, .12));
      root.y = floorHeight(root.x, root.z) + .02;
      const height = between(.20, .61), direction = between(0, TAU), reach = between(.10, .39);
      const end = root.clone().add(vec(Math.cos(direction) * reach, height, Math.sin(direction) * reach));
      blade(grass, [root, root.clone().lerp(end, .62).add(vec(0, height * .26, 0)), end],
        between(.008, .018), new THREE.Color().setHSL(between(.23, .30), .58, between(.10, .18)),
        root, .23, { rows: 12, cols: 2, thin: .56, twist: direction });
    }
  }
  const hairgrass = new THREE.Mesh(grass.geometry(), foliageMaterial());
  hairgrass.name = 'Sparse hairgrass tufts'; hairgrass.castShadow = true; hairgrass.receiveShadow = true;
  hairgrass.customDepthMaterial = foliageDepth(); scene.add(hairgrass); meshes.push(hairgrass);
  return { meshes, stats: { crowns: CROWNS.length, submergedLeaves: LEAVES.length,
    floatingLeaves: SURFACE_LEAVES.length, textureSize: 2048,
    triangles: meshes.reduce((sum, mesh) => sum + mesh.geometry.index.count / 3, 0) } };
}
