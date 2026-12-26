// Rins e bexiga (vista de frente, rim esquerdo do corpo à direita da tela). 1 unidade = 1 cm (rim com 11,5 cm de altura).
// O RIM é a forma da gravura do corte vertical (ativos/corpo_rim_formas.js, gerado por um script de extração (fora deste repositório)): feijão com o hilo
// voltado para o meio do corpo, suprarrenal em chapéu em cima, pelve em haste com os cálices, nove pirâmides com a papila no cálice e o
// ureter saindo do hilo. A DISPOSIÇÃO do sistema vem da Gray 1120 (parede de trás do abdome): aorta e cava lado a lado, a cava à
// direita do corpo, as duas se dividem nas ilíacas (a cava um pouco mais embaixo), artéria renal direita por trás da cava, veia renal
// esquerda por cima da aorta, rim direito mais baixo, ureteres descendo ao lado e entrando por trás dos cantos de cima da bexiga.
// Variantes: sistema inteiro, rim por fora (com a gordura em volta, a suprarrenal e os vasos do hilo) e rim em corte (córtex,
// pirâmides, cálices, pelve, arcos de vasos). Os ureteres foram ENCURTADOS (de ~25 cm reais para ~17 cm).
// Movimento: o rim pulsa com a artéria; os ureteres fazem peristalse (onda de segmentos) e gotas de urina descem; a bexiga enche
// com mola e esvazia; no corte, gotas escorrem da papila à pelve e pulsos desenham os arcos de vasos.
import { COR, tons, naPaleta } from '../kit/cor.js';
import { circulo, grupo, empilhar, rad } from '../kit/forma.js';
import { estrela4 } from '../kit/detalhe.js';
import { ease, entre, ciclo, mola, vaiEVolta, surgeESome } from '../kit/anim.js';
import { marcarCamada } from '../kit/camadas.js';
import { P, tubo, tubos, sulcos, vol, volTubo, vasoCortado, ancora, comprimentos, pontoEm, frac, espelhar, inflar, amostrar, afinando } from './corpo_base.js';
import { tuboSeg } from './corpo_digestivo.js';
import { fases } from './corpo_coracao.js';
import { RIM_FORMAS as RF } from './corpo_rim_formas.js';

const ARTERIA = tons(naPaleta('#F4495E'));
const centro = (pts) => [pts.reduce((a, p) => a + p[0], 0) / pts.length, pts.reduce((a, p) => a + p[1], 0) / pts.length];

// suprarrenal: o chapéu da gravura, amarelo-dourado, com os sulcos do córtex (a superfície é cheia de dobras)
function suprarrenal(lado, semente) {
  const f = (pts) => (lado === 1 ? pts : espelhar(pts));
  const c = tons(naPaleta('#E5B24E'));
  const dobras = [[[-0.6, 7.3], [-1.5, 6.8], [-2.3, 6.1]], [[-1.2, 7.9], [-2.2, 7.5], [-3.0, 6.7]], [[0.2, 6.7], [-0.4, 6.1], [-1.0, 5.6]], [[-2.4, 7.9], [-3.2, 7.3], [-3.6, 6.4]], [[-1.6, 6.5], [-2.4, 5.8], [-2.9, 5.2]]];
  return vol(f(RF.suprarrenal), c, { n: 3, semente, forca: 0.5, espec: [[lado * -0.9, 7.6, 0.28, 40]], filhos: [sulcos(dobras.map(f), c, { larg: 0.1 })] });
}

// o corpo do rim por fora: a forma da gravura, em vermelho-escuro, com um brilho úmido e poucos vasos finos na cápsula
function rimOrgao(lado, semente, alto) {
  const f = (pts) => (lado === 1 ? pts : espelhar(pts));
  return vol(f(RF.corpo), P.rim, { n: 3, semente, forca: 0.5, veias: alto ? 3 : 1, espec: [[lado * 2.1, 3.3, 0.5, 60], [lado * 2.5, -2.4, 0.22, 60]] });
}

// pose de cada rim no sistema (cm): o direito (lado -1, à esquerda da tela) é mais baixo; os dois inclinam o polo de cima para a coluna
const POSE = { 1: { x: 6.3, y: 0.4, rot: 12 }, '-1': { x: -6.1, y: -1.5, rot: -12 } };
const mundo = (lado, [x, y]) => { const q = POSE[lado], a = rad(q.rot), c = Math.cos(a), s = Math.sin(a), px = lado === 1 ? x : -x; return [q.x + px * c - y * s, q.y + px * s + y * c]; };

// ---------------------------------------------------------------------------------------------------
// o sistema todo
// ---------------------------------------------------------------------------------------------------
function sistema({ semente, detalhe }) {
  const alto = detalhe === 'alto';
  const raiz = grupo('rins-bexiga');
  const veia = P.veia;
  const hE = mundo(1, RF.hilo), hD = mundo(-1, RF.hilo);

  // vasos centrais: aorta (à direita da tela) e cava (à esquerda) lado a lado; as duas cortadas em cima e divididas nas ilíacas
  const A = 1.25, C = -1.35;
  const aorta = ancora(A, -1.5, [vasoCortado([[A - 0.05, 8.6], [A, 3.0], [A + 0.05, -3.0], [A, -8.0], [A - 0.15, -11.0]], [2.4, 2.4, 2.3, 2.2, 2.0], ARTERIA, { corte: 'inicio', n: 6 })], 'aorta');
  const ilA = [[[A - 0.15, -11.0], [2.0, -12.7], [3.4, -14.8], [4.3, -16.7]], [[A - 0.15, -11.0], [0.0, -12.8], [-1.3, -14.9], [-2.1, -16.8]]].map((p) => vasoCortado(p, [1.5, 1.35, 1.2, 1.1], ARTERIA, { corte: 'fim', n: 4 }));
  const cava = vasoCortado([[C, 8.6], [C - 0.05, 3.0], [C - 0.1, -3.0], [C - 0.1, -9.0], [C + 0.2, -11.8]], [2.2, 2.3, 2.3, 2.3, 2.1], veia, { corte: 'inicio', n: 6 });
  const ilV = [[[C + 0.2, -11.8], [0.9, -13.5], [3.0, -15.5], [4.1, -17.1]], [[C + 0.2, -11.8], [-2.3, -13.5], [-3.6, -15.5], [-4.7, -17.1]]].map((p) => vasoCortado(p, [1.7, 1.5, 1.35, 1.2], veia, { corte: 'fim', n: 4 }));
  // artérias e veias renais: a artéria direita passa por trás da cava; a veia esquerda cruza por cima da aorta até a cava
  const arteriaD = volTubo([[A - 0.2, -0.3], [-1.4, -0.9], [-3.2, -1.4], [hD[0] + 1.0, hD[1] + 0.1]], [0.6, 0.6, 0.55, 0.5], ARTERIA, { z: -0.02, n: 6 });
  const arteriaE = volTubo([[A + 0.3, 0.7], [2.9, 0.9], [4.1, 0.4], [hE[0] - 1.0, hE[1] + 0.2]], [0.6, 0.6, 0.55, 0.5], ARTERIA, { z: -0.02, n: 6 });
  const veiaE = volTubo([[hE[0] - 1.0, hE[1] + 0.75], [4.2, 1.35], [2.0, 1.25], [-0.4, 1.2], [C, 1.15]], [0.9, 1.0, 1.0, 1.0, 0.9], veia, { z: -0.01, n: 6 });
  const veiaD = volTubo([[hD[0] + 1.0, hD[1] + 0.7], [-3.6, -0.7], [-2.2, -0.7], [C, -0.7]], [0.9, 0.95, 0.95, 0.9], veia, { z: -0.01, n: 6 });

  // rins (com as suprarrenais em cima): feijão da gravura, inclinado
  const orgao = (lado, sem) => { const g = grupo('rim-' + lado, [suprarrenal(lado, sem + 20), rimOrgao(lado, sem, alto)]); g.position.set(POSE[lado].x, POSE[lado].y, 0); g.rotation.z = rad(POSE[lado].rot); return g; };
  const kE = orgao(1, semente), kD = orgao(-1, semente + 1);
  const kEg = ancora(0, 0, [kE], 'rimE'), kDg = ancora(0, 0, [kD], 'rimD');

  // ureteres em segmentos (peristalse): do hilo, ao lado da coluna, até os cantos de cima da bexiga, por trás dela
  const ini = (lado) => mundo(lado, RF.ureter.eixo[0]);
  const pU = [[ini(1), [4.1, -5.0], [3.8, -9.5], [4.0, -13.6], [3.4, -16.0], [2.5, -17.7]], [ini(-1), [-4.3, -6.8], [-3.9, -11.0], [-4.2, -14.6], [-3.5, -16.4], [-2.5, -17.7]]].map((p) => p.map(([x, y]) => [x, y]));
  const uE = tuboSeg(pU[0], 0.5, P.urina, alto ? 16 : 8, { z: 0.02 }), uD = tuboSeg(pU[1], 0.5, P.urina, alto ? 16 : 8, { z: 0.02 });

  // bexiga: pera (larga em cima, afinando para o colo), parede rosada e a urina por dentro; uretra curta que afina e termina em corte
  const BEX = [[0, 3.9], [2.2, 3.5], [3.5, 1.7], [3.4, -0.8], [2.3, -2.9], [1.1, -3.9], [0.55, -4.5], [-0.55, -4.5], [-1.1, -3.9], [-2.3, -2.9], [-3.4, -0.8], [-3.5, 1.7], [-2.2, 3.5]];
  const LUMEN = inflar(BEX, -0.38);
  const nivel = ancora(0, -4.2, [tubo([[-3.6, -4.3], [3.6, -4.3]], 0.01, tons(naPaleta('#FFD36B')), { n: 1 }), tubo([[-3.6, -2.2], [3.6, -2.2]], 4.4, tons(naPaleta('#FFD36B')), { grad: 'v', forca: 0.5, n: 1, ponta: 'seca' })], 'nivel');
  const superficie = tubo([[-3.0, 0], [-1.5, 0.12], [0, 0], [1.5, -0.12], [3.0, 0]], 0.16, tons(naPaleta('#FFFFFF')), { grad: 'liso', op: 0.6, z: 0.01, n: 5 });
  const jatos = [-1, 1].map(() => circulo(0.17, tons(naPaleta('#FFF3C2')), { z: 0.012, grad: 'r', forca: 0.5 }));
  const lumen = vol(LUMEN, tons(naPaleta('#D9707E')), { n: 3, semente: semente + 3, forca: 0.4, rim: false, espec: [], filhos: [nivel, superficie, ...jatos], manter: true });
  const parede = vol(BEX, tons(naPaleta('#F2A092')), { n: 3, semente: semente + 2, forca: 0.45, espec: [[-2.0, 2.4, 0.9, 20]] });
  const uretra = vasoCortado([[0, -4.0], [0, -5.6], [0, -7.2]], [1.2, 0.9, 0.7], tons(naPaleta('#F7B8A8')), { corte: 'fim', n: 4, z: -0.005 });
  const bexG = grupo('bexiga', [uretra, parede, lumen]);
  bexG.position.set(0, -20.4, 0);

  // gotas nos ureteres (do rim à bexiga)
  const caminhos = pU.map((p) => amostrar(p, 6, false));
  const Ls = caminhos.map(comprimentos);
  const gotas = [];
  for (let c = 0; c < 2; c++) for (let k = 0; k < 3; k++) gotas.push({ g: circulo(0.26, COR.amarelo, { z: 0.05, grad: 'd' }), c, k });
  const pulsos = [arteriaE, arteriaD];
  // do fundo para a frente: artéria direita (atrás da cava), cava e ilíacas veias, aorta e ilíacas arteriais, veia esquerda (por cima da aorta)
  empilhar(raiz, [arteriaD, cava, ...ilV, aorta, ...ilA, arteriaE, veiaE, veiaD, kDg, kEg, uE.g, uD.g, bexG, ...gotas.map((o) => o.g)], 0.004);
  const animar = (t) => {
    // bexiga: enche devagar e esvazia rápido, assentando com mola
    const cic = ciclo(t, 12);
    const nv = cic < 0.9 ? 0.15 + 0.6 * ease.suave(cic / 0.9) : 0.75 - 0.6 * ease.out(entre(cic, 0.9, 0.97));
    const sobra = cic >= 0.97 ? 0.04 * (1 - mola((cic - 0.97) * 12, { freq: 14, amort: 6 })) : 0;
    nivel.scale.set(1, Math.max(0.02, (nv + sobra) * 1.0), 1);
    superficie.position.x = 0.15 * Math.sin(t * 2.4);
    superficie.position.y = -4.2 + (nv + sobra) * 7.6;
    const s = 0.82 + 0.2 * nv;
    bexG.scale.set(s, s, 1); bexG.position.y = -20.4 + (1 - s) * 2.0;
    jatos.forEach((j, i) => { const u = frac(t / 1.6 + i * 0.5); j.position.set((i ? 1 : -1) * (2.4 - 1.0 * u), 3.0 - 5.2 * u * u, 0.012); j.scale.setScalar(Math.max(0.001, (0.5 + 0.5 * Math.sin(Math.PI * u)) * surgeESome(u))); }); // nasce e some: o laço não teleporta
    // peristalse nos ureteres e gotas
    [uE, uD].forEach((u, ui) => u.segs.forEach((sg, i) => { const ph = Math.sin(2 * Math.PI * (t / 5 - i / u.segs.length * 1.5 - ui * 0.2)); const c = 1 - 0.26 * Math.max(0, ph) ** 2; sg.scale.set(c, c, 1); }));
    gotas.forEach(({ g, c, k }) => {
      const u = frac(t / 5 + k / 3 + c * 0.17);
      const p = pontoEm(caminhos[c], Ls[c], u);
      g.position.set(p.x, p.y, 0.05);
      const e = Math.max(0.001, (0.6 + 0.4 * Math.sin(Math.PI * u)) * surgeESome(u)); // nasce no rim e some na bexiga
      g.scale.set(e, e, 1);
    });
    // pulso arterial: o rim e a artéria renal incham logo depois da sístole
    const pv = Math.max(0, fases(t - 0.1).v);
    [kEg, kDg].forEach((k) => { const e = 1 + 0.014 * pv; k.scale.set(e, e, 1); });
    pulsos.forEach((p) => p.scale.set(1, 1 + 0.12 * pv, 1));
    aorta.scale.set(1 + 0.05 * Math.max(0, fases(t - 0.04).v), 1, 1);
  };
  animar(0);
  return { raiz, animar };
}

// vasos do hilo (vistos de frente, vindo da esquerda da tela): a veia em cima e a artéria embaixo dela, cortadas na ponta de fora
function vasosDoHilo(z) {
  const veia = vasoCortado([[-5.0, 1.55], [-3.7, 0.85], [-2.5, 0.4], [-0.9, 0.25]], [1.0, 1.0, 0.9, 0.8], P.veia, { corte: 'inicio', n: 6, z: z + 0.001 });
  const arteria = ancora(-3.0, -0.2, [vasoCortado([[-5.0, -0.05], [-3.7, -0.3], [-2.5, -0.55], [-0.9, -0.45]], [0.6, 0.6, 0.55, 0.5], ARTERIA, { corte: 'inicio', n: 6, z })], 'artéria');
  return { veia, arteria };
}

// ---------------------------------------------------------------------------------------------------
// o rim por fora: gordura em volta (uma massa lisa, não bolinhas), a suprarrenal em cima, os vasos e o ureter no hilo
// ---------------------------------------------------------------------------------------------------
function rimFora({ semente }) {
  const raiz = grupo('rim-fora');
  const g = grupo('g');
  const gordura = marcarCamada(vol(inflar(RF.corpo, 0.55), tons(naPaleta('#FFE6BD')), { n: 3, semente, forca: 0.25, rim: false, passo: 0.01, espec: [], z: -0.04 }), 'contexto');
  const supra = suprarrenal(1, semente + 2); supra.position.z = 0.003;
  const k = rimOrgao(1, semente, true);
  const kg = ancora(0, 0, [k], 'rim');
  const { veia, arteria } = vasosDoHilo(0.03);
  const U = RF.ureter, ureter = tuboSeg([[-1.7, -0.5], ...U.eixo.map(([x, y]) => [x, y])], U.larg[0] * 0.6, P.urina, 12, { z: 0.031 });
  empilhar(g, [gordura, supra, kg, ureter.g, veia, arteria], 0.002);
  raiz.add(g);
  const pc = amostrar([[-5.0, -0.05], [-3.7, -0.3], [-2.5, -0.55]], 8, false), vc = amostrar([[-2.5, 0.4], [-3.7, 0.85], [-5.0, 1.55]], 8, false);
  const Lp = comprimentos(pc), Lv = comprimentos(vc);
  const dp = estrela4(0.4, tons(COR.amarelo.luz), { z: 0.05 }), dv = circulo(0.36, tons(naPaleta('#CFE4FF')), { z: 0.05, grad: 'r' });
  raiz.add(dp); raiz.add(dv);
  const animar = (t) => {
    const ua = frac(t / 1.6), ub = frac(t / 1.6 + 0.3), a = pontoEm(pc, Lp, ua), b = pontoEm(vc, Lv, ub);
    dp.position.set(a.x, a.y, 0.05); dv.position.set(b.x, b.y, 0.05); dp.rotation.z = t * 2;
    dp.scale.setScalar(Math.max(0.001, surgeESome(ua))); dv.scale.setScalar(Math.max(0.001, surgeESome(ub))); // nascem e somem: o laço não teleporta
    const pv = Math.max(0, fases(t - 0.1).v);
    kg.scale.setScalar(1 + 0.016 * pv);
    arteria.scale.set(1, 1 + 0.14 * pv, 1);
    ureter.segs.forEach((sg, i) => { const ph = Math.sin(2 * Math.PI * (t / 5 - i / 12 * 1.4)); const c = 1 - 0.25 * Math.max(0, ph) ** 2; sg.scale.set(c, c, 1); });
  };
  animar(0);
  return { raiz, animar };
}

// ---------------------------------------------------------------------------------------------------
// o rim em corte: córtex, nove pirâmides em leque (a papila no cálice), cálices, pelve e ureter, arcos de vasos
// ---------------------------------------------------------------------------------------------------
function rimCorte({ semente }) {
  const raiz = grupo('rim-corte');
  const medCor = tons(naPaleta('#C23557')), cortexCor = tons(naPaleta('#E8566F')), seioCor = tons(naPaleta('#F6C7B6'));
  const cortex = vol(RF.corpo, cortexCor, { n: 3, semente, forca: 0.45, espec: [[2.2, 3.6, 0.45, 70]] });
  // seio renal (a gordura em volta da pelve): uma massa lisa, clara, de onde as pirâmides saem
  const seio = vol(inflar(RF.pelve, 0.9), seioCor, { n: 3, semente: semente + 3, rim: false, forca: 0.3, espec: [] });
  // pirâmide: cone de base curva junto ao córtex e ponta (a papila) no cálice; estrias em leque
  const piramide = (p, i) => {
    const [ax, ay] = p.apice, dx0 = ax - p.base[0], dy0 = ay - p.base[1], L0 = Math.hypot(dx0, dy0), bx = p.base[0] - (dx0 / L0) * 0.3, by = p.base[1] - (dy0 / L0) * 0.3, dx = ax - bx, dy = ay - by, L = Math.hypot(dx, dy), d = [dx / L, dy / L], n = [-d[1], d[0]], h = (p.larg * 1.5) / 2; // a base vai até perto do córtex (fino) e a pirâmide é mais larga
    const base = [bx, by], pts = [[ax - n[0] * 0.15, ay - n[1] * 0.15], [bx - n[0] * h, by - n[1] * h], [bx - d[0] * h * 0.35, by - d[1] * h * 0.35], [bx + n[0] * h, by + n[1] * h], [ax + n[0] * 0.15, ay + n[1] * 0.15]];
    const linhas = [-3, -2, -1, 0, 1, 2, 3].map((k) => [[ax - d[0] * 0.2 + n[0] * k * 0.08, ay - d[1] * 0.2 + n[1] * k * 0.08], [bx + n[0] * k * (h * 0.27), by + n[1] * k * (h * 0.27)]]);
    const v = vol(pts, medCor, { n: 4, semente: semente + 7 + i, rim: false, forca: 0.4, espec: [[bx + d[0] * L * 0.5 - n[0] * h * 0.3, by + d[1] * L * 0.5 - n[1] * h * 0.3, 0.12, 80]], filhos: () => [tubos(linhas, 0.06, tons(naPaleta('#FFB0C0')), { n: 1, op: 0.5 })] });
    return { g: ancora(ax, ay, [v], 'pirâmide'), apice: p.apice, d, base: [bx, by], h, n };
  };
  const pir = RF.piramides.map(piramide);
  const [pcx, pcy] = centro(RF.pelve);
  // cálices menores (a xícara em volta de cada papila) e infundíbulos até a pelve
  const copos = pir.map((q) => { const [ax, ay] = q.apice, ang = Math.atan2(q.d[1], q.d[0]), arco = []; for (let k = 0; k <= 8; k++) { const a = ang + rad(-85 + (170 * k) / 8); arco.push([ax + Math.cos(a) * 0.42, ay + Math.sin(a) * 0.42]); } return tubo(arco, 0.16, P.urina, { z: 0.012, grad: 'liso', n: 3, ponta: 'seca' }); });
  const infund = pir.map((q) => tubo([[q.apice[0] + q.d[0] * 0.4, q.apice[1] + q.d[1] * 0.4], [(q.apice[0] + pcx) / 2 + q.d[0] * 0.2, (q.apice[1] + pcy) / 2 + q.d[1] * 0.2], [pcx, pcy]], 0.3, P.urina, { z: 0.011, grad: 'liso', n: 4, ponta: 'seca' }));
  const pelve = vol(RF.pelve, P.urina, { n: 3, semente: semente + 4, forca: 0.4, rim: false, z: 0.013, espec: [[pcx - 0.2, pcy + 0.6, 0.18, 30]] });
  const U = RF.ureter, ureter = tuboSeg([[pcx, pcy - 0.3], ...U.eixo.map(([x, y]) => [x, y])], U.larg[0] * 0.6, P.urina, 10, { z: 0.011 });
  // vasos do hilo e, dentro do rim, as artérias e veias arqueadas na base das pirâmides
  const { veia, arteria } = vasosDoHilo(0.02);
  // arcos curtos junto à base de cada pirâmide (a artéria arqueada, vermelha, e a veia, azul, um pouco para fora)
  const arco = (q, fora) => { const pts = []; for (let k = -4; k <= 4; k++) { const f = k / 4; pts.push([q.base[0] + q.n[0] * q.h * 0.9 * f - q.d[0] * (q.h * 0.3 * (1 - f * f) + fora), q.base[1] + q.n[1] * q.h * 0.9 * f - q.d[1] * (q.h * 0.3 * (1 - f * f) + fora)]); } return pts; };
  const arcoA = tubos(pir.map((q) => arco(q, 0.04)), 0.09, ARTERIA, { n: 3, z: 0.019, op: 0.95 }), arcoV = tubos(pir.map((q) => arco(q, 0.2)), 0.09, P.veia, { n: 3, z: 0.018, op: 0.95 });
  const interlobares = [];
  empilhar(raiz, [cortex, seio, ...pir.map((q) => q.g), ...infund, ureter.g, ...copos, pelve, arcoV, arcoA, ...interlobares, veia, arteria], 0.002);
  raiz.scale.set(1.9, 1.9, 1);
  // gotas de urina e pulso nos arcos de artérias
  const rota = [pir[1].apice, [(pir[1].apice[0] + pcx) / 2, (pir[1].apice[1] + pcy) / 2], [pcx, pcy], U.eixo[0], U.eixo[1], U.eixo[2], U.eixo[3]];
  const rr = amostrar(rota, 8, false), Lr = comprimentos(rr);
  const gs = [0, 1, 2, 3].map(() => { const gt = circulo(0.3, tons(naPaleta('#FFF3C2')), { z: 0.05, grad: 'r' }); raiz.add(gt); return gt; });
  const animar = (t) => {
    gs.forEach((g, k) => { const u = frac(t / 4 + k / 4), p = pontoEm(rr, Lr, ease.suave(u) * 0.6 + u * 0.4); g.position.set(p.x, p.y, 0.05); g.scale.setScalar(Math.max(0.001, (0.6 + 0.4 * Math.sin(Math.PI * u)) * surgeESome(u))); });
    ureter.segs.forEach((sg, i) => { const ph = Math.sin(2 * Math.PI * (t / 4 - i / 10 * 1.4)); const c = 1 - 0.25 * Math.max(0, ph) ** 2; sg.scale.set(c, c, 1); });
    const pv = Math.max(0, fases(t - 0.08).v);
    arteria.scale.set(1, 1 + 0.12 * pv, 1);
    arcoA.scale.setScalar(1 + 0.012 * Math.max(0, fases(t - 0.12).v));
    pir.forEach((q, i) => { const e = 1 + 0.012 * Math.max(0, fases(t - 0.15 - i * 0.025).v); q.g.scale.setScalar(e); });
  };
  animar(0);
  return { raiz, animar };
}

export function construirUrinario({ vista = 'sistema', detalhe = 'alto', semente = 3 } = {}) {
  if (vista === 'rim') return rimFora({ semente });
  if (vista === 'corte') return rimCorte({ semente });
  return sistema({ semente, detalhe });
}
