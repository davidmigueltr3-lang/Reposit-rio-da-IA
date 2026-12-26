// Tecnologia: robô de esteiras, drone, antena parabólica, painel solar, computador, servidor.
import { PAL } from '../nucleo/paleta.js';
import { caixa, bloco, cilindro, esfera, cone, toro, torno, grupo, pivo, sombraDeChao, embalar, peca } from '../nucleo/formas.js';
import { matBrilho } from '../nucleo/material.js';
import * as THREE from 'three';
const v3 = (opc, n) => (opc.variante ?? 0) % n;

// Robô de esteiras: esteiras com garras que andam, torre com câmera, braço.
export function criarRoboEsteiras(opc = {}) {
  const vr = v3(opc, 3), raiz = grupo('robo'), c = opc.cor ?? [PAL.laranja, PAL.verde, PAL.azul][vr];
  const garras = [];
  for (const s of [-1, 1]) { const e = grupo('esteira'); e.position.x = s * 0.42; e.add(caixa(0.2, 0.28, 1.1, PAL.grafite, { y: 0.17, raio: 0.45 }), cilindro(0.17, 0.17, 0.2, PAL.aco, { y: 0.17, z: 0.45, rot: [0, 0, Math.PI / 2] }), cilindro(0.17, 0.17, 0.2, PAL.aco, { y: 0.17, z: -0.45, rot: [0, 0, Math.PI / 2] }));
    for (let i = 0; i < 12; i++) { const g = bloco(0.24, 0.035, 0.07, PAL.tinta); e.add(g); garras.push(g); } raiz.add(e); }
  const corpo = pivo('corpo'); corpo.add(caixa(0.8, 0.3, 0.95, c, { y: 0.45, raio: 0.15 }), caixa(0.5, 0.2, 0.45, c, { y: 0.72, z: -0.1, raio: 0.2 }), bloco(0.55, 0.03, 0.03, PAL.grafite, { y: 0.4, z: 0.48 }));
  const cab = pivo('cabeca'); cab.position.y = 0.95; cab.add(cilindro(0.04, 0.04, 0.2, PAL.aco, { y: -0.1 }), caixa(0.32, 0.2, 0.26, PAL.prata, { raio: 0.3 }), esfera(0.07, PAL.tinta, { z: 0.13 }), esfera(0.04, PAL.ciano, { z: 0.17, emissivo: 1 }));
  const bra = pivo('braco'); bra.position.set(0.3, 0.65, 0.3); bra.add(cilindro(0.04, 0.04, 0.5, PAL.aco, { y: 0.25, z: 0.0 })); const ant = pivo('ant'); ant.position.y = 0.5; ant.add(cilindro(0.035, 0.035, 0.4, PAL.aco, { z: 0.2, rot: [Math.PI / 2, 0, 0] }), caixa(0.1, 0.05, 0.1, PAL.tinta, { z: 0.45 })); bra.add(ant);
  const led = esfera(0.03, PAL.verde, { x: -0.25, y: 0.62, z: 0.3, emissivo: 1 });
  raiz.add(corpo, cab, bra, led, sombraDeChao(0.9, { esticar: 0.8 }));
  return embalar('robo-esteiras', 'Robô de esteiras', 'tecnologia', raiz, (t, a) => { const v = a === 'parado' ? 0 : 1; garras.forEach((g, i) => { const u = ((i / 12 + (t * 0.5 * v) % 1) % 1); const per = 2 * 0.9 + 2 * Math.PI * 0.17; let d = u * per; const L = 0.9; if (d < L) { g.position.set(0, 0.34, 0.45 - d + 0.0 - 0.45 + 0.45 - 0.0); g.position.z = -0.45 + (L - d) * 1.0 - (L - d) * 0 + 0; g.position.z = 0.45 - d; g.position.y = 0.34; g.rotation.x = 0; } else if (d < L + Math.PI * 0.17) { const a2 = (d - L) / 0.17; g.position.set(0, 0.17 + Math.cos(a2) * 0.17, -0.45 - Math.sin(a2) * 0.17); g.rotation.x = a2; } else if (d < 2 * L + Math.PI * 0.17) { g.position.set(0, 0.0, -0.45 + (d - L - Math.PI * 0.17)); g.rotation.x = Math.PI; } else { const a2 = (d - 2 * L - Math.PI * 0.17) / 0.17; g.position.set(0, 0.17 - Math.cos(a2) * 0.17, 0.45 + Math.sin(a2) * 0.17); g.rotation.x = Math.PI + a2; } }); cab.rotation.y = Math.sin(t * 0.9) * 0.7; ant.rotation.x = -0.4 + Math.sin(t * 1.4) * 0.35; led.visible = Math.sin(t * 5) > -0.4; });
}

// Drone: 4 hélices, câmera, luzes piscando; paira.
export function criarDrone(opc = {}) {
  const vr = v3(opc, 3), raiz = grupo('drone'), c = opc.cor ?? [PAL.branco, PAL.grafite, PAL.vermelho][vr];
  const g = pivo('g'); g.position.y = 0.6; const helices = [];
  g.add(caixa(0.4, 0.12, 0.4, c, { raio: 0.3 }), esfera(0.08, PAL.tinta, { y: -0.1, z: 0.1 }), esfera(0.03, PAL.ciano, { y: -0.11, z: 0.17, emissivo: 1 }));
  for (const [x, z] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { g.add(cilindro(0.015, 0.015, 0.36, PAL.grafite, { x: x * 0.2, z: z * 0.2, rot: [Math.PI / 2, x * z * Math.PI / 4 * 1, 0] }).clone()); const h = pivo('h'); h.position.set(x * 0.36, 0.05, z * 0.36); h.add(cilindro(0.03, 0.03, 0.04, PAL.aco), bloco(0.42, 0.01, 0.05, PAL.tinta)); g.add(h); helices.push(h); g.add(esfera(0.02, z > 0 ? PAL.verde : PAL.vermelho, { x: x * 0.36, y: 0.0, z: z * 0.36 + z * 0.06, emissivo: 1 })); }
  raiz.add(g, sombraDeChao(0.4, { op: 0.25 }));
  return embalar('drone', 'Drone', 'tecnologia', raiz, (t) => { helices.forEach((h, i) => (h.rotation.y = t * 40 * (i % 2 ? 1 : -1))); g.position.y = 0.6 + Math.sin(t * 1.6) * 0.04; g.rotation.x = Math.sin(t * 1.1) * 0.05; g.rotation.z = Math.sin(t * 0.8) * 0.05; }, { flutua: true });
}

// Antena parabólica / radar: prato que gira.
export function criarRadar(opc = {}) {
  const vr = v3(opc, 3), raiz = grupo('radar'), c = opc.cor ?? [PAL.branco, PAL.aco, PAL.gelo][vr];
  raiz.add(cilindro(0.35, 0.45, 0.2, PAL.grafite, { y: 0.1 }), cilindro(0.08, 0.1, 0.6, PAL.aco, { y: 0.5 }));
  const cab = pivo('cab'); cab.position.y = 0.85; const prato = pivo('prato'); prato.rotation.x = -0.5;
  prato.add(torno([[0.001, 0], [0.3, 0.06], [0.6, 0.2], [0.62, 0.22], [0.0, 0.01]], c, { rot: [Math.PI / 2, 0, 0], z: 0 }), cilindro(0.015, 0.015, 0.45, PAL.aco, { z: 0.22, rot: [Math.PI / 2, 0, 0] }), esfera(0.04, PAL.vermelho, { z: 0.46, emissivo: 1 }));
  prato.children[0].rotation.set(Math.PI / 2, 0, 0); prato.children[0].position.z = -0.05;
  cab.add(prato, caixa(0.3, 0.2, 0.2, PAL.aco, { y: -0.08, z: -0.05 })); raiz.add(cab, sombraDeChao(0.7));
  return embalar('radar', 'Antena radar', 'tecnologia', raiz, (t) => { cab.rotation.y = t * 0.8; prato.rotation.x = -0.5 + Math.sin(t * 0.5) * 0.1; });
}

// Painel solar inclinado no suporte.
export function criarPainelSolar(opc = {}) {
  const vr = v3(opc, 3), raiz = grupo('painel'), c = opc.cor ?? [PAL.azul, PAL.anil, PAL.grafite][vr];
  raiz.add(cilindro(0.04, 0.05, 0.7, PAL.aco, { y: 0.35 }), cilindro(0.25, 0.3, 0.06, PAL.grafite, { y: 0.03 }));
  const pl = pivo('pl'); pl.position.y = 0.75; pl.rotation.x = -0.6;
  pl.add(caixa(1.4, 0.05, 0.9, PAL.prata, { raio: 0.3 }), bloco(1.32, 0.02, 0.82, c, { y: 0.03, espelho: 0.9 }));
  for (let i = 1; i < 4; i++) pl.add(bloco(0.012, 0.025, 0.82, PAL.gelo, { x: -0.66 + i * 0.33, y: 0.035 })); for (let i = 1; i < 3; i++) pl.add(bloco(1.32, 0.025, 0.012, PAL.gelo, { z: -0.41 + i * 0.27, y: 0.035 }));
  raiz.add(pl, sombraDeChao(0.9, { esticar: 1.2 }));
  return embalar('painel-solar', 'Painel solar', 'tecnologia', raiz, (t) => { pl.rotation.x = -0.6 + Math.sin(t * 0.4) * 0.12; });
}

// Computador: monitor + teclado; a tela mostra um cursor piscando.
export function criarComputador(opc = {}) {
  const vr = v3(opc, 3), raiz = grupo('pc'), c = opc.cor ?? [PAL.grafite, PAL.branco, PAL.roxo][vr];
  raiz.add(caixa(0.9, 0.55, 0.06, c, { y: 0.6, raio: 0.3 }), bloco(0.82, 0.47, 0.02, PAL.tinta, { y: 0.6, z: 0.035 }), cilindro(0.04, 0.05, 0.2, PAL.aco, { y: 0.2 }), cilindro(0.2, 0.22, 0.03, PAL.aco, { y: 0.015 }), caixa(0.6, 0.03, 0.22, c, { y: 0.015, z: 0.45, raio: 0.3 }));
  for (let i = 0; i < 3; i++) raiz.add(bloco(0.4 - i * 0.07, 0.025, 0.012, [PAL.ciano, PAL.verde, PAL.rosa][i], { x: -0.14 - i * 0.0 + (0.4 - i * 0.07) * 0.5 - 0.2, y: 0.74 - i * 0.07, z: 0.05, emissivo: 0.9 }));
  const cur = bloco(0.03, 0.05, 0.012, PAL.branco, { x: -0.2, y: 0.5, z: 0.05, emissivo: 1 });
  const hal = esfera(0.5, PAL.ciano, {}); hal.material = matBrilho(PAL.ciano, 0.12); hal.position.set(0, 0.6, 0.2); hal.userData.semMedida = true;
  raiz.add(cur, hal, sombraDeChao(0.6));
  return embalar('computador', 'Computador', 'tecnologia', raiz, (t) => { cur.visible = Math.sin(t * 6) > 0; });
}

// Servidor: rack com luzes que piscam em sequência.
export function criarServidor(opc = {}) {
  const vr = v3(opc, 3), raiz = grupo('servidor'), c = opc.cor ?? [PAL.grafite, PAL.aco, PAL.violeta][vr];
  raiz.add(caixa(0.7, 1.7, 0.8, c, { y: 0.85, raio: 0.04 })); const luzes = [];
  for (let i = 0; i < 8; i++) { raiz.add(bloco(0.6, 0.14, 0.02, PAL.tinta, { y: 0.2 + i * 0.19, z: 0.41 })); for (let j = 0; j < 3; j++) { const l = esfera(0.016, [PAL.verde, PAL.ciano, PAL.amarelo][j], { x: -0.2 + j * 0.06, y: 0.2 + i * 0.19, z: 0.425, emissivo: 1 }); raiz.add(l); luzes.push(l); } raiz.add(bloco(0.22, 0.015, 0.012, PAL.prata, { x: 0.15, y: 0.2 + i * 0.19, z: 0.425 })); }
  raiz.add(sombraDeChao(0.65));
  return embalar('servidor', 'Servidor', 'tecnologia', raiz, (t) => luzes.forEach((l, i) => { l.visible = Math.sin(t * (3 + (i % 5)) + i * 2.3) > -0.3; }));
}
