import * as THREE from '/three/build/three.module.js';
import { OrbitControls } from '/three/examples/jsm/controls/OrbitControls.js';
import { MODELOS_CINEMATICOS, criarModeloCinematico } from '/central-modelos/colecao-cinematica/index.mjs';

const canvas = document.querySelector('#scene');
const viewport = document.querySelector('#viewport');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.7));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.setClearColor('#142b41', 1);

const scene = new THREE.Scene();
scene.background = new THREE.Color('#142b41');
scene.fog = new THREE.Fog('#142b41', 26, 82);
const camera = new THREE.PerspectiveCamera(37, 1, 0.05, 180);
scene.add(new THREE.HemisphereLight('#d9ecf2', '#26313c', 2.0));
const key = new THREE.DirectionalLight('#ffe1b2', 3.2);
key.position.set(-8, 12, 10);
key.castShadow = true;
key.shadow.mapSize.set(1024, 1024);
key.shadow.camera.left = -15; key.shadow.camera.right = 15;
key.shadow.camera.top = 15; key.shadow.camera.bottom = -15;
key.shadow.bias = -0.0004;
scene.add(key);
const fill = new THREE.DirectionalLight('#79d7ec', 1.25);
fill.position.set(8, 5, 7);
scene.add(fill);
const rim = new THREE.DirectionalLight('#88a9ff', 1.0);
rim.position.set(2, 8, -10);
scene.add(rim);
const ground = new THREE.Mesh(
  new THREE.CircleGeometry(30, 64),
  new THREE.MeshStandardMaterial({ color: '#16283a', roughness: 0.96, metalness: 0.01 }),
);
ground.name = 'piso-do-estudio';
ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.075;
ground.receiveShadow = true;
scene.add(ground);
const grid = new THREE.GridHelper(32, 32, '#62808a', '#304756');
grid.name = 'grade-de-referencia-discreta';
grid.position.y = -0.066;
const gridMaterials = Array.isArray(grid.material) ? grid.material : [grid.material];
gridMaterials.forEach((material) => { material.transparent = true; material.opacity = 0.25; });
scene.add(grid);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.075;
controls.autoRotate = true;
controls.autoRotateSpeed = 0.42;
controls.enablePan = true;

const categoryCounts = new Map();
for (const item of MODELOS_CINEMATICOS) categoryCounts.set(item.categoria, (categoryCounts.get(item.categoria) || 0) + 1);
const categories = ['Todos', ...categoryCounts.keys()];
const filters = document.querySelector('#filters');
const gridList = document.querySelector('#grid');
const search = document.querySelector('#search');
let categoryFilter = 'Todos';
let activeItem = null;
let activeModel = null;
let activeRoot = null;
let animationEnabled = true;
let outlineEnabled = true;
let animationClock = 0;
let previousFrame = performance.now();

const make = (tag, className, text) => {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
};

function buildFilters() {
  filters.replaceChildren();
  for (const category of categories) {
    const button = make('button', 'chip', `${category}${category === 'Todos' ? ` · ${MODELOS_CINEMATICOS.length}` : ` · ${categoryCounts.get(category)}`}`);
    button.type = 'button';
    button.setAttribute('aria-pressed', String(categoryFilter === category));
    button.addEventListener('click', () => {
      categoryFilter = category;
      buildFilters();
      renderItems();
    });
    filters.append(button);
  }
}

function visibleItems() {
  const query = search.value.trim().toLocaleLowerCase('pt-BR');
  return MODELOS_CINEMATICOS.filter((item) => {
    const categoryMatches = categoryFilter === 'Todos' || item.categoria === categoryFilter;
    const searchable = [item.nome, item.categoria, item.descricao, ...item.detalhes].join(' ').toLocaleLowerCase('pt-BR');
    return categoryMatches && (!query || searchable.includes(query));
  });
}

function renderItems() {
  const items = visibleItems();
  gridList.replaceChildren();
  if (!items.length) {
    gridList.append(make('div', 'empty', 'Nenhum modelo corresponde à busca.'));
    return;
  }
  for (const item of items) {
    const button = make('button', 'item');
    button.type = 'button';
    button.dataset.id = item.id;
    button.setAttribute('aria-current', String(activeItem?.id === item.id));
    button.append(make('small', '', item.categoria));
    button.append(make('strong', '', item.nome));
    button.addEventListener('click', () => selectModel(item.id));
    gridList.append(button);
  }
}

function releaseModel() {
  if (!activeRoot) return;
  scene.remove(activeRoot);
  const geometries = new Set();
  const materials = new Set();
  activeRoot.traverse((object) => {
    if (object.geometry) geometries.add(object.geometry);
    const assigned = Array.isArray(object.material) ? object.material : [object.material];
    assigned.filter(Boolean).forEach((material) => materials.add(material));
  });
  geometries.forEach((geometry) => geometry.dispose());
  materials.forEach((material) => material.dispose());
  activeRoot = null;
  activeModel = null;
}

function frameModel(model) {
  model.raiz.updateMatrixWorld(true);
  const bounds = new THREE.Box3().setFromObject(model.raiz);
  const size = bounds.getSize(new THREE.Vector3());
  const center = bounds.getCenter(new THREE.Vector3());
  model.raiz.position.set(-center.x, -bounds.min.y, -center.z);
  model.raiz.updateMatrixWorld(true);
  const biggest = Math.max(size.x, size.y, size.z, 1);
  const distance = biggest * 1.68;
  const vistaFrontal = model.metadata.familia === 'edificio';
  camera.position.set(distance * (vistaFrontal ? 0.82 : 1.28), Math.max(size.y * 0.52, 1) + distance * (vistaFrontal ? 0.62 : 0.44), distance * (vistaFrontal ? 1.72 : 1.48));
  camera.near = Math.max(0.03, distance / 400);
  camera.far = Math.max(120, distance * 8);
  camera.updateProjectionMatrix();
  controls.target.set(0, Math.max(size.y * 0.40, 0.35), 0);
  controls.minDistance = biggest * 0.78;
  controls.maxDistance = biggest * 7.5;
  controls.update();
}

function selectModel(id) {
  const item = MODELOS_CINEMATICOS.find((candidate) => candidate.id === id);
  if (!item) return;
  releaseModel();
  activeItem = item;
  activeModel = criarModeloCinematico(THREE, item.id, { mostrarContorno: outlineEnabled });
  activeRoot = activeModel.raiz;
  scene.add(activeRoot);
  frameModel(activeModel);

  let meshCount = 0;
  activeRoot.traverse((object) => { if (object.isMesh && !object.userData.contornoModelo) meshCount++; });
  document.querySelector('#category').textContent = item.categoria;
  document.querySelector('#detail-category').textContent = item.categoria;
  document.querySelector('#index').textContent = `${String(MODELOS_CINEMATICOS.indexOf(item) + 1).padStart(2, '0')} / ${MODELOS_CINEMATICOS.length}`;
  document.querySelector('#name').textContent = item.nome;
  document.querySelector('#overlay-title').textContent = item.nome;
  document.querySelector('#description').textContent = item.descricao;
  document.querySelector('#dimensions').textContent = `${item.dimensoes.map((n) => n.toFixed(1)).join(' × ')} u.`;
  document.querySelector('#mesh-count').textContent = `${meshCount} meshes`;
  const featureList = document.querySelector('#features');
  featureList.replaceChildren(...item.detalhes.map((detail) => make('li', '', detail)));
  const snippet = `import * as THREE from 'three';\nimport { criarModeloCinematico } from './colecao-cinematica/index.mjs';\n\nconst modelo = criarModeloCinematico(THREE, '${item.id}');\nscene.add(modelo.raiz);\nmodelo.animar(tempoEmSegundos);`;
  document.querySelector('#snippet').textContent = snippet;
  renderItems();
}

search.addEventListener('input', renderItems);
document.querySelector('#reset').addEventListener('click', () => activeModel && frameModel(activeModel));
document.querySelector('#pause').addEventListener('click', (event) => {
  animationEnabled = !animationEnabled;
  activeModel?.configurar({ animada: animationEnabled });
  event.currentTarget.textContent = animationEnabled ? 'Pausar animação' : 'Retomar animação';
  event.currentTarget.setAttribute('aria-pressed', String(!animationEnabled));
});
document.querySelector('#outline-toggle').addEventListener('click', (event) => {
  outlineEnabled = !outlineEnabled;
  activeModel?.configurar({ mostrarContorno: outlineEnabled });
  event.currentTarget.textContent = `Contorno: ${outlineEnabled ? 'ligado' : 'desligado'}`;
  event.currentTarget.setAttribute('aria-pressed', String(outlineEnabled));
});
document.querySelector('#copy').addEventListener('click', async (event) => {
  const button = event.currentTarget;
  try {
    await navigator.clipboard.writeText(document.querySelector('#snippet').textContent);
    button.textContent = 'Copiado';
  } catch {
    button.textContent = 'Selecione o trecho';
  }
  window.setTimeout(() => { button.textContent = 'Copiar'; }, 1500);
});

const resizeObserver = new ResizeObserver(() => {
  const width = Math.max(1, viewport.clientWidth);
  const height = Math.max(1, viewport.clientHeight);
  renderer.setSize(width, height, false);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
});
resizeObserver.observe(viewport);

function animate(now) {
  requestAnimationFrame(animate);
  const delta = Math.min((now - previousFrame) / 1000, 0.05);
  previousFrame = now;
  animationClock += delta;
  if (animationEnabled) activeModel?.animar(animationClock);
  controls.update();
  renderer.render(scene, camera);
}

buildFilters();
renderItems();
const requestedId = new URLSearchParams(location.search).get('id');
selectModel(MODELOS_CINEMATICOS.some((item) => item.id === requestedId) ? requestedId : MODELOS_CINEMATICOS[0].id);
requestAnimationFrame(animate);
