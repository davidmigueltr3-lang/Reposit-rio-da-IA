// Mede o ciclo de ANDAR e de CORRER das pessoas (cinemática inversa) na geometria real, para provar que ele é suave e que o pé não patina.
// Uso (de estudio/): node vetor_vivo/medir_andar.mjs [--pose andando|correndo] [--corpo medio,crianca,idoso,magro,robusto] [--k 1.12]   (k = escala das pessoas na cena, ESCALA_GENTE)
// Correndo: o escorregão só conta com o pé NO CHÃO (a menos de 0,5 mm: o pé de apoio fica parado; no pouso e na saída o pé ainda está chegando ou saindo), e além disso mede a fração do ciclo em voo (os dois pés no ar), a folga máxima do voo e a oscilação vertical do corpo.
// Para cada corpo mede:
//   - escorregão do pé de apoio (m/s, na malha do sapato, com o corpo andando na velocidade constante do ciclo): tem de ser ~0;
//   - o ponto mais baixo do pé em mm (nunca abaixo do chão: >= -1 mm);
//   - a velocidade do corpo (constante por construção) e o passo;
//   - o intervalo do joelho (nunca estica além de 0 nem dobra além de -130 graus) e do quadril;
//   - a aceleração angular máxima de cada junta a 30 qps (segunda diferença): estalos do pé ou do joelho aparecem aqui como picos;
//   - se o laço fecha (o último instante encosta no primeiro).
// A v1 a v3 (ciclo por chaves + deslocamento forçado) tinha a velocidade do corpo entre -0,52 e +1,67 m/s por passo e aceleração do corpo de 101 m/s²: o andar "travava".
// Código de saída 1 se algum limite falhar.
globalThis.document = { createElement: () => ({ width: 0, height: 0, getContext: () => ({ createRadialGradient: () => ({ addColorStop() {} }), createLinearGradient: () => ({ addColorStop() {} }), fillRect() {}, set fillStyle(_) {} }) }) };
const THREE = await import('three');
const { criarPessoa } = await import('./ativos/pessoas.js');
const { pose, CICLO_CORRER } = await import('./ativos/pessoas_poses.js');
const argv = process.argv.slice(2), K = argv.includes('--k') ? Number(argv[argv.indexOf('--k') + 1]) : 1, qual = argv.includes('--corpo') ? argv[argv.indexOf('--corpo') + 1].split(',') : ['medio', 'magro', 'robusto', 'obeso', 'crianca', 'idoso'];
const POSE = argv.includes('--pose') ? argv[argv.indexOf('--pose') + 1] : 'andando', CORRE = POSE === 'correndo';
const base = { pele: 'trigo', cabelo: { estilo: 'curto', cor: 'castanho' }, roupa: { tipo: 'camiseta-calca', cor: 'laranja', cor2: 'azul' }, semente: 4, pose: POSE, fase: 0 };
// escorregão, chão, joelho e laço são limites de verdade; as acelerações são GUARDAS DE REGRESSÃO (medidas da v4 + cerca de 30%): o pico curto do joelho no pouso
// (perna quase esticada amplifica a aceleração do pé) dura menos de 1 quadro a 30 qps e é o que dá o 'estalo' do calcanhar; subir acima disso é defeito novo.
const LIM = CORRE
  ? { escorregao: 0.01, chaoMm: -1, joelhoMax: -3, joelhoMin: -130, acelJoelho: 52000, acelQuadril: 23000, acelPe: 19000, acelBraco: 9500, vooMin: 0.15, vooMax: 0.35, folgaMaxCm: 5, oscilaMaxCm: 8 } // correndo: as acelerações são GUARDAS DE REGRESSÃO (medido +10%, no corpo que mais balança, a criança); escorregão, joelho, voo (>2 mm: com apoio de 33% a janela de voo é 34% e o trecho acima de 2 mm dá ~20%), folga e oscilação do corpo são limites de corrida de verdade
  : { escorregao: 0.01, chaoMm: -1, joelhoMax: -3, joelhoMin: -130, acelJoelho: 37000, acelQuadril: 15000, acelPe: 12500, acelBraco: 6700 };
let falhou = false;
const nomes = ['quadril', 'joelho', 'pé', 'ombro', 'cotovelo'];
for (const corpo of qual) {
  const p = criarPessoa({ ...base, corpo, escala: K, ...(corpo === 'crianca' ? { altura: 1.2 } : {}) }), M = p.medidas, Tp = p.periodo, T = CORRE ? Tp * CICLO_CORRER : Tp, v = p.velocidade, sp = M.pe;
  const w = new THREE.Group(); w.add(p.raiz);
  const pts = [new THREE.Vector3(-0.062 * sp, -M.tornozelo, 0), new THREE.Vector3(0.228 * sp, -M.tornozelo, 0)];
  const amostra = (t) => { p.animar(t); w.position.set(v * t, 0, 0); w.updateMatrixWorld(true); let b = null, mn = 1e9; p.juntas.pernas.forEach((pp, i) => pts.forEach((pt, k) => { const q = pt.clone(); pp.pe.localToWorld(q); mn = Math.min(mn, q.y); if (!b || q.y < b.y) b = { x: q.x, y: q.y, i, k }; })); return { b, mn, hip: p.juntas.corpo.position.y }; };
  const N = 1500, TT = T * 3; let ant = amostra(0).b, soma = 0, n = 0, yMin = 1e9, voo = 0, folga = 0, hMin = 1e9, hMax = -1e9;
  for (let k = 1; k <= N; k++) { const r = amostra((k / N) * TT); yMin = Math.min(yMin, r.mn); if (r.b.i === ant.i && r.b.k === ant.k && r.mn < 0.0005) { soma += Math.abs((r.b.x - ant.x) / (TT / N)); n++; } if (r.mn > 0.002) { voo++; folga = Math.max(folga, r.mn); } hMin = Math.min(hMin, r.hip); hMax = Math.max(hMax, r.hip); ant = r.b; }
  const c = { fase: 0, amp: M.amp, periodo: Tp, M }, dt = 1 / 30;
  const ang = (t) => { const q = pose(POSE, t, c); return [q.q[0], q.j[0], q.pe[0], q.o[0], q.c[0]]; };
  const acel = Array(5).fill(0); let jmx = -1e9, jmn = 1e9, qmx = -1e9, qmn = 1e9;
  for (let k = 0; k < 600; k++) {
    const t = (k / 600) * T, a = ang(t - dt), b = ang(t), e = ang(t + dt);
    for (let i = 0; i < 5; i++) acel[i] = Math.max(acel[i], Math.abs((e[i] - b[i]) - (b[i] - a[i])) / (dt * dt));
    jmx = Math.max(jmx, b[1]); jmn = Math.min(jmn, b[1]); qmx = Math.max(qmx, b[0]); qmn = Math.min(qmn, b[0]);
  }
  const a0 = ang(0), a1 = ang(T), fecha = Math.max(...a0.map((x, i) => Math.abs(x - a1[i])));
  const lin = { vooFrac: voo / N, folgaCm: folga * 100, oscilaCm: (hMax - hMin) * 100, escorregao: soma / n, chaoMm: yMin * 1000, joelhoMax: jmx, joelhoMin: jmn, acelJoelho: acel[1], acelQuadril: acel[0], acelPe: acel[2], acelBraco: Math.max(acel[3], acel[4]) };
  const erros = [];
  if (lin.escorregao > LIM.escorregao) erros.push(`escorregão ${lin.escorregao.toFixed(3)} > ${LIM.escorregao}`);
  if (lin.chaoMm < LIM.chaoMm) erros.push(`pé ${lin.chaoMm.toFixed(2)} mm abaixo do chão`);
  if (lin.joelhoMax > LIM.joelhoMax) erros.push(`joelho estica demais (${lin.joelhoMax.toFixed(1)})`);
  if (lin.joelhoMin < LIM.joelhoMin) erros.push(`joelho dobra demais (${lin.joelhoMin.toFixed(0)})`);
  if (lin.acelJoelho > LIM.acelJoelho) erros.push(`aceleração do joelho ${Math.round(lin.acelJoelho)} > ${LIM.acelJoelho}`);
  if (lin.acelQuadril > LIM.acelQuadril) erros.push(`aceleração do quadril ${Math.round(lin.acelQuadril)} > ${LIM.acelQuadril}`);
  if (lin.acelPe > LIM.acelPe) erros.push(`aceleração do pé ${Math.round(lin.acelPe)} > ${LIM.acelPe}`);
  if (lin.acelBraco > LIM.acelBraco) erros.push(`aceleração do braço ${Math.round(lin.acelBraco)} > ${LIM.acelBraco}`);
  if (fecha > 1e-6) erros.push(`o laço não fecha (${fecha.toExponential(1)})`);
  if (CORRE) {
    if (lin.vooFrac < LIM.vooMin || lin.vooFrac > LIM.vooMax) erros.push(`fração de voo ${lin.vooFrac.toFixed(2)} fora de ${LIM.vooMin}..${LIM.vooMax}`);
    if (lin.folgaCm > LIM.folgaMaxCm) erros.push(`folga do voo ${lin.folgaCm.toFixed(1)} cm > ${LIM.folgaMaxCm}`);
    if (lin.oscilaCm > LIM.oscilaMaxCm) erros.push(`oscilação do corpo ${lin.oscilaCm.toFixed(1)} cm > ${LIM.oscilaMaxCm}`);
  }
  if (erros.length) falhou = true;
  console.log(`${corpo.padEnd(8)} v=${v.toFixed(2)} m/s (constante) passo=${(v * T).toFixed(2)} m T=${T.toFixed(3)} s ${CORRE ? `| voo ${(lin.vooFrac * 100).toFixed(0)}% do ciclo, folga ${lin.folgaCm.toFixed(1)} cm, corpo oscila ${lin.oscilaCm.toFixed(1)} cm ` : ''}| escorregão ${lin.escorregao.toFixed(4)} m/s | pé mais baixo ${lin.chaoMm.toFixed(2)} mm | joelho ${jmn.toFixed(0)}..${jmx.toFixed(0)}° quadril ${qmn.toFixed(0)}..${qmx.toFixed(0)}° | aceleração angular (°/s²): ${nomes.map((nm, i) => nm + ' ' + Math.round(acel[i])).join(', ')} ${erros.length ? '\n   FALHOU: ' + erros.join('; ') : '· ok'}`);
}
process.exit(falhou ? 1 : 0);
