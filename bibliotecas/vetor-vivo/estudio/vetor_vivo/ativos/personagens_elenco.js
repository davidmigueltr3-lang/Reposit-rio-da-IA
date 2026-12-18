// Os seis personagens do elenco, em recortes planos "vetor vivo" (v2): medidas, cores, roupa, cabelo e acessórios de cada um.
// Reaproveita a montagem de personagens_rig.js. Nomes e papéis seguem o elenco do estilo leve (Nico, Bia, Tico, Vô Zé, Dra. Lia, Seu Bruno);
// a geometria é desenhada do zero, nada vem dos modelos 3D de lá nem de personagem de terceiros.
// Cada construtor de roupa devolve { corpo: [...peças do tronco], sec: { pivôs que seguem com atraso } }; cada construtor de cabeça devolve
// { tras, frente, base, acessorios, sec } em coordenadas da cabeça (centro = origem, unidade = metro, R = raio).
import { COR, PELE, CABELO, tons, mistura, naPaleta } from '../kit/cor.js';
import { retangulo, elipse, circulo, caminho, poligono, anel, grupo, pivo, rad } from '../kit/forma.js';
import { recortar, volume, arco as arcoLuz, listras, estrela4 } from '../kit/detalhe.js';
import { curva, fita, blob, pArco, suavizar, suave, camadas, corpoVolume, montar, resolver, aplicar, EXPRESSOES } from './personagens_rig.js';

// ---------- peças de roupa e cabelo ----------
function formaTorso({ wS, wW, wM, Lt }, cor, o = {}) {
  const k = 0.03;
  return caminho([
    ['m', -wW, 0.02], ['q', -wW, 0, -wW + k, 0], ['l', wW - k, 0], ['q', wW, 0, wW, 0.02],
    ['c', wM, Lt * 0.35, wS, Lt * 0.6, wS, Lt - 0.07],
    ['q', wS, Lt, wS - 0.08, Lt], ['l', -wS + 0.08, Lt], ['q', -wS, Lt, -wS, Lt - 0.07],
    ['c', -wS, Lt * 0.6, -wM, Lt * 0.35, -wW, 0.02], ['z'],
  ], cor, { grad: 'v', forca: 0.45, ...o });
}
const larguraTorso = ({ wS, wW, wM }) => Math.max(wS, ((wM + wW) / 2) * 0.95);
const torsoVol = (c, cor, extras, lado = 'esq') => corpoVolume(formaTorso(c, cor), cor, { x0: -larguraTorso(c), x1: larguraTorso(c), y0: 0, y1: c.Lt, extras, lado });
const cap = (w, h, cor, o = {}) => retangulo(w, h, cor, { ancora: [0.5, 1], raio: Math.min(w, h) / 2, grad: 'h', forca: 0.4, ...o });
const luzDe = (t) => tons(t.luz);
const BRANCO_SUAVE = suave({ ...COR.branco, luz: tons(naPaleta('#FFFFFF')).base }, 0.4);   // jaleco e mangas: sombra fraca, para não virar lilás
const sombraDe = (t) => tons(t.sombra);
const pontos = (R, pts) => pts.map(([x, y]) => [x * R, y * R]);
// leva as peças para um pivô com o eixo em (x, y) (as peças continuam desenhadas em coordenadas absolutas)
function emPivo(x, y, filhos, o = {}) {
  for (const f of filhos) { f.position.x -= x; f.position.y -= y; }
  return pivo(x, y, filhos, o);
}
// gola/capuz: anel em volta do pescoço com sombra por dentro e luz na borda
const capuz = (c, cor) => recortar(elipse(c.wS * 0.66, 0.09, sombraDe(cor), { y: c.Lt - 0.012, grad: 'liso' }), [
  elipse(c.wS * 0.5, 0.06, tons(sombraDe(cor).sombra), { y: c.Lt, z: 0.003, grad: 'liso' }),
  arcoLuz(c.wS * 0.5, c.wS * 0.6, 195, 345, luzDe(cor), { y: c.Lt - 0.012, z: 0.004, esc: [1, 0.12] }),
]);
// cordões que seguem o corpo com atraso: pivôs no pescoço
const cordoes = (c, cordao) => [-1, 1].map((s) => {
  const L = 0.15 - (s > 0 ? 0.03 : 0);
  return pivo(s * 0.052, c.Lt - 0.04, [cap(0.022, L, cordao, { z: 0.012, grad: 'h' }), circulo(0.014, tons(cordao.sombra), { y: -L + 0.003, z: 0.013, grad: 'liso' })]);
});

function moletom(c, cor, { cordao = COR.branco, ombreira = true, acento = null } = {}) {
  const { wS, wW, Lt } = c, sb = sombraDe(cor), lz = luzDe(cor);
  const extras = [
    fita([[-wS * 0.5, Lt - 0.02], [-wS * 0.8, Lt * 0.66], [-wS * 0.96, Lt * 0.52]], 0.011, sb, { ponta: 0.3 }),
    fita([[wS * 0.5, Lt - 0.02], [wS * 0.8, Lt * 0.66], [wS * 0.96, Lt * 0.52]], 0.011, sb, { ponta: 0.3 }),
    fita([[-wW * 0.75, Lt * 0.38], [-wW * 0.25, Lt * 0.29], [wW * 0.05, Lt * 0.34]], 0.014, sb, { ponta: 0.15 }),
    fita([[wW * 0.25, Lt * 0.42], [wW * 0.7, Lt * 0.32]], 0.012, sb, { ponta: 0.15 }),
    fita([[-wS * 0.9, Lt * 0.9], [-wS * 0.4, Lt * 0.97]], 0.016, lz, { ponta: 0.2 }),
  ];
  if (ombreira) extras.push(retangulo(wS * 1.5, 0.045, lz, { y: Lt * 0.7, raio: 0.02, grad: 'liso', z: 0.002 }));
  if (acento) extras.push(retangulo(wS * 1.5, 0.018, acento, { y: Lt * 0.7 - 0.04, grad: 'liso', z: 0.003 }), retangulo(wS * 1.5, 0.01, tons(acento.sombra), { y: Lt * 0.7 - 0.058, grad: 'liso', z: 0.003 }));
  const bolso = recortar(poligono([[-wW * 0.55, Lt * 0.3], [wW * 0.55, Lt * 0.3], [wW * 0.66, Lt * 0.06], [-wW * 0.66, Lt * 0.06]], sb, { grad: 'v', forca: 0.35 }), [
    fita([[-wW * 0.55, Lt * 0.3], [wW * 0.55, Lt * 0.3]], 0.014, lz, { ponta: 0.4, z: 0.003 }),
    fita([[-wW * 0.55, Lt * 0.3], [-wW * 0.66, Lt * 0.06]], 0.011, tons(sb.sombra), { ponta: 0.4, z: 0.003 }),
    fita([[wW * 0.55, Lt * 0.3], [wW * 0.66, Lt * 0.06]], 0.011, tons(sb.sombra), { ponta: 0.4, z: 0.003 }),
  ]);
  return {
    corpo: [torsoVol(c, cor, extras), volume(2 * wW - 0.012, 0.055, sb, { raio: 0.025, y: 0.028, z: 0.002 }), bolso, capuz(c, cor)],
    sec: { cordoes: cordoes(c, cordao) },
  };
}

function cardigan(c, cor, camisa) {
  const { wS, wW, Lt } = c, sb = sombraDe(cor), lz = luzDe(cor);
  const extras = [
    fita([[-wS * 0.55, Lt - 0.03], [-wS * 0.85, Lt * 0.6]], 0.011, sb, { ponta: 0.3 }),
    fita([[wS * 0.55, Lt - 0.03], [wS * 0.85, Lt * 0.6]], 0.011, sb, { ponta: 0.3 }),
    fita([[-wW * 0.8, Lt * 0.35], [-wW * 0.3, Lt * 0.27]], 0.013, sb, { ponta: 0.2 }),
    ...[0.3, 0.46, 0.62].map((u) => fita([[-wS * 0.85, Lt * u], [-wS * 0.3, Lt * (u + 0.07)]], 0.008, lz, { ponta: 0.3 })),
    ...[0.3, 0.46, 0.62].map((u) => fita([[wS * 0.3, Lt * (u + 0.07)], [wS * 0.85, Lt * u]], 0.008, lz, { ponta: 0.3 })),
  ];
  const sCam = sombraDe(camisa);
  return {
    corpo: [
      torsoVol(c, cor, extras),
      recortar(poligono([[-0.078, Lt - 0.005], [0.078, Lt - 0.005], [0.052, 0.015], [-0.052, 0.015]], camisa, { grad: 'v', forca: 0.4 }), [
        retangulo(0.022, Lt, tons(suave(camisa, 0.5)), { x: 0.055, y: Lt / 2, z: 0.003, grad: 'liso' }),
        ...[0.2, 0.34, 0.48].map((u) => circulo(0.012, tons(COR.marrom.base), { x: 0, y: Lt * u, z: 0.004, grad: 'd' })),
      ]),
      poligono([[-0.078, Lt - 0.005], [-0.012, Lt - 0.078], [-0.13, Lt - 0.06]], luzDe(camisa), { grad: 'v' }),
      poligono([[0.078, Lt - 0.005], [0.012, Lt - 0.078], [0.13, Lt - 0.06]], luzDe(camisa), { grad: 'v' }),
      volume(0.11, 0.09, sb, { x: -wW * 0.62, y: Lt * 0.2, raio: 0.02 }),
      volume(0.11, 0.09, sb, { x: wW * 0.62, y: Lt * 0.2, raio: 0.02 }),
      ...[0.1, 0.22, 0.34].map((u) => circulo(0.014, tons(camisa.sombra), { x: 0.082, y: Lt * u + 0.04, grad: 'd' })),
      volume(2 * wW - 0.01, 0.05, sb, { raio: 0.02, y: 0.026 }),
    ],
    sec: {},
  };
}

function jaleco(c, cor) {
  const { wS, wW, wM, Lt } = c, L = 0.34, hw = wW + 0.09, sb = sombraDe(cor), lz = luzDe(cor);
  const saiaForma = caminho([
    ['m', -hw, -L], ['l', hw, -L], ['c', hw - 0.015, -L * 0.45, wW + 0.005, 0, wW + 0.01, 0.06], ['l', -wW - 0.01, 0.06], ['c', -wW - 0.005, 0, -hw + 0.015, -L * 0.45, -hw, -L], ['z'],
  ], cor, { grad: 'v', forca: 0.35 });
  const saia = emPivo(0, 0.0, [recortar(saiaForma, [
    retangulo(hw * 0.7, L * 1.2, sb, { x: hw * 0.62, y: -L * 0.45, raio: 0.08, z: 0.003, grad: 'liso' }),
    fita([[0, 0.04], [0.004, -L]], 0.013, sb, { ponta: 0.4, z: 0.005 }),
    fita([[-hw * 0.7, -L * 0.3], [-hw * 0.55, -L * 0.8]], 0.01, lz, { ponta: 0.3, z: 0.005 }),
    retangulo(0.12, 0.1, sb, { x: -hw * 0.55, y: -0.12, raio: 0.012, z: 0.005, grad: 'liso' }),
    retangulo(0.12, 0.1, sb, { x: hw * 0.55, y: -0.12, raio: 0.012, z: 0.005, grad: 'liso' }),
    retangulo(hw * 2, 0.022, sb, { y: -L + 0.011, z: 0.005, grad: 'liso' }),
  ])]);
  const extras = [
    fita([[-wS * 0.55, Lt - 0.03], [-wS * 0.85, Lt * 0.6]], 0.01, sb, { ponta: 0.3 }),
    fita([[wS * 0.55, Lt - 0.03], [wS * 0.85, Lt * 0.6]], 0.01, sb, { ponta: 0.3 }),
    fita([[0, Lt * 0.5], [0.004, 0]], 0.013, sb, { ponta: 0.4 }),
    retangulo(wS * 2, 0.02, sb, { y: 0.07, grad: 'liso' }),
  ];
  const bolsoPeito = recortar(retangulo(0.105, 0.095, sb, { x: -0.115, y: Lt * 0.4, raio: 0.012, grad: 'liso' }), [
    fita([[-0.16, Lt * 0.4 + 0.045], [-0.07, Lt * 0.4 + 0.045]], 0.008, lz, { ponta: 0.4, z: 0.003 }),
  ]);
  return {
    corpo: [
      torsoVol(c, cor, extras),
      poligono([[-0.082, Lt - 0.005], [0.082, Lt - 0.005], [0.0, Lt * 0.5]], COR.turquesa, { grad: 'v', forca: 0.5 }),
      poligono([[-0.082, Lt - 0.005], [-0.19, Lt - 0.03], [-0.125, Lt * 0.55], [-0.01, Lt * 0.5]], sb, { grad: 'v', forca: 0.3 }),
      poligono([[0.082, Lt - 0.005], [0.19, Lt - 0.03], [0.125, Lt * 0.55], [0.01, Lt * 0.5]], sb, { grad: 'v', forca: 0.3 }),
      bolsoPeito,
      cap(0.017, 0.07, COR.vermelho, { x: -0.14, y: Lt * 0.4 + 0.085, grad: 'liso' }),
      cap(0.017, 0.085, COR.azul, { x: -0.115, y: Lt * 0.4 + 0.095, grad: 'liso' }),
      cap(0.017, 0.07, COR.verde, { x: -0.09, y: Lt * 0.4 + 0.085, grad: 'liso' }),
      // crachá sem letras: cartão com foto redonda e faixa
      recortar(retangulo(0.075, 0.1, COR.branco, { x: 0.13, y: Lt * 0.4, raio: 0.01, grad: 'v', forca: 0.3 }), [
        retangulo(0.075, 0.025, COR.turquesa, { x: 0.13, y: Lt * 0.4 + 0.037, z: 0.003, grad: 'liso' }),
        circulo(0.02, PELE.rosada, { x: 0.13, y: Lt * 0.4 - 0.005, z: 0.003, grad: 'd' }),
        retangulo(0.05, 0.008, sombraDe(COR.branco), { x: 0.13, y: Lt * 0.4 - 0.038, z: 0.003, grad: 'liso' }),
      ]),
      ...[Lt * 0.32, Lt * 0.1].map((y) => circulo(0.013, sb, { x: 0.005, y, grad: 'd' })),
    ],
    sec: { saia },
  };
}

function sueter(c, cor) {
  const { wS, wW, Lt } = c, sb = sombraDe(cor), lz = luzDe(cor);
  const extras = [
    retangulo(wS * 1.7, 0.05, lz, { y: Lt * 0.66, raio: 0.02, grad: 'liso' }),
    retangulo(wS * 1.8, 0.05, lz, { y: Lt * 0.5, raio: 0.02, grad: 'liso' }),
    retangulo(wS * 1.7, 0.016, sb, { y: Lt * 0.66 - 0.034, raio: 0.008, grad: 'liso' }),
    retangulo(wS * 1.8, 0.016, sb, { y: Lt * 0.5 - 0.034, raio: 0.008, grad: 'liso' }),
    fita([[-wS * 0.55, Lt - 0.03], [-wS * 0.9, Lt * 0.78]], 0.011, sb, { ponta: 0.3 }),
    fita([[wS * 0.55, Lt - 0.03], [wS * 0.9, Lt * 0.78]], 0.011, sb, { ponta: 0.3 }),
    elipse(wW * 0.62, Lt * 0.2, tons(suave(cor, 0.28)), { x: wW * 0.5, y: Lt * 0.17, rot: -15, grad: 'liso' }),
    elipse(wW * 0.5, Lt * 0.14, lz, { x: -wW * 0.3, y: Lt * 0.3, rot: 25, grad: 'liso' }),
  ];
  return {
    corpo: [
      torsoVol(c, cor, extras),
      volume(2 * wW - 0.01, 0.06, sb, { raio: 0.025, y: 0.03 }),
      capuz(c, cor),
      volume(2 * wW - 0.01, 0.045, COR.marrom, { raio: 0.015, y: 0.075 }),
      volume(0.065, 0.055, COR.amarelo, { raio: 0.01, y: 0.075, z: 0.02 }),
      retangulo(0.03, 0.03, sombraDe(COR.amarelo), { y: 0.075, raio: 0.006, z: 0.024, grad: 'liso' }),
      // corrente de relógio de bolso
      curva([-wW * 0.35, 0.13], [0.0, 0.04], [wW * 0.55, 0.13], 0.014, COR.amarelo, { ponta: 0.5 }),
      circulo(0.022, COR.amarelo, { x: wW * 0.55, y: 0.13, grad: 'd', z: 0.01 }),
      circulo(0.012, luzDe(COR.amarelo), { x: wW * 0.55 - 0.005, y: 0.135, grad: 'liso', z: 0.012 }),
    ],
    sec: {},
  };
}

// cobertura de cabelo: arco externo (com tufos) + linha do cabelo (da esquerda para a direita), tudo em metros
function capaCabelo(R, cor, { a0 = 12, a1 = 215, r = 1.08, picos = [], linha, o = {} }) {
  const pts = [];
  for (let a = a0; a <= a1 + 0.01; a += 4) {
    let rr = r;
    for (const p of picos) rr += p.h * Math.max(0, 1 - Math.abs(a - p.a) / p.w);
    pts.push([rr * R * Math.cos(rad(a)), rr * R * Math.sin(rad(a))]);
  }
  return poligono([...pts, ...suavizar(linha, 5)], cor, { grad: 'v', forca: 0.5, ...o });
}
// cabelo com 2 tons: sombra sob a linha do cabelo, faixas de luz em arco e mechas, tudo recortado pela silhueta do cabelo
function cabeloRec(base, cor, R, { luzes = [], mechas = [], sombraY = 0.55 } = {}) {
  const t = tons(cor), kids = [
    elipse(R * 1.3, R * 0.34, tons(suave(t, 0.55)), { x: R * 0.1, y: R * sombraY, z: 0.003, grad: 'liso' }),
    ...luzes.map(([r0, r1, a0, a1]) => arcoLuz(r0 * R, r1 * R, a0, a1, luzDe(t), { z: 0.006 })),
    ...mechas.map((pts) => fita(pontos(R, pts), 0.03 * R, sombraDe(t), { ponta: 0.2, z: 0.005 })),
  ];
  return recortar(base, kids);
}

// ---------- os seis ----------
function nico() {
  const pele = PELE.dourada, cabelo = CABELO.castanho;
  return {
    id: 'nico', nome: 'Nico',
    dim: { shoeH: 0.09, pernaL: 0.7, coxaPct: 0.5, Lt: 0.45, R: 0.235, wS: 0.23, wW: 0.185, hipW: 0.09, lCoxa: 0.165, lCanela: 0.135, ua: 0.28, fa: 0.26, lBraco: 0.12, lAnte: 0.105, mao: 0.068, toe: 0.2 },
    pele, calca: tons(naPaleta('#2A4296')), calcaDet: { costura: true, barra: true, vinco: true }, sapato: COR.vermelho, sola: COR.branco, manga: COR.anil, punho: tons(COR.anil.sombra),
    sobrancelha: cabelo, iris: COR.marrom, rosto: {}, acento: COR.ciano,
    tronco: (c) => moletom(c, COR.anil, { acento: COR.ciano }),
    acessorioBraco: (D) => grupo('relogio', [
      volume(D.lAnte * 1.08, 0.04, COR.grafite, { raio: 0.012, z: 0.02 }),
      circulo(0.03, COR.ciano, { x: -0.005, z: 0.03, grad: 'd', forca: 0.6 }),
      circulo(0.012, COR.branco, { x: -0.012, y: 0.008, z: 0.032, grad: 'liso' }),
    ], { z: 0.02 }),
    cabeca: ({ R }) => {
      const topete = emPivo(-0.12 * R, 0.98 * R, [
        recortar(curva([-0.12 * R, 0.98 * R], [0.1 * R, 1.62 * R], [0.5 * R, 1.55 * R], 0.24 * R, cabelo, { ponta: 0.12, grad: 'v', forca: 0.5 }), [
          curva([-0.04 * R, 1.08 * R], [0.12 * R, 1.5 * R], [0.42 * R, 1.5 * R], 0.07 * R, luzDe(cabelo), { ponta: 0.2, z: 0.003 }),
        ]),
      ]);
      return {
        sec: { topete },
        frente: [
          cabeloRec(capaCabelo(R, cabelo, {
            picos: [{ a: 112, h: 0.17, w: 20 }, { a: 76, h: 0.21, w: 18 }, { a: 142, h: 0.13, w: 17 }, { a: 46, h: 0.12, w: 16 }],
            linha: pontos(R, [[-0.82, -0.52], [-0.6, -0.14], [-0.62, 0.3], [-0.45, 0.6], [-0.12, 0.76], [0.25, 0.8], [0.6, 0.74], [0.9, 0.56], [1.0, 0.32]]),
          }), cabelo, R, {
            luzes: [[0.86, 0.98, 52, 130], [0.84, 0.94, 150, 190]],
            mechas: [[[-0.3, 1.0], [-0.22, 0.86]], [[0.1, 1.04], [0.16, 0.9]], [[0.48, 0.96], [0.52, 0.82]], [[-0.62, 0.55], [-0.7, 0.3]]],
          }),
          topete,
        ],
        acessorios: [],
      };
    },
  };
}

function bia() {
  const pele = PELE.bronze, cabelo = CABELO.preto;
  return {
    id: 'bia', nome: 'Bia',
    dim: { shoeH: 0.08, pernaL: 0.66, coxaPct: 0.5, Lt: 0.42, R: 0.225, wS: 0.2, wW: 0.15, hipW: 0.082, lCoxa: 0.145, lCanela: 0.12, ua: 0.26, fa: 0.24, lBraco: 0.105, lAnte: 0.092, mao: 0.06, toe: 0.18 },
    pele, calca: tons(naPaleta('#43307F')), calcaDet: { costura: true, vinco: true }, sapato: COR.amarelo, sola: COR.branco, manga: COR.turquesa, punho: tons(COR.turquesa.sombra),
    sobrancelha: cabelo, iris: tons(COR.marrom.sombra), rosto: { cilios: true, rubor: 0.4, sobGrossa: 0.9 }, acento: COR.amarelo,
    tronco: (c) => moletom(c, COR.turquesa, { acento: COR.amarelo }),
    acessorioBraco: (D) => grupo('pulseira', [
      volume(D.lAnte * 1.06, 0.03, COR.rosa, { raio: 0.01, z: 0.02 }),
      ...[-0.03, 0, 0.03].map((x, i) => circulo(0.013, i % 2 ? COR.amarelo : COR.branco, { x, z: 0.03, grad: 'd' })),
    ], { z: 0.02 }),
    cabeca: ({ R }) => {
      // rabo de cavalo em 3 segmentos aninhados: cada um gira em torno da ponta do anterior, com atraso
      const curvaRabo = suavizar([[0, 0], [-0.55 * R, 0.3 * R], [-0.9 * R, 0.0], [-1.0 * R, -0.55 * R], [-0.9 * R, -1.15 * R]], 6);
      const cortes = [0, Math.floor(curvaRabo.length * 0.34), Math.floor(curvaRabo.length * 0.67), curvaRabo.length - 1];
      const larg = [0.4 * R, 0.34 * R, 0.24 * R];
      const segs = [0, 1, 2].map((k) => {
        const sub = curvaRabo.slice(cortes[k], cortes[k + 1] + 1), o = sub[0];
        const rel = sub.map(([x, y]) => [x - o[0], y - o[1]]);
        const seg = recortar(fita(rel, larg[k], cabelo, { ponta: 0.82, perfil: 0.3, grad: 'h', forca: 0.5 }), [
          fita(rel.map(([x, y]) => [x + 0.05 * R, y + 0.04 * R]), larg[k] * 0.3, luzDe(cabelo), { ponta: 0.6, z: 0.003 }),
          fita(rel.map(([x, y]) => [x - 0.07 * R, y - 0.02 * R]), larg[k] * 0.25, sombraDe(cabelo), { ponta: 0.6, z: 0.002 }),
        ]);
        return { seg, o };
      });
      let pai = null, raizRabo = null;
      const pivs = segs.map(({ seg, o }, k) => {
        const antes = k ? segs[k - 1].o : [0, 0];
        const p = pivo(o[0] - antes[0], o[1] - antes[1], [seg, circulo(larg[k] * 0.5, cabelo, { z: -0.001, grad: 'liso' })], { z: 0.002 });
        if (pai) pai.add(p); else raizRabo = p;
        pai = p;
        return p;
      });
      raizRabo.position.set(-0.78 * R, 0.62 * R, 0);
      const rabo = grupo('rabo', [raizRabo, elipse(0.1 * R, 0.17 * R, COR.amarelo, { x: -0.8 * R, y: 0.62 * R, rot: 20, grad: 'd', forca: 0.5, z: 0.01 }), circulo(0.04 * R, luzDe(COR.amarelo), { x: -0.82 * R, y: 0.67 * R, grad: 'liso', z: 0.012 })]);
      return {
        sec: { rabo: pivs },
        tras: [rabo],
        frente: [
          cabeloRec(capaCabelo(R, cabelo, {
            linha: pontos(R, [[-0.82, -0.55], [-0.6, -0.14], [-0.62, 0.3], [-0.35, 0.74], [0.1, 0.82], [0.5, 0.76], [0.8, 0.6], [0.97, 0.36], [1.0, 0.4]]),
          }), cabelo, R, { luzes: [[0.86, 0.98, 50, 135], [0.82, 0.92, 150, 200]], mechas: [[[-0.3, 1.0], [-0.1, 0.86]], [[0.25, 1.0], [0.4, 0.88]], [[-0.6, 0.6], [-0.66, 0.3]]] }),
          estrela4(0.1 * R, COR.amarelo, { x: -0.36 * R, y: 0.92 * R, z: 0.03, rot: 15 }),
          estrela4(0.045 * R, COR.rosa, { x: -0.14 * R, y: 0.99 * R, z: 0.03 }),
        ],
        acessorios: [],
        base: [circulo(0.035 * R, COR.amarelo, { x: -0.72 * R, y: -0.18 * R, grad: 'd', z: 0.1 })], // brinco
      };
    },
  };
}

function tico() {
  const pele = PELE.dourada, cabelo = CABELO.castanhoClaro, bone = COR.vermelho;
  return {
    id: 'tico', nome: 'Tico', bermuda: true,
    dim: { shoeH: 0.07, pernaL: 0.4, coxaPct: 0.5, Lt: 0.3, R: 0.2, wS: 0.165, wW: 0.145, hipW: 0.07, lCoxa: 0.14, lCanela: 0.1, ua: 0.19, fa: 0.17, lBraco: 0.095, lAnte: 0.085, mao: 0.058, toe: 0.16 },
    pele, calca: COR.azul, sapato: COR.vermelho, sola: COR.branco, manga: COR.laranja, punho: tons(COR.laranja.sombra),
    sobrancelha: cabelo, iris: COR.verde, rosto: { sardas: true, rubor: 0.42, olhoEsc: 1.05, sobGrossa: 1.1 }, acento: COR.branco,
    tronco: (c) => moletom(c, COR.laranja, { ombreira: false, acento: COR.azul }),
    acessorioBraco: (D) => grupo('pulseira', [
      volume(D.lAnte * 1.08, 0.05, COR.vermelho, { raio: 0.012, z: 0.02 }),
      retangulo(D.lAnte * 1.08, 0.012, COR.branco, { z: 0.03, grad: 'liso' }),
    ], { z: 0.02 }),
    cabeca: ({ R }) => {
      const dome = [...pArco(0, 0, 1.1 * R, 1.1 * R, 8, 172, 20), ...suavizar(pontos(R, [[-1.03, 0.2], [-0.5, 0.62], [0.2, 0.78], [0.8, 0.72], [1.03, 0.46]]), 5)];
      const brim = recortar(poligono(pontos(R, [[-0.95, 0.5], [-1.62, 0.36], [-1.72, 0.54], [-1.02, 0.84]]), sombraDe(bone), { grad: 'v', forca: 0.3 }), [
        fita(pontos(R, [[-1.0, 0.62], [-1.66, 0.46]]), 0.04 * R, luzDe(bone), { z: 0.003, ponta: 0.3 }),
        fita(pontos(R, [[-0.96, 0.52], [-1.6, 0.4]]), 0.03 * R, tons(sombraDe(bone).sombra), { z: 0.003, ponta: 0.3 }),
      ]);
      brim.position.z = -0.3;
      const bone3 = recortar(poligono(dome, bone, { grad: 'd', forca: 0.5 }), [
        elipse(0.75 * R, 0.4 * R, sombraDe(bone), { x: 0.5 * R, y: 0.45 * R, z: 0.003, grad: 'liso' }),
        arcoLuz(0.9 * R, 1.04 * R, 55, 135, luzDe(bone), { z: 0.006 }),
        fita(pontos(R, [[0, 1.1], [0.02, 0.82], [0.1, 0.72]]), 0.025 * R, sombraDe(bone), { z: 0.005, ponta: 0.3 }),
        fita(pontos(R, [[-0.55, 0.95], [-0.46, 0.7]]), 0.025 * R, sombraDe(bone), { z: 0.005, ponta: 0.3 }),
        fita(pontos(R, [[0.6, 0.93], [0.55, 0.78]]), 0.025 * R, sombraDe(bone), { z: 0.005, ponta: 0.3 }),
        retangulo(0.55 * R, 0.1 * R, COR.grafite, { x: 0.28 * R, y: 0.74 * R, rot: -3, raio: 0.04 * R, grad: 'liso', z: 0.007 }),
        retangulo(0.12 * R, 0.14 * R, COR.amarelo, { x: 0.62 * R, y: 0.74 * R, rot: -3, raio: 0.02 * R, grad: 'v', forca: 0.4, z: 0.009 }),
        circulo(0.07 * R, sombraDe(bone), { y: 1.1 * R, grad: 'liso', z: 0.006 }),
      ]);
      const chapeu = emPivo(0, 0.7 * R, [bone3, brim]);
      return {
        sec: { chapeu },
        tras: [poligono(pontos(R, [[-1.04, 0.3], [-1.04, -0.32], [-0.76, -0.32], [-0.74, 0.3]]), cabelo, { grad: 'v', forca: 0.5 })],
        frente: [blob(pontos(R, [[0.1, 0.84], [0.4, 0.92], [0.75, 0.84], [0.62, 0.76], [0.3, 0.76]]), cabelo, { grad: 'v', forca: 0.4, z: -0.002 }), chapeu],
        acessorios: [],
      };
    },
  };
}

function voZe() {
  const pele = PELE.bronze, cabelo = suave(tons(naPaleta('#F3ECE2')), 0.4), boina = tons(naPaleta('#6D7F8C'));
  return {
    id: 'vo-ze', nome: 'Vô Zé',
    dim: { shoeH: 0.08, pernaL: 0.6, coxaPct: 0.5, Lt: 0.42, R: 0.225, wS: 0.2, wW: 0.195, hipW: 0.088, lCoxa: 0.15, lCanela: 0.125, ua: 0.26, fa: 0.24, lBraco: 0.115, lAnte: 0.098, mao: 0.06, toe: 0.18 },
    pele, calca: tons(naPaleta('#575490')), calcaDet: { vinco: true, barra: true, costura: true }, sapato: sombraDe(COR.marrom), sola: COR.areia, manga: COR.marrom, punho: sombraDe(COR.marrom),
    sobrancelha: cabelo, iris: tons(naPaleta('#4F6FA8')), rosto: { sobGrossa: 1.5, sobLarg: 1.1, olhoEsc: 0.92, nariz: 1.3, bocaY: -0.72, rubor: 0.3 }, remendo: COR.areia, acento: COR.laranja,
    tronco: (c) => cardigan(c, COR.marrom, COR.areia),
    acessorioBraco: (D) => grupo('relogio', [
      volume(D.lAnte * 1.06, 0.03, sombraDe(COR.marrom), { raio: 0.01, z: 0.02 }),
      circulo(0.026, COR.amarelo, { x: -0.004, z: 0.03, grad: 'd', forca: 0.6 }),
      circulo(0.016, COR.branco, { x: -0.004, z: 0.034, grad: 'liso' }),
    ], { z: 0.02 }),
    cabeca: ({ R }) => {
      const lente = (x, r) => recortar(circulo(r, COR.ciano, { x, grad: 'd', forca: 0.4, op: 0.2 }), [listras(0.3 * R, 0.5 * R, 30, 0.05 * R, 0.14 * R, COR.branco, { x, z: 0.003, op: 0.55 })]);
      const barba = emPivo(0, -0.3 * R, [
        recortar(blob(pontos(R, [[-0.9, -0.08], [-0.82, -0.6], [-0.42, -0.98], [0.1, -1.12], [0.6, -1.0], [0.9, -0.74], [0.99, -0.56], [0.8, -0.52], [0.1, -0.54], [-0.5, -0.5], [-0.78, -0.3]]), cabelo, { grad: 'v', forca: 0.5 }), [
          elipse(0.8 * R, 0.4 * R, sombraDe(cabelo), { x: 0.3 * R, y: -0.95 * R, z: 0.003, grad: 'liso' }),
          fita(pontos(R, [[-0.5, -0.65], [-0.2, -0.95], [0.2, -1.05]]), 0.04 * R, luzDe(cabelo), { z: 0.005, ponta: 0.2 }),
          fita(pontos(R, [[0.3, -0.7], [0.5, -0.9], [0.75, -0.85]]), 0.035 * R, sombraDe(cabelo), { z: 0.005, ponta: 0.2 }),
          fita(pontos(R, [[-0.65, -0.35], [-0.6, -0.7]]), 0.03 * R, sombraDe(cabelo), { z: 0.005, ponta: 0.2 }),
        ]),
      ]);
      const chapeu = emPivo(0, 0.8 * R, [
        recortar(blob(pontos(R, [[-1.12, 0.45], [-1.05, 0.84], [-0.4, 1.1], [0.4, 1.14], [0.98, 0.96], [1.08, 0.68], [0.5, 0.62], [-0.3, 0.6], [-0.9, 0.5]]), boina, { grad: 'd', forca: 0.55 }), [
          elipse(1.0 * R, 0.3 * R, sombraDe(boina), { x: 0.2 * R, y: 0.62 * R, z: 0.003, grad: 'liso' }),
          arcoLuz(0.72 * R, 0.86 * R, 55, 125, luzDe(boina), { y: 0.3 * R, z: 0.006 }),
          ...[-0.5, -0.1, 0.35, 0.75].map((x) => fita(pontos(R, [[x, 1.08 - Math.abs(x) * 0.2], [x * 1.1, 0.7]]), 0.02 * R, sombraDe(boina), { z: 0.005, ponta: 0.2 })),
          circulo(0.07 * R, sombraDe(boina), { x: 0.02 * R, y: 1.15 * R, grad: 'd', z: 0.006 }),
        ]),
      ]);
      return {
        sec: { barba, chapeu },
        frente: [
          cabeloRec(poligono(pontos(R, [[-0.98, 0.5], [-1.12, 0.12], [-1.04, -0.34], [-0.78, -0.4], [-0.72, 0.0], [-0.78, 0.45]]), cabelo, { grad: 'v', forca: 0.45 }), cabelo, R, { sombraY: 0.1, mechas: [[[-0.98, 0.3], [-0.9, 0.0]], [[-0.95, -0.1], [-0.88, -0.3]]] }),
          poligono(pontos(R, [[0.92, 0.5], [1.05, 0.3], [0.98, 0.0], [0.9, 0.22]]), cabelo, { grad: 'v', forca: 0.45 }),
          chapeu,
        ],
        base: [
          barba,
          curva([0.34 * R, -0.46 * R], [0.55 * R, -0.6 * R], [0.82 * R, -0.4 * R], 0.17 * R, luzDe(cabelo), { ponta: 0.3, z: 0.006 }),
          curva([0.34 * R, -0.46 * R], [0.08 * R, -0.6 * R], [-0.12 * R, -0.42 * R], 0.18 * R, luzDe(cabelo), { ponta: 0.3, z: 0.006 }),
        ],
        acessorios: [
          anel(0.23 * R, 0.29 * R, COR.amarelo, { x: 0.0, grad: 'd', forca: 0.4 }),
          anel(0.2 * R, 0.25 * R, COR.amarelo, { x: 0.68 * R, grad: 'd', forca: 0.4 }),
          lente(0.0, 0.23 * R), lente(0.68 * R, 0.2 * R),
          curva([0.24 * R, 0.05 * R], [0.36 * R, 0.1 * R], [0.44 * R, 0.04 * R], 0.045 * R, COR.amarelo, { ponta: 0.7 }),
          curva([-0.27 * R, 0.05 * R], [-0.5 * R, 0.1 * R], [-0.7 * R, 0.0], 0.04 * R, COR.amarelo, { ponta: 0.7 }),
        ],
      };
    },
  };
}

function draLia() {
  const pele = PELE.clara, cabelo = CABELO.rosa;
  return {
    id: 'dra-lia', nome: 'Dra. Lia',
    dim: { shoeH: 0.08, pernaL: 0.74, coxaPct: 0.5, Lt: 0.43, R: 0.225, wS: 0.18, wW: 0.145, wM: 0.155, hipW: 0.082, lCoxa: 0.135, lCanela: 0.112, ua: 0.28, fa: 0.26, lBraco: 0.1, lAnte: 0.088, mao: 0.058, toe: 0.18 },
    pele, calca: COR.azul, calcaDet: { costura: true, vinco: true }, sapato: COR.azul, sola: COR.branco, manga: BRANCO_SUAVE, punho: tons(suave(BRANCO_SUAVE, 1)),
    sobrancelha: sombraDe(cabelo), iris: COR.turquesa, rosto: { cilios: true, sobGrossa: 0.85, rubor: 0.34 }, acento: COR.turquesa,
    tronco: (c) => jaleco(c, BRANCO_SUAVE),
    acessorioBraco: (D) => grupo('pulseira', [volume(D.lAnte * 1.06, 0.03, COR.turquesa, { raio: 0.01, z: 0.02 })], { z: 0.02 }),
    cabeca: ({ R }) => {
      const coque = emPivo(-0.32 * R, 1.0 * R, [
        recortar(circulo(0.38 * R, cabelo, { x: -0.32 * R, y: 1.24 * R, grad: 'd', forca: 0.55 }), [
          elipse(0.3 * R, 0.2 * R, sombraDe(cabelo), { x: -0.2 * R, y: 1.1 * R, z: 0.003, grad: 'liso' }),
          arcoLuz(0.26 * R, 0.33 * R, 70, 170, luzDe(cabelo), { x: -0.32 * R, y: 1.24 * R, z: 0.005 }),
          fita(pontos(R, [[-0.5, 1.4], [-0.3, 1.5], [-0.12, 1.38]]), 0.035 * R, sombraDe(cabelo), { z: 0.005, ponta: 0.2 }),
          fita(pontos(R, [[-0.55, 1.22], [-0.32, 1.32], [-0.14, 1.2]]), 0.03 * R, sombraDe(cabelo), { z: 0.005, ponta: 0.2 }),
        ]),
        curva([-0.62 * R, 0.98 * R], [-0.32 * R, 1.0 * R], [-0.02 * R, 0.96 * R], 0.07 * R, COR.turquesa, { ponta: 0.3, z: 0.01 }),
      ]);
      const lenteG = (x, y, r) => recortar(circulo(r, COR.ciano, { x, y, grad: 'd', forca: 0.5 }), [listras(0.4 * R, 0.4 * R, 32, 0.05 * R, 0.13 * R, COR.branco, { x, y, z: 0.003, op: 0.5 })]);
      const oculos = emPivo(0.3 * R, 0.8 * R, [
        curva([-1.02 * R, 0.5 * R], [0.0, 1.28 * R], [1.02 * R, 0.5 * R], 0.1 * R, tons(COR.grafite.luz), { ponta: 0.5 }),
        anel(0.17 * R, 0.25 * R, COR.laranja, { x: 0.0, y: 0.8 * R, grad: 'd', forca: 0.5, z: 0.012 }),
        lenteG(0.0, 0.8 * R, 0.18 * R),
        anel(0.145 * R, 0.21 * R, COR.laranja, { x: 0.62 * R, y: 0.82 * R, grad: 'd', forca: 0.5, z: 0.012 }),
        lenteG(0.62 * R, 0.82 * R, 0.15 * R),
        circulo(0.045 * R, COR.branco, { x: -0.07 * R, y: 0.87 * R, z: 0.03, grad: 'liso' }),
        circulo(0.04 * R, COR.branco, { x: 0.56 * R, y: 0.89 * R, z: 0.03, grad: 'liso' }),
        retangulo(0.16 * R, 0.05 * R, COR.laranja, { x: 0.31 * R, y: 0.8 * R, raio: 0.02 * R, z: 0.012, grad: 'v' }),
      ]);
      return {
        sec: { coque, oculos },
        frente: [
          cabeloRec(capaCabelo(R, cabelo, {
            linha: pontos(R, [[-0.82, -0.45], [-0.6, -0.1], [-0.6, 0.3], [-0.35, 0.76], [0.1, 0.9], [0.55, 0.8], [0.85, 0.6], [0.98, 0.38]]),
          }), cabelo, R, { luzes: [[0.86, 0.98, 50, 135], [0.8, 0.92, 150, 200]], mechas: [[[-0.3, 1.0], [-0.1, 0.9]], [[0.3, 1.0], [0.5, 0.9]], [[-0.62, 0.6], [-0.68, 0.3]]] }),
          coque,
        ],
        base: [circulo(0.04 * R, COR.amarelo, { x: -0.72 * R, y: -0.2 * R, grad: 'd', z: 0.1 })],
        acessorios: [oculos],
      };
    },
  };
}

function seuBruno() {
  const pele = PELE.trigo, cabelo = CABELO.castanho, chapeu = tons(naPaleta('#40367E'));
  const fx = 0.34;
  return {
    id: 'seu-bruno', nome: 'Seu Bruno',
    dim: { shoeH: 0.09, pernaL: 0.72, coxaPct: 0.5, Lt: 0.5, R: 0.245, wS: 0.25, wW: 0.27, wM: 0.44, hipW: 0.105, ombroX: 0.33, lCoxa: 0.2, lCanela: 0.16, ua: 0.29, fa: 0.27, lBraco: 0.14, lAnte: 0.12, mao: 0.07, toe: 0.22 },
    pele, calca: COR.marrom, calcaDet: { costura: true, vinco: true, barra: true }, sapato: COR.grafite, sola: sombraDe(COR.grafite), manga: tons(naPaleta('#6B7A3A')), punho: sombraDe(tons(naPaleta('#6B7A3A'))),
    sobrancelha: cabelo, iris: COR.marrom, rosto: { monocelha: true, sobGrossa: 1.5, nariz: 1.5, bocaY: -0.64, olhoEsc: 0.88, rubor: 0.28 }, remendo: COR.marrom, acento: COR.amarelo,
    tronco: (c) => sueter(c, tons(naPaleta('#6B7A3A'))),
    acessorioBraco: (D) => grupo('relogio', [volume(D.lAnte * 1.06, 0.03, COR.grafite, { raio: 0.01, z: 0.02 })], { z: 0.02 }),
    cabeca: ({ R }) => {
      const bigode = (sx, esc) => curva([(fx + 0.04 * sx) * R, -0.36 * R], [(fx + sx * 0.4 * esc) * R, -0.58 * R], [(fx + sx * 0.62 * esc) * R, -0.26 * R], 0.15 * R, cabelo, { ponta: 0.15, z: 0.01 });
      const luzBigode = (sx, esc) => curva([(fx + 0.06 * sx) * R, -0.34 * R], [(fx + sx * 0.38 * esc) * R, -0.54 * R], [(fx + sx * 0.56 * esc) * R, -0.26 * R], 0.04 * R, luzDe(cabelo), { ponta: 0.2, z: 0.013 });
      const hat = emPivo(0, 0.78 * R, [
        recortar(poligono(pArco(0, 0.8 * R, 0.95 * R, 0.78 * R, 0, 180, 18), chapeu, { grad: 'd', forca: 0.55 }), [
          elipse(0.8 * R, 0.5 * R, sombraDe(chapeu), { x: 0.5 * R, y: 0.9 * R, z: 0.003, grad: 'liso' }),
          arcoLuz(0.6 * R, 0.76 * R, 55, 130, luzDe(chapeu), { y: 0.8 * R, z: 0.006 }),
          retangulo(1.9 * R, 0.2 * R, COR.vermelho, { y: 0.84 * R, raio: 0.04 * R, grad: 'v', forca: 0.5, z: 0.008 }),
          retangulo(1.9 * R, 0.05 * R, luzDe(COR.vermelho), { y: 0.89 * R, grad: 'liso', z: 0.01 }),
          retangulo(0.16 * R, 0.17 * R, COR.amarelo, { x: 0.5 * R, y: 0.84 * R, raio: 0.02 * R, grad: 'v', forca: 0.4, z: 0.012 }),
        ]),
        recortar(elipse(1.4 * R, 0.17 * R, sombraDe(chapeu), { x: -0.04 * R, y: 0.76 * R, rot: -4, grad: 'v', forca: 0.5, z: 0.02 }), [
          elipse(1.3 * R, 0.07 * R, luzDe(chapeu), { x: -0.1 * R, y: 0.8 * R, rot: -4, z: 0.023, grad: 'liso' }),
        ]),
      ]);
      hat.position.y += 0.08 * R;
      return {
        sec: { chapeu: hat },
        frente: [
          cabeloRec(blob(pontos(R, [[-0.98, 0.6], [-1.12, 0.15], [-1.04, -0.3], [-0.8, -0.34], [-0.72, 0.0], [-0.8, 0.5]]), cabelo, { grad: 'v', forca: 0.5 }), cabelo, R, { sombraY: 0.0, mechas: [[[-1.0, 0.4], [-0.92, 0.1]], [[-0.95, -0.1], [-0.88, -0.28]]] }),
          hat,
        ],
        base: [bigode(-1, 1.1), bigode(1, 0.8), luzBigode(-1, 1.1), luzBigode(1, 0.8)],
        acessorios: [],
      };
    },
  };
}

export const FICHAS = {
  nico: { f: nico, papel: 'herói e anfitrião: moletom anil, cabelo espetado com topete, jeans, relógio' },
  bia: { f: bia, papel: 'amiga e parceira: moletom turquesa, rabo de cavalo em 3 segmentos, presilha de estrela, pulseira' },
  tico: { f: tico, papel: 'irmão pequeno: bermuda, boné vermelho virado para trás, sardas, meias listradas' },
  'vo-ze': { f: voZe, papel: 'avô: boina, óculos redondos, barba e bigode brancos, cardigã de tricô, curvado' },
  'dra-lia': { f: draLia, papel: 'cientista: jaleco com crachá, coque rosa, óculos de laboratório na testa, canetas no bolso' },
  'seu-bruno': { f: seuBruno, papel: 'vizinho ranzinza: chapéu-coco, bigode de guidão, monocelha, barriga, corrente de relógio' },
};

// postura de base de cada um (inclinação do tronco e da cabeça para frente, em graus)
export const POSTURA = {
  nico: {}, bia: {}, tico: {},
  'vo-ze': { torso: 9, cabeca: 7 },
  'dra-lia': {},
  'seu-bruno': { torso: -3 },
};

// Personagem pronto: { raiz, J, S, base, pose(p) } com a pose de base aplicada.
export function criarPersonagem(quem, { expressao = 'neutro', maos, chao } = {}) {
  const S = FICHAS[quem].f();
  const P = montar(S, expressao, { maos, chao });
  P.quem = quem;
  P.base = POSTURA[quem] || {};
  P.pose = (p = {}) => aplicar(P, resolver(P, { ...P.base, ...p, torso: (P.base.torso || 0) + (p.torso || 0), cabeca: (P.base.cabeca || 0) + (p.cabeca || 0) }));
  P.pose();
  return P;
}
export { EXPRESSOES };
