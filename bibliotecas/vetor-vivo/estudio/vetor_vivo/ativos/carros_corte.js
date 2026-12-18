// Sedan em corte (por dentro) e módulo de luzes (frente e traseira: faróis, freio, piscas) (v2).
// Mesmas regras de carros_base.js: 1 unidade = 1 metro, rodas em y = 0, sem texto, sem contorno.
//
// FIEL: posição relativa dos órgãos de um carro de passeio (motor na frente, câmbio, eixo de transmissão até o diferencial traseiro,
//       tanque sob o banco de trás, escapamento sob o assoalho; no elétrico, pacote de baterias no assoalho e motor no eixo traseiro).
// ESTILIZADO: cada peça é um volume simples em 3 tons com cor de função (laranja = motor, azul = bateria, amarelo = combustível,
//       turquesa = bancos, verde = elétrico), sem peças menores que um parafuso, sem texto nem setas rotuladas.
//
// CARRO EM CORTE, camadas e movimento (kit/anim.js):
//   sombra ......... elipses no chão
//   casca .......... lataria em corte com faixa de luz na borda; interior escuro; vidros translúcidos com reflexo recortado
//   chassi ......... heave e pitch por mola ao passar no solavanco (suspensao): tudo o que está dentro balança junto
//   molas/amortecedores .. a base viaja com a roda e o topo fica na carroceria: a mola ESTICA e COMPRIME (scale.y), eixo a eixo com atraso
//   motor .......... 3 pistões em fase de 120° com bielas, ventoinha e polia girando, tampa de válvulas
//   transmissão .... listras do eixo de transmissão correndo e engrenagem do diferencial girando
//   tanque ......... nível com onda que balança com atraso (chacoalha no solavanco)
//   bancos ......... encosto balança com atraso depois do assento (passa do ponto)
//   elétrico ....... células acendem em sequência (onda de luz), pontos de energia correm pelo cabo laranja com atrasos diferentes
//   escapamento .... baforadas que sobem e somem (ciclo fechado)
//   rodas .......... aro gira, pneu e pinça ficam parados; cada roda sobe com o seu atraso e leva cubo, diferencial e motor junto
import { COR, tons } from '../kit/cor.js';
import { circulo, elipse, retangulo, anel, poligono, traco, grupo, pivo, empilhar, halo } from '../kit/forma.js';
import { recortar, volume, brilho, arco, haloEmAneis } from '../kit/detalhe.js';
import { ease, entre, mola, ciclo, vaiEVolta, escalonar } from '../kit/anim.js';
import { aleatorio } from '../kit/aleatorio.js';
import { daPeca } from '../kit/camadas.js'; // brilho das lâmpadas e do raio do motor é da peça (assunto)
import { suavizar, arcoAcima, roda, vidro, ocupante, suspensao, fumaca, animavel, opac, noTopo, solido, VIDRO } from './carros_base.js';
import { SEDAN } from './carros_specs.js';

const TAU = Math.PI * 2;
const T = (h) => tons(h);
const BR = COR.branco;
const rad = (g) => (g * Math.PI) / 180;
const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

// Desloca um polígono para dentro (casca da lataria): cada ponto anda d ao longo da bissetriz das duas arestas vizinhas.
function dentro(pts, d) {
  const n = pts.length;
  let area = 0;
  for (let i = 0; i < n; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[(i + 1) % n]; area += x0 * y1 - x1 * y0; }
  const sg = area > 0 ? 1 : -1;
  return pts.map((p, i) => {
    const a = pts[(i - 1 + n) % n], b = pts[(i + 1) % n];
    const e1 = [p[0] - a[0], p[1] - a[1]], e2 = [b[0] - p[0], b[1] - p[1]];
    const l1 = Math.hypot(...e1) || 1, l2 = Math.hypot(...e2) || 1;
    const n1 = [(-e1[1] / l1) * sg, (e1[0] / l1) * sg], n2 = [(-e2[1] / l2) * sg, (e2[0] / l2) * sg];
    let bx = n1[0] + n2[0], by = n1[1] + n2[1];
    const bl = Math.hypot(bx, by) || 1; bx /= bl; by /= bl;
    const c = Math.max(0.5, bx * n1[0] + by * n1[1]);
    return [p[0] + (bx * d) / c, p[1] + (by * d) / c];
  });
}

// mola helicoidal desenhada para baixo a partir do topo (origem do grupo); scale.y muda o comprimento (esticar/comprimir)
const molaHelice = (len, larg = 0.07, w = 0.028, voltas = 10, cor = COR.turquesa) => {
  const pts = [[0, 0]], h = len / voltas;
  for (let i = 1; i <= voltas; i++) pts.push([i % 2 ? larg : -larg, -h * i + h * 0.5]);
  pts.push([0, -len]);
  return grupo('mola', [traco(pts, w, cor, { ponta: 'seca', grad: 'liso' }), traco(pts, w * 0.35, tons(cor.luz), { ponta: 'seca', grad: 'liso', z: 0.004, op: 0.85 })]);
};

// ---------- carro em corte ----------
// opções: tipo ('combustao' | 'eletrico' | 'hibrido'), cor (casca), assento, v (m/s, padrão 6), semente
export function carroEmCorte(o = {}) {
  const cor = COR[o.cor || 'magenta'], tipo = o.tipo || 'combustao', v = o.v ?? 6, ass = COR[o.assento || 'turquesa'];
  const ele = tipo === 'eletrico', hib = tipo === 'hibrido', comb = !ele;
  const fase = aleatorio((o.semente ?? 1) * 50021 + 9).faixa(0, TAU);
  const raiz = grupo('carro-em-corte');
  const S = suspensao({ freq: 9, amort: 4.6, vRef: v, xFrente: 1.38, xTras: -1.38, t0: 0.04, w: 0.18 });
  const L = [], anim = [], presas = [];                         // presas: peças que viajam com a roda (sobem no solavanco)
  const ext = suavizar(SEDAN.perfil), int = dentro(ext, 0.07);

  // casca: lataria com volume (borda na cor) e interior escuro com degradê, tudo recortado pela silhueta
  L.push(recortar(poligono(ext, cor, { grad: 'v', forca: 0.5 }), [
    poligono(int, COR.grafite, { grad: 'v', forca: 0.5, z: 0.001 }),
    poligono(dentro(ext, 0.22), T(COR.anil.sombra), { grad: 'd', forca: 0.5, op: 0.55, z: 0.002 }),
    retangulo(2.0, 0.035, T(cor.luz), { x: 0.4, y: 1.4, rot: -2, grad: 'liso', op: 0.7, z: 0.003 }),
  ]));
  for (const rd of SEDAN.rodas) L.push(poligono(arcoAcima(rd.x, rd.R, rd.R + 0.09, 0.24), COR.tinta, { grad: 'liso' }), arco(rd.R + 0.09, rd.R + 0.14, -20, 200, T(cor.sombra), { x: rd.x, y: rd.R, op: 0.9 }));
  L.push(volume(2.85, 0.045, COR.cinza, { raio: 0.02, x: -0.72, y: 0.54 }));                       // assoalho da cabine

  // suspensão: a base viaja com a roda (scale.y estica/comprime) e o topo fica preso à carroceria
  const molas = [];
  for (const rd of SEDAN.rodas) {
    const amort = grupo('amortecedor', [retangulo(0.035, 0.64, COR.cinza, { y: -0.32, raio: 0.015, grad: 'h' }), retangulo(0.05, 0.28, COR.grafite, { y: -0.14, raio: 0.02, grad: 'h', z: 0.01 })]);
    const g = grupo('suspensao', [amort, molaHelice(0.64, 0.07, 0.03, 12)], { x: rd.x, y: 0.98 });
    molas.push({ g, x: rd.x });
    L.push(g);
  }

  // bancos (volume, encosto com atraso), volante, painel com mostradores e pedais
  const bancos = [];
  const banco = (x) => {
    const assento = volume(0.46, 0.11, ass, { raio: 0.05, x, y: 0.8 });
    const encosto = pivo(x - 0.22, 0.84, [volume(0.13, 0.42, ass, { raio: 0.06, ancora: [0.5, 0], rot: 8 }), circulo(0.065, ass, { x: -0.04, y: 0.46, grad: 'd', z: 0.02 }), retangulo(0.1, 0.03, T(ass.luz), { x: 0.0, y: 0.34, grad: 'liso', z: 0.03, op: 0.7 })]);
    bancos.push({ encosto });
    return [retangulo(0.05, 0.22, COR.grafite, { x, y: 0.66, grad: 'liso' }), encosto, assento];
  };
  L.push(...banco(0.22), ...banco(-0.92));
  L.push(solido(suavizar([[0.55, 0.98, 0.03], [0.98, 1.02, 0.03], [1.04, 0.9, 0.03], [0.6, 0.84, 0.03]]), COR.grafite));
  for (const [x, y] of [[0.74, 0.93], [0.84, 0.93]]) L.push(circulo(0.035, COR.tinta, { x, y, grad: 'liso', z: 0.05 }), circulo(0.026, T(COR.verde.luz), { x, y, grad: 'r', z: 0.06 }));
  L.push(traco([[0.52, 1.0], [0.62, 0.9]], 0.035, COR.cinza, { grad: 'liso' }), elipse(0.028, 0.15, T(COR.cinza.luz), { x: 0.44, y: 1.06, rot: -28, grad: 'liso', z: 0.05 }), retangulo(0.07, 0.03, COR.grafite, { x: 0.46, y: 0.58, rot: 15, grad: 'liso' }));

  // motor a combustão (combustão e híbrido): bloco com janela de pistões, tampa, polia, ventoinha, radiador, bateria, câmbio, eixo, tanque, escapamento
  const ex = 1.8;
  if (comb) {
    L.push(traco([[1.45, 0.44], [1.22, 0.34], [-1.7, 0.34]], 0.05, COR.cinza, { grad: 'liso' }), volume(0.2, 0.09, COR.cinza, { raio: 0.04, x: 0.2, y: 0.34, z: 0.01 }),
      volume(0.4, 0.13, COR.cinza, { raio: 0.06, x: -1.75, y: 0.34 }), traco([[-1.92, 0.34], [-2.28, 0.35]], 0.04, COR.cinza, { grad: 'liso' }));
    L.push(volume(0.5, 0.4, COR.laranja, { raio: 0.06, x: ex, y: 0.66 }), retangulo(0.4, 0.2, COR.tinta, { x: ex, y: 0.62, raio: 0.03, grad: 'liso', z: 0.05 }));
    const pist = [], bielas = [];
    for (let i = 0; i < 3; i++) {
      const p = volume(0.09, 0.11, COR.amarelo, { raio: 0.02, x: ex - 0.13 + i * 0.13, y: 0.62, z: 0.06 }), bl = retangulo(0.025, 0.12, T(COR.cinza.luz), { x: ex - 0.13 + i * 0.13, y: 0.54, grad: 'liso', z: 0.055 });
      pist.push(p); bielas.push(bl); L.push(p, bl);
    }
    anim.push((t) => pist.forEach((p, i) => { const u = Math.sin(TAU * 3.2 * t + (i * TAU) / 3); p.position.y = 0.62 + 0.04 * u; bielas[i].position.y = 0.54 + 0.02 * u; bielas[i].scale.y = 1 + 0.2 * u; }));
    L.push(volume(0.44, 0.07, COR.laranja, { raio: 0.02, x: ex, y: 0.89, z: 0.08 }), ...[-0.13, 0, 0.13].map((dx) => retangulo(0.035, 0.07, COR.grafite, { x: ex + dx, y: 0.94, grad: 'liso', z: 0.05 })));
    L.push(volume(0.08, 0.44, COR.azul, { raio: 0.03, x: 2.23, y: 0.65 }), ...[0, 1, 2, 3, 4].map((i) => retangulo(0.07, 0.02, COR.tinta, { x: 2.23, y: 0.5 + i * 0.08, grad: 'liso', z: 0.05, op: 0.55 })));
    L.push(traco([[2.15, 0.82], [2.0, 0.92], [1.62, 0.93]], 0.03, COR.cinza, { grad: 'liso', z: 0.02 }));                // mangueira do radiador
    const vent = pivo(2.11, 0.66, [elipse(0.08, 0.022, COR.ciano, { rot: 0, grad: 'liso' }), elipse(0.08, 0.022, COR.ciano, { rot: 60, grad: 'liso' }), elipse(0.08, 0.022, COR.ciano, { rot: 120, grad: 'liso' }), circulo(0.025, COR.cinza, { grad: 'liso', z: 0.003 })], { z: 0.1 });
    L.push(vent);
    const polia = pivo(1.58, 0.52, [anel(0.04, 0.075, COR.cinza, { grad: 'r' }), retangulo(0.1, 0.02, T(COR.cinza.luz), { grad: 'liso', z: 0.003 })], { z: 0.1 });
    L.push(polia);
    anim.push((t) => { vent.rotation.z = -TAU * 2.4 * (t + 0.05 * Math.sin(TAU * 0.5 * t)); polia.rotation.z = -TAU * 1.5 * (t + 0.03 * Math.sin(TAU * 0.4 * t + 1)); });
    L.push(volume(0.28, 0.17, COR.azul, { raio: 0.03, x: 0.98, y: 0.84 }), retangulo(0.05, 0.04, COR.amarelo, { x: 0.89, y: 0.945, grad: 'liso', z: 0.05 }), retangulo(0.05, 0.04, COR.amarelo, { x: 1.07, y: 0.945, grad: 'liso', z: 0.05 }),
      poligono([[0.025, 0.06], [-0.04, -0.005], [0.0, -0.005], [-0.025, -0.06], [0.04, 0.005], [0.0, 0.005]], COR.amarelo, { grad: 'liso', x: 0.98, y: 0.84, z: 0.06 }));
    L.push(retangulo(0.2, 0.1, COR.cinza, { x: 1.1, y: 0.58, grad: 'liso' }), volume(0.42, 0.26, COR.roxo, { raio: 0.05, x: 0.8, y: 0.58 }));
    L.push(traco([[0.58, 0.46], [-1.3, 0.46]], 0.07, COR.cinza, { ponta: 'seca', grad: 'liso' }));
    const tr = [];
    for (let i = 0; i < 7; i++) { const d = animavel(retangulo(0.07, 0.075, COR.tinta, { y: 0.46, grad: 'liso', op: 0.8, z: 0.02 })); tr.push(d); L.push(d); }
    anim.push((t) => tr.forEach((d, i) => { const x = 0.55 - ((i * 0.27 + t * 0.4 * v) % 1.89); d.position.x = x; opac(d, lim((x + 1.28) * 8) * lim((0.55 - x) * 8)); }));
    // tanque com nível que chacoalha
    const nivel = pivo(-0.78, 0.61, [], { z: 0.06 });
    const pOnda = [[-0.33, -0.05]];
    for (let i = 0; i <= 12; i++) pOnda.push([-0.33 + (0.66 * i) / 12, 0.03 * Math.sin(i * 0.9)]);
    pOnda.push([0.33, -0.05]);
    const onda = poligono(pOnda, COR.laranja, { grad: 'v', op: 0.95 });
    nivel.add(onda);
    L.push(volume(0.72, 0.2, COR.amarelo, { raio: 0.07, x: -0.78, y: 0.66 }), nivel, retangulo(0.035, 0.22, COR.grafite, { x: -1.0, y: 0.66, grad: 'liso', z: 0.1 }), retangulo(0.035, 0.22, COR.grafite, { x: -0.56, y: 0.66, grad: 'liso', z: 0.1 }));
    L.push(traco([[-1.1, 0.74], [-1.45, 0.86], [-2.1, 0.88]], 0.045, T(COR.amarelo.sombra), { grad: 'liso' }), circulo(0.05, COR.laranja, { x: -2.12, y: 0.88, grad: 'r' }), brilho(0.025, { x: -2.13, y: 0.9, rot: 25, op: 0.8, z: 0.02 }));
    anim.push((t) => { nivel.position.y = 0.61 + 0.012 * S.heave(t - 0.12); nivel.rotation.z = rad(2.5 * S.pitch(t - 0.15) + 2 * Math.sin(TAU * 1.1 * t)); onda.position.x = 0.03 * Math.sin(TAU * 1.3 * t + fase); });
    // diferencial no eixo traseiro (viaja com a roda): engrenagem com dentes que gira
    const dif = pivo(-1.38, 0.34, [circulo(0.135, COR.coral, { grad: 'r' }), ...[0, 1, 2, 3, 4, 5].map((i) => retangulo(0.05, 0.05, T(COR.coral.luz), { x: Math.cos(rad(i * 60)) * 0.135, y: Math.sin(rad(i * 60)) * 0.135, rot: i * 60, grad: 'liso', z: 0.003 })), circulo(0.06, T(COR.coral.sombra), { grad: 'r', z: 0.004 })], { z: 0.14 });
    presas.push({ obj: dif, x: -1.38, y0: 0.34 });
    anim.push((t) => { dif.rotation.z = -TAU * 1.2 * t; });
  }
  if (ele) {
    // pacote de baterias no assoalho (células que acendem em sequência), motor no eixo traseiro, inversor, cabo com pontos de energia
    L.push(volume(2.7, 0.15, COR.azul, { raio: 0.04, x: 0.05, y: 0.43 }));
    const celulas = [];
    for (let i = 0; i < 9; i++) {
      const x = -1.15 + i * 0.3;
      L.push(retangulo(0.025, 0.12, COR.tinta, { x: x - 0.15, y: 0.43, grad: 'liso', op: 0.55, z: 0.05 }));
      const c = animavel(retangulo(0.24, 0.06, COR.amarelo, { x, y: 0.43, raio: 0.02, grad: 'v', z: 0.06 }));
      celulas.push(c); L.push(c);
    }
    anim.push((t) => celulas.forEach((c, i) => opac(c, 0.25 + 0.75 * vaiEVolta(t - escalonar(i, 0.09), 1.4, ease.suave))));
    const rotor = pivo(-1.38, 0.34, [circulo(0.15, COR.verde, { grad: 'r' }), ...[0, 60, 120].map((r) => retangulo(0.26, 0.045, T(COR.verde.sombra), { rot: r, grad: 'liso', z: 0.002 })), circulo(0.04, COR.cinza, { z: 0.004, grad: 'liso' })], { z: 0.14 });
    presas.push({ obj: rotor, x: -1.38, y0: 0.34 });
    anim.push((t) => { rotor.rotation.z = -TAU * 2.2 * (t + 0.03 * Math.sin(TAU * 0.5 * t)); });
    L.push(volume(0.5, 0.4, COR.cinza, { raio: 0.06, x: ex, y: 0.66 }), retangulo(0.36, 0.26, COR.tinta, { x: ex, y: 0.66, raio: 0.04, grad: 'liso', z: 0.05 }));
    const raio = animavel(grupo('raio', [poligono([[0.07, 0.11], [-0.07, -0.01], [0.0, -0.01], [-0.06, -0.11], [0.08, 0.01], [0.01, 0.01]], COR.amarelo, { grad: 'liso' }), daPeca(halo(0.2, COR.amarelo.luz, 0.6, { z: -0.01 }))], { x: ex, y: 0.66, z: 0.08 }));
    L.push(raio);
    anim.push((t) => { const k = 0.7 + 0.3 * vaiEVolta(t + 0.2, 1.1); raio.scale.setScalar(0.95 + 0.1 * k); opac(raio, k); });
    L.push(traco([[1.8, 0.46], [1.6, 0.43], [1.2, 0.43]], 0.035, COR.laranja, { grad: 'liso', z: 0.04 }), traco([[-1.2, 0.43], [-1.38, 0.5]], 0.035, COR.laranja, { grad: 'liso', z: 0.04 }));
    const pulsos = [];
    for (let i = 0; i < 6; i++) { const p = animavel(circulo(0.03, T(COR.amarelo.luz), { grad: 'r', z: 0.08 })); pulsos.push(p); L.push(p); }
    anim.push((t) => pulsos.forEach((p, i) => { const u = ciclo(t * 0.6 + i / 6, 1); p.position.set(1.8 - u * 3.18, 0.43, 0.08); opac(p, Math.sin(Math.PI * u)); }));
    L.push(circulo(0.07, COR.verde, { x: 2.22, y: 0.82, grad: 'r', z: 0.02 }), circulo(0.035, COR.tinta, { x: 2.22, y: 0.82, grad: 'liso', z: 0.03 }), volume(0.08, 0.3, COR.azul, { raio: 0.03, x: 2.23, y: 0.56 }));
  }
  if (hib) {
    L.push(volume(0.78, 0.16, COR.azul, { raio: 0.04, x: 0.1, y: 0.64 }), poligono([[0.05, 0.07], [-0.05, -0.005], [0.0, -0.005], [-0.04, -0.07], [0.06, 0.005], [0.01, 0.005]], COR.amarelo, { grad: 'liso', x: 0.1, y: 0.64, z: 0.06 }), traco([[0.5, 0.64], [0.9, 0.7], [1.1, 0.72]], 0.03, COR.laranja, { grad: 'liso', z: 0.04 }));
  }
  // vidros translúcidos com reflexo recortado, por cima do interior
  for (const vd of SEDAN.vidros) {
    const g = vidro(vd, { cor });
    animavel(g);
    g.traverse((m) => { if (m.isMesh) m.material.opacity = m.userData.op0 * 0.34; });
    L.push(g);
  }

  const chassi = grupo('chassi');
  empilhar(chassi, L, 0.02);
  const zTopo = L.length * 0.02;
  const fum = comb ? fumaca(-2.3, 0.36, { escala: 0.9 }) : null;
  if (fum) chassi.add(fum.g);
  // rodas e peças que viajam com elas (cubo, diferencial, motor)
  const rodasG = grupo('rodas', [], { z: zTopo + 0.05 });
  const rodas = SEDAN.rodas.map((rd) => roda(rd.R, { x: rd.x, raios: 5, lod: 'alto', pinca: COR.amarelo }));
  for (const r of rodas) rodasG.add(r.g);
  const eixos = grupo('eixos', [], { z: zTopo + 0.3 });
  for (const rd of SEDAN.rodas) {
    const cubo = grupo('cubo', [circulo(0.085, COR.amarelo, { grad: 'r' }), circulo(0.03, COR.tinta, { grad: 'liso', z: 0.01 })], { x: rd.x, y: rd.R });
    presas.push({ obj: cubo, x: rd.x, y0: rd.R });
    eixos.add(cubo);
  }
  for (const p of presas) if (!p.obj.parent) eixos.add(p.obj);
  const sombra = grupo('sombra', [elipse(2.45, 0.15, T(COR.tinta.base), { grad: 'r', forca: 0.4, op: 0.22, z: -0.1 }), elipse(2.0, 0.065, T(COR.tinta.base), { grad: 'liso', op: 0.4, z: -0.09 })]);
  raiz.add(sombra, chassi, rodasG, eixos);

  const animar = (t) => {
    rodas.forEach((r, i) => { r.girar(t, v); r.g.position.y = r.R + 0.03 * S.hop(t, SEDAN.rodas[i].x); });
    const hv = 0.04 * S.heave(t);
    chassi.position.y = hv; chassi.rotation.z = rad(1.4 * S.pitch(t));
    for (const p of presas) p.obj.position.y = p.y0 + 0.03 * S.hop(t, p.x);
    // molas: topo preso à carroceria, base na roda: esticam e comprimem
    for (const m of molas) {
      const baseY = 0.34 + 0.03 * S.hop(t, m.x) - hv;
      m.g.scale.y = Math.max(0.25, (0.98 - baseY) / 0.64);
    }
    bancos.forEach((b, i) => { b.encosto.rotation.z = rad(-3 * S.pitch(t - 0.1 - i * 0.04) + 1.2 * Math.sin(TAU * 0.9 * t + i)); });
    if (fum) fum.animar(t);
    for (const f of anim) f(t);
  };
  animar(0);
  return { raiz, animar, rodas, chassi, S };
}

// ---------- faróis e luzes (frente e traseira) ----------
// FRENTE e TRÁS de um sedan genérico, lado a lado. Camadas: sombra, 2 vistas (volume de lataria, vidro com reflexo e ocupantes, pneus,
// para-choque, grade, espelhos) e as lâmpadas. Movimento: cada lâmpada tem a sua própria envoltória com ATRASO (ação sobreposta);
// o freio acende com mola (passa do ponto e assenta) começando pela esquerda, depois a direita e por último a luz alta; o pisca varre
// 3 segmentos de dentro para fora e some suave; os halos respiram em fases diferentes; a carroceria assenta por mola a cada ciclo.
// opções: estado ('acesos' | 'freando' | 'pisca-esquerdo' | 'pisca-alerta'), cor, semente
export function farolELuzes(o = {}) {
  const cor = COR[o.cor || 'turquesa'], estado = o.estado || 'acesos';
  const fase = aleatorio((o.semente ?? 1) * 31337 + 5).faixa(0, TAU);
  const raiz = grupo('farol-e-luzes');
  const anim = [];

  // lâmpada: carcaça, base apagada, lente acesa animável, halo e anéis; env(t) devolve a intensidade 0..1
  const lampada = (x, y, w, h, apag, ace, luz, env, { tam = 0.7, forca = 0.8, nucleo = true } = {}) => {
    const g = grupo('lampada', [], { x, y });
    g.add(retangulo(w * 1.2, h * 1.3, T(COR.tinta.base), { raio: Math.min(w, h) * 0.45, grad: 'v' }), retangulo(w, h, apag, { raio: Math.min(w, h) * 0.4, grad: 'v', z: 0.002 }));
    const lente = animavel(grupo('lente', [retangulo(w * 0.9, h * 0.82, ace, { raio: Math.min(w, h) * 0.34, grad: 'v' }), ...(nucleo ? [retangulo(w * 0.55, h * 0.4, BR, { raio: h * 0.15, grad: 'liso', z: 0.002, op: 0.85 }), circulo(h * 0.07, BR, { x: w * 0.2, y: h * 0.14, grad: 'liso', z: 0.004 })] : [])], { z: 0.004 }));
    g.add(lente);
    const h1 = daPeca(animavel(noTopo(halo(tam, luz, forca, { x: 0, y: 0, z: 0.4 })))); // o brilho é da lâmpada
    const h2 = daPeca(animavel(haloEmAneis(tam * 0.32, 3, T(luz), 0.08, { z: 0.39 })));
    h2.traverse((q) => { q.renderOrder = 8990; });
    g.add(h1, h2);
    anim.push((t) => { const k = lim(env(t)); opac(lente, k); opac(h1, k); opac(h2, k); const s = 0.85 + 0.2 * k; h1.scale.setScalar(s); h2.scale.setScalar(s); });
    return g;
  };

  // envoltórias (cada uma pura de t)
  const respira = (ph, base = 0.82) => (t) => base + (1 - base) * vaiEVolta(t + ph + fase, 2.6);
  const freio = (delay) => (t) => { const c = ciclo(t, 1.6) * 1.6; return mola(c - 0.1 - delay, { freq: 16, amort: 6 }) * (1 - entre(c, 1.15 + delay, 1.4, ease.suave)); };
  const pisca = (delay) => (t) => { const c = ciclo(t, 0.9) * 0.9; return entre(c, 0.02 + delay, 0.14 + delay, ease.out) * (1 - entre(c, 0.52 + delay * 0.5, 0.64 + delay * 0.5, ease.suave)); };

  const corpoVista = (tras) => {
    const L = [];
    for (const sx of [-1, 1]) L.push(volume(0.24, 0.5, COR.grafite, { raio: 0.06, x: sx * 0.84, y: 0.25 }), retangulo(0.02, 0.4, T(COR.cinza.luz), { x: sx * 0.84 - 0.06, y: 0.25, grad: 'liso', z: 0.05, op: 0.5 }));
    const ext = suavizar([[-0.9, 0.4, 0.1], [-0.9, 1.0, 0.16], [-0.74, 1.02, 0.03], [-0.6, 1.44, 0.2], [0.6, 1.44, 0.2], [0.74, 1.02, 0.03], [0.9, 1.0, 0.16], [0.9, 0.4, 0.1]]);
    L.push(recortar(poligono(ext, cor, { grad: 'v', forca: 0.55 }), [
      retangulo(1.9, 0.3, T(cor.sombra), { y: 0.5, grad: 'v', op: 0.82, z: 0.001 }),
      retangulo(1.6, 0.05, T(cor.luz), { y: 0.97, raio: 0.02, grad: 'liso', op: 0.7, z: 0.002 }),
      retangulo(0.03, 0.62, T(cor.sombra), { x: 0, y: 0.68, grad: 'liso', op: 0.5, z: 0.002 }),
      elipse(0.5, 0.04, T(cor.luz), { x: -0.1, y: 1.4, grad: 'liso', op: 0.6, z: 0.003 }),
      poligono([[-0.5, 0.45], [-0.38, 0.45], [-0.12, 1.0], [-0.24, 1.0]], BR, { grad: 'liso', op: 0.1, z: 0.004 }),
    ]));
    L.push(retangulo(1.76, 0.2, COR.grafite, { y: 0.38, raio: 0.08, grad: 'v', z: 0.01 }), retangulo(1.6, 0.025, T(COR.cinza.luz), { y: 0.455, grad: 'liso', z: 0.02, op: 0.8 }));
    const gl = [[-0.64, 1.04], [-0.52, 1.37], [0.52, 1.37], [0.64, 1.04]];
    L.push(vidro(gl, { cor, filhos: [ocupante(-0.2, 1.04, { tam: 1.1, pele: tras ? 'oliva' : 'dourada' }), ocupante(0.2, 1.04, { tam: 1.1, pele: 'trigo', cabelo: 'castanho' })] }));
    for (const sx of [-1, 1]) L.push(solido(suavizar([[sx * 0.9, 1.06, 0.03], [sx * 1.0, 1.1, 0.03], [sx * 1.02, 1.0, 0.03], [sx * 0.9, 0.98, 0.03]]), cor), circulo(0.035, VIDRO, { x: sx * 0.98, y: 1.04, grad: 'd', z: 0.1 }));
    return L;
  };

  const frente = () => {
    const L = corpoVista(false);
    L.push(volume(0.64, 0.2, COR.tinta, { raio: 0.05, x: 0, y: 0.66, z: 0.04 }));
    for (let i = 0; i < 4; i++) L.push(retangulo(0.58, 0.018, T(COR.cinza.luz), { x: 0, y: 0.6 + i * 0.045, grad: 'liso', z: 0.08, op: 0.85 }));
    L.push(retangulo(0.38, 0.1, BR, { x: 0, y: 0.43, raio: 0.02, grad: 'v', z: 0.06 }), retangulo(0.3, 0.012, T(COR.cinza.base), { x: 0, y: 0.43, grad: 'liso', z: 0.07 }));
    L.push(traco([[-0.45, 1.04], [0.1, 1.33]], 0.016, COR.grafite, { grad: 'liso', z: 0.12 }), traco([[0.05, 1.04], [0.5, 1.33]], 0.016, COR.grafite, { grad: 'liso', z: 0.12 }));
    for (const sx of [-1, 1]) {
      const ladoEsq = sx > 0; // esquerdo do carro = direita da tela
      const dly = ladoEsq ? 0 : 0.07;
      L.push(lampada(sx * 0.62, 0.78, 0.44, 0.18, COR.cinza, COR.amarelo, COR.amarelo.luz, respira(sx * 0.4)));
      L.push(retangulo(0.3, 0.025, BR, { x: sx * 0.62, y: 0.71, raio: 0.012, grad: 'liso', z: 0.06, op: 0.9 }));
      const piscando = estado === 'pisca-alerta' || (estado === 'pisca-esquerdo' && ladoEsq);
      L.push(lampada(sx * 0.66, 0.56, 0.32, 0.075, tons(COR.laranja.sombra), COR.laranja, COR.laranja.luz, piscando ? pisca(dly) : () => 0, { tam: 0.5, forca: 0.9, nucleo: false }));
      L.push(circulo(0.04, COR.cinza, { x: sx * 0.38, y: 0.4, grad: 'r', z: 0.07 }), circulo(0.026, T(COR.amarelo.luz), { x: sx * 0.38, y: 0.4, grad: 'r', z: 0.08 }));
    }
    return L;
  };
  const tras = () => {
    const L = corpoVista(true);
    L.push(retangulo(0.4, 0.11, BR, { x: 0, y: 0.58, raio: 0.02, grad: 'v', z: 0.05 }), retangulo(0.32, 0.012, T(COR.cinza.base), { x: 0, y: 0.58, grad: 'liso', z: 0.06 }));
    for (const sx of [-1, 1]) L.push(circulo(0.04, COR.cinza, { x: sx * 0.5, y: 0.38, grad: 'r', z: 0.07 }), circulo(0.022, COR.tinta, { x: sx * 0.5, y: 0.38, grad: 'liso', z: 0.08 }), retangulo(0.16, 0.025, COR.vermelho, { x: sx * 0.78, y: 0.4, raio: 0.01, grad: 'v', z: 0.07 }));
    L.push(lampada(0, 1.075, 0.5, 0.035, tons(COR.vermelho.sombra), tons(COR.vermelho.luz), COR.vermelho.luz, estado === 'freando' ? freio(0.09) : () => 0, { tam: 0.5, forca: 0.8, nucleo: false }));
    for (const sx of [-1, 1]) {
      const ladoEsq = sx < 0;
      const dly = ladoEsq ? 0 : 0.07;
      const f = estado === 'freando' ? freio(ladoEsq ? 0 : 0.045) : (t) => 0.5 + 0.1 * vaiEVolta(t + sx, 2.2);
      L.push(lampada(sx * 0.66, 0.82, 0.4, 0.17, tons(COR.vermelho.sombra), estado === 'freando' ? tons(COR.vermelho.luz) : COR.vermelho, COR.vermelho.luz, f, { tam: estado === 'freando' ? 0.8 : 0.45, forca: estado === 'freando' ? 0.8 : 0.5 }));
      L.push(retangulo(0.18, 0.04, BR, { x: sx * 0.74, y: 0.72, grad: 'liso', z: 0.06, op: 0.7 }));
      // pisca em 3 segmentos que acendem de dentro para fora
      const piscando = estado === 'pisca-alerta' || (estado === 'pisca-esquerdo' && ladoEsq);
      for (let k = 0; k < 3; k++) {
        const seg = (t) => (piscando ? pisca(dly + (sx < 0 ? 2 - k : k) * 0.05)(t) : 0);
        L.push(lampada(sx * 0.66 + (k - 1) * 0.14, 0.62, 0.12, 0.065, tons(COR.laranja.sombra), COR.laranja, COR.laranja.luz, seg, { tam: 0.3, forca: 0.8, nucleo: false }));
      }
    }
    return L;
  };

  const gf = grupo('frente', [], { x: -1.45 }), gt = grupo('traseira', [], { x: 1.45 });
  empilhar(gf, frente(), 0.02); empilhar(gt, tras(), 0.02);
  const S = suspensao({ freq: 8, amort: 4.2, vRef: 6, xFrente: 1, xTras: -1, t0: 0.05, w: 0.2 });
  const sombra = grupo('sombra', [elipse(2.7, 0.14, T(COR.tinta.base), { grad: 'r', forca: 0.4, op: 0.22, z: -0.1 }), elipse(2.2, 0.06, T(COR.tinta.base), { grad: 'liso', op: 0.4, z: -0.09 })]);
  raiz.add(sombra, gf, gt);
  const animar = (t) => {
    // a carroceria assenta por mola (frente e trás com atraso)
    gf.position.y = 0.03 * S.heave(t); gt.position.y = 0.03 * S.heave(t - 0.12);
    gf.rotation.z = rad(0.5 * S.pitch(t)); gt.rotation.z = rad(-0.5 * S.pitch(t - 0.12));
    for (const f of anim) f(t);
  };
  animar(0);
  return { raiz, animar };
}
