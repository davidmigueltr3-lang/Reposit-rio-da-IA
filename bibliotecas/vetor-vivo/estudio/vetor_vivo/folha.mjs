// Gera a folha de contato de uma ou mais famílias de ativos, no Chrome sem janela (em prioridade baixa, ver ambiente.mjs).
// Uso (de estudio/): node vetor_vivo/folha.mjs --familia cidades[,carros] [--w 1680] [--saida vetor_vivo/saida] [--humor tenso] [--camadas assunto,chao] [--fundo claro]
//                    [--uma 1] (só 1ª variante, 1º instante) [--encaixe 1] (mede o encaixe da peça no fundo; ver folha.js) [--posicoes 1]
//                    [--silhueta 1] (cada célula sai como a máscara da peça, branco no preto: para comparar com uma prancha)
// Saída: saida/folha_<familia>.png e o relatório da auditoria no terminal (células vazias, cortadas, erros).
// Código de saída 1 se houver erro de página, item que não renderiza ou célula vazia.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '../motor3d/node_modules/playwright-core/index.mjs';
import { opcoesNavegador, FFMPEG } from '../ambiente.mjs';
import { execFileSync } from 'node:child_process';
import { metricas } from './kit/metricas.js';

// --medir: mede o DETALHE de cada célula (regiões de cor, cores, bordas) pelo mesmo método usado na referência
// (ver kit/metricas.js). Use com --c 512: só em 512x512 o número é comparável com a referência.
function medirCelulas(fam, arqPng, rel) {
  const comparavel = Number(A.c) === 512;
  const por = {};
  for (const p of rel.posicoes) {
    // sempre 512x512, como na referência: células de outro tamanho (item com `celula`) são reescaladas e preenchidas, não medidas cruas
    const buf = execFileSync(FFMPEG, ['-hide_banner', '-loglevel', 'error', '-i', arqPng, '-vf', `crop=${p.w}:${p.h}:${p.x}:${p.y},scale=512:512:force_original_aspect_ratio=decrease:flags=area,pad=512:512:(ow-iw)/2:(oh-ih)/2`, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], { maxBuffer: 1 << 28 });
    const m = metricas(buf, 512, 512);
    // a referência são cenas cheias; o nosso fundo vazio dilui a taxa de bordas. Normaliza pela área que o assunto ocupa (mín. 25%).
    m.bordasArea = Math.round((m.bordas / Math.max(0.25, p.cobertura || 1)) * 100) / 100;
    (por[p.item] = por[p.item] || []).push(m);
  }
  const med = (v) => { const s = [...v].sort((a, b) => a - b); return s[Math.floor(s.length / 2)]; };
  const saida = {};
  console.log(`  detalhe por item (mediana das células)${comparavel ? '' : '  [AVISO: use --c 512 para comparar com a referência]'}:`);
  for (const [item, ms] of Object.entries(por)) {
    saida[item] = { regioes: med(ms.map((m) => m.regioes)), cores: med(ms.map((m) => m.cores)), bordas: med(ms.map((m) => m.bordasArea)) };
    console.log(`    ${item.padEnd(28)} regiões ${String(saida[item].regioes).padStart(4)}  cores ${String(saida[item].cores).padStart(3)}  bordas/área ${String(saida[item].bordas).padStart(5)}%`);
  }
  fs.writeFileSync(path.join(RAIZ, A.saida, `medidas_${fam}.json`), JSON.stringify({ comparavelComReferencia: comparavel, celula: Number(A.c), itens: saida }, null, 2));
}

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'); // estudio/
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.png': 'image/png' };
const A = { familia: '_exemplo', w: '1680', c: '280', saida: 'vetor_vivo/saida' };
for (let i = 2; i < process.argv.length; i++) if (process.argv[i].startsWith('--')) A[process.argv[i].slice(2)] = process.argv[++i];

A.saida = path.isAbsolute(A.saida) ? path.relative(RAIZ, A.saida) : A.saida; // aceita caminho absoluto em --saida
const servidor = http.createServer((req, res) => {
  if (req.url === '/favicon.ico') return res.writeHead(204), res.end(); // sem 404 de favicon a cada rodada
  const p = path.normalize(path.join(RAIZ, decodeURIComponent(new URL(req.url, 'http://local').pathname)));
  if (!p.startsWith(RAIZ)) return res.writeHead(403), res.end();
  fs.readFile(p, (err, data) => {
    if (err) return res.writeHead(404), res.end('nao encontrado');
    res.writeHead(200, { 'Content-Type': TIPOS[path.extname(p)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    res.end(data);
  });
});
// UMA folha por vez na máquina: várias sessões ou agentes renderizando juntos deixam o Mac pesado. Trava por pasta, com fila de espera;
// trava de processo que morreu é liberada sozinha.
const TRAVA = path.join(RAIZ, 'vetor_vivo', 'saida', '.trava_folha');
const lerPid = () => { try { return Number(fs.readFileSync(path.join(TRAVA, 'pid'), 'utf8')) || 0; } catch { return 0; } };
const vivo = (pid) => { try { process.kill(pid, 0); return true; } catch { return false; } };
for (let i = 0; ; i++) {
  try { fs.mkdirSync(path.dirname(TRAVA), { recursive: true }); fs.mkdirSync(TRAVA); fs.writeFileSync(path.join(TRAVA, 'pid'), String(process.pid)); break; } catch (e) {
    if (e.code !== 'EEXIST') throw e;
    const pid = lerPid();
    if (i > 2 && !(pid && vivo(pid))) { fs.rmSync(TRAVA, { recursive: true, force: true }); continue; }
    if (i === 0) console.log('esperando a vez: outra folha está renderizando');
    await new Promise((r) => setTimeout(r, 1000));
  }
}
process.on('exit', () => { if (lerPid() === process.pid) fs.rmSync(TRAVA, { recursive: true, force: true }); });
await new Promise((r) => servidor.listen(0, '127.0.0.1', r));
const navegador = await chromium.launch(opcoesNavegador({ swiftshader: !!A.swiftshader }));
fs.mkdirSync(path.join(RAIZ, A.saida), { recursive: true });
let falhou = false;
for (const fam of A.familia.split(',')) {
  const pagina = await navegador.newPage({ viewport: { width: Number(A.w), height: 900 } });
  pagina.on('console', (m) => (m.type() === 'error' || m.type() === 'warning') && console.log('[pagina]', m.text()));
  pagina.on('pageerror', (e) => console.log('[pagina-erro]', e.message));
  await pagina.goto(`http://127.0.0.1:${servidor.address().port}/vetor_vivo/folha.html?familia=${encodeURIComponent(fam)}&w=${A.w}&c=${A.c}${A.item ? '&item=' + encodeURIComponent(A.item) : ''}${A.humor ? '&humor=' + encodeURIComponent(A.humor) : ''}${A.camadas ? '&camadas=' + encodeURIComponent(A.camadas) : ''}${A.fundo ? '&fundo=' + encodeURIComponent(A.fundo) : ''}${A.uma ? '&uma=1' : ''}${A.encaixe ? '&encaixe=1' : ''}${A.silhueta ? '&silhueta=1' : ''}`);
  await pagina.waitForFunction(() => window.__pronto || window.__erro, null, { timeout: 300000 });
  const erro = await pagina.evaluate(() => window.__erro);
  if (erro) {
    console.error(`folha ${fam}: ERRO\n${erro}`);
    falhou = true;
    await pagina.close();
    continue;
  }
  const { png, rel } = await pagina.evaluate(() => ({ png: window.__png, rel: window.__relatorio }));
  const arq = path.join(RAIZ, A.saida, `folha_${fam}${A.item ? '_' + A.item.replace(/[^a-z0-9,-]/gi, '').replace(/,/g, '+').slice(0, 40) : ''}.png`); // com --item, o arquivo leva o nome dos itens
  if (A.posicoes || A.encaixe) fs.writeFileSync(arq.replace(/\.png$/, '.json'), JSON.stringify(rel.posicoes, null, 1)); // com --encaixe cada célula leva borda, razao e some // --posicoes 1: posição de cada célula (item, variante, t, x, y, w, h)
  fs.writeFileSync(arq, Buffer.from(png.slice(png.indexOf(',') + 1), 'base64'));
  console.log(`folha ${fam}: ${path.relative(RAIZ, arq)}  (${rel.itens} itens, ${rel.celulas} células)`);
  console.log(`  vazias${A.camadas && !A.camadas.split(',').includes('assunto') ? ' (item sem estas camadas: esperado)' : ''}: ${rel.vazias.length}${rel.vazias.length ? '  ' + rel.vazias.join(', ') : ''}`);
  console.log(`  cortadas na borda: ${rel.cortadas.length}${rel.cortadas.length ? '  ' + rel.cortadas.join(', ') : ''}`);
  console.log(`  erros: ${rel.erros.length}`);
  for (const e of rel.erros) console.log('    ' + e);
  const soCenario = A.camadas && !A.camadas.split(',').includes('assunto'); // só cenário: item sem cenário dá célula vazia, e isso é o certo
  if (rel.erros.length || (rel.vazias.length && !soCenario)) falhou = true;
  if (A.medir) medirCelulas(fam, arq, rel);
  await pagina.close();
}
await navegador.close();
servidor.close();
process.exit(falhou ? 1 : 0);
