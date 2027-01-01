import {
  material, criarGrupo, caixa, cilindro, esfera, cone, toro, tuboEntre, tuboCurvo,
  aguaOndulada, aguaEliptica, luzPontual,
} from './primitivas.mjs';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function criarBase(T, nome, cor = '#64705b', { plataforma = false } = {}) {
  const raiz = criarGrupo(T, nome);
  if (plataforma) {
    const forma = new T.Shape();
    const meiaLargura = 4.88, meiaProfundidade = 3.88, raio = 0.92;
    forma.moveTo(-meiaLargura + raio, -meiaProfundidade);
    forma.lineTo(meiaLargura - raio, -meiaProfundidade);
    forma.quadraticCurveTo(meiaLargura, -meiaProfundidade, meiaLargura, -meiaProfundidade + raio);
    forma.lineTo(meiaLargura, meiaProfundidade - raio);
    forma.quadraticCurveTo(meiaLargura, meiaProfundidade, meiaLargura - raio, meiaProfundidade);
    forma.lineTo(-meiaLargura + raio, meiaProfundidade);
    forma.quadraticCurveTo(-meiaLargura, meiaProfundidade, -meiaLargura, meiaProfundidade - raio);
    forma.lineTo(-meiaLargura, -meiaProfundidade + raio);
    forma.quadraticCurveTo(-meiaLargura, -meiaProfundidade, -meiaLargura + raio, -meiaProfundidade);
    const geometry = new T.ExtrudeGeometry(forma, { depth: 0.30, bevelEnabled: true, bevelSegments: 3, steps: 1, bevelSize: 0.10, bevelThickness: 0.07 });
    geometry.translate(0, 0, 0.07);
    const plataformaMesh = new T.Mesh(geometry, material(T, cor, { roughness: 0.94 }));
    plataformaMesh.name = 'plataforma-do-cenario';
    plataformaMesh.rotation.x = -Math.PI / 2;
    plataformaMesh.position.y = -0.44;
    plataformaMesh.castShadow = true;
    plataformaMesh.receiveShadow = true;
    raiz.add(plataformaMesh);
    const posicoesPinos = [
      [-4.54, -2.72], [-4.54, 2.72], [4.54, -2.72], [4.54, 2.72],
      [0, -3.55], [0, 3.55], [-4.66, 0], [4.66, 0],
    ];
    const pinoMat = material(T, '#c8d0c8', { metalness: 0.48, roughness: 0.38 });
    posicoesPinos.forEach(([x, z]) => cilindro(T, raiz, 'pino-de-fixacao-da-maquete', 0.055, 0.055, 0.035, [x, 0.012, z], pinoMat, 12));
  }
  return raiz;
}

function finalizarCenario(raiz, atualizadores = [], configurarExtra) {
  const estado = { animada: true, ritmo: 1 };
  return {
    raiz,
    configurar(opcoes = {}) {
      const { animada, ritmo } = opcoes;
      if (typeof animada === 'boolean') estado.animada = animada;
      if (Number.isFinite(ritmo)) estado.ritmo = clamp(ritmo, 0.35, 1.8);
      configurarExtra?.(opcoes);
    },
    animar(t = 0) {
      if (!estado.animada) return;
      const tempo = t * estado.ritmo;
      atualizadores.forEach((atualizar) => atualizar(tempo));
    },
  };
}

function criarVidro(T, cor = '#86aab4', { opacidade = 0.9, intensidadeAmbiente = 2.6, rugosidade = 0.065 } = {}) {
  const glass = new T.MeshPhysicalMaterial({
    color: cor, transparent: true, opacity: opacidade, depthWrite: false, side: T.DoubleSide,
    roughness: rugosidade, metalness: 0.035, clearcoat: 0.98, clearcoatRoughness: 0.025,
    reflectivity: 0.96, ior: 1.52, envMapIntensity: intensidadeAmbiente,
    emissive: '#091b21', emissiveIntensity: 0.015,
  });
  glass.userData.reflectionProbe = true;
  glass.userData.litWindow = false;
  return glass;
}

function criarAgua(T, pai, nome, largura, profundidade, posicao, cor = '#39bfd2', opacidade = 0.72) {
  const amplitude = Math.min(0.06, Math.max(0.012, Math.min(largura, profundidade) * 0.022));
  const segmentosX = clamp(Math.round(largura * 6), 18, 64);
  const segmentosZ = clamp(Math.round(profundidade * 6), 14, 48);
  const corAgua = new T.Color(cor).multiplyScalar(0.78 + 0.22 * opacidade);
  const superficie = aguaOndulada(T, pai, nome, {
    largura, profundidade, posicao, cor: corAgua, opacidade: 1,
    rugosidade: 0.075 + (1 - opacidade) * 0.10, amplitude, segmentosX, segmentosZ,
  });
  superficie.material.envMapIntensity = 2.0;
  return {
    mesh: superficie.mesh,
    animar(t) {
      superficie.animar(t, 0.92);
      superficie.material.emissiveIntensity = 0.004 + 0.006 * (0.5 + 0.5 * Math.sin(t * 1.3));
    },
  };
}

function criarRochaIrregular(T, pai, nome, posicao, escala, mat, semente = 1) {
  const geometry = new T.SphereGeometry(1, 24, 16);
  const vertices = geometry.attributes.position;
  for (let i = 0; i < vertices.count; i++) {
    const x = vertices.getX(i), y = vertices.getY(i), z = vertices.getZ(i);
    const rugosidade = 0.045 * Math.sin(x * 11.3 + y * 7.1 + z * 9.7 + semente)
      + 0.025 * Math.sin(x * 19.1 - y * 13.7 + z * 8.3 + semente * 1.9);
    const fator = 1 + rugosidade;
    vertices.setXYZ(i, x * fator, y * fator, z * fator);
  }
  vertices.needsUpdate = true;
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
  const rocha = new T.Mesh(geometry, mat);
  rocha.name = nome;
  rocha.position.set(...posicao);
  rocha.scale.set(...escala);
  rocha.rotation.set(semente * 0.023, semente * 0.071, semente * 0.037);
  rocha.castShadow = true;
  rocha.receiveShadow = true;
  pai.add(rocha);
  return rocha;
}

function criarParedeRochosa(T, pai, lado, semente = 1) {
  const segmentosX = 28, segmentosY = 18, largura = 3.30, altura = 3.75, profundidade = 2.30;
  const vertices = [];
  const cores = [];
  const indices = [];
  const paleta = ['#685848', '#806b53', '#92785b', '#75614c', '#a08766'].map((cor) => new T.Color(cor));
  const ponto = (u, v, face) => {
    const topo = altura + 0.34 * Math.sin(u * 7.2 + semente) + 0.19 * Math.sin(u * 15.7 - semente * 0.8);
    const x = lado * (1.27 + u * largura) + lado * 0.055 * Math.sin(v * 13 + u * 9 + semente);
    const y = v * topo + 0.035 * Math.sin(u * 14 + v * 8 + semente);
    const irregularidade = 0.14 * Math.sin(u * 9 + v * 7 + semente) + 0.07 * Math.sin(u * 18 - v * 11 + semente * 1.4);
    const z = -0.91 + irregularidade - face * profundidade;
    return [x, y, z];
  };
  const verticeFace = (face) => {
    const grid = [];
    for (let j = 0; j <= segmentosY; j++) {
      const linha = [];
      for (let i = 0; i <= segmentosX; i++) {
        const u = i / segmentosX, v = j / segmentosY;
        const index = vertices.length / 3;
        vertices.push(...ponto(u, v, face));
        const banda = Math.max(0, Math.min(paleta.length - 1, Math.floor(v * paleta.length + 0.10 * Math.sin(u * 13 + semente))));
        const cor = paleta[banda].clone().multiplyScalar(0.92 + 0.11 * Math.sin(i * 1.7 + j * 2.1 + semente));
        cores.push(cor.r, cor.g, cor.b);
        linha.push(index);
      }
      grid.push(linha);
    }
    return grid;
  };
  const f = verticeFace(0), b = verticeFace(1);
  const quad = (a, bb, c, d, inverter = false) => {
    if (inverter) indices.push(a, c, bb, a, d, c);
    else indices.push(a, bb, c, a, c, d);
  };
  for (let j = 0; j < segmentosY; j++) {
    for (let i = 0; i < segmentosX; i++) {
      quad(f[j][i], f[j][i + 1], f[j + 1][i + 1], f[j + 1][i], lado < 0);
      quad(b[j][i], b[j][i + 1], b[j + 1][i + 1], b[j + 1][i], lado > 0);
    }
  }
  for (let i = 0; i < segmentosX; i++) {
    quad(f[0][i], f[0][i + 1], b[0][i + 1], b[0][i], lado > 0);
    quad(f[segmentosY][i], f[segmentosY][i + 1], b[segmentosY][i + 1], b[segmentosY][i], lado < 0);
  }
  for (let j = 0; j < segmentosY; j++) {
    quad(f[j][0], f[j + 1][0], b[j + 1][0], b[j][0], lado < 0);
    quad(f[j][segmentosX], f[j + 1][segmentosX], b[j + 1][segmentosX], b[j][segmentosX], lado > 0);
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
  geometry.setAttribute('color', new T.Float32BufferAttribute(cores, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
  const materialRocha = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.96, metalness: 0.01, envMapIntensity: 0.18 });
  const parede = new T.Mesh(geometry, materialRocha);
  parede.name = lado < 0 ? 'parede-rochosa-esquerda' : 'parede-rochosa-direita';
  parede.castShadow = true;
  parede.receiveShadow = false;
  pai.add(parede);
  return parede;
}

function criarCortinaDagua(T, pai, { nome, largura, altura, posicao, segmentosX = 48, segmentosY = 64 } = {}) {
  const vertices = new Float32Array((segmentosX + 1) * (segmentosY + 1) * 3);
  const uv = new Float32Array((segmentosX + 1) * (segmentosY + 1) * 2);
  const indices = [];
  for (let y = 0; y <= segmentosY; y++) {
    for (let x = 0; x <= segmentosX; x++) {
      const i = y * (segmentosX + 1) + x;
      uv[i * 2] = x / segmentosX;
      uv[i * 2 + 1] = y / segmentosY;
      const u = x / segmentosX - 0.5;
      const v = y / segmentosY;
      vertices[i * 3] = u * largura * (0.88 + 0.20 * (1 - v))
        + 0.055 * Math.pow(Math.abs(u) * 2, 2) * Math.sin(v * 10 + u * 4)
        + 0.018 * Math.sin(v * 19 - u * 13);
      vertices[i * 3 + 1] = v * altura + 0.025 * v * Math.sin(u * 8 + v * 3);
      vertices[i * 3 + 2] = 0.055 * Math.sin(u * 9 + v * 5)
        + 0.032 * Math.sin(v * 17 - u * 4) + 0.018 * Math.sin(u * 31 + v * 12);
      if (x < segmentosX && y < segmentosY) {
        const a = i, b = i + 1, d = i + segmentosX + 1, c = d + 1;
        indices.push(a, b, c, a, c, d);
      }
    }
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.BufferAttribute(vertices, 3));
  geometry.setAttribute('uv', new T.BufferAttribute(uv, 2));
  geometry.setAttribute('cascadeUv', new T.BufferAttribute(uv, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const waterMaterial = new T.MeshPhysicalMaterial({
    color: '#75979a', side: T.DoubleSide, roughness: 0.18, metalness: 0.01,
    clearcoat: 0.96, clearcoatRoughness: 0.06, reflectivity: 0.95, ior: 1.333,
    envMapIntensity: 1.8, emissive: '#071d23', emissiveIntensity: 0.008,
  });
  waterMaterial.userData.reflectionProbe = true;
  waterMaterial.onBeforeCompile = (shader) => {
    shader.uniforms.uWaterTime = { value: 0 };
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec2 cascadeUv;\nvarying vec2 vCascadeUv;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvCascadeUv = cascadeUv;');
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <common>',
      `#include <common>
uniform float uWaterTime;
varying vec2 vCascadeUv;
float cascadeHash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float cascadeNoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(cascadeHash(i), cascadeHash(i + vec2(1.0, 0.0)), f.x),
    mix(cascadeHash(i + vec2(0.0, 1.0)), cascadeHash(i + vec2(1.0, 1.0)), f.x), f.y);
}`,
    );
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <normal_fragment_maps>',
      `#include <normal_fragment_maps>
      vec2 flowUv = vCascadeUv;
      float flowTime = uWaterTime;
      float broadNoise = cascadeNoise(vec2(
        flowUv.x * 9.0 + 1.4 * sin(flowUv.y * 6.5 - flowTime * 0.8),
        flowUv.y * 10.0 - flowTime * 1.9
      ));
      float fineNoise = cascadeNoise(vec2(
        flowUv.x * 24.0 + broadNoise * 1.7,
        flowUv.y * 22.0 - flowTime * 3.8
      ));
      float flowWarp = 0.040 * sin(flowUv.y * 10.0 - flowTime * 2.5)
        + 0.025 * sin(flowUv.y * 25.0 + flowUv.x * 8.0 - flowTime * 4.1)
        + 0.020 * (broadNoise - 0.5);
      float streamRidges = 0.5 + 0.5 * cos((flowUv.x + flowWarp) * 118.0);
      float streamFilaments = pow(max(0.0, streamRidges), 5.0);
      float foamVeil = smoothstep(0.68, 0.91, fineNoise * 0.7 + broadNoise * 0.3)
        * (0.3 + 0.7 * (0.5 + 0.5 * sin(flowUv.y * 31.0 - flowTime * 4.4 + broadNoise * 4.0)));
      float finePhase = flowUv.x * 75.0 + flowUv.y * 18.0 - flowTime * 5.5;
      diffuseColor.rgb *= 0.82 + 0.09 * broadNoise + 0.055 * streamFilaments + 0.035 * fineNoise;
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.78, 0.88, 0.86), foamVeil * 0.15);
      vec3 sheetMicroNormal = vec3(
        0.070 * sin((flowUv.x + flowWarp) * 68.0) + 0.025 * cos(finePhase),
        0.045 * sin(flowUv.y * 28.0 - flowTime * 3.0 + broadNoise * 5.0),
        0.0
      );
      normal = normalize(normal + sheetMicroNormal);`,
    );
    waterMaterial.userData.shader = shader;
  };
  waterMaterial.customProgramCacheKey = () => 'cascade-sheet-flow-v4';
  const mesh = new T.Mesh(geometry, waterMaterial);
  mesh.name = nome;
  mesh.position.set(...posicao);
  mesh.castShadow = false;
  mesh.receiveShadow = false;
  mesh.frustumCulled = false;
  pai.add(mesh);
  return {
    mesh,
    animar(t) {
      for (let y = 0; y <= segmentosY; y++) {
        const v = y / segmentosY;
        for (let x = 0; x <= segmentosX; x++) {
          const i = y * (segmentosX + 1) + x;
          const u = x / segmentosX - 0.5;
          const larguraLocal = largura * (0.88 + 0.20 * (1 - v));
          const borda = Math.pow(Math.abs(u) * 2, 2);
          vertices[i * 3] = u * larguraLocal
            + 0.038 * Math.sin(t * 1.9 + v * 8.4 + u * 5.2)
            + 0.070 * borda * Math.sin(t * 1.5 + v * 11 + u * 4.3)
            + 0.022 * Math.sin(v * 19 - u * 13 + t * 1.3);
          vertices[i * 3 + 1] = v * altura + 0.025 * v * Math.sin(u * 8 + v * 3 + t * 0.7);
          vertices[i * 3 + 2] = 0.10 * Math.sin(t * 2.4 - v * 10 + u * 5.5)
            + 0.046 * Math.sin(t * 1.3 + v * 18 - u * 8)
            + 0.025 * Math.sin(u * 31 + v * 12 - t * 3.1);
        }
      }
      geometry.attributes.position.needsUpdate = true;
      geometry.computeVertexNormals();
      if (waterMaterial.userData.shader) waterMaterial.userData.shader.uniforms.uWaterTime.value = t;
      waterMaterial.emissiveIntensity = 0.006 + 0.006 * (0.5 + 0.5 * Math.sin(t * 2.0));
    },
  };
}

function criarEdificio(T, pai, { x, z, largura = 1.5, profundidade = 1.3, altura = 2.2, cor = '#c9bda1', andares = 2, janelas = 2, aberto = false } = {}) {
  const grupo = criarGrupo(T, 'edificio-do-cenario');
  grupo.position.set(x, 0, z);
  const facade = material(T, cor, { roughness: 0.88 });
  const frame = material(T, '#46565a', { metalness: 0.42, roughness: 0.34 });
  const inset = material(T, '#263438', { roughness: 0.82 });
  if (aberto) {
    for (const side of [-1, 1]) caixa(T, grupo, 'parede-lateral-do-edificio', [0.12, altura, profundidade], [side * largura / 2, altura / 2, 0], facade);
    caixa(T, grupo, 'parede-de-fundo-do-edificio', [largura, altura, 0.12], [0, altura / 2, -profundidade / 2], facade);
    for (let y = 0; y <= andares; y++) caixa(T, grupo, 'laje-do-edificio', [largura, 0.13, profundidade], [0, y * altura / andares, 0], material(T, '#b7b2a3', { roughness: 0.9 }));
  } else {
    caixa(T, grupo, 'volume-do-edificio', [largura, altura, profundidade], [0, altura / 2, 0], facade);
    caixa(T, grupo, 'cobertura-do-edificio', [largura + 0.12, 0.10, profundidade + 0.12], [0, altura + 0.05, 0], material(T, '#454e50', { roughness: 0.78, metalness: 0.12 }));
    const rows = Math.max(1, andares);
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < janelas; col++) {
        const janelaLargura = Math.min(0.46, largura * 0.27);
        const janelaAltura = Math.min(0.58, Math.max(0.32, (altura - 0.48) / rows * 0.58));
        const wx = -largura * 0.35 + col * largura * 0.70 / Math.max(1, janelas - 1);
        const wy = 0.40 + row * Math.max(0.38, (altura - 0.65) / rows);
        const zFrente = profundidade / 2;
        caixa(T, grupo, 'nicho-recuado-da-janela', [janelaLargura + 0.055, janelaAltura + 0.055, 0.025], [wx, wy, zFrente + 0.012], inset);
        const vidro = caixa(T, grupo, 'janela-da-fachada', [janelaLargura, janelaAltura, 0.018], [wx, wy, zFrente + 0.038], criarVidro(T));
        vidro.castShadow = false;
        vidro.receiveShadow = false;
        const larguraMoldura = 0.032;
        for (const side of [-1, 1]) {
          caixa(T, grupo, 'moldura-vertical-da-janela', [larguraMoldura, janelaAltura + 0.055, 0.04], [wx + side * (janelaLargura / 2 + larguraMoldura / 2), wy, zFrente + 0.049], frame);
          caixa(T, grupo, 'moldura-horizontal-da-janela', [janelaLargura + 0.055, larguraMoldura, 0.04], [wx, wy + side * (janelaAltura / 2 + larguraMoldura / 2), zFrente + 0.049], frame);
        }
      }
    }
    caixa(T, grupo, 'porta-de-entrada', [0.42, 0.72, 0.045], [largura * 0.27, 0.36, profundidade / 2 + 0.025], material(T, '#493c31', { roughness: 0.82, metalness: 0.05 }));
  }
  pai.add(grupo);
  return grupo;
}

function criarEntornoUrbano(T, pai, reflectionKey, { z = 3.6, alturas = [4.6, 4.1] } = {}) {
  const quadra = criarGrupo(T, 'quadras-vizinhas-de-contexto');
  quadra.userData.excludeFromFraming = true;
  quadra.userData.reflectionOnly = true;
  quadra.userData.reflectionProbeKey = reflectionKey;
  quadra.visible = false;
  const posicoes = [
    { x: -5.7, cor: '#66767a', altura: alturas[0] },
    { x: 5.7, cor: '#756f67', altura: alturas[1] },
  ];
  posicoes.forEach(({ x, cor, altura }, i) => {
    const building = criarEdificio(T, quadra, {
      x, z, largura: 2.6, profundidade: 1.8, altura, cor,
      andares: Math.max(4, Math.round(altura)), janelas: 3,
    });
    building.rotation.y = Math.PI;
    let index = i;
    building.traverse((obj) => {
      if (obj.name !== 'janela-da-fachada') return;
      const acesa = index++ % 7 === 0;
      obj.material.dispose();
      obj.material = new T.MeshBasicMaterial({
        color: acesa ? '#d8aa65' : '#526b73', toneMapped: false,
      });
    });
  });
  pai.add(quadra);
  return quadra;
}

function criarArvore(T, pai, x, z, escala = 1, tom = '#4f8553') {
  const tree = criarGrupo(T, 'arvore-do-cenario');
  tree.position.set(x, 0, z);
  cilindro(T, tree, 'tronco', 0.10 * escala, 0.14 * escala, 0.90 * escala, [0, 0.45 * escala, 0], material(T, '#775137', { roughness: 0.92 }), 10);
  for (let i = 0; i < 3; i++) {
    cone(T, tree, 'copa', 0.54 * escala - i * 0.10 * escala, 0.95 * escala, [0, (1.13 + i * 0.43) * escala, 0], material(T, i === 1 ? '#62935a' : tom, { roughness: 0.9 }), 9);
  }
  pai.add(tree);
  return tree;
}

function criarVeiculo(T, pai, cor = '#d8a74e') {
  const carro = criarGrupo(T, 'veiculo-do-cenario');
  const body = material(T, cor, { roughness: 0.58, metalness: 0.12 });
  const glass = criarVidro(T, '#70919a', { opacidade: 0.84, intensidadeAmbiente: 1.8, rugosidade: 0.09 });
  caixa(T, carro, 'carroceria', [1.30, 0.36, 0.62], [0, 0.35, 0], body);
  caixa(T, carro, 'cabine', [0.70, 0.34, 0.53], [-0.06, 0.67, 0], glass);
  const wheels = [];
  for (const x of [-0.43, 0.43]) for (const z of [-0.31, 0.31]) {
    const wheel = esfera(T, carro, 'roda', 0.17, [x, 0.17, z], material(T, '#263033', { roughness: 0.88 }), [1, 0.64, 1], 12);
    wheels.push(wheel);
  }
  caixa(T, carro, 'farol', [0.08, 0.10, 0.18], [0.64, 0.39, -0.18], material(T, '#f4d67a', { emissive: '#7b5a18', emissiveIntensity: 0.28 }));
  pai.add(carro);
  return { carro, wheels };
}

function criarPoste(T, pai, x, z, altura = 2.8, cor = '#526368') {
  const post = criarGrupo(T, 'poste-de-telecomunicacao');
  post.position.set(x, 0, z);
  const steel = material(T, cor, { metalness: 0.58, roughness: 0.42 });
  tuboEntre(T, post, 'mastro', [0, 0.12, 0], [0, altura, 0], 0.065, steel, 10);
  tuboEntre(T, post, 'travessa-superior', [-0.54, altura - 0.20, 0], [0.54, altura - 0.20, 0], 0.045, steel, 8);
  tuboEntre(T, post, 'travessa-inferior', [-0.36, altura - 0.56, 0], [0.36, altura - 0.56, 0], 0.035, steel, 8);
  const beaconMat = material(T, '#e46a4d', { emissive: '#8d261b', emissiveIntensity: 0.28, roughness: 0.3 });
  const beacon = esfera(T, post, 'baliza-do-poste', 0.10, [0, altura + 0.10, 0], beaconMat, [1, 0.72, 1], 12);
  pai.add(post);
  return { post, beacon, beaconMat };
}

function criarVelaDeMesa(T, pai, x, z, fase = 0) {
  const mesa = criarGrupo(T, 'mesa-de-praca-com-vela');
  mesa.position.set(x, 0, z);
  const madeira = material(T, '#71563d', { roughness: 0.82 });
  cilindro(T, mesa, 'tampo-da-mesa', 0.38, 0.38, 0.075, [0, 0.62, 0], madeira, 24);
  cilindro(T, mesa, 'pedestal-da-mesa', 0.075, 0.11, 0.55, [0, 0.31, 0], material(T, '#4b463c', { metalness: 0.16, roughness: 0.72 }), 12);
  const vela = criarGrupo(T, 'vela-de-cera');
  vela.position.set(0, 0.66, 0);
  cilindro(T, vela, 'corpo-da-vela', 0.075, 0.082, 0.22, [0, 0.11, 0], material(T, '#f0dfbb', { roughness: 0.84 }), 14);
  cilindro(T, vela, 'pavio-da-vela', 0.009, 0.009, 0.045, [0, 0.242, 0], material(T, '#40352a', { roughness: 0.95 }), 8);
  const flameMat = material(T, '#ffd27e', {
    emissive: '#ff8b27', emissiveIntensity: 2.0, roughness: 0.2, toneMapped: false,
  });
  const flame = esfera(T, vela, 'chama-da-vela', 0.07, [0, 0.31, 0], flameMat, [0.72, 1.38, 0.72], 14);
  const glow = esfera(T, vela, 'halo-da-chama', 0.12, [0, 0.31, 0], new T.MeshBasicMaterial({
    color: '#ffad52', transparent: true, opacity: 0.16, depthWrite: false, toneMapped: false,
  }), [0.82, 1.18, 0.82], 12);
  glow.castShadow = false;
  const light = luzPontual(T, vela, 'luz-quente-da-vela', {
    cor: '#ffb45e', intensidade: 20, distancia: 4.2, decaimento: 2, posicao: [0, 0.34, 0],
  });
  mesa.add(vela);
  pai.add(mesa);
  return {
    mesa, vela, light, flame, glow, fase,
    animar(t) {
      const flicker = 0.88 + 0.075 * Math.sin(t * 12.2 + fase) + 0.045 * Math.sin(t * 21.7 + fase * 1.7);
      light.intensity = 20 * flicker;
      flame.scale.x = 0.72 * (0.94 + 0.08 * Math.sin(t * 9.1 + fase));
      flame.scale.y = 1.38 * (0.94 + 0.10 * Math.sin(t * 13.3 + fase * 1.2));
      flame.material.emissiveIntensity = 1.55 + 0.55 * (0.5 + 0.5 * Math.sin(t * 17.4 + fase));
      glow.material.opacity = 0.11 + 0.08 * (0.5 + 0.5 * Math.sin(t * 8.0 + fase));
    },
  };
}

function criarLuminariaPraca(T, pai, x, z, fase = 0) {
  const altura = 2.85;
  const grupo = criarGrupo(T, 'luminaria-da-praca');
  grupo.position.set(x, 0, z);
  const metal = material(T, '#3c4b50', { metalness: 0.62, roughness: 0.35 });
  cilindro(T, grupo, 'poste-da-luminaria', 0.055, 0.075, altura, [0, altura / 2, 0], metal, 14);
  tuboEntre(T, grupo, 'braco-da-luminaria', [0, altura - 0.15, 0], [0, altura - 0.15, 0.42], 0.038, metal, 8);
  const vidro = material(T, '#ffd58b', {
    emissive: '#ff9b3c', emissiveIntensity: 1.2, roughness: 0.24, toneMapped: false,
  });
  const lamp = esfera(T, grupo, 'globo-da-luminaria', 0.15, [0, altura - 0.22, 0.42], vidro, [1.25, 0.78, 1], 14);
  const light = luzPontual(T, grupo, 'luz-urbana-quente', {
    cor: '#ffd09a', intensidade: 15, distancia: 6.0, decaimento: 2,
    posicao: [0, altura - 0.22, 0.42],
  });
  pai.add(grupo);
  return {
    grupo, lamp, light, fase,
    animar(t) {
      light.intensity = 14.5 + 0.5 * Math.sin(t * 2.0 + fase);
    },
  };
}

function criarRotaDePacotes(T, pai, pontos, total = 5, cor = '#70e5e4') {
  const curve = new T.CatmullRomCurve3(pontos.map((p) => new T.Vector3(...p)));
  const glow = material(T, cor, { emissive: cor, emissiveIntensity: 0.55, roughness: 0.25 });
  const nodes = [];
  for (let i = 0; i < total; i++) nodes.push(esfera(T, pai, 'pacote-de-dados', 0.075, curve.getPoint(i / total).toArray(), glow, [1, 1, 1], 10));
  return (t) => nodes.forEach((node, i) => node.position.copy(curve.getPoint((i / total + t * 0.075) % 1)));
}

function criarBolhas(T, pai, quantidade, bounds, cor = '#a2e9e8') {
  const bubbleMat = material(T, cor, { transparent: true, opacity: 0.62, emissive: '#1c6c73', emissiveIntensity: 0.22, roughness: 0.22 });
  const bubbles = [];
  for (let i = 0; i < quantidade; i++) {
    const x = bounds.minX + ((i * 37) % quantidade) / Math.max(1, quantidade - 1) * (bounds.maxX - bounds.minX);
    const z = bounds.minZ + ((i * 19) % quantidade) / Math.max(1, quantidade - 1) * (bounds.maxZ - bounds.minZ);
    const y0 = bounds.minY + (i % 4) * 0.12;
    bubbles.push({ mesh: esfera(T, pai, 'bolha-de-aeracao', 0.045 + (i % 3) * 0.014, [x, y0, z], bubbleMat, [1, 1.2, 1], 10), y0, phase: i / quantidade });
  }
  return (t) => bubbles.forEach(({ mesh, y0, phase }) => {
    const f = (t * 0.24 + phase) % 1;
    mesh.position.y = y0 + f * bounds.altura;
    mesh.visible = f < 0.93;
  });
}

function criarPredioDeServidores(T, pai, x, z, { racks = 4, altura = 2.8 } = {}) {
  const building = criarGrupo(T, 'modulo-de-servidores');
  building.position.set(x, 0, z);
  caixa(T, building, 'piso-elevado', [3.7, 0.18, 2.6], [0, 0.09, 0], material(T, '#45545a', { roughness: 0.72 }));
  const leds = [];
  const fans = [];
  for (let i = 0; i < racks; i++) {
    const xRack = -1.42 + i * 2.84 / Math.max(1, racks - 1);
    const rack = criarGrupo(T, 'rack-de-servidor');
    caixa(T, rack, 'gabinete', [0.58, altura, 0.72], [xRack, altura / 2 + 0.18, -0.18], material(T, '#303c42', { metalness: 0.28, roughness: 0.55 }));
    for (let row = 0; row < 5; row++) {
      caixa(T, rack, 'gaveta-de-servidor', [0.48, 0.23, 0.035], [xRack, 0.42 + row * 0.43, 0.205], material(T, row % 2 ? '#46575d' : '#52646a', { metalness: 0.22, roughness: 0.5 }));
      const ledMat = material(T, row % 2 ? '#62d593' : '#dfbd5d', { emissive: row % 2 ? '#1a7146' : '#755317', emissiveIntensity: 0.55, roughness: 0.28 });
      leds.push(esfera(T, rack, 'led-do-servidor', 0.035, [xRack + 0.18, 0.42 + row * 0.43, 0.238], ledMat, [1, 1, 0.55], 8));
    }
    const fanFrame = toro(T, rack, 'aro-da-ventoinha', 0.13, 0.025, [xRack - 0.17, 0.55, 0.24], material(T, '#9faeaa', { metalness: 0.5, roughness: 0.4 }), [0, 0, 0], 16);
    const blades = criarGrupo(T, 'rotor-da-ventoinha');
    for (let j = 0; j < 4; j++) caixa(T, blades, 'pa-da-ventoinha', [0.035, 0.16, 0.018], [xRack - 0.17, 0.55, 0.255], material(T, '#83b5b8', { metalness: 0.3, roughness: 0.42 }), [0, 0, j * Math.PI / 2]);
    rack.add(blades);
    fans.push(blades);
    building.add(rack);
  }
  pai.add(building);
  return {
    building, leds, fans,
    animar(t) {
      leds.forEach((led, i) => { led.material.emissiveIntensity = 0.22 + 0.68 * (0.5 + 0.5 * Math.sin(t * 3.2 + i * 0.7)); });
      fans.forEach((fan, i) => { fan.rotation.z = t * (4 + i * 0.22); });
    },
  };
}

// 01 — canteiro de obra com estrutura, grua e veículo de serviço.
export function criarCenarioCanteiro(T) {
  const raiz = criarBase(T, 'cenario-imersivo-canteiro-de-obras', '#8b6a4c');
  const concrete = material(T, '#aeb2a9', { roughness: 0.88 });
  const steel = material(T, '#53686b', { metalness: 0.62, roughness: 0.38 });
  const frame = criarGrupo(T, 'estrutura-em-construcao');
  for (const x of [-1.30, -0.20]) for (const z of [-1.7, 0.2]) {
    tuboEntre(T, frame, 'pilar-de-concreto', [x, 0.05, z], [x, 4.2, z], 0.11, concrete, 12);
  }
  for (const y of [1.35, 2.75, 4.15]) {
    caixa(T, frame, 'laje-inacabada', [2.3, 0.15, 2.25], [-0.75, y, -0.75], concrete);
    for (const z of [-1.7, 0.2]) tuboEntre(T, frame, 'viga-transversal', [-1.30, y + 0.04, z], [-0.20, y + 0.04, z], 0.07, steel, 8);
  }
  raiz.add(frame);
  const crane = criarGrupo(T, 'grua-torre');
  caixa(T, crane, 'mastro-da-grua', [0.28, 4.7, 0.28], [2.45, 2.42, -1.05], steel);
  for (let y = 0.45; y < 4.6; y += 0.48) caixa(T, crane, 'degrau-da-grua', [0.42, 0.035, 0.06], [2.45, y, -0.87], material(T, '#c2ae74', { roughness: 0.7 }));
  const boom = criarGrupo(T, 'lanca-giratoria');
  boom.position.set(2.45, 4.68, -1.05);
  caixa(T, boom, 'lanca-horizontal', [4.3, 0.15, 0.16], [0.95, 0, 0], material(T, '#d6a942', { roughness: 0.58, metalness: 0.18 }));
  caixa(T, boom, 'contrapeso', [0.72, 0.38, 0.5], [-1.35, -0.12, 0], concrete);
  tuboEntre(T, boom, 'tirante-superior', [-1.35, 0.12, 0], [1.72, 0.12, 0], 0.035, steel, 8);
  tuboEntre(T, boom, 'cabo-de-içamento', [2.55, -0.05, 0], [2.55, -2.0, 0], 0.024, steel, 8);
  const hook = criarGrupo(T, 'gancho-da-grua');
  hook.position.set(2.55, -2.05, 0);
  toro(T, hook, 'olhal-do-gancho', 0.12, 0.025, [0, 0, 0], material(T, '#cf9f37', { metalness: 0.55 }), [Math.PI / 2, 0, 0], 14);
  tuboEntre(T, hook, 'gancho', [0, 0, 0], [0, -0.20, 0], 0.035, steel, 8);
  boom.add(hook);
  crane.add(boom);
  raiz.add(crane);
  const truck = criarVeiculo(T, raiz, '#d77a48');
  truck.carro.position.set(-3.25, 0.02, 2.42);
  const mixer = cilindro(T, truck.carro, 'betoneira', 0.42, 0.42, 0.88, [0, 0.72, -0.05], material(T, '#d7d4c7', { roughness: 0.62 }), 18);
  mixer.rotation.z = Math.PI / 2;
  const lights = [
    esfera(T, raiz, 'baliza-de-obra', 0.11, [-3.7, 1.85, -2.85], material(T, '#e76b4e', { emissive: '#8a2b1e', emissiveIntensity: 0.6 }), [1, 1, 1], 12),
    esfera(T, raiz, 'baliza-de-obra', 0.11, [3.85, 1.85, 2.9], material(T, '#e6c051', { emissive: '#83611b', emissiveIntensity: 0.5 }), [1, 1, 1], 12),
  ];
  const workers = [];
  for (const [x, z] of [[-2.25, 1.55], [0.05, 1.5]]) {
    const worker = criarGrupo(T, 'silhueta-de-operario');
    cilindro(T, worker, 'corpo', 0.13, 0.15, 0.58, [0, 0.46, 0], material(T, '#426c72', { roughness: 0.82 }), 10);
    esfera(T, worker, 'capacete', 0.15, [0, 0.88, 0], material(T, '#efc352', { roughness: 0.6 }), [1.15, 0.72, 1], 12);
    worker.position.set(x, 0, z);
    raiz.add(worker);
    workers.push(worker);
  }
  return finalizarCenario(raiz, [
    (t) => { boom.rotation.y = Math.sin(t * 0.25) * 0.28; hook.position.y = -2.0 + Math.sin(t * 1.1) * 0.48; },
    (t) => { truck.wheels.forEach((wheel) => { wheel.rotation.x = t * 2.6; }); workers.forEach((worker, i) => { worker.rotation.y = Math.sin(t * 0.7 + i) * 0.18; }); },
    (t) => lights.forEach((light, i) => { light.material.emissiveIntensity = 0.2 + 0.7 * (0.5 + 0.5 * Math.sin(t * 3 + i)); }),
  ]);
}

// 02 — ponte estaiada sobre um rio com tráfego e correnteza.
export function criarCenarioPonte(T) {
  const raiz = criarBase(T, 'cenario-imersivo-ponte-estaiada', '#6e7560');
  const water = criarAgua(T, raiz, 'rio-sob-a-ponte', 9.6, 6.5, [0, 0.045, 0], '#279eb8', 0.8);
  for (const x of [-4.55, 4.55]) caixa(T, raiz, 'margem-gramada', [0.75, 0.22, 8], [x, 0.11, 0], material(T, '#6a8a53', { roughness: 0.95 }));
  caixa(T, raiz, 'tabuleiro-da-ponte', [9.2, 0.32, 1.55], [0, 1.28, 0], material(T, '#747b78', { roughness: 0.84 }));
  for (const z of [-0.64, 0.64]) caixa(T, raiz, 'guarda-corpo-da-ponte', [9.15, 0.20, 0.07], [0, 1.56, z], material(T, '#d1d4ca', { metalness: 0.36, roughness: 0.52 }));
  for (let x = -4.2; x < 4.3; x += 0.75) caixa(T, raiz, 'faixa-da-pista', [0.40, 0.018, 0.055], [x, 1.45, 0], material(T, '#f2d274', { emissive: '#4e411e', emissiveIntensity: 0.08 }));
  const towers = [];
  for (const x of [-1.75, 1.75]) {
    for (const z of [-0.42, 0.42]) tuboEntre(T, raiz, 'pilone-da-ponte', [x, 1.38, z], [x, 4.52, z], 0.13, material(T, '#d6d0bc', { roughness: 0.78 }), 12);
    caixa(T, raiz, 'travessa-do-pilone', [0.28, 0.18, 1.0], [x, 4.18, 0], material(T, '#c6c6b9', { roughness: 0.78 }));
    towers.push(x);
    for (const anchor of [-3.9, -3.0, -2.5, -1.0, 1.0, 2.5, 3.0, 3.9]) {
      if (Math.abs(anchor - x) < 0.4) continue;
      for (const z of [-0.42, 0.42]) tuboEntre(T, raiz, 'estai-da-ponte', [anchor, 1.45, z], [x, 4.45, z], 0.022, material(T, '#cbd0c7', { metalness: 0.5, roughness: 0.4 }), 6);
    }
  }
  const cars = [criarVeiculo(T, raiz, '#d9b44c'), criarVeiculo(T, raiz, '#bd6751')];
  cars[0].carro.position.set(-3.2, 1.48, -0.31);
  cars[1].carro.position.set(2.5, 1.48, 0.30);
  return finalizarCenario(raiz, [water.animar, (t) => {
    cars[0].carro.position.x = -3.95 + ((t * 0.55) % 7.9);
    cars[1].carro.position.x = 3.95 - ((t * 0.42) % 7.9);
    cars.forEach(({ wheels }) => wheels.forEach((wheel) => { wheel.rotation.x = t * 2.8; }));
  }]);
}

// 03 — túnel rodoviário em corte com iluminação e veículo em passagem.
export function criarCenarioTunel(T) {
  const raiz = criarBase(T, 'cenario-imersivo-tunel-rodoviario', '#75624d');
  caixa(T, raiz, 'camada-de-rocha-frontal', [9.8, 0.55, 0.7], [0, 0.25, -3.55], material(T, '#745741', { roughness: 0.98 }));
  const hill = material(T, '#78644c', { roughness: 0.94 });
  esfera(T, raiz, 'maciço-rochoso-esquerdo', 1, [-2.15, 1.85, -1.55], hill, [2.55, 2.05, 2.9], 18);
  esfera(T, raiz, 'maciço-rochoso-direito', 1, [2.2, 1.8, -1.65], material(T, '#816a50', { roughness: 0.94 }), [2.65, 2.0, 2.8], 18);
  caixa(T, raiz, 'estrada-de-acesso', [3.25, 0.15, 8.0], [0, 0.10, 0], material(T, '#3c4647', { roughness: 0.88 }));
  for (const x of [-1.2, 1.2]) tuboEntre(T, raiz, 'linha-da-pista', [x, 0.19, 3.5], [x, 0.19, -3.1], 0.025, material(T, '#e9d681', { emissive: '#6a5820', emissiveIntensity: 0.16 }), 8);
  const bore = cilindro(T, raiz, 'parede-interna-do-tunel', 1.32, 1.32, 3.9, [0, 1.34, -0.3], material(T, '#26363a', { roughness: 0.9 }), 36, true);
  bore.rotation.x = Math.PI / 2;
  toro(T, raiz, 'portal-do-tunel', 1.34, 0.15, [0, 1.34, 1.67], material(T, '#b3aa91', { roughness: 0.84 }), [0, 0, 0], 36);
  for (let i = 0; i < 5; i++) {
    const z = 1.22 - i * 0.65;
    const lampMat = material(T, '#f2d98b', { emissive: '#9b7421', emissiveIntensity: 0.42, roughness: 0.35 });
    esfera(T, raiz, 'luminaria-do-tunel', 0.085, [0, 2.35, z], lampMat, [1.3, 0.7, 1], 10);
  }
  const car = criarVeiculo(T, raiz, '#df754b');
  car.carro.position.set(0, 0.13, 2.85);
  const trees = [criarArvore(T, raiz, -3.9, -1.9, 0.78), criarArvore(T, raiz, 3.8, -2.4, 0.85)];
  return finalizarCenario(raiz, [(t) => {
    car.carro.position.z = 2.85 - ((t * 0.82) % 6.4);
    car.wheels.forEach((wheel) => { wheel.rotation.x = t * 3; });
    trees.forEach((tree, i) => { tree.rotation.z = Math.sin(t * 0.55 + i) * 0.025; });
  }]);
}

// 04 — estação de metrô subterrânea em seção, com trem atravessando a plataforma.
export function criarCenarioMetro(T) {
  const raiz = criarBase(T, 'cenario-imersivo-estacao-de-metro', '#505957');
  caixa(T, raiz, 'parede-traseira-da-estacao', [9.2, 3.9, 0.22], [0, 1.95, -3.35], material(T, '#626d6d', { roughness: 0.88 }));
  caixa(T, raiz, 'plataforma-esquerda', [9.1, 0.28, 0.95], [0, 1.15, -1.25], material(T, '#aaa696', { roughness: 0.86 }));
  caixa(T, raiz, 'plataforma-direita', [9.1, 0.28, 0.95], [0, 1.15, 1.70], material(T, '#aaa696', { roughness: 0.86 }));
  for (const z of [-0.45, 0.45]) tuboEntre(T, raiz, 'trilho-do-metro', [-4.4, 0.58, z], [4.4, 0.58, z], 0.055, material(T, '#56686b', { metalness: 0.74, roughness: 0.32 }), 10);
  for (const x of [-3.6, -2.0, 2.0, 3.6]) {
    caixa(T, raiz, 'coluna-da-estacao', [0.22, 2.9, 0.22], [x, 1.68, 0], material(T, '#c7c3b5', { roughness: 0.78 }));
    caixa(T, raiz, 'luminaria-linear', [0.48, 0.08, 0.18], [x, 3.13, 0], material(T, '#e6d98e', { emissive: '#78662a', emissiveIntensity: 0.28 }));
  }
  for (let i = 0; i < 3; i++) {
    caixa(T, raiz, 'mapa-de-linhas-da-estacao', [1.15, 0.46, 0.05], [-2.55 + i * 2.55, 2.62, -3.20], material(T, '#253a40', { roughness: 0.48 }));
    tuboCurvo(T, raiz, 'linha-no-mapa-da-estacao', [[-2.98 + i * 2.55, 2.58, -3.16], [-2.72 + i * 2.55, 2.74, -3.16], [-2.35 + i * 2.55, 2.55, -3.16]], 0.025, material(T, ['#58c7bb', '#e8b754', '#d7745e'][i], { emissive: ['#1a6a61', '#725016', '#752d22'][i], emissiveIntensity: 0.32 }), 18);
  }
  const train = criarGrupo(T, 'composicao-de-metro');
  caixa(T, train, 'carro-do-metro', [2.25, 1.20, 0.82], [0, 1.13, 0], material(T, '#d5d9d0', { roughness: 0.55, metalness: 0.18 }));
  caixa(T, train, 'faixa-azul-do-trem', [2.28, 0.24, 0.85], [0, 0.88, 0], material(T, '#397e94', { roughness: 0.5 }));
  for (const x of [-0.72, 0, 0.72]) caixa(T, train, 'janela-do-trem', [0.48, 0.42, 0.035], [x, 1.34, 0.43], material(T, '#548a99', { transparent: true, opacity: 0.76, roughness: 0.22 }));
  for (const x of [-0.62, 0.62]) toro(T, train, 'roda-do-trem', 0.20, 0.045, [x, 0.52, 0.39], material(T, '#344144', { metalness: 0.58 }), [Math.PI / 2, 0, 0], 16);
  raiz.add(train);
  const signs = [];
  for (const x of [-3.8, 3.8]) signs.push(esfera(T, raiz, 'painel-de-estacao', 0.12, [x, 2.55, 1.7], material(T, '#65d3c6', { emissive: '#1b766e', emissiveIntensity: 0.38 }), [1.6, 0.55, 0.24], 12));
  return finalizarCenario(raiz, [(t) => {
    train.position.x = -2.9 + ((t * 0.52) % 5.8);
    train.rotation.y = Math.sin(t * 0.45) * 0.018;
    signs.forEach((sign, i) => { sign.material.emissiveIntensity = 0.20 + 0.35 * (0.5 + 0.5 * Math.sin(t * 2.5 + i)); });
  }]);
}

// 05 — escavação de fundação com contenção e braço hidráulico.
export function criarCenarioEscavacao(T) {
  const raiz = criarBase(T, 'cenario-imersivo-escavacao-de-fundacao', '#956443');
  for (let i = 0; i < 4; i++) {
    caixa(T, raiz, 'estrato-exposto', [9.6, 0.48, 0.52], [0, -0.02 + i * 0.48, -3.62], material(T, ['#8c6041', '#b6774c', '#d39c5d', '#795846'][i], { roughness: 0.96 }));
  }
  caixa(T, raiz, 'fundo-da-escavacao', [4.0, 0.22, 3.25], [-0.2, 0.08, -0.25], material(T, '#76563d', { roughness: 0.98 }));
  for (const x of [-2.25, 1.85]) caixa(T, raiz, 'parede-de-contencao', [0.22, 2.55, 3.55], [x, 1.25, -0.2], material(T, '#8c6b4c', { roughness: 0.92 }));
  for (let i = 0; i < 8; i++) {
    const z = -1.75 + i * 0.45;
    caixa(T, raiz, 'prancha-de-escoramento', [0.16, 2.35, 0.34], [-2.08, 1.18, z], material(T, '#976442', { roughness: 0.9 }));
  }
  const steel = material(T, '#566a6b', { metalness: 0.56, roughness: 0.42 });
  for (const y of [0.7, 1.45, 2.2]) tuboEntre(T, raiz, 'escora-metalica', [-2.0, y, -0.15], [1.65, y, -0.15], 0.085, steel, 10);
  const excavator = criarGrupo(T, 'escavadeira');
  caixa(T, excavator, 'esteira', [1.7, 0.24, 0.65], [0, 0.20, 0], material(T, '#293638', { roughness: 0.86 }));
  caixa(T, excavator, 'plataforma-giratoria', [1.15, 0.48, 0.82], [0, 0.58, 0], material(T, '#d6a840', { roughness: 0.65 }));
  caixa(T, excavator, 'cabine-de-vidro', [0.48, 0.60, 0.55], [-0.25, 1.08, 0], material(T, '#5d8891', { transparent: true, opacity: 0.68, roughness: 0.22 }));
  const arm = criarGrupo(T, 'braco-articulado-da-escavadeira');
  arm.position.set(0.24, 1.12, 0);
  tuboEntre(T, arm, 'lanca', [0, 0, 0], [0.75, 1.10, 0], 0.13, material(T, '#d9ad3e', { roughness: 0.62 }), 10);
  tuboEntre(T, arm, 'braco-secundario', [0.75, 1.10, 0], [1.55, 0.43, 0], 0.10, material(T, '#c99234', { roughness: 0.64 }), 10);
  tuboEntre(T, arm, 'cilindro-hidraulico', [0.25, 0.25, 0.1], [1.03, 0.88, 0.1], 0.045, material(T, '#52656a', { metalness: 0.6 }), 8);
  caixa(T, arm, 'concha', [0.42, 0.22, 0.40], [1.62, 0.28, 0], material(T, '#59696a', { metalness: 0.5, roughness: 0.55 }), [0, 0, -0.25]);
  excavator.add(arm);
  excavator.position.set(2.75, 0.12, 1.60);
  raiz.add(excavator);
  const dust = [];
  const dustMat = material(T, '#d8b475', { transparent: true, opacity: 0.42, emissive: '#624b28', emissiveIntensity: 0.14 });
  for (let i = 0; i < 5; i++) dust.push(esfera(T, raiz, 'poeira-da-escavacao', 0.11 + (i % 2) * 0.05, [2.3 + i * 0.16, 1.3 + (i % 3) * 0.22, 1.55], dustMat, [1.5, 0.8, 0.8], 10));
  return finalizarCenario(raiz, [(t) => {
    arm.rotation.z = -0.13 + Math.sin(t * 0.68) * 0.20;
    excavator.rotation.y = Math.sin(t * 0.22) * 0.10;
    dust.forEach((p, i) => { p.position.y = 1.0 + ((t * 0.16 + i * 0.18) % 1.0); p.material.opacity = 0.16 + 0.35 * (0.5 + 0.5 * Math.sin(t + i)); });
  }]);
}

// 06 — rua residencial em obra, com valas, tubulações e casas existentes.
export function criarCenarioBairroObras(T) {
  const raiz = criarBase(T, 'cenario-imersivo-bairro-em-obras', '#648257');
  caixa(T, raiz, 'rua-em-recapeamento', [10, 0.18, 2.0], [0, 0.07, 0.5], material(T, '#3d4949', { roughness: 0.92 }));
  for (const x of [-3.9, -1.25, 1.35, 3.9]) {
    criarEdificio(T, raiz, { x, z: -2.55, largura: 1.7, profundidade: 1.45, altura: 1.95 + (x > 0 ? 0.35 : 0), cor: x < 0 ? '#d9bd91' : '#c7c3ad', andares: 2, janelas: 2 });
  }
  caixa(T, raiz, 'vala-de-servicos', [6.7, 0.38, 0.82], [0, 0.12, 2.53], material(T, '#815a3e', { roughness: 0.95 }));
  for (const x of [-2.8, 2.8]) caixa(T, raiz, 'barreira-de-obra', [0.18, 0.85, 0.12], [x, 0.52, 2.08], material(T, '#e3b94e', { roughness: 0.72 }));
  const bluePipe = material(T, '#39798a', { metalness: 0.28, roughness: 0.44 });
  tuboCurvo(T, raiz, 'rede-de-agua-em-implantacao', [[-3.3, 0.42, 2.45], [-1.8, 0.48, 2.45], [0.6, 0.4, 2.45], [3.3, 0.48, 2.45]], 0.11, bluePipe, 32);
  for (const x of [-2.3, 0.3, 2.45]) tuboEntre(T, raiz, 'ramal-residencial', [x, 0.45, 2.4], [x, 0.45, 1.3], 0.055, bluePipe, 10);
  const truck = criarVeiculo(T, raiz, '#d89d3e');
  truck.carro.position.set(-3.2, 0.06, 0.55);
  const poles = [criarPoste(T, raiz, -4.4, 0.75, 2.8), criarPoste(T, raiz, 4.4, 0.75, 2.8)];
  const packets = criarRotaDePacotes(T, raiz, [[-4.4, 2.6, 0.75], [-2.2, 2.9, 0.75], [0, 2.6, 0.75], [2.2, 2.9, 0.75], [4.4, 2.6, 0.75]], 5, '#eacb70');
  return finalizarCenario(raiz, [(t) => {
    truck.carro.position.x = -3.9 + ((t * 0.38) % 7.8);
    truck.wheels.forEach((w) => { w.rotation.x = t * 2.2; });
    packets(t);
    poles.forEach(({ beacon, beaconMat }, i) => { beaconMat.emissiveIntensity = 0.15 + 0.45 * (0.5 + 0.5 * Math.sin(t * 2.7 + i)); beacon.scale.setScalar(0.9 + 0.12 * Math.sin(t * 2.7 + i)); });
  }]);
}

// 07 — pedreira em bancadas com britador, correia e fragmentos em transporte.
export function criarCenarioPedreira(T) {
  const raiz = criarBase(T, 'cenario-imersivo-pedreira', '#796550');
  const rockColors = ['#746d60', '#9a866b', '#b29873'];
  for (let i = 0; i < 4; i++) {
    caixa(T, raiz, `bancada-de-rocha-${i + 1}`, [5.6 - i * 0.62, 0.58, 3.8 - i * 0.55], [-1.8 + i * 0.28, 0.29 + i * 0.58, -1.2], material(T, rockColors[i % rockColors.length], { roughness: 0.97 }));
    for (let j = 0; j < 3; j++) esfera(T, raiz, 'bloco-de-minerio', 0.18 + 0.05 * (j % 2), [-3.7 + j * 0.42 + i * 0.22, 0.42 + i * 0.58, 1.15 + j * 0.30], material(T, '#62584a', { roughness: 0.96 }), [1.5, 0.72, 1], 10);
  }
  const crusher = criarGrupo(T, 'britador-de-mandibulas');
  caixa(T, crusher, 'chassi', [1.55, 1.58, 1.55], [0, 0.85, 0], material(T, '#c17d38', { roughness: 0.7 }));
  caixa(T, crusher, 'abertura-do-britador', [1.12, 0.76, 0.12], [0, 1.05, 0.81], material(T, '#273234', { roughness: 0.9 }));
  for (let i = 0; i < 4; i++) caixa(T, crusher, 'dente-do-britador', [0.12, 0.58, 0.10], [-0.38 + i * 0.25, 1.05, 0.9], material(T, '#bbc0b8', { metalness: 0.52, roughness: 0.48 }));
  crusher.position.set(2.4, 0, -0.6);
  raiz.add(crusher);
  const belt = criarGrupo(T, 'correia-transportadora');
  caixa(T, belt, 'tapete-da-correia', [3.7, 0.12, 0.64], [0, 0.9, 0], material(T, '#343d3d', { roughness: 0.86 }), [0, 0, -0.20]);
  for (let i = 0; i < 5; i++) tuboEntre(T, belt, 'rolete-da-correia', [-1.55 + i * 0.75, 0.45 + i * 0.10, -0.3], [-1.55 + i * 0.75, 0.45 + i * 0.10, 0.3], 0.07, material(T, '#59686a', { metalness: 0.55 }), 8);
  belt.position.set(-0.25, 0, 1.2);
  raiz.add(belt);
  const rocks = [];
  for (let i = 0; i < 5; i++) rocks.push(esfera(T, belt, 'pedra-na-correia', 0.13 + (i % 2) * 0.04, [-1.4 + i * 0.55, 1.05, 0], material(T, '#c5a77b', { roughness: 0.92 }), [1.5, 0.8, 1], 10));
  const beacon = esfera(T, crusher, 'luz-do-britador', 0.09, [0.58, 1.55, 0.86], material(T, '#e7c65a', { emissive: '#765a16', emissiveIntensity: 0.38 }), [1, 1, 0.55], 10);
  return finalizarCenario(raiz, [(t) => {
    rocks.forEach((rock, i) => { rock.position.x = -1.4 + ((t * 0.42 + i * 0.18) % 3.0); rock.rotation.y = t * 0.8 + i; });
    beacon.material.emissiveIntensity = 0.18 + 0.42 * (0.5 + 0.5 * Math.sin(t * 2.3));
  }]);
}

// 08 — barragem hidrelétrica, reservatório, vertedouro e casa de força.
export function criarCenarioBarragem(T) {
  const raiz = criarBase(T, 'cenario-imersivo-barragem-hidreletrica', '#707a68');
  const upstream = criarAgua(T, raiz, 'reservatorio-da-barragem', 8.8, 3.1, [0, 0.10, -2.05], '#287f9f', 0.82);
  const downstream = criarAgua(T, raiz, 'rio-a-jusante', 8.8, 2.2, [0, 0.06, 2.45], '#3aaac1', 0.75);
  for (let i = 0; i < 8; i++) caixa(T, raiz, 'bloco-da-barragem', [1.22, 3.2, 0.74], [-4.25 + i * 1.22, 1.58, -0.26], material(T, '#a9aaa0', { roughness: 0.88 }));
  for (const x of [-2.4, 0, 2.4]) {
    caixa(T, raiz, 'garganta-do-vertedouro', [0.62, 1.9, 0.50], [x, 2.1, 0.26], material(T, '#3c4a4c', { roughness: 0.86 }));
    const fallMat = material(T, '#55d0dc', { transparent: true, opacity: 0.60, side: T.DoubleSide, depthWrite: false, emissive: '#155568', emissiveIntensity: 0.18 });
    const fall = new T.Mesh(new T.PlaneGeometry(0.48, 1.55), fallMat);
    fall.name = 'cortina-do-vertedouro'; fall.position.set(x, 1.42, 0.48); raiz.add(fall);
    for (let j = 0; j < 3; j++) esfera(T, raiz, 'espuma-do-vertedouro', 0.12, [x - 0.16 + j * 0.16, 0.30, 0.82], material(T, '#cff3ec', { transparent: true, opacity: 0.68, emissive: '#417f84', emissiveIntensity: 0.12 }), [1.5, 0.55, 1], 10);
  }
  const powerhouse = criarGrupo(T, 'casa-de-forca');
  caixa(T, powerhouse, 'edificio-da-casa-de-forca', [3.2, 1.45, 1.45], [0, 0.82, 1.05], material(T, '#d2c8ad', { roughness: 0.85 }));
  for (const x of [-0.9, 0, 0.9]) {
    const wheel = toro(T, powerhouse, 'volante-da-turbina', 0.34, 0.09, [x, 0.82, 1.82], material(T, '#476b73', { metalness: 0.60, roughness: 0.36 }), [0, 0, 0], 20);
    wheel.userData.rotor = true;
  }
  raiz.add(powerhouse);
  return finalizarCenario(raiz, [upstream.animar, downstream.animar, (t) => {
    powerhouse.children.filter((o) => o.userData.rotor).forEach((rotor, i) => { rotor.rotation.z = t * (1.8 + i * 0.25); });
  }]);
}

// 09 — estação de tratamento de água com floculação, filtros e clarificadores.
export function criarCenarioTratamentoAgua(T) {
  const raiz = criarBase(T, 'cenario-imersivo-estacao-tratamento-agua', '#68786a');
  const concrete = material(T, '#b9b7a9', { roughness: 0.9 });
  const water = criarAgua(T, raiz, 'agua-em-tratamento', 8.0, 4.7, [0, 0.08, 0.2], '#419fb0', 0.64);
  for (const x of [-3.15, 0, 3.15]) {
    const tank = cilindro(T, raiz, 'tanque-circular-de-tratamento', 1.05, 1.05, 0.72, [x, 0.40, -0.55], concrete, 32);
    tank.rotation.x = 0;
    cilindro(T, raiz, 'lamina-dagua-do-tanque', 0.91, 0.91, 0.05, [x, 0.79, -0.55], material(T, '#65c5d1', { transparent: true, opacity: 0.68, side: T.DoubleSide, depthWrite: false, emissive: '#174d58', emissiveIntensity: 0.15 }), 32);
    toro(T, raiz, 'passarela-circular', 0.82, 0.045, [x, 0.83, -0.55], material(T, '#d2d0c1', { metalness: 0.34 }), [Math.PI / 2, 0, 0], 32);
    tuboEntre(T, raiz, 'eixo-do-misturador', [x, 0.82, -0.55], [x, 1.50, -0.55], 0.045, material(T, '#5e6a68', { metalness: 0.58 }), 8);
  }
  const pipes = material(T, '#3e7e89', { metalness: 0.28, roughness: 0.43 });
  tuboCurvo(T, raiz, 'coletor-de-entrada', [[-4.6, 0.65, 2.75], [-3.15, 0.65, 2.75], [-3.15, 0.78, 0.52], [0, 0.78, 0.52], [3.15, 0.78, 0.52], [4.6, 0.65, 2.75]], 0.09, pipes, 60);
  for (let i = 0; i < 5; i++) {
    caixa(T, raiz, 'filtro-retangular', [0.72, 0.62, 1.10], [-3.0 + i * 1.5, 0.32, 2.9], material(T, ['#b5a77f', '#8eaa94', '#7aa9b0'][i % 3], { roughness: 0.9 }));
  }
  const mixerArms = [];
  for (const x of [-3.15, 0, 3.15]) {
    const arm = criarGrupo(T, 'braco-do-clarificador'); arm.position.set(x, 0.88, -0.55);
    tuboEntre(T, arm, 'braco-raspador', [-0.72, 0, 0], [0.72, 0, 0], 0.045, material(T, '#d3d2c4', { metalness: 0.4 }), 8);
    mixerArms.push(arm); raiz.add(arm);
  }
  const bubbles = criarBolhas(T, raiz, 12, { minX: -3.0, maxX: 3.0, minY: 0.22, minZ: 1.8, maxZ: 3.2, altura: 0.60 }, '#b0edf0');
  return finalizarCenario(raiz, [water.animar, bubbles, (t) => mixerArms.forEach((arm, i) => { arm.rotation.y = t * (0.18 + i * 0.035); })]);
}

// 10 — ETE com aeração, decantador e linha de lodo em movimento.
export function criarCenarioTratamentoEsgoto(T) {
  const raiz = criarBase(T, 'cenario-imersivo-estacao-tratamento-esgoto', '#65776b');
  const concrete = material(T, '#a9ada5', { roughness: 0.92 });
  const tanks = [];
  for (const x of [-2.7, 0, 2.7]) {
    cilindro(T, raiz, 'tanque-de-aeracao', 1.05, 1.05, 0.60, [x, 0.34, -0.65], concrete, 28);
    const liquid = criarAgua(T, raiz, 'superficie-do-tanque', 1.78, 1.78, [x, 0.67, -0.65], x === 0 ? '#6c9885' : '#56a7ad', 0.63);
    for (let i = 0; i < 3; i++) tuboEntre(T, raiz, 'difusor-de-ar', [x - 0.55 + i * 0.55, 0.45, -0.65], [x - 0.55 + i * 0.55, 0.71, -0.65], 0.025, material(T, '#4a6465', { metalness: 0.48 }), 8);
    const arm = criarGrupo(T, 'raspador-de-lodo'); arm.position.set(x, 0.73, -0.65);
    tuboEntre(T, arm, 'barra-raspadora', [-0.76, 0, 0], [0.76, 0, 0], 0.04, material(T, '#d1d2c5', { metalness: 0.42 }), 8);
    raiz.add(arm); tanks.push({ liquid, arm });
  }
  const inlet = material(T, '#775b48', { roughness: 0.82 });
  tuboCurvo(T, raiz, 'coletor-de-esgoto-bruto', [[-4.8, 0.82, 2.85], [-2.7, 0.82, 2.85], [-2.7, 0.7, 0.45], [0, 0.7, 0.45], [2.7, 0.7, 0.45], [4.8, 0.82, 2.85]], 0.12, inlet, 56);
  const bubbles = criarBolhas(T, raiz, 18, { minX: -3.4, maxX: 3.4, minY: 0.74, minZ: -1.8, maxZ: 0.65, altura: 0.88 }, '#b0e9df');
  const digester = cilindro(T, raiz, 'biodigestor', 0.72, 0.72, 1.55, [4.0, 0.79, -2.7], material(T, '#c2b79b', { roughness: 0.82 }), 24);
  toro(T, raiz, 'tampa-do-biodigestor', 0.60, 0.06, [4.0, 1.58, -2.7], material(T, '#536567', { metalness: 0.45 }), [Math.PI / 2, 0, 0], 24);
  const gasMat = material(T, '#e7c665', { emissive: '#80601a', emissiveIntensity: 0.35 });
  const gas = [];
  for (let i = 0; i < 4; i++) gas.push(esfera(T, raiz, 'bolha-de-biogas', 0.08, [4.0, 1.68 + i * 0.15, -2.7], gasMat, [1.2, 0.75, 1], 10));
  return finalizarCenario(raiz, [bubbles, (t) => {
    tanks.forEach(({ liquid, arm }, i) => { liquid.animar(t + i * 0.4); arm.rotation.y = t * (0.28 + i * 0.05); });
    gas.forEach((bubble, i) => { bubble.position.y = 1.62 + ((t * 0.24 + i * 0.25) % 0.8); bubble.visible = bubble.position.y < 2.3; });
    digester.rotation.y = Math.sin(t * 0.16) * 0.02;
  }]);
}

// 11 — drenagem pluvial de uma rua com chuva, sarjeta e galeria em corte.
export function criarCenarioDrenagemUrbana(T) {
  const raiz = criarBase(T, 'cenario-imersivo-drenagem-urbana', '#6f785e', { plataforma: false });
  caixa(T, raiz, 'solo-de-fundo-do-bairro', [9.8, 0.44, 2.9], [0, -0.22, -2.45], material(T, '#6f785e', { roughness: 0.96 }));
  for (const x of [-4.38, 4.38]) caixa(T, raiz, 'berma-lateral-da-rua', [1.24, 0.44, 5.55], [x, -0.22, 0.45], material(T, '#6f785e', { roughness: 0.96 }));
  caixa(T, raiz, 'pavimento-da-rua', [10, 0.18, 2.45], [0, 0.08, 0.25], material(T, '#414b4a', { roughness: 0.91 }));
  for (let i = 0; i < 7; i++) caixa(T, raiz, 'faixa-de-pedestre', [0.45, 0.025, 0.62], [-3.35 + i * 0.56, 0.19, 0.2], material(T, '#e8dfc6', { roughness: 0.8 }));
  for (const x of [-3.6, 3.6]) criarEdificio(T, raiz, { x, z: -2.55, largura: 2.0, profundidade: 1.8, altura: 2.3, cor: '#c5b796', andares: 2, janelas: 2 });
  caixa(T, raiz, 'solo-frontal-em-corte', [9.5, 1.15, 0.48], [0, -1.55, 3.56], material(T, '#9b694a', { roughness: 0.97 }));
  const drainMat = material(T, '#53696b', { metalness: 0.28, roughness: 0.64, transparent: true, opacity: 0.52, side: T.DoubleSide, depthWrite: false });
  const pipe1 = cilindro(T, raiz, 'galeria-pluvial-principal', 0.55, 0.55, 8.6, [0, -0.58, 2.10], drainMat, 28, true);
  pipe1.rotation.z = Math.PI / 2;
  const flangeMat = material(T, '#bac2b8', { metalness: 0.62, roughness: 0.34 });
  for (const x of [-4.24, 4.24]) toro(T, raiz, 'borda-da-galeria-pluvial', 0.53, 0.055, [x, -0.58, 2.10], flangeMat, [0, Math.PI / 2, 0], 28);
  for (let i = 0; i < 9; i++) caixa(T, raiz, 'grade-de-boca-de-lobo', [0.12, 0.035, 0.64], [-0.48 + i * 0.12, 0.19, 1.02], material(T, '#c1c4b9', { metalness: 0.55, roughness: 0.4 }));
  const flow = criarAgua(T, raiz, 'fluxo-na-galeria', 8.1, 0.42, [0, -0.37, 2.10], '#278fa9', 0.82);
  const rain = [];
  const rainMat = material(T, '#a9e1e8', { transparent: true, opacity: 0.58, emissive: '#246b77', emissiveIntensity: 0.18, roughness: 0.24 });
  for (let i = 0; i < 12; i++) rain.push(esfera(T, raiz, 'gota-de-chuva', 0.045, [-4.3 + (i * 0.77) % 8.6, 1.4 + (i % 4) * 0.55, 1.1 + (i % 3) * 0.36], rainMat, [0.48, 1.8, 0.48], 8));
  const surface = criarAgua(T, raiz, 'lamina-pluvial-na-sarjeta', 8.5, 0.42, [0, 0.20, 1.18], '#4ab5c4', 0.50);
  return finalizarCenario(raiz, [flow.animar, surface.animar, (t) => rain.forEach((drop, i) => {
    drop.position.y = 3.0 - ((t * 1.65 + i * 0.31) % 2.85);
    drop.material.opacity = 0.28 + 0.38 * (0.5 + 0.5 * Math.sin(t * 2 + i));
  })]);
}

// 12 — campo irrigado com canal, comportas e aspersores rotativos.
export function criarCenarioIrrigacao(T) {
  const raiz = criarBase(T, 'cenario-imersivo-irrigacao-agricola', '#789054');
  const soil = material(T, '#8c704d', { roughness: 0.96 });
  for (let row = 0; row < 7; row++) {
    const z = -3.1 + row * 0.82;
    caixa(T, raiz, 'faixa-de-cultivo', [6.4, 0.10, 0.58], [-1.65, 0.05, z], soil);
    for (let i = 0; i < 12; i++) {
      const x = -4.5 + i * 0.52;
      const crop = cone(T, raiz, 'planta-cultivada', 0.13, 0.62 + (i % 3) * 0.12, [x, 0.40, z], material(T, i % 2 ? '#6c9d4c' : '#8eae53', { roughness: 0.92 }), 7);
      crop.rotation.z = ((i + row) % 2 ? 1 : -1) * 0.12;
    }
  }
  const canal = criarAgua(T, raiz, 'canal-de-irrigacao', 1.25, 7.55, [3.68, 0.07, 0], '#288eaa', 0.77);
  for (const z of [-2.3, 0, 2.3]) {
    caixa(T, raiz, 'comporta-do-canal', [0.18, 0.94, 0.92], [2.8, 0.48, z], material(T, '#b8b9ab', { metalness: 0.42, roughness: 0.54 }));
    tuboEntre(T, raiz, 'tubo-de-distribuicao', [-4.6, 0.36, z], [2.75, 0.36, z], 0.055, material(T, '#4e7d68', { metalness: 0.22, roughness: 0.52 }), 10);
  }
  const sprinklers = [];
  for (const [x, z] of [[-3.8, -1.8], [-1.0, 0.55], [1.2, 2.2]]) {
    const sprinkler = criarGrupo(T, 'aspersor-giratorio');
    tuboEntre(T, sprinkler, 'haste-do-aspersor', [0, 0.06, 0], [0, 1.0, 0], 0.035, material(T, '#526a62', { metalness: 0.35 }), 8);
    tuboEntre(T, sprinkler, 'braco-de-aspersao', [-0.64, 1.0, 0], [0.64, 1.0, 0], 0.025, material(T, '#a5c3a5', { metalness: 0.25 }), 8);
    for (let i = 0; i < 5; i++) esfera(T, sprinkler, 'gota-do-aspersor', 0.05, [-0.52 + i * 0.26, 0.76 - Math.abs(i - 2) * 0.08, 0.12], material(T, '#b8edf1', { transparent: true, opacity: 0.70, emissive: '#387783', emissiveIntensity: 0.16 }), [0.75, 1.2, 0.75], 8);
    sprinkler.position.set(x, 0, z); raiz.add(sprinkler); sprinklers.push(sprinkler);
  }
  return finalizarCenario(raiz, [canal.animar, (t) => sprinklers.forEach((sprinkler, i) => { sprinkler.rotation.y = t * (0.55 + i * 0.12); })]);
}

// 13 — reservatório elevado abastecendo um pequeno bairro.
export function criarCenarioReservatorio(T) {
  const raiz = criarBase(T, 'cenario-imersivo-reservatorio-elevado', '#71835e');
  for (const x of [-3.7, 3.6]) criarEdificio(T, raiz, { x, z: 2.65, largura: 1.55, profundidade: 1.35, altura: 1.65, cor: x < 0 ? '#d4bd96' : '#bec9b3', andares: 1, janelas: 2 });
  const tower = criarGrupo(T, 'torre-do-reservatorio');
  for (const x of [-0.86, 0.86]) for (const z of [-0.72, 0.72]) tuboEntre(T, tower, 'perna-do-reservatorio', [x, 0.08, z], [x * 1.28, 3.65, z * 1.28], 0.10, material(T, '#596e70', { metalness: 0.52, roughness: 0.42 }), 10);
  for (const y of [0.8, 1.8, 2.8, 3.6]) caixa(T, tower, 'travessa-da-torre', [2.3, 0.09, 1.9], [0, y, 0], material(T, '#82908a', { metalness: 0.38, roughness: 0.48 }));
  cilindro(T, tower, 'tanque-elevado', 1.45, 1.55, 1.30, [0, 4.30, 0], material(T, '#d0cbb8', { roughness: 0.76 }), 36);
  toro(T, tower, 'coroamento-do-tanque', 1.42, 0.07, [0, 4.96, 0], material(T, '#647b7a', { metalness: 0.3 }), [Math.PI / 2, 0, 0], 36);
  const waterMat = material(T, '#39a9c1', { transparent: true, opacity: 0.78, side: T.DoubleSide, depthWrite: false, emissive: '#124e63', emissiveIntensity: 0.20, roughness: 0.22 });
  const waterSurface = new T.Mesh(new T.CircleGeometry(1.34, 40), waterMat);
  waterSurface.name = 'agua-no-reservatorio';
  waterSurface.rotation.x = -Math.PI / 2;
  waterSurface.position.set(0, 4.95, 0);
  tower.add(waterSurface);
  const waterRings = [];
  for (let i = 0; i < 3; i++) {
    const ring = toro(T, tower, 'onda-no-reservatorio', 0.32 + i * 0.20, 0.014, [-0.48 + i * 0.45, 4.98, 0.06], material(T, '#a9edf0', { transparent: true, opacity: 0.48, emissive: '#216b77', emissiveIntensity: 0.18 }), [Math.PI / 2, 0, 0], 24);
    waterRings.push(ring);
  }
  raiz.add(tower);
  const animarAgua = (t) => {
    waterMat.emissiveIntensity = 0.12 + 0.14 * (0.5 + 0.5 * Math.sin(t * 1.5));
    waterRings.forEach((ring, i) => {
      const pulse = 0.9 + 0.14 * (0.5 + 0.5 * Math.sin(t * 1.7 - i * 0.8));
      ring.scale.set(pulse, pulse, 1);
    });
  };
  tuboCurvo(T, raiz, 'adutora-para-o-bairro', [[0.95, 3.85, 0.4], [1.6, 2.1, 0.4], [2.1, 0.55, 0.4], [3.8, 0.55, 0.4]], 0.09, material(T, '#39768a', { metalness: 0.33, roughness: 0.44 }), 36);
  const taps = [];
  for (const x of [-3.7, 3.6]) {
    const light = esfera(T, raiz, 'janela-iluminada', 0.07, [x, 0.82, 3.36], material(T, '#eacb6d', { emissive: '#80601a', emissiveIntensity: 0.35 }), [1.5, 1, 0.3], 10);
    taps.push(light);
  }
  return finalizarCenario(raiz, [animarAgua, (t) => {
    taps.forEach((light, i) => { light.material.emissiveIntensity = 0.18 + 0.32 * (0.5 + 0.5 * Math.sin(t * 1.9 + i)); });
  }]);
}

// 14 — várzea com mata ciliar, passarela e vida sobre a água.
export function criarCenarioVarzea(T) {
  const raiz = criarBase(T, 'cenario-imersivo-varzea-e-area-umida', '#526e50');
  const pond = criarAgua(T, raiz, 'lagoa-da-varzea', 7.2, 5.0, [0, 0.055, -0.2], '#318fa2', 0.76);
  for (const x of [-4.2, 4.2]) for (const z of [-2.5, 2.4]) criarArvore(T, raiz, x, z, 1.05, '#4e7c4e');
  const reedMats = [material(T, '#78934f', { roughness: 0.9 }), material(T, '#a2a65e', { roughness: 0.9 })];
  const reeds = [];
  for (let i = 0; i < 18; i++) {
    const x = -4.2 + (i * 0.49) % 8.4;
    const z = i % 2 ? -3.25 : 3.15;
    const reed = tuboEntre(T, raiz, 'junco-da-margem', [x, 0.04, z], [x + 0.06, 0.88 + (i % 4) * 0.12, z], 0.035, reedMats[i % 2], 7);
    reeds.push({ reed, phase: i * 0.53 });
  }
  const boardwalk = criarGrupo(T, 'passarela-de-madeira');
  for (let i = 0; i < 8; i++) caixa(T, boardwalk, 'tabua-da-passarela', [0.68, 0.08, 1.15], [-0.35 + i * 0.68, 0.36, 0.2], material(T, i % 2 ? '#aa8351' : '#be955c', { roughness: 0.86 }));
  for (const x of [-0.6, 4.6]) for (const z of [-0.32, 0.72]) tuboEntre(T, boardwalk, 'poste-da-passarela', [x, 0.08, z], [x, 0.72, z], 0.035, material(T, '#76593d', { roughness: 0.86 }), 8);
  raiz.add(boardwalk);
  const fish = [];
  for (let i = 0; i < 4; i++) {
    const f = esfera(T, raiz, 'peixe-na-lagoa', 0.14, [-2.6 + i * 1.2, 0.13, -0.7 + (i % 2) * 0.55], material(T, i % 2 ? '#e4bb67' : '#6cc6c5', { roughness: 0.45 }), [1.8, 0.58, 0.72], 12);
    fish.push({ mesh: f, baseX: f.position.x, phase: i });
  }
  return finalizarCenario(raiz, [pond.animar, (t) => {
    reeds.forEach(({ reed, phase }) => { reed.rotation.z = Math.sin(t * 0.72 + phase) * 0.11; });
    fish.forEach(({ mesh, baseX, phase }) => { mesh.position.x = baseX + Math.sin(t * 0.5 + phase) * 0.38; mesh.rotation.y = Math.sin(t * 0.5 + phase) * 0.18; });
  }]);
}

// 15 — cachoeira em cânion: paredes talhadas, rio de platô, queda maciça e poço oval.
export function criarCenarioCachoeira(T) {
  const raiz = criarBase(T, 'cenario-imersivo-cachoeira-e-canion', '#6c705b');
  raiz.userData.reflectionProbeSources = [{ key: 'agua-do-canion', position: [0, 0.24, 1.18] }];
  const pedra = material(T, '#81715a', { roughness: 0.95 });
  criarParedeRochosa(T, raiz, -1, 1.4);
  criarParedeRochosa(T, raiz, 1, 2.3);

  // Rochas de margem baixas e espaçadas deixam o poço aberto, sem a fileira de ovos iguais.
  for (const [x, y, z, escala, fase] of [
    [-4.04, 0.34, 2.45, [0.72, 0.48, 0.62], 2.1],
    [-3.36, 0.28, 3.02, [0.55, 0.34, 0.46], 3.4],
    [3.82, 0.38, 2.74, [0.78, 0.52, 0.64], 4.8],
    [3.14, 0.27, 3.14, [0.48, 0.32, 0.42], 6.2],
  ]) criarRochaIrregular(T, raiz, 'bloco-de-margem', [x, y, z], escala, pedra, fase);

  // Uma soleira arredondada sustenta o remanso superior e cria o lábio de onde a água transborda.
  caixa(T, raiz, 'soleira-rochosa-do-canion', [2.78, 0.48, 2.62], [0, 2.60, -2.06], material(T, '#786a56', { roughness: 0.96 }));
  const source = aguaEliptica(T, raiz, 'rio-no-alto-do-canion', {
    raioX: 1.34, raioZ: 1.94, posicao: [0, 2.925, -2.02], cor: '#1a6878',
    opacidade: 0.97, rugosidade: 0.12, amplitude: 0.016, aneis: 9, segmentos: 48,
  });
  const queda = criarCortinaDagua(T, raiz, {
    nome: 'queda-dagua', largura: 2.62, altura: 2.82, posicao: [0, 0.10, 0.02],
  });
  const poco = aguaEliptica(T, raiz, 'poco-da-cachoeira', {
    raioX: 3.60, raioZ: 2.31, posicao: [0, 0.075, 1.18], cor: '#164956',
    opacidade: 0.96, rugosidade: 0.11, amplitude: 0.036, aneis: 16, segmentos: 72,
    irregularidade: 0.07, centroOndas: [0, -1.15],
  });
  source.mesh.userData.reflectionProbeKey = 'agua-do-canion';
  queda.mesh.userData.reflectionProbeKey = 'agua-do-canion';
  poco.mesh.userData.reflectionProbeKey = 'agua-do-canion';

  const espuma = [];
  for (let i = 0; i < 14; i++) {
    const angulo = i * 2.399;
    const fase = i / 14;
    const raioEspuma = 0.15 + (i % 3) * 0.025;
    const foamGeometry = new T.CircleGeometry(raioEspuma, 28);
    const foamVertices = foamGeometry.attributes.position;
    for (let vertex = 1; vertex < foamVertices.count; vertex++) {
      const x = foamVertices.getX(vertex), z = foamVertices.getY(vertex);
      const theta = Math.atan2(z, x);
      const irregular = 1 + 0.11 * Math.sin(theta * 3 + i * 0.7)
        + 0.055 * Math.sin(theta * 7 - i * 1.3) + 0.025 * Math.cos(theta * 11 + i);
      foamVertices.setXY(vertex, x * irregular, z * irregular);
    }
    foamVertices.needsUpdate = true;
    foamGeometry.computeVertexNormals();
    const materialEspuma = new T.MeshBasicMaterial({
      color: i % 3 ? '#e6efea' : '#d0dfd8', transparent: true,
      opacity: 0.72, depthWrite: false, side: T.DoubleSide, toneMapped: false,
    });
    const patch = new T.Mesh(foamGeometry, materialEspuma);
    patch.name = 'mancha-irregular-de-espuma';
    patch.rotation.x = -Math.PI / 2;
    patch.position.set(Math.cos(angulo) * 0.18, 0.12, -0.22 + Math.sin(angulo) * 0.14);
    patch.scale.set(1.25 + (i % 3) * 0.18, 0.62, 1);
    patch.castShadow = false;
    patch.receiveShadow = false;
    patch.renderOrder = 3;
    raiz.add(patch);
    espuma.push({ mesh: patch, fase, angulo, largura: 1.25 + (i % 3) * 0.18 });
  }

  const sprayMat = material(T, '#e1f7f4', {
    transparent: true, opacity: 0.78, emissive: '#62c2ca', emissiveIntensity: 0.2, roughness: 0.18,
  });
  const spray = [];
  for (let i = 0; i < 22; i++) {
    const gota = esfera(T, raiz, 'gota-do-respingo', 0.052 + (i % 4) * 0.016, [0, 0, 0], sprayMat, [0.72, 1.45, 0.72], 14);
    spray.push({ mesh: gota, fase: i * 0.197, angulo: i * 2.399, alcance: 0.34 + (i % 5) * 0.11 });
  }
  const arvores = [];
  const posicoesArvores = [
    [-4.18, -0.16, 0.54, '#4e7748', -0.12],
    [-4.22, 1.48, 0.47, '#5a824e', 0.10],
    [4.18, -0.20, 0.56, '#587f4c', 0.14],
    [4.24, 1.55, 0.48, '#4d7448', -0.08],
  ];
  for (const [x, z, escala, tom, giro] of posicoesArvores) {
    const tree = criarArvore(T, raiz, x, z, escala, tom);
    tree.rotation.y = giro;
    arvores.push(tree);
  }

  return finalizarCenario(raiz, [(t) => {
    source.animar(t, 0.68);
    poco.animar(t, 1.0);
    queda.animar(t);
    espuma.forEach(({ mesh, fase, angulo, largura }) => {
      const ciclo = (t * 0.14 + fase) % 1;
      const raio = 0.10 + ciclo * 0.95;
      const deriva = angulo + t * 0.11;
      mesh.position.set(
        Math.cos(deriva) * raio,
        0.135 + 0.010 * Math.sin(t * 2.1 + fase * 7),
        -0.26 + Math.sin(deriva) * raio * 0.56,
      );
      mesh.scale.set(largura * (0.84 + 0.16 * Math.sin(t * 1.8 + fase * 6)), 0.62 * (0.78 + ciclo * 0.28), 1);
      mesh.material.opacity = 0.45 + 0.35 * (0.5 + 0.5 * Math.sin(t * 2.0 + fase * 8));
      mesh.visible = ciclo < 0.96;
    });
    spray.forEach(({ mesh, fase, angulo, alcance }) => {
      const ciclo = (t * 0.68 + fase) % 1;
      const arco = Math.sin(Math.PI * ciclo);
      const raio = alcance * (0.42 + ciclo * 0.78);
      mesh.position.set(
        Math.cos(angulo + t * 0.18) * raio,
        0.18 + arco * (0.45 + (fase % 0.34)),
        -0.34 + Math.sin(angulo + t * 0.18) * raio * 0.72,
      );
      mesh.visible = ciclo < 0.94;
      mesh.scale.y = 0.76 + arco * 0.82;
    });
    arvores.forEach((tree, i) => { tree.rotation.z = Math.sin(t * 0.55 + i * 0.7) * 0.024; });
  }]);
}

// 16 — centro de dados em corte com refrigeração, racks e sinalização ativa.
export function criarCenarioDataCenter(T) {
  const raiz = criarBase(T, 'cenario-imersivo-centro-de-dados', '#59666a');
  const walls = material(T, '#c6c7bd', { roughness: 0.8 });
  caixa(T, raiz, 'parede-traseira-do-data-center', [8.4, 3.7, 0.18], [0, 1.85, -3.0], walls);
  caixa(T, raiz, 'parede-lateral-esquerda', [0.18, 3.7, 5.9], [-4.1, 1.85, 0], walls);
  caixa(T, raiz, 'teto-parcial-do-data-center', [8.4, 0.18, 2.4], [0, 3.55, -1.8], material(T, '#aeb4b0', { roughness: 0.82 }));
  const racks = criarPredioDeServidores(T, raiz, 0, -0.7, { racks: 5, altura: 2.55 });
  for (let i = 0; i < 4; i++) {
    tuboCurvo(T, raiz, 'linha-de-refrigeracao', [[-3.4 + i * 2.2, 3.0, -2.55], [-3.4 + i * 2.2, 3.25, -2.0], [-3.4 + i * 2.2, 3.25, 1.2]], 0.055, material(T, i % 2 ? '#4a7f8a' : '#a04e3e', { metalness: 0.30, roughness: 0.44 }), 24);
  }
  const airflow = [];
  for (let i = 0; i < 8; i++) airflow.push(esfera(T, raiz, 'indicador-de-fluxo-de-ar', 0.055, [-3.4 + i * 0.95, 0.85 + (i % 2) * 0.34, 1.65], material(T, '#8fe2df', { emissive: '#1f6970', emissiveIntensity: 0.32, roughness: 0.25 }), [1, 0.8, 1], 9));
  return finalizarCenario(raiz, [racks.animar, (t) => airflow.forEach((node, i) => {
    node.position.x = -3.5 + ((t * 0.54 + i * 0.42) % 7.0);
    node.position.y = 0.72 + (i % 3) * 0.18 + Math.sin(t * 1.8 + i) * 0.05;
  })]);
}

// 17 — cabo de fibra no fundo do oceano, com repetidores, ROV e pulsos de dados.
export function criarCenarioCaboSubmarino(T) {
  const raiz = criarBase(T, 'cenario-imersivo-cabo-submarino', '#324c57');
  caixa(T, raiz, 'coluna-de-agua-azul-escura', [9.8, 4.6, 0.35], [0, 2.05, -3.58], material(T, '#3c7183', { transparent: true, opacity: 0.20, side: T.DoubleSide, depthWrite: false, emissive: '#123e50', emissiveIntensity: 0.10, roughness: 0.82 }));
  const seabed = material(T, '#8b755b', { roughness: 0.98 });
  for (let i = 0; i < 5; i++) caixa(T, raiz, 'camada-de-fundo-marinho', [9.5, 0.42, 0.56], [0, 0.22 + i * 0.42, 3.55], material(T, i % 2 ? '#836f58' : '#a18a68', { roughness: 0.97 }));
  const path = [[-4.6, 0.56, 2.25], [-2.8, 0.48, 1.48], [-0.7, 0.60, 1.75], [1.4, 0.49, 2.42], [4.55, 0.62, 1.35]];
  tuboCurvo(T, raiz, 'cabo-transoceanico', path, 0.13, material(T, '#232f35', { metalness: 0.18, roughness: 0.68 }), 72);
  const pulse = criarRotaDePacotes(T, raiz, path.map(([x, y, z]) => [x, y + 0.16, z]), 8, '#58dfe2');
  for (const x of [-2.0, 2.2]) {
    const repeater = cilindro(T, raiz, 'repetidor-optico', 0.28, 0.28, 0.72, [x, 0.57, 1.78], material(T, '#aab7b3', { metalness: 0.56, roughness: 0.42 }), 18);
    repeater.rotation.z = Math.PI / 2;
    toro(T, raiz, 'aro-do-repetidor', 0.31, 0.045, [x, 0.57, 1.78], material(T, '#57becb', { emissive: '#175b63', emissiveIntensity: 0.20 }), [0, Math.PI / 2, 0], 18);
  }
  const rov = criarGrupo(T, 'veiculo-submarino-operado-remotamente');
  caixa(T, rov, 'casco-do-rov', [1.25, 0.55, 0.82], [0, 0.55, 0], material(T, '#d08c39', { roughness: 0.58, metalness: 0.12 }));
  for (const x of [-0.45, 0.45]) toro(T, rov, 'protetor-do-propulsor', 0.22, 0.035, [x, 0.52, 0.46], material(T, '#b8c4bc', { metalness: 0.54 }), [0, 0, 0], 16);
  esfera(T, rov, 'farol-do-rov', 0.12, [0.5, 0.65, 0.44], material(T, '#eacb69', { emissive: '#8b6a1c', emissiveIntensity: 0.52 }), [1, 1, 0.6], 12);
  rov.position.set(0.0, 1.1, -0.55); raiz.add(rov);
  const corals = [];
  for (let i = 0; i < 7; i++) corals.push(criarArvore(T, raiz, -4.2 + i * 1.35, 2.9, 0.4 + (i % 3) * 0.1, i % 2 ? '#6d9588' : '#8a7962'));
  return finalizarCenario(raiz, [pulse, (t) => {
    rov.position.x = Math.sin(t * 0.24) * 1.25;
    rov.position.y = 1.08 + Math.sin(t * 0.7) * 0.12;
    rov.rotation.z = Math.sin(t * 0.45) * 0.045;
    corals.forEach((tree, i) => { tree.rotation.z = Math.sin(t * 0.6 + i) * 0.035; });
  }]);
}

// 18 — estação terrestre em montanha com radiotelescópio rastreador.
export function criarCenarioEstacaoSatelite(T) {
  const raiz = criarBase(T, 'cenario-imersivo-estacao-terrestre-satelite', '#756c58');
  const mountain = material(T, '#817763', { roughness: 0.98 });
  for (let i = 0; i < 4; i++) cone(T, raiz, 'crista-da-montanha', 2.35 - i * 0.24, 3.9 - i * 0.4, [-3.0 + i * 2.0, 1.9, -2.1], mountain, 7);
  const dish = criarGrupo(T, 'radiotelescopio-direcionavel');
  dish.position.set(0, 0.35, 0.65);
  tuboEntre(T, dish, 'mastro-do-radiotelescopio', [0, 0.2, 0], [0, 2.0, 0], 0.16, material(T, '#596d6c', { metalness: 0.50 }), 12);
  const reflector = cilindro(T, dish, 'refletor-principal', 1.20, 1.20, 0.12, [0, 2.25, 0], material(T, '#d9dfd4', { metalness: 0.50, roughness: 0.36 }), 40);
  reflector.rotation.x = Math.PI / 2;
  toro(T, dish, 'aro-do-refletor', 1.18, 0.055, [0, 2.25, 0], material(T, '#aebbb4', { metalness: 0.68, roughness: 0.3 }), [0, 0, 0], 40);
  tuboEntre(T, dish, 'braco-do-alimentador', [0, 2.25, 0], [0, 2.25, 0.78], 0.045, material(T, '#6a7a79', { metalness: 0.52 }), 10);
  esfera(T, dish, 'alimentador', 0.14, [0, 2.25, 0.82], material(T, '#d6ae55', { metalness: 0.36 }), [1, 1, 1], 12);
  raiz.add(dish);
  const hut = criarEdificio(T, raiz, { x: -3.3, z: 1.8, largura: 1.75, profundidade: 1.4, altura: 1.55, cor: '#cbc8b8', andares: 1, janelas: 2 });
  const relay = criarPoste(T, raiz, 3.75, -0.2, 3.4, '#52696d');
  const beamMat = material(T, '#6edee5', { transparent: true, opacity: 0.46, emissive: '#1d6c78', emissiveIntensity: 0.42, roughness: 0.24 });
  const beam = tuboEntre(T, raiz, 'feixe-radiotelescopio', [0, 2.6, 0.65], [0, 4.3, -2.1], 0.025, beamMat, 8);
  return finalizarCenario(raiz, [(t) => {
    dish.rotation.y = Math.sin(t * 0.20) * 0.42;
    dish.rotation.x = -0.10 + Math.sin(t * 0.16) * 0.08;
    beam.material.opacity = 0.24 + 0.36 * (0.5 + 0.5 * Math.sin(t * 1.8));
    relay.beaconMat.emissiveIntensity = 0.18 + 0.48 * (0.5 + 0.5 * Math.sin(t * 2.4));
    hut.rotation.y = Math.sin(t * 0.08) * 0.01;
  }]);
}

// 19 — bairro conectado por fibra, postes e pequenos nós de rádio.
export function criarCenarioCidadeConectada(T) {
  const raiz = criarBase(T, 'cenario-imersivo-cidade-conectada', '#6d785f');
  raiz.userData.reflectionProbeSources = [{ key: 'fachadas-urbanas', position: [0, 1.95, -1.58] }];
  caixa(T, raiz, 'avenida-central', [9.8, 0.16, 1.65], [0, 0.08, 0.2], material(T, '#3b4748', { roughness: 0.91 }));
  const colors = ['#c7b796', '#b6c1b3', '#d1ad8b', '#9eaeb0', '#d0c2a3'];
  const buildings = [];
  for (let i = 0; i < 5; i++) {
    const x = -4.0 + i * 2.0;
    const building = criarEdificio(T, raiz, { x, z: -2.55, largura: 1.45, profundidade: 1.45, altura: 1.7 + (i % 3) * 0.65, cor: colors[i], andares: 2 + (i % 2), janelas: 2 });
    let janelaIndex = 0;
    building.traverse((obj) => {
      if (obj.name !== 'janela-da-fachada') return;
      obj.userData.reflectionProbeKey = 'fachadas-urbanas';
      if ((janelaIndex++ + i) % 4 === 0) {
        obj.material.userData.litWindow = true;
        obj.material.color.set('#e9c37b');
        obj.material.emissive.set('#a76d35');
        obj.material.emissiveIntensity = 0.12;
      }
    });
    buildings.push(building);
    if (i % 2 === 0) criarArvore(T, raiz, x, 2.5, 0.62);
  }
  criarEntornoUrbano(T, raiz, 'fachadas-urbanas', { z: 3.25, alturas: [5.8, 5.2] });
  const posts = [criarPoste(T, raiz, -4.25, 0.65, 3.0), criarPoste(T, raiz, 4.25, 0.65, 3.0)];
  const fiber = material(T, '#d9a94b', { metalness: 0.28, roughness: 0.48 });
  tuboCurvo(T, raiz, 'fibra-otica-urbana', [[-4.25, 2.8, 0.65], [-2.4, 3.0, 0.65], [0, 2.75, 0.65], [2.3, 3.05, 0.65], [4.25, 2.8, 0.65]], 0.035, fiber, 44);
  for (let i = 0; i < 5; i++) tuboEntre(T, raiz, 'derivacao-para-edificio', [-4 + i * 2, 2.65, 0.65], [-4 + i * 2, 1.75 + (i % 3) * 0.65, -1.8], 0.025, material(T, '#66c6cd', { metalness: 0.18, roughness: 0.4 }), 8);
  const packets = criarRotaDePacotes(T, raiz, [[-4.3, 2.85, 0.66], [-2.3, 3.0, 0.66], [0, 2.8, 0.66], [2.3, 3.0, 0.66], [4.3, 2.85, 0.66]], 7, '#68f0e7');
  const cars = [criarVeiculo(T, raiz, '#bd6952'), criarVeiculo(T, raiz, '#d6b553')];
  cars[0].carro.position.set(-3.4, 0.14, 0.2); cars[1].carro.position.set(2.8, 0.14, 0.55);
  return finalizarCenario(raiz, [packets, (t) => {
    buildings.forEach((building, i) => {
      building.traverse((obj) => {
        if (obj.name === 'janela-da-fachada' && obj.material.userData.litWindow) obj.material.emissiveIntensity = 0.04 + 0.10 * (0.5 + 0.5 * Math.sin(t * 1.7 + i));
      });
    });
    cars[0].carro.position.x = -4.0 + ((t * 0.45) % 8.0);
    cars[1].carro.position.x = 4.0 - ((t * 0.36) % 8.0);
    cars.forEach(({ wheels }) => wheels.forEach((wheel) => { wheel.rotation.x = t * 2.4; }));
    posts.forEach(({ beaconMat }, i) => { beaconMat.emissiveIntensity = 0.16 + 0.44 * (0.5 + 0.5 * Math.sin(t * 2.8 + i)); });
  }]);
}

// 20 — centro de operações de rede, com sala de controle e mapa de conexões.
export function criarCenarioCentroOperacoes(T) {
  const raiz = criarBase(T, 'cenario-imersivo-centro-de-operacoes-de-rede', '#4b5c60');
  const wall = material(T, '#25383e', { roughness: 0.85 });
  caixa(T, raiz, 'parede-de-fundo-da-sala', [9.0, 4.0, 0.20], [0, 2.0, -3.2], wall);
  caixa(T, raiz, 'laje-lateral-esquerda', [0.18, 3.8, 6.1], [-4.4, 1.9, -0.1], material(T, '#34474b', { roughness: 0.85 }));
  const screenMats = [];
  for (let i = 0; i < 5; i++) {
    const screenMat = material(T, ['#4ca3b2', '#6d87bf', '#55b98e'][i % 3], { emissive: '#1f5969', emissiveIntensity: 0.48, roughness: 0.28, metalness: 0.08 });
    caixa(T, raiz, 'tela-de-monitoramento', [1.30, 0.88, 0.08], [-3.25 + i * 1.62, 2.65, -3.05], material(T, '#161f23', { roughness: 0.56 }));
    caixa(T, raiz, 'painel-luminoso', [1.12, 0.68, 0.035], [-3.25 + i * 1.62, 2.65, -2.99], screenMat);
    screenMats.push(screenMat);
  }
  const console = criarGrupo(T, 'console-de-operacao');
  caixa(T, console, 'mesa-em-ilha', [6.4, 0.22, 1.15], [0, 1.05, 0], material(T, '#606c6c', { metalness: 0.22, roughness: 0.62 }));
  for (let i = 0; i < 4; i++) {
    caixa(T, console, 'terminal-de-operacao', [1.06, 0.62, 0.08], [-2.35 + i * 1.55, 1.50, -0.20], material(T, '#263a40', { emissive: '#143b4b', emissiveIntensity: 0.36, roughness: 0.3 }));
    tuboEntre(T, console, 'pe-da-mesa', [-2.3 + i * 1.55, 0.12, 0], [-2.3 + i * 1.55, 1.0, 0], 0.045, material(T, '#404d4e', { metalness: 0.42 }), 8);
  }
  raiz.add(console);
  const rack = criarPredioDeServidores(T, raiz, 3.0, 0.6, { racks: 2, altura: 2.2 });
  const routes = [
    criarRotaDePacotes(T, raiz, [[-3.8, 2.65, -2.90], [-2.2, 3.55, -2.85], [0, 3.1, -2.85], [2.4, 3.5, -2.85], [3.0, 2.4, 0.0]], 5, '#7af0df'),
    criarRotaDePacotes(T, raiz, [[-3.4, 1.55, -0.15], [-1.8, 1.72, -0.15], [0, 1.55, -0.15], [1.8, 1.7, -0.15], [3.0, 1.7, 0.6]], 4, '#e8c86f'),
  ];
  const alerts = [];
  for (let i = 0; i < 4; i++) alerts.push(esfera(T, raiz, 'indicador-de-alarme', 0.075, [-3.4 + i * 2.25, 3.35, -2.96], material(T, i === 0 ? '#e57b5c' : '#67d49a', { emissive: i === 0 ? '#8f2c20' : '#1c7546', emissiveIntensity: 0.38 }), [1, 1, 0.6], 10));
  return finalizarCenario(raiz, [...routes, rack.animar, (t) => {
    screenMats.forEach((mat, i) => { mat.emissiveIntensity = 0.22 + 0.42 * (0.5 + 0.5 * Math.sin(t * 2.2 + i * 0.7)); });
    alerts.forEach((light, i) => { light.scale.setScalar(0.88 + 0.16 * (0.5 + 0.5 * Math.sin(t * 2.8 + i))); });
  }]);
}

// 21 — praça urbana noturna com luminárias, velas e água com reflexos móveis.
export function criarCenarioPracaUrbanaNoturna(T) {
  const raiz = criarBase(T, 'cenario-imersivo-praca-urbana-noturna', '#3a4650');
  raiz.userData.perfilLuz = 'noturno';
  raiz.userData.reflectionProbeSources = [{ key: 'fachadas-urbanas', position: [0, 2.65, -1.38] }];
  const pavimento = new T.Mesh(new T.PlaneGeometry(9.55, 5.8), material(T, '#59615d', { roughness: 0.94 }));
  pavimento.name = 'pavimento-da-praca';
  pavimento.rotation.x = -Math.PI / 2;
  pavimento.position.y = 0.08;
  pavimento.receiveShadow = true;
  raiz.add(pavimento);
  caixa(T, raiz, 'rua-da-praca', [9.55, 0.14, 1.35], [0, 0.12, 2.73], material(T, '#252f36', { roughness: 0.9 }));
  for (let i = 0; i < 9; i++) {
    caixa(T, raiz, 'marca-de-faixa-da-rua', [0.52, 0.018, 0.075], [-3.85 + i * 0.96, 0.197, 2.72], material(T, '#d8c781', { roughness: 0.78, emissive: '#55431d', emissiveIntensity: 0.12 }));
  }
  const calçada = material(T, '#777a70', { roughness: 0.9 });
  caixa(T, raiz, 'calcada-frontal', [9.45, 0.12, 0.56], [0, 0.13, 1.88], calçada);
  caixa(T, raiz, 'calcada-traseira', [9.45, 0.12, 0.42], [0, 0.13, -2.83], calçada);

  const tonsEdificios = ['#687579', '#766f69', '#5c6c71'];
  const edificios = [];
  const janelas = [];
  const alturasEdificios = [4.15, 5.10, 4.45];
  for (let i = 0; i < 3; i++) {
    const x = -3.2 + i * 3.2;
    const building = criarEdificio(T, raiz, {
      x, z: -2.52, largura: 2.28, profundidade: 1.78,
      altura: alturasEdificios[i], cor: tonsEdificios[i], andares: [4, 5, 4][i], janelas: 3,
    });
    let indiceJanela = i;
    building.traverse((obj) => {
      if (obj.name !== 'janela-da-fachada') return;
      obj.userData.reflectionProbeKey = 'fachadas-urbanas';
      const acesa = indiceJanela++ % 5 === 0;
      obj.userData.litWindow = acesa;
      if (acesa) {
        obj.material.color.set('#e7bd78');
        obj.material.emissive.set('#b77438');
        obj.material.emissiveIntensity = 0.28;
        obj.material.envMapIntensity = 1.2;
        obj.material.roughness = 0.15;
        janelas.push(obj.material);
      } else {
        obj.material.color.set('#71878d');
        obj.material.emissive.set('#07141a');
        obj.material.emissiveIntensity = 0.0;
        obj.material.metalness = 0.65;
        obj.material.envMapIntensity = 2.6;
        obj.material.roughness = 0.055;
      }
    });
    edificios.push(building);
    const roofY = alturasEdificios[i] + 0.18;
    tuboEntre(T, raiz, 'antena-de-telhado', [x, roofY, -2.52], [x, roofY + 0.34, -2.52], 0.025, material(T, '#59676a', { metalness: 0.58, roughness: 0.38 }), 8);
  }
  criarEntornoUrbano(T, raiz, 'fachadas-urbanas', { z: 3.7, alturas: [6.2, 5.7] });

  const aguaPraca = aguaEliptica(T, raiz, 'espelho-dagua-da-praca', {
    raioX: 1.43, raioZ: 0.91, posicao: [0, 0.215, 0.36], cor: '#245e70',
    opacidade: 0.97, rugosidade: 0.10, amplitude: 0.021, aneis: 11, segmentos: 56,
  });
  const bordaFonte = toro(T, raiz, 'borda-de-pedra-do-espelho-dagua', 1.47, 0.095, [0, 0.205, 0.36], material(T, '#9b9b89', { roughness: 0.77 }), [Math.PI / 2, 0, 0], 64);
  bordaFonte.scale.set(1, 0.64, 1);
  cilindro(T, raiz, 'base-da-fonte-da-praca', 0.35, 0.43, 0.48, [0, 0.42, 0.36], material(T, '#a5a394', { roughness: 0.78 }), 32);
  const jatoMat = material(T, '#72d8df', {
    transparent: true, opacity: 0.82, roughness: 0.12, metalness: 0.02,
    emissive: '#217a8a', emissiveIntensity: 0.25,
  });
  const jato = tuboEntre(T, raiz, 'jato-da-fonte', [0, 0.64, 0.36], [0, 1.22, 0.36], 0.035, jatoMat, 12);
  jato.castShadow = false;
  const gotaFonte = esfera(T, raiz, 'gota-da-fonte', 0.105, [0, 1.23, 0.36], material(T, '#b5edf0', { transparent: true, opacity: 0.74, emissive: '#357d83', emissiveIntensity: 0.2, roughness: 0.14 }), [0.82, 1.2, 0.82], 14);
  gotaFonte.castShadow = false;

  const mesasComVelas = [
    criarVelaDeMesa(T, raiz, -2.05, 0.64, 0.4),
    criarVelaDeMesa(T, raiz, 2.05, 0.64, 1.8),
  ];
  const estadoFontes = { velasLigadas: true, lampadasLigadas: true };
  const luminarias = [
    criarLuminariaPraca(T, raiz, -4.15, 1.46, 0.6),
    criarLuminariaPraca(T, raiz, 4.15, 1.46, 2.2),
  ];
  const reflexoMatBase = new T.SphereGeometry(1, 18, 10);
  const reflexos = [];
  for (let i = 0; i < 9; i++) {
    const lado = i % 2 === 0 ? -1 : 1;
    const largura = 0.32 + (i % 3) * 0.10;
    const profundidade = 0.065 + (i % 3) * 0.015;
    const materialReflexo = new T.MeshBasicMaterial({
      color: i % 2 ? '#fff0ca' : '#ffd08a', transparent: true,
      opacity: 0.32, depthWrite: false, side: T.DoubleSide, toneMapped: false,
    });
    const mesh = new T.Mesh(reflexoMatBase, materialReflexo);
    mesh.name = 'reflexo-quente-na-agua';
    mesh.position.set(lado * (0.35 + Math.floor(i / 2) * 0.15), 0.253 + (i % 2) * 0.002, 0.08 + (i % 4) * 0.18);
    mesh.scale.set(largura, 0.012, profundidade);
    mesh.rotation.y = (i - 3) * 0.11;
    mesh.renderOrder = 3;
    mesh.castShadow = false;
    mesh.receiveShadow = false;
    raiz.add(mesh);
    reflexos.push({ mesh, largura, profundidade, baseX: mesh.position.x, fase: i * 0.76 });
  }

  const bancoMat = material(T, '#70543a', { roughness: 0.84 });
  for (const x of [-3.15, 3.15]) {
    caixa(T, raiz, 'assento-do-banco-da-praca', [1.15, 0.11, 0.32], [x, 0.52, 0.46], bancoMat);
    caixa(T, raiz, 'encosto-do-banco-da-praca', [1.15, 0.42, 0.10], [x, 0.78, 0.60], bancoMat);
    for (const dx of [-0.42, 0.42]) tuboEntre(T, raiz, 'pe-do-banco-da-praca', [x + dx, 0.16, 0.43], [x + dx, 0.54, 0.43], 0.028, material(T, '#475054', { metalness: 0.42, roughness: 0.45 }), 8);
  }

  const carro = criarVeiculo(T, raiz, '#778d93');
  carro.carro.position.set(-3.4, 0.185, 2.74);
  const luzesJanelas = [...new Set(janelas)];
  return finalizarCenario(raiz, [aguaPraca.animar, (t) => {
    mesasComVelas.forEach((vela) => vela.animar(t));
    luminarias.forEach((lamp) => lamp.animar(t));
    reflexos.forEach(({ mesh, largura, profundidade, baseX, fase }) => {
      const pulso = 0.68 + 0.32 * (0.5 + 0.5 * Math.sin(t * 2.6 + fase));
      mesh.material.opacity = 0.22 + 0.18 * pulso;
      mesh.scale.set(largura * (0.86 + 0.14 * Math.sin(t * 1.5 + fase)), 0.012, profundidade * pulso);
      mesh.position.x = baseX + Math.sin(t * 0.5 + fase) * 0.018;
    });
    gotaFonte.position.y = 1.20 + 0.06 * Math.sin(t * 2.4);
    carro.carro.position.x = -3.55 + ((t * 0.34) % 7.1);
    carro.wheels.forEach((wheel) => { wheel.rotation.x = t * 2.6; });
    luzesJanelas.forEach((mat, i) => { mat.emissiveIntensity = 0.16 + 0.16 * (0.5 + 0.5 * Math.sin(t * 1.1 + i)); });
  }], ({ velasLigadas, lampadasLigadas } = {}) => {
    if (typeof velasLigadas === 'boolean') {
      estadoFontes.velasLigadas = velasLigadas;
      mesasComVelas.forEach(({ vela }) => { vela.visible = velasLigadas; });
    }
    if (typeof lampadasLigadas === 'boolean') {
      estadoFontes.lampadasLigadas = lampadasLigadas;
      luminarias.forEach(({ grupo }) => { grupo.visible = lampadasLigadas; });
    }
    const reflexosVisiveis = estadoFontes.velasLigadas || estadoFontes.lampadasLigadas;
    reflexos.forEach(({ mesh }) => { mesh.visible = reflexosVisiveis; });
  });
}
