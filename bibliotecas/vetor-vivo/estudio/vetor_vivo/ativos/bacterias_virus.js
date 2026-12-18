// Vírus (modelos genéricos, escala AMPLIADA: um vírus real é dezenas de vezes menor que uma bactéria).
// Icosaédrico: o capsídeo de 20 faces vira um hexágono facetado (a silhueta de um icosaedro visto de lado), com capsômeros.
// Bacteriófago (vírus que infecta bactéria): cabeça com DNA, colar, bainha contrátil, placa basal e fibras da cauda.
import { circulo, elipse, anel, poligono, halo } from '../kit/forma.js';
import { recortar, brilho, arco, pontos, volume } from '../kit/detalhe.js';
import { mola, ease, entre, chaves } from '../kit/anim.js';
import { marcarCamada } from '../kit/camadas.js';
import {
  COR, tons, mistura, grupo, pivo, empilhar, rad, aleatorio, TAU, PER, lim, suave, mix, BRANCO, tom, luzDe, sombraDe, meio, fundoDe, ond,
  capsula, tubo, volCapsula, bola, bolaPlana, novelo, cenaMicro,
} from './bacterias_base.js';

const hexVertices = (R, sy = 1) => Array.from({ length: 6 }, (_, i) => [Math.cos(rad(90 + 60 * i)) * R, Math.sin(rad(90 + 60 * i)) * R * sy]);

// capsídeo facetado: cada faceta ganha um tom conforme a luz do alto à esquerda, com bisel mais claro, 3 capsômeros e as pontas (pentons)
function facetado(V, C, cor, { luzAng = 135 } = {}) {
  const t = tom(cor), g = grupo('capsideo'), n = V.length;
  const R = Math.hypot(V[0][0] - C[0], V[0][1] - C[1]);
  const itens = [poligono(V, tons(t.sombra), { grad: 'liso' })];
  for (let i = 0; i < n; i++) {
    const a = V[i], b = V[(i + 1) % n];
    const cx = (a[0] + b[0] + C[0]) / 3, cy = (a[1] + b[1] + C[1]) / 3;
    const ang = (Math.atan2(cy - C[1], cx - C[0]) * 180) / Math.PI, u = Math.cos(rad(ang - luzAng));
    const hex = u > 0 ? mistura(t.base, t.luz, u * 0.9) : mistura(t.base, t.sombra, -u * 0.9);
    const enc = (p, k) => [cx + (p[0] - cx) * k, cy + (p[1] - cy) * k];
    itens.push(poligono([enc(C, 0.97), enc(a, 0.97), enc(b, 0.97)], tons(hex), { grad: 'd', forca: 0.3 }));
    itens.push(poligono([enc(C, 0.55), enc(a, 0.55), enc(b, 0.55)], tons(mistura(hex, t.luz, 0.4)), { grad: 'd', forca: 0.4 }));
    for (let k = 0; k < 3; k++) { const ak = (k * TAU) / 3 + ang * 0.02; itens.push(circulo(R * 0.045, k ? BRANCO : tons(t.luz), { x: cx + Math.cos(ak) * R * 0.1, y: cy + Math.sin(ak) * R * 0.1, grad: 'liso', op: 0.65 })); }
  }
  empilhar(g, itens, 0.003);
  for (const p of V) { g.add(circulo(R * 0.09, tons(t.sombra), { x: p[0] + R * 0.01, y: p[1] - R * 0.01, z: 0.05, grad: 'liso' }), circulo(R * 0.075, tons(t.luz), { x: p[0], y: p[1], z: 0.052, grad: 'd', forca: 0.4 }), circulo(R * 0.025, BRANCO, { x: p[0] - R * 0.02, y: p[1] + R * 0.025, z: 0.054, grad: 'liso', op: 0.8 })); }
  g.add(brilho(R * 0.16, { x: C[0] - R * 0.34, y: C[1] + R * 0.44, z: 0.06 }));
  return g;
}

// espiga: haste de 3 tons e botão (bolinha) na ponta, com 2 "pés" opcionais. Devolve o pivô; gire em animar.
function espiga(x, y, ang, comp, larg, cor, corPonta, botao, pes = false) {
  const t = tom(cor), parts = [capsula(comp, larg * 1.4, tons(t.sombra), { x: comp / 2, y: -larg * 0.12, grad: 'liso' }), capsula(comp, larg, t, { x: comp / 2, grad: 'liso', z: 0.001 }), capsula(comp * 0.8, larg * 0.28, tons(t.luz), { x: comp / 2 - 0.02, y: larg * 0.22, grad: 'liso', z: 0.002, op: 0.9 }), bolaPlana(botao, tom(corPonta), { x: comp, z: 0.004 })];
  if (pes) for (const s of [-1, 1]) parts.push(capsula(botao * 1.6, larg * 0.7, t, { x: comp - botao * 0.3, y: s * botao * 0.75, rot: s * 40, grad: 'liso', z: 0.003 }));
  const p = pivo(x, y, parts);
  p.rotation.z = ang;
  return p;
}

// ============================================================ ICOSAÉDRICOS E ENVELOPADO
function icosaedrico({ tipo, cor, cor2, semente, ambiente }) {
  const R = aleatorio(semente), t = tom(cor), t2 = tom(cor2);
  const raiz = grupo('virus'), mov = grupo('mov');
  raiz.add(mov);
  const sp = [], camadas = [];
  const hl = halo(2.6, t.base, 0.22, { z: -0.1 });
  const proj = poligono(hexVertices(1.2).map(([x, y]) => [x + 0.12, y - 0.16]), COR.tinta, { op: 0.28, grad: 'liso' });
  let capsideo, genoma = null;
  const janela = (R0, cx, cy) => {
    const g = grupo('janela', [], { x: cx, y: cy });
    genoma = novelo(R0 * 0.62, R0 * 0.55, 'amarelo', { semente: semente + 3, largura: R0 * 0.1, n: 200 });
    empilhar(g, [circulo(R0 * 1.06, tons(COR.tinta.base), { grad: 'liso' }), circulo(R0, tons(mistura(t.sombra, COR.roxo.sombra, 0.5)), { grad: 'v', forca: 0.5 }), halo(R0 * 0.9, tom('amarelo').base, 0.3, { z: 0 }), genoma, anel(R0 * 0.96, R0 * 1.12, tons(t.luz), { grad: 'liso', op: 0.85 }), brilho(R0 * 0.22, { x: -R0 * 0.4, y: R0 * 0.45 })], 0.01);
    return g;
  };
  if (tipo === 'fibras') {
    const Rc = 1.2, V = hexVertices(Rc), g = grupo('fibras');
    V.forEach((v, i) => { const a = rad(90 + 60 * i); const e = espiga(v[0], v[1], a, 0.95, 0.09, cor2, cor2, 0.14, true); sp.push({ e, a0: a, f: R.faixa(0, TAU), i }); g.add(e); });
    capsideo = facetado(V, [0, 0], cor);
    camadas.push(g, capsideo, janela(0.42, 0.0, -0.05));
  } else if (tipo === 'espiculas') {
    const Rc = 1.2, V = hexVertices(Rc), g = grupo('espiculas');
    for (let i = 0; i < 12; i++) {
      const vert = i % 2 === 0, a = rad(vert ? 90 + 60 * (i / 2) : 120 + 60 * ((i - 1) / 2)), r = vert ? Rc : Rc * 0.866;
      const e = espiga(Math.cos(a) * r * 0.97, Math.sin(a) * r * 0.97, a, vert ? 0.46 : 0.36, 0.1, cor2, cor2, 0.12);
      sp.push({ e, a0: a, f: R.faixa(0, TAU), i }); g.add(e);
    }
    capsideo = facetado(V, [0, 0], cor);
    camadas.push(g, capsideo, janela(0.36, 0, -0.04));
  } else {
    // envelopado: membrana de gordura com bicamada (anéis de cabeças), glicoproteínas em Y, capsídeo dentro
    const Re = 1.55, g = grupo('envelope');
    for (let i = 0; i < 22; i++) {
      const a = (TAU * i) / 22 + 0.05, e = pivo(Math.cos(a) * Re * 0.98, Math.sin(a) * Re * 0.98, [
        capsula(0.3, 0.075, tons(t2.sombra), { x: 0.15, y: -0.01, grad: 'liso' }), capsula(0.3, 0.06, t2, { x: 0.15, grad: 'liso', z: 0.001 }),
        capsula(0.17, 0.06, t2, { x: 0.36, y: 0.075, rot: 38, grad: 'liso' }), capsula(0.17, 0.06, t2, { x: 0.36, y: -0.075, rot: -38, grad: 'liso' }),
        circulo(0.045, tons(t2.luz), { x: 0.44, y: 0.14, grad: 'liso', z: 0.002 }), circulo(0.045, tons(t2.luz), { x: 0.44, y: -0.14, grad: 'liso', z: 0.002 }),
      ]);
      e.rotation.z = a; sp.push({ e, a0: a, f: R.faixa(0, TAU), i }); g.add(e);
    }
    const bi = grupo('bicamada');
    for (let i = 0; i < 44; i++) { const a = (TAU * i) / 44; bi.add(circulo(0.05, tons(t.luz), { x: Math.cos(a) * Re * 0.96, y: Math.sin(a) * Re * 0.96, grad: 'liso', op: 0.9 }), circulo(0.04, tons(t.sombra), { x: Math.cos(a + 0.07) * Re * 0.86, y: Math.sin(a + 0.07) * Re * 0.86, grad: 'liso', op: 0.9 })); }
    const env = recortar(circulo(Re, tons(t.sombra), { grad: 'liso' }), [
      circulo(Re * 0.96, t, { x: -Re * 0.04, y: Re * 0.05, grad: 'd', forca: 0.55 }),
      circulo(Re * 0.7, meio(t, 0.5), { x: -Re * 0.12, y: Re * 0.16, grad: 'd', forca: 0.3, op: 0.9, z: 0.004 }),
      circulo(Re * 1.2, tons(t.sombra), { x: Re * 0.7, y: -Re * 0.76, grad: 'liso', op: 0.5, z: 0.06 }),
      arco(Re * 0.86, Re * 0.96, 112, 205, tons(t.luz), { op: 0.8, z: 0.07 }),
      pontos(60, semente + 6, [tons(t.luz), BRANCO], { w: 2 * Re, h: 2 * Re, rMin: 0.012, rMax: 0.03, op: 0.3, z: 0.075 }),
    ]);
    env.add(brilho(Re * 0.17, { x: -Re * 0.5, y: Re * 0.55 }));
    capsideo = grupo('interno', [facetado(hexVertices(0.78), [0, 0], 'anil'), janela(0.26, 0, -0.04)], { z: 0.3 });
    camadas.push(g, env, bi, capsideo);
  }
  empilhar(mov, [proj, hl, ...camadas], 0.14);
  const f = R.faixa(0, TAU), n = sp.length;
  const animar = (tt) => {
    mov.rotation.z = rad(ond(tt, 1, 6, f));
    const s = ond(tt - 0.25, 1, 0.025, f);
    mov.scale.set(1 + s, 1 + s, 1);
    mov.position.y = ond(tt, 2, 0.07, f);
    // onda de balanço que gira em volta do vírus: cada espiga atrasa a anterior
    for (const q of sp) q.e.rotation.z = q.a0 + rad(ond(tt - q.i * (PER / n) * 0.5, 1, 9, 0));
    if (genoma) { genoma.rotation.z = rad(ond(tt - 0.4, 1, 10, f)); const k = 1 + ond(tt - 0.4, 2, 0.05, 0); genoma.scale.set(k, 1 / k, 1); }
    hl.material.opacity = 0.22 + ond(tt - 0.2, 1, 0.06, f);
  };
  animar(0);
  return cenaMicro({ sujeito: { raiz, animar }, S: 2.4, semente, cores: [cor, cor2, 'amarelo'], ambiente });
}

// ============================================================ BACTERIÓFAGO
function fago({ injetando, cor, cor2, semente, ambiente }) {
  const R = aleatorio(semente), T = tom(cor), T2 = tom(cor2);
  const raiz = grupo('bacteriofago'), mov = grupo('mov');
  raiz.add(mov);
  const yPlaca = -2.5, yHost = -2.76;
  // cabeça: icosaedro alongado com capsômeros, DNA enrolado numa janela
  const Vc = [[0, 1.35], [0.72, 0.9], [0.72, -0.1], [0, -0.55], [-0.72, -0.1], [-0.72, 0.9]];
  const cabeca = grupo('cabeca');
  const hexa = facetado(Vc, [0, 0.4], cor);
  const dna = novelo(0.36, 0.5, 'amarelo', { semente: semente + 1, largura: 0.075, n: 270 });
  const janela = grupo('janela', [circulo(0.5, tons(COR.tinta.base), { grad: 'liso', y: 0.4 }), poligono(Vc.map(([x, y]) => [x * 0.66, 0.4 + (y - 0.4) * 0.66]), tons(mistura(T.sombra, COR.roxo.sombra, 0.4)), { grad: 'v', forca: 0.5 }), halo(0.6, tom('amarelo').base, 0.3, { y: 0.4 }), dna], { z: 0.1 });
  dna.position.set(0, 0.4, 0.02);
  cabeca.add(hexa, janela);
  const colar = grupo('colar', [capsula(0.74, 0.16, tons(T2.sombra), { grad: 'liso', y: -0.02 }), capsula(0.7, 0.14, T2, { grad: 'v', forca: 0.5, z: 0.002 }), capsula(0.5, 0.04, tons(T2.luz), { y: 0.04, grad: 'liso', z: 0.003, op: 0.9 })], { y: -0.7 });
  for (let i = 0; i < 6; i++) colar.add(capsula(0.2, 0.025, tons(T2.luz), { x: (i - 2.5) * 0.12, y: -0.14, rot: -75 + i * 30, grad: 'liso', z: -0.002 }));
  // bainha: anéis empilhados com volume de 3 tons (cada um com faixa de luz)
  const bainha = grupo('bainha', [], { y: -0.78 });
  for (let k = 0; k < 8; k++) bainha.add(volume(0.38, 0.2, k % 2 ? T2 : tons(mistura(T2.base, T2.luz, 0.25)), { raio: 0.06, y: -0.1 - k * 0.2, z: k * 0.001 }));
  const cima = grupo('cima', [cabeca, colar, bainha]);
  // placa basal com pinos, agulha
  const placa = grupo('placa', [capsula(1.2, 0.25, tons(COR.amarelo.sombra), { grad: 'liso', y: -0.02 }), capsula(1.18, 0.23, COR.amarelo, { grad: 'v', forca: 0.55, z: 0.002 }), capsula(0.9, 0.06, luzDe('amarelo'), { y: 0.06, grad: 'liso', z: 0.003, op: 0.9 }), bolaPlana(0.08, 'laranja', { x: -0.5, y: -0.15, z: 0.004 }), bolaPlana(0.08, 'laranja', { x: 0.5, y: -0.15, z: 0.004 }), bolaPlana(0.07, 'laranja', { x: 0, y: -0.17, z: 0.004 })], { y: yPlaca });
  const agulha = grupo('agulha', [capsula(0.1, 1, tons(T2.luz), { rot: 90, x: 0, y: -0.5, grad: 'liso' })], { y: yPlaca - 0.12 });
  // fibras: duas de cada lado (pernas com joelho e pé), balançam com atraso
  const pernas = [], pose = injetando ? { h: [3, -3], k: [-12, -9] } : { h: [10, -18], k: [-85, -52] };
  const pernasG = grupo('fibras');
  for (const lado of [1, -1]) {
    const lg = grupo('lado', [], {});
    lg.scale.x = lado;
    [[0.5, 0], [0.26, 1]].forEach(([hx, idx]) => {
      const seg = (L, w) => [capsula(L + w, w * 1.4, tons(COR.limao.sombra), { x: L / 2, y: -w * 0.1, grad: 'liso' }), capsula(L + w, w, COR.limao, { x: L / 2, grad: 'liso', z: 0.001 }), capsula(L * 0.8, w * 0.28, luzDe('limao'), { x: L / 2, y: w * 0.2, grad: 'liso', z: 0.002, op: 0.9 })];
      const joelho = pivo(0.95, 0, [...seg(0.95, 0.075), bolaPlana(0.065, 'amarelo', { x: 0.98, z: 0.003 })]);
      const quadril = pivo(hx, yPlaca - 0.1, [...seg(0.95, 0.09), bolaPlana(0.07, 'amarelo', { x: 0, z: 0.003 }), joelho]);
      pernas.push({ quadril, joelho, h: pose.h[idx], k: pose.k[idx], f: R.faixa(0, TAU), i: idx + (lado > 0 ? 0 : 2) });
      lg.add(quadril);
    });
    pernasG.add(lg);
  }
  const lista = [pernasG, agulha, cima, placa];
  let host = null, dnaHost = null, esferas = [], ribH = null;
  if (injetando) {
    const L = 5.6, W = 3.0, yc = yHost - W / 2;
    // a bactéria hospedeira (com o DNA que chega nela) é contexto; o fago e as bolinhas de DNA que ele injeta são a peça
    host = marcarCamada(grupo('hospedeiro'), 'contexto');
    dnaHost = novelo(1.05, 0.62, 'amarelo', { semente: semente + 5, largura: 0.13, n: 230 });
    dnaHost.position.set(0.2, 0, 0.05);
    ribH = pontos(120, semente + 8, [BRANCO, luzDe('ciano'), luzDe('rosa')], { w: L, h: W, rMin: 0.025, rMax: 0.055, op: 0.8, z: 0.02 });
    const parede = volCapsula(L, W, COR.amarelo, { extras: [capsula(L - 0.6, W - 0.6, COR.magenta, { grad: 'v', forca: 0.4, z: 0.01 })], grao: 0.4 });
    const cito = volCapsula(L - 0.78, W - 0.78, COR.roxo, { extras: [ribH, dnaHost], grao: 0.6, esp: true });
    cito.position.z = 0.2; parede.position.z = 0;
    host.add(parede, cito);
    host.position.y = yc;
    for (let i = 0; i < 6; i++) esferas.push(bolaPlana(0.115, 'amarelo', { z: 0.5 }));
    lista.unshift(host);
    esferas.forEach((e) => lista.push(e));
  }
  const hl = halo(3.2, T.base, 0.16, { y: -1, z: -0.2 });
  empilhar(mov, [hl, ...lista], 0.2);
  mov.position.y = injetando ? 2.2 : 1.5;   // centra o conjunto na origem
  const P = 9, f = R.faixa(0, TAU);
  const animar = (t) => {
    const ph = injetando ? ((t % P) + P) % P : 0;
    // contração: o motor vai e volta, com mola ao parar; a agulha sai pela placa (só se injetando)
    const k = injetando ? 1 - 0.45 * entre(ph, 1.5, 2.4, ease.out) + 0.45 * entre(ph, 6.4, 7.6, ease.inOut) + 0.08 * (mola(ph - 2.4, { freq: 9, amort: 5 }) - 1) * (ph < 6 ? 1 : 0) : 1;
    const q = injetando ? entre(ph, 2.4, 6.2, ease.inOut) * (1 - entre(ph, 8, 9, ease.inOut)) : 0;
    const baixa = 1.6 * (1 - k);
    cima.position.y = -baixa + (injetando ? 0 : ond(t, 1, 0.05, f));
    bainha.scale.y = Math.max(0.2, k);
    agulha.scale.y = Math.max(0.001, baixa * 0.95);
    const kd = 1 - 0.78 * q;
    dna.scale.set(kd, kd, 1); dna.rotation.z = rad(ond(t - 0.3, 1, 10, f));
    pernas.forEach((p) => { const d = 0.15 * p.i; p.quadril.rotation.z = rad(p.h + ond(t - d, 1, injetando ? 1.2 : 5, p.f)); p.joelho.rotation.z = rad(p.k + ond(t - d - 0.2, 1, injetando ? 1.2 : 6, p.f + 1)); });
    if (injetando) {
      const ativo = ph > 2.4 && ph < 6.6;
      esferas.forEach((e, i) => {
        const u = Math.min(1, Math.max(0, (ph - 2.4 - i * 0.28) * 0.3)), y0 = 0.4 - baixa, y1 = yHost - 1.5, eu = ease.inOut(u);
        e.visible = ativo && u > 0 && u < 1;
        e.position.set(ond(u * 6, 1, u > 0.6 ? 0.3 : 0.02, i), y0 + (y1 - y0) * eu, 0.5);
        const k2 = 1 - 0.3 * Math.abs(2 * u - 1); e.scale.set(k2, k2, 1);
      });
      const kh = Math.max(0.001, q * (1 - entre(ph, 8, 9, ease.inOut)));
      dnaHost.scale.set(kh, kh, 1); dnaHost.rotation.z = rad(ond(t - 0.2, 1, 12, 1));
      ribH.position.set(ond(t - 0.3, 1, 0.05, 0), ond(t - 0.3, 2, 0.04, 1), 0.02);
    }
    hl.material.opacity = 0.16 + ond(t, 1, 0.05, f);
  };
  animar(0);
  return cenaMicro({ sujeito: { raiz, animar }, S: 3.2, semente, cores: [cor, cor2, 'amarelo'], ambiente });
}

export function virus({ tipo = 'fibras', cor, cor2, semente = 1, ambiente = true } = {}) {
  if (tipo === 'fago') return fago({ injetando: false, cor: cor ?? 'magenta', cor2: cor2 ?? 'turquesa', semente, ambiente });
  if (tipo === 'fago-injetando') return fago({ injetando: true, cor: cor ?? 'magenta', cor2: cor2 ?? 'turquesa', semente, ambiente });
  const def = { fibras: ['coral', 'limao'], espiculas: ['turquesa', 'magenta'], envelopado: ['rosa', 'amarelo'] }[tipo];
  return icosaedrico({ tipo, cor: cor ?? def[0], cor2: cor2 ?? def[1], semente, ambiente });
}
