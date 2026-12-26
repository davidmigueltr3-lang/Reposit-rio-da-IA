// Folha de contato em PNG (Chrome sem janela). Uso: node ferramentas/folha.mjs [--cat natureza] [--ids casa,carro] [--c 260] [--t 1] [--acao andar]
//                                                    [--swiftshader 1] [--saida saida] [--dpr 1]
// Sem GPU (servidor/CI): use --swiftshader 1 e, se preciso, CHROME_PATH=/caminho/do/chrome.
import fs from 'node:fs'; import path from 'node:path';
import { chromium } from 'playwright-core';
import { servir, RAIZ } from './servidor.mjs';
const A = { c: '260', t: '1', saida: 'saida', w: '1400', dpr: '1' };
for (let i = 2; i < process.argv.length; i++) if (process.argv[i].startsWith('--')) A[process.argv[i].slice(2)] = process.argv[++i];
const s = await servir();
const args = ['--no-sandbox', '--ignore-gpu-blocklist'];
if (A.swiftshader) args.push('--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader');
const nav = await chromium.launch({ headless: true, args, executablePath: process.env.CHROME_PATH || undefined });
const pg = await nav.newPage({ viewport: { width: Number(A.w), height: 900 } });
pg.on('console', (m) => ['error', 'warning'].includes(m.type()) && console.log('[pagina]', m.text()));
pg.on('pageerror', (e) => console.log('[pagina-erro]', e.message));
const q = new URLSearchParams({ c: A.c, t: A.t, w: A.w, dpr: A.dpr }); for (const k of ['cat', 'ids', 'acao', 'v']) if (A[k]) q.set(k, A[k]);
await pg.goto(`http://127.0.0.1:${s.address().port}/visualizador.html?${q}`);
await pg.waitForFunction(() => window.__pronto, null, { timeout: 300000 });
const erros = await pg.evaluate(() => window.__erros);
fs.mkdirSync(path.join(RAIZ, A.saida), { recursive: true });
const arq = path.join(RAIZ, A.saida, `folha_${A.cat || (A.ids ? A.ids.replace(/,/g, '_') : 'tudo')}${A.acao ? '_' + A.acao : ''}.png`);
await pg.screenshot({ path: arq, fullPage: true });
console.log(`folha: ${arq}  (${erros} modelo(s) com erro)`);
await nav.close(); s.close(); process.exit(erros ? 1 : 0);
