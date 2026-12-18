// TESTE de gênero por forma: homens (em cima) e mulheres (embaixo) com a MESMA roupa e as mesmas cores, em três corpos (magro, médio, robusto) e um idoso e uma criança.
// A leitura tem de vir do corpo (ombros, peito, cintura, quadril, pescoço), do queixo, do nariz e do cabelo, não da roupa. Uso:
// node vetor_vivo/render_cena.mjs --cena teste-generos --t 0 --w 1920 --h 1080
import { COR, tons, mistura, retangulo, grupo, R, CONCRETO } from '../ativos/cidades_base.js';
import { criarPessoa } from '../ativos/pessoas.js';
import { ESCALA_GENTE } from './regua_escala.js';

export async function criarCena() {
  const raiz = grupo('teste-generos'), mundo = grupo('mundo');
  raiz.add(mundo);
  const roupa = { tipo: 'camiseta-calca', cor: 'turquesa', cor2: 'anil', corManga: 'turquesa' };
  const corpos = [['magro', 1.0], ['medio', 2.1], ['robusto', 3.2], ['idoso', 4.3], ['crianca', 5.2]];
  const gente = [];
  for (const [gen, y] of [['m', 3.9], ['f', 0]]) {
    mundo.add(R(40, 3, tons(mistura(CONCRETO.base, COR.roxo.base, 0.25)), -10, y - 3));
    corpos.forEach(([corpo, x], i) => {
      const cab = gen === 'm' ? { estilo: 'curto', cor: 'castanho' } : { estilo: corpo === 'crianca' ? 'trancas' : 'longo', cor: 'castanho' };
      const p = criarPessoa({ genero: gen, corpo, escala: ESCALA_GENTE, pele: 'trigo', cabelo: cab, roupa, olhos: 'marrom', semente: 3 + i, pose: 'parado', acessorio: false, barba: gen === 'm' && corpo === 'idoso' ? 'barba' : undefined });
      p.raiz.position.set(x, y, 0.3);
      mundo.add(p.raiz); gente.push(p);
    });
  }
  const animar = (t) => gente.forEach((p) => p.animar(t));
  animar(0);
  return { raiz, animar, duracao: 1, enquadre: { cx: 3.2, cy: 3.1, altura: 8.0 }, fundo: '#1D1070' };
}
