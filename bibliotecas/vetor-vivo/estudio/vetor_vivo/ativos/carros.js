// Família `carros` (v2). Veículos em vista lateral, olhando para +x, origem no centro entre as rodas, rodas em y = 0. 1 unidade = 1 metro.
// Genéricos: nenhum modelo, marca ou logotipo reais; as silhuetas são inventadas aqui. Pessoas em silhueta, sem rosto reconhecível.
//
// FIEL: comprimento e altura de cada classe (sedan 4,6 m, hatch 4,0, suv 4,8, van 5,5, picape 5,4, caminhão 8,7, ônibus 10,7, bombeiro 8,5),
//       diâmetro das rodas, posição das rodas, do motor, das luzes e do escapamento, e o sentido do giro das rodas (rolam para +x).
// ESTILIZADO: proporções levemente exageradas (cabine pequena, rodas grandes), lataria sem vincos reais, vidros sem pilares finos,
//       cruz da ambulância arredondada e genérica (a cruz vermelha oficial é símbolo protegido), viatura e bombeiro sem emblema,
//       pessoas só em silhueta atrás do vidro, física do solavanco ilustrativa (mola de 2ª ordem, não simulação).
//
// PLANO DE ANIMAÇÃO COMUM (detalhado em carros_base.js): camadas sombra, rodas (1 pivô por roda), chassi (heave/pitch por mola),
// ocupantes (seguem com atraso), antena (cadeia de 3 pivôs), luzes (halos que respiram, piscas e sirenes com transição suave),
// fumaça (3 baforadas em ciclo). O solavanco chega ao eixo da frente e depois ao de trás; a carroceria passa do ponto e assenta.
// Movimento próprio por item:
//   sedan, hatch, suv ... antena em cadeia; ocupantes balançam; suv com caixa de teto opcional
//   van ................. igual; trilho da porta de correr e ventoinha de teto
//   picape .............. carga (caixas ou barris) quica com atraso e amplitude diferentes por peça (cadeia)
//   caminhao ............ baú segue a cabine com atraso; para-lama de borracha pendular; chaminé com fumaça
//   onibus .............. passageiros em pé seguem com atraso por pessoa; placa de linha com brilho
//   taxi ................ letreiro com halo que respira
//   ambulancia .......... barra de sirene com 2 lâmpadas alternando com transição suave
//   carro-de-policia .... idem + holofote; defensa dianteira
//   carro-de-bombeiro ... escada e carretel seguem a carroceria com atraso (passam do ponto); sirene
//   moto / bicicleta .... ver carros_duasrodas.js (garfo telescópico, IK de braços e pernas, cachecol e rabo em cadeia)
//   carro-em-corte ...... ver carros_corte.js (molas que esticam, pistões em fase, tanque que chacoalha, células que acendem em sequência)
//   farol-e-luzes ....... ver carros_corte.js (lâmpadas com atraso, freio por mola, pisca em varredura)
//   transito ............ ver carros_transito.js (7 camadas com paralaxe, câmera em deriva, reflexos de lente)
// CAMADAS (kit/camadas.js): cada veículo é só assunto (brilho de farol, lanterna, pisca, sirene e letreiro e a fumaça vêm marcados
// como da peça; a sombra de contato vai junto). Só o trânsito traz cenário (fundo, ambiente, chão, contexto, frente: ver carros_transito.js).
import { criar } from './carros_specs.js';
import { moto, bicicleta } from './carros_duasrodas.js';
import { carroEmCorte, farolELuzes } from './carros_corte.js';
import { transito } from './carros_transito.js';

const Q = [0, 0.1, 0.2, 0.3];
const celula = [404, 204];
const item = (descricao, fn, variantes, enquadrar, extra = {}) => ({ descricao, criar: fn, variantes, quadros: Q, celula, enquadrar, ...extra });

export const familia = {
  id: 'carros',
  nome: 'Carros',
  itens: {
    sedan: item('Sedan de três volumes com lataria em 3 tons, vidros com reflexo e ocupantes, aros de 5 raios, antena, retrovisor e fumaça. Variantes: cor, teto de 2ª cor, freio e pisca.', criar.sedan,
      [{ cor: 'magenta' }, { cor: 'turquesa', teto: 'grafite', luzes: { freio: true } }, { cor: 'laranja', teto: 'branco', luzes: { pisca: 'd' } }], [-2.85, -0.2, 3.1, 1.85]),
    hatch: item('Hatch compacto com aerofólio, tampa traseira inclinada e vidros com reflexo. Variantes: cor e teto de 2ª cor.', criar.hatch,
      [{ cor: 'turquesa' }, { cor: 'amarelo', teto: 'grafite' }, { cor: 'roxo', teto: 'rosa', luzes: { pisca: 'd' } }], [-2.5, -0.2, 3.0, 1.85]),
    suv: item('SUV alto com rodas de 6 raios, barras de teto, estribo e caixa de teto opcional. Variantes: cor e caixa de teto.', criar.suv,
      [{ cor: 'laranja' }, { cor: 'verde', bagageiro: 'roxo' }, { cor: 'azul', bagageiro: 'amarelo', luzes: { freio: true } }], [-3.0, -0.2, 3.3, 2.25]),
    van: item('Van de uma caixa só, faixa lateral, trilho da porta de correr, rack e ventoinha de teto. Variantes: cor e faixa.', criar.van,
      [{ cor: 'turquesa', acento: 'amarelo' }, { cor: 'laranja', acento: 'branco' }, { cor: 'azul', acento: 'ciano', luzes: { freio: true } }], [-3.2, -0.2, 3.5, 2.55]),
    picape: item('Picape com caçamba aberta e carga solta que quica com atraso por peça. Variantes: cor e carga (vazia, caixas, barris).', criar.picape,
      [{ cor: 'azul' }, { cor: 'vermelho', carga: 'caixas' }, { cor: 'verde', carga: 'barris' }], [-3.2, -0.2, 3.6, 2.65]),
    caminhao: item('Caminhão com cabine, baú com volume e fita refletiva, para-lama pendular e chaminé com fumaça. Variantes: cores da cabine e do baú.', criar.caminhao,
      [{ cor: 'laranja', acento: 'turquesa' }, { cor: 'azul', acento: 'amarelo' }, { cor: 'magenta', acento: 'branco' }], [-5.1, -0.3, 5.7, 3.9]),
    onibus: item('Ônibus urbano com janelas em fila, porta dupla, passageiros em silhueta, placa de linha e ar-condicionado no teto. Variantes: cor.', criar.onibus,
      [{ cor: 'amarelo' }, { cor: 'turquesa' }, { cor: 'magenta' }], [-6.1, -0.3, 6.2, 3.8]),
    taxi: item('Táxi: sedan com letreiro de teto com brilho e faixa quadriculada (sem texto). Variantes: cor.', criar.taxi,
      [{ cor: 'amarelo' }, { cor: 'laranja' }, { cor: 'limao' }], [-2.85, -0.2, 3.1, 2.0]),
    ambulancia: item('Ambulância: van com faixa, cruz arredondada genérica e barra de sirene que alterna. Variantes: faixa e cor.', criar.ambulancia,
      [{ cor: 'branco', acento: 'laranja' }, { cor: 'branco', acento: 'turquesa' }, { cor: 'amarelo', acento: 'azul' }], [-3.2, -0.2, 3.5, 2.7]),
    'carro-de-policia': item('Viatura: sedan com painel de duas cores, faixas genéricas, holofote, defensa e barra de sirene. Sem emblema.', criar.policia,
      [{ cor: 'azul', acento: 'branco', faixa: 'vermelho' }, { cor: 'branco', acento: 'azul', faixa: 'amarelo' }, { cor: 'verde', acento: 'branco', faixa: 'amarelo' }], [-2.85, -0.2, 3.1, 1.95]),
    'carro-de-bombeiro': item('Caminhão de bombeiro genérico: escada que balança com atraso, carretel, compartimentos com persiana, faixa e sirene.', criar.bombeiro,
      [{ cor: 'vermelho', acento: 'amarelo' }, { cor: 'laranja', acento: 'branco' }, { cor: 'limao', acento: 'vermelho' }], [-5.1, -0.3, 5.6, 3.8]),
    moto: item('Moto com piloto: garfo que telescopa, balança, braços e pernas por cinemática inversa, cachecol em cadeia. Variantes: moto, jaqueta e capacete.', moto,
      [{ cor: 'laranja', jaqueta: 'turquesa', capacete: 'magenta' }, { cor: 'magenta', jaqueta: 'amarelo', capacete: 'azul' }, { cor: 'turquesa', jaqueta: 'magenta', capacete: 'amarelo' }], [-1.45, -0.12, 1.85, 2.05], { celula: [404, 252] }),
    bicicleta: item('Bicicleta com ciclista: raios finos, corrente e coroa girando, pernas dobrando, rabo de cavalo em cadeia. Cesta de vime com carga. Variantes: quadro, jaqueta, capacete e cesta.', bicicleta,
      [{ cor: 'turquesa', jaqueta: 'laranja', capacete: 'magenta', cesta: 'flores' }, { cor: 'amarelo', jaqueta: 'azul', capacete: 'vermelho', cesta: 'caixa' }, { cor: 'magenta', jaqueta: 'verde', capacete: 'branco', cesta: 'planta' }], [-1.0, -0.08, 1.5, 1.88], { celula: [404, 252] }),
    'carro-em-corte': item('Sedan em corte: molas que esticam, pistões em fase, tanque que chacoalha, bancos, eixos e rodas. Variantes: combustão, elétrico e híbrido.', carroEmCorte,
      [{ tipo: 'combustao', cor: 'magenta', assento: 'turquesa' }, { tipo: 'eletrico', cor: 'turquesa', assento: 'rosa' }, { tipo: 'hibrido', cor: 'laranja', assento: 'ciano' }], [-2.8, -0.2, 2.85, 1.75], { fundo: 'violeta' }),
    'farol-e-luzes': item('Frente e traseira: faróis, luz de freio (por mola) e piscas em varredura, com halos. Variantes: acesos, freando, pisca esquerdo, pisca alerta.', farolELuzes,
      [{ estado: 'acesos' }, { estado: 'freando' }, { estado: 'pisca-esquerdo' }, { estado: 'pisca-alerta' }], [-2.6, -0.15, 2.6, 1.65], { quadros: [0, 0.2, 0.4, 0.6] }),
    transito: item('Estrada em 7 camadas com paralaxe e câmera em deriva: bicicleta, táxi e moto na frente; ambulância, ônibus e caminhão em sentido contrário.', transito,
      [{ semente: 3 }], [-15.5, -1.8, 15.5, 8.6], { quadros: [0, 0.9, 1.8, 2.7], celula: [560, 260], fundo: 'violeta' }),
  },
};
