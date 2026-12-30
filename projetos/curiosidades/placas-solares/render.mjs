import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import { DURACAO_AUDIO } from './sequencia.mjs';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const WORK = path.join(ROOT, '.cache');
const FPS = 12; // amostragem de render; o encoder interpola movimento para o arquivo final de 24 fps.
const OUTPUT_FPS = 24;
const OUTPUT_TAIL_FRAMES = 3; // compensa a latência de flush do minterpolate sem cortar a narração.
const OUTPUT_TAIL_SECONDS = OUTPUT_TAIL_FRAMES / OUTPUT_FPS;
// Renderiza em 720×1280 para tornar o WebGL por software viável; o H.264 final é ampliado com Lanczos para 1080×1920.
const WIDTH = 720;
const HEIGHT = 1280;
const TOTAL_FRAMES = Math.ceil(DURACAO_AUDIO * FPS);
const OUTPUT_DURATION = TOTAL_FRAMES / FPS;
const FRAME_LIMIT = Math.min(TOTAL_FRAMES, Number(process.env.SOLAR_RENDER_FRAMES || TOTAL_FRAMES));
const AUDIO = path.join(ROOT, 'placas solares roteiro.mp3');
const VIDEO_ONLY = path.join(WORK, 'solar-on-grid-mudo.mp4');
const OUTPUT = path.join(ROOT, 'placas-solares-on-grid-final-1080x1920-24fps.mp4');
const SMOKE_OUTPUT = path.join(WORK, `solar-render-smoke-${FRAME_LIMIT}-frames.mp4`);
const FFMPEG = process.env.FFMPEG_PATH || 'ffmpeg';
const CHROME = process.env.CHROME_PATH || chromium.executablePath();

if (!fs.existsSync(AUDIO)) throw new Error(`Narração original não encontrada: ${AUDIO}`);
if (!fs.existsSync(CHROME)) throw new Error(`Chromium não encontrado: ${CHROME}. Defina CHROME_PATH.`);
fs.mkdirSync(WORK, { recursive: true });

function waitChild(child, label, stderrText) {
  return new Promise((resolve, reject) => {
    child.once('error', reject);
    child.once('close', (code, signal) => {
      if (code === 0) resolve();
      else reject(new Error(`${label} encerrou com código ${code ?? signal}: ${stderrText()}`));
    });
  });
}
function startLocalServer() {
  const child = spawn(process.execPath, [path.join(ROOT, 'server.mjs')], {
    cwd: ROOT, env: { ...process.env, PORT: '0' }, stdio: ['ignore', 'pipe', 'pipe'],
  });
  let stderr = '';
  child.stderr.on('data', (b) => { stderr += b.toString(); if (process.env.DEBUG_RENDER) process.stderr.write(b); });
  const port = new Promise((resolve, reject) => {
    let stdout = '';
    const timeout = setTimeout(() => reject(new Error(`Servidor solar não iniciou: ${stderr}`)), 15000);
    child.stdout.on('data', (b) => {
      stdout += b.toString();
      const match = stdout.match(/Solar 3D storyboard on 0\.0\.0\.0:(\d+)/);
      if (match) { clearTimeout(timeout); resolve(Number(match[1])); }
      if (process.env.DEBUG_RENDER) process.stdout.write(b);
    });
    child.once('error', (error) => { clearTimeout(timeout); reject(error); });
    child.once('exit', (code) => { if (!stdout.includes('Solar 3D storyboard on')) { clearTimeout(timeout); reject(new Error(`Servidor terminou antes de escutar (${code}): ${stderr}`)); } });
  });
  return { child, port };
}
function runFfmpeg(args, label) {
  const child = spawn(FFMPEG, args, { cwd: ROOT, stdio: ['pipe', 'ignore', 'pipe'] });
  let err = '';
  child.stderr.on('data', (b) => { err += b.toString(); if (process.env.DEBUG_RENDER) process.stderr.write(b); });
  return { child, done: waitChild(child, label, () => err), errorText: () => err };
}

let browser;
let localServer;
try {
  localServer = startLocalServer();
  const port = await localServer.port;
  const base = `http://127.0.0.1:${port}`;
  browser = await chromium.launch({
    executablePath: CHROME,
    headless: true,
    args: ['--no-sandbox', '--disable-dev-shm-usage', '--use-angle=gl', '--enable-gpu', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'],
  });
  const page = await browser.newPage({ viewport: { width: WIDTH, height: HEIGHT }, deviceScaleFactor: 1 });
  page.setDefaultTimeout(120000);
  const pageErrors = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') pageErrors.push(message.text()); });
  await page.goto(`${base}/index.html?render=1&quality=high`, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => window.__solarProof?.scenes === 19);
  await page.waitForFunction(() => document.querySelector('#voice')?.readyState >= 1);

  const encodeArgs = [
    '-hide_banner', '-loglevel', 'error', '-y',
    '-f', 'image2pipe', '-framerate', String(FPS), '-vcodec', 'mjpeg', '-i', 'pipe:0',
    '-an', '-vf', `minterpolate=fps=${OUTPUT_FPS}:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1,scale=1080:1920:flags=lanczos,tpad=stop_mode=clone:stop_duration=${OUTPUT_TAIL_SECONDS}`,
    '-c:v', 'libx264', '-preset', 'fast', '-crf', '18', '-profile:v', 'high', '-pix_fmt', 'yuv420p',
    '-r', String(OUTPUT_FPS), '-g', String(OUTPUT_FPS * 2), '-threads', '2', '-video_track_timescale', String(OUTPUT_FPS * 1000), '-movflags', '+faststart', VIDEO_ONLY,
  ];
  const encoder = runFfmpeg(encodeArgs, 'codificação de vídeo sem áudio');
  console.log(`Render solar: ${WIDTH}x${HEIGHT} · ${FPS} fps · ${FRAME_LIMIT}/${TOTAL_FRAMES} quadros${FRAME_LIMIT < TOTAL_FRAMES ? ' (teste parcial)' : ''} · ${DURACAO_AUDIO.toFixed(3)} s.`);
  for (let i = 0; i < FRAME_LIMIT; i++) {
    const seconds = Math.min(i / FPS, DURACAO_AUDIO - .001);
    await page.evaluate((t) => window.renderSolarFrame(t), seconds);
    const jpeg = await page.screenshot({ type: 'jpeg', quality: 91 });
    if (!encoder.child.stdin.write(jpeg)) await once(encoder.child.stdin, 'drain');
    if (i === 0 || (i + 1) % 96 === 0 || i === FRAME_LIMIT - 1) {
      console.log(`Quadro ${i + 1}/${FRAME_LIMIT} (${Math.round((i + 1) * 100 / FRAME_LIMIT)}% do lote)`);
    }
    if (pageErrors.length) throw new Error(`Erro do navegador: ${pageErrors.join(' | ')}`);
  }
  encoder.child.stdin.end();
  await encoder.done;
  await browser.close(); browser = null;

  if (FRAME_LIMIT < TOTAL_FRAMES) {
    fs.rmSync(SMOKE_OUTPUT, { force: true }); fs.renameSync(VIDEO_ONLY, SMOKE_OUTPUT);
    console.log(`Teste parcial sem áudio: ${SMOKE_OUTPUT} (${(fs.statSync(SMOKE_OUTPUT).size / 1e6).toFixed(1)} MB).`);
  } else {
    const mux = runFfmpeg([
      '-hide_banner', '-loglevel', 'error', '-y', '-i', VIDEO_ONLY, '-i', AUDIO,
      '-map', '0:v:0', '-map', '1:a:0', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-ar', '44100',
      '-t', String(OUTPUT_DURATION), '-movflags', '+faststart',
      '-metadata', 'title=Por dentro das placas solares',
      '-metadata', 'comment=Vídeo vertical 3D sincronizado à narração original, sem edição do áudio-fonte',
      OUTPUT,
    ], 'mux da narração original');
    await mux.done;
    fs.rmSync(VIDEO_ONLY, { force: true });
    console.log(`Vídeo concluído: ${OUTPUT} (${(fs.statSync(OUTPUT).size / 1e6).toFixed(1)} MB).`);
  }
} finally {
  if (browser) await browser.close().catch(() => {});
  if (localServer?.child && !localServer.child.killed) localServer.child.kill('SIGTERM');
}
