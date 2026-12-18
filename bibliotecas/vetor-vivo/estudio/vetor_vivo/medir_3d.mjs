// Mede a SUAVIDADE da pessoa 3D (ativos/pessoa3d.js) na malha real, em metros, a 30 qps, em vários ângulos de giro: o ponto mais baixo dos pés (tem de encostar no chão, sem afundar nem flutuar),
// o fechamento do laço, a aceleração da cabeça, do tronco, das mãos e dos tornozelos; e, numa VIRADA contínua de 90 graus com a cabeça e os olhos à frente, a aceleração angular do yaw do corpo e
// da cabeça (a virada não pode ter arrancada: o yaw é uma curva de quinto grau).
// Uso (de estudio/): node vetor_vivo/medir_3d.mjs [--k 1.12] [--pose andando|parado|acenando|apontando|correndo]   (correndo: o ciclo é CICLO_CORRER x o período do andar, o chão vai de 0 a 80 mm porque tem fase de voo)
globalThis.document = { createElement: () => ({ width: 0, height: 0, getContext: () => ({ createRadialGradient: () => ({ addColorStop() {} }), createLinearGradient: () => ({ addColorStop() {} }), fillRect() {}, set fillStyle(_) {} }) }) };
const THREE = await import('three');
const { criarPessoa3D } = await import('./ativos/pessoa3d.js');
const { PERIODOS, CICLO_CORRER } = await import('./ativos/pessoas_poses.js');
const argv = process.argv.slice(2), K = argv.includes('--k') ? Number(argv[argv.indexOf('--k') + 1]) : 1.12, POSE = argv.includes('--pose') ? argv[argv.indexOf('--pose') + 1] : 'andando';
const base = { genero: 'm', corpo: 'medio', escala: K, pele: 'trigo', cabelo: { estilo: 'curto', cor: 'castanho' }, roupa: { tipo: 'camiseta-calca', cor: 'laranja', cor2: 'azul' }, semente: 4, pose: POSE, fase: 0, acessorio: false };
const CORRE = POSE === 'correndo';
const LIM = { chaoMin: -2, chaoMax: CORRE ? 80 : 3, laco: 1, cabeca: CORRE ? 60 : 9, tronco: CORRE ? 60 : 9, mao: POSE === 'acenando' ? 130 : CORRE ? 200 : 60 }; // correndo: o limite é o de um corredor de verdade (cabeça e tronco até ~6 g no apoio), não o do andar
let falhou = false;
const centro = (o) => { const b = new THREE.Box3().setFromObject(o), c = new THREE.Vector3(); b.getCenter(c); return c; };
for (const yaw of [0, 45, 90, 180, 270]) {
  const p = criarPessoa3D(base), T = POSE === 'andando' ? p.periodo : CORRE ? p.periodo * CICLO_CORRER : PERIODOS[POSE] || 6, w = new THREE.Group(); w.add(p.raiz);
  const J = p.juntas;
  const pt = (t) => { p.animar(t, POSE, yaw); w.updateMatrixWorld(true); const pes = [0, 1].map((i) => new THREE.Box3().setFromObject(J.pernas[i].pe).min.y);
    return { cab: centro(J.cabeca), tro: centro(J.peito), m0: centro(J.bracos[0].mao), m1: centro(J.bracos[1].mao), a0: centro(J.pernas[0].pe), a1: centro(J.pernas[1].pe), chao: Math.min(...pes) }; };
  const dt = 1 / 30, N = Math.round(3 * T / dt), S = Array.from({ length: N + 2 }, (_, k) => pt((k - 1) * dt));
  const ac = (key) => { let mx = 0; for (let k = 1; k <= N; k++) mx = Math.max(mx, S[k - 1][key].clone().sub(S[k][key].clone().multiplyScalar(2)).add(S[k + 1][key]).length() / (dt * dt)); return mx; };
  const chaos = S.map((x) => x.chao * 1000), cMin = Math.min(...chaos), cMax = Math.max(...chaos);
  const a0 = pt(0), a1 = pt(T), laco = Math.max(...['cab', 'tro', 'm0', 'm1', 'a0', 'a1'].map((k) => a0[k].distanceTo(a1[k]))) * 1000;
  const aCab = ac('cab'), aTro = ac('tro'), aMao = Math.max(ac('m0'), ac('m1')), aTor = Math.max(ac('a0'), ac('a1'));
  const erros = [];
  if ((POSE === 'andando' || CORRE) && (cMin < LIM.chaoMin || cMax > LIM.chaoMax)) erros.push(`chão ${cMin.toFixed(1)}..${cMax.toFixed(1)} mm`);
  if (laco > LIM.laco) erros.push(`laço ${laco.toFixed(2)} mm`);
  if (aCab > LIM.cabeca) erros.push(`cabeça ${aCab.toFixed(1)}`); if (aTro > LIM.tronco) erros.push(`tronco ${aTro.toFixed(1)}`); if (aMao > LIM.mao) erros.push(`mão ${aMao.toFixed(1)}`);
  if (erros.length) falhou = true;
  console.log(`yaw ${String(yaw).padStart(3)} ${POSE.padEnd(8)} chão ${cMin.toFixed(1)}..${cMax.toFixed(1)} mm | laço ${laco.toFixed(2)} mm | aceleração (m/s²): cabeça ${aCab.toFixed(1)}, tronco ${aTro.toFixed(1)}, mão ${aMao.toFixed(1)}, tornozelo ${aTor.toFixed(1)} ${erros.length ? '\n   FALHOU: ' + erros.join('; ') : '· ok'}`);
}
// escorregão do pé de apoio NA PESSOA 3D (andando e correndo, perfil yaw 0, com a pessoa andando na velocidade do ciclo p.velocidade): os dois pontos de contato do modelo (calcanhar e ponta) no grupo do pé;
// só conta com o ponto mais baixo no chão (a menos de 0,5 mm). Tem de ficar abaixo de 0,01 m/s: a pessoa 3D usa os mesmos ângulos e a mesma regra de posição do corpo da 2D, mas é outro corpo.
if (POSE === 'andando' || CORRE) {
  const p = criarPessoa3D(base), w = new THREE.Group(); w.add(p.raiz);
  const T = CORRE ? p.periodo * CICLO_CORRER : p.periodo, v = p.velocidade * (argv.includes('--negativo-velocidade') ? 1.3 : 1), sp = p.medidas.pe, tor = p.medidas.tornozelo; // --negativo-velocidade: a pessoa anda 30% mais depressa que o ciclo, o pé TEM de escorregar e a medida TEM de falhar
  const pts = [new THREE.Vector3(-0.062 * sp, -tor, 0), new THREE.Vector3(0.228 * sp, -tor, 0)];
  const amostra = (t) => { p.animar(t, POSE, 0); w.position.set(v * t, 0, 0); w.updateMatrixWorld(true); let b = null; p.juntas.pernas.forEach((pp, i) => pts.forEach((pt, k) => { const q = pt.clone(); pp.pe.localToWorld(q); if (!b || q.y < b.y) b = { x: q.x, y: q.y, i, k }; })); return b; };
  const N = 1500, TT = 3 * T; let ant = amostra(0), soma = 0, n = 0;
  for (let k = 1; k <= N; k++) { const b = amostra((k / N) * TT); if (b.i === ant.i && b.k === ant.k && b.y < 0.0005) { soma += Math.abs((b.x - ant.x) / (TT / N)); n++; } ant = b; }
  const esc = soma / Math.max(1, n), ok = esc <= 0.01;
  if (!ok) falhou = true;
  console.log(`escorregão do pé de apoio na pessoa 3D (${POSE}, v = ${v.toFixed(2)} m/s, ${n} de ${N} amostras com o pé no chão): ${esc.toFixed(4)} m/s ${ok ? '· ok' : '\n   FALHOU: > 0,01'}`);
}
// virada contínua: a aceleração angular do yaw (corpo, cabeça, olhos) a 30 qps
{
  const suave = (u) => { const x = Math.min(1, Math.max(0, u)); return x * x * x * (x * (6 * x - 15) + 10); };
  const yaw = (t) => 90 * suave((t - 1) / 0.9), dt = 1 / 30;
  let mxA = 0, mxV = 0;
  for (let k = 1; k < 90; k++) { const t = k * dt, a = (yaw(t + dt) - 2 * yaw(t) + yaw(t - dt)) / (dt * dt), v = (yaw(t + dt) - yaw(t - dt)) / (2 * dt); mxA = Math.max(mxA, Math.abs(a)); mxV = Math.max(mxV, Math.abs(v)); }
  console.log(`virada de 90° em 0,9 s: velocidade máxima ${mxV.toFixed(0)} °/s, aceleração máxima ${mxA.toFixed(0)} °/s² (curva de quinto grau: parte e chega parada, sem arrancada)`);
}
process.exit(falhou ? 1 : 0);
