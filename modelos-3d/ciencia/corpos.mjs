// Modelos de ciência em alta qualidade para Three.js: astronomia, foguetes e satélites.
// Convenções iguais às outras coleções: criarX(THREE, opções) devolve { raiz, animar(t), ... }.
// Y é para cima, escalas são ilustrativas (não proporcionais entre si), tempo em segundos.
// Nada aqui precisa de texturas externas: o detalhe vem de shaders procedurais e de geometria densa.

// ---------- utilidades ----------

/** Gerador pseudoaleatório determinístico (mulberry32): mesma semente, mesmo modelo. */
export function aleatorio(semente = 1) {
  let a = semente >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function validarNumero(nome, valor, min, max) {
  if (!Number.isFinite(valor) || valor < min || valor > max) {
    throw new RangeError(`${nome} deve ficar entre ${min} e ${max}`);
  }
}

// Ruído de valor 3D com fBm, em GLSL. Compartilhado pelos shaders de Terra, Sol e planetas.
const GLSL_RUIDO = /* glsl */ `
  float hash(vec3 p) {
    p = fract(p * 0.3183099 + vec3(0.1, 0.2, 0.3));
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }
  float ruido(vec3 x) {
    vec3 i = floor(x), f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
      mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y),
      f.z);
  }
  float fbm(vec3 p) {
    float s = 0.0, a = 0.5;
    for (int i = 0; i < 6; i++) { s += a * ruido(p); p = p * 2.03 + vec3(7.1, 3.7, 5.3); a *= 0.5; }
    return s;
  }
`;

const VERTEX_ESFERA = /* glsl */ `
  varying vec3 vObj;
  varying vec3 vNormalMundo;
  varying vec3 vPosMundo;
  void main() {
    vObj = position;
    vNormalMundo = normalize(mat3(modelMatrix) * normal);
    vec4 pm = modelMatrix * vec4(position, 1.0);
    vPosMundo = pm.xyz;
    gl_Position = projectionMatrix * viewMatrix * pm;
  }
`;

/** Descarta geometrias e materiais de uma raiz (chame ao remover o modelo da cena). */
export function descartar(raiz) {
  raiz.traverse((o) => {
    o.geometry?.dispose?.();
    const m = o.material;
    if (Array.isArray(m)) m.forEach((x) => x.dispose?.()); else m?.dispose?.();
  });
}

// ---------- Terra ----------

/**
 * Terra com continentes procedurais, oceanos com brilho especular, calotas de gelo,
 * luzes de cidades no lado escuro, camada de nuvens e atmosfera.
 * Opções: { raio=1, luz=[5,2,3] (direção do Sol), nuvens=true, semente=1 }
 * Extras: configurarLuz([x,y,z]), animar(t) gira a Terra e as nuvens em velocidades distintas.
 */
export function criarTerra(T, { raio = 1, luz = [5, 2, 3], nuvens = true, semente = 1 } = {}) {
  validarNumero('raio', raio, 0.01, 1000);
  const raiz = new T.Group();
  raiz.name = 'terra';
  const dirLuz = new T.Vector3(...luz).normalize();
  const uniforms = { luz: { value: dirLuz }, semente: { value: semente * 11.7 } };

  const planeta = new T.Mesh(
    new T.SphereGeometry(raio, 128, 96),
    new T.ShaderMaterial({
      uniforms,
      vertexShader: VERTEX_ESFERA,
      fragmentShader: /* glsl */ `
        uniform vec3 luz; uniform float semente;
        varying vec3 vObj; varying vec3 vNormalMundo; varying vec3 vPosMundo;
        ${GLSL_RUIDO}
        void main() {
          vec3 p = normalize(vObj);
          float continente = fbm(p * 2.4 + semente) + 0.35 * fbm(p * 7.0 + semente);
          float terra = smoothstep(0.62, 0.66, continente);
          float lat = abs(p.y);
          float umidade = fbm(p * 4.0 + 13.0);
          // oceano: raso perto da costa, fundo longe
          vec3 oceano = mix(vec3(0.02, 0.10, 0.28), vec3(0.05, 0.36, 0.55), smoothstep(0.50, 0.64, continente));
          // terra: deserto/savana/floresta conforme umidade e latitude
          vec3 solo = mix(vec3(0.62, 0.52, 0.30), vec3(0.14, 0.38, 0.14), smoothstep(0.35, 0.65, umidade));
          solo = mix(solo, vec3(0.45, 0.42, 0.38), smoothstep(0.62, 0.8, fbm(p * 9.0)) * 0.6);
          vec3 cor = mix(oceano, solo, terra);
          float gelo = smoothstep(0.80, 0.88, lat + (fbm(p * 6.0) - 0.5) * 0.12);
          cor = mix(cor, vec3(0.93, 0.96, 1.0), gelo);
          vec3 n = normalize(vNormalMundo);
          vec3 v = normalize(cameraPosition - vPosMundo);
          float d = dot(n, luz);
          float dia = smoothstep(-0.08, 0.25, d);
          // brilho especular só no oceano
          vec3 h = normalize(luz + v);
          float spec = pow(max(dot(n, h), 0.0), 90.0) * (1.0 - terra) * (1.0 - gelo) * 0.9;
          vec3 lado = cor * (0.04 + 0.96 * max(d, 0.0)) + vec3(spec);
          // luzes de cidades: pontos quentes na terra do lado escuro
          float cidades = step(0.80, ruido(p * 70.0)) * terra * (1.0 - gelo) * smoothstep(0.55, 0.85, umidade + 0.2);
          vec3 noite = cor * 0.03 + vec3(1.0, 0.72, 0.3) * cidades * 0.9;
          vec3 saida = mix(noite, lado, dia);
          // escurecimento sutil na borda do disco
          saida *= 0.75 + 0.25 * pow(max(dot(n, v), 0.0), 0.35);
          gl_FragColor = vec4(saida, 1.0);
          #include <colorspace_fragment>
        }
      `,
    })
  );
  planeta.name = 'terra-superficie';
  raiz.add(planeta);

  let camadaNuvens = null;
  if (nuvens) {
    camadaNuvens = new T.Mesh(
      new T.SphereGeometry(raio * 1.012, 96, 72),
      new T.ShaderMaterial({
        uniforms: { luz: uniforms.luz, semente: uniforms.semente },
        transparent: true,
        depthWrite: false,
        vertexShader: VERTEX_ESFERA,
        fragmentShader: /* glsl */ `
          uniform vec3 luz; uniform float semente;
          varying vec3 vObj; varying vec3 vNormalMundo;
          ${GLSL_RUIDO}
          void main() {
            vec3 p = normalize(vObj);
            float c = fbm(p * 3.2 + semente * 2.0 + vec3(0.0, p.y * 2.0, 0.0));
            float a = smoothstep(0.52, 0.78, c);
            float d = max(dot(normalize(vNormalMundo), luz), 0.0);
            vec3 cor = vec3(1.0) * (0.06 + 0.94 * d);
            gl_FragColor = vec4(cor, a * 0.92);
            #include <colorspace_fragment>
          }
        `,
      })
    );
    camadaNuvens.name = 'terra-nuvens';
    raiz.add(camadaNuvens);
  }

  const atmosfera = new T.Mesh(
    new T.SphereGeometry(raio * 1.09, 96, 72),
    new T.ShaderMaterial({
      uniforms: { luz: uniforms.luz, kmax: { value: Math.sqrt(1 - 1 / (1.09 * 1.09)) } },
      transparent: true,
      depthWrite: false,
      side: T.BackSide,
      blending: T.AdditiveBlending,
      vertexShader: VERTEX_ESFERA,
      fragmentShader: /* glsl */ `
        uniform vec3 luz; uniform float kmax;
        varying vec3 vNormalMundo; varying vec3 vPosMundo;
        void main() {
          vec3 n = normalize(vNormalMundo);
          vec3 v = normalize(cameraPosition - vPosMundo);
          // face de trás da casca: brilho máximo junto ao limbo do planeta, zero na borda externa
          float borda = pow(clamp(-dot(n, v) / kmax, 0.0, 1.0), 2.2);
          float sol = smoothstep(-0.3, 0.5, dot(-n, luz));
          gl_FragColor = vec4(vec3(0.25, 0.55, 1.0) * borda * (0.15 + 0.85 * sol) * 1.4, borda);
          #include <colorspace_fragment>
        }
      `,
    })
  );
  atmosfera.name = 'terra-atmosfera';
  raiz.add(atmosfera);

  function configurarLuz(direcao) {
    dirLuz.set(...direcao).normalize();
  }
  function animar(t) {
    if (!Number.isFinite(t)) throw new Error('Tempo inválido');
    planeta.rotation.y = t * 0.15;
    if (camadaNuvens) camadaNuvens.rotation.y = t * 0.19;
  }
  animar(0);
  return { raiz, planeta, nuvens: camadaNuvens, atmosfera, configurarLuz, animar };
}

// ---------- Lua ----------

/**
 * Lua com crateras reais na geometria (deslocamento de vértices), mares escuros e relevo fino.
 * Opções: { raio=1, crateras=90, semente=7, detalhe=6 (resolução da malha, 2 a 7) }
 */
export function criarLua(T, { raio = 1, crateras = 90, semente = 7, detalhe = 6 } = {}) {
  validarNumero('raio', raio, 0.01, 1000);
  validarNumero('crateras', crateras, 0, 400);
  validarNumero('detalhe', detalhe, 2, 7);
  const rnd = aleatorio(semente);
  // esfera indexada (normais suaves); a resolução cresce com `detalhe`
  const geo = new T.SphereGeometry(1, 40 * Math.round(detalhe), 20 * Math.round(detalhe));
  const pos = geo.attributes.position;
  const lista = [];
  for (let i = 0; i < crateras; i++) {
    const u = rnd() * 2 - 1, a = rnd() * Math.PI * 2, r = Math.sqrt(1 - u * u);
    // muitas crateras pequenas e poucas grandes
    const tam = 0.03 + Math.pow(rnd(), 2.6) * 0.30;
    lista.push({ x: r * Math.cos(a), y: u, z: r * Math.sin(a), tam });
  }
  // mares: manchas escuras e suaves
  const mares = [0, 1, 2, 3, 4].map(() => {
    const u = rnd() * 1.2 - 0.6, a = rnd() * Math.PI * 2, r = Math.sqrt(1 - u * u);
    return { x: r * Math.cos(a), y: u, z: r * Math.sin(a), tam: 0.35 + rnd() * 0.3 };
  });
  const cores = new Float32Array(pos.count * 3);
  const v = new T.Vector3();
  const ruidoBarato = (x, y, z) => Math.sin(x * 23.1 + Math.sin(y * 17.3 + z * 11.7)) * Math.sin(z * 19.7 + x * 7.3) * 0.5 + 0.5;
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i).normalize();
    let desloc = (ruidoBarato(v.x, v.y, v.z) - 0.5) * 0.012;
    let sombra = 0;
    for (const c of lista) {
      const d = Math.acos(Math.min(1, v.x * c.x + v.y * c.y + v.z * c.z)) / c.tam;
      if (d < 1.0) { // fundo da cratera
        const f = 1 - d * d;
        desloc -= f * c.tam * 0.22;
        sombra += f * 0.35;
      } else if (d < 1.28) { // borda elevada
        const f = 1 - (d - 1.0) / 0.28;
        desloc += f * f * c.tam * 0.06;
      }
    }
    let mare = 0;
    for (const m of mares) {
      const d = Math.acos(Math.min(1, v.x * m.x + v.y * m.y + v.z * m.z)) / m.tam;
      if (d < 1) mare = Math.max(mare, 1 - d * d);
    }
    mare *= 0.5 + 0.5 * ruidoBarato(v.x * 2, v.y * 2, v.z * 2);
    const base = 0.66 + (ruidoBarato(v.x * 6, v.y * 6, v.z * 6) - 0.5) * 0.10;
    const tom = Math.max(0.18, base - mare * 0.28 - Math.min(sombra, 0.3));
    cores[i * 3] = tom; cores[i * 3 + 1] = tom * 0.99; cores[i * 3 + 2] = tom * 0.96;
    v.multiplyScalar(raio * (1 + desloc));
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  geo.setAttribute('color', new T.BufferAttribute(cores, 3));
  geo.computeVertexNormals();
  const malha = new T.Mesh(geo, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.96, metalness: 0 }));
  malha.name = 'lua-superficie';
  const raiz = new T.Group();
  raiz.name = 'lua';
  raiz.add(malha);
  function animar(t) {
    if (!Number.isFinite(t)) throw new Error('Tempo inválido');
    malha.rotation.y = t * 0.05;
  }
  animar(0);
  return { raiz, superficie: malha, animar };
}

// ---------- Sol ----------

/**
 * Sol com granulação animada em shader, manchas, e coroa em camadas aditivas.
 * Emite luz própria (não precisa de luzes na cena); `luz` é uma PointLight já posicionada no centro.
 * Opções: { raio=1, intensidadeLuz=3 }
 */
export function criarSol(T, { raio = 1, intensidadeLuz = 3 } = {}) {
  validarNumero('raio', raio, 0.01, 1000);
  const raiz = new T.Group();
  raiz.name = 'sol';
  const uniforms = { tempo: { value: 0 } };
  const superficie = new T.Mesh(
    new T.SphereGeometry(raio, 96, 72),
    new T.ShaderMaterial({
      uniforms,
      vertexShader: VERTEX_ESFERA,
      fragmentShader: /* glsl */ `
        uniform float tempo;
        varying vec3 vObj; varying vec3 vNormalMundo; varying vec3 vPosMundo;
        ${GLSL_RUIDO}
        void main() {
          vec3 p = normalize(vObj);
          float g = fbm(p * 6.0 + vec3(0.0, tempo * 0.12, 0.0));
          float g2 = fbm(p * 14.0 - vec3(tempo * 0.08, 0.0, 0.0));
          float calor = clamp(0.55 * g + 0.45 * g2, 0.0, 1.0);
          vec3 cor = mix(vec3(0.85, 0.22, 0.02), vec3(1.0, 0.62, 0.10), smoothstep(0.25, 0.6, calor));
          cor = mix(cor, vec3(1.0, 0.95, 0.65), smoothstep(0.6, 0.85, calor));
          // manchas solares escuras
          float mancha = smoothstep(0.70, 0.78, fbm(p * 2.2 + 3.0)) * (1.0 - smoothstep(0.5, 0.8, abs(p.y)));
          cor = mix(cor, vec3(0.25, 0.06, 0.0), mancha * 0.85);
          vec3 v = normalize(cameraPosition - vPosMundo);
          float mu = max(dot(normalize(vNormalMundo), v), 0.0);
          cor *= 0.55 + 0.45 * pow(mu, 0.6); // escurecimento de borda
          gl_FragColor = vec4(cor * 1.25, 1.0);
          #include <colorspace_fragment>
        }
      `,
    })
  );
  superficie.name = 'sol-superficie';
  raiz.add(superficie);

  const coroas = [];
  [[1.12, 0.55], [1.32, 0.28], [1.7, 0.12]].forEach(([escala, forca], i) => {
    const m = new T.Mesh(
      new T.SphereGeometry(raio * escala, 64, 48),
      new T.ShaderMaterial({
        transparent: true, depthWrite: false, side: T.BackSide, blending: T.AdditiveBlending,
        uniforms: { forca: { value: forca }, kmax: { value: Math.sqrt(1 - 1 / (escala * escala)) } },
        vertexShader: VERTEX_ESFERA,
        fragmentShader: /* glsl */ `
          uniform float forca, kmax;
          varying vec3 vNormalMundo; varying vec3 vPosMundo;
          void main() {
            vec3 v = normalize(cameraPosition - vPosMundo);
            // face de trás da casca: k vai de 0 (borda externa) a 1 (borda do disco solar)
            float k = clamp(-dot(normalize(vNormalMundo), v) / kmax, 0.0, 1.0);
            float b = pow(k, 2.6);
            gl_FragColor = vec4(vec3(1.0, 0.55, 0.12) * b * forca * 2.2, b * forca);
            #include <colorspace_fragment>
          }
        `,
      })
    );
    m.name = `sol-coroa-${i}`;
    coroas.push(m);
    raiz.add(m);
  });

  const luz = new T.PointLight('#fff1d6', intensidadeLuz, 0, 0);
  luz.name = 'sol-luz';
  raiz.add(luz);
  function animar(t) {
    if (!Number.isFinite(t)) throw new Error('Tempo inválido');
    uniforms.tempo.value = t;
    coroas.forEach((c, i) => c.scale.setScalar(1 + 0.015 * Math.sin(t * (1.1 + i * 0.4) + i)));
  }
  animar(0);
  return { raiz, superficie, coroas, luz, animar };
}

// ---------- Planeta com anéis ----------

/**
 * Gigante gasoso com faixas e anéis translúcidos com divisões.
 * Opções: { raio=1, aneis=true, inclinacao=26 (graus), corA='#d9b88a', corB='#a8774a', semente=3 }
 */
export function criarPlanetaAnelado(T, { raio = 1, aneis = true, inclinacao = 26, corA = '#d9b88a', corB = '#a8774a', semente = 3 } = {}) {
  validarNumero('raio', raio, 0.01, 1000);
  validarNumero('inclinacao', inclinacao, -90, 90);
  const raiz = new T.Group();
  raiz.name = 'planeta-anelado';
  const sistema = new T.Group();
  sistema.rotation.z = (inclinacao * Math.PI) / 180;
  raiz.add(sistema);
  const luz = new T.Vector3(5, 2, 4).normalize();
  const planeta = new T.Mesh(
    new T.SphereGeometry(raio, 96, 72),
    new T.ShaderMaterial({
      uniforms: { luz: { value: luz }, corA: { value: new T.Color(corA) }, corB: { value: new T.Color(corB) }, semente: { value: semente * 5.3 } },
      vertexShader: VERTEX_ESFERA,
      fragmentShader: /* glsl */ `
        uniform vec3 luz, corA, corB; uniform float semente;
        varying vec3 vObj; varying vec3 vNormalMundo;
        ${GLSL_RUIDO}
        void main() {
          vec3 p = normalize(vObj);
          float turbulencia = fbm(vec3(p.x * 3.0, p.y * 1.2, p.z * 3.0) + semente) - 0.5;
          float faixa = 0.5 + 0.5 * sin((p.y + turbulencia * 0.35) * 26.0);
          faixa = mix(faixa, 0.5 + 0.5 * sin((p.y + turbulencia * 0.2) * 61.0), 0.35);
          vec3 cor = mix(corB, corA, faixa);
          cor *= 0.9 + 0.2 * fbm(p * 12.0 + semente);
          float d = max(dot(normalize(vNormalMundo), luz), 0.0);
          gl_FragColor = vec4(cor * (0.05 + 0.95 * d), 1.0);
          #include <colorspace_fragment>
        }
      `,
    })
  );
  planeta.name = 'planeta-superficie';
  sistema.add(planeta);

  let aneisMalha = null;
  if (aneis) {
    const interno = raio * 1.35, externo = raio * 2.35;
    const g = new T.RingGeometry(interno, externo, 160, 1);
    // UV radial: u vai de 0 (interno) a 1 (externo), para o shader desenhar as faixas
    const p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, (Math.hypot(p.getX(i), p.getY(i)) - interno) / (externo - interno), 0.5);
    aneisMalha = new T.Mesh(
      g,
      new T.ShaderMaterial({
        transparent: true, side: T.DoubleSide, depthWrite: false,
        uniforms: { cor: { value: new T.Color(corA).lerp(new T.Color('#f2e7d0'), 0.5) } },
        vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
        fragmentShader: /* glsl */ `
          uniform vec3 cor; varying vec2 vUv;
          float h(float x){ return fract(sin(x * 127.1) * 43758.5453); }
          void main() {
            float u = vUv.x;
            float banda = u * 38.0;
            float a0 = h(floor(banda)), a1 = h(floor(banda) + 1.0);
            float fino = mix(a0, a1, smoothstep(0.0, 1.0, fract(banda))) * 0.7 + 0.3;
            float grosso = 0.65 + 0.35 * sin(u * 17.0);
            float densidade = fino * grosso;
            // divisão de Cassini e bordas suaves
            densidade *= 1.0 - smoothstep(0.50, 0.53, u) * (1.0 - smoothstep(0.58, 0.61, u));
            densidade *= smoothstep(0.0, 0.05, u) * (1.0 - smoothstep(0.93, 1.0, u));
            gl_FragColor = vec4(cor * (0.7 + 0.5 * fino), densidade * 0.88);
            #include <colorspace_fragment>
          }
        `,
      })
    );
    aneisMalha.rotation.x = -Math.PI / 2;
    aneisMalha.name = 'planeta-aneis';
    sistema.add(aneisMalha);
  }
  function animar(t) {
    if (!Number.isFinite(t)) throw new Error('Tempo inválido');
    planeta.rotation.y = t * 0.1;
  }
  animar(0);
  return { raiz, planeta, aneis: aneisMalha, animar };
}

// ---------- Foguete ----------

/**
 * Foguete de lançamento com corpo, ogiva, janelas, aletas, bocal e chama animada.
 * Opções: { altura=4, corCorpo='#f2f2ee', corDetalhe='#d6402f', aletas=4 }
 * Extras: chama (grupo), ligarMotor(boolean), animar(t) cintila a chama. Base em Y=0, ponta em +Y.
 */
export function criarFoguete(T, { altura = 4, corCorpo = '#f2f2ee', corDetalhe = '#d6402f', aletas = 4 } = {}) {
  validarNumero('altura', altura, 0.1, 1000);
  validarNumero('aletas', aletas, 2, 8);
  const raiz = new T.Group();
  raiz.name = 'foguete';
  const r = altura * 0.11;
  const matCorpo = new T.MeshStandardMaterial({ color: corCorpo, roughness: 0.35, metalness: 0.25 });
  const matDetalhe = new T.MeshStandardMaterial({ color: corDetalhe, roughness: 0.4, metalness: 0.2 });
  const matMetal = new T.MeshStandardMaterial({ color: '#3b3f46', roughness: 0.35, metalness: 0.85 });
  const matVidro = new T.MeshStandardMaterial({ color: '#7fc6e8', roughness: 0.05, metalness: 0.3, emissive: '#1b4a66', emissiveIntensity: 0.5 });

  // corpo por revolução: perfil (raio, y) com ogiva suave
  const perfil = [];
  const hCorpo = altura * 0.66, hOgiva = altura * 0.26;
  perfil.push(new T.Vector2(r * 0.78, altura * 0.08));
  perfil.push(new T.Vector2(r, altura * 0.10));
  perfil.push(new T.Vector2(r, altura * 0.08 + hCorpo));
  for (let i = 1; i <= 24; i++) { // ogiva tangente
    const s = i / 24;
    perfil.push(new T.Vector2(r * Math.sqrt(Math.max(0, 1 - Math.pow(s, 1.8))), altura * 0.08 + hCorpo + s * hOgiva));
  }
  const corpo = new T.Mesh(new T.LatheGeometry(perfil, 64), matCorpo);
  corpo.name = 'foguete-corpo';
  raiz.add(corpo);

  // ogiva pintada: mesma curva, só a parte de cima
  const perfilOgiva = perfil.filter((p) => p.y >= altura * 0.08 + hCorpo + hOgiva * 0.35).map((p) => new T.Vector2(p.x * 1.004, p.y));
  const ogiva = new T.Mesh(new T.LatheGeometry(perfilOgiva, 64), matDetalhe);
  ogiva.name = 'foguete-ogiva';
  raiz.add(ogiva);

  for (const y of [0.30, 0.62]) { // faixas pintadas
    const faixa = new T.Mesh(new T.CylinderGeometry(r * 1.006, r * 1.006, altura * 0.035, 64, 1, true), matDetalhe);
    faixa.position.y = altura * (0.08 + y * 0.66);
    raiz.add(faixa);
  }
  // janelas com aro metálico
  for (const y of [0.55, 0.40]) {
    const aro = new T.Mesh(new T.TorusGeometry(r * 0.27, r * 0.05, 16, 40), matMetal);
    aro.position.set(0, altura * (0.08 + y * 0.66) + altura * 0.1, r * 0.99);
    const vidro = new T.Mesh(new T.CircleGeometry(r * 0.25, 32), matVidro);
    vidro.position.copy(aro.position);
    vidro.position.z += r * 0.012;
    raiz.add(aro, vidro);
  }
  // aletas extrudadas
  const forma = new T.Shape();
  const fl = r * 1.7, fa = altura * 0.24;
  forma.moveTo(0, 0); forma.lineTo(fl, -fa * 0.12); forma.lineTo(fl, fa * 0.30); forma.lineTo(0, fa); forma.lineTo(0, 0);
  const geoAleta = new T.ExtrudeGeometry(forma, { depth: r * 0.09, bevelEnabled: true, bevelSize: r * 0.02, bevelThickness: r * 0.02, bevelSegments: 2 });
  for (let i = 0; i < aletas; i++) {
    const pivo = new T.Group();
    pivo.rotation.y = (i / aletas) * Math.PI * 2;
    const aleta = new T.Mesh(geoAleta, matDetalhe);
    aleta.position.set(r * 0.92, altura * 0.07, -r * 0.045);
    pivo.add(aleta);
    raiz.add(pivo);
  }
  // bocal
  const bocal = new T.Mesh(new T.CylinderGeometry(r * 0.55, r * 0.34, altura * 0.075, 40, 1, true), matMetal);
  bocal.material.side = T.DoubleSide;
  bocal.position.y = altura * 0.045;
  bocal.name = 'foguete-bocal';
  raiz.add(bocal);

  // chama: dois cones aditivos (núcleo claro, envoltório alaranjado)
  const chama = new T.Group();
  chama.name = 'foguete-chama';
  const mkChama = (raioC, compr, cor, op) => {
    const m = new T.Mesh(
      new T.ConeGeometry(raioC, compr, 32, 1, true),
      new T.MeshBasicMaterial({ color: cor, transparent: true, opacity: op, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide })
    );
    m.rotation.x = Math.PI; // ponta para baixo
    m.position.y = -compr / 2;
    return m;
  };
  chama.add(mkChama(r * 0.5, altura * 0.42, '#ff8a1f', 0.55), mkChama(r * 0.28, altura * 0.28, '#fff2b0', 0.85));
  chama.position.y = altura * 0.015;
  raiz.add(chama);

  let ligado = true;
  function ligarMotor(v) { ligado = !!v; chama.visible = ligado; }
  function animar(t) {
    if (!Number.isFinite(t)) throw new Error('Tempo inválido');
    if (!ligado) return;
    const f = 1 + 0.12 * Math.sin(t * 38) + 0.08 * Math.sin(t * 61 + 1.3);
    chama.scale.set(1 + 0.05 * Math.sin(t * 47), f, 1 + 0.05 * Math.cos(t * 53));
  }
  animar(0);
  return { raiz, corpo, chama, ligarMotor, animar };
}

// ---------- Satélite ----------

/**
 * Satélite com corpo revestido de manta dourada, painéis solares com células, antena parabólica e mastro.
 * Opções: { tamanho=1, corPainel='#1d3f8f' }
 * animar(t): painéis acompanham o Sol (giro lento) e a antena varre.
 */
export function criarSatelite(T, { tamanho = 1, corPainel = '#1d3f8f' } = {}) {
  validarNumero('tamanho', tamanho, 0.01, 1000);
  const raiz = new T.Group();
  raiz.name = 'satelite';
  const s = tamanho;
  const ouro = new T.MeshStandardMaterial({ color: '#d9ac3c', roughness: 0.38, metalness: 0.45 });
  const prata = new T.MeshStandardMaterial({ color: '#c9ced6', roughness: 0.35, metalness: 0.5 });
  const escuro = new T.MeshStandardMaterial({ color: '#2a2d33', roughness: 0.5, metalness: 0.6 });

  const corpo = new T.Mesh(new T.BoxGeometry(1.1 * s, 1.0 * s, 1.1 * s), ouro);
  corpo.name = 'satelite-corpo';
  raiz.add(corpo);
  // placas de cantoneira
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const c = new T.Mesh(new T.BoxGeometry(0.06 * s, 1.04 * s, 0.06 * s), prata);
    c.position.set(sx * 0.55 * s, 0, sz * 0.55 * s);
    raiz.add(c);
  }
  // painéis com grade de células por shader
  const matPainel = new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms: { cor: { value: new T.Color(corPainel) } },
    vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: /* glsl */ `
      uniform vec3 cor; varying vec2 vUv;
      void main() {
        vec2 g = vUv * vec2(12.0, 5.0);
        vec2 f = abs(fract(g) - 0.5) * 2.0;
        float linha = smoothstep(0.88, 0.97, max(f.x, f.y));
        float brilho = 0.75 + 0.25 * sin(vUv.x * 9.0 + vUv.y * 4.0);
        vec3 c = mix(cor * brilho, vec3(0.75, 0.78, 0.85), linha * 0.8);
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }
    `,
  });
  const paineis = new T.Group();
  paineis.name = 'satelite-paineis';
  for (const lado of [-1, 1]) {
    const braco = new T.Mesh(new T.CylinderGeometry(0.035 * s, 0.035 * s, 0.5 * s, 12), prata);
    braco.rotation.z = Math.PI / 2;
    braco.position.x = lado * 0.8 * s;
    const painel = new T.Mesh(new T.PlaneGeometry(2.4 * s, 1.0 * s), matPainel);
    painel.rotation.x = Math.PI / 2;
    painel.position.x = lado * 2.2 * s;
    const moldura = new T.Mesh(new T.BoxGeometry(2.46 * s, 0.03 * s, 1.06 * s), prata);
    moldura.position.copy(painel.position);
    moldura.position.y -= 0.02 * s;
    paineis.add(braco, painel, moldura);
  }
  raiz.add(paineis);

  // antena parabólica
  const antena = new T.Group();
  antena.name = 'satelite-antena';
  const prato = new T.Mesh(
    new T.SphereGeometry(0.42 * s, 40, 16, 0, Math.PI * 2, 0, Math.PI * 0.38),
    new T.MeshStandardMaterial({ color: '#e8eaee', roughness: 0.3, metalness: 0.7, side: T.DoubleSide })
  );
  prato.rotation.x = Math.PI; // abertura para cima
  const haste = new T.Mesh(new T.CylinderGeometry(0.02 * s, 0.02 * s, 0.4 * s, 10), escuro);
  haste.position.y = 0.2 * s;
  const foco = new T.Mesh(new T.SphereGeometry(0.045 * s, 12, 10), escuro);
  foco.position.y = 0.43 * s;
  prato.position.y = 0.0;
  const mastro = new T.Mesh(new T.CylinderGeometry(0.05 * s, 0.07 * s, 0.35 * s, 16), prata);
  mastro.position.y = 0.67 * s;
  antena.add(mastro);
  const bracoAntena = new T.Group();
  bracoAntena.position.y = 0.85 * s;
  bracoAntena.add(prato, haste, foco);
  antena.add(bracoAntena);
  raiz.add(antena);

  // bocais de manobra
  for (const sx of [-1, 1]) {
    const b = new T.Mesh(new T.CylinderGeometry(0.04 * s, 0.07 * s, 0.14 * s, 12), escuro);
    b.position.set(sx * 0.58 * s, -0.5 * s, 0);
    b.rotation.z = sx * 0.5;
    raiz.add(b);
  }
  function animar(t) {
    if (!Number.isFinite(t)) throw new Error('Tempo inválido');
    paineis.rotation.x = Math.sin(t * 0.25) * 0.35;
    bracoAntena.rotation.y = t * 0.6;
    bracoAntena.rotation.z = Math.sin(t * 0.8) * 0.18;
  }
  animar(0);
  return { raiz, corpo, paineis, antena: bracoAntena, animar };
}

// ---------- Átomo ----------

/**
 * Modelo planetário de átomo: núcleo de prótons e nêutrons, órbitas inclinadas e elétrons em movimento.
 * Opções: { protons=6, neutrons=6, eletrons=6, escala=1 }  (elétrons distribuídos em camadas 2, 8, 18...)
 * Ilustrativo: elétrons não orbitam assim na física quântica (nuvem de probabilidade).
 */
export function criarAtomo(T, { protons = 6, neutrons = 6, eletrons = protons, escala = 1 } = {}) {
  validarNumero('protons', protons, 1, 60);
  validarNumero('neutrons', neutrons, 0, 100);
  validarNumero('eletrons', eletrons, 0, 60);
  validarNumero('escala', escala, 0.01, 1000);
  const raiz = new T.Group();
  raiz.name = 'atomo';
  const nucleo = new T.Group();
  nucleo.name = 'atomo-nucleo';
  const total = protons + neutrons;
  const rNuc = 0.1 * Math.cbrt(total) * escala + 0.06 * escala;
  const rParticula = rNuc * 0.52 / Math.cbrt(Math.max(total, 1)) * 1.9;
  const matP = new T.MeshStandardMaterial({ color: '#e0463a', roughness: 0.3, metalness: 0.1 });
  const matN = new T.MeshStandardMaterial({ color: '#9ea4ad', roughness: 0.3, metalness: 0.1 });
  const geoP = new T.SphereGeometry(rParticula, 28, 20);
  const aurea = Math.PI * (3 - Math.sqrt(5));
  // alterna próton/nêutron para misturar; sobras do tipo mais numeroso ficam no fim
  const tipos = [];
  for (let p = 0, n = 0; p + n < total;) {
    if (p < protons && (p <= n || n >= neutrons)) { tipos.push(true); p++; } else { tipos.push(false); n++; }
  }
  for (let i = 0; i < total; i++) { // espiral de Fibonacci para empacotar partículas
    const y = total === 1 ? 0 : 1 - (i / (total - 1)) * 2;
    const rr = Math.sqrt(Math.max(0, 1 - y * y));
    const a = i * aurea;
    const raioLocal = total === 1 ? 0 : rNuc * 0.62 * (0.55 + 0.45 * ((i * 7) % 5) / 4);
    const m = new T.Mesh(geoP, tipos[i] ? matP : matN);
    m.position.set(Math.cos(a) * rr * raioLocal, y * raioLocal, Math.sin(a) * rr * raioLocal);
    nucleo.add(m);
  }
  raiz.add(nucleo);

  // camadas 2, 8, 18, 32
  const capacidade = [2, 8, 18, 32, 32];
  const camadas = [];
  let restante = eletrons, k = 0;
  while (restante > 0 && k < capacidade.length) {
    const n = Math.min(capacidade[k], restante);
    camadas.push(n);
    restante -= n;
    k++;
  }
  const matE = new T.MeshStandardMaterial({ color: '#4aa8ff', emissive: '#1d6fd1', emissiveIntensity: 0.9, roughness: 0.2, metalness: 0.2 });
  const geoE = new T.SphereGeometry(0.055 * escala, 20, 14);
  const orbitas = [];
  camadas.forEach((n, ci) => {
    const raioOrb = (0.75 + ci * 0.55) * escala;
    const grupo = new T.Group();
    grupo.rotation.set((ci * 0.9 + 0.4) % Math.PI, ci * 1.3, ci * 0.5);
    const anel = new T.Mesh(
      new T.TorusGeometry(raioOrb, 0.006 * escala, 8, 160),
      new T.MeshBasicMaterial({ color: '#8fb8e8', transparent: true, opacity: 0.45 })
    );
    anel.rotation.x = Math.PI / 2;
    grupo.add(anel);
    const particulas = [];
    for (let i = 0; i < n; i++) {
      const e = new T.Mesh(geoE, matE);
      grupo.add(e);
      particulas.push({ malha: e, fase: (i / n) * Math.PI * 2 });
    }
    orbitas.push({ grupo, particulas, raioOrb, velocidade: 1.8 / (1 + ci * 0.55) });
    raiz.add(grupo);
  });

  function animar(t) {
    if (!Number.isFinite(t)) throw new Error('Tempo inválido');
    nucleo.rotation.y = t * 0.4;
    for (const o of orbitas) {
      for (const p of o.particulas) {
        const a = p.fase + t * o.velocidade;
        p.malha.position.set(Math.cos(a) * o.raioOrb, 0, Math.sin(a) * o.raioOrb);
      }
    }
  }
  animar(0);
  return { raiz, nucleo, orbitas, camadas, animar };
}

// ---------- DNA ----------

/**
 * Dupla hélice de DNA com esqueleto açúcar-fosfato e pares de bases (A–T, G–C) coloridos.
 * Opções: { pares=24, voltas=2.4, altura=6, raio=0.5, semente=5 }
 * Eixo da hélice em Y, centrada na origem. animar(t) gira devagar.
 */
export function criarDNA(T, { pares = 24, voltas = 2.4, altura = 6, raio = 0.5, semente = 5 } = {}) {
  validarNumero('pares', pares, 2, 400);
  validarNumero('voltas', voltas, 0.25, 40);
  validarNumero('altura', altura, 0.1, 1000);
  validarNumero('raio', raio, 0.01, 100);
  const rnd = aleatorio(semente);
  const raiz = new T.Group();
  raiz.name = 'dna';
  const hel = new T.Group();
  raiz.add(hel);
  const matFita = [new T.MeshStandardMaterial({ color: '#3b82d6', roughness: 0.3, metalness: 0.2 }), new T.MeshStandardMaterial({ color: '#2fbf8b', roughness: 0.3, metalness: 0.2 })];
  const base = { A: '#e8453c', T: '#f2c230', G: '#3aa655', C: '#8e56d6' };
  const parBases = [['A', 'T'], ['T', 'A'], ['G', 'C'], ['C', 'G']];
  const ponto = (i, fita) => {
    const u = i / (pares - 1);
    const a = u * voltas * Math.PI * 2 + fita * Math.PI;
    return new T.Vector3(Math.cos(a) * raio, (u - 0.5) * altura, Math.sin(a) * raio);
  };
  const rEsf = raio * 0.2;
  const geoEsf = new T.SphereGeometry(rEsf, 20, 14);
  for (let f = 0; f < 2; f++) {
    const pts = [];
    for (let i = 0; i <= (pares - 1) * 6; i++) pts.push(ponto(i / 6, f).clone());
    const tubo = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), pares * 10, rEsf * 0.5, 10, false), matFita[f]);
    tubo.name = `dna-fita-${f}`;
    hel.add(tubo);
    for (let i = 0; i < pares; i++) {
      const e = new T.Mesh(geoEsf, matFita[f]);
      e.position.copy(ponto(i, f));
      hel.add(e);
    }
  }
  const geoMetade = new T.CylinderGeometry(rEsf * 0.55, rEsf * 0.55, 1, 12);
  const pares_ = [];
  for (let i = 0; i < pares; i++) {
    const [b1, b2] = parBases[Math.floor(rnd() * 4)];
    const a = ponto(i, 0), b = ponto(i, 1);
    const meio = a.clone().add(b).multiplyScalar(0.5);
    for (const [ini, letra] of [[a, b1], [b, b2]]) {
      const fim = meio;
      const comp = ini.distanceTo(fim);
      const m = new T.Mesh(geoMetade, new T.MeshStandardMaterial({ color: base[letra], roughness: 0.35, metalness: 0.1 }));
      m.scale.y = comp;
      m.position.copy(ini).add(fim).multiplyScalar(0.5);
      m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), fim.clone().sub(ini).normalize());
      m.userData.base = letra;
      hel.add(m);
    }
    pares_.push([b1, b2]);
  }
  function animar(t) {
    if (!Number.isFinite(t)) throw new Error('Tempo inválido');
    hel.rotation.y = t * 0.5;
  }
  animar(0);
  return { raiz, helice: hel, pares: pares_, animar };
}

// ---------- Célula ----------

/**
 * Célula animal em corte: membrana translúcida, citoplasma, núcleo com nucléolo,
 * mitocôndrias com cristas, complexo de Golgi, retículo, lisossomos e ribossomos.
 * Opções: { raio=2, mitocondrias=6, semente=9 } — escala didática, não real.
 */
export function criarCelula(T, { raio = 2, mitocondrias = 6, semente = 9 } = {}) {
  validarNumero('raio', raio, 0.1, 1000);
  validarNumero('mitocondrias', mitocondrias, 0, 30);
  const rnd = aleatorio(semente);
  const raiz = new T.Group();
  raiz.name = 'celula';
  const membrana = new T.Mesh(
    new T.SphereGeometry(raio, 64, 48),
    new T.MeshPhysicalMaterial({ color: '#f3a6b8', transparent: true, opacity: 0.22, roughness: 0.2, metalness: 0, clearcoat: 1, side: T.DoubleSide, depthWrite: false })
  );
  membrana.name = 'celula-membrana';
  raiz.add(membrana);
  const citoplasma = new T.Mesh(new T.SphereGeometry(raio * 0.985, 48, 36), new T.MeshStandardMaterial({ color: '#ffd9e1', transparent: true, opacity: 0.12, roughness: 1, depthWrite: false }));
  raiz.add(citoplasma);

  const nucleo = new T.Group();
  nucleo.name = 'celula-nucleo';
  nucleo.add(new T.Mesh(new T.SphereGeometry(raio * 0.36, 48, 36), new T.MeshStandardMaterial({ color: '#7a5bd0', roughness: 0.45, metalness: 0.05 })));
  const nucleolo = new T.Mesh(new T.SphereGeometry(raio * 0.12, 28, 20), new T.MeshStandardMaterial({ color: '#3b2a86', roughness: 0.5 }));
  nucleolo.position.set(raio * 0.1, raio * 0.08, raio * 0.28);
  nucleo.add(nucleolo);
  nucleo.position.set(-raio * 0.15, raio * 0.1, 0);
  raiz.add(nucleo);

  const livre = [];
  const posicaoLivre = (min, max) => {
    for (let tent = 0; tent < 60; tent++) {
      const u = rnd() * 2 - 1, a = rnd() * Math.PI * 2, r = Math.sqrt(1 - u * u), d = (min + rnd() * (max - min)) * raio;
      const p = new T.Vector3(r * Math.cos(a) * d, u * d, r * Math.sin(a) * d);
      if (p.distanceTo(nucleo.position) > raio * 0.55 && livre.every((q) => q.distanceTo(p) > raio * 0.24)) { livre.push(p); return p; }
    }
    return new T.Vector3(raio * 0.7, 0, 0);
  };
  // mitocôndrias: cápsulas com cristas internas visíveis por corte
  const matMito = new T.MeshStandardMaterial({ color: '#e8793a', roughness: 0.4 });
  const matCrista = new T.MeshStandardMaterial({ color: '#a8421d', roughness: 0.6 });
  const mitos = [];
  for (let i = 0; i < mitocondrias; i++) {
    const g = new T.Group();
    const corpo = new T.Mesh(new T.CapsuleGeometry(raio * 0.055, raio * 0.13, 8, 24), matMito);
    g.add(corpo);
    for (let k = -2; k <= 2; k++) {
      const c = new T.Mesh(new T.TorusGeometry(raio * 0.05, raio * 0.008, 8, 20), matCrista);
      c.rotation.x = Math.PI / 2; c.position.y = k * raio * 0.05;
      g.add(c);
    }
    g.position.copy(posicaoLivre(0.45, 0.85));
    g.rotation.set(rnd() * 3, rnd() * 3, rnd() * 3);
    mitos.push(g);
    raiz.add(g);
  }
  // Golgi: pilha de discos achatados
  const golgi = new T.Group();
  golgi.name = 'celula-golgi';
  const matGolgi = new T.MeshStandardMaterial({ color: '#f0c640', roughness: 0.45 });
  for (let i = 0; i < 5; i++) {
    const d = new T.Mesh(new T.TorusGeometry(raio * (0.2 - i * 0.012), raio * 0.022, 12, 40, Math.PI * 1.35), matGolgi);
    d.position.y = i * raio * 0.06;
    d.rotation.x = Math.PI / 2;
    golgi.add(d);
  }
  golgi.position.set(raio * 0.45, -raio * 0.35, raio * 0.1);
  golgi.rotation.z = 0.4;
  raiz.add(golgi);
  // lisossomos e vesículas
  const matLis = new T.MeshStandardMaterial({ color: '#53c28b', roughness: 0.3 });
  const geoLis = new T.SphereGeometry(raio * 0.05, 18, 14);
  for (let i = 0; i < 8; i++) {
    const m = new T.Mesh(geoLis, matLis);
    m.position.copy(posicaoLivre(0.4, 0.9));
    raiz.add(m);
  }
  // retículo endoplasmático: curva tubular enrolada ao redor do núcleo
  const pts = [];
  for (let i = 0; i < 90; i++) {
    const a = i * 0.45, r0 = raio * (0.46 + 0.04 * Math.sin(i * 0.7));
    pts.push(new T.Vector3(nucleo.position.x + Math.cos(a) * r0, nucleo.position.y + Math.sin(i * 0.31) * raio * 0.3, Math.sin(a) * r0));
  }
  const reticulo = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 240, raio * 0.011, 8, false), new T.MeshStandardMaterial({ color: '#6ec6e0', roughness: 0.4 }));
  reticulo.name = 'celula-reticulo';
  raiz.add(reticulo);
  // ribossomos: pontos pequenos instanciados
  const nRib = 160;
  const rib = new T.InstancedMesh(new T.SphereGeometry(raio * 0.012, 8, 6), new T.MeshStandardMaterial({ color: '#2d4a8a' }), nRib);
  const mat4 = new T.Matrix4();
  for (let i = 0; i < nRib; i++) {
    const u = rnd() * 2 - 1, a = rnd() * Math.PI * 2, r = Math.sqrt(1 - u * u), d = (0.4 + rnd() * 0.55) * raio;
    mat4.setPosition(r * Math.cos(a) * d, u * d, r * Math.sin(a) * d);
    rib.setMatrixAt(i, mat4);
  }
  rib.name = 'celula-ribossomos';
  raiz.add(rib);

  function animar(t) {
    if (!Number.isFinite(t)) throw new Error('Tempo inválido');
    raiz.rotation.y = t * 0.12;
    const respira = 1 + 0.012 * Math.sin(t * 1.4);
    membrana.scale.setScalar(respira);
    mitos.forEach((m, i) => { m.rotation.y += 0.0015 * (i % 2 ? 1 : -1); });
  }
  animar(0);
  return { raiz, membrana, nucleo, mitocondrias: mitos, golgi, animar };
}
