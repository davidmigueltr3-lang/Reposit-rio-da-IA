// FAMÍLIA CIDADES (vetor vivo, v2): cenário urbano em VISTA LATERAL, 1 unidade = 1 metro, tudo em pé com a origem no chão (y = 0).
// Tudo feito em código (Three.js), sem contorno, com volume de 3 tons recortado por máscara (kit recortar/volume), luz da esquerda,
// janelas em 3 estados (acesa, apagada com reflexo, com cortina), halos, bokeh, blobs, bruma por profundidade e sombra de chão.
//
// FIEL (conferido): escalas em metros (andar 3,1 a 3,6 m, porta 2,5 m, hidrante 1 m, semáforo 4,4 m, vagão 15,5 m, tunel de 6 m de pé direito,
//   torre de 76 a 100 m); a ordem e a profundidade do solo (terra, argila, rocha), os tubos no lugar certo (cabos, água, gás, esgoto), o ciclo do
//   semáforo (verde 3,6 s, amarelo 1 s, vermelho 3,4 s, pedestre com pisca no fim); a ponte suspensa (cabo parabólico, pendurais, vãos laterais).
// ESTILIZADO: proporções de prédios e torres (mais esbeltos que o real), janelas em lote (moldura e vidro simplificados), vagão sem
//   bogies detalhados, árvores como aglomerados de blobs, a casa em corte sem estrutura (paredes de poché), moto e carro não existem aqui
//   (família carros). Sem letras, sem logotipos, sem monumentos: placas são painéis com pontos de cor; a cruz do hospital é uma cruz
//   arredondada sobre disco, não o emblema de uma organização.
//
// PLANO DE ANIMAÇÃO (camadas, pivôs, movimento; tudo em kit/anim.js, função pura de t):
//  predios: camadas = corpo (volume), janelas (3 lotes de luz com opacidade que respira, fase por grupo), fachada (toldo, varal, ACs, placa),
//    telhado (antena, caixa-d'água, ventilador, painel), fumaça/vapor. Pivôs: toldo = festão em fila; varal/bandeira/balanço = cadeia com
//    atraso 0,1 s; ponteiros do relógio "batem" com mola; antena/farol: sobe rápido, desce devagar. Nada liga/desliga seco.
//  skyline-dia / skyline-noite / bairro-completo: 8 camadas (céu d=22, nuvens 14, cidade-longe 9, aves 7,5, nuvens-baixas 6, cidade-meio 3,5,
//    cidade-perto 0, frente -1,2). Câmera em ciclo fechado de 12 s (deriva x/y, zoom 7% e roll 0,4°), reflexos de lente na direção do sol/lua;
//    nuvens deslizam em laço com ease nas pontas; estrelas piscam em contrafase; estrela cadente entra e sai com ease; copas em fila.
//  rua: 7 camadas (céu, cidade-longe, cidade-meio, fachada, rua, frente); semáforo com troca suave de brilho; mariposas em órbita no poste.
//  arvores-e-parque: copa em 3 camadas (atraso 0,18 s), pinheiro em sino de vento, palmeira em cadeia, borboleta em laço, folhas que caem.
//  ponte / torre-de-radio / metro-subterraneo / casa-em-corte: cada um é uma cena em camadas (ver o cabeçalho de cada arquivo).
//
// CAMADAS (kit/camadas.js; soCamadas(item, ['assunto']) pega só a peça). O que não tem marca é o assunto. As peças de biblioteca
// (prédio, árvore, mobiliário, poste) marcam o brilho, a fumaça, a folhagem e o pontilhado delas com daPeca (segue a peça: assunto
// quando ela é o assunto, contexto ou fundo quando a cena a põe lá) e o cenário próprio com a camada de cenário.
//  predios: o prédio com as luzes, plantas, fumaça e o brilho das janelas = assunto; árvores e poste ao lado = contexto; calçada = chão;
//    bokeh = ambiente; a névoa na cintura do arranha-céu = ambiente.
//  arvores-e-parque: a árvore, o arbusto ou o canteiro = assunto; colinas e lua = fundo; bokeh = ambiente; monte de grama com flores,
//    cogumelos e pedrinhas (e a calçada do canteiro) = chão.
//  mobiliario-urbano: a peça = assunto; fachada com toldo e luminária = fundo; calçada = chão; bokeh = ambiente.
//  cenas (skyline, rua, ponte, torre, casa, metrô, bairro): céu, sol, lua, nuvens, colinas e cidade de longe = fundo; estrelas, bokeh,
//    poeira e aves = ambiente; rua, calçada, água e gramado = chão; reflexos de lente e primeiro plano = frente; o assunto e o contexto
//    de cada uma estão no cabeçalho da função que a monta.
import { COR } from '../kit/cor.js';
import { PREDIOS_A } from './cidades_predios.js';
import { PREDIOS_B } from './cidades_predios2.js';
import { cenaSkyline, cenaBairro } from './cidades_cenas.js';
import { rua, MOBILIARIO } from './cidades_rua.js';
import { VERDE } from './cidades_verde.js';
import { ponte, torreRadio, metroSubterraneo } from './cidades_infra.js';
import { casaEmCorte } from './cidades_casa.js';

const PREDIOS = { ...PREDIOS_A, ...PREDIOS_B };
const NOMES = ['residencial', 'comercial', 'torre', 'arranha', 'casa', 'loja', 'hospital', 'escola', 'fabrica', 'antigo'];

export const familia = {
  id: 'cidades',
  nome: 'Cidades',
  itens: {
    predios: {
      descricao: '10 tipos de prédio (residencial, comercial, torre de vidro, arranha-céu, casa, loja, hospital, escola, fábrica, antigo) com volume de 3 tons, janelas em 3 estados, fachada e telhado completos.',
      criar: ({ tipo = 'residencial', ...o } = {}) => PREDIOS[tipo](o),
      variantes: NOMES.map((tipo) => ({ tipo })),
      quadros: [0, 1.6],
      fundo: 'violeta',
      celula: [512, 512],
    },
    'skyline-dia': {
      descricao: 'Cidade em 8 camadas com paralaxe (céu, nuvens, longe, meio, perto, frente), bruma, câmera em deriva com zoom, reflexos de lente. Dia, pôr do sol e manhã.',
      criar: ({ semente = 1, hora = 'dia' } = {}) => cenaSkyline({ semente, hora }),
      variantes: [{ semente: 1, hora: 'dia' }, { semente: 2, hora: 'tarde' }, { semente: 3, hora: 'manha' }],
      quadros: [0, 3, 6, 9],
      fundo: 'dia',
      celula: [640, 360],
      enquadrar: [-118, -13, 118, 120],
    },
    'skyline-noite': {
      descricao: 'Cidade de noite em camadas: lua com crateras, estrelas que piscam, estrela cadente, janelas que respiram, faróis de aeronave, câmera em deriva.',
      criar: ({ semente = 1, hora = 'noite' } = {}) => cenaSkyline({ semente, hora }),
      variantes: [{ semente: 4, hora: 'noite' }, { semente: 5, hora: 'noiteQuente' }, { semente: 6, hora: 'noite' }],
      quadros: [0, 3, 6, 9],
      fundo: 'noite',
      celula: [640, 360],
      enquadrar: [-118, -13, 118, 120],
    },
    rua: {
      descricao: 'Rua à noite com a cidade ao fundo em camadas: calçada, pista, faixa de pedestres, poste com mariposas, semáforo que cicla com troca suave, hidrante, lixeira, banco, vaso, bolardo.',
      criar: ({ semente = 1, hora = 'noite' } = {}) => rua({ semente, hora }),
      variantes: [{ semente: 1, hora: 'noite' }, { semente: 2, hora: 'noiteQuente' }, { semente: 3, hora: 'noite' }],
      quadros: [0.5, 4, 5.5, 7.4],
      fundo: 'noite',
      celula: [600, 480],
      enquadrar: [-12.5, -8.6, 12.5, 11.4],
    },
    'arvores-e-parque': {
      descricao: 'Árvores redondas (verde com frutos, outono, cerejeira), pinheiros, palmeiras, arbustos e canteiro com banco: copas em 3 camadas que balançam em fila, folhas que caem, borboletas.',
      criar: ({ tipo = 'redonda', ...o } = {}) => ({ redonda: VERDE.arvoreRedonda, pinheiro: VERDE.pinheiro, palmeira: VERDE.palmeira, arbusto: VERDE.arbusto, canteiro: VERDE.canteiro })[tipo](o),
      variantes: [
        { tipo: 'redonda', semente: 1, frutos: COR.vermelho }, { tipo: 'redonda', semente: 4, cor: COR.laranja }, { tipo: 'redonda', semente: 6, cor: COR.rosa },
        { tipo: 'pinheiro', semente: 1 }, { tipo: 'pinheiro', semente: 2, tiers: 6, altura: 20 },
        { tipo: 'palmeira', semente: 1 }, { tipo: 'palmeira', semente: 5, lado: -1, altura: 12 },
        { tipo: 'arbusto', semente: 1 }, { tipo: 'arbusto', semente: 3, cor: COR.limao, aparado: true, flores: null },
        { tipo: 'canteiro', semente: 1 },
      ],
      quadros: [0, 1.1, 2.2],
      fundo: 'violeta',
      celula: [512, 512],
    },
    ponte: {
      descricao: 'Ponte suspensa em 8 camadas com paralaxe: céu, nuvens, cidade ao fundo, colinas, ponte com torres, cabos e pendurais, água com reflexos, veleiro, aves e juncos no primeiro plano.',
      criar: ({ semente = 1, hora = 'tarde', ...o } = {}) => ponte({ semente, hora, ...o }),
      variantes: [{ semente: 1, hora: 'tarde' }, { semente: 2, hora: 'noite', cor: COR.magenta }, { semente: 3, hora: 'manha', cor: COR.laranja, corCabo: COR.areia }],
      quadros: [0, 1.7, 4, 8],
      fundo: 'violeta',
      celula: [600, 440],
      enquadrar: [-98, -30, 98, 106],
    },
    'torre-de-radio': {
      descricao: 'Torre de treliça em faixas alternadas com pratos, painéis, luzes em cascata e ondas de rádio, entre montanhas e pinheiros em camadas com paralaxe. 3 alturas e cores.',
      criar: ({ semente = 1, hora = 'noite', ...o } = {}) => torreRadio({ semente, hora, ...o }),
      variantes: [{ semente: 1 }, { semente: 2, altura: 76, cor1: COR.vermelho, hora: 'noiteQuente' }, { semente: 3, altura: 100, cor1: COR.turquesa }],
      quadros: [0, 1.1, 3.3, 6.6],
      fundo: 'noite',
      celula: [400, 640],
      enquadrar: [-40, -6, 40, 118],
    },
    'casa-em-corte': {
      descricao: 'Casa em corte com 3 cômodos vazios (sala, cozinha, quarto), escada, terraço e móveis; ventilador, relógio, planta suspensa, vapor, TV e cortinas se mexem; céu, colinas, árvores e primeiro plano em camadas.',
      criar: ({ semente = 1, hora = 'dia' } = {}) => casaEmCorte({ semente, hora }),
      variantes: [{ semente: 1, hora: 'dia' }, { semente: 2, hora: 'tarde' }, { semente: 3, hora: 'manha' }],
      quadros: [0, 1.1, 3, 6],
      fundo: 'dia',
      celula: [640, 340],
      enquadrar: [-13, -3.4, 13, 10],
    },
    'metro-subterraneo': {
      descricao: 'Corte do solo com rua em cima, camadas de terra e pedra, tubulações, esgoto, túnel com trem que abre as portas em ease, gotas e sinal; cidade ao fundo em camadas. 3 cores de trem e horários.',
      criar: ({ semente = 1, hora = 'noite', ...o } = {}) => metroSubterraneo({ semente, hora, ...o }),
      variantes: [{ semente: 1, hora: 'noite' }, { semente: 2, hora: 'noiteQuente', corTrem: COR.azul }, { semente: 3, hora: 'tarde', corTrem: COR.magenta }],
      quadros: [0, 2.0, 3.4, 5.2],
      fundo: 'noite',
      celula: [760, 400],
      enquadrar: [-35, -23, 35, 13],
    },
    'bairro-completo': {
      descricao: 'Bairro em camadas: céu, nuvens, cidade ao longe e no meio, fileira de prédios completos em escala real (casa, loja, residencial, antigo, comercial, hospital, escola), postes, árvores e primeiro plano.',
      criar: ({ semente = 1, hora = 'dia' } = {}) => cenaBairro({ semente, hora }),
      variantes: [{ semente: 1, hora: 'dia' }, { semente: 2, hora: 'tarde' }, { semente: 3, hora: 'noite' }],
      quadros: [0, 4, 8],
      fundo: 'dia',
      celula: [640, 360],
      enquadrar: [-84, -14, 84, 80],
    },
    'mobiliario-urbano': {
      descricao: 'Peças pequenas ampliadas: hidrante, lixeira, banco, vaso, bicicletário e bolardo, com volume de 3 tons, brilho e movimento.',
      criar: ({ peca = 'hidrante', ...o } = {}) => MOBILIARIO[peca](o),
      variantes: [{ peca: 'hidrante' }, { peca: 'hidrante', cor: COR.amarelo }, { peca: 'lixeira' }, { peca: 'lixeira', cor: COR.azul }, { peca: 'banco' }, { peca: 'banco', cor: COR.azul }, { peca: 'vaso' }, { peca: 'bicicletario' }, { peca: 'bolardo' }],
      quadros: [0, 1.4],
      fundo: 'noite',
      celula: [400, 400],
    },
  },
};
