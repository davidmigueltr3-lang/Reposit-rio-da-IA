// Elementos de fachada, telhado e rua da família "cidades": ares-condicionados, sacadas, toldos, tubos, placas SEM letras,
// caixa-d'água, antena, parabólica, painéis solares, ventilador, varal, bandeira, vitrine, jardineira. Cada função recebe `add`
// (a pilha do objeto) e posições em metros; as que se mexem devolvem animar(t) (função pura, sempre suave e em fila).
import { fatia } from '../kit/forma.js';
import {
  COR, tons, mistura, retangulo, circulo, elipse, poligono, traco, grupo, halo, rad,
  aleatorio, R, Rb, lote, volume, recortar, listras, brilho, blobs, pontos, claro, escuro, ease, onda, cadeia, lim,
  CONCRETO, MADEIRA, VIDRO_DIA, VIDRO_NOITE, frac, farol, pulso, curvaQ,
} from './cidades_base.js';
import { daPeca } from '../kit/camadas.js'; // brilho, planta e flor de cada detalhe são da peça em que ele está (kit/camadas.js)

const T = (c) => tons(c);

// ---------------------------------------------------------------- fachada
export function arCondicionado(add, x, y, esc = 1, cor = COR.branco) {
  const w = 0.74 * esc, h = 0.5 * esc;
  add(retangulo(w + 0.16 * esc, 0.07 * esc, escuro(COR.cinza), { x, y: y - 0.02, ancora: [0.5, 1], grad: 'liso' })); // suporte
  add(volume(w, h, cor, { x, y, ancora: [0.5, 0], raio: 0.06 * esc, lado: 'esq' }));
  const sl = [];
  for (let k = 0; k < 3; k++) sl.push({ x: x - w * 0.42, y: y + h * 0.14 + k * h * 0.13, w: w * 0.42, h: 0.03 * esc, cor: escuro(COR.cinza) });
  add(lote(sl, { forca: 0.05, z: 0.002 }));
  add(circulo(h * 0.27, tons(COR.grafite.sombra), { x: x + w * 0.2, y: y + h * 0.5, grad: 'r', z: 0.002 }));
  add(circulo(h * 0.1, escuro(COR.cinza), { x: x + w * 0.2, y: y + h * 0.5, grad: 'liso', z: 0.003 }));
  add(traco([[x + w * 0.38, y], [x + w * 0.38, y - 0.4 * esc]], 0.03 * esc, claro(COR.cinza), { ponta: 'seca' }));
}

// sacada com laje, balaústres, corrimão, planta em blobs e (opcional) cadeira
export function sacada(add, x, y, w, { planta = COR.verde, semente = 1, cadeira = false } = {}) {
  add(retangulo(w + 0.16, 0.17, CONCRETO, { x, y: y - 0.17, ancora: [0.5, 0], grad: 'v', forca: 0.35, raio: 0.04 }));
  add(retangulo(w + 0.16, 0.05, escuro(COR.cinza), { x, y: y - 0.22, ancora: [0.5, 0], grad: 'liso', op: 0.7 }));
  const b = [], n = Math.max(4, Math.round(w / 0.17));
  for (let k = 0; k < n; k++) b.push({ x: x - w / 2 + 0.03 + (k * (w - 0.06)) / (n - 1) - 0.017, y, w: 0.034, h: 0.62, cor: COR.grafite });
  add(lote(b, { forca: 0.3, z: 0.001 }));
  add(retangulo(w, 0.07, claro(COR.cinza), { x, y: y + 0.6, ancora: [0.5, 0], raio: 0.03, grad: 'v', z: 0.002 }));
  add(daPeca(blobs(9, semente * 5 + 1, planta, { w: 0.62, h: 0.44, rMin: 0.07, rMax: 0.15, x: x - w * 0.24, y: y + 0.4, z: 0.003 })));
  add(retangulo(0.3, 0.2, COR.coral, { x: x - w * 0.24, y: y + 0.1, ancora: [0.5, 0.5], raio: 0.04, grad: 'v', z: 0.0025 }));
  if (cadeira) { add(retangulo(0.3, 0.05, MADEIRA, { x: x + w * 0.25, y: y + 0.33, grad: 'v', z: 0.003 })); add(traco([[x + w * 0.25 - 0.12, y + 0.31], [x + w * 0.25 - 0.12, y]], 0.03, COR.grafite, { ponta: 'seca', z: 0.003 })); add(traco([[x + w * 0.25 + 0.12, y + 0.31], [x + w * 0.25 + 0.12, y]], 0.03, COR.grafite, { ponta: 'seca', z: 0.003 })); }
}

// toldo listrado recortado, com festão que ondula em fila e sombra no que está embaixo. y = topo do toldo, desce h
export function toldo(add, x, y, w, h, c1, c2, { passo = 0.3 } = {}) {
  const trap = poligono([[x - w / 2, y], [x + w / 2, y], [x + w / 2 + 0.18, y - h], [x - w / 2 - 0.18, y - h]], c1, { grad: 'v', forca: 0.4 });
  add(recortar(trap, [listras(w + 0.6, h, 0, passo, passo, T(c2.base || c2), { x, y: y - h / 2, z: 0.001 })]));
  add(retangulo(w + 0.5, 0.2, escuro(COR.grafite), { x, y: y - h - 0.46, ancora: [0.5, 0], grad: 'liso', op: 0.3, z: -0.001 })); // sombra projetada
  add(retangulo(w + 0.12, 0.1, claro(c1), { x, y: y + 0.0, ancora: [0.5, 0], raio: 0.04, grad: 'v', z: 0.002 })); // trilho
  const n = Math.max(4, Math.round((w + 0.36) / (passo * 2))), sw = (w + 0.36) / n, fest = [];
  for (let k = 0; k < n; k++) fest.push(add(elipse(sw / 2 + 0.01, 0.22, k % 2 ? T(c2.base || c2) : T(c1.base || c1), { x: x - w / 2 - 0.18 + (k + 0.5) * sw, y: y - h, grad: 'v', forca: 0.35, z: 0.002 })));
  const base = fest.map((f) => f.position.y);
  return (t) => fest.forEach((f, k) => { const v = Math.sin(2 * Math.PI * (t * 0.55 - k * 0.1)); f.scale.y = 1 + 0.16 * v; f.position.y = base[k] - 0.04 * v; });
}

// tubo de descida com braçadeiras, brilho e cotovelo
export function tubo(add, x, y0, y1, cor = COR.cinza) {
  add(traco([[x, y0], [x, y1]], 0.15, cor, { ponta: 'seca', grad: 'liso' }));
  add(retangulo(0.04, y1 - y0, claro(cor), { x: x - 0.04, y: (y0 + y1) / 2, grad: 'liso', op: 0.8, z: 0.001 }));
  const br = [];
  for (let y = y0 + 1.2; y < y1 - 0.4; y += 2.6) br.push({ x: x - 0.12, y, w: 0.24, h: 0.07, cor: escuro(cor) });
  add(lote(br, { forca: 0.1, z: 0.002 }));
  add(traco([[x, y0 + 0.2], [x + 0.35, y0 - 0.05]], 0.15, cor, { grad: 'liso', z: 0.001 }));
}

// placa SEM letras: painel com moldura, três pontos luminosos, braço de fixação e brilho que respira
export function placa(add, x, y, w, h, cor = COR.tinta, pontosCor = [COR.amarelo, COR.magenta, COR.ciano]) {
  add(traco([[x - w * 0.3, y - h / 2 - 0.0], [x - w * 0.3, y - h / 2 - 0.45]], 0.06, COR.grafite, { ponta: 'seca' }));
  add(traco([[x + w * 0.3, y - h / 2], [x + w * 0.3, y - h / 2 - 0.45]], 0.06, COR.grafite, { ponta: 'seca' }));
  add(volume(w, h, cor, { x, y, ancora: [0.5, 0.5], raio: h * 0.22 }));
  const gl = add(daPeca(halo(Math.max(w, h) * 0.85, pontosCor[0].base, 0.5, { x, y, z: 0.003 })));
  pontosCor.forEach((c, k) => add(circulo(h * 0.16, c, { x: x - w * 0.28 + k * w * 0.28, y, grad: 'r', z: 0.004 })));
  add(retangulo(w * 0.8, h * 0.07, claro(cor), { x, y: y + h * 0.3, grad: 'liso', op: 0.7, z: 0.004 }));
  return (t) => { gl.material.opacity = 0.25 + 0.4 * pulso(t, 3.1, 0.2); };
}

// vitrine com reflexo recortado (listras diagonais), moldura, porta e luminária
export function vitrine(add, x, y, w, h, vidro, { luz = true, itens = 4, semente = 1 } = {}) {
  const Rn = aleatorio(semente);
  add(retangulo(w + 0.24, h + 0.24, tons(COR.grafite.sombra), { x, y: y - 0.12, ancora: [0.5, 0], raio: 0.06, grad: 'v', forca: 0.3 }));
  const fundo = luz ? tons(mistura(COR.amarelo.base, COR.laranja.base, 0.3)) : vidro;
  add(recortar(retangulo(w, h, fundo, { x, y, ancora: [0.5, 0], raio: 0.04, grad: 'v', forca: 0.55, z: 0.001 }), [
    listras(w, h, 28, 0.16, 0.5, T(COR.branco.base), { x, y: y + h / 2, z: 0.002, op: 0.35 }),
    retangulo(w, h * 0.12, escuro(COR.laranja), { x, y: y + 0.02, ancora: [0.5, 0], grad: 'liso', op: 0.5, z: 0.002 }),
  ]));
  const cores = [COR.magenta, COR.turquesa, COR.azul, COR.laranja, COR.roxo, COR.verde];
  for (let k = 0; k < itens; k++) {
    const px = x - w / 2 + (w * (k + 0.5)) / itens, ph = Rn.faixa(0.35, 0.75) * h * 0.5;
    add(volume(Math.min(0.7, (w / itens) * 0.66), ph, Rn.escolher(cores), { x: px, y: y + h * 0.1, ancora: [0.5, 0], raio: 0.07, z: 0.004 }));
  }
}

export function jardineira(add, x, y, w, { cor = COR.coral, semente = 1, flores = [COR.magenta, COR.amarelo, COR.branco] } = {}) {
  add(volume(w, 0.34, cor, { x, y, ancora: [0.5, 0], raio: 0.06 }));
  add(daPeca(blobs(10, semente * 3 + 2, COR.verde, { w: w * 0.95, h: 0.4, rMin: 0.07, rMax: 0.15, x, y: y + 0.42, z: 0.002 })));
  add(daPeca(pontos(8, semente + 9, flores, { w: w * 0.9, h: 0.3, rMin: 0.04, rMax: 0.07, x, y: y + 0.52, z: 0.004 })));
}

// lanterna de parede com halo
export function lanterna(add, x, y, cor = COR.amarelo) {
  add(traco([[x, y + 0.14], [x, y - 0.16]], 0.05, COR.grafite, { ponta: 'seca' }));
  add(retangulo(0.18, 0.26, tons(COR.grafite.base), { x, y, raio: 0.05, grad: 'v', z: 0.001 }));
  add(retangulo(0.1, 0.16, cor, { x, y, raio: 0.03, grad: 'v', z: 0.002 }));
  const h = add(daPeca(halo(0.85, cor.base, 0.6, { x, y, z: 0.003 })));
  return (t) => { h.material.opacity = 0.35 + 0.3 * pulso(t, 4.3, x * 0.37); };
}

// ---------------------------------------------------------------- telhado
// caixa-d'água em cilindro: volume, cinta, tampa, brilho especular, pernas e escada
export function caixaDagua(add, x, y, r = 0.7, h = 1.6, cor = COR.cinza) {
  add(traco([[x - r * 0.6, y], [x - r * 0.6, y + 0.5]], 0.07, COR.grafite, { ponta: 'seca' }));
  add(traco([[x + r * 0.6, y], [x + r * 0.6, y + 0.5]], 0.07, COR.grafite, { ponta: 'seca' }));
  add(retangulo(r * 1.6, 0.06, COR.grafite, { x, y: y + 0.22, grad: 'liso', z: -0.001 }));
  add(volume(r * 2, h, cor, { x, y: y + 0.5, ancora: [0.5, 0], raio: r * 0.4, lado: 'esq' }));
  add(retangulo(r * 2.04, 0.1, claro(cor), { x, y: y + 0.5 + h * 0.3, grad: 'liso', op: 0.7, z: 0.002 }));
  add(retangulo(r * 2.04, 0.1, escuro(cor), { x, y: y + 0.5 + h * 0.7, grad: 'liso', op: 0.7, z: 0.002 }));
  add(elipse(r * 0.95, 0.16, claro(cor), { x, y: y + 0.5 + h, grad: 'v', z: 0.002 }));
  add(circulo(0.1, escuro(cor), { x, y: y + 0.5 + h + 0.12, grad: 'liso', z: 0.003 }));
  add(brilho(r * 0.2, { x: x - r * 0.45, y: y + 0.5 + h * 0.62, z: 0.004 }));
  add(traco([[x + r * 1.1, y], [x + r * 1.1, y + h + 0.3]], 0.04, COR.cinza, { ponta: 'seca', z: -0.002 }));
}

// antena com travessas e luz de aeronave que pisca com brilho (sobe rápido, desce devagar). Devolve animar
export function antena(add, x, y, h, { luz = COR.vermelho, periodo = 1.7, fase = 0 } = {}) {
  add(traco([[x, y], [x, y + h]], 0.1, COR.cinza, { ponta: 'seca' }));
  add(traco([[x - 0.45, y + h * 0.62], [x + 0.45, y + h * 0.62]], 0.06, COR.cinza, { ponta: 'seca' }));
  add(traco([[x - 0.3, y + h * 0.82], [x + 0.3, y + h * 0.82]], 0.05, COR.cinza, { ponta: 'seca' }));
  add(traco([[x - 0.2, y], [x, y + h * 0.5], [x + 0.2, y]], 0.03, escuro(COR.cinza), { ponta: 'seca' }));
  const g = grupo('farol', [daPeca(halo(h * 0.45, luz.base, 0.9)), circulo(0.09, luz, { grad: 'r', z: 0.001 })], { x, y: y + h + 0.1, z: 0.01 });
  add(g);
  return (t) => { const p = farol(t, periodo, fase); g.scale.setScalar(0.6 + 0.6 * p); g.children[0].material.opacity = 0.15 + 0.85 * p; };
}

export function parabolica(add, x, y, r = 0.6, rot = 25) {
  const g = grupo('parabolica', [], { x, y, rot });
  const bowl = fatia(r, 90, 270, COR.branco, { grad: 'h', forca: 0.55 }); bowl.scale.x = 0.5;
  g.add(bowl);
  g.add(elipse(r * 0.18, r, claro(COR.cinza), { x: 0.0, grad: 'liso', z: 0.001 }));
  g.add(traco([[0, 0], [r * 1.05, 0]], 0.04, COR.grafite, { ponta: 'seca', z: 0.001 }));
  g.add(circulo(0.07, COR.grafite, { x: r * 1.08, grad: 'liso', z: 0.002 }));
  add(g);
  add(traco([[x - r * 0.1, y], [x - r * 0.1, y - 0.55]], 0.06, COR.cinza, { ponta: 'seca' }));
}

// painéis solares inclinados: moldura, células em lote e reflexo; devolve o grupo
export function paineisSolares(add, x, y, w, ang = 20) {
  const h = 0.9, g = grupo('paineis', [], { x, y, rot: ang });
  const painel = recortar(retangulo(w, h, COR.azul, { ancora: [0.5, 0], raio: 0.04, grad: 'd', forca: 0.5 }), [
    lote([...Array.from({ length: Math.max(3, Math.round(w / 0.55)) }, (_, k) => ({ x: -w / 2 + (k + 1) * (w / Math.max(3, Math.round(w / 0.55))) - 0.02, y: 0, w: 0.04, h, cor: escuro(COR.azul) })), ...[0.3, 0.6].map((f) => ({ x: -w / 2, y: h * f - 0.02, w, h: 0.04, cor: escuro(COR.azul) }))], { forca: 0.05, z: 0.001 }),
    poligono([[-w * 0.5, 0], [-w * 0.2, 0], [-w * 0.05, h], [-w * 0.35, h]], tons(COR.branco.base), { grad: 'liso', op: 0.22, z: 0.002 }),
  ]);
  g.add(painel);
  g.add(retangulo(w + 0.1, 0.07, escuro(COR.cinza), { ancora: [0.5, 1], y: 0, grad: 'liso', z: 0.002 }));
  add(g);
  add(traco([[x - w * 0.3, y - 0.05], [x - w * 0.3, y - 0.45]], 0.05, COR.grafite, { ponta: 'seca', z: -0.001 }));
  add(traco([[x + w * 0.3, y - 0.05], [x + w * 0.3, y - 0.45]], 0.05, COR.grafite, { ponta: 'seca', z: -0.001 }));
}

// exaustor / ventilador de telhado: pás que giram com velocidade que varia (nunca constante)
export function ventilador(add, x, y, r = 0.5, fase = 0) {
  add(retangulo(r * 1.5, 0.28, escuro(COR.cinza), { x, y, ancora: [0.5, 0], raio: 0.05, grad: 'v' }));
  add(elipse(r * 0.75, 0.12, claro(COR.cinza), { x, y: y + 0.28, grad: 'v', z: 0.001 }));
  const pas = grupo('pas', [0, 1, 2].map((k) => retangulo(r * 0.12, r * 0.62, claro(COR.cinza), { rot: k * 120, y: 0, ancora: [0.5, 0], grad: 'liso', z: 0.002 })), { x, y: y + 0.42, z: 0.003 });
  add(pas);
  return (t) => { pas.rotation.z = rad(-(t * 140 + 40 * Math.sin(t * 1.1 + fase))); pas.scale.y = 0.35 + 0.0; };
}

// varal com roupas penduradas que balançam em fila
export function varal(add, x0, x1, y, semente = 1) {
  const Rn = aleatorio(semente), n = Math.max(3, Math.round((x1 - x0) / 0.8));
  const fio = curvaQ([x0, y], [(x0 + x1) / 2, y - 0.35], [x1, y], 12);
  add(traco(fio, 0.025, COR.cinza, { ponta: 'seca' }));
  const cores = [COR.magenta, COR.amarelo, COR.turquesa, COR.coral, COR.branco, COR.laranja, COR.roxo];
  const pend = [];
  for (let k = 0; k < n; k++) {
    const u = (k + 0.7) / (n + 0.4), px = x0 + (x1 - x0) * u, py = y - 0.35 * 2 * u * (1 - u) * 0.98 - 0.02;
    const c = Rn.escolher(cores), w = Rn.faixa(0.3, 0.46), h = Rn.faixa(0.36, 0.6);
    const g = grupo('roupa', [volume(w, h, c, { ancora: [0.5, 1], raio: 0.03, lado: 'esq' }), retangulo(0.08, 0.06, COR.branco, { y: 0.0, grad: 'liso', z: 0.003 })], { x: px, y: py, z: 0.004 });
    if (k % 3 === 0) g.add(retangulo(w * 0.34, h * 0.3, tons(c.sombra || c), { x: -w * 0.5 - 0.02, y: -h * 0.18, rot: 10, ancora: [0.5, 1], grad: 'liso', z: -0.001 }));
    add(g); pend.push(g);
  }
  return (t) => pend.forEach((g, k) => { g.rotation.z = rad(5 * Math.sin(2 * Math.PI * (t * 0.42 - k * 0.12)) + 1.5 * Math.sin(t * 1.7 + k)); });
}

// bandeira lisa (sem emblema) numa haste: 4 segmentos que ondulam em fila (o último atrasa mais)
export function bandeira(add, x, y, c1 = COR.turquesa, c2 = COR.magenta, alt = 7) {
  add(traco([[x, y], [x, y + alt]], 0.12, COR.cinza, { ponta: 'seca' }));
  add(circulo(0.17, COR.amarelo, { x, y: y + alt + 0.1, grad: 'r', z: 0.001 }));
  const segs = [], n = 4, sw = 0.62;
  let pai = grupo('bandeira', [], { x, y: y + alt - 0.3, z: 0.004 });
  add(pai);
  for (let k = 0; k < n; k++) {
    const seg = grupo('seg', [retangulo(sw, 1.5, k < 2 ? c1 : c2, { ancora: [0, 1], grad: 'h', forca: 0.4 }), retangulo(sw, 0.2, claro(k < 2 ? c1 : c2), { ancora: [0, 1], grad: 'liso', op: 0.6, z: 0.001 })], { x: k === 0 ? 0 : sw });
    pai.add(seg); segs.push(seg); pai = seg;
  }
  return (t) => segs.forEach((s, k) => { s.rotation.z = rad(11 * Math.sin(2 * Math.PI * (t * 0.7 - k * 0.14)) - 3); });
}

// degraus de entrada
export function degraus(add, x, w, h, n, cor = CONCRETO) {
  for (let i = 0; i < n; i++) add(retangulo(w - i * 0.4, h / n, cor, { x, y: i * (h / n), ancora: [0.5, 0], grad: 'v', forca: 0.35, raio: 0.02 }));
}

// poste de concreto com fios (usa kit curvaQ): devolve os pontos de ligação
export function fiosEntre(add, a, b, barriga, cor = COR.grafite, esp = 0.05) {
  add(traco(curvaQ(a, [(a[0] + b[0]) / 2, Math.min(a[1], b[1]) - barriga], b, 14), esp, cor, { ponta: 'seca', grad: 'liso' }));
}


// bandeirinhas (triângulos coloridos) num fio com barriga; ondulam em fila. devolve animar
export function bandeirinhas(add, x0, x1, y, { barriga = 0.7, cores = [COR.magenta, COR.amarelo, COR.turquesa, COR.laranja, COR.rosa, COR.limao], passo = 0.7, z = 0 } = {}) {
  add(traco(curvaQ([x0, y], [(x0 + x1) / 2, y - barriga * 2], [x1, y], 14), 0.04, COR.grafite, { ponta: 'seca', z }));
  const n = Math.max(3, Math.round((x1 - x0) / passo)), fl = [];
  for (let k = 0; k < n; k++) {
    const u = (k + 0.5) / n, x = x0 + (x1 - x0) * u, yy = y - barriga * 2 * u * (1 - u) * 2 * 0.5 - 0.02;
    const f = grupo('bandeirinha', [poligono([[-0.2, 0], [0.2, 0], [0, -0.46]], cores[k % cores.length], { grad: 'v', forca: 0.4 })], { x, y: yy, z: z + 0.002 });
    add(f); fl.push(f);
  }
  return (t) => fl.forEach((f, k) => { f.rotation.z = rad(9 * Math.sin(2 * Math.PI * (t / 2.4 - k * 0.09))); });
}
