// Mede a SUAVIDADE do movimento nas quatro vistas (lado, frente, costas) na malha real, em metros, a 30 qps: ponto mais baixo do pé (tem de encostar no chão, sem afundar nem flutuar),
// aceleração máxima da cabeça, do quadril (centro do tronco) e das mãos, aceleração do tornozelo e fechamento do laço (o instante T repete o instante 0).
// Uso (de estudio/): node vetor_vivo/medir_vistas.mjs [--k 1.12] [--pose andando|parado|acenando]
// Limites (guardas de regressão, medidos na v8 + cerca de 30%): o ponto mais baixo dos dois pés fica entre -2 e +3 mm do chão, laço < 1 mm, aceleração da cabeça < 8 m/s², do tronco < 9, das mãos < 50 (a vista de lado, com a mão atrasada, mede 44).
globalThis.document = { createElement: () => ({ width: 0, height: 0, getContext: () => ({ createRadialGradient: () => ({ addColorStop() {} }), createLinearGradient: () => ({ addColorStop() {} }), fillRect() {}, set fillStyle(_) {} }) }) };
const THREE = await import('three');
const { criarPessoa } = await import('./ativos/pessoas.js');
const { criarPessoaVista } = await import('./ativos/pessoas_vistas.js');
const { PERIODOS } = await import('./ativos/pessoas_poses.js');
const argv = process.argv.slice(2), K = argv.includes('--k') ? Number(argv[argv.indexOf('--k') + 1]) : 1.12, POSE = argv.includes('--pose') ? argv[argv.indexOf('--pose') + 1] : 'andando';
const base = { genero: 'm', corpo: 'medio', escala: K, pele: 'trigo', cabelo: { estilo: 'curto', cor: 'castanho' }, roupa: { tipo: 'camiseta-calca', cor: 'laranja', cor2: 'azul' }, semente: 4, pose: POSE, fase: 0, acessorio: false };
const LIM = { chaoMin: -2, chaoMax: 3, laco: 1, cabeca: 8, mao: POSE === 'acenando' ? 130 : 50, tronco: 9 }; // acenar é um gesto rápido de propósito (a vista de lado mede 110)
let falhou = false;
const centro = (o) => { const b = new THREE.Box3().setFromObject(o), c = new THREE.Vector3(); b.getCenter(c); return c; };
for (const [nome, criar] of [['lado', () => criarPessoa(base)], ['frente', () => criarPessoaVista({ ...base, vista: 'frente' })], ['costas', () => criarPessoaVista({ ...base, vista: 'costas' })]]) {
  const p = criar(), T = POSE === 'andando' ? p.periodo : PERIODOS[POSE] || 6, w = new THREE.Group(); /* período do laço: o do passo ao andar, 6 s parado, 2,4 s acenando */ w.add(p.raiz);
  const J = p.juntas, pe = (i) => J.pernas[i].sap || J.pernas[i].pe, mao = (i) => J.bracos[i].mao;
  const pt = (t) => {
    p.animar(t, POSE); w.updateMatrixWorld(true);
    const pes = [0, 1].map((i) => new THREE.Box3().setFromObject(pe(i)).min.y);
    return { cab: centro(J.cabeca), tro: centro(J.peito), m0: centro(mao(0)), m1: centro(mao(1)), a0: centro(pe(0)), a1: centro(pe(1)), chao: Math.min(...pes) };
  };
  const dt = 1 / 30, N = Math.round(3 * T / dt);
  const S = Array.from({ length: N + 2 }, (_, k) => pt((k - 1) * dt));
  const ac = (key) => { let mx = 0; for (let k = 1; k <= N; k++) { const a = S[k - 1][key], b = S[k][key], c = S[k + 1][key]; mx = Math.max(mx, a.clone().sub(b.clone().multiplyScalar(2)).add(c).length() / (dt * dt)); } return mx; };
  const chaos = S.map((x) => x.chao * 1000), cMin = Math.min(...chaos), cMax = Math.max(...chaos);
  const a0 = pt(0), a1 = pt(T), dk = ['cab', 'tro', 'm0', 'm1', 'a0', 'a1'].map((k) => [k, a0[k].distanceTo(a1[k]) * 1000]), laco = Math.max(...dk.map((d) => d[1]));
  if (process.env.DEPURA) console.log(dk.map((d) => d[0] + ' ' + d[1].toFixed(2)).join(', '));
  const aCab = ac('cab'), aMao = Math.max(ac('m0'), ac('m1')), aTor = Math.max(ac('a0'), ac('a1'));
  const erros = [];
  if (POSE === 'andando' && (cMin < LIM.chaoMin || cMax > LIM.chaoMax)) erros.push(`chão ${cMin.toFixed(1)}..${cMax.toFixed(1)} mm`);
  if (laco > LIM.laco) erros.push(`laço ${laco.toFixed(2)} mm`);
  if (aCab > LIM.cabeca) erros.push(`cabeça ${aCab.toFixed(1)} m/s²`);
  if (aMao > LIM.mao) erros.push(`mão ${aMao.toFixed(1)} m/s²`);
  if (ac('tro') > LIM.tronco) erros.push(`tronco ${ac('tro').toFixed(1)} m/s²`);
  if (erros.length) falhou = true;
  console.log(`${nome.padEnd(7)} ${POSE.padEnd(8)} chão ${cMin.toFixed(1)}..${cMax.toFixed(1)} mm | laço ${laco.toFixed(2)} mm | aceleração (m/s²): cabeça ${aCab.toFixed(1)}, tronco ${ac('tro').toFixed(1)}, mão ${aMao.toFixed(1)}, tornozelo ${aTor.toFixed(1)} ${erros.length ? '\n   FALHOU: ' + erros.join('; ') : '· ok'}`);
}
process.exit(falhou ? 1 : 0);
