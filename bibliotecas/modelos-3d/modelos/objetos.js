// Objetos: cadeira, mesa, lâmpada, baú, barril, caixa, bandeira, fogueira.
import { PAL } from '../nucleo/paleta.js';
import { caixa, bloco, cilindro, esfera, cone, toro, torno, grupo, pivo, sombraDeChao, embalar, peca } from '../nucleo/formas.js';
import { matBrilho } from '../nucleo/material.js';
import * as THREE from 'three';
const v3 = (opc, n) => (opc.variante ?? 0) % n;

export function criarCadeira(opc = {}) {
  const vr = v3(opc, 3), raiz = grupo('cadeira'), c = opc.cor ?? [PAL.madeira, PAL.azul, PAL.coral][vr];
  const alt = vr === 2 ? 0.75 : 0.45;
  raiz.add(caixa(0.5, 0.07, 0.5, c, { y: alt, raio: 0.1 }));
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => raiz.add(cilindro(0.025, 0.03, alt, PAL.madeiraEscura, { x: a * 0.2, y: alt / 2, z: b * 0.2 })));
  if (vr === 1) raiz.add(caixa(0.5, 0.4, 0.06, c, { y: alt + 0.28, z: -0.22, rot: [-0.1, 0, 0] }));
  else raiz.add(caixa(0.5, 0.4, 0.05, c, { y: alt + 0.26, z: -0.23, rot: [-0.08, 0, 0] }));
  raiz.add(sombraDeChao(0.45));
  return embalar('cadeira', 'Cadeira', 'objetos', raiz);
}

export function criarMesa(opc = {}) {
  const vr = v3(opc, 3), raiz = grupo('mesa'), c = opc.cor ?? [PAL.madeira, PAL.branco, PAL.vidro][vr];
  const h = 0.75;
  if (vr === 1) { raiz.add(cilindro(0.5, 0.5, 0.06, c, { y: h }), cilindro(0.07, 0.07, h, PAL.prata, { y: h / 2 }), cilindro(0.3, 0.3, 0.04, PAL.prata, { y: 0.02 })); }
  else { raiz.add(caixa(1.4, 0.07, 0.8, c, { y: h, raio: 0.1, op: vr === 2 ? 0.6 : 1, espelho: vr === 2 ? 1 : 0 })); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => raiz.add(cilindro(0.04, 0.04, h, PAL.madeiraEscura, { x: a * 0.6, y: h / 2, z: b * 0.32 }))); }
  raiz.add(cilindro(0.06, 0.05, 0.12, PAL.coral, { x: 0.1, y: h + 0.095 }), sombraDeChao(0.9, { esticar: 1.3 }));
  return embalar('mesa', 'Mesa', 'objetos', raiz);
}

// Lâmpada de mesa que acende e apaga (animar com acao "pulsar" ou padrão: respira).
export function criarLampada(opc = {}) {
  const vr = v3(opc, 3), raiz = grupo('lampada'), c = opc.cor ?? [PAL.amarelo, PAL.ciano, PAL.rosa][vr];
  raiz.add(cilindro(0.18, 0.2, 0.05, PAL.grafite, { y: 0.025 }), cilindro(0.015, 0.015, 0.5, PAL.aco, { y: 0.28 }));
  raiz.add(torno([[0.26, 0], [0.24, 0.03], [0.07, 0.3], [0.06, 0.32], [0.08, 0.3], [0.25, 0.01]], c, { y: 0.5, emissivo: 0.15 }));
  const bulbo = esfera(0.07, PAL.luzQuente, { y: 0.55, emissivo: 1 }), halo = esfera(0.3, c, {}); halo.material = matBrilho(c, 0.4); halo.position.y = 0.55; halo.userData.semMedida = true;
  raiz.add(bulbo, halo, sombraDeChao(0.3));
  return embalar('lampada', 'Lâmpada', 'objetos', raiz, (t) => { halo.material.uniforms.uA.value = 0.3 + 0.12 * Math.sin(t * 2.5); });
}

// Baú do tesouro: a tampa abre e fecha.
export function criarBau(opc = {}) {
  const vr = v3(opc, 3), raiz = grupo('bau'), c = opc.cor ?? [PAL.madeira, PAL.madeiraEscura, PAL.roxo][vr];
  raiz.add(caixa(1.0, 0.45, 0.6, c, { y: 0.225, raio: 0.06 }), bloco(1.04, 0.05, 0.64, PAL.ouro, { y: 0.1 }), bloco(1.04, 0.05, 0.64, PAL.ouro, { y: 0.4 }));
  const tampa = pivo('tampa'); tampa.position.set(0, 0.45, -0.3);
  const arco = new THREE.CylinderGeometry(0.3, 0.3, 1.0, 20, 1, false, 0, Math.PI); arco.rotateZ(Math.PI / 2); arco.rotateY(Math.PI / 2); arco.rotateX(0);
  tampa.add(peca(arco, c, { dupla: true, z: 0.3, rot: [0, 0, 0], esc: [1, 1, 1] }), bloco(1.04, 0.05, 0.05, PAL.ouro, { y: 0.1, z: 0.3 }), caixa(0.12, 0.16, 0.05, PAL.ouro, { y: 0.02, z: 0.62 }));
  const brilho = esfera(0.2, PAL.ouro, {}); brilho.material = matBrilho(PAL.ouro, 0.5); brilho.position.set(0, 0.5, 0); brilho.userData.semMedida = true;
  raiz.add(tampa, brilho, sombraDeChao(0.9));
  return embalar('bau', 'Baú', 'objetos', raiz, (t) => { const k = 0.5 - 0.5 * Math.cos(t * 1.2); tampa.rotation.x = -k * 1.1; brilho.visible = k > 0.15; brilho.scale.setScalar(0.5 + k); });
}

export function criarBarril(opc = {}) {
  const vr = v3(opc, 3), raiz = grupo('barril'), c = opc.cor ?? [PAL.madeira, PAL.madeiraEscura, PAL.laranja][vr];
  raiz.add(torno([[0.001, 0], [0.26, 0], [0.34, 0.3], [0.36, 0.45], [0.34, 0.6], [0.26, 0.9], [0.001, 0.9]], c));
  [0.12, 0.45, 0.78].forEach((y) => raiz.add(toro(y === 0.45 ? 0.355 : 0.3, 0.02, vr === 2 ? PAL.prata : PAL.aco, { y, rot: [Math.PI / 2, 0, 0] })));
  raiz.add(sombraDeChao(0.45));
  return embalar('barril', 'Barril', 'objetos', raiz);
}

export function criarCaixote(opc = {}) {
  const vr = v3(opc, 3), raiz = grupo('caixote'), c = opc.cor ?? [PAL.madeira, PAL.coral, PAL.azul][vr];
  raiz.add(caixa(0.7, 0.7, 0.7, c, { y: 0.35, raio: 0.04 }));
  [[0.36, 0], [-0.36, 0]].forEach(([x]) => raiz.add(bloco(0.04, 0.72, 0.72, PAL.madeiraEscura, { x, y: 0.35 })));
  raiz.add(bloco(0.72, 0.04, 0.72, PAL.madeiraEscura, { y: 0.02 }), bloco(0.72, 0.04, 0.72, PAL.madeiraEscura, { y: 0.68 }));
  if (vr === 2) raiz.add(bloco(0.3, 0.2, 0.02, PAL.branco, { y: 0.35, z: 0.37 }));
  raiz.add(sombraDeChao(0.55));
  return embalar('caixote', 'Caixote', 'objetos', raiz);
}

// Bandeira em mastro: o pano ondula.
export function criarBandeira(opc = {}) {
  const vr = v3(opc, 3), raiz = grupo('bandeira'), c = opc.cor ?? [PAL.vermelho, PAL.azul, PAL.verde][vr];
  raiz.add(cilindro(0.025, 0.035, 2.2, PAL.prata, { y: 1.1 }), esfera(0.05, PAL.ouro, { y: 2.24 }), cilindro(0.14, 0.18, 0.1, PAL.grafite, { y: 0.05 }));
  const pano = pivo('pano'); pano.position.set(0.03, 1.95, 0);
  const tiras = []; for (let i = 0; i < 6; i++) { const t = bloco(0.2, 0.55, 0.015, i % 2 && vr === 0 ? PAL.branco : c, { x: 0.1 + i * 0.2 }); pano.add(t); tiras.push(t); }
  if (vr === 1) pano.add(esfera(0.13, PAL.amarelo, { x: 0.6, esc: [1, 1, 0.1] }));
  raiz.add(pano, sombraDeChao(0.3));
  return embalar('bandeira', 'Bandeira', 'objetos', raiz, (t) => tiras.forEach((p, i) => { p.position.z = Math.sin(t * 4 - i * 0.9) * 0.06 * (i + 1) * 0.5; p.rotation.y = Math.cos(t * 4 - i * 0.9) * 0.2; }));
}

// Fogueira: lenha + chamas que tremem (emissivas).
export function criarFogueira(opc = {}) {
  const vr = v3(opc, 3), raiz = grupo('fogueira'), cc = [[PAL.laranja, PAL.amarelo], [PAL.ciano, PAL.branco], [PAL.magenta, PAL.rosa]][vr];
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; raiz.add(cilindro(0.05, 0.05, 0.6, PAL.madeiraEscura, { x: Math.cos(a) * 0.14, y: 0.2, z: Math.sin(a) * 0.14, rot: [Math.sin(a) * 1.1, 0, -Math.cos(a) * 1.1] })); }
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; raiz.add(esfera(0.1, PAL.rocha, { x: Math.cos(a) * 0.5, y: 0.07, z: Math.sin(a) * 0.5, esc: [1, 0.7, 1] })); }
  const chamas = [cone(0.2, 0.75, cc[0], { y: 0.5, emissivo: 0.85, rim: 0 }), cone(0.13, 0.55, cc[1], { y: 0.42, emissivo: 1, rim: 0, x: 0.05 }), cone(0.1, 0.45, cc[0], { y: 0.4, emissivo: 0.9, rim: 0, x: -0.1, z: 0.05 })];
  const brasa = esfera(0.5, cc[0], {}); brasa.material = matBrilho(cc[0], 0.25); brasa.position.y = 0.4; brasa.userData.semMedida = true;
  raiz.add(...chamas, brasa, sombraDeChao(0.7));
  return embalar('fogueira', 'Fogueira', 'objetos', raiz, (t) => chamas.forEach((c, i) => { c.scale.set(1 + Math.sin(t * 9 + i * 2) * 0.12, 1 + Math.sin(t * 13 + i * 1.3) * 0.2, 1 + Math.sin(t * 9 + i) * 0.12); c.rotation.z = Math.sin(t * 7 + i) * 0.08; }));
}
