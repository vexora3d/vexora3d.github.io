import { THREE, createStage, fit, chrome, cyl, swatches, presets, t } from '../../assets/kit.js?v=3';

chrome({
  titleBg: 'Бижу в 3D', titleEn: 'Jewellery in 3D',
  hintBg: 'Завъртете пръстена и сменете метала и камъка. Светлината по метала се държи като на живо.',
  hintEn: 'Rotate the ring and change the metal and stone. Light on the metal behaves like the real thing.',
});

const stage = createStage({ background: 0x111012, camera: [2.6, 1.9, 3.2], target: [0, 1.05, 0], minDistance: 1.4,
  maxDistance: 6, ground: false, envIntensity: 1.4 });
const { scene, renderer } = stage;
renderer.toneMappingExposure = 1.1;

// pedestal
const ped = cyl(0.9, 1.0, 0.5, new THREE.MeshStandardMaterial({ color: 0x1c1b1e, roughness: 0.35 }), 0, 0.25, 0, 64);
scene.add(ped);
const glow = new THREE.PointLight(0xffd27a, 4, 6); glow.position.set(-1.5, 2.2, 1.5); scene.add(glow);
const rim = new THREE.SpotLight(0xffffff, 30, 10, 0.5, 0.6); rim.position.set(2, 4, -2); scene.add(rim);

const metal = new THREE.MeshPhysicalMaterial({ color: 0xe6c36a, metalness: 1, roughness: 0.16, clearcoat: 0.4 });
const gem = new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0, roughness: 0, transmission: 0.85,
  ior: 2.4, thickness: 0.5, dispersion: 5, iridescence: 0.3, envMapIntensity: 3.5, specularIntensity: 1,
  emissive: 0x334455, emissiveIntensity: 0.15 });

const ring = new THREE.Group();
const band = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.07, 48, 160), metal);
band.scale.z = 1.6;
ring.add(band);
// brilliant-cut stone: pavilion (cone down) + crown (short cone up) + table
const head = new THREE.Group();
head.position.y = 0.5;
const pavilion = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.0, 0.24, 16, 1), gem);
pavilion.position.y = 0.17; head.add(pavilion);
const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.24, 0.09, 16, 1), gem);
crown.position.y = 0.335; head.add(crown);
for (let i = 0; i < 4; i++) {
  const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
  const p = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.024, 0.34, 12), metal);
  p.position.set(Math.cos(a) * 0.235, 0.2, Math.sin(a) * 0.235);
  p.rotation.z = Math.cos(a) * 0.18; p.rotation.x = -Math.sin(a) * 0.18;
  head.add(p);
}
const basket = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.02, 16, 48), metal);
basket.rotation.x = Math.PI / 2; basket.position.y = 0.1; head.add(basket);
ring.add(head);
ring.position.y = 1.05;
ring.rotation.x = -0.25;
scene.add(ring);

const metals = swatches(t('Метал', 'Metal'), [
  { label: t('Жълто злато', 'Yellow gold'), color: 0xe6c36a },
  { label: t('Розово злато', 'Rose gold'), color: 0xe8a98f },
  { label: t('Платина', 'Platinum'), color: 0xdedfe3 },
], (it) => metal.color.set(it.color));
const stones = swatches(t('Камък', 'Stone'), [
  { label: t('Диамант', 'Diamond'), color: 0xffffff },
  { label: t('Сапфир', 'Sapphire'), color: 0x2f5bd3 },
  { label: t('Рубин', 'Ruby'), color: 0xc8193c },
  { label: t('Изумруд', 'Emerald'), color: 0x139a5b },
], (it) => { gem.color.set(it.color); gem.attenuationColor = new THREE.Color(it.color); gem.attenuationDistance = it.color === 0xffffff ? 0 : 0.4; });

presets(t('Изглед', 'View'), [
  { label: t('Цял', 'Full'), pos: fit([2.6, 1.9, 3.2], [0, 1.05, 0]), look: [0, 1.05, 0] },
  { label: t('Камъкът', 'Stone'), pos: fit([0.6, 2.2, 0.9], [0, 1.6, 0]), look: [0, 1.6, 0] },
  { label: t('Отстрани', 'Side'), pos: fit([3, 1.1, 0.01], [0, 1, 0]), look: [0, 1, 0] },
], stage);

stage.onFrame = (time) => { ring.rotation.y = time * 0.35; };
stage.autoplay = (time) => {
  stage.camera.position.set(Math.sin(time * 0.2) * 2.6, 1.55 + Math.sin(time * 0.5) * 0.2, Math.cos(time * 0.2) * 2.6);
  metals.pick(Math.floor(time / 2.4) % metals.count);
  stones.pick(Math.floor(time / 1.6) % stones.count);
};
