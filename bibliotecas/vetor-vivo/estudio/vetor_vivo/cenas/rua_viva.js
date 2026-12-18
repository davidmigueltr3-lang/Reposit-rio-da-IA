// CENA "rua viva" (v2): pessoas, carros e cidade no MESMO quadro, em movimento, para ver as famílias de ativos trabalhando juntas.
// Um plano de 16 s no fim da tarde: uma pessoa e uma criança andam pela calçada (a câmera as acompanha e empurra devagar), carros passam na rua
// atrás delas nos dois sentidos, a cidade corre em paralaxe, gente espera no ponto e uma pessoa acena. O último quadro ainda está em movimento.
//
// ASSUNTO: a dupla que anda. Tudo o mais serve para ela ser lida: o assunto leva a maior saturação e o contraste (as pessoas passam na frente do asfalto escuro),
// e o fundo recua por névoa, valor e poucas formas (cenas/rua_cenario.js).
//
// TABELA ÚNICA DE PROFUNDIDADE: cada plano tem a sua profundidade de paralaxe d (a velocidade com que corre) e o seu z (a ordem
// de desenho), com folgas grandes entre planos e z que o zoom NÃO escala (kit/paralaxe.js). De trás para a frente:
//   céu -3,0 · nuvens -2,6 · cidade de longe -2,2 · cidade do meio -1,8 · fachadas -1,2 · asfalto -0,8 · carros da faixa de longe -0,6 ·
//   carros da faixa de perto -0,4 · calçada 0 (mobiliário 0 a 0,1; pessoas 0,2 a 0,9) · copa de árvore na frente +2,0.
//   Cada carro é achatado numa fatia de 0,05 de z, então a roda de um carro nunca passa na frente de outro plano.
//   `diagnosticar()` confere, a cada 0,25 s, a ordem dos planos e que carros da mesma faixa nunca se tocam; `render_cena.mjs --diag` roda isso e
//   `--profundidade` grava o mapa de profundidade (quanto mais quente, mais perto).
// PÉ NO CHÃO: o ciclo de andar é por cinemática inversa (ativos/pessoas_poses.js, `marcha`): o corpo anda em velocidade CONSTANTE (x = v t, v = passo duplo / período),
// o pé de apoio fica parado no chão (pouso no calcanhar, pé chato, saída pela ponta) e a perna é resolvida pela lei dos cossenos; cada carro gira a roda na
// velocidade em que anda (opção v do veículo). `node vetor_vivo/medir_andar.mjs` mede o escorregão (0,000 m/s), o chão, o joelho e a suavidade.
// PROFUNDIDADE DE CAMPO: a calçada (assunto) é nítida; as outras camadas saem de foco conforme a distância (sigma de 1,0 px nos carros a 7 px no céu; 10 px
// na copa da frente), com alfa pré-multiplicado e composição em espaço linear (cena.html). `--sem-dof` liga o modo sem desfoque para comparar.
// Escala: 1 unidade = 1 m. Quadro no zoom 1: 17,8 m de largura por 10 m de altura (16:9); meio-fio da calçada em y = 0.
import * as THREE from 'three';
import { COR, FUNDO, tons, mistura, retangulo, circulo, poligono, caminho, traco, grupo, halo, rad, aleatorio, pilha, Rb, recortar, blobs, volume, ease, lim, cenaEmCamadas } from '../ativos/cidades_base.js';
import { HORAS, ceuBase, camadaNuvens } from '../ativos/cidades_cenas.js';
import { familia as FAM_CARROS } from '../ativos/carros.js';
import { criarPessoa3D } from '../ativos/pessoa3d.js'; // as pessoas são 3D de verdade (cada uma no seu plano de z); os carros e o cenário seguem em formas planas
import { fachadasLimpas, skylineLimpo, asfaltoLimpo, calcadaChao } from './rua_cenario.js';
import { ESCALA_GENTE } from './regua_escala.js'; // as pessoas (estilizadas, de cabeça grande) entram 1,12x maiores que o real para ficarem coerentes com os carros e o mobiliário

const D = 16; // duração (s)
const ASP = 16 / 9, ALTURA = 10, LARG = ALTURA * ASP; // quadro no zoom 1
const K_PAR = 0.5; // o quanto a profundidade freia a paralaxe: f = 1 / (1 + d K)
const fPar = (d) => 1 / (1 + d * K_PAR);
const ZOOM_INI = 1.2, ZOOM_FIM = 1.95; // o assunto já nasce grande: começa em 1,2x e empurra até 1,95x
// PLANOS DE z DAS PESSOAS (3D, cada uma com até ~1,1 de espessura): atrás do mobiliário da calçada (z até ~0,08) e da copa da frente (z 2,0), separados em mais de 0,65 entre si
// quando podem se sobrepor na tela. A mulher passa ATRÁS da dupla; quem espera no ponto fica no mesmo plano (nunca se sobrepõe em x).
const Z_MULHER = 0.72, Z_PONTO = 1.8, Z_DUPLA = 1.8; // medido: a meia-espessura de uma pessoa com saia ou mochila chega a 0,55 (a sombra de chão não conta)
const Y_PES = -0.5, Y_FACHADA = 2.7, ABRIGO_X = 23.3; // chão onde as pessoas pisam, base das fachadas e posição do ponto de ônibus

// planos: d = profundidade de paralaxe, z = ordem de desenho (folgas grandes; o zoom não escala z)
// desfoque = sigma do borrão em pixels a 1080 de altura (profundidade de campo por camada, ver cena.html): 0 = nítido, o plano do assunto é a calçada
const PLANOS = {
  ceu: { d: 26, z: -3.0, desfoque: 7 }, nuvens: { d: 16, z: -2.6, desfoque: 6 }, longe: { d: 11, z: -2.2, desfoque: 5.5 }, meio: { d: 5, z: -1.8, desfoque: 4.5 },
  fachadas: { d: 1.6, z: -1.2, desfoque: 3 }, asfalto: { d: 0.6, z: -0.8, desfoque: 1.8 }, carrosLonge: { d: 0.7, z: -0.6, desfoque: 1.5 },
  carrosPerto: { d: 0.5, z: -0.4, desfoque: 1.0 }, calcada: { d: 0, z: 0, desfoque: 0 }, frente: { d: -1, z: 3.0, desfoque: 10 },
};

// ---------------------------------------------------------------- câmera
const TELA_X = -3.6; // a dupla fica 3,6 m à esquerda do centro do quadro (terço esquerdo)
const zoomDe = (t) => ZOOM_INI + (ZOOM_FIM - ZOOM_INI) * ease.suave(lim(t / D));
let VEL_HEROI = 1.14; // preenchido pela pessoa de verdade (velocidade do ciclo de andar)
const heroiX = (t) => VEL_HEROI * t;
const camera = (t) => {
  const z = zoomDe(t);
  return { x: z * (heroiX(t) + 0.5 * Math.sin(t / 2.7)) - TELA_X, y: 0.12 * Math.sin(t / 3.9 + 0.7), zoom: z, roll: 0.3 * Math.sin(t / 5.3) };
};
// x no mundo da camada para o ponto aparecer em xTela no instante t (inverso do que cenaEmCamadas faz)
const mundoX = (xTela, t, d) => { const c = camera(t), f = fPar(d); return (xTela + c.x * f) / Math.pow(c.zoom, f); };
// alcance em x de uma camada (para gerar só o que a câmera chega a ver): amostra a câmera
function alcance(d, margem = 6) {
  let a = 1e9, b = -1e9;
  for (let t = 0; t <= D; t += 0.5) { a = Math.min(a, mundoX(-LARG / 2, t, d)); b = Math.max(b, mundoX(LARG / 2, t, d)); }
  return [a - margem, b + margem];
}

// achata a profundidade interna de uma peça com muitas partes empilhadas (pilha) para ela caber numa fatia fina de z
function achatar(raiz, limite = 0.05) {
  raiz.updateMatrixWorld(true);
  let mn = 1e9, mx = -1e9;
  raiz.traverse((m) => { if (m.isMesh) { const z = m.matrixWorld.elements[14]; mn = Math.min(mn, z); mx = Math.max(mx, z); } });
  if (mx - mn > limite) raiz.scale.z *= limite / (mx - mn);
}

// ---------------------------------------------------------------- céu e cidade ao fundo
function montarFundo(P, semente) {
  const ceu = ceuBase(P, 60, semente, { H: 24, Y: 7, solX: 3.6, solY: 8.0, esc: 0.15 });
  const nuv = camadaNuvens(P, 70, semente + 1, { n: 4, y0: 8.4, y1: 11.8, wmin: 5, wmax: 9, v: 0.22 });
  const [m0, m1] = alcance(PLANOS.meio.d, 8), [l0, l1] = alcance(PLANOS.longe.d, 8);
  const meio = skylineLimpo(P, { x0: m0, x1: m1, semente: semente + 4, haze: 0.52, wmin: 3.5, wmax: 7.5, hmin: 3.5, hmax: 9, janelas: true });
  meio.raiz.position.y = Y_FACHADA;
  const longe = skylineLimpo(P, { x0: l0, x1: l1, semente: semente + 2, haze: 0.76, wmin: 4, wmax: 9, hmin: 3, hmax: 8, janelas: false });
  longe.raiz.position.y = 2.4;
  return { ceu, nuv, meio, longe };
}

// ---------------------------------------------------------------- carros (o mesmo `criar` da família carros), com a roda na velocidade em que andam
const COMPRIMENTO = { sedan: 4.6, hatch: 4.0, onibus: 10.7, taxi: 4.6, van: 5.5, suv: 4.8, moto: 2.4 };
function carro(tipo, variante, { yRoda, esc = 1, dir = 1, v, tEntra, plano }) {
  const o = FAM_CARROS.itens[tipo].criar({ ...variante, v });
  const raiz = grupo('carro-' + tipo, [o.raiz]);
  raiz.scale.set(dir * esc, esc, 1);
  achatar(raiz, 0.05); // fatia fina de z: nenhuma parte do carro (roda, farol) invade o plano da frente ou o de trás
  const alvo = dir > 0 ? -LARG / 2 - 7 : LARG / 2 + 7; // entra 7 m fora do quadro, em tEntra
  const x0 = mundoX(alvo, tEntra, plano.d) - dir * v * tEntra;
  const animar = (t) => { o.animar(t); raiz.position.set(x0 + dir * v * t, yRoda, 0); };
  animar(0);
  return { raiz, animar, meio: (COMPRIMENTO[tipo] || 5) * esc / 2 + 0.3, tipo };
}

// ---------------------------------------------------------------- pessoas
function andante(cfg, { x0 = 0, dir = 1, z = 0, y = Y_PES, vAlvo }) {
  let p = criarPessoa3D({ ...cfg, pose: 'andando' });
  if (vAlvo) { // acerta o período para a velocidade desejada (o passo por ciclo é fixo): v = passo / periodo
    const passo = p.velocidade * p.periodo;
    p = criarPessoa3D({ ...cfg, pose: 'andando', periodo: passo / vAlvo });
  }
  const raiz = grupo('andante', [p.raiz]), yaw = dir > 0 ? 0 : 180; // vira de verdade (yaw), sem espelhar
  const animar = (t) => { p.animar(t, 'andando', { yaw }); raiz.position.set(x0 + dir * p.deslocamento(t), y, z); };
  animar(0);
  return { raiz, animar, v: p.velocidade, p, yaw };
}
function parada(cfg, { x, z = 0, dir = 1, yaw }) {
  const p = criarPessoa3D(cfg), pose = cfg.pose || 'parado', ang = yaw ?? (dir > 0 ? 0 : 180);
  const raiz = grupo('parada', [p.raiz]);
  raiz.position.set(x, Y_PES, z);
  return { raiz, animar: (t) => p.animar(t, pose, { yaw: ang }), p };
}

// ---------------------------------------------------------------- calçada (plano de ação)
function poste(x) { // poste de luz simples: haste, braço, cabeça e uma luz quente
  const cor = tons(mistura(COR.grafite.base, COR.roxo.base, 0.2));
  return grupo('poste', [
    poligono([[-0.08, 0], [0.08, 0], [0.05, 4.8], [-0.05, 4.8]], cor, { grad: 'h' }),
    Rb(0.42, 0.14, cor, 0, 0),
    traco([[0, 4.7], [0.7, 5.05]], 0.07, cor, { ponta: 'seca' }),
    retangulo(0.7, 0.16, cor, { x: 0.95, y: 4.98, ancora: [0.5, 0], raio: 0.06, z: 0.002 }),
    circulo(0.12, tons(COR.amarelo.luz), { x: 0.95, y: 4.93, grad: 'r', z: 0.003 }),
    halo(1.8, COR.amarelo.luz, 0.3, { x: 0.95, y: 4.7, z: 0.004 }),
  ], { x, y: Y_PES, z: 0.05 });
}

function abrigo(x) { // ponto de ônibus: teto, vidro e painel
  const g = grupo('ponto', [], { x, y: Y_PES, z: 0.07 }), add = pilha(g, 0.0004);
  const vidro = tons(mistura(COR.ciano.base, COR.azul.base, 0.4));
  add(retangulo(5.2, 0.22, COR.grafite, { y: 2.6, ancora: [0.5, 0.5], raio: 0.08, grad: 'v', forca: 0.3 }));
  add(retangulo(0.1, 2.6, COR.grafite, { x: -2.5, ancora: [0.5, 0], grad: 'h' }));
  add(retangulo(0.1, 2.6, COR.grafite, { x: 2.5, ancora: [0.5, 0], grad: 'h' }));
  add(recortar(retangulo(5.0, 2.3, vidro, { y: 0.15, ancora: [0.5, 0], grad: 'v', forca: 0.3, op: 0.35 }), [
    retangulo(0.5, 3.4, tons('#FFFFFF'), { x: -1.2, y: 1.2, rot: 28, op: 0.3 }), retangulo(0.25, 3.4, tons('#FFFFFF'), { x: -0.4, y: 1.2, rot: 28, op: 0.2 }),
  ]));
  return g;
}

// ELENCO: as configurações das pessoas da cena (exportadas para a cena de auditoria `auditoria-pessoas`, que amplia cada uma em vários ângulos e instantes)
export const ELENCO = {
  heroi: { escala: ESCALA_GENTE, genero: 'm', corpo: 'medio', pele: 'trigo', cabelo: { estilo: 'curto', cor: 'castanho' }, roupa: { tipo: 'camiseta-calca', cor: 'laranja', cor2: 'azul', corManga: 'branco' }, olhos: 'marrom', aderecos: ['bolsa'], cabeca: [], semente: 4, fasePisca: 1.1 },
  crianca: { escala: ESCALA_GENTE, genero: 'f', corpo: 'crianca', altura: 1.2, pele: 'castanha', cabelo: { estilo: 'trancas', cor: 'preto' }, roupa: { tipo: 'vestido', cor: 'rosa', cor2: 'amarelo' }, aderecos: ['mochila'], cabeca: [], semente: 9, fasePisca: 2.0 },
  mulher: { escala: ESCALA_GENTE, genero: 'f', corpo: 'magro', pele: 'ebano', cabelo: { estilo: 'cacheado', cor: 'preto' }, roupa: { tipo: 'vestido', cor: 'turquesa', cor2: 'magenta' }, aderecos: [], cabeca: ['brincos'], semente: 12, fasePisca: 0.4, fase: 0.3 },
  idoso: { escala: ESCALA_GENTE, genero: 'm', barba: 'bigode', corpo: 'idoso', pele: 'rosada', cabelo: { estilo: 'careca', cor: 'branco' }, roupa: { tipo: 'camiseta-calca', cor: 'verde', cor2: 'marrom' }, aderecos: [], oculos: true, bengala: true, semente: 5, fasePisca: 0.7 },
  acena: { escala: ESCALA_GENTE, genero: 'f', corpo: 'medio', pele: 'ebano', cabelo: { estilo: 'cacheado', cor: 'preto' }, roupa: { tipo: 'vestido', cor: 'magenta', cor2: 'amarelo' }, aderecos: [], cabeca: ['brincos'], pose: 'acenando', semente: 6, fasePisca: 1.3 },
  sentado: { escala: ESCALA_GENTE, genero: 'm', barba: 'barba', corpo: 'robusto', pele: 'oliva', cabelo: { estilo: 'careca', cor: 'preto' }, roupa: { tipo: 'camiseta-calca', cor: 'verde', cor2: 'marrom' }, aderecos: [], oculos: true, pose: 'sentado', semente: 8, fasePisca: 0.2 },
};

function montarCalcada(P, semente) {
  const [x0, x1] = alcance(PLANOS.calcada.d, 6);
  const raiz = grupo('calcada'), mobiliario = grupo('mobiliario'), gente = grupo('pessoas');
  mobiliario.add(calcadaChao({ x0, x1 }).raiz);
  for (let x = Math.floor(x0 / 9) * 9 + 3; x < x1; x += 9) mobiliario.add(poste(x));
  mobiliario.add(abrigo(ABRIGO_X));
  const heroi = andante({ ...ELENCO.heroi, fase: 0.0 }, { x0: 0, z: Z_DUPLA });
  VEL_HEROI = heroi.v;
  const crianca = andante({ ...ELENCO.crianca, fase: 0.5 }, { x0: 1.5, z: Z_DUPLA, vAlvo: heroi.v });
  // a mulher que vem de frente pisa mais no fundo da calçada (mais longe da câmera) e passa ATRÁS da dupla: o assunto (a dupla) nunca fica escondido
  const mulher = andante({ ...ELENCO.mulher }, { x0: 0, dir: -1, z: Z_MULHER, y: Y_PES + 0.07, vAlvo: 1.35 });
  mulher.x0 = heroiX(6.5) + 4.5 + 1.35 * 6.5; // cruza a dupla perto de t = 6,5 s
  mulher.animar = (t) => { mulher.p.animar(t, 'andando', { yaw: 180 }); mulher.raiz.position.set(mulher.x0 - mulher.p.deslocamento(t), Y_PES + 0.07, Z_MULHER); };
  const idoso = parada({ ...ELENCO.idoso }, { x: ABRIGO_X - 1.9, z: Z_PONTO, dir: 1 });
  const acena = parada({ ...ELENCO.acena }, { x: ABRIGO_X + 0.3, z: Z_PONTO, yaw: 125 }); // de frente para a câmera e para a dupla, o braço levantado de lado aparece
  const sentado = parada({ ...ELENCO.sentado }, { x: ABRIGO_X + 1.9, z: Z_PONTO, dir: -1 });
  const todos = [heroi, crianca, mulher, idoso, acena, sentado];
  for (const q of todos) gente.add(q.raiz);
  raiz.add(mobiliario, gente);
  return { raiz, mobiliario, gente, todos, anim: (t) => todos.forEach((q) => q.animar(t)) };
}

// ---------------------------------------------------------------- primeiro plano: uma copa de árvore que cruza a parte de cima do quadro
function montarFrente(P, semente) {
  const g = grupo('frente'), verde = tons(mistura(COR.verde.base, COR.roxo.base, 0.35));
  const copa = blobs(190, semente + 31, verde, { w: 9, h: 3.0, rMin: 0.4, rMax: 1.0, x: 0, y: 0, z: 0.01 });
  const copa2 = blobs(90, semente + 32, tons(mistura(COR.limao.base, P.ar, 0.35)), { w: 7, h: 2.4, rMin: 0.35, rMax: 0.8, x: 1.2, y: -0.7, z: 0.02, op: 0.95 });
  const galho = poligono([[-6, 1.6], [6, 2.4], [6, 2.0], [-6, 1.2]], tons(mistura(COR.marrom.base, FUNDO.noite, 0.3)), { grad: 'h', z: 0 });
  g.add(galho, copa, copa2);
  g.position.set(mundoX(LARG / 2 + 3, 3.5, PLANOS.frente.d), 8.6, 0); // entra pela direita perto de t = 3,5 s
  return { raiz: g, anim: (t) => { copa.rotation.z = rad(1.2 * Math.sin(2 * Math.PI * t / 6)); copa2.rotation.z = rad(1.6 * Math.sin(2 * Math.PI * (t / 6 - 0.12))); } };
}

// ---------------------------------------------------------------- a cena
export async function criarCena({ semente = 1 } = {}) {
  const P = { ...HORAS.tarde };
  const cal = montarCalcada(P, semente); // primeiro: a velocidade da dupla define a câmera, e a câmera define o alcance das outras camadas
  const fundo = montarFundo(P, semente);
  const [f0, f1] = alcance(PLANOS.fachadas.d, 6);
  const fach = fachadasLimpas(P, { x0: f0, x1: f1, semente: semente + 5, haze: 0.42 });
  fach.raiz.position.y = Y_FACHADA;
  const [a0, a1] = alcance(PLANOS.asfalto.d, 6);
  const asf = asfaltoLimpo({ x0: a0, x1: a1 });
  const frente = montarFrente(P, semente);

  // carros em DUAS camadas, uma por faixa: a faixa de longe sempre atrás da de perto (cores calmas: o assunto são as pessoas)
  const perto = [
    carro('sedan', { cor: 'coral' }, { yRoda: 0.55, dir: 1, v: 9.5, tEntra: 1.2, plano: PLANOS.carrosPerto }),
    carro('onibus', { cor: 'cinza', acento: 'laranja' }, { yRoda: 0.55, dir: 1, v: 5.8, tEntra: 6.4, plano: PLANOS.carrosPerto }),
    carro('hatch', { cor: 'roxo', teto: 'grafite' }, { yRoda: 0.55, dir: 1, v: 10.5, tEntra: 12.8, plano: PLANOS.carrosPerto }),
    carro('moto', { cor: 'laranja' }, { yRoda: 0.55, dir: 1, v: 9.5, tEntra: 15.0, plano: PLANOS.carrosPerto }),
  ];
  const longe = [
    carro('taxi', { cor: 'amarelo' }, { yRoda: 1.5, esc: 0.88, dir: -1, v: 7.2, tEntra: 3.0, plano: PLANOS.carrosLonge }),
    carro('van', { cor: 'branco', acento: 'turquesa' }, { yRoda: 1.5, esc: 0.88, dir: -1, v: 8.2, tEntra: 9.2, plano: PLANOS.carrosLonge }),
    carro('suv', { cor: 'azul' }, { yRoda: 1.5, esc: 0.88, dir: -1, v: 8.6, tEntra: 13.4, plano: PLANOS.carrosLonge }),
  ];
  const gPerto = grupo('carros-perto', perto.map((c) => c.raiz)), gLonge = grupo('carros-longe', longe.map((c) => c.raiz));

  const lista = [
    ['ceu', fundo.ceu.raiz, fundo.ceu.anim], ['nuvens', fundo.nuv.raiz, fundo.nuv.anim], ['longe', fundo.longe.raiz, null], ['meio', fundo.meio.raiz, null],
    ['fachadas', fach.raiz, null], ['asfalto', asf.raiz, null], ['carrosLonge', gLonge, (t) => longe.forEach((c) => c.animar(t))],
    ['carrosPerto', gPerto, (t) => perto.forEach((c) => c.animar(t))], ['calcada', cal.raiz, cal.anim], ['frente', frente.raiz, frente.anim],
  ];
  const camadas = lista.map(([nome, raiz, animar]) => ({ nome, raiz, animar, d: PLANOS[nome].d, z: PLANOS[nome].z }));
  for (const c of camadas) if (['ceu', 'nuvens'].includes(c.nome)) achatar(c.raiz, 0.3); // a biblioteca empilha o céu em dezenas de passos de z
  const cena = cenaEmCamadas({ camadas, camera, k: K_PAR });

  // ---- diagnóstico: o invariante de ordem, conferido em TODOS os instantes amostrados (não só em alguns quadros)
  const porNome = Object.fromEntries(camadas.map((c) => [c.nome, c.raiz]));
  const faixaZ = (o) => { const b = new THREE.Box3().setFromObject(o); return [b.min.z, b.max.z]; };
  const caixaPessoa = (o) => { const b = new THREE.Box3(); o.traverse((m) => { if (!m.isMesh) return; for (let q = m; q && q !== o; q = q.parent) if (q.name === 'sombra') return; b.union(new THREE.Box3().setFromObject(m)); }); return b; }; // sem o decalque de sombra de chão
  const diagnosticar = ({ passo = 0.25 } = {}) => {
    const v = [], ordem = ['ceu', 'nuvens', 'longe', 'meio', 'fachadas', 'asfalto', 'carrosLonge', 'carrosPerto'];
    let amostras = 0;
    for (let t = 0; t <= D + 1e-9; t += passo) {
      cena.animar(t); cena.raiz.updateMatrixWorld(true); amostras++;
      const f = Object.fromEntries(ordem.map((n) => [n, faixaZ(porNome[n])]));
      for (let i = 0; i + 1 < ordem.length; i++) if (!(f[ordem[i]][1] < f[ordem[i + 1]][0])) v.push(`t=${t.toFixed(2)}: ${ordem[i]} (z até ${f[ordem[i]][1].toFixed(3)}) não fica atrás de ${ordem[i + 1]} (z de ${f[ordem[i + 1]][0].toFixed(3)})`);
      const mob = faixaZ(cal.mobiliario), caixasP = cal.todos.map((q) => caixaPessoa(q.raiz)), pes = [Math.min(...caixasP.map((b) => b.min.z)), Math.max(...caixasP.map((b) => b.max.z))];
      if (!(f.carrosPerto[1] < mob[0])) v.push(`t=${t.toFixed(2)}: carrosPerto não fica atrás do mobiliário da calçada`);
      if (!(mob[1] < pes[0])) v.push(`t=${t.toFixed(2)}: o mobiliário da calçada (z até ${mob[1].toFixed(3)}) não fica atrás das pessoas (z de ${pes[0].toFixed(3)})`);
      if (!(pes[1] < faixaZ(frente.raiz)[0])) v.push(`t=${t.toFixed(2)}: as pessoas não ficam atrás da copa da frente`);
      // cada pessoa 3D tem o seu plano de z: duas pessoas que se sobrepõem na tela (em x) não podem se sobrepor em z (o corpo de uma entraria no da outra)
      const cx = caixasP.map((b, i) => ({ i, x0: b.min.x, x1: b.max.x, z0: b.min.z, z1: b.max.z }));
      for (let i = 0; i < cx.length; i++) for (let j = i + 1; j < cx.length; j++) {
        const A = cx[i], B = cx[j];
        if (A.x0 < B.x1 && B.x0 < A.x1 && A.z0 < B.z1 && B.z0 < A.z1) v.push(`t=${t.toFixed(2)}: as pessoas ${i} e ${j} se sobrepõem na tela e também em z (z ${A.z0.toFixed(2)}..${A.z1.toFixed(2)} e ${B.z0.toFixed(2)}..${B.z1.toFixed(2)})`);
      }
      for (const [nome, lista2] of [['faixa de perto', perto], ['faixa de longe', longe]]) {
        const xs = lista2.map((c) => { const p = new THREE.Vector3(); c.raiz.getWorldPosition(p); return [p.x - c.meio, p.x + c.meio, c.tipo]; });
        for (let i = 0; i < xs.length; i++) for (let j = i + 1; j < xs.length; j++) if (xs[i][0] < xs[j][1] && xs[j][0] < xs[i][1]) v.push(`t=${t.toFixed(2)}: ${xs[i][2]} e ${xs[j][2]} se sobrepõem na ${nome}`);
      }
    }
    cena.animar(0);
    return { amostras, violacoes: v };
  };
  const camadasDof = camadas.map((c) => ({ nome: c.nome, obj: c.raiz.parent, desfoque: PLANOS[c.nome].desfoque })); // c.raiz.parent = o slot da camada
  return { raiz: cena.raiz, animar: cena.animar, duracao: D, enquadre: { cx: 0, cy: 3.6, altura: ALTURA }, fundo: '#0B0A3A', diagnosticar, camadasDof, vinheta: 0.12 };
}
