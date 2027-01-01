import {
  material, criarGrupo, caixa, cilindro, esfera, cone, toro, tuboEntre, tuboCurvo, painel,
} from './primitivas.mjs';
import { criarBombaDrenagem } from './hidraulica.mjs';
import { criarMoradorLendo } from './morador.mjs';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function criarTerrenoCamadas(T, {
  largura = 6.2,
  profundidade = 3.4,
  altura = 4.2,
  nivelAgua = 1.7,
  mostrarAgua = true,
} = {}) {
  const raiz = criarGrupo(T, 'terreno-camadas');
  const pedras = material(T, '#51443c', { roughness: 0.92 });
  const vegetacao = material(T, '#5b8d58', { roughness: 0.9 });
  const waterMat = material(T, '#59c5d5', { transparent: true, opacity: 0.38, side: T.DoubleSide, depthWrite: false, roughness: 0.22, metalness: 0.12 });
  const layers = [
    { nome: 'rocha-matriz', proporcao: 0.18, cor: '#6a625a' },
    { nome: 'argila-compacta', proporcao: 0.24, cor: '#a95d43' },
    { nome: 'areia-e-cascalho', proporcao: 0.25, cor: '#c48a54' },
    { nome: 'terra-vegetal', proporcao: 0.33, cor: '#75503a' },
  ];
  const bandas = [];
  let y = 0;
  for (const camada of layers) {
    const h = altura * camada.proporcao;
    const mat = material(T, camada.cor, { roughness: 0.94 });
    const mesh = caixa(T, raiz, camada.nome, [largura, h, profundidade], [0, y + h / 2, 0], mat);
    bandas.push({ mesh, yCentro: y + h / 2, altura: h });
    // Pequenas inclusões na face de corte dão escala sem virar ruído visual.
    for (let i = 0; i < 6; i++) {
      const x = -largura * 0.43 + ((i * 37 + bandas.length * 19) % 83) / 83 * largura * 0.86;
      const yy = y + h * (0.16 + ((i * 13) % 67) / 100);
      const r = 0.035 + (i % 3) * 0.018;
      esfera(T, raiz, `${camada.nome}-inclusao-${i + 1}`, r, [x, yy, profundidade / 2 + 0.018], pedras, [1.3, 0.72, 0.42], 12);
    }
    y += h;
  }
  const cobertura = caixa(T, raiz, 'cobertura-verde', [largura, 0.07, profundidade], [0, altura + 0.035, 0], vegetacao);
  for (let i = 0; i < 11; i++) {
    const x = -largura * 0.44 + i * largura * 0.088;
    const h = 0.11 + (i % 4) * 0.035;
    cone(T, raiz, `tufo-${i + 1}`, 0.055, h, [x, altura + 0.07 + h / 2, profundidade * 0.31], vegetacao, 7);
  }
  const water = painel(T, raiz, 'lente-de-agua', largura - 0.12, 0.38, [0, clamp(nivelAgua, 0.18, altura - 0.12), profundidade / 2 + 0.035], waterMat);
  water.visible = Boolean(mostrarAgua);
  const ripples = [];
  for (let i = 0; i < 4; i++) {
    const line = tuboCurvo(T, raiz, `onda-${i + 1}`, [
      [-largura * 0.34 + i * 0.26, water.position.y + (i % 2) * 0.07, profundidade / 2 + 0.052],
      [-largura * 0.16 + i * 0.26, water.position.y + 0.035, profundidade / 2 + 0.055],
      [largura * 0.08 + i * 0.22, water.position.y + 0.06, profundidade / 2 + 0.052],
    ], 0.012, material(T, '#b8f2ee', { transparent: true, opacity: 0.62, emissive: '#1c6668', emissiveIntensity: 0.14, roughness: 0.3 }), 12);
    ripples.push(line);
  }
  const configurar = ({ nivelAgua: nivel, mostrarAgua: visivel } = {}) => {
    if (Number.isFinite(nivel)) {
      water.position.y = clamp(nivel, 0.18, altura - 0.12);
      const offsetY = water.position.y - clamp(nivelAgua, 0.18, altura - 0.12);
      ripples.forEach((r) => { r.position.y = offsetY; });
    }
    if (typeof visivel === 'boolean') water.visible = visivel;
  };
  return {
    raiz, bandas, cobertura, water, ripples, configurar,
    animar(t) {
      waterMat.opacity = 0.31 + 0.06 * (0.5 + 0.5 * Math.sin(t * 1.35));
      waterMat.emissiveIntensity = 0.12 + 0.06 * (0.5 + 0.5 * Math.sin(t * 1.1));
      ripples.forEach((r, i) => {
        r.material.opacity = 0.40 + 0.24 * (0.5 + 0.5 * Math.sin(t * 1.8 + i * 0.72));
        r.material.emissiveIntensity = 0.08 + 0.10 * (0.5 + 0.5 * Math.sin(t * 1.8 + i * 0.72));
      });
    },
  };
}

export function criarEstacaFundacao(T, { altura = 4.5, raio = 0.31, mostrarArmadura = true, opacidadeConcreto = 0.38 } = {}) {
  const raiz = criarGrupo(T, 'estaca-fundacao-armada');
  const concrete = material(T, '#b7b7aa', { transparent: true, opacity: clamp(opacidadeConcreto, 0.12, 0.85), depthWrite: false, roughness: 0.9 });
  const steel = material(T, '#435d61', { metalness: 0.68, roughness: 0.36 });
  const collar = material(T, '#cfb78b', { metalness: 0.22, roughness: 0.72 });
  const cage = criarGrupo(T, 'gaiola-de-armadura');
  const shell = cilindro(T, raiz, 'fuste-de-concreto-translucido', raio, raio * 1.13, altura, [0, altura / 2, 0], concrete, 28);
  const foot = cilindro(T, raiz, 'sapata-alargada', raio * 1.48, raio * 1.75, 0.34, [0, 0.17, 0], material(T, '#888b83', { roughness: 0.92 }), 28);
  const cap = caixa(T, raiz, 'bloco-de-coroamento', [1.22, 0.34, 1.02], [0, altura + 0.12, 0], collar);
  const barOffset = raio * 0.52;
  for (const x of [-barOffset, barOffset]) {
    for (const z of [-barOffset, barOffset]) {
      tuboEntre(T, cage, 'vergalhao-vertical', [x, 0.24, z], [x * 0.88, altura + 0.27, z * 0.88], 0.036, steel, 12);
    }
  }
  for (let y = 0.46; y < altura - 0.05; y += 0.38) {
    toro(T, cage, 'estribo', raio * 0.77, 0.022, [0, y, 0], steel, [Math.PI / 2, 0, 0], 24);
  }
  const markerMat = material(T, '#e5b65d', { transparent: true, opacity: 0.72, emissive: '#684113', emissiveIntensity: 0.18, roughness: 0.62 });
  const marker = caixa(T, raiz, 'marcacao-movel-de-inspecao', [raio * 1.35, altura * 0.28, raio * 0.05], [0, altura * 0.55, raio * 0.97], markerMat);
  raiz.add(cage);
  cage.visible = Boolean(mostrarArmadura);
  return {
    raiz, shell, foot, cap, cage, marker,
    configurar({ mostrarArmadura: visivel, opacidade } = {}) {
      if (typeof visivel === 'boolean') cage.visible = visivel;
      if (Number.isFinite(opacidade)) concrete.opacity = clamp(opacidade, 0.12, 0.85);
    },
    animar(t) {
      marker.position.y = altura * (0.55 + Math.sin(t * 0.82) * 0.22);
      markerMat.emissiveIntensity = 0.10 + 0.22 * (0.5 + 0.5 * Math.sin(t * 2.1));
    },
  };
}

export function criarEscoramentoVala(T, { largura = 3.5, profundidade = 4.2, altura = 3.1, mostrarEscoras = true, agua = false } = {}) {
  const raiz = criarGrupo(T, 'vala-com-escoramento');
  const ground = material(T, '#a65d43', { roughness: 0.96 });
  const dirtTop = material(T, '#684633', { roughness: 0.94 });
  const wood = material(T, '#93603d', { roughness: 0.9 });
  const steel = material(T, '#596e73', { metalness: 0.58, roughness: 0.38 });
  const waterMat = material(T, '#5fc7d6', { transparent: true, opacity: 0.45, side: T.DoubleSide, depthWrite: false });
  const shoring = criarGrupo(T, 'pranchas-e-escoras');
  const banks = criarGrupo(T, 'taludes-de-terra');
  const bankThickness = 0.84;
  const totalW = largura + 2 * bankThickness;
  for (const side of [-1, 1]) {
    caixa(T, banks, 'parede-de-solo', [bankThickness, altura, profundidade], [side * (largura / 2 + bankThickness / 2), altura / 2, 0], ground);
    caixa(T, banks, 'faixa-de-terra-superficial', [bankThickness, 0.16, profundidade], [side * (largura / 2 + bankThickness / 2), altura - 0.08, 0], dirtTop);
    // Pranchas verticais distribuídas ao longo da vala.
    const count = Math.max(5, Math.floor(profundidade / 0.52));
    for (let i = 0; i < count; i++) {
      const z = -profundidade / 2 + 0.2 + i * (profundidade - 0.4) / (count - 1);
      caixa(T, shoring, 'prancha-vertical', [0.13, altura - 0.12, 0.33], [side * (largura / 2 - 0.06), altura / 2, z], wood);
      caixa(T, shoring, 'cabeca-de-fixacao', [0.18, 0.12, 0.13], [side * (largura / 2 - 0.14), altura - 0.25, z], steel);
    }
  }
  for (let z = -profundidade / 2; z <= profundidade / 2 + 0.01; z += 0.24) {
    caixa(T, banks, 'camada-de-escavacao', [totalW, 0.045, 0.055], [0, 0.10, z], material(T, '#655044', { roughness: 0.98 }));
  }
  caixa(T, raiz, 'fundo-da-vala', [largura, 0.14, profundidade], [0, 0.04, 0], material(T, '#7d5841', { roughness: 0.95 }));
  const levels = [0.78, 1.62, 2.46].filter((v) => v < altura - 0.2);
  levels.forEach((y, i) => {
    caixa(T, shoring, `travessa-transversal-${i + 1}`, [largura + 0.1, 0.16, 0.19], [0, y, 0], steel);
    for (const side of [-1, 1]) {
      caixa(T, shoring, 'placa-de-apoio', [0.11, 0.31, 0.36], [side * (largura / 2 - 0.04), y, 0], material(T, '#d2b45e', { metalness: 0.28 }));
    }
  });
  // Tampa d'água visível na seção do fundo, ajustável em cena.
  const water = painel(T, raiz, 'agua-acumulada', largura - 0.12, profundidade - 0.12, [0, 0.19, 0], waterMat);
  water.rotation.x = -Math.PI / 2;
  water.visible = Boolean(agua);
  const ripples = [];
  for (let i = 0; i < 3; i++) {
    const ringMat = material(T, '#b9eef0', { transparent: true, opacity: 0.56, emissive: '#236d76', emissiveIntensity: 0.16, roughness: 0.28 });
    const ring = toro(T, raiz, 'ondulacao-na-vala', 0.38 + i * 0.16, 0.014, [-0.42 + i * 0.42, water.position.y + 0.02, -0.28 + i * 0.24], ringMat, [Math.PI / 2, 0, 0], 28);
    ring.visible = Boolean(agua);
    ripples.push(ring);
  }
  raiz.add(banks, shoring);
  shoring.visible = Boolean(mostrarEscoras);
  const configurar = ({ mostrarEscoras: visivel, agua: mostraAgua, nivelAgua } = {}) => {
    if (typeof visivel === 'boolean') shoring.visible = visivel;
    if (typeof mostraAgua === 'boolean') {
      water.visible = mostraAgua;
      ripples.forEach((r) => { r.visible = mostraAgua; });
    }
    if (Number.isFinite(nivelAgua)) {
      water.position.y = clamp(nivelAgua, 0.14, 0.62);
      ripples.forEach((r, i) => { r.position.y = water.position.y + 0.02 + i * 0.002; });
    }
  };
  return {
    raiz, banks, shoring, water, ripples, configurar,
    animar(t) {
      waterMat.opacity = 0.34 + 0.14 * (0.5 + 0.5 * Math.sin(t * 1.6));
      ripples.forEach((r, i) => {
        const pulse = 1 + 0.035 * Math.sin(t * 1.15 + i * 0.9);
        r.scale.set(pulse, 1, pulse);
        r.material.emissiveIntensity = 0.08 + 0.16 * (0.5 + 0.5 * Math.sin(t * 2 + i));
      });
    },
  };
}

export function criarCasaCorte(T, { mostrarTelhado = true, mostrarSolo = true, mostrarFundacao = true, mostrarDrenagem = true, morador: mostrarMorador = true, nivelAgua = -2.0 } = {}) {
  const raiz = criarGrupo(T, 'casa-corte-com-subsolo');
  const structure = criarGrupo(T, 'casa-e-porão');
  const roof = criarGrupo(T, 'telhado-removivel');
  const soil = criarGrupo(T, 'terreno-em-camadas');
  const foundation = criarGrupo(T, 'fundacao-e-estacas');
  const drainage = criarGrupo(T, 'drenagem-e-bomba');
  const wall = material(T, '#eadcc0', { roughness: 0.86 });
  const interior = material(T, '#f4e6cc', { roughness: 0.85 });
  const concrete = material(T, '#aeb0a9', { roughness: 0.94 });
  const dark = material(T, '#3c4850', { roughness: 0.88 });
  const trim = material(T, '#fff2dc', { roughness: 0.76 });
  const glass = material(T, '#6daebb', { transparent: true, opacity: 0.52, roughness: 0.2, metalness: 0.08 });
  const wood = material(T, '#996442', { roughness: 0.82 });
  const roofMat = material(T, '#a94838', { roughness: 0.86, emissive: '#35110d', emissiveIntensity: 0.30 });
  const grass = material(T, '#668d58', { roughness: 0.96 });
  const soilColors = ['#6c5140', '#a86143', '#c08b58', '#79533a'];

  // O corte fica atrás do interior e também nas duas laterais, deixando a sala legível.
  const bands = [
    { y: -3.92, h: 0.92, c: soilColors[0], n: 'rocha' },
    { y: -3.00, h: 0.92, c: soilColors[1], n: 'argila' },
    { y: -2.08, h: 1.03, c: soilColors[2], n: 'areia' },
    { y: -1.05, h: 1.05, c: soilColors[3], n: 'terra-vegetal' },
  ];
  for (const band of bands) {
    const mat = material(T, band.c, { roughness: 0.96 });
    caixa(T, soil, `faixa-${band.n}-fundo`, [6.6, band.h, 0.24], [0, band.y + band.h / 2, -2.04], mat);
    for (const side of [-1, 1]) {
      caixa(T, soil, `faixa-${band.n}-lateral`, [0.78, band.h, 4.0], [side * 3.72, band.y + band.h / 2, 0.02], mat);
    }
    for (let i = 0; i < 3; i++) {
      const x = -2.9 + i * 2.8 + (bands.indexOf(band) % 2) * 0.3;
      esfera(T, soil, `nódulo-${band.n}-${i}`, 0.075 + i * 0.015, [x, band.y + band.h * (0.26 + i * 0.18), -1.88], material(T, '#594b40', { roughness: 0.97 }), [1.4, 0.8, 0.55], 12);
    }
  }
  caixa(T, soil, 'gramado-exposto', [8.1, 0.12, 4.25], [0, -0.01, -0.02], grass);
  const waterMat = material(T, '#61c4d4', { transparent: true, opacity: 0.3, side: T.DoubleSide, depthWrite: false, roughness: 0.25 });
  const waterTable = painel(T, soil, 'nivel-do-lencol-freatico', 6.3, 0.42, [0, nivelAgua, -1.89], waterMat);

  // Paredes e placas abertas na frente para visualizar os dois pavimentos.
  caixa(T, structure, 'laje-entre-pavimentos', [6.25, 0.22, 4.05], [0, 0.03, -0.02], concrete);
  caixa(T, structure, 'laje-do-subsolo', [6.1, 0.20, 3.55], [0, -2.36, 0.04], concrete);
  for (const x of [-3.05, 3.05]) {
    caixa(T, structure, 'parede-lateral-superior', [0.18, 2.37, 3.9], [x, 1.26, -0.03], wall);
    caixa(T, structure, 'parede-lateral-do-subsolo', [0.24, 2.26, 3.55], [x, -1.23, 0.04], concrete);
    caixa(T, structure, 'rodape-lateral', [0.23, 0.16, 3.7], [x, 0.21, -0.02], trim);
  }
  caixa(T, structure, 'parede-fundos-superior', [5.95, 2.37, 0.18], [0, 1.26, -1.93], wall);
  caixa(T, structure, 'parede-fundos-subsolo', [5.65, 2.20, 0.18], [0, -1.23, -1.72], concrete);
  caixa(T, structure, 'verga-fundo', [6.1, 0.12, 0.22], [0, 2.47, -1.91], trim);

  // Janela, moldura e duas folhas de vidro no fundo da sala.
  caixa(T, structure, 'moldura-janela-superior', [2.1, 1.22, 0.12], [-1.05, 1.48, -1.81], trim);
  caixa(T, structure, 'vidro-janela-superior', [1.82, 0.96, 0.05], [-1.05, 1.49, -1.735], glass);
  caixa(T, structure, 'montante-janela', [0.07, 1.05, 0.06], [-1.05, 1.48, -1.69], trim);
  caixa(T, structure, 'peitoril', [2.22, 0.12, 0.22], [-1.05, 0.86, -1.72], trim);

  // Piso de madeira e mobiliário simples, com escala narrativa.
  for (let i = 0; i < 9; i++) {
    const x = -2.65 + i * 0.66;
    caixa(T, structure, 'tabua-do-piso', [0.62, 0.025, 3.7], [x, 0.158, -0.05], material(T, i % 2 ? '#c49a65' : '#b68553', { roughness: 0.86 }));
  }
  const rugMat = material(T, '#84766b', { roughness: 0.97 });
  caixa(T, structure, 'tapete-da-sala', [3.30, 0.035, 1.92], [0.12, 0.19, 0.43], rugMat);
  const sofa = criarGrupo(T, 'sofa');
  caixa(T, sofa, 'base', [2.15, 0.34, 0.83], [0, 0.34, 0], material(T, '#527987', { roughness: 0.88 }));
  caixa(T, sofa, 'encosto', [2.15, 0.67, 0.24], [0, 0.77, -0.30], material(T, '#527987', { roughness: 0.88 }));
  for (const x of [-0.68, 0.68]) caixa(T, sofa, 'almofada', [0.67, 0.12, 0.65], [x, 0.57, 0.03], material(T, x < 0 ? '#e1ad58' : '#c46c4b', { roughness: 0.9 }));
  for (const x of [-1.0, 1.0]) caixa(T, sofa, 'braco', [0.18, 0.53, 0.82], [x, 0.53, 0], material(T, '#456c79', { roughness: 0.88 }));
  sofa.position.set(0.42, 0.17, 0.56);
  structure.add(sofa);
  const coffee = material(T, '#8d5f3d', { roughness: 0.78 });
  caixa(T, structure, 'mesa-baixa', [1.25, 0.09, 0.68], [-0.55, 0.63, 1.23], coffee);
  for (const x of [-1.03, -0.07]) for (const z of [0.99, 1.47]) caixa(T, structure, 'pe-mesa', [0.06, 0.47, 0.06], [x, 0.38, z], dark);
  const caneca = material(T, '#dfc8a8', { roughness: 0.3, metalness: 0.05 });
  cilindro(T, structure, 'caneca-na-mesa', 0.065, 0.055, 0.12, [-0.84, 0.91, 1.22], caneca, 24, true);
  toro(T, structure, 'alca-da-caneca', 0.057, 0.012, [-0.77, 0.91, 1.22], caneca, [0, Math.PI / 2, 0], 20);
  const morador = criarMoradorLendo(T);
  morador.raiz.scale.setScalar(1.08);
  morador.raiz.position.set(0.42, -0.05, 0.56);
  structure.add(morador.raiz);
  cilindro(T, structure, 'vaso-da-planta', 0.18, 0.24, 0.38, [2.45, 0.38, -0.98], material(T, '#b56140', { roughness: 0.87 }), 16);
  const foliage = [];
  for (let i = 0; i < 5; i++) {
    const leaf = cone(T, structure, 'folha', 0.13, 0.62, [2.45 + Math.cos(i * 1.25) * 0.12, 0.93 + (i % 2) * 0.1, -0.98 + Math.sin(i * 1.25) * 0.12], material(T, '#4f8b57', { roughness: 0.9 }), 8);
    leaf.rotation.z = Math.cos(i * 1.25) * 0.38;
    foliage.push({ leaf, base: leaf.rotation.z, phase: i * 0.8 });
  }
  caixa(T, structure, 'estante', [0.20, 1.55, 1.15], [2.55, 0.95, -0.05], material(T, '#76513b', { roughness: 0.9 }));
  for (let i = 0; i < 3; i++) caixa(T, structure, 'prateleira', [0.28, 0.075, 1.08], [2.42, 0.55 + i * 0.46, -0.05], trim);
  for (let i = 0; i < 7; i++) caixa(T, structure, 'livro', [0.13, 0.30 + (i % 3) * 0.04, 0.16], [2.40, 0.76 + (i % 2) * 0.46, -0.48 + i * 0.15], material(T, ['#c15d46', '#d7ac51', '#547b78'][i % 3], { roughness: 0.86 }));
  tuboEntre(T, structure, 'pendente', [0.6, 2.42, 0], [0.6, 1.96, 0], 0.025, dark, 8);
  const lampMat = material(T, '#e8c875', { emissive: '#6c4e1b', emissiveIntensity: 0.30 });
  toro(T, structure, 'luminaria', 0.23, 0.045, [0.6, 1.94, 0], lampMat, [Math.PI / 2, 0, 0], 20);
  const roomLight = new T.PointLight(0xffd2a0, 1.05, 5.2, 1.65);
  roomLight.name = 'luz-quente-da-sala';
  roomLight.position.set(0.6, 1.88, 0.12);
  structure.add(roomLight);

  // Escada contínua entre a sala e o porão, com espelhos e dois corrimãos.
  const staircase = criarGrupo(T, 'escada-para-o-subsolo');
  for (let i = 0; i < 10; i++) {
    const z = 1.34 - i * 0.225;
    const y = -2.18 + i * 0.194;
    caixa(T, staircase, 'degrau', [0.96, 0.12, 0.29], [-2.12, y, z], material(T, i % 2 ? '#a67c50' : '#bc8d59', { roughness: 0.84 }));
    caixa(T, staircase, 'espelho-do-degrau', [0.94, 0.17, 0.055], [-2.12, y + 0.075, z + 0.12], material(T, '#876444', { roughness: 0.88 }));
  }
  for (const x of [-2.70, -1.54]) {
    tuboEntre(T, staircase, 'longarina', [x, -2.16, 1.38], [x, -0.31, -0.73], 0.055, wood, 10);
    for (let i = 0; i < 5; i++) {
      const z = 1.18 - i * 0.43;
      const y = -1.98 + i * 0.43;
      tuboEntre(T, staircase, 'poste-do-corrimao', [x, y, z], [x, y + 0.52, z], 0.027, dark, 8);
    }
    tuboEntre(T, staircase, 'corrimao', [x, -1.48, 1.18], [x, 0.45, -1.0], 0.045, material(T, '#8c6545', { roughness: 0.76 }), 10);
  }
  structure.add(staircase);
  // Aquecedor, quadro e prateleira deixam o porão reconhecível como espaço de serviço.
  cilindro(T, structure, 'aquecedor-do-porão', 0.36, 0.40, 1.28, [-2.35, -1.62, -0.96], material(T, '#d5c9ad', { roughness: 0.7 }), 20);
  toro(T, structure, 'anel-do-aquecedor', 0.35, 0.025, [-2.35, -2.20, -0.96], material(T, '#58676a', { metalness: 0.4, roughness: 0.48 }), [Math.PI / 2, 0, 0], 20);
  caixa(T, structure, 'quadro-eletrico-do-porão', [0.16, 0.74, 0.56], [2.72, -1.18, -1.38], material(T, '#d7d5c8', { roughness: 0.74 }));
  const basementShelf = material(T, '#795840', { roughness: 0.88 });
  caixa(T, structure, 'estante-de-servico', [0.18, 1.38, 1.22], [2.48, -1.55, -0.36], basementShelf);
  for (let i = 0; i < 3; i++) {
    caixa(T, structure, 'prateleira-do-porão', [0.40, 0.07, 1.10], [2.32, -2.05 + i * 0.46, -0.36], trim);
    caixa(T, structure, 'caixa-armazenada', [0.36, 0.28, 0.38], [2.24, -1.84 + i * 0.46, -0.43 + (i % 2) * 0.46], material(T, i % 2 ? '#b76c4e' : '#d1a65f', { roughness: 0.9 }));
  }

  // Telhado de duas águas em corte: inclinação e beirais seguem as paredes, com telhas legíveis sem fechar a fachada.
  const roofCenterZ = -0.62;
  const roofDepth = 3.35;
  const roofWidth = 3.62;
  const roofY = 3.18;
  const roofAngle = 0.39;
  const roofCenterX = 1.65;
  const tileMats = ['#c05a42', '#ad4939', '#ce694b', '#b7503d'].map((cor) => material(T, cor, { roughness: 0.84 }));
  const courseMat = material(T, '#d17b5c', { roughness: 0.82 });
  const seamMat = material(T, '#913c33', { roughness: 0.86 });
  for (const side of [-1, 1]) {
    const water = criarGrupo(T, side < 0 ? 'agua-esquerda-do-telhado' : 'agua-direita-do-telhado');
    water.position.set(side * roofCenterX, roofY, roofCenterZ);
    water.rotation.z = -side * roofAngle;
    caixa(T, water, 'painel-continuo-da-cobertura', [roofWidth, 0.16, roofDepth], [0, 0, 0], roofMat);
    // Oito fiadas transversais e juntas discretas quebram a superfície lisa em telhas.
    for (let row = 0; row < 8; row++) {
      const x = side * (1.64 - row * 0.469);
      caixa(T, water, 'fiada-de-telhas', [0.055, 0.038, roofDepth - 0.13], [x, 0.094, 0], row % 3 === 0 ? courseMat : tileMats[row % tileMats.length]);
    }
    for (let seam = 0; seam < 7; seam++) {
      const z = -1.47 + seam * 0.49;
      caixa(T, water, 'junta-entre-telhas', [roofWidth - 0.30, 0.026, 0.025], [0, 0.095, z], seam % 2 ? seamMat : tileMats[0]);
    }
    caixa(T, water, 'testeira-arredondada-do-beiral', [0.17, 0.20, roofDepth + 0.16], [side * 1.70, -0.015, 0], material(T, '#923f35', { roughness: 0.82 }));
    roof.add(water);
  }
  cilindro(T, roof, 'capa-da-cumeeira', 0.13, 0.13, roofDepth + 0.24, [0, roofY + Math.sin(roofAngle) * roofWidth / 2 + 0.025, roofCenterZ], material(T, '#883a32', { roughness: 0.78 }), 32).rotation.x = Math.PI / 2;

  // Pilares de fundação ancorados abaixo do piso; a seção translúcida revela as armaduras.
  const piles = [];
  for (const x of [-2.55, 2.55]) {
    for (const z of [-1.28, 1.22]) {
      const pile = criarEstacaFundacao(T, { altura: 3.75, raio: 0.20, opacidadeConcreto: 0.34 });
      pile.raiz.position.set(x, -3.83, z);
      pile.raiz.scale.set(0.72, 1, 0.72);
      foundation.add(pile.raiz);
      piles.push(pile);
    }
  }
  caixa(T, foundation, 'viga-baldrame', [6.0, 0.28, 3.55], [0, -0.18, 0], material(T, '#a8aaa3', { roughness: 0.9 }));

  // Tubo perfurado, leito de brita, poço de coleta e bomba submersível.
  const gravel = material(T, '#8b8172', { roughness: 0.96 });
  caixa(T, drainage, 'leito-de-brita', [5.45, 0.23, 0.52], [0, -2.14, 1.37], gravel);
  tuboCurvo(T, drainage, 'dreno-perfurado', [
    [-2.68, -2.05, 1.26], [-2.42, -2.05, 1.45], [0.15, -2.05, 1.45], [2.48, -2.05, 1.30],
  ], 0.085, material(T, '#d6a943', { roughness: 0.56, metalness: 0.12 }), 44);
  for (let i = 0; i < 16; i++) {
    const x = -2.3 + i * 0.30;
    esfera(T, drainage, 'orificio-do-dreno', 0.034, [x, -2.05, 1.365], material(T, '#46565a', { roughness: 0.5 }), [1, 0.65, 0.25], 10);
  }
  const pump = criarBombaDrenagem(T, { nivelAgua: 0.36, ligada: true });
  pump.raiz.scale.setScalar(0.43);
  pump.raiz.position.set(2.24, -2.36, 0.82);
  drainage.add(pump.raiz);
  tuboCurvo(T, drainage, 'tubo-de-recalque', [[2.24, -1.96, 0.82], [2.34, -1.45, 0.82], [2.72, -1.34, 0.76], [2.72, -0.55, 0.76]], 0.065, material(T, '#486a70', { metalness: 0.42, roughness: 0.44 }), 30);
  // Geleira d'água azul na seção traseira, controlável pelo leitor.
  const waterSheetMat = material(T, '#65ccdc', { transparent: true, opacity: 0.24, side: T.DoubleSide, depthWrite: false });
  const waterSheet = painel(T, soil, 'faixa-do-lencol-freatico', 6.4, 0.34, [0, nivelAgua, -1.77], waterSheetMat);
  foundation.visible = Boolean(mostrarFundacao);
  soil.visible = Boolean(mostrarSolo);
  roof.visible = Boolean(mostrarTelhado);
  drainage.visible = Boolean(mostrarDrenagem);
  morador.raiz.visible = Boolean(mostrarMorador);
  raiz.add(soil, foundation, structure, roof, drainage);
  const configurar = ({ mostrarTelhado: telhado, mostrarSolo: solo, mostrarFundacao: fundacaoVisivel, mostrarDrenagem: drenagemVisivel, morador: moradorVisivel, nivelAgua: nivel } = {}) => {
    if (typeof telhado === 'boolean') roof.visible = telhado;
    if (typeof solo === 'boolean') soil.visible = solo;
    if (typeof fundacaoVisivel === 'boolean') foundation.visible = fundacaoVisivel;
    if (typeof drenagemVisivel === 'boolean') drainage.visible = drenagemVisivel;
    if (typeof moradorVisivel === 'boolean') morador.raiz.visible = moradorVisivel;
    if (Number.isFinite(nivel)) waterSheet.position.y = clamp(nivel, -3.7, -0.32);
  };
  return {
    raiz, roof, soil, foundation, drainage, waterSheet, piles, pump, foliage, morador, configurar,
    animar(t) {
      pump.animar(t);
      morador.animar(t);
      roomLight.intensity = 0.92 + 0.16 * (0.5 + 0.5 * Math.sin(t * 1.3));
      foliage.forEach(({ leaf, base, phase }) => { leaf.rotation.z = base + Math.sin(t * 0.75 + phase) * 0.07; });
      lampMat.emissiveIntensity = 0.14 + 0.12 * (0.5 + 0.5 * Math.sin(t * 2.2));
      waterSheetMat.opacity = 0.18 + 0.08 * (0.5 + 0.5 * Math.sin(t * 1.3));
    },
  };
}
