// BARRA DE QUATRO FASES E RELÓGIO DE PAREDE (N6 do plano de câmera do vídeo "gordura no fígado", planos p19, p20 e p21): "essa cicatriz avança por fases, uma a cada
// sete anos". Um relógio de parede cuja ponteira longa dá SETE VOLTAS (uma por ano, sete lâmpadas contam) enquanto um trecho da barra de quatro trechos enche de
// cicatriz; a barra tem forma de barra e a escada (N5) tem forma de degraus, de propósito, para não se confundirem. 1 unidade = 1 cm do desenho; a cena escala pela largura
// da barra (18,3). Sem texto e sem números (CONTRATO.md, regra 2): "FIBROSE" e "7 ANOS" são da legenda da cena; o relógio tem só traços; os pontinhos de 1 a 4 sob a barra
// contam as fases.
//
// CAMADAS (de baixo para cima): relógio (sombra, aro em 3 tons, face, 60 traços, 12 traços grossos, ponteira de hora, ponteira longa, cubo, vidro, prego), sete lâmpadas de
//   ano e a barra: por trecho a calha de vidro escuro recortada com o enchimento que desliza (cor da fase, gradiente, fios brancos de cicatriz cada vez mais densos e, na
//   última fase, nódulos), brilho de borda; pontinhos de fase. PIVÔS: as duas ponteiras giram em torno do cubo do relógio; o enchimento entra por baixo da calha, vindo da
//   esquerda. MOVIMENTO (tudo função pura de t, laços fechados em 12 s; esperas de 3 s dividem 12):
//   fases: quatro fases de 1,5 s (início 0,5, 2,5, 4,5 e 6,5 s): em cada uma a ponteira longa dá 7 voltas com ease.inOut (acelera, passa de 4 voltas por segundo e freia: a
//     ponteira de hora dá UMA volta por fase, relógio de engrenagem 7 para 1, ESTILIZADO) e o trecho enche junto; a lâmpada de cada volta acende quando a volta fecha e
//     todas apagam antes da fase seguinte; depois de segurar, os trechos esvaziam de trás para a frente entre 9,8 e 11,6 s para o laço fechar;
//   primeira: só a 1ª fase, mais lenta (2,2 s); ultima: os três primeiros trechos já cheios e a 4ª fase enche escura (nódulos), depois só o 4º esvazia;
//   vazia: barra vazia e relógio parado, ponteira longa balançando 6 graus a cada 3 s e um reflexo no vidro.
// FIEL / ESTILIZADO: fiel ao que o roteiro diz (quatro fases, uma a cada sete anos, a última é a cirrose); o relógio de engrenagem 7 para 1, as cores das fases e a escala da
//   barra são desenho. NENHUM tempo individual vem daqui: "sete anos" é uma média de uma fonte (AASLD 2023), e a barra não afirma que toda pessoa avança assim.
// MEDIDO (folha 640x560, `folha.mjs --medir 1`): 0 erros, 0 células vazias, 0 cortadas; `indice.mjs` 0 erros e 0 avisos; camadas: nenhum solto sem dono; laço: quadro
//   em t = 0 e em t = 12 IGUAIS pixel a pixel nas 4 variantes (0 pixels com diferença acima de 8). `medir_movimento.mjs` acusa SALTO das duas ponteiras em t = 12,00 s nas
//   variantes fases, primeira e ultima: é só o laço voltando (28 voltas inteiras da longa e 4 da hora: a rotação acumulada volta a zero, o quadro é idêntico), não um salto visível.
//   DETALHE: 181 regiões e 50 cores na mediana das 20 células (nos pisos de 170 e 50; alvo 208 e 66); encaixe `ok` nos 4 fundos e nos 4 humores (antes de clarear a calha e pôr a moldura
//   clara em volta da placa, a barra SUMIA no fundo violeta e nos humores fofinho e neutro: o estudo de encaixe pegou). LACUNAS: a peça escalada na cena não foi vista fora da folha; o
//   relógio de engrenagem 7 para 1 é desenho.
import { naPaleta, tons } from '../kit/cor.js';
import { daPeca } from '../kit/camadas.js';
import { ease, lim, entre } from '../kit/anim.js';
import { retangulo, circulo, anel, poligono, poligonos, grupo, halo, rad } from '../kit/forma.js';
import { recortar, brilho, pontos } from '../kit/detalhe.js';
import { tubos, semCaixa } from './corpo_base.js';
import { rede } from './corpo_figado.js';

const PERIODO = 12;
const CX = 0, CY = 5.0, RAIO = 4.2; // relógio
const SEG_W = 4.3, SEG_G = 0.35, SEG_H = 2.4, BAR_Y = -3.0;
const X0 = -(4 * SEG_W + 3 * SEG_G) / 2;
export const BARRA = { largura: 4 * SEG_W + 3 * SEG_G };
const segX = (i) => X0 + SEG_W / 2 + i * (SEG_W + SEG_G);
const COR_ = {
  aro: tons(naPaleta('#7C5CFF')), face: tons(naPaleta('#FFF8EC')), traco: tons(naPaleta('#2B2560')), horaMao: tons(naPaleta('#2B2560')), minMao: tons(naPaleta('#E8403C')), cubo: tons(naPaleta('#2B2560')),
  calha: tons(naPaleta('#3A3380')), lampOff: tons(naPaleta('#463E96')), lampOn: tons(naPaleta('#FFD76A')), pino: tons(naPaleta('#9C8CFF')), fio: tons(naPaleta('#FFF1E6')),
  fases: [tons(naPaleta('#E9A9A0')), tons(naPaleta('#C98A86')), tons(naPaleta('#A8645F')), tons(naPaleta('#7A3420'))], nodulos: [naPaleta('#DC603A'), naPaleta('#C24E2D'), naPaleta('#E87B52')],
  sombra: tons(naPaleta('#14122E')), anelCor: tons(naPaleta('#FF8672')), placa: tons(naPaleta('#2F2A78')), borda: tons(naPaleta('#9C8CFF')), elo: tons(naPaleta('#9C8CFF')),
};
const proprios = (obj) => { obj.traverse((o) => { if (o.material) o.material = o.material.clone(); }); return obj; }; // clone antes de animar opacidade (ver corpo_celulas.js)
const poe = (obj, op) => { obj.traverse((o) => { if (o.material) { if (o.userData.op0 === undefined) o.userData.op0 = o.material.opacity; o.material.transparent = true; o.material.opacity = o.userData.op0 * op; o.visible = op > 0.003; } }); };

// u (0 a 1) em que 7 * ease.inOut(u) chega a k: a volta k fecha nesse ponto da fase
const inversa = (alvo) => { let a = 0, b = 1; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (ease.inOut(m) < alvo) a = m; else b = m; } return (a + b) / 2; };
const FECHA = Array.from({ length: 7 }, (_, j) => inversa((j + 1) / 7));

export function construirFases({ modo = 'fases', semente = 13 } = {}) {
  const raiz = grupo('barra-de-fases-e-relogio');
  // ---- relógio de parede ----
  const relogio = grupo('relogio', [], { x: CX, y: CY });
  const sombraRel = daPeca(circulo(RAIO * 1.04, COR_.sombra, { x: 0.25, y: -0.3, op: 0.3, z: -0.1, grad: 'liso' }));
  const aro = recortar(circulo(RAIO, COR_.aro, { grad: 'r', forca: 0.55 }), [circulo(RAIO * 0.93, tons(COR_.aro.sombra), { x: 0.12, y: -0.12, op: 0.7, z: 0.01 }), circulo(RAIO * 0.9, COR_.face, { grad: 'r', forca: 0.4, z: 0.02 }), anel(RAIO * 0.93, RAIO * 0.97, tons(COR_.aro.luz), { x: -0.05, y: 0.05, op: 0.7, z: 0.005 }), anel(RAIO * 0.885, RAIO * 0.915, COR_.anelCor, { z: 0.03, op: 0.95 })]);
  semCaixa(aro);
  const minTr = [], horaTr = [];
  for (let k = 0; k < 60; k++) {
    const a = rad(k * 6), dx = Math.sin(a), dy = Math.cos(a), grande = k % 5 === 0, r1 = RAIO * 0.84, r0 = r1 - (grande ? RAIO * 0.14 : RAIO * 0.06), hw = grande ? 0.1 : 0.04;
    (grande ? horaTr : minTr).push([[dx * r0 - dy * hw, dy * r0 + dx * hw], [dx * r1 - dy * hw, dy * r1 + dx * hw], [dx * r1 + dy * hw, dy * r1 - dx * hw], [dx * r0 + dy * hw, dy * r0 - dx * hw]]);
  }
  const tracos = grupo('tracos', [poligonos(minTr, COR_.traco, { grad: 'liso', op: 0.75, z: 0.04 }), poligonos(horaTr, COR_.traco, { grad: 'liso', z: 0.045 })]);
  const maoHora = grupo('ponteira-hora', [poligono([[-0.2, -0.7], [0.2, -0.7], [0.14, RAIO * 0.5], [0, RAIO * 0.56], [-0.14, RAIO * 0.5]], COR_.horaMao, { grad: 'h', forca: 0.4 })], { z: 0.08 });
  const maoMin = grupo('ponteira-longa', [poligono([[-0.13, -1.0], [0.13, -1.0], [0.08, RAIO * 0.78], [0, RAIO * 0.84], [-0.08, RAIO * 0.78]], COR_.minMao, { grad: 'h', forca: 0.5 }), poligono([[-0.22, -1.0], [0.22, -1.0], [0.2, -1.7], [-0.2, -1.7]], COR_.minMao, { z: 0.001 })], { z: 0.09 });
  const cubo = grupo('cubo', [circulo(0.3, COR_.cubo, { grad: 'r', forca: 0.5 }), circulo(0.1, tons(naPaleta('#FFFFFF')), { x: -0.09, y: 0.1, z: 0.01, op: 0.8 })], { z: 0.12 });
  const vidro = grupo('vidro', [brilho(0.9, { x: -1.9, y: 2.0, rot: 35, op: 0.5 })], { z: 0.15 });
  const prego = grupo('prego', [circulo(0.28, COR_.pino, { grad: 'r', forca: 0.5 }), circulo(0.09, tons(naPaleta('#FFFFFF')), { x: -0.08, y: 0.08, z: 0.01, op: 0.8 })], { y: RAIO + 0.45, z: -0.02 });
  relogio.add(sombraRel, aro, tracos, maoHora, maoMin, cubo, vidro, prego);
  // ---- sete lâmpadas de ano ----
  const lamps = Array.from({ length: 7 }, (_, j) => {
    const x = (j - 3) * 1.05, y = -0.35;
    return { off: circulo(0.22, COR_.lampOff, { x, y, z: 0.1 }), on: grupo('lampada', [proprios(circulo(0.22, COR_.lampOn, { grad: 'r', forca: 0.5 })), daPeca(halo(1.0, naPaleta('#FFD76A'), 0.7))], { x, y, z: 0.12 }) };
  });
  // ---- barra de quatro trechos ----
  const trechos = [];
  for (let i = 0; i < 4; i++) {
    const cor = COR_.fases[i], dens = [6, 12, 22, 36][i];
    const poly = [[0, -SEG_H / 2], [SEG_W, -SEG_H / 2], [SEG_W, SEG_H / 2], [0, SEG_H / 2]];
    const enche = grupo('enchimento', [
      retangulo(SEG_W + 0.05, SEG_H, cor, { ancora: [0, 0.5], grad: 'v', forca: 0.55 }),
      retangulo(SEG_W + 0.05, SEG_H * 0.3, tons(cor.luz), { ancora: [0, 0.5], y: SEG_H * 0.3, op: 0.5, z: 0.01 }),
      tubos(rede(poly, semente + i * 7, dens, 0.9, 2), 0.06, COR_.fio, { op: 0.9, z: 0.02 }),
      ...(i === 3 ? [daPeca(pontos(60, semente + 70, COR_.nodulos, { w: SEG_W, h: SEG_H * 0.9, x: SEG_W / 2, y: 0, rMin: 0.08, rMax: 0.17, op: 0.95, z: 0.03 }))] : []),
    ], { x: -SEG_W, z: 0.02 });
    const calha = recortar(retangulo(SEG_W, SEG_H, COR_.calha, { raio: SEG_H * 0.4, grad: 'v', forca: 0.4 }), [
      grupo('desloca', [enche], { x: -SEG_W / 2 }),
      retangulo(SEG_W * 0.9, 0.18, tons(naPaleta('#FFFFFF')), { y: SEG_H * 0.3, raio: 0.09, op: 0.22, z: 0.08 }),
      retangulo(SEG_W * 0.96, 0.1, tons(naPaleta('#14122E')), { y: -SEG_H * 0.44, raio: 0.05, op: 0.45, z: 0.08 }),
    ]);
    semCaixa(calha);
    const pino = Array.from({ length: i + 1 }, (_, k) => circulo(0.16, COR_.pino, { x: (k - i / 2) * 0.55, y: -SEG_H / 2 - 0.55, z: 0.05 }));
    const t = grupo(`trecho-${i + 1}`, [calha, ...pino], { x: segX(i), y: BAR_Y });
    raiz.add(t);
    trechos.push({ enche, t });
  }
  const placa = recortar(retangulo(BARRA.largura + 1.4, SEG_H + 2.6, COR_.placa, { x: 0, y: BAR_Y - 0.45, raio: 1.1, grad: 'v', forca: 0.5, op: 0.9 }), [retangulo(BARRA.largura + 0.9, 0.14, tons(COR_.placa.luz), { x: 0, y: BAR_Y + SEG_H / 2 + 0.55, raio: 0.07, op: 0.7, z: 0.01 })]);
  semCaixa(placa);
  const borda = retangulo(BARRA.largura + 1.7, SEG_H + 2.9, COR_.borda, { x: 0, y: BAR_Y - 0.45, raio: 1.25, grad: 'v', forca: 0.4, op: 0.85, z: -0.01 }); // moldura clara em volta da placa: a placa escura sumia sobre o fundo violeta
  const elos = [0, 1, 2].map((i) => circulo(0.17, COR_.elo, { x: segX(i) + (SEG_W + SEG_G) / 2, y: BAR_Y, z: 0.4 }));
  raiz.add(borda, placa, relogio, ...elos, ...lamps.flatMap((l) => [l.off, l.on]));

  // ---- linha do tempo por modo ----
  const norm = (t0) => ((t0 % PERIODO) + PERIODO) % PERIODO;
  const FASES = {
    fases: { inicio: [0.5, 2.5, 4.5, 6.5], dur: 1.5, ja: 0, fim: 9.8 },
    primeira: { inicio: [1.2, -9, -9, -9], dur: 2.2, ja: 0, fim: 9.8 },
    ultima: { inicio: [-9, -9, -9, 1.5], dur: 2.0, ja: 3, fim: 9.8 },
    vazia: { inicio: [-9, -9, -9, -9], dur: 1.5, ja: 0, fim: 9.8 },
  }[modo];
  const faseAtiva = (i) => FASES.inicio[i] > -5;
  const enchimento = (i, t) => {
    if (i < FASES.ja) return 1;
    if (!faseAtiva(i)) return 0;
    const s = FASES.inicio[i], sobe = ease.inOut(entre(t, s + 0.05, s + FASES.dur, ease.linear));
    const ordem = 3 - i, desce = 1 - ease.inOut(entre(t, FASES.fim + 0.15 * ordem, FASES.fim + 0.15 * ordem + 1.0, ease.linear));
    return sobe * desce;
  };
  const voltas = (t) => { // voltas acumuladas da ponteira longa (inteiras ao fim de cada fase)
    let v = 0;
    for (let i = 0; i < 4; i++) if (faseAtiva(i)) v += 7 * ease.inOut(entre(t, FASES.inicio[i], FASES.inicio[i] + FASES.dur, ease.linear));
    return v;
  };
  const animar = (t0) => {
    const t = norm(t0), v = voltas(t);
    const idle = modo === 'vazia' ? 6 * Math.sin((2 * Math.PI * t) / 3) : 0;
    maoMin.rotation.z = -rad(360 * v + idle);
    maoHora.rotation.z = -rad((360 * v) / 7 + idle / 7); // uma volta da hora por fase (7 voltas da longa)
    vidro.position.x = 0.35 * Math.sin((2 * Math.PI * t) / 6);
    trechos.forEach(({ enche }, i) => { const f = enchimento(i, t); enche.position.x = -SEG_W + SEG_W * f; enche.visible = f > 0.002; });
    // lâmpadas: acendem quando a volta fecha e apagam antes da próxima fase
    lamps.forEach((l, j) => {
      let b = 0;
      for (let i = 0; i < 4; i++) {
        if (!faseAtiva(i)) continue;
        const s = FASES.inicio[i], tc = s + FASES.dur * FECHA[j], fim = (i < 3 && faseAtiva(i + 1) ? FASES.inicio[i + 1] : FASES.fim) - 0.3;
        b = Math.max(b, ease.suave(entre(t, tc - 0.06, tc + 0.1, ease.linear)) * (1 - ease.suave(entre(t, fim, fim + 0.25, ease.linear))));
      }
      poe(l.on, b); l.off.visible = true;
    });
  };
  animar(0);
  return { raiz, animar };
}

export const BARRA_DE_FASES = {
  descricao: 'Barra de quatro fases com um relógio de parede, para "a cicatriz avança por fases, uma a cada sete anos": a ponteira longa do relógio dá sete voltas (sete lâmpadas contam, a ponteira de hora dá uma volta por fase) enquanto um trecho da barra enche de cicatriz, com fios brancos cada vez mais densos e nódulos na última fase. Variantes: fases (as quatro, em 12 s), primeira (só a primeira fase, devagar), ultima (três cheias e a quarta enche escura) e vazia. Sem texto nem números: "FIBROSE" e "7 ANOS" são da legenda da cena.',
  criar: construirFases,
  variantes: [{ modo: 'fases' }, { modo: 'primeira' }, { modo: 'ultima' }, { modo: 'vazia' }],
  quadros: [1.2, 3.4, 5.6, 7.6, 9.0],
  fundo: 'violeta',
  celula: [640, 560],
  enquadrar: [-10.4, -6.2, 10.4, 10.2],
};
