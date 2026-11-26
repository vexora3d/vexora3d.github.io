import { THREE, createStage, fit, chrome, mat, roundedBox, box, cyl, clickable, info, presets, t, easeInOut } from '../../assets/kit.js?v=3';

chrome({
  titleBg: 'Продукт, обяснен в 3D', titleEn: 'Product explained in 3D',
  hintBg: 'Плъзнете, за да разглобите устройството, и кликнете върху слой – така посетителят разбира продукта за секунди.',
  hintEn: 'Slide to take the device apart and click a layer - visitors understand the product in seconds.',
});

const stage = createStage({ background: 0x0f1013, camera: [3.4, 2.6, 4.2], target: [0, 1.2, 0], minDistance: 2.2, maxDistance: 10,
  ground: false, envIntensity: 1.2 });
const { scene } = stage;
const grid = new THREE.GridHelper(20, 40, 0x2a2c33, 0x1c1e23); scene.add(grid);

const layers = [];
const add = (mesh, nameBg, nameEn, textBg, textEn) => {
  mesh.userData = { nameBg, nameEn, textBg, textEn, base: mesh.position.y };
  layers.push(mesh); scene.add(mesh); return mesh;
};
const W = 1.6, D = 2.6;
add(roundedBox(W, 0.12, D, 0.05, mat(0x2b2d33, 0.35, 0.8), 0, 0.6, 0), 'Алуминиев корпус', 'Aluminium body',
  'Здрав и лек – отвежда топлината.', 'Strong and light - carries heat away.');
const battery = add(roundedBox(W - 0.2, 0.1, D - 0.5, 0.04, mat(0x3a5f8f, 0.5), 0, 0.72, 0), 'Батерия', 'Battery',
  'До 2 дни работа с едно зареждане.', 'Up to 2 days on one charge.');
const board = new THREE.Group();
board.add(box(W - 0.3, 0.03, D - 0.7, mat(0x1d6b46, 0.6)));
const chip = box(0.45, 0.06, 0.45, new THREE.MeshStandardMaterial({ color: 0x222222, emissive: 0xffb800, emissiveIntensity: 0.4 }), 0, 0.045, -0.2);
board.add(chip);
for (let i = 0; i < 8; i++) board.add(box(0.12, 0.04, 0.2, mat(0x111111, 0.4), -0.5 + (i % 4) * 0.33, 0.035, 0.45 + Math.floor(i / 4) * 0.3));
board.position.y = 0.84;
board.traverse((o) => { if (o.isMesh) o.userData.parent = board; });
add(board, 'Процесор', 'Processor', 'Обработва данните локално, без облак.', 'Processes data locally, no cloud needed.');
add(roundedBox(W - 0.06, 0.05, D - 0.06, 0.02, new THREE.MeshStandardMaterial({ color: 0x0a0a0c, emissive: 0x2f6fff, emissiveIntensity: 0.25 }), 0, 0.93, 0),
  'Дисплей', 'Display', 'Яркост до 1200 нита – чете се и на слънце.', 'Up to 1200 nits - readable in sunlight.');
add(roundedBox(W, 0.03, D, 0.02, new THREE.MeshPhysicalMaterial({ color: 0xffffff, transmission: 1, roughness: 0.02, thickness: 0.05, transparent: true, opacity: 0.35 }), 0, 0.99, 0),
  'Защитно стъкло', 'Protective glass', 'Издържа на падане от 1,5 m.', 'Survives a 1.5 m drop.');
const camera = cyl(0.12, 0.12, 0.05, mat(0x111111, 0.2, 0.6), 0.45, 0.52, -0.9);
scene.add(camera);

// explode slider
const ui = document.querySelector('#ui');
ui.insertAdjacentHTML('beforeend', `<div class="group"><div class="label">${t('Разглобяване', 'Explode')}</div>
  <input id="explode" type="range" min="0" max="1" step="0.01" value="0.6" style="width:100%;accent-color:#ffb800"></div>`);
const slider = document.querySelector('#explode');
let explode = 0.6;
slider.oninput = () => (explode = +slider.value);
const apply = (k) => layers.forEach((l, i) => (l.position.y = l.userData.base + easeInOut(k) * i * 0.42));

const meshes = []; layers.forEach((l) => l.traverse((o) => o.isMesh && meshes.push(o)));
let selected = null;
clickable(stage, meshes, (o) => {
  const layer = o ? (o.userData.parent || o) : null;
  if (selected?.material?.emissive && selected !== chip) selected.material.emissiveIntensity = 0;
  selected = layer;
  if (!layer) return info('');
  info(`<b>${t(layer.userData.nameBg, layer.userData.nameEn)}</b>${t(layer.userData.textBg, layer.userData.textEn)}`);
});

presets(t('Изглед', 'View'), [
  { label: t('Общ', 'Overview'), pos: fit([3.4, 2.6, 4.2], [0, 1.2, 0]), look: [0, 1.2, 0] },
  { label: t('Отстрани', 'Side'), pos: fit([4.4, 1.3, 0.01], [0, 1.3, 0]), look: [0, 1.3, 0] },
  { label: t('Отгоре', 'Top'), pos: fit([0.01, 5, 1.2], [0, 1, 0]), look: [0, 1, 0] },
], stage);

stage.onFrame = (time) => {
  apply(explode);
  chip.material.emissiveIntensity = 0.35 + Math.sin(time * 3) * 0.2;
  scene.rotation.y = Math.sin(time * 0.25) * 0.25;
};
stage.autoplay = (time) => {
  explode = (Math.sin(time * 0.7 - Math.PI / 2) + 1) / 2;
  stage.camera.position.set(Math.sin(0.7 + time * 0.1) * 5, 2.4, Math.cos(0.7 + time * 0.1) * 5);
};
