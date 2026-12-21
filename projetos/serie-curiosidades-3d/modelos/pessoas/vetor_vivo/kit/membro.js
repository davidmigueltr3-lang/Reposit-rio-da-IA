// Membro CONTÍNUO de dois segmentos (braço, perna, tentáculo, tubo que dobra): UMA malha só, que dobra na articulação sem emenda.
//
// Por que existe: braço e perna feitos de duas peças rígidas (coxa + canela) mostram a emenda de boneco de madeira: a ponta redonda
// de uma peça aparece sobre a outra, e a faixa de luz e a sombra de cada peça param no meio do joelho. Aqui a linha central é uma
// curva que passa pela articulação com um canto arredondado, a largura segue um perfil suave (Hermite) ao longo do comprimento todo e
// as faixas de sombra e de luz correm junto da linha central, então atravessam a dobra sem quebrar. O contorno do lado de dentro da
// dobra é limitado pelo raio de curvatura (sem dobrar sobre si mesmo), e o lado de fora fica redondo, como um joelho de verdade.
//
// Uso:
//   const m = membroContinuo({ L1: coxa, L2: canela, est: [[0, w0], [0.5, w1], [1, w2]], cor: PELE.trigo, forca: 0.4 });
//   pai.add(m.raiz);                 // origem no topo (quadril, ombro), o membro pende para -y
//   m.dobrar(rad(angulo));           // dentro de animar(t): ângulo do 2º segmento em relação ao 1º (o mesmo de pivo.rotation.z)
//   faixas: 'ricas' (3 tons e faixa de luz, para ativos detalhados) ou 'simples' (base + uma sombra, o estilo chapado dos personagens)
//   vincos: [[s, espessura, op?, cor?, reta?], ...]  dobras de tecido ou pele (cotovelo, joelho, punho) e faixas de roupa: atravessam o membro
//                                    na altura s (comprimento desde o topo), seguem a dobra e ficam sempre dentro da silhueta. Sem cor, é
//                                    a sombra do membro em forma de lente (grossa no meio, fina nas pontas); com `cor`, uma faixa dessa cor
//                                    (`reta`: espessura constante, como uma listra de traje; senão lente)
//   m.fim()                          // [x, y] do ponto final (tornozelo, pulso) no quadro do topo
// est = [[t, largura], ...] com t de 0 (topo) a 1 (ponta), ao longo do comprimento todo L1 + L2 (perfil Hermite com tangente contínua).
// luz: +1 a luz vem do lado +x do membro pendurado (frente de quem olha para +x); -1 do lado -x.
// As malhas são mutáveis (a geometria é atualizada a cada dobrar); a caixa e a esfera de corte são recalculadas junto.
import * as THREE from 'three';
import { tons, mistura } from './cor.js';

const lim = (x, a, b) => Math.min(b, Math.max(a, x));

// Hermite de largura por estações [[t, w]] (a mesma curva suave de pessoas_forma.larguraEm, sem quinas)
function larguraEm(est, t) {
  const n = est.length;
  if (t <= est[0][0]) return est[0][1];
  if (t >= est[n - 1][0]) return est[n - 1][1];
  let i = 0;
  while (i < n - 2 && t > est[i + 1][0]) i++;
  const [t0, w0] = est[i], [t1, w1] = est[i + 1], h = t1 - t0, u = (t - t0) / h;
  const tg = (k) => (k <= 0 ? (est[1][1] - est[0][1]) / (est[1][0] - est[0][0]) : k >= n - 1 ? (est[n - 1][1] - est[n - 2][1]) / (est[n - 1][0] - est[n - 2][0]) : (est[k + 1][1] - est[k - 1][1]) / (est[k + 1][0] - est[k - 1][0]));
  const m0 = tg(i) * h, m1 = tg(i + 1) * h, u2 = u * u, u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * w0 + (u3 - 2 * u2 + u) * m0 + (-2 * u3 + 3 * u2) * w1 + (u3 - u2) * m1;
}

// faixas de volume, da borda de sombra (-1) à borda de luz (+1): [u0, u1, tom, quanto]; "tom" mistura a base com sombra ou luz
const FAIXAS_RICAS = [
  [-1.0, -0.46, 'sombra', 0.65],
  [-0.46, 0.02, 'sombra', 0.26],
  [0.02, 0.74, 'base', 0],
  [0.74, 0.88, 'luz', 0.85],
  [0.88, 1.0, 'base', 0],
];
// SIMPLES: cor base e UMA faixa de sombra no lado de trás (o desenho chapado dos personagens da referência: uma cor, uma sombra, nada de faixa de luz)
const FAIXAS_SIMPLES = [
  [-1.0, -0.34, 'sombra', 0.42],
  [-0.34, 1.0, 'base', 0],
];
export const FAIXAS_DO_MEMBRO = { ricas: FAIXAS_RICAS, simples: FAIXAS_SIMPLES };

export function membroContinuo({ L1, L2, est, cor, luz = 1, forca = 0.3, raio, capTopo = true, capBase = true, op = 1, nome = 'membro', vincos = [], faixas = 'ricas' }) {
  const FAIXAS = FAIXAS_DO_MEMBRO[faixas] || FAIXAS_RICAS;
  const t = tons(cor), Ltot = L1 + L2, wJ = larguraEm(est, L1 / Ltot);
  const w0 = larguraEm(est, 0), wN = larguraEm(est, 1);
  const r = lim(raio ?? wJ * 0.62, 1e-3, 0.46 * Math.min(L1, L2)); // raio do canto na articulação (maior que a meia-largura: o lado de dentro dobra sem quina)

  // linhas de amostragem: [s (comprimento desde o topo; negativo e > Ltot são as pontas redondas), largura]
  const linhas = [];
  if (capTopo) for (const a of [90, 75, 60, 45, 30, 15]) linhas.push({ s: -(w0 / 2) * Math.sin((a * Math.PI) / 180), w: w0 * Math.cos((a * Math.PI) / 180) });
  const n1 = 7, n2 = 13, n3 = 7;
  for (let i = 0; i < n1; i++) linhas.push({ s: ((L1 - r) * i) / n1 });
  for (let i = 0; i < n2; i++) linhas.push({ s: L1 - r + (2 * r * i) / (n2 - 1) });
  for (let i = 1; i <= n3; i++) linhas.push({ s: L1 + r + ((L2 - r) * i) / n3 });
  if (capBase) for (const a of [15, 30, 45, 60, 75, 90]) linhas.push({ s: Ltot + (wN / 2) * Math.sin((a * Math.PI) / 180), w: wN * Math.cos((a * Math.PI) / 180) });
  for (const l of linhas) if (l.w === undefined) l.w = larguraEm(est, lim(l.s / Ltot, 0, 1));
  const R = linhas.length, B = FAIXAS.length;

  // cores por vértice: faixa (sombra/base/luz) + degradê ao longo do comprimento (o mesmo de forma.pintar com 'v')
  const cBase = new THREE.Color(t.base), cLuz = new THREE.Color(t.luz), cSombra = new THREE.Color(t.sombra);
  const corDaFaixa = FAIXAS.map(([, , tom, q]) => new THREE.Color(tom === 'sombra' ? mistura(t.base, t.sombra, q) : tom === 'luz' ? mistura(t.base, t.luz, q) : t.base));
  const posicao = new Float32Array(R * B * 2 * 3), cores = new Float32Array(R * B * 2 * 3), indice = [];
  const tmp = new THREE.Color();
  for (let b = 0; b < B; b++) {
    for (let i = 0; i < R; i++) {
      const f = lim(linhas[i].s / Ltot, 0, 1), k = (f - 0.5) * 2 * forca;
      tmp.copy(corDaFaixa[b]);
      if (k < 0) tmp.lerp(cLuz, -k); else tmp.lerp(cSombra, k);
      for (let lado = 0; lado < 2; lado++) {
        const v = (b * R + i) * 2 + lado;
        cores[v * 3] = tmp.r; cores[v * 3 + 1] = tmp.g; cores[v * 3 + 2] = tmp.b;
      }
      if (i < R - 1) { const a = (b * R + i) * 2; indice.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    }
  }
  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.BufferAttribute(posicao, 3));
  geom.setAttribute('color', new THREE.BufferAttribute(cores, 3));
  geom.setIndex(indice);
  const malha = new THREE.Mesh(geom, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, transparent: op < 1, opacity: op }));
  malha.frustumCulled = false; // a geometria muda a cada quadro: a esfera de corte do instante 0 cortaria o membro que sai dela
  malha.name = nome;
  const raiz = new THREE.Group();
  raiz.name = nome + '-raiz';
  raiz.add(malha);

  // vincos: uma malha translúcida por vinco (lente: grossa no meio, fina nas pontas), com 9 colunas de largura
  const NC = 9, vs = vincos.map(([sv, esp, opv, corV, reta]) => {
    const g = new THREE.BufferGeometry(), pos = new Float32Array(NC * 2 * 3), idx = [];
    for (let j = 0; j < NC - 1; j++) { const a = j * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setIndex(idx);
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: new THREE.Color(corV ? tons(corV).base : t.sombra), side: THREE.DoubleSide, transparent: (opv ?? 0.5) < 1, opacity: opv ?? 0.5, depthWrite: false }));
    m.frustumCulled = false;
    raiz.add(m);
    return { sv, esp, pos, g, reta: !!reta };
  });

  const sinal = luz >= 0 ? 1 : -1;
  let fimXY = [0, -Ltot];
  function dobrar(theta = 0) {
    const u2x = Math.sin(theta), u2y = -Math.cos(theta); // direção do 2º segmento (o 1º aponta para -y)
    const Kx = 0, Ky = -L1, Ax = Kx + L2 * u2x, Ay = Ky + L2 * u2y;
    fimXY = [Ax, Ay];
    const Pax = 0, Pay = Ky + r, Pbx = Kx + r * u2x, Pby = Ky + r * u2y; // Pa = K - u1 r (u1 = (0,-1)), Pb = K + u2 r
    // ponto da linha central em s (comprimento desde o topo), direção, e o lado de dentro da dobra com o deslocamento máximo sem dobrar sobre si
    const centro = (s) => {
      let cx, cy, tx, ty, inner = 0, dmax = Infinity;
      if (s < 0) { cx = 0; cy = -s; tx = 0; ty = -1; } // ponta de cima: prolonga o 1º segmento para trás
      else if (s <= L1 - r) { cx = 0; cy = -s; tx = 0; ty = -1; }
      else if (s < L1 + r) {
        const u = (s - (L1 - r)) / (2 * r), v = 1 - u;
        cx = v * v * Pax + 2 * u * v * Kx + u * u * Pbx; cy = v * v * Pay + 2 * u * v * Ky + u * u * Pby;
        const dx = u * u2x, dy = -v + u * u2y; // direção ~ (1-u) u1 + u u2
        const dl = Math.hypot(dx, dy) || 1;
        tx = dx / dl; ty = dy / dl;
        // curvatura do canto: B' = 2 r [(1-u) u1 + u u2], B'' = 2 r (u2 - u1)
        const bx = 2 * r * dx, by = 2 * r * dy, cxx = 2 * r * u2x, cyy = 2 * r * (u2y + 1);
        const cruz = bx * cyy - by * cxx, kap = Math.abs(cruz) / Math.max(1e-9, Math.pow(Math.hypot(bx, by), 3));
        if (kap > 1e-6) { inner = cruz > 0 ? 1 : -1; dmax = 0.9 / kap; }
      } else { const d = s - L1; cx = Kx + u2x * d; cy = Ky + u2y * d; tx = u2x; ty = u2y; } // 2º segmento e a ponta de baixo
      return { cx, cy, nx: -ty * sinal, ny: tx * sinal, inner, dmax };
    };
    // deslocamento d (assinado; > 0 é o lado da luz) com o lado de dentro limitado pelo raio de curvatura
    const desloc = (d, c) => (c.inner && (sinal > 0 ? d : -d) * c.inner > 0 && Math.abs(d) > c.dmax ? Math.sign(d) * c.dmax : d);
    for (let i = 0; i < R; i++) {
      const { s, w } = linhas[i], c = centro(s);
      for (let b = 0; b < B; b++) {
        for (let lado = 0; lado < 2; lado++) {
          const d = desloc((FAIXAS[b][lado] * w) / 2, c), v = (b * R + i) * 2 + lado;
          // uma rampa mínima de profundidade ao longo do comprimento: onde a dobra funda o membro sobre si mesmo (joelho a 120 graus),
          // o segmento de baixo cobre o de cima por inteiro, em vez de as faixas dos dois brigarem no mesmo plano
          posicao[v * 3] = c.cx + c.nx * d; posicao[v * 3 + 1] = c.cy + c.ny * d; posicao[v * 3 + 2] = lim(s / Ltot, 0, 1) * 0.0004;
        }
      }
    }
    for (const vc of vs) {
      const w = larguraEm(est, lim(vc.sv / Ltot, 0, 1)) * (vc.reta ? 1 : 0.9); // faixa reta cobre a largura toda; a lente fica um pouco para dentro
      for (let j = 0; j < NC; j++) {
        const u = -1 + (2 * j) / (NC - 1), th = (vc.esp / 2) * (vc.reta ? 1 : 1 - u * u * 0.85); // meia espessura nesta coluna (lente ou faixa reta)
        for (let lado = 0; lado < 2; lado++) {
          const s = vc.sv + (lado ? th : -th), c = centro(s), d = desloc((u * w) / 2, c), v = j * 2 + lado;
          vc.pos[v * 3] = c.cx + c.nx * d; vc.pos[v * 3 + 1] = c.cy + c.ny * d; vc.pos[v * 3 + 2] = lim(vc.sv / Ltot, 0, 1) * 0.0004 + 0.0002;
        }
      }
      vc.g.attributes.position.needsUpdate = true;
      vc.g.computeBoundingBox(); vc.g.computeBoundingSphere();
    }
    geom.attributes.position.needsUpdate = true;
    geom.computeBoundingBox();
    geom.computeBoundingSphere();
  }
  dobrar(0);
  return { raiz, malha, dobrar, fim: () => fimXY.slice(), joelho: () => [0, -L1], L1, L2, largura: wJ };
}
