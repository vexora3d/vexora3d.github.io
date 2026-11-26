// Writes the HTML shell for every demo (each demo's logic lives in demos/<slug>/scene.js).
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
export const V = process.env.V || String(Date.now()).slice(-6);
export const DEMOS = [
  ['real-estate', 'Нова сграда в 3D', 'New building in 3D'],
  ['interior', 'Разходка из интериор', 'Interior walkthrough'],
  ['sofa', 'Конфигуратор за мебели', 'Furniture configurator'],
  ['ring', 'Бижу в 3D', 'Jewellery in 3D'],
  ['car', 'Конфигуратор за автомобил', 'Car configurator'],
  ['hotel', 'Хотелска стая в 3D', 'Hotel room in 3D'],
  ['product', 'Продукт, обяснен в 3D', 'Product explained in 3D'],
  ['bottle', '3D продуктова страница', '3D product page'],
  ['gallery', 'Виртуална галерия', 'Virtual gallery'],
  ['clinic', 'Клиника в 3D', 'Clinic in 3D'],
];

const shell = (slug) => `<!doctype html>
<html lang="bg">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Vexora 3D</title>
<link rel="icon" href="../../assets/logo.svg">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;600;700&family=Unbounded:wght@500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="../../assets/demo.css?v=${V}">
<script type="importmap">
{ "imports": {
  "three": "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js",
  "three/addons/": "https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/"
} }
</script>
</head>
<body>
<canvas id="stage" aria-label="3D"></canvas>
<header class="bar">
  <a class="brand" href="../../"><img src="../../assets/logo.svg" width="26" height="26" alt="">vexora</a>
  <a id="back" href="../../#demos"></a>
  <span class="spacer"></span>
  <span id="badge"></span>
  <button id="lang" type="button"></button>
</header>
<div id="info"></div>
<section class="panel">
  <h1 id="title"></h1>
  <p id="hint"></p>
  <div id="ui"></div>
</section>
<script type="module" src="./scene.js?v=${V}"></script>
</body>
</html>
`;

for (const [slug] of DEMOS) {
  const file = join(root, 'demos', slug, 'index.html');
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, shell(slug));
}
console.log(`wrote ${DEMOS.length} demo shells`);
