// Células maiores e o campo do microscópio: glóbulo branco engolindo bactéria (fagocitose), célula humana em corte, campo do microscópio.
// Escala: 1 unidade = cerca de 1 micrômetro nas bactérias; aqui as células humanas ficam comprimidas (uma célula humana real é ainda maior).
import { circulo, elipse, anel, poligono, halo } from '../kit/forma.js';
import { recortar, brilho, arco, pontos } from '../kit/detalhe.js';
import { mola, ease, entre, chaves } from '../kit/anim.js';
import { cenaEmCamadas, reflexosDeLente } from '../kit/paralaxe.js';
import { FUNDO } from '../kit/cor.js';
import { marcarCamada } from '../kit/camadas.js';
import {
  COR, tons, mistura, grupo, pivo, empilhar, rad, aleatorio, TAU, PER, lim, suave, mix, BRANCO, tom, luzDe, sombraDe, meio, fundoDe, ond, ondA,
  capsula, tubo, paralela, perimetro, volCapsula, bola, bolaPlana, novelo, blob, blobFuncao, volBlob, fila, bokeh, flagelo,
} from './bacterias_base.js';
import { celulaProcarionte, cocoMedio } from './bacterias_formas.js';
import { cenaMicro } from './bacterias_base.js';

// ============================================================ GLÓBULO BRANCO ENGOLINDO UMA BACTÉRIA (fagocitose)
// 1) a bactéria chega e é reconhecida (pontos de reconhecimento), 2) pseudópodes a abraçam, 3) a membrana se fecha em volta
// (o fagossomo "estoura" para a forma com mola), 4) o fagossomo entra, lisossomos se fundem a ele, 5) a bactéria é digerida e some.
// AÇÃO SOBREPOSTA: os braços lideram, o corpo se inclina depois, o núcleo atrasa 0,25 s, as mitocôndrias 0,45 s, os grânulos 0,6 s.
// Loop de 14 s: no fim os lisossomos voltam e uma nova bactéria entra pela direita.
const GLOBULOS = {
  neutrofilo: { cor: 'branco', rx: 2.7, ry: 2.45, nucleo: 'lobos', alvo: 'bacilo', alvoCor: 'coral', gran: ['rosa', 'coral', 'roxo'], nGran: 46, rGran: [0.05, 0.11] },
  macrofago: { cor: 'rosa', rx: 3.0, ry: 2.75, nucleo: 'oval', alvo: 'cocos', alvoCor: 'turquesa', gran: ['roxo', 'magenta'], nGran: 12, rGran: [0.22, 0.4], vacuolos: true },
  eosinofilo: { cor: 'turquesa', rx: 2.7, ry: 2.45, nucleo: 'bilobo', alvo: 'cocobacilo', alvoCor: 'verde', gran: ['laranja', 'amarelo', 'vermelho'], nGran: 30, rGran: [0.1, 0.2] },
};

function mitocondria(L, W, cor, cor2) {
  const n = Math.max(3, Math.round(L / 0.2)), barras = [];
  for (let i = 0; i < n; i++) { const h = (W - 0.16) * 0.66, bx = -L / 2 + 0.2 + (i * (L - 0.4)) / (n - 1); barras.push(capsula(0.05, h, tons(tom(cor).sombra), { x: bx, y: (i % 2 ? 1 : -1) * ((W - 0.16) / 2 - h / 2), grad: 'liso', z: 0.01 })); }
  return volCapsula(L, W, cor, { extras: [capsula(L - 0.14, W - 0.14, tom(cor2), { grad: 'v', forca: 0.45, z: 0.006 }), ...barras], esp: true, grao: 0 });
}

export function globuloBranco({ tipo = 'neutrofilo', semente = 1, ambiente = true } = {}) {
  const C = GLOBULOS[tipo], R = aleatorio(semente), T = tom(C.cor), { rx, ry } = C, P = 14;
  const raiz = grupo('globulo-branco'), mov = grupo('mov');
  raiz.add(mov);
  const hl = halo(rx * 2.2, T.base, 0.2, { z: -0.1 });
  const proj = blob(0.3, -0.4, rx * 1.02, ry * 1.02, 9, 0.06, semente, COR.tinta, { op: 0.28, grad: 'liso' });

  // corpo com volume; os grânulos e a granulação são recortados pela silhueta
  const camG = [
    pontos(C.nGran, semente + 1, C.gran.map((c) => tom(c).base), { w: 2 * rx, h: 2 * ry, rMin: C.rGran[0], rMax: C.rGran[1], op: C.vacuolos ? 0.4 : 0.95, z: 0.02 }),
    pontos(40, semente + 2, [BRANCO, tons(T.luz)], { w: 2 * rx, h: 2 * ry, rMin: 0.03, rMax: 0.07, op: 0.55, z: 0.03 }),
  ];
  const corpo = volBlob(rx, ry, 9, 0.06, semente, C.cor, { extras: camG, grao: 160, sem: semente });

  // pseudópodes: duas correntes de elos (a de baixo é a de cima espelhada); cada elo tem sombra, corpo e faixa de luz
  const N = 9, COMP = 5.0, dl = COMP / N, h0 = 5, curlMax = rad(150);
  const pesos = Array.from({ length: N }, (_, i) => Math.pow((i + 1) / N, 1.6)), sp = pesos.reduce((a, b) => a + b, 0);
  const bracos = [1, -1].map((sinal) => {
    const g = grupo('braco', [], { x: 1.9, y: sinal * 1.9 }), piv = [];
    let pai = g;
    for (let i = 0; i < N; i++) {
      const w = 0.95 + (0.42 - 0.95) * (i / (N - 1));
      const p = pivo(i === 0 ? 0 : dl, 0, [
        capsula(dl + w * 0.9 + 0.06, w + 0.16, tons(T.sombra), { x: dl / 2, y: -0.07, grad: 'liso', z: -0.003 }),
        capsula(dl + w * 0.9, w, T, { x: dl / 2, grad: 'liso' }),
        capsula(dl * 0.85, w * 0.3, tons(T.luz), { x: dl / 2 - 0.04, y: w * 0.2, grad: 'liso', z: 0.003 }),
      ]);
      pai.add(p); piv.push(p); pai = p;
    }
    return { g, piv, sinal };
  });
  const bracosG = grupo('bracos', bracos.map((b) => b.g));

  // núcleo (3 lobos ligados / oval / 2 lobos) com cromatina; é um grupo à parte (atrasa em relação ao corpo)
  const nuc = grupo('nucleo');
  const NC = tipo === 'macrofago' ? 'roxo' : tipo === 'eosinofilo' ? 'magenta' : 'anil';
  const chroma = (r, s) => pontos(40, semente + s, [luzDe(NC), BRANCO, tons(COR.rosa.luz)], { w: 2 * r, h: 2 * r, rMin: r * 0.03, rMax: r * 0.07, op: 0.6, z: 0.03 });
  if (C.nucleo === 'lobos' || C.nucleo === 'bilobo') {
    const lobos = C.nucleo === 'lobos' ? [[-1.55, 0.95, 0.62], [-0.55, -0.1, 0.6], [-1.5, -1.05, 0.55]] : [[-1.5, 0.7, 0.8], [-0.7, -0.75, 0.75]];
    const liga = lobos.map(([x, y]) => [x, y]);
    nuc.add(tubo(liga, 0.3, tons(tom(NC).sombra), { z: -0.01 }), tubo(liga, 0.26, tom(NC), { z: 0 }), tubo(liga.map(([x, y]) => [x - 0.04, y + 0.06]), 0.07, luzDe(NC), { z: 0.004, op: 0.9 }));
    lobos.forEach(([x, y, r], i) => { const b = bola(r, NC, { extras: [chroma(r, 10 + i)], grao: 0 }); b.position.set(x, y, 0.02); nuc.add(b); });
  } else {
    const b = bola(1.35, NC, { extras: [novelo(0.8, 0.6, 'rosa', { semente: semente + 8, largura: 0.1, n: 200 }), bolaPlana(0.32, 'magenta', { x: 0.3, y: 0.2, z: 0.05 }), chroma(1.35, 12)], grao: 0 });
    b.scale.set(1.25, 0.95, 1); b.position.set(-0.9, 0.1, 0.02); nuc.add(b);
  }
  nuc.position.z = 0.4;

  // mitocôndrias, lisossomos (vão até o fagossomo), vacúolo
  const mitos = [[-2.0, -1.5, 0.95, 0.42, 20], [0.4, 1.9, 0.9, 0.4, -15], [0.2, -1.9, 0.85, 0.38, 8]].map(([x, y, L, W, r], i) => { const m = mitocondria(L, W, 'laranja', 'amarelo'); m.position.set(x, y, 0.2 + i * 0.01); m.rotation.z = rad(r); return { g: m, x, y, r, i }; });
  const lis = [[-0.9, -2.0], [-0.2, 2.1], [1.3, -1.6], [-2.1, -0.1], [0.6, 1.6]].map(([x, y], i) => ({ g: bolaPlana(0.2, 'amarelo', { x, y, z: 0.5 + i * 0.01 }), x, y, f: R.faixa(0, TAU), z: 0.5 + i * 0.01 }));

  // o alvo (bactéria) e o fagossomo. Camadas: a bactéria engolida é contexto (célula secundária); fagossomo, enzimas,
  // pontos de reconhecimento e a mancha da digestão são do glóbulo (assunto)
  const alvo = marcarCamada(grupo('alvo'), 'contexto'), par = grupo('par'), fagoA = grupo('fagoA'), fagoB = grupo('fagoB'), dig = grupo('digerida'), reco = grupo('reconhecimento'), brilhos = grupo('enzimas');
  let alvoCel = null, L = 2.4, W = 0.95, cocos = null;
  if (C.alvo === 'bacilo') { alvoCel = celulaProcarionte({ L, W, cor: C.alvoCor, cor2: 'amarelo', pelos: 10, comp: [0.15, 0.28], plas: 1, gran: 1, semente }); alvo.add(alvoCel.raiz); }
  else if (C.alvo === 'cocobacilo') { L = 1.9; W = 1.2; alvoCel = celulaProcarionte({ L, W, cor: C.alvoCor, cor2: 'amarelo', pelos: 8, comp: [0.15, 0.25], plas: 1, gran: 1, semente }); alvo.add(alvoCel.raiz); }
  else { L = 2.5; W = 1.2; cocos = [-0.62, 0.62].map((x, i) => { const c = cocoMedio(0.6, C.alvoCor, semente + i, 'amarelo', true); c.raiz.position.x = x; alvo.add(c.raiz); return c; }); }
  const fm = (cor, op1, op2) => [capsula(L + 0.9, W + 0.9, luzDe(cor), { op: op1, grad: 'liso' }), capsula(L + 0.8, W + 0.8, tons(tom(cor).sombra), { op: op2, grad: 'liso', z: 0.001 }), capsula(L + 0.62, W + 0.62, luzDe(cor), { op: op1 * 0.7, grad: 'liso', z: 0.002 }), elipse(0.3, 0.1, BRANCO, { x: -L * 0.3, y: (W + 0.9) * 0.34, rot: 8, op: 0.55, grad: 'liso', z: 0.004 })];
  fm('ciano', 0.5, 0.3).forEach((o) => fagoA.add(o)); fm('limao', 0.55, 0.3).forEach((o) => fagoB.add(o));
  dig.add(capsula(L, W, COR.limao, { op: 0.5, grad: 'liso', z: 0.05 }));
  const recoPts = [];
  for (let i = 0; i < 12; i++) { const p = perimetro(L + 0.5, W + 0.5, (W + 0.5) / 2, i / 12); const pt = circulo(0.065, tom('amarelo'), { x: p.x, y: p.y, grad: 'liso' }); recoPts.push(pt); reco.add(pt); }
  for (let i = 0; i < 9; i++) { const pt = circulo(0.05, BRANCO, { x: R.faixa(-L * 0.35, L * 0.35), y: R.faixa(-W * 0.3, W * 0.3), grad: 'liso', op: 0.9 }); brilhos.add(pt); }
  empilhar(par, [fagoA, fagoB, alvo, dig, brilhos, reco], 0.1);

  const pesoDe = (ph) => 0.2 * suave(entre(ph, 1.0, 3.2, (u) => u)) * (1 - suave(entre(ph, 9, 12, (u) => u))) + 0.1 * (mola(ph - 5.6, { freq: 6, amort: 3.5 }) - 1) * (ph > 5.6 && ph < 9 ? 1 : 0);
  empilhar(mov, [hl, proj, bracosG, corpo, nuc, ...mitos.map((m) => m.g), ...lis.map((l) => l.g), par], 0.0);
  bracosG.position.z = 0; corpo.position.z = 0.2; hl.position.z = -0.2;
  const f = R.faixa(0, TAU), xe = 1.25;
  const animar = (t) => {
    const ph = ((t % P) + P) % P;
    // bactéria: chega (desacelera), espera, é puxada para dentro, fica; no fim some e uma nova entra pela direita
    let x;
    if (ph < 1.8) x = mix(7.3, 3.7, ease.out(ph / 1.8));
    else if (ph < 3.0) x = 3.7 + ond(ph, 1, 0.05, 0);
    else if (ph < 5.6) x = mix(3.7, xe, ease.inOut((ph - 3.0) / 2.6));
    else x = xe + ond(ph, 1, 0.06, 0);
    const y = ond(ph, 2, 0.12 * (1 - suave(entre(ph, 1.7, 3.0, (u) => u))), f);
    const ang = ph < 1.8 ? mix(52, 90, ease.inOut(ph / 1.8)) : 90 + ond(ph, 1, 3, f) * suave(entre(ph, 3, 5.4, (u) => u));
    par.position.set(x, y, 0.8); par.rotation.z = rad(ang);
    const apar = entre(ph, 0, 0.6, ease.out), dg = entre(ph, 7.0, 9.5, ease.inOut), sumiu = entre(ph, 9.8, 11.2, ease.inOut);
    const eAlvo = Math.max(0.001, apar * (1 - 0.5 * dg) * (1 - sumiu));
    alvo.scale.set(eAlvo, eAlvo, 1); alvo.rotation.z = rad(25 * dg);
    if (alvoCel) alvoCel.animar(t); if (cocos) cocos.forEach((c, i) => { c.ribA.position.set(ond(t - i * 0.2, 1, 0.04, 0), ond(t, 2, 0.04, i), 0.03); });
    const fag = Math.max(0.001, Math.min(1.18, mola(ph - 3.2, { freq: 8, amort: 4 })) * (ph > 3.2 ? 1 : 0)) * (1 - sumiu);
    const fund = ph > 6.9 && ph < 10.6;
    fagoA.scale.set(fag, fag, 1); fagoA.visible = !fund && fag > 0.002;
    fagoB.scale.set(fag, fag, 1); fagoB.visible = fund && fag > 0.002;
    dig.visible = ph > 7.3 && ph < 10.4; dig.scale.set(1 - 0.5 * dg, 1 - 0.5 * dg, 1);
    brilhos.visible = ph > 7.2 && ph < 10.4; brilhos.children.forEach((b, i) => { const k = 0.5 + 0.5 * Math.abs(Math.sin((TAU * (t + i * 0.37)) / 1.6)); b.scale.setScalar(k); });
    reco.visible = ph > 1.2 && ph < 3.6;
    recoPts.forEach((p, i) => { const k = Math.max(0.001, mola(ph - 1.3 - i * 0.05, { freq: 8, amort: 4 })); p.scale.setScalar(k * (1 - suave(entre(ph, 3.0, 3.6, (u) => u)))); });
    // pseudópodes: LIDERAM (crescem a partir de 0.5 s), enrolam e voltam para dentro do corpo
    const e = suave(entre(ph, 0.5, 2.7, (u) => u)) * (1 - suave(entre(ph, 3.4, 5.6, (u) => u)));
    const c = suave(entre(ph, 0.8, 3.0, (u) => u)) * (1 - suave(entre(ph, 3.4, 5.6, (u) => u)));
    for (const b of bracos) {
      const s = mix(0.12, 1, e);
      b.g.visible = e > 0.005; b.g.scale.set(s, b.sinal * s, 1);
      b.piv.forEach((p, i) => { p.rotation.z = (i === 0 ? rad(h0) : 0) - curlMax * c * (pesos[i] / sp) + (i > 3 ? ond(t - i * 0.1, 1, 1.2, 0) * rad(1) * 4 : 0); });
    }
    // lisossomos: vão até o fagossomo, se fundem e voltam no fim do loop
    lis.forEach((l, i) => {
      const u = entre(ph, 5.4 + i * 0.3, 7.0 + i * 0.3, ease.inOut), back = entre(ph, 11.6 + i * 0.2, 13.4 + i * 0.2, ease.inOut);
      const tx = xe + ond(i, 1, 0.5, 0), ty = (i % 2 ? 1 : -1) * (0.3 + 0.15 * i), uu = u * (1 - back);
      const k = Math.max(0.001, 1 - suave(entre(uu, 0.88, 1, (v) => v)));
      l.g.position.set(mix(l.x + ond(t, 1, 0.07, l.f), tx, uu), mix(l.y + ond(t, 2, 0.07, l.f + 1), ty, uu), l.z);
      l.g.scale.set(k, k, 1);
    });
    // corpo: inclina para o alvo e assenta com mola; o núcleo, as mitocôndrias e os grânulos seguem com atraso
    const s = ond(t, 1, 0.012, f), off = pesoDe(ph);
    corpo.position.x = off; corpo.scale.set(1 + s + off * 0.12, 1 - s - off * 0.1, 1);
    nuc.position.x = pesoDe(((t - 0.25) % P + P) % P); nuc.rotation.z = rad(ond(t - 0.25, 1, 3, f));
    mitos.forEach((m) => { const d = pesoDe(((t - 0.45) % P + P) % P); m.g.position.set(m.x + d + ond(t - 0.45, 1, 0.12, m.i), m.y + ond(t - 0.45, 2, 0.1, m.i + 1), 0.2 + m.i * 0.01); m.g.rotation.z = rad(m.r + ond(t - 0.45, 1, 6, m.i)); });
    camG[0].position.set(pesoDe(((t - 0.6) % P + P) % P) - off, ond(t - 0.6, 2, 0.05, 0), 0.02); camG[1].position.set(ond(t - 0.3, 1, -0.07, 1), ond(t - 0.3, 2, 0.05, 0), 0.03);
    hl.material.opacity = 0.2 + ond(t, 1, 0.05, f);
  };
  animar(0);
  return cenaMicro({ sujeito: { raiz, animar }, S: 3.6, semente, cores: [C.cor === 'branco' ? 'roxo' : C.cor, C.alvoCor, 'amarelo'], ambiente });
}

// ============================================================ CÉLULA HUMANA EM CORTE
// Camadas em profundidade (paralaxe interna): o fundo (núcleo, retículo, centrossomo) mexe pouco e atrasado; o meio (mitocôndrias,
// Golgi, lisossomos) mexe mais; a frente (vesículas e as esferas que correm pelos microtúbulos) mexe mais ainda.
const CELULAS = {
  animal: { cito: 'rosa', mem: 'magenta', nuc: 'anil', er: 'turquesa', golgi: 'roxo', mito: 'laranja', mito2: 'amarelo', micro: 16, mitos: 4, lip: 0, glic: 0 },
  intestinal: { cito: 'ciano', mem: 'azul', nuc: 'roxo', er: 'rosa', golgi: 'magenta', mito: 'amarelo', mito2: 'laranja', micro: 40, mitos: 5, lip: 0, glic: 0 },
  hepatico: { cito: 'areia', mem: 'coral', nuc: 'anil', er: 'verde', golgi: 'roxo', mito: 'vermelho', mito2: 'coral', micro: 10, mitos: 8, lip: 6, glic: 90 },
};

export function celulaHumana({ tipo = 'animal', semente = 1, ambiente = true } = {}) {
  const C = CELULAS[tipo], R = aleatorio(semente), RX = 8.6, RY = 6.8;
  const raiz = grupo('celula-humana'), mov = grupo('mov');
  raiz.add(mov);
  const eli = (u, k = 1, dx = 0, dy = 0) => [Math.cos(u) * RX * k + dx, Math.sin(u) * RY * k + dy];
  const hl = halo(10, tom(C.mem).base, 0.18, { z: -0.1 });
  const proj = blob(0.5, -0.6, RX * 1.02, RY * 1.02, 10, 0.04, semente, COR.tinta, { op: 0.28, grad: 'liso' });

  // membrana: microvilosidades (atrás), banda com bicamada (cabeças de fosfolipídio em duas filas) e proteínas
  const micro = grupo('microvilos'), mv = [];
  for (let i = 0; i < C.micro; i++) {
    const u = tipo === 'intestinal' ? mix(rad(18), rad(162), (i + 0.5) / C.micro) : (TAU * (i + R.faixa(-0.2, 0.2))) / C.micro;
    const [px, py] = eli(u, 0.985), comp = R.faixa(0.45, 0.75) * (tipo === 'intestinal' ? 1.3 : 1);
    const g = pivo(px, py, [capsula(comp, 0.2, tons(tom(C.mem).sombra), { x: comp / 2, y: -0.02, grad: 'liso' }), capsula(comp, 0.17, tom(C.mem), { x: comp / 2, grad: 'liso', z: 0.001 }), capsula(comp * 0.8, 0.05, luzDe(C.mem), { x: comp / 2, y: 0.045, grad: 'liso', z: 0.002 })]);
    g.rotation.z = u; mv.push({ g, u, i }); micro.add(g);
  }
  const memb = blob(0, 0, RX, RY, 10, 0.04, semente, tom(C.mem), { grad: 'v', forca: 0.5 });
  const NB = 96, cab1 = [], cab2 = [];
  for (let i = 0; i < NB; i++) { const u = (TAU * i) / NB; cab1.push(eli(u, 0.985)); cab2.push(eli(u + 0.03, 0.955)); }
  const bicam = grupo('bicamada', [fila(cab1, 0.085, [luzDe(C.mem), BRANCO], { op: 0.9, sem: semente }), fila(cab2, 0.07, [luzDe(C.mem)], { op: 0.8, sem: semente + 1 })]);

  // citoplasma com volume; granulação em 3 escalas e ribossomos livres, recortados pela silhueta
  const camC = [
    pontos(130, semente + 1, [tons(tom(C.cito).luz), BRANCO], { w: 2 * RX, h: 2 * RY, rMin: 0.05, rMax: 0.13, op: 0.45, z: 0.02 }),
    pontos(50, semente + 2, [fundoDe(C.cito, 0.8)], { w: 2 * RX, h: 2 * RY, rMin: 0.2, rMax: 0.45, op: 0.3, z: 0.02 }),
    pontos(Math.max(40, C.glic), semente + 3, [tons(tom(C.cito).sombra), tons(tom(C.mem).luz)], { w: 2 * RX, h: 2 * RY, rMin: 0.06, rMax: 0.11, op: C.glic ? 0.8 : 0.5, z: 0.025 }),
  ];
  const citoplasma = volBlob(RX * 0.955, RY * 0.955, 10, 0.04, semente, C.cito, { extras: camC, grao: 200, sem: semente + 4 });

  // FUNDO: núcleo (envoltório duplo com poros, cromatina, nucléolo), retículo rugoso e liso, centrossomo com microtúbulos
  const N0 = [-2.2, 0.6], fundoG = grupo('fundo');
  const cromA = novelo(1.6, 1.2, 'ciano', { semente: semente + 1, largura: 0.13, n: 380 }), cromB = novelo(1.1, 0.8, 'rosa', { semente: semente + 2, largura: 0.12, n: 260 });
  cromA.position.set(0.5, -0.3, 0.02); cromB.position.set(-0.3, -1.15, 0.03);
  const nucleolo = bolaPlana(0.8, 'magenta', { x: -0.7, y: 0.75, z: 0.05 });
  const nucleo = bola(2.95, C.nuc, { extras: [circulo(2.66, tom(C.nuc), { grad: 'd', forca: 0.6, z: 0.01 }), pontos(120, semente + 5, [luzDe(C.nuc), BRANCO], { w: 5.4, h: 5.4, rMin: 0.03, rMax: 0.07, op: 0.45, z: 0.02 }), cromA, cromB, nucleolo], grao: 0 });
  const poroPts = Array.from({ length: 20 }, (_, i) => [Math.cos((TAU * i) / 20) * 2.8, Math.sin((TAU * i) / 20) * 2.8]);
  const poros = grupo('poros', [fila(poroPts, 0.13, [tom('amarelo')], { z: 0.2 }), fila(poroPts, 0.07, [tons(COR.tinta.base)], { z: 0.21 })]);
  const nucG = grupo('nucleo', [nucleo, poros], { x: N0[0], y: N0[1], z: 0.1 });
  const erG = grupo('reticulo');
  const erTom = tom(C.er);
  [[3.5, -110, 56], [4.0, -102, 44], [4.5, -94, 30], [5.0, -86, 14]].forEach(([r0, a0, a1], k) => {
    const pts = [], rib = [];
    for (let i = 0; i <= 60; i++) { const a = rad(a0 + ((a1 - a0) * i) / 60), rr = r0 + 0.09 * Math.sin(7 * a + k * 1.7); pts.push([N0[0] + rr * Math.cos(a), N0[1] + rr * Math.sin(a)]); }
    const nd = Math.round((rad(a1 - a0) * r0) / 0.42);
    for (let i = 0; i <= nd; i++) { const a = rad(a0 + ((a1 - a0) * i) / nd), rr = r0 + 0.1 * Math.sin(7 * a + k * 1.7) + 0.27; rib.push([N0[0] + rr * Math.cos(a), N0[1] + rr * Math.sin(a)]); }
    const arc = grupo('arco', [tubo(pts.map(([x, y]) => [x + 0.06, y - 0.07]), 0.36, tons(erTom.sombra), { z: -0.002 }), tubo(pts, 0.34, erTom, { grad: 'v', forca: 0.5 }), tubo(pts.map(([x, y]) => [x - 0.03, y + 0.09]), 0.09, tons(erTom.luz), { z: 0.003, op: 0.9 }), fila(rib, 0.075, [BRANCO, luzDe('amarelo')], { z: 0.01, sem: k + semente })]);
    arc.userData.k = k; erG.add(arc);
  });
  for (let k = 0; k < 3; k++) {
    const pts = [], cx = 2.0 + k * 0.4, cy = -4.2 + k * 0.3;
    for (let i = 0; i <= 26; i++) { const u = i / 26; pts.push([cx + u * 2.6 - 0.2, cy + 0.34 * Math.sin(u * 9 + k * 2) + (k - 1) * 0.35]); }
    erG.add(tubo(pts.map(([x, y]) => [x + 0.04, y - 0.05]), 0.19, tons(COR.ciano.sombra), { z: -0.002 }), tubo(pts, 0.17, COR.ciano, { grad: 'v', forca: 0.5 }), tubo(pts, 0.05, luzDe('ciano'), { z: 0.003, op: 0.85 }));
  }
  // centrossomo (dois centríolos em ângulo reto) e microtúbulos que o ligam à periferia; esferas correm por eles
  const cen = grupo('centrossomo', [], { x: 1.3, y: 2.6 });
  for (const [r, dx, dy] of [[0, 0, 0], [90, 0.42, -0.22]]) {
    const c = grupo('centriolo', [volCapsula(0.7, 0.3, 'verde', { esp: false, grao: 0, raioPonta: 0.06 })], { x: dx, y: dy }); c.rotation.z = rad(r);
    const pts = Array.from({ length: 9 }, (_, i) => [-0.28 + i * 0.07, 0.0]);
    c.add(fila(pts, 0.03, [BRANCO], { z: 0.3, op: 0.8 })); cen.add(c);
  }
  const alvosMt = [[-6.6, 4.4], [5.8, 4.8], [7.4, -0.6], [3.2, -5.6], [-3.0, -5.9], [-7.0, -2.2], [-0.6, 5.8]];
  const mtG = grupo('microtubulos'), bolasMt = [];
  alvosMt.forEach(([ax, ay], i) => {
    const pts = [], n = 22;
    for (let j = 0; j <= n; j++) { const u = j / n; pts.push([mix(1.3, ax, u) + 0.35 * Math.sin(u * 5 + i) * u, mix(2.6, ay, u) + 0.3 * Math.cos(u * 4 + i) * u]); }
    mtG.add(tubo(pts, 0.07, tons(tom(C.cito).sombra), { op: 0.7 }), tubo(pts, 0.03, luzDe(C.mem), { z: 0.003, op: 0.8 }));
    bolasMt.push({ pts, g: bolaPlana(0.13, ['amarelo', 'ciano', 'limao'][i % 3], { z: 0.5 }), i });
  });
  fundoG.add(mtG, erG, nucG, cen); bolasMt.forEach((b) => fundoG.add(b.g));

  // MEIO: Golgi, mitocôndrias, lisossomos, peroxissomos, gotas de lipídio
  const meioG = grupo('meio');
  const golgi = grupo('golgi', [], { x: 4.0, y: 3.5 });
  for (let i = 0; i < 5; i++) {
    const pts = [], a = 52 - i * 4.5;
    for (let j = 0; j <= 20; j++) { const th = rad(-a + (2 * a * j) / 20); pts.push([-i * 0.43 + 1.6 * Math.cos(th), 1.6 * Math.sin(th)]); }
    const w = (u) => 0.3 + 0.16 * Math.pow(Math.abs(2 * u - 1), 2), c = tom(i % 2 ? COR.azul : C.golgi);
    golgi.add(tubo(pts.map(([x, y]) => [x + 0.05, y - 0.06]), (u) => w(u) + 0.03, tons(c.sombra), { z: i * 0.006 - 0.003 }), tubo(pts, w, c, { grad: 'v', forca: 0.5, z: i * 0.006 }), tubo(pts.map(([x, y]) => [x - 0.03, y + 0.07]), (u) => w(u) * 0.28, tons(c.luz), { z: i * 0.006 + 0.003, op: 0.9 }));
  }
  golgi.rotation.z = rad(15);
  const posM = [[4.6, -2.4, 2.5, 1.1, 25], [-6.2, -3.2, 2.2, 1.0, -28], [-6.4, 3.9, 2.0, 0.95, 38], [6.5, 0.4, 2.1, 0.95, 80], [0.4, -5.2, 2.3, 1.0, 5], [-4.8, -0.2, 1.8, 0.9, -60], [2.0, 4.6, 1.9, 0.9, 20], [6.0, -4.3, 1.9, 0.9, -35]];
  const mitos = posM.slice(0, C.mitos).map(([x, y, L, W, r], i) => { const g = mitocondria(L, W, C.mito, C.mito2); g.position.set(x, y, 0.1 + i * 0.01); g.rotation.z = rad(r); return { g, x, y, r, i }; });
  const lisos = [[-6.6, 0.3, 'amarelo'], [2.2, -3.4, 'limao'], [-3.6, 4.8, 'amarelo']].map(([x, y, c], i) => ({ g: bolaPlana(0.4, c, { x, y, z: 0.3 }), x, y, f: R.faixa(0, TAU), i }));
  const perox = [[-1.4, -5.2], [6.7, 3.0]].map(([x, y], i) => { const g = bolaPlana(0.32, 'limao', { x, y, z: 0.3 }); g.add(poligono([[-0.09, -0.09], [0.09, -0.09], [0.09, 0.09], [-0.09, 0.09]], tons(COR.verde.sombra), { z: 0.01, grad: 'liso' })); return { g, x, y, f: R.faixa(0, TAU) }; });
  const lipid = Array.from({ length: C.lip }, (_, i) => { const x = R.faixa(-6.5, 6.5), y = R.faixa(-4.8, 4.8), r = R.faixa(0.3, 0.55); return { g: bolaPlana(r, 'amarelo', { x, y, z: 0.25 }), x, y, f: R.faixa(0, TAU) }; }).filter((l) => Math.hypot(l.x - N0[0], l.y - N0[1]) > 3.4);
  mitos.forEach((m) => meioG.add(m.g)); lisos.forEach((l) => meioG.add(l.g)); perox.forEach((p) => meioG.add(p.g)); lipid.forEach((l) => meioG.add(l.g)); meioG.add(golgi);

  // FRENTE: vesículas (algumas saem do Golgi e viajam até a membrana)
  const frenteG = grupo('frente');
  const ves = [[1.4, -1.4, 0.22, 'ciano'], [-5.8, -0.9, 0.18, 'limao'], [0.6, 4.6, 0.26, 'amarelo'], [6.2, -4.0, 0.2, 'ciano'], [-3.8, -5.3, 0.22, 'limao'], [-2.0, 5.0, 0.19, 'ciano'], [7.1, 2.2, 0.2, 'limao'], [3.6, 0.6, 0.17, 'rosa'], [-6.9, 2.4, 0.2, 'amarelo'], [5.4, -1.6, 0.18, 'limao'], [-1.8, -3.9, 0.21, 'rosa'], [2.9, 5.2, 0.19, 'ciano'], [-4.2, 3.1, 0.17, 'limao']].map(([x, y, r, c], i) => ({ g: bolaPlana(r, c, { x, y, z: 0.1 }), x, y, f: R.faixa(0, TAU), i }));
  ves.forEach((v) => frenteG.add(v.g));
  const vesG = [0, 1, 2, 3].map((j) => ({ g: bolaPlana(0.2 + (j % 2) * 0.05, ['ciano', 'limao', 'amarelo', 'ciano'][j], { z: 0.3 }), j }));
  vesG.forEach((v) => frenteG.add(v.g));

  // ribossomos livres em duas escalas (instanciados)
  const livres = [];
  const orgs = [{ x: N0[0], y: N0[1], r: 5.6 }, { x: 4, y: 3.5, r: 2.4 }, ...mitos.map((m) => ({ x: m.x, y: m.y, r: 1.8 })), ...lisos.map((l) => ({ x: l.x, y: l.y, r: 0.9 }))];
  for (let tent = 0; livres.length < 60 && tent < 4000; tent++) {
    const x = R.faixa(-RX * 0.9, RX * 0.9), y = R.faixa(-RY * 0.9, RY * 0.9);
    if ((x / (RX * 0.88)) ** 2 + (y / (RY * 0.88)) ** 2 > 1) continue;
    if (orgs.some((o) => Math.hypot(x - o.x, y - o.y) < o.r)) continue;
    livres.push([x, y]);
  }
  const rl = fila(livres, [0.05, 0.085], [BRANCO, luzDe('amarelo')], { op: 0.9, sem: semente + 7 });

  // córtex de actina (filamentos curtos e curvos logo dentro da membrana) e vacúolos translúcidos com especular
  const cortex = grupo('cortex');
  for (let i = 0; i < 30; i++) {
    const u0 = (TAU * (i + R.faixa(-0.2, 0.2))) / 30, pts = [];
    for (let j = 0; j <= 8; j++) { const u = u0 + (j / 8) * 0.16; pts.push(eli(u, 0.9 - 0.012 * Math.sin(j * 1.7 + i))); }
    cortex.add(tubo(pts, 0.07, tons(tom(C.cito).sombra), { op: 0.75, z: i * 0.0002 }), tubo(pts.map(([x, y]) => [x - 0.02, y + 0.03]), 0.025, luzDe(C.cito), { op: 0.9, z: i * 0.0002 + 0.003 }));
  }
  const vacG = grupo('vacuolos');
  [[-5.4, -1.3, 1.0], [6.4, 2.6, 0.7]].forEach(([x, y, r], i) => { if (i && tipo !== 'animal') return; vacG.add(grupo('vac', [circulo(r, tons(tom(C.cito).sombra), { grad: 'liso', op: 0.55 }), circulo(r * 0.92, luzDe(C.cito), { x: -r * 0.04, y: r * 0.05, grad: 'd', forca: 0.4, op: 0.5, z: 0.002 }), anel(r * 0.9, r, BRANCO, { grad: 'liso', op: 0.5, z: 0.004 }), brilho(r * 0.2, { x: -r * 0.45, y: r * 0.5 })], { x, y })); });
  const camadas = [micro, memb, bicam, citoplasma, cortex, vacG, fundoG, meioG, frenteG, rl];
  empilhar(mov, [hl, proj, ...camadas], 0.4);
  const f = R.faixa(0, TAU);
  const animar = (t) => {
    const s = ond(t, 1, 0.008, f);
    mov.scale.set(1 + s, 1 - s, 1);
    // paralaxe interna: cada profundidade se mexe numa quantidade e com um atraso
    fundoG.position.set(ond(t - 0.5, 1, 0.07, f), ond(t - 0.5, 2, 0.05, 1), fundoG.position.z);
    meioG.position.set(ond(t - 0.25, 1, 0.14, f + 1), ond(t - 0.25, 2, 0.1, 2), meioG.position.z);
    frenteG.position.set(ond(t, 1, 0.22, f + 2), ond(t, 2, 0.14, 3), frenteG.position.z);
    rl.position.set(ond(t - 0.1, 1, 0.1, 0), ond(t - 0.1, 2, 0.07, 1), rl.position.z);
    mv.forEach((m) => { m.g.rotation.z = m.u + rad(ond(t - m.i * 0.1, 1, 6, 0)); });
    poros.rotation.z = rad(ond(t, 1, 14, 0)) + (TAU * t) / PER / 6;
    nucleolo.scale.setScalar(1 + ond(t, 2, 0.05, 1));
    cortex.rotation.z = rad(ond(t - 0.15, 1, 0.5, 0)); vacG.position.set(ond(t - 0.2, 1, 0.1, 1), ond(t - 0.2, 2, 0.08, 2), vacG.position.z);
    cromA.rotation.z = rad(ond(t - 0.2, 1, 7, 0)); cromB.rotation.z = rad(ond(t - 0.4, 1, -9, 1));
    erG.children.forEach((a, i) => { a.rotation.z = rad(ond(t - i * 0.25, 1, 0.7, 0)); });
    mitos.forEach((m, i) => { const k = 1 + ond(t - i * 0.15, 1, 0.035, m.i); m.g.scale.set(k, 1 / k, 1); m.g.position.set(m.x + ond(t - i * 0.15, 1, 0.28, m.i), m.y + ond(t - i * 0.15, 2, 0.22, m.i + 1), m.g.position.z); m.g.rotation.z = rad(m.r + ond(t - i * 0.15, 1, 6, m.i)); });
    lisos.forEach((l) => l.g.position.set(l.x + ond(t, 1, 0.12, l.f), l.y + ond(t, 2, 0.12, l.f + 1), 0.3));
    perox.forEach((p) => p.g.position.set(p.x + ond(t, 1, 0.1, p.f), p.y + ond(t, 2, 0.1, p.f + 1), 0.3));
    lipid.forEach((l) => l.g.position.set(l.x + ond(t, 1, 0.1, l.f), l.y + ond(t, 2, 0.08, l.f + 1), 0.25));
    ves.forEach((v) => v.g.position.set(v.x + ond(t, 1, 0.22, v.f), v.y + ond(t, 2, 0.22, v.f + 1.3), 0.1));
    // esteira do Golgi: cada vesícula sai, cresce, anda até a membrana e some (loop PER)
    vesG.forEach((v) => {
      const u = ((((t / PER) * 1 + v.j / 4) % 1) + 1) % 1, ex = suave(entre(u, 0, 0.12, (x) => x)) * (1 - suave(entre(u, 0.88, 1, (x) => x)));
      const e = Math.max(0.001, ex);
      v.g.position.set(mix(5.7, 7.5, ease.inOut(u)), mix(2.9, 3.7, u) + (v.j - 1.5) * 0.35 * (1 - 0.5 * u), 0.3); v.g.scale.set(e, e, 1);
    });
    // esferas correm pelos microtúbulos (motor), escalonadas
    bolasMt.forEach((b) => {
      const u = ((((t / PER) * 2 + b.i * 0.31) % 1) + 1) % 1, e = ease.inOut(u), k = Math.max(0.001, suave(entre(u, 0, 0.1, (x) => x)) * (1 - suave(entre(u, 0.9, 1, (x) => x))));
      const idx = Math.min(b.pts.length - 1, Math.floor(e * (b.pts.length - 1)));
      b.g.position.set(b.pts[idx][0], b.pts[idx][1], 0.5); b.g.scale.set(k, k, 1);
    });
    hl.material.opacity = 0.18 + ond(t, 1, 0.05, f);
  };
  animar(0);
  return cenaMicro({ sujeito: { raiz, animar }, S: 8, semente, cores: [C.mem, C.nuc, 'amarelo'], ambiente });
}

// ============================================================ CAMPO DO MICROSCÓPIO
// Disco da ocular (fixo) com borda de metal, retículo e barra de escala sem texto; DENTRO, planos de profundidade com paralaxe e
// câmera em deriva: fundo difuso (d=9), longe (d=4), plano de foco (d=0) e perto, fora de foco e rápido (d=-1.2).
// Cada organismo tem a deriva (Brownian + corrente) e a rotação dele; as células do sangue rolam (squash no eixo).
function bastao4(L, W, cor) {
  const t = tom(cor), g = grupo('b');
  empilhar(g, [capsula(L, W, tons(t.sombra), { grad: 'liso' }), capsula(L - W * 0.08, W * 0.9, t, { y: W * 0.05, grad: 'v', forca: 0.5 }), capsula(L * 0.7, W * 0.34, meio(t, 0.6), { x: -L * 0.04, y: W * 0.16, grad: 'liso', op: 0.9 }), capsula(L * 0.36, W * 0.1, BRANCO, { x: -L * 0.14, y: W * 0.26, grad: 'liso', op: 0.55 })], 0.002);
  return g;
}
function diatomacea(r, cor) {
  const t = tom(cor), g = grupo('diatomacea');
  const it = [circulo(r, tons(t.sombra), { grad: 'liso' }), circulo(r * 0.94, t, { grad: 'd', forca: 0.55, x: -r * 0.03, y: r * 0.04 }), circulo(r * 0.7, meio(t, 0.5), { grad: 'd', forca: 0.3, x: -r * 0.06, y: r * 0.08, op: 0.9 }), anel(r * 0.66, r * 0.72, tons(t.luz), { grad: 'liso', op: 0.8 })];
  for (let i = 0; i < 14; i++) { const a = (TAU * i) / 14; it.push(capsula(r * 0.5, r * 0.05, tons(t.sombra), { x: Math.cos(a) * r * 0.4, y: Math.sin(a) * r * 0.4, rot: (a * 180) / Math.PI, grad: 'liso', op: 0.7 })); }
  it.push(circulo(r * 0.12, tons(t.luz), { grad: 'liso' }), brilho(r * 0.16, { x: -r * 0.4, y: r * 0.45 }));
  return empilhar(g, it, 0.002);
}
function paramecio(L, W, cor) {
  const t = tom(cor), g = grupo('paramecio'), cilios = [];
  for (let i = 0; i < 34; i++) { const p = perimetro(L, W, W / 2, i / 34); const c = pivo(p.x * 0.99, p.y * 0.99, [capsula(0.26, 0.04, tons(t.luz), { x: 0.13, grad: 'liso' })]); c.rotation.z = p.ang; cilios.push({ c, a0: p.ang, i }); g.add(c); }
  const corpo = volCapsula(L, W, cor, { extras: [elipse(L * 0.14, W * 0.22, COR.roxo, { x: L * 0.12, y: W * 0.02, grad: 'd', forca: 0.5, z: 0.02 }), bolaPlana(W * 0.12, 'limao', { x: -L * 0.3, y: W * 0.1, z: 0.03 }), bolaPlana(W * 0.1, 'amarelo', { x: -L * 0.12, y: -W * 0.16, z: 0.03 }), bolaPlana(W * 0.09, 'laranja', { x: L * 0.3, y: -W * 0.12, z: 0.03 }), capsula(L * 0.36, W * 0.07, tons(t.sombra), { x: -L * 0.05, y: -W * 0.3, rot: 6, grad: 'liso', z: 0.02 })], grao: 0.5 });
  g.add(corpo);
  return { g, cilios };
}

export function campoMicroscopio({ tipo = 'lagoa', semente = 1, ambiente = true } = {}) {
  const R = aleatorio(semente), RF = 6.0;
  const raiz = grupo('campo');
  const noCampo = (k = 0.92) => { const a = R.faixa(0, TAU), d = RF * k * Math.sqrt(R.n()); return [Math.cos(a) * d, Math.sin(a) * d]; };

  // plano de foco: organismos nítidos e ricos (a peça, com a lente)
  const foco = marcarCamada(grupo('foco'), 'assunto'), items = [];
  const K = 1.3;
  const add = (g, o = {}) => { const [x, y] = noCampo(); g.scale.setScalar(K); items.push({ g, sc: K, x, y, ax: R.faixa(0.5, 1.1) * (o.mover ?? 1), ay: R.faixa(0.5, 1.1) * (o.mover ?? 1), wx: 1, wy: 1, px: R.faixa(0, TAU), py: R.faixa(0, TAU), r0: R.faixa(0, 180), rj: o.rj ?? 25, fx: o.fx ?? 4, tomb: o.tomb ?? 0, d: o.d ?? 0 }); foco.add(g); return items[items.length - 1]; };
  const cores = ['turquesa', 'limao', 'coral', 'amarelo', 'magenta'];
  let param = null;
  if (tipo === 'lagoa') {
    for (let i = 0; i < 2; i++) add(diatomacea(R.faixa(0.7, 0.95), i ? 'amarelo' : 'laranja'), { mover: 0.5, rj: 15 });
    param = paramecio(2.6, 1.0, 'turquesa'); add(param.g, { mover: 0.6, rj: 14 });
    for (let i = 0; i < 2; i++) { const g = grupo('alga'); for (let k = 0; k < 4; k++) g.add(bolaPlana(0.36, k % 2 ? 'verde' : 'limao', { x: k * 0.62 - 0.9, y: Math.sin(k * 1.3) * 0.12, z: k * 0.01 })); add(g, { mover: 0.8 }); }
    for (let i = 0; i < 10; i++) add(bastao4(R.faixa(0.9, 1.4), R.faixa(0.36, 0.5), R.escolher(['turquesa', 'limao', 'rosa'])), {});
    for (let i = 0; i < 9; i++) add(bolaPlana(R.faixa(0.22, 0.34), R.escolher(['magenta', 'coral', 'amarelo'])), {});
  } else if (tipo === 'cultura') {
    for (let i = 0; i < 24; i++) add(bastao4(R.faixa(0.95, 1.5), R.faixa(0.4, 0.54), R.escolher(cores)), { rj: 40 });
    for (let i = 0; i < 12; i++) add(bolaPlana(R.faixa(0.24, 0.36), R.escolher(cores)), {});
    for (let i = 0; i < 3; i++) { const g = grupo('cadeia'); for (let k = 0; k < 5; k++) g.add(bolaPlana(0.28, cores[(i + 1) % 5], { x: k * 0.52 - 1.04, y: 0.1 * Math.sin(k + i), z: k * 0.01 })); add(g, { mover: 0.8 }); }
  } else {
    for (let i = 0; i < 15; i++) {
      const r = R.faixa(0.62, 0.78);
      const h = bola(r, 'vermelho', { extras: [circulo(r * 0.54, tons(COR.vermelho.sombra), { grad: 'd', forca: 0.4, op: 0.85, z: 0.01 }), circulo(r * 0.4, tons(mistura(COR.vermelho.base, COR.coral.luz, 0.5)), { grad: 'd', forca: 0.3, z: 0.012 })], grao: 0 });
      add(h, { mover: 0.8, tomb: R.faixa(0.3, 0.7), fx: 3 });
    }
    for (let i = 0; i < 3; i++) {
      const r = R.faixa(1.0, 1.2), n = 3;
      const w = bola(r, 'branco', { extras: [...[[-0.28, 0.2, 0.34], [0.1, -0.12, 0.34], [0.3, 0.3, 0.28]].map(([x, y, q], k) => bolaPlana(q * r, 'anil', { x: x * r, y: y * r, z: 0.02 + k * 0.001 })), pontos(22, semente + i, [tons(COR.rosa.base), tons(COR.coral.luz)], { w: 2 * r, h: 2 * r, rMin: r * 0.04, rMax: r * 0.08, op: 0.9, z: 0.015 })], grao: 0 });
      add(w, { mover: 0.5, rj: 10 });
    }
    for (let i = 0; i < 10; i++) add(bolaPlana(R.faixa(0.12, 0.2), 'rosa'), {});
    for (let i = 0; i < 4; i++) add(bastao4(R.faixa(0.9, 1.3), R.faixa(0.36, 0.46), R.escolher(['limao', 'turquesa'])), {});
  }
  items.forEach((it, i) => { it.g.position.z = 0.05 + i * 0.01; it.z = it.g.position.z; });

  // camadas do fundo e da frente (kit/camadas.js): bokeh de longe = ambiente; bactérias fora de foco ao longe = contexto; bokeh de perto = frente
  const frios = [COR.anil.base, COR.roxo.base, COR.azul.base, COR.magenta.sombra];
  const longeG = grupo('longe', [
    marcarCamada(bokeh(18, semente + 11, frios, { w: RF * 2.6, h: RF * 2.6, rMin: 0.2, rMax: 0.55, op: 0.28 }), 'ambiente'),
    marcarCamada(bokeh(30, semente + 12, [tons(COR.turquesa.luz), tons(COR.rosa.luz), tons(COR.amarelo.luz)], { w: RF * 2.6, h: RF * 2.6, rMin: 0.06, rMax: 0.16, op: 0.5, z: 0.01 }), 'ambiente'),
    ...Array.from({ length: 7 }, (_, i) => { const [x, y] = noCampo(1.1); return marcarCamada(capsula(R.faixa(0.7, 1.1), R.faixa(0.3, 0.42), luzDe(R.escolher(cores)), { x, y, rot: R.faixa(0, 180), op: 0.4, grad: 'liso', z: 0.02 + i * 0.001 }), 'contexto'); }),
  ]);
  const difusoG = marcarCamada(grupo('difuso', [bokeh(10, semente + 13, frios, { w: RF * 3, h: RF * 3, rMin: 0.8, rMax: 2.0, op: 0.2 }), bokeh(8, semente + 14, [COR.ciano.sombra, COR.anil.luz], { w: RF * 3, h: RF * 3, rMin: 0.4, rMax: 0.9, op: 0.18, z: 0.01 })]), 'ambiente');
  const pertoG = marcarCamada(grupo('perto', [bokeh(5, semente + 15, [tons(COR.rosa.luz), tons(COR.ciano.luz), tons(COR.amarelo.luz)], { w: RF * 2.6, h: RF * 2.6, rMin: 0.6, rMax: 1.4, op: 0.12 }), bokeh(7, semente + 16, [BRANCO, tons(COR.turquesa.luz)], { w: RF * 2.6, h: RF * 2.6, rMin: 0.16, rMax: 0.4, op: 0.16, z: 0.01 })]), 'frente');

  const deriva = (t) => ({ x: ond(t, 1, 0.5, 0), y: ond(t, 2, 0.22, 1), zoom: 1 + 0.06 * (1 - Math.cos((TAU * t) / PER)) / 2, roll: ond(t, 1, 0.6, 0.4) });
  const cena = cenaEmCamadas({
    camadas: [
      { nome: 'difuso', raiz: difusoG, d: 9, animar: (t) => { difusoG.position.x = ond(t, 1, 0.5, 0); } },
      { nome: 'longe', raiz: longeG, d: 4, animar: (t) => { longeG.position.set(ond(t, 1, 0.45, 1), ond(t, 2, 0.2, 0), 0); longeG.rotation.z = rad(ond(t, 1, 3, 0)); } },
      { nome: 'foco', raiz: foco, d: 0, animar: (t) => {
        items.forEach((it, i) => {
          it.g.position.set(it.x + ond(t, 1, it.ax, it.px) + ond(t * it.fx, 1, 0.03, it.py), it.y + ond(t, 1, it.ay, it.py) + ond(t * it.fx, 1, 0.03, it.px), it.z);
          it.g.rotation.z = rad(it.r0 + ond(t - (i % 5) * 0.1, 1, it.rj * 2, it.px));
          it.g.scale.set(it.sc, it.sc * (it.tomb ? 1 - it.tomb * 0.5 * (0.5 + 0.5 * Math.sin((TAU * 2 * t) / PER + it.py)) : 1), 1);
        });
        if (param) param.cilios.forEach((c) => { c.c.rotation.z = c.a0 + rad(ond(t - c.i * 0.04, 4, 22, 0)); });
      } },
      { nome: 'perto', raiz: pertoG, d: -1.2, animar: (t) => { pertoG.position.set(ond(t, 1, 0.7, 2), ond(t, 2, 0.3, 0.5), 0); } },
    ],
    camera: deriva,
  });

  // lente (fixa): disco com vinheta e halo, máscara escura, borda de metal com luz, retículo de marcas e cruz, barra de escala, reflexos
  // camadas: a lente (vinheta, retículo, escala, máscara, borda) é a peça; o disco de luz = fundo; sujeira e reflexos = frente
  const ametista = tons(FUNDO.ametista);
  const fixo = marcarCamada(grupo('lente'), 'assunto');
  const disco = marcarCamada(grupo('disco', [circulo(RF, ametista, { grad: 'v', forca: 0.5 }), halo(RF * 0.95, COR.ciano.base, 0.32, { z: 0.01 }), halo(RF * 0.5, COR.rosa.base, 0.12, { x: -RF * 0.2, y: RF * 0.2, z: 0.012 })]), 'fundo');
  disco.position.z = -0.5;
  const vinheta = grupo('vinheta', [0, 1, 2, 3, 4].map((i) => anel(RF * (0.68 + i * 0.065), RF, tons(FUNDO.abismo), { grad: 'liso', op: 0.1, z: i * 0.001 })));
  const mascara = anel(RF - 0.02, 24, tons(FUNDO.abismo), { grad: 'liso' });
  const borda = grupo('borda', [anel(RF * 0.97, RF * 1.0, tons(COR.anil.luz), { grad: 'liso', op: 0.9 }), anel(RF, RF * 1.07, tons(COR.grafite.base), { grad: 'v', forca: 0.5, z: 0.002 }), anel(RF * 1.07, RF * 1.1, tons(COR.anil.sombra), { grad: 'liso', z: 0.003 }), arco(RF * 1.012, RF * 1.055, 100, 190, tons(COR.anil.luz), { op: 0.85, z: 0.004 })]);
  const tickPts = Array.from({ length: 72 }, (_, i) => [Math.cos((TAU * i) / 72) * RF * 0.93, Math.sin((TAU * i) / 72) * RF * 0.93]);
  const tickG = Array.from({ length: 12 }, (_, i) => [Math.cos((TAU * i) / 12) * RF * 0.93, Math.sin((TAU * i) / 12) * RF * 0.93]);
  const reticulo = grupo('reticulo', [fila(tickPts, 0.035, [tons(COR.anil.luz)], { op: 0.7 }), fila(tickG, 0.075, [BRANCO], { op: 0.8, z: 0.001 }), capsula(RF * 1.7, 0.02, BRANCO, { op: 0.16, grad: 'liso' }), capsula(RF * 1.7, 0.02, BRANCO, { op: 0.16, grad: 'liso', rot: 90 }), anel(0.24, 0.27, BRANCO, { op: 0.3, grad: 'liso' })]);
  const barra = grupo('escala', [capsula(1.6, 0.1, BRANCO, { op: 0.85, grad: 'liso' }), capsula(0.05, 0.34, BRANCO, { x: -0.8, op: 0.85, grad: 'liso' }), capsula(0.05, 0.34, BRANCO, { x: 0.8, op: 0.85, grad: 'liso' })], { x: -RF * 0.55, y: -RF * 0.78 });
  const sujeira = marcarCamada(grupo('sujeira', [anel(0.12, 0.17, BRANCO, { x: RF * 0.5, y: RF * 0.55, op: 0.16, grad: 'liso' }), anel(0.08, 0.1, BRANCO, { x: -RF * 0.62, y: RF * 0.35, op: 0.14, grad: 'liso' }), circulo(0.06, BRANCO, { x: RF * 0.2, y: -RF * 0.7, op: 0.2, grad: 'liso' })]), 'frente');
  const reflexos = reflexosDeLente([RF * 0.4, RF * 0.4], 4, { tamanho: 0.9, op: 0.2 });
  marcarCamada(reflexos.raiz, 'frente');
  [vinheta, reticulo, barra, sujeira].forEach((g, i) => (g.position.z = 1.0 + i * 0.01));
  reflexos.raiz.position.z = 1.1; mascara.position.z = 1.2; borda.position.z = 1.3;
  fixo.add(disco, vinheta, reticulo, barra, sujeira, reflexos.raiz, mascara, borda);
  raiz.add(cena.raiz, fixo);
  const animar = (t) => { cena.animar(t); reflexos.animar(deriva(t)); };
  animar(0);
  const r = { raiz, animar };
  return r;
}
