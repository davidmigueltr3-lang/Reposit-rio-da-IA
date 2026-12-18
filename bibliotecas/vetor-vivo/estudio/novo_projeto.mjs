#!/usr/bin/env node
// Cria um projeto do vetor-vivo numa pasta: copia o estúdio para lá, sem sobrescrever nada.
//   node estudio/novo_projeto.mjs [pasta-destino] [--simular]
// Sem pasta, usa a pasta atual. Pelo plugin do Claude Code o caminho é o da instalação do plugin:
//   node "${CLAUDE_PLUGIN_ROOT}/estudio/novo_projeto.mjs" ~/videos-vetor-vivo
// Se algum arquivo do destino já existir, nada é copiado e o script lista os conflitos (código 1).
// Quais arquivos entram (e quais não) está em kit_arquivos.mjs, o mesmo critério do atualizar_projeto.mjs.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { KIT, dentroDe, listarArquivos } from './kit_arquivos.mjs';

const args = process.argv.slice(2);
const simular = args.includes('--simular');
const destino = path.resolve((args.find((a) => !a.startsWith('--')) || process.cwd()).replace(/^~(?=$|[\\/])/, os.homedir())); // ~ vale no Mac e no Windows

if (dentroDe(destino, KIT)) {
  console.error(`O destino (${destino}) está dentro do próprio plugin.\nUse uma pasta nova para os seus vídeos (por exemplo ~/videos-vetor-vivo) e rode de lá.`);
  process.exit(2);
}

const arquivos = listarArquivos();

const conflitos = arquivos.filter((p) => {
  try { fs.lstatSync(path.join(destino, ...p)); return true; } catch { return false; }
});
if (conflitos.length) {
  console.error(`Nada foi copiado: ${conflitos.length} arquivo(s) já existem em ${destino}:`);
  for (const p of conflitos.slice(0, 10)) console.error(`  ${p.join('/')}`);
  if (conflitos.length > 10) console.error(`  ... e mais ${conflitos.length - 10}`);
  console.error('Use uma pasta vazia (ou sem estes nomes). O script nunca sobrescreve.');
  process.exit(1);
}

if (!simular) {
  for (const p of arquivos) {
    const para = path.join(destino, ...p);
    fs.mkdirSync(path.dirname(para), { recursive: true });
    fs.copyFileSync(path.join(KIT, ...p), para, fs.constants.COPYFILE_EXCL);
  }
}
// o Claude Code lê o CLAUDE.md da pasta do projeto: ele só aponta para o AGENTS.md (as regras valem para qualquer agente)
const claude = path.join(destino, 'CLAUDE.md');
if (!simular && !fs.existsSync(claude)) fs.writeFileSync(claude, '@AGENTS.md\n');
else if (!simular && !fs.readFileSync(claude, 'utf8').includes('AGENTS.md')) console.log('Aviso: esta pasta já tinha um CLAUDE.md; acrescente nele a linha @AGENTS.md para o Claude ler as regras do estúdio.');
console.log(`${simular ? '[simulação] copiaria' : 'Copiei'} ${arquivos.length} arquivos para ${destino}`);
console.log([
  'Próximos passos, nessa pasta:',
  '  npm run preparar                       (uma vez: confere o computador e baixa só o que falta)',
  '  npm run video -- folha figado           (o exemplo do fígado: um quadro por plano, numa imagem)',
  '  npm run video -- rascunho figado --ate 12   (os primeiros 12 s do exemplo, com a voz-guia)',
  'Depois abra o Claude Code (ou o Codex) nesta pasta e peça o seu vídeo (ou /vetor-vivo:novo-video).',
].join('\n'));
