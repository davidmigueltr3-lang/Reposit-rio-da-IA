import assert from 'node:assert/strict';
import * as THREE from 'three';
import { criarPessoa } from './pessoas.mjs';
import { EXPRESSOES_NOVAS, EXPRESSOES_POR_ID, EXPRESSOES_ROSTO } from './expressoes.mjs';

assert.equal(EXPRESSOES_ROSTO.length, 44, 'catálogo mantém 13 expressões existentes e inclui 30 novas + automática');
assert.equal(EXPRESSOES_NOVAS.length, 30, 'trinta presets faciais novos');
assert.equal(new Set(EXPRESSOES_ROSTO.map(({ id }) => id)).size, EXPRESSOES_ROSTO.length, 'IDs únicos');
assert.equal(EXPRESSOES_ROSTO[0].id, 'automatica');
assert.equal(EXPRESSOES_POR_ID.automatica, null);
const mouths = new Set(['sorriso', 'neutra', 'triste', 'aberta', 'o', 'sorrisoLargo', 'tenso', 'grito', 'biquinho', 'sorrisoDentes', 'lingua']);
const faces = new Set();
for (const { id, nome, categoria, rosto } of EXPRESSOES_ROSTO.slice(1)) {
  assert(id && nome && categoria && rosto, 'preset com metadados e parâmetros faciais');
  assert(mouths.has(rosto.boca), `${id}: forma de boca implementada`);
  if (rosto.sobr !== undefined) assert(rosto.sobr >= -1 && rosto.sobr <= 1, `${id}: sobrancelha dentro da faixa`);
  if (rosto.olhar) assert(rosto.olhar.every((value) => Number.isFinite(value) && Math.abs(value) <= 1), `${id}: direção dos olhos válida`);
  if (rosto.piscar !== undefined) assert(rosto.piscar >= 0 && rosto.piscar <= 1, `${id}: piscar dentro da faixa`);
  faces.add(JSON.stringify(rosto));
}
assert.equal(faces.size, 43, 'cada expressão tem combinação facial própria');
const character = criarPessoa(THREE, { cabelo: 'curto', contorno: false, semente: 73 });
const mouthParts = character.cabeca.children.filter((node) => node.name === 'boca' || node.name.startsWith('boca-'));
assert(mouthParts.length >= 10, 'geometrias de boca distintas presentes no rosto');
for (const expression of EXPRESSOES_ROSTO) {
  character.expressar(expression.id);
  character.animar(1.25, 'parado', { yaw: 90 });
  const visibleMouths = mouthParts.filter((node) => node.visible);
  assert.equal(visibleMouths.length, 1, `${expression.id}: exatamente uma forma de boca ativa`);
  const applied = character.modeloVetorVivo.opcoes.rosto || {};
  if (expression.id === 'automatica') assert.deepEqual(applied, {}, 'automática devolve o controle facial à pose');
  else assert.deepEqual(applied, expression.rosto, `${expression.id}: controles aplicados pelo adaptador`);
  character.raiz.updateMatrixWorld(true);
  character.raiz.traverse((node) => node.matrixWorld.elements.forEach((value) => assert(Number.isFinite(value), `${expression.id}: matriz facial finita`)));
}
assert.throws(() => character.expressar('inexistente'), /Expressão inválida/);
console.log(JSON.stringify({ resultado: 'APROVADO', existentes: 13, novas: EXPRESSOES_NOVAS.length, totalPresets: EXPRESSOES_ROSTO.length, combinacoesDistintas: faces.size, presetsAplicados: EXPRESSOES_ROSTO.length, partesDeBoca: mouthParts.length }, null, 2));
