// WAV simples (PCM 16 bits): ler e gravar sem biblioteca. O som do estúdio (voz montada, trilha e efeitos) é feito em memória
// como Float32Array (de -1 a 1) e gravado aqui; o ffmpeg só converte, normaliza o volume e junta ao vídeo.
import fs from 'node:fs';
import path from 'node:path';

export const TAXA = 44100;

export function gravarWav(arq, amostras, taxa = TAXA) {
  const n = amostras.length, buf = Buffer.alloc(44 + n * 2);
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + n * 2, 4); buf.write('WAVE', 8);
  buf.write('fmt ', 12); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(taxa, 24); buf.writeUInt32LE(taxa * 2, 28); buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34);
  buf.write('data', 36); buf.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, amostras[i])) * 32767), 44 + i * 2);
  fs.mkdirSync(path.dirname(arq), { recursive: true });
  fs.writeFileSync(arq, buf);
}

// lê um WAV PCM de 16 bits (mono ou estéreo: vira mono). Os WAV do estúdio são gravados pelo ffmpeg com -ar 44100 -ac 1.
export function lerWav(arq) {
  const b = fs.readFileSync(arq);
  if (b.toString('ascii', 0, 4) !== 'RIFF' || b.toString('ascii', 8, 12) !== 'WAVE') throw new Error(`${arq} não é um WAV`);
  let p = 12, canais = 1, taxa = TAXA, bits = 16, dados = null;
  while (p + 8 <= b.length) {
    const id = b.toString('ascii', p, p + 4), tam = b.readUInt32LE(p + 4);
    if (id === 'fmt ') { canais = b.readUInt16LE(p + 10); taxa = b.readUInt32LE(p + 12); bits = b.readUInt16LE(p + 22); }
    else if (id === 'data') { dados = b.subarray(p + 8, Math.min(b.length, p + 8 + tam)); break; }
    p += 8 + tam + (tam % 2);
  }
  if (!dados) throw new Error(`${arq} não tem áudio`);
  if (bits !== 16) throw new Error(`${arq}: só leio WAV de 16 bits (este tem ${bits})`);
  const n = Math.floor(dados.length / (2 * canais)), out = new Float32Array(n);
  for (let i = 0; i < n; i++) { let s = 0; for (let c = 0; c < canais; c++) s += dados.readInt16LE((i * canais + c) * 2); out[i] = s / canais / 32768; }
  return { amostras: out, taxa };
}
