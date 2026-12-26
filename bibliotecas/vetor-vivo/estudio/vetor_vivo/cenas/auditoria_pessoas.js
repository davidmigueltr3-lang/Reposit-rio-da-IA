// AUDITORIA DAS PESSOAS DA CENA: cada pessoa do ELENCO da rua-viva, ampliada, em três ângulos (o real da cena, perfil puro e 3/4) e dois instantes, para conferir a ORDEM das partes
// (perna, braço, tronco, cabeça, acessório) e peças deslocadas. Uso: node vetor_vivo/render_cena.mjs --cena auditoria-pessoas --t 0 --w 2400 --h 2400
import { COR, tons, mistura, grupo, R, CONCRETO } from '../ativos/cidades_base.js';
import { criarPessoa3D } from '../ativos/pessoa3d.js';
import { ELENCO } from './rua_viva.js';

export async function criarCena() {
  const raiz = grupo('auditoria-pessoas'), mundo = grupo('mundo'); raiz.add(mundo);
  const nomes = Object.keys(ELENCO), gente = [];
  const yawsReal = { heroi: 0, crianca: 0, mulher: 180, idoso: 0, acena: 125, sentado: 180 };
  nomes.forEach((nome, r) => {
    const y0 = -2.7 * r, cfg = ELENCO[nome], pose = cfg.pose || (['heroi', 'crianca', 'mulher'].includes(nome) ? 'andando' : 'parado');
    mundo.add(R(30, 0.3, tons(mistura(CONCRETO.base, COR.roxo.base, 0.25)), -10, y0 - 0.3));
    [[yawsReal[nome], 0], [0, 0], [45, 0], [yawsReal[nome], 0.4], [0, 0.4], [45, 0.4]].forEach(([yaw, f], k) => {
      const p = criarPessoa3D({ ...cfg, pose }); p.raiz.position.set(k * 1.5, y0, 0); mundo.add(p.raiz); gente.push({ p, pose, yaw, f });
    });
  });
  const animar = (t) => gente.forEach(({ p, pose, yaw, f }) => p.animar(t + f * (p.periodo || 1), pose, { yaw }));
  animar(0);
  return { raiz, animar, duracao: 2, enquadre: { cx: 3.7, cy: -6.4, altura: 17.4 }, fundo: '#1D1070' };
}
