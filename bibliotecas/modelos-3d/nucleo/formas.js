// Formas básicas: tudo que os modelos usam para montar peças. Cada função devolve um THREE.Mesh (ou Group) já com o material de estilo.
// Convenção: unidades em metros, y para cima, frente = +z. Posição/rotação/escala vão em `o` ({x,y,z,rot:[rx,ry,rz],esc,nome}).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { matEstilo } from './material.js';

const SEG = 20; // segmentos de curva: suave o bastante para o cel-shading, leve para centenas de peças

function pos(obj, o = {}) {
  if (o.x !== undefined || o.y !== undefined || o.z !== undefined) obj.position.set(o.x ?? 0, o.y ?? 0, o.z ?? 0);
  if (o.rot) obj.rotation.set(o.rot[0] ?? 0, o.rot[1] ?? 0, o.rot[2] ?? 0);
  if (o.esc !== undefined) { if (Array.isArray(o.esc)) obj.scale.set(...o.esc); else obj.scale.setScalar(o.esc); }
  if (o.nome) obj.name = o.nome;
  return obj;
}

// Peça genérica: geometria + cor (nome da paleta, hex ou um material pronto).
export function peca(geom, corOuMat, o = {}) {
  const mat = corOuMat && corOuMat.isMaterial ? corOuMat : matEstilo(corOuMat, o);
  return pos(new THREE.Mesh(geom, mat), o);
}
export const caixa = (l, a, p, c, o = {}) => peca(new RoundedBoxGeometry(l, a, p, 3, Math.min(l, a, p) * (o.raio ?? 0.12)), c, o);
export const bloco = (l, a, p, c, o = {}) => peca(new THREE.BoxGeometry(l, a, p), c, o); // quina viva (telhas, lajes, painéis)
export const cilindro = (rt, rb, h, c, o = {}) => peca(new THREE.CylinderGeometry(rt, rb, h, o.seg ?? SEG), c, o);
export const esfera = (r, c, o = {}) => peca(new THREE.SphereGeometry(r, SEG, Math.round(SEG * 0.7)), c, o);
export const cone = (r, h, c, o = {}) => peca(new THREE.ConeGeometry(r, h, o.seg ?? SEG), c, o);
export const capsula = (r, h, c, o = {}) => peca(new THREE.CapsuleGeometry(r, h, 6, SEG), c, o);
export const toro = (R, r, c, o = {}) => peca(new THREE.TorusGeometry(R, r, 12, o.seg ?? 32), c, o);
export const disco = (r, c, o = {}) => peca(new THREE.CircleGeometry(r, o.seg ?? SEG), c, { dupla: true, ...o, rot: o.rot ?? [-Math.PI / 2, 0, 0] });
export const plano = (l, p, c, o = {}) => peca(new THREE.PlaneGeometry(l, p), c, { dupla: true, ...o });
// Torno: gira um perfil [[raio,y],...] em volta do eixo y (vasos, torres, taças, foguetes).
export const torno = (perfil, c, o = {}) => peca(new THREE.LatheGeometry(perfil.map(([r, y]) => new THREE.Vector2(r, y)), o.seg ?? 28), c, { dupla: true, ...o });
// Extrusão de um contorno 2D [[x,y],...] com espessura (asas, placas, silhuetas, bandeiras).
export function extrudar(pontos, prof, c, o = {}) {
  const s = new THREE.Shape(pontos.map(([x, y]) => new THREE.Vector2(x, y)));
  const g = new THREE.ExtrudeGeometry(s, { depth: prof, bevelEnabled: o.chanfro !== 0, bevelSize: o.chanfro ?? prof * 0.12, bevelThickness: o.chanfro ?? prof * 0.12, bevelSegments: 2, curveSegments: 10 });
  g.translate(0, 0, -prof / 2);
  return peca(g, c, o);
}
// Telhado de duas águas: prisma triangular (largura l no eixo x, profundidade p no eixo z, altura h), com beiral.
export function telhado(l, p, h, c, o = {}) {
  const g = new THREE.BufferGeometry();
  const x = l / 2, z = p / 2;
  const v = [-x, 0, z, x, 0, z, 0, h, z, -x, 0, -z, x, 0, -z, 0, h, -z];
  const idx = [0, 1, 2, 4, 3, 5, 0, 2, 5, 0, 5, 3, 1, 4, 5, 1, 5, 2, 0, 3, 4, 0, 4, 1];
  g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setIndex(idx); g.computeVertexNormals();
  return peca(g, c, { dupla: true, ...o });
}
// Pirâmide de base quadrada/poligonal.
export const piramide = (r, h, lados, c, o = {}) => peca(new THREE.ConeGeometry(r, h, lados), c, { ...o, rot: o.rot ?? [0, Math.PI / lados, 0] });
// Tubo ao longo de uma curva de pontos [[x,y,z],...].
export function tubo(pontos, raio, c, o = {}) {
  const curva = new THREE.CatmullRomCurve3(pontos.map(([x, y, z]) => new THREE.Vector3(x, y, z)));
  return peca(new THREE.TubeGeometry(curva, o.seg ?? 24, raio, 8, false), c, o);
}

export const grupo = (nome, o = {}) => { const g = new THREE.Group(); g.name = nome ?? ''; return pos(g, o); };
// Pivô: grupo posicionado na articulação; as peças filhas ficam relativas a ele, e animar() só gira o pivô.
export const pivo = (nome, o = {}) => grupo(nome, o);

// Sombra de contato: disco roxo escuro e translúcido no chão (nunca preto), dá peso ao modelo sem depender de shadow map.
export function sombraDeChao(raio, o = {}) {
  const m = new THREE.Mesh(new THREE.CircleGeometry(raio, 32), new THREE.MeshBasicMaterial({ color: '#1a0b45', transparent: true, opacity: o.op ?? 0.4, depthWrite: false, side: THREE.DoubleSide }));
  m.rotation.x = -Math.PI / 2; m.position.y = 0.002; m.scale.set(o.esticar ?? 1, 1, 1);
  m.userData.sombra = true;
  return m;
}

// Adiciona vários filhos de uma vez e devolve o pai (fluxo: const g = juntar(grupo('x'), a, b, c)).
export function juntar(pai, ...filhos) { for (const f of filhos) if (f) pai.add(f); return pai; }

// Medidas do modelo (ignora a sombra de chão): { min, max, tamanho, malhas }.
export function medir(obj) {
  obj.updateMatrixWorld(true);
  const caixaB = new THREE.Box3(); let malhas = 0;
  obj.traverse((n) => {
    if (!n.isMesh) return; malhas++;
    if (n.userData.sombra || n.userData.semMedida) return;
    n.geometry.computeBoundingBox();
    caixaB.union(n.geometry.boundingBox.clone().applyMatrix4(n.matrixWorld));
  });
  const tamanho = caixaB.getSize(new THREE.Vector3());
  return { min: caixaB.min, max: caixaB.max, tamanho, malhas };
}

// Libera geometrias e materiais (chame ao tirar o modelo da cena).
export function liberar(obj) {
  obj.traverse((n) => { if (n.isMesh) { n.geometry?.dispose(); (Array.isArray(n.material) ? n.material : [n.material]).forEach((m) => m?.dispose()); } });
}

// Cria o objeto que os modelos devolvem: { grupo, animar, info, dispose }.
export function embalar(id, nome, categoria, raiz, animar = () => {}, extra = {}) {
  const m = medir(raiz);
  return {
    grupo: raiz, animar,
    info: { id, nome, categoria, altura: +m.tamanho.y.toFixed(3), largura: +m.tamanho.x.toFixed(3), profundidade: +m.tamanho.z.toFixed(3), ...extra },
    dispose: () => liberar(raiz),
  };
}
export const ease = {
  suave: (t) => t * t * (3 - 2 * t),
  vaiVolta: (t, per = 1) => 0.5 - 0.5 * Math.cos((t / per) * Math.PI * 2),
  lim: (t, a = 0, b = 1) => Math.min(b, Math.max(a, t)),
};
