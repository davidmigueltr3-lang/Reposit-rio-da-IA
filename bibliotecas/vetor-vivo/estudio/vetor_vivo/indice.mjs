// Gera o INDICE.md dos ativos e VERIFICA o CONTRATO.md por máquina, sem navegador (Three.js roda no Node).
// Uso (de estudio/): node vetor_vivo/indice.mjs
// Confere, por família: o módulo importa; `familia.id` é o nome do arquivo; ids de item em kebab-case; `criar` devolve { raiz };
// `animar` é FUNÇÃO PURA de t (t=0, depois outro t, depois t=0 de novo dá o mesmo estado); ativos que animam declaram `quadros`
// e mudam de fato entre os quadros; no máximo ~600 malhas por item; sem Math.random; sem hex solto fora de tons('...');
// só importa ../kit/*, three e arquivos de apoio da própria família.
// Código de saída 1 se houver ERRO (aviso não reprova).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

// halo() desenha num <canvas>; no Node basta um canvas de mentira (o que importa aqui é a estrutura, não o pixel)
globalThis.document = {
  createElement: () => ({
    width: 0, height: 0,
    getContext: () => ({ createRadialGradient: () => ({ addColorStop() {} }), createLinearGradient: () => ({ addColorStop() {} }), fillRect() {}, set fillStyle(_) {} }),
  }),
};

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const ATIVOS = path.join(AQUI, 'ativos');
const MAX_MALHAS = 800; // o contrato diz cerca de 600; aviso acima de 800
const ids = /^[a-z0-9]+(-[a-z0-9]+)*$/;

const familias = fs.readdirSync(ATIVOS).filter((f) => /^[a-z]+\.js$/.test(f)).sort(); // arquivos de apoio têm "_" no nome
const erros = [], avisos = [];
const linhas = ['# Índice dos ativos', '', `Gerado por \`node vetor_vivo/indice.mjs\`. Cada linha é um item da folha de contato.`, ''];
let totItens = 0, totVar = 0;

function estado(raiz) {
  const partes = [];
  raiz.traverse((o) => {
    partes.push([o.position.x, o.position.y, o.position.z, o.rotation.z, o.scale.x, o.scale.y, o.visible ? 1 : 0].map((v) => Math.round(v * 1e5) / 1e5).join(','));
  });
  return partes.join('|');
}
function malhas(raiz) {
  let n = 0;
  raiz.traverse((o) => { if (o.isMesh) n++; });
  return n;
}

for (const arq of familias) {
  const nome = arq.replace('.js', '');
  const fonte = fs.readFileSync(path.join(ATIVOS, arq), 'utf8');
  const apoio = fs.readdirSync(ATIVOS).filter((f) => f.startsWith(nome + '_') && f.endsWith('.js'));
  const fontes = [fonte, ...apoio.map((f) => fs.readFileSync(path.join(ATIVOS, f), 'utf8'))].join('\n');
  if (/Math\.random/.test(fontes)) erros.push(`${nome}: usa Math.random (use aleatorio(semente))`);
  const soltos = (fontes.match(/(?<!naPaleta\(\s*['"`])#[0-9a-fA-F]{6}\b/g) || []).length; // só naPaleta('#...') vale: tons('#...') sozinho fixa a cor e não segue o humor
  if (soltos > 0) avisos.push(`${nome}: ${soltos} hex fora de naPaleta('...') (regra 1 do contrato: cor escrita direto tem de seguir o humor)`);
  for (const m of fontes.matchAll(/^import .* from ['"]([^'"]+)['"]/gm)) {
    const de = m[1];
    if (!(de === 'three' || de.startsWith('../kit/') || de.startsWith('./' + nome + '_') || de.startsWith('./' + nome + '.'))) erros.push(`${nome}: importa "${de}" (só ../kit/*, three e apoio da própria família)`);
  }

  let fam;
  try {
    fam = (await import(pathToFileURL(path.join(ATIVOS, arq)).href)).familia;
  } catch (e) {
    erros.push(`${nome}: não importa (${e.message})`);
    continue;
  }
  if (!fam || !fam.itens) { erros.push(`${nome}: não exporta "familia" com "itens"`); continue; }
  if (fam.id !== nome) erros.push(`${nome}: familia.id é "${fam.id}", deveria ser "${nome}"`);

  linhas.push(`## ${fam.nome || fam.id}`, '', '| Item | Variantes | Quadros | Malhas | Descrição |', '|---|---|---|---|---|');
  for (const [id, it] of Object.entries(fam.itens)) {
    const rot = `${nome}/${id}`;
    if (!ids.test(id)) erros.push(`${rot}: id fora do padrão kebab-case`);
    if (typeof it.criar !== 'function') { erros.push(`${rot}: sem criar()`); continue; }
    if (!it.descricao) avisos.push(`${rot}: sem descricao`);
    const variantes = it.variantes && it.variantes.length ? it.variantes : [{}];
    const quadros = it.quadros && it.quadros.length ? it.quadros : [0];
    let nMalhas = 0;
    for (const [vi, v] of variantes.entries()) {
      try {
        const o = await it.criar(v);
        if (!o || !o.raiz || !o.raiz.isObject3D) { erros.push(`${rot}[v${vi}]: criar() não devolve { raiz: THREE.Object3D }`); continue; }
        nMalhas = Math.max(nMalhas, malhas(o.raiz));
        if (o.animar) {
          o.animar(0); const e0 = estado(o.raiz);
          o.animar(0.37); const e1 = estado(o.raiz);
          o.animar(0); const e2 = estado(o.raiz);
          if (e0 !== e2) erros.push(`${rot}[v${vi}]: animar não é função pura de t (t=0 antes e depois de t=0.37 difere)`);
          if (e0 === e1) avisos.push(`${rot}[v${vi}]: animar não muda nada entre t=0 e t=0.37`);
          if (!(it.quadros && it.quadros.length > 1)) avisos.push(`${rot}[v${vi}]: anima mas não declara "quadros" (a folha não mostra o movimento)`);
          // movimento SUAVE e SOBREPOSTO (kit/anim.js): amostra 13 instantes e analisa cada nó que se move
          const nos = [];
          o.raiz.traverse((n) => nos.push(n));
          const series = nos.map(() => []);
          // o horizonte acompanha os `quadros` do item (câmera lenta tem período de segundos); no mínimo 1,2 s
          const horizonte = Math.max(1.2, ...(it.quadros && it.quadros.length ? it.quadros : [0]));
          for (let k = 0; k <= 12; k++) { o.animar((k * horizonte) / 12); nos.forEach((n, i) => series[i].push([n.position.x, n.position.y, n.rotation.z, n.scale.x])); }
          o.animar(0);
          let moveis = 0, lineares = 0;
          const picos = [];
          series.forEach((s) => {
            let mexe = false, linear = true, pico = 0, melhor = 0;
            for (let c = 0; c < 4; c++) {
              const v = s.map((p) => p[c]), amp = Math.max(...v) - Math.min(...v);
              if (amp < 1e-3) continue;
              mexe = true;
              let d2 = 0;
              for (let k = 1; k < v.length - 1; k++) d2 = Math.max(d2, Math.abs(v[k + 1] - 2 * v[k] + v[k - 1]));
              if (d2 > 0.04 * amp) linear = false;
              for (let k = 1; k < v.length; k++) { const vel = Math.abs(v[k] - v[k - 1]) / amp; if (vel > melhor) { melhor = vel; pico = k; } }
            }
            if (mexe) { moveis++; if (linear) lineares++; picos.push(pico); }
          });
          if (moveis >= 2 && lineares / moveis > 0.8) avisos.push(`${rot}[v${vi}]: movimento quase linear (${lineares}/${moveis} nós): use ease/chaves/mola de kit/anim.js`);
          if (moveis >= 4 && Math.max(...picos) - Math.min(...picos) <= 1) avisos.push(`${rot}[v${vi}]: as ${moveis} partes que se movem atingem o pico juntas: sem ação sobreposta (use atrasar/cadeia/escalonar)`);
        }
      } catch (e) {
        erros.push(`${rot}[v${vi}]: criar() falhou (${e.message})`);
      }
    }
    const composicao = /^(cena|skyline|bairro|rua|transito|campo|sistema|elenco|multidao|corpo)/.test(id); // composições têm mais malhas que um objeto
    if (nMalhas > (composicao ? 4000 : MAX_MALHAS)) avisos.push(`${rot}: ${nMalhas} malhas (contrato: cerca de 600 por objeto, 4000 por composição)`);
    if (variantes.length < 3 && !/^(elenco|transito|bairro|campo|sistema|galaxia|nebulosa|cena)/.test(id)) avisos.push(`${rot}: só ${variantes.length} variante(s) (contrato: mínimo 3 quando fizer sentido)`);
    totItens++;
    totVar += variantes.length;
    linhas.push(`| \`${id}\` | ${variantes.length} | ${quadros.length > 1 ? quadros.length : '-'} | ${nMalhas} | ${(it.descricao || '').replace(/\|/g, '/').slice(0, 110)} |`);
  }
  linhas.push('');
}

linhas.push('---', '', `**Total:** ${familias.length} família(s), ${totItens} itens, ${totVar} variantes.`, '');
if (erros.length) linhas.push('## Erros do contrato', '', ...erros.map((e) => `- ${e}`), '');
if (avisos.length) linhas.push('## Avisos', '', ...avisos.map((e) => `- ${e}`), '');
fs.writeFileSync(path.join(AQUI, 'INDICE.md'), linhas.join('\n'), 'utf8');
console.log(`${familias.length} família(s), ${totItens} itens, ${totVar} variantes · ${erros.length} erro(s), ${avisos.length} aviso(s)`);
for (const e of erros) console.log('ERRO:  ' + e);
for (const a of avisos) console.log('aviso: ' + a);
process.exit(erros.length ? 1 : 0);
