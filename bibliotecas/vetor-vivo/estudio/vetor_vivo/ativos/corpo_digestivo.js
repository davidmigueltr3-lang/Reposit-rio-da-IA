// Sistema digestivo (vista de frente, fígado à esquerda da tela = lado direito do corpo). 1 unidade = 1 cm (abdome com ~32 cm de largura).
// FORMAS MEDIDAS na Gray 1224 (as vísceras projetadas na parede do abdome, por cor) por um script de extração (fora deste repositório), que grava
// corpo_digestivo_formas.js: o fígado (vermelho), o estômago (amarelo) e o que o fígado esconde dele, o ceco e o sigmoide (amarelo).
// O resto segue a mesma prancha e o abdome adulto: esôfago pela fenda do fígado até o cárdia, duodeno em C com a cabeça do pâncreas dentro,
// pâncreas até o baço, intestino delgado em alças que enchem o espaço que a prancha mostra (7 fileiras que vão encurtando para a pelve, e
// terminam no ceco), colo em moldura (ascendente, transverso que pende, descendente, sigmoide e reto). Vesícula no entalhe do fígado.
// O tubo é feito em SEGMENTOS (cada um com pivô próprio) para a peristalse: uma onda de contração percorre o esôfago, o delgado e o colo;
// o estômago se amassa em ondas; a vesícula espreme quando o bolo chega ao duodeno; o fígado acompanha a respiração. Um bolo luminoso
// percorre o tubo em 16 s (laço), devagar no estômago; atrás do fígado ele some (e reaparece), como a comida que passa por trás.
import { COR, tons, naPaleta } from '../kit/cor.js';
import { circulo, elipse, grupo, poligonos } from '../kit/forma.js';
import { estrela4 } from '../kit/detalhe.js';
import { aleatorio } from '../kit/aleatorio.js';
import { ease, entre, chaves, vaiEVolta } from '../kit/anim.js';
import { P, BRANCO, poligono, tubo, tubos, vol, volTubo, ancora, amostrar, comprimentos, pontoEm, inflar, dentro, sulcos, mover, girar, escalar } from './corpo_base.js';
import { DIGESTIVO_FORMAS as F } from './corpo_digestivo_formas.js';

export const VOLTA = 16; // segundos para o bolo ir da boca ao ânus (laço fechado)

// Tubo em segmentos com pivô próprio (peristalse). Cada segmento: base escura, corpo claro deslocado, faixa de luz e pregas.
export function tuboSeg(pts, w, cor, nSeg, { n = 8, pregas = 'liso', z = 0 } = {}) {
  const c = amostrar(pts, n, false), t = tons(cor);
  const por = Math.max(2, Math.ceil((c.length - 1) / nSeg)), segs = [], g = grupo('tubo-seg');
  const W = (i) => (typeof w === 'number' ? w : w[Math.min(w.length - 1, Math.floor((i / (c.length - 1)) * w.length))]);
  for (let i = 0; i < c.length - 1; i += por) {
    const trecho = c.slice(i, Math.min(c.length, i + por + 1));
    if (trecho.length < 2) continue;
    const wm = W(i);
    const mx = trecho.reduce((a, p) => a + p[0], 0) / trecho.length, my = trecho.reduce((a, p) => a + p[1], 0) / trecho.length;
    const loc = trecho.map(([x, y]) => [x - mx, y - my]);
    const seg = grupo('seg');
    seg.add(tubo(loc, wm, tons(t.sombra), { n: 1, grad: 'liso' }));
    seg.add(tubo(loc.map(([x, y]) => [x - wm * 0.13, y + wm * 0.13]), wm * 0.78, cor, { n: 1, grad: 'd', forca: 0.5, z: 0.001 }));
    seg.add(tubo(loc.map(([x, y]) => [x - wm * 0.27, y + wm * 0.26]), wm * 0.16, tons(t.luz), { n: 1, grad: 'liso', op: 0.8, z: 0.002, ponta: 'seca' }));
    if (pregas === 'pregas' || pregas === 'haustra') {
      const [a, b] = [trecho[Math.floor(trecho.length * 0.5) - 1] || trecho[0], trecho[Math.floor(trecho.length * 0.5) + 1] || trecho[trecho.length - 1]];
      let tx = b[0] - a[0], ty = b[1] - a[1]; const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
      const ww = wm * (pregas === 'haustra' ? 0.46 : 0.4), c0 = trecho[Math.floor(trecho.length / 2)];
      seg.add(tubo([[c0[0] - mx - ty * ww, c0[1] - my + tx * ww], [c0[0] - mx + ty * ww, c0[1] - my - tx * ww]], wm * (pregas === 'haustra' ? 0.07 : 0.05), tons(t.sombra), { n: 2, grad: 'liso', op: 0.7, z: 0.003, ponta: 'seca' }));
    }
    seg.position.set(mx, my, 0);
    g.add(seg);
    segs.push(seg);
  }
  g.position.z = z;
  g.userData.centro = c;
  return { g, segs, c };
}

// o tubo termina num corte aberto (esôfago em cima, reto embaixo): anel da parede com o lúmen escuro, como as pontas dos vasos
function corteAberto(x, y, px, py, w, cor, z) {
  const t = tons(cor), a = Math.atan2(y - py, x - px), rot = (a * 180) / Math.PI + 90, g = grupo('corte');
  g.add(elipse(w / 2, (w / 2) * 0.32, tons(t.sombra), { x: x + Math.cos(a) * w * 0.02, y: y + Math.sin(a) * w * 0.02, rot, grad: 'liso', z: z + 0.0035 }));
  g.add(elipse(w / 2, (w / 2) * 0.32, tons(t.luz), { x, y, rot, grad: 'liso', z: z + 0.004 }));
  g.add(elipse(w * 0.34, w * 0.34 * 0.32, tons(t.sombra).sombra, { x: x - Math.cos(a) * w * 0.015, y: y - Math.sin(a) * w * 0.015, rot, grad: 'liso', z: z + 0.0045 }));
  return g;
}

// ponto da borda de baixo de um polígono em x (o menor y onde a vertical de x o corta)
function bordaBaixo(poly, x) {
  let m = 1e9;
  for (let i = 0; i < poly.length; i++) {
    const [x0, y0] = poly[i], [x1, y1] = poly[(i + 1) % poly.length];
    if ((x0 <= x && x1 > x) || (x1 <= x && x0 > x)) m = Math.min(m, y0 + ((x - x0) / (x1 - x0)) * (y1 - y0));
  }
  return m;
}
// distância assinada ao contorno (positiva dentro): o bolo some devagar ao passar por trás do fígado
function distBorda(poly, x, y) {
  let d = 1e9;
  for (let i = 0; i < poly.length; i++) {
    const [x0, y0] = poly[i], [x1, y1] = poly[(i + 1) % poly.length], vx = x1 - x0, vy = y1 - y0;
    const u = Math.max(0, Math.min(1, ((x - x0) * vx + (y - y0) * vy) / (vx * vx + vy * vy || 1)));
    d = Math.min(d, Math.hypot(x - (x0 + u * vx), y - (y0 + u * vy)));
  }
  return dentro(poly, x, y) ? d : -d;
}
// a borda de baixo e da direita de um polígono (do piloro, pela curvatura maior, até o alto da lateral), sempre na mesma ordem
function cadeiaBaixo(S, xMax, yCorte) {
  let area = 0;
  for (let i = 0; i < S.length; i++) { const [x0, y0] = S[i], [x1, y1] = S[(i + 1) % S.length]; area += x0 * y1 - x1 * y0; }
  const A = area > 0 ? S : [...S].reverse();
  const k0 = A.reduce((m, p, i) => (p[0] < A[m][0] ? i : m), 0), out = [];
  for (let i = 0; i < A.length; i++) {
    const [x, y] = A[(k0 + i) % A.length];
    if (y > yCorte && x > xMax) break;
    out.push([x, y]);
  }
  return out;
}

// ---------- caminhos (cm) ----------
const ESO = [[1.9, 24.8], [2.0, 21.4], [2.8, 18.2], [3.8, 15.4], [4.5, 13.1]];                     // desce pela fenda do fígado até o cárdia
const NO_ESTOMAGO = [[4.5, 13.1], [7.5, 11.0], [10.0, 7.0], [9.5, 2.6], [5.5, 0.6], [0.5, 0.9], [-4.0, 1.4], [-7.0, 1.9], [-9.0, 1.0]]; // cárdia -> corpo -> antro -> piloro -> bulbo
const DUO = [[-9.5, 0.6], [-10.3, -1.2], [-10.2, -3.6], [-8.8, -6.0], [-6.2, -7.4], [-3.2, -7.2], [-0.8, -6.0], [0.8, -4.0], [1.8, -3.0]]; // do fim do bulbo: desce atrás do colo e faz o C
const PANC = [[-7.0, -3.6], [-3.6, -2.8], [1.0, -1.9], [5.5, -0.9], [9.5, 1.6]];                  // a cabeça dentro do C do duodeno, a cauda no baço
const PANC_W = [5.0, 3.4, 3.2, 2.9, 2.0];
// vias biliares (só aparecem com o fígado transparente): hepático comum do hilo, cístico do colo da vesícula, colédoco descendo atrás do bulbo
// até a papila, no meio do duodeno descendente, onde chega também o ducto pancreático
const PAPILA = [-8.9, -3.6];
const HEPATICO = [[-5.2, 7.4], [-6.2, 5.6], [-7.4, 3.6]], CISTICO = [[-10.0, 4.7], [-9.0, 4.2], [-7.4, 3.6]];
const COLEDOCO = [[-7.4, 3.6], [-8.0, 1.6], [-8.6, -0.6], [-8.9, -2.4], PAPILA];
const CECO = [[-4.7, -19.0], [-7.0, -17.2]];                                                      // do polo do ceco (fundo cego) ao colo ascendente
// a flexura hepática fica embaixo da vesícula e do bulbo (2 cm mais baixa que na v1 de 30/10, que cobria a saída do estômago)
const ASC = [[-7.0, -17.2], [-9.0, -14.9], [-10.6, -12.6], [-11.4, -9.0], [-11.8, -5.6], [-11.7, -4.2], [-11.2, -3.0]];
const TRANS = [[-11.2, -3.0], [-9.8, -3.8], [-7.2, -4.9], [-3.6, -6.0], [0.4, -6.1], [4.4, -5.6], [8.0, -4.2], [11.0, -2.4], [12.7, -0.8]];
const DESC = [[12.7, -0.8], [13.7, -2.4], [13.8, -6.2], [13.6, -9.6], [13.8, -11.8]];
const SIG = [[13.8, -11.8], [13.0, -13.6], [11.4, -14.2], [10.2, -16.0], [8.4, -16.5], [7.4, -18.4]];  // alça em S dentro da mancha da prancha
const RETO = [[7.4, -18.4], [5.4, -19.8], [3.4, -21.2], [1.8, -22.4], [1.0, -23.6]];
// o espaço do intestino delgado (a linha de centro das alças fica dentro dele; o colo, na frente, cobre as bordas)
const ENV = [[-9.8, -3.6], [-10.0, -8.0], [-9.5, -11.8], [-6.6, -14.2], [-3.4, -16.5], [-3.0, -19.0], [1.8, -19.7], [5.6, -17.3], [9.4, -14.6], [11.2, -10.8], [11.6, -6.0], [11.0, -3.0], [6.0, -2.4], [1.0, -2.6]];
const extremos = (y) => {
  const xs = [];
  for (let i = 0; i < ENV.length; i++) {
    const [x0, y0] = ENV[i], [x1, y1] = ENV[(i + 1) % ENV.length];
    if ((y0 <= y && y1 > y) || (y1 <= y && y0 > y)) xs.push(x0 + ((y - y0) / (y1 - y0)) * (x1 - x0));
  }
  return [Math.min(...xs), Math.max(...xs)];
};

// Intestino delgado: 7 fileiras de alças a partir da flexura duodenojejunal (a 1ª vai para a esquerda), cada uma com um arco e uma
// ondulação que mudam devagar de uma fileira para a outra (as vizinhas ficam encaixadas), pontas que não encostam sempre na parede e
// curvas de retorno em meia-volta; as fileiras encurtam para baixo, como as alças da pelve na prancha. No fim um empenamento suave do
// conjunto (nenhuma fileira cruza a outra) tira a cara de pauta.
function caminhoDelgado(R) {
  const ys = [-4.4, -6.55, -8.7, -10.85, -13.0, -15.15, -17.3], linhas = [];
  const ph0 = R.faixa(0, 6.28), ps0 = R.faixa(0, 6.28);
  ys.forEach((y, r) => {
    let [a, b] = extremos(y);
    a += 0.8 + R.faixa(0, 1.8); b -= 0.8 + R.faixa(0, 1.8);
    linhas.push({ y, a, b, dir: r % 2 === 0 ? -1 : 1, ph: ph0 + r * 0.42, ps: ps0 + r * 0.7 }); // fileira par: da direita para a esquerda
  });
  const pts = [[1.8, -3.0]];
  linhas.forEach((L, r) => {
    const xi = r === 0 ? 1.8 : L.dir < 0 ? L.b : L.a, xf = L.dir < 0 ? L.a : L.b;
    const n = Math.max(3, Math.round(Math.abs(xf - xi) / 2.6));
    for (let i = r === 0 ? 1 : 0; i <= n; i++) {
      const x = xi + (xf - xi) * (i / n);
      pts.push([x, L.y + 0.5 * Math.sin(0.34 * x + L.ph) + 0.2 * Math.sin(1.1 * x + L.ps) + (i > 0 && i < n ? R.faixa(-0.12, 0.12) : 0)]);
    }
    const N = linhas[r + 1];
    if (N) { // retorno: sai da ponta, abre meia-volta para fora e entra na fileira de baixo
      const ym = (L.y + N.y) / 2, fora = 0.7 + R.faixa(0, 0.9);
      pts.push([L.dir < 0 ? Math.min(xf, N.a) - fora : Math.max(xf, N.b) + fora, ym]);
    }
  });
  const fim = linhas[linhas.length - 1];
  pts.push([fim.a - 1.0, -16.9], [-3.8, -16.7], [-4.5, -16.4]); // o íleo terminal sobe e entra no ceco, na parede de dentro
  const f1 = R.faixa(0, 6.28), f2 = R.faixa(0, 6.28), n = pts.length;
  return pts.map(([x, y], i) => { // empenamento suave (gradiente < 0,4: as fileiras não se cruzam), preso nas pontas, e de volta para dentro do espaço
    const w = Math.min(1, i / 3, (n - 1 - i) / 3);
    let X = x + w * (0.5 * Math.sin(0.4 * x + 0.3 * y + f1) + 0.25 * Math.sin(0.8 * x - 0.5 * y + f2)), Y = y + w * (0.45 * Math.sin(0.35 * y - 0.3 * x + f2) + 0.2 * Math.sin(0.9 * y + 0.4 * x + f1));
    for (let k = 0; k < 6 && distBorda(ENV, X, Y) < 0; k++) { X += (0 - X) * 0.12; Y += (-11 - Y) * 0.12; }
    return [X, Y];
  });
}

export function construirDigestivo({ foco = 'tudo', semente = 2, detalhe = 'alto' } = {}) {
  const R = aleatorio(semente);
  const alto = detalhe === 'alto';
  const raiz = grupo('digestivo');
  const opT = foco === 'anexos' ? 0.16 : 1, opA = foco === 'tubo' ? 0.16 : 1;
  const fade = (g, op) => { if (op >= 1) return g; g.traverse((o) => { if (o.material) { o.material = o.material.clone(); o.material.transparent = true; o.material.opacity = Math.min(o.material.opacity, op); } }); return g; };

  // ---------- trás ----------
  // baço: atrás do estômago, na parede do lado esquerdo; de frente a prancha não o mostra (o estômago vai até a parede), então na vista
  // inteira ele não entra (na v1 de 30/10 sobrava uma lasca roxa na borda); aparece com o tubo transparente e na variante dos anexos
  const baco = foco === 'tudo' ? null : vol([[13.0, 15.6], [14.8, 15.2], [16.0, 12.8], [16.2, 9.2], [15.4, 5.8], [13.8, 3.8], [12.6, 4.6], [12.2, 7.8], [12.0, 11.6], [12.1, 14.2]], P.baco, { z: -0.02, semente, veias: alto ? 2 : 0, espec: [[14.2, 12.6, 0.5, 70]] });
  const pancreas = volTubo(PANC, PANC_W, P.pancreas, { z: 0.01, n: 10 });
  // lóbulos do pâncreas: sorteados DENTRO do tubo (na v1 eram uma nuvem numa caixa e sobravam bolinhas soltas fora dele)
  const lobulosPanc = (() => {
    const c = amostrar(PANC, 10, false), Lp = comprimentos(c), lista = [];
    for (let k = 0; k < (alto ? 70 : 24); k++) {
      const u = R.faixa(0.02, 0.98), p = pontoEm(c, Lp, u), i = Math.min(c.length - 2, Math.max(0, Math.round(u * (c.length - 1))));
      const tx = c[i + 1][0] - c[i][0], ty = c[i + 1][1] - c[i][1], tl = Math.hypot(tx, ty) || 1;
      const w = PANC_W[Math.min(PANC_W.length - 1, Math.floor(u * PANC_W.length))] * 0.9, r = R.faixa(0.18, 0.4), v = R.faixa(-0.5, 0.5) * (w - 2.4 * r);
      const cx = p.x - (ty / tl) * v, cy = p.y + (tx / tl) * v;
      lista.push(Array.from({ length: 9 }, (_, j) => [cx + r * Math.cos((j / 9) * 2 * Math.PI), cy + r * 0.8 * Math.sin((j / 9) * 2 * Math.PI)]));
    }
    return poligonos(lista, tons(naPaleta('#FFD070')), { z: 0.012, op: 0.75 });
  })();
  const ducto = tubo([[8.0, 1.2], [3.5, -1.3], [-1.5, -2.4], [-5.5, -3.2], PAPILA], 0.22, tons(naPaleta('#FFF3C2')), { z: 0.016, grad: 'liso', n: 6, op: 0.9 });
  const corBile = tons(naPaleta('#6FE0A0'));
  const viasBiliares = foco === 'tudo' ? null : grupo('vias-biliares', [tubos([HEPATICO, CISTICO], 0.32, corBile, { z: 0.008, grad: 'liso', n: 5 }), tubo(COLEDOCO, 0.38, corBile, { z: 0.0082, grad: 'liso', n: 6 })]);
  const duodeno = tuboSeg(DUO, [2.4, 2.6, 2.7, 2.7, 2.7, 2.6, 2.6, 2.5, 2.4], tons(naPaleta('#FFA9B6')), alto ? 8 : 4, { pregas: 'pregas', z: 0.02 });

  // mesentério: a membrana que sustenta as alças (preenche o vão entre elas, como a prancha) e as arcadas de vasos (vermelho/azul) em leque
  const mesenterio = grupo('mesenterio');
  mesenterio.add(poligono(amostrar(inflar(ENV, 1.8), 6, true), tons(naPaleta('#A5456F')), { z: 0.034, grad: 'liso', op: 0.95 }));
  // e o tecido atrás, do estômago até o colo (o mesocolo e a raiz do mesentério): sem ele, embaixo do antro aparecia o fundo da cena
  const topoM = [];
  for (let x = -10.4; x <= 12.41; x += 0.8) { const b = bordaBaixo(F.estomago, x); topoM.push([x, b < 1e8 ? b + 0.8 : 1.0]); }
  mesenterio.add(poligono([...topoM, [12.4, -4.6], [-10.4, -4.6]], tons(naPaleta('#A5456F')), { z: 0.0339, grad: 'liso', op: 0.95 }));
  if (alto) {
    const raizM = [0.8, -4.6], fins = [[-8.4, -8.0], [-7.4, -11.4], [-4.6, -14.6], [-0.4, -16.8], [3.6, -15.8], [7.4, -12.4], [9.6, -8.6], [8.6, -5.6]];
    fins.forEach(([x1, y1], i) => {
      const meio = [(raizM[0] + x1) / 2 + (i % 2 ? 0.5 : -0.5), (raizM[1] + y1) / 2 + 0.6];
      mesenterio.add(tubo([raizM, meio, [x1, y1]], 0.2, COR.vermelho, { z: 0.036, grad: 'liso', n: 4, op: 0.8, ponta: 'seca' }));
      mesenterio.add(tubo([[raizM[0] + 0.3, raizM[1]], [meio[0] + 0.3, meio[1]], [x1 + 0.3, y1 - 0.2]], 0.2, P.veia, { z: 0.0365, grad: 'liso', n: 4, op: 0.8, ponta: 'seca' }));
    });
  }
  // intestino delgado: as fileiras de alças da prancha, mais largo em cima (jejuno) e mais fino na pelve (íleo)
  const delgado = tuboSeg(caminhoDelgado(R), [2.6, 2.6, 2.5, 2.5, 2.4, 2.4, 2.4, 2.3, 2.3, 2.3, 2.2, 2.2, 2.2, 2.1, 2.1, 2.1, 2.0, 2.0, 2.0, 2.0], P.delgado, alto ? 42 : 18, { pregas: 'pregas', z: 0.04 });

  // intestino grosso: um tubo só, do polo do ceco ao reto, com haustras (o ceco é o início mais largo, no lugar da mancha da prancha)
  const grossoPts = [...CECO, ...ASC.slice(1), ...TRANS.slice(1), ...DESC.slice(1), ...SIG.slice(1), ...RETO.slice(1)];
  const ws = [4.8, 4.8, 4.2, 3.8, 3.7, 3.7, 3.7, 3.7, ...TRANS.slice(1).map(() => 3.7), ...DESC.slice(1).map(() => 3.4), ...SIG.slice(1).map(() => 3.3), 3.0, 2.9, 2.8, 2.7];
  const grosso = tuboSeg(grossoPts, ws, P.grosso, alto ? 36 : 16, { pregas: 'haustra', z: 0.08 });
  const corteReto = corteAberto(RETO[RETO.length - 1][0], RETO[RETO.length - 1][1], RETO[RETO.length - 2][0], RETO[RETO.length - 2][1], 2.7, P.grosso, 0.08);
  const apendice = volTubo([[-4.6, -20.6], [-3.6, -22.6], [-1.8, -23.0], [-0.4, -22.0]], 0.85, tons(naPaleta('#FFB878')), { z: 0.078, n: 6, esp: false });
  const marginal = tubo(TRANS.map(([x, y]) => [x, y + 1.3]), 0.2, COR.vermelho, { z: 0.09, grad: 'liso', n: 6, op: 0.7, ponta: 'seca' });

  // ---------- frente ----------
  const figado = vol(F.figado, P.figado, {
    z: 0.1, semente: semente + 4, veias: alto ? 3 : 1, passo: 0.035, espec: [[-8.5, 13.0, 1.3, 12], [-12.0, 8.5, 0.5, 12]],
    filhos: (S) => [sulcos([[[0.9, 16.0], [0.2, 13.0], [-0.9, 9.8], [-2.2, 6.8], [-3.4, 3.9]]], P.figado, { larg: 0.45, lab: 0.55, nome: 'falciforme' })],
  });
  // vesícula: no lugar da prancha (o fundo na borda do fígado, sobre a cartilagem da 9ª costela, ao lado do bulbo do duodeno), inclinada com o
  // colo para dentro e para cima, embaixo do fígado; de frente só o fundo aparece. Na v1 de 30/10 ela ficava a 5 cm da linha média.
  const vesicula = vol(mover(girar(escalar([[-0.4, -3.0], [0.9, -2.6], [1.6, -1.2], [1.6, 0.8], [0.9, 2.6], [0.2, 3.7], [-0.6, 3.7], [-1.1, 2.4], [-1.7, 0.6], [-1.8, -1.2], [-1.3, -2.5]], 0.85), -30), -11.4, 2.0), P.vesicula, { z: 0.095, semente: semente + 5, espec: [[-12.0, 0.2, 0.4, 60]] });
  const esofago = tuboSeg(ESO, 2.1, P.esofago, 5, { pregas: 'liso', z: 0.085 });
  const corteEso = corteAberto(ESO[0][0], ESO[0][1], ESO[1][0], ESO[1][1], 2.1, P.esofago, 0.085);

  // estômago: o contorno inteiro (o que o fígado esconde incluso, em J). Por cima, o que faz ler estômago de frente: a arcada gastroepiploica
  // (artéria e veia) correndo junto da curvatura maior com os ramos curtos que sobem pela parede, a arcada da curvatura menor (atrás do
  // fígado; aparece com ele transparente), as dobras da parede em arcos, e o PILORO: o canal afina, um sulco marca o esfíncter (onde a
  // prancha estreita para ~2,3 cm) e dali para a ponta é o bulbo do duodeno, na cor do duodeno. Sem as veias sorteadas da v1 (liam como bolha).
  const [xPil, yPil, hPil] = F.piloro;
  const estomago = vol(F.estomago, P.estomago, {
    z: 0.09, semente: semente + 6, veias: 0, passo: 0.035, espec: [[9.4, 7.8, 1.2, 70], [-3.0, 1.6, 0.5, 20]],
    filhos: (S) => {
      // a curvatura maior (do piloro até o alto da lateral) recuada d para dentro pela normal de cada ponto; na ponta fina da língua o recuo
      // se cruzaria, então a arcada começa no piloro (é lá que a gastroepiploica direita nasce, atrás do bulbo)
      const maior = amostrar(cadeiaBaixo(S, 14.2, 9.0), 4, false);
      const arco = (d, x0 = xPil + 0.3) => maior.map(([x, y], i) => {
        const a = maior[Math.max(0, i - 1)], b = maior[Math.min(maior.length - 1, i + 1)];
        let nx = -(b[1] - a[1]), ny = b[0] - a[0]; const nl = Math.hypot(nx, ny) || 1; nx /= nl; ny /= nl;
        if (!dentro(S, x + nx * 0.3, y + ny * 0.3)) { nx = -nx; ny = -ny; }
        return [x + nx * d, y + ny * d];
      }).filter(([x, y]) => x > x0 && dentro(S, x, y));
      const art = arco(0.75), ramos = [];
      const ca = amostrar(art, 3, false), La = comprimentos(ca);
      for (let s = 1.6, k = 0; s < La[La.length - 1] - 1.0; s += 1.45, k++) { // ramos curtos para dentro da parede, de 1,4 em 1,4 cm
        const p = pontoEm(ca, La, s / La[La.length - 1]), q = pontoEm(ca, La, Math.min(1, (s + 0.2) / La[La.length - 1]));
        let nx = -(q.y - p.y), ny = q.x - p.x; const nl = Math.hypot(nx, ny) || 1; nx /= nl; ny /= nl;
        if (!dentro(S, p.x + nx, p.y + ny)) { nx = -nx; ny = -ny; }
        const Lr = k % 2 ? 1.1 : 1.7, tx = (q.x - p.x) / (Math.hypot(q.x - p.x, q.y - p.y) || 1), ty = (q.y - p.y) / (Math.hypot(q.x - p.x, q.y - p.y) || 1);
        ramos.push([[p.x, p.y], [p.x + nx * Lr * 0.55 + tx * 0.18, p.y + ny * Lr * 0.55 + ty * 0.18], [p.x + nx * Lr + tx * 0.1, p.y + ny * Lr + ty * 0.1]]);
      }
      const cmen = amostrar(F.curvaturaMenor, 3, false).map(([x, y]) => [x + 0.35, y - 0.55]); // arcada da curvatura menor, por dentro
      const bulbo = [[xPil, yPil - 6], [xPil, yPil + 6], [-30, yPil + 6], [-30, yPil - 6]];
      const esf = [[xPil + 0.25, yPil - hPil / 2 - 0.4], [xPil, yPil], [xPil + 0.15, yPil + hPil / 2 + 0.4]];
      return [
        poligono(bulbo, tons(naPaleta('#FFA9B6')), { grad: 'd', forca: 0.4 }),
        tubos(ramos, () => [0.15, 0.1, 0.04], COR.vermelho, { n: 1, op: 0.7 }),
        tubo(arco(0.45), 0.16, P.veia, { n: 1, grad: 'liso', op: 0.6, ponta: 'seca' }),
        tubo(art, 0.2, COR.vermelho, { n: 1, grad: 'liso', op: 0.8, ponta: 'seca' }),
        tubo(cmen, 0.15, COR.vermelho, { n: 1, grad: 'liso', op: 0.7, ponta: 'seca' }),
        tubo(cmen.map(([x, y]) => [x - 0.22, y + 0.12]), 0.15, P.veia, { n: 1, grad: 'liso', op: 0.6, ponta: 'seca' }),
        tubos([arco(1.9, xPil + 1.5), arco(3.5, xPil + 4.0)], 0.24, tons(P.estomago.sombra), { n: 1, op: 0.3 }),
        sulcos([esf], P.estomago, { larg: 0.42, lab: 0.6, nome: 'piloro' }),
      ];
    },
  });
  const estG = ancora(4, 5, [estomago], 'estomago');

  const VES = [-11.2, 2.3], vesG = ancora(VES[0], VES[1], [vesicula], 'vesicula'), figG = figado;
  [apendice, marginal, delgado.g, grosso.g, corteReto, duodeno.g, esofago.g, corteEso, mesenterio, estG].forEach((p) => fade(p, opT));
  [figado, vesG, pancreas, lobulosPanc, ducto, viasBiliares, baco].forEach((p) => p && fade(p, opA));
  if (foco === 'anexos') fade(figado, 0.62); // o fígado semitransparente deixa ver a vesícula e as vias biliares embaixo dele
  const ordem = [baco, mesenterio, viasBiliares, pancreas, lobulosPanc, ducto, duodeno.g, delgado.g, grosso.g, corteReto, apendice, marginal, esofago.g, corteEso, estG, vesG, figado];
  ordem.forEach((p) => p && raiz.add(p));

  // ---------- bolo alimentar: percorre o tubo (devagar no estômago, pausas curtas) ----------
  const noEst = amostrar(NO_ESTOMAGO, 6, false);
  const caminhoBolo = [...esofago.c, ...noEst.slice(1), ...duodeno.c, ...delgado.c.slice(1), ...grosso.c.slice(8)]; // do íleo direto para o colo ascendente (pula o fundo cego do ceco)
  const L = comprimentos(caminhoBolo);
  const iEst = esofago.c.length, iDuo = iEst + noEst.length - 1, iDel = iDuo + duodeno.c.length, iGro = iDel + delgado.c.length - 1;
  const f = (i) => L[Math.min(L.length - 1, i)] / L[L.length - 1];
  const bolo = circulo(1.3, COR.amarelo, { z: 0.2, grad: 'r', forca: 0.5 });
  const nucleo = circulo(0.6, BRANCO, { z: 0.201, grad: 'liso', op: 0.8 });
  const brilhoB = estrela4(1.8, tons(COR.amarelo.luz), { z: 0.202 });
  const boloG = grupo('bolo', [bolo, nucleo, brilhoB]);
  raiz.add(boloG);

  const animar = (t) => {
    // posição do bolo: chaves de tempo, cada trecho com aceleração e desaceleração
    const tt = ((t % VOLTA) + VOLTA) % VOLTA;
    const u = chaves(tt, [[0, 0], [2.2, f(iEst)], [5.4, f(iDuo)], [6.8, f(iDel)], [11.4, f(iGro)], [16, 1]], ease.inOut);
    const p = pontoEm(caminhoBolo, L, u);
    // atrás do fígado o bolo some: encolhe até 0 nos 2,4 cm de dentro da borda (com o fígado transparente ele fica)
    const e0 = opA < 1 ? 0 : Math.max(0, Math.min(1, distBorda(F.figado, p.x, p.y) / 2.4)), escondido = e0 * e0 * (3 - 2 * e0);
    boloG.position.set(p.x, p.y, 0);
    const vida = entre(tt, 0, 0.6, ease.out) * (1 - entre(tt, 15.3, 16, ease.in)); // nasce na boca e morre no ânus: o laço fecha sem pulo
    const s = (0.85 + 0.15 * Math.sin(t * 5)) * (1 - escondido) * vida;
    boloG.scale.set(Math.max(0.0001, s), Math.max(0.0001, s), 1);
    brilhoB.rotation.z = t * 1.2;
    // peristalse: onda de contração que desce pelos segmentos (segmento i atrasa em relação ao i-1)
    const onda1 = (i, n, per, larg = 2) => { const ph = Math.sin((2 * Math.PI * (t / per - i / n * 1.2))); return Math.max(0, ph) ** larg; };
    esofago.segs.forEach((sg, i) => { const c = 1 - 0.2 * onda1(i, 5, 4); sg.scale.set(c, c, 1); });
    duodeno.segs.forEach((sg, i) => { const c = 1 - 0.17 * onda1(i, duodeno.segs.length, 4); sg.scale.set(c, c, 1); });
    delgado.segs.forEach((sg, i) => { const c = 1 - 0.2 * onda1(i, delgado.segs.length, 4, 3); sg.scale.set(c, c, 1); });
    grosso.segs.forEach((sg, i) => { const c = 1 - 0.1 * onda1(i, grosso.segs.length, 8, 2); sg.scale.set(c, c, 1); });
    // estômago: amassa em ondas (squash alternado), fígado sobe e desce com a respiração, vesícula espreme quando o bolo chega ao duodeno
    const sq = Math.sin((2 * Math.PI * t) / 4 + 0.5);
    estG.scale.set(1 + 0.03 * sq, 1 - 0.026 * sq, 1);
    estG.rotation.z = 0.022 * Math.sin((2 * Math.PI * (t - 0.4)) / 4);
    const resp = vaiEVolta(t - 0.2, 4, ease.inOut);
    figG.position.y = -0.45 * resp; vesG.position.y = VES[1] - 0.45 * resp; // o pivô da vesícula está em VES: a respiração soma, não substitui
    const aperta = entre(tt, 5.4, 6.2, ease.inOut) * (1 - entre(tt, 6.4, 8.0, ease.inOut));
    vesG.scale.set(1 - 0.12 * aperta, 1 - 0.16 * aperta, 1);
  };
  animar(0);
  return { raiz, animar };
}
