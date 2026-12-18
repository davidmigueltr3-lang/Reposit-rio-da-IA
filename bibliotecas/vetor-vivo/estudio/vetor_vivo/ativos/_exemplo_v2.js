// EXEMPLARES de nível profissional (v2). É o padrão a alcançar: leia e IMITE o nível de detalhe e o jeito de animar.
// Cada item usa as receitas do kit (recortar, volume, esfera, pontos, nuvem, janelas, cabo, arco...) e anima com o kit/anim.js.
// O que é copiado da referência é TÉCNICA (volume de 3 tons com faixa de luz, brilho especular, halo, bokeh, blobs, sombra
// projetada, bruma, ação sobreposta, paralaxe). Os desenhos (prédio, planeta, célula, pessoa) são originais.
import { COR, PELE, CABELO, FUNDO, tons, mistura, naPaleta } from '../kit/cor.js';
import { retangulo, elipse, circulo, anel, poligono, caminho, traco, grupo, pivo, empilhar, halo, aplicar, rad } from '../kit/forma.js';
import { recortar, volume, esfera, brilho, arco, listras, pontos, nuvem, estrela4, haloEmAneis, cabo, janelas, sombraDeChao, bruma } from '../kit/detalhe.js';
import { aleatorio } from '../kit/aleatorio.js';
import { ease, entre, chaves, mola, onda, ciclo, cadeia, atrasar, piscada, respirar, vaiEVolta, deriva } from '../kit/anim.js';
import { cenaEmCamadas, reflexosDeLente } from '../kit/paralaxe.js';

const T = (h) => tons(h);

// ---------------------------------------------------------------- prédio rico
function predioRico({ semente = 1, cor = 'anil', cols = 5, lins = 7, nevoa = 0 } = {}) {
  const R = aleatorio(semente), w = 1 + cols * 0.95, h = 3 + lins * 1.9, raiz = grupo('predio-rico');
  const base = COR[cor], hex = (c) => bruma(c, nevoa);
  const partes = [];
  // brilho de janelas acesas que escapa pelas bordas (halo grande atrás do prédio)
  if (nevoa < 0.3) partes.push(halo(w * 0.95, naPaleta('#FFB347'), 0.22, { y: h * 0.55, z: -0.08 }));
  // corpo: volume de 3 tons + faixas de piso + cornija
  partes.push(volume(w, h, nevoa ? tons(hex(base.base)) : base, { raio: 0.14, ancora: [0.5, 0], lado: 'esq' }));
  for (let j = 1; j < lins + 1; j++) partes.push(retangulo(w * 0.98, 0.07, T(base.sombra), { y: 2.4 + (j - 1) * 1.9 - 0.18, ancora: [0.5, 0], grad: 'liso', op: 0.55 }));
  partes.push(retangulo(w * 1.08, 0.32, T(base.luz), { y: h - 0.04, ancora: [0.5, 0], raio: 0.08, grad: 'v' }));
  partes.push(retangulo(w * 1.08, 0.1, T(base.sombra), { y: h - 0.14, ancora: [0.5, 0], grad: 'liso', op: 0.6 }));
  // janelas com estados (acesa, apagada, cortina) e peitoris
  const jan = janelas(w * 0.84, lins * 1.9, cols, lins, semente * 7 + 3, { probAcesa: nevoa ? 0.2 : 0.5, corMoldura: base.sombra });
  jan.position.y = 2.4;
  partes.push(jan);
  // sacadas com grade e plantinha, ares-condicionados, tubo de descida
  for (let k = 0; k < 4; k++) {
    const i = R.inteiro(0, cols - 1), j = R.inteiro(1, lins - 1), x = -w * 0.42 + (i + 0.5) * ((w * 0.84) / cols), y = 2.4 + j * 1.9 - 0.12;
    if (k % 2 === 0) {
      partes.push(retangulo(0.78, 0.09, T(COR.cinza.base), { x, y, ancora: [0.5, 1], z: 0.01, grad: 'v' }));
      for (let g = 0; g < 6; g++) partes.push(retangulo(0.035, 0.34, T(COR.grafite.base), { x: x - 0.34 + g * 0.136, y: y + 0.17, ancora: [0.5, 1], z: 0.011, grad: 'liso' }));
      partes.push(nuvem(7, semente + k, COR.verde, { w: 0.5, h: 0.22, rMin: 0.05, rMax: 0.1, x: x + 0.1, y: y + 0.08, z: 0.012 }));
    } else {
      partes.push(volume(0.5, 0.34, COR.branco, { raio: 0.04, x, y: y - 0.1, z: 0.01 }));
      for (let g = 0; g < 4; g++) partes.push(retangulo(0.3, 0.02, T(COR.cinza.sombra), { x, y: y - 0.2 + g * 0.07, z: 0.013, grad: 'liso' }));
    }
  }
  partes.push(traco([[w / 2 - 0.16, 0.2], [w / 2 - 0.16, h - 0.4]], 0.09, T(COR.cinza.base), { z: 0.015 }));
  // térreo: loja com toldo listrado, porta e vitrine com reflexo
  const toldo = recortar(retangulo(w * 0.62, 0.62, COR.magenta, { y: 2.15, ancora: [0.5, 1], raio: 0.06, grad: 'v', z: 0.02 }), [listras(w, 1, 0, 0.26, 0.26, T(naPaleta('#F4F1FF')), { y: 1.9, z: 0.021 })]);
  partes.push(toldo);
  partes.push(retangulo(w * 0.56, 1.35, T(COR.grafite.base), { y: 0.1, ancora: [0.5, 0], raio: 0.06, z: 0.018 }));
  partes.push(recortar(retangulo(w * 0.34, 1.2, COR.ciano, { x: -w * 0.1, y: 0.16, ancora: [0.5, 0], raio: 0.04, z: 0.02, grad: 'd' }), [listras(1.4, 2, 28, 0.12, 0.34, T(naPaleta('#FFFFFF')), { x: -w * 0.1, y: 0.8, z: 0.021, op: 0.45 })]));
  partes.push(volume(w * 0.16, 1.25, COR.laranja, { x: w * 0.17, y: 0.1, ancora: [0.5, 0], raio: 0.05, z: 0.02 }));
  partes.push(circulo(0.05, T(COR.amarelo.base), { x: w * 0.2, y: 0.7, z: 0.03, grad: 'liso' }));
  // telhado: caixa-d'água, antena com luz que pisca, parabólica
  const topo = grupo('topo', [], { y: h + 0.28 });
  topo.add(volume(1.1, 1.3, COR.cinza, { x: -w * 0.22, y: 0.55, raio: 0.45, ancora: [0.5, 0] }));
  topo.add(elipse(0.58, 0.16, T(COR.cinza.luz), { x: -w * 0.22, y: 1.85, z: 0.01 }));
  for (const sx of [-0.4, 0.4]) topo.add(traco([[-w * 0.22 + sx, 0.55], [-w * 0.22 + sx * 1.15, -0.25]], 0.06, T(COR.grafite.base), { z: -0.01, ponta: 'seca' }));
  topo.add(traco([[w * 0.28, 0], [w * 0.28, 2.4]], 0.07, T(COR.cinza.base), { ponta: 'seca' }));
  topo.add(traco([[w * 0.28 - 0.3, 1.7], [w * 0.28 + 0.3, 1.7]], 0.05, T(COR.cinza.base)));
  const luz = grupo('luz', [halo(0.5, naPaleta('#FF4A5E'), 0.9), circulo(0.07, T(COR.vermelho.base), { grad: 'liso' })], { x: w * 0.28, y: 2.5, z: 0.03 });
  topo.add(luz);
  topo.add(esfera(0.34, COR.branco, { x: w * 0.02, y: 0.45, z: 0.02 }));
  partes.push(topo);
  partes.push(sombraDeChao(w * 1.3, 0.3, { y: 0.02, z: -0.05 }));
  empilhar(raiz, partes, 0.004);
  return { raiz, animar: (t) => { const p = 0.55 + 0.45 * Math.sin(t * 5.2); luz.scale.setScalar(0.7 + 0.5 * p); luz.children[0].material.opacity = 0.25 + 0.75 * p; } };
}

// ---------------------------------------------------------------- planeta rico
function planetaRico({ cor = 'laranja', cor2 = 'magenta', semente = 1 } = {}) {
  const R = aleatorio(semente), r = 1.6, raiz = grupo('planeta-rico');
  const faixa = (y, esp, c, fase) => {
    const pts = [], n = 28;
    for (let i = 0; i <= n; i++) { const x = -r * 1.1 + (r * 2.2 * i) / n; pts.push([x, y + 0.05 * Math.sin(i * 0.9 + fase)]); }
    for (let i = n; i >= 0; i--) { const x = -r * 1.1 + (r * 2.2 * i) / n; pts.push([x, y - esp + 0.06 * Math.sin(i * 0.8 + fase * 1.7)]); }
    return poligono(pts, c, { grad: 'liso', op: 0.85 });
  };
  const bandas = [];
  [[0.95, 0.32, COR[cor2], 0.4], [0.45, 0.4, COR.amarelo, 1.4], [-0.05, 0.3, COR.coral, 2.2], [-0.5, 0.46, COR.roxo, 3.1], [-1.0, 0.32, COR[cor2], 0.8]].forEach(([y, e, c, f]) => bandas.push(grupo('banda', [faixa(y * r * 0.7, e * r * 0.7, c, f)])));
  const tempestade = grupo('tempestade', [elipse(0.46, 0.27, T(COR.vermelho.base), { grad: 'd' }), elipse(0.32, 0.18, T(COR.coral.luz), { grad: 'liso', op: 0.9 }), elipse(0.16, 0.09, T(COR.amarelo.base), { grad: 'liso' })], { x: -0.55, y: -0.2, z: 0.02 });
  const g = recortar(circulo(r, T(COR[cor].sombra), { grad: 'liso' }), [
    circulo(r * 0.97, COR[cor], { x: -0.13, y: 0.15, grad: 'r', forca: 0.55 }), ...bandas, tempestade,
    pontos(70, semente + 5, [COR.amarelo.luz, naPaleta('#FFFFFF'), COR[cor].luz], { w: r * 2, h: r * 2, rMin: 0.01, rMax: 0.03, op: 0.55, z: 0.03 }),
    arco(r * 0.84, r * 0.95, 125, 205, T(COR[cor].luz), { op: 0.75, z: 0.04 }),
    circulo(r * 1.5, T(naPaleta('#2E1A6B')), { x: r * 0.7, y: -r * 0.55, z: 0.05, grad: 'liso', op: 0.5 }),
  ]);
  const ang = -16, aneis = (a0, a1, z) => grupo('aneis', [arco(r * 1.34, r * 1.62, a0, a1, T(COR.areia.base), { grad: 'h' }), arco(r * 1.66, r * 1.74, a0, a1, T(COR.amarelo.luz), { op: 0.85 }), arco(r * 1.8, r * 2.1, a0, a1, T(COR.areia.sombra), { grad: 'h', op: 0.9 })], { rot: ang, esc: [1, 0.3], z });
  const luas = [0, 1].map((i) => {
    const m = grupo('lua', [esfera(0.2 + i * 0.07, i ? COR.turquesa : COR.rosa)]);
    return m;
  });
  const orbita = [];
  for (let i = 0; i < 90; i++) orbita.push([Math.cos((i / 90) * Math.PI * 2) * r * 2.6, Math.sin((i / 90) * Math.PI * 2) * r * 2.6]);
  const orbitas = grupo('orbitas', [traco(orbita.filter((_, i) => i % 6 < 4), 0.018, T(COR.cinza.luz), { grad: 'liso', op: 0.35, ponta: 'seca' })], { rot: ang, esc: [1, 0.4], z: -0.2 });
  const brilhos = [[-2.3, 1.7, 0.22], [2.5, 1.5, 0.16], [-2.7, -1.2, 0.12]].map(([x, y, s]) => estrela4(s, T(COR.amarelo.luz), { x, y, z: 0.3 }));
  empilhar(raiz, [
    pontos(55, semente, [COR.roxo.luz, COR.azul.luz, naPaleta('#FFFFFF')], { w: 7, h: 5, rMin: 0.015, rMax: 0.08, op: 0.5, z: -0.6 }),
    haloEmAneis(r * 1.15, 5, T(COR[cor2].base), 0.07, { z: -0.4 }), orbitas, aneis(0, 180, -0.1), g, aneis(180, 360, 0.2), ...luas, ...brilhos,
  ], 0.004);
  return {
    raiz,
    animar: (t) => {
      bandas.forEach((b, i) => { b.position.x = onda(t, 0.18, 0.1, i * 0.9); });
      tempestade.position.x = -0.55 + onda(t, 0.18, 0.12, 0.7);
      luas.forEach((m, i) => { const a = (t * (0.35 - i * 0.12) + i * 2.1) * Math.PI * 2 * 0.5, x = Math.cos(a) * r * 2.6, y = Math.sin(a) * r * 2.6 * 0.4; const c = Math.cos(rad(ang)), s = Math.sin(rad(ang)); m.position.set(x * c - y * s, x * s + y * c, Math.sin(a) > 0 ? -0.3 : 0.4); });
      brilhos.forEach((b, i) => b.scale.setScalar(0.7 + 0.5 * Math.abs(Math.sin(t * 2.2 + i * 1.7))));
    },
  };
}

// ---------------------------------------------------------------- célula rica
function celulaRica({ cor = 'roxo', membrana = 'laranja', semente = 1 } = {}) {
  const R = aleatorio(semente), r = 3, raiz = grupo('celula-rica');
  const bokeh = [
    pontos(34, semente, [COR.roxo.base, COR.anil.base, COR.magenta.sombra], { w: 11, h: 8, rMin: 0.1, rMax: 0.55, op: 0.28, z: -0.3 }),
    pontos(26, semente + 3, [COR.azul.base, COR.ciano.base], { w: 11, h: 8, rMin: 0.04, rMax: 0.12, op: 0.7, z: -0.25 }),
  ];
  const babados = [];
  for (let i = 0; i < 11; i++) { const a = (i / 11) * Math.PI * 2 + R.faixa(-0.2, 0.2); babados.push(circulo(R.faixa(0.3, 0.46), COR[membrana], { x: Math.cos(a) * (r + 0.1), y: Math.sin(a) * (r + 0.1), grad: 'd', z: 0.001 })); }
  const corpo = recortar(circulo(r, T(COR[cor].sombra), { grad: 'liso' }), [
    circulo(r * 0.96, COR[cor], { x: -0.16, y: 0.18, grad: 'r', forca: 0.6 }),
    anel(r * 0.84, r * 1.02, T(COR[cor].sombra), { grad: 'liso', op: 0.55, z: 0.01 }),
    pontos(46, semente + 9, [COR[cor].luz, naPaleta('#FFFFFF')], { w: r * 1.8, h: r * 1.8, rMin: 0.02, rMax: 0.07, op: 0.35, z: 0.02 }),
  ]);
  // retículo (novelo duplo com sombra deslocada), golgi (arcos empilhados), vesículas, ribossomos
  const novelo = [[-1.9, 0.9], [-1.0, 1.15], [-0.7, 0.55], [-1.5, 0.35], [-1.2, -0.2], [-0.5, -0.1], [-0.4, -0.75], [-1.3, -0.85]];
  const retic = grupo('reticulo', [traco(novelo, 0.2, T(COR.anil.sombra), { x: 0.07, y: -0.07, grad: 'liso', op: 0.8 }), traco(novelo, 0.2, T(COR.rosa.base), { grad: 'liso', z: 0.004 }), traco(novelo, 0.07, T(COR.rosa.luz), { grad: 'liso', z: 0.008, op: 0.8 })], { z: 0.05 });
  const golgi = grupo('golgi', [0, 1, 2, 3].map((i) => arco(0.45 + i * 0.2, 0.58 + i * 0.2, 205, 335, T(i % 2 ? COR.amarelo.base : COR.laranja.base), { z: i * 0.002 })), { x: 0.95, y: -1.35, rot: 20, z: 0.05 });
  const mito = (esc, rot) => {
    const g = grupo('mitocondria', [], { rot, esc, z: 0.06 });
    [[0.8, 0.5, COR.amarelo], [0.68, 0.4, COR.laranja], [0.56, 0.31, COR.rosa], [0.44, 0.23, COR.turquesa]].forEach(([a, b, c], i) => g.add(elipse(a, b, c, { grad: 'v', z: i * 0.002 })));
    for (let i = 0; i < 4; i++) g.add(retangulo(0.07, 0.26, T(COR.rosa.base), { x: -0.2 + i * 0.14, y: -0.02, raio: 0.035, rot: 0, grad: 'liso', z: 0.01 }));
    return g;
  };
  const m1 = mito(1, 12), m2 = mito(0.62, -20);
  m1.position.set(1.15, 0.55, 0.06); m2.position.set(1.7, -0.5, 0.06);
  const vesiculas = [[-0.2, -1.6, 0.22, 'turquesa'], [0.4, 1.7, 0.18, 'rosa'], [-2.0, -0.9, 0.16, 'limao'], [1.9, 1.35, 0.13, 'ciano']].map(([x, y, s, c]) => esfera(s, COR[c], { x, y, z: 0.07 }));
  const ribos = pontos(36, semente + 11, [COR.amarelo.base, COR.coral.base, COR.rosa.luz], { w: r * 1.5, h: r * 1.5, rMin: 0.03, rMax: 0.06, z: 0.055 });
  const arcoLuz = arco(r * 0.8, r * 0.93, 112, 160, T(COR[cor].luz), { op: 0.9, z: 0.09 });
  empilhar(raiz, [...bokeh, ...babados, circulo(r + 0.14, COR[membrana], { grad: 'd' }), corpo, retic, golgi, m1, m2, ...vesiculas, ribos, arcoLuz], 0.004);
  const membranaMesh = raiz.children[bokeh.length + babados.length];
  return {
    raiz,
    animar: (t) => {
      membranaMesh.scale.setScalar(respirar(t, 0.3, 0.018));
      m1.position.set(1.15 + onda(t, 0.2, 0.1), 0.55 + onda(t, 0.17, 0.08, 1), 0.06); m1.rotation.z = rad(12 + onda(t, 0.15, 6));
      m2.position.set(1.7 + onda(t, 0.23, 0.08, 2), -0.5 + onda(t, 0.19, 0.09, 0.5), 0.06); m2.rotation.z = rad(-20 + onda(t, 0.2, 7, 1));
      golgi.rotation.z = rad(20 + onda(t, 0.12, 4)); retic.position.y = onda(t, 0.14, 0.06, 0.3);
      vesiculas.forEach((v, i) => v.scale.setScalar(1 + onda(t, 0.4, 0.04, i)));
      bokeh[0].rotation.z = rad(t * 1.6);
    },
  };
}

// ---------------------------------------------------------------- pessoa rica (articulada, com ação sobreposta)
function pessoaRica({ pele = 'dourada', cabelo = 'preto', camisa = 'magenta', calca = 'anil', estilo = 'curto', semente = 1 } = {}) {
  const raiz = grupo('pessoa-rica'), P = PELE[pele], H = CABELO[cabelo];
  const tubo = (w, h, c, o = {}) => volume(w, h, c, { raio: w / 2, ancora: [0.5, 1], ...o });
  // pernas
  const perna = (sx) => pivo(sx * 0.12, 0.88, [tubo(0.17, 0.52, COR[calca]), pivo(0, -0.5, [tubo(0.155, 0.42, COR[calca], { z: -0.001 }), elipse(0.13, 0.07, T(COR.branco.base), { y: -0.46, x: 0.03, grad: 'v' }), retangulo(0.27, 0.05, T(COR.grafite.base), { y: -0.5, x: 0.03, ancora: [0.5, 0], raio: 0.025, grad: 'liso', z: 0.002 })])]);
  const pernaE = perna(-1), pernaD = perna(1);
  // tronco: camisa com gola, listra e cinto
  const tronco = grupo('tronco', [], { y: 1.2 });
  tronco.add(volume(0.52, 0.66, COR[camisa], { raio: 0.2, ancora: [0.5, 0.5], lado: 'esq' }));
  tronco.add(retangulo(0.55, 0.09, T(COR.grafite.base), { y: -0.28, raio: 0.03, z: 0.003, grad: 'liso' }));
  tronco.add(circulo(0.05, T(COR.amarelo.base), { y: -0.28, z: 0.004, grad: 'liso' }));
  tronco.add(poligono([[-0.1, 0.33], [0.1, 0.33], [0, 0.12]], P, { z: 0.003, grad: 'v' }));
  tronco.add(retangulo(0.38, 0.05, T(COR[camisa].luz), { y: 0.02, x: 0.0, raio: 0.02, grad: 'liso', z: 0.003, op: 0.7 }));
  tronco.add(retangulo(0.38, 0.05, T(COR[camisa].luz), { y: -0.08, raio: 0.02, grad: 'liso', z: 0.003, op: 0.7 }));
  // braços: ombro -> cotovelo -> mão com dedos
  const mao = () => {
    const g = grupo('mao', [elipse(0.075, 0.085, P, { grad: 'd' })]);
    [[-0.05, -0.085, 8], [-0.016, -0.1, 0], [0.02, -0.098, -4], [0.052, -0.08, -12]].forEach(([x, y, rot], i) => g.add(retangulo(0.034, 0.11, P, { x, y, rot, ancora: [0.5, 1], raio: 0.017, grad: 'v', z: -0.002 })));
    g.add(retangulo(0.034, 0.09, P, { x: -0.085, y: -0.01, rot: 55, raio: 0.017, grad: 'liso', z: -0.002 }));
    return g;
  };
  const braco = (sx) => {
    const antebraco = pivo(0, -0.34, [tubo(0.12, 0.34, COR[camisa], { z: -0.002 }), pivo(0, -0.34, [mao()])]);
    return { ombro: pivo(sx * 0.3, 1.45, [tubo(0.14, 0.36, COR[camisa], { lado: sx < 0 ? 'esq' : 'dir' }), antebraco]), antebraco, mao: antebraco.children[1] };
  };
  const bE = braco(-1), bD = braco(1);
  // cabeça: pescoço, orelhas, rosto com volume, cabelo com faixa de luz, sobrancelhas, olhos, nariz, boca, rubor
  const cabeca = pivo(0, 1.66, []);
  cabeca.add(retangulo(0.11, 0.14, T(P.sombra), { y: -0.1, ancora: [0.5, 1], raio: 0.04, grad: 'liso', z: -0.01 }));
  [-1, 1].forEach((s) => { cabeca.add(elipse(0.04, 0.06, P, { x: s * 0.19, y: 0.12, z: -0.005, grad: 'd' })); cabeca.add(elipse(0.02, 0.035, T(P.sombra), { x: s * 0.19, y: 0.12, z: -0.004, grad: 'liso' })); });
  cabeca.add(recortar(elipse(0.2, 0.235, T(P.sombra), { y: 0.14, grad: 'liso' }), [elipse(0.2, 0.232, P, { x: -0.012, y: 0.155, grad: 'r', forca: 0.5 })]));
  // cabelo em coordenadas da cabeça: a LINHA DO CABELO fica acima das sobrancelhas (y > 0.28); olhos em 0.16, sobrancelhas em 0.235
  const cab = H;
  const cabeloG = grupo('cabelo', [], { z: 0.02 });
  if (estilo === 'volumoso') { [[-0.17, 0.37, 0.13], [0.17, 0.37, 0.13], [0, 0.5, 0.17], [-0.1, 0.46, 0.14], [0.1, 0.46, 0.14], [0, 0.44, 0.16]].forEach(([x, y, r], i) => cabeloG.add(circulo(r, cab, { x, y, grad: 'r', z: i * 0.001 }))); }
  else if (estilo === 'coque') { cabeloG.add(elipse(0.215, 0.15, cab, { y: 0.43, grad: 'v' })); cabeloG.add(circulo(0.09, cab, { y: 0.63, z: -0.001, grad: 'r' })); }
  else { cabeloG.add(elipse(0.22, 0.15, cab, { y: 0.43, grad: 'v' })); cabeloG.add(circulo(0.075, cab, { x: -0.13, y: 0.31, grad: 'r', z: -0.001 })); }
  [-1, 1].forEach((s) => cabeloG.add(elipse(0.045, 0.08, cab, { x: s * 0.2, y: 0.26, grad: 'v', z: -0.001 }))); // costeletas, acima das orelhas
  cabeloG.add(arco(0.12, 0.15, 60, 140, T(H.luz), { y: 0.35, z: 0.01, op: 0.9 }));
  cabeca.add(cabeloG);
  cabeca.scale.setScalar(1.18); // estilo de cabeça grande e redonda
  const sobrancelhas = [-1, 1].map((s) => retangulo(0.075, 0.022, T(H.sombra), { x: s * 0.085, y: 0.235, rot: s * -5, raio: 0.011, grad: 'liso', z: 0.03 }));
  const olhos = [-1, 1].map((s) => grupo('olho', [elipse(0.026, 0.034, T(COR.tinta.base), { grad: 'liso' }), circulo(0.009, T(naPaleta('#FFFFFF')), { x: 0.008, y: 0.012, z: 0.001, grad: 'liso' })], { x: s * 0.075, y: 0.16, z: 0.03 }));
  const nariz = elipse(0.026, 0.02, T(P.sombra), { y: 0.095, z: 0.03, grad: 'liso', op: 0.9 });
  const bocaSorriso = caminho([['m', -0.05, 0], ['q', 0, -0.055, 0.05, 0], ['q', 0, -0.018, -0.05, 0], ['z']], T(COR.vermelho.base), { grad: 'v' });
  const bocaO = elipse(0.022, 0.028, T(COR.vermelho.sombra), { grad: 'liso' });
  const boca = grupo('boca', [bocaSorriso, bocaO], { y: 0.03, z: 0.03 });
  cabeca.add(...sobrancelhas, ...olhos, nariz, boca);
  [-1, 1].forEach((s) => cabeca.add(circulo(0.04, T(COR.rosa.base), { x: s * 0.12, y: 0.07, z: 0.025, grad: 'liso', op: 0.28 })));
  const colar = grupo('colar', [], { y: 1.5, z: 0.02 });
  for (let i = 0; i < 7; i++) { const a = rad(205 + i * 22); colar.add(circulo(0.022, T(naPaleta('#FFFFFF')), { x: Math.cos(a) * 0.14, y: Math.sin(a) * 0.1, grad: 'd', z: 0.001 * i })); }
  empilhar(raiz, [sombraDeChao(0.9, 0.3, { z: -0.1 }), pernaE, pernaD, bE.ombro, tronco, colar, bD.ombro, cabeca], 0.006);
  bE.ombro.position.z -= 0.05;
  return {
    raiz,
    animar: (t) => {
      const resp = respirar(t, 0.32, 0.012);
      tronco.scale.set(resp, 1 / resp, 1);
      // aceno: o ombro lidera; cotovelo e mão atrasam e passam do ponto (ação sobreposta + mola)
      const ciclo2 = ciclo(t, 2.4), subida = entre(ciclo2, 0, 0.3, ease.out) * (1 - entre(ciclo2, 0.85, 1, ease.inOut));
      const [a, b, c] = cadeia(ciclo2, 3, (u) => subida * 0 + (u < 0.3 ? mola(u * 1.6) : 1 - entre(u, 0.85, 1)), { atraso: 0.07 });
      // o braço do lado direito da tela abre para FORA e sobe (rotação anti-horária); o cotovelo dobra pouco e a mão acena
      bD.ombro.rotation.z = rad(150 * a + 4);
      bD.antebraco.rotation.z = rad(8 * b + onda(t, 2.6, 14 * subida, 0.6));
      bD.mao.rotation.z = rad(onda(t, 2.6, 18 * subida, 1.1));
      bE.ombro.rotation.z = rad(8 + onda(t, 0.32, 2, 0.5));
      // cabeça segue o tronco com atraso; piscada; troca da boca
      cabeca.rotation.z = rad(onda(t - 0.12, 0.32, 2.2, 0.5) + 3 * subida);
      cabeca.position.y = 1.66 + onda(t - 0.08, 0.32, 0.008);
      const pisca = piscada(t, 3.2, 0.16, 0.5);
      olhos.forEach((o) => { o.scale.y = 1 - 0.92 * pisca; });
      boca.children[0].visible = Math.floor(t * 0.5) % 3 !== 2; boca.children[1].visible = !boca.children[0].visible;
      raiz.position.x = onda(t, 0.16, 0.03);
      pernaE.rotation.z = rad(onda(t, 0.16, 1.6)); pernaD.rotation.z = rad(onda(t, 0.16, -1.6));
    },
  };
}

// ---------------------------------------------------------------- cena em camadas com paralaxe
function cenaParalaxe({ semente = 1 } = {}) {
  const R = aleatorio(semente), W = 26;
  const mk = (n, f) => { const g = grupo('c'); for (let i = 0; i < n; i++) g.add(f(i)); return g; };
  const ceu = grupo('ceu', [retangulo(W * 2, 22, T(FUNDO.aurora), { grad: 'v', forca: 0.9, z: -0.1 }), retangulo(W * 2, 12, T(naPaleta('#FF9A5C')), { y: -5, grad: 'v', forca: 0.6, op: 0.7 }), halo(7, naPaleta('#FFD36B'), 0.7, { x: 7, y: 2.2, z: 0 })]);
  const nuvens = grupo('nuvens', [nuvem(34, semente, COR.rosa, { w: 9, h: 1.4, rMin: 0.35, rMax: 0.9, x: -7, y: 5.4, op: 0.9 }), nuvem(26, semente + 2, COR.laranja, { w: 8, h: 1.2, rMin: 0.3, rMax: 0.8, x: 8, y: 4.2, op: 0.85 })]);
  const longe = mk(15, (i) => { const x = -W + i * 3.6 + R.faixa(-0.6, 0.6), h = R.faixa(3, 9); return grupo('b', [retangulo(R.faixa(1.6, 2.6), h, T(bruma(COR.roxo.base, 0.85, naPaleta('#FFD9B0'))), { x, y: -4.2, ancora: [0.5, 0], raio: 0.1, grad: 'v', op: 0.9 })]); });
  const meio = mk(7, (i) => { const p = predioRico({ semente: semente * 10 + i, cor: ['anil', 'magenta', 'roxo', 'coral', 'azul'][i % 5], cols: 3 + (i % 3), lins: 5 + (i % 4), nevoa: 0.4 }); return aplicar(p.raiz, { x: -W * 0.85 + i * 6.2 + R.faixa(-0.5, 0.5), y: -4.5, esc: 0.62 }); });
  const perto = mk(4, (i) => { const p = predioRico({ semente: semente * 20 + i, cor: ['magenta', 'laranja', 'anil', 'coral'][i], cols: 5, lins: 7 + (i % 2) * 2 }); return aplicar(p.raiz, { x: -W * 0.7 + i * 12 + R.faixa(-1, 1), y: -5.2 }); });
  const folhas = grupo('folhas', [nuvem(60, semente + 4, COR.verde, { w: 12, h: 4.2, rMin: 0.45, rMax: 1.2, x: -9, y: -9 }), nuvem(50, semente + 6, COR.turquesa, { w: 10, h: 3.8, rMin: 0.4, rMax: 1.1, x: 10, y: -9.4 })]);
  const cena = cenaEmCamadas({
    camadas: [{ nome: 'ceu', raiz: ceu, d: 20 }, { nome: 'nuvens', raiz: nuvens, d: 12, animar: (t) => { nuvens.position.x = 1.2 * Math.sin(t * 0.19); } }, { nome: 'longe', raiz: longe, d: 6 }, { nome: 'meio', raiz: meio, d: 2.5 }, { nome: 'perto', raiz: perto, d: 0 }, { nome: 'folhas', raiz: folhas, d: -0.9 }],
    camera: (t) => deriva(t, { ax: 2.2, ay: 0.5, az: 0.28, hz: 0.07, roll: 0.5 }),
  });
  const reflexos = reflexosDeLente([7, 2.2], 5, { tamanho: 0.9 });
  cena.raiz.add(reflexos.raiz);
  reflexos.raiz.position.z = 5;
  const anim = cena.animar;
  cena.animar = (t) => { anim(t); const c = deriva(t, { ax: 2.2, ay: 0.5, az: 0.28, hz: 0.07, roll: 0.5 }); reflexos.animar(c); };
  return cena;
}

export const familia = {
  id: '_exemplo_v2',
  nome: 'Exemplares v2 (nível profissional)',
  itens: {
    'predio-rico': { descricao: 'Prédio com volume de 3 tons, faixas de piso, janelas em estados, sacadas, loja com toldo, caixa-d\'água, antena com luz que pisca e brilho nas janelas.', criar: predioRico, variantes: [{ semente: 1, cor: 'anil' }, { semente: 2, cor: 'magenta', cols: 4, lins: 6 }, { semente: 3, cor: 'laranja', cols: 6, lins: 8 }], quadros: [0, 0.3], celula: [420, 520] },
    'planeta-rico': { descricao: 'Gigante gasoso com faixas ondulantes, tempestade, brilho de borda, anéis que passam atrás e na frente, luas em órbita, bokeh e brilhos.', criar: planetaRico, variantes: [{ cor: 'laranja', cor2: 'magenta' }, { cor: 'turquesa', cor2: 'roxo' }, { cor: 'rosa', cor2: 'azul' }], quadros: [0, 2.5], celula: [440, 440] },
    'celula-rica': { descricao: 'Célula em corte: membrana com babados, citoplasma com volume, mitocôndrias em anéis, retículo em novelo duplo, golgi, vesículas e ribossomos.', criar: celulaRica, variantes: [{ cor: 'roxo', membrana: 'laranja' }, { cor: 'azul', membrana: 'magenta' }, { cor: 'turquesa', membrana: 'amarelo' }], quadros: [0, 3], celula: [440, 440], fundo: 'violeta' },
    'pessoa-rica': { descricao: 'Pessoa articulada: aceno com ação sobreposta (ombro, cotovelo e mão atrasam), cabeça que segue, piscada, troca da boca, respiração.', criar: pessoaRica, variantes: [{ pele: 'dourada', cabelo: 'preto', camisa: 'magenta', estilo: 'curto' }, { pele: 'ebano', cabelo: 'preto', camisa: 'turquesa', estilo: 'volumoso', calca: 'anil' }, { pele: 'clara', cabelo: 'ruivo', camisa: 'amarelo', estilo: 'coque', calca: 'roxo' }], quadros: [0, 0.35, 0.7, 1.1], celula: [360, 520], fundo: 'violeta' },
    'cena-paralaxe': { descricao: 'Cidade em 6 camadas (céu, nuvens, prédios longe, meio e perto, folhagem) com bruma, câmera em deriva com zoom e paralaxe, reflexos de lente.', criar: cenaParalaxe, variantes: [{ semente: 1 }, { semente: 4 }], quadros: [0, 3, 6, 9, 12], celula: [560, 340], enquadrar: [-9, -7, 9, 7] },
  },
};
