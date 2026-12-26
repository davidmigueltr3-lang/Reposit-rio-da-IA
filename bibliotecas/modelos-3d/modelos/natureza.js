// Natureza: árvore, arbusto, flor, pedra, montanha, nuvem, cacto, cogumelo.
import { PAL } from '../nucleo/paleta.js';
import { aleatorio } from '../nucleo/aleatorio.js';
import { caixa, cilindro, esfera, cone, toro, torno, grupo, pivo, juntar, sombraDeChao, embalar, ease, peca } from '../nucleo/formas.js';
import * as THREE from 'three';

const v3 = (opc, n) => (opc.variante ?? 0) % n;

// Árvore: 0 copa redonda, 1 pinheiro, 2 palmeira. Balança com o vento.
export function criarArvore(opc = {}) {
  const r = aleatorio(opc.semente ?? 1), vr = v3(opc, 3), h = opc.altura ?? 2.4 * r.faixa(0.9, 1.15);
  const raiz = grupo('arvore'), copaCor = opc.cor ?? [PAL.verde, PAL.mata, PAL.limao][vr];
  const copa = pivo('copa');
  if (vr === 0) {
    raiz.add(cilindro(0.1, 0.16, h * 0.45, PAL.madeiraEscura, { y: h * 0.225 }));
    copa.position.y = h * 0.45;
    juntar(copa, esfera(h * 0.3, copaCor, { y: h * 0.28 }), esfera(h * 0.2, PAL.floresta, { x: h * 0.2, y: h * 0.18, z: h * 0.06 }), esfera(h * 0.18, copaCor, { x: -h * 0.18, y: h * 0.14, z: -h * 0.06 }));
  } else if (vr === 1) {
    raiz.add(cilindro(0.08, 0.13, h * 0.25, PAL.madeiraEscura, { y: h * 0.125 }));
    copa.position.y = h * 0.2;
    for (let i = 0; i < 4; i++) copa.add(cone(h * (0.3 - i * 0.055), h * 0.3, i % 2 ? PAL.mata : copaCor, { y: h * (0.12 + i * 0.17), seg: 9 }));
  } else {
    const tr = pivo('tronco'); tr.position.y = 0;
    const alt = h * 0.8;
    for (let i = 0; i < 5; i++) tr.add(cilindro(0.09 - i * 0.008, 0.11 - i * 0.008, alt / 5, PAL.madeira, { x: i * 0.05, y: alt / 10 + (i * alt) / 5, rot: [0, 0, -0.06] }));
    raiz.add(tr);
    copa.position.set(0.25, alt, 0);
    for (let i = 0; i < 6; i++) {
      const f = pivo('folha'); f.rotation.y = (i / 6) * Math.PI * 2;
      f.add(cone(0.08, h * 0.45, copaCor, { x: h * 0.2, y: 0.02, rot: [0, 0, -1.25], esc: [1, 1, 0.35] }));
      copa.add(f);
    }
    copa.add(esfera(0.1, PAL.marrom, { y: -0.05 }));
  }
  raiz.add(copa, sombraDeChao(h * 0.28));
  const fase = r.faixa(0, 6.28);
  return embalar('arvore', 'Árvore', 'natureza', raiz, (t) => { copa.rotation.z = Math.sin(t * 1.4 + fase) * 0.025; copa.rotation.x = Math.sin(t * 1.1 + fase) * 0.015; });
}

export function criarArbusto(opc = {}) {
  const r = aleatorio(opc.semente ?? 2), vr = v3(opc, 3), raiz = grupo('arbusto');
  const c = opc.cor ?? [PAL.verde, PAL.mata, PAL.floresta][vr];
  for (let i = 0; i < 5; i++) raiz.add(esfera(r.faixa(0.18, 0.3), i % 3 === 0 ? PAL.limao : c, { x: r.faixa(-0.3, 0.3), y: r.faixa(0.15, 0.3), z: r.faixa(-0.25, 0.25) }));
  if (vr === 2) for (let i = 0; i < 6; i++) raiz.add(esfera(0.04, PAL.vermelho, { x: r.faixa(-0.3, 0.3), y: r.faixa(0.25, 0.5), z: 0.28 }));
  raiz.add(sombraDeChao(0.5));
  return embalar('arbusto', 'Arbusto', 'natureza', raiz);
}

// Flor: 0 margarida, 1 tulipa, 2 girassol. Balança e as pétalas respiram.
export function criarFlor(opc = {}) {
  const vr = v3(opc, 3), raiz = grupo('flor'), c = opc.cor ?? [PAL.branco, PAL.magenta, PAL.amarelo][vr];
  const h = vr === 2 ? 1.0 : 0.6;
  const caule = pivo('caule');
  caule.add(cilindro(0.015, 0.02, h, PAL.floresta, { y: h / 2 }), cone(0.07, 0.03, PAL.verde, { y: h * 0.3, x: 0.06, rot: [0, 0, -1.2], esc: [1, 1, 0.3] }));
  const cab = pivo('cabeca'); cab.position.y = h; cab.rotation.x = vr === 2 ? 0.25 : 0;
  if (vr === 1) { for (let i = 0; i < 5; i++) cab.add(esfera(0.06, c, { x: Math.cos(i * 1.256) * 0.045, z: Math.sin(i * 1.256) * 0.045, y: 0.05, esc: [0.7, 1.5, 0.7] })); }
  else { const n = vr === 2 ? 14 : 9, pr = vr === 2 ? 0.16 : 0.1; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; cab.add(esfera(pr * 0.5, c, { x: Math.cos(a) * pr, z: Math.sin(a) * pr, esc: [1, 0.3, 0.6], rot: [0, -a, 0] })); } cab.add(esfera(vr === 2 ? 0.12 : 0.05, vr === 2 ? PAL.madeiraEscura : PAL.ouro, { y: 0.01, esc: [1, 0.55, 1] })); cab.rotation.x = vr === 2 ? 1.1 : 1.35; }
  caule.add(cab); raiz.add(caule, sombraDeChao(0.1));
  return embalar('flor', 'Flor', 'natureza', raiz, (t) => { caule.rotation.z = Math.sin(t * 1.6) * 0.06; });
}

export function criarPedra(opc = {}) {
  const r = aleatorio(opc.semente ?? 3), vr = v3(opc, 3), raiz = grupo('pedra'), c = opc.cor ?? [PAL.pedra, PAL.rocha, PAL.cinza][vr];
  const g = new THREE.IcosahedronGeometry(0.5, 1), p = g.attributes.position;
  const sx = r.faixa(0, 9), sy = r.faixa(0, 9);
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); const k = 0.86 + 0.14 * Math.sin(x * 7 + sx) * Math.cos(z * 6 + sy) + 0.08 * Math.sin(y * 9 + sx); p.setXYZ(i, x * k, y * k * 0.8, z * k); }
  g.computeVertexNormals(); g.computeBoundingBox(); g.translate(0, -g.boundingBox.min.y, 0);
  const m = peca(g, c); raiz.add(m, sombraDeChao(0.6));
  if (vr === 1) raiz.add(peca(g.clone(), PAL.pedra, { x: 0.55, z: 0.2, esc: 0.5 }));
  if (vr === 2) raiz.add(esfera(0.12, PAL.verde, { x: 0, y: 0.78, z: 0.05, esc: [1.8, 0.4, 1.6] }));
  return embalar('pedra', 'Pedra', 'natureza', raiz);
}

export function criarMontanha(opc = {}) {
  const vr = v3(opc, 3), raiz = grupo('montanha'), c = opc.cor ?? [PAL.rocha, PAL.aco, PAL.roxo][vr];
  raiz.add(cone(2.2, 3.4, c, { y: 1.7, seg: 7 }), cone(1.5, 2.3, PAL.pedra, { x: 1.8, y: 1.15, z: 0.4, seg: 6 }));
  raiz.add(cone(0.78, 1.1, PAL.branco, { y: 2.85, seg: 7 }));
  if (vr === 1) raiz.add(cone(0.5, 0.7, PAL.gelo, { x: 1.8, y: 1.95, z: 0.4, seg: 6 }));
  raiz.add(sombraDeChao(3.2));
  return embalar('montanha', 'Montanha', 'natureza', raiz);
}

// Nuvem flutuante (base em y=0): sobe e desce devagar.
export function criarNuvem(opc = {}) {
  const vr = v3(opc, 3), raiz = grupo('nuvem'), c = opc.cor ?? [PAL.branco, PAL.lilas, PAL.gelo][vr];
  const f = pivo('flutua'); f.position.y = 0.07;
  [[0, 0.3, 0, 0.35], [0.4, 0.22, 0, 0.27], [-0.4, 0.2, 0, 0.25], [0.15, 0.5, 0.05, 0.25], [-0.15, 0.4, 0.1, 0.22]].forEach(([x, y, z, rr]) => f.add(esfera(rr, c, { x, y, z, rim: 0.2 })));
  raiz.add(f);
  return embalar('nuvem', 'Nuvem', 'natureza', raiz, (t) => { f.position.y = 0.07 + Math.sin(t * 0.8) * 0.05; f.position.x = Math.sin(t * 0.4) * 0.08; }, { flutua: true });
}

export function criarCacto(opc = {}) {
  const vr = v3(opc, 3), raiz = grupo('cacto'), c = opc.cor ?? PAL.verde;
  raiz.add(cilindro(0.16, 0.18, 1.1, c, { y: 0.55 }), esfera(0.16, c, { y: 1.1 }));
  if (vr !== 2) { raiz.add(cilindro(0.08, 0.08, 0.3, c, { x: 0.28, y: 0.55, rot: [0, 0, Math.PI / 2] }), cilindro(0.08, 0.08, 0.35, c, { x: 0.4, y: 0.72 }), esfera(0.08, c, { x: 0.4, y: 0.9 })); }
  if (vr === 1) { raiz.add(cilindro(0.07, 0.07, 0.26, c, { x: -0.26, y: 0.4, rot: [0, 0, Math.PI / 2] }), cilindro(0.07, 0.07, 0.3, c, { x: -0.38, y: 0.55 }), esfera(0.07, c, { x: -0.38, y: 0.7 })); }
  raiz.add(esfera(0.05, PAL.rosa, { x: 0, y: 1.25, esc: [1, 0.7, 1] }), cilindro(0.2, 0.22, 0.16, PAL.tijolo, { y: 0.08 }), sombraDeChao(0.45));
  return embalar('cacto', 'Cacto', 'natureza', raiz);
}

export function criarCogumelo(opc = {}) {
  const vr = v3(opc, 3), raiz = grupo('cogumelo'), c = opc.cor ?? [PAL.vermelho, PAL.roxo, PAL.laranja][vr];
  raiz.add(torno([[0.001, 0], [0.12, 0], [0.09, 0.15], [0.1, 0.32]], PAL.branco));
  const topo = torno([[0.001, 0.0], [0.34, 0.0], [0.36, 0.06], [0.3, 0.2], [0.18, 0.3], [0.001, 0.34]], c, { y: 0.3 });
  raiz.add(topo);
  [[0.15, 0.2], [-0.12, 0.24], [0.02, 0.3], [-0.2, 0.08], [0.1, -0.2]].forEach(([x, z], i) => raiz.add(esfera(0.045, PAL.branco, { x, y: 0.3 + 0.34 * Math.sqrt(Math.max(0, 1 - (Math.hypot(x, z) / 0.36) ** 2)) + 0.005, z, esc: [1, 0.5, 1] })));
  raiz.add(sombraDeChao(0.4));
  return embalar('cogumelo', 'Cogumelo', 'natureza', raiz, (t) => { topo.scale.y = 1 + Math.sin(t * 2) * 0.03; });
}
