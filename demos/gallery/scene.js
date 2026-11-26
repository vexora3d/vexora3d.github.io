import { THREE, createStage, fit, chrome, mat, box, cyl, clickable, info, presets, t } from '../../assets/kit.js?v=3';

chrome({
  titleBg: 'Виртуална галерия', titleEn: 'Virtual gallery',
  hintBg: 'Разходете се из залата и кликнете върху творба – изложбата продължава да работи и след като затвори.',
  hintEn: 'Walk through the hall and click an artwork - the exhibition keeps working after it closes.',
});

const stage = createStage({ background: 0x1a1a1c, camera: [0.01, 2.2, 7.5], target: [0, 1.6, 0], minDistance: 1.5, maxDistance: 12 });
const { scene, sun } = stage;
sun.intensity = 0.6;
scene.add(box(14, 0.1, 12, mat(0x8a8178, 0.35), 0, -0.05, 0));             // polished floor
const wallMat = mat(0xf3f1ec, 0.95);
scene.add(box(14, 4, 0.2, wallMat, 0, 2, -4));
scene.add(box(0.2, 4, 12, wallMat, -6, 2, 0));
scene.add(box(0.2, 4, 12, wallMat, 6, 2, 0));
scene.add(box(3, 0.45, 1, mat(0x2b2b2e, 0.6), 0, 0.22, 1.2));              // bench

// procedural artworks (generated, no external images)
function art(seed, w = 512, h = 640) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d');
  let s = seed; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const pal = [['#ffb800', '#0f0f10', '#e9e4dc', '#c8452e'], ['#2f4858', '#86bbd8', '#f6ae2d', '#f26419'],
    ['#1b263b', '#e0e1dd', '#778da9', '#d4a373'], ['#264653', '#2a9d8f', '#e9c46a', '#e76f51'], ['#3d348b', '#f7b801', '#f18701', '#ffffff']][seed % 5];
  g.fillStyle = pal[2]; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 9; i++) {
    g.fillStyle = pal[Math.floor(r() * 4)];
    g.globalAlpha = 0.85;
    if (r() > 0.5) { g.beginPath(); g.arc(r() * w, r() * h, 40 + r() * 160, 0, Math.PI * 2); g.fill(); }
    else { g.save(); g.translate(r() * w, r() * h); g.rotate(r() * Math.PI); g.fillRect(-120, -30, 120 + r() * 220, 40 + r() * 120); g.restore(); }
  }
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
const works = [];
const spots = [[-3.2, 1.8, -3.88, 0], [0, 1.9, -3.88, 0], [3.2, 1.8, -3.88, 0], [-5.88, 1.8, -1.2, Math.PI / 2], [5.88, 1.8, -1.2, -Math.PI / 2]];
spots.forEach(([x, y, z, ry], i) => {
  const g = new THREE.Group();
  const frame = box(1.7, 2.1, 0.08, mat(0x111111, 0.4));
  const canvas = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.9), new THREE.MeshStandardMaterial({ map: art(i * 7919 + 13), roughness: 0.8 }));
  canvas.position.z = 0.05;
  g.add(frame, canvas);
  g.position.set(x, y, z); g.rotation.y = ry;
  canvas.userData = { i, look: [x, y, z], from: [x + Math.sin(ry) * 3, 1.7, z + Math.cos(ry) * 3] };
  scene.add(g); works.push(canvas);
  const spot = new THREE.SpotLight(0xfff1dc, 18, 6, 0.42, 0.5); spot.position.set(x + Math.sin(ry) * 1.6, 3.8, z + Math.cos(ry) * 1.6);
  spot.target = g; scene.add(spot);
});
for (const x of [-3.5, 0, 3.5]) scene.add(cyl(0.05, 0.05, 0.05, mat(0x222222), x, 3.98, -2));

const titles = [
  ['Композиция I', 'Composition I'], ['Тишина в жълто', 'Silence in yellow'], ['Ритъм', 'Rhythm'],
  ['Пристанище', 'Harbour'], ['Нощен град', 'Night city'],
];
clickable(stage, works, (o) => {
  if (!o) return info('');
  const d = o.userData;
  stage.flyTo(d.from, d.look, 1.6);
  info(`<b>${t(...titles[d.i])}</b>${t('Демо творба · дигитален печат · 2026', 'Demo artwork · digital print · 2026')}<br>
    <span class="tag res">${t('Аудио гид · 1:20', 'Audio guide · 1:20')}</span>`);
});

const views = presets(t('Зала', 'Hall'), [
  { label: t('Входът', 'Entrance'), pos: fit([0.01, 2.2, 7.5], [0, 1.6, 0]), look: [0, 1.6, 0] },
  { label: t('Главна стена', 'Main wall'), pos: [0, 1.7, 0.6], look: [0, 1.8, -3.9] },
  { label: t('Ляво крило', 'Left wing'), pos: [-2.4, 1.7, -1.2], look: [-5.9, 1.8, -1.2] },
], stage);

stage.autoplay = (time) => {
  const seq = Math.floor(time / 3) % works.length;
  if (seq !== stage._seq) { stage._seq = seq; const d = works[seq].userData; stage.flyTo(d.from, d.look, 2.2); }
};
