// Primitivas compartilhadas pela biblioteca. Convenção: Y para cima; unidades ilustrativas.
const aplicarMicrotextura = (shader) => {
  shader.vertexShader = shader.vertexShader
    .replace('#include <common>', '#include <common>\nvarying vec3 vBibliotecaWorldPosition;')
    .replace('#include <begin_vertex>', '#include <begin_vertex>\nvBibliotecaWorldPosition = (modelMatrix * vec4(transformed, 1.0)).xyz;');
  shader.fragmentShader = shader.fragmentShader
    .replace('#include <common>', `#include <common>
varying vec3 vBibliotecaWorldPosition;
float ruidoDeSuperficie() {
  float fino = sin(dot(vBibliotecaWorldPosition, vec3(37.1, 53.7, 29.9)));
  float amplo = sin(dot(vBibliotecaWorldPosition, vec3(7.3, 11.1, 5.9)) + fino * 0.35);
  return fino * 0.62 + amplo * 0.38;
}`)
    .replace('#include <color_fragment>', `#include <color_fragment>
float variacaoSuperficie = ruidoDeSuperficie();
diffuseColor.rgb *= 1.0 + variacaoSuperficie * 0.022;`)
    .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
roughnessFactor = clamp(roughnessFactor + variacaoSuperficie * 0.035, 0.045, 1.0);`);
};

export function material(T, cor, extras = {}) {
  const acabamento = new T.MeshStandardMaterial({
    color: cor,
    roughness: 0.74,
    metalness: 0.025,
    envMapIntensity: 0.18,
    ...extras,
  });
  if (!acabamento.transparent && (acabamento.emissiveIntensity || 0) < 0.8 && !extras.disableMicrotexture) {
    acabamento.onBeforeCompile = aplicarMicrotextura;
    acabamento.customProgramCacheKey = () => 'biblioteca-microtextura-v1';
    acabamento.userData.microtexturaNarrativa = true;
  }
  return acabamento;
}

// A instância THREE é recebida de quem usa a biblioteca; não há dependência global.
export function criarGrupo(T, nome) {
  const raiz = new T.Group();
  raiz.name = nome;
  return raiz;
}

function coordenadasSuaves(meiaMedida, raio) {
  return [-meiaMedida, -meiaMedida + raio * 0.5, -meiaMedida + raio, 0, meiaMedida - raio, meiaMedida - raio * 0.5, meiaMedida];
}

function caixaSuave(T, dimensoes, raio) {
  const metade = dimensoes.map((d) => d / 2);
  const grade = dimensoes.map((d) => coordenadasSuaves(d / 2, raio));
  const vertices = [];
  const indices = [];
  const mapa = new Map();
  const faces = [
    { eixo: 0, sinal: 1, u: 1, v: 2, inverter: false },
    { eixo: 0, sinal: -1, u: 1, v: 2, inverter: true },
    { eixo: 1, sinal: 1, u: 0, v: 2, inverter: true },
    { eixo: 1, sinal: -1, u: 0, v: 2, inverter: false },
    { eixo: 2, sinal: 1, u: 0, v: 1, inverter: false },
    { eixo: 2, sinal: -1, u: 0, v: 1, inverter: true },
  ];
  const vertexIndex = (p) => {
    const inner = p.map((value, axis) => Math.max(-metade[axis] + raio, Math.min(metade[axis] - raio, value)));
    const delta = p.map((value, axis) => value - inner[axis]);
    const length = Math.hypot(...delta);
    const rounded = length > 1e-8 ? inner.map((value, axis) => value + delta[axis] * raio / length) : p;
    const key = rounded.map((value) => Math.round(value * 1e6)).join(',');
    if (mapa.has(key)) return mapa.get(key);
    const index = vertices.length / 3;
    vertices.push(...rounded);
    mapa.set(key, index);
    return index;
  };
  for (const face of faces) {
    const rows = grade[face.u];
    const columns = grade[face.v];
    const grid = rows.map((u) => columns.map((v) => {
      const p = [0, 0, 0];
      p[face.eixo] = face.sinal * metade[face.eixo];
      p[face.u] = u;
      p[face.v] = v;
      return vertexIndex(p);
    }));
    for (let i = 0; i < rows.length - 1; i++) {
      for (let j = 0; j < columns.length - 1; j++) {
        const a = grid[i][j], b = grid[i + 1][j], c = grid[i + 1][j + 1], d = grid[i][j + 1];
        const triangles = face.inverter ? [a, c, b, a, d, c] : [a, b, c, a, c, d];
        for (let k = 0; k < triangles.length; k += 3) {
          const tri = triangles.slice(k, k + 3);
          if (new Set(tri).size === 3) indices.push(...tri);
        }
      }
    }
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function geometryCaixa(T, pai, dimensoes) {
  const key = `caixa:${dimensoes.map((d) => Number(d).toFixed(5)).join(':')}`;
  const cache = pai.userData.geometriasCaixa ?? (pai.userData.geometriasCaixa = new Map());
  if (!cache.has(key)) {
    const minimo = Math.min(...dimensoes);
    const geometry = minimo >= 0.14
      ? caixaSuave(T, dimensoes, Math.min(minimo * 0.24, 0.18))
      : new T.BoxGeometry(...dimensoes);
    cache.set(key, geometry);
  }
  return cache.get(key);
}

export function caixa(T, pai, nome, dimensoes, posicao, mat, rotacao = [0, 0, 0]) {
  const mesh = new T.Mesh(geometryCaixa(T, pai, dimensoes), mat);
  mesh.name = nome;
  mesh.position.set(...posicao);
  mesh.rotation.set(...rotacao);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  pai.add(mesh);
  return mesh;
}

export function cilindro(T, pai, nome, raioTopo, raioBase, altura, posicao, mat, segmentos = 24, aberto = false) {
  const mesh = new T.Mesh(
    new T.CylinderGeometry(raioTopo, raioBase, altura, Math.max(segmentos, 16), 1, aberto),
    mat,
  );
  mesh.name = nome;
  mesh.position.set(...posicao);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  pai.add(mesh);
  return mesh;
}

export function esfera(T, pai, nome, raio, posicao, mat, escala = [1, 1, 1], segmentos = 20) {
  const resolucao = Math.max(segmentos, 12);
  const mesh = new T.Mesh(new T.SphereGeometry(raio, resolucao, Math.max(10, Math.floor(resolucao * 0.68))), mat);
  mesh.name = nome;
  mesh.position.set(...posicao);
  mesh.scale.set(...escala);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  pai.add(mesh);
  return mesh;
}

export function cone(T, pai, nome, raioBase, altura, posicao, mat, segmentos = 12) {
  const mesh = new T.Mesh(new T.ConeGeometry(raioBase, altura, Math.max(segmentos, 16)), mat);
  mesh.name = nome;
  mesh.position.set(...posicao);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  pai.add(mesh);
  return mesh;
}

function criarMaterialAgua(T, { cor = '#278da3', rugosidade = 0.11, emissiva = '#062b38', intensidadeEmissiva = 0.012 } = {}) {
  const waterMaterial = new T.MeshPhysicalMaterial({
    color: cor, transparent: false, opacity: 1, side: T.DoubleSide, depthWrite: true,
    roughness: rugosidade, metalness: 0.015,
    clearcoat: 0.95, clearcoatRoughness: 0.05, reflectivity: 0.96, ior: 1.333,
    envMapIntensity: 2.4, emissive: emissiva, emissiveIntensity: intensidadeEmissiva,
  });
  waterMaterial.userData.reflectionProbe = true;
  waterMaterial.onBeforeCompile = (shader) => {
    shader.uniforms.uWaterTime = { value: 0 };
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <common>',
      '#include <common>\nuniform float uWaterTime;',
    );
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <normal_fragment_maps>',
      `#include <normal_fragment_maps>
      float ripplePhaseA = (vViewPosition.x * 7.2 + vViewPosition.y * 3.6) + uWaterTime * 1.25;
      float ripplePhaseB = (vViewPosition.x * 2.4 - vViewPosition.y * 8.6) - uWaterTime * 0.92;
      float ripplePhaseC = (vViewPosition.x + vViewPosition.y * 0.72) * 12.5 - uWaterTime * 1.55;
      vec3 waterMicroNormal = vec3(
        0.11 * cos(ripplePhaseA) + 0.055 * cos(ripplePhaseC),
        -0.13 * sin(ripplePhaseB) + 0.055 * cos(ripplePhaseC),
        0.0
      );
      normal = normalize(normal + waterMicroNormal);`,
    );
    waterMaterial.userData.shader = shader;
  };
  waterMaterial.customProgramCacheKey = () => 'water-micro-ripples-v1';
  return waterMaterial;
}

export function aguaOndulada(T, pai, nome, {
  largura = 4, profundidade = 2, posicao = [0, 0.05, 0], cor = '#278da3', opacidade = 0.94,
  rugosidade = 0.10, amplitude = 0.035, segmentosX = 48, segmentosZ = 32,
} = {}) {
  const geometry = new T.PlaneGeometry(largura, profundidade, segmentosX, segmentosZ);
  const positions = geometry.attributes.position;
  positions.setUsage(T.DynamicDrawUsage);
  const base = new Float32Array(positions.count * 2);
  for (let i = 0; i < positions.count; i++) {
    base[i * 2] = positions.getX(i);
    base[i * 2 + 1] = positions.getY(i);
  }
  const waterMaterial = criarMaterialAgua(T, { cor, rugosidade });
  const mesh = new T.Mesh(geometry, waterMaterial);
  mesh.name = nome;
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(...posicao);
  mesh.castShadow = false;
  mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  pai.add(mesh);
  return {
    mesh, material: waterMaterial,
    animar(t = 0, energia = 1) {
      const factor = Math.max(0, Math.min(1.5, energia));
      for (let i = 0; i < positions.count; i++) {
        const x = base[i * 2], z = -base[i * 2 + 1];
        const wave = 0.54 * Math.sin(x * 2.15 + t * 1.45) * Math.cos(z * 2.75 - t * 1.16)
          + 0.27 * Math.sin((x * 1.35 + z * 2.1) * 2.8 - t * 2.35)
          + 0.16 * Math.cos(x * 6.8 - z * 4.7 + t * 3.2);
        positions.setXYZ(i, x, base[i * 2 + 1], amplitude * factor * wave);
      }
      positions.needsUpdate = true;
      geometry.computeVertexNormals();
      if (waterMaterial.userData.shader) waterMaterial.userData.shader.uniforms.uWaterTime.value = t;
      waterMaterial.roughness = rugosidade + 0.035 * (0.5 + 0.5 * Math.sin(t * 1.3));
    },
  };
}

export function aguaEliptica(T, pai, nome, {
  raioX = 1.5, raioZ = 1, posicao = [0, 0.05, 0], cor = '#278da3', opacidade = 0.94,
  rugosidade = 0.12, amplitude = 0.025, aneis = 12, segmentos = 64,
  irregularidade = 0, centroOndas = null,
} = {}) {
  const geometry = new T.BufferGeometry();
  const positions = new Float32Array((1 + aneis * segmentos) * 3);
  const indices = [];
  const radial = new Float32Array(1 + aneis * segmentos);
  const angulos = new Float32Array(1 + aneis * segmentos);
  radial[0] = 0;
  for (let ring = 1; ring <= aneis; ring++) {
    const r = ring / aneis;
    for (let i = 0; i < segmentos; i++) {
      const index = 1 + (ring - 1) * segmentos + i;
      const angle = i / segmentos * Math.PI * 2;
      const shoreline = 1 + irregularidade * (
        0.54 * Math.sin(angle * 3.0 + 0.7)
        + 0.29 * Math.sin(angle * 5.0 - 1.1)
        + 0.17 * Math.cos(angle * 8.0 + 0.4)
      );
      positions[index * 3] = Math.cos(angle) * raioX * r * shoreline;
      positions[index * 3 + 1] = 0;
      positions[index * 3 + 2] = Math.sin(angle) * raioZ * r * shoreline;
      radial[index] = r;
      angulos[index] = angle;
    }
  }
  for (let i = 0; i < segmentos; i++) {
    const next = (i + 1) % segmentos;
    const a = 1 + i, b = 1 + next;
    indices.push(0, b, a);
  }
  for (let ring = 1; ring < aneis; ring++) {
    const inner = 1 + (ring - 1) * segmentos;
    const outer = 1 + ring * segmentos;
    for (let i = 0; i < segmentos; i++) {
      const next = (i + 1) % segmentos;
      const a = inner + i, b = inner + next, c = outer + next, d = outer + i;
      indices.push(a, c, d, a, b, c);
    }
  }
  const positionAttribute = new T.BufferAttribute(positions, 3);
  positionAttribute.setUsage(T.DynamicDrawUsage);
  geometry.setAttribute('position', positionAttribute);
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const waterMaterial = criarMaterialAgua(T, { cor, rugosidade });
  const mesh = new T.Mesh(geometry, waterMaterial);
  mesh.name = nome;
  mesh.position.set(...posicao);
  mesh.castShadow = false;
  mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  pai.add(mesh);
  return {
    mesh, material: waterMaterial,
    animar(t = 0, energia = 1) {
      const factor = Math.max(0, Math.min(1.5, energia));
      for (let i = 0; i < radial.length; i++) {
        const r = radial[i], angle = angulos[i];
        let wave;
        if (Array.isArray(centroOndas)) {
          const x = positions[i * 3], z = positions[i * 3 + 2];
          const dx = x - centroOndas[0], dz = z - centroOndas[1];
          const distance = Math.hypot(dx, dz);
          const bearing = Math.atan2(dz, dx);
          const attenuation = 0.18 + 0.82 * Math.exp(-distance * 0.42);
          wave = attenuation * (
            0.54 * Math.sin(distance * 12.5 - t * 3.6 + 0.48 * Math.sin(bearing * 2.0))
            + 0.25 * Math.sin(distance * 23.0 - t * 5.1 + bearing * 1.7)
          ) + 0.12 * Math.sin(x * 4.4 + z * 3.1 - t * 2.2);
        } else {
          wave = Math.sin(r * 17 - t * 2.0 + angle * 2.0) * (0.25 + 0.75 * r)
            + 0.35 * Math.cos(r * 27 + t * 1.35 - angle * 3.0) * r;
        }
        positions[i * 3 + 1] = amplitude * factor * wave;
      }
      positions.needsUpdate = true;
      geometry.computeVertexNormals();
      if (waterMaterial.userData.shader) waterMaterial.userData.shader.uniforms.uWaterTime.value = t;
      waterMaterial.roughness = rugosidade + 0.035 * (0.5 + 0.5 * Math.sin(t * 1.1));
    },
  };
}

export function luzPontual(T, pai, nome, {
  cor = '#ffc477', intensidade = 8, distancia = 7, decaimento = 2,
  posicao = [0, 1, 0], sombras = false, resolucaoSombras = 256,
} = {}) {
  const light = new T.PointLight(cor, intensidade, distancia, decaimento);
  light.name = nome;
  light.position.set(...posicao);
  light.castShadow = sombras;
  if (sombras) {
    light.shadow.mapSize.set(resolucaoSombras, resolucaoSombras);
    light.shadow.bias = -0.0002;
    light.shadow.normalBias = 0.025;
    light.shadow.camera.near = 0.08;
    light.shadow.camera.far = Math.max(2, distancia);
  }
  pai.add(light);
  return light;
}

export function toro(T, pai, nome, raio, espessura, posicao, mat, rotacao = [0, 0, 0], segmentos = 24) {
  const mesh = new T.Mesh(new T.TorusGeometry(raio, espessura, 8, segmentos), mat);
  mesh.name = nome;
  mesh.position.set(...posicao);
  mesh.rotation.set(...rotacao);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  pai.add(mesh);
  return mesh;
}

export function tuboEntre(T, pai, nome, inicio, fim, raio, mat, segmentos = 14, raioFim = raio) {
  const a = new T.Vector3(...inicio);
  const b = new T.Vector3(...fim);
  const vetor = new T.Vector3().subVectors(b, a);
  const comprimento = vetor.length();
  if (comprimento < 1e-5) throw new Error(`Tubo ${nome}: os pontos precisam ser diferentes`);
  const mesh = new T.Mesh(new T.CylinderGeometry(raioFim, raio, comprimento, segmentos), mat);
  mesh.name = nome;
  mesh.position.copy(a).add(b).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), vetor.normalize());
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  pai.add(mesh);
  return mesh;
}

export function tuboCurvo(T, pai, nome, pontos, raio, mat, segmentos = 36) {
  if (pontos.length < 2) throw new Error(`Tubo curvo ${nome}: informe ao menos dois pontos`);
  const curva = new T.CatmullRomCurve3(pontos.map((p) => new T.Vector3(...p)));
  const mesh = new T.Mesh(new T.TubeGeometry(curva, segmentos, raio, 10, false), mat);
  mesh.name = nome;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  pai.add(mesh);
  return mesh;
}

export function painel(T, pai, nome, largura, altura, posicao, mat, rotacao = [0, 0, 0]) {
  const mesh = new T.Mesh(new T.PlaneGeometry(largura, altura), mat);
  mesh.name = nome;
  mesh.position.set(...posicao);
  mesh.rotation.set(...rotacao);
  mesh.receiveShadow = true;
  pai.add(mesh);
  return mesh;
}

export function marcarSombras(raiz) {
  raiz.traverse((objeto) => {
    if (objeto.isMesh) {
      objeto.castShadow = true;
      objeto.receiveShadow = true;
    }
  });
  return raiz;
}
