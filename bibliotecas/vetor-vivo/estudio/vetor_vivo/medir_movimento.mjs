// Mede o MOVIMENTO de um item que anima, sem navegador: amostra animar(t) a 30 quadros por segundo e diz, por camada (filhos diretos
// da raiz com nome) e por nó, o quanto se move, o maior passo por quadro e se há solavanco (variação brusca da aceleração).
// Uso (de estudio/): node vetor_vivo/medir_movimento.mjs --familia _exemplo_v2 --item cena-paralaxe [--variante 0] [--dur 12]
//                    node vetor_vivo/medir_movimento.mjs --familia corpo --todos 1      (uma linha por item e variante que anima)
//                    ... --item coracao --no atrios/i --em 7.9   (série do nó em volta do instante: posição no mundo, escala, se está visível)
// Para cena em camadas imprime também a razão de cada camada em relação ao plano de ação (paralaxe): tem de cair com a profundidade.
//
// Só conta o que se VÊ: quadro em que o nó está escondido (visible falso nele ou num pai), pequeno demais para se ver (menos de 0,3% do
// tamanho do item, uns 3 px num quadro de 1080) ou totalmente transparente fica fora da conta. Assim a gota que volta ao começo do laço já sumida, ou a camada que se atualiza fora do quadro, não vira falso alarme.
// Duas medidas, porque erram de jeitos diferentes:
//   SALTO: num só quadro o nó anda mais de 35% de tudo o que anda, visível nos dois quadros, E esse passo é mais de 3 vezes o passo de um
//          dos quadros vizinhos (começa ou para de uma vez): teleporte, pop, laço que volta aparecendo, tranco de mola. Um movimento rápido
//          mas com curva (5 quadros ou mais com ease) sobe e desce de velocidade aos poucos e não conta.
//   SOLAVANCO: variação da aceleração ÷ amplitude. Vale para movimento lento e contínuo (respirar, derivar, girar): suave fica abaixo
//          de ~0,02. Para ação rápida o número sobe por natureza (uma batida em 5 quadros dá ~0,4), então lá o juiz é o SALTO.
// Posição em coordenadas do MUNDO (o que a câmera vê, já com a escala dos pais); rotação e escala do próprio nó. Mudança pequena demais
// para se ver não conta como salto: menos de 0,5% do tamanho do item, menos de 3% de escala ou menos de 2 graus num quadro.
// O que se mede é a posição/rotação/escala do nó; a imagem final ainda se confere olhando os quadros da folha.
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

globalThis.document = { createElement: () => ({ width: 0, height: 0, getContext: () => ({ createRadialGradient: () => ({ addColorStop() {} }), createLinearGradient: () => ({ addColorStop() {} }), fillRect() {}, set fillStyle(_) {} }) }) };

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const arg = (n, pad) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : pad; };
const familia = arg('familia'), item = arg('item'), vi = Number(arg('variante', 0)), dur = Number(arg('dur', 12)), todos = !!arg('todos'), FPS = 30;
const LIM_SALTO = 0.35, LIM_SOLAVANCO = 0.02;
if (!familia || (!item && !todos)) { console.error('uso: node vetor_vivo/medir_movimento.mjs --familia <f> (--item <id> [--variante n] | --todos 1) [--dur s]'); process.exit(2); }

const lin = ['x', 'y', 'rot', 'esc'];
const THREE = await import('three');
const wp = new THREE.Vector3();
// tamanho do item (maior lado da caixa das peças sólidas em t=0): régua do que é "visível" num salto de posição
function tamanhoDe(raiz) {
  raiz.updateMatrixWorld(true);
  const b = new THREE.Box3(), t = new THREE.Box3();
  raiz.traverse((o) => { if (!o.isMesh || o.isInstancedMesh || o.userData.semEnquadrar) return; if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); t.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld); if (!t.isEmpty() && isFinite(t.min.x)) b.union(t); });
  const s = b.getSize(new THREE.Vector3());
  return Math.max(s.x, s.y, 1e-3);
}
const caminho = (n, raiz) => { const a = []; for (let q = n; q && q !== raiz.parent; q = q.parent) a.unshift(q.name || (q.isInstancedMesh ? 'inst' : q.type)); return a.join('/'); };

// amostra o item e devolve, por nó, a série [x, y, rotZ, escala] e se estava visível em cada quadro
function amostrar(o) {
  const nos = [];
  o.raiz.traverse((n) => nos.push(n));
  const N = Math.round(dur * FPS);
  const serie = nos.map(() => []), vis = nos.map(() => []), escMundo = nos.map(() => []);
  // tamanho próprio de cada nó (meia diagonal da sua caixa em t=0, sem a escala do mundo): com a escala de cada quadro dá o tamanho na tela
  o.animar(0); o.raiz.updateMatrixWorld(true);
  const escDe = (n) => { let e = 1; for (let q = n; q; q = q.parent) e *= Math.min(Math.abs(q.scale.x), Math.abs(q.scale.y)); return e; };
  const base = nos.map((n) => { const b = new THREE.Box3().setFromObject(n); if (b.isEmpty() || !isFinite(b.min.x)) return 0; const e = escDe(n); return e > 1e-6 ? b.getSize(new THREE.Vector3()).length() / 2 / e : 0; });
  const tam = tamanhoDe(o.raiz);
  for (let k = 0; k <= N; k++) {
    o.animar(k / FPS);
    o.raiz.updateMatrixWorld(true);
    nos.forEach((n, i) => {
      n.getWorldPosition(wp);
      serie[i].push([wp.x, wp.y, n.rotation.z, n.scale.x]);
      let v = true, e = 1;
      for (let q = n; q; q = q.parent) { if (!q.visible) v = false; e *= Math.min(Math.abs(q.scale.x), Math.abs(q.scale.y)); }
      if (v && n.material && (n.material.visible === false || (n.material.transparent && n.material.opacity < 0.02))) v = false;
      vis[i].push(v); escMundo[i].push(e);
    });
  }
  o.animar(0);
  // pequeno demais para se ver (menos de 0,3% do tamanho do item) conta como invisível
  // (nó com caixa vazia, como o fundo com semCaixa, cai na regra da escala: menos de 2% da maior escala que teve)
  nos.forEach((_, i) => { const m = Math.max(...escMundo[i]); vis[i] = vis[i].map((v, k) => v && escMundo[i][k] > 0.005 * m && (base[i] > 0 ? base[i] * escMundo[i][k] > 0.003 * tam : escMundo[i][k] > 0.02 * m)); });
  return { nos, serie, vis };
}

// por componente: amplitude (só quadros visíveis), maior passo visível, saltos e solavanco. minPasso: o menor passo que se vê
function analisa(v, vis, minPasso) {
  const vv = v.filter((_, k) => vis[k]);
  if (vv.length < 4) return null;
  const amp = Math.max(...vv) - Math.min(...vv);
  if (amp < 1e-4) return null;
  let passo = 0, salto = null, nSaltos = 0, solavanco = 0, tSol = 0;
  const pa = (k) => (k >= 1 && k < v.length && vis[k] && vis[k - 1] ? Math.abs(v[k] - v[k - 1]) : null); // passo visível do quadro k-1 ao k (null: não dá para medir)
  for (let k = 1; k < v.length; k++) {
    if (!(vis[k] && vis[k - 1])) continue;
    const p = pa(k);
    if (p > passo) passo = p;
    const viz = [pa(k - 1), pa(k + 1)].filter((x) => x !== null); // vizinho fora da amostra ou invisível não entra
    if (viz.length && p > LIM_SALTO * amp && p > minPasso && p > 3 * Math.min(...viz)) { nSaltos++; if (!salto || p > salto.p) salto = { p, t: k / FPS }; }
  }
  for (let k = 2; k < v.length - 1; k++) {
    if (!(vis[k - 2] && vis[k - 1] && vis[k] && vis[k + 1])) continue;
    const j = Math.abs((v[k + 1] - 2 * v[k] + v[k - 1]) - (v[k] - 2 * v[k - 1] + v[k - 2]));
    if (j > solavanco) { solavanco = j; tSol = k / FPS; }
  }
  return { amp, passo, solavanco: solavanco / amp, tSol, nSaltos, salto: salto && { frac: salto.p / amp, t: salto.t } };
}

function medir(o) {
  o.animar(0);
  const tam = tamanhoDe(o.raiz);
  const minimos = [0.005 * tam, 0.005 * tam, (2 * Math.PI) / 180, 0.03]; // x, y (mundo), rotação, escala
  const { nos, serie, vis } = amostrar(o);
  const linhas = [];
  nos.forEach((n, i) => {
    const comps = [0, 1, 2, 3].map((c) => analisa(serie[i].map((p) => p[c]), vis[i], minimos[c]));
    if (comps.every((c) => !c)) return;
    const prof = (() => { let d = 0, p = n; while (p.parent && p !== o.raiz) { d++; p = p.parent; } return d; })();
    linhas.push({ no: n, nome: n.name || n.type, onde: caminho(n, o.raiz), prof, comps });
  });
  const todas = linhas.flatMap((l) => l.comps.map((c, k) => c && { nome: l.nome, onde: l.onde, comp: lin[k], ...c })).filter(Boolean);
  return { nos, linhas, todas };
}

const fam = (await import(pathToFileURL(path.join(AQUI, 'ativos', familia + '.js')).href)).familia;

if (todos) {
  // varredura: uma linha por item e variante que anima
  let nItens = 0, comSalto = 0;
  for (const [id, it] of Object.entries(fam.itens)) {
    const vars = it.variantes && it.variantes.length ? it.variantes : [{}];
    for (let v = 0; v < vars.length; v++) {
      const o = await it.criar(vars[v]);
      if (!o.animar) continue;
      nItens++;
      const { todas } = medir(o);
      const saltos = todas.filter((c) => c.nSaltos > 0).sort((a, b) => b.salto.frac - a.salto.frac);
      const sol = [...todas].sort((a, b) => b.solavanco - a.solavanco)[0];
      if (saltos.length) comSalto++;
      const s = saltos[0];
      console.log(`${(id + ' v' + v).padEnd(30)} ${saltos.length ? `SALTO em ${String(saltos.length).padStart(2)} nó(s)` : 'sem salto'.padEnd(17)}  solavanco máx ${sol ? sol.solavanco.toFixed(3) : '-'}${s ? `  · pior: ${s.onde} ${s.comp} ${Math.round(s.salto.frac * 100)}% num quadro em t=${s.salto.t.toFixed(2)}s` : ''}`);
    }
  }
  console.log(`\n${nItens} itens/variantes animados; ${comSalto} com salto visível (passo > ${LIM_SALTO * 100}% num quadro).`);
  process.exit(comSalto ? 1 : 0);
}

const it = fam.itens[item];
if (!it) { console.error(`item "${item}" não existe em ${familia}`); process.exit(2); }
const o = await it.criar((it.variantes && it.variantes[vi]) || {});
if (!o.animar) { console.error('o item não tem animar(t)'); process.exit(2); }
if (arg('no')) {
  // depuração: a série de cada nó cujo caminho termina com --no, 6 quadros antes e depois de --em
  const { nos, serie, vis } = amostrar(o), k0 = Math.round(Number(arg('em', 0)) * FPS);
  nos.forEach((n, i) => {
    if (!caminho(n, o.raiz).endsWith(arg('no'))) return;
    console.log(caminho(n, o.raiz));
    for (let k = Math.max(0, k0 - 6); k <= Math.min(serie[i].length - 1, k0 + 6); k++) console.log(`  t=${(k / FPS).toFixed(3)}  x ${serie[i][k][0].toFixed(4)}  y ${serie[i][k][1].toFixed(4)}  rot ${serie[i][k][2].toFixed(4)}  esc ${serie[i][k][3].toFixed(4)}  ${vis[i][k] ? 'visível' : 'invisível'}`);
  });
  process.exit(0);
}
const { nos, linhas, todas } = medir(o);

console.log(`${familia}/${item}[v${vi}] · ${dur} s a ${FPS} qps · ${linhas.length} nós se movem de ${nos.length}`);
const camadas = linhas.filter((l) => l.prof === 1 && l.nome);
if (camadas.length) {
  console.log('\nCamadas (filhos diretos da raiz que se movem):');
  console.log('camada'.padEnd(14) + 'desloc. x'.padStart(11) + 'razão ao plano de ação'.padStart(26) + 'maior passo/quadro'.padStart(22) + 'solavanco'.padStart(11));
  const ref = camadas.find((l) => /perto|acao|ação/.test(l.nome)) || camadas[0];
  const rx = ref.comps[0] ? ref.comps[0].amp : 1;
  for (const l of camadas) {
    const c = l.comps[0];
    console.log(l.nome.padEnd(14) + (c ? c.amp.toFixed(3) : '-').padStart(11) + (c ? (c.amp / rx).toFixed(2) + '×' : '-').padStart(26) + (c ? c.passo.toFixed(4) : '-').padStart(22) + (c ? c.solavanco.toFixed(3) : '-').padStart(11));
  }
}
const saltos = todas.filter((c) => c.nSaltos > 0).sort((a, b) => b.salto.frac - a.salto.frac).slice(0, 8);
console.log(`\nSaltos visíveis (passo maior que ${LIM_SALTO * 100}% da amplitude num quadro): ${saltos.length ? '' : 'nenhum'}`);
for (const s of saltos) console.log(`  ${s.comp.padEnd(4)} ${Math.round(s.salto.frac * 100)}% em t=${s.salto.t.toFixed(2)}s (${s.nSaltos}x)  ${s.onde}`);
const pior = [...todas].sort((a, b) => b.solavanco - a.solavanco).slice(0, 5);
console.log(`\nMaiores solavancos (variação da aceleração ÷ amplitude; movimento lento suave fica abaixo de ~${LIM_SOLAVANCO}):`);
for (const p of pior) console.log(`  ${p.nome.padEnd(16)} ${p.comp.padEnd(4)} ${p.solavanco.toFixed(4)} em t=${p.tSol.toFixed(2)}s  (passo máx ${p.passo.toFixed(4)})`);
