// Infraestrutura da família "cidades": ponte suspensa, torre de rádio e corte do metrô, cada uma como CENA EM CAMADAS
// (kit/paralaxe.js: cada camada com profundidade d; as de longe com bruma; a câmera nunca para, em ciclo fechado de 12 s).
// Vista lateral, 1 u = 1 m. Ponte e torre: y = 0 é a água / o chão. Metrô: y = 0 é a superfície da rua; o solo fica abaixo.
//
// PONTE   camadas: ceu d=22 · nuvens d=14 · cidade-ao-fundo d=10 · colinas d=7 · colinas-perto d=4 · ponte d=0 · primeiro-plano d=-1.2
//         movimento: ondas e reflexos em fila (atraso por índice), veleiro balança, aves em laço, luzes do tabuleiro respiram em onda,
//         faróis das torres alternam, juncos do primeiro plano ondulam em cadeia.
// TORRE   camadas: ceu d=22 · nuvens d=14 · montanhas d=9 · colinas d=4.5 · torre d=0 · pinheiros-frente d=-1.2
//         movimento: faróis em cascata (sobem rápido, descem devagar), 3 ondas de rádio que crescem e somem escalonadas, prato gira de
//         leve em ease, vaga-lumes em laço, copas balançam.
// METRO   camadas: ceu d=22 · cidade-longe d=10 · cidade-meio d=5 · corte d=0 · frente d=-1.2
//         movimento: portas do trem abrem e fecham com ease e atraso por porta, trem balança de leve, água corre no cano, gotas caem
//         do teto com respingo, sinal troca vermelho e verde com brilho, luzes do túnel respiram, vapor no bueiro, copa da árvore balança.
import {
  COR, FUNDO, tons, mistura, retangulo, circulo, elipse, poligono, caminho, traco, grupo, halo, rad,
  aleatorio, pilha, R, Rb, lote, fita, curvaQ, frac, pulso, farol, lim, ease, claro, escuro, laco, cadeia,
  volume, recortar, brilho, blobs, pontos, sombraDeChao, esfera, arco, cameraCiclo, CONCRETO, ASFALTO, VIDRO_NOITE, MADEIRA, fumaca, estrela4,
} from './cidades_base.js';
import { fatia } from '../kit/forma.js';
import { posteLuz, hidrante } from './cidades_rua.js';
import { arvoreRedonda, pinheiro } from './cidades_verde.js';
import { HORAS, ceuBase, camadaNuvens, camadaPredios, montar, camada, aves } from './cidades_cenas.js';
import { naPaleta } from '../kit/cor.js'; // cor escrita direto segue a paleta do humor (kit/humor.js)
import { marcarCamada, daPeca } from '../kit/camadas.js'; // cenário por camada; luzes e texturas de cada peça = daPeca
import { camadaInteira } from './cidades_base.js';

const clonar = (obj) => { obj.traverse((o) => { if (o.isMesh && o.material && !o.material.__c) { o.material = o.material.clone(); o.material.transparent = true; o.material.__c = true; } }); return obj; };
const opacidade = (obj, v) => obj.traverse((o) => { if (o.isMesh && o.material && 'opacity' in o.material) o.material.opacity = v; });

// colinas suaves como um polígono (soma de senos), com bruma pelo ar
function colinas(W, y0, alt, cor, semente, { z = 0, passo = 4 } = {}) {
  const Rn = aleatorio(semente), a = Rn.faixa(0, 6), b = Rn.faixa(0, 6), pts = [];
  for (let x = -W / 2; x <= W / 2; x += passo) pts.push([x, y0 + alt * (0.55 + 0.27 * Math.sin(x / 19 + a) + 0.18 * Math.sin(x / 8 + b))]);
  pts.push([W / 2, y0 - 30], [-W / 2, y0 - 30]);
  const g = marcarCamada(grupo('colinas'), 'fundo'); // paisagem ao fundo (kit/camadas.js)
  g.add(recortar(poligono(pts, cor, { grad: 'v', forca: 0.45 }), [pontos(40, semente + 3, [claro(cor), escuro(cor)], { w: W, h: alt * 0.7, rMin: 0.2, rMax: 0.8, op: 0.35, x: 0, y: y0 + alt * 0.4, z: 0.002 })]));
  return aplicarZ(g, z);
}
const aplicarZ = (g, z) => { g.position.z = z; return g; };

// ===================================================================== PONTE SUSPENSA
export function ponte({ semente = 1, cor = COR.turquesa, corCabo = COR.branco, hora = 'tarde' } = {}) {
  const Rn = aleatorio(semente), P = HORAS[hora], TX = 44, TOPO = 44, DECK = 8.6, LAND = 76, FIM = 94;
  // camadas (kit/camadas.js): a ponte (torres, cabos, pendurais, tabuleiro, postes e as luzes deles) fica sem marca, é o assunto; margens,
  // pedras, água, reflexos e ondas = chão; arbustos das margens e o veleiro com a esteira = contexto; o resto se marca na montagem, no fim
  const raiz = grupo('ponte'), add = pilha(raiz, 0.01), anim = [];
  // margens com grama em pílulas, pedras e arbustos
  [-1, 1].forEach((s) => {
    const x0 = s < 0 ? -FIM - 10 : LAND, w = FIM - LAND + 10;
    add(marcarCamada(recortar(retangulo(w, 17, COR.verde, { x: x0 + w / 2, y: -9, ancora: [0.5, 0], grad: 'v', forca: 0.5 }), [
      retangulo(w, 1.0, claro(COR.verde), { x: x0 + w / 2, y: DECK - 1.3, op: 0.85, z: 0.001 }),
      pontos(50, semente + (s < 0 ? 1 : 2), [claro(COR.verde), escuro(COR.verde), COR.limao.base], { w, h: 5, rMin: 0.1, rMax: 0.35, op: 0.9, x: x0 + w / 2, y: DECK - 2, z: 0.002 }),
      retangulo(w, 8, tons(mistura(COR.marrom.base, COR.verde.base, 0.3)), { x: x0 + w / 2, y: -3, op: 0.9, z: 0.003 }),
    ]), 'chao'));
    for (let k = 0; k < 4; k++) add(marcarCamada(esfera(Rn.faixa(0.6, 1.2), k % 2 ? COR.cinza : COR.anil, { x: x0 + 2 + Rn.faixa(0, w - 4), y: 0.4, z: 0.02, especular: false }), 'chao'));
    const arb = marcarCamada(blobs(30, semente + 7 + (s < 0 ? 0 : 3), Rn.escolher([COR.verde, COR.limao]), { w: 5, h: 3.4, rMin: 0.4, rMax: 0.9, x: x0 + (s < 0 ? 6 : w - 6), y: DECK + 0.3, z: 0.03 }), 'contexto');
    add(arb);
  });
  const torre = (x, k) => {
    add(volume(8, 2.2, COR.grafite, { x, y: -3.2, ancora: [0.5, 0], raio: 0.2, z: 0.0 }));
    const t = volume(3.6, TOPO + 1, cor, { x, y: -1, ancora: [0.5, 0], raio: 0.3, z: 0.02 });
    // detalhes da torre recortados: faixas horizontais, rebites, fendas
    add(t);
    const det = [];
    for (let j = 1; j < 6; j++) det.push({ x: x - 1.8, y: j * 7.4, w: 3.6, h: 0.4, cor: claro(cor) }, { x: x - 1.8, y: j * 7.4 - 0.4, w: 3.6, h: 0.2, cor: escuro(cor) });
    for (let j = 0; j < 12; j++) det.push({ x: x - 0.35, y: 3 + j * 3.4, w: 0.7, h: 1.6, cor: escuro(cor) });
    add(lote(det, { forca: 0.15, z: 0.0 }).translateZ(0.03));
    add(daPeca(pontos(34, semente + k, [claro(cor), tons(naPaleta('#FFFFFF'))], { w: 3.0, h: TOPO - 2, rMin: 0.04, rMax: 0.09, op: 0.7, x, y: TOPO / 2, z: 0.001 }).translateZ(0.04)));
    add(volume(4.6, 1.5, claro(cor), { x, y: TOPO - 0.4, ancora: [0.5, 0], raio: 0.3, z: 0.05 }));
    add(circulo(0.5, COR.vermelho, { x, y: TOPO + 1.8, grad: 'r', z: 0.06 }));
    const hh = add(daPeca(halo(5, COR.vermelho.base, 0.9, { x, y: TOPO + 1.8, z: 0.061 })));
    anim.push((t) => { const p = farol(t, 1.8, k * 0.5); hh.material.opacity = 0.12 + 0.88 * p; hh.scale.setScalar(0.7 + 0.5 * p); });
  };
  const hang = [];
  const tx = [-TX, TX];
  const cabo = (dx, dy, c, op, esp, z) => {
    const sag = (x) => 13.0 + (TOPO - 13.0) * (x / TX) * (x / TX);
    const principal = [];
    for (let i = 0; i <= 44; i++) { const x = -TX + (2 * TX * i) / 44; principal.push([x + dx, sag(x) + dy]); }
    const esq = curvaQ([-TX + dx, TOPO + dy], [-(TX + LAND) / 2 + dx, 25 + dy], [-LAND + 2 + dx, 14 + dy], 14);
    const dir = curvaQ([TX + dx, TOPO + dy], [(TX + LAND) / 2 + dx, 25 + dy], [LAND - 2 + dx, 14 + dy], 14);
    [principal, esq, dir].forEach((p) => { const m = add(fita(p, esp, c, { grad: 'h', forca: 0.4, op })); m.position.z += z; });
  };
  const hangers = (c, dx, dy) => {
    const hs = [];
    for (let x = -TX + 3; x < TX - 2; x += 3) { if (Math.abs(x) < 1) continue; const yc = 13.0 + (TOPO - 13.0) * (x / TX) ** 2; hs.push({ x: x + dx - 0.07, y: DECK + 1.6 + dy, w: 0.14, h: yc - DECK - 1.6, cor: c }); }
    const p = curvaQ([TX, TOPO], [(TX + LAND) / 2, 25], [LAND - 2, 14], 18);
    for (const s of [-1, 1]) for (let k = 1; k < 10; k++) { const q = p[Math.round((k / 10) * 18)]; hs.push({ x: s * q[0] + dx - 0.07, y: DECK + 1.6 + dy, w: 0.14, h: Math.max(0.3, q[1] - DECK - 1.6), cor: c }); }
    return hs;
  };
  add(lote(hangers(escuro(corCabo), 1.4, 0.7), { forca: 0.1, z: 0.0 }).translateZ(0.01));
  cabo(1.4, 0.7, escuro(corCabo), 0.7, 0.4, 0.005);
  // tabuleiro: viga em caixão com nervuras, pista, faixas, guarda-corpo e postes com halos que respiram em onda
  const FW = 2 * FIM + 20;
  add(volume(FW, 1.2, COR.cinza, { x: 0, y: DECK, ancora: [0.5, 0], raio: 0.1, z: 0.04 }));
  const ner = [];
  for (let x = -FIM; x < FIM; x += 2.4) ner.push({ x, y: DECK + 0.1, w: 0.1, h: 0.9, cor: escuro(COR.cinza) }, { x: x + 1.2, y: DECK + 0.1, w: 0.06, h: 0.9, cor: claro(COR.cinza) });
  add(lote(ner, { forca: 0.05, z: 0.0 }).translateZ(0.045));
  add(R(FW, 0.42, ASFALTO, -FW / 2, DECK + 1.2, { grad: 'v', forca: 0.3, z: 0.0 }).translateZ(0.046));
  const tr = [];
  for (let x = -FIM; x < FIM; x += 5) tr.push({ x, y: DECK + 1.36, w: 2.4, h: 0.1, cor: COR.amarelo });
  add(lote(tr, { forca: 0.1, z: 0.0 }).translateZ(0.047));
  add(R(FW, 0.12, claro(COR.cinza), -FW / 2, DECK + 2.5, { grad: 'liso', z: 0.0 }).translateZ(0.048));
  const gp = [];
  for (let x = -FIM - 9; x < FIM + 9; x += 1.4) gp.push({ x, y: DECK + 1.62, w: 0.08, h: 0.9, cor: claro(COR.cinza) });
  add(lote(gp, { forca: 0.1, z: 0.0 }).translateZ(0.048));
  const lamps = [];
  for (let x = -FIM + 4; x < FIM; x += 10) { add(Rb(0.14, 2.2, COR.cinza, x, DECK + 1.5, { z: 0.05 })); add(circulo(0.28, COR.amarelo, { x, y: DECK + 3.8, grad: 'r', z: 0.052 })); lamps.push(add(daPeca(halo(3.0, COR.amarelo.luz, 0.75, { x, y: DECK + 3.8, z: 0.053 })))); }
  anim.push((t) => lamps.forEach((l, i) => { const p = pulso(t, 3.6, -i * 0.045, 1.4); l.material.opacity = 0.35 + 0.5 * p; l.scale.setScalar(0.92 + 0.14 * p); }));
  torre(-TX, 0); torre(TX, 1);
  cabo(0, 0, corCabo, 1, 0.5, 0.07);
  add(lote(hangers(claro(corCabo), 0, 0), { forca: 0.1, z: 0.0 }).translateZ(0.07));
  // água na frente dos pilares, com reflexos de luz e ondas em fila (camada chão)
  add(marcarCamada(recortar(retangulo(2 * FIM + 40, 42, COR.azul, { x: 0, y: -42, ancora: [0.5, 0], grad: 'v', forca: 0.7, z: 0.1 }), [
    retangulo(2 * FIM + 20, 3, claro(COR.ciano), { y: -0.5, op: 0.35, z: 0.001 }),
    ...Array.from({ length: 8 }, (_, i) => retangulo(0.5, 8, i % 2 ? tons(P.sol.luz) : COR.amarelo, { x: -FIM + 10 + i * 24 + Rn.faixa(-3, 3), y: -4.5, op: 0.2, z: 0.002 })),
  ]), 'chao'));
  const ondas = [];
  for (let i = 0; i < 26; i++) {
    const w = Rn.faixa(3, 8), x = Rn.faixa(-FIM, FIM), y = Rn.faixa(-8.4, -0.8);
    ondas.push([add(marcarCamada(elipse(w / 2, 0.22, i % 3 ? claro(COR.ciano) : COR.ciano, { x, y, grad: 'liso', op: 0.75, z: 0.11 }), 'chao')), x, Rn.faixa(0, 1)]);
  }
  anim.push((t) => ondas.forEach(([m, x, f]) => { m.position.x = x + 2.2 * Math.sin(2 * Math.PI * (t / 4.6 - f * 0.4)); m.scale.x = 1 + 0.22 * Math.sin(2 * Math.PI * (t / 3 - f)); }));
  // veleiro com velas que enchem (pivôs no mastro), casco que balança, esteira
  const cb = Rn.escolher([COR.coral, COR.amarelo, COR.rosa]);
  const vela1 = grupo('vela-grande', [poligono([[0.25, 0.9], [0.25, 7.2], [3.2, 0.9]], COR.branco, { grad: 'd', forca: 0.55 })], { x: 0, y: 0, z: 0.003 });
  const vela2 = grupo('vela-pequena', [poligono([[-0.25, 1.1], [-0.25, 5.4], [-2.4, 1.1]], tons(COR.areia.base), { grad: 'd', forca: 0.55 })], { x: 0, y: 0, z: 0.004 });
  const barco = marcarCamada(grupo('veleiro', [
    poligono([[-3, 0.2], [3.4, 0.2], [2.4, -0.9], [-2.2, -0.9]], COR.branco, { grad: 'v' }), volume(5.0, 0.35, cb, { x: 0.2, y: 0.2, ancora: [0.5, 0], raio: 0.05, z: 0.001 }),
    traco([[0, 0.5], [0, 7.5]], 0.14, COR.grafite, { ponta: 'seca', z: 0.002 }), vela1, vela2, circulo(0.18, COR.vermelho, { x: 0, y: 7.7, z: 0.005 }),
  ], { x: Rn.faixa(-26, 26), y: -4.0, z: 0.4, esc: 1.7 }), 'contexto');
  const esteira = add(marcarCamada(elipse(3.0, 0.12, tons(naPaleta('#FFFFFF')), { x: 0, y: -4.8, grad: 'liso', op: 0.4, z: 0.115 }), 'contexto'));
  raiz.add(barco);
  const bx = barco.position.x;
  anim.push((t) => { barco.position.x = bx + ease.inOut(frac(t / 24)) * 12; barco.position.y = -4.0 + 0.2 * Math.sin(2 * Math.PI * t / 3.6); barco.rotation.z = rad(2.2 * Math.sin(2 * Math.PI * (t / 3.6 + 0.2))); vela1.rotation.z = rad(2 * Math.sin(2 * Math.PI * (t / 2.8))); vela2.rotation.z = rad(2.6 * Math.sin(2 * Math.PI * (t / 2.8 - 0.1))); esteira.position.x = barco.position.x - 5; esteira.scale.x = 1 + 0.25 * Math.sin(2 * Math.PI * t / 2); });
  // primeiro plano: juncos (lâminas que ondulam em cadeia), pedras e bokeh; camada frente inteira, com o píer
  const fr = marcarCamada(grupo('frente'), 'frente'), af = pilha(fr, 0.01), juncos = [];
  for (const s of [-1, 1]) for (let k = 0; k < 16; k++) {
    const x = s * (84 - k * 2.2 + Rn.faixa(-0.5, 0.5)), h = Rn.faixa(14, 26);
    const pts = curvaQ([0, 0], [Rn.faixa(-0.8, 0.8), h * 0.55], [Rn.faixa(-1.6, 1.6), h], 8);
    const j = grupo('junco', [fita(pts, (u) => 0.5 * (1 - u * 0.9), tons(mistura(COR.verde.base, FUNDO.noite, 0.4 + (k % 3) * 0.1)), { grad: 'v', forca: 0.5 })], { x, y: -16, z: 0.01 + k * 0.002 });
    fr.add(j); juncos.push([j, k, s]);
  }
  af(esfera(4.2, COR.anil, { x: 90, y: -24, especular: false })); af(esfera(3.0, COR.roxo, { x: 80, y: -25, especular: false }));
  // píer de madeira no primeiro plano, com estacas, cordas, poste de luz com halo que respira e um barco a remo que balança
  const pier = grupo('pier', [], { x: -58, y: -20, z: 0.05 }), pa = pilha(pier, 0.003);
  pa(volume(34, 1.0, MADEIRA, { x: 0, y: 0, ancora: [0.5, 0], raio: 0.15 }));
  pa(lote(Array.from({ length: 22 }, (_, k) => ({ x: -16.5 + k * 1.5, y: 0.0, w: 0.08, h: 1.0, cor: escuro(MADEIRA) })), { forca: 0.1, z: 0.0 }).translateZ(0.01));
  for (let k = 0; k < 6; k++) pa(volume(0.7, 6.5, COR.marrom, { x: -15 + k * 6, y: -5.5, ancora: [0.5, 0], raio: 0.2, z: -0.02 }));
  pa(traco([[10, 1.0], [10, 8.5]], 0.3, COR.grafite, { ponta: 'seca' })); pa(volume(1.8, 0.7, COR.grafite, { x: 10, y: 8.5, ancora: [0.5, 0], raio: 0.2 })); pa(circulo(0.5, COR.amarelo, { x: 10, y: 8.9, grad: 'r', z: 0.01 }));
  const pl = pa(halo(7, COR.amarelo.luz, 0.8, { x: 10, y: 8.8, z: 0.012 }));
  const remo = grupo('barco-remo', [poligono([[-3.2, 0.6], [3.2, 0.6], [2.4, -0.5], [-2.4, -0.5]], COR.coral, { grad: 'v' }), retangulo(6.0, 0.25, claro(COR.coral), { y: 0.6, grad: 'liso', z: 0.001 }), traco([[-1.5, 0.7], [-3.2, 2.2]], 0.15, MADEIRA, { ponta: 'seca', z: 0.002 }), traco([[1.5, 0.7], [3.2, 2.0]], 0.15, MADEIRA, { ponta: 'seca', z: 0.002 })], { x: 4, y: -4.2, z: 0.02 });
  pier.add(remo);
  af(pier);
  const pierAnim = (t) => { pl.material.opacity = 0.6 + 0.25 * pulso(t, 4.2, 0.2); pl.scale.setScalar(0.95 + 0.1 * Math.sin(2 * Math.PI * t / 3.1)); remo.position.y = -4.2 + 0.25 * Math.sin(2 * Math.PI * t / 3.4); remo.rotation.z = rad(3 * Math.sin(2 * Math.PI * (t / 3.4 - 0.1))); };
  af(pontos(30, semente + 50, [P.sol.luz, tons(naPaleta('#FFFFFF')), COR.ciano.luz], { w: 200, h: 60, rMin: 0.4, rMax: 2.0, op: 0.1, x: 0, y: 20 }));
  const frente = { raiz: fr, anim: (t) => { juncos.forEach(([j, k, s]) => { j.rotation.z = rad(s * 3 * Math.sin(2 * Math.PI * (t / 3.2 - k * 0.07))); }); pierAnim(t); } };
  const ceu = ceuBase(P, 200, semente, { H: 90, Y: 40, solX: -62, solY: P.noite ? 42 : 24, esc: 0.7 });
  const nuv = camadaNuvens(P, 200, semente + 1, { n: 6, y0: 40, y1: 90, wmin: 26, wmax: 46, v: 1.2 });
  const cid = camadaPredios(P, 520, semente + 2, 'longe', { w: [8, 15], h: [24, 66], gap: [0, 1.2], topos: ['plano', 'antena', 'degraus', 'cupula'] });
  cid.raiz.scale.setScalar(0.2); cid.raiz.position.set(50, 1.4, 0);
  marcarCamada(cid.raiz, 'fundo'); // cidade ao fundo; céu, nuvens e colinas = fundo e aves = ambiente se marcam sozinhos
  const col1 = { raiz: colinas(260, 4, 20, tons(mistura(COR.anil.base, P.ar, 0.6)), semente + 3), anim: () => {} };
  const col2 = { raiz: colinas(260, 0, 11, tons(mistura(COR.roxo.base, P.ar, 0.35)), semente + 4), anim: () => {} };
  const av = aves(P, 200, semente + 6, 5); av.raiz.scale.setScalar(0.9);
  const cam = cameraCiclo({ periodo: 12, ax: 7, ay: 1.0, az: 0.06, roll: 0.35, fase: semente * 0.1 });
  raiz.scale.z = 0.2; fr.scale.z = 0.3;
  return montar([
    camada('ceu', ceu, 22), camada('nuvens', nuv, 14), camada('cidade-ao-fundo', cid, 10), camada('colinas', col1, 7), camada('colinas-perto', col2, 4),
    { nome: 'ponte', raiz, d: 0, animar: (t) => anim.forEach((f) => f(t)) }, camada('aves', av, -0.4), camada('primeiro-plano', frente, -1.2),
  ], cam, [-62, P.noite ? 42 : 24], { tam: 5, op: 0.1 });
}

// ===================================================================== TORRE DE RÁDIO (treliça) com ondas e luzes em cascata
function antenaPrato(add, x, y, r, cor) {
  const g = grupo('prato', [], { x, y, z: 0.0 });
  const bowl = fatia(r, 90, 270, cor, { grad: 'h', forca: 0.6 }); bowl.scale.x = 0.42;
  g.add(recortar(bowl, [elipse(r * 0.18, r, claro(cor), { x: 0.0, grad: 'liso', op: 0.9, z: 0.002 })]));
  g.add(traco([[0, 0], [r * 1.05, 0]], 0.12, COR.grafite, { ponta: 'seca', grad: 'liso', z: 0.003 }));
  g.add(circulo(0.22, COR.grafite, { x: r * 1.1, z: 0.004 }));
  g.add(brilho(r * 0.12, { x: -r * 0.1, y: r * 0.45, z: 0.005 }));
  add(g);
  return g;
}
export function torreRadio({ semente = 1, altura = 90, cor1 = COR.laranja, cor2 = COR.branco, hora = 'noite' } = {}) {
  const Rn = aleatorio(semente), P = HORAS[hora], H = altura, n = 8, wB = 12, wT = 2.2;
  // camadas (kit/camadas.js): a torre com base, guias, luzes, ondas, casinha de equipamentos e cerca fica sem marca, é o assunto;
  // o gramado = chão
  const raiz = grupo('torre-radio'), add = pilha(raiz, 0.006), anim = [];
  const wy = (i) => wB + (wT - wB) * Math.pow(i / n, 0.92);
  // chão com grama em pílulas, cerca com lote, base de concreto e guias
  add(marcarCamada(retangulo(260, 34, tons(mistura(COR.verde.base, FUNDO.noite, 0.5)), { x: 0, y: -34, ancora: [0.5, 0], grad: 'v', forca: 0.5, z: -0.02 }), 'chao'));
  add(marcarCamada(recortar(retangulo(64, 2.4, COR.verde, { x: 0, y: -2.4, ancora: [0.5, 0], grad: 'v', forca: 0.5 }), [pontos(40, semente + 2, [claro(COR.verde), escuro(COR.verde), COR.limao.base], { w: 64, h: 2, rMin: 0.1, rMax: 0.3, op: 0.9, y: -1.4, z: 0.001 })]), 'chao'));
  add(volume(wB + 3, 1.0, CONCRETO, { x: 0, y: 0, ancora: [0.5, 0], raio: 0.1, z: 0.001 }));
  // treliça: pernas em faixas alternadas, horizontais e diagonais em X, parafusos, escada de gato
  const parafusos = [];
  for (let i = 0; i < n; i++) {
    const y0 = (H * i) / n + 1.0, y1 = (H * (i + 1)) / n + 1.0, a = wy(i) / 2, b = wy(i + 1) / 2, c = i % 2 ? cor2 : cor1;
    add(traco([[-a, y0], [-b, y1]], 0.8, c, { ponta: 'seca', grad: 'h' }));
    add(traco([[a, y0], [b, y1]], 0.8, escuro(c), { ponta: 'seca', grad: 'h' }));
    add(traco([[-a, y0], [b, y1]], 0.32, COR.cinza, { ponta: 'seca' })); add(traco([[a, y0], [-b, y1]], 0.32, COR.cinza, { ponta: 'seca' }));
    add(traco([[-a, y1], [b, y1]], 0.4, claro(COR.cinza), { ponta: 'seca' }));
    parafusos.push({ x: -a - 0.1, y: y0, w: 0.22, h: 0.22, cor: claro(c) }, { x: a - 0.1, y: y0, w: 0.22, h: 0.22, cor: claro(c) });
  }
  add(lote(parafusos, { forca: 0.2, z: 0.0 }).translateZ(0.01));
  const deg = [];
  for (let y = 2; y < H - 2; y += 1.0) deg.push({ x: -0.42, y, w: 0.84, h: 0.06, cor: COR.grafite });
  add(lote(deg, { forca: 0.1, z: 0.0 }).translateZ(0.011));
  // plataformas com painéis, pratos, lanternas
  const plat = [3, 5, 7], pratos = [];
  plat.forEach((i, k) => {
    const y = (H * i) / n + 1.0, w = wy(i);
    add(volume(w + 2.8, 0.55, COR.grafite, { x: 0, y, ancora: [0.5, 0], raio: 0.1, z: 0.02 }));
    for (const s of [-1, 1]) { add(volume(0.6, 3.4, COR.branco, { x: s * (w / 2 + 1.0), y: y + 0.55, ancora: [0.5, 0], raio: 0.08, z: 0.022 })); add(R(0.14, 3.4, COR.cinza, s * (w / 2 + 1.0) - 0.07, y + 0.55, { z: 0.024 })); }
    if (k < 2) pratos.push(antenaPrato(add, w / 2 + 1.7 - k * 0.4, y + 1.8, 1.7 - k * 0.4, COR.cinza));
    add(circulo(0.2, COR.amarelo, { x: -w / 2 - 0.6, y: y + 0.9, grad: 'r', z: 0.03 }));
    const hh = add(daPeca(halo(1.6, COR.amarelo.luz, 0.7, { x: -w / 2 - 0.6, y: y + 0.9, z: 0.031 })));
    anim.push((t) => { hh.material.opacity = 0.35 + 0.3 * pulso(t, 4 + k, k * 0.3); });
  });
  // mastro, luzes de aeronave em cascata e ondas de rádio que crescem escalonadas
  const yt = H + 1.0;
  add(traco([[0, yt], [0, yt + 14]], 0.4, COR.cinza, { ponta: 'seca' })); add(traco([[-1.2, yt + 9], [1.2, yt + 9]], 0.25, COR.cinza, { ponta: 'seca' })); add(traco([[-0.8, yt + 12], [0.8, yt + 12]], 0.2, COR.cinza, { ponta: 'seca' }));
  const luzes = [[0, yt + 14.4, 0], [wy(plat[2]) / 2 + 0.2, (H * plat[2]) / n + 5.2, 1], [-wy(plat[1]) / 2 - 0.2, (H * plat[1]) / n + 5.2, 2], [0, (H * 2) / n + 4, 3]];
  luzes.forEach(([x, y, k]) => {
    add(circulo(0.5, COR.vermelho, { x, y, grad: 'r', z: 0.04 })); const b = add(daPeca(halo(4.4, COR.vermelho.base, 0.9, { x, y, z: 0.041 })));
    anim.push((t) => { const p = farol(t, 1.6, -k * 0.2); b.material.opacity = 0.1 + 0.9 * p; b.scale.setScalar(0.7 + 0.5 * p); });
  });
  const ondas = [0, 1, 2].map((k) => { const g = clonar(grupo('onda', [arco(1, 1.07, 30, 150, tons(COR.ciano.luz), { grad: 'liso' }), arco(1, 1.07, 210, 330, tons(COR.ciano.luz), { grad: 'liso' })], { x: 0, y: yt + 14.4, z: 0.05 })); add(g); return g; });
  anim.push((t) => ondas.forEach((g, k) => { const u = frac(t / 3.6 - k * 0.22), e = ease.out(u); g.scale.setScalar(1.6 + 7 * e); opacidade(g, 0.85 * Math.sin(Math.PI * Math.min(1, u * 1.1)) * (1 - u)); }));
  anim.push((t) => pratos.forEach((p, i) => { p.rotation.z = rad(5 * Math.sin(2 * Math.PI * (t / 7 - i * 0.12))); }));
  // casinha de equipamentos com painel solar, ar-condicionado, janela acesa; cerca; fios de apoio
  add(corpoCasinha(9, 0, COR.anil));
  add(volume(1.6, 2.4, COR.grafite, { x: 10.6, y: 0, ancora: [0.5, 0], raio: 0.06, z: 0.03 })); add(retangulo(1.8, 1.3, COR.amarelo, { x: 14.0, y: 2.3, grad: 'v', z: 0.03 }));
  const jan = add(daPeca(halo(3.2, COR.amarelo.luz, 0.5, { x: 14.0, y: 2.3, z: 0.031 }))); anim.push((t) => { jan.material.opacity = 0.3 + 0.25 * pulso(t, 6, 0.1); });
  add(volume(1.4, 0.9, COR.cinza, { x: 11.2, y: 4.0, ancora: [0.5, 0], raio: 0.06, z: 0.03 }));
  const cerca = [];
  for (let x = -12; x <= 6; x += 0.7) cerca.push({ x, y: 0, w: 0.12, h: 1.5, cor: COR.cinza });
  add(lote(cerca, { forca: 0.2, z: 0.0 }).translateZ(0.03)); add(R(18, 0.1, COR.cinza, -12, 1.2, { z: 0.032 }));
  for (const s of [-1, 1]) add(traco([[s * wy(4) / 2, (H * 4) / n + 1], [s * 18, 0]], 0.09, COR.cinza, { ponta: 'seca', z: -0.01 }));
  // camadas de fundo e frente
  const ceu = ceuBase(P, 80, semente, { H: 150, Y: 55, solX: 20, solY: 98, esc: 0.8 });
  const nuv = camadaNuvens(P, 80, semente + 1, { n: 3, y0: 80, y1: 112, wmin: 20, wmax: 34, v: 0.9 });
  // montanhas com as luzinhas do vale e colinas com pinheiros = fundo (cada pinheiro entra inteiro, com o chão de parque dele);
  // pinheiros da frente = frente; vaga-lumes soltos no ar = ambiente
  const mont = marcarCamada(grupo('montanhas', [colinas(180, 2, 38, tons(mistura(COR.anil.base, P.ar, 0.55)), semente + 3, { passo: 5 })]), 'fundo');
  mont.add(pontos(60, semente + 9, [COR.amarelo.base, COR.laranja.base, tons(naPaleta('#FFFFFF'))], { w: 120, h: 3, rMin: 0.1, rMax: 0.3, op: 0.9, x: 0, y: 2.5, z: 0.01 }));
  const col = colinas(150, 0, 14, tons(mistura(COR.roxo.base, P.ar, 0.25)), semente + 4, { passo: 4 });
  for (let k = 0; k < 5; k++) { const p = pinheiro({ semente: semente + k, altura: 10 + (k % 3) * 3, passaro: false }); p.raiz.position.set(-60 + k * 28, 4, 0.02); p.raiz.scale.setScalar(0.9); col.add(camadaInteira(p.raiz, 'fundo')); }
  const frente = marcarCamada(grupo('pinheiros'), 'frente');
  const fa = [], fv = marcarCamada(pontos(18, semente + 40, [COR.amarelo.luz, COR.limao.base], { w: 70, h: 40, rMin: 0.12, rMax: 0.3, op: 0.99, x: 0, y: 16 }), 'ambiente');
  for (const [x, esc] of [[-34, 2.2], [36, 2.6]]) { const p = pinheiro({ semente: semente + Math.abs(x), altura: 22, passaro: false, cor: tons(mistura(COR.verde.base, FUNDO.noite, 0.62)) }); p.raiz.position.set(x, -4, 0); p.raiz.scale.setScalar(esc * 0.8); frente.add(camadaInteira(p.raiz, 'frente')); fa.push(p.animar); }
  frente.add(fv);
  const cam = cameraCiclo({ periodo: 12, ax: 5, ay: 1.2, az: 0.07, roll: 0.4, fase: semente * 0.12 });
  raiz.scale.z = 0.2;
  return montar([
    camada('ceu', ceu, 22), camada('nuvens', nuv, 14), { nome: 'montanhas', raiz: mont, d: 9, animar: null }, { nome: 'colinas', raiz: col, d: 4.5, animar: null },
    { nome: 'torre', raiz, d: 0, animar: (t) => anim.forEach((f) => f(t)) },
    { nome: 'pinheiros-frente', raiz: frente, d: -1.2, animar: (t) => { fa.forEach((f) => f(t)); fv.material.opacity = 0.5 + 0.45 * pulso(t, 3.2); fv.position.x = 3 * Math.sin(2 * Math.PI * t / 12); fv.position.y = 16 + 2.4 * Math.sin(2 * Math.PI * (t / 8 + 0.2)); } },
  ], cam, [20, 98], { tam: 3, op: 0.08 });
}
function corpoCasinha(w, y, cor) {
  const g = grupo('casinha');
  g.add(volume(w, 3.8, cor, { x: 12, y, ancora: [0.5, 0], raio: 0.08, z: 0.02 }));
  g.add(volume(w + 0.8, 0.5, COR.roxo, { x: 12, y: y + 3.8, ancora: [0.5, 0], raio: 0.06, z: 0.025 }));
  g.add(lote(Array.from({ length: 5 }, (_, k) => ({ x: 12 - w / 2, y: 0.5 + k * 0.6, w, h: 0.05, cor: escuro(cor) })), { forca: 0.05, z: 0.0 }).translateZ(0.026));
  return g;
}

// ===================================================================== METRÔ SUBTERRÂNEO (corte do solo)
function carroMetro(add, x0, comp, cor, ponta, doors, balancos) {
  const y0 = -15.55, h = 3.4;
  const corpo = recortar(retangulo(comp, h, cor, { x: x0 + comp / 2, y: y0, ancora: [0.5, 0], raio: 0.5, grad: 'v', forca: 0.5 }), [
    retangulo(comp, 0.75, COR.laranja, { x: x0 + comp / 2, y: y0 + 1.37, grad: 'v', forca: 0.4, z: 0.001 }),
    retangulo(comp, 0.3, escuro(cor), { x: x0 + comp / 2, y: y0 + 0.15, grad: 'liso', z: 0.002 }),
    retangulo(comp, 0.14, claro(cor), { x: x0 + comp / 2, y: y0 + h - 0.12, grad: 'liso', op: 0.9, z: 0.003 }),
    poligono([[x0 + 1, y0 + 0.2], [x0 + 3.6, y0 + 0.2], [x0 + 5.6, y0 + h], [x0 + 3.0, y0 + h]], tons(naPaleta('#FFFFFF')), { grad: 'liso', op: 0.12, z: 0.004 }),
  ]);
  add(corpo);
  add(volume(comp - 1.6, 0.5, COR.grafite, { x: x0 + comp / 2, y: y0 - 0.6, ancora: [0.5, 0], raio: 0.05, z: 0.005 }));
  [3.0, comp - 3.0].forEach((dx) => { for (const o of [-0.8, 0.8]) { add(circulo(0.52, COR.grafite, { x: x0 + dx + o, y: y0 + 0.02, grad: 'd', z: 0.006 })); add(circulo(0.2, COR.cinza, { x: x0 + dx + o, y: y0 + 0.02, grad: 'r', z: 0.007 })); } });
  const jan = [];
  [0.4, 4.15, 5.5, 9.1, 10.45, 14.2].forEach((dx) => jan.push({ x: x0 + dx, y: y0 + 1.95, w: 1.0, h: 1.05, cor: COR.amarelo }));
  add(lote(jan, { forca: 0.45, z: 0.0 }).translateZ(0.006));
  const portasX = [x0 + 2.8, x0 + 7.75, x0 + 12.7], folhas = [];
  portasX.forEach((px, pi) => {
    add(R(2.2, 2.7, tons(COR.amarelo.luz), px - 1.1, y0 + 0.3, { grad: 'v', forca: 0.4, z: 0.007 }));
    const a = add(volume(1.1, 2.7, cor, { x: px - 0.55, y: y0 + 0.3, ancora: [0.5, 0], raio: 0.03, z: 0.009 })), b = add(volume(1.1, 2.7, cor, { x: px + 0.55, y: y0 + 0.3, ancora: [0.5, 0], raio: 0.03, z: 0.009 }));
    const va = add(R(0.7, 1.7, VIDRO_NOITE, px - 0.9, y0 + 1.0, { grad: 'v', z: 0.01 })), vb = add(R(0.7, 1.7, VIDRO_NOITE, px + 0.2, y0 + 1.0, { grad: 'v', z: 0.01 }));
    folhas.push({ m: a, v: va, s: -1, pi }, { m: b, v: vb, s: 1, pi });
  });
  const ax = folhas.map((f) => f.m.position.x), vx = folhas.map((f) => f.v.position.x);
  doors.push((aberturas) => folhas.forEach((f, i) => { const e = aberturas[f.pi]; f.m.position.x = ax[i] + f.s * 0.95 * e; f.v.position.x = vx[i] + f.s * 0.95 * e; }));
  if (ponta) {
    add(poligono([[x0 + comp - 0.3, y0 + 1.2], [x0 + comp - 0.3, y0 + 3.0], [x0 + comp - 1.6, y0 + 3.0], [x0 + comp - 1.6, y0 + 1.2]], COR.tinta, { z: 0.01 }));
    add(circulo(0.26, tons(naPaleta('#FFFFFF')), { x: x0 + comp - 0.25, y: y0 + 0.7, grad: 'r', z: 0.011 }));
    const fa = add(daPeca(halo(2.6, COR.amarelo.luz, 0.9, { x: x0 + comp - 0.1, y: y0 + 0.7, z: 0.012 })));
    balancos.push((t) => { fa.material.opacity = 0.7 + 0.2 * pulso(t, 3.1); });
  }
}
export function metroSubterraneo({ semente = 1, corTrem = COR.turquesa, hora = 'noite' } = {}) {
  // camadas (kit/camadas.js): o corte inteiro (rua em cima, terra, pedras, tubos, esgoto com o vapor do bueiro, túnel, trem, sinal, gotas)
  // fica sem marca, é o assunto; poste, árvore com raízes e hidrante na superfície = contexto (o cano que sobe até o hidrante é da rede)
  const Rn = aleatorio(semente), P = HORAS[hora], raiz = grupo('metro'), add = pilha(raiz, 0.0015), anim = [];
  const x0 = -46, x1 = 46, W = x1 - x0;
  const onda = (y, amp) => {
    const pts = [['m', x0, y]];
    for (let x = x0; x < x1; x += 10) pts.push(['q', x + 5, y + Rn.faixa(-amp, amp), x + 10, y + Rn.faixa(-amp * 0.5, amp * 0.5)]);
    pts.push(['l', x1, -22], ['l', x0, -22], ['z']);
    return pts;
  };
  const solo = [[-0.3, tons(mistura(COR.marrom.base, FUNDO.noite, 0.3)), 0.1], [-2.4, tons(mistura(COR.marrom.base, COR.coral.base, 0.35)), 0.5], [-6.0, tons(mistura(COR.areia.base, COR.marrom.base, 0.4)), 0.8], [-12.0, tons(mistura(COR.grafite.base, COR.roxo.base, 0.5)), 0.6]];
  solo.forEach(([y, c, a]) => add(caminho(onda(y, a), c, { grad: 'v', forca: 0.4 })));
  // textura de terra: pedras com volume, pílulas e raízes finas
  for (let i = 0; i < 46; i++) {
    const x = Rn.faixa(x0 + 1, x1 - 1), y = Rn.faixa(-21.5, -2.8);
    if (y > -17.9 && y < -9.6) continue;
    const c = y < -12 ? Rn.escolher([COR.cinza, COR.grafite, COR.anil]) : Rn.escolher([COR.areia, COR.marrom, COR.coral]);
    add(esfera(Rn.faixa(0.25, 0.75), c, { x, y, especular: false, borda: false, z: 0.0 }));
  }
  add(daPeca(pontos(160, semente + 5, [COR.areia.luz, COR.marrom.base, COR.coral.sombra], { w: W, h: 20, rMin: 0.04, rMax: 0.12, op: 0.5, x: 0, y: -12, z: 0.0 }).translateZ(0.2))); // grânulo da terra do corte
  // rua: pista, calçadas, meio-fio, faixa
  add(R(W, 0.35, escuro(COR.grafite), x0, -0.35, { grad: 'liso', z: 0.3 }));
  add(R(28, 0.5, ASFALTO, -14, 0, { grad: 'v', forca: 0.4, z: 0.3 }));
  add(R(24, 0.4, CONCRETO, x0, 0, { grad: 'v', forca: 0.4, z: 0.3 })); add(R(24, 0.4, CONCRETO, x1 - 24, 0, { grad: 'v', forca: 0.4, z: 0.3 }));
  add(R(x1 - 14 - 28 + 28 - 24, 0.4, CONCRETO, 14, 0, { grad: 'v', forca: 0.4, z: 0.3 })); add(R(-14 - x0 - 24, 0.4, CONCRETO, x0 + 24, 0, { grad: 'v', forca: 0.4, z: 0.3 }));
  add(R(0.5, 0.55, tons(COR.branco.base), -14.3, -0.02, { z: 0.31 })); add(R(0.5, 0.55, tons(COR.branco.base), 13.8, -0.02, { z: 0.31 }));
  const tr = [];
  for (let k = 0; k < 6; k++) tr.push({ x: -12 + k * 4.4, y: 0.2, w: 2.2, h: 0.12, cor: COR.amarelo });
  add(lote(tr, { forca: 0.1, z: 0.3 }));
  // tubulações: cabos, água (com brilho que corre), gás, fibra, esgoto circular com fio d'água e poço
  add(volume(7, 1.2, COR.grafite, { x: -24, y: -3.7, ancora: [0.5, 0], raio: 0.3, z: 0.35 }));
  [COR.magenta, COR.laranja, COR.ciano, COR.branco, COR.amarelo, COR.verde].forEach((c, k) => add(esfera(0.22, c, { x: -26.5 + k * 1.1, y: -3.1, especular: false, z: 0.36 })));
  add(recortar(retangulo(W, 0.95, COR.turquesa, { x: 0, y: -5.2, ancora: [0.5, 0], grad: 'v', forca: 0.7, z: 0.35 }), [retangulo(W, 0.2, claro(COR.turquesa), { y: -4.55, op: 0.8, z: 0.001 }), lote(Array.from({ length: 7 }, (_, k) => ({ x: x0 + 4 + k * 9, y: -5.45, w: 0.4, h: 1.45, cor: escuro(COR.turquesa) })), { forca: 0.1, z: 0.002 })]));
  const fluxo = [];
  for (let i = 0; i < 9; i++) fluxo.push(add(R(1.5, 0.2, claro(COR.turquesa), 0, -4.65, { grad: 'liso', op: 0.9, z: 0.37 })));
  anim.push((t) => fluxo.forEach((m, i) => { const u = frac(t * 0.07 + i / 9); m.position.x = x0 + 2 + ease.inOut(u) * (W - 6); m.scale.x = Math.min(1, u * 14, (1 - u) * 14); }));
  add(esfera(0.55, COR.amarelo, { x: -12, y: -7.2, especular: false, z: 0.36 })); add(esfera(0.38, COR.magenta, { x: -9.8, y: -7.0, especular: false, z: 0.36 })); add(esfera(0.38, COR.ciano, { x: -8.7, y: -7.5, especular: false, z: 0.36 }));
  add(volume(2.6, 1.3, COR.tinta, { x: 14.8, y: -7.4, ancora: [0.5, 0], raio: 0.2, z: 0.36 }));
  [0, 1, 2].forEach((k) => { add(circulo(0.26, COR.laranja, { x: 14.3 + k * 0.7, y: -6.75, grad: 'r', z: 0.37 })); add(circulo(0.26, COR.ciano, { x: 14.3 + k * 0.7, y: -7.4, grad: 'r', z: 0.37 })); });
  add(circulo(1.75, CONCRETO, { x: 5, y: -7.0, grad: 'd', forca: 0.5, z: 0.36 })); add(circulo(1.35, COR.tinta, { x: 5, y: -7.0, grad: 'v', forca: 0.4, z: 0.37 }));
  add(fatia(1.3, 200, 340, COR.turquesa, { x: 5, y: -7.15, grad: 'v', forca: 0.5, op: 0.9, z: 0.38 }));
  add(volume(2.0, 5.0, COR.tinta, { x: 5, y: -5.3, ancora: [0.5, 0], raio: 0.05, z: 0.36 }));
  add(lote(Array.from({ length: 6 }, (_, k) => ({ x: 4.2, y: -5.0 + k * 0.85, w: 1.6, h: 0.12, cor: COR.cinza })), { forca: 0.2, z: 0.37 }));
  const vapor = fumaca({ x: 5, y: 0.4, altura: 5, n: 5, raio: 0.7, vento: 0.8, periodo: 5, cor: COR.branco, z: 0.5, semente: 4 });
  raiz.add(vapor.raiz); anim.push(vapor.animar);
  // túnel: anel de concreto, interior com costelas, luzes e cones que respiram, trilho, dormentes, plataforma
  add(volume(W, 7.8, CONCRETO, { x: 0, y: -17.7, ancora: [0.5, 0], raio: 0.1, z: 0.4 }));
  add(R(W, 6.0, tons(mistura(COR.tinta.base, COR.anil.base, 0.22)), x0, -16.8, { grad: 'v', forca: 0.5, z: 0.41 }));
  add(lote(Array.from({ length: 19 }, (_, k) => ({ x: x0 + 2 + k * 4.2, y: -16.8, w: 0.35, h: 6.0, cor: escuro(CONCRETO) })), { forca: 0.1, z: 0.42 }));
  add(lote(Array.from({ length: 9 }, (_, k) => ({ x: x0 + 4 + k * 8.4, y: -11.2, w: 3.2, h: 0.22, cor: tons(naPaleta('#FFFFFF')) })), { forca: 0.2, z: 0.43 }));
  const cones = [];
  for (let k = 0; k < 9; k++) { const x = x0 + 4 + k * 8.4; cones.push(add(poligono([[x, -11.25], [x + 3.2, -11.25], [x + 5.0, -16.4], [x - 1.8, -16.4]], tons(COR.amarelo.luz), { grad: 'v', forca: 0.9, op: 0.17, z: 0.44 }))); }
  anim.push((t) => cones.forEach((c, i) => { c.material.opacity = 0.17 * (0.8 + 0.2 * pulso(t, 4.4, i * 0.13)); }));
  add(R(W, 0.55, escuro(COR.cinza), x0, -16.85, { grad: 'v', forca: 0.4, z: 0.45 }));
  add(lote(Array.from({ length: 85 }, (_, k) => ({ x: x0 + k * 0.9, y: -16.55, w: 0.4, h: 0.22, cor: COR.marrom })), { forca: 0.2, z: 0.46 }));
  add(R(W, 0.16, claro(COR.cinza), x0, -16.0, { grad: 'liso', z: 0.47 })); add(R(W, 0.1, escuro(COR.cinza), x0, -16.2, { grad: 'liso', z: 0.47 }));
  add(volume(30, 1.0, tons(mistura(CONCRETO.base, COR.anil.base, 0.3)), { x: x0 + 15, y: -15.3, ancora: [0.5, 0], raio: 0.05, z: 0.46 })); add(R(30, 0.18, COR.amarelo, x0, -14.4, { grad: 'liso', z: 0.47 }));
  // gotas que caem do teto com respingo
  const gotas = [[-12, 0.0], [10, 0.45]].map(([gx, f]) => ({ gx, f, m: add(circulo(0.07, claro(COR.ciano), { x: gx, y: -11.4, grad: 'r', z: 0.48 })), r: add(elipse(0.25, 0.04, tons(naPaleta('#FFFFFF')), { x: gx, y: -16.3, grad: 'liso', op: 0.6, z: 0.48 })) }));
  anim.push((t) => gotas.forEach((o) => { const u = frac(t / 2.6 + o.f), q = lim(u / 0.7); o.m.position.y = -11.4 - ease.in(q) * 4.9; o.m.visible = u < 0.7; o.m.scale.set(0.8, 1.3 - 0.3 * (1 - q), 1); const r = lim((u - 0.7) / 0.3); o.r.scale.setScalar(0.1 + 2.0 * ease.out(r)); o.r.material.opacity = 0.6 * (1 - r); o.r.visible = u >= 0.7; }));
  // trem de dois carros parado na estação: portas abrem e fecham em ease e COM ATRASO por porta; balança de leve
  const portas = [], bal = [];
  const trem = grupo('trem', [], { z: 0.5 }), at = pilha(trem, 0.004);
  carroMetro(at, -8 - 15.5 - 0.4, 15.5, corTrem, false, portas, bal);
  carroMetro(at, -8, 15.5, corTrem, true, portas, bal);
  at(volume(0.5, 0.3, COR.grafite, { x: -8.2, y: -14.2, ancora: [0.5, 0], z: 0.0 }));
  raiz.add(trem);
  anim.push((t) => {
    const c = frac(t / 6) * 6, ab = [0, 1, 2].map((i) => { const cc = c - i * 0.25; const f = cc < 1.5 ? 0 : cc < 2.2 ? (cc - 1.5) / 0.7 : cc < 4.2 ? 1 : cc < 4.9 ? 1 - (cc - 4.2) / 0.7 : 0; return ease.suave(lim(f)); });
    portas.forEach((p) => p(ab)); bal.forEach((f) => f(t));
    trem.position.y = 0.04 * Math.sin(2 * Math.PI * t / 2.4); trem.rotation.z = rad(0.15 * Math.sin(2 * Math.PI * (t / 2.4 - 0.1)));
  });
  // sinal luminoso: vermelho parado, verde ao partir, com troca suave
  add(volume(0.5, 1.4, COR.tinta, { x: 13.25, y: -13.9, ancora: [0.5, 0], raio: 0.2, z: 0.5 }));
  const sv = add(circulo(0.18, COR.vermelho, { x: 13.25, y: -13.1, grad: 'r', z: 0.52 })), sg = add(circulo(0.18, COR.verde, { x: 13.25, y: -13.7, grad: 'r', z: 0.52 }));
  const sh = add(daPeca(halo(1.6, COR.vermelho.base, 0.8, { x: 13.25, y: -13.1, z: 0.53 }))), sh2 = add(daPeca(halo(1.6, COR.verde.base, 0.8, { x: 13.25, y: -13.7, z: 0.53 })));
  [sv, sg].forEach((m) => { m.material = m.material.clone(); m.material.transparent = true; });
  anim.push((t) => { const c = frac(t / 6) * 6, v = ease.suave(lim((c - 4.9) / 0.4)); sv.material.opacity = 1 - v; sh.material.opacity = 0.8 * (1 - v); sg.material.opacity = v; sh2.material.opacity = 0.8 * v; });
  // acima do solo: poste, árvore com raízes, hidrante ligado à rede de água
  const pl = posteLuz({ cor: COR.grafite }); pl.raiz.position.set(-23, 0.4, 0.6); pl.raiz.scale.z = 0.1; add(marcarCamada(pl.raiz, 'contexto')); anim.push(pl.animar);
  const arv = arvoreRedonda({ semente: semente + 3, escala: 0.8, cor: Rn.escolher([COR.verde, COR.limao]) }); arv.raiz.position.set(25.5, 0.4, 0.6); arv.raiz.scale.z = 0.1; add(camadaInteira(arv.raiz, 'contexto')); anim.push(arv.animar);
  [[[24.4, -0.6], [22.0, -1.6], [20.0, -1.4]], [[26.6, -0.6], [29.0, -1.5], [29.8, -2.8]], [[25.5, -0.8], [25.6, -2.6], [24.6, -4.0]]].forEach(([a, b, c]) => add(marcarCamada(fita(curvaQ(a, b, c, 8), (s) => 0.38 - 0.28 * s, COR.marrom, { grad: 'liso', z: 0.34 }), 'contexto')));
  const hid = hidrante({ cor: COR.amarelo }); hid.raiz.position.set(19.2, 0.4, 0.6); hid.raiz.scale.z = 0.1; add(marcarCamada(hid.raiz, 'contexto'));
  add(volume(0.7, 4.6, COR.turquesa, { x: 19.2, y: -4.5, ancora: [0.5, 0], raio: 0.1, z: 0.36 }));
  // camadas: céu, cidade ao fundo (reduzida), cidade no meio, corte, frente
  const ceu = ceuBase(P, 60, semente, { H: 60, Y: 20, solX: -22, solY: 24, esc: 0.7 });
  const longe = camadaPredios(P, 250, semente + 2, 'longe', { w: [8, 15], h: [26, 70], gap: [0, 1.2], topos: ['plano', 'antena', 'degraus', 'cupula', 'inclinado'] });
  longe.raiz.scale.setScalar(0.28); longe.raiz.position.set(0, 0.4, 0);
  const meio = camadaPredios(P, 190, semente + 4, 'meio', { w: [11, 20], h: [22, 56], gap: [0.5, 3], topos: ['plano', 'antena', 'degraus', 'caixa', 'painel'] });
  meio.raiz.scale.setScalar(0.4); meio.raiz.position.set(0, 0.5, 0);
  marcarCamada(longe.raiz, 'fundo'); marcarCamada(meio.raiz, 'fundo'); // a cidade atrás da rua é pano de fundo
  const frente = marcarCamada(grupo('frente'), 'frente'); // folhas e bokeh da frente
  const folhas = blobs(60, semente + 8, tons(mistura(COR.verde.base, FUNDO.noite, 0.45)), { w: 9, h: 6, rMin: 0.7, rMax: 1.5, x: -34, y: 3.0, z: 0.05 });
  frente.add(folhas, pontos(24, semente + 41, [P.sol.luz, tons(naPaleta('#FFFFFF'))], { w: 60, h: 24, rMin: 0.2, rMax: 0.9, op: 0.1, x: 0, y: 6 }));
  const cam = cameraCiclo({ periodo: 12, ax: 2.2, ay: 0.5, az: 0.05, roll: 0.25, fase: semente * 0.13 });
  raiz.scale.z = 0.35;
  return montar([
    camada('ceu', ceu, 22), camada('cidade-longe', longe, 10), camada('cidade-meio', meio, 5), { nome: 'corte', raiz, d: 0, animar: (t) => anim.forEach((f) => f(t)) },
    { nome: 'frente', raiz: frente, d: -1.2, animar: (t) => { folhas.rotation.z = rad(2 * Math.sin(2 * Math.PI * t / 5)); } },
  ], cam, [-22, 24], { tam: 1.5, op: 0.08 });
}
