// Astros da família `espaco` (v2): planeta rochoso, gigante gasoso com anéis, planeta oceano, Lua em fases, estrela (Sol) e os
// planetas pequenos do sistema solar. Escala livre (planeta de raio ~1,5). Luz de cima, à esquerda.
// Todos seguem o mesmo molde de acabamento: corpo recortado com volume (corpoEsferico), 3 camadas de detalhe presas à superfície que gira,
// luz de borda e especular, halo em anéis que respira, órbita tracejada que desfila, brilhos de 4 pontas, pontilhado e bokeh.
// CAMADAS (kit/camadas.js): céu = fundo; brilhos de 4 pontas soltos em volta = ambiente; luas e órbita tracejada = contexto (dão o "sistema",
// o astro vive sem elas); corpo recortado com o grão, anéis, raios e o halo que respira (o brilho do próprio astro) = daPeca: são do astro e
// vão com ele para a camada em que a cena o puser (sem marca acima, são o assunto).
import { COR, tons, mistura, naPaleta } from '../kit/cor.js';
import { circulo, elipse, retangulo, poligono, caminho, traco, grupo, pivo, halo, rad } from '../kit/forma.js';
import { recortar, brilho, arco, listras, pontos, nuvem, estrela4 } from '../kit/detalhe.js';
import { aleatorio } from '../kit/aleatorio.js';
import { ease, ciclo, vaiEVolta } from '../kit/anim.js';
import { marcarCamada, daPeca } from '../kit/camadas.js'; // separa o cenário da peça
import { TAU, lim, suave, mod, T, luzDe, sobraDe, senP, cosP, pulso, graus, soltar, opacidade, arcoAnel, crescente, faixaEsfera, cinta, mancha, crateraRica, corpoEsferico, ceuEstrelado, haloRespirando, orbitaTracejada, brilhosPulsando } from './espaco_base.js';

const sorteioEsfera = (R, n, lonMax = 180, latMax = 0.9) => Array.from({ length: n }, () => ({ lon: R.faixa(-lonMax, lonMax), lat: graus(Math.asin(R.faixa(-latMax, latMax))) }));
// rotação do planeta: um giro por loop, com leve variação de velocidade (nunca perfeitamente linear) que fecha em 0 e em 1
const giroSuave = (t, P, giros = 1) => { const c = ciclo(t, P); return 360 * giros * (c + 0.035 * Math.sin(TAU * c)); };

// ---------------------------------------------------------------- lua pequena com crateras (para luas em órbita)
function luaMini(r, cor, semente) {
  const R = aleatorio(semente), c = corpoEsferico(r, cor, { incl: 0, sombra: 0.5 }), tom = tons(cor);
  const m = c.prender(mancha(1, R, tons(cor.sombra), { grad: 'liso', op: 0.5 }, { irreg: 0.3 }), R.faixa(-30, 10), R.faixa(-20, 30), r * 0.5, r * 0.36);
  for (let i = 0; i < 5; i++) c.prender(crateraRica(tom, i === 0), R.faixa(-55, 55), R.faixa(-50, 50), r * R.faixa(0.12, 0.3));
  c.girar(0);
  return c.montar();
}

// ---------------------------------------------------------------- planeta rochoso
const ROCHOSOS = {
  cinza: { cor: T(naPaleta('#B0A5AE')), mar: COR.grafite, claro: COR.branco, aura: COR.anil, aura2: COR.azul, eixo: 6, n: [4, 10, 18, 30], polo: false, raios: true, fonte: COR.amarelo, acentos: [[COR.ciano, 0.3, 3], [COR.marrom, 0.4, 4], [COR.areia, 0.35, 4]] },
  ferrugem: { cor: T(naPaleta('#D4623F')), mar: T(naPaleta('#8A3A33')), claro: COR.areia, aura: COR.magenta, aura2: COR.laranja, eixo: -9, n: [3, 8, 14, 26], polo: true, raios: false, fonte: COR.laranja, acentos: [[COR.turquesa, 0.28, 3], [COR.roxo, 0.4, 4], [COR.amarelo, 0.3, 3]] },
  violeta: { cor: COR.roxo, mar: COR.anil, claro: COR.magenta, aura: COR.azul, aura2: COR.turquesa, eixo: 14, n: [4, 9, 16, 28], polo: false, raios: false, fonte: COR.turquesa, acentos: [[COR.ciano, 0.32, 4], [COR.rosa, 0.35, 4], [COR.limao, 0.25, 2]] },
};

export function planetaRochoso({ tipo = 'cinza', semente = 1, cenario = true } = {}) {
  const R = aleatorio(semente), C = ROCHOSOS[tipo] || ROCHOSOS.cinza, r = 1.6, P = 16;
  const raiz = grupo('planeta-rochoso');
  const corpo = corpoEsferico(r, C.cor, { incl: 12, eixo: C.eixo });
  const tom = tons(C.cor);
  // camada 1: relevo grande (mares escuros, planícies claras) em 2 tons cada
  sorteioEsfera(R, 5).forEach((p) => { const A = R.faixa(0.3, 0.55), B = A * R.faixa(0.5, 0.8); corpo.prender(mancha(1, R, tons(C.mar.base), { grad: 'liso', op: 0.55 }, { irreg: 0.3 }), p.lon, p.lat, A, B); corpo.prender(mancha(0.66, R, tons(C.mar.sombra), { grad: 'liso', op: 0.5 }, { irreg: 0.3 }), p.lon + 4, p.lat - 3, A, B); });
  sorteioEsfera(R, 5).forEach((p) => { const A = R.faixa(0.25, 0.45); corpo.prender(mancha(1, R, luzDe(C.claro), { grad: 'liso', op: 0.32 }, { irreg: 0.3 }), p.lon, p.lat, A, A * R.faixa(0.5, 0.8)); });
  C.acentos.forEach(([cc, op, n]) => sorteioEsfera(R, n).forEach((p) => { const A = R.faixa(0.2, 0.42); corpo.prender(mancha(1, R, tons(cc.base), { grad: 'liso', op }, { irreg: 0.3 }), p.lon, p.lat, A, A * R.faixa(0.45, 0.8)); corpo.prender(mancha(0.5, R, luzDe(cc), { grad: 'liso', op: op * 0.8, z: 0.001 }, { irreg: 0.3 }), p.lon - 3, p.lat + 3, A, A * 0.6); }));
  // camada 2: cordilheiras (pílulas em fileira) e rachaduras
  for (let i = 0; i < 4; i++) {
    const g = grupo('serra');
    for (let j = 0; j < 7; j++) g.add(retangulo(0.34, 0.09, tons(C.mar.sombra), { x: (j - 3) * 0.3, y: Math.sin(j * 0.9 + i) * 0.1, rot: 12 * Math.sin(j + i), raio: 0.04, grad: 'liso', op: 0.6, z: j * 0.0005 }));
    const p = { lon: R.faixa(-150, 150), lat: R.faixa(-45, 45) };
    corpo.prender(g, p.lon, p.lat, 0.55, 0.45);
  }
  // cânions (rachadura longa com paredes claras) e campos de dunas (pílulas curvas agrupadas)
  for (let i = 0; i < 3; i++) { const pts = []; let x = -0.9, y = 0; for (let j = 0; j < 8; j++) { pts.push([x, y]); x += 0.26; y += R.faixa(-0.12, 0.12); } corpo.prender(grupo('canion', [traco(pts, 0.13, luzDe(C.claro), { grad: 'liso', op: 0.55 }), traco(pts, 0.075, tons(C.mar.sombra), { grad: 'liso', z: 0.001, op: 0.85 }), traco(pts.map(([px, py]) => [px + 0.02, py - 0.02]), 0.025, tons(COR.tinta.base), { grad: 'liso', z: 0.002, op: 0.8 })]), R.faixa(-150, 150), R.faixa(-45, 45), 0.5, 0.5); }
  for (let i = 0; i < 3; i++) { const g = grupo('dunas'); for (let j = 0; j < 6; j++) g.add(retangulo(0.32, 0.06, luzDe(C.claro), { x: (j % 3 - 1) * 0.38, y: (j >> 1) * 0.14 - 0.14, rot: 8 * Math.sin(j + i), raio: 0.03, grad: 'liso', op: 0.55, z: j * 0.0005 })); corpo.prender(g, R.faixa(-150, 150), R.faixa(-50, 50), 0.5, 0.4); }
  // camada 3: crateras em 3 escalas (as grandes têm pico central e arco de luz)
  C.n.forEach((num, esc) => sorteioEsfera(R, num).forEach((p) => { const a = [0.36, 0.19, 0.1, 0.05][esc] * R.faixa(0.75, 1.25); corpo.prender(crateraRica(tom, esc === 0), p.lon, p.lat, a, a); }));
  // raios de ejeção de uma cratera grande (Lua e Mercúrio têm raiadas assim)
  if (C.raios) {
    const g = grupo('raios');
    for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU + R.faixa(-0.1, 0.1), L = R.faixa(1.4, 3); g.add(poligono([[0, -0.05], [Math.cos(a) * L, Math.sin(a) * L - 0.06], [Math.cos(a) * L, Math.sin(a) * L + 0.06], [0, 0.05]], luzDe(C.claro), { grad: 'liso', op: 0.55, z: i * 0.0003 })); }
    corpo.prender(g, -35, 18, 0.36, 0.36);
  }
  if (C.polo) { corpo.prender(grupo('calota', [circulo(1, COR.branco, { grad: 'v', forca: 0.4 }), circulo(0.7, luzDe(COR.ciano), { y: -0.1, z: 0.001, grad: 'liso', op: 0.4 })]), 0, 80, 0.62, 0.5); corpo.prender(grupo('calota2', [circulo(1, COR.branco, { grad: 'v', forca: 0.4 })]), 100, -78, 0.5, 0.4); }
  if (tipo === 'violeta') {
    // rachaduras que brilham e lagos de lava: peças próprias presas à superfície
    for (let i = 0; i < 5; i++) { const pts = []; let x = 0, y = 0; for (let j = 0; j < 6; j++) { pts.push([x, y]); x += R.faixa(0.2, 0.5); y += R.faixa(-0.35, 0.35); } const g = grupo('rachadura', [traco(pts, 0.1, T(COR.magenta.sombra), { grad: 'liso' }), traco(pts, 0.045, luzDe(COR.turquesa), { grad: 'liso', z: 0.001 })]); corpo.prender(g, R.faixa(-140, 140), R.faixa(-50, 50), 0.5, 0.5); }
    sorteioEsfera(R, 4).forEach((p) => corpo.prender(grupo('lago', [mancha(1, R, COR.magenta, { grad: 'r', forca: 0.5 }), mancha(0.6, R, luzDe(COR.laranja), { z: 0.001, grad: 'liso', op: 0.9 })]), p.lon, p.lat, 0.24, 0.17));
  }
  // camadas fixas: grão da superfície em 2 tamanhos
  const grao = [pontos(70, semente + 3, [luzDe(C.claro), tom.luz, tom.sombra], { w: r * 2, h: r * 2, rMin: 0.015, rMax: 0.04, op: 0.5, z: 0.1 }), pontos(26, semente + 8, [C.fonte.luz, COR.branco.base], { w: r * 1.8, h: r * 1.8, rMin: 0.03, rMax: 0.06, op: 0.35, z: 0.11 })];
  grao.forEach((g) => corpo.fixo(g));
  const corpoG = daPeca(corpo.montar());
  // luas pequenas (irregulares, em órbita inclinada) e a órbita tracejada
  const rotOrb = -16, aOrb = r * 2.45, bOrb = aOrb * 0.38;
  const luas = [0, 1, 2].map((i) => { const m = marcarCamada(luaMini(0.2 - i * 0.04, [T(naPaleta('#C9B6D8')), COR.areia, COR.turquesa][i], semente + 20 + i), 'contexto'); raiz.add(m); return { m, k: [2, 3, 1][i], fase: i * 2.1 }; });
  const orb = orbitaTracejada(aOrb, bOrb, { cor: C.aura, rot: rotOrb, z: -0.2, periodo: P });
  const halos = haloRespirando(r * 1.08, 6, [T(C.aura.base), T(C.aura2.base), T(C.aura.base)], 0.085, { z: -0.5, periodo: P });
  const ceu = ceuEstrelado(semente, { w: 10, h: 8, periodo: P, z: -0.9, brilhos: 3, cores: [COR.branco, luzDe(C.aura), C.fonte], bokeh: 2, neblina: ({ cinza: [COR.anil, COR.turquesa, COR.magenta], ferrugem: [COR.magenta, COR.laranja, COR.roxo], violeta: [COR.azul, COR.turquesa, COR.rosa] })[tipo] });
  const bril = brilhosPulsando([[-r * 1.9, r * 1.45, 0.24], [r * 2.0, r * 1.2, 0.17], [-r * 2.2, -r * 1.1, 0.13]], { periodo: P });
  if (cenario) raiz.add(ceu.raiz);
  raiz.add(daPeca(halos.raiz), marcarCamada(orb.raiz, 'contexto'), corpoG, marcarCamada(bril.raiz, 'ambiente'));
  corpo.girar(0);
  return {
    raiz,
    animar: (t) => {
      corpo.girar(giroSuave(t, P));
      corpo.giro.rotation.z = rad(C.eixo + 2.4 * senP(t - 0.3, P, 1, 0.5));
      grao[0].position.x = 0.08 * senP(t, P, 1, 0.3); grao[1].position.x = -0.12 * senP(t - 0.2, P, 1, 1.1);
      raiz.position.y = 0.07 * senP(t, P, 1);
      const c = Math.cos(rad(rotOrb)), s = Math.sin(rad(rotOrb));
      luas.forEach((l, i) => { const a = TAU * ((l.k * t) / P) + l.fase, x = Math.cos(a) * aOrb, y = Math.sin(a) * bOrb; l.m.position.set(x * c - y * s, x * s + y * c, Math.sin(a) > 0 ? -0.3 : 0.5); l.m.rotation.z = rad(20 * senP(t, P, 1, i)); });
      halos.animar(t); orb.animar(t); ceu.animar(t); bril.animar(t);
    },
  };
}

// ---------------------------------------------------------------- gigante gasoso com anéis
const GASOSOS = {
  creme: { cor: COR.areia, bandas: [COR.laranja, COR.amarelo, COR.marrom, COR.coral, COR.areia, COR.laranja], oval: COR.vermelho, rot: -14, k: 0.3, aura: COR.laranja, luas: [COR.cinza, COR.rosa, COR.turquesa], aneis: [[1.26, 1.5, COR.marrom, 0.6], [1.54, 1.78, COR.areia, 1], [1.8, 1.98, COR.laranja, 1], [2.1, 2.3, COR.areia, 0.9], [2.34, 2.44, COR.marrom, 0.8], [2.52, 2.58, COR.branco, 0.7]] },
  gelo: { cor: COR.ciano, bandas: [COR.turquesa, COR.azul, COR.branco, COR.turquesa, COR.anil], oval: COR.anil, rot: 17, k: 0.38, aura: COR.azul, luas: [COR.branco, COR.limao, COR.rosa], aneis: [[1.4, 1.52, COR.branco, 0.85], [1.62, 1.74, COR.ciano, 0.9], [1.9, 1.98, COR.branco, 0.75], [2.1, 2.14, COR.turquesa, 0.7]] },
  magenta: { cor: COR.magenta, bandas: [COR.roxo, COR.rosa, COR.laranja, COR.roxo, COR.coral], oval: COR.amarelo, rot: -5, k: 0.22, aura: COR.roxo, luas: [COR.amarelo, COR.ciano, COR.limao], aneis: [[1.35, 1.7, COR.rosa, 0.95], [1.76, 1.98, COR.roxo, 0.95], [2.1, 2.5, COR.laranja, 0.9], [2.58, 2.7, COR.amarelo, 0.85]] },
};

export function planetaGasosoAneis({ tipo = 'creme', semente = 1, cenario = true } = {}) {
  const R = aleatorio(semente), C = GASOSOS[tipo] || GASOSOS.creme, r = 1.5, P = 18, k = C.k, incl = Math.asin(k);
  const raiz = grupo('planeta-gasoso-aneis');
  const sis = grupo('sistema', [], { rot: C.rot });
  const corpo = corpoEsferico(r, C.cor, { incl: graus(incl), eixo: 0 });
  // camada 1: faixas largas que ondulam, cada uma com fio de luz no alto e sombra embaixo (3 tons por faixa)
  const faixas = [];
  let lat = -78, i = 0;
  while (lat < 76) {
    const h = R.faixa(8, 15), cor = C.bandas[i % C.bandas.length];
    if (i % 2 === 0) {
      const fase = R.faixa(0, TAU), amp = R.faixa(0.01, 0.03), kk = R.faixa(2, 4);
      const g = grupo('banda', [faixaEsfera(r, lat, Math.min(lat + h, 80), tons(cor), { incl, amp, k: kk, fase, op: 0.82, grad: 'v', forca: 0.3 }), faixaEsfera(r, lat + h * 0.62, lat + h * 0.86, luzDe(cor), { incl, amp, k: kk, fase, op: 0.55, grad: 'liso', z: 0.0006 }), faixaEsfera(r, lat + h * 0.05, lat + h * 0.18, sobraDe(cor), { incl, amp, k: kk, fase, op: 0.55, grad: 'liso', z: 0.0007 })]);
      g.position.z = 0.002 * i; corpo.giro.add(g); faixas.push({ g, fase: R.faixa(0, TAU), A: R.faixa(0.05, 0.16) * (i % 4 === 0 ? -1 : 1), k: 1 + (i % 2) });
    }
    lat += h; i++;
  }
  // camada 2: redemoinhos nas fronteiras das faixas (virgulas) e a grande tempestade (oval com 4 anéis e olho)
  for (let j = 0; j < 9; j++) corpo.prender(grupo('curl', [elipse(1, 0.46, luzDe(C.bandas[j % C.bandas.length]), { grad: 'd', op: 0.8 }), elipse(0.55, 0.24, sobraDe(C.bandas[j % C.bandas.length]), { x: 0.08, z: 0.001, grad: 'liso', op: 0.7 })]), R.faixa(-170, 170), R.faixa(-55, 55), R.faixa(0.12, 0.22), R.faixa(0.06, 0.1));
  const oval = grupo('oval', [elipse(1, 0.58, tons(C.oval.sombra), { grad: 'liso' }), elipse(0.88, 0.5, C.oval, { z: 0.001, grad: 'd', forca: 0.6 }), elipse(0.62, 0.34, luzDe(C.oval), { z: 0.002, grad: 'liso', op: 0.85 }), elipse(0.36, 0.2, tons(C.oval.base), { z: 0.003, grad: 'liso' }), elipse(0.16, 0.09, tons(COR.amarelo.luz), { z: 0.004, grad: 'liso' })]);
  corpo.prender(oval, -40, -28, 0.36, 0.17);
  corpo.prender(grupo('oval2', [elipse(1, 0.55, luzDe(COR.branco), { grad: 'd' }), elipse(0.5, 0.26, tons(C.oval.luz), { z: 0.001, grad: 'liso', op: 0.7 })]), 50, 32, 0.15, 0.08);
  // faixas finas de cor contrastante (acentos) entre as grandes
  [[-52, 0.45], [-12, 0.5], [34, 0.45], [58, 0.4]].forEach(([l0, op], j) => { const cc = [COR.rosa, COR.turquesa, COR.amarelo, COR.roxo][(j + (tipo === 'creme' ? 0 : tipo === 'gelo' ? 1 : 2)) % 4]; corpo.giro.add(faixaEsfera(r, l0, l0 + 3.2, tons(cc.base), { incl, amp: 0.02, k: 3, fase: j * 1.7, op, grad: 'liso', z: 0.05 + j * 0.001 })); });
  // sombra que o anel projeta no globo
  corpo.fixo(faixaEsfera(r, -16, -7, tons(COR.roxo.sombra), { incl, op: 0.42, grad: 'liso', z: 0.25 }));
  // camada 3: grão de nuvens (pontilhado em 2 tamanhos)
  corpo.fixo(pontos(90, semente + 5, [luzDe(C.bandas[0]), tons(COR.branco.base), luzDe(C.cor)], { w: r * 2, h: r * 2, rMin: 0.012, rMax: 0.035, op: 0.5, z: 0.12 }));
  const corpoG = daPeca(corpo.montar());
  // anéis: cada faixa tem uma metade atrás e uma na frente; fio de luz fino no alto de cada faixa larga
  const aneisTras = [], aneisFrente = [], brilhoAnel = [];
  C.aneis.forEach(([r0, r1, cor, op], j) => {
    const o = { esc: [1, k], grad: 'h', forca: 0.55, op };
    aneisTras.push(arcoAnel(r * r0 / 1.5, r * r1 / 1.5, 0, 180, tons(cor), { ...o, z: -0.3 + j * 0.001 }, 64));
    aneisFrente.push(arcoAnel(r * r0 / 1.5, r * r1 / 1.5, 180, 360, tons(cor), { ...o, z: 0.3 + j * 0.001 }, 64));
    if (r1 - r0 > 0.14) { const f = r * (r0 + (r1 - r0) * 0.12) / 1.5, f1 = r * (r0 + (r1 - r0) * 0.26) / 1.5; aneisTras.push(arcoAnel(f, f1, 0, 180, luzDe(cor), { esc: [1, k], grad: 'liso', op: 0.55, z: -0.29 + j * 0.001 }, 64)); aneisFrente.push(arcoAnel(f, f1, 180, 360, luzDe(cor), { esc: [1, k], grad: 'liso', op: 0.55, z: 0.31 + j * 0.001 }, 64)); }
  });
  const rMax = r * C.aneis[C.aneis.length - 1][1] / 1.5;
  // luas: 3 órbitas no plano do anel, períodos inteiros do loop
  const luas = C.luas.map((cor, q) => { const rr = 0.2 - q * 0.04, m = marcarCamada(luaMini(rr, cor, semente + 40 + q), 'contexto'); const a = rMax * (1.02 + q * 0.11); return { m, rr, a, b: a * k, kk: [1, 2, 3][q], fase: q * 2.1 }; });
  const orbs = luas.map((l) => orbitaTracejada(l.a, l.b, { cor: C.aura, op: 0.3, z: -0.2, periodo: P, sentido: -1, n: 52 }));
  sis.add(...orbs.map((o) => marcarCamada(o.raiz, 'contexto')), ...aneisTras, corpoG, ...aneisFrente, ...luas.map((l) => l.m));
  const halos = haloRespirando(r * 1.12, 6, [T(C.aura.base), luzDe(C.aura), T(C.aura.base)], 0.075, { z: -0.6, periodo: P });
  const ceu = ceuEstrelado(semente + 2, { w: 12, h: 9, periodo: P, z: -0.9, brilhos: 3, cores: [COR.branco, luzDe(C.aura), COR.branco], bokeh: 2, neblina: ({ creme: [COR.laranja, COR.roxo, COR.anil], gelo: [COR.turquesa, COR.anil, COR.rosa], magenta: [COR.roxo, COR.azul, COR.laranja] })[tipo] });
  const bril = brilhosPulsando([[-rMax * 1.1, r * 1.5, 0.26], [rMax * 1.05, r * 1.3, 0.18], [-rMax * 1.2, -r * 1.0, 0.14]], { periodo: P });
  if (cenario) raiz.add(ceu.raiz);
  raiz.add(daPeca(halos.raiz), sis, marcarCamada(bril.raiz, 'ambiente'));
  corpo.girar(0);
  return {
    raiz,
    animar: (t) => {
      corpo.girar(giroSuave(t, P, 1) * 0.8);
      faixas.forEach((f) => { f.g.position.x = f.A * r * senP(t, P, f.k, f.fase); });
      luas.forEach((l, i) => { const a = TAU * ((l.kk * t) / P) + l.fase; l.m.position.set(Math.cos(a) * l.a, Math.sin(a) * l.b, Math.sin(a) > 0 ? -0.5 : 0.6); });
      orbs.forEach((o) => o.animar(t));
      sis.rotation.z = rad(C.rot + 0.8 * senP(t, P, 1, 0.5));
      raiz.position.y = 0.06 * senP(t - 0.4, P, 1);
      halos.animar(t); ceu.animar(t); bril.animar(t);
    },
  };
}

// ---------------------------------------------------------------- planeta oceano (original)
const OCEANOS = {
  azul: { mar: COR.azul, raso: COR.ciano, terra: COR.verde, alto: COR.limao, areia: COR.areia, nuvem: COR.branco, ar: COR.ciano, aurora: COR.verde, polos: false, conts: 3, ilhas: 7 },
  alien: { mar: COR.turquesa, raso: COR.verde, terra: COR.magenta, alto: COR.rosa, areia: COR.roxo, nuvem: T(naPaleta('#FFE3F1')), ar: COR.rosa, aurora: COR.roxo, polos: false, conts: 3, ilhas: 9 },
  arquipelago: { mar: COR.anil, raso: COR.azul, terra: COR.amarelo, alto: COR.laranja, areia: COR.areia, nuvem: COR.branco, ar: COR.azul, aurora: COR.ciano, polos: true, conts: 0, ilhas: 34 },
};

export function planetaOceano({ tipo = 'azul', semente = 1, cenario = true } = {}) {
  const R = aleatorio(semente), C = OCEANOS[tipo] || OCEANOS.azul, r = 1.6, P = 20, incl = 12;
  const raiz = grupo('planeta-oceano');
  const corpo = corpoEsferico(r, C.mar, { incl, eixo: 11 });
  const ilhas = [];
  const ilha = (lon, lat, A, B) => {
    const g = grupo('ilha', [circulo(1.34, luzDe(C.raso), { grad: 'liso', op: 0.5 }), circulo(1.14, tons(C.raso.base), { z: 0.001, grad: 'liso', op: 0.45 }), circulo(1, C.terra, { z: 0.002, grad: 'd', forca: 0.5 }), circulo(0.58, C.alto, { x: -0.16, y: 0.16, z: 0.003, grad: 'liso', op: 0.9 }), circulo(0.22, luzDe(C.alto), { x: -0.28, y: 0.28, z: 0.004, grad: 'liso' })]);
    corpo.prender(g, lon, lat, A, B); ilhas.push(g);
  };
  // camada 1: continentes (bandos de manchas com água rasa em volta, terra, planalto e luz)
  for (let c = 0; c < C.conts; c++) {
    const lon0 = (c * 360) / C.conts + R.faixa(-25, 25), lat0 = R.faixa(-24, 26), n = R.inteiro(13, 17);
    for (let i = 0; i < n; i++) { const A = R.faixa(0.22, 0.4); ilha(lon0 + R.faixa(-24, 24), lat0 + R.faixa(-15, 15), A, A * R.faixa(0.65, 1)); }
  }
  for (let i = 0; i < C.ilhas; i++) { const A = R.faixa(0.06, 0.13); ilha(R.faixa(-180, 180), graus(Math.asin(R.faixa(-0.8, 0.8))), A, A); }
  // mares fundos (mais escuros) e plataformas (mais claras) no oceano, para o mar ter relevo
  for (let i = 0; i < 7; i++) { const A = R.faixa(0.35, 0.7); corpo.prender(mancha(1, R, tons(C.mar.sombra), { grad: 'liso', op: 0.5 }, { irreg: 0.3 }), R.faixa(-180, 180), R.faixa(-60, 60), A, A * R.faixa(0.4, 0.8)); corpo.prender(mancha(1, R, luzDe(C.mar), { grad: 'liso', op: 0.3 }, { irreg: 0.3 }), R.faixa(-180, 180), R.faixa(-60, 60), A * 0.8, A * 0.4); }
  if (C.polos) { [[0, 78], [90, -78]].forEach(([lo, la]) => corpo.prender(grupo('gelo', [circulo(1, COR.branco, { grad: 'v', forca: 0.35 }), circulo(0.7, luzDe(COR.ciano), { y: -0.12, z: 0.001, grad: 'liso', op: 0.5 })]), lo, la, 0.7, 0.55)); }
  // camada 2: cordilheiras e rios (pílulas e traços sobre os continentes)
  for (let i = 0; i < 8; i++) { const g = grupo('rio', [traco([[-0.5, 0], [-0.2, 0.14], [0.1, -0.08], [0.45, 0.1]], 0.05, luzDe(C.raso), { grad: 'liso', op: 0.8 })]); corpo.prender(g, R.faixa(-160, 160), R.faixa(-40, 40), 0.2, 0.2); }
  // camada 3 (fixas): nuvens em faixas que deslizam mais depressa que o chão (blobs em 3 tons) com a sombra delas, e reflexo do sol
  const W = r * 2.7, faixasNuvem = [];
  [[0.7, 3, 0.15], [-0.68, 3, 0.15]].forEach(([yy, n, esc], q) => {
    const par = [0, 1].map((cp) => {
      const g = grupo('nuvens', [nuvem(Math.round(n * 8), semente + q * 3 + 1, C.nuvem, { w: W, h: r * esc, rMin: 0.05 * r, rMax: 0.11 * r, op: 0.92, z: 0.002 }), nuvem(Math.round(n * 6), semente + q * 3 + 1, tons(COR.roxo.sombra), { w: W, h: r * esc, rMin: 0.05 * r, rMax: 0.11 * r, op: 0.3, x: 0.05 * r, y: -0.07 * r, z: 0.0 })], { y: yy * r, z: 0.35 + q * 0.01 });
      corpo.fixo(g); return g;
    });
    faixasNuvem.push({ par, k: 1 + q, fase: q * 0.23 });
  });
  const brilhoSol = listras(r * 0.7, r * 0.7, 28, 0.05 * r, 0.22 * r, tons(COR.branco.base), { op: 0.14, x: -0.4 * r, y: 0.42 * r, z: 0.5 });
  corpo.fixo(brilhoSol);
  // aurora no alto: duas faixas translúcidas que pulsam em fases diferentes
  const auroras = [0, 1].map((i) => soltar(arco(r * (0.8 + i * 0.07), r * (0.89 + i * 0.07), 62 + i * 8, 118 - i * 8, i ? luzDe(C.aurora) : tons(C.aurora.base), { op: 0.7, z: 0.45 })));
  auroras.forEach((a) => corpo.fixo(a));
  const corpoG = daPeca(corpo.montar()); // nuvens, aurora e reflexo são do planeta
  // atmosfera: halo em anéis e luz de borda; lua em órbita inclinada
  const halos = haloRespirando(r * 1.06, 6, [T(C.ar.base), luzDe(C.ar), T(C.ar.base)], 0.065, { z: -0.5, periodo: P });
  const rotOrb = 14, aOrb = r * 2.3, bOrb = aOrb * 0.34;
  const luaM = marcarCamada(luaMini(0.22, COR.branco, semente + 60), 'contexto');
  const orb = orbitaTracejada(aOrb, bOrb, { cor: C.ar, rot: rotOrb, z: -0.2, periodo: P, op: 0.4 });
  const ceu = ceuEstrelado(semente + 1, { w: 10, h: 8, periodo: P, z: -0.9, brilhos: 3, cores: [COR.branco, luzDe(C.ar), COR.branco], bokeh: 2, neblina: [C.ar, COR.roxo, COR.anil] });
  const bril = brilhosPulsando([[-r * 1.9, r * 1.4, 0.24], [r * 2.0, r * 1.15, 0.16], [r * 1.5, -r * 1.55, 0.12]], { periodo: P });
  if (cenario) raiz.add(ceu.raiz);
  raiz.add(daPeca(halos.raiz), marcarCamada(orb.raiz, 'contexto'), corpoG, luaM, marcarCamada(bril.raiz, 'ambiente'));
  corpo.girar(0);
  return {
    raiz,
    animar: (t) => {
      corpo.girar(giroSuave(t, P, 1));
      // nuvens: cada faixa com a própria velocidade e fase; duas cópias lado a lado fecham o loop
      faixasNuvem.forEach((f) => { const c = ciclo(t, P / f.k), ph = mod(c + 0.03 * Math.sin(TAU * c) + f.fase, 1); f.par.forEach((g, i) => { g.position.x = -W * ph + i * W; }); });
      brilhoSol.children.forEach((l) => { l.material.opacity = 0.14 * (0.4 + 0.6 * pulso(t, P, 2, 0.1)); });
      auroras.forEach((a, i) => opacidade(a, 0.25 + 0.75 * pulso(t, P, 2, i * 0.33)));
      const c = Math.cos(rad(rotOrb)), s = Math.sin(rad(rotOrb)), a = TAU * (t / P) + 0.6, x = Math.cos(a) * aOrb, y = Math.sin(a) * bOrb;
      luaM.position.set(x * c - y * s, x * s + y * c, Math.sin(a) > 0 ? -0.3 : 0.5);
      raiz.position.y = 0.06 * senP(t - 0.3, P, 1, 0.3);
      halos.animar(t); orb.animar(t); ceu.animar(t); bril.animar(t);
    },
  };
}

// ---------------------------------------------------------------- Lua em fases
// fase: 0 nova, 0.25 quarto crescente, 0.5 cheia, 0.75 quarto minguante (fração do ciclo de 29,5 dias).
export function luaFases({ fase = 0.5, hemisferio = 'norte', cenario = true } = {}) {
  const R = aleatorio(11), r = 1.6, P = 16; // mesma semente em toda fase: é sempre a mesma face
  const raiz = grupo('lua-fases');
  const inner = grupo('face', [], { rot: hemisferio === 'sul' ? 180 : 0 });
  const corpo = corpoEsferico(r, T(naPaleta('#DAD6E6')), { incl: 0, sombra: 0, borda: false, especular: false });
  const maria = [[-24, 34, 0.55, 0.42], [14, 16, 0.5, 0.38], [-50, -8, 0.32, 0.46], [30, -10, 0.3, 0.2], [2, 44, 0.26, 0.16], [-10, -40, 0.34, 0.2], [52, 26, 0.22, 0.18], [-36, 14, 0.2, 0.16]];
  maria.forEach(([lo, la, A, B]) => { corpo.prender(mancha(1, R, tons(COR.cinza.base), { grad: 'liso', op: 0.58 }, { irreg: 0.28 }), lo, la, A, B); corpo.prender(mancha(0.68, R, tons(COR.cinza.sombra), { grad: 'liso', op: 0.4 }, { irreg: 0.28 }), lo + 3, la - 3, A, B); });
  sorteioEsfera(R, 5, 70, 0.8).forEach((p) => corpo.prender(mancha(1, R, tons(COR.branco.base), { grad: 'liso', op: 0.5 }, { irreg: 0.3 }), p.lon, p.lat, R.faixa(0.2, 0.34), R.faixa(0.14, 0.24)));
  const tom = T(naPaleta('#D8D3E6'));
  [[COR.areia, 0.3, 4], [COR.ciano, 0.18, 3], [COR.marrom, 0.28, 3]].forEach(([cc, op, n]) => sorteioEsfera(R, n, 65, 0.8).forEach((p) => corpo.prender(mancha(1, R, tons(cc.base), { grad: 'liso', op }, { irreg: 0.3 }), p.lon, p.lat, R.faixa(0.18, 0.36), R.faixa(0.1, 0.22))));
  [[0.34, 4], [0.19, 10], [0.1, 20], [0.05, 26]].forEach(([a, num], esc) => sorteioEsfera(R, num, 70, 0.85).forEach((p) => corpo.prender(crateraRica(tom, esc === 0), p.lon, p.lat, a * R.faixa(0.8, 1.2), a * R.faixa(0.8, 1.2))));
  // raiada de uma cratera nova: raios claros saindo dela
  const raios = grupo('raios');
  for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU + R.faixa(-0.08, 0.08), L = R.faixa(1.8, 3.4); raios.add(poligono([[0, -0.05], [Math.cos(a) * L, Math.sin(a) * L - 0.07], [Math.cos(a) * L, Math.sin(a) * L + 0.07], [0, 0.05]], tons(COR.branco.base), { grad: 'liso', op: 0.55, z: i * 0.0003 })); }
  corpo.prender(raios, -20, -48, 0.3, 0.3);
  corpo.prender(crateraRica(tom, true), -20, -48, 0.1, 0.1);
  corpo.fixo(pontos(80, 5, [luzDe(COR.cinza), COR.branco.base, tons(COR.cinza.base)], { w: r * 2, h: r * 2, rMin: 0.012, rMax: 0.032, op: 0.4, z: 0.12 }));
  // fase: lado escuro (entre o limbo oposto à luz e o terminador, que é uma meia elipse) e faixa suave junto ao terminador
  const c = Math.cos(TAU * fase), lado = fase < 0.5 ? 1 : -1;
  const regiao = (xl, xt, n = 64) => { const p = []; for (let i = 0; i <= n; i++) { const a = -Math.PI / 2 + (Math.PI * i) / n; p.push([xl * r * Math.cos(a), r * Math.sin(a)]); } for (let i = n; i >= 0; i--) { const a = -Math.PI / 2 + (Math.PI * i) / n; p.push([xt * r * Math.cos(a), r * Math.sin(a)]); } return p; };
  if (c > -0.995) corpo.fixo(poligono(regiao(-lado * 1.05, lado * c), tons(COR.tinta.base), { grad: 'liso', op: 0.87, z: 0.6 }));
  if (c > -0.995) corpo.fixo(poligono(regiao(-lado * 1.05, lado * c), tons(COR.anil.base), { grad: 'r', forca: 0.5, op: 0.2, z: 0.61 })); // luz da Terra no lado escuro
  if (c < 0.995 && c > -0.995) corpo.fixo(poligono(regiao(lado * c, lado * lim(c + 0.34, -1, 1)), tons(COR.roxo.sombra), { grad: 'liso', op: 0.3, z: 0.62 }));
  if (c < 0.995) corpo.fixo(arco(r * 0.9, r * 0.98, lado > 0 ? -55 : 125, lado > 0 ? 55 : 235, tons(COR.branco.base), { op: 0.8, z: 0.7 })); // fio de luz do limbo iluminado
  const corpoG = daPeca(corpo.montar());
  inner.add(corpoG);
  const ilum = (1 - Math.cos(TAU * fase)) / 2;
  const halos = haloRespirando(r * 1.1, 6, [tons(COR.branco.base), tons(COR.anil.luz), tons(COR.areia.base)], 0.014 + 0.055 * ilum, { z: -0.5, periodo: P });
  const orb = orbitaTracejada(r * 2.3, r * 0.82, { cor: COR.cinza, rot: -8, z: -0.2, periodo: P, op: 0.4 });
  const ceu = ceuEstrelado(7, { w: 10, h: 8, periodo: P, z: -0.9, brilhos: 3, cores: [COR.branco, COR.ciano, COR.branco], bokeh: 2, neblina: [COR.anil, COR.roxo, COR.azul] });
  const bril = brilhosPulsando([[-r * 1.9, r * 1.45, 0.22], [r * 1.95, r * 1.1, 0.16], [-r * 1.7, -r * 1.3, 0.12]], { periodo: P });
  if (cenario) raiz.add(ceu.raiz);
  raiz.add(daPeca(halos.raiz), marcarCamada(orb.raiz, 'contexto'), inner, marcarCamada(bril.raiz, 'ambiente')); // halo: o luar, que segue a fase
  corpo.girar(0);
  return {
    raiz,
    animar: (t) => {
      corpo.girar(7 * senP(t, P, 1) + 2 * senP(t, P, 2, 0.8)); // libração: a face balança um pouco (é real) sob o terminador fixo
      inner.position.y = 0.06 * senP(t - 0.4, P, 1);
      halos.animar(t); orb.animar(t); ceu.animar(t); bril.animar(t);
    },
  };
}

// ---------------------------------------------------------------- estrela (Sol)
const ESTRELAS = {
  amarela: { nucleo: COR.laranja, miolo: COR.amarelo, aura: COR.laranja, aura2: COR.coral, raios: 20, curto: 0.45, longo: 0.8, larg: 0.1, corRaio: COR.laranja, corRaio2: COR.amarelo, celulas: 0.12, manchas: 5, arcos: 3, lobos: 0, fac: COR.amarelo },
  vermelha: { nucleo: COR.vermelho, miolo: COR.coral, aura: COR.magenta, aura2: COR.vermelho, raios: 0, curto: 0, longo: 0, larg: 0, corRaio: COR.vermelho, corRaio2: COR.laranja, celulas: 0.3, manchas: 8, arcos: 2, lobos: 14, fac: COR.laranja },
  azul: { nucleo: COR.azul, miolo: COR.ciano, aura: COR.azul, aura2: COR.anil, raios: 12, curto: 0.9, longo: 1.8, larg: 0.07, corRaio: COR.ciano, corRaio2: COR.branco, celulas: 0.08, manchas: 0, arcos: 0, lobos: 0, fac: COR.branco },
};

export function estrelaSol({ tipo = 'amarela', semente = 1, cenario = true } = {}) {
  const R = aleatorio(semente), C = ESTRELAS[tipo] || ESTRELAS.amarela, r = 1.5, P = 12;
  const raiz = grupo('estrela-sol');
  // 1. atrás de tudo: brilho grande, halo em anéis que respira, bokeh
  const aura = daPeca(halo(r * 2.6, C.aura.base, 0.9, { z: -0.7 })); // brilho e corona são da estrela: vão com ela até sem cenário (sistema solar)
  const halos = haloRespirando(r * 1.22, 6, T(C.aura2.base), 0.075, { z: -0.6, periodo: P, amp: 0.045 });
  const ceu = ceuEstrelado(semente, { w: 11, h: 9, periodo: P, z: -0.95, brilhos: 3, cores: [COR.branco, luzDe(C.aura), luzDe(C.corRaio2)], bokeh: 2, neblina: [C.aura2, COR.roxo, C.corRaio] });
  // 2. dois jogos de raios que giram em sentidos contrários (um passo por loop, então o loop fecha) e pulsam em fases diferentes
  const jogo = (n, curto, longo, larg, cor, z, off, tipoCor) => {
    const g = grupo('raios', [], { z }), pontas = [];
    for (let i = 0; i < n; i++) {
      const m = poligono([[-larg, 0], [0, i % 2 ? curto : longo], [larg, 0]], cor, { y: r * 0.99, grad: 'v', forca: 0.45 });
      g.add(pivo(0, 0, [m], { rot: off + (360 * i) / n })); pontas.push(m);
    }
    raiz.add(g); return { g, pontas, n };
  };
  const A = C.raios ? jogo(C.raios, C.curto, C.longo, C.larg * 1.7, C.corRaio, -0.3, 0) : null;
  const B = C.raios ? jogo(C.raios, C.curto * 0.6, C.longo * 0.7, C.larg * 1.2, C.corRaio2, -0.2, 180 / C.raios) : null;
  // lobos de uma gigante vermelha: plumas de convecção na borda que respiram em sequência
  const lobos = [];
  for (let i = 0; i < C.lobos; i++) { const a = (TAU * i) / C.lobos, rr = R.faixa(0.18, 0.3) * r; const l = grupo('pluma', [circulo(rr, i % 2 ? C.corRaio : C.corRaio2, { grad: 'r', forca: 0.5 }), circulo(rr * 0.5, luzDe(C.corRaio2), { x: -rr * 0.2, y: rr * 0.2, z: 0.001, grad: 'liso', op: 0.7 })], { z: -0.25 }); raiz.add(l); lobos.push({ l, a, rr }); }
  // 3. arcos de plasma (protuberâncias) atrás do disco, com arco interno mais claro
  const arcos = [];
  for (let i = 0; i < C.arcos; i++) {
    const a0 = rad(R.faixa(15, 70) + i * 120), da = rad(R.faixa(26, 38)), h = R.faixa(0.38, 0.55), w = 0.16;
    const p = (a, rr) => [Math.cos(a) * rr * r, Math.sin(a) * rr * r];
    const [x0, y0] = p(a0, 0.95), [x1, y1] = p(a0 + da, 0.95), [cx, cy] = p(a0 + da / 2, 1 + h * 2), [ix0, iy0] = p(a0 + da * 0.14, 0.95), [ix1, iy1] = p(a0 + da * 0.86, 0.95), [icx, icy] = p(a0 + da / 2, 1 + h * 2 - w * 3);
    const g = grupo('arco-plasma', [caminho([['m', x0, y0], ['q', cx, cy, x1, y1], ['l', ix1, iy1], ['q', icx, icy, ix0, iy0], ['z']], i % 2 ? COR.laranja : COR.vermelho, { grad: 'liso' }), caminho([['m', x0 * 0.99, y0 * 0.99], ['q', cx * 0.93, cy * 0.93, x1 * 0.99, y1 * 0.99], ['l', ix1, iy1], ['q', icx * 0.97, icy * 0.97, ix0, iy0], ['z']], luzDe(COR.amarelo), { grad: 'liso', z: 0.001, op: 0.7 })], { z: -0.1 });
    raiz.add(g); arcos.push({ g, fase: i * 0.31 });
  }
  // 4. o disco: volume recortado, escurecido na borda; células de convecção em 3 tons, manchas com umbra e penumbra, fáculas e grão
  const corpo = corpoEsferico(r, C.nucleo, { luz: [-0.25, 0.3], incl: 8, eixo: 7, sombra: 0, especular: false, corBorda: luzDe(C.miolo) });
  corpo.luzG.add(circulo(r * 0.9, C.miolo, { x: -0.05 * r, y: 0.06 * r, grad: 'r', forca: 0.5, z: 0.001 }), circulo(r * 0.52, luzDe(C.miolo), { x: -0.05 * r, y: 0.08 * r, grad: 'r', forca: 0.7, op: 0.8, z: 0.002 }));
  const nc = Math.round(26 + 40 * (0.35 - C.celulas) / 0.2);
  for (let i = 0; i < nc; i++) { const p = { lon: R.faixa(-175, 175), lat: graus(Math.asin(R.faixa(-0.9, 0.9))) }, a = C.celulas * R.faixa(0.7, 1.3); const cel = grupo('celula', [mancha(1, R, i % 2 ? luzDe(C.miolo) : tons(C.nucleo.sombra), { grad: 'liso', op: 0.55 }, { irreg: 0.2, harm: 3, n: 16 }), mancha(0.55, R, i % 2 ? tons(C.miolo.base) : tons(C.nucleo.base), { z: 0.001, grad: 'liso', op: 0.7 }, { irreg: 0.2, harm: 3, n: 14 })]); corpo.prender(cel, p.lon, p.lat, a, a * 0.8); }
  for (let i = 0; i < C.manchas; i++) { const a = R.faixa(0.1, 0.2) * r * (tipo === 'vermelha' ? 1.6 : 1); const m = grupo('mancha', [mancha(1, R, tons(COR.marrom.base), { grad: 'liso', op: 0.55 }, { irreg: 0.3 }), mancha(0.62, R, tons(COR.marrom.sombra), { z: 0.001, grad: 'liso', op: 0.85 }, { irreg: 0.35 })]); corpo.prender(m, R.faixa(-150, 150), R.faixa(-35, 35), a, a * R.faixa(0.7, 1)); }
  for (let i = 0; i < 5; i++) corpo.prender(mancha(1, R, luzDe(C.fac), { grad: 'liso', op: 0.55 }, { irreg: 0.35 }), R.faixa(-160, 160), R.faixa(-50, 50), R.faixa(0.12, 0.25) * r, R.faixa(0.05, 0.1) * r);
  const grao = [pontos(110, semente + 4, [luzDe(C.miolo), COR.branco.base, tons(C.nucleo.base)], { w: r * 2, h: r * 2, rMin: 0.012, rMax: 0.04, op: 0.55, z: 0.15 }), pontos(36, semente + 9, [COR.branco.base, luzDe(C.fac)], { w: r * 1.9, h: r * 1.9, rMin: 0.03, rMax: 0.06, op: 0.4, z: 0.16 })];
  grao.forEach((g) => corpo.fixo(g));
  corpo.fixo(arcoAnel(r * 0.78, r * 1.05, 0, 360, tons(C.nucleo.sombra), { grad: 'liso', op: 0.42, z: 0.21 }, 72)); // escurecimento do limbo
  const disco = daPeca(corpo.montar());
  // 5. faíscas que sobem do disco, brilhos de 4 pontas e a cruz de luz da estrela azul
  const faiscas = Array.from({ length: 9 }, (_, i) => ({ m: circulo(R.faixa(0.03, 0.07) * r, i % 2 ? luzDe(C.corRaio2) : luzDe(C.miolo), { grad: 'liso', z: 0.4 }), a: R.faixa(0, TAU), k: 1 + (i % 2), f: R.n() }));
  faiscas.forEach((f) => raiz.add(f.m));
  const bril = brilhosPulsando([[-r * 2.1, r * 1.5, 0.28], [r * 2.2, r * 1.0, 0.2], [r * 1.6, -r * 1.8, 0.16], [-r * 1.8, -r * 1.3, 0.12]], { periodo: P });
  if (cenario) raiz.add(ceu.raiz);
  raiz.add(aura, daPeca(halos.raiz), disco, marcarCamada(bril.raiz, 'ambiente'));
  corpo.girar(0);
  return {
    raiz,
    animar: (t) => {
      corpo.girar(giroSuave(t, P, 1) * 0.6);
      grao[0].position.set(0.09 * senP(t, P, 1, 0.4), 0.05 * senP(t, P, 2, 1), 0.15); grao[1].position.set(-0.07 * senP(t - 0.3, P, 1, 1), 0.06 * senP(t, P, 1), 0.16);
      aura.scale.setScalar(0.94 + 0.12 * pulso(t, P, 1, 0));
      if (A) {
        A.g.rotation.z = rad((360 / A.n) * ciclo(t, P)); B.g.rotation.z = rad(-(360 / B.n) * ciclo(t, P));
        A.pontas.forEach((m, i) => { m.scale.y = 0.7 + 0.6 * pulso(t - i * 0.08, P, 2, 0); });
        B.pontas.forEach((m, i) => { m.scale.y = 0.65 + 0.7 * pulso(t - i * 0.11, P, 1, 0.3); });
      }
      lobos.forEach(({ l, a, rr }, i) => { const e = 0.8 + 0.4 * pulso(t - i * 0.14, P, 1, 0); l.scale.setScalar(e); l.position.set(Math.cos(a) * r * (0.98 + 0.06 * e), Math.sin(a) * r * (0.98 + 0.06 * e), l.position.z); });
      arcos.forEach((a, i) => { const k = 0.55 + 0.55 * pulso(t, P, 1, a.fase); a.g.scale.set(k, k, 1); });
      faiscas.forEach((f) => { const u = mod(ciclo(t, P / f.k) + f.f, 1), e = ease.out(u), rr = r * (1.0 + 0.9 * e); f.m.position.set(Math.cos(f.a) * rr, Math.sin(f.a) * rr, 0.4); f.m.scale.setScalar(Math.max(0.05, 1 - u)); });
      halos.animar(t); ceu.animar(t); bril.animar(t);
    },
  };
}

// ---------------------------------------------------------------- planetas pequenos do sistema solar (raio 1; escale o grupo)
// devolve { raiz, luzG, girar(dLon) }: luzG gira a direção da luz para ficar de frente para a estrela.
export function planetaMini(nome, { semente = 1 } = {}) {
  const R = aleatorio(nome.length * 7 + semente), raiz = grupo('mini-' + nome);
  const cfg = { mercurio: T(naPaleta('#B0A5AE')), venus: T(naPaleta('#F2C46B')), terra: COR.azul, marte: T(naPaleta('#D4623F')), jupiter: COR.areia, saturno: T(naPaleta('#F0CE8C')), urano: T(naPaleta('#8FE6EE')), netuno: COR.azul }[nome] || COR.cinza;
  const incl = nome === 'saturno' ? 17.5 : 10;
  const corpo = corpoEsferico(1, cfg, { incl, eixo: nome === 'urano' ? 80 : nome === 'terra' ? 23 : 0, especular: true });
  const tom = tons(cfg), kk = Math.sin(rad(incl));
  const bandas = (cores, l0, l1, passo, op = 0.6, amp = 0.012) => { let l = l0, i = 0; while (l < l1) { const c = cores[(i / 2 | 0) % cores.length]; if (i % 2 === 0) { const fase = R.faixa(0, TAU), g = grupo('banda', [faixaEsfera(1, l, Math.min(l + passo, l1), tons(c), { incl: rad(incl), amp, k: 3, fase, op, grad: 'v', forca: 0.3 }), faixaEsfera(1, l + passo * 0.6, l + passo * 0.85, luzDe(c), { incl: rad(incl), amp, k: 3, fase, op: op * 0.6, grad: 'liso', z: 0.0006 })]); g.position.z = 0.002 * i; corpo.giro.add(g); } l += passo; i++; } };
  let aneis = null;
  if (nome === 'mercurio') { sorteioEsfera(R, 3, 70).forEach((p) => corpo.prender(mancha(1, R, tons(COR.grafite.base), { grad: 'liso', op: 0.5 }), p.lon, p.lat, 0.4, 0.28)); [[0.3, 2], [0.16, 6], [0.08, 12]].forEach(([a, n], e) => sorteioEsfera(R, n, 80).forEach((p) => corpo.prender(crateraRica(tom, e === 0), p.lon, p.lat, a, a))); }
  else if (nome === 'venus') { bandas([COR.laranja, COR.amarelo, COR.areia], -75, 75, 18, 0.5, 0.03); for (let i = 0; i < 6; i++) corpo.prender(elipse(1, 0.5, luzDe(COR.amarelo), { grad: 'd', op: 0.6 }), R.faixa(-150, 150), R.faixa(-50, 50), 0.3, 0.13); }
  else if (nome === 'terra') {
    for (let c = 0; c < 3; c++) { const lo = c * 120 + R.faixa(-20, 20), la = R.faixa(-25, 30); for (let i = 0; i < 6; i++) { const A = R.faixa(0.14, 0.28); corpo.prender(grupo('t', [circulo(1.25, luzDe(COR.ciano), { grad: 'liso', op: 0.45 }), circulo(1, COR.verde, { z: 0.001, grad: 'd', forca: 0.5 }), circulo(0.5, COR.limao, { x: -0.15, y: 0.15, z: 0.002, grad: 'liso', op: 0.9 })]), lo + R.faixa(-28, 28), la + R.faixa(-16, 16), A, A * 0.8); } }
    corpo.prender(grupo('c', [circulo(1, COR.branco, { grad: 'v', forca: 0.35 })]), 0, 80, 0.6, 0.45);
    for (let i = 0; i < 7; i++) corpo.prender(grupo('nu', [elipse(1, 0.5, COR.branco, { grad: 'v', forca: 0.3, op: 0.92 }), elipse(0.6, 0.4, COR.branco, { x: 0.7, y: -0.04, z: 0.001, grad: 'v', op: 0.92 })]), R.faixa(-170, 170), R.faixa(-55, 55), R.faixa(0.3, 0.45), R.faixa(0.1, 0.15));
  } else if (nome === 'marte') { sorteioEsfera(R, 3, 70).forEach((p) => corpo.prender(mancha(1, R, tons(T(naPaleta('#8A3A33')).base), { grad: 'liso', op: 0.55 }), p.lon, p.lat, 0.42, 0.25)); [[0.2, 4], [0.1, 9]].forEach(([a, n], e) => sorteioEsfera(R, n, 80).forEach((p) => corpo.prender(crateraRica(tom, false), p.lon, p.lat, a, a))); corpo.prender(grupo('c', [circulo(1, COR.branco, { grad: 'v', forca: 0.35 })]), 0, 80, 0.55, 0.42); }
  else if (nome === 'jupiter') { bandas([COR.laranja, COR.marrom, COR.coral, COR.laranja, COR.areia], -76, 76, 11, 0.72, 0.02); corpo.prender(grupo('mancha', [elipse(1, 0.6, COR.vermelho, { grad: 'v', forca: 0.5 }), elipse(0.62, 0.36, COR.coral, { z: 0.001, grad: 'liso' }), elipse(0.28, 0.16, luzDe(COR.amarelo), { z: 0.002, grad: 'liso' })]), 25, -22, 0.34, 0.18); [[-40, 18], [70, 30], [-100, -30]].forEach(([lo, la]) => corpo.prender(elipse(1, 0.55, luzDe(COR.branco), { grad: 'd', op: 0.85 }), lo, la, 0.14, 0.08)); }
  else if (nome === 'saturno') {
    bandas([COR.laranja, COR.areia, COR.amarelo], -72, 72, 13, 0.5, 0.012);
    aneis = grupo('aneis'); const k = Math.sin(rad(17.5)), strips = [[1.3, 1.52, COR.marrom, 0.6], [1.56, 1.9, COR.areia, 1], [1.94, 2.02, COR.branco, 0.5], [2.06, 2.3, COR.areia, 0.9], [2.36, 2.44, COR.laranja, 0.8]];
    strips.forEach(([r0, r1, c, op], j) => { aneis.add(arcoAnel(r0, r1, 0, 180, tons(c), { esc: [1, k], grad: 'h', forca: 0.5, op, z: -0.3 + j * 0.001 }, 48), arcoAnel(r0, r1, 180, 360, tons(c), { esc: [1, k], grad: 'h', forca: 0.5, op, z: 0.3 + j * 0.001 }, 48)); });
    aneis.rotation.z = rad(-14);
  } else if (nome === 'urano') { bandas([COR.turquesa, COR.ciano], -60, 60, 20, 0.3, 0.008); aneis = grupo('aneis'); [[1.5, 1.58, COR.branco, 0.8], [1.72, 1.78, COR.ciano, 0.8]].forEach(([r0, r1, c, op], j) => { aneis.add(arcoAnel(r0, r1, 0, 180, tons(c), { esc: [1, 0.16], grad: 'liso', op, z: -0.3 + j * 0.001 }, 48), arcoAnel(r0, r1, 180, 360, tons(c), { esc: [1, 0.16], grad: 'liso', op, z: 0.3 + j * 0.001 }, 48)); }); aneis.rotation.z = rad(80); }
  else if (nome === 'netuno') { bandas([COR.anil, COR.ciano, COR.azul], -60, 60, 15, 0.45, 0.015); corpo.prender(elipse(1, 0.5, COR.branco, { grad: 'v', op: 0.9 }), 10, 30, 0.38, 0.07); corpo.prender(grupo('mancha', [elipse(1, 0.6, tons(COR.anil.sombra), { grad: 'liso', op: 0.85 })]), -30, -22, 0.26, 0.15); }
  corpo.fixo(pontos(36, semente + 1, [luzDe(cfg), COR.branco.base], { w: 1.8, h: 1.8, rMin: 0.012, rMax: 0.03, op: 0.35, z: 0.12 }));
  const disco = corpo.montar();
  // os anéis e o disco dividem profundidade: a metade de trás fica atrás, a da frente na frente
  const atras = aneis ? aneis.children.filter((c) => c.position.z < 0) : [], frente = aneis ? aneis.children.filter((c) => c.position.z > 0) : [];
  const gAtras = grupo('aneis-tras', atras, { rot: aneis ? graus(aneis.rotation.z) : 0 }), gFrente = grupo('aneis-frente', frente, { rot: aneis ? graus(aneis.rotation.z) : 0 });
  raiz.add(gAtras, disco, gFrente);
  if (nome === 'terra') raiz.add(...[0.1, 0.3].map((z, i) => circulo(1.08 + i * 0.09, luzDe(COR.ciano), { z: -0.02 - i * 0.001, grad: 'liso', op: 0.3 - i * 0.14 })));
  corpo.girar(0);
  return { raiz, luzG: corpo.luzG, girar: (d) => corpo.girar(d), angLuz: corpo.angLuz };
}
