// Corpo em camadas separáveis (pele, músculos, órgãos, esqueleto) e sistema circulatório. 1 unidade = 1 m, vista de frente.
// Cada camada é um grupo com profundidade própria (z) e deriva própria em x (paralaxe): a camada de cima desliza mais que a de
// baixo. No modo "revelar" cada camada desliza para fora do quadro, girando um pouco, com atraso em relação à anterior; a respiração
// (laço de 4 s) acompanha as quatro.
import { COR, PELE, tons, naPaleta } from '../kit/cor.js';
import { circulo, grupo, empilhar, halo } from '../kit/forma.js';
import { estrela4 } from '../kit/detalhe.js';
import { aleatorio } from '../kit/aleatorio.js';
import { ease, entre, ciclo, onda } from '../kit/anim.js';
import { P, BRANCO, leve, tubo, volTubo, vol, ancora, ramificar, amostrar, linhaQueSeDesenha, degrau, pontosT, semCaixa } from './corpo_base.js';
import { silhueta, esqueleto, musculos, orgaosNoCorpo, RESP } from './corpo_corpo.js';
import { construirCoracao, BATIMENTO } from './corpo_coracao.js';
import { marcarCamada } from '../kit/camadas.js'; // separa o cenário (fundo, ambiente, chão) da peça

// fundo atmosférico dos itens de corpo inteiro: halo grande atrás do tronco e bokeh em duas escalas (receitas R6 e R9)
export function fundoCorpo(semente = 1, esc = 1) {
  // separado em camadas (kit/camadas.js): os halos = fundo; o bokeh em duas escalas = ambiente (as bolinhas)
  const g = grupo('fundo-corpo');
  g.scale.set(esc, esc, 1);
  const fundo = marcarCamada(grupo('fundo-corpo-halos'), 'fundo'), ambiente = marcarCamada(grupo('fundo-corpo-bokeh'), 'ambiente');
  fundo.add(halo(0.4, tons(naPaleta('#7A5BFF')).base, 0.38, { x: 0, y: 1.1, z: -3 }));
  fundo.add(halo(0.22, tons(naPaleta('#35D7FF')).base, 0.25, { x: 0, y: 1.32, z: -2.9 }));
  fundo.add(halo(0.26, tons(naPaleta('#E6287E')).base, 0.16, { x: 0, y: 0.55, z: -2.95 }));
  ambiente.add(pontosT(22, semente, [tons(COR.roxo.base), tons(COR.anil.base), tons(COR.magenta.sombra)], { w: 0.7, h: 1.45, x: 0, y: 0.9, rMin: 0.02, rMax: 0.07, op: 0.22, z: -2.8 }));
  ambiente.add(pontosT(24, semente + 3, [tons(COR.ciano.base), tons(COR.azul.base), BRANCO.base], { w: 0.7, h: 1.45, x: 0, y: 0.9, rMin: 0.005, rMax: 0.014, op: 0.55, z: -2.7 }));
  g.add(fundo, ambiente);
  return semCaixa(g); // o fundo não conta no enquadramento da folha

}

const deslizar = (g) => ancora(0, 0.9, [g], 'camada');
const esmaecer = (g, op) => g.traverse((o) => { if (o.material) { o.material = o.material.clone(); o.material.transparent = true; o.material.opacity = op; o.material.depthWrite = false; } });

// ---------------------------------------------------------------------------------------------------------
export function corpoEmCamadas({ camada = 'pele', revelar = false, sentido = 'abrir', alternar = true } = {}) {
  const raiz = grupo('corpo-em-camadas');
  raiz.add(fundoCorpo(3));
  const quer = (n) => revelar || camada === n;
  const pele = quer('pele') ? silhueta({ tipo: 'adulto', vestido: revelar }) : null; // no modo revelar a primeira camada é a pessoa vestida
  const msc = quer('musculos') ? musculos({ detalhe: revelar ? 'baixo' : 'alto' }) : null;
  const org = quer('orgaos') ? orgaosNoCorpo({ detalhe: 'baixo' }) : null;
  const esq = quer('esqueleto') ? esqueleto({ estilo: 'marfim', detalhe: revelar ? 'baixo' : 'alto' }) : null;
  const camadas = [];
  // fantasma da pele (translúcido) para dar contexto quando a pele sai
  const ghost = silhueta({ tipo: 'adulto', cor: PELE.dourada, simples: true });
  esmaecer(ghost, 0.16);
  ghost.position.z = -1.0;
  raiz.add(ghost);
  const defs = [[esq, 'esqueleto', 0, 0], [org, 'orgaos', 1.0, 1], [msc, 'musculos', 2.0, 2], [pele, 'pele', 3.0, 3]];
  const L = {};
  defs.forEach(([obj, nome, z, prof]) => {
    if (!obj) return;
    const raizObj = obj.raiz || obj;
    const w = deslizar(raizObj);
    w.position.z = z;
    raiz.add(w);
    L[nome] = { w, obj, prof };
  });
  ghost.visible = revelar ? true : camada !== 'pele';
  const alvo = { pele: 'pele', musculos: 'musculos', orgaos: 'orgaos', esqueleto: 'esqueleto' }[camada];
  // e = 1: no lugar; e = 0: fora do quadro (desliza para o lado, girando um pouco; a camada de cima sai para a direita, a seguinte para a esquerda)
  const aplicar = (esc) => Object.entries(L).forEach(([nome, l]) => { const e = esc[nome] ?? 1, fora = 1 - e, dir = alternar ? (l.prof % 2 ? 1 : -1) : 1; l.w.visible = fora < 0.98; l.w.userData.fora = fora; l.w.rotation.z = dir * 0.1 * fora; l.w.userData.dx = dir * 0.9 * fora; });
  const animar = (t) => {
    const e = {};
    if (revelar) {
      // a pele sobe em 0,6 a 1,7; os músculos em 2,1 a 3,2; os órgãos em 3,6 a 4,7; o esqueleto fica (laço de 6 s: volta a descer)
      const c = sentido === 'fechar' ? 6 - ciclo(t, 6) * 6 : ciclo(t, 6) * 6; // 'fechar' roda o tempo ao contrário: as camadas voltam, de dentro para fora
      const sobe = (a, b) => 1 - entre(c, a, b, ease.inOut);
      e.pele = sobe(0.6, 1.7); e.musculos = sobe(2.1, 3.2); e.orgaos = sobe(3.6, 4.7); e.esqueleto = 1;
      if (c > 5.2) { const v = entre(c, 5.2, 6, ease.inOut); e.orgaos = Math.max(e.orgaos, v); e.musculos = Math.max(e.musculos, v); e.pele = Math.max(e.pele, v); }
    } else {
      Object.keys(L).forEach((n) => { e[n] = n === alvo ? 1 : 0; });
    }
    aplicar(e);
    // paralaxe: cada camada deriva em x proporcional à profundidade; a respiração anima os conteúdos
    const d = Math.sin(2 * Math.PI * ease.inOut(ciclo(t, 6)));
    Object.values(L).forEach((l) => { l.w.position.x = (l.w.userData.dx || 0) + 0.012 * (l.prof - 1.5) * d * (revelar ? 1 : 0.4); if (l.obj.animar && l.w.visible) l.obj.animar(t); });
    ghost.position.x = -0.012 * d;
  };
  animar(0);
  return { raiz, animar };
}

// ---------------------------------------------------------------------------------------------------------
// SISTEMA CIRCULATÓRIO
// ---------------------------------------------------------------------------------------------------------
const mir = (pts) => pts.map(([x, y]) => [-x, y]);
const BRACO_A = [[0.195, 1.335], [0.212, 1.25], [0.232, 1.15], [0.248, 1.07], [0.264, 0.95], [0.282, 0.84], [0.298, 0.77], [0.306, 0.7]];
const BRACO_V = [[0.306, 0.7], [0.3, 0.78], [0.292, 0.84], [0.282, 0.95], [0.268, 1.07], [0.254, 1.15], [0.236, 1.25], [0.205, 1.34]];
const PERNA_A = [[0.07, 0.9], [0.074, 0.8], [0.08, 0.7], [0.088, 0.52], [0.095, 0.3], [0.105, 0.09], [0.118, 0.04], [0.108, 0.018]];
const PERNA_V = [[0.108, 0.018], [0.125, 0.05], [0.118, 0.09], [0.112, 0.3], [0.104, 0.52], [0.092, 0.7], [0.084, 0.8], [0.062, 0.9]];

export function circulatorio({ vista = 'completo', semente = 1 } = {}) {
  const R = aleatorio(semente);
  const raiz = grupo('circulatorio');
  raiz.add(fundoCorpo(5));
  const art = vista !== 'veias', vei = vista !== 'arterias';
  const gFantasma = grupo('fantasma'), gPulm = grupo('pulmoes'), gVei = grupo('veias'), gArt = grupo('arterias'), gCap = grupo('capilares'), gPulsoA = grupo('pulsosA'), gPulsoV = grupo('pulsosV');
  const ghost = silhueta({ tipo: 'adulto', cor: PELE.dourada, simples: true });
  esmaecer(ghost, 0.14);
  gFantasma.add(ghost);
  // pulmões ao fundo: dois lobos rosados com textura
  [1, -1].forEach((s) => gPulm.add(vol([[0.02, 1.4], [0.08, 1.4], [0.13, 1.32], [0.14, 1.2], [0.135, 1.12], [0.1, 1.1], [0.04, 1.12], [0.02, 1.25]].map(([x, y]) => [x * s, y]), P.pulmao, { z: 0, semente: 90 + s, op: 0.4, veias: 3, rim: true })));

  const rotasA = [], rotasV = [];
  // vaso: base escura, corpo claro deslocado e fio de luz; largura exagerada (x1,6) para leitura
  const vaso = (pts, w0, w1, cor, grupoAlvo, rota) => {
    const n = pts.length, ws = pts.map((_, i) => (w0 + (w1 - w0) * (i / (n - 1))));
    const wm = Math.max(w0, w1), t = tons(cor);
    const sh = (k) => pts.map(([x, y]) => [x - k * wm, y + k * wm * 0.4]);
    grupoAlvo.add(tubo(pts, ws, tons(t.sombra), { grad: 'liso', n: 8 }));
    grupoAlvo.add(tubo(sh(0.14), ws.map((w) => w * 0.82), cor, { grad: 'h', forca: 0.5, n: 8, z: 0.001 }));
    grupoAlvo.add(tubo(sh(0.28), ws.map((w) => w * 0.18), tons(t.luz), { grad: 'liso', n: 8, z: 0.002, op: 0.85, ponta: 'seca' }));
    if (rota) rota.push({ pts: amostrar(pts, 8, false), w: (w0 + w1) / 2 });
  };
  const VERM = COR.vermelho, AZ = P.veia;
  if (art) {
    vaso([[0.03, 1.2], [0.024, 1.28], [0.04, 1.327], [0.065, 1.316], [0.056, 1.27], [0.03, 1.2], [0.022, 1.1], [0.018, 0.99]], 0.034, 0.024, VERM, gArt, rotasA);
    vaso([[0.03, 1.31], [0.0, 1.345], [-0.045, 1.372], [-0.1, 1.374], [-0.16, 1.362], ...mir(BRACO_A)], 0.018, 0.008, VERM, gArt, rotasA);
    vaso([[0.05, 1.325], [0.1, 1.374], [0.16, 1.362], ...BRACO_A], 0.016, 0.008, VERM, gArt, rotasA);
    vaso([[-0.002, 1.346], [-0.015, 1.43], [-0.02, 1.5], [-0.03, 1.56], [-0.045, 1.612]], 0.011, 0.006, VERM, gArt, rotasA);
    vaso([[0.048, 1.33], [0.03, 1.43], [0.025, 1.5], [0.035, 1.56], [0.05, 1.612]], 0.011, 0.006, VERM, gArt, rotasA);
    vaso([[-0.02, 1.5], [-0.012, 1.6], [-0.004, 1.66]], 0.007, 0.004, VERM, gArt);
    vaso([[0.025, 1.5], [0.017, 1.6], [0.01, 1.66]], 0.007, 0.004, VERM, gArt);
    vaso([[0.018, 0.99], [0.04, 0.94], ...PERNA_A], 0.02, 0.008, VERM, gArt, rotasA);
    vaso([[0.018, 0.99], [-0.01, 0.94], ...mir(PERNA_A)], 0.02, 0.008, VERM, gArt, rotasA);
    vaso([[0.02, 1.07], [0.035, 1.075], [0.05, 1.07]], 0.008, 0.007, VERM, gArt);
    vaso([[0.02, 1.065], [-0.02, 1.06], [-0.048, 1.055]], 0.008, 0.007, VERM, gArt);
    vaso([[0.025, 1.13], [0.0, 1.11], [-0.03, 1.12]], 0.008, 0.006, VERM, gArt);
    vaso([[0.1, 1.215], [0.07, 1.215], [0.05, 1.205]], 0.008, 0.01, VERM, gArt);
    vaso([[-0.08, 1.215], [-0.04, 1.215], [-0.02, 1.2]], 0.008, 0.01, VERM, gArt);
  }
  if (vei) {
    vaso([[-0.005, 1.24], [-0.01, 1.3], [-0.005, 1.345]], 0.022, 0.02, AZ, gVei);
    vaso([[-0.16, 1.37], [-0.1, 1.372], [-0.05, 1.368], [-0.005, 1.35]], 0.016, 0.02, AZ, gVei);
    vaso([[0.15, 1.368], [0.09, 1.372], [0.04, 1.362], [-0.005, 1.35]], 0.016, 0.02, AZ, gVei);
    vaso([[-0.045, 1.58], [-0.045, 1.5], [-0.038, 1.43], [-0.03, 1.368]], 0.007, 0.012, AZ, gVei);
    vaso([[0.055, 1.58], [0.05, 1.5], [0.045, 1.43], [0.06, 1.368]], 0.007, 0.012, AZ, gVei);
    vaso(mir(BRACO_V).map(([x, y]) => [x - 0.014, y]), 0.006, 0.014, AZ, gVei, rotasV);
    vaso(BRACO_V.map(([x, y]) => [x + 0.014, y]), 0.006, 0.014, AZ, gVei, rotasV);
    vaso([[-0.012, 1.14], [-0.016, 1.05], [-0.02, 0.99]], 0.024, 0.024, AZ, gVei);
    vaso([[-0.02, 0.99], [0.0, 0.94], [0.03, 0.9]], 0.014, 0.016, AZ, gVei);
    vaso([[-0.02, 0.99], [-0.05, 0.94], [-0.075, 0.9]], 0.014, 0.016, AZ, gVei);
    vaso(PERNA_V.map(([x, y]) => [x + 0.016, y]), 0.008, 0.02, AZ, gVei, rotasV);
    vaso(mir(PERNA_V).map(([x, y]) => [x - 0.016, y]), 0.008, 0.02, AZ, gVei, rotasV);
    vaso([[0.04, 1.235], [0.07, 1.26], [0.1, 1.255]], 0.012, 0.008, AZ, gVei);
    vaso([[0.02, 1.245], [-0.04, 1.262], [-0.085, 1.252]], 0.012, 0.008, AZ, gVei);
  }
  // leitos capilares nas pontas (mãos, pés, cérebro): árvores finas alternando vermelho e azul
  const leito = (x, y, dir, cor, n = 4) => ramificar(R, { x, y, dir, len: 0.02, w: 0.0025 }, 2, { ang: 36, enc: 0.7, larg: 0.8, jit: 18 }).forEach((r) => gCap.add(tubo(r.pts, r.w, cor, { grad: 'liso', n: 3, op: 0.85, ponta: 'seca', z: 0.003 })));
  [[0.306, 0.7, -80], [-0.306, 0.7, -100], [0.108, 0.018, -90], [-0.108, 0.018, -90], [0.0, 1.66, 90], [0.05, 1.63, 60], [-0.05, 1.63, 120]].forEach(([x, y, d], i) => { if (art) leito(x, y, d, VERM); if (vei) leito(x + (i % 2 ? 0.012 : -0.012), y, d + 15, AZ); });

  // coração no centro
  const cor = leve(() => construirCoracao({ vista: 'externa' }));
  const cg = grupo('cg', [cor.raiz]);
  cg.scale.set(0.0088, 0.0088, 1);
  cg.position.set(0.0293, 1.1786, 0.3);

  // pulsos: cometas que se DESENHAM pelas artérias a cada batida (saindo do coração) e pelas veias (voltando), em laço
  const pulsosA = rotasA.filter((r) => r.pts.length > 12).map((r) => ({ r, g: linhaQueSeDesenha(r.pts, r.w * 0.5, tons(COR.amarelo.luz), { partes: 12, z: 0.01 }) }));
  const pulsosV = rotasV.map((r) => ({ r, g: linhaQueSeDesenha(r.pts, r.w * 0.45, tons(naPaleta('#CFE4FF')), { partes: 12, z: 0.01 }) }));
  pulsosA.forEach((p) => gPulsoA.add(p.g)); pulsosV.forEach((p) => gPulsoV.add(p.g));
  const faiscaCoracao = estrela4(0.04, tons(COR.amarelo.luz), { x: 0.03, y: 1.2, z: 0.4 });

  gFantasma.position.z = -0.5; gPulm.position.z = -0.2; gVei.position.z = 0.0; gArt.position.z = 0.1; gCap.position.z = 0.15; gPulsoV.position.z = 0.2; gPulsoA.position.z = 0.25;
  cg.position.z = 0.3;
  [gFantasma, gPulm, gVei, gArt, gCap, gPulsoV, gPulsoA, cg, faiscaCoracao].forEach((g) => raiz.add(g));

  const animar = (t) => {
    cor.animar(t);
    const c = ciclo(t, BATIMENTO), cv = ciclo(t, BATIMENTO * 2);
    pulsosA.forEach(({ g }, i) => g.userData.revelar(entre(ciclo(t - (i > 4 ? 0.04 : 0), BATIMENTO), 0.03, 0.8, ease.inOut), 0.3));
    pulsosV.forEach(({ g }, i) => g.userData.revelar(entre(ciclo(t - i * 0.12, BATIMENTO * 2), 0.0, 0.9, ease.inOut), 0.28));
    const f = entre(c, 0.0, 0.16, ease.suave) * (1 - entre(c, 0.18, 0.45, ease.inOut)); // abre em ~4 quadros com curva suave (com ease.out surgia de uma vez)
    faiscaCoracao.scale.setScalar(0.001 + 1.2 * f); faiscaCoracao.rotation.z = f;
    // paralaxe entre camadas (deriva lenta) e respiração do tronco
    const d = Math.sin(2 * Math.PI * ease.inOut(ciclo(t, 6)));
    gFantasma.position.x = -0.012 * d; gPulm.position.x = -0.004 * d; gVei.position.x = 0.0; gCap.position.x = gArt.position.x = 0.006 * d; gPulsoA.position.x = 0.006 * d; gPulsoV.position.x = 0;
    cg.position.x = 0.0293 + 0.012 * d;
  };
  animar(0);
  return { raiz, animar };
}
