// CATÁLOGO das peças da biblioteca, para escolher o que entra no vídeo. Rode da pasta do projeto:
//   npm run catalogo                       abre o catálogo visual no navegador (busca, cada peça animada, variantes, código para copiar)
//   npm run catalogo -- itens [familia]    lista no terminal as famílias, as peças e as opções de cada variante (sem navegador)
//   npm run catalogo -- folha <familia>    tira a folha de contato da família (uma imagem com todas as peças), em estudio/vetor_vivo/saida/
// Opções do catálogo visual: --porta 8777, --sem-abrir (só mostra o endereço). Ele fica aberto até você fechar (Ctrl+C).
import fs from 'node:fs';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { args, sair, VV } from './comum.mjs';

const A = args();
const [cmd, alvo] = A._;
const FAMILIAS = fs.readdirSync(path.join(VV, 'ativos')).filter((f) => /^[a-z]+\.js$/.test(f)).map((f) => f.replace(/\.js$/, '')).sort();

if (cmd === 'itens') {
  if (!fs.existsSync(path.join(VV, '..', 'node_modules', 'three', 'package.json'))) sair('faltam os pacotes do estúdio: rode npm run preparar');
  // halo() desenha num <canvas>: no Node basta um de mentira (aqui só importa a lista)
  globalThis.document = { createElement: () => ({ width: 0, height: 0, getContext: () => ({ createRadialGradient: () => ({ addColorStop() {} }), createLinearGradient: () => ({ addColorStop() {} }), fillRect() {}, set fillStyle(_) {} }) }) };
  const guia = JSON.parse(fs.readFileSync(path.join(VV, 'guia', 'catalogo_ia.json'), 'utf8'));
  const lista = alvo ? [alvo] : FAMILIAS;
  for (const id of lista) {
    if (!FAMILIAS.includes(id)) sair(`a família "${id}" não existe (famílias: ${FAMILIAS.join(', ')})`);
    const fam = (await import(pathToFileURL(path.join(VV, 'ativos', `${id}.js`)).href)).familia;
    console.log(`\n## ${id} (${fam.nome})`);
    for (const [item, it] of Object.entries(fam.itens)) {
      const g = guia.itens[`${id}/${item}`];
      console.log(`- ${id}/${item}: ${it.descricao}`);
      if (alvo) {
        for (const [k, v] of (it.variantes || []).entries()) console.log(`    variante ${k}: ${JSON.stringify(v)}`);
        if (g && g.usos && g.usos.length) console.log(`    quando usar: ${g.usos[0]}`);
        if (g && g.evitar) console.log(`    evite: ${g.evitar}`);
      }
    }
  }
  if (!alvo) console.log('\n(para ver as opções de cada variante: npm run catalogo -- itens <familia>)');
  process.exit(0);
}

if (cmd === 'folha') {
  if (!alvo || !FAMILIAS.includes(alvo)) sair(`diga a família (${FAMILIAS.join(', ')})`);
  const r = spawnSync(process.execPath, [path.join(VV, 'folha.mjs'), '--familia', alvo, ...(A.humor ? ['--humor', A.humor] : [])], { stdio: 'inherit', cwd: path.join(VV, '..') });
  const arq = path.join(VV, 'saida', `folha_${alvo}.png`);
  if (fs.existsSync(arq)) console.log(`\nfolha da família ${alvo}: ${path.relative(process.cwd(), arq)}`);
  process.exit(r.status || 0);
}

if (cmd && cmd !== 'abrir') sair(`comando "${cmd}" não existe (use: npm run catalogo, npm run catalogo -- itens [familia], npm run catalogo -- folha <familia>)`);

// catálogo visual: o mesmo servidor do estúdio, numa porta fixa (para o endereço não mudar)
const http = await import('node:http');
const porta = Number(A.porta || 8777);
const RAIZ = path.join(VV, '..');
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.ttf': 'font/ttf', '.png': 'image/png' };
const srv = http.createServer((req, res) => {
  let p;
  try { p = path.normalize(path.join(RAIZ, decodeURIComponent(new URL(req.url, 'http://local').pathname))); } catch { res.writeHead(400); res.end(); return; }
  if (p !== RAIZ && !p.startsWith(RAIZ + path.sep)) { res.writeHead(403); res.end(); return; }
  fs.readFile(p, (err, data) => { if (err) { res.writeHead(404); res.end('nao encontrado'); return; } res.writeHead(200, { 'Content-Type': TIPOS[path.extname(p).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store' }); res.end(data); });
});
const ouvir = (p) => new Promise((ok, falha) => { srv.once('error', falha); srv.listen(p, '127.0.0.1', () => ok(p)); });
let usada;
for (let p = porta; p < porta + 20 && !usada; p++) { try { usada = await ouvir(p); } catch { /* porta ocupada: tenta a próxima */ } }
if (!usada) sair('não achei uma porta livre para o catálogo');
const url = `http://127.0.0.1:${usada}/vetor_vivo/catalogo.html${A.familia ? `?familia=${encodeURIComponent(A.familia)}` : ''}`;
console.log(`catálogo das peças: ${url}`);
console.log('deixe isto rodando enquanto olha o catálogo; para fechar, Ctrl+C (ou feche o terminal).');
if (!A['sem-abrir']) {
  const [c, l] = process.platform === 'darwin' ? ['open', [url]] : process.platform === 'win32' ? ['rundll32', ['url.dll,FileProtocolHandler', url]] : ['xdg-open', [url]];
  try { spawn(c, l, { stdio: 'ignore', detached: true }).unref(); } catch { console.log('não consegui abrir o navegador sozinho: copie o endereço acima'); }
}
