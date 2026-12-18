// Geometrias e material da PESSOA 3D toon (v9): formas 3D de verdade (Three.js) com sombreado chapado de DUAS FAIXAS fixas na tela (a luz vem da direita da câmera),
// para o personagem poder girar em torno do eixo vertical (perfil puro, frente, costas e tudo no meio) sem trocar de desenho. Sem textura, sem contorno, sem luz da cena:
// cada vértice leva duas cores (base e sombra) e o sombreado escolhe uma delas pela direção da normal no espaço da câmera (normal.x abaixo de um limite = sombra).
// Tudo roda no navegador e no Node (só three e kit/cor.js).
import * as THREE from 'three';
import { tons, mistura } from '../kit/cor.js';

const VERT = `
attribute vec3 cor1; attribute vec3 cor2;
varying vec3 vC1; varying vec3 vC2; varying vec3 vN;
void main() {
  vC1 = cor1; vC2 = cor2;
  vN = normalize(normalMatrix * normal);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;
const FRAG = `
varying vec3 vC1; varying vec3 vC2; varying vec3 vN;
uniform float uLim;
void main() {
  vec3 n = normalize(vN);
  if (!gl_FrontFacing) n = -n;
  float sombra = 1.0 - smoothstep(uLim - 0.035, uLim + 0.035, n.x);
  gl_FragColor = vec4(mix(vC1, vC2, sombra), 1.0);
  #include <colorspace_fragment>
}`;
// uma instância só para todas as malhas
export const MATERIAL_TOON = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { uLim: { value: -0.5 } }, vertexShader: VERT, fragmentShader: FRAG });

export const cor = (hex) => new THREE.Color(hex);
// par [base, sombra]: a sombra é a mistura da base com a sombra do tom (k = quanto), a mesma regra do kit (a sombra puxa para o roxo)
export function par(tomOuHex, k = 0.45) {
  const t = typeof tomOuHex === 'string' ? tons(tomOuHex) : tomOuHex;
  return [cor(t.base), cor(mistura(t.base, t.sombra, k))];
}
export const chapado = (tomOuHex) => { const c = cor((typeof tomOuHex === 'string' ? tons(tomOuHex) : tomOuHex).base); return [c, c]; }; // sem faixa de sombra (olho, boca)

// Pinta a geometria: `fn` pode ser um par fixo [c1, c2] ou (x, y, z) => [c1, c2] (cores por região).
export function pintar(geom, fn) {
  const pos = geom.attributes.position, n = pos.count, a = new Float32Array(n * 3), b = new Float32Array(n * 3);
  const fixo = Array.isArray(fn) ? fn : null;
  for (let i = 0; i < n; i++) {
    const [c1, c2] = fixo || fn(pos.getX(i), pos.getY(i), pos.getZ(i));
    a[i * 3] = c1.r; a[i * 3 + 1] = c1.g; a[i * 3 + 2] = c1.b;
    b[i * 3] = c2.r; b[i * 3 + 1] = c2.g; b[i * 3 + 2] = c2.b;
  }
  geom.setAttribute('cor1', new THREE.BufferAttribute(a, 3));
  geom.setAttribute('cor2', new THREE.BufferAttribute(b, 3));
  return geom;
}
export function malha(geom, pares, nome = '') {
  if (pares) pintar(geom, pares);
  const m = new THREE.Mesh(geom, MATERIAL_TOON);
  m.frustumCulled = false;
  m.name = nome;
  return m;
}

export const lerp = (a, b, t) => a + (b - a) * t;
export const lim = (x, a, b) => Math.min(b, Math.max(a, x));
const sg = (v) => (v < 0 ? -1 : 1);
const C = (w, e) => sg(Math.cos(w)) * Math.pow(Math.abs(Math.cos(w)), e);
const S = (w, e) => sg(Math.sin(w)) * Math.pow(Math.abs(Math.sin(w)), e);

function malhaParam(nU, nV, ponto) { // grade (nU+1) x (nV+1) de pontos [x,y,z] = ponto(i, j)
  const pos = new Float32Array((nU + 1) * (nV + 1) * 3), idx = [];
  for (let j = 0; j <= nV; j++) for (let i = 0; i <= nU; i++) { const p = ponto(i, j), k = (j * (nU + 1) + i) * 3; pos[k] = p[0]; pos[k + 1] = p[1]; pos[k + 2] = p[2]; }
  for (let j = 0; j < nV; j++) for (let i = 0; i < nU; i++) { const a = j * (nU + 1) + i, b = a + 1, c = a + nU + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

// Superelipsoide: dx = meia-profundidade (para +x, a frente), dy = meia-altura, dz = meia-largura. e1 e e2 = 1 é elipsoide; menor que 1 fica mais quadrado.
export function superelip(dx, dy, dz, e1 = 1, e2 = 1, nU = 30, nV = 20) {
  return malhaParam(nU, nV, (i, j) => {
    const u = (i / nU) * Math.PI * 2, v = -Math.PI / 2 + (j / nV) * Math.PI;
    return [dx * C(v, e1) * C(u, e2), dy * S(v, e1), dz * C(v, e1) * S(u, e2)];
  });
}
// Casca de cabelo sobre uma superelipsoide: do topo até a elevação de corte psiCorte(u) (radianos; u = 0 na frente, cresce para o lado +z), na escala esc.
export function cascaSuperelip(dx, dy, dz, e1, e2, esc, psiCorte, nU = 40, nV = 14) {
  return malhaParam(nU, nV, (i, j) => {
    const u = (i / nU) * Math.PI * 2, v = Math.PI / 2 + (psiCorte(u) - Math.PI / 2) * (j / nV);
    return [esc * dx * C(v, e1) * C(u, e2), esc * dy * S(v, e1), esc * dz * C(v, e1) * S(u, e2)];
  });
}
// Superfície da superelipsoide: x da frente para um (y, z) dado (ou null fora do corpo) e a normal por diferenças finitas.
export function superficie(dx, dy, dz, e1, e2) {
  const xDe = (y, z) => {
    const A = Math.pow(Math.abs(y / dy), 2 / e1);
    if (A >= 1) return null;
    const T = Math.pow(1 - A, e1 / e2), Z = Math.pow(Math.abs(z / dz), 2 / e2);
    return Z >= T ? null : dx * Math.pow(T - Z, e2 / 2);
  };
  const normal = (y, z) => {
    const d = 0.004, x0 = xDe(y, z) ?? 0, xy = (xDe(y + d, z) ?? x0) - (xDe(y - d, z) ?? x0), xz = (xDe(y, z + d) ?? x0) - (xDe(y, z - d) ?? x0);
    return new THREE.Vector3(1, -xy / (2 * d), -xz / (2 * d)).normalize();
  };
  return { xDe, normal };
}
// Cápsula cônica ao longo de -y (origem no centro da esfera de cima): raio r0 em cima, r1 embaixo, comprimento len entre os centros das duas esferas.
// cortes = [y, ...] (y negativo, desde o topo): em cada corte entram DOIS anéis quase na mesma altura (1e-4), para que a cor mude de uma vez (manga, short, meia) em vez de um degradê.
export function capsulaCone(r0, r1, len, seg = 20, cortes = []) {
  const raio = (y) => (y >= 0 ? null : lerp(r0, r1, lim(-y / len, 0, 1))); // raio do tronco do cone na altura y (entre os centros)
  const pts = [];
  for (let a = 0; a <= 90; a += 15) pts.push(new THREE.Vector2(r0 * Math.sin((a * Math.PI) / 180), r0 * Math.cos((a * Math.PI) / 180)));
  for (const c of [...cortes].sort((x, y) => y - x)) { if (c <= -len || c >= 0) continue; pts.push(new THREE.Vector2(raio(c + 1e-4), c + 1e-4), new THREE.Vector2(raio(c - 1e-4), c - 1e-4)); }
  for (let a = 0; a <= 90; a += 15) pts.push(new THREE.Vector2(r1 * Math.cos((a * Math.PI) / 180), -len - r1 * Math.sin((a * Math.PI) / 180)));
  const g = new THREE.LatheGeometry(pts, seg);
  g.computeVertexNormals();
  return g;
}
// Seção elíptica por altura (tronco, saia): rows = [{ y, a (meia-largura, eixo z), b (meia-profundidade, eixo x), e (deslocamento para a frente) }, ...] de baixo para cima; N > 2 deixa a seção mais quadrada.
export function loft(rows, N = 2.4, nSeg = 28, tampas = true) {
  const R = rows.length, ex = 2 / N, pos = [], idx = [];
  for (const r of rows) for (let i = 0; i < nSeg; i++) { const u = (i / nSeg) * Math.PI * 2; pos.push(r.e + r.b * C(u, ex), r.y, r.a * S(u, ex)); }
  for (let j = 0; j < R - 1; j++) for (let i = 0; i < nSeg; i++) { const a = j * nSeg + i, b = j * nSeg + ((i + 1) % nSeg), c = a + nSeg, d = b + nSeg; idx.push(a, c, b, b, c, d); }
  if (tampas) for (const [j, y] of [[0, rows[0].y], [R - 1, rows[R - 1].y]]) {
    const ci = pos.length / 3, cx = rows[j].e; pos.push(cx, y, 0);
    for (let i = 0; i < nSeg; i++) { const a = j * nSeg + i, b = j * nSeg + ((i + 1) % nSeg); if (j === 0) idx.push(ci, b, a); else idx.push(ci, a, b); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
// Faixa (peça aberta) em volta de um eixo vertical, de phi0 a phi1 (radianos, 0 = +x, cresce para +z), por alturas: rows = [{ y, rx, rz }].
export function faixa(rows, phi0, phi1, nU = 24) {
  return malhaParam(nU, rows.length - 1, (i, j) => { const u = phi0 + ((phi1 - phi0) * i) / nU, r = rows[j]; return [r.rx * Math.cos(u), r.y, r.rz * Math.sin(u)]; });
}
export function tubo(pontos, raio, seg = 16, radial = 6) {
  const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pontos.map((p) => new THREE.Vector3(...p))), seg, raio, radial, false);
  return g;
}
export const grp = (x = 0, y = 0, z = 0, nome = '') => { const g = new THREE.Group(); g.position.set(x, y, z); g.name = nome; return g; };
export const orienta = (obj, normal) => { obj.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), normal.clone().normalize()); return obj; };

