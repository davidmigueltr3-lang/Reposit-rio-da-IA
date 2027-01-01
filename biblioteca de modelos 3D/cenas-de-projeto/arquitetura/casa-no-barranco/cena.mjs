import * as T from '../serie-curiosidades-3d/lib/three/three.module.js';
import { criarCasaCorte } from '../biblioteca-3d-narrativa/modelos/construcao.mjs';
import { aplicarContornosToon } from '../biblioteca-3d-narrativa/modelos/contorno.mjs';
import { material as criarMaterialNarrativo } from '../biblioteca-3d-narrativa/modelos/primitivas.mjs';
import { criarCarro } from '../modelos-3d/modelos.mjs';

const canvas = document.querySelector('#scene');
const offlineRender = new URLSearchParams(location.search).get('offline') === '1';
const renderScale = offlineRender ? 0.75 : 1;
const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.setSize(Math.round(1080 * renderScale), Math.round(1920 * renderScale), false);
canvas.style.width = '1080px';
canvas.style.height = '1920px';
renderer.outputColorSpace = T.SRGBColorSpace;
renderer.toneMapping = T.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.22;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = offlineRender ? T.PCFShadowMap : T.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate = !offlineRender;
renderer.setClearColor(0x000000, 0);

const scene = new T.Scene();
const camera = new T.PerspectiveCamera(38, 1080 / 1920, 0.1, 100);
camera.position.set(7.5, 7.7, 14.0);
camera.lookAt(0, -0.2, -0.2);

scene.add(new T.HemisphereLight(0xf3f5e8, 0x302d2b, 1.42));
const key = new T.DirectionalLight(0xffd8a2, 3.05);
key.position.set(-5, 10, 8);
key.castShadow = true;
key.shadow.mapSize.set(offlineRender ? 1024 : 2048, offlineRender ? 1024 : 2048);
key.shadow.camera.left = -12;
key.shadow.camera.right = 12;
key.shadow.camera.top = 12;
key.shadow.camera.bottom = -12;
key.shadow.camera.near = 0.5;
key.shadow.camera.far = 42;
key.shadow.bias = -0.0002;
key.shadow.normalBias = 0.025;
key.shadow.radius = 4;
scene.add(key);
const fill = new T.DirectionalLight(0x77d4d2, 1.25);
fill.position.set(7, 4, 9);
scene.add(fill);
const rim = new T.DirectionalLight(0xd2e8e4, 1.10);
rim.position.set(-4, 5, -8);
scene.add(rim);
const bounce = new T.PointLight(0xe8a65e, 0.45, 18, 2);
bounce.position.set(1.5, 0.5, 4.8);
scene.add(bounce);

const mat = (color, extra = {}) => criarMaterialNarrativo(T, color, { roughness: 0.84, metalness: 0.02, ...extra });
const basic = (color, extra = {}) => new T.MeshBasicMaterial({ color, ...extra });
function mesh(parent, geometry, material, name) {
  const object = new T.Mesh(geometry, material);
  object.name = name;
  const opaque = Array.isArray(material) ? material.every((item) => !item?.transparent) : !material?.transparent;
  object.castShadow = opaque;
  object.receiveShadow = opaque;
  parent.add(object);
  return object;
}
function box(parent, name, size, position, material, rotation = [0, 0, 0]) {
  const object = mesh(parent, new T.BoxGeometry(...size), material, name);
  object.position.set(...position);
  object.rotation.set(...rotation);
  return object;
}
function sphere(parent, name, radius, position, material, scale = [1, 1, 1], detail = 12) {
  const object = mesh(parent, new T.IcosahedronGeometry(radius, detail > 12 ? 1 : 0), material, name);
  object.position.set(...position);
  object.scale.set(...scale);
  return object;
}
function tube(parent, name, points, radius, material, tubularSegments = 64) {
  const curve = new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p)));
  const object = mesh(parent, new T.TubeGeometry(curve, tubularSegments, radius, 8, false), material, name);
  return { object, curve };
}
function rodBetween(parent, name, a, b, radius, material, segments = 10) {
  const start = new T.Vector3(...a), end = new T.Vector3(...b);
  const direction = end.clone().sub(start);
  const object = mesh(parent, new T.CylinderGeometry(radius, radius, direction.length(), segments), material, name);
  object.position.copy(start).add(end).multiplyScalar(0.5);
  object.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), direction.normalize());
  return object;
}
function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
function smooth(v) { const x = clamp(v, 0, 1); return x * x * (3 - 2 * x); }
function mix(a, b, t) { return a + (b - a) * t; }
function mix3(a, b, t) { return [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)]; }

// Perfil esquemático do terreno: platô, talude e pé da encosta.
function terrenoY(z) {
  if (z <= -1.48) return 1.34;
  if (z >= 3.24) return -2.88;
  return 1.34 - (z + 1.48) * 0.894;
}

const terrain = new T.Group();
terrain.name = 'encosta-em-corte';
scene.add(terrain);
const soilDepth = 5.6;
const soilBack = -soilDepth / 2;
const soilFront = soilDepth / 2;
const zMin = -5.18;
const zMax = 4.68;

function bandShape(upper, lower, count = 96) {
  const pointsTop = [];
  const pointsBottom = [];
  for (let i = 0; i <= count; i++) {
    const z = zMin + (zMax - zMin) * i / count;
    const hi = upper(z);
    const lo = lower(z);
    if (hi <= lo + 0.004) continue;
    pointsTop.push([-z, hi]);
    pointsBottom.push([-z, lo]);
  }
  if (pointsTop.length < 2) throw new Error('Faixa geológica sem área visível');
  const shape = new T.Shape();
  shape.moveTo(pointsTop[0][0], pointsTop[0][1]);
  for (let i = 1; i < pointsTop.length; i++) shape.lineTo(pointsTop[i][0], pointsTop[i][1]);
  for (let i = pointsBottom.length - 1; i >= 0; i--) shape.lineTo(pointsBottom[i][0], pointsBottom[i][1]);
  shape.closePath();
  const geometry = new T.ExtrudeGeometry(shape, { depth: soilDepth, bevelEnabled: false, steps: 1 });
  geometry.rotateY(Math.PI / 2);
  geometry.translate(soilBack, 0, 0);
  return geometry;
}

const groundProfile = (z) => terrenoY(z);
const topsoilBottom = (z) => Math.max(-6.12, groundProfile(z) - 0.39);
const clayBottom = (z) => Math.max(-6.12, topsoilBottom(z) - 0.93);
const sandBottom = (z) => Math.max(-6.12, clayBottom(z) - 1.07);
const compactBottom = (z) => Math.max(-6.12, sandBottom(z) - 1.22);
const strata = [
  ['terra-vegetal', groundProfile, topsoilBottom, '#594536'],
  ['argila', topsoilBottom, clayBottom, '#aa6042'],
  ['areia-e-cascalho', clayBottom, sandBottom, '#d0a06b'],
  ['solo-compacto', sandBottom, compactBottom, '#827267'],
  ['rocha-matriz', compactBottom, () => -6.12, '#46504e'],
];
const strataMeshes = [];
for (const [name, upper, lower, color] of strata) {
  const material = mat(color, { roughness: name === 'areia-e-cascalho' ? 0.94 : 0.98, side: T.DoubleSide });
  const layer = mesh(terrain, bandShape(upper, lower), material, `estrato-${name}`);
  layer.userData.layerName = name;
  strataMeshes.push(layer);
}
const strataBaseAppearance = strataMeshes.map((layer) => ({
  color: layer.material.emissive.clone(), intensity: layer.material.emissiveIntensity,
}));
const soilScanMaterial = new T.MeshBasicMaterial({ color: '#d8fff0', transparent: true, opacity: 0.94, depthWrite: false });
const soilScanLine = tube(terrain, 'linha-de-leitura-das-camadas', [
  [soilFront + 0.16, 0, zMin + 0.22], [soilFront + 0.16, 0, zMax - 0.22],
], 0.026, soilScanMaterial, 64);
soilScanLine.object.visible = false;
soilScanLine.object.renderOrder = 7;
const soilLayerGlow = new T.Color('#746129');
function highlightSoilLayer(activeIndex) {
  strataMeshes.forEach((layer, i) => {
    const base = strataBaseAppearance[i];
    layer.material.emissive.copy(base.color);
    layer.material.emissiveIntensity = base.intensity;
    if (i === activeIndex) {
      layer.material.emissive.lerp(soilLayerGlow, 0.88);
      layer.material.emissiveIntensity = Math.max(base.intensity, 0.62);
    }
  });
}

function criarTexturaVegetal() {
  const size = 512;
  const data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const u = x / size, v = y / size;
    const broad = 0.52 * Math.sin(Math.PI * 4 * (u + 0.20 * Math.sin(Math.PI * 6 * v)))
      + 0.34 * Math.sin(Math.PI * 6 * (v + 0.16 * Math.sin(Math.PI * 4 * u)))
      + 0.14 * Math.sin(Math.PI * 2 * (u + v));
    const light = clamp(Math.round(247 + broad * 5.4), 239, 255);
    const i = (y * size + x) * 4;
    data[i] = light - 3;
    data[i + 1] = Math.min(255, light + 1);
    data[i + 2] = Math.max(0, light - 12);
    data[i + 3] = 255;
  }
  const texture = new T.DataTexture(data, size, size, T.RGBAFormat);
  texture.wrapS = texture.wrapT = T.RepeatWrapping;
  texture.magFilter = T.LinearFilter;
  texture.minFilter = T.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.anisotropy = 4;
  texture.colorSpace = T.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}
const vegetationTexture = criarTexturaVegetal();

// Superfície superior com variação tonal suave, sem ruído duro que confunda o perfil do talude.
{
  const nx = 16, nz = 80;
  const positions = [], uvs = [], indices = [];
  for (let iz = 0; iz <= nz; iz++) {
    const z = zMin + (zMax - zMin) * iz / nz;
    for (let ix = 0; ix <= nx; ix++) {
      const x = -soilDepth / 2 + soilDepth * ix / nx;
      positions.push(x, groundProfile(z) + 0.018, z);
      uvs.push(x / 3.0, (z - zMin) / 3.0);
    }
  }
  for (let iz = 0; iz < nz; iz++) for (let ix = 0; ix < nx; ix++) {
    const a = iz * (nx + 1) + ix;
    const b = a + 1;
    const d = a + nx + 1;
    const c = d + 1;
    indices.push(a, c, b, a, d, c);
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new T.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  mesh(terrain, geometry, mat('#637c50', { roughness: 0.96, side: T.DoubleSide, map: vegetationTexture, disableMicrotexture: true }), 'superficie-do-terreno');
}

// Pequenos tufos vetoriais dão escala e quebram a superfície lisa sem virar ruído de textura.
{
  let state = 0x45d9f3b;
  const random = () => { state = (Math.imul(state, 1664525) + 1013904223) >>> 0; return state / 4294967296; };
  const positions = [], colors = [], indices = [];
  for (let i = 0; i < 250; i++) {
    const x = (random() - 0.5) * (soilDepth - 0.30);
    const z = zMin + 0.18 + random() * (zMax - zMin - 0.36);
    const ground = groundProfile(z) + 0.035;
    const hue = new T.Color(random() < 0.52 ? '#7d995a' : '#9ab36a');
    hue.multiplyScalar(0.92 + random() * 0.16);
    for (let blade = 0; blade < 2; blade++) {
      const angle = random() * Math.PI * 2;
      const width = 0.024 + random() * 0.020;
      const height = 0.075 + random() * 0.080;
      const dx = Math.cos(angle), dz = Math.sin(angle);
      const lean = 0.035 + random() * 0.050;
      const base = positions.length / 3;
      positions.push(
        x - dz * width / 2, ground, z + dx * width / 2,
        x + dz * width / 2, ground, z - dx * width / 2,
        x + dx * lean, ground + height, z + dz * lean,
      );
      const bottom = hue.clone().multiplyScalar(0.72);
      const top = hue.clone().multiplyScalar(1.16);
      for (const color of [bottom, bottom, top]) colors.push(color.r, color.g, color.b);
      indices.push(base, base + 1, base + 2);
    }
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const blades = mesh(terrain, geometry, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.94, side: T.DoubleSide }), 'tufos-de-grama');
  blades.castShadow = false;
  blades.receiveShadow = false;
  blades.userData.eContorno = true;
}

// Linha viva entre a vegetação e a face exposta das camadas.
const strataLine = tube(terrain, 'contorno-da-encosta', Array.from({ length: 48 }, (_, i) => {
  const z = zMin + (zMax - zMin) * i / 47;
  return [soilFront + 0.035, groundProfile(z) + 0.035, z];
}), 0.045, mat('#94ac70', { roughness: 0.75, emissive: '#26371c', emissiveIntensity: 0.18 }), 100);

// O lençol d'água é indicado como faixa esquemática; não representa um nível medido no terreno.
const groundwater = new T.Group();
groundwater.name = 'indicacao-esquematica-de-agua-no-solo';
scene.add(groundwater);
const groundwaterMat = new T.MeshStandardMaterial({ color: '#47bec4', transparent: true, opacity: 0.46, roughness: 0.24, emissive: '#155a63', emissiveIntensity: 0.28, side: T.DoubleSide, depthWrite: false });
const groundwaterBand = box(groundwater, 'faixa-de-agua-subterranea', [0.075, 0.14, 5.7], [soilFront + 0.08, -1.42, -1.14], groundwaterMat);
tube(groundwater, 'linha-do-nivel-de-agua', [[soilFront + 0.13, -1.34, -4.0], [soilFront + 0.14, -1.32, -2.3], [soilFront + 0.14, -1.36, -0.5], [soilFront + 0.15, -1.40, 1.55]], 0.026, mat('#a6eef0', { roughness: 0.28, emissive: '#246a73', emissiveIntensity: 0.30 }), 44);
const groundwaterDrops = [];
for (let i = 0; i < 5; i++) groundwaterDrops.push(sphere(groundwater, `particula-de-agua-no-solo-${i + 1}`, 0.055, [soilFront + 0.17, -1.40, -3.8], mat('#a4eff0', { roughness: 0.18, emissive: '#287b82', emissiveIntensity: 0.38 }), [0.88, 1.0, 0.88]));

// Pontos minerais e pequenos veios na seção — textura discreta, sem sugerir uma escala real.
const stoneMats = ['#57584d', '#74604b', '#4b5856', '#8b7455'].map((color) => mat(color, { roughness: 0.96 }));
for (let i = 0; i < 27; i++) {
  const z = -4.2 + ((i * 29) % 81) / 80 * 8.0;
  const yTop = groundProfile(z) - 0.55;
  const y = Math.max(-5.7, yTop - 0.15 - ((i * 17) % 9) * 0.31);
  const r = 0.055 + (i % 4) * 0.025;
  const rock = sphere(terrain, `inclusao-mineral-${i + 1}`, r, [soilFront + 0.055, y, z], stoneMats[(i * 3) % stoneMats.length], [1.35, 0.70, 0.62]);
  rock.rotation.set(i * 0.41, i * 0.22, i * 0.31);
}

// Uma base escura deixa claro que a seção continua abaixo do corte mostrado.
box(terrain, 'base-geologica', [soilDepth + 0.18, 0.18, zMax - zMin + 0.16], [0, -6.23, (zMin + zMax) / 2], mat('#303b3b', { roughness: 0.95 }));

// Uma faixa de acesso no pé da encosta ancora a maquete em um lugar habitado.
const accessRoad = new T.Group();
accessRoad.name = 'acesso-no-pe-da-encosta';
scene.add(accessRoad);
box(accessRoad, 'asfalto-da-via', [soilDepth + 0.10, 0.12, 0.84], [0, -2.82, 4.20], mat('#303c40', { roughness: 0.96 }));
box(accessRoad, 'guia-de-concreto', [soilDepth + 0.12, 0.14, 0.13], [0, -2.82, 3.77], mat('#b9b9ae', { roughness: 0.92 }));
for (const x of [-1.55, -0.55, 0.55, 1.55]) {
  box(accessRoad, 'faixa-amarela-da-via', [0.43, 0.018, 0.045], [x, -2.747, 4.20], mat('#e7c572', { roughness: 0.62, emissive: '#4c3510', emissiveIntensity: 0.08 }));
}

// Casa em corte da coleção procedural local; o terreno da peça-base é trocado pela encosta desta cena.
const house = criarCasaCorte(T, { mostrarSolo: false, mostrarFundacao: false, mostrarDrenagem: false, mostrarTelhado: true, morador: true });
house.soil.visible = false;
house.foundation.visible = false;
house.drainage.visible = false;
house.raiz.scale.setScalar(0.56);
house.raiz.position.set(0, 1.27, -3.02);
const facadeTrim = mat('#f2e6cf', { roughness: 0.72 });
const facadeGlass = mat('#6eabbc', { metalness: 0.12, roughness: 0.24, emissive: '#17353c', emissiveIntensity: 0.08 });
for (const z of [-1.05, 0.35]) {
  box(house.raiz, 'moldura-da-janela-lateral', [0.08, 0.84, 1.20], [3.16, 1.49, z], facadeTrim);
  box(house.raiz, 'vidro-da-janela-lateral', [0.03, 0.66, 1.02], [3.21, 1.50, z], facadeGlass);
  box(house.raiz, 'montante-da-janela-lateral', [0.035, 0.70, 0.045], [3.235, 1.50, z], facadeTrim);
  box(house.raiz, 'travessa-da-janela-lateral', [0.035, 0.045, 1.08], [3.235, 1.50, z], facadeTrim);
  box(house.raiz, 'peitoril-da-janela-lateral', [0.12, 0.08, 1.24], [3.20, 1.05, z], facadeTrim);
}
scene.add(house.raiz);

// Garagem/entrada e carro como escala cotidiana, junto à borda do platô.
const driveway = new T.Group();
driveway.name = 'entrada-e-garagem';
scene.add(driveway);
box(driveway, 'piso-da-garagem', [1.8, 0.10, 1.18], [1.05, 1.35, -1.58], mat('#777d76', { roughness: 0.88 }));
const carModel = criarCarro(T, { cor: '#d8a45c' });
carModel.raiz.scale.setScalar(0.38);
carModel.raiz.position.set(1.05, 1.40, -1.58);
driveway.add(carModel.raiz);

// Árvores facetadas ancoradas no platô, com copas em volumes separados.
const vegetation = new T.Group();
scene.add(vegetation);
const treeSpots = [
  { x: -1.96, z: -4.78, scale: 1.00 },
  { x: 1.96, z: -4.78, scale: 0.92 },
  { x: -2.05, z: -1.76, scale: 0.78 },
];
for (let i = 0; i < treeSpots.length; i++) {
  const { x, z, scale } = treeSpots[i];
  const baseY = groundProfile(z);
  const trunk = mesh(vegetation, new T.CylinderGeometry(0.065 * scale, 0.105 * scale, 0.92 * scale, 9), mat('#765238', { roughness: 0.94 }), `tronco-${i + 1}`);
  trunk.position.set(x, baseY + 0.46 * scale, z);
  const greens = i === 1 ? ['#5b8051', '#6e9257', '#55784b', '#78965c'] : ['#4f764d', '#668952', '#587d4c', '#74945b'];
  const crowns = [
    [0, 1.18, 0, 0.52], [-0.27, 1.45, 0.05, 0.38], [0.25, 1.42, -0.02, 0.40],
    [-0.10, 1.75, -0.08, 0.40], [0.17, 1.98, 0.02, 0.31],
  ];
  crowns.forEach(([dx, dy, dz, radius], j) => {
    const crown = mesh(vegetation, new T.IcosahedronGeometry(radius * scale, 0), mat(greens[j % greens.length], { roughness: 0.96, flatShading: true }), `copa-${i + 1}-${j + 1}`);
    crown.position.set(x + dx * scale, baseY + dy * scale, z + dz * scale);
  });
}

// Sondagem e tripé — aparecem somente quando a narração chega à investigação do solo.
const survey = new T.Group();
survey.name = 'sondagem-de-investigacao';
scene.add(survey);
// A sonda fica no platô, diante da fachada lateral, e cabe inteira no enquadramento.
survey.position.set(1.294, 0.97, 0.90);
survey.scale.setScalar(0.58);
const surveySteel = mat('#485d61', { metalness: 0.62, roughness: 0.34 });
const surveyGold = mat('#e5b760', { metalness: 0.22, roughness: 0.38, emissive: '#6d4715', emissiveIntensity: 0.22 });
const drillRod = mesh(survey, new T.CylinderGeometry(0.055, 0.075, 1, 16), surveySteel, 'haste-de-sondagem');
drillRod.position.set(1.82, 1.675, -3.50);
const drillTip = mesh(survey, new T.ConeGeometry(0.10, 0.22, 12), surveyGold, 'ponta-da-sondagem');
drillTip.rotation.z = Math.PI;
drillTip.position.set(1.82, 1.29, -3.50);
box(survey, 'sapata-da-bancada-de-sondagem', [1.12, 0.10, 0.56], [1.82, 0.02, -3.50], mat('#929589', { roughness: 0.90 }));
const tripodHead = [1.82, 1.98, -3.50];
const tripodFeet = [[1.24, 0.10, -3.12], [2.40, 0.10, -3.12], [1.82, 0.10, -4.12]];
tripodFeet.forEach((foot, i) => rodBetween(survey, `perna-do-tripé-${i + 1}`, tripodHead, foot, 0.031, surveySteel, 10));
rodBetween(survey, 'travessa-do-tripé-1', [1.46, 0.72, -3.27], [2.18, 0.72, -3.27], 0.022, surveyGold, 8);
rodBetween(survey, 'travessa-do-tripé-2', [1.60, 0.72, -3.30], [1.82, 0.72, -3.90], 0.022, surveyGold, 8);
const drillHead = mesh(survey, new T.BoxGeometry(0.44, 0.31, 0.38), surveyGold, 'cabeçote-da-sondagem');
drillHead.position.set(1.82, 2.16, -3.50);
box(survey, 'tampa-do-motor-da-sondagem', [0.30, 0.06, 0.29], [1.82, 2.345, -3.50], surveySteel);
const sampleTube = mesh(survey, new T.CylinderGeometry(0.115, 0.115, 0.86, 18), mat('#6fc2bc', { transparent: true, opacity: 0.64, roughness: 0.28, depthWrite: false }), 'amostra-de-solo');
sampleTube.position.set(2.03, 0.96, -3.47);
const sampleCore = mesh(survey, new T.CylinderGeometry(0.061, 0.061, 0.78, 12), mat('#a86a48', { roughness: 0.9 }), 'nucleo-de-solo');
sampleCore.position.copy(sampleTube.position);
survey.visible = false;

// Linhas de topografia, marcas de análise e fissuras discretas para mostrar que o corte exige estudo.
const analysis = new T.Group();
scene.add(analysis);
const contourMat = mat('#f0c572', { roughness: 0.4, emissive: '#674719', emissiveIntensity: 0.38 });
for (let i = 0; i < 4; i++) {
  const z = -0.65 + i * 0.72;
  tube(analysis, 'marca-de-contorno', [[soilFront + 0.13, terrenoY(z) - 0.22, z], [soilFront + 0.14, terrenoY(z) - 0.45, z + 0.26], [soilFront + 0.14, terrenoY(z) - 0.69, z + 0.51]], 0.021, contourMat, 18);
}
const crackMat = mat('#e6785c', { roughness: 0.55, emissive: '#5e1e18', emissiveIntensity: 0.42 });
const crackLines = [];
for (let i = 0; i < 3; i++) {
  crackLines.push(tube(analysis, 'trinca-esquematica', [
    [soilFront + 0.18, 1.31, -2.25 + i * 0.42],
    [soilFront + 0.18, 1.20, -2.12 + i * 0.42],
    [soilFront + 0.18, 1.16, -2.01 + i * 0.42],
  ], 0.026, crackMat, 12));
}
analysis.visible = false;

// Reforços e solução de contenção: elementos didáticos, não um dimensionamento estrutural.
const anchors = new T.Group();
scene.add(anchors);
const anchorMat = mat('#d6b564', { metalness: 0.58, roughness: 0.34, emissive: '#5b451c', emissiveIntensity: 0.14 });
for (let i = 0; i < 4; i++) {
  const y = 0.28 - i * 0.74;
  const z = -0.35 + i * 0.53;
  const rod = mesh(anchors, new T.CylinderGeometry(0.035, 0.035, 1.46, 12), anchorMat, `tirante-${i + 1}`);
  rod.rotation.z = Math.PI / 2;
  rod.position.set(soilFront + 0.35, y, z);
  box(anchors, `placa-de-ancoragem-${i + 1}`, [0.10, 0.24, 0.25], [soilFront + 0.41, y, z], surveyGold);
}
anchors.visible = false;

const wallGroup = new T.Group();
wallGroup.name = 'contencao-esquematica';
scene.add(wallGroup);
const wallConcrete = mat('#b9b9ad', { roughness: 0.89 });
const wallSteel = mat('#566b6d', { metalness: 0.55, roughness: 0.37 });
const wall = box(wallGroup, 'parede-de-contencao', [0.42, 2.75, 0.24], [soilFront + 0.25, -2.24, 0.90], wallConcrete, [0, 0, -0.05]);
box(wallGroup, 'sapata-da-contencao', [0.86, 0.28, 0.92], [soilFront + 0.25, -3.74, 0.91], wallConcrete);
for (let i = 0; i < 3; i++) {
  const bar = mesh(wallGroup, new T.CylinderGeometry(0.025, 0.025, 2.1, 10), wallSteel, `armadura-da-contencao-${i + 1}`);
  bar.position.set(soilFront + 0.05 + i * 0.17, -2.20, 0.90);
}
wallGroup.visible = false;

// Água acumulada atrás da contenção e setas de pressão. O quadro é deliberadamente esquemático.
const waterBehind = new T.Group();
scene.add(waterBehind);
const waterMat = new T.MeshStandardMaterial({ color: '#3ab6c4', transparent: true, opacity: 0.54, roughness: 0.24, metalness: 0.10, emissive: '#0e5964', emissiveIntensity: 0.22, side: T.DoubleSide, depthWrite: false });
const waterPanel = box(waterBehind, 'agua-presa-atras-do-muro', [0.075, 1.50, 0.44], [soilFront + 0.50, -1.57, 0.54], waterMat);
const pressureArrows = [];
for (let i = 0; i < 3; i++) {
  const y = -1.05 - i * 0.60;
  const arrow = new T.ArrowHelper(new T.Vector3(0, 0, 1), new T.Vector3(soilFront + 0.63, y, 0.42), 0.58, 0xef7458, 0.22, 0.14);
  arrow.line.material.transparent = true;
  arrow.line.material.opacity = 0.92;
  arrow.cone.material.transparent = true;
  arrow.cone.material.opacity = 0.95;
  arrow.name = `pressao-da-agua-${i + 1}`;
  waterBehind.add(arrow);
  pressureArrows.push(arrow);
}
waterBehind.visible = false;

// Dreno perfurado, faixa de brita e descarga identificável no pé da encosta.
const drainage = new T.Group();
scene.add(drainage);
const gravelMat = mat('#9a8a75', { roughness: 0.98 });
for (let i = 0; i < 24; i++) {
  const z = -0.1 + (i % 8) * 0.13;
  const x = soilFront + 0.36 + Math.floor(i / 8) * 0.12;
  sphere(drainage, `brita-${i + 1}`, 0.09 + (i % 3) * 0.02, [x, -3.15 + (i % 2) * 0.08, z], gravelMat, [1.3, 0.8, 0.95], 10);
}
const drainMat = mat('#d0b34d', { metalness: 0.22, roughness: 0.50, emissive: '#40320f', emissiveIntensity: 0.12 });
const drainPath = tube(drainage, 'tubo-dreno-e-saida', [
  [soilFront + 0.46, -3.06, 0.40],
  [soilFront + 0.48, -3.15, 1.00],
  [soilFront + 0.50, -3.34, 2.10],
  [soilFront + 0.52, -3.54, 3.20],
  [soilFront + 0.52, -3.58, 4.05],
], 0.095, drainMat, 76);
for (let i = 0; i < 13; i++) {
  const z = 0.38 + i * 0.095;
  const slot = box(drainage, `perfuracao-do-dreno-${i + 1}`, [0.024, 0.045, 0.045], [soilFront + 0.57, -3.07, z], basic('#33444a'));
  slot.rotation.x = -0.22;
}
const drainOutlet = mesh(drainage, new T.CylinderGeometry(0.15, 0.18, 0.34, 20), mat('#425e61', { metalness: 0.4, roughness: 0.44 }), 'boca-de-descarga-segura');
drainOutlet.rotation.x = Math.PI / 2;
drainOutlet.position.set(soilFront + 0.52, -3.58, 4.03);
const blockedDrainMat = basic('#e56e58');
const blockedDrainCap = mesh(drainage, new T.CylinderGeometry(0.13, 0.13, 0.09, 18), blockedDrainMat, 'tampao-de-dreno-sem-saida');
blockedDrainCap.rotation.x = Math.PI / 2;
blockedDrainCap.position.set(soilFront + 0.52, -3.58, 4.24);
const blockedDrainCross = [
  rodBetween(drainage, 'x-de-dreno-bloqueado-1', [soilFront + 0.40, -3.70, 4.30], [soilFront + 0.64, -3.46, 4.30], 0.022, blockedDrainMat, 8),
  rodBetween(drainage, 'x-de-dreno-bloqueado-2', [soilFront + 0.40, -3.46, 4.30], [soilFront + 0.64, -3.70, 4.30], 0.022, blockedDrainMat, 8),
];
blockedDrainCap.visible = false;
blockedDrainCross.forEach((part) => { part.visible = false; part.castShadow = false; });
const drainCurve = drainPath.curve;
const drainDrops = [];
for (let i = 0; i < 6; i++) drainDrops.push(sphere(drainage, `gota-no-dreno-${i + 1}`, 0.095, [soilFront + 0.55, -3.0, 0], mat('#93eced', { roughness: 0.20, emissive: '#247a82', emissiveIntensity: 0.45 }), [0.82, 1.15, 0.82]));
drainage.visible = false;

// Calha e condutor pluvial da casa até um ponto de descarga distante da fundação.
const roofWater = new T.Group();
scene.add(roofWater);
const gutterMat = mat('#55686b', { metalness: 0.42, roughness: 0.40 });
tube(roofWater, 'calha-da-casa', [[1.48, 3.04, -4.12], [1.48, 3.06, -3.15], [1.48, 3.02, -2.1], [1.48, 2.98, -1.88]], 0.055, gutterMat, 40);
tube(roofWater, 'condutor-vertical', [[1.48, 3.02, -1.88], [1.50, 2.4, -1.87], [1.51, 1.40, -1.68], [1.55, 1.36, -1.34]], 0.052, gutterMat, 34);
const roofFlowMat = mat('#9ceaf0', { metalness: 0.03, roughness: 0.16, emissive: '#348d98', emissiveIntensity: 0.34 });
tube(roofWater, 'filete-de-agua-na-calha', [[1.43, 3.105, -4.02], [1.43, 3.125, -3.18], [1.43, 3.085, -2.18], [1.43, 3.045, -1.90]], 0.021, roofFlowMat, 36);
tube(roofWater, 'filete-de-agua-no-condutor', [[1.545, 3.00, -1.90], [1.565, 2.4, -1.89], [1.575, 1.40, -1.70], [1.615, 1.38, -1.36]], 0.020, roofFlowMat, 32);
const runoff = tube(roofWater, 'canaleta-ate-a-descarga', [
  [1.55, 1.36, -1.34], [soilFront + 0.18, 1.34, -1.34],
  [soilFront + 0.19, 0.91, -0.88], [soilFront + 0.20, 0.39, -0.30],
  [soilFront + 0.21, -0.25, 0.42], [soilFront + 0.22, -1.27, 1.55],
  [soilFront + 0.22, -2.35, 2.78], [soilFront + 0.22, -2.72, 4.02],
], 0.055, mat('#57bac4', { metalness: 0.10, roughness: 0.26, emissive: '#1c7883', emissiveIntensity: 0.30 }), 90);
const runoffCurve = runoff.curve;
const runoffDrops = [];
for (let i = 0; i < 7; i++) runoffDrops.push(sphere(roofWater, `gota-da-calha-${i + 1}`, 0.078, [0, 0, 0], mat('#a4f0ec', { roughness: 0.18, emissive: '#23828a', emissiveIntensity: 0.40 }), [0.85, 1.12, 0.85]));
roofWater.visible = false;

// Chuva procedural; os traços têm posição e fase fixas para que todos os quadros sejam reprodutíveis.
const rainMaterial = new T.LineBasicMaterial({ color: '#b9edf0', transparent: true, opacity: 0.0, depthWrite: false });
const rainPositions = new Float32Array(72 * 2 * 3);
const rainGeometry = new T.BufferGeometry();
rainGeometry.setAttribute('position', new T.BufferAttribute(rainPositions, 3));
const rain = new T.LineSegments(rainGeometry, rainMaterial);
rain.name = 'chuva-ilustrativa';
rain.renderOrder = 4;
scene.add(rain);

// Tipos de fundação: comparador didático lateral, sem destacar uma resposta universal.
const foundations = new T.Group();
scene.add(foundations);
const concreteMat = mat('#bdc2b7', { roughness: 0.86 });
const optionGroups = [];
function createFootingOption(name, z, style) {
  const group = new T.Group();
  group.name = `diagrama-${name}`;
  foundations.add(group);
  const x = soilFront + 0.34;
  const yGround = 1.22;
  if (style === 'sapata') {
    box(group, 'pilar-curto', [0.19, 0.74, 0.19], [x, yGround - 0.34, z], concreteMat);
    box(group, 'sapata-alargada', [0.62, 0.20, 0.54], [x, yGround - 0.82, z], concreteMat);
  } else if (style === 'escada') {
    for (let i = 0; i < 3; i++) box(group, 'degrau-de-fundacao', [0.58 - i * 0.08, 0.26, 0.50], [x, yGround - 0.38 - i * 0.31, z + i * 0.42], concreteMat);
  } else {
    const pile = mesh(group, new T.CylinderGeometry(0.15, 0.16, 3.9, 18), mat('#aeb5ad', { transparent: true, opacity: 0.82, roughness: 0.72 }), 'estaca-profunda');
    pile.position.set(x, yGround - 2.06, z);
    box(group, 'bloco-de-coroamento', [0.62, 0.22, 0.48], [x, yGround - 0.18, z], concreteMat);
    const tip = mesh(group, new T.ConeGeometry(0.16, 0.30, 14), surveyGold, 'ponta-na-camada-resistente');
    tip.position.set(x, yGround - 4.0, z);
  }
  const highlight = box(group, 'realce-do-tipo', [0.075, 0.42, 0.66], [x + 0.26, yGround - 0.50, z], basic('#e7bd69', { transparent: true, opacity: 0.86 }));
  optionGroups.push({ group, highlight, style });
  return group;
}
createFootingOption('sapata', -3.92, 'sapata');
createFootingOption('escalonada', -2.88, 'escada');
createFootingOption('estaca', -1.84, 'estaca');
foundations.visible = false;

// Um pequeno marcador visual para a descarga: não há ícone verde de “segurança garantida”.
const outletHalo = sphere(scene, 'marcador-de-saida', 0.22, [soilFront + 0.58, -3.58, 4.05], new T.MeshBasicMaterial({ color: '#8ae3dc', transparent: true, opacity: 0.36, depthWrite: false }), [1.3, 0.45, 1.3], 12);

// Contorno fino só nos volumes sólidos: mantém água, partículas e linhas de fluxo luminosas.
const toonContours = aplicarContornosToon(T, scene, {
  color: '#202b2a', thickness: 0.010, minDimension: 0.085, maxMeshes: 180,
});

// Fases usadas apenas para coordenar a animação da maquete; nenhum texto entra no quadro.
const phases = [
  { start: 0, end: 12.569, kind: 'hook' },
  { start: 12.569, end: 21.578, kind: 'survey' },
  { start: 21.578, end: 36.917, kind: 'cut' },
  { start: 36.917, end: 55.884, kind: 'wall' },
  { start: 55.884, end: 65.985, kind: 'roof' },
  { start: 65.985, end: 75.893, kind: 'foundation' },
  { start: 75.893, end: 85.081, kind: 'ending' },
];

let activePalette = -1;
const phasePalettes = {
  hook: ['#a8e5d1', '#438f83', '#12363c'],
  survey: ['#8ee4e1', '#267f91', '#0d2c3a'],
  cut: ['#ffc283', '#b7684e', '#283240'],
  wall: ['#92e9e8', '#237f8a', '#0c2d39'],
  roof: ['#acd9ef', '#3a7795', '#142b3a'],
  foundation: ['#f6d893', '#a66d58', '#203039'],
  ending: ['#a9db95', '#518c70', '#122f36'],
};
function phaseIndex(t) { return Math.max(0, phases.findLastIndex((item) => t >= item.start)); }
function phaseAt(t) { return phases[phaseIndex(t)]; }
function setScenePalette(index) {
  if (activePalette === index) return;
  const [light, middle, deep] = phasePalettes[phases[index].kind] || phasePalettes.hook;
  document.documentElement.style.setProperty('--bg-light', light);
  document.documentElement.style.setProperty('--bg-mid', middle);
  document.documentElement.style.setProperty('--bg-deep', deep);
  activePalette = index;
}

const fixedCameraOffset = [7.2, 4.4, 11.5];
const cutawayCameraOffset = [10.5, 4.4, 7.2];
// 19 planos curtos, alinhados às viradas da narração: aberto, detalhe, corte e retorno.
const cameraShots = [
  { start: 0.000, name: 'abertura-maquete', target: [0.80, 1.10, -1.25], offset: fixedCameraOffset, zoom: 0.82, drift: { target: [0.04, 0.04, 0.03], offset: [-0.30, -0.08, -0.38], zoom: 0.035 } },
  { start: 9.034, name: 'revelacao-do-corte', target: [3.05, -0.72, 0.35], offset: cutawayCameraOffset, zoom: 1.03, drift: { target: [0.05, -0.06, 0.04], offset: [-0.22, -0.05, -0.15], zoom: 0.025 } },
  { start: 12.569, name: 'sondagem-aberta', target: [2.80, -1.10, -0.15], offset: cutawayCameraOffset, zoom: 0.94, drift: { target: [0.02, -0.03, -0.08], offset: [-0.18, -0.06, -0.14], zoom: 0.03 } },
  { start: 16.370, name: 'detalhe-da-sonda-e-camadas', target: [3.00, -1.48, -0.35], offset: [8.8, 3.3, 5.8], zoom: 1.10, drift: { target: [0.02, -0.05, 0.08], offset: [-0.18, -0.04, -0.12], zoom: 0.025 } },
  { start: 22.044, name: 'perfil-da-encosta', target: [3.05, -0.72, 0.35], offset: cutawayCameraOffset, zoom: 1.04, drift: { target: [0.06, -0.04, 0.08], offset: [-0.25, -0.06, -0.12], zoom: 0.03 } },
  { start: 27.225, name: 'talude-em-detalhe', target: [3.20, -0.92, 0.38], offset: [8.8, 3.1, 5.7], zoom: 1.12, drift: { target: [0.03, -0.06, 0.08], offset: [-0.18, -0.04, -0.10], zoom: 0.025 } },
  { start: 32.743, name: 'reforco-da-encosta', target: [3.15, -1.05, 0.48], offset: [8.2, 3.0, 5.4], zoom: 1.12, drift: { target: [0.04, -0.08, 0.10], offset: [-0.18, -0.05, -0.10], zoom: 0.03 } },
  { start: 37.405, name: 'agua-atras-do-muro', target: [3.10, -2.12, 1.55], offset: cutawayCameraOffset, zoom: 1.05, drift: { target: [0.04, -0.08, 0.06], offset: [-0.24, -0.08, -0.12], zoom: 0.03 } },
  { start: 40.677, name: 'pressao-na-contencao', target: [3.55, -2.00, 1.10], offset: [8.5, 3.0, 5.4], zoom: 1.15, drift: { target: [0.02, -0.07, 0.08], offset: [-0.17, -0.05, -0.10], zoom: 0.03 } },
  { start: 44.682, name: 'agua-no-dreno', target: [3.65, -3.00, 2.35], offset: [6.8, 2.8, 5.6], zoom: 1.10, drift: { target: [-0.03, -0.06, 0.10], offset: [-0.16, -0.05, -0.12], zoom: 0.025 } },
  { start: 49.389, name: 'muro-dimensionado', target: [3.15, -2.30, 1.25], offset: [9.3, 3.6, 6.7], zoom: 1.00, drift: { target: [0.02, -0.04, 0.06], offset: [-0.20, -0.06, -0.15], zoom: 0.025 } },
  { start: 52.688, name: 'saida-bloqueada', target: [3.38, -3.58, 4.05], offset: [5.8, 2.5, 4.8], zoom: 1.12, drift: { target: [0.03, 0.02, 0.02], offset: [-0.18, -0.03, -0.16], zoom: 0.02 } },
  { start: 56.436, name: 'chuva-no-telhado', target: [0.80, 1.30, -1.35], offset: fixedCameraOffset, zoom: 0.90, drift: { target: [0.03, 0.02, 0.02], offset: [-0.26, -0.02, -0.34], zoom: 0.03 } },
  { start: 60.343, name: 'caminho-da-agua-na-encosta', target: [2.55, 0.15, 0.55], offset: [8.2, 3.6, 8.4], zoom: 1.00, drift: { target: [0.02, -0.08, 0.10], offset: [-0.22, -0.06, -0.18], zoom: 0.03 } },
  { start: 65.985, name: 'visao-das-fundacoes', target: [3.10, -1.78, -2.72], offset: cutawayCameraOffset, zoom: 1.03, drift: { target: [0.04, -0.06, 0.10], offset: [-0.24, -0.07, -0.14], zoom: 0.03 } },
  { start: 69.933, name: 'cargas-na-fundacao', target: [3.35, -2.10, -2.30], offset: [8.5, 3.2, 5.7], zoom: 1.10, drift: { target: [0.02, -0.06, 0.06], offset: [-0.18, -0.05, -0.12], zoom: 0.03 } },
  { start: 73.182, name: 'profundidade-da-estaca', target: [3.25, -3.00, -1.65], offset: [7.4, 2.7, 5.1], zoom: 1.12, drift: { target: [0.02, -0.04, 0.06], offset: [-0.16, -0.04, -0.10], zoom: 0.025 } },
  { start: 75.893, name: 'retorno-a-casa', target: [0.80, 0.95, -0.50], offset: fixedCameraOffset, zoom: 0.82, drift: { target: [0.00, 0.04, 0.00], offset: [0.32, 0.18, 0.42], zoom: -0.035 } },
  { start: 79.603, end: 85.081, name: 'plano-final-aberto', target: [0.80, 1.05, -0.50], offset: [9.1, 5.8, 13.7], zoom: 0.74, drift: { target: [0.00, 0.02, 0.00], offset: [0.30, 0.15, 0.40], zoom: -0.035 } },
];
const cameraTransitionHalf = 0.26;
function cameraShotIndexAt(t) { return Math.max(0, cameraShots.findLastIndex((shot) => t >= shot.start)); }
function shifted3(vector, delta = [0, 0, 0]) { return vector.map((value, index) => value + (delta[index] || 0)); }
function cameraPoseAt(shot, progress = 0) {
  const start = { target: shot.target, offset: shot.offset || fixedCameraOffset, zoom: shot.zoom };
  const drift = shot.drift || {};
  const end = {
    target: shifted3(start.target, drift.target),
    offset: shifted3(start.offset, drift.offset),
    zoom: start.zoom + (drift.zoom || 0),
  };
  return blendCamera(start, end, smooth(progress));
}
function blendCamera(a, b, t) {
  return { target: mix3(a.target, b.target, t), offset: mix3(a.offset, b.offset, t), zoom: mix(a.zoom, b.zoom, t) };
}
function cameraShotFor(t) {
  const index = cameraShotIndexAt(t);
  const current = cameraShots[index];
  const previous = cameraShots[index - 1];
  const next = cameraShots[index + 1];
  const half = cameraTransitionHalf;
  if (previous && t < current.start + half) {
    const u = smooth((t - (current.start - half)) / (half * 2));
    return blendCamera(cameraPoseAt(previous, 1), cameraPoseAt(current, 0), u);
  }
  if (next && t > next.start - half) {
    const u = smooth((t - (next.start - half)) / (half * 2));
    return blendCamera(cameraPoseAt(current, 1), cameraPoseAt(next, 0), u);
  }
  const moveStart = current.start + (previous ? half : 0);
  const moveEnd = next ? next.start - half : (current.end || 85.081);
  const progress = Math.max(0, Math.min(1, (t - moveStart) / Math.max(0.001, moveEnd - moveStart)));
  return cameraPoseAt(current, progress);
}
function moveCamera(t) {
  const shot = cameraShotFor(t);
  // Cada plano faz um movimento sutil e um reenquadramento curto para revelar outro detalhe da maquete.
  camera.position.set(
    shot.target[0] + shot.offset[0],
    shot.target[1] + shot.offset[1],
    shot.target[2] + shot.offset[2],
  );
  camera.zoom = shot.zoom;
  camera.lookAt(...shot.target);
  camera.updateProjectionMatrix();
}

function updateRain(t, kind) {
  const visible = ['wall', 'roof'].includes(kind);
  rainMaterial.opacity = visible ? (kind === 'roof' ? 0.46 : 0.33) : 0;
  for (let i = 0; i < 72; i++) {
    const x = -2.5 + ((i * 37) % 97) / 96 * 5.0;
    const z = -4.3 + ((i * 29) % 91) / 90 * 8.1;
    const seed = i * 0.713;
    const y = 5.7 - ((t * (kind === 'roof' ? 5.1 : 4.0) + seed) % 7.4);
    const j = i * 6;
    rainPositions[j] = x;
    rainPositions[j + 1] = y;
    rainPositions[j + 2] = z;
    rainPositions[j + 3] = x - 0.11;
    rainPositions[j + 4] = y - 0.30;
    rainPositions[j + 5] = z + 0.05;
  }
  rainGeometry.attributes.position.needsUpdate = true;
  rainGeometry.computeBoundingSphere();
}

let lastShadowState = '';
let lastShadowUpdate = -Infinity;
window.__frame = (time) => {
  const t = clamp(Number(time) || 0, 0, 85.08);
  const index = phaseIndex(t);
  const phase = phaseAt(t);
  const kind = phase.kind;
  setScenePalette(index);
  moveCamera(t);
  house.animar(t);

  const surveyBlend = kind === 'survey' ? smooth((t - phase.start) / 3.0) : 0;
  survey.visible = surveyBlend > 0.015;
  drillRod.scale.y = 0.55 + 1.95 * surveyBlend + 0.025 * Math.sin(t * 3.0) * surveyBlend;
  drillRod.position.y = 1.95 - drillRod.scale.y / 2;
  drillTip.position.y = 1.95 - drillRod.scale.y - 0.11;
  drillRod.rotation.y = t * 3.2 * surveyBlend;
  drillHead.rotation.y = 0.06 * Math.sin(t * 1.7) * surveyBlend;
  sampleTube.material.opacity = 0.48 + 0.26 * (0.5 + 0.5 * Math.sin(t * 2.0));
  sampleCore.position.y = sampleTube.position.y + 0.02 * Math.sin(t * 0.8);
  groundwater.visible = kind === 'survey';
  const groundwaterProgress = (((t - phase.start) % 3.8) / 3.8);
  groundwaterDrops.forEach((drop, i) => {
    drop.position.z = -3.4 + ((groundwaterProgress * 2.5 + i * 0.58) % 5.0);
    drop.position.y = -1.36 + Math.sin(t * 1.8 + i * 1.1) * 0.07;
  });
  groundwaterBand.material.opacity = kind === 'survey' ? 0.46 + 0.08 * Math.sin(t * 1.5) : 0.46;
  const scanActive = kind === 'survey' && t >= phase.start + 3.2;
  const scanProgress = scanActive ? smooth((t - phase.start - 3.2) / 4.6) : 0;
  soilScanLine.object.visible = scanActive;
  soilScanLine.object.position.y = mix(1.18, -5.45, scanProgress);
  highlightSoilLayer(scanActive ? Math.min(4, Math.floor(scanProgress * 5)) : -1);

  const cutActive = kind === 'cut';
  analysis.visible = cutActive;
  crackLines.forEach((line, i) => {
    line.object.material.emissiveIntensity = 0.20 + 0.35 * (0.5 + 0.5 * Math.sin(t * 2.2 + i));
  });
  const solutionTime = t - 27.225;
  const anchorProgress = cutActive ? smooth((solutionTime - 4.8) / 1.1) : 0;
  anchors.visible = anchorProgress > 0.025;
  anchors.scale.set(1, anchorProgress, 1);
  anchors.position.y = (1 - anchorProgress) * -0.6;
  wallGroup.visible = (cutActive && t >= 35.15) || ['wall', 'roof', 'foundation', 'ending'].includes(kind);
  wall.material.opacity = kind === 'wall' && t < 44.4 ? 0.92 : 1;

  const pressureActive = kind === 'wall' && t < 52.20;
  waterBehind.visible = pressureActive;
  if (pressureActive) {
    waterPanel.scale.y = 0.35 + 0.65 * smooth((t - phase.start - 0.2) / 3.2);
    waterPanel.position.y = -2.32 + waterPanel.scale.y * 0.75;
  } else {
    waterPanel.scale.y = 1;
    waterPanel.position.y = -1.57;
  }
  waterPanel.material.opacity = 0.30 + 0.29 * (0.5 + 0.5 * Math.sin(t * 2.0));
  pressureArrows.forEach((arrow, i) => {
    const pulse = 0.55 + 0.22 * (0.5 + 0.5 * Math.sin(t * 3.1 + i * 0.8));
    arrow.setLength(pulse, 0.21 + pulse * 0.16, 0.13 + pulse * 0.08);
  });

  const drainActive = (kind === 'wall' && t >= 44.3) || kind === 'roof' || kind === 'foundation' || kind === 'ending';
  const blockedDrainage = t >= 52.688 && t < 55.884;
  drainage.visible = drainActive;
  blockedDrainCap.visible = blockedDrainage;
  blockedDrainCross.forEach((part) => { part.visible = blockedDrainage; });
  drainDrops.forEach((drop, i) => {
    const u = (t * 0.20 + i / drainDrops.length) % 1;
    drop.position.copy(drainCurve.getPointAt(blockedDrainage ? Math.min(u, 0.62) : u));
    drop.visible = !blockedDrainage;
  });
  if (blockedDrainage) {
    outletHalo.material.color.set('#e27761');
    outletHalo.material.opacity = 0.82;
    outletHalo.scale.setScalar(1.36);
  } else {
    outletHalo.material.color.set('#8ae3dc');
    outletHalo.material.opacity = drainActive ? 0.24 + 0.20 * (0.5 + 0.5 * Math.sin(t * 2.6)) : 0.04;
    outletHalo.scale.setScalar(1 + (drainActive ? 0.16 * Math.sin(t * 2.6) : 0));
  }

  const runoffActive = ['roof', 'foundation', 'ending'].includes(kind);
  roofWater.visible = runoffActive;
  runoffDrops.forEach((drop, i) => {
    const u = (t * 0.16 + i / runoffDrops.length) % 1;
    drop.position.copy(runoffCurve.getPointAt(u));
  });

  const foundationActive = kind === 'foundation';
  foundations.visible = foundationActive;
  if (foundationActive) {
    const listStepDuration = (69.704 - 65.985) / 3;
    const activeStep = t < 69.704 ? Math.min(2, Math.floor(Math.max(0, t - 65.985) / listStepDuration)) : -1;
    optionGroups.forEach((item, i) => {
      const focused = i === activeStep;
      item.highlight.material.opacity = activeStep >= 0 ? (focused ? 0.96 : 0.10) : 0.18;
      item.group.scale.setScalar(focused ? 1.055 : activeStep >= 0 ? 0.96 : 1.0);
    });
  }

  updateRain(t, kind);
  if (offlineRender) {
    const shadowState = [kind, survey.visible, groundwater.visible, analysis.visible, anchors.visible, wallGroup.visible, waterBehind.visible, drainage.visible, roofWater.visible, foundations.visible].join('|');
    if (shadowState !== lastShadowState || t - lastShadowUpdate >= 0.5) {
      renderer.shadowMap.needsUpdate = true;
      lastShadowState = shadowState;
      lastShadowUpdate = t;
    }
  }
  renderer.render(scene, camera);
};

window.__qaInfo = () => ({
  duration: 85.080813,
  phases: phases.length,
  visualScene: '3d-diorama',
  burnedCaptions: false,
  canvas: { width: renderer.domElement.width, height: renderer.domElement.height },
  currentTime: window.__currentTime || 0,
  cameraShot: cameraShots[cameraShotIndexAt(window.__currentTime || 0)].name,
  cameraShotCount: cameraShots.length,
  objects: { soilBands: strataMeshes.length, houseMeshes: (() => { let n = 0; house.raiz.traverse((o) => { if (o.isMesh) n++; }); return n; })() },
});

const originalFrame = window.__frame;
window.__frame = (time) => { window.__currentTime = time; originalFrame(time); };
renderer.compile(scene, camera);
window.__pronto = true;
window.__frame(0);
if (new URLSearchParams(location.search).get('live') === '1') {
  let started = performance.now();
  const animate = () => { window.__frame(((performance.now() - started) / 1000) % 85.08); requestAnimationFrame(animate); };
  requestAnimationFrame(animate);
}
