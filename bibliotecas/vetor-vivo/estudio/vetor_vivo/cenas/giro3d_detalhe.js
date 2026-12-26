// DETALHE do giro 3D: o homem em seis ângulos grandes, de 0 (perfil puro) a 150, para conferir o rosto, o perfil e a virada. Uso: --cena giro3d-detalhe --t 0
import { COR, tons, mistura, retangulo, grupo, R, CONCRETO } from '../ativos/cidades_base.js';
import { criarPessoa3D } from '../ativos/pessoa3d.js';
import { ESCALA_GENTE } from './regua_escala.js';
export async function criarCena() {
  const raiz = grupo('giro3d-detalhe'), mundo = grupo('mundo'); raiz.add(mundo);
  const cfg = { genero: 'm', corpo: 'medio', pele: 'trigo', cabelo: { estilo: 'curto', cor: 'castanho' }, roupa: { tipo: 'camiseta-calca', cor: 'laranja', cor2: 'azul', corManga: 'branco' }, aderecos: ['mochila'], semente: 4, acessorio: false, escala: ESCALA_GENTE };
  const yaws = [0, 30, 60, 90, 135, 180], gente = [];
  mundo.add(R(30, 0.3, tons(mistura(CONCRETO.base, COR.roxo.base, 0.25)), -10, -0.3));
  yaws.forEach((yaw, k) => { const p = criarPessoa3D({ ...cfg, pose: 'parado' }); p.raiz.position.set(k * 1.25, 0, 0); mundo.add(p.raiz); gente.push({ p, yaw }); });
  const animar = (t) => gente.forEach(({ p, yaw }) => p.animar(t, 'parado', yaw));
  animar(0);
  return { raiz, animar, duracao: 2, enquadre: { cx: 3.1, cy: 1.1, altura: 2.9 }, fundo: '#1D1070' };
}
