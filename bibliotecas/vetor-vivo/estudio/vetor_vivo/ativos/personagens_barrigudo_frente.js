// BARRIGUDO DE FRENTE (família `personagens`): uma pessoa gorda do elenco (Seu Bruno, Bia ou Vô Zé) de frente, com a barriga grande e uma JANELA DE RAIO X sobre ela: uma lente oval (aro azul, capa de
// gordura amarela por dentro) em que se veem o pulmão, as costelas, a coluna, o diafragma, o esôfago, o estômago, as alças do intestino e a gordura em volta dos órgãos. O fígado NÃO mora aqui: a cena põe
// o item `corpo/figado-estados` (ou `corpo/figado-que-chora`) em `ANC.figado`, com a largura `ANC.figadoLarg`, e confere que ele cabe na janela (`JANELA`). A cabeça e o rosto são os do elenco (3/4 para +x, as
// 4 expressões); o corpo é desenhado aqui. 1 unidade = 1 m, origem nos pés, de frente para a câmera.
//
// CAMADAS (de trás para frente, z): braço de trás (não há: os dois braços ficam na frente) · pernas e sapatos (0,02) · calça (0,06) · pele da barriga (0,08) · camisa esticada sobre a barriga, com a barra
//   no alto e a barriga aparecendo por baixo (0,10) · JANELA (0,30): fundo azul de raio X, costelas, coluna, pulmões, diafragma, esôfago, estômago, intestinos e gordura (0,31 a 0,34), faixa de varredura que
//   sobe e desce (0,36) e o aro (0,38) · cabeça do elenco (0,45) · braços, mangas e mãos (0,6) · fígado e gotas postos pela cena (z 0,35 a 0,5 dentro da janela).
// PIVÔS: ombros (cada braço é UMA malha que dobra no cotovelo, cinemática inversa; o braço esquerdo é o direito espelhado), pescoço (a cabeça acompanha a pose), tronco (respiração, escala em y).
// MOVIMENTO (função pura de t): respiração de 4 s (a janela e a camisa sobem e descem); a pose entra do repouso (mãos na barriga) até a pose pedida por ângulos de junta com mola (passa uns 8% e assenta), o
//   ombro lidera e o punho atrasa 0,1 s; a cabeça inclina com a pose; o rosto pisca e troca de peça; a faixa de varredura anda dentro da janela (período de 3,2 s, entra e sai nas pontas).
// POSES: neutro (mãos na barriga), pensando (uma mão no queixo), susto (as duas mãos ao lado do rosto), alivio (braços abertos para baixo), feliz (braços para cima e para fora), camera (mãos ao lado, olhando).
// FIEL / ESTILIZADO: o raio X é desenho para explicar (órgãos de frente esquemáticos, a gordura em volta é metáfora); o corpo é caricato simpático, sem zombaria; o fígado é o ícone de frente do vídeo.
import * as THREE from 'three';
import { PELE, COR, tons, naPaleta } from '../kit/cor.js';
import { elipse, circulo, retangulo, poligono, grupo, pivo, anel, rad } from '../kit/forma.js';
import { recortar, pontos } from '../kit/detalhe.js';
import { ease, mola, entre, lim } from '../kit/anim.js';
import { membroContinuo } from '../kit/membro.js';
import { marcarCamada } from '../kit/camadas.js';
import { criarPersonagem } from './personagens_elenco.js';
import { suavizar, fita } from './personagens_rig.js';
import { animarFace } from './personagens_poses.js';
import { volP, insetPoly, PALETAS } from './personagens_barrigudo.js';

const PERIODO = 6.4;
const elipsePts = (cx, cy, rx, ry, n = 56) => Array.from({ length: n }, (_, k) => { const a = (2 * Math.PI * k) / n; return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]; });
const espelhaX = (pts) => pts.map(([x, y]) => [-x, y]);

// ---------- medidas (m) ----------
const DIR = [[0.07, 1.345], [0.27, 1.30], [0.345, 1.20], [0.40, 1.10], [0.455, 0.98], [0.47, 0.90], [0.44, 0.80], [0.34, 0.74], [0.0, 0.72]]; // lado direito do corpo (+x), de cima para baixo
const TORSO = suavizar([...DIR, ...espelhaX(DIR.slice(1, -1)).reverse()], 4, true);
const OMB = [0.27, 1.27], L1 = 0.27, L2 = 0.25;
const CAB = [0.03, 1.31];
const LENTE = { cx: 0, cy: 0.99, rx: 0.40, ry: 0.36, aro: 0.035 };
export const JANELA = elipsePts(LENTE.cx, LENTE.cy, LENTE.rx - LENTE.aro, LENTE.ry - LENTE.aro); // o interior da lente: quem mora dentro tem de caber nele
export const ANC = {
  janela: [LENTE.cx, LENTE.cy], figado: [-0.10, 1.0], figadoLarg: 0.32, estomago: [0.14, 0.89], esofago: [[0.0, 1.34], [0.005, 1.2], [0.04, 1.08], [0.10, 1.03]],
  boca: null, cabeca: [CAB[0], CAB[1] + 0.25], altura: 1.8,
};
export const POSES = {
  // dR e dL: de que lado fica o cotovelo (-1: para fora, as mãos na barriga e os braços abertos; 1: o outro encaixe, mãos junto do rosto)
  neutro: { R: [0.50, 0.92], L: [-0.50, 0.92], cab: 0, dR: -1, dL: -1 },
  pensando: { R: [0.53, 0.90], L: null, cab: 5, dR: -1, dL: 1 }, // L (a mão do lado esquerdo da tela) vai ao queixo: calculado com a boca
  susto: { R: [0.33, 1.47], L: [-0.33, 1.47], cab: -5, dR: 1, dL: 1 },
  alivio: { R: [0.68, 1.02], L: [-0.68, 1.02], cab: 3, dR: -1, dL: -1 },
  feliz: { R: [0.58, 1.50], L: [-0.58, 1.50], cab: 4, dR: 1, dL: 1 },
  camera: { R: [0.52, 0.86], L: [-0.52, 0.86], cab: 0, dR: -1, dL: -1 },
};

function criarFrente({ quem = 'seu-bruno', expressao = 'feliz', pose = 'neutro' } = {}) {
  const PAL = PALETAS[quem] || PALETAS['seu-bruno'];
  const Pc = criarPersonagem(quem, { expressao });
  const pele = Pc.S.pele || PELE.trigo, gordura = tons(naPaleta('#F5C542')), osso = tons(naPaleta('#F0E3C8')), rosado = tons(naPaleta('#E8708C')), azul = tons(naPaleta('#3C8DFF')), azulClaro = tons(naPaleta('#9FD0FF'));
  const camisa = PAL.camisa, calca = PAL.calca, sapato = PAL.sapato;
  const raiz = grupo('barrigudo-frente');

  // ---- cabeça do elenco ----
  const cabeca = Pc.J.cabeca;
  const pCab = pivo(CAB[0], CAB[1], [cabeca], { z: 0.45 });
  cabeca.position.set(0, 0, 0);
  raiz.add(pCab);
  raiz.updateMatrixWorld(true);
  { const bb = new THREE.Box3().setFromObject(Pc.J.bocas.base); const c = bb.getCenter(new THREE.Vector3()); ANC.boca = [c.x, c.y]; }

  // ---- pernas, calça, sapatos ----
  const perna = (s) => {
    const p = suavizar([[s * 0.02, 0.78], [s * 0.24, 0.78], [s * 0.23, 0.60], [s * 0.20, 0.42], [s * 0.19, 0.24], [s * 0.175, 0.10], [s * 0.03, 0.10], [s * 0.035, 0.24], [s * 0.02, 0.42], [s * 0.015, 0.60]].map(([x, y]) => [x, y]), 4, true);
    const sap = suavizar([[s * 0.025, 0.115], [s * 0.18, 0.115], [s * 0.235, 0.075], [s * 0.26, 0.03], [s * 0.20, 0.0], [s * 0.02, 0.0]], 4, true);
    return grupo('perna', [volP(p, calca, { z: 0.02, forca: 0.5 }), volP(sap, sapato, { z: 0.024, forca: 0.5 })]);
  };
  const pernas = grupo('pernas', [perna(1), perna(-1)]);
  const cintura = volP(suavizar([[-0.31, 0.80], [0.31, 0.80], [0.36, 0.72], [0.0, 0.66], [-0.36, 0.72]], 3, true), calca, { z: 0.06, forca: 0.5 });
  const sombraChao = elipse(0.5, 0.05, tons(naPaleta('#1B1740')), { x: 0, y: 0.0, grad: 'r', forca: 0.5, op: 0.4, z: -0.2 });
  marcarCamada(sombraChao, 'chao');

  // ---- tronco: pele da barriga e camisa esticada ----
  const peleBarriga = volP(TORSO, pele, { z: 0.08, forca: 0.5 });
  const camisaPoly = suavizar([[0.07, 1.357], [0.285, 1.315], [0.362, 1.20], [0.418, 1.10], [0.472, 0.98], [0.492, 0.93], [0.46, 0.885], [0.30, 0.865], [0.0, 0.86], [-0.30, 0.865], [-0.46, 0.885], [-0.492, 0.93], [-0.472, 0.98], [-0.418, 1.10], [-0.362, 1.20], [-0.285, 1.315], [-0.07, 1.357]], 4, true);
  const camisaG = grupo('camisa', [
    volP(camisaPoly, camisa, { z: 0.10, forca: 0.55 }),
    fita(suavizar([[0.18, 1.0], [0.30, 1.02], [0.42, 1.0]], 4, false), 0.009, tons(camisa.sombra), { op: 0.7, z: 0.106 }),
    fita(suavizar([[0.14, 0.94], [0.30, 0.955], [0.45, 0.94]], 4, false), 0.009, tons(camisa.sombra), { op: 0.7, z: 0.106 }),
    fita(suavizar([[-0.18, 1.0], [-0.30, 1.02], [-0.42, 1.0]], 4, false), 0.009, tons(camisa.sombra), { op: 0.7, z: 0.106 }),
    fita(suavizar([[-0.14, 0.94], [-0.30, 0.955], [-0.45, 0.94]], 4, false), 0.009, tons(camisa.sombra), { op: 0.7, z: 0.106 }),
    elipse(0.09, 0.03, tons(camisa.sombra), { x: 0, y: 1.34, grad: 'liso', op: 0.85, z: 0.107 }),
  ]);

  // ---- a janela de raio X ----
  const interior = [];
  const fundoLente = poligono(JANELA, tons(naPaleta('#0F2A6B')), { grad: 'r', forca: 0.7, z: 0.30 });
  // costelas (arcos dos dois lados), coluna e pulmões
  for (const s of [1, -1]) for (const [y, w] of [[1.27, 0.28], [1.21, 0.32], [1.15, 0.34], [1.09, 0.34]]) interior.push(fita(suavizar([[s * 0.03, y], [s * 0.12, y + 0.035], [s * 0.22, y + 0.01], [s * w, y - 0.07]], 4, false), 0.014, osso, { op: 0.75, z: 0.311 }));
  for (let k = 0; k < 13; k++) interior.push(retangulo(0.045, 0.036, osso, { x: 0, y: 0.66 + k * 0.052, raio: 0.012, grad: 'v', forca: 0.5, op: 0.8, z: 0.312 }));
  interior.push(
    volP(suavizar([[-0.27, 1.12], [-0.29, 1.22], [-0.20, 1.31], [-0.07, 1.29], [-0.045, 1.16], [-0.12, 1.10]], 4, true), tons(naPaleta('#F0A0B8')), { z: 0.32, forca: 0.45, op: 0.85 }),
    volP(suavizar([[0.27, 1.12], [0.29, 1.22], [0.20, 1.31], [0.07, 1.29], [0.055, 1.19], [0.12, 1.10]], 4, true), tons(naPaleta('#F0A0B8')), { z: 0.32, forca: 0.45, op: 0.85 }),
    fita(suavizar([[-0.30, 1.04], [-0.16, 1.10], [0.0, 1.095], [0.16, 1.07], [0.30, 1.0]], 5, false), 0.024, tons(naPaleta('#D95F7F')), { z: 0.325 }),
  );
  // gordura em volta dos órgãos (manchas amarelas) e a capa de gordura junto do aro
  const mancha = (x, y, rx, ry, rot = 0) => elipse(rx, ry, gordura, { x, y, rot, grad: 'd', forca: 0.55, op: 0.85, z: 0.33 });
  interior.push(mancha(-0.25, 0.80, 0.08, 0.05, 20), mancha(0.25, 0.78, 0.08, 0.05, -20), mancha(-0.10, 0.70, 0.09, 0.04), mancha(0.10, 0.69, 0.09, 0.04), mancha(-0.28, 0.92, 0.05, 0.07, 10), mancha(0.29, 0.94, 0.05, 0.07, -10), mancha(0.0, 0.80, 0.05, 0.035));
  // intestinos: o quadro do cólon e as alças de baixo
  const alca = (pts, w, cor, z) => fita(suavizar(pts, 5, false), w, cor, { z });
  interior.push(
    alca([[-0.23, 0.68], [-0.25, 0.78], [-0.23, 0.88], [-0.14, 0.89], [0.0, 0.87], [0.14, 0.88], [0.23, 0.87], [0.25, 0.78], [0.23, 0.68]], 0.042, tons(naPaleta('#F2A25A')), 0.34),
    alca([[-0.14, 0.70], [-0.05, 0.76], [0.05, 0.70], [0.14, 0.76], [0.07, 0.80], [-0.05, 0.82], [-0.12, 0.78]], 0.032, tons(naPaleta('#EE9A52')), 0.341),
  );
  const estomago = volP(suavizar([[0.04, 1.02], [0.13, 1.07], [0.23, 1.02], [0.265, 0.93], [0.24, 0.83], [0.16, 0.79], [0.10, 0.84], [0.115, 0.91], [0.06, 0.96]], 4, true), rosado, { z: 0.345, forca: 0.55 });
  const estomagoG = pivo(ANC.estomago[0], ANC.estomago[1], [grupo('estomago-i', [estomago], { x: -0.15, y: -0.92 })]);
  interior.push(estomagoG);
  const ESO = suavizar(ANC.esofago, 6, false);
  interior.push(fita(ESO, 0.03, rosado, { z: 0.35 }), fita(ESO.map(([x, y]) => [x - 0.007, y]), 0.009, tons(naPaleta('#F7B6C4')), { z: 0.351 }));
  // faixa de varredura (dentro da janela, recortada por ela)
  const faixa = grupo('faixa', [retangulo(0.8, 0.06, azulClaro, { grad: 'v', forca: 0.7, op: 0.25, z: 0.36, proprio: true }), retangulo(0.8, 0.012, tons(naPaleta('#E8F6FF')), { grad: 'liso', op: 0.8, z: 0.361, proprio: true })]);
  interior.push(faixa);
  const janelaClip = recortar(fundoLente, interior);
  const anelEl = (rx, ry, esp, cor, o) => { const a = anel(rx - esp, rx, cor, o); a.scale.y = ry / rx; return a; }; // anel elíptico: uma malha só
  const aro = grupo('aro', [
    anelEl(LENTE.rx, LENTE.ry, LENTE.aro, tons(naPaleta('#7FB8FF')), { x: LENTE.cx, y: LENTE.cy, z: 0.38 }),
    anelEl(LENTE.rx + 0.014, LENTE.ry + 0.014, 0.014, tons(naPaleta('#CDE6FF')), { x: LENTE.cx, y: LENTE.cy, op: 0.55, z: 0.381 }),
  ]);
  const janela = marcarCamada(grupo('janela', [janelaClip, aro]), 'assunto');

  // ---- braços (cinemática inversa, o esquerdo é o direito espelhado) ----
  const mkBraco = (s) => {
    const m = membroContinuo({ L1, L2, est: [[0, 0.115], [0.5, 0.1], [1, 0.075]], cor: pele.base, faixas: 'simples', vincos: [[0.5, 0.02]] });
    const manga = volP(suavizar([[-0.065, 0.035], [0.065, 0.04], [0.07, -0.10], [0.058, -0.15], [-0.056, -0.15], [-0.07, -0.09]], 3, true), camisa, { z: 0.003, forca: 0.5 });
    const mao = circulo(0.066, pele, { grad: 'd', forca: 0.5, z: 0.01 });
    const polegar = elipse(0.028, 0.019, pele, { x: 0.04 * s, y: 0.03, rot: 30 * s, grad: 'd', forca: 0.4, z: 0.012 });
    const handG = grupo('mao', [mao, polegar]);
    const p = pivo(s * OMB[0], OMB[1], [m.raiz, manga, handG], { z: 0.6 });
    p.scale.x = s; // esquerdo = direito espelhado
    return { p, m, handG };
  };
  const bR = mkBraco(1), bL = mkBraco(-1);
  const ik = (alvo, dir = 1) => { // alvo no sistema do braço direito (ombro em OMB); devolve ângulos; dir escolhe a solução do cotovelo
    const dx = alvo[0] - OMB[0], dy = alvo[1] - OMB[1];
    const d = Math.min(L1 + L2 - 0.004, Math.max(0.12, Math.hypot(dx, dy))), ang = Math.atan2(dy, dx);
    const a = Math.acos(lim((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1));
    const f1 = ang - dir * a, ex = OMB[0] + L1 * Math.cos(f1), ey = OMB[1] + L1 * Math.sin(f1), f2 = Math.atan2(alvo[1] - ey, alvo[0] - ex);
    return { ombro: f1 + Math.PI / 2, cotovelo: f2 - f1 };
  };
  const alvoDaPose = (nome) => {
    const P = POSES[nome] || POSES.neutro;
    const L = P.L || [ANC.boca[0] - 0.01, ANC.boca[1] - 0.09]; // pensando: a mão do lado esquerdo da tela no queixo
    return { R: ik(P.R, P.dR), L: ik([-L[0], L[1]], P.dL), cab: P.cab };
  };
  const REPOUSO = alvoDaPose('neutro'), ALVO = alvoDaPose(pose);

  raiz.add(sombraChao, pernas, cintura, peleBarriga, camisaG, janela, bR.p, bL.p);

  const animar = (t0) => {
    const t = ((t0 % PERIODO) + PERIODO) % PERIODO;
    const r = 1 + 0.014 * Math.sin((2 * Math.PI * t) / 3.2); // períodos que dividem 6,4 s: o laço fecha
    camisaG.scale.set(1, r, 1); camisaG.position.y = (1 - r) * 0.98;
    janela.scale.set(1, r, 1); janela.position.y = (1 - r) * 0.98;
    peleBarriga.scale.set(1, r, 1); peleBarriga.position.y = (1 - r) * 0.98;
    // pose: do repouso até a pose por ângulos de junta, com mola; o punho atrasa 0,1 s
    const volta = 1 - ease.suave(lim((t - 5.6) / 0.8)); // a pose volta ao repouso nos últimos 0,8 s: o laço fecha
    const k = lim(mola(t - 0.15, { freq: 6, amort: 4.5 }), 0, 1.08) * volta, kP = lim(mola(t - 0.25, { freq: 6, amort: 4.5 }), 0, 1.08) * volta;
    const mix = (A, B, u, uP) => ({ ombro: A.ombro + (B.ombro - A.ombro) * u, cotovelo: A.cotovelo + (B.cotovelo - A.cotovelo) * uP });
    for (const [b, A, B] of [[bR, REPOUSO.R, ALVO.R], [bL, REPOUSO.L, ALVO.L]]) {
      const a = mix(A, B, k, kP);
      b.p.rotation.z = b.p.scale.x * a.ombro; // espelhado: a rotação do pivô espelhado inverte o sentido
      b.m.dobrar(a.cotovelo);
      const [hx, hy] = b.m.fim(); // a mão é filha do pivô do ombro: vai ao fim do membro no quadro dele (o pivô gira e espelha tudo junto)
      b.handG.position.set(hx, hy, 0.01);
    }
    pCab.rotation.z = rad(-(ALVO.cab * k) - 0.8 * Math.sin((2 * Math.PI * t) / 3.2));
    animarFace(Pc, t, { T: 3.2, fala: null });
    // varredura: sobe e desce dentro da janela, nasce e some nas pontas
    const u = (t % 3.2) / 3.2, e = 0.5 - 0.5 * Math.cos(2 * Math.PI * u);
    faixa.position.set(0, LENTE.cy - (LENTE.ry - LENTE.aro) + 2 * (LENTE.ry - LENTE.aro) * e, 0);
    faixa.scale.setScalar(Math.max(Math.sin(Math.PI * u), 0.001));
    // o estômago aperta e solta devagar (digestão)
    const sq = 0.03 * Math.sin((2 * Math.PI * t) / 1.6);
    estomagoG.scale.set(1 - sq * 0.5, 1 + sq, 1);
  };
  animar(0);
  return { raiz, animar, ANC, JANELA, alto: [pCab, peleBarriga, camisaG, janela, bR.p, bL.p] }; // `alto`: as peças da cabeça à barriga (sem as pernas), para a caixa da composição
}

export const BARRIGUDO_DE_FRENTE = {
  descricao: 'Uma pessoa gorda do elenco (Seu Bruno, Bia ou Vô Zé) de frente, com a barriga grande e uma janela de raio X sobre ela (pulmão, costelas, coluna, diafragma, esôfago, estômago, intestinos e a gordura em volta dos órgãos); o fígado é posto pela cena em ANC.figado. Seis poses (neutro, pensando, susto, alívio, feliz, câmera) que entram do repouso por ângulos de junta com mola, 4 expressões do rosto do elenco, respiração e faixa de varredura na janela.',
  criar: criarFrente,
  variantes: [{ quem: 'seu-bruno', expressao: 'preocupado', pose: 'pensando' }, { quem: 'bia', expressao: 'feliz', pose: 'alivio' }, { quem: 'vo-ze', expressao: 'surpreso', pose: 'susto' }, { quem: 'seu-bruno', expressao: 'feliz', pose: 'feliz' }],
  quadros: [0, 0.5, 1.2, 2.4],
  enquadrar: [-0.8, -0.1, 0.8, 1.9],
  celula: [420, 560],
};
