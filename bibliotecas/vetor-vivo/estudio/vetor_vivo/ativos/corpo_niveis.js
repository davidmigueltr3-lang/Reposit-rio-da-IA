// ESCADA DE NÍVEIS (N5 do plano de câmera do vídeo "gordura no fígado"): cinco degraus subindo da esquerda para a direita, um por estado do
// fígado (saudável, com gordura, inflamado, com cicatriz, cirrótico), com uma bolinha que PULA de degrau em degrau e um carimbo
// (placa SEM LETRA) que estala sobre o degrau onde ela pousa. É interface (HUD) do vídeo, feita no mesmo desenho do fígado. 1 unidade = 1 cm
// como o resto da família `corpo`: a cena escala a escada pela largura (21,4) para caber nas margens.
//
// SEM TEXTO (CONTRATO.md, regra 2): o "NÍVEL n" é escrito pela camada de legenda/placa da cena SOBRE a placa do carimbo (centro e tamanho:
// `CARIMBO` abaixo); a contagem que vale sem texto é o número de pontinhos de cada degrau (1 a 5) e a altura.
//
// CAMADAS (de baixo para cima; cada degrau é um grupo com pivô na base): trilho, trilha tracejada por onde a bolinha pula; por degrau:
//   halo (atrás), corpo APAGADO (azul-violeta escuro, listras, silhueta fantasma do fígado, pontinhos apagados), corpo ACESO (cor do estado
//   do fígado, textura grossa do estado, listras, faixa de luz) e o ÍCONE do fígado naquele estado (o mesmo desenho do item `figado-estados`,
//   miniatura), pontinhos acesos, brilho de varredura, faísca de pouso. Por cima: a bolinha (com sombra no degrau e halo) e o carimbo
//   (uma placa por degrau, cada uma na cor do seu nível, com a ponta sobre a bolinha).
// PIVÔS: degrau na base do degrau (afunda 0,12 ao receber a bolinha); carimbo na PONTA da seta (nasce e estala a partir do degrau).
// MOVIMENTO (tudo função pura de t, laços fechados; períodos: 12 s em todos os modos):
//   o degrau acende por ease.suave quando a bolinha chega (lit = suave(pp - i + 1), pp = posição da bolinha em degraus); o pouso tem
//   ressalto amortecido (carimbo cresce 8% e assenta, degrau afunda, bolinha achata e volta, faísca de 4 pontas por 0,5 s); a bolinha
//   estica no voo (arco de 2,0 cm) e leva uma sombra que encolhe com a altura; halo respira a cada 3 s com atraso de 0,7 rad por degrau;
//   o brilho varre os topos com atraso por degrau; os pontinhos acendem escalonados (0,12 s) depois do degrau; o ícone flutua 0,04 cm.
//   No modo `laco` a bolinha nasce (voltaOut) no degrau 1, pula até o 5, e tudo apaga em 1 s antes de recomeçar (nada teleporta).
// FIEL / ESTILIZADO: as cores e as texturas dos degraus são as do fígado em estados (item `figado-estados`: amarelo com gotas, vermelho com
//   petéquias e vasos, fios brancos, nódulos), e os ícones usam o mesmo contorno da Gray 1224; a escada, a bolinha e o carimbo são
//   desenho de interface, sem referência real. A ordem de gravidade é a das fontes (AASLD 2023): saudável, gordura, inflamação, cicatriz,
//   cirrose. Nada na escada afirma quanto tempo ou quantas pessoas passam de um degrau ao outro (isso é do roteiro).
// MEDIDO (folha 800x400, `folha.mjs --medir 1`): 0 erros, 0 células vazias, 0 cortadas; camadas: nenhum solto sem dono; `indice.mjs`
//   0 erros e 0 avisos; `medir_movimento.mjs --todos 1`: nenhum salto visível nas 5 variantes; laço: quadro em t = 0 e em t = 12 IGUAIS pixel a
//   pixel nas variantes laço e descida (0 pixels com diferença acima de 8). DETALHE: 185 regiões e 37 cores na mediana das 30 células (acima
//   do piso de 170 regiões; ABAIXO do piso de 50 cores, LACUNA declarada); só com os degraus acesos (aceso até 5 e até 3): 202 regiões e 47
//   cores contra o alvo de 208 e 66, ainda 3 cores abaixo do piso. A mediana cai porque a variante apagada e o começo do laço são quadros
//   quase só azul-violeta escuro (o estado apagado é de propósito).
//   ENCAIXE (estudo de encaixe, variante acesa): ok nos 4 fundos e nos humores fofinho e tenso, FRACO nos humores neutro e sério; a variante apagada é
//   escura de propósito e quase some sem halo atrás.
// NÃO COBRE: a peça nos humores sério e neutro na folha (o encaixe diz fraco); o texto "NÍVEL n" (é da cena, não existe aqui); o posicionamento
//   dentro do quadro 9:16 (a faixa de 0,14 a 0,24 da altura do plano de câmera cabe só sem a placa e a bolinha: com elas a peça pede ~21% da altura).
import { naPaleta, tons } from '../kit/cor.js';
import { aleatorio } from '../kit/aleatorio.js';
import { daPeca } from '../kit/camadas.js';
import { ease, lim, entre, squash } from '../kit/anim.js';
import { retangulo, circulo, elipse, poligono, poligonos, grupo, halo } from '../kit/forma.js';
import { recortar, brilho, pontos, estrela4, cabo, esfera } from '../kit/detalhe.js';
import { vol, tubos, pilula, semCaixa, amostrar, escalar, mover } from './corpo_base.js';
import { DIGESTIVO_FORMAS as F } from './corpo_digestivo_formas.js';
import { rede } from './corpo_figado.js';

const N = 5, W = 4.0, G = 0.38, H = [2.4, 3.3, 4.2, 5.1, 6.0];
const cx = (i) => -((N * W + (N - 1) * G) / 2) + W / 2 + i * (W + G);
export const ESCADA_LARGURA = N * W + (N - 1) * G; // 21,4: a cena escala por aqui
export const CARIMBO = { largura: 5.0, altura: 1.5, acimaDoDegrau: [2.65, 2.65, 2.65, 2.65, 2.65] }; // placa onde a cena escreve "NÍVEL n": centro a `acimaDoDegrau` cm do topo do degrau
const PERIODOS = { apagada: 12, laco: 12, ate: 12, piscando: 12, descida: 12 }; // todos 12 s: os movimentos de espera (3, 4 e 6 s, piscar de 2 s) dividem 12 e o laço fecha em qualquer modo

const NIV = [naPaleta('#D4573F'), naPaleta('#F7C873'), naPaleta('#FF4A4A'), naPaleta('#D9B0AC'), naPaleta('#8A3A22')]; // cores dos estados (iguais às do fígado em estados)
const COR_ = {
  apagado: tons(naPaleta('#2B2560')), fantasma: tons(naPaleta('#7A70D8')), pontoOff: tons(naPaleta('#463E96')), pontoOn: tons(naPaleta('#FFF1C9')),
  bola: tons(naPaleta('#FFE08A')), trilho: tons(naPaleta('#2B2560')), trilha: tons(naPaleta('#7C5CFF')), trilhaNucleo: tons(naPaleta('#C9B8FF')),
  sombra: tons(naPaleta('#14122E')), lampada: tons(naPaleta('#5EE6C8')), janela: tons(naPaleta('#1F1655')), faisca: tons(naPaleta('#FFF6D6')),
  gotas: [naPaleta('#FFE9A8'), naPaleta('#FFD883'), naPaleta('#FFF6D6')], petequia: [naPaleta('#7A1220'), naPaleta('#A81F2C')], vaso: tons(naPaleta('#B01E2B')),
  fio: tons(naPaleta('#FFF1E6')), nodulos: [naPaleta('#DC603A'), naPaleta('#C24E2D'), naPaleta('#E87B52')], noduloSombra: naPaleta('#4A1C12'),
  mosaico: [naPaleta('#E07A55'), naPaleta('#8E3428'), naPaleta('#FFB38A')],
};
const HALOS = [naPaleta('#FF8A6A'), naPaleta('#FFD268'), naPaleta('#FF5A5A'), naPaleta('#F2C4BE'), naPaleta('#E0703E')];

const ressalto = (dt) => (dt < 0 ? 0 : Math.exp(-6 * dt) * Math.sin(18 * dt));
// `op` é um MULTIPLICADOR da opacidade de projeto de cada malha (guardada na primeira chamada): a peça traz opacidades diferentes por camada e achatar tudo em `op` as perderia
const poe = (obj, op) => { obj.traverse((o) => { if (o.material) { if (o.userData.op0 === undefined) o.userData.op0 = o.material.opacity; o.material.transparent = true; o.material.opacity = o.userData.op0 * op; o.visible = op > 0.003; } }); };

// retângulo de cantos redondos (polígono) para o contorno de rede(): o corpo do degrau
const RET = (w, h) => [[-w / 2, 0], [w / 2, 0], [w / 2, h], [-w / 2, h]];

// corpo de um degrau (volume em 3 tons, recortado pela silhueta) com `extras` recortados dentro dele
function corpoDegrau(w, h, cor, extras = [], { forcaLuz = 1 } = {}) {
  const t = tons(cor), r = 0.55;
  const base = retangulo(w, h, cor, { raio: r, ancora: [0.5, 0], grad: 'v', forca: 0.6 });
  const sombra = retangulo(w * 0.40, h * 1.4, tons(t.sombra), { x: w * 0.30, y: h / 2, raio: w * 0.2, op: 0.85, z: 0.01 });
  const luz = retangulo(w * 0.10, h * 0.88, tons(t.luz), { x: -(w / 2 - w * 0.12), y: h * 0.5, raio: w * 0.05, op: 0.9 * forcaLuz, z: 0.012 });
  const faixas = poligonos(Array.from({ length: Math.floor(w / 0.62) }, (_, k) => { const x = -w / 2 + 0.4 + k * 0.62; return [[x, 0], [x + 0.12, 0], [x + 0.12, h], [x, h]]; }), tons(t.luz), { grad: 'liso', op: 0.07 * forcaLuz, z: 0.006 });
  const lip = retangulo(w * 0.9, 0.34, tons(t.luz), { y: h - 0.42, raio: 0.17, op: 0.75 * forcaLuz, z: 0.02 });
  const lipSombra = retangulo(w * 0.9, 0.12, tons(t.sombra), { y: h - 0.7, raio: 0.06, op: 0.35, z: 0.018 });
  const g = recortar(base, [faixas, ...extras, sombra, luz, lipSombra, lip]);
  semCaixa(g);
  return g;
}

// textura grossa do estado, dentro do corpo do degrau (coordenadas do corpo: x de -w/2 a w/2, y de 0 a h)
function texturaDo(i, w, h, semente) {
  const area = { w: w * 0.96, h: h * 0.7, x: 0, y: h * 0.38 }, poly = RET(w * 0.96, h * 0.8);
  const P = (n, sem, cores, rMin, rMax, op) => daPeca(pontos(n, sem, cores, { ...area, rMin, rMax, op, z: 0.03 }));
  if (i === 0) return [P(70, semente + 1, COR_.mosaico, 0.06, 0.16, 0.22), brilho(0.8, { x: -0.7, y: h - 1.0, rot: 15, op: 0.5 })];
  if (i === 1) return [P(46, semente + 2, COR_.gotas, 0.14, 0.34, 0.88), brilho(0.9, { x: 0.5, y: h * 0.45, rot: 28, op: 0.7 })];
  if (i === 2) return [P(40, semente + 3, COR_.petequia, 0.1, 0.22, 0.85), tubos(rede(poly, semente + 4, 16, 1.6, 2), 0.07, COR_.vaso, { op: 0.75, z: 0.035 })];
  if (i === 3) return [tubos(rede(poly, semente + 5, 14, 1.6, 2), 0.075, COR_.fio, { op: 0.9, z: 0.035 }), tubos(rede(poly, semente + 6, 30, 0.85, 2), 0.04, COR_.fio, { op: 0.5, z: 0.032 })];
  return [P(110, semente + 7, [COR_.noduloSombra], 0.16, 0.3, 0.55), P(110, semente + 7, COR_.nodulos, 0.13, 0.25, 1), P(110, semente + 7, [naPaleta('#FFC2A0')], 0.04, 0.08, 0.6)];
}

// ícone do fígado naquele estado (miniatura do `figado-estados`): contorno da Gray 1224 com a textura do estado
function iconeFigado(i, semente) {
  const filhos = (S, b) => {
    const area = { w: b.w, h: b.h, x: b.cx, y: b.cy };
    if (i === 1) return [pontos(70, semente + 11, COR_.gotas, { ...area, rMin: 0.5, rMax: 1.1, op: 0.9 }), brilho(2.2, { x: -6, y: 8, rot: 28, op: 0.8 })];
    if (i === 2) return [pontos(60, semente + 13, COR_.petequia, { ...area, rMin: 0.45, rMax: 0.9, op: 0.9 })];
    if (i === 3) return [tubos(rede(S, semente + 21, 14, 5.2, 2), 0.7, COR_.fio, { op: 0.95 })];
    if (i === 4) return [pontos(150, semente + 41, [COR_.noduloSombra], { ...area, rMin: 0.8, rMax: 1.4, op: 0.6 }), pontos(150, semente + 41, COR_.nodulos, { ...area, rMin: 0.6, rMax: 1.1, op: 1 })];
    return [];
  };
  const cores = [tons(naPaleta('#B24B34')), tons(naPaleta('#E9B866')), tons(naPaleta('#E8403C')), tons(naPaleta('#B88A86')), tons(naPaleta('#6B2D1B'))];
  const g = vol(F.figado, cores[i], { z: 0, semente: semente + 3, veias: i === 0 ? 3 : 0, passo: 0.035, forca: 0.85, filhos });
  return g;
}

export function construirEscada({ modo = 'laco', nivel = 3, de = 2, para = 1, semente = 5, trilha = true, sem = [] } = {}) {
  const periodo = PERIODOS[modo] || 12;
  const raiz = grupo('escada-de-niveis');
  const D = []; // por degrau: { g, apagado, aceso, icone, pontosOn[], halo, varre, faisca, selo }

  // trilho e trilha (por onde a bolinha pula)
  const trilho = pilula(ESCADA_LARGURA + 1.2, 0.5, COR_.trilho, { y: -0.34, grad: 'v', forca: 0.4 });
  const trilhoLuz = pilula(ESCADA_LARGURA + 0.6, 0.12, tons(naPaleta('#6A62B8')), { y: -0.2, z: 0.01, op: 0.6 });
  const marcas = poligonos(Array.from({ length: 21 }, (_, k) => { const x = -ESCADA_LARGURA / 2 + 0.2 + k * ((ESCADA_LARGURA - 0.4) / 20); return [[x - 0.04, -0.46], [x + 0.04, -0.46], [x + 0.04, -0.3], [x - 0.04, -0.3]]; }), tons(naPaleta('#9C8CFF')), { grad: 'liso', op: 0.55, z: 0.02 });
  raiz.add(trilho, trilhoLuz, marcas);
  if (trilha) raiz.add(cabo(H.map((h, i) => [cx(i), h + 0.62]), 0.16, COR_.trilha, COR_.trilhaNucleo, { tracejado: [0.3, 0.26], z: -0.02 }));

  for (let i = 0; i < N; i++) {
    const g = grupo(`degrau-${i + 1}`, [], { x: cx(i) });
    const h = H[i], cor = NIV[i];
    const aura = daPeca(halo(3.2, HALOS[i], 0.6, { y: h * 0.62, z: -0.05 }));
    const apagado = corpoDegrau(W, h, COR_.apagado, [poligono(mover(escalar(amostrar(F.figado, 6, true), 0.075), 0, h - 1.35 - 0.075 * 8), COR_.fantasma, { grad: 'liso', op: 0.22, z: 0.05 })], { forcaLuz: 0.35 });
    const soquete = pilula((i + 1) * 0.62 + 0.2, 0.42, COR_.sombra, { y: 0.4, grad: 'liso', op: 0.45, z: 0.05 });
    const rebites = [circulo(0.1, tons(tons(cor).luz), { x: -(W / 2 - 0.42), y: h - 0.25, z: 0.045, op: 0.9 }), circulo(0.15, COR_.lampada, { grad: 'r', forca: 0.6, x: W / 2 - 0.45, y: h - 0.25, z: 0.045 }), circulo(0.05, tons(naPaleta('#FFFFFF')), { x: W / 2 - 0.5, y: h - 0.2, z: 0.05, op: 0.9 })];
    const janela = [retangulo(2.75, 1.62, COR_.janela, { y: h - 1.35, raio: 0.5, op: 0.6, z: 0.07 }), retangulo(2.75, 0.1, tons(naPaleta('#9C8CFF')), { y: h - 1.35 - 0.76, raio: 0.05, op: 0.35, z: 0.075 })];
    const aceso = corpoDegrau(W, h, tons(cor), [...texturaDo(i, W, h, semente + i * 17), ...janela, soquete, ...rebites]);
    const ico = iconeFigado(i, semente + i * 9);
    const ib = ico.userData.caixa, esc = 0.075;
    const icone = grupo('icone', [ico], { x: -esc * ib.cx, y: h - 1.35 - esc * ib.cy, z: 0.4 });
    ico.scale.set(esc, esc, 1);
    ico.position.set(0, 0, 0);
    icone.position.set(-esc * ib.cx, h - 1.35 - esc * ib.cy, 0.4);
    // pontinhos: (i + 1) por degrau, em fileira centrada no pé do degrau
    const off = [], on = [];
    for (let j = 0; j <= i; j++) {
      const x = (j - i / 2) * 0.62, y = 0.4;
      off.push(circulo(0.17, COR_.pontoOff, { x, y, z: 0.12, op: 1, proprio: true }));
      const p = grupo('ponto', [circulo(0.19, COR_.pontoOn, { grad: 'r', forca: 0.5, proprio: true }), circulo(0.06, tons(naPaleta('#FFFFFF')), { x: -0.06, y: 0.07, z: 0.01, proprio: true })], { x, y, z: 0.6 });
      on.push(p);
    }
    const varre = retangulo(W * 0.78, 0.2, tons(naPaleta('#FFFFFF')), { y: h - 0.42, raio: 0.1, z: 0.7, op: 0.5, proprio: true });
    const faisca = estrela4(0.62, COR_.faisca, { x: W / 2 - 0.35, y: h - 0.2, z: 0.8 });
    aceso.position.z = 0.2; // o corpo aceso fica ACIMA do apagado em z (com os dois em z 0 as peças de um atravessavam as do outro na hora de apagar)
    g.add(aura, apagado, aceso, icone, ...off, ...on, varre, faisca);
    // carimbo: a placa SEM LETRA na cor do nível, com a ponta da seta no pé do grupo
    const pc = tons(cor), pw = CARIMBO.largura, ph = CARIMBO.altura;
    const selo = grupo('carimbo', [
      poligono([[-0.35, 0.45], [0.35, 0.45], [0, 0]], pc, { grad: 'liso', z: 0.01 }),
      retangulo(pw, ph, pc, { y: 0.45 + ph / 2 - 0.05, raio: ph * 0.4, grad: 'v', forca: 0.5, z: 0.02 }),
      retangulo(pw - 0.34, ph - 0.34, tons(pc.luz), { y: 0.45 + ph / 2 - 0.05, raio: ph * 0.3, grad: 'liso', op: 0.28, z: 0.03 }),
      retangulo(pw * 0.9, 0.1, tons(pc.sombra), { y: 0.45 + 0.17, raio: 0.05, grad: 'liso', op: 0.5, z: 0.025 }),
      brilho(0.5, { x: -pw / 2 + 0.7, y: 0.45 + ph - 0.38, rot: 8, op: 0.8 }),
    ], { x: cx(i), y: H[i] + 1.5, z: 0.5 });
    D.push({ g, aura, apagado, aceso, icone, off, on, varre, faisca, selo });
    raiz.add(g, selo);
  }

  // bolinha, com sombra no degrau e halo
  const bolaCorpo = esfera(0.6, COR_.bola);
  const bolaHalo = daPeca(halo(1.7, naPaleta('#FFE08A'), 0.6, { z: -0.02 }));
  const bola = grupo('bolinha', [bolaHalo, bolaCorpo], { z: 0.6 });
  const sombra = elipse(0.55, 0.14, COR_.sombra, { grad: 'liso', op: 0.4, proprio: true, z: 0.3 });
  raiz.add(sombra, bola);

  // caminho da bolinha: lista de [t0, t1, de, para] (pulos), com a bolinha parada no `para` entre um pulo e outro; pousos: [t, degrau]
  const CAM = {
    laco: { segs: [[2.0, 2.55, 0, 1], [4.0, 4.55, 1, 2], [6.0, 6.55, 2, 3], [8.0, 8.55, 3, 4]], pousos: [[0.9, 0], [2.55, 1], [4.55, 2], [6.55, 3], [8.55, 4]], inicio: 0 },
    ate: { segs: [], pousos: [], inicio: nivel - 1 },
    apagada: { segs: [], pousos: [], inicio: 0 },
    piscando: { segs: [], pousos: [], inicio: 3 },
    descida: { segs: [[2.0, 2.7, de, para], [8.0, 8.7, para, de]], pousos: [[2.7, para], [8.7, de]], inicio: de },
  }[modo] || { segs: [], pousos: [], inicio: 0 };

  // rastro da bolinha: 4 pontos que seguem o caminho com atraso (aparecem só no voo)
  const rastro = [0, 1, 2, 3].map((k) => circulo(0.3 - 0.055 * k, COR_.bola, { grad: 'r', forca: 0.4, op: 0.55 - 0.1 * k, proprio: true, z: 0.55 }));
  raiz.add(...rastro);

  const norm = (t0) => ((t0 % periodo) + periodo) % periodo;
  // posição da bolinha em degraus (pp) e fase do pulo (voo: 0 no chão, 1 no ápice)
  const caminhoEm = (t) => {
    let pp = CAM.inicio, voo = 0;
    for (const [a, b, d0, d1] of CAM.segs) {
      if (t >= b) { pp = d1; continue; }
      if (t >= a) { const u = (t - a) / (b - a); pp = d0 + (d1 - d0) * ease.inOut(u); voo = Math.sin(Math.PI * u); }
      break;
    }
    return { pp, voo };
  };
  // presença da bolinha e do carimbo (m) e quanto os degraus acendem (lig): por modo
  const presencaEm = (t) => {
    if (modo === 'laco') return { m: ease.voltaOut(entre(t, 0.4, 0.9, ease.linear)) * (1 - entre(t, 10.6, 11.2, ease.in)), lig: entre(t, 0.5, 1.0, ease.suave) * (1 - entre(t, 10.6, 11.6, ease.suave)) };
    if (modo === 'apagada') return { m: 0, lig: 0 };
    if (modo === 'piscando') return { m: 0, lig: 0.75 + 0.25 * Math.cos(Math.PI * t) };
    return { m: 1, lig: 1 };
  };
  // tempo desde o último pouso (para o ressalto); i = só pousos naquele degrau, sem i = qualquer pouso
  const desdePouso = (t, i) => { let dt = 99; for (const [tp, d] of CAM.pousos) if (i === undefined || d === i) { const x = t - tp; if (x >= 0 && x < dt) dt = x; else if (x < 0 && x + periodo < dt) dt = x + periodo; } return dt; };
  // bolinha: entre os topos dos degraus, com arco no pulo, estica no voo e achata no pouso
  const bolaEm = (t) => {
    const { pp, voo } = caminhoEm(t), { m } = presencaEm(t);
    const i0 = Math.max(0, Math.min(N - 2, Math.floor(pp))), fr = pp - i0;
    const x = cx(i0) + (cx(i0 + 1) - cx(i0)) * fr, ytopo = H[i0] + (H[i0 + 1] - H[i0]) * fr, dtp = desdePouso(t);
    const k = voo > 0.001 ? 0.2 * voo : -0.22 * (dtp < 0.24 ? Math.sin((Math.PI * dtp) / 0.24) : 0) * Math.exp(-3 * dtp);
    const [sx, sy] = squash(k);
    const respira = modo === 'ate' || modo === 'descida' ? 0.04 * Math.sin((2 * Math.PI * t) / 3) : 0;
    return { x, ytopo, y: ytopo + 0.6 * sy + 2.0 * voo + respira, sx, sy, voo, m, pp };
  };

  const animar = (t0) => {
    const t = norm(t0);
    const { pp } = caminhoEm(t), { m, lig } = presencaEm(t);
    D.forEach((d, i) => {
      const dt = desdePouso(t, i);
      const lit = ease.suave(lim(pp - i + 1)) * lig;
      const idle = 0.55 + 0.2 * Math.sin((2 * Math.PI * t) / 3 + 0.7 * i);
      poe(d.aura, lit * idle);
      poe(d.aceso, lit);
      poe(d.icone, lit);
      d.apagado.visible = lit < 0.995;
      d.on.forEach((p, j) => poe(p, ease.suave(lim(lit * 1.5 - j * 0.12))));
      d.off.forEach((p, j) => poe(p, 1 - ease.suave(lim(lit * 1.5 - j * 0.12)) * 0.85));
      const varr = Math.max(0, Math.sin((2 * Math.PI * (t / 6 - i * 0.12))));
      poe(d.varre, varr * (0.35 + 0.65 * lit));
      const f = dt < 0.5 ? Math.sin((Math.PI * dt) / 0.5) : 0;
      d.faisca.scale.set(f, f, 1); d.faisca.rotation.z = t * 1.6 + i; d.faisca.visible = f > 0.01;
      d.g.position.y = -0.12 * (dt < 0.2 ? Math.sin((Math.PI * dt) / 0.2) : 0) * Math.exp(-3 * dt) - 0.04 * lit * (0.5 + 0.5 * Math.sin((2 * Math.PI * t) / 4 + i));
      d.icone.position.y = H[i] - 1.35 - 0.075 * d.icone.children[0].userData.caixa.cy + 0.04 * Math.sin((2 * Math.PI * t) / 6 + i);
      const sc = ease.suave(lim(1 - Math.abs(pp - i) * 4)) * (1 + 0.08 * ressalto(dt)) * m;
      d.selo.scale.set(sc, sc, 1);
      d.selo.visible = sc > 0.004;
      d.selo.position.y = H[i] + 1.5 + (modo === 'ate' ? 0.1 * Math.sin((2 * Math.PI * t) / 3) : 0);
    });
    const b = bolaEm(t);
    bola.position.set(b.x, b.y, 0.6);
    bola.scale.set(b.sx * b.m, b.sy * b.m, 1); bola.visible = b.m > 0.004;
    poe(bolaHalo, 0.6 + 0.4 * b.voo);
    sombra.position.set(b.x, b.ytopo + 0.04, 0.3);
    sombra.scale.set((1 - 0.45 * b.voo) * b.m, b.m, 1);
    poe(sombra, b.m * (1 - 0.5 * b.voo));
    rastro.forEach((r, k) => { const q = bolaEm(norm(t - 0.05 * (k + 1))), v = ease.suave(lim(q.voo / 0.85)) * q.m; r.position.set(q.x, q.y, 0.55); r.scale.set(v, v, 1); r.visible = v > 0.01; });
  };
  const animarTudo = (t0) => { animar(t0); D.forEach((d) => { for (const k of sem) if (d[k]) (Array.isArray(d[k]) ? d[k] : [d[k]]).forEach((o) => { o.visible = false; }); }); }; // `sem`: nomes de camadas a esconder (diagnóstico)
  animarTudo(0);
  return { raiz, animar: animarTudo };
}

export const ESCADA_DE_NIVEIS = {
  descricao: 'Escada de cinco níveis (HUD do vídeo do fígado): um degrau por estado do fígado (saudável, gordura, inflamado, cicatriz, cirrótico), cada um na cor e na textura do estado e com o ícone do fígado naquele estado e pontinhos de 1 a 5; uma bolinha pula de degrau em degrau e o carimbo (placa sem letra, a cena escreve NÍVEL n em cima) estala onde ela pousa. Variantes: aceso até o nível 3, apagada, laço 1 a 5 (12 s), piscando com o 5º apagado e a descida de um degrau.',
  criar: construirEscada,
  variantes: [{ modo: 'ate', nivel: 3 }, { modo: 'apagada' }, { modo: 'laco' }, { modo: 'piscando' }, { modo: 'descida', de: 2, para: 1 }], // a 1ª é a que o estudo de encaixe mede: acesa, não a apagada (escura de propósito)
  quadros: [0.6, 2.9, 5.1, 7.4, 9.3, 11.1],
  fundo: 'violeta',
  celula: [800, 400],
  enquadrar: [-11.9, -1.0, 11.9, 10.2],
};
