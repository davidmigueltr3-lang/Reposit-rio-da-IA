// Formas do estilo "vetor vivo": recortes planos em 3D (Three.js), sem contorno, com degradê suave de luz para sombra
// dentro da própria forma. É o visual chapado feito como 3D de verdade: cada forma é uma malha fina, as camadas ficam em
// profundidades diferentes (paralaxe real) e tudo pode girar, mover e escalar. Nada de imagem, nada pintado à mão.
//
// Unidade: 1 = 1 unidade de cena (a cena de cada ativo escolhe a escala; a folha enquadra pela caixa do ativo).
// Ângulos em GRAUS. Cores: COR.x, PELE.x, CABELO.x ou tons('#hex') (ver cor.js); nunca um hex solto.
// Toda função de forma devolve um THREE.Mesh (ou Group) já posicionado por { x, y, z, rot, esc, nome, op }.
import * as THREE from 'three';
import { tons, hexParaRgb } from './cor.js';
import { marcarSolto } from './camadas.js';

// camadas de profundidade (paralaxe): quanto menor, mais longe da câmera
export const Z = { fundo: -30, longe: -12, meio: -4, perto: 0, frente: 4 };
export const rad = (g) => (g * Math.PI) / 180;
export const graus = (r) => (r * 180) / Math.PI;
export const senoide = (t, hz = 1, amp = 1, fase = 0) => amp * Math.sin(2 * Math.PI * hz * t + fase);

const MATERIAIS = new Map();
function material(op = 1) {
  const k = op.toFixed(2);
  if (!MATERIAIS.has(k)) {
    MATERIAIS.set(k, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, transparent: op < 1, opacity: op }));
  }
  return MATERIAIS.get(k);
}

// Pinta a geometria com o degradê luz -> base -> sombra, por vértice (a interpolação linear do triângulo reproduz o degradê exato).
// grad: 'v' (cima luz, baixo sombra), 'h' (esquerda luz), 'd' (diagonal), 'r' (radial: centro luz), 'liso' (só a base).
// forca: 0 a 1, o quanto o degradê se afasta da base (padrão 0.55: suave, como no estilo de referência).
function pintar(geom, cor, grad = 'v', forca = 0.55) {
  const t = tons(cor);
  const luz = new THREE.Color(t.luz), base = new THREE.Color(t.base), sombra = new THREE.Color(t.sombra);
  geom.computeBoundingBox();
  const bb = geom.boundingBox, p = geom.attributes.position, n = p.count;
  const w = Math.max(bb.max.x - bb.min.x, 1e-6), h = Math.max(bb.max.y - bb.min.y, 1e-6);
  const cores = new Float32Array(n * 3), c = new THREE.Color();
  for (let i = 0; i < n; i++) {
    const x = (p.getX(i) - bb.min.x) / w, y = (p.getY(i) - bb.min.y) / h;
    let u = 0.5; // 0 = luz, 1 = sombra
    if (grad === 'v') u = 1 - y;
    else if (grad === 'h') u = x;           // luz à esquerda
    else if (grad === 'hr') u = 1 - x;      // luz à direita (para o que olha para a esquerda ou é iluminado por +x)
    else if (grad === 'r') u = Math.min(1, Math.hypot(x - 0.5, y - 0.5) * 2);
    else if (grad === 'd') u = (x + (1 - y)) / 2;
    const k = (u - 0.5) * 2 * forca;
    if (k < 0) c.copy(base).lerp(luz, -k);
    else c.copy(base).lerp(sombra, k);
    cores[i * 3] = c.r; cores[i * 3 + 1] = c.g; cores[i * 3 + 2] = c.b;
  }
  geom.setAttribute('color', new THREE.BufferAttribute(cores, 3));
}

export function aplicar(obj, o = {}) {
  if (o.nome) obj.name = o.nome;
  obj.position.set(o.x || 0, o.y || 0, o.z || 0);
  obj.rotation.z = rad(o.rot || 0);
  if (Array.isArray(o.esc)) obj.scale.set(o.esc[0], o.esc[1], 1);
  else if (o.esc != null) obj.scale.set(o.esc, o.esc, 1);
  return obj;
}

// o.proprio: material só desta malha (senão formas de mesma opacidade dividem um material, e animar material.opacity numa
// mudaria todas). Use quando for animar a opacidade da peça.
function malha(geom, cor, o = {}) {
  pintar(geom, cor, o.grad || 'v', o.forca ?? 0.55);
  const m = o.proprio ? material(o.op ?? 1).clone() : material(o.op ?? 1);
  return aplicar(new THREE.Mesh(geom, m), o);
}

// Retângulo (com cantos arredondados em "raio"). ancora = [ax, ay] em fração da caixa: [0.5, 0.5] centro (padrão), [0.5, 0] base.
export function retangulo(w, h, cor, o = {}) {
  const [ax, ay] = o.ancora || [0.5, 0.5];
  const x0 = -ax * w, y0 = -ay * h, x1 = x0 + w, y1 = y0 + h;
  const r = Math.min(o.raio || 0, w / 2, h / 2);
  if (r <= 0 && o.grad === 'r') { // sem vértice interno o radial ficaria chapado na cor da sombra: grade 12x12
    const g = new THREE.PlaneGeometry(w, h, 12, 12);
    g.translate(x0 + w / 2, y0 + h / 2, 0);
    return malha(g, cor, o);
  }
  const s = new THREE.Shape();
  if (r <= 0) { s.moveTo(x0, y0); s.lineTo(x1, y0); s.lineTo(x1, y1); s.lineTo(x0, y1); s.closePath(); }
  else {
    s.moveTo(x0 + r, y0); s.lineTo(x1 - r, y0); s.quadraticCurveTo(x1, y0, x1, y0 + r);
    s.lineTo(x1, y1 - r); s.quadraticCurveTo(x1, y1, x1 - r, y1);
    s.lineTo(x0 + r, y1); s.quadraticCurveTo(x0, y1, x0, y1 - r);
    s.lineTo(x0, y0 + r); s.quadraticCurveTo(x0, y0, x0 + r, y0);
  }
  return malha(new THREE.ShapeGeometry(s, 12), cor, o);
}

// CircleGeometry tem vértice CENTRAL: sem ele o degradê radial ('r') sairia chapado, porque todos os vértices ficariam na borda.
export function elipse(rx, ry, cor, o = {}) {
  const g = new THREE.CircleGeometry(1, 64);
  g.scale(rx, ry, 1);
  return malha(g, cor, o);
}
export const circulo = (r, cor, o = {}) => elipse(r, r, cor, o);

// Fatia de círculo (pizza) de a0 a a1 graus.
export function fatia(r, a0, a1, cor, o = {}) {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.absarc(0, 0, r, rad(a0), rad(a1), false);
  s.closePath();
  return malha(new THREE.ShapeGeometry(s, 48), cor, o);
}

// Anel (coroa circular) de raio interno r0 e externo r1.
// RingGeometry (e não Shape com furo): a triangulação de um Shape faria o degradê radial sair em losango.
export function anel(r0, r1, cor, o = {}) {
  return malha(new THREE.RingGeometry(r0, r1, 64, 1), cor, o);
}

export function poligono(pontos, cor, o = {}) {
  const s = new THREE.Shape();
  pontos.forEach(([x, y], i) => (i === 0 ? s.moveTo(x, y) : s.lineTo(x, y)));
  s.closePath();
  return malha(new THREE.ShapeGeometry(s), cor, o);
}

// Várias formas numa malha só (os sulcos de um lobo, as folhas do cerebelo, os lóbulos de um pulmão): mesma cor, uma chamada de
// desenho. O degradê ('v', 'h', 'd') é calculado na caixa de TODAS as formas juntas; para cor chapada use grad: 'liso'.
export function poligonos(lista, cor, o = {}) {
  const formas = lista.filter((p) => p.length >= 3).map((pontos) => {
    const s = new THREE.Shape();
    pontos.forEach(([x, y], i) => (i === 0 ? s.moveTo(x, y) : s.lineTo(x, y)));
    s.closePath();
    return s;
  });
  return malha(new THREE.ShapeGeometry(formas), cor, o);
}

// Caminho com curvas. cmds: ['m', x, y] mover · ['l', x, y] reta · ['q', cx, cy, x, y] curva quadrática ·
// ['c', c1x, c1y, c2x, c2y, x, y] curva cúbica · ['z'] fechar.
export function caminho(cmds, cor, o = {}) {
  const s = new THREE.Shape();
  for (const c of cmds) {
    if (c[0] === 'm') s.moveTo(c[1], c[2]);
    else if (c[0] === 'l') s.lineTo(c[1], c[2]);
    else if (c[0] === 'q') s.quadraticCurveTo(c[1], c[2], c[3], c[4]);
    else if (c[0] === 'c') s.bezierCurveTo(c[1], c[2], c[3], c[4], c[5], c[6]);
    else if (c[0] === 'z') s.closePath();
    else throw new Error('comando de caminho desconhecido: ' + c[0]);
  }
  return malha(new THREE.ShapeGeometry(s, 24), cor, o);
}

// Traço grosso por uma linha quebrada (ossos, cabos, flagelos, estradas). ponta: 'redonda' (padrão) ou 'seca'.
export function traco(pontos, largura, cor, o = {}) {
  const g = new THREE.Group(), grad = o.grad || 'liso';
  for (let i = 0; i < pontos.length - 1; i++) {
    const [x0, y0] = pontos[i], [x1, y1] = pontos[i + 1];
    const L = Math.hypot(x1 - x0, y1 - y0), a = (Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI;
    g.add(retangulo(L, largura, cor, { x: (x0 + x1) / 2, y: (y0 + y1) / 2, rot: a, grad, op: o.op ?? 1 }));
  }
  const juntas = o.ponta === 'seca' ? pontos.slice(1, -1) : pontos;
  for (const [x, y] of juntas) g.add(circulo(largura / 2, cor, { x, y, grad, op: o.op ?? 1 }));
  return aplicar(g, o);
}

export function grupo(nome = '', filhos = [], o = {}) {
  const g = new THREE.Group();
  g.name = nome;
  for (const f of filhos) g.add(f);
  return aplicar(g, { x: 0, y: 0, ...o, nome });
}

// Articulação: um Group com o ponto de giro em (x, y). Gire com pivo.rotation.z = rad(graus) dentro de animar(t).
export function pivo(x = 0, y = 0, filhos = [], o = {}) {
  const g = new THREE.Group();
  for (const f of filhos) g.add(f);
  return aplicar(g, { ...o, x, y });
}

// Põe os filhos em camadas de profundidade crescente (cada um um pouco à frente do anterior), para não brigar na tela.
export function empilhar(g, itens, passo = 0.004) {
  itens.forEach((m, i) => { m.position.z += i * passo; g.add(m); });
  return g;
}

// Brilho suave (luz, janela acesa, estrela): círculo radial aditivo. hex = '#rrggbb'.
const HALOS = new Map();
export function halo(r, hex = '#FFFFFF', forca = 1, o = {}) {
  let tex = HALOS.get(hex);
  if (!tex) {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const g = c.getContext('2d'), [R, G, B] = hexParaRgb(hex);
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, `rgba(${R},${G},${B},1)`);
    gr.addColorStop(0.35, `rgba(${R},${G},${B},0.35)`);
    gr.addColorStop(1, `rgba(${R},${G},${B},0)`);
    g.fillStyle = gr;
    g.fillRect(0, 0, 128, 128);
    tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    HALOS.set(hex, tex);
  }
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(2 * r, 2 * r),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: forca, blending: THREE.AdditiveBlending, depthWrite: false }),
  );
  m.userData.semEnquadrar = true; // o halo não entra na caixa de enquadramento da folha
  marcarSolto(m, 'halo'); // elemento solto: precisa de dono (kit/camadas.js)
  m.renderOrder = 9000; // brilho aditivo desenha por último (senão translúcidos de recortar() o cobrem); o teste de profundidade ainda o esconde atrás de sólidos
  return aplicar(m, o);
}
