// Rua e mobiliário urbano da família "cidades". Vista lateral achatada: o chão visível (calçada, meio-fio, pista) fica ABAIXO de
// y = 0, como num cenário de animação; as peças ficam em pé com a base em y = 0 de cada peça e a rua as põe sobre a calçada.
//
// Animação (tudo em kit/anim.js, função pura de t):
//  - semáforo: ciclo de 8 s (verde, amarelo, vermelho) com TROCA SUAVE de brilho (o halo de um apaga enquanto o outro acende);
//    o foco de pedestre pisca nos últimos segundos. Pivôs: nenhum; movimento: opacidade e escala dos halos, sempre eased.
//  - poste de luz: halo que respira e três mariposas que orbitam a lâmpada (raios e velocidades diferentes, sempre atrasadas).
//  - vaso e arbusto: folhas balançam em fila; bolardo: faixa refletiva pulsa devagar; lixeira: tampa respira.
// A cena `rua` tem 7 camadas com paralaxe (céu, cidade longe, cidade meio, fachada, rua, primeiro plano) e câmera que nunca para.
import {
  COR, FUNDO, tons, mistura, retangulo, circulo, elipse, poligono, traco, grupo, halo, rad,
  aleatorio, pilha, R, Rb, lote, fita, curvaQ, frac, pulso, lim, ease, claro, escuro,
  volume, recortar, brilho, blobs, pontos, sombraDeChao, cameraCiclo, CONCRETO, ASFALTO,
} from './cidades_base.js';
import { HORAS, ceuBase, camadaPredios, camadaFrente, montar, camada, aves } from './cidades_cenas.js';
import { toldo, lanterna } from './cidades_detalhes.js';
import { naPaleta } from '../kit/cor.js'; // cor escrita direto segue a paleta do humor (kit/humor.js)
import { marcarCamada, daPeca } from '../kit/camadas.js'; // cenário por camada; brilho, pontilhado e folhas de cada peça = daPeca

// ---------------------------------------------------------------- semáforo: ciclo de 8 s, troca suave
export const CICLO_SEMAFORO = 8;
export function estadoSemaforo(t) {
  const c = frac(t / CICLO_SEMAFORO) * CICLO_SEMAFORO;
  return c < 3.6 ? 'verde' : c < 4.6 ? 'amarelo' : 'vermelho';
}
// intensidade 0..1 de cada foco, com subida e descida suaves de 0,35 s em volta de cada troca
function intensidades(t) {
  const c = frac(t / CICLO_SEMAFORO) * CICLO_SEMAFORO, sobe = (a) => ease.suave(lim((c - a) / 0.35));
  const verde = (c < 4 ? 1 - sobe(3.6) : 0) + sobe(7.65), amarelo = sobe(3.6) * (1 - sobe(4.6)), vermelho = sobe(4.6) * (1 - sobe(7.65));
  return { verde: lim(verde), amarelo: lim(amarelo), vermelho: lim(vermelho) };
}
function lampada(add, cor, x, y, r) {
  add(circulo(r * 1.25, tons(COR.tinta.sombra), { x, y, grad: 'liso' }));
  add(circulo(r, escuro(cor), { x, y, grad: 'v', forca: 0.3, z: 0.001 }));
  const acesa = add(circulo(r, cor, { x, y, grad: 'r', forca: 0.6, z: 0.002 }));
  acesa.material = acesa.material.clone(); acesa.material.transparent = true;
  add(brilho(r * 0.3, { x: x - r * 0.3, y: y + r * 0.32, z: 0.003 }));
  const bril = add(daPeca(halo(r * 5, cor.base, 0.9, { x, y, z: 0.004 })));
  return (i) => { acesa.material.opacity = i; bril.material.opacity = 0.9 * i; bril.scale.setScalar(0.8 + 0.3 * i); };
}
export function semaforo({ cor = COR.grafite } = {}) {
  const raiz = grupo('semaforo'), add = pilha(raiz);
  add(volume(0.6, 0.4, cor, { x: 0, y: 0, ancora: [0.5, 0], raio: 0.06 }));
  add(volume(0.2, 4.4, cor, { x: 0, y: 0.2, ancora: [0.5, 0], raio: 0.09, z: 0.001 }));
  add(retangulo(0.34, 0.12, claro(cor), { x: 0, y: 0.5, grad: 'liso', z: 0.002 }));
  add(traco([[0.05, 4.1], [0.55, 4.1]], 0.1, cor, { ponta: 'seca', z: -0.001 }));
  add(volume(0.8, 2.2, COR.tinta, { x: 0.2, y: 2.7, ancora: [0.5, 0], raio: 0.22, z: 0.002 }));
  const L = [lampada(add, COR.vermelho, 0.2, 4.45, 0.25), lampada(add, COR.amarelo, 0.2, 3.85, 0.25), lampada(add, COR.verde, 0.2, 3.25, 0.25)];
  for (const y of [4.45, 3.85, 3.25]) add(poligono([[-0.18, y + 0.3], [0.58, y + 0.3], [0.52, y + 0.5], [-0.12, y + 0.5]], tons(COR.tinta.sombra), { grad: 'liso', z: 0.005 }));
  add(volume(0.7, 1.2, COR.tinta, { x: -0.15, y: 1.45, ancora: [0.5, 0], raio: 0.18, z: 0.002 }));
  const P = [lampada(add, COR.vermelho, -0.15, 2.0, 0.2), lampada(add, COR.verde, -0.15, 1.6, 0.2)];
  add(volume(0.28, 0.4, COR.amarelo, { x: -0.25, y: 0.9, ancora: [0.5, 0], raio: 0.05, z: 0.002 }));
  add(circulo(0.07, COR.vermelho, { x: -0.25, y: 1.2, grad: 'r', z: 0.004 }));
  add(circulo(0.4, COR.branco, { x: 0.2, y: 5.0, grad: 'd', z: 0.002 })); add(circulo(0.3, COR.azul, { x: 0.2, y: 5.0, grad: 'd', z: 0.003 })); add(retangulo(0.08, 0.34, COR.branco, { x: 0.2, y: 5.0, z: 0.004 }));
  const animar = (t) => {
    const I = intensidades(t), c = frac(t / CICLO_SEMAFORO) * CICLO_SEMAFORO;
    L[0](I.vermelho); L[1](I.amarelo); L[2](I.verde);
    const anda = ease.suave(lim((c - 4.9) / 0.35)) * (1 - ease.suave(lim((c - 7.0) / 0.2)));
    const pisca = c > 7.0 && c < 8 ? 0.5 + 0.5 * Math.sin((c - 7) * 22) : 0;
    P[1](anda + pisca * (1 - anda)); P[0](1 - Math.max(anda, pisca * 0.8));
  };
  animar(0);
  return { raiz, animar, altura: 5.4 };
}

// ---------------------------------------------------------------- poste de luz com braço curvo, mariposas e halo que respira
export function posteLuz({ cor = COR.grafite } = {}) {
  const raiz = grupo('poste'), add = pilha(raiz);
  const cone = poligono([[0.9, 6.7], [2.4, 6.7], [5.8, 0], [-2.6, 0]], COR.amarelo, { grad: 'v', forca: 0.9, op: 0.2 });
  cone.position.z = -0.2; raiz.add(cone);
  const poca = elipse(3.6, 0.6, COR.amarelo, { x: 1.6, y: 0.1, op: 0.3, grad: 'r', forca: 0.8 }); poca.position.z = -0.19; raiz.add(poca);
  add(volume(0.8, 0.55, cor, { x: 0, y: 0, ancora: [0.5, 0], raio: 0.08 }));
  add(volume(0.46, 0.25, cor, { x: 0, y: 0.5, ancora: [0.5, 0], raio: 0.08, z: 0.001 }));
  add(fita([[0, 0.7], [0, 5.6], ...curvaQ([0, 5.6], [0, 7.05], [1.55, 7.05], 8).slice(1)], (s) => 0.3 - 0.1 * s, cor, { grad: 'h', forca: 0.55, z: 0.002 }));
  const aneis = [];
  for (const y of [1.2, 3.0, 4.8]) aneis.push({ x: -0.19, y, w: 0.38, h: 0.12, cor: claro(cor) });
  add(lote(aneis, { forca: 0.2, z: 0.004 }));
  add(volume(1.8, 0.46, cor, { x: 1.75, y: 6.62, ancora: [0.5, 0], raio: 0.2, z: 0.003 }));
  add(retangulo(1.3, 0.14, COR.amarelo, { x: 1.75, y: 6.55, grad: 'v', z: 0.005 }));
  const bril = add(daPeca(halo(3.8, COR.amarelo.luz, 0.9, { x: 1.75, y: 6.4, z: 0.006 }))); // a luz (com o cone e a poça) segue o poste
  const mar = [0, 1, 2].map(() => add(circulo(0.07, tons(naPaleta('#FFFFFF')), { grad: 'liso', z: 0.007 })));
  return { raiz, altura: 7.3, animar: (t) => {
    bril.scale.setScalar(1 + 0.04 * Math.sin(2 * Math.PI * t / 3.3)); bril.material.opacity = 0.75 + 0.15 * pulso(t, 5.1, 0.2);
    mar.forEach((m, k) => { const a = 2 * Math.PI * (t / (1.6 + k * 0.5) + k * 0.33), r = 0.5 + 0.35 * Math.sin(2 * Math.PI * (t / 4.1 + k * 0.2)); m.position.set(1.75 + Math.cos(a) * r * 1.1, 6.9 + Math.sin(a * 1.3) * r * 0.5, m.position.z); m.scale.setScalar(0.7 + 0.5 * Math.abs(Math.sin(a * 2))); });
  } };
}

export function hidrante({ cor = COR.vermelho } = {}) {
  const raiz = grupo('hidrante'), add = pilha(raiz);
  add(volume(0.8, 0.16, escuro(cor), { x: 0, y: 0, ancora: [0.5, 0], raio: 0.04 }));
  add(volume(0.52, 0.72, cor, { x: 0, y: 0.1, ancora: [0.5, 0], raio: 0.1, z: 0.001 }));
  add(volume(0.66, 0.13, claro(cor), { x: 0, y: 0.62, ancora: [0.5, 0], raio: 0.03, z: 0.002 }));
  add(elipse(0.28, 0.23, cor, { x: 0, y: 0.8, grad: 'd', forca: 0.6, z: 0.003 }));
  add(volume(0.16, 0.14, COR.amarelo, { x: 0, y: 0.98, ancora: [0.5, 0], raio: 0.03, z: 0.004 }));
  for (const s of [-1, 1]) { add(volume(0.24, 0.26, cor, { x: s * 0.36, y: 0.28, ancora: [0.5, 0], raio: 0.05, z: 0.002 })); add(circulo(0.12, COR.amarelo, { x: s * 0.49, y: 0.41, grad: 'r', z: 0.003 })); add(circulo(0.05, tons(COR.amarelo.sombra), { x: s * 0.49, y: 0.41, grad: 'liso', z: 0.004 })); }
  add(daPeca(pontos(6, 5, [COR.amarelo.luz, tons(naPaleta('#FFFFFF'))], { w: 0.4, h: 0.1, rMin: 0.015, rMax: 0.03, x: 0, y: 0.66, z: 0.005 })));
  add(brilho(0.08, { x: -0.14, y: 0.45, z: 0.006 }));
  return { raiz, altura: 1.1 };
}

export function banco({ cor = COR.marrom, perna = COR.grafite, larg = 1.9 } = {}) {
  const raiz = grupo('banco'), add = pilha(raiz);
  for (const px of [-larg / 2 + 0.22, larg / 2 - 0.22]) {
    add(volume(0.12, 0.52, perna, { x: px, y: 0, ancora: [0.5, 0], raio: 0.04 })); add(volume(0.1, 0.7, perna, { x: px - 0.1, y: 0.45, ancora: [0.5, 0], raio: 0.04, z: 0.001 }));
    add(volume(0.4, 0.09, perna, { x: px, y: 0.62, ancora: [0.5, 0], raio: 0.04, z: 0.002 }));
  }
  const ripas = [];
  for (let k = 0; k < 2; k++) ripas.push(volume(larg, 0.11, k ? cor : claro(cor), { x: 0, y: 0.42 + k * 0.13, ancora: [0.5, 0], raio: 0.03, z: 0.003 }));
  for (let k = 0; k < 3; k++) ripas.push(volume(larg, 0.13, k % 2 ? cor : claro(cor), { x: -0.12, y: 0.8 + k * 0.17, ancora: [0.5, 0], raio: 0.03, z: 0.004 }));
  ripas.forEach(add);
  add(lote([{ x: -larg / 2 + 0.08, y: 0.42, w: 0.06, h: 0.9, cor: escuro(cor) }, { x: larg / 2 - 0.2, y: 0.42, w: 0.06, h: 0.9, cor: escuro(cor) }], { forca: 0.1, z: 0.006 }));
  add(sombraDeChao(larg * 1.2, 0.3, { y: 0.02, z: -0.01 }));
  return { raiz, altura: 1.3 };
}

export function lixeira({ cor = COR.verde } = {}) {
  const raiz = grupo('lixeira'), add = pilha(raiz);
  add(recortar(poligono([[-0.4, 0], [0.4, 0], [0.46, 0.95], [-0.46, 0.95]], cor, { grad: 'h', forca: 0.6 }), [
    retangulo(0.5, 1.2, escuro(cor), { x: 0.42, y: 0.5, op: 0.9, z: 0.001 }), retangulo(0.08, 1, claro(cor), { x: -0.38, y: 0.5, op: 0.9, z: 0.002 }),
    retangulo(1, 0.1, COR.grafite, { y: 0.62, op: 0.5, z: 0.003 }), retangulo(1, 0.1, COR.grafite, { y: 0.4, op: 0.5, z: 0.003 }), retangulo(1, 0.1, COR.grafite, { y: 0.18, op: 0.5, z: 0.003 }),
  ]));
  add(volume(0.86, 0.17, escuro(cor), { x: 0, y: 0.9, ancora: [0.5, 0], raio: 0.05, z: 0.005 }));
  const tampa = add(elipse(0.45, 0.14, claro(cor), { x: 0, y: 1.08, grad: 'v', z: 0.006 }));
  add(circulo(0.09, COR.amarelo, { x: 0, y: 0.52, grad: 'r', z: 0.006 }));
  add(brilho(0.08, { x: -0.22, y: 0.7, z: 0.007 }));
  add(sombraDeChao(1.1, 0.3, { y: 0.02, z: -0.01 }));
  return { raiz, altura: 1.2, animar: (t) => { tampa.scale.y = 1 + 0.12 * Math.sin(2 * Math.PI * t / 4); } };
}

export function vaso({ cor = COR.coral, folha = COR.verde } = {}) {
  const raiz = grupo('vaso'), add = pilha(raiz);
  add(recortar(poligono([[-0.36, 0], [0.36, 0], [0.46, 0.75], [-0.46, 0.75]], cor, { grad: 'h', forca: 0.6 }), [retangulo(0.5, 1, escuro(cor), { x: 0.4, y: 0.4, op: 0.9, z: 0.001 }), retangulo(1, 0.1, claro(cor), { y: 0.5, op: 0.8, z: 0.002 })]));
  add(volume(1.0, 0.16, claro(cor), { x: 0, y: 0.72, ancora: [0.5, 0], raio: 0.04, z: 0.004 }));
  const folhas = daPeca(blobs(26, 3, folha, { w: 1.1, h: 0.9, rMin: 0.1, rMax: 0.26, x: 0, y: 1.3, z: 0.006 }));
  add(folhas);
  add(daPeca(pontos(8, 11, [COR.magenta, COR.amarelo, COR.branco], { w: 1.0, h: 0.7, rMin: 0.05, rMax: 0.1, x: 0, y: 1.4, z: 0.008 })));
  add(sombraDeChao(1.3, 0.3, { y: 0.02, z: -0.01 }));
  return { raiz, altura: 1.9, animar: (t) => { folhas.rotation.z = rad(3 * Math.sin(2 * Math.PI * t / 3.6)); folhas.position.x = 0.04 * Math.sin(2 * Math.PI * (t / 3.6 - 0.12)); } };
}

export function bicicletario({ cor = COR.cinza } = {}) {
  const raiz = grupo('bicicletario'), add = pilha(raiz);
  for (let k = 0; k < 4; k++) {
    const x = (k - 1.5) * 0.55;
    add(fita([[x - 0.22, 0], [x - 0.22, 0.55], ...curvaQ([x - 0.22, 0.55], [x, 1.0], [x + 0.22, 0.55], 6).slice(1), [x + 0.22, 0]], 0.09, cor, { grad: 'liso' }));
    add(fita([[x - 0.2, 0.05], [x - 0.2, 0.55], ...curvaQ([x - 0.2, 0.55], [x - 0.04, 0.95], [x + 0.08, 0.7], 5).slice(1)], 0.025, claro(cor), { grad: 'liso', z: 0.002 }));
  }
  add(volume(2.4, 0.1, escuro(cor), { x: 0, y: 0, ancora: [0.5, 0], raio: 0.03, z: 0.001 }));
  add(volume(0.3, 0.22, COR.amarelo, { x: 0.8, y: 0.45, ancora: [0.5, 0], raio: 0.05, z: 0.003 })); add(circulo(0.06, COR.grafite, { x: 0.8, y: 0.55, z: 0.005 }));
  add(sombraDeChao(2.8, 0.3, { y: 0.02, z: -0.01 }));
  return { raiz, altura: 1.1 };
}

export function bolardo({ cor = COR.amarelo } = {}) {
  const raiz = grupo('bolardo'), add = pilha(raiz);
  add(volume(0.32, 0.92, cor, { x: 0, y: 0, ancora: [0.5, 0], raio: 0.15 }));
  add(volume(0.34, 0.14, COR.grafite, { x: 0, y: 0.5, ancora: [0.5, 0], raio: 0.03, z: 0.002 }));
  const faixa = add(retangulo(0.33, 0.1, tons(naPaleta('#FFFFFF')), { x: 0, y: 0.72, grad: 'liso', z: 0.003 }));
  faixa.material = faixa.material.clone(); faixa.material.transparent = true;
  add(elipse(0.16, 0.06, claro(cor), { x: 0, y: 0.92, grad: 'v', z: 0.004 }));
  add(brilho(0.05, { x: -0.07, y: 0.62, z: 0.005 }));
  return { raiz, altura: 0.95, animar: (t) => { const p = pulso(t, 2.6); faixa.material.opacity = 0.45 + 0.5 * p; faixa.scale.set(1, 0.85 + 0.3 * p, 1); } };
}

// ---------------------------------------------------------------- o chão da rua (camada chão: calçada, pista, faixas e a granulação do asfalto)
export function chao({ x0 = -16, x1 = 16, zebra = [-2.5, 1.8] } = {}) {
  const raiz = marcarCamada(grupo('chao'), 'chao'), add = pilha(raiz, 0.002);
  const w = x1 - x0;
  add(R(w, 2.0, CONCRETO, x0, -2.0, { grad: 'v', forca: 0.35 }));
  const j = [];
  for (let k = 0; k <= w / 2.4; k++) j.push({ x: x0 + k * 2.4, y: -2.0, w: 0.07, h: 2.0, cor: escuro(COR.cinza) });
  for (let k = 0; k < w / 2.4; k++) j.push({ x: x0 + k * 2.4, y: -1.0, w: 2.4, h: 0.04, cor: claro(COR.cinza) });
  add(lote(j, { forca: 0.05 }));
  add(R(w, 0.5, tons(COR.branco.base), x0, -2.5, { grad: 'v', forca: 0.35 }));
  add(R(w, 30, ASFALTO, x0, -32.5, { grad: 'v', forca: 0.45 }));
  const tr = [];
  for (let k = 0; k < w / 4 - 1; k++) tr.push({ x: x0 + 1 + k * 4, y: -5.1, w: 2.2, h: 0.18, cor: COR.amarelo });
  add(lote(tr, { forca: 0.15 }));
  const z = [];
  for (let k = 0; k < 6; k++) z.push({ x: zebra[0], y: -7.2 + k * 0.8, w: zebra[1] - zebra[0], h: 0.45, cor: tons(COR.branco.base) });
  add(lote(z, { forca: 0.2 }));
  add(pontos(40, 4, [escuro(COR.grafite), claro(COR.grafite)], { w, h: 4.4, rMin: 0.04, rMax: 0.13, op: 0.5, x: (x0 + x1) / 2, y: -5.2, z: 0.001 }));
  return { raiz };
}

// ===================================================================== a rua: cena em camadas (cidade ao fundo, fachadas, calçada com peças, primeiro plano)
export function rua({ semente = 1, hora = 'noite' } = {}) {
  const Rn = aleatorio(semente), P = HORAS[hora];
  const ceu = ceuBase(P, 40, semente, { H: 36, Y: 6, solX: 12, solY: 17, esc: 0.55 });
  // cidade ao longe, reduzida (prédios de longe parecem menores): camadas geradas largas e encolhidas
  const longe = camadaPredios(P, 130, semente + 2, 'longe', { w: [8, 15], h: [26, 70], gap: [0, 1.2], topos: ['plano', 'antena', 'degraus', 'cupula', 'inclinado'] });
  longe.raiz.scale.setScalar(0.2); longe.raiz.position.set(0, 2.8, 0);
  const meio = camadaPredios(P, 96, semente + 4, 'meio', { w: [11, 20], h: [22, 56], gap: [0.5, 3], topos: ['plano', 'antena', 'degraus', 'caixa', 'painel'] });
  meio.raiz.scale.setScalar(0.3); meio.raiz.position.set(0, 1.4, 0);
  const fachada = camadaPredios(P, 50, semente + 5, 'perto', { w: [9, 14], h: [10, 16], gap: [0.2, 1.2], topos: ['plano', 'caixa', 'painel', 'antena'], leve: true });
  fachada.raiz.scale.setScalar(0.62);
  // camadas (kit/camadas.js): cidade de longe e do meio = fundo; fachadas atrás da calçada = contexto; a rua com as peças (poste com a
  // luz dele, semáforo, hidrante, lixeira, banco, vaso, bolardo) fica sem marca: é o assunto, e o chão dela = chão; céu, aves e frente
  // se marcam sozinhos
  marcarCamada(longe.raiz, 'fundo'); marcarCamada(meio.raiz, 'fundo'); marcarCamada(fachada.raiz, 'contexto');
  // a rua propriamente dita: chão e peças em escala real
  const g = grupo('rua-chao'), add = pilha(g, 0.02), anim = [];
  const x0 = -42, x1 = 42;
  const c = chao({ x0, x1, zebra: [-2.6, 1.4] }); g.add(c.raiz);
  const coloca = (p, x, y = -0.9) => { p.raiz.position.set(x, y, 0); p.raiz.scale.z = 0.1; add(p.raiz); if (p.animar) anim.push(p.animar); return p; };
  const corPoste = Rn.escolher([COR.grafite, COR.anil, COR.verde]);
  coloca(posteLuz({ cor: corPoste }), -9.6);
  coloca(semaforo({ cor: Rn.escolher([COR.grafite, COR.cinza]) }), -4.2);
  const pecas = [
    () => hidrante({ cor: Rn.escolher([COR.vermelho, COR.amarelo]) }),
    () => lixeira({ cor: Rn.escolher([COR.verde, COR.azul, COR.laranja]) }),
    () => banco({ cor: Rn.escolher([COR.marrom, COR.azul, COR.magenta]), larg: 2.3 }),
    () => vaso({ folha: Rn.escolher([COR.verde, COR.limao]) }),
  ];
  const ordem = [0, 1, 2, 3].map((v) => [Rn.n(), v]).sort((a, b) => a[0] - b[0]).map((a) => a[1]);
  const slots = [3.3, 5.5, 8.0, 10.2];
  ordem.forEach((v, i) => { coloca(pecas[v](), slots[i]); });
  coloca(bolardo({ cor: COR.amarelo }), -6.9);
  const frente = camadaFrente(P, 60, semente + 6, { copas: false, fios: true });
  frente.raiz.scale.setScalar(0.5); frente.raiz.position.y = -4;
  const folhas = blobs(70, semente + 8, tons(mistura(COR.verde.base, FUNDO.noite, 0.45)), { w: 10, h: 8, rMin: 0.8, rMax: 1.7, x: 12.5, y: -4.5, z: 0.05 });
  frente.raiz.add(folhas);
  const av = aves(P, 40, semente + 9, 4); av.raiz.scale.setScalar(0.35);
  const cam = cameraCiclo({ periodo: 12, ax: 1.5, ay: 0.4, az: 0.06, roll: 0.35, fase: semente * 0.11 });
  return montar([
    camada('ceu', ceu, 22), camada('cidade-longe', longe, 12), camada('aves', av, 9), camada('cidade-meio', meio, 6), camada('fachada', fachada, 2.2),
    { nome: 'rua', raiz: g, d: 0, animar: (t) => anim.forEach((f) => f(t)) }, camada('frente', frente, -1.1),
  ], cam, [12, 17], { tam: 1.4, op: 0.1 });
}

// cada peça isolada ganha um cenário mínimo: laje de calçada com juntas e bokeh de cor atrás (as peças da cena `rua` não usam isto)
// camadas (kit/camadas.js): fachada, toldo e luminária da parede = fundo; laje, juntas, meio-fio e mato da calçada = chão; bokeh = ambiente
const comCenario = (f) => (o) => {
  const p = f(o), alt = p.altura || 1.2, w = alt * 2.4 + 1.4, g = marcarCamada(grupo('cenario'), 'fundo'), add = pilha(g, 0.004);
  const cWall = tons(mistura(COR.anil.base, FUNDO.noite, 0.4));
  // fachada ao fundo: muro com friso, duas janelas acesas com cortina, porta de loja, cano e luminária com halo
  add(recortar(retangulo(w, alt * 1.9, cWall, { x: 0, y: 0, ancora: [0.5, 0], grad: 'v', forca: 0.4, z: -0.45 }), [
    retangulo(w * 0.3, alt * 2, escuro(cWall), { x: w * 0.4, y: alt, op: 0.8, z: 0.001 }), retangulo(0.1 * alt, alt * 2, claro(cWall), { x: -w / 2 + 0.05 * alt, y: alt, op: 0.8, z: 0.002 }),
    retangulo(w, alt * 0.12, claro(cWall), { y: alt * 1.8, grad: 'liso', z: 0.003 }),
    ...[-0.3, 0.3].map((u, k) => retangulo(w * 0.2, alt * 0.55, k ? COR.amarelo : tons(COR.laranja.luz), { x: u * w, y: alt * 1.2, grad: 'v', z: 0.004 })),
    ...[-0.3, 0.3].map((u) => retangulo(w * 0.07, alt * 0.55, COR.magenta, { x: u * w - w * 0.08, y: alt * 1.1, grad: 'liso', op: 0.9, z: 0.005 })),
    retangulo(w * 0.2, alt * 1.1, COR.turquesa, { x: 0, y: alt * 0.55, grad: 'v', z: 0.004 }),
    retangulo(w * 0.14, alt * 0.7, tons(COR.amarelo.luz), { x: 0, y: alt * 0.62, grad: 'v', z: 0.005 }),
    traco([[-w * 0.46, 0], [-w * 0.46, alt * 1.7]], alt * 0.06, COR.cinza, { ponta: 'seca', z: 0.004 }),
    pontos(14, 3, [claro(cWall), escuro(cWall)], { w, h: alt * 1.8, rMin: alt * 0.02, rMax: alt * 0.06, op: 0.8, x: 0, y: alt * 0.9, z: 0.002 }),
  ]));
  const aw = toldo((m) => { m.position.z += -0.3; g.add(m); return m; }, 0, alt * 1.18, w * 0.3, alt * 0.22, COR.magenta, COR.branco, { passo: alt * 0.08 });
  const lam = lanterna((m) => { m.position.z += -0.28; g.add(m); return m; }, w * 0.28, alt * 0.9, COR.amarelo);
  g.userData.anim = [aw, lam];
  add(marcarCamada(retangulo(w, alt * 0.3, CONCRETO, { x: 0, y: -alt * 0.3, ancora: [0.5, 0], grad: 'v', forca: 0.35, z: -0.4 }), 'chao'));
  add(marcarCamada(lote(Array.from({ length: 7 }, (_, k) => ({ x: -w / 2 + k * (w / 6), y: -alt * 0.3, w: 0.05, h: alt * 0.3, cor: escuro(COR.cinza) })), { forca: 0.05, z: -0.39 }), 'chao'));
  add(marcarCamada(retangulo(w, alt * 0.07, tons(COR.branco.base), { x: 0, y: -alt * 0.37, ancora: [0.5, 0], grad: 'liso', z: -0.38 }), 'chao'));
  add(marcarCamada(pontos(16, 7, [COR.turquesa.base, COR.anil.luz, COR.rosa.base, COR.amarelo.base, COR.ciano.base], { w: w * 1.4, h: alt * 1.7, rMin: alt * 0.05, rMax: alt * 0.3, op: 0.12, x: 0, y: alt * 0.6, z: -0.5 }), 'ambiente'));
  add(marcarCamada(pontos(10, 9, [claro(COR.verde), COR.limao.base], { w: w * 0.9, h: alt * 0.15, rMin: alt * 0.02, rMax: alt * 0.05, op: 0.9, x: 0, y: -alt * 0.12, z: -0.38 }), 'chao'));
  p.raiz.add(g);
  const base = p.animar;
  return { ...p, animar: (t) => { if (base) base(t); g.userData.anim.forEach((f) => f(t)); } };
};
export const MOBILIARIO = { hidrante: comCenario(hidrante), banco: comCenario(banco), lixeira: comCenario(lixeira), vaso: comCenario(vaso), bicicletario: comCenario(bicicletario), bolardo: comCenario(bolardo) };
