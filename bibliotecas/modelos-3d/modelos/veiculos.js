// Veículos: carro, ônibus, avião, helicóptero, veleiro, foguete, bicicleta, trem.
import { PAL } from '../nucleo/paleta.js';
import { caixa, bloco, cilindro, esfera, cone, toro, torno, extrudar, grupo, pivo, sombraDeChao, embalar, peca } from '../nucleo/formas.js';
import { matBrilho } from '../nucleo/material.js';
import * as THREE from 'three';
const v3 = (opc, n) => (opc.variante ?? 0) % n;

function roda(r, larg, x, y, z) {
  const g = pivo('roda'); g.position.set(x, y, z);
  g.add(cilindro(r, r, larg, PAL.tinta, { rot: [0, 0, Math.PI / 2] }), cilindro(r * 0.55, r * 0.55, larg + 0.02, PAL.prata, { rot: [0, 0, Math.PI / 2] }));
  g.userData.raio = r; return g;
}
const girar = (rodas, t, v) => rodas.forEach((w) => { w.children.forEach((c) => (c.rotation.x = 0)); w.rotation.x = (t * v) / w.userData.raio; });

// Carro: 0 hatch, 1 esportivo, 2 pick-up. As rodas giram (acao "andar" balança a carroceria).
export function criarCarro(opc = {}) {
  const vr = v3(opc, 3), raiz = grupo('carro'), c = opc.cor ?? [PAL.vermelho, PAL.amarelo, PAL.azul][vr];
  const corpo = pivo('corpo');
  if (vr === 1) { corpo.add(caixa(2.2, 0.3, 0.95, c, { y: 0.34, raio: 0.3 }), caixa(1.0, 0.3, 0.8, PAL.vidro, { y: 0.6, x: -0.1, espelho: 1, raio: 0.4 }), bloco(0.1, 0.04, 0.9, PAL.grafite, { x: -1.05, y: 0.68 })); }
  else if (vr === 2) { corpo.add(caixa(2.4, 0.4, 1.0, c, { y: 0.4, raio: 0.15 }), caixa(0.9, 0.42, 0.9, c, { y: 0.8, x: 0.4, raio: 0.15 }), caixa(0.7, 0.3, 0.82, PAL.vidro, { y: 0.82, x: 0.42, espelho: 1 }), bloco(1.0, 0.25, 0.9, PAL.madeiraEscura, { y: 0.52, x: -0.7 })); }
  else { corpo.add(caixa(2.0, 0.42, 1.0, c, { y: 0.42, raio: 0.2 }), caixa(1.2, 0.42, 0.92, c, { y: 0.8, x: -0.1, raio: 0.2 }), caixa(1.05, 0.3, 0.96, PAL.vidro, { y: 0.82, x: -0.1, espelho: 1, raio: 0.2 })); }
  const frente = vr === 2 ? 1.2 : 1.0;
  corpo.add(esfera(0.08, PAL.luzQuente, { x: frente, y: 0.45, z: 0.33, emissivo: 1 }), esfera(0.08, PAL.luzQuente, { x: frente, y: 0.45, z: -0.33, emissivo: 1 }), esfera(0.06, PAL.vermelho, { x: -frente, y: 0.45, z: 0.33, emissivo: 0.9 }), esfera(0.06, PAL.vermelho, { x: -frente, y: 0.45, z: -0.33, emissivo: 0.9 }));
  const rodas = [roda(0.27, 0.2, 0.7, 0.27, 0.5), roda(0.27, 0.2, 0.7, 0.27, -0.5), roda(0.27, 0.2, -0.7, 0.27, 0.5), roda(0.27, 0.2, -0.7, 0.27, -0.5)];
  raiz.add(corpo, ...rodas, sombraDeChao(1.3, { esticar: 1.5 }));
  raiz.rotation.y = Math.PI / 2; // frente = +z (o carro é construído ao longo de x)
  const out = grupo('carro-pai'); out.add(raiz);
  return embalar('carro', 'Carro', 'veiculos', out, (t, acao) => { girar(rodas, t, acao === 'parado' ? 0 : 4); corpo.position.y = Math.sin(t * 9) * 0.008; });
}

export function criarOnibus(opc = {}) {
  const vr = v3(opc, 3), raiz = grupo('onibus'), c = opc.cor ?? [PAL.amarelo, PAL.verde, PAL.azul][vr];
  const corpo = pivo('corpo'); corpo.add(caixa(3.8, 1.1, 1.1, c, { y: 0.8, raio: 0.1 }), bloco(3.82, 0.06, 1.12, PAL.grafite, { y: 0.45 }), bloco(3.82, 0.04, 1.12, PAL.branco, { y: 0.9 }));
  for (let i = 0; i < 5; i++) corpo.add(bloco(0.45, 0.35, 0.02, PAL.vidro, { x: -1.4 + i * 0.7, y: 1.1, z: 0.56, espelho: 0.9 }), bloco(0.45, 0.35, 0.02, PAL.vidro, { x: -1.4 + i * 0.7, y: 1.1, z: -0.56, espelho: 0.9 }));
  corpo.add(bloco(0.02, 0.6, 1.0, PAL.vidro, { x: 1.91, y: 1.0, espelho: 1 }), esfera(0.07, PAL.luzQuente, { x: 1.9, y: 0.55, z: 0.4, emissivo: 1 }), esfera(0.07, PAL.luzQuente, { x: 1.9, y: 0.55, z: -0.4, emissivo: 1 }));
  const rodas = [roda(0.3, 0.22, 1.2, 0.3, 0.5), roda(0.3, 0.22, 1.2, 0.3, -0.5), roda(0.3, 0.22, -1.2, 0.3, 0.5), roda(0.3, 0.22, -1.2, 0.3, -0.5)];
  raiz.add(corpo, ...rodas, sombraDeChao(1.9, { esticar: 1.2 })); raiz.rotation.y = Math.PI / 2;
  const out = grupo('o'); out.add(raiz);
  return embalar('onibus', 'Ônibus', 'veiculos', out, (t, a) => { girar(rodas, t, a === 'parado' ? 0 : 3); corpo.position.y = Math.sin(t * 7) * 0.01; });
}

// Avião: 0 jato de passageiros, 1 monomotor de hélice, 2 caça. Hélice/turbina gira; paira em voo (y>0 na base do trem).
export function criarAviao(opc = {}) {
  const vr = v3(opc, 3), raiz = grupo('aviao'), c = opc.cor ?? [PAL.branco, PAL.amarelo, PAL.aco][vr], d = [PAL.azul, PAL.vermelho, PAL.laranja][vr];
  const fus = pivo('fus'); fus.position.y = 0.7;
  if (vr === 2) {
    fus.add(cilindro(0.18, 0.18, 2.4, c, { rot: [Math.PI / 2, 0, 0] }), cone(0.18, 0.8, c, { z: 1.6, rot: [Math.PI / 2, 0, 0] }), caixa(0.22, 0.2, 0.6, PAL.vidro, { y: 0.17, z: 0.5, espelho: 1 }));
    const asa = extrudar([[0, 0.5], [1.3, -0.5], [1.3, -0.1], [0, 0.9]], 0.05, d, { rot: [Math.PI / 2, 0, 0] }); const asa2 = asa.clone(); asa2.scale.x = -1; fus.add(asa, asa2);
    fus.add(bloco(0.04, 0.5, 0.4, d, { y: 0.3, z: -1.0 }), bloco(0.9, 0.04, 0.35, d, { z: -1.1 }));
  } else {
    fus.add(cilindro(0.24, 0.24, 2.4, c, { rot: [Math.PI / 2, 0, 0] }), esfera(0.24, c, { z: 1.2 }), cone(0.24, 0.6, c, { z: -1.5, rot: [-Math.PI / 2, 0, 0] }));
    for (let i = 0; i < 6; i++) fus.add(bloco(0.2, 0.08, 0.02, PAL.vidro, { x: 0.245, y: 0.07, z: 0.7 - i * 0.28 }), bloco(0.2, 0.08, 0.02, PAL.vidro, { x: -0.245, y: 0.07, z: 0.7 - i * 0.28 }));
    fus.add(bloco(2.9, 0.05, 0.55, d, { y: -0.08, z: 0.1 }), bloco(1.0, 0.04, 0.3, d, { y: 0.05, z: -1.55 }), bloco(0.05, 0.5, 0.35, d, { y: 0.3, z: -1.5 }));
  }
  const helices = [];
  if (vr === 1) { const h = pivo('helice'); h.position.set(0, 0, 1.45); h.add(bloco(0.04, 1.2, 0.03, PAL.grafite), cone(0.07, 0.18, PAL.vermelho, { z: 0.1, rot: [Math.PI / 2, 0, 0] })); fus.add(h); helices.push(h); }
  if (vr === 0) for (const x of [-0.8, 0.8]) { fus.add(cilindro(0.11, 0.11, 0.5, PAL.aco, { x, y: -0.2, z: 0.3, rot: [Math.PI / 2, 0, 0] })); const h = pivo('turbina'); h.position.set(x, -0.2, 0.56); h.add(bloco(0.2, 0.02, 0.02, PAL.grafite), bloco(0.02, 0.2, 0.02, PAL.grafite)); fus.add(h); helices.push(h); }
  raiz.add(fus, sombraDeChao(1.4, { op: 0.25 }));
  return embalar('aviao', 'Avião', 'veiculos', raiz, (t) => { helices.forEach((h) => (h.rotation.z = t * 25)); fus.rotation.z = Math.sin(t * 0.9) * 0.06; fus.position.y = 0.7 + Math.sin(t * 1.3) * 0.03; }, { flutua: true });
}

// Helicóptero: rotor principal e de cauda giram.
export function criarHelicoptero(opc = {}) {
  const vr = v3(opc, 3), raiz = grupo('heli'), c = opc.cor ?? [PAL.vermelho, PAL.azul, PAL.verde][vr];
  const corpo = pivo('corpo'); corpo.position.y = 0.4;
  corpo.add(esfera(0.5, c, { y: 0.3, esc: [0.85, 0.85, 1.2] }), esfera(0.34, PAL.vidro, { y: 0.4, z: 0.4, espelho: 1, esc: [0.9, 0.9, 0.9] }), cone(0.2, 1.4, c, { y: 0.4, z: -1.1, rot: [-Math.PI / 2, 0, 0] }), bloco(0.04, 0.4, 0.25, c, { y: 0.55, z: -1.7 }));
  corpo.add(cilindro(0.04, 0.04, 0.2, PAL.grafite, { y: 0.8 }), bloco(0.04, 0.04, 1.0, PAL.grafite, { x: 0.4, y: -0.15, z: 0.1 }), bloco(0.04, 0.04, 1.0, PAL.grafite, { x: -0.4, y: -0.15, z: 0.1 }), bloco(0.04, 0.3, 0.04, PAL.grafite, { x: 0.35, y: 0, z: 0.4 }), bloco(0.04, 0.3, 0.04, PAL.grafite, { x: -0.35, y: 0, z: 0.4 }));
  const rotor = pivo('rotor'); rotor.position.y = 0.95; rotor.add(bloco(2.6, 0.03, 0.12, PAL.grafite), bloco(0.12, 0.03, 2.6, PAL.grafite), esfera(0.07, PAL.aco));
  const cauda = pivo('cauda'); cauda.position.set(0.06, 0.55, -1.75); cauda.add(bloco(0.02, 0.5, 0.06, PAL.grafite), bloco(0.02, 0.06, 0.5, PAL.grafite));
  corpo.add(rotor, cauda); raiz.add(corpo, sombraDeChao(1.0, { op: 0.25 }));
  return embalar('helicoptero', 'Helicóptero', 'veiculos', raiz, (t) => { rotor.rotation.y = t * 22; cauda.rotation.x = t * 28; corpo.position.y = 0.4 + Math.sin(t * 1.5) * 0.04; corpo.rotation.x = Math.sin(t * 1.1) * 0.03; }, { flutua: true });
}

// Veleiro: balança nas ondas.
export function criarVeleiro(opc = {}) {
  const vr = v3(opc, 3), raiz = grupo('veleiro'), c = opc.cor ?? [PAL.branco, PAL.amarelo, PAL.coral][vr];
  const barco = pivo('barco'); barco.position.y = 0.17;
  const casco = extrudar([[-0.9, 0.35], [0.9, 0.35], [0.6, -0.1], [-0.6, -0.1]], 0.7, PAL.madeiraEscura, { chanfro: 0.06 });
  casco.rotation.set(0, Math.PI / 2, 0); casco.scale.set(1, 1, 1); barco.add(casco, bloco(1.7, 0.05, 0.62, PAL.madeira, { y: 0.34 }), bloco(1.75, 0.07, 0.07, c, { y: 0.25, z: 0.4, rot: [0, 0, 0] }));
  barco.add(cilindro(0.03, 0.04, 2.4, PAL.madeira, { y: 1.5 }));
  const vela = extrudar([[0, 0], [0, 2.0], [-1.0, 0.2]], 0.03, c, { x: 0, y: 0.5, z: 0, rot: [0, Math.PI / 2, 0], chanfro: 0.01 }); vela.position.set(0.05, 0.5, 0.0);
  const vela2 = extrudar([[0, 0], [0, 1.6], [0.8, 0.1]], 0.03, PAL.vermelho, { chanfro: 0.01, rot: [0, Math.PI / 2, 0] }); vela2.position.set(-0.05, 0.5, 0);
  barco.add(vela, vela2, bloco(0.02, 0.2, 0.3, PAL.vermelho, { y: 2.7, z: -0.15 }));
  const mar = peca(new THREE.CircleGeometry(1.3, 36), PAL.azul, { op: 0.55, emissivo: 0.15, dupla: true, rot: [-Math.PI / 2, 0, 0], y: 0.02 }); mar.userData.semMedida = true;
  raiz.add(barco, mar);
  return embalar('veleiro', 'Veleiro', 'veiculos', raiz, (t) => { barco.position.y = 0.17 + Math.sin(t * 1.6) * 0.05; barco.rotation.x = Math.sin(t * 1.2) * 0.06; barco.rotation.z = Math.sin(t * 1.7) * 0.05; });
}

// Foguete: 0 clássico, 1 retrô listrado, 2 ônibus espacial pequeno. Chama pulsa ("lancar" sobe).
export function criarFoguete(opc = {}) {
  const vr = v3(opc, 3), raiz = grupo('foguete'), c = opc.cor ?? [PAL.branco, PAL.prata, PAL.gelo][vr], d = [PAL.vermelho, PAL.laranja, PAL.azul][vr];
  const corpo = pivo('corpo');
  corpo.add(torno([[0.001, 0], [0.32, 0.05], [0.4, 0.8], [0.34, 1.7], [0.2, 2.3], [0.001, 2.75]], c, { y: 0.55 }));
  for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI * 2; const f = bloco(0.05, 0.8, 0.5, d, { y: 0.95, x: Math.sin(a) * 0.5, z: Math.cos(a) * 0.5, rot: [0, a, 0] }); f.rotateX(0); corpo.add(f); }
  corpo.add(esfera(0.17, PAL.vidro, { y: 2.0, z: 0.3, espelho: 1, esc: [1, 1, 0.5], rot: [0.0, 0, 0] }), toro(0.17, 0.035, PAL.prata, { y: 2.0, z: 0.34 }), cilindro(0.18, 0.24, 0.2, PAL.grafite, { y: 0.45 }));
  if (vr === 1) for (let i = 0; i < 2; i++) corpo.add(cilindro(0.395, 0.405, 0.2, d, { y: 1.1 + i * 0.5 }));
  const chama = cone(0.17, 0.8, PAL.amarelo, { y: 0.0, rot: [Math.PI, 0, 0], emissivo: 1, rim: 0 }); const nucleo = cone(0.09, 0.55, PAL.branco, { y: 0.1, rot: [Math.PI, 0, 0], emissivo: 1, rim: 0 }); chama.userData.semMedida = nucleo.userData.semMedida = true;
  corpo.add(chama, nucleo); corpo.position.y = 0.4; raiz.add(corpo, sombraDeChao(0.8, { op: 0.3 }));
  return embalar('foguete', 'Foguete', 'veiculos', raiz, (t) => { const k = 1 + Math.sin(t * 30) * 0.12 + Math.sin(t * 17) * 0.08; chama.scale.set(1, k, 1); nucleo.scale.set(1, k * 0.95, 1); corpo.position.x = Math.sin(t * 50) * 0.004; }, { flutua: true });
}

// Bicicleta: rodas e pedais giram.
export function criarBicicleta(opc = {}) {
  const vr = v3(opc, 3), raiz = grupo('bike'), c = opc.cor ?? [PAL.vermelho, PAL.turquesa, PAL.amarelo][vr];
  const aro = (z) => { const g = pivo('aro'); g.position.set(0, 0.38, z); g.add(toro(0.36, 0.028, PAL.tinta, { rot: [0, Math.PI / 2, 0] }), cilindro(0.04, 0.04, 0.06, PAL.prata, { rot: [0, 0, Math.PI / 2] })); for (let i = 0; i < 6; i++) g.add(bloco(0.01, 0.72, 0.01, PAL.prata, { rot: [(i * Math.PI) / 6, 0, 0] })); return g; };
  const a1 = aro(0.55), a2 = aro(-0.55); const l = (x1, y1, z1, x2, y2, z2, cor = c, r = 0.025) => { const dx = x2 - x1, dy = y2 - y1, dz = z2 - z1, len = Math.hypot(dx, dy, dz); const m = cilindro(r, r, len, cor, { x: (x1 + x2) / 2, y: (y1 + y2) / 2, z: (z1 + z2) / 2 }); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx, dy, dz).normalize()); return m; };
  raiz.add(a1, a2, l(0, 0.38, -0.55, 0, 0.72, -0.15), l(0, 0.72, -0.15, 0, 0.78, 0.4), l(0, 0.38, -0.55, 0, 0.3, -0.02), l(0, 0.3, -0.02, 0, 0.72, -0.15), l(0, 0.3, -0.02, 0, 0.78, 0.4), l(0, 0.78, 0.4, 0, 0.38, 0.55), l(0, 0.78, 0.4, 0, 0.9, 0.38, PAL.grafite), bloco(0.5, 0.03, 0.03, PAL.grafite, { y: 0.9, z: 0.38 }), caixa(0.12, 0.04, 0.26, PAL.grafite, { y: 0.8, z: -0.2 }));
  const ped = pivo('pedal'); ped.position.set(0, 0.3, -0.02); ped.add(bloco(0.03, 0.36, 0.02, PAL.prata, { x: 0.05 }), bloco(0.12, 0.03, 0.05, PAL.grafite, { x: 0.1, y: 0.18 }), bloco(0.12, 0.03, 0.05, PAL.grafite, { x: -0.1, y: -0.18 }));
  raiz.add(ped, sombraDeChao(0.8, { esticar: 0.6 }));
  return embalar('bicicleta', 'Bicicleta', 'veiculos', raiz, (t, a) => { const w = a === 'parado' ? 0 : 1; a1.rotation.x = a2.rotation.x = t * 6 * w; ped.rotation.x = t * 4 * w; });
}

// Trem: locomotiva + 2 vagões (eixo z, frente +z). Rodas giram.
export function criarTrem(opc = {}) {
  const vr = v3(opc, 3), raiz = grupo('trem'), c = opc.cor ?? [PAL.vermelho, PAL.azul, PAL.verde][vr];
  const rodas = [];
  const vagao = (z, cor, loco) => { const g = grupo('v'); g.position.z = z; g.add(caixa(0.9, loco ? 0.7 : 0.9, loco ? 1.5 : 1.4, cor, { y: loco ? 0.65 : 0.75, raio: 0.06 }), bloco(0.96, 0.06, loco ? 1.56 : 1.46, PAL.grafite, { y: 0.28 })); for (const s of [-1, 1]) for (const dz of [-0.45, 0.45]) { const w = roda(0.2, 0.08, s * 0.4, 0.2, dz); g.add(w); rodas.push(w); } if (loco) g.add(cilindro(0.16, 0.16, 0.3, PAL.grafite, { y: 1.15, z: 0.35 }), caixa(0.7, 0.45, 0.5, PAL.vidro, { y: 1.1, z: -0.35, espelho: 1 })); else for (let i = 0; i < 3; i++) g.add(bloco(0.02, 0.3, 0.3, PAL.vidro, { x: 0.46, y: 0.95, z: -0.45 + i * 0.45 }), bloco(0.02, 0.3, 0.3, PAL.vidro, { x: -0.46, y: 0.95, z: -0.45 + i * 0.45 })); return g; };
  raiz.add(vagao(1.4, c, true), vagao(-0.2, vr === 0 ? PAL.ouro : PAL.branco), vagao(-1.75, vr === 0 ? PAL.ouro : PAL.branco), esfera(0.1, PAL.luzQuente, { y: 0.7, z: 2.16, emissivo: 1 }), sombraDeChao(1.2, { esticar: 0.6 }));
  raiz.children[raiz.children.length - 1].rotation.z = Math.PI / 2;
  return embalar('trem', 'Trem', 'veiculos', raiz, (t, a) => rodas.forEach((w) => (w.rotation.x = a === 'parado' ? 0 : t * 5 / w.userData.raio)));
}
