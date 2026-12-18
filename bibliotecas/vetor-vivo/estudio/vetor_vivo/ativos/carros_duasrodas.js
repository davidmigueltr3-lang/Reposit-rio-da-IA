// Moto (com piloto) e bicicleta (com ciclista) em vista lateral (v2). Mesmas regras de carros_base.js:
// 1 unidade = 1 metro, origem no centro entre as rodas, rodas em y = 0, olhando para +x. Pessoas genéricas.
//
// FIEL: proporções de moto média e de bicicleta urbana; garfo telescópico que comprime, balança traseira, motor com aletas,
//       pedalada com as pernas dobrando para a frente (cinemática de duas hastes), roda de bicicleta com raios finos.
// ESTILIZADO: quadro e carenagem simplificados, cabeças grandes de desenho, sem pinça/disco na bicicleta, cores saturadas.
//
// MOTO, camadas e movimento (kit/anim.js):
//   sombra ........ elipses no chão, acompanham o chassi
//   rodas ......... 2 pivôs (sobem no solavanco, o da frente primeiro) + aro que gira; o garfo inferior e a balança viajam COM a roda,
//                   o garfo superior fica no chassi: o garfo "telescopa" sozinho
//   chassi ........ heave e pitch por mola (suspensao): a moto toda passa do ponto e assenta
//   piloto ........ pivô no quadril: segue o chassi com atraso (pitch atrasado); cabeça pivô no pescoço, atrasa mais;
//                   braços por cinemática inversa até o guidão (a mão não sai do guidão enquanto o tronco balança)
//   cachecol ...... cadeia de 4 pivôs, cada um atrasado 0,06 s e com amplitude crescente
//   luzes ......... halos que respiram; espelho vibra com atraso; fumaça no escapamento (ciclo fechado)
// BICICLETA:
//   rodas ......... raios finos que giram, refletor âmbar nos raios, válvula; pneu e aro parados
//   transmissão ... coroa com dentes e corrente tracejada giram juntas; pedais ficam sempre na horizontal
//   ciclista ...... pernas por cinemática de duas hastes até os pedais (quadril balança com atraso); tronco e cabeça seguem com atraso;
//                   rabo de cavalo/echarpe em cadeia de 4 pivôs; braços por cinemática inversa até o guidão
import { COR, PELE, CABELO, tons } from '../kit/cor.js';
import { circulo, elipse, retangulo, anel, poligono, traco, grupo, pivo, empilhar, halo } from '../kit/forma.js';
import { recortar, volume, esfera, arco, brilho, haloEmAneis } from '../kit/detalhe.js';
import { cadeia, respirar, vaiEVolta } from '../kit/anim.js';
import { aleatorio } from '../kit/aleatorio.js';
import { daPeca } from '../kit/camadas.js'; // brilho do farol e da lanterna é da peça (assunto)
import { roda, suavizar, faixaArco, dobra2, suspensao, fumaca, animavel, opac, noTopo, solido, VIDRO } from './carros_base.js';

const TAU = Math.PI * 2;
const T = (h) => tons(h);
const BR = COR.branco;
const rad = (g) => (g * Math.PI) / 180;

// haste (braço ou perna) como volume que aponta para baixo no pivô; comprimento len, espessura w
const haste = (len, w, cor, o = {}) => volume(w, len, cor, { raio: w / 2, ancora: [0.5, 1], ...o });

// ---------- moto ----------
// opções: cor (moto), jaqueta, capacete, v (m/s, padrão 6), balanco, luzes {farol}, lod, semente
export function moto(o = {}) {
  const cor = COR[o.cor || 'laranja'], jaq = COR[o.jaqueta || 'turquesa'], cap = COR[o.capacete || 'magenta'];
  const v = o.v ?? 6, bal = o.balanco ?? 1, lod = o.lod || 'alto', alto = lod !== 'baixo', farolLigado = o.luzes?.farol ?? true;
  const fase = aleatorio((o.semente ?? 1) * 104729 + 7).faixa(0, TAU);
  const raiz = grupo('moto'), R = 0.31, X = 0.72;
  const S = suspensao({ freq: 12, amort: 5.2, vRef: v, xFrente: X, xTras: -X, w: 0.14, t0: 0.03 + 0.03 * (fase / TAU) });
  const L = [];

  // por trás: balança, escapamento com protetor térmico, motor com aletas, quadro
  L.push(traco([[-0.1, 0.4], [-0.5, 0.33]], 0.07, T(COR.cinza.sombra), { grad: 'liso' }));
  L.push(traco([[-0.5, 0.74], [-0.58, 0.4]], 0.05, COR.turquesa, { ponta: 'seca', grad: 'liso' }), traco([[-0.5, 0.74], [-0.54, 0.58]], 0.03, T(COR.cinza.luz), { ponta: 'seca', grad: 'liso' }));
  L.push(traco([[0.14, 0.34], [-0.5, 0.33], [-0.95, 0.43]], 0.07, T(COR.cinza.base), { grad: 'liso' }));
  L.push(volume(0.54, 0.13, COR.cinza, { raio: 0.06, x: -0.8, y: 0.46, rot: 8, z: 0.01 }), retangulo(0.46, 0.025, BR, { x: -0.8, y: 0.5, rot: 8, grad: 'liso', op: 0.6, z: 0.05 }));
  L.push(volume(0.56, 0.42, COR.grafite, { raio: 0.07, x: 0.02, y: 0.52 }));
  if (alto) {
    for (let i = 0; i < 5; i++) L.push(retangulo(0.05, 0.12, COR.cinza, { x: -0.18 + i * 0.09, y: 0.78, raio: 0.012, grad: 'v', z: 0.02 }));
    L.push(circulo(0.13, COR.cinza, { x: -0.02, y: 0.44, grad: 'r', z: 0.03 }), circulo(0.08, T(COR.grafite.base), { x: -0.02, y: 0.44, grad: 'r', z: 0.04 }), circulo(0.02, BR, { x: -0.05, y: 0.47, grad: 'liso', z: 0.05, op: 0.8 }));
  }
  L.push(traco([[-0.5, 0.78], [0.0, 0.84], [0.38, 0.96]], 0.06, T(cor.sombra), { grad: 'liso', z: 0.02 }));
  // para-lamas, tanque, banco, rabeta (volumes)
  L.push(faixaArco(-X, R, R + 0.03, R + 0.08, 20, 100, cor, { grad: 'liso', z: 0.04 }));
  L.push(solido(suavizar([[-0.18, 0.84, 0.06], [0.04, 1.04, 0.14], [0.4, 1.03, 0.1], [0.47, 0.88, 0.06], [0.22, 0.74, 0.06]]), cor));
  L.push(solido(suavizar([[-0.3, 0.84, 0.05], [-0.2, 0.9, 0.04], [0.1, 0.98, 0.04], [0.2, 0.84, 0.05]]), COR.grafite, { luz: false }));   // joelheira
  L.push(circulo(0.045, T(COR.cinza.base), { x: 0.08, y: 1.03, grad: 'd', z: 0.07 }), brilho(0.035, { x: 0.02, y: 1.0, rot: 20, op: 0.8, z: 0.08 }));
  L.push(solido(suavizar([[-0.98, 0.86, 0.05], [-0.9, 1.02, 0.12], [-0.34, 0.97, 0.05], [-0.28, 0.82, 0.05]]), cor));
  L.push(volume(0.62, 0.1, COR.grafite, { raio: 0.05, x: -0.52, y: 0.9, z: 0.09 }), retangulo(0.5, 0.02, T(COR.cinza.base), { x: -0.52, y: 0.9, grad: 'liso', z: 0.12, op: 0.7 }));
  L.push(traco([[-0.78, 1.0], [-0.84, 1.07], [-0.55, 1.05]], 0.03, COR.grafite, { grad: 'liso', z: 0.1 }));            // alça do carona
  L.push(retangulo(0.1, 0.07, BR, { x: -1.0, y: 0.8, raio: 0.02, grad: 'v', z: 0.06 }), retangulo(0.09, 0.1, COR.vermelho, { x: -1.0, y: 0.92, raio: 0.035, grad: 'v', z: 0.06 }));
  // roda traseira: coroa e corrente
  L.push(circulo(0.07, T(COR.cinza.luz), { x: -X, y: R, grad: 'r', z: 0.08 }), traco([[-0.02, 0.37], [-X, R + 0.07]], 0.015, COR.grafite, { grad: 'liso', z: 0.07 }), traco([[-0.02, 0.28], [-X, R - 0.07]], 0.015, COR.grafite, { grad: 'liso', z: 0.07 }));
  // pedaleira
  L.push(retangulo(0.16, 0.04, COR.grafite, { x: -0.08, y: 0.36, raio: 0.015, grad: 'v', z: 0.1 }));
  // garfo superior (no chassi), guidão com manopla, manete, espelho, painel e farol
  L.push(volume(0.07, 0.5, COR.cinza, { raio: 0.035, x: 0.5, y: 0.84, rot: 22, z: 0.12 }));
  L.push(traco([[0.47, 0.98], [0.4, 1.2], [0.54, 1.24]], 0.04, COR.grafite, { grad: 'liso', z: 0.14 }), retangulo(0.1, 0.05, COR.tinta, { x: 0.56, y: 1.24, raio: 0.02, grad: 'liso', z: 0.15 }), traco([[0.54, 1.27], [0.64, 1.21]], 0.012, T(COR.cinza.luz), { grad: 'liso', z: 0.15 }));
  const espelho = pivo(0.42, 1.22, [traco([[0, 0], [-0.04, 0.2]], 0.015, COR.grafite, { grad: 'liso' }), circulo(0.055, COR.grafite, { x: -0.04, y: 0.23, grad: 'r' }), circulo(0.042, VIDRO, { x: -0.04, y: 0.23, grad: 'd', z: 0.002 }), elipse(0.02, 0.008, BR, { x: -0.05, y: 0.25, rot: 30, grad: 'liso', z: 0.003, op: 0.8 })], { z: 0.16 });
  L.push(espelho);
  L.push(circulo(0.045, T(COR.tinta.base), { x: 0.5, y: 1.04, grad: 'liso', z: 0.14 }), circulo(0.03, T(COR.verde.luz), { x: 0.5, y: 1.04, grad: 'r', z: 0.15 }));
  // farol redondo
  L.push(circulo(0.15, COR.grafite, { x: 0.57, y: 0.97, grad: 'r', z: 0.13 }), circulo(0.125, COR.cinza, { x: 0.58, y: 0.97, grad: 'r', z: 0.14 }));
  const lente = animavel(grupo('lente', [circulo(0.108, COR.amarelo, { grad: 'r' }), circulo(0.058, BR, { grad: 'liso', z: 0.002 }), circulo(0.016, BR, { x: 0.03, y: 0.035, grad: 'liso', z: 0.004 })], { x: 0.585, y: 0.97, z: 0.16 }));
  L.push(lente);
  const halos = [];
  if (farolLigado) {
    halos.push(animavel(noTopo(halo(0.55, COR.amarelo.luz, 0.85, { x: 0.66, y: 0.97, z: 0.4 }))), animavel(noTopo(halo(0.5, COR.amarelo.luz, 0.28, { x: 1.4, y: 0.94, esc: [2.2, 0.5], z: 0.4 }))));
    const an = animavel(haloEmAneis(0.2, 3, T(COR.amarelo.base), 0.07, { x: 0.64, y: 0.97, z: 0.39 })); an.traverse((q) => { q.renderOrder = 8990; }); halos.push(an);
  }
  halos.push(animavel(noTopo(halo(0.35, COR.vermelho.luz, 0.5, { x: -1.04, y: 0.92, z: 0.4 }))));
  halos.forEach((h) => { h.userData.esc0 = [h.scale.x, h.scale.y]; });
  halos.forEach((h) => daPeca(h)); // farol, feixe e lanterna: brilhos da moto

  // piloto: pivô no quadril. Tronco (volume com listra refletiva), pescoço, cabeça com capacete, braços por IK, perna dobrada na pedaleira
  const quadril = [-0.46, 0.96], piloto = pivo(quadril[0], quadril[1], [], { z: 0.2 });
  const tronco = volume(0.3, 0.56, jaq, { raio: 0.13, ancora: [0.5, 0], rot: -34 });
  const ombro = [0.31, 0.456];
  const coxa = pivo(0, 0, [haste(0.5, 0.17, COR.anil, { rot: 0 })]);
  const canela = pivo(0, -0.5, [haste(0.46, 0.15, COR.anil), retangulo(0.25, 0.09, COR.grafite, { x: 0.05, y: -0.5, raio: 0.04, grad: 'v', z: 0.03 }), retangulo(0.25, 0.02, T(COR.cinza.luz), { x: 0.05, y: -0.55, grad: 'liso', z: 0.04, op: 0.7 })]);
  coxa.add(canela);
  const faixaRef = retangulo(0.34, 0.045, T(COR.amarelo.luz), { x: 0.1, y: 0.24, rot: -34, grad: 'liso', z: 0.05, op: 0.9 });
  const mochila = volume(0.2, 0.34, COR.grafite, { raio: 0.07, x: -0.12, y: 0.3, rot: -34, z: -0.03 });
  const pescoco = retangulo(0.1, 0.12, T(PELE.dourada.sombra), { x: ombro[0] + 0.02, y: ombro[1] + 0.03, rot: -20, grad: 'liso', z: 0.0 });
  const cabeca = pivo(ombro[0] + 0.08, ombro[1] + 0.22, [esfera(0.17, cap, { luz: [-0.5, 0.55] }), retangulo(0.05, 0.3, COR.branco, { x: -0.02, y: 0.0, rot: 8, grad: 'liso', z: 0.04, op: 0.7 }), elipse(0.095, 0.058, VIDRO, { x: 0.1, y: -0.01, rot: -8, grad: 'd', z: 0.05 }), elipse(0.06, 0.018, BR, { x: 0.085, y: 0.02, rot: -8, grad: 'liso', z: 0.06, op: 0.85 })], { z: 0.1 });
  const segCach = [];
  let pai = null;
  for (let i = 0; i < 4; i++) {
    const s = pivo(i === 0 ? ombro[0] - 0.06 : -0.1, i === 0 ? ombro[1] + 0.04 : 0, [retangulo(0.11, 0.07, i % 2 ? COR.amarelo : COR.coral, { x: -0.05, grad: 'v', raio: 0.025 })], { z: 0.02 });
    (pai || piloto).add(s); segCach.push(s); pai = s;
  }
  const bracoSup = pivo(ombro[0], ombro[1], [haste(0.36, 0.11, tons(jaq.sombra), {})], { z: 0.08 });
  const antebraco = pivo(0, -0.36, [haste(0.34, 0.1, tons(jaq.sombra)), circulo(0.06, COR.grafite, { y: -0.36, grad: 'r', z: 0.03 })], {});
  bracoSup.add(antebraco);
  empilhar(piloto, [coxa, mochila, tronco, faixaRef, pescoco, bracoSup, cabeca], 0.004);
  const luvaAlvo = [0.54, 1.24];
  L.push(piloto);

  const chassi = grupo('chassi');
  empilhar(chassi, L, 0.02);
  const zTopo = L.length * 0.02;
  for (const h of halos) { h.position.z += zTopo; chassi.add(h); }
  const fum = alto ? fumaca(-1.05, 0.46, { escala: 0.8 }) : null;
  if (fum) chassi.add(fum.g);

  // rodas: o garfo inferior e a balança viajam com a roda da frente e de trás (telescópio e balança saem de graça)
  const rodasG = grupo('rodas', [], { z: zTopo + 0.05 });
  const rodas = [-X, X].map((x) => roda(R, { x, raios: 6, lod, pinca: COR.coral }));
  rodas[1].g.add(volume(0.07, 0.5, COR.grafite, { raio: 0.035, x: -0.18, y: 0.24, rot: 22, z: 0.02 }));            // garfo inferior (sobe para dentro do superior)
  rodas[1].g.add(faixaArco(0, 0, R + 0.03, R + 0.08, 8, 150, cor, { grad: 'liso', z: 0.04 }));                    // para-lama dianteiro
  rodas[0].g.add(traco([[0, 0], [0.62, 0.09]], 0.06, T(COR.cinza.base), { grad: 'liso', z: -0.01 }));              // balança
  for (const r of rodas) rodasG.add(r.g);
  const sombra = grupo('sombra', [elipse(1.25, 0.12, T(COR.tinta.base), { grad: 'r', forca: 0.4, op: 0.22, z: -0.1 }), elipse(1.0, 0.055, T(COR.tinta.base), { grad: 'liso', op: 0.4, z: -0.09 })]);
  raiz.add(sombra, chassi, rodasG);

  const animar = (t) => {
    rodas.forEach((r, i) => { r.girar(t, v); r.g.position.y = R + bal * 0.035 * S.hop(t, i ? X : -X); });
    const hv = bal * 0.04 * S.heave(t), pitch = bal * 2.0 * S.pitch(t);
    chassi.position.y = hv;
    chassi.rotation.z = rad(pitch);
    sombra.scale.set(1 - 0.2 * hv, 1 + hv, 1);
    // piloto: quadril segue o chassi com atraso e passa do ponto; cabeça atrasa mais; braços por IK até a manopla
    const th = -2.4 * bal * S.pitch(t - 0.08) + 1.2 * Math.sin(TAU * 1.3 * t + fase);
    const yP = quadril[1] + 0.03 * bal * S.heave(t - 0.07);
    piloto.rotation.z = rad(th);
    piloto.position.y = yP;
    cabeca.rotation.z = rad(-1.8 * bal * S.pitch(t - 0.16) + 1.6 * Math.sin(TAU * 0.9 * t + fase));
    const c = Math.cos(-rad(th)), s = Math.sin(-rad(th));
    const loc = (px, py) => { const ax = px - quadril[0], ay = py - yP; return [ax * c - ay * s, ax * s + ay * c]; };
    const lm = loc(luvaAlvo[0], luvaAlvo[1]), k = dobra2(ombro[0], ombro[1], lm[0], lm[1], 0.36, 0.34);
    bracoSup.rotation.z = k.a1; antebraco.rotation.z = k.a2;
    const lp = loc(-0.04, 0.4), kp = dobra2(0, 0, lp[0], lp[1], 0.5, 0.46);   // coxa e canela até a pedaleira
    coxa.rotation.z = kp.a1; canela.rotation.z = kp.a2;
    const cc = cadeia(t, 4, (u) => Math.sin(TAU * 1.1 * u + fase) * 14 + 12 * S.pitch(u), { atraso: 0.06, amp: 1.2 });
    segCach.forEach((sg, i) => { sg.rotation.z = rad(-8 + cc[i] * 0.8); });
    espelho.rotation.z = rad(2.5 * Math.sin(TAU * 7 * (t - 0.05)) * 0.3 + 3 * S.pitch(t - 0.1));
    const resp = respirar(t, 0.5, 0.06, fase);
    for (const h of halos) h.scale.set(h.userData.esc0[0] * resp, h.userData.esc0[1] * resp, 1);
    opac(lente, farolLigado ? 0.88 + 0.12 * vaiEVolta(t + fase, 2.4) : 0);
    if (fum) fum.animar(t);
  };
  animar(0);
  return { raiz, animar, rodas, chassi, S };
}

// ---------- bicicleta ----------
// Roda de bicicleta: pneu e aro parados, raios finos que giram, refletor âmbar e válvula.
function rodaBike(R, x, lod) {
  const g = pivo(x, R), aro = pivo(0, 0, [], { z: 0.02 }), n = lod === 'baixo' ? 8 : 18, alto = lod !== 'baixo';
  const pe = [];
  for (let i = 0; i < n; i++) pe.push(retangulo(R * 0.88, 0.016, T(COR.cinza.luz), { ancora: [0, 0.5], rot: (360 / n) * i, grad: 'liso', op: 0.95 }));
  pe.push(circulo(0.05, COR.cinza, { grad: 'r' }), circulo(0.025, T(COR.cinza.luz), { grad: 'r', z: 0.01 }), circulo(0.03, COR.amarelo, { x: R * 0.84, y: 0, grad: 'liso' }));
  if (alto) pe.push(retangulo(0.05, 0.028, COR.laranja, { x: R * 0.55, y: 0, grad: 'v', raio: 0.01, z: 0.01 }), retangulo(0.05, 0.028, COR.laranja, { x: -R * 0.55, y: 0, grad: 'v', raio: 0.01, z: 0.01 }));
  empilhar(aro, pe, 0.001);
  const pneu = recortar(anel(R * 0.87, R, COR.grafite, { grad: 'liso' }), [faixaArco(0, 0, R * 0.9, R, 100, 165, T(COR.grafite.luz), { grad: 'liso', op: 0.85, z: 0.001 }), faixaArco(0, 0, R * 0.9, R, 290, 340, T(COR.tinta.base), { grad: 'liso', op: 0.7, z: 0.001 })]);
  empilhar(g, [pneu, anel(R * 0.9, R * 0.945, COR.areia, { grad: 'liso', z: 0.0 }), anel(R * 0.83, R * 0.87, tons(COR.cinza.luz), { grad: 'liso' }), anel(R * 0.832, R * 0.85, BR, { grad: 'liso', op: 0.4, z: 0.001 }), aro], 0.002);
  return { g, aro, R, girar: (t, v) => { aro.rotation.z = -(v / R) * (t + 0.035 * Math.sin(TAU * 0.4 * t + x * 3)); } };
}

// opções: cor (quadro), jaqueta, capacete, v (m/s, padrão 6), balanco, luzes {farol}, lod, semente
export function bicicleta(o = {}) {
  const cor = COR[o.cor || 'turquesa'], jaq = COR[o.jaqueta || 'laranja'], cap = COR[o.capacete || 'magenta'];
  const v = o.v ?? 6, bal = o.balanco ?? 1, lod = o.lod || 'alto', alto = lod !== 'baixo', farolLigado = o.luzes?.farol ?? true;
  const fase = aleatorio((o.semente ?? 1) * 15485863 + 3).faixa(0, TAU);
  const raiz = grupo('bicicleta'), R = 0.34, X = 0.52, BB = [-0.06, 0.3], q = 0.04;
  const A = [-X, R], assento = [-0.2, 0.92], H = [-0.22, 1.0];
  const S = suspensao({ freq: 11, amort: 5, vRef: v, xFrente: X, xTras: -X, w: 0.12, t0: 0.03 + 0.03 * (fase / TAU) });
  const tubo = (pts, w, c) => [traco(pts, w, c, { grad: 'liso' }), traco(pts, w * 0.35, tons(c.luz), { grad: 'liso', z: 0.004, op: 0.8 })];

  const L = [];
  // perna distante (escura, atrás do quadro)
  const perna = (c, sapato) => {
    const coxa = pivo(0, 0, [haste(0.45, 0.115, c)]);
    const canela = pivo(0, -0.45, [haste(0.45, 0.095, c), volume(0.2, 0.07, sapato, { raio: 0.03, x: 0.05, y: -0.47, z: 0.03 }), retangulo(0.2, 0.02, BR, { x: 0.05, y: -0.5, raio: 0.01, grad: 'liso', z: 0.05, op: 0.9 })]);
    coxa.add(canela);
    return { coxa, canela };
  };
  const longe = perna(tons(COR.anil.sombra), COR.grafite), perto = perna(COR.anil, COR.grafite);
  // piloto: pivô no quadril; carrega as pernas, o tronco, a cabeça e os braços
  const piloto = pivo(H[0], H[1], [], { z: 0.1 });
  // transmissão e quadro
  L.push(circulo(0.1, COR.cinza, { x: BB[0], y: BB[1], grad: 'r' }), circulo(0.045, COR.cinza, { x: A[0], y: A[1], grad: 'r' }));
  const dentes = [];
  if (alto) for (let i = 0; i < 12; i++) { const a = rad(i * 30); dentes.push(retangulo(0.022, 0.025, T(COR.cinza.luz), { x: Math.cos(a) * 0.105, y: Math.sin(a) * 0.105, rot: i * 30, grad: 'liso' })); }
  const coroa = pivo(BB[0], BB[1], dentes, { z: 0.03 });
  L.push(coroa);
  const corrente = [];
  for (let i = 0; i < 14; i++) corrente.push(retangulo(0.022, 0.014, T(COR.grafite.luz), { grad: 'liso' }));
  const cT = grupo('corrente-sup', corrente.slice(0, 7)), cB = grupo('corrente-inf', corrente.slice(7));
  L.push(cT, cB);
  const tubos = [[[-0.06, 0.3], [-0.2, 0.92]], [[-0.2, 0.88], [0.4, 0.86]], [[-0.06, 0.3], [0.4, 0.8]], [[-0.06, 0.3], [-0.52, 0.34]], [[-0.2, 0.88], [-0.52, 0.34]]];
  for (const t of tubos) L.push(...tubo(t, q, cor));
  L.push(...tubo([[0.4, 0.78], [0.45, 0.98]], 0.055, cor), traco([[0.43, 0.9], [X, R]], 0.035, T(COR.cinza.base), { grad: 'liso' }), traco([[0.43, 0.9], [X - 0.03, R + 0.2]], 0.016, T(COR.cinza.luz), { grad: 'liso', z: 0.004 }));
  // para-lamas, garrafa no quadro, selim com brilho, canote, mesa e guidão com manoplas e manete
  if (alto) {
    L.push(faixaArco(X, R, R + 0.03, R + 0.065, 10, 150, cor, { grad: 'liso', z: 0.05 }), faixaArco(-X, R, R + 0.03, R + 0.065, 30, 120, cor, { grad: 'liso', z: 0.05 }));
    L.push(volume(0.07, 0.17, COR.coral, { raio: 0.03, x: 0.08, y: 0.63, rot: -38, z: 0.05 }), retangulo(0.04, 0.025, BR, { x: 0.1, y: 0.7, grad: 'liso', z: 0.1, op: 0.8 }));
  }
  L.push(traco([[-0.2, 0.92], [-0.215, 1.0]], 0.03, T(COR.cinza.base), { grad: 'liso' }), volume(0.28, 0.065, COR.grafite, { raio: 0.03, x: -0.19, y: 1.035, z: 0.05 }), retangulo(0.18, 0.012, T(COR.cinza.luz), { x: -0.2, y: 1.052, grad: 'liso', z: 0.1, op: 0.7 }));
  L.push(traco([[0.45, 0.98], [0.43, 1.09], [0.57, 1.05]], 0.035, COR.grafite, { grad: 'liso', z: 0.06 }), traco([[0.53, 1.065], [0.58, 1.05]], 0.05, COR.coral, { grad: 'liso', z: 0.07 }), circulo(0.032, COR.coral, { x: 0.58, y: 1.05, grad: 'r', z: 0.075 }), traco([[0.55, 1.08], [0.64, 1.02]], 0.012, T(COR.cinza.luz), { grad: 'liso', z: 0.07 }));
  L.push(retangulo(0.05, 0.025, COR.vermelho, { x: -0.5, y: 0.7, rot: 40, raio: 0.01, grad: 'v', z: 0.09 }), retangulo(0.1, 0.03, COR.amarelo, { x: -0.06, y: 0.26, grad: 'v', raio: 0.012, z: 0.07 }));
  // campainha e luzes
  L.push(circulo(0.04, COR.amarelo, { x: 0.5, y: 1.1, grad: 'd', z: 0.08 }), circulo(0.016, T(COR.cinza.luz), { x: 0.5, y: 1.1, grad: 'r', z: 0.085 }), brilho(0.02, { x: 0.49, y: 1.115, rot: 25, op: 0.8, z: 0.09 }));
  const lente = animavel(circulo(0.048, COR.amarelo, { x: 0.56, y: 0.76, grad: 'r', z: 0.09 }));
  L.push(circulo(0.065, COR.grafite, { x: 0.56, y: 0.76, grad: 'r', z: 0.085 }), lente);
  // cesta de vime na frente, com carga (flores, caixa ou planta)
  const cesta = grupo('cesta', [], { x: 0.72, y: 1.1, z: 0.1 });
  cesta.add(volume(0.32, 0.2, COR.marrom, { raio: 0.04 }));
  for (let i = 0; i < 4; i++) cesta.add(retangulo(0.3, 0.014, T(COR.marrom.luz), { y: -0.07 + i * 0.045, grad: 'liso', z: 0.05, op: 0.8 }));
  for (let i = 0; i < 5; i++) cesta.add(retangulo(0.014, 0.19, T(COR.marrom.sombra), { x: -0.12 + i * 0.06, grad: 'liso', z: 0.05, op: 0.6 }));
  if (o.cesta === 'flores') [[-0.08, 0.16, 'rosa'], [0.02, 0.2, 'amarelo'], [0.1, 0.15, 'coral']].forEach(([x, y, c], i) => cesta.add(circulo(0.05, COR[c], { x, y, grad: 'r', z: 0.02 + i * 0.001 }), circulo(0.016, T(COR.amarelo.luz), { x, y, grad: 'liso', z: 0.04 })));
  else if (o.cesta === 'caixa') cesta.add(volume(0.2, 0.17, COR.laranja, { raio: 0.03, y: 0.16, z: 0.02 }), retangulo(0.2, 0.025, T(COR.laranja.luz), { y: 0.23, grad: 'liso', z: 0.08, op: 0.8 }));
  else cesta.add(circulo(0.075, COR.verde, { x: -0.04, y: 0.19, grad: 'r', z: 0.02 }), circulo(0.06, COR.limao, { x: 0.06, y: 0.2, grad: 'r', z: 0.03 }), retangulo(0.03, 0.08, COR.marrom, { y: 0.1, grad: 'liso', z: 0.01 }));
  L.push(cesta);
  L.push(retangulo(0.045, 0.075, COR.vermelho, { x: -0.27, y: 0.82, raio: 0.02, grad: 'v', z: 0.09 }));
  const halos = [animavel(noTopo(halo(0.3, COR.vermelho.luz, 0.5, { x: -0.3, y: 0.82, z: 0.4 })))];
  if (farolLigado) {
    halos.push(animavel(noTopo(halo(0.4, COR.amarelo.luz, 0.8, { x: 0.6, y: 0.77, z: 0.4 }))), animavel(noTopo(halo(0.4, COR.amarelo.luz, 0.25, { x: 1.2, y: 0.74, esc: [2.2, 0.5], z: 0.4 }))));
    const an = animavel(haloEmAneis(0.16, 3, T(COR.amarelo.base), 0.07, { x: 0.58, y: 0.77, z: 0.39 })); an.traverse((p) => { p.renderOrder = 8990; }); halos.push(an);
  }
  halos.forEach((h) => { h.userData.esc0 = [h.scale.x, h.scale.y]; });
  halos.forEach((h) => daPeca(h)); // farol, feixe e lanterna: brilhos da bicicleta
  // manivela e pedais (giram; o pedal fica sempre na horizontal)
  const cranque = pivo(BB[0], BB[1]);
  const pedalPerto = grupo('pedal', [volume(0.12, 0.04, COR.grafite, { raio: 0.015 }), retangulo(0.025, 0.03, COR.laranja, { x: 0.05, grad: 'liso', z: 0.06 })], { x: 0.17 }), pedalLonge = grupo('pedal', [volume(0.12, 0.04, COR.grafite, { raio: 0.015 }), retangulo(0.025, 0.03, COR.laranja, { x: 0.05, grad: 'liso', z: 0.06 })], { x: -0.17 });
  empilhar(cranque, [traco([[-0.17, 0], [0.17, 0]], 0.032, T(COR.cinza.luz), { ponta: 'seca', grad: 'liso' }), pedalPerto, pedalLonge], 0.001);
  cranque.position.z = 0.06;
  L.push(cranque);
  // ciclista: tronco (volume com faixa refletiva e mochila), pescoço, cabeça com capacete ventilado, rabo de cavalo em cadeia, braços por IK
  const tronco = volume(0.27, 0.5, jaq, { raio: 0.12, ancora: [0.5, 0], rot: -52 });
  const ombro = [0.31, 0.3];
  const faixa = retangulo(0.3, 0.04, T(COR.amarelo.luz), { x: 0.1, y: 0.18, rot: -52, grad: 'liso', z: 0.05, op: 0.9 }), gola = retangulo(0.16, 0.05, T(jaq.luz), { x: 0.37, y: 0.31, rot: -52, raio: 0.02, grad: 'liso', z: 0.06, op: 0.95 });
  const mochila = volume(0.2, 0.3, COR.azul, { raio: 0.07, x: -0.1, y: 0.22, rot: -52, z: -0.02 });
  const cabeca = pivo(ombro[0] + 0.1, ombro[1] + 0.2, [esfera(0.105, PELE.dourada, { luz: [-0.4, 0.5] }), volume(0.25, 0.1, cap, { raio: 0.05, x: -0.01, y: 0.075, rot: -6 }), retangulo(0.05, 0.1, BR, { x: 0.02, y: 0.075, rot: -6, grad: 'liso', z: 0.05, op: 0.7 }), circulo(0.012, COR.tinta, { x: 0.05, y: 0.0, grad: 'liso', z: 0.04 }), retangulo(0.034, 0.012, T(PELE.dourada.sombra), { x: 0.07, y: -0.03, grad: 'liso', z: 0.04 })], { z: 0.1 });
  const rabo = [];
  let paiR = cabeca;
  for (let i = 0; i < 4; i++) { const s = pivo(i === 0 ? -0.1 : -0.075, i === 0 ? 0.05 : 0, [retangulo(0.085, 0.055, CABELO.castanho, { x: -0.035, grad: 'v', raio: 0.025 })], { z: -0.02 }); paiR.add(s); rabo.push(s); paiR = s; }
  const bracoSup = pivo(ombro[0], ombro[1], [haste(0.3, 0.09, tons(jaq.sombra))], { z: 0.08 });
  const antebraco = pivo(0, -0.3, [haste(0.28, 0.08, tons(jaq.sombra)), retangulo(0.095, 0.05, BR, { y: -0.25, raio: 0.02, grad: 'v', z: 0.03 }), circulo(0.045, PELE.dourada, { y: -0.29, grad: 'd', z: 0.02 })]);
  bracoSup.add(antebraco);
  empilhar(piloto, [longe.coxa, mochila, tronco, faixa, gola, perto.coxa, bracoSup, cabeca], 0.004);
  const maoAlvo = [0.5, 1.07];
  L.push(piloto);

  const chassi = grupo('chassi');
  empilhar(chassi, L, 0.02);
  const zTopo = L.length * 0.02;
  for (const h of halos) { h.position.z += zTopo; chassi.add(h); }

  const rodasG = grupo('rodas', [], { z: -0.02 }); // na bicicleta o quadro fica na frente dos raios
  const rodas = [rodaBike(R, -X, lod), rodaBike(R, X, lod)];
  for (const r of rodas) rodasG.add(r.g);
  const sombra = grupo('sombra', [elipse(0.98, 0.1, T(COR.tinta.base), { grad: 'r', forca: 0.4, op: 0.22, z: -0.1 }), elipse(0.8, 0.045, T(COR.tinta.base), { grad: 'liso', op: 0.4, z: -0.09 })]);
  raiz.add(sombra, chassi, rodasG);

  const posCorrente = (th) => {
    // elos da corrente andam ao longo da corrente (coroa -> catraca) com a manivela
    const ang = th * 0.5;
    const seg = (grp, y0, y1) => grp.children.forEach((e, i) => { const u = (((i / 7 + ang / 2) % 1) + 1) % 1; e.position.set(BB[0] + (A[0] - BB[0]) * u, y0 + (y1 - y0) * u, 0); e.rotation.z = Math.atan2(y1 - y0, A[0] - BB[0]); });
    seg(cT, BB[1] + 0.1, A[1] + 0.045); seg(cB, BB[1] - 0.1, A[1] - 0.045);
  };
  const animar = (t) => {
    rodas.forEach((r, i) => { r.girar(t, v); r.g.position.y = R + bal * 0.03 * S.hop(t, i ? X : -X); });
    const hv = bal * 0.025 * S.heave(t), pitch = bal * 1.5 * S.pitch(t);
    chassi.position.y = hv; chassi.rotation.z = rad(pitch);
    sombra.scale.set(1 - 0.2 * hv, 1 + hv, 1);
    const th = -(v / R / 1.6) * t + 0.7;                   // a pedalada gira mais devagar que a roda (marcha estilizada)
    cranque.rotation.z = th; coroa.rotation.z = th;
    pedalPerto.rotation.z = pedalLonge.rotation.z = -th;
    posCorrente(th);
    // piloto: quadril segue com atraso; pernas por IK até os pedais (alvo no referencial do quadril)
    const tl = t - 0.07, rotP = -2.2 * bal * S.pitch(tl) + 1.1 * Math.sin(TAU * 1.2 * t + fase), yP = H[1] + 0.02 * bal * S.heave(tl);
    piloto.rotation.z = rad(rotP); piloto.position.y = yP;
    const c = Math.cos(-rad(rotP)), s = Math.sin(-rad(rotP));
    const loc = (px, py) => { const ax = px - H[0], ay = py - yP; return [ax * c - ay * s, ax * s + ay * c]; };
    for (const [l, sgn] of [[perto, 1], [longe, -1]]) {
      const p = [BB[0] + sgn * 0.17 * Math.cos(th), BB[1] + sgn * 0.17 * Math.sin(th)], f = loc(p[0] + 0.03, p[1] + 0.04);
      const k = dobra2(0, 0, f[0], f[1], 0.45, 0.45);
      l.coxa.rotation.z = k.a1; l.canela.rotation.z = k.a2;
    }
    const m = loc(maoAlvo[0], maoAlvo[1]), kb = dobra2(ombro[0], ombro[1], m[0], m[1], 0.3, 0.28);
    bracoSup.rotation.z = kb.a1; antebraco.rotation.z = kb.a2;
    cabeca.rotation.z = rad(-1.6 * bal * S.pitch(t - 0.15) + 1.5 * Math.sin(TAU * 0.9 * t + fase));
    const cc = cadeia(t, 4, (u) => 10 * Math.sin(TAU * 1.3 * u + fase) + 10 * S.pitch(u), { atraso: 0.06, amp: 1.15 });
    rabo.forEach((sg, i) => { sg.rotation.z = rad(-10 + cc[i] * 0.8); });
    const resp = respirar(t, 0.5, 0.06, fase);
    for (const h of halos) h.scale.set(h.userData.esc0[0] * resp, h.userData.esc0[1] * resp, 1);
    opac(lente, farolLigado ? 0.88 + 0.12 * vaiEVolta(t + fase, 2.4) : 0.15);
  };
  animar(0);
  return { raiz, animar, rodas, chassi, S };
}
