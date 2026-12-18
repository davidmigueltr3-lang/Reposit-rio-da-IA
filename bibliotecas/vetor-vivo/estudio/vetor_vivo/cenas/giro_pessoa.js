// FOLHA DE GIRO: o mesmo personagem de lado (direita), de frente, de lado (esquerda) e de costas, parado e em quatro instantes do ciclo de andar.
// Uso: node vetor_vivo/render_cena.mjs --cena giro-pessoa --t 0 --w 1920 --h 1400
import { COR, tons, mistura, retangulo, grupo, R, CONCRETO } from '../ativos/cidades_base.js';
import { criarPessoaVistas } from '../ativos/pessoas_vistas.js';

export async function criarCena() {
  const raiz = grupo('giro-pessoa'), mundo = grupo('mundo');
  raiz.add(mundo);
  const cfg = { genero: 'm', corpo: 'medio', pele: 'trigo', cabelo: { estilo: 'curto', cor: 'castanho' }, roupa: { tipo: 'camiseta-calca', cor: 'laranja', cor2: 'azul', corManga: 'branco' }, aderecos: ['mochila'], semente: 4, acessorio: false };
  const cfgF = { genero: 'f', corpo: 'magro', pele: 'ebano', cabelo: { estilo: 'longo', cor: 'preto' }, roupa: { tipo: 'vestido', cor: 'turquesa', cor2: 'magenta' }, cabeca: ['brincos'], semente: 12, acessorio: false };
  const yaws = [0, 90, 180, 270], gente = [];
  const linhas = [['parado', 0], ['andando', 0], ['andando', 0.25], ['andando', 0.5], ['andando', 0.75]];
  [[cfg, 0], [cfgF, 5.2]].forEach(([c, x0]) => {
    linhas.forEach(([pose, f], r) => {
      mundo.add(R(30, 0.3, tons(mistura(CONCRETO.base, COR.roxo.base, 0.25)), -10, -2.35 * r - 0.3));
      yaws.forEach((yaw, k) => {
        const p = criarPessoaVistas({ ...c, pose });
        p.raiz.position.set(x0 + k * 1.2, -2.35 * r, 0.3);
        mundo.add(p.raiz);
        gente.push({ p, pose, yaw, f });
      });
    });
  });
  const animar = (t) => gente.forEach(({ p, pose, yaw, f }) => p.animar(pose === 'andando' ? t + f * p.periodo : t, pose, yaw));
  animar(0);
  return { raiz, animar, duracao: 4, enquadre: { cx: 4.5, cy: -3.6, altura: 13.4 }, fundo: '#1D1070' };
}
