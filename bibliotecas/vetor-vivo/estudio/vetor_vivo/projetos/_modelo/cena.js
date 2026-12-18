// A CENA do vídeo: as peças da biblioteca, o cenário de cada ato e o que cada plano mostra.
// Os tempos vêm da voz (tempos.json); o motor (kit/video.js) cuida da câmera que nunca para, das entradas e saídas das peças,
// da troca de cenário na emenda, das placas de texto e do laço do fim. Formato completo: projetos/LEIA_O_PLANO.md.
import { criarVideo } from '../../kit/video.js';

export async function criarCena({ w, h, tempos }) {
  const v = criarVideo({ tempos, w, h });

  // 1. As peças (família e item do INDICE.md; opções das variantes: npm run catalogo -- itens corpo).
  //    largura: fração da largura da tela no zoom 1; u, v: onde fica na tela (u da esquerda, v de cima).
  await v.peca('coracao', { familia: 'corpo', item: 'coracao', opcoes: { vista: 'externa' }, largura: 0.5, u: 0.5, v: 0.4 });

  // 2. Um cenário por ato: o fundo em degradê [cima, baixo] e a luz de trás (anil, turquesa, laranja ou magenta).
  v.cenario('pergunta', { fundo: ['#3A1A9A', '#0B0A3A'], luz: 'magenta' });
  v.cenario('resposta', { fundo: ['#0A4E66', '#0F6F8A'], luz: 'turquesa' });

  // 3. Cada plano do plano.json: o que aparece, para onde a câmera olha (alvo e zoom) e o texto curto na tela.
  v.plano('p01', { mostra: ['coracao'], camera: { alvo: 'coracao', zoom: 1.0, tela: [0.5, 0.4] } });
  v.plano('p02', { mostra: ['coracao'], camera: { alvo: 'coracao', zoom: 1.15, tela: [0.5, 0.42] }, placa: { texto: '1 POR SEGUNDO', de: 0.3 } });

  return v.cena();
}
