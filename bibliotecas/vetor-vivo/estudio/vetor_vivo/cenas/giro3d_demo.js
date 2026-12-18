// DEMONSTRAÇÃO DE GIRO CONTÍNUO 3D (14 s): a pessoa 3D anda num retângulo pelo chão e VIRA de verdade (corpo, ombros e cabeça girando; a cabeça e os olhos vão na frente do corpo): perfil
// puro à direita (yaw 0), de frente (90), perfil puro à esquerda (180) e de costas (270), sempre no mesmo ciclo de andar por cinemática inversa. Câmera parada.
// Uso: node vetor_vivo/render_cena.mjs --cena giro3d-demo --video vetor_vivo/saida/giro-3d.mp4 --dur 14
import { COR, tons, mistura, circulo, grupo, retangulo, CONCRETO } from '../ativos/cidades_base.js';
import { criarPessoa3D } from '../ativos/pessoa3d.js';
import { ESCALA_GENTE } from './regua_escala.js';

const D = 14, TURN = 0.9;
const suave = (u) => { const x = Math.min(1, Math.max(0, u)); return x * x * x * (x * (6 * x - 15) + 10); };
const VIRADAS = [2.6, 5.7, 8.8, 11.9]; // início de cada virada de 90 graus
const yawEm = (t) => { let y = 0; for (const t0 of VIRADAS) y += 90 * suave((t - t0) / TURN); return y; };

export async function criarCena() {
  const raiz = grupo('giro3d-demo'), mundo = grupo('mundo'); raiz.add(mundo);
  mundo.add(retangulo(40, 6, tons(mistura(CONCRETO.base, COR.roxo.base, 0.25)), { x: 0, y: -3.7, ancora: [0.5, 0.5], grad: 'liso', z: -2 }));
  const chao = grupo('chao-pontos');
  for (let X = -6; X <= 4; X += 1) for (let Z = -1; Z <= 4; Z += 1) { const c = circulo(0.035 * (1 + 0.08 * Z), tons(mistura(CONCRETO.base, COR.roxo.base, 0.7)), { x: X, y: -0.35 * Z - 0.15, grad: 'liso' }); c.position.z = -1.5; chao.add(c); }
  mundo.add(chao);
  const p = criarPessoa3D({ genero: 'm', corpo: 'medio', escala: ESCALA_GENTE, pele: 'trigo', cabelo: { estilo: 'curto', cor: 'castanho' }, roupa: { tipo: 'camiseta-calca', cor: 'laranja', cor2: 'azul', corManga: 'branco' }, aderecos: ['mochila'], pose: 'andando', semente: 4, acessorio: false });
  mundo.add(p.raiz);
  const v = p.velocidade, dt = 1 / 120, N = Math.round(D / dt), X = [-3.2], Zs = [0];
  for (let k = 0; k < N; k++) { const y = (yawEm(k * dt) * Math.PI) / 180; X.push(X[k] + v * Math.cos(y) * dt); Zs.push(Zs[k] + v * Math.sin(y) * dt); }
  const animar = (t) => {
    const k = Math.min(N, Math.max(0, Math.round(t / dt))), z = Zs[k];
    p.raiz.position.set(X[k], -0.35 * z, 0);
    p.raiz.scale.setScalar(1 + 0.08 * z);
    p.animar(t, 'andando', { yaw: yawEm(t), yawCabeca: yawEm(t + 0.18), yawOlhos: yawEm(t + 0.3) });
  };
  animar(0);
  return { raiz, animar, duracao: D, enquadre: { cx: -1.6, cy: 0.9, altura: 4.4 }, fundo: '#1D1070' };
}
