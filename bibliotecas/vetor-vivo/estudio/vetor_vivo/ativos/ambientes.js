// AMBIENTES: o cenário que antes vinha colado nas peças (palco de luz, bokeh, halo, céu, chão, partículas), agora como peça própria, para
// ser escolhido de propósito. Cada item marca as próprias camadas (kit/camadas.js): céu, disco e halo = fundo; bokeh, estrelas e partículas
// = ambiente (ou frente); chão, poça de luz e névoa rente = chao. Cada um tem versão para fundo escuro e para fundo claro (claro: true): no
// claro, o que no escuro é luz (halo aditivo, névoa brilhante) vira tom pastel e sombra suave, porque luz somada a um fundo claro some.
// Escala: a peça que fica na frente tem ~2 de altura com o pé em y = 0 (como o elenco); o quadro vertical 9:16 tem 3,6 x 6,4, centro (0; 1,2).
// Montagem típica (cena): céu + palco ou halo atrás + a peça com soCamadas(peca, ['assunto']) + chão + bokeh ou partículas na frente.
// Tudo anima num laço de 12 s e é função pura de t.
import * as THREE from 'three';
import { COR, FUNDO, tons, mistura } from '../kit/cor.js';
import { circulo, elipse, retangulo, poligono, anel, grupo, halo, rad } from '../kit/forma.js';
import { pontos, nuvem, haloEmAneis, arco, estrela4 } from '../kit/detalhe.js';
import { aleatorio } from '../kit/aleatorio.js';
import { ease, chaves, surgeESome } from '../kit/anim.js';
import { marcarCamada } from '../kit/camadas.js';

const P = 12; // laço
const TAU = Math.PI * 2;
const sen = (t, k = 1, fase = 0) => Math.sin(TAU * (k * t) / P + fase); // seno que fecha no laço (k inteiro)
const pastel = (hex, k = 0.55) => tons(mistura(hex, FUNDO.papel, k)); // tom claro para o fundo claro
const Q = { cx: 0, cy: 1.2, w: 3.6, h: 6.4 }; // quadro 9:16 de referência
const ENQ = [-Q.w / 2, Q.cy - Q.h / 2, Q.w / 2, Q.cy + Q.h / 2];

// ------------------------------------------------------------------ palco de luz: disco, anéis, arco, bokeh e chão atrás de uma peça
function palcoDeLuz({ cor = 'anil', claro = false, semente = 3 } = {}) {
  const t = COR[cor] || COR.anil, R = 0.95, cy = 1.0;
  const raiz = grupo('palco-de-luz');
  const fundo = marcarCamada(grupo('palco-fundo'), 'fundo'), amb = marcarCamada(grupo('palco-ambiente'), 'ambiente'), chao = marcarCamada(grupo('palco-chao'), 'chao');
  const disco = claro ? circulo(R, pastel(t.luz, 0.5), { y: cy, z: -0.9, grad: 'r', forca: 0.3, op: 0.9 }) : circulo(R, t, { y: cy, z: -0.9, grad: 'r', forca: 0.55, op: 0.2 });
  const brilhoG = claro ? null : halo(R * 1.15, t.luz, 0.32, { y: cy, z: -0.95 });
  const aneis = haloEmAneis(R * 0.55, 3, claro ? tons(t.base) : tons(t.luz), claro ? 0.05 : 0.06, { y: cy, z: -0.94 });
  const borda = arco(R * 0.97, R * 1.0, 35, 145, claro ? tons(t.base) : tons(t.luz), { y: cy, z: -0.87, op: claro ? 0.28 : 0.4 });
  const acA = circulo(R * 0.6, claro ? pastel(COR.rosa.luz, 0.35) : COR.magenta, { x: -R * 0.55, y: cy - R * 0.35, z: -0.88, op: claro ? 0.32 : 0.1, grad: 'r', forca: 0.6 });
  const acB = circulo(R * 0.48, claro ? pastel(COR.ciano.luz, 0.35) : COR.ciano, { x: R * 0.6, y: cy + R * 0.5, z: -0.88, op: claro ? 0.28 : 0.1, grad: 'r', forca: 0.6 });
  fundo.add(...[brilhoG, disco, aneis, acA, acB, borda].filter(Boolean));
  const miudo = claro
    ? pontos(26, semente, [t.base, COR.rosa.base, COR.ciano.base], { w: 2.2, h: 2.6, rMin: 0.012, rMax: 0.04, op: 0.3, y: cy, z: -0.85 })
    : pontos(28, semente, [t.luz, COR.rosa.luz, COR.ciano.luz, COR.branco.base], { w: 2.2, h: 2.6, rMin: 0.012, rMax: 0.045, op: 0.45, y: cy, z: -0.85 });
  const graudo = claro
    ? pontos(12, semente + 3, [pastel(t.luz, 0.3).base, pastel(COR.rosa.luz, 0.3).base], { w: 2.4, h: 2.6, rMin: 0.08, rMax: 0.2, op: 0.4, y: cy, z: -0.92 })
    : pontos(14, semente + 3, [t.base, COR.roxo.base, COR.magenta.sombra, COR.azul.base], { w: 2.4, h: 2.6, rMin: 0.08, rMax: 0.22, op: 0.15, y: cy, z: -0.92 });
  amb.add(graudo, miudo);
  const poca = claro ? elipse(0.78, 0.075, COR.grafite, { y: 0.004, z: -0.5, op: 0.14, grad: 'r', forca: 0.3 }) : elipse(0.85, 0.085, tons(t.luz), { y: 0.004, z: -0.5, op: 0.22, grad: 'r', forca: 0.5 });
  const nevoa = nuvem(16, semente + 7, claro ? pastel(t.luz, 0.6) : COR.roxo, { w: 2.1, h: 0.3, rMin: 0.1, rMax: 0.22, op: claro ? 0.4 : 0.2, y: 0.08, z: -0.55 });
  nevoa.scale.y = 0.45; // blobs achatados: névoa, não bolhas
  chao.add(poca, nevoa);
  raiz.add(fundo, amb, chao);
  const animar = (tt) => {
    disco.scale.setScalar(1 + 0.02 * sen(tt, 2)); // respira em 6 s
    aneis.children.forEach((a, i) => a.scale.setScalar(1 + 0.03 * sen(tt, 2, -0.6 * i))); // cada anel atrasa o de dentro
    if (brilhoG) brilhoG.scale.setScalar(1 + 0.04 * sen(tt, 2, -0.3));
    acA.position.x = -R * 0.55 + 0.05 * sen(tt, 1); acA.position.y = cy - R * 0.35 + 0.04 * sen(tt, 1, 1.3);
    acB.position.x = R * 0.6 + 0.05 * sen(tt, 1, 2.1); acB.position.y = cy + R * 0.5 + 0.04 * sen(tt, 1, 0.4);
    miudo.position.x = 0.05 * sen(tt, 1); miudo.position.y = cy + 0.04 * sen(tt, 2, 1);
    graudo.position.x = -0.03 * sen(tt, 1, 0.8); graudo.position.y = cy + 0.025 * sen(tt, 1, 2); // o de longe anda menos (paralaxe)
    nevoa.position.x = 0.06 * sen(tt, 1, 0.5);
  };
  animar(0);
  return { raiz, animar };
}

// ------------------------------------------------------------------ bokeh: círculos fora de foco em três escalas, que derivam devagar
const TONS = { misto: ['anil', 'roxo', 'magenta', 'ciano'], frio: ['ciano', 'azul', 'anil', 'turquesa'], quente: ['magenta', 'laranja', 'amarelo', 'rosa'] };
function bokeh({ tom = 'misto', claro = false, frente = false, semente = 5 } = {}) {
  const cs = (TONS[tom] || TONS.misto).map((n) => COR[n]);
  const raiz = marcarCamada(grupo('bokeh'), frente ? 'frente' : 'ambiente');
  let camadas;
  if (frente) {
    camadas = [
      pontos(7, semente, cs.map((c) => (claro ? pastel(c.luz, 0.3).base : c.luz)), { w: Q.w, h: Q.h, rMin: 0.35, rMax: 0.8, op: claro ? 0.22 : 0.09, y: Q.cy, z: 0.9 }),
      pontos(10, semente + 1, cs.map((c) => c.base), { w: Q.w, h: Q.h, rMin: 0.12, rMax: 0.3, op: claro ? 0.12 : 0.14, y: Q.cy, z: 0.95 }),
    ];
  } else {
    camadas = [
      pontos(16, semente, cs.map((c) => (claro ? pastel(c.luz, 0.35).base : c.base)), { w: Q.w, h: Q.h, rMin: 0.15, rMax: claro ? 0.34 : 0.45, op: claro ? 0.22 : 0.13, y: Q.cy, z: -1.2 }),
      pontos(24, semente + 1, cs.map((c) => (claro ? c.base : c.luz)), { w: Q.w, h: Q.h, rMin: 0.05, rMax: 0.12, op: claro ? 0.14 : 0.3, y: Q.cy, z: -1.1 }),
      pontos(40, semente + 2, claro ? cs.map((c) => c.sombra) : [COR.branco.base, ...cs.map((c) => c.luz)], { w: Q.w, h: Q.h, rMin: 0.008, rMax: 0.02, op: claro ? 0.3 : 0.7, y: Q.cy, z: -1.0 }),
    ];
  }
  raiz.add(...camadas);
  const animar = (tt) => camadas.forEach((c, i) => { const k = frente ? 1.6 - 0.4 * i : 0.5 + 0.35 * i; c.position.x = 0.08 * k * sen(tt, 1, i * 1.7); c.position.y = Q.cy + 0.06 * k * sen(tt, 1, 0.9 + i); });
  animar(0);
  return { raiz, animar };
}

// ------------------------------------------------------------------ halo de foco: luz atrás da peça, para separar a peça do fundo
function haloDeFoco({ cor = 'anil', claro = false, r = 1.1 } = {}) {
  const t = COR[cor] || COR.anil, cy = 1.0;
  const raiz = marcarCamada(grupo('halo-de-foco'), 'fundo');
  // no escuro a separação vem de LUZ (halo aditivo forte e anéis claros); um disco opaco e escuro deixava o amarelo marrom e o anil apagado
  const brilhoG = claro ? null : halo(r * 1.6, t.luz, 0.75, { y: cy, z: -0.9 }); // na frente do disco e dos anéis: o brilho aditivo atrás deles era tapado (aro escuro)
  const disco = claro ? circulo(r, pastel(t.luz, 0.45), { y: cy, z: -0.98, grad: 'r', forca: 0.35, op: 0.85 }) : circulo(r * 0.92, tons(t.luz), { y: cy, z: -0.98, grad: 'r', forca: 0.7, op: 0.1 });
  const aneis = haloEmAneis(r * 0.6, 4, claro ? tons(t.base) : tons(t.luz), claro ? 0.04 : 0.07, { y: cy, z: -0.97 });
  const aro = claro ? anel(r * 1.02, r * 1.05, tons(t.base), { y: cy, z: -0.96, op: 0.25, grad: 'liso' }) : null;
  raiz.add(...[brilhoG, disco, aneis, aro].filter(Boolean));
  const animar = (tt) => {
    disco.scale.setScalar(1 + 0.025 * sen(tt, 2));
    if (brilhoG) brilhoG.scale.setScalar(1 + 0.05 * sen(tt, 2, -0.4));
    aneis.children.forEach((a, i) => a.scale.setScalar(1 + 0.035 * sen(tt, 2, -0.5 * i)));
    if (aro) aro.scale.setScalar(1 + 0.02 * sen(tt, 2, -0.8));
  };
  animar(0);
  return { raiz, animar };
}

// ------------------------------------------------------------------ céu: degradê em várias paradas de cor (malha com cor por vértice)
function degrade(w, h, paradas, { y = 0, z = 0 } = {}) {
  // paradas: [[v, hex], ...] com v de 0 (topo) a 1 (base), em ordem
  const geo = new THREE.PlaneGeometry(w, h, 1, 24), p = geo.attributes.position, cores = new Float32Array(p.count * 3), c = new THREE.Color(), a = new THREE.Color(), b = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const v = 0.5 - p.getY(i) / h; // 0 no topo, 1 na base
    let k = 0; while (k < paradas.length - 2 && v > paradas[k + 1][0]) k++;
    const [v0, h0] = paradas[k], [v1, h1] = paradas[k + 1], u = Math.min(1, Math.max(0, (v - v0) / Math.max(1e-6, v1 - v0)));
    c.copy(a.set(h0)).lerp(b.set(h1), ease.suave(u));
    cores[i * 3] = c.r; cores[i * 3 + 1] = c.g; cores[i * 3 + 2] = c.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(cores, 3));
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }));
  m.position.set(0, y, z);
  return m;
}
function ceu({ tipo = 'noite', lua = false, semente = 7 } = {}) {
  const R = aleatorio(semente), W = 5, H = 8, cy = Q.cy;
  const raiz = grupo('ceu'), fundo = marcarCamada(grupo('ceu-fundo'), 'fundo'), amb = marcarCamada(grupo('ceu-ambiente'), 'ambiente');
  const PARADAS = {
    noite: [[0, FUNDO.abismo], [0.45, FUNDO.noite], [0.8, FUNDO.violeta], [1, mistura(FUNDO.violeta, COR.magenta.sombra, 0.35)]],
    crepusculo: [[0, FUNDO.violeta], [0.35, FUNDO.crepusculo], [0.65, mistura(COR.magenta.base, COR.rosa.base, 0.4)], [0.85, COR.laranja.luz], [1, COR.amarelo.luz]],
    dia: [[0, mistura(FUNDO.dia, COR.azul.base, 0.35)], [0.6, FUNDO.dia], [1, FUNDO.aurora]],
    tempestade: [[0, mistura(FUNDO.abismo, COR.grafite.base, 0.5)], [0.55, COR.grafite.sombra], [1, mistura(COR.roxo.sombra, COR.grafite.base, 0.5)]],
  };
  fundo.add(degrade(W, H, PARADAS[tipo] || PARADAS.noite, { y: cy, z: -3 }));
  const mov = []; // [obj, ax, ay, k, fase, x0, y0]: deriva em volta da posição de partida
  // astro: sol (crepúsculo, dia) ou lua (noite com lua)
  if (tipo === 'dia' || tipo === 'crepusculo' || lua) {
    const ehSol = tipo !== 'noite', x = ehSol ? 0.7 : -0.8, y = tipo === 'crepusculo' ? cy - 2.3 : cy + 2.1, r = ehSol ? 0.42 : 0.3;
    const corA = ehSol ? (tipo === 'crepusculo' ? COR.laranja : COR.amarelo) : COR.branco;
    const astro = grupo('astro', [
      halo(r * 4, corA.luz, tipo === 'dia' ? 0.5 : 0.65, { z: -0.02 }),
      haloEmAneis(r * 1.1, 3, tons(corA.luz), 0.1, { z: -0.01 }),
      circulo(r, corA, { grad: 'r', forca: 0.4 }),
      ...(ehSol ? [] : [circulo(r * 0.22, tons(COR.cinza.luz), { x: -r * 0.3, y: r * 0.2, z: 0.001, op: 0.5 }), circulo(r * 0.14, tons(COR.cinza.luz), { x: r * 0.35, y: -r * 0.25, z: 0.001, op: 0.45 }), circulo(r * 0.09, tons(COR.cinza.luz), { x: r * 0.1, y: r * 0.5, z: 0.001, op: 0.4 })]),
    ], { x, y, z: -2.5 });
    fundo.add(astro);
    mov.push([astro, 0.04, 0.03, 1, 0.3, x, y]);
  }
  // nuvens: duas faixas que andam em velocidades diferentes (a de perto anda mais)
  if (tipo !== 'noite') {
    const corN = { crepusculo: COR.rosa, dia: COR.branco, tempestade: COR.grafite }[tipo];
    const opN = { crepusculo: 0.6, dia: 0.95, tempestade: 0.9 }[tipo];
    [[cy + 1.6, 0.8, -2.2, 0.06], [cy - 0.6, 1.0, -2.0, 0.1]].forEach(([y, s, z, k], i) => {
      const faixa = grupo('nuvens', [0, 1, 2].map((j) => nuvem(14, R.inteiro(1, 9999), tipo === 'tempestade' && i ? COR.cinza : corN, { w: 1.6 * s, h: 0.45 * s, rMin: 0.12 * s, rMax: 0.3 * s, op: opN, x: -1.6 + j * 1.6 + R.faixa(-0.3, 0.3), y: R.faixa(-0.2, 0.2) })), { y, z });
      fundo.add(faixa); mov.push([faixa, k * 3, 0.02, 1, i * 2, 0, y]);
    });
  }
  if (tipo === 'noite' || tipo === 'crepusculo') {
    const neb = nuvem(14, R.inteiro(1, 9999), COR.roxo, { w: 4.4, h: 2.4, rMin: 0.6, rMax: 1.2, op: 0.05, x: 0.4, y: cy + 1.2, z: -2.8 }); neb.scale.y = 0.6; fundo.add(neb); // névoa de fundo: blobs grandes, ralos e achatados
    const altura = tipo === 'noite' ? H : H * 0.45, yE = tipo === 'noite' ? cy : cy + H * 0.27;
    const est = [
      pontos(70, R.inteiro(1, 9999), [COR.branco.base, COR.ciano.luz, COR.anil.luz], { w: W, h: altura, rMin: 0.006, rMax: 0.014, op: 0.9, y: yE, z: -2.6 }),
      pontos(24, R.inteiro(1, 9999), [COR.branco.base, COR.amarelo.luz], { w: W, h: altura, rMin: 0.016, rMax: 0.028, op: 0.85, y: yE, z: -2.59 }),
    ];
    amb.add(...est);
    mov.push(['cintila', est]);
    const brilhos = [0, 1, 2, 3].map((i) => { const s = estrela4(R.faixa(0.06, 0.11), i % 2 ? tons(COR.amarelo.luz) : tons(COR.branco.base), { x: R.faixa(-W * 0.4, W * 0.4), y: yE + R.faixa(-altura * 0.4, altura * 0.4), z: -2.5 }); amb.add(s); return { s, fase: R.n() }; });
    mov.push(['brilhos', brilhos]);
  }
  // tempestade: relâmpago duplo (clarão rápido de 2 quadros que some em ~8) e o raio aparece só no clarão
  let clarao = null, raio = null;
  if (tipo === 'tempestade') {
    clarao = retangulo(W, H, COR.branco, { y: cy, z: -1.9, grad: 'liso', op: 1 });
    clarao.material = clarao.material.clone(); clarao.material.transparent = true; clarao.material.opacity = 0;
    raio = poligono([[0.1, 0.9], [-0.15, 0.1], [0.05, 0.12], [-0.12, -0.8], [0.22, 0.25], [0.02, 0.22], [0.2, 0.9]], tons(COR.amarelo.luz), { x: -0.6, y: cy + 1.4, z: -2.1, grad: 'liso' });
    fundo.add(clarao, raio);
  }
  raiz.add(fundo, amb);
  const animar = (tt) => {
    for (const m of mov) {
      if (m[0] === 'brilhos') { m[1].forEach(({ s, fase }) => { const u = (tt / 4 + fase) % 1, k = Math.sin(Math.PI * ease.suave(Math.min(1, u * 2.5))) ** 2; s.scale.setScalar(0.001 + k); s.rotation.z = rad(20 * k); }); continue; }
      if (m[0] === 'cintila') { m[1].forEach((e, i) => { e.material.opacity = 0.62 + 0.3 * sen(tt, 3, i * Math.PI); }); continue; } // os dois grupos de estrelas cintilam em contrafase
      const [o, ax, ay, k, fase, x0, y0] = m;
      o.position.x = x0 + ax * sen(tt, k, fase); o.position.y = y0 + ay * sen(tt, k * 2, fase + 1);
    }
    if (clarao) {
      const f = chaves(tt % P, [[0, 0], [4.0, 0], [4.07, 0.32], [4.3, 0], [4.45, 0], [4.5, 0.22], [4.9, 0], [P, 0]], ease.suave);
      clarao.material.opacity = f; raio.visible = f > 0.04; // o raio aparece inteiro no clarão, como na vida
    }
  };
  animar(0);
  return { raiz, animar };
}

// ------------------------------------------------------------------ chão: poça de luz, névoa rente, piso de estúdio ou sombra suave
function chao({ tipo = 'luz', cor = 'anil', claro = false, semente = 11 } = {}) {
  const t = COR[cor] || COR.anil;
  const raiz = marcarCamada(grupo('chao-' + tipo), 'chao'), mov = [];
  if (tipo === 'luz') {
    const a = elipse(1.05, 0.16, claro ? pastel(t.luz, 0.4) : tons(t.luz), { y: 0.0, z: -0.6, grad: 'r', forca: 0.6, op: claro ? 0.7 : 0.35 });
    const b = elipse(0.55, 0.08, claro ? tons(t.base) : tons(COR.branco.base), { y: 0.0, z: -0.59, grad: 'r', forca: 0.5, op: claro ? 0.12 : 0.3 });
    const p = pontos(18, semente, claro ? [t.base] : [t.luz, COR.branco.base], { w: 1.8, h: 0.22, rMin: 0.006, rMax: 0.016, op: claro ? 0.4 : 0.7, y: 0.02, z: -0.58 });
    raiz.add(a, b, p); mov.push([b, 'esc'], [p, 'x']);
  } else if (tipo === 'nevoa') {
    const c1 = nuvem(26, semente, claro ? pastel(t.luz, 0.65) : COR.roxo, { w: 3.6, h: 0.5, rMin: 0.12, rMax: 0.3, op: claro ? 0.4 : 0.2, y: 0.12, z: -0.4 });
    const c2 = nuvem(18, semente + 1, claro ? pastel(COR.rosa.luz, 0.65) : COR.anil, { w: 3.2, h: 0.36, rMin: 0.1, rMax: 0.22, op: claro ? 0.32 : 0.16, y: 0.05, z: 0.3 });
    c1.scale.y = 0.45; c2.scale.y = 0.4; // blobs achatados: névoa, não bolhas
    raiz.add(c1, c2); mov.push([c1, 'x'], [c2, '-x']);
  } else if (tipo === 'piso') {
    const piso = retangulo(5, 1.8, claro ? pastel(t.luz, 0.75) : tons(mistura(FUNDO.violeta, t.sombra, 0.45)), { y: -0.9, z: -0.7, grad: 'v', forca: 0.5 });
    const linha = retangulo(5, 0.025, claro ? tons(t.base) : tons(t.luz), { y: 0, z: -0.69, grad: 'liso', op: claro ? 0.35 : 0.6 });
    const reflexo = elipse(0.9, 0.12, claro ? tons(t.base) : tons(t.luz), { y: -0.05, z: -0.68, grad: 'r', forca: 0.5, op: claro ? 0.08 : 0.18 });
    raiz.add(piso, linha, reflexo); mov.push([reflexo, 'esc']);
  } else { // sombra suave: contato no chão para fundo claro (ou escuro)
    const s1 = elipse(0.8, 0.075, COR.grafite, { y: 0.0, z: -0.5, grad: 'r', forca: 0.3, op: claro ? 0.18 : 0.35 });
    const s2 = elipse(0.45, 0.04, COR.grafite, { y: 0.0, z: -0.49, grad: 'r', forca: 0.3, op: claro ? 0.14 : 0.3 });
    raiz.add(s1, s2); mov.push([s2, 'esc']);
  }
  const animar = (tt) => mov.forEach(([o, m]) => {
    if (m === 'esc') o.scale.set(1 + 0.04 * sen(tt, 2), 1 + 0.02 * sen(tt, 2), 1);
    else o.position.x = (m === '-x' ? -1 : 1) * 0.12 * sen(tt, 1, m === '-x' ? 1.2 : 0);
  });
  animar(0);
  return { raiz, animar };
}

// ------------------------------------------------------------------ partículas: poeira, faíscas, bolhas e brasas (cada uma nasce e some no laço)
// (na folha, o 1º instante é t=1: em t=0 as faíscas caem entre duas piscadas e a célula sai quase vazia)
function particulas({ tipo = 'poeira', claro = false, frente = false, semente = 9 } = {}) {
  const R = aleatorio(semente), raiz = marcarCamada(grupo('particulas-' + tipo), frente ? 'frente' : 'ambiente'), ps = [];
  const n = { poeira: 34, faiscas: 14, bolhas: 16, brasas: 26 }[tipo] || 30;
  for (let i = 0; i < n; i++) {
    // faíscas ficam em volta de onde está a peça (x ±1,2; y de 0,2 a 2,6); o resto se espalha pelo quadro e sobe
    const x0 = tipo === 'faiscas' ? R.faixa(-1.2, 1.2) : R.faixa(-Q.w * 0.45, Q.w * 0.45), y0 = tipo === 'faiscas' ? R.faixa(0.2, 2.6) : Q.cy + R.faixa(-Q.h * 0.45, Q.h * 0.2), k = R.inteiro(1, 3), fase = R.n(), z = (frente ? 0.8 : -0.3) + i * 0.0005;
    let o;
    if (tipo === 'faiscas') o = estrela4(R.faixa(0.09, 0.18), i % 3 ? tons(claro ? COR.laranja.base : COR.branco.base) : tons(COR.amarelo.luz), { x: x0, y: y0, z });
    else if (tipo === 'bolhas') { const r = R.faixa(0.03, 0.09); o = grupo('bolha', [claro ? anel(r * 0.85, r, tons(COR.azul.base), { grad: 'liso', op: 0.5 }) : circulo(r, tons(COR.ciano.luz), { grad: 'r', forca: 0.5, op: 0.35 }), circulo(r * 0.28, COR.branco, { x: -r * 0.35, y: r * 0.35, z: 0.001, grad: 'liso', op: 0.9 })], { x: x0, y: y0, z }); }
    else if (tipo === 'brasas') o = circulo(R.faixa(0.016, 0.04), tons(R.escolher([COR.laranja.luz, COR.amarelo.luz, COR.vermelho.luz])), { x: x0, y: y0, z, grad: 'r', forca: 0.4 });
    else o = circulo(R.faixa(0.012, 0.03), claro ? tons(R.escolher([COR.anil.sombra, COR.roxo.sombra, COR.cinza.sombra])) : tons(R.escolher([COR.branco.base, COR.ciano.luz, COR.amarelo.luz])), { x: x0, y: y0, z, grad: 'liso', op: claro ? 0.6 : 0.85 });
    raiz.add(o); ps.push({ o, x0, y0, k, fase, s0: 1 });
  }
  const sobe = { poeira: 0.9, bolhas: 2.4, brasas: 2.0 }[tipo] || 0;
  const animar = (tt) => ps.forEach((p) => {
    const u = (tt * p.k / P + p.fase) % 1;
    if (tipo === 'faiscas') { const w = Math.max(0, Math.min(1, (u - 0.05) / 0.55)), k = Math.sin(Math.PI * ease.suave(w)) ** 2; p.o.scale.setScalar(0.001 + k); p.o.rotation.z = rad(25 * k); return; }
    p.o.position.y = p.y0 + sobe * u;
    p.o.position.x = p.x0 + (tipo === 'brasas' ? 0.12 : 0.05) * Math.sin(TAU * (u * (tipo === 'bolhas' ? 3 : 2)) + p.fase * 6);
    const pisca = tipo === 'brasas' ? 0.75 + 0.25 * Math.sin(TAU * u * 7 + p.fase * 9) : 1;
    p.o.scale.setScalar(Math.max(0.001, surgeESome(u, 0.2) * pisca)); // nasce e some: o laço nunca teleporta
  });
  animar(0);
  return { raiz, animar };
}

const QUADROS = [0, 3, 6, 9];
const VERTICAL = [270, 480];
export const familia = {
  id: 'ambientes',
  nome: 'Ambientes (cenário à parte: palco, bokeh, halo, céu, chão, partículas)',
  itens: {
    'palco-de-luz': { descricao: 'Disco de luz que respira, anéis que atrasam, arco de borda, dois acentos, bokeh em duas escalas, poça de luz e névoa rente atrás de uma peça. Camadas: fundo, ambiente, chão. Variantes: anil, magenta, turquesa, laranja; claro (anil, rosa) para fundo claro.', criar: palcoDeLuz, variantes: [{ cor: 'anil' }, { cor: 'magenta' }, { cor: 'turquesa' }, { cor: 'laranja' }, { cor: 'anil', claro: true, fundoFolha: 'claro' }, { cor: 'rosa', claro: true, fundoFolha: 'claro' }], quadros: QUADROS, celula: VERTICAL, enquadrar: [-1.4, -0.4, 1.4, 2.4] },
    bokeh: { descricao: 'Bokeh em três escalas (grandes, médios, pontinhos que cintilam), cada escala derivando no seu passo. Variantes: misto, frio, quente, na frente da peça (camada frente) e claro.', criar: bokeh, variantes: [{ tom: 'misto' }, { tom: 'frio' }, { tom: 'quente' }, { tom: 'misto', frente: true }, { tom: 'misto', claro: true, fundoFolha: 'claro' }], quadros: QUADROS, celula: VERTICAL, enquadrar: ENQ },
    'halo-de-foco': { descricao: 'Luz atrás da peça para separá-la do fundo: brilho, disco e anéis que respiram. Use com peça escura em fundo escuro (pele e cabelo escuros, roupa preta). Variantes: anil, magenta, amarelo; claro com aro.', criar: haloDeFoco, variantes: [{ cor: 'anil' }, { cor: 'magenta' }, { cor: 'amarelo' }, { cor: 'anil', claro: true, fundoFolha: 'claro' }], quadros: QUADROS, celula: VERTICAL, enquadrar: [-1.6, -0.6, 1.6, 2.6] },
    ceu: { descricao: 'Céu vertical 9:16 em degradê de várias cores: noite com estrelas e brilhos, noite com lua, crepúsculo com sol baixo e nuvens, dia com sol e nuvens, tempestade com nuvens pesadas e relâmpago duplo. Céu e nuvens = fundo; estrelas = ambiente.', criar: ceu, variantes: [{ tipo: 'noite' }, { tipo: 'noite', lua: true }, { tipo: 'crepusculo' }, { tipo: 'dia', fundoFolha: 'dia' }, { tipo: 'tempestade' }], quadros: [0, 3, 4.07, 9], celula: VERTICAL, enquadrar: ENQ },
    chao: { descricao: 'Onde a peça pisa: poça de luz com pontinhos, névoa rente em duas camadas, piso de estúdio com linha do horizonte e reflexo, sombra suave de contato. Variantes de fundo escuro e claro.', criar: chao, variantes: [{ tipo: 'luz' }, { tipo: 'nevoa' }, { tipo: 'piso' }, { tipo: 'sombra', claro: true, fundoFolha: 'claro' }, { tipo: 'nevoa', claro: true, fundoFolha: 'claro' }], quadros: QUADROS, celula: VERTICAL, enquadrar: [-1.8, -1.2, 1.8, 1.0] },
    particulas: { descricao: 'Partículas no ar, cada uma nasce e some no laço: poeira que sobe devagar, faíscas que piscam, bolhas que sobem balançando, brasas que sobem tremulando. Variantes: poeira, faíscas, bolhas, brasas, poeira clara.', criar: particulas, variantes: [{ tipo: 'poeira' }, { tipo: 'faiscas' }, { tipo: 'bolhas' }, { tipo: 'brasas' }, { tipo: 'poeira', claro: true, fundoFolha: 'claro' }], quadros: [1, 3, 6, 9], celula: VERTICAL, enquadrar: [-1.0, 0.0, 1.0, 3.55] }, // a folha mostra um recorte de 2 x 3,55 do quadro
  },
};
