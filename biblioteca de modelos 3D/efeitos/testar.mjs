import assert from 'node:assert/strict';
import * as THREE from '../../espaco-em-codigo-main/estudio/motor3d/node_modules/three/build/three.module.js';
import {
  criarOndaPropagacao,
  criarImpactoCinematico,
  criarNuvemParticulas,
  criarFeixeCinematico,
  criarShaderAmbiente,
  criarSombraSuave,
  criarKitEfeitosCinematicos,
} from './cinematicos.mjs';

function verificarVertices(root) {
  let meshes = 0;
  root.traverse((object) => {
    if (!object.isMesh && !object.isPoints) return;
    meshes += 1;
    const position = object.geometry?.getAttribute('position');
    if (!position) return;
    for (let i = 0; i < position.count; i += 1) {
      assert(Number.isFinite(position.getX(i)) && Number.isFinite(position.getY(i)) && Number.isFinite(position.getZ(i)), `vértice finito em ${object.name || object.type}`);
    }
  });
  return meshes;
}

const ondas = criarOndaPropagacao(THREE, { quantidade: 5, duracao: 3, velocidadeVisual: 2 });
assert.equal(ondas.frentes.length, 5);
assert.deepEqual(ondas.animar(0), { ativa: false, frentes: 0 });
ondas.disparar(2, [1.5, 1, -0.5]);
assert.equal(ondas.raiz.visible, true);
const waveState = ondas.animar(2.55);
assert.equal(waveState.ativa, true);
assert(waveState.frentes > 0);
assert(Math.abs(ondas.raiz.position.x - 1.5) < 1e-6);
assert(ondas.frentes[0].scale.x > 0.5);
assert.deepEqual(ondas.animar(6), { ativa: false, frentes: 0 });

const impacto = criarImpactoCinematico(THREE, { quantidade: 64, semente: 17 });
impacto.disparar(1, [0.25, 0.12, 0.4], 1.2);
const impactState = impacto.animar(1.22);
assert.equal(impactState.ativo, true);
assert.equal(impactState.particulas, 64);
assert(impacto.luz.intensity > 0);
assert(verificarVertices(impacto.raiz) >= 3);
assert.deepEqual(impacto.animar(3), { ativo: false, progresso: 1 });
assert.equal(impacto.raiz.visible, false);

const nuvem = criarNuvemParticulas(THREE, { quantidade: 88, semente: 29, duracao: 1.9 });
assert.deepEqual(nuvem.animar(0), { ativa: false, progresso: 1, particulas: 0 });
nuvem.disparar(1, [-0.4, 1.2, 0.3]);
assert(nuvem.pontos.material.opacity > 0.1, 'o estouro é visível já no acionamento');
const cloudState = nuvem.animar(1.45);
assert.equal(cloudState.ativa, true);
assert.equal(cloudState.particulas, 88);
assert.equal(nuvem.pontos.visible, true);
assert(verificarVertices(nuvem.raiz) > 0);
assert.deepEqual(nuvem.animar(3), { ativa: false, progresso: 1, particulas: 0 });
assert.equal(nuvem.raiz.visible, false);

const feixe = criarFeixeCinematico(THREE, { intensidade: 0.8, comSpotlight: true });
assert(feixe.material.isShaderMaterial);
assert(feixe.spotlight?.isSpotLight);
assert.equal(feixe.animar(1.25, 1.4).intensidade, 1.4);
feixe.configurar({ cor: '#82e7ff', ativo: false });
assert.equal(feixe.raiz.visible, false);
assert.equal(feixe.material.uniforms.uColor.value.getHexString(), '82e7ff');

const ambiente = criarShaderAmbiente(THREE);
ambiente.animar(4.2);
assert.equal(ambiente.material.uniforms.uTime.value, 4.2);
const sombra = criarSombraSuave(THREE);
sombra.configurar({ opacidade: 0.32, achatamento: 0.8 });
assert.equal(sombra.material.uniforms.uOpacity.value, 0.32);
assert(verificarVertices(ambiente.mesh) > 0 && verificarVertices(sombra.mesh) > 0);

const kit = criarKitEfeitosCinematicos(THREE, { ondas: { quantidade: 3 }, particulas: { quantidade: 32 } });
kit.ondas.disparar(0, [0, 1, 0]);
assert(kit.ondas.animar(0.1).ativa);
kit.particulas.disparar(0, [0, 1, 0]);
assert.equal(kit.particulas.animar(0.25).particulas, 32);
assert(verificarVertices(kit.impacto.raiz) > 0 && verificarVertices(kit.particulas.raiz) > 0);
kit.dispose();
ondas.dispose(); impacto.dispose(); nuvem.dispose(); feixe.dispose(); ambiente.dispose(); sombra.dispose();

console.log(JSON.stringify({ resultado: 'APROVADO', frentesSonoras: 5, particulasDeImpacto: 64, particulasOrbitais: 88, efeitoDeParticulasIndependente: true, shaderFeixe: true, shaderAmbiente: true, sombraSuave: true, kitComposto: true }, null, 2));
