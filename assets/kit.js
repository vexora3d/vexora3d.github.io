// Vexora demo kit - shared Three.js setup for every demo page.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export { THREE };

const params = new URLSearchParams(location.search);
let fitScale = 1;
/** Distance multiplier for portrait screens - wrap camera presets with it. */
export const fit = (pos, look) => pos.map((v, i) => look[i] + (v - look[i]) * fitScale);
export const CAPTURE = params.has('capture'); // deterministic frames for video recording
export const LANG = (params.get('lang') || (navigator.language || 'bg')).toLowerCase().startsWith('bg') ? 'bg' : 'en';
export const t = (bg, en) => (LANG === 'bg' ? bg : en);

export const easeInOut = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

/** Creates renderer, scene, camera, controls, lights, and a render loop. */
export function createStage({
  background = 0x0f0f10, camera = [6, 4, 8], target = [0, 1, 0], fov = 40,
  minDistance = 2, maxDistance = 30, maxPolar = Math.PI / 2.05, ground = true, envIntensity = 1,
} = {}) {
  const canvas = document.querySelector('#stage');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: CAPTURE });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.9;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(background);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = envIntensity;

  const cam = new THREE.PerspectiveCamera(fov, 1, 0.05, 200);
  cam.position.set(...camera);
  const controls = new OrbitControls(cam, canvas);
  controls.target.set(...target);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.minDistance = minDistance;
  controls.maxDistance = maxDistance;
  controls.maxPolarAngle = maxPolar;
  controls.enablePan = false;

  const sun = new THREE.DirectionalLight(0xffffff, 2.2);
  sun.position.set(6, 10, 5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -12; sun.shadow.camera.right = 12;
  sun.shadow.camera.top = 12; sun.shadow.camera.bottom = -12;
  sun.shadow.bias = -0.0004;
  sun.shadow.radius = 4;
  scene.add(sun);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x222222, 0.35));

  if (ground) {
    const g = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.ShadowMaterial({ opacity: 0.35 }));
    g.rotation.x = -Math.PI / 2;
    g.receiveShadow = true;
    scene.add(g);
  }

  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    cam.aspect = w / h;
    // portrait screens: the control panel covers the bottom, so shift the picture up
    if (w / h < 1 && !CAPTURE) cam.setViewOffset(w, h, 0, h * 0.16, w, h); else cam.clearViewOffset();
    cam.updateProjectionMatrix();
  };
  addEventListener('resize', resize);
  resize();
  // portrait / phone screens: start further away so the whole object fits
  fitScale = cam.aspect < 1 ? Math.min(1.7, 1 / cam.aspect) : 1;
  cam.position.copy(new THREE.Vector3(...fit(camera, target)));

  // --- camera tweens
  let tween = null;
  const flyTo = (pos, look, duration = 1.4) => {
    tween = { from: cam.position.clone(), to: new THREE.Vector3(...pos), fromT: controls.target.clone(),
      toT: new THREE.Vector3(...look), start: null, duration };
  };

  const stage = { renderer, scene, camera: cam, controls, sun, flyTo, onFrame: null, autoplay: null, time: 0 };

  let last = 0;
  const frame = (time) => {
    const dt = Math.min(0.05, time - last); last = time; stage.time = time;
    if (tween) {
      if (tween.start === null) tween.start = time;
      const k = easeInOut(Math.min(1, (time - tween.start) / tween.duration));
      cam.position.lerpVectors(tween.from, tween.to, k);
      controls.target.lerpVectors(tween.fromT, tween.toT, k);
      if (k >= 1) tween = null;
    }
    if (CAPTURE && stage.autoplay) stage.autoplay(time, dt);
    stage.onFrame?.(time, dt);
    controls.update();
    renderer.render(scene, cam);
  };

  if (CAPTURE) {
    // the recorder calls __render(t) for every frame -> perfectly smooth video
    window.__render = (seconds) => { frame(seconds); return true; };
    document.body.classList.add('capture');
    if (params.has('clean')) document.body.classList.add('clean');
  } else {
    renderer.setAnimationLoop((ms) => frame(ms / 1000));
  }
  return stage;
}

// ---------------------------------------------------------------- materials & shapes

export const mat = (color, roughness = 0.6, metalness = 0, extra = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });

export function box(w, h, d, material, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = true;
  return m;
}

/** Rounded box built from a capsule-ish extrusion - soft furniture and product shapes. */
export function roundedBox(w, h, d, r, material, x = 0, y = 0, z = 0) {
  const s = new THREE.Shape();
  const hw = w / 2 - r, hh = h / 2 - r;
  s.moveTo(-hw, -h / 2); s.lineTo(hw, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2, -hh);
  s.lineTo(w / 2, hh); s.quadraticCurveTo(w / 2, h / 2, hw, h / 2); s.lineTo(-hw, h / 2);
  s.quadraticCurveTo(-w / 2, h / 2, -w / 2, hh); s.lineTo(-w / 2, -hh); s.quadraticCurveTo(-w / 2, -h / 2, -hw, -h / 2);
  const geo = new THREE.ExtrudeGeometry(s, { depth: d - 2 * r, bevelEnabled: true, bevelSize: r, bevelThickness: r,
    bevelSegments: 6, curveSegments: 10 });
  geo.translate(0, 0, -(d - 2 * r) / 2);
  const m = new THREE.Mesh(geo, material);
  m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = true;
  return m;
}

export function cyl(rt, rb, h, material, x = 0, y = 0, z = 0, seg = 32) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), material);
  m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = true;
  return m;
}

/** A simple room: floor + two/three walls + optional window opening light. */
export function room({ w = 8, d = 7, h = 3, floor = 0xb08a64, wall = 0xeeeae4, backWall = true } = {}) {
  const g = new THREE.Group();
  const f = box(w, 0.1, d, mat(floor, 0.55), 0, -0.05, 0); g.add(f);
  if (backWall) g.add(box(w, h, 0.12, mat(wall, 0.9), 0, h / 2, -d / 2));
  g.add(box(0.12, h, d, mat(wall, 0.9), -w / 2, h / 2, 0));
  return g;
}

export function plant(x, z, scale = 1) {
  const g = new THREE.Group();
  g.add(cyl(0.22 * scale, 0.17 * scale, 0.45 * scale, mat(0x2b2b2b, 0.5), 0, 0.22 * scale, 0));
  const leaf = mat(0x3d7a4a, 0.7);
  for (let i = 0; i < 7; i++) {
    const s = new THREE.Mesh(new THREE.SphereGeometry(0.28 * scale, 16, 12), leaf);
    s.position.set(Math.cos(i * 1.7) * 0.18 * scale, (0.75 + (i % 3) * 0.22) * scale, Math.sin(i * 1.7) * 0.18 * scale);
    s.scale.y = 1.3; s.castShadow = true; g.add(s);
  }
  g.position.set(x, 0, z);
  return g;
}

// ---------------------------------------------------------------- UI helpers

/** Swatch row: items = [{label, color, value}] -> calls onPick(item). Returns {pick(i)}. */
export function swatches(title, items, onPick, mount = '#ui') {
  const host = document.querySelector(mount);
  const group = document.createElement('div');
  group.className = 'group';
  group.innerHTML = `<div class="label">${title}</div><div class="row"></div>`;
  const row = group.querySelector('.row');
  const buttons = items.map((it, i) => {
    const b = document.createElement('button');
    b.className = 'swatch';
    b.title = it.label;
    b.setAttribute('aria-label', it.label);
    b.style.background = it.css || `#${new THREE.Color(it.color).getHexString()}`;
    b.onclick = () => pick(i);
    row.appendChild(b);
    return b;
  });
  const name = document.createElement('div');
  name.className = 'swatch-name';
  group.appendChild(name);
  host.appendChild(group);
  function pick(i) {
    buttons.forEach((b, j) => b.classList.toggle('on', i === j));
    name.textContent = items[i].label;
    onPick(items[i], i);
  }
  pick(0);
  return { pick, count: items.length };
}

/** Camera preset buttons: items = [{label, pos, look}] */
export function presets(title, items, stage, mount = '#ui') {
  const host = document.querySelector(mount);
  const group = document.createElement('div');
  group.className = 'group';
  group.innerHTML = `<div class="label">${title}</div><div class="row chips"></div>`;
  const row = group.querySelector('.row');
  const buttons = items.map((it, i) => {
    const b = document.createElement('button');
    b.className = 'chip';
    b.textContent = it.label;
    b.onclick = () => go(i);
    row.appendChild(b);
    return b;
  });
  host.appendChild(group);
  function go(i, duration) {
    buttons.forEach((b, j) => b.classList.toggle('on', i === j));
    stage.flyTo(items[i].pos, items[i].look, duration);
  }
  return { go, count: items.length };
}

export function info(html) {
  const el = document.querySelector('#info');
  if (!el) return;
  el.innerHTML = html;
  el.classList.toggle('show', !!html);
}

/** Clickable meshes: raycast on pointer up (ignores drags). */
export function clickable(stage, meshes, onClick, onHover) {
  const ray = new THREE.Raycaster();
  const p = new THREE.Vector2();
  const canvas = stage.renderer.domElement;
  let down = null;
  const hit = (e) => {
    const r = canvas.getBoundingClientRect();
    p.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(p, stage.camera);
    return ray.intersectObjects(meshes, false)[0]?.object || null;
  };
  canvas.addEventListener('pointerdown', (e) => (down = [e.clientX, e.clientY]));
  canvas.addEventListener('pointerup', (e) => {
    if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return;
    onClick(hit(e));
  });
  if (onHover) canvas.addEventListener('pointermove', (e) => {
    const o = hit(e);
    canvas.style.cursor = o ? 'pointer' : '';
    onHover(o);
  });
}

/** Fills header texts for the current language. */
export function chrome({ titleBg, titleEn, hintBg, hintEn }) {
  document.documentElement.lang = LANG;
  document.title = `${t(titleBg, titleEn)} · Vexora 3D`;
  document.querySelector('#title').textContent = t(titleBg, titleEn);
  document.querySelector('#hint').textContent = t(hintBg, hintEn);
  document.querySelector('#back').textContent = t('← Всички демота', '← All demos');
  document.querySelector('#badge').textContent = t('Демо концепция', 'Demo concept');
  const lang = document.querySelector('#lang');
  lang.textContent = LANG === 'bg' ? 'EN' : 'BG';
  lang.onclick = () => { params.set('lang', LANG === 'bg' ? 'en' : 'bg'); location.search = params.toString(); };
}
