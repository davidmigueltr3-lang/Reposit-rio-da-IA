// VOZ QUE A PESSOA TROUXE (gravada por ela ou gerada em outro programa, como o Voicebox): vira a voz final do projeto.
//   node estudio/vetor_vivo/ferramentas/voz_arquivo.mjs <projeto> <arquivo>   uma gravação com o roteiro inteiro, na ordem das frases
//   node estudio/vetor_vivo/ferramentas/voz_arquivo.mjs <projeto> <pasta>     um arquivo por frase, com o id dela no nome (f01.wav, f02.mp3...)
// Uma gravação inteira é cortada nas pausas: entre cada duas frases, o corte vai para o silêncio mais perto do lugar esperado
// (pela quantidade de letras de cada frase). Confira a folha e o rascunho: se uma frase saiu cortada no lugar errado, grave uma
// pausa maior entre as frases ou mande a pasta com um arquivo por frase. Aceita wav, mp3, m4a, aac, ogg e flac (o ffmpeg converte).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { args, pastaProjeto, lerRoteiro, gravarJson, hash, rodar, duracao, trechoFalado, silencios, sair, FFMPEG } from './comum.mjs';

const AUDIO = /\.(wav|mp3|m4a|aac|ogg|oga|flac|aif|aiff|webm|mp4)$/i;
const paraWav = (de, para, extra = []) => rodar(FFMPEG, ['-nostdin', '-v', 'error', '-y', ...extra, '-i', de, '-ar', '44100', '-ac', '1', '-c:a', 'pcm_s16le', para]);

export function importarVoz(pasta, origem) {
  const roteiro = lerRoteiro(pasta), frases = roteiro.frases;
  const alvo = path.resolve(origem.replace(/^~(?=$|[\\/])/, process.env.HOME || process.env.USERPROFILE || '~'));
  if (!fs.existsSync(alvo)) sair(`não achei ${alvo}`);
  const SAI = path.join(pasta, 'voz_final');
  fs.rmSync(SAI, { recursive: true, force: true });
  fs.mkdirSync(SAI, { recursive: true });
  const med = { tipo: 'arquivo', motor: 'arquivo', voz: path.basename(alvo), assinatura: 'arquivo', frases: {} };
  const medir = (f) => {
    const wav = path.join(SAI, `${f.id}.wav`), tf = trechoFalado(wav);
    med.frases[f.id] = { hash: hash(f.texto), arquivo: `voz_final/${f.id}.wav`, dur: +tf.total.toFixed(3), ini: +tf.ini.toFixed(3), fim: +tf.fim.toFixed(3), marcas: {} };
    console.log(`  ${f.id.padEnd(4)} ${(tf.fim - tf.ini).toFixed(2)} s  ${f.texto}`);
  };
  if (fs.statSync(alvo).isDirectory()) {
    const arqs = fs.readdirSync(alvo).filter((a) => AUDIO.test(a));
    const faltam = [];
    for (const f of frases) {
      const a = arqs.find((x) => x.replace(/\.[^.]+$/, '').toLowerCase() === f.id.toLowerCase());
      if (!a) { faltam.push(f.id); continue; }
      paraWav(path.join(alvo, a), path.join(SAI, `${f.id}.wav`));
      medir(f);
    }
    if (faltam.length) sair(`faltam arquivos para as frases ${faltam.join(', ')} em ${alvo} (o nome do arquivo é o id da frase: ${faltam[0]}.wav)`);
  } else {
    const todo = path.join(SAI, '_inteira.wav');
    paraWav(alvo, todo);
    const total = duracao(todo), tf = trechoFalado(todo);
    // pausas candidatas a corte (o meio de cada silêncio), entre o começo e o fim da fala
    const sil = silencios(todo, -38, 0.14).filter((s) => s.a > tf.ini + 0.2 && s.b < tf.fim - 0.2).map((s) => ({ ...s, meio: (s.a + s.b) / 2, dur: s.b - s.a }));
    const n = frases.length;
    if (sil.length < n - 1) sair(`a gravação tem ${sil.length} pausa(s), e o roteiro tem ${n} frases (precisa de ${n - 1}). Grave com uma pausa curta entre as frases, ou mande uma pasta com um arquivo por frase.`);
    // lugar esperado de cada corte: proporcional às letras de cada frase
    const letras = frases.map((f) => f.texto.replace(/\s+/g, '').length), tot = letras.reduce((s, x) => s + x, 0);
    const esperado = []; let acc = 0;
    for (let k = 0; k < n - 1; k++) { acc += letras[k]; esperado.push(tf.ini + ((tf.fim - tf.ini) * acc) / tot); }
    // programação dinâmica: escolhe n-1 pausas em ordem, perto do esperado e preferindo pausas longas
    const custo = (k, s) => Math.abs(sil[s].meio - esperado[k]) - 0.6 * Math.min(sil[s].dur, 0.8);
    const escolhidos = [];
    if (n > 1) {
      const C = Array.from({ length: n - 1 }, () => new Array(sil.length).fill(Infinity)), V = Array.from({ length: n - 1 }, () => new Array(sil.length).fill(-1));
      for (let s = 0; s < sil.length; s++) C[0][s] = custo(0, s);
      for (let k = 1; k < n - 1; k++) {
        let melhor = Infinity, arg = -1;
        for (let s = 0; s < sil.length; s++) {
          if (s > 0 && C[k - 1][s - 1] < melhor) { melhor = C[k - 1][s - 1]; arg = s - 1; }
          if (arg >= 0) { C[k][s] = melhor + custo(k, s); V[k][s] = arg; }
        }
      }
      let s = -1, best = Infinity;
      for (let x = 0; x < sil.length; x++) if (C[n - 2][x] < best) { best = C[n - 2][x]; s = x; }
      for (let k = n - 2; k >= 0; k--) { escolhidos.unshift(sil[s]); s = V[k][s]; }
    }
    const limites = [0, ...escolhidos.map((x) => x.meio), total];
    frases.forEach((f, k) => {
      const a = limites[k], b = limites[k + 1];
      rodar(FFMPEG, ['-nostdin', '-v', 'error', '-y', '-i', todo, '-ss', a.toFixed(3), '-to', b.toFixed(3), '-c:a', 'pcm_s16le', path.join(SAI, `${f.id}.wav`)]);
      medir(f);
    });
    fs.rmSync(todo, { force: true });
    const desvio = escolhidos.map((x, k) => Math.abs(x.meio - esperado[k]));
    if (Math.max(0, ...desvio) > 1.5) console.log(`AVISO: um corte ficou a ${Math.max(...desvio).toFixed(1)} s do lugar esperado; confira na folha e no rascunho se cada frase começa no plano certo`);
  }
  gravarJson(path.join(SAI, 'medidas.json'), med);
  console.log(`voz importada de ${path.basename(alvo)}: ${frases.length} frases em voz_final/`);
  return med;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const A = args();
  importarVoz(pastaProjeto(A._[0]), A._[1] || sair('diga o arquivo ou a pasta da voz'));
}
