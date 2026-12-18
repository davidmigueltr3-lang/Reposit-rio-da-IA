// O comando do estúdio para fazer um vídeo vertical no estilo Vetor Vivo, da pergunta ao MP4. Rode da pasta do projeto:
//   npm run video -- novo <nome> [--de figado]      cria estudio/vetor_vivo/projetos/<nome>/ (roteiro, plano e cena a partir do molde)
//   npm run video -- voz <nome> [--muda]            voz-guia grátis do computador, uma gravação por frase (e os tempos)
//   npm run video -- tempos <nome>                  tempos.json (a cena lê) e PLANO.md (a tabela dos planos) a partir da voz
//   npm run video -- ouvir <nome>                   o roteiro lido pela voz-guia, sem imagem (saida/roteiro_lido.m4a)
//   npm run video -- folha <nome>                   folha de quadros: um quadro por plano, para aprovar ANTES do vídeo
//   npm run video -- quadros <nome> --t 1,4.5       quadros soltos em tamanho real (para olhar de perto)
//   npm run video -- diag <nome>                    confere margens, legenda e peças fora do quadro em todos os instantes
//   npm run video -- rascunho <nome> [--de 0 --ate 10]   vídeo leve (540x960, 30 qps) com a voz-guia, trilha e efeitos
//   npm run video -- final <nome> [--confirmo]      voz final, 1080x1920 e a pasta entrega/ (sem --confirmo só mostra o custo da voz)
//        --voz <arquivo|pasta>                      usa a voz que a pessoa trouxe (gravação inteira, ou um arquivo por frase)
//        --voz guia                                 entrega com a voz-guia mesmo
//        --fps 60 (padrão 30)  --ate s (só um trecho, para testar)
//   npm run video -- voz-final <nome> [--confirmo | --simular]   só a voz final (ElevenLabs), sem renderizar
// Opções gerais: --leve (pausa entre quadros: o computador fica mais livre, o render demora mais), --sem-legenda, --sem-trilha, --sem-efeitos.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { args, pastaProjeto, lerJson, lerRoteiro, sair, rel, rodar, PROJETOS, VV, FFMPEG } from './comum.mjs';
import { calcularTempos, escolherVoz } from './tempos.mjs';
import { gerarVozGuia } from './voz_guia.mjs';
import { mostrarCusto, gerarVozFinal, planoDaVozFinal } from './voz_final.mjs';
import { importarVoz } from './voz_arquivo.mjs';
import { montarAudio, juntarAudio } from './audio.mjs';
import { folhaDeQuadros } from './folha_quadros.mjs';

const A = args();
const [cmd, nome] = A._;
const RENDER = path.join(VV, 'render_cena.mjs');

function ajuda() { console.log(fs.readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n').filter((l) => l.startsWith('//')).map((l) => l.slice(3)).join('\n')); }
if (!cmd || cmd === 'ajuda' || A.help) { ajuda(); process.exit(0); }

function render(lista) {
  const r = spawnSync(process.execPath, [RENDER, ...lista, ...(A.leve ? ['--folga', '1'] : []), ...(A['sem-legenda'] ? ['--sem-legenda'] : [])], { stdio: 'inherit', cwd: process.cwd() });
  if (r.status !== 0) process.exit(r.status || 1);
}
// voz-guia em dia com o roteiro e com as emendas do plano (só refaz o que mudou), depois os tempos
function tempos(pasta, voz = 'auto') {
  const roteiro = lerRoteiro(pasta);
  const esc = escolherVoz(pasta, roteiro, voz === 'auto' ? 'auto' : voz);
  if (voz === 'final' && !esc.medidas) sair(`a voz final está incompleta (faltam ${esc.faltam.join(', ')})`);
  if (!(esc.medidas && esc.tipo !== 'guia' && esc.tipo !== 'muda')) gerarVozGuia(pasta, A); // a guia mede também as emendas novas do plano
  return calcularTempos(pasta, { voz });
}

if (cmd === 'novo') {
  if (!nome || !/^[a-z0-9][a-z0-9_-]*$/.test(nome)) sair('diga um nome de projeto com letras minúsculas, números, - ou _ (ex.: npm run video -- novo coracao_rapido)');
  const de = path.join(PROJETOS, A.de || '_modelo');
  if (!fs.existsSync(de)) sair(`não achei o projeto de origem ${rel(de)}`);
  const para = path.join(PROJETOS, nome);
  if (fs.existsSync(para)) sair(`já existe um projeto com esse nome: ${rel(para)}`);
  fs.mkdirSync(para, { recursive: true });
  const copiados = [];
  for (const f of ['roteiro.json', 'plano.json', 'cena.js', 'PESQUISA.md']) if (fs.existsSync(path.join(de, f))) { fs.copyFileSync(path.join(de, f), path.join(para, f)); copiados.push(f); }
  console.log(`criado: ${rel(para)}/ (${copiados.join(', ')}, a partir de ${A.de || '_modelo'})`);
  console.log('próximos passos: a pergunta e o roteiro (roteiro.json), o plano de cenas (plano.json) e a cena (cena.js); os formatos estão em estudio/vetor_vivo/projetos/LEIA_O_PLANO.md');
  console.log(`e para ver: npm run video -- folha ${nome}`);
  process.exit(0);
}

const pasta = pastaProjeto(nome);
fs.mkdirSync(path.join(pasta, 'saida'), { recursive: true });

if (cmd === 'voz') {
  gerarVozGuia(pasta, A);
  calcularTempos(pasta, { voz: 'guia' });
} else if (cmd === 'tempos') {
  tempos(pasta, A.voz || 'auto');
} else if (cmd === 'ouvir') {
  const T = tempos(pasta, A.voz || 'auto');
  const r = montarAudio(pasta, { semTrilha: true, semEfeitos: true });
  const arq = path.join(pasta, 'saida', 'roteiro_lido.m4a');
  rodar(FFMPEG, ['-nostdin', '-v', 'error', '-y', '-i', r.arqMix, '-af', 'loudnorm=I=-16:TP=-1.5', '-c:a', 'aac', '-b:a', '160k', arq]);
  console.log(`\no roteiro lido (voz ${T.voz.tipo}, sem imagem, ${T.total.toFixed(1)} s): ${rel(arq)}`);
} else if (cmd === 'folha') {
  tempos(pasta, A.voz || 'auto');
  const r = await folhaDeQuadros(nome, A).catch((e) => sair(e.message || String(e)));
  console.log(`\nabra a folha: ${rel(r.arq)}`);
} else if (cmd === 'quadros') {
  tempos(pasta, A.voz || 'auto');
  render(['--projeto', nome, '--t', String(A.t || '1'), '--w', String(A.w || 1080), '--h', String(A.h || 1920), '--saida', path.join(pasta, 'saida')]);
} else if (cmd === 'diag') {
  tempos(pasta, A.voz || 'auto');
  render(['--projeto', nome, '--diag', '--passo', String(A.passo || 0.25), '--w', '360', '--h', '640']);
} else if (cmd === 'rascunho') {
  const T = tempos(pasta, A.voz || 'auto');
  const de = Number(A.de || 0), ate = A.ate != null ? Math.min(Number(A.ate), T.total) : T.total;
  const mudo = path.join(pasta, 'saida', 'rascunho_mudo.mp4'), saida = path.join(pasta, 'saida', 'rascunho.mp4');
  render(['--projeto', nome, '--video', mudo, '--w', '540', '--h', '960', '--fps', String(A.fps || 30), '--inicio', String(de), '--ate', String(ate)]);
  const r = montarAudio(pasta, { de, ate, semTrilha: !!A['sem-trilha'], semEfeitos: !!A['sem-efeitos'] });
  const lufs = juntarAudio(mudo, r.arqMix, saida);
  fs.rmSync(mudo, { force: true });
  console.log(`\nrascunho pronto: ${rel(saida)} (${(ate - de).toFixed(1)} s, voz ${T.voz.tipo}, trilha ${r.trilha}, ${r.sons} efeito(s), ${lufs ?? '?'} LUFS)`);
} else if (cmd === 'voz-final') {
  if (A.confirmo || A.simular) await gerarVozFinal(pasta, { simular: !!A.simular });
  else mostrarCusto(pasta, nome);
} else if (cmd === 'final') {
  // 1. a voz final: a que a pessoa trouxe, a da ElevenLabs (com o sim dela) ou a guia (se ela pedir)
  let voz = 'final';
  if (A.voz === 'guia') voz = 'guia';
  else if (A.voz && A.voz !== true) importarVoz(pasta, A.voz);
  else {
    const P = planoDaVozFinal(pasta);
    const temArquivo = fs.existsSync(path.join(pasta, 'voz_final', 'medidas.json')) && !escolherVoz(pasta, P.roteiro, 'final').faltam.length;
    if (!temArquivo) {
      if (A.simular) await gerarVozFinal(pasta, { simular: true });
      else if (!A.confirmo) {
        console.log('Falta a voz final. Três caminhos:');
        console.log(`  1. ElevenLabs com a sua chave (custa créditos da sua conta):`);
        mostrarCusto(pasta, nome);
        console.log(`  2. Um arquivo de voz seu (gravado ou de outro programa, como o Voicebox): npm run video -- final ${nome} --voz caminho/da/voz.wav`);
        console.log(`  3. Entregar com a voz-guia do computador: npm run video -- final ${nome} --voz guia`);
        process.exit(0);
      } else await gerarVozFinal(pasta);
    }
  }
  // 2. tempos com essa voz, render 1080x1920, som e entrega
  const T = tempos(pasta, voz);
  const ate = A.ate != null ? Math.min(Number(A.ate), T.total) : T.total;
  const mudo = path.join(pasta, 'saida', 'final_mudo.mp4'), saida = path.join(pasta, 'saida', 'final.mp4');
  render(['--projeto', nome, '--video', mudo, '--w', String(A.w || 1080), '--h', String(A.h || 1920), '--fps', String(A.fps || 30), '--ate', String(ate), '--crf', String(A.crf || 17)]);
  const r = montarAudio(pasta, { de: 0, ate, semTrilha: !!A['sem-trilha'], semEfeitos: !!A['sem-efeitos'] });
  const lufs = juntarAudio(mudo, r.arqMix, saida);
  fs.rmSync(mudo, { force: true });
  const ent = path.join(pasta, 'entrega');
  fs.rmSync(ent, { recursive: true, force: true }); fs.mkdirSync(ent, { recursive: true });
  fs.copyFileSync(saida, path.join(ent, `${nome}.mp4`));
  const roteiro = lerRoteiro(pasta);
  fs.writeFileSync(path.join(ent, 'roteiro.txt'), roteiro.frases.map((f) => f.texto).join('\n') + '\n');
  for (const f of ['PESQUISA.md', 'PLANO.md']) if (fs.existsSync(path.join(pasta, f))) fs.copyFileSync(path.join(pasta, f), path.join(ent, f));
  if (fs.existsSync(path.join(pasta, 'saida', 'folha.jpg'))) fs.copyFileSync(path.join(pasta, 'saida', 'folha.jpg'), path.join(ent, 'folha.jpg'));
  console.log(`\nvídeo final: ${rel(path.join(ent, `${nome}.mp4`))} (${ate.toFixed(1)} s, voz ${T.voz.tipo}, ${lufs ?? '?'} LUFS)`);
  if (T.voz.tipo === 'guia' || T.voz.tipo === 'muda') console.log('AVISO: este final usa a voz-guia do computador.');
  if (T.voz.tipo === 'final-simulada') console.log('AVISO: voz final SIMULADA (a voz-guia no lugar da ElevenLabs).');
} else sair(`comando "${cmd}" não existe (rode: npm run video -- ajuda)`);
