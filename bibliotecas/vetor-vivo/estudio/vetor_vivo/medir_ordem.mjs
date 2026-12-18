// Confere a ORDEM DAS PARTES de cada pessoa 3D (perna, braço, tronco, saia, acessório, cadeira, rosto, cabelo) pela geometria real, em OITO ângulos de giro (perfil, 3/4, frente, costas):
// para uma grade de raios paralelos ao olhar da câmera (de +z para -z) registra a ordem em que cada raio atravessa as partes e confere REGRAS DE OCLUSÃO que dizem o que é fisicamente certo
// naquele ângulo. As regras não dependem de um yaw fixo: o lado "N" (perto da câmera) e o "F" (longe) de cada braço e perna sai da posição real do ombro e do quadril no mundo, a
// direção da câmera no sistema da pessoa é (sen yaw, cos yaw) e cada regra diz em que vistas vale (`quando`). Uma regra "quem antes de depois" falha quando, num raio que atravessa as duas,
// a segunda é atravessada primeiro. Só conta como "cobrindo" a parede do lado da câmera de tronco, saia, alça, cabelo, pele e rosto (z do ponto de entrada acima do centro da peça).
//   perfil (cos yaw alto):   braço N na frente de tronco, pernas, saia, acessórios; perna N na frente da perna F; saia na frente das pernas; tronco na frente do braço e da perna F; pessoa na frente da cadeira;
//   frente (sen yaw alto):   olhos, nariz e boca na frente da pele, do cabelo e da barba (o rosto aparece); óculos na frente da pele; tronco na frente da mochila e da bolsa; pessoa na frente da cadeira;
//   costas (sen yaw < 0):    mochila e bolsa na frente do tronco; cadeira na frente do tronco (o encosto fica atrás da pessoa);
//   frente / costas pura:    o braço esticado para a frente (mão a mais de 20 cm à frente do ombro: apontar, correr) fica na frente do tronco visto de frente e atrás dele visto de costas;
//   sempre:                  cabelo na frente da pele (a pele não aparece através do cabelo), barba na frente da pele, chapéu na frente do cabelo, alça na frente do tronco, saia na frente das pernas.
// Exceção honesta: o tronco esconde o braço e a perna do lado de lá (F) só quando eles ficam atrás dele; a perna F levantada a mais de 30 graus (joelho alto da corrida) e o braço F esticado para a frente
// passam legitimamente na frente do tronco em três quartos, então nesses instantes a regra do tronco não vale para aquele membro (o número de instantes dispensados aparece no fim).
// Cada regra tem um caso NEGATIVO que quebra de propósito: `--negativo` (o braço do lado da câmera vai para trás do tronco, em todos os ângulos de perfil e 3/4), `--negativo=saia` (a saia encolhe e as pernas furam),
// `--negativo=rosto` (os olhos afundam atrás da cabeça), `--negativo=mochila` (a mochila e a bolsa vão para a frente do peito), `--negativo=bracofrente` (o braço esticado para a frente vai para dentro/atrás do tronco).
// `--poses correndo,apontando` roda cada pessoa em cada pose da lista (em vez da pose do elenco); no fim sai a COBERTURA de cada regra (quantos raios chegaram a comparar): regra com 0 é vazia nesta rodada. Código de saída 1 se alguma regra falhar (ou, nos negativos, se NADA for acusado).
// Uso (de estudio/): node vetor_vivo/medir_ordem.mjs [--elenco] [--negativo[=saia|rosto|mochila|bracofrente]] [--poses correndo,apontando] [--k 1.12] [--yaws 0,45,90,135,180,225,270,315]
globalThis.document = { createElement: () => ({ width: 0, height: 0, getContext: () => ({ createRadialGradient: () => ({ addColorStop() {} }), createLinearGradient: () => ({ addColorStop() {} }), fillRect() {}, set fillStyle(_) {} }) }) };
const THREE = await import('three');
const { CICLO_CORRER } = await import('./ativos/pessoas_poses.js');
const { criarPessoa3D } = await import('./ativos/pessoa3d.js');
const argv = process.argv.slice(2);
const NEGARG = argv.find((a) => a.startsWith('--negativo')), NEG = NEGARG ? (NEGARG.split('=')[1] || 'braco') : null;
const ELENCO_ = argv.includes('--elenco'), K = argv.includes('--k') ? Number(argv[argv.indexOf('--k') + 1]) : 1.12;
const DEPURA = argv.includes('--depura'); // imprime um raio de exemplo (x, y e as partes atravessadas, de perto para longe) de cada violação
const POSES_ARG = argv.includes('--poses') ? argv[argv.indexOf('--poses') + 1].split(',') : null; // roda cada pessoa em cada pose da lista (em vez da pose do próprio elenco)
const YAWS = argv.includes('--yaws') ? argv[argv.indexOf('--yaws') + 1].split(',').map(Number) : [0, 45, 90, 135, 180, 225, 270, 315];
let elenco = {
  adulto: { genero: 'm', corpo: 'medio', pele: 'trigo', cabelo: { estilo: 'curto', cor: 'castanho' }, roupa: { tipo: 'camiseta-calca', cor: 'laranja', cor2: 'azul', corManga: 'branco' }, aderecos: ['bolsa'], semente: 4 },
  vestido: { genero: 'f', corpo: 'magro', pele: 'ebano', cabelo: { estilo: 'longo', cor: 'preto' }, roupa: { tipo: 'vestido', cor: 'turquesa', cor2: 'magenta' }, cabeca: ['brincos'], semente: 12 },
  crianca: { genero: 'f', corpo: 'crianca', altura: 1.2, pele: 'castanha', cabelo: { estilo: 'trancas', cor: 'preto' }, roupa: { tipo: 'vestido', cor: 'rosa', cor2: 'amarelo' }, aderecos: ['mochila'], semente: 9 },
  jaqueta: { genero: 'm', corpo: 'robusto', pele: 'oliva', cabelo: { estilo: 'topete', cor: 'preto' }, roupa: { tipo: 'casaco-inverno', cor: 'azul', cor2: 'grafite' }, aderecos: ['mochila'], cabeca: ['oculos'], semente: 3 },
};
if (ELENCO_) { const { ELENCO } = await import('./cenas/rua_viva.js'); elenco = ELENCO; }
const poseDe = (cfg) => cfg.pose || 'andando';
const NOMES = new Set(['bolsa', 'alca', 'mochila', 'pele', 'orelha', 'olho', 'nariz', 'boca', 'barba', 'cabelo', 'cabelo-extra', 'oculos', 'fones', 'brincos', 'capacete', 'toque']);
// parte de um mesh: o nome do próprio mesh (acessórios e rosto) ou o grupo mais próximo que a identifica
function parteDe(m) {
  if (NOMES.has(m.name)) return { tipo: m.name, lado: null };
  for (let o = m; o; o = o.parent) {
    const n = o.name || '', l = n.match(/(\d)$/);
    if (/^(ombro|cotovelo|mao)\d$/.test(n)) return { tipo: 'braco', lado: Number(l[1]) };
    if (/^(quadril|joelho|pe)\d$/.test(n)) return { tipo: 'perna', lado: Number(l[1]) };
    if (n === 'aba') return { tipo: 'saia', lado: null };
    if (n === 'cadeira') return { tipo: 'cadeira', lado: null };
    if (n === 'bengala') return { tipo: 'bengala', lado: null };
    if (n === 'cabeca') return { tipo: 'cabeca', lado: null };
    if (n === 'pescoco') return { tipo: 'pescoco', lado: null };
    if (n === 'peito') return { tipo: 'tronco', lado: null };
  }
  return { tipo: '?', lado: null };
}
const CORPO = new Set(['tronco', 'saia', 'alca', 'bolsa', 'mochila']); // referência de "parede do lado da câmera": z do centro do tronco; as demais usam o centro da cabeça
// regras: quem (um ou mais tipos) antes de depois (tipos); `quando(c)` diz em que vistas a regra vale (c: cx = sen yaw, cz = cos yaw, N = {braco, perna})
const REGRAS = [
  { quem: ['braco N'], depois: ['tronco', 'perna N', 'perna F', 'braco F', 'saia', 'bolsa', 'mochila', 'cadeira'], msg: 'o braço do lado da câmera ficou ATRÁS de', quando: (c) => Math.abs(c.cz) >= 0.35 && c.N.braco !== null },
  { quem: ['perna N'], depois: ['perna F'], msg: 'a perna do lado da câmera ficou ATRÁS da outra perna', quando: (c) => Math.abs(c.cz) >= 0.35 && c.N.perna !== null },
  { quem: ['saia'], depois: ['perna N', 'perna F', 'perna *'], msg: 'a perna FUROU a saia (apareceu na frente dela)', quando: () => true },
  { quem: ['tronco'], depois: ['braco F'], msg: 'o tronco ficou ATRÁS de', quando: (c) => Math.abs(c.cz) >= 0.35 && c.N.braco !== null && !c.sentado && !c.bracoFNaFrente },
  { quem: ['tronco'], depois: ['perna F'], msg: 'o tronco ficou ATRÁS de', quando: (c) => Math.abs(c.cz) >= 0.35 && c.N.perna !== null && !c.sentado && !c.pernaFNaFrente }, // sentado, a coxa da perna de lá avança para a frente do tronco; correndo, o joelho alto também
  { quem: ['braco A'], depois: ['tronco'], msg: 'o braço esticado para a frente ficou ATRÁS do tronco visto de frente. Parte:', quando: (c) => c.cx > 0.9 && c.A !== null },
  { quem: ['tronco'], depois: ['braco A'], msg: 'o braço esticado para a frente apareceu NA FRENTE do tronco visto de costas. Parte:', quando: (c) => c.cx < -0.9 && c.A !== null },
  { quem: ['perna *', 'tronco', 'saia'], depois: ['cadeira'], msg: 'a cadeira ficou na frente de', quando: (c) => c.cx > -0.35 },
  { quem: ['cadeira'], depois: ['tronco'], msg: 'o encosto da cadeira devia ficar na frente do tronco visto de costas, mas ficou atrás de', quando: (c) => c.cx < -0.35 },
  { quem: ['tronco'], depois: ['mochila', 'bolsa'], msg: 'a mochila/bolsa ficou na frente do peito visto de frente (devia ficar atrás). Parte:', quando: (c) => c.cx > 0.35 },
  { quem: ['mochila', 'bolsa'], depois: ['tronco'], msg: 'a mochila/bolsa ficou ATRÁS do tronco visto de costas (devia ficar na frente). Parte:', quando: (c) => c.cx < -0.35 },
  { quem: ['alca'], depois: ['tronco'], msg: 'a alça ficou ATRÁS do', quando: () => true },
  // peças ENCAIXADAS na cabeça (olho, nariz, boca, óculos, cachos): metade delas fica dentro da cabeça de propósito, então só conta quando a MAIORIA dos raios que a acertam bate antes na pele (`fracao`)
  { quem: ['olho', 'nariz', 'boca'], depois: ['pele', 'cabelo', 'barba'], msg: 'o rosto ficou escondido atrás de', quando: (c) => c.cx > 0.9, fracao: 0.5 },
  { quem: ['oculos'], depois: ['pele'], msg: 'o óculos ficou escondido atrás da', quando: (c) => c.cx > 0.9, fracao: 0.5 },
  { quem: ['cabelo'], depois: ['pele'], msg: 'a pele apareceu na frente da casca do', quando: () => true, fracao: 0.5 },
  { quem: ['barba'], depois: ['pele'], msg: 'a pele cobriu a barba:', quando: (c) => c.cx > -0.35, fracao: 0.5 },
  { quem: ['capacete', 'toque'], depois: ['cabelo', 'pele'], msg: 'o cabelo/pele apareceu na frente do chapéu:', quando: () => true },
];
const casa = (q, alvo, c) => {
  const [t, l] = alvo.split(' ');
  if (q.tipo !== t) return false;
  if (!l || l === '*') return true;
  if (l === 'A') return c.A !== null && q.lado === c.A; // o braço esticado para a frente
  const idx = c.N[t]; if (idx === null || idx === undefined) return false;
  return q.lado === (l === 'N' ? idx : 1 - idx);
};
const mundoZ = (o) => { const v = new THREE.Vector3(); o.getWorldPosition(v); return v.z; };
let total = 0; const falhas = new Map(), comparacoes = new Map(), dispensas = { braco: 0, perna: 0 };
// instantes (em segundos) de cada pose: andar e correr varrem o ciclo inteiro (12 fases de perfil, menos nos outros ângulos); as poses de braço olham o braço subido, subindo, balançando e descendo
const instantes = (pose, perfil, per) => {
  if (pose === 'andando') return Array.from({ length: perfil ? 12 : 4 }, (_, i) => (i / (perfil ? 12 : 4)) * per);
  if (pose === 'correndo') return Array.from({ length: perfil ? 12 : 6 }, (_, i) => (i / (perfil ? 12 : 6)) * per * CICLO_CORRER);
  if (pose === 'apontando') return [0.6, 1.4, 2.4, 3.4];
  if (pose === 'acenando') return [0.6, 1.0, 1.4, 1.8];
  return [0, 1.5, 3];
};
const entradas = [];
for (const [nome, cfg0] of Object.entries(elenco)) for (const pz of (POSES_ARG || [poseDe(cfg0)])) entradas.push([POSES_ARG ? `${nome}[${pz}]` : nome, cfg0, pz]);
for (const [nome, cfg0, pose] of entradas) {
  const cfg = { ...cfg0, escala: K, acessorio: false }, p0 = criarPessoa3D({ ...cfg, pose });
  for (const yaw of YAWS) {
    const perfil = yaw % 180 === 0;
    for (const t of instantes(pose, perfil, p0.periodo || 1)) {
      const p = criarPessoa3D({ ...cfg, pose }); const w = new THREE.Group(); w.add(p.raiz);
      const rad = (yaw * Math.PI) / 180, c = { cx: Math.sin(rad), cz: Math.cos(rad), N: { braco: null, perna: null }, A: null, bracoFNaFrente: false, pernaFNaFrente: false, sentado: pose === 'sentado' };
      // casos negativos (quebram a regra de propósito)
      const quebra = () => {
        if (NEG === 'braco' && p.juntas.bracos) { w.updateMatrixWorld(true); const z = p.juntas.bracos.map((b) => mundoZ(b.ombro)); const n = z[0] > z[1] ? 0 : 1; if (Math.abs(c.cz) >= 0.35) p.juntas.bracos[n].ombro.position.z -= (n === 0 ? 1 : -1) * 0.5; }
        if (NEG === 'saia' && p.juntas.aba) p.juntas.aba.scale.set(0.45, 1, 0.45);
        if (NEG === 'rosto') p.raiz.traverse((o) => { if (o.name === 'olho' && o.isGroup) o.position.x -= 0.12; });
        if (NEG === 'bracofrente' && c.A !== null) { const b = p.juntas.bracos[c.A]; b.ombro.position.x -= 0.5; b.ombro.position.z *= 0.2; } // o braço esticado vai para dentro/atrás do tronco
        if (NEG === 'mochila') p.raiz.traverse((o) => { if (o.isMesh && (o.name === 'mochila' || o.name === 'bolsa')) o.position.x += 0.8; });
      };
      p.animar(t, pose, { yaw }); w.updateMatrixWorld(true);
      // braço esticado para a frente (mão a mais de 20 cm à frente do ombro, no referencial do corpo) e pernas/braços de lá que passam à frente do tronco (medidos ANTES de qualquer caso negativo)
      const noCorpo = (o) => p.juntas.corpo.worldToLocal(o.getWorldPosition(new THREE.Vector3()));
      const dxB = p.juntas.bracos.map((b) => noCorpo(b.mao).x - noCorpo(b.ombro).x), dxJ = p.juntas.pernas.map((q) => noCorpo(q.joelho).x - noCorpo(q.hip).x);
      c.A = dxB[0] > 0.2 || dxB[1] > 0.2 ? (dxB[0] >= dxB[1] ? 0 : 1) : null;
      quebra(); w.updateMatrixWorld(true);
      const zs = (arr, g) => arr.map((q) => mundoZ(q[g]));
      const zo = zs(p.juntas.bracos, 'ombro'), zq = zs(p.juntas.pernas, 'hip');
      c.N.braco = Math.abs(zo[0] - zo[1]) < 0.12 ? null : (zo[0] > zo[1] ? 0 : 1); c.N.perna = Math.abs(zq[0] - zq[1]) < 0.06 ? null : (zq[0] > zq[1] ? 0 : 1);
      c.bracoFNaFrente = c.N.braco !== null && dxB[1 - c.N.braco] > 0.2; c.pernaFNaFrente = c.N.perna !== null && dxJ[1 - c.N.perna] > 0.5 * p.medidas.coxa;
      if (Math.abs(c.cz) >= 0.35) { if (c.bracoFNaFrente) dispensas.braco++; if (c.pernaFNaFrente) dispensas.perna++; }
      const zTorso = mundoZ(p.juntas.tronco), zCab = mundoZ(p.juntas.cabeca);
      const b = new THREE.Box3().setFromObject(p.raiz), rc = new THREE.Raycaster(); rc.ray.direction.set(0, 0, -1);
      const nx = 70, ny = 110, viol = new Map(), cobertos = new Map(), exemplo = new Map();
      for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
        const x = b.min.x + ((i + 0.5) / nx) * (b.max.x - b.min.x), y = b.min.y + ((j + 0.5) / ny) * (b.max.y - b.min.y);
        rc.ray.origin.set(x, y, 20);
        const hits = rc.intersectObject(p.raiz, true); if (hits.length < 2) continue;
        const partes = []; for (const h of hits) { if (h.object.name === 'sombra') continue; partes.push({ ...parteDe(h.object), z: 20 - h.distance }); }
        // só a parede do lado da câmera conta como 'cobrindo' (z do ponto de entrada acima do centro da peça): um raio que passa logo abaixo da barra de um lado e bate na parede de trás não é cobertura
        const primeira = (alvo, cobre) => partes.findIndex((q) => casa(q, alvo, c) && (!cobre || q.z > (CORPO.has(q.tipo) ? zTorso : zCab)));
        for (const R of REGRAS) {
          if (!R.quando(c)) continue;
          for (const qs of R.quem) {
            const iq = primeira(qs, true); if (iq < 0) continue;
            cobertos.set(qs + '|' + R.msg, (cobertos.get(qs + '|' + R.msg) || 0) + 1);
            for (const alvo of R.depois) { if (alvo === qs) continue; const ia = primeira(alvo, false); if (ia >= 0) { const kc = `${qs} antes de ${alvo}`; comparacoes.set(kc, (comparacoes.get(kc) || 0) + 1); } if (ia >= 0 && ia < iq) { const k = `${qs} antes de ${alvo} | ${R.msg} ${alvo} | ${R.fracao ?? 0} | ${qs}|${R.msg}`; viol.set(k, (viol.get(k) || 0) + 1); if (DEPURA && !exemplo.has(k)) exemplo.set(k, `x ${x.toFixed(3)} y ${y.toFixed(3)} t ${t.toFixed(2)}: ` + partes.map((q) => `${q.tipo}${q.lado ?? ''}@z${q.z.toFixed(3)}`).join(' > ')); } }
          }
        }
      }
      total++;
      for (const [k, n] of viol) { const [regra, texto, fr, chaveQ] = k.split(' | '); if (n < 4 || n / (cobertos.get(chaveQ) || 1) < Number(fr)) continue; const chave = `${nome} yaw ${yaw}: ${texto} (regra: ${regra})`; const a = falhas.get(chave) || { n: 0, fases: 0 }; a.n = Math.max(a.n, n); a.fases++; if (DEPURA && !a.ex) a.ex = exemplo.get(k); falhas.set(chave, a); }
    }
  }
  void p0;
}
const lista = [...falhas.entries()];
console.log(`${total} combinações (pessoa x yaw x fase) conferidas em ${YAWS.length} ângulos, ${lista.length} violação(ões) distintas${NEG ? ' [caso negativo: ' + NEG + ']' : ''}`);
for (const [k, a] of lista.slice(0, 60)) console.log(`  ${k} — até ${a.n} raios, em ${a.fases} fase(s)${a.ex ? '\n      exemplo: ' + a.ex : ''}`);
if (lista.length > 60) console.log(`  ... e mais ${lista.length - 60}`);
// cobertura: para cada par de regra (quem antes de depois), quantos raios chegaram a comparar; 0 = regra vazia nesta rodada (nada foi conferido por ela)
const pares = REGRAS.flatMap((R) => R.quem.flatMap((qs) => R.depois.filter((a) => a !== qs).map((a) => `${qs} antes de ${a}`)));
const vazias = [...new Set(pares)].filter((k) => !comparacoes.get(k));
console.log(`cobertura: ${[...new Set(pares)].length - vazias.length} de ${[...new Set(pares)].length} pares de regra compararam algum raio; ${vazias.length} vazios nesta rodada${vazias.length ? ': ' + vazias.join(', ') : ''}`);
console.log(`instantes dispensados da regra do tronco (membro de lá legitimamente à frente, só vistas de perfil/3/4): ${dispensas.braco} de braço, ${dispensas.perna} de perna`);
process.exit(NEG ? (lista.length ? 0 : 1) : (lista.length ? 1 : 0));
