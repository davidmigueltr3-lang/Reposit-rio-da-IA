// Apenas para testes Node locais: resolve a mesma versão Three.js do estúdio.
import {pathToFileURL} from 'node:url';import path from 'node:path';
export async function resolve(specifier,context,nextResolve){if(specifier==='three')return {url:pathToFileURL(path.resolve('espaco-em-codigo-main/estudio/motor3d/node_modules/three/build/three.module.js')).href,shortCircuit:true};return nextResolve(specifier,context);}
