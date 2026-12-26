// Órgãos pequenos: mão com ossos (vista palmar, mão esquerda, polegar à direita da tela) e dente em corte (o olho em corte está em
// corpo_olho.js). 1 unidade = 1 cm (desenhados em milímetros e reduzidos a 0,1). Todos com volume de 3 tons, texturas recortadas pela
// silhueta e movimento de função: a mão abre e fecha com os dedos atrasados uns dos outros; o dente tem sangue e sinal nervoso
// percorrendo a polpa.
import { COR, tons, naPaleta } from '../kit/cor.js';
import { circulo, elipse, retangulo, grupo, empilhar, rad, poligono, poligonos, halo } from '../kit/forma.js';
import { listras, pontos, arco, estrela4, esfera } from '../kit/detalhe.js';
import { aleatorio } from '../kit/aleatorio.js';
import { ease, entre, ciclo, vaiEVolta, piscada, mola, cadeia, onda, surgeESome } from '../kit/anim.js';
import { marcarCamada } from '../kit/camadas.js'; // separa o cenário (fundo, ambiente, chão) da peça
import { P, BRANCO, blob, tubo, vol, volTubo, ancora, amostrar, comprimentos, pontoEm, frac, escalar, mover, espelhar, linhaQueSeDesenha, semCaixa, pontosT, ramificar, dentro, inflar } from './corpo_base.js';
import { MAO_FORMAS } from './corpo_mao_formas.js';

// =====================================================================================================
// MÃO COM OSSOS (cm). Formas medidas na Gray 219 (ossos da mão esquerda, face volar) por um script de extração (fora deste repositório) -> corpo_mao_formas.js.
// Aqui a mão está girada 180 graus em relação à prancha: dedos para cima, polegar à esquerda (continua a esquerda, face palmar).
// As 14 falanges dos 4 dedos têm o contorno da prancha (cabeças, hastes e bases); metacarpos, polegar e os 8 ossos do carpo vêm de
// contornos lidos nas grades da prancha e conferidos por sobreposição. Cada falange é um grupo com pivô na própria base (ação sobreposta).
// =====================================================================================================
const DEDOS = [
  { id: 'mindinho', base: [-2.2, 3.0], am: -14, lm: 5.2, ad: -13, f: [3.2, 1.8, 1.8], w: 0.5 },
  { id: 'anelar', base: [-1.1, 3.15], am: -6, lm: 5.7, ad: -5, f: [4.1, 2.7, 2.0], w: 0.56 },
  { id: 'medio', base: [0.1, 3.3], am: 0, lm: 6.5, ad: 2, f: [4.4, 2.8, 2.0], w: 0.58 },
  { id: 'indicador', base: [1.3, 3.1], am: 6, lm: 6.7, ad: 9, f: [4.0, 2.4, 1.9], w: 0.56 },
]; // só para maoSimples (o esqueleto completo)
const S_MAO = MAO_FORMAS.escala.cmPorPixel;

// Rádio e ulna (cm, mão girada: dedos para cima, polegar à esquerda). A Gray 219 começa no carpo, então estes saem da anatomia de livro,
// na escala da prancha: o rádio alarga para o punho (~3,9 cm) e termina no processo estiloide, a ponta que desce ao lado do escafoide até a
// cintura dele (a face articular inclina ~1 cm do lado do polegar para o lado da ulna, com as duas fossetas, do escafoide e do semilunar, e o
// entalhe onde a cabeça da ulna gira); a ulna termina numa cabeça redonda, com o estiloide em pino do lado de fora. Na v1 de 30/10 eram dois
// tubos com ponta redonda e duas bolinhas ("tampas lisas, sem estiloides" no teste às cegas).
const RADIO = [[-2.2, -9.0], [-2.25, -6.5], [-2.5, -4.6], [-3.05, -3.3], [-3.45, -2.3], [-3.5, -1.6], [-3.35, -1.15], [-3.1, -1.25], [-2.6, -1.75], [-1.9, -2.05],
  [-1.1, -2.1], [-0.95, -2.02], [-0.6, -2.12], [0.2, -2.18], [0.55, -2.25], [0.62, -2.6], [0.5, -3.1], [0.2, -3.6], [-0.25, -4.8], [-0.75, -6.5], [-0.8, -9.0]];
const RADIO_ART = [[-3.05, -1.36], [-2.6, -1.82], [-1.9, -2.12], [-1.1, -2.17], [-0.6, -2.19], [0.2, -2.25], [0.5, -2.31]];      // cartilagem da face articular
const ULNA = [[1.25, -9.0], [1.2, -6.0], [1.0, -4.2], [0.85, -3.4], [0.72, -2.9], [0.8, -2.5], [1.1, -2.3], [1.6, -2.25], [1.95, -2.3], [2.05, -2.0], [2.2, -1.78],
  [2.38, -1.9], [2.42, -2.3], [2.38, -2.8], [2.25, -3.4], [2.2, -4.2], [2.25, -6.0], [2.3, -9.0]];

// largura e centro de um polígono numa altura y (cruza as arestas): a capa de cartilagem dos ossos com poucos pontos (polegar), onde a
// faixa de pontos de faixaY fica vazia; na v1 o polegar saía sem cartilagem nas juntas e as juntas dele não se viam de longe
function larguraEm(poly, y) {
  const xs = [];
  for (let i = 0; i < poly.length; i++) {
    const [x0, y0] = poly[i], [x1, y1] = poly[(i + 1) % poly.length];
    if ((y0 <= y && y1 > y) || (y1 <= y && y0 > y)) xs.push(x0 + ((y - y0) / (y1 - y0)) * (x1 - x0));
  }
  return xs.length >= 2 ? { x: (Math.min(...xs) + Math.max(...xs)) / 2, w: Math.max(...xs) - Math.min(...xs) } : null;
}
// capa de cartilagem na ponta de um osso longo dado no mundo (metacarpos: lado E de base a cabeça e lado D de volta, como em extrair_mao.py)
function capaOsso(poly, ponta, c, esp = 0.12) {
  const n = poly.length / 2, [a, b] = ponta === 'cabeca' ? [poly[n - 1], poly[n]] : [poly[0], poly[poly.length - 1]];
  const [o1, o2] = ponta === 'cabeca' ? [poly[0], poly[poly.length - 1]] : [poly[n - 1], poly[n]];
  const cx = (a[0] + b[0]) / 2, cy = (a[1] + b[1]) / 2, ox = (o1[0] + o2[0]) / 2, oy = (o1[1] + o2[1]) / 2, L = Math.hypot(cx - ox, cy - oy) || 1;
  const ux = (ox - cx) / L, uy = (oy - cy) / L, w = Math.hypot(a[0] - b[0], a[1] - b[1]);
  return elipse(w * 0.42, esp, c, { x: cx + ux * 0.1, y: cy + uy * 0.1, rot: (Math.atan2(uy, ux) * 180) / Math.PI + 90, grad: 'd', forca: 0.4, op: 0.85, z: 0.003 });
}

// extremos de uma lista de pontos: largura e centro de uma faixa de y (para a capa de cartilagem de uma ponta do osso)
function faixaY(poly, y0, y1) {
  const v = poly.filter(([, y]) => y >= y0 && y <= y1);
  if (v.length < 2) return null;
  const xs = v.map(([x]) => x), a = Math.min(...xs), b = Math.max(...xs);
  return { x: (a + b) / 2, w: b - a };
}

export function construirMao({ estilo = 'marfim', semente = 2, carne: comCarne = true } = {}) {
  const raiz = grupo('mao');
  const raioX = estilo === 'raiox', reg = estilo === 'regioes';
  // fundo atmosférico (halo = fundo, bokeh em duas escalas = ambiente; kit/camadas.js), fora do enquadramento
  raiz.add(semCaixa(grupo('fundo-mao', [marcarCamada(halo(10, (raioX ? tons(naPaleta('#35D7FF')) : tons(naPaleta('#7A5BFF'))).base, 0.5, { x: 0.5, y: 6.5, z: -3 }), 'fundo'), marcarCamada(halo(5, tons(naPaleta('#E6287E')).base, 0.28, { x: 0.5, y: 1.5, z: -2.95 }), 'fundo'), marcarCamada(halo(3, tons(naPaleta('#19CFC0')).base, 0.22, { x: -3.5, y: 11.0, z: -2.94 }), 'fundo'), marcarCamada(pontosT(16, semente, [tons(COR.roxo.base), tons(COR.anil.base), tons(COR.ciano.base)], { w: 12, h: 22, x: 0.5, y: 6.5, rMin: 0.2, rMax: 0.7, op: 0.22, z: -2.9 }), 'ambiente'), marcarCamada(pontosT(22, semente + 2, [tons(COR.ciano.base), tons(COR.azul.base), BRANCO.base], { w: 12, h: 22, x: 0.5, y: 6.5, rMin: 0.05, rMax: 0.14, op: 0.55, z: -2.8 }), 'ambiente')])));
  const cC = reg ? COR.laranja : raioX ? tons(naPaleta('#BFEFFF')) : P.osso;
  const cM = reg ? COR.amarelo : raioX ? tons(naPaleta('#CFF3FF')) : P.osso;
  const cF = reg ? COR.turquesa : raioX ? tons(naPaleta('#E3FAFF')) : P.osso;
  const cart = raioX ? tons(naPaleta('#4FA8FF')) : tons(naPaleta('#9FD8FF'));
  const carne = raioX ? tons(naPaleta('#4FA8FF')) : reg ? tons(naPaleta('#C9B8FF')) : tons(naPaleta('#F7BFA3'));
  const partes = [];
  const d2r = (a) => (a * Math.PI) / 180;
  const M = MAO_FORMAS;

  // carne: a palma (o casco dos ossos da prancha engordado) e o antebraço; os dedos levam a carne em volta de cada falange
  if (comCarne) {
    partes.push(vol(M.palma, carne, { z: -0.02, op: 0.3, semente, n: 2, rim: true, espec: [[1.5, 2.0, 0.7, 70]], filhos: () => [tubo([[1.6, 5.5], [1.2, 2.5], [1.6, -1.0]], 0.14, COR.vermelho, { grad: 'liso', op: 0.4, n: 4 }), tubo([[-1.6, 5.2], [-1.2, 2.0], [-1.7, -1.2]], 0.14, P.veia, { grad: 'liso', op: 0.4, n: 4 })] }));
    partes.push(vol([[-3.0, -1.6], [-3.2, -5.0], [-3.0, -9.0], [3.0, -9.0], [3.2, -5.0], [3.0, -1.6]], carne, { z: -0.021, op: 0.3, semente: semente + 1, n: 4, rim: true }));
  }
  // antebraço: rádio (do lado do polegar, à esquerda) e ulna, com a extremidade distal larga e o processo estiloide
  partes.push(vol(RADIO, cC, { n: 3, z: 0, semente: semente + 40, rim: true }), vol(ULNA, cC, { n: 3, z: 0, semente: semente + 41, rim: true }));
  partes.push(tubo(RADIO_ART, 0.13, cart, { grad: 'liso', op: 0.85, n: 4 }), elipse(0.62, 0.13, cart, { x: 1.62, y: -2.12, grad: 'd', forca: 0.4, op: 0.85 })); // cartilagem do rádio e o disco sobre a ulna
  // carpo: os 8 ossos com o contorno lido na prancha, encaixados (juntas finas, sem o inchaço de 0,12 cm da v1) e sem o brilho em cada um
  // (as bolinhas de brilho liam como pedrinhas); por cima, os relevos que dão nome a eles: gancho do hamato, tubérculo do escafoide, crista do trapézio
  Object.entries(M.carpo).forEach(([nome, pts0], i) => partes.push(vol(inflar(pts0, 0.03), cC, { n: 3, z: 0.002, semente: semente + i, rim: true, espec: [], passo: 0.035 })));
  Object.values(M.relevosCarpo).forEach((pts, i) => partes.push(vol(pts, cC, { n: 3, z: 0.0025, semente: semente + 50 + i, rim: true, passo: 0.09 })));
  // metacarpos dos quatro dedos e do polegar (parados), com a capa de cartilagem na cabeça
  const capa = (poly, y0, y1, c, esp = 0.16) => { const f = faixaY(poly, y0, y1) || larguraEm(poly, (y0 + y1) / 2); return f ? elipse(f.w / 2, esp, c, { x: f.x, y: (y0 + y1) / 2, grad: 'd', forca: 0.4, op: 0.85, z: 0.003 }) : null; };
  const addv = (poly, c, o = {}) => partes.push(vol(poly, c, { n: 3, rim: true, ...o }));
  Object.values(M.metacarpos).forEach((poly, i) => addv(poly, cM, { z: 0.004, semente: semente + 20 + i, espec: [[poly[0][0], poly[0][1], 0.25, 30]] }));
  addv(M.polegar.mc, cM, { z: 0.004, semente: semente + 30 });
  // cartilagem nas cabeças dos metacarpos e nas duas pontas do metacarpo do polegar (a junta com o trapézio, que a v1 não mostrava)
  [...Object.values(M.metacarpos), M.polegar.mc].forEach((poly) => partes.push(capaOsso(poly, 'cabeca', cart)));
  partes.push(capaOsso(M.polegar.mc, 'base', cart, 0.14));
  // sesamoides do polegar
  M.sesamoides.forEach(([x, y], i) => partes.push(circulo(0.22 - 0.03 * i, cC, { x, y, z: 0.007, grad: 'd', forca: 0.5 })));
  // falanges: grupos com pivô na base (o contorno vem da prancha), mais a carne em volta e as capas de cartilagem nas juntas
  const dedos = [];
  const falangeG = (o, c, w, distal = false) => {
    const g = grupo('falange');
    const L = o.L;
    if (comCarne) g.add(poligono(amostrar(inflar(o.poly, 0.3), 2, true), tons(carne.base), { z: -0.012, op: 0.3, grad: 'liso' }));
    g.add(vol(o.poly, c, { n: 1, z: 0, semente: semente + w, rim: true, espec: [[o.poly[Math.floor(o.poly.length * 0.18)][0], L * 0.35, 0.12, 80]] }));
    // capas de cartilagem nas juntas (a ponta do dedo não tem junta, então a falange distal leva capa só na base)
    [distal ? null : capa(o.poly, L - 0.14, L, cart, 0.13), capa(o.poly, 0, 0.14, cart, 0.1)].forEach((e) => e && g.add(e));
    return g;
  };
  M.dedos.forEach((d, i) => {
    const segs = d.ossos.map((o, k) => { const pv = grupo('pv', [falangeG(o, cF, i * 3 + k, k === d.ossos.length - 1)]); pv.rotation.z = -d2r(d.ad); return pv; });
    // distância entre as origens de ossos vizinhos (inclui o vão da articulação)
    const passos = d.ossos.map((o, k) => (k < d.ossos.length - 1 ? Math.hypot(d.ossos[k + 1].juntaPx[0] - o.juntaPx[0], d.ossos[k + 1].juntaPx[1] - o.juntaPx[1]) * S_MAO : o.L));
    dedos.push({ d, hx: d.mcp[0], hy: d.mcp[1], segs, passos });
    segs.forEach((sg) => partes.push(sg));
  });
  // polegar: 2 falanges articuladas (o metacarpo é parado, acima)
  const P_ = M.polegar, polSegs = [falangeG({ poly: P_.pp.poly, L: P_.pp.L }, cF, 90), falangeG({ poly: P_.dp.poly, L: P_.dp.L }, cF, 91, true)];
  polSegs.forEach((sg, k) => { sg.rotation.z = -d2r(k ? P_.dp.ad : P_.pp.ad); partes.push(sg); });
  const passoPol = Math.hypot(P_.dp.ip[0] - P_.pp.mcp[0], P_.dp.ip[1] - P_.pp.mcp[1]);
  empilhar(raiz, partes, 0.002);

  const posicionar = (us, up) => {
    dedos.forEach(({ d, hx, hy, segs, passos }, i) => {
      const u = us[i];
      const f1 = d2r(72 * u[0]), f2 = d2r(95 * u[1]), f3 = d2r(62 * u[2]);
      const phi = [f1, f1 + f2, f1 + f2 + f3];
      let x = hx, y = hy;
      segs.forEach((s, k) => {
        const c = Math.cos(phi[k]);
        s.position.set(x, y, s.position.z);
        s.scale.set(1, Math.abs(c) < 0.12 ? 0.12 * Math.sign(c || 1) : c, 1);
        x += Math.sin(d2r(d.ad)) * passos[k] * c; y += Math.cos(d2r(d.ad)) * passos[k] * c;
      });
    });
    // polegar: a falange proximal gira em direção à palma (para a direita, o polegar fica à esquerda) e a distal acompanha
    const a1 = d2r(30 * up[0]), ad1 = P_.pp.ad + 25 * up[0];
    polSegs[0].position.set(P_.pp.mcp[0], P_.pp.mcp[1], polSegs[0].position.z);
    polSegs[0].scale.set(1, Math.cos(a1), 1);
    polSegs[0].rotation.z = -d2r(ad1);
    const x1 = P_.pp.mcp[0] + Math.sin(d2r(ad1)) * passoPol * Math.cos(a1), y1 = P_.pp.mcp[1] + Math.cos(d2r(ad1)) * passoPol * Math.cos(a1);
    polSegs[1].position.set(x1, y1, polSegs[1].position.z);
    polSegs[1].scale.set(1, Math.cos(a1 + d2r(50 * up[1])), 1);
    polSegs[1].rotation.z = -d2r(P_.dp.ad + 25 * up[0] + 40 * up[1]);
  };
  const animar = (t) => {
    // laço de 4 s: abre e fecha; o mindinho lidera, os outros atrasam um pouco (ação sobreposta); a falange distal atrasa mais
    const dedoU = (i) => [0, 1, 2].map((j) => ease.inOut(vaiEVolta(t - i * 0.2 - j * 0.14, 4, ease.inOut)));
    posicionar([0, 1, 2, 3].map(dedoU), [ease.inOut(vaiEVolta(t - 0.7, 4, ease.inOut)), ease.inOut(vaiEVolta(t - 0.9, 4, ease.inOut))]);
    raiz.rotation.z = rad(2 * vaiEVolta(t - 0.2, 4, ease.inOut));
  };
  animar(0);
  return { raiz, animar };
}

// versão simples para o esqueleto completo: os MESMOS ossos da mão da Gray 219 (carpo, metacarpos, 14 falanges e o polegar) parados na pose
// de repouso, em 3 malhas (sombra, osso e luz) para o esqueleto não pesar. Dedos para cima, polegar em -x (a mão esquerda da prancha),
// punho na origem, ~19 cm de comprimento; o esqueleto gira 180 graus e espelha por lado, e o polegar fica para fora (posição anatômica).
export function maoSimples(cor) {
  const g = grupo('mao-simples');
  const M = MAO_FORMAS, E = M.escala, t = tons(cor), d2r = (a) => (a * Math.PI) / 180;
  const DY = 2.0, mx = ([x, y]) => [x, y + DY];
  const mundoPx = ([X, Y]) => [(E.origemPx[0] - X) * E.cmPorPixel, (Y - E.origemPx[1]) * E.cmPorPixel];
  const noMundo = (Pj, ad, poly) => { const a = d2r(ad), dw = [Math.sin(a), Math.cos(a)], r = [Math.cos(a), -Math.sin(a)]; return poly.map(([x, y]) => [Pj[0] + x * r[0] + y * dw[0], Pj[1] + x * r[1] + y * dw[1]]); };
  const polys = [], largos = [];
  const add = (poly, largo = true) => { const q = poly.map(mx); polys.push(q); if (largo) largos.push(q); };
  Object.values(M.carpo).forEach((p) => add(inflar(p, 0.03), false));
  Object.values(M.metacarpos).forEach((p) => add(p));
  add(M.polegar.mc);
  M.dedos.forEach((d) => d.ossos.forEach((o, k) => add(noMundo(mundoPx(o.juntaPx), d.ad, o.poly), k < 2)));
  add(noMundo(M.polegar.pp.mcp, M.polegar.pp.ad, M.polegar.pp.poly));
  add(noMundo(M.polegar.dp.ip, M.polegar.dp.ad, M.polegar.dp.poly), false);
  const desl = (ps, dx, dy) => ps.map((q) => q.map(([x, y]) => [x + dx, y + dy]));
  g.add(poligonos(desl(polys, 0.12, -0.14), tons(t.sombra), { grad: 'liso', z: 0 }));
  g.add(poligonos(polys, cor, { grad: 'liso', z: 0.001 }));
  g.add(poligonos(desl(largos.map((q) => inflar(q, -0.13)), -0.05, 0.07), tons(t.luz), { grad: 'liso', op: 0.55, z: 0.002 }));
  return g;
}

// =====================================================================================================
// DENTE EM CORTE (mm)
// =====================================================================================================
const CEMENTO = tons(naPaleta('#EBC77E'));
const OSSO_ALV = tons(naPaleta('#D9A37A'));

function camadasDente(coroa, rM, rD, semente, carie, tipo) {
  const R = aleatorio(semente);
  const g = grupo(tipo);
  const incisivo = tipo === 'incisivo';
  const raizes = incisivo ? [[[0, -1.6], [0, -9], [0, -16.5]]] : [rM, rD];
  const largR = incisivo ? [5.6, 3.8, 1.2] : [4.0, 2.8, 1.1];
  // osso alveolar com trabéculas e gengiva
  const ossoW = incisivo ? 9 : 10.5;
  const osso = vol([[-ossoW, -1.8], [-6, -2.0], [0, -2.4], [6, -2.0], [ossoW, -1.8], [ossoW, -19], [6, -21.5], [-6, -21.5], [-ossoW, -19]], OSSO_ALV, {
    z: -0.03, semente, rim: false, espec: [[-ossoW * 0.7, -4, 0.7, 10]],
    filhos: (S, b) => [pontos(46, semente + 2, [tons(OSSO_ALV.sombra).base, tons(OSSO_ALV.luz).base, BRANCO.base], { w: b.w, h: b.h, x: b.cx, y: b.cy, rMin: 0.08, rMax: 0.35, op: 0.4 })].concat([0, 1, 2, 3, 4, 5, 6].map((i) => tubo([[-ossoW + 2 + i * 2.6, -4], [-ossoW + 1 + i * 2.8, -9], [-ossoW + 2.5 + i * 2.5, -14]], 0.16, tons(OSSO_ALV.luz), { grad: 'liso', op: 0.4, n: 4 }))),
  });
  const gengiva = [1, -1].map((s) => vol([[s * ossoW, 1.4], [s * 7.4, 1.8], [s * 6.0, 1.8], [s * 5.5, 0.6], [s * 5.6, -1.4], [s * 6.2, -3.0], [s * ossoW, -3.2]], P.gengiva, { z: 0.02, semente: semente + s, espec: [[s * 8, 0.8, 0.5, 15]] }));
  // ligamento periodontal (com fibras), cemento, dentina com túbulos
  const lig = raizes.map((p) => volTubo(p, largR.map((w) => w + 0.6), tons(naPaleta('#FFC5B8')), { z: -0.01, n: 6, esp: false }));
  const fibrasLig = raizes.map((p) => grupo('fibras', [0, 1, 2, 3, 4, 5, 6].map((i) => { const k = i / 6, x = p[0][0] + (p[2][0] - p[0][0]) * k, y = p[0][1] + (p[2][1] - p[0][1]) * k, w = largR[0] + (largR[2] - largR[0]) * k; return [tubo([[x - w / 2 - 0.1, y], [x - w / 2 - 0.5, y - 0.4]], 0.07, tons(naPaleta('#FFE3DA')), { z: 0.0, grad: 'liso', n: 2, op: 0.8 }), tubo([[x + w / 2 + 0.1, y], [x + w / 2 + 0.5, y - 0.4]], 0.07, tons(naPaleta('#FFE3DA')), { z: 0.0, grad: 'liso', n: 2, op: 0.8 })]; }).flat()));
  const cem = raizes.map((p) => volTubo(p, largR, CEMENTO, { z: 0, n: 6, esp: false }));
  const dent = raizes.map((p) => volTubo(p, largR.map((w) => w * 0.88), P.dentina, { z: 0.004, n: 6, esp: false }));
  const tubulos = (S, b) => [listras(b.w * 1.4, b.h * 1.4, 90, 0.05, 0.2, tons(naPaleta('#C9944A')), { op: 0.22, x: b.cx, y: b.cy })];
  // coroa: esmalte (com prismas), dentina interna, polpa
  const esmalte = vol(coroa, P.esmalte, { z: 0.006, semente: semente + 3, espec: [[coroa[2][0] * 0.7, coroa[2][1] * 0.9, 0.6, 70]], filhos: (S, b) => [listras(b.w * 1.4, b.h * 1.4, 80, 0.04, 0.28, tons(naPaleta('#9FC8E8')), { op: 0.25, x: b.cx, y: b.cy })] });
  const dentCoroa = vol(coroa.map(([x, y]) => [x * 0.8, y * 0.78 + (incisivo ? 0.1 : 0.45)]), P.dentina, { z: 0.008, semente: semente + 4, rim: false, filhos: tubulos, espec: [[-1.8, 2.5, 0.35, 70]] });
  const camaraPts = incisivo ? [[-2.0, 5.2], [0, 6.2], [2.0, 5.2], [1.6, 1.4], [0.6, 0.2], [-0.6, 0.2], [-1.6, 1.4]] : [[-2.7, 3.6], [-1.3, 4.3], [0.0, 3.9], [1.3, 4.3], [2.7, 3.6], [2.5, 1.2], [0.9, 0.1], [-0.9, 0.1], [-2.5, 1.2]];
  const camara = vol(camaraPts, P.polpa, { z: 0.012, semente: semente + 5, espec: [[-0.8, 3.0, 0.3, 80]], filhos: (S, b) => [tubo([[-1.2, 1.0], [-0.4, 2.6], [-0.9, 3.8]], 0.12, COR.vermelho, { grad: 'liso', op: 0.65, n: 4 }), tubo([[1.2, 1.0], [0.6, 2.6], [1.0, 3.8]], 0.12, P.veia, { grad: 'liso', op: 0.65, n: 4 })] });
  const canais = raizes.map((p) => volTubo([[p[0][0] * 0.55, 0.4], [p[1][0] * 0.9, p[1][1]], [p[2][0] * 0.98, p[2][1] + 0.6]], incisivo ? [1.8, 1.0, 0.35] : [1.5, 0.8, 0.3], P.polpa, { z: 0.012, n: 6, esp: false }));
  const feixe = raizes.map((p, i) => grupo('feixe', [
    tubo([[p[2][0], p[2][1] + 0.4], [p[2][0] * 1.15, -16], [p[2][0] * 1.5, -20.5]], 0.5, COR.amarelo, { z: 0.014, grad: 'liso', n: 5 }),
    tubo([[p[2][0], p[2][1] + 0.2], [p[2][0] * 1.05 + (i ? 0.5 : -0.5), -16], [p[2][0] * 1.3 + (i ? 1 : -1), -20.5]], 0.35, COR.vermelho, { z: 0.014, grad: 'liso', n: 5 }),
  ]));
  const itens = [osso, ...gengiva, ...lig, ...fibrasLig, ...cem, ...dent, esmalte, dentCoroa, camara, ...canais, ...feixe];
  let cavG = null, halo = null, bacterias = null;
  if (carie) {
    cavG = vol([[-1.6, 7.4], [-0.9, 5.2], [-1.2, 3.6], [0.2, 3.0], [1.4, 4.0], [1.0, 5.6], [1.8, 7.0], [0.4, 7.0]], tons(naPaleta('#3A2150')), { z: 0.02, semente, rim: false, espec: [[0.0, 4.8, 0.2, 70]] });
    const borda = blob([[-2.1, 7.4], [-1.4, 4.6], [-1.6, 3.2], [0.2, 2.4], [1.9, 3.6], [1.6, 5.8], [2.3, 7.2]], tons(naPaleta('#8A5A2E')), { grad: 'v', forca: 0.4, z: 0.016, op: 0.85 });
    halo = ancora(0, 2.5, [elipse(2.6, 1.7, COR.laranja, { grad: 'r', forca: 0.3, op: 0.55 })], 'inflamacao'); halo.position.z = 0.011;
    bacterias = grupo('bacterias', [0, 1, 2, 3, 4, 5].map((i) => circulo(0.18, tons(i % 2 ? tons(naPaleta('#B8E83A')).base : tons(naPaleta('#2FC46A')).base), { x: -0.8 + (i % 3) * 0.8, y: 4.0 + Math.floor(i / 3) * 1.2, z: 0.022, grad: 'd' })));
    itens.push(halo, borda, cavG, bacterias);
  }
  itens.forEach((p) => g.add(p));
  g.userData = { raizes, canal: incisivo ? [[0, 1], [0, -8], [0, -16]] : null, halo, bacterias, canais };
  return g;
}

export function construirDente({ tipo = 'molar', semente = 4 } = {}) {
  const incisivo = tipo === 'incisivo';
  const coroaM = [[-5.2, 0.2], [-5.6, 3.0], [-4.8, 6.0], [-3.6, 7.6], [-2.2, 6.2], [-1.2, 5.2], [0.0, 5.0], [1.2, 5.2], [2.2, 6.2], [3.6, 7.6], [4.8, 6.0], [5.6, 3.0], [5.2, 0.2], [4.0, -1.4], [0.0, -2.4], [-4.0, -1.4]];
  const coroaI = [[-4.0, 0.2], [-4.4, 4.0], [-4.3, 8.0], [-3.6, 9.6], [0, 9.9], [3.6, 9.6], [4.3, 8.0], [4.4, 4.0], [4.0, 0.2], [2.6, -1.4], [0, -2.2], [-2.6, -1.4]];
  const rM = [[-3.2, -1.8], [-3.0, -7.5], [-2.7, -13.4]], rD = [[3.2, -1.8], [3.0, -7.5], [2.7, -13.4]];
  const raiz = camadasDente(incisivo ? coroaI : coroaM, rM, rD, semente, tipo === 'carie', incisivo ? 'incisivo' : 'molar');
  const dentro = grupo('dente', [raiz]);
  dentro.scale.set(0.1, 0.1, 1);
  const { halo, bacterias, raizes } = raiz.userData;
  // sangue e sinal nervoso percorrem a polpa: pontos que sobem e descem pelos canais (função de t), laço de 3 s
  const rotas = (incisivo ? [[[0, 5.4], [0, 1], [0, -8], [0, -16.2]]] : [[[-1.2, 3.8], [-1.8, 0.4], [-3.0, -7.5], [-2.7, -13.2]], [[1.2, 3.8], [1.8, 0.4], [3.0, -7.5], [2.7, -13.2]]]).map((p) => amostrar(p, 8, false));
  const Ls = rotas.map(comprimentos);
  const pulsos = [];
  rotas.forEach((_, i) => { for (let k = 0; k < 3; k++) { const a = circulo(0.32, COR.vermelho, { z: 0.05, grad: 'd' }), n = estrela4(0.5, tons(COR.amarelo.luz), { z: 0.051 }); raiz.add(a); raiz.add(n); pulsos.push({ a, n, i, k }); } });
  const animar = (t) => {
    pulsos.forEach(({ a, n, i, k }) => {
      const u = frac(t / 3 + k / 3 + i * 0.12), p = pontoEm(rotas[i], Ls[i], ease.inOut(u) * 0.75 + u * 0.25);
      a.position.set(p.x, p.y, 0.05); a.scale.setScalar(Math.max(0.001, (0.5 + 0.7 * Math.sin(Math.PI * u)) * surgeESome(u))); // nasce e some: o laço não teleporta
      const un = frac(t / 3 - k / 3 + i * 0.3), q = pontoEm(rotas[i], Ls[i], 1 - ease.suave(un));
      n.position.set(q.x + 0.4, q.y, 0.051); n.scale.setScalar(0.001 + 0.9 * Math.sin(Math.PI * un) ** 2); n.rotation.z = un * 2;
    });
    if (halo) halo.scale.setScalar(1 + 0.1 * Math.sin(t * 4));
    if (bacterias) bacterias.children.forEach((b, i) => { b.scale.setScalar(0.8 + 0.3 * Math.sin(t * 3 + i)); });
  };
  animar(0);
  return { raiz: dentro, animar };
}
