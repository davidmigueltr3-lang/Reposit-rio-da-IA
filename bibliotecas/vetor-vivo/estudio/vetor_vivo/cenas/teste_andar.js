// TESTE do ciclo de andar: três pessoas (adulto, criança e idoso) andando numa calçada com marcas a cada 0,25 m, a câmera acompanhando o adulto.
// Como o chão tem marcas fixas no mundo, o pé de apoio de cada pessoa tem de ficar COLADO numa marca enquanto o corpo passa por cima (se patinar, o pé corre
// em relação à marca). Uso: node vetor_vivo/render_cena.mjs --cena teste-andar --t 0,0.1,0.2 --w 1280 --h 720
import { COR, tons, mistura, retangulo, grupo, lote, R, CONCRETO } from '../ativos/cidades_base.js';
import { criarPessoa } from '../ativos/pessoas.js';

export async function criarCena() {
  const raiz = grupo('teste-andar'), mundo = grupo('mundo');
  raiz.add(mundo);
  mundo.add(R(80, 3, tons(mistura(CONCRETO.base, COR.roxo.base, 0.25)), -20, -3));
  mundo.add(retangulo(80, 0.02, tons('#FFFFFF'), { x: 20, y: 0, ancora: [0.5, 0.5], op: 0.6, grad: 'liso', z: 0.002 })); // linha do chão
  const marcas = [];
  for (let x = -20; x < 60; x += 0.25) marcas.push({ x, y: x % 1 === 0 ? -0.5 : -0.3, w: x % 1 === 0 ? 0.03 : 0.015, h: x % 1 === 0 ? 0.5 : 0.3, cor: tons(mistura(CONCRETO.base, COR.roxo.base, 0.85)) });
  mundo.add(lote(marcas, { forca: 0.05, z: 0.001 }));
  const base = { pele: 'trigo', cabelo: { estilo: 'curto', cor: 'castanho' }, roupa: { tipo: 'camiseta-calca', cor: 'laranja', cor2: 'azul', corManga: 'branco' }, semente: 4, pose: 'andando', fase: 0 };
  const gente = [
    criarPessoa({ ...base }),
    criarPessoa({ ...base, corpo: 'crianca', altura: 1.2, pele: 'castanha', cabelo: { estilo: 'trancas', cor: 'preto' }, roupa: { tipo: 'vestido', cor: 'rosa', cor2: 'amarelo' }, semente: 9, fase: 0.3 }),
    criarPessoa({ ...base, corpo: 'idoso', pele: 'rosada', cabelo: { estilo: 'careca', cor: 'branco' }, roupa: { tipo: 'camiseta-calca', cor: 'verde', cor2: 'marrom' }, semente: 5, fase: 0.6 }),
  ];
  const x0 = [0, 1.4, 3.0], z = [0.5, 0.3, 0.1];
  gente.forEach((p, i) => { p.raiz.position.z = z[i]; mundo.add(p.raiz); });
  const v0 = gente[0].velocidade;
  const animar = (t) => {
    gente.forEach((p, i) => { p.animar(t); p.raiz.position.x = x0[i] + p.deslocamento(t); });
    mundo.position.x = -(x0[0] + v0 * t) - 0.6; // a câmera acompanha o adulto (ele fica à esquerda do centro)
  };
  animar(0);
  return { raiz, animar, duracao: 3, enquadre: { cx: 0.8, cy: 0.35, altura: 2.8 }, fundo: '#1D1070' };
}
