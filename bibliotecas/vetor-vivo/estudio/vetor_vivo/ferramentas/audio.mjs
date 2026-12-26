// SOM DO VÍDEO, feito em código (sem crédito e sem som de terceiros):
//   - a voz: cada frase no seu tempo (de tempos.json), cortada no trecho falado;
//   - a trilha: pad, baixo, notas dedilhadas, batida de coração e sinos, que mudam de clima a cada ATO do plano
//     (clima do ato: misterio, tensao, grave, silencio, calmo, esperanca, energia, alegre); ou a música da própria pessoa (com licença dela);
//   - os efeitos: poucos e tonais, um por acontecimento (o "som" de cada plano: pop, plim, sino, sino1 a sino5, gota, tique, tiques,
//     baque, subida, descida, bloop, ar, raio, ultrassom, balanca, mordida, arpejo);
//   - a mistura: a trilha abaixa quando a voz fala, os efeitos ficam abaixo da voz, e o ffmpeg normaliza tudo a -14 LUFS.
// Uso: import { montarAudio, juntarAudio } from './audio.mjs'. Linha de comando (só o som, para ouvir):
//   node estudio/vetor_vivo/ferramentas/audio.mjs <projeto> [--de s] [--ate s]   -> projetos/<nome>/saida/audio/mix.wav
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { TAXA, gravarWav, lerWav } from './wav.mjs';
import { args, pastaProjeto, lerJson, lerPlano, rodar, sair, FFMPEG } from './comum.mjs';

const freq = (m) => 440 * Math.pow(2, (m - 69) / 12);
const TAU = 2 * Math.PI;
// acordes em ré menor (notas MIDI; a primeira é o baixo)
const ACORDES = {
  Dm: [38, 57, 62, 65, 69], Dm9: [38, 57, 62, 64, 65, 69], Bb7M: [34, 58, 62, 65, 69], F: [41, 60, 65, 67, 69, 72],
  C: [36, 55, 60, 64, 67], Gm: [43, 55, 58, 62, 67], A4: [45, 57, 62, 64, 69], Am7: [45, 55, 60, 64, 67],
};
const CLIMAS = {
  misterio: { acordes: ['Dm9', 'Bb7M'], pad: 1, baixo: 0.7, dedilhado: 0, coracao: 0, sino: 1 },
  tensao: { acordes: ['Dm', 'Gm', 'Dm', 'A4'], pad: 0.85, baixo: 1, dedilhado: 0.35, coracao: 1, sino: 1 },
  grave: { acordes: ['Dm'], pad: 0.45, baixo: 0.5, dedilhado: 0, coracao: 0, sino: 0, drone: 1 },
  silencio: { acordes: ['Dm'], pad: 0.1, baixo: 0, dedilhado: 0, coracao: 0, sino: 0, drone: 0.4 },
  calmo: { acordes: ['Dm9', 'F', 'Bb7M', 'F'], pad: 0.85, baixo: 0.6, dedilhado: 0.5, coracao: 0, sino: 1 },
  esperanca: { acordes: ['F', 'C', 'Bb7M', 'F'], pad: 1, baixo: 0.8, dedilhado: 1, coracao: 0, sino: 1 },
  energia: { acordes: ['Dm', 'Bb7M', 'F', 'C'], pad: 0.9, baixo: 1, dedilhado: 1, coracao: 0, sino: 1 },
  alegre: { acordes: ['F', 'C', 'Dm', 'Bb7M'], pad: 0.9, baixo: 0.9, dedilhado: 1, coracao: 0, sino: 1 },
};
const CLIMA_DO_HUMOR = { neutro: 'calmo', serio: 'grave', tenso: 'tensao', fofinho: 'alegre' };
export const NOMES_CLIMA = Object.keys(CLIMAS);

// soma em `buf` uma nota com envelope (ataque, sustenta até `ate`, solta em `solta`); harmônicos [[mult, amp], ...]
function nota(buf, t0, ate, f, amp, { ataque = 0.05, solta = 0.5, harm = [[1, 1]], vib = 0, desafina = 0 } = {}) {
  const i0 = Math.max(0, Math.floor(t0 * TAXA)), i1 = Math.min(buf.length, Math.ceil((ate + solta) * TAXA));
  const ff = f * Math.pow(2, desafina / 1200);
  for (let i = i0; i < i1; i++) {
    const t = i / TAXA - t0;
    const env = t < ataque ? t / ataque : t < ate - t0 ? 1 : Math.max(0, 1 - (t - (ate - t0)) / solta);
    if (env <= 0) continue;
    const fase = TAU * ff * t + (vib ? 0.8 * Math.sin(TAU * 5 * t) * vib : 0);
    let s = 0;
    for (const [m, a] of harm) s += a * Math.sin(fase * m);
    buf[i] += amp * env * env * s;
  }
}
// nota que só decai (dedilhado, sino, batida): partes [[mult, amp, queda em s], ...]
function batida(buf, t0, f, amp, partes = [[1, 1, 0.3]], { glissa = 0 } = {}) {
  const dur = Math.max(...partes.map((p) => p[2])) * 6;
  const i0 = Math.max(0, Math.floor(t0 * TAXA)), i1 = Math.min(buf.length, Math.ceil((t0 + dur) * TAXA));
  for (let i = i0; i < i1; i++) {
    const t = i / TAXA - t0, ataque = Math.min(1, t / 0.004);
    const fi = glissa ? f * (1 + glissa * Math.exp(-t / 0.05)) : f;
    let s = 0;
    for (const [m, a, q] of partes) s += a * Math.exp(-t / q) * Math.sin(TAU * fi * m * t);
    buf[i] += amp * ataque * s;
  }
}

// ---------------------------------------------------------------- TRILHA
export function sintetizarTrilha(total, atos, { bpm = 74 } = {}) {
  const buf = new Float32Array(Math.ceil((total + 3) * TAXA));
  const compasso = (4 * 60) / bpm, tempo = 60 / bpm;
  atos.forEach((ato, k) => {
    const nomeClima = CLIMAS[ato.clima] ? ato.clima : CLIMA_DO_HUMOR[ato.humor] || (k === 0 ? 'misterio' : 'calmo');
    const C = CLIMAS[nomeClima];
    const a = ato.inicio, b = k === atos.length - 1 ? total : ato.fim;
    for (let c0 = a, n = 0; c0 < b - 0.05; c0 += compasso, n++) {
      const c1 = Math.min(b, c0 + compasso);
      const ac = ACORDES[C.acordes[n % C.acordes.length]];
      // pad: notas do acorde (sem o baixo), três vozes levemente desafinadas
      for (const m of ac.slice(1)) for (const d of [-6, 0, 6]) nota(buf, c0, c1, freq(m), 0.012 * C.pad, { ataque: 0.7, solta: 0.9, harm: [[1, 1], [2, 0.22], [3, 0.06]], desafina: d });
      // baixo
      if (C.baixo) nota(buf, c0, c1, freq(ac[0]), 0.07 * C.baixo, { ataque: 0.08, solta: 0.6, harm: [[1, 1], [2, 0.35]] });
      // dedilhado em colcheias (sobe e desce nas notas do acorde, uma oitava acima)
      if (C.dedilhado) { const notas = ac.slice(1).map((m) => m + 12), padrao = [...notas, ...notas.slice(1, -1).reverse()]; for (let j = 0, t = c0; t < c1 - 0.02; j++, t += tempo / 2) batida(buf, t, freq(padrao[j % padrao.length]), 0.03 * C.dedilhado, [[1, 1, 0.22], [2, 0.35, 0.12], [3, 0.12, 0.07]]); }
      // coração (tensão): tum-tum a cada tempo
      if (C.coracao) for (let t = c0; t < c1 - 0.02; t += tempo) { batida(buf, t, 55, 0.22 * C.coracao, [[1, 1, 0.09], [1.5, 0.4, 0.05]]); batida(buf, t + 0.19, 52, 0.15 * C.coracao, [[1, 1, 0.08]]); }
      // drone grave
      if (C.drone) for (const m of [38, 45]) nota(buf, c0, c1, freq(m), 0.03 * C.drone, { ataque: 1.2, solta: 1.2, harm: [[1, 1], [2, 0.15]], vib: 0.2 });
    }
    // sino na entrada do ato (a terça do primeiro acorde, duas oitavas acima)
    if (C.sino && k > 0) batida(buf, a + 0.02, freq(ACORDES[C.acordes[0]][2] + 12), 0.05, [[1, 1, 0.9], [2.0, 0.45, 0.5], [2.76, 0.3, 0.35], [4.07, 0.15, 0.2]]);
  });
  return buf.subarray(0, Math.ceil(total * TAXA));
}

// ---------------------------------------------------------------- EFEITOS (tonais, curtos)
const D_MENOR = [74, 77, 81, 84, 88]; // ré, fá, lá, dó, mi (o acorde do vídeo)
export const EFEITOS = {
  pop: (b, t) => batida(b, t, 660, 0.5, [[1, 1, 0.05], [2, 0.3, 0.03]], { glissa: 0.5 }),
  plim: (b, t) => { batida(b, t, 1318.5, 0.35, [[1, 1, 0.14], [2, 0.25, 0.08]]); batida(b, t + 0.09, 1760, 0.35, [[1, 1, 0.14], [2, 0.2, 0.08]]); },
  sino: (b, t) => batida(b, t, freq(81), 0.45, [[1, 1, 0.8], [2, 0.45, 0.45], [2.76, 0.3, 0.3], [4.07, 0.15, 0.18]]),
  ...Object.fromEntries(D_MENOR.map((m, i) => [`sino${i + 1}`, (b, t) => batida(b, t, freq(m), 0.45, [[1, 1, 0.8], [2, 0.45, 0.45], [2.76, 0.3, 0.3], [4.07, 0.15, 0.18]])])),
  gota: (b, t) => batida(b, t, 700, 0.45, [[1, 1, 0.07]], { glissa: -0.45 }),
  tique: (b, t) => batida(b, t, 2093, 0.3, [[1, 1, 0.02]]),
  tiques: (b, t) => { for (let i = 0; i < 7; i++) batida(b, t + i * 0.17, 2093, 0.28, [[1, 1, 0.02]]); },
  baque: (b, t) => batida(b, t, 55, 0.9, [[1, 1, 0.35], [2, 0.4, 0.18], [4, 0.12, 0.08]]),
  subida: (b, t) => D_MENOR.forEach((m, i) => batida(b, t + i * 0.09, freq(m), 0.3, [[1, 1, 0.25], [2, 0.3, 0.12]])),
  descida: (b, t) => [...D_MENOR].reverse().forEach((m, i) => batida(b, t + i * 0.09, freq(m), 0.3, [[1, 1, 0.25], [2, 0.3, 0.12]])),
  arpejo: (b, t) => D_MENOR.forEach((m, i) => batida(b, t + i * 0.14, freq(m), 0.32, [[1, 1, 0.45], [2, 0.3, 0.2]])),
  bloop: (b, t) => batida(b, t, 330, 0.5, [[1, 1, 0.12]], { glissa: 0.6 }),
  ar: (b, t) => [65, 69, 72, 76].forEach((m) => nota(b, t, t + 0.5, freq(m), 0.07, { ataque: 0.45, solta: 0.9, harm: [[1, 1], [2, 0.2]] })),
  raio: (b, t) => { const i0 = Math.floor(t * TAXA), n = Math.floor(0.45 * TAXA); for (let i = 0; i < n && i0 + i < b.length; i++) { const u = i / n, f = 300 + 900 * u; b[i0 + i] += 0.12 * Math.sin(Math.PI * u) * Math.sin(TAU * f * (i / TAXA) * (1 + u * 0.5)); } },
  ultrassom: (b, t) => batida(b, t, 1500, 0.22, [[1, 1, 0.5], [2.01, 0.2, 0.25]]),
  balanca: (b, t) => nota(b, t, t + 0.25, 196, 0.35, { ataque: 0.01, solta: 0.35, harm: [[1, 1], [2, 0.3]], vib: 1 }),
  mordida: (b, t) => { const i0 = Math.floor(t * TAXA), n = Math.floor(0.05 * TAXA); let x = 1; for (let i = 0; i < n && i0 + i < b.length; i++) { x = (x * 16807) % 2147483647; b[i0 + i] += 0.25 * (1 - i / n) * ((x / 2147483647) * 2 - 1); } batida(b, t, 90, 0.4, [[1, 1, 0.08]]); },
};

export function sintetizarEfeitos(total, sons) {
  const buf = new Float32Array(Math.ceil((total + 3) * TAXA));
  const desconhecidos = new Set();
  for (const s of sons || []) {
    const fn = EFEITOS[s.nome];
    if (!fn) { desconhecidos.add(s.nome); continue; }
    const tmp = new Float32Array(Math.ceil(4 * TAXA));
    fn(tmp, 0);
    const i0 = Math.round(s.t * TAXA), v = s.volume ?? 1;
    for (let i = 0; i < tmp.length && i0 + i < buf.length; i++) if (i0 + i >= 0) buf[i0 + i] += tmp[i] * v;
  }
  if (desconhecidos.size) console.log(`AVISO: efeito(s) que não existem: ${[...desconhecidos].join(', ')} (existem: ${Object.keys(EFEITOS).join(', ')})`);
  return buf.subarray(0, Math.ceil(total * TAXA));
}

// ---------------------------------------------------------------- VOZ
export function montarVoz(pasta, T) {
  const buf = new Float32Array(Math.ceil((T.total + 1) * TAXA));
  for (const f of T.frases) {
    const { amostras } = lerWav(path.join(pasta, f.arquivo));
    const a = Math.floor(f.corte[0] * TAXA), b = Math.min(amostras.length, Math.ceil(f.corte[1] * TAXA)), i0 = Math.round(f.inicio * TAXA), borda = Math.floor(0.008 * TAXA);
    for (let i = a; i < b && i0 + i - a < buf.length; i++) {
      const k = Math.min(1, (i - a) / borda, (b - 1 - i) / borda);
      buf[i0 + i - a] += amostras[i] * k;
    }
  }
  return buf.subarray(0, Math.ceil(T.total * TAXA));
}

const rms = (x) => { let s = 0, n = 0; for (const v of x) { if (Math.abs(v) > 0.003) { s += v * v; n++; } } return n ? Math.sqrt(s / n) : 0; };
const picoDe = (x) => { let m = 0; for (let i = 0; i < x.length; i++) { const v = Math.abs(x[i]); if (v > m) m = v; } return m; };

// junta voz, trilha e efeitos: a trilha abaixa quando a voz fala; devolve o mix (Float32Array) e grava os pedaços em saida/audio/
export function montarAudio(pasta, { de = 0, ate = null, semTrilha = false, semEfeitos = false } = {}) {
  const T = lerJson(path.join(pasta, 'tempos.json'), 'rode npm run video -- tempos');
  const plano = lerPlano(pasta);
  const cfg = plano.trilha || {};
  const pastaAudio = path.join(pasta, 'saida', 'audio');
  fs.mkdirSync(pastaAudio, { recursive: true });
  const voz = T.voz.tipo === 'muda' ? new Float32Array(Math.ceil(T.total * TAXA)) : montarVoz(pasta, T);
  // a voz é posta em -20 dBFS (RMS do que é fala); o resto se mede contra ela
  const rv = rms(voz), gv = rv > 0 ? 0.1 / rv : 1;
  for (let i = 0; i < voz.length; i++) voz[i] *= gv;
  let trilha;
  if (semTrilha || cfg.desligada) trilha = new Float32Array(voz.length);
  else if (cfg.arquivo) {
    const arq = path.join(pasta, cfg.arquivo);
    if (!fs.existsSync(arq)) sair(`a música ${cfg.arquivo} (plano.json, trilha.arquivo) não está na pasta do projeto`);
    const tmp = path.join(pastaAudio, '_musica.wav');
    rodar(FFMPEG, ['-nostdin', '-v', 'error', '-y', '-stream_loop', '-1', '-i', arq, '-t', T.total.toFixed(3), '-ar', String(TAXA), '-ac', '1', '-c:a', 'pcm_s16le', tmp]);
    trilha = new Float32Array(voz.length); trilha.set(lerWav(tmp).amostras.subarray(0, voz.length)); fs.rmSync(tmp, { force: true });
  } else trilha = sintetizarTrilha(T.total, T.atos.map((a) => ({ ...a })), { bpm: cfg.bpm || 74 });
  const efeitos = semEfeitos ? new Float32Array(voz.length) : sintetizarEfeitos(T.total, T.sons);
  // níveis: trilha 14 dB abaixo da voz nas pausas e uns 21 dB abaixo quando a voz fala (plano.json: trilha.volume em dB); efeitos curtos, abaixo da voz
  const rt = rms(trilha), gt = rt > 0 ? (0.1 * Math.pow(10, (cfg.volume ?? -14) / 20)) / rt : 0;
  const re = picoDe(efeitos) || 1, ge = (0.1 * (cfg.efeitos ?? 0.9)) / Math.max(re, 0.3);
  const N = voz.length, janela = Math.floor(0.02 * TAXA), mix = new Float32Array(N);
  let duck = 1;
  const kAtaque = 1 - Math.exp(-1 / (0.06 * TAXA)), kSolta = 1 - Math.exp(-1 / (0.45 * TAXA));
  let energia = 0;
  for (let i = 0; i < N; i++) {
    if (i % janela === 0) { let s = 0; for (let j = i; j < Math.min(N, i + janela); j++) s += voz[j] * voz[j]; energia = Math.sqrt(s / janela); }
    const alvo = energia > 0.01 ? 0.45 : 1;
    duck += (alvo - duck) * (alvo < duck ? kAtaque : kSolta);
    mix[i] = voz[i] + trilha[i] * gt * duck + efeitos[i] * ge * (0.55 + 0.45 * duck);
  }
  const pico = picoDe(mix);
  if (pico > 0.95) for (let i = 0; i < N; i++) mix[i] *= 0.95 / pico;
  const i0 = Math.floor(de * TAXA), i1 = ate != null ? Math.min(N, Math.ceil(ate * TAXA)) : N;
  const corte = (x, g = 1) => { const y = x.slice(i0, i1); if (g !== 1) for (let i = 0; i < y.length; i++) y[i] *= g; return y; };
  gravarWav(path.join(pastaAudio, 'voz.wav'), corte(voz));
  gravarWav(path.join(pastaAudio, 'trilha.wav'), corte(trilha, gt));
  gravarWav(path.join(pastaAudio, 'efeitos.wav'), corte(efeitos, ge));
  const arqMix = path.join(pastaAudio, 'mix.wav');
  gravarWav(arqMix, corte(mix));
  return { arqMix, T, sons: (T.sons || []).filter((s) => s.t >= de && (ate == null || s.t < ate)).length, trilha: semTrilha || cfg.desligada ? 'nenhuma' : cfg.arquivo ? 'música da pessoa' : 'feita em código' };
}

// põe o som no vídeo mudo, a -14 LUFS (o volume das plataformas), e mede
export function juntarAudio(videoMudo, arqMix, saida) {
  fs.mkdirSync(path.dirname(saida), { recursive: true });
  rodar(FFMPEG, ['-nostdin', '-v', 'error', '-y', '-i', videoMudo, '-i', arqMix, '-filter_complex', '[1:a]loudnorm=I=-14:TP=-1.5:LRA=11,aresample=44100[a]', '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', saida]);
  const med = spawnSync(FFMPEG, ['-nostdin', '-nostats', '-hide_banner', '-i', saida, '-af', 'ebur128', '-f', 'null', '-'], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  const txt = med.stderr || '';
  const m = txt.slice(txt.lastIndexOf('Summary:')).match(/I:\s+(-?[\d.]+) LUFS/);
  return m ? +m[1] : null;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const A = args();
  const pasta = pastaProjeto(A._[0]);
  const r = montarAudio(pasta, { de: Number(A.de || 0), ate: A.ate != null ? Number(A.ate) : null, semTrilha: !!A['sem-trilha'], semEfeitos: !!A['sem-efeitos'] });
  console.log(`som: ${path.relative(process.cwd(), r.arqMix)} (voz ${r.T.voz.tipo}, trilha ${r.trilha}, ${r.sons} efeito(s))`);
}
