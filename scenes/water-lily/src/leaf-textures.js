import * as THREE from 'three';
import { randomGenerator } from '../../shared/random.js';

// Clean lamina tissue: soft chlorophyll variation, connected veins and fine
// surface grain. Silhouette and folds are geometry, never baked-in highlights.
export function createLeafTextures(anisotropy) {
  const size = 2048;
  const makeCanvas = () => Object.assign(document.createElement('canvas'), { width: size, height: size });
  const random = randomGenerator(428711);
  const green = makeCanvas(), bronze = makeCanvas(), bump = makeCanvas();
  const contexts = [green, bronze, bump].map(canvas => canvas.getContext('2d'));
  const pixels = contexts.map(context => context.createImageData(size, size));
  const fields = [9, 31, 113].map(count => ({ count,
    values: Float32Array.from({ length: (count + 1) ** 2 }, () => random() * 2 - 1) }));
  function tissueNoise(field, u, v) {
    const x = u * field.count, y = v * field.count, ix = Math.floor(x), iy = Math.floor(y);
    const fx = x - ix, fy = y - iy, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
    const i = iy * (field.count + 1) + ix, values = field.values;
    const a = values[i] * (1 - sx) + values[i + 1] * sx;
    const b = values[i + field.count + 1] * (1 - sx) + values[i + field.count + 2] * sx;
    return a * (1 - sy) + b * sy;
  }
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const u = x / size, v = y / size;
      const broad = tissueNoise(fields[0], u, v), fine = tissueNoise(fields[1], u, v);
      const micro = tissueNoise(fields[2], u, v);
      let bits = Math.imul(x + 19213, 374761393) ^ Math.imul(y + 3419, 668265263);
      bits = Math.imul(bits ^ (bits >>> 13), 1274126177);
      const grain = ((bits >>> 0) / 4294967295 - .5) * 2.6;
      const light = 1 + broad * .065 + fine * .020 + micro * .010;
      const i = (y * size + x) * 4;
      for (let map = 0; map < 2; map++) {
        const base = map ? [110, 100, 57] : [91, 117, 56];
        for (let channel = 0; channel < 3; channel++) pixels[map].data[i + channel] = base[channel] * light + grain;
        pixels[map].data[i + 3] = 255;
      }
      const height = 128 + fine * 2.0 + micro * 1.2 + grain * .4;
      pixels[2].data[i] = pixels[2].data[i + 1] = pixels[2].data[i + 2] = height;
      pixels[2].data[i + 3] = 255;
  }
  contexts.forEach((context, i) => { context.putImageData(pixels[i], 0, 0); context.lineCap = 'round'; });
  const ox = size * .5, oy = size * (1 - .3 / 1.3);
  const angles = [-2.54, -2.18, -1.81, -1.46, -1.13, -.81, -.43, 0, .46, .85, 1.19, 1.51, 1.86, 2.23, 2.56];
  const veins = angles.map(angle => {
    const end = [ox + Math.sin(angle) * size * .485, oy - (.35 + Math.cos(angle) * .65) * size / 1.3];
    const dx = end[0] - ox, dy = end[1] - oy;
    return [[ox, oy], [ox + dx * .24 - dy * .035, oy + dy * .22 + dx * .035],
      [ox + dx * .74 - dy * .025, oy + dy * .71 + dx * .025], end];
  });
  function point(curve, t) {
    const s = 1 - t;
    return [0, 1].map(axis => s ** 3 * curve[0][axis] + 3 * s * s * t * curve[1][axis]
      + 3 * s * t * t * curve[2][axis] + t ** 3 * curve[3][axis]);
  }
  function stroke(curve, width, colors) {
    contexts.forEach((context, i) => {
      context.strokeStyle = colors[i]; context.lineWidth = width * (i === 2 ? 1.2 : 1);
      context.beginPath(); context.moveTo(...curve[0]);
      context.bezierCurveTo(...curve[1], ...curve[2], ...curve[3]); context.stroke();
    });
  }
  for (const [index, vein] of veins.entries()) {
    stroke(vein, index === 7 ? 9 : 6.5, ['rgba(43,69,29,.37)', 'rgba(67,65,30,.32)', '#949494']);
    for (let node = 2; node <= 17; node++) {
      const t = node / 19, start = point(vein, t);
      for (const side of [-1, 1]) {
        const adjacent = veins[index + side]; if (!adjacent) continue;
        const toward = point(adjacent, Math.min(.985, t + .055));
        const end = start.map((p, axis) => p + (toward[axis] - p) * .62);
        const branch = [start,
          [start[0] * .65 + end[0] * .35, start[1] * .65 + end[1] * .35 - 5],
          [start[0] * .25 + end[0] * .75, start[1] * .25 + end[1] * .75 - 3], end];
        stroke(branch, 2.4, ['rgba(161,168,92,.23)', 'rgba(175,158,95,.21)', '#888888']);
        // Fine branches grow from the curved vein itself, so nothing floats
        // disconnected on the blade or looks like embossed parallel spokes.
        for (const f of [.4, .72]) {
          const from = point(branch, f), other = point(vein, t + .025);
          const tip = [from[0] * .83 + other[0] * .17, from[1] * .83 + other[1] * .17 - 9];
          stroke([from, from, tip, tip], 1.1, ['rgba(176,178,112,.15)', 'rgba(187,173,115,.14)', '#838383']);
        }
      }
    }
    const highlight = vein.map(([x, y]) => [x - 1.3, y - .8]);
    stroke(highlight, index === 7 ? 3 : 2, ['rgba(175,182,110,.27)', 'rgba(185,169,106,.24)', '#999999']);
  }
  const texture = (canvas, color = false) => {
    const map = new THREE.CanvasTexture(canvas);
    if (color) map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = anisotropy;
    return map;
  };
  return { green: texture(green, true), bronze: texture(bronze, true), bump: texture(bump) };
}
