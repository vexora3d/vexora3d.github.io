import { THREE, createStage, fit, chrome, mat, box, roundedBox, cyl, room, plant, swatches, presets, t } from '../../assets/kit.js?v=3';

chrome({
  titleBg: 'Клиника в 3D', titleEn: 'Clinic in 3D',
  hintBg: 'Пациентът вижда рецепцията и кабинета още преди първото посещение – и идва с повече доверие.',
  hintEn: 'Patients see the reception and the treatment room before their first visit - and arrive with more trust.',
});

const stage = createStage({ background: 0xe9eef0, camera: [6, 4.6, 7], target: [0, 1, -0.5], minDistance: 2, maxDistance: 15 });
const { scene } = stage;
const r = room({ w: 10, d: 7.5, h: 3, floor: 0xd9d6d0, wall: 0xf6f7f7 });
scene.add(r);
const accent = mat(0x5aa6a0, 0.6);
const white = mat(0xffffff, 0.35);

// glowing ceiling panels
for (const x of [-2.5, 0, 2.5]) scene.add(box(1.6, 0.04, 0.8, new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 1.4 }), x, 2.98, -0.5));
// accent wall + logo plate
const accentWall = box(4, 2.4, 0.06, accent, -1.5, 1.3, -3.69); scene.add(accentWall);
scene.add(box(1.2, 0.3, 0.04, mat(0xffffff, 0.3), -1.5, 2.0, -3.64));
// reception desk
scene.add(roundedBox(3.2, 1.05, 0.8, 0.12, white, -1.5, 0.53, -2.2));
scene.add(box(3.25, 0.05, 0.85, mat(0xc9b28d, 0.4), -1.5, 1.07, -2.2));
scene.add(box(0.6, 0.38, 0.03, mat(0x111111, 0.3, 0.2), -1.1, 1.3, -2.45));
// waiting chairs
for (let i = 0; i < 3; i++) {
  const c = new THREE.Group();
  c.add(roundedBox(0.7, 0.14, 0.65, 0.06, accent, 0, 0.45, 0));
  c.add(roundedBox(0.7, 0.55, 0.12, 0.05, accent, 0, 0.75, -0.28));
  for (const x of [-0.28, 0.28]) c.add(cyl(0.025, 0.025, 0.42, mat(0xbfc3c6, 0.3, 0.9), x, 0.21, 0, 10));
  c.position.set(-4.1, 0, -1 + i * 0.85); c.rotation.y = Math.PI / 2; scene.add(c);
}
scene.add(roundedBox(0.6, 0.4, 0.6, 0.05, mat(0xc9b28d, 0.4), -4.1, 0.2, 1.7));
// treatment room behind glass
scene.add(box(0.05, 2.5, 4.2, new THREE.MeshPhysicalMaterial({ color: 0xdff3f2, transparent: true, opacity: 0.25, roughness: 0.05 }), 1.6, 1.25, -1.5));
const chair = new THREE.Group();
chair.add(cyl(0.3, 0.38, 0.5, white, 0, 0.25, 0));
const seat = roundedBox(0.7, 0.16, 1.4, 0.08, accent, 0, 0.62, 0.1); chair.add(seat);
const back = roundedBox(0.66, 0.14, 0.9, 0.07, accent, 0, 0.95, -0.85); back.rotation.x = 0.55; chair.add(back);
chair.position.set(3.4, 0, -1.4); chair.rotation.y = -0.4; scene.add(chair);
const lampArm = cyl(0.02, 0.02, 1.4, white, 3.9, 2.2, -2, 10); lampArm.rotation.z = 0.8; scene.add(lampArm);
scene.add(cyl(0.22, 0.12, 0.12, new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 1 }), 3.4, 1.75, -1.6));
scene.add(roundedBox(0.9, 0.9, 0.5, 0.05, white, 4.4, 0.45, -3.3));
scene.add(plant(-4.4, -3.2, 1.3)); scene.add(plant(0.9, 2.8, 1.1));

const accents = swatches(t('Цвят на марката', 'Brand colour'), [
  { label: t('Мента', 'Mint'), color: 0x5aa6a0 },
  { label: t('Пудра', 'Blush'), color: 0xd6a7a0 },
  { label: t('Морско синьо', 'Navy'), color: 0x2e4a6b },
  { label: t('Пясък', 'Sand'), color: 0xc9b28d },
], (it) => accent.color.set(it.color));

const views = presets(t('Гледна точка', 'Viewpoint'), [
  { label: t('Рецепция', 'Reception'), pos: fit([6, 4.6, 7], [0, 1, -0.5]), look: [0, 1, -0.5] },
  { label: t('Чакалня', 'Waiting area'), pos: [-1.6, 1.5, 1.6], look: [-4.1, 0.6, -0.2] },
  { label: t('Кабинет', 'Treatment room'), pos: [1.0, 1.9, 1.4], look: [3.4, 0.7, -1.6] },
], stage);

stage.autoplay = (time) => {
  const seq = Math.floor(time / 3.2) % views.count;
  if (seq !== stage._seq) { stage._seq = seq; views.go(seq, 2.4); }
  accents.pick(Math.floor(time / 2.4) % accents.count);
};
