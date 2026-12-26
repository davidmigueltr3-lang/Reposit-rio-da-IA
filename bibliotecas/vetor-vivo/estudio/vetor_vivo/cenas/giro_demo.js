// DEMONSTRAÇÃO DE GIRO (14 s): o mesmo personagem anda em retângulo pelo chão e VIRA para a câmera, para o outro lado e de costas, sempre no mesmo ciclo de andar (sem trocar de pose),
// passando pelas quatro vistas: lado direito (yaw 0), frente (90), lado esquerdo (180), costas (270). O corpo anda na velocidade do ciclo por cinemática inversa (o pé de apoio não
// patina na direção em que anda); a vista troca escondida num achatamento horizontal curto. Câmera parada; o chão tem pontos em coordenadas do mundo para se ver o movimento.
// Uso: node vetor_vivo/render_cena.mjs --cena giro-demo --video vetor_vivo/saida/giro-pessoa.mp4 --dur 14
import { COR, tons, mistura, circulo, grupo, retangulo, CONCRETO } from '../ativos/cidades_base.js';
import { criarPessoaVistas } from '../ativos/pessoas_vistas.js';
import { ESCALA_GENTE } from './regua_escala.js';

const D = 14;
const suave = (u) => { const x = Math.min(1, Math.max(0, u)); return x * x * x * (x * (6 * x - 15) + 10); };
// yaw em graus no tempo: 0 (direita) -> 90 (câmera) -> 180 (esquerda) -> 270 (costas) -> 360, com viradas de 0,6 s
const VIRADAS = [[2.5, 0], [5.6, 90], [8.7, 180], [11.8, 270]];
const yawEm = (t) => { let y = 0; for (const [t0, a0] of VIRADAS) y = t >= t0 ? a0 + 90 * suave((t - t0) / 0.6) : y; return t < VIRADAS[0][0] ? 0 : y; };

export async function criarCena() {
  const raiz = grupo('giro-demo'), mundo = grupo('mundo');
  raiz.add(mundo);
  mundo.add(retangulo(40, 6, tons(mistura(CONCRETO.base, COR.roxo.base, 0.25)), { x: 0, y: -3.7, ancora: [0.5, 0.5], grad: 'liso', z: -0.5 }));
  const pontos = [];
  for (let X = -6; X <= 4; X += 1) for (let Z = -1; Z <= 4; Z += 1) pontos.push([X, Z]);
  const chao = grupo('chao-pontos');
  for (const [X, Z] of pontos) { const c = circulo(0.035 * (1 + 0.08 * Z), tons(mistura(CONCRETO.base, COR.roxo.base, 0.7)), { x: X, y: -0.35 * Z - 0.15, grad: 'liso' }); c.position.z = -0.4; chao.add(c); }
  mundo.add(chao);
  const p = criarPessoaVistas({ genero: 'm', corpo: 'medio', escala: ESCALA_GENTE, pele: 'trigo', cabelo: { estilo: 'curto', cor: 'castanho' }, roupa: { tipo: 'camiseta-calca', cor: 'laranja', cor2: 'azul', corManga: 'branco' }, aderecos: ['mochila'], pose: 'andando', semente: 4, acessorio: false });
  mundo.add(p.raiz);
  const v = p.velocidade;
  // trajetória por integração numérica (função pura de t): X' = v cos(yaw), Z' = v sin(yaw) (Z para a câmera)
  const dt = 1 / 120, N = Math.round(D / dt), X = [-3.2], Zs = [0];
  for (let k = 0; k < N; k++) { const y = (yawEm(k * dt) * Math.PI) / 180; X.push(X[k] + v * Math.cos(y) * dt); Zs.push(Zs[k] + v * Math.sin(y) * dt); }
  const animar = (t) => {
    const k = Math.min(N, Math.max(0, Math.round(t / dt))), z = Zs[k], yaw = yawEm(t);
    p.raiz.position.set(X[k], -0.35 * z, 0.3 + 0.01 * z);
    p.raiz.scale.setScalar(1 + 0.08 * z);
    p.animar(t, 'andando', yaw);
  };
  animar(0);
  return { raiz, animar, duracao: D, enquadre: { cx: -1.6, cy: 0.9, altura: 4.4 }, fundo: '#1D1070' };
}
