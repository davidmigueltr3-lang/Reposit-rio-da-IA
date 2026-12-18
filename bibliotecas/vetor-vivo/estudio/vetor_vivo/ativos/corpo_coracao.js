// Coração (vista de frente, ápice para baixo e para a esquerda do paciente = direita da tela), desenhado sobre o TRAÇADO da prancha
// Gray 490 (ativos/corpo_tracado.js): cone rombudo com a ponta a uns 45 graus, a frente quase toda do ventrículo direito, o
// esquerdo na borda e na ponta, a aurícula direita sobre a raiz da aorta e a esquerda ao lado do tronco pulmonar, aorta ascendente
// grossa com o arco e três ramos que afinam, tronco pulmonar na frente sumindo embaixo do arco, cava superior à esquerda da tela.
// Todo vaso é curto e termina em CORTE ABERTO (receita vasoCortado: anel da parede com o lúmen escuro). Coronárias (vermelhas) e
// veias (azuis) correm nos sulcos, com a gordura só ao longo deles. 1 unidade = 1 cm depois de K = 6,5 (coração com 11,9 cm de
// largura, como na prancha). Bate: sístole e diástole suaves, átrios antes dos ventrículos, o arco da aorta pulsando atrasado.
// Camadas separáveis (pivôs): entradas (cavas e veias pulmonares), saídas (aorta, tronco pulmonar), átrios, ventrículos,
// coronárias, gordura, brilhos. Variantes: externa, corte (4 câmaras com valvas) e esquema (circuito em setas).
import { COR, tons, naPaleta } from '../kit/cor.js';
import { circulo, elipse, retangulo, grupo, empilhar, poligono, rad } from '../kit/forma.js';
import { recortar, listras, pontos, nuvem, arco, estrela4 } from '../kit/detalhe.js';
import { ease, entre, mola, ciclo, atrasar, onda, chaves, surgeESome } from '../kit/anim.js';
import { daPeca } from '../kit/camadas.js'; // separa o cenário (fundo, ambiente, chão) da peça
import { P, BRANCO, blob, tubo, vol, volTubo, vasoCortado, sulcos, inflar, ancora, frac, amostrar, comprimentos, pontoEm } from './corpo_base.js';
import { TRACADO_490 } from './corpo_tracado.js';

// pixel da prancha Gray 490 -> unidade do coração (1 px = 0,463 mm; 1 unidade = 0,572 cm... vezes K = 6,5 dá cm na cena); origem no
// meio da massa dos ventrículos (pixel 325, 400)
const C = TRACADO_490.coracao, PXC = 0.00809;
const H = ([x, y]) => [(x - 325) * PXC, -(y - 400) * PXC];
const Hs = (pts) => pts.map(H);
const Hw = (ws) => (typeof ws === 'number' ? ws * PXC : ws.map((w) => w * PXC));

export const BATIMENTO = 0.8; // segundos por batida (75 bpm), laço fechado

// fases do ciclo (0,8 s = 24 quadros a 30 qps). v: ventrículos: enchem um pouco com o chute dos átrios, contraem em ~5 quadros,
// seguram, soltam passando um pouco do ponto e assentam. a: átrios: contraem logo antes e soltam no começo da sístole.
// Cada trecho chega e parte com velocidade zero e dura 4 quadros ou mais, com a curva suave (ease.suave: a velocidade sobe e desce aos
// poucos; a cúbica inOut faz 60% do trecho num quadro só quando o trecho é curto). Antes a contração levava 3 quadros e a soltura
// começava num tranco de mola: medir_movimento acusava salto de 69% num quadro.
const CHAVES_V = [[0, -0.06], [0.21, 1], [0.36, 0.95], [0.58, -0.1], [0.8, 0], [0.95, -0.06], [1, -0.06]];
const CHAVES_A = [[0, 1], [0.2, 0], [0.76, 0], [0.95, 1], [1, 1]];
export function fases(t) {
  const c = ciclo(t, BATIMENTO);
  return { c, v: chaves(c, CHAVES_V, ease.suave), a: chaves(c, CHAVES_A, ease.suave) };
}
const vAtrasado = (t, d) => fases(t - d).v;

const K = 6.5; // unidades de desenho -> cm

// ---------------------------------------------------------------------------------------------------
// vista externa
// ---------------------------------------------------------------------------------------------------
function externo({ semente = 1 } = {}) {
  const raiz = grupo('coracao-externo');
  const veia = P.veia, arteria = tons(naPaleta('#F4495E')), vermelhoV = tons(naPaleta('#C93A4E'));
  // ---- entradas (atrás): veias pulmonares e cava inferior, só as pontas cortadas aparecem; cava superior à esquerda da tela ----
  const veiasPulm = C.veiasPulm.map((v) => vasoCortado(Hs(v.eixo), Hw(v.larg), arteria, { n: 4 }));
  const cavaInf = vasoCortado(Hs(C.cavaInf.eixo), Hw(C.cavaInf.larg), veia, { n: 4 });
  const cavaSup = vasoCortado(Hs(C.cavaSup.eixo), Hw(C.cavaSup.larg), veia, { n: 6 });
  const ramoD = vasoCortado(Hs(RAMOS_PULM[1].eixo), Hw(RAMOS_PULM[1].larg), veia, { n: 4 }); // a artéria pulmonar direita passa atrás da aorta e da cava
  const entradas = grupo('entradas', [...veiasPulm, cavaInf, ramoD, cavaSup]);

  // ---- saídas: aorta (ascendente, arco e o começo da descendente, cortada) com três ramos que afinam, cortados; tronco pulmonar ----
  const eixoA = [...C.aorta.eixo.slice(0, 10), [369, 246]], largA = [...C.aorta.larg.slice(0, 10), 45]; // a descendente é cortada antes do ramo pulmonar esquerdo
  const aorta = vasoCortado(Hs(eixoA), Hw(largA), arteria, { n: 6 });
  const ramos = C.ramos.map((r) => ancora(...H(r.eixo[0]), [vasoCortado(Hs(r.eixo), Hw(r.larg), arteria, { n: 4 })], 'ramo'));
  // tronco pulmonar: um TUBO que sobe do cone arterial na frente da raiz da aorta e se divide em T logo abaixo do arco; o ramo esquerdo
  // segue à vista para a direita da tela (o direito passa atrás da aorta, nas entradas)
  const TP = C.troncoPulmonar;
  const tronco = grupo('tronco-pulmonar', [volTubo(Hs(TP.eixo), Hw(TP.larg), veia, { n: 6, ponta: 'seca' }), vasoCortado(Hs(RAMOS_PULM[0].eixo), Hw(RAMOS_PULM[0].larg), veia, { n: 4 }), circulo(Hw(30), veia, { ...pos(H(TP.eixo[TP.eixo.length - 1])), grad: 'd', forca: 0.4, z: 0.003 })]);
  const sombraArco = tubo(Hs([[296, 236], [318, 232], [340, 236]]), 0.05, tons(naPaleta('#1E2C7A')), { grad: 'liso', op: 0.3, n: 4 }); // o arco faz sombra na bifurcação
  const saidasAorta = ancora(...H([252, 318]), [empilhar(grupo('a'), [...ramos, aorta], 0.004)], 'aorta'); // os ramos nascem por baixo do arco
  const saidasPulm = ancora(...H([312, 324]), [empilhar(grupo('p'), [tronco, sombraArco], 0.004)], 'pulmonar');

  // ---- câmaras: ventrículos (o direito na frente, o esquerdo na borda e na ponta), átrio direito com a aurícula, aurícula esquerda ----
  const V = C.ventriculos, S4 = C.sulcoIV;
  const VD = [V[0], V[1], V[2], ...S4, ...V.slice(12)];
  const VE = [...V.slice(3, 12), ...[...S4].reverse()];
  const vd = vol(Hs(VD), COR.coral, { n: 4, semente: semente + 1, forca: 0.55, espec: [[H([300, 372])[0], H([300, 372])[1], 0.12, 55], [H([272, 420])[0], H([272, 420])[1], 0.05, 55]] });
  const ve = vol(Hs(VE), vermelhoV, { n: 4, semente, forca: 0.55, espec: [[H([420, 392])[0], H([420, 392])[1], 0.07, 62]] });
  const ad = vol(Hs(C.atrioD), P.coracaoClaro, { n: 4, semente: semente + 2, forca: 0.5, espec: [[H([218, 360])[0], H([218, 360])[1], 0.08, 40]] });
  const ae = vol(Hs(C.auriculaE), tons(naPaleta('#F7826F')), { n: 4, semente: semente + 4, forca: 0.5, espec: [[H([378, 328])[0], H([378, 328])[1], 0.04, 40]] });

  // ---- sulcos com gordura (faixa amarela lisa, só ao longo deles), coronárias (vermelhas) e veias cardíacas (azuis) por cima ----
  const gordo = tons(naPaleta('#FFD07A'));
  const faixa = (pts, w0, w1) => tubo(Hs(pts), Hs(pts).map((_, i, a) => Hw(w0 + (w1 - w0) * Math.sin((Math.PI * i) / (a.length - 1)))), gordo, { grad: 'liso', n: 6, op: 0.92 });
  const KC = C.coronarias;
  const gorduraIV = faixa(S4, 10, 18), gorduraAV = faixa(KC.direita, 12, 20), gorduraBase = faixa([[352, 338], [384, 352], [418, 364], [442, 378]], 8, 13);
  const valaIV = sulcos([Hs(S4)], COR.coral, { larg: 0.05, lab: 0.4, corVala: tons(naPaleta('#7A2240')), op: 0.55, n: 4 });
  const coron = (pts, w) => grupo('coronaria', [tubo(Hs(pts), Hw(w) * 1.5, tons(arteria.sombra), { grad: 'liso', n: 6, op: 0.6 }), tubo(Hs(pts), Hw(w), arteria, { grad: 'liso', n: 6 }), tubo(Hs(pts).map(([x, y]) => [x - 0.01, y + 0.01]), Hw(w) * 0.35, tons(arteria.luz), { grad: 'liso', n: 6, op: 0.9 })]);
  const veiaC = (pts, w) => tubo(Hs(pts), Hw(w), veia, { grad: 'liso', n: 6, op: 0.9 });
  const lad = coron(S4, 6), diag = KC.diagonais.map((p) => coron(p, 4)), rca = coron(KC.direita, 6), marginal = coron(KC.marginal, 4), ramoVD = coron(KC.ramoVD, 3.5);
  const veiaIV = veiaC(S4.map(([x, y]) => [x + 6, y + 1]), 3.5), veiaVD = veiaC([[300, 410], [322, 432], [338, 462]], 3), veiaVE = veiaC([[430, 418], [412, 452], [420, 478]], 3);
  // brilhos úmidos soltos (acompanham a contração)
  const br = [elipse(0.09, 0.3, BRANCO, { ...pos(H([318, 392])), rot: 18, z: 0.02, grad: 'liso', op: 0.16 }), circulo(0.03, BRANCO, { ...pos(H([430, 384])), z: 0.021, grad: 'liso', op: 0.5 })];

  const pilha = (nome, itens) => empilhar(grupo(nome), itens, 0.004); // ordem de frente explícita (z), não a da lista de filhos
  const ladG = ancora(...H([380, 400]), [pilha('lad', [veiaIV, lad, ...diag])], 'lad'), rcaG = ancora(...H([245, 400]), [pilha('rca', [rca, marginal, ramoVD])], 'rca');
  const vent = ancora(...H([345, 336]), [pilha('v', [vd, ve, gorduraIV, valaIV, veiaVD, veiaVE, ladG, ...br])], 'ventriculos');
  const atrios = ancora(...H([225, 380]), [pilha('a', [ad, gorduraAV, rcaG])], 'atrios');
  const aurE = ancora(...H([380, 336]), [pilha('ae', [gorduraBase, ae])], 'auriculaE');
  // de trás para a frente: entradas, aorta (o arco passa na frente do tronco pela forma do tronco), tronco pulmonar, átrio (cobre a
  // raiz da aorta), ventrículos (cobrem a base do tronco), aurícula esquerda
  empilhar(raiz, [entradas, saidasAorta, saidasPulm, atrios, vent, aurE], 0.01);
  raiz.scale.set(K, K, 1);

  const animar = (t) => {
    const { v, a } = fases(t);
    const s = 1 - 0.08 * v;
    vent.scale.set(s * (1 + 0.012 * v), s, 1);          // a ponta sobe em direção à base e afina na sístole
    const sa = 1 - 0.12 * a + 0.02 * v;                   // átrios esvaziam na sístole atrial e enchem na ventricular
    atrios.scale.set(sa, sa, 1); aurE.scale.set(sa, sa, 1);
    // ondas de pulso nos vasos: o tronco pulmonar enche junto com os ventrículos; a aorta logo depois e o arco e os ramos, atrasados
    saidasAorta.scale.set(1 + 0.05 * vAtrasado(t, 0.06), 1 + 0.025 * vAtrasado(t, 0.06), 1);
    ramos.forEach((r, i) => r.scale.setScalar(1 + 0.07 * Math.max(0, vAtrasado(t, 0.11 + i * 0.04))));
    saidasPulm.scale.set(1 + 0.05 * vAtrasado(t, 0.04), 1 + 0.03 * vAtrasado(t, 0.04), 1);
    entradas.scale.set(1 - 0.02 * a, 1, 1);
    ladG.scale.setScalar(1 + 0.03 * vAtrasado(t, 0.12));
    rcaG.scale.setScalar(1 + 0.03 * vAtrasado(t, 0.14));
    raiz.rotation.z = rad(-2.2 * v + 0.6 * a);
    const g = 1 + 0.018 * v;
    raiz.scale.set(K * g, K * g, 1);
  };
  animar(0);
  return { raiz, animar };
}
const pos = ([x, y]) => ({ x, y });

// ---------------------------------------------------------------------------------------------------
// corte: as 4 câmaras dentro de um cone com a ponta para baixo e para a esquerda do corpo, valvas com cordas e músculos papilares
// ---------------------------------------------------------------------------------------------------
// contorno do corte (pixels do Gray 490): a borda direita do átrio, a borda de baixo descendo até a PONTA, a borda do ventrículo
// esquerdo subindo e o teto entre os átrios, onde nascem os grandes vasos. A ponta foi puxada para baixo e para fora (o corte de
// livro é um cone; a prancha mostra o coração apoiado no diafragma, com a borda de baixo chata).
const FORA_PX = [[226, 300], [210, 318], [202, 345], [198, 375], [201, 408], [212, 440], [234, 466], [268, 488], [308, 505], [350, 518], [390, 528], [422, 533], [442, 526], [454, 508], [460, 480], [460, 448], [455, 416], [444, 386], [428, 358], [410, 336], [388, 318], [362, 306], [334, 304], [306, 306], [280, 300], [252, 296]];
// ramos das artérias pulmonares (anatomia, no traçado: na prancha ficam atrás do arco): saem do alto do tronco, cortados
const RAMOS_PULM = C.ramosPulm;
function corte({ semente = 1 } = {}) {
  const raiz = grupo('coracao-corte');
  const azulC = tons(naPaleta('#4C8BFF')), rosaC = tons(naPaleta('#FF6C85')), creme = tons(naPaleta('#FFF1D0'));
  const musculo = tons(naPaleta('#D93A4E')), endo = tons(naPaleta('#F7B1B4')), arteria = tons(naPaleta('#F4495E'));
  // vasos (atrás da parede): a cava superior desce no teto do átrio direito e a inferior entra por baixo, inclinada (não formam um
  // cano reto só); veias pulmonares no átrio esquerdo; tronco pulmonar saindo do cone do ventrículo direito, com os dois ramos; a
  // aorta saindo da via do ventrículo esquerdo e subindo por trás do tronco até o arco; todos cortados
  const cavaSup = vasoCortado(Hs([[238, 318], [234, 262], [230, 205], [228, 165]]), Hw(36), P.veia, { n: 4 });
  const cavaInf = vasoCortado(Hs([[222, 466], [212, 490], [198, 514]]), Hw(34), P.veia, { n: 4 });
  const veiasPulm = C.veiasPulm.slice(2).map((v) => vasoCortado(Hs(v.eixo), Hw(v.larg), arteria, { n: 4 }));
  const ramosP = [vasoCortado(Hs(RAMOS_PULM[1].eixo), Hw(RAMOS_PULM[1].larg), P.veia, { n: 4 })]; // o direito, atrás da aorta
  const eixoA = [[334, 322], [322, 295], [300, 270], [276, 248], [262, 226], [268, 208], [284, 198], [310, 192], [335, 196], [355, 210], [366, 232], [369, 246]];
  const aorta = vasoCortado(Hs(eixoA), Hw([56, 60, 64, 66, 64, 60, 55, 52, 50, 48, 46, 45]), arteria, { n: 6 });
  const ramos = C.ramos.map((r) => vasoCortado(Hs(r.eixo), Hw(r.larg), arteria, { n: 4 }));
  const TPc = C.troncoPulmonar;
  const tronco = grupo('tronco-pulmonar', [volTubo(Hs(TPc.eixo), Hw(TPc.larg), P.veia, { n: 6, ponta: 'seca' }), vasoCortado(Hs(RAMOS_PULM[0].eixo), Hw(RAMOS_PULM[0].larg), P.veia, { n: 4 }), circulo(Hw(30), P.veia, { ...pos(H(TPc.eixo[TPc.eixo.length - 1])), grad: 'd', forca: 0.4, z: 0.003 })]);
  const vasos = empilhar(grupo('vasos'), [...veiasPulm, cavaInf, ...ramosP, cavaSup, ...ramos, aorta, tronco], 0.004);
  // parede (miocárdio cortado, com fibras) e as cavidades com o endocárdio claro em volta: a parede do ventrículo esquerdo tem
  // ~1 cm e a do direito ~0,35 cm: quase três vezes
  const fib = (ang) => (S, b) => [listras(b.w * 1.6, b.h * 1.6, ang, 0.05, 0.1, tons(musculo.sombra), { op: 0.16, x: b.cx, y: b.cy })];
  const parede = vol(Hs(FORA_PX), musculo, { n: 4, espec: [[H([240, 330])[0], H([240, 330])[1], 0.07, 40]], semente, filhos: fib(-55) });
  const cav = (px, cor, sem, filhos = []) => empilhar(grupo('cavidade'), [ // o endocárdio claro embaixo, o sangue por cima (z explícito)
    vol(inflar(Hs(px), 0.025), endo, { n: 5, semente: sem + 10, rim: false, forca: 0.3, espec: [] }),
    vol(Hs(px), cor, { n: 5, semente: sem, forca: 0.45, filhos, espec: [[...H(centroPx(px, -0.25)), 0.045, 30]] }),
  ], 0.012);
  // átrio direito redondo em cima, com a boca da cava inferior embaixo; ventrículo direito em CRESCENTE, abraçando o septo, com o
  // cone subindo até a valva pulmonar; átrio esquerdo em cima à direita; ventrículo esquerdo em bala até perto da ponta
  const AD = [[228, 318], [214, 338], [208, 365], [208, 392], [210, 420], [214, 446], [222, 462], [232, 456], [238, 438], [254, 428], [268, 412], [270, 385], [266, 358], [256, 336], [244, 322]];
  // (o ventrículo direito não chega à ponta: a ponta é do esquerdo)
  const VD = [[246, 446], [252, 464], [268, 480], [294, 492], [322, 500], [346, 504], [360, 500], [350, 486], [336, 462], [324, 432], [316, 400], [312, 372], [314, 346], [316, 322], [290, 322], [290, 348], [292, 376], [288, 404], [278, 426], [262, 440]];
  const VE = [[346, 362], [372, 352], [400, 354], [422, 368], [436, 392], [440, 424], [434, 456], [422, 484], [408, 508], [396, 516], [380, 512], [372, 496], [364, 470], [356, 440], [350, 410], [346, 385]];
  const VSAE = [[338, 368], [331, 346], [322, 320], [344, 318], [350, 338], [356, 360]]; // via de saída do ventrículo esquerdo, até a valva aórtica
  const AE = [[346, 322], [370, 314], [396, 318], [416, 334], [408, 346], [390, 350], [366, 350], [350, 340]];
  const trab = (pts, cor) => blob(Hs(pts), cor, { grad: 'v', forca: 0.5 }); // trabéculas: lombadas nas paredes dos ventrículos
  const azulT = tons(naPaleta('#2F66E0')), rosaT = tons(naPaleta('#E04C69'));
  const ad = cav(AD, azulC, semente + 1), ae = cav(AE, rosaC, semente + 2);
  const vd = cav(VD, azulC, semente + 3, [trab([[272, 478], [286, 486], [282, 494]], azulT), trab([[316, 492], [328, 488], [336, 496]], azulT)]);
  const ve = cav(VE, rosaC, semente + 4, [trab([[430, 404], [436, 416], [432, 428]], rosaT), trab([[380, 446], [388, 456], [378, 462]], rosaT)]);
  const vsae = vol(Hs(VSAE), rosaC, { n: 4, semente: semente + 5, forca: 0.4, espec: [] });
  // músculos papilares (cones que sobem das paredes) e cordas tendíneas até a borda dos folhetos
  const papilar = (base, ponta, cor) => vol(Hs([[base[0] - 9, base[1]], ponta, [base[0] + 9, base[1]]]), cor, { n: 4, semente: semente + 6, rim: false, forca: 0.4, espec: [] });
  const papVD = papilar([300, 496], [304, 472], azulT), papVE1 = papilar([432, 462], [418, 440], rosaT), papVE2 = papilar([400, 508], [394, 482], rosaT);
  // valvas atrioventriculares: folhetos (aba fina e curva, não dente) presos no anel, abertos para o ventrículo na diástole e
  // fechados na sístole
  const folheto = (lado, comp) => volTubo([[0, 0], [lado * comp * 0.5, -0.025], [lado * comp, 0]], [0.045, 0.03, 0.012], creme, { luz: -1, esp: false, n: 4, op: 0.95 });
  const mk = ([px, py], lado, comp) => { const p = grupo('folheto', [folheto(lado, comp)]); p.position.set(...H([px, py]), 0); return p; };
  const tricE = mk([238, 440], 1, 0.22), tricD = mk([270, 418], -1, 0.22), mitE = mk([354, 352], 1, 0.26), mitD = mk([408, 350], -1, 0.24);
  const corda = (a, b) => tubo(Hs([a, b]), 0.01, creme, { grad: 'liso', n: 2, op: 0.9 });
  const cordas = [corda([304, 472], [258, 462]), corda([304, 472], [280, 452]), corda([418, 440], [400, 384]), corda([394, 482], [380, 386]), corda([418, 440], [406, 382])];
  // valvas semilunares (pulmonar no alto do cone do ventrículo direito, aórtica no alto da via de saída do esquerdo): três cúpulas
  const semil = (px, larg) => { const [x, y] = H(px), w = larg * PXC; const g = grupo('semilunar', [-1, 0, 1].map((k) => volTubo([[x + k * w / 3 - w / 6, y], [x + k * w / 3, y + 0.05], [x + k * w / 3 + w / 6, y]], 0.03, creme, { esp: false, n: 4 }))); return ancora(x, y, [g], 'semilunar'); };
  const semis = [semil([303, 326], 26), semil([333, 322], 22)];
  // sangue: glóbulos que cruzam as câmaras
  const trilhas = [Hs([[236, 340], [236, 380], [246, 422], [270, 456], [306, 482]]), Hs([[378, 330], [384, 362], [394, 400], [400, 440], [402, 480]])];
  const Ls = trilhas.map(comprimentos);
  const globulos = [];
  trilhas.forEach((tr, i) => { for (let k = 0; k < 5; k++) globulos.push({ g: circulo(0.03, tons(i ? naPaleta('#FFD0D8') : naPaleta('#CFE4FF')), { grad: 'r', forca: 0.4, op: 0.9 }), i, k }); });

  const vent = ancora(...H([345, 352]), [empilhar(grupo('v'), [vd, ve, vsae, papVD, papVE1, papVE2, ...cordas], 0.004)], 'ventriculos');
  const atrios = ancora(...H([310, 330]), [empilhar(grupo('a'), [ad, ae], 0.004)], 'atrios');
  const valvas = empilhar(grupo('valvas'), [tricE, tricD, mitE, mitD, ...semis], 0.004);
  empilhar(raiz, [vasos, parede, atrios, vent, valvas, ...globulos.map((o) => o.g)], 0.01);
  raiz.scale.set(K, K, 1);
  const animar = (t) => {
    const { v, a } = fases(t);
    const s = 1 - 0.07 * v;
    vent.scale.set(s, s, 1);
    const sa = 1 - 0.1 * a;
    atrios.scale.set(sa, sa, 1);
    // AV abertas na diástole (apontam para dentro do ventrículo), fechadas na sístole
    const aberta = Math.min(1.1, Math.max(0, 1 - v));
    const angAV = -rad(6 + 62 * aberta);
    tricE.rotation.z = angAV; mitE.rotation.z = angAV;
    tricD.rotation.z = -angAV; mitD.rotation.z = -angAV;
    semis.forEach((m) => m.scale.set(1 + 0.25 * v, 0.4 + 0.9 * v, 1));
    globulos.forEach(({ g, i, k }) => {
      const u = frac(t / BATIMENTO + k / 5 + i * 0.1);
      const p = pontoEm(trilhas[i], Ls[i], u);
      g.position.set(p.x + 0.06 * Math.sin(k * 3 + t * 4), p.y, 0.04);
      g.scale.setScalar(Math.max(0.001, (0.7 + 0.4 * Math.sin(Math.PI * u)) * surgeESome(u, 0.25))); // nasce e some em ~6 quadros: o laço (0,8 s) não teleporta
    });
  };
  animar(0);
  return { raiz, animar };
}
// centro de um polígono em pixels, puxado para cima e para a esquerda (onde fica o brilho úmido); k = quanto puxa
function centroPx(px, k) {
  let x = 0, y = 0;
  px.forEach((p) => { x += p[0]; y += p[1]; });
  x /= px.length; y /= px.length;
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  px.forEach(([a, b]) => { x0 = Math.min(x0, a); x1 = Math.max(x1, a); y0 = Math.min(y0, b); y1 = Math.max(y1, b); });
  return [x + k * (x1 - x0) * 0.6, y + k * (y1 - y0) * 0.6];
}

// ---------------------------------------------------------------------------------------------------
// esquema: a DUPLA CIRCULAÇÃO de livro. O coração (o cone do corte, aumentado) com as 4 câmaras no meio; em cima, os pulmões reais
// com a traqueia e uma rede de capilares que vai do azul ao vermelho (o sangue passa pelos DOIS pulmões e volta oxigenado); embaixo,
// o corpo com a rede que vai do vermelho ao azul. Setas: corpo -> átrio direito -> ventrículo direito -> pulmões -> átrio esquerdo
// -> ventrículo esquerdo -> aorta -> corpo. Uma luz percorre cada seta; as câmaras contraem no ritmo da batida.
// ---------------------------------------------------------------------------------------------------
function esquema({ semente = 1 } = {}) {
  const raiz = grupo('coracao-esquema');
  const azul = tons(naPaleta('#4C8BFF')), verm = tons(naPaleta('#E8364E')), creme = tons(naPaleta('#FFF1D0')), parede = tons(naPaleta('#F2938A'));
  const E = 2.0, Q = (p) => { const [x, y] = H(p); return [x * E, y * E]; }, Qs = (pts) => pts.map(Q);
  const contorno = vol(Qs(FORA_PX), parede, { n: 4, semente, forca: 0.35, espec: [[...Q([240, 330]), 0.12, 40]] });
  const cam = (px, cor, sem) => vol(Qs(px), cor, { n: 4, semente: sem, forca: 0.45, espec: [[...Q(centroPx(px, -0.25)), 0.08, 30]], filhos: (S, b) => [pontos(14, sem + 3, [BRANCO.base, tons(cor).luz], { w: b.w * 0.8, h: b.h * 0.8, x: b.cx, y: b.cy, rMin: 0.025, rMax: 0.06, op: 0.4 })] });
  const AD = cam([[226, 320], [212, 345], [210, 380], [216, 410], [236, 424], [260, 420], [272, 398], [268, 360], [256, 334], [240, 322]], azul, 1);
  const VD = cam([[244, 446], [254, 468], [280, 488], [316, 500], [350, 504], [358, 494], [342, 466], [328, 434], [316, 400], [296, 420], [266, 438]], azul, 3);
  const AE = cam([[350, 322], [376, 316], [402, 322], [414, 338], [404, 352], [378, 356], [356, 348]], verm, 2);
  const VE = cam([[350, 372], [376, 360], [404, 364], [426, 384], [438, 414], [436, 448], [424, 478], [408, 506], [392, 514], [376, 496], [366, 466], [356, 430], [350, 400]], verm, 4);
  const valva = (a, b) => tubo(Qs([a, b]), 0.1, creme, { grad: 'v', n: 2 });
  const valvas = [valva([240, 434], [284, 430]), valva([362, 359], [408, 359])];
  // pulmões em cima: os dois contornos reais (Gray 490), a traqueia com os brônquios e a rede de capilares atravessando os dois
  const PL = 0.0046, topoC = Q([300, 296])[1], L = ([x, y]) => [(x - 297) * PL, topoC + 0.9 + (566 - y) * PL];
  const pulmoes = [TRACADO_490.pulmaoD.contorno, TRACADO_490.pulmaoE.contorno].map((c, i) => vol(c.map(L), P.pulmao, { n: 3, semente: 7 + i, pontilhado: 14, espec: [[...L(i ? [470, 200] : [130, 200]), 0.07, 10]] }));
  const traq = grupo('traqueia', [tubo([L([297, -30]), L([297, 200])], 0.2, P.traqueia, { grad: 'h', n: 3, ponta: 'seca' }), tubo([L([297, 196]), L([262, 262])], 0.13, P.traqueia, { grad: 'liso', n: 3 }), tubo([L([297, 196]), L([340, 258])], 0.12, P.traqueia, { grad: 'liso', n: 3 })]);
  const capilares = (de, ate, n, cA, cB, curva) => { // fios que trocam de cor no meio (o sangue mudando de lado)
    const out = [];
    for (let i = 0; i < n; i++) {
      const k = (i - (n - 1) / 2) * 0.16, m = [(de[0] + ate[0]) / 2, (de[1] + ate[1]) / 2 + curva + k];
      out.push(tubo([de, [(de[0] + m[0]) / 2, (de[1] + m[1]) / 2 + k * 0.6], m], 0.045, cA, { grad: 'liso', n: 4, op: 0.85 }), tubo([m, [(m[0] + ate[0]) / 2, (m[1] + ate[1]) / 2 + k * 0.6], ate], 0.045, cB, { grad: 'liso', n: 4, op: 0.85 }));
    }
    return out;
  };
  const yP = L([300, 420])[1], entraP = [-1.05, yP], saiP = [1.05, yP];
  const redeP = grupo('capilares-pulmao', capilares(entraP, saiP, 4, azul, verm, 0.0));
  // o corpo embaixo: uma pessoa inteira (cabeça, tronco, braços e pernas), com a rede que vai do vermelho (chega pela aorta, à direita)
  // ao azul (sai pelas veias, à esquerda) no tronco
  const yC = Q([300, 540])[1] - 1.5, pele = tons(naPaleta('#FFC9A0'));
  const corpo = grupo('corpo', [
    ...[-1, 1].map((s) => tubo([[s * 0.32, yC - 0.45], [s * 0.36, yC - 0.95], [s * 0.38, yC - 1.4]], [0.3, 0.26, 0.22], pele, { grad: 'h', n: 4 })),
    ...[-1, 1].map((s) => tubo([[s * 0.62, yC + 0.42], [s * 0.82, yC - 0.05], [s * 0.9, yC - 0.5]], [0.22, 0.19, 0.17], pele, { grad: 'h', n: 4 })),
    vol([[-0.62, yC - 0.55], [-0.66, yC + 0.3], [-0.5, yC + 0.55], [0.5, yC + 0.55], [0.66, yC + 0.3], [0.62, yC - 0.55]], pele, { n: 6, semente: 8, forca: 0.4, espec: [] }),
    circulo(0.3, pele, { x: 0, y: yC + 0.9, grad: 'd', forca: 0.4 }),
    ...capilares([0.62, yC], [-0.62, yC], 4, verm, azul, -0.05),
  ]);
  // setas: tubo + núcleo claro + ponta; uma luz percorre (a da aorta passa por cima da que desce dos pulmões, como o arco)
  const ta = Q([334, 322]), tp = Q([303, 322]), ad0p = Q([210, 368]), ae0p = Q([386, 316]);
  const rotas = [
    { pts: [[-0.66, yC + 0.05], [-2.55, yC + 0.3], [-2.75, -0.6], [-2.45, ad0p[1]], [ad0p[0] - 0.08, ad0p[1]]], cor: azul },         // corpo -> átrio direito (cavas)
    { pts: Qs([[242, 388], [272, 456]]), cor: azul },                                                                                  // átrio -> ventrículo direito (tricúspide)
    { pts: [tp, [tp[0] - 0.05, (tp[1] + yP) / 2], [entraP[0] + 0.05, yP - 0.32], [entraP[0] - 0.02, yP - 0.06]], cor: azul },      // ventrículo direito -> pulmões
    { pts: [[saiP[0] + 0.02, yP - 0.06], [saiP[0] + 0.1, yP - 0.4], [ae0p[0] + 0.1, (ae0p[1] + yP) / 2], [ae0p[0], ae0p[1] + 0.06]], cor: verm }, // pulmões -> átrio esquerdo
    { pts: Qs([[385, 340], [402, 430]]), cor: verm },                                                                                  // átrio -> ventrículo esquerdo (mitral)
    { pts: [ta, [ta[0] + 0.05, ta[1] + 0.6], [ta[0] + 0.85, ta[1] + 0.95], [2.35, ta[1] + 0.6], [2.75, -0.6], [2.55, yC + 0.3], [0.68, yC + 0.05]], cor: verm }, // ventrículo esquerdo -> aorta -> corpo
  ].map((r) => ({ ...r, c: amostrar(r.pts, 8, false) }));
  const setas = rotas.map((r) => {
    const t = tubo(r.pts, 0.2, r.cor, { ponta: 'seca', grad: 'liso', n: 6 });
    const [x1, y1] = r.c[r.c.length - 2], [x2, y2] = r.c[r.c.length - 1];
    const a = Math.atan2(y2 - y1, x2 - x1);
    const ponta = poligono([[0, 0.3], [0.45, 0], [0, -0.3]], r.cor, { x: x2 - Math.cos(a) * 0.02, y: y2 - Math.sin(a) * 0.02, rot: (a * 180) / Math.PI, grad: 'liso', z: 0.001 });
    const nucleo = tubo(r.pts, 0.07, tons(r.cor.luz), { ponta: 'seca', grad: 'liso', n: 6, z: 0.002, op: 0.8 });
    return grupo('seta', [t, nucleo, ponta]);
  });
  const ve0 = ancora(...Q([398, 430]), [VE]), vd0 = ancora(...Q([310, 470]), [VD]), ad0 = ancora(...Q([240, 370]), [AD]), ae0 = ancora(...Q([384, 336]), [AE]);
  const luzes = rotas.map(() => grupo('l', [circulo(0.16, tons(naPaleta('#FFFFFF')), { grad: 'liso', op: 0.85 })]));
  const Lr = rotas.map((r) => comprimentos(r.c));
  empilhar(raiz, [contorno, ad0, ae0, vd0, ve0, ...valvas, traq, ...pulmoes, redeP, corpo, ...setas, ...luzes], 0.01);
  raiz.scale.set(K * 0.6, K * 0.6, 1);
  const animar = (t) => {
    const { v, a } = fases(t);
    ve0.scale.setScalar(1 - 0.1 * v); vd0.scale.setScalar(1 - 0.1 * v);
    ad0.scale.setScalar(1 - 0.12 * a); ae0.scale.setScalar(1 - 0.12 * a);
    luzes.forEach((l, i) => {
      const u = frac(t / (BATIMENTO * 2) + i * 0.18);
      const p = pontoEm(rotas[i].c, Lr[i], u);
      l.position.set(p.x, p.y, 0.05);
      l.scale.setScalar(Math.max(0.001, (0.6 + 0.6 * Math.sin(Math.PI * u)) * surgeESome(u)));
    });
    setas.forEach((s, i) => s.scale.setScalar(1 + 0.04 * Math.max(0, fases(t - i * 0.06).v)));
  };
  animar(0);
  return { raiz, animar };
}

export function construirCoracao({ vista = 'externa', semente = 1 } = {}) {
  if (vista === 'corte') return corte({ semente });
  if (vista === 'esquema') return esquema({ semente });
  return externo({ semente });
}
