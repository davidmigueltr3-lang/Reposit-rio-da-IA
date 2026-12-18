// Abre uma CENA do vetor vivo no navegador sem janela, pronta para desenhar qualquer instante t.
// É a peça comum do render_cena.mjs (quadros e vídeo) e da folha de quadros (ferramentas/folha_quadros.mjs).
//
//   const p = await abrirCena({ projeto: 'figado', w: 540, h: 960 });   // ou { cena: 'vitrine', q: 'familia=corpo&item=coracao' }
//   await p.desenhar(3.2); const png = await p.foto();                  // um quadro
//   await p.fechar();
//
// O servidor serve a pasta estudio/ (o import map da página aponta o three para /motor3d/node_modules/three).
// A cena de um projeto fica em vetor_vivo/projetos/<nome>/cena.js e lê os tempos de vetor_vivo/projetos/<nome>/tempos.json.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { opcoesNavegador } from '../ambiente.mjs';

export const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'); // estudio/
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.ttf': 'font/ttf', '.otf': 'font/otf', '.woff2': 'font/woff2' };

export function servirEstudio() {
  const servidor = http.createServer((req, res) => {
    if (req.url === '/favicon.ico') { res.writeHead(204); res.end(); return; }
    let p;
    try { p = path.normalize(path.join(RAIZ, decodeURIComponent(new URL(req.url, 'http://local').pathname))); } catch { res.writeHead(400); res.end(); return; }
    if (p !== RAIZ && !p.startsWith(RAIZ + path.sep)) { res.writeHead(403); res.end(); return; }
    fs.readFile(p, (err, data) => {
      if (err) { res.writeHead(404); res.end('nao encontrado'); return; }
      res.writeHead(200, { 'Content-Type': TIPOS[path.extname(p).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store' });
      res.end(data);
    });
  });
  return new Promise((ok) => servidor.listen(0, '127.0.0.1', () => ok(servidor)));
}

async function carregarPlaywright() {
  const arq = path.join(RAIZ, 'motor3d', 'node_modules', 'playwright-core', 'index.mjs');
  if (!fs.existsSync(arq)) throw new Error('Faltam os pacotes do estúdio (three.js e Playwright). Rode, na pasta do projeto: npm run preparar');
  return (await import(pathToFileURL(arq).href)).chromium;
}

// opções: { cena | projeto, w, h, humor, q, semente, semDof, semLegenda, swiftshader, avisos }
export async function abrirCena(op) {
  if (!op.cena && !op.projeto) throw new Error('diga a cena (--cena nome) ou o projeto (--projeto nome)');
  const W = Number(op.w || 540), H = Number(op.h || 960);
  const chromium = await carregarPlaywright();
  const servidor = await servirEstudio();
  const navegador = await chromium.launch(opcoesNavegador({ swiftshader: !!op.swiftshader }));
  const pagina = await navegador.newPage({ viewport: { width: W, height: H } });
  const erros = [];
  pagina.on('console', (m) => { if (m.type() === 'error' || (op.avisos !== false && m.type() === 'warning')) console.log('[página]', m.text()); });
  pagina.on('pageerror', (e) => { erros.push(e.message); console.log('[erro na página]', e.message); });
  let humorAberto;
  const url = (humor) => {
    const s = new URLSearchParams();
    if (op.projeto) s.set('projeto', op.projeto); else s.set('cena', op.cena);
    s.set('w', String(W)); s.set('h', String(H)); s.set('semente', String(op.semente || 1));
    if (op.semDof) s.set('dof', '0');
    if (op.semLegenda) s.set('legenda', '0');
    if (humor) s.set('humor', humor);
    return `http://127.0.0.1:${servidor.address().port}/vetor_vivo/cena.html?${s}${op.q ? '&' + op.q : ''}`;
  };
  const p = {
    W, H, pagina, navegador, servidor, erros,
    async abrir(humor = null) {
      if (humor === humorAberto) return;
      await pagina.goto(url(humor));
      await pagina.waitForFunction(() => window.__pronto || window.__erro, null, { timeout: 600000 });
      const erro = await pagina.evaluate(() => window.__erro);
      if (erro) { await p.fechar(); throw new Error('a cena não abriu:\n' + erro); }
      humorAberto = humor;
    },
    get humorAberto() { return humorAberto; },
    async info() { return pagina.evaluate(() => ({ duracao: window.__duracao, humores: window.__trechosHumor || null, momentos: window.__momentos ? window.__momentos() : null, temDiag: !!window.__diag })); },
    async desenhar(t, { profundidade = false } = {}) { await pagina.evaluate(([tt, pr]) => (pr ? window.__profundidade(tt) : window.__desenhar(tt)), [t, profundidade]); },
    async foto(opcoes = {}) { return pagina.screenshot({ type: opcoes.tipo || 'png', ...(opcoes.tipo === 'jpeg' ? { quality: opcoes.qualidade || 92 } : {}) }); },
    async diag(passo) { return pagina.evaluate((ps) => (window.__diag ? window.__diag({ passo: ps }) : null), passo); },
    async fechar() { await navegador.close().catch(() => {}); servidor.close(); },
  };
  // humor de cada instante: --humor força um só; senão o da cena (humores: [[t0, nome], ...]) ou nenhum
  p.humorEm = (trechos, t) => { if (op.humor) return op.humor; let h = null; for (const [t0, nome] of trechos || []) if (t >= t0 - 1e-9) h = nome; return h; };
  await p.abrir(op.humor || null);
  return p;
}
