import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { createRequire } from 'node:module';
import { chromium } from '../../espaco-em-codigo-main/estudio/motor3d/node_modules/playwright-core/index.mjs';
import { createServer } from '../../projetos/chuva-no-bueiro/servidor-previa.mjs';
import { MODELOS_CINEMATICOS } from './index.mjs';

const out = path.resolve('.cache/colecao-cinematica');
const require = createRequire(import.meta.url);
const chromiumPackage = path.resolve('espaco-em-codigo-main/estudio/ferramentas_locais/node_modules/@sparticuz/chromium/build/index.js');
const chromiumRuntime = path.resolve('espaco-em-codigo-main/estudio/ferramentas_locais/node_modules/@sparticuz/chromium/runtime');
const serverlessChromium = require(chromiumPackage);
const executablePath = await serverlessChromium.executablePath();
const libraryPath = [path.join(chromiumRuntime, 'lib'), chromiumRuntime, process.env.LD_LIBRARY_PATH].filter(Boolean).join(path.delimiter);
await fs.mkdir(out, { recursive: true });
const server = createServer();
await new Promise((resolve, reject) => { server.once('error', reject); server.listen(0, '127.0.0.1', resolve); });
const port = server.address().port;
const browser = await chromium.launch({
  executablePath,
  headless: true,
  args: [...serverlessChromium.args, '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'],
  env: { ...process.env, LD_LIBRARY_PATH: libraryPath },
});
const page = await browser.newPage({ viewport: { width: 1440, height: 1050 }, deviceScaleFactor: 1 });
await page.addInitScript(() => {
  const metrics = { calls: 0, frames: [] };
  window.__colecaoRenderMetrics = metrics;
  for (const context of [window.WebGLRenderingContext, window.WebGL2RenderingContext]) {
    if (!context) continue;
    for (const method of ['drawArrays', 'drawElements', 'drawRangeElements', 'drawArraysInstanced', 'drawElementsInstanced']) {
      const original = context.prototype[method];
      if (typeof original !== 'function') continue;
      context.prototype[method] = function (...args) {
        metrics.calls++;
        return original.apply(this, args);
      };
    }
  }
  const request = window.requestAnimationFrame.bind(window);
  let previousTimestamp = 0;
  window.requestAnimationFrame = (callback) => request((timestamp) => {
    const before = metrics.calls;
    callback(timestamp);
    const draws = metrics.calls - before;
    if (draws > 0) {
      metrics.frames.push({ draws, intervalMs: previousTimestamp ? timestamp - previousTimestamp : 0 });
      if (metrics.frames.length > 600) metrics.frames.shift();
      previousTimestamp = timestamp;
    }
  });
});
page.setDefaultTimeout(60000);
const errors = [];
page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`));
page.on('console', (message) => { if (message.type() === 'error') errors.push(`console: ${message.text()}`); });
page.on('response', (response) => { if (response.status() >= 400) errors.push(`HTTP ${response.status()}: ${response.url()}`); });
const medirRenderizado = async () => {
  await page.evaluate(() => { window.__colecaoRenderMetrics.frames.length = 0; });
  await page.waitForTimeout(1400);
  return page.evaluate(() => {
    const frames = window.__colecaoRenderMetrics.frames;
    const porDesenhos = frames.map((frame) => frame.draws).sort((a, b) => a - b);
    const percentile = (values, p) => values.length ? values[Math.min(values.length - 1, Math.floor((values.length - 1) * p))] : 0;
    return {
      quadrosMedidos: frames.length,
      mediaChamadasDesenho: porDesenhos.length ? porDesenhos.reduce((total, n) => total + n, 0) / porDesenhos.length : 0,
      p95ChamadasDesenho: percentile(porDesenhos, 0.95),
    };
  });
};
try {
  await page.goto(`http://127.0.0.1:${port}/central-modelos/colecao-cinematica/galeria.html`, { waitUntil: 'networkidle' });
  await page.waitForSelector('#grid .item');
  await page.waitForFunction(() => document.querySelector('#name')?.textContent && document.querySelector('#mesh-count')?.textContent.includes('meshes'));
  await page.waitForTimeout(700);
  assert.equal(await page.locator('#grid .item').count(), 50, 'grade deve exibir os 50 modelos');
  assert.equal((await page.locator('#index').textContent()).trim(), '01 / 50');
  assert.match((await page.locator('#mesh-count').textContent()).trim(), /^\d+ meshes$/);
  await page.locator('#viewport').screenshot({ path: path.join(out, 'galeria-desktop.png'), animations: 'disabled' });
  const outlineToggle = page.locator('#outline-toggle');
  assert.equal(await outlineToggle.getAttribute('aria-pressed'), 'true', 'o contorno deve começar ligado');
  await page.locator('.item[data-id="biblioteca-de-bairro"]').click();
  await page.waitForFunction(() => document.querySelector('#name')?.textContent === 'Biblioteca de bairro');
  await page.locator('#viewport').screenshot({ path: path.join(out, 'edificio-biblioteca.png'), animations: 'disabled' });
  await outlineToggle.click();
  assert.equal(await outlineToggle.getAttribute('aria-pressed'), 'false', 'controle deve desligar os contornos');
  const bibliotecaSemContorno = await medirRenderizado();
  await outlineToggle.click();
  assert.equal(await outlineToggle.getAttribute('aria-pressed'), 'true', 'controle deve religar os contornos');
  const bibliotecaComContorno = await medirRenderizado();
  assert(bibliotecaSemContorno.mediaChamadasDesenho > 0, 'medição WebGL não capturou chamadas de desenho');
  assert(bibliotecaComContorno.mediaChamadasDesenho >= bibliotecaSemContorno.mediaChamadasDesenho, 'ligar contorno não pode reduzir o número de desenhos');
  const overheadContorno = bibliotecaComContorno.mediaChamadasDesenho / bibliotecaSemContorno.mediaChamadasDesenho;
  assert(overheadContorno <= 2, `sobrecarga de draw calls do contorno excedeu 2×: ${overheadContorno.toFixed(2)}×`);

  const visualReads = [];
  for (const ficha of MODELOS_CINEMATICOS) {
    await page.locator(`.item[data-id="${ficha.id}"]`).click();
    await page.waitForFunction((name) => document.querySelector('#name')?.textContent === name, ficha.nome);
    const meshText = (await page.locator('#mesh-count').textContent()).trim();
    assert.match(meshText, /^\d+ meshes$/, `contagem ausente no browser para ${ficha.id}`);
    const count = Number(meshText.split(' ')[0]);
    assert(count >= 10, `prévia visual incompleta para ${ficha.id}: ${count} meshes`);
    visualReads.push({ id: ficha.id, meshCount: count });
    if (ficha.familia === 'edificio' || ['onibus-urbano', 'van-de-servico', 'caminhao-coleta-seletiva', 'bicicleta-cargo', 'moto-eletrica'].includes(ficha.id)) {
      await page.locator('#viewport').screenshot({ path: path.join(out, `modelo-${ficha.id}.png`), animations: 'disabled' });
    }
  }
  assert.equal(new Set(visualReads.map((item) => item.id)).size, 50);

  const filter = page.locator('#filters .chip', { hasText: 'Infraestrutura verde' });
  await filter.click();
  assert.equal(await page.locator('#grid .item').count(), 5, 'filtro de categoria deve conter cinco itens');
  await page.locator('#search').fill('infiltração');
  assert.equal(await page.locator('#grid .item').count(), 1, 'busca deve localizar o modelo pela descrição');
  assert.equal((await page.locator('#grid .item strong').textContent()).trim(), 'Bacia de infiltração em corte');
  await page.locator('#search').fill('');
  await page.getByRole('button', { name: /^Todos/ }).click();
  assert.equal(await page.locator('#grid .item').count(), 50);

  await page.locator('#pause').click();
  assert.equal((await page.locator('#pause').textContent()).trim(), 'Retomar animação');
  assert.equal(await page.locator('#pause').getAttribute('aria-pressed'), 'true');
  await page.locator('#pause').click();
  await page.locator('#reset').click();

  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(250);
  const mobileLayout = await page.evaluate(() => ({
    viewportWidth: innerWidth,
    bodyWidth: document.body.scrollWidth,
    canvasWidth: document.querySelector('#scene').clientWidth,
    gridColumns: getComputedStyle(document.querySelector('#grid')).gridTemplateColumns,
  }));
  assert(mobileLayout.bodyWidth <= mobileLayout.viewportWidth + 1, `layout móvel transborda: ${JSON.stringify(mobileLayout)}`);
  assert(mobileLayout.canvasWidth > 0, 'canvas não se adapta ao viewport móvel');
  await page.screenshot({ path: path.join(out, 'galeria-mobile.png'), fullPage: true, animations: 'disabled' });

  assert.deepEqual(errors, [], `erros de navegador ou requisições: ${errors.join(' | ')}`);
  console.log(JSON.stringify({ resultado: 'APROVADO', modelosNavegador: visualReads.length, filtros: 'ok', busca: 'ok', pausarAnimacao: 'ok', alternanciaDeContorno: 'ok', desempenhoWebGL: { modelo: 'biblioteca-de-bairro', semContorno: bibliotecaSemContorno, comContorno: bibliotecaComContorno, overheadDrawCalls: Number(overheadContorno.toFixed(3)), nota: 'Medição em Chromium headless; os intervalos variam conforme o equipamento.' }, layoutMovel: mobileLayout, capturas: ['.cache/colecao-cinematica/galeria-desktop.png', '.cache/colecao-cinematica/galeria-mobile.png', '.cache/colecao-cinematica/modelo-escola-comunitaria.png', '.cache/colecao-cinematica/modelo-biblioteca-de-bairro.png', '.cache/colecao-cinematica/modelo-unidade-de-saude.png', '.cache/colecao-cinematica/modelo-mercado-municipal.png', '.cache/colecao-cinematica/modelo-estacao-elevatoria.png', '.cache/colecao-cinematica/modelo-onibus-urbano.png', '.cache/colecao-cinematica/modelo-van-de-servico.png', '.cache/colecao-cinematica/modelo-caminhao-coleta-seletiva.png', '.cache/colecao-cinematica/modelo-bicicleta-cargo.png', '.cache/colecao-cinematica/modelo-moto-eletrica.png'] }, null, 2));
} finally {
  await browser.close();
  await new Promise((resolve) => server.close(resolve));
}
