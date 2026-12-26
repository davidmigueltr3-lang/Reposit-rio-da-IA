// `radar`, `visao-noturna` e `visao-termica`: o que o robô "vê" além do olho humano, como telas circulares de instrumento.
// Cada tela tem moldura de metal, vidro com reflexo, linhas de varredura, cantos de mira (sem texto) e cenas ORIGINAIS e genéricas:
// as pessoas são silhuetas sem rosto, os veículos e prédios são inventados, não há emblema nem lugar real.
//
// FIEL: o radar varre em círculo e cada eco acende quando o feixe passa e apaga devagar depois (persistência de fósforo);
//       a visão noturna é monocromática e verde porque o intensificador de imagem pinta em um único tom (a "mancha" de ruído é o grão real);
//       a visão térmica mostra calor, não luz: o que está quente fica claro (amarelo, branco) e o frio fica escuro (roxo, azul),
//       e o calor aparece através de galhos finos e vaza em halo ao redor do corpo.
// ESTILIZADO: alcance, escala e cores são ilustrativos (o radar não tem números, a barra térmica não tem escala em graus);
//       cenas simplificadas para ler em tela de celular; nenhuma especificação de equipamento real.
//
// PLANO DE ANIMAÇÃO (loop fechado de 4,8 s):
//   radar ........... o feixe gira (4,8 s) com rastro de 16 fatias que se apagam; ecos acendem quando o feixe passa e decaem; anel externo pisca
//   visao-noturna ... a cena anda de leve (câmera de mão), o mato balança em cadeia, a estrela cintila, o ruído troca a cada 0,1 s,
//                     o ganho automático pulsa, a mira fecha sobre o alvo por mola e fica
//   visao-termica ... o calor respira (halos e camadas em fases diferentes), a fumaça quente sobe, a mira acompanha o ponto mais quente,
//                     a barra de cores acende o degrau do ponto medido
import { COR, tons, mistura, naPaleta, grupo, pivo, circulo, elipse, retangulo, anel, poligono, caminho, traco, halo, fatia, rad, recortar, volume, esfera, arco, listras, pontos, nuvem, aleatorio, daPeca,
  MIL, LUZ, TAU, lim } from './robo_base.js';
import { ease, ciclo, onda, cadeia, vaiEVolta, surgeESome, entre, mola } from '../kit/anim.js';

const PERIODO = 4.8;
const hz = (p) => 1 / p;
const O = (h) => tons(h);
const gr = (a, b, u) => mistura(a, b, u);

// Moldura de instrumento: caixa redonda de metal com parafusos, marcas de graus e vidro com reflexo. Devolve { raiz, r } com a tela já recortável.
function moldura(r, { cor = MIL.noite, marcas = 48, parafusos = true } = {}) {
  const g = grupo('moldura');
  const t = tons(cor), a = tons(MIL.aco);
  g.add(circulo(r * 1.1, t.sombra, { grad: 'liso', z: -0.02 }));
  g.add(circulo(r * 1.08, cor, { x: -r * 0.02, y: r * 0.03, grad: 'r', forca: 0.5, z: -0.015 }));
  g.add(anel(r * 1.0, r * 1.07, a.luz, { grad: 'd', z: 0.2 }));
  g.add(anel(r * 1.0, r * 1.02, a.sombra, { grad: 'liso', z: 0.201, op: 0.8 }));
  for (let i = 0; i < marcas; i++) {
    const ang = (i / marcas) * TAU, grande = i % 4 === 0;
    g.add(retangulo(grande ? 0.035 : 0.018, grande ? 0.1 : 0.055, a.luz, { x: Math.cos(ang) * r * 1.075, y: Math.sin(ang) * r * 1.075, rot: (ang * 180) / Math.PI - 90, z: 0.21, grad: 'liso', op: grande ? 0.95 : 0.6 }));
  }
  if (parafusos) for (const [sx, sy] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) {
    const x = sx * r * 0.86 * Math.SQRT1_2 * 1.28, y = sy * r * 0.86 * Math.SQRT1_2 * 1.28;
    g.add(circulo(r * 0.045, a.sombra, { x, y, z: 0.02, grad: 'liso' }));
    g.add(circulo(r * 0.032, a.base, { x: x - 0.004, y: y + 0.004, z: 0.021, grad: 'r' }));
    g.add(retangulo(r * 0.05, r * 0.01, t.sombra, { x, y, rot: 35, z: 0.022, grad: 'liso' }));
  }
  return g;
}

// Vidro: reflexo grande e fino por cima de tudo (arco claro e mancha de luz).
function vidro(r) {
  const g = grupo('vidro', [], { z: 0.3 });
  g.add(arco(r * 0.84, r * 0.9, 108, 168, tons(naPaleta('#FFFFFF')), { op: 0.1, grad: 'liso' }));
  g.add(elipse(r * 0.42, r * 0.17, tons(naPaleta('#FFFFFF')), { x: -r * 0.36, y: r * 0.56, rot: 38, grad: 'liso', op: 0.035 }));
  g.add(circulo(r * 0.05, tons(naPaleta('#FFFFFF')), { x: -r * 0.64, y: r * 0.5, grad: 'liso', op: 0.45 }));
  return g;
}

// Cantos de mira (4 "L") e cruz central, sem texto.
function mira(r, cor, { recuo = 0.5, tam = 0.18, esp = 0.022 } = {}) {
  const g = grupo('mira');
  const cantos = [];
  for (const [sx, sy] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) {
    const c = grupo('canto', [
      retangulo(tam, esp, cor, { x: -sx * tam / 2, y: 0, grad: 'liso', raio: esp / 2 }),
      retangulo(esp, tam, cor, { x: 0, y: -sy * tam / 2, grad: 'liso', raio: esp / 2 }),
    ], { x: sx * recuo, y: sy * recuo });
    cantos.push(c); g.add(c);
  }
  g.userData.cantos = cantos;
  g.userData.recuo = recuo;
  return g;
}

// Silhueta de pessoa (genérica, sem rosto, sem identidade). Origem nos pés, altura h. Só formas planas (pode ser recortada por máscara).
export function silhueta(h, cor, { pose = 'em-pe' } = {}) {
  const g = grupo('silhueta');
  const t = typeof cor === 'string' ? tons(cor) : cor;
  const c = t.base;
  const cab = h * 0.075, pesc = h * 0.04;
  const yQuadril = h * 0.5, yOmbro = h * 0.8;
  const torso = poligono([[-h * 0.1, yOmbro], [h * 0.1, yOmbro], [h * 0.085, yQuadril], [-h * 0.085, yQuadril]], t, { grad: 'v', forca: 0.4 });
  g.add(torso);
  g.add(retangulo(pesc * 1.3, h * 0.05, c, { y: yOmbro + h * 0.015, ancora: [0.5, 0], grad: 'liso' }));
  g.add(elipse(cab * 0.92, cab * 1.08, t, { y: yOmbro + h * 0.09, grad: 'd' }));
  if (pose === 'agachado') {
    g.add(traco([[-h * 0.02, yQuadril], [h * 0.12, h * 0.3], [h * 0.04, 0.02]], h * 0.075, c, { grad: 'liso' }));
    g.add(traco([[h * 0.03, yQuadril], [h * 0.2, h * 0.26], [h * 0.12, 0.02]], h * 0.07, t.sombra, { grad: 'liso', z: -0.002 }));
    g.add(traco([[-h * 0.09, yOmbro - h * 0.02], [h * 0.1, h * 0.55], [h * 0.22, h * 0.52]], h * 0.05, c, { grad: 'liso' }));
  } else {
    g.add(traco([[-h * 0.04, yQuadril], [-h * 0.05, h * 0.25], [-h * 0.06, 0.01]], h * 0.075, c, { grad: 'liso' }));
    g.add(traco([[h * 0.04, yQuadril], [h * 0.06, h * 0.25], [h * 0.07, 0.01]], h * 0.07, t.sombra, { grad: 'liso', z: -0.002 }));
    g.add(traco([[-h * 0.1, yOmbro - h * 0.02], [-h * 0.12, h * 0.6], [-h * 0.11, h * 0.46]], h * 0.05, c, { grad: 'liso' }));
    g.add(traco([[h * 0.1, yOmbro - h * 0.02], [h * 0.13, h * 0.6], [h * 0.12, h * 0.46]], h * 0.05, t.sombra, { grad: 'liso', z: -0.002 }));
  }
  g.add(elipse(h * 0.085, h * 0.12, t.sombra, { x: -h * 0.13, y: h * 0.67, rot: 8, grad: 'liso', z: -0.003 })); // mochila
  return g;
}

// ---------------------------------------------------------------- radar
const COR_RADAR = { verde: LUZ.radar, ambar: LUZ.ambar, ciano: LUZ.visao };

export function criarRadar({ cor = 'verde', aneis = 4, semente = 1, relevo = true } = {}) {
  const R = aleatorio(semente), L = COR_RADAR[cor] || LUZ.radar, tl = tons(L.base);
  const raiz = grupo('radar');
  const r = 1.3;
  raiz.add(daPeca(halo(r * 1.55, L.base, 0.28, { z: -0.1 })));
  raiz.add(moldura(r));
  const tela0 = mistura(L.sombra, naPaleta('#02060A'), 0.78), telaC = mistura(L.sombra, naPaleta('#02060A'), 0.55);
  const filhos = [circulo(r * 0.98, telaC, { x: -0.02, y: 0.03, grad: 'r', forca: 0.7, z: 0.001 })];
  // relevo do terreno (manchas fracas) e ruído de fundo
  if (relevo) {
    for (let i = 0; i < 4; i++) filhos.push(daPeca(nuvem(10, semente * 7 + i, tl.sombra, { w: R.faixa(0.7, 1.2), h: R.faixa(0.35, 0.6), rMin: 0.05, rMax: 0.14, x: R.faixa(-0.7, 0.7), y: R.faixa(-0.7, 0.7), z: 0.002, op: 0.28 })));
  }
  filhos.push(daPeca(pontos(90, semente + 2, [tl.base, tl.luz], { w: r * 1.9, h: r * 1.9, rMin: 0.006, rMax: 0.014, op: 0.35, z: 0.003 })));
  // anéis de distância, cruz, marcas de grau
  for (let i = 1; i <= aneis; i++) filhos.push(anel((r * 0.96 * i) / aneis - 0.011, (r * 0.96 * i) / aneis + 0.011, tl.base, { z: 0.004, grad: 'liso', op: i === aneis ? 0.7 : 0.4 }));
  filhos.push(retangulo(r * 2, 0.012, tl.base, { z: 0.004, grad: 'liso', op: 0.35 }), retangulo(0.012, r * 2, tl.base, { z: 0.004, grad: 'liso', op: 0.35 }));
  for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU + Math.PI / 12; filhos.push(retangulo(r * 1.0, 0.006, tl.base, { rot: (a * 180) / Math.PI, z: 0.004, grad: 'liso', op: 0.14 })); }
  // feixe: 16 fatias com rastro que se apaga, mais a linha de ponta
  const feixe = grupo('feixe', [], { z: 0.01 });
  const NF = 16;
  for (let i = 0; i < NF; i++) feixe.add(fatia(r * 0.98, i * 3.2, (i + 1) * 3.2 + 0.4, L.base, { grad: 'liso', op: 0.55 * Math.pow(1 - i / NF, 1.7) + 0.02, z: i * 0.0001 }));
  const ponta = retangulo(r * 0.98, 0.028, tl.luz, { x: r * 0.49, z: 0.02, grad: 'liso', op: 0.95 });
  feixe.add(ponta);
  filhos.push(feixe);
  // ecos: cada um acende quando o feixe passa e decai devagar
  const ecos = [];
  for (let i = 0; i < 8; i++) {
    const ang = R.faixa(0, 360), dist = R.faixa(0.22, 0.92) * r * 0.96, a = rad(ang);
    const e = grupo('eco', [daPeca(halo(0.18, L.base, 1, { z: 0.01 })), circulo(0.04 + R.faixa(0, 0.025), tl.luz, { z: 0.02, grad: 'r' }), circulo(0.02, tons(naPaleta('#FFFFFF')), { z: 0.021, grad: 'liso' })], { x: Math.cos(a) * dist, y: Math.sin(a) * dist, z: 0.012 });
    ecos.push({ g: e, ang }); filhos.push(e);
  }
  filhos.push(circulo(0.035, tl.luz, { z: 0.03, grad: 'liso' }), anel(0.06, 0.07, tl.base, { z: 0.03, grad: 'liso', op: 0.7 }));
  // linhas de varredura finas e vinheta
  filhos.push(listras(r * 2, r * 2, 0, 0.012, 0.045, tons(naPaleta('#000000')), { z: 0.04, op: 0.22, rot: 90 }));
  filhos.push(anel(r * 0.7, r * 1.02, tons(naPaleta('#000000')), { z: 0.05, grad: 'liso', op: 0.32 }));
  raiz.add(recortar(circulo(r, tela0, { grad: 'liso' }), filhos));
  raiz.add(vidro(r));
  // luzes de estado na moldura (três bolinhas)
  const lamp = [0, 1, 2].map((i) => circulo(0.045, tons(i === 0 ? LUZ.alerta : i === 1 ? LUZ.ambar : L).base, { x: -0.18 + i * 0.18, y: -r * 1.2, z: 0.25, grad: 'r', proprio: true }));
  lamp.forEach((l) => raiz.add(l));
  const animar = (t) => {
    const u = ciclo(t, PERIODO), ang = 90 - 360 * u; // gira no sentido horário
    feixe.rotation.z = rad(ang);
    ecos.forEach(({ g, ang: a }) => {
      const passou = ((((ang - a) % 360) + 360) % 360) / 360; // quanto da volta já andou desde que o feixe passou por aqui (decai)
      const v = Math.exp(-passou * 4.2) * ease.suave(lim(passou / 0.04)) * (1 - ease.suave(lim((passou - 0.8) / 0.2)));
      const pulso = 1 + 0.18 * Math.sin(TAU * (t * hz(1.2) + a / 90));
      g.scale.setScalar(0.35 + v * 0.8 * pulso);
      g.children.forEach((c) => { if (c.material) c.material.opacity = Math.min(1, 0.04 + v); });
    });
    lamp.forEach((l, i) => { l.material.opacity = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(TAU * (t * hz(1.2)) + i * 1.9)); });
  };
  return { raiz, animar };
}

// ---------------------------------------------------------------- visão noturna
const TINTAS = {
  verde: [naPaleta('#02130A'), naPaleta('#0B3A1B'), naPaleta('#1F7A3A'), naPaleta('#4DD36E'), naPaleta('#B5FFC5')],
  cinza: [naPaleta('#050608'), naPaleta('#222629'), naPaleta('#5C6368'), naPaleta('#A5ACB3'), naPaleta('#F2F5F7')],
  ambar: [naPaleta('#140A02'), naPaleta('#40230A'), naPaleta('#8A5218'), naPaleta('#E39A33'), naPaleta('#FFE0A8')],
};

export function criarNoturna({ cena = 'floresta', tinta = 'verde', semente = 1 } = {}) {
  const R = aleatorio(semente), P = TINTAS[tinta] || TINTAS.verde;
  const V = (u) => { const k = Math.min(P.length - 1.0001, Math.max(0, u * (P.length - 1))), i = Math.floor(k); return mistura(P[i], P[i + 1], k - i); };
  const T = (u) => tons(V(u));
  const r = 1.3, raiz = grupo('visao-noturna');
  raiz.add(daPeca(halo(r * 1.5, V(0.6), 0.25, { z: -0.1 })));
  raiz.add(moldura(r, { marcas: 36 }));
  const mundo = grupo('mundo');
  // céu em degradê (faixas) e lua com halo
  for (let i = 0; i < 6; i++) mundo.add(retangulo(r * 2.4, r * 0.5, T(0.2 + i * 0.05), { y: r * 1.0 - i * r * 0.32, grad: 'liso', z: i * 0.0002 }));
  mundo.add(daPeca(halo(0.7, V(0.8), 0.6, { x: 0.55, y: 0.78, z: 0.003 })));
  mundo.add(circulo(0.1, T(0.95), { x: 0.55, y: 0.78, z: 0.004, grad: 'r' }));
  const estrelas = [0, 1].map((i) => daPeca(pontos(46, semente + i, [V(0.9), V(0.7)], { w: r * 2.2, h: r * 1.0, rMin: 0.006, rMax: 0.016, y: 0.8, z: 0.004, op: 0.9 })));
  estrelas.forEach((e) => mundo.add(e));
  // morros ao longe (com bruma) e plano do meio
  const morro = (y, amp, fase, u, z) => { const p = [[-r * 1.3, -r * 1.3]]; for (let i = 0; i <= 16; i++) p.push([-r * 1.3 + (r * 2.6 * i) / 16, y + amp * Math.sin(i * 0.8 + fase) + amp * 0.5 * Math.sin(i * 2.1 + fase * 3)]); p.push([r * 1.3, -r * 1.3]); return poligono(p, T(u), { grad: 'v', forca: 0.35, z }); };
  mundo.add(morro(0.12, 0.1, 0.5, 0.36, 0.01));
  mundo.add(morro(-0.12, 0.08, 2, 0.28, 0.02));
  const balanco = [];
  const arvore = (x, y, esc, u) => {
    const a = pivo(x, y, [
      retangulo(0.07 * esc, 0.6 * esc, T(u * 0.7), { ancora: [0.5, 0], grad: 'liso' }),
      daPeca(nuvem(18, semente * 11 + Math.round(x * 10), T(u), { w: 0.62 * esc, h: 0.55 * esc, rMin: 0.07 * esc, rMax: 0.16 * esc, y: 0.7 * esc, z: 0.001 })),
    ], { z: 0.03 });
    balanco.push(a); mundo.add(a); return a;
  };
  let alvo = { x: 0.1, y: -0.5, h: 0.78 }, pessoa = true;
  if (cena === 'floresta') {
    arvore(-1.0, -0.6, 1.5, 0.12); arvore(-0.55, -0.55, 1.1, 0.14); arvore(0.85, -0.58, 1.3, 0.13); arvore(1.15, -0.62, 1.7, 0.1);
    mundo.add(daPeca(nuvem(14, semente + 31, T(0.34), { w: 2.6, h: 0.3, rMin: 0.1, rMax: 0.22, y: -0.55, z: 0.025, op: 0.8 })));
  } else if (cena === 'deserto') {
    mundo.add(poligono([[-1.4, -0.2], [-0.6, -0.05], [0.2, -0.28], [0.9, -0.1], [1.4, -0.25], [1.4, -1.4], [-1.4, -1.4]], T(0.3), { grad: 'v', forca: 0.4, z: 0.03 }));
    mundo.add(poligono([[-1.4, -0.6], [-0.3, -0.38], [0.6, -0.62], [1.4, -0.5], [1.4, -1.4], [-1.4, -1.4]], T(0.2), { grad: 'v', forca: 0.4, z: 0.035 }));
    // caminhão parado (silhueta inventada)
    const cam = grupo('caminhao', [retangulo(0.55, 0.26, T(0.1), { x: -0.1, y: 0.13, raio: 0.02, grad: 'liso' }), retangulo(0.25, 0.2, T(0.12), { x: 0.28, y: 0.1, raio: 0.04, grad: 'liso' }), retangulo(0.1, 0.07, T(0.7), { x: 0.34, y: 0.15, grad: 'liso', op: 0.9 }), circulo(0.07, T(0.06), { x: -0.25, y: 0.0, grad: 'liso' }), circulo(0.07, T(0.06), { x: 0.28, y: 0.0, grad: 'liso' })], { x: 0.78, y: -0.37, z: 0.04 });
    mundo.add(cam);
    alvo = { x: -0.45, y: -0.52, h: 0.7 };
  } else {
    // ruína de prédio com janelas acesas e uma pessoa na janela
    const pr = grupo('ruina', [], { x: 0.45, y: -0.55, z: 0.03 });
    pr.add(poligono([[-0.55, 0], [-0.55, 0.9], [-0.3, 0.98], [-0.2, 0.86], [0.05, 1.0], [0.3, 0.9], [0.55, 0.94], [0.55, 0]], T(0.1), { grad: 'v', forca: 0.3 }));
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
      const acesa = R.sim(0.35), x = -0.36 + i * 0.36, y = 0.18 + j * 0.27;
      pr.add(retangulo(0.17, 0.17, T(acesa ? 0.78 : 0.03), { x, y, grad: 'liso', z: 0.002 }));
      if (acesa) pr.add(daPeca(halo(0.22, V(0.8), 0.7, { x, y, z: 0.001 })));
    }
    mundo.add(pr);
    mundo.add(morro(-0.62, 0.03, 4, 0.12, 0.05));
    alvo = { x: -0.7, y: -0.6, h: 0.7 };
  }
  // pessoa-alvo (silhueta clara: a luz infravermelha reflete na roupa) meio escondida por um arbusto
  const fig = silhueta(alvo.h, T(0.98), { pose: cena === 'predio' ? 'em-pe' : 'agachado' });
  fig.position.set(alvo.x, alvo.y, 0.06);
  mundo.add(fig);
  const mato = pivo(alvo.x + 0.04, alvo.y - 0.05, [daPeca(nuvem(18, semente + 5, T(0.08), { w: 0.7, h: 0.26, rMin: 0.05, rMax: 0.12, y: 0.06, z: 0.001 }))], { z: 0.09 });
  balanco.push(mato); mundo.add(mato);
  const matoE = pivo(-0.8, -0.78, [daPeca(nuvem(26, semente + 9, T(0.05), { w: 1.2, h: 0.5, rMin: 0.07, rMax: 0.18, y: 0.2, z: 0.001 }))], { z: 0.2 });
  const matoD = pivo(0.85, -0.8, [daPeca(nuvem(26, semente + 13, T(0.05), { w: 1.2, h: 0.5, rMin: 0.07, rMax: 0.18, y: 0.2, z: 0.001 }))], { z: 0.2 });
  balanco.push(matoE, matoD); mundo.add(matoE, matoD);
  mundo.add(daPeca(nuvem(14, semente + 17, T(0.4), { w: 2.8, h: 0.2, rMin: 0.12, rMax: 0.28, y: -0.45, z: 0.06, op: 0.35 })));

  // interface: mira, cantos que fecham sobre o alvo, escala de horizonte, bateria; grão, linhas e vinheta
  const filhos = [mundo];
  const m = mira(0.34, T(0.92), { recuo: 0.3, tam: 0.12, esp: 0.018 });
  m.position.set(alvo.x, alvo.y + alvo.h * 0.5, 0.4);
  filhos.push(m);
  const cruz = grupo('cruz', [retangulo(0.2, 0.012, T(0.9), { x: -0.2, grad: 'liso' }), retangulo(0.2, 0.012, T(0.9), { x: 0.2, grad: 'liso' }), retangulo(0.012, 0.2, T(0.9), { y: -0.2, grad: 'liso' }), retangulo(0.012, 0.2, T(0.9), { y: 0.2, grad: 'liso' }), circulo(0.012, T(0.95), { grad: 'liso' }), anel(0.05, 0.058, T(0.85), { grad: 'liso', op: 0.7 })], { z: 0.41 });
  filhos.push(cruz);
  const hor = grupo('horizonte', [], { z: 0.41 });
  for (let i = -5; i <= 5; i++) hor.add(retangulo(i % 5 === 0 ? 0.12 : 0.06, 0.012, T(0.85), { x: i * 0.11, y: 1.08, grad: 'liso', op: 0.85 }));
  hor.add(poligono([[-0.04, 0.98], [0.04, 0.98], [0, 1.02]], T(0.95), { grad: 'liso' }));
  filhos.push(hor);
  const bateria = grupo('bateria', [retangulo(0.36, 0.1, T(0.7), { grad: 'liso', raio: 0.02, op: 0.9 }), retangulo(0.32, 0.06, T(0.04), { grad: 'liso', z: 0.001, raio: 0.012 })], { x: -0.9, y: -0.95, z: 0.41 });
  const cels = [0, 1, 2, 3].map((i) => retangulo(0.065, 0.05, T(0.92), { x: -0.115 + i * 0.077, grad: 'liso', z: 0.002, raio: 0.01 }));
  cels.forEach((c) => bateria.add(c));
  filhos.push(bateria);
  const graos = [0, 1, 2].map((i) => { const p = daPeca(pontos(130, semente + 40 + i, [V(0.7), V(0.95), V(0.5)], { w: r * 2.2, h: r * 2.2, rMin: 0.005, rMax: 0.016, z: 0.3, op: 0.45 })); filhos.push(p); return p; });
  const linhas = listras(r * 2.4, r * 2.4, 0, 0.012, 0.043, tons(naPaleta('#000000')), { z: 0.31, op: 0.22, rot: 90 });
  filhos.push(linhas);
  filhos.push(anel(r * 0.72, r * 1.03, tons(naPaleta('#000000')), { z: 0.32, grad: 'liso', op: 0.4 }));
  const ganho = circulo(r * 1.0, T(0.95), { z: 0.33, grad: 'liso', op: 0.0, proprio: true });
  filhos.push(ganho);
  raiz.add(recortar(circulo(r, T(0.02), { grad: 'liso' }), filhos));
  raiz.add(vidro(r));
  const animar = (t) => {
    // câmera de mão: o mundo anda de leve; o mato balança em cadeia; a lua e as estrelas cintilam
    mundo.position.set(onda(t, hz(PERIODO), 0.035), onda(t, hz(PERIODO / 2), 0.02, 0.8), 0);
    mundo.scale.setScalar(1.02 + 0.012 * Math.sin(TAU * t * hz(PERIODO)));
    balanco.forEach((b, i) => { b.rotation.z = rad(onda(t - i * 0.1, hz(2.4), 2.2, i * 0.7)); });
    estrelas.forEach((e, i) => { e.material.opacity = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(TAU * t * hz(1.6) + i * Math.PI)); });
    fig.position.y = alvo.y + 0.01 * Math.sin(TAU * t * hz(2.4));
    // ruído: três quadros de grão em rodízio (muda a cada 0,1 s); linhas andam um passo e voltam, sem pulo
    const q = Math.floor(t * 10) % 3;
    graos.forEach((g, i) => { g.visible = i === q; });
    linhas.position.y = ciclo(t, 0.8) * 0.055;
    // ganho automático pulsa; a mira fecha sobre o alvo por mola, fica, e reabre antes do laço fechar
    ganho.material.opacity = 0.05 * Math.max(0, Math.sin(TAU * t * hz(2.4)));
    const u = t % PERIODO, fecha = mola(u - 1.0, { freq: 8, amort: 5 }) * (1 - entre(u, 4.1, 4.6, ease.suave));
    const k = 1 + 0.9 * (1 - Math.min(1.08, fecha));
    m.userData.cantos.forEach((c, i) => { const sx = i % 2 ? 1 : -1, sy = i < 2 ? 1 : -1; c.position.set(sx * m.userData.recuo * k, sy * m.userData.recuo * k, 0); });
    m.children.forEach((c) => { c.visible = true; });
    cels.forEach((c, i) => { c.material && (c.material.opacity = 1); });
  };
  return { raiz, animar };
}

// ---------------------------------------------------------------- visão térmica
const IR = [naPaleta('#14062E'), naPaleta('#3A0E7A'), naPaleta('#7A1AA0'), naPaleta('#C8248C'), naPaleta('#FF5A3A'), naPaleta('#FFB02E'), naPaleta('#FFF3A8')];
const IRc = (u) => { const k = Math.min(IR.length - 1.0001, Math.max(0, u * (IR.length - 1))), i = Math.floor(k); return mistura(IR[i], IR[i + 1], k - i); };

export function criarTermica({ cena = 'pessoa', semente = 1 } = {}) {
  const R = aleatorio(semente), r = 1.3;
  const H = (u) => tons(IRc(u));
  const raiz = grupo('visao-termica');
  raiz.add(daPeca(halo(r * 1.5, naPaleta('#C8248C'), 0.22, { z: -0.1 })));
  raiz.add(moldura(r, { marcas: 36 }));
  const mundo = grupo('mundo');
  // fundo frio: gradiente de roxo escuro a azul, céu muito frio
  for (let i = 0; i < 6; i++) mundo.add(retangulo(r * 2.4, r * 0.5, H(0.02 + i * 0.03), { y: r * 1.0 - i * r * 0.34, grad: 'liso', z: i * 0.0002 }));
  const morro = (y, amp, fase, u, z) => { const p = [[-r * 1.3, -r * 1.3]]; for (let i = 0; i <= 16; i++) p.push([-r * 1.3 + (r * 2.6 * i) / 16, y + amp * Math.sin(i * 0.8 + fase) + amp * 0.5 * Math.sin(i * 2.1 + fase * 3)]); p.push([r * 1.3, -r * 1.3]); return poligono(p, H(u), { grad: 'v', forca: 0.4, z }); };
  mundo.add(morro(0.05, 0.1, 0.4, 0.16, 0.01));
  mundo.add(morro(-0.28, 0.07, 2, 0.2, 0.02));
  // galhos frios (o calor aparece por trás deles)
  const galhos = [];
  for (let i = 0; i < 5; i++) {
    const x = -1.1 + i * 0.55 + R.faixa(-0.1, 0.1);
    const t0 = pivo(x, -0.7, [traco([[0, 0], [R.faixa(-0.08, 0.08), 0.55], [R.faixa(-0.2, 0.2), 1.1]], 0.05, H(0.14), { grad: 'liso', ponta: 'seca' }), traco([[0, 0.5], [0.22, 0.72]], 0.025, H(0.14), { grad: 'liso' }), traco([[0, 0.7], [-0.2, 0.92]], 0.022, H(0.14), { grad: 'liso' })], { z: 0.2 });
    galhos.push(t0); mundo.add(t0);
  }
  // fonte(s) de calor: cada uma é uma silhueta empilhada em camadas que vão do magenta ao amarelo-branco, com halo que respira
  const quentes = [];
  const quente = (cria, x, y, esc, u0, z = 0.1, cx = 0, cy = 0) => {
    const g = grupo('quente', [], { x, y, z });
    [[1.32, 0.38, 0.58], [1.16, 0.5, 0.7], [1.0, 0.62, 0.82], [0.7, 0.8, 0.95]].forEach(([e, op, u], i) => {
      const peca = cria(H(Math.min(1, u * u0 + 0.05)));
      const c = pivo(cx * (1 - e), cy * (1 - e), [peca], { esc: esc * e, z: i * 0.002 }); // cada camada cresce a partir do centro do objeto
      c.traverse((o) => { if (o.isMesh) { o.material = o.material.clone(); o.material.transparent = true; o.material.opacity = op; } });
      g.add(c);
    });
    quentes.push(g); mundo.add(g);
    return g;
  };
  let ponto = { x: 0, y: 0 };
  if (cena === 'pessoa') {
    const h1 = 0.92;
    const g1 = quente((cor) => silhueta(h1, cor, { pose: 'em-pe' }), -0.1, -0.62, 1, 1, 0.1, 0, h1 * 0.5);
    quente((cor) => silhueta(0.46, cor, { pose: 'em-pe' }), 0.82, -0.3, 1, 0.9, 0.08, 0, 0.23);
    mundo.add(daPeca(halo(0.8, naPaleta('#FF5A3A'), 0.7, { x: -0.1, y: -0.2, z: 0.09 })));
    ponto = { x: -0.1, y: -0.18 };
  } else if (cena === 'veiculo') {
    const veic = (cor) => grupo('veiculo', [retangulo(0.9, 0.3, cor, { x: 0, y: 0.25, raio: 0.04, grad: 'liso' }), retangulo(0.38, 0.26, cor, { x: 0.58, y: 0.2, raio: 0.05, grad: 'liso' }), circulo(0.1, cor, { x: -0.3, y: 0.08, grad: 'liso' }), circulo(0.1, cor, { x: 0.45, y: 0.08, grad: 'liso' })]);
    quente(veic, -0.1, -0.62, 1, 0.78, 0.1, 0.15, 0.25);
    const motor = grupo('motor', [elipse(0.2, 0.14, H(1.0), { grad: 'r', z: 0 }), daPeca(halo(0.5, naPaleta('#FFB02E'), 1, { z: -0.001 }))], { x: 0.56, y: -0.37, z: 0.15 });
    mundo.add(motor);
    quentes.push(motor);
    mundo.add(daPeca(nuvem(14, semente + 3, H(0.62), { w: 0.5, h: 0.6, rMin: 0.07, rMax: 0.15, x: -0.78, y: -0.2, z: 0.12, op: 0.65 })));
    ponto = { x: 0.56, y: -0.37 };
  } else {
    // calor residual de uma fogueira apagada: brasas que ainda brilham e o ar quente subindo
    const brasas = [[0, -0.62, 0.22], [0.2, -0.6, 0.15], [-0.2, -0.6, 0.13], [0.08, -0.55, 0.1]].map(([x, y, s], i) => grupo('brasa', [elipse(s * 1.7, s * 0.5, H(0.9 - i * 0.05), { grad: 'r' }), daPeca(halo(s * 3.2, naPaleta('#FF5A3A'), 0.8, { z: -0.001 }))], { x, y, z: 0.12 + i * 0.001 }));
    brasas.forEach((b) => { mundo.add(b); quentes.push(b); });
    mundo.add(daPeca(nuvem(18, semente + 6, H(0.5), { w: 0.7, h: 1.1, rMin: 0.08, rMax: 0.2, x: 0.05, y: -0.05, z: 0.1, op: 0.35 })));
    quente((cor) => silhueta(0.7, cor, { pose: 'agachado' }), 0.62, -0.62, 1, 0.8, 0.08, 0.05, 0.3);
    ponto = { x: 0.05, y: -0.58 };
  }
  mundo.add(daPeca(nuvem(14, semente + 8, H(0.22), { w: 2.8, h: 0.25, rMin: 0.12, rMax: 0.26, y: -0.78, z: 0.17, op: 0.3 })));

  const filhos = [mundo];
  // mira de ponto quente com cantos, caixa e barra de cores à direita (sem números)
  const m = mira(0.3, H(0.98), { recuo: 0.2, tam: 0.1, esp: 0.016 });
  m.position.set(ponto.x, ponto.y, 0.4);
  filhos.push(m);
  const barra = grupo('barra', [], { x: 1.02, y: 0, z: 0.4 });
  const NB = 14, degraus = [];
  barra.add(retangulo(0.16, 1.2, tons(naPaleta('#05020F')), { raio: 0.04, grad: 'liso' }));
  for (let i = 0; i < NB; i++) { const d = retangulo(0.1, 1.04 / NB + 0.006, H(i / (NB - 1)), { y: -0.52 + ((i + 0.5) * 1.04) / NB, grad: 'liso', z: 0.002 }); degraus.push(d); barra.add(d); }
  const indic = poligono([[0, 0], [-0.09, 0.05], [-0.09, -0.05]], H(1), { x: -0.07, grad: 'liso', z: 0.01 });
  barra.add(indic);
  filhos.push(barra);
  filhos.push(listras(r * 2.4, r * 2.4, 0, 0.012, 0.043, tons(naPaleta('#000000')), { z: 0.31, op: 0.2, rot: 90 }));
  filhos.push(daPeca(pontos(120, semente + 20, [H(0.35), H(0.5), H(0.2)], { w: r * 2.2, h: r * 2.2, rMin: 0.005, rMax: 0.013, z: 0.3, op: 0.22 })));
  filhos.push(anel(r * 0.72, r * 1.03, tons(naPaleta('#05020F')), { z: 0.32, grad: 'liso', op: 0.42 }));
  raiz.add(recortar(circulo(r, H(0.02), { grad: 'liso' }), filhos));
  raiz.add(vidro(r));
  const animar = (t) => {
    mundo.position.set(onda(t, hz(PERIODO), 0.03), onda(t, hz(PERIODO / 2), 0.018, 0.8), 0);
    mundo.scale.setScalar(1.02 + 0.01 * Math.sin(TAU * t * hz(PERIODO)));
    galhos.forEach((g, i) => { g.rotation.z = rad(onda(t - i * 0.12, hz(2.4), 2, i)); });
    quentes.forEach((g, i) => { g.scale.setScalar(1 + 0.015 * Math.sin(TAU * t * hz(1.2) + i * 1.3)); });
    mundo.children.forEach((c) => { if (c.userData && c.userData.elementoSolto === 'nuvem' && c.material && c.material.transparent) { /* fumaça quente sobe devagar */ } });
    // a mira acompanha o ponto mais quente (balança de leve) e fecha por mola
    const u = t % PERIODO, fecha = mola(u - 0.8, { freq: 8, amort: 5 }) * (1 - entre(u, 4.1, 4.6, ease.suave));
    const k = 1 + 1.1 * (1 - Math.min(1.08, fecha));
    m.userData.cantos.forEach((c, i) => { const sx = i % 2 ? 1 : -1, sy = i < 2 ? 1 : -1; c.position.set(sx * m.userData.recuo * k, sy * m.userData.recuo * k, 0); });
    m.position.set(ponto.x + onda(t, hz(PERIODO), 0.012), ponto.y + onda(t, hz(2.4), 0.01, 1), 0.4);
    // indicador da barra sobe até o degrau do ponto medido e volta
    indic.position.y = -0.52 + 1.04 * (0.15 + 0.8 * ease.suave(vaiEVolta(t, PERIODO)));
    degraus.forEach((d, i) => { d.material = d.material; });
  };
  return { raiz, animar };
}
