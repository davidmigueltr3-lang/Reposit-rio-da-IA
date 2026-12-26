// Verifica, sem navegador, se cada ELEMENTO SOLTO de cada item tem dono (kit/camadas.js): todo pontos(), nuvem(), halo(), haloEmAneis(),
// bokeh(), pontosEm(), haloRespirando() e brilhosPulsando() precisa estar dentro de algo marcado com uma camada (fundo, ambiente, chao,
// contexto, assunto, frente) ou marcado daPeca (é da peça em que está). Sem dono, a cena que pega "só a peça" não sabe se leva ou não aquelas
// bolinhas. Também AVISA (sem reprovar) de 'assunto' marcado dentro de um grupo de outra camada: é certo quando a intenção é puxar o assunto
// de dentro do cenário (o carro na pista), e errado quando é o brilho de um construtor reaproveitável (aí o certo é daPeca).
// O que ele NÃO vê: cenário feito com forma sólida comum (disco de luz com circulo(), chão com retangulo(), céu pintado). Isso se confere
// olhando a folha só com a peça (`node vetor_vivo/folha.mjs --familia X --camadas assunto`).
// Uso (de estudio/): node vetor_vivo/medir_camadas.mjs [--familia corpo] [--detalhe 1]   Código de saída 1 se houver elemento sem dono.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

globalThis.document = {
  createElement: () => ({ width: 0, height: 0, getContext: () => ({ createRadialGradient: () => ({ addColorStop() {} }), createLinearGradient: () => ({ addColorStop() {} }), fillRect() {}, set fillStyle(_) {} }) }),
};
const { donoDe, nomesDasCamadas } = await import('./kit/camadas.js');
const AQUI = path.dirname(fileURLToPath(import.meta.url));
const ATIVOS = path.join(AQUI, 'ativos');
const arg = (n, pad) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : pad; };
const so = arg('familia', null), detalhe = !!arg('detalhe', null);

// caminho de nomes até a raiz do item (para achar no código quem criou o elemento)
const caminho = (o, raiz) => { const n = []; for (let q = o; q && q !== raiz.parent; q = q.parent) n.unshift(q.name || (q.isInstancedMesh ? 'inst' : q.type)); return n.join('/'); };

function verificar(raiz) {
  const semDono = [], porCamada = {}, avisos = [];
  // 'assunto' dentro de outra camada (aviso); a raiz marcada (assunto ou daPeca) faria tudo ter dono sem decidir nada (aviso)
  // (a raiz marcada com uma camada de cenário é legítima: o item inteiro é cenário, como os da família ambientes)
  if (raiz.userData && (raiz.userData.camada === 'assunto' || raiz.userData.daPeca)) avisos.push(`a raiz do item está marcada (${raiz.userData.camada || 'daPeca'}): marque as partes`);
  raiz.traverse((o) => {
    if (o.userData.camada !== 'assunto') return;
    for (let q = o.parent; q; q = q.parent) if (q.userData && q.userData.camada && q.userData.camada !== 'assunto') { avisos.push(`assunto dentro de ${q.userData.camada}: ${caminho(o, raiz)}`); break; }
  });
  let dentroDeSolto = (o) => { for (let q = o.parent; q; q = q.parent) if (q.userData && q.userData.elementoSolto) return true; return false; };
  raiz.traverse((o) => {
    if (!o.userData || !o.userData.elementoSolto || dentroDeSolto(o)) return; // conta o elemento solto de fora (o grupo do haloEmAneis, não cada anel)
    const c = donoDe(o);
    if (!c) semDono.push({ tipo: o.userData.elementoSolto, onde: caminho(o, raiz) });
    else porCamada[c] = (porCamada[c] || 0) + 1;
  });
  return { semDono, porCamada, avisos };
}

const familias = fs.readdirSync(ATIVOS).filter((f) => /^[a-z]+\.js$/.test(f) && (!so || so.split(',').includes(f.replace('.js', '')))).sort();
let totItens = 0, totSoltos = 0, totSemDono = 0, itensSemDono = 0, totAvisos = 0;
const linhas = [];
for (const arq of familias) {
  const fam = (await import(pathToFileURL(path.join(ATIVOS, arq)).href)).familia;
  for (const [id, it] of Object.entries(fam.itens)) {
    const vars = it.variantes && it.variantes.length ? it.variantes : [{}];
    const semDono = [], porCamada = {}, camadas = new Set(), avisos = new Set();
    for (let vi = 0; vi < vars.length; vi++) {
      let o;
      try { o = await it.criar(vars[vi]); } catch (e) { linhas.push(`${fam.id}/${id}[v${vi}]: ERRO ${e.message}`); continue; }
      const r = verificar(o.raiz);
      for (const s of r.semDono) semDono.push({ ...s, v: vi });
      for (const [k, q] of Object.entries(r.porCamada)) porCamada[k] = Math.max(porCamada[k] || 0, q);
      for (const a of r.avisos) avisos.add(a);
      for (const c of nomesDasCamadas(o)) camadas.add(c);
    }
    totItens++;
    const nSoltos = Object.values(porCamada).reduce((a, b) => a + b, 0) + semDono.length;
    totSoltos += nSoltos; totSemDono += semDono.length; if (semDono.length) itensSemDono++;
    const dono = Object.entries(porCamada).map(([k, q]) => `${k} ${q}`).join(', ');
    linhas.push(`${(fam.id + '/' + id).padEnd(42)} ${semDono.length ? `SEM DONO ${String(semDono.length).padStart(3)}` : 'ok'.padEnd(12)}  camadas: ${[...camadas].join(' ')}${dono ? `  · soltos: ${dono}` : ''}`);
    if (detalhe || semDono.length) {
      const vistos = new Map();
      for (const s of semDono) { const k = `${s.tipo} em ${s.onde}`; vistos.set(k, (vistos.get(k) || []).concat(s.v)); }
      for (const [k, vs] of vistos) linhas.push(`      ${k}  (variante ${[...new Set(vs)].join(',')})`);
    }
    if (avisos.size) { totAvisos += avisos.size; for (const a of [...avisos].slice(0, detalhe ? 99 : 3)) linhas.push(`      aviso: ${a}`); if (!detalhe && avisos.size > 3) linhas.push(`      aviso: ... e mais ${avisos.size - 3} (--detalhe 1)`); }
  }
}
console.log(linhas.join('\n'));
console.log(`\n${totItens} itens, ${totSoltos} elementos soltos; ${totSemDono} sem dono em ${itensSemDono} itens; ${totAvisos} aviso(s).`);
process.exit(totSemDono ? 1 : 0);
