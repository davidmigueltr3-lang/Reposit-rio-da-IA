// GRUPOS DE PESSOINHAS (N7 do plano de câmera do vídeo "gordura no fígado", planos p24, p34 e p35): ícones planos de pessoa (cabeça e ombros, três tons, sem
// volume) em grade, para mostrar "poucas pessoas em 100" e "quase metade de 20". 1 unidade = 1 cm do desenho; a cena escala pela largura da grade
// (cem: 20 x 5, largura 46; vinte: 10 x 2, largura 23). NÃO são pessoas reais nem do elenco: são ícones genéricos, iguais entre si.
//
// SEM TEXTO (CONTRATO.md, regra 2): "3–5 EM 100", "ESTUDO: 45%" e "−10% OU MAIS" são da camada de legenda da cena. Aqui a contagem é só o número de
// ícones acesos: cem acende 3 firmes e mais 2 de meia luz (a faixa de 3 a 5, não um número só); vinte acende 9 (9 de 20 = 45%).
//
// CAMADAS (de baixo para cima): fileiras (um grupo por fileira, com pivô na base dela); em cada fileira os ícones APAGADOS numa malha só por tom (corpo, sombra,
//   luz, cabeça, brilho) e, por cima, os ícones que podem acender (corpo, sombra, luz, cabeça, brilho em tom quente ou verde-água), o halo, o anel que
//   estoura quando acende e a faísca de 4 pontas; no `vinte-apagado` uma barra de luz varre a grade. PIVÔS: a fileira sobe e desce em torno da base; o
//   ícone aceso cresce em torno dos pés.
// MOVIMENTO (tudo função pura de t, laços fechados em 12 s; esperas de 3, 4 e 6 s dividem 12):
//   as fileiras balançam 0,06 cm em 4 s com atraso de 0,9 rad por fileira (a grade respira como uma onda); cada ícone acende com ease.voltaOut em 0,5 s
//   (a 0,7 s uns dos outros no cem, a 0,4 s no vinte), com anel que abre em 0,6 s e faísca de 0,5 s, e o halo respira a cada 3 s; os de meia luz pulsam em
//   0,55 a 0,7 da opacidade; no fim todos apagam escalonados (0,12 s) entre 9,8 e 11,5 s; no apagado, uma barra de luz cruza a grade em 6 s (nasce e some
//   nas pontas, atraso de 0,1 por fileira).
// FIEL / ESTILIZADO: o grupo mostra só a proporção que o roteiro diz (3 a 5 em 100; 9 em 20); quem acende é escolhido à mão para espalhar, sem relação
//   com idade, sexo ou doença de ninguém. A cor quente (risco) e a verde-água (melhora) são códigos do desenho, não do dado.
// MEDIDO (folha 800x360, `folha.mjs --medir 1`): 0 erros, 0 células vazias, 0 cortadas; `indice.mjs` 0 erros e 0 avisos; camadas: nenhum solto sem dono;
//   `medir_movimento.mjs --todos 1`: nenhum salto visível; laço: quadro em t = 0 e em t = 12 IGUAIS pixel a pixel nas 3 variantes. DETALHE: 164 regiões e 27 cores na
//   mediana das 15 células (ABAIXO dos pisos de 170 e 50: LACUNA declarada; são ícones iguais em azul-violeta com um tom quente ou verde-água, e os quadros sem
//   ninguém aceso são só azul-violeta). ENCAIXE (estudo de encaixe): `ok` nos 4 fundos e nos humores fofinho, neutro e sério, `fraco` no tenso. LACUNAS: a peça escalada na cena não foi vista fora da folha.
import { naPaleta, tons } from '../kit/cor.js';
import { daPeca } from '../kit/camadas.js';
import { ease, lim, entre, surgeESome } from '../kit/anim.js';
import { retangulo, circulo, poligono, poligonos, grupo, halo, anel } from '../kit/forma.js';
import { brilho, estrela4 } from '../kit/detalhe.js';
import { arredondar } from './corpo_balanca.js';

const PASSO_X = 2.3, PASSO_Y = 3.4;
const PERIODO = 12;
const GRADES = { cem: { cols: 20, filas: 5 }, vinte: { cols: 10, filas: 2 }, dez: { cols: 5, filas: 2 } };
// quem acende (índice em ordem de leitura, fileira por fileira) e quando
const ACENDE = {
  cem: { firmes: [[24, 1.0], [53, 1.7], [77, 2.4]], meia: [[8, 4.2], [91, 4.8]], cor: 'risco' },
  vinte: { firmes: [[1, 1.2], [3, 1.6], [5, 2.0], [6, 2.4], [9, 2.8], [11, 3.2], [13, 3.6], [16, 4.0], [18, 4.4]], meia: [], cor: 'melhora' },
  dez: { firmes: [[1, 0.5], [7, 0.9], [9, 1.3]], meia: [], cor: 'risco' }, // 3 de 10 (a prevalência global de gordura no fígado, cerca de 30%): três acendem em tom quente, uma de cada vez
  apagado: { firmes: [], meia: [], cor: 'melhora' },
};

// CONTRASTE (as pessoinhas têm de ter contraste de cor com o fundo, senão não se leem): os ícones APAGADOS são claros (lavanda
// quase branca) para se lerem como pessoas em qualquer fundo da cena, e só os que ACENDEM têm cor quente ou verde-água saturada com halo. Antes o apagado era um
// azul-violeta médio quase igual ao fundo: razão de luminância 1,5 para 1 no "3 em 10" e 1,1 para 1 no "3–5 em 100" (humor sério). Piso medido no quadro
// real (tools de contraste da cena): apagado e aceso contra o fundo >= 3 para 1, e aceso contra apagado com matiz bem diferente mais halo.
const COR_ = {
  apagada: tons(naPaleta('#C4CBF0')), apagadaLuz: tons(naPaleta('#E6EAFF')), apagadaSombra: tons(naPaleta('#8B94CC')),
  risco: tons(naPaleta('#FF8A3D')), melhora: tons(naPaleta('#35E3BE')), branco: tons(naPaleta('#FFFFFF')), barra: tons(naPaleta('#FFFFFF')),
};
const HALOS = { risco: naPaleta('#FF7A55'), melhora: naPaleta('#7DF2D6') };
const ESCALA_ACESO = { cem: 1.3, dez: 1, vinte: 1, apagado: 1 }; // no cem (100 ícones pequenos) o aceso cresce 30% para se achar entre os claros
const proprios = (obj) => { obj.traverse((o) => { if (o.material) o.material = o.material.clone(); }); return obj; }; // clone antes de animar opacidade (ver corpo_celulas.js)
const poe = (obj, op) => { obj.traverse((o) => { if (o.material) { if (o.userData.op0 === undefined) o.userData.op0 = o.material.opacity; o.material.transparent = true; o.material.opacity = o.userData.op0 * op; o.visible = op > 0.003; } }); };

// geometria do ícone (pés em y = 0, 2,3 de altura): cabeça, corpo, e as faixas de luz e de sombra do corpo
const circ = (cx, cy, r, n = 14) => Array.from({ length: n }, (_, k) => [cx + Math.cos((2 * Math.PI * k) / n) * r, cy + Math.sin((2 * Math.PI * k) / n) * r]);
const CORPO = arredondar([[-0.82, 0], [0.82, 0], [0.82, 0.78], [0.5, 1.2], [-0.5, 1.2], [-0.82, 0.78]], 0.3, 4);
const LUZ = arredondar([[-0.82, 0.05], [-0.5, 0.05], [-0.5, 1.12], [-0.7, 0.86], [-0.82, 0.7]], 0.12, 3);
const SOMBRA = arredondar([[0.38, 0.03], [0.82, 0.03], [0.82, 0.78], [0.5, 1.2], [0.38, 1.2]], 0.14, 3);
const CABECA = circ(0, 1.74, 0.5);
const BRILHO = circ(-0.17, 1.9, 0.14, 8);
const deslocar = (pts, dx, dy) => pts.map(([x, y]) => [x + dx, y + dy]);

export function construirPessoinhas({ modo = 'cem', semente = 3 } = {}) {
  const g0 = GRADES[modo === 'cem' ? 'cem' : modo === 'dez' ? 'dez' : 'vinte'];
  const lista = ACENDE[modo === 'cem' || modo === 'vinte' || modo === 'dez' ? modo : 'apagado'];
  const raiz = grupo(`pessoinhas-${modo}`);
  const largura = g0.cols * PASSO_X, altura = g0.filas * PASSO_Y;
  const filas = [];
  const acesos = []; // { fila, g (grupo do ícone), aura, anel, faisca, t0, firme }
  const quem = new Map([...lista.firmes.map(([i, t]) => [i, { t, firme: true }]), ...lista.meia.map(([i, t]) => [i, { t, firme: false }])]);
  for (let f = 0; f < g0.filas; f++) {
    const y0 = (g0.filas - 1 - f) * PASSO_Y; // fileira 0 em cima
    const fila = grupo(`fila-${f + 1}`, [], { x: 0, y: y0 });
    const apCorpo = [], apLuz = [], apSombra = [], apCab = [], apBri = [];
    for (let c = 0; c < g0.cols; c++) {
      const i = f * g0.cols + c, x = (c - (g0.cols - 1) / 2) * PASSO_X;
      if (quem.has(i)) continue; // quem acende tem ícone próprio (por cima do apagado, no mesmo lugar)
      apCorpo.push(deslocar(CORPO, x, 0)); apLuz.push(deslocar(LUZ, x, 0)); apSombra.push(deslocar(SOMBRA, x, 0)); apCab.push(deslocar(CABECA, x, 0)); apBri.push(deslocar(BRILHO, x, 0));
    }
    fila.add(poligonos(apCorpo, COR_.apagada, { grad: 'v', forca: 0.3, z: 0 }), poligonos(apSombra, COR_.apagadaSombra, { grad: 'liso', op: 0.9, z: 0.01 }), poligonos(apLuz, COR_.apagadaLuz, { grad: 'liso', op: 0.9, z: 0.012 }),
      poligonos(apCab, COR_.apagada, { grad: 'r', forca: 0.4, z: 0.02 }), poligonos(apBri, COR_.apagadaLuz, { grad: 'liso', op: 0.9, z: 0.022 }));
    // ícones que acendem: o apagado por baixo e o aceso por cima, os dois com o pé em y = 0 da fileira
    for (let c = 0; c < g0.cols; c++) {
      const i = f * g0.cols + c;
      if (!quem.has(i)) continue;
      const x = (c - (g0.cols - 1) / 2) * PASSO_X, { t: t0, firme } = quem.get(i), cor = COR_[lista.cor];
      const apagado = grupo('apagado', [poligono(CORPO, COR_.apagada, { grad: 'v', forca: 0.3 }), poligono(SOMBRA, COR_.apagadaSombra, { op: 0.9, z: 0.01 }), poligono(LUZ, COR_.apagadaLuz, { op: 0.9, z: 0.012 }), poligono(CABECA, COR_.apagada, { grad: 'r', forca: 0.4, z: 0.02 }), poligono(BRILHO, COR_.apagadaLuz, { op: 0.9, z: 0.022 })], { x, z: 0.03 });
      const aceso = proprios(grupo('aceso', [poligono(CORPO, cor, { grad: 'v', forca: 0.45 }), poligono(SOMBRA, tons(cor.sombra), { op: 0.9, z: 0.01 }), poligono(LUZ, tons(cor.luz), { op: 0.9, z: 0.012 }), poligono(CABECA, cor, { grad: 'r', forca: 0.5, z: 0.02 }), poligono(BRILHO, COR_.branco, { op: 0.85, z: 0.022 })], { z: 0.06 }));
      const pivo = grupo('pivo-pe', [aceso], { x, z: 0.06 });
      const aura = daPeca(halo(2.6, HALOS[lista.cor], 0.7, { x, y: 1.2, z: 0.04 }));
      const aro = proprios(anel(0.7, 0.85, cor, { x, y: 1.2, z: 0.07, grad: 'liso', op: 0.9 }));
      const faisca = estrela4(0.55, tons(naPaleta('#FFF6D6')), { x: x + 0.9, y: 2.35, z: 0.08 });
      fila.add(apagado, aura, pivo, aro, faisca);
      acesos.push({ pivo, aceso, aura, aro, faisca, t0, firme, k: acesos.length });
    }
    // barra de luz que varre a grade (modo apagado)
    filas.push(fila);
    raiz.add(fila);
  }
  let barras = [];
  if (modo === 'apagado') {
    barras = filas.map((fila, f) => { const b = proprios(retangulo(0.7, PASSO_Y * 0.9, COR_.barra, { y: 1.15, z: 0.2, op: 0.22, raio: 0.3 })); fila.add(b); return b; });
  }

  const esc = ESCALA_ACESO[modo] || 1;
  const norm = (t0) => ((t0 % PERIODO) + PERIODO) % PERIODO;
  const animar = (t0) => {
    const t = norm(t0);
    filas.forEach((fila, f) => { fila.position.y = (g0.filas - 1 - f) * PASSO_Y + 0.06 * Math.sin((2 * Math.PI * t) / 4 - 0.9 * f); });
    acesos.forEach((a) => {
      const { t0: ta, firme, k } = a;
      const entra = entre(t, ta, ta + 0.5, ease.linear), sai = 1 - ease.in(entre(t, 9.8 + 0.12 * k, 10.6 + 0.12 * k, ease.linear));
      const luz = ease.voltaOut(entra) * sai, base = firme ? 1 : 0.55 + 0.15 * Math.sin((2 * Math.PI * t) / 3 + k);
      a.pivo.scale.set(Math.max(0, luz) * esc, Math.max(0, luz) * esc, 1); a.pivo.visible = luz > 0.003;
      poe(a.aceso, firme ? 1 : base);
      poe(a.aura, lim(luz, 0, 1) * (0.6 + 0.3 * Math.sin((2 * Math.PI * t) / 3 + k)) * (firme ? 1 : 0.7));
      const u = lim((t - ta) / 0.6), e = ease.out(u) * (t >= ta && t < ta + 0.6 ? 1 : 0);
      a.aro.scale.set(0.5 + 1.8 * e, 0.5 + 1.8 * e, 1); poe(a.aro, (1 - u) * (t >= ta && t < ta + 0.6 ? 1 : 0) * (firme ? 1 : 0.6));
      const dt = t - ta, f2 = dt > 0 && dt < 0.5 ? Math.sin((Math.PI * dt) / 0.5) : 0;
      a.faisca.scale.set(f2, f2, 1); a.faisca.rotation.z = t * 1.6 + k; a.faisca.visible = f2 > 0.01 && firme;
    });
    barras.forEach((b, f) => {
      const u = (((t / 6 - 0.1 * f) % 1) + 1) % 1, s = surgeESome(u, 0.12);
      b.position.x = -largura / 2 - 1 + (largura + 2) * u; b.scale.set(s, s, 1); b.visible = s > 0.01;
    });
  };
  animar(0);
  return { raiz, animar, largura, altura };
}

export const GRUPO_DE_PESSOINHAS = {
  descricao: 'Grupos de pessoinhas: ícones planos de pessoa (cabeça e ombros, três tons) em grade, sem texto. Dez (5 x 2) acende 3 em tom quente, uma a uma (3 em 10, o gancho do vídeo da gordura no fígado). Cem (20 x 5) acende 3 firmes e 2 de meia luz (a faixa de 3 a 5 em 100, em tom quente); vinte (10 x 2) acende 9 (9 em 20 = 45%, em verde-água); vinte-apagado (a grade de 20 parada, com uma barra de luz que a varre) serve de começo do vinte. As fileiras balançam como uma onda e cada ícone acende com ressalto, anel e faísca. A legenda ("3-5 EM 100", "ESTUDO: 45%") é da cena.',
  criar: construirPessoinhas,
  variantes: [{ modo: 'cem' }, { modo: 'vinte' }, { modo: 'apagado' }, { modo: 'dez' }],
  quadros: [1.6, 3.0, 5.0, 8.4, 10.6], // o 1º é o que o estudo de encaixe mede: já com um ícone aceso
  fundo: 'violeta',
  celula: [800, 360],
};
