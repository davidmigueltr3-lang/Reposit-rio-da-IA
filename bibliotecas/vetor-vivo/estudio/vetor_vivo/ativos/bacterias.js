// Família "bacterias": o MUNDO MICROSCÓPICO (v2, acabamento de referência). 1 unidade = cerca de 1 micrômetro nas bactérias
// (uma bactéria tem 2 a 3); vírus e célula humana estão ampliados/comprimidos (ver "estilizado"). Todo item aceita { ambiente: false }
// para devolver só o sujeito (para entrar numa cena própria); com ambiente (padrão) vem em CAMADAS com paralaxe e câmera em deriva.
//
// ACABAMENTO COMUM (receitas do kit): volume recortado de 3 tons com zona clara, crescente de sombra e faixa de luz de borda
// (volCapsula/bola/volBlob sobre recortar), especular em 2 pontos (brilho), membrana com espessura, granulação, sombra projetada,
// halo, bokeh em 2 escalas (cenaMicro) e 4 estruturas internas em 3 tons em cada corpo.
// AMBIENTE (cenaMicro, em todo item): bruma d=9 (bokeh grande e fantasmas de célula, gira devagar), fundo d=3,5 (bokeh pequeno, anéis e
// poeira), SUJEITO d=0, frente d=-1,1 (bolhas grandes fora de foco, passam rápido). Câmera: deriva x, y, zoom e roll em período PER = 8 s,
// então o loop fecha. Os itens de loop usam ond(t, k inteiro) = mesmo período de 8 s.
// CAMADAS (kit/camadas.js): o sujeito é assunto (com halo, sombra e grânulos dele); fantasmas de célula = fundo; bokeh, poeira e anéis =
// ambiente; bolhas e estrelas da frente = frente. A bactéria engolida (globulo-branco) e a hospedeira do fago são contexto: a ação
// inteira pede ['assunto', 'contexto']. Campo do microscópio: lente e organismos em foco = assunto, disco de luz = fundo.
//
// FIEL (conforme livros-texto que conheço; não revisado por biólogo):
//  - procarionte SEM núcleo envolto por membrana: o DNA é um nucleoide em novelo solto no citoplasma, mais plasmídeos em anel e ribossomos;
//  - parede + membrana + citoplasma; Gram-positiva = parede grossa (com a malha de peptidoglicano) e UMA membrana; Gram-negativa =
//    membrana externa, parede FINA no espaço periplasmático e membrana interna; cápsula externa em algumas; fímbrias/pili (bactéria não
//    tem cílios); endósporo no bacilo esporulado;
//  - formas: bacilo, coco (par, cadeia, cacho), espirilo (hélice rígida, tufos polares), vibrião (curvo, flagelo polar com bainha);
//    flagelos monotríquio, lofotríquio, peritríquio e anfitríquio; a onda do flagelo viaja da base para a ponta e a célula vai ao contrário;
//  - divisão binária: alonga, o DNA copiado vai para os polos, o anel FtsZ fecha e o septo cresce, cintura, separa;
//  - fagocitose: reconhecimento, pseudópodes, fagossomo, fusão com lisossomos, digestão; neutrófilo (núcleo em lobos), macrófago
//    (núcleo oval), eosinófilo (2 lobos, grânulos grandes);
//  - eucarionte: envoltório nuclear duplo com poros, cromatina, nucléolo, retículo rugoso (ribossomos na face de fora) e liso, Golgi em
//    pilha de sacos, mitocôndria com membrana dupla e cristas, lisossomos, peroxissomos, centrossomo com 2 centríolos em ângulo reto,
//    microtúbulos, vesículas; microvilosidades na célula intestinal; lipídios e glicogênio no hepatócito;
//  - vírus: capsídeo icosaédrico com capsômeros e genoma dentro; envelopado com bicamada e glicoproteínas; bacteriófago com cabeça,
//    colar, bainha contrátil, placa basal e fibras da cauda, que injeta o DNA na bactéria.
// ESTILIZADO (de propósito):
//  - cores saturadas (a célula real é translúcida e quase sem cor); paredes e membranas bem mais grossas que o real (a parede real tem
//    cerca de 1% do diâmetro); ribossomos, plasmídeos e grânulos grandes demais para serem vistos;
//  - vírus MUITO ampliados (um vírus real tem dezenas de vezes menos que uma bactéria); icosaedro desenhado como hexágono facetado;
//  - o flagelo real é uma hélice que gira num motor; aqui é uma onda plana que viaja; o espirilo gira mais rápido que o real;
//  - tempo: divisão em 12 s (real, cerca de 20 min), fagocitose em 14 s; a célula humana comprimida, com organelas que na prática não
//    aparecem todas no mesmo corte; o nucleoide é um novelo só (real: cromossomo circular superenrolado); microtúbulos retos;
//  - tipos de célula humana (intestinal, hepática) só trocam cor, microvilosidades, mitocôndrias e inclusões.
//
// ANIMAÇÃO POR ITEM (camadas, pivôs, movimento; "atraso" = ação sobreposta, a peça segue a anterior)
//  bacilo e coco (celulaProcarionte): sombra e halo (halo respira); pelos = pivôs na parede, onda em volta do perímetro com atraso u*1,5 s;
//    flagelos curtos do esporo = cadeia de elos; parede e citoplasma = dois volumes; interior: ribossomos A e B (instanciados) derivam em
//    sentidos opostos com atraso 0,3 e 0,15 s, nucleoide gira ±9° com atraso 0,39 s, plasmídeos e grânulos em órbitas com atrasos crescentes;
//    corpo respira com squash (2,2%) e balança ±2,2°; anéis da cápsula pulsam um depois do outro (0,3 s).
//  diplococo-e-cadeia: cada coco atrasa o vizinho (0,2 s; cacho 0,5 s), onda vertical na cadeia, septos acompanham os pontos médios, par gira
//    ±7° e as duas células usam fases diferentes; cápsula e halo pulsam.
//  espirilo: contas em 4 camadas por posição (trás menor e escura, parede, citoplasma, brilho) que trocam por visibilidade conforme o lado da
//    hélice; a hélice gira 2 voltas em 8 s com velocidade que acelera e freia; tufos de flagelos nos polos presos à ponta, cada um com fase
//    e atraso (0,18 s e 0,12 s); ribossomos e grânulos andam com a hélice.
//  vibrião: flagelo de 20 elos com onda; a base do flagelo atrasa 0,35 s em relação ao corpo; corpo balança ±3,5°, respira e sobe e desce;
//    ribossomos 0,3 e 0,15 s, nucleoide 0,4 s, plasmídeos 0,5 s.
//  bacteria-com-flagelo: a velocidade pulsa (acelera e freia) no loop; a cabeça gira atrasada 0,3 s em relação à trajetória; squash e stretch
//    na direção do movimento; a fase do flagelo é puxada pela velocidade; a câmera segue a célula com atraso de 0,35 s: o fundo passa em
//    camadas (d=9 devagar, d=-1,1 rápido).
//  bacteria-em-corte: como o bacilo; pili longos com botão e corpo basal do flagelo; membranas e proteínas de membrana desenhadas por cima.
//  divisao-binaria: loop de 12 s. Duas filhas A e B sobrepostas (cada camada do volume tem uma cópia por filha, todas recortadas por uma
//    silhueta única, então a união parece UMA célula); avanço d suavizado; squash e stretch; DNA vai para os polos; septo e anel FtsZ
//    surgem quando a cintura começa; quique de mola ao soltar; a filha da direita sai e a da esquerda volta ao centro (o loop fecha).
//  colonia: cada célula nasce com estouro de mola (passa do tamanho e assenta), escalonada do centro para fora com sorteio; a matriz
//    de EPS respira e brilha (atraso 0,4 s); colônias-satélite nascem depois.
//  virus: as espigas balançam numa onda que gira em volta do vírus (atraso por índice); corpo gira ±6° e respira com atraso 0,25 s; o
//    genoma segue com atraso 0,4 s. Bacteriófago (loop 9 s): a bainha contrai com overshoot de mola e a agulha sai; as 4 pernas atrasam
//    0,15 s uma da outra (joelho mais 0,2 s); as bolinhas de DNA descem escalonadas (0,28 s) e o novelo da cabeça diminui enquanto o do
//    hospedeiro cresce.
//  globulo-branco: loop de 14 s. Os braços (corrente de 9 elos) LIDERAM (começam em 0,5 s); o corpo se inclina depois e assenta com mola;
//    núcleo atrasa 0,25 s, mitocôndrias 0,45 s e grânulos 0,6 s; fagossomo estoura com mola; lisossomos escalonados (0,3 s) e voltam no fim.
//  celula-humana-em-corte: 3 profundidades que se mexem com quantidades e atrasos diferentes (fundo: núcleo, retículo, centrossomo 0,07 e
//    0,5 s; meio: mitocôndrias, Golgi, lisossomos 0,14 e 0,25 s; frente: vesículas 0,22 e 0 s); microvilosidades ondulam com atraso por índice;
//    vesículas saem do Golgi em esteira; esferas correm pelos microtúbulos, escalonadas.
//  campo-do-microscopio: lente FIXA (disco, borda, retículo, barra de escala, reflexos) e 4 planos com paralaxe: difuso d=9, longe d=4,
//    foco d=0 (organismos nítidos), perto d=-1,2; deriva de câmera; cada organismo com deriva e rotação próprias; hemácias rolam (squash);
//    cílios do paramécio ondulam com atraso por índice.
import { bacilo, coco, diplococoCadeia, espirilo, vibriao, bacteriaFlagelo } from './bacterias_formas.js';
import { bacteriaCorte, divisaoBinaria, colonia } from './bacterias_estrutura.js';
import { virus } from './bacterias_virus.js';
import { globuloBranco, celulaHumana, campoMicroscopio } from './bacterias_celulas.js';

export const familia = {
  id: 'bacterias',
  nome: 'Bactérias e mundo microscópico',
  itens: {
    'bacilo': {
      descricao: 'Bastão com parede, membrana, citoplasma, nucleoide em novelo, plasmídeos, ribossomos e fímbrias. Variantes: reto, com endósporo e flagelos, de pontas quadradas com septo e 2 cromossomos, cocobacilo com cápsula.',
      criar: bacilo,
      variantes: [{ modo: 'reto' }, { modo: 'esporo' }, { modo: 'quadrado', semente: 2 }, { modo: 'cocobacilo', semente: 3 }],
      quadros: [0, 2, 4], fundo: 'violeta', enquadrar: [-2.7, -2.05, 2.7, 2.05],
    },
    'coco': {
      descricao: 'Esfera com o mesmo interior do bacilo. Variantes: lisa, com cápsula em 3 anéis, com fímbrias de botão, com grânulos de reserva.',
      criar: coco,
      variantes: [{ modo: 'liso' }, { modo: 'capsula' }, { modo: 'fimbrias', semente: 2 }, { modo: 'manchas', semente: 3 }],
      quadros: [0, 2, 4], fundo: 'violeta', enquadrar: [-2.4, -2.4, 2.4, 2.4],
    },
    'diplococo-e-cadeia': {
      descricao: 'Cocos agrupados, cada um com membrana, nucleoide e ribossomos: par dentro de uma cápsula, cadeia curta, cadeia longa em S e cacho.',
      criar: diplococoCadeia,
      variantes: [{ modo: 'par', cor: 'turquesa' }, { modo: 'cadeia', cor: 'magenta' }, { modo: 'cadeiaS', cor: 'limao' }, { modo: 'cacho', cor: 'coral', semente: 3 }],
      quadros: [0, 2, 4], fundo: 'violeta', enquadrar: [-3.8, -2.9, 3.8, 2.9],
    },
    'espirilo': {
      descricao: 'Espiral rígida em 4 camadas de contas que gira sobre o eixo, com tufos de flagelos nos polos. Variantes: 3 voltas, 2 voltas largas com um polo, 4 voltas finas.',
      criar: espirilo,
      variantes: [{ cor: 'turquesa' }, { cor: 'magenta', voltas: 2, raio: 0.5, polos: 'um', semente: 2 }, { cor: 'limao', voltas: 4, comp: 4.6, raio: 0.36, espessura: 0.26, semente: 3 }],
      quadros: [0, 0.8, 1.6, 2.4], fundo: 'violeta', enquadrar: [-3.2, -2.2, 3.2, 2.2],
    },
    'vibriao': {
      descricao: 'Vírgula: bastão curvo mais grosso numa ponta, com flagelo polar de bainha e corpo basal. Variantes: curvatura média, meia-lua fechada, banana aberta.',
      criar: vibriao,
      variantes: [{ cor: 'coral' }, { cor: 'turquesa', arco: 140, R: 1.2, esp: 0.85, semente: 2 }, { cor: 'amarelo', arco: 85, R: 2, esp: 0.8, semente: 3 }],
      quadros: [0, 1, 2], fundo: 'violeta', enquadrar: [-2.9, -2.9, 2.9, 2.9],
    },
    'bacteria-com-flagelo': {
      descricao: 'Bactéria nadando com flagelo ondulando e corpo que se desloca com aceleração, a câmera acompanha. Variantes: um flagelo, tufo, flagelos ao redor, um em cada polo.',
      criar: bacteriaFlagelo,
      variantes: [{ modo: 'mono' }, { modo: 'lofo', cor: 'magenta', semente: 2 }, { modo: 'perit', cor: 'limao', semente: 3 }, { modo: 'anfi', cor: 'coral', semente: 4 }],
      quadros: [0, 1, 2, 3], fundo: 'violeta', enquadrar: [-4.5, -3, 3.4, 3],
    },
    'bacteria-em-corte': {
      descricao: 'Corte da célula procarionte, sem núcleo: cápsula, parede, membrana(s), citoplasma, nucleoide em novelo, plasmídeos, ribossomos, grânulos, pili e flagelo. Gram+, Gram- e coco encapsulado.',
      criar: bacteriaCorte,
      variantes: [{ forma: 'bastao', gram: 'positiva' }, { forma: 'bastao', gram: 'negativa', flagelo: true, semente: 2 }, { forma: 'coco', gram: 'positiva', capsula: true, semente: 3 }],
      quadros: [0, 2.5, 5], fundo: 'violeta', enquadrar: [-4.2, -3.2, 4.2, 3.2],
    },
    'divisao-binaria': {
      descricao: 'Loop de 12 s em quadros: alonga, o DNA copiado vai para os polos, FtsZ fecha e o septo cresce (cintura), separa com mola, uma filha sai. Bastão, coco e bastão esbelto.',
      criar: divisaoBinaria,
      variantes: [{ forma: 'bastao' }, { forma: 'coco', cor: 'turquesa', cor2: 'roxo', semente: 2 }, { forma: 'esbelto', cor: 'coral', cor2: 'amarelo', semente: 3 }],
      quadros: [0.6, 3.1, 4.2, 4.65, 6.6, 9.8], fundo: 'violeta', enquadrar: [-3.2, -2.4, 3.2, 2.4],
    },
    'colonia': {
      descricao: 'Aglomerado procedural por semente: células com volume sob uma matriz de EPS brilhante, mortas escurecidas, colônias-satélite. Cocos, bastões, mistura e colônia densa.',
      criar: colonia,
      variantes: [{ tipo: 'cocos', cor: 'magenta', semente: 1 }, { tipo: 'bastoes', cor: 'turquesa', semente: 2 }, { tipo: 'misto', cor: 'limao', cor2: 'coral', semente: 3 }, { tipo: 'cocos', cor: 'amarelo', semente: 4, n: 84 }],
      quadros: [0.8, 2.2, 5], fundo: 'violeta', enquadrar: [-5.9, -5.9, 5.9, 5.9],
    },
    'virus': {
      descricao: 'Vírus genéricos, ampliados: icosaédrico com fibras, com espículas, envelopado com bicamada, bacteriófago em pé e bacteriófago injetando DNA (contrai com mola).',
      criar: virus,
      variantes: [{ tipo: 'fibras' }, { tipo: 'espiculas' }, { tipo: 'envelopado' }, { tipo: 'fago' }, { tipo: 'fago-injetando', semente: 2 }],
      quadros: [0, 2, 3.5, 6.5], fundo: 'violeta', enquadrar: [-3.9, -3.9, 3.9, 3.9],
    },
    'globulo-branco': {
      descricao: 'Fagocitose em quadros: bactéria chega e é reconhecida, pseudópodes abraçam, o fagossomo estoura e entra, lisossomos se fundem, a bactéria é digerida. Neutrófilo, macrófago e eosinófilo.',
      criar: globuloBranco,
      variantes: [{ tipo: 'neutrofilo' }, { tipo: 'macrofago', semente: 2 }, { tipo: 'eosinofilo', semente: 3 }],
      quadros: [0.8, 2.2, 3.6, 5.0, 8.4, 12], fundo: 'violeta', enquadrar: [-5.4, -4.4, 5.4, 4.4],
    },
    'celula-humana-em-corte': {
      descricao: 'Célula eucarionte em corte: membrana com bicamada e microvilosidades, núcleo com poros, cromatina e nucléolo, retículo, Golgi, mitocôndrias, lisossomos, centrossomo, microtúbulos. Animal, intestinal, hepática.',
      criar: celulaHumana,
      variantes: [{ tipo: 'animal' }, { tipo: 'intestinal', semente: 2 }, { tipo: 'hepatico', semente: 3 }],
      quadros: [0, 3], fundo: 'violeta', enquadrar: [-10.6, -8.6, 10.6, 8.6],
    },
    'campo-do-microscopio': {
      descricao: 'Disco da ocular (lente fixa, retículo, barra de escala) com 4 planos de profundidade em paralaxe e câmera em deriva. Lagoa, cultura de bactérias, sangue.',
      criar: campoMicroscopio,
      variantes: [{ tipo: 'lagoa', semente: 1 }, { tipo: 'cultura', semente: 2 }, { tipo: 'sangue', semente: 3 }],
      quadros: [0, 2, 4, 6], fundo: 'noite', enquadrar: [-6.9, -6.9, 6.9, 6.9],
    },
  },
};
