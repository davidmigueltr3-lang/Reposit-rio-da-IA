// Família "personagens" (v2): o ELENCO FIXO do estúdio em "vetor vivo" (recortes planos 3D, sem contorno, volume de 3 tons recortado
// pela silhueta, degradê dentro da forma). Nico (herói e anfitrião), Bia, Tico, Vô Zé, Dra. Lia e Seu Bruno. Cada um tem 4 expressões
// (neutro, feliz, surpreso, preocupado) que trocam só olhos, sobrancelhas e boca; o Nico ainda tem ciclo de andar e seis poses.
// Nomes e papéis vêm do elenco do estilo leve; a geometria é desenhada do zero aqui (nada copiado dos modelos 3D de lá nem de personagem
// de terceiros). Técnica da referência aplicada: R1 volume de 3 tons e R2 recorte por máscara em braços, pernas,
// tronco, cabelo, chapéus e sapatos; R3 brilho especular (olhos, lentes); R15 rosto e mão como formas (nariz, sobrancelha, lábio, dedos
// de cápsula, cabelo com faixa de luz); R16 sombra de chão; R11 listras e tricô; R12 vidro das lentes com listras de reflexo.
//
// FIEL (conferido na folha): escala relativa em metros (altura até o topo do crânio: Tico 1,18, Vô Zé 1,56, Bia 1,62, Dra. Lia 1,71,
//   Nico 1,72, Seu Bruno 1,81; chapéu, boina, coque e boné somam altura por cima); origem nos pés e olhar para +x; cada um se separa pela
//   silhueta (cabelo, chapéu, rabo, coque, barriga, altura); pés plantados no ciclo de andar (IK de dois ossos); articulações em `pivo`.
// ESTILIZADO: cabeça grande (cerca de 1/4 da altura), pescoço quase inexistente, mãos de 4 dedos de cápsula mais polegar, pernas e braços
//   em cápsula; "de frente em 3/4": o corpo é simétrico e frontal, mas rosto, nariz e sapatos apontam para +x e a orelha fica do lado de
//   trás; olhos grandes (íris, pupila, 2 brilhos); cotovelo e joelho dobram em 2D, sem torção do antebraço; no andar o corpo balança de
//   frente e os braços ficam na frente do tronco. Detalhes da roupa são desenho, não costura real. O olhar de cada variante é fixo (a íris
//   não passeia); a mão troca de peça (relaxada para aponta, espalmada ou punho) nas poses, mas os dedos não se mexem um a um.
// PALCO (cada item tem o seu, atrás de tudo, z < -0,5): disco de luz, halo em 3 anéis, arco de luz, bokeh em 2 escalas, névoa rente ao chão com
//   `nuvem()` e luz de chão (R6, R8, R9, R13, R16). Os números da folha medem personagem + palco; só o personagem fica abaixo do piso (ver relatório).
//
// PLANO DE ANIMAÇÃO (item por item; tudo em kit/anim.js, função pura de t, laços fechados de 4,8 s ou 3,6 s ou 1 s)
// nico, bia, tico, vo-ze, dra-lia, seu-bruno (laço de 4,8 s: repouso, gesto, repouso)
//   camadas (de trás para frente): sombra de chão; rabo/cabelo de trás; perna E; perna D; braço E (atrás do tronco); tronco (peito); braço D;
//     cabeça (pescoço, crânio, cabelo, orelha, rosto, acessório); no gesto o braço E vem para a frente da cabeça.
//   pivôs: quadril, cintura (torso), peito (respiração), pescoço (cabeça), ombro, cotovelo, punho (mão), quadril/joelho/tornozelo; secundários:
//     topete (Nico), cordões do capuz (Nico, Bia, Tico), rabo em 3 segmentos (Bia), boné (Tico), boina e barba (Vô Zé), coque e óculos e aba
//     do jaleco (Dra. Lia), chapéu (Seu Bruno).
//   movimento: o peso passa de um pé ao outro (pés plantados por IK) e o corpo respira (o peito aperta em x e estica em y); a cabeça atrasa
//     0,12 s em relação ao tronco; no gesto o OMBRO lidera, o COTOVELO atrasa 0,1 s e o PUNHO 0,17 s (mola: sobe, passa 10% e assenta); as peças
//     secundárias giram pela diferença entre o movimento do corpo agora e 0,05 a 0,21 s atrás (cada segmento do rabo atrasa mais); piscada
//     por troca da peça do olho (aberto/fechado) em T/2; a boca troca de peça (a da expressão, "o", aberta) enquanto fala; Tico dá um pulinho
//     com squash e stretch (agacha, estica, pousa achatando e assenta); gestos: Nico acena, Bia ajeita o cabelo, Tico levanta os braços, Vô Zé afaga a barba, Dra. Lia levanta a mão (ideia),
//     Seu Bruno põe a mão na cintura e balança a cabeça.
// elenco-lado-a-lado: os seis acima, cada um com a fase do laço deslocada (não gesticulam juntos); a sombra de chão de cada um.
// nico-andando (laço de 1 s, 6 quadros)
//   camadas: como acima, com os dois braços na frente do tronco (E sobre D).
//   pivôs: quadril (sobe e desce), cintura (inclina), pescoço, ombros, cotovelos, punhos, quadris/joelhos/tornozelos; topete e cordões.
//   movimento: contato, abaixa, passagem em cada perna (pés plantados, tornozelo gira no contato e na saída); o corpo desce no contato e sobe na
//     passagem; braços balançam em torno de uma posição aberta com o cotovelo atrasando 0,06 s e o punho 0,12 s; cabeça atrasa 0,1 s;
//     humor "animado" (passo longo, balança), "cansado" (curvado, passo curto) e "apressado" (passo largo, braços soltos).
// nico-poses (laço de 3,6 s: repouso, pose, repouso; quadros: entrada com o ombro na frente, passando do ponto (mola), pose segura)
//   camadas: personagem + adornos atrás (balão de ideias, estrela, gotas, confete, banquinho, arcos do aceno).
//   pivôs: os mesmos; o torso e as pernas lideram (0 e 0,02 s), ombro 0,04 s, cabeça e cotovelo 0,1 s, punho 0,17 s.
//   movimento: acenando (punho oscila), apontando (estrela cintila), pensando (balão de ideias entra escalonado: 2 bolinhas e a nuvem com a
//     lâmpada), sentado, assustado (tremor, gotas que caem em ciclos defasados), comemorando (pulo, confete lançado e caindo, sombra que encolhe).
import { COR, tons } from '../kit/cor.js';
import { retangulo, elipse, circulo, caminho, poligono, grupo, rad } from '../kit/forma.js';
import { estrela4, volume, haloEmAneis, pontos, nuvem, arco } from '../kit/detalhe.js';
import { aleatorio } from '../kit/aleatorio.js';
import { ease, mola, onda, ciclo, entre, surgeESome } from '../kit/anim.js';
import { criarPersonagem } from './personagens_elenco.js';
import { curva } from './personagens_rig.js';
import { GESTOS, estadoGesto, animarCorpo, poseAndar, resolverComBase, POSES, estadoPose, T_LACO, T_POSE, POSE_T0, POSE_T1 } from './personagens_poses.js';
import { marcarCamada } from '../kit/camadas.js'; // separa o cenário (fundo, ambiente, chão) da peça
import { BARRIGUDO } from './personagens_barrigudo.js';
import { BARRIGUDO_DE_FRENTE } from './personagens_barrigudo_frente.js';

const PI = Math.PI;
const EXPRESSOES4 = ['neutro', 'feliz', 'surpreso', 'preocupado'];
const QUADROS = [0, 1.3, 1.8, 2.4]; // repouso, gesto subindo (ação sobreposta), gesto chegando (mola), piscada

// ---------- palco: disco de luz atrás, halo em anéis, bokeh em 2 escalas e chão (R6, R9, R16); fica atrás de tudo ----------
function palco(cor, semente, { x = 0, cy = 0.98, r = 0.72, w = 1.5, h = 2.1, chao = 0.62 } = {}) {
  // separado em camadas (kit/camadas.js): disco de luz, halos e arco = fundo; os dois bokeh = ambiente; elipse de chão e névoa rente = chão
  const t = COR[cor] || tons(cor), g = grupo('palco');
  const fundo = marcarCamada(grupo('palco-fundo'), 'fundo'), ambiente = marcarCamada(grupo('palco-ambiente'), 'ambiente'), chaoG = marcarCamada(grupo('palco-chao'), 'chao');
  fundo.add(circulo(r, t, { x, y: cy, z: -0.9, grad: 'r', forca: 0.55, op: 0.17 }));
  fundo.add(haloEmAneis(r * 0.5, 3, tons(t.luz), 0.06, { x, y: cy, z: -0.95 }));
  ambiente.add(pontos(Math.round(w * h * 3.5), semente, [t.luz, COR.rosa.luz, COR.ciano.luz, COR.branco.base], { w, h, rMin: 0.01, rMax: 0.04, op: 0.45, x, y: cy, z: -0.85 }));
  ambiente.add(pontos(Math.round(w * h * 2), semente + 3, [t.base, COR.roxo.base, COR.magenta.sombra, COR.azul.base], { w, h, rMin: 0.07, rMax: 0.2, op: 0.15, x, y: cy, z: -0.92 }));
  fundo.add(circulo(r * 0.62, COR.magenta, { x: x - r * 0.55, y: cy - r * 0.35, z: -0.88, op: 0.11, grad: 'r', forca: 0.6 }));
  fundo.add(circulo(r * 0.5, COR.ciano, { x: x + r * 0.6, y: cy + r * 0.5, z: -0.88, op: 0.1, grad: 'r', forca: 0.6 }));
  fundo.add(arco(r * 0.97, r * 1.0, 35, 145, tons(t.luz), { x, y: cy, z: -0.87, op: 0.35 }));
  chaoG.add(elipse(chao, chao * 0.1, tons(t.luz), { x, y: 0.004, z: -0.5, op: 0.2, grad: 'r', forca: 0.5 }));
  chaoG.add(nuvem(Math.round(chao * 16), semente + 7, COR.roxo, { w: chao * 2.2, h: 0.3, rMin: 0.07, rMax: 0.17, op: 0.3, x, y: 0.08, z: -0.55 })); // névoa rente ao chão (R8, R13)
  g.add(fundo, ambiente, chaoG);
  return g;
}
const ACENTO = { nico: 'anil', bia: 'turquesa', tico: 'laranja', 'vo-ze': 'amarelo', 'dra-lia': 'ciano', 'seu-bruno': 'verde' };

// ---------- um personagem parado, com respiração, gesto, piscada e fala (t = 0 é o repouso) ----------
function parado(quem, { expressao = 'neutro', fase = 0, comPalco = true } = {}) {
  const P = criarPersonagem(quem, { expressao });
  const estado = (t) => estadoGesto(P, t);
  const animar = (t) => animarCorpo(P, t + fase, (tt) => estado(tt), { fala: GESTOS[quem].fala });
  animar(0);
  if (!comPalco) return { raiz: P.raiz, animar };
  const raiz = grupo('cena-' + quem, [palco(ACENTO[quem], 3 + quem.length), P.raiz]);
  return { raiz, animar };
}
const itemPersonagem = (quem, descricao) => ({
  descricao,
  criar: (op = {}) => parado(quem, op),
  variantes: EXPRESSOES4.map((e) => ({ expressao: e })),
  quadros: QUADROS,
  enquadrar: [-0.7, -0.1, 0.7, 1.98],
  celula: [400, 520],
});

// ---------- elenco lado a lado ----------
const FILA = [
  ['nico', 0, 'feliz'], ['bia', 1.0, 'feliz'], ['tico', 1.85, 'surpreso'],
  ['vo-ze', 2.75, 'feliz'], ['dra-lia', 3.75, 'feliz'], ['seu-bruno', 4.9, 'ranzinza'],
];
function elencoLadoALado({ neutros = false } = {}) {
  const raiz = grupo('elenco', [palco('anil', 11, { x: 2.45, cy: 1.0, r: 1.2, w: 6.2, h: 2.3, chao: 3.0 })]);
  const todos = FILA.map(([quem, x, expr], i) => {
    const r = parado(quem, { expressao: neutros ? 'neutro' : expr, fase: i * 0.45, comPalco: false });
    r.raiz.position.x = x;
    raiz.add(r.raiz);
    return r;
  });
  return { raiz, animar: (t) => todos.forEach((r) => r.animar(t)) };
}

// ---------- Nico andando ----------
const HUMOR = { animado: 'feliz', cansado: 'preocupado', apressado: 'surpreso' };
function nicoAndando({ humor = 'animado' } = {}) {
  const P = criarPersonagem('nico', { expressao: HUMOR[humor] });
  const estado = (t) => resolverComBase(P, poseAndar(P, t, { periodo: 1, humor }));
  const animar = (t) => animarCorpo(P, t, estado, { T: 1, respHz: 2, resp: 0.008, TFace: 4 });
  animar(0);
  return { raiz: grupo('cena-andando', [palco('anil', 5), P.raiz]), animar };
}
const FASE6 = [0, 1, 2, 3, 4, 5].map((k) => +(k / 6).toFixed(3));

// ---------- adornos das poses (cada um com a própria animação, função pura de t) ----------
const gota = (x, y, esc = 1) => caminho([
  ['m', 0, 0.06], ['c', 0.012, 0.025, 0.038, 0.0, 0.038, -0.028], ['c', 0.038, -0.06, -0.038, -0.06, -0.038, -0.028], ['c', -0.038, 0.0, -0.012, 0.025, 0, 0.06], ['z'],
], COR.ciano, { x, y, esc, grad: 'd', forca: 0.6, z: -0.1 });
const estrela = (x, y, R, r, cor) => {
  const pts = [];
  for (let i = 0; i < 10; i++) { const a = rad(90 + i * 36), k = i % 2 ? r : R; pts.push([k * Math.cos(a), k * Math.sin(a)]); }
  return poligono(pts, cor, { x, y, grad: 'd', forca: 0.55, z: -0.1 });
};
// 0 a 1 (com mola) entre t0 e t1: o adorno entra em t0 e sai em t1
const entra = (tau, t0, t1) => Math.max(0, mola(tau - t0, { freq: 7, amort: 5 }) - mola(tau - t1, { freq: 7, amort: 5 }));

function adornos(nome, P, def) {
  const D = P.S.dim, itens = [];
  const add = (m, fn) => { itens.push({ m, fn }); return m; };
  if (nome === 'acenando') {
    const a1 = curva([0.62, 1.58], [0.7, 1.7], [0.63, 1.83], 0.026, COR.amarelo, { ponta: 0.2, z: -0.1 });
    const a2 = curva([0.74, 1.54], [0.86, 1.7], [0.76, 1.88], 0.026, COR.amarelo, { ponta: 0.2, z: -0.1 });
    for (const [m, atr] of [[a1, 0], [a2, 0.12]]) {
      m.userData.c = [m.position.x, m.position.y];
      add(m, (tau) => { const w = entra(tau, 0.6 + atr, 2.6); m.visible = w > 0.05; m.scale.setScalar(Math.max(0.01, w * (0.85 + 0.2 * Math.sin(2 * PI * 2.4 * (tau - atr))))); });
    }
  } else if (nome === 'apontando') {
    const e1 = add(estrela(1.42, 1.3, 0.14, 0.06, COR.amarelo), (tau) => { const w = entra(tau, 0.7, 2.6); e1.scale.setScalar(Math.max(0.01, w * (1 + 0.12 * Math.sin(2 * PI * 1.3 * tau)))); e1.rotation.z = rad(onda(tau, 0.6, 14)); });
    const e2 = add(estrela(1.62, 1.58, 0.07, 0.03, COR.rosa), (tau) => { const w = entra(tau, 0.85, 2.6); e2.scale.setScalar(Math.max(0.01, w * (1 + 0.2 * Math.sin(2 * PI * 1.3 * (tau - 0.3))))); e2.rotation.z = rad(onda(tau, 0.6, -18, 1)); });
  } else if (nome === 'pensando') {
    const b1 = add(circulo(0.03, COR.branco, { x: 0.32, y: 1.88, z: -0.1 }), (tau) => b1.scale.setScalar(Math.max(0.01, entra(tau, 0.9, 2.5))));
    const b2 = add(circulo(0.05, COR.branco, { x: 0.42, y: 2.0, z: -0.1 }), (tau) => b2.scale.setScalar(Math.max(0.01, entra(tau, 1.0, 2.45))));
    const nuv = grupo('balao', [elipse(0.2, 0.15, COR.branco, { grad: 'v', forca: 0.4 }), circulo(0.07, COR.amarelo, { y: 0.02, z: 0.01, grad: 'd', forca: 0.5 }), retangulo(0.06, 0.04, COR.grafite, { y: -0.05, z: 0.01, raio: 0.01, grad: 'liso' })], { x: 0.62, y: 2.2, z: -0.1 });
    add(nuv, (tau) => nuv.scale.setScalar(Math.max(0.01, entra(tau, 1.15, 2.4) * (1 + 0.04 * Math.sin(2 * PI * 1.1 * tau)))));
  } else if (nome === 'sentado') {
    const seat = D.shoeH + P.J.b - D.lCoxa / 2 - 0.03;
    add(retangulo(0.72, 0.07, COR.amarelo, { x: 0.18, y: seat, raio: 0.03, z: -0.12, grad: 'v', forca: 0.5 }), null);
    add(retangulo(0.72, 0.02, tons(COR.amarelo.luz), { x: 0.18, y: seat + 0.02, raio: 0.01, z: -0.11, grad: 'liso' }), null);
    for (const sx of [-0.1, 0.42]) add(retangulo(0.065, seat - 0.03, tons(COR.amarelo.sombra), { x: sx, y: seat - 0.03, ancora: [0.5, 1], raio: 0.02, z: -0.14, grad: 'h', forca: 0.5 }), null);
  } else if (nome === 'assustado') {
    [[-0.3, 1.75, 1.1, 0], [0.34, 1.82, 0.9, 0.33], [-0.38, 1.5, 0.75, 0.66]].forEach(([x, y, e, off]) => {
      const g = gota(x, y, e);
      add(g, (tau) => { const u = ciclo(tau * 0.8 + off, 1), w = entra(tau, 0.3, 2.6); g.position.y = y - 0.28 * ease.in(u); g.scale.setScalar(Math.max(0.001, w * e * (1 - 0.5 * u) * surgeESome(u, 0.2))); }); // a gota se forma e some em ~7 quadros: o laço não teleporta
    });
    [[-0.5, 1.2], [0.62, 1.2]].forEach(([x, y], i) => {
      const c = curva([x, y], [x + (i ? 0.06 : -0.06), y + 0.1], [x, y + 0.2], 0.02, COR.ciano, { ponta: 0.2, z: -0.1 });
      add(c, (tau) => { c.visible = entra(tau, 0.4, 2.6) > 0.3 && Math.floor(tau * 9 + i) % 2 === 0; });
    });
  } else if (nome === 'comemorando') {
    const R = aleatorio(7);
    const cores = [COR.magenta, COR.amarelo, COR.ciano, COR.limao, COR.laranja, COR.rosa];
    for (let i = 0; i < 14; i++) {
      const a = R.faixa(0.3, 2.84), d = R.faixa(0.7, 1.2), spin = R.faixa(-300, 300), atr = R.faixa(0, 0.3);
      const m = retangulo(R.faixa(0.04, 0.075), R.faixa(0.02, 0.04), cores[i % cores.length], { z: -0.1, grad: 'd', forca: 0.5 });
      add(m, (tau) => {
        const u = Math.min(1, Math.max(0, (tau - POSE_T0 - 0.2 - atr) / 1.6)), w = entra(tau, POSE_T0 + 0.1, POSE_T1 + 0.3);
        m.position.set(Math.cos(a) * d * 0.9 * ease.out(u), 1.55 + 0.2 + Math.sin(a) * d * 0.9 * ease.out(u) - 0.5 * u * u, -0.1);
        m.rotation.z = rad(spin * u);
        m.scale.setScalar(Math.max(0.01, w * (1 - 0.2 * u)));
      });
    }
  }
  return itens;
}

// caixa [x0, y0, x1, y1] (m) que cada pose ocupa: o palco e o enquadramento seguem a pose
const CAIXA_POSE = {
  acenando: [-0.75, -0.1, 1.0, 2.15], apontando: [-0.75, -0.1, 1.85, 1.95], pensando: [-0.65, -0.1, 1.0, 2.45],
  sentado: [-0.75, -0.1, 1.0, 1.8], assustado: [-0.85, -0.1, 0.95, 2.05], comemorando: [-0.95, -0.1, 1.0, 2.8],
};
function palcoDaPose(pose) {
  const [x0, y0, x1, y1] = CAIXA_POSE[pose], w = x1 - x0, h = y1 - y0;
  return palco('anil', 9 + pose.length, { x: (x0 + x1) / 2, cy: (y0 + y1) / 2, r: Math.min(w, h) / 2, w, h, chao: 0.62 });
}
function nicoPose({ pose = 'acenando' } = {}) {
  const def = POSES[pose](criarPersonagem('nico'));
  const P = criarPersonagem('nico', { expressao: def.expressao, maos: def.maos, chao: pose !== 'comemorando' });
  const raiz = grupo('nico-' + pose, [palcoDaPose(pose), P.raiz]);
  const ad = adornos(pose, P, def);
  for (const { m } of ad) raiz.add(m);
  let chaoSalto = null;
  if (pose === 'comemorando') { chaoSalto = grupo('chao', [elipse(0.3, 0.05, COR.anil, { op: 0.3, grad: 'r', forca: 0.4 })], { y: 0.004, z: -0.3 }); raiz.add(chaoSalto); }
  const estado = (t) => estadoPose(P, t, def);
  const animar = (t) => {
    animarCorpo(P, t, estado, { T: T_POSE, respHz: 2, resp: 0.01, fala: null });
    const tau = ciclo(t, T_POSE) * T_POSE;
    // troca de peça da mão (relaxada <-> aponta, espalmada, punho) quando o punho chega na pose
    const wMao = estado(t)._pesos.punho;
    for (const lado of ['E', 'D']) { const b = P.J['braco' + lado]; if (b.maoPose) { b.maoPose.visible = wMao > 0.35; b.maoRepouso.visible = !b.maoPose.visible; } }
    for (const { fn } of ad) if (fn) fn(tau);
    if (chaoSalto) { const alt = Math.max(0, estado(t).y) / 0.35; chaoSalto.scale.setScalar(1 - 0.35 * Math.min(1, alt)); }
  };
  animar(0);
  return { raiz, animar };
}

export const familia = {
  id: 'personagens',
  nome: 'Personagens (elenco fixo)',
  itens: {
    nico: itemPersonagem('nico', 'Nico, o herói e anfitrião: moletom anil com cordões e bolso, jeans, relógio, cabelo com topete. 4 expressões; acena com ação sobreposta, pisca e fala.'),
    bia: itemPersonagem('bia', 'Bia, a amiga que entende antes: moletom turquesa, rabo de cavalo em 3 segmentos, presilha de estrela, cílios. 4 expressões; ajeita o cabelo, pisca e fala.'),
    tico: itemPersonagem('tico', 'Tico, o irmão pequeno: bermuda, meias listradas, boné virado para trás, sardas. 4 expressões; levanta os braços com pulinho, pisca e fala.'),
    'vo-ze': itemPersonagem('vo-ze', 'Vô Zé, o avô: boina, óculos redondos, barba e bigode brancos, cardigã de tricô, curvado. 4 expressões; afaga a barba, pisca e fala.'),
    'dra-lia': itemPersonagem('dra-lia', 'Dra. Lia, a cientista: jaleco com crachá e canetas, coque rosa, óculos de laboratório. 4 expressões; levanta a mão (ideia), pisca e fala.'),
    'seu-bruno': itemPersonagem('seu-bruno', 'Seu Bruno, o vizinho ranzinza: chapéu-coco, bigode de guidão, monocelha, barriga, corrente. 4 expressões; mão na cintura, balança a cabeça.'),
    barrigudo: BARRIGUDO,
    'barrigudo-de-frente': BARRIGUDO_DE_FRENTE,
    'elenco-lado-a-lado': {
      descricao: 'Os seis em fila na escala real (1 un = 1 m): Nico, Bia, Tico, Vô Zé, Dra. Lia, Seu Bruno, cada um no próprio laço de gesto. A segunda variante põe todos em expressão neutra.',
      criar: elencoLadoALado,
      variantes: [{}, { neutros: true }],
      quadros: [0, 1.8],
      enquadrar: [-0.75, -0.12, 5.65, 2.1],
      celula: [1440, 560],
    },
    'nico-andando': {
      descricao: 'Ciclo de andar do Nico em 6 quadros (contato, abaixa, passagem, e o mesmo com a outra perna); pés plantados, corpo sobe e desce, braços e mãos atrasam. Variantes: animado, cansado, apressado.',
      criar: nicoAndando,
      variantes: [{ humor: 'animado' }, { humor: 'cansado' }, { humor: 'apressado' }],
      quadros: FASE6,
      enquadrar: [-0.7, -0.1, 0.7, 1.98],
      celula: [300, 400],
    },
    'nico-poses': {
      descricao: 'Nico acenando, apontando, pensando (mão no queixo), sentado, assustado e comemorando; entra na pose com ação sobreposta e mola, com adornos animados.',
      criar: nicoPose,
      variantes: ['acenando', 'apontando', 'pensando', 'sentado', 'assustado', 'comemorando'].map((pose) => ({ pose })),
      quadros: [0.28, 0.6, 1.5],
      celula: [480, 560],
    },
  },
};
