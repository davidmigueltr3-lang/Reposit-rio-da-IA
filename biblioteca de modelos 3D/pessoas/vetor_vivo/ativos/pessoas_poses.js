// Poses da família `pessoas` (apoio de ativos/pessoas.js). Cada pose é uma função PURA do tempo t (segundos) em LOOP FECHADO:
// parado e sentado 6 s, acenando 2,4 s, apontando 4 s, andando e correndo um ciclo (periodo). O último instante encosta no primeiro.
// Ângulos em GRAUS, positivo = para a frente (+x). A pessoa olha para +x; um membro que pende tem ângulo 0.
//   q quadril, j joelho (a canela dobra para trás: negativo), pe ÂNGULO ABSOLUTO do pé (0 = plano, + = ponta para cima),
//   o ombro (0 pende, 90 horizontal para a frente, 180 para cima), c cotovelo (+ = antebraço dobra para a frente); cada um é [perto, longe].
//   tr inclinação do tronco para a frente, cab cabeça olhando para cima, ele elevação do corpo (voo), dedos: [{curl, ind, abre}] por mão,
//   boca ('sorriso' | 'aberta' | 'o' | 'neutra'), olhar [gx, gy] (-1..1), sobr (sobrancelhas), energia (0 parado .. 1,7 correndo).
// AÇÃO SOBREPOSTA: quem monta a pessoa (pessoas.js) lê a mesma pose em instantes atrasados (t, t-0,05, t-0,11): o ombro lidera,
// o cotovelo atrasa, a mão atrasa mais e o cabelo, a saia e a cabeça seguem. Nada é linear: ciclos por chaves com tangente contínua,
// subidas de braço com mola (passa do ponto e assenta) e curvas de kit/anim.js.
import { rad } from '../kit/forma.js';
import { ease, entre, mola, ciclo as periodoDe } from '../kit/anim.js';

const TAU = Math.PI * 2;
const sen = (u, k = 1, fase = 0) => Math.sin(TAU * k * u + fase); // u em ciclos (0..1)

// Interpola um ciclo periódico por chaves [[fase, valor], ...] (fases em ordem crescente em 0..1), Hermite com tangente contínua.
export function cicloChaves(fase, chaves) {
  const n = chaves.length;
  const f = fase - Math.floor(fase);
  const P = (i) => { const w = Math.floor(i / n), j = ((i % n) + n) % n; return [chaves[j][0] + w, chaves[j][1]]; };
  let i = -1;
  while (i < n && !(P(i)[0] <= f && f < P(i + 1)[0])) i++;
  const p0 = P(i), p1 = P(i + 1), pm = P(i - 1), pn = P(i + 2);
  const h = p1[0] - p0[0] || 1;
  const m0 = ((p1[1] - pm[1]) / (p1[0] - pm[0])) * h;
  const m1 = ((pn[1] - p0[1]) / (pn[0] - p0[0])) * h;
  const u = (f - p0[0]) / h, u2 = u * u, u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * p0[1] + (u3 - 2 * u2 + u) * m0 + (-2 * u3 + 3 * u2) * p1[1] + (u3 - u2) * m1;
}

// escolhe o estado de uma lista [[ate, valor], ...] pelo instante (em segundos dentro do loop)
const estado = (u, lista) => { for (const [ate, v] of lista) if (u < ate) return v; return lista[lista.length - 1][1]; };

const MAO_RELAX = { curl: 0.34, ind: 0.3, abre: 0.05 };
const mao = (curl, ind = curl, abre = 0) => ({ curl, ind, abre });

// ---- andar por CINEMÁTICA INVERSA (v4) ----
// O ciclo de andar da v1 a v3 era feito à mão por chaves de ângulo (joelho, pé): o pé deslizava, e quando o corpo foi forçado a seguir o pé a velocidade
// dele oscilou de -0,52 a +1,67 m/s por passo (aceleração de 101 m/s², contra 1 a 3 no andar real): o andar "travava". Agora a perna é resolvida por IK:
//   1. O corpo anda em VELOCIDADE CONSTANTE v = S / T (S = passo duplo, T = período).
//   2. O pé de apoio fica PARADO no chão: pousa no calcanhar (pé para cima 17 graus), assenta (pé chato), levanta o calcanhar e sai pela ponta (-36 graus);
//      o ponto de contato é fixo no mundo em cada fase, então a perna nunca patina.
//   3. O pé de balanço sai da ponta e vai ao próximo pouso por uma curva Hermite com a velocidade do pé igual à do apoio nas duas pontas (sem salto de
//      velocidade) e uma elevação em sen² (o pé não arrasta no chão); o ângulo do pé é uma curva monótona suave (PCHIP) por 6 chaves.
//   4. A altura do quadril é uma senoide a 2x a cadência, calculada para que as duas pernas alcancem os pés (a perna nunca passa de 99,4% do comprimento: joelho com cerca de 12 graus de flexão no apoio).
//   5. Coxa e canela saem da lei dos cossenos, com o joelho dobrando para a frente. Braços balançam contra as pernas (o ângulo do ombro vem do quadril
//      oposto) e o cotovelo dobra mais quando o braço vai à frente; o atraso do cotovelo e da mão vem de pessoas.js (lê a pose em t-0,05 e t-0,11).
const PCHIP_CACHE = new Map();
// Curva periódica C2 por chaves [fase, valor, platô?]: cada chave tem valor, inclinação (PCHIP: monótona, sem overshoot) e curvatura (0 nos platôs e
// nos extremos de platô; nas outras, a média das inclinações vizinhas), e cada trecho é um Hermite QUÍNTICO. C2 importa: com C1 a aceleração do pé dava
// um degrau a cada troca de fase e o joelho, perto da perna esticada, amplificava o degrau em estalos de 20 000 graus/s².
function tabelaChaves(ks) {
  const n = ks.length, X = (i) => ks[((i % n) + n) % n][0] + Math.floor(i / n), Y = (i) => ks[((i % n) + n) % n][1];
  const h = (k) => X(k + 1) - X(k), d = (k) => (Y(k + 1) - Y(k)) / h(k);
  const m = ks.map((_, k) => { const a = d(k - 1), b = d(k); if (a * b <= 0) return 0; const w1 = 2 * h(k) + h(k - 1), w2 = h(k) + 2 * h(k - 1); return (w1 + w2) / (w1 / a + w2 / b); });
  const mm = (k) => m[((k % n) + n) % n];
  return ks.map((kk, k) => ({ x: kk[0], y: kk[1], m: m[k], c: kk[2] === 'plato' ? 0 : (mm(k + 1) - mm(k - 1)) / (X(k + 1) - X(k - 1)) }));
}
function quintPer(fase, tab) {
  const n = tab.length, f = fase - Math.floor(fase);
  let i = n - 1;
  for (let k = 0; k < n; k++) if (tab[k].x <= f) i = k;
  const P = tab[i], Q = tab[(i + 1) % n], x0 = P.x, x1 = (i + 1 < n ? Q.x : Q.x + 1), ff = f < x0 ? f + 1 : f, h = x1 - x0, u = (ff - x0) / h;
  const u2 = u * u, u3 = u2 * u, u4 = u3 * u, u5 = u4 * u;
  return (1 - 10 * u3 + 15 * u4 - 6 * u5) * P.y + (u - 6 * u3 + 8 * u4 - 3 * u5) * h * P.m + (0.5 * u2 - 1.5 * u3 + 1.5 * u4 - 0.5 * u5) * h * h * P.c
    + (10 * u3 - 15 * u4 + 6 * u5) * Q.y + (-4 * u3 + 7 * u4 - 3 * u5) * h * Q.m + (0.5 * u3 - u4 + 0.5 * u5) * h * h * Q.c;
}
const FOOT_KEYS = tabelaChaves([[0, 17], [0.10, 0, 'plato'], [0.38, 0, 'plato'], [0.60, -36], [0.72, -10], [0.86, 8]]); // ângulo absoluto do pé (graus) por fase do ciclo
const B_APOIO = 0.6, FASE_CHATO = 0.10, FASE_CALC = 0.38, FASE_REF = 0.24; // apoio 60% do ciclo; chato de 10% a 38%; quadril sobre o pé na fase de referência

// Trajetória do pé por fase do ciclo (compartilhada pelo andar e pelo correr): o pé de apoio fica PARADO no chão (calcanhar, chato, ponta), o pé de balanço sai da ponta e vai ao próximo pouso por uma
// curva quíntica com a velocidade e a aceleração do apoio nas duas pontas, mais uma elevação em sen² (o pé não arrasta). P: { FOOT (tabela do ângulo do pé), B (fração de apoio), CHATO, CALC, REF (fase em que o quadril passa sobre o pé),
// Sf (passo duplo em comprimentos de perna), lift (elevação do pé de balanço em comprimentos de perna) }.
function pePorFase(M, amp, P) {
  const s = M.pe ?? M.c, tor = M.tornozelo, L1 = M.coxa, L2 = M.canela, Lm = L1 + L2, S = P.Sf * Lm * amp;
  const calc = [-0.062 * s, -tor], ponta = [0.228 * s, -tor];
  const Rz = (a, p) => [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a)];
  const ang = (fi) => rad(quintPer(fi, P.FOOT));
  const apoio = (fi) => { // tornozelo no mundo durante o apoio, com o calcanhar pousado em x = 0
    const a = ang(fi);
    if (fi < P.CHATO) { const o = Rz(a, calc); return [-o[0], -o[1]]; }
    if (fi <= P.CALC) return [-calc[0], tor];
    const o = Rz(a, ponta); return [(ponta[0] - calc[0]) - o[0], -o[1]];
  };
  const eps = 1e-3, der = (f2, fi, sgn) => { // derivada primeira e segunda do tornozelo no apoio, de um lado só (sgn = -1: pela esquerda)
    const p0 = f2(fi), p1 = f2(fi + sgn * eps), p2 = f2(fi + 2 * sgn * eps);
    return { d: [(p1[0] - p0[0]) / (sgn * eps), (p1[1] - p0[1]) / (sgn * eps)], dd: [(p2[0] - 2 * p1[0] + p0[0]) / (eps * eps), (p2[1] - 2 * p1[1] + p0[1]) / (eps * eps)] };
  };
  const e = apoio(P.B), de = der(apoio, P.B, -1), n0 = apoio(0), dn = der(apoio, 0, 1);
  const nx = [n0[0] + S, n0[1]], dF = 1 - P.B;
  const lift = P.lift * Lm;
  const tornoz = (fi) => { // tornozelo no mundo em [0, 1) (heel strike do ciclo em x = 0, o próximo em x = S)
    if (fi < P.B) return apoio(fi);
    const u = (fi - P.B) / dF, u2 = u * u, u3 = u2 * u, u4 = u3 * u, u5 = u4 * u;
    const H0 = 1 - 10 * u3 + 15 * u4 - 6 * u5, H1 = u - 6 * u3 + 8 * u4 - 3 * u5, H2 = 0.5 * u2 - 1.5 * u3 + 1.5 * u4 - 0.5 * u5, H3 = 10 * u3 - 15 * u4 + 6 * u5, H4 = -4 * u3 + 7 * u4 - 3 * u5, H5 = 0.5 * u3 - u4 + 0.5 * u5;
    const quint = (k) => H0 * e[k] + H1 * dF * de.d[k] + H2 * dF * dF * de.dd[k] + H3 * nx[k] + H4 * dF * dn.d[k] + H5 * dF * dF * dn.dd[k];
    return [quint(0), quint(1) + lift * 64 * u3 * (1 - u) ** 3]; // elevação 64 u³ (1-u)³: valor, velocidade e aceleração nulos nas duas pontas
  };
  const refX = tornoz(P.REF)[0] - S * P.REF;
  const rel = (fi) => { const t = tornoz(fi); return [t[0] - S * fi - refX, t[1]]; }; // tornozelo em relação ao quadril, antes de saber a altura dele
  return { S, s, tor, L1, L2, Lm, rel, ang, de, dn, Rz, calc, ponta, tornoz };
}
const P_ANDAR = { FOOT: FOOT_KEYS, B: B_APOIO, CHATO: FASE_CHATO, CALC: FASE_CALC, REF: FASE_REF, Sf: 1.4, lift: 0.17 };

// parâmetros do andar de um corpo: passo duplo S (m), velocidade v = S / T, trajetória do tornozelo e altura do quadril
export function marcha(M, amp = 1, periodo = 1) {
  const chave = `${M.corpo}|${M.H.toFixed(3)}|${amp.toFixed(3)}`;
  let g = PCHIP_CACHE.get(chave);
  if (!g) {
    const base = pePorFase(M, amp, P_ANDAR), { Lm, rel } = base;
    // altura do quadril: a maior que as duas pernas de apoio alcançam (98,5% do comprimento), ajustada a uma senoide a 2x a cadência
    const Lmax = 0.985 * Lm, N = 240;
    const req = [];
    for (let k = 0; k < N; k++) {
      const f0 = k / N; let m = Infinity;
      for (const fi of [f0, (f0 + 0.5) % 1]) if (fi < B_APOIO) { const r = rel(fi); m = Math.min(m, r[1] + Math.sqrt(Math.max(0, Lmax * Lmax - r[0] * r[0]))); }
      req.push(m);
    }
    // envoltória suave por baixo: filtro de mínimo (raio R) seguido de duas médias (raio R/2 cada): o resultado NUNCA passa do requisito e não tem quina,
    // então a perna fica reta no meio do apoio e o quadril desce só na troca de pé (a senoide pura obrigava a perna a ficar sempre dobrada)
    const R = 18, env = req.map((_, k) => { let m = Infinity; for (let i = -R; i <= R; i++) m = Math.min(m, req[(k + i + N) % N]); return m; });
    const caixa = (v, r) => v.map((_, k) => { let a2 = 0; for (let i = -r; i <= r; i++) a2 += v[(k + i + N) % N]; return a2 / (2 * r + 1); });
    const tab = caixa(caixa(env, R / 2), R / 2).map((x) => x - 0.001);
    const alt = (f0) => { const u = (((f0 % 1) + 1) % 1) * N, k = Math.floor(u), r2 = u - k, y0 = tab[(k - 1 + N) % N], y1 = tab[k % N], y2 = tab[(k + 1) % N], y3 = tab[(k + 2) % N];
      return y1 + 0.5 * r2 * (y2 - y0 + r2 * (2 * y0 - 5 * y1 + 4 * y2 - y3 + r2 * (3 * (y1 - y2) + y3 - y0))); }; // Catmull-Rom periódico
    g = { ...base, alt };
    PCHIP_CACHE.set(chave, g);
  }
  return { ...g, T: periodo, v: g.S / periodo };
}

function andar(t, c) {
  if (!c.M) return andarAntigo(t, c);
  const g = marcha(c.M, c.amp, c.periodo);
  const f0 = ((t / c.periodo + c.fase) % 1 + 1) % 1, q = [0, 0], j = [0, 0], pe = [0, 0], linha = [0, 0]; // linha: ângulo da reta quadril-tornozelo (simétrico), que comanda o braço
  const yq = g.alt(f0);
  for (let i = 0; i < 2; i++) {
    const fi = (f0 + 0.5 * i) % 1, r = g.rel(fi), X = r[0], Y = r[1] - yq;
    const D = Math.min(Math.hypot(X, Y), 0.9995 * (g.L1 + g.L2)), th = Math.atan2(X, -Y);
    const dlt = Math.acos(Math.max(-1, Math.min(1, (g.L1 * g.L1 + D * D - g.L2 * g.L2) / (2 * g.L1 * D)))), eps = Math.acos(Math.max(-1, Math.min(1, (g.L2 * g.L2 + D * D - g.L1 * g.L1) / (2 * g.L2 * D))));
    q[i] = (th + dlt) * 180 / Math.PI; j[i] = -(dlt + eps) * 180 / Math.PI; pe[i] = quintPer(fi, FOOT_KEYS); linha[i] = th * 180 / Math.PI;
  }
  const k4 = 4 * Math.PI * (f0 - FASE_REF);
  const braco = (i) => { const o = 4 - 0.8 * linha[1 - i]; return [o, 14 + 0.5 * Math.max(0, o + 10)]; }; // o braço de um lado vai com a perna do outro lado
  const bP = braco(0), bL = braco(1);
  return {
    q, j, pe, o: [bP[0], bL[0]], c: [bP[1], bL[1]],
    tr: 3.2 + 1.3 * Math.cos(k4 - 0.5), cab: -1 + 2.0 * Math.sin(k4 - 0.25), ele: 0,
    dedos: [mao(0.38 + 0.08 * Math.sin(TAU * f0), 0.34, 0.06), mao(0.38 - 0.08 * Math.sin(TAU * f0), 0.34, 0.06)],
    boca: 'sorriso', olhar: [0.35, 0.05], sobr: 0, energia: 1,
  };
}

// o ciclo antigo por chaves, só para quem chama sem as medidas do corpo (ctx.M)
// ---- andar: o quadril de perto passa à frente em fase 0.25 (contato do calcanhar) ----
const JOELHO_ANDAR = [[0.12, 30], [0.25, 5], [0.37, 17], [0.55, 5], [0.70, 14], [0.85, 38], [0.97, 64]];
const PE_ANDAR = [[0.05, -3], [0.17, 10], [0.25, 15], [0.33, 0], [0.55, 0], [0.70, -12], [0.80, -30], [0.90, -20]];

function andarAntigo(t, c) {
  const f = t / c.periodo + c.fase;
  const A = 26 * c.amp, s = Math.sin(TAU * f);
  const braco = (g) => { const sg = Math.sin(TAU * g); return [-24 * c.amp * sg + 2, 13 + 15 * (0.5 - 0.5 * sg)]; };
  const bP = braco(f), bL = braco(f + 0.5);
  return {
    q: [3 + A * s, 3 - A * s],
    j: [-cicloChaves(f, JOELHO_ANDAR), -cicloChaves(f + 0.5, JOELHO_ANDAR)],
    pe: [cicloChaves(f, PE_ANDAR), cicloChaves(f + 0.5, PE_ANDAR)],
    o: [bP[0], bL[0]], c: [bP[1], bL[1]],
    tr: 3 + 1.4 * Math.cos(TAU * 2 * f), cab: -1 + 1.2 * Math.sin(TAU * 2 * f + 0.6), ele: 0,
    dedos: [mao(0.38 + 0.08 * Math.sin(TAU * f), 0.34, 0.06), mao(0.38 - 0.08 * Math.sin(TAU * f), 0.34, 0.06)],
    boca: 'sorriso', olhar: [0.35, 0.05], sobr: 0, energia: 1,
  };
}

// ---- correr antigo (por chaves de ângulo, sem IK): só para quem chama sem as medidas do corpo (ctx.M) ----
const JOELHO_CORRER = [[0.0, 108], [0.1, 80], [0.18, 46], [0.25, 24], [0.42, 46], [0.6, 14], [0.7, 62], [0.85, 120]];
const PE_CORRER = [[0.0, -50], [0.12, -15], [0.25, 8], [0.38, 0], [0.55, -20], [0.65, -50], [0.78, -70], [0.9, -66]];
const salto = (f) => { const b = (c) => { const d = Math.abs((((f - c + 0.5) % 1) + 1) % 1 - 0.5); return d < 0.1 ? Math.cos((d / 0.1) * (Math.PI / 2)) ** 2 : 0; }; return b(0.175) + b(0.675); };

function correrAntigo(t, c) {
  const f = t / (c.periodo * 0.62) + c.fase;
  const A = 40 * Math.min(1.1, c.amp + 0.15), s = Math.sin(TAU * f);
  const braco = (g) => { const sg = Math.sin(TAU * g); return [-52 * sg + 6, 88 - 12 * sg]; };
  const bP = braco(f), bL = braco(f + 0.5);
  return {
    q: [10 + A * s, 10 - A * s],
    j: [-cicloChaves(f, JOELHO_CORRER), -cicloChaves(f + 0.5, JOELHO_CORRER)],
    pe: [cicloChaves(f, PE_CORRER), cicloChaves(f + 0.5, PE_CORRER)],
    o: [bP[0], bL[0]], c: [bP[1], bL[1]],
    tr: 13 + 1.5 * Math.cos(TAU * 2 * f), cab: -6 + 1.5 * Math.sin(TAU * 2 * f), ele: 0.075 * salto(f),
    dedos: [mao(0.85, 0.8, 0), mao(0.85, 0.8, 0)],
    boca: Math.sin(TAU * f * 2 + 1) > 0.3 ? 'o' : 'neutra', olhar: [0.5, -0.05], sobr: -0.3, energia: 1.7,
  };
}

// ---- correr por CINEMÁTICA INVERSA (v2) ----
// O correr antigo (chaves de ângulo, sem IK) posicionava o corpo pelo pé mais baixo: o corpo oscilava 21 cm, com pulos de 14 cm entre dois quadros e 136 m/s² na cabeça. Agora é o mesmo método do andar:
//   1. O corpo anda em VELOCIDADE CONSTANTE v = S / T (passo duplo S = 2,4 comprimentos de perna; o ciclo dura CICLO_CORRER do período do andar).
//   2. Cada pé APOIA 33% do ciclo (o do andar apoia 60%): pousa de calcanhar (pé 8 graus para cima), assenta, levanta o calcanhar cedo e sai pela ponta (-45 graus), com o pé PARADO no chão.
//      Sobram duas FASES DE VOO por ciclo (17% cada), com os dois pés no ar; o pé de balanço sobe alto atrás (calcanhar perto do quadril) e volta pela curva quíntica do andar.
//   3. A altura do quadril é escolhida (não deduzida do alcance): desce no meio do apoio (a perna dobra) e sobe um pouco no voo, simétrica em torno do meio do apoio; nunca passa do alcance da perna (98,5%).
//      Em voo `ele` (a folga do pé mais baixo) levanta o corpo: o corpo vai para a altura do quadril desta função, e a perna de apoio continua a alcançar o chão.
//   4. Braços em ~90 graus de cotovelo, balançando contra as pernas (o ombro vem da linha quadril-tornozelo da perna do outro lado); o tronco inclina 10 graus.
export const CICLO_CORRER = 0.9; // um ciclo de corrida (duas passadas) dura 0,9 do período do andar: cadência de trote (~165 passos/min no corpo médio)
const FOOT_KEYS_RUN = tabelaChaves([[0, 8], [0.06, 0, 'plato'], [0.19, 0, 'plato'], [0.33, -45], [0.47, -60], [0.66, -35], [0.85, -8]]);
const P_CORRER = { FOOT: FOOT_KEYS_RUN, B: 0.33, CHATO: 0.06, CALC: 0.19, REF: 0.165, Sf: 2.4, lift: 0.24 };
const DESCE_APOIO = 0.05, SOBE_VOO = 0.02; // em comprimentos de perna: quanto o quadril desce no meio do apoio e sobe no meio do voo
const CORRIDA_CACHE = new Map();
export function corrida(M, amp = 1, periodo = 1) {
  const chave = `${M.corpo}|${M.H.toFixed(3)}|${amp.toFixed(3)}|corre`;
  let g = CORRIDA_CACHE.get(chave);
  if (!g) {
    const base = pePorFase(M, amp, P_CORRER), { Lm, rel } = base, B = P_CORRER.B, W = 0.5 - B, Lmax = 0.985 * Lm;
    const req = (gg) => { const r = rel(gg); return r[1] + Math.sqrt(Math.max(0, Lmax * Lmax - r[0] * r[0])); }; // a maior altura de quadril que a perna de apoio alcança
    const Yp = Math.min(req(0), req(B)); // altura no pouso e na saída: a que as duas pontas alcançam
    const alt = (f0) => { // altura do quadril (m) por fase do ciclo; tem período 0,5 (uma passada)
      const gg = ((f0 % 0.5) + 0.5) % 0.5;
      if (gg < B) return Math.min(Yp - DESCE_APOIO * Lm * Math.sin((Math.PI * gg) / B) ** 2, req(gg));
      return Yp + SOBE_VOO * Lm * Math.sin((Math.PI * (gg - B)) / W) ** 2;
    };
    g = { ...base, alt, Yp };
    CORRIDA_CACHE.set(chave, g);
  }
  const T = periodo;
  return { ...g, T, v: g.S / T };
}

function correr(t, c) {
  if (!c.M) return correrAntigo(t, c);
  const T = c.periodo * CICLO_CORRER, g = corrida(c.M, c.amp, T);
  const f0 = ((t / T + c.fase) % 1 + 1) % 1, q = [0, 0], j = [0, 0], pe = [0, 0], linha = [0, 0];
  const yq = g.alt(f0);
  for (let i = 0; i < 2; i++) {
    const fi = (f0 + 0.5 * i) % 1, r = g.rel(fi), X = r[0], Y = r[1] - yq;
    const D = Math.min(Math.hypot(X, Y), 0.9995 * (g.L1 + g.L2)), th = Math.atan2(X, -Y);
    const dlt = Math.acos(Math.max(-1, Math.min(1, (g.L1 * g.L1 + D * D - g.L2 * g.L2) / (2 * g.L1 * D)))), eps = Math.acos(Math.max(-1, Math.min(1, (g.L2 * g.L2 + D * D - g.L1 * g.L1) / (2 * g.L2 * D))));
    q[i] = (th + dlt) * 180 / Math.PI; j[i] = -(dlt + eps) * 180 / Math.PI; pe[i] = quintPer(fi, FOOT_KEYS_RUN); linha[i] = th * 180 / Math.PI;
  }
  const k4 = 4 * Math.PI * (f0 - P_CORRER.REF);
  const braco = (i) => { const o = 6 - 1.05 * linha[1 - i]; return [o, 80 + 0.4 * Math.max(0, o + 10)]; }; // o braço de um lado vai com a perna do outro lado
  const bP = braco(0), bL = braco(1);
  const ele = Math.max(0, yq + Math.min(baixoDoPe(c.M, q[0], j[0], pe[0]), baixoDoPe(c.M, q[1], j[1], pe[1]))); // folga do pé mais baixo (voo)
  return {
    q, j, pe, o: [bP[0], bL[0]], c: [bP[1], bL[1]],
    tr: 10 + 1.5 * Math.cos(k4 - 0.5), cab: -6 + 1.5 * Math.sin(k4 - 0.25), ele,
    dedos: [mao(0.85, 0.8, 0), mao(0.85, 0.8, 0)],
    boca: Math.sin(TAU * f0 * 2 + 1) > 0.3 ? 'o' : 'neutra', olhar: [0.5, -0.05], sobr: -0.3, energia: 1.7,
  };
}

// ---- parado: respira, desloca o peso, olha em volta, pisca (fora daqui) e sorri; loop de 6 s ----
function parado(t) {
  const L = 6, u = periodoDe(t, L), tt = u * L;
  const peso = sen(u, 1), resp = sen(u, 3);
  return {
    q: [-2 - 1.4 * peso, 4 + 1.4 * peso], j: [-3, -6], pe: [0, 0],
    o: [5 + 1.1 * resp, 3 - 0.8 * resp], c: [10 + 1.5 * resp, 12],
    tr: 0.9 * peso + 0.25 * resp, cab: 1.3 * sen(u, 2, 0.8),
    ele: 0,
    dedos: [mao(0.34 + 0.04 * resp), mao(0.4)],
    boca: estado(tt, [[1.1, 'sorriso'], [1.8, 'aberta'], [2.3, 'sorriso'], [2.75, 'o'], [4.6, 'sorriso'], [5.0, 'neutra'], [6.01, 'sorriso']]),
    olhar: [0.35 * sen(u, 1, 0.5) + 0.1, 0.12 * sen(u, 2, 1.2)],
    sobr: estado(tt, [[1.1, 0], [1.7, 0.5], [6.01, 0]]) * 0.6, energia: 0.15,
  };
}

// ---- sentado: mãos no colo, bate o pé devagar, cabeça inclina; loop de 6 s ----
function sentado(t) {
  const L = 6, u = periodoDe(t, L), tt = u * L;
  const resp = sen(u, 3);
  return {
    q: [88, 80], j: [-88, -86], pe: [1.8 * sen(u, 3), 0],
    o: [28 + 1.2 * resp, 22], c: [58 + 1.5 * resp, 62],
    tr: -1 + 0.7 * sen(u, 1), cab: 1.5 * sen(u, 1, 1.0), ele: 0,
    dedos: [mao(0.5), mao(0.5)],
    boca: estado(tt, [[2.0, 'sorriso'], [2.6, 'neutra'], [6.01, 'sorriso']]),
    olhar: [0.25 * sen(u, 1, 2), 0.1], sobr: 0, energia: 0.1,
  };
}

// ---- acenando: o braço sobe com mola, o antebraço balança 3 vezes (6 meias-ondas), desce; loop de 2,4 s ----
function acenar(t) {
  const L = 2.4, u = periodoDe(t, L), tt = u * L;
  const sobe = Math.min(1.12, mola(tt, { freq: 10, amort: 6.2 })) * (1 - entre(tt, 1.9, 2.4, ease.inOut));
  const env = entre(tt, 0.35, 0.7, ease.suave) * (1 - entre(tt, 1.75, 2.1, ease.suave));
  const w = Math.sin(TAU * 2.5 * tt);
  return {
    q: [-2, 4], j: [-3, -6], pe: [0, 0],
    o: [125 * sobe, 3], c: [4 + 51 * sobe + 24 * w * env, 12],
    tr: -1 + 0.8 * Math.sin(TAU * u) + 1.5 * sobe, cab: 3 + 3 * sobe, ele: 0,
    dedos: [mao(0.34 * (1 - sobe) + 0.05 * sobe, 0.3 * (1 - sobe) + 0.05 * sobe, 0.1 + 0.9 * sobe), mao(0.4)],
    boca: sobe > 0.35 ? 'aberta' : 'sorriso', olhar: [0.55 * sobe, 0.1 * sobe], sobr: 0.7 * sobe, energia: 0.25,
  };
}

// ---- apontando: o braço sobe com mola até a horizontal, o indicador se estende, a cabeça acompanha; loop de 4 s ----
function apontar(t) {
  const L = 4, u = periodoDe(t, L), tt = u * L;
  const sobe = Math.min(1.1, mola(Math.max(0, tt - 0.25), { freq: 9, amort: 6 })) * (1 - entre(tt, 3.0, 3.8, ease.inOut));
  const ext = entre(tt, 0.55, 0.9, ease.suave) * (1 - entre(tt, 3.0, 3.4, ease.suave));
  return {
    q: [-3, 7], j: [-3, -7], pe: [0, 0],
    o: [88 * sobe + 6 * (1 - sobe), 3], c: [3 * sobe + 10 * (1 - sobe), 70],
    tr: 4 * sobe + 0.5 * Math.sin(TAU * u), cab: -1 * sobe + 1, ele: 0,
    dedos: [mao(0.34 + 0.6 * ext, 0.3 * (1 - ext), 0), mao(0.4)],
    boca: sobe > 0.4 ? 'o' : 'sorriso', olhar: [0.8 * sobe, -0.1 * sobe], sobr: 0.4 * sobe, energia: 0.15,
  };
}

export const POSES = ['parado', 'andando', 'correndo', 'sentado', 'acenando', 'apontando'];
export const PERIODOS = { parado: 6, sentado: 6, acenando: 2.4, apontando: 4 };

// pose(nome, t, ctx) -> { q, j, pe, o, c, tr, cab, ele, dedos, boca, olhar, sobr, energia }. ctx: { fase, amp, periodo }
export function pose(nome, t, ctx = {}) {
  const c = { fase: 0, amp: 1, periodo: 1, ...ctx };
  switch (nome) {
    case 'andando': return andar(t, c);
    case 'correndo': return correr(t, c);
    case 'sentado': return sentado(t);
    case 'acenando': return acenar(t);
    case 'apontando': return apontar(t);
    default: return parado(t);
  }
}

// Ponto mais baixo do pé (altura relativa ao quadril) para encostar o pé no chão. Pé: calcanhar e ponta.
export function baixoDoPe(M, q, j, pe) {
  const a1 = rad(q), a2 = rad(q + j), a3 = rad(pe);
  const ay = -M.coxa * Math.cos(a1) - M.canela * Math.cos(a2);
  const sp = M.pe ?? M.c, pts = [[-0.062 * sp, -M.tornozelo], [0.228 * sp, -M.tornozelo]];
  let baixo = Infinity;
  for (const [px, py] of pts) baixo = Math.min(baixo, ay + px * Math.sin(a3) + py * Math.cos(a3));
  return baixo;
}

// MOVIMENTO DO CORPO PELO MUNDO, com o pé de apoio parado no chão. O ponto mais baixo do pé (o pé de apoio é o mais baixo dos dois) anda para
// trás em relação ao quadril; o corpo tem de andar para a frente na mesma velocidade, instante a instante, para o pé ficar parado no chão.
// Devolve { v, x(t) }: v é a velocidade média (m/s) e x(t) o deslocamento em metros desde t = 0, com as pequenas arrancadas do passo
// (a velocidade não é constante dentro do ciclo: o corpo acelera e freia com a troca do pé de apoio, como andar de verdade). x(t) = v t + p(t),
// com p periódica, então o loop fecha. A tabela tem 720 amostras por ciclo e é interpolada. Quem move a pessoa usa x(t), não só v t.
export function planoDeChao(M, periodo, nome = 'andando', fase = 0) {
  const N = 720, dt = periodo / N, sp = M.pe ?? M.c, ctx = { fase, amp: M.amp, periodo, M };
  const pts = [[-0.062 * sp, -M.tornozelo], [0.228 * sp, -M.tornozelo]];
  const baixo = (t) => {
    const p = pose(nome, t, ctx);
    let melhor = null;
    for (let i = 0; i < 2; i++) {
      const a1 = rad(p.q[i]), a2 = rad(p.q[i] + p.j[i]), a3 = rad(p.pe[i]);
      const ax = M.coxa * Math.sin(a1) + M.canela * Math.sin(a2), ay = -M.coxa * Math.cos(a1) - M.canela * Math.cos(a2);
      pts.forEach(([px, py], k) => {
        const x = ax + px * Math.cos(a3) - py * Math.sin(a3), y = ay + px * Math.sin(a3) + py * Math.cos(a3);
        if (!melhor || y < melhor.y) melhor = { x, y, i, k };
      });
    }
    return melhor;
  };
  // velocidade do corpo em cada amostra; na troca de pé (ou de calcanhar para ponta) a velocidade vem das vizinhas
  const pos = Array.from({ length: N + 1 }, (_, k) => baixo(k * dt));
  const v = new Array(N).fill(null);
  for (let k = 0; k < N; k++) { const a = pos[k], b = pos[k + 1]; if (a.i === b.i && a.k === b.k) v[k] = -(b.x - a.x) / dt; }
  for (let k = 0; k < N; k++) {
    if (v[k] !== null) continue;
    let ant = null, prox = null;
    for (let j = 1; j < N && (ant === null || prox === null); j++) { if (ant === null && v[(k - j + N) % N] !== null) ant = v[(k - j + N) % N]; if (prox === null && v[(k + j) % N] !== null) prox = v[(k + j) % N]; }
    v[k] = ant !== null && prox !== null ? (ant + prox) / 2 : (ant ?? prox ?? 0);
  }
  // suaviza a velocidade numa janela curta (a troca de pé de apoio é rápida, mas o corpo tem massa), circularmente
  const w = 7, vs = v.map((_, k) => { let s2 = 0; for (let j = -w; j <= w; j++) s2 += v[(k + j + N) % N]; return s2 / (2 * w + 1); });
  const media = vs.reduce((a, b) => a + b, 0) / N;
  const X = [0];
  for (let k = 0; k < N; k++) X.push(X[k] + vs[k] * dt);
  const resto = X.map((x, k) => x - media * k * dt); // residual periódico (X[N] - media * periodo = 0)
  const p = (t) => { const u = ((((t / periodo) % 1) + 1) % 1) * N, k = Math.floor(u), r = u - k; return resto[k] * (1 - r) + resto[k + 1] * r; };
  // a tabela já foi calculada com a pose desta fase (pose(nome, t, { fase })), então p(t) está na mesma fase de animar(t)
  return { v: media, x: (t) => media * t + p(t) - p(0) };
}
export const velocidadeDoChao = (M, periodo, nome = 'andando', fase = 0) => planoDeChao(M, periodo, nome, fase).v;
