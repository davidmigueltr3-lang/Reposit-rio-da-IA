// Corpo inteiro (1 unidade = 1 m, adulto com 1,70, origem nos pés em y = 0, VISTA DE FRENTE): silhueta, esqueleto, músculos e
// camada de órgãos. Todas as camadas usam os mesmos pontos de referência (J), então se alinham e podem ser empilhadas.
// Cada camada tem pivôs próprios (ombro, cotovelo, quadril, joelho, pescoço, tórax) e anima com ação sobreposta e respiração.
import { COR, PELE, CABELO, tons, naPaleta } from '../kit/cor.js';
import { circulo, elipse, retangulo, grupo, empilhar, poligono, rad } from '../kit/forma.js';
import { listras, pontos, sombraDeChao } from '../kit/detalhe.js';
import { aleatorio } from '../kit/aleatorio.js';
import { ease, vaiEVolta, entre, ciclo } from '../kit/anim.js';
import { P, BRANCO, blob, tubo, vol, volTubo, ancora, pilula, espelhar, semCaixa, leve } from './corpo_base.js';
import { maoSimples } from './corpo_pequenos.js';
import { construirCoracao } from './corpo_coracao.js';
import { construirPulmoes } from './corpo_pulmoes.js';
import { construirDigestivo } from './corpo_digestivo.js';
import { construirUrinario } from './corpo_urinario.js';

// ---------------------------------------------------------------------------------------------------------
// Pontos de referência do adulto (metros). Lado +x = esquerda do corpo (direita da tela).
// ---------------------------------------------------------------------------------------------------------
export const J = {
  topo: 1.7, queixo: 1.487, ombro: [0.19, 1.345], cotovelo: [0.25, 1.07], punho: [0.29, 0.825], dedo: [0.315, 0.64],
  quadril: [0.092, 0.886], joelho: [0.105, 0.485], tornozelo: [0.115, 0.085],
};
export const RESP = 4; // segundos por respiração (laço)
const resp = (t, d = 0) => vaiEVolta(t - d, RESP, ease.inOut);
// oscilação suave de laço fechado (a fase passa por ease.inOut: a velocidade nunca é constante)
const osc = (t, d = 0) => Math.sin(2 * Math.PI * ease.inOut(ciclo(t - d, RESP)));
const par = (fn) => [1, -1].map((s) => fn(s));
const lado = (pts, s) => pts.map(([x, y]) => [x * s, y]);

// ---------------------------------------------------------------------------------------------------------
// SILHUETA (adulto, criança, idoso)
// ---------------------------------------------------------------------------------------------------------
const DIMS = {
  adulto: {
    altura: 1.7,
    cabeca: [[0, 1.705], [0.048, 1.695], [0.073, 1.66], [0.078, 1.612], [0.07, 1.56], [0.05, 1.515], [0.024, 1.49], [0, 1.485]],
    orelha: [0.079, 1.6, 0.014], pescoco: [1.39, 1.53, 0.1],
    tronco: [[0.052, 1.445], [0.12, 1.418], [0.185, 1.388], [0.16, 1.28], [0.162, 1.2], [0.15, 1.12], [0.135, 1.02], [0.168, 0.92], [0.15, 0.84], [0.02, 0.795]],
    braco: { pts: [[0.19, 1.36], [0.222, 1.215], [0.25, 1.07], [0.27, 0.945], [0.29, 0.825]], ws: [0.108, 0.096, 0.078, 0.08, 0.058], dedo: [0.315, 0.64] },
    perna: { pts: [[0.09, 0.9], [0.097, 0.7], [0.105, 0.485], [0.108, 0.36], [0.115, 0.09]], ws: [0.188, 0.14, 0.1, 0.106, 0.062] },
    pe: [[0.075, 0.085], [0.15, 0.085], [0.178, 0.04], [0.162, 0.0], [0.085, 0.0], [0.068, 0.04]],
    cabelo: [[-0.081, 1.58], [-0.085, 1.64], [-0.06, 1.69], [0, 1.715], [0.06, 1.69], [0.085, 1.64], [0.081, 1.58], [0.07, 1.62], [0.05, 1.655], [0, 1.66], [-0.05, 1.655], [-0.07, 1.62]],
  },
  crianca: {
    altura: 1.1,
    cabeca: [[0, 1.1], [0.047, 1.09], [0.073, 1.055], [0.081, 1.0], [0.073, 0.95], [0.052, 0.914], [0.025, 0.9], [0, 0.897]],
    orelha: [0.082, 1.0, 0.013], pescoco: [0.86, 0.93, 0.066],
    tronco: [[0.036, 0.895], [0.085, 0.872], [0.135, 0.848], [0.116, 0.77], [0.118, 0.7], [0.126, 0.6], [0.118, 0.52], [0.126, 0.47], [0.112, 0.415], [0.015, 0.385]],
    braco: { pts: [[0.135, 0.835], [0.158, 0.73], [0.182, 0.62], [0.2, 0.53], [0.215, 0.45]], ws: [0.076, 0.068, 0.058, 0.058, 0.046], dedo: [0.228, 0.34] },
    perna: { pts: [[0.058, 0.47], [0.064, 0.35], [0.07, 0.235], [0.072, 0.15], [0.075, 0.05]], ws: [0.126, 0.092, 0.07, 0.074, 0.05] },
    pe: [[0.048, 0.055], [0.1, 0.055], [0.117, 0.025], [0.106, 0.0], [0.056, 0.0], [0.042, 0.025]],
    cabelo: [[-0.083, 0.97], [-0.087, 1.03], [-0.065, 1.085], [0, 1.112], [0.065, 1.085], [0.087, 1.03], [0.083, 0.97], [0.072, 1.01], [0.05, 1.05], [0, 1.058], [-0.05, 1.05], [-0.072, 1.01]],
  },
  idoso: {
    altura: 1.62,
    cabeca: [[0, 1.62], [0.046, 1.61], [0.07, 1.576], [0.075, 1.53], [0.068, 1.48], [0.049, 1.44], [0.024, 1.416], [0, 1.41]],
    orelha: [0.076, 1.52, 0.015], pescoco: [1.33, 1.44, 0.092],
    tronco: [[0.05, 1.37], [0.112, 1.34], [0.172, 1.31], [0.152, 1.2], [0.152, 1.12], [0.16, 1.03], [0.152, 0.96], [0.16, 0.885], [0.145, 0.82], [0.02, 0.77]],
    braco: { pts: [[0.172, 1.29], [0.204, 1.15], [0.232, 1.02], [0.258, 0.93], [0.274, 0.86]], ws: [0.1, 0.082, 0.07, 0.068, 0.05], dedo: [0.29, 0.74] },
    perna: { pts: [[0.088, 0.885], [0.103, 0.68], [0.118, 0.47], [0.112, 0.3], [0.105, 0.08]], ws: [0.17, 0.126, 0.095, 0.092, 0.06] },
    pe: [[0.072, 0.085], [0.145, 0.085], [0.172, 0.04], [0.158, 0.0], [0.082, 0.0], [0.065, 0.04]],
    cabelo: [[-0.077, 1.5], [-0.081, 1.56], [-0.06, 1.6], [0, 1.625], [0.06, 1.6], [0.081, 1.56], [0.077, 1.5], [0.067, 1.54], [0.05, 1.575], [0, 1.58], [-0.05, 1.575], [-0.067, 1.54]],
  },
};

function eixo(W, F) {
  const L = Math.hypot(F[0] - W[0], F[1] - W[1]), ux = (F[0] - W[0]) / L, uy = (F[1] - W[1]) / L;
  return (a, b) => [W[0] + a * -uy + b * ux, W[1] + a * ux + b * uy];
}

// mão da silhueta: palma com volume, 4 dedos em leque e polegar
function maoSilhueta(W, F, cor, z) {
  const T = eixo(W, F), s = Math.hypot(F[0] - W[0], F[1] - W[1]) / 0.185, m = (a, b) => T(a * s, b * s);
  const out = [vol([m(-0.03, 0.0), m(0.03, 0.0), m(0.044, 0.06), m(0.046, 0.11), m(0.0, 0.125), m(-0.046, 0.11), m(-0.04, 0.06)], cor, { n: 4, z, semente: 5, espec: [m(-0.01, 0.07).concat([0.012 * s, 60])] })];
  [[-0.036, 0.1, 0.17, -6], [-0.012, 0.115, 0.186, -2], [0.013, 0.115, 0.18, 2], [0.036, 0.1, 0.16, 7]].forEach(([a, b0, b1, ang], i) => {
    out.push(tubo([m(a, b0), m(a + ang * 0.002, (b0 + b1) / 2), m(a + ang * 0.004, b1)], [0.022 * s, 0.02 * s, 0.017 * s], cor, { z: z - 0.001, grad: 'h', forca: 0.5, n: 3 }));
  });
  out.push(tubo([m(0.03, 0.035), m(0.058, 0.09), m(0.075, 0.13)], [0.032 * s, 0.028 * s, 0.024 * s], cor, { z: z - 0.001, grad: 'h', forca: 0.5, n: 4 }));
  return out;
}

const ROUPA = {
  adulto: { camisa: COR.anil, calca: COR.turquesa, sapato: COR.branco, longa: false, mangaLonga: false },
  crianca: { camisa: COR.amarelo, calca: COR.roxo, sapato: COR.coral, longa: false, mangaLonga: false },
  idoso: { camisa: COR.coral, calca: COR.cinza, sapato: COR.marrom, longa: true, mangaLonga: true },
};

export function silhueta({ tipo = 'adulto', pele, cor, simples = false, vestido = false } = {}) {
  const D = DIMS[tipo];
  const c = cor || pele || (tipo === 'adulto' ? PELE.dourada : tipo === 'crianca' ? PELE.rosada : PELE.oliva);
  const raiz = grupo('silhueta-' + tipo);
  const espelho = (pts) => [...pts, ...espelhar(pts).reverse()];
  const partes = [];
  const sombra = tons(c.sombra);
  const [pn0, pn1, pw] = D.pescoco;
  partes.push(volTubo([[0, pn0], [0, (pn0 + pn1) / 2], [0, pn1]], pw, c, { z: -0.01, n: 3, esp: false }));
  partes.push(elipse(pw * 0.55, 0.022, sombra, { y: D.cabeca[D.cabeca.length - 1][1] - 0.012, z: -0.005, grad: 'liso', op: 0.55 }));
  // pernas e pés (com dedos e joelho em volume)
  par((s) => {
    partes.push(volTubo(lado(D.perna.pts, s), D.perna.ws, c, { z: 0, n: 10, luz: -s, esp: false }));
    if (!simples) {
      const k = D.perna.pts[2];
      partes.push(elipse(0.033, 0.026, tons(c.luz), { x: k[0] * s - 0.006 * s, y: k[1] - 0.005, z: 0.003, grad: 'd', op: 0.5 }), elipse(0.028, 0.012, sombra, { x: k[0] * s, y: k[1] + 0.045, z: 0.003, grad: 'liso', op: 0.3 }));
    }
    if (!vestido) partes.push(vol(lado(D.pe, s), c, { n: 4, z: 0.001, semente: 3, espec: [[D.pe[0][0] * s + 0.01 * s, 0.05, 0.012, 20]] }));
    else {
      const Rp = ROUPA[tipo], pe = D.pe;
      const calcaPts = Rp.longa ? D.perna.pts.slice(0, 4).concat([[D.perna.pts[4][0], D.perna.pts[4][1] + 0.06]]) : [D.perna.pts[0], [(D.perna.pts[0][0] + D.perna.pts[1][0]) / 2, (D.perna.pts[0][1] + D.perna.pts[1][1]) / 2 - 0.03], [D.perna.pts[1][0], D.perna.pts[1][1] - 0.02]];
      const calcaWs = Rp.longa ? D.perna.ws.map((w, i) => w * (i === 4 ? 1.35 : 1.14)) : [D.perna.ws[0] * 1.16, D.perna.ws[0] * 0.98, D.perna.ws[1] * 1.1];
      partes.push(vol(lado(pe, s), Rp.sapato, { n: 4, z: 0.001, semente: 3, espec: [[pe[0][0] * s + 0.01 * s, 0.05, 0.012, 20]], filhos: () => [retangulo(0.1, 0.014, tons(COR.grafite.base), { x: (pe[0][0] + pe[1][0]) / 2 * s, y: 0.007, grad: 'liso', raio: 0.006 }), tubo(lado([[pe[0][0] + 0.02, 0.07], [pe[1][0] - 0.01, 0.066]], s), 0.01, tons(naPaleta('#FFFFFF')), { grad: 'liso', op: 0.8, n: 2 })] }));
      partes.push(volTubo(lado(calcaPts, s), calcaWs, Rp.calca, { z: 0.004, n: 8, luz: -s, esp: false }));
      const fim = calcaPts[calcaPts.length - 1];
      partes.push(tubo([[(fim[0] - calcaWs[calcaWs.length - 1] * 0.5) * s, fim[1]], [(fim[0] + calcaWs[calcaWs.length - 1] * 0.5) * s, fim[1]]], 0.012, tons(Rp.calca.luz), { z: 0.006, grad: 'liso', n: 2, ponta: 'seca', op: 0.9 }));
    }
  });
  // tronco com volume, clavículas, esterno, linha do abdome
  const troncoV = vol(espelho(D.tronco), c, {
    n: 8, z: 0.01, semente: 4, passo: 0.04, espec: [[-0.07, D.tronco[1][1] - 0.09, 0.03, 60]],
    filhos: simples ? [] : (S, b) => [
      tubo([[-0.12, D.tronco[1][1] - 0.02], [-0.06, D.tronco[1][1] - 0.035], [-0.01, D.tronco[1][1] - 0.03]], 0.008, sombra, { grad: 'liso', op: 0.5, n: 3 }),
      tubo([[0.12, D.tronco[1][1] - 0.02], [0.06, D.tronco[1][1] - 0.035], [0.01, D.tronco[1][1] - 0.03]], 0.008, sombra, { grad: 'liso', op: 0.5, n: 3 }),
      tubo([[0, D.tronco[1][1] - 0.05], [0, D.tronco[5][1]]], 0.006, sombra, { grad: 'liso', op: 0.35, n: 3 }),
      elipse(0.06, 0.07, tons(c.luz), { x: -0.07, y: D.tronco[2][1] - 0.1, grad: 'liso', op: 0.18 }),
      elipse(0.06, 0.07, tons(c.luz), { x: 0.07, y: D.tronco[2][1] - 0.1, grad: 'liso', op: 0.12 }),
      elipse(0.008, 0.012, sombra, { y: D.tronco[6][1] + 0.01, grad: 'liso', op: 0.55 }),
    ],
  });
  const filhosTronco = [troncoV];
  if (vestido) {
    const Rp = ROUPA[tipo], tr = D.tronco, hem = tr[8][1] + 0.005;
    const camPts = espelho([...tr.slice(0, 9).map(([x, y], i) => [x * 1.05, y]), [0.0, hem]]);
    filhosTronco.push(vol(camPts, Rp.camisa, { n: 8, z: 0.012, semente: 9, passo: 0.04, espec: [[-0.07, tr[1][1] - 0.1, 0.03, 60]], filhos: () => [tubo([[-tr[8][0], hem + 0.02], [0, hem + 0.02], [tr[8][0], hem + 0.02]], 0.014, tons(Rp.camisa.luz), { grad: 'liso', op: 0.7, n: 4 }), tubo([[-tr[5][0] * 0.9, tr[5][1]], [0, tr[5][1] - 0.012], [tr[5][0] * 0.9, tr[5][1]]], 0.02, tons(Rp.camisa.sombra), { grad: 'liso', op: 0.3, n: 4 })].concat(Rp.longa ? [0, 1, 2, 3].map((i) => circulo(0.007, tons(naPaleta('#FFFFFF')), { x: 0, y: tr[2][1] - 0.08 - i * 0.09, grad: 'd' })) : [retangulo(0.05, 0.05, tons(Rp.camisa.luz), { x: -0.08, y: tr[3][1] - 0.04, raio: 0.008, grad: 'v', op: 0.9 })]) }));
    // gola
    filhosTronco.push(tubo([[-0.058 * (D.altura / 1.7 + 0.3), tr[0][1] - 0.005], [0, tr[0][1] - 0.04], [0.058 * (D.altura / 1.7 + 0.3), tr[0][1] - 0.005]], 0.014, tons(Rp.camisa.luz), { z: 0.02, grad: 'liso', n: 4 }));
    // cós da bermuda ou cinto da calça
    filhosTronco.push(tubo([[-tr[8][0] * 0.98, hem - 0.01], [0, hem - 0.015], [tr[8][0] * 0.98, hem - 0.01]], 0.018, tons(Rp.calca.base), { z: 0.016, grad: 'v', n: 4 }));
  }
  const troncoG = ancora(0, D.tronco[3][1], filhosTronco, 'tronco');
  partes.push(troncoG);
  // braços e mãos: um grupo por lado, com pivô no ombro
  const bx = D.braco, bracosG = [];
  par((s) => {
    const fil = [volTubo(lado(bx.pts, s), bx.ws, c, { z: 0.02, n: 8, luz: -s, esp: false })];
    if (!simples) fil.push(elipse(0.022, 0.03, sombra, { x: bx.pts[2][0] * s + 0.01 * s, y: bx.pts[2][1], z: 0.024, grad: 'liso', op: 0.3 }));
    const W = [bx.pts[bx.pts.length - 1][0] * s, bx.pts[bx.pts.length - 1][1]], F = [bx.dedo[0] * s, bx.dedo[1]];
    fil.push(...maoSilhueta(W, F, c, 0.021));
    if (vestido) {
      const Rp = ROUPA[tipo], np = Rp.mangaLonga ? bx.pts.length : 3, pts = bx.pts.slice(0, np);
      fil.push(volTubo(lado(pts, s), bx.ws.slice(0, np).map((w) => w * 1.14), Rp.camisa, { z: 0.026, n: 8, luz: -s, esp: false }));
      const fimM = pts[pts.length - 1];
      fil.push(tubo([[(fimM[0] - 0.045) * s, fimM[1]], [(fimM[0] + 0.045) * s, fimM[1]]], 0.016, tons(Rp.camisa.luz), { z: 0.028, grad: 'liso', n: 2, ponta: 'seca', op: 0.9 }));
    }
    const gB = ancora(bx.pts[0][0] * s, bx.pts[0][1], fil, 'ombro'); bracosG.push({ g: gB, s });
    partes.push(gB);
  });
  // cabeça, orelhas e cabelo
  const [ox, oy, orad] = D.orelha;
  const cabPartes = [];
  par((s) => cabPartes.push(vol([[0, orad * 1.3], [orad, 0], [0, -orad * 1.3], [-orad * 0.8, 0]].map(([x, y]) => [x + ox * s, y + oy]), c, { n: 5, z: 0.03, semente: 6, rim: false, espec: [[ox * s, oy + 0.005, orad * 0.3, 40]] })));
  cabPartes.push(vol(espelho(D.cabeca), c, { n: 8, z: 0.035, semente: 7, passo: 0.05, espec: [[-0.035, D.cabeca[2][1] - 0.01, 0.018, 50], [-0.055, D.cabeca[3][1] - 0.04, 0.008, 50]] }));
  const hairCor = tipo === 'idoso' ? CABELO.grisalho : tipo === 'crianca' ? CABELO.castanhoClaro : CABELO.castanho;
  if (!simples) cabPartes.push(vol(D.cabelo, hairCor, { n: 6, z: 0.04, semente: 8, espec: [[-0.03, D.cabelo[3][1] - 0.012, 0.018, 20]] }));
  const cabG = ancora(0, pn0, cabPartes, 'cabeca');
  partes.push(cabG);
  if (tipo === 'idoso') {
    const madeira = COR.marrom;
    partes.push(volTubo([[0.292, 0.0], [0.292, 0.5], [0.292, 0.8]], 0.016, madeira, { z: 0.015, n: 4, esp: false }));
    partes.push(volTubo([[0.292, 0.79], [0.292, 0.835], [0.262, 0.86], [0.236, 0.84]], 0.016, madeira, { z: 0.015, n: 5, esp: false }));
    partes.push(circulo(0.011, tons(naPaleta('#2E2B55')), { x: 0.292, y: 0.006, z: 0.016, grad: 'liso' }));
  }
  if (!simples) partes.push(sombraDeChao(D.altura * 0.42, 0.35, { y: 0.004, z: -0.05 }));
  empilhar(raiz, partes, 0.0006);
  raiz.userData.vida = { troncoG, cabG, bracosG };
  return raiz;
}

// movimento da silhueta: respira (tórax), a cabeça segue com atraso, os braços balançam do ombro com a mão atrasando
export function vidaDaSilhueta(raiz, t) {
  const { troncoG, cabG, bracosG } = raiz.userData.vida;
  const u = vaiEVolta(t, RESP, ease.inOut);
  troncoG.scale.set(1 + 0.014 * u, 1 + 0.01 * u, 1);
  cabG.rotation.z = rad(1.4 * osc(t, 0.3));
  bracosG.forEach(({ g, s }) => { g.rotation.z = rad(s * -1.6 * osc(t, 0.12)); });
}

// ---------------------------------------------------------------------------------------------------------
// ESQUELETO (adulto, vista de frente), com pivôs: crânio (pescoço), tórax, braços (ombro, cotovelo), pernas (quadril, joelho)
// ---------------------------------------------------------------------------------------------------------
export function esqueleto({ estilo = 'marfim', detalhe = 'alto' } = {}) {
  const raiz = grupo('esqueleto');
  const raiox = estilo === 'raiox', reg = estilo === 'regioes', alto = detalhe === 'alto';
  const cE = reg ? COR.amarelo : raiox ? tons(naPaleta('#C9F1FF')) : P.osso; // axial
  const cA = reg ? COR.turquesa : raiox ? tons(naPaleta('#A8E3FF')) : P.osso; // apendicular
  const cC = reg ? COR.laranja : raiox ? tons(naPaleta('#E6FAFF')) : P.osso; // cabeça
  const cart = reg ? tons(naPaleta('#F2B8D8')) : raiox ? tons(naPaleta('#79BFFF')) : P.cartilagem;
  const escuro = raiox ? tons(naPaleta('#0E2D6B')) : P.cavidade;
  const cap = (x, y, r) => circulo(r, cart, { x, y, z: 0.003, grad: 'd', forca: 0.5, op: 0.9 });

  // ---- crânio e mandíbula (pivô no pescoço) ----
  const cranio = vol([[0, 1.705], [0.055, 1.692], [0.077, 1.648], [0.079, 1.6], [0.066, 1.562], [0.04, 1.548], [0, 1.545], [-0.04, 1.548], [-0.066, 1.562], [-0.079, 1.6], [-0.077, 1.648], [-0.055, 1.692]], cC, {
    z: 0.02, semente: 11, espec: [[-0.03, 1.665, 0.02, 40]],
    filhos: () => [tubo([[-0.062, 1.666], [0, 1.682], [0.062, 1.666]], 0.005, tons(cC.sombra), { grad: 'liso', op: 0.8, n: 4 }), tubo([[0, 1.69], [0, 1.628]], 0.004, tons(cC.sombra), { grad: 'liso', op: 0.7, n: 2 }), tubo([[-0.07, 1.62], [-0.05, 1.605]], 0.004, tons(cC.sombra), { grad: 'liso', op: 0.6, n: 2 }), tubo([[0.07, 1.62], [0.05, 1.605]], 0.004, tons(cC.sombra), { grad: 'liso', op: 0.6, n: 2 })],
  });
  const face = vol([[-0.064, 1.58], [-0.052, 1.54], [-0.03, 1.515], [0, 1.508], [0.03, 1.515], [0.052, 1.54], [0.064, 1.58], [0.0, 1.6]], cC, { z: 0.021, semente: 12, rim: false, espec: [[-0.035, 1.56, 0.01, 30]] });
  const orbitas = par((s) => grupo('orbita', [circulo(0.02, tons(cC.sombra), { x: s * 0.031, y: 1.607, z: 0.029, grad: 'liso' }), circulo(0.016, escuro, { x: s * 0.031, y: 1.607, z: 0.03, grad: 'd', forca: 0.4 }), circulo(0.004, BRANCO, { x: s * 0.027, y: 1.612, z: 0.031, grad: 'liso', op: 0.6 })]));
  const nariz = poligono([[0, 1.585], [-0.009, 1.55], [0.009, 1.55]], escuro, { z: 0.03, grad: 'liso' });
  const arcoZig = par((s) => tubo([[0.055 * s, 1.585], [0.07 * s, 1.568], [0.06 * s, 1.55]], 0.006, tons(cC.luz), { z: 0.028, grad: 'liso', n: 3, op: 0.8 }));
  const mandibula = volTubo([[-0.06, 1.57], [-0.054, 1.52], [-0.03, 1.49], [0, 1.484], [0.03, 1.49], [0.054, 1.52], [0.06, 1.57]], 0.016, reg ? tons(naPaleta('#FFE08A')) : cC, { z: 0.023, n: 5, esp: false });
  const dentes = grupo('dentes', [0, 1, 2, 3, 4, 5, 6, 7].map((i) => retangulo(0.0062, 0.011, tons(naPaleta('#FFFFFF')), { x: -0.0217 + i * 0.0062, y: 1.53, z: 0.031, grad: 'v', forca: 0.4, raio: 0.002 })));
  const cabeca = ancora(0, 1.49, [cranio, face, mandibula, ...orbitas, nariz, ...arcoZig, dentes], 'cranio');

  // ---- coluna (cervical, torácica, lombar, sacro, cóccix) com discos azulados entre as vértebras ----
  const miolo = tubo([[0, 1.478], [0, 1.2], [0, 0.93]], 0.03, cart, { z: 0.0, grad: 'liso', n: 4 });
  const vert = (y, w, h, k) => {
    const v = pilula(w, h, cE, { y, z: 0.01, grad: 'v', forca: 0.55, redondo: 0.55 });
    const g = [v, elipse(w * 0.32, h * 0.18, tons(cE.luz), { y: y + h * 0.18, z: 0.0105, grad: 'liso', op: 0.7 })];
    if (k > 0) g.push(tubo([[-w * 0.5 - 0.01 - k * 0.003, y], [-w * 0.5, y]], h * 0.35, tons(cE.sombra), { z: 0.009, grad: 'liso', n: 1 }), tubo([[w * 0.5 + 0.01 + k * 0.003, y], [w * 0.5, y]], h * 0.35, tons(cE.sombra), { z: 0.009, grad: 'liso', n: 1 }));
    return g;
  };
  const coluna = grupo('coluna', [miolo]);
  for (let i = 0; i < 7; i++) vert(1.47 - i * 0.0125, 0.026 + 0.002 * i, 0.0105, 0).forEach((p) => coluna.add(p));
  for (let j = 0; j < 12; j++) vert(1.385 - j * 0.0245, 0.036 + 0.0016 * j, 0.0205, 1).forEach((p) => coluna.add(p));
  for (let k = 0; k < 5; k++) vert(1.075 - k * 0.033, 0.052 + 0.004 * k, 0.028, 2).forEach((p) => coluna.add(p));
  coluna.add(vol([[-0.044, 0.93], [0.044, 0.93], [0.03, 0.87], [0.012, 0.825], [-0.012, 0.825], [-0.03, 0.87]], cE, { n: 5, z: 0.012, semente: 13, espec: [[-0.02, 0.9, 0.01, 60]], filhos: () => [-0.022, -0.007, 0.007, 0.022].map((x, i) => circulo(0.004, escuro, { x, y: 0.9 - (i % 2) * 0.03, grad: 'liso', op: 0.9 })) }));
  coluna.add(tubo([[0, 0.83], [0, 0.795]], 0.012, cE, { z: 0.012, grad: 'liso', n: 2 }));

  // ---- tórax: costelas (com cartilagem), esterno, clavículas e escápulas; pivô no centro do peito ----
  const xm = [0.045, 0.075, 0.095, 0.108, 0.118, 0.126, 0.131, 0.133, 0.133, 0.128, 0.112, 0.094];
  const costelas = grupo('costelas');
  for (let k = 0; k < 12; k++) {
    const yv = 1.385 - 0.0245 * k;
    par((s) => {
      const osP = lado([[0.03, yv], [xm[k] * 0.6, yv - 0.002], [xm[k], yv - 0.026], [xm[k] * (k > 9 ? 0.93 : 0.76), yv - 0.052 - 0.006 * k]], s);
      if (alto) costelas.add(volTubo(osP, 0.0105, cE, { z: 0.05, n: 6, luz: -s, esp: false }));
      else costelas.add(tubo(osP, 0.0105, cE, { z: 0.05, grad: 'h', n: 6, forca: 0.5 }));
      const ult = osP[3];
      let fim = null;
      if (k < 7) fim = [0.027 * s, 1.35 - 0.0275 * k];
      else if (k < 10) fim = [[0.045, 1.17], [0.06, 1.15], [0.075, 1.125]][k - 7].map((v, i) => (i === 0 ? v * s : v));
      if (fim) costelas.add(tubo([ult, [(ult[0] + fim[0]) / 2, (ult[1] + fim[1]) / 2 - 0.004], fim], 0.009, cart, { z: 0.049, grad: 'liso', n: 4 }));
    });
  }
  const esterno = [
    vol([[-0.028, 1.372], [0.028, 1.372], [0.022, 1.325], [-0.022, 1.325]], cE, { n: 3, z: 0.06, semente: 14, espec: [[-0.01, 1.355, 0.008, 40]] }),
    vol([[-0.017, 1.32], [0.017, 1.32], [0.021, 1.185], [-0.021, 1.185]], cE, { n: 3, z: 0.06, semente: 15, espec: [[-0.007, 1.28, 0.008, 40]] }),
    poligono([[-0.01, 1.18], [0.01, 1.18], [0, 1.145]], cart, { z: 0.06, grad: 'liso' }),
  ];
  const escapulas = par((s) => vol(lado([[0.185, 1.385], [0.135, 1.352], [0.116, 1.28], [0.128, 1.225], [0.152, 1.26], [0.172, 1.33]], s), tons(cA.base), { n: 4, z: 0.03, semente: 16, rim: false, espec: [[0.14 * s, 1.32, 0.01, 60]], filhos: () => [tubo(lado([[0.13, 1.34], [0.15, 1.31]], s), 0.004, tons(cA.luz), { grad: 'liso', op: 0.6, n: 2 })] }));
  const claviculas = par((s) => volTubo(lado([[0.022, 1.356], [0.07, 1.372], [0.13, 1.368], [0.186, 1.38]], s), 0.013, cA, { z: 0.07, n: 6, luz: -s }));
  const torax = ancora(0, 1.2, [...escapulas, costelas, ...esterno, ...claviculas], 'torax');

  // ---- braços: ombro -> cotovelo (pivô) -> mão ----
  const bracos = par((s) => {
    const glen = [cap(0.19 * s, 1.335, 0.016)];
    const umero = volTubo([[0.196 * s, 1.335], [0.226 * s, 1.2], [0.25 * s, 1.075]], [0.034, 0.024, 0.04], cA, { z: 0.072, n: 5, luz: -s, esp: false });
    const cabU = [circulo(0.025, cA, { x: 0.196 * s, y: 1.335, z: 0.073, grad: 'd' }), cap(0.196 * s, 1.335, 0.014), cap(0.25 * s, 1.075, 0.016)];
    const ulna = volTubo([[0.243 * s, 1.07], [0.26 * s, 0.95], [0.274 * s, 0.828]], [0.02, 0.014, 0.017], cA, { z: 0.074, n: 5, luz: -s, esp: false });
    const radio = volTubo([[0.262 * s, 1.065], [0.282 * s, 0.945], [0.303 * s, 0.822]], [0.016, 0.014, 0.03], cA, { z: 0.075, n: 5, luz: -s, esp: false });
    const mao = maoSimples(cA);
    mao.scale.set(0.0105 * s, 0.0105, 1);
    mao.position.set(0.29 * s, 0.825 - 0.012, 0.076);
    mao.rotation.z = s === 1 ? rad(180 + 8) : rad(180 - 8);
    const ant = ancora(0.25 * s, 1.07, [ulna, radio, mao], 'cotovelo');
    return { g: ancora(0.19 * s, 1.34, [...glen, umero, ...cabU, ant], 'ombro'), ant, s };
  });

  // ---- bacia e pernas: quadril -> joelho (pivô) -> tornozelo ----
  const bacia = par((s) => grupo('bacia', [
    vol(lado([[0.042, 0.99], [0.075, 1.005], [0.12, 1.02], [0.157, 0.99], [0.162, 0.945], [0.145, 0.905], [0.125, 0.88], [0.1, 0.862], [0.085, 0.862], [0.05, 0.9], [0.04, 0.95]], s), cE, { n: 5, z: 0.02, semente: 17, espec: [[0.1 * s, 0.985, 0.014, 20]], filhos: () => [tubo(lado([[0.06, 1.0], [0.12, 1.012], [0.152, 0.985]], s), 0.006, tons(cE.luz), { grad: 'liso', op: 0.7, n: 3 })] }),
    volTubo(lado([[0.108, 0.862], [0.098, 0.82], [0.06, 0.798], [0.012, 0.81]], s), 0.02, cE, { z: 0.022, n: 5, luz: -s, esp: false }),
    elipse(0.017, 0.022, escuro, { x: 0.075 * s, y: 0.838, z: 0.03, grad: 'liso' }),
    circulo(0.027, tons(cE.sombra), { x: 0.092 * s, y: 0.886, z: 0.024, grad: 'liso', op: 0.9 }),
  ]));
  const pernas = par((s) => {
    const m = (pts) => lado(pts, s);
    const cabecaF = circulo(0.021, cA, { x: 0.092 * s, y: 0.886, z: 0.05, grad: 'd' });
    const colo = volTubo(m([[0.092, 0.886], [0.12, 0.865]]), 0.026, cA, { z: 0.049, n: 3, luz: -s, esp: false });
    const tro = circulo(0.02, cA, { x: 0.142 * s, y: 0.868, z: 0.049, grad: 'd' });
    const femur = volTubo(m([[0.125, 0.86], [0.115, 0.7], [0.105, 0.52]]), [0.032, 0.028, 0.034], cA, { z: 0.05, n: 6, luz: -s });
    const condilos = vol([[-0.042, 0], [-0.03, 0.022], [0, 0.026], [0.03, 0.022], [0.042, 0], [0.03, -0.02], [0, -0.024], [-0.03, -0.02]].map(([x, y]) => [x + 0.103 * s, y + 0.5]), cA, { n: 4, z: 0.05, semente: 18, rim: false, espec: [[0.095 * s, 0.506, 0.008, 20]] });
    const tibia = volTubo(m([[0.098, 0.462], [0.1, 0.27], [0.105, 0.09]]), [0.05, 0.028, 0.034], cA, { z: 0.05, n: 6, luz: -s });
    const fibula = volTubo(m([[0.138, 0.442], [0.14, 0.26], [0.135, 0.085]]), [0.016, 0.011, 0.015], cA, { z: 0.051, n: 6, luz: -s, esp: false });
    const patela = vol([[-0.022, 0.0], [0, 0.027], [0.022, 0], [0, -0.025]].map(([x, y]) => [x + 0.1 * s, y + 0.466]), tons(cA.luz), { n: 5, z: 0.06, semente: 19, espec: [[0.094 * s, 0.474, 0.007, 20]] });
    const mal = [circulo(0.014, cA, { x: 0.094 * s, y: 0.076, z: 0.052, grad: 'd' }), circulo(0.012, cA, { x: 0.136 * s, y: 0.07, z: 0.052, grad: 'd' }), cap(0.1 * s, 0.462, 0.018)];
    const pe = [vol(m([[0.085, 0.066], [0.145, 0.066], [0.158, 0.04], [0.09, 0.034]]), cA, { n: 4, z: 0.05, semente: 20, espec: [[0.1 * s, 0.056, 0.008, 20]] }), ...[0, 1, 2, 3, 4].map((i) => volTubo(m([[0.095 + i * 0.012, 0.04], [0.092 + i * 0.015, 0.012]]), 0.009, cA, { z: 0.051, n: 2, luz: -s, esp: false }))];
    const joelhoG = ancora(0.105 * s, 0.485, [tibia, fibula, ...mal, patela, ...pe], 'joelho');
    return { g: ancora(0.092 * s, 0.886, [cabecaF, colo, tro, femur, condilos, joelhoG], 'quadril'), joelhoG, s };
  });

  const partes = [coluna, ...bacia, torax, cabeca, ...bracos.map((b) => b.g), ...pernas.map((p) => p.g)];
  if (raiox) partes.unshift(blob([[-0.22, 1.5], [-0.2, 1.2], [-0.16, 0.84], [-0.2, 0.0], [0.2, 0.0], [0.16, 0.84], [0.2, 1.2], [0.22, 1.5]], tons(naPaleta('#1B54C8')), { z: -0.3, op: 0.18 }));
  empilhar(raiz, partes, 0.0003);

  const animar = (t) => {
    const u = resp(t), ud = resp(t, 0.12);
    torax.scale.set(1 + 0.014 * u, 1 + 0.02 * u, 1);
    costelas.rotation.z = 0; costelas.position.y = 0.006 * ud;
    cabeca.rotation.z = rad(1.6 * osc(t, 0.3));
    bracos.forEach(({ g, ant, s }) => {
      g.rotation.z = rad(s * (-1.8 * osc(t, 0.1)));
      ant.rotation.z = rad(s * (-2.6 * osc(t, 0.28)));
    });
    pernas.forEach(({ g, joelhoG, s }) => {
      g.rotation.z = rad(s * 0.7 * osc(t, 0));
      joelhoG.rotation.z = rad(s * -0.9 * osc(t, 0.2));
    });
  };
  animar(0);
  return { raiz, animar };
}

// ---------------------------------------------------------------------------------------------------------
// MÚSCULOS (adulto, vista de frente): massas de coral e rosa com fibras, sobre uma sombra roxa
// ---------------------------------------------------------------------------------------------------------
export function musculos({ detalhe = 'alto' } = {}) {
  const raiz = grupo('musculos');
  const base = tons(naPaleta('#8A2E66'));
  const cM = P.musculo, cV = P.musculoVivo, cT = P.tendao;
  const alto = detalhe === 'alto';
  const fib = (ang, larg = 0.012, gap = 0.024, op = 0.2) => (S, b) => [listras(b.w * 1.6, b.h * 1.6, ang, larg, gap, tons(COR.vermelho.sombra), { op, x: b.cx, y: b.cy })];
  const partes = [];
  const add = (...p) => partes.push(...p);
  add(silhueta({ tipo: 'adulto', cor: base, simples: true }));
  add(vol([[0, 1.705], [0.048, 1.695], [0.073, 1.66], [0.078, 1.612], [0.07, 1.56], [0.05, 1.515], [0.024, 1.49], [0, 1.485], [-0.024, 1.49], [-0.05, 1.515], [-0.07, 1.56], [-0.078, 1.612], [-0.073, 1.66], [-0.048, 1.695]], cT, { z: 0.01, semente: 31, espec: [[-0.03, 1.66, 0.016, 40]], filhos: () => par((s) => tubo([[0.06 * s, 1.6], [0.052 * s, 1.56], [0.035 * s, 1.52]], 0.01, tons(naPaleta('#FF9E8E')), { grad: 'liso', op: 0.7, n: 4 })) }));
  const m = (s, pts) => pts.map(([x, y]) => [x * s, y]);
  const g = (nome, filhos, cx, cy) => ancora(cx, cy, filhos, nome);
  const peitoral = par((s) => g('peitoral', [vol(m(s, [[0.011, 1.345], [0.1, 1.358], [0.17, 1.335], [0.196, 1.29], [0.16, 1.248], [0.1, 1.205], [0.011, 1.2]]), cM, { z: 0.02, semente: 32 + s, espec: [[0.07 * s, 1.31, 0.025, 50]], filhos: fib(-40 * s + 90), veias: 0 })], 0.1 * s, 1.28));
  const deltoide = par((s) => g('deltoide', [vol(m(s, [[0.14, 1.385], [0.19, 1.408], [0.236, 1.368], [0.246, 1.28], [0.225, 1.238], [0.19, 1.29], [0.158, 1.345]]), cV, { z: 0.03, semente: 34 + s, espec: [[0.2 * s, 1.37, 0.02, 60]], filhos: fib(100) })], 0.2 * s, 1.32));
  const trapezio = par((s) => vol(m(s, [[0.05, 1.43], [0.11, 1.418], [0.18, 1.388], [0.12, 1.372], [0.062, 1.388]]), cM, { z: 0.015, semente: 36 + s, espec: [[0.1 * s, 1.41, 0.012, 20]] }));
  const scm = par((s) => volTubo(m(s, [[0.065, 1.5], [0.04, 1.44], [0.015, 1.368]]), [0.018, 0.024, 0.018], cV, { z: 0.02, n: 5, luz: -s }));
  const abs = [];
  for (let i = 0; i < 4; i++) par((s) => abs.push(vol([[-0.025, 0.0235], [0.025, 0.0235], [0.025, -0.0235], [-0.025, -0.0235]].map(([x, y]) => [x + 0.029 * s, y + 1.16 - i * 0.052]), cV, { n: 4, z: 0.02, semente: 40 + i * 2 + (s > 0 ? 1 : 0), espec: [[0.021 * s, 1.17 - i * 0.052, 0.008, 40]] })));
  const obliquos = par((s) => vol(m(s, [[0.062, 1.19], [0.142, 1.2], [0.156, 1.1], [0.148, 1.0], [0.1, 0.952], [0.074, 1.0], [0.065, 1.1]]), cM, { z: 0.02, semente: 50 + s, espec: [[0.12 * s, 1.15, 0.016, 70]], filhos: fib(-50 * s + 90) }));
  const serratil = par((s) => [0, 1, 2].map((i) => elipse(0.012, 0.016, tons(cV.luz), { x: s * (0.146 + i * 0.002), y: 1.2 - i * 0.035, z: 0.03, grad: 'liso', op: 0.8 })));
  const biceps = par((s) => g('biceps', [volTubo(m(s, [[0.2, 1.31], [0.226, 1.2], [0.246, 1.1]]), [0.044, 0.064, 0.04], cV, { z: 0.035, n: 5, luz: -s })], 0.226 * s, 1.2));
  const antebraco = par((s) => g('antebraco', [volTubo(m(s, [[0.252, 1.08], [0.268, 0.95], [0.285, 0.84]]), [0.07, 0.054, 0.03], cM, { z: 0.035, n: 5, luz: -s }), volTubo(m(s, [[0.285, 0.845], [0.3, 0.76], [0.31, 0.65]]), [0.05, 0.05, 0.035], cT, { z: 0.034, n: 4, luz: -s, esp: false })], 0.27 * s, 0.95));
  const quadriceps = par((s) => g('quadriceps', [volTubo(m(s, [[0.095, 0.88], [0.1, 0.7], [0.105, 0.52]]), [0.07, 0.082, 0.046], cV, { z: 0.03, n: 6, luz: -s }), volTubo(m(s, [[0.15, 0.86], [0.148, 0.7], [0.132, 0.54]]), [0.05, 0.07, 0.042], cM, { z: 0.028, n: 6, luz: -s }), vol(m(s, [[0.072, 0.68], [0.084, 0.6], [0.094, 0.52], [0.07, 0.54], [0.058, 0.62]]), tons(cV.luz), { z: 0.034, semente: 60, n: 5 })], 0.1 * s, 0.7));
  const sartorio = par((s) => volTubo(m(s, [[0.142, 0.9], [0.09, 0.72], [0.066, 0.56], [0.076, 0.48]]), 0.022, cM, { z: 0.036, n: 6, luz: -s, esp: false }));
  const adutores = par((s) => vol(m(s, [[0.012, 0.8], [0.05, 0.8], [0.066, 0.62], [0.06, 0.55], [0.03, 0.62], [0.02, 0.7]]), cM, { z: 0.027, semente: 62 + s, espec: [[0.03 * s, 0.74, 0.01, 70]], filhos: fib(80) }));
  const perna = par((s) => g('perna', [volTubo(m(s, [[0.1, 0.45], [0.105, 0.3], [0.108, 0.12]]), [0.04, 0.034, 0.016], cV, { z: 0.03, n: 5, luz: -s }), vol(m(s, [[0.138, 0.452], [0.158, 0.38], [0.15, 0.28], [0.136, 0.35]]), cM, { z: 0.028, semente: 64 + s, n: 5 }), vol(m(s, [[0.064, 0.452], [0.052, 0.4], [0.066, 0.3], [0.082, 0.38]]), cM, { z: 0.028, semente: 66 + s, n: 5 })], 0.105 * s, 0.3));
  const pes = par((s) => vol(m(s, [[0.08, 0.075], [0.15, 0.075], [0.176, 0.04], [0.16, 0.0], [0.085, 0.0], [0.068, 0.04]]), cT, { z: 0.03, semente: 68 + s, n: 4 }));
  add(...trapezio, ...scm, ...deltoide, ...peitoral, ...abs, ...obliquos, ...serratil.flat(), ...biceps, ...antebraco, ...quadriceps, ...sartorio, ...adutores, ...perna, ...pes);
  empilhar(raiz, partes, 0.0004);
  const animar = (t) => {
    const u = resp(t), ud = resp(t, 0.1);
    peitoral.forEach((p) => p.scale.set(1 + 0.025 * u, 1 + 0.03 * u, 1));
    // flexão suave dos braços em onda: o bíceps incha, o antebraço atrasa
    const f = (d) => Math.max(0, Math.sin((2 * Math.PI * (t - d)) / RESP));
    biceps.forEach((b) => b.scale.set(1 + 0.12 * f(0.1), 1 + 0.04 * f(0.1), 1));
    antebraco.forEach((b) => b.scale.set(1 + 0.06 * f(0.28), 1, 1));
    quadriceps.forEach((q, i) => q.scale.set(1 + 0.04 * f(0.2 + i * 0.1), 1, 1));
    deltoide.forEach((d) => d.scale.set(1 + 0.05 * f(0.0), 1 + 0.02 * f(0.0), 1));
    perna.forEach((p, i) => p.scale.set(1 + 0.05 * f(0.4 + i * 0.1), 1, 1));
  };
  animar(0);
  return { raiz, animar };
}

// ---------------------------------------------------------------------------------------------------------
// ÓRGÃOS NO CORPO (módulos dos órgãos, reduzidos para metros e posicionados na anatomia)
// ---------------------------------------------------------------------------------------------------------
function noCorpo(obj, esc, x, y, z) {
  const g = grupo('no-corpo', [obj.raiz]);
  g.scale.set(esc, esc, 1);
  g.position.set(x, y, z);
  return g;
}

export function orgaosNoCorpo({ detalhe = 'baixo' } = {}) {
  const raiz = grupo('orgaos');
  const dig = leve(() => construirDigestivo({ foco: 'tudo', detalhe }));
  const uri = leve(() => construirUrinario({ vista: 'sistema', detalhe }));
  const pul = leve(() => construirPulmoes({ estilo: 'natural', detalhe }));
  const cor = leve(() => construirCoracao({ vista: 'externa' }));
  // cérebro de frente: dois hemisférios com giros, cerebelo e tronco; medula na coluna
  const cer = grupo('cerebro-frontal');
  const hemi = (s) => vol([[0.004, 1.678], [0.035, 1.675], [0.062, 1.652], [0.07, 1.62], [0.066, 1.588], [0.05, 1.572], [0.02, 1.566], [0.004, 1.566]].map(([x, y]) => [x * s, y]), P.cerebro, {
    z: 0.01, n: 6, semente: 70 + s, espec: [[0.03 * s, 1.655, 0.012, 40]],
    filhos: () => [0, 1, 2, 3].map((i) => tubo([[0.015 * s, 1.67 - i * 0.025], [0.04 * s, 1.665 - i * 0.025 + 0.004], [0.062 * s, 1.655 - i * 0.025]], 0.005, tons(P.cerebro.sombra), { grad: 'liso', op: 0.7, n: 4 })),
  });
  cer.add(hemi(1), hemi(-1));
  cer.add(vol([[-0.04, 1.565], [-0.02, 1.552], [0.02, 1.552], [0.04, 1.565], [0.03, 1.535], [-0.03, 1.535]], tons(naPaleta('#C46DD6')), { z: 0.005, n: 4, semente: 72, espec: [[-0.01, 1.553, 0.007, 20]] }));
  cer.add(volTubo([[0, 1.56], [0, 1.5], [0, 1.45]], 0.014, tons(naPaleta('#D58CE6')), { z: 0.004, n: 3, esp: false }));
  const medula = volTubo([[0, 1.45], [0, 1.2], [0, 1.0]], 0.008, COR.amarelo, { z: 0.003, n: 4, esp: false });
  const ordem = [noCorpo(uri, 0.01, 0, 1.06, 0.0), noCorpo(dig, 0.0082, 0, 0.99, 0.2), noCorpo(pul, 0.01, 0, 1.226, 0.5), noCorpo(cor, 0.0088, 0.0293, 1.1786, 0.8), medula, cer];
  empilhar(raiz, ordem, 0.002);
  const animar = (t) => { dig.animar(t); uri.animar(t); pul.animar(t); cor.animar(t); };
  return { raiz, animar };
}
