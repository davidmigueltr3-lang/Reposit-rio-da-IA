// Folha de TESTE DO KIT: uma célula por primitiva e por modo de degradê, para os defeitos aparecerem na frente de quem mexe no
// kit e não só na de quem o usa. Rode depois de QUALQUER mudança em kit/*.js e OLHE:
//   cd estudio && node vetor_vivo/folha.mjs --familia _kit_teste
// O que procurar: 'r' em círculo tem de ir do claro no centro ao escuro na borda (não chapado, não losango); arco translúcido sem
// pontos nas pontas; volume-iso com a aresta da frente MAIS BAIXA (caixa, não vale); halo por cima dos translúcidos; listras recortadas só dentro da forma; volume com 3 tons; nenhuma célula vazia.
import { COR, tons, naPaleta } from '../kit/cor.js';
import { retangulo, elipse, circulo, anel, poligono, traco, grupo, halo, fatia, rad } from '../kit/forma.js';
import { membroContinuo } from '../kit/membro.js';
import { recortar, volume, esfera, brilho, arco, listras, pontos, nuvem, estrela4, haloEmAneis, cabo, janelas, volumeIso, sombraDeChao } from '../kit/detalhe.js';

function gradientes({ grad = 'v' } = {}) {
  const raiz = grupo('g');
  raiz.add(circulo(1, COR.magenta, { x: -1.5, grad, forca: 0.9 }));
  raiz.add(retangulo(2, 2, COR.turquesa, { x: 1.2, grad, forca: 0.9 }));
  raiz.add(elipse(1.2, 0.6, COR.amarelo, { x: -0.2, y: -1.8, grad, forca: 0.9 }));
  raiz.add(anel(0.4, 0.8, COR.rosa, { x: 2.0, y: -1.8, grad, forca: 0.9 }));
  return { raiz };
}

const RECEITAS = {
  volume: () => volume(2.4, 3, COR.anil, { raio: 0.3 }),
  esfera: () => esfera(1.4, COR.laranja),
  'arco-translucido': () => grupo('a', [retangulo(3.4, 0.9, COR.grafite, { y: 0.9 }), arco(1, 1.4, 20, 200, COR.amarelo, { op: 0.5 }), arco(0.5, 0.8, 200, 340, COR.rosa)]),
  'listras-recortadas': () => recortar(retangulo(3, 2, COR.roxo, { raio: 0.3 }), [listras(4, 3, 30, 0.2, 0.3, tons(naPaleta('#FFFFFF')), { op: 0.6 })]),
  pontos: () => grupo('p', [retangulo(3.6, 2.6, COR.grafite, { raio: 0.2 }), pontos(140, 3, [COR.amarelo.base, COR.rosa.base, COR.ciano.base], { w: 3.4, h: 2.4, rMin: 0.03, rMax: 0.14, z: 0.01 })]),
  nuvem: () => grupo('n', [nuvem(60, 4, COR.verde, { w: 3, h: 1.6, rMin: 0.2, rMax: 0.5 })]),
  estrela4: () => grupo('s', [estrela4(1.2, tons(naPaleta('#FFD13D'))), estrela4(0.5, tons(naPaleta('#FF7DB5')), { x: 1.2, y: 0.8 })]),
  'halo-em-aneis': () => grupo('h', [haloEmAneis(1, 5, COR.azul, 0.2), esfera(0.9, COR.ciano)]),
  cabo: () => grupo('c', [cabo([[-1.6, -0.6], [-0.6, 0.6], [0.6, -0.6], [1.6, 0.6]], 0.28, COR.rosa, tons(naPaleta('#FFFFFF')))]),
  janelas: () => grupo('j', [retangulo(3, 3, COR.anil, { ancora: [0.5, 0], y: -1.5 }), janelas(2.6, 2.8, 4, 4, 7, { y: -1.4, z: 0.01 })]),
  'volume-iso': () => volumeIso(1.6, 1.2, 1.6, COR.coral, { y: -1.2 }),
  'brilho-e-sombra': () => grupo('b', [sombraDeChao(2.6, 0.4, { y: -1.3 }), circulo(1, COR.turquesa), brilho(0.4, { x: -0.3, y: 0.4 })]),
  'translucido-sobre-halo': () => grupo('t', [halo(1.8, naPaleta('#FFB347'), 0.9), recortar(retangulo(2.4, 1.6, COR.roxo, { raio: 0.2, z: 0.02 }), [retangulo(1.2, 3, tons(naPaleta('#FFFFFF')), { rot: 30, op: 0.45, z: 0.03 })])]),
};

// membroContinuo: o mesmo membro em ângulos de dobra de 0 a 140 graus (a dobra não pode ter emenda, quina nem dobrar sobre si mesma)
function membros({ dobra = 0, luz = 1, forca = 0.3 } = {}) {
  const raiz = grupo('m');
  // o da esquerda leva vincos de pele (lentes sombreadas no cotovelo e no pulso); o da direita, faixas de traje (retas, de cor) e a luz do outro lado
  [[0.4, 0.34, [[0, 0.2], [0.35, 0.18], [0.5, 0.15], [0.62, 0.17], [1, 0.1]], COR.coral, [[0.43, 0.03], [0.62, 0.02]]], [0.34, 0.3, [[0, 0.12], [0.5, 0.1], [1, 0.07]], COR.turquesa, [[0.2, 0.04, 1, COR.amarelo, true], [0.5, 0.025, 0.9, COR.branco, true]]]].forEach(([L1, L2, est, cor, vincos], k) => {
    const m = membroContinuo({ L1, L2, est, cor, luz: k ? -luz : luz, forca, vincos });
    m.dobrar(rad(dobra));
    m.raiz.position.set(k ? 0.4 : -0.4, 0.7, 0);
    raiz.add(m.raiz);
  });
  return { raiz };
}
function membroAnima() {
  const raiz = grupo('m');
  const m = membroContinuo({ L1: 0.4, L2: 0.34, est: [[0, 0.2], [0.35, 0.18], [0.5, 0.15], [0.62, 0.17], [1, 0.1]], cor: COR.laranja, forca: 0.4 });
  m.raiz.position.y = 0.6;
  raiz.add(m.raiz);
  const animar = (t) => m.dobrar(rad(-70 - 70 * Math.sin(t * 2.6)));
  animar(0);
  return { raiz, animar };
}

export const familia = {
  id: '_kit_teste',
  nome: 'Teste do kit (olhe depois de mexer em kit/)',
  itens: {
    'membro-continuo': { descricao: 'membroContinuo em dobras de 0, 35, 70, 110 e 140 graus (e a luz do outro lado), com vincos de pele (esquerda) e faixas de traje (direita): sem emenda, os vincos acompanham a dobra, o contorno do lado de dentro não dobra sobre si mesmo.', criar: membros, variantes: [0, 35, 70, 110, -35, -110, 140].map((dobra) => ({ dobra })), celula: [260, 300], enquadrar: [-0.9, -0.9, 0.9, 0.9] },
    'membro-dobrando': { descricao: 'membroContinuo dobrando em loop: a geometria é recalculada a cada quadro.', criar: membroAnima, quadros: [0, 0.3, 0.6, 0.9, 1.2, 1.5], celula: [260, 300], enquadrar: [-0.9, -0.9, 0.9, 0.9] },
    gradientes: { descricao: 'Círculo, retângulo, elipse e anel em cada modo de degradê. O radial (r) tem de ir do claro no centro ao escuro na borda.', criar: gradientes, variantes: ['v', 'h', 'hr', 'd', 'r', 'liso'].map((grad) => ({ grad })), celula: [300, 300] },
    receitas: { descricao: 'Uma célula por receita de kit/detalhe.js.', criar: ({ r }) => ({ raiz: RECEITAS[r]() }), variantes: Object.keys(RECEITAS).map((r) => ({ r })), celula: [300, 300], enquadrar: [-2.3, -2.1, 2.3, 2.1] },
  },
};
