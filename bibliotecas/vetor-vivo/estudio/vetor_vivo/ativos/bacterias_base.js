// Apoio da família "bacterias" (mundo microscópico). Não é uma família: só peças que os arquivos bacterias_*.js dividem.
// Só usa ../kit/* e three (via o kit). Aleatório só por aleatorio(semente). Sem texto, sem contorno.
//
// O que o kit não tem e esta base acrescenta:
//   capsula / tubo      forma de bastão com ponta redonda de verdade e faixa que segue uma curva (UMA malha cada)
//   volCapsula / bola   corpo com volume de 3 tons RECORTADO pela silhueta, luz de borda, especular e granulação
//   bolaPlana           esfera pequena de 3 tons SEM recorte (para dentro de outro recorte: recortar() não aninha)
//   novelo              o DNA do nucleoide, uma linha que se enrola (3 tons, sombra por cima de peça que cruza)
//   flagelo             corrente de elos com atraso: a onda anda da base para a ponta
//   cenaMicro           o ativo em CAMADAS com paralaxe: bruma (bokeh grande), fundo (bokeh pequeno), sujeito, frente
// Convenção de loop: movimento ocioso usa ond() com k inteiro (período PER = 8 s): o último instante encosta no primeiro.
import { COR, tons, mistura, naPaleta } from '../kit/cor.js';
import * as THREE from 'three';
import { circulo, elipse, anel, poligono, caminho, grupo, pivo, empilhar, halo, aplicar, rad } from '../kit/forma.js';
import { recortar, brilho, arco, pontos, estrela4 } from '../kit/detalhe.js';
import { ease, entre, chaves, mola, atrasar, escalonar } from '../kit/anim.js';
import { cenaEmCamadas } from '../kit/paralaxe.js';
import { aleatorio } from '../kit/aleatorio.js';
import { marcarSolto, marcarCamada } from '../kit/camadas.js';

export const TAU = Math.PI * 2;
export const PER = 8;
export const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const suave = (x) => { x = lim(x); return x * x * (3 - 2 * x); };
export const mix = (a, b, u) => a + (b - a) * u;
export const BRANCO = tons(naPaleta('#FFFFFF'));
// onda de período PER/k (k inteiro => o loop de PER segundos fecha sem emenda)
export const ond = (t, k = 1, amp = 1, fase = 0) => amp * Math.sin((TAU * k * t) / PER + fase);
// movimento que segue com atraso d (ação sobreposta): a mesma onda, d segundos depois
export const ondA = (t, k, amp, fase, d) => ond(t - d, k, amp, fase);

// aceita nome de COR ('turquesa'), tom pronto ({base,luz,sombra}) ou '#hex'
export const tom = (c) => (typeof c === 'string' ? (c[0] === '#' ? tons(c) : COR[c]) : c);
export const luzDe = (c) => tons(tom(c).luz);
export const sombraDe = (c) => tons(tom(c).sombra);
export const meio = (c, u = 0.5) => tons(mistura(tom(c).base, tom(c).luz, u)); // base misturada com a luz
export const fundoDe = (c, u = 0.5) => tons(mistura(tom(c).base, tom(c).sombra, u));

// ---------- cápsula (bastão) com pontas redondas de verdade ----------
const K = 0.5523;
export function capsula(L, W, cor, o = {}) {
  const r = Math.min(o.raioPonta ?? W / 2, W / 2, L / 2);
  const a = L / 2, b = W / 2, k = r * K, eps = 1e-6;
  const c = [['m', -a + r, -b]];
  if (a - r > eps) c.push(['l', a - r, -b]);
  c.push(['c', a - r + k, -b, a, -b + r - k, a, -b + r]);
  if (b - r > eps) c.push(['l', a, b - r]);
  c.push(['c', a, b - r + k, a - r + k, b, a - r, b]);
  if (a - r > eps) c.push(['l', -a + r, b]);
  c.push(['c', -a + r - k, b, -a, b - r + k, -a, b - r]);
  if (b - r > eps) c.push(['l', -a, -b + r]);
  c.push(['c', -a, -b + r - k, -a + r - k, -b, -a + r, -b]);
  c.push(['z']);
  return caminho(c, cor, o);
}

// ---------- faixa que segue uma linha (UMA malha, pontas redondas) ----------
export function tubo(centro, largura, cor, o = {}) {
  const n = centro.length, wf = typeof largura === 'function' ? largura : () => largura;
  const esq = [], dir = [], tg = [];
  for (let i = 0; i < n; i++) {
    const p0 = centro[Math.max(0, i - 1)], p1 = centro[Math.min(n - 1, i + 1)];
    let dx = p1[0] - p0[0], dy = p1[1] - p0[1];
    const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
    tg.push([dx, dy]);
    const w = wf(i / (n - 1)) / 2;
    esq.push([centro[i][0] - dy * w, centro[i][1] + dx * w]);
    dir.push([centro[i][0] + dy * w, centro[i][1] - dx * w]);
  }
  const cap = (i, fim) => {
    const [tx, ty] = tg[i], w = wf(i / (n - 1)) / 2, pts = [];
    const nx = -ty, ny = tx, s = fim ? 1 : -1, passos = 9;
    for (let k = 1; k < passos; k++) {
      const th = (k / passos) * Math.PI;
      const cx = Math.cos(th) * (fim ? 1 : -1), sy = Math.sin(th) * s;
      pts.push([centro[i][0] + w * (cx * nx + sy * tx), centro[i][1] + w * (cx * ny + sy * ty)]);
    }
    return pts;
  };
  const pts = [...esq, ...cap(n - 1, true), ...dir.slice().reverse(), ...cap(0, false)];
  return poligono(pts, cor, { grad: 'liso', ...o });
}

// desloca uma linha de lado em d(u) (u de 0 a 1), seguindo a normal: para faixas de luz e de sombra paralelas ao corpo
export function paralela(pts, d) {
  const f = typeof d === 'function' ? d : () => d;
  return pts.map(([x, y], i) => {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[Math.min(pts.length - 1, i + 1)];
    let dx = p1[0] - p0[0], dy = p1[1] - p0[1]; const L = Math.hypot(dx, dy) || 1; dx /= L; dy /= L;
    const k = f(i / (pts.length - 1));
    return [x - dy * k, y + dx * k];
  });
}

// marcha por uma linha densa e devolve n pontos a distância fixa "passo" um do outro
export function marchar(densa, passo, n) {
  const out = [densa[0]];
  let ult = densa[0];
  for (let i = 1; i < densa.length && out.length < n; i++) {
    if (Math.hypot(densa[i][0] - ult[0], densa[i][1] - ult[1]) >= passo) { out.push(densa[i]); ult = densa[i]; }
  }
  return out;
}

// ---------- pontos sobre o perímetro de uma cápsula (L x W, ponta r), com a normal para fora ----------
export function perimetro(L, W, r, u) {
  const a = L / 2, b = W / 2, q = (Math.PI * r) / 2;
  const S = [
    ['r', Math.max(0, a - r), [0, -b], [1, 0], [0, -1]],
    ['a', q, a - r, -b + r, -90],
    ['r', Math.max(0, 2 * (b - r)), [a, -b + r], [0, 1], [1, 0]],
    ['a', q, a - r, b - r, 0],
    ['r', Math.max(0, 2 * (a - r)), [a - r, b], [-1, 0], [0, 1]],
    ['a', q, -a + r, b - r, 90],
    ['r', Math.max(0, 2 * (b - r)), [-a, b - r], [0, -1], [-1, 0]],
    ['a', q, -a + r, -b + r, 180],
    ['r', Math.max(0, a - r), [-a + r, -b], [1, 0], [0, -1]],
  ];
  const total = S.reduce((s, e) => s + e[1], 0);
  let d = (((u % 1) + 1) % 1) * total;
  for (let i = 0; i < S.length; i++) {
    const e = S[i];
    if (d <= e[1] || i === S.length - 1) {
      const f = e[1] > 0 ? Math.min(1, d / e[1]) : 0;
      if (e[0] === 'r') {
        const [, len, p0, dir, nn] = e;
        return { x: p0[0] + dir[0] * f * len, y: p0[1] + dir[1] * f * len, nx: nn[0], ny: nn[1], ang: Math.atan2(nn[1], nn[0]) };
      }
      const ang = rad(e[4] + 90 * f), cx = Math.cos(ang), sy = Math.sin(ang);
      return { x: e[2] + r * cx, y: e[3] + r * sy, nx: cx, ny: sy, ang };
    }
    d -= e[1];
  }
  return { x: 0, y: -b, nx: 0, ny: -1, ang: -Math.PI / 2 };
}

// ---------- VOLUME recortado: 3 tons + zona clara + faixa de luz de borda + sombra inferior + granulação + especular ----------
// extras: filhos que ficam DENTRO da silhueta (recortados com ela) e abaixo das luzes de cima (sobre = true põe depois).
export function volCapsula(L, W, cor, { raioPonta, extras = [], sobre = [], esp = true, grao = 1, sem = 1, brilhoEm } = {}) {
  const t = tom(cor), rp = raioPonta ?? W / 2, rp2 = (k) => Math.min(rp * k, (W * k) / 2);
  const base = capsula(L, W, tons(t.sombra), { grad: 'liso', raioPonta: rp });
  const f = [
    capsula(L * 0.985, W * 0.9, t, { grad: 'v', forca: 0.5, y: W * 0.06, raioPonta: rp2(0.9) }),
    capsula(L * 0.9, W * 0.5, meio(t, 0.55), { grad: 'v', forca: 0.3, y: W * 0.17, x: -L * 0.02, raioPonta: W * 0.25, op: 0.92, z: 0.004 }),
    ...extras,
    capsula(L * 0.96, W * 0.22, tons(t.sombra), { y: -W * 0.44, grad: 'liso', op: 0.5, z: 0.06, raioPonta: W * 0.11 }),
    capsula(L * 0.8, W * 0.1, tons(t.luz), { y: W * 0.37, x: -L * 0.05, grad: 'liso', op: 0.92, z: 0.07, raioPonta: W * 0.05 }),
    ...sobre,
  ];
  if (grao > 0) f.push(pontos(Math.max(8, Math.round(L * W * 9 * grao)), sem, [tons(t.luz), BRANCO], { w: L, h: W, rMin: W * 0.008, rMax: W * 0.022, op: 0.3, z: 0.075 }));
  const g = recortar(base, f);
  if (esp) g.add(brilho(W * 0.12, { x: brilhoEm ? brilhoEm[0] : -L * 0.24, y: brilhoEm ? brilhoEm[1] : W * 0.27 }));
  return g;
}

export function bola(r, cor, { luz = [-0.5, 0.55], extras = [], esp = true, grao = 0, sem = 1 } = {}) {
  const t = tom(cor), [lx, ly] = luz;
  const base = circulo(r, tons(t.sombra), { grad: 'liso' });
  const f = [
    circulo(r * 0.95, t, { x: lx * r * 0.09, y: ly * r * 0.09, grad: 'd', forca: 0.55 }),
    circulo(r * 0.64, meio(t, 0.5), { x: lx * r * 0.2, y: ly * r * 0.22, grad: 'd', forca: 0.3, op: 0.92, z: 0.004 }),
    circulo(r * 0.3, tons(t.luz), { x: lx * r * 0.34, y: ly * r * 0.38, grad: 'liso', op: 0.55, z: 0.006 }),
    ...extras,
    circulo(r * 1.18, tons(t.sombra), { x: -lx * r * 0.78, y: -ly * r * 0.84, grad: 'liso', op: 0.5, z: 0.06 }),
    arco(r * 0.84, r * 0.95, 112, 205, tons(t.luz), { op: 0.78, z: 0.07 }),
  ];
  if (grao > 0) f.push(pontos(grao, sem, [tons(t.luz), BRANCO], { w: 2 * r, h: 2 * r, rMin: r * 0.012, rMax: r * 0.03, op: 0.3, z: 0.075 }));
  const g = recortar(base, f);
  if (esp) g.add(brilho(r * 0.17, { x: lx * r * 0.5, y: ly * r * 0.52 }));
  return g;
}

// esfera pequena sem recorte (para dentro de outro recorte): sombra, corpo, zona clara, luz, especular
export function bolaPlana(r, cor, o = {}) {
  const t = tom(cor), g = grupo('bolinha');
  empilhar(g, [
    circulo(r, tons(t.sombra), { grad: 'liso' }),
    circulo(r * 0.9, t, { x: -r * 0.06, y: r * 0.07, grad: 'd', forca: 0.5 }),
    circulo(r * 0.55, meio(t, 0.5), { x: -r * 0.2, y: r * 0.23, grad: 'd', forca: 0.25, op: 0.95 }),
    circulo(r * 0.24, BRANCO, { x: -r * 0.3, y: r * 0.36, grad: 'liso', op: 0.6 }),
  ], 0.002);
  g.position.set(o.x || 0, o.y || 0, o.z || 0);
  if (o.esc != null) g.scale.set(o.esc, o.esc, 1);
  return g;
}
export const bolinha = bolaPlana;

// ---------- pelo (fímbria/pilus): haste fina com sombra, e botão na ponta quando bulbo > 0 ----------
export function pelo(x, y, ang, comp, larg, cor, bulbo = 0) {
  const t = tom(cor);
  const fil = [capsula(comp, larg * 1.5, tons(t.sombra), { x: comp / 2, y: -larg * 0.12, grad: 'liso', z: -0.001 }), capsula(comp, larg, tons(t.luz), { x: comp / 2, grad: 'liso' })];
  if (bulbo > 0) fil.push(bolaPlana(bulbo, t, { x: comp, z: 0.002 }));
  const p = pivo(x, y, fil);
  p.rotation.z = ang;
  return p;
}

// ---------- novelo: o DNA do nucleoide ----------
// Uma tartaruga com curvatura suave e uma força que a devolve ao centro. Peças de faixa, cada uma com sombra, cor e luz:
// onde uma peça cruza outra, a sombra dela aparece (dá o ar de fio por cima de fio).
export function novelo(rx, ry, cor, o = {}) {
  const R = aleatorio(o.semente ?? 1), t = tom(cor);
  const r0 = Math.min(rx, ry), w = o.largura ?? r0 * 0.16, n = o.n ?? 240, ds = o.ds ?? r0 * 0.05;
  const f1 = R.faixa(0.9, 1.5), f2 = R.faixa(2.2, 3.2), p1 = R.faixa(0, TAU), p2 = R.faixa(0, TAU);
  let x = R.faixa(-0.35, 0.35) * rx, y = R.faixa(-0.35, 0.35) * ry, h = R.faixa(0, TAU);
  const pts = [[x, y]];
  for (let i = 0; i < n; i++) {
    const u = (i * ds) / r0;
    const curv = (1.9 * Math.sin(f1 * u + p1) + 1.4 * Math.sin(f2 * u + p2)) / r0;
    const q = (x / rx) ** 2 + (y / ry) ** 2;
    let dh = Math.atan2(-y, -x) - h;
    dh = Math.atan2(Math.sin(dh), Math.cos(dh));
    h += curv * ds + dh * lim((q - 0.42) * 2.2) * (2.6 / r0) * ds;
    x += Math.cos(h) * ds; y += Math.sin(h) * ds;
    pts.push([x, y]);
  }
  const peca = o.peca ?? 34, lista = [];
  for (let i = 0; i < pts.length - 1; i += peca - 1) {
    const seg = pts.slice(i, Math.min(pts.length, i + peca));
    if (seg.length < 3) continue;
    lista.push(tubo(seg, w * 1.55, tons(t.sombra)));
    lista.push(tubo(seg, w, t));
    lista.push(tubo(seg.map(([a, b]) => [a - w * 0.12, b + w * 0.16]), w * 0.34, tons(t.luz)));
  }
  return empilhar(grupo('novelo'), lista, 0.0015);
}

// ---------- flagelo: corrente de elos. Cada elo gira só o necessário para formar uma onda que viaja ----------
// A onda anda da base para a ponta (a célula vai no sentido contrário, como no flagelo de verdade); a amplitude cresce até a ponta.
// curva: giro extra (rad) distribuído nos primeiros nCurva elos. Cada elo = sombra + corpo (+ faixa de luz em `luzFaixa`).
export function flagelo({ n = 16, comp = 3.4, w0 = 0.09, w1 = 0.05, cor, amp = 0.8, ondas = 2, vel = 7, fase = 0, curva = 0, nCurva = 4, nome = 'flagelo', luzFaixa = true }) {
  const raiz = grupo(nome), dl = comp / n, piv = [], t = tom(cor);
  let pai = raiz;
  for (let i = 0; i < n; i++) {
    const w = w0 + (w1 - w0) * (i / Math.max(1, n - 1));
    const ls = [
      capsula(dl + w * 0.9 + 0.04, w + 0.05, tons(t.sombra), { x: dl / 2, y: -w * 0.12, grad: 'liso', z: -0.003 }),
      capsula(dl + w * 0.9, w, t, { x: dl / 2, grad: 'liso' }),
    ];
    if (luzFaixa) ls.push(capsula(dl * 0.8, w * 0.3, tons(t.luz), { x: dl / 2 - 0.02, y: w * 0.22, grad: 'liso', z: 0.003, op: 0.85 }));
    const p = pivo(i === 0 ? 0 : dl, 0, ls);
    pai.add(p); piv.push(p); pai = p;
  }
  const kap = (TAU * ondas) / comp;
  const ang = (i, tt) => amp * (0.22 + 0.78 * ((i * dl) / comp)) * Math.sin(kap * i * dl - vel * tt + fase) + curva * Math.min(1, (i + 1) / nCurva);
  const animar = (tt) => {
    let ant = 0;
    for (let i = 0; i < n; i++) { const a = ang(i, tt); piv[i].rotation.z = a - ant; ant = a; }
  };
  animar(0);
  return { raiz, animar };
}

// corpo basal do flagelo: gancho curto e anéis, para a base do flagelo não "nascer do nada"
export function basal(x, y, ang, cor) {
  const t = tom(cor), g = grupo('basal', [], { x, y });
  empilhar(g, [
    elipse(0.09, 0.15, tons(t.sombra), { x: 0.02, grad: 'liso' }),
    elipse(0.075, 0.13, t, { x: 0.02, grad: 'v', forca: 0.5 }),
    capsula(0.22, 0.07, tons(t.luz), { x: -0.06, grad: 'liso' }),
    circulo(0.035, BRANCO, { x: 0.01, y: 0.04, op: 0.6, grad: 'liso' }),
  ], 0.002);
  g.rotation.z = ang;
  return g;
}

// ---------- mancha orgânica (blob) como comandos de caminho, fechada e suave (Catmull-Rom para Bézier) ----------
export function blobCmds(cx, cy, rx, ry, n, jit, semente = 1) {
  const R = aleatorio(semente), P = [];
  for (let i = 0; i < n; i++) {
    const a = (TAU * i) / n, k = 1 + R.faixa(-jit, jit);
    P.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]);
  }
  const g = (i) => P[((i % n) + n) % n];
  const cmds = [['m', ...g(0)]];
  for (let i = 0; i < n; i++) {
    const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2);
    cmds.push(['c', p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]]);
  }
  cmds.push(['z']);
  return cmds;
}
export const blob = (cx, cy, rx, ry, n, jit, semente, cor, o = {}) => caminho(blobCmds(cx, cy, rx, ry, n, jit, semente), cor, o);

// mancha cujo raio vem de uma função do ângulo (rFn(theta) em rad)
export function blobFuncao(n, rFn, cor, o = {}) {
  const P = [];
  for (let i = 0; i < n; i++) { const a = (TAU * i) / n, r = rFn(a); P.push([Math.cos(a) * r, Math.sin(a) * r]); }
  const g = (i) => P[((i % n) + n) % n];
  const cmds = [['m', ...g(0)]];
  for (let i = 0; i < n; i++) {
    const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2);
    cmds.push(['c', p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]]);
  }
  cmds.push(['z']);
  return caminho(cmds, cor, o);
}

// n pontos dentro de uma cápsula, sem encostar (dmin) nem nas zonas a evitar [{x,y,r}]
export function dentroCapsula(x, y, L, W, r, m = 0) {
  const a = L / 2 - r, b = W / 2 - r;
  const cx = Math.max(-a, Math.min(a, x)), cy = Math.max(-b, Math.min(b, y));
  return Math.hypot(x - cx, y - cy) <= r - m;
}
export function pontosEm(R, n, L, W, r, margem, dmin = 0.2, evitar = []) {
  const out = [];
  for (let tent = 0; out.length < n && tent < n * 80; tent++) {
    const x = R.faixa(-L / 2, L / 2), y = R.faixa(-W / 2, W / 2);
    if (!dentroCapsula(x, y, L, W, r, margem)) continue;
    if (evitar.some((e) => Math.hypot(x - e.x, y - e.y) < e.r)) continue;
    if (out.some((p) => Math.hypot(x - p.x, y - p.y) < dmin)) continue;
    out.push({ x, y });
  }
  return out;
}

// ---------- INTERIOR de uma célula procarionte (dentro do citoplasma de uma cápsula L x W) ----------
// Devolve { itens, animar(t, atraso) }: itens vão como `extras` de volCapsula (são recortados pela silhueta).
// Camadas que se movem em profundidades diferentes (paralaxe interna): ribossomos A para um lado, B para o outro,
// nucleoide com atraso, plasmídeos e grânulos em órbitas próprias. DNA: novelo SEM membrana (procarionte).
export function interiorProcarionte({ L, W, cor2 = 'magenta', semente = 1, nuc = true, plasmideos = 2, granulos = 2, nucX = -0.06, nucEsc = 1 }) {
  const R = aleatorio(semente), itens = [], movs = [];
  const ribB = pontos(Math.round(L * W * 12), semente + 1, [luzDe(cor2), BRANCO, luzDe('ciano')], { w: L * 1.2, h: W * 1.2, rMin: W * 0.02, rMax: W * 0.034, op: 0.75, z: 0.02 });
  const ribA = pontos(Math.round(L * W * 7), semente + 2, [BRANCO, luzDe('ciano'), luzDe('amarelo')], { w: L * 1.2, h: W * 1.2, rMin: W * 0.034, rMax: W * 0.055, op: 0.95, z: 0.03 });
  itens.push(ribB, ribA);
  let nucG = null;
  if (nuc) {
    nucG = grupo('nucleoide', [halo(Math.max(L * 0.22, W * 0.4), tom(cor2).base, 0.22, { z: -0.002 }), novelo(L * 0.24 * nucEsc, W * 0.3 * nucEsc, cor2, { semente: semente + 3, largura: W * 0.075, n: 250 })], { x: L * nucX, y: -W * 0.02, z: 0.05 });
    itens.push(nucG);
  }
  const plas = [];
  for (let i = 0; i < plasmideos; i++) {
    const r = W * R.faixa(0.11, 0.15), x = L * R.faixa(0.18, 0.34) * (i % 2 ? 1 : 0.8), y = W * R.faixa(-0.2, 0.2);
    const g = grupo('plasmideo', [anel(r * 0.7, r, tons(COR.ciano.sombra), { grad: 'liso', x: 0.02, y: -0.02 }), anel(r * 0.7, r, COR.ciano, { grad: 'v', forca: 0.6, z: 0.002 }), circulo(r * 0.2, BRANCO, { x: -r * 0.7, y: r * 0.5, op: 0.7, grad: 'liso', z: 0.004 })], { x, y, z: 0.06 });
    plas.push({ g, x, y, f: R.faixa(0, TAU), k: 1 + (i % 2) });
    itens.push(g);
  }
  const gran = [];
  for (let i = 0; i < granulos; i++) {
    const r = W * R.faixa(0.09, 0.14), x = L * R.faixa(-0.4, 0.4), y = W * R.faixa(-0.22, 0.22);
    const g = bolaPlana(r, ['amarelo', 'laranja', 'limao'][i % 3], { x, y, z: 0.055 });
    gran.push({ g, x, y, f: R.faixa(0, TAU) });
    itens.push(g);
  }
  const animar = (t, d = 0) => {
    ribA.position.set(ond(t - d, 1, L * 0.012, 0), ond(t - d, 2, W * 0.012, 1), 0.03);
    ribB.position.set(ond(t - d * 0.5, 1, -L * 0.014, 2), ond(t - d * 0.5, 2, W * 0.014, 0.4), 0.02);
    if (nucG) { nucG.rotation.z = rad(ond(t - d * 1.3, 1, 9, 0.6)); nucG.position.set(L * nucX + ond(t - d * 1.3, 1, L * 0.02, 0.3), -W * 0.02 + ond(t - d * 1.3, 2, W * 0.02, 1.2), 0.05); const k = 1 + ond(t - d * 1.3, 2, 0.04, 0.5); nucG.scale.set(k, 1 / k, 1); }
    plas.forEach((p, i) => { const dd = d * (1.6 + i * 0.4); p.g.position.set(p.x + ond(t - dd, 1, L * 0.035, p.f), p.y + ond(t - dd, 2, W * 0.04, p.f + 1), 0.06); p.g.rotation.z = rad(ond(t - dd, 1, 70, p.f)); });
    gran.forEach((p, i) => { const dd = d * (1.2 + i * 0.3); p.g.position.set(p.x + ond(t - dd, 1, L * 0.025, p.f), p.y + ond(t - dd, 2, W * 0.03, p.f + 2), 0.055); });
  };
  animar(0);
  return { itens, animar, nucG, plas, gran, ribA, ribB };
}

// Bokeh: círculos numa ÚNICA malha instanciada, com 40 lados (o pontos() do kit usa 14 lados e os grandes ficam poligonais).
export function bokeh(n, semente, cores, { w = 1, h = 1, rMin = 0.01, rMax = 0.04, op = 1, ...o } = {}) {
  const R = aleatorio(semente), lista = (Array.isArray(cores) ? cores : [cores]).map((c) => (typeof c === 'string' ? c : c.base));
  const mat = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, transparent: op < 1, opacity: op, depthWrite: op >= 1 });
  const mesh = new THREE.InstancedMesh(new THREE.CircleGeometry(1, 40), mat, n);
  const m = new THREE.Matrix4(), c = new THREE.Color();
  for (let i = 0; i < n; i++) {
    const r = R.faixa(rMin, rMax);
    m.compose(new THREE.Vector3((R.n() - 0.5) * w, (R.n() - 0.5) * h, 0), new THREE.Quaternion(), new THREE.Vector3(r, r, 1));
    mesh.setMatrixAt(i, m);
    mesh.setColorAt(i, c.set(R.escolher(lista)));
  }
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  mesh.frustumCulled = false;
  return aplicar(marcarSolto(mesh, 'bokeh'), o); // elemento solto: precisa de dono (kit/camadas.js)
}

// Pontos numa fila que o chamador calcula (bicamada, poros, ribossomos ao longo do retículo...): UMA malha instanciada.
// pts = [[x, y], ...]; r = número ou lista; cores = hex/tom ou lista (cada ponto sorteia uma, por semente).
export function fila(pts, r, cores, { op = 1, sem = 1, segs = 20, ...o } = {}) {
  const R = aleatorio(sem), lista = (Array.isArray(cores) ? cores : [cores]).map((c) => (typeof c === 'string' ? c : c.base));
  const mat = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, transparent: op < 1, opacity: op });
  const mesh = new THREE.InstancedMesh(new THREE.CircleGeometry(1, segs), mat, pts.length);
  const m = new THREE.Matrix4(), c = new THREE.Color();
  pts.forEach(([x, y], i) => {
    const rr = Array.isArray(r) ? R.faixa(r[0], r[1]) : r;
    m.compose(new THREE.Vector3(x, y, 0), new THREE.Quaternion(), new THREE.Vector3(rr, rr, 1));
    mesh.setMatrixAt(i, m);
    mesh.setColorAt(i, c.set(R.escolher(lista)));
  });
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  mesh.frustumCulled = false;
  return aplicar(mesh, o);
}

// Volume recortado para uma MANCHA orgânica (célula): 3 tons, zona clara, crescente de sombra, luz de borda, granulação, especular.
export function volBlob(rx, ry, n, jit, semente, cor, { extras = [], sobre = [], grao = 0, esp = true, sem = 1 } = {}) {
  const t = tom(cor);
  const base = blob(0, 0, rx, ry, n, jit, semente, tons(t.sombra), { grad: 'liso' });
  const f = [
    blob(-rx * 0.03, ry * 0.05, rx * 0.97, ry * 0.93, n, jit, semente, t, { grad: 'v', forca: 0.5, z: 0.001 }),
    blob(-rx * 0.14, ry * 0.2, rx * 0.7, ry * 0.55, n, jit, semente, meio(t, 0.55), { grad: 'v', forca: 0.3, op: 0.9, z: 0.004 }),
    ...extras,
    blob(rx * 0.62, -ry * 0.7, rx * 1.05, ry * 0.95, n, jit, semente, tons(t.sombra), { grad: 'liso', op: 0.42, z: 0.06 }),
    arco(0.86, 0.96, 112, 205, tons(t.luz), { op: 0.82, z: 0.07, esc: [rx, ry] }),
    ...sobre,
  ];
  if (grao > 0) f.push(pontos(grao, sem, [tons(t.luz), BRANCO], { w: 2 * rx, h: 2 * ry, rMin: Math.min(rx, ry) * 0.012, rMax: Math.min(rx, ry) * 0.03, op: 0.3, z: 0.075 }));
  const g = recortar(base, f);
  if (esp) g.add(brilho(Math.min(rx, ry) * 0.13, { x: -rx * 0.48, y: ry * 0.52 }));
  return g;
}

// ---------- CENA EM CAMADAS (paralaxe) para um ativo micro ----------
// bruma (d=9): bokeh grande e fantasmas de células; fundo (d=3.5): bokeh pequeno, anéis e poeira; sujeito (d=0); frente (d=-1):
// bolhas grandes fora de foco que passam rápido. A câmera nunca para: deriva suave em período PER (o loop fecha).
export function cenaMicro({ sujeito, S = 4, semente = 1, cores = ['magenta', 'turquesa', 'amarelo'], ambiente = true, deriv = 1, luzPos = null, camera: camPropria = null }) {
  if (!ambiente) return sujeito;
  // camadas (kit/camadas.js): o sujeito inteiro é a peça (halo, grânulos e ribossomos dele vão junto); o resto é cenário:
  // fantasmas de célula = fundo; bokeh, poeira e anéis soltos = ambiente; bolhas e estrelas da frente = frente
  marcarCamada(sujeito.raiz, 'assunto');
  const R = aleatorio(semente + 90), W = S * 3.4, H = S * 2.6, P = cores.map((c) => tom(c));
  const vivos = P.map((t) => t.base), claros = P.map((t) => tons(t.luz));
  const frios = [COR.anil.base, COR.roxo.base, COR.azul.base, COR.magenta.sombra];
  const fantasma = (i) => marcarCamada(blob(R.faixa(-W / 2, W / 2), R.faixa(-H / 2, H / 2), S * R.faixa(0.5, 0.9), S * R.faixa(0.4, 0.7), 8, 0.16, semente + i, i % 2 ? tons(COR.anil.luz) : tons(COR.roxo.luz), { grad: 'v', forca: 0.4, op: 0.1 }), 'fundo');
  const bruma = grupo('bruma', [
    marcarCamada(bokeh(26, semente, frios, { w: W * 1.4, h: H * 1.4, rMin: S * 0.1, rMax: S * 0.55, op: 0.22, z: 0 }), 'ambiente'),
    marcarCamada(bokeh(16, semente + 5, [COR.azul.base, COR.ciano.sombra, COR.anil.luz], { w: W * 1.3, h: H * 1.3, rMin: S * 0.05, rMax: S * 0.2, op: 0.26, z: 0.01 }), 'ambiente'),
    fantasma(1), fantasma(2), fantasma(3),
  ]);
  const aneis = [];
  for (let i = 0; i < 7; i++) { const r = S * R.faixa(0.05, 0.14); aneis.push(marcarCamada(anel(r * 0.78, r, claros[i % claros.length], { x: R.faixa(-W / 2, W / 2), y: R.faixa(-H / 2, H / 2), grad: 'liso', op: 0.42, z: 0.02 }), 'ambiente')); }
  const fundo = grupo('fundo', [
    marcarCamada(bokeh(34, semente + 1, vivos, { w: W, h: H, rMin: S * 0.014, rMax: S * 0.07, op: 0.62 }), 'ambiente'),
    marcarCamada(pontos(44, semente + 2, [BRANCO, ...claros], { w: W, h: H, rMin: S * 0.006, rMax: S * 0.02, op: 0.7, z: 0.01 }), 'ambiente'),
    ...aneis,
    ...(luzPos ? [marcarCamada(halo(S * 1.8, tom(cores[0]).base, 0.18, { x: luzPos[0], y: luzPos[1], z: -0.1 }), 'fundo')] : []),
  ]);
  const frente = marcarCamada(grupo('frente', [
    bokeh(7, semente + 3, vivos, { w: W * 1.1, h: H * 1.1, rMin: S * 0.18, rMax: S * 0.5, op: 0.1 }),
    bokeh(12, semente + 4, claros, { w: W * 1.1, h: H * 1.1, rMin: S * 0.05, rMax: S * 0.16, op: 0.18, z: 0.01 }),
    estrela4(S * 0.07, claros[0], { x: -S * 1.5, y: S * 1.0, z: 0.05 }),
    estrela4(S * 0.05, claros[1 % claros.length], { x: S * 1.7, y: -S * 0.9, z: 0.05 }),
  ]), 'frente');
  const camera = camPropria || ((t) => ({ x: ond(t, 1, 0.07 * S * deriv, 0), y: ond(t, 2, 0.035 * S * deriv, 1.1), zoom: 1 + 0.035 * deriv * (1 - Math.cos((TAU * t) / PER)) / 2, roll: ond(t, 1, 0.45 * deriv, 0.4) }));
  return cenaEmCamadas({
    camadas: [
      { nome: 'bruma', raiz: bruma, d: 9, animar: (t) => { bruma.rotation.z = rad(ond(t, 1, 2.2, 0)); bruma.position.x = ond(t, 1, S * 0.12, 1); } },
      { nome: 'fundo', raiz: fundo, d: 3.5, animar: (t) => { fundo.position.y = ond(t, 1, S * 0.05, 0); fundo.rotation.z = rad(ond(t, 1, -1.2, 0.5)); aneis.forEach((a, i) => { const k = 1 + ond(t, 1, 0.12, i); a.scale.set(k, k, 1); }); } },
      { nome: 'sujeito', raiz: sujeito.raiz, d: 0, animar: sujeito.animar },
      { nome: 'frente', raiz: frente, d: -1.1, animar: (t) => { frente.position.x = ond(t, 1, S * 0.18, 2); frente.position.y = ond(t, 2, S * 0.06, 0.3); } },
    ],
    camera,
  });
}

export { COR, tons, mistura, grupo, pivo, empilhar, rad, aleatorio, ease, entre, chaves, mola };
