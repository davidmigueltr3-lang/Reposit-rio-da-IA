// Construções: casa, prédio, arranha-céu, farol, moinho, castelo, poste, barraca.
import { PAL } from '../nucleo/paleta.js';
import { aleatorio } from '../nucleo/aleatorio.js';
import { caixa, bloco, cilindro, esfera, cone, telhado, piramide, grupo, pivo, juntar, sombraDeChao, embalar, peca } from '../nucleo/formas.js';
import { matBrilho } from '../nucleo/material.js';
import * as THREE from 'three';

const v3 = (opc, n) => (opc.variante ?? 0) % n;
const janela = (x, y, z, rot, acesa, l = 0.22, a = 0.28) => bloco(l, a, 0.03, acesa ? PAL.luzQuente : PAL.vidro, { x, y, z, rot: [0, rot, 0], emissivo: acesa ? 0.9 : 0, espelho: 0.8 });

// Casa: 0 casinha de telhado vermelho, 1 sobrado azul, 2 chalé de madeira. Chaminé solta fumaça.
export function criarCasa(opc = {}) {
  const vr = v3(opc, 3), r = aleatorio(opc.semente ?? 1), raiz = grupo('casa');
  const parede = opc.cor ?? [PAL.areia, PAL.azul, PAL.madeira][vr], tel = [PAL.tijolo, PAL.grafite, PAL.madeiraEscura][vr];
  const andares = vr === 1 ? 2 : 1, h = 1.1 * andares;
  raiz.add(caixa(2.0, h, 1.6, parede, { y: h / 2, raio: 0.04 }), telhado(2.4, 1.9, 0.9, tel, { y: h }));
  raiz.add(bloco(0.34, 0.6, 0.06, PAL.madeiraEscura, { y: 0.3, z: 0.81 }), esfera(0.025, PAL.ouro, { x: 0.1, y: 0.3, z: 0.85 }));
  for (let a = 0; a < andares; a++) { raiz.add(janela(-0.62, 0.62 + a * 1.1, 0.81, 0, true), janela(0.62, 0.62 + a * 1.1, 0.81, 0, a === 0 && r.sim(0.5))); }
  raiz.add(bloco(2.6, 0.04, 2.1, PAL.verde, { y: 0.02, semMedida: false }));
  const chamine = caixa(0.26, 0.6, 0.26, PAL.tijolo, { x: 0.6, y: h + 0.62, z: -0.2 }); raiz.add(chamine);
  const fumaca = []; for (let i = 0; i < 4; i++) { const f = esfera(0.09, PAL.branco, { x: 0.6, y: h + 1, z: -0.2, op: 0.7, rim: 0.1 }); f.userData.semMedida = true; fumaca.push(f); raiz.add(f); }
  if (vr === 2) raiz.add(bloco(2.0, 0.08, 0.5, PAL.madeiraEscura, { y: 0.45, z: 1.25 }), cilindro(0.04, 0.04, 0.5, PAL.madeiraEscura, { x: -0.9, y: 0.25, z: 1.45 }), cilindro(0.04, 0.04, 0.5, PAL.madeiraEscura, { x: 0.9, y: 0.25, z: 1.45 }));
  raiz.add(sombraDeChao(1.9));
  return embalar('casa', 'Casa', 'construcoes', raiz, (t) => fumaca.forEach((f, i) => { const k = ((t * 0.35 + i / 4) % 1); f.position.y = h + 0.95 + k * 0.9; f.position.x = 0.6 + k * 0.25; f.scale.setScalar(0.5 + k); f.material.uniforms.uOp.value = 0.7 * (1 - k); }));
}

// Prédio de apartamentos (3 estilos de cor/altura), janelas acesas por semente.
export function criarPredio(opc = {}) {
  const vr = v3(opc, 3), r = aleatorio(opc.semente ?? 4), raiz = grupo('predio');
  const andares = [5, 7, 4][vr], cor = opc.cor ?? [PAL.tijolo, PAL.lilas, PAL.areia][vr], h = andares * 0.55;
  raiz.add(caixa(1.5, h, 1.2, cor, { y: h / 2, raio: 0.03 }), bloco(1.62, 0.08, 1.32, PAL.grafite, { y: h + 0.04 }), bloco(0.5, 0.25, 0.5, PAL.aco, { y: h + 0.2, x: 0.3 }));
  for (let a = 0; a < andares; a++) for (let c = 0; c < 3; c++) raiz.add(janela(-0.5 + c * 0.5, 0.5 + a * 0.55 - (a === 0 ? 0 : 0), 0.61, 0, a > 0 && r.sim(0.55), 0.26, 0.3));
  raiz.add(bloco(0.4, 0.45, 0.06, PAL.madeiraEscura, { y: 0.225, z: 0.61 }), sombraDeChao(1.4));
  return embalar('predio', 'Prédio', 'construcoes', raiz);
}

// Arranha-céu: torre de vidro afilada com antena piscando.
export function criarArranhaCeu(opc = {}) {
  const vr = v3(opc, 3), raiz = grupo('arranha'), h = [4.2, 5.2, 3.4][vr], c = opc.cor ?? [PAL.azul, PAL.turquesa, PAL.anil][vr];
  raiz.add(caixa(1.1, h * 0.6, 1.1, c, { y: h * 0.3, espelho: 0.9, raio: 0.02 }), caixa(0.8, h * 0.3, 0.8, c, { y: h * 0.6 + h * 0.15, espelho: 0.9, raio: 0.02 }), caixa(0.5, h * 0.12, 0.5, PAL.ciano, { y: h * 0.9 + h * 0.06, espelho: 1, emissivo: 0.2, raio: 0.02 }));
  for (let i = 1; i < 10; i++) raiz.add(bloco(1.14, 0.03, 1.14, PAL.gelo, { y: i * h * 0.06 }));
  raiz.add(cilindro(0.015, 0.025, h * 0.18, PAL.prata, { y: h + h * 0.09 }));
  const luz = esfera(0.05, PAL.vermelho, { y: h + h * 0.18, emissivo: 1 }); raiz.add(luz, sombraDeChao(1.2));
  return embalar('arranha-ceu', 'Arranha-céu', 'construcoes', raiz, (t) => { luz.visible = Math.sin(t * 4) > -0.2; });
}

// Farol: torre listrada com feixe de luz giratório.
export function criarFarol(opc = {}) {
  const vr = v3(opc, 3), raiz = grupo('farol'), listra = opc.cor ?? [PAL.vermelho, PAL.azul, PAL.laranja][vr];
  const ro = (i) => 0.55 - i * 0.04;
  for (let i = 0; i < 5; i++) raiz.add(cilindro(ro(i + 1), ro(i), 0.5, i % 2 ? listra : PAL.branco, { y: 0.25 + i * 0.5 }));
  raiz.add(cilindro(0.5, 0.35, 0.1, PAL.grafite, { y: 2.55 }), cilindro(0.28, 0.28, 0.4, PAL.vidro, { y: 2.8, op: 0.55, emissivo: 0.3, espelho: 0.8 }), cone(0.38, 0.35, listra, { y: 3.18 }), cilindro(0.7, 0.8, 0.2, PAL.rocha, { y: 0.1 }));
  const feixe = pivo('feixe'); feixe.position.y = 2.8;
  const fx = cone(0.2, 2.2, PAL.luzQuente, { x: 1.1, rot: [0, 0, -Math.PI / 2], op: 0.5, emissivo: 1, rim: 0 }); fx.material.depthWrite = false; fx.userData.semMedida = true; fx.material.blending = THREE.AdditiveBlending;
  feixe.add(fx); const luz = esfera(0.16, PAL.luzQuente, { emissivo: 1 }); feixe.add(luz);
  raiz.add(feixe, sombraDeChao(1.1));
  return embalar('farol', 'Farol', 'construcoes', raiz, (t) => { feixe.rotation.y = t * 1.2; });
}

// Moinho de vento: pás giram.
export function criarMoinho(opc = {}) {
  const vr = v3(opc, 3), raiz = grupo('moinho'), c = opc.cor ?? [PAL.branco, PAL.rosa, PAL.areia][vr];
  raiz.add(cilindro(0.5, 0.75, 1.9, c, { y: 0.95 }), cone(0.7, 0.7, PAL.tijolo, { y: 2.25 }), bloco(0.34, 0.55, 0.05, PAL.madeiraEscura, { y: 0.3, z: 0.74, rot: [0.2, 0, 0] }), cilindro(0.5, 0.52, 0.12, PAL.madeiraEscura, { y: 0.06 }));
  const hel = pivo('helice'); hel.position.set(0, 2.05, 0.55);
  hel.add(cilindro(0.1, 0.1, 0.18, PAL.madeiraEscura, { rot: [Math.PI / 2, 0, 0] }));
  for (let i = 0; i < 4; i++) { const p = pivo('pa'); p.rotation.z = (i * Math.PI) / 2; p.add(bloco(0.08, 1.3, 0.04, PAL.madeiraEscura, { y: 0.7 }), bloco(0.34, 0.95, 0.03, PAL.branco, { x: 0.2, y: 0.8, z: 0.02 })); hel.add(p); }
  raiz.add(hel, sombraDeChao(1.1));
  return embalar('moinho', 'Moinho', 'construcoes', raiz, (t) => { hel.rotation.z = -t * 1.4; });
}

// Castelo / torre: 0 castelo de 4 torres, 1 torre alta, 2 forte baixo. Bandeira ondula.
export function criarCastelo(opc = {}) {
  const vr = v3(opc, 3), raiz = grupo('castelo'), pedra = opc.cor ?? [PAL.pedra, PAL.cinza, PAL.areia][vr], tel = [PAL.vermelho, PAL.azul, PAL.roxo][vr];
  const torre = (x, z, h, rr = 0.34) => { raiz.add(cilindro(rr, rr * 1.08, h, pedra, { x, y: h / 2, z }), cone(rr * 1.3, h * 0.3, tel, { x, y: h + h * 0.15, z })); };
  const bandeira = pivo('bandeira');
  if (vr === 1) { torre(0, 0, 3.0, 0.55); raiz.add(cilindro(0.65, 0.65, 0.12, PAL.rocha, { y: 2.2 }), bloco(0.34, 0.5, 0.06, PAL.madeiraEscura, { y: 0.25, z: 0.55 })); bandeira.position.set(0, 3.0 + 0.45 + 0.35, 0); }
  else {
    const L = vr === 2 ? 1.0 : 1.7; raiz.add(caixa(L * 1.6, 0.9, L * 1.2, pedra, { y: 0.45, raio: 0.03 }));
    for (let i = -3; i <= 3; i++) raiz.add(bloco(0.17, 0.14, 0.17, pedra, { x: i * (L * 1.6 / 7), y: 0.97, z: L * 0.6 - 0.08 }));
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => torre(a * L * 0.8, b * L * 0.6, vr === 2 ? 1.2 : 1.7));
    raiz.add(caixa(0.55, 0.65, 0.4, PAL.madeiraEscura, { y: 0.33, z: L * 0.6 + 0.05 }), caixa(0.6, 0.7, 0.6, pedra, { y: 1.25, z: 0 }), cone(0.5, 0.6, tel, { y: 1.9, seg: 4, rot: [0, Math.PI / 4, 0] }));
    bandeira.position.set(0, 2.2, 0);
  }
  const pano = bloco(0.5, 0.3, 0.03, PAL.ouro, { x: 0.27, y: 0.15 }); bandeira.add(cilindro(0.015, 0.015, 0.6, PAL.prata, { y: 0.15 }), pano);
  raiz.add(bandeira, sombraDeChao(vr === 1 ? 1.1 : 2.3));
  return embalar('castelo', 'Castelo', 'construcoes', raiz, (t) => { pano.rotation.y = Math.sin(t * 5) * 0.25; });
}

// Poste de luz: 0 rua, 1 jardim (globo), 2 antigo (lampião).
export function criarPoste(opc = {}) {
  const vr = v3(opc, 3), raiz = grupo('poste'), h = [2.8, 1.5, 2.2][vr];
  raiz.add(cilindro(0.07, 0.1, 0.12, PAL.grafite, { y: 0.06 }), cilindro(0.035, 0.05, h, PAL.grafite, { y: h / 2 }));
  let luz;
  if (vr === 0) { raiz.add(cilindro(0.025, 0.025, 0.6, PAL.grafite, { x: 0.3, y: h, rot: [0, 0, Math.PI / 2] }), caixa(0.3, 0.08, 0.14, PAL.aco, { x: 0.62, y: h - 0.03 })); luz = bloco(0.24, 0.03, 0.1, PAL.luzQuente, { x: 0.62, y: h - 0.09, emissivo: 1 }); }
  else if (vr === 1) { luz = esfera(0.16, PAL.luzQuente, { y: h + 0.14, emissivo: 0.9 }); }
  else { raiz.add(cone(0.16, 0.14, PAL.grafite, { y: h + 0.34 }), bloco(0.2, 0.04, 0.2, PAL.grafite, { y: h - 0.02 })); luz = caixa(0.18, 0.28, 0.18, PAL.luzQuente, { y: h + 0.14, emissivo: 0.9, op: 0.9 }); }
  const halo = esfera(vr === 0 ? 0.3 : 0.32, PAL.luzQuente, {}); halo.material = matBrilho(PAL.luzQuente, 0.35); halo.position.copy(luz.position); halo.userData.semMedida = true;
  raiz.add(luz, halo, sombraDeChao(0.4));
  return embalar('poste', 'Poste de luz', 'construcoes', raiz, (t) => { halo.material.uniforms.uA.value = 0.32 + Math.sin(t * 3) * 0.04; });
}

// Barraca de camping: 0 triangular, 1 cúpula, 2 tenda de circo (bandeirola ondula).
export function criarBarraca(opc = {}) {
  const vr = v3(opc, 3), raiz = grupo('barraca'), c = opc.cor ?? [PAL.laranja, PAL.azul, PAL.vermelho][vr];
  let bandeirola = null;
  if (vr === 0) {
    raiz.add(telhado(1.6, 1.5, 1.0, c), telhado(0.5, 0.02, 0.62, PAL.grafite, { z: 0.76 }));
  } else if (vr === 1) {
    const cupula = peca(new THREE.SphereGeometry(0.95, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2), c, { dupla: true, esc: [1, 0.75, 1] });
    raiz.add(cupula, caixa(0.5, 0.55, 0.06, PAL.grafite, { z: 0.8, y: 0.28, esc: [1, 1, 0.6] }));
  } else {
    raiz.add(cilindro(1.1, 1.1, 0.7, PAL.branco, { y: 0.35 }), cone(1.25, 0.9, c, { y: 1.15, seg: 8 }), cilindro(0.02, 0.02, 0.4, PAL.prata, { y: 1.8 }), bloco(0.36, 0.5, 0.05, PAL.madeiraEscura, { y: 0.25, z: 1.08 }));
    bandeirola = bloco(0.3, 0.18, 0.02, PAL.ouro, { x: 0.17, y: 1.95 }); raiz.add(bandeirola);
  }
  raiz.add(sombraDeChao(1.4));
  return embalar('barraca', 'Barraca', 'construcoes', raiz, (t) => { if (bandeirola) bandeirola.rotation.y = Math.sin(t * 5) * 0.3; });
}
