// Apenas para testes Node: resolve o pacote "three" sem precisar de import map.
// Ordem: variável THREE_PATH (arquivo three.module.js) > node_modules da pasta modelos-3d.
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import { existsSync } from 'node:fs';

const raizModelos = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');

function localizarThree() {
  if (process.env.THREE_PATH) return pathToFileURL(path.resolve(process.env.THREE_PATH)).href;
  // Sobe a partir da pasta modelos-3d procurando node_modules/three (não depende do cwd).
  for (let dir = raizModelos; ; dir = path.dirname(dir)) {
    const arq = path.join(dir, 'node_modules', 'three', 'build', 'three.module.js');
    if (existsSync(arq)) return pathToFileURL(arq).href;
    if (path.dirname(dir) === dir) break;
  }
  throw new Error('Three.js não encontrado. Rode "npm install" em modelos-3d/ ou defina THREE_PATH.');
}

export async function resolve(specifier, context, nextResolve) {
  if (specifier === 'three') return { url: localizarThree(), shortCircuit: true };
  return nextResolve(specifier, context);
}
