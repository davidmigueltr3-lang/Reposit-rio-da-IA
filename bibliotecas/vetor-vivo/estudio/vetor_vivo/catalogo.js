// Catálogo navegável da biblioteca "vetor vivo" (catalogo.html): famílias na lateral, busca por nome e descrição, grade de
// miniaturas PARADAS e o detalhe da peça ANIMADO, com variantes, descrição e o trecho de código para usar a peça numa cena.
//
// O humor (paleta) é aplicado por catalogo.html ANTES deste módulo e dos ativos serem importados. Trocar de humor recarrega a
// página com ?humor=, mantendo família, item e variante na URL.
//
// Leve na máquina (regra da casa):
//  - UM renderizador WebGL, fora da tela, desenha tudo (miniaturas e detalhe) numa região do próprio canvas e o quadro é
//    copiado para canvases 2D. Nada de um contexto WebGL por cartão.
//  - Miniaturas: uma por item, renderizadas uma vez (ficam guardadas), família por família, sob demanda, numa fila que
//    devolve a vez para a página entre uma e outra. A grade nunca anima.
//  - Só o canvas do detalhe anima: no máximo 30 quadros por segundo, resolução baixa enquanto anima e cheia quando para.
//    Para quando a aba some (visibilitychange) e depois de 20 s sem mexer o mouse (volta ao mexer).
//
// O enquadramento segue a folha (folha.js): caixa do ativo (união das caixas nos `quadros`, sem o que é semEnquadrar e
// sem malha instanciada) ou o `enquadrar` fixo do item, com 12% de margem; o fundo é o degradê de FUNDO pedido pelo item.
import * as THREE from 'three';
import { FUNDO, BASE, COR, PELE, CABELO, mistura } from './kit/cor.js';
import { HUMORES } from './kit/humor.js';
import { soCamadas, nomesDasCamadas, CAMADAS } from './kit/camadas.js';

export const FAMILIAS = [
  { id: 'bacterias', nome: 'Bactérias' },
  { id: 'carros', nome: 'Carros' },
  { id: 'cidades', nome: 'Cidades' },
  { id: 'corpo', nome: 'Corpo humano' },
  { id: 'espaco', nome: 'Espaço' },
  { id: 'personagens', nome: 'Personagens' },
  { id: 'pessoas', nome: 'Pessoas' },
  { id: 'ambientes', nome: 'Ambientes' },
  { id: 'robo', nome: 'Robô militar' },
];
const ROTULO_HUMOR = { fofinho: 'Fofinho', neutro: 'Neutro', serio: 'Sério', tenso: 'Tenso' };
const MINI = { w: 384, h: 240 };     // miniatura da grade, em pixels (16:10)
const MINI_VAR = { w: 192, h: 120 }; // miniatura de cada variante no detalhe
const QPS = 30, INTERVALO = 1000 / QPS;
const MIN_COBERTURA = 0.002;         // como a folha: menos que isso de pixels diferentes do fundo = célula vazia

// ---------------------------------------------------------------- estado
const estado = { humor: 'fofinho', familia: null, busca: '', sessao: 0, modulos: new Map(), fams: new Map(), errosModulo: new Map(), lista: [] };
const det = { aberto: false, famId: null, iid: null, item: null, vi: 0, obj: null, cena: null, cam: null, caixa: null, aspecto: 1, css: { w: 0, h: 0 }, token: 0, pronto: false, erro: null, modo: null, camadas: null, camadasItem: [] }; // camadas: null = a peça inteira
const anim = { rodando: false, raf: 0, ultimo: 0, t: 0, desenhados: 0, pausado: false, motivo: 'fechado', ultimoMovimento: performance.now(), ociosoMs: 20000, marcas: [] };
const RESULTADOS = new Map(); // "familia/item" -> resultado da miniatura da grade (variante 0)
const STATS = { familias: {}, importar: {}, erros: [] };
const $ = (id) => document.getElementById(id);
let el = null; // elementos da página (preenchido em iniciar)

// ---------------------------------------------------------------- textos
const ACENTOS = {
  coracao: 'coração', pulmoes: 'pulmões', cerebro: 'cérebro', onibus: 'ônibus', caminhao: 'caminhão', policia: 'polícia', ambulancia: 'ambulância',
  celula: 'célula', vibriao: 'vibrião', divisao: 'divisão', binaria: 'binária', colonia: 'colônia', virus: 'vírus', globulo: 'glóbulo',
  microscopio: 'microscópio', predios: 'prédios', radio: 'rádio', metro: 'metrô', subterraneo: 'subterrâneo', mobiliario: 'mobiliário',
  mao: 'mão', circulatorio: 'circulatório', galaxia: 'galáxia', estacao: 'estação', satelite: 'satélite', orbitas: 'órbitas',
  criancas: 'crianças', ocupacoes: 'ocupações', multidao: 'multidão', transito: 'trânsito', taxi: 'táxi', suv: 'SUV', vo: 'Vô', ze: 'Zé',
  dra: 'Dra.', lia: 'Lia', nico: 'Nico', bia: 'Bia', tico: 'Tico', bruno: 'Bruno', espaco: 'espaço', aneis: 'anéis', orgaos: 'órgãos', arvores: 'árvores',
};
// variante da CAPA do cartão quando a primeira não mostra a peça (a lua nova é quase invisível); clicar abre nessa variante
const CAPA = { 'espaco/lua-fases': 4 };
const capaDe = (famId, iid, item) => Math.min(variantesDe(item).length - 1, CAPA[`${famId}/${iid}`] || 0);
export function nomeBonito(id) {
  const s = id.split('-').map((p) => ACENTOS[p] || p).join(' ');
  return s.charAt(0).toUpperCase() + s.slice(1);
}
const normalizar = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const mensagem = (e) => (e && e.message ? e.message : String(e));
const numero = (n) => String(n).replace('.', ',');
const variantesDe = (item) => (item.variantes && item.variantes.length ? item.variantes : [{}]);
const quadrosDe = (item) => (item.quadros && item.quadros.length ? item.quadros : [0]);
const celulaDe = (item) => item.celula || [280, 280];
const respiro = () => new Promise((r) => setTimeout(r, 0));

// rótulo curto de uma variante, tirado dos próprios valores ({ cor: 'magenta', teto: 'grafite' } -> "magenta · grafite")
function partesDe(v, partes) {
  for (const [k, x] of Object.entries(v || {})) {
    if (k === 'semente') continue;
    if (typeof x === 'string') partes.push(x);
    else if (typeof x === 'boolean') { if (x) partes.push(k); }
    else if (typeof x === 'number') partes.push(`${k} ${numero(+x.toFixed(3))}`);
    else if (x && typeof x === 'object' && !Array.isArray(x)) { const t = nomeDoTom(x); if (t) partes.push(t.nome); else partesDe(x, partes); }
  }
  return partes;
}
export function rotuloVariante(v, i) {
  const partes = partesDe(v, []);
  if (!partes.length) return v && v.semente != null ? `semente ${v.semente}` : i === 0 ? 'padrão' : `variante ${i + 1}`;
  return partes.join(' · ');
}

// ---------------------------------------------------------------- trecho de código (do jeito do CONTRATO.md: familia.itens[id].criar(opcoes) -> { raiz, animar })
function nomeDoTom(v) {
  if (!v || typeof v !== 'object' || typeof v.base !== 'string' || !('luz' in v) || !('sombra' in v)) return null;
  for (const [grupo, tabela] of [['COR', COR], ['PELE', PELE], ['CABELO', CABELO]]) {
    for (const [k, t] of Object.entries(tabela)) if (t === v || (t && t.base === v.base)) return { grupo, nome: k, expr: `${grupo}.${k}` };
  }
  return { grupo: 'tons', nome: v.base, expr: `tons('${v.base}')` };
}
const LARGURA_CODIGO = 68; // colunas: o que passa disso vira uma chave por linha
function literal(v, uso, recuo = '', largura = LARGURA_CODIGO - recuo.length) {
  if (v === null) return 'null';
  if (v === undefined) return 'undefined';
  if (typeof v === 'string') return `'${v.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
  if (typeof v === 'number') return Number.isFinite(v) ? String(+v.toFixed(6)) : 'null';
  if (typeof v === 'boolean') return String(v);
  if (typeof v === 'function') { uso.falhas.push('função'); return 'null /* função: veja o arquivo do ativo */'; }
  const tom = nomeDoTom(v);
  if (tom) { uso.kit.add(tom.grupo); return tom.expr; }
  const dentro = recuo + '  ';
  if (Array.isArray(v)) {
    const um = `[${v.map((x) => literal(x, uso, recuo)).join(', ')}]`;
    if (um.length <= largura && !um.includes('\n')) return um;
    return `[\n${v.map((x) => dentro + literal(x, uso, dentro)).join(',\n')},\n${recuo}]`;
  }
  if (typeof v === 'object') {
    if (Object.getPrototypeOf(v) !== Object.prototype) { uso.falhas.push(v.constructor ? v.constructor.name : 'objeto'); return 'null /* objeto: veja o arquivo do ativo */'; }
    const ent = Object.entries(v);
    if (!ent.length) return '{}';
    const chave = (k) => (/^[A-Za-z_$][\w$]*$/.test(k) ? k : `'${k}'`);
    const um = `{ ${ent.map(([k, x]) => `${chave(k)}: ${literal(x, uso, recuo)}`).join(', ')} }`;
    if (um.length <= largura && !um.includes('\n')) return um;
    return `{\n${ent.map(([k, x]) => `${dentro}${chave(k)}: ${literal(x, uso, dentro, LARGURA_CODIGO - dentro.length - chave(k).length - 2)}`).join(',\n')},\n${recuo}}`;
  }
  uso.falhas.push(typeof v);
  return 'null';
}
export function trechoDeCodigo(famId, iid, variante, { anima = true, humor = 'fofinho', camadas = null } = {}) {
  const F = 'FAM_' + famId.toUpperCase();
  let v = iid.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase());
  if (!/^[A-Za-z_$]/.test(v)) v = '_' + v;
  const uso = { kit: new Set(), falhas: [] };
  const chamada = `const ${v} = await ${F}.itens['${iid}'].criar(`;
  const opcoes = literal(variante || {}, uso, '', LARGURA_CODIGO - chamada.length - 2);
  const de = (arq) => `from ${"'"}${arq}${"'"};`; // o texto do import que a pessoa copia (montado aqui, não é um import deste arquivo)
  const imports = [`import { familia as ${F} } ${de(`../ativos/${famId}.js`)}`];
  const kit = ['COR', 'PELE', 'CABELO', 'tons'].filter((k) => uso.kit.has(k));
  if (kit.length) imports.push(`import { ${kit.join(', ')} } ${de('../kit/cor.js')}`);
  if (camadas) imports.push(`import { soCamadas } ${de('../kit/camadas.js')}`);
  const texto = [
    ...imports,
    '',
    '// em criarCena() da cena (cenas/<nome>.js):',
    `${chamada}${opcoes});`,
    ...(camadas ? [`soCamadas(${v}, [${camadas.map((c) => `'${c}'`).join(', ')}]); // leva só estas camadas (o resto do cenário fica de fora)`] : []),
    '// x e y em metros; z = ordem de desenho (Z em kit/forma.js)',
    `${v}.raiz.position.set(0, 0, 0);`,
    'raiz.add(' + v + '.raiz);',
    '',
    anima ? '// em animar(t) da cena (função pura de t, em segundos):' : '// esta peça não anima (não tem animar)',
    ...(anima ? [`${v}.animar(t);`] : []),
    '',
    `// humor: cena.html?cena=<nome>&humor=${humor}`,
    `// (ou render_cena.mjs --cena <nome> --humor ${humor})`,
  ].join('\n');
  return { texto, falhas: [...new Set(uso.falhas)] };
}

// ---------------------------------------------------------------- render (um renderizador para tudo)
let motor = null, MW = 0, MH = 0;
function criarMotor() {
  motor = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, stencil: true }); // stencil: recortar() de kit/detalhe.js
  motor.setPixelRatio(1);
  motor.outputColorSpace = THREE.SRGBColorSpace;
  motor.domElement.addEventListener('webglcontextlost', (e) => { e.preventDefault(); STATS.erros.push('o navegador perdeu o contexto WebGL'); avisoPalco('O navegador perdeu o WebGL. Recarregue a página.', true); });
}
// desenha numa região w x h no canto de cima à esquerda do canvas do motor (o canvas só cresce, nunca é realocado à toa)
function desenharNoMotor(cena, cam, w, h) {
  if (w > MW || h > MH) { MW = Math.max(MW, w); MH = Math.max(MH, h); motor.setSize(MW, MH, false); }
  const y = MH - h; // o viewport do WebGL conta de baixo para cima
  motor.setViewport(0, y, w, h);
  motor.setScissor(0, y, w, h);
  motor.setScissorTest(true);
  motor.render(cena, cam);
  return motor.domElement; // o quadro está em (0, 0, w, h) da imagem
}
const leitor = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
function lerPixels(fonte, w, h) {
  if (leitor.canvas.width !== w || leitor.canvas.height !== h) { leitor.canvas.width = w; leitor.canvas.height = h; }
  leitor.clearRect(0, 0, w, h);
  leitor.drawImage(fonte, 0, 0, w, h, 0, 0, w, h);
  return leitor.getImageData(0, 0, w, h).data;
}

// fundo em degradê, igual ao da folha (as cores vêm de FUNDO, que muda com o humor)
const FUNDOS = () => ({ noite: [FUNDO.noite, FUNDO.abismo], violeta: [FUNDO.violeta, FUNDO.noite], dia: [FUNDO.dia, FUNDO.aurora], claro: [FUNDO.papel, '#DDD6F7'] });
const TEXTURAS = {};
function texturaFundo(nome) {
  if (TEXTURAS[nome]) return TEXTURAS[nome];
  const tabela = FUNDOS();
  const [c0, c1] = tabela[nome] || tabela.noite;
  const c = document.createElement('canvas');
  c.width = 4; c.height = 256;
  const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, c0); gr.addColorStop(1, c1);
  g.fillStyle = gr; g.fillRect(0, 0, 4, 256);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return (TEXTURAS[nome] = t);
}

// caixa de enquadramento (a mesma regra de folha.js: ignora halo, bokeh, nuvem e malha instanciada)
function caixaDe(raiz) {
  raiz.updateMatrixWorld(true);
  const b = new THREE.Box3(), t = new THREE.Box3();
  raiz.traverse((o) => {
    if (!o.isMesh || o.userData.semEnquadrar || o.isInstancedMesh) return;
    if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
    t.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld);
    b.union(t);
  });
  return b;
}
function caixaDoItem(item, obj) {
  if (item.enquadrar) {
    const [x0, y0, x1, y1] = item.enquadrar;
    return new THREE.Box3(new THREE.Vector3(x0, y0, -50), new THREE.Vector3(x1, y1, 50));
  }
  const caixa = new THREE.Box3();
  for (const t of quadrosDe(item)) {
    if (obj.animar) obj.animar(t);
    obj.raiz.updateMatrixWorld(true);
    caixa.union(caixaDe(obj.raiz));
  }
  return caixa;
}
function cameraPara(caixa, aspecto, cam = new THREE.OrthographicCamera(-1, 1, 1, -1, -200, 200)) {
  const c = caixa.getCenter(new THREE.Vector3()), s = caixa.getSize(new THREE.Vector3());
  const meiaH = Math.max((s.y * 1.12) / 2, (s.x * 1.12) / (2 * aspecto), 1e-3);
  cam.left = c.x - meiaH * aspecto; cam.right = c.x + meiaH * aspecto; cam.top = c.y + meiaH; cam.bottom = c.y - meiaH;
  cam.updateProjectionMatrix();
  return cam;
}
// libera a memória de GPU de uma peça que saiu de cena (geometria e texturas; o material é compartilhado pelo kit e fica)
function descartar(raiz) {
  raiz.traverse((o) => {
    if (o.geometry) o.geometry.dispose();
    const mats = Array.isArray(o.material) ? o.material : o.material ? [o.material] : [];
    for (const m of mats) {
      for (const v of Object.values(m)) if (v && v.isTexture) v.dispose();
      if (m.uniforms) for (const u of Object.values(m.uniforms)) if (u && u.value && u.value.isTexture) u.value.dispose();
    }
  });
}

// ---------------------------------------------------------------- miniaturas (fila: uma por vez, devolvendo a vez para a página)
const MINIS = new Map(), BASES = new Map();
function pixelsDoFundo(fundo, w, h) {
  const k = `${fundo}:${w}x${h}`;
  if (!BASES.has(k)) {
    const c = new THREE.Scene();
    c.background = texturaFundo(fundo);
    BASES.set(k, lerPixels(desenharNoMotor(c, new THREE.OrthographicCamera(-1, 1, 1, -1, -1, 1), w, h), w, h));
  }
  return BASES.get(k);
}
function coberturaDe(px, base) {
  let d = 0;
  for (let k = 0; k < px.length; k += 4) if (Math.abs(px[k] - base[k]) + Math.abs(px[k + 1] - base[k + 1]) + Math.abs(px[k + 2] - base[k + 2]) > 18) d++;
  return d / (px.length / 4);
}
async function fazerMiniatura({ famId, iid, item, vi, w, h }) {
  const chave = `${famId}/${iid}/${vi}/${w}x${h}`;
  if (MINIS.has(chave)) return MINIS.get(chave);
  const t0 = performance.now();
  const res = { chave, famId, iid, vi, canvas: null, cobertura: 0, ms: 0, erro: null, vazia: false, t: 0 };
  const fundo = item.fundo || 'noite';
  const cena = new THREE.Scene();
  cena.background = texturaFundo(fundo);
  let obj = null;
  try {
    obj = await item.criar(variantesDe(item)[vi] || {});
    if (!obj || !obj.raiz) throw new Error('criar() não devolveu { raiz }');
    const caixa = caixaDoItem(item, obj);
    if (caixa.isEmpty()) throw new Error('nada para enquadrar (caixa vazia)');
    cena.add(obj.raiz);
    const cam = cameraPara(caixa, w / h);
    const base = pixelsDoFundo(fundo, w, h);
    // a miniatura é o primeiro instante de `quadros`; se ele sair vazio (peça que entra depois), tenta os seguintes
    for (const t of quadrosDe(item).slice(0, 3)) {
      if (obj.animar) obj.animar(t);
      res.t = t;
      res.cobertura = coberturaDe(lerPixels(desenharNoMotor(cena, cam, w, h), w, h), base);
      if (res.cobertura >= MIN_COBERTURA) break;
    }
    res.vazia = res.cobertura < MIN_COBERTURA;
    const cv = document.createElement('canvas');
    cv.width = w; cv.height = h;
    cv.getContext('2d').drawImage(leitor.canvas, 0, 0);
    res.canvas = cv;
  } catch (e) {
    res.erro = mensagem(e);
  } finally {
    if (obj && obj.raiz) { cena.remove(obj.raiz); descartar(obj.raiz); }
  }
  res.ms = Math.round(performance.now() - t0);
  MINIS.set(chave, res);
  return res;
}
const fila = [];
let filaAtiva = false;
function enfileirar(job, primeiro = false) {
  return new Promise((resolve) => {
    job.resolve = resolve;
    if (primeiro) fila.unshift(job); else fila.push(job);
    rodarFila();
  });
}
async function rodarFila() {
  if (filaAtiva) return;
  filaAtiva = true;
  while (fila.length) {
    const job = fila.shift();
    const chave = `${job.famId}/${job.iid}/${job.vi}/${job.w}x${job.h}`;
    if (!MINIS.has(chave) && job.destino && !job.destino.isConnected) { job.resolve({ pulado: true }); continue; } // o cartão saiu da tela
    let r;
    try { r = await fazerMiniatura(job); } catch (e) { r = { erro: mensagem(e) }; }
    job.resolve(r);
    await respiro();
  }
  filaAtiva = false;
}
function pintarMiniatura(canvas, r) {
  if (!r || !r.canvas) return;
  const g = canvas.getContext('2d');
  g.drawImage(r.canvas, 0, 0, canvas.width, canvas.height);
}

// ---------------------------------------------------------------- módulos das famílias (importados só quando precisa)
function carregarFamilia(id) {
  if (!estado.modulos.has(id)) {
    const t0 = performance.now();
    const p = import(`./ativos/${id}.js`).then((m) => {
      if (!m.familia || !m.familia.itens) throw new Error(`ativos/${id}.js não exporta "familia" com "itens" (ver CONTRATO.md)`);
      STATS.importar[id] = Math.round(performance.now() - t0);
      estado.fams.set(id, m.familia);
      contagemNaLateral(id);
      return m.familia;
    }, (e) => {
      estado.errosModulo.set(id, mensagem(e));
      STATS.erros.push(`ativos/${id}.js: ${mensagem(e)}`);
      contagemNaLateral(id);
      throw e;
    });
    estado.modulos.set(id, p);
  }
  return estado.modulos.get(id);
}
function contagemNaLateral(id) {
  const b = el.familias.querySelector(`[data-familia="${id}"]`);
  if (!b) return;
  const fam = estado.fams.get(id), erro = estado.errosModulo.get(id);
  b.classList.toggle('com-erro', !!erro);
  b.querySelector('.conta').textContent = erro ? 'erro' : fam ? Object.keys(fam.itens).length : '';
  if (erro) b.title = erro;
}

// ---------------------------------------------------------------- grade
function criarCartao(famId, iid, item) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'cartao';
  b.dataset.familia = famId;
  b.dataset.item = iid;
  b.innerHTML = `<span class="mini"><canvas width="${MINI.w}" height="${MINI.h}"></canvas><span class="mini-estado">Montando…</span></span>`
    + '<span class="cartao-corpo"><span class="cartao-nome"><span></span><em></em></span><span class="cartao-desc"></span></span>';
  const nv = variantesDe(item).length;
  b.querySelector('.cartao-nome span').textContent = nomeBonito(iid);
  b.querySelector('.cartao-nome em').textContent = nv > 1 ? `${nv} variantes` : '1 variante';
  b.querySelector('.cartao-desc').textContent = item.descricao || '';
  b.title = item.descricao || iid;
  b.addEventListener('click', () => abrirDetalhe(famId, iid, capaDe(famId, iid, item)));
  if (det.aberto && det.famId === famId && det.iid === iid) b.setAttribute('aria-current', 'true');
  return b;
}
function pedirMiniaturaDoCartao(cartao, famId, iid, item) {
  const canvas = cartao.querySelector('canvas');
  return enfileirar({ famId, iid, item, vi: capaDe(famId, iid, item), w: MINI.w, h: MINI.h, destino: canvas }).then((r) => {
    if (r.pulado) return r;
    RESULTADOS.set(`${famId}/${iid}`, { familia: famId, item: iid, ok: !r.erro && !r.vazia, erro: r.erro, vazia: r.vazia, ms: r.ms, cobertura: r.cobertura });
    const estadoEl = cartao.querySelector('.mini-estado');
    if (r.erro) { cartao.classList.add('com-erro'); estadoEl.textContent = 'Erro: ' + r.erro; }
    else {
      pintarMiniatura(canvas, r);
      if (r.vazia) { cartao.classList.add('vazia'); estadoEl.textContent = 'Saiu vazia'; } else estadoEl.remove();
    }
    return r;
  });
}
function marcarFamiliaAtiva(id) {
  for (const b of el.familias.querySelectorAll('.familia')) b.setAttribute('aria-current', String(b.dataset.familia === id));
}
async function mostrarFamilia(famId, { rolarTopo = true } = {}) {
  const sessao = ++estado.sessao;
  estado.familia = famId;
  estado.busca = '';
  if (el.busca.value) el.busca.value = '';
  marcarFamiliaAtiva(famId);
  const info = FAMILIAS.find((f) => f.id === famId);
  el.titulo.textContent = info ? info.nome : famId;
  el.subtitulo.textContent = 'Carregando a família…';
  el.conteudo.innerHTML = '';
  if (rolarTopo) el.rolagem.scrollTop = 0;
  sincronizarUrl();
  const t0 = performance.now();
  let fam;
  try { fam = await carregarFamilia(famId); }
  catch (e) {
    if (sessao !== estado.sessao) return;
    el.subtitulo.textContent = '';
    el.conteudo.innerHTML = '<p class="vazio com-erro"></p>';
    el.conteudo.firstChild.textContent = `Não consegui carregar ativos/${famId}.js\n\n${(e && e.stack) || e}`;
    STATS.familias[famId] = { pronta: true, itens: 0, ok: 0, erros: [`módulo: ${mensagem(e)}`], vazias: [], ms: Math.round(performance.now() - t0) };
    return;
  }
  if (sessao !== estado.sessao) return;
  const itens = Object.entries(fam.itens);
  const nVar = itens.reduce((a, [, it]) => a + variantesDe(it).length, 0);
  el.titulo.textContent = fam.nome || (info && info.nome) || famId;
  el.subtitulo.textContent = `${itens.length} peças · ${nVar} variantes`;
  const grade = document.createElement('div');
  grade.className = 'grade';
  const cartoes = itens.map(([iid, item]) => criarCartao(famId, iid, item));
  grade.append(...cartoes);
  el.conteudo.replaceChildren(grade);
  estado.lista = itens.map(([iid]) => ({ famId, iid }));
  STATS.familias[famId] = { pronta: false, itens: itens.length };
  const rs = await Promise.all(cartoes.map((c, i) => pedirMiniaturaDoCartao(c, famId, itens[i][0], itens[i][1])));
  if (rs.some((r) => r.pulado)) return; // trocou de família no meio: termina quando voltar
  STATS.familias[famId] = {
    pronta: true, itens: itens.length,
    ok: rs.filter((r) => !r.erro && !r.vazia).length,
    erros: rs.filter((r) => r.erro).map((r) => `${r.iid}: ${r.erro}`),
    vazias: rs.filter((r) => !r.erro && r.vazia).map((r) => r.iid),
    ms: Math.round(performance.now() - t0),
    msPorItem: Object.fromEntries(rs.map((r) => [r.iid, r.ms])),
  };
}
async function buscar(texto) {
  estado.busca = texto.trim();
  if (!estado.busca) { mostrarFamilia(estado.familia || FAMILIAS[0].id); return; }
  const sessao = ++estado.sessao;
  marcarFamiliaAtiva(null);
  el.titulo.textContent = `Busca: “${estado.busca}”`;
  el.subtitulo.textContent = 'Procurando em todas as famílias…';
  sincronizarUrl();
  await Promise.all(FAMILIAS.map((f) => carregarFamilia(f.id).catch(() => null)));
  if (sessao !== estado.sessao) return;
  const termos = normalizar(estado.busca).split(/\s+/).filter(Boolean);
  const grupos = [];
  for (const f of FAMILIAS) {
    const fam = estado.fams.get(f.id);
    if (!fam) continue;
    const itens = Object.entries(fam.itens).filter(([iid, it]) => {
      const alvo = normalizar(`${iid} ${nomeBonito(iid)} ${it.descricao || ''}`);
      return termos.every((t) => alvo.includes(t));
    });
    if (itens.length) grupos.push({ f, itens });
  }
  const total = grupos.reduce((a, g) => a + g.itens.length, 0);
  el.subtitulo.textContent = total ? `${total} ${total === 1 ? 'peça' : 'peças'} em ${grupos.length} ${grupos.length === 1 ? 'família' : 'famílias'}` : '';
  el.rolagem.scrollTop = 0;
  if (!total) {
    el.conteudo.innerHTML = '<p class="vazio"></p>';
    el.conteudo.firstChild.textContent = `Nada encontrado para “${estado.busca}”. Tente outra palavra (por exemplo: roda, órbita, sangue, noite).`;
    estado.lista = [];
    return;
  }
  const pedidos = [];
  estado.lista = [];
  el.conteudo.replaceChildren(...grupos.map(({ f, itens }) => {
    const sec = document.createElement('section');
    sec.className = 'grupo';
    sec.innerHTML = '<h3></h3>';
    sec.firstChild.innerHTML = `${f.nome} <span>· ${itens.length}</span>`;
    const grade = document.createElement('div');
    grade.className = 'grade';
    for (const [iid, item] of itens) {
      const c = criarCartao(f.id, iid, item);
      grade.append(c);
      pedidos.push([c, f.id, iid, item]);
      estado.lista.push({ famId: f.id, iid });
    }
    sec.append(grade);
    return sec;
  }));
  for (const [c, fid, iid, item] of pedidos) pedirMiniaturaDoCartao(c, fid, iid, item);
}

// ---------------------------------------------------------------- detalhe
function avisoPalco(texto, erro = false) {
  el.aviso.hidden = !texto;
  el.aviso.classList.toggle('com-erro', !!erro);
  el.aviso.textContent = texto || '';
}
function marcarCartaoAtivo() {
  for (const c of el.conteudo.querySelectorAll('.cartao')) c.setAttribute('aria-current', String(det.aberto && c.dataset.familia === det.famId && c.dataset.item === det.iid));
  const ativo = el.conteudo.querySelector('.cartao[aria-current="true"]');
  if (ativo) ativo.scrollIntoView({ block: 'nearest' });
}
function ajustarPalco() {
  if (!det.aberto) return;
  const largura = el.palco.clientWidth;
  if (!largura) return;
  const maxH = Math.max(220, Math.min(window.innerHeight * 0.56, 620));
  const w = Math.min(largura, maxH * det.aspecto), h = w / det.aspecto;
  det.css = { w: Math.round(w), h: Math.round(h) };
  el.canvas.style.width = det.css.w + 'px';
  el.canvas.style.height = det.css.h + 'px';
}
function montarVariantes(famId, iid, item) {
  const vs = variantesDe(item);
  el.variantes.replaceChildren(...vs.map((v, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'variante';
    b.setAttribute('role', 'radio');
    b.dataset.vi = i;
    b.innerHTML = `<canvas width="${MINI_VAR.w}" height="${MINI_VAR.h}"></canvas><span></span>`;
    const rot = rotuloVariante(v, i);
    b.querySelector('span').textContent = `${i + 1}. ${rot}`;
    b.title = rot;
    b.addEventListener('click', () => abrirDetalhe(famId, iid, i));
    return b;
  }));
  // miniaturas das variantes na frente da fila (é o que a pessoa está olhando), na ordem
  const botoes = [...el.variantes.children];
  for (let i = botoes.length - 1; i >= 0; i--) {
    const canvas = botoes[i].querySelector('canvas');
    enfileirar({ famId, iid, item, vi: i, w: MINI_VAR.w, h: MINI_VAR.h, destino: canvas }, true).then((r) => {
      if (r.pulado) return;
      if (r.erro) { botoes[i].classList.add('com-erro'); botoes[i].title = 'Erro: ' + r.erro; } else pintarMiniatura(canvas, r);
    });
  }
}
async function abrirDetalhe(famId, iid, vi = 0) {
  let fam;
  try { fam = await carregarFamilia(famId); } catch { return; }
  const item = fam.itens[iid];
  if (!item) return;
  const token = ++det.token;
  const mesmoItem = det.aberto && det.famId === famId && det.iid === iid;
  const vs = variantesDe(item);
  Object.assign(det, { aberto: true, famId, iid, item, vi: Math.max(0, Math.min(vs.length - 1, Number(vi) || 0)), pronto: false, erro: null });
  el.app.classList.add('com-detalhe');
  el.detalhe.hidden = false;
  el.detFamilia.textContent = fam.nome || famId;
  el.detNome.textContent = nomeBonito(iid);
  el.detId.textContent = `${famId} / ${iid}`;
  el.detDesc.textContent = item.descricao || '';
  const [cw, ch] = celulaDe(item);
  el.detMeta.textContent = `${vs.length} ${vs.length === 1 ? 'variante' : 'variantes'} · ${quadrosDe(item).length} instantes na folha · fundo ${item.fundo || 'noite'} · célula ${cw}×${ch}`;
  if (!mesmoItem) { montarVariantes(famId, iid, item); anim.pausado = false; det.camadas = null; mostrarUsos(famId, iid); } // peça nova começa animando e inteira; trocar de variante mantém a pausa e as camadas
  for (const b of el.variantes.children) b.setAttribute('aria-checked', String(Number(b.dataset.vi) === det.vi));
  marcarCartaoAtivo();
  sincronizarUrl();
  // troca a peça: para a animação e descarta a anterior
  pararAnimacao('trocando', false);
  if (det.obj) { det.cena.remove(det.obj.raiz); descartar(det.obj.raiz); det.obj = null; }
  det.aspecto = cw / ch;
  ajustarPalco();
  atualizarCodigo(true);
  avisoPalco('Montando a peça…');
  await respiro(); // o painel aparece antes de criar (criar pode levar alguns décimos de segundo)
  if (token !== det.token) return;
  let obj = null, caixa = null;
  try {
    obj = await item.criar(vs[det.vi] || {});
    if (!obj || !obj.raiz) throw new Error('criar() não devolveu { raiz }');
    caixa = caixaDoItem(item, obj); // o enquadramento sai da peça inteira: tirar camadas não mexe na câmera
    if (caixa.isEmpty()) throw new Error('nada para enquadrar (caixa vazia)');
    det.camadasItem = nomesDasCamadas(obj);
    if (det.camadas) soCamadas(obj, det.camadas);
  } catch (e) {
    if (obj && obj.raiz) descartar(obj.raiz);
    if (token !== det.token) return;
    det.erro = mensagem(e);
    STATS.erros.push(`detalhe ${famId}/${iid} v${det.vi}: ${det.erro}`);
    avisoPalco(`Esta peça deu erro ao montar:\n\n${(e && e.stack) || e}`, true);
    atualizarStatus();
    det.pronto = true;
    return;
  }
  if (token !== det.token) { descartar(obj.raiz); return; }
  det.obj = obj;
  det.caixa = caixa;
  det.cena = new THREE.Scene();
  det.cena.background = texturaFundo(item.fundo || 'noite');
  det.cena.add(obj.raiz);
  det.cam = cameraPara(caixa, det.aspecto);
  montarCamadas();
  anim.t = quadrosDe(item)[0] || 0;
  atualizarCodigo(!!obj.animar);
  avisoPalco('');
  anim.ultimoMovimento = performance.now();
  if (!iniciarAnimacao()) desenharDetalhe('cheia');
  det.pronto = true;
}
function fecharDetalhe() {
  if (!det.aberto) return;
  det.token++;
  pararAnimacao('fechado', false);
  if (det.obj) { det.cena.remove(det.obj.raiz); descartar(det.obj.raiz); det.obj = null; }
  Object.assign(det, { aberto: false, famId: null, iid: null, item: null, vi: 0, pronto: false });
  el.detalhe.hidden = true;
  el.app.classList.remove('com-detalhe');
  marcarCartaoAtivo();
  sincronizarUrl();
}
function irPara(passo) {
  if (!det.aberto || !estado.lista.length) return;
  const i = estado.lista.findIndex((x) => x.famId === det.famId && x.iid === det.iid);
  const prox = estado.lista[(i + passo + estado.lista.length) % estado.lista.length];
  const fam = estado.fams.get(prox.famId);
  abrirDetalhe(prox.famId, prox.iid, fam ? capaDe(prox.famId, prox.iid, fam.itens[prox.iid]) : 0);
}
// botões de camada: cada camada que a peça tem liga e desliga (a peça é montada de novo com soCamadas); "só a peça" deixa só o assunto
function montarCamadas() {
  const todas = det.camadasItem, ativa = (c) => !det.camadas || det.camadas.includes(c);
  const trocar = (lista) => { det.camadas = !lista.length || lista.length === todas.length ? null : lista; abrirDetalhe(det.famId, det.iid, det.vi); };
  const botoes = todas.map((c) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'camada'; b.textContent = c === 'chao' ? 'chão' : c;
    b.title = CAMADAS[c] || c; b.setAttribute('aria-pressed', String(ativa(c)));
    b.addEventListener('click', () => { const sel = todas.filter(ativa); trocar(ativa(c) ? sel.filter((x) => x !== c) : todas.filter((x) => sel.includes(x) || x === c)); });
    return b;
  });
  if (todas.length > 1 && todas.includes('assunto')) {
    const so = document.createElement('button');
    so.type = 'button'; so.className = 'camada so'; so.textContent = 'só a peça';
    so.title = "soCamadas(peca, ['assunto']): sem o palco, o bokeh, o céu e o chão que vinham com ela";
    so.setAttribute('aria-pressed', String(!!det.camadas && det.camadas.length === 1 && det.camadas[0] === 'assunto'));
    so.addEventListener('click', () => trocar(['assunto']));
    botoes.push(so);
  }
  el.camadas.replaceChildren(...botoes);
  atualizarCodigo(!!(det.obj && det.obj.animar));
}

// "quando usar": vem de guia/catalogo_ia.json (node vetor_vivo/guia/gerar.mjs); sem o arquivo, a caixa fica escondida
let GUIA = null;
const guiaPronto = fetch('guia/catalogo_ia.json').then((r) => (r.ok ? r.json() : null)).then((j) => { GUIA = j; }).catch(() => {});
async function mostrarUsos(famId, iid) {
  await guiaPronto;
  const it = GUIA && GUIA.itens && GUIA.itens[`${famId}/${iid}`];
  if (!it || (!it.usos.length && !it.encaixe)) { el.usos.hidden = true; return; }
  el.usosLista.replaceChildren(...it.usos.slice(0, 4).map((u) => { const li = document.createElement('li'); li.textContent = u; return li; }));
  const meta = [];
  if (it.combinaCom.length) meta.push('Combina com: ' + it.combinaCom.map((c) => nomeBonito(c.split('/')[1])).join(', ') + '.');
  if (it.encaixe) {
    const rot = (n) => ({ serio: 'sério' })[n] || n;
    const ok = [...it.encaixe.fundosOk.map((f) => 'fundo ' + rot(f)), ...it.encaixe.humoresOk.map((h) => 'humor ' + rot(h))];
    if (ok.length) meta.push('Encaixa sozinha em: ' + ok.join(', ') + '.');
    const apoio = [...new Set(it.encaixe.precisaDeApoio.map((p) => p.condicao))];
    if (apoio.length) meta.push('Precisa de um halo ou palco atrás em: ' + apoio.join(', ') + '.');
  }
  if (it.evitar) meta.push('Evite: ' + it.evitar);
  el.usosMeta.textContent = meta.join(' ');
  el.usos.hidden = false;
}

function atualizarCodigo(anima) {
  if (!det.item) return;
  const { texto } = trechoDeCodigo(det.famId, det.iid, variantesDe(det.item)[det.vi], { anima, humor: estado.humor, camadas: det.camadas });
  el.codigo.dataset.texto = texto;
  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  el.codigo.innerHTML = texto.split('\n').map((l) => {
    const i = l.indexOf('//');
    if (i < 0) return esc(l);
    return esc(l.slice(0, i)) + `<span class="com">${esc(l.slice(i))}</span>`;
  }).join('\n');
  el.copiar.textContent = 'Copiar';
}

// ---------------------------------------------------------------- animação do detalhe (só ela anima; 30 qps; leve)
function resolucao(modo) {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  return modo === 'baixa' ? (dpr >= 2 ? 1 : 0.7) : dpr; // baixa: 1/4 dos pixels numa tela retina, 1/2 numa tela comum
}
function desenharDetalhe(modo) {
  if (!det.obj || !det.css.w) return;
  const k = resolucao(modo);
  const w = Math.max(2, Math.round(det.css.w * k)), h = Math.max(2, Math.round(det.css.h * k));
  if (el.canvas.width !== w || el.canvas.height !== h) { el.canvas.width = w; el.canvas.height = h; }
  try {
    if (det.obj.animar) det.obj.animar(anim.t);
    const fonte = desenharNoMotor(det.cena, det.cam, w, h);
    el.ctx.drawImage(fonte, 0, 0, w, h, 0, 0, w, h);
    det.modo = modo;
  } catch (e) {
    det.erro = mensagem(e);
    STATS.erros.push(`animar ${det.famId}/${det.iid} v${det.vi} t=${anim.t.toFixed(2)}: ${det.erro}`);
    anim.pausado = true;
    pararAnimacao('erro', false);
    avisoPalco(`Erro ao animar (t = ${anim.t.toFixed(2)} s):\n\n${(e && e.stack) || e}`, true);
  }
}
function motivoParaParar() {
  if (!det.aberto || !det.obj) return 'fechado';
  if (det.erro) return 'erro';
  if (!det.obj.animar) return 'parada';
  if (anim.pausado) return 'pausa';
  if (document.hidden) return 'oculta';
  if (performance.now() - anim.ultimoMovimento > anim.ociosoMs) return 'ocioso';
  return null;
}
function iniciarAnimacao() {
  if (anim.rodando) return true;
  const m = motivoParaParar();
  if (m) { anim.motivo = m; atualizarStatus(); return false; }
  anim.rodando = true;
  anim.motivo = null;
  anim.ultimo = performance.now() - INTERVALO; // desenha já no próximo quadro
  anim.marcas = [];
  anim.raf = requestAnimationFrame(passo);
  atualizarStatus();
  return true;
}
// para e, quando faz sentido, desenha um quadro em resolução cheia (o quadro parado fica nítido)
function pararAnimacao(motivo, desenharCheia = true) {
  if (anim.rodando) { cancelAnimationFrame(anim.raf); anim.rodando = false; }
  anim.motivo = motivo;
  if (desenharCheia && !document.hidden) desenharDetalhe('cheia');
  atualizarStatus();
}
function passo(agora) {
  if (!anim.rodando) return;
  const m = motivoParaParar();
  if (m) { pararAnimacao(m, m !== 'fechado' && m !== 'oculta'); return; }
  anim.raf = requestAnimationFrame(passo);
  const dt = agora - anim.ultimo;
  if (dt < INTERVALO - 1.5) return; // no máximo 30 quadros por segundo, qualquer que seja a taxa da tela
  anim.ultimo = dt > 4 * INTERVALO ? agora : agora - (dt % INTERVALO);
  anim.t += Math.min(dt, 100) / 1000;
  desenharDetalhe('baixa');
  anim.desenhados++;
  anim.marcas.push(agora);
  while (anim.marcas.length && agora - anim.marcas[0] > 1000) anim.marcas.shift();
  if (anim.desenhados % 15 === 0) atualizarStatus();
}
const ICONE_PAUSA = '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>';
const ICONE_TOCAR = '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.5v15a1 1 0 0 0 1.5.86l12-7.5a1 1 0 0 0 0-1.72l-12-7.5A1 1 0 0 0 7 4.5Z"/></svg>';
function atualizarStatus() {
  const m = anim.rodando ? null : anim.motivo;
  const textos = {
    pausa: 'Pausado · resolução cheia',
    ocioso: 'Parado: 20 s sem mexer o mouse. Mexa para continuar.',
    oculta: 'Parado: aba escondida',
    parada: 'Peça sem animação',
    erro: 'Erro',
    trocando: 'Montando…',
    fechado: '',
  };
  if (!m) {
    const qps = anim.marcas.length > 1 ? Math.round(((anim.marcas.length - 1) * 1000) / (anim.marcas[anim.marcas.length - 1] - anim.marcas[0])) : QPS;
    el.status.textContent = `${Math.min(qps, QPS)} qps · resolução baixa · t ${anim.t.toFixed(1).replace('.', ',')} s`;
  } else el.status.textContent = textos[m] ?? '';
  el.status.hidden = !el.status.textContent;
  const tocando = anim.rodando || (!anim.pausado && (m === 'ocioso' || m === 'oculta'));
  el.tocar.innerHTML = tocando ? ICONE_PAUSA : ICONE_TOCAR;
  el.tocar.setAttribute('aria-label', tocando ? 'Pausar' : 'Animar');
  el.tocar.title = tocando ? 'Pausar (barra de espaço)' : 'Animar (barra de espaço)';
  el.tocar.hidden = !det.obj || !det.obj.animar || !!det.erro;
}
function alternarPausa() {
  if (!det.obj || !det.obj.animar || det.erro) return;
  const tocando = anim.rodando || (!anim.pausado && (anim.motivo === 'ocioso' || anim.motivo === 'oculta'));
  if (tocando) { anim.pausado = true; pararAnimacao('pausa'); }
  else { anim.pausado = false; anim.ultimoMovimento = performance.now(); iniciarAnimacao(); }
}
function mexeu() {
  anim.ultimoMovimento = performance.now();
  if (!anim.rodando && det.aberto && anim.motivo === 'ocioso') iniciarAnimacao();
}

// ---------------------------------------------------------------- URL (humor, família, busca, item e variante)
function parametrosDoEstado(humor = estado.humor) {
  const p = new URLSearchParams();
  p.set('humor', humor);
  if (estado.busca) p.set('busca', estado.busca);
  if (det.aberto) { p.set('familia', det.famId); p.set('item', det.iid); p.set('v', String(det.vi)); }
  else if (!estado.busca && estado.familia) p.set('familia', estado.familia);
  return p;
}
function sincronizarUrl() {
  const u = `${location.pathname}?${parametrosDoEstado()}`;
  if (u !== location.pathname + location.search) history.replaceState(null, '', u);
}
function trocarHumor(nome) {
  if (nome === estado.humor) return;
  pararAnimacao('fechado', false);
  location.assign(`${location.pathname}?${parametrosDoEstado(nome)}`);
}

// ---------------------------------------------------------------- tema (cores do humor aplicado)
function aplicarTema() {
  const s = document.documentElement.style;
  const set = (k, v) => s.setProperty(k, v);
  set('--fundo', FUNDO.abismo);
  set('--painel', mistura(FUNDO.abismo, FUNDO.noite, 0.55));
  set('--painel-2', FUNDO.noite);
  set('--elevado', mistura(FUNDO.noite, FUNDO.violeta, 0.7));
  set('--linha', mistura(FUNDO.noite, BASE.branco, 0.13));
  set('--texto', BASE.branco);
  set('--texto-2', mistura(BASE.branco, FUNDO.noite, 0.26));
  set('--texto-3', mistura(BASE.branco, FUNDO.noite, 0.42));
  set('--acento', BASE.magenta);
  set('--acento-suave', mistura(FUNDO.noite, BASE.magenta, 0.3));
  set('--erro', BASE.vermelho);
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', FUNDO.abismo);
}
function montarHumores(originais) {
  el.humores.replaceChildren(...Object.entries(HUMORES).map(([nome, h]) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'humor';
    b.dataset.humor = nome;
    b.setAttribute('role', 'radio');
    b.setAttribute('aria-checked', String(nome === estado.humor));
    b.title = h.descricao || nome;
    const fundo = (h.fundo && h.fundo.noite) || originais.fundo.noite;
    const cores = ['magenta', 'laranja', 'amarelo', 'turquesa'].map((k) => (h.paleta && h.paleta[k]) || originais.base[k]);
    b.innerHTML = `<span class="amostra" style="background:${fundo}">${cores.map((c) => `<i style="background:${c}"></i>`).join('')}</span><span></span>`;
    b.lastChild.textContent = ROTULO_HUMOR[nome] || nome.charAt(0).toUpperCase() + nome.slice(1);
    b.addEventListener('click', () => trocarHumor(nome));
    return b;
  }));
  const h = HUMORES[estado.humor];
  el.humorDesc.textContent = h && h.descricao ? h.descricao.charAt(0).toUpperCase() + h.descricao.slice(1) : '';
}

// ---------------------------------------------------------------- início
export async function iniciar({ humor, humorPedido = null, originais, parametros }) {
  estado.humor = humor;
  el = {
    app: $('app'), familias: $('familias'), busca: $('busca'), titulo: $('titulo'), subtitulo: $('subtitulo'), rolagem: $('rolagem'), conteudo: $('conteudo'),
    humores: $('humores'), humorDesc: $('humor-desc'), detalhe: $('detalhe'), detFamilia: $('det-familia'), detNome: $('det-nome'), detId: $('det-id'),
    palco: $('palco'), canvas: $('palco-canvas'), tocar: $('tocar'), status: $('status'), aviso: $('palco-aviso'), variantes: $('variantes'),
    detDesc: $('det-desc'), detMeta: $('det-meta'), codigo: $('codigo'), copiar: $('copiar'),
    camadas: $('camadas'), usos: $('usos'), usosLista: $('usos-lista'), usosMeta: $('usos-meta'),
  };
  el.ctx = el.canvas.getContext('2d');
  // altura do cabeçalho em --alt-topo: em telas estreitas o painel de detalhe começa abaixo dele e o seletor de humor continua clicável
  const topo = document.querySelector('.topo');
  if (topo) new ResizeObserver(() => document.documentElement.style.setProperty('--alt-topo', `${Math.ceil(topo.getBoundingClientRect().bottom)}px`)).observe(topo);
  window.__catalogo = Object.assign(window.__catalogo || {}, {
    pronto: false, humor, stats: STATS,
    resultados: () => [...RESULTADOS.values()],
    familia: (id) => STATS.familias[id] || null,
    detalhe: () => ({ aberto: det.aberto, pronto: det.pronto, familia: det.famId, item: det.iid, v: det.vi, erro: det.erro, rodando: anim.rodando, motivo: anim.motivo, modo: det.modo, canvas: [el.canvas.width, el.canvas.height], css: [det.css.w, det.css.h], t: anim.t }),
    quadros: () => anim.desenhados,
    definirOcioso: (ms) => { anim.ociosoMs = ms; },
    memoria: () => (motor ? { ...motor.info.memory, programas: motor.info.programs ? motor.info.programs.length : null, canvasMotor: [MW, MH] } : null),
    trecho: (famId, iid, vi = 0) => { const fam = estado.fams.get(famId); return fam ? trechoDeCodigo(famId, iid, variantesDe(fam.itens[iid])[vi], { humor: estado.humor }) : null; },
    carregarTodas: () => Promise.all(FAMILIAS.map((f) => carregarFamilia(f.id).catch(() => null))),
    familiasCarregadas: () => [...estado.fams.keys()],
    indice: (famId) => { const fam = estado.fams.get(famId); return fam ? Object.entries(fam.itens).map(([iid, it]) => ({ iid, variantes: variantesDe(it).length })) : null; },
    ocupado: () => filaAtiva || fila.length > 0,
  });
  aplicarTema();
  montarHumores(originais);
  if (humorPedido && humorPedido !== humor) el.humorDesc.textContent = `Humor “${humorPedido}” não existe; mostrando ${ROTULO_HUMOR[humor] || humor}.`;
  el.familias.replaceChildren(...FAMILIAS.map((f) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'familia';
    b.dataset.familia = f.id;
    b.innerHTML = '<span></span><span class="conta"></span>';
    b.firstChild.textContent = f.nome;
    b.addEventListener('click', () => { fecharDetalhe(); mostrarFamilia(f.id); });
    return b;
  }));
  document.body.classList.remove('iniciando');
  try { criarMotor(); }
  catch (e) {
    el.titulo.textContent = 'Este navegador não abriu o WebGL';
    el.conteudo.innerHTML = '<p class="vazio com-erro"></p>';
    el.conteudo.firstChild.textContent = String((e && e.stack) || e);
    window.__catalogo.erroFatal = mensagem(e);
    return;
  }

  // eventos
  let espera = 0;
  el.busca.addEventListener('input', () => { clearTimeout(espera); espera = setTimeout(() => buscar(el.busca.value), 160); });
  el.busca.addEventListener('keydown', (e) => { if (e.key === 'Escape') { el.busca.value = ''; buscar(''); el.busca.blur(); } });
  $('det-fechar').addEventListener('click', fecharDetalhe);
  $('det-ant').addEventListener('click', () => irPara(-1));
  $('det-prox').addEventListener('click', () => irPara(1));
  el.tocar.addEventListener('click', alternarPausa);
  el.copiar.addEventListener('click', async () => {
    const texto = el.codigo.dataset.texto || '';
    try { await navigator.clipboard.writeText(texto); el.copiar.textContent = 'Copiado'; }
    catch { const r = document.createRange(); r.selectNodeContents(el.codigo); const s = getSelection(); s.removeAllRanges(); s.addRange(r); el.copiar.textContent = 'Selecionado: Cmd+C'; }
    setTimeout(() => { el.copiar.textContent = 'Copiar'; }, 1800);
  });
  document.addEventListener('keydown', (e) => {
    const digitando = e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement;
    mexeu();
    if (digitando) return;
    if (e.key === '/' ) { e.preventDefault(); el.busca.focus(); el.busca.select(); }
    else if (e.key === 'Escape') fecharDetalhe();
    else if (det.aberto && e.key === 'ArrowRight') irPara(1);
    else if (det.aberto && e.key === 'ArrowLeft') irPara(-1);
    else if (det.aberto && e.key === ' ' && !(e.target instanceof HTMLButtonElement)) { e.preventDefault(); alternarPausa(); }
  });
  for (const ev of ['pointermove', 'pointerdown', 'wheel', 'touchstart']) document.addEventListener(ev, mexeu, { passive: true });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pararAnimacao('oculta', false);
    else { anim.ultimoMovimento = performance.now(); if (!iniciarAnimacao() && det.obj) desenharDetalhe('cheia'); }
  });
  let quadroResize = 0;
  new ResizeObserver(() => {
    cancelAnimationFrame(quadroResize);
    if (!det.aberto) return; // painel fechado: nada a redesenhar
    quadroResize = requestAnimationFrame(() => { ajustarPalco(); if (!anim.rodando && !document.hidden) desenharDetalhe('cheia'); });
  }).observe(el.palco);

  // estado inicial pela URL
  const famPedida = parametros.get('familia');
  const familia = FAMILIAS.some((f) => f.id === famPedida) ? famPedida : FAMILIAS[0].id;
  const busca = parametros.get('busca') || '';
  estado.familia = familia;
  const trabalhos = [];
  if (busca) { el.busca.value = busca; trabalhos.push(buscar(busca)); } else trabalhos.push(mostrarFamilia(familia, { rolarTopo: false }));
  const itemPedido = parametros.get('item');
  if (itemPedido) trabalhos.push(carregarFamilia(familia).then((fam) => (fam.itens[itemPedido] ? abrirDetalhe(familia, itemPedido, Number(parametros.get('v') || 0)) : null)).catch(() => null));
  await Promise.all(trabalhos);
  // espera o detalhe (se foi pedido) ficar montado
  while (det.aberto && !det.pronto) await new Promise((r) => setTimeout(r, 30));
  window.__catalogo.pronto = true;
  window.__catalogo.tProntoMs = Math.round(performance.now());
  // depois de pronta, carrega o ÍNDICE (só o módulo, sem renderizar nada) das outras famílias, para a contagem e a busca
  const ocioso = window.requestIdleCallback || ((f) => setTimeout(f, 200));
  ocioso(async () => { for (const f of FAMILIAS) await carregarFamilia(f.id).catch(() => null); });
}
