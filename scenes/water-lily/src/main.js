import * as THREE from 'three';
import { installControls, preferredQuality, reportSceneError } from '../../shared/controls.js';
import { createFrameLoop } from '../../shared/frame-loop.js';
import { createComposite } from '../../riverscape/src/composite.js';
import { createWaterSurface } from '../../riverscape/src/depth-backdrop.js';
import { waterTime } from '../../riverscape/src/water.js';
import { renderSettings, framebufferSize, qualityName, frameRate } from '../../riverscape/src/render-policy.js';
import { createLilyPlants } from './plants.js';
import { createLilyEnvironment } from './environment.js';

const canvas = document.querySelector('#scene'), habitat = document.querySelector('#habitat');
const query = new URLSearchParams(location.search);
const wallpaper = document.documentElement.dataset.motion === 'host';
const storageKey = 'habitat-water-lily-quality';
let profile = preferredQuality(query, { storageKey, normalize: qualityName, defaultQuality: 'ultra' });
let paused = !wallpaper && matchMedia('(prefers-reduced-motion: reduce)').matches;
if (query.get('still') === '1' || query.has('capture')) paused = true;
if (query.has('capture')) document.body.classList.add('clean', 'capture');
let onBattery = false, requestedRate = wallpaper ? 0 : 60;
let settings = renderSettings({ profile, wallpaper, pixelRatio: devicePixelRatio });
let loop, applySettings = () => {}, updateControls = () => {};

window.habitatPause = value => { paused = Boolean(value); loop?.setPaused(paused); updateControls(); };
window.habitatRate = value => {
  requestedRate = Number.isFinite(value) && value > 0 ? Math.min(120, value) : 0;
  loop?.setRate(frameRate(profile, requestedRate, onBattery)); updateControls();
};
window.habitatPower = value => {
  if (onBattery === Boolean(value)) return;
  onBattery = Boolean(value); applySettings();
  loop?.setRate(frameRate(profile, requestedRate, onBattery)); updateControls();
};
window.habitatQuality = value => {
  const next = qualityName(value); if (next === profile) return;
  profile = next; applySettings(); loop?.setRate(frameRate(profile, requestedRate, onBattery)); updateControls();
};

async function start() {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false,
    powerPreference: settings.powerPreference });
  renderer.setPixelRatio(1); renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.03;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false; renderer.info.autoReset = false;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(27, 1.92, .2, 65);
  camera.position.set(1.0, 6.3, 26); camera.lookAt(0, 5.1, -3.8);
  const { key } = createLilyEnvironment(scene, settings);
  const plants = createLilyPlants(scene, { anisotropy: Math.min(16, renderer.capabilities.getMaxAnisotropy()) });
  const water = createWaterSurface(scene, { depth: 7.2, centerZ: -.4 });
  const { target, post, postScene, postCamera } = createComposite(camera, settings);
  let contextLost = false, zeroSize = false, forceShadows = true;
  const maxDimension = Math.min(renderer.capabilities.maxTextureSize,
    renderer.getContext().getParameter(renderer.getContext().MAX_RENDERBUFFER_SIZE));
  const visibility = () => { loop?.setHidden(document.hidden || contextLost || zeroSize); updateControls(); };
  function resize() {
    settings = renderSettings({ profile, wallpaper, pixelRatio: devicePixelRatio, onBattery });
    const bounds = canvas.getBoundingClientRect();
    const dimensions = framebufferSize(bounds.width, bounds.height, settings.resolution, maxDimension, settings.maxPixels);
    zeroSize = !dimensions; visibility(); if (!dimensions) return;
    if (key.shadow.mapSize.x !== settings.shadowSize) {
      key.shadow.mapSize.set(settings.shadowSize, settings.shadowSize);
      key.shadow.map?.dispose(); key.shadow.map = null; forceShadows = true;
    }
    key.shadow.radius = 3 * settings.shadowSize / 4096;
    post.uniforms.aoSamples.value = settings.aoSamples; post.uniforms.clarity.value = settings.clarity;
    const { width, height } = dimensions;
    if (width !== target.width || height !== target.height) {
      renderer.setSize(width, height, false); target.setSize(width, height);
      post.uniforms.size.value.set(width, height);
      camera.aspect = bounds.width / bounds.height;
      // Portrait previews retain the full layout rather than crop away both crowns.
      camera.fov = camera.aspect < 1.45 ? THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(27 / 2)) * 1.92 / camera.aspect)) : 27;
      camera.updateProjectionMatrix(); forceShadows = true;
    }
    loop?.invalidate();
  }
  applySettings = () => { forceShadows = true; resize(); };
  new ResizeObserver(resize).observe(habitat);
  window.addEventListener('resize', resize); document.addEventListener('visibilitychange', visibility);
  canvas.addEventListener('webglcontextlost', event => { event.preventDefault(); contextLost = true; visibility(); });
  canvas.addEventListener('webglcontextrestored', () => location.reload());
  resize();
  updateControls = installControls({ habitat, isPaused: () => paused, isRunning: () => Boolean(loop?.state.running),
    pause: window.habitatPause, quality: () => profile, setQuality: window.habitatQuality, qualityStorageKey: storageKey });
  scene.traverse(object => { object.updateMatrix(); object.matrixAutoUpdate = false; });
  scene.updateMatrixWorld(true);
  let time = query.has('capture') ? Math.max(0, Math.min(120, Number(query.get('time')) || 0)) : 0;
  waterTime.value = time;
  let renderedFrames = 0, shadowFrames = 0, ready = false;
  function renderFrame(dt) {
    time += Math.min(.1, dt); waterTime.value = time;
    water.updateReflection(renderer, camera);
    // The same animated geometry is used in the 4K shadow pass and beauty pass.
    renderer.shadowMap.needsUpdate = forceShadows || dt > 0;
    if (renderer.shadowMap.needsUpdate) { shadowFrames++; forceShadows = false; }
    renderer.info.reset(); renderer.setRenderTarget(target); renderer.render(scene, camera);
    renderer.setRenderTarget(null); renderer.render(postScene, postCamera); renderedFrames++;
    if (!ready) { ready = true; document.querySelector('#loading').hidden = true; }
  }
  loop = createFrameLoop(renderFrame, { fps: frameRate(profile, requestedRate, onBattery), paused,
    hidden: document.hidden || zeroSize || contextLost });
  updateControls();
  window.habitatStats = () => ({ name: 'Water Lily', profile, onBattery, resolution: settings.resolution,
    framebuffer: [target.width, target.height], samples: target.samples, shadowSize: settings.shadowSize,
    aoSamples: settings.aoSamples, renderedFrames, shadowFrames, simulationTime: time,
    drawCalls: renderer.info.render.calls, triangles: renderer.info.render.triangles,
    plants: { ...plants.stats }, fish: { count: 0 }, shrimp: { count: 0 }, loop: loop.state });
  if (query.get('diagnostics') === '1') {
    const { installDiagnostics } = await import('../../shared/diagnostics.js');
    installDiagnostics({ renderer, loop, renderFrame, stats: window.habitatStats });
  }
  window.addEventListener('pagehide', () => loop.setHidden(true)); window.addEventListener('pageshow', visibility);
}
start().catch(reportSceneError);
