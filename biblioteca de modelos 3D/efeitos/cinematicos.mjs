const uniformColor = (THREE, value) => new THREE.Color(value ?? '#7ee8ff');
const finiteTime = (t) => {
  if (!Number.isFinite(t)) throw new TypeError('O tempo deve ser um número finito em segundos.');
  return t;
};
const vec3 = (THREE, value, fallback = [0, 0, 0]) => {
  if (value?.isVector3) return value.clone();
  const source = Array.isArray(value) ? value : fallback;
  return new THREE.Vector3(Number(source[0]) || 0, Number(source[1]) || 0, Number(source[2]) || 0);
};

/**
 * Ondas esféricas esquemáticas para visualizar a propagação do som em um meio.
 * `disparar(t, origem)` inicia um novo pulso; `animar(t)` recebe segundos absolutos.
 * Não calcula acústica, distância real nem propagação no vácuo.
 */
export function criarOndaPropagacao(THREE, {
  cor = '#72eaff',
  raioMaximo = 5.2,
  velocidadeVisual = 2.4,
  duracao = 3.2,
  quantidade = 5,
} = {}) {
  const root = new THREE.Group();
  root.name = 'ondas-de-propagacao-sonora-ilustrativas';
  const count = Math.max(1, Math.min(9, Math.floor(quantidade)));
  const geometry = new THREE.SphereGeometry(1, 20, 12);
  const ringGeometry = new THREE.TorusGeometry(1, 0.018, 6, 64);
  const color = uniformColor(THREE, cor);
  const groundRings = Array.from({ length: count }, (_, i) => {
    const ring = new THREE.Mesh(ringGeometry, new THREE.MeshBasicMaterial({
      color, transparent: true, opacity: 0, depthWrite: false, depthTest: true, side: THREE.DoubleSide, toneMapped: false,
    }));
    ring.name = `secao-da-frente-sonora-${i + 1}`;
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = -0.96;
    ring.renderOrder = 4;
    ring.visible = false;
    root.add(ring);
    return ring;
  });
  const shells = Array.from({ length: count }, (_, i) => {
    const material = new THREE.MeshBasicMaterial({
      color,
      wireframe: true,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      depthTest: true,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
    });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.name = `frente-sonora-${i + 1}`;
    mesh.renderOrder = 5;
    mesh.visible = false;
    root.add(mesh);
    return mesh;
  });
  let start = -Infinity;
  let active = false;
  const origin = new THREE.Vector3();
  const pulseSpacing = Math.min(0.28, duracao / Math.max(count * 1.5, 1));

  function disparar(t, position) {
    start = finiteTime(t);
    if (position !== undefined) origin.copy(vec3(THREE, position));
    root.position.copy(origin);
    active = true;
    root.visible = true;
    for (const shell of shells) shell.visible = true;
    for (const ring of groundRings) ring.visible = true;
    return { inicio: start, origem: origin.clone() };
  }

  function animar(t) {
    finiteTime(t);
    const elapsed = active ? Math.max(0, t - start) : Infinity;
    if (!active || elapsed > duracao) {
      active = false;
      root.visible = false;
      for (const shell of shells) shell.visible = false;
      for (const ring of groundRings) ring.visible = false;
      return { ativa: false, frentes: 0 };
    }
    let visible = 0;
    for (let i = 0; i < shells.length; i += 1) {
      const age = elapsed - i * pulseSpacing;
      const shell = shells[i];
      const ring = groundRings[i];
      if (age < 0) {
        shell.visible = false;
        ring.visible = false;
        continue;
      }
      const radius = Math.max(0.035, Math.min(raioMaximo, 0.34 + age * velocidadeVisual));
      const fade = Math.max(0, 1 - age / duracao);
      shell.scale.setScalar(radius);
      shell.material.opacity = 0.11 * fade * fade;
      shell.visible = fade > 0.015;
      ring.scale.setScalar(radius);
      ring.material.opacity = 0.38 * fade;
      ring.visible = fade > 0.015;
      if (shell.visible) visible += 1;
    }
    return { ativa: visible > 0, frentes: visible, raio: Math.min(raioMaximo, elapsed * velocidadeVisual) };
  }

  function dispose() {
    geometry.dispose();
    ringGeometry.dispose();
    for (const shell of shells) shell.material.dispose();
    for (const ring of groundRings) ring.material.dispose();
  }

  return { raiz: root, frentes: shells, secoes: groundRings, disparar, animar, dispose };
}

/**
 * Impacto gráfico não bélico: anel de contato, poeira, faíscas e flash curto.
 * Use `disparar(t, origem)` para reiniciar; posição/energia são só artísticas.
 */
export function criarImpactoCinematico(THREE, {
  cor = '#ffd38a',
  quantidade = 52,
  semente = 37,
  duracao = 1.15,
  gravidadeVisual = 2.9,
} = {}) {
  const root = new THREE.Group();
  root.name = 'impacto-visual-ilustrativo';
  const ringGeometry = new THREE.TorusGeometry(0.56, 0.065, 10, 64);
  const ringMaterial = new THREE.MeshBasicMaterial({
    color: '#fff0c3', transparent: true, opacity: 0, depthWrite: false, depthTest: false,
    side: THREE.DoubleSide, toneMapped: false,
  });
  const shock = new THREE.Mesh(ringGeometry, ringMaterial);
  shock.name = 'anel-de-impacto';
  shock.rotation.x = 0;
  shock.renderOrder = 5;
  shock.visible = false;
  root.add(shock);

  const count = Math.max(12, Math.min(160, Math.floor(quantidade)));
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const baseColor = uniformColor(THREE, cor);
  for (let i = 0; i < count; i += 1) {
    const hueShift = i % 4 === 0 ? new THREE.Color('#fff3ce') : baseColor;
    colors.set([hueShift.r, hueShift.g, hueShift.b], i * 3);
    sizes[i] = 0.55 + ((i * 17) % 13) / 16;
  }
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
  const sparkMaterial = new THREE.PointsMaterial({
    size: 0.16, vertexColors: true, transparent: true, opacity: 0,
    sizeAttenuation: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending,
    toneMapped: false,
  });
  const sparks = new THREE.Points(geometry, sparkMaterial);
  sparks.name = 'poeira-e-faíscas-gráficas';
  sparks.frustumCulled = false;
  sparks.visible = false;
  root.add(sparks);

  const dustMaterial = new THREE.MeshBasicMaterial({
    color: '#b2c0c7', transparent: true, opacity: 0, depthWrite: false, depthTest: false,
    toneMapped: false,
  });
  const dust = new THREE.Mesh(new THREE.SphereGeometry(0.34, 18, 12), dustMaterial);
  dust.name = 'nuvem-de-poeira';
  dust.scale.set(1.35, 0.5, 1.35);
  dust.visible = false;
  root.add(dust);
  const flash = new THREE.PointLight(cor, 0, 3.5, 2);
  flash.name = 'flash-de-contato';
  flash.position.y = 0.65;
  root.add(flash);

  const random01 = (n) => {
    const value = Math.sin((n + semente * 101) * 127.1) * 43758.5453123;
    return value - Math.floor(value);
  };
  const trajectories = Array.from({ length: count }, (_, i) => {
    const angle = random01(i + 1) * Math.PI * 2;
    const speed = 0.55 + random01(i + 31) * 2.25;
    return {
      vx: Math.cos(angle) * speed,
      vz: Math.sin(angle) * speed,
      vy: 0.58 + random01(i + 67) * 1.55,
      drag: 0.25 + random01(i + 89) * 0.38,
    };
  });
  let start = -Infinity;
  let active = false;

  function disparar(t, position, energy = 1) {
    start = finiteTime(t);
    if (position !== undefined) root.position.copy(vec3(THREE, position));
    const strength = Math.max(0.25, Math.min(1.5, Number(energy) || 1));
    root.scale.setScalar(strength);
    active = true;
    root.visible = true;
    shock.visible = true;
    sparks.visible = true;
    dust.visible = true;
    return { inicio: start, energia: strength };
  }

  function animar(t) {
    finiteTime(t);
    const elapsed = active ? Math.max(0, t - start) : Infinity;
    if (!active || elapsed >= duracao) {
      active = false;
      root.visible = false;
      shock.visible = sparks.visible = dust.visible = false;
      sparkMaterial.opacity = ringMaterial.opacity = dustMaterial.opacity = 0;
      flash.intensity = 0;
      return { ativo: false, progresso: 1 };
    }
    const progress = elapsed / duracao;
    const fade = 1 - progress;
    shock.scale.setScalar(0.85 + progress * 3.1);
    ringMaterial.opacity = Math.pow(fade, 1.7) * 0.92;
    sparkMaterial.opacity = Math.pow(fade, 0.7) * 0.95;
    dustMaterial.opacity = Math.sin(Math.PI * progress) * 0.22;
    dust.scale.set(0.55 + progress * 2.1, 0.30 + progress * 0.8, 0.55 + progress * 2.1);
    dust.position.y = -0.66 + progress * 0.35;
    flash.intensity = 5.5 * Math.exp(-elapsed * 13);
    flash.distance = 2.4 + progress * 2.2;

    const positionAttribute = geometry.getAttribute('position');
    for (let i = 0; i < trajectories.length; i += 1) {
      const path = trajectories[i];
      const tLocal = elapsed * (0.88 + path.drag * 0.22);
      const x = path.vx * tLocal;
      const z = path.vz * tLocal;
      const y = Math.max(0.025, path.vy * tLocal - 0.5 * gravidadeVisual * tLocal * tLocal);
      positionAttribute.setXYZ(i, x, y + 0.16, z);
    }
    positionAttribute.needsUpdate = true;
    geometry.computeBoundingSphere();
    return { ativo: true, progresso: Math.max(0, Math.min(1, progress)), particulas: count };
  }

  function dispose() {
    ringGeometry.dispose(); ringMaterial.dispose();
    geometry.dispose(); sparkMaterial.dispose();
    dust.geometry.dispose(); dustMaterial.dispose();
  }

  return { raiz: root, anel: shock, faíscas: sparks, poeira: dust, luz: flash, disparar, animar, dispose };
}

/**
 * Nuvem de partículas orbitais para celebrar, transicionar ou pontuar uma cena.
 * É independente do impacto: não cria anel de choque nem poeira de contato.
 */
export function criarNuvemParticulas(THREE, {
  cor = '#9cf1d2',
  quantidade = 88,
  semente = 41,
  duracao = 1.9,
} = {}) {
  const root = new THREE.Group();
  root.name = 'nuvem-orbital-de-particulas';
  root.visible = false;
  const count = Math.max(16, Math.min(180, Math.floor(quantidade)));
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  const palette = [uniformColor(THREE, cor), new THREE.Color('#82e7ff'), new THREE.Color('#d6a7ff'), new THREE.Color('#fff0c3')];
  for (let i = 0; i < count; i += 1) {
    const tint = palette[i % palette.length];
    colors.set([tint.r, tint.g, tint.b], i * 3);
  }
  geometry.attributes.color.needsUpdate = true;
  const material = new THREE.PointsMaterial({
    size: 0.15, vertexColors: true, transparent: true, opacity: 0,
    sizeAttenuation: true, depthWrite: false, depthTest: false,
    blending: THREE.AdditiveBlending, toneMapped: false,
  });
  const points = new THREE.Points(geometry, material);
  points.name = 'particulas-orbitais-multicoloridas';
  points.frustumCulled = false;
  points.renderOrder = 7;
  root.add(points);

  const random01 = (n) => {
    const value = Math.sin((n + semente * 131) * 91.73) * 24634.6345;
    return value - Math.floor(value);
  };
  const trajectories = Array.from({ length: count }, (_, i) => ({
    fase: random01(i + 1) * Math.PI * 2,
    raio: 0.3 + random01(i + 31) * 1.05,
    elevacao: 0.35 + random01(i + 61) * 1.1,
    giro: (i % 2 ? 1 : -1) * (0.9 + random01(i + 97) * 1.8),
    balanço: 0.025 + random01(i + 113) * 0.09,
  }));
  let start = -Infinity;
  let active = false;

  function disparar(t, position) {
    start = finiteTime(t);
    if (position !== undefined) root.position.copy(vec3(THREE, position));
    active = true;
    root.visible = true;
    points.visible = true;
    animar(start + Math.min(0.24, duracao * 0.12));
    return { inicio: start, particulas: count };
  }

  function animar(t) {
    finiteTime(t);
    const elapsed = active ? Math.max(0, t - start) : Infinity;
    if (!active || elapsed >= duracao) {
      active = false;
      root.visible = false;
      points.visible = false;
      material.opacity = 0;
      return { ativa: false, progresso: 1, particulas: 0 };
    }
    const progress = elapsed / duracao;
    const fade = 1 - progress;
    material.opacity = Math.pow(fade, 1.35) * 0.95;
    const position = geometry.getAttribute('position');
    for (let i = 0; i < trajectories.length; i += 1) {
      const path = trajectories[i];
      const angle = path.fase + path.giro * progress;
      const radius = 0.06 + path.raio * progress;
      position.setXYZ(
        i,
        Math.cos(angle) * radius,
        path.elevacao * progress + Math.sin(angle * 2) * path.balanço,
        Math.sin(angle) * radius,
      );
    }
    position.needsUpdate = true;
    geometry.computeBoundingSphere();
    return { ativa: true, progresso: progress, particulas: count };
  }

  function dispose() { geometry.dispose(); material.dispose(); }
  return { raiz: root, pontos: points, disparar, animar, dispose };
}

const beamVertexShader = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;
const beamFragmentShader = `
  uniform vec3 uColor;
  uniform float uTime;
  uniform float uPower;
  varying vec2 vUv;
  void main() {
    float x = abs(vUv.x - 0.5) * 2.0;
    float taper = mix(0.55, 0.045, vUv.y);
    float body = 1.0 - smoothstep(taper * 0.58, taper, x);
    float core = exp(-x * x * 26.0) * 0.34;
    float fadeEnds = smoothstep(0.0, 0.12, vUv.y) * (1.0 - smoothstep(0.78, 1.0, vUv.y));
    float shimmer = 0.91 + 0.09 * sin(uTime * 4.2 + vUv.y * 9.0);
    float alpha = (body * 0.26 + core) * fadeEnds * uPower * shimmer;
    vec3 color = uColor * (0.82 + core * 1.8);
    gl_FragColor = vec4(color, alpha);
  }
`;

/** Shader de feixe volumétrico estilizado + spotlight físico opcional para sombras reais. */
export function criarFeixeCinematico(THREE, {
  cor = '#ffd69a',
  intensidade = 1.3,
  largura = 3.8,
  altura = 4.8,
  comSpotlight = true,
} = {}) {
  const root = new THREE.Group();
  root.name = 'feixe-de-luz-cinematico';
  const color = uniformColor(THREE, cor);
  const material = new THREE.ShaderMaterial({
    uniforms: { uColor: { value: color }, uTime: { value: 0 }, uPower: { value: intensidade } },
    vertexShader: beamVertexShader,
    fragmentShader: beamFragmentShader,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
  });
  const geometry = new THREE.PlaneGeometry(largura, altura);
  const beam = new THREE.Mesh(geometry, material);
  beam.name = 'shader-feixe-volumetrico';
  beam.position.y = altura / 2;
  beam.renderOrder = 4;
  root.add(beam);

  let spotlight = null;
  if (comSpotlight && THREE.SpotLight) {
    spotlight = new THREE.SpotLight(color, 22, altura * 2.6, Math.PI / 5, 0.58, 1.3);
    spotlight.name = 'spotlight-com-sombra';
    spotlight.position.set(0, altura * 0.88, 0.12);
    spotlight.target.position.set(0, 0, 0);
    spotlight.castShadow = true;
    spotlight.shadow.mapSize.set(1024, 1024);
    spotlight.shadow.bias = -0.00012;
    spotlight.shadow.normalBias = 0.025;
    root.add(spotlight, spotlight.target);
  }
  let visible = true;
  function animar(t, power = intensidade) {
    finiteTime(t);
    material.uniforms.uTime.value = t;
    const bounded = Math.max(0, Math.min(2.8, Number(power) || 0));
    material.uniforms.uPower.value = bounded;
    if (spotlight) spotlight.intensity = bounded > 0 ? bounded * 12 : 0;
    return { intensidade: bounded, visivel: visible && bounded > 0 };
  }
  function configurar({ ativo, cor: nextColor, intensidade: nextIntensity } = {}) {
    if (typeof ativo === 'boolean') {
      visible = ativo;
      root.visible = ativo;
    }
    if (nextColor) {
      color.set(nextColor);
      material.uniforms.uColor.value = color;
      spotlight?.color.set(nextColor);
    }
    if (Number.isFinite(nextIntensity)) animar(0, nextIntensity);
  }
  function dispose() { geometry.dispose(); material.dispose(); }
  return { raiz: root, feixe: beam, spotlight, material, animar, configurar, dispose };
}

const backdropVertexShader = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;
const backdropFragmentShader = `
  uniform float uTime;
  uniform vec3 uDeep;
  uniform vec3 uMid;
  uniform vec3 uWarm;
  uniform vec3 uCool;
  varying vec2 vUv;
  float softGlow(vec2 p, vec2 center, vec2 scale) {
    vec2 d = (p - center) * scale;
    return exp(-dot(d, d) * 2.1);
  }
  void main() {
    vec2 uv = vUv;
    float horizon = smoothstep(0.0, 1.0, uv.y);
    vec3 base = mix(uDeep, uMid, horizon * 0.9);
    vec2 warmCenter = vec2(0.32 + 0.06 * sin(uTime * 0.13), 0.78);
    vec2 coolCenter = vec2(0.72 + 0.05 * cos(uTime * 0.11), 0.62);
    float warm = softGlow(uv, warmCenter, vec2(2.0, 1.3));
    float cool = softGlow(uv, coolCenter, vec2(1.7, 1.5));
    float vignette = 1.0 - smoothstep(0.18, 1.05, length((uv - 0.5) * vec2(1.05, 0.92)));
    float grain = 0.008 * sin(uv.y * 170.0 + uTime * 0.08) * sin(uv.x * 120.0);
    vec3 color = base + uWarm * warm * 0.25 + uCool * cool * 0.20 + vec3(grain);
    color *= 0.72 + 0.28 * vignette;
    gl_FragColor = vec4(color, 1.0);
  }
`;

/** Shader de ambiente: gradientes de luz âmbar/ciano e vinheta animada, sem textura externa. */
export function criarShaderAmbiente(THREE, {
  profundo = '#071523',
  medio = '#18334b',
  quente = '#ffbd78',
  frio = '#66dfff',
  largura = 28,
  altura = 16,
} = {}) {
  const material = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uDeep: { value: uniformColor(THREE, profundo) },
      uMid: { value: uniformColor(THREE, medio) },
      uWarm: { value: uniformColor(THREE, quente) },
      uCool: { value: uniformColor(THREE, frio) },
    },
    vertexShader: backdropVertexShader,
    fragmentShader: backdropFragmentShader,
    depthWrite: false,
    side: THREE.DoubleSide,
    toneMapped: false,
  });
  const geometry = new THREE.PlaneGeometry(largura, altura);
  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = 'fundo-com-shader-de-luz-cinematica';
  mesh.frustumCulled = false;
  function animar(t) { material.uniforms.uTime.value = finiteTime(t); }
  function dispose() { geometry.dispose(); material.dispose(); }
  return { mesh, material, animar, dispose };
}

const shadowVertexShader = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;
const shadowFragmentShader = `
  uniform vec3 uColor;
  uniform float uOpacity;
  uniform vec2 uShape;
  varying vec2 vUv;
  void main() {
    vec2 p = (vUv - 0.5) * 2.0;
    float d = length(p * uShape);
    float alpha = (1.0 - smoothstep(0.12, 1.02, d)) * exp(-d * 0.72) * uOpacity;
    gl_FragColor = vec4(uColor, alpha);
  }
`;

/** Sombra de contato com queda gaussiana em shader; complemento, não substituto da shadow map. */
export function criarSombraSuave(THREE, {
  cor = '#020810',
  opacidade = 0.62,
  largura = 2.2,
  profundidade = 1.45,
  achatamento = 1.0,
} = {}) {
  const material = new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: uniformColor(THREE, cor) },
      uOpacity: { value: Math.max(0, Math.min(1, opacidade)) },
      uShape: { value: new THREE.Vector2(1, Math.max(0.15, Math.min(2, achatamento))) },
    },
    vertexShader: shadowVertexShader,
    fragmentShader: shadowFragmentShader,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    toneMapped: false,
  });
  const geometry = new THREE.PlaneGeometry(largura, profundidade);
  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = 'sombra-de-contato-em-shader';
  mesh.rotation.x = -Math.PI / 2;
  mesh.renderOrder = 2;
  function configurar({ opacidade: value, achatamento: aspect } = {}) {
    if (Number.isFinite(value)) material.uniforms.uOpacity.value = Math.max(0, Math.min(1, value));
    if (Number.isFinite(aspect)) material.uniforms.uShape.value.y = Math.max(0.15, Math.min(2, aspect));
  }
  function dispose() { geometry.dispose(); material.dispose(); }
  return { mesh, material, configurar, dispose };
}

/** Composição reutilizável de palco: fundo, ondas, impacto, feixe e sombra shader. */
export function criarKitEfeitosCinematicos(THREE, options = {}) {
  const ambiente = criarShaderAmbiente(THREE, options.ambiente);
  const ondas = criarOndaPropagacao(THREE, options.ondas);
  const impacto = criarImpactoCinematico(THREE, options.impacto);
  const particulas = criarNuvemParticulas(THREE, options.particulas);
  const feixe = criarFeixeCinematico(THREE, options.feixe);
  const sombra = criarSombraSuave(THREE, options.sombra);
  return {
    ambiente, ondas, impacto, particulas, feixe, sombra,
    dispose() { ambiente.dispose(); ondas.dispose(); impacto.dispose(); particulas.dispose(); feixe.dispose(); sombra.dispose(); },
  };
}
