import {
  material, criarGrupo, caixa, cilindro, esfera, cone, toro, tuboEntre, tuboCurvo,
} from './primitivas.mjs';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function criarSuperficieParabolica(T, pai, nome, raio, profundidade, mat, segmentos = 44, aneis = 16) {
  const positions = [];
  const indices = [];
  const colunas = segmentos + 1;
  for (let i = 0; i <= aneis; i++) {
    const u = i / aneis;
    const r = raio * u;
    for (let j = 0; j <= segmentos; j++) {
      const a = (j / segmentos) * Math.PI * 2;
      positions.push(r * Math.cos(a), r * Math.sin(a), -profundidade * (1 - u * u));
    }
  }
  for (let i = 0; i < aneis; i++) {
    for (let j = 0; j < segmentos; j++) {
      const a = i * colunas + j;
      const b = a + colunas;
      indices.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const mesh = new T.Mesh(geometry, mat);
  mesh.name = nome;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  pai.add(mesh);
  toro(T, pai, `${nome}-aro`, raio, 0.045, [0, 0, 0], material(T, '#c0c7c2', { metalness: 0.72, roughness: 0.35 }), [0, 0, 0], 48);
  return mesh;
}

export function criarAntenaParabolica(T, { azimute = 0.28, elevacao = 0.48, mostrarFeixe = true, raio = 0.94 } = {}) {
  const raiz = criarGrupo(T, 'antena-parabolica-com-receptor');
  const steel = material(T, '#596d71', { metalness: 0.56, roughness: 0.38 });
  const brightSteel = material(T, '#bdc8c2', { metalness: 0.72, roughness: 0.30 });
  const dishMat = material(T, '#d9ddd7', { metalness: 0.46, roughness: 0.38, side: T.DoubleSide });
  const feedMat = material(T, '#d8ae54', { metalness: 0.35, roughness: 0.48 });
  const signalMat = material(T, '#74d7e0', { transparent: true, opacity: 0.58, emissive: '#1b6972', emissiveIntensity: 0.35, roughness: 0.24 });
  caixa(T, raiz, 'sapata-de-montagem', [1.35, 0.18, 1.15], [0, 0.09, 0], material(T, '#777d77', { roughness: 0.92 }));
  for (const x of [-0.46, 0.46]) tuboEntre(T, raiz, 'perna-do-tripé', [x, 0.18, 0.38], [0, 1.32, 0], 0.075, steel, 14, 0.045);
  cilindro(T, raiz, 'mastro-principal', 0.085, 0.12, 1.52, [0, 0.91, -0.12], brightSteel, 18);
  tuboEntre(T, raiz, 'braço-de-elevação', [0, 1.38, -0.12], [0, 2.12, -0.2], 0.075, steel, 12);
  const dishPivot = criarGrupo(T, 'conjunto-direcionavel');
  dishPivot.position.set(0, 2.18, -0.2);
  raiz.add(dishPivot);
  criarSuperficieParabolica(T, dishPivot, 'refletor-parabolico', raio, raio * 0.37, dishMat, 48, 18);
  // Raios de suporte partem do cubo traseiro e tocam o aro do refletor.
  const focus = raio * raio / (4 * raio * 0.37) - raio * 0.37;
  for (let i = 0; i < 4; i++) {
    const a = Math.PI * 0.25 + i * Math.PI / 2;
    tuboEntre(T, dishPivot, 'raio-do-refletor', [0, 0, -raio * 0.40], [Math.cos(a) * raio * 0.92, Math.sin(a) * raio * 0.92, -0.02], 0.028, brightSteel, 8);
  }
  const feedArm = criarGrupo(T, 'braco-do-alimentador');
  tuboEntre(T, feedArm, 'suporte-do-feed', [0, 0, -raio * 0.32], [0, 0, focus - 0.12], 0.035, steel, 10);
  const horn = cilindro(T, feedArm, 'alimentador-de-sinal', 0.12, 0.055, 0.34, [0, 0, focus + 0.02], feedMat, 18);
  horn.rotation.x = Math.PI / 2;
  toro(T, feedArm, 'borda-do-alimentador', 0.105, 0.018, [0, 0, focus + 0.18], brightSteel, [0, 0, 0], 18);
  dishPivot.add(feedArm);
  const beam = tuboEntre(T, dishPivot, 'feixe-de-radio', [0, 0, focus + 0.19], [0, 0, focus + 2.2], 0.018, signalMat, 8);
  beam.visible = Boolean(mostrarFeixe);
  const waveRings = [];
  for (let i = 0; i < 3; i++) {
    const ringMat = material(T, '#a6edf0', { transparent: true, opacity: 0.32, emissive: '#1c6770', emissiveIntensity: 0.12 });
    const ring = toro(T, dishPivot, 'anel-de-onda', 0.10 + i * 0.075, 0.012, [0, 0, focus + 0.38 + i * 0.48], ringMat, [0, 0, 0], 24);
    ring.scale.z = 0.38;
    ring.visible = Boolean(mostrarFeixe);
    waveRings.push(ring);
  }
  const orientar = (az, el) => {
    dishPivot.rotation.set(-clamp(el, -0.1, 1.25), clamp(az, -Math.PI, Math.PI), 0, 'YXZ');
  };
  orientar(azimute, elevacao);
  return {
    raiz, dishPivot, beam, waveRings, orientar,
    configurar({ mostrarFeixe: visivel } = {}) {
      if (typeof visivel === 'boolean') {
        beam.visible = visivel;
        waveRings.forEach((ring) => { ring.visible = visivel; });
      }
    },
    animar(t) {
      orientar(azimute + Math.sin(t * 0.22) * 0.12, elevacao + Math.sin(t * 0.31) * 0.025);
      if (beam.visible) signalMat.opacity = 0.40 + 0.20 * (0.5 + 0.5 * Math.sin(t * 2.1));
      waveRings.forEach((ring, i) => {
        const pulse = 0.86 + 0.16 * (0.5 + 0.5 * Math.sin(t * 2.2 - i * 0.55));
        ring.scale.set(pulse, pulse, 0.38);
        ring.material.opacity = 0.18 + 0.28 * (0.5 + 0.5 * Math.sin(t * 2.2 - i * 0.55));
      });
    },
  };
}

export function criarSateliteComunicacao(T, { mostrarFeixe = true } = {}) {
  const raiz = criarGrupo(T, 'satelite-de-comunicacao');
  const frame = material(T, '#68777a', { metalness: 0.68, roughness: 0.36 });
  const body = material(T, '#d7c18b', { metalness: 0.25, roughness: 0.66 });
  const gold = material(T, '#c99842', { metalness: 0.50, roughness: 0.4 });
  const radiator = material(T, '#303c43', { metalness: 0.3, roughness: 0.54 });
  const solar = material(T, '#245a83', { metalness: 0.38, roughness: 0.35 });
  const solarLine = material(T, '#74a9c2', { metalness: 0.35, roughness: 0.38 });
  const beamMat = material(T, '#56d5df', { transparent: true, opacity: 0.56, emissive: '#16727b', emissiveIntensity: 0.55, roughness: 0.24 });
  const bus = criarGrupo(T, 'modulo-principal');
  caixa(T, bus, 'corpo-central', [1.20, 0.92, 1.05], [0, 1.52, 0], body);
  caixa(T, bus, 'painel-radiador', [0.86, 0.62, 0.05], [0, 1.52, -0.55], radiator);
  for (let i = 0; i < 6; i++) caixa(T, bus, 'aleta-termica', [0.08, 0.50, 0.05], [-0.32 + i * 0.13, 1.52, -0.59], frame);
  for (const x of [-0.46, 0.46]) for (const y of [1.22, 1.82]) caixa(T, bus, 'placa-de-folha-dourada', [0.16, 0.12, 0.025], [x, y, 0.54], gold);
  caixa(T, bus, 'painel-de-servico', [0.60, 0.40, 0.035], [0.15, 1.52, 0.545], material(T, '#9b6451', { roughness: 0.65 }));
  raiz.add(bus);

  const panels = [];
  for (const side of [-1, 1]) {
    const array = criarGrupo(T, `asa-solar-${side < 0 ? 'esquerda' : 'direita'}`);
    array.position.set(side * 0.72, 1.50, 0);
    tuboEntre(T, array, 'eixo-de-articulacao', [0, 0, 0], [side * 0.40, 0, 0], 0.07, frame, 12);
    const width = 2.35;
    const depth = 1.62;
    caixa(T, array, 'substrato-solar', [width, 0.06, depth], [side * 1.55, 0, 0], solar);
    for (let i = 0; i <= 4; i++) {
      const x = side * 0.38 + i * side * (width / 4);
      caixa(T, array, 'grade-de-celulas-vertical', [0.025, 0.018, depth - 0.06], [x, 0.039, 0], solarLine);
    }
    for (let i = 0; i <= 3; i++) {
      const z = -depth / 2 + i * depth / 3;
      caixa(T, array, 'grade-de-celulas-horizontal', [width - 0.06, 0.018, 0.024], [side * 1.55, 0.04, z], solarLine);
    }
    for (const z of [-depth / 2, depth / 2]) caixa(T, array, 'trilho-do-painel', [width + 0.10, 0.07, 0.06], [side * 1.55, 0, z], frame);
    for (const x of [side * 0.38, side * 0.38 + side * width]) caixa(T, array, 'trilho-do-painel', [0.06, 0.07, depth], [x, 0, 0], frame);
    panels.push(array);
    raiz.add(array);
  }
  const antenna = criarGrupo(T, 'antena-de-alto-ganho');
  antenna.position.set(0.0, 1.80, 0.55);
  criarSuperficieParabolica(T, antenna, 'refletor-principal', 0.55, 0.21, material(T, '#e8e9df', { metalness: 0.45, roughness: 0.34, side: T.DoubleSide }), 36, 12);
  tuboEntre(T, antenna, 'braço-do-alimentador', [0, 0, -0.27], [0, 0, 0.12], 0.025, frame, 8);
  const feed = cilindro(T, antenna, 'feed', 0.07, 0.035, 0.20, [0, 0, 0.16], gold, 14);
  feed.rotation.x = Math.PI / 2;
  antenna.rotation.x = -0.32;
  raiz.add(antenna);
  tuboEntre(T, raiz, 'feixe-de-comunicacao', [0, 1.80, 0.85], [0, 1.80, 2.25], 0.025, beamMat, 10).visible = Boolean(mostrarFeixe);
  const beam = raiz.getObjectByName('feixe-de-comunicacao');
  tuboEntre(T, raiz, 'mastro-de-telemetria', [-0.48, 2.0, -0.15], [-0.48, 2.95, -0.15], 0.025, frame, 10);
  esfera(T, raiz, 'antena-omnidirecional', 0.10, [-0.48, 3.02, -0.15], gold, [1, 0.62, 1], 16);
  for (let i = 0; i < 4; i++) {
    tuboEntre(T, raiz, 'perna-do-modulo', [-0.43 + (i % 2) * 0.86, 1.02, -0.36 + Math.floor(i / 2) * 0.72], [-0.34 + (i % 2) * 0.68, 1.27, -0.30 + Math.floor(i / 2) * 0.60], 0.035, frame, 8);
  }
  const configurar = ({ mostrarFeixe: visivel } = {}) => { if (typeof visivel === 'boolean') beam.visible = visivel; };
  return {
    raiz, bus, panels, antenna, beam, configurar,
    animar(t) {
      antenna.rotation.y = Math.sin(t * 0.28) * 0.14;
      panels.forEach((p, i) => { p.rotation.z = (i === 0 ? -1 : 1) * (0.015 + 0.018 * Math.sin(t * 0.42)); });
      beamMat.opacity = 0.38 + 0.22 * (0.5 + 0.5 * Math.sin(t * 2.0));
    },
  };
}

export function criarTorreTelecom(T, { altura = 7.2, piscar = true } = {}) {
  const raiz = criarGrupo(T, 'torre-de-telecomunicacoes');
  const steel = material(T, '#59696c', { metalness: 0.72, roughness: 0.36 });
  const bright = material(T, '#b8c0bb', { metalness: 0.65, roughness: 0.32 });
  const dark = material(T, '#26353a', { roughness: 0.72 });
  const white = material(T, '#e8e6d8', { roughness: 0.68 });
  const red = material(T, '#d95948', { emissive: '#752318', emissiveIntensity: 0.25, roughness: 0.36 });
  const h = altura;
  const half = (y) => 0.98 - (y / h) * 0.48;
  const basePoints = [
    [-1, 0, -1], [1, 0, -1], [1, 0, 1], [-1, 0, 1],
  ];
  const topPoints = basePoints.map(([x, , z]) => [x * half(h), h, z * half(h)]);
  for (let i = 0; i < 4; i++) tuboEntre(T, raiz, 'perna-principal', basePoints[i], topPoints[i], 0.09, steel, 12, 0.045);
  const levels = 6;
  for (let i = 0; i <= levels; i++) {
    const y = h * (i / levels);
    const r = half(y);
    for (const zSign of [-1, 1]) caixa(T, raiz, 'travessa-lateral', [2 * r, 0.055, 0.055], [0, y, zSign * r], bright);
    for (const xSign of [-1, 1]) caixa(T, raiz, 'travessa-frontal', [0.055, 0.055, 2 * r], [xSign * r, y, 0], bright);
  }
  for (let i = 0; i < levels; i++) {
    const y0 = h * (i / levels);
    const y1 = h * ((i + 1) / levels);
    const r0 = half(y0);
    const r1 = half(y1);
    // X diagonais nas quatro faces da treliça.
    for (const zSign of [-1, 1]) {
      tuboEntre(T, raiz, 'diagonal-da-torre', [-r0, y0, zSign * r0], [r1, y1, zSign * r1], 0.035, steel, 8);
      tuboEntre(T, raiz, 'diagonal-da-torre', [r0, y0, zSign * r0], [-r1, y1, zSign * r1], 0.035, steel, 8);
    }
    for (const xSign of [-1, 1]) {
      tuboEntre(T, raiz, 'diagonal-da-torre', [xSign * r0, y0, -r0], [xSign * r1, y1, r1], 0.035, steel, 8);
      tuboEntre(T, raiz, 'diagonal-da-torre', [xSign * r0, y0, r0], [xSign * r1, y1, -r1], 0.035, steel, 8);
    }
  }
  caixa(T, raiz, 'plataforma-superior', [1.45, 0.14, 1.45], [0, h + 0.08, 0], dark);
  tuboEntre(T, raiz, 'mastro-superior', [0, h + 0.12, 0], [0, h + 0.80, 0], 0.045, bright, 10);
  // Três painéis setoriais, cada um orientado para uma direção distinta.
  for (let i = 0; i < 3; i++) {
    const a = i * Math.PI * 2 / 3;
    const x = Math.sin(a) * 0.70;
    const z = Math.cos(a) * 0.70;
    const panelGroup = criarGrupo(T, `setor-${i + 1}`);
    panelGroup.position.set(x, h + 0.32, z);
    panelGroup.rotation.y = a;
    caixa(T, panelGroup, 'painel-setorial', [0.58, 1.05, 0.16], [0, 0, 0], white);
    for (let j = 0; j < 5; j++) caixa(T, panelGroup, 'fenda-do-radiador', [0.42, 0.025, 0.018], [0, -0.40 + j * 0.20, 0.092], material(T, '#697a7a', { metalness: 0.3, roughness: 0.52 }));
    tuboEntre(T, raiz, 'suporte-de-painel', [0, h + 0.22, 0], [x, h + 0.30, z], 0.035, steel, 8);
    raiz.add(panelGroup);
  }
  const beacon = esfera(T, raiz, 'luz-de-sinalizacao', 0.16, [0, h + 0.86, 0], red, [1, 0.7, 1], 16);
  const control = criarGrupo(T, 'gabinete-na-base');
  caixa(T, control, 'armario-de-comunicacao', [1.16, 1.30, 0.82], [0, 0, 0], material(T, '#d8d6c8', { roughness: 0.68 }));
  caixa(T, control, 'porta-do-armario', [0.98, 1.08, 0.06], [0, 0, 0.44], material(T, '#bfc6bd', { roughness: 0.66 }));
  caixa(T, control, 'visor-do-armario', [0.35, 0.16, 0.025], [0, 0.35, 0.48], material(T, '#65c8d3', { emissive: '#16535b', emissiveIntensity: 0.35, roughness: 0.25 }));
  control.position.set(1.65, 0.66, 0.45);
  raiz.add(control);
  for (const p of basePoints) {
    caixa(T, raiz, 'chapa-de-ancoragem', [0.34, 0.12, 0.34], [p[0] * 0.92, 0.06, p[2] * 0.92], bright);
    for (let i = 0; i < 4; i++) esfera(T, raiz, 'parafuso-de-base', 0.045, [p[0] * 0.92 + (i % 2 ? 0.1 : -0.1), 0.14, p[2] * 0.92 + (i > 1 ? 0.1 : -0.1)], dark, [1, 0.55, 1], 10);
  }
  tuboCurvo(T, raiz, 'cabo-coaxial', [[-0.2, h + 0.3, -0.7], [-0.45, h * 0.67, -0.74], [-0.56, h * 0.32, -0.78], [-0.52, 1.1, -0.80]], 0.028, dark, 32);
  raiz.userData.piscar = Boolean(piscar);
  return {
    raiz, beacon, configurar({ piscar: ligado } = {}) { if (typeof ligado === 'boolean') raiz.userData.piscar = ligado; },
    animar(t) {
      const pulse = 0.18 + 0.82 * Math.max(0, Math.sin(t * 3.2));
      beacon.material.emissiveIntensity = raiz.userData.piscar ? pulse : 0.16;
      beacon.scale.setScalar(raiz.userData.piscar ? 0.92 + pulse * 0.14 : 1);
    },
  };
}
