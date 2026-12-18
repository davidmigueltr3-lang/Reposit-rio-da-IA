// Teste sem janela do CATÁLOGO (catalogo.html): abre a página nos humores, mede e tira capturas.
// Uso (de estudio/):  node vetor_vivo/catalogo.mjs [--humores fofinho,neutro,serio,tenso] [--familia espaco --item planeta-gasoso-aneis --v 2]
//                     [--w 1440 --h 900] [--sem-varredura]   (sem varrer as 7 famílias: só a família e o item das capturas)
// Para cada humor:
//  1. abre (o primeiro pela URL; os outros CLICANDO no seletor de humor, que recarrega a página: confere que família, item e
//     variante continuam na URL) e mede o tempo até a página ficar pronta (grade da família com todas as miniaturas);
//  2. clica em cada uma das 7 famílias e espera as miniaturas: quantos itens renderizaram, quantos deram erro, quantos vazios;
//  3. clica na família e no item das capturas, escolhe a variante, mede os quadros por segundo do detalhe animado;
//  4. salva saida/universo/catalogo_<humor>.png (grade) e catalogo_<humor>_detalhe.png (detalhe aberto).
// No primeiro humor confere também a leveza: parar sem mexer o mouse (prazo encurtado para o teste), voltar ao mexer,
// parar com a aba escondida, nenhum laço de animação com o detalhe fechado; e o trecho de código de TODAS as variantes.
// Relatório: saida/universo/catalogo_relatorio.json. Código de saída 1 se houver erro de página ou item com erro.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '../motor3d/node_modules/playwright-core/index.mjs';
import { opcoesNavegador } from '../ambiente.mjs';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'); // estudio/
const SAIDA = path.join(RAIZ, 'vetor_vivo/saida/universo');
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.css': 'text/css' };
const A = { humores: 'fofinho,neutro,serio,tenso', familia: 'espaco', item: 'planeta-gasoso-aneis', v: '2', w: '1440', h: '900' };
for (let i = 2; i < process.argv.length; i++) if (process.argv[i].startsWith('--')) A[process.argv[i].slice(2)] = process.argv[i + 1] && !process.argv[i + 1].startsWith('--') ? process.argv[++i] : true;
const FAMILIAS = ['bacterias', 'carros', 'cidades', 'corpo', 'espaco', 'personagens', 'pessoas'];
const espera = (ms) => new Promise((r) => setTimeout(r, ms));

const servidor = http.createServer((req, res) => {
  if (req.url === '/favicon.ico') return res.writeHead(204), res.end();
  const p = path.normalize(path.join(RAIZ, decodeURIComponent(new URL(req.url, 'http://local').pathname)));
  if (!p.startsWith(RAIZ)) return res.writeHead(403), res.end();
  fs.readFile(p, (err, data) => {
    if (err) return res.writeHead(404), res.end('nao encontrado');
    res.writeHead(200, { 'Content-Type': TIPOS[path.extname(p)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    res.end(data);
  });
});
await new Promise((r) => servidor.listen(0, '127.0.0.1', r));
const BASE = `http://127.0.0.1:${servidor.address().port}/vetor_vivo/catalogo.html`;
fs.mkdirSync(SAIDA, { recursive: true });

const navegador = await chromium.launch(opcoesNavegador());
const pagina = await navegador.newPage({ viewport: { width: Number(A.w), height: Number(A.h) } });
let errosPagina = [];
pagina.on('console', (m) => { if (m.type() === 'error') errosPagina.push('[console] ' + m.text()); });
pagina.on('pageerror', (e) => errosPagina.push('[pagina] ' + e.message));
const relatorio = { quando: new Date().toISOString(), viewport: [Number(A.w), Number(A.h)], captura: { familia: A.familia, item: A.item, v: Number(A.v) }, humores: {} };
let falhou = false;
const esperarPronto = () => pagina.waitForFunction(() => window.__catalogo && (window.__catalogo.pronto || window.__catalogo.erroFatal), null, { timeout: 240000 });
const esperarFamilia = (id) => pagina.waitForFunction((f) => { const s = window.__catalogo.familia(f); return s && s.pronta; }, id, { timeout: 600000 });
const esperarDetalhe = (item, v) => pagina.waitForFunction(([i, vv]) => { const d = window.__catalogo.detalhe(); return d.aberto && d.pronto && d.item === i && d.v === vv; }, [item, v], { timeout: 120000 });
const esperarFila = () => pagina.waitForFunction(() => !window.__catalogo.ocupado(), null, { timeout: 240000 });

const humores = String(A.humores).split(',');
let anterior = null;
for (let i = 0; i < humores.length; i++) {
  const humor = humores[i];
  errosPagina = [];
  const r = { humor };
  console.log(`\n== ${humor} ==`);
  if (i === 0) await pagina.goto(`${BASE}?humor=${humor}`);
  else await Promise.all([pagina.waitForNavigation({ timeout: 60000 }), pagina.click(`.humor[data-humor="${humor}"]`)]);
  await esperarPronto();
  const fatal = await pagina.evaluate(() => window.__catalogo.erroFatal || null);
  if (fatal) { console.log('ERRO FATAL\n' + fatal); falhou = true; r.erroFatal = fatal; relatorio.humores[humor] = r; continue; }
  r.prontoMs = await pagina.evaluate(() => window.__catalogo.tProntoMs);
  r.url = pagina.url().replace(/^.*\?/, '?');
  const d0 = await pagina.evaluate(() => window.__catalogo.detalhe());
  if (anterior) {
    const q = new URL(pagina.url()).searchParams;
    r.manteveEstado = q.get('humor') === humor && q.get('familia') === anterior.familia && q.get('item') === anterior.item && q.get('v') === String(anterior.v) && d0.aberto && d0.item === anterior.item && d0.v === anterior.v;
    console.log(`  troca de humor pelo seletor: ${r.manteveEstado ? 'manteve' : 'NÃO manteve'} família, item e variante (${r.url})`);
    if (!r.manteveEstado) falhou = true;
  }
  console.log(`  pronta em ${r.prontoMs} ms (desde o início da navegação; ${d0.aberto ? 'grade + detalhe montado' : 'grade com todas as miniaturas'})`);

  // varre as 7 famílias pela lateral
  if (!A['sem-varredura']) {
    await pagina.evaluate(() => { const b = document.getElementById('det-fechar'); if (b && !document.getElementById('detalhe').hidden) b.click(); });
    r.familias = {};
    const dirFamilias = A['capturas-familias'] && i === 0 ? path.resolve(String(A['capturas-familias'])) : null; // grade inteira de cada família (para olhar)
    if (dirFamilias) { fs.mkdirSync(dirFamilias, { recursive: true }); await pagina.setViewportSize({ width: Number(A.w), height: 2400 }); }
    const t0 = Date.now();
    for (const f of FAMILIAS) {
      const ti = Date.now();
      await pagina.click(`.familia[data-familia="${f}"]`);
      await esperarFamilia(f);
      const s = await pagina.evaluate((id) => window.__catalogo.familia(id), f);
      s.msClique = Date.now() - ti;
      if (dirFamilias) await pagina.screenshot({ path: path.join(dirFamilias, `grade_${f}.png`) });
      r.familias[f] = s;
      console.log(`  ${f.padEnd(12)} ${String(s.ok).padStart(2)}/${s.itens} ok  erros ${s.erros.length}  vazias ${s.vazias.length}  ${s.msClique} ms${s.erros.length ? '\n      ' + s.erros.join('\n      ') : ''}${s.vazias.length ? '\n      vazias: ' + s.vazias.join(', ') : ''}`);
    }
    if (dirFamilias) await pagina.setViewportSize({ width: Number(A.w), height: Number(A.h) });
    const fs_ = Object.values(r.familias);
    r.itens = fs_.reduce((a, s) => a + s.itens, 0);
    r.ok = fs_.reduce((a, s) => a + s.ok, 0);
    r.erros = fs_.flatMap((s) => s.erros);
    r.vazias = fs_.flatMap((s) => s.vazias);
    r.msVarredura = Date.now() - t0;
    r.memoria = await pagina.evaluate(() => window.__catalogo.memoria());
    console.log(`  total: ${r.ok}/${r.itens} renderizaram, ${r.erros.length} erro(s), ${r.vazias.length} vazia(s), ${(r.msVarredura / 1000).toFixed(1)} s; GPU: ${r.memoria.geometries} geometrias e ${r.memoria.textures} texturas vivas, ${r.memoria.programas} programas`);
    if (r.erros.length) falhou = true;
  }

  // família e item das capturas
  await pagina.evaluate(() => { const b = document.getElementById('det-fechar'); if (b && !document.getElementById('detalhe').hidden) b.click(); });
  await pagina.click(`.familia[data-familia="${A.familia}"]`);
  await esperarFamilia(A.familia);
  await pagina.mouse.move(5, Number(A.h) - 5);
  await espera(150);
  await pagina.screenshot({ path: path.join(SAIDA, `catalogo_${humor}.png`) });
  await pagina.click(`.cartao[data-item="${A.item}"]`);
  await esperarDetalhe(A.item, 0);
  const v = Number(A.v);
  if (v > 0) { await pagina.click(`.variante[data-vi="${v}"]`); await esperarDetalhe(A.item, v); }
  await esperarFila(); // miniaturas das variantes
  await pagina.mouse.move(700, 300);
  await espera(1000);
  const q0 = await pagina.evaluate(() => window.__catalogo.quadros()), tq0 = Date.now();
  await espera(4000);
  const q1 = await pagina.evaluate(() => window.__catalogo.quadros()), tq1 = Date.now();
  r.qpsDetalhe = Math.round(((q1 - q0) * 1000 * 10) / (tq1 - tq0)) / 10;
  r.detalheAnimando = await pagina.evaluate(() => window.__catalogo.detalhe());
  console.log(`  detalhe ${A.item} v${v}: ${r.qpsDetalhe} qps animando; canvas ${r.detalheAnimando.canvas.join('x')} px para ${r.detalheAnimando.css.join('x')} css (${r.detalheAnimando.modo})`);
  await pagina.screenshot({ path: path.join(SAIDA, `catalogo_${humor}_detalhe.png`) });
  anterior = { familia: A.familia, item: A.item, v };

  if (i === 0) {
    const L = {};
    // 1) parar sem mexer o mouse (prazo de 20 s encurtado para 1,5 s só no teste) e voltar ao mexer
    await pagina.evaluate(() => window.__catalogo.definirOcioso(1500));
    await espera(2300);
    const a = await pagina.evaluate(() => ({ d: window.__catalogo.detalhe(), q: window.__catalogo.quadros() }));
    await espera(1000);
    const b = await pagina.evaluate(() => window.__catalogo.quadros());
    L.ocioso = { parou: !a.d.rodando && a.d.motivo === 'ocioso', quadrosDepoisDeParar: b - a.q, resolucaoParado: a.d.canvas, modo: a.d.modo };
    await pagina.mouse.move(720, 320);
    await pagina.mouse.move(740, 330);
    await espera(600);
    L.ocioso.voltouAoMexer = await pagina.evaluate(() => window.__catalogo.detalhe().rodando);
    await pagina.evaluate(() => window.__catalogo.definirOcioso(20000));
    // 2) aba escondida
    await pagina.evaluate(() => {
      Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
      Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' });
      document.dispatchEvent(new Event('visibilitychange'));
    });
    const c0 = await pagina.evaluate(() => window.__catalogo.quadros());
    await espera(1200);
    const c = await pagina.evaluate(() => ({ d: window.__catalogo.detalhe(), q: window.__catalogo.quadros() }));
    L.abaEscondida = { parou: !c.d.rodando && c.d.motivo === 'oculta', quadrosEscondida: c.q - c0 };
    await pagina.evaluate(() => { delete document.hidden; delete document.visibilityState; document.dispatchEvent(new Event('visibilitychange')); });
    await espera(500);
    L.abaEscondida.voltou = await pagina.evaluate(() => window.__catalogo.detalhe().rodando);
    // 3) com o detalhe fechado, nenhum laço de animação (a grade não anima)
    await pagina.evaluate(() => document.getElementById('det-fechar').click());
    L.semDetalhe = await pagina.evaluate(async () => {
      let n = 0;
      const orig = window.requestAnimationFrame;
      window.requestAnimationFrame = (f) => { n++; return orig(f); };
      const q = window.__catalogo.quadros();
      await new Promise((r) => setTimeout(r, 2000));
      window.requestAnimationFrame = orig;
      return { pedidosDeQuadro: n, quadrosDesenhados: window.__catalogo.quadros() - q };
    });
    // 4) trecho de código de TODAS as variantes de todas as famílias: monta e confere a sintaxe (sem rodar)
    L.trechos = await pagina.evaluate(async () => {
      await window.__catalogo.carregarTodas();
      const AsyncF = Object.getPrototypeOf(async function () {}).constructor;
      const out = { conferidos: 0, falhas: [], sintaxe: [] };
      for (const f of window.__catalogo.familiasCarregadas()) {
        for (const { iid, variantes: nv } of window.__catalogo.indice(f)) {
          for (let vi = 0; vi < nv; vi++) {
            const tr = window.__catalogo.trecho(f, iid, vi);
            out.conferidos++;
            if (tr.falhas.length) out.falhas.push(`${f}/${iid} v${vi}: ${tr.falhas.join(', ')}`);
            const corpo = tr.texto.split('\n').filter((l) => !l.startsWith('import ')).join('\n');
            try { new AsyncF(`FAM_${f.toUpperCase()}`, 'COR', 'PELE', 'CABELO', 'tons', 'raiz', 't', corpo); } catch (e) { out.sintaxe.push(`${f}/${iid} v${vi}: ${e.message}`); }
          }
        }
      }
      return out;
    });
    r.leveza = L;
    console.log(`  leveza: ocioso parou=${L.ocioso.parou} (quadros depois de parar: ${L.ocioso.quadrosDepoisDeParar}, canvas parado ${L.ocioso.resolucaoParado.join('x')} ${L.ocioso.modo}), voltou ao mexer=${L.ocioso.voltouAoMexer}`);
    console.log(`          aba escondida parou=${L.abaEscondida.parou} (quadros escondida: ${L.abaEscondida.quadrosEscondida}), voltou=${L.abaEscondida.voltou}`);
    console.log(`          detalhe fechado: ${L.semDetalhe.pedidosDeQuadro} pedidos de quadro e ${L.semDetalhe.quadrosDesenhados} quadros em 2 s`);
    console.log(`  trechos de código: ${L.trechos.conferidos} variantes, ${L.trechos.falhas.length} com valor que não vira texto, ${L.trechos.sintaxe.length} com erro de sintaxe`);
    for (const x of [...L.trechos.falhas, ...L.trechos.sintaxe].slice(0, 20)) console.log('      ' + x);
    if (!L.ocioso.parou || !L.ocioso.voltouAoMexer || !L.abaEscondida.parou || !L.abaEscondida.voltou || L.semDetalhe.pedidosDeQuadro > 0 || L.trechos.sintaxe.length) falhou = true;
    // deixa o detalhe aberto de novo para a troca de humor levar família, item e variante
    await pagina.click(`.cartao[data-item="${A.item}"]`);
    await esperarDetalhe(A.item, 0);
    if (v > 0) { await pagina.click(`.variante[data-vi="${v}"]`); await esperarDetalhe(A.item, v); }
  }
  r.errosPagina = errosPagina;
  if (errosPagina.length) { falhou = true; console.log('  erros da página:\n    ' + errosPagina.slice(0, 20).join('\n    ')); }
  relatorio.humores[humor] = r;
}
fs.writeFileSync(path.join(SAIDA, 'catalogo_relatorio.json'), JSON.stringify(relatorio, null, 2));
console.log(`\nrelatório: ${path.relative(RAIZ, path.join(SAIDA, 'catalogo_relatorio.json'))}`);
await navegador.close();
servidor.close();
process.exit(falhou ? 1 : 0);
