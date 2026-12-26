// Bactérias por fora e por dentro (rascunho v2 = acabamento de referência): bacilo, coco, diplococo e cadeia, espirilo, vibrião,
// bactéria com flagelo. Cada função devolve { raiz, animar(t) }; com `ambiente: false` devolve só o sujeito (para entrar numa cena).
import { circulo, elipse, anel, poligono, grupo as g0 } from '../kit/forma.js';
import { recortar, brilho, arco, pontos } from '../kit/detalhe.js';
import {
  COR, tons, mistura, grupo, pivo, empilhar, rad, aleatorio, TAU, PER, lim, suave, mix, BRANCO, tom, luzDe, sombraDe, meio, fundoDe, ond, ondA,
  capsula, tubo, paralela, marchar, perimetro, pontosEm, volCapsula, bola, bolaPlana, pelo, novelo, flagelo, basal, interiorProcarionte, cenaMicro,
  ease, entre, chaves, mola,
} from './bacterias_base.js';
import { halo } from '../kit/forma.js';

// ============================================================ CÉLULA PROCARIONTE RICA (cápsula L x W, também esfera quando L = W)
// Camadas, de fora para dentro: sombra projetada, halo, cápsula translúcida (opcional), pelos (fímbrias/pili), flagelos, PAREDE (volume),
// proteínas de membrana, MEMBRANA (anel claro), CITOPLASMA (volume) com nucleoide em novelo, plasmídeos, ribossomos em 2 camadas, grânulos.
// Movimento: o corpo respira (squash), o interior segue com atraso (paralaxe interna), os pelos ondulam em onda ao redor do perímetro,
// os anéis da cápsula pulsam um depois do outro.
export function celulaProcarionte(o) {
  const { L, W, cor, cor2 = 'magenta', pelos = 0, comp = [0.25, 0.45], bulbo = 0, aneis = 0, plas = 2, gran = 2, nuc = true, esporo = false, septo = false, nuc2 = false, polar = false, flagelos = [], semente = 1, citoU = 0.3 } = o;
  const rp = o.raioPonta ?? W / 2, R = aleatorio(semente), t = tom(cor), d = W * 0.1;
  const raiz = grupo('celula'), mov = grupo('mov');
  raiz.add(mov);
  const cam = [];

  const proj = capsula(L, W, COR.tinta, { x: W * 0.1, y: -W * 0.13, op: 0.32, grad: 'liso', raioPonta: rp });
  const hl = halo(Math.max(L, W) * 0.85, t.base, 0.2, { z: -0.05 });
  const capsG = grupo('capsula');
  for (let i = 0; i < aneis; i++) capsG.add(capsula(L + W * (0.62 - i * 0.17), W * (1.62 - i * 0.17), luzDe(cor), { op: 0.12 + i * 0.05, grad: 'liso', raioPonta: rp + W * (0.31 - i * 0.085), z: i * 0.001 }));

  // pelos (fímbrias e pili), em onda ao redor do perímetro; os do polo ficam mais longos
  const pelosG = grupo('pelos'), pl = [];
  for (let i = 0; i < pelos; i++) {
    const u = (i + 0.5 + R.faixa(-0.2, 0.2)) / pelos, p = perimetro(L, W, rp, u);
    const longo = bulbo > 0 && i % 6 === 3;
    const h = pelo(p.x * 0.97, p.y * 0.97, p.ang, longo ? R.faixa(0.7, 1.0) : R.faixa(comp[0], comp[1]), W * 0.04, cor, longo ? bulbo * 1.4 : 0);
    pl.push({ h, a0: p.ang, f: R.faixa(0, TAU), A: R.faixa(7, 13), u });
    pelosG.add(h);
  }
  // flagelos
  const fl = flagelos.map((f) => {
    const x = flagelo({ n: f.n ?? 14, comp: f.comp ?? 3.2, w0: f.w0 ?? 0.085, w1: f.w1 ?? 0.05, cor: f.cor ?? cor, amp: f.amp ?? 0.8, ondas: f.ondas ?? 2.1, vel: f.vel ?? 7, fase: f.fase ?? 0, curva: f.curva ?? 0, nCurva: f.nCurva ?? 4, luzFaixa: f.luzFaixa ?? false });
    const h = grupo('fl', [x.raiz, basal(0, 0, 0, cor)], { x: f.x, y: f.y });
    h.rotation.z = f.ang;
    return { x, h, f };
  });
  const flG = grupo('flagelos', fl.map((q) => q.h));

  // parede e membrana
  const parede = volCapsula(L, W, cor, { raioPonta: rp, sem: semente });
  const Lc = L - 2 * d, Wc = W - 2 * d, rc = Math.max(rp - d, 0.001);
  const membrana = capsula(Lc + d * 0.7, Wc + d * 0.7, tons(COR.rosa.luz), { raioPonta: rc + d * 0.35, op: 0.85, grad: 'liso' });
  const prot = grupo('proteinas'), nProt = Math.round((L + W) * 5);
  for (let i = 0; i < nProt; i++) { const p = perimetro(L - d * 1.2, W - d * 1.2, Math.max(0.001, rp - d * 0.6), i / nProt); prot.add(circulo(W * 0.018, i % 3 ? BRANCO : luzDe('amarelo'), { x: p.x, y: p.y, grad: 'liso', op: 0.8 })); }

  // interior
  const inter = interiorProcarionte({ L: Lc, W: Wc, cor2, semente, nuc, plasmideos: plas, granulos: gran, nucX: nuc2 ? -0.22 : -0.06 });
  const extras = [...inter.itens];
  let esp = null, nB = null;
  if (esporo) {
    esp = grupo('endosporo', [], { x: Lc * 0.14, y: -Wc * 0.02, z: 0.08 });
    empilhar(esp, [halo(Wc * 0.55, tom('amarelo').base, 0.3, { z: -0.002 }), elipse(Lc * 0.2, Wc * 0.36, sombraDe('laranja'), { grad: 'liso' }), elipse(Lc * 0.185, Wc * 0.33, COR.laranja, { grad: 'd', forca: 0.6, y: Wc * 0.01 }), elipse(Lc * 0.15, Wc * 0.27, COR.amarelo, { grad: 'd', forca: 0.5 }), elipse(Lc * 0.11, Wc * 0.2, luzDe('amarelo'), { grad: 'd', forca: 0.35 }), elipse(Lc * 0.04, Wc * 0.08, BRANCO, { x: -Lc * 0.05, y: Wc * 0.1, op: 0.75, grad: 'liso' })], 0.002);
    extras.push(esp);
  }
  if (nuc2) { nB = grupo('nucleoide2', [novelo(Lc * 0.15, Wc * 0.22, cor2, { semente: semente + 9, largura: Wc * 0.055, n: 190 })], { x: Lc * 0.2, y: Wc * 0.02, z: 0.05 }); extras.push(nB); }
  let sp = null;
  if (septo) { sp = grupo('septo', [capsula(W * 0.08, Wc * 1.02, tons(COR.coral.sombra), { grad: 'liso', op: 0.9 }), capsula(W * 0.03, Wc * 0.96, luzDe('coral'), { x: -W * 0.015, grad: 'liso', z: 0.002 })], { x: 0, z: 0.09 }); extras.push(sp); }
  const polares = [];
  if (polar) for (const sx of [-1, 1]) { const g = bolaPlana(Wc * 0.13, 'amarelo', { x: sx * Lc * 0.36, y: R.faixa(-0.05, 0.05) * Wc, z: 0.07 }); polares.push(g); extras.push(g); }
  const citoCor = tons(mistura(t.luz, t.base, citoU));
  const cito = volCapsula(Lc, Wc, citoCor, { raioPonta: rc, extras, esp: true, grao: 0.6, sem: semente + 4, brilhoEm: [-Lc * 0.22, Wc * 0.26] });

  empilhar(mov, [proj, hl, capsG, pelosG, flG, parede, membrana, prot, cito], 0.12);
  const f = R.faixa(0, TAU);
  const animar = (tt) => {
    const s = ond(tt, 1, 0.022, f);
    mov.scale.set(1 + s, 1 - 1.3 * s, 1);
    mov.rotation.z = rad(ond(tt, 1, 2.2, f));
    mov.position.y = ond(tt, 2, 0.05, f + 1);
    inter.animar(tt, 0.3);
    if (esp) { esp.position.x = Lc * 0.14 + ond(tt - 0.4, 1, Lc * 0.012, 1); esp.rotation.z = rad(ond(tt - 0.4, 1, 5, 0)); }
    if (nB) nB.rotation.z = rad(ond(tt - 0.5, 1, -8, 2));
    for (const p of pl) p.h.rotation.z = p.a0 + rad(ond(tt - p.u * 1.5, 1, p.A, p.f));
    capsG.children.forEach((c, i) => { const k = 1 + ond(tt - 0.3 * i, 1, 0.014, f); c.scale.set(k, k, 1); });
    hl.material.opacity = 0.2 + ond(tt, 1, 0.05, f);
    prot.rotation.z = 0;
    for (const q of fl) q.x.animar(tt);
  };
  animar(0);
  return { raiz, animar, mov, inter, fl, pl };
}

// ============================================================ BACILO
const BACILOS = {
  reto: { L: 3.2, W: 1.2, cor: 'turquesa', cor2: 'magenta', pelos: 18, comp: [0.25, 0.45], bulbo: 0.045, aneis: 0, plas: 2, gran: 2 },
  esporo: { L: 3.5, W: 1.25, cor: 'rosa', cor2: 'amarelo', pelos: 0, plas: 0, gran: 0, nuc: false, esporo: true, flag: 4 },
  quadrado: { L: 3.7, W: 1.05, cor: 'limao', cor2: 'roxo', raioPonta: 0.2, pelos: 8, plas: 1, gran: 0, septo: true, nuc2: true, polar: true },
  cocobacilo: { L: 2.1, W: 1.45, cor: 'coral', cor2: 'amarelo', pelos: 26, comp: [0.28, 0.5], bulbo: 0.05, aneis: 3, plas: 2, gran: 2 },
};

export function bacilo({ modo = 'reto', cor, semente = 1, ambiente = true } = {}) {
  const P = BACILOS[modo], c = cor ?? P.cor;
  const flagelos = [];
  if (P.flag) {
    const R = aleatorio(semente + 7);
    for (let i = 0; i < P.flag; i++) {
      const up = i % 2 === 0;
      flagelos.push({ x: -P.L * (0.2 + 0.08 * (i >> 1)), y: (up ? 1 : -1) * P.W * 0.46, ang: Math.PI - (up ? 1 : -1) * rad(R.faixa(30, 55)), comp: R.faixa(1.5, 2.3), n: 10, amp: 0.6, ondas: 1.5, vel: 6, fase: R.faixa(0, TAU), curva: (up ? 1 : -1) * 0.7, nCurva: 4, w0: 0.075, w1: 0.045 });
    }
  }
  const celula = celulaProcarionte({ ...P, cor: c, semente, flagelos });
  return cenaMicro({ sujeito: celula, S: 2.3, semente, cores: [c, P.cor2, 'amarelo'], ambiente });
}

// ============================================================ COCO
const COCOS = {
  liso: { cor: 'turquesa', cor2: 'magenta', pelos: 0, aneis: 0, plas: 2, gran: 2 },
  capsula: { cor: 'magenta', cor2: 'amarelo', pelos: 0, aneis: 3, plas: 2, gran: 1 },
  fimbrias: { cor: 'coral', cor2: 'amarelo', pelos: 24, comp: [0.3, 0.55], bulbo: 0.05, aneis: 0, plas: 1, gran: 2 },
  manchas: { cor: 'limao', cor2: 'roxo', pelos: 0, aneis: 0, plas: 0, gran: 5, nuc: true, citoU: 0.5 },
};

export function coco({ modo = 'liso', cor, semente = 1, ambiente = true } = {}) {
  const P = COCOS[modo], c = cor ?? P.cor;
  const celula = celulaProcarionte({ ...P, L: 2.4, W: 2.4, cor: c, semente });
  return cenaMicro({ sujeito: celula, S: 2.2, semente, cores: [c, P.cor2, 'ciano'], ambiente });
}

// ============================================================ COCO MÉDIO (para cadeias e cachos): esfera com volume, membrana, nucleoide e ribossomos
export function cocoMedio(r, cor, semente, cor2 = 'magenta', nuc = true) {
  const ex = [];
  const ribB = pontos(Math.round(r * r * 28), semente + 1, [luzDe(cor2), BRANCO], { w: 2.2 * r, h: 2.2 * r, rMin: r * 0.03, rMax: r * 0.055, op: 0.75, z: 0.02 });
  const ribA = pontos(Math.round(r * r * 14), semente + 2, [BRANCO, luzDe('ciano')], { w: 2.2 * r, h: 2.2 * r, rMin: r * 0.06, rMax: r * 0.09, op: 0.95, z: 0.03 });
  ex.push(anel(r * 0.8, r * 0.9, tons(COR.rosa.luz), { grad: 'liso', op: 0.8, z: 0.01 }), ribB, ribA);
  let nn = null;
  if (nuc) { nn = novelo(r * 0.42, r * 0.34, cor2, { semente: semente + 3, largura: r * 0.13, n: 200 }); nn.position.z = 0.05; ex.push(nn); }
  const g = bola(r, cor, { extras: ex, grao: Math.round(r * r * 20), sem: semente });
  const raiz = grupo('coco', [g]);
  return { raiz, ribA, ribB, nn, r };
}

// ============================================================ DIPLOCOCO E CADEIA
// par: duas células ricas dentro de uma cápsula; cadeias: onda que anda de uma ponta à outra (cada coco atrasa o seguinte);
// cacho: cocos de tamanhos diferentes empilhados (estafilococo).
export function diplococoCadeia({ modo = 'par', cor = 'turquesa', semente = 1, ambiente = true } = {}) {
  const R = aleatorio(semente), t = tom(cor), cor2 = { par: 'magenta', cadeia: 'amarelo', cadeiaS: 'magenta', cacho: 'roxo' }[modo];
  const raiz = grupo('cocos'), mov = grupo('mov');
  raiz.add(mov);
  const cfg = { par: { r: 1.05, n: 2 }, cadeia: { r: 0.62, n: 5 }, cadeiaS: { r: 0.46, n: 9 }, cacho: { r: 0.52, n: 9 } }[modo];
  const { r, n } = cfg, passo = 2 * r * 0.93;
  let pos = [];
  if (modo === 'par') pos = [[-passo / 2, 0], [passo / 2, 0]];
  else if (modo === 'cadeia' || modo === 'cadeiaS') {
    const densa = [];
    for (let i = 0; i <= 1600; i++) { const x = -4.5 + (9 * i) / 1600; densa.push([x, modo === 'cadeia' ? 0.1 * x * x - 0.5 : 0.85 * Math.sin(x * 0.85)]); }
    pos = marchar(densa, passo, n);
  } else {
    pos = [[0, 0], [passo, 0.1]];
    for (let k = 2; k < n; k++) for (let tent = 0; tent < 300; tent++) {
      const j = Math.min(pos.length - 1, Math.floor(R.n() ** 1.4 * pos.length)), a = R.faixa(0, TAU), x = pos[j][0] + Math.cos(a) * passo, y = pos[j][1] + Math.sin(a) * passo;
      if (pos.every((p) => Math.hypot(p[0] - x, p[1] - y) >= passo * 0.97)) { pos.push([x, y]); break; }
    }
  }
  const cx = pos.reduce((s, p) => s + p[0], 0) / pos.length, cy = pos.reduce((s, p) => s + p[1], 0) / pos.length;
  pos = pos.map(([x, y]) => [x - cx, y - cy]);

  const proj = grupo('proj', pos.map(([x, y]) => circulo(r, COR.tinta, { x: x + r * 0.1, y: y - r * 0.13, op: 0.28, grad: 'liso' })));
  const hl = halo(Math.max(...pos.map(([x, y]) => Math.hypot(x, y))) + r * 1.8, t.base, 0.18, { z: -0.05 });
  const capsG = grupo('capsula');
  if (modo === 'par') for (let i = 0; i < 3; i++) capsG.add(capsula(passo + 2 * r * (1.36 - i * 0.12), 2 * r * (1.34 - i * 0.12), luzDe(cor), { op: 0.12 + i * 0.05, grad: 'liso', z: i * 0.001 }));
  let cocos = [], pares = [];
  if (modo === 'par') {
    pares = pos.map(([x, y], i) => {
      const c = celulaProcarionte({ L: 2 * r, W: 2 * r, cor, cor2: i ? 'magenta' : 'amarelo', plas: 1, gran: 1, semente: semente + i * 5, aneis: 0 });
      c.raiz.position.set(x, y, 0);
      return c;
    });
  } else cocos = pos.map(([x, y], i) => {
    const rr = r * (modo === 'cacho' ? R.faixa(0.88, 1.08) : 1), c = cocoMedio(rr, i % 2 ? tom(cor) : tons(mistura(t.base, t.luz, 0.18)), semente + i * 3, cor2, modo !== 'cacho' || i % 2 === 0);
    c.raiz.position.set(x, y, 0);
    return c;
  });
  // septos: faixa escura com luz de lado a lado, entre dois cocos vizinhos
  const septos = [];
  if (modo !== 'cacho') for (let i = 0; i < pos.length - 1; i++) {
    const [x0, y0] = pos[i], [x1, y1] = pos[i + 1], a = (Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI;
    septos.push(grupo('septo', [elipse(r * 0.1, r * 0.78, tons(t.sombra), { grad: 'liso', op: 0.95 }), elipse(r * 0.035, r * 0.66, tons(t.luz), { x: -r * 0.03, grad: 'liso', op: 0.8, z: 0.002 })], { x: (x0 + x1) / 2, y: (y0 + y1) / 2, rot: a, z: 0 }));
  }
  const corpos = pares.length ? pares.map((c) => c.raiz) : cocos.map((c) => c.raiz);
  empilhar(mov, [proj, hl, capsG, ...corpos, ...septos], 0.4);
  const f = R.faixa(0, TAU);
  const animar = (tt) => {
    const rot = modo === 'par' ? 7 : 3;
    mov.rotation.z = rad(ond(tt, 1, rot, f));
    corpos.forEach((c, i) => {
      const d = i * (modo === 'cacho' ? 0.5 : 0.2);
      const k = ond(tt - d, 1, 0.032, f + i), amp = r * (modo === 'par' ? 0.06 : modo === 'cacho' ? 0.07 : 0.15);
      c.scale.set(1 + k, 1 - k, 1);
      c.position.set(pos[i][0] + (modo === 'cacho' ? ond(tt - d, 1, r * 0.05, f + 2) : 0), pos[i][1] + ond(tt - d, 1, amp, f), 0);
      if (pares.length) pares[i].animar(tt - i * 0.35);
      else { cocos[i].ribA.position.set(ond(tt - d, 1, r * 0.04, 0), ond(tt - d, 2, r * 0.04, 1), 0.03); cocos[i].ribB.position.set(ond(tt - d, 1, -r * 0.05, 2), ond(tt - d, 2, r * 0.04, 0.5), 0.02); if (cocos[i].nn) cocos[i].nn.rotation.z = rad(ond(tt - d * 1.6, 1, 10, i)); }
    });
    septos.forEach((s, i) => { s.position.y = (pos[i][1] + pos[i + 1][1]) / 2 + ond(tt - (i + 0.5) * 0.2, 1, r * (modo === 'par' ? 0.03 : 0.1), f); });
    capsG.children.forEach((c, i) => { const k = 1 + ond(tt - 0.3 * i, 1, 0.018, i); c.scale.set(k, k, 1); });
    hl.material.opacity = 0.18 + ond(tt, 1, 0.05, f);
  };
  animar(0);
  const S = { par: 2.4, cadeia: 3.2, cadeiaS: 3.2, cacho: 2.4 }[modo];
  return cenaMicro({ sujeito: { raiz, animar }, S, semente, cores: [cor, cor2, 'ciano'], ambiente });
}

// ============================================================ ESPIRILO (hélice rígida)
// Contas ao longo da hélice, em 4 camadas por posição: trás (escura e menor, mais longe), parede, citoplasma (mais claro, dentro) e
// brilho. A conta "da frente" ou "de trás" depende do lado da hélice naquele instante. A hélice gira sobre o eixo com velocidade que
// acelera e freia (nunca linear); 2 voltas por PER segundos: o loop fecha. Tufos de flagelos nos polos, cada um com sua fase.
export function espirilo({ cor = 'turquesa', voltas = 3, comp = 4.4, raio = 0.46, espessura = 0.34, sentido = 1, polos = 'ambos', semente = 1, ambiente = true } = {}) {
  const t = tom(cor), R = aleatorio(semente);
  const raiz = grupo('espirilo'), mov = grupo('mov');
  raiz.add(mov);
  const N = Math.round((voltas * TAU) / 0.2), nu = (TAU * voltas) / comp, kx = 1.5, rb = espessura / 2;
  const trasG = grupo('tras'), paredeG = grupo('parede'), citoG = grupo('citoplasma'), luzG = grupo('luz'), pontosG = grupo('ribossomos');
  const B = [], W = [], C = [], H = [];
  for (let i = 0; i < N; i++) {
    const b = circulo(rb * 0.92, tons(t.sombra), { grad: 'v', forca: 0.4 }), w = circulo(rb, t, { grad: 'v', forca: 0.6 }), c = circulo(rb * 0.58, meio(t, 0.6), { grad: 'v', forca: 0.3 }), h = circulo(rb * 0.2, BRANCO, { grad: 'liso', op: 0.65 });
    B.push(b); W.push(w); C.push(c); H.push(h);
    trasG.add(b); paredeG.add(w); citoG.add(c); luzG.add(h);
  }
  const fase = (tt) => ((TAU * 2) / PER) * tt + 0.7 * Math.sin((TAU * tt) / PER);   // velocidade que varia, 2 voltas por PER
  const pos = (s, tt) => {
    const borda = Math.min(s, comp - s) / (comp * 0.13), tp = 0.3 + 0.7 * suave(borda);
    const ph = nu * s * sentido + fase(tt);
    return { x: s - comp / 2 + kx * raio * tp * Math.sin(ph), y: raio * tp * Math.cos(ph), d: Math.sin(ph) };
  };
  // ribossomos (pontos brancos) e grânulos polares que andam junto com a hélice
  const rs = Array.from({ length: 16 }, () => R.faixa(0.08, 0.92) * comp), rd = rs.map(() => circulo(rb * 0.16, BRANCO, { grad: 'liso', op: 0.9 })), rdc = rs.map((_, i) => circulo(rb * 0.12, luzDe(['ciano', 'amarelo', 'rosa'][i % 3]), { grad: 'liso', op: 0.9 }));
  rd.forEach((m, i) => pontosG.add(m, rdc[i]));
  const gp = [0.045, 0.955].map((u) => ({ s: u * comp, g: bolaPlana(rb * 0.55, 'amarelo') }));
  gp.forEach((q) => pontosG.add(q.g));
  // flagelos nos polos
  const tufos = [];
  const lados = polos === 'ambos' ? [-1, 1] : [-1];
  const tuG = grupo('polos');
  for (const lado of lados) for (let k = 0; k < 3; k++) {
    const fl = flagelo({ n: 11, comp: R.faixa(1.2, 1.7), w0: 0.1, w1: 0.065, cor: cor, amp: 0.95, ondas: 1.4, vel: (TAU * 2) / PER * 3, fase: R.faixa(0, TAU), curva: lado * rad(R.faixa(-8, 8)), luzFaixa: false });
    const h = grupo('tufo', [fl.raiz]);
    tufos.push({ h, fl, lado, desvio: rad((k - 1) * 26), k });
    tuG.add(h);
  }
  const hl = halo(comp * 0.6, t.base, 0.16, { z: -0.2 });
  const sombra = grupo('sombra', [elipse(comp * 0.5, 0.24, COR.tinta, { y: -raio - 0.5, op: 0.22, grad: 'liso' })]);
  trasG.position.z = -0.1; paredeG.position.z = 0.0; citoG.position.z = 0.12; luzG.position.z = 0.22; pontosG.position.z = 0.3; tuG.position.z = -0.2;
  empilhar(mov, [sombra, hl, tuG, trasG, paredeG, citoG, luzG, pontosG], 0.0);
  const f = R.faixa(0, TAU);
  const animar = (tt) => {
    for (let i = 0; i < N; i++) {
      const s = (comp * i) / (N - 1), p = pos(s, tt), fr = p.d > 0;
      const z = p.d * 0.05;
      B[i].position.set(p.x, p.y, z); B[i].visible = !fr;
      W[i].position.set(p.x, p.y, z); W[i].visible = fr;
      C[i].position.set(p.x, p.y + rb * 0.04, z); C[i].visible = fr;
      H[i].position.set(p.x - rb * 0.28, p.y + rb * 0.3, z); H[i].visible = fr;
    }
    rs.forEach((s, i) => { const p = pos(s, tt); rd[i].position.set(p.x + 0.02, p.y + 0.02, p.d * 0.05); rd[i].visible = p.d > 0; rdc[i].position.set(p.x - 0.05, p.y - 0.03, p.d * 0.05); rdc[i].visible = p.d > 0; });
    gp.forEach((q) => { const p = pos(q.s, tt); q.g.position.set(p.x, p.y, p.d > 0 ? 0.25 : -0.05); });
    for (const u of tufos) {
      const p = pos(u.lado < 0 ? 0 : comp, tt);
      u.h.position.set(p.x, p.y, 0);
      u.h.rotation.z = (u.lado < 0 ? Math.PI : 0) + u.desvio + rad(ond(tt - u.k * 0.18, 1, 7, u.k));
      u.fl.animar(tt - u.k * 0.12);
    }
    mov.rotation.z = rad(ond(tt, 1, 3, f));
    mov.position.y = ond(tt, 2, 0.06, f);
    hl.material.opacity = 0.16 + ond(tt, 1, 0.04, f);
  };
  animar(0);
  return cenaMicro({ sujeito: { raiz, animar }, S: 3.2, semente, cores: [cor, 'amarelo', 'ciano'], ambiente });
}

// ============================================================ VIBRIÃO (vírgula)
function volTubo(centro, wf, cor, { extras = [], sobre = [], esp = true, sem = 1 } = {}) {
  const t = tom(cor), n = centro.length;
  const base = tubo(centro, wf, tons(t.sombra));
  const f = [
    tubo(paralela(centro, (u) => wf(u) * 0.05), (u) => wf(u) * 0.9, t, { grad: 'v', forca: 0.5 }),
    tubo(paralela(centro, (u) => wf(u) * 0.17), (u) => wf(u) * 0.5, meio(t, 0.55), { grad: 'v', forca: 0.3, op: 0.92, z: 0.004 }),
    ...extras,
    tubo(paralela(centro, (u) => -wf(u) * 0.4), (u) => wf(u) * 0.22, tons(t.sombra), { op: 0.5, z: 0.06 }),
    tubo(paralela(centro.slice(2, n - 3), (u) => wf(0.1 + 0.8 * u) * 0.36), (u) => wf(0.1 + 0.8 * u) * 0.1, tons(t.luz), { op: 0.92, z: 0.07 }),
    ...sobre,
  ];
  const g = recortar(base, f);
  if (esp) { const i = Math.round(n * 0.3), p = centro[i], w = wf(i / (n - 1)); g.add(brilho(w * 0.14, { x: p[0] - w * 0.1, y: p[1] + w * 0.27 })); }
  return g;
}

export function vibriao({ cor = 'coral', arco: arc = 110, R: Rc = 1.5, esp = 0.9, afila = 0.4, semente = 1, ambiente = true } = {}) {
  const R = aleatorio(semente), t = tom(cor);
  const raiz = grupo('vibriao'), mov = grupo('mov');
  raiz.add(mov);
  const n = 54, a = rad(arc), centro = [];
  for (let i = 0; i < n; i++) { const th = (i / (n - 1) - 0.5) * a; centro.push([Rc * Math.sin(th), Rc * Math.cos(th) - Rc * Math.cos(a / 2) * 0.5 - Rc * 0.5]); }
  const wf = (u) => esp * (1 - afila * Math.pow(u, 1.25));
  const wfi = (u) => wf(u) * 0.78;
  const d = esp * 0.11;
  // interior: nucleoide, plasmídeo, ribossomos (2 camadas), grânulos
  const bb = Rc * 2.2;
  const ribB = pontos(150, semente + 1, [luzDe('amarelo'), BRANCO, luzDe('ciano')], { w: bb, h: bb, rMin: esp * 0.02, rMax: esp * 0.034, op: 0.75, z: 0.02 });
  const ribA = pontos(80, semente + 2, [BRANCO, luzDe('ciano')], { w: bb, h: bb, rMin: esp * 0.035, rMax: esp * 0.055, op: 0.95, z: 0.03 });
  const ic = centro[22];
  const nuc = grupo('nucleoide', [halo(esp * 0.8, tom('amarelo').base, 0.22, { z: -0.002 }), novelo(0.5, 0.3, 'amarelo', { semente: semente + 4, largura: esp * 0.075, n: 240 })], { x: ic[0] - 0.05, y: ic[1] + 0.02, z: 0.05 });
  const pl = (k) => { const c = centro[k], rr = esp * 0.12; return grupo('plasmideo', [anel(rr * 0.7, rr, COR.ciano, { grad: 'v', forca: 0.6 }), circulo(rr * 0.2, BRANCO, { x: -rr * 0.7, y: rr * 0.5, op: 0.7, grad: 'liso' })], { x: c[0], y: c[1], z: 0.06 }); };
  const plas = [pl(36), pl(10)], gran = [bolaPlana(esp * 0.11, 'amarelo', { x: centro[44][0], y: centro[44][1], z: 0.055 }), bolaPlana(esp * 0.09, 'laranja', { x: centro[6][0], y: centro[6][1] + 0.02, z: 0.055 })];
  const parede = volTubo(centro, wf, cor, { sem: semente });
  const membrana = tubo(centro, (u) => wfi(u) + d * 0.7, tons(COR.rosa.luz), { op: 0.85 });
  const cito = volTubo(centro, wfi, tons(mistura(t.luz, t.base, 0.3)), { extras: [ribB, ribA, nuc, ...plas, ...gran] });
  const proj = tubo(centro.map(([x, y]) => [x + esp * 0.1, y - esp * 0.14]), wf, COR.tinta, { op: 0.3 });
  const hl = halo(Rc * 1.4, t.base, 0.18, { z: -0.05 });
  // flagelo polar (com bainha, como no Vibrio) e corpo basal
  const p0 = centro[0], p1 = centro[2], ang0 = Math.atan2(p0[1] - p1[1], p0[0] - p1[0]);
  const fl = flagelo({ n: 20, comp: 3.6, w0: 0.11, w1: 0.06, cor: cor, amp: 0.85, ondas: 2.1, vel: (TAU * 3) / PER * 2, fase: R.faixa(0, TAU), luzFaixa: true });
  const flG = grupo('flagelo', [fl.raiz, basal(0, 0, 0, cor)], { x: p0[0], y: p0[1], z: -0.05 });
  flG.rotation.z = ang0;
  empilhar(mov, [proj, hl, flG, parede, membrana, cito], 0.12);
  const f = R.faixa(0, TAU);
  const animar = (tt) => {
    fl.animar(tt + 0.5 * Math.sin((TAU * tt) / PER));
    flG.rotation.z = ang0 + rad(ond(tt - 0.35, 1, 5, f));
    mov.rotation.z = rad(ond(tt, 1, 3.5, f));
    mov.position.y = ond(tt, 2, 0.07, f);
    const s = ond(tt, 1, 0.02, f); mov.scale.set(1 + s, 1 - s * 1.2, 1);
    ribA.position.set(ond(tt - 0.3, 1, 0.05, 0), ond(tt - 0.3, 2, 0.04, 1), 0.03);
    ribB.position.set(ond(tt - 0.15, 1, -0.06, 2), ond(tt - 0.15, 2, 0.04, 0.4), 0.02);
    nuc.rotation.z = rad(ond(tt - 0.4, 1, 9, f));
    plas.forEach((p, i) => { p.rotation.z = rad(ond(tt - 0.5 - i * 0.2, 1, 70, i)); });
    hl.material.opacity = 0.18 + ond(tt, 1, 0.05, f);
  };
  animar(0);
  return cenaMicro({ sujeito: { raiz, animar }, S: 2.8, semente, cores: [cor, 'amarelo', 'ciano'], ambiente });
}

// ============================================================ BACTÉRIA COM FLAGELO (nada)
// O corpo anda com velocidade que pulsa (acelera e freia), a cabeça gira atrasada em relação à trajetória (segue com atraso),
// o corpo estica na direção do movimento (squash e stretch), o flagelo ondula com a fase puxada pela velocidade.
// A câmera segue a célula com atraso: o fundo passa em camadas, mais rápido quanto mais perto (paralaxe).
export function bacteriaFlagelo({ modo = 'mono', cor = 'turquesa', semente = 1, ambiente = true } = {}) {
  const R = aleatorio(semente), L = 2.8, W = 1.1, rp = W / 2;
  const cor2 = { mono: 'magenta', lofo: 'amarelo', perit: 'amarelo', anfi: 'roxo' }[modo];
  const flagelos = [], vf = (TAU * 3) / PER * 2;
  if (modo === 'mono') flagelos.push({ x: -L / 2 - 0.02, y: 0, ang: Math.PI, comp: 3.3, vel: vf, fase: 0, w0: 0.1, w1: 0.055, luzFaixa: true });
  else if (modo === 'lofo') [[-0.28, 0.2], [-0.1, 0.07], [0.1, -0.06], [0.28, -0.18]].forEach(([y, a], i) => flagelos.push({ x: -L / 2 - 0.01, y, ang: Math.PI + a, comp: R.faixa(2.8, 3.5), amp: 0.62, vel: vf, fase: i * 1.3, w0: 0.085, w1: 0.05 }));
  else if (modo === 'perit') for (let i = 0; i < 9; i++) {
    const u = 0.08 + (0.84 * i) / 8, p = perimetro(L * 0.86, W, rp, u), top = p.y >= 0, lado = top ? 1 : -1;
    flagelos.push({ x: p.x - 0.1, y: p.y * 0.97, ang: Math.PI - lado * rad(R.faixa(35, 60)), comp: R.faixa(2.4, 3.1), n: 12, amp: 0.55, curva: lado * 0.85, nCurva: 5, ondas: 1.8, vel: vf, fase: i * 0.9, w0: 0.075, w1: 0.045 });
  } else { flagelos.push({ x: -L / 2 - 0.02, y: 0, ang: Math.PI, comp: 2.8, vel: vf, w0: 0.095, w1: 0.05 }, { x: L / 2 + 0.02, y: 0, ang: 0, comp: 2.5, vel: -vf, fase: 1, w0: 0.095, w1: 0.05 }); }
  const celula = celulaProcarionte({ L, W, cor, cor2, raioPonta: rp, pelos: modo === 'perit' ? 0 : 7, bulbo: 0.04, plas: 2, gran: 2, flagelos, semente, comp: [0.2, 0.34] });
  const raiz = grupo('bacteria-flagelo'), desl = grupo('desl'), cel = grupo('cel', [celula.raiz]);
  raiz.add(desl); desl.add(cel);
  const v0 = 1.1, A = 0.3;
  const X = (tt) => v0 * (tt + (0.35 * PER / TAU) * (1 - Math.cos((TAU * tt) / PER)));
  const Y = (tt) => A * Math.sin((TAU * 2 * tt) / PER);
  const vx = (tt) => v0 * (1 + 0.35 * Math.sin((TAU * tt) / PER)), vy = (tt) => A * ((TAU * 2) / PER) * Math.cos((TAU * 2 * tt) / PER);
  const animar = (tt) => {
    desl.position.set(X(tt), Y(tt), 0);
    const lag = tt - 0.3, hd = Math.atan2(vy(lag), vx(lag));
    cel.rotation.z = hd;
    const stretch = 0.05 * Math.sin((TAU * tt) / PER);
    cel.scale.set(1 + stretch, 1 - stretch * 0.9, 1);
    celula.animar(tt);
    const ph = tt + 0.25 * Math.sin((TAU * tt) / PER);
    celula.fl.forEach((q) => q.x.animar(ph));
  };
  animar(0);
  const camera = (tt) => ({ x: 0.62 * X(tt - 0.35), y: 0.5 * Y(tt - 0.35), zoom: 1 + 0.03 * (1 - Math.cos((TAU * tt) / PER)) / 2, roll: ond(tt, 1, 0.5, 0.4) });
  return cenaMicro({ sujeito: { raiz, animar }, S: 3.0, semente, cores: [cor, cor2, 'ciano'], ambiente, camera });
}
