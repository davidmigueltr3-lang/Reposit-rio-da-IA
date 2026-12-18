// GRADE DE CÉLULAS (N4 do plano de câmera do vídeo "gordura no fígado"): 20 células do fígado (5 colunas x 4 fileiras, em favo), vistas de
// cima numa lâmina de vidro, para contar "menos de uma célula em vinte" e o que acontece depois: uma célula com gordura, sete, e a gordura que
// racha a célula e avermelha as vizinhas. ESQUEMÁTICO, estilo explicador (não é histologia): cada célula é um hexágono arredondado com núcleo roxo,
// grânulos e, quando enche, uma gota grande de gordura que EMPURRA o núcleo para a borda (como na esteatose de gotas grandes). 1 unidade = 1 cm do
// desenho (a cena escala pela largura da lâmina, 17,6).
//
// SEM TEXTO (CONTRATO.md, regra 2): "< 1 EM 20" e "NÍVEL n" são da camada de legenda da cena; aqui o limite aparece como moldura tracejada em volta
// de UMA célula (a que vale "um em vinte") e um anel que pulsa quando só ela está cheia.
//
// CAMADAS (de baixo para cima): lâmina (vidro com borda de luz), halo vermelho por célula (atrás); por célula, tudo recortado pelo hexágono dela:
//   corpo em 3 tons com luz de borda e brilho úmido, grânulos, tinta vermelha (inflamação), núcleo (corpo, nucléolo, brilho), gota de gordura
//   (gota grande, duas menores, micro, brilhos), rachadura; por cima: moldura tracejada do limite, anel da célula única e faíscas da rachadura.
// PIVÔS: cada célula gira/escala em torno do próprio centro; a moldura gira em torno da célula-limite; o núcleo e a gota saem do centro da célula
//   (o núcleo vai para a borda quanto mais gordura).
// MOVIMENTO (tudo função pura de t, laços fechados em 12 s; todos os movimentos de espera dividem 12: 3, 4 e 6 s, pulso de 1,5 s):
//   uma: só a célula-limite cheia (gota balança 0,04 cm em 4 s, a célula respira 1,2% em 6 s com atraso por célula, anel pulsa a cada 3 s);
//   sete: as outras seis enchem uma a uma (gota cresce com ease.voltaOut, o núcleo é empurrado, a célula incha 4% e assenta) e esvaziam no fim;
//   volta: parte das sete cheias e esvazia até uma, devolvendo o um em vinte, e enche de novo para fechar o laço;
//   inflamada: a célula-limite racha (rachadura cresce 0,6 s, 8 faíscas saem), avermelha e o vermelho se espalha por distância (0,5 s por
//   célula, as cheias avermelham mais), pulsa a cada 1,5 s e volta ao normal no fim; entrada: a lâmina e as células surgem escalonadas (0,06 s),
//   seguram e somem, para o mergulho que sai da superfície do fígado.
// FIEL / ESTILIZADO: fiel só no que o roteiro diz (a gordura entra na célula e empurra o núcleo; célula inflamada racha e avermelha); estilizado: o
//   hexágono (hepatócito real é poliédrico, 20 a 30 micra, sem gotas organizadas assim), as cores, a lâmina de vidro e o "em vinte" (a regra de 5%
//   é da fração de células com gordura e a grade só ilustra essa fração, não é amostra). Nenhum número de células ou de tempo vem daqui.
// MEDIDO (folha 640x480, `folha.mjs --medir 1`): 0 erros, 0 células vazias, 0 cortadas; `indice.mjs` 0 erros e 0 avisos; camadas: nenhum solto sem dono;
//   `medir_movimento.mjs --todos 1`: nenhum salto visível nas 4 variantes e no modo entrada; laço: quadro em t = 0 e em t = 12 IGUAIS pixel a pixel (0
//   pixels com diferença acima de 8) em sete, volta, inflamada e entrada. DETALHE: 361 regiões e 61 cores na mediana das 12 células (acima do piso de
//   170 e 50; alvo 208 e 66). TETO DE GRUPOS RECORTADOS: cada célula é um grupo recortado (stencil) e a folha tem teto de 254 por quadro: 4 variantes x 3
//   quadros x 20 células = 240; por isso a variante entrada fica fora da lista. LACUNAS: medida só no humor fofinho/violeta; o estudo de encaixe e a peça
//   com a lâmina escalada na cena não foram vistos fora da folha; a rachadura e a onda de vermelho são desenho (não há referência de célula rachando).
import { naPaleta, tons } from '../kit/cor.js';
import { aleatorio } from '../kit/aleatorio.js';
import { daPeca } from '../kit/camadas.js';
import { ease, lim, entre, surgeESome } from '../kit/anim.js';
import { retangulo, circulo, poligono, grupo, halo, anel } from '../kit/forma.js';
import { brilho, pontos, cabo } from '../kit/detalhe.js';
import { vol, tubos } from './corpo_base.js';

const COLS = 5, FILEIRAS = 4, R = 1.5, FOLGA = 0.12;
const SX = Math.sqrt(3) * (R + FOLGA), SY = 1.5 * (R + FOLGA);
const UNICA = 8; // a célula do "um em vinte" (fileira 1, coluna 3)
const ORDEM = [8, 0, 12, 6, 18, 4, 15]; // ordem em que as células enchem: a primeira é a única
export const LAMINA = { largura: 17.6, altura: 12.4 };
const PERIODO = 12;

const COR_ = {
  citoplasma: tons(naPaleta('#F29B8A')), nucleo: tons(naPaleta('#7A4FD8')), nucleolo: tons(naPaleta('#3F2A99')),
  gota: tons(naPaleta('#FFD66B')), gotaLuz: tons(naPaleta('#FFF1BF')), granulos: [naPaleta('#FFC4B0'), naPaleta('#C96C78'), naPaleta('#FFE3D6')],
  tinta: tons(naPaleta('#FF3A3A')), halo: naPaleta('#FF5A4A'), rachadura: tons(naPaleta('#5A0C1C')), rachaduraBorda: tons(naPaleta('#FFD2C4')),
  lamina: tons(naPaleta('#3B3590')), laminaBorda: tons(naPaleta('#9C8CFF')), moldura: tons(naPaleta('#FFE08A')), molduraNucleo: tons(naPaleta('#FFF6D6')),
  faisca: tons(naPaleta('#FF8A6A')),
};

// peças FORA de recortar() dividem material com toda forma de mesma opacidade (o kit guarda um por valor de op): clone antes de animar a opacidade, senão a animação de uma muda todas, inclusive as criadas depois
const proprios = (obj) => { obj.traverse((o) => { if (o.material) o.material = o.material.clone(); }); return obj; };
const poe = (obj, op) => { obj.traverse((o) => { if (o.material) { if (o.userData.op0 === undefined) o.userData.op0 = o.material.opacity; o.material.transparent = true; o.material.opacity = o.userData.op0 * op; o.visible = op > 0.003; } }); }; // `op` multiplica a opacidade de projeto de cada malha

// hexágono (ponta para cima) arredondado: 12 pontos de controle, vértices puxados para dentro e meio dos lados para fora
const HEX = (() => {
  const p = [];
  for (let k = 0; k < 6; k++) {
    const a = Math.PI / 2 + (k * Math.PI) / 3, b = a + Math.PI / 6;
    p.push([Math.cos(a) * R * 0.94, Math.sin(a) * R * 0.94], [Math.cos(b) * R * 0.87 * 1.03, Math.sin(b) * R * 0.87 * 1.03]);
  }
  return p;
})();

const centro = (i) => { const f = Math.floor(i / COLS), c = i % COLS; return [(c - 2 + (f % 2 ? 0.5 : 0) - 0.25) * SX, (1.5 - f) * SY]; };

export function construirGrade({ modo = 'uma', semente = 7 } = {}) {
  const raiz = grupo('grade-de-celulas');
  const conteudo = grupo('conteudo'); // a entrada escala o conjunto inteiro em torno do centro da lâmina
  raiz.add(conteudo);
  const lamina = grupo('lamina', [
    retangulo(LAMINA.largura, LAMINA.altura, COR_.lamina, { raio: 1.5, grad: 'v', forca: 0.55, z: -0.3 }),
    retangulo(LAMINA.largura - 0.5, 0.16, COR_.laminaBorda, { y: LAMINA.altura / 2 - 0.45, raio: 0.08, op: 0.55, z: -0.28 }),
    retangulo(0.16, LAMINA.altura - 2.4, COR_.laminaBorda, { x: -LAMINA.largura / 2 + 0.45, op: 0.35, raio: 0.08, z: -0.28 }),
    brilho(1.4, { x: -LAMINA.largura / 2 + 2.6, y: LAMINA.altura / 2 - 1.5, rot: 20, op: 0.35 }),
  ]);
  conteudo.add(lamina);
  const Rg = aleatorio(semente);
  const C = [];
  for (let i = 0; i < COLS * FILEIRAS; i++) {
    const [x, y] = centro(i), ang = Rg.faixa(0, Math.PI * 2);
    const g = grupo(`celula-${i + 1}`, [], { x, y });
    const aura = daPeca(halo(2.6, COR_.halo, 0.8, { z: -0.1 }));
    const dir = [Math.cos(ang), Math.sin(ang)];
    const nuc = grupo('nucleo', [
      circulo(0.54, COR_.nucleo, { grad: 'r', forca: 0.55, z: 0 }),
      circulo(0.17, COR_.nucleolo, { x: 0.1, y: -0.08, z: 0.01 }),
      circulo(0.1, tons(naPaleta('#FFFFFF')), { x: -0.2, y: 0.22, z: 0.02, op: 0.6 }),
    ], { z: 0.03 });
    const gota = grupo('gota', [
      circulo(0.98, COR_.gota, { grad: 'r', forca: 0.55, z: 0 }),
      circulo(0.62, COR_.gotaLuz, { x: -0.18, y: 0.2, grad: 'r', forca: 0.4, op: 0.5, z: 0.01 }),
      brilho(0.3, { x: -0.38, y: 0.4, rot: 35, op: 0.9 }),
      circulo(0.32, COR_.gota, { x: 0.82, y: -0.62, grad: 'r', forca: 0.5, z: 0.02 }), circulo(0.22, COR_.gota, { x: -0.78, y: -0.7, grad: 'r', forca: 0.5, z: 0.02 }), circulo(0.12, COR_.gotaLuz, { x: 0.35, y: 0.95, z: 0.02 }),
    ], { z: 0.05 });
    const crack = grupo('rachadura', [
      tubos([[[-0.95, 0.95], [-0.4, 0.4], [-0.55, -0.1], [0.1, -0.5], [-0.05, -1.0], [0.45, -1.3]], [[0.15, 0.2], [0.7, 0.05], [1.05, -0.4]]], 0.15, COR_.rachaduraBorda, { op: 0.9, z: 0 }),
      tubos([[[-0.95, 0.95], [-0.4, 0.4], [-0.55, -0.1], [0.1, -0.5], [-0.05, -1.0], [0.45, -1.3]], [[0.15, 0.2], [0.7, 0.05], [1.05, -0.4]]], 0.07, COR_.rachadura, { op: 1, z: 0.01 }),
    ], { z: 0.08 });
    let tinta, gran;
    const corpo = vol(HEX, COR_.citoplasma, {
      z: 0, semente: semente + i, n: 6, passo: 0.05, forca: 0.6, espec: [[-0.5, 0.62, 0.3, 30]],
      filhos: (S, b) => {
        gran = pontos(30, semente + 100 + i, COR_.granulos, { w: 2.5, h: 2.5, x: 0, y: 0, rMin: 0.04, rMax: 0.1, op: 0.5, z: 0 });
        tinta = poligono(S, COR_.tinta, { grad: 'd', forca: 0.4, op: 0.9, z: 0.1, proprio: true });
        return [gran, tinta, nuc, gota, crack];
      },
    });
    g.add(aura, corpo);
    conteudo.add(g);
    C.push({ g, aura, tinta, nuc, gota, crack, dir, x, y, d: Math.hypot(x - centro(UNICA)[0], y - centro(UNICA)[1]) / SX });
  }
  // moldura tracejada do limite (em volta da célula única), anel e faíscas
  const [ux, uy] = centro(UNICA);
  const poligonoMoldura = Array.from({ length: 7 }, (_, k) => { const a = Math.PI / 2 + (k * Math.PI) / 3; return [Math.cos(a) * R * 1.3, Math.sin(a) * R * 1.3]; });
  const moldura = grupo('moldura-limite', [proprios(cabo(poligonoMoldura, 0.1, COR_.moldura, COR_.molduraNucleo, { tracejado: [0.28, 0.2], z: 0 }))], { x: ux, y: uy, z: 0.4 });
  const aneis = grupo('anel-unica', [proprios(anel(R * 1.12, R * 1.2, COR_.moldura, { op: 0.9, grad: 'liso' })), daPeca(halo(2.4, naPaleta('#FFE08A'), 0.45))], { x: ux, y: uy, z: 0.45 });
  const faiscas = Array.from({ length: 8 }, () => circulo(0.14, COR_.faisca, { grad: 'r', forca: 0.4, proprio: true, z: 0.5 }));
  conteudo.add(moldura, aneis, ...faiscas);

  const norm = (t0) => ((t0 % PERIODO) + PERIODO) % PERIODO;
  const posOrdem = new Map(ORDEM.map((c, k) => [c, k]));
  // quanto cada célula está cheia (0 a 1, com ressalto) em t, por modo
  const cheia = (i, t) => {
    const k = posOrdem.get(i);
    if (k === undefined) return 0;
    if (i === UNICA) return 1;
    if (modo === 'sete') { const t0 = 1.5 + 0.8 * (k - 1); return ease.voltaOut(entre(t, t0, t0 + 0.7, ease.linear)) * (1 - ease.in(entre(t, 9.8 + 0.2 * (k - 1), 10.6 + 0.2 * (k - 1), ease.linear))); }
    if (modo === 'volta') { const ta = 1.5 + 0.55 * (7 - k), tb = 8.0 + 0.4 * (k - 1); return t < tb ? 1 - ease.inOut(entre(t, ta, ta + 0.7, ease.linear)) : ease.voltaOut(entre(t, tb, tb + 0.7, ease.linear)); } // esvazia as seis de trás para a frente e enche de novo (esvazia termina em 5,5 s, antes do primeiro reenchimento em 8,0 s)
    if (modo === 'inflamada') return 1;
    return 0;
  };
  const dMax = Math.max(...C.map((c) => c.d));
  const animar = (t0) => {
    const t = norm(t0);
    // entrada: a lâmina e as células surgem escalonadas (só no modo entrada)
    const entra = modo === 'entrada' ? ease.out(entre(t, 0.4, 1.6, ease.linear)) * (1 - ease.in(entre(t, 10.2, 11.4, ease.linear))) : 1;
    conteudo.scale.set(entra, entra, 1); conteudo.visible = entra > 0.004;
    let outras = 0, visU = 1;
    C.forEach((c, i) => {
      const f = cheia(i, t);
      if (i !== UNICA) outras = Math.max(outras, f);
      const vis = modo === 'entrada' ? ease.voltaOut(entre(t, 0.8 + 0.06 * i, 1.5 + 0.06 * i, ease.linear)) * (1 - ease.in(entre(t, 9.6 + 0.04 * i, 10.4 + 0.04 * i, ease.linear))) : 1;
      if (i === UNICA) visU = vis;
      // inflamação: onda a partir da célula única, por distância; as cheias avermelham mais; 1,5 s de pulso
      let verm = 0, rach = 0;
      if (modo === 'inflamada') {
        const sobe = ease.suave(entre(t, 2.0 + 0.5 * c.d, 2.9 + 0.5 * c.d, ease.linear)), desce = 1 - ease.suave(entre(t, 9.3 + 0.12 * (dMax - c.d), 10.3 + 0.12 * (dMax - c.d), ease.linear));
        verm = sobe * desce * (i === UNICA ? 1 : f > 0.5 ? 0.85 : 0.5) * (0.8 + 0.2 * (0.5 + 0.5 * Math.sin((2 * Math.PI * t) / 1.5 - c.d)));
        if (i === UNICA) rach = ease.out(entre(t, 1.6, 2.2, ease.linear)) * desce;
      }
      poe(c.tinta, verm);
      poe(c.aura, verm * 0.8);
      poe(c.crack, rach);
      c.crack.scale.set(0.5 + 0.5 * rach, 0.5 + 0.5 * rach, 1);
      // gota e núcleo: a gota cresce em torno do centro, o núcleo é empurrado para a borda
      const bob = 0.04 * Math.sin((2 * Math.PI * t) / 4 + i);
      c.gota.scale.set(Math.max(0, f), Math.max(0, f), 1); c.gota.visible = f > 0.003;
      c.gota.position.set(-0.15 * c.dir[0] * f, -0.15 * c.dir[1] * f + bob * f, 0.05);
      c.nuc.position.set(0.62 * c.dir[0] * Math.min(1, f) + 0.05 * Math.sin((2 * Math.PI * t) / 6 + i), 0.62 * c.dir[1] * Math.min(1, f) + 0.05 * Math.cos((2 * Math.PI * t) / 6 + i), 0.03);
      const inch = 1 + 0.012 * Math.sin((2 * Math.PI * t) / 6 + 0.7 * i) + 0.04 * Math.max(0, Math.min(1, f)) * (modo === 'sete' || modo === 'volta' ? 1 : 0) + 0.05 * verm;
      c.g.scale.set(inch * vis, inch * vis, 1); c.g.visible = vis > 0.004;
    });
    // moldura e anel (aparecem com só a célula única cheia)
    const so1 = 1 - Math.min(1, outras);
    moldura.rotation.z = 0.05 * Math.sin((2 * Math.PI * t) / 4);
    const ve = modo === 'inflamada' ? 0 : 1;
    moldura.scale.set(visU, visU, 1); poe(moldura, 0.9 * ve * lim(visU, 0, 1));
    const pulso = 0.5 + 0.5 * Math.sin((2 * Math.PI * t) / 3);
    aneis.scale.set((1 + 0.06 * pulso) * visU, (1 + 0.06 * pulso) * visU, 1); poe(aneis, so1 * ve * lim(visU, 0, 1) * (0.6 + 0.4 * pulso));
    // faíscas da rachadura
    faiscas.forEach((s, j) => {
      const dt = modo === 'inflamada' ? t - 2.0 : -1, a = (2 * Math.PI * j) / faiscas.length + 0.3;
      const u = lim(dt / 0.8), r = 0.9 + 2.0 * ease.out(u), esc = dt > 0 && dt < 0.8 ? surgeESome(u, 0.25) : 0;
      s.position.set(ux + Math.cos(a) * r, uy + Math.sin(a) * r, 0.5); s.scale.set(esc, esc, 1); s.visible = esc > 0.01;
    });
  };
  animar(0);
  return { raiz, animar };
}

export const GRADE_DE_CELULAS = {
  descricao: 'Grade de 20 células do fígado (5 x 4, em favo) numa lâmina de vidro, esquemática: uma célula com gordura (a gota grande empurra o núcleo para a borda), com moldura tracejada e anel marcando a única, sete cheias, a volta a uma só, e a célula que racha e avermelha as vizinhas em onda. Variantes: uma, sete, volta e inflamada; o modo `entrada` (a grade surge escalonada e some) existe em criar com modo entrada, fora da lista por causa do teto de grupos recortados da folha. Sem texto: a legenda "1 em 20" é da cena.',
  criar: construirGrade,
  variantes: [{ modo: 'uma' }, { modo: 'sete' }, { modo: 'volta' }, { modo: 'inflamada' }], // a variante `entrada` (criar({ modo: 'entrada' })) fica fora da lista: cada célula é um grupo recortado (stencil) e a folha tem teto de 254 grupos por quadro (CONTRATO.md, armadilha h): 4 variantes x 3 quadros x 20 células = 240
  quadros: [2.4, 5.4, 8.6],
  fundo: 'violeta',
  celula: [640, 480],
  enquadrar: [-9.0, -6.6, 9.0, 6.6],
};
