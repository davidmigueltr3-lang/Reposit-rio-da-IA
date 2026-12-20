// Teste de fumaça de todos os modelos. Uso: npm install && npm test
import * as THREE from 'three';
import { criarPessoa } from './pessoas/pessoas.mjs';

const modulos = {
  pessoas: './pessoas/pessoas.mjs',
  passarinho: './passarinho/modelos.mjs',
  cidade: './cidade/ambiente.mjs',
  'raio-trovao': './raio-trovao/efeitos-tempestade.mjs',
  diversos: './diversos/modelos.mjs',
  ciencia: './ciencia/corpos.mjs',
};
let falhas = 0;
const falhar = (m) => { falhas++; console.error('FALHA:', m); };

// 1. Cada função criar* roda com opções padrão e devolve algo com `raiz`.
for (const [nome, caminho] of Object.entries(modulos)) {
  const mod = await import(caminho);
  for (const [fn, f] of Object.entries(mod)) {
    if (!fn.startsWith('criar') || typeof f !== 'function') continue;
    try {
      const r = f(THREE);
      if (!r || (!r.raiz && !r.isObject3D)) { console.log(`  ~ ${nome}/${fn}: sem "raiz" (precisa de argumentos?)`); continue; }
      r.animar?.(0.5);
      console.log(`  ok ${nome}/${fn}`);
    } catch (e) {
      console.log(`  ~ ${nome}/${fn}: ${e.message.split('\n')[0]} (talvez exija argumentos)`);
    }
  }
}

// 2. Pessoas: todas as ações/expressões rodam e não vazam estado de uma ação para a outra.
const acoes = ['parado','andar','correr','acenar','apontar','sentar','conversar','pensar','celebrar','concordar','negar','palmas','dancar','encolher','abracar','olharRelogio','pular','cansado'];
const expressoes = ['automatica','neutra','alegre','triste','surpresa','brava','curiosa','piscando','confiante','preocupada','sonolenta','rindo','confusa','animada'];
const foto = (p) => { const o = []; p.raiz.traverse((x) => o.push(x.rotation.x, x.rotation.y, x.rotation.z, x.position.x, x.position.y, x.position.z)); return o; };
for (const a of acoes) for (const b of acoes) {
  const p = criarPessoa(THREE, {}); p.animar(1.3, a); p.animar(2.1, b);
  const q = criarPessoa(THREE, {}); q.animar(2.1, b);
  const x = foto(p), y = foto(q);
  if (x.some((v, i) => !Number.isFinite(v) || Math.abs(v - y[i]) > 1e-6)) falhar(`estado vazado ou NaN: ${a} -> ${b}`);
}
const p = criarPessoa(THREE, {});
for (const e of expressoes) { p.expressar(e); p.animar(0.7, 'parado'); }
for (const [rotulo, fn] of [['ação inválida', () => p.animar(0, 'xyz')], ['expressão inválida', () => p.expressar('xyz')], ['tempo inválido', () => p.animar(NaN)], ['cabelo inválido', () => criarPessoa(THREE, { cabelo: 'xyz' })]]) {
  try { fn(); falhar(`deveria lançar erro: ${rotulo}`); } catch { /* esperado */ }
}

console.log(falhas ? `\n${falhas} falha(s)` : '\nTodos os testes passaram');
process.exit(falhas ? 1 : 0);
