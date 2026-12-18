// Apoio da família `espaco` (v2): matemática de esfera, formas e CENÁRIO que se repetem (céu estrelado, órbita tracejada, halo que
// respira, brilhos que cintilam, câmera em loop). Tudo aqui usa as receitas do kit (recortar, pontos, nuvem, estrela4, haloEmAneis...).
// Não é um ativo. Importa só ../kit/* e three (contrato).
import * as THREE from 'three';
import { COR, tons, mistura } from '../kit/cor.js';
import { circulo, elipse, retangulo, poligono, caminho, traco, grupo, pivo, halo, rad } from '../kit/forma.js';
import { recortar, brilho, arco, pontos, nuvem, estrela4, haloEmAneis } from '../kit/detalhe.js';
import { aleatorio } from '../kit/aleatorio.js';
import { ease, ciclo, vaiEVolta } from '../kit/anim.js';
import { marcarCamada, marcarSolto } from '../kit/camadas.js'; // separa o cenário (fundo, ambiente, chão) da peça

export const TAU = Math.PI * 2;
export const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const suave = (a, b, x) => ease.suave(lim((x - a) / (b - a)));
export const mod = (a, n) => ((a % n) + n) % n;
export const T = (hex) => tons(hex);
export const luzDe = (c) => tons(c.luz);
export const sobraDe = (c) => tons(c.sombra);
// seno que fecha em loop: k ciclos a cada P segundos (k inteiro => o último instante encosta no primeiro)
export const senP = (t, P, k = 1, fase = 0) => Math.sin(TAU * ((k * t) / P) + fase);
export const cosP = (t, P, k = 1, fase = 0) => Math.cos(TAU * ((k * t) / P) + fase);
// 0..1 suave e periódico (sobe e desce com ease), k vezes por P, com fase em fração de ciclo
export const pulso = (t, P, k = 1, fase = 0) => vaiEVolta(((k * t) / P + fase) * 2, 2, ease.inOut);
export const graus = (r) => (r * 180) / Math.PI;

// ---------------------------------------------------------------- opacidade animável (material próprio por malha)
export function soltar(obj) {
  obj.traverse((o) => {
    if (o.isMesh && !o.userData.solto) { o.material = o.material.clone(); o.material.transparent = true; o.userData.solto = true; o.userData.op0 = o.material.opacity; }
  });
  return obj;
}
export function opacidade(obj, k) {
  obj.traverse((o) => { if (o.isMesh && o.userData.solto) o.material.opacity = o.userData.op0 * k; });
}

// ---------------------------------------------------------------- esfera: projeção de elipses na superfície que gira
export function arcoPts(cx, cy, rx, ry, a0, a1, n = 32) {
  const p = [];
  for (let i = 0; i <= n; i++) { const a = rad(a0 + ((a1 - a0) * i) / n); p.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]); }
  return p;
}
// Setor de anel (coroa) de r0 a r1, do ângulo a0 ao a1 (graus). Uma malha só: serve para anéis, tracejados e arcos de luz.
export function arcoAnel(r0, r1, a0, a1, cor, o = {}, n = 48) {
  return poligono([...arcoPts(0, 0, r1, r1, a0, a1, n), ...arcoPts(0, 0, r0, r0, a1, a0, n)], cor, o);
}
// Decomposição de uma matriz 2x2 [[a,b],[c,d]] = R(theta) * diag(s1,s2) * R(phi), conferida contra M*M^T.
export function svd2(a, b, c, d) {
  const E = (a + d) / 2, F = (a - d) / 2, G = (c + b) / 2, H = (c - b) / 2;
  const Q = Math.hypot(E, H), Rr = Math.hypot(F, G);
  return { s1: Q + Rr, s2: Math.abs(Q - Rr), theta: (Math.atan2(H, E) + Math.atan2(G, F)) / 2 };
}
// Prende um desenho de raio 1 (círculo ou grupo) à superfície de uma esfera de raio R vista de frente. lon/lat em graus; A e B são
// meias-medidas leste-oeste e norte-sul NA SUPERFÍCIE (mesma unidade de R); incl = inclinação do polo para quem olha (rad).
// Devolve atualizar(dLon). Tudo é calculado de lon+dLon: função pura, sem estado (o que está atrás só fica invisível).
// O desenho passa do limbo e é cortado por recortar() na esfera, então não precisa encolher.
export function sobreEsfera(R, obj, { lon = 0, lat = 0, A = 0.1, B = A, incl = 0 } = {}) {
  const f = rad(lat), cf = Math.cos(f), sf = Math.sin(f), ci = Math.cos(incl), si = Math.sin(incl);
  const amax = Math.max(A, B) / R;
  return (dLon = 0) => {
    const l = rad(lon + dLon), cl = Math.cos(l), sl = Math.sin(l);
    const nz = sf * si + cf * cl * ci;
    obj.visible = nz > -amax * 0.55;
    obj.position.x = R * cf * sl;
    obj.position.y = R * (sf * ci - cf * cl * si);
    const { s1, s2, theta } = svd2(A * cl, -B * sf * sl, A * sl * si, B * (cf * ci + sf * cl * si));
    obj.rotation.z = theta;
    obj.scale.set(Math.max(s1, 1e-4), Math.max(s2, 1e-4), 1);
  };
}
// Crescente exato: a parte do disco de raio R que fica FORA do círculo de raio R2 centrado em (dx, dy).
export function crescente(R, dx, dy, R2, cor, o = {}, n = 56) {
  const d = Math.hypot(dx, dy), th = Math.atan2(dy, dx);
  const a = (R * R - R2 * R2 + d * d) / (2 * d), h = Math.sqrt(Math.max(1e-9, R * R - a * a));
  const phi = Math.atan2(h, a);
  const pts = [];
  for (let i = 0; i <= n; i++) { const ang = th + phi + ((TAU - 2 * phi) * i) / n; pts.push([R * Math.cos(ang), R * Math.sin(ang)]); }
  const psi = Math.acos(lim((R2 * R2 + d * d - R * R) / (2 * R2 * d), -1, 1));
  const c2 = [];
  for (let i = 0; i <= n; i++) { const ang = th + Math.PI + psi * ((2 * i) / n - 1); c2.push([dx + R2 * Math.cos(ang), dy + R2 * Math.sin(ang)]); }
  const fim = pts[pts.length - 1];
  if (Math.hypot(c2[0][0] - fim[0], c2[0][1] - fim[1]) > Math.hypot(c2[n][0] - fim[0], c2[n][1] - fim[1])) c2.reverse();
  return poligono([...pts, ...c2], cor, o);
}
// Faixa de latitude (lat0 < lat1, graus) de uma esfera de raio R, mais larga que o disco (o recorte da esfera acaba o desenho).
// incl > 0 curva os paralelos como numa esfera vista de cima; amp/k/fase fazem a borda ondular.
export function faixaEsfera(R, lat0, lat1, cor, { incl = 0, amp = 0, k = 3, fase = 0, n = 56, ext = 1.3, ...o } = {}) {
  const ci = Math.cos(incl), si = Math.sin(incl);
  const borda = (latG, x, fs) => {
    const f = rad(latG), cf = Math.cos(f), sf = Math.sin(f), rr = R * cf;
    return R * sf * ci - Math.sqrt(Math.max(0, rr * rr - Math.min(x * x, rr * rr))) * si + amp * R * Math.sin((k * Math.PI * x) / R + fs);
  };
  const topo = [], base = [];
  for (let i = 0; i <= n; i++) { const x = -ext * R + (2 * ext * R * i) / n; topo.push([x, borda(lat1, x, fase)]); base.push([x, borda(lat0, x, fase + 0.7)]); }
  return poligono([...topo, ...base.reverse()], cor, o);
}
// Fita ao longo de uma curva (caudas, braços de galáxia, fluxos). curva(s) -> [x, y]; largura(s) -> espessura.
export function cinta(curva, largura, n, cor, o = {}) {
  const c = [];
  for (let i = 0; i <= n; i++) c.push(curva(i / n));
  const e = [], d = [];
  for (let i = 0; i <= n; i++) {
    const a = c[Math.max(0, i - 1)], b = c[Math.min(n, i + 1)];
    const tx = b[0] - a[0], ty = b[1] - a[1], L = Math.hypot(tx, ty) || 1;
    const nx = -ty / L, ny = tx / L, w = largura(i / n) / 2;
    e.push([c[i][0] - nx * w, c[i][1] - ny * w]);
    d.push([c[i][0] + nx * w, c[i][1] + ny * w]);
  }
  return poligono([...e, ...d.reverse()], cor, o);
}
// Mancha irregular e suave (rocha, nuvem de gás): raio com harmônicos aleatórios. R é o gerador aleatorio().
export function mancha(raio, R, cor, o = {}, { irreg = 0.18, harm = 4, n = 44 } = {}) {
  const ph = [], am = [];
  for (let k = 0; k < harm; k++) { ph.push(R.faixa(0, TAU)); am.push((irreg * R.faixa(0.5, 1)) / (1 + k * 0.6)); }
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = (TAU * i) / n;
    let r = 1;
    for (let k = 0; k < harm; k++) r += am[k] * Math.sin((k + 2) * a + ph[k]);
    pts.push([raio * r * Math.cos(a), raio * r * Math.sin(a)]);
  }
  return poligono(pts, cor, o);
}
// Cratera de raio 1 (escale o grupo): sombra em volta, aro claro, fundo escuro deslocado para a luz e o lado claro do fundo.
export function crateraRica(tom, grande = false) {
  const g = grupo('cratera');
  g.add(circulo(1.1, tons(tom.sombra), { grad: 'liso', op: 0.3 }));
  g.add(circulo(1, tons(tom.luz), { grad: 'd', forca: 0.4, z: 0.001 }));
  g.add(circulo(0.8, tons(tom.sombra), { x: -0.09, y: 0.09, grad: 'v', forca: 0.5, z: 0.002 }));
  g.add(circulo(0.46, tons(tom.base), { x: 0.2, y: -0.2, grad: 'd', forca: 0.4, z: 0.003 }));
  if (grande) { g.add(circulo(0.2, tons(tom.luz), { x: 0.02, y: -0.02, grad: 'd', forca: 0.4, z: 0.004 })); g.add(arco(0.86, 0.95, 120, 200, tons(tom.luz), { op: 0.8, z: 0.004 })); }
  return g;
}

// ---------------------------------------------------------------- corpo esférico com volume (planeta, lua, estrela)
// Tudo que fica dentro é recortado pelo disco (sem contorno): iluminada, camadas que giram (prender), camadas fixas (fixo),
// crescente de sombra, fio de luz de borda e brilho especular. Usa: const c = corpoEsferico(...); c.prender(...); const g = c.montar();
export function corpoEsferico(r, cor, { luz = [-0.5, 0.55], incl = 12, eixo = 0, sombra = 0.46, especular = true, borda = true, corBorda = null } = {}) {
  const t = tons(cor), [lx, ly] = luz, ang = graus(Math.atan2(ly, lx));
  const base = circulo(r, tons(t.sombra), { grad: 'liso' });
  const giro = grupo('giro', [], { rot: eixo, z: 0.02 });
  // a luz (iluminada, crescentes de sombra, fio de borda e especular) fica num grupo só: girar luzG gira a direção da luz
  const luzG = grupo('luz', [], { z: 0 });
  luzG.add(circulo(r * 0.97, cor, { x: lx * r * 0.14, y: ly * r * 0.14, grad: 'r', forca: 0.55 }));
  const filhos = [luzG, giro];
  const fts = [];
  let zi = 0.0004;
  const api = {
    r, giro, luzG, incl: rad(incl), angLuz: ang,
    prender(obj, lon, lat, A, B = A) { obj.position.z = zi; zi += 0.0016; giro.add(obj); fts.push(sobreEsfera(r, obj, { lon, lat, A, B, incl: rad(incl) })); return obj; },
    fixo(obj) { filhos.push(obj); return obj; },
    girar(dLon) { fts.forEach((f) => f(dLon)); },
    montar() {
      const sh = grupo('sombras', [], { z: 0.3 });
      if (sombra > 0) {
        sh.add(crescente(r, lx * 0.62 * r, ly * 0.62 * r, r * 1.07, tons(COR.roxo.sombra), { grad: 'liso', op: sombra }));
        sh.add(crescente(r, lx * 0.3 * r, ly * 0.3 * r, r * 1.03, tons(COR.tinta.base), { grad: 'liso', op: sombra * 0.55, z: 0.001 }));
      }
      if (borda) sh.add(arco(r * 0.86, r * 0.95, ang - 42, ang + 42, corBorda || tons(t.luz), { op: 0.75, z: 0.02 }));
      luzG.add(sh);
      if (especular) { const e = brilho(r * 0.2, { x: lx * r * 0.52, y: ly * r * 0.52, rot: 40 }); e.position.z = 0.5; luzG.add(e); }
      return recortar(base, filhos);
    },
  };
  return api;
}

// ---------------------------------------------------------------- cenário: céu estrelado, brilhos, halo que respira, órbita tracejada
// Pontilhado em 3 tamanhos (grupos com fases diferentes cintilam por opacidade), bokeh grande translúcido e brilhos de 4 pontas
// que pulsam com ease, cada um em fase própria. Devolve { raiz, animar(t) }. periodo = loop em segundos.
export function ceuEstrelado(semente, { w = 20, h = 12, cores = [COR.branco, COR.ciano, COR.azul, COR.anil], quentes = [COR.amarelo, COR.rosa], escala = 1, brilhos = 5, bokeh = 2, periodo = 12, z = 0, corBokeh = [COR.anil, COR.roxo, COR.azul], n = 1, neblina = null } = {}) {
  const R = aleatorio(semente), raiz = marcarCamada(grupo('ceu', [], { z }), 'fundo'); // o céu inteiro é a camada de fundo (kit/camadas.js)
  const grupos = [];
  const add = (num, rMin, rMax, cs, op, k, z0) => {
    for (let q = 0; q < 2; q++) {
      const p = pontos(Math.round(num * n / 2), R.inteiro(1, 99999), cs, { w, h, rMin: rMin * escala, rMax: rMax * escala, op: 0.98, z: z0 + q * 0.001 });
      raiz.add(p);
      grupos.push({ p, op: op, k, fase: q * Math.PI + R.faixa(0, 1.4) });
    }
  };
  const frios = [...cores.map((c) => c.luz), COR.branco.base];
  add(60, 0.02, 0.04, frios, 1, 2, 0);
  add(30, 0.04, 0.075, frios, 1, 1, 0.002);
  add(10, 0.08, 0.12, [COR.branco.base, ...quentes.map((c) => c.luz)], 1, 1, 0.004);
  // bokeh em duas escalas: círculos grandes e translúcidos, e círculos pequenos
  const bk = [];
  for (let i = 0; i < bokeh; i++) {
    const g = pontos(Math.round((i ? 12 : 6) * n), R.inteiro(1, 99999), corBokeh, { w, h, rMin: i ? 0.1 * escala : 0.4 * escala, rMax: i ? 0.22 * escala : 0.9 * escala, op: i ? 0.3 : 0.14, z: -0.01 - i * 0.001 });
    raiz.add(g); bk.push(g);
  }
  // neblina colorida atrás das estrelas: 3 famílias de matiz em blobs bem translúcidos
  if (neblina) neblina.forEach((c, i) => raiz.add(nuvem(Math.round(30 * n), R.inteiro(1, 99999), c, { w: w * 0.7, h: h * 0.55, rMin: 0.22 * escala, rMax: 0.7 * escala, op: 0.1, x: R.faixa(-w * 0.2, w * 0.2), y: R.faixa(-h * 0.2, h * 0.2), z: -0.03 - i * 0.002 })));
  const pisca = [];
  for (let i = 0; i < brilhos; i++) {
    const r = R.faixa(0.12, 0.3) * escala * (i < 2 ? 1.5 : 1);
    const s = estrela4(r, i % 3 === 0 ? tons(COR.amarelo.luz) : tons(COR.branco.base), { x: R.faixa(-w / 2, w / 2) * 0.9, y: R.faixa(-h / 2, h / 2) * 0.9, z: 0.01 + i * 0.001 });
    raiz.add(s); pisca.push({ s, fase: R.n(), k: R.inteiro(1, 3) });
  }
  return {
    raiz,
    animar: (t) => {
      grupos.forEach((g) => { g.p.material.opacity = 0.42 + 0.58 * (0.5 + 0.5 * senP(t, periodo, g.k, g.fase)); });
      bk.forEach((b, i) => { b.position.x = 0.25 * senP(t, periodo, 1, i * 1.9); b.position.y = 0.18 * senP(t, periodo, 1, 0.7 + i); });
      pisca.forEach((p) => { const k = 0.18 + 0.82 * pulso(t, periodo, p.k, p.fase); p.s.scale.setScalar(k); p.s.rotation.z = rad(18 * (k - 0.5)); });
    },
  };
}

// Halo em anéis que respira: cada anel atrasa em relação ao de dentro (ação sobreposta). cor pode ser uma lista (anéis em tons alternados).
export function haloRespirando(r, n, cor, op, { z = -0.4, periodo = 12, amp = 0.05, x = 0, y = 0 } = {}) {
  const cores = Array.isArray(cor) ? cor : [cor];
  const g = marcarSolto(grupo('halo-aneis', [], { x, y }), 'halo-aneis'), aneis = [];
  for (let i = n; i >= 1; i--) { const c = circulo(r * (1 + (i / n) * 0.9), cores[(i - 1) % cores.length], { z: z - i * 0.001, grad: 'r', forca: 0.3, op }); g.add(c); aneis.push({ c, i }); }
  return { raiz: g, animar: (t) => aneis.forEach(({ c, i }) => c.scale.setScalar(1 + amp * senP(t - i * 0.22, periodo, 1, 0) + 0.02 * senP(t, periodo, 2, i))) };
}

// Órbita tracejada que desfila (os traços andam um passo por loop). rx, ry em unidades; rot em graus. Devolve { raiz, animar }.
export function orbitaTracejada(rx, ry, { cor = COR.cinza, op = 0.45, n = 44, larg = 0.035, rot = 0, z = 0, periodo = 12, sentido = 1, x = 0, y = 0 } = {}) {
  const g = grupo('orbita', [], { x, y, rot, esc: [rx, ry], z });
  const marcha = grupo('marcha');
  const w = larg / ((rx + ry) / 2), passo = 360 / n;
  for (let i = 0; i < n; i++) marcha.add(arcoAnel(1 - w / 2, 1 + w / 2, i * passo, i * passo + passo * 0.56, luzDe(cor), { op, grad: 'liso' }, 5));
  g.add(marcha);
  return { raiz: g, animar: (t) => { marcha.rotation.z = rad(sentido * passo * ciclo(t, periodo)); } };
}

// Câmera que nunca para e FECHA em loop: deriva em x e y, zoom e roll mínimo, tudo em múltiplos inteiros de 1/periodo.
export function camLoop(periodo, { ax = 0.6, ay = 0.3, az = 0.07, roll = 0.5, fase = 0 } = {}) {
  return (t) => ({
    x: ax * Math.sin(TAU * (t / periodo) + fase) + 0.25 * ax * Math.sin(TAU * (2 * t / periodo) + 1.3),
    y: ay * Math.sin(TAU * (t / periodo) + 1.1 + fase) + 0.2 * ay * Math.sin(TAU * (2 * t / periodo) + 0.4),
    zoom: 1 + az * (1 - Math.cos(TAU * (t / periodo))) / 2,
    roll: roll * Math.sin(TAU * (t / periodo) + 0.4),
  });
}

// Brilhos de 4 pontas em posições dadas, cada um pulsando com ease em fase própria. lista = [[x, y, r]...].
export function brilhosPulsando(lista, { cor = tons(COR.amarelo.luz), periodo = 12, z = 0.3 } = {}) {
  const raiz = marcarSolto(grupo('brilhos', [], { z }), 'brilhos');
  const itens = lista.map(([x, y, r], i) => { const s = estrela4(r, i % 2 ? tons(COR.branco.base) : cor, { x, y, z: i * 0.001 }); raiz.add(s); return { s, fase: (i * 0.37) % 1, k: 1 + (i % 2) }; });
  return { raiz, animar: (t) => itens.forEach((it) => { const k = 0.2 + 0.8 * pulso(t, periodo, it.k, it.fase); it.s.scale.setScalar(k); it.s.rotation.z = rad(15 * (k - 0.5)); }) };
}

// Instâncias em posições dadas (anéis de asteroides, poeira em faixa): uma malha só. pos = [[x, y, r], ...]
export function pontosEm(pos, cores, { op = 1, z = 0, lados = 12 } = {}, semente = 1) {
  const R = aleatorio(semente), lista = (Array.isArray(cores) ? cores : [cores]).map((c) => (typeof c === 'string' ? c : c.base));
  const mesh = new THREE.InstancedMesh(new THREE.CircleGeometry(1, lados), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, transparent: op < 1, opacity: op }), pos.length);
  const m = new THREE.Matrix4(), c = new THREE.Color();
  pos.forEach(([x, y, r], i) => { m.compose(new THREE.Vector3(x, y, 0), new THREE.Quaternion(), new THREE.Vector3(r, r, 1)); mesh.setMatrixAt(i, m); mesh.setColorAt(i, c.set(R.escolher(lista))); });
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  mesh.frustumCulled = false;
  mesh.position.z = z;
  return marcarSolto(mesh, 'pontos'); // elemento solto: precisa de dono (kit/camadas.js)
}
