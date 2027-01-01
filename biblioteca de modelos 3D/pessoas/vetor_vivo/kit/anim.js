// Sistema de ANIMAÇÃO do "vetor vivo": movimento suave, nunca duro. Tudo aqui é função PURA de t (segundos): cabe dentro de
// animar(t) sem guardar estado. Os princípios vêm do estudo de movimento da referência:
//
//   1. NADA é linear: toda transição tem aceleração e desaceleração (ease.inOut, ease.out).
//   2. AÇÃO SOBREPOSTA: as partes não começam nem terminam juntas. O braço lidera, a mão atrasa, a bandeira atrasa mais.
//      Use atrasar(), cadeia() e escalonar().
//   3. SEGUIR E ASSENTAR: depois de parar, a peça passa um pouco do ponto e volta (mola() com overshoot).
//   4. SQUASH & STRETCH discreto: esticar na direção do movimento, achatar no impacto (squash()).
//   5. TROCA DE PEÇAS no rosto: olho aberto, fechado, boca "o", sorriso, trocados por quadros (trocar()), com piscada.
//   6. LINHAS SE DESENHAM (desenhar()): cabos, órbitas e setas crescem, não aparecem de uma vez; listas entram escalonadas.
//   7. A CÂMERA NUNCA PARA: deriva lenta + zoom suave com paralaxe (ver paralaxe.js).
//
// Convenção de loop: itens animados em loop usam um período fechado (ciclo()), para o último quadro encostar no primeiro.

export const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

export const ease = {
  linear: (t) => t,
  in: (t) => t * t * t,
  out: (t) => 1 - Math.pow(1 - t, 3),
  inOut: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  suave: (t) => t * t * (3 - 2 * t),
  voltaOut: (t) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); }, // passa e volta
  antecipa: (t) => { const c1 = 1.70158, c3 = c1 + 1; return c3 * t * t * t - c1 * t * t; }, // recua antes de ir
};

// 0 -> 1 entre t0 e t1, com a curva f (padrão inOut). Antes de t0 vale 0, depois de t1 vale 1.
export const entre = (t, t0, t1, f = ease.inOut) => f(lim((t - t0) / (t1 - t0)));

// Valor por chaves [[t, v], ...] ordenadas; a curva f vale em CADA trecho (padrão inOut): chega e parte suave em cada chave.
export function chaves(t, pontos, f = ease.inOut) {
  if (t <= pontos[0][0]) return pontos[0][1];
  const ult = pontos[pontos.length - 1];
  if (t >= ult[0]) return ult[1];
  for (let i = 0; i < pontos.length - 1; i++) {
    const [t0, v0] = pontos[i], [t1, v1] = pontos[i + 1];
    if (t >= t0 && t <= t1) return v0 + (v1 - v0) * f((t - t0) / (t1 - t0));
  }
  return ult[1];
}

// Ação sobreposta: a mesma animação atrasada em d segundos (a peça que SEGUE).
export const atrasar = (fn, d) => (t) => fn(t - d);

// Cadeia de n peças que seguem uma à outra (rabo, cabelo, antena, bandeira, flagelo): devolve n valores,
// cada um atrasado mais que o anterior e com amplitude que cresce ou decai por `amp`.
export function cadeia(t, n, fn, { atraso = 0.07, amp = 1 } = {}) {
  const v = [];
  for (let i = 0; i < n; i++) v.push(fn(t - i * atraso) * Math.pow(amp, i));
  return v;
}

// Atraso por índice, para listas que entram escalonadas.
export const escalonar = (i, passo = 0.08) => i * passo;

// Resposta de mola amortecida de 0 a 1 em t (com overshoot): a peça chega, passa um pouco e assenta.
export function mola(t, { freq = 7, amort = 5 } = {}) {
  if (t <= 0) return 0;
  return 1 - Math.exp(-amort * t) * (Math.cos(freq * t) + (amort / freq) * Math.sin(freq * t));
}

export const onda = (t, hz = 1, amp = 1, fase = 0) => amp * Math.sin(2 * Math.PI * hz * t + fase);
export const ciclo = (t, periodo = 1) => (((t % periodo) + periodo) % periodo) / periodo; // 0..1, repete
// Ponto que corre em LAÇO (gota, glóbulo, pulso, faísca): nasce e some suave nas pontas do caminho, para a volta ao começo nunca aparecer
// como teleporte. u = posição no laço (0..1); devolve 0 nas pontas e 1 no meio, com curva suave nas faixas de `borda`. Multiplique a escala.
export const surgeESome = (u, borda = 0.15) => ease.suave(lim(u / borda)) * ease.suave(lim((1 - u) / borda));
export const vaiEVolta = (t, periodo = 2, f = ease.inOut) => { const c = ciclo(t, periodo); return f(c < 0.5 ? c * 2 : 2 - c * 2); }; // 0 -> 1 -> 0 suave
export const respirar = (t, hz = 0.35, amp = 0.025, fase = 0) => 1 + onda(t, hz, amp, fase);

// Squash & stretch: devolve [sx, sy] mantendo o volume (esticar em y achata em x). k > 0 estica, k < 0 achata.
export const squash = (k) => [1 / Math.sqrt(1 + k), 1 + k];

// Progresso de "se desenhar": 0..1 entre t0 e t0 + dur (use para o comprimento de uma linha, ou escala de uma seta).
export const desenhar = (t, t0 = 0, dur = 0.6, f = ease.out) => entre(t, t0, t0 + dur, f);

// Troca de peças por quadros: estados = [[ate_seg, valor], ...]; vale o primeiro cujo `ate` ainda não passou. Ex.: olho aberto/fechado.
export function trocar(t, estados) {
  for (const [ate, valor] of estados) if (t < ate) return valor;
  return estados[estados.length - 1][1];
}

// Piscada: curva suave 0 -> 1 -> 0 (aberto, fechando, aberto) em instantes espaçados; periodo, dur e fase em segundos.
// Devolve um seno, não um 0/1 seco: use o valor para ESCALAR o olho em y (scale.y = 1 - 0.92 * piscada).
export const piscada = (t, periodo = 3.2, dur = 0.14, fase = 0.4) => { const c = ((t + fase) % periodo + periodo) % periodo; return c < dur ? Math.sin((c / dur) * Math.PI) : 0; };

// Deriva de câmera: movimento lento e suave em x, y e zoom, sem nunca parar. Devolve { x, y, zoom, roll }.
export function deriva(t, { ax = 0.5, ay = 0.25, az = 0.06, hz = 0.12, roll = 0.6 } = {}) {
  return {
    x: ax * Math.sin(2 * Math.PI * hz * t),
    y: ay * Math.sin(2 * Math.PI * hz * t * 0.83 + 1.1),
    zoom: 1 + az * (1 - Math.cos(2 * Math.PI * hz * t * 0.7)) / 2,
    roll: roll * Math.sin(2 * Math.PI * hz * t * 0.6 + 0.4),
  };
}

// Deriva que FECHA o laço: x, zoom e roll dão uma volta por `periodo` segundos e y duas, então t = periodo cai exatamente em t = 0
// (deriva() usa razões não inteiras e nunca repete). Use em cenas que viram loop. Devolve { x, y, zoom, roll }.
export function derivaCiclo(t, { periodo = 12, ax = 0.5, ay = 0.25, az = 0.06, roll = 0.6 } = {}) {
  const w = (2 * Math.PI * t) / periodo;
  return { x: ax * Math.sin(w), y: ay * Math.sin(2 * w + 1.1), zoom: 1 + (az * (1 - Math.cos(w))) / 2, roll: roll * Math.sin(w + 0.4) };
}
