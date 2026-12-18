// Estrutura e comportamento da célula bacteriana: bactéria em corte, divisão binária, colônia.
import { circulo, elipse, anel, halo } from '../kit/forma.js';
import { recortar, brilho, arco, pontos, listras } from '../kit/detalhe.js';
import { mola, ease, entre, chaves } from '../kit/anim.js';
import {
  COR, tons, mistura, grupo, pivo, empilhar, rad, aleatorio, TAU, PER, lim, suave, mix, BRANCO, tom, luzDe, sombraDe, meio, fundoDe, ond,
  capsula, tubo, perimetro, volCapsula, bola, bolaPlana, pelo, novelo, flagelo, basal, interiorProcarionte, blobFuncao, cenaMicro,
} from './bacterias_base.js';

// ============================================================ BACTÉRIA EM CORTE
// Camadas, de fora para dentro. Gram-positiva: parede grossa de peptidoglicano (com a malha desenhada) e UMA membrana.
// Gram-negativa: membrana externa, espaço periplasmático com a parede FINA, e membrana interna.
// Interior sem núcleo com membrana: nucleoide em novelo, plasmídeos em anel, ribossomos, grânulos de reserva.
export function bacteriaCorte({ forma = 'bastao', gram = 'positiva', capsula: comCapsula = false, flagelo: comFlagelo = false, semente = 1, ambiente = true } = {}) {
  const R = aleatorio(semente);
  const L = forma === 'bastao' ? 5.4 : 3.9, W = forma === 'bastao' ? 2.6 : 3.9, rp = W / 2;
  const raiz = grupo('corte'), mov = grupo('mov');
  raiz.add(mov);
  const gp = gram === 'positiva';
  // espessuras (d = recuo de cada camada a partir da borda)
  const cam = gp
    ? [{ d: 0, c: COR.amarelo }, { d: 0.3, c: COR.magenta }, { d: 0.4, c: 'cito' }]
    : [{ d: 0, c: COR.coral }, { d: 0.1, c: tons(COR.rosa.luz) }, { d: 0.17, c: COR.amarelo }, { d: 0.21, c: tons(COR.rosa.luz) }, { d: 0.3, c: COR.magenta }, { d: 0.4, c: 'cito' }];
  const dCito = cam[cam.length - 1].d, Lc = L - 2 * dCito, Wc = W - 2 * dCito, rc = Math.max(0.001, rp - dCito);

  const proj = capsula(L, W, COR.tinta, { x: 0.22, y: -0.28, op: 0.3, grad: 'liso', raioPonta: rp });
  const hl = halo(Math.max(L, W) * 0.78, tom(gp ? 'amarelo' : 'coral').base, 0.2, { z: -0.05 });
  const capsG = grupo('capsula');
  if (comCapsula) for (let i = 0; i < 4; i++) capsG.add(capsula(L + 1.4 - i * 0.32, W + 1.4 - i * 0.32, luzDe('amarelo'), { op: 0.1 + i * 0.05, grad: 'liso', raioPonta: rp + 0.7 - i * 0.16, z: i * 0.001 }));
  // fímbrias e pili (alguns longos, com botão na ponta), em onda
  const pelosG = grupo('pili'), pl = [], nPelos = forma === 'bastao' ? 22 : 18, ex = comCapsula ? 0.7 : 0;
  for (let i = 0; i < nPelos; i++) {
    const u = (i + 0.5 + R.faixa(-0.2, 0.2)) / nPelos, p = perimetro(L, W, rp, u), longo = i % 5 === 2;
    const h = pelo(p.x * 0.98, p.y * 0.98, p.ang, (longo ? R.faixa(1.1, 1.5) : R.faixa(0.5, 0.85)) + ex, longo ? 0.09 : 0.07, 'coral', longo ? 0.13 : 0.06);
    pl.push({ h, a0: p.ang, f: R.faixa(0, TAU), A: R.faixa(4, 9), u });
    pelosG.add(h);
  }
  // flagelo com corpo basal (atravessa as camadas)
  let fl = null, flG = null;
  if (comFlagelo) {
    fl = flagelo({ n: 16, comp: 3.6, w0: 0.14, w1: 0.07, cor: 'coral', amp: 0.8, ondas: 2, vel: (TAU * 2) / PER * 2, luzFaixa: true });
    flG = grupo('flagelo', [fl.raiz], { x: -L / 2 + 0.02, y: 0 }); flG.rotation.z = Math.PI;
  }

  // PAREDE (volume) com as camadas internas como extras recortados pela silhueta
  const extrasP = [];
  cam.slice(1).forEach((k, i) => {
    if (k.c === 'cito') return;
    extrasP.push(capsula(L - 2 * k.d, W - 2 * k.d, k.c, { grad: 'v', forca: 0.4, raioPonta: Math.max(0.001, rp - k.d), z: 0.008 * (i + 1) }));
  });
  if (gp) extrasP.push(recortar(capsula(L - 0.02, W - 0.02, tons(COR.amarelo.sombra), { op: 0, grad: 'liso', raioPonta: rp }), []));
  const malha = listras(L, W, 38, 0.04, 0.14, luzDe('amarelo'), { op: 0.42, z: 0.006 });
  const parede = volCapsula(L, W, cam[0].c, { raioPonta: rp, extras: gp ? [malha] : extrasP, sobre: [], grao: 0.5, sem: semente });
  // membranas desenhadas por cima da parede (para a Gram+, a membrana é a faixa magenta logo abaixo da parede)
  const faixas = grupo('membranas');
  if (gp) faixas.add(capsula(L - 0.6, W - 0.6, COR.magenta, { grad: 'v', forca: 0.4, raioPonta: Math.max(0.001, rp - 0.3) }));
  else cam.slice(1).forEach((k, i) => { if (k.c !== 'cito') faixas.add(capsula(L - 2 * k.d, W - 2 * k.d, k.c, { grad: 'v', forca: 0.4, raioPonta: Math.max(0.001, rp - k.d), z: 0.004 * (i + 1) })); });
  // proteínas de membrana (anéis e pontos incrustados) e porinas
  const prot = grupo('proteinas'), nProt = Math.round((L + W) * 4.5);
  for (let i = 0; i < nProt; i++) {
    const dd = gp ? 0.34 : (i % 2 ? 0.05 : 0.35), p = perimetro(L - 2 * dd, W - 2 * dd, Math.max(0.001, rp - dd), (i + 0.5) / nProt);
    prot.add(i % 3 === 0 ? anel(0.05, 0.085, luzDe('amarelo'), { x: p.x, y: p.y, grad: 'liso', op: 0.9 }) : circulo(0.045, i % 3 === 1 ? BRANCO : luzDe('ciano'), { x: p.x, y: p.y, grad: 'liso', op: 0.9 }));
  }

  // CITOPLASMA com o interior
  const inter = interiorProcarionte({ L: Lc, W: Wc, cor2: 'limao', semente, nuc: true, plasmideos: 3, granulos: 4, nucX: forma === 'bastao' ? -0.14 : -0.06 });
  const cito = volCapsula(Lc, Wc, COR.roxo, { raioPonta: rc, extras: inter.itens, grao: 0.8, sem: semente + 2, brilhoEm: [-Lc * 0.24, Wc * 0.27] });

  empilhar(mov, [proj, hl, capsG, pelosG, ...(flG ? [flG] : []), parede, faixas, prot, cito], 0.14);
  const f = R.faixa(0, TAU);
  const animar = (t) => {
    const s = ond(t, 1, 0.012, f);
    mov.scale.set(1 + s, 1 - s, 1);
    mov.rotation.z = rad(ond(t, 1, 1.2, f));
    mov.position.y = ond(t, 2, 0.06, f);
    inter.animar(t, 0.35);
    for (const p of pl) p.h.rotation.z = p.a0 + rad(ond(t - p.u * 1.6, 1, p.A, p.f));
    capsG.children.forEach((c, i) => { const k = 1 + ond(t - 0.3 * i, 1, 0.012, f); c.scale.set(k, k, 1); });
    hl.material.opacity = 0.2 + ond(t, 1, 0.05, f);
    if (fl) fl.animar(t + 0.3 * Math.sin((TAU * t) / PER));
    prot.rotation.z = 0;
  };
  animar(0);
  return cenaMicro({ sujeito: { raiz, animar }, S: 3.4, semente, cores: [gp ? 'amarelo' : 'coral', 'magenta', 'ciano'], ambiente });
}

// ============================================================ DIVISÃO BINÁRIA
// Duas células-filhas, uma sobre a outra no começo (= uma célula só), idênticas e com o interior em fase. O afastamento d cresce:
// 1) alonga e o DNA copiado vai para os polos, 2) o anel de proteínas (FtsZ) se fecha e o septo cresce, forma cintura,
// 3) separa com um quique de mola, 4) a filha da direita sai e a da esquerda volta ao centro: o loop fecha em P = 12 s.
// Para a união parecer UMA célula (sem o contorno de uma aparecer dentro da outra), cada camada do volume (corpo, zona clara, sombra,
// brilho, interior) existe em duas cópias, A e B, e TODAS são recortadas por uma silhueta única (as duas cápsulas juntas).
function uniao(L, W, cor, rp, extrasA, extrasB, sem) {
  const t = tom(cor);
  const silA = grupo('silA', [capsula(L, W, tons(t.sombra), { grad: 'liso', raioPonta: rp })]);
  const silB = grupo('silB', [capsula(L, W, tons(t.sombra), { grad: 'liso', raioPonta: rp })]);
  const mk = (k) => [
    { z: 0.001, o: capsula(L * 0.985, W * 0.9, t, { grad: 'v', forca: 0.5, y: W * 0.06, raioPonta: Math.min(rp * 0.9, W * 0.45) }) },
    { z: 0.004, o: capsula(L * 0.9, W * 0.5, meio(t, 0.55), { grad: 'v', forca: 0.3, y: W * 0.17, x: -L * 0.02, raioPonta: W * 0.25, op: 0.92 }) },
    ...(k ? extrasB : extrasA),
    { z: 0.06, o: capsula(L * 0.96, W * 0.22, tons(t.sombra), { y: -W * 0.44, grad: 'liso', op: 0.5, raioPonta: W * 0.11 }) },
    { z: 0.07, o: capsula(L * 0.8, W * 0.1, tons(t.luz), { y: W * 0.37, x: -L * 0.05, grad: 'liso', op: 0.92, raioPonta: W * 0.05 }) },
    { z: 0.075, o: pontos(Math.max(8, Math.round(L * W * 9)), sem + k, [tons(t.luz), BRANCO], { w: L, h: W, rMin: W * 0.008, rMax: W * 0.022, op: 0.3 }) },
  ];
  const LA = mk(0), LB = mk(1);
  const wA = LA.map((c) => grupo('wA', [c.o], { z: c.z })), wB = LB.map((c, i) => grupo('wB', [c.o], { z: LA[i].z + 0.0005 }));
  const g = recortar(grupo('base', [silA, silB]), [...wA, ...wB]);
  return { g, silA, silB, wA, wB };
}

export function divisaoBinaria({ forma = 'bastao', cor = 'limao', cor2 = 'magenta', semente = 1, ambiente = true } = {}) {
  const dims = { bastao: [2.5, 1.15], coco: [1.9, 1.9], esbelto: [2.7, 0.9] }[forma];
  const [Lc, W] = dims, a1 = (Lc - W) / 2, dMax = Lc / 2 + 0.42, hW = W / 2, P = 12;
  const raiz = grupo('divisao'), mov = grupo('mov');
  raiz.add(mov);
  const t = tom(cor), d0 = W * 0.1, Lw = Lc - 2 * d0, Ww = W - 2 * d0;
  const hl = halo(Lc * 1.5, t.base, 0.2, { z: -0.05 });
  const interA = interiorProcarionte({ L: Lw, W: Ww, cor2, semente, nuc: true, plasmideos: 1, granulos: forma === 'esbelto' ? 2 : 1, nucX: 0 });
  const interB = interiorProcarionte({ L: Lw, W: Ww, cor2, semente, nuc: true, plasmideos: 1, granulos: forma === 'esbelto' ? 2 : 1, nucX: 0 });
  const mem = () => ({ z: 0.02, o: capsula(Lw + d0 * 0.7, Ww + d0 * 0.7, tons(COR.rosa.luz), { op: 0.85, grad: 'liso', raioPonta: Ww / 2 + d0 * 0.35 }) });
  const parede = uniao(Lc, W, cor, W / 2, [mem()], [mem()], semente);
  const cito = uniao(Lw, Ww, tons(mistura(t.luz, t.base, 0.3)), Ww / 2, [{ z: 0.03, o: grupo('int', interA.itens) }], [{ z: 0.03, o: grupo('int', interB.itens) }], semente + 4);
  // septo (duas camadas de parede e uma luz) e anel de proteínas FtsZ (dois pontos brilhantes na seção)
  const septo = grupo('septo', [capsula(W * 0.1, W, tons(t.sombra), { grad: 'liso' }), capsula(W * 0.055, W * 0.96, COR.coral, { grad: 'v', forca: 0.5, z: 0.002 }), capsula(W * 0.02, W * 0.9, luzDe('coral'), { x: -W * 0.018, grad: 'liso', z: 0.004 })]);
  const anelZ = [1, -1].map(() => bolaPlana(W * 0.075, 'amarelo'));
  hl.position.z = -0.05; parede.g.position.z = 0; cito.g.position.z = 0.4; septo.position.z = 1.2; anelZ.forEach((a) => (a.position.z = 1.3));
  mov.add(hl, parede.g, cito.g, septo, ...anelZ);

  const lado = (u, x, sx, sy, vis) => {
    for (const U of [parede, cito]) {
      const sil = u ? U.silB : U.silA, ws = u ? U.wB : U.wA;
      for (const o of [sil, ...ws]) { o.position.x = x; o.scale.set(sx, sy, 1); o.visible = vis; }
    }
  };
  const animar = (tt) => {
    const ph = ((tt % P) + P) % P;
    const s = entre(ph, 1.2, 6.6, ease.suave);                       // avanço da divisão 0 -> 1
    const d = dMax * s;
    const sepAnim = mola(ph - 6.2, { freq: 7, amort: 4.5 });         // quique quando as duas se soltam
    const saida = entre(ph, 7.6, 10.4, ease.inOut);                  // a filha da direita sai
    const volta = entre(ph, 8.4, 11.4, ease.inOut);                  // a da esquerda volta ao centro
    const cresce = entre(ph, 10.9, 12, ease.out);                    // a "nova" filha nasce em cima da outra (idêntica: invisível)
    const quique = ph > 6.2 && ph < 8.5 ? 0.1 * (sepAnim - 1) : 0;
    const xA = -d * (1 - volta) - quique, xB = d + saida * 3.2 + quique;
    const sq = 0.045 * Math.sin(Math.PI * Math.min(1, s * 1.15));    // squash e stretch: alonga e achata um pouco
    const sx = 1 + sq * 0.6, sy = 1 - sq * 0.5, resp = ond(tt, 1, 0.014, 0);
    const eB = ph < 10.9 ? Math.max(0.001, 1 - saida * 0.999) : Math.max(0.001, cresce);
    lado(0, xA, sx + resp, sy - resp, true);
    lado(1, xB, (sx + resp) * eB, (sy - resp) * eB, eB > 0.002);
    // DNA copiado vai para os polos; depois o da esquerda volta ao centro
    interA.animar(tt, 0.3); interB.animar(tt, 0.3);
    const desv = Lc * 0.17 * suave(entre(d, 0, dMax * 0.55)) * (1 - volta);
    interA.nucG.position.x = -desv + ond(tt - 0.3, 1, Lc * 0.01, 0); interB.nucG.position.x = desv + ond(tt - 0.3, 1, Lc * 0.01, 0);
    // cintura: a largura em x = 0 vem da geometria do cruzamento das pontas redondas (A em -d, B em +d)
    const cA = a1 - d, h = cA >= 0 ? hW : Math.sqrt(Math.max(0, hW * hW - cA * cA));
    const aparece = suave(entre(d, a1 * 0.5, a1 + 0.1)) * (d < Lc / 2 && ph < 7 ? 1 : 0);
    septo.visible = aparece > 0.01 && h > 0.03;
    septo.scale.set(Math.max(0.01, aparece), Math.max(0.01, (2 * h) / W), 1);
    anelZ.forEach((a, i) => { a.visible = septo.visible; a.position.set(0, (i ? -1 : 1) * Math.max(0.02, h), 1.3); a.scale.setScalar(0.8 + 0.4 * Math.sin((TAU * tt * 2) / PER + i)); });
    hl.material.opacity = 0.2 + ond(tt, 1, 0.05, 0);
  };
  animar(0);
  return cenaMicro({ sujeito: { raiz, animar }, S: 2.6, semente, cores: [cor, cor2, 'ciano'], ambiente });
}

// ============================================================ COLÔNIA (procedural, por semente)
// Cada célula "nasce" com um estouro de mola (passa do tamanho e assenta), escalonada do centro para fora com sorteio;
// a matriz de EPS (a baba que cobre a colônia) respira e brilha; colônias-satélite pequenas em volta.
function celulaLeve(r, tone) {
  return bolaPlana(r, tone);
}
function bastaoLeve(L, W, tone) {
  const t = tom(tone), g = grupo('b');
  empilhar(g, [
    capsula(L, W, tons(t.sombra), { grad: 'liso' }),
    capsula(L - W * 0.08, W * 0.9, t, { y: W * 0.05, grad: 'v', forca: 0.5 }),
    capsula(L * 0.7, W * 0.34, meio(t, 0.6), { x: -L * 0.04, y: W * 0.16, grad: 'liso', op: 0.9 }),
    capsula(L * 0.36, W * 0.1, BRANCO, { x: -L * 0.14, y: W * 0.26, grad: 'liso', op: 0.55 }),
  ], 0.002);
  return g;
}

export function colonia({ tipo = 'cocos', cor = 'magenta', cor2 = 'coral', semente = 1, n = 62, ambiente = true } = {}) {
  const R = aleatorio(semente);
  const raiz = grupo('colonia'), mov = grupo('mov');
  raiz.add(mov);
  const r0 = tipo === 'bastoes' ? 0.3 : 0.42, R0 = Math.sqrt(n) * r0 * 1.05, crescer = 3.6;
  const f1 = R.faixa(0, TAU), f2 = R.faixa(0, TAU), a1 = R.faixa(0.12, 0.24), a2 = R.faixa(0.06, 0.13);
  const rc = (th) => R0 * (1 + a1 * Math.sin(3 * th + f1) + a2 * Math.sin(5 * th + f2));
  const cel = [], minD = tipo === 'bastoes' ? 0.64 : r0 * 1.92;
  for (let tent = 0; cel.length < n && tent < n * 400; tent++) {
    const a = R.faixa(0, TAU), dd = R0 * Math.sqrt(R.n()), x = Math.cos(a) * dd, y = Math.sin(a) * dd;
    if (dd > rc(a) * 0.96) continue;
    if (cel.some((c) => Math.hypot(c.x - x, c.y - y) < minD * R.faixa(0.82, 1.0))) continue;
    cel.push({ x, y, d: dd / R0 });
  }
  const t1 = tom(cor), t2 = tom(cor2);
  // matriz: sombra projetada, base escura, corpo com degradê, brilho de EPS (translúcido) e pontilhado em 2 escalas, recortados
  const sombra = blobFuncao(40, (th) => rc(th) + r0 * 1.0, COR.tinta, { op: 0.3, x: r0 * 0.3, y: -r0 * 0.4, grad: 'liso' });
  const baseM = blobFuncao(40, (th) => rc(th) + r0 * 1.05, tons(t1.sombra), { grad: 'liso' });
  const corpoM = [
    blobFuncao(40, (th) => rc(th) + r0 * 0.9, t1, { grad: 'v', forca: 0.55, y: r0 * 0.1, z: 0.002 }),
    blobFuncao(40, (th) => (rc(th) + r0 * 0.4) * 0.92, meio(t1, 0.5), { grad: 'v', forca: 0.4, y: r0 * 0.25, x: -r0 * 0.2, op: 0.9, z: 0.003 }),
    pontos(90, semente + 1, [tons(t1.luz), BRANCO], { w: R0 * 2.6, h: R0 * 2.6, rMin: r0 * 0.04, rMax: r0 * 0.1, op: 0.4, z: 0.004 }),
    pontos(40, semente + 2, [fundoDe(t1, 0.8)], { w: R0 * 2.6, h: R0 * 2.6, rMin: r0 * 0.1, rMax: r0 * 0.22, op: 0.35, z: 0.004 }),
  ];
  const matriz = recortar(baseM, corpoM);
  const glaze = grupo('glaze', [
    blobFuncao(40, (th) => (rc(th) + r0 * 0.9) * 0.86, BRANCO, { op: 0.13, x: -R0 * 0.1, y: R0 * 0.14, grad: 'liso' }),
    elipse(R0 * 0.34, R0 * 0.14, BRANCO, { x: -R0 * 0.38, y: R0 * 0.52, rot: 28, op: 0.4, grad: 'liso' }),
    circulo(R0 * 0.055, BRANCO, { x: -R0 * 0.08, y: R0 * 0.62, op: 0.6, grad: 'liso' }),
  ]);
  glaze.position.z = 0.5;
  const rim = arco(R0 * 0.92, R0 * 1.02, 110, 200, luzDe(t1), { op: 0.7 });
  rim.position.z = 0.55;

  // células
  cel.sort((p, q) => q.y - p.y);
  const itens = [];
  cel.forEach((c, i) => {
    const base = tipo === 'misto' ? (R.sim(0.3) ? t2 : t1) : t1, morta = R.sim(0.07);
    const tone = morta ? tons(base.sombra) : tons(mistura(base.base, base.luz, R.faixa(0, 0.55)));
    c.ph = R.faixa(0, TAU); c.nasc = c.d * crescer * 0.8 + R.faixa(0, 0.45);
    const bastao = tipo === 'bastoes' || (tipo === 'misto' && R.sim(0.45));
    if (bastao) { const L = R.faixa(0.95, 1.4), Wd = R.faixa(0.44, 0.56); c.g = bastaoLeve(L, Wd, tone); c.rot = R.faixa(0, Math.PI); c.g.rotation.z = c.rot; }
    else { c.g = celulaLeve(r0 * R.faixa(0.88, 1.06), tone); c.rot = 0; }
    c.g.position.set(c.x, c.y, 0);
    itens.push(c.g);
  });
  // colônias-satélite: três pequenas em volta, cada uma com poucas células
  const sat = [];
  for (let k = 0; k < 3; k++) {
    const a = f1 + k * 2.1, dist = (rc(a) + r0 * 2.6) * 1.0, sg = grupo('satelite', [], { x: Math.cos(a) * dist, y: Math.sin(a) * dist });
    const rs = r0 * R.faixa(0.9, 1.4);
    sg.add(blobFuncao(12, (th) => rs * (1.2 + 0.1 * Math.sin(3 * th + k)), tons(t1.sombra), { grad: 'liso' }));
    for (let j = 0; j < 4; j++) { const aa = j * 1.6 + k, rr = j ? rs * 0.5 : 0; sg.add(celulaLeve(r0 * 0.5, tons(mistura(t1.base, t1.luz, 0.3))).translateX(Math.cos(aa) * rr).translateY(Math.sin(aa) * rr).translateZ(0.01 * j)); }
    sat.push({ sg, k, x: sg.position.x, y: sg.position.y });
    itens.push(sg);
  }
  const hl = halo(R0 * 2.1, t1.base, 0.2, { z: -0.1 });
  empilhar(mov, [hl, sombra, matriz, ...itens, glaze, rim], 0.05);
  for (const c of cel) c.z = c.g.position.z;
  for (const sa of sat) sa.z = sa.sg.position.z;
  const animar = (t) => {
    const k = 0.35 + 0.65 * suave(t / (crescer + 0.8));
    matriz.scale.set(k, k, 1); sombra.scale.set(k, k, 1); glaze.scale.set(k, k, 1); rim.scale.set(k, k, 1);
    for (const c of cel) {
      const nasc = Math.max(0, Math.min(1.25, mola(t - c.nasc, { freq: 9, amort: 5 })));   // passa do tamanho e assenta
      const resp = 1 + ond(t, 1, 0.04, c.ph), e = Math.max(0.001, nasc * resp);
      c.g.scale.set(e, e, 1);
      c.g.position.set(c.x + ond(t - c.d * 0.8, 1, r0 * 0.05, c.ph), c.y + ond(t - c.d * 0.8, 2, r0 * 0.05, c.ph + 1.3), c.z);
      if (c.rot) c.g.rotation.z = c.rot + rad(ond(t - c.d, 1, 6, c.ph));
    }
    sat.forEach((s) => { const e = Math.max(0.001, mola(t - 1.8 - s.k * 0.6, { freq: 8, amort: 5 })); s.sg.scale.set(e, e, 1); s.sg.position.set(s.x + ond(t, 1, 0.06, s.k), s.y + ond(t, 2, 0.05, s.k), s.z); });
    glaze.children[0].material.opacity = 0.13 + ond(t - 0.4, 1, 0.04, 0);
    mov.rotation.z = rad(ond(t, 1, 2.5, 0));
    hl.material.opacity = 0.2 + ond(t, 1, 0.05, 0);
  };
  animar(crescer + 1);
  return cenaMicro({ sujeito: { raiz, animar }, S: 3.6, semente, cores: [cor, cor2, 'amarelo'], ambiente });
}
