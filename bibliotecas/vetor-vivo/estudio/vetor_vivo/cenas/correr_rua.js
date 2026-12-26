// CORRER 3D NA RUA (10 s): um corredor (o herói, camiseta laranja e bolsa) e uma corredora de vestido correm pela calçada da rua-viva. Plano de LADO (perfil puro, a câmera acompanha o corredor);
// depois os dois VIRAM (cabeça na frente do corpo, curva de quinto grau) e passam a correr na DIAGONAL, na direção da câmera: plano em 3/4. É a pessoa 3D com o correr por cinemática inversa
// (ativos/pessoas_poses.js, `corrida`): pé de apoio parado no chão, duas fases de voo por ciclo, o corpo em velocidade constante.
// Profundidade por TRUQUE de perspectiva (a câmera é ortográfica): quem corre para a câmera desce na tela (-0,30 por metro de profundidade), cresce (1 + 0,03 por metro) e anda MAIS DEPRESSA na
// tela na mesma proporção (se só crescesse, o pé escorregaria no chão). A descida vale para o CORPO INTEIRO (cisalhamento y' = y - 0,30 z na matriz do corredor): com só a origem descendo, o pé que
// está à frente na diagonal (profundidade própria) escorregava a 0,49 m/s na tela; com o cisalhamento um ponto parado no chão fica parado na tela. Cada pessoa mantém o seu PLANO DE z (a ordem de desenho: mobiliário atrás de todos, a corredora atrás do corredor).
// A câmera é a da rua-viva (camadas com paralaxe, desfoque por profundidade): acompanha o corredor, empurra o zoom na virada e desce junto com ele na diagonal.
// Uso: node vetor_vivo/render_cena.mjs --cena correr-rua --video vetor_vivo/saida/correr-rua.mp4 --dur 10 --w 1920 --h 1080     (--diag confere a ordem dos planos)
import * as THREE from 'three';
import { COR, tons, mistura, retangulo, poligono, traco, grupo, halo, Rb, ease, lim, cenaEmCamadas, pilha, circulo } from '../ativos/cidades_base.js';
import { HORAS, ceuBase, camadaNuvens } from '../ativos/cidades_cenas.js';
import { familia as FAM_CARROS } from '../ativos/carros.js';
import { criarPessoa3D } from '../ativos/pessoa3d.js';
import { CICLO_CORRER } from '../ativos/pessoas_poses.js';
import { fachadasLimpas, skylineLimpo, asfaltoLimpo, calcadaChao } from './rua_cenario.js';
import { ELENCO } from './rua_viva.js';

const D = 10;
const ASP = 16 / 9, ALTURA = 10, LARG = ALTURA * ASP;
const K_PAR = 0.5, fPar = (d) => 1 / (1 + d * K_PAR);
const Y_PES = -0.5, Y_FACHADA = 2.7;
const Z_HEROI = 3.1, Z_CORREDORA = 1.2; // planos de z das duas pessoas: a saia de quem corre em 3/4 com o zoom de perspectiva chega a ~0,85 de meia-espessura (o diagnóstico achou a saia no plano do poste com z 0,9)
const PROF_Y = 0.30, PROF_ESC = 0.03; // truque de perspectiva por metro de profundidade
const TURN0 = 3.9, TURN = 2.0, YAW_B = 38; // a virada para o 3/4: começa em 3,9 s, dura 2,0 s, termina com o corpo a 38 graus (mais lenta, o pé de apoio gira menos em torno do corpo)
const suave = (u) => { const x = Math.min(1, Math.max(0, u)); return x * x * x * (x * (6 * x - 15) + 10); };
const yawEm = (t) => YAW_B * suave((t - TURN0) / TURN);
const PLANOS = {
  ceu: { d: 26, z: -3.0, desfoque: 7 }, nuvens: { d: 16, z: -2.6, desfoque: 6 }, longe: { d: 11, z: -2.2, desfoque: 5.5 }, meio: { d: 5, z: -1.8, desfoque: 4.5 },
  fachadas: { d: 1.6, z: -1.2, desfoque: 3 }, asfalto: { d: 0.6, z: -0.8, desfoque: 1.8 }, carrosLonge: { d: 0.7, z: -0.6, desfoque: 1.5 },
  carrosPerto: { d: 0.5, z: -0.4, desfoque: 1.0 }, calcada: { d: 0, z: 0, desfoque: 0 },
};

// ---------------------------------------------------------------- as duas pessoas e o caminho de cada uma
// caminho(x0, zd0, v): posição na tela (x), profundidade (zd) e escala por instante, integrados a 120 por segundo com o corpo andando na VELOCIDADE DO CICLO x a escala
function caminho(x0, zd0, v) {
  const dt = 1 / 120, N = Math.round(D / dt), X = [x0], Zd = [zd0];
  for (let k = 0; k < N; k++) {
    const y = (yawEm(k * dt) * Math.PI) / 180, esc = 1 + PROF_ESC * Zd[k];
    X.push(X[k] + v * esc * Math.cos(y) * dt); Zd.push(Zd[k] + v * esc * Math.sin(y) * dt);
  }
  const em = (t) => { const k = Math.min(N, Math.max(0, Math.round(t / dt))); return { x: X[k], zd: Zd[k], esc: 1 + PROF_ESC * Zd[k] }; };
  return em;
}
function corredor(cfg, { x0, zd0, z, vAlvo, fase }) {
  let p = criarPessoa3D({ ...cfg, pose: 'correndo', fase });
  if (vAlvo) { // acerta o período para a velocidade desejada: v = passo duplo / (ciclo do correr)
    const passo = p.velocidade * p.periodo * CICLO_CORRER;
    p = criarPessoa3D({ ...cfg, pose: 'correndo', fase, periodo: passo / (vAlvo * CICLO_CORRER) });
  }
  const em = caminho(x0, zd0, p.velocidade), raiz = grupo('corredor', [p.raiz]);
  raiz.matrixAutoUpdate = false; // a posição vai numa matriz com CISALHAMENTO: y' = y - PROF_Y z (a profundidade do corpo inteiro vira altura na tela, não só a da origem)
  const animar = (t) => {
    const c = em(t);
    p.animar(t, 'correndo', { yaw: yawEm(t), yawCabeca: yawEm(t + 0.18), yawOlhos: yawEm(t + 0.3) });
    raiz.matrix.set(1, 0, 0, c.x, 0, 1, -PROF_Y, Y_PES - PROF_Y * c.zd, 0, 0, 1, z, 0, 0, 0, 1);
    raiz.matrixWorldNeedsUpdate = true;
    p.raiz.scale.setScalar(c.esc);
  };
  animar(0);
  return { raiz, animar, v: p.velocidade, p, em };
}

// ---------------------------------------------------------------- câmera (a do herói): acompanha em x e em y, empurra o zoom na virada
const telaX = (t) => -3.6 + 1.8 * suave((t - 4.0) / 2.8); // onde o corredor fica na tela: no terço esquerdo de lado (o espaço à frente dele) e mais ao centro quando vem para a câmera
const zoomDe = (t) => 2.35 + 0.45 * suave((t - 3.6) / 3.4) + 0.05 * (t / D); // o assunto ocupa uns 55% da altura do quadro
let HEROI = null; // preenchido pela calçada
const camera = (t) => {
  const z = zoomDe(t), c = HEROI.em(t), yMeio = Y_PES - PROF_Y * c.zd + 1.0 * c.esc; // y do meio do corpo
  return { x: z * c.x - telaX(t), y: z * yMeio - 3.4, zoom: z, roll: 0.15 * Math.sin(t / 2.3) };
};
const mundoX = (xTela, t, d) => { const c = camera(t), f = fPar(d); return (xTela + c.x * f) / Math.pow(c.zoom, f); };
function alcance(d, margem = 6) {
  let a = 1e9, b = -1e9;
  for (let t = 0; t <= D; t += 0.5) { a = Math.min(a, mundoX(-LARG / 2, t, d)); b = Math.max(b, mundoX(LARG / 2, t, d)); }
  return [a - margem, b + margem];
}

function achatar(raiz, limite = 0.05) {
  raiz.updateMatrixWorld(true);
  let mn = 1e9, mx = -1e9;
  raiz.traverse((m) => { if (m.isMesh) { const z = m.matrixWorld.elements[14]; mn = Math.min(mn, z); mx = Math.max(mx, z); } });
  if (mx - mn > limite) raiz.scale.z *= limite / (mx - mn);
}
const COMPRIMENTO = { sedan: 4.6, taxi: 4.6 };
function carro(tipo, variante, { yRoda, esc = 1, dir = 1, v, tEntra, plano }) {
  const o = FAM_CARROS.itens[tipo].criar({ ...variante, v });
  const raiz = grupo('carro-' + tipo, [o.raiz]);
  raiz.scale.set(dir * esc, esc, 1);
  achatar(raiz, 0.05);
  const alvo = dir > 0 ? -LARG / 2 - 7 : LARG / 2 + 7, x0 = mundoX(alvo, tEntra, plano.d) - dir * v * tEntra;
  const animar = (t) => { o.animar(t); raiz.position.set(x0 + dir * v * t, yRoda, 0); };
  animar(0);
  return { raiz, animar, meio: COMPRIMENTO[tipo] * esc / 2 + 0.3, tipo };
}

function poste(x) {
  const cor = tons(mistura(COR.grafite.base, COR.roxo.base, 0.2));
  return grupo('poste', [
    poligono([[-0.08, 0], [0.08, 0], [0.05, 4.8], [-0.05, 4.8]], cor, { grad: 'h' }), Rb(0.42, 0.14, cor, 0, 0),
    traco([[0, 4.7], [0.7, 5.05]], 0.07, cor, { ponta: 'seca' }), retangulo(0.7, 0.16, cor, { x: 0.95, y: 4.98, ancora: [0.5, 0], raio: 0.06, z: 0.002 }),
    circulo(0.12, tons(COR.amarelo.luz), { x: 0.95, y: 4.93, grad: 'r', z: 0.003 }), halo(1.8, COR.amarelo.luz, 0.3, { x: 0.95, y: 4.7, z: 0.004 }),
  ], { x, y: Y_PES, z: 0.05 });
}

export async function criarCena({ semente = 1 } = {}) {
  const P = { ...HORAS.tarde };
  // calçada com o mobiliário (postes) e as duas pessoas; o herói primeiro (a câmera depende dele)
  const heroi = corredor({ ...ELENCO.heroi }, { x0: 0, zd0: 0, z: Z_HEROI, fase: 0 });
  HEROI = heroi;
  const corredora = corredor({ ...ELENCO.mulher }, { x0: -1.15, zd0: -0.9, z: Z_CORREDORA, vAlvo: heroi.v, fase: 0.5 });
  const [x0, x1] = alcance(PLANOS.calcada.d, 8);
  const cal = grupo('calcada'), mobiliario = grupo('mobiliario'), gente = grupo('pessoas');
  mobiliario.add(calcadaChao({ x0, x1 }).raiz);
  for (let x = Math.floor(x0 / 9) * 9 + 3; x < x1; x += 9) mobiliario.add(poste(x));
  gente.add(corredora.raiz, heroi.raiz);
  cal.add(mobiliario, gente);
  const todos = [heroi, corredora];
  const animCal = (t) => todos.forEach((q) => q.animar(t));

  const ceu = ceuBase(P, 60, semente, { H: 24, Y: 7, solX: 3.6, solY: 8.0, esc: 0.15 });
  const nuv = camadaNuvens(P, 70, semente + 1, { n: 4, y0: 8.4, y1: 11.8, wmin: 5, wmax: 9, v: 0.22 });
  const [m0, m1] = alcance(PLANOS.meio.d, 8), [l0, l1] = alcance(PLANOS.longe.d, 8);
  const meio = skylineLimpo(P, { x0: m0, x1: m1, semente: semente + 4, haze: 0.52, wmin: 3.5, wmax: 7.5, hmin: 3.5, hmax: 9, janelas: true }); meio.raiz.position.y = Y_FACHADA;
  const longe = skylineLimpo(P, { x0: l0, x1: l1, semente: semente + 2, haze: 0.76, wmin: 4, wmax: 9, hmin: 3, hmax: 8, janelas: false }); longe.raiz.position.y = 2.4;
  const [f0, f1] = alcance(PLANOS.fachadas.d, 6);
  const fach = fachadasLimpas(P, { x0: f0, x1: f1, semente: semente + 5, haze: 0.42 }); fach.raiz.position.y = Y_FACHADA;
  const [a0, a1] = alcance(PLANOS.asfalto.d, 6);
  const asf = asfaltoLimpo({ x0: a0, x1: a1 });
  const perto = [carro('sedan', { cor: 'coral' }, { yRoda: 0.55, dir: 1, v: 9.5, tEntra: 1.4, plano: PLANOS.carrosPerto })];
  const lonjeCar = [carro('taxi', { cor: 'amarelo' }, { yRoda: 1.5, esc: 0.88, dir: -1, v: 7.2, tEntra: 2.2, plano: PLANOS.carrosLonge })];
  const gPerto = grupo('carros-perto', perto.map((c) => c.raiz)), gLonge = grupo('carros-longe', lonjeCar.map((c) => c.raiz));

  const lista = [
    ['ceu', ceu.raiz, ceu.anim], ['nuvens', nuv.raiz, nuv.anim], ['longe', longe.raiz, null], ['meio', meio.raiz, null], ['fachadas', fach.raiz, null], ['asfalto', asf.raiz, null],
    ['carrosLonge', gLonge, (t) => lonjeCar.forEach((c) => c.animar(t))], ['carrosPerto', gPerto, (t) => perto.forEach((c) => c.animar(t))], ['calcada', cal, animCal],
  ];
  const camadas = lista.map(([nome, raiz, animar]) => ({ nome, raiz, animar, d: PLANOS[nome].d, z: PLANOS[nome].z }));
  for (const c of camadas) if (['ceu', 'nuvens'].includes(c.nome)) achatar(c.raiz, 0.3);
  const cena = cenaEmCamadas({ camadas, camera, k: K_PAR });

  // ---- diagnóstico: ordem dos planos, mobiliário atrás das pessoas e as duas pessoas nunca no mesmo z quando se sobrepõem em x (conferido a cada 0,25 s)
  const porNome = Object.fromEntries(camadas.map((c) => [c.nome, c.raiz]));
  const faixaZ = (o) => { const b = new THREE.Box3().setFromObject(o); return [b.min.z, b.max.z]; };
  const caixaPessoa = (o) => { const b = new THREE.Box3(); o.traverse((m) => { if (!m.isMesh) return; for (let q = m; q && q !== o; q = q.parent) if (q.name === 'sombra') return; b.union(new THREE.Box3().setFromObject(m)); }); return b; };
  const diagnosticar = ({ passo = 0.25 } = {}) => {
    const v = [], ordem = ['ceu', 'nuvens', 'longe', 'meio', 'fachadas', 'asfalto', 'carrosLonge', 'carrosPerto'];
    let amostras = 0;
    for (let t = 0; t <= D + 1e-9; t += passo) {
      cena.animar(t); cena.raiz.updateMatrixWorld(true); amostras++;
      const f = Object.fromEntries(ordem.map((n) => [n, faixaZ(porNome[n])]));
      for (let i = 0; i + 1 < ordem.length; i++) if (!(f[ordem[i]][1] < f[ordem[i + 1]][0])) v.push(`t=${t.toFixed(2)}: ${ordem[i]} não fica atrás de ${ordem[i + 1]}`);
      const mob = faixaZ(mobiliario), cx = todos.map((q) => caixaPessoa(q.raiz)), pes = [Math.min(...cx.map((b) => b.min.z)), Math.max(...cx.map((b) => b.max.z))];
      if (!(f.carrosPerto[1] < mob[0])) v.push(`t=${t.toFixed(2)}: carrosPerto não fica atrás do mobiliário`);
      if (!(mob[1] < pes[0])) v.push(`t=${t.toFixed(2)}: o mobiliário (z até ${mob[1].toFixed(3)}) não fica atrás das pessoas (z de ${pes[0].toFixed(3)})`);
      const A = cx[0], B = cx[1];
      if (A.min.x < B.max.x && B.min.x < A.max.x && A.min.z < B.max.z && B.min.z < A.max.z) v.push(`t=${t.toFixed(2)}: as duas pessoas se sobrepõem na tela e também em z (${A.min.z.toFixed(2)}..${A.max.z.toFixed(2)} e ${B.min.z.toFixed(2)}..${B.max.z.toFixed(2)})`);
    }
    cena.animar(0);
    return { amostras, violacoes: v };
  };
  const camadasDof = camadas.map((c) => ({ nome: c.nome, obj: c.raiz.parent, desfoque: PLANOS[c.nome].desfoque }));
  return { raiz: cena.raiz, animar: cena.animar, duracao: D, enquadre: { cx: 0, cy: 3.6, altura: ALTURA }, fundo: '#0B0A3A', diagnosticar, camadasDof, vinheta: 0.12 };
}
