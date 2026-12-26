// Apoio da família `carros` (v2): peças e receitas repetidas por todos os veículos em vista lateral.
// Escala: 1 unidade = 1 metro. Origem no centro entre as rodas, rodas tocando y = 0, olhando para +x.
//
// RECEITAS DO KIT USADAS AQUI: R1 volume de 3 tons (lataria recortada por stencil), R2 recorte por máscara,
// R3 brilho especular (pneus, aros, faróis), R5 arco de luz, R6 halo suave e em anéis (faróis, lanternas, sirenes), R12 vidro
// translúcido com listras de reflexo recortadas (e os ocupantes aparecem atrás), R16 sombra de chão que acompanha a carroceria.
//
// ANIMAÇÃO (kit/anim.js). Plano comum a todo veículo, em camadas separáveis:
//   sombra   ......... elipses no chão; encolhem e alargam com a oscilação da carroceria
//   rodas    ......... 1 pivô por roda (sobe no solavanco, cada eixo com atraso) + aro que gira (pneu, brilho e pinça ficam parados)
//   chassi   ......... pivô na origem: a carroceria inteira sobe/desce (heave) e cabeceia (pitch) por mola ao passar no solavanco;
//                      o solavanco chega primeiro ao eixo da frente e depois ao de trás (atraso = distância entre eixos / velocidade)
//   ocupantes ........ seguem a carroceria com atraso e passam do ponto (a cabeça balança)
//   antena ........... cadeia de 3 segmentos, cada um atrasado mais que o anterior
//   luzes ............ halos que respiram (respirar/vaiEVolta), piscas e sirenes com transição suave (opacidade), nunca liga/desliga seco
//   fumaça ........... 3 baforadas escalonadas que sobem, crescem e somem (ciclo fechado de 1,3 s)
// Todo loop tem período fechado (solavanco a cada 2,2 s). animar(t) é pura: só position, rotation, scale, visible, opacity.
//
// Tudo segue ../CONTRATO.md: sem contorno, sem texto, cor só por COR/tons, aleatório só por aleatorio().
import { COR, PELE, CABELO, tons, mistura, naPaleta } from '../kit/cor.js';
import { circulo, elipse, retangulo, anel, poligono, traco, grupo, pivo, empilhar, halo } from '../kit/forma.js';
import { recortar, arco, brilho, haloEmAneis } from '../kit/detalhe.js';
import { ease, mola, ciclo, vaiEVolta, respirar } from '../kit/anim.js';
import { aleatorio } from '../kit/aleatorio.js';
import { daPeca } from '../kit/camadas.js'; // brilho de farol, lanterna, pisca e sirene e a fumaça são da peça (daPeca: seguem o veículo)

export const VIDRO = tons(naPaleta('#8FDDFF')); // vidro azul-claro
const TAU = Math.PI * 2;
const T = (h) => tons(h);
const BR = COR.branco;
const rad = (g) => (g * Math.PI) / 180;
const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

// ---------- geometria ----------

// Cantos arredondados: cada ponto pode trazer o seu raio ([x, y, r]); sem raio vale rPad.
export function suavizar(pts, rPad = 0.08, n = 5) {
  const out = [], N = pts.length;
  for (let i = 0; i < N; i++) {
    const [x0, y0] = pts[(i - 1 + N) % N], [x1, y1, rr] = pts[i], [x2, y2] = pts[(i + 1) % N];
    const r = rr ?? rPad, d1 = Math.hypot(x0 - x1, y0 - y1), d2 = Math.hypot(x2 - x1, y2 - y1);
    const c = Math.min(r, d1 / 2, d2 / 2);
    if (c < 1e-4) { out.push([x1, y1]); continue; }
    const ax = x1 + ((x0 - x1) / d1) * c, ay = y1 + ((y0 - y1) / d1) * c;
    const bx = x1 + ((x2 - x1) / d2) * c, by = y1 + ((y2 - y1) / d2) * c;
    for (let k = 0; k <= n; k++) {
      const u = k / n, a = (1 - u) * (1 - u), b = 2 * u * (1 - u), e = u * u;
      out.push([a * ax + b * x1 + e * bx, a * ay + b * y1 + e * by]);
    }
  }
  return out;
}

// Parte de um círculo que fica ACIMA da linha y0 (caixa de roda).
export function arcoAcima(cx, cy, r, y0, n = 20) {
  const dy = y0 - cy;
  if (Math.abs(dy) >= r) return null;
  const a0 = Math.asin(dy / r), pts = [];
  for (let i = 0; i <= n; i++) {
    const a = a0 + ((Math.PI - 2 * a0) * i) / n;
    pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
  }
  return pts;
}

export const caixa = (pts) => {
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) };
};
const centroDe = (pts) => { const b = caixa(pts); return [(b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2]; };
const escalar = (pts, c, k) => pts.map(([x, y]) => [c[0] + (x - c[0]) * k, c[1] + (y - c[1]) * k]);
export function dentroPoly([px, py], poly) {
  let d = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if (yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) d = !d;
  }
  return d;
}

// Setor de círculo (pizza) com o vértice na origem (a `fatia` do kit sai como segmento, ver relatório).
export function setor(r, a0, a1, cor, o = {}, n = 10) {
  const pts = [[0, 0]];
  for (let i = 0; i <= n; i++) { const a = rad(a0 + ((a1 - a0) * i) / n); pts.push([r * Math.cos(a), r * Math.sin(a)]); }
  return poligono(pts, cor, o);
}

// Faixa de arco (parte de um anel entre a0 e a1 graus).
export function faixaArco(cx, cy, r0, r1, a0, a1, cor, o = {}, n = 14) {
  const ext = [], int = [];
  for (let i = 0; i <= n; i++) {
    const a = rad(a0 + ((a1 - a0) * i) / n);
    ext.push([cx + r1 * Math.cos(a), cy + r1 * Math.sin(a)]);
    int.push([cx + r0 * Math.cos(a), cy + r0 * Math.sin(a)]);
  }
  return poligono([...ext, ...int.reverse()], cor, o);
}

// Duas hastes articuladas (perna, braço): dado o apoio H e a ponta F, acha o joelho K (dobrado para +x).
// Devolve ângulos para pivôs cujas hastes apontam para baixo em repouso.
export function dobra2(hx, hy, fx, fy, a, b) {
  let d = Math.hypot(fx - hx, fy - hy);
  d = Math.min(Math.max(d, Math.abs(a - b) + 1e-3), a + b - 1e-3);
  const base = Math.atan2(fy - hy, fx - hx), al = Math.acos((a * a + d * d - b * b) / (2 * a * d));
  let kx = hx + a * Math.cos(base + al), ky = hy + a * Math.sin(base + al);
  const kx2 = hx + a * Math.cos(base - al), ky2 = hy + a * Math.sin(base - al);
  if (kx2 > kx) { kx = kx2; ky = ky2; }
  const a1 = Math.atan2(kx - hx, -(ky - hy)), a2 = Math.atan2(hx + d * Math.cos(base) - kx, -(hy + d * Math.sin(base) - ky));
  return { a1, a2: a2 - a1, kx, ky };
}

// Forma com volume (R1): base na cor de sombra e, por cima, a mesma silhueta deslocada para a luz na cor cheia (crescente de sombra do lado
// oposto) e uma mancha de luz; tudo preso à silhueta (recortar). Serve para qualquer polígono (tanque, capacete, carenagem).
export function solido(pts, cor, { dx = -0.025, dy = 0.025, luz = true } = {}) {
  const t = tons(cor), mover = (p, ax, ay) => p.map(([x, y]) => [x + ax, y + ay]);
  const filhos = [poligono(mover(pts, dx, dy), cor, { grad: 'v', forca: 0.45, z: 0.001 })];
  if (luz) filhos.push(poligono(mover(escalar(pts, centroDe(pts), 0.55), dx * 1.8, dy * 1.8), T(t.luz), { grad: 'liso', op: 0.42, z: 0.002 }));
  return recortar(poligono(pts, T(t.sombra), { grad: 'liso' }), filhos);
}
export { centroDe, escalar };

// Caixa grande com volume (baú de caminhão, painéis): faixa de luz fina na borda esquerda e no topo, sombra no pé e na borda direita.
// O `volume()` do kit proporciona as faixas pela largura e sai pesado em caixas de 6 m; aqui as faixas têm largura fixa.
export function caixaVol(w, h, cor, { raio = 0.1, x = 0, y = 0, ...o } = {}) {
  const t = tons(cor), bw = Math.min(0.16, w * 0.06);
  const base = retangulo(w, h, cor, { raio, grad: 'v', forca: 0.35 });
  const g = recortar(base, [
    retangulo(w, Math.min(0.5, h * 0.22), T(t.sombra), { y: -h / 2 + Math.min(0.5, h * 0.22) / 2, grad: 'v', op: 0.7, z: 0.001 }),
    retangulo(bw, h, T(t.sombra), { x: w / 2 - bw / 2, grad: 'liso', op: 0.75, z: 0.002 }),
    retangulo(bw, h * 0.9, T(t.luz), { x: -w / 2 + bw * 1.1, y: h * 0.02, raio: bw / 2, grad: 'liso', op: 0.9, z: 0.003 }),
    retangulo(w * 0.94, 0.05, T(t.luz), { y: h / 2 - 0.1, raio: 0.025, grad: 'liso', op: 0.8, z: 0.003 }),
  ]);
  g.position.set(x, y, o.z || 0);
  return g;
}

// ---------- opacidade animável ----------
// Clona os materiais (os do kit são compartilhados) e liga `transparent`, para a opacidade poder mudar por quadro.
export function animavel(obj) {
  obj.traverse((o) => { if (o.isMesh) { o.material = o.material.clone(); o.material.transparent = true; o.userData.op0 = o.material.opacity; } });
  return obj;
}
export function opac(obj, k) {
  const kk = lim(k);
  obj.traverse((o) => { if (o.isMesh && o.userData.op0 != null) o.material.opacity = o.userData.op0 * kk; });
  obj.visible = kk > 0.004;
}
export const noTopo = (h) => { h.renderOrder = 9000; return h; }; // halos aditivos por último (depois dos recortes translúcidos)
const halosOrdem = (g) => { g.traverse((o) => { o.renderOrder = 8990; }); return g; };

// ---------- solavanco e suspensão ----------
// Um solavanco por ciclo P. Cada roda sobe num pulso suave, com atraso proporcional à distância ao eixo da frente; a carroceria
// responde por mola (passa do ponto e assenta) à média dos eixos, e cabeceia pela diferença: ação sobreposta entre rodas e chassi.
export function suspensao(par) {
  const { P = 2.2, t0 = 0.12, w = 0.18, freq = 9, amort = 4.6, vRef = 6, xFrente = 1, xTras = -1 } = par;
  const pulso = (tt) => { const c = ciclo(tt, P) * P, u = (c - t0) / w; return u > 0 && u < 1 ? Math.pow(Math.sin(Math.PI * u), 2) : 0; };
  const resp = (tt) => { const c = ciclo(tt, P) * P; let s = 0; for (const k of [0, 1]) s += mola(c + k * P - t0, { freq, amort }) - mola(c + k * P - t0 - w, { freq, amort }); return s; };
  const vv = Math.max(vRef, 3), dTot = (xFrente - xTras) / vv;
  return {
    hop: (t, x) => pulso(t - (xFrente - x) / vv),
    heave: (t) => (resp(t) + resp(t - dTot)) / 2,
    pitch: (t) => resp(t) - resp(t - dTot), // positivo: nariz sobe
    dTot,
  };
}

// ---------- roda ----------
// Pneu com ombro de luz e crescente de sombra (parados), 18 blocos de banda que giram, flanco, janelas escuras entre os raios com
// disco de freio e pinça (parados, por trás), raios com 3 tons que giram, cubo com 5 parafusos, válvula amarela (quebra a simetria)
// e brilhos especulares que NÃO giram (o reflexo fica no lugar enquanto o aro gira: é o que faz o giro parecer suave).
// Devolve { g, aro, R, girar(t, v) }: v em m/s, rola para +x (giro horário).
export function roda(R, { x = 0, raios = 5, lod = 'alto', cor = BR, pinca = COR.vermelho } = {}) {
  const g = pivo(x, R), aro = pivo(0, 0, [], { z: 0.012 }), alto = lod !== 'baixo';
  const pneu = recortar(circulo(R, COR.grafite, { grad: 'r', forca: 0.55 }), [
    faixaArco(0, 0, R * 0.86, R * 1.0, 98, 168, T(COR.grafite.luz), { grad: 'liso', op: 0.8, z: 0.001 }),
    faixaArco(0, 0, R * 0.86, R * 1.0, 285, 345, T(COR.tinta.base), { grad: 'liso', op: 0.7, z: 0.001 }),
  ]);
  const base = [pneu];
  if (alto) base.push(anel(R * 0.7, R * 0.8, T(COR.grafite.luz), { grad: 'liso', op: 0.75 }));
  base.push(circulo(R * 0.64, T(COR.tinta.base), { grad: 'liso' }));
  if (alto) {
    base.push(anel(R * 0.2, R * 0.5, T(COR.cinza.base), { grad: 'r', forca: 0.4 }), anel(R * 0.46, R * 0.5, T(COR.cinza.luz), { grad: 'liso', op: 0.7 }));
    base.push(faixaArco(0, 0, R * 0.34, R * 0.55, 20, 70, pinca, { grad: 'v' }));
  }
  const passo = 360 / raios, pecas = [];
  if (alto) {
    for (let i = 0; i < 18; i++) {
      const a = rad(i * 20);
      pecas.push(retangulo(R * 0.11, R * 0.06, T(COR.tinta.base), { x: Math.cos(a) * R * 0.915, y: Math.sin(a) * R * 0.915, rot: i * 20, grad: 'liso', op: 0.85 }));
    }
  }
  const raio = (i) => {
    const a = rad(i * passo + 90), c = Math.cos(a), s = Math.sin(a);
    const Pt = (r, w) => [r * c - w * s, r * s + w * c];
    return [poligono([Pt(R * 0.13, -R * 0.11), Pt(R * 0.6, -R * 0.2), Pt(R * 0.6, R * 0.2), Pt(R * 0.13, R * 0.11)], cor, { grad: 'liso' }),
      poligono([Pt(R * 0.15, -R * 0.11), Pt(R * 0.6, -R * 0.2), Pt(R * 0.6, -R * 0.1), Pt(R * 0.17, -R * 0.045)], T(cor.luz), { grad: 'liso', op: 0.9 }),
      poligono([Pt(R * 0.15, R * 0.11), Pt(R * 0.6, R * 0.2), Pt(R * 0.6, R * 0.1), Pt(R * 0.17, R * 0.045)], T(mistura(cor.base, COR.cinza.base, 0.4)), { grad: 'liso', op: 0.85 })];
  };
  for (let i = 0; i < raios; i++) pecas.push(...(alto ? raio(i) : [raio(i)[0]]));
  pecas.push(anel(R * 0.56, R * 0.67, cor, { grad: 'r', forca: 0.4 }), circulo(R * 0.17, cor, { grad: 'r', forca: 0.55 }));
  if (alto) {
    for (let i = 0; i < 5; i++) { const a = rad(i * 72 + 18); pecas.push(circulo(R * 0.024, T(COR.cinza.sombra), { x: Math.cos(a) * R * 0.1, y: Math.sin(a) * R * 0.1, grad: 'liso' })); }
    pecas.push(circulo(R * 0.05, T(COR.cinza.base), { grad: 'r' }), circulo(R * 0.055, COR.amarelo, { x: R * 0.6, y: 0, grad: 'liso' }));
  } else pecas.push(circulo(R * 0.05, COR.amarelo, { x: R * 0.6, y: 0, grad: 'liso' }));
  empilhar(aro, pecas, 0.0008);
  const topo = [];
  if (alto) topo.push(faixaArco(0, 0, R * 0.5, R * 0.62, 108, 160, BR, { grad: 'liso', op: 0.5, z: 0.15 }), brilho(R * 0.07, { x: -R * 0.36, y: R * 0.42, rot: 38, op: 0.8, z: 0.15 }), faixaArco(0, 0, R * 0.9, R * 0.97, 112, 152, BR, { grad: 'liso', op: 0.3, z: 0.15 }));
  empilhar(g, [...base, aro, ...topo], 0.003);
  const fase = x * 3.1;
  return { g, aro, R, girar: (t, v) => { aro.rotation.z = -(v / R) * (t + 0.035 * Math.sin(TAU * 0.4 * t + fase)); } };
}

// ---------- vidro com reflexo recortado e ocupantes ----------
// R12: painel azul-claro com duas listras diagonais de reflexo presas à silhueta do vidro (recortar) e, por trás, o que há dentro.
export function vidro(pts, { cor, filhos = [], alto = true, ang = 24 } = {}) {
  const lapidado = suavizar(pts, 0.05, 4), c = centroDe(pts), b = caixa(pts), w = b.x1 - b.x0, h = b.y1 - b.y0;
  const kids = [retangulo(w * 1.3, h * 0.3, T(COR.azul.base), { x: c[0], y: b.y1 - h * 0.12, grad: 'v', op: 0.4, z: 0.001 }), ...filhos];
  if (alto) {
    kids.push(retangulo(w * 0.13, h * 2.4, BR, { x: c[0] - w * 0.1, y: c[1], rot: -ang, grad: 'liso', op: 0.4, z: 0.02 }),
      retangulo(w * 0.045, h * 2.4, BR, { x: c[0] + w * 0.07, y: c[1], rot: -ang, grad: 'liso', op: 0.3, z: 0.021 }));
  }
  const g = grupo('vidro');
  g.add(poligono(escalar(lapidado, c, 1 + Math.min(0.1, 0.05 / Math.max(h, 0.2) + 0.03)), T(cor.sombra), { grad: 'v', forca: 0.4 }));
  kids.forEach((k) => { k.position.z += 0.004; });
  g.add(recortar(poligono(lapidado, VIDRO, { grad: 'd', forca: 0.7, z: 0.004 }), kids));
  return g;
}

// Ocupante em silhueta atrás do vidro (escurecido): ombros, pescoço, cabeça e cabelo. Pivô nos ombros: balança com atraso.
export function ocupante(x, y, { tam = 1, pele = 'dourada', cabelo = 'preto', camisa = 'anil' } = {}) {
  tam *= 1.25; // v5: ocupantes maiores, com a cabeça na mesma proporção grande das pessoas da cena (a cabeça real, 0,18 m, ficava pequena demais ao lado delas)
  const dim = (c) => tons(mistura(c.base, COR.anil.sombra, 0.5));
  const g = pivo(x, y);
  g.add(retangulo(0.27 * tam, 0.19 * tam, dim(COR[camisa]), { y: -0.02 * tam, raio: 0.08 * tam, grad: 'v' }));
  g.add(retangulo(0.06 * tam, 0.08 * tam, dim(PELE[pele]), { y: 0.1 * tam, grad: 'liso', z: 0.001 }));
  g.add(circulo(0.115 * tam, dim(PELE[pele]), { y: 0.2 * tam, grad: 'd', z: 0.002 }));
  g.add(elipse(0.12 * tam, 0.075 * tam, dim(CABELO[cabelo]), { x: -0.008 * tam, y: 0.265 * tam, grad: 'v', z: 0.003 }));
  return g;
}

// ---------- fumaça e antena ----------
// 3 baforadas escalonadas: sobem, crescem e somem; ciclo fechado de 1,3 s. Devolve { g, animar(t) }.
export function fumaca(x, y, { cor = COR.cinza, escala = 1, sentido = -1, n = 3 } = {}) {
  const g = daPeca(grupo('fumaca')), pufs = []; // a fumaça do escapamento vai junto com o veículo
  for (let i = 0; i < n; i++) {
    const p = animavel(circulo(0.1 * escala, tons(mistura(cor.luz, COR.roxo.sombra, 0.2)), { grad: 'r', forca: 0.5, op: 0.5 }));
    g.add(p); pufs.push(p);
  }
  g.position.set(x, y, 0);
  return {
    g,
    animar: (t) => pufs.forEach((p, i) => {
      const u = ciclo(t + i / n, 1.3);
      p.position.set(sentido * u * 0.85 * escala, u * 0.28 * escala, i * 0.001);
      p.scale.setScalar(0.35 + 1.3 * ease.out(u));
      opac(p, ease.suave(lim(u * 6)) * (1 - ease.suave(u)));
    }),
  };
}

// Antena: cadeia de 3 segmentos; cada um segue o anterior com atraso (ação sobreposta) e se inclina para trás com a velocidade.
export function antena(x, y, comp = 0.62) {
  const g = pivo(x, y), segs = [];
  let pai = g;
  for (let i = 0; i < 3; i++) {
    const s = pivo(0, i === 0 ? 0 : comp / 3, [traco([[0, 0], [0, comp / 3]], 0.016 - i * 0.003, T(COR.grafite.luz), { ponta: 'seca', grad: 'liso' })]);
    pai.add(s); segs.push(s); pai = s;
  }
  pai.add(circulo(0.022, T(COR.vermelho.base), { y: comp / 3, grad: 'r' }));
  return { g, animar: (fnAngulo, lean) => segs.forEach((s, i) => { s.rotation.z = rad(lean * 0.34 + fnAngulo(i * 0.055) * (1 + i * 0.6)); }) };
}

// ---------- farol e lanterna ----------
// Farol: carcaça escura, refletor, lente amarela com núcleo branco e ponto especular; halo em 3 anéis + halo radial + feixe.
// Devolve { forma, halos, lente } com a lente e os halos animáveis (opacidade).
export function farol(x, y, w, h, { ligado = true } = {}) {
  const g = grupo('farol', [], { x, y });
  g.add(retangulo(w * 1.28, h * 1.3, T(COR.tinta.base), { raio: h * 0.5, grad: 'v' }));
  g.add(retangulo(w, h, COR.cinza, { raio: h * 0.42, grad: 'v', z: 0.002 }));
  const lente = animavel(grupo('lente', [retangulo(w * 0.92, h * 0.82, COR.amarelo, { raio: h * 0.36, grad: 'v' }), retangulo(w * 0.55, h * 0.46, BR, { raio: h * 0.2, grad: 'liso', z: 0.002 }), circulo(h * 0.09, BR, { x: w * 0.2, y: h * 0.14, grad: 'liso', z: 0.004 })], { z: 0.004 }));
  g.add(lente);
  const halos = [];
  if (ligado) {
    halos.push(animavel(noTopo(halo(0.62, COR.amarelo.luz, 0.85, { x: x + 0.08, y, z: 0.4 }))));
    halos.push(animavel(noTopo(halo(0.5, COR.amarelo.luz, 0.28, { x: x + 0.75, y: y - 0.03, esc: [2.2, 0.5], z: 0.4 }))));
    halos.push(animavel(halosOrdem(haloEmAneis(0.2, 3, T(COR.amarelo.base), 0.07, { x: x + 0.06, y, z: 0.39 }))));
  }
  for (const h of halos) daPeca(h); // brilho e feixe do farol são do veículo
  return { forma: g, halos, lente };
}

export function lanterna(x, y, w, h, { freio = false, ligado = true } = {}) {
  const g = grupo('lanterna', [], { x, y });
  g.add(retangulo(w * 1.3, h * 1.18, T(COR.tinta.base), { raio: Math.min(w, h) * 0.45, grad: 'v' }));
  g.add(retangulo(w, h, COR.vermelho, { raio: Math.min(w, h) * 0.4, grad: 'v', z: 0.002 }));
  g.add(retangulo(w * 0.7, h * 0.3, T(COR.vermelho.luz), { y: h * 0.22, raio: h * 0.1, grad: 'liso', z: 0.004, op: 0.85 }));
  g.add(retangulo(w * 0.5, h * 0.16, BR, { y: -h * 0.3, raio: h * 0.06, grad: 'liso', z: 0.004, op: 0.8 }));
  const vivo = animavel(grupo('lanterna-viva', [retangulo(w * 0.8, h * 0.84, T(COR.vermelho.luz), { raio: Math.min(w, h) * 0.3, grad: 'v' }), circulo(h * 0.07, BR, { x: -w * 0.18, y: h * 0.18, grad: 'liso', z: 0.002 })], { z: 0.006 }));
  g.add(vivo);
  const halos = [];
  if (ligado) {
    halos.push(animavel(noTopo(halo(freio ? 0.95 : 0.42, COR.vermelho.luz, freio ? 0.9 : 0.5, { x: x - 0.06, y, z: 0.4 }))));
    if (freio) halos.push(animavel(halosOrdem(haloEmAneis(0.2, 3, T(COR.vermelho.base), 0.07, { x: x - 0.04, y, z: 0.39 }))));
  }
  for (const h of halos) daPeca(h); // brilho da lanterna e do freio: do veículo
  return { forma: g, halos, vivo };
}

// Barra de sirene: 2 lâmpadas (vermelha e azul) que alternam com transição suave (opacidade), halo e anéis; a barra tem volume e brilho.
export function sirene(ctx, x, y, { larg = 0.6, ligada = true } = {}) {
  const base = [retangulo(larg, 0.07, COR.grafite, { x, y, raio: 0.03, grad: 'v' }), retangulo(larg * 0.9, 0.018, T(COR.grafite.luz), { x, y: y + 0.02, grad: 'liso', z: 0.002 })];
  const lado = (dx, c) => {
    const px = x + dx * larg * 0.24, ry = larg * 0.2;
    const domo = elipse(ry, 0.09, tons(c.sombra), { x: px, y: y + 0.07, grad: 'v' });
    const acesa = animavel(elipse(ry, 0.09, tons(c.luz), { x: px, y: y + 0.07, grad: 'v', z: 0.003 }));
    const brilho1 = elipse(ry * 0.4, 0.02, BR, { x: px - ry * 0.25, y: y + 0.11, rot: 12, grad: 'liso', z: 0.004, op: 0.85 });
    const h1 = animavel(noTopo(halo(0.8, c.luz, 0.9, { x: px, y: y + 0.09, z: 0.2 })));
    const h2 = animavel(halosOrdem(haloEmAneis(0.18, 3, c, 0.1, { x: px, y: y + 0.09, z: 0.19 })));
    return { forma: [domo, acesa, brilho1], acesa, h1, h2 };
  };
  const e = lado(-1, COR.vermelho), d = lado(1, COR.azul);
  [e.h1, e.h2, d.h1, d.h2].forEach((h) => daPeca(h)); // o brilho da sirene é da viatura
  ctx.anim.push((t) => {
    const s = 0.5 + 0.5 * Math.sin(TAU * 2.5 * t); // 0,4 s por volta
    const a = ligada ? ease.suave(lim((s - 0.2) / 0.6)) : 0, b = ligada ? ease.suave(lim((0.8 - s) / 0.6)) : 0;
    opac(e.acesa, a); opac(e.h1, a); opac(e.h2, a);
    opac(d.acesa, b); opac(d.h1, b); opac(d.h2, b);
  });
  return [...base, ...e.forma, ...d.forma, e.h1, d.h1, e.h2, d.h2];
}

// ---------- veículo ----------
// spec: { nome, L, cor, acento, teto, tetoY, rodas:[{x,R,raios}], soleira, folgaArco, perfil:[[x,y,r]], vidros:[[[x,y]...]], bancos:[[x,yOmbro,tam?]],
//         portas:[[x,y0,y1]], macanetas:[[x,y]], ombro:[x0,x1,y], retrovisor:[x,y], antena:[x,y], escape:[x,y]|null, tampa:[x,y],
//         faixaBaixa:[y0,y1], saia:[y,h], paraChoques:[[x,y,w,h]], farol:[x,y,w,h], lanterna:[x,y,w,h], massa,
//         extras:(ctx)=>({atras:[], pintura:[], frente:[], topo:[]}) }   (pintura: formas simples, vão para dentro do recorte da lataria)
// opções: cor, acento (nomes de COR), v (m/s, giro das rodas; padrão 6), balanco (0 a 1), luzes {farol, freio, pisca:'d'|'alerta'},
//         lod ('alto'|'baixo'), semente (fase do balanço)
export function veiculo(spec, o = {}) {
  const cor = COR[o.cor || spec.cor], acento = COR[o.acento || spec.acento || 'amarelo'];
  const v = o.v ?? 6, bal = o.balanco ?? 1, lod = o.lod || 'alto', alto = lod !== 'baixo';
  const luzes = { farol: true, freio: false, pisca: null, ...(o.luzes || {}) };
  const R0 = aleatorio((o.semente ?? 1) * 7919 + 13), fase = R0.faixa(0, TAU);
  const soleira = spec.soleira ?? 0.24;
  const raiz = grupo(spec.nome);
  const ctx = { cor, acento, o, lod, alto, luzes, soleira, anim: [], R: R0 };

  const xsR = spec.rodas.map((r) => r.x), xF = Math.max(...xsR), xT = Math.min(...xsR);
  const massa = spec.massa ?? 1;
  const S = suspensao({ freq: 9 / Math.sqrt(massa), amort: 4.4 + massa * 0.4, vRef: v, xFrente: xF, xTras: xT, t0: 0.03 + 0.03 * (fase / TAU), w: 0.14 + 0.04 * massa });

  const ext = spec.extras ? spec.extras(ctx) : {};
  const atras = Array.isArray(ext) ? [] : ext.atras || [], frente = Array.isArray(ext) ? ext : ext.frente || [];
  const topo = Array.isArray(ext) ? [] : ext.topo || [], pintura = Array.isArray(ext) ? [] : ext.pintura || [];

  const P = suavizar(spec.perfil), bb = caixa(P), xMin = bb.x0, xMax = bb.x1, yMax = bb.y1, cx = (xMin + xMax) / 2, larg = xMax - xMin;
  const lista = [];

  // por baixo: assoalho, escapamento e braços de suspensão (aparecem no vão entre a lataria e o chão)
  const esc = spec.escape === null ? null : spec.escape ?? [xMin + 0.45, 0.14];
  if (alto) {
    lista.push(retangulo(larg - 0.7, soleira - 0.1, T(COR.tinta.base), { x: cx, y: (soleira + 0.1) / 2 + 0.01, raio: 0.04, grad: 'v' }));
    for (const rd of spec.rodas) lista.push(traco([[rd.x, rd.R], [rd.x + (rd.x < cx ? 0.45 : -0.45), soleira + 0.02]], 0.04, COR.grafite, { grad: 'liso' }));
    if (esc && massa <= 1.3) lista.push(traco([[xF - 0.2, 0.17], [esc[0], esc[1] + 0.03]], 0.035, T(COR.grafite.luz), { grad: 'liso' }), elipse(0.2, 0.055, T(COR.cinza.sombra), { x: esc[0] + 0.3, y: esc[1] + 0.03, grad: 'v' }), elipse(0.12, 0.012, T(COR.cinza.base), { x: esc[0] + 0.3, y: esc[1] + 0.06, grad: 'liso', z: 0.002, op: 0.7 }));
  }
  lista.push(...atras);

  // lataria: silhueta + volume de 3 tons recortado por ela (R1/R2)
  const base = poligono(P, cor, { grad: 'v', forca: 0.5 });
  const fb = spec.faixaBaixa || [soleira - 0.1, soleira + 0.3];
  const filhos = [];
  filhos.push(retangulo(larg + 0.4, fb[1] - fb[0], T(cor.sombra), { x: cx, y: (fb[0] + fb[1]) / 2, raio: 0.12, grad: 'v', op: 0.82, z: 0.001 }));
  if (spec.ombro) {
    const [a, b, y] = spec.ombro;
    filhos.push(traco([[a, y], [b, y + 0.02]], 0.06, T(cor.luz), { ponta: 'seca', op: 0.85, z: 0.002 }), traco([[a, y - 0.085], [b, y - 0.065]], 0.02, T(cor.sombra), { ponta: 'seca', op: 0.7, z: 0.002 }));
  }
  const tetoNome = o.teto === undefined ? spec.teto : o.teto;
  if (tetoNome) {
    const ty = spec.tetoY ?? 1.0;
    filhos.push(retangulo(larg + 0.4, yMax - ty + 0.3, COR[tetoNome], { x: cx, y: ty + (yMax - ty) / 2 + 0.15, grad: 'v', forca: 0.5, z: 0.0015 }));
  }
  filhos.push(elipse(larg * 0.32, 0.05, T(cor.luz), { x: cx + larg * 0.1, y: yMax - 0.06, grad: 'liso', op: 0.55, z: 0.003 })); // luz no alto
  filhos.push(poligono([[cx - larg * 0.3, soleira + 0.34], [cx - larg * 0.2, soleira + 0.34], [cx - larg * 0.06, yMax], [cx - larg * 0.16, yMax]], BR, { grad: 'liso', op: 0.1, z: 0.004 })); // brilho de lata
  for (const rd of spec.rodas) filhos.push(arco(rd.R + 0.085, rd.R + 0.135, -22, 202, T(cor.sombra), { x: rd.x, y: rd.R, op: 0.85, z: 0.005 }));
  for (const rd of spec.rodas) {
    const arc = arcoAcima(rd.x, rd.R, rd.R + (spec.folgaArco ?? 0.09), soleira);
    if (arc) filhos.push(poligono(arc, COR.tinta, { grad: 'liso', z: 0.006 }));
  }
  filhos.push(...pintura.map((p) => { p.position.z += 0.0035; return p; }));
  if (alto) {
    for (const [px, y0, y1] of spec.portas || []) {
      filhos.push(retangulo(0.022, y1 - y0, T(cor.sombra), { x: px, y: (y0 + y1) / 2, grad: 'liso', op: 0.85, z: 0.007 }), retangulo(0.014, y1 - y0, T(cor.luz), { x: px + 0.02, y: (y0 + y1) / 2, grad: 'liso', op: 0.55, z: 0.007 }));
    }
    for (const [mx, my] of spec.macanetas || []) filhos.push(retangulo(0.15, 0.035, T(cor.sombra), { x: mx, y: my - 0.02, raio: 0.017, grad: 'liso', op: 0.7, z: 0.008 }), retangulo(0.15, 0.033, T(cor.luz), { x: mx, y: my, raio: 0.017, grad: 'v', z: 0.009 }));
    if (spec.tampa) filhos.push(circulo(0.06, T(cor.sombra), { x: spec.tampa[0], y: spec.tampa[1], grad: 'liso', z: 0.008 }), circulo(0.048, T(COR.cinza.base), { x: spec.tampa[0], y: spec.tampa[1], grad: 'd', z: 0.009 }));
  }
  lista.push(recortar(base, filhos));
  // saia lateral e para-choques (volume cinza-grafite, 2ª cor)
  const [sy, sh] = spec.saia || [soleira, 0.16];
  lista.push(retangulo(larg - 0.9, sh * 0.55, COR.grafite, { x: cx, y: sy + sh * 0.1, raio: 0.04, grad: 'v', op: 0.9 }));
  for (const [bx, by, bw, bh] of spec.paraChoques || []) {
    lista.push(recortar(retangulo(bw, bh, COR.grafite, { x: bx, y: by, raio: Math.min(bw, bh) * 0.4, grad: 'v' }), [retangulo(bw * 0.92, bh * 0.16, T(COR.cinza.luz), { x: bx, y: by + bh * 0.24, raio: bh * 0.08, grad: 'liso', op: 0.8, z: 0.001 }), retangulo(bw * 0.5, bh * 0.22, T(COR.tinta.base), { x: bx + (bx > cx ? bw * 0.1 : -bw * 0.1), y: by - bh * 0.18, raio: bh * 0.1, grad: 'liso', z: 0.001 })]));
  }
  // vidros com ocupantes
  const ocupantes = [];
  const vidros = (spec.vidros || []).map((vd) => ({ pts: vd, filhos: [] }));
  if (alto) {
    (spec.bancos || []).forEach(([bx, by, tam = 1], i) => {
      const oc = ocupante(bx, by, { tam, pele: R0.escolher(['dourada', 'oliva', 'trigo', 'bronze', 'castanha', 'rosada']), cabelo: R0.escolher(['preto', 'castanho', 'castanhoClaro', 'ruivo', 'grisalho']), camisa: R0.escolher(['anil', 'roxo', 'turquesa', 'coral']) });
      const alvo = vidros.find((vd) => dentroPoly([bx, by + 0.19 * tam], vd.pts)) || vidros[0];
      if (alvo) { alvo.filhos.push(oc); ocupantes.push({ oc, i, y0: by }); }
    });
  }
  lista.push(...vidros.map((vd) => vidro(vd.pts, { cor, filhos: vd.filhos, alto })));
  // retrovisor (carcaça na cor, espelho em vidro com reflexo) e antena
  if (spec.retrovisor && alto) {
    const [mx, my] = spec.retrovisor;
    lista.push(traco([[mx - 0.03, my - 0.07], [mx + 0.03, my - 0.03]], 0.025, COR.grafite, { grad: 'liso' }));
    lista.push(recortar(retangulo(0.17, 0.1, cor, { x: mx + 0.06, y: my, raio: 0.045, grad: 'v' }), [retangulo(0.1, 0.075, VIDRO, { x: mx + 0.09, y: my, raio: 0.03, grad: 'd', z: 0.001 }), retangulo(0.02, 0.07, BR, { x: mx + 0.08, y: my, rot: -20, grad: 'liso', op: 0.6, z: 0.002 }), retangulo(0.17, 0.03, T(cor.sombra), { x: mx + 0.06, y: my - 0.045, grad: 'liso', op: 0.7, z: 0.001 })]));
  }
  lista.push(...frente);
  let ant = null;
  if (spec.antena && alto) { ant = antena(spec.antena[0], spec.antena[1]); lista.push(ant.g); }

  // luzes
  const halos = [], lampadas = [];
  let pf = null, pt = null;
  if (spec.farol) {
    const [fx, fy, fw, fh] = spec.farol;
    const f = farol(fx, fy, fw, fh, { ligado: luzes.farol });
    lista.push(f.forma);
    halos.push(...f.halos);
    lampadas.push({ obj: f.lente, ligado: luzes.farol });
    pf = animavel(grupo('pisca-f', [retangulo(fw * 0.8, fh * 0.55, COR.laranja, { raio: fh * 0.22, grad: 'v' }), retangulo(fw * 0.4, fh * 0.2, BR, { y: fh * 0.08, grad: 'liso', z: 0.002, op: 0.8 })], { x: fx, y: fy - fh * 1.0 }));
    const hpf = daPeca(animavel(noTopo(halo(0.4, COR.laranja.luz, 0.8, { x: fx + 0.04, y: fy - fh, z: 0.4 })))); // brilho do pisca: da peça
    lista.push(pf); halos.push(hpf); pf.userData.h = hpf;
    if (alto) {
      const fyn = (spec.paraChoques?.[spec.paraChoques.length - 1]?.[1] ?? 0.34) + 0.02; // farol de neblina no para-choque
      lista.push(circulo(0.04, T(COR.cinza.base), { x: fx - 0.02, y: fyn, grad: 'r' }), circulo(0.026, T(COR.amarelo.luz), { x: fx - 0.02, y: fyn, grad: 'r', z: 0.002 }));
    }
  }
  if (spec.lanterna) {
    const [lx, ly, lw, lh] = spec.lanterna;
    const l = lanterna(lx, ly, lw, lh, { freio: luzes.freio, ligado: luzes.farol || luzes.freio });
    lista.push(l.forma);
    halos.push(...l.halos);
    lampadas.push({ obj: l.vivo, ligado: luzes.freio });
    pt = animavel(grupo('pisca-t', [retangulo(lw * 0.9, lh * 0.34, COR.laranja, { raio: lh * 0.14, grad: 'v' }), retangulo(lw * 0.4, lh * 0.1, BR, { y: lh * 0.06, grad: 'liso', z: 0.002, op: 0.8 })], { x: lx, y: ly - lh * 0.78 }));
    const hpt = daPeca(animavel(noTopo(halo(0.4, COR.laranja.luz, 0.8, { x: lx - 0.04, y: ly - lh * 0.78, z: 0.4 })))); // brilho do pisca: da peça
    lista.push(pt); halos.push(hpt); pt.userData.h = hpt;
  }
  lista.push(...topo);

  const chassi = grupo('chassi');
  empilhar(chassi, lista, 0.02);
  const zTopo = lista.length * 0.02;
  for (const h of halos) { h.userData.esc0 = [h.scale.x, h.scale.y]; h.position.z += zTopo; chassi.add(h); }

  // fumaça no escapamento
  const fum = alto && esc ? fumaca(esc[0] - 0.55, 0.16, { escala: 0.9 }) : null;
  if (fum) chassi.add(fum.g);

  // rodas (cada uma sobe no solavanco com o seu atraso; a lataria balança por cima)
  const rodasG = grupo('rodas', [], { z: zTopo + 0.05 });
  const rodas = spec.rodas.map((rd) => roda(rd.R, { x: rd.x, raios: rd.raios || 5, lod, cor: BR, pinca: acento === COR.grafite ? COR.vermelho : acento }));
  for (const r of rodas) rodasG.add(r.g);
  const sombraLarga = elipse(spec.L * 0.52, 0.15, T(COR.tinta.base), { grad: 'r', forca: 0.4, op: 0.22, z: -0.1 });
  const sombraNucleo = elipse(spec.L * 0.42, 0.065, T(COR.tinta.base), { grad: 'liso', op: 0.4, z: -0.09 });
  const sombra = grupo('sombra', [sombraLarga, sombraNucleo]);
  raiz.add(sombra, chassi, rodasG);

  const animar = (t) => {
    rodas.forEach((r, i) => { r.girar(t, v); r.g.position.y = r.R + bal * 0.04 * S.hop(t, spec.rodas[i].x); });
    const hv = bal * 0.055 * S.heave(t), pitch = bal * 1.9 * S.pitch(t);
    chassi.position.y = hv;
    chassi.rotation.z = rad(pitch + 0.15 * Math.sin(TAU * 0.7 * t + fase));
    sombra.scale.set(1 - 0.25 * hv, 1 + 1.2 * hv, 1);
    // halos respiram; lâmpadas e piscas com transição suave
    const resp = respirar(t, 0.5, 0.06, fase), k = 0.88 + 0.12 * vaiEVolta(t + fase, 2.4);
    for (const h of halos) h.scale.set(h.userData.esc0[0] * resp, h.userData.esc0[1] * resp, 1);
    for (const l of lampadas) opac(l.obj, l.ligado ? k : 0);
    const pisc = luzes.pisca === 'd' || luzes.pisca === 'alerta' ? ease.suave(lim(0.5 + 1.1 * Math.sin(TAU * 1.25 * t))) : 0;
    for (const p of [pf, pt]) if (p) { opac(p, pisc); opac(p.userData.h, pisc); }
    // ocupantes seguem a carroceria com atraso e passam do ponto
    ocupantes.forEach(({ oc, i, y0 }) => {
      const tl = t - 0.09 - i * 0.035;
      oc.rotation.z = rad(-2.2 * bal * S.pitch(tl) + 1.4 * Math.sin(TAU * 0.9 * t + i * 1.7));
      oc.position.y = y0 + 0.035 * bal * S.heave(tl) - 0.01 * Math.max(0, Math.sin(TAU * 0.35 * t + i));
    });
    if (ant) ant.animar((d) => 1.8 * bal * S.pitch(t - d) + 1.5 * Math.sin(TAU * 1.1 * (t - d)), -Math.min(14, v * 1.1));
    if (fum) fum.animar(t);
    for (const fn of ctx.anim) fn(t, S);
  };
  animar(0);
  return { raiz, animar, rodas, chassi, S };
}
