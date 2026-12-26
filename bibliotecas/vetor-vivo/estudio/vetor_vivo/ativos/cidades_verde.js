// Árvores, arbustos e canteiros da família "cidades" (vista lateral, 1 u = 1 m, tronco em x = 0, raiz em y = 0, luz da esquerda).
// A folhagem é feita de blobs sobrepostos em 5 tons (kit nuvem(): do claro, em cima, ao escuro, embaixo), em três camadas que
// balançam EM FILA (a de trás lidera, a do meio atrasa, a da frente atrasa mais), com folhas que caem em laço e brilho de borda.
//
// Animação por item (camadas e pivôs):
//  - arvore redonda: tronco fixo; 3 camadas de copa com pivô no alto do tronco (rotação ±1,8° e escala, atraso de 0,18 s entre
//    elas); folhas/pétalas caem em laço (3 a 7 peças, cada uma com fase própria, descem com ease, derivam e sumem).
//  - pinheiro: 5 a 6 camadas, cada uma com pivô na ponta; amplitude cresce para baixo e a fase atrasa, como um sino de vento.
//  - palmeira: tronco curvo (balança de leve na base), copa com pivô no topo e 8 folhas que atrasam em cadeia; cocos balançam.
//  - arbusto: 2 camadas de blobs que respiram em contrafase; abelhas/borboletas voam em laços fechados (asas batem em ease).
//  - canteiro: flores com haste que ondulam em fila, borboletas, luz do poste que respira.
import {
  COR, FUNDO, tons, mistura, retangulo, circulo, elipse, poligono, caminho, traco, grupo, halo, rad,
  aleatorio, pilha, R, Rb, lote, fita, curvaQ, frac, pulso, lim, ease, claro, escuro,
  volume, recortar, brilho, blobs, pontos, sombraDeChao, esfera, arco, cadeia,
} from './cidades_base.js';
import { banco } from './cidades_rua.js';
import { naPaleta } from '../kit/cor.js'; // cor escrita direto segue a paleta do humor (kit/humor.js)
import { marcarCamada, daPeca } from '../kit/camadas.js'; // chão de parque por camada; copa, flores e brilho da planta = daPeca

const PINHO = tons(mistura(COR.verde.base, COR.turquesa.base, 0.35));
const FOLHA_PALMA = tons(mistura(COR.verde.base, COR.limao.base, 0.3));
const casca = (cor, w, h) => [retangulo(w * 0.45, h * 1.1, escuro(cor), { x: w * 0.32, y: h / 2, op: 0.9, z: 0.001 }), retangulo(w * 0.12, h, claro(cor), { x: -w * 0.34, y: h / 2, op: 0.9, z: 0.002 })];


// chão de parque (monte de grama com pílulas e flores, pedrinhas) e bokeh de luz atrás: dá cor e profundidade ao recorte
// camadas (kit/camadas.js): é o cenário da árvore, não a árvore. Colinas e lua = fundo; bokeh = ambiente; o resto (monte de grama,
// flores, cogumelos, pedrinhas) = chão. Numa cena que usa a árvore como cenário, camadaInteira() junta tudo na camada da cena.
function chaoParque(raiz, w, altura, semente, { luz = true } = {}) {
  const Rn = aleatorio(semente + 90), g = marcarCamada(grupo('chao-parque', [], { z: -0.15 }), 'chao');
  // paisagem ao fundo: duas colinas em tons de roxo e azul, lua com halo e uma nuvem baixa (cor e profundidade, sem ruído)
  const colina = (cor, alt, fase, z) => { const pts = []; for (let x = -w * 0.9; x <= w * 0.9; x += w * 0.1) pts.push([x, alt * (0.55 + 0.3 * Math.sin(x / (w * 0.35) + fase))]); pts.push([w * 0.9, -0.3], [-w * 0.9, -0.3]); return marcarCamada(poligono(pts, cor, { grad: 'v', forca: 0.5, z }), 'fundo'); };
  g.add(colina(tons(mistura(COR.anil.base, COR.azul.base, 0.4)), altura * 0.36, semente, -0.6), colina(tons(mistura(COR.roxo.base, FUNDO.noite, 0.35)), altura * 0.22, semente + 2, -0.55));
  g.add(marcarCamada(circulo(altura * 0.09, COR.areia, { x: -w * 0.62, y: altura * 0.86, grad: 'd', z: -0.58 }), 'fundo'), marcarCamada(halo(altura * 0.4, COR.areia.luz, 0.3, { x: -w * 0.62, y: altura * 0.86, z: -0.59 }), 'fundo'));
  g.add(marcarCamada(pontos(16, semente + 91, [COR.turquesa.base, COR.anil.luz, COR.rosa.base, COR.amarelo.base, COR.ciano.base], { w: w * 1.5, h: altura * 0.9, rMin: 0.3 + altura * 0.02, rMax: 1.0 + altura * 0.06, op: 0.11, x: 0, y: altura * 0.55, z: -0.2 }), 'ambiente'));
  g.add(recortar(elipse(w * 0.62, 0.7, COR.verde, { y: -0.05, grad: 'v', forca: 0.5 }), [
    retangulo(w * 1.4, 0.4, claro(COR.verde), { y: 0.35, op: 0.7, z: 0.001 }),
    pontos(34, semente + 92, [claro(COR.verde), escuro(COR.verde), COR.limao.base], { w: w * 1.1, h: 1.0, rMin: 0.04, rMax: 0.14, op: 0.9, y: 0.05, z: 0.002 }),
  ]));
  g.add(pontos(9, semente + 93, [COR.magenta, COR.amarelo, COR.branco, COR.rosa], { w: w * 1.0, h: 0.5, rMin: 0.05, rMax: 0.1, y: 0.25, z: 0.003 }));
  // dois cogumelos de chapéu vermelho com pintas e um tufo de flores azuis
  for (const [x, esc] of [[-w * 0.3, 1], [w * 0.36, 0.7]]) {
    g.add(volume(0.18 * esc, 0.34 * esc, COR.branco, { x, y: 0.05, ancora: [0.5, 0], raio: 0.05, z: 0.007 }));
    g.add(recortar(caminho([['m', x - 0.3 * esc, 0.38 * esc], ['q', x - 0.3 * esc, 0.8 * esc, x, 0.8 * esc], ['q', x + 0.3 * esc, 0.8 * esc, x + 0.3 * esc, 0.38 * esc], ['z']], COR.vermelho, { grad: 'v', forca: 0.5, z: 0.008 }), [pontos(4, 5 + Math.round(x), [tons(naPaleta('#FFFFFF'))], { w: 0.4 * esc, h: 0.2 * esc, rMin: 0.04, rMax: 0.07, x, y: 0.55 * esc, z: 0.001 })]));
  }
  g.add(pontos(6, semente + 94, [COR.azul.base, COR.ciano.base, COR.anil.luz], { w: 1.2, h: 0.3, rMin: 0.05, rMax: 0.09, x: w * 0.05, y: 0.28, z: 0.009 }));
  for (let k = 0; k < 3; k++) { const x = Rn.faixa(-w * 0.5, w * 0.5), r = Rn.faixa(0.18, 0.34); g.add(esfera(r, k % 2 ? COR.cinza : COR.anil, { x, y: 0.05 + r * 0.4, z: 0.006, especular: false })); }
  raiz.add(g);
}


// passarinho pousado (corpo, asa, cabeça, bico, olho, cauda): a cabeça balança e a cauda atrasa, em ease
function passarinho(x, y, cor, esc = 1, fase = 0) {
  const g = grupo('passarinho', [], { x, y, z: 0.5 });
  const cauda = grupo('cauda', [elipse(0.34 * esc, 0.07 * esc, escuro(cor), { x: -0.3 * esc, grad: 'v' })], { x: -0.2 * esc, y: 0.02 * esc });
  const cabeca = grupo('cabeca', [circulo(0.16 * esc, cor, { grad: 'd' }), poligono([[0.14 * esc, 0.03 * esc], [0.34 * esc, -0.03 * esc], [0.14 * esc, -0.07 * esc]], COR.laranja, { grad: 'liso', z: 0.001 }), circulo(0.035 * esc, COR.tinta, { x: 0.05 * esc, y: 0.04 * esc, grad: 'liso', z: 0.002 }), circulo(0.012 * esc, tons(naPaleta('#FFFFFF')), { x: 0.06 * esc, y: 0.05 * esc, grad: 'liso', z: 0.003 })], { x: 0.17 * esc, y: 0.16 * esc });
  const asa = grupo('asa', [elipse(0.2 * esc, 0.1 * esc, claro(cor), { grad: 'v' })], { x: -0.02 * esc, y: 0.0, z: 0.002 });
  g.add(cauda, elipse(0.26 * esc, 0.17 * esc, cor, { grad: 'd', forca: 0.5 }), elipse(0.16 * esc, 0.1 * esc, COR.branco, { x: 0.08 * esc, y: -0.06 * esc, grad: 'v', z: 0.001 }), asa, cabeca);
  g.add(traco([[0, -0.15 * esc], [0, -0.3 * esc]], 0.03 * esc, COR.grafite, { ponta: 'seca', z: -0.001 }));
  return { raiz: g, animar: (t) => { const u = Math.sin(2 * Math.PI * (t / 2.6 + fase)); cabeca.rotation.z = rad(14 * (u > 0.6 ? ease.out((u - 0.6) / 0.4) : 0) - 6 * Math.sin(2 * Math.PI * (t / 5 + fase))); cauda.rotation.z = rad(6 * Math.sin(2 * Math.PI * (t / 2.6 + fase - 0.12))); asa.rotation.z = rad(-5 * Math.max(0, Math.sin(2 * Math.PI * (t / 7 + fase)))); } };
}

// folha ou pétala que cai: peça pequena com rotação, deriva lateral e fade
function folhasQueCaem(add, cor, n, w, h, y0, semente) {
  const Rn = aleatorio(semente), itens = [];
  for (let i = 0; i < n; i++) {
    const m = add(elipse(0.16, 0.07, cor, { grad: 'v', z: 0.03 }));
    m.material = m.material.clone(); m.material.transparent = true;
    itens.push({ m, x0: Rn.faixa(-w / 2, w / 2), per: Rn.faixa(5, 9), fase: Rn.n(), giro: Rn.faixa(120, 260) * (Rn.sim() ? 1 : -1) });
  }
  return (t) => itens.forEach((o) => {
    const u = frac(t / o.per + o.fase), e = ease.in(u) * 0.35 + u * 0.65;
    o.m.position.set(o.x0 + Math.sin(u * 6.2 + o.fase * 6) * 0.8 + u * 1.2, y0 - e * (y0 - 0.1), o.m.position.z);
    o.m.rotation.z = rad(o.giro * u); o.m.material.opacity = Math.min(1, u * 8) * (1 - ease.in(lim((u - 0.85) / 0.15)));
  });
}

// ===================================================================== árvore redonda
export function arvoreRedonda({ semente = 1, cor = COR.verde, escala = 1, frutos = null, folhasCaindo = true, passaro = true } = {}) {
  const Rn = aleatorio(semente), raiz = grupo('arvore-redonda'), add = pilha(raiz, 0.01), E = escala;
  const ht = 3.6 * E, raio = Rn.faixa(4.0, 4.7) * E;
  add(sombraDeChao(raio * 1.7, 0.35, { y: 0.02, z: -0.2 }));
  chaoParque(raiz, raio * 1.8, ht + raio * 1.8, semente);
  // raízes aparentes, tronco recortado com casca, galhos
  for (const s of [-1, 1]) add(fita(curvaQ([s * 0.3 * E, 0.7 * E], [s * 0.7 * E, 0.2 * E], [s * 1.4 * E, 0], 6), (u) => 0.4 * E * (1 - u * 0.7), COR.marrom, { grad: 'liso' }));
  const tronco = recortar(poligono([[-0.62 * E, 0], [0.62 * E, 0], [0.3 * E, ht], [-0.3 * E, ht]], COR.marrom, { grad: 'h', forca: 0.6 }), [...casca(COR.marrom, 1.2 * E, ht), lote(Array.from({ length: 7 }, (_, k) => ({ x: -0.5 * E + (k % 3) * 0.35 * E, y: 0.4 * E + k * 0.4 * E, w: 0.28 * E, h: 0.05 * E, cor: escuro(COR.marrom) })), { forca: 0.05, z: 0.003 })]);
  add(tronco);
  add(fita(curvaQ([0, ht - 0.3], [-0.5 * E, ht + 0.8 * E], [-1.4 * E, ht + 1.6 * E], 6), 0.34 * E, COR.marrom, { grad: 'liso', z: 0.001 }));
  add(fita(curvaQ([0, ht - 0.3], [0.5 * E, ht + 0.9 * E], [1.3 * E, ht + 1.8 * E], 6), 0.3 * E, COR.marrom, { grad: 'liso', z: 0.001 }));
  // copa: 3 camadas de blobs em pivôs no alto do tronco (de trás para a frente: escura, média, clara)
  const cp = grupo('copa', [], { x: 0, y: ht, z: 0.1 });
  const cy = raio * 0.55;
  const tras = daPeca(blobs(Math.round(60 * E + 30), semente + 1, tons(mistura(cor.base, COR.roxo.base, 0.3)), { w: raio * 2.2, h: raio * 1.8, rMin: raio * 0.2, rMax: raio * 0.4, y: cy - 0.1, z: 0.0 }));
  const meio = daPeca(blobs(Math.round(80 * E + 30), semente + 2, cor, { w: raio * 2.0, h: raio * 1.7, rMin: raio * 0.16, rMax: raio * 0.34, y: cy + 0.1, z: 0.02 }));
  const frente = daPeca(blobs(Math.round(44 * E + 20), semente + 3, tons(mistura(cor.base, COR.limao.base, 0.35)), { w: raio * 1.5, h: raio * 1.2, rMin: raio * 0.1, rMax: raio * 0.24, x: -raio * 0.18, y: cy + raio * 0.18, z: 0.04 }));
  cp.add(tras, meio, frente);
  cp.add(arco(raio * 0.86, raio * 0.98, 118, 168, tons(cor.luz), { x: 0, y: cy, op: 0.7, z: 0.07 }));
  cp.add(daPeca(pontos(26, semente + 7, [claro(cor), tons(naPaleta('#FFFFFF'))], { w: raio * 1.7, h: raio * 1.4, rMin: 0.03 * E, rMax: 0.09 * E, op: 0.6, x: -raio * 0.1, y: cy + raio * 0.15, z: 0.08 })));
  if (frutos) cp.add(daPeca(pontos(14, semente + 11, [frutos, claro(frutos)], { w: raio * 1.6, h: raio * 1.3, rMin: 0.1 * E, rMax: 0.2 * E, x: 0, y: cy, z: 0.09 })));
  add(cp);
  const pas = passaro ? passarinho(-1.35 * E, ht + 1.62 * E, COR.turquesa, E, semente * 0.1) : { raiz: grupo('sem-passaro'), animar: () => {} }; raiz.add(pas.raiz);
  const cai = folhasCaindo ? folhasQueCaem(add, claro(cor), 6, raio * 1.6, 1, ht + raio, semente + 13) : () => {};
  return { raiz, altura: ht + raio * 1.8, animar: (t) => {
    const a = cadeia(t, 3, (u) => Math.sin(2 * Math.PI * u / 3.4), { atraso: 0.18 });
    tras.rotation.z = rad(1.2 * a[0]); meio.rotation.z = rad(1.8 * a[1]); frente.rotation.z = rad(2.4 * a[2]);
    meio.position.x = 0.1 * a[1]; frente.position.x = -raio * 0.18 + 0.18 * a[2];
    const r = 1 + 0.016 * Math.sin(2 * Math.PI * t / 4.1); meio.scale.set(r, 1 / r, 1);
    cai(t); pas.animar(t);
  } };
}

// ===================================================================== pinheiro (camadas de triângulos recortados, sino de vento)
export function pinheiro({ semente = 1, cor = PINHO, tiers = 5, altura = 15, passaro = true } = {}) {
  const Rn = aleatorio(semente), raiz = grupo('pinheiro'), add = pilha(raiz, 0.01);
  const tronco = 1.8;
  add(sombraDeChao(altura * 0.4, 0.35, { y: 0.02, z: -0.2 }));
  chaoParque(raiz, altura * 0.5, altura, semente);
  add(recortar(retangulo(0.9, tronco + 1.6, COR.marrom, { ancora: [0.5, 0], grad: 'h', forca: 0.6 }), [retangulo(0.4, 4, escuro(COR.marrom), { x: 0.3, op: 0.9, z: 0.001 }), retangulo(0.1, 4, claro(COR.marrom), { x: -0.34, op: 0.9, z: 0.002 })]));
  const pivos = [];
  const hT = (altura - tronco) / (tiers * 0.62 + 0.38);
  for (let i = 0; i < tiers; i++) {
    const f = i / (tiers - 1 || 1), w = (7.2 - 4.6 * f) * (altura / 15) * Rn.faixa(0.95, 1.05), y0 = tronco + i * hT * 0.62, h = hT;
    const p = grupo('camada', [], { x: 0, y: y0 + h, z: 0.02 + i * 0.02 });
    const ramos = [];
    for (let k = 1; k < 6; k++) { const yy = -h * k / 6; ramos.push({ x: -w * (0.5 * (1 - k / 6.4)), y: yy, w: w * (1 - k / 6.4), h: 0.08, cor: escuro(cor) }); }
    p.add(recortar(poligono([[-w / 2, -h], [w / 2, -h], [0, 0]], cor, { grad: 'h', forca: 0.55 }), [
      poligono([[w / 2, -h], [0, 0], [w * 0.05, -h]], escuro(cor), { grad: 'v', forca: 0.4, op: 0.95, z: 0.001 }),
      poligono([[-w * 0.4, -h * 0.9], [-w * 0.08, -h * 0.45], [-w * 0.01, -h * 0.88]], claro(cor), { grad: 'liso', op: 0.6, z: 0.002 }),
      lote(ramos, { forca: 0.05, z: 0.003 }),
      retangulo(w, h * 0.16, escuro(cor), { y: -h * 0.92, op: 0.45, z: 0.004 }),
    ]));
    p.add(daPeca(pontos(5, semente + i, [COR.amarelo.luz, COR.coral.base], { w: w * 0.5, h: h * 0.4, rMin: 0.07, rMax: 0.14, y: -h * 0.75, z: 0.01 })));
    raiz.add(p); pivos.push(p);
  }
  const pas = passaro ? passarinho(2.3, tronco + hT * 1.1, COR.laranja, 0.9, 0.3) : { raiz: grupo('sem-passaro'), animar: () => {} }; raiz.add(pas.raiz);
  return { raiz, altura, animar: (t) => { pivos.forEach((p, i) => { p.rotation.z = rad(Math.sin(2 * Math.PI * (t / 3.2 - i * 0.09)) * (0.9 + i * 0.4)); }); pas.animar(t); } };
}

// ===================================================================== palmeira
export function palmeira({ semente = 1, lado = 1, altura = 10.5 } = {}) {
  const Rn = aleatorio(semente), raiz = grupo('palmeira'), add = pilha(raiz, 0.01);
  const curv = Rn.faixa(1.6, 2.4) * lado;
  add(sombraDeChao(7, 0.35, { y: 0.02, z: -0.2 }));
  chaoParque(raiz, 8, altura + 4, semente);
  const pts = curvaQ([0, 0], [-curv * 0.35, altura * 0.5], [curv, altura], 14);
  add(recortar(fita(pts, (s) => 1.0 - 0.45 * s, COR.marrom, { grad: 'h', forca: 0.6 }), [
    lote(pts.slice(1).map(([x, y], i) => ({ x: x - (0.95 - 0.45 * ((i + 1) / 14)) / 2, y: y - 0.05, w: 0.95 - 0.45 * ((i + 1) / 14), h: 0.13, cor: escuro(COR.marrom) })), { forca: 0.05, z: 0.002 }),
    fita(pts.map(([x, y]) => [x + 0.28 * (1 - y / altura * 0.4) * 1, y]), (s) => 0.32 * (1 - s * 0.5), escuro(COR.marrom), { grad: 'liso', op: 0.7, z: 0.001 }),
    fita(pts.map(([x, y]) => [x - 0.3, y]), (s) => 0.1, claro(COR.marrom), { grad: 'liso', op: 0.8, z: 0.003 }),
  ]));
  const topo = pts[pts.length - 1];
  const copa = grupo('copa-palma', [], { x: topo[0], y: topo[1], z: 0.2 });
  const folhas = [];
  [165, 135, 105, 75, 45, 15, 192, -12].forEach((a, k) => {
    const L = Rn.faixa(5.0, 6.4) * (k > 5 ? 0.9 : 1), r = rad(a), caida = k > 5 ? 3.6 : 2.2, fp = [];
    for (let i = 0; i <= 12; i++) { const s = i / 12; fp.push([Math.cos(r) * L * s, Math.sin(r) * L * s * 0.75 - caida * s * s + 0.25 * Math.sin(s * 3)]); }
    const cor = k % 2 ? COR.verde : FOLHA_PALMA;
    const larg = (s) => 0.1 + 1.55 * Math.sin(Math.PI * Math.pow(s, 0.8)) * (1 - 0.25 * s);
    const lamina = recortar(fita(fp, larg, cor, { grad: 'v', forca: 0.55 }), [
      fita(fp.map(([x, y]) => [x, y - 0.35]), (s) => larg(s) * 0.45, escuro(cor), { grad: 'liso', op: 0.55, z: 0.001 }),
      traco(fp, 0.12, escuro(COR.verde), { ponta: 'seca', grad: 'liso', z: 0.002 }),
      lote(fp.slice(1, 11).map(([x, y], i) => ({ x: x - 0.04, y: y - larg((i + 1) / 12) * 0.45, w: 0.08, h: larg((i + 1) / 12) * 0.9, cor: claro(cor) })), { forca: 0.05, z: 0.003 }),
    ]);
    const f = grupo('folha', [lamina], { z: k * 0.004 }); copa.add(f); folhas.push([f, k]);
  });
  const cocos = [[-0.5, -0.4], [0.5, -0.45], [0, -0.7]].map(([x, y], i) => esfera(0.36, COR.marrom, { x, y, z: 0.1 + i * 0.01 }));
  cocos.forEach((c) => copa.add(c));
  add(copa);
  const pas = passarinho(topo[0] + 0.7, topo[1] + 0.9, COR.rosa, 1.0, 0.6); raiz.add(pas.raiz);
  return { raiz, altura: altura + 5, animar: (t) => {
    pas.animar(t);
    folhas.forEach(([f, k]) => { f.rotation.z = rad(Math.sin(2 * Math.PI * (t / 3.5 - k * 0.07)) * 4.5); });
    copa.rotation.z = rad(Math.sin(2 * Math.PI * t / 6) * 1.5);
    cocos.forEach((c, i) => { c.rotation.z = rad(6 * Math.sin(2 * Math.PI * (t / 2.6 - i * 0.2))); });
  } };
}

// ===================================================================== arbusto
export function arbusto({ semente = 1, cor = COR.verde, flores = [COR.magenta, COR.amarelo], largura = 3.4, aparado = false } = {}) {
  const Rn = aleatorio(semente), raiz = grupo('arbusto'), add = pilha(raiz, 0.01);
  add(sombraDeChao(largura * 1.2, 0.35, { y: 0.02, z: -0.2 }));
  chaoParque(raiz, largura * 1.3, largura, semente);
  let camadas = [];
  if (aparado) {
    const w = largura, h = largura * 0.62;
    add(recortar(retangulo(w, h, cor, { ancora: [0.5, 0], raio: 0.7, grad: 'd', forca: 0.55 }), [
      retangulo(w * 0.34, h * 1.3, escuro(cor), { x: w * 0.36, y: h / 2, raio: 0.5, op: 0.9, z: 0.001 }), retangulo(w * 0.7, 0.35, claro(cor), { x: -w * 0.1, y: h - 0.4, raio: 0.17, op: 0.7, z: 0.002 }),
      daPeca(pontos(40, semente + 4, [escuro(cor), claro(cor), tons(mistura(cor.base, COR.limao.base, 0.4))], { w: w * 0.95, h: h * 0.9, rMin: 0.06, rMax: 0.18, op: 0.8, x: 0, y: h / 2, z: 0.003 })),
    ]));
    for (let i = 0; i < 5; i++) add(circulo(largura * 0.12, cor, { x: -largura * 0.4 + i * largura * 0.2, y: h - 0.05, grad: 'd', forca: 0.5, z: 0.004 }));
  } else {
    const b1 = daPeca(blobs(36, semente + 1, tons(mistura(cor.base, COR.roxo.base, 0.25)), { w: largura * 1.05, h: largura * 0.7, rMin: largura * 0.08, rMax: largura * 0.17, y: largura * 0.32 }));
    const b2 = daPeca(blobs(40, semente + 2, cor, { w: largura * 0.95, h: largura * 0.62, rMin: largura * 0.06, rMax: largura * 0.15, x: -largura * 0.05, y: largura * 0.36, z: 0.02 }));
    add(b1); add(b2);
    add(daPeca(pontos(20, semente + 3, [claro(cor), tons(naPaleta('#FFFFFF'))], { w: largura * 0.8, h: largura * 0.5, rMin: 0.03, rMax: 0.08, op: 0.6, x: -largura * 0.1, y: largura * 0.4, z: 0.03 })));
    camadas = [b1, b2];
  }
  if (flores) {
    add(daPeca(pontos(14, semente + 6, flores.map((c) => c), { w: largura * 0.85, h: largura * 0.4, rMin: 0.09, rMax: 0.17, x: 0, y: largura * 0.36, z: 0.05 })));
    add(daPeca(pontos(10, semente + 7, [tons(naPaleta('#FFFFFF')), COR.amarelo.luz], { w: largura * 0.85, h: largura * 0.4, rMin: 0.03, rMax: 0.06, x: 0, y: largura * 0.36, z: 0.06 })));
  }
  // borboleta em laço fechado (asas batem em ease)
  const asaE = grupo('asa-e', [elipse(0.2, 0.12, COR.laranja, { x: -0.2, grad: 'd' })]), asaD = grupo('asa-d', [elipse(0.2, 0.12, COR.laranja, { x: 0.2, grad: 'd' })]);
  const bor = grupo('borboleta', [asaE, asaD, circulo(0.06, COR.grafite, { grad: 'liso', z: 0.001 })], { z: 0.1 });
  raiz.add(bor);
  const fase = Rn.n();
  const pas = passarinho(largura * 0.28, largura * 0.62, COR.azul, 0.7, 0.2); raiz.add(pas.raiz);
  return { raiz, altura: largura * 0.6, animar: (t) => {
    pas.animar(t);
    camadas.forEach((c, i) => { c.scale.set(1 + 0.014 * Math.sin(2 * Math.PI * (t / 3 - i * 0.12)), 1 + 0.02 * Math.sin(2 * Math.PI * (t / 3 - i * 0.12 + 0.25)), 1); });
    if (aparado) raiz.scale.y = 1 + 0.01 * Math.sin(2 * Math.PI * t / 3);
    const a = 2 * Math.PI * (t / 5 + fase);
    bor.position.set(Math.sin(a) * largura * 0.55, largura * 0.75 + Math.sin(a * 2) * 0.35, 0.1); bor.rotation.z = rad(14 * Math.cos(a));
    const k = Math.sin(2 * Math.PI * (t * 2.2 + fase)), w = 0.35 + 0.65 * Math.abs(k); asaE.scale.x = w; asaD.scale.x = w;
  } };
}

// ===================================================================== canteiro com banco, flores com haste, luminária e borboletas
export function canteiro({ semente = 1 } = {}) {
  const Rn = aleatorio(semente), raiz = grupo('canteiro'), add = pilha(raiz, 0.01), anim = [];
  // calçada com juntas = chão (kit/camadas.js); arbustos, flores, banco, lixeira, poste e muda formam o canteiro (a peça)
  add(marcarCamada(R(14, 0.5, tons(mistura(COR.cinza.base, COR.branco.base, 0.5)), -6.5, -0.5, { grad: 'v', forca: 0.3 }), 'chao'));
  const juntas = [];
  for (let k = 1; k < 14; k++) juntas.push({ x: -6.5 + k, y: -0.5, w: 0.07, h: 0.5, cor: escuro(COR.cinza) });
  add(marcarCamada(lote(juntas, { forca: 0.05, z: 0.001 }), 'chao'));
  const a1 = arbusto({ semente: semente + 2, largura: 3.0, flores: [COR.rosa, COR.amarelo] }); a1.raiz.position.set(-2.8, 0, -0.1);
  const a2 = arbusto({ semente: semente + 3, cor: COR.limao, largura: 2.6, flores: null, aparado: true }); a2.raiz.position.set(1.8, 0, -0.1);
  raiz.add(a1.raiz, a2.raiz); anim.push(a1.animar, a2.animar);
  // canteiro de terra com pílulas e flores com haste que ondulam em fila
  add(recortar(retangulo(5.6, 0.9, COR.marrom, { x: -5.3, y: 0, ancora: [0, 0], raio: 0.2, grad: 'v', forca: 0.45 }), [retangulo(5.6, 0.28, escuro(COR.marrom), { x: -2.5, y: 0.14, op: 0.7, z: 0.001 }), daPeca(pontos(30, semente + 5, [escuro(COR.marrom), claro(COR.marrom)], { w: 5.4, h: 0.7, rMin: 0.04, rMax: 0.1, x: -2.5, y: 0.45, z: 0.002 }))]));
  const flores = [];
  for (let k = 0; k < 12; k++) {
    const x = -5.0 + k * 0.46 + Rn.faixa(-0.1, 0.1), h = Rn.faixa(0.7, 1.7), c = Rn.escolher([COR.magenta, COR.amarelo, COR.rosa, COR.laranja, COR.coral]);
    const f = grupo('flor', [traco([[0, 0], [0, h]], 0.07, COR.verde, { ponta: 'seca', grad: 'liso' }), elipse(0.18, 0.07, COR.verde, { x: 0.15, y: h * 0.4, rot: 25, grad: 'liso', z: 0.001 }), circulo(0.27, c, { y: h, grad: 'r', forca: 0.5, z: 0.002 }), circulo(0.1, COR.amarelo, { y: h, grad: 'liso', z: 0.003 })], { x, y: 0.8, z: 0.02 + k * 0.001 });
    raiz.add(f); flores.push([f, k]);
  }
  anim.push((t) => flores.forEach(([f, k]) => { f.rotation.z = rad(5 * Math.sin(2 * Math.PI * (t / 2.8 - k * 0.1))); }));
  const bn = banco({ cor: Rn.escolher([COR.marrom, COR.azul]) }); bn.raiz.position.set(1.4, 0, 0.1); bn.raiz.scale.z = 0.1; raiz.add(bn.raiz);
  const lx = 4.1;
  add(volume(0.8, 1.0, COR.verde, { x: lx, y: 0, ancora: [0.5, 0], raio: 0.12 })); add(retangulo(0.5, 0.08, COR.grafite, { x: lx, y: 0.5, z: 0.002 }));
  add(volume(0.9, 0.18, escuro(COR.verde), { x: lx, y: 1.0, ancora: [0.5, 0], raio: 0.05, z: 0.003 }));
  add(traco([[5.4, 0], [5.4, 3.0]], 0.14, COR.grafite, { ponta: 'seca' })); add(volume(0.5, 0.4, COR.grafite, { x: 5.4, y: 3.0, ancora: [0.5, 0], raio: 0.12, z: 0.002 })); add(circulo(0.3, COR.amarelo, { x: 5.4, y: 3.2, grad: 'r', z: 0.004 }));
  const hl = add(daPeca(halo(3.2, COR.amarelo.luz, 0.5, { x: 5.4, y: 3.2, z: 0.005 })));
  anim.push((t) => { hl.material.opacity = 0.35 + 0.2 * pulso(t, 4.4); hl.scale.setScalar(1 + 0.05 * Math.sin(2 * Math.PI * t / 3)); });
  const mud = arvoreRedonda({ semente: semente + 9, escala: 0.62, cor: COR.verde, folhasCaindo: true }); mud.raiz.position.set(7.2, 0, -0.2);
  raiz.add(mud.raiz); anim.push(mud.animar);
  return { raiz, altura: 8, animar: (t) => anim.forEach((f) => f(t)) };
}

export const VERDE = { arvoreRedonda, pinheiro, palmeira, arbusto, canteiro };
