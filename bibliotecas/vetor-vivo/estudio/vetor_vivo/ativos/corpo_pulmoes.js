// Pulmões (vista de frente, como na prancha Gray 490: o lado direito do corpo fica à esquerda da tela), desenhados sobre o CONTORNO
// REAL traçado na prancha (ativos/corpo_tracado.js): cones altos com o ápice estreito, base côncava sobre o diafragma e borda lateral
// convexa; o esquerdo mais estreito, com a incisura cardíaca (onde o coração se encaixa) e a língula; 3 lobos à direita (fissuras
// horizontal e oblíqua) e 2 à esquerda (oblíqua). Textura de lóbulos poligonais (receita lobulos() de corpo_base.js); traqueia com
// anéis em C cortada em cima, carina e brônquios até o hilo (o direito mais curto e mais vertical). As bases fazem a CÚPULA sobre
// o diafragma, que é uma lâmina fina (a da direita mais alta), na camada 'contexto' (soCamadas(peca, ['assunto']) tira); costelas
// em arco só com { costelas: true }. 1 unidade = 1 cm depois de K = 9 (pulmão direito com 24,7 cm do ápice à base).
// Variantes: natural (rosa-acinzentado), lobos coloridos, raio-x (filme de tórax: pulmão escuro com as marcas dos vasos, costelas,
// clavículas, coração e cúpulas claras) e com-coracao (o coração no meio, no lugar da prancha).
// Respira em laço de 4 s: os lobos se abrem em volta do hilo com atraso (o de baixo atrasa mais), o diafragma desce e achata e,
// com elas, as costelas sobem.
import { tons, naPaleta } from '../kit/cor.js';
import { grupo, empilhar, elipse, circulo, poligono } from '../kit/forma.js';
import { aleatorio } from '../kit/aleatorio.js';
import { ease, vaiEVolta } from '../kit/anim.js';
import { marcarCamada } from '../kit/camadas.js';
import { P, tubo, tubos, vol, volTubo, vasoCortado, ancora, ramificar, dentro, sulcos, lobulos, amostrar } from './corpo_base.js';
const pos = ([x, y]) => ({ x, y });
import { construirCoracao } from './corpo_coracao.js';
import { TRACADO_490 as T } from './corpo_tracado.js';

export const RESPIRACAO = 4; // segundos por respiração (laço fechado)
const K = 9;
// pixel da prancha -> unidade: 1 px = 0,463 mm = 0,0514 unidade de 0,9 cm; meio do corpo no eixo da traqueia; ápice em y = 1,6
const PX = 0.00514, MEIO = 297, TOPO = 37;
const U = ([x, y]) => [(x - MEIO) * PX, 1.6 - (y - TOPO) * PX];
const Us = (pts) => pts.map(U);
// o coração da prancha no sistema dos pulmões: a origem dele (pixel 325, 400) e a escala (1 unidade do coração = 0,635 unidade daqui)
export const CORACAO_NO_PULMAO = { x: (325 - MEIO) * PX, y: 1.6 - (400 - TOPO) * PX, escala: PX / 0.00809 };

// ---- lobos: o contorno da prancha partido nas fissuras ----
const perto = (pts, p) => pts.reduce((m, q, i) => (Math.hypot(q[0] - p[0], q[1] - p[1]) < Math.hypot(pts[m][0] - p[0], pts[m][1] - p[1]) ? i : m), 0);
const fatia = (pts, i, j) => { const out = []; for (let k = i; ; k = (k + 1) % pts.length) { out.push(pts[k]); if (k === j) break; } return out; };
const inv = (p) => [...p].reverse();
const cD = T.pulmaoD.contorno, H = T.pulmaoD.fissuraHorizontal, O = T.pulmaoD.fissuraObliqua;
const iHm = perto(cD, H[0]), iHl = perto(cD, H[H.length - 1]), iOl = perto(cD, O[0]), iOb = perto(cD, O[O.length - 1]);
const LOBOS_PX = {
  rs: [...fatia(cD, iHl, iHm), ...H.slice(1, -1)], // superior direito
  rm: [...fatia(cD, iHm, iOb), ...inv(O).slice(1, -1), ...fatia(cD, iOl, iHl), ...inv(H).slice(1, -1)], // médio
  ri: [...fatia(cD, iOb, iOl), ...O.slice(1, -1)], // inferior direito (de frente, só uma faixa lateral)
};
const cE = T.pulmaoE.contorno, O2 = T.pulmaoE.fissuraObliqua;
const iEl = perto(cE, O2[0]), iEb = perto(cE, O2[O2.length - 1]);
LOBOS_PX.li = [...fatia(cE, iEl, iEb), ...inv(O2).slice(1, -1)]; // inferior esquerdo
LOBOS_PX.ls = [...fatia(cE, iEb, iEl), ...O2.slice(1, -1)]; // superior esquerdo, com a língula e a incisura
const LOBOS = Object.fromEntries(Object.entries(LOBOS_PX).map(([k, p]) => [k, Us(p)]));
const HILO_D = U(T.pulmaoD.hilo), HILO_E = U(T.pulmaoE.hilo);
// diafragma: a face de cima, logo abaixo das bases (a cúpula direita mais alta; o centro tendíneo embaixo do coração)
const DIAF = Us([[14, 556], [30, 548], [50, 535], [74, 519], [98, 503], [120, 491], [142, 483], [164, 479], [186, 481], [206, 486], [226, 492], [252, 502], [276, 509], [300, 513], [340, 516], [380, 517], [410, 516], [428, 534], [442, 552], [460, 563], [480, 571], [497, 563], [506, 554], [518, 547], [534, 550], [550, 558], [564, 560], [576, 554], [584, 548]]);

// a borda lateral de um contorno na altura y (lado -1: a de menor x; +1: a de maior x)
function bordaEm(S, y, lado) {
  let m = null;
  for (let j = 0; j < S.length; j++) {
    const [ax, ay] = S[j], [bx, by] = S[(j + 1) % S.length];
    if ((ay > y) !== (by > y)) { const x = ax + ((y - ay) * (bx - ax)) / (by - ay); if (m === null || x * lado > m * lado) m = x; }
  }
  return m;
}
// costelas: o que se vê delas atrás dos pulmões é a curva da parede lateral, colada no contorno de cada pulmão (arcos que descem
// por fora, como parênteses), e as clavículas por cima dos ápices. Nada de barras retas atravessando o peito.
function caixaToracica(cor, { op = 1 } = {}) {
  const arcos = [];
  for (const [s, S] of [[-1, Us(cD)], [1, Us(cE)]]) {
    for (let k = 0; k < 8; k++) {
      const y = 1.24 - k * 0.3, x = bordaEm(S, y, s), x2 = bordaEm(S, y - 0.3, s);
      if (x === null || x2 === null) continue;
      arcos.push([[x - s * 0.16, y + 0.12], [x + s * 0.03, y + 0.06], [x + s * 0.1, y - 0.04], [(x + x2) / 2 + s * 0.12, y - 0.17], [x2 + s * 0.08, y - 0.3]]);
    }
  }
  // clavícula em S quase deitada, abaixo do ápice (o ápice sobe uns 2,5 cm acima do terço medial dela)
  const clav = [-1, 1].map((s) => [[s * 0.17, 1.37], [s * 0.45, 1.3], [s * 0.85, 1.36], [s * 1.2, 1.46], [s * 1.52, 1.5]]);
  return grupo('costelas', [
    ...arcos.map((p) => volTubo(p, afinandoCost(p.length), cor, { n: 6, esp: false, op })),
    ...clav.map((p) => volTubo(p, [0.13, 0.1, 0.09, 0.1, 0.12], cor, { n: 6, esp: false, op })),
  ]);
}
const afinandoCost = (k) => Array.from({ length: k }, (_, i) => 0.06 + 0.02 * Math.sin((Math.PI * i) / (k - 1)));

// diafragma: lâmina fina de músculo seguindo a face de cima, com o centro tendíneo claro no meio
function diafragma(cor, centro, semente) {
  const baixo = inv(DIAF).map(([x, y], i, a) => [x, y - 0.11 * Math.sin((Math.PI * (i + 0.5)) / a.length) ** 0.35]);
  const musculo = vol([...DIAF, ...baixo], cor, { n: 2, semente, rim: false, forca: 0.45, espec: [] });
  const meio = DIAF.filter(([x]) => x > -0.18 && x < 0.62);
  const tendao = vol([...meio, ...inv(meio).map(([x, y]) => [x, y - 0.06])], centro, { n: 2, semente: semente + 1, rim: false, forca: 0.3, espec: [] });
  return grupo('diafragma', [musculo, tendao]);
}

// vias aéreas: traqueia cortada em cima (anéis em C), brônquios principais e as pontas dos lobares (que somem no hilo, atrás do pulmão)
function viasAereas(cor, { aneis = true } = {}) {
  const t = tons(cor), g = grupo('vias');
  const larg = T.traqueia.larg * PX;
  const eixo = Us(T.traqueia.eixo);
  g.add(vasoCortado(eixo, eixo.map(() => larg), cor, { corte: 'inicio', n: 6, corLumen: tons(naPaleta('#2A1E5E')) }));
  if (aneis) {
    // anéis em C vistos de frente: faixas claras suaves (curvas para baixo no meio) com uma fresta fina entre elas
    const anel = [], fresta = [];
    for (let y = eixo[0][1] - 0.09; y > eixo[eixo.length - 1][1] + 0.08; y -= 0.078) {
      const w = larg * 0.44;
      anel.push([[-w, y + 0.006], [-w * 0.5, y - 0.004], [0, y - 0.008], [w * 0.5, y - 0.004], [w, y + 0.006]]);
      fresta.push([[-w, y - 0.032], [0, y - 0.044], [w, y - 0.032]]);
    }
    g.add(sulcos(fresta, cor, { larg: 0.012, lab: 0, opLab: 0, op: 0.28, n: 3, z: 0.006 }));
    g.add(tubos(anel, 0.03, tons(t.luz), { n: 3, op: 0.5, z: 0.007 }));
  }
  const bD = Us(T.bronquioD.eixo), bE = Us(T.bronquioE.eixo);
  g.add(volTubo(bD, T.bronquioD.larg.map((w) => w * PX), cor, { n: 6, z: -0.004 }), volTubo(bE, T.bronquioE.larg.map((w) => w * PX), cor, { n: 6, z: -0.004 }));
  T.lobares.forEach((l) => g.add(volTubo(Us(l.eixo), l.larg.map((w) => w * PX), cor, { n: 4, z: -0.006 })));
  return g;
}

// costelas: true põe a caixa torácica (arcos e clavículas, camada 'contexto'); fica desligada por padrão porque, sem esterno e
// coluna, os arcos soltos liam como defeito no teste às cegas (o raio-x tem os ossos dele).
export function construirPulmoes({ estilo = 'natural', detalhe = 'alto', semente = 3, costelas: comCostelas = false } = {}) {
  const raiz = grupo('pulmoes');
  const raiox = estilo === 'raiox', lobos = estilo === 'lobos', comCoracao = estilo === 'com-coracao';
  const alto = detalhe === 'alto';
  if (raiox) return radiografia({ semente, alto });
  const cor = lobos
    ? { rs: tons(naPaleta('#2FD0C2')), rm: tons(naPaleta('#FFD13D')), ri: tons(naPaleta('#FF6FB0')), ls: tons(naPaleta('#FF9A3D')), li: tons(naPaleta('#9B6BFF')) }
    : { rs: tons(naPaleta('#EFA3C0')), rm: tons(naPaleta('#E897B8')), ri: tons(naPaleta('#DE8BAF')), ls: tons(naPaleta('#EFA3C0')), li: tons(naPaleta('#DE8BAF')) };
  // cada lobo: volume de 3 tons com a textura de lóbulos dentro
  const lobo = (k, i) => vol(LOBOS[k], cor[k], { n: 3, semente: semente + i, forca: 0.5, filhos: alto ? (S, b, RR) => lobulos(S, b, RR, cor[k], { tam: 0.13 }) : [] });
  const L = Object.fromEntries(['ri', 'rm', 'rs', 'li', 'ls'].map((k, i) => [k, lobo(k, i)]));
  // fissuras: vala funda (a fenda entre dois lobos), com o lábio claro do lado de lá
  const vala = tons(naPaleta('#7E2E62'));
  const fissD = sulcos([Us(H), Us(O)], cor.rm, { larg: 0.05, lab: 0.5, corVala: vala, n: 4 });
  const fissE = sulcos([Us(O2)], cor.ls, { larg: 0.05, lab: 0.5, corVala: vala, n: 4 });
  const vias = viasAereas(P.traqueia);
  const costelas = comCostelas ? marcarCamada(caixaToracica(tons(naPaleta('#E2CDEE'))), 'contexto') : null;
  const diaf = marcarCamada(diafragma(tons(naPaleta('#EF6E7E')), tons(naPaleta('#F7D3C6')), semente + 20), 'contexto'); // é vizinho do pulmão, não parte dele
  // pivôs no hilo: cada lobo se abre em volta dele
  const gRS = ancora(...HILO_D, [L.rs], 'RS'), gRM = ancora(...HILO_D, [L.rm], 'RM'), gRI = ancora(...HILO_D, [L.ri], 'RI');
  const gLS = ancora(...HILO_E, [L.ls], 'LS'), gLI = ancora(...HILO_E, [L.li], 'LI');
  const gFD = ancora(...HILO_D, [fissD], 'fissurasD'), gFE = ancora(...HILO_E, [fissE], 'fissurasE');
  const camadas = [...(costelas ? [costelas] : []), diaf, vias, gRI, gRM, gRS, gLI, gLS, gFD, gFE];
  let coracao = null;
  if (comCoracao) {
    // o coração no lugar da prancha, na frente dos pulmões e da traqueia (o arco da aorta passa na frente dela)
    coracao = construirCoracao({ vista: 'externa', semente });
    const c = CORACAO_NO_PULMAO, pos = grupo('coracao', [coracao.raiz]);
    pos.position.set(c.x, c.y, 0); pos.scale.set(c.escala / 6.5, c.escala / 6.5, 1);
    camadas.push(pos);
  }
  empilhar(raiz, camadas, 0.01);
  raiz.scale.set(K, K, 1);

  const animar = (t) => {
    const u = (d) => vaiEVolta(t - d, RESPIRACAO, ease.inOut);
    // respiração pelo diafragma, em onda de baixo para cima: o diafragma desce primeiro, os lobos de baixo enchem, depois o médio e por
    // último os de cima (~1 s de atraso entre a base e o ápice num ciclo de 4 s)
    const ud = u(0);
    diaf.position.y = -0.16 * ud;
    diaf.scale.set(1, 1 - 0.1 * ud, 1);
    gRI.scale.set(1 + 0.07 * u(0.3), 1 + 0.08 * u(0.3), 1);
    gLI.scale.set(1 + 0.07 * u(0.4), 1 + 0.08 * u(0.4), 1);
    gRM.scale.set(1 + 0.06 * u(0.6), 1 + 0.055 * u(0.6), 1);
    gRS.scale.set(1 + 0.05 * u(0.85), 1 + 0.04 * u(0.85), 1);
    gLS.scale.set(1 + 0.05 * u(0.95), 1 + 0.04 * u(0.95), 1);
    // as fissuras acompanham a média dos dois lobos que separam
    gFD.scale.set(1 + 0.06 * u(0.5), 1 + 0.06 * u(0.55), 1);
    gFE.scale.set(1 + 0.06 * u(0.65), 1 + 0.06 * u(0.65), 1);
    if (costelas) { costelas.position.y = 0.035 * u(0.9); costelas.scale.set(1 + 0.02 * u(0.9), 1, 1); }
    vias.scale.set(1, 1 + 0.015 * u(0.5), 1);
    if (coracao) coracao.animar(t);
  };
  animar(0);
  return { raiz, animar };
}

// RAIO-X: o filme de tórax. O ar é escuro e o que é denso fica claro: pulmões escuros com as marcas claras dos vasos saindo do hilo
// (mais fortes perto dele), costelas cruzando os campos, clavículas, a sombra do coração e do mediastino no meio e as cúpulas do
// diafragma com o abdome claro embaixo. A traqueia aparece como uma coluna escura de ar.
function radiografia({ semente, alto }) {
  const R = aleatorio(semente + 40);
  const raiz = grupo('pulmoes-raiox');
  const escuro = tons(naPaleta('#0D1844')), marca = tons(naPaleta('#A8C8FF')), osso = tons(naPaleta('#E3EDFF')), mole = tons(naPaleta('#3E4E8E')), denso = tons(naPaleta('#B3C5F4'));
  // tecido mole do tórax com pescoço e ombros (contexto: é o filme em volta) e o abdome claro abaixo das cúpulas
  // (passo 0: sem a faixa de sombra deslocada, que num fundo grande vira uma barra de outra cor na borda)
  const torax = vol([[-0.36, 2.15], [-0.4, 1.92], [-0.75, 1.8], [-1.35, 1.72], [-1.85, 1.6], [-2.08, 1.4], [-2.12, 1.1], [-1.95, 0.85], [-1.9, 0.2], [-1.84, -0.6], [-1.75, -1.3], [-1.55, -1.6], [1.55, -1.6], [1.75, -1.3], [1.84, -0.6], [1.9, 0.2], [1.95, 0.85], [2.12, 1.1], [2.08, 1.4], [1.85, 1.6], [1.35, 1.72], [0.75, 1.8], [0.4, 1.92], [0.36, 2.15]], mole, { n: 6, semente, rim: false, forca: 0.35, passo: 0, espec: [] });
  const abdome = vol([...DIAF, [1.75, -1.3], [1.55, -1.6], [-1.55, -1.6], [-1.75, -1.3]], tons(naPaleta('#A9BAEB')), { n: 2, semente: semente + 1, rim: false, forca: 0.3, passo: 0, espec: [] });
  const bolha = elipse(0.2, 0.1, escuro, { ...pos(U([505, 596])), rot: -8, grad: 'liso', op: 0.8 }); // ar do estômago embaixo da cúpula esquerda
  const filme = marcarCamada(grupo('filme', [torax, abdome, bolha]), 'contexto');
  // campos pulmonares escuros, com as marcas dos vasos (árvores claras que saem do hilo e somem na periferia)
  const marcas = (hilo, dirs) => (S) => {
    const out = [];
    for (const d of dirs) ramificar(R, { x: hilo[0], y: hilo[1], dir: d, len: 0.42, w: 0.05 }, alto ? 4 : 3, { ang: 30, enc: 0.74, larg: 0.66, jit: 12 })
      .forEach((r) => { if (dentro(S, r.pts[2][0], r.pts[2][1])) out.push(tubo(r.pts, r.w, marca, { grad: 'liso', n: 3, op: 0.18 + 0.12 * r.p, ponta: 'seca' })); });
    return out;
  };
  const campoD = vol(Us(cD), escuro, { n: 3, semente: semente + 2, rim: false, forca: 0.55, espec: [], filhos: marcas(HILO_D, [95, 140, 185, 230, 265]) });
  const campoE = vol(Us(cE), escuro, { n: 3, semente: semente + 3, rim: false, forca: 0.55, espec: [], filhos: marcas(HILO_E, [85, 40, 355, 310, 280]) });
  // UMA sombra só para o mediastino e o coração, como no filme: a faixa da traqueia e da cava à direita do corpo, o botão da aorta, o
  // tronco pulmonar e a aurícula à esquerda, o ventrículo esquerdo na borda e na ponta (contorno do coração da prancha)
  const sombra = vol(Us([[266, -40], [328, -40], [334, 90], [350, 150], [384, 186], [398, 222], [380, 258], [392, 296], [420, 326], [452, 360], [470, 398], [474, 438], [466, 470], [450, 494], [424, 508], [388, 514], [350, 512], [312, 508], [276, 500], [246, 488], [224, 472], [208, 448], [202, 418], [201, 385], [204, 350], [208, 320], [212, 290], [212, 230], [216, 170], [228, 120], [250, 80], [262, 30]]), denso, { n: 3, semente: semente + 4, rim: false, forca: 0.3, passo: 0, espec: [] });
  const ar = grupo('ar', [
    tubo(Us(T.traqueia.eixo), T.traqueia.larg * PX * 0.7, escuro, { grad: 'liso', n: 4, op: 0.85 }),
    tubo(Us(T.bronquioD.eixo), 0.13, escuro, { grad: 'liso', n: 4, op: 0.75 }),
    tubo(Us(T.bronquioE.eixo), 0.12, escuro, { grad: 'liso', n: 4, op: 0.75 }),
  ]);
  // ossos: as costelas de TRÁS saem da coluna, vão para o lado e descem pela parede (as de cima mais curtas e curvas); as da FRENTE
  // descem da parede lateral para o meio e cruzam as de trás (a trama do filme); clavículas em S, escápulas sobre o alto dos
  // campos, cabeça do úmero nos cantos; a coluna fica atrás da sombra do coração
  const tras = [], frente = [];
  for (let k = 0; k < 9; k++) {
    const y = 1.56 - k * 0.29, a = 0.6 + 0.4 * Math.min(1, k / 3); // as de cima são mais curtas
    for (const s of [-1, 1]) {
      tras.push([[s * 0.18, y], [s * 0.55 * a, y + 0.05], [s * 1.0 * a, y - 0.03], [s * 1.38 * a, y - 0.2], [s * 1.62 * a, y - 0.46], [s * 1.7 * a, y - 0.72]]);
      if (k < 7) { const y1 = 1.4 - k * 0.32; frente.push([[s * 1.66, y1], [s * 1.32, y1 - 0.12], [s * 0.92, y1 - 0.3], [s * 0.55, y1 - 0.46]]); }
    }
  }
  const ossos = grupo('ossos', [
    ...tras.map((p) => tubo(p, 0.075, osso, { grad: 'liso', n: 5, op: 0.5 })),
    ...frente.map((p) => tubo(p, 0.065, osso, { grad: 'liso', n: 5, op: 0.4 })),
    ...[-1, 1].map((s) => tubo([[s * 0.2, 1.42], [s * 0.6, 1.36], [s * 1.05, 1.44], [s * 1.45, 1.56], [s * 1.78, 1.56]], [0.13, 0.1, 0.09, 0.1, 0.13], osso, { grad: 'liso', n: 5, op: 0.72 })),
    ...[-1, 1].map((s) => poligono(amostrar([[s * 1.3, 1.5], [s * 1.88, 1.48], [s * 1.78, 0.5], [s * 1.55, 0.86]], 6, true), osso, { grad: 'liso', op: 0.16 })),
    ...[-1, 1].map((s) => circulo(0.22, osso, { x: s * 1.95, y: 1.3, grad: 'liso', op: 0.42 })),
    ...[-1, 1].map((s) => tubo([[s * 2.0, 1.15], [s * 2.04, 0.75], [s * 2.06, 0.4]], 0.2, osso, { grad: 'liso', n: 3, op: 0.3, ponta: 'seca' })),
  ]);
  const coluna = tubo([[0, 2.05], [0, 0.5], [0, -1.5]], 0.22, osso, { grad: 'liso', n: 3, op: 0.2 }); // vista através da sombra do coração, como no filme
  const gD = ancora(...HILO_D, [campoD], 'campoD'), gE = ancora(...HILO_E, [campoE], 'campoE');
  empilhar(raiz, [filme, gD, gE, sombra, coluna, ar, ossos], 0.01);
  raiz.scale.set(K, K, 1);
  const animar = (t) => {
    const u = (d) => vaiEVolta(t - d, RESPIRACAO, ease.inOut);
    // ação sobreposta: as costelas sobem primeiro, os campos se abrem depois (o esquerdo atrasado) e o diafragma desce por último
    ossos.position.y = 0.035 * u(0);
    gD.scale.set(1 + 0.05 * u(0.22), 1 + 0.07 * u(0.3), 1);
    gE.scale.set(1 + 0.05 * u(0.3), 1 + 0.07 * u(0.38), 1);
    abdome.position.y = -0.16 * u(0.5);
  };
  animar(0);
  return { raiz, animar };
}
