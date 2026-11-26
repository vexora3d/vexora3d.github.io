import { THREE, createStage, fit, chrome, mat, roundedBox, cyl, swatches, presets, t } from '../../assets/kit.js?v=3';

chrome({
  titleBg: 'Конфигуратор за автомобил', titleEn: 'Car configurator',
  hintBg: 'Сменете цвета и джантите. Клиентът вижда автомобила от всеки ъгъл, преди да дойде в салона.',
  hintEn: 'Change the paint and rims. Customers see the car from every angle before visiting the showroom.',
});

const stage = createStage({ background: 0x1a1b1f, camera: [6.2, 2.8, 6.8], target: [0, 0.7, 0], minDistance: 3, maxDistance: 12, envIntensity: 1.3 });
const { scene } = stage;
const floor = cyl(4.2, 4.2, 0.12, new THREE.MeshStandardMaterial({ color: 0x2a2b30, roughness: 0.25, metalness: 0.4 }), 0, 0.06, 0, 96);
scene.add(floor);
const ringLight = new THREE.Mesh(new THREE.TorusGeometry(4.2, 0.03, 8, 128), new THREE.MeshBasicMaterial({ color: 0xffb800 }));
ringLight.rotation.x = Math.PI / 2; ringLight.position.y = 0.12; scene.add(ringLight);

const paint = new THREE.MeshPhysicalMaterial({ color: 0xffb800, metalness: 0.5, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.05 });
const glass = new THREE.MeshPhysicalMaterial({ color: 0x0c0f14, metalness: 0.2, roughness: 0.05, transparent: true, opacity: 0.85 });
const rimMat = new THREE.MeshStandardMaterial({ color: 0xc8ccd2, metalness: 1, roughness: 0.25 });
const tyre = mat(0x111111, 0.85);
const trim = mat(0x0d0d0e, 0.5, 0.3);

const car = new THREE.Group();
car.add(roundedBox(4.2, 0.62, 1.8, 0.24, paint, 0, 0.62, 0));                 // body
const cabin = roundedBox(2.3, 0.6, 1.56, 0.26, glass, -0.25, 1.18, 0);          // greenhouse
car.add(cabin);
car.add(roundedBox(2.1, 0.12, 1.5, 0.05, paint, -0.25, 1.46, 0));               // roof
car.add(roundedBox(4.24, 0.18, 1.84, 0.08, trim, 0, 0.36, 0));                 // lower trim
for (const z of [-0.62, 0.62]) {                                                // lights
  const head = roundedBox(0.08, 0.1, 0.36, 0.03, new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff4d6, emissiveIntensity: 2 }), 2.1, 0.74, z);
  const tail = roundedBox(0.08, 0.08, 0.42, 0.03, new THREE.MeshStandardMaterial({ color: 0x550000, emissive: 0xff2020, emissiveIntensity: 1.6 }), -2.1, 0.78, z);
  car.add(head, tail);
}
const rims = [];
for (const x of [-1.35, 1.35]) for (const z of [-0.86, 0.86]) {
  const w = new THREE.Group();
  const tr = cyl(0.4, 0.4, 0.28, tyre, 0, 0, 0, 40); tr.rotation.x = Math.PI / 2; w.add(tr);
  const r = cyl(0.27, 0.27, 0.3, rimMat, 0, 0, 0, 40); r.rotation.x = Math.PI / 2; w.add(r);
  for (let i = 0; i < 5; i++) {
    const s = roundedBox(0.06, 0.42, 0.04, 0.015, rimMat, 0, 0, z > 0 ? 0.15 : -0.15);
    s.rotation.z = (i / 5) * Math.PI * 2; w.add(s);
  }
  w.position.set(x, 0.42, z);
  rims.push(w); car.add(w);
}
scene.add(car);

const paints = swatches(t('Цвят', 'Paint'), [
  { label: t('Vexora жълто', 'Vexora yellow'), color: 0xffb800 },
  { label: t('Обсидиан', 'Obsidian'), color: 0x15161a },
  { label: t('Перлено бяло', 'Pearl white'), color: 0xeeeeea },
  { label: t('Червено', 'Racing red'), color: 0xb3121d },
  { label: t('Дълбоко синьо', 'Deep blue'), color: 0x183c7a },
  { label: t('Горско зелено', 'Forest green'), color: 0x1f4a35 },
], (it) => paint.color.set(it.color));
const rimUi = swatches(t('Джанти', 'Rims'), [
  { label: t('Сребро', 'Silver'), color: 0xc8ccd2 },
  { label: t('Черен мат', 'Matte black'), color: 0x1b1b1d },
  { label: t('Бронз', 'Bronze'), color: 0xa27a45 },
], (it) => { rimMat.color.set(it.color); rimMat.roughness = it.color === 0x1b1b1d ? 0.6 : 0.25; });

presets(t('Изглед', 'View'), [
  { label: t('3/4 отпред', '3/4 front'), pos: fit([6.2, 2.8, 6.8], [0, 0.7, 0]), look: [0, 0.7, 0] },
  { label: t('Профил', 'Profile'), pos: fit([0.01, 1.4, 7.5], [0, 0.7, 0]), look: [0, 0.7, 0] },
  { label: t('Джанта', 'Wheel'), pos: fit([2.6, 0.7, 2.8], [1.35, 0.42, 0.86]), look: [1.35, 0.42, 0.86] },
], stage);

stage.onFrame = (time) => { car.rotation.y = time * 0.12; };
stage.autoplay = (time) => {
  stage.camera.position.set(Math.sin(0.8) * 7.4, 2.2, Math.cos(0.8) * 7.4);
  paints.pick(Math.floor(time / 1.4) % paints.count);
  rimUi.pick(Math.floor(time / 3) % rimUi.count);
};
