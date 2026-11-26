import { THREE, createStage, fit, chrome, mat, box, cyl, plant, clickable, info, presets, t, LANG } from '../../assets/kit.js?v=3';

chrome({
  titleBg: 'Нова сграда в 3D', titleEn: 'New building in 3D',
  hintBg: 'Завъртете сградата и кликнете върху апартамент, за да видите площ, етаж и статус.',
  hintEn: 'Rotate the building and click an apartment to see its size, floor and status.',
});

const stage = createStage({ background: 0xc9d3da, camera: [16, 11, 18], target: [0, 5, 0], minDistance: 8, maxDistance: 40 });
const { scene } = stage;
scene.fog = new THREE.Fog(0xc9d3da, 35, 80);

// site
scene.add(box(30, 0.2, 30, mat(0x9fb59a, 0.95), 0, -0.1, 0));
scene.add(box(14, 0.22, 12, mat(0xd8d4cc, 0.9), 0, -0.08, 0));
for (const [x, z] of [[-9, -7], [9, -6], [-10, 6], [10, 7], [-6, 10], [6, 11], [0, -11]]) scene.add(plant(x, z, 2.2));

const FLOORS = 7, H = 1.35;
const core = mat(0xf2efe9, 0.8);
const slab = mat(0xe9e5dd, 0.7);
const STATUS = {
  free: { bg: 'Свободен', en: 'Available', cls: 'free', color: 0x6fbf8e },
  res: { bg: 'Резервиран', en: 'Reserved', cls: 'res', color: 0xffb800 },
  sold: { bg: 'Продаден', en: 'Sold', cls: 'sold', color: 0xc46a6a },
};
const units = [];
const layout = [ // x, z, w, d, rooms, m2
  [-2.6, -1.8, 4.6, 3.4, 3, 112], [2.6, -1.8, 4.6, 3.4, 2, 86],
  [-2.6, 1.8, 4.6, 3.4, 2, 78], [2.6, 1.8, 4.6, 3.4, 1, 58],
];
let seed = 7;
const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);

for (let f = 0; f < FLOORS; f++) {
  const y = f * H;
  scene.add(box(10.6, 0.18, 7.8, slab, 0, y + 0.09, 0));
  layout.forEach(([x, z, w, d, rooms, m2], i) => {
    const r = rnd();
    const status = f === 0 ? 'sold' : r < 0.5 ? 'free' : r < 0.72 ? 'res' : 'sold';
    const glass = new THREE.MeshPhysicalMaterial({
      color: 0x7f9fb3, roughness: 0.12, metalness: 0.2, transparent: true, opacity: 0.92,
      emissive: STATUS[status].color, emissiveIntensity: 0,
    });
    const u = box(w - 0.12, H - 0.22, d - 0.12, glass, x, y + H / 2 + 0.07, z);
    const letter = 'ABCD'[i];
    u.userData = { name: `${f + 1}${letter}`, floor: f + 1, rooms, m2, status };
    scene.add(u);
    units.push(u);
  });
}
scene.add(box(10.8, 0.25, 8, slab, 0, FLOORS * H + 0.12, 0));
scene.add(box(2.2, FLOORS * H + 1.2, 2.2, core, 0, (FLOORS * H + 1.2) / 2, 0));
// balconies & columns
for (let f = 1; f < FLOORS; f++) for (const x of [-2.6, 2.6]) scene.add(box(3.2, 0.1, 0.9, slab, x, f * H + 0.05, 4.35));
for (const x of [-5.2, 5.2]) for (const z of [-3.8, 3.8]) scene.add(cyl(0.12, 0.12, FLOORS * H, core, x, FLOORS * H / 2, z, 12));

let selected = null, hovered = null;
const paint = () => units.forEach((u) => {
  const on = u === selected || u === hovered;
  u.material.emissiveIntensity = on ? 1.1 : showStatus ? 0.55 : 0;
});
let showStatus = true;

const pick = (u) => {
  selected = u;
  paint();
  if (!u) return info('');
  const d = u.userData, s = STATUS[d.status];
  info(LANG === 'bg'
    ? `<b>Апартамент ${d.name}</b>Етаж ${d.floor} · ${d.m2} m² · ${d.rooms} ${d.rooms === 1 ? 'спалня' : 'спални'}<br><span class="tag ${s.cls}">${s.bg}</span>`
    : `<b>Apartment ${d.name}</b>Floor ${d.floor} · ${d.m2} m² · ${d.rooms} bedroom${d.rooms > 1 ? 's' : ''}<br><span class="tag ${s.cls}">${s.en}</span>`);
};
clickable(stage, units, pick, (o) => { hovered = o; paint(); });
paint();

const views = presets(t('Изглед', 'View'), [
  { label: t('Сградата', 'Building'), pos: fit([16, 11, 18], [0, 5, 0]), look: [0, 5, 0] },
  { label: t('Входът', 'Entrance'), pos: fit([3, 2.5, 13], [0, 2, 0]), look: [0, 2, 0] },
  { label: t('Отгоре', 'Top'), pos: fit([0.1, 26, 6], [0, 4, 0]), look: [0, 4, 0] },
], stage);
views.go(0, 0.01);

// recording: slow orbit + highlight a few apartments
stage.autoplay = (time) => {
  const a = 0.6 + time * 0.18;
  stage.camera.position.set(Math.sin(a) * 21, 10 + Math.sin(time * 0.4) * 1.5, Math.cos(a) * 21);
  const i = Math.floor(time / 1.6) % units.length;
  hovered = units[(i * 7) % units.length];
  paint();
};
