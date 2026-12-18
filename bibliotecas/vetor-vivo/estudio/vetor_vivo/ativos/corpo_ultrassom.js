// PAINEL DE ULTRASSOM E SONDA (N9 do plano de câmera do vídeo "gordura no fígado", planos p13, p37 e p38): um monitor com a imagem em leque de um ultrassom do
// abdome (o fígado ao lado do rim, esquemático) e a sonda que desliza sobre a pele, com o cabo seguindo. 1 unidade = 1 cm do desenho (a cena escala pela
// largura do monitor, 24). Sem texto e sem números: a escala de profundidade são traços; a legenda é da cena.
//
// REFERÊNCIA (uma imagem de ultrassom de fígado e rim, CC BY-SA 3.0, que não vem neste repositório: SÓ OLHADA E MEDIDA EM NÚMEROS, nada traçado nem copiado):
//   leque de sonda convexa com o ápice no alto e o resto preto; faixas claras e finas perto do ápice (pele e músculos); o fígado como região granulosa
//   uniforme que escurece com a profundidade; o rim como oval escuro (córtex) com o centro claro (seio renal). Médias de cinza (0 a 255, quadrados de 60 px
//   em 1.053 x 892): fígado 59 a 77, córtex do rim 31 a 36, seio do rim 132, faixas do alto 110. Razões: fígado/córtex ~2,0, seio/fígado ~1,9. A imagem do
//   desenho segue essas razões com ganho de exibição (o desenho é mais claro que a foto para ler a 9:16): córtex 0,19, fígado com gordura 0,38 (x2,0),
//   seio 0,74, faixas 0,63 (escala 0 a 1 entre o azul-preto e o branco-azulado).
//   O fígado NORMAL (razão fígado/córtex 1,15, 0,22) NÃO tem imagem de referência aqui: é o conceito de livro (fígado normal parecido com o córtex do rim,
//   o gordo mais claro), ESTILIZADO e não medido.
//
// CAMADAS (de baixo para cima): sombra de chão, corpo do monitor em 3 tons, tela, leque recortado pela forma do leque com (fundo, faixas do alto, fígado normal,
//   fígado claro, vasos, rim com córtex, pirâmides, seio e cápsula, duas caixas de medida, granulado em 3 tons, véu escuro da varredura, feixe) e a escala de profundidade; botões,
//   deslizador e lâmpada; faixa de pele com gel; sonda (corpo, lente, brilho) e cabo de 7 elos. PIVÔS: o feixe e o véu giram em torno do ÁPICE do leque; a sonda
//   balança em torno da face; o cabo é uma corrente de 7 elos cujo fim fixo está na porta do monitor.
// MOVIMENTO (tudo função pura de t, laços fechados em 12 s; esperas de 3 e 6 s dividem 12): a sonda vai e volta 5,5 cm em 6 s (seno, ou seja, desacelera nas pontas),
//   inclina 4 graus com atraso de um quarto de ciclo, afunda 0,05 cm no meio do caminho; o feixe (linha clara e cunha) sempre aponta para onde a sonda está (de
//   -40 a +40 graus) e o granulado cintila (3 camadas que piscam a 3 s com atraso); o cabo segue a sonda com 0,05 s de atraso por elo; a lâmpada pulsa a cada 3 s.
//   comparar: o fígado normal clareia em 2 s e volta (o claro aparece entre 2,5 e 4,5 s e some entre 8,5 e 10,5 s); varredura: a imagem se revela atrás do feixe a
//   cada passada (o véu gira junto), segura, a tela escurece em 1 s e a sonda volta ao começo.
// MEDIDO (folha 640x520, `folha.mjs --medir 1`): 0 erros, 0 células vazias, 0 cortadas; `indice.mjs` 0 erros e 0 avisos; camadas: nenhum solto sem dono;
//   `medir_movimento.mjs --todos 1`: nenhum salto visível; laço: quadro em t = 0 e em t = 12 IGUAIS pixel a pixel nas 4 variantes. DETALHE: 191 regiões (acima do piso de
//   170) e 49 cores (UMA abaixo do piso de 50: LACUNA declarada; a imagem é de cinza-azulado por natureza). ENCAIXE (estudo de encaixe): `ok` nos fundos violeta, dia e claro e no humor fofinho, `fraco` no neutro e SOME no fundo noite e nos humores sério e tenso (corpo do monitor escuro): pede halo ou palco de luz atrás. LACUNAS: o fígado normal não tem imagem de referência (razão
//   1,15 é conceito de livro, não medida); a razão fígado/córtex de 2,0 vem de UMA imagem (R13) e de quadrados de 60 px escolhidos à mão, não de uma série; o desenho não
//   mostra a atenuação posterior nem os artefatos de um exame real; a peça não foi composta com o Nico nem com o fígado flutuando (p13, p37, p38).
import { naPaleta, tons, mistura } from '../kit/cor.js';
import { aleatorio } from '../kit/aleatorio.js';
import { daPeca } from '../kit/camadas.js';
import { ease, entre } from '../kit/anim.js';
import { retangulo, circulo, poligono, poligonos, grupo, halo, rad } from '../kit/forma.js';
import { recortar, volume, brilho, pontos, sombraDeChao, arco } from '../kit/detalhe.js';
import { semCaixa, tubos, amostrar } from './corpo_base.js';
import { arredondar } from './corpo_balanca.js';

const PERIODO = 12;
const A = [0, 6.0], R = 12.0, R0 = 1.4, MEIO = 41; // ápice do leque (na tela), raio de fundo, raio do alto e meia abertura em graus
const ECO = (l) => tons(mistura(naPaleta('#0B0A24'), naPaleta('#E6ECFF'), l)); // nível de cinza do ultrassom (0 = fundo, 1 = branco azulado)
export const PAINEL = { largura: 24, altura: 18 };
const Y_TELA = 1.8, Y_PELE = -14.6; // centro da tela no painel e topo da faixa de pele
const P = (a, r) => [A[0] + r * Math.sin(rad(a)), A[1] - r * Math.cos(rad(a))]; // ponto do leque: ângulo a (0 = para baixo, + para a direita) e raio r

const COR_ = {
  corpo: tons(naPaleta('#2B2560')), tela: tons(naPaleta('#07061C')), botao: tons(naPaleta('#7C5CFF')), led: tons(naPaleta('#5EE6C8')), trilho: tons(naPaleta('#463E96')),
  pele: tons(naPaleta('#F2B8A0')), gel: tons(naPaleta('#BFFBEF')), sonda: tons(naPaleta('#3A3380')), lente: tons(naPaleta('#5EE6C8')), cabo: tons(naPaleta('#1F1A55')),
  feixe: tons(naPaleta('#E6FFFB')), medida: tons(naPaleta('#FFC83D')), tracos: tons(naPaleta('#9C8CFF')),
};
const proprios = (obj) => { obj.traverse((o) => { if (o.material) o.material = o.material.clone(); }); return obj; }; // clone antes de animar opacidade (ver corpo_celulas.js)
const poe = (obj, op) => { obj.traverse((o) => { if (o.material) { if (o.userData.op0 === undefined) o.userData.op0 = o.material.opacity; o.material.transparent = true; o.material.opacity = o.userData.op0 * op; o.visible = op > 0.003; } }); };

export function construirUltrassom({ modo = 'gordura', semente = 9 } = {}) {
  const raiz = grupo('painel-de-ultrassom');
  const sombra = daPeca(sombraDeChao(PAINEL.largura * 1.05, 0.28, { y: -9.6, z: -0.3 }));
  const corpo = volume(PAINEL.largura, PAINEL.altura, COR_.corpo, { raio: 1.7, z: 0 });
  semCaixa(corpo);
  const tela = grupo('tela', [], { y: Y_TELA, z: 0.1 });
  tela.add(retangulo(20.6, 13.6, COR_.tela, { raio: 1.0, grad: 'v', forca: 0.3 }), retangulo(20.6, 0.12, tons(naPaleta('#463E96')), { y: 6.5, raio: 0.06, op: 0.6, z: 0.01 }));

  // leque: forma recortada (ápice no alto, arco de fundo) e tudo da imagem dentro dela
  const arcoExt = Array.from({ length: 37 }, (_, k) => P(-MEIO + (2 * MEIO * k) / 36, R)), arcoInt = Array.from({ length: 19 }, (_, k) => P(MEIO - (2 * MEIO * k) / 18, R0));
  const leque = [...arcoExt, ...arcoInt];
  const rnd = aleatorio(semente);
  const mancha = (pts, l, o = {}) => poligono(amostrar(pts, 6, true), ECO(l), { grad: 'v', forca: 0.5, z: 0, ...o });
  const FIG = [[-8.4, 3.4], [-3.6, 3.9], [2.4, 3.5], [6.0, 2.4], [6.4, -0.4], [3.0, -1.6], [-0.2, -3.4], [-4.6, -5.2], [-9.0, -5.2], [-9.4, 0.4]];
  const figadoN = mancha(FIG, 0.22, { z: 0.02, proprio: true });
  const figadoC = mancha(FIG, 0.38, { z: 0.03, proprio: true });
  const vasos = tubos([[[-6.6, 1.2], [-3.4, 0.6], [-1.0, 1.6]], [[-5.4, -1.6], [-2.8, -2.2], [0.2, -1.4]], [[-3.0, 2.6], [-1.4, 1.2], [-0.6, -0.4]]], 0.34, ECO(0.04), { op: 0.95, z: 0.05 });
  const paredes = tubos([[[-6.6, 1.55], [-3.4, 0.95], [-1.0, 1.95]], [[-5.4, -1.25], [-2.8, -1.85], [0.2, -1.05]]], 0.07, ECO(0.45), { op: 0.7, z: 0.052, proprio: true });
  // rim: oval inclinado, córtex escuro, pirâmides, seio claro e cápsula
  const KX = 3.6, KY = -2.8, kRot = rad(28);
  const elp = (rx, ry, ox = 0, oy = 0, n = 22) => Array.from({ length: n }, (_, k) => { const a = (2 * Math.PI * k) / n, x = Math.cos(a) * rx + ox, y = Math.sin(a) * ry + oy; return [KX + x * Math.cos(kRot) - y * Math.sin(kRot), KY + x * Math.sin(kRot) + y * Math.cos(kRot)]; });
  const rim = grupo('rim', [
    poligono(elp(3.5, 2.3), ECO(0.19), { grad: 'r', forca: 0.4, z: 0.08 }),
    ...[[-1.5, 1.0], [0.2, 1.4], [1.6, 0.6]].map(([ox, oy], i) => poligono(elp(0.62, 0.78, ox, oy, 10), ECO(0.09), { z: 0.09 + i * 0.001, op: 0.9 })),
    poligono(amostrar([[KX - 1.4, KY - 0.3], [KX + 0.6, KY + 0.5], [KX + 2.1, KY - 0.1], [KX + 1.4, KY - 1.0], [KX - 0.5, KY - 1.1]], 6, true), ECO(0.74), { grad: 'r', forca: 0.5, z: 0.1 }),
    tubos([[...elp(3.5, 2.3), elp(3.5, 2.3)[0]]], 0.1, ECO(0.6), { op: 0.7, z: 0.11 }),
  ]);
  // faixas do alto (pele e músculos): arcos claros, uma faixa larga de cinza médio
  const faixas = grupo('faixas-do-alto', [
    ...[[1.9, 0.16, 0.63], [2.35, 0.1, 0.5], [2.8, 0.22, 0.58], [3.55, 0.1, 0.45]].map(([r, w, l], i) => arco(r - w / 2, r + w / 2, -90 - MEIO, -90 + MEIO, ECO(l), { x: A[0], y: A[1], z: 0.04 + i * 0.001, op: 0.85 })),
    arco(2.9, 3.4, -90 - MEIO, -90 + MEIO, ECO(0.3), { x: A[0], y: A[1], z: 0.035, op: 0.55 }),
  ]);
  // duas caixas de medida (amarelo): uma no fígado e uma no córtex do rim, os dois lugares que se comparam na leitura; pulsam alternadas
  const caixa = (x, y, w, h, z) => grupo('caixa-de-medida', [tubos([[[x - w / 2, y - h / 2], [x + w / 2, y - h / 2], [x + w / 2, y + h / 2], [x - w / 2, y + h / 2], [x - w / 2, y - h / 2]]], 0.09, COR_.medida, { op: 0.95, z }), circulo(0.11, COR_.medida, { x: x - w / 2, y: y - h / 2, z: z + 0.001 }), circulo(0.11, COR_.medida, { x: x + w / 2, y: y + h / 2, z: z + 0.001 })]);
  const caixaFigado = caixa(-3.9, 0.7, 2.4, 1.5, 0.15), caixaRim = caixa(4.9, -1.3, 1.9, 1.2, 0.15);
  // granulado em 3 camadas que cintilam, e o véu da varredura (cunha que gira em torno do ápice)
  const gran = [0, 1, 2].map((k) => daPeca(pontos(420, semente + 30 + k, [ECO(0.18).base, ECO(0.45).base, ECO(0.75).base], { w: 17, h: 12.5, x: 0, y: 0.4, rMin: 0.02, rMax: 0.07, op: 0.3, z: 0.2 + k * 0.001 })));
  const veu = grupo('veu', [poligono([A, P(0, 26), P(70, 26), P(140, 26)], ECO(0.01), { grad: 'liso', z: 0 })], { x: A[0], y: A[1], z: 0.3 });
  veu.children[0].position.set(-A[0], -A[1], 0); // o polígono já está em coordenadas de tela: o grupo gira em torno do ápice
  const feixe = grupo('feixe', [retangulo(0.07, R, COR_.feixe, { ancora: [0.5, 1], op: 0.85, grad: 'liso', proprio: true }), poligono([[0, 0], [-0.55, -R], [0.55, -R]], COR_.feixe, { op: 0.16, grad: 'liso', z: -0.01 })], { x: A[0], y: A[1], z: 0.4 });
  const base = poligono(leque, ECO(0.07), { grad: 'v', forca: 0.4 });
  const leq = recortar(base, [faixas, figadoN, figadoC, vasos, paredes, rim, caixaFigado, caixaRim, ...gran, veu, feixe]);
  semCaixa(leq);
  tela.add(leq);
  // escala de profundidade (traços, sem números), marca de orientação, barra de ganho
  const tr = [];
  for (let k = 0; k <= 8; k++) { const y = 5.4 - k * 1.35, w = k % 4 === 0 ? 0.85 : 0.45; tr.push([[9.1, y - 0.04], [9.1 + w, y - 0.04], [9.1 + w, y + 0.04], [9.1, y + 0.04]]); }
  tela.add(poligonos(tr, COR_.tracos, { grad: 'liso', op: 0.85, z: 0.02 }), circulo(0.22, COR_.tracos, { x: -9.2, y: 6.0, op: 0.9, z: 0.02 }), retangulo(0.22, 5.2, COR_.trilho, { x: -9.4, y: 0.4, raio: 0.11, z: 0.02 }), circulo(0.3, COR_.botao, { x: -9.4, y: 1.4, z: 0.03 }));
  // controles: botões, deslizador, lâmpada
  const ctl = grupo('controles', [
    ...[-8.4, -6.8, -5.2].map((x) => grupo('botao', [circulo(0.58, COR_.botao, { grad: 'r', forca: 0.5 }), circulo(0.22, tons(naPaleta('#FFFFFF')), { x: -0.17, y: 0.2, op: 0.8, z: 0.01 })], { x, y: -7.0, z: 0.2 })),
    retangulo(5.4, 0.34, COR_.trilho, { x: 2.6, y: -7.0, raio: 0.17, z: 0.2 }), circulo(0.42, COR_.botao, { grad: 'r', forca: 0.5, x: 3.9, y: -7.0, z: 0.22 }),
    circulo(0.28, tons(naPaleta('#14122E')), { x: 10.2, y: -7.0, z: 0.2 }), circulo(0.24, tons(naPaleta('#FFC83D')), { grad: 'r', forca: 0.5, x: 9.1, y: -7.0, z: 0.2 }), circulo(0.08, tons(naPaleta('#FFFFFF')), { x: 9.04, y: -6.94, op: 0.8, z: 0.21 }),
  ]);
  const lampada = grupo('lampada', [proprios(circulo(0.22, COR_.led, { grad: 'r', forca: 0.5 })), daPeca(halo(1.3, naPaleta('#5EE6C8'), 0.7))], { x: 10.2, y: -7.0, z: 0.25 });

  // pele com gel, sonda e cabo
  const pele = grupo('pele', [
    recortar(retangulo(22, 2.4, COR_.pele, { y: Y_PELE - 1.2, raio: 0.8, grad: 'v', forca: 0.5 }), [retangulo(21, 0.3, tons(COR_.pele.luz), { y: Y_PELE - 0.45, raio: 0.15, op: 0.8, z: 0.01 }), retangulo(7, 1.8, tons(COR_.pele.sombra), { x: 7.5, y: Y_PELE - 1.2, raio: 0.8, op: 0.45, z: 0.01 })]),
    proprios(retangulo(15, 0.34, COR_.gel, { y: Y_PELE + 0.04, raio: 0.17, op: 0.6, z: 0.05 })),
  ]);
  semCaixa(pele);
  const FACE = [[-1.85, 0.5], [-1.55, 0.18], [0, -0.05], [1.55, 0.18], [1.85, 0.5]];
  const sondaCorpo = recortar(poligono(arredondar([[-1.9, 0.45], [1.9, 0.45], [1.25, 1.9], [1.0, 4.6], [-1.0, 4.6], [-1.25, 1.9]], 0.35, 4), COR_.sonda, { grad: 'h', forca: 0.45 }), [
    retangulo(0.3, 3.5, tons(COR_.sonda.luz), { x: -0.7, y: 2.6, op: 0.8, z: 0.01 }), retangulo(0.5, 3.6, tons(COR_.sonda.sombra), { x: 0.65, y: 2.5, op: 0.8, z: 0.01 }),
    retangulo(2.2, 0.28, tons(COR_.sonda.luz), { y: 1.75, raio: 0.14, op: 0.8, z: 0.02 }), circulo(0.19, COR_.led, { x: 0, y: 3.2, z: 0.03 }),
  ]);
  semCaixa(sondaCorpo);
  const lente = poligono(arredondar([[-1.85, 0.5], [1.85, 0.5], [1.55, 0.05], [0, -0.1], [-1.55, 0.05]], 0.15, 3), COR_.lente, { grad: 'v', forca: 0.5, z: 0.04 });
  const sonda = grupo('sonda', [sondaCorpo, lente, brilho(0.35, { x: -0.9, y: 0.2, rot: 8, op: 0.85 })], { z: 0.5 });
  const CAB = 7, elos = [], juntas = [];
  for (let k = 0; k < CAB; k++) { elos.push(retangulo(1, 0.24, COR_.cabo, { z: 0.45, grad: 'liso' })); juntas.push(circulo(0.12, COR_.cabo, { z: 0.46 })); }
  juntas.push(circulo(0.12, COR_.cabo, { z: 0.46 }));
  const porta = circulo(0.42, COR_.cabo, { x: 8.6, y: -9.0, z: 0.3 });
  raiz.add(sombra, corpo, tela, ctl, lampada, porta, pele, ...elos, ...juntas, sonda);

  const norm = (t0) => ((t0 % PERIODO) + PERIODO) % PERIODO;
  const xSonda = (t) => {
    if (modo === 'varredura') return t < 1 ? -6 : t < 5 ? -6 + 12 * ease.inOut((t - 1) / 4) : t < 9 ? 6 : t < 11.3 ? 6 - 12 * ease.inOut((t - 9) / 2.3) : -6;
    return 5.5 * Math.sin((2 * Math.PI * t) / 6);
  };
  const FIM = [8.6, -9.4];
  const inclEm = (t) => (modo === 'varredura' ? 0.07 * Math.sin((2 * Math.PI * t) / 4) : 0.07 * Math.cos((2 * Math.PI * t) / 6));
  const animar = (t0) => {
    const t = norm(t0), x = xSonda(t), incl = inclEm(t);
    // sonda: balança em torno da face e afunda no meio do caminho
    sonda.position.set(x, Y_PELE - 0.05 * Math.cos((2 * Math.PI * t) / 3), 0.5); sonda.rotation.z = incl;
    // cabo: corrente de elos que seguem a sonda com atraso (o topo da sonda gira junto com ela)
    const topo = (tt) => { const q = norm(tt), xx = xSonda(q), ii = inclEm(q); return [xx - 4.6 * Math.sin(ii), Y_PELE + 4.6 * Math.cos(ii)]; };
    const pts = [];
    for (let k = 0; k <= CAB; k++) { const u = k / CAB, p0 = topo(t - 0.05 * k), sag = 2.6 * Math.sin(Math.PI * u); pts.push([p0[0] + (FIM[0] - p0[0]) * u, p0[1] + (FIM[1] - p0[1]) * u - sag]); }
    for (let k = 0; k < CAB; k++) {
      const [x0, y0] = pts[k], [x1, y1] = pts[k + 1], d = Math.hypot(x1 - x0, y1 - y0);
      elos[k].position.set((x0 + x1) / 2, (y0 + y1) / 2, 0.45); elos[k].rotation.z = Math.atan2(y1 - y0, x1 - x0); elos[k].scale.set(Math.max(0.001, d), 1, 1);
      juntas[k].position.set(x0, y0, 0.46);
    }
    juntas[CAB].position.set(pts[CAB][0], pts[CAB][1], 0.46);
    // o feixe aponta para onde a sonda está (-41 a +41 graus); na varredura o véu escuro segue o feixe: a imagem se revela atrás dele e se apaga quando ele volta
    const th = (x / 6) * MEIO;
    feixe.rotation.z = rad(th);
    veu.rotation.z = rad(modo === 'varredura' ? th : MEIO + 60);
    // fígado: no modo comparar o claro (gordura) aparece e some sobre o normal
    const m = modo === 'gordura' ? 1 : modo === 'normal' ? 0 : entre(t, 2.5, 4.5, ease.suave) * (1 - entre(t, 8.5, 10.5, ease.suave));
    poe(figadoC, m); poe(paredes, 1 - 0.6 * m);
    gran.forEach((g, k) => poe(g, 0.55 + 0.45 * Math.max(0, Math.sin((2 * Math.PI * t) / 3 + k * 2.1))));
    poe(lampada, 0.7 + 0.3 * Math.sin((2 * Math.PI * t) / 3));
    poe(caixaFigado, 0.65 + 0.35 * Math.max(0, Math.sin((2 * Math.PI * t) / 3)));
    poe(caixaRim, 0.65 + 0.35 * Math.max(0, -Math.sin((2 * Math.PI * t) / 3)));
  };
  animar(0);
  return { raiz, animar };
}

export const PAINEL_DE_ULTRASSOM = {
  descricao: 'Monitor de ultrassom com a imagem em leque de sonda convexa (esquemática: faixas claras do alto, o fígado como região granulosa, o rim com córtex escuro, pirâmides e seio claro) e a sonda que desliza sobre a pele com gel, com o cabo seguindo e o feixe apontando para onde ela está. Variantes: gordura (fígado claro, o dobro do córtex do rim), normal (fígado parecido com o córtex, estilizado), comparar (o fígado normal clareia e volta) e varredura (a imagem se revela atrás do feixe a cada passada). Sem texto nem números: a legenda é da cena.',
  criar: construirUltrassom,
  variantes: [{ modo: 'gordura' }, { modo: 'normal' }, { modo: 'comparar' }, { modo: 'varredura' }],
  quadros: [1.5, 3.4, 6.2, 8.8],
  fundo: 'violeta',
  celula: [640, 520],
  enquadrar: [-12.8, -17.6, 12.8, 9.6],
};
