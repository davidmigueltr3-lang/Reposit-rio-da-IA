// CICLO DO CORRER 3D: três pessoas do ELENCO (herói, mulher de vestido, criança) em perfil puro, doze fases do ciclo lado a lado (fase 0 = pouso do pé de perto), com o chão marcado,
// para conferir por olho o apoio (pé parado no chão), as duas fases de voo, o joelho e o balanço dos braços. Uso: --cena ciclo-correr --t 0 --w 2600 --h 1000
import { COR, tons, mistura, grupo, R, CONCRETO } from '../ativos/cidades_base.js';
import { criarPessoa3D } from '../ativos/pessoa3d.js';
import { CICLO_CORRER } from '../ativos/pessoas_poses.js';
import { ELENCO } from './rua_viva.js';
export async function criarCena() {
  const raiz = grupo('ciclo-correr'), mundo = grupo('mundo'); raiz.add(mundo);
  const nomes = ['heroi', 'mulher', 'crianca'], gente = [], N = 12;
  nomes.forEach((nome, r) => {
    const y0 = -2.6 * r;
    mundo.add(R(30, 0.3, tons(mistura(CONCRETO.base, COR.roxo.base, 0.25)), -4, y0 - 0.3));
    for (let k = 0; k < N; k++) { const p = criarPessoa3D({ ...ELENCO[nome], pose: 'correndo', fase: 0 }); p.raiz.position.set(k * 1.5, y0, 0); mundo.add(p.raiz); gente.push({ p, k }); }
  });
  const animar = (t) => gente.forEach(({ p, k }) => p.animar(t + (k / N) * p.periodo * CICLO_CORRER, 'correndo', { yaw: 0 }));
  animar(0);
  return { raiz, animar, duracao: 2, enquadre: { cx: 8.25, cy: -2.4, altura: 8.6 }, fundo: '#1D1070' };
}
