// Trânsito (v2): estrada em CAMADAS com paralaxe e câmera que nunca para. 6 veículos em velocidades diferentes, em duas faixas.
// Faixa da frente (camada `via`, d = 0): bicicleta, táxi e moto, para a direita. Faixa de trás (camada `via-fundo`, d = 0,7, menor e
// mais alta): ambulância, ônibus e caminhão em sentido contrário (o veículo é espelhado, scale.x < 0).
//
// FIEL: ordem de grandeza de velocidades urbanas (2,5 a 12 m/s) e a diferença de velocidade aparente entre camadas na paralaxe.
// ESTILIZADO: a cidade e a vegetação são silhuetas com bruma; as rodas giram a v = |velocidade| do veículo, o resto da física é ilustrativo.
//
// CAMADAS (profundidade d; fator de movimento f = 1 / (1 + d * 0,35); todas se movem com a câmera, que acompanha o táxi a 4 m/s):
//   ceu .............. d 22  lua com esfera + halo em anéis, estrelas pontilhadas, nuvens em blobs; quase parada
//   cidade-longe ..... d 10  prédios em bruma (claros, pouco saturados), janelas em malha instanciada; rola em tile fechado (período 40 m)
//   cidade-meio ...... d 5   prédios com volume de 3 tons, janelas acesas, antenas com luz que pisca; tile de 40 m
//   postes-arvores ... d 2   postes de luz com halo e cone de luz, árvores em blobs de 4 tons; tile de 16 m
//   via-fundo ........ d 0,7 pista de trás, faixa tracejada e 3 veículos em sentido contrário (escala 0,8)
//   via .............. d 0   pista da frente, faixas tracejadas que correm em tile de 3 m, 3 veículos
//   primeiro-plano ... d -0,8 mureta com refletores, arbustos escuros e bokeh que passam rápido (mais rápido que a ação)
// CÂMERA: deriva() com zoom suave e roll mínimo + avanço lateral de 4 m/s; reflexos de lente atravessam o quadro (luz = a lua).
// Cada veículo tem o plano de animação de carros_base.js (solavanco, ocupantes, luzes) e as camadas movem-se só por position/scale.
// CAMADAS DO KIT (kit/camadas.js): céu, lua e as duas cidades = fundo; estrelas e bokeh do céu = ambiente; as duas pistas = chao;
// postes e árvores = contexto; os 6 veículos = assunto; mureta, arbustos, bokeh da frente e reflexos de lente = frente.
import * as THREE from 'three';
import { COR, tons, mistura, FUNDO, naPaleta } from '../kit/cor.js';
import { circulo, elipse, retangulo, poligono, traco, grupo, empilhar, halo } from '../kit/forma.js';
import { esfera, pontos, nuvem, haloEmAneis, bruma, volume, estrela4 } from '../kit/detalhe.js';
import { deriva, vaiEVolta } from '../kit/anim.js';
import { cenaEmCamadas, reflexosDeLente } from '../kit/paralaxe.js';
import { aleatorio } from '../kit/aleatorio.js';
import { marcarCamada } from '../kit/camadas.js'; // separa o cenário (fundo, ambiente, chão, contexto, frente) dos veículos
import { criar } from './carros_specs.js';
import { moto, bicicleta } from './carros_duasrodas.js';

const T = (h) => tons(h);
const V_CAM = 4;                                              // a câmera acompanha o táxi
const K = 0.35;
const fator = (d) => 1 / (1 + Math.max(d, -1 / K + 0.15) * K);

// [tipo, opções, x0, velocidade (m/s no referencial da camada; negativa = para a esquerda)]
const FRENTE = [
  ['bicicleta', { cor: 'turquesa', jaqueta: 'magenta', capacete: 'amarelo', cesta: 'flores' }, 15, 1.8],
  ['taxi', { cor: 'laranja' }, 0, 4],
  ['moto', { cor: 'magenta', jaqueta: 'turquesa', capacete: 'branco' }, -14, 7.5],
];
const TRAS = [
  ['ambulancia', { cor: 'branco', acento: 'laranja' }, 12, -6],
  ['onibus', { cor: 'amarelo' }, 22, -4],
  ['caminhao', { cor: 'azul', acento: 'amarelo' }, 30, -3.5],
];

// malha instanciada de janelas (UMA malha para centenas): lista [{x, y, w, h, cor}]
function janelasInst(lista) {
  const mat = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });
  const m = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), mat, Math.max(1, lista.length));
  const mt = new THREE.Matrix4(), c = new THREE.Color();
  lista.forEach((j, i) => {
    mt.compose(new THREE.Vector3(j.x, j.y, 0), new THREE.Quaternion(), new THREE.Vector3(j.w, j.h, 1));
    m.setMatrixAt(i, mt); m.setColorAt(i, c.set(j.cor));
  });
  m.count = lista.length;
  m.instanceMatrix.needsUpdate = true;
  if (m.instanceColor) m.instanceColor.needsUpdate = true;
  m.frustumCulled = false;
  return m;
}

// um tile de cidade de largura P (a mesma semente gera o mesmo tile, então copiar dá período fechado)
function tileCidade(P, sem, { hMin, hMax, nevoa, ar, comVolume }) {
  const R = aleatorio(sem), g = grupo('tile'), janelas = [];
  g.userData.antenas = [];
  const cores = [COR.anil, COR.roxo, COR.magenta, COR.azul, COR.grafite];
  let x = 0;
  while (x < P - 0.5) {
    const w = Math.min(R.faixa(2.2, 4.4), P - x), h = R.faixa(hMin, hMax), c = R.escolher(cores);
    const cor = nevoa > 0 ? T(bruma(c.base, nevoa, ar)) : c;
    const x0 = x + w / 2;
    if (comVolume) g.add(volume(w * 0.96, h, cor, { raio: 0.1, x: x0, y: 3.9, ancora: [0.5, 0], lado: R.sim() ? 'esq' : 'dir' }));
    else g.add(retangulo(w * 0.96, h, cor, { x: x0, y: 3.9, ancora: [0.5, 0], raio: 0.08, grad: 'v', forca: 0.4 }));
    const cols = Math.max(1, Math.floor(w / 0.85)), lins = Math.floor((h - 0.6) / 1.15);
    for (let i = 0; i < cols; i++) for (let j = 0; j < lins; j++) {
      const acesa = R.sim(nevoa > 0 ? 0.22 : 0.4);
      const cj = acesa ? R.escolher([COR.amarelo.base, COR.amarelo.base, COR.coral.base, COR.ciano.base]) : mistura(c.sombra, COR.tinta.base, 0.4);
      janelas.push({ x: x0 + (i - (cols - 1) / 2) * (w / cols) * 0.9, y: 4.5 + j * 1.15, w: 0.34, h: 0.5, cor: nevoa > 0 ? mistura(cj, ar, nevoa * 0.5) : cj });
    }
    if (comVolume && R.sim(0.55)) { // antena com luz que pisca (cor viva; o piscar é feito fora, na camada)
      g.add(traco([[x0 + w * 0.2, 3.9 + h], [x0 + w * 0.2, 3.9 + h + 1.6]], 0.07, T(COR.cinza.base), { ponta: 'seca', grad: 'liso' }));
      g.userData.antenas.push([x0 + w * 0.2, 3.9 + h + 1.65]);
    }
    x += w + R.faixa(0.05, 0.4);
  }
  g.add(janelasInst(janelas));
  g.children[g.children.length - 1].position.z = 0.02;
  return g;
}

export function transito(o = {}) {
  const sem = o.semente ?? 3;
  const camera = (t) => { const d = deriva(t, { ax: 0.5, ay: 0.18, az: 0.06, hz: 0.09, roll: 0.5 }); return { x: V_CAM * t + d.x, y: d.y, zoom: d.zoom, roll: d.roll }; };
  const envolver = (raiz, P, d) => (t) => { raiz.position.x = P * Math.floor((camera(t).x * fator(d)) / P); };
  const AR = FUNDO.crepusculo;

  // ceu: lua com volume, halo em anéis, estrelas e nuvens
  const LUA = T(naPaleta('#FFE9C4'));
  const lua = esfera(1.3, LUA, { luz: [-0.5, 0.5], x: 9, y: 6.2, z: 0.2 });
  const crateras = [[-0.35, 0.3, 0.2], [0.3, -0.25, 0.28], [0.35, 0.45, 0.12], [-0.5, -0.4, 0.14]].map(([x, y, r], i) => circulo(r, T(mistura(LUA.base, FUNDO.ametista, 0.35)), { x: 9 + x, y: 6.2 + y, grad: 'r', z: 0.22 + i * 0.001, op: 0.7 }));
  // camadas: o céu (halo e anéis da lua, lua, nuvens) é fundo; as estrelas e o bokeh soltos no céu são ambiente
  const ceu = marcarCamada(grupo('ceu', [
    marcarCamada(pontos(90, sem, [COR.branco.base, COR.amarelo.luz, COR.ciano.luz], { w: 40, h: 14, rMin: 0.025, rMax: 0.07, op: 0.9, y: 6, z: -0.2 }), 'ambiente'),
    marcarCamada(pontos(30, sem + 2, [COR.roxo.base, COR.anil.base], { w: 40, h: 12, rMin: 0.3, rMax: 1.0, op: 0.14, y: 5, z: -0.3 }), 'ambiente'),
    halo(9, COR.amarelo.luz, 0.28, { x: 9, y: 6.2, z: 0 }), haloEmAneis(1.35, 5, T(COR.amarelo.base), 0.05, { x: 9, y: 6.2, z: 0.1 }),
    lua, ...crateras,
    nuvem(26, sem + 5, COR.roxo, { w: 9, h: 1.1, rMin: 0.3, rMax: 0.7, x: -8, y: 7.4, op: 0.55, z: 0.05 }), nuvem(20, sem + 7, COR.rosa, { w: 7, h: 0.9, rMin: 0.25, rMax: 0.6, x: 3, y: 8.2, op: 0.4, z: 0.04 }),
  ]), 'fundo');
  const estrelasPisca = estrelas(ceu, sem);

  // cidade longe e meio (tile fechado de 40 m, 3 cópias)
  const lucesAntena = [];
  const tiles = (P, copias, mk) => {
    const g = grupo('tiles');
    for (let i = copias[0]; i <= copias[1]; i++) {
      const t = mk(); t.position.x = i * P; g.add(t);
      for (const [ax, ay] of t.userData.antenas || []) { const h = halo(0.5, COR.vermelho.luz, 0.9, { x: i * P + ax, y: ay, z: 0.3 }); h.material = h.material.clone(); lucesAntena.push(h); g.add(h); }
    }
    return g;
  };
  const longe = marcarCamada(tiles(40, [-1, 1], () => tileCidade(40, sem + 11, { hMin: 3, hMax: 10, nevoa: 0.82, ar: AR, comVolume: false })), 'fundo');
  const meio = marcarCamada(tiles(40, [-1, 1], () => tileCidade(40, sem + 23, { hMin: 3, hMax: 8, nevoa: 0.45, ar: AR, comVolume: true })), 'fundo'); // a luz das antenas vai com os prédios

  // postes e árvores (tile de 16 m)
  const postesTile = () => {
    const g = grupo('postes');
    g.add(traco([[0, 3.9], [0, 7.2], [1.1, 7.3]], 0.1, T(COR.cinza.base), { ponta: 'seca', grad: 'liso' }), retangulo(0.5, 0.14, COR.amarelo, { x: 1.15, y: 7.25, raio: 0.05, grad: 'v' }), retangulo(0.5, 0.03, T(COR.amarelo.luz), { x: 1.15, y: 7.3, grad: 'liso', z: 0.01 }));
    g.add(halo(3.2, COR.amarelo.luz, 0.35, { x: 1.15, y: 6.6, z: 0.2 }), haloEmAneis(0.5, 4, T(COR.amarelo.base), 0.06, { x: 1.15, y: 7.1, z: 0.19 }), poligono([[1.15, 7.15], [-0.6, 3.9], [2.9, 3.9]], T(COR.amarelo.luz), { grad: 'v', op: 0.1, z: 0.1 }));
    g.add(retangulo(0.35, 1.6, T(COR.marrom.sombra), { x: 8, y: 3.9, ancora: [0.5, 0], raio: 0.12, grad: 'h', z: 0.01 }), nuvem(34, sem + 31, COR.verde, { w: 3.4, h: 3.0, rMin: 0.3, rMax: 0.7, x: 8, y: 6.2, z: 0.02 }), nuvem(14, sem + 33, COR.turquesa, { w: 2, h: 1.6, rMin: 0.2, rMax: 0.45, x: 8.6, y: 6.9, z: 0.03 }));
    return g;
  };
  const postes = marcarCamada(tiles(16, [-2, 2], postesTile), 'contexto'); // halo e cone de luz do poste, copa da árvore: vão com eles

  // pistas e veículos
  const mkVeic = (tipo, op, i) => {
    const opcoes = { ...op, v: 6, lod: 'baixo', semente: i + 1 };
    return tipo === 'moto' ? moto(opcoes) : tipo === 'bicicleta' ? bicicleta(opcoes) : criar[tipo](opcoes);
  };
  const montarPista = (lista, { esc, y, z, base }) => {
    const raiz = grupo('pista', [], {});
    const itens = lista.map(([tipo, op, x0, vel], i) => {
      const obj = mkVeic(tipo, { ...op, v: Math.abs(vel) * 1.0 }, i + base);
      const sinal = vel < 0 ? -1 : 1;
      const g = marcarCamada(grupo(tipo, [obj.raiz], { x: x0, y, z, esc: [sinal * esc, esc] }), 'assunto'); // o veículo é a peça, mesmo dentro da pista (chao)
      g.scale.z = 0.1;                                         // veículos são finos em z: não invadem a camada vizinha
      raiz.add(g);
      return { obj, g, x0, vel };
    });
    return { raiz, itens };
  };
  const pF = montarPista(FRENTE, { esc: 1, y: 0, z: 0, base: 0 });
  const pT = montarPista(TRAS, { esc: 0.8, y: 2.5, z: 0, base: 5 });

  const dashes = (y, P, esp, cor, op) => { const g = grupo('tracejado'); for (let i = -12; i <= 12; i++) g.add(retangulo(esp * 0.5, 0.08, cor, { x: i * P, y, grad: 'liso', op })); return g; };
  const tracejadoTras = dashes(2.9, 2.4, 2.4, T(COR.amarelo.luz), 0.7);
  const viaFundo = marcarCamada(grupo('via-fundo', [retangulo(120, 3.3, COR.grafite, { y: 2.3, grad: 'v', forca: 0.4, z: -0.2 }), retangulo(120, 0.3, T(COR.cinza.sombra), { y: 3.85, grad: 'liso', z: -0.19 }), retangulo(120, 0.05, BRANCO(), { y: 3.5, grad: 'liso', op: 0.6, z: -0.18 }),
    tracejadoTras, pT.raiz]), 'chao');
  const viaFrente = marcarCamada(grupo('via', [retangulo(120, 2.6, COR.grafite, { y: 0.4, grad: 'v', forca: 0.45, z: -0.2 }), retangulo(120, 0.3, T(COR.cinza.sombra), { y: -1.05, grad: 'liso', z: -0.19 }),
    retangulo(120, 0.05, BRANCO(), { y: -0.8, grad: 'liso', op: 0.7, z: -0.18 }), retangulo(120, 0.05, BRANCO(), { y: 1.65, grad: 'liso', op: 0.5, z: -0.18 }), pF.raiz]), 'chao'); // asfalto, guia e faixas
  const tracejadoFrente = dashes(1.65, 3, 3, T(COR.branco.base), 0.8);
  viaFrente.add(tracejadoFrente);

  // primeiro plano: mureta com refletores, arbustos escuros e bokeh
  const murTile = () => {
    const g = grupo('mureta');
    g.add(retangulo(9, 0.16, T(COR.anil.sombra), { x: 4.5, y: -2.0, grad: 'v', z: 0.01 }), retangulo(0.18, 1.1, T(COR.anil.sombra), { x: 0.1, y: -2.2, ancora: [0.5, 0.5], grad: 'h', z: 0.02 }), retangulo(0.18, 1.1, T(COR.anil.sombra), { x: 4.6, y: -2.2, grad: 'h', z: 0.02 }));
    g.add(circulo(0.07, T(COR.amarelo.luz), { x: 0.1, y: -1.75, grad: 'r', z: 0.03 }), halo(0.5, COR.amarelo.luz, 0.5, { x: 0.1, y: -1.75, z: 0.3 }), circulo(0.07, T(COR.coral.luz), { x: 4.6, y: -1.75, grad: 'r', z: 0.03 }));
    g.add(nuvem(26, sem + 41, T(naPaleta('#2A1A6B')), { w: 5, h: 1.6, rMin: 0.3, rMax: 0.8, x: 2, y: -3.4, z: 0.05 }));
    return g;
  };
  const mureta = tiles(9, [-4, 4], murTile);
  const bokeh = pontos(26, sem + 51, [COR.amarelo.base, COR.coral.base, COR.ciano.base, COR.rosa.base], { w: 44, h: 9, rMin: 0.2, rMax: 0.75, op: 0.16, y: 1, z: 0.4 });
  const frente = marcarCamada(grupo('primeiro-plano', [mureta, bokeh]), 'frente'); // mureta, arbustos e bokeh da frente

  const camadas = [
    { nome: 'ceu', raiz: ceu, d: 22, animar: (t) => estrelasPisca.forEach((e, i) => e.scale.setScalar(0.6 + 0.5 * vaiEVolta(t + i * 0.53, 2.2 + i * 0.3))) },
    { nome: 'cidade-longe', raiz: longe, d: 10, animar: envolver(longe, 40, 10) },
    { nome: 'cidade-meio', raiz: meio, d: 5, animar: (t) => { envolver(meio, 40, 5)(t); lucesAntena.forEach((h, i) => { h.material.opacity = 0.2 + 0.8 * vaiEVolta(t + i * 0.37, 1.6); }); } },
    { nome: 'postes-arvores', raiz: postes, d: 2, animar: envolver(postes, 16, 2) },
    { nome: 'via-fundo', raiz: viaFundo, d: 0.7, animar: (t) => { tracejadoTras.position.x = 2.4 * Math.floor((camera(t).x * fator(0.7)) / 2.4); pT.itens.forEach((it) => { it.g.position.x = it.x0 + it.vel * t; it.obj.animar(t); }); } },
    { nome: 'via', raiz: viaFrente, d: 0, animar: (t) => { tracejadoFrente.position.x = 3 * Math.floor(camera(t).x / 3); pF.itens.forEach((it) => { it.g.position.x = it.x0 + it.vel * t; it.obj.animar(t); }); } },
    { nome: 'primeiro-plano', raiz: frente, d: -0.8, animar: (t) => { mureta.position.x = 9 * Math.floor((camera(t).x * fator(-0.8)) / 9); } },
  ];
  const cena = cenaEmCamadas({ camadas, camera, k: K });
  const reflexos = reflexosDeLente([9, 6.2], 5, { tamanho: 0.9 });
  marcarCamada(reflexos.raiz, 'frente'); // reflexo de lente: na frente de tudo, é da câmera e não dos veículos
  cena.raiz.add(reflexos.raiz);
  reflexos.raiz.position.z = 5;
  const anim = cena.animar;
  cena.animar = (t) => { anim(t); reflexos.animar(camera(t)); };
  cena.animar(0);
  return cena;
}

// estrelas que piscam em fases diferentes (brilhos de 4 pontas) por cima do pontilhado do céu
function estrelas(ceu, sem) {
  const R = aleatorio(sem + 77), lista = [];
  for (let i = 0; i < 6; i++) { const e = marcarCamada(estrela4(R.faixa(0.12, 0.22), T(COR.amarelo.luz), { x: R.faixa(-14, 14), y: R.faixa(4.5, 10), z: 0.3 }), 'ambiente'); ceu.add(e); lista.push(e); }
  return lista;
}
const BRANCO = () => T(COR.branco.base);
