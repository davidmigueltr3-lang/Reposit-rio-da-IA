// Personagens: pessoa (adulto/criança/cabelo longo), astronauta, robô-amigo, alienígena, gato, cachorro, pássaro, peixe.
// Os de duas pernas usam o esqueleto de _bipede.js e aceitam as ações: parado, andar, correr, acenar, pular, dancar.
import { PAL, PELES, CABELOS } from '../nucleo/paleta.js';
import { aleatorio } from '../nucleo/aleatorio.js';
import { caixa, bloco, cilindro, esfera, cone, capsula, toro, grupo, pivo, sombraDeChao, embalar } from '../nucleo/formas.js';
import { matBrilho } from '../nucleo/material.js';
import { bipede, ACOES_BIPEDE } from './_bipede.js';
const v3 = (opc, n) => (opc.variante ?? 0) % n;
export { ACOES_BIPEDE };

function rosto(b, k, { olho = PAL.tinta, tamOlho = 0.016, boca = true } = {}) {
  const c = b.cabecaCentro;
  for (const s of [-1, 1]) b.cabeca.add(esfera(tamOlho * k, olho, { x: s * 0.42 * c, y: c * 1.0, z: c * 0.9, esc: [1, 1.3, 0.6] }), esfera(0.008 * k, PAL.branco, { x: s * 0.42 * c + 0.004 * k, y: c * 1.03, z: c * 0.97 }));
  if (boca) b.cabeca.add(caixa(0.05 * k, 0.012 * k, 0.01 * k, PAL.coral, { y: c * 0.6, z: c * 0.97, raio: 0.5 }));
  b.cabeca.add(esfera(0.02 * k, PAL.rosa, { x: 0.65 * c, y: c * 0.78, z: c * 0.75, esc: [1, 0.6, 0.3], op: 0.7 }), esfera(0.02 * k, PAL.rosa, { x: -0.65 * c, y: c * 0.78, z: c * 0.75, esc: [1, 0.6, 0.3], op: 0.7 }));
}

// Pessoa: 0 adulto (cabelo curto), 1 criança, 2 adulto de cabelo longo. Pele, cabelo e roupa saem da semente (ou de opc.pele/cabelo/camisa/calca).
export function criarPessoa(opc = {}) {
  const vr = v3(opc, 3), r = aleatorio(opc.semente ?? 1);
  const pele = opc.pele ?? PAL[r.escolher(PELES)], cab = opc.cabelo ?? PAL[r.escolher(CABELOS)];
  const camisa = opc.camisa ?? r.escolher([PAL.azul, PAL.coral, PAL.verde, PAL.roxo, PAL.amarelo, PAL.turquesa]), calca = opc.calca ?? r.escolher([PAL.grafite, PAL.anil, PAL.marrom, PAL.aco]);
  const crianca = vr === 1, altura = opc.altura ?? (crianca ? 1.1 : 1.75 * r.faixa(0.96, 1.06));
  const b = bipede({ altura, pele, camisa, calca, cabeca: crianca ? 0.15 : 0.125, largura: crianca ? 0.9 : 1, sapato: r.escolher([PAL.tinta, PAL.branco, PAL.vermelho]) });
  const k = altura / 1.75, c = b.cabecaCentro;
  rosto(b, k);
  b.cabeca.add(esfera(c * 1.08, cab, { y: c * 1.18, z: -c * 0.16, esc: [1, 0.9, 1] }));
  if (vr === 2) b.cabeca.add(esfera(c * 0.95, cab, { y: c * 0.35, z: -c * 0.4, esc: [1.05, 1.6, 0.75] }));
  if (vr === 0 && r.sim(0.5)) b.cabeca.add(cilindro(c * 1.15, c * 1.15, 0.015, PAL.vermelho, { y: c * 1.55, z: c * 0.2, esc: [1, 1, 1] }), esfera(c * 0.98, PAL.vermelho, { y: c * 1.3, z: -c * 0.05, esc: [1, 0.55, 1] }));
  if (crianca) b.cabeca.add(esfera(0.04 * k, cab, { y: c * 2.0, z: -c * 0.1 }));
  return embalar('pessoa', 'Pessoa', 'personagens', b.raiz, (t, a) => b.pose(t, a), { acoes: ACOES_BIPEDE });
}

// Astronauta: traje branco, capacete de vidro, mochila de oxigênio.
export function criarAstronauta(opc = {}) {
  const vr = v3(opc, 3), acento = opc.cor ?? [PAL.laranja, PAL.azul, PAL.magenta][vr];
  const b = bipede({ altura: 1.75, pele: PAL.branco, camisa: PAL.branco, calca: PAL.gelo, sapato: PAL.grafite, braco: PAL.branco, largura: 1.25, cabeca: 0.15 });
  const c = b.cabecaCentro, k = 1;
  b.cabeca.children[0].material = b.cabeca.children[0].material; // crânio branco por baixo
  b.cabeca.add(esfera(c * 1.35, PAL.vidro, { y: c, op: 0.45, espelho: 1, rim: 0.9 }), esfera(c * 0.9, PAL.tinta, { y: c, z: c * 0.12, esc: [1, 0.9, 0.7] }), toro(c * 1.0, 0.025, acento, { y: c * 0.1, rot: [Math.PI / 2, 0, 0] }));
  for (const s of [-1, 1]) b.cabeca.add(esfera(0.02, PAL.ciano, { x: s * c * 0.38, y: c * 1.05, z: c * 1.0, emissivo: 1, esc: [1, 1.3, 0.5] }));
  b.tronco.add(caixa(0.34, 0.45, 0.2, PAL.prata, { y: 0.3, z: -0.2, raio: 0.2 }), caixa(0.14, 0.12, 0.04, acento, { y: 0.4, z: 0.11, raio: 0.3 }), esfera(0.02, PAL.verde, { x: 0.05, y: 0.4, z: 0.14, emissivo: 1 }), cilindro(0.1, 0.1, 0.05, acento, { y: 0.0, rot: [0, 0, 0] }));
  for (const l of ['E', 'D']) { b['ante' + l].add(cilindro(0.052, 0.052, 0.03, acento, { y: -0.0 })); }
  return embalar('astronauta', 'Astronauta', 'personagens', b.raiz, (t, a) => b.pose(t, a === 'parado' || !a ? 'parado' : a), { acoes: ACOES_BIPEDE });
}

// Robô-amigo: cabeça em caixa, olhos de LED, antena que pisca.
export function criarRoboAmigo(opc = {}) {
  const vr = v3(opc, 3), c0 = opc.cor ?? [PAL.turquesa, PAL.laranja, PAL.rosa][vr];
  const b = bipede({ altura: 1.2, pele: PAL.prata, camisa: c0, calca: PAL.aco, sapato: PAL.grafite, braco: PAL.prata, cabeca: 0.14, largura: 1.15 });
  const c = b.cabecaCentro; b.cabeca.children.splice(0, b.cabeca.children.length);
  b.cabeca.add(caixa(c * 2.1, c * 1.8, c * 1.9, PAL.prata, { y: c, raio: 0.25, espelho: 0.6 }), caixa(c * 1.7, c * 0.8, 0.02, PAL.tinta, { y: c * 1.05, z: c * 0.96, raio: 0.3 }), esfera(c * 0.22, PAL.ciano, { x: -c * 0.45, y: c * 1.05, z: c * 1.0, emissivo: 1, esc: [1, 1.2, 0.3] }), esfera(c * 0.22, PAL.ciano, { x: c * 0.45, y: c * 1.05, z: c * 1.0, emissivo: 1, esc: [1, 1.2, 0.3] }), cilindro(0.012, 0.012, c * 0.7, PAL.aco, { y: c * 2.25 }));
  const led = esfera(0.03, PAL.vermelho, { y: c * 2.65, emissivo: 1 }); b.cabeca.add(led, cilindro(c * 0.2, c * 0.2, c * 0.4, PAL.aco, { x: c * 1.1, y: c, rot: [0, 0, Math.PI / 2] }), cilindro(c * 0.2, c * 0.2, c * 0.4, PAL.aco, { x: -c * 1.1, y: c, rot: [0, 0, Math.PI / 2] }));
  b.tronco.add(caixa(0.14, 0.14, 0.03, PAL.tinta, { y: 0.35, z: 0.1 * 1.0 + 0.0 }), esfera(0.025, PAL.verde, { x: -0.03, y: 0.35, z: 0.115, emissivo: 1 }), esfera(0.025, PAL.amarelo, { x: 0.03, y: 0.35, z: 0.115, emissivo: 1 }));
  return embalar('robo-amigo', 'Robô-amigo', 'personagens', b.raiz, (t, a) => { b.pose(t, a); led.visible = Math.sin(t * 6) > -0.3; }, { acoes: ACOES_BIPEDE });
}

// Alienígena: cabeça grande, olhos enormes, antenas com bolinhas.
export function criarAlienigena(opc = {}) {
  const vr = v3(opc, 3), pele = opc.cor ?? [PAL.limao, PAL.lilas, PAL.turquesa][vr], rr = aleatorio(opc.semente ?? 3);
  const b = bipede({ altura: 1.3, pele, camisa: [PAL.roxo, PAL.magenta, PAL.anil][vr], calca: PAL.violeta, cabeca: 0.22, largura: 0.8, sapato: PAL.violeta });
  const c = b.cabecaCentro; b.cabeca.children[0].scale.set(1.05, 1.15, 1);
  for (const s of [-1, 1]) { b.cabeca.add(esfera(c * 0.34, PAL.tinta, { x: s * c * 0.45, y: c * 1.0, z: c * 0.8, esc: [1, 1.5, 0.5], rot: [0, 0, s * 0.4] }), esfera(c * 0.09, PAL.branco, { x: s * c * 0.4, y: c * 1.15, z: c * 1.05 })); b.cabeca.add(cilindro(0.008, 0.008, c * 0.9, pele, { x: s * c * 0.4, y: c * 2.0, rot: [0, 0, -s * 0.3] }), esfera(0.03, PAL.amarelo, { x: s * c * 0.55, y: c * 2.5, emissivo: 0.9 })); }
  const antenas = b.cabeca.children.slice(-4).map((an) => [an, an.rotation.z]);
  return embalar('alienigena', 'Alienígena', 'personagens', b.raiz, (t, a) => { b.pose(t, a); for (const [i, [an, z0]] of antenas.entries()) an.rotation.z = z0 + Math.sin(t * 3 + i) * 0.06; }, { acoes: ACOES_BIPEDE });
}

// Quadrúpede (gato, cachorro): corpo, cabeça, 4 patas com articulação, rabo. Ações: parado, andar, correr.
function quadrupede(id, nome, o) {
  const s = o.escala ?? 1, raiz = grupo(id), cor = o.cor, claro = o.claro ?? PAL.branco;
  const corpo = pivo('corpo'); corpo.position.y = 0.34 * s;
  corpo.add(capsula(0.13 * s, 0.38 * s * o.comp, cor, { rot: [Math.PI / 2, 0, 0], esc: [1, 1, 1] }), esfera(0.11 * s, claro, { y: -0.04 * s, z: 0.12 * s * o.comp, esc: [1, 0.8, 0.9] }));
  const cab = pivo('cabeca'); cab.position.set(0, 0.12 * s, 0.32 * s * o.comp); cab.add(esfera(0.12 * s, cor, { y: 0.03 * s }), esfera(0.06 * s, claro, { y: -0.005 * s, z: 0.09 * s, esc: [1, 0.8, 1] }), esfera(0.022 * s, PAL.tinta, { y: 0.012 * s, z: 0.145 * s }));
  for (const sd of [-1, 1]) { cab.add(esfera(0.016 * s, PAL.tinta, { x: sd * 0.05 * s, y: 0.07 * s, z: 0.1 * s, esc: [1, 1.2, 0.5] })); cab.add(...o.orelha(s, sd, cor)); }
  corpo.add(cab);
  const patas = [];
  for (const [x, z] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { const p = pivo('pata'); p.position.set(x * 0.08 * s, -0.04 * s, z * 0.17 * s * o.comp); p.add(capsula(0.035 * s, 0.17 * s, cor, { y: -0.12 * s })); p.add(esfera(0.04 * s, claro, { y: -0.27 * s, z: 0.01 * s, esc: [1, 0.7, 1.3] })); corpo.add(p); patas.push([p, z, x]); }
  const rabo = pivo('rabo'); rabo.position.set(0, 0.05 * s, -0.2 * s * o.comp); rabo.rotation.x = o.rabo ?? -0.9; rabo.add(capsula(0.026 * s, 0.28 * s, cor, { y: 0.14 * s })); corpo.add(rabo);
  raiz.add(corpo, sombraDeChao(0.35 * s, { esticar: 1 }));
  raiz.rotation.y = 0;
  const pai = grupo(id + '-pai'); pai.add(raiz);
  return embalar(id, nome, 'personagens', pai, (t, acao = 'parado') => {
    const f = acao === 'correr' ? 11 : 6, amp = acao === 'parado' ? 0 : acao === 'correr' ? 0.9 : 0.5;
    patas.forEach(([p, z, x], i) => { const ph = t * f + (z > 0 ? 0 : Math.PI) + (x > 0 ? 0 : Math.PI * 0.5); p.rotation.x = Math.sin(ph) * amp; });
    corpo.position.y = 0.34 * s + (amp ? Math.abs(Math.sin(t * f)) * 0.025 * s : Math.sin(t * 1.8) * 0.004);
    cab.rotation.y = Math.sin(t * 0.8) * (amp ? 0.05 : 0.25); cab.rotation.x = Math.sin(t * 1.1) * 0.05;
    rabo.rotation.z = Math.sin(t * (o.balanco ?? 5)) * 0.4; corpo.rotation.x = amp ? Math.sin(t * f) * 0.03 : 0;
  }, { acoes: ['parado', 'andar', 'correr'] });
}

const PELOS = { gato: [PAL.laranja, PAL.grafite, PAL.cinza], cachorro: [PAL.madeira, PAL.branco, PAL.grafite] };
export function criarGato(opc = {}) {
  const vr = v3(opc, 3);
  return quadrupede('gato', 'Gato', { cor: opc.cor ?? PELOS.gato[vr], claro: vr === 1 ? PAL.branco : PAL.areia, comp: 1, escala: 1, rabo: -0.5, balanco: 2.5,
    orelha: (s, sd, c) => [cone(0.04 * s, 0.1 * s, c, { x: sd * 0.07 * s, y: 0.16 * s, z: -0.01 * s, rot: [0, 0, -sd * 0.25] })] });
}
export function criarCachorro(opc = {}) {
  const vr = v3(opc, 3);
  return quadrupede('cachorro', 'Cachorro', { cor: opc.cor ?? PELOS.cachorro[vr], claro: vr === 1 ? PAL.madeira : PAL.areia, comp: 1.15, escala: 1.25, rabo: -1.0, balanco: 9,
    orelha: (s, sd, c) => [esfera(0.045 * s, PAL.madeiraEscura, { x: sd * 0.11 * s, y: 0.06 * s, z: -0.02 * s, esc: [0.5, 1.5, 0.9] })] });
}

// Pássaro: corpo, cabeça, bico, asas que batem (acao "voar" bate rápido e sobe). Pernas de palito.
export function criarPassaro(opc = {}) {
  const vr = v3(opc, 3), c = opc.cor ?? [PAL.azul, PAL.vermelho, PAL.amarelo][vr], raiz = grupo('passaro');
  const corpo = pivo('corpo'); corpo.position.y = 0.26;
  corpo.add(esfera(0.13, c, { esc: [0.9, 0.95, 1.25] }), esfera(0.08, PAL.branco, { y: -0.04, z: 0.06, esc: [1, 1, 1.2] }));
  const cab = pivo('cabeca'); cab.position.set(0, 0.12, 0.1); cab.add(esfera(0.08, c), cone(0.03, 0.07, PAL.laranja, { z: 0.09, rot: [Math.PI / 2, 0, 0] }), esfera(0.014, PAL.tinta, { x: 0.05, y: 0.02, z: 0.05 }), esfera(0.014, PAL.tinta, { x: -0.05, y: 0.02, z: 0.05 }));
  corpo.add(cab, cone(0.05, 0.22, c, { z: -0.24, y: 0.0, rot: [-Math.PI / 2 - 0.3, 0, 0], esc: [1.6, 1, 0.4] }));
  const asas = [1, -1].map((s) => { const a = pivo('asa'); a.position.set(s * 0.1, 0.03, 0); a.add(esfera(0.09, vr === 0 ? PAL.anil : PAL.coral, { x: s * 0.1, esc: [1.5, 0.3, 0.9] })); corpo.add(a); return a; });
  raiz.add(corpo, cilindro(0.008, 0.008, 0.16, PAL.laranja, { x: 0.04, y: 0.08 }), cilindro(0.008, 0.008, 0.16, PAL.laranja, { x: -0.04, y: 0.08 }), sombraDeChao(0.2));
  return embalar('passaro', 'Pássaro', 'personagens', raiz, (t, a = 'parado') => {
    const voo = a === 'voar'; const f = voo ? 16 : 0;
    asas.forEach((w, i) => { w.rotation.z = (i ? -1 : 1) * (voo ? Math.sin(t * f) * 0.9 + 0.2 : 0.0) * -1; }); corpo.position.y = 0.26 + (voo ? 0.3 + Math.sin(t * f) * 0.03 : 0);
    cab.rotation.x = voo ? 0 : Math.max(0, Math.sin(t * 2.2)) * 0.5; cab.rotation.y = voo ? 0 : Math.sin(t * 0.9) * 0.4;
  }, { acoes: ['parado', 'voar'] });
}

// Peixe: nada no lugar (flutua), cauda e nadadeiras ondulam.
export function criarPeixe(opc = {}) {
  const vr = v3(opc, 3), c = opc.cor ?? [PAL.laranja, PAL.azul, PAL.magenta][vr], raiz = grupo('peixe');
  const g = pivo('g'); g.position.y = 0.3;
  g.add(esfera(0.22, c, { esc: [0.7, 0.9, 1.5] }), esfera(0.1, PAL.branco, { y: -0.05, z: 0.12, esc: [0.8, 0.7, 1.6] }), esfera(0.035, PAL.branco, { x: 0.12, y: 0.05, z: 0.25 }), esfera(0.02, PAL.tinta, { x: 0.14, y: 0.05, z: 0.265 }), esfera(0.035, PAL.branco, { x: -0.12, y: 0.05, z: 0.25 }), esfera(0.02, PAL.tinta, { x: -0.14, y: 0.05, z: 0.265 }));
  const cauda = pivo('cauda'); cauda.position.z = -0.3; cauda.add(cone(0.16, 0.26, PAL.amarelo, { z: -0.12, rot: [-Math.PI / 2, 0, 0], esc: [1, 1, 0.25] })); g.add(cauda, cone(0.09, 0.2, PAL.amarelo, { y: 0.22, z: -0.02, rot: [0.4, 0, 0], esc: [0.3, 1, 1] }));
  const nad = [1, -1].map((s) => { const n = pivo('nad'); n.position.set(s * 0.15, -0.04, 0.05); n.add(cone(0.07, 0.15, PAL.amarelo, { x: s * 0.07, rot: [0, 0, -s * Math.PI / 2], esc: [1, 1, 0.3] })); g.add(n); return n; });
  raiz.add(g);
  return embalar('peixe', 'Peixe', 'personagens', raiz, (t) => { cauda.rotation.y = Math.sin(t * 7) * 0.5; g.rotation.y = Math.sin(t * 3.5) * 0.1; g.position.y = 0.3 + Math.sin(t * 1.5) * 0.04; nad.forEach((n, i) => (n.rotation.z = Math.sin(t * 6 + i) * 0.25)); }, { flutua: true });
}
