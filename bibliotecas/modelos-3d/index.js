// Biblioteca de modelos 3D (estilo espaço em código). Uso:
//   import { criar, CATALOGO, definirLuz } from './index.js';
//   const m = criar('casa', { variante: 1, semente: 7 });   // { grupo, animar(t, acao?), info, dispose }
//   cena.add(m.grupo);  // no loop: m.animar(tempoEmSegundos)
import * as natureza from './modelos/natureza.js';
import * as construcoes from './modelos/construcoes.js';
import * as objetos from './modelos/objetos.js';
import * as veiculos from './modelos/veiculos.js';
import * as espaco from './modelos/espaco.js';
import * as tecnologia from './modelos/tecnologia.js';
import * as personagens from './modelos/personagens.js';
export { definirLuz, LUZ, matEstilo, matBrilho } from './nucleo/material.js';
export { PAL, PELES, CABELOS } from './nucleo/paleta.js';
export { aleatorio } from './nucleo/aleatorio.js';
export * as formas from './nucleo/formas.js';

// id -> { nome, categoria, descricao, criar, variantes, acoes }
const def = (id, nome, categoria, descricao, criar, variantes = 3, acoes = []) => [id, { id, nome, categoria, descricao, criar, variantes, acoes }];

export const CATALOGO = Object.fromEntries([
  def('arvore', 'Árvore', 'natureza', 'Copa redonda, pinheiro ou palmeira; balança ao vento.', natureza.criarArvore),
  def('arbusto', 'Arbusto', 'natureza', 'Moita de esferas; a 3ª variante tem frutinhas.', natureza.criarArbusto),
  def('flor', 'Flor', 'natureza', 'Margarida, tulipa ou girassol.', natureza.criarFlor),
  def('pedra', 'Pedra', 'natureza', 'Rocha irregular (muda por semente), com musgo ou pedrinha.', natureza.criarPedra),
  def('montanha', 'Montanha', 'natureza', 'Pico com neve.', natureza.criarMontanha),
  def('nuvem', 'Nuvem', 'natureza', 'Nuvem que flutua.', natureza.criarNuvem),
  def('cacto', 'Cacto', 'natureza', 'Cacto no vaso, com ou sem braços.', natureza.criarCacto),
  def('cogumelo', 'Cogumelo', 'natureza', 'Cogumelo de bolinhas.', natureza.criarCogumelo),
  def('casa', 'Casa', 'construcoes', 'Casinha, sobrado ou chalé; a chaminé solta fumaça.', construcoes.criarCasa),
  def('predio', 'Prédio', 'construcoes', 'Prédio de apartamentos com janelas acesas por semente.', construcoes.criarPredio),
  def('arranha-ceu', 'Arranha-céu', 'construcoes', 'Torre de vidro com antena piscando.', construcoes.criarArranhaCeu),
  def('farol', 'Farol', 'construcoes', 'Farol listrado com feixe giratório.', construcoes.criarFarol),
  def('moinho', 'Moinho', 'construcoes', 'Moinho de vento; as pás giram.', construcoes.criarMoinho),
  def('castelo', 'Castelo', 'construcoes', 'Castelo, torre alta ou forte; bandeira ondula.', construcoes.criarCastelo),
  def('poste', 'Poste de luz', 'construcoes', 'Poste de rua, de jardim ou lampião.', construcoes.criarPoste),
  def('barraca', 'Barraca', 'construcoes', 'Barraca triangular, cúpula ou tenda de circo.', construcoes.criarBarraca),
  def('cadeira', 'Cadeira', 'objetos', 'Cadeira, poltrona ou banqueta.', objetos.criarCadeira),
  def('mesa', 'Mesa', 'objetos', 'Mesa de madeira, redonda ou de vidro.', objetos.criarMesa),
  def('lampada', 'Lâmpada', 'objetos', 'Luminária que respira.', objetos.criarLampada),
  def('bau', 'Baú', 'objetos', 'Baú do tesouro; a tampa abre e fecha.', objetos.criarBau),
  def('barril', 'Barril', 'objetos', 'Barril com aros de metal.', objetos.criarBarril),
  def('caixote', 'Caixote', 'objetos', 'Caixote de madeira.', objetos.criarCaixote),
  def('bandeira', 'Bandeira', 'objetos', 'Bandeira em mastro; o pano ondula.', objetos.criarBandeira),
  def('fogueira', 'Fogueira', 'objetos', 'Lenha e chamas que tremem.', objetos.criarFogueira),
  def('carro', 'Carro', 'veiculos', 'Hatch, esportivo ou pick-up; as rodas giram. Frente = +z.', veiculos.criarCarro, 3, ['parado', 'andar']),
  def('onibus', 'Ônibus', 'veiculos', 'Ônibus de linha.', veiculos.criarOnibus, 3, ['parado', 'andar']),
  def('aviao', 'Avião', 'veiculos', 'Jato, monomotor ou caça; hélice/turbina gira.', veiculos.criarAviao),
  def('helicoptero', 'Helicóptero', 'veiculos', 'Rotores giram.', veiculos.criarHelicoptero),
  def('veleiro', 'Veleiro', 'veiculos', 'Barco a vela que balança no mar.', veiculos.criarVeleiro),
  def('foguete', 'Foguete', 'veiculos', 'Foguete com chama pulsando.', veiculos.criarFoguete),
  def('bicicleta', 'Bicicleta', 'veiculos', 'Rodas e pedais giram.', veiculos.criarBicicleta, 3, ['parado', 'andar']),
  def('trem', 'Trem', 'veiculos', 'Locomotiva e dois vagões.', veiculos.criarTrem, 3, ['parado', 'andar']),
  def('planeta', 'Planeta', 'espaco', 'Planeta com anéis, gasoso ou terra com atmosfera.', espaco.criarPlaneta),
  def('lua', 'Lua', 'espaco', 'Lua com crateras (semente muda as crateras).', espaco.criarLua),
  def('satelite', 'Satélite', 'espaco', 'Satélite com painéis solares e antena.', espaco.criarSatelite),
  def('estacao', 'Estação espacial', 'espaco', 'Módulos, painéis e anel giratório.', espaco.criarEstacao),
  def('asteroide', 'Asteroide', 'espaco', 'Rocha irregular que gira.', espaco.criarAsteroide),
  def('cometa', 'Cometa', 'espaco', 'Cabeça de gelo e cauda brilhante.', espaco.criarCometa),
  def('telescopio', 'Telescópio', 'espaco', 'Telescópio no tripé varrendo o céu.', espaco.criarTelescopio),
  def('ovni', 'Óvni', 'espaco', 'Disco voador com feixe de luz.', espaco.criarOvni),
  def('robo-esteiras', 'Robô de esteiras', 'tecnologia', 'Robô explorador de esteiras com torre e braço.', tecnologia.criarRoboEsteiras, 3, ['parado', 'andar']),
  def('drone', 'Drone', 'tecnologia', 'Quadricóptero que paira.', tecnologia.criarDrone),
  def('radar', 'Antena radar', 'tecnologia', 'Prato que gira.', tecnologia.criarRadar),
  def('painel-solar', 'Painel solar', 'tecnologia', 'Painel que acompanha o sol.', tecnologia.criarPainelSolar),
  def('computador', 'Computador', 'tecnologia', 'Monitor, teclado e cursor piscando.', tecnologia.criarComputador),
  def('servidor', 'Servidor', 'tecnologia', 'Rack com luzes de atividade.', tecnologia.criarServidor),
  def('pessoa', 'Pessoa', 'personagens', 'Adulto, criança ou cabelo longo; pele/cabelo/roupa por semente.', personagens.criarPessoa, 3, personagens.ACOES_BIPEDE),
  def('astronauta', 'Astronauta', 'personagens', 'Traje branco com capacete de vidro.', personagens.criarAstronauta, 3, personagens.ACOES_BIPEDE),
  def('robo-amigo', 'Robô-amigo', 'personagens', 'Robozinho simpático de olhos de LED.', personagens.criarRoboAmigo, 3, personagens.ACOES_BIPEDE),
  def('alienigena', 'Alienígena', 'personagens', 'Cabeça grande, olhos enormes e antenas.', personagens.criarAlienigena, 3, personagens.ACOES_BIPEDE),
  def('gato', 'Gato', 'personagens', 'Gato que respira, anda e corre.', personagens.criarGato, 3, ['parado', 'andar', 'correr']),
  def('cachorro', 'Cachorro', 'personagens', 'Cachorro com rabo que abana.', personagens.criarCachorro, 3, ['parado', 'andar', 'correr']),
  def('passaro', 'Pássaro', 'personagens', 'Pássaro que bica e voa.', personagens.criarPassaro, 3, ['parado', 'voar']),
  def('peixe', 'Peixe', 'personagens', 'Peixe que nada no lugar.', personagens.criarPeixe),
]);

export const CATEGORIAS = [...new Set(Object.values(CATALOGO).map((m) => m.categoria))];
export function criar(id, opc = {}) {
  const d = CATALOGO[id];
  if (!d) throw new Error(`modelo desconhecido: "${id}". Disponíveis: ${Object.keys(CATALOGO).join(', ')}`);
  return d.criar(opc);
}
export const listar = (categoria) => Object.values(CATALOGO).filter((m) => !categoria || m.categoria === categoria);
