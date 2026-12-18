// Prédios da família "cidades" (elevação frontal, 1 u = 1 m, centro em x = 0, base em y = 0, luz da esquerda). Tipos 1 a 5:
// residencial, comercial, torre de vidro, arranha-céu e casa. Os tipos 6 a 10 estão em cidades_predios2.js.
// Opções comuns: { semente, dia, cor }. dia: true usa vidro de céu e poucas janelas acesas (cenas de dia).
import {
  COR, tons, mistura, retangulo, circulo, elipse, poligono, traco, grupo, halo, rad,
  aleatorio, pilha, R, Rb, lote, grade, xInicial, janelasRicas, faixasDePiso, corpo, cornija, fumaca, claro, escuro,
  sombraDeChao, blobs, pontos, volume, recortar, listras, brilho, esfera, enquadre,
  VIDRO_DIA, VIDRO_NOITE, CONCRETO, MADEIRA, ASFALTO, ease, onda, frac, pulso, farol, lim, cadeia,
} from './cidades_base.js';
import {
  arCondicionado, sacada, toldo, tubo, placa, vitrine, jardineira, lanterna, caixaDagua, antena, parabolica,
  paineisSolares, ventilador, varal, degraus, bandeirinhas,
} from './cidades_detalhes.js';
import { marcarCamada, daPeca } from '../kit/camadas.js'; // cenário marcado por camada; brilho, planta e fumaça do prédio = daPeca

export function inicio(nome, semente, dia) {
  const Rn = aleatorio(semente), raiz = grupo(nome), add = pilha(raiz, 0.004);
  return { Rn, raiz, add, anim: [], dia, vidro: dia ? VIDRO_DIA : VIDRO_NOITE, pA: dia ? 0.08 : 0.5 };
}
export function janelas(c, rects, o = {}) {
  const j = janelasRicas(c.Rn, rects, { pAcesa: c.pA, dia: c.dia, ...o });
  j.meshes.forEach(c.add);
  c.anim.push(j.animar);
  return j;
}
// brilho das janelas acesas que escapa pelas bordas (halo grande atrás do prédio, respira devagar); é luz do prédio: fica com ele
export function brilhoJanelas(c, w, h, y) {
  if (c.dia) return;
  const n = Math.max(1, Math.round(h / (w * 1.5))), r = Math.max(w * 0.7, (h / n) * 0.62);
  const hs = [];
  for (let k = 0; k < n; k++) hs.push(c.add(daPeca(halo(r, COR.laranja.base, 0.22, { y: (h * (k + 0.5)) / n, z: -0.2 }))));
  c.anim.push((t) => hs.forEach((hl, k) => { hl.material.opacity = 0.14 + 0.09 * pulso(t, 9 + k, 0.1 + k * 0.3); }));
}
// contexto de chão: calçada com pavimento, meio-fio, duas árvores de blobs, poste com halo e bokeh de cor atrás; sombra de chão
// camadas (kit/camadas.js): o grupo é contexto (árvores e poste); calçada, juntas e meio-fio = chão; bokeh = ambiente.
// A sombra de chão fica com o prédio, que não leva marca: é o assunto, ou a camada que a cena der a ele.
export function fim(c, extra = {}) {
  const w = (extra.largura || 14) + 12, alt = extra.altura || 20, { Rn } = c, g = marcarCamada(grupo('contexto'), 'contexto');
  g.add(marcarCamada(retangulo(w, 1.5, CONCRETO, { x: 0, y: -1.5, ancora: [0.5, 0], grad: 'v', forca: 0.35, z: -0.4 }), 'chao'));
  const j = [];
  for (let k = 0; k <= w / 2.2; k++) j.push({ x: -w / 2 + k * 2.2, y: -1.5, w: 0.07, h: 1.5, cor: escuro(COR.cinza) });
  g.add(marcarCamada(lote(j, { forca: 0.05, z: -0.39 }), 'chao'));
  g.add(marcarCamada(retangulo(w, 0.3, tons(COR.branco.base), { x: 0, y: -1.8, ancora: [0.5, 0], grad: 'v', forca: 0.3, z: -0.38 }), 'chao'));
  const nTree = Math.min(3, Math.max(1, Math.round(w / 22)));
  for (let k = 0; k < nTree; k++) {
    const sgn = k % 2 ? 1 : -1, x = sgn * (w / 2 - 2.6 - Math.floor(k / 2) * 4.5), esc = 1 + Math.min(1.2, alt / 90);
    const arv = grupo('arvorezinha', [volume(0.5 * esc, 3.0 * esc, COR.marrom, { ancora: [0.5, 0], raio: 0.15 }), blobs(34, k + 70, Rn.escolher([COR.verde, COR.limao, COR.turquesa]), { w: 4.2 * esc, h: 3.6 * esc, rMin: 0.42 * esc, rMax: 0.95 * esc, y: 4.4 * esc, z: 0.01 })], { x, y: -0.9, z: -0.2 });
    g.add(arv); c.anim.push((t) => { arv.children[1].rotation.z = rad(1.6 * Math.sin(2 * Math.PI * (t / 4.6 - k * 0.2))); });
  }
  const lx = w / 2 - 6.2;
  g.add(traco([[lx, -0.9], [lx, 5.4]], 0.16, tons(COR.grafite.base), { ponta: 'seca', z: -0.15 }));
  g.add(volume(0.9, 0.36, COR.grafite, { x: lx, y: 5.4, ancora: [0.5, 0], raio: 0.12, z: -0.14 }));
  g.add(circulo(0.24, COR.amarelo, { x: lx, y: 5.55, grad: 'r', z: -0.13 }));
  const hl = halo(3.4, COR.amarelo.luz, 0.7, { x: lx, y: 5.5, z: -0.12 }); g.add(hl);
  c.anim.push((t) => { hl.material.opacity = 0.4 + 0.25 * pulso(t, 4.7, 0.3); });
  g.add(marcarCamada(pontos(16, c.Rn.inteiro(1, 999), [COR.turquesa.base, COR.anil.luz, COR.rosa.base, COR.amarelo.base, COR.ciano.base], { w: w * 1.2, h: alt * 0.85, rMin: 0.4 + alt * 0.012, rMax: 1.2 + alt * 0.05, op: 0.1, x: 0, y: alt * 0.5, z: -0.5 }), 'ambiente'));
  c.raiz.add(g);
  c.add(sombraDeChao(extra.largura ? extra.largura * 1.15 : 14, 0.3, { y: 0.02, z: -0.3 }));
  return { raiz: c.raiz, animar: (t) => c.anim.forEach((f) => f(t)), ...extra };
}

// ===================================================================== 1. residencial baixo
export function residencial({ semente = 1, dia = false, cor = COR.coral } = {}) {
  const c = inicio('residencial', semente, dia), { Rn, add } = c;
  const w = 16, andares = 4, ah = 3.1, h0 = 1.2, h = h0 + andares * ah;
  brilhoJanelas(c, w, h);
  add(corpo(w, h, cor));
  add(R(w, h0, escuro(cor), -w / 2, 0, { grad: 'v', forca: 0.3, z: 0.001 }));
  add(faixasDePiso(w, h0, ah, andares - 1, cor));
  cornija(w, h - 0.1, cor, 0.5).forEach(add);
  const dx = 3.6, jw = 1.7, jh = 1.75, x0 = xInicial(-w / 2, w, 4, dx, jw);
  const rects = grade({ x: x0, y: h0 + 0.8, cols: 4, lins: andares, dx, dy: ah, jw, jh, pular: (i, j) => j === 0 && (i === 1 || i === 2) });
  janelas(c, rects, { moldura: tons(cor.sombra) });
  // sacadas alternadas, com planta; ares-condicionados nos vãos entre janelas; varal em uma delas
  let nVaral = 0;
  for (const r of rects) {
    if (r.j >= 1 && (r.i + r.j) % 2 === 0) {
      sacada(add, r.x + r.w / 2, r.y - 0.1, jw + 1.0, { semente: r.i * 7 + r.j, cadeira: r.j === 2 });
      if (r.j === 3 && nVaral++ === 0) c.anim.push(varal(add, r.x - 0.2, r.x + r.w + 0.3, r.y + 1.05, semente));
    } else if (r.j >= 1 && r.i < 3 && Rn.sim(0.45)) arCondicionado(add, r.x + r.w + (dx - jw) / 2, r.y + 0.35);
  }
  tubo(add, w / 2 - 0.35, 0.3, h - 0.6, COR.cinza);
  jardineira(add, rects[0].x + jw / 2, h0 + 0.25, jw + 0.3, { semente });
  jardineira(add, rects[3].x + jw / 2, h0 + 0.25, jw + 0.3, { cor: COR.turquesa, semente: semente + 3 });
  // entrada: porta, marquise, degraus, lanternas, plaquinha sem letra
  degraus(add, 0, 3.6, 1.2, 3);
  add(volume(1.9, 2.5, COR.turquesa, { x: 0, y: h0, ancora: [0.5, 0], raio: 0.1, z: 0.002 }));
  add(retangulo(1.3, 1.7, tons(COR.amarelo.luz), { x: 0, y: h0 + 0.55, ancora: [0.5, 0], grad: 'v', raio: 0.06, op: dia ? 0.4 : 0.92, z: 0.004 }));
  add(circulo(0.07, COR.amarelo, { x: 0.65, y: h0 + 1.2, z: 0.005 }));
  add(volume(3.6, 0.32, COR.grafite, { x: 0, y: h0 + 2.7, ancora: [0.5, 0], raio: 0.06, z: 0.003 }));
  c.anim.push(lanterna(add, -1.9, h0 + 2.2), lanterna(add, 1.9, h0 + 2.2));
  c.anim.push(placa(add, 2.9, h0 + 1.5, 0.9, 0.55, COR.azul, [COR.ciano, COR.branco, COR.ciano]));
  // telhado: casa de escada, caixa-d'água, painéis solares, parabólica, ventilador, antena com luz
  add(corpo(3.4, 2.0, cor, { x: -6.1, y: h, raio: 0.05, z: 0.002 }));
  add(Rb(1.0, 1.4, escuro(cor), -5.4, h, { raio: 0.04, z: 0.004 }));
  add(Rb(0.14, 0.14, COR.amarelo, -5.15, h + 0.8, { z: 0.005 }));
  caixaDagua(add, 3.7, h, 0.75, 1.5, COR.cinza);
  paineisSolares(add, -2.0, h + 0.55, 3.0, 18);
  parabolica(add, 0.6, h + 1.0, 0.55, 28);
  c.anim.push(ventilador(add, 1.9, h, 0.45, 1.3));
  c.anim.push(antena(add, 6.4, h, 3.2, { periodo: 1.9, fase: 0.3 }));
  return fim(c, { largura: w, altura: h + 4 });
}

// ===================================================================== 2. comercial médio
export function comercial({ semente = 2, dia = false, cor = COR.anil } = {}) {
  const c = inicio('comercial', semente, dia), { Rn, add } = c;
  const w = 22, andares = 10, ah = 3.5, h0 = 4.4, h = h0 + andares * ah;
  brilhoJanelas(c, w, h);
  add(corpo(w, h, cor));
  add(R(w, h0, escuro(cor), -w / 2, 0, { grad: 'v', forca: 0.3, z: 0.001 }));
  add(faixasDePiso(w, h0, ah, andares - 1, cor));
  cornija(w, h - 0.1, cor, 0.55).forEach(add);
  // núcleo vertical em laranja e aletas verticais nos lados
  add(volume(1.4, h - h0, COR.laranja, { x: -w / 2 + 1.5, y: h0, ancora: [0.5, 0], raio: 0.1, z: 0.002 }));
  const al = [];
  for (let k = 0; k < 6; k++) al.push({ x: w / 2 - 2.4 + k * 0.38, y: h0, w: 0.12, h: h - h0 - 0.2, cor: claro(cor) });
  add(lote(al, { forca: 0.2, z: 0.0015 }));
  // janelas em fita (5 trechos por andar)
  const x0 = -w / 2 + 3.0, seg = 3.15, gap = 0.34;
  const rects = grade({ x: x0, y: h0 + 0.8, cols: 5, lins: andares, dx: seg + gap, dy: ah, jw: seg, jh: 1.85 });
  janelas(c, rects, { moldura: tons(cor.sombra), peitoril: true });
  // ares-condicionados em torno de quatro janelas e tubo de descida
  [[2, 2], [4, 5], [1, 7], [3, 8]].forEach(([i, j]) => arCondicionado(add, x0 + i * (seg + gap) + seg + gap / 2, h0 + 0.35 + j * ah, 0.8));
  tubo(add, w / 2 - 0.5, 0.3, h - 0.6, COR.cinza);
  // saguão em vidro com marquise listrada e placa sem letra
  const lob = grade({ x: -w / 2 + 2.2, y: 0.6, cols: 4, lins: 1, dx: 4.4, dy: 0, jw: 4.0, jh: 3.0 });
  janelas(c, lob, { pAcesa: dia ? 0.2 : 0.95, luzes: [COR.amarelo, tons(COR.laranja.luz)], cortina: 0, grupos: 2, peitoril: false });
  c.anim.push(toldo(add, 0, 4.1, 13, 0.9, COR.laranja, COR.branco, { passo: 0.4 }));
  c.anim.push(placa(add, -w / 2 + 4.0, h0 + 2.2, 2.6, 1.1, COR.tinta, [COR.ciano, COR.amarelo, COR.magenta]));
  jardineira(add, -8.2, 0.1, 2.0, { semente }); jardineira(add, 8.2, 0.1, 2.0, { semente: semente + 1, cor: COR.turquesa });
  // telhado: casa de máquinas, refrigeração, ventilador, painel solar, antena
  add(corpo(8, 3.2, cor, { x: -4, y: h, raio: 0.05, z: 0.002 }));
  add(retangulo(5.6, 0.7, escuro(cor), { x: -4, y: h + 2.4, ancora: [0.5, 0], grad: 'liso', z: 0.004 }));
  add(volume(2.4, 1.6, COR.cinza, { x: 5.0, y: h, ancora: [0.5, 0], raio: 0.1, z: 0.002 }));
  add(circulo(0.6, COR.grafite, { x: 5.0, y: h + 0.8, grad: 'r', z: 0.004 }));
  c.anim.push(ventilador(add, 8.2, h, 0.55, 0.5));
  paineisSolares(add, 1.2, h + 0.55, 2.6, 15);
  c.anim.push(antena(add, -8.2, h, 7.5, { periodo: 1.7 }));
  return fim(c, { largura: w, altura: h + 8 });
}

// ===================================================================== 3. torre de vidro
export function torreVidro({ semente = 3, dia = false, cor = COR.azul } = {}) {
  const c = inicio('torre-vidro', semente, dia), { Rn, add } = c;
  const w = 20, h = 96, topo = (x) => h + 4 - (8 * (x + w / 2)) / w;
  brilhoJanelas(c, w * 1.4, h, h * 0.5);
  // pódio
  add(corpo(32, 6, COR.anil, { x: 0, y: 0, raio: 0.15 }));
  const pod = grade({ x: -14, y: 0.8, cols: 6, lins: 1, dx: 4.8, dy: 0, jw: 4.2, jh: 3.8 });
  janelas(c, pod, { pAcesa: dia ? 0.2 : 0.92, luzes: [COR.amarelo], cortina: 0, grupos: 2, peitoril: false, moldura: tons(COR.anil.sombra) });
  add(volume(32.8, 0.5, COR.grafite, { x: 0, y: 6, ancora: [0.5, 0], raio: 0.1, z: 0.01 }));
  c.anim.push(toldo(add, -8, 4.5, 8.4, 0.8, COR.magenta, COR.branco, { passo: 0.42 }));
  // jardim no terraço do pódio: árvores de blobs, guarda-sol e espreguiçadeiras, piscina
  [[-13.4, COR.verde], [13.4, COR.limao], [-11.4, COR.turquesa]].forEach(([x, cc], k) => { add(volume(0.4, 1.4, COR.marrom, { x, y: 6.5, ancora: [0.5, 0], raio: 0.1, z: 0.04 })); add(daPeca(blobs(26, semente + k, cc, { w: 3.0, h: 2.8, rMin: 0.3, rMax: 0.7, x, y: 8.4, z: 0.041 }))); });
  add(volume(5.2, 0.5, COR.turquesa, { x: 8.2, y: 6.5, ancora: [0.5, 0], raio: 0.2, z: 0.04 })); add(retangulo(4.6, 0.12, claro(COR.ciano), { x: 8.2, y: 6.85, grad: 'liso', z: 0.042 }));
  add(circulo(1.1, COR.coral, { x: -6.2, y: 8.6, grad: 'd', z: 0.043 })); add(traco([[-6.2, 6.5], [-6.2, 8.5]], 0.07, COR.grafite, { ponta: 'seca', z: 0.042 }));
  // corpo de vidro: recortado pelo contorno inclinado; degradê diagonal, montantes, linhas de piso, células acesas, reflexos
  const sil = [[-w / 2, 6], [w / 2, 6], [w / 2, topo(w / 2)], [-w / 2, topo(-w / 2)]];
  const mont = [], pisos = [];
  for (let i = 0; i <= 12; i++) { const x = -w / 2 + i * (w / 12) - 0.07; mont.push({ x: Math.min(Math.max(x, -w / 2), w / 2 - 0.14), y: 6, w: 0.14, h: topo(x + 0.07) - 6.2, cor: escuro(cor) }); }
  for (let j = 1; j < 28; j++) { const y = 6 + j * 3.2; if (y < h - 4.6) pisos.push({ x: -w / 2, y, w, h: 0.12, cor: escuro(cor) }); }
  const cel = grade({ x: -w / 2 + 0.2, y: 8, cols: 12, lins: 27, dx: 1.62, dy: 3.2, jw: 1.4, jh: 2.5, pular: (i, j) => 8 + j * 3.2 + 2.5 > h - 4 });
  const luzes = [], frias = [];
  for (const k of cel) { if (Rn.sim(dia ? 0.03 : 0.14)) luzes.push({ ...k, cor: Rn.escolher([COR.amarelo, tons(COR.laranja.luz), tons(COR.ciano.luz)]) }); else if (Rn.sim(0.22)) frias.push({ ...k, cor: tons(cor.luz) }); }
  const lumi = lote(luzes, { forca: 0.35, animavel: true, z: 0.002 });
  const vidro = recortar(poligono(sil, cor, { grad: 'd', forca: 0.8 }), [
    lote(frias, { forca: 0.4, z: 0.001 }), lumi, lote(mont, { forca: 0.1, z: 0.003 }), lote(pisos, { forca: 0.1, z: 0.003 }),
    poligono([[w / 2 - 3.2, 6], [w / 2 + 1, 6], [w / 2 + 1, topo(w / 2) + 2], [w / 2 - 3.2, topo(w / 2 - 3.2) + 2]], tons(cor.sombra), { grad: 'v', forca: 0.3, op: 0.7, z: 0.004 }),
    poligono([[-w / 2, 20], [-w / 2 + 6, 20], [w / 2, 60], [w / 2 - 6, 60]], tons(COR.branco.base), { op: 0.15, grad: 'liso', z: 0.005 }),
    poligono([[-w / 2 + 9, 52], [-w / 2 + 12, 52], [w / 2, 78], [w / 2 - 3, 78]], tons(COR.branco.base), { op: 0.13, grad: 'liso', z: 0.005 }),
  ]);
  add(vidro);
  // brilho do sol que sobe pela fachada (entra e sai suave, com ease)
  const brilhoSol = poligono([[-w / 2, 0], [w / 2, 14], [w / 2, 19], [-w / 2, 5]], tons(COR.branco.base), { op: 0.3, grad: 'liso', z: 0.1 });
  c.raiz.add(brilhoSol);
  c.anim.push((t) => { const u = frac(t / 8); brilhoSol.position.y = 8 + ease.inOut(u) * (h - 34); brilhoSol.material.opacity = 0.3 * Math.sin(Math.PI * Math.pow(u, 0.7)); });
  c.anim.push((t) => { lumi.material.opacity = 0.55 + 0.45 * pulso(t, 6.5, 0.2); });
  // gôndola de limpeza de vidros: cabos de aço e plataforma que sobe e desce com ease
  const gond = grupo('gondola', [
    traco([[0, 0], [0, 30]], 0.06, COR.cinza, { ponta: 'seca' }), traco([[3.2, 0], [3.2, 30]], 0.06, COR.cinza, { ponta: 'seca', z: 0.001 }),
    volume(3.6, 0.55, COR.laranja, { x: 1.6, y: -0.55, ancora: [0.5, 0], raio: 0.1, z: 0.002 }),
    retangulo(3.5, 0.5, escuro(COR.laranja), { x: 1.6, y: -0.3, grad: 'liso', op: 0.6, z: 0.003 }),
    traco([[-0.1, -0.55], [-0.1, 0.5]], 0.07, COR.grafite, { ponta: 'seca', z: 0.003 }), traco([[3.3, -0.55], [3.3, 0.5]], 0.07, COR.grafite, { ponta: 'seca', z: 0.003 }),
  ], { x: -3, y: 50, z: 0.12 });
  c.raiz.add(gond);
  c.anim.push((t) => { const u = frac(t / 14), v = u < 0.5 ? ease.inOut(u * 2) : 1 - ease.inOut((u - 0.5) * 2); gond.position.y = 38 + v * 34; });
  // coroa: flecha com travessas e luz de aeronave; placa do pódio
  add(poligono([[-1.1, topo(-1.1)], [1.1, topo(1.1)], [0.2, topo(0) + 14], [-0.2, topo(0) + 14]], COR.cinza, { grad: 'h', z: 0.1 }));
  c.anim.push(antena(add, 0, topo(0) + 8, 7, { periodo: 1.4, fase: 0.3 }));
  c.anim.push(placa(add, 11.6, 3.2, 1.8, 0.9, COR.tinta, [COR.amarelo, COR.ciano, COR.magenta]));
  return fim(c, { largura: 32, altura: h + 18 });
}

// ===================================================================== 4. arranha-céu escalonado com antena
export function arranhaCeu({ semente = 4, dia = false, cor = COR.magenta } = {}) {
  const c = inicio('arranha-ceu', semente, dia), { add } = c;
  const tiers = [{ w: 26, y: 0, h: 58 }, { w: 19, y: 58, h: 34 }, { w: 12, y: 92, h: 22 }];
  brilhoJanelas(c, 40, 120, 60);
  tiers.forEach((tr, ti) => {
    add(corpo(tr.w, tr.h, cor, { y: tr.y, raio: 0.15 }));
    add(faixasDePiso(tr.w, tr.y, 3.0, Math.floor(tr.h / 3.0) - 1, cor));
    add(volume(2.2, tr.h, claro(cor), { x: 0, y: tr.y, ancora: [0.5, 0], raio: 0.1, z: 0.002 }));
    cornija(tr.w, tr.y + tr.h - 0.5, cor, 0.9).forEach(add);
    const pil = [];
    for (let k = -3; k <= 3; k++) if (k) pil.push({ x: k * (tr.w / 8) - 0.18, y: tr.y + 1.2, w: 0.36, h: tr.h - 2.6, cor: claro(cor) });
    add(lote(pil, { forca: 0.25, z: 0.0015 }));
    const cols = Math.floor((tr.w - 3) / 1.5), lins = Math.floor((tr.h - 3) / 3.0);
    const rects = grade({ x: -tr.w / 2 + 1.6, y: tr.y + 1.6, cols, lins, dx: 1.5, dy: 3.0, jw: 0.85, jh: 2.0, pular: (i) => Math.abs(-tr.w / 2 + 1.6 + i * 1.5 + 0.42) < 1.3 });
    janelas(c, rects, { moldura: tons(cor.sombra), peitoril: false, grupos: 3 });
    // terraço de recuo com guarda-corpo dos dois lados
    if (ti) {
      const gp = [], prev = tiers[ti - 1].w;
      for (let s = -1; s <= 1; s += 2) for (let x = tr.w / 2 + 0.2; x < prev / 2; x += 0.55) gp.push({ x: s * x - 0.035, y: tr.y, w: 0.07, h: 0.9, cor: COR.grafite });
      add(lote(gp, { forca: 0.2, z: 0.003 }));
      add(R(prev / 2 - tr.w / 2, 0.1, claro(COR.cinza), tr.w / 2, tr.y + 0.9, { grad: 'liso', z: 0.003 }));
      add(R(prev / 2 - tr.w / 2, 0.1, claro(COR.cinza), -prev / 2, tr.y + 0.9, { grad: 'liso', z: 0.003 }));
    }
  });
  // remate em pirâmide, mastro com travessas, luzes de aeronave que alternam
  add(poligono([[-6, 114], [6, 114], [1.5, 126], [-1.5, 126]], cor, { grad: 'h', forca: 0.6, z: 0.01 }));
  add(poligono([[-4, 114], [-1, 114], [0, 126], [-1.5, 126]], claro(cor), { grad: 'liso', op: 0.8, z: 0.012 }));
  add(poligono([[-1.5, 126], [1.5, 126], [0.3, 134], [-0.3, 134]], claro(cor), { z: 0.012 }));
  c.anim.push(antena(add, 0, 134, 22, { periodo: 1.3 }));
  [-6.2, 6.2].forEach((x, k) => {
    add(circulo(0.45, COR.vermelho, { x, y: 114.5, grad: 'r', z: 0.02 }));
    const hh = add(daPeca(halo(2.2, COR.vermelho.base, 0.9, { x, y: 114.5, z: 0.021 })));
    c.anim.push((t) => { const p = farol(t, 1.3, 0.5 + k * 0.1); hh.material.opacity = 0.1 + 0.9 * p; hh.scale.setScalar(0.7 + 0.4 * p); });
  });
  add(volume(16, 0.8, COR.grafite, { x: 0, y: 5.5, ancora: [0.5, 0], raio: 0.1, z: 0.02 }));
  c.anim.push(lanterna(add, -9, 4.0), lanterna(add, 9, 4.0));
  // medalhão art déco (discos concêntricos sem letra) e faixas de LED nos recuos, que respiram em fila
  [[0, 49, 5.2], [0, 84, 4.0]].forEach(([mx, my, r], k) => { add(circulo(r, COR.amarelo, { x: mx, y: my, grad: 'd', z: 0.03 })); add(circulo(r * 0.78, COR.roxo, { x: mx, y: my, grad: 'r', z: 0.031 })); add(circulo(r * 0.52, COR.turquesa, { x: mx, y: my, grad: 'd', z: 0.032 })); add(circulo(r * 0.24, COR.branco, { x: mx, y: my, grad: 'r', z: 0.033 })); });
  const leds = [[10, COR.ciano], [38, COR.laranja], [58, COR.amarelo], [92, COR.ciano], [113, COR.laranja]].map(([y, cc], k) => { const m = add(retangulo(tiers[Math.min(2, k < 2 ? 0 : k < 4 ? 1 : 2)].w * 1.02, 0.5, cc, { x: 0, y, ancora: [0.5, 0], grad: 'v', z: 0.034 })); m.material = m.material.clone(); m.material.transparent = true; return m; });
  c.anim.push((t) => leds.forEach((m, k) => { m.material.opacity = 0.55 + 0.45 * pulso(t, 3.4, -k * 0.12, 1.3); m.scale.y = 0.85 + 0.3 * pulso(t, 3.4, -k * 0.12, 1.3); }));
  // faixa de névoa que passa pela cintura do prédio (blobs que deslizam e respiram): é tempo, não o prédio (camada ambiente)
  const nev = marcarCamada(blobs(26, semente + 5, COR.branco, { w: 40, h: 4, rMin: 1.2, rMax: 3.0, op: 0.5, x: 0, y: 66, z: 0.3 }), 'ambiente');
  c.raiz.add(nev);
  c.anim.push((t) => { nev.position.x = 6 * Math.sin(2 * Math.PI * t / 18); nev.material.opacity = 0.34 + 0.16 * Math.sin(2 * Math.PI * t / 9); nev.scale.set(1 + 0.05 * Math.sin(2 * Math.PI * t / 12), 1, 1); });
  return fim(c, { largura: 28, altura: 157 });
}

// ===================================================================== 5. casa
export function casa({ semente = 5, dia = false, cor = COR.areia, telhado = COR.vermelho } = {}) {
  const c = inicio('casa', semente, dia), { add } = c;
  const w = 10, h = 4.2, pico = 7.7;
  brilhoJanelas(c, 16, 12, 3);
  add(corpo(1.1, 3.4, COR.coral, { x: 2.2, y: 5.7, raio: 0.04 }));
  add(volume(1.5, 0.4, COR.coral, { x: 2.2, y: 8.9, ancora: [0.5, 0], raio: 0.05, z: 0.002 }));
  add(corpo(w, h, cor, { raio: 0.08 }));
  const tj = [];
  for (let k = 0; k < 14; k++) tj.push({ x: -w / 2 + k * (w / 14), y: 0, w: w / 14 - 0.05, h: 0.5, cor: tons(mistura(COR.coral.base, cor.base, 0.5)) });
  add(lote(tj, { forca: 0.3, z: 0.002 }));
  // telhado de duas águas: duas metades com telhas em lote, beiral e cumeeira
  const telhaL = [], telhaR = [];
  for (let k = 1; k < 8; k++) { const y = h - 0.1 + k * 0.42, f = (y - (h - 0.1)) / (pico - h + 0.1), xw = (w / 2 + 0.8) * (1 - f); telhaL.push({ x: -xw, y, w: xw, h: 0.07, cor: escuro(telhado) }); telhaR.push({ x: 0, y, w: xw, h: 0.07, cor: escuro(telhado) }); }
  add(recortar(poligono([[-w / 2 - 0.8, h - 0.1], [0, pico], [0, h - 0.1]], telhado, { grad: 'h', forca: 0.5 }), [lote(telhaL, { forca: 0.05, z: 0.001 })]));
  add(recortar(poligono([[0, pico], [w / 2 + 0.8, h - 0.1], [0, h - 0.1]], escuro(telhado), { grad: 'v', forca: 0.4 }), [lote(telhaR, { forca: 0.05, z: 0.001 })]));
  add(poligono([[-w / 2 - 0.8, h - 0.1], [-w / 2 - 0.8, h + 0.2], [0, pico + 0.3], [0, pico]], claro(telhado), { z: 0.003 }));
  add(poligono([[w / 2 + 0.8, h - 0.1], [w / 2 + 0.8, h + 0.2], [0, pico + 0.3], [0, pico]], telhado, { z: 0.003 }));
  // óculo do sótão
  add(circulo(0.82, COR.branco, { x: 0, y: h + 0.95, z: 0.004 }));
  add(circulo(0.62, dia ? VIDRO_DIA : COR.amarelo, { x: 0, y: h + 0.95, grad: 'r', z: 0.005 }));
  add(retangulo(0.08, 1.24, COR.branco, { x: 0, y: h + 0.95, z: 0.006 })); add(retangulo(1.24, 0.08, COR.branco, { x: 0, y: h + 0.95, z: 0.006 }));
  // porta com vidro, degraus, capacho
  degraus(add, 0.6, 3.0, 0.45, 2);
  add(volume(1.6, 2.5, COR.turquesa, { x: 0.5, y: 0.45, ancora: [0.5, 0], raio: 0.06, z: 0.003 }));
  add(retangulo(0.9, 1.1, tons(COR.amarelo.luz), { x: 0.5, y: 1.55, ancora: [0.5, 0], grad: 'v', raio: 0.04, op: dia ? 0.4 : 0.9, z: 0.005 }));
  add(circulo(0.1, COR.amarelo, { x: 1.1, y: 1.6, z: 0.006 }));
  add(retangulo(1.3, 0.06, COR.vermelho, { x: 0.5, y: 0.47, ancora: [0.5, 0], z: 0.005 }));
  // janelas com persianas, caixa de flores e luz que respira
  const lz = [];
  [[-3.4, 1.6], [3.2, 1.6]].forEach(([x, y], k) => {
    add(retangulo(1.95, 1.75, COR.branco, { x, y: y - 0.1, ancora: [0.5, 0], grad: 'v', z: 0.003 }));
    add(retangulo(1.6, 1.4, dia ? VIDRO_DIA : VIDRO_NOITE, { x, y, ancora: [0.5, 0], grad: 'v', z: 0.004 }));
    const luz = add(retangulo(1.6, 1.4, COR.amarelo, { x, y, ancora: [0.5, 0], grad: 'v', z: 0.0045 }));
    luz.material = luz.material.clone(); luz.material.transparent = true; lz.push(luz);
    add(retangulo(0.08, 1.4, COR.branco, { x, y, ancora: [0.5, 0], z: 0.005 })); add(retangulo(1.6, 0.08, COR.branco, { x, y: y + 0.66, ancora: [0.5, 0], z: 0.005 }));
    add(volume(0.5, 1.6, COR.turquesa, { x: x - 1.25, y: y - 0.1, ancora: [0.5, 0], raio: 0.04, z: 0.004 })); add(volume(0.5, 1.6, COR.turquesa, { x: x + 1.25, y: y - 0.1, ancora: [0.5, 0], raio: 0.04, z: 0.004 }));
    jardineira(add, x, y - 0.55, 1.9, { semente: semente + k });
  });
  c.anim.push((t) => lz.forEach((m, k) => { m.material.opacity = dia ? 0.15 : 0.55 + 0.45 * pulso(t, 5 + k * 2.7, k * 0.4, 2.2); }));
  const cerca = [];
  for (let k = 0; k < 10; k++) cerca.push({ x: 5.8 + k * 0.5, y: 0, w: 0.3, h: 1.05, cor: COR.branco });
  add(lote(cerca, { forca: 0.35, z: 0.004 })); add(R(4.8, 0.14, COR.branco, 5.7, 0.55, { z: 0.006 }));
  add(daPeca(blobs(26, semente + 2, COR.verde, { w: 3.0, h: 1.7, rMin: 0.22, rMax: 0.55, x: -6.4, y: 0.95, z: 0.006 }))); // moita florida do quintal: da casa
  add(daPeca(pontos(10, semente + 8, [COR.magenta, COR.amarelo, COR.branco], { w: 2.8, h: 1.4, rMin: 0.07, rMax: 0.12, x: -6.4, y: 0.95, z: 0.007 })));
  add(Rb(0.14, 1.1, COR.grafite, -4.6, 0, { z: 0.004 })); add(volume(0.6, 0.38, COR.azul, { x: -4.6, y: 1.1, ancora: [0.5, 0], raio: 0.12, z: 0.006 }));
  c.anim.push(lanterna(add, -1.4, 2.2));
  c.anim.push(bandeirinhas(add, -5.2, 5.2, 4.4, { barriga: 0.5, z: 0.03 }));
  paineisSolares(add, 3.8, h + 1.5, 2.4, 33);
  const f = fumaca({ x: 2.2, y: 9.2, altura: 10, n: 6, raio: 0.65, vento: 1.4, periodo: 6, cor: COR.cinza, z: 0.4, semente });
  c.raiz.add(f.raiz); c.anim.push(f.animar);
  enquadre(c.raiz, -8.5, 0, 8.5, 20.5);
  return fim(c, { largura: 16, altura: 19 });
}

export const PREDIOS_A = { residencial, comercial, torre: torreVidro, arranha: arranhaCeu, casa };
