// Astronauta da família `espaco` (v5: rosto na linguagem das pessoas, olhos grandes e brancos, sem rubor nem sobrancelha; v3 de proporção): traje GENÉRICO (sem bandeira, sem insígnia, sem texto, sem agência), 1 unidade = 1 metro (cerca de 1,85).
// v3: capacete maior (1,22x), tronco, braços e pernas mais curtos e grossos (cerca de 2,5 capacetes de altura, eram 3,1) e braços e pernas em UMA
// fita contínua que dobra sem emenda (kit/membro.js), com as faixas do traje e o joelho seguindo a dobra.
// Em pé (andando) a origem fica nos pés, em y = 0; flutuando ou trabalhando a origem fica no centro do tronco. Olha para +x.
// Peças: capacete com viseira dourada e um rosto genérico atrás do vidro (olhos que piscam, boca que troca), tronco com volume de 3 tons,
// caixa de controle com luzes, mochila com mangueiras, braços e pernas articulados (ombro > cotovelo > mão com dedos; quadril > joelho >
// bota com sola), cabo de segurança em cadeia, sombra de chão e poeira ao andar. Movimento: o ombro lidera e o cotovelo e a mão atrasam
// (ação sobreposta com mola), a cabeça segue o tronco com atraso, piscada e troca da boca, o cabo balança em cadeia, respiração; loop fechado.
import { COR, PELE, tons, naPaleta } from '../kit/cor.js';
import { circulo, elipse, retangulo, poligono, caminho, traco, grupo, pivo, halo, rad } from '../kit/forma.js';
import { recortar, brilho, arco, listras, pontos, nuvem, estrela4, sombraDeChao } from '../kit/detalhe.js';
import { aleatorio } from '../kit/aleatorio.js';
import { membroContinuo } from '../kit/membro.js';
import { ease, ciclo, mola, cadeia, piscada, respirar, entre } from '../kit/anim.js';
import { cenaEmCamadas } from '../kit/paralaxe.js';
import { marcarCamada, daPeca } from '../kit/camadas.js'; // separa o cenário da peça
import { TAU, lim, suave, mod, T, luzDe, senP, pulso, soltar, opacidade, ceuEstrelado, camLoop } from './espaco_base.js';
import { camada, corpoVolume, planetaDeFundo } from './espaco_naves.js';

const BRANCO2 = T(naPaleta('#D6D0EE'));
const COR2 = { laranja: COR.amarelo, turquesa: COR.rosa, magenta: COR.ciano }; // branco um pouco mais escuro para os membros do lado de lá

function tubo(w, h, cor, extras = [], o = {}) { // peça pendurada pelo topo (origem no topo), com volume
  return corpoVolume(retangulo(w, h, tons(cor.sombra), { ancora: [0.5, 1], raio: w * 0.45 }), w, h, cor, extras, { cx: 0, cy: -h / 2, ...o });
}
function mao(A, perto) {
  const pele = A;
  const g = grupo('mao', [elipse(0.085, 0.09, pele, { grad: 'd', forca: 0.6 }), retangulo(0.17, 0.05, tons(COR.grafite.base), { y: 0.07, raio: 0.02, z: 0.002, grad: 'liso' })]);
  [[-0.055, -0.08, 10], [-0.018, -0.1, 2], [0.02, -0.098, -4], [0.055, -0.078, -12]].forEach(([x, y, r], i) => g.add(retangulo(0.036, 0.11, pele, { x, y, rot: r, ancora: [0.5, 1], raio: 0.018, grad: 'v', z: -0.002 })));
  g.add(retangulo(0.036, 0.09, pele, { x: -0.095, y: -0.01, rot: 55, raio: 0.018, grad: 'liso', z: -0.002 }));
  g.scale.set(1.2, 1.2, 1); // luva um pouco maior, como o resto do traje curto e firme
  return g;
}
// Braço ou perna de traje: UMA fita contínua (sem emenda na dobra) com as faixas do traje por cima; o ombro (ou quadril) e o cotovelo
// (ou joelho) continuam pivôs, para a pose, e `dobrar` recalcula a fita a cada quadro. A luz vem do lado de trás (-x), como no tronco.
function membro(L1, L2, larg, cor, fim, A, o = {}, joelho = false, A2 = COR.amarelo) {
  const f = L1 / (L1 + L2), est = [[0, larg], [0.5 * f, larg * 0.98], [f, larg * 0.95], [f + (1 - f) * 0.5, larg * 0.92], [1, larg * 0.84]];
  const vincos = [[L1 * 0.55, 0.03, 1, A2, true], [L1 * 0.7, 0.05, 0.95, A, true]];
  if (!joelho) vincos.push([L1 + L2 * 0.4, 0.045, 0.7, tons(cor.sombra), true]);
  const fita = membroContinuo({ L1, L2, est, cor, luz: -1, forca: 0.3, nome: 'membro-traje', vincos });
  const cot = pivo(0, -L1, [...(joelho ? [circulo(larg * 0.3, A, { y: -0.03, z: 0.01, grad: 'd', op: 0.9 })] : []), fim], {});
  const ombro = pivo(o.x || 0, o.y || 0, [fita.raiz, cot], { z: o.z || 0 });
  return { ombro, cot, fita };
}

export function astronautaPeca({ pose = 'flutuando', cor = 'laranja', semente = 1 } = {}) {
  const A = COR[cor] || COR.laranja, A2 = COR2[cor] || COR.amarelo, R = aleatorio(semente);
  const raiz = grupo('astronauta'), corpo = grupo('corpo');
  corpo.scale.set(0.8, 0.8, 1);
  const luva = (z, perto) => { const m = mao(A, perto); m.position.set(0, -0.33, z); return m; };
  const bota = (z, tom) => grupo('bota', [corpoVolume(retangulo(0.52, 0.22, tons(A.sombra), { x: 0.13, y: -0.22, ancora: [0.5, 1], raio: 0.09 }), 0.52, 0.22, A, [], { cx: 0.13, cy: -0.33 }), retangulo(0.56, 0.06, tons(COR.grafite.base), { x: 0.13, y: -0.42, ancora: [0.5, 1], raio: 0.025, z: 0.01, grad: 'liso' }), retangulo(0.12, 0.1, tons(COR.grafite.base), { x: 0.34, y: -0.35, raio: 0.04, z: 0.011, grad: 'liso' })], { z });
  const ferramenta = grupo('ferramenta', [retangulo(0.6, 0.07, COR.grafite, { x: 0.3, y: -0.4, raio: 0.03, grad: 'v' }), circulo(0.1, COR.ciano, { x: 0.62, y: -0.4, z: 0.001, grad: 'r' }), halo(0.35, COR.ciano.base, 0.7, { x: 0.62, y: -0.4, z: 0.002 })], { z: 0.05 });
  const longe = membro(0.31, 0.29, 0.25, BRANCO2, luva(0.004, false), A, { x: 0.02, y: 1.45, z: -0.03 }, false, A2);
  const perLonge = membro(0.36, 0.34, 0.34, BRANCO2, bota(0.004), A, { x: 0, y: 0.9, z: -0.025 }, true, A2);
  const perPerto = membro(0.36, 0.34, 0.34, COR.branco, bota(0.004), A, { x: 0, y: 0.9, z: 0.01 }, true, A2);
  const perto = membro(0.31, 0.29, 0.25, COR.branco, luva(0.004, true), A, { x: 0, y: 1.45, z: 0.045 }, false, A2);
  if (pose === 'trabalhando') perto.cot.add(ferramenta);
  // mochila com painéis, mangueiras e uma luz
  const mochila = grupo('mochila', [corpoVolume(retangulo(0.36, 0.76, tons(COR.cinza.sombra), { raio: 0.1 }), 0.36, 0.76, COR.cinza, [retangulo(0.36, 0.1, A, { y: 0.14, z: 0.01, grad: 'liso' }), retangulo(0.36, 0.04, A2, { y: 0.04, z: 0.011, grad: 'liso' }), retangulo(0.2, 0.2, COR.grafite, { y: -0.16, raio: 0.03, z: 0.011, grad: 'liso' }), circulo(0.045, COR.verde, { x: 0, y: -0.16, z: 0.012, grad: 'r' }), ...[-0.25, 0.25].map((y) => retangulo(0.36, 0.025, tons(COR.grafite.sombra), { y, z: 0.011, grad: 'liso', op: 0.6 }))], { cx: 0, cy: 0 }), halo(0.2, COR.verde.base, 0.7, { y: -0.16, z: 0.02 })], { x: -0.47, y: 1.2, z: -0.02 });
  mochila.scale.set(1, 0.9, 1);
  const mangueira = grupo('mangueira', [traco([[-0.3, 1.31], [-0.12, 1.43], [0.04, 1.33]], 0.06, COR.cinza, { z: 0.05, grad: 'v' }), traco([[-0.3, 1.11], [-0.1, 1.05], [0.06, 1.15]], 0.05, COR.grafite, { z: 0.05 })]);
  const tronco = grupo('tronco', [corpoVolume(retangulo(0.66, 0.78, tons(COR.branco.sombra), { raio: 0.22 }), 0.66, 0.78, COR.branco, [retangulo(0.68, 0.1, A, { y: -0.3, z: 0.01, grad: 'h' }), retangulo(0.68, 0.04, A2, { y: -0.2, z: 0.011, grad: 'h' }), retangulo(0.2, 0.14, A2, { x: -0.18, y: 0.06, raio: 0.03, z: 0.013, grad: 'v', op: 0.9 }), retangulo(0.5, 0.05, tons(COR.branco.sombra), { y: 0.0, z: 0.01, grad: 'liso', op: 0.6 }), retangulo(0.17, 0.16, tons(COR.grafite.base), { x: -0.2, y: -0.3, raio: 0.03, z: 0.012, grad: 'liso' }), pontos(16, semente, [COR.cinza.base, COR.branco.base], { w: 0.5, h: 0.6, rMin: 0.01, rMax: 0.02, op: 0.5, z: 0.02 })], { cx: 0, cy: 0 }),
    corpoVolume(retangulo(0.32, 0.22, tons(COR.grafite.sombra), { x: 0.12, y: 0.12, raio: 0.04 }), 0.32, 0.22, COR.grafite, [circulo(0.035, COR.vermelho, { x: 0.04, y: 0.14, z: 0.01, grad: 'r' }), circulo(0.035, COR.amarelo, { x: 0.12, y: 0.14, z: 0.01, grad: 'r' }), circulo(0.035, COR.ciano, { x: 0.2, y: 0.14, z: 0.01, grad: 'r' }), retangulo(0.26, 0.04, tons(COR.cinza.base), { x: 0.12, y: 0.07, z: 0.01, grad: 'liso' })], { cx: 0.12, cy: 0.12 }).translateZ(0.02)], { x: 0, y: 0, z: 0 });
  const troncoEsc = grupo('tronco-esc', [tronco], { x: 0, y: 1.2, z: 0.02 }); // o tronco é 12% mais curto; `tronco` continua respirando por dentro
  troncoEsc.scale.set(1, 0.88, 1);
  const pescoco = retangulo(0.38, 0.1, COR.cinza, { x: 0.03, y: 1.53, raio: 0.04, z: 0.01, grad: 'v' });
  const anelPescoco = retangulo(0.52, 0.08, A, { x: 0.04, y: 1.49, raio: 0.03, z: 0.012, grad: 'h' });
  // capacete: casco com volume, viseira dourada com o rosto genérico atrás do vidro (olhos piscam, boca troca)
  // rosto na mesma linguagem das pessoas (v5): olhos grandes e brancos quase se tocando com pupila preta pequena, nariz em cunha, boca de traço; sem sobrancelha nem rubor
  const olhos = [-1, 1].map((s) => grupo('olho', [elipse(0.068, 0.072, tons(COR.branco.base), { grad: 'liso' }), circulo(0.034, tons(COR.tinta.base), { x: 0.02, grad: 'liso', z: 0.001 })], { x: 0.03 + s * 0.073, y: 0.05, z: 0.003 }));
  const sobr = [];
  const sorriso = caminho([['m', -0.05, 0], ['q', 0, -0.055, 0.05, 0], ['q', 0, -0.018, -0.05, 0], ['z']], COR.vermelho, { grad: 'v' });
  const bocaO = elipse(0.022, 0.03, tons(COR.vermelho.sombra), { grad: 'liso' });
  const boca = grupo('boca', [sorriso, bocaO], { x: 0.04, y: -0.1, z: 0.003 });
  const rosto = [elipse(0.2, 0.25, PELE.dourada, { x: 0.025, grad: 'liso' }), elipse(0.03, 0.045, tons(PELE.dourada.sombra), { x: 0.04, y: -0.035, grad: 'liso', z: 0.002 }), ...sobr, ...olhos, boca];
  const visor = recortar(elipse(0.25, 0.3, tons(COR.tinta.base), { grad: 'liso' }), [...rosto, elipse(0.25, 0.3, COR.amarelo, { grad: 'd', forca: 0.8, op: 0.3, z: 0.01 }), listras(0.6, 0.7, 30, 0.04, 0.16, T(COR.branco.base), { op: 0.18, z: 0.011 }), arco(0.18, 0.23, 110, 190, luzDe(COR.amarelo), { op: 0.8, z: 0.012 })]);
  visor.position.set(0.13, 0, 0.004);
  const casco = corpoVolume(circulo(0.38, tons(COR.branco.sombra), { grad: 'liso' }), 0.76, 0.76, COR.branco, [retangulo(0.76, 0.06, A, { y: -0.26, z: 0.01, grad: 'liso' }), circulo(0.04, COR.vermelho, { x: -0.1, y: 0.34, z: 0.012, grad: 'r' })], { cx: 0, cy: 0 });
  const luzCasco = grupo('luz-casco', [halo(0.3, COR.vermelho.base, 0.8), circulo(0.035, luzDe(COR.vermelho), { grad: 'r' })], { x: -0.1, y: 0.35, z: 0.05 });
  const capacete = grupo('capacete', [casco, visor, brilho(0.12, { x: 0.02, y: 0.2 }), luzCasco], { x: 0.05, y: 1.89, z: 0.05 });
  capacete.scale.set(1.22, 1.22, 1); // capacete maior: a cabeça carrega o personagem
  visor.children.length; // (o visor é um grupo recortado)
  // cabo de segurança em cadeia: 7 segmentos que se seguem
  const NS = 7, cabo = [], segs = grupo('cabo', [], { x: -0.62, y: 0.95, z: -0.05 });
  let pai = segs;
  for (let i = 0; i < NS; i++) { const seg = pivo(i ? -0.34 : 0, 0, [retangulo(0.36, 0.06, i % 2 ? COR.amarelo : COR.branco, { x: -0.17, raio: 0.03, grad: 'v' }), circulo(0.04, COR.cinza, { grad: 'd', z: 0.001 })], {}); pai.add(seg); cabo.push(seg); pai = seg; }
  corpo.add(longe.ombro, perLonge.ombro, segs, mochila, perPerto.ombro, troncoEsc, mangueira, pescoco, anelPescoco, capacete, perto.ombro);
  corpo.position.y = pose === 'andando' ? 0 : -1.2 * 0.8;
  raiz.add(corpo);
  // chão (andando): sombra de contato e poeira que sobe a cada passo
  let poeira = [];
  if (pose === 'andando') {
    raiz.add(sombraDeChao(1.9, 0.4, { z: -0.1 }));
    poeira = [0, 1].map((i) => { const g = soltar(nuvem(10, semente + i, COR.areia, { w: 0.5, h: 0.3, rMin: 0.04, rMax: 0.1, op: 0.9 })); g.position.z = 0.1; raiz.add(g); return g; });
  }
  const s = (x) => Math.sin(x);
  const P = 12;
  const animar = (t) => {
    const resp = respirar(t, 1 / P * 4, 0.012);
    tronco.scale.set(resp, 1 / resp, 1);
    // cabo: cada segmento atrasa em relação ao anterior e a amplitude cresce
    const ang = cadeia(t, NS, (u) => s(TAU * u / P * 2), { atraso: 0.18, amp: 1.0 });
    cabo.forEach((sg, i) => { sg.rotation.z = rad((i ? 14 : -8 + 20 * s(TAU * t / P)) * ang[i] + (i ? 3 : 0)); });
    const pisca = piscada(t, P / 3, 0.18, 0.5);
    olhos.forEach((o) => { o.scale.y = Math.max(0.08, 1 - 0.92 * pisca); });
    const trocaBoca = Math.floor(ciclo(t, P) * 3) % 3 === 2;
    boca.children[0].visible = !trocaBoca; boca.children[1].visible = trocaBoca;
    luzCasco.scale.setScalar(0.7 + 0.5 * pulso(t, P, 6, 0)); opacidade(luzCasco, 0.3 + 0.7 * pulso(t, P, 6, 0));
    if (pose === 'flutuando') {
      // o tronco lidera; ombro > cotovelo > mão atrasam (mola); a cabeça segue
      const f = (u) => 0.5 + 0.5 * s(TAU * u / P * 2);
      corpo.rotation.z = rad(-20 + 7 * s(TAU * t / P));
      raiz.position.y = 0.14 * s(TAU * t / P * 2 + 0.3);
      capacete.rotation.z = rad(5 * s(TAU * (t - 0.18) / P * 2 + 0.5));
      perto.ombro.rotation.z = rad(52 + 16 * s(TAU * (t) / P * 2)); perto.cot.rotation.z = rad(28 + 18 * s(TAU * (t - 0.14) / P * 2 + 1));
      longe.ombro.rotation.z = rad(24 + 14 * s(TAU * (t - 0.06) / P * 2 + 2.4)); longe.cot.rotation.z = rad(40 + 14 * s(TAU * (t - 0.2) / P * 2 + 3.4));
      perPerto.ombro.rotation.z = rad(-14 + 10 * s(TAU * (t - 0.1) / P * 2 + 0.5)); perPerto.cot.rotation.z = rad(-24 - 14 * s(TAU * (t - 0.26) / P * 2 + 1.5));
      perLonge.ombro.rotation.z = rad(12 + 10 * s(TAU * (t - 0.16) / P * 2 + 2.3)); perLonge.cot.rotation.z = rad(-30 - 14 * s(TAU * (t - 0.32) / P * 2 + 3.4));
    } else if (pose === 'trabalhando') {
      corpo.rotation.z = rad(-8 + 3 * s(TAU * t / P * 2));
      raiz.position.y = 0.08 * s(TAU * t / P * 2);
      const c = ciclo(t, P / 3), subida = mola(entre(c, 0, 0.5, ease.out) * 1.2) ;
      capacete.rotation.z = rad(3 * s(TAU * (t - 0.12) / P * 3));
      perto.ombro.rotation.z = rad(92 + 6 * s(TAU * t / P * 6)); perto.cot.rotation.z = rad(10 + 16 * s(TAU * (t - 0.1) / P * 6 + 1));
      longe.ombro.rotation.z = rad(72 + 5 * s(TAU * (t - 0.05) / P * 6 + 0.6)); longe.cot.rotation.z = rad(22 + 11 * s(TAU * (t - 0.15) / P * 6 + 1.6));
      perPerto.ombro.rotation.z = rad(-34 + 5 * s(TAU * t / P * 2)); perPerto.cot.rotation.z = rad(-22 - 4 * s(TAU * (t - 0.2) / P * 2));
      perLonge.ombro.rotation.z = rad(-24 + 5 * s(TAU * (t - 0.1) / P * 2 + 1)); perLonge.cot.rotation.z = rad(-26 - 4 * s(TAU * (t - 0.3) / P * 2));
      ferramenta.rotation.z = rad(10 * s(TAU * (t - 0.2) / P * 6));
    } else {
      const f = TAU * t / P * 11, sn = s(f);
      corpo.rotation.z = rad(4);
      raiz.position.y = 0.035 * Math.abs(s(f));
      capacete.rotation.z = rad(2.5 * s(f - 0.5));
      perPerto.ombro.rotation.z = rad(26 * sn); perPerto.cot.rotation.z = rad(-(6 + 22 * Math.max(0, -Math.cos(f) * Math.sign(sn) + 0.2)));
      perLonge.ombro.rotation.z = rad(-26 * sn); perLonge.cot.rotation.z = rad(-(6 + 22 * Math.max(0, Math.cos(f) * Math.sign(sn) + 0.2)));
      perto.ombro.rotation.z = rad(-22 * s(f - 0.3)); perto.cot.rotation.z = rad(10 + 10 * Math.max(0, -s(f - 0.5)));
      longe.ombro.rotation.z = rad(22 * s(f - 0.3)); longe.cot.rotation.z = rad(10 + 10 * Math.max(0, s(f - 0.5)));
      poeira.forEach((g, i) => { const u = mod(ciclo(t, P / 11) * 1 + i * 0.5, 1); g.position.set(0.1 + i * 0.5 - 0.3, 0.1 + 0.15 * u, 0.1); g.scale.setScalar(0.4 + 1.2 * u); opacidade(g, 1 - u); });
    }
    [longe, perLonge, perPerto, perto].forEach((m) => m.fita.dobrar(m.cot.rotation.z)); // a fita acompanha o ângulo do cotovelo e do joelho
  };
  animar(0);
  return { raiz, animar, P };
}

export function astronauta({ pose = 'flutuando', cor = 'laranja', semente = 1 } = {}) {
  const R = aleatorio(semente), peca = astronautaPeca({ pose, cor, semente }), P = peca.P;
  const andando = pose === 'andando';
  const ceu = ceuEstrelado(semente, { w: 24, h: 16, periodo: P, brilhos: 3, cores: [COR.branco, COR.ciano, COR.anil], escala: 0.9, bokeh: 1, z: 0.05, neblina: [COR.anil, COR.roxo, COR.turquesa] });
  const pl = planetaDeFundo(andando ? COR.azul : cor === 'turquesa' ? COR.roxo : COR.azul, semente, { r: andando ? 2.3 : 12, y: andando ? 2.6 : -12.6, aura: COR.ciano });
  pl.position.x = andando ? 3.6 : -1;
  // camadas (kit/camadas.js): céu, planeta e colinas = fundo; estrelas do meio = ambiente; chão lunar = chao; bokeh = frente;
  // o astronauta = daPeca, com a sombra de contato e a poeira que os próprios passos levantam
  const fundo = marcarCamada(grupo('fundo', [ceu.raiz, pl]), 'fundo');
  const meio = marcarCamada(grupo('meio', [pontos(30, semente + 1, [COR.branco.base, luzDe(COR.ciano)], { w: 16, h: 10, rMin: 0.03, rMax: 0.08, op: 0.9 })]), 'ambiente');
  const acao = grupo('acao', [daPeca(peca.raiz)]);
  acao.scale.setScalar(1.6);
  if (andando) acao.position.y = -1.3;
  // chão lunar (andando): 3 tons, crateras e pedrinhas, que corre para trás; o fundo corre devagar
  // o chão e as colinas são LADRILHOS iguais: andar um ladrilho por loop fecha o ciclo sem salto
  const tileChao = (i) => grupo('ladrilho', [retangulo(12.04, 3, tons(COR.cinza.sombra), { y: 0, ancora: [0.5, 1] }), retangulo(12.04, 2.6, T(naPaleta('#B0A5AE')), { y: 0, ancora: [0.5, 1], z: 0.001, grad: 'v', forca: 0.4 }), retangulo(12.04, 0.16, luzDe(COR.cinza), { y: -0.03, ancora: [0.5, 1], z: 0.002, op: 0.8 }), pontos(26, semente + 2, [COR.branco.base, tons(COR.cinza.sombra).base, COR.areia.base], { w: 11.6, h: 2.2, rMin: 0.04, rMax: 0.12, op: 0.8, y: -1.3, z: 0.003 }), ...[-3, 3.3].map((x, k) => grupo('cratera', [elipse(0.8 + k * 0.15, 0.12, tons(COR.cinza.sombra), { x, y: -0.9 - k * 0.5, grad: 'liso', op: 0.7 }), elipse(0.62 + k * 0.1, 0.08, luzDe(COR.cinza), { x: x + 0.05, y: -0.93 - k * 0.5, grad: 'liso', op: 0.6, z: 0.001 })], { z: 0.004 }))], { x: -24 + i * 12 });
  const chao = marcarCamada(grupo('chao', [0, 1, 2, 3, 4].map(tileChao)), 'chao');
  chao.position.set(0, -1.3, -0.2);
  const tileColina = (i) => grupo('ladrilho', [nuvem(9, semente + 3, T(naPaleta('#B0A5AE')), { w: 6, h: 0.6, rMin: 0.25, rMax: 0.6, op: 0.6, y: -0.6 }), nuvem(7, semente + 4, COR.anil, { w: 6, h: 0.5, rMin: 0.2, rMax: 0.5, op: 0.4, y: -0.3, z: 0.01 })], { x: -15 + i * 6 });
  const colinas = marcarCamada(grupo('colinas', [0, 1, 2, 3, 4, 5].map(tileColina)), 'fundo'); // horizonte longe: a peça não pisa nelas
  const frente = marcarCamada(grupo('frente', [pontos(8, semente + 11, [COR.anil.base, luzDe(COR.ciano)], { w: 16, h: 10, rMin: 0.3, rMax: 0.9, op: 0.09 }), pontos(12, semente + 12, [luzDe(COR.ciano), COR.branco.base], { w: 16, h: 10, rMin: 0.04, rMax: 0.12, op: 0.4, z: 0.01 })]), 'frente');
  const camadas = [camada('fundo', fundo, 18), camada('meio', meio, 7)];
  if (andando) camadas.push(camada('colinas', colinas, 3));
  camadas.push(camada('acao', acao, 0));
  if (andando) camadas.push(camada('chao', chao, -0.3));
  camadas.push(camada('frente', frente, -0.9));
  const cena = cenaEmCamadas({ camadas, camera: camLoop(P, { ax: 0.25, ay: 0.12, az: 0.07, roll: 0.5 }) });
  const base = cena.animar;
  cena.animar = (t) => {
    base(t); ceu.animar(t); peca.animar(t);
    meio.position.x = 0.3 * senP(t, P, 1, 0.6); frente.position.x = 0.4 * senP(t, P, 1, 2);
    if (andando) { colinas.position.x = -6 * ciclo(t, P); chao.position.x = -12 * ciclo(t, P); }
  };
  cena.animar(0);
  return cena;
}
