// Cérebro (vista lateral, lobo frontal à direita) e corte sagital mediano, desenhados SOBRE AS FORMAS REAIS de duas pranchas de Gray
// (1918, domínio público): contorno, lobos, sulcos, fissuras, cerebelo e tronco vêm medidos de ativos/corpo_formas.js (gerado por
// um script de extração a partir das pranchas Gray 728 e Gray 727). 1 unidade = 1 cm depois de K = 5 (16,7 cm).
// Variantes: "natural" (o hemisfério rosa inteiro com os sulcos reais: um volume só, sem emenda falsa entre os lobos), "lobos" (os
// 4 lobos coloridos, cada um com o seu volume, na ordem de pintura da prancha) e "corte" (face medial: corpo caloso, septo com o
// ventrículo atrás, fórnix, tálamo, hipotálamo, hipófise, pineal, tronco com aqueduto e 4º ventrículo, cerebelo com a árvore da vida).
// Sulcos pela receita sulcos() de corpo_base.js (vala que afina + lábio de luz do lado oposto à luz). O que NÃO vem das pranchas está
// marcado "(anatomia)": no corte, o tronco, o cerebelo, o hipotálamo e a hipófise, montados com as proporções de um adulto (a prancha
// 727 mostra o hemisfério com o tronco já cortado).
// Anima em laço de 6 s: o tecido respira com atraso entre os lobos e impulsos luminosos se desenham por caminhos reais (fascículo
// arqueado de Broca a Wernicke, faixas motora e sensitiva dos dois lados do sulco central, radiação óptica até o occipital).
import { COR, tons, naPaleta } from '../kit/cor.js';
import { circulo, elipse, grupo, empilhar, poligonos } from '../kit/forma.js';
import { estrela4, esfera } from '../kit/detalhe.js';
import { ease, entre, ciclo, surgeESome } from '../kit/anim.js';
import { P, BRANCO, tubo, sulcos, vol, volTubo, ancora, mover, comprimentos, pontoEm, frac, linhaQueSeDesenha, amostrar, afinando, inflar } from './corpo_base.js';
import { CEREBRO_LATERAL as CL, CEREBRO_MEDIAL as CM } from './corpo_formas.js';

export const PERIODO = 6; // segundos do laço
const K = 5;
const LUZ = [-0.55, 0.85];
const LL = Math.hypot(LUZ[0], LUZ[1]);
const LONGE = [-LUZ[0] / LL, -LUZ[1] / LL]; // para onde fica o lábio claro de uma vala: o lado oposto à luz

const centroide = (p) => [p.reduce((a, q) => a + q[0], 0) / p.length, p.reduce((a, q) => a + q[1], 0) / p.length];
const comp = (p) => { let s = 0; for (let i = 1; i < p.length; i++) s += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return s; };
const alisar = (p, vezes = 2) => { let q = p; for (let v = 0; v < vezes; v++) q = q.map((a, i) => (i === 0 || i === q.length - 1 ? a : [(q[i - 1][0] + a[0] * 2 + q[i + 1][0]) / 4, (q[i - 1][1] + a[1] * 2 + q[i + 1][1]) / 4])); return q; };

// (inflar, em corpo_base.js: as fissuras da prancha são traços de 1 a 2 mm, finos demais para ler na escala de uma folha)
// a face da frente (maior x) de uma forma alongada na vertical, recuada `dentro` unidades: onde corre a artéria basilar
function bordaFrente(S, n, recuo) {
  let y0 = 1e9, y1 = -1e9;
  for (const [, y] of S) { y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const out = [];
  for (let i = 0; i <= n; i++) {
    const y = y1 - (y1 - y0) * (0.1 + (0.8 * i) / n);
    let xm = -1e9;
    for (let j = 0; j < S.length; j++) { const [ax, ay] = S[j], [bx, by] = S[(j + 1) % S.length]; if ((ay > y) !== (by > y)) xm = Math.max(xm, ax + ((y - ay) * (bx - ax)) / (by - ay)); }
    if (xm > -1e9) out.push([xm - recuo, y]);
  }
  return out;
}
// linha do meio de uma faixa (o corpo caloso): para cada x, o meio entre as duas bordas de cima
function meioDaFaixa(S, x0, x1, passo) {
  const out = [];
  for (let x = x0; x <= x1 + 1e-9; x += passo) {
    const ys = [];
    for (let j = 0; j < S.length; j++) { const [ax, ay] = S[j], [bx, by] = S[(j + 1) % S.length]; if ((ax > x) !== (bx > x)) ys.push(ay + ((x - ax) * (by - ay)) / (bx - ax)); }
    ys.sort((a, b) => b - a);
    if (ys.length >= 2) out.push([x, (ys[0] + ys[1]) / 2]);
  }
  return out;
}
// impulso luminoso que se desenha por um caminho, com faísca na ponta
function rota(pts, cor, larg = 0.042) {
  const g = linhaQueSeDesenha(amostrar(pts, 8, false), larg, tons(cor.luz), { partes: 14, z: 0.03 });
  const p = pts[pts.length - 1];
  return { g, f: estrela4(0.1, tons(cor.luz), { x: p[0], y: p[1], z: 0.04 }) };
}
const animarRotas = (rotas, t) => rotas.forEach((r, i) => {
  const c = ciclo(t - i * 0.7, PERIODO);
  r.g.userData.revelar(entre(c, 0.05, 0.55, ease.inOut), 0.4);
  const nasc = entre(c, 0.47, 0.58, ease.suave) * (1 - entre(c, 0.62, 0.8, ease.inOut)); // abre suave, não de uma vez
  r.f.scale.setScalar(0.001 + 1.3 * nasc); r.f.rotation.z = nasc * 0.8;
});

function lateral({ estilo, semente, detalhe }) {
  const raiz = grupo('cerebro');
  const lobos = estilo === 'lobos', alto = detalhe === 'alto';
  const cor = lobos
    ? { frontal: tons(naPaleta('#FF7FB0')), parietal: tons(naPaleta('#B88CFF')), temporal: tons(naPaleta('#52D6E8')), occipital: tons(naPaleta('#FFB35C')), cb: tons(naPaleta('#6FDC9C')), tr: tons(naPaleta('#FFD66B')) }
    : { hemis: P.cerebro, cb: tons(naPaleta('#C46DD6')), tr: tons(naPaleta('#D58CE6')) };
  const corLobo = (n) => (lobos ? cor[n] : cor.hemis);
  const funda = lobos ? tons(COR.anil.sombra) : tons(tons(P.cerebro.sombra).sombra); // o fundo das fissuras e das emendas
  // com menos detalhe ficam os sulcos mais longos (os que desenham o padrão), não uma amostra qualquer
  const escolhe = (lista) => (alto ? lista : [...lista].sort((a, b) => comp(b) - comp(a)).slice(0, Math.ceil(lista.length * 0.55)));
  // hierarquia: os sulcos longos (o terço mais comprido de cada lobo: frontais, intraparietal, temporais) são mais largos e fundos que
  // os curtos; com todos iguais o padrão lia como "minhoca genérica" no teste às cegas
  const sulcosDo = (n) => {
    const lista = escolhe(CL.sulcos[n]), corte = [...lista].map(comp).sort((a, b) => b - a)[Math.floor(lista.length / 3)] || 0;
    return grupo('sulcos-' + n, [sulcos(lista.filter((s) => comp(s) < corte), corLobo(n), { larg: 0.026 }), sulcos(lista.filter((s) => comp(s) >= corte), corLobo(n), { larg: 0.042, lab: 0.6, corVala: tons(tons(corLobo(n).sombra).sombra), op: 0.85, z: 0.0006 })]);
  };

  // fissuras da prancha: M1 lateral (de Sylvius) e M2 central (de Rolando) são as fundas; M0, M3, M4 e M5 contornam o occipital
  // a lateral é a mais funda: mais larga, e o opérculo de cima faz sombra na borda de cima do lobo temporal (é o que separa o 'polegar')
  const M = CL.sulcosMaiores, fundas = [inflar(M[1], 0.024), inflar(M[2], 0.011)], rasas = [M[0], M[3], M[4], M[5]];
  const sombraTemporal = poligonos([inflar(M[1], 0.036)].map((m) => mover(m, 0.012, -0.06)), lobos ? tons(COR.anil.sombra) : tons(P.cerebro.sombra), { grad: 'liso', op: lobos ? 0.35 : 0.72 });
  const fissuras = grupo('fissuras', [
    sombraTemporal,
    poligonos([...fundas, ...rasas].map((m) => mover(m, LONGE[0] * 0.016, LONGE[1] * 0.016)), lobos ? BRANCO : tons(P.cerebro.luz), { grad: 'liso', op: lobos ? 0.35 : 0.75, z: 0.0002 }),
    poligonos(fundas, funda, { grad: 'liso', z: 0.0004 }),
    poligonos(rasas, lobos ? funda : tons(P.cerebro.sombra), { grad: 'liso', op: 0.9, z: 0.0004 }),
  ]);

  let hemis, lobosG;
  if (!lobos) {
    // um hemisfério só: os sulcos de cada lobo ficam num pivô próprio (respiram com atraso), recortados pelo contorno
    lobosG = CL.ordem.map((n) => ancora(...centroide(CL.lobos[n]), [sulcosDo(n)], 'lobo-' + n));
    hemis = vol(CL.contorno, cor.hemis, { n: 2, semente, forca: 0.55, espec: [[-0.75, 0.84, 0.09, 25], [-0.45, 1.0, 0.035, 25]], filhos: [...lobosG, fissuras] });
  } else {
    // na ordem de pintura da prancha: o lobo de cima cobre a parte do de baixo que passa por trás dele
    lobosG = CL.ordem.map((n, i) => ancora(...centroide(CL.lobos[n]), [vol(CL.lobos[n], cor[n], { n: 2, semente: semente + i + 1, forca: 0.5, filhos: [sulcosDo(n)] })], 'lobo-' + n));
    hemis = vol(inflar(CL.contorno, -0.03), funda, { n: 2, semente, rim: false, espec: [] }); // o que aparece nas emendas entre os lobos (recuado: na borda de fora não vira contorno quando o lobo encolhe ao respirar)
  }
  // cerebelo: contorno e folhas da prancha (as folhas são a textura que diz "cerebelo" de longe)
  const cb = vol(CL.cerebelo.contorno, cor.cb, { n: 2, semente: semente + 5, forca: 0.5, espec: [[-1.05, -0.56, 0.06, 15]], filhos: [sulcos(CL.cerebelo.folhas, cor.cb, { larg: 0.021, lab: 0.5, nome: 'folhas' })] });
  const cerebG = ancora(-0.5, -0.5, [cb], 'cerebelo');
  // tronco (anatomia): a prancha mostra só uma tira do bulbo (o resto fica atrás do cerebelo e do temporal); aqui a ponte faz a barriga
  // para a frente e o bulbo afina descendo para trás, com a frente da tira da prancha; passa ATRÁS do cerebelo, como de lado se vê
  const TRONCO_L = [[-0.02, -0.5], [0.06, -0.58], [0.1, -0.7], [0.06, -0.82], [-0.06, -0.92], [-0.17, -1.04], [-0.27, -1.14], [-0.33, -1.21], [-0.5, -1.22], [-0.47, -1.1], [-0.42, -0.98], [-0.36, -0.84], [-0.3, -0.68], [-0.27, -0.55]]; // desce até uns 5 mm abaixo do corte da prancha
  const tronco = vol(TRONCO_L, cor.tr, { n: 5, semente: semente + 6, forca: 0.5, espec: [[0.0, -0.68, 0.035, 20]], filhos: [sulcos([[[-0.08, -0.62], [0.0, -0.64], [0.07, -0.66]], [[-0.1, -0.72], [0.0, -0.74], [0.08, -0.76]]], cor.tr, { larg: 0.016, lab: 0.5 })] });
  const basilar = tubo(bordaFrente(TRONCO_L, 5, 0.035), 0.026, COR.vermelho, { z: 0.012, grad: 'liso', n: 4 });
  const troncoG = ancora(-0.12, -0.55, [tronco, basilar], 'tronco');

  // impulsos por caminhos reais (posições conferidas na grade da prancha 728)
  const rotas = [
    rota([[0.8, 0.12], [0.55, 0.33], [0.15, 0.47], [-0.3, 0.42], [-0.55, 0.22], [-0.45, 0.04]], COR.amarelo), // fascículo arqueado: Broca -> Wernicke
    rota([[-0.06, 1.13], [0.16, 0.99], [0.21, 0.82], [0.26, 0.68], [0.33, 0.48], [0.42, 0.3]], COR.rosa), // giro pré-central (motor), de cima para baixo
    rota([[0.12, 0.3], [0.04, 0.5], [-0.02, 0.7], [-0.07, 0.85], [-0.12, 1.0], [-0.32, 1.11]], COR.ciano), // giro pós-central (sensitivo), de baixo para cima
    rota([[0.15, -0.2], [-0.35, -0.16], [-0.85, -0.08], [-1.3, 0.08], [-1.5, 0.14]], COR.turquesa), // radiação óptica até o córtex visual
    rota([[1.35, 0.45], [1.1, 0.75], [0.75, 0.95], [0.4, 1.08]], BRANCO), // pré-frontal
  ];
  const brilhoTopo = elipse(0.7, 0.12, BRANCO, { x: -0.25, y: 1.04, rot: 8, z: 0.05, grad: 'liso', op: 0.16 });
  empilhar(raiz, [troncoG, cerebG, hemis, ...(lobos ? [...lobosG, fissuras] : []), ...rotas.map((r) => r.g), ...rotas.map((r) => r.f), brilhoTopo], 0.006);
  raiz.scale.set(K, K, 1);

  const animar = (t) => {
    // respiração do tecido: cada lobo atrasa em relação ao anterior (ação sobreposta), laço de 6 s
    lobosG.forEach((l, i) => { const s = 1 + 0.011 * Math.sin((2 * Math.PI * (t - i * 0.5)) / PERIODO * 3); l.scale.set(s, 1 / s, 1); });
    cerebG.rotation.z = 0.012 * Math.sin((2 * Math.PI * (t - 0.8)) / PERIODO * 3);
    troncoG.scale.y = 1 + 0.012 * Math.sin((2 * Math.PI * (t - 0.4)) / PERIODO * 3);
    animarRotas(rotas, t);
  };
  animar(0);
  return { raiz, animar };
}

function sagital({ semente }) {
  const raiz = grupo('cerebro-corte');
  const rosa = tons(naPaleta('#DA7ADA')), liquor = tons(naPaleta('#4A3FC0')), branca = tons(naPaleta('#FFF1FB'));
  // córtex da face medial (prancha 727): os sulcos dela são traços grossos fechados (vala) com o lábio claro deslocado para longe da luz
  const sulcosM = grupo('sulcos', [
    poligonos(CM.sulcos.map((s) => mover(s, LONGE[0] * 0.014, LONGE[1] * 0.014)), tons(rosa.luz), { grad: 'liso', op: 0.75 }),
    poligonos(CM.sulcos, tons(rosa.sombra), { grad: 'liso', op: 0.95, z: 0.0004 }),
    sulcos(CM.sulcosFinos, rosa, { larg: 0.026, z: 0.0008 }),
  ]);
  const cortex = vol(CM.contorno, rosa, { n: 2, semente, forca: 0.5, espec: [[-0.6, 0.82, 0.1, 25]], filhos: [sulcosM] });
  // diencéfalo (parede do 3º ventrículo), septo (por ele se vê o ventrículo lateral), corpo caloso, fórnix e tálamo: da prancha
  const dienc = vol(CM.diencefalo, tons(naPaleta('#E58BD8')), { n: 2, semente: semente + 1, rim: false, espec: [] });
  const septo = vol(CM.septo, liquor, { n: 2, semente: semente + 2, rim: false, espec: [] });
  const cc = vol(CM.corpoCaloso, branca, { n: 2, semente: semente + 3, forca: 0.45, espec: [[0.15, 0.36, 0.035, 8]] });
  const fx = alisar(CM.fornix);
  const fornix = volTubo(fx, afinando(fx.length, 0.06, 0.55), tons(naPaleta('#FBE3F6')), { n: 3 });
  const talamo = vol(CM.talamo, tons(naPaleta('#F28FDB')), { n: 2, semente: semente + 4, espec: [[-0.08, -0.07, 0.035, 20]] });
  const adesao = elipse(0.055, 0.04, tons(naPaleta('#FFB0E6')), { x: 0.0, y: -0.13, z: 0, grad: 'r', forca: 0.4 }); // aderência intertalâmica
  // (anatomia) hipotálamo sob o tálamo, corpo mamilar no fim do fórnix, quiasma óptico, comissura anterior, hipófise e pineal
  const hipotal = vol([[0.2, -0.2], [0.47, -0.18], [0.6, -0.3], [0.55, -0.43], [0.35, -0.45], [0.2, -0.37], [0.12, -0.28]], tons(naPaleta('#F590C4')), { n: 6, semente: semente + 5, rim: false, forca: 0.3, espec: [] });
  const mamilar = circulo(0.045, tons(naPaleta('#FFB3C6')), { x: 0.3, y: -0.42, grad: 'd', forca: 0.5 });
  const quiasma = elipse(0.065, 0.035, tons(naPaleta('#FFE9A8')), { x: 0.62, y: -0.41, rot: -20, grad: 'd', forca: 0.5 });
  const comissura = circulo(0.028, branca, { x: 0.54, y: -0.13, grad: 'd', forca: 0.4 });
  const hipofise = grupo('hipofise', [tubo([[0.46, -0.43], [0.48, -0.51], [0.5, -0.58]], 0.045, COR.laranja, { grad: 'liso', n: 4 }), esfera(0.07, COR.laranja, { x: 0.51, y: -0.64, z: 0.001 })]);
  const pineal = esfera(0.045, COR.verde, { x: -0.4, y: -0.17 });
  // (anatomia) tronco no corte: mesencéfalo (com os colículos atrás), ponte que abaula 1 cm para a frente e bulbo que afina; a parte
  // basilar da ponte, mais clara, com as fibras transversais; aqueduto e 4º ventrículo
  const TRONCO = [[0.2, -0.26], [0.13, -0.4], [0.14, -0.5], [0.24, -0.57], [0.3, -0.68], [0.3, -0.8], [0.22, -0.92], [0.06, -0.98], [-0.02, -1.04], [-0.07, -1.15], [-0.13, -1.3], [-0.17, -1.45], [-0.4, -1.45], [-0.4, -1.25], [-0.38, -1.05], [-0.3, -0.94], [-0.27, -0.78], [-0.29, -0.62], [-0.35, -0.52], [-0.32, -0.44], [-0.36, -0.36], [-0.3, -0.27], [-0.2, -0.22], [0.0, -0.25]];
  const corTr = tons(naPaleta('#BFA0F5')), corPonte = tons(naPaleta('#D6B8FF'));
  const PONTE = [[0.1, -0.54], [0.24, -0.57], [0.3, -0.68], [0.3, -0.8], [0.22, -0.92], [0.06, -0.97], [-0.03, -0.88], [-0.02, -0.66]];
  const fibras = sulcos([0, 1, 2, 3, 4].map((i) => { const y = -0.62 - i * 0.065; return [[-0.01, y + 0.015], [0.13, y], [0.27, y - 0.012]]; }), corPonte, { larg: 0.016, lab: 0.6 });
  const tronco = vol(TRONCO, corTr, { n: 6, semente: semente + 6, forca: 0.45, espec: [] });
  const ponte = vol(PONTE, corPonte, { n: 6, semente: semente + 9, forca: 0.45, espec: [[0.16, -0.66, 0.035, 20]], filhos: [fibras] });
  const basilar = tubo([[0.31, -0.98], [0.34, -0.8], [0.32, -0.62], [0.4, -0.5]], 0.03, COR.vermelho, { grad: 'liso', n: 4 });
  const aqueduto = tubo([[-0.16, -0.22], [-0.21, -0.36], [-0.25, -0.49], [-0.29, -0.61]], 0.028, liquor, { grad: 'liso', n: 4 });
  const quartoV = vol([[-0.29, -0.61], [-0.45, -0.69], [-0.58, -0.78], [-0.46, -0.9], [-0.38, -1.03], [-0.3, -0.93], [-0.27, -0.78]], liquor, { n: 4, semente: semente + 7, rim: false, espec: [] });
  const troncoG = ancora(0.0, -0.25, [tronco, ponte, basilar, aqueduto, quartoV], 'tronco');
  // (anatomia) cerebelo no corte: o verme em 9 lóbulos em leque, da língula (em cima, na frente) ao nódulo (embaixo, na frente),
  // separados por fissuras que entram até perto do centro branco: a mais funda é a primária (entre o culme e o declive), depois a
  // horizontal. A árvore da vida sai do centro para dentro de cada lóbulo e se abre em galhos; folhas rasas na borda de cada lóbulo.
  const VERME = [[-0.33, -0.6], [-0.42, -0.52], [-0.6, -0.46], [-0.85, -0.44], [-1.1, -0.47], [-1.3, -0.56], [-1.4, -0.72], [-1.36, -0.9], [-1.2, -1.04], [-0.98, -1.1], [-0.75, -1.08], [-0.55, -1.0], [-0.45, -0.92], [-0.58, -0.78], [-0.45, -0.68]];
  const CV = [-0.74, -0.76]; // centro branco (corpo medular), perto do fastígio
  const FISS = [[0.07, 0.1], [0.16, 0.12], [0.33, 0.25], [0.45, 0.12], [0.56, 0.21], [0.67, 0.13], [0.79, 0.17], [0.9, 0.12]]; // [fração do arco, profundidade]
  const arco = amostrar(VERME.slice(1, 13), 24, false), La = comprimentos(arco), tot = La[La.length - 1];
  const limites = [0, ...FISS.map((f) => f[0]), 1];
  const paraFora = ([x, y]) => { const dx = x - CV[0], dy = y - CV[1], l = Math.hypot(dx, dy) || 1; return [dx / l, dy / l]; };
  const noArco = (u) => { const p = pontoEm(arco, La, u); return [p.x, p.y]; };
  const borda = arco.map((p, i) => {
    const u = La[i] / tot, k = Math.max(0, limites.findIndex((b) => b > u) - 1), a = limites[k], b = limites[k + 1], v = (u - a) / (b - a);
    const larg = (b - a) * tot, lobo = Math.min(0.032, 0.13 * larg) * Math.pow(Math.sin(Math.PI * v), 0.8);
    const folha = 0.006 * Math.sin((2 * Math.PI * La[i]) / 0.05) * Math.sin(Math.PI * v); // folhas rasas sobre o lóbulo
    const [nx, ny] = paraFora(p);
    return [p[0] + nx * (lobo + folha), p[1] + ny * (lobo + folha)];
  });
  const contornoVerme = [...borda, ...amostrar([VERME[12], VERME[13], VERME[14], VERME[0], VERME[1]], 10, false).slice(1, -1)];
  const fissuras = FISS.map(([f, d]) => { const [x, y] = noArco(f), [nx, ny] = paraFora([x, y]); return [[x + nx * 0.02, y + ny * 0.02], [x - nx * d * 0.5, y - ny * d * 0.5], [x - nx * d, y - ny * d]]; });
  const folhas = [];
  for (let s = 0.03; s < tot - 0.03; s += 0.055) {
    const u = s / tot;
    if (limites.some((b) => Math.abs(b - u) * tot < 0.03)) continue; // não encosta numa fissura
    const [x, y] = noArco(u), [nx, ny] = paraFora([x, y]);
    folhas.push([[x + nx * 0.02, y + ny * 0.02], [x - nx * 0.05, y - ny * 0.05]]);
  }
  const corArvore = tons(naPaleta('#FBE3F6'));
  const arvore = [circulo(0.075, corArvore, { x: CV[0] + 0.03, y: CV[1], grad: 'liso' })];
  limites.slice(0, -1).forEach((a, k) => {
    const b = limites[k + 1], [qx, qy] = noArco((a + b) / 2), dx = qx - CV[0], dy = qy - CV[1];
    const T = [CV[0] + dx * 0.74, CV[1] + dy * 0.74];
    arvore.push(tubo([[CV[0] + 0.03, CV[1]], [CV[0] + dx * 0.4, CV[1] + dy * 0.4], T], [0.05, 0.03, 0.014], corArvore, { grad: 'liso', n: 4 }));
    const M = [CV[0] + dx * 0.55, CV[1] + dy * 0.55], L = Math.hypot(dx, dy) * 0.24;
    [-1, 1].forEach((s) => { const ang = Math.atan2(dy, dx) + s * 0.55; arvore.push(tubo([M, [M[0] + Math.cos(ang) * L, M[1] + Math.sin(ang) * L]], [0.02, 0.01], corArvore, { grad: 'liso', n: 3 })); });
  });
  const corCb = tons(naPaleta('#C46DD6'));
  const verme = vol(contornoVerme, corCb, { n: 1, semente: semente + 8, forca: 0.5, espec: [[-1.0, -0.55, 0.05, 15]], filhos: [sulcos(folhas, corCb, { larg: 0.013, lab: 0.5 }), sulcos(fissuras, corCb, { larg: 0.03, lab: 0.45, corVala: tons(corCb.sombra).sombra }), ...arvore] });
  const cerebG = ancora(-0.45, -0.7, [verme], 'cerebelo');
  // artéria pericalosa (sobre o corpo caloso) e seio sagital superior (azul, na borda de cima)
  const [ccx, ccy] = centroide(CM.corpoCaloso);
  const pericalosa = tubo(CM.corpoCaloso.slice(45, 71).filter((_, i) => i % 2 === 0).map(([x, y]) => { const dx = x - ccx, dy = y - ccy, l = Math.hypot(dx, dy) || 1; return [x + (dx / l) * 0.045, y + (dy / l) * 0.045]; }), 0.022, COR.vermelho, { grad: 'liso', n: 4, op: 0.85 });
  const [kx, ky] = centroide(CM.contorno);
  const topo = CM.contorno.filter(([x, y]) => y > 0.62 && x > -1.25 && x < 1.25).sort((a, b) => a[0] - b[0]).filter((_, i) => i % 2 === 0);
  const seio = tubo(topo.map(([x, y]) => { const dx = x - kx, dy = y - ky, l = Math.hypot(dx, dy) || 1; return [x - (dx / l) * 0.03, y - (dy / l) * 0.03]; }), 0.045, P.veia, { grad: 'liso', op: 0.8, n: 4 });
  // impulsos pelo corpo caloso (nos dois sentidos) e líquor: ventrículo lateral -> forame -> 3º ventrículo -> aqueduto -> 4º ventrículo
  const meio = [[-0.6, 0.09], ...meioDaFaixa(CM.corpoCaloso, -0.42, 0.8, 0.08), [0.9, -0.01]];
  const trato = linhaQueSeDesenha(amostrar(meio, 4, false), 0.045, tons(COR.amarelo.luz), { partes: 14, z: 0.05 });
  const trato2 = linhaQueSeDesenha(amostrar([...meio].reverse(), 4, false), 0.036, tons(COR.ciano.luz), { partes: 14, z: 0.05 });
  const rotaL = amostrar([[-0.27, 0.01], [-0.1, 0.11], [0.15, 0.16], [0.38, 0.1], [0.49, -0.02], [0.48, -0.14], [0.32, -0.25], [0.05, -0.29], [-0.17, -0.24], [-0.23, -0.4], [-0.27, -0.57], [-0.42, -0.76]], 6, false), Ll = comprimentos(rotaL);
  const gotas = [0, 1, 2, 3, 4].map(() => circulo(0.034, tons(naPaleta('#CFD4FF')), { z: 0.05, grad: 'r', forca: 0.5, op: 0.9 }));
  const faiscas = [meio[meio.length - 1], meio[0]].map(([x, y]) => estrela4(0.1, tons(COR.amarelo.luz), { x, y, z: 0.06 }));
  const brilho = elipse(0.65, 0.11, BRANCO, { x: 0.15, y: 1.0, rot: 2, z: 0.06, grad: 'liso', op: 0.16 });
  empilhar(raiz, [cerebG, cortex, troncoG, dienc, septo, cc, fornix, talamo, adesao, hipotal, mamilar, quiasma, comissura, hipofise, pineal, pericalosa, seio, trato, trato2, ...gotas, ...faiscas, brilho], 0.004);
  // (a ordem acima é a da profundidade: o cerebelo passa por baixo do occipital, o tronco fica na frente da face medial e atrás do diencéfalo)
  raiz.scale.set(K, K, 1);
  const animar = (t) => {
    const c1 = ciclo(t, PERIODO), c2 = ciclo(t - 2.2, PERIODO);
    trato.userData.revelar(entre(c1, 0.05, 0.5, ease.inOut), 0.45);
    trato2.userData.revelar(entre(c2, 0.05, 0.5, ease.inOut), 0.45);
    faiscas[0].scale.setScalar(0.001 + 1.2 * entre(c1, 0.44, 0.55, ease.suave) * (1 - entre(c1, 0.6, 0.8))); // abre suave, não de uma vez
    faiscas[1].scale.setScalar(0.001 + 1.2 * entre(c2, 0.44, 0.55, ease.suave) * (1 - entre(c2, 0.6, 0.8)));
    gotas.forEach((g, i) => { const u = frac(t / PERIODO + i / 5), p = pontoEm(rotaL, Ll, u); g.position.set(p.x, p.y, 0.05); g.scale.setScalar(Math.max(0.001, (0.75 + 0.35 * Math.sin(Math.PI * u)) * surgeESome(u))); }); // nasce e some: o laço não teleporta
    troncoG.scale.y = 1 + 0.012 * Math.sin((2 * Math.PI * (t - 0.4)) / PERIODO * 3);
    cerebG.rotation.z = 0.012 * Math.sin((2 * Math.PI * (t - 0.8)) / PERIODO * 3);
  };
  animar(0);
  return { raiz, animar };
}

export function construirCerebro({ estilo = 'natural', semente = 5, detalhe = 'alto' } = {}) {
  if (estilo === 'corte') return sagital({ semente });
  return lateral({ estilo, semente, detalhe });
}
