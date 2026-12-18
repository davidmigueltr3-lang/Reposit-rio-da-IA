// Esqueleto de recortes planos do elenco "vetor vivo" (v2): geometria auxiliar, rosto com PEÇAS TROCÁVEIS (olho aberto e fechado,
// três bocas), mãos de dedos, sapatos, pernas e braços com volume de 3 tons, IK de dois ossos e a montagem do boneco articulado.
// Quem usa: personagens_elenco.js (os seis personagens), personagens_poses.js (poses, andar, movimento) e personagens.js (itens).
//
// Convenções: 1 unidade = 1 metro; origem nos pés, no centro, y = 0; o personagem olha para +x ("de frente em 3/4": corpo simétrico
// e frontal; rosto, nariz e sapatos apontam para +x, a orelha fica do lado de trás). Ângulos de pose em graus, "para frente (+x)" positivo.
// Volume: peças com `volume()`/`recortar()` do kit (3 tons recortados pela silhueta). Cada parte é uma malha plana; a profundidade vem
// de ZP (camadas do corpo) e de passos pequenos dentro de cada parte.
import { COR, tons, mistura, naPaleta } from '../kit/cor.js';
import { retangulo, elipse, circulo, caminho, poligono, grupo, pivo, rad } from '../kit/forma.js';
import { recortar, volume, sombraDeChao } from '../kit/detalhe.js';

// ---------- camadas de profundidade do personagem (metros, dentro de Z.perto) ----------
export const ZP = { rabo: -0.1, bracoTras: -0.04, pernaE: -0.02, pernaD: 0, pelve: 0.04, torso: 0.08, cabeca: 0.3, bracoFrente: 0.9 };
// camadas dentro do grupo da cabeça (centro da cabeça = origem)
export const ZC = { tras: -0.1, cabelo: 0.04, orelha: 0.2, rosto: 0.24, acessorio: 0.5 };

const PI = Math.PI;
export const lim = (x, a, b) => Math.min(b, Math.max(a, x));
export const mix = (a, b, u) => a + (b - a) * u;
export const graus = (r) => (r * 180) / PI;

// cores fixas do rosto (tons derivados)
export const VINHO = tons(naPaleta('#6E1F3E'));
export const LABIO = tons(naPaleta('#E0485E'));
export const BRANCO_OLHO = COR.branco;
const SOMBRA_OLHO = tons(mistura(COR.branco.base, COR.branco.sombra, 0.55));

// Tom com a sombra mais fraca (k = 0 só a base, 1 a sombra cheia): para brancos, barbas e cabelos claros, que ficariam lilases.
export const suave = (t, k = 0.5) => ({ base: t.base, luz: t.luz, sombra: mistura(t.base, t.sombra, k) });

// ---------- geometria auxiliar ----------
export function pArco(cx, cy, rx, ry, a0, a1, n = 12) {
  const p = [];
  for (let i = 0; i <= n; i++) {
    const a = rad(mix(a0, a1, i / n));
    p.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]);
  }
  return p;
}

// Catmull-Rom: pontos de controle -> linha suave amostrada (aberta, ou fechada se fechado = true)
export function suavizar(pts, n = 6, fechado = false) {
  const out = [];
  const N = pts.length;
  const P = (i) => (fechado ? pts[((i % N) + N) % N] : pts[Math.max(0, Math.min(N - 1, i))]);
  const fim = fechado ? N : N - 1;
  for (let i = 0; i < fim; i++) {
    const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
    for (let k = 0; k < n; k++) {
      const t = k / n, t2 = t * t, t3 = t2 * t;
      out.push([0, 1].map((j) => 0.5 * (2 * p1[j] + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3)));
    }
  }
  if (!fechado) out.push(pts[N - 1]);
  return out;
}

// Fita de espessura variável ao longo de uma linha quebrada (afunila nas pontas, que ficam redondas).
// o.ponta: largura nas pontas como fração de w (0.5 padrão). o.perfil: expoente do afunilamento.
export function fita(pts, w, cor, o = {}) {
  const { ponta = 0.5, perfil = 0.6, ...resto } = o;
  const n = pts.length, esq = [], dir = [], info = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
    let tx = b[0] - a[0], ty = b[1] - a[1];
    const m = Math.hypot(tx, ty) || 1;
    tx /= m; ty /= m;
    const u = n > 1 ? i / (n - 1) : 0;
    const f = ponta + (1 - ponta) * Math.pow(Math.sin(PI * u), perfil);
    const hw = 0.5 * w * f;
    info.push({ x: pts[i][0], y: pts[i][1], tx, ty, hw });
    esq.push([pts[i][0] - ty * hw, pts[i][1] + tx * hw]);
    dir.push([pts[i][0] + ty * hw, pts[i][1] - tx * hw]);
  }
  const tampa = (c, th0) => {
    const q = [];
    for (let k = 1; k < 7; k++) { const th = th0 - (PI * k) / 7; q.push([c.x + c.hw * Math.cos(th), c.y + c.hw * Math.sin(th)]); }
    return q;
  };
  const A = info[n - 1], B = info[0];
  return poligono([...esq, ...tampa(A, Math.atan2(A.tx, -A.ty)), ...dir.reverse(), ...tampa(B, Math.atan2(B.tx, -B.ty) + PI)], cor, { grad: 'liso', ...resto });
}
const quad = (p0, pc, p2, n = 14) => {
  const pts = [];
  for (let i = 0; i <= n; i++) { const u = i / n, a = 1 - u; pts.push([a * a * p0[0] + 2 * a * u * pc[0] + u * u * p2[0], a * a * p0[1] + 2 * a * u * pc[1] + u * u * p2[1]]); }
  return pts;
};
// Traço curvo: p0 -> p2 com controle pc (quadrática), espessura w.
export const curva = (p0, pc, p2, w, cor, o = {}) => fita(quad(p0, pc, p2), w, cor, o);

// polígono suave (blob) a partir de pontos de controle fechados
export const blob = (pts, cor, o = {}, n = 6) => poligono(suavizar(pts, n, true), cor, o);

// Tubo (braço, perna): cápsula com volume de 3 tons; o pivô fica no centro da tampa de cima, a de baixo a L metros.
export function tubo(w, L, cor, lado = 'esq', o = {}) {
  return volume(w, L + w, cor, { ancora: [0.5, (L + w / 2) / (L + w)], raio: w / 2, lado, ...o });
}
// Dedo/peça pequena em cápsula simples (uma malha só)
export function capsula(w, L, cor, o = {}) {
  return retangulo(w, L + w, cor, { ancora: [0.5, (L + w / 2) / (L + w)], raio: w / 2, grad: 'h', forca: 0.45, ...o });
}

// Soma camadas de profundidade crescentes a uma lista de malhas e põe no grupo.
export function camadas(g, malhas, z0 = 0, passo = 0.004) {
  malhas.forEach((m, i) => { m.position.z += z0 + i * passo; g.add(m); });
  return g;
}

// Forma com volume: base recortada com sombra do lado direito e faixa de luz na borda esquerda, mais `extras` recortados.
export function corpoVolume(base, cor, { x0, x1, y0, y1, extras = [], lado = 'esq' }) {
  const t = tons(cor), w = x1 - x0, h = y1 - y0, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, s = lado === 'esq' ? 1 : -1;
  const sombra = retangulo(w * 0.42, h * 1.5, tons(t.sombra), { x: cx + s * w * 0.4, y: cy, raio: w * 0.2, z: 0.002 });
  const luz = retangulo(w * 0.07, h * 0.78, tons(t.luz), { x: cx - s * (w / 2 - w * 0.095), y: cy + h * 0.03, raio: w * 0.035, z: 0.004 });
  extras.forEach((e, i) => { e.position.z += 0.006 + i * 0.001; });
  return recortar(base, [sombra, luz, ...extras]);
}

// ---------- IK de dois ossos (perna e braço): devolve [ângulo do osso de cima, ângulo relativo do de baixo] em graus ----------
// (tx, ty): alvo relativo ao pivô; "para frente" (+x) positivo; s = +1 / -1 força o cotovelo (ou joelho) para +x / -x; s = 0 escolhe o mais baixo.
export function ik2(a, b, tx, ty, s = 1) {
  const dmax = (a + b) * 0.9995, dmin = Math.abs(a - b) + 1e-3;
  const d = lim(Math.hypot(tx, ty), dmin, dmax);
  const base = Math.atan2(tx, -ty);
  const alfa = Math.acos(lim((a * a + d * d - b * b) / (2 * a * d), -1, 1));
  const beta = Math.acos(lim((a * a + b * b - d * d) / (2 * a * b), -1, 1));
  // s = 0: o cotovelo mais baixo (natural para braços). s = +1 / -1: a solução com o cotovelo mais para +x / -x (vale também com o alvo acima do ombro)
  const ex = (k) => a * Math.sin(base + k * alfa), ey = (k) => -a * Math.cos(base + k * alfa);
  const sg = !s ? (ey(1) <= ey(-1) ? 1 : -1) : (s * ex(1) >= s * ex(-1) ? 1 : -1);
  return [graus(base + sg * alfa), graus(-sg * (PI - beta))];
}

// ---------- expressões (só olhos, sobrancelhas e boca mudam) ----------
// olho: 'aberto' | 'grande' | 'sorriso' (pálpebra de baixo sobe) | 'caido' (pálpebra de cima inclinada) | 'meio' (meio fechado)
// olhar: [x, y] em fração do curso da íris; iris: raio da íris em R; sob: { y, rot (pontas de dentro para cima, graus), arco }
export const EXPRESSOES = {
  neutro: { olho: 'aberto', pupila: 1, iris: 0.2, olhar: [0.3, 0], sob: { y: 0, rot: 0, arco: 0.03 }, boca: { tipo: 'reta' } },
  feliz: { olho: 'sorriso', pupila: 1.1, iris: 0.2, olhar: [0.25, 0.1], sob: { y: 0.04, rot: -3, arco: 0.06 }, boca: { tipo: 'aberta', topo: -0.12, fundo: 0.8, w: 0.25, covinhas: true } },
  surpreso: { olho: 'grande', pupila: 0.6, iris: 0.17, olhar: [0.1, 0], sob: { y: 0.12, rot: 0, arco: 0.06 }, boca: { tipo: 'o' } },
  preocupado: { olho: 'caido', pupila: 0.9, iris: 0.2, olhar: [0.2, -0.3], sob: { y: 0.05, rot: 22, arco: 0 }, boca: { tipo: 'curva', dobra: 0.15 } },
  pensativo: { olho: 'aberto', pupila: 0.95, iris: 0.2, olhar: [0.6, 0.65], sob: { y: -0.02, rot: -8, arco: 0.02 }, sobD: { y: 0.1, rot: 6, arco: 0.07 }, boca: { tipo: 'torta' } },
  medo: { olho: 'grande', pupila: 0.5, iris: 0.17, olhar: [0, 0], sob: { y: 0.12, rot: 26, arco: 0.02 }, boca: { tipo: 'aberta', topo: 0.05, fundo: 0.7, w: 0.22 } },
  euforia: { olho: 'sorriso', pupila: 1.2, iris: 0.2, olhar: [0.2, 0.2], sob: { y: 0.08, rot: 0, arco: 0.08 }, boca: { tipo: 'aberta', topo: -0.12, fundo: 1.05, w: 0.31, covinhas: true } },
  ranzinza: { olho: 'meio', pupila: 0.95, iris: 0.2, olhar: [0.3, -0.1], sob: { y: -0.05, rot: -22, arco: 0 }, boca: { tipo: 'curva', dobra: 0.2 } },
};

// pálpebras como funções de x normalizado (-1..1), em unidades de ry
const PALPEBRAS = {
  aberto: {}, grande: {},
  sorriso: { inf: (s) => 0.3 * (1 - s * s) },
  meio: { sup: () => 0.12 },
  caido: { sup: (s, perto) => 0.55 + (perto ? 0.35 : -0.35) * s },
};

function elipseCortada(rx, ry, sup, inf, cor, o = {}, n = 40) {
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = (2 * PI * i) / n;
    const x = rx * Math.cos(a);
    let y = ry * Math.sin(a);
    const s = x / rx;
    if (sup) y = Math.min(y, sup(s) * ry);
    if (inf) y = Math.max(y, inf(s) * ry);
    pts.push([x, y]);
  }
  return poligono(pts, cor, o);
}
function circuloCortado(cx, cy, r, rxO, ryO, sup, inf, cor, o = {}, n = 28) {
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = (2 * PI * i) / n;
    const x = cx + r * Math.cos(a);
    let y = cy + r * Math.sin(a);
    const s = lim(x / rxO, -1, 1);
    if (sup) y = Math.min(y, sup(s) * ryO);
    if (inf) y = Math.max(y, inf(s) * ryO);
    pts.push([x, y]);
  }
  return poligono(pts, cor, o);
}

// ---------- bocas ----------
// aberta (sorriso, "medo", euforia): topo e fundo são curvas; lábio em volta, dentes em cima, língua embaixo, covinhas nos cantos.
function bocaAberta(w, topo, fundo, { dentes = true } = {}) {
  const N = 20, yt = (s) => topo * w * (1 - s * s), yb = (s) => -fundo * w * Math.pow(Math.max(0, 1 - s * s), 0.75) + Math.min(0, yt(s));
  const gera = (esc) => {
    const cima = [], baixo = [];
    for (let i = 0; i <= N; i++) { const s = -1 + (2 * i) / N; cima.push([s * w * esc, yt(s) * esc]); }
    for (let i = N; i >= 0; i--) { const s = -1 + (2 * i) / N; baixo.push([s * w * esc, Math.min(yb(s), yt(s) - 0.001) * esc]); }
    return [...cima, ...baixo];
  };
  const itens = [poligono(gera(1.12), LABIO, { grad: 'v', forca: 0.4 }), poligono(gera(1), VINHO, { grad: 'v', forca: 0.4, z: 0.002 })];
  if (dentes) {
    const dc = [], db = [];
    for (let i = 0; i <= 14; i++) { const s = -0.86 + (1.72 * i) / 14; dc.push([s * w, yt(s) - 0.02 * w]); }
    for (let i = 14; i >= 0; i--) { const s = -0.86 + (1.72 * i) / 14; db.push([s * w, yt(s) - 0.02 * w - 0.3 * w * Math.pow(1 - s * s, 0.8)]); }
    itens.push(poligono([...dc, ...db], COR.branco, { grad: 'v', forca: 0.3, z: 0.004 }));
  }
  itens.push(elipse(0.5 * w, 0.2 * fundo * w, COR.coral, { y: -0.68 * fundo * w + Math.min(0, yt(0)) * 0.5, grad: 'v', forca: 0.4, z: 0.004 }));
  return itens;
}
function construirBoca(R, B, x, y, z, pele) {
  const g = grupo('boca', [], { x, y, z });
  const add = (arr) => camadas(g, arr, 0, 0.004);
  const cov = (w) => [
    curva([w * 1.18, w * 0.2], [w * 1.28, -0.05 * w], [w * 1.2, -0.3 * w], 0.04 * R, tons(pele.sombra), { ponta: 0.15 }),
    curva([-w * 1.18, w * 0.2], [-w * 1.28, -0.05 * w], [-w * 1.2, -0.3 * w], 0.04 * R, tons(pele.sombra), { ponta: 0.15 }),
  ];
  if (B.tipo === 'reta') add([curva([-0.17 * R, 0], [0, -0.05 * R], [0.17 * R, 0], 0.065 * R, VINHO, { ponta: 0.7 }), elipse(0.07 * R, 0.022 * R, LABIO, { y: -0.075 * R, grad: 'liso' })]);
  else if (B.tipo === 'curva') add([curva([-0.18 * R, 0], [0, B.dobra * R], [0.18 * R, 0], 0.06 * R, VINHO, { ponta: 0.7 }), elipse(0.06 * R, 0.02 * R, LABIO, { y: -0.04 * R, grad: 'liso' })]);
  else if (B.tipo === 'torta') add([curva([-0.1 * R, -0.02 * R], [0.05 * R, -0.06 * R], [0.17 * R, 0.05 * R], 0.055 * R, VINHO, { ponta: 0.7 })]);
  else if (B.tipo === 'o') add([elipse(0.15 * R, 0.2 * R, LABIO, { grad: 'v', forca: 0.4 }), elipse(0.115 * R, 0.16 * R, VINHO, { grad: 'v', forca: 0.4, z: 0.002 }), elipse(0.08 * R, 0.05 * R, COR.coral, { y: -0.09 * R, grad: 'v', forca: 0.4, z: 0.004 })]);
  else if (B.tipo === 'aberta') add([...bocaAberta(B.w * R, B.topo, B.fundo), ...(B.covinhas ? cov(B.w * R) : [])]);
  return g;
}

// ---------- rosto ----------
// Monta o rosto (grupo na origem do centro da cabeça). S.rosto traz detalhes (cílios, sardas, sobrancelha grossa...).
// Devolve { grupo, olhos: [{ aberto, fechado }], bocas: { base, fala1, fala2 }, sobs: [grupo, grupo] } (peças trocáveis).
export function construirRosto(S, exprNome) {
  const R = S.dim.R, E = EXPRESSOES[exprNome] || EXPRESSOES.neutro, F = S.rosto || {};
  const g = grupo('rosto');
  const fx = 0.34 * R;
  const corSob = S.sobrancelha || COR.tinta;
  const corIris = S.iris || COR.marrom;
  const olhos = [], sobs = [];
  const lados = [
    { perto: true, x: fx - 0.34 * R, rx: 0.25 * R, ry: 0.31 * R, sob: E.sob },
    { perto: false, x: fx + 0.34 * R, rx: 0.215 * R, ry: 0.295 * R, sob: E.sobD || E.sob },
  ];
  const tam = E.olho === 'grande' ? 1.14 : 1;
  const pal = PALPEBRAS[E.olho] || {};
  const eyeScale = F.olhoEsc || 1;
  lados.forEach((L, i) => {
    const rx = L.rx * tam * eyeScale, ry = L.ry * tam * eyeScale;
    const sup = pal.sup ? (s) => pal.sup(s, L.perto) : null;
    const inf = pal.inf || null;
    const irisR = E.iris * R * eyeScale * (L.perto ? 1 : 0.92), pr = irisR * 0.55 * E.pupila;
    const px = lim(E.olhar[0], -1, 1) * Math.max(0, rx - irisR) * 0.85;
    const py = lim(E.olhar[1], -1, 1) * Math.max(0, ry - irisR) * 0.85 + (E.olho === 'sorriso' ? 0.22 * ry : 0);
    // olho aberto: branco, sombra da pálpebra, íris (3 tons), pupila, 2 brilhos, linha da pálpebra
    const aberto = grupo(i ? 'olhoD-aberto' : 'olhoE-aberto');
    const infSombra = (s) => Math.max(0.55, inf ? inf(s) : -9);
    const topo = [];
    for (let k = 0; k <= 14; k++) { const s = -0.97 + (1.94 * k) / 14, e = ry * Math.sqrt(Math.max(0, 1 - s * s)); topo.push([s * rx, sup ? Math.min(e, sup(s) * ry) : e]); }
    camadas(aberto, [
      elipseCortada(rx, ry, sup, inf, BRANCO_OLHO, { grad: 'v', forca: 0.35 }),
      elipseCortada(rx, ry, sup, infSombra, SOMBRA_OLHO, { grad: 'liso' }),
      circuloCortado(px, py, irisR, rx, ry, sup, inf, tons(corIris.sombra), { grad: 'liso' }),
      circuloCortado(px, py - irisR * 0.1, irisR * 0.86, rx, ry, sup, inf, corIris, { grad: 'r', forca: 0.55 }),
      circuloCortado(px, py - irisR * 0.28, irisR * 0.5, rx, ry, sup, inf, tons(corIris.luz), { grad: 'liso' }),
      circuloCortado(px, py, pr, rx, ry, sup, inf, COR.tinta, { grad: 'liso' }),
      elipse(irisR * 0.34, irisR * 0.2, COR.branco, { x: px - irisR * 0.36, y: py + irisR * 0.42, rot: 28, grad: 'liso' }),
      circulo(irisR * 0.12, COR.branco, { x: px + irisR * 0.36, y: py - irisR * 0.38, grad: 'liso' }),
      fita(topo, 0.05 * R * (F.lid || 1), COR.tinta, { ponta: 0.35 }),
    ], 0, 0.004);
    // olho fechado: linha curva (pálpebra)
    const fechado = grupo(i ? 'olhoD-fechado' : 'olhoE-fechado');
    const fp = [];
    for (let k = 0; k <= 12; k++) { const s = -1 + (2 * k) / 12; fp.push([s * rx * 0.95, -0.26 * ry * (1 - s * s)]); }
    camadas(fechado, [fita(fp, 0.065 * R, COR.tinta, { ponta: 0.4 })], 0, 0.004);
    fechado.visible = false;
    const og = grupo(i ? 'olhoD' : 'olhoE', [aberto, fechado], { x: L.x, y: 0, z: ZC.rosto + 0.03 });
    g.add(og);
    olhos.push({ grupo: og, aberto, fechado });
    if (F.cilios) {
      const sx = L.perto ? -1 : 1;
      g.add(curva([sx * rx * 0.78, ry * 0.5], [sx * rx * 1.25, ry * 0.7], [sx * rx * 1.4, ry * 1.1], 0.034 * R, COR.tinta, { ponta: 0.2, x: L.x, z: ZC.rosto + 0.06 }));
    }
    // sobrancelha: pílula afunilada na cor do cabelo + fio de luz
    const bw = (L.perto ? 0.42 : 0.36) * R * (F.sobLarg || 1), by = ry + (0.1 + L.sob.y) * R;
    const sg = grupo(i ? 'sobD' : 'sobE', [], { x: L.x, y: by, z: ZC.rosto + 0.04, rot: (L.perto ? 1 : -1) * L.sob.rot });
    sg.add(curva([-bw / 2, 0], [0, 2 * L.sob.arco * R], [bw / 2, 0], 0.1 * R * (F.sobGrossa || 1), corSob, { ponta: 0.5 }));
    sg.add(curva([-bw * 0.3, 0.02 * R], [0, 2 * L.sob.arco * R + 0.018 * R], [bw * 0.3, 0.02 * R], 0.028 * R * (F.sobGrossa || 1), tons(corSob.luz || corSob), { ponta: 0.3, z: 0.004 }));
    sg.userData.y0 = by;
    g.add(sg);
    sobs.push(sg);
  });
  if (F.monocelha) g.add(curva([fx - 0.14 * R, lados[0].ry + 0.14 * R + E.sob.y * R * 0.5], [fx + 0.17 * R, lados[0].ry + 0.16 * R + E.sob.y * R * 0.5], [fx + 0.48 * R, lados[1].ry + 0.14 * R + E.sob.y * R * 0.5], 0.08 * R, corSob, { z: ZC.rosto + 0.045, ponta: 0.7 }));
  // nariz: calombo da cor da pele que sai do contorno, sombra da narina e brilho
  const nz = F.nariz || 1;
  g.add(recortar(elipse(0.115 * R * nz, 0.1 * R * nz, tons(S.pele.sombra), { x: 0.97 * R, y: -0.15 * R, z: ZC.orelha - 0.04, grad: 'liso' }), [
    elipse(0.1 * R * nz, 0.088 * R * nz, S.pele, { x: 0.955 * R, y: -0.13 * R, z: ZC.orelha - 0.037, grad: 'r', forca: 0.5 }),
  ]));
  g.add(elipse(0.075 * R * nz, 0.04 * R * nz, tons(S.pele.sombra), { x: 0.93 * R, y: -0.2 * R, z: ZC.rosto + 0.012, op: 0.55, grad: 'liso' }));
  g.add(circulo(0.022 * R * nz, tons(S.pele.luz), { x: 0.97 * R, y: -0.11 * R, z: ZC.rosto + 0.014, grad: 'liso' }));
  // rubor (todos) e sardas (Tico)
  const rub = F.rubor ?? 0.32;
  g.add(elipse(0.14 * R, 0.085 * R, COR.coral, { x: fx - 0.3 * R, y: -0.3 * R, z: ZC.rosto + 0.002, op: rub, grad: 'liso' }));
  g.add(elipse(0.105 * R, 0.075 * R, COR.coral, { x: fx + 0.5 * R, y: -0.3 * R, z: ZC.rosto + 0.002, op: rub * 0.9, grad: 'liso' }));
  if (F.sardas) [[-0.12, -0.2], [-0.02, -0.28], [0.1, -0.19], [0.52, -0.2], [0.62, -0.28], [0.72, -0.19]].forEach(([dx, dy], i) => g.add(circulo(0.02 * R, tons(S.pele.sombra), { x: fx + dx * R, y: dy * R, z: ZC.rosto + 0.003 + i * 0.001, op: 0.8, grad: 'liso' })));
  // bocas: a da expressão e duas de fala (trocadas em animar)
  const my = (F.bocaY ?? -0.52) * R, mx = fx + 0.08 * R, zb = ZC.rosto + 0.03;
  const base = construirBoca(R, E.boca, mx, my, zb, S.pele);
  const fala1 = construirBoca(R, { tipo: 'o' }, mx, my, zb, S.pele);
  const fala2 = construirBoca(R, { tipo: 'aberta', topo: -0.05, fundo: 0.5, w: 0.17, covinhas: false }, mx, my, zb, S.pele);
  fala1.visible = false; fala2.visible = false;
  g.add(base, fala1, fala2);
  return { grupo: g, olhos, bocas: { base, fala1, fala2 }, sobs };
}

// ---------- mãos ----------
// tipos: 'aberta' (relaxada, dedos levemente abertos), 'aponta' (indicador estendido), 'espalmada' (dedos em leque), 'punho'
function construirMao(S, tipo) {
  const r = S.dim.mao, pele = S.pele;
  const g = grupo('mao', [], { z: 0.012 });
  const palma = recortar(elipse(r * 0.9, r * 1.0, tons(pele.sombra), { grad: 'liso' }), [
    elipse(r * 0.82, r * 0.92, pele, { x: -r * 0.06, y: r * 0.06, grad: 'r', forca: 0.5, z: 0.002 }),
    elipse(r * 0.26, r * 0.14, tons(mistura(pele.base, pele.luz, 0.6)), { x: -r * 0.34, y: r * 0.5, rot: 35, z: 0.004 }),
    // dobra da palma
    curva([-r * 0.5, -r * 0.1], [0, -r * 0.3], [r * 0.5, -r * 0.1], r * 0.07, tons(pele.sombra), { ponta: 0.2, z: 0.005 }),
  ]);
  const dedo = (cx, rot, L, w = 0.4) => pivo(cx * r, -0.5 * r, [capsula(w * r, L * r, pele, { z: -0.002 })], { rot });
  const polegar = pivo(0.74 * r, 0.1 * r, [capsula(0.48 * r, 0.7 * r, pele, { z: 0.003 })], { rot: -36 });
  const xs = [-0.58, -0.2, 0.2, 0.58];
  if (tipo === 'aponta') {
    g.add(dedo(0.2, 0, 1.9, 0.42));
    [-0.58, -0.2, 0.55].forEach((c) => g.add(dedo(c, 0, 0.22, 0.4)));
    camadas(g, [palma, polegar, circulo(0.22 * r, tons(pele.sombra), { x: 0.2 * r, y: -1.55 * r, grad: 'liso' })], 0.002, 0.004);
  } else if (tipo === 'espalmada') {
    [-34, -12, 10, 32].forEach((a, i) => g.add(dedo(xs[i], a, [1.0, 1.25, 1.15, 0.95][i])));
    camadas(g, [palma, polegar], 0.002, 0.004);
  } else if (tipo === 'punho') {
    const nodos = xs.map((c) => circulo(0.26 * r, pele, { x: c * r, y: -0.82 * r, grad: 'd', forca: 0.4 }));
    camadas(g, [palma, ...nodos, polegar], 0.002, 0.004);
  } else {
    [-12, -4, 4, 12].forEach((a, i) => g.add(dedo(xs[i], a, [0.85, 1.05, 1.0, 0.8][i])));
    camadas(g, [palma, polegar], 0.002, 0.004);
  }
  return g;
}

// ---------- sapato ----------
function construirSapato(S) {
  const D = S.dim, h = D.shoeH, t = D.toe;
  const cor = S.sapato, sola = S.sola || COR.branco;
  const corpo = caminho([
    ['m', -0.075, -h + 0.03], ['q', -0.075, -h, -0.045, -h], ['l', t - 0.05, -h], ['q', t, -h, t, -h + 0.05],
    ['q', t, -h + 0.095, t - 0.07, -h + 0.105], ['c', 0.1, -h + 0.125, 0.075, 0.04, 0.04, 0.04],
    ['l', -0.05, 0.04], ['q', -0.075, 0.04, -0.075, 0.012], ['z'],
  ], cor, { grad: 'v', forca: 0.5 });
  const extras = [
    retangulo(t * 0.55, 0.05, tons(cor.luz), { x: t * 0.4, y: -h + 0.095, rot: -9, raio: 0.02, grad: 'liso' }),
    elipse(0.075, 0.07, tons(cor.sombra), { x: t * 0.9, y: -h + 0.045, grad: 'liso' }),
    ...(S.acento ? [retangulo(t * 0.95, 0.014, S.acento, { x: t * 0.42, y: -h + 0.026, grad: 'liso' })] : []),
    retangulo(0.05, 0.075, tons(cor.sombra), { x: -0.06, y: -h * 0.3, raio: 0.02, grad: 'liso' }),
    ...[0.0, 0.045, 0.09].map((dx) => retangulo(0.036, 0.011, COR.branco, { x: dx - 0.005, y: -h + 0.138 - dx * 0.2, rot: 62, raio: 0.005, grad: 'liso' })),
  ];
  const detalhado = recortar(corpo, extras.map((e, i) => { e.position.z += 0.002 + i * 0.001; return e; }));
  const solado = recortar(retangulo(t + 0.085, 0.036, sola, { x: (t - 0.075) / 2 + 0.005, y: -h, ancora: [0.5, 0], raio: 0.018, grad: 'v', forca: 0.4 }), [
    retangulo(t + 0.085, 0.012, tons(sola.sombra), { x: (t - 0.075) / 2 + 0.005, y: -h + 0.002, ancora: [0.5, 0], grad: 'liso', z: 0.002 }),
  ]);
  const brilho = elipse(0.045, 0.014, COR.branco, { x: t * 0.58, y: -h + 0.084, rot: 8, grad: 'liso', op: 0.45 });
  return [solado, detalhado, brilho];
}

// ---------- montagem ----------
// S: especificação do personagem (ver personagens_elenco.js). Devolve { raiz, J, S } com as articulações em J.
export function montar(S, exprNome = 'neutro', op = {}) {
  const D = S.dim, R = D.R, hipY = D.shoeH + D.pernaL;
  const raiz = grupo(S.id);
  const J = { S, hipY, sec: {} };
  if (op.chao !== false) {
    J.sombra = grupo('chao', [elipse(R * 2.2, 0.075, COR.anil, { op: 0.26, grad: 'r', forca: 0.4 }), sombraDeChao(R * 3.6, 0.5, { y: 0.0, z: 0.002 })], { y: 0.004, z: -0.3 });
    raiz.add(J.sombra);
  }
  const quadril = pivo(0, hipY);
  raiz.add(quadril);
  J.quadril = quadril;

  // pernas: coxa e canela em tubo com volume, joelho, costura, barra, meia (bermuda) e sapato
  const a = D.pernaL * D.coxaPct, b = D.pernaL - a;
  J.a = a; J.b = b;
  const calca = S.calca, det = S.calcaDet || {};
  for (const lado of ['E', 'D']) {
    const sx = lado === 'E' ? -1 : 1, ld = lado === 'E' ? 'esq' : 'dir';
    const coxa = grupo('coxa', [tubo(D.lCoxa, a, calca, ld)]);
    const canela = grupo('canela', [tubo(D.lCanela, b, S.bermuda ? S.pele : calca, ld)], { z: 0.006 });
    const dCoxa = [], dCan = [];
    if (!S.bermuda) dCoxa.push(elipse(D.lCoxa * 0.26, D.lCoxa * 0.2, tons(mistura(calca.base, calca.luz, 0.55)), { x: -sx * D.lCoxa * 0.05, y: -a + 0.02, z: 0.012, grad: 'liso' }));
    if (det.costura) {
      const xs = sx * D.lCoxa * 0.36;
      dCoxa.push(fita([[xs, -0.03], [xs + sx * 0.004, -a * 0.5], [xs, -a]], 0.012, tons(calca.sombra), { ponta: 0.5, z: 0.012 }));
      dCan.push(fita([[sx * D.lCanela * 0.36, -0.02], [sx * D.lCanela * 0.36, -b * 0.8]], 0.011, tons(calca.sombra), { ponta: 0.5, z: 0.012 }));
    }
    if (det.vinco) dCan.push(fita([[-D.lCanela * 0.18, -b * 0.1], [-D.lCanela * 0.2, -b * 0.7]], 0.01, tons(calca.luz), { ponta: 0.3, z: 0.012 }));
    if (det.barra) dCan.push(volume(D.lCanela * 1.06, 0.07, tons(calca.luz), { raio: 0.02, y: -b + 0.045, z: 0.014, lado: ld }));
    if (S.bermuda) {
      dCoxa.push(volume(D.lCoxa * 1.08, 0.055, tons(calca.sombra), { raio: 0.02, y: -a + 0.0, z: 0.014, lado: ld }));
      dCan.push(volume(D.lCanela * 1.08, 0.15, COR.branco, { raio: 0.03, y: -b + 0.07, z: 0.014, lado: ld }));
      dCan.push(retangulo(D.lCanela * 1.06, 0.022, COR.vermelho, { y: -b + 0.1, z: 0.02, grad: 'liso' }));
      dCan.push(retangulo(D.lCanela * 1.06, 0.022, COR.vermelho, { y: -b + 0.05, z: 0.02, grad: 'liso' }));
    }
    dCoxa.forEach((m) => coxa.add(m));
    dCan.forEach((m) => canela.add(m));
    const sapato = grupo('sapato', [], { z: 0.03 });
    camadas(sapato, construirSapato(S), 0, 0.004);
    const tornozelo = pivo(0, -b, [sapato]);
    const joelho = pivo(0, -a, [canela, tornozelo]);
    const perna = pivo(sx * D.hipW, 0, [coxa, joelho], { z: lado === 'E' ? ZP.pernaE : ZP.pernaD });
    quadril.add(perna);
    J['perna' + lado] = { quadril: perna, joelho, tornozelo };
  }
  quadril.add(recortar(retangulo(2 * D.hipW + D.lCoxa * 0.95, 0.17, calca, { y: -0.025, raio: 0.07, z: ZP.pelve, grad: 'v', forca: 0.4 }), [
    retangulo(D.lCoxa * 0.5, 0.15, tons(calca.sombra), { x: 0, y: -0.04, z: ZP.pelve + 0.002, grad: 'liso' }),
  ]));

  // tronco: peito (escala na respiração), braços e cabeça
  const torso = pivo(0, 0, [], { z: ZP.torso });
  quadril.add(torso);
  J.torso = torso;
  const ctx = { S, D, R, wS: D.wS, wW: D.wW, wM: D.wM ?? (D.wS + D.wW) / 2, Lt: D.Lt };
  const tr = S.tronco(ctx);
  const peito = grupo('peito');
  camadas(peito, tr.corpo, 0, 0.004);
  torso.add(peito);
  J.peito = peito;
  Object.assign(J.sec, tr.sec || {});
  if (tr.sec) for (const v of Object.values(tr.sec)) for (const p of [].concat(v)) if (p && p.isObject3D) peito.add(p);

  const mao = op.maos || {};
  const ua = D.ua, fa = D.fa;
  for (const lado of ['E', 'D']) {
    const sx = lado === 'E' ? -1 : 1, ld = lado === 'E' ? 'esq' : 'dir';
    const braco = tubo(D.lBraco, ua, S.manga, ld);
    const ante = tubo(D.lAnte, fa, S.manga, ld, { z: 0.006 });
    const cuff = volume(D.lAnte * 1.1, 0.065, S.punho || tons(S.manga.sombra), { raio: 0.02, y: -fa + 0.015, z: 0.012, lado: ld });
    if (S.acento) [0.6, 0.72].forEach((u, i) => ante.add(retangulo(D.lAnte * 1.0, 0.014, i ? tons(S.acento.sombra) : S.acento, { y: -fa * u, z: 0.014, grad: 'liso' })));
    if (S.remendo) braco.add(elipse(D.lBraco * 0.34, 0.055, S.remendo, { x: lado === 'E' ? -0.004 : 0.004, y: -ua - 0.0, z: 0.014, grad: 'd', forca: 0.5 }));
    // mão: a relaxada e, se a pose pede outra (aponta, espalmada, punho), uma segunda peça trocada por visibilidade em animar
    const tipoM = mao[lado] || 'aberta';
    const m = construirMao(S, 'aberta');
    m.position.y = -0.55 * D.mao;
    const maos = [m];
    if (tipoM !== 'aberta') { const m2 = construirMao(S, tipoM); m2.position.y = -0.55 * D.mao; m2.visible = false; maos.push(m2); }
    const punho = pivo(0, -fa, maos);
    const cotovelo = pivo(0, -ua, [ante, cuff, punho]);
    const ombro = pivo(sx * (D.ombroX ?? D.wS + 0.02), D.Lt - 0.055, [braco, cotovelo], { z: (lado === 'E' ? ZP.bracoTras : ZP.bracoFrente) - ZP.torso });
    if (S.acessorioBraco && lado === 'D') punho.add(S.acessorioBraco(D));
    torso.add(ombro);
    J['braco' + lado] = { ombro, cotovelo, punho, maoRepouso: m, maoPose: maos[1] || null };
  }

  // cabeça: pivô no pescoço; o centro da cabeça fica em (0, cy) dentro dele
  const cy = 0.05 + 0.9 * R;
  const cabeca = pivo(0, D.Lt - 0.02, [], { z: ZP.cabeca - ZP.torso });
  torso.add(cabeca);
  J.cabeca = cabeca;
  cabeca.add(recortar(retangulo(0.115, 0.15, tons(S.pele.sombra), { y: 0.0, ancora: [0.5, 0], raio: 0.04, grad: 'liso', z: -0.02 }), [
    retangulo(0.05, 0.16, tons(S.pele.sombra), { x: 0.04, y: 0.0, ancora: [0.5, 0], grad: 'liso', z: -0.017 }),
  ]));
  const ch = grupo('cabeca', [], { y: cy });
  cabeca.add(ch);
  J.cabecaCentro = ch;
  const parts = S.cabeca ? S.cabeca(ctx) : { tras: [], frente: [], base: [], acessorios: [] };
  J.sec = { ...J.sec, ...(parts.sec || {}) };
  camadas(ch, parts.tras || [], ZC.tras, 0.004);
  ch.add(elipse(R * 0.46, R * 0.11, tons(S.pele.sombra), { x: R * 0.12, y: -R * 0.96, z: -0.012, grad: 'liso' })); // sombra do queixo no pescoço
  const cranio = recortar(elipse(R * 0.98, R, tons(S.pele.sombra), { grad: 'liso' }), [
    elipse(R * 0.93, R * 0.95, S.pele, { x: -R * 0.05, y: R * 0.06, grad: 'r', forca: 0.5, z: 0.002 }),
    elipse(R * 0.36, R * 0.13, tons(mistura(S.pele.base, S.pele.luz, 0.55)), { x: -R * 0.12, y: R * 0.62, rot: 8, z: 0.004 }),
    elipse(R * 0.5, R * 0.12, tons(mistura(S.pele.base, S.pele.sombra, 0.5)), { x: R * 0.34, y: -R * 0.93, rot: -8, z: 0.003 }),
  ]);
  ch.add(cranio);
  camadas(ch, parts.frente || [], ZC.cabelo, 0.005);
  const orelha = [
    elipse(0.125 * R, 0.175 * R, tons(S.pele.sombra), { x: -0.7 * R, y: -0.02 * R, grad: 'liso' }),
    elipse(0.11 * R, 0.16 * R, S.pele, { x: -0.69 * R, y: -0.01 * R, grad: 'v', forca: 0.4 }),
    elipse(0.055 * R, 0.1 * R, tons(S.pele.sombra), { x: -0.7 * R, y: -0.03 * R, grad: 'liso' }),
    elipse(0.03 * R, 0.05 * R, tons(S.pele.luz), { x: -0.72 * R, y: 0.04 * R, grad: 'liso' }),
  ];
  camadas(ch, orelha, ZC.orelha, 0.004);
  camadas(ch, parts.base || [], ZC.rosto - 0.02, 0.004);
  const rosto = construirRosto(S, exprNome);
  ch.add(rosto.grupo);
  J.olhos = rosto.olhos; J.bocas = rosto.bocas; J.sobs = rosto.sobs;
  camadas(ch, parts.acessorios || [], ZC.acessorio, 0.006);
  return { raiz, J, S };
}

// ---------- pose ----------
// pose (especificação): { x, y, torso, cabeca, bE:[ombro, cotovelo, punho], bD, mE:[X,Y], mD:[X,Y] (alvo da mão no sistema do tronco),
//   dobraE, dobraD, pE:[quadril, joelho, pé], pD, peE:[dx, dy, pé], peD, frenteE, zE }
// torso e cabeca: inclinação para frente em graus (positivo = para +x).
// resolver() resolve os IK e devolve só ângulos (misturável e animável); aplicar() escreve nas articulações.
export function resolver(P, p = {}) {
  const { J, S } = P, D = S.dim;
  const uaL = D.ua, faL = D.fa + 0.5 * D.mao;
  const r = { x: p.x || 0, y: p.y || 0, torso: p.torso || 0, cabeca: p.cabeca || 0, frenteE: !!p.frenteE, frenteD: p.frenteD !== false, zE: p.zE ?? 0.03 };
  for (const lado of ['E', 'D']) {
    const sx = lado === 'E' ? -1 : 1;
    let ang = p['b' + lado] || [sx * 6, 4, 0];
    const alvo = p['m' + lado];
    if (alvo) ang = [...ik2(uaL, faL, alvo[0] - sx * (D.ombroX ?? D.wS + 0.02), alvo[1] - (D.Lt - 0.055), p['dobra' + lado] ?? 0), ang[2] || 0];
    r['b' + lado] = [ang[0], ang[1], ang[2] || 0];
    let pa = p['p' + lado] || [0, 0, 0];
    const t = p['pe' + lado];
    if (t) { const [q, j] = ik2(J.a, J.b, t[0], t[1], 1); pa = [q, j, (t[2] || 0) - (q + j)]; }
    r['p' + lado] = pa;
  }
  return r;
}
export function aplicar(P, r) {
  const { J } = P;
  J.quadril.position.set(r.x, J.hipY + r.y, 0);
  J.torso.rotation.z = -rad(r.torso);
  J.cabeca.rotation.z = -rad(r.cabeca);
  for (const lado of ['E', 'D']) {
    const br = J['braco' + lado];
    br.ombro.rotation.z = rad(r['b' + lado][0]);
    br.cotovelo.rotation.z = rad(r['b' + lado][1]);
    br.punho.rotation.z = rad(r['b' + lado][2]);
    const frente = lado === 'E' ? r.frenteE : r.frenteD;
    br.ombro.position.z = (frente ? ZP.bracoFrente + (lado === 'E' ? r.zE : 0) : ZP.bracoTras) - ZP.torso;
    const pn = J['perna' + lado], pa = r['p' + lado];
    pn.quadril.rotation.z = rad(pa[0]);
    pn.joelho.rotation.z = rad(pa[1]);
    pn.tornozelo.rotation.z = rad(pa[2] || 0);
  }
}
export const aplicarPose = (P, p) => aplicar(P, resolver(P, p));

// Mistura duas poses resolvidas: k.corpo, k.cabeca, k.ombro, k.cotovelo, k.punho e k.perna dão o peso (0 a 1, pode passar de 1 com mola)
// de cada grupo de articulações: é daqui que vem a ação sobreposta (o ombro lidera, o cotovelo e a mão atrasam).
export function misturar(A, B, k) {
  const m = (a, b, w) => a + (b - a) * w;
  const v = (a, b, w) => a.map((x, i) => m(x, b[i] ?? 0, w));
  return {
    x: m(A.x, B.x, k.corpo), y: m(A.y, B.y, k.corpo), torso: m(A.torso, B.torso, k.corpo), cabeca: m(A.cabeca, B.cabeca, k.cabeca),
    bE: [m(A.bE[0], B.bE[0], k.ombro), m(A.bE[1], B.bE[1], k.cotovelo), m(A.bE[2], B.bE[2], k.punho)],
    bD: [m(A.bD[0], B.bD[0], k.ombro), m(A.bD[1], B.bD[1], k.cotovelo), m(A.bD[2], B.bD[2], k.punho)],
    pE: v(A.pE, B.pE, k.perna), pD: v(A.pD, B.pD, k.perna),
    frenteE: B.frenteE, frenteD: B.frenteD, zE: B.zE,
  };
}
