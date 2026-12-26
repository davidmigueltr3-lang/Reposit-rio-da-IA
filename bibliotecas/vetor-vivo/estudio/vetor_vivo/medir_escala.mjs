// Mede a ALTURA REAL (em metros, na malha) de cada corpo de `pessoas` e confere que bate com a altura pedida e que a cabeça tem a proporção do desenho.
// Uso (de estudio/): node vetor_vivo/medir_escala.mjs [--k 1.25]   (k = ESCALA_GENTE, a escala das pessoas na cena)
// Para cada corpo imprime: altura pedida, altura medida (do pé ao topo do cabelo, sem a sombra de chão), largura do tronco e da cabeça, e quantas cabeças de altura.
globalThis.document = { createElement: () => ({ width: 0, height: 0, getContext: () => ({ createRadialGradient: () => ({ addColorStop() {} }), createLinearGradient: () => ({ addColorStop() {} }), fillRect() {}, set fillStyle(_) {} }) }) };
const THREE = await import('three');
const { criarPessoa } = await import('./ativos/pessoas.js');
const { ALTURAS, medidas } = await import('./ativos/pessoas_forma.js');
const argv = process.argv.slice(2), k = argv.includes('--k') ? Number(argv[argv.indexOf('--k') + 1]) : 1;
let falhou = false;
for (const corpo of ['magro', 'medio', 'robusto', 'obeso', 'idoso', 'crianca']) {
  const alt = ALTURAS[corpo] * k, p = criarPessoa({ corpo, altura: ALTURAS[corpo], escala: k, pele: 'trigo', cabelo: { estilo: 'curto', cor: 'castanho' }, roupa: { tipo: 'camiseta-calca', cor: 'laranja', cor2: 'azul' }, semente: 4, pose: 'parado' });
  const M = p.medidas;
  p.raiz.traverse((o) => { if (o.name === 'sombra') o.visible = false; });
  p.raiz.updateMatrixWorld(true);
  const b = new THREE.Box3().setFromObject(p.raiz), h = b.max.y - b.min.y;
  const cab = 2 * M.ry, cabecas = alt / cab;
  const erro = Math.abs(h - alt) / alt;
  if (erro > 0.12) falhou = true;
  const raz = M.ombroX / M.tronco, pernas = M.hipY / alt, braco = M.wBraco / cab, perna = M.wCoxa / cab;
  console.log(`${corpo.padEnd(8)} MASSA tronco larg/alt ${raz.toFixed(2)} · pernas/altura ${pernas.toFixed(2)} · braço/cabeça ${braco.toFixed(2)} · coxa/cabeça ${perna.toFixed(2)}`);
  console.log(`${corpo.padEnd(8)} pedida ${alt.toFixed(2)} m | medida ${h.toFixed(2)} m (${(erro * 100).toFixed(1)}%) | cabeça ${cab.toFixed(2)} m (${cabecas.toFixed(1)} cabeças) | cabeça larg ${(2 * M.rx).toFixed(2)} m, ombros ${M.ombroX.toFixed(2)} m, pés ${M.pe.toFixed(2)}`);
}
process.exit(falhou ? 1 : 0);
