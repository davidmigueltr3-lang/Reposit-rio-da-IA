// Teste do ENCAIXE (folha.mjs --encaixe 1): peças de resposta conhecida, para provar que a medida acusa o que tem de acusar.
//   igual-ao-fundo: retângulo na cor do fundo "noite" → no fundo noite tem de dar borda baixa e "some" alto (é o caso negativo);
//   branco: retângulo branco → borda alta no noite, baixa no claro;
//   laranja: cor viva → separa pela cor em todos os fundos.
// Uso (de estudio/): node vetor_vivo/folha.mjs --familia _teste_encaixe --uma 1 --encaixe 1 --fundo noite (e claro)
import { retangulo, grupo } from '../kit/forma.js';
import { COR, FUNDO, tons, naPaleta } from '../kit/cor.js';

const peca = (cor) => async () => ({ raiz: grupo('teste', [retangulo(2, 3, cor, { grad: 'liso' })]) });
export const familia = {
  id: '_teste_encaixe',
  nome: 'Teste do encaixe',
  itens: {
    'igual-ao-fundo': { descricao: 'Retângulo na cor do fundo noite (caso negativo).', criar: peca(tons(naPaleta(FUNDO.noite))) },
    branco: { descricao: 'Retângulo branco.', criar: peca(COR.branco) },
    laranja: { descricao: 'Retângulo laranja.', criar: peca(COR.laranja) },
  },
};
