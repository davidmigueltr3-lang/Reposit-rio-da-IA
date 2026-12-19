// Espaço: planeta com anéis, lua, satélite, estação espacial, asteroide, cometa, telescópio, óvni.
import { PAL } from '../nucleo/paleta.js';
import { aleatorio } from '../nucleo/aleatorio.js';
import { caixa, bloco, cilindro, esfera, cone, toro, torno, grupo, pivo, sombraDeChao, embalar, peca } from '../nucleo/formas.js';
import { matBrilho } from '../nucleo/material.js';
import * as THREE from 'three';
const v3 = (opc, n) => (opc.variante ?? 0) % n;

// Planeta: 0 com anéis, 1 gasoso listrado, 2 terra com atmosfera. Gira. Centro em y = raio (base toca o 0).
export function criarPlaneta(opc = {}) {
  const vr = v3(opc, 3), raiz = grupo('planeta'), R = 0.8, CY = vr === 0 ? 1.3 : 0.8, c = opc.cor ?? [PAL.laranja, PAL.roxo, PAL.azul][vr];
  const corpo = pivo('corpo'); corpo.position.y = CY; raiz.add(corpo);
  const globo = esfera(R, c); corpo.add(globo);
  if (vr === 1) for (const [y, cc, h] of [[0.35, PAL.rosa, 0.14], [0, PAL.lilas, 0.2], [-0.4, PAL.anil, 0.12]]) { const rr = Math.sqrt(R * R - y * y) * 1.003; corpo.add(cilindro(rr, rr, h, cc, { y, seg: 40 })); }
  if (vr === 2) { corpo.add(esfera(0.27, PAL.verde, { x: 0.35, y: 0.3, z: 0.6, esc: [1, 1, 0.25], rot: [0.4, 0.5, 0] }), esfera(0.2, PAL.floresta, { x: -0.4, y: -0.2, z: 0.62, esc: [1, 1, 0.25], rot: [-0.3, -0.5, 0] }), esfera(0.18, PAL.branco, { y: 0.78, esc: [1, 0.3, 1] })); const at = esfera(R * 1.13, PAL.ciano, {}); at.material = matBrilho(PAL.ciano, 0.35); at.position.y = CY; at.userData.semMedida = true; raiz.add(at); }
  const aneis = pivo('aneis'); aneis.position.y = CY; aneis.rotation.set(0.35, 0, -0.35);
  if (vr === 0) { aneis.add(peca(new THREE.RingGeometry(1.1, 1.6, 64), PAL.ouro, { dupla: true, rot: [-Math.PI / 2, 0, 0], rim: 0.2 }), peca(new THREE.RingGeometry(1.65, 1.85, 64), PAL.areia, { dupla: true, rot: [-Math.PI / 2, 0, 0], rim: 0.2 })); raiz.add(aneis); }
  const lua = pivo('lua'); lua.position.y = CY; if (vr !== 0) { lua.add(esfera(0.14, PAL.cinza, { x: 1.35 })); raiz.add(lua); }
  return embalar('planeta', 'Planeta', 'espaco', raiz, (t) => { corpo.rotation.y = t * 0.35; lua.rotation.y = t * 0.8; }, { flutua: true });
}

export function criarLua(opc = {}) {
  const vr = v3(opc, 3), raiz = grupo('lua'), R = 0.7, c = opc.cor ?? [PAL.prata, PAL.areia, PAL.lilas][vr], r = aleatorio(opc.semente ?? 6);
  const corpo = pivo('corpo'); corpo.position.y = R; corpo.add(esfera(R, c));
  for (let i = 0; i < 9; i++) { const a = r.faixa(0, 6.28), b = r.faixa(-1.1, 1.1), rr = r.faixa(0.07, 0.16); const dir = new THREE.Vector3(Math.cos(a) * Math.cos(b), Math.sin(b), Math.sin(a) * Math.cos(b)); const cr = esfera(rr, PAL.cinza, { esc: [1, 1, 0.2] }); cr.position.copy(dir.clone().multiplyScalar(R * 0.985)); cr.lookAt(dir.clone().multiplyScalar(2)); corpo.add(cr); }
  raiz.add(corpo);
  return embalar('lua', 'Lua', 'espaco', raiz, (t) => { corpo.rotation.y = t * 0.2; }, { flutua: true });
}

// Satélite: corpo dourado, painéis solares e antena parabólica.
export function criarSatelite(opc = {}) {
  const vr = v3(opc, 3), raiz = grupo('satelite'), c = opc.cor ?? [PAL.ouro, PAL.prata, PAL.branco][vr];
  const g = pivo('g'); g.position.y = 0.7;
  g.add(caixa(0.6, 0.6, 0.8, c, { raio: 0.06 }), cilindro(0.02, 0.02, 1.4, PAL.prata, { rot: [0, 0, Math.PI / 2] }));
  for (const s of [-1, 1]) { g.add(bloco(0.9, 0.03, 0.55, PAL.azul, { x: s * 1.15, espelho: 0.8 })); for (let i = 1; i < 3; i++) g.add(bloco(0.02, 0.04, 0.55, PAL.prata, { x: s * (0.7 + i * 0.3) })); }
  g.add(cilindro(0.015, 0.015, 0.4, PAL.prata, { y: 0.5 }), esfera(0.04, PAL.vermelho, { y: 0.72, emissivo: 1 }), torno([[0.001, 0], [0.3, 0.12], [0.31, 0.14], [0.001, 0.02]], PAL.branco, { z: 0.55, rot: [Math.PI / 2, 0, 0] }));
  raiz.add(g);
  return embalar('satelite', 'Satélite', 'espaco', raiz, (t) => { g.rotation.y = t * 0.4; g.rotation.z = Math.sin(t * 0.7) * 0.08; }, { flutua: true });
}

// Estação espacial: módulos, painéis e anel que gira.
export function criarEstacao(opc = {}) {
  const vr = v3(opc, 3), raiz = grupo('estacao'), c = opc.cor ?? [PAL.branco, PAL.prata, PAL.gelo][vr];
  const g = pivo('g'); g.position.y = 1.0;
  g.add(cilindro(0.2, 0.2, 2.0, c, { rot: [0, 0, Math.PI / 2] }), esfera(0.3, c), cilindro(0.16, 0.16, 1.0, c, { y: 0.5 }), cilindro(0.16, 0.16, 1.0, PAL.prata, { y: -0.5 }), cilindro(0.1, 0.1, 0.3, PAL.aco, { x: 1.1, rot: [0, 0, Math.PI / 2] }), esfera(0.12, PAL.vidro, { x: -1.05, espelho: 1 }));
  for (const s of [-1, 1]) for (const k of [0.8, -0.8]) g.add(bloco(0.6, 0.02, 0.9, PAL.azul, { x: s * 0.6, y: k * 0.9, z: 0, espelho: 0.8 }));
  const anel = pivo('anel'); anel.add(toro(0.9, 0.07, PAL.laranja, { rot: [Math.PI / 2, 0, 0] })); for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2; anel.add(bloco(0.04, 0.04, 0.9, PAL.prata, { x: Math.cos(a) * 0.45, z: Math.sin(a) * 0.45, rot: [0, -a, 0], esc: [1, 1, 1] })); } g.add(anel);
  raiz.add(g);
  return embalar('estacao', 'Estação espacial', 'espaco', raiz, (t) => { anel.rotation.y = t * 0.6; g.rotation.y = Math.sin(t * 0.2) * 0.3; }, { flutua: true });
}

export function criarAsteroide(opc = {}) {
  const vr = v3(opc, 3), r = aleatorio(opc.semente ?? 8), raiz = grupo('asteroide'), c = opc.cor ?? [PAL.rocha, PAL.terra, PAL.aco][vr];
  const g = new THREE.IcosahedronGeometry(0.5, 1), p = g.attributes.position, s1 = r.faixa(0, 9), s2 = r.faixa(0, 9);
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); const k = 0.8 + 0.25 * Math.sin(x * 6 + s1) * Math.cos(y * 5 + s2) + 0.15 * Math.sin(z * 8 + s1); p.setXYZ(i, x * k * 1.2, y * k * 0.85, z * k); }
  g.computeVertexNormals(); const m = peca(g, c, { y: 0.5 }); raiz.add(m);
  return embalar('asteroide', 'Asteroide', 'espaco', raiz, (t) => { m.rotation.set(t * 0.3, t * 0.5, t * 0.2); }, { flutua: true });
}

// Cometa: cabeça de gelo e cauda de brilho.
export function criarCometa(opc = {}) {
  const vr = v3(opc, 3), raiz = grupo('cometa'), c = opc.cor ?? [PAL.ciano, PAL.rosa, PAL.limao][vr];
  const g = pivo('g'); g.position.y = 0.4; g.add(esfera(0.28, PAL.gelo), esfera(0.4, c, {}));
  g.children[1].material = matBrilho(c, 0.5); g.children[1].userData.semMedida = true;
  const cauda = []; for (let i = 0; i < 7; i++) { const e = esfera(0.26 - i * 0.03, c, { z: -0.35 - i * 0.32, op: 0.5 - i * 0.06, emissivo: 0.8, rim: 0 }); e.material.depthWrite = false; g.add(e); cauda.push(e); }
  raiz.add(g); g.rotation.x = 0.2;
  return embalar('cometa', 'Cometa', 'espaco', raiz, (t) => cauda.forEach((e, i) => { e.position.x = Math.sin(t * 3 - i * 0.7) * 0.05 * i; }), { flutua: true });
}

// Telescópio no tripé: o tubo mira o céu e varre devagar.
export function criarTelescopio(opc = {}) {
  const vr = v3(opc, 3), raiz = grupo('telescopio'), c = opc.cor ?? [PAL.branco, PAL.azul, PAL.grafite][vr];
  for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI * 2 + 0.4; const p = cilindro(0.025, 0.03, 1.2, PAL.madeiraEscura, { x: Math.sin(a) * 0.3, y: 0.6, z: Math.cos(a) * 0.3, rot: [Math.cos(a) * -0.25 * -1, 0, Math.sin(a) * 0.25 * -1] }); raiz.add(p); }
  const cab = pivo('cab'); cab.position.y = 1.2; cab.add(esfera(0.1, PAL.aco), cilindro(0.015, 0.015, 0.2, PAL.aco, { y: -0.1 }));
  const tubo = pivo('tubo'); tubo.add(cilindro(0.11, 0.11, 0.9, c, { z: 0.2, rot: [Math.PI / 2, 0, 0] }), cilindro(0.12, 0.12, 0.1, PAL.aco, { z: 0.65, rot: [Math.PI / 2, 0, 0] }), cilindro(0.08, 0.08, 0.14, PAL.grafite, { z: -0.28, rot: [Math.PI / 2, 0, 0] }), cilindro(0.025, 0.025, 0.3, PAL.aco, { y: 0.15, z: 0.3, rot: [Math.PI / 2, 0, 0] }));
  tubo.rotation.x = -0.9; cab.add(tubo); raiz.add(cab, sombraDeChao(0.55));
  return embalar('telescopio', 'Telescópio', 'espaco', raiz, (t) => { cab.rotation.y = Math.sin(t * 0.5) * 0.6; tubo.rotation.x = -0.9 + Math.sin(t * 0.7) * 0.15; });
}

// Óvni: disco com cúpula, luzes giratórias e feixe.
export function criarOvni(opc = {}) {
  const vr = v3(opc, 3), raiz = grupo('ovni'), c = opc.cor ?? [PAL.prata, PAL.roxo, PAL.turquesa][vr];
  const g = pivo('g'); g.position.y = 1.2;
  g.add(torno([[0.001, -0.12], [0.35, -0.1], [0.9, 0.0], [0.95, 0.04], [0.6, 0.14], [0.001, 0.14]], c), esfera(0.34, PAL.vidro, { y: 0.14, esc: [1, 0.9, 1], espelho: 1, op: 0.85 }), esfera(0.09, PAL.verde, { y: 0.18, esc: [1, 1.2, 1] }));
  const luzes = pivo('luzes'); for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; luzes.add(esfera(0.05, [PAL.amarelo, PAL.magenta, PAL.ciano][i % 3], { x: Math.cos(a) * 0.78, y: 0.04, z: Math.sin(a) * 0.78, emissivo: 1 })); } g.add(luzes);
  const feixe = cone(0.7, 1.1, PAL.luzFria, { y: -0.65, rot: [Math.PI, 0, 0], op: 0.28, emissivo: 1, rim: 0 }); feixe.material.depthWrite = false; feixe.material.blending = THREE.AdditiveBlending; feixe.userData.semMedida = true; g.add(feixe);
  raiz.add(g, sombraDeChao(0.9, { op: 0.2 }));
  return embalar('ovni', 'Óvni', 'espaco', raiz, (t) => { luzes.rotation.y = t * 2; g.position.y = 1.2 + Math.sin(t * 1.4) * 0.08; g.rotation.z = Math.sin(t * 0.9) * 0.05; feixe.material.uniforms.uOp.value = 0.25 + Math.sin(t * 3) * 0.05; }, { flutua: true });
}
