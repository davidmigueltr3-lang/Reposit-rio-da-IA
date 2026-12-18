// Família `robo` (v1): o robô militar de reconhecimento e os sensores que dão a ele os "superpoderes" (detector de minas, radar,
// visão noturna, visão térmica). Original e genérico: nenhum modelo, fabricante, emblema ou texto reais.
// Detalhes de fidelidade e de plano de animação ficam no cabeçalho de cada módulo de apoio (robo_corpo.js, robo_solo.js, robo_sensores.js).
import { criarRobo } from './robo_corpo.js';
import { criarMina, criarVarredura } from './robo_solo.js';
import { criarRadar, criarNoturna, criarTermica } from './robo_sensores.js';

const Q = [0, 1.2, 2.4, 3.6];
const item = (descricao, fn, variantes, enquadrar, extra = {}) => ({ descricao, criar: fn, variantes, quadros: Q, celula: [520, 420], enquadrar, ...extra });

export const familia = {
  id: 'robo',
  nome: 'Robô militar',
  itens: {
    'robo-militar': item('Robô de reconhecimento sobre esteiras: casco com camuflagem, cabeça com lente de visão noturna, lente térmica e emissores infravermelhos, prato de radar que gira, antena em cadeia e braço que varre o solo com sensor de minas. Variantes: cor, acento, camuflagem e radar.',
      (o) => criarRobo(o),
      [{ cor: 'oliva', acento: 'laranja', camuflagem: true, radar: 'prato' }, { cor: 'areia', acento: 'ciano', camuflagem: false, radar: 'cupula', semente: 2 }, { cor: 'cinza', acento: 'limao', camuflagem: true, radar: 'prato', semente: 3 }],
      [-1.7, -0.12, 2.8, 3.05], { fundo: 'violeta' }),
    'mina-enterrada': item('Corte de terreno (grama, terra, pedra) com um artefato enterrado: régua de profundidade, halo de alerta e anéis de eco quando o sensor o acha, e bandeirinha de marcação que sobe por mola. Variantes: tipo do artefato (disco, caixa, cilindro), profundidade e terreno.',
      (o) => criarMina(o),
      [{ tipo: 'disco', prof: 0.75, terreno: 'grama' }, { tipo: 'caixa', prof: 1.0, terreno: 'areia', semente: 2 }, { tipo: 'cilindro', prof: 0.55, terreno: 'lama', semente: 3 }],
      [-1.95, -1.95, 1.95, 0.95], { fundo: 'violeta', celula: [520, 420] }),
    'varredura-do-solo': item('Radar de penetração no solo: o sensor passa sobre o chão, as ondas descem, batem no objeto enterrado e voltam, e a curva em hipérbole se desenha ponto a ponto no radargrama. Variantes: tipo do objeto, profundidade e terreno.',
      (o) => criarVarredura(o),
      [{ tipo: 'disco', prof: 0.8, terreno: 'grama' }, { tipo: 'caixa', prof: 0.55, terreno: 'areia', semente: 2 }, { tipo: 'cilindro', prof: 1.0, terreno: 'lama', semente: 3 }],
      [-1.95, -1.75, 1.95, 1.95], { fundo: 'violeta', celula: [520, 420] }),
    radar: item('Tela de radar circular: moldura de metal, anéis de distância, feixe que gira com rastro que se apaga, ecos que acendem quando o feixe passa e decaem, linhas de varredura e vidro com reflexo. Variantes: cor da tela, número de anéis e relevo.',
      (o) => criarRadar(o),
      [{ cor: 'verde', aneis: 4 }, { cor: 'ambar', aneis: 3, semente: 2 }, { cor: 'ciano', aneis: 5, semente: 3, relevo: false }],
      [-1.65, -1.65, 1.65, 1.65], { fundo: 'violeta', celula: [440, 440] }),
    'visao-noturna': item('Visão noturna monocromática: cenas de floresta, deserto e ruína com lua, estrelas, mato que balança e uma silhueta clara meio escondida; mira que fecha sobre o alvo, grão que troca a cada 0,1 s, linhas de varredura e vinheta. Variantes: cena e tinta.',
      (o) => criarNoturna(o),
      [{ cena: 'floresta', tinta: 'verde' }, { cena: 'deserto', tinta: 'cinza', semente: 2 }, { cena: 'predio', tinta: 'verde', semente: 3 }],
      [-1.65, -1.65, 1.65, 1.65], { fundo: 'violeta', celula: [440, 440] }),
    'visao-termica': item('Visão térmica: o calor aparece em camadas do magenta ao amarelo-branco sobre um fundo frio roxo; pessoa atrás dos galhos, veículo com o motor quente e brasas de uma fogueira apagada; mira de ponto quente que fecha e barra de cores com indicador. Variantes: cena.',
      (o) => criarTermica(o),
      [{ cena: 'pessoa' }, { cena: 'veiculo', semente: 2 }, { cena: 'brasas', semente: 3 }],
      [-1.65, -1.65, 1.65, 1.65], { fundo: 'violeta', celula: [440, 440] }),
  },
};
