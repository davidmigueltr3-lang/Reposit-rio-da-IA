// Material do estilo "espaço em código": cel-shading de 3 faixas (sombra, base, luz) com a regra do design.js do estúdio:
//   a sombra puxa para o ROXO (nunca preto) e a luz puxa para o QUENTE, mais uma luz de contorno (rim) fria e um brilho em faixa.
// É um ShaderMaterial AUTÔNOMO: não depende das luzes da cena, só de uma direção de luz compartilhada (LUZ). Por isso o mesmo modelo
// fica certo em qualquer cena; para combinar com a sua cena, chame definirLuz(x, y, z) UMA vez e todos os materiais seguem.
// Roda no Node sem navegador (não usa canvas nem textura), o que permite verificar os modelos sem GPU.
import * as THREE from 'three';
import { cor as resolverCor } from './paleta.js';

export const LUZ = new THREE.Vector3(-0.55, 0.8, 0.6).normalize(); // direção DE ONDE a luz vem (mundo); objeto único e compartilhado
export function definirLuz(x, y, z) { LUZ.set(x, y, z).normalize(); return LUZ; }

const ROXO = new THREE.Color('#3B1D7A'), QUENTE = new THREE.Color('#FFF0C8'), RIM = new THREE.Color('#9FD8FF');

const VERT = /* glsl */ `
varying vec3 vN; varying vec3 vV;
void main(){
  vec4 w = modelMatrix * vec4(position, 1.0);
  vN = normalize(mat3(modelMatrix) * normal);
  vV = normalize(cameraPosition - w.xyz);
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

const FRAG = /* glsl */ `
uniform vec3 uBase, uLuzCor, uSombraCor, uRim, uLuz;
uniform float uEmiss, uOp, uRimF, uSpec;
varying vec3 vN; varying vec3 vV;
void main(){
  vec3 N = normalize(vN);
  if (!gl_FrontFacing) N = -N;
  vec3 V = normalize(vV), L = normalize(uLuz);
  float d = dot(N, L) * 0.5 + 0.5;
  float w = 0.03;
  float s1 = smoothstep(0.30 - w, 0.30 + w, d);
  float s2 = smoothstep(0.74 - w, 0.74 + w, d);
  vec3 c = mix(uSombraCor, uBase, s1);
  c = mix(c, uLuzCor, s2);
  float f = pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 2.8);
  c += uRim * f * uRimF * (0.3 + 0.7 * s1);
  vec3 H = normalize(L + V);
  float sp = smoothstep(0.955, 0.975, dot(N, H)) * uSpec;
  c = mix(c, vec3(1.0, 0.98, 0.94), sp * 0.9);
  c = mix(c, uBase * 1.35 + vec3(0.08), uEmiss);
  gl_FragColor = vec4(c, uOp);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

// Material de estilo. opc: emissivo (0..1, brilha sem depender da luz), op (opacidade), espelho (0..1, brilho em faixa: vidro, metal),
// rim (0..1, força da luz de contorno), dupla (desenha os dois lados), roxo (0..1, quanto a sombra puxa para o roxo), quente (idem, luz).
export function matEstilo(corBase, opc = {}) {
  const base = new THREE.Color(resolverCor(corBase));
  const hsl = {}; base.getHSL(hsl);
  const sombra = base.clone().multiplyScalar(0.5).lerp(ROXO, opc.roxo ?? 0.42);
  const luz = base.clone().lerp(QUENTE, opc.quente ?? 0.2).multiplyScalar(1.12);
  const op = opc.op ?? 1;
  const m = new THREE.ShaderMaterial({
    vertexShader: VERT,
    fragmentShader: FRAG,
    transparent: op < 1,
    depthWrite: op >= 1,
    side: opc.dupla ? THREE.DoubleSide : THREE.FrontSide,
    uniforms: {
      uBase: { value: base }, uLuzCor: { value: luz }, uSombraCor: { value: sombra }, uRim: { value: RIM },
      uLuz: { value: LUZ }, // MESMO objeto em todos os materiais: definirLuz() move a luz de todos
      uEmiss: { value: opc.emissivo ?? 0 }, uOp: { value: op }, uRimF: { value: opc.rim ?? 0.55 }, uSpec: { value: opc.espelho ?? 0 },
    },
  });
  m.userData.estilo = true;
  return m;
}

// Brilho suave (lâmpada, farol, janela acesa, estrela): esfera aditiva cujo centro é claro e a borda some. Sem textura.
export function matBrilho(corBase, forca = 0.6) {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: VERT,
    fragmentShader: /* glsl */ `
      uniform vec3 uCor; uniform float uA; varying vec3 vN; varying vec3 vV;
      void main(){ float f = pow(clamp(dot(normalize(vN), normalize(vV)), 0.0, 1.0), 2.2); gl_FragColor = vec4(uCor * f * uA, f * uA); }`,
    uniforms: { uCor: { value: new THREE.Color(resolverCor(corBase)) }, uA: { value: forca } },
  });
}
