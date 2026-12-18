// FÍGADO EM ESTADOS (vista de frente): saudável, com gordura, inflamado, com cicatriz e cirrótico, mais "progressão" (os cinco em
// laço de 20 s). 1 unidade = 1 cm. O CONTORNO é o do fígado do `sistema-digestivo` (corpo_digestivo_formas.js, medido na Gray 1224,
// domínio público), com a fenda do ligamento falciforme e as veias. O que muda de um estado para outro são CAMADAS de cima, todas
// recortadas pela silhueta do fígado, mais o tamanho do conjunto, e cada camada entra com a sua própria opacidade: dá para parar num
// estado ou atravessar de um para o outro (o quadro é função pura de t e do estado).
//
// META DE ACABAMENTO EM NÚMEROS (medidas em ilustrações de referência que não vêm neste repositório,
// em ordens de grandeza, não cópia de traço) E O QUE SAIU (medido na folha de 512 px):
//  - claridade (desenho da NIDDK, média de cinza 0-255): com gordura 218, saudável 168, cicatriz 145, cirrótico 136. Razão alvo sobre o
//    saudável: gordura x1,30; cicatriz x0,86; cirrótico x0,81. SAIU: gordura 1,35, cicatriz 0,88, cirrótico 0,86 (a ordem e a ordem de
//    grandeza batem; o cirrótico ficou mais claro que o alvo). O desvio de contraste local ficou em x1,0 a x1,1 do saudável contra x1,5 alvo,
//    e a saturação da cirrose em 0,53 contra 0,65 a 0,82 das fotos de peça: LACUNAS declaradas.
//  - tamanho (os três desenhos de fígado solto da NIDDK têm áreas 1 : 0,80 : 0,71 = gordura : cicatriz : cirrose; o ícone saudável da
//    NIDDK é de outra escala e não entra nessa conta). Por fórmula (escala x e y do conjunto, não medido na folha): ÁREA sobre o
//    saudável = gordura 1,43, inflamado 1,35, cicatriz 1,04, cirrótico 0,85; sobre a gordura = cicatriz 0,73 e cirrótico 0,59 contra 0,80 e
//    0,71 do desenho. LACUNA declarada: a escala em y (que arredonda a silhueta, razão altura/largura 1,75 aqui contra 1,2 a 1,3 da NIDDK)
//    soma-se à escala em x e o cirrótico fica menor que no desenho; a ordem de tamanho entre os estados está certa.
//  - cor da cirrose (kmeans em Lab das fotos de peça): vermelho-alaranjado D7553F BD3824 E97560 e claro F5A294 (CC BY-SA, só olhada);
//    ilustração de 1931 A84524 822A14; corte B56C3F 9D5830. Nódulo claro e vão escuro entre eles.
//  - nódulo: diâmetro mediano de 0,73% da largura do fígado (0,20 cm em 27,7 cm) e ~2 por 1000 px² na foto; aqui 0,20 a 0,38 cm de
//    diâmetro (raio 0,10 a 0,19), uns 1,5x o da peça para ler em 9:16 (declarado); 2400 nódulos em 3 camadas (anel de sombra, corpo, ponto
//    de luz) mais os da borda.
//  - detalhe: mínimo 170 regiões e 50 cores, alvo 208 e 66 (CONTRATO.md; `folha.mjs --medir 1`). SAIU (31/10, depois de corrigir o material do halo): 210
//    regiões e 56 cores, bordas 9,2% (acima do mínimo; regiões no alvo, cores abaixo do alvo de 66). ANTES da correção eram 191 e 51: o halo da inflamação
//    dividia o material do disco do palco (os dois com op 0,5) e o disco SUMIA nos estados saudável e cirrótico; o desenho do fígado não mudou.
//
// PLANO DE ANIMAÇÃO (camadas, pivôs, movimento; tudo função pura de t e do estado, laços fechados em 20 s):
//  camadas (de baixo para cima, todas recortadas pelo fígado): base com volume em 3 tons + veias + brilho úmido; falciforme; tinta amarela
//    (gordura), tinta vermelha (inflamação), tinta cinza-rosada (cicatriz), tinta marrom (cirrose); luz quente em cima e sombra roxa no fundo
//    (gradientes iguais em todos os estados); mosqueado fino em 4 tons; fissuras e faixa de luz da cápsula; veias hepáticas azuis; gotas de
//    gordura (120 grandes e 260 micro), brilho oleoso, petéquias e rede de vasos finos (inflamação); fios brancos da cicatriz (3 grupos, mais
//    halo e finos); septos pálidos, anel de sombra, corpo e ponto de luz dos nódulos. FORA do recorte: halo vermelho que pulsa atrás da
//    borda, a vesícula biliar e os nódulos da borda, que deixam o contorno irregular na cirrose. Cada camada fica 0,06 mm acima da anterior
//    (folga em z): com o balanço em y a profundidade relativa varia ao longo do fígado e com folga menor as camadas brigavam (z-fighting).
//    O cenário do palco (disco, aro, bokeh, estrelas) vem nas camadas fundo e ambiente; a cena leva só o assunto.
//  pivô: o centro do fígado (ancora). Movimento: respiração de 4 s (escala 1,2% e balanço de 0,12 rad, que dá paralaxe entre as camadas
//    finas); a inflamação pulsa a cada 1,25 s (tinta, halo e +1% de volume); o brilho oleoso respira; na "progressão" cada camada
//    entra com atraso próprio (gotas 0,15 s, fios 0 / 0,3 / 0,6 s, nódulos 0,2 s) e todas por ease.inOut.
//
// FIEL (conferido contra a prancha e as referências): o contorno, a fenda falciforme e a ordem de claridade e de tamanho entre os estados;
//   a cirrose como fígado menor, escuro e nodular de superfície granulosa; a cicatriz como rede de septos claros.
// ESTILIZADO: a cor do fígado gordo é a convenção dos explicadores (amarelada), SEM foto de peça de esteatose como referência (não achei
//   uma aberta); a inflamação, que é microscópica, aparece como vermelho vivo e pulso (desenho para explicar, a descrição do vídeo diz isso);
//   os nódulos são maiores que na peça; o tamanho dos estados é o do desenho, não de medida clínica.
import { naPaleta, tons } from '../kit/cor.js';
import { aleatorio } from '../kit/aleatorio.js';
import { marcarCamada } from '../kit/camadas.js';
import { estrela4 } from '../kit/detalhe.js';
import { ease, chaves, lim } from '../kit/anim.js';
import { P, vol, tubo, tubos, sulcos, ancora, dentro, amostrar, inflar, mover, girar, escalar, poligono, brilho, pontos, circulo, grupo } from './corpo_base.js';
import { DIGESTIVO_FORMAS as F } from './corpo_digestivo_formas.js';

export const PERIODO = 20;
const COR_ = {
  gordura: tons(naPaleta('#F7C873')), gotas: [naPaleta('#FFE9A8'), naPaleta('#FFD883'), naPaleta('#FFF6D6')], inflamacao: tons(naPaleta('#FF3A3A')), halo: tons(naPaleta('#FF5A4A')), petequia: [naPaleta('#7A1220'), naPaleta('#A81F2C')],
  cicatriz: tons(naPaleta('#4A3033')), fio: tons(naPaleta('#FFF1E6')), cirrose: tons(naPaleta('#7A3420')), septo: tons(naPaleta('#C9A07C')), vaso: tons(naPaleta('#B01E2B')), microGotas: [naPaleta('#FFF0BF'), naPaleta('#FFC96A')], fino: tons(naPaleta('#F7DDCB')), noduloSombra: naPaleta('#4A1C12'), nodulos: [naPaleta('#DC603A'), naPaleta('#C24E2D'), naPaleta('#E87B52')], noduloLuz: naPaleta('#FFC2A0'),
};

// mistura de cada camada por estado: g gordura, i inflamação, c cicatriz, n nódulos (0 a 1)
const ESTADOS = {
  saudavel: { g: 0, i: 0, c: 0, n: 0 },
  gordura: { g: 1, i: 0, c: 0, n: 0 },
  inflamado: { g: 0.55, i: 1, c: 0, n: 0 },
  cicatriz: { g: 0.05, i: 0.2, c: 1, n: 0 },
  cirrotico: { g: 0, i: 0, c: 1, n: 1 },
};
const PROG_T = [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20];
const PROG_E = ['saudavel', 'saudavel', 'gordura', 'gordura', 'inflamado', 'inflamado', 'cicatriz', 'cicatriz', 'cirrotico', 'cirrotico', 'saudavel'];
export function mistura(estado, t) {
  if (estado !== 'progressao') return ESTADOS[estado] || ESTADOS.saudavel;
  const tt = ((t % PERIODO) + PERIODO) % PERIODO, r = {};
  for (const k of ['g', 'i', 'c', 'n']) r[k] = chaves(tt, PROG_T.map((tp, j) => [tp, ESTADOS[PROG_E[j]][k]]), ease.inOut);
  return r;
}

// rede de fios dentro do contorno: pontos sorteados com distância mínima, cada um ligado aos vizinhos mais próximos, com uma curva leve
export function rede(S, semente, n, sep, vizinhos) {
  const R = aleatorio(semente), pts = [];
  let tent = 0;
  const xs = S.map((p) => p[0]), ys = S.map((p) => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  while (pts.length < n && tent++ < 4000) {
    const x = R.faixa(x0, x1), y = R.faixa(y0, y1);
    if (dentro(S, x, y) && pts.every((p) => Math.hypot(p[0] - x, p[1] - y) >= sep)) pts.push([x, y]);
  }
  const chave = new Set(), linhas = [];
  pts.forEach((p, i) => {
    const viz = pts.map((q, j) => [j, Math.hypot(q[0] - p[0], q[1] - p[1])]).filter(([j]) => j !== i).sort((a, b) => a[1] - b[1]).slice(0, vizinhos);
    viz.forEach(([j, d]) => {
      const k = i < j ? `${i}-${j}` : `${j}-${i}`;
      if (chave.has(k) || d > sep * 3.2) return;
      chave.add(k);
      const q = pts[j], mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2, nx = -(q[1] - p[1]) / d, ny = (q[0] - p[0]) / d, off = (R.n() - 0.5) * 0.45 * d;
      const a = [p[0], p[1]], c = [mx + nx * off, my + ny * off], b = [q[0], q[1]];
      if ([a, c, b].every(([x, y]) => dentro(S, x, y))) linhas.push(amostrar([a, c, b], 4, false));
    });
  });
  return linhas;
}

export function construirFigado({ estado = 'saudavel', semente = 6, giro = 0.12, palco = true, sem = [] } = {}) {
  const c = {}; // camadas controláveis (cada uma com a sua opacidade)
  let S, b;
  const figado = vol(F.figado, P.figado, {
    z: 0, semente: semente + 4, veias: 6, passo: 0.035, forca: 0.85, espec: [[-8.5, 13.0, 1.3, 12], [-12.0, 8.5, 0.5, 12]],
    filhos: (S_, b_) => {
      S = S_; b = b_;
      const L = [sulcos([[[0.9, 16.0], [0.2, 13.0], [-0.9, 9.8], [-2.2, 6.8], [-3.4, 3.9]]], P.figado, { larg: 0.45, lab: 0.55, nome: 'falciforme' })];
      const tinta = (tom, forca = 0.35) => poligono(S, tom, { grad: 'd', forca });
      c.tintaG = tinta(COR_.gordura); c.tintaI = tinta(COR_.inflamacao, 0.4); c.tintaC = tinta(COR_.cicatriz); c.tintaN = tinta(COR_.cirrose);
      L.push(c.tintaG, c.tintaI, c.tintaC, c.tintaN);
      L.push(poligono(S, tons(naPaleta('#FF9A5A')), { grad: 'd', forca: 0.95, op: 0.28 }), poligono(S, tons(naPaleta('#7A3CC8')), { grad: 'r', forca: 0.9, op: 0.16 })); // luz quente em cima à esquerda e sombra roxa no fundo e nas bordas: o gradiente que dá volume em todos os estados
      L.push(pontos(1100, semente + 9, [tons(naPaleta('#E07A55')).base, tons(naPaleta('#8E3428')).base, tons(naPaleta('#FFB38A')).base, tons(naPaleta('#6A2A4A')).base], { w: b.w * 0.97, h: b.h * 0.92, x: b.cx, y: b.cy, rMin: 0.05, rMax: 0.2, op: 0.2 })); // mosqueado fino em 4 tons: variação de claridade e de matiz do órgão, igual em todos os estados
      // relevo da superfície, igual em todos os estados: duas fissuras rasas e a faixa de luz da cápsula junto à borda
      const FISS = [[[-7.5, 14.0], [-8.2, 11.0], [-9.4, 8.0], [-10.2, 5.5]], [[5.0, 12.4], [3.8, 10.2], [2.4, 8.0]]].map((r) => r.filter(([x, y]) => dentro(S, x, y))).filter((r) => r.length >= 3);
      c.relevo = grupo('relevo', [sulcos(FISS, P.figado, { larg: 0.3, lab: 0.4, nome: 'fissuras' }), tubos([[...inflar(S, -0.4), inflar(S, -0.4)[0]]], 0.2, tons(naPaleta('#FFC9A8')), { op: 0.3 })]);
      L.push(c.relevo);
      // veias hepáticas (azul: sangue que sai do fígado): do alto, junto à fenda, para o lobo direito, o meio e o esquerdo; cortadas onde saem do contorno
      const RAMOS = [[[-1.0, 14.4], [-4.0, 12.6], [-7.5, 10.2], [-11.0, 7.2], [-12.8, 5.2]], [[-1.0, 14.4], [-2.4, 11.2], [-4.4, 8.2], [-6.4, 5.4], [-7.4, 3.6]], [[-1.0, 14.4], [2.0, 13.2], [5.6, 11.8], [9.2, 10.8], [12.0, 11.4]]];
      c.veiasAzuis = grupo('veias-hepaticas', RAMOS.map((r) => {
        const dentroPts = []; for (const q of r) { if (!dentro(S, q[0], q[1])) break; dentroPts.push(q); }
        if (dentroPts.length < 3) return grupo('vazio');
        const cm = amostrar(dentroPts, 7, false), ws = cm.map((_, i) => 0.62 * (1 - 0.8 * (i / (cm.length - 1))));
        return tubo(cm, ws, P.veia, { z: 0, op: 0.9, n: 4 });
      }));
      L.push(c.veiasAzuis);
      c.gotas = pontos(120, semente + 11, COR_.gotas, { w: b.w, h: b.h, x: b.cx, y: b.cy, rMin: 0.10, rMax: 0.34, op: 0.9 });
      c.oleo = grupo('oleo', [[-6.2, 7.6, 1.0, 28], [3.6, 9.4, 0.62, 22], [-10.4, 4.0, 0.4, 20]].map(([x, y, r, rot]) => brilho(r, { x, y, rot, op: 0.8 })));
      c.microGotas = pontos(260, semente + 17, COR_.microGotas, { w: b.w, h: b.h, x: b.cx, y: b.cy, rMin: 0.04, rMax: 0.1, op: 0.65 });
      c.petequias = pontos(140, semente + 13, COR_.petequia, { w: b.w, h: b.h, x: b.cx, y: b.cy, rMin: 0.05, rMax: 0.15, op: 0.85 });
      c.vasos = tubos(rede(S, semente + 61, 56, 1.7, 2), 0.075, COR_.vaso, { op: 0.7 });
      L.push(c.gotas, c.microGotas, c.oleo, c.petequias, c.vasos);
      const fios = rede(S, semente + 21, 30, 3.4, 2);
      const grupos = [[], [], []];
      fios.forEach((l, i) => grupos[i % 3].push(l));
      c.fiosHalo = tubos(fios, 0.16, COR_.fio, { op: 0.18 });
      c.fios = grupos.map((g) => tubos(g, 0.062, COR_.fio, { op: 0.9 }));
      c.finos = tubos(rede(S, semente + 23, 70, 1.7, 2), 0.045, COR_.fino, { op: 0.6 });
      L.push(c.fiosHalo, ...c.fios, c.finos);
      c.septos = tubos(rede(S, semente + 31, 90, 1.7, 3), 0.14, COR_.septo, { op: 0.3 });
      L.push(c.septos);
      const N = 2400;
      const nod = (esc, cores, op, sem = semente + 41) => pontos(N, sem, cores, { w: b.w, h: b.h, x: b.cx, y: b.cy, rMin: 0.10 * esc, rMax: 0.19 * esc, op });
      c.nodSombra = nod(1.25, [COR_.noduloSombra], 0.55); c.nodCorpo = nod(1, COR_.nodulos, 1); c.nodLuz = nod(0.3, [COR_.noduloLuz], 0.6);
      L.push(c.nodSombra, c.nodCorpo, c.nodLuz);
      L.forEach((f, i) => { f.position.z += i * 0.006; }); // folga de 0,06 mm entre camadas: com o balanço (rotação em y) a diferença de profundidade varia ao longo do fígado, e com folga de 0,0004 as camadas brigavam (z-fighting) no lado que se afasta
      return L;
    },
  });
  // fora do recorte: o halo da inflamação (atrás da borda) e os nódulos da borda (contorno irregular na cirrose)
  const contorno = figado.userData.S;
  c.halo = tubos([[...contorno, contorno[0]]], 1.1, COR_.halo, { op: 0.5, z: -0.004 });
  c.halo.material = c.halo.material.clone(); // material próprio: com op 0,5 ele dividia o material do disco do palco (op 0,5), e a inflamação animava os dois
  const R = aleatorio(semente + 51), borda = [], pas = Math.max(1, Math.floor(contorno.length / 150));
  for (let i = 0; i < contorno.length; i += pas) {
    const p = contorno[i], a = contorno[(i - 1 + contorno.length) % contorno.length], q = contorno[(i + 1) % contorno.length];
    const nx = q[1] - a[1], ny = -(q[0] - a[0]), l = Math.hypot(nx, ny) || 1, r = R.faixa(0.10, 0.2);
    const sinal = dentro(contorno, p[0] + (nx / l) * 0.3, p[1] + (ny / l) * 0.3) ? -1 : 1; // normal para fora
    const m = circulo(r, tons(R.escolher(COR_.nodulos)), { grad: 'r', forca: 0.45, x: p[0] + sinal * (nx / l) * r * 0.55, y: p[1] + sinal * (ny / l) * r * 0.55, z: 0.003 });
    m.traverse((o) => { if (o.material) { o.material = o.material.clone(); o.material.transparent = true; } });
    borda.push(m);
  }
  c.borda = grupo('nodulos-da-borda', borda);
  const vesicula = vol(mover(girar(escalar([[-0.4, -3.0], [0.9, -2.6], [1.6, -1.2], [1.6, 0.8], [0.9, 2.6], [0.2, 3.7], [-0.6, 3.7], [-1.1, 2.4], [-1.7, 0.6], [-1.8, -1.2], [-1.3, -2.5]], 0.85), -30), -11.4, 2.0), P.vesicula, { z: -0.003, semente: semente + 5, espec: [[-12.0, 0.2, 0.4, 60]] });
  const piv = ancora(b.cx, b.cy, [c.halo, vesicula, figado, c.borda], 'figado-pivo');
  const raiz = grupo('figado-estados', [piv]);
  if (palco) { // cenário que veio com a peça (camadas fundo e ambiente): a cena leva só o assunto com soCamadas(peca, ['assunto'])
    const disco = circulo(21, tons(naPaleta('#5B3FD6')), { grad: 'r', forca: 0.9, op: 0.5, z: -6, x: b.cx, y: b.cy + 0.5 }), aro = circulo(27, tons(naPaleta('#7C5CFF')), { grad: 'r', forca: 0.7, op: 0.22, z: -6.2, x: b.cx, y: b.cy + 0.5 });
    marcarCamada(disco, 'fundo'); marcarCamada(aro, 'fundo');
    const bokeh = pontos(46, semente + 70, [tons(naPaleta('#9C8CFF')).base, tons(naPaleta('#6FB6FF')).base, tons(naPaleta('#FF9EDB')).base, tons(naPaleta('#FFD18A')).base, tons(naPaleta('#7DE3D0')).base], { w: 44, h: 30, x: b.cx, y: b.cy, rMin: 0.3, rMax: 1.6, op: 0.2, z: -5 });
    marcarCamada(bokeh, 'ambiente');
    const R2 = aleatorio(semente + 80);
    for (let k = 0; k < 8; k++) { const e = estrela4(R2.faixa(0.5, 1.1), tons(naPaleta('#C9B8FF')), { x: b.cx + R2.faixa(-19, 19), y: b.cy + R2.faixa(-11, 12), z: -5.5, op: 0.5 }); marcarCamada(e, 'ambiente'); raiz.add(e); }
    raiz.add(disco, aro, bokeh);
  }

  const nomeDe = new Map(Object.entries(c).flatMap(([k, v]) => (Array.isArray(v) ? v.map((x) => [x, k]) : [[v, k]])));
  const poe = (obj, op) => { if (sem.includes(nomeDe.get(obj))) op = 0; obj.traverse((o) => { if (o.material) { o.material.transparent = true; o.material.opacity = op; o.visible = op > 0.003; } }); }; // `sem`: nomes de camadas a esconder (diagnóstico)
  const animar = (t, m) => {
    const fixo = m && typeof m === 'object' && 'g' in m && 'i' in m && 'c' in m && 'n' in m ? m : null; // mistura passada pela cena; qualquer outro 2º argumento (a vitrine passa contexto) é ignorado
    const mm = (lag = 0) => fixo || mistura(estado, t - lag);
    const m0 = mm(0);
    const pulso = 0.5 + 0.5 * Math.sin((2 * Math.PI * t) / 1.25 - 1.2); // inflamação: 16 pulsos em 20 s
    const ola = 0.85 + 0.15 * Math.sin((2 * Math.PI * t) / 5); // brilho oleoso respira (4 ciclos em 20 s)
    poe(c.tintaG, 0.72 * m0.g);
    poe(c.tintaI, 0.5 * m0.i * (0.8 + 0.2 * pulso));
    poe(c.tintaC, 0.72 * mm(0.1).c * (1 - 0.6 * mm(0.1).n));
    poe(c.tintaN, 0.9 * mm(0.2).n);
    poe(c.gotas, 0.9 * mm(0.15).g);
    poe(c.veiasAzuis, 0.9 * (1 - 0.65 * Math.max(m0.g, mm(0.2).c, mm(0.2).n)));
    poe(c.microGotas, 0.65 * mm(0.25).g);
    poe(c.oleo, lim(m0.g * 1.1, 0, 1) * ola);
    poe(c.petequias, 0.85 * m0.i);
    poe(c.vasos, 0.7 * m0.i * (0.75 + 0.25 * pulso));
    c.fios.forEach((f, k) => poe(f, 0.95 * mm(0.3 * k).c * (1 - 0.8 * mm(0.3 * k).n)));
    poe(c.fiosHalo, 0.18 * mm(0.15).c * (1 - 0.8 * mm(0.15).n));
    poe(c.finos, 0.6 * mm(0.15).c * (1 - 0.8 * mm(0.15).n));
    poe(c.septos, 0.3 * mm(0.2).n);
    poe(c.nodSombra, 0.55 * mm(0.2).n); poe(c.nodCorpo, mm(0.2).n); poe(c.nodLuz, 0.6 * mm(0.2).n);
    poe(c.halo, 0.45 * m0.i * (0.55 + 0.45 * pulso));
    poe(c.borda, mm(0.2).n);
    // tamanho do conjunto (gordura +10%, inflamado +12%, cicatriz x0,90, cirrótico x0,80), respiração de 4 s e balanço
    const s = (1 + 0.10 * m0.g + 0.06 * m0.i - 0.06 * m0.c - 0.09 * m0.n) * (1 + 0.012 * Math.sin((2 * Math.PI * t) / 4) + 0.01 * m0.i * (pulso - 0.5));
    const sy = s * (1 + 0.18 * m0.g + 0.12 * m0.i + 0.10 * m0.c + 0.02 * m0.n); // arredonda: gordura +18% de altura, inflamado +12%, cicatriz e cirrose +10%
    piv.scale.set(s, sy, 1);
    piv.rotation.y = giro * Math.sin((2 * Math.PI * t) / 10);
  };
  animar(0);
  return { raiz, animar };
}

export const FIGADO_ESTADOS = {
  descricao: 'Fígado de frente em cinco estados (saudável, com gordura, inflamado, com cicatriz e cirrótico) e a progressão em laço de 20 s. O contorno e a fenda falciforme são os do sistema-digestivo (Gray 1224); cada estado entra por camadas recortadas pela silhueta: tinta amarela, gotas e brilho oleoso (gordura, com o conjunto 10% maior), vermelho vivo que pulsa com petéquias e halo (inflamação, desenho para explicar), fios brancos em rede com o fígado a 0,90 do tamanho (cicatriz), nódulos com anel de sombra e luz, septos pálidos e nódulos na borda com o fígado a 0,80 (cirrose). As ordens de claridade e de tamanho vêm do desenho da NIDDK e a cor e os nódulos da cirrose, das fotos de peça; o fígado gordo não tem foto de peça como referência.',
  criar: construirFigado,
  variantes: [{ estado: 'saudavel' }, { estado: 'gordura' }, { estado: 'inflamado' }, { estado: 'cicatriz' }, { estado: 'cirrotico' }, { estado: 'progressao' }],
  quadros: [1, 3, 7, 11, 15, 19], // 1 = o saudável parado; 3, 7, 11, 15 e 19 pegam a progressão no meio de cada transição
  fundo: 'violeta',
  enquadrar: [-15.2, -0.8, 14.9, 17.4], // o fígado ocupa a célula (o halo da inflamação e os nódulos da borda saem uns 0,6 cm do contorno)
};
