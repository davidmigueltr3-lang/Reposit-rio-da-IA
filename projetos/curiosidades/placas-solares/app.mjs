import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { DURACAO_AUDIO, SEQUENCIA } from './sequencia.mjs';

const frame = document.querySelector('#frame');
const canvas = document.querySelector('#scene');
const fill = document.querySelector('#fill');
const playButton = document.querySelector('#play');
const resetButton = document.querySelector('#reset');
const progressBar = document.querySelector('#progress');
const voice = document.querySelector('#voice');
const caption = document.querySelector('#caption');
const sceneTitle = document.querySelector('#sceneTitle');
const detailLabel = document.querySelector('#detail');
const counter = document.querySelector('#counter');
const renderMode = new URLSearchParams(location.search).has('render');
const qualityRender = renderMode && new URLSearchParams(location.search).get('quality') === 'high';
const cinematicEffects = !renderMode || qualityRender;
if (renderMode) document.body.classList.add('render');

const renderer = new THREE.WebGLRenderer({ canvas, antialias: cinematicEffects, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.18;
renderer.shadowMap.enabled = cinematicEffects;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const world = new THREE.Scene();
world.background = new THREE.Color('#8299a0');
const camera = new THREE.PerspectiveCamera(42, 9 / 16, 0.08, 500);
camera.position.set(12, 10, 16);

// Céu e ambiente equiretangular procedurais: reflexos ambientais sem imagens externas.
function makeEnvironment() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0, '#48758c'); g.addColorStop(.34, '#a7c3ca'); g.addColorStop(.51, '#e4d3b6');
  g.addColorStop(.59, '#9a9b8d'); g.addColorStop(.73, '#58645c'); g.addColorStop(1, '#283c3a');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 1024, 512);
  const sunGlow = ctx.createRadialGradient(710, 255, 1, 710, 255, 118);
  sunGlow.addColorStop(0, 'rgba(255,248,224,.98)'); sunGlow.addColorStop(.08, 'rgba(255,230,177,.76)');
  sunGlow.addColorStop(.36, 'rgba(255,205,142,.20)'); sunGlow.addColorStop(1, 'rgba(255,205,142,0)');
  ctx.fillStyle = sunGlow; ctx.fillRect(580, 125, 260, 260);
  for (let i = 0; i < 20; i++) {
    const x = (91 + i * 191) % 1024, y = 50 + (i * 67) % 145;
    const cloud = ctx.createRadialGradient(x, y, 1, x, y, 48 + (i % 4) * 14);
    cloud.addColorStop(0, 'rgba(255,255,246,.10)'); cloud.addColorStop(1, 'rgba(255,255,246,0)');
    ctx.fillStyle = cloud; ctx.fillRect(x - 80, y - 55, 160, 110);
  }
  const texture = new THREE.CanvasTexture(c);
  texture.mapping = THREE.EquirectangularReflectionMapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}
const environment = makeEnvironment();
world.environment = environment;
const skyMaterial = new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, depthTest: false, toneMapped: false,
  uniforms: {
    uTop: { value: new THREE.Color('#3c8db8') }, uHorizon: { value: new THREE.Color('#f3c99a') },
    uGround: { value: new THREE.Color('#788775') }, uSunDir: { value: new THREE.Vector3(-.45, .42, .8).normalize() },
    uSun: { value: new THREE.Color('#ffe0ae') }, uNight: { value: 0 }, uSunset: { value: 0 }, uLab: { value: 0 },
  },
  vertexShader: 'varying vec3 vWorld; void main(){ vec4 p=modelMatrix*vec4(position,1.0); vWorld=p.xyz; gl_Position=projectionMatrix*viewMatrix*p; }',
  fragmentShader: `uniform vec3 uTop,uHorizon,uGround,uSunDir,uSun; uniform float uNight,uSunset,uLab; varying vec3 vWorld;
    void main(){ vec3 d=normalize(vWorld-cameraPosition); float h=clamp(d.y*.5+.5,0.0,1.0);
      vec3 day=mix(uGround,uHorizon,smoothstep(.37,.52,h)); day=mix(day,uTop,smoothstep(.52,.91,h));
      vec3 sunset=mix(vec3(.105,.16,.22),vec3(.93,.39,.20),smoothstep(.38,.53,h)); sunset=mix(sunset,vec3(.24,.24,.38),smoothstep(.63,1.0,h));
      vec3 night=mix(vec3(.016,.035,.075),vec3(.045,.085,.145),smoothstep(.38,.8,h));
      vec3 c=mix(day,sunset,uSunset); c=mix(c,night,uNight);
      float s=max(dot(d,normalize(uSunDir)),0.0); c += uSun*(pow(s,520.0)*.86+pow(s,24.0)*.065)*(1.0-uNight)*(1.0-uLab);
      gl_FragColor=vec4(c,1.0); }`,
});
const sky = new THREE.Mesh(new THREE.SphereGeometry(180, 48, 32), skyMaterial);
sky.frustumCulled = false; sky.renderOrder = -100; world.add(sky);

const hemi = new THREE.HemisphereLight(0xe8f4fa, 0x605647, 1.42); world.add(hemi);
const sun = new THREE.DirectionalLight(0xffdfaf, 3.20); sun.position.set(-8, 13, 9); sun.castShadow = cinematicEffects;
sun.shadow.mapSize.set(1024, 1024); sun.shadow.camera.left = -17; sun.shadow.camera.right = 17;
sun.shadow.camera.top = 18; sun.shadow.camera.bottom = -15; sun.shadow.camera.near = .5; sun.shadow.camera.far = 60;
sun.shadow.bias = -.00024; sun.shadow.normalBias = .025; world.add(sun);
const fillLight = new THREE.DirectionalLight(0xb9dff1, .72); fillLight.position.set(8, 8, -9); world.add(fillLight);
const rimLight = new THREE.DirectionalLight(0xffc58b, .48); rimLight.position.set(-11, 5, -2); world.add(rimLight);

function physical(color, roughness = .5, metalness = 0, extra = {}) {
  return new THREE.MeshPhysicalMaterial({ color, roughness, metalness, envMapIntensity: .86, ...extra });
}
const mat = {
  roofDeck: physical('#704333', .78, .02, { emissive: '#28110b', emissiveIntensity: .10 }), tile: physical('#ffffff', .48, .03, { vertexColors: true, clearcoat: .32, clearcoatRoughness: .30, envMapIntensity: .76, emissive: '#431b10', emissiveIntensity: .18 }),
  wall: physical('#c8b89b', .82), wallLight: physical('#decdae', .76), siding: physical('#b9a98e', .79), trim: physical('#f1e4c9', .47),
  shingle: physical('#444846', .62), aluminum: physical('#b9c3c2', .24, .82, { clearcoat: .54, clearcoatRoughness: .14, envMapIntensity: 1.22 }),
  aluminumDark: physical('#48575d', .31, .82), steel: physical('#536269', .37, .76), rubber: physical('#11191d', .85),
  cell: physical('#ffffff', .23, .30, { map: null, clearcoat: .92, clearcoatRoughness: .09, envMapIntensity: 1.10 }),
  glass: physical('#7595a0', .09, .12, { transparent: true, opacity: .065, clearcoat: 1, clearcoatRoughness: .045, side: THREE.DoubleSide, depthWrite: false, envMapIntensity: 1.65 }),
  window: physical('#527282', .17, .10, { clearcoat: .85, transparent: true, opacity: .72, envMapIntensity: 1.10 }),
  wood: physical('#77513a', .69), copper: physical('#b87443', .29, .84), black: physical('#10161a', .55, .35),
  concrete: physical('#898d83', .88), grass: physical('#45634a', .93), asphalt: physical('#394348', .84),
  atom: physical('#8dc2c8', .23, .18, { clearcoat: .72, clearcoatRoughness: .10, emissive: '#0c2730', emissiveIntensity: .16 }),
  bond: physical('#587784', .34, .24, { emissive: '#0c2430', emissiveIntensity: .12 }),
  dopant: physical('#dc956a', .25, .18, { emissive: '#471a10', emissiveIntensity: .35 }),
  electron: physical('#60e2f2', .14, .1, { emissive: '#08a3c1', emissiveIntensity: 2.2, toneMapped: false }),
  hole: physical('#ff83a7', .16, 0, { emissive: '#dc356c', emissiveIntensity: 2.0, transparent: true, opacity: .88, toneMapped: false }),
  line: new THREE.MeshBasicMaterial({ color: '#aeb9b6', transparent: true, opacity: .38 }),
  energyCyan: new THREE.MeshStandardMaterial({ color: '#b7faff', emissive: '#21c3d4', emissiveIntensity: 2.4, roughness: .25, toneMapped: false }),
  energyAmber: new THREE.MeshStandardMaterial({ color: '#ffe6ae', emissive: '#ff9c35', emissiveIntensity: 2.5, roughness: .24, toneMapped: false }),
  energyBlue: new THREE.MeshStandardMaterial({ color: '#adcfff', emissive: '#3789ef', emissiveIntensity: 2.2, roughness: .24, toneMapped: false }),
  energyGreen: new THREE.MeshStandardMaterial({ color: '#c8ffbd', emissive: '#44db72', emissiveIntensity: 2.2, roughness: .24, toneMapped: false }),
  energyRed: new THREE.MeshStandardMaterial({ color: '#ffb0a8', emissive: '#ff3c34', emissiveIntensity: 2.5, roughness: .22, toneMapped: false }),
  labelWhite: physical('#f2ead5', .5),
};
const sharedGeometry = new Set();
const sharedMaterials = new Set(Object.values(mat));

function makeCellTexture() {
  const c = document.createElement('canvas'); c.width = 768; c.height = 512;
  const x = c.getContext('2d');
  const bg = x.createLinearGradient(0, 0, 768, 512); bg.addColorStop(0, '#132a3a'); bg.addColorStop(.48, '#081a29'); bg.addColorStop(1, '#1b3440');
  x.fillStyle = bg; x.fillRect(0, 0, c.width, c.height);
  const cols = 6, rows = 10, cw = c.width / cols, ch = c.height / rows;
  for (let r = 0; r < rows; r++) for (let col = 0; col < cols; col++) {
    const px = col * cw + 3, py = r * ch + 3;
    const shade = x.createLinearGradient(px, py, px + cw, py + ch);
    shade.addColorStop(0, (r + col) % 2 ? '#244457' : '#172f41'); shade.addColorStop(1, '#071522');
    x.fillStyle = shade; x.fillRect(px, py, cw - 6, ch - 6);
    x.strokeStyle = 'rgba(151,197,207,.17)'; x.lineWidth = 1.4; x.strokeRect(px + 2, py + 2, cw - 10, ch - 10);
    x.strokeStyle = 'rgba(197,230,225,.36)'; x.lineWidth = 1.6;
    for (let k = 1; k <= 3; k++) { const bx = px + cw * k / 4; x.beginPath(); x.moveTo(bx, py + 5); x.lineTo(bx, py + ch - 8); x.stroke(); }
    x.strokeStyle = 'rgba(202,224,215,.25)'; x.lineWidth = 2; x.beginPath(); x.moveTo(px + 6, py + ch * .52); x.lineTo(px + cw - 8, py + ch * .52); x.stroke();
  }
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; tex.needsUpdate = true;
  sharedMaterials.add(mat.cell); sharedMaterials.add(mat.glass);
  mat.cell.map = tex; mat.cell.needsUpdate = true;
  return tex;
}
makeCellTexture();
function makeSidingTexture() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const x = c.getContext('2d'); x.fillStyle = '#f5f4ef'; x.fillRect(0, 0, c.width, c.height);
  const rowH = 512 / 14;
  for (let i = 0; i < 14; i++) {
    const y = i * rowH;
    x.fillStyle = i % 2 ? '#eeeDE8' : '#faf8f2'; x.fillRect(0, y + 2, 512, rowH - 3);
    x.fillStyle = 'rgba(111,105,91,.18)'; x.fillRect(0, y, 512, 2);
    x.fillStyle = 'rgba(255,255,255,.50)'; x.fillRect(0, y + 3, 512, 2);
    for (let g = 0; g < 8; g++) {
      const yy = y + 8 + g * 4 + (i % 3);
      x.fillStyle = `rgba(127,117,97,${.012 + (g % 3) * .006})`; x.fillRect(0, yy, 512, 1);
    }
  }
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; tex.needsUpdate = true;
  mat.wall.map = tex; mat.wallLight.map = tex; mat.siding.map = tex;
  mat.wall.needsUpdate = true; mat.wallLight.needsUpdate = true; mat.siding.needsUpdate = true;
  return tex;
}
makeSidingTexture();
function screenTexture(lines, bg = '#08161c', fg = '#b9f0df') {
  const c = document.createElement('canvas'); c.width = 512; c.height = 256;
  const x = c.getContext('2d'); const g = x.createLinearGradient(0, 0, 512, 256); g.addColorStop(0, bg); g.addColorStop(1, '#17262a');
  x.fillStyle = g; x.fillRect(0, 0, 512, 256); x.strokeStyle = 'rgba(180,220,212,.22)'; x.lineWidth = 5; x.strokeRect(8, 8, 496, 240);
  x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.font = '700 62px system-ui, sans-serif'; x.fillText(lines[0] || '', 256, lines.length > 1 ? 94 : 130);
  if (lines[1]) { x.font = '600 28px system-ui, sans-serif'; x.fillStyle = 'rgba(216,239,226,.78)'; x.fillText(lines[1], 256, 178); }
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.needsUpdate = true;
  return tex;
}
function addScreen(parent, w, h, text, pos, options = {}) {
  const texture = screenTexture(Array.isArray(text) ? text : [text], options.bg, options.fg);
  const material = new THREE.MeshBasicMaterial({ map: texture, toneMapped: false });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), material);
  mesh.position.set(...pos); parent.add(mesh); return mesh;
}

const V = (p) => Array.isArray(p) ? new THREE.Vector3(p[0], p[1], p[2]) : p.clone();
function box(parent, size, material, pos = [0, 0, 0], rot = [0, 0, 0], opts = {}) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(size[0], size[1], size[2]), material);
  m.position.set(...pos); m.rotation.set(...rot); m.castShadow = opts.castShadow ?? true; m.receiveShadow = opts.receiveShadow ?? true;
  parent.add(m); return m;
}
function sphere(parent, radius, material, pos = [0, 0, 0], scale = [1, 1, 1], segments = 24) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(radius, segments, Math.max(12, Math.round(segments * .66))), material);
  m.position.set(...pos); m.scale.set(...scale); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m;
}
function cylinder(parent, rTop, rBottom, height, material, pos = [0, 0, 0], rot = [0, 0, 0], segments = 20) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBottom, height, segments, 1), material);
  m.position.set(...pos); m.rotation.set(...rot); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m;
}
function torus(parent, radius, tube, material, pos = [0, 0, 0], rot = [0, 0, 0], segments = 48) {
  const m = new THREE.Mesh(new THREE.TorusGeometry(radius, tube, 10, segments), material);
  m.position.set(...pos); m.rotation.set(...rot); m.castShadow = true; parent.add(m); return m;
}
function tube(parent, points, radius, material, segments = 64, opts = {}) {
  const curve = points instanceof THREE.Curve ? points : new THREE.CatmullRomCurve3(points.map(V));
  const m = new THREE.Mesh(new THREE.TubeGeometry(curve, segments, radius, opts.radialSegments || 8, false), material);
  m.castShadow = opts.castShadow ?? false; m.receiveShadow = true; parent.add(m); return m;
}
function rodBetween(parent, a, b, radius, material) {
  const A = V(a), B = V(b), d = B.clone().sub(A);
  const m = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, d.length(), 8, 1), material);
  m.position.copy(A).add(B).multiplyScalar(.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  m.castShadow = true; m.receiveShadow = true; parent.add(m); return m;
}
function addFlow(parent, points, material, count = 5, radius = .075, speed = .22) {
  const curve = points instanceof THREE.Curve ? points : new THREE.CatmullRomCurve3(points.map(V));
  tube(parent, curve, radius * .30, material, 100, { radialSegments: 7 });
  const beads = Array.from({ length: count }, (_, i) => sphere(parent, radius, material, [0, 0, 0], [1, 1, 1], 14));
  return (t) => beads.forEach((b, i) => b.position.copy(curve.getPoint((t * speed + i / count) % 1)));
}
function arrow(parent, from, to, material, radius = .10) {
  const a = V(from), b = V(to), dir = b.clone().sub(a).normalize();
  tube(parent, [a, b], radius * .28, material, 18, { radialSegments: 6 });
  const cone = new THREE.Mesh(new THREE.ConeGeometry(radius, radius * 2.6, 16), material);
  cone.position.copy(b); cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir); parent.add(cone); return cone;
}
function ground(parent, color = mat.grass, size = 120) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), color);
  m.rotation.x = -Math.PI / 2; m.position.y = -.06; m.receiveShadow = true; parent.add(m); return m;
}
function setMood(name) {
  const night = name === 'night' || name === 'blackout';
  const sunsetMood = name === 'sunset';
  const lab = name === 'lab';
  const palette = lab
    ? ['#081422', '#172b3a', '#0b1824']
    : night
      ? ['#071326', '#0d1e30', '#09141e']
      : ['#58a9d4', '#f6d5aa', '#91a584'];
  skyMaterial.uniforms.uTop.value.set(palette[0]);
  skyMaterial.uniforms.uHorizon.value.set(palette[1]);
  skyMaterial.uniforms.uGround.value.set(palette[2]);
  skyMaterial.uniforms.uNight.value = night ? 1 : 0;
  skyMaterial.uniforms.uSunset.value = sunsetMood ? 1 : 0;
  skyMaterial.uniforms.uLab.value = lab ? 1 : 0;
  sun.intensity = night ? .06 : lab ? .40 : sunsetMood ? 1.72 : 3.20;
  sun.visible = !night;
  hemi.intensity = night ? .40 : lab ? .64 : sunsetMood ? .88 : 1.42;
  fillLight.intensity = night ? .24 : lab ? .55 : .72;
  rimLight.intensity = night ? .14 : sunsetMood ? .72 : .48;
  if (activeBloom) activeBloom.strength = night ? .46 : lab ? .34 : .21;
}

function cameraShot(from, to, lookFrom, lookTo, fov = 42, sway = [0, 0, 0], roll = 0) {
  const p0 = V(from), p1 = V(to), t0 = V(lookFrom), t1 = V(lookTo);
  return (u) => {
    const e = u * u * (3 - 2 * u);
    const pos = p0.clone().lerp(p1, e);
    pos.x += sway[0] * Math.sin(u * Math.PI);
    pos.y += sway[1] * Math.sin(u * Math.PI * 1.4);
    pos.z += sway[2] * Math.sin(u * Math.PI);
    camera.position.copy(pos); camera.lookAt(t0.clone().lerp(t1, e));
    camera.fov = fov + Math.sin(u * Math.PI) * roll; camera.updateProjectionMatrix();
  };
}
function makeRoot() { return new THREE.Group(); }
function gableGeometry(w, h) {
  const sh = new THREE.Shape(); sh.moveTo(-w / 2, 0); sh.lineTo(0, h); sh.lineTo(w / 2, 0); sh.lineTo(-w / 2, 0);
  return new THREE.ShapeGeometry(sh, 12);
}

function createTileArray(parent, slope, rows = 11, columns = 33) {
  const geom = new THREE.CylinderGeometry(.142, .142, .37, 12, 1, false, 0, Math.PI);
  sharedGeometry.add(geom);
  const inst = new THREE.InstancedMesh(geom, mat.tile, rows * columns);
  inst.castShadow = true; inst.receiveShadow = true; inst.frustumCulled = false;
  const transform = new THREE.Object3D();
  const colors = ['#9a5b43', '#a9664a', '#874b3c', '#b47655', '#8d503e'].map(c => new THREE.Color(c));
  let n = 0;
  for (let r = 0; r < rows; r++) for (let c = 0; c < columns; c++) {
    const stagger = r % 2 ? .145 : 0;
    transform.position.set(-4.67 + c * .29 + stagger, -.20 - r * .30, .19 + ((r + c) % 3) * .001);
    transform.rotation.set(0, 0, 0); transform.scale.set(1, 1, 1); transform.updateMatrix(); inst.setMatrixAt(n, transform.matrix);
    const color = colors[(r * 11 + c * 7 + (c % 5)) % colors.length].clone().multiplyScalar(.90 + ((r * 3 + c) % 7) * .025);
    inst.setColorAt(n, color); n++;
  }
  inst.instanceMatrix.needsUpdate = true; if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
  slope.add(inst); return inst;
}

function addPanel(parent, width = 1.52, height = .94) {
  const group = new THREE.Group(); parent.add(group);
  box(group, [width, height, .075], mat.rubber, [0, 0, 0]);
  const faceW = width - .105, faceH = height - .105;
  const face = new THREE.Mesh(new THREE.PlaneGeometry(faceW, faceH), mat.cell);
  face.position.z = .041; face.castShadow = false; face.receiveShadow = true; group.add(face);
  const rail = .052;
  box(group, [width, rail, .095], mat.aluminum, [0, height / 2 - rail / 2, .014]);
  box(group, [width, rail, .095], mat.aluminum, [0, -height / 2 + rail / 2, .014]);
  box(group, [rail, height - rail * 2, .095], mat.aluminum, [-width / 2 + rail / 2, 0, .014]);
  box(group, [rail, height - rail * 2, .095], mat.aluminum, [width / 2 - rail / 2, 0, .014]);
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(faceW, faceH), mat.glass);
  glass.position.z = .057; glass.renderOrder = 3; group.add(glass);
  for (const x of [-width / 2 + .16, width / 2 - .16]) for (const y of [-height / 2 + .10, height / 2 - .10]) {
    const bolt = cylinder(group, .018, .018, .010, mat.aluminumDark, [x, y, .067], [Math.PI / 2, 0, 0], 10);
  }
  box(group, [.34, .13, .085], mat.rubber, [0, -height / 2 - .012, -.055]);
  for (const s of [-1, 1]) tube(group, [[s * .09, -height / 2 - .06, -.07], [s * .12, -height / 2 - .18, -.12], [s * .19, -height / 2 - .24, -.11]], .016, mat.rubber, 16, { radialSegments: 7 });
  return group;
}

function addRoofSlope(parent, withPanels = true, tileRows = 11) {
  const roof = new THREE.Group(); roof.position.set(0, 4.42, 0); roof.rotation.x = -1.01; parent.add(roof);
  box(roof, [9.8, 3.40, .20], mat.roofDeck, [0, -1.67, 0]);
  createTileArray(roof, roof, tileRows, 33);
  box(roof, [10.12, .19, .31], mat.trim, [0, -3.31, .015]);
  const gutter = cylinder(roof, .075, .075, 10.25, mat.aluminumDark, [0, -3.40, .20], [0, 0, Math.PI / 2], 16);
  // fascia/ridge details and standing seams are restrained, so the modules remain the hero.
  cylinder(roof, .12, .12, 10.0, mat.tile, [0, .02, .12], [0, 0, Math.PI / 2], 16);
  if (withPanels) {
    const array = new THREE.Group(); array.position.set(0, -1.50, .31); roof.add(array);
    const w = 1.52, h = .94, gapX = .10, gapY = .10;
    for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) {
      const p = addPanel(array, w, h); p.position.set((c - 1) * (w + gapX), (0.5 - r) * (h + gapY), .08);
    }
    for (const y of [-.57, .57]) {
      box(array, [5.08, .072, .11], mat.steel, [0, y, .095]);
      for (const x of [-2.35, -1.55, -.75, .75, 1.55, 2.35]) {
        box(array, [.074, .11, .12], mat.aluminum, [x, y, .15]);
        cylinder(array, .021, .021, .018, mat.aluminumDark, [x, y, .222], [Math.PI / 2, 0, 0], 10);
      }
    }
  }
  return roof;
}
function addTree(parent, x, z, scale = 1, kind = 'broadleaf') {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(scale); parent.add(g);
  cylinder(g, .18, .32, 2.1, mat.wood, [0, 1.02, 0], [0, 0, 0], 12);
  const leafMat = kind === 'pine' ? physical('#356949', .86) : physical('#54805a', .91);
  if (kind === 'pine') {
    for (let i = 0; i < 4; i++) {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(1.05 - i * .16, 1.5, 12), leafMat);
      cone.position.set(0, 2.3 + i * .52, 0); cone.castShadow = true; g.add(cone);
    }
  } else {
    for (const [dx, dy, dz, r] of [[0, 2.5, 0, .92], [-.54, 2.35, .12, .63], [.49, 2.46, -.12, .67], [0, 3.06, .08, .62]]) {
      const crown = sphere(g, r, leafMat, [dx, dy, dz], [1.08, .95, 1.02], 18); crown.castShadow = true;
    }
  }
  return g;
}
function addWindow(parent, x, y, z, width = 1.25, height = 1.08, emissive = false) {
  const frameG = new THREE.Group(); frameG.position.set(x, y, z); parent.add(frameG);
  box(frameG, [width, height, .10], mat.trim, [0, 0, 0]);
  const paneMat = emissive ? physical('#253840', .22, .06, { emissive: '#eab76e', emissiveIntensity: .13 }) : mat.window;
  box(frameG, [width - .12, height - .12, .045], paneMat, [0, 0, .058]);
  box(frameG, [.045, height - .06, .06], mat.trim, [0, 0, .09]);
  box(frameG, [width - .06, .045, .06], mat.trim, [0, 0, .09]);
  box(frameG, [width + .12, .08, .18], mat.trim, [0, -height / 2 - .05, .04]);
  return frameG;
}
function makeHouse(parent, options = {}) {
  const g = new THREE.Group(); parent.add(g);
  const night = !!options.night, panels = options.panels !== false;
  ground(g, options.groundMaterial || mat.grass, options.groundSize || 80);
  box(g, [9.0, 2.62, 5.55], mat.wall, [0, 1.31, 0]);
  // Gable ends live at the short sides; the solar-facing facade remains a clean rectangle.
  const leftGable = new THREE.Mesh(gableGeometry(5.55, 1.86), mat.wallLight); leftGable.position.set(-4.51, 2.61, 0); leftGable.rotation.y = -Math.PI / 2; leftGable.castShadow = true; g.add(leftGable);
  const rightGable = new THREE.Mesh(gableGeometry(5.55, 1.86), mat.wallLight); rightGable.position.set(4.51, 2.61, 0); rightGable.rotation.y = Math.PI / 2; rightGable.castShadow = true; g.add(rightGable);
  // Shallow siding courses, corner boards and a stone plinth give the facade scale.
  box(g, [9.18, .28, 5.68], mat.concrete, [0, .18, 0]);
  for (let y = .47; y < 2.55; y += .30) box(g, [8.98, .025, .028], mat.wallLight, [0, y, 2.79], [0, 0, 0], { castShadow: false });
  box(g, [.16, 2.5, .14], mat.trim, [-4.43, 1.33, 2.82]); box(g, [.16, 2.5, .14], mat.trim, [4.43, 1.33, 2.82]);
  addWindow(g, -2.72, 1.55, 2.84, 1.30, 1.16, night); addWindow(g, 2.66, 1.55, 2.84, 1.30, 1.16, night);
  box(g, [1.06, 2.12, .14], mat.wood, [0, 1.25, 2.87]);
  box(g, [.84, 1.66, .055], physical('#775b44', .64), [0, 1.29, 2.96]);
  const knob = sphere(g, .055, mat.aluminum, [.36, 1.24, 3.03], [1, 1, .55], 12);
  box(g, [2.0, .16, 1.18], mat.wood, [0, 2.48, 3.30]);
  for (const x of [-.78, .78]) box(g, [.12, 2.25, .13], mat.trim, [x, 1.18, 3.43]);
  // A modest chimney sits on the rear pitch; the solar-facing roof stays uncluttered.
  const chimney = box(g, [.72, 1.28, .72], mat.wallLight, [3.35, 4.2, -.65]);
  box(g, [.91, .12, .86], mat.concrete, [3.35, 4.88, -.65]);
  const frontRoof = addRoofSlope(g, panels);
  const rearRoof = new THREE.Group(); rearRoof.position.set(0, 4.42, 0); rearRoof.rotation.x = 1.01; g.add(rearRoof);
  box(rearRoof, [9.8, 3.40, .20], mat.roofDeck, [0, -1.67, 0]);
  // A smaller tiled field on the back pitch catches the edge light in wide shots.
  const backTiles = new THREE.InstancedMesh(new THREE.CylinderGeometry(.142, .142, .37, 10, 1, false, 0, Math.PI), mat.tile, 9 * 33);
  const tmp = new THREE.Object3D(); let idx = 0;
  for (let r = 0; r < 9; r++) for (let c = 0; c < 33; c++) {
    tmp.position.set(-4.67 + c * .29 + (r % 2 ? .145 : 0), -.2 - r * .30, .19); tmp.updateMatrix(); backTiles.setMatrixAt(idx, tmp.matrix);
    backTiles.setColorAt(idx, new THREE.Color(['#8b513f', '#a06148', '#764638'][idx % 3])); idx++;
  }
  backTiles.castShadow = true; backTiles.receiveShadow = true; rearRoof.add(backTiles);
  box(g, [9.45, .14, .18], mat.trim, [0, 2.69, 0]);
  // Gutters and downspouts.
  cylinder(g, .075, .075, 9.95, mat.aluminum, [0, 2.64, 2.96], [0, 0, Math.PI / 2], 16);
  tube(g, [[4.7, 2.64, 2.98], [4.75, .42, 3.02], [4.62, .27, 3.05], [4.62, .08, 3.05]], .045, mat.aluminum, 24);
  // Walkway and low planting.
  box(g, [1.5, .045, 5.3], mat.concrete, [0, .02, 5.2]);
  box(g, [2.35, .045, 1.0], mat.concrete, [0, .025, 3.8]);
  for (let i = 0; i < 7; i++) {
    const shrub = sphere(g, .46, physical(i % 2 ? '#4b704c' : '#637d52', .91), [-4.4 + i * 1.45, .46, 3.9], [1.3, .77, .72], 14);
    shrub.castShadow = true;
  }
  addTree(g, -6.7, 1.0, 1.05); addTree(g, 6.6, -1.3, 1.14, 'pine');
  return { group: g, roof: frontRoof, panels: panels ? frontRoof.children.find(c => c.type === 'Group' && c.children.length > 10) : null };
}

function makePole(parent, x, z, height = 7.3) {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  cylinder(g, .13, .23, height, mat.wood, [0, height / 2, 0], [0, 0, 0], 14);
  box(g, [2.65, .14, .18], mat.wood, [0, height - .48, 0]);
  for (const dx of [-1.08, -.37, .37, 1.08]) {
    cylinder(g, .10, .10, .29, mat.aluminum, [dx, height - .25, 0], [0, 0, 0], 12);
    sphere(g, .105, mat.aluminum, [dx, height - .07, 0], [1, .42, 1], 12);
  }
  // Distribution transformer: ribbed steel can, bushings and a small nameplate.
  cylinder(g, .48, .51, 1.48, mat.aluminumDark, [.68, height - 1.55, .20], [0, 0, 0], 20);
  for (let i = 0; i < 6; i++) cylinder(g, .57, .57, .055, mat.aluminum, [.68, height - 2.12 + i * .22, .20], [0, 0, 0], 20);
  for (const dx of [.39, .92]) cylinder(g, .08, .11, .28, mat.rubber, [.68 + dx - .68, height - .66, .20], [0, 0, 0], 12);
  box(g, [.22, .14, .04], mat.aluminum, [.65, height - 1.34, .72]);
  const top = [x, height - .28, z];
  return { group: g, top, low: [x, 4.4, z] };
}
function makeMeter(parent, pos = [0, 0, 0], scale = 1, variant = 'bidirectional') {
  const g = new THREE.Group(); g.position.set(...pos); g.scale.setScalar(scale); parent.add(g);
  box(g, [.96, 1.16, .16], mat.aluminumDark, [0, .58, 0]);
  const body = new THREE.Mesh(new THREE.CylinderGeometry(.37, .39, .20, 40), mat.aluminum);
  body.rotation.x = Math.PI / 2; body.position.set(0, .65, .14); body.castShadow = true; g.add(body);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(.31, 28, 18, 0, Math.PI * 2, 0, Math.PI / 2), mat.glass);
  dome.rotation.x = Math.PI / 2; dome.position.set(0, .65, .23); g.add(dome);
  box(g, [.65, .25, .055], mat.black, [0, .57, .275], [0, 0, 0], { castShadow: false });
  addScreen(g, .57, .20, variant === 'export' ? ['kWh', 'IN  ·  OUT'] : ['kWh', 'MEDIDOR'], [0, .57, .307], { bg: '#07151b', fg: '#c2f3db' });
  for (const x of [-.21, .21]) cylinder(g, .06, .06, .10, mat.copper, [x, .20, .12], [Math.PI / 2, 0, 0], 12);
  box(g, [.62, .10, .12], mat.aluminum, [0, 1.13, .03]);
  return g;
}
function makeInverter(parent, pos = [0, 0, 0], scale = 1, screen = ['ON-GRID', 'CC  →  CA']) {
  const g = new THREE.Group(); g.position.set(...pos); g.scale.setScalar(scale); parent.add(g);
  const shell = box(g, [1.28, 1.78, .38], mat.aluminumDark, [0, .94, 0]);
  box(g, [1.16, 1.55, .16], physical('#c8d0ce', .34, .64), [0, .98, .215]);
  box(g, [.88, .48, .075], mat.black, [0, 1.35, .315]);
  addScreen(g, .76, .36, screen, [0, 1.35, .36], { bg: '#07151c', fg: '#b5efcf' });
  for (let i = 0; i < 8; i++) box(g, [.78, .026, .075], mat.aluminumDark, [0, .82 - i * .095, .32]);
  for (const x of [-.40, 0, .40]) {
    cylinder(g, .065, .065, .10, mat.rubber, [x, .12, .10], [0, 0, 0], 14);
    sphere(g, .028, x < 0 ? mat.energyBlue : mat.energyGreen, [x, .09, .19], [1, .55, 1], 12);
  }
  box(g, [.14, .08, .075], mat.aluminum, [.46, 1.66, .32]);
  const fins = [];
  for (let i = 0; i < 9; i++) fins.push(box(g, [.085, .035, .48], mat.aluminumDark, [.67, .22 + i * .17, -.02]));
  box(g, [1.45, .12, .12], mat.aluminumDark, [0, 1.88, 0]);
  return { group: g, fins };
}
function makeCrystal(parent, options = {}) {
  // Silicon diamond-cubic lattice: an FCC lattice with a two-atom basis.
  const [nx, ny, nz] = options.cells || [2, 2, 2];
  const a = options.spacing || 1.48;
  const group = new THREE.Group(); group.position.set(...(options.pos || [0, 0, 0])); group.scale.setScalar(options.scale || 1); parent.add(group);
  const fcc = [[0, 0, 0], [0, .5, .5], [.5, 0, .5], [.5, .5, 0]];
  const basis = [[0, 0, 0], [.25, .25, .25]];
  const raw = new Map();
  for (let z = 0; z < nz; z++) for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) {
    for (const f of fcc) for (const b of basis) {
      const p = new THREE.Vector3((x + f[0] + b[0]) * a, (y + f[1] + b[1]) * a, (z + f[2] + b[2]) * a);
      raw.set(`${p.x.toFixed(4)},${p.y.toFixed(4)},${p.z.toFixed(4)}`, p);
    }
  }
  const points = [...raw.values()];
  const bounds = new THREE.Box3().setFromPoints(points); const center = bounds.getCenter(new THREE.Vector3());
  const atoms = points.map((p, i) => ({ i, p: p.sub(center) }));
  const nearestBond = a * Math.sqrt(3) / 4;
  for (let i = 0; i < atoms.length; i++) for (let j = i + 1; j < atoms.length; j++) {
    const d = atoms[i].p.distanceTo(atoms[j].p);
    if (d > nearestBond * .985 && d < nearestBond * 1.015) rodBetween(group, atoms[i].p, atoms[j].p, .021, mat.bond);
  }
  for (const atom of atoms) sphere(group, .12, mat.atom, atom.p.toArray(), [1, 1, 1], 20);
  return { group, atoms, nearestBond };
}
function makeBulb(parent, pos = [0, 0, 0], lit = true, scale = 1) {
  const g = new THREE.Group(); g.position.set(...pos); g.scale.setScalar(scale); parent.add(g);
  const glassMat = physical(lit ? '#fff4c8' : '#657178', .16, .05, { transparent: true, opacity: .48, emissive: lit ? '#ffc75f' : '#000000', emissiveIntensity: lit ? 1.15 : 0, clearcoat: 1, toneMapped: false });
  sphere(g, .36, glassMat, [0, .32, 0], [1, 1.08, 1], 24);
  cylinder(g, .16, .21, .34, mat.aluminumDark, [0, -.06, 0], [0, 0, 0], 18);
  for (let i = 0; i < 4; i++) cylinder(g, .22, .22, .035, mat.aluminum, [0, -.14 - i * .065, 0], [0, 0, 0], 20);
  const stem = cylinder(g, .055, .055, .34, mat.aluminum, [0, .20, 0], [0, 0, 0], 12);
  const filament = tube(g, [[-.12, .16, 0], [-.10, .43, 0], [0, .52, 0], [.10, .43, 0], [.12, .16, 0]], .018, lit ? mat.energyAmber : mat.aluminumDark, 24);
  const glow = new THREE.PointLight(0xffc76c, lit ? 2.0 : 0, 3.5); glow.position.set(0, .34, .2); g.add(glow);
  return { group: g, glow, glassMat };
}
function addPoleWire(parent, from, to, color = mat.copper, sag = .42) {
  const a = V(from), b = V(to), mid = a.clone().add(b).multiplyScalar(.5); mid.y -= sag;
  return new THREE.CatmullRomCurve3([a, mid, b]);
}
function addDistantTown(parent, count = 8) {
  for (let i = 0; i < count; i++) {
    const x = -18 + i * 5.2, z = -12 - (i % 3) * 3, h = 2.6 + (i * 7 % 4) * .6;
    box(parent, [4.3, h, 3.2], physical(i % 2 ? '#899084' : '#a39783', .78), [x, h / 2, z]);
    const roofGeometry = new THREE.ConeGeometry(2.82, 1.40, 4); const roof = new THREE.Mesh(roofGeometry, mat.shingle);
    roof.rotation.y = Math.PI / 4; roof.position.set(x, h + .68, z); roof.castShadow = true; roof.receiveShadow = true; parent.add(roof);
    box(parent, [.12, 1.0, .12], mat.aluminumDark, [x + 1.25, h + .48, z - .2]);
    for (const dx of [-1, 1]) addWindow(parent, x + dx, h * .58, z + 1.63, .58, .72, false);
  }
}
function addSunDisk(parent, pos = [-12, 15, -30]) {
  sphere(parent, 1.1, new THREE.MeshBasicMaterial({ color: '#fff1ce', toneMapped: false }), pos, [1, 1, .25], 24);
}
function screenLabel(parent, text, pos, width = 1.8, height = .36, color = mat.labelWhite) {
  // Discreet physical-looking plaques avoid oversized infographic cards.
  box(parent, [width, height, .035], mat.black, pos);
  return addScreen(parent, width - .12, height - .08, [text], [pos[0], pos[1], pos[2] + .025], { bg: '#111d20', fg: '#dce9d9' });
}

function rooftop() {
  const root = makeRoot(); addDistantTown(root, 4); addSunDisk(root);
  for (let i = 0; i < 7; i++) addTree(root, -17 + i * 5.8, -18 - (i % 2) * 2, 1.65, i % 2 ? 'pine' : 'broadleaf');
  const home = makeHouse(root);
  const pole = makePole(root, 8.4, -1.2, 8.0);
  const wire = addPoleWire(root, [8.4, 7.4, -1.2], [3.6, 5.8, -1.0], mat.aluminumDark, .36); tube(root, wire, .035, mat.aluminumDark, 72);
  return { root, mood: 'day', tag: 'TELHADO · MÓDULOS FOTOVOLTAICOS', shot: cameraShot([13, 11.4, 18], [9.5, 8.2, 13.7], [0, 2.6, .4], [0, 2.95, 1.05], 42, [.22, .08, -.14]), update: (u, t) => {} };
}
function exportQuestion() {
  const root = makeRoot(); const home = makeHouse(root); home.group.scale.setScalar(.78); home.group.position.set(-2.15, 0, -1.0);
  const meter = makeMeter(root, [4.2, 1.6, 2.85], .9, 'export');
  const pole = makePole(root, 7.8, -.3, 6.6);
  const pathA = addPoleWire(root, [-.55, 3.0, 2.65], [4.15, 2.2, 2.85], mat.energyAmber, .20);
  const pathB = addPoleWire(root, [4.2, 2.0, 2.95], [7.8, 5.8, -.3], mat.energyCyan, .30);
  const go = addFlow(root, pathA, mat.energyAmber, 4, .07, .19); const out = addFlow(root, pathB, mat.energyCyan, 5, .075, .25);
  return { root, mood: 'day', tag: 'EXCEDENTE · MEDIÇÃO BIDIRECIONAL', shot: cameraShot([7.3, 6.4, 10.4], [5.2, 4.7, 7.0], [1.7, 2.0, 1.0], [3.3, 1.9, 1.8], 38, [.15, .08, 0]), update: (u, t) => { go(t); out(t); } };
}
function moduleMacro() {
  const root = makeRoot();
  const p = addPanel(root, 4.8, 2.9); p.position.set(0, 0, 0); p.rotation.set(-.20, -.20, -.04);
  box(root, [5.15, .08, .13], mat.aluminumDark, [0, -1.50, -.16]);
  box(root, [.17, 2.95, .11], mat.aluminum, [-2.47, 0, -.12]);
  for (let i = 0; i < 5; i++) {
    const cell = box(root, [.18, .12, .05], mat.aluminum, [-2.1 + i * 1.05, 1.60, .04]);
  }
  // Hairline reflection sweeps across the low-iron front glass as the camera tracks.
  const reflection = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 2.72), new THREE.MeshBasicMaterial({ color: '#d7f4ee', transparent: true, opacity: .20, side: THREE.DoubleSide, depthWrite: false }));
  reflection.position.set(-1.45, 0, .085); reflection.rotation.z = .08; reflection.renderOrder = 4; root.add(reflection);
  return { root, mood: 'day', tag: 'SILÍCIO · GRADE DE CÉLULAS', shot: cameraShot([3.3, 2.35, 7.2], [.6, 1.18, 5.2], [0, 0, 0], [.15, -.10, 0], 37, [.06, .03, -.08]), update: (u) => { reflection.position.x = -1.85 + u * 3.6; } };
}
function nearestAtom(crystal, target = [0, 0, 0]) {
  const point = V(target); return crystal.atoms.reduce((best, atom) => atom.p.distanceTo(point) < best.p.distanceTo(point) ? atom : best, crystal.atoms[0]);
}
function photons() {
  const root = makeRoot(); const crystal = makeCrystal(root, { cells: [2, 2, 2], spacing: 1.55, pos: [0, 0, 0] });
  const target = nearestAtom(crystal, [-.25, .15, 0]).p.clone();
  const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(-5.5, .2, 1.8), new THREE.Vector3(-3.7, .65, 1.0), new THREE.Vector3(-1.9, .36, .15), target]);
  tube(root, curve, .055, mat.energyAmber, 80); const photon = sphere(root, .19, mat.energyAmber, curve.getPoint(0).toArray(), [1, 1, 1], 18);
  const impact = sphere(root, .28, mat.energyAmber, target.toArray(), [1, 1, 1], 18); impact.scale.setScalar(.01);
  return { root, mood: 'lab', tag: 'FÓTON → TRANSFERÊNCIA DE ENERGIA', shot: cameraShot([7.3, 4.4, 9.5], [4.4, 2.6, 7.1], [0, 0, 0], [-.4, .1, 0], 40, [.14, .08, 0]), update: (u) => { const q = Math.min(1, u * 1.35); photon.position.copy(curve.getPoint(q)); photon.scale.setScalar(.90 + .12 * Math.sin(u * 9)); impact.scale.setScalar(Math.max(.01, Math.sin(Math.max(0, u - .62) * Math.PI * 2) * .55)); } };
}
function electronRelease() {
  const root = makeRoot(); const crystal = makeCrystal(root, { cells: [2, 2, 2], spacing: 1.48, pos: [0, 0, 0] });
  const origin = nearestAtom(crystal, [-.35, .25, 0]).p.clone();
  const end = origin.clone().add(new THREE.Vector3(2.15, .92, 1.75));
  const path = new THREE.CatmullRomCurve3([origin, origin.clone().lerp(end, .26).add(new THREE.Vector3(.1, .12, .15)), origin.clone().lerp(end, .66).add(new THREE.Vector3(.18, .06, .1)), end]);
  tube(root, path, .026, mat.energyBlue, 72); const electron = sphere(root, .18, mat.electron, origin.toArray(), [1, 1, 1], 18);
  const ring = torus(root, .31, .032, mat.energyAmber, origin.toArray(), [0, 0, 0], 36);
  return { root, mood: 'lab', tag: 'ELÉTRON · ESTADO EXCITADO', shot: cameraShot([5.6, 4.2, 9], [3.1, 2.2, 6.0], [0, 0, 0], [.35, .25, .2], 39, [.1, .12, 0]), update: (u) => { const q = Math.max(0, Math.min(1, (u - .08) / .84)); electron.position.copy(path.getPoint(q)); electron.scale.setScalar(1 + .18 * Math.sin(u * Math.PI)); ring.rotation.z += .009; } };
}
function holeScene() {
  const root = makeRoot(); const crystal = makeCrystal(root, { cells: [2, 2, 2], spacing: 1.42, pos: [0, 0, 0] });
  const site = nearestAtom(crystal, [0, 0, 0]).p.clone();
  const cavity = sphere(root, .19, mat.hole, site.toArray(), [1, 1, .42], 24);
  const ring = torus(root, .31, .046, mat.hole, [site.x, site.y, site.z + .02]);
  const neighbor = nearestAtom(crystal, site.clone().add(new THREE.Vector3(.6, .6, .6))).p.clone();
  const nearby = sphere(root, .14, mat.electron, neighbor.toArray(), [1, 1, 1], 18);
  const pulse = sphere(root, .42, new THREE.MeshBasicMaterial({ color: '#ff6d9a', transparent: true, opacity: .10, side: THREE.BackSide }), site.toArray(), [1, 1, 1], 20);
  return { root, mood: 'lab', tag: 'LACUNA · ESTADO VAZIO (+)', shot: cameraShot([4.6, 3.2, 7.4], [2.75, 1.82, 5.35], [0, 0, 0], [.25, .25, .05], 36, [.04, .05, 0]), update: (u, t) => { ring.scale.setScalar(.94 + .1 * Math.sin(t * 3.5)); pulse.scale.setScalar(1.0 + .08 * Math.sin(t * 3.5)); nearby.position.lerpVectors(neighbor, site.clone().add(new THREE.Vector3(.75, .65, .28)), u); } };
}
function junctionScene() {
  const root = makeRoot();
  box(root, [3.8, 4.4, .9], physical('#1c4052', .37, .12, { emissive: '#08202a', emissiveIntensity: .22 }), [-2.0, 0, 0]);
  box(root, [3.8, 4.4, .9], physical('#513943', .39, .13, { emissive: '#28131c', emissiveIntensity: .20 }), [2.0, 0, 0]);
  box(root, [.32, 4.62, 1.08], physical('#a88360', .38, .18, { emissive: '#4c2b18', emissiveIntensity: .24 }), [0, 0, 0]);
  // Lattice sites become denser toward the material boundary; this remains a cutaway, not a literal crystal cube.
  for (let x = -3.4; x <= 3.4; x += .72) for (let y = -1.65; y <= 1.65; y += .72) {
    sphere(root, .105, x < -.15 ? mat.energyBlue : mat.energyRed, [x, y, .58], [1, 1, .70], 12);
  }
  for (let y = -1.45; y <= 1.45; y += .72) {
    const from = [-.18, y, 1.0], to = [.18, y, 1.0]; arrow(root, from, to, mat.energyAmber, .075);
  }
  for (const x of [-2.0, 2.0]) {
    for (let i = 0; i < 3; i++) {
      const y = -1.0 + i;
      sphere(root, .16, x < 0 ? mat.energyBlue : mat.energyRed, [x + (x < 0 ? .45 : -.45), y, .78], [1, 1, .6], 14);
    }
  }
  return { root, mood: 'lab', tag: 'JUNÇÃO P–N · CAMPO INTERNO', shot: cameraShot([7.2, 3.8, 9.0], [4.5, 2.6, 7.0], [0, 0, 0], [0, 0, 0], 42, [.14, .08, 0]), update: (u, t) => {} };
}
function makeMultimeter(parent, pos = [0, 0, 0]) {
  const g = new THREE.Group(); g.position.set(...pos); parent.add(g);
  box(g, [1.65, 2.35, .30], physical('#333a3d', .4, .22), [0, 0, 0]);
  box(g, [1.42, 2.14, .15], physical('#f0a321', .42), [0, 0, .19]);
  box(g, [1.12, .62, .09], mat.black, [0, .58, .29]);
  addScreen(g, 1.0, .49, ['V  ·  ΔV', 'MEASURE'], [0, .58, .34], { bg: '#0b201d', fg: '#c6f4d8' });
  cylinder(g, .31, .31, .18, mat.black, [0, -.10, .32], [Math.PI / 2, 0, 0], 28);
  cylinder(g, .20, .20, .12, mat.aluminum, [0, -.10, .42], [Math.PI / 2, 0, 0], 24);
  const pointer = box(g, [.045, .42, .035], mat.energyRed, [0, -.07, .50]); pointer.rotation.z = -.54;
  for (const x of [-.43, .43]) { cylinder(g, .085, .085, .10, mat.black, [x, -1.00, .30], [Math.PI / 2, 0, 0], 12); sphere(g, .04, x < 0 ? mat.energyRed : mat.black, [x, -1.00, .37], [1, 1, .5], 12); }
  tube(g, [[-.43, -1, .32], [-.78, -1.25, 0], [-1.2, -1.28, -.2]], .025, mat.energyRed, 28);
  tube(g, [[.43, -1, .32], [.82, -1.2, -.12], [1.13, -1.28, -.2]], .025, mat.black, 28);
  return { group: g, pointer };
}
function voltageScene() {
  const root = makeRoot();
  // Cutaway semiconductor planes and separated charge rails.
  box(root, [5.8, 2.5, .45], physical('#203c4d', .34, .13), [-1.72, 0, 0]);
  box(root, [5.8, 2.5, .45], physical('#4d3945', .37, .12), [1.72, 0, 0]);
  for (let i = 0; i < 5; i++) {
    sphere(root, .13, mat.energyBlue, [-3.7 + i * .5, .18 + Math.sin(i) * .55, .38], [1, 1, .7], 14);
    sphere(root, .13, mat.energyRed, [1.75 + i * .5, -.2 + Math.cos(i) * .52, .38], [1, 1, .7], 14);
  }
  arrow(root, [-.65, .85, .60], [-2.7, .85, .60], mat.energyBlue, .10);
  arrow(root, [.65, -.85, .60], [2.7, -.85, .60], mat.energyRed, .10);
  const meter = makeMultimeter(root, [0, -1.85, 2.7]);
  return { root, mood: 'lab', tag: 'CARGAS SEPARADAS · DIFERENÇA DE POTENCIAL', shot: cameraShot([7.0, 3.3, 9.5], [4.0, 1.8, 6.7], [0, -.35, .7], [0, -1.0, 1.5], 41, [.08, .06, 0]), update: (u) => { meter.pointer.rotation.z = -.52 + .80 * u; } };
}
function dcCircuit() {
  const root = makeRoot();
  const panel = addPanel(root, 2.6, 1.55); panel.position.set(-2.9, 1.45, 0); panel.rotation.y = .08;
  const lamp = makeBulb(root, [2.75, .35, .1], true, 1.12);
  const switchBase = box(root, [.9, .42, .38], mat.aluminumDark, [0, .18, 0]);
  box(root, [.54, .09, .30], mat.black, [0, .43, .12]);
  const sw = box(root, [.13, .5, .13], mat.aluminum, [0, .67, .12]); sw.rotation.z = -.50;
  const wireA = [[-1.55, 1.95, .05], [-.65, 2.3, .05], [.25, 1.65, .05], [1.65, .68, .05], [2.75, .28, .05]];
  const wireB = [[2.75, .0, .05], [1.8, -1.05, .05], [-.25, -1.15, .05], [-2.65, .85, .05], [-2.9, 1.45, .05]];
  tube(root, wireA, .055, mat.copper, 72); tube(root, wireB, .055, mat.copper, 72);
  const flow1 = addFlow(root, wireA, mat.energyBlue, 7, .070, .31); const flow2 = addFlow(root, wireB, mat.energyBlue, 7, .070, .31);
  const arrow1 = arrow(root, [-1.18, 2.12, .15], [-.48, 2.12, .15], mat.energyBlue, .10);
  return { root, mood: 'lab', tag: 'CIRCUITO FECHADO · CORRENTE CONTÍNUA', shot: cameraShot([6.5, 4.0, 9.5], [4.0, 2.3, 7.4], [0, .45, 0], [.2, .25, 0], 43, [.14, .05, 0]), update: (u, t) => { flow1(t); flow2(t); sw.rotation.z = -.5 + .5 * Math.max(0, (u - .05) / .20); lamp.glow.intensity = 1.3 + .8 * (0.5 + .5 * Math.sin(t * 5)); } };
}
function inverterScene() {
  const root = makeRoot();
  const panel = addPanel(root, 2.15, 1.32); panel.position.set(-3.25, .95, 0); panel.rotation.y = .18;
  const inverter = makeInverter(root, [0, -.65, .25], 1.30);
  // Recessed waveforms: flat DC input on the left; AC output locked to the thin grid reference on the right.
  const dcPath = new THREE.CatmullRomCurve3([new THREE.Vector3(2.0, -.2, .3), new THREE.Vector3(2.7, -.2, .3), new THREE.Vector3(3.4, -.2, .3), new THREE.Vector3(4.2, -.2, .3)]);
  tube(root, dcPath, .038, mat.energyBlue, 70);
  const acPoints = []; const gridPoints = [];
  for (let i = 0; i <= 90; i++) { const x = 2.0 + i / 90 * 3.1; const y = .8 + .55 * Math.sin(i / 90 * Math.PI * 4); acPoints.push(new THREE.Vector3(x, y, .28)); gridPoints.push(new THREE.Vector3(x, .8, .24)); }
  tube(root, new THREE.CatmullRomCurve3(acPoints), .038, mat.energyGreen, 90);
  tube(root, new THREE.CatmullRomCurve3(gridPoints), .017, mat.labelWhite, 90);
  const inWire = addFlow(root, [[-2.15, 1.10, .0], [-1.8, .85, .15], [-1.0, .38, .18]], mat.energyBlue, 4, .07, .25);
  const outWire = addFlow(root, [[.9, -.4, .25], [1.45, .15, .28], [2.0, .6, .3]], mat.energyGreen, 4, .065, .23);
  box(root, [2.8, .025, .04], mat.black, [3.55, -.62, .22]);
  return { root, mood: 'lab', tag: 'INVERSOR · CC → CA · SINCRONIA COM A REDE', shot: cameraShot([6.8, 3.2, 10.0], [4.1, 2.0, 7.4], [0, .0, .1], [.7, .2, .2], 41, [.10, .08, 0]), update: (u, t) => { inWire(t); outWire(t); inverter.fins.forEach((f, i) => { f.material = (Math.floor(t * 4) + i) % 5 === 0 ? mat.aluminum : mat.aluminumDark; }); } };
}
function houseFeed() {
  const root = makeRoot(); addDistantTown(root, 5); const home = makeHouse(root); const pole = makePole(root, 8.6, -1.5, 7.6);
  const meter = makeMeter(root, [4.65, 1.5, 2.93], .72, 'bidirectional');
  const wire = addPoleWire(root, [8.6, 7.2, -1.5], [4.55, 2.15, 2.9], mat.aluminumDark, .4); tube(root, wire, .045, mat.aluminumDark, 70);
  const feed = addFlow(root, [[8.6, 6.9, -1.5], [7.1, 5.4, .05], [5.5, 3.2, 1.85], [4.7, 2.0, 2.9], [2.5, 1.6, 2.9]], mat.energyAmber, 6, .07, .22);
  const lamp = sphere(root, .09, mat.energyAmber, [0, 2.25, 3.02], [1, 1, .5], 12);
  return { root, mood: 'day', tag: 'REDE DA DISTRIBUIDORA → CASA', shot: cameraShot([13.0, 10.0, 16.5], [8.2, 7.0, 12.2], [2.7, 2.0, .8], [1.0, 2.5, 1.5], 41, [.1, .05, -.12]), update: (u, t) => { feed(t); lamp.scale.setScalar(.9 + .12 * Math.sin(t * 3)); } };
}
function exportMeterScene() {
  const root = makeRoot(); const home = makeHouse(root); home.group.scale.setScalar(.72); home.group.position.set(-2.55, 0, -.3);
  const inverter = makeInverter(root, [2.65, .8, 3.0], .72);
  const meter = makeMeter(root, [4.65, 1.2, 3.0], 1.0, 'export');
  const pole = makePole(root, 8.0, -.75, 7.3);
  const household = addFlow(root, [[-1.6, 2.5, 2.1], [1.0, 2.1, 2.4], [2.4, 1.8, 2.7], [3.2, 1.7, 3.0]], mat.energyAmber, 4, .055, .20);
  const surplus = addFlow(root, [[3.25, 1.55, 3.12], [4.55, 1.6, 3.15], [6.0, 2.8, 2.4], [8.0, 6.1, -.75]], mat.energyCyan, 7, .08, .30);
  return { root, mood: 'day', tag: 'EXCEDENTE → MEDIDOR → REDE', shot: cameraShot([10.2, 7.1, 12.2], [6.6, 4.7, 8.2], [2.7, 1.9, 1.2], [4.8, 1.8, 2.3], 39, [.13, .05, 0]), update: (u, t) => { household(t); surplus(t); } };
}
function compensationScene() {
  const root = makeRoot(); const meter = makeMeter(root, [-1.9, .3, 1.0], 1.35, 'export');
  // A generic document communicates a credit/compensation record without inventing tariffs or values.
  const paperMat = physical('#e9e3d1', .8, .0);
  const paper = box(root, [3.35, 4.30, .10], paperMat, [2.15, .2, -.15], [0, 0, -.11]);
  box(root, [2.2, .16, .07], mat.energyBlue, [2.05, 1.65, -.04], [0, 0, -.11]);
  const title = screenTexture(['ENERGIA', 'COMPENSAÇÃO']);
  const docText = new THREE.Mesh(new THREE.PlaneGeometry(2.05, 1.02), new THREE.MeshBasicMaterial({ map: title }));
  docText.position.set(2.05, 1.65, -.005); docText.rotation.z = -.11; root.add(docText);
  for (let i = 0; i < 7; i++) box(root, [2.35 - (i % 3) * .18, .038, .026], physical('#7c857f', .91), [2.02, 1.05 - i * .42, -.04], [0, 0, -.11], { castShadow: false });
  const billRule = box(root, [2.34, .08, .04], mat.aluminumDark, [2.02, -1.5, -.04], [0, 0, -.11]);
  const flow = addFlow(root, [[-.65, .78, 1.48], [.10, .78, 1.2], [.7, .65, .6]], mat.energyGreen, 4, .065, .28);
  return { root, mood: 'day', tag: 'MEDIÇÃO · CRÉDITO CONFORME REGRAS VIGENTES', shot: cameraShot([5.0, 3.3, 8.6], [2.8, 1.7, 6.4], [0, .6, .4], [1.3, .1, .4], 39, [.08, .03, 0]), update: (u, t) => { flow(t); } };
}
function nightImport() {
  const root = makeRoot(); const home = makeHouse(root, { night: true }); const pole = makePole(root, 8.1, -1.0, 7.5);
  const windows = [];
  for (const x of [-2.72, 2.66]) windows.push(sphere(root, .12, mat.energyAmber, [x, 1.55, 3.0], [1.6, 2.2, .35], 14));
  const inbound = addFlow(root, [[8.1, 7.1, -1.0], [7.3, 5.4, .3], [5.8, 3.3, 1.8], [4.4, 2.0, 2.9], [1.9, 1.65, 2.9]], mat.energyBlue, 7, .075, .25);
  // On the array, a faint blue moonlight reflection, no glowing output.
  return { root, mood: 'night', tag: 'NOITE · ENERGIA DA REDE', shot: cameraShot([13.2, 9.2, 16.2], [8.8, 6.5, 11.9], [2.4, 1.8, .6], [1.2, 1.8, 1.8], 42, [.12, .06, -.1]), update: (u, t) => { inbound(t); windows.forEach((w, i) => w.material.emissiveIntensity = 1.4 + .25 * Math.sin(t * 2.3 + i)); } };
}
function gridLinkScene() {
  const root = makeRoot(); ground(root, mat.grass, 100); addDistantTown(root, 12);
  const homes = [];
  for (const [x, z, s] of [[-5, 2, .58], [4.8, 3, .66], [0, -5, .48]]) {
    const h = makeHouse(root, { panels: true }); h.group.scale.setScalar(s); h.group.position.set(x, 0, z); homes.push(h);
  }
  const poles = [makePole(root, -8, -1, 7.3), makePole(root, 0, -1, 7.8), makePole(root, 8, -1, 7.3)];
  const lines = [];
  for (let i = 0; i < poles.length - 1; i++) for (const y of [6.5, 6.9, 7.3]) {
    const curve = addPoleWire(root, [poles[i].top[0], y, poles[i].top[2]], [poles[i + 1].top[0], y, poles[i + 1].top[2]], mat.aluminumDark, .48);
    tube(root, curve, .025, mat.aluminumDark, 65); lines.push(addFlow(root, curve, mat.energyBlue, 4, .045, .17));
  }
  return { root, mood: 'day', tag: 'ON-GRID · CONEXÃO CONTÍNUA À DISTRIBUIDORA', shot: cameraShot([15.5, 15.0, 19.0], [11.5, 10.8, 14.5], [0, 2.6, -1], [0, 3.2, -1], 47, [.18, .12, .12]), update: (u, t) => lines.forEach(f => f(t)) };
}
function antiIslanding() {
  const root = makeRoot(); const home = makeHouse(root); const pole = makePole(root, 8.2, -1.0, 7.4);
  const inverter = makeInverter(root, [4.95, 1.05, 3.32], .88, ['GRID OK', 'ON-GRID']);
  const meter = makeMeter(root, [6.4, 1.35, 3.0], .72, 'bidirectional');
  const cable1 = [[2.6, 2.1, 2.7], [3.8, 1.8, 3.1], [4.55, 1.85, 3.32]];
  const cable2 = addPoleWire(root, [6.4, 2.1, 3.2], [8.2, 6.9, -1.0], mat.aluminumDark, .28); tube(root, cable2, .045, mat.aluminumDark, 60);
  tube(root, cable1, .045, mat.aluminumDark, 42);
  const gridFlow = addFlow(root, cable2, mat.energyBlue, 5, .06, .28);
  const relay = new THREE.Group(); relay.position.set(6.7, 2.45, 2.8); root.add(relay);
  box(relay, [.95, .60, .32], mat.aluminumDark, [0, 0, 0]);
  for (const x of [-.35, .35]) cylinder(relay, .12, .12, .14, mat.aluminum, [x, 0, .22], [Math.PI / 2, 0, 0], 14);
  const arm = rodBetween(relay, [-.30, 0, .30], [.30, 0, .30], .065, mat.energyGreen);
  const arc = sphere(root, .13, mat.energyRed, [0, 0, 0], [1, 1, 1], 14);
  const lamp = makeBulb(root, [1.6, 1.5, 3.0], false, .6);
  const defaultTag = 'ANTI-ILHAMENTO · REDE CAIU, SAÍDA ISOLADA';
  return { root, mood: 'day', tag: defaultTag, shot: cameraShot([11.6, 7.2, 12.8], [8.0, 5.2, 9.0], [4.8, 1.9, 2.8], [6.0, 2.3, 2.4], 40, [.12, .07, 0]), update: (u, t) => {
    const broken = Math.max(0, Math.min(1, (u - .44) / .16));
    gridFlow(t * (1 - broken)); arm.rotation.z = -.20 + broken * .92;
    arc.position.set(6.7, 2.45, 3.1); arc.scale.setScalar(broken > .1 ? .4 + .8 * Math.sin(t * 22) ** 2 : .001);
    lamp.glow.intensity = (1 - broken) * 1.8;
    detailLabel.textContent = broken > .48 ? 'REDE AUSENTE · INVERSOR DESLIGADO' : defaultTag;
  } };
}
function blackoutScene() {
  const root = makeRoot(); const home = makeHouse(root, { night: false }); const pole = makePole(root, 8.2, -1.0, 7.4);
  const inverter = makeInverter(root, [4.9, 1.05, 3.30], .86, ['ON-GRID', 'SAÍDA OFF']);
  // White sunlight still reaches the PV glass; inside, the house remains dark because there is no backup storage.
  const sunSpot = sphere(root, .42, mat.energyAmber, [-7, 11, -7], [1, 1, .35], 18);
  const darkWindows = [];
  for (const x of [-2.72, 2.66]) darkWindows.push(box(root, [1.12, .92, .06], physical('#10202b', .24, .16, { emissive: '#000000', emissiveIntensity: 0 }), [x, 1.55, 2.98]));
  const openWire = tube(root, [[6.2, 2.0, 3.2], [7.2, 3.8, 1.0], [8.2, 6.9, -1.0]], .045, mat.energyRed, 56);
  const breakLine = box(root, [.38, .055, .08], mat.energyRed, [7.25, 4.22, .9]); breakLine.rotation.z = .50;
  return { root, mood: 'day', tag: 'PAINÉIS AO SOL · REDE SEM ENERGIA', shot: cameraShot([11.5, 7.8, 13.0], [7.4, 5.6, 9.0], [2.7, 2.0, 1.8], [3.8, 1.7, 2.5], 41, [.08, .06, 0]), update: (u, t) => { sunSpot.material.emissiveIntensity = 1.8 + .4 * Math.sin(t * 4); } };
}
function recapScene() {
  const root = makeRoot(); ground(root, physical('#29383a', .88), 90);
  const home = makeHouse(root); home.group.scale.setScalar(.58); home.group.position.set(-1.7, 0, .35);
  const inverter = makeInverter(root, [2.25, .72, 2.45], .66);
  const meter = makeMeter(root, [4.35, 1.05, 2.4], .78, 'export'); const pole = makePole(root, 7.2, -.65, 6.8);
  const f1 = addFlow(root, [[-.75, 3.0, 2.1], [.5, 2.2, 2.3], [2.0, 1.6, 2.45]], mat.energyAmber, 4, .06, .23);
  const f2 = addFlow(root, [[2.8, 1.45, 2.65], [4.3, 1.7, 2.65], [5.4, 2.8, 1.9], [7.2, 5.8, -.65]], mat.energyCyan, 6, .075, .29);
  return { root, mood: 'sunset', tag: 'PAINEL → CASA → MEDIDOR → REDE', shot: cameraShot([10.0, 8.5, 13.0], [12.4, 10.2, 15.2], [2.7, 1.7, 1.2], [2.5, 2.0, 1.5], 40, [.16, .08, 0]), update: (u, t) => { f1(t); f2(t); } };
}
function outroScene() {
  const root = makeRoot(); addDistantTown(root, 7);
  for (let i = 0; i < 8; i++) addTree(root, -20 + i * 6, -22 - (i % 3) * 2, 1.85, i % 2 ? 'pine' : 'broadleaf');
  const home = makeHouse(root); const pole = makePole(root, 8.4, -1.0, 7.4);
  for (let i = 0; i < 4; i++) {
    const line = addPoleWire(root, [8.4, 6.2 + i * .16, -1.0], [-3.5, 5.6 + i * .16, -4.0], mat.aluminumDark, .7 + i * .05);
    tube(root, line, .018, mat.aluminumDark, 50);
  }
  const fireflies = [];
  for (let i = 0; i < 18; i++) fireflies.push(sphere(root, .035 + (i % 3) * .012, mat.energyAmber, [-8 + (i * 1.7) % 17, .25 + (i * 7 % 9) * .25, -12 - (i * 2 % 8)], [1, 1, 1], 8));
  return { root, mood: 'sunset', tag: 'TECNOLOGIA SOLAR · PRÓXIMA CURIOSIDADE?', shot: cameraShot([14.5, 9.0, 17.0], [3.2, 17.0, 23.0], [0, 2.6, 0], [-1.2, 5.0, -3.0], 45, [.20, .12, .1]), update: (u, t) => fireflies.forEach((f, i) => f.material.emissiveIntensity = 1.1 + .8 * (0.5 + 0.5 * Math.sin(t * 3 + i))) };
}

const builders = [rooftop, exportQuestion, moduleMacro, photons, electronRelease, holeScene, junctionScene, voltageScene, dcCircuit, inverterScene, houseFeed, exportMeterScene, compensationScene, nightImport, gridLinkScene, antiIslanding, blackoutScene, recapScene, outroScene];
let currentIndex = -1;
let active = null;
let activeRoot = null;
let activeBloom = null;
let lastTime = 0;
let composer = null;
if (cinematicEffects) {
  composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(world, camera));
  activeBloom = new UnrealBloomPass(new THREE.Vector2(432, 768), .18, .42, .86);
  composer.addPass(activeBloom);
  composer.addPass(new OutputPass());
}

function disposeRoot(root) {
  if (!root) return;
  const geometries = new Set(), materials = new Set(), textures = new Set();
  root.traverse((obj) => {
    if (obj.geometry && !sharedGeometry.has(obj.geometry)) geometries.add(obj.geometry);
    if (obj.material) for (const m of (Array.isArray(obj.material) ? obj.material : [obj.material])) {
      if (!sharedMaterials.has(m)) { materials.add(m); if (m.map) textures.add(m.map); }
    }
  });
  root.parent?.remove(root);
  geometries.forEach(g => g.dispose()); materials.forEach(m => m.dispose()); textures.forEach(t => t.dispose());
}
function resize() {
  const w = Math.max(1, frame.clientWidth), h = Math.max(1, frame.clientHeight);
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); composer?.setSize(w, h);
}
new ResizeObserver(resize).observe(frame); resize();
function getSceneIndex(t) {
  for (let i = SEQUENCIA.length - 1; i >= 0; i--) if (t >= SEQUENCIA[i].start) return i;
  return 0;
}
function activate(index) {
  if (activeRoot) disposeRoot(activeRoot);
  const sceneInfo = SEQUENCIA[index];
  active = builders[index](); activeRoot = active.root; world.add(activeRoot); currentIndex = index;
  setMood(active.mood || 'day');
  sceneTitle.textContent = sceneInfo.title;
  detailLabel.textContent = active.tag || '';
  counter.textContent = `${String(sceneInfo.id).padStart(2, '0')} / ${String(SEQUENCIA.length).padStart(2, '0')}`;
  caption.textContent = sceneInfo.caption;
  detailLabel.style.display = !renderMode && active.tag ? 'inline-flex' : 'none';
}
function renderAt(seconds) {
  const t = Math.max(0, Math.min(DURACAO_AUDIO - .001, Number(seconds) || 0));
  const index = getSceneIndex(t); if (index !== currentIndex) activate(index);
  const info = SEQUENCIA[index], local = t - info.start, u = Math.max(0, Math.min(1, local / (info.end - info.start)));
  active.shot?.(u, local, t); active.update?.(u, local, t);
  lastTime = t; fill.style.width = `${100 * t / DURACAO_AUDIO}%`;
  if (renderMode && !qualityRender) renderer.render(world, camera); else composer.render();
  return { scene: index + 1, time: t, kind: info.kind, caption: info.caption };
}
let raf = 0;
function previewLoop() {
  cancelAnimationFrame(raf);
  const tick = () => {
    if (voice.paused || renderMode) return;
    renderAt(voice.currentTime);
    raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
}
playButton.addEventListener('click', async () => {
  if (voice.paused) {
    if (voice.ended) voice.currentTime = 0;
    try { await voice.play(); playButton.textContent = 'Pausar'; previewLoop(); }
    catch (error) { console.error('Não foi possível iniciar o áudio original:', error); }
  } else { voice.pause(); playButton.textContent = 'Continuar'; }
});
resetButton.addEventListener('click', () => { voice.pause(); voice.currentTime = 0; renderAt(0); playButton.textContent = 'Ouvir narração'; });
voice.addEventListener('timeupdate', () => { if (!renderMode && voice.paused) renderAt(voice.currentTime); });
voice.addEventListener('ended', () => { playButton.textContent = 'Reproduzir novamente'; renderAt(DURACAO_AUDIO - .01); });
progressBar.addEventListener('click', (event) => {
  const r = progressBar.getBoundingClientRect(); voice.currentTime = Math.max(0, Math.min(1, (event.clientX - r.left) / r.width)) * DURACAO_AUDIO;
  renderAt(voice.currentTime);
});
progressBar.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') { event.preventDefault(); voice.currentTime = Math.max(0, Math.min(DURACAO_AUDIO, voice.currentTime + (event.key === 'ArrowRight' ? 2 : -2))); renderAt(voice.currentTime); }
});
window.renderSolarFrame = (seconds) => renderAt(seconds);
window.__solarSequence = SEQUENCIA;
window.__solarProof = { duration: DURACAO_AUDIO, scenes: SEQUENCIA.length, models: ['roof tiles', 'photovoltaic cells', 'silicon lattice', 'P-N junction', 'DC circuit', 'grid-tied inverter', 'bidirectional meter', 'distribution network'] };
renderAt(0);
if (!renderMode) { playButton.textContent = 'Ouvir narração'; }
