import { THREE, createStage, fit, chrome, mat, roundedBox, cyl, box, swatches, presets, t } from '../../assets/kit.js?v=3';

chrome({
  titleBg: 'Конфигуратор за мебели', titleEn: 'Furniture configurator',
  hintBg: 'Изберете дамаска и крака – диванът се променя веднага. Завъртете го с мишката или пръста.',
  hintEn: 'Pick a fabric and legs - the sofa updates instantly. Drag to rotate it.',
});

const stage = createStage({ background: 0xe9e4dc, camera: [3.6, 2.2, 4.4], target: [0, 0.55, 0], minDistance: 2.4, maxDistance: 9 });
const { scene } = stage;
scene.add(box(14, 0.02, 14, mat(0xd9d1c4, 0.95), 0, -0.01, 0));
scene.add(roundedBox(3.4, 0.03, 2.4, 0.01, mat(0xcfc6b8, 1), 0, 0.016, 0.1)); // rug

const fabric = new THREE.MeshStandardMaterial({ color: 0x5b6b7a, roughness: 0.92 });
const legMat = mat(0x8a5a35, 0.5);
const sofa = new THREE.Group();
sofa.add(roundedBox(2.5, 0.28, 1.0, 0.08, fabric, 0, 0.34, 0));                 // base
for (const x of [-0.79, 0, 0.79]) sofa.add(roundedBox(0.78, 0.2, 0.86, 0.09, fabric, x, 0.57, 0.06)); // seat cushions
for (const x of [-0.79, 0, 0.79]) {
  const b = roundedBox(0.78, 0.55, 0.24, 0.1, fabric, x, 0.88, -0.36);
  b.rotation.x = -0.12; sofa.add(b);
}
for (const x of [-1.33, 1.33]) sofa.add(roundedBox(0.2, 0.62, 1.0, 0.08, fabric, x, 0.5, 0));  // arms
const legs = [];
for (const x of [-1.2, 1.2]) for (const z of [-0.38, 0.38]) {
  const l = cyl(0.035, 0.025, 0.22, legMat, x, 0.11, z, 16);
  l.rotation.z = x > 0 ? -0.12 : 0.12; legs.push(l); sofa.add(l);
}
// throw pillow
const pillow = roundedBox(0.42, 0.42, 0.14, 0.06, mat(0xe8dcc7, 0.95), 0.95, 0.82, -0.12);
pillow.rotation.set(-0.2, -0.3, 0.12);
sofa.add(pillow);
scene.add(sofa);

const fabrics = swatches(t('Дамаска', 'Fabric'), [
  { label: t('Графит', 'Graphite'), color: 0x5b6b7a },
  { label: t('Горчица', 'Mustard'), color: 0xc9922e },
  { label: t('Маслина', 'Olive'), color: 0x6e7449 },
  { label: t('Теракота', 'Terracotta'), color: 0xa8573c },
  { label: t('Пясък', 'Sand'), color: 0xcdbb9e },
  { label: t('Тъмносин', 'Navy'), color: 0x2f3b55 },
], (it) => fabric.color.set(it.color));
const legsUi = swatches(t('Крака', 'Legs'), [
  { label: t('Дъб', 'Oak'), color: 0xb98a58, r: 0.55, m: 0 },
  { label: t('Орех', 'Walnut'), color: 0x5e3b22, r: 0.5, m: 0 },
  { label: t('Черен метал', 'Black metal'), color: 0x1d1d1f, r: 0.35, m: 0.8 },
  { label: t('Месинг', 'Brass'), color: 0xc9a24d, r: 0.25, m: 1 },
], (it) => { legMat.color.set(it.color); legMat.roughness = it.r; legMat.metalness = it.m; });

presets(t('Изглед', 'View'), [
  { label: t('Отпред', 'Front'), pos: fit([0.01, 1.3, 4.6], [0, 0.55, 0]), look: [0, 0.55, 0] },
  { label: t('Отстрани', 'Side'), pos: fit([4.4, 1.6, 2.2], [0, 0.55, 0]), look: [0, 0.55, 0] },
  { label: t('Детайл', 'Detail'), pos: fit([1.9, 0.5, 1.4], [1.2, 0.25, 0.3]), look: [1.2, 0.25, 0.3] },
], stage);

stage.autoplay = (time) => {
  const a = 0.7 + time * 0.25;
  stage.camera.position.set(Math.sin(a) * 4.6, 1.9, Math.cos(a) * 4.6);
  fabrics.pick(Math.floor(time / 1.3) % fabrics.count);
  legsUi.pick(Math.floor(time / 2.6) % legsUi.count);
};
