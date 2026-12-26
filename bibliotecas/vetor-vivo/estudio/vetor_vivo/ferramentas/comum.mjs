// Peças comuns das ferramentas de projeto (voz, tempos, folha, rascunho, final).
// Um projeto é uma pasta em estudio/vetor_vivo/projetos/<nome>/ com roteiro.json, plano.json e cena.js; as ferramentas gravam ali
// voz/ (voz-guia), voz_final/, tempos.json, PLANO.md, saida/ e entrega/.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { FFMPEG, FFPROBE, RAIZ_PROJETO } from '../../ambiente.mjs';

export { FFMPEG, FFPROBE, RAIZ_PROJETO };
export const VV = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'); // estudio/vetor_vivo
export const PROJETOS = path.join(VV, 'projetos');

export function args(argv = process.argv.slice(2)) {
  const A = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const k = argv[i];
    if (k.startsWith('--')) A[k.slice(2)] = argv[i + 1] !== undefined && !argv[i + 1].startsWith('--') ? argv[++i] : true;
    else A._.push(k);
  }
  return A;
}

export function sair(msg, codigo = 1) { console.error('ERRO: ' + msg); process.exit(codigo); }
export const rel = (p) => path.relative(RAIZ_PROJETO, p).split(path.sep).join('/');

export function pastaProjeto(nome) {
  if (!nome) sair('diga o nome do projeto (a pasta em estudio/vetor_vivo/projetos/)');
  if (!/^[a-z0-9][a-z0-9_-]*$/.test(nome)) sair(`nome de projeto "${nome}": use só letras minúsculas, números, - e _ (sem espaço nem acento)`);
  const p = path.join(PROJETOS, nome);
  if (!fs.existsSync(p)) sair(`o projeto "${nome}" não existe em estudio/vetor_vivo/projetos/ (crie com: npm run video -- novo ${nome})`);
  return p;
}

// lê texto aceitando o que o Windows grava (UTF-8 com BOM, UTF-16 do PowerShell)
export function lerTexto(arq) {
  const b = fs.readFileSync(arq);
  return (b[0] === 0xff && b[1] === 0xfe ? b.toString('utf16le') : b.toString('utf8')).replace(/^﻿/, '');
}
export function lerJson(arq, dica = '') {
  if (!fs.existsSync(arq)) sair(`não achei ${rel(arq)}${dica ? ' (' + dica + ')' : ''}`);
  try { return JSON.parse(lerTexto(arq)); } catch (e) { sair(`${rel(arq)} não é um JSON válido: ${e.message}`); }
}
export const gravarJson = (arq, obj) => { fs.mkdirSync(path.dirname(arq), { recursive: true }); fs.writeFileSync(arq, JSON.stringify(obj, null, 1) + '\n'); };
export const hash = (x) => crypto.createHash('sha1').update(typeof x === 'string' ? x : JSON.stringify(x)).digest('hex').slice(0, 12);

export function rodar(cmd, lista, { mostrar = false, cwd } = {}) {
  const r = spawnSync(cmd, lista, { cwd, encoding: 'utf8', stdio: mostrar ? 'inherit' : 'pipe', maxBuffer: 256 * 1024 * 1024 });
  if (r.error) sair(`não consegui rodar ${path.basename(cmd)}: ${r.error.message}`);
  if (r.status !== 0) sair(`${path.basename(cmd)} falhou (${r.status}):\n${(r.stderr || '').slice(-1500)}`);
  return r.stdout || '';
}
export const existe = (cmd) => { const r = spawnSync(cmd, ['--version'], { stdio: 'ignore' }); return !r.error; };

export function duracao(arq) {
  const out = rodar(FFPROBE, ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nk=1:nw=1', arq]);
  return parseFloat(out.trim());
}

// onde a fala começa e termina dentro de um áudio (sem o silêncio da frente e do fim)
export function trechoFalado(arq, limiar = -42) {
  const r = spawnSync(FFMPEG, ['-nostdin', '-hide_banner', '-i', arq, '-af', `silencedetect=noise=${limiar}dB:d=0.06`, '-f', 'null', '-'], { encoding: 'utf8' });
  const txt = r.stderr || '';
  const total = duracao(arq);
  const ini = [...txt.matchAll(/silence_start: (-?[\d.]+)/g)].map((m) => +m[1]);
  const fim = [...txt.matchAll(/silence_end: ([\d.]+)/g)].map((m) => +m[1]);
  let a = 0, b = total;
  if (ini.length && ini[0] < 0.02 && fim.length) a = fim[0];
  if (ini.length && ini[ini.length - 1] > a && (fim.length < ini.length || fim[fim.length - 1] >= total - 0.02)) b = ini[ini.length - 1];
  return { ini: Math.max(0, a), fim: Math.max(a + 0.05, b), total };
}

// silêncios de um áudio: [{ a, b }] (para cortar uma gravação inteira em frases)
export function silencios(arq, limiar = -38, minimo = 0.16) {
  const r = spawnSync(FFMPEG, ['-nostdin', '-hide_banner', '-i', arq, '-af', `silencedetect=noise=${limiar}dB:d=${minimo}`, '-f', 'null', '-'], { encoding: 'utf8' });
  const txt = r.stderr || '';
  const ini = [...txt.matchAll(/silence_start: (-?[\d.]+)/g)].map((m) => Math.max(0, +m[1]));
  const fim = [...txt.matchAll(/silence_end: ([\d.]+)/g)].map((m) => +m[1]);
  return ini.map((a, i) => ({ a, b: fim[i] ?? duracao(arq) }));
}

// texto normalizado para comparar fala com fala (sem acento, pontuação nem caixa)
export const semAcento = (s) => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '');
export const normal = (s) => semAcento(s).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

// ---- roteiro.json: { titulo, frases: [{ id, texto, pausa?, emocao? }], fontes: [...] }
export function lerRoteiro(pasta) {
  const r = lerJson(path.join(pasta, 'roteiro.json'), 'o roteiro do projeto');
  if (!Array.isArray(r.frases) || !r.frases.length) sair('roteiro.json precisa de "frases": [ { "id": "f01", "texto": "Você ..." }, ... ]');
  const ids = new Set();
  for (const f of r.frases) {
    if (!f.id || !/^[A-Za-z][A-Za-z0-9_]*$/.test(f.id)) sair(`frase sem id válido (letras e números, começando por letra): ${JSON.stringify(f).slice(0, 80)}`);
    if (ids.has(f.id)) sair(`id repetido no roteiro: ${f.id}`);
    ids.add(f.id);
    if (!f.texto || !String(f.texto).trim()) sair(`a frase ${f.id} está sem texto`);
    f.texto = String(f.texto).replace(/\s+/g, ' ').trim();
  }
  return r;
}

// ---- plano.json: { atos: [{ id, ... }], planos: [{ id, fala, ato, mostra, pecas, som, dur? }] }
export function lerPlano(pasta) {
  const p = lerJson(path.join(pasta, 'plano.json'), 'o plano de cenas do projeto');
  if (!Array.isArray(p.planos) || !p.planos.length) sair('plano.json precisa de "planos": [ { "id": "p01", "fala": "...", "ato": "...", "mostra": "..." }, ... ]');
  const ids = new Set();
  for (const pl of p.planos) {
    if (!pl.id || !/^[A-Za-z][A-Za-z0-9_]*$/.test(pl.id)) sair(`plano sem id válido: ${JSON.stringify(pl).slice(0, 80)}`);
    if (ids.has(pl.id)) sair(`id repetido no plano: ${pl.id}`);
    ids.add(pl.id);
    pl.fala = String(pl.fala ?? '').replace(/\s+/g, ' ').trim();
  }
  return p;
}

export const vozMudaDuracao = (texto) => Math.max(0.6, texto.replace(/\s+/g, '').length / 14.5); // ~14,5 letras por segundo: fala calma
