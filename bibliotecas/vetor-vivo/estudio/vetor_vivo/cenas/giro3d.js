// FOLHA DE GIRO 3D: a pessoa 3D (ativos/pessoa3d.js) em oito ângulos (yaw 0 = perfil puro à direita, 90 = frente, 180 = perfil puro à esquerda, 270 = costas, e os quatro 3/4 entre eles)
// em três linhas: parado, e dois instantes do andar. Uso: node vetor_vivo/render_cena.mjs --cena giro3d --t 0 --w 2400 --h 1500
import { COR, tons, mistura, retangulo, grupo, R, CONCRETO } from '../ativos/cidades_base.js';
import { criarPessoa3D } from '../ativos/pessoa3d.js';
import { ESCALA_GENTE } from './regua_escala.js';

export async function criarCena() {
  const raiz = grupo('giro3d'), mundo = grupo('mundo');
  raiz.add(mundo);
  const cfgs = [
    { genero: 'm', corpo: 'medio', pele: 'trigo', cabelo: { estilo: 'curto', cor: 'castanho' }, roupa: { tipo: 'camiseta-calca', cor: 'laranja', cor2: 'azul', corManga: 'branco' }, aderecos: ['mochila'], semente: 4, acessorio: false },
    { genero: 'f', corpo: 'magro', pele: 'ebano', cabelo: { estilo: 'longo', cor: 'preto' }, roupa: { tipo: 'vestido', cor: 'turquesa', cor2: 'magenta' }, cabeca: ['brincos'], semente: 12, acessorio: false },
  ];
  const yaws = [0, 45, 90, 135, 180, 225, 270, 315], gente = [];
  const linhas = [['parado', 0], ['andando', 0.1], ['andando', 0.6]];
  cfgs.forEach((cfg, c) => linhas.forEach(([pose, f], r) => {
    const y0 = -2.5 * (c * 3 + r);
    mundo.add(R(30, 0.3, tons(mistura(CONCRETO.base, COR.roxo.base, 0.25)), -10, y0 - 0.3));
    yaws.forEach((yaw, k) => {
      const p = criarPessoa3D({ ...cfg, escala: ESCALA_GENTE, pose });
      p.raiz.position.set(k * 1.3, y0, 0);
      mundo.add(p.raiz); gente.push({ p, pose, yaw, f });
    });
  }));
  const animar = (t) => gente.forEach(({ p, pose, yaw, f }) => p.animar(pose === 'andando' ? t + f * p.periodo : t, pose, yaw));
  animar(0);
  return { raiz, animar, duracao: 4, enquadre: { cx: 4.5, cy: -6.1, altura: 17 }, fundo: '#1D1070' };
}
