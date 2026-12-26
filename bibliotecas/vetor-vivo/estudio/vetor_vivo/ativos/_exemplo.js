// Ativo de exemplo e molde: mostra o contrato (ver ../CONTRATO.md) com três itens pequenos.
// Cada item tem `criar(opcoes)` que devolve { raiz, animar?(t) }; `variantes` são as opcoes que a folha mostra lado a lado;
// `quadros` são os instantes t (segundos) que a folha renderiza quando o item anima.
import { COR, FUNDO, tons, naPaleta } from '../kit/cor.js';
import { circulo, retangulo, elipse, anel, traco, grupo, pivo, empilhar, halo, Z, senoide, rad } from '../kit/forma.js';
import { aleatorio } from '../kit/aleatorio.js';

function planetaAneis({ cor = 'laranja', semente = 1 } = {}) {
  const R = aleatorio(semente);
  const raiz = grupo('planeta');
  const corpo = circulo(1, COR[cor], { grad: 'd', forca: 0.7 });
  const faixa = (y, h, c) => elipse(0.98 * Math.sqrt(1 - y * y), h, c, { y, grad: 'liso', op: 0.55 });
  const faixas = [faixa(-0.45, 0.07, COR.magenta), faixa(0.0, 0.1, COR.amarelo), faixa(0.4, 0.06, COR.roxo)];
  const aneis = anel(1.5, 2.1, COR.areia, { esc: [1, 0.28], rot: -12, grad: 'h' });
  const brilho = circulo(0.18, tons(naPaleta('#FFFFFF')), { x: -0.45, y: 0.5, grad: 'liso', op: 0.55 });
  empilhar(raiz, [aneis, corpo, ...faixas, brilho]);
  raiz.rotation.z = rad(R.faixa(-8, 8));
  return { raiz, animar: (t) => { aneis.rotation.z = rad(-12 + senoide(t, 0.25, 4)); } };
}

function predio({ semente = 1 } = {}) {
  const R = aleatorio(semente);
  const w = R.faixa(1.2, 2), h = R.faixa(3, 7);
  const raiz = grupo('predio');
  const corpo = retangulo(w, h, COR.anil, { ancora: [0.5, 0], raio: 0.08, grad: 'h' });
  const janelas = [];
  const cols = Math.floor(w / 0.45), lins = Math.floor(h / 0.7);
  for (let i = 0; i < cols; i++) for (let j = 0; j < lins; j++) {
    const acesa = R.sim(0.55);
    janelas.push(retangulo(0.22, 0.34, acesa ? COR.amarelo : COR.grafite, { x: (i - (cols - 1) / 2) * 0.45, y: 0.5 + j * 0.7, grad: 'v' }));
  }
  const topo = retangulo(w * 0.7, 0.18, COR.roxo, { y: h + 0.09, ancora: [0.5, 0] });
  empilhar(raiz, [corpo, ...janelas, topo]);
  return { raiz };
}

function bacilo({ cor = 'turquesa' } = {}) {
  const raiz = grupo('bacilo');
  const corpo = retangulo(2.2, 0.9, COR[cor], { raio: 0.45, grad: 'v' });
  const nucleoide = traco([[-0.5, 0], [-0.2, 0.15], [0.1, -0.12], [0.45, 0.08]], 0.12, COR.magenta);
  const cilios = [];
  for (let i = 0; i < 7; i++) cilios.push(pivo(-0.9 + i * 0.3, 0.45, [traco([[0, 0], [0, 0.35]], 0.05, COR[cor], { ponta: 'seca' })]));
  empilhar(raiz, [...cilios, corpo, nucleoide]);
  return { raiz, animar: (t) => cilios.forEach((c, i) => { c.rotation.z = rad(senoide(t, 1.2, 18, i * 0.9)); }) };
}

export const familia = {
  id: '_exemplo',
  nome: 'Exemplo (molde)',
  itens: {
    'planeta-aneis': { descricao: 'Planeta com faixas, brilho e anéis que balançam. Variantes mudam a cor.', criar: planetaAneis, variantes: [{ cor: 'laranja' }, { cor: 'turquesa' }, { cor: 'rosa' }], quadros: [0, 1] },
    'predio': { descricao: 'Prédio com janelas acesas e apagadas; a semente muda tamanho e janelas.', criar: predio, variantes: [{ semente: 1 }, { semente: 2 }, { semente: 3 }, { semente: 4 }] },
    'bacilo': { descricao: 'Bactéria em bastão com cílios que ondulam.', criar: bacilo, variantes: [{ cor: 'turquesa' }, { cor: 'coral' }], quadros: [0, 0.3, 0.6] },
  },
};
