// ORDEM DAS PARTES: o herói da rua-viva andando, em perfil puro (yaw 0), em seis fases do ciclo, em tamanho grande, para conferir a ordem de perna, braço, tronco e cabeça.
// Uso: node vetor_vivo/render_cena.mjs --cena giro3d-andar --t 0 --w 2400 --h 1000
import { COR, tons, mistura, retangulo, grupo, R, CONCRETO } from '../ativos/cidades_base.js';
import { criarPessoa3D } from '../ativos/pessoa3d.js';
import { ESCALA_GENTE } from './regua_escala.js';
export async function criarCena() {
  const raiz = grupo('giro3d-andar'), mundo = grupo('mundo'); raiz.add(mundo);
  const cfg = { genero: 'm', corpo: 'medio', pele: 'trigo', cabelo: { estilo: 'curto', cor: 'castanho' }, roupa: { tipo: 'camiseta-calca', cor: 'laranja', cor2: 'azul', corManga: 'branco' }, olhos: 'marrom', semente: 4, fasePisca: 1.1, escala: ESCALA_GENTE, acessorio: false };
  const yaw = Number(globalThis.__YAW ?? 0), fases = [0, 1 / 6, 2 / 6, 3 / 6, 4 / 6, 5 / 6], gente = [];
  mundo.add(R(30, 0.3, tons(mistura(CONCRETO.base, COR.roxo.base, 0.25)), -10, -0.3));
  fases.forEach((f, k) => { const p = criarPessoa3D({ ...cfg, pose: 'andando' }); p.raiz.position.set(k * 1.15, 0, 0); mundo.add(p.raiz); gente.push({ p, f }); });
  const animar = (t) => gente.forEach(({ p, f }) => p.animar(t + f * p.periodo, 'andando', { yaw }));
  animar(0);
  return { raiz, animar, duracao: 2, enquadre: { cx: 2.9, cy: 1.0, altura: 2.6 }, fundo: '#1D1070' };
}
