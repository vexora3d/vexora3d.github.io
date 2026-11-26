import { THREE, createStage, fit, chrome, mat, box, roundedBox, cyl, room, plant, swatches, presets, t } from '../../assets/kit.js?v=3';

chrome({
  titleBg: 'Разходка из интериор', titleEn: 'Interior walkthrough',
  hintBg: 'Разходете се из готовия проект: сменете гледната точка, материалите и светлината на деня.',
  hintEn: 'Walk through the finished project: change the viewpoint, materials and time of day.',
});

const stage = createStage({ background: 0xeae6df, camera: [5.5, 4.2, 6.5], target: [0, 1, -0.5], minDistance: 2, maxDistance: 14 });
const { scene, sun } = stage;
const r = room({ w: 9, d: 7, h: 3.1, floor: 0xa47c56, wall: 0xf1ede6 });
scene.add(r);
const floorMat = r.children[0].material;
const wallMats = r.children.slice(1).map((m) => m.material);

// big window on the back wall (bright panel + frames)
const win = box(3.6, 2.1, 0.05, new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff6e0, emissiveIntensity: 1.2 }), 1.2, 1.55, -3.43);
scene.add(win);
for (const x of [-0.6, 0.6, 1.8, 3.0]) scene.add(box(0.05, 2.1, 0.08, mat(0x222222, 0.4), x, 1.55, -3.4));

// sofa + coffee table + rug + lamp + shelves
const fabric = mat(0x7d8c84, 0.95);
scene.add(roundedBox(3.4, 0.06, 2.4, 0.02, mat(0xd8cfc0, 1), 0.4, 0.03, 0.2));
const sofa = new THREE.Group();
sofa.add(roundedBox(2.6, 0.42, 0.95, 0.1, fabric, 0, 0.32, 0));
sofa.add(roundedBox(2.6, 0.55, 0.25, 0.1, fabric, 0, 0.75, -0.36));
for (const x of [-1.3, 1.3]) sofa.add(roundedBox(0.22, 0.6, 0.95, 0.08, fabric, x, 0.42, 0));
sofa.position.set(0.4, 0, 1.4); sofa.rotation.y = Math.PI;
scene.add(sofa);
const wood = mat(0x6b4a2f, 0.5);
scene.add(roundedBox(1.3, 0.06, 0.7, 0.03, wood, 0.4, 0.42, 0.1));
for (const x of [-0.55, 0.55]) for (const z of [-0.25, 0.25]) scene.add(cyl(0.025, 0.025, 0.4, mat(0x1a1a1a, 0.4, 0.6), 0.4 + x, 0.2, 0.1 + z, 12));
scene.add(cyl(0.02, 0.02, 1.6, mat(0x1a1a1a, 0.4, 0.6), -1.9, 0.8, 1.6, 12));
const shade = cyl(0.18, 0.28, 0.32, new THREE.MeshStandardMaterial({ color: 0xf5ead3, emissive: 0xffd9a0, emissiveIntensity: 0 }), -1.9, 1.7, 1.6);
scene.add(shade);
const lamp = new THREE.PointLight(0xffc98a, 0, 7); lamp.position.set(-1.9, 1.6, 1.6); scene.add(lamp);
const shelf = mat(0xefe9df, 0.7);
for (let i = 0; i < 4; i++) scene.add(box(1.6, 0.05, 0.35, shelf, -3.6, 0.5 + i * 0.6, -1.5));
for (let i = 0; i < 9; i++) scene.add(box(0.1, 0.32, 0.24, mat([0x2b4c6f, 0xb35b3c, 0xd8b24c, 0x3f5e4a][i % 4], 0.8), -4.2 + (i % 5) * 0.28, 0.69 + Math.floor(i / 5) * 0.6, -1.5));
scene.add(plant(3.6, -2.6, 1.3));
scene.add(plant(-3.5, 2.6, 1.0));

const floors = swatches(t('Под', 'Floor'), [
  { label: t('Дъб', 'Oak'), color: 0xa47c56 },
  { label: t('Светъл дъб', 'Light oak'), color: 0xcfb28a },
  { label: t('Микроцимент', 'Microcement'), color: 0x9b9893 },
  { label: t('Орех', 'Walnut'), color: 0x5a3c26 },
], (it) => floorMat.color.set(it.color));
const walls = swatches(t('Стени', 'Walls'), [
  { label: t('Топло бяло', 'Warm white'), color: 0xf1ede6 },
  { label: t('Шалфей', 'Sage'), color: 0xb9c2ae },
  { label: t('Глина', 'Clay'), color: 0xd4b8a0 },
  { label: t('Графит', 'Graphite'), color: 0x55585c },
], (it) => wallMats.forEach((m) => m.color.set(it.color)));
const moods = swatches(t('Светлина', 'Light'), [
  { label: t('Ден', 'Day'), css: '#ffe9a8', day: true },
  { label: t('Вечер', 'Evening'), css: '#3a2c4a', day: false },
], (it) => {
  sun.intensity = it.day ? 2.2 : 0.15;
  scene.background.set(it.day ? 0xeae6df : 0x1b1822);
  scene.environmentIntensity = it.day ? 1 : 0.25;
  win.material.emissiveIntensity = it.day ? 1.2 : 0.08;
  lamp.intensity = it.day ? 0 : 9;
  shade.material.emissiveIntensity = it.day ? 0 : 1.5;
});

const views = presets(t('Гледна точка', 'Viewpoint'), [
  { label: t('Целият хол', 'Living room'), pos: fit([5.5, 4.2, 6.5], [0, 1, -0.5]), look: [0, 1, -0.5] },
  { label: t('От дивана', 'From the sofa'), pos: [0.4, 1.15, 2.2], look: [1.2, 1.3, -3.4] },
  { label: t('Към библиотеката', 'Bookshelf'), pos: [-1.2, 1.5, 0.6], look: [-3.8, 1.2, -1.5] },
], stage);

stage.autoplay = (time) => {
  const seq = Math.floor(time / 3.2) % views.count;
  if (seq !== stage._seq) { stage._seq = seq; views.go(seq, 2.4); }
  floors.pick(Math.floor(time / 2.1) % floors.count);
  moods.pick(time > 7 ? 1 : 0);
};
