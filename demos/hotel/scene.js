import { THREE, createStage, fit, chrome, mat, box, roundedBox, cyl, room, plant, swatches, presets, t } from '../../assets/kit.js?v=3';

chrome({
  titleBg: 'Хотелска стая в 3D', titleEn: 'Hotel room in 3D',
  hintBg: 'Гостът разглежда стаята сам, преди да резервира – леглото, гледката, светлината вечер.',
  hintEn: 'Guests explore the room on their own before booking - the bed, the view, the evening light.',
});

const stage = createStage({ background: 0xe8e1d6, camera: [5, 4, 6], target: [0, 0.9, -0.6], minDistance: 2, maxDistance: 13 });
const { scene, sun } = stage;
const r = room({ w: 8, d: 6.5, h: 3, floor: 0x8c6a4f, wall: 0xf0e9de });
scene.add(r);

// panoramic window with sea view (gradient panel)
const c = document.createElement('canvas'); c.width = 4; c.height = 256;
const g = c.getContext('2d'); const grad = g.createLinearGradient(0, 0, 0, 256);
grad.addColorStop(0, '#8ec5e8'); grad.addColorStop(0.55, '#d9eef7'); grad.addColorStop(0.56, '#2f7fa8'); grad.addColorStop(1, '#1d5677');
g.fillStyle = grad; g.fillRect(0, 0, 4, 256);
const view = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c) });
view.map.colorSpace = THREE.SRGBColorSpace;
const win = box(4.6, 2.2, 0.04, view, 1.2, 1.4, -3.2);
scene.add(win);
for (const x of [-1.1, 1.2, 3.5]) scene.add(box(0.06, 2.2, 0.08, mat(0x2a2522, 0.4), x, 1.4, -3.18));

// bed
const linen = mat(0xf7f4ee, 0.95);
const throwMat = mat(0x9a6b4b, 0.9);
const bed = new THREE.Group();
bed.add(roundedBox(2.1, 0.35, 2.3, 0.06, mat(0x3d3330, 0.7), 0, 0.2, 0));
bed.add(roundedBox(2.05, 0.28, 2.2, 0.12, linen, 0, 0.5, 0.02));
bed.add(roundedBox(2.06, 0.06, 0.8, 0.03, throwMat, 0, 0.66, 0.65));
bed.add(roundedBox(2.4, 1.2, 0.14, 0.05, mat(0x6d5a4c, 0.85), 0, 0.8, -1.18));
for (const x of [-0.5, 0.5]) bed.add(roundedBox(0.8, 0.22, 0.42, 0.1, linen, x, 0.74, -0.8));
bed.position.set(-1.6, 0, -0.9); bed.rotation.y = Math.PI / 2;
scene.add(bed);
for (const z of [-2.3, 0.5]) {
  scene.add(roundedBox(0.5, 0.5, 0.45, 0.04, mat(0x6d5a4c, 0.7), -3.6, 0.25, z));
  scene.add(cyl(0.12, 0.16, 0.3, new THREE.MeshStandardMaterial({ color: 0xf2e6cf, emissive: 0xffd49a, emissiveIntensity: 0 }), -3.6, 0.72, z));
}
const lamps = [-2.3, 0.5].map((z) => { const l = new THREE.PointLight(0xffc58a, 0, 5); l.position.set(-3.6, 0.95, z); scene.add(l); return l; });
// armchair + side table + rug
scene.add(roundedBox(2.6, 0.04, 1.8, 0.02, mat(0xd8cbb6, 1), 1.4, 0.02, 0.6));
const chair = new THREE.Group();
chair.add(roundedBox(0.9, 0.4, 0.85, 0.12, mat(0x2f4f5a, 0.9), 0, 0.3, 0));
chair.add(roundedBox(0.9, 0.55, 0.2, 0.09, mat(0x2f4f5a, 0.9), 0, 0.7, -0.33));
chair.position.set(2.4, 0, 0.9); chair.rotation.y = -0.7; scene.add(chair);
scene.add(cyl(0.3, 0.3, 0.04, mat(0xc8a46a, 0.3, 0.8), 1.4, 0.55, 0.3));
scene.add(cyl(0.02, 0.02, 0.55, mat(0xc8a46a, 0.3, 0.8), 1.4, 0.27, 0.3, 10));
scene.add(plant(3.5, -2.7, 1.2));

swatches(t('Час от деня', 'Time of day'), [
  { label: t('Обед', 'Midday'), css: '#ffe9a8', day: true },
  { label: t('Вечер', 'Evening'), css: '#2c2440', day: false },
], (it) => {
  sun.intensity = it.day ? 2.2 : 0.1;
  scene.background.set(it.day ? 0xe8e1d6 : 0x17141d);
  scene.environmentIntensity = it.day ? 1 : 0.2;
  view.color.set(it.day ? 0xffffff : 0x3a3550);
  lamps.forEach((l) => (l.intensity = it.day ? 0 : 7));
  scene.traverse((o) => { if (o.material?.emissive && o.material.emissive.getHex() === 0xffd49a) o.material.emissiveIntensity = it.day ? 0 : 1.6; });
});
const throws = swatches(t('Текстил', 'Textiles'), [
  { label: t('Канела', 'Cinnamon'), color: 0x9a6b4b },
  { label: t('Морско синьо', 'Sea blue'), color: 0x2f5f7a },
  { label: t('Маслина', 'Olive'), color: 0x6c6f45 },
], (it) => throwMat.color.set(it.color));

const views = presets(t('Гледна точка', 'Viewpoint'), [
  { label: t('Цялата стая', 'Whole room'), pos: fit([5, 4, 6], [0, 0.9, -0.6]), look: [0, 0.9, -0.6] },
  { label: t('От леглото', 'From the bed'), pos: [-1.6, 1.3, -0.2], look: [1.4, 1.3, -3.2] },
  { label: t('Към леглото', 'Towards the bed'), pos: [2.6, 1.6, 1.6], look: [-1.6, 0.6, -0.9] },
], stage);

stage.autoplay = (time) => {
  const seq = Math.floor(time / 3.2) % views.count;
  if (seq !== stage._seq) { stage._seq = seq; views.go(seq, 2.4); }
  throws.pick(Math.floor(time / 2) % throws.count);
};
