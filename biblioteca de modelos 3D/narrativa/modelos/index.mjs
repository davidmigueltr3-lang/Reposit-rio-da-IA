export { criarCasaCorte, criarTerrenoCamadas, criarEstacaFundacao, criarEscoramentoVala } from './construcao.mjs';
export { criarBombaDrenagem, criarValvulaRetencao, criarEstacaoElevatoria } from './hidraulica.mjs';
export { criarSateliteComunicacao, criarAntenaParabolica, criarTorreTelecom } from './telecomunicacoes.mjs';
export {
  criarCenarioCanteiro, criarCenarioPonte, criarCenarioTunel, criarCenarioMetro, criarCenarioEscavacao,
  criarCenarioBairroObras, criarCenarioPedreira, criarCenarioBarragem, criarCenarioTratamentoAgua,
  criarCenarioTratamentoEsgoto, criarCenarioDrenagemUrbana, criarCenarioIrrigacao, criarCenarioReservatorio,
  criarCenarioVarzea, criarCenarioCachoeira, criarCenarioDataCenter, criarCenarioCaboSubmarino,
  criarCenarioEstacaoSatelite, criarCenarioCidadeConectada, criarCenarioCentroOperacoes,
  criarCenarioPracaUrbanaNoturna,
} from './cenarios.mjs';

import { criarCasaCorte, criarTerrenoCamadas, criarEstacaFundacao, criarEscoramentoVala } from './construcao.mjs';
import { criarBombaDrenagem, criarValvulaRetencao, criarEstacaoElevatoria } from './hidraulica.mjs';
import { criarSateliteComunicacao, criarAntenaParabolica, criarTorreTelecom } from './telecomunicacoes.mjs';
import {
  criarCenarioCanteiro, criarCenarioPonte, criarCenarioTunel, criarCenarioMetro, criarCenarioEscavacao,
  criarCenarioBairroObras, criarCenarioPedreira, criarCenarioBarragem, criarCenarioTratamentoAgua,
  criarCenarioTratamentoEsgoto, criarCenarioDrenagemUrbana, criarCenarioIrrigacao, criarCenarioReservatorio,
  criarCenarioVarzea, criarCenarioCachoeira, criarCenarioDataCenter, criarCenarioCaboSubmarino,
  criarCenarioEstacaoSatelite, criarCenarioCidadeConectada, criarCenarioCentroOperacoes,
  criarCenarioPracaUrbanaNoturna,
} from './cenarios.mjs';

export const catalogo = [
  { id: 'casa', nome: 'Casa em corte', categoria: 'Construção', resumo: 'Um morador lê no sofá, com caneca e livro, enquanto o corte revela porão, fundações e drenagem do lar.', tags: ['morador em cena', 'corte habitável', 'animação'], criar: criarCasaCorte },
  { id: 'terreno', nome: 'Terreno estratificado', categoria: 'Construção', resumo: 'Quatro estratos, face de corte, inclusões minerais, cobertura vegetal e lençol freático ajustável.', tags: ['solo', 'água', 'seção'], criar: criarTerrenoCamadas },
  { id: 'estaca', nome: 'Estaca armada', categoria: 'Construção', resumo: 'Fuste translúcido, gaiola de vergalhões, estribos e bloco de coroamento.', tags: ['fundação', 'armadura', 'camadas'], criar: criarEstacaFundacao },
  { id: 'vala', nome: 'Vala escorada', categoria: 'Construção', resumo: 'Taludes, pranchas verticais, escoras metálicas e nível de água opcional.', tags: ['obra', 'escoramento', 'corte'], criar: criarEscoramentoVala },
  { id: 'bomba', nome: 'Bomba de drenagem', categoria: 'Hidráulica', resumo: 'Sumidouro, rotor visível, boia, recalque, água e gotas animadas.', tags: ['água', 'bomba', 'animação'], criar: criarBombaDrenagem },
  { id: 'valvula', nome: 'Válvula de retenção', categoria: 'Hidráulica', resumo: 'Tubo flangeado em corte, portinhola móvel e partículas de fluxo.', tags: ['tubulação', 'válvula', 'mecanismo'], criar: criarValvulaRetencao },
  { id: 'elevatoria', nome: 'Estação elevatória', categoria: 'Hidráulica', resumo: 'Câmara de bombas em corte, coletor, tubulação, boias, escada e quadro de comando.', tags: ['saneamento', 'corte', 'bombas'], criar: criarEstacaoElevatoria },
  { id: 'satelite', nome: 'Satélite de comunicação', categoria: 'Telecomunicações', resumo: 'Módulo, radiador, painéis solares celulares, antena e feixe de rádio pulsante.', tags: ['órbita', 'antena', 'animação'], criar: criarSateliteComunicacao },
  { id: 'parabolica', nome: 'Antena parabólica', categoria: 'Telecomunicações', resumo: 'Refletor parabólico em malha, alimentador focal, tripé e apontamento ajustável.', tags: ['rádio', 'foco', 'apontável'], criar: criarAntenaParabolica },
  { id: 'torre', nome: 'Torre de telecomunicações', categoria: 'Telecomunicações', resumo: 'Treliça contraventada, antenas setoriais, coaxial, gabinete e balizamento animável.', tags: ['estrutura', 'rádio', 'animação'], criar: criarTorreTelecom },
  { id: 'cena-canteiro', nome: 'Canteiro de obras', categoria: 'Cenários imersivos', resumo: 'Estrutura em construção, grua giratória, equipe de obra e caminhão betoneira.', tags: ['construção', 'grua', 'obra viva'], criar: criarCenarioCanteiro },
  { id: 'cena-ponte', nome: 'Ponte estaiada', categoria: 'Cenários imersivos', resumo: 'Tabuleiro sobre rio, torres, cabos de sustentação, tráfego e correnteza.', tags: ['ponte', 'rio', 'tráfego'], criar: criarCenarioPonte },
  { id: 'cena-tunel', nome: 'Túnel rodoviário', categoria: 'Cenários imersivos', resumo: 'Portal em rocha, pista, iluminação interna e veículo em passagem.', tags: ['túnel', 'estrada', 'corte'], criar: criarCenarioTunel },
  { id: 'cena-metro', nome: 'Estação de metrô', categoria: 'Cenários imersivos', resumo: 'Plataformas, trilhos, colunas, sinalização e trem em movimento.', tags: ['mobilidade', 'trilho', 'cidade'], criar: criarCenarioMetro },
  { id: 'cena-escavacao', nome: 'Escavação de fundação', categoria: 'Cenários imersivos', resumo: 'Contenção, estratos, escoras, escavadeira articulada e poeira de obra.', tags: ['fundação', 'escavação', 'máquinas'], criar: criarCenarioEscavacao },
  { id: 'cena-bairro-obras', nome: 'Bairro em obras', categoria: 'Cenários imersivos', resumo: 'Rua residencial, rede de água exposta, barreiras, postes e caminhão de serviço.', tags: ['bairro', 'tubulação', 'infraestrutura'], criar: criarCenarioBairroObras },
  { id: 'cena-pedreira', nome: 'Pedreira e britagem', categoria: 'Cenários imersivos', resumo: 'Bancadas geológicas, britador, correia transportadora e minério em fluxo.', tags: ['geologia', 'mineração', 'máquinas'], criar: criarCenarioPedreira },
  { id: 'cena-barragem', nome: 'Barragem hidrelétrica', categoria: 'Cenários imersivos', resumo: 'Reservatório, vertedouros, casa de força, turbinas e rio a jusante.', tags: ['energia', 'barragem', 'água'], criar: criarCenarioBarragem },
  { id: 'cena-eta', nome: 'Tratamento de água', categoria: 'Cenários imersivos', resumo: 'Tanques, filtros, clarificadores, coletor e aeração em sequência.', tags: ['ETA', 'saneamento', 'processo'], criar: criarCenarioTratamentoAgua },
  { id: 'cena-ete', nome: 'Tratamento de esgoto', categoria: 'Cenários imersivos', resumo: 'Aeração, decantação, raspadores, coletor e biodigestor de lodo.', tags: ['ETE', 'esgoto', 'biogás'], criar: criarCenarioTratamentoEsgoto },
  { id: 'cena-drenagem', nome: 'Drenagem urbana', categoria: 'Cenários imersivos', resumo: 'Rua chuvosa em corte, bocas de lobo, galeria pluvial e correnteza subterrânea.', tags: ['chuva', 'cidade', 'galeria'], criar: criarCenarioDrenagemUrbana },
  { id: 'cena-irrigacao', nome: 'Irrigação agrícola', categoria: 'Cenários imersivos', resumo: 'Cultivo em fileiras, canal, comportas e aspersores rotativos.', tags: ['campo', 'água', 'agricultura'], criar: criarCenarioIrrigacao },
  { id: 'cena-reservatorio', nome: 'Reservatório elevado', categoria: 'Cenários imersivos', resumo: 'Tanque elevado, torre metálica, adutora e casas abastecidas.', tags: ['abastecimento', 'reservatório', 'bairro'], criar: criarCenarioReservatorio },
  { id: 'cena-varzea', nome: 'Várzea e área úmida', categoria: 'Cenários imersivos', resumo: 'Lagoa, mata ciliar, juncos, passarela e peixes em movimento.', tags: ['ecossistema', 'água', 'paisagem'], criar: criarCenarioVarzea },
  { id: 'cena-cachoeira', nome: 'Cachoeira no cânion', categoria: 'Cenários imersivos', resumo: 'Cânion rochoso, rio alto, queda d’água, poço e respingos.', tags: ['cânion', 'cachoeira', 'natureza'], criar: criarCenarioCachoeira },
  { id: 'cena-datacenter', nome: 'Centro de dados', categoria: 'Cenários imersivos', resumo: 'Sala técnica em corte, racks, refrigeração e tráfego de dados luminoso.', tags: ['data center', 'servidores', 'refrigeração'], criar: criarCenarioDataCenter },
  { id: 'cena-cabo-submarino', nome: 'Cabo submarino', categoria: 'Cenários imersivos', resumo: 'Fundo oceânico, cabo transoceânico, repetidores, ROV e pacotes ópticos.', tags: ['oceano', 'fibra óptica', 'telecom'], criar: criarCenarioCaboSubmarino },
  { id: 'cena-estacao-satelite', nome: 'Estação terrestre de satélite', categoria: 'Cenários imersivos', resumo: 'Radiotelescópio rastreador, posto de operação, montanha e feixe de sinal.', tags: ['satélite', 'rádio', 'montanha'], criar: criarCenarioEstacaoSatelite },
  { id: 'cena-cidade-conectada', nome: 'Cidade conectada', categoria: 'Cenários imersivos', resumo: 'Bairro, fibra aérea, postes, nós de rádio, dados e tráfego urbano.', tags: ['fibra', 'cidade', 'rede'], criar: criarCenarioCidadeConectada },
  { id: 'cena-centro-operacoes', nome: 'Centro de operações de rede', categoria: 'Cenários imersivos', resumo: 'Sala de monitoramento, consoles, racks, rotas de dados e alertas ativos.', tags: ['NOC', 'monitoramento', 'rede'], criar: criarCenarioCentroOperacoes },
  { id: 'cena-praca-noturna', nome: 'Praça urbana à noite', categoria: 'Cenários imersivos', resumo: 'Centro urbano, fonte em espelho d’água, luminárias e velas com luz quente e reflexos animados.', tags: ['cidade', 'iluminação', 'reflexos'], criar: criarCenarioPracaUrbanaNoturna, perfilLuz: 'noturno' },
];
