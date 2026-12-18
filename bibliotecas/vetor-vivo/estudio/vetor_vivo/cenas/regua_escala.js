// RÉGUA DE ESCALA: todos os tamanhos lado a lado, no MESMO plano e na MESMA escala (1 unidade = 1 m), com marcas a cada 0,5 m e uma porta de 2,1 m e um banco de 0,45 m como
// referência. Serve para conferir a coerência entre pessoas, carros e mobiliário antes de montar uma cena (os carros são fiéis às medidas reais; as pessoas são
// estilizadas, com cabeça grande, e na cena vão em ESCALA_GENTE vezes a altura real (1,12: a pessoa de cabeça grande fica um pouco mais alta que o real, mas ainda coerente com os carros) para ficarem coerentes com o resto).
// Uso: node vetor_vivo/render_cena.mjs --cena regua-escala --t 0 --w 1920 --h 1080
import { COR, tons, mistura, retangulo, grupo, lote, R, CONCRETO } from '../ativos/cidades_base.js';
import { criarPessoa } from '../ativos/pessoas.js';
import { ALTURAS } from '../ativos/pessoas_forma.js';
import { familia as FAM_CARROS } from '../ativos/carros.js';

export const ESCALA_GENTE = 1.12;

export async function criarCena() {
  const raiz = grupo('regua-escala'), mundo = grupo('mundo');
  raiz.add(mundo);
  mundo.add(R(40, 3, tons(mistura(CONCRETO.base, COR.roxo.base, 0.25)), -10, -3));
  const marcas = [];
  for (let y = 0; y <= 4.01; y += 0.5) marcas.push({ x: -0.5, y, w: y % 1 === 0 ? 0.5 : 0.25, h: 0.02, cor: tons('#FFFFFF') });
  mundo.add(lote(marcas, { forca: 0.05, z: 0.001 }));
  const dados = [];
  const base = { pele: 'trigo', cabelo: { estilo: 'curto', cor: 'castanho' }, roupa: { tipo: 'camiseta-calca', cor: 'laranja', cor2: 'azul', corManga: 'branco' }, semente: 4, pose: 'parado' };
  const gente = [['magro', 'ebano'], ['medio', 'trigo'], ['robusto', 'oliva'], ['obeso', 'clara'], ['idoso', 'rosada'], ['crianca', 'castanha']].map(([corpo, pele], i) => {
    const alt = ALTURAS[corpo] * ESCALA_GENTE; // (a criança entra com 1,2 m e a mesma escala)
    const p = criarPessoa({ ...base, corpo, pele, altura: ALTURAS[corpo], escala: ESCALA_GENTE, cabelo: { estilo: corpo === 'idoso' ? 'careca' : 'curto', cor: 'castanho' }, semente: 4 + i });
    p.raiz.position.set(0.9 + i * 1.1, 0, 0.3);
    mundo.add(p.raiz);
    dados.push(`${corpo} ${alt.toFixed(2)} m`);
    return p;
  });
  // porta de 2,1 m e banco de 0,45 m
  mundo.add(retangulo(0.9, 2.1, tons('#7A5A8A'), { x: 7.8, y: 0, ancora: [0.5, 0], raio: 0.04, grad: 'liso', z: -0.2 }));
  mundo.add(retangulo(1.4, 0.07, tons('#C9A04A'), { x: 9.1, y: 0.45, ancora: [0.5, 0.5], raio: 0.02, grad: 'liso', z: -0.2 }));
  mundo.add(retangulo(0.07, 0.45, tons('#4A3A6A'), { x: 8.6, y: 0, ancora: [0.5, 0], grad: 'liso', z: -0.2 }));
  mundo.add(retangulo(0.07, 0.45, tons('#4A3A6A'), { x: 9.6, y: 0, ancora: [0.5, 0], grad: 'liso', z: -0.2 }));
  // carros fiéis às medidas reais
  const carros = [['sedan', { cor: 'coral' }, 13.8], ['moto', { cor: 'laranja' }, 18.6]].map(([tipo, v, x]) => {
    const o = FAM_CARROS.itens[tipo].criar({ ...v, v: 0 });
    const g = grupo('carro-' + tipo, [o.raiz]);
    g.position.set(x, 0.55, -0.1);
    mundo.add(g);
    return o;
  });
  const animar = (t) => { gente.forEach((p) => p.animar(t)); carros.forEach((c) => c.animar(t)); };
  animar(0);
  void dados;
  return { raiz, animar, duracao: 1, enquadre: { cx: 9.2, cy: 4.0, altura: 10 }, fundo: '#1D1070' };
}
