// Estação espacial e satélite da família `espaco` (v2), em cenas de órbita: planeta ao fundo com atmosfera em anéis, estrelas em
// camadas com paralaxe e câmera que nunca para. Escala: 1 unidade = 1 metro. Genéricos e originais (sem agência, sem bandeira).
// Receitas: volume de 3 tons recortado, caixas isométricas (volumeIso), painéis solares com grade e reflexo recortados, janelas acesas
// com halo, listras de alerta, rebites, luzes que piscam com brilho, halo em anéis, bruma.
import { COR, tons } from '../kit/cor.js';
import { circulo, elipse, retangulo, poligono, caminho, traco, grupo, pivo, halo, rad } from '../kit/forma.js';
import { recortar, brilho, arco, listras, pontos, nuvem, estrela4, haloEmAneis, volumeIso, janelas, esfera } from '../kit/detalhe.js';
import { aleatorio } from '../kit/aleatorio.js';
import { ease, ciclo } from '../kit/anim.js';
import { cenaEmCamadas } from '../kit/paralaxe.js';
import { marcarCamada, daPeca } from '../kit/camadas.js'; // separa o cenário da peça
import { TAU, lim, suave, mod, T, luzDe, senP, pulso, soltar, opacidade, arcoAnel, ceuEstrelado, haloRespirando, camLoop } from './espaco_base.js';
import { camada, corpoVolume, vigia, luzNav, piscaLuz, rebites, linhasPainel, planetaDeFundo } from './espaco_naves.js';

// ---------------------------------------------------------------- painel solar: frente com grade e reflexo, verso cinza
// eixo 'y': gira em torno do próprio comprimento vertical (a largura encolhe); 'x': a altura encolhe. girar(a): a em radianos.
export function painelSolar(w, h, { cor = COR.azul, colunas = 4, linhas = 8, eixo = 'y' } = {}) {
  const frente = recortar(retangulo(w, h, tons(cor.sombra), {}), [
    retangulo(w * 0.96, h * 0.97, cor, { grad: 'd', forca: 0.65, z: 0.001 }),
    listras(w, h, 0, w * 0.022, w / colunas - w * 0.022, luzDe(cor), { op: 0.65, z: 0.002 }),
    listras(w, h, 0, h * 0.012, h / linhas - h * 0.012, luzDe(cor), { op: 0.65, z: 0.003, rot: 90 }),
    listras(w * 1.2, h * 1.2, 30, w * 0.07, w * 0.55, T(COR.branco.base), { op: 0.16, z: 0.004 }),
    retangulo(w * 0.05, h, T(COR.branco.base), { x: -w * 0.46, op: 0.45, z: 0.005 }),
  ]);
  const costas = recortar(retangulo(w, h, tons(COR.grafite.sombra), {}), [
    retangulo(w * 0.96, h * 0.97, COR.grafite, { grad: 'd', forca: 0.5, z: 0.001 }),
    listras(w, h, 0, w * 0.04, w / 3 - w * 0.04, tons(COR.cinza.base), { op: 0.5, z: 0.002 }),
    listras(w, h, 0, h * 0.02, h / 5 - h * 0.02, tons(COR.cinza.base), { op: 0.4, z: 0.003, rot: 90 }),
  ]);
  const raiz = grupo('painel', [frente, costas]);
  raiz.userData.girar = (a) => {
    const c = Math.cos(a), e = Math.max(Math.abs(c), 0.05);
    frente.visible = c >= 0; costas.visible = c < 0;
    if (eixo === 'y') { frente.scale.x = e; costas.scale.x = e; } else { frente.scale.y = e; costas.scale.y = e; }
  };
  return raiz;
}

// Cena de órbita em camadas: fundo (planeta e estrelas), estrelas que passam devagar, a peça em d = 0 e bokeh em primeiro plano.
// Camadas (kit/camadas.js): céu e planeta = fundo, estrelas do meio = ambiente, a peça inteira (luzes, janelas e chamas são dela) = daPeca, bokeh = frente.
function cenaOrbita(peca, semente, periodo, { planeta, aura, planetaPos = [0, -34, 30] }) {
  const R = aleatorio(semente), P = periodo;
  const ceu = ceuEstrelado(semente, { w: 70, h: 46, periodo: P, brilhos: 4, cores: [COR.branco, COR.ciano, COR.anil], escala: 3.6, bokeh: 1, z: 0.05, neblina: [aura, COR.roxo, COR.magenta] });
  const pl = planetaDeFundo(planeta, semente, { r: planetaPos[2], y: planetaPos[1], aura });
  pl.position.x = planetaPos[0];
  const fundo = marcarCamada(grupo('fundo', [ceu.raiz, pl]), 'fundo');
  const brumaEst = marcarCamada(grupo('estrelas-meio', [pontos(60, semente + 1, [COR.branco.base, luzDe(COR.ciano)], { w: 60, h: 40, rMin: 0.08, rMax: 0.2, op: 0.9 })]), 'ambiente');
  const frente = marcarCamada(grupo('frente', [pontos(8, semente + 11, [COR.anil.base, luzDe(COR.ciano)], { w: 50, h: 32, rMin: 1.2, rMax: 3, op: 0.08 }), pontos(12, semente + 12, [luzDe(COR.ciano), COR.branco.base], { w: 50, h: 32, rMin: 0.12, rMax: 0.35, op: 0.4, z: 0.01 })]), 'frente');
  const cena = cenaEmCamadas({ camadas: [camada('fundo', fundo, 22), camada('estrelas-meio', brumaEst, 9), camada('peca', daPeca(peca.raiz), 0), camada('frente', frente, -0.9)], camera: camLoop(P, { ax: 1.2, ay: 0.6, az: 0.08, roll: 0.5 }) });
  const base = cena.animar;
  cena.animar = (t) => { base(t); ceu.animar(t); peca.animar(t); pl.position.x = planetaPos[0] + 2 * senP(t, P, 1, 1); brumaEst.position.x = 1.0 * senP(t, P, 1, 0.5); frente.position.x = 0.8 * senP(t, P, 1, 2); };
  cena.animar(0);
  return cena;
}

// ============================================================ estação espacial
export function estacaoEspacial({ tipo = 'modular', semente = 1 } = {}) {
  const R = aleatorio(semente), P = 24;
  const raiz = grupo('estacao');
  const paineis = [], luzes = [], extras = {};
  const painel = (x, y, w, h, eixo, off, cor = COR.azul) => { const p = painelSolar(w, h, { eixo, cor }); p.position.set(x, y, 0.1); raiz.add(p); paineis.push({ p, off }); };
  const faixaJanelas = (w, h, cols, lins, x, y, sem) => { const j = janelas(w, h, cols, lins, sem, { probAcesa: 0.7, corAcesa: COR.amarelo.base, corApagada: COR.grafite.base, corMoldura: COR.tinta.base }); j.position.set(x, y, 0.06); return grupo('janelas', [halo(w * 0.8, COR.amarelo.base, 0.35, { x, y: y + h / 2, z: 0.02 }), j]); };
  if (tipo === 'modular') {
    // treliça: viga com diagonais e travessas
    raiz.add(corpoVolume(retangulo(44, 1.4, tons(COR.cinza.sombra), {}), 44, 1.4, COR.cinza, [rebites(44, 1.2, semente, 0.05)], { cx: 0, cy: 0 }));
    raiz.add(traco(Array.from({ length: 23 }, (_, i) => [-22 + i * 2, i % 2 ? 0.55 : -0.55]), 0.14, COR.grafite, { z: 0.06 }));
    // módulos pressurizados: cilindro principal com janelas, faixa de cor e escotilhas; módulo vertical atrás
    raiz.add(corpoVolume(retangulo(5.4, 14, tons(COR.branco.sombra), { x: -2, raio: 2.2 }), 5.4, 14, COR.branco, [retangulo(5.4, 0.4, COR.anil, { x: -2, y: 3, z: 0.01 }), retangulo(5.4, 0.4, COR.laranja, { x: -2, y: -3, z: 0.01 }), rebites(5, 13, semente + 1, 0.03)], { cx: -2, cy: 0 }).translateZ(-0.02));
    raiz.add(corpoVolume(retangulo(17, 4.8, tons(COR.branco.sombra), { raio: 2.3 }), 17, 4.8, COR.branco, [retangulo(17, 0.45, COR.anil, { y: 1.5, z: 0.01 }), retangulo(17, 0.22, COR.laranja, { y: -1.7, z: 0.01 }), ...linhasPainel(17, [], COR.branco), rebites(16, 4, semente + 2, 0.03)], { cx: 0, cy: 0 }));
    raiz.add(faixaJanelas(9, 1.4, 6, 1, 1.5, -0.2, semente + 3));
    raiz.add(esfera(2.7, COR.cinza, { x: 9.6, z: 0.02 }), grupo('porta', [circulo(1.0, COR.grafite, { grad: 'd' }), circulo(0.6, COR.cinza, { z: 0.001, grad: 'liso' }), circulo(0.14, luzDe(COR.ciano), { z: 0.002, grad: 'r' })], { x: 9.6, z: 0.08 }));
    raiz.add(corpoVolume(retangulo(5.4, 3.4, tons(COR.laranja.sombra), { x: -12, raio: 1.4 }), 5.4, 3.4, COR.laranja, [listras(5.4, 3.4, -45, 0.3, 0.5, T(COR.branco.base), { x: -12, op: 0.35, z: 0.02 })], { cx: -12, cy: 0 }), poligono([[-14.7, -1.1], [-17.2, -1.7], [-17.2, 1.7], [-14.7, 1.1]], COR.grafite, { grad: 'h', z: 0.01 }), poligono([[12.3, -1.2], [15.2, -0.9], [15.2, 0.9], [12.3, 1.2]], COR.grafite, { grad: 'h', z: 0.01 }));
    // caixas isométricas (cargas e equipamentos) presas à treliça
    [[-21, 0.7, COR.magenta], [12.8, 0.7, COR.turquesa], [21, 0.7, COR.amarelo]].forEach(([x, y, c]) => raiz.add(volumeIso(1.5, 1.3, 1.1, c, { x, y, z: 0.04 }))); // origem = centro da caixa, base da aresta da frente
    // antena com prato e luz piscando; radiadores
    const mastro = retangulo(0.2, 3.2, COR.cinza, { x: -2, y: 7, ancora: [0.5, 0], z: 0.03 });
    const prato = grupo('prato', [elipse(1.5, 0.45, COR.branco, { grad: 'h' }), circulo(0.14, COR.vermelho, { z: 0.01, grad: 'liso' })], { x: -2, y: 10.4, z: 0.04, rot: 20 });
    const luzA = luzNav(COR.vermelho, -2, 11.4); luzes.push(luzA);
    raiz.add(mastro, prato, luzA); extras.prato = prato;
    const rad1 = pivo(7.5, 1.2, [corpoVolume(retangulo(1.8, 7.4, tons(COR.branco.sombra), { ancora: [0.5, 0] }), 1.8, 7.4, COR.branco, [listras(1.8, 7.4, 0, 0.1, 0.3, tons(COR.cinza.base), { y: 3.7, op: 0.6, z: 0.01 })], { cy: 3.7 })], { z: -0.05 });
    const rad2 = pivo(-6, -1.2, [corpoVolume(retangulo(1.8, 7.4, tons(COR.branco.sombra), { ancora: [0.5, 1] }), 1.8, 7.4, COR.branco, [listras(1.8, 7.4, 0, 0.1, 0.3, tons(COR.cinza.base), { y: -3.7, op: 0.6, z: 0.01 })], { cy: -3.7 })], { z: -0.05 });
    raiz.add(rad1, rad2); extras.rads = [rad1, rad2];
    [-1, 1].forEach((s, k) => { painel(s * 17.5, 9.4, 5.6, 16, 'y', k * 0.22); painel(s * 17.5, -9.4, 5.6, 16, 'y', k * 0.22 + 0.1); });
    luzes.push(luzNav(COR.verde, 22.6, 0), luzNav(COR.vermelho, -22.6, 0)); raiz.add(luzes[1], luzes[2]);
  } else if (tipo === 'roda') {
    raiz.add(corpoVolume(retangulo(3, 34, tons(COR.cinza.sombra), { raio: 1.4 }), 3, 34, COR.cinza, [rebites(2.6, 33, semente, 0.03)], { cx: 0, cy: 0 }).translateZ(-0.05));
    raiz.add(corpoVolume(retangulo(36, 0.8, tons(COR.cinza.sombra), { y: 15 }), 36, 0.8, COR.cinza, [], { cx: 0, cy: 15 }).translateZ(-0.04));
    const roda = grupo('roda-giratoria');
    roda.add(arcoAnel(10, 12.6, 0, 360, tons(COR.branco.sombra), { grad: 'liso' }, 72), arcoAnel(10, 12.2, 0, 360, COR.branco, { grad: 'd', forca: 0.6, z: 0.001 }, 72), arcoAnel(11.0, 11.7, 0, 360, tons(COR.grafite.base), { grad: 'liso', op: 0.55, z: 0.002 }, 72), arcoAnel(12.2, 12.6, 0, 360, tons(COR.cinza.base), { grad: 'liso', op: 0.8, z: 0.002 }, 72));
    for (let i = 0; i < 6; i++) roda.add(pivo(0, 0, [corpoVolume(retangulo(10, 0.9, tons(COR.cinza.sombra), { x: 5 }), 10, 0.9, COR.cinza, [], { cx: 5 })], { rot: i * 60, z: -0.001 }));
    for (let i = 0; i < 24; i++) { const a = rad(i * 15); roda.add(retangulo(0.8, 1.0, i % 3 === 0 ? tons(COR.ciano.base) : tons(COR.amarelo.base), { x: Math.cos(a) * 11.3, y: Math.sin(a) * 11.3, rot: i * 15 + 90, z: 0.004, grad: 'liso' }), halo(0.9, COR.amarelo.base, 0.5, { x: Math.cos(a) * 11.3, y: Math.sin(a) * 11.3, z: 0.003 }));
    }
    for (let i = 0; i < 3; i++) roda.add(corpoVolume(retangulo(3.4, 2.4, tons(COR.laranja.sombra), { x: Math.cos(rad(30 + i * 120)) * 11.3, y: Math.sin(rad(30 + i * 120)) * 11.3, rot: 30 + i * 120 + 90, raio: 0.6 }), 3.4, 2.4, COR.laranja, [], { cx: Math.cos(rad(30 + i * 120)) * 11.3, cy: Math.sin(rad(30 + i * 120)) * 11.3 }));
    const cubo = grupo('cubo', [circulo(3.5, COR.branco, { grad: 'd', forca: 0.6 }), circulo(2.0, COR.grafite, { z: 0.002, grad: 'd' }), circulo(0.8, COR.ciano, { z: 0.003, grad: 'r' }), arcoAnel(3.0, 3.4, 120, 220, tons(COR.branco.luz), { op: 0.8, z: 0.004 }, 24)], { z: 0.05 });
    const plano = grupo('plano', [roda, cubo], { z: 0.01 });
    plano.scale.set(1, 0.5, 1);
    raiz.add(plano); extras.roda = roda;
    [-1, 1].forEach((s, k) => painel(s * 10.5, 19.5, 12, 6.4, 'x', k * 0.3));
    luzes.push(luzNav(COR.vermelho, 0, 17.2)); raiz.add(luzes[0]);
  } else {
    raiz.add(corpoVolume(retangulo(7, 24, tons(COR.branco.sombra), { raio: 3 }), 7, 24, COR.branco, [retangulo(7, 0.6, COR.anil, { y: 6, z: 0.01 }), retangulo(7, 0.6, COR.anil, { y: -6, z: 0.01 }), retangulo(7, 3, COR.laranja, { z: 0.01 }), rebites(6, 22, semente, 0.03), listras(7, 3, -45, 0.3, 0.45, T(COR.branco.base), { op: 0.3, z: 0.011 })], { cx: 0, cy: 0 }));
    raiz.add(faixaJanelas(4, 7, 2, 4, 0, -10, semente + 1).translateY(-0.5));
    raiz.add(poligono([[-2.4, 12], [2.4, 12], [1.2, 15], [-1.2, 15]], COR.grafite, { grad: 'h' }), retangulo(0.2, 3, COR.cinza, { y: 15, ancora: [0.5, 0] }));
    [-1, 1].forEach((s) => raiz.add(corpoVolume(retangulo(5, 3.4, tons(COR.cinza.sombra), { x: s * 6, y: 4, raio: 1.4 }), 5, 3.4, COR.cinza, [], { cx: s * 6, cy: 4 }).translateZ(-0.02), circulo(1.5, COR.grafite, { x: s * 8.8, y: 4, z: -0.01, grad: 'd' }), volumeIso(1.6, 1.4, 1.2, s > 0 ? COR.turquesa : COR.magenta, { x: s * 5.6, y: -9, z: 0.03 })));
    [-1, 1].forEach((s, k) => { raiz.add(corpoVolume(retangulo(8, 0.7, tons(COR.cinza.sombra), { x: s * 9, y: -2 }), 8, 0.7, COR.cinza, [], { cx: s * 9, cy: -2 }).translateZ(-0.03)); painel(s * 16, -2, 13, 6.4, 'x', k * 0.25); });
    raiz.add(corpoVolume(retangulo(2.5, 3, tons(COR.cinza.sombra), { y: -13.5, raio: 0.8 }), 2.5, 3, COR.cinza, [], { cy: -13.5 }));
    luzes.push(luzNav(COR.vermelho, 0, 15.4)); raiz.add(luzes[0]);
  }
  raiz.scale.setScalar({ modular: 1, roda: 0.9, compacta: 1.15 }[tipo] || 1);
  const peca = {
    raiz,
    animar: (t) => {
      // os painéis acompanham o sol com ease; cada um atrasa em relação ao anterior (cadeia)
      paineis.forEach(({ p, off }, i) => { const a = rad(74) * senP(t - i * 0.25, P, 1, off * 3) + rad(10) * senP(t - i * 0.25, P, 3, off); p.userData.girar(a); });
      if (extras.roda) extras.roda.rotation.z = rad(-360 * (ciclo(t, P) + 0.03 * Math.sin(TAU * ciclo(t, P))));
      if (extras.prato) { extras.prato.rotation.z = rad(20 + 24 * senP(t - 0.3, P, 2, 0)); }
      if (extras.rads) extras.rads.forEach((r, i) => { r.rotation.z = rad((i ? -1 : 1) * 6 * senP(t - i * 0.4, P, 1, 0.4)); });
      luzes.forEach((l, i) => piscaLuz(l, t, P, 6, i * 0.5));
      raiz.position.y = 0.4 * senP(t, P, 1); raiz.rotation.z = rad(1.2 * senP(t - 0.3, P, 1, 0.5));
    },
  };
  return cenaOrbita(peca, semente, P, { planeta: tipo === 'modular' ? COR.azul : tipo === 'roda' ? COR.roxo : COR.turquesa, aura: tipo === 'roda' ? COR.magenta : COR.ciano });
}

// ============================================================ satélite
export function satelite({ tipo = 'antena', semente = 1 } = {}) {
  const R = aleatorio(semente), P = 16;
  const raiz = grupo('satelite');
  const paineis = [], luzes = [], extras = {};
  const painel = (x, y, w, h, eixo, off) => { const p = painelSolar(w, h, { eixo, colunas: 3, linhas: 7 }); p.position.set(x, y, 0.1); raiz.add(p); paineis.push({ p, off }); };
  const manta = (w, h, x, y, cor) => corpoVolume(retangulo(w, h, tons(cor.sombra), { x, y, raio: 0.3 }), w, h, cor, [listras(w, h, 35, 0.12, 0.3, luzDe(cor), { x, y, op: 0.45, z: 0.01 }), listras(w, h, -35, 0.08, 0.5, tons(cor.sombra), { x, y, op: 0.4, z: 0.011 }), retangulo(w, 0.3, tons(COR.grafite.base), { x, y: y + h * 0.36, z: 0.012, op: 0.5 })], { cx: x, cy: y });
  if (tipo === 'antena') {
    raiz.add(manta(3.4, 3.4, 0, 0, COR.amarelo), corpoVolume(retangulo(1.2, 1.2, tons(COR.grafite.sombra), { x: -0.5, y: -0.2, raio: 0.15 }), 1.2, 1.2, COR.grafite, [circulo(0.18, COR.verde, { x: -0.5, y: -0.2, z: 0.01, grad: 'r' })], { cx: -0.5, cy: -0.2 }).translateZ(0.05));
    raiz.add(retangulo(0.3, 0.9, COR.cinza, { x: -1.8, ancora: [1, 0.5], z: 0.01 }), poligono([[-1.8, -0.5], [-2.6, -0.8], [-2.6, 0.8], [-1.8, 0.5]], COR.grafite, { grad: 'h' }));
    [-1, 1].forEach((s) => raiz.add(retangulo(0.26, 1.5, COR.cinza, { y: s * 2.0, z: -0.01 })));
    painel(0, 5.2, 2.8, 6.4, 'y', 0); painel(0, -5.2, 2.8, 6.4, 'y', 0.5);
    const prato = pivo(2, 0, [recortar(caminho([['m', 0.1, 2.5], ['c', -1.0, 1.3, -1.0, -1.3, 0.1, -2.5], ['c', 0.4, -1.3, 0.4, 1.3, 0.1, 2.5], ['z']], COR.branco, { grad: 'v', forca: 0.5 }), [retangulo(0.5, 5.4, tons(COR.branco.sombra), { x: 0.28, op: 0.8, z: 0.01 }), listras(1, 5, 0, 0.06, 0.4, tons(COR.cinza.base), { x: 0, op: 0.6, z: 0.012 })]), retangulo(2.6, 0.16, COR.cinza, { x: 1.3, z: -0.01 }), circulo(0.26, COR.vermelho, { x: 2.6, z: 0.01, grad: 'r' }), halo(0.9, COR.vermelho.base, 0.8, { x: 2.6, z: 0.011 })], { z: 0.08 });
    raiz.add(prato); extras.prato = prato;
    luzes.push(luzNav(COR.vermelho, 1.2, 1.4)); raiz.add(luzes[0]);
  } else if (tipo === 'telescopio') {
    raiz.add(corpoVolume(retangulo(3, 3, tons(COR.grafite.sombra), { x: -3.8, raio: 0.3 }), 3, 3, COR.grafite, [listras(3, 3, 40, 0.1, 0.4, luzDe(COR.laranja), { x: -3.8, op: 0.4, z: 0.01 }), retangulo(3, 0.4, COR.laranja, { x: -3.8, y: 0.9, z: 0.011 })], { cx: -3.8, cy: 0 }));
    raiz.add(corpoVolume(retangulo(9, 3.2, tons(COR.branco.sombra), { x: 0.8, raio: 0.4 }), 9, 3.2, COR.branco, [retangulo(9, 0.5, COR.anil, { x: 0.8, y: 0.7, z: 0.01 }), ...linhasPainel(9, [-0.9], COR.branco), rebites(8, 3, semente, 0.03)], { cx: 0.8, cy: 0 }).translateZ(0.02));
    raiz.add(corpoVolume(retangulo(0.7, 3.8, tons(COR.cinza.sombra), { x: 5.4 }), 0.7, 3.8, COR.cinza, [], { cx: 5.4 }).translateZ(0.03), recortar(elipse(0.55, 1.5, COR.grafite, { x: 5.6, grad: 'h', z: 0.04 }), [elipse(0.34, 1.1, COR.ciano, { x: 5.7, grad: 'r', z: 0.041 }), listras(2, 4, 20, 0.1, 0.4, T(COR.branco.base), { x: 5.7, op: 0.4, z: 0.042 })]));
    raiz.add(corpoVolume(retangulo(1.4, 1, tons(COR.cinza.sombra), { x: -1.4, y: 2.4, raio: 0.2 }), 1.4, 1, COR.cinza, [circulo(0.34, COR.vermelho, { x: -1.4, y: 2.4, z: 0.01, grad: 'r' })], { cx: -1.4, cy: 2.4 }));
    painel(-3.8, 5.2, 2.8, 6.4, 'y', 0.2); painel(-3.8, -5.2, 2.8, 6.4, 'y', 0.7);
    luzes.push(luzNav(COR.verde, -2.4, 1.2)); raiz.add(luzes[0]);
  } else {
    raiz.add(manta(1.6, 1.6, 0, 0, COR.turquesa), retangulo(0.5, 0.5, COR.ciano, { x: 0.3, y: -0.2, z: 0.05, grad: 'r', raio: 0.1 }), retangulo(0.08, 3.4, COR.cinza, { y: 0.8, ancora: [0.5, 0], z: -0.01 }), circulo(0.16, COR.amarelo, { y: 4.4, z: 0.01, grad: 'r' }));
    painel(0, 3.2, 1.2, 4, 'y', 0); painel(0, -3.2, 1.2, 4, 'y', 0.5); painel(2.6, 0, 3.6, 1.2, 'x', 0.2);
    raiz.add(retangulo(0.6, 0.12, COR.cinza, { x: -1.2, z: -0.01 }));
    luzes.push(luzNav(COR.verde, 0.6, 0.6)); raiz.add(luzes[0]);
  }
  // peças comuns: propulsores com chama azul, buscador de estrelas com reflexo, mastro com luz, cabo de ligação
  const bicos = [];
  const lx = tipo === 'telescopio' ? -5.6 : tipo === 'cubesat' ? -1.0 : -1.9;
  [-1, 1].forEach((sg) => { const b = grupo('propulsor', [corpoVolume(poligono([[0, -0.2], [-0.7, -0.38], [-0.7, 0.38], [0, 0.2]], COR.grafite, { grad: 'h' }), 0.7, 0.8, COR.grafite, [], { cx: -0.35, cy: 0 }), grupo('chama-azul', [poligono([[0, -0.16], [-0.9, 0], [0, 0.16]], T(COR.ciano.base), { grad: 'liso', op: 0.9 }), poligono([[0, -0.08], [-0.5, 0], [0, 0.08]], T(COR.branco.base), { grad: 'liso', z: 0.001 }), halo(0.5, COR.ciano.base, 0.7, { x: -0.5 })], { x: -0.7 })], { x: lx, y: sg * 1.1, z: -0.02 }); raiz.add(b); bicos.push(b.children[1]); });
  raiz.add(corpoVolume(retangulo(0.5, 0.9, tons(COR.cinza.sombra), { x: 0.4, y: tipo === 'telescopio' ? 2.6 : 1.9, raio: 0.12 }), 0.5, 0.9, COR.cinza, [circulo(0.14, COR.azul, { x: 0.4, y: tipo === 'telescopio' ? 2.6 : 1.9, z: 0.01, grad: 'r' }), brilho(0.1, { x: 0.35, y: tipo === 'telescopio' ? 2.7 : 2.0 })], { cx: 0.4, cy: tipo === 'telescopio' ? 2.6 : 1.9 }).translateZ(0.06));
  raiz.add(traco([[0, tipo === 'telescopio' ? -1.7 : -1.2], [-1.4, -2.2], [-2.6, -2.0], [-3.2, -3]], 0.07, COR.grafite, { z: 0.02 }), retangulo(0.06, 2.6, COR.cinza, { x: 1.6, y: -1.4, ancora: [0.5, 0], z: -0.02 }), grupo('luz-pt', [halo(0.5, COR.limao.base, 0.8), circulo(0.1, luzDe(COR.limao), { grad: 'r' })], { x: 1.6, y: 1.3, z: 0.1 }));
  raiz.scale.setScalar(tipo === 'cubesat' ? 2.2 : 1);
  const peca = {
    raiz,
    animar: (t) => {
      paineis.forEach(({ p, off }, i) => { const a = rad(74) * senP(t - i * 0.3, P, 1, off * 3) + rad(10) * senP(t - i * 0.3, P, 3, off); p.userData.girar(a); });
      raiz.rotation.z = rad(6 * senP(t, P, 1) + 1.4 * senP(t - 0.2, P, 2, 0.4));
      raiz.position.y = 0.2 * senP(t, P, 1, 0.8);
      if (extras.prato) extras.prato.rotation.z = rad(11 * senP(t - 0.35, P, 2, 0));
      luzes.forEach((l, i) => piscaLuz(l, t, P, 4, i * 0.5));
      bicos.forEach((b, i) => { const p = 0.5 + 0.5 * Math.abs(senP(t, P, 8, i)) ; b.scale.set(0.5 + 0.9 * p, 1, 1); });
    },
  };
  return cenaOrbita(peca, semente, P, { planeta: tipo === 'antena' ? COR.azul : tipo === 'telescopio' ? COR.roxo : COR.turquesa, aura: COR.ciano, planetaPos: [-4, -35, 30] });
}
