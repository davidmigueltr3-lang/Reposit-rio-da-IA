// AUDITORIA DAS POSES DE CORRER E APONTAR: quatro pessoas do ELENCO da rua-viva (heroi com bolsa, mulher de vestido, crianca com mochila, o homem de barba e óculos) em cada pose (correndo e apontando)
// nos OITO ângulos (yaw 0, 45, 90, 135, 180, 225, 270, 315), ampliadas, para conferir por olho o que medir_ordem.mjs --poses correndo,apontando confere por raios (pernas dentro da saia, braço esticado,
// bolsa e mochila, rosto). Uso: --cena auditoria-poses --t 0 --w 2800 --h 3000
import { COR, tons, mistura, grupo, R, CONCRETO } from '../ativos/cidades_base.js';
import { criarPessoa3D } from '../ativos/pessoa3d.js';
import { CICLO_CORRER } from '../ativos/pessoas_poses.js';
import { ELENCO } from './rua_viva.js';
export async function criarCena() {
  const raiz = grupo('auditoria-poses'), mundo = grupo('mundo'); raiz.add(mundo);
  const nomes = ['heroi', 'mulher', 'crianca', 'sentado'], poses = ['correndo', 'apontando'], gente = [], yaws = [0, 45, 90, 135, 180, 225, 270, 315];
  let r = 0;
  for (const pose of poses) for (const nome of nomes) {
    const y0 = -2.5 * r++, cfg = { ...ELENCO[nome], pose };
    mundo.add(R(30, 0.3, tons(mistura(CONCRETO.base, COR.roxo.base, 0.25)), -10, y0 - 0.3));
    yaws.forEach((yaw, k) => { const p = criarPessoa3D(cfg); p.raiz.position.set(k * 1.35, y0, 0); mundo.add(p.raiz); gente.push({ p, pose, yaw }); });
  }
  // instante escolhido: corrida logo depois da saída do pé de trás (fase 0,40 do ciclo, pé de balanço subindo atrás, voo começando); apontar com o braço já esticado
  const animar = (t) => gente.forEach(({ p, pose, yaw }) => p.animar(pose === 'correndo' ? t + 0.40 * (p.periodo || 1) * CICLO_CORRER : t + 1.8, pose, { yaw }));
  animar(0);
  return { raiz, animar, duracao: 2, enquadre: { cx: 4.6, cy: -8.8, altura: 22.4 }, fundo: '#1D1070' };
}
