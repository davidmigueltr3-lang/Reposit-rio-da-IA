// AUDITORIA POR ÂNGULO: cada pessoa do ELENCO da rua-viva em OITO ângulos (yaw 0, 45, 90, 135, 180, 225, 270, 315) no mesmo instante, ampliada, para conferir por olho o que
// medir_ordem.mjs confere por raios (rosto na frente, cabelo cobrindo a pele, mochila e bolsa, cadeira, braços e saia). Uso: --cena auditoria-angulos --t 0 --w 3000 --h 3000
import { COR, tons, mistura, grupo, R, CONCRETO } from '../ativos/cidades_base.js';
import { criarPessoa3D } from '../ativos/pessoa3d.js';
import { ELENCO } from './rua_viva.js';
export async function criarCena() {
  const raiz = grupo('auditoria-angulos'), mundo = grupo('mundo'); raiz.add(mundo);
  const nomes = ['heroi', 'crianca', 'mulher', 'idoso', 'acena', 'sentado'], gente = [], yaws = [0, 45, 90, 135, 180, 225, 270, 315];
  nomes.forEach((nome, r) => {
    const y0 = -2.7 * r, cfg = ELENCO[nome], pose = cfg.pose || (['heroi', 'crianca', 'mulher'].includes(nome) ? 'andando' : 'parado');
    mundo.add(R(30, 0.3, tons(mistura(CONCRETO.base, COR.roxo.base, 0.25)), -10, y0 - 0.3));
    yaws.forEach((yaw, k) => { const p = criarPessoa3D({ ...cfg, pose }); p.raiz.position.set(k * 1.35, y0, 0); mundo.add(p.raiz); gente.push({ p, pose, yaw }); });
  });
  const animar = (t) => gente.forEach(({ p, pose, yaw }) => p.animar(t + 0.3 * (p.periodo || 1), pose, { yaw }));
  animar(0);
  return { raiz, animar, duracao: 2, enquadre: { cx: 4.6, cy: -6.5, altura: 17.8 }, fundo: '#1D1070' };
}
