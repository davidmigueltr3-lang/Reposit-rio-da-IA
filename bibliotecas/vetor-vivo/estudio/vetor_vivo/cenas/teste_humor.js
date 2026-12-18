// Teste do HUMOR POR TRECHO: um humor diferente a cada segundo (fofinho, neutro, sério, tenso). À esquerda, um retângulo com o token COR.rosa;
// à direita, um com a cor escrita direto naPaleta('#FF7DB5') (o rosa original). Os dois têm de virar o rosa do humor de cada trecho.
// Uso: node vetor_vivo/render_cena.mjs --cena teste-humor --t 0.5,1.5,2.5,3.5   (ou --video ... --dur 4)
import { retangulo, grupo } from '../kit/forma.js';
import { COR, FUNDO, naPaleta } from '../kit/cor.js';

export async function criarCena() {
  const raiz = grupo('teste-humor', [
    retangulo(3, 6, COR.rosa, { x: -2, grad: 'liso' }),
    retangulo(3, 6, naPaleta('#FF7DB5'), { x: 2, grad: 'liso' }),
  ]);
  return {
    raiz, animar() {}, duracao: 4, enquadre: { cx: 0, cy: 0, altura: 10 }, fundo: FUNDO.noite,
    humores: [[0, 'fofinho'], [1, 'neutro'], [2, 'serio'], [3, 'tenso']],
  };
}
