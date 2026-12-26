// Verifica o CONTRATO de todos os modelos, direto no Node (sem navegador, sem GPU). Uso: node ferramentas/verificar.mjs [--id casa] [--cat veiculos]
// Checa por modelo e variante: cria sem erro; devolve { grupo, animar, info, dispose }; info completo; base no chão (min.y ~ 0, ou "flutua");
// tamanho finito e plausível; sem NaN em nenhuma posição/rotação/escala após animar; ORÇAMENTO de peças; DETERMINISMO (mesma semente = mesma geometria);
// animar PURO (mesmo t => mesma pose, em qualquer ordem); cada ação declarada anima sem erro; sem Math.random/DOM no código dos modelos; dispose roda.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import * as THREE from 'three';
import { CATALOGO } from '../index.js';
import { medir } from '../nucleo/formas.js';
const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const A = {}; for (let i = 2; i < process.argv.length; i += 2) A[process.argv[i].slice(2)] = process.argv[i + 1];
const ORCAMENTO = 400, erros = [], avisos = [];
const falha = (id, v, msg) => erros.push(`${id} v${v}: ${msg}`);
const aviso = (id, v, msg) => avisos.push(`${id} v${v}: ${msg}`);

const assinatura = (obj) => { const a = []; obj.updateMatrixWorld(true); obj.traverse((n) => { a.push(n.name, ...n.matrixWorld.elements.map((x) => +x.toFixed(4))); if (n.isMesh) { const p = n.geometry.attributes.position; a.push(p.count, n.material?.uniforms?.uBase?.value.getHexString() ?? n.material?.color?.getHexString() ?? ''); if (p.count) a.push(+p.getX(0).toFixed(4), +p.getY(p.count - 1).toFixed(4)); } }); return a.join(','); };
const finito = (obj) => { let ok = true; obj.updateMatrixWorld(true); obj.traverse((n) => { for (const e of [...n.position.toArray(), ...n.scale.toArray(), n.rotation.x, n.rotation.y, n.rotation.z]) if (!Number.isFinite(e)) ok = false; }); return ok; };

let total = 0;
for (const d of Object.values(CATALOGO)) {
  if (A.id && d.id !== A.id) continue; if (A.cat && d.categoria !== A.cat) continue;
  const acoes = ['parado', ...d.acoes.filter((a) => a !== 'parado')];
  for (let v = 0; v < d.variantes; v++) {
    total++; let m;
    try { m = d.criar({ variante: v, semente: 3 }); } catch (e) { falha(d.id, v, 'erro ao criar: ' + e.message); continue; }
    if (!m?.grupo?.isObject3D || typeof m.animar !== 'function' || typeof m.dispose !== 'function' || !m.info) { falha(d.id, v, 'não devolve { grupo, animar, info, dispose }'); continue; }
    const I = m.info; for (const c of ['id', 'nome', 'categoria', 'altura', 'largura', 'profundidade']) if (I[c] === undefined) falha(d.id, v, `info.${c} ausente`);
    if (I.categoria !== d.categoria) falha(d.id, v, `info.categoria "${I.categoria}" difere do catálogo "${d.categoria}"`);
    const med = medir(m.grupo);
    if (!(med.tamanho.y > 0.05 && med.tamanho.length() < 30)) falha(d.id, v, `tamanho implausível ${med.tamanho.toArray().map((x) => x.toFixed(2))}`);
    if (!I.flutua && Math.abs(med.min.y) > 0.03) falha(d.id, v, `base fora do chão: min.y = ${med.min.y.toFixed(3)} (use y=0 na base ou info.flutua)`);
    if (I.flutua && med.min.y < -0.03) falha(d.id, v, `flutuante abaixo do chão: min.y = ${med.min.y.toFixed(3)}`);
    if (med.malhas > ORCAMENTO) falha(d.id, v, `${med.malhas} peças > orçamento ${ORCAMENTO}`); else if (med.malhas > ORCAMENTO * 0.75) aviso(d.id, v, `${med.malhas} peças (perto do orçamento)`);
    // determinismo: mesma semente => mesma estrutura
    const m2 = d.criar({ variante: v, semente: 3 }); m.animar(0); m2.animar(0);
    if (assinatura(m.grupo) !== assinatura(m2.grupo)) falha(d.id, v, 'não determinístico: mesma semente gerou modelos diferentes (Math.random?)'); m2.dispose();
    // animar puro e finito
    for (const a of acoes) {
      try {
        m.animar(1.37, a); const s1 = assinatura(m.grupo); if (!finito(m.grupo)) falha(d.id, v, `NaN/Infinity após animar(${a})`);
        m.animar(5.2, a); m.animar(0.4, a); m.animar(1.37, a); const s2 = assinatura(m.grupo);
        if (s1 !== s2) falha(d.id, v, `animar impuro com ação "${a}": mesmo t deu poses diferentes (animar deve só ATRIBUIR a partir de t)`);
      } catch (e) { falha(d.id, v, `animar(${a}) lançou: ${e.message}`); }
    }
    // animar não pode mudar a quantidade de peças
    const n0 = medir(m.grupo).malhas; m.animar(3.3); if (medir(m.grupo).malhas !== n0) falha(d.id, v, 'animar criou/removeu peças');
    // variantes diferentes devem diferir
    if (v > 0) { const base = d.criar({ variante: 0, semente: 3 }); base.animar(0); m.animar(0); if (assinatura(base.grupo) === assinatura(m.grupo)) aviso(d.id, v, 'igual à variante 0'); base.dispose(); }
    try { m.dispose(); } catch (e) { falha(d.id, v, 'dispose lançou: ' + e.message); }
  }
}
// higiene do código: nada de Math.random / document / window nos modelos
for (const dir of ['modelos', 'nucleo']) for (const f of fs.readdirSync(path.join(RAIZ, dir))) {
  const src = fs.readFileSync(path.join(RAIZ, dir, f), 'utf8').replace(/\/\/.*$/gm, '');
  for (const [re, nome] of [[/Math\.random/, 'Math.random (use aleatorio(semente))'], [/\bdocument\./, 'document'], [/\bwindow\./, 'window'], [/new\s+THREE\.CanvasTexture|createElement\('canvas'\)/, 'textura de canvas']]) if (re.test(src)) erros.push(`${dir}/${f}: usa ${nome}`);
}
console.log(`modelos-3d: ${Object.keys(CATALOGO).length} modelos, ${total} variantes verificadas`);
for (const a of avisos) console.log('  aviso:', a);
for (const e of erros) console.log('  ERRO :', e);
console.log(erros.length ? `${erros.length} erro(s)` : 'tudo ok: 0 erro(s)');
process.exit(erros.length ? 1 : 0);
