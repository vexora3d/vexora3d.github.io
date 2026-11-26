import { THREE, createStage, fit, chrome, cyl, roundedBox, swatches, presets, t } from '../../assets/kit.js?v=3';

chrome({
  titleBg: '3D продуктова страница', titleEn: '3D product page',
  hintBg: 'Купувачът завърта и приближава продукта от всеки ъгъл и избира вариант – вижда точно какво поръчва.',
  hintEn: 'Shoppers rotate and zoom the product from every angle and pick a variant - they see exactly what they order.',
});

const stage = createStage({ background: 0xf1ece4, camera: [1.9, 1.4, 2.9], target: [0, 0.6, 0], minDistance: 0.9, maxDistance: 5 });
const { scene } = stage;
scene.add(cyl(0.75, 0.8, 0.06, new THREE.MeshStandardMaterial({ color: 0xe2d9cc, roughness: 0.6 }), 0, 0.03, 0, 96));
scene.add(roundedBox(1.2, 0.9, 0.04, 0.02, new THREE.MeshStandardMaterial({ color: 0xd8cdbd, roughness: 0.9 }), -0.2, 0.45, -0.8));

// glass bottle via lathe profile
const pts = [];
const prof = [[0, 0], [0.3, 0], [0.34, 0.03], [0.35, 0.12], [0.35, 0.62], [0.33, 0.7], [0.24, 0.78], [0.1, 0.82], [0.09, 0.9]];
prof.forEach(([x, y]) => pts.push(new THREE.Vector2(x, y)));
const glass = new THREE.MeshPhysicalMaterial({ color: 0xffffff, transmission: 1, roughness: 0.04, thickness: 0.6, ior: 1.5,
  attenuationColor: new THREE.Color(0xf2c26b), attenuationDistance: 0.6, clearcoat: 1 });
const bottle = new THREE.Mesh(new THREE.LatheGeometry(pts, 96), glass);
bottle.castShadow = true;
bottle.position.y = 0.06;
const liquidPts = prof.slice(1, 6).map(([x, y]) => new THREE.Vector2(Math.max(0, x - 0.03), Math.max(0.03, y - 0.02)));
liquidPts.unshift(new THREE.Vector2(0, 0.03));
const liquid = new THREE.Mesh(new THREE.LatheGeometry(liquidPts, 64), new THREE.MeshPhysicalMaterial({
  color: 0xf2b84b, transmission: 0.6, roughness: 0.1, thickness: 0.5 }));
liquid.position.y = 0.06; liquid.scale.y = 0.95;
const capMat = new THREE.MeshStandardMaterial({ color: 0xc9a24d, metalness: 1, roughness: 0.22 });
const cap = cyl(0.13, 0.13, 0.26, capMat, 0, 1.08, 0, 64);
const labelMat = new THREE.MeshStandardMaterial({ color: 0x1b1b1d, roughness: 0.5, side: THREE.DoubleSide });
const label = new THREE.Mesh(new THREE.CylinderGeometry(0.356, 0.356, 0.22, 96, 1, true, -0.9, 1.8), labelMat);
label.position.y = 0.42;
const product = new THREE.Group();
product.add(liquid, bottle, cap, label);
scene.add(product);

const scents = swatches(t('Аромат', 'Scent'), [
  { label: t('Амбра', 'Amber'), color: 0xf2b84b },
  { label: t('Роза', 'Rose'), color: 0xe58aa0 },
  { label: t('Лавандула', 'Lavender'), color: 0xa894d8 },
  { label: t('Морски бриз', 'Sea breeze'), color: 0x7cc6d8 },
], (it) => { liquid.material.color.set(it.color); glass.attenuationColor.set(it.color); });
const caps = swatches(t('Капачка', 'Cap'), [
  { label: t('Злато', 'Gold'), color: 0xc9a24d },
  { label: t('Черно', 'Black'), color: 0x151517 },
  { label: t('Сребро', 'Silver'), color: 0xd2d5da },
], (it) => capMat.color.set(it.color));

presets(t('Изглед', 'View'), [
  { label: t('Отпред', 'Front'), pos: fit([0.01, 0.75, 2.4], [0, 0.65, 0]), look: [0, 0.65, 0] },
  { label: t('Капачката', 'Cap'), pos: fit([0.5, 1.4, 0.7], [0, 1.05, 0]), look: [0, 1.05, 0] },
  { label: t('3/4', '3/4'), pos: fit([1.4, 1.2, 2.2], [0, 0.65, 0]), look: [0, 0.65, 0] },
], stage);

stage.onFrame = (time) => { product.rotation.y = time * 0.4; };
stage.autoplay = (time) => {
  const d = 2.3 - Math.min(0.8, time * 0.06);
  stage.camera.position.set(Math.sin(0.5) * d, 0.95, Math.cos(0.5) * d);
  scents.pick(Math.floor(time / 1.5) % scents.count);
  caps.pick(Math.floor(time / 3) % caps.count);
};
