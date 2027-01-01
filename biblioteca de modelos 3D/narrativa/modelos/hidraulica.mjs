import {
  material, criarGrupo, caixa, cilindro, esfera, cone, toro, tuboEntre, tuboCurvo, painel,
} from './primitivas.mjs';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function criarBombaDrenagem(T, { nivelAgua = 0.42, ligada = true } = {}) {
  const raiz = criarGrupo(T, 'bomba-de-drenagem-em-sumidouro');
  const concrete = material(T, '#afb2ad', { roughness: 0.91 });
  const steel = material(T, '#435960', { metalness: 0.56, roughness: 0.38 });
  const dark = material(T, '#263840', { roughness: 0.62 });
  const yellow = material(T, '#e4b64f', { roughness: 0.72, metalness: 0.12 });
  const blue = material(T, '#37b8d0', { side: T.DoubleSide, roughness: 0.24, metalness: 0.06, emissive: '#14576b', emissiveIntensity: 0.18 });
  const pitHeight = 1.22;
  cilindro(T, raiz, 'parede-cilindrica-do-poco', 0.88, 0.88, pitHeight, [0, pitHeight / 2, 0], concrete, 32, true);
  cilindro(T, raiz, 'fundo-do-poco', 0.88, 0.88, 0.15, [0, 0.075, 0], material(T, '#8f938d', { roughness: 0.94 }), 32);
  toro(T, raiz, 'aro-de-concreto', 0.88, 0.095, [0, pitHeight - 0.04, 0], material(T, '#d0d0c7', { roughness: 0.9 }), [Math.PI / 2, 0, 0], 32);
  const water = new T.Mesh(new T.CircleGeometry(0.79, 40), blue);
  water.name = 'agua-no-sumidouro';
  water.rotation.x = -Math.PI / 2;
  water.position.set(0, clamp(nivelAgua, 0.16, 0.92), 0);
  water.receiveShadow = true;
  raiz.add(water);
  const ripples = [];
  for (let i = 0; i < 3; i++) {
    ripples.push(toro(T, raiz, 'ondulacao-da-agua', 0.42 + i * 0.15, 0.014, [0, water.position.y + 0.014 + i * 0.002, 0], material(T, '#a6edf1', { emissive: '#1b6f7c', emissiveIntensity: 0.18, roughness: 0.28 }), [-Math.PI / 2, 0, 0], 32));
  }

  const pump = criarGrupo(T, 'bomba-submersivel');
  cilindro(T, pump, 'corpo-do-motor', 0.23, 0.28, 0.68, [0, 0.60, 0], yellow, 20);
  cilindro(T, pump, 'base-de-aspiracao', 0.33, 0.31, 0.18, [0, 0.22, 0], dark, 20);
  cilindro(T, pump, 'cabeçote', 0.19, 0.22, 0.18, [0, 0.98, 0], steel, 18);
  caixa(T, pump, 'alca', [0.35, 0.06, 0.06], [0, 1.10, 0], steel);
  for (let i = 0; i < 6; i++) {
    caixa(T, pump, 'aleta-de-refrigeracao', [0.44, 0.035, 0.035], [0, 0.42 + i * 0.075, 0.23], dark);
  }
  esfera(T, pump, 'conector-superior', 0.11, [0, 1.14, 0], steel, [1, 0.75, 1], 14);
  const rotor = criarGrupo(T, 'rotor-visivel-do-motor');
  rotor.position.set(-0.34, 1.32, 0.24);
  toro(T, rotor, 'aro-do-rotor', 0.18, 0.018, [0, 0, 0], steel, [0, 0, 0], 24);
  for (let i = 0; i < 3; i++) {
    const angle = i * Math.PI * 2 / 3;
    caixa(T, rotor, 'palheta-do-rotor', [0.17, 0.035, 0.055], [Math.cos(angle) * 0.075, Math.sin(angle) * 0.075, 0], yellow, [0, 0, angle]);
  }
  esfera(T, rotor, 'cubo-do-rotor', 0.060, [0, 0, 0.018], steel, [1, 1, 0.65], 14);
  tuboEntre(T, pump, 'eixo-do-rotor-visivel', [-0.08, 1.13, 0.05], [-0.34, 1.32, 0.22], 0.032, steel, 12);
  pump.add(rotor);
  pump.position.set(-0.10, 0.10, 0.02);
  raiz.add(pump);
  const outlet = material(T, '#47747d', { roughness: 0.46, metalness: 0.32 });
  tuboEntre(T, raiz, 'coluna-de-recalque', [0.12, 0.98, 0.02], [0.12, 2.45, 0.02], 0.085, outlet, 18);
  tuboCurvo(T, raiz, 'cotovelo-de-recalque', [[0.12, 2.45, 0.02], [0.12, 2.73, 0.02], [0.30, 2.86, 0.02], [0.68, 2.86, 0.02]], 0.085, outlet, 22);
  tuboEntre(T, raiz, 'bocal-de-saida', [0.56, 2.86, 0.02], [0.88, 2.86, 0.02], 0.10, steel, 14);
  toro(T, raiz, 'flange-de-saida', 0.14, 0.025, [0.78, 2.86, 0.02], steel, [0, Math.PI / 2, 0], 18);
  tuboCurvo(T, raiz, 'cabo-eletrico', [[-0.10, 1.23, 0.03], [-0.32, 1.58, -0.02], [-0.48, 2.16, -0.10], [-0.46, 2.80, -0.16]], 0.035, material(T, '#202b31', { roughness: 0.64 }), 28);
  tuboEntre(T, raiz, 'haste-da-boia', [0.48, 0.32, 0.12], [0.58, 1.40, 0.12], 0.026, steel, 10);
  const float = esfera(T, raiz, 'boia-de-nivel', 0.16, [0.56, water.position.y + 0.17, 0.12], material(T, '#f0c55b', { roughness: 0.7 }), [1.12, 0.82, 0.9], 16);
  const drops = [];
  for (let i = 0; i < 5; i++) {
    drops.push(esfera(T, raiz, 'gota-de-descarga', 0.045 + (i % 2) * 0.012, [0.36 + i * 0.12, 2.86, 0.02], material(T, '#95e1e5', { transparent: true, opacity: 0.78, emissive: '#22575d', emissiveIntensity: 0.13, roughness: 0.18 }), [0.8, 1.2, 0.8], 12));
  }
  const configurar = ({ nivelAgua: nivel, ligada: on } = {}) => {
    if (Number.isFinite(nivel)) {
      water.position.y = clamp(nivel, 0.16, 0.92);
      float.position.y = water.position.y + 0.17;
      ripples.forEach((r, i) => { r.position.y = water.position.y + 0.014 + i * 0.002; });
    }
    if (typeof on === 'boolean') raiz.userData.ligada = on;
  };
  raiz.userData.ligada = Boolean(ligada);
  return {
    raiz, pump, rotor, water, float, drops, ripples, configurar,
    animar(t) {
      rotor.rotation.z = raiz.userData.ligada ? t * 4.8 : 0;
      water.material.emissiveIntensity = 0.14 + Math.sin(t * 1.7) * 0.05;
      ripples.forEach((r, i) => { r.scale.setScalar(1 + Math.sin(t * 1.2 + i) * 0.018); });
      float.position.y = water.position.y + 0.17 + Math.sin(t * 1.4) * 0.025;
      drops.forEach((drop, i) => {
        const phase = (t * 0.8 + i * 0.2) % 1;
        drop.position.y = 2.80 + phase * 0.24;
        drop.visible = raiz.userData.ligada && phase < 0.82;
      });
    },
  };
}

export function criarValvulaRetencao(T, { fluxo = true, abertura = 0.72 } = {}) {
  const raiz = criarGrupo(T, 'valvula-de-retencao-em-corte');
  const pipeMat = material(T, '#596b70', { metalness: 0.58, roughness: 0.4 });
  const bodyMat = material(T, '#738489', { metalness: 0.42, roughness: 0.45, side: T.DoubleSide });
  const steel = material(T, '#bdc5bf', { metalness: 0.76, roughness: 0.3 });
  const flapMat = material(T, '#d6b15c', { metalness: 0.2, roughness: 0.56 });
  const glass = material(T, '#5cc6d9', { transparent: true, opacity: 0.26, side: T.DoubleSide, depthWrite: false, roughness: 0.22, emissive: '#153e48', emissiveIntensity: 0.16 });
  // Tubo horizontal no eixo X; duas flanges aparafusadas delimitam o corpo de inspeção.
  const left = tuboEntre(T, raiz, 'tubo-de-entrada', [-2.2, 0.55, 0], [-0.70, 0.55, 0], 0.39, pipeMat, 24);
  const right = tuboEntre(T, raiz, 'tubo-de-saida', [0.70, 0.55, 0], [2.2, 0.55, 0], 0.39, pipeMat, 24);
  for (const x of [-0.72, 0.72]) {
    const flange = cilindro(T, raiz, 'flange-circular', 0.56, 0.56, 0.16, [x, 0.55, 0], steel, 28);
    flange.rotation.z = Math.PI / 2;
    toro(T, raiz, 'junta-da-flange', 0.48, 0.036, [x + (x < 0 ? 0.1 : -0.1), 0.55, 0], material(T, '#333b3c', { roughness: 0.78 }), [0, Math.PI / 2, 0], 28);
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      const bolt = esfera(T, raiz, 'parafuso-da-flange', 0.045, [x, 0.55 + Math.sin(a) * 0.48, Math.cos(a) * 0.48], steel, [1, 1, 0.55], 10);
      bolt.rotation.x = Math.PI / 2;
    }
  }
  // Metade traseira do corpo: a face frontal foi removida para deixar a portinhola legível.
  const body = new T.Mesh(new T.CylinderGeometry(0.59, 0.59, 1.05, 32, 1, true, Math.PI / 2, Math.PI), bodyMat);
  body.name = 'corpo-da-valvula-em-meia-secao';
  body.position.set(0, 0.55, 0);
  body.rotation.z = Math.PI / 2;
  body.castShadow = true;
  body.receiveShadow = true;
  raiz.add(body);
  const window = new T.Mesh(new T.CircleGeometry(0.525, 36), glass);
  window.name = 'visor-de-inspecao';
  window.position.set(0, 0.55, 0.605);
  window.receiveShadow = true;
  raiz.add(window);
  toro(T, raiz, 'aro-do-visor', 0.535, 0.026, [0, 0.55, 0.615], steel, [0, 0, 0], 36);
  toro(T, raiz, 'assento-interno', 0.44, 0.05, [0, 0.55, 0], steel, [0, Math.PI / 2, 0], 30);
  const pivot = criarGrupo(T, 'eixo-da-portinhola');
  pivot.position.set(-0.05, 0.55, 0.06);
  const flap = caixa(T, pivot, 'portinhola', [0.10, 0.84, 0.72], [0, -0.05, 0], flapMat, [0.06, 0, 0]);
  tuboEntre(T, pivot, 'pino-da-dobradiça', [0, 0.43, 0], [0, 0.43, 0.58], 0.055, steel, 12);
  raiz.add(pivot);
  const arrows = criarGrupo(T, 'indicadores-de-fluxo');
  const cyan = material(T, '#75e4ed', { emissive: '#1b6672', emissiveIntensity: 0.35, roughness: 0.3 });
  for (let i = 0; i < 3; i++) {
    const x = -0.48 + i * 0.44;
    tuboEntre(T, arrows, 'eixo-da-seta', [x - 0.18, 0.55, 0.02], [x + 0.12, 0.55, 0.02], 0.025, cyan, 8);
    const head = cone(T, arrows, 'ponta-da-seta', 0.095, 0.20, [x + 0.19, 0.55, 0.02], cyan, 8);
    head.rotation.z = -Math.PI / 2;
  }
  const particles = [];
  for (let i = 0; i < 6; i++) particles.push(esfera(T, raiz, 'particula-do-fluxo', 0.055, [-0.55 + i * 0.22, 0.55 + (i % 2) * 0.06, 0.28], cyan, [1.15, 0.8, 0.7], 12));
  const setFluxo = (on) => {
    raiz.userData.fluxo = Boolean(on);
    arrows.visible = Boolean(on);
    flap.rotation.z = on ? -clamp(abertura, 0.15, 1.05) : 0;
    particles.forEach((p) => { p.visible = Boolean(on); });
  };
  setFluxo(Boolean(fluxo));
  return {
    raiz, flap, body, window, left, right, configurar: ({ fluxo: on, abertura: angle } = {}) => {
      if (Number.isFinite(angle)) raiz.userData.abertura = clamp(angle, 0.15, 1.05);
      if (typeof on === 'boolean') {
        raiz.userData.fluxo = on;
        arrows.visible = on;
        particles.forEach((p) => { p.visible = on; });
      }
      flap.rotation.z = raiz.userData.fluxo ? -(raiz.userData.abertura ?? abertura) : 0;
    },
    animar(t) {
      if (!raiz.userData.fluxo) return;
      const opening = raiz.userData.abertura ?? abertura;
      flap.rotation.z = -opening - Math.sin(t * 4.6) * 0.035;
      cyan.emissiveIntensity = 0.22 + 0.20 * (0.5 + 0.5 * Math.sin(t * 3.2));
      particles.forEach((p, i) => {
        const phase = (t * 0.65 + i * 0.17) % 1.15;
        p.position.x = -0.58 + phase;
        p.position.y = 0.55 + (i % 2) * 0.06 + Math.sin(t * 2 + i) * 0.035;
      });
    },
  };
}

export function criarEstacaoElevatoria(T, { nivel = 0.55, ligada = true, corte = true } = {}) {
  const raiz = criarGrupo(T, 'estacao-elevatoria-de-esgoto');
  const concrete = material(T, '#adb2ae', { roughness: 0.9 });
  const dark = material(T, '#34444a', { roughness: 0.76 });
  const steel = material(T, '#c3c8c3', { metalness: 0.62, roughness: 0.34 });
  const pipeMat = material(T, '#45737b', { metalness: 0.28, roughness: 0.45 });
  const floatMat = material(T, '#edc75c', { roughness: 0.62 });
  const waterMat = material(T, '#51bfd2', { transparent: true, opacity: 0.48, side: T.DoubleSide, depthWrite: false, roughness: 0.2 });
  const chamber = criarGrupo(T, 'câmara-em-corte');
  caixa(T, chamber, 'base-da-camara', [4.05, 0.22, 2.65], [0, 0.11, 0], concrete);
  caixa(T, chamber, 'parede-traseira', [4.05, 2.05, 0.18], [0, 1.22, -1.24], concrete);
  for (const x of [-1.94, 1.94]) caixa(T, chamber, 'parede-lateral', [0.18, 2.05, 2.5], [x, 1.22, 0], concrete);
  const frontOpaque = caixa(T, chamber, 'frente-opaca', [3.82, 1.94, 0.12], [0, 1.18, 1.28], concrete);
  const frontGlass = caixa(T, chamber, 'janela-de-corte', [3.7, 1.78, 0.06], [0, 1.2, 1.22], material(T, '#6ac6d2', { transparent: true, opacity: 0.13, side: T.DoubleSide, depthWrite: false, roughness: 0.25 }));
  frontGlass.visible = Boolean(corte);
  frontOpaque.visible = !corte;
  caixa(T, chamber, 'tampa-superior', [4.15, 0.20, 2.78], [0, 2.28, 0], concrete);
  // Água no fundo e dois conjuntos de bomba alternáveis.
  const water = new T.Mesh(new T.PlaneGeometry(3.65, 2.3), waterMat);
  water.name = 'nivel-de-esgoto';
  water.rotation.x = -Math.PI / 2;
  water.position.set(0, 0.23 + clamp(nivel, 0.05, 0.9), 0);
  chamber.add(water);
  const pumps = [];
  const rotors = [];
  const floats = [];
  const statusLights = [];
  for (const [i, x] of [-0.82, 0.82].entries()) {
    cilindro(T, chamber, 'base-da-bomba', 0.38, 0.40, 0.16, [x, 0.26, 0.05], dark, 22);
    const motor = cilindro(T, chamber, 'motor-submersivel', 0.31, 0.27, 0.77, [x, 0.72, 0.05], material(T, '#d8b34e', { roughness: 0.64, metalness: 0.16 }), 22);
    cilindro(T, chamber, 'tampa-do-motor', 0.28, 0.30, 0.13, [x, 1.17, 0.05], steel, 18);
    const rotor = toro(T, chamber, 'anel-indicador-da-bomba', 0.18, 0.025, [x, 0.34, 0.05], steel, [Math.PI / 2, 0, 0], 18);
    pumps.push(motor);
    rotors.push(rotor);
    tuboEntre(T, chamber, 'tubo-de-recalque-vertical', [x, 1.17, 0.05], [x, 2.50, 0.05], 0.09, pipeMat, 16);
    toro(T, chamber, 'uniao-do-tubo', 0.15, 0.028, [x, 1.85, 0.05], steel, [0, 0, 0], 16);
    tuboEntre(T, chamber, 'bóia-haste', [x + 0.40, 0.45, 0.20], [x + 0.40, 1.20, 0.20], 0.025, steel, 8);
    floats.push(esfera(T, chamber, 'boia', 0.14, [x + 0.40, water.position.y + 0.15, 0.20], floatMat, [1.05, 0.8, 0.9], 14));
    statusLights.push(esfera(T, chamber, 'luz-de-estado-da-bomba', 0.065, [x - 0.24, 1.37, 0.36], material(T, i === 0 ? '#65d698' : '#e3b24d', { emissive: i === 0 ? '#17603a' : '#60410f', emissiveIntensity: 0.55, roughness: 0.3 }), [1, 1, 0.55], 12));
  }
  tuboCurvo(T, chamber, 'coletor-superior', [[-0.82, 2.48, 0.05], [-0.82, 2.58, 0.05], [0.82, 2.58, 0.05], [0.82, 2.48, 0.05]], 0.10, pipeMat, 28);
  tuboEntre(T, chamber, 'tubo-de-saida', [0.0, 2.58, 0.05], [2.62, 2.58, 0.05], 0.10, pipeMat, 18);
  toro(T, chamber, 'flange-de-saida', 0.17, 0.03, [2.35, 2.58, 0.05], steel, [0, Math.PI / 2, 0], 20);
  tuboEntre(T, chamber, 'tubo-de-entrada', [-2.7, 1.18, 0.22], [-1.89, 1.18, 0.22], 0.14, material(T, '#927354', { roughness: 0.8 }), 18);
  for (let i = 0; i < 9; i++) {
    caixa(T, chamber, 'degrau-da-escada', [0.06, 0.07, 0.5], [-1.58, 0.38 + i * 0.18, -0.68 + i * 0.04], steel);
  }
  const cabinet = criarGrupo(T, 'quadro-de-comando');
  caixa(T, cabinet, 'gabinete', [0.70, 1.30, 0.55], [2.7, 1.02, 0.15], material(T, '#e2ddcb', { roughness: 0.68 }));
  caixa(T, cabinet, 'porta-do-gabinete', [0.54, 1.08, 0.035], [2.7, 1.02, 0.44], material(T, '#c9d1c9', { roughness: 0.65 }));
  caixa(T, cabinet, 'visor-do-quadro', [0.34, 0.27, 0.025], [2.7, 1.64, 0.469], material(T, '#24424a', { roughness: 0.4 }));
  for (let i = 0; i < 3; i++) caixa(T, cabinet, 'linha-do-diagrama', [0.22, 0.018, 0.012], [2.7, 1.70 - i * 0.065, 0.488], material(T, '#76d5d9', { emissive: '#1b626b', emissiveIntensity: 0.25 }));
  for (let i = 0; i < 3; i++) esfera(T, cabinet, 'indicador-luminoso', 0.055, [2.54 + i * 0.16, 1.47, 0.48], material(T, ['#5caf79', '#dfb34a', '#b95443'][i], { emissive: ['#1a5431', '#60410f', '#551a14'][i], emissiveIntensity: 0.35 }), [1, 1, 0.45], 12);
  raiz.add(chamber, cabinet);
  const configurar = ({ nivel: n, ligada: on, corte: cut } = {}) => {
    if (Number.isFinite(n)) {
      water.position.y = 0.23 + clamp(n, 0.05, 0.9);
      floats.forEach((f) => { f.position.y = water.position.y + 0.15; });
    }
    if (typeof on === 'boolean') raiz.userData.ligada = on;
    if (typeof cut === 'boolean') { frontGlass.visible = cut; frontOpaque.visible = !cut; }
  };
  raiz.userData.ligada = Boolean(ligada);
  return {
    raiz, chamber, water, pumps, rotors, floats, statusLights, configurar,
    animar(t) {
      water.material.emissiveIntensity = 0.16 + Math.sin(t * 1.4) * 0.035;
      floats.forEach((f, i) => { f.position.y = water.position.y + 0.15 + Math.sin(t * 1.1 + i) * 0.018; });
      statusLights.forEach((light, i) => { light.scale.setScalar(0.92 + Math.sin(t * 2.2 + i) * 0.08); });
      pumps.forEach((p, i) => { p.rotation.y = raiz.userData.ligada ? t * (2.4 + i * 0.2) : 0; });
      rotors.forEach((r) => { r.rotation.y = raiz.userData.ligada ? t * 2 : 0; });
    },
  };
}
