// VITRINE: um item de uma família sozinho, enquadrado como na folha e animado por t. Serve para olhar o movimento de um ativo de perto
// (e comparar antes e depois de mexer nele) sem montar cena.
// Uso: node vetor_vivo/render_cena.mjs --cena vitrine --q "familia=corpo&item=coracao&variante=0" --video vetor_vivo/saida/x.mp4 --dur 4 --w 720 --h 720
// Parâmetros (em --q): familia, item, variante (0), camadas (ex.: assunto,chao), fundo (noite, violeta, dia, claro), dur (6).
import * as THREE from 'three';
import { FUNDO } from '../kit/cor.js';
import { soCamadas } from '../kit/camadas.js';

const FUNDOS = { noite: FUNDO.noite, violeta: FUNDO.violeta, dia: FUNDO.dia, claro: FUNDO.papel };

// caixa das peças sólidas (sem halo, bokeh e pontilhado), como a folha enquadra
function caixaDe(raiz) {
  raiz.updateMatrixWorld(true);
  const b = new THREE.Box3(), t = new THREE.Box3();
  raiz.traverse((o) => {
    if (!o.isMesh || o.userData.semEnquadrar || o.isInstancedMesh) return;
    if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
    t.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld);
    if (!t.isEmpty() && isFinite(t.min.x)) b.union(t);
  });
  return b;
}

export async function criarCena({ w = 1280, h = 720 } = {}) {
  const q = new URLSearchParams(location.search);
  const fam = (await import(`../ativos/${q.get('familia') || 'corpo'}.js`)).familia;
  const it = fam.itens[q.get('item')];
  if (!it) throw new Error(`item "${q.get('item')}" não existe em ${fam.id}`);
  const vi = Number(q.get('variante') || 0), dur = Number(q.get('dur') || 6);
  const o = await it.criar((it.variantes && it.variantes[vi]) || {});
  const animar = o.animar || (() => {});
  // enquadra pela caixa de todo o laço (amostras a cada 0,25 s), com a mesma folga da folha
  const caixa = new THREE.Box3();
  for (let t = 0; t <= dur; t += 0.25) { animar(t); caixa.union(caixaDe(o.raiz)); }
  animar(0);
  if (q.get('camadas')) soCamadas(o, q.get('camadas').split(','));
  const c = caixa.getCenter(new THREE.Vector3()), s = caixa.getSize(new THREE.Vector3());
  const altura = Math.max(s.y * 1.12, (s.x * 1.12) / (w / h), 1e-3);
  return { raiz: o.raiz, animar, duracao: dur, enquadre: { cx: c.x, cy: c.y, altura }, fundo: FUNDOS[q.get('fundo') || it.fundo || 'noite'] || FUNDO.noite };
}
