// FOLHA DE QUADROS: um quadro por plano, no melhor instante dele (a câmera parada e a peça inteira), com a legenda real por cima,
// lado a lado numa imagem só, com o tempo, a fala e o que o plano mostra. É o que a pessoa aprova ANTES de renderizar o vídeo.
//   node estudio/vetor_vivo/ferramentas/folha_quadros.mjs <projeto> [--w 432] [--colunas 6] [--sem-legenda]
// Saída: projetos/<nome>/saida/folha.jpg e os quadros soltos em saida/quadros/<plano>.png. Avisa quadro vazio (só o fundo).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { args, pastaProjeto, lerJson, lerPlano, rel } from './comum.mjs';
import { abrirCena } from '../pagina.mjs';

const s1 = (x) => x.toFixed(1).replace('.', ',');
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export async function folhaDeQuadros(nome, A = {}) {
  const pasta = pastaProjeto(nome);
  const T = lerJson(path.join(pasta, 'tempos.json'), 'rode npm run video -- tempos ' + nome);
  const plano = lerPlano(pasta);
  const def = Object.fromEntries(plano.planos.map((p) => [p.id, p]));
  const W = Number(A.w || 432), H = Math.round((W * 16) / 9);
  const pastaQ = path.join(pasta, 'saida', 'quadros');
  fs.rmSync(pastaQ, { recursive: true, force: true });
  fs.mkdirSync(pastaQ, { recursive: true });
  const p = await abrirCena({ projeto: nome, w: W, h: H, semLegenda: !!A['sem-legenda'], avisos: false });
  const quadros = [];
  try {
    const info = await p.info();
    const mom = info.momentos || {};
    for (const pl of T.planos) {
      const t = mom[pl.id] ?? +(pl.inicio + 0.6 * (pl.fim - pl.inicio)).toFixed(3);
      const h = p.humorEm(info.humores, t);
      if (h !== p.humorAberto) await p.abrir(h);
      await p.desenhar(t);
      // quadro vazio? em cada linha, conta os pixels que fogem da cor mediana da linha (o fundo em degradê muda só de cima para baixo)
      const vazio = await p.pagina.evaluate(() => {
        const c = document.getElementById('c'), w = 54, h = 96, g = document.createElement('canvas'); g.width = w; g.height = h;
        const x = g.getContext('2d'); x.drawImage(c, 0, 0, w, h);
        const d = x.getImageData(0, 0, w, h).data; let fora = 0;
        for (let y = 0; y < h; y++) {
          const lum = []; for (let i = 0; i < w; i++) { const k = (y * w + i) * 4; lum.push(0.3 * d[k] + 0.59 * d[k + 1] + 0.11 * d[k + 2]); }
          const med = [...lum].sort((a, b) => a - b)[w >> 1];
          for (const l of lum) if (Math.abs(l - med) > 14) fora++;
        }
        return fora / (w * h);
      });
      const png = await p.foto();
      fs.writeFileSync(path.join(pastaQ, `${pl.id}.png`), png);
      const leg = await p.pagina.evaluate((tt) => window.__legendaEm(tt), t);
      quadros.push({ pl, t, conteudo: vazio, legenda: leg });
    }
  } catch (e) { await p.fechar(); throw e; }
  // composição: uma página com a grade, fotografada inteira
  const col = Math.max(1, Math.min(Number(A.colunas || 6), quadros.length)), cw = 220, ch = Math.round((cw * 16) / 9);
  const celulas = quadros.map((q) => {
    const d = def[q.pl.id] || {};
    return `<figure><img src="quadros/${q.pl.id}.png" width="${cw}" height="${ch}"><figcaption><b>${esc(q.pl.id)}</b> <span>${s1(q.pl.inicio)}–${s1(q.pl.fim)} s${q.pl.ato ? ' · ' + esc(q.pl.ato) : ''}</span><p class="fala">${esc(q.pl.fala || '(silêncio)')}</p>${d.mostra ? `<p class="mostra">${esc(d.mostra)}</p>` : ''}${q.conteudo < 0.004 ? '<p class="aviso">QUADRO VAZIO</p>' : ''}</figcaption></figure>`;
  }).join('\n');
  const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face { font-family: 'F'; src: url('/vetor_vivo/fontes/Outfit.ttf'); font-weight: 100 900; }
body { margin: 0; background: #0B0A1E; color: #EDEAFF; font-family: 'F', sans-serif; padding: 28px; width: ${Math.max(col * (cw + 18) + 20, 584)}px; }
h1 { font-size: 26px; margin: 0 0 4px; font-weight: 700; } .sub { color: #A9A3D6; font-size: 15px; margin: 0 0 22px; }
.grade { display: grid; grid-template-columns: repeat(${col}, ${cw}px); gap: 22px 18px; }
figure { margin: 0; } img { display: block; border-radius: 6px; }
figcaption { font-size: 13px; line-height: 1.3; margin-top: 7px; } figcaption b { color: #FFD13D; } figcaption span { color: #A9A3D6; }
.fala { margin: 3px 0 0; font-weight: 600; } .mostra { margin: 3px 0 0; color: #A9A3D6; font-size: 12px; } .aviso { margin: 3px 0 0; color: #FF6A5C; font-weight: 700; }
</style></head><body><h1>${esc(T.titulo || nome)}</h1><p class="sub">${T.planos.length} planos · ${s1(T.total)} s · voz ${esc(T.voz.tipo)} · um quadro por plano, no instante em que a câmera está parada</p><div class="grade">${celulas}</div></body></html>`;
  // a página da grade fica em saida/ (o servidor do estúdio a serve, com a fonte e os quadros) e é apagada depois da foto
  const arqHtml = path.join(pasta, 'saida', '_folha.html');
  fs.writeFileSync(arqHtml, html);
  const fl = await p.navegador.newPage({ viewport: { width: Math.max(col * (cw + 18) + 76, 640), height: 200 } });
  await fl.goto(`http://127.0.0.1:${p.servidor.address().port}/vetor_vivo/projetos/${encodeURIComponent(nome)}/saida/_folha.html`, { waitUntil: 'load' });
  await fl.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map((i) => (i.complete ? null : new Promise((ok) => { i.onload = ok; i.onerror = ok; })))); });
  const arq = path.join(pasta, 'saida', 'folha.jpg');
  await fl.screenshot({ path: arq, type: 'jpeg', quality: 88, fullPage: true });
  await p.fechar();
  fs.rmSync(arqHtml, { force: true });
  const vazios = quadros.filter((q) => q.conteudo < 0.004);
  console.log(`folha de quadros: ${rel(arq)} (${quadros.length} planos; quadros soltos em ${rel(pastaQ)}/)`);
  for (const q of quadros) console.log(`  ${q.pl.id} t=${q.t.toFixed(2)}  ${q.conteudo < 0.004 ? 'VAZIO ' : ''}${q.legenda ? `legenda "${q.legenda}"` : '(sem legenda: texto da cena ou silêncio)'}`);
  if (vazios.length) console.log(`AVISO: ${vazios.length} quadro(s) só com o fundo: ${vazios.map((q) => q.pl.id).join(', ')}`);
  return { arq, quadros, vazios: vazios.length };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const A = args();
  try { const r = await folhaDeQuadros(A._[0], A); process.exit(r.vazios ? 2 : 0); } catch (e) { console.error('ERRO: ' + (e.message || e)); process.exit(1); }
}
