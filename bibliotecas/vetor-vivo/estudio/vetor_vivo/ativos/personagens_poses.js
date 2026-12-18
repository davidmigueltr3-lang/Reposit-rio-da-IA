// Movimento do elenco "vetor vivo" (v2): repouso com respiração, gestos com AÇÃO SOBREPOSTA e mola, ciclo de andar, poses com entrada e
// saída, peças secundárias que seguem com atraso (rabo, cordões, chapéu, barba, coque), piscada e fala por TROCA DE PEÇAS.
// Tudo é função PURA de t (segundos): nada guarda estado, nada acumula; cada animar(t) reescreve todas as articulações.
// Ângulos em graus, "para frente" (+x) positivo (ver personagens_rig.js).
import { ease, mola, onda, ciclo, chaves, piscada } from '../kit/anim.js';
import { resolver, aplicar, misturar, lim, mix } from './personagens_rig.js';

const PI = Math.PI;
const rad = (g) => (g * PI) / 180;
export const T_LACO = 4.8; // período dos laços de repouso e gesto (as piscadas e a respiração dividem este período: o laço fecha)
const MOLA = { freq: 6, amort: 4.5 }; // sobe, passa uns 10% e assenta

// alvo do tornozelo (relativo ao quadril da perna) para um pé a dx à frente do quadril, levantado "lift" do chão,
// com o corpo deslocado y da altura em pé e a sola inclinada "pit" graus (positivo = ponta para cima)
export const pe = (P, dx, lift = 0, pit = 0, y = 0) => [dx, lift - (P.J.a + P.J.b) - y, pit];

const fundir = (P, spec) => ({ ...P.base, ...spec, torso: (P.base.torso || 0) + (spec.torso || 0), cabeca: (P.base.cabeca || 0) + (spec.cabeca || 0) });
export const resolverComBase = (P, spec) => resolver(P, fundir(P, spec));

// ---------- repouso: respiração, peso que passa de um pé ao outro, cabeça que segue ----------
// O corpo lidera; a cabeça atrasa 0,12 s; os braços atrasam mais. Os pés ficam plantados (IK).
export function repouso(P, t, { T = T_LACO, sway = 1, bob = 0.005 } = {}) {
  const w = (2 * PI) / T;
  const x = sway * 0.012 * Math.sin(w * t), y = bob * Math.sin(2 * w * t);
  return {
    x, y,
    torso: 0.8 * sway * Math.sin(w * (t - 0.04) + 0.6),
    cabeca: 1.4 * sway * Math.sin(w * (t - 0.12) + 0.6),
    bE: [-6 + 1.6 * Math.sin(w * (t - 0.1)), 4 + 1.2 * Math.sin(w * (t - 0.18)), 1.5 * Math.sin(w * (t - 0.26))],
    bD: [6 - 1.6 * Math.sin(w * (t - 0.1)), 4 + 1.2 * Math.sin(w * (t - 0.18)), -1.5 * Math.sin(w * (t - 0.26))],
    peE: pe(P, -x, 0, 0, y), peD: pe(P, -x, 0, 0, y),
  };
}

// pesos da mola para uma janela [t0, t1] (o gesto entra em t0, sai em t1): cada grupo de articulações atrasa um pouco
export function pesosJanela(tau, t0, t1) {
  const w = (d) => mola(tau - t0 - d, MOLA) - mola(tau - t1 - d, MOLA);
  return { corpo: w(0), perna: w(0.02), ombro: w(0.04), cabeca: w(0.1), cotovelo: w(0.1), punho: w(0.17) };
}

// ---------- gestos de repouso de cada um (o laço de 4,8 s: repouso, gesto, repouso) ----------
// spec: pose do gesto (mesmo formato de resolver); fala: janela em que a boca troca de peça; onda: oscilação do punho durante o gesto.
export const GESTOS = {
  nico: { t0: 1.0, t1: 2.6, spec: { bD: [128, 52, 0], torso: 2, cabeca: 4, frenteE: false }, onda: { hz: 2.6, amp: 20 }, fala: [1.25, 2.3] },
  bia: { t0: 1.0, t1: 2.7, spec: { mE: [-0.2, 0.6], dobraE: -1, torso: 1, cabeca: -3, frenteE: true, zE: 0.03 }, fala: [1.3, 2.4] },
  tico: { t0: 1.0, t1: 2.2, spec: { bE: [-148, -8, 0], bD: [148, 8, 0], torso: -4, cabeca: -6, frenteE: true }, pulo: 0.1, fala: [1.1, 2.1] },
  'vo-ze': { t0: 1.1, t1: 3.0, spec: { mD: [0.1, 0.4], dobraD: 1, torso: 1, cabeca: 3 }, fala: [1.6, 2.7] },
  'dra-lia': { t0: 1.0, t1: 2.7, spec: { bD: [162, 22, 0], torso: -1, cabeca: 2 }, onda: { hz: 1.2, amp: 8 }, fala: [1.2, 2.4] },
  'seu-bruno': { t0: 1.0, t1: 2.8, spec: { mD: [0.34, 0.1], dobraD: 1, torso: 2, cabeca: 0 }, sacudir: { hz: 2.5, amp: 4 }, fala: [1.3, 2.5] },
};

// Estado de um personagem parado que faz o gesto dele no laço: devolve a pose resolvida (e os pesos, para os adornos).
export function estadoGesto(P, t, pf = {}) {
  const T = pf.T || T_LACO, g = GESTOS[P.quem], tau = ciclo(t, T) * T;
  const Rn = resolverComBase(P, repouso(P, t, pf));
  const Ra = resolverComBase(P, { ...repouso(P, t, pf), ...g.spec, y: (g.spec.y || 0), peE: undefined, peD: undefined, pE: undefined, pD: undefined });
  const k = pesosJanela(tau, g.t0, g.t1);
  const R = misturar(Rn, Ra, k);
  // pés: continuam plantados no repouso (a pose do gesto não mexe nas pernas)
  R.pE = Rn.pE; R.pD = Rn.pD;
  const ativo = lim(k.ombro, 0, 1);
  if (g.onda) R[g.spec.bD ? 'bD' : 'bE'][2] += onda(tau, g.onda.hz, g.onda.amp * ativo, 0);
  if (g.sacudir) R.cabeca += onda(tau, g.sacudir.hz, g.sacudir.amp * ativo, 0.4);
  if (g.pulo) {
    const u = (tau - g.t0 - 0.35) / 0.55;
    if (u > 0 && u < 1) R.y += g.pulo * Math.sin(PI * ease.suave(u)) * (1 - 0.15 * u);
    // squash e stretch: agacha antes, estica ao sair do chão, achata ao pousar e assenta
    R.sq = chaves(tau - (g.t0 + 0.35), [[-0.3, 0], [-0.08, -0.07], [0.12, 0.06], [0.3, 0.0], [0.5, 0.0], [0.6, -0.08], [0.8, 0.02], [1.0, 0]], ease.suave);
  }
  R._pesos = k; R._tau = tau;
  return R;
}

// ---------- face: piscada e fala por troca de peças ----------
export function animarFace(P, t, { T = T_LACO, fala = null } = {}) {
  const tau = ciclo(t, T) * T;
  const p = piscada(t, T, 0.16, -(T / 2) + 0.08);                       // uma piscada por laço, em T/2
  const J = P.J;
  J.olhos.forEach((o) => {
    o.aberto.visible = p < 0.4;
    o.fechado.visible = p >= 0.4;
    o.aberto.scale.y = p < 0.4 ? 1 - p * 0.9 : 1;                        // aperta antes de trocar para a peça fechada
  });
  const { base, fala1, fala2 } = J.bocas;
  let v = 0;
  if (fala && tau >= fala[0] && tau < fala[1]) v = [1, 2, 1, 0][Math.floor((tau - fala[0]) / 0.17) % 4];
  base.visible = v === 0; fala1.visible = v === 1; fala2.visible = v === 2;
  // sobrancelhas sobem um pouco quando fala (rotação e posição absolutas, nada acumulado)
  const sob = fala && tau >= fala[0] && tau < fala[1] ? 0.012 * P.S.dim.R * (0.5 + 0.5 * Math.sin(2 * PI * 3.2 * tau)) : 0;
  J.sobs.forEach((s) => { s.position.y = s.userData.y0 + sob; });
}

// ---------- peças secundárias: seguem o corpo com atraso e passam do ponto ----------
// sinal = quanto o corpo está se mexendo (altura, tronco, cabeça); a peça gira pela DIFERENÇA entre o sinal de agora e o de d segundos atrás
// (é o atraso), mais uma ondulação própria. Rabo de cavalo e cordões atrasam mais que chapéu e barba.
export function animarSecundarios(P, t, estadoFn, T = T_LACO) {
  const S = (tt) => { const q = estadoFn(tt); return q.y * 60 + q.torso * 0.6 + q.cabeca * 0.35 + q.x * 40; };
  const s0 = S(t), w = 1 / T;
  const gira = (d, k, A, hz, fase = 0) => rad(lim(k * (S(t - d) - s0), -22, 22) + onda(t - d, hz, A, fase));
  const sec = P.J.sec;
  if (sec.topete) sec.topete.rotation.z = gira(0.1, 0.5, 2.5, 2 * w, 0.4);
  if (sec.cordoes) sec.cordoes.forEach((c, i) => { c.rotation.z = gira(0.08 + i * 0.06, 0.9, 1.8, 2 * w, i * 1.3); });
  if (sec.rabo) sec.rabo.forEach((r, i) => { r.rotation.z = gira(0.07 * (i + 1), 0.7 + 0.2 * i, 2.5 + i * 1.2, 2 * w, 0.5 + i * 0.4); });
  if (sec.chapeu) sec.chapeu.rotation.z = gira(0.06, 0.3, 0.8, 2 * w, 0.2);
  if (sec.barba) sec.barba.rotation.z = gira(0.09, 0.35, 0.8, 2 * w, 1.0);
  if (sec.coque) sec.coque.rotation.z = gira(0.1, 0.5, 1.2, 2 * w, 0.8);
  if (sec.oculos) sec.oculos.rotation.z = gira(0.05, 0.25, 0.5, 2 * w, 0.1);
  if (sec.saia) sec.saia.rotation.z = gira(0.08, 0.6, 0.8, 2 * w, 1.5);
}

// Aplica tudo de um quadro: pose, respiração (o peito aperta em x e estica em y, o volume se mantém), secundários e face.
export function animarCorpo(P, t, estadoFn, { T = T_LACO, respHz = 2, resp = 0.012, fala = null, TFace = T } = {}) {
  const R = estadoFn(t);
  aplicar(P, R);
  const sq = R.sq || 0;
  P.raiz.scale.set(1 / Math.sqrt(1 + sq), 1 + sq, 1);                  // squash e stretch a partir dos pés
  const r = 1 + resp * Math.sin(2 * PI * (respHz / T) * t);
  P.J.peito.scale.set(r, 1 / r, 1);
  animarSecundarios(P, t, estadoFn, T);
  animarFace(P, t, { T: TFace, fala });
}

// ---------- ciclo de andar ----------
// 6 quadros por ciclo (periodo = 1 s): contato, abaixa, passagem (perna direita) e o mesmo com a esquerda. Pés plantados por IK; o
// corpo sobe e desce; braços e antebraços atrasam em relação à perna (ação sobreposta). humor: 'animado' ou 'cansado'.
export function poseAndar(P, t, { periodo = 1.0, humor = 'animado' } = {}) {
  const cansado = humor === 'cansado', apress = humor === 'apressado';
  const S = cansado ? 0.2 : apress ? 0.28 : 0.25, lift = cansado ? 0.06 : apress ? 0.12 : 0.1, A = cansado ? 16 : apress ? 42 : 34, quica = cansado ? 0.7 : apress ? 1.2 : 1;
  const fase = ciclo(t, periodo), u = ciclo(fase, 0.5);
  const alt = chaves(u, [[0, -0.045], [1 / 3, -0.07], [2 / 3, -0.012], [1, -0.045]], ease.suave) * quica;
  const perna = (psi) => {
    const d = 0.6;
    if (psi < d) {
      const p = psi / d;
      return { x: mix(S, -S, p), lift: 0, pit: p < 0.15 ? mix(18, 0, p / 0.15) : p > 0.75 ? mix(0, -32, (p - 0.75) / 0.25) : 0 };
    }
    const s = (psi - d) / (1 - d), e = ease.suave(s);
    return { x: mix(-S, S, e), lift: lift * Math.sin(PI * s), pit: mix(-32, 18, e) };
  };
  const D = perna(fase), E = perna(ciclo(fase + 0.5, 1));
  const cos = (d) => Math.cos(2 * PI * ciclo(t - d, periodo));
  const c0 = cos(0), c1 = cos(0.06), c2 = cos(0.12);
  return {
    y: alt,
    torso: (cansado ? 9 : apress ? 8 : 4) + onda(t, 2 / periodo, 1.2, 0.6),
    cabeca: (cansado ? 9 : apress ? 2 : -2) + onda(t - 0.1, 2 / periodo, 1.6, 0.6),
    peD: pe(P, D.x, D.lift, D.pit, alt),
    peE: pe(P, E.x, E.lift, E.pit, alt),
    // braços em torno de uma posição aberta (não cruzam o tronco, que está de frente); cotovelo e mão atrasam
    bD: [A * 0.5 - A * 0.72 * c0, 8 + 26 * Math.max(0, -c1), -10 * c2],
    bE: [-A * 0.5 + A * 0.72 * c0, 8 + 26 * Math.max(0, c1), 10 * c2],
    frenteE: true,
  };
}

// ---------- poses do Nico (e de qualquer personagem) ----------
// Cada pose devolve a pose-alvo (spec), a expressão e o tipo de mão que combinam; a entrada e a saída são animadas em estadoPose().
export const POSES = {
  acenando: () => ({ expressao: 'feliz', maos: { D: 'espalmada' }, spec: { torso: 2, cabeca: 4, bD: [125, 55, 0], bE: [-7, 6, 0], frenteE: false }, onda: { campo: 'bD', hz: 2.4, amp: 22 } }),
  apontando: (P) => ({ expressao: 'surpreso', maos: { D: 'aponta' }, spec: { torso: 4, cabeca: 2, bD: [88, 0, 0], mE: [-0.17, 0.07], peE: pe(P, -0.02, 0, 0), peD: pe(P, 0.1, 0, 0), frenteE: true } }),
  pensando: () => ({ expressao: 'pensativo', maos: {}, spec: { torso: 0, cabeca: 6, mE: [0.11, 0.43], mD: [-0.04, 0.17], frenteE: true, zE: -0.02 } }),
  sentado: (P) => ({ expressao: 'neutro', maos: {}, banco: true, spec: { y: -P.J.a, torso: 5, cabeca: 3, pE: [90, -90, 0], pD: [90, -90, 0], mE: [0.0, 0.1], mD: [0.32, 0.1], frenteE: true, zE: -0.02 } }),
  assustado: (P) => ({ expressao: 'medo', maos: { E: 'espalmada', D: 'espalmada' }, gotas: true, spec: { y: -0.05, torso: -13, cabeca: -9, mE: [-0.28, 0.64], mD: [0.3, 0.64], peE: pe(P, -0.14, 0, 0, -0.05), peD: pe(P, 0.2, 0, 0, -0.05), frenteE: true, zE: 0 }, tremor: true }),
  comemorando: () => ({ expressao: 'euforia', maos: { E: 'punho', D: 'punho' }, confete: true, spec: { y: 0.3, torso: -4, cabeca: -6, bE: [-142, -6, 0], bD: [142, 6, 0], pE: [-22, -58, 18], pD: [14, -52, 6], frenteE: true } }),
};

export const T_POSE = 3.6; // laço da pose: entra em 0,15 s, fica até 2,6 s, sai (volta ao repouso) e assenta
export const POSE_T0 = 0.15, POSE_T1 = 2.6;

// Estado de uma pose no laço: do repouso até a pose (com ação sobreposta e mola) e de volta, com oscilações durante o "segura".
export function estadoPose(P, t, def, { T = T_POSE } = {}) {
  const tau = ciclo(t, T) * T;
  const Rn = resolverComBase(P, repouso(P, t, { T, sway: 0.6 }));
  const alvo = def.spec;
  const R1 = resolverComBase(P, { ...alvo, bE: alvo.bE, y: alvo.y || 0 });
  const k = pesosJanela(tau, POSE_T0, POSE_T1);
  const R = misturar(Rn, R1, k);
  if (!alvo.pE && !alvo.peE) { R.pE = Rn.pE; R.pD = Rn.pD; }
  const seg = lim(k.ombro, 0, 1) * (1 - 0.0);
  if (def.onda) R[def.onda.campo][2] += onda(tau, def.onda.hz, def.onda.amp * seg, 0);
  if (def.tremor) { const a = seg * 0.9; R.x += onda(tau, 17, 0.004 * a); R.cabeca += onda(tau, 13, 1.4 * a, 0.7); R.torso += onda(tau, 15, 0.9 * a); }
  if (def.expressao === 'euforia') R.y += 0.035 * Math.sin(2 * PI * 1.5 * (tau - POSE_T0)) * lim(k.corpo, 0, 1);
  R._pesos = k; R._tau = tau;
  return R;
}
