// Foguete e nave exploradora da família `espaco` (v2). Escala: 1 unidade = 1 metro. A nave olha para +x; o foguete sobe (origem na base,
// centrado, em y = 0). Genéricos e originais: sem marca, agência, bandeira ou insígnia.
// Receitas usadas: volume em 3 tons recortado (corpoVolume), vidro com reflexo recortado, listras de alerta, rebites em pontilhado,
// halos das luzes, chama em camadas, fumaça em blobs de 3 tons, sombra de chão, bruma nas nuvens, câmera que nunca para.
// CAMADAS (kit/camadas.js): céu, nuvens e planeta ao fundo = fundo; estrelas que passam e poeira = ambiente; chão, mesa, fosso, calor,
// sombra e fumaça do lançamento = chao; torre, braço, holofotes e vapor = contexto; foguete e nave (com chamas, luzes e rastro) = daPeca;
// moitas, bokeh e estrelas que passam na frente da nave = frente.
import { COR, tons, mistura, FUNDO } from '../kit/cor.js';
import { circulo, elipse, retangulo, poligono, caminho, traco, grupo, pivo, halo, rad } from '../kit/forma.js';
import { recortar, brilho, arco, listras, pontos, nuvem, estrela4, haloEmAneis, sombraDeChao, bruma } from '../kit/detalhe.js';
import { aleatorio } from '../kit/aleatorio.js';
import { ease, ciclo, entre } from '../kit/anim.js';
import { cenaEmCamadas } from '../kit/paralaxe.js';
import { marcarCamada, daPeca } from '../kit/camadas.js'; // separa o cenário da peça
import { TAU, lim, suave, mod, T, luzDe, sobraDe, senP, pulso, soltar, opacidade, ceuEstrelado, camLoop } from './espaco_base.js';

export const camada = (nome, raiz, d) => { raiz.scale.z = 0.2; return { nome, raiz, d }; };

// ---------------------------------------------------------------- peças que as naves compartilham
// Peça com volume de 3 tons e extras recortados: base escura, faixa de sombra do lado oposto à luz, fio de luz na borda iluminada.
// `base` é uma malha (retangulo ou poligono) já na posição; w, h, cx, cy são a caixa dela.
export function corpoVolume(base, w, h, cor, extras = [], { cx = 0, cy = 0, lado = 1 } = {}) {
  const t = tons(cor);
  const filhos = [
    retangulo(w * 0.62, h * 1.3, tons(t.sombra), { x: cx + lado * w * 0.38, y: cy, op: 0.85, z: 0.001 }),
    retangulo(w * 0.1, h * 1.3, tons(t.luz), { x: cx - lado * (w / 2 - w * 0.1), y: cy, op: 0.9, z: 0.002 }),
    retangulo(w * 0.03, h * 1.3, T(COR.branco.base), { x: cx - lado * (w / 2 - w * 0.03), y: cy, op: 0.45, z: 0.003 }),
    ...extras,
  ];
  return recortar(base, filhos);
}
// Janela redonda: aro, vidro com reflexo diagonal recortado e brilho
export function vigia(r, x, y, z = 0.01, cor = COR.ciano) {
  const vidro = recortar(circulo(r, cor, { grad: 'd', forca: 0.7 }), [listras(r * 2, r * 2, 28, r * 0.16, r * 0.5, T(COR.branco.base), { op: 0.4, z: 0.001 }), arco(r * 0.7, r * 0.9, 120, 200, luzDe(cor), { op: 0.8, z: 0.002 })]);
  vidro.position.z = 0.003;
  return grupo('vigia', [circulo(r * 1.28, COR.cinza, { grad: 'd', forca: 0.6 }), circulo(r * 1.12, tons(COR.grafite.base), { z: 0.001, grad: 'liso' }), vidro, brilho(r * 0.28, { x: -r * 0.35, y: r * 0.38 })], { x, y, z });
}
// Chama em 5 camadas (gota apontando para baixo; origem no bocal). Escale em animar.
export function chamaBaixo(w, L, o = {}) {
  const gota = (ww, LL, cor, op, z) => caminho([['m', -ww, 0], ['c', -ww, -LL * 0.5, -ww * 0.3, -LL * 0.85, 0, -LL], ['c', ww * 0.3, -LL * 0.85, ww, -LL * 0.5, ww, 0], ['z']], cor, { grad: 'v', forca: 0.4, op, z });
  const g = grupo('chama', [halo(L * 0.45, COR.laranja.base, 0.55, { y: -L * 0.3, z: -0.01 }), gota(w, L, T(COR.vermelho.base), 0.8, 0), gota(w * 0.78, L * 0.84, T(COR.laranja.base), 0.95, 0.001), gota(w * 0.54, L * 0.64, T(COR.amarelo.base), 1, 0.002), gota(w * 0.3, L * 0.42, luzDe(COR.amarelo), 1, 0.003), gota(w * 0.14, L * 0.24, T(COR.branco.base), 1, 0.004)]);
  return grupo('chama-g', [g], o);
}
export function chamaTras(w, L, o = {}) {
  const g = chamaBaixo(w, L);
  g.rotation.z = rad(-90); // a chama de baixo (ponta em -y) girada -90° aponta para -x, para trás do motor (com +90° ela entrava no casco)
  return grupo('chama-h', [g], o);
}
// Luz de posição: núcleo e halo; pisca com brilho (opacidade)
export function luzNav(cor, x, y, z = 0.1) {
  return grupo('luz-nav', [soltar(halo(0.9, cor.base, 0.9)), soltar(circulo(0.16, tons(cor.luz), { grad: 'r' }))], { x, y, z });
}
export const piscaLuz = (g, t, P, k, fase) => { const v = 0.15 + 0.85 * pulso(t, P, k, fase); opacidade(g, v); g.scale.setScalar(0.7 + 0.5 * v); };
// Painéis e rebites: linhas finas e pontilhado dentro de uma caixa recortada
export const linhasPainel = (w, ys, cor, z = 0.01) => ys.map((y, i) => retangulo(w, 0.11, tons(cor.sombra), { y, z: z + i * 0.0005, op: 0.7, grad: 'liso' }));
export const rebites = (w, h, semente, z = 0.02, y = 0) => pontos(Math.round(w * h * 0.9), semente, [tons(COR.cinza.luz).base, tons(COR.branco.base).base], { w: w * 0.9, h: h * 0.96, rMin: 0.025, rMax: 0.05, op: 0.6, y, z });

// Planeta ao fundo (só um arco aparece embaixo), com atmosfera em anéis e nuvens, para as cenas em órbita
export function planetaDeFundo(cor, semente, { r = 30, y = -33, aura = COR.azul } = {}) {
  const g = grupo('planeta-fundo', [], { y });
  const corpo = grupo('corpo', [circulo(r, tons(cor.sombra), { grad: 'liso' }), circulo(r * 0.99, cor, { x: -r * 0.06, y: r * 0.05, grad: 'r', forca: 0.5, z: 0.001 })]);
  g.add(...[1.13, 1.075, 1.035].map((k, i) => circulo(r * k, T(aura.base), { grad: 'liso', op: 0.12, z: -0.1 - i * 0.001 })), corpo);
  [[0.92, 14], [0.84, 10], [0.76, 12]].forEach(([rr, n], i) => g.add(nuvem(n * 4, 3 + i, COR.branco, { w: r * 1.7, h: r * 0.1, rMin: r * 0.006, rMax: r * 0.016, op: 0.38, y: r * rr, z: 0.01 + i * 0.001 })));
  g.add(arco(r * 0.985, r * 1.0, 60, 120, luzDe(aura), { op: 0.9, z: 0.02 }));
  return g;
}

// ============================================================ foguete
const FOGUETES = {
  classico: { corpo: COR.branco, bico: COR.coral, faixa: COR.anil, aleta: COR.vermelho, r: 2.2, boosters: false },
  boosters: { corpo: COR.branco, bico: COR.amarelo, faixa: COR.turquesa, aleta: COR.laranja, r: 1.9, boosters: true },
  gordo: { corpo: COR.laranja, bico: COR.vermelho, faixa: COR.amarelo, aleta: COR.vermelho, r: 3.2, boosters: false },
};

function foguetePeca(tipo, semente) {
  const C = FOGUETES[tipo] || FOGUETES.classico, r = C.r;
  const raiz = grupo('foguete');
  const chamas = [];
  const secao = (y0, h, cor, w, e) => corpoVolume(retangulo(w, h, tons(cor.sombra), { y: y0, ancora: [0.5, 0] }), w, h, cor, e, { cx: 0, cy: y0 + h / 2 });
  const aleta = (s, tom) => corpoVolume(poligono([[s * (r - 0.1), 11], [s * (r + 3.6), 1.2], [s * (r + 3.6), -0.5], [s * (r - 0.1), 2.8]], tom, { grad: 'h' }), 4, 12, tom, [retangulo(0.12, 11, luzDe(C.aleta), { x: s * (r + 3.5), y: 0.4, ancora: [0.5, 0], op: 0.8, z: 0.01 })], { cx: s * (r + 1.7), cy: 5.4 });
  const bocal = grupo('bocal', [poligono([[-1.5, 0], [1.5, 0], [1.1, 2.9], [-1.1, 2.9]], COR.grafite, { grad: 'h' }), poligono([[-1.5, 0], [-0.4, 0], [-0.3, 2.9], [-1.1, 2.9]], luzDe(COR.grafite), { z: 0.001, op: 0.6, grad: 'liso' }), retangulo(3.1, 0.2, COR.cinza, { y: 1.9, z: 0.002, grad: 'liso' }), retangulo(2.5, 0.16, tons(COR.grafite.sombra), { y: 0.7, z: 0.002, grad: 'liso' })], { z: -0.02 });
  const aletaL = aleta(-1, tons(mistura(C.aleta.base, tons(COR.tinta.base).base, 0.35)));
  aletaL.position.z = -0.02;
  raiz.add(aletaL, bocal);
  if (C.boosters) {
    [-1, 1].forEach((s) => {
      const bw = 1.9, bx = s * (r + bw / 2 - 0.05);
      const cone = poligono([...Array.from({ length: 13 }, (_, i) => { const u = i / 12; return [bx - (bw / 2) * Math.pow(1 - u * u, 0.8), 17.2 + 4 * u]; }), ...Array.from({ length: 13 }, (_, i) => { const u = 1 - i / 12; return [bx + (bw / 2) * Math.pow(1 - u * u, 0.8), 17.2 + 4 * u]; })], COR.vermelho, { grad: 'h' });
      const g = grupo('booster', [corpoVolume(retangulo(bw, 15, tons(COR.laranja.sombra), { x: bx, y: 2.2, ancora: [0.5, 0] }), bw, 15, COR.laranja, [retangulo(bw, 0.7, T(COR.branco.base), { x: bx, y: 10, ancora: [0.5, 0], z: 0.01, op: 0.9 }), retangulo(bw, 0.2, tons(COR.laranja.sombra), { x: bx, y: 6, ancora: [0.5, 0], z: 0.01, op: 0.7 })], { cx: bx, cy: 9.7 }), corpoVolume(cone, bw, 4, COR.vermelho, [], { cx: bx, cy: 19 }), poligono([[bx - 0.8, 0], [bx + 0.8, 0], [bx + 0.6, 2.2], [bx - 0.6, 2.2]], COR.grafite, { grad: 'h', z: -0.01 })], { z: s > 0 ? 0.05 : -0.05 });
      raiz.add(g);
      const f = chamaBaixo(0.55, 5, { x: bx, y: 0.1, z: -0.1 }); raiz.add(f); chamas.push({ f, esc: 0.6 });
    });
  }
  const e1 = [...linhasPainel(2 * r, [5, 9.6], C.corpo), retangulo(2 * r, 1.1, C.faixa, { y: 7.1, z: 0.012, grad: 'liso', op: 0.95 }), retangulo(2 * r, 0.3, tons(C.faixa.luz), { y: 6.4, z: 0.013, grad: 'liso' }), rebites(2 * r, 9.5, semente, 0.03, 7.4)];
  const w1 = secao(2.4, 10, C.corpo, 2 * r, e1);
  const alerta = recortar(retangulo(2 * r, 1.2, COR.grafite, { y: 12.4, ancora: [0.5, 0], z: 0.01 }), [listras(2 * r, 1.2, -45, 0.4, 0.4, T(COR.amarelo.base), { y: 13, z: 0.011 })]);
  const e2 = [...linhasPainel(2 * r, [17.5], C.corpo), rebites(2 * r, 7.5, semente + 1, 0.03, 17.4)];
  const w2 = secao(13.6, 7.6, C.corpo, 2 * r, e2);
  const prof = (u) => r * Math.pow(1 - u * u, 0.8);
  const bicoPts = [...Array.from({ length: 21 }, (_, i) => { const u = i / 20; return [-prof(u), 21.2 + 8.2 * u]; }), ...Array.from({ length: 21 }, (_, i) => { const u = 1 - i / 20; return [prof(u), 21.2 + 8.2 * u]; })];
  const nariz = corpoVolume(poligono(bicoPts, C.bico, { grad: 'h' }), 2 * r, 8.2, C.bico, [retangulo(2 * r, 0.5, tons(C.bico.sombra), { y: 22.4, z: 0.01, op: 0.6 }), retangulo(2 * r, 0.2, luzDe(C.bico), { y: 24, z: 0.011, op: 0.7 })], { cx: 0, cy: 25.3 });
  raiz.add(w1, alerta, w2, nariz);
  const ponta = grupo('ponta', [circulo(0.42, tons(COR.grafite.base), { y: 29.2, grad: 'd' }), circulo(0.1, luzDe(COR.vermelho), { y: 29.3, x: -0.12, z: 0.001, grad: 'liso' })], { z: 0.03 });
  const aletaR = aleta(1, tons(C.aleta.base));
  aletaR.position.z = 0.06;
  raiz.add(vigia(r * 0.5, 0, 17.2, 0.04), vigia(r * 0.36, 0, 14.3, 0.04), vigia(r * 0.36, 0, 9.2, 0.04), ponta, aletaR);
  const f0 = chamaBaixo(r * 0.7, tipo === 'gordo' ? 11 : 9.5, { y: 0.1, z: -0.1 });
  raiz.add(f0); chamas.push({ f: f0, esc: 1 });
  raiz.userData = { chamas };
  return raiz;
}

export function foguete({ tipo = 'classico', semente = 1 } = {}) {
  const P = 14;
  const nave = daPeca(foguetePeca(tipo, semente)), chamas = nave.userData.chamas; // marca depois: foguetePeca troca o userData
  const fase = (t) => ciclo(t, P) * P;
  const altF = (f) => (f < 3 ? 0 : 0.575 * Math.pow(f - 3, 2));
  const alt = (t) => altF(fase(t));
  const camY = (t) => { const f = fase(t); return f < 11 ? 0.58 * altF(f) : 0.58 * altF(11) * (1 - ease.inOut(lim((f - 11) / 2.6))); };
  // d = 40: o céu em degradê (do violeta profundo ao alvorecer) e estrelas
  const ceu = grupo('ceu', [retangulo(240, 200, T(FUNDO.violeta), { y: 20, grad: 'v', forca: 0.9, z: -0.2 }), retangulo(240, 70, COR.coral, { y: -22, grad: 'v', forca: 0.6, op: 0.55, z: -0.19 }), retangulo(240, 26, COR.laranja, { y: -22, grad: 'v', forca: 0.5, op: 0.45, z: -0.18 }), halo(40, COR.laranja.base, 0.55, { x: -20, y: -8, z: -0.17 })]);
  const estrelas = ceuEstrelado(semente, { w: 150, h: 110, periodo: P, brilhos: 5, cores: [COR.branco, COR.ciano, COR.rosa], escala: 4, bokeh: 0, z: 0, n: 1.6 });
  const ceuG = marcarCamada(grupo('c', [ceu, estrelas.raiz]), 'fundo'); // degradê, brilho do alvorecer e estrelas
  // nuvens longe (claras e menos saturadas: bruma) e perto
  const nuvLonge = marcarCamada(grupo('nuvens-longe', [nuvem(60, semente + 1, T(bruma(COR.rosa.base, 0.55)), { w: 90, h: 10, rMin: 1.6, rMax: 3.8, op: 0.8, y: 8 }), nuvem(50, semente + 2, T(bruma(COR.roxo.base, 0.6)), { w: 80, h: 8, rMin: 1.4, rMax: 3.2, op: 0.7, x: 14, y: 22, z: 0.01 })]), 'fundo');
  const nuvPerto = marcarCamada(grupo('nuvens-perto', [nuvem(44, semente + 3, COR.rosa, { w: 40, h: 5, rMin: 1.0, rMax: 2.6, op: 0.9, x: -16, y: 3 }), nuvem(36, semente + 4, COR.laranja, { w: 36, h: 4, rMin: 0.9, rMax: 2.2, op: 0.85, x: 18, y: 9, z: 0.01 })]), 'fundo');
  // d = 0: chão em 3 tons com pedrinhas, rampa, torre com braço que se afasta, vapor, holofotes e fumaça
  const base = grupo('base');
  const chao = corpoVolume(retangulo(120, 9, tons(COR.marrom.sombra), { y: -4, ancora: [0.5, 1] }), 120, 9, COR.marrom, [retangulo(120, 1.2, tons(COR.marrom.luz), { y: -4.6, ancora: [0.5, 1], z: 0.01, op: 0.8 }), pontos(80, semente + 5, [tons(COR.marrom.luz).base, tons(COR.marrom.sombra).base, COR.areia.base], { w: 118, h: 8, rMin: 0.12, rMax: 0.4, op: 0.9, y: -8.5, z: 0.02 })], { cx: 0, cy: -8.5 });
  chao.position.z = -0.4;
  const pernas = [-4.4, 4.4].map((x) => corpoVolume(retangulo(1.1, 4.4, tons(COR.grafite.sombra), { x, y: -0.2, ancora: [0.5, 1] }), 1.1, 4.4, COR.grafite, [], { cx: x, cy: -2.4 }));
  const mesa = grupo('mesa', [corpoVolume(retangulo(12, 1.2, tons(COR.cinza.sombra), { y: -0.2, ancora: [0.5, 1] }), 12, 1.2, COR.cinza, [retangulo(12, 0.14, luzDe(COR.cinza), { y: -0.35, z: 0.01 })], { cy: -0.8 }), ...pernas], { z: 0.12 });
  const fosso = retangulo(7, 4.6, tons(COR.tinta.base), { y: -4, ancora: [0.5, 1], z: -0.3 });
  const torre = grupo('torre', [], { z: -0.3 });
  [-13, -10.4].forEach((x) => torre.add(corpoVolume(retangulo(0.8, 36, tons(COR.cinza.sombra), { x, y: -4, ancora: [0.5, 0] }), 0.8, 36, COR.cinza, [], { cx: x, cy: 14 })));
  for (let y = -4; y < 30; y += 4.2) torre.add(traco([[-13, y], [-10.4, y + 2.1], [-13, y + 4.2]], 0.24, COR.grafite, { z: 0.002 }), retangulo(2.8, 0.2, COR.cinza, { x: -11.7, y, z: 0.003, grad: 'liso' }));
  torre.add(poligono([[-13.6, 32], [-9.8, 32], [-11.7, 35.4]], COR.vermelho, { z: 0.004, grad: 'v' }), halo(1.6, COR.vermelho.base, 0.9, { x: -11.7, y: 35.8, z: 0.01 }));
  const braco = pivo(-10.4, 22, [corpoVolume(retangulo(8.8, 1.1, tons(COR.laranja.sombra), { ancora: [0, 0.5] }), 8.8, 1.1, COR.laranja, [listras(8.8, 1.1, -45, 0.3, 0.3, T(COR.grafite.base), { x: 4, op: 0.8, z: 0.01 })], { cx: 4.4 }), retangulo(1, 2, COR.grafite, { x: 8.4, z: 0.01 })], { z: -0.25 });
  const lamp = [-16, 16].map((x) => grupo('holofote', [halo(6, COR.amarelo.base, 0.5, { z: -0.01 }), retangulo(0.3, 4, COR.cinza, { y: 2, ancora: [0.5, 1], z: 0.01 }), circulo(0.4, luzDe(COR.amarelo), { y: 0, z: 0.02, grad: 'r' })], { x, y: 4.5, z: -0.2 }));
  const calor = halo(10, COR.laranja.base, 0.9, { y: -4, z: 0.15 });
  const vapor = grupo('vapor', [nuvem(20, semente + 6, COR.branco, { w: 1.6, h: 3, rMin: 0.2, rMax: 0.45, op: 0.8, x: -9.4, y: 8 })], { z: 0.1 });
  const sombra = sombraDeChao(9, 0.35, { y: -4, z: -0.3 });
  const fumos = [-1, 1].map((s, i) => ({ g: soltar(grupo('fumaca', [nuvem(60, semente + 7 + i, COR.branco, { w: 12, h: 5, rMin: 0.5, rMax: 1.5, op: 0.95 }), nuvem(36, semente + 9 + i, tons(COR.roxo.sombra), { w: 12, h: 4, rMin: 0.4, rMax: 1.2, op: 0.3, y: -0.8, x: 0.3, z: -0.001 })], { z: 0.2 })), s }));
  // onde o foguete pisa (chão, fosso, mesa, sombra, calor e fumaça do lançamento) = chao; torre, braço, holofotes e vapor = contexto
  [chao, fosso, mesa, sombra, calor, ...fumos.map((f) => f.g)].forEach((o) => marcarCamada(o, 'chao'));
  [torre, braco, ...lamp, vapor].forEach((o) => marcarCamada(o, 'contexto'));
  base.add(chao, fosso, torre, braco, mesa, ...lamp, vapor, sombra, calor, ...fumos.map((f) => f.g), nave);
  const frente = marcarCamada(grupo('frente', [nuvem(60, semente + 12, COR.verde, { w: 50, h: 5, rMin: 0.6, rMax: 1.6, op: 1, x: -28, y: -10 }), nuvem(50, semente + 13, COR.turquesa, { w: 44, h: 4, rMin: 0.5, rMax: 1.4, op: 1, x: 30, y: -10.4 }), pontos(14, semente + 14, [COR.amarelo.luz, COR.branco.base], { w: 40, h: 40, rMin: 0.1, rMax: 0.3, op: 0.5, y: 12, z: 0.01 })]), 'frente');
  const camera = (t) => { const c = camLoop(P, { ax: 0.5, ay: 0.2, az: 0.03, roll: 0.25 })(t); return { x: c.x, y: camY(t) + c.y, zoom: c.zoom, roll: c.roll }; };
  const cena = cenaEmCamadas({ camadas: [camada('ceu', ceuG, 40), camada('nuvens-longe', nuvLonge, 12), camada('nuvens-perto', nuvPerto, 4), camada('base', base, 0), camada('frente', frente, -0.9)], camera });
  const baseAn = cena.animar;
  cena.animar = (t) => {
    baseAn(t);
    estrelas.animar(t);
    const f = fase(t), a = alt(t), empuxo = f < 1.6 ? 0.1 + 0.05 * senP(t, P, 6) : 0.14 + 0.86 * suave(1.6, 4.4, f);
    const treme = f > 1.6 && f < 3.4 ? 0.07 * Math.sin(TAU * 26 * f) * suave(1.6, 3, f) : 0;
    nave.position.set(treme, a, 0); nave.visible = f < 12.4;
    chamas.forEach((c, i) => { const p = 1 + 0.12 * Math.sin(TAU * 11 * t + i) + 0.07 * Math.sin(TAU * 19 * t + 1 + i * 2); c.f.scale.set((0.85 + 0.15 * p) * c.esc, empuxo * p * c.esc, 1); c.f.visible = f < 12.4; });
    braco.rotation.z = rad(42 * ease.inOut(entre(f, 2.6, 4.2, ease.linear)));
    calor.scale.setScalar(0.3 + 0.7 * empuxo * (a > 14 ? Math.max(0.01, 1 - (a - 14) / 20) : 1));
    fumos.forEach((m, i) => { const u = lim((f - 1.7) / 7.5), e = ease.out(u); m.g.visible = f > 1.7 && f < 12; m.g.scale.set(0.25 + 2.6 * e, 0.5 + 0.9 * e, 1); m.g.position.set(m.s * (3.5 + 11 * e), -3.2 + 2.6 * e + i * 0.15, 0.2); opacidade(m.g, 1 - suave(0.6, 1, u)); });
    vapor.position.y = 1.5 * ciclo(t, P / 7); vapor.scale.set(1 + 0.2 * senP(t, P, 3), 1 + 0.4 * ciclo(t, P / 7), 1);
    lamp.forEach((l, i) => { l.children[0].scale.setScalar(0.9 + 0.12 * senP(t, P, 2, i * 2)); });
    nuvLonge.position.x = 2.4 * senP(t, P, 1, 0.4); nuvPerto.position.x = -3.4 * senP(t, P, 1, 1.4);
  };
  cena.animar(0);
  return cena;
}

// ============================================================ nave exploradora
const NAVES = {
  sonda: { casco: COR.azul, asa: COR.laranja, cabine: COR.ciano, luz: COR.amarelo },
  cargueira: { casco: COR.magenta, asa: COR.amarelo, cabine: COR.turquesa, luz: COR.limao },
  veloz: { casco: COR.turquesa, asa: COR.laranja, cabine: COR.amarelo, luz: COR.rosa },
};

function navePeca(tipo, semente) {
  const C = NAVES[tipo] || NAVES.sonda, raiz = grupo('nave'), chamas = [], luzes = [], asas = [];
  const motor = (x, y, w, L, comp = 2.6, alt = 1.3) => {
    const m = corpoVolume(retangulo(comp, alt, tons(COR.grafite.sombra), { x, y, raio: alt * 0.35 }), comp, alt, COR.grafite, [retangulo(comp * 0.16, alt, luzDe(COR.laranja), { x: x - comp * 0.42, y, z: 0.01, op: 0.9 }), retangulo(comp * 0.1, alt, tons(COR.cinza.base), { x: x + comp * 0.1, y, z: 0.011, op: 0.8 })], { cx: x, cy: y });
    m.position.z = -0.03;
    raiz.add(m, grupo('anel-motor', [circulo(alt * 0.34, tons(COR.laranja.base), { x: x - comp / 2, y, grad: 'r' }), circulo(alt * 0.2, T(COR.branco.base), { x: x - comp / 2, y, z: 0.001, grad: 'liso', op: 0.9 })], { z: -0.02 }));
    const f = chamaTras(w, L, { x: x - comp / 2, y, z: -0.04 }); raiz.add(f); chamas.push(f);
  };
  const luz = (cor, x, y) => { const l = luzNav(cor, x, y); raiz.add(l); luzes.push(l); };
  const casco = (cmds, w, h, cx, cy, extras) => corpoVolume(caminho(cmds, tons(C.casco.sombra), { grad: 'liso' }), w, h, C.casco, extras, { cx, cy });
  const sob = (o, z) => { o.position.z = z; return o; };
  let dish = null;
  if (tipo === 'sonda') {
    const asaT = pivo(-3.2, 1.3, [corpoVolume(poligono([[0, 0], [-3.2, 3.5], [-4.4, 3.5], [-2.6, -0.2]], C.asa, { grad: 'h' }), 4.4, 3.5, C.asa, [retangulo(0.16, 3.4, luzDe(C.asa), { x: -4.2, y: 1.7, op: 0.8, z: 0.01 })], { cx: -2.2, cy: 1.7 })], { z: -0.05 });
    const asaB = pivo(-3.2, -1.5, [corpoVolume(poligono([[0, 0], [-2.8, -2.9], [-4, -2.9], [-2.2, 0.3]], C.asa, { grad: 'h' }), 4, 2.9, C.asa, [], { cx: -2, cy: -1.5 })], { z: -0.05 });
    raiz.add(asaT, asaB); asas.push(asaT, asaB);
    raiz.add(casco([['m', -6.6, 0.9], ['c', -4.5, 2.5, 1.5, 2.6, 5.2, 1.3], ['c', 6.6, 0.8, 7.4, 0.2, 7.2, -0.2], ['c', 6.6, -1.2, 4.5, -1.9, 1.5, -2.0], ['c', -2.5, -2.1, -5.5, -1.7, -6.6, -0.9], ['z']], 14, 4.4, 0, 0, [retangulo(13, 0.5, tons(C.casco.luz), { y: 0.9, z: 0.01, op: 0.5 }), retangulo(13, 0.22, T(COR.branco.base), { y: -0.55, z: 0.011, op: 0.6 }), ...[-4.4, -1.4, 2].map((x) => retangulo(0.1, 4, tons(C.casco.sombra), { x, z: 0.012, op: 0.5 })), rebites(12, 3, semente, 0.03)]));
    raiz.add(recortar(elipse(1.8, 1.25, C.cabine, { x: 3.1, y: 1.2, grad: 'r', forca: 0.7, z: 0.02 }), [listras(4, 4, 28, 0.2, 0.5, T(COR.branco.base), { x: 3, y: 1.2, op: 0.4, z: 0.021 }), arco(1.2, 1.7, 110, 190, luzDe(C.cabine), { x: 3.1, y: 1.2, op: 0.8, z: 0.022 })]), sob(brilho(0.55, { x: 2.5, y: 1.7 }), 0.03));
    [-3.5, -1.8, -0.1].forEach((x, i) => raiz.add(vigia(0.34, x, 0.1, 0.025, i === 1 ? C.luz : COR.ciano)));
    raiz.add(retangulo(0.18, 1.2, COR.grafite, { x: -1.4, y: 2.5, ancora: [0.5, 0], z: -0.01 }));
    dish = grupo('prato', [elipse(1.1, 0.34, COR.branco, { grad: 'h' }), elipse(0.8, 0.22, tons(COR.cinza.sombra), { z: 0.001, grad: 'liso' }), circulo(0.1, COR.vermelho, { z: 0.002, grad: 'liso' })], { x: -1.4, y: 3.8, z: 0.02 }); raiz.add(dish);
    motor(-6.6, 0.7, 0.6, 5.2); motor(-6.2, -0.8, 0.6, 4.6);
    luz(COR.vermelho, -7.5, 4.8); luz(COR.verde, -7.1, -4.4);
  } else if (tipo === 'cargueira') {
    raiz.add(sob(corpoVolume(retangulo(3.6, 2.6, tons(COR.grafite.sombra), { x: -2, y: -2.7, raio: 0.3 }), 3.6, 2.6, COR.grafite, [], { cx: -2, cy: -2.7 }), -0.05));
    raiz.add(corpoVolume(retangulo(13, 4.4, tons(C.casco.sombra), { raio: 1.6 }), 13, 4.4, C.casco, [retangulo(13, 1.2, tons(C.casco.sombra), { y: -1.5, z: 0.01, op: 0.6 }), retangulo(13, 0.16, T(COR.branco.base), { y: 0.4, z: 0.011, op: 0.7 }), ...[-4.5, -1.5, 1.5].map((x) => retangulo(0.1, 4.4, tons(C.casco.sombra), { x, z: 0.012, op: 0.5 })), rebites(12, 4, semente + 1, 0.03), recortar(retangulo(2.4, 0.8, COR.grafite, { x: -5, y: 1.4, z: 0.02 }), [listras(2.4, 0.8, -45, 0.2, 0.2, T(COR.amarelo.base), { x: -5, y: 1.4, z: 0.021 })])], { cx: 0, cy: 0 }));
    [-4, -0.6, 2.8].forEach((x, i) => raiz.add(sob(corpoVolume(retangulo(2.8, 2, tons((i === 1 ? C.asa : COR.cinza).sombra), { x, y: 3.1, raio: 0.35 }), 2.8, 2, i === 1 ? C.asa : COR.cinza, [retangulo(2.8, 0.14, tons(COR.grafite.base), { x, y: 3.1, z: 0.01, op: 0.6 })], { cx: x, cy: 3.1 }), -0.01)));
    raiz.add(recortar(caminho([['m', 4.4, 0.7], ['c', 4.4, 2.5, 7.2, 2.5, 7.4, 0.7], ['z']], C.cabine, { grad: 'r', z: 0.02 }), [listras(4, 4, 28, 0.18, 0.5, T(COR.branco.base), { x: 6, y: 1.4, op: 0.4, z: 0.021 })]), retangulo(6, 0.22, COR.branco, { x: -2, y: 0.4, z: 0.025, grad: 'liso', op: 0.5 }));
    [-5.2, -3.6, -2, -0.4].forEach((x) => raiz.add(vigia(0.3, x, -0.4, 0.025, C.luz)));
    raiz.add(retangulo(0.4, 2.2, COR.cinza, { x: 2.4, y: -2.6, ancora: [0.5, 1], raio: 0.15, z: -0.06 }), retangulo(1.6, 0.4, COR.grafite, { x: 2.4, y: -4.9, z: -0.06 })); // a perna desce do casco até o pé (ancorada em cima)
    dish = grupo('prato', [elipse(0.9, 0.3, COR.branco, { grad: 'h' }), circulo(0.09, COR.vermelho, { z: 0.002, grad: 'liso' })], { x: 5.6, y: 2.6, z: 0.03 }); raiz.add(dish);
    motor(-6.4, 1.1, 0.8, 5.6, 2.8, 1.5); motor(-6.4, -1.1, 0.8, 5, 2.8, 1.5);
    luz(COR.vermelho, 6.2, 2.8); luz(COR.verde, -6, 3.4);
  } else {
    const asaT = pivo(-1, 0.6, [corpoVolume(poligono([[0, 0], [-5.6, 5.8], [-7.2, 5.8], [-5.2, -0.2]], C.asa, { grad: 'h' }), 7.2, 5.8, C.asa, [retangulo(0.18, 5.6, luzDe(C.asa), { x: -7, y: 2.9, op: 0.85, z: 0.01 }), recortar(poligono([[-1.5, 0.4], [-5.6, 5.2], [-6, 5.2], [-2, 0.2]], COR.grafite, { z: 0.011 }), [listras(6, 6, 0, 0.3, 0.3, T(COR.amarelo.base), { x: -4, y: 2.8, op: 0.8, z: 0.012 })])], { cx: -3.6, cy: 2.9 })], { z: -0.05 });
    const asaB = pivo(-1, -0.6, [corpoVolume(poligono([[0, 0], [-5.4, -5.2], [-7, -5.2], [-5, 0.2]], C.asa, { grad: 'h' }), 7, 5.2, C.asa, [], { cx: -3.5, cy: -2.6 })], { z: -0.05 });
    raiz.add(asaT, asaB); asas.push(asaT, asaB);
    raiz.add(casco([['m', -8.4, 0.9], ['c', -4, 1.6, 2, 1.3, 9.6, 0.1], ['c', 2, -0.9, -4, -1.2, -8.4, -0.9], ['z']], 18, 2.4, 0.6, 0, [retangulo(18, 0.4, tons(C.casco.luz), { y: 0.5, z: 0.01, op: 0.5 }), retangulo(14, 0.14, T(COR.branco.base), { x: -2, y: -0.3, z: 0.011, op: 0.6 }), rebites(16, 2, semente + 2, 0.03), retangulo(6, 0.7, C.asa, { x: -3.4, y: 0.1, z: 0.012, op: 0.95 })]));
    raiz.add(recortar(elipse(1.9, 0.75, C.cabine, { x: 2.6, y: 0.78, grad: 'r', forca: 0.7, z: 0.02 }), [listras(4, 3, 28, 0.16, 0.45, T(COR.branco.base), { x: 2.6, y: 0.8, op: 0.4, z: 0.021 })]), sob(brilho(0.4, { x: 2.1, y: 1.05 }), 0.03));
    raiz.add(retangulo(0.2, 1.4, COR.grafite, { x: -5.4, y: 1.7, ancora: [0.5, 0], z: -0.01 }));
    motor(-8.4, 0, 1, 7.5, 2.4, 1.5);
    luz(COR.vermelho, -7.9, 6.4); luz(COR.verde, -7.7, -5.8);
  }
  raiz.userData = { chamas, luzes, asas, dish };
  return raiz;
}

export function naveExploradora({ tipo = 'sonda', semente = 1 } = {}) {
  const R = aleatorio(semente), P = 12, W = 40;
  const nave = daPeca(navePeca(tipo, semente)), U = nave.userData; // marca depois: navePeca troca o userData
  // d = 20: céu e o planeta ao fundo; d = 10, 5 e -0.5: estrelas que passam em velocidades diferentes; d = 0: a nave; d = -0.9: bokeh
  const ceu = ceuEstrelado(semente, { w: 60, h: 40, periodo: P, brilhos: 4, cores: [COR.branco, COR.ciano, COR.anil], escala: 3.4, bokeh: 1, z: 0.05, neblina: tipo === 'sonda' ? [COR.anil, COR.turquesa, COR.magenta] : tipo === 'cargueira' ? [COR.roxo, COR.laranja, COR.rosa] : [COR.azul, COR.turquesa, COR.roxo] });
  const planeta = grupo('planeta', [planetaDeFundo(tipo === 'sonda' ? COR.roxo : tipo === 'cargueira' ? COR.coral : COR.anil, semente, { r: 24, y: -27, aura: tipo === 'cargueira' ? COR.laranja : COR.azul })]);
  const fundo = marcarCamada(grupo('fundo', [ceu.raiz, planeta]), 'fundo');
  const passam = [];
  const mk = (n, rMin, rMax, op, k, esc) => {
    const par = [0, 1].map(() => { const g = grupo('p', [pontos(n, semente + n, [COR.branco.base, luzDe(COR.ciano), luzDe(COR.anil)], { w: W, h: 24, rMin, rMax, op })]); g.children.forEach((m) => { m.scale.x = esc; }); return g; });
    passam.push({ par, k });
    return par;
  };
  const camLonge = marcarCamada(grupo('passam-longe', mk(70, 0.04, 0.1, 0.9, 1, 1)), 'ambiente'), camMeio = marcarCamada(grupo('passam-meio', mk(50, 0.06, 0.14, 0.9, 2, 1.6)), 'ambiente'), camPerto = marcarCamada(grupo('passam-perto', mk(26, 0.08, 0.2, 0.7, 4, 4)), 'frente'); // as de perto passam na frente da nave
  const poeira = marcarCamada(grupo('poeira', [nuvem(30, semente + 3, COR.anil, { w: 30, h: 4, rMin: 0.5, rMax: 1.2, op: 0.1, y: -4 })]), 'ambiente');
  const rastro = Array.from({ length: 24 }, (_, i) => ({ m: circulo(R.faixa(0.08, 0.2), i % 2 ? T(COR.laranja.luz) : T(COR.amarelo.base), { grad: 'r', op: 0.85, z: -0.06 }), k: 1 + (i % 3), off: R.n(), y: R.faixa(-0.8, 0.8) }));
  const acao = grupo('acao', [...rastro.map((r) => r.m), nave]); // o rastro (sem marca) sai dos motores: é da nave
  const frente = marcarCamada(grupo('frente', [pontos(10, semente + 11, [COR.anil.base, luzDe(COR.ciano)], { w: 40, h: 24, rMin: 0.8, rMax: 2, op: 0.08 }), pontos(14, semente + 12, [luzDe(COR.ciano), COR.branco.base], { w: 40, h: 24, rMin: 0.1, rMax: 0.3, op: 0.4, z: 0.01 })]), 'frente');
  const cena = cenaEmCamadas({ camadas: [camada('fundo', fundo, 20), camada('passam-longe', camLonge, 10), camada('passam-meio', camMeio, 5), camada('poeira', poeira, 3), camada('acao', acao, 0), camada('passam-perto', camPerto, -0.5), camada('frente', frente, -0.9)], camera: camLoop(P, { ax: 0.5, ay: 0.3, az: 0.06, roll: 0.5 }) });
  const baseAn = cena.animar;
  cena.animar = (t) => {
    baseAn(t);
    ceu.animar(t);
    passam.forEach((s) => { const c = ciclo(t, P / s.k); s.par.forEach((g, i) => { g.position.x = -W * c + i * W; }); });
    // a nave balança; as asas e o prato atrasam (ação sobreposta); chamas e luzes piscam
    nave.position.y = 0.4 * senP(t, P, 1); nave.rotation.z = rad(1.6 * senP(t - 0.15, P, 1, 0.5));
    U.asas.forEach((a, i) => { a.rotation.z = rad((i ? -1 : 1) * 3 * senP(t - 0.35, P, 1, 0.3)); });
    U.chamas.forEach((f, i) => { const p = 1 + 0.2 * Math.sin(TAU * 12 * t + i * 1.7) + 0.1 * Math.sin(TAU * 23 * t + i); f.scale.set(p, 1 + 0.1 * Math.sin(TAU * 17 * t + i), 1); });
    U.luzes.forEach((l, i) => piscaLuz(l, t, P, 6, i * 0.5));
    if (U.dish) U.dish.scale.x = Math.max(0.15, Math.abs(Math.cos(TAU * ciclo(t, P / 2))));
    rastro.forEach((r) => { const u = mod(ciclo(t, P / r.k) + r.off, 1), e = ease.out(u); r.m.position.set(-7.5 - 9 * e, r.y * (0.4 + e) + nave.position.y, -0.06); r.m.scale.setScalar(Math.max(0.05, 1 - u)); });
    planeta.position.x = -3 * senP(t, P, 1, 1);
  };
  cena.animar(0);
  return cena;
}
