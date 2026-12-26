// Apoio da família `corpo` (v2): curvas suaves, tubos de largura variável, VOLUME de órgão em 3 tons (recortado pela silhueta,
// com luz de borda, brilho especular úmido, veias, fibras e pontilhado) e utilitários de pivô. Só usa ../kit/* e three.
// Nada aqui desenha texto; toda variação aleatória vem de aleatorio(semente).
import { COR, tons, naPaleta } from '../kit/cor.js';
import { poligono, poligonos, circulo, elipse, grupo, empilhar, aplicar } from '../kit/forma.js';
import * as THREE from 'three';
import { recortar, brilho, listras, pontos, nuvem } from '../kit/detalhe.js';
import { aleatorio } from '../kit/aleatorio.js';
import { daPeca } from '../kit/camadas.js'; // separa o cenário (fundo, ambiente, chão) da peça

// ---------- paletas de anatomia (vivas; a sombra puxa para o roxo pela regra do kit) ----------
export const P = {
  osso: tons(naPaleta('#F6E7C4')), ossoSombra: tons(naPaleta('#D9BE86')), cartilagem: tons(naPaleta('#BDE8F4')), cavidade: tons(naPaleta('#1F1655')),
  coracao: COR.coral, coracaoVivo: COR.vermelho, coracaoClaro: tons(naPaleta('#FF8F7F')), gordura: tons(naPaleta('#FFC983')),
  arteria: COR.vermelho, veia: tons(naPaleta('#3F7BFF')), veiaEscura: tons(naPaleta('#2A55D8')),
  pulmao: COR.rosa, traqueia: tons(naPaleta('#A9D9FF')),
  figado: tons(naPaleta('#B24B34')), vesicula: COR.verde, pancreas: tons(naPaleta('#FFB93D')), estomago: tons(naPaleta('#FF8672')), esofago: tons(naPaleta('#F3A0A8')),
  delgado: tons(naPaleta('#FF8DA3')), grosso: tons(naPaleta('#FF9C47')), baco: tons(naPaleta('#9A5BE8')),
  cerebro: tons(naPaleta('#E48FE0')), rim: tons(naPaleta('#C93C5D')), urina: COR.amarelo,
  musculo: tons(naPaleta('#FF7B72')), musculoVivo: tons(naPaleta('#F2506A')), tendao: tons(naPaleta('#FFE3C2')),
  esmalte: tons(naPaleta('#EAF6FF')), dentina: tons(naPaleta('#FFE7A8')), polpa: tons(naPaleta('#FF6F8D')), gengiva: tons(naPaleta('#FF8CA5')), nervo: COR.amarelo,
};
export const BRANCO = tons(naPaleta('#FFFFFF'));

// ---------- tempo ----------
export const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const degrau = (a, b, x) => { const t = lim((x - a) / (b - a)); return t * t * (3 - 2 * t); }; // smoothstep
export const frac = (x) => x - Math.floor(x);
export const mix = (a, b, u) => a + (b - a) * u;

// ---------- curvas ----------
const cr = (p0, p1, p2, p3, t) => {
  const t2 = t * t, t3 = t2 * t;
  const f = (k) => 0.5 * (2 * p1[k] + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3);
  return [f(0), f(1)];
};
export function amostrar(pts, n = 8, fechado = false) {
  const N = pts.length, out = [];
  const g = (i) => (fechado ? pts[((i % N) + N) % N] : pts[Math.max(0, Math.min(N - 1, i))]);
  const segs = fechado ? N : N - 1;
  for (let i = 0; i < segs; i++) for (let k = 0; k < n; k++) out.push(cr(g(i - 1), g(i), g(i + 1), g(i + 2), k / n));
  if (!fechado) out.push(pts[N - 1]);
  return out;
}
export const espelhar = (pts) => pts.map(([x, y]) => [-x, y]);
export const mover = (pts, dx, dy) => pts.map(([x, y]) => [x + dx, y + dy]);
export const escalar = (pts, s, sy = s) => pts.map(([x, y]) => [x * s, y * sy]);
export const girar = (pts, graus, cx = 0, cy = 0) => {
  const a = (graus * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a);
  return pts.map(([x, y]) => [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c]);
};
export function comprimentos(pts) {
  const L = [0];
  for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return L;
}
export function pontoEm(pts, L, u) {
  const alvo = lim(u) * L[L.length - 1];
  let i = 1;
  while (i < L.length - 1 && L[i] < alvo) i++;
  const seg = L[i] - L[i - 1] || 1, k = (alvo - L[i - 1]) / seg;
  const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
  return { x: x0 + (x1 - x0) * k, y: y0 + (y1 - y0) * k, a: Math.atan2(y1 - y0, x1 - x0), i };
}
export function caixaDe(S) {
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, sx = 0, sy = 0;
  for (const [x, y] of S) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); sx += x; sy += y; }
  return { x0, x1, y0, y1, w: x1 - x0, h: y1 - y0, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, mx: sx / S.length, my: sy / S.length };
}
export function dentro(poly, x, y) {
  let d = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) d = !d;
  }
  return d;
}

// ---------- formas ----------
export function blob(pts, cor, o = {}) { return poligono(amostrar(pts, o.n || 8, true), cor, o); }
export function contorno(trechos, n = 8) {
  const out = [];
  trechos.forEach((t) => { const s = amostrar(t, n, false); out.push(...(out.length ? s.slice(1) : s)); });
  return out;
}
export const mancha = (trechos, cor, o = {}) => poligono(contorno(trechos, o.n || 8), cor, o);

// Contorno de um tubo de largura variável (pontas redondas, ou secas com ponta: 'seca'): é o polígono que tubo() e tubos() pintam.
function contornoTubo(pts, ws, o = {}) {
  const n = o.n || 8;
  const c = amostrar(pts, n, false);
  const W = typeof ws === 'number' ? () => ws : (i) => {
    const f = i / n, k = Math.min(Math.floor(f), ws.length - 2), u = f - k;
    return ws[k] * (1 - u) + ws[k + 1] * u;
  };
  const E = [], D = [], tang = [];
  for (let i = 0; i < c.length; i++) {
    const a = c[Math.max(0, i - 1)], b = c[Math.min(c.length - 1, i + 1)];
    let tx = b[0] - a[0], ty = b[1] - a[1];
    const l = Math.hypot(tx, ty) || 1;
    tx /= l; ty /= l;
    tang.push([tx, ty]);
    const w = W(i) / 2, nx = -ty, ny = tx;
    E.push([c[i][0] + nx * w, c[i][1] + ny * w]);
    D.push([c[i][0] - nx * w, c[i][1] - ny * w]);
  }
  const arcoFim = (i, s) => {
    const [tx, ty] = tang[i], r = W(i) / 2, nx = -ty * s, ny = tx * s, K = 6, arc = [];
    for (let k = 1; k < K; k++) { const a = (Math.PI * k) / K; arc.push([c[i][0] + r * (Math.cos(a) * nx + Math.sin(a) * tx * s), c[i][1] + r * (Math.cos(a) * ny + Math.sin(a) * ty * s)]); }
    return arc;
  };
  const poly = [...E];
  if (o.ponta !== 'seca') poly.push(...arcoFim(c.length - 1, 1));
  poly.push(...D.reverse());
  if (o.ponta !== 'seca') {
    const [tx, ty] = tang[0], r = W(0) / 2, nx = -ty, ny = tx, K = 6;
    for (let k = 1; k < K; k++) { const a = (Math.PI * k) / K; poly.push([c[0][0] + r * (-Math.cos(a) * nx - Math.sin(a) * tx), c[0][1] + r * (-Math.cos(a) * ny - Math.sin(a) * ty)]); }
  }
  return { poly, c };
}

// Tubo de largura variável (um único polígono, pontas redondas). ws: número ou lista (uma largura por ponto de controle).
export function tubo(pts, ws, cor, o = {}) {
  const { poly, c } = contornoTubo(pts, ws, o);
  const m = poligono(poly, cor, { grad: 'h', forca: 0.6, ...o });
  m.userData.centro = c;
  return m;
}

// Vários tubos numa malha só, em cor chapada (sulcos, folhas do cerebelo, fios): uma chamada de desenho em vez de uma por traço.
// ws: número, lista (uma largura por ponto) ou função (pts, i) => número ou lista.
export function tubos(lista, ws, cor, o = {}) {
  const polys = lista.filter((p) => p.length >= 2).map((pts, i) => contornoTubo(pts, typeof ws === 'function' ? ws(pts, i) : ws, o).poly);
  return poligonos(polys, cor, { grad: 'liso', ...o });
}

// Polígono inflado d para fora (d negativo: recuado para dentro), vértice a vértice pela normal: engrossa um traço fino da prancha,
// faz o endocárdio em volta de uma cavidade, recua um fundo para não virar contorno.
export function inflar(S, d) {
  let area = 0;
  for (let i = 0; i < S.length; i++) { const [x0, y0] = S[i], [x1, y1] = S[(i + 1) % S.length]; area += x0 * y1 - x1 * y0; }
  const s = area > 0 ? 1 : -1; // anti-horário: a normal de fora da aresta (dx, dy) é (dy, -dx)
  return S.map((p, i) => {
    const a = S[(i - 1 + S.length) % S.length], b = S[(i + 1) % S.length];
    const nx = (b[1] - a[1]) * s, ny = -(b[0] - a[0]) * s, l = Math.hypot(nx, ny) || 1;
    return [p[0] + (nx / l) * d, p[1] + (ny / l) * d];
  });
}

// Larguras que afinam nas duas pontas (uma por ponto de controle): traço desenhado à mão, que nasce e morre fino.
export const afinando = (k, w, ponta = 0.22) => Array.from({ length: k }, (_, i) => w * (ponta + (1 - ponta) * Math.pow(Math.sin((Math.PI * (i + 0.5)) / k), 0.6)));

// SULCOS (receita do órgão real: giros do cérebro, folhas do cerebelo, fissuras do pulmão). Cada traço vira uma VALA escura que
// afina nas pontas e, do lado oposto à luz, um LÁBIO claro: a parede do giro de lá, que recebe a luz (num sulco a luz bate na
// parede de longe; o fio de luz do lado de cá faria um relevo, não uma vala). Traço quase paralelo à luz não tem parede iluminada
// e fica sem lábio. Duas malhas no total (valas e lábios), quantos traços forem.
//   lista: traços (pontos densos, como os das pranchas). larg: largura máxima da vala. lab: largura do lábio em fração da vala.
export function sulcos(lista, cor, { larg = 0.03, lab = 0.55, luz = [-0.55, 0.85], n = 3, z = 0, op = 0.9, opLab = 0.75, corVala, corLab, nome = 'sulcos' } = {}) {
  const t = tons(cor);
  const ll = Math.hypot(luz[0], luz[1]) || 1, lx = luz[0] / ll, ly = luz[1] / ll;
  const valas = [], wsV = [], labios = [], wsL = [];
  for (const pts of lista) {
    if (pts.length < 2) continue;
    const k = pts.length, wV = afinando(k, larg);
    valas.push(pts); wsV.push(wV);
    const [x0, y0] = pts[0], [x1, y1] = pts[k - 1], corda = Math.hypot(x1 - x0, y1 - y0);
    if (corda < larg * 1.5) continue;
    // lado do lábio: a normal da corda que aponta para longe da luz; cada ponto usa a própria normal, virada para o mesmo lado
    let nx = -(y1 - y0) / corda, ny = (x1 - x0) / corda;
    const d = nx * lx + ny * ly;
    if (d > 0) { nx = -nx; ny = -ny; }
    const forca = Math.abs(d);
    if (forca < 0.3) continue;
    const wL = afinando(k, larg * lab * (0.5 + 0.5 * forca), 0.1);
    labios.push(pts.map(([x, y], i) => {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(k - 1, i + 1)], tl = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      let px = -(b[1] - a[1]) / tl, py = (b[0] - a[0]) / tl;
      if (px * nx + py * ny < 0) { px = -px; py = -py; }
      const off = 0.5 * wV[i] + 0.25 * wL[i]; // o lábio encosta na borda da vala e acompanha o afinar dela
      return [x + px * off, y + py * off];
    }));
    wsL.push(wL);
  }
  const g = grupo(nome);
  g.add(tubos(labios, (_, i) => wsL[i], tons(corLab || t.luz), { n, op: opLab, z }));
  g.add(tubos(valas, (_, i) => wsV[i], tons(corVala || t.sombra), { n, op, z: z + 0.0002 }));
  return g;
}

// Peças recortadas (stencil) são desenhadas só dentro da silhueta, mas o enquadramento da folha (Box3.setFromObject) conta a caixa
// delas inteira (listras e pontilhado passam longe da silhueta). Como elas SÃO internas, zeramos a caixa delas.
export function semCaixa(obj) {
  obj.traverse((o) => { if (o.geometry) o.geometry.boundingBox = new THREE.Box3(); });
  return obj;
}
// pontos() e nuvem() NÃO recortados: a caixa deles é a de um círculo de raio 1 no kit; aqui ela passa a ser a área real.
const caixaReal = (m, w, h, r) => { m.geometry.boundingBox = new THREE.Box3(new THREE.Vector3(-w / 2 - r, -h / 2 - r, -0.01), new THREE.Vector3(w / 2 + r, h / 2 + r, 0.01)); return m; };
export const nuvemT = (n, sem, cor, o = {}) => caixaReal(nuvem(n, sem, cor, o), o.w ?? 2, o.h ?? 1, o.rMax ?? 0.32);
export const pontosT = (n, sem, cores, o = {}) => caixaReal(pontos(n, sem, cores, o), o.w ?? 1, o.h ?? 1, o.rMax ?? 0.04);

// Pílula (retângulo de cantos redondos como mancha), ancorada no centro: vértebras, dentes, músculos pequenos.
export function pilula(w, h, cor, o = {}) {
  const r = (Math.min(w, h) / 2) * (o.redondo ?? 0.9), x = w / 2, y = h / 2;
  const pts = [[-x + r, -y], [x - r, -y], [x, -y + r], [x, y - r], [x - r, y], [-x + r, y], [-x, y - r], [-x, -y + r]];
  return poligono(amostrar(pts, 3, true), cor, o);
}

// Modo leve: quando ligado, vol() dispensa veias, pontilhado e filhos opcionais (texturas): é o que os órgãos usam quando entram
// numa composição grande (órgãos no corpo, circulatório), para ficar perto do teto de malhas. leve(() => criar...) liga e desliga.
export const LEVE = { on: false };
export function leve(fn) { const a = LEVE.on; LEVE.on = true; try { return fn(); } finally { LEVE.on = a; } }

// ---------- VOLUME de órgão: 3 tons, luz de borda, especular úmido, veias, pontilhado; tudo recortado pela silhueta ----------
// pts: contorno (Catmull fechado). Devolve um Group (userData.S = contorno amostrado, userData.caixa, userData.dentro(x,y)).
//   luz: direção de onde a luz vem (padrão: alto e à esquerda). filhos: lista (ou função (S, caixa, R) => lista) de peças recortadas.
//   espec: lista de [x, y, raio, rot] de brilhos úmidos (padrão: um, no lado da luz). veias: nº de árvores de veias.
export function vol(pts, cor, { luz = [-0.55, 0.85], n = 8, forca = 0.6, rim = true, espec, veias = 0, pontilhado = 0, semente = 1, filhos = [], z = 0, op = 1, passo = 0.05, manter = false } = {}) {
  if (LEVE.on) { veias = 0; pontilhado = 0; if (!manter) filhos = []; if (espec && espec.length > 1) espec = [espec[0]]; }
  const R = aleatorio(semente), t = tons(cor);
  const S = amostrar(pts, n, true), b = caixaDe(S), tam = Math.max(b.w, b.h);
  const ll = Math.hypot(luz[0], luz[1]) || 1, lx = luz[0] / ll, ly = luz[1] / ll;
  const base = poligono(S, tons(t.sombra), { grad: 'liso', op });
  const corpo = poligono(mover(S, lx * passo * tam, ly * passo * tam), cor, { grad: 'd', forca, z: 0.001, op });
  const cx = b.mx + lx * 0.12 * tam, cy = b.my + ly * 0.12 * tam;
  const meio = poligono(S.map(([x, y]) => [cx + (x - b.mx) * 0.55, cy + (y - b.my) * 0.55]), tons(t.luz), { grad: 'd', forca: 0.3, op: 0.45 * op, z: 0.002 });
  const ch = [corpo, meio];
  // faixa de luz junto à borda iluminada: o trecho contínuo mais longo do contorno voltado para a luz
  if (rim) {
    const lit = S.map(([x, y]) => { const dx = x - b.mx, dy = y - b.my, l = Math.hypot(dx, dy) || 1; return (dx * lx + dy * ly) / l > 0.3; });
    let best = [0, 0], i0 = -1, len = 0;
    for (let i = 0; i < 2 * S.length; i++) {
      if (lit[i % S.length]) { if (i0 < 0) i0 = i; len = i - i0 + 1; if (len > best[1] && len < S.length) best = [i0, len]; } else i0 = -1;
    }
    if (best[1] >= 4) {
      const run = [];
      for (let k = 0; k < best[1]; k++) { const [x, y] = S[(best[0] + k) % S.length]; run.push([b.mx + (x - b.mx) * 0.955, b.my + (y - b.my) * 0.955]); }
      const w = 0.03 * tam;
      ch.push(tubo(run, run.map((_, i) => w * (0.25 + 0.75 * Math.sqrt(Math.sin((Math.PI * (i + 0.5)) / run.length)))), tons(t.luz), { n: 1, grad: 'liso', op: 0.9 * op, z: 0.004 }));
    }
  }
  // brilho especular úmido (elipse inclinada + ponto) e um reflexo menor no lado oposto
  const esp = espec || [(() => {
    for (const d of [0.2, 0.14, 0.08, 0.03]) { const x = b.mx + lx * d * tam, y = b.my + ly * d * tam; if (dentro(S, x, y)) return [x, y, 0.06 * tam, 35]; }
    return [b.mx, b.my, 0.04 * tam, 35];
  })()];
  esp.forEach(([x, y, r, rot = 35]) => { const e = brilho(r, { x, y, rot }); e.position.z = 0.006; ch.push(e); });
  if (veias) {
    const g = grupo('veias');
    for (let k = 0; k < veias; k++) {
      let idx = R.inteiro(0, S.length - 1), tries = 0;
      const [sx, sy] = S[idx];
      const dx = b.mx - sx, dy = b.my - sy, l = Math.hypot(dx, dy) || 1;
      let dir = (Math.atan2(dy, dx) * 180) / Math.PI;
      const ramos = ramificar(R, { x: sx + (dx / l) * 0.02 * tam, y: sy + (dy / l) * 0.02 * tam, dir, len: 0.2 * tam, w: 0.012 * tam }, 2, { ang: 34, enc: 0.68, larg: 0.62, jit: 14 });
      ramos.forEach((r) => {
        if (!dentro(S, r.pts[2][0], r.pts[2][1])) return;
        g.add(tubo(r.pts, r.w * 2.2, tons(t.sombra), { grad: 'liso', op: 0.5, n: 4, ponta: 'seca', z: 0.003 }));
        g.add(tubo(r.pts.map(([x, y]) => [x - lx * r.w * 0.7, y - ly * r.w * 0.7]), r.w * 0.8, tons(t.luz), { grad: 'liso', op: 0.5, n: 4, ponta: 'seca', z: 0.0031 }));
      });
    }
    ch.push(g);
  }
  if (pontilhado) ch.push(daPeca(pontos(pontilhado, semente + 7, [t.luz, BRANCO.base, t.sombra], { w: b.w, h: b.h, x: b.cx, y: b.cy, rMin: 0.004 * tam, rMax: 0.011 * tam, op: 0.3, z: 0.007 }))); // textura recortada dentro do volume: é da peça (daPeca segue o órgão)
  const extra = typeof filhos === 'function' ? filhos(S, b, R) : filhos;
  extra.forEach((f, i) => { f.position.z += 0.008 + i * 0.0004; ch.push(f.userData.elementoSolto ? daPeca(f) : f); }); // idem para o pontilhado passado em filhos
  ch.forEach(semCaixa);
  const g = recortar(base, ch);
  aplicar(g, { z });
  g.userData.S = S; g.userData.caixa = b; g.userData.dentro = (x, y) => dentro(S, x, y);
  return g;
}

// Tubo/osso/membro com volume de 3 tons: base escura, corpo deslocado para a luz, faixa de luz na borda e brilho.
// ponta: 'seca' corta as duas pontas retas (emenda escondida, ou vaso que termina num corte aberto: ver vasoCortado).
export function volTubo(pts, ws, cor, { luz = -1, z = 0, n = 8, esp = true, op = 1, ponta } = {}) {
  const t = tons(cor), wmax = typeof ws === 'number' ? ws : Math.max(...ws);
  const base = tubo(pts, ws, tons(t.sombra), { grad: 'liso', n, op, ponta });
  const sh = (k) => pts.map(([x, y]) => [x + luz * k * wmax, y]);
  const wsx = (f) => (typeof ws === 'number' ? ws * f : ws.map((w) => w * f));
  const corpo = tubo(sh(0.09), wsx(0.9), cor, { grad: 'h', forca: 0.5, n, z: 0.001, op, ponta });
  const faixa = tubo(sh(0.25), wsx(0.18), tons(t.luz), { grad: 'liso', n, z: 0.002, op: 0.85 * op, ponta: 'seca' });
  const filhos = [corpo, faixa];
  if (esp && wmax > 0.0001) {
    const c = base.userData.centro, k = Math.floor(c.length * 0.32);
    const e = brilho(wmax * 0.2, { x: c[k][0] + luz * wmax * 0.2, y: c[k][1], rot: 80 }); e.position.z = 0.004;
    filhos.push(e);
  }
  filhos.forEach(semCaixa);
  const g = recortar(base, filhos);
  g.userData.centro = base.userData.centro;
  return aplicar(g, { z });
}

// VASO QUE AFINA E TERMINA EM CORTE ABERTO (receita das pranchas de anatomia: aorta, cavas, artérias): um tubo com volume cuja
// largura segue `ws` (afinando para a ponta) e, na ponta cortada, o corte visto de frente: um anel da parede (claro) com o LÚMEN
// escuro dentro, achatado em elipse perpendicular ao eixo. Nada de tubo comprido com ponta redonda (lia como bexiga de salsicha).
//   corte: 'fim' (padrão), 'inicio' ou 'ambos'. Devolve um grupo; userData.pontas = [{x, y, w}] das pontas cortadas.
export function vasoCortado(pts, ws, cor, { corte = 'fim', luz = -1, z = 0, n = 8, achata = 0.32, corLumen } = {}) {
  const t = tons(cor), W = (i) => (typeof ws === 'number' ? ws : ws[i]);
  const tuboV = volTubo(pts, ws, cor, { luz, n, ponta: 'seca' });
  const g = grupo('vaso', [tuboV]);
  const pontas = [];
  const fazCorte = (i, j) => { // i: a ponta, j: o vizinho (dá a direção do eixo)
    const [x, y] = pts[i], [px, py] = pts[j], a = Math.atan2(y - py, x - px), w = W(i);
    const rot = (a * 180) / Math.PI + 90; // o eixo maior da elipse fica perpendicular ao vaso
    const parede = elipse(w / 2, (w / 2) * achata, tons(t.luz), { x, y, rot, grad: 'liso', z: 0.004 });
    const borda = elipse(w / 2, (w / 2) * achata, tons(t.sombra), { x: x + Math.cos(a) * w * 0.02, y: y + Math.sin(a) * w * 0.02, rot, grad: 'liso', z: 0.0035 });
    const lumen = elipse(w * 0.34, w * 0.34 * achata, tons(corLumen || tons(t.sombra).sombra), { x: x - Math.cos(a) * w * 0.015, y: y - Math.sin(a) * w * 0.015, rot, grad: 'liso', z: 0.0045 });
    g.add(borda, parede, lumen);
    pontas.push({ x, y, w });
  };
  if (corte === 'fim' || corte === 'ambos') fazCorte(pts.length - 1, pts.length - 2);
  if (corte === 'inicio' || corte === 'ambos') fazCorte(0, 1);
  g.userData.pontas = pontas;
  return aplicar(g, { z });
}

// LÓBULOS (receita do tecido real: pulmão, e depois fígado e glândulas): manchas poligonais irregulares numa colmeia torta, cada uma
// separada da vizinha por uma fresta na cor de baixo (é a fresta que desenha a rede de septos); algumas mais claras, outras mais
// escuras. Duas malhas no total. Use como filhos de vol(): (S, b, R) => lobulos(S, b, R, cor).
//   tam: largura de um lóbulo (unidades da peça); folga: fração que vira fresta; opClaro/opEscuro: força das manchas.
export function lobulos(S, b, R, cor, { tam = 0.13, folga = 0.16, opClaro = 0.2, opEscuro = 0.14, z = 0 } = {}) {
  const t = tons(cor), claros = [], escuros = [];
  const dy = tam * 0.866;
  for (let j = 0, y = b.y0 - dy; y < b.y1 + dy; j++, y += dy) {
    for (let x = b.x0 - tam + (j % 2 ? tam / 2 : 0); x < b.x1 + tam; x += tam) {
      const cx = x + R.faixa(-0.2, 0.2) * tam, cy = y + R.faixa(-0.2, 0.2) * tam;
      if (!dentro(S, cx, cy)) continue;
      const r = (tam / Math.sqrt(3)) * (1 - folga), giro = R.faixa(0, Math.PI / 3), pts = [];
      for (let k = 0; k < 6; k++) { const a = giro + (k * Math.PI) / 3, rr = r * R.faixa(0.78, 1.12); pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); }
      const u = R.faixa(0, 1);
      if (u < 0.5) claros.push(pts); else if (u < 0.78) escuros.push(pts);
    }
  }
  return [poligonos(claros, tons(t.luz), { grad: 'liso', op: opClaro, z }), poligonos(escuros, tons(t.sombra), { grad: 'liso', op: opEscuro, z: z + 0.0002 })];
}

// grupo que escala/gira em torno de (cx, cy) (pivô): mexa no grupo devolvido
export function ancora(cx, cy, filhos, nome = 'pivo') {
  const interno = grupo('i', filhos);
  interno.position.set(-cx, -cy, 0);
  const g = grupo(nome);
  g.position.set(cx, cy, 0);
  g.add(interno);
  return g;
}

// Árvore de ramos (brônquios, vasos, veias): cada ramo é { pts[3], w, p }
export function ramificar(R, raiz, prof, opc) {
  const { ang = 28, enc = 0.72, larg = 0.7, passo = 1, jit = 12 } = opc;
  const ramos = [];
  const rec = (x, y, dir, len, w, p) => {
    const d = dir + R.faixa(-jit, jit) * 0.4, rd = (d * Math.PI) / 180;
    const mx = x + Math.cos(rd) * len * 0.5 * passo, my = y + Math.sin(rd) * len * 0.5 * passo;
    const ex = x + Math.cos(rd) * len * passo, ey = y + Math.sin(rd) * len * passo;
    ramos.push({ pts: [[x, y], [mx + R.faixa(-0.05, 0.05) * len, my + R.faixa(-0.05, 0.05) * len], [ex, ey]], w, p });
    if (p <= 0) return;
    rec(ex, ey, d + R.faixa(ang * 0.5, ang), len * enc, w * larg, p - 1);
    rec(ex, ey, d - R.faixa(ang * 0.5, ang), len * enc, w * larg, p - 1);
  };
  rec(raiz.x, raiz.y, raiz.dir, raiz.len, raiz.w, prof);
  return ramos;
}

// Gordura em volta de um contorno: bolinhas (círculos) em 3 tons que acompanham a borda, de cima (claro) para baixo (escuro).
export function gorduraContorno(pts, cx, cy, { n = 22, r = 0.4, fora = 0.25, semente = 1, cor = P.gordura, z = -0.04 } = {}) {
  const R = aleatorio(semente), S = amostrar(pts, 6, true), t = tons(cor), g = grupo('gordura');
  const escala = [t.luz, t.base, t.sombra];
  const itens = [];
  for (let i = 0; i < n; i++) {
    const [x, y] = S[Math.floor((i / n) * S.length)], dx = x - cx, dy = y - cy, l = Math.hypot(dx, dy) || 1;
    itens.push([x + (dx / l) * fora * R.faixa(0.6, 1.4), y + (dy / l) * fora * R.faixa(0.6, 1.4), r * R.faixa(0.7, 1.25)]);
  }
  itens.sort((a, b) => b[1] - a[1]);
  itens.forEach(([x, y, rr], i) => g.add(circulo(rr, tons(escala[Math.min(2, Math.floor((i / itens.length) * 3))]), { x, y, z: z + i * 0.0003, grad: 'd', forca: 0.5 })));
  return g;
}

// Pilha de peças que se revelam por trechos (linha que se desenha): cada trecho tem um limiar; use revelar(t) com 0..1.
export function linhaQueSeDesenha(pts, larg, cor, { partes = 12, z = 0, op = 1, grad = 'liso' } = {}) {
  const c = pts.length > 40 ? pts : amostrar(pts, 6, false);
  const g = grupo('linha');
  const por = Math.max(2, Math.ceil((c.length - 1) / partes)), seg = [];
  for (let i = 0; i < c.length - 1; i += por) {
    const trecho = c.slice(i, Math.min(c.length, i + por + 1));
    if (trecho.length < 2) continue;
    const m = tubo(trecho, larg, cor, { n: 1, grad, z, op });
    m.userData.ini = i / (c.length - 1);
    m.userData.fim = Math.min(c.length - 1, i + por) / (c.length - 1);
    g.add(m); seg.push(m);
  }
  // u: fração desenhada (0..1) da cabeça; cauda: fração visível atrás da cabeça (1 = tudo desde o começo)
  g.userData.revelar = (u, cauda = 1) => seg.forEach((m) => {
    const vis = m.userData.ini < u && m.userData.fim > u - cauda;
    m.visible = vis;
  });
  g.userData.revelar(0);
  return g;
}

export const aleatorioDe = aleatorio;
export { recortar, brilho, listras, pontos, nuvem, COR, tons, circulo, elipse, poligono, grupo, empilhar, aplicar };
