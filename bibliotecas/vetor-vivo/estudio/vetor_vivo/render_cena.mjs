// Renderiza uma CENA do vetor vivo no navegador sem janela: quadros avulsos (PNG) ou um vídeo MP4.
// Rode da pasta estudio/ ou da raiz do projeto (os caminhos relativos valem a partir de estudio/).
//
//   Quadros:  node estudio/vetor_vivo/render_cena.mjs --projeto figado --t 0,4,8 [--w 540 --h 960] [--saida pasta]
//             node estudio/vetor_vivo/render_cena.mjs --cena vitrine --q "familia=corpo&item=coracao" --t 2 --w 720 --h 720
//   Vídeo:    ... --video caminho.mp4 [--fps 30] [--inicio 0] [--dur s | --ate s] [--folga 1] [--crf 18]
//   Diagnóstico da cena: ... --diag [--passo 0.25] [--max 40]   (código de saída 1 se achar problema)
//   Mapa de profundidade: ... --t 3 --profundidade
// Opções: --sem-dof (sem o desfoque por camada), --sem-legenda, --humor nome (um humor só para tudo; senão o da cena por trecho),
//         --q 'a=1&b=2' (parâmetros extras para a cena), --semente n, --swiftshader (sem placa de vídeo: lento), --silencioso.
// --folga n: pausa de n x 40 ms entre quadros, para o computador continuar utilizável. O render roda em prioridade baixa (ambiente.mjs).
// O instante t é a ÚNICA entrada: cada quadro é função pura de t, então qualquer quadro pode ser refeito sozinho.
// Os quadros do vídeo vão direto para o ffmpeg (nada de milhares de PNGs no disco).
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { FFMPEG } from '../ambiente.mjs';
import { abrirCena, RAIZ } from './pagina.mjs';

const A = {};
for (let i = 2; i < process.argv.length; i++) if (process.argv[i].startsWith('--')) A[process.argv[i].slice(2)] = process.argv[i + 1] && !process.argv[i + 1].startsWith('--') ? process.argv[++i] : true;
const resolver = (p) => (path.isAbsolute(p) ? p : path.resolve(process.cwd(), p));
const log = (...x) => { if (!A.silencioso) console.log(...x); };

let p;
try { p = await abrirCena({ cena: A.cena, projeto: A.projeto, w: A.w || 540, h: A.h || 960, humor: A.humor, q: A.q, semente: A.semente, semDof: !!A['sem-dof'], semLegenda: !!A['sem-legenda'], swiftshader: !!A.swiftshader }); }
catch (e) { console.error('ERRO: ' + (e.message || e)); process.exit(1); }
let codigo = 0;
try {
  const info = await p.info();
  const trechos = info.humores;
  if (trechos && !A.humor) log(`humor por trecho: ${trechos.map(([t0, h]) => `${h} desde ${t0.toFixed(2)} s`).join(', ')}`);

  if (A.diag) {
    const r = await p.diag(Number(A.passo || 0.25));
    if (!r) log('esta cena não tem diagnosticar()');
    else {
      for (const l of r.relatorio || []) log('  ' + l);
      console.log(`diagnóstico: ${r.amostras} instantes conferidos, ${r.violacoes.length} problema(s)`);
      for (const v of r.violacoes.slice(0, Number(A.max || 40))) console.log('  ' + v);
      if (r.violacoes.length) codigo = 1;
    }
  }

  if (A.video) {
    const fps = Number(A.fps || 30);
    const ini = Number(A.inicio || 0);
    const fim = A.ate != null ? Number(A.ate) : A.dur != null ? ini + Number(A.dur) : info.duracao;
    const n = Math.max(1, Math.round((Math.min(fim, info.duracao + 1e-6) - ini) * fps));
    const arq = resolver(A.video);
    fs.mkdirSync(path.dirname(arq), { recursive: true });
    const ff = spawn(FFMPEG, ['-y', '-hide_banner', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'png', '-i', '-',
      '-c:v', 'libx264', '-preset', A.preset || 'medium', '-crf', String(A.crf || 18), '-pix_fmt', 'yuv420p', '-movflags', '+faststart', arq], { stdio: ['pipe', 'inherit', 'inherit'] });
    const fimFF = new Promise((ok, falha) => { ff.on('error', falha); ff.on('close', (c) => (c === 0 ? ok() : falha(new Error(`o ffmpeg terminou com código ${c}`)))); });
    const escrever = (buf) => new Promise((ok, falha) => { ff.stdin.write(buf, (e) => (e ? falha(e) : ok())); });
    const t0 = Date.now();
    const passo = Math.max(1, Math.round(n / 10));
    for (let i = 0; i < n; i++) {
      const t = ini + i / fps;
      const h = p.humorEm(trechos, t);
      if (h !== p.humorAberto) await p.abrir(h); // os trechos de humor são contínuos: a página só recarrega na troca
      await p.desenhar(t);
      await escrever(await p.foto());
      if (A.folga) await new Promise((r) => setTimeout(r, Number(A.folga) * 40));
      if (i % passo === 0 || i === n - 1) log(`  quadro ${i + 1} de ${n} (${Math.round((100 * (i + 1)) / n)}%)  ${Math.round((Date.now() - t0) / 1000)} s`);
    }
    ff.stdin.end();
    await fimFF;
    log(`vídeo: ${path.relative(process.cwd(), arq)}  (${n} quadros, ${(n / fps).toFixed(2)} s, ${p.W}x${p.H}, ${fps} qps, ${Math.round((Date.now() - t0) / 1000)} s de render)`);
  } else if (A.t || A.profundidade) {
    const saida = resolver(A.saida || path.join(RAIZ, 'vetor_vivo', 'saida'));
    fs.mkdirSync(saida, { recursive: true });
    const nome = A.projeto || A.cena;
    for (const t of String(A.t || '0').split(',').map(Number)) {
      const h = p.humorEm(trechos, t);
      if (h !== p.humorAberto) await p.abrir(h);
      await p.desenhar(t, { profundidade: !!A.profundidade });
      const arq = path.join(saida, `${nome}${A.profundidade ? '_prof' : ''}_t${String(t).replace('.', '_')}.png`);
      fs.writeFileSync(arq, await p.foto());
      log('quadro:', path.relative(process.cwd(), arq));
    }
  }
  if (p.erros.length) { console.error(`a página teve ${p.erros.length} erro(s); o primeiro: ${p.erros[0]}`); codigo = codigo || 1; }
} catch (e) {
  console.error('ERRO: ' + (e.message || e));
  codigo = 1;
} finally {
  await p.fechar();
}
process.exit(codigo);
