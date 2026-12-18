// BALANÇA DE BANHEIRO (N8 do plano de câmera do vídeo "gordura no fígado", planos p30 e p31): balança de mostrador, vista de frente e um pouco
// de cima, para o Nico subir e o ponteiro mostrar a perda de peso. 1 unidade = 1 m (a escala do corpo inteiro e dos personagens): 0,42 de
// largura. O Nico (origem nos pés, olha para +x) fica de pé no centro do tampo: `BALANCA.pisa` dá o x e o y do chão dele.
//
// SEM TEXTO e SEM NÚMERO (CONTRATO.md, regra 2): o mostrador é só traços e ponteiro. O traço grande de cima vale 100% do peso de partida e cada
// traço pequeno vale 5% desse peso (mostrador calibrado para o Nico, ESTILIZADO: a balança real marca quilos): perder 5% do peso é o ponteiro
// andar EXATAMENTE um traço para trás, que é o que o p31 mostra. O texto "-5% DO PESO" é da camada de legenda da cena.
//
// CAMADAS (de baixo para cima; tudo no mesmo conjunto, que afunda um pouco com a carga): sombra de chão, pés de borracha, frente em 3 tons, tampo
//   (face de cima em trapézio, com vidro, faixa de luz e duas áreas antiderrapantes pontilhadas), mostrador (aro, face, 41 traços, marca vermelha
//   dos 100%, arco do 5%, ponteiro com contrapeso e cubo, vidro com reflexo), botão da tara e lâmpada de carga. Pivôs: o conjunto afunda em torno da
//   base; o ponteiro gira em torno do centro do mostrador.
// MOVIMENTO (tudo função pura de t, laços fechados em 12 s; a espera dura 3 s):
//   vazia: o ponteiro treme 0,08 traço a cada 3 s e um reflexo varre o tampo (6 s);
//   sobe: o Nico pisa em 1,5 s (a balança afunda 4% em 0,35 s com ease), o ponteiro sai do zero com atraso de 0,15 s, passa dos 100% e assenta
//   (mola de 9 rad/s), a lâmpada acende; a descida em 9,5 s devolve o ponteiro a zero em 1,1 s;
//   cinco: já com carga, o ponteiro recua um traço em 2,0 s com mola, o arco de 5% aparece entre os dois traços e a marca vermelha fica no 100%
//     como fantasma; volta ao 100% em 9,0 s para fechar o laço;
//   perde: a sequência inteira (sobe, perde 5% em 5,0 s, desce).
// FIEL / ESTILIZADO: fiel ao fato de que a balança de mostrador marca o peso pelo ângulo de um ponteiro que passa do ponto e assenta; estilizado: o
//   mostrador sem números, calibrado em % do peso do Nico, o tamanho (balança real tem ~0,30 a 0,45 m) e a cor.
// MEDIDO (folha 640x400, `folha.mjs --medir 1`): 0 erros, 0 células vazias, 0 cortadas; `indice.mjs` 0 erros e 0 avisos; camadas: nenhum solto sem
//   dono; `medir_movimento.mjs --todos 1`: nenhum salto visível nas 4 variantes; laço: quadro em t = 0 e em t = 12 IGUAIS pixel a pixel nas 4 variantes. DETALHE:
//   184 regiões (acima do piso de 170) e 32 cores (ABAIXO do piso de 50: a peça é de um azul claro só, com o coral da faixa, o verde-água do aro e o amarelo do
//   arco como acentos: LACUNA declarada). Mostrador conferido a 1600 px: o ponteiro de `cinco` fica exatamente um traço antes da marca dos 100%, com o arco
//   amarelo entre os dois. ENCAIXE (estudo de encaixe): `ok` nos fundos noite, violeta e dia e nos 4 humores, SOME no fundo claro (peça azul clara). LACUNAS: o Nico em cima não foi composto (BALANCA.pisa é a posição prevista, não conferida na cena); os humores sério e tenso
//   não foram vistos fora da folha.
import { naPaleta, tons } from '../kit/cor.js';
import { daPeca } from '../kit/camadas.js';
import { ease, lim, entre, mola } from '../kit/anim.js';
import { retangulo, circulo, elipse, poligono, poligonos, grupo, halo, anel, rad } from '../kit/forma.js';
import { recortar, brilho, pontos, sombraDeChao } from '../kit/detalhe.js';
import { semCaixa } from './corpo_base.js';

const W = 0.42, WB = 0.37, PE = 0.012, HF = 0.06, TOPO = 0.062; // largura da frente, largura do fundo, altura do pé, altura da frente, profundidade (altura do tampo na tela)
const DIAL = { x: 0, y: PE + HF / 2 };
const PERIODO = 12;
export const BALANCA = { largura: W, altura: PE + HF + TOPO, pisa: { x: 0, y: PE + HF + TOPO * 0.42 } }; // onde o Nico pisa

const COR_ = {
  frente: tons(naPaleta('#D5E3FA')), topo: tons(naPaleta('#EEF4FF')), pe: tons(naPaleta('#2B2560')), pad: tons(naPaleta('#B7C9EE')), vidro: tons(naPaleta('#FFFFFF')),
  bisel: tons(naPaleta('#3A3380')), face: tons(naPaleta('#FFF8EC')), traco: tons(naPaleta('#2B2560')), marca: tons(naPaleta('#FF4A4A')), arco: tons(naPaleta('#FFC83D')),
  ponteiro: tons(naPaleta('#E8403C')), cubo: tons(naPaleta('#2B2560')), botao: tons(naPaleta('#7C5CFF')), led: tons(naPaleta('#5EE6C8')),
  pads: [naPaleta('#9FB4E0'), naPaleta('#FFFFFF')], pegada: tons(naPaleta('#7F97CF')), rasgo: tons(naPaleta('#A9BCE8')), faixa: tons(naPaleta('#FF8672')),
};
const poe = (obj, op) => { obj.traverse((o) => { if (o.material) { if (o.userData.op0 === undefined) o.userData.op0 = o.material.opacity; o.material.transparent = true; o.material.opacity = o.userData.op0 * op; o.visible = op > 0.003; } }); };
const proprios = (obj) => { obj.traverse((o) => { if (o.material) o.material = o.material.clone(); }); return obj; }; // clone antes de animar opacidade (ver corpo_celulas.js)

// polígono convexo com os cantos arredondados (r = distância ao longo das arestas)
export function arredondar(pts, r, passos = 5) {
  const n = pts.length, out = [];
  for (let i = 0; i < n; i++) {
    const p = pts[(i - 1 + n) % n], v = pts[i], q = pts[(i + 1) % n];
    const dp = Math.hypot(p[0] - v[0], p[1] - v[1]), dq = Math.hypot(q[0] - v[0], q[1] - v[1]), kp = Math.min(r, dp / 2) / dp, kq = Math.min(r, dq / 2) / dq;
    const a = [v[0] + (p[0] - v[0]) * kp, v[1] + (p[1] - v[1]) * kp], b = [v[0] + (q[0] - v[0]) * kq, v[1] + (q[1] - v[1]) * kq];
    for (let s = 0; s <= passos; s++) { const u = s / passos, w = 1 - u; out.push([w * w * a[0] + 2 * w * u * v[0] + u * u * b[0], w * w * a[1] + 2 * w * u * v[1] + u * u * b[1]]); }
  }
  return out;
}

const TICKS = 41, GRAUS_TRACO = 6.75; // 135 graus (zero, embaixo à esquerda) até -135 (embaixo à direita); o traço 20 aponta para cima
const anguloDe = (k) => 135 - k * GRAUS_TRACO;

export function construirBalanca({ modo = 'perde', semente = 11 } = {}) {
  const raiz = grupo('balanca-de-banheiro');
  const sombra = daPeca(sombraDeChao(W * 1.1, 0.32, { y: -0.004, z: -0.3 })); // z atrás do conjunto: com z 0 o elipse translúcido desenhava por cima da frente
  const conjunto = grupo('conjunto');

  // pés de borracha (dois visíveis) e frente em 3 tons
  const pes = [-1, 1].map((k) => recortar(retangulo(0.05, PE + 0.004, COR_.pe, { x: k * (W / 2 - 0.05), y: PE / 2 + 0.002, raio: 0.006, grad: 'v', forca: 0.4 }), [retangulo(0.05, 0.003, tons(COR_.pe.luz), { x: k * (W / 2 - 0.05), y: PE - 0.001, z: 0.01, op: 0.6 })]));
  const t = COR_.frente;
  const frente = recortar(retangulo(W, HF, t, { y: PE + HF / 2, raio: 0.012, grad: 'v', forca: 0.65 }), [
    retangulo(W * 0.38, HF * 1.3, tons(t.sombra), { x: W * 0.32, y: PE + HF / 2, raio: 0.04, op: 0.6, z: 0.01 }),
    retangulo(0.012, HF * 0.82, tons(t.luz), { x: -(W / 2 - 0.02), y: PE + HF / 2, raio: 0.006, op: 0.95, z: 0.012 }),
    retangulo(W * 0.96, 0.004, tons(t.luz), { y: PE + HF - 0.006, raio: 0.002, op: 0.9, z: 0.014 }),
    retangulo(W * 0.96, 0.003, tons(t.sombra), { y: PE + 0.006, raio: 0.0015, op: 0.5, z: 0.014 }),
    retangulo(W * 0.9, 0.0075, COR_.faixa, { y: PE + 0.0145, raio: 0.0035, grad: 'h', forca: 0.5, z: 0.018 }),
    retangulo(W * 0.9, 0.002, tons(COR_.faixa.luz), { y: PE + 0.0165, raio: 0.001, op: 0.8, z: 0.02 }),
    poligonos([-1, 1].flatMap((k) => Array.from({ length: 6 }, (_, j) => { const x = k * (0.075 + j * 0.0105); return [[x - 0.0035, DIAL.y - 0.011], [x + 0.0035, DIAL.y - 0.011], [x + 0.0035, DIAL.y + 0.011], [x - 0.0035, DIAL.y + 0.011]]; })), COR_.rasgo, { grad: 'liso', op: 0.55, z: 0.016 }),
  ]);
  semCaixa(frente);
  // tampo: face de cima em trapézio (frente larga, fundo estreito), com vidro e áreas antiderrapantes
  const yF = PE + HF, yB = yF + TOPO;
  const topoPts = arredondar([[-W / 2, yF], [W / 2, yF], [WB / 2, yB], [-WB / 2, yB]], 0.02);
  const pads = [-1, 1].map((k, i) => {
    const cx = k * 0.085, cy = yF + TOPO * 0.5;
    return daPeca(pontos(46, semente + i, COR_.pads, { w: 0.1, h: TOPO * 0.55, x: cx, y: cy, rMin: 0.0014, rMax: 0.0026, op: 0.9, z: 0.02 }));
  });
  const padBase = [-1, 1].map((k) => retangulo(0.115, TOPO * 0.62, COR_.pad, { x: k * 0.085, y: yF + TOPO * 0.5, raio: 0.016, op: 0.8, z: 0.012 }));
  const solas = [-1, 1].flatMap((k) => { const cx = k * 0.085, cy = yF + TOPO * 0.5; return [elipse(0.017, 0.0125, COR_.pegada, { x: cx, y: cy - 0.004, op: 0.55, z: 0.016 }), ...[-1.5, -0.5, 0.5, 1.5].map((j) => circulo(0.0036, COR_.pegada, { x: cx + j * 0.0075 * k, y: cy + 0.0125, op: 0.55, z: 0.016 }))]; });
  const rebites = [[-0.19, yF + 0.012], [0.19, yF + 0.012], [-0.165, yB - 0.012], [0.165, yB - 0.012]].map(([x, y]) => circulo(0.0032, tons(naPaleta('#9FB4E0')), { x, y, z: 0.04, op: 0.9 }));
  const topo = recortar(poligono(topoPts, COR_.topo, { grad: 'v', forca: 0.55 }), [
    ...padBase, ...solas, ...pads, ...rebites,
    poligono(arredondar([[-0.16, yF + 0.004], [-0.05, yF + 0.004], [0.0, yB - 0.004], [-0.11, yB - 0.004]], 0.004), COR_.vidro, { grad: 'liso', op: 0.28, z: 0.03 }),
    retangulo(W * 0.96, 0.004, tons(COR_.topo.luz), { y: yF - 0.002, op: 0.95, z: 0.035 }),
    retangulo(WB * 0.92, 0.004, tons(COR_.topo.sombra), { y: yB - 0.005, op: 0.5, z: 0.035 }),
  ]);
  semCaixa(topo);

  // mostrador: aro, face, 41 traços, marca dos 100%, arco do 5%, ponteiro, cubo e vidro
  const mostrador = grupo('mostrador', [], { x: DIAL.x, y: DIAL.y, z: 0.2 });
  const aro = recortar(circulo(0.0295, COR_.bisel, { grad: 'r', forca: 0.5 }), [anel(0.0255, 0.0262, COR_.led, { z: 0.012, op: 0.9 }), circulo(0.0262, COR_.face, { grad: 'r', forca: 0.4, z: 0.01 }), circulo(0.0272, tons(COR_.bisel.luz), { x: -0.0012, y: 0.0012, op: 0.5, z: 0.005 })]);
  semCaixa(aro);
  const tracos = [], longos = [];
  for (let k = 0; k < TICKS; k++) {
    const a = rad(anguloDe(k)), dx = -Math.sin(a), dy = Math.cos(a), r1 = 0.0245, r0 = k % 5 === 0 ? 0.0198 : 0.0216, hw = k % 5 === 0 ? 0.00075 : 0.0005;
    const quad = [[dx * r0 - dy * hw, dy * r0 + dx * hw], [dx * r1 - dy * hw, dy * r1 + dx * hw], [dx * r1 + dy * hw, dy * r1 - dx * hw], [dx * r0 + dy * hw, dy * r0 - dx * hw]];
    (k === 20 ? longos : tracos).push(quad);
  }
  const marcas = poligonos(tracos, COR_.traco, { grad: 'liso', z: 0.02 });
  // marca dos 100% (traço 20, vermelho, mais grosso) e arco entre os traços 19 e 20 (5%)
  const marca100 = proprios(poligonos(longos.map((q) => q.map(([x, y]) => [x * 1.0, y * 1.0])), COR_.marca, { grad: 'liso', z: 0.025 }));
  const arcoPts = [];
  const a19 = anguloDe(19), a20 = anguloDe(20);
  for (let s = 0; s <= 8; s++) { const a = rad(a20 + (a19 - a20) * (s / 8)); arcoPts.push([-Math.sin(a) * 0.0254, Math.cos(a) * 0.0254]); }
  for (let s = 8; s >= 0; s--) { const a = rad(a20 + (a19 - a20) * (s / 8)); arcoPts.push([-Math.sin(a) * 0.0176, Math.cos(a) * 0.0176]); }
  const arco5 = proprios(poligono(arcoPts, COR_.arco, { grad: 'liso', z: 0.015 }));
  const ponteiro = grupo('ponteiro', [
    poligono([[-0.0011, -0.0055], [0.0011, -0.0055], [0.0007, 0.0222], [0, 0.0235], [-0.0007, 0.0222]], COR_.ponteiro, { grad: 'h', forca: 0.5, z: 0 }),
    poligono([[-0.0014, -0.0055], [0.0014, -0.0055], [0.0013, -0.0105], [-0.0013, -0.0105]], COR_.ponteiro, { grad: 'liso', z: 0.001 }),
    retangulo(0.0004, 0.0168, tons(COR_.ponteiro.luz), { x: -0.0004, y: 0.0098, z: 0.002, op: 0.9 }),
  ], { z: 0.05 });
  const cubo = grupo('cubo', [circulo(0.0036, COR_.cubo, { grad: 'r', forca: 0.5, z: 0 }), circulo(0.0013, tons(naPaleta('#FFFFFF')), { x: -0.0011, y: 0.0012, z: 0.001, op: 0.8 })], { z: 0.07 });
  const vidro = grupo('vidro', [brilho(0.0075, { x: -0.0105, y: 0.0135, rot: 35, op: 0.55 })], { z: 0.1 });
  mostrador.add(aro, marcas, marca100, arco5, ponteiro, cubo, vidro);
  // botão da tara e lâmpada de carga
  const botao = grupo('botao', [circulo(0.0075, COR_.botao, { grad: 'r', forca: 0.5 }), circulo(0.0026, tons(naPaleta('#FFFFFF')), { x: -0.002, y: 0.0025, z: 0.001, op: 0.8 })], { x: -0.145, y: DIAL.y, z: 0.2 });
  const lampadaBase = circulo(0.0058, tons(naPaleta('#2B2560')), { x: 0.145, y: DIAL.y, z: 0.2 });
  const lampada = grupo('lampada', [proprios(circulo(0.0046, COR_.led, { grad: 'r', forca: 0.5 })), daPeca(halo(0.026, naPaleta('#5EE6C8'), 0.7))], { x: 0.145, y: DIAL.y, z: 0.22 });

  conjunto.add(...pes, frente, topo, mostrador, botao, lampadaBase, lampada);
  raiz.add(sombra, conjunto);

  const norm = (t0) => ((t0 % PERIODO) + PERIODO) % PERIODO;
  const carga = (t) => (modo === 'cinco' ? 1 : modo === 'vazia' ? 0 : ease.suave(entre(t, 1.5, 1.85, ease.linear)) * (1 - ease.suave(entre(t, 9.5, 9.9, ease.linear))));
  const sobe = (t) => 20 * mola(t - 1.65, { freq: 9, amort: 4 });
  const desce = (t) => 1 - ease.inOut(entre(t, 9.5, 10.6, ease.linear));
  const ponteiroEm = (t) => {
    if (modo === 'vazia') return 0.08 * (0.5 + 0.5 * Math.sin((2 * Math.PI * t) / 3));
    if (modo === 'sobe') return Math.max(0, sobe(t) * desce(t));
    if (modo === 'cinco') return 20 - mola(t - 2.0, { freq: 10, amort: 6 }) + mola(t - 9.0, { freq: 10, amort: 6 });
    return Math.max(0, (sobe(t) - mola(t - 5.0, { freq: 10, amort: 6 })) * desce(t)); // perde
  };
  const animar = (t0) => {
    const t = norm(t0), c = carga(t), k = ponteiroEm(t);
    conjunto.scale.set(1 + 0.012 * c, 1 - 0.04 * c, 1); // afunda 4% em torno da base e alarga 1,2%
    ponteiro.rotation.z = rad(anguloDe(k));
    const arcoOp = modo === 'cinco' ? entre(t, 2.0, 2.6) * (1 - entre(t, 9.0, 9.5)) : modo === 'perde' ? entre(t, 5.0, 5.6) * (1 - entre(t, 9.4, 9.9)) : 0;
    poe(arco5, arcoOp);
    poe(marca100, modo === 'cinco' ? 1 : modo === 'perde' ? arcoOp : 0.55);
    poe(lampada, lim(c * 1.2 - 0.1, 0, 1) * (0.85 + 0.15 * Math.sin((2 * Math.PI * t) / 3)));
    vidro.position.x = DIAL.x * 0 + 0.0008 * Math.sin((2 * Math.PI * t) / 6);
  };
  animar(0);
  return { raiz, animar };
}

export const BALANCA_DE_BANHEIRO = {
  descricao: 'Balança de banheiro de mostrador, de frente e um pouco de cima, para o Nico subir (BALANCA.pisa dá o chão dele): aro, face e 41 traços sem números (o traço de cima é 100% do peso de partida, cada traço pequeno vale 5%), ponteiro vermelho que passa do ponto e assenta, arco amarelo do 5% e marca dos 100% como fantasma, lâmpada de carga, tampo com áreas antiderrapantes. Variantes: vazia, sobe (o ponteiro vai ao 100%), cinco (recua exatamente um traço = 5% do peso) e perde (a sequência inteira). Sem texto: a legenda "-5% DO PESO" é da cena.',
  criar: construirBalanca,
  variantes: [{ modo: 'perde' }, { modo: 'vazia' }, { modo: 'sobe' }, { modo: 'cinco' }],
  quadros: [0.6, 2.4, 4.2, 6.5, 10.2],
  fundo: 'violeta',
  celula: [640, 400],
  enquadrar: [-0.245, -0.025, 0.245, 0.15],
};
