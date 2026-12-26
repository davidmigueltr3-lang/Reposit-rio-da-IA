// BARRIGUDO (família `personagens`): o Seu Bruno de LADO, com a barriga grande em CORTE (pele, capa de gordura, músculo, a cavidade com estômago, intestinos, diafragma, pulmão e coluna), que
// levanta um hambúrguer, dá a mordida, mastiga, e passa ao RAIO X (uma faixa de varredura desce pelo corpo; o corte vira um fantasma azul com o esôfago aceso), com a comida descendo até o
// estômago e as gotas de gordura que seguem para o fígado. Feito para o gancho do vídeo "gordura no fígado" (planos p04 a p06). Original: a cabeça e o rosto são os do próprio Seu Bruno do
// elenco (reaproveitados), o corpo de perfil é desenhado aqui. 1 unidade = 1 m, origem nos pés, olha para +x.
//
// O FÍGADO NÃO MORA AQUI: é o item `corpo/figado-estados` (ou `corpo/figado-que-chora`), colocado pela CENA no ponto `ANC.figado` (largura `ANC.figadoLarg`), entre a cavidade (z 0,30) e o braço
// (z 0,9). O tempo da história é o `t` do `animar(t)` (laço de 6,4 s; a história vai de 0 a ~4,6 s, o resto volta ao começo pela mesma varredura, ao contrário).
//
// A PESSOA VEM PRIMEIRO: de 0 a 2,35 s ela está VESTIDA (camisa esticada sobre a barriga, a barra sobe na frente), de lado e inteira; o hambúrguer, a mordida e a mastigação são ainda a pessoa por fora. Só a
//   varredura (2,35 a 2,75 s) troca a camisa pelo CORTE e pelo raio X, e o fígado vem depois.
// CAMADAS (de trás para frente, z): braço de trás (-0,08) · perna de trás (0) · perna da frente (0,02) · calça (0,05) · TORSO EM CORTE: pele (0,10), capa de gordura (0,11) com pontilhado de células,
//   músculo (0,12), cavidade (0,13), coluna e costelas (0,14), pulmão e diafragma (0,15), intestinos (0,16), estômago (0,17), esôfago (só no raio X, 0,18) · cabeça do Seu Bruno (0,35) · fantasma azul
//   do raio X (0,45) · braço da frente, mão e hambúrguer (0,9) · faixa de varredura (1,1). Gotas e bolo de comida (0,62), acima do fígado da cena.
// PIVÔS: ombro da frente (o braço é UMA malha que dobra no cotovelo, cinemática inversa de dois ossos), pescoço (a cabeça acompanha a mastigação), diafragma/barriga (respiração, escala em y).
// MOVIMENTO (função pura de t): respiração 4 s (a cavidade e a barriga sobem e descem, o pulmão aperta em x); o braço sai do peito até a boca com mola (passa 6% e assenta), a mordida troca o
//   hambúrguer inteiro pelo mordido com a mão na frente da boca; a cabeça balança 2 vezes por segundo ao mastigar (a boca troca de peça: aberta, "o", aberta); o braço desce com atraso do punho; a
//   faixa de varredura desce em 0,5 s e troca cada região (cabeça, torso, pernas) quando passa por ela; o bolo anda pelo esôfago em velocidade que freia no estômago, o estômago aperta e solta
//   (squash), três gotas amarelas saem do estômago com 0,1 s de atraso entre elas e chegam ao fígado.
// FIEL / ESTILIZADO: o corte é desenho para explicar (órgãos de perfil esquemáticos; o fígado é o ícone de frente do vídeo); o hambúrguer é genérico, sem marca; a viagem esôfago, estômago, fígado é
//   uma simplificação; as gotas de gordura são metáfora.
import * as THREE from 'three';
import { PELE, COR, tons, naPaleta } from '../kit/cor.js';
import { elipse, circulo, retangulo, poligono, grupo, pivo, traco, rad } from '../kit/forma.js';
import { recortar, pontos } from '../kit/detalhe.js';
import { ease, mola, entre, lim, ciclo, vaiEVolta } from '../kit/anim.js';
import { membroContinuo } from '../kit/membro.js';
import { marcarCamada } from '../kit/camadas.js';
import { criarPersonagem } from './personagens_elenco.js';
import { suavizar } from './personagens_rig.js';
import { animarFace } from './personagens_poses.js';

const PERIODO = 6.4;
const mover = (pts, dx, dy) => pts.map(([x, y]) => [x + dx, y + dy]);
const centro = (pts) => [pts.reduce((a, p) => a + p[0], 0) / pts.length, pts.reduce((a, p) => a + p[1], 0) / pts.length];
// volume de 3 tons com materiais PRÓPRIOS (o kit `vol` compartilha material por opacidade; aqui a opacidade anima)
export function volP(pts, cor, { forca = 0.6, luz = [-0.55, 0.85], z = 0, op = 1, passo = 0.04 } = {}) {
  const t = tons(cor), c = centro(pts), ll = Math.hypot(luz[0], luz[1]) || 1, lx = luz[0] / ll, ly = luz[1] / ll;
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), tam = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
  const base = poligono(pts, tons(t.sombra), { grad: 'liso', op, z, proprio: true });
  const corpo = poligono(mover(pts, lx * passo * tam, ly * passo * tam), cor, { grad: 'd', forca, op, z: z + 0.001, proprio: true });
  const luzP = poligono(pts.map(([x, y]) => [c[0] + lx * 0.1 * tam + (x - c[0]) * 0.55, c[1] + ly * 0.1 * tam + (y - c[1]) * 0.55]), tons(t.luz), { grad: 'd', forca: 0.3, op: 0.45 * op, z: z + 0.002, proprio: true });
  return grupo('vol', [base, corpo, luzP]);
}
export const poeP = (obj, k) => obj.traverse((o) => { if (o.material) { if (o.userData.op0 === undefined) o.userData.op0 = o.material.opacity; o.material.transparent = true; o.material.opacity = o.userData.op0 * k; } });
export const insetPoly = (pts, dFn) => pts.map(([x, y], i) => {
  const a = pts[(i - 1 + pts.length) % pts.length], b = pts[(i + 1) % pts.length];
  let tx = b[0] - a[0], ty = b[1] - a[1]; const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
  const d = dFn(x, y);
  return [x - ty * d, y + tx * d]; // normal à esquerda = para dentro num polígono anti-horário
});

// roupas e calças de cada pessoa do elenco gordo (a cabeça, o rosto e a pele são os do elenco)
export const PALETAS = {
  'seu-bruno': { camisa: tons(naPaleta('#6B7A3A')), camisaLuz: tons(naPaleta('#9CB24F')), calca: tons(naPaleta('#7A4A2A')), calcaTras: tons(naPaleta('#5E4630')), sapato: tons(naPaleta('#35345A')) },
  bia: { camisa: tons(naPaleta('#1FB5A4')), camisaLuz: tons(naPaleta('#7FE0D2')), calca: tons(naPaleta('#4B3F8A')), calcaTras: tons(naPaleta('#3A3170')), sapato: tons(naPaleta('#2B2850')) },
  'vo-ze': { camisa: tons(naPaleta('#C46A3A')), camisaLuz: tons(naPaleta('#E8A070')), calca: tons(naPaleta('#6A6A78')), calcaTras: tons(naPaleta('#55555F')), sapato: tons(naPaleta('#2B2850')) },
};

// ---------- medidas do corpo (metros) ----------
const TORSO0 = [[-0.12, 1.33], [-0.19, 1.24], [-0.225, 1.08], [-0.215, 0.92], [-0.17, 0.80], [-0.08, 0.745], [0.06, 0.72], [0.22, 0.70], [0.36, 0.74], [0.45, 0.84], [0.485, 0.96], [0.455, 1.08], [0.36, 1.17], [0.22, 1.25], [0.11, 1.31], [0.04, 1.345]];
const TORSO = suavizar(TORSO0, 5, true);
const OMBRO = [0.03, 1.20], L1 = 0.30, L2 = 0.28;
const CABECA = [0.07, 1.30];
// âncoras para a cena (no quadro do item, y para cima)
const dF = (x) => 0.028 + 0.072 * lim((x - 0.04) / 0.34); // a capa de gordura engrossa na barriga
export const CAVIDADE = insetPoly(TORSO, (x) => 0.012 + dF(x) + 0.022); // a cavidade do corte (onde moram os órgãos): quem mora dentro tem de caber nela
export const ANC = {
  barriga: [0.30, 0.92], figado: [0.06, 0.975], figadoLarg: 0.235, estomago: [0.27, 0.83], esofago: [[0.045, 1.46], [0.05, 1.34], [0.06, 1.20], [0.12, 1.07], [0.22, 0.955]], boca: null,
  cabeca: [CABECA[0] + 0.05, CABECA[1] + 0.2], altura: 1.81,
};
// a pessoa VESTIDA vem primeiro (0 a 2,35 s: tomada aberta, o braço leva o hambúrguer à boca, a mordida, a mastigação); o corte e o raio X só entram na varredura (2,35 a 2,75 s); o fígado vem depois
export const TEMPOS = { mordida: 1.5, mastiga: [1.55, 2.35], varre: [2.35, 2.75], bolo: [2.7, 3.0], gotas: [2.8, 3.3], figadoCresce: 3.1, fim: 4.6 };

function hamburguer(mordido) {
  const W = 0.085, bun = tons(naPaleta('#E2A04A')), carne = tons(naPaleta('#6B3A22')), alface = tons(naPaleta('#7DBE4A')), queijo = tons(naPaleta('#F5C542')), tomate = tons(naPaleta('#E0483E'));
  const sil = [];
  const cantos = (cx, cy, r, a0, a1) => { for (let k = 0; k <= 5; k++) { const a = rad(a0 + ((a1 - a0) * k) / 5); sil.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } };
  cantos(0.055, 0.015, 0.03, -90, 0); // canto de baixo à direita
  sil.push([W, 0.10]);
  for (let k = 0; k <= 12; k++) { const a = rad(0 + (180 * k) / 12); sil.push([W * Math.cos(a), 0.10 + 0.07 * Math.sin(a)]); }
  sil.push([-W, 0.10]);
  cantos(-0.055, 0.015, 0.03, 180, 270);
  let pts = sil;
  if (mordido) { // a mordida tira um pedaço circular do lado da boca (+x): quem está dentro do círculo vai para a borda dele
    const bx = W + 0.012, by = 0.09, br = 0.055;
    pts = sil.map(([x, y]) => { const d = Math.hypot(x - bx, y - by); if (d >= br) return [x, y]; return [bx + ((x - bx) / (d || 1)) * br, by + ((y - by) / (d || 1)) * br]; });
  }
  const base = poligono(pts, bun, { grad: 'd', forca: 0.55, z: 0 });
  const filhos = [
    retangulo(0.2, 0.03, tons(naPaleta('#C9822E')), { y: 0.015, ancora: [0.5, 0.5], grad: 'v', forca: 0.5, z: 0.002 }), // pão de baixo
    retangulo(0.2, 0.032, carne, { y: 0.046, grad: 'v', forca: 0.55, z: 0.003 }),
    retangulo(0.2, 0.012, queijo, { y: 0.068, grad: 'liso', z: 0.004 }),
    retangulo(0.2, 0.014, tomate, { y: 0.082, grad: 'v', forca: 0.4, z: 0.005 }),
    retangulo(0.2, 0.02, alface, { y: 0.097, grad: 'v', forca: 0.5, z: 0.006 }),
    elipse(0.075, 0.05, tons(naPaleta('#F4C27A')), { y: 0.135, grad: 'd', forca: 0.4, z: 0.007 }),
    elipse(0.03, 0.012, tons(naPaleta('#FFFFFF')), { x: -0.03, y: 0.15, rot: 12, grad: 'liso', op: 0.55, z: 0.008 }),
  ];
  for (let k = 0; k < 6; k++) filhos.push(elipse(0.006, 0.003, tons(naPaleta('#FFF0C8')), { x: -0.045 + k * 0.018, y: 0.125 + 0.012 * Math.sin(k * 1.7), rot: 20, grad: 'liso', z: 0.009 }));
  return grupo(mordido ? 'hamburguer-mordido' : 'hamburguer', [recortar(base, filhos)]);
}

function criarBarrigudo({ expressao = 'feliz', quem = 'seu-bruno', modo = 'historia', encolhe = null } = {}) {
  const PAL = PALETAS[quem] || PALETAS['seu-bruno'];
  const Pc = criarPersonagem(quem, { expressao });
  const pele = Pc.S.pele || PELE.trigo, gordura = tons(naPaleta('#F5C542')), musculo = tons(naPaleta('#C94C4C')), cavidade = tons(naPaleta('#8A3A66')), rosado = tons(naPaleta('#E8708C')), osso = tons(naPaleta('#F0E3C8')), calca = PAL.calca, sapato = PAL.sapato, camisa = PAL.camisa;
  const raiz = grupo('barrigudo');

  // ---- cabeça do Seu Bruno (reaproveitada do elenco): o rosto troca de peça (olho, boca) ----
  const cabeca = Pc.J.cabeca;
  const pCab = pivo(CABECA[0], CABECA[1], [cabeca], { z: 0.35 });
  cabeca.position.set(0, 0, 0);
  raiz.add(pCab);
  raiz.updateMatrixWorld(true);
  { const bb = new THREE.Box3().setFromObject(Pc.J.bocas.base); const c = bb.getCenter(new THREE.Vector3()); ANC.boca = [c.x, c.y]; }

  // ---- torso em corte ----
  const camadas = marcarCamada(grupo('corte'), 'assunto');
  const pelePoly = TORSO, gorduraPoly = insetPoly(TORSO, () => 0.012);
  const musculoPoly = insetPoly(TORSO, (x) => 0.012 + dF(x)), cavidadePoly = CAVIDADE;
  const pelePc = volP(pelePoly, pele, { z: 0.10, forca: 0.5 });
  const gorduraPc = recortar(poligono(gorduraPoly, gordura, { grad: 'd', forca: 0.6, z: 0.11, proprio: true }), [
    poligono(insetPoly(gorduraPoly, () => 0.05), tons(gordura.luz), { grad: 'd', forca: 0.4, op: 0.45, z: 0.112, proprio: true }),
    pontos(120, 4, [gordura.luz, tons(naPaleta('#FFE08A')).base, gordura.sombra], { w: 0.62, h: 0.66, rMin: 0.006, rMax: 0.014, op: 0.55, x: 0.13, y: 1.02, z: 0.114 }),
  ]);
  const musculoPc = poligono(musculoPoly, musculo, { grad: 'd', forca: 0.6, z: 0.12, proprio: true });
  const aneis = grupo('aneis', [gorduraPc, musculoPc]);
  camadas.add(pelePc, aneis);

  // dentro da cavidade (clipado por ela)
  const dentroDaCavidade = [];
  // coluna e costelas
  for (let k = 0; k < 9; k++) { const y = 0.80 + k * 0.058; dentroDaCavidade.push(retangulo(0.05, 0.046, osso, { x: -0.155 + 0.006 * Math.sin(k * 0.6), y, raio: 0.014, grad: 'v', forca: 0.5, z: 0.14 })); }
  for (const [y, dx] of [[1.26, 0.20], [1.20, 0.25], [1.14, 0.29]]) dentroDaCavidade.push(traco([[-0.13, y], [0.0, y + 0.045], [dx * 0.55, y + 0.05], [dx, y - 0.03]], 0.012, tons(osso), { z: 0.141 }));
  // pulmão e diafragma
  const pulmao = volP(suavizar([[-0.14, 1.12], [-0.17, 1.22], [-0.10, 1.30], [0.05, 1.30], [0.20, 1.24], [0.28, 1.16], [0.20, 1.115], [0.05, 1.12]], 4, true), tons(naPaleta('#F0A0B8')), { z: 0.15, forca: 0.45 });
  const diafragma = traco(suavizar([[-0.16, 1.07], [-0.02, 1.13], [0.14, 1.14], [0.30, 1.10], [0.40, 1.04]], 5, false), 0.026, tons(naPaleta('#D95F7F')), { z: 0.152 });
  dentroDaCavidade.push(pulmao, diafragma);
  // intestinos (alças) e estômago
  const alca = (pts, w, cor, z) => traco(suavizar(pts, 5, false), w, cor, { z });
  const intestinos = grupo('intestinos', [
    alca([[-0.10, 0.80], [0.02, 0.76], [0.14, 0.79], [0.24, 0.76], [0.34, 0.79], [0.40, 0.85]], 0.045, tons(naPaleta('#F2A25A')), 0.16),
    alca([[0.38, 0.88], [0.28, 0.855], [0.18, 0.87], [0.08, 0.845], [-0.02, 0.86]], 0.04, tons(naPaleta('#EE9A52')), 0.161),
    alca([[-0.06, 0.88], [0.04, 0.905], [0.12, 0.89]], 0.035, tons(naPaleta('#F2A25A')), 0.162),
  ]);
  const estomago = volP(suavizar([[0.12, 1.00], [0.20, 1.035], [0.29, 1.0], [0.335, 0.91], [0.315, 0.81], [0.235, 0.765], [0.165, 0.80], [0.185, 0.885], [0.12, 0.935]], 4, true), rosado, { z: 0.17, forca: 0.55 });
  const EST0 = [0.22, 0.90]; // centro do desenho do estômago; a âncora ANC.estomago é onde ele fica (mais para baixo e para a frente, para o fígado caber)
  const estomagoG = pivo(ANC.estomago[0], ANC.estomago[1], [grupo('estomago-i', [estomago], { x: -EST0[0], y: -EST0[1] })]);
  dentroDaCavidade.push(intestinos);
  const interior = recortar(poligono(cavidadePoly, cavidade, { grad: 'd', forca: 0.5, z: 0.13 }), dentroDaCavidade);
  camadas.add(interior);
  camadas.add(estomagoG);

  // ---- esôfago e fantasma azul do raio X ----
  const ESO = suavizar(ANC.esofago, 6, false);
  const esofago = grupo('esofago', [traco(ESO, 0.034, tons(naPaleta('#E8708C')), { z: 0.18 }), traco(ESO.map(([x, y]) => [x - 0.008, y]), 0.01, tons(naPaleta('#F7B6C4')), { z: 0.181 })]);
  const azul = tons(naPaleta('#3C8DFF')), azulClaro = tons(naPaleta('#9FD0FF'));
  const fantasma = grupo('fantasma', [ // o tom de raio X é só da CAVIDADE (a pele, a gordura e o músculo ficam com a cor deles)
    poligono(cavidadePoly, azul, { grad: 'd', forca: 0.5, op: 0.5, z: 0.1395, proprio: true }),
    traco([...cavidadePoly, cavidadePoly[0]], 0.01, azulClaro, { op: 0.8, z: 0.19 }),
  ]);
  const fantasmaCabeca = grupo('fantasma-cabeca', []);
  const fantasmaPernas = grupo('fantasma-pernas', []);

  // ---- a camisa (a pessoa VESTIDA): esticada sobre a barriga, a barra sobe na frente e deixa a barriga aparecer por baixo ----
  const camisaPoly = suavizar([[-0.125, 1.34], [-0.20, 1.24], [-0.235, 1.08], [-0.225, 0.92], [-0.20, 0.86], [-0.08, 0.845], [0.10, 0.85], [0.26, 0.88], [0.40, 0.905], [0.478, 0.93], [0.505, 0.975], [0.47, 1.088], [0.372, 1.182], [0.226, 1.262], [0.11, 1.322], [0.04, 1.357]], 4, true);
  const camisaG = grupo('camisa', [
    volP(camisaPoly, camisa, { z: 0.2, forca: 0.55 }),
    traco(suavizar([[0.30, 0.985], [0.37, 1.0], [0.44, 0.995]], 4, false), 0.009, tons(camisa.sombra), { op: 0.7, z: 0.206 }),
    traco(suavizar([[0.29, 0.935], [0.37, 0.95], [0.455, 0.945]], 4, false), 0.009, tons(camisa.sombra), { op: 0.7, z: 0.206 }),
    traco(suavizar([[0.31, 1.04], [0.38, 1.055], [0.44, 1.05]], 4, false), 0.009, tons(camisa.sombra), { op: 0.7, z: 0.206 }),
    elipse(0.07, 0.03, tons(camisa.sombra), { x: 0.035, y: 1.335, rot: -12, grad: 'liso', op: 0.8, z: 0.207 }),
    elipse(0.06, 0.026, PAL.camisaLuz, { x: -0.06, y: 1.20, rot: -80, grad: 'liso', op: 0.6, z: 0.205 }),
  ]);

  // ---- pernas, calça, sapatos ----
  const perna = (dx, cor, z) => {
    const p = suavizar([[-0.07 + dx, 0.80], [0.16 + dx, 0.80], [0.17 + dx, 0.60], [0.145 + dx, 0.45], [0.135 + dx, 0.28], [0.125 + dx, 0.10], [-0.025 + dx, 0.10], [-0.035 + dx, 0.28], [-0.045 + dx, 0.45], [-0.065 + dx, 0.60]], 4, true);
    const sap = suavizar([[-0.045 + dx, 0.115], [0.13 + dx, 0.115], [0.18 + dx, 0.08], [0.25 + dx, 0.06], [0.265 + dx, 0.015], [-0.055 + dx, 0.0]], 4, true);
    return { corpo: grupo('perna', [volP(p, cor, { z, forca: 0.5 }), volP(sap, sapato, { z: z + 0.004, forca: 0.5 })]), poly: p };
  };
  const pernaTras = perna(-0.07, PAL.calcaTras, 0.0), pernaFrente = perna(0.0, calca, 0.02);
  const cinto = retangulo(0.44, 0.03, tons(naPaleta('#2B2850')), { x: 0.13, y: 0.80, grad: 'liso', z: 0.06 });
  const calcaTopo = volP(suavizar([[-0.19, 0.83], [0.30, 0.83], [0.44, 0.76], [0.27, 0.70], [0.06, 0.70], [-0.15, 0.73]], 4, true), calca, { z: 0.05, forca: 0.5 });
  const corpoBase = grupo('base', [pernaTras.corpo, pernaFrente.corpo, calcaTopo, cinto]);
  fantasmaPernas.add(poligono(pernaTras.poly, azul, { grad: 'd', forca: 0.5, op: 0.34, z: 0.44, proprio: true }), poligono(pernaFrente.poly, azul, { grad: 'd', forca: 0.5, op: 0.4, z: 0.45, proprio: true }));
  const sombraChao = elipse(0.5, 0.05, tons(naPaleta('#1B1740')), { x: 0.1, y: 0.0, grad: 'r', forca: 0.5, op: 0.4, z: -0.2 });
  marcarCamada(sombraChao, 'chao');

  // ---- braço de trás (parado) e braço da frente (cinemática inversa) ----
  const bracoTras = membroContinuo({ L1, L2, est: [[0, 0.11], [0.5, 0.095], [1, 0.07]], cor: camisa.base, faixas: 'simples' });
  const pTras = pivo(-0.02, 1.20, [bracoTras.raiz], { z: -0.08 });
  pTras.rotation.z = rad(8); bracoTras.dobrar(rad(14));
  const bracoF = membroContinuo({ L1, L2, est: [[0, 0.115], [0.5, 0.1], [1, 0.075]], cor: pele.base, faixas: 'simples', vincos: [[0.5, 0.02]] });
  const manga = volP(suavizar([[-0.065, 0.035], [0.065, 0.04], [0.07, -0.10], [0.058, -0.15], [-0.056, -0.15], [-0.07, -0.09]], 3, true), camisa, { z: 0.003, forca: 0.5 });
  const pOmbro = pivo(OMBRO[0], OMBRO[1], [bracoF.raiz, manga], { z: 0.9 });
  const mao = circulo(0.068, pele, { grad: 'd', forca: 0.5, z: 0.01 });
  const polegar = elipse(0.03, 0.02, pele, { x: 0.045, y: 0.03, rot: 30, grad: 'd', forca: 0.4, z: 0.012 });
  const burgerInteiro = hamburguer(false), burgerMordido = hamburguer(true);
  const segura = grupo('segura', [burgerInteiro, burgerMordido, mao, polegar]);
  burgerInteiro.position.set(0.03, -0.01, 0.02); burgerMordido.position.set(0.03, -0.01, 0.02);
  const maoG = grupo('mao', [segura], { z: 0.9 });
  raiz.add(maoG);

  // ---- varredura ----
  const faixaV = grupo('varredura', [
    retangulo(1.5, 0.64, tons(naPaleta('#9FD0FF')), { grad: 'v', forca: 0.8, op: 0.42, z: 1.099, proprio: true }),
    retangulo(1.5, 0.12, tons(naPaleta('#9FD0FF')), { grad: 'v', forca: 0.7, op: 0.28, z: 1.1, proprio: true }),
    retangulo(1.5, 0.025, tons(naPaleta('#E8F6FF')), { grad: 'liso', op: 0.9, z: 1.101, proprio: true }),
  ], { x: 0.12 });
  faixaV.visible = false;

  raiz.add(sombraChao, corpoBase, camadas, camisaG, esofago, fantasma, fantasmaCabeca, fantasmaPernas, pTras, pOmbro, faixaV);
  const bolo = grupo('bolo', [circulo(0.038, tons(naPaleta('#D98A3A')), { grad: 'd', forca: 0.5, z: 0.62 }), circulo(0.018, tons(naPaleta('#7A3B22')), { x: -0.008, y: 0.004, grad: 'liso', z: 0.621 }), circulo(0.012, tons(naPaleta('#7DBE4A')), { x: 0.012, y: -0.01, grad: 'liso', z: 0.622 })]);
  const gotas = [0, 1, 2].map((i) => grupo('gota' + i, [circulo(0.022, tons(naPaleta('#F5C542')), { grad: 'd', forca: 0.5, z: 0.63, proprio: true }), circulo(0.008, tons(naPaleta('#FFF1A8')), { x: -0.006, y: 0.006, grad: 'liso', z: 0.631, proprio: true })]));
  raiz.add(bolo, ...gotas);
  [bolo, ...gotas].forEach((g) => { g.visible = false; });

  // ---- função de braço (dois ossos) ----
  const ik = (alvo) => {
    const dx = alvo[0] - OMBRO[0], dy = alvo[1] - OMBRO[1];
    const d = Math.min(L1 + L2 - 0.004, Math.max(0.12, Math.hypot(dx, dy))), ang = Math.atan2(dy, dx);
    const a = Math.acos(lim((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1));
    const f1 = ang - a;
    const ex = OMBRO[0] + L1 * Math.cos(f1), ey = OMBRO[1] + L1 * Math.sin(f1), f2 = Math.atan2(alvo[1] - ey, alvo[0] - ex);
    return { ombro: f1 + Math.PI / 2, cotovelo: f2 - f1, ponta: [ex + L2 * Math.cos(f2), ey + L2 * Math.sin(f2)] };
  };
  const SEGURA = [0.62, 1.13], BOCA = [ANC.boca[0] - 0.045, ANC.boca[1] - 0.03], BAIXO = [0.20, 0.62];
  const fk = (ombro, cot) => { const f1 = ombro - Math.PI / 2, f2 = f1 + cot, ex = OMBRO[0] + L1 * Math.cos(f1), ey = OMBRO[1] + L1 * Math.sin(f1); return { ombro, cotovelo: cot, ponta: [ex + L2 * Math.cos(f2), ey + L2 * Math.sin(f2)] }; };
  const POSE_BOCA = ik(BOCA), POSE_BAIXO = ik(BAIXO), POSE_SEGURA = ik(SEGURA);
  const entreAngulos = (A, B, u) => fk(A.ombro + (B.ombro - A.ombro) * u, A.cotovelo + (B.cotovelo - A.cotovelo) * u); // desce e volta em ÂNGULOS (o alvo em linha reta passaria perto do ombro e o braço giraria de uma vez)
  const poseDe = (t) => {
    const sobe = entre(t, 0.75, 1.3, (u) => ease.suave(u) + 0.06 * Math.sin(Math.PI * u) * u);
    const desce = entre(t, 1.75, 2.2, ease.inOut);
    const volta = entre(t, 5.0, 5.7, ease.inOut);
    if (t < 1.45) return ik([SEGURA[0] + (BOCA[0] - SEGURA[0]) * sobe, SEGURA[1] + (BOCA[1] - SEGURA[1]) * sobe]);
    if (t < 5.0) return entreAngulos(POSE_BOCA, POSE_BAIXO, desce);
    return entreAngulos(POSE_BAIXO, POSE_SEGURA, volta);
  };
  // região (cabeça, torso, pernas, braço) já em raio X?: a faixa desce na ida e sobe na volta
  const yFaixa = (t) => { const [a, b] = TEMPOS.varre; return t < 5.0 ? 1.75 - 1.75 * ease.suave(lim((t - a) / (b - a))) : 1.75 * ease.suave(lim((t - 5.0) / 0.5)); }; // altura da faixa (a mesma que a faixa desenha)
  const xr = (t, y0) => { // região (altura y0: 1,5 cabeça, 1,0 torso, 0,4 pernas) já em raio X?: a faixa desce na ida e sobe na volta
    const [a] = TEMPOS.varre;
    if (t < a) return false;
    if (t < 5.0) return yFaixa(t) < y0;
    return t < 5.5 ? !(yFaixa(t) > y0) : false;
  };

  const animar = (t0) => {
    // modo 'segura': a história anda até 4,6 s e FICA no último estado (de pé, em raio X, o fígado posto pela cena), mas a respiração, o balanço da cabeça e a piscada seguem no tempo real (a pessoa não congela)
    const t = modo === 'segura' ? Math.min(Math.max(0, t0), 4.6) : ((t0 % PERIODO) + PERIODO) % PERIODO, tv = modo === 'segura' ? t0 : t;
    // respiração
    const r = 1 + 0.014 * Math.sin((2 * Math.PI * tv) / 4);
    const kx = encolhe ? 1 - encolhe.k * entre(t, encolhe.t0, encolhe.t1, ease.suave) : 1; // a barriga encolhe de verdade (escala em x ancorada nas costas, x = -0,2)
    camadas.scale.set(kx, r, 1); camadas.position.set(-0.2 * (1 - kx), (1 - r) * 0.95, camadas.position.z);
    camisaG.scale.set(kx, r, 1); camisaG.position.set(-0.2 * (1 - kx), (1 - r) * 0.95, camisaG.position.z);
    const apertaE = TEMPOS.bolo[1];
    const dtE = Math.max(0, t - apertaE), sq = 0.08 * Math.exp(-4 * dtE) * Math.sin(9 * dtE) * ease.suave(lim(dtE / 0.15)) * (t < apertaE + 0.9 ? 1 : 0);
    estomagoG.scale.set(1 - sq * 0.5, 1 + sq, 1);
    // varredura
    const [a, b] = TEMPOS.varre;
    const noIda = t >= a && t < b, noVolta = t >= 5.0 && t < 5.5;
    faixaV.visible = modo !== 'parado' && (noIda || noVolta);
    faixaV.position.y = yFaixa(t);
    const xCab = modo !== 'parado' && xr(t, 1.5), xTor = modo !== 'parado' && xr(t, 1.0), xPer = modo !== 'parado' && xr(t, 0.4);
    camisaG.visible = !xTor; // vestida até a varredura passar pelo torso; depois, o corte (gordura, músculo e as vísceras)
    aneis.visible = xTor; interior.visible = xTor; estomagoG.visible = xTor;
    pTras.visible = !xTor;
    esofago.visible = xTor; fantasma.visible = xTor; fantasmaCabeca.visible = xCab; fantasmaPernas.visible = xPer;
    corpoBase.visible = !xPer;
    // braço da frente e hambúrguer: some no raio X (o braço fica "fora" do corte)
    const pose = modo === 'parado' ? POSE_BAIXO : poseDe(t);
    pOmbro.rotation.z = pose.ombro; bracoF.dobrar(pose.cotovelo);
    const bracoVis = !xTor || t >= 5.5;
    pOmbro.visible = bracoVis; maoG.visible = bracoVis;
    maoG.position.set(pose.ponta[0], pose.ponta[1], 0.9);
    maoG.rotation.z = (t > 0.75 && t < 2.05) ? -0.25 * Math.sin(Math.PI * lim((t - 0.75) / 1.3)) : 0;
    const mord = t >= TEMPOS.mordida && t < 5.2;
    burgerInteiro.visible = modo !== 'parado' && !mord; burgerMordido.visible = modo !== 'parado' && mord;
    // cabeça e rosto: mastiga
    const [m0, m1] = TEMPOS.mastiga;
    const mast = t >= m0 && t < m1 ? Math.sin(2 * Math.PI * 2.2 * (t - m0)) * Math.sin(Math.PI * lim((t - m0) / (m1 - m0))) : 0;
    pCab.rotation.z = rad(-2.5 * mast - 0.8 * Math.sin((2 * Math.PI * tv) / 4) - 4 * entre(t, 0.9, 1.4, ease.suave) * (1 - entre(t, 2.0, 2.5, ease.suave)));
    animarFace(Pc, modo === 'segura' && t0 > 4.6 ? tv : t, { T: 3.7, fala: modo === 'parado' ? null : [m0, m1] });
    // bolo de comida e gotas
    const [b0, b1] = TEMPOS.bolo;
    const vb = modo !== 'parado' && t >= b0 && t < b1 + 0.15;
    bolo.visible = vb;
    if (vb) { const u = lim((t - b0) / (b1 - b0)), e = ease.suave(u) * (1 - 0.25 * (1 - u)), seg = ESO.length - 1, f = e * seg, i = Math.min(seg - 1, Math.floor(f)), w = f - i; bolo.position.set(ESO[i][0] + (ESO[i + 1][0] - ESO[i][0]) * w, ESO[i][1] + (ESO[i + 1][1] - ESO[i][1]) * w, 0.62); const esc = t < b1 ? 1 : Math.max(0.001, 1 - (t - b1) / 0.15); bolo.scale.setScalar(esc * (0.8 + 0.2 * Math.sin(Math.PI * u))); }
    const [g0, g1] = TEMPOS.gotas;
    gotas.forEach((g, i) => {
      const u = (t - g0 - i * 0.08) / 0.4, on = modo !== 'parado' && u >= 0 && u < 1;
      g.visible = on;
      if (!on) return;
      const e = ease.inOut(u), x0 = ANC.estomago[0] - 0.02, y0 = ANC.estomago[1] + 0.07, x1 = ANC.figado[0] + 0.09, y1 = ANC.figado[1] - 0.04, x = x0 + (x1 - x0) * e + 0.025 * (i - 1), y = y0 + (y1 - y0) * e + 0.05 * Math.sin(Math.PI * u);
      const vive = Math.min(ease.suave(lim(u / 0.45)), ease.suave(lim((1 - u) / 0.45)));
      g.position.set(x, y, 0.63); g.scale.setScalar(Math.max(vive, 0.001)); poeP(g, vive);
    });
  };
  animar(0);
  const revelado = (t0) => xr(modo === 'segura' ? Math.min(Math.max(0, t0), 4.6) : ((t0 % PERIODO) + PERIODO) % PERIODO, 1.0); // o corte (e tudo o que mora nele, como o fígado posto pela cena) só existe depois da varredura passar pelo torso
  return { raiz, animar, ANC, revelado };
}

export const BARRIGUDO = {
  descricao: 'Seu Bruno de lado com a barriga grande em corte (pele, capa de gordura, músculo e a cavidade com pulmão, diafragma, estômago, intestinos e coluna), que levanta um hambúrguer, dá a mordida e mastiga; uma faixa de varredura passa o corpo ao raio X (fantasma azul, esôfago aceso), a comida desce até o estômago e três gotas de gordura seguem para o fígado (o fígado é posto pela cena em ANC.figado). Laço de 6,4 s; a história vai de 0 a 4,6 s.',
  criar: criarBarrigudo,
  variantes: [{ expressao: 'feliz' }, { expressao: 'neutro' }, { expressao: 'surpreso' }, { quem: 'bia', modo: 'parado', expressao: 'feliz', encolhe: { k: 0.12, t0: 0.4, t1: 2.4 } }, { quem: 'vo-ze', modo: 'parado', expressao: 'preocupado' }],
  quadros: [0, 1.5, 1.95, 2.55, 3.2, 4.3],
  enquadrar: [-0.6, -0.1, 1.0, 1.9],
  celula: [420, 560],
};
