// Receitas de DETALHE do estilo "vetor vivo", tiradas do estudo de quadros cheios da referência.
// Cada função devolve um Group/Mesh pronto para entrar num ativo. A peça central é recortar(): uma máscara (stencil) que prende
// luz, sombra, listras, pontilhado e reflexos à silhueta de uma forma. É assim que a referência faz volume SEM contorno.
//
//   recortar(base, filhos)        filhos só aparecem dentro da silhueta de `base`
//   volume(w, h, cor, opts)       caixa/membro com 3 tons: sombra de um lado, faixa de luz na borda, base
//   esfera(r, cor, opts)          esfera com crescente de sombra, luz de borda, brilho especular (elipse + ponto)
//   arco(r0, r1, a0, a1, cor)     faixa de arco com pontas redondas (brilho de cúpula, anel de luz, órbita)
//   listras(w, h, ang, larg, gap, cor)   padrão de listras (para recortar dentro de uma forma)
//   pontos(n, semente, cores, opts)      pontilhado/bokeh/estrelas em UMA malha instanciada (barato)
//   nuvem(n, semente, cores, opts)       blobs sobrepostos em 3-4 tons (folhagem, nuvem, nebulosa, fumaça)
//   estrela4(r, cor)              brilho de 4 pontas com núcleo
//   haloEmAneis(r, n, cor, op)    halo em anéis concêntricos translúcidos
//   cabo(pontos, larg, corExt, corNucleo, opts)   cabo neon: contorno colorido com núcleo tracejado
//   janelas(w, h, cols, lins, semente, opts)      grade de janelas com estados (acesa, apagada, cortina)
//   volumeIso(w, h, d, cor)       caixa isométrica plana: topo claro, lado esquerdo médio, lado direito escuro
//   sombraDeChao(w, op)           elipse de contato no chão
//   bruma(hex, d, cor?)           empurra uma cor para a cor do ar quanto mais longe (perspectiva atmosférica)
//
// Cores: tons('#hex'), COR.x etc. Nunca hex solto num ativo (ver CONTRATO.md).
import * as THREE from 'three';
import { tons, mistura } from './cor.js';
import { retangulo, elipse, circulo, poligono, caminho, traco, grupo, aplicar, rad } from './forma.js';
import { aleatorio } from './aleatorio.js';
import { marcarSolto } from './camadas.js';


let REF = 0, ORDEM = 100;

function mexer(obj, fn) {
  obj.traverse((o) => { if (o.isMesh) { o.material = o.material.clone(); fn(o.material, o); } });
}

// Recorta os `filhos` pela silhueta de `base` (stencil). `base` aparece normalmente; os filhos só dentro dela.
export function recortar(base, filhos = []) {
  const ref = (REF++ % 254) + 1, ordem = (ORDEM += 2);
  mexer(base, (m, o) => {
    Object.assign(m, { stencilWrite: true, stencilRef: ref, stencilFunc: THREE.AlwaysStencilFunc, stencilZPass: THREE.ReplaceStencilOp });
    o.renderOrder = ordem;
  });
  const g = new THREE.Group();
  g.add(base);
  for (const f of filhos) {
    mexer(f, (m, o) => {
      if (m.stencilWrite) return; // recortar NÃO aninha: um filho que já é recortar() mantém o stencil dele (não é recortado pelo pai)
      Object.assign(m, { stencilWrite: true, stencilRef: ref, stencilFunc: THREE.EqualStencilFunc, stencilFail: THREE.KeepStencilOp, stencilZFail: THREE.KeepStencilOp, stencilZPass: THREE.KeepStencilOp });
      o.renderOrder = ordem + 1;
    });
    g.add(f);
  }
  return g;
}

// Empurra uma cor para a cor do ar conforme a distância d (0 = perto, 1 = bem longe): perspectiva atmosférica.
export const bruma = (hex, d, ar = '#C9B6FF') => mistura(hex, ar, Math.min(1, Math.max(0, d)) * 0.75);

// Caixa ou membro com volume: base, sombra do lado oposto à luz e faixa de luz na borda iluminada, tudo recortado pela silhueta.
export function volume(w, h, cor, { raio = 0, lado = 'esq', ancora = [0.5, 0.5], grad = 'v', ...o } = {}) {
  const t = tons(cor), [ax, ay] = ancora;
  const x0 = -ax * w, x1 = x0 + w, y0 = -ay * h, y1 = y0 + h, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  const sinal = lado === 'esq' ? 1 : -1; // +1: luz vem da esquerda
  const base = retangulo(w, h, cor, { raio, ancora, grad, forca: 0.35 });
  const sombra = retangulo(w * 0.42, h * 1.4, tons(t.sombra), { x: cx + sinal * w * 0.40, y: cy, raio: w * 0.2, op: 0.9 });
  const luz = retangulo(w * 0.1, h * 0.86, tons(t.luz), { x: cx - sinal * (w / 2 - w * 0.12), y: cy + h * 0.02, raio: w * 0.05, op: 0.95 });
  const g = recortar(base, [sombra, luz]);
  return aplicar(g, o);
}

// Brilho especular: elipse clara inclinada + ponto, como nos globos, tanques e visores da referência.
export function brilho(r, { x = 0, y = 0, z = 0, rot = 35, op = 0.85 } = {}) {
  const g = new THREE.Group();
  g.add(elipse(r, r * 0.55, tons('#FFFFFF'), { rot, grad: 'liso', op }));
  g.add(circulo(r * 0.2, tons('#FFFFFF'), { x: r * 1.15, y: -r * 0.45, grad: 'liso', op: op * 0.9 }));
  return aplicar(g, { x, y, z });
}

// Faixa de arco de a0 a a1 graus, entre r0 e r1, com pontas redondas.
// Um ÚNICO polígono (arco externo, ponta redonda, arco interno, ponta redonda): com op < 1 não aparecem pontos nas pontas.
export function arco(r0, r1, a0, a1, cor, o = {}) {
  const n = Math.max(8, Math.round(Math.abs(a1 - a0) / 6)), pts = [], meio = (r0 + r1) / 2, h = (r1 - r0) / 2;
  const ponta = (aRad, sentido) => { // semicírculo de raio h em torno do fim da linha média; sentido +1 (fim) ou -1 (início)
    const er = [Math.cos(aRad), Math.sin(aRad)], et = [-Math.sin(aRad) * sentido, Math.cos(aRad) * sentido], c = [er[0] * meio, er[1] * meio], out = [];
    for (let k = 0; k <= 9; k++) { const th = (k / 9) * Math.PI; out.push([c[0] + h * (er[0] * Math.cos(th) + et[0] * Math.sin(th)), c[1] + h * (er[1] * Math.cos(th) + et[1] * Math.sin(th))]); }
    return sentido > 0 ? out : out.reverse();
  };
  for (let i = 0; i <= n; i++) { const a = rad(a0 + ((a1 - a0) * i) / n); pts.push([Math.cos(a) * r1, Math.sin(a) * r1]); }
  pts.push(...ponta(rad(a1), 1));
  for (let i = n; i >= 0; i--) { const a = rad(a0 + ((a1 - a0) * i) / n); pts.push([Math.cos(a) * r0, Math.sin(a) * r0]); }
  pts.push(...ponta(rad(a0), -1));
  return aplicar(poligono(pts, cor, { grad: o.grad || 'liso', op: o.op ?? 1 }), o);
}

// Esfera com volume: crescente de sombra, luz de borda, brilho especular. luz = direção de onde a luz vem, em [-1, 1].
export function esfera(r, cor, { luz = [-0.5, 0.55], especular = true, borda = true, ...o } = {}) {
  const t = tons(cor), [lx, ly] = luz;
  const base = circulo(r, tons(t.sombra), { grad: 'liso' });
  const iluminada = circulo(r * 0.97, cor, { x: lx * r * 0.14, y: ly * r * 0.14, grad: 'r', forca: 0.5 });
  const filhos = [iluminada];
  if (borda) filhos.push(arco(r * 0.86, r * 0.95, 130, 210, tons(t.luz), { op: 0.7 }));
  const g = recortar(base, filhos);
  if (especular) g.add(brilho(r * 0.2, { x: lx * r * 0.52, y: ly * r * 0.52, rot: 40 }));
  return aplicar(g, o);
}

// Listras (diagonais por padrão), larguras e vãos em unidades. Para recortar dentro de uma forma.
export function listras(w, h, ang, larg, gap, cor, o = {}) {
  const g = new THREE.Group(), passo = larg + gap, diag = Math.hypot(w, h), n = Math.ceil(diag / passo) + 2;
  for (let i = -n; i <= n; i++) g.add(retangulo(larg, diag * 1.6, cor, { x: i * passo, rot: ang, grad: 'liso', op: o.op ?? 1 }));
  return aplicar(g, o);
}

// Pontilhado/bokeh/estrelas numa ÚNICA malha instanciada. cores: um hex/tom ou lista (cada ponto sorteia uma).
export function pontos(n, semente, cores, { w = 1, h = 1, rMin = 0.01, rMax = 0.04, op = 1, ...o } = {}) {
  const R = aleatorio(semente);
  const lista = (Array.isArray(cores) ? cores : [cores]).map((c) => (typeof c === 'string' ? c : c.base));
  const mat = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, transparent: op < 1, opacity: op });
  const mesh = new THREE.InstancedMesh(new THREE.CircleGeometry(1, 32), mat, n); // 32 lados: os pontos grandes (bokeh) não ficam poligonais
  const m = new THREE.Matrix4(), c = new THREE.Color();
  for (let i = 0; i < n; i++) {
    const r = R.faixa(rMin, rMax);
    m.compose(new THREE.Vector3((R.n() - 0.5) * w, (R.n() - 0.5) * h, 0), new THREE.Quaternion(), new THREE.Vector3(r, r, 1));
    mesh.setMatrixAt(i, m);
    mesh.setColorAt(i, c.set(R.escolher(lista)));
  }
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  mesh.frustumCulled = false;
  mesh.userData.semEnquadrar = true; // pontilhado/bokeh não entra na caixa de enquadramento
  return aplicar(marcarSolto(mesh, 'pontos'), o); // elemento solto: precisa de dono (kit/camadas.js)
}

// Blobs sobrepostos em tons que vão do claro (em cima) ao escuro (embaixo): folhagem, nuvem, nebulosa, fumaça.
export function nuvem(n, semente, cor, { w = 2, h = 1, rMin = 0.12, rMax = 0.32, op = 1, ...o } = {}) {
  const R = aleatorio(semente), t = tons(cor);
  const escala = [t.luz, mistura(t.luz, t.base, 0.5), t.base, mistura(t.base, t.sombra, 0.5), t.sombra];
  const mat = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, transparent: op < 1, opacity: op });
  const mesh = new THREE.InstancedMesh(new THREE.CircleGeometry(1, 18), mat, n);
  const m = new THREE.Matrix4(), c = new THREE.Color();
  const dados = [];
  for (let i = 0; i < n; i++) {
    const a = R.n() * Math.PI * 2, d = Math.sqrt(R.n());
    dados.push({ x: Math.cos(a) * d * w / 2, y: Math.sin(a) * d * h / 2 * (a > Math.PI ? 0.7 : 1), r: R.faixa(rMin, rMax) });
  }
  dados.sort((p, q) => q.y - p.y); // de cima para baixo: os de baixo ficam por cima e mais escuros
  dados.forEach((p, i) => {
    const k = Math.min(escala.length - 1, Math.max(0, Math.round(((h / 2 - p.y) / h) * (escala.length - 1))));
    m.compose(new THREE.Vector3(p.x, p.y, i * 0.0005), new THREE.Quaternion(), new THREE.Vector3(p.r, p.r, 1));
    mesh.setMatrixAt(i, m);
    mesh.setColorAt(i, c.set(escala[k]));
  });
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  mesh.frustumCulled = false;
  return aplicar(marcarSolto(mesh, 'nuvem'), o);
}

// Brilho de 4 pontas com núcleo (estrela, faísca, reflexo).
export function estrela4(r, cor, o = {}) {
  const pts = [];
  for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4, rr = i % 2 === 0 ? r : r * 0.22; pts.push([Math.cos(a + Math.PI / 2) * rr, Math.sin(a + Math.PI / 2) * rr]); }
  const g = new THREE.Group();
  g.add(poligono(pts, cor, { grad: 'liso' }));
  g.add(circulo(r * 0.2, tons('#FFFFFF'), { grad: 'liso' }));
  return aplicar(g, o);
}

// Halo em anéis concêntricos translúcidos (o brilho "de degraus" da referência).
export function haloEmAneis(r, n, cor, op = 0.18, o = {}) {
  const g = new THREE.Group();
  for (let i = n; i >= 1; i--) g.add(circulo(r * (1 + (i / n) * 0.9), cor, { z: -i * 0.001, grad: 'liso', op }));
  return aplicar(marcarSolto(g, 'halo-aneis'), o);
}

// Cabo neon: contorno colorido com núcleo claro tracejado. opts.tracejado = [traço, vão] em unidades.
export function cabo(pontosCaminho, larg, corExt, corNucleo, { tracejado = [0.18, 0.14], ...o } = {}) {
  const g = new THREE.Group();
  g.add(traco(pontosCaminho, larg, corExt, { grad: 'liso' }));
  const [td, vd] = tracejado;
  let acum = 0, escreve = true, resto = td;
  for (let i = 0; i < pontosCaminho.length - 1; i++) {
    const [x0, y0] = pontosCaminho[i], [x1, y1] = pontosCaminho[i + 1], L = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / L, uy = (y1 - y0) / L;
    let pos = 0;
    while (pos < L) {
      const passo = Math.min(resto, L - pos);
      if (escreve) g.add(traco([[x0 + ux * pos, y0 + uy * pos], [x0 + ux * (pos + passo), y0 + uy * (pos + passo)]], larg * 0.38, corNucleo, { grad: 'liso', z: 0.002 }));
      pos += passo; resto -= passo; acum += passo;
      if (resto <= 1e-6) { escreve = !escreve; resto = escreve ? td : vd; }
    }
  }
  return aplicar(g, o);
}

// Grade de janelas com estados. opts: probAcesa, cortina, corAcesa, corApagada. Cada janela = moldura + vidro + vão de luz.
export function janelas(w, h, cols, lins, semente, { probAcesa = 0.5, corAcesa = '#FFD13D', corApagada = '#2E2B55', corMoldura = '#14122E', ...o } = {}) {
  const R = aleatorio(semente), g = new THREE.Group();
  const cw = w / cols, ch = h / lins, jw = cw * 0.56, jh = ch * 0.58;
  for (let i = 0; i < cols; i++) for (let j = 0; j < lins; j++) {
    const x = -w / 2 + cw * (i + 0.5), y = ch * (j + 0.5), acesa = R.sim(probAcesa);
    const t = tons(acesa ? corAcesa : corApagada);
    const jan = new THREE.Group();
    jan.add(retangulo(jw * 1.14, jh * 1.14, tons(corMoldura), { grad: 'liso', raio: jw * 0.08 }));
    jan.add(retangulo(jw, jh, t, { z: 0.001, grad: 'v', raio: jw * 0.06 }));
    if (acesa && R.sim(0.45)) jan.add(retangulo(jw * 0.34, jh, tons(mistura(corAcesa, '#FF6A5C', 0.5)), { x: -jw * 0.33, z: 0.002, grad: 'liso', op: 0.75 }));
    else jan.add(retangulo(jw * 0.9, jh * 0.12, tons(t.luz), { y: jh * 0.28, z: 0.002, grad: 'liso', op: acesa ? 0.5 : 0.35 }));
    g.add(aplicar(jan, { x, y }));
  }
  return aplicar(g, o);
}

// Caixa isométrica plana: topo claro, lado esquerdo médio, lado direito escuro. w = frente, h = altura, d = profundidade.
export function volumeIso(w, h, d, cor, o = {}) {
  const t = tons(cor), c30 = Math.cos(rad(30)), s30 = Math.sin(rad(30));
  const ex = w * c30, ey = w * s30, dx = d * c30, dy = d * s30; // a aresta vertical da frente é o ponto mais baixo e mais próximo; as faces fogem para cima
  const cx = (dx - ex) / 2; // origem = centro da caixa em x, base da aresta da frente em y
  const P = (pts) => pts.map(([x, y]) => [x - cx, y]);
  const g = new THREE.Group();
  g.add(poligono(P([[0, 0], [-ex, ey], [-ex, ey + h], [0, h]]), tons(t.base), { grad: 'v', forca: 0.4 }));        // face esquerda
  g.add(poligono(P([[0, 0], [dx, dy], [dx, dy + h], [0, h]]), tons(t.sombra), { grad: 'v', forca: 0.4 }));       // face direita
  g.add(poligono(P([[0, h], [-ex, ey + h], [dx - ex, ey + dy + h], [dx, dy + h]]), tons(t.luz), { grad: 'd', forca: 0.4, z: 0.001 })); // topo
  return aplicar(g, o);
}

export function sombraDeChao(w, op = 0.28, o = {}) {
  return aplicar(elipse(w / 2, w * 0.07, tons('#14122E'), { grad: 'liso', op }), o);
}
