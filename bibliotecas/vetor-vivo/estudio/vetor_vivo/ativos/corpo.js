// FAMÍLIA `corpo` (v2): o corpo humano para explicar por dentro. Corpo inteiro: 1 unidade = 1 m (adulto ~1,70, origem nos pés,
// VISTA DE FRENTE: a convenção "olha para +x" não se aplica a uma vista anatômica frontal; o lado direito do corpo fica à esquerda
// da tela). Órgãos isolados: escala livre (aqui 1 unidade = 1 cm, olho/mão/dente desenhados em mm). Arquivos: corpo_base (volume de
// órgão, tubos, utilitários), corpo_coracao, corpo_pulmoes, corpo_cerebro, corpo_digestivo, corpo_urinario, corpo_pequenos (olho,
// mão, dente), corpo_corpo (silhueta, esqueleto, músculos, órgãos no corpo) e corpo_camadas (camadas e circulatório).
//
// FIEL (conferido por memória de livros-texto, NÃO contra uma fonte aberta durante este trabalho): proporções clássicas do corpo
//   adulto (ombro 1,39 m, cotovelo 1,07, punho 0,83, joelho 0,49, ossos longos de comprimento coerente); 7 vértebras cervicais, 12
//   torácicas, 5 lombares, sacro e cóccix; 12 pares de costelas (7 verdadeiras, 3 falsas, 2 flutuantes); coração com ápice para a
//   esquerda do corpo, aorta saindo pelo meio e curvando para a esquerda, cavas à direita; pulmão direito com 3 lobos (fissuras
//   horizontal e oblíqua) e esquerdo com 2 e incisura cardíaca; fígado à direita, estômago à esquerda, baço atrás do estômago, rins
//   atrás dos intestinos (T12-L3), bexiga na pelve; olho com córnea, íris, cristalino, vítreo, retina, coroide, esclera, nervo
//   óptico; mão com 8 carpais, 5 metacarpos e 14 falanges; dente com esmalte, dentina, polpa, cemento, ligamento, osso e gengiva.
// ESTILIZADO: vista frontal do cérebro simplificada (dois hemisférios), vista lateral com 4 lobos separados por sulcos largos;
//   ureteres encurtados (~16 cm em vez de ~25); costelas e vasos com largura exagerada (x1,6) para ler; intestino delgado como
//   serpentina de ~30 segmentos (o real tem ~6 m); folhetos de valva como bastões; tamanhos relativos dos órgãos no corpo
//   aproximados; a circulação pulmonar aparece só como pequenos arcos; mão em raio-X com "carne" azul; cores de função (azul = sangue
//   pobre em O2 e vermelho = rico) seguem o livro didático, o que no tronco pulmonar e nas veias pulmonares inverte a cor da
//   artéria/veia comum. O módulo é arte didática, não referência médica.
//
// PLANO DE ANIMAÇÃO (camadas, pivôs, movimento; tudo função pura de t, nada linear, laços fechados):
//  coracao: camadas entradas/saídas/átrios/ventrículos/coronárias/gordura/brilhos; pivôs: átrios (-0,3;0,6), ventrículos (0,3;-0,45),
//    aorta, tronco pulmonar; batida de 0,8 s: átrios contraem antes, ventrículos sobem rápido, seguram e SOLTAM COM MOLA (assentam), a
//    aorta e as coronárias incham com atraso (0,05 a 0,14 s), o coração gira 2º e o ápice sobe; na vista em corte as valvas AV abrem e
//    fecham e glóbulos cruzam as câmaras; no esquema luzes percorrem as setas.
//  pulmoes: camadas costelas/diafragma/5 lobos/vias aéreas; pivôs no hilo de cada lobo; respiração de 4 s com os lobos ATRASADOS (o de
//    baixo atrasa mais), costelas que sobem, diafragma que desce e achata, traqueia que estica, brônquios que abrem.
//  cerebro: camadas cerebelo/tronco/4 lobos/impulsos; pivôs no centro de cada lobo; os lobos respiram com 0,5 s de atraso entre si,
//    o cerebelo gira 0,7º e o tronco estica; impulsos luminosos se DESENHAM (cometa) entre áreas e acendem faíscas nas pontas; no corte
//    o líquor corre nos ventrículos e os impulsos cruzam o corpo caloso nos dois sentidos.
//  sistema-digestivo: camadas anexos (fígado, vesícula, pâncreas, baço) e tubo (esôfago, estômago, duodeno, delgado, grosso) em
//    segmentos com pivô próprio; peristalse: onda de contração que desce pelos segmentos; o estômago amassa em squash alternado; o
//    fígado sobe e desce com a respiração; a vesícula espreme quando o bolo chega ao duodeno; o bolo percorre o tubo em 16 s.
//  sistema-circulatorio: camadas fantasma da pele, pulmões, veias, artérias, capilares, pulsos e coração; a cada batida um cometa se
//    desenha do coração para fora pelas artérias e outro volta pelas veias (a metade da velocidade); paralaxe: cada camada deriva em x.
//  rins-e-bexiga: rim pulsa com a artéria renal (atraso após a sístole), ureteres em segmentos fazem peristalse e gotas descem; a
//    bexiga enche devagar e esvazia rápido, assentando com mola, com jatos nas entradas; no corte, gotas escorrem da papila ao ureter.
//  olho-em-corte: pivôs na íris (abre e fecha), no cristalino (acomoda) e nas pálpebras (cortina que se estica na piscada); na
//    variante de raios, a luz se desenha, converge no cristalino e acende a fóvea.
//  mao-ossos: 3 pivôs por dedo; o mindinho lidera, os outros atrasam 0,2 s, cada falange atrasa mais 0,14 s; polegar em oposição.
//  dente-em-corte: sangue (vermelho) desce e sinal nervoso (faísca) sobe pelos canais; a cárie pulsa com halo de inflamação.
//  corpo-em-camadas / sistema-camadas-revelar: camadas esqueleto, órgãos, músculos, pele, cada uma com z próprio e deriva em x
//    proporcional à profundidade (paralaxe); no modo revelar cada camada desliza para fora e gira um pouco (pivô no centro), a seguinte com atraso;
//    a respiração (4 s) anima os conteúdos. esqueleto: tórax, crânio, braços (ombro e cotovelo) e pernas (quadril e joelho) em pivôs.
import { PELE } from '../kit/cor.js';
import { silhueta, vidaDaSilhueta, esqueleto, musculos } from './corpo_corpo.js';
import { corpoEmCamadas, circulatorio, fundoCorpo } from './corpo_camadas.js';
import { construirCoracao } from './corpo_coracao.js';
import { construirPulmoes } from './corpo_pulmoes.js';
import { construirCerebro } from './corpo_cerebro.js';
import { construirDigestivo } from './corpo_digestivo.js';
import { FIGADO_ESTADOS } from './corpo_figado.js';
import { ESCADA_DE_NIVEIS } from './corpo_niveis.js';
import { GRADE_DE_CELULAS } from './corpo_celulas.js';
import { BALANCA_DE_BANHEIRO } from './corpo_balanca.js';
import { GRUPO_DE_PESSOINHAS } from './corpo_pessoinhas.js';
import { PAINEL_DE_ULTRASSOM } from './corpo_ultrassom.js';
import { BARRA_DE_FASES } from './corpo_fases.js';
import { CALENDARIO_QUE_VIRA } from './corpo_calendario.js';
import { FIGADO_QUE_CHORA } from './corpo_figado_chora.js';
import { CORTE_DO_FIGADO } from './corpo_figado_corte.js';
import { GOTA_E_FIO } from './corpo_gota_fio.js';
import { construirUrinario } from './corpo_urinario.js';
import { construirMao, construirDente } from './corpo_pequenos.js';
import { construirOlho } from './corpo_olho.js';

const CORPO = [420, 840];
const ESC = { adulto: 1, crianca: 0.65, idoso: 0.95 };
const sil = ({ tipo = 'adulto' } = {}) => { const raiz = silhueta({ tipo, vestido: true }); raiz.add(fundoCorpo(7, ESC[tipo])); return { raiz, animar: (t) => vidaDaSilhueta(raiz, t) }; };
const esq = (o = {}) => { const e = esqueleto(o); const gh = silhueta({ tipo: 'adulto', cor: PELE.dourada, simples: true }); gh.traverse((m) => { if (m.material) { m.material = m.material.clone(); m.material.transparent = true; m.material.opacity = 0.16; m.material.depthWrite = false; } }); gh.position.z = -0.4; e.raiz.add(gh); e.raiz.add(fundoCorpo(9)); return e; };

export const familia = {
  id: 'corpo',
  nome: 'Corpo humano',
  itens: {
    'silhueta': { descricao: 'Silhueta neutra e sem rosto (manequim) com volume, cabelo, mãos e pés; variantes: adulto, criança, idoso com bengala. Respira, a cabeça segue com atraso, os braços balançam do ombro.', criar: sil, variantes: [{ tipo: 'adulto' }, { tipo: 'crianca' }, { tipo: 'idoso' }], quadros: [0, 1.0, 2.0], celula: CORPO, fundo: 'violeta' },
    'esqueleto': { descricao: 'Esqueleto completo de frente: crânio com dentes, coluna com discos, 12 pares de costelas com cartilagem, esterno, clavículas, escápulas, bacia, ossos longos com cartilagem, mãos com os ossos da prancha Gray 219 (carpo, metacarpos e 14 falanges, polegar para fora) e pés. Variantes: marfim, raio-X, por regiões.', criar: esq, variantes: [{ estilo: 'marfim' }, { estilo: 'raiox' }, { estilo: 'regioes' }], quadros: [0, 1.0, 2.0], celula: CORPO, fundo: 'violeta' },
    'corpo-em-camadas': { descricao: 'Silhueta com camadas separáveis e paralaxe; variantes mostram a camada de pele, músculos, órgãos ou esqueleto com o fantasma da pele atrás.', criar: corpoEmCamadas, variantes: [{ camada: 'pele' }, { camada: 'musculos' }, { camada: 'orgaos' }, { camada: 'esqueleto' }], quadros: [0, 1.5, 3.0], celula: CORPO, fundo: 'violeta', enquadrar: [-0.5, -0.04, 0.5, 1.78] },
    'sistema-camadas-revelar': { descricao: 'As quatro camadas se revelam deslizando para fora, uma depois da outra (pele, músculos, órgãos até o esqueleto), com paralaxe e respiração; laço de 6 s. Variantes: abrir alternando os lados, fechar (de dentro para fora), abrir todas para o mesmo lado.', criar: corpoEmCamadas, variantes: [{ revelar: true }, { revelar: true, sentido: 'fechar' }, { revelar: true, alternar: false }], quadros: [0, 1.1, 2.6, 4.1], fundo: 'violeta', enquadrar: [-0.9, -0.04, 0.9, 1.78] },
    'coracao': { descricao: 'Coração de frente traçado na prancha Gray 490: ventrículo direito na frente, o esquerdo na borda e na ponta, aurículas, aorta com o arco e três ramos, tronco pulmonar sob o arco, cavas e veias pulmonares, todos curtos e terminando em corte aberto; coronárias e veias nos sulcos, com a gordura só ao longo deles. Bate com sístole e diástole suaves, com o arco pulsando atrasado. Variantes: externa, corte de 4 câmaras com valvas e fluxo, esquema do circuito.', criar: construirCoracao, variantes: [{ vista: 'externa' }, { vista: 'corte' }, { vista: 'esquema' }], quadros: [0, 0.1, 0.3, 0.55], fundo: 'violeta' },
    'pulmoes': { descricao: 'Pulmões de frente traçados na prancha Gray 490: cones com ápice estreito e base côncava, o esquerdo com a incisura cardíaca e a língula; 3 lobos à direita e 2 à esquerda, textura de lóbulos, traqueia com anéis em C, brônquios até o hilo, diafragma em cúpula fina e costelas em arco (camada contexto). Respiram com os lobos atrasados. Variantes: natural, lobos coloridos, raio-x (filme de tórax), com o coração.', criar: construirPulmoes, variantes: [{ estilo: 'natural' }, { estilo: 'lobos' }, { estilo: 'raiox' }, { estilo: 'com-coracao' }], quadros: [0, 1, 2, 3], fundo: 'violeta' },
    'cerebro': { descricao: 'Cérebro de lado sobre as pranchas Gray 728 e 727: contorno, lobos, sulcos e fissuras reais, cerebelo com folhas e tronco; impulsos que se desenham por caminhos reais (Broca a Wernicke, faixas motora e sensitiva, radiação óptica). Corte sagital com corpo caloso, septo e ventrículo, fórnix, tálamo, hipotálamo, hipófise, pineal, tronco com aqueduto e 4º ventrículo e cerebelo com a árvore da vida. Variantes: natural, lobos coloridos, corte.', criar: construirCerebro, variantes: [{ estilo: 'natural' }, { estilo: 'lobos' }, { estilo: 'corte' }], quadros: [0, 1.5, 3, 4.5], fundo: 'violeta' },
    'sistema-digestivo': { descricao: 'Sistema digestivo de frente medido na prancha Gray 1224: fígado (lobo direito grande, esquerdo afilado, fenda do ligamento falciforme), estômago em J (a curvatura menor fica atrás do fígado; à vista, a curvatura maior com a arcada gastroepiploica e os ramos curtos, o piloro que estreita e o bulbo do duodeno), vesícula com o fundo na borda do fígado ao lado do bulbo, esôfago pela fenda até o cárdia, duodeno em C com a cabeça do pâncreas e as vias biliares até a papila, baço (atrás do estômago: aparece só nas variantes com transparência), intestino delgado em fileiras de alças sobre o mesentério, colo em moldura (ceco, ascendente, transverso, descendente, sigmoide, reto) e apêndice. Tudo em segmentos que fazem peristalse; um bolo luminoso percorre o tubo em 16 s e some atrás do fígado. Variantes: tudo, só o tubo (fígado fantasma), só os anexos (tubo fantasma e fígado semitransparente, para ver a vesícula e as vias biliares).', criar: construirDigestivo, variantes: [{ foco: 'tudo' }, { foco: 'tubo' }, { foco: 'anexos' }], quadros: [0, 3, 6, 9], fundo: 'violeta' },
    'figado-estados': FIGADO_ESTADOS,
    'escada-de-niveis': ESCADA_DE_NIVEIS,
    'grade-de-celulas': GRADE_DE_CELULAS,
    'balanca-de-banheiro': BALANCA_DE_BANHEIRO,
    'grupo-de-pessoinhas': GRUPO_DE_PESSOINHAS,
    'painel-de-ultrassom': PAINEL_DE_ULTRASSOM,
    'barra-de-fases': BARRA_DE_FASES,
    'calendario-que-vira': CALENDARIO_QUE_VIRA,
    'corte-do-figado': CORTE_DO_FIGADO,
    'figado-que-chora': FIGADO_QUE_CHORA,
    'gota-e-fio': GOTA_E_FIO,
    'sistema-circulatorio': { descricao: 'Árvore de artérias (vermelhas) e veias (azuis) com leitos capilares, pulmões e o coração no centro; a cada batida um pulso se desenha pelos vasos. Variantes: completo, só artérias, só veias.', criar: circulatorio, variantes: [{ vista: 'completo' }, { vista: 'arterias' }, { vista: 'veias' }], quadros: [0, 0.15, 0.3, 0.45, 0.6], celula: CORPO, fundo: 'violeta' },
    'rins-e-bexiga': { descricao: 'Rins, suprarrenais, vasos, ureteres em peristalse, bexiga que enche e esvazia e uretra; rim por fora e rim em corte (córtex com glomérulos, pirâmides, cálices, pelve).', criar: construirUrinario, variantes: [{ vista: 'sistema' }, { vista: 'rim' }, { vista: 'corte' }], quadros: [0, 3, 6, 9], fundo: 'violeta' },
    'olho-em-corte': { descricao: 'Corte horizontal do olho: esclera, córnea em camadas, íris com estrias, cristalino em cebola, vítreo, retina em camadas, coroide, nervo óptico, músculos e pálpebras; pisca, a pupila abre e o cristalino acomoda. Variantes: íris azul, castanha, verde com raios de luz.', criar: construirOlho, variantes: [{ iris: 'azul' }, { iris: 'castanho' }, { iris: 'verde', raios: true }], quadros: [0, 1.2, 2.4, 3.6], fundo: 'violeta' },
    'mao-ossos': { descricao: 'Mão esquerda em vista palmar, dedos para cima e polegar à esquerda, medida na prancha Gray 219: as 14 falanges têm o contorno da prancha (cabeças, hastes e bases), 4 metacarpos e o do polegar, 8 ossos do carpo em duas fileiras com a forma de cada um (escafoide com o tubérculo, semilunar em meia-lua, pisiforme sobre o piramidal, hamato com o gancho, capitato, trapezoide e trapézio com a crista), 2 sesamoides, rádio com o processo estiloide e ulna com a cabeça e o estiloide, cartilagem nas juntas (no polegar também: a do trapézio, a do metacarpo e a da falange) e a carne em volta (palma em arco, dedos). Abre e fecha com os dedos atrasados (o mindinho lidera, a falange distal atrasa mais). Variantes: marfim, raio-X, por regiões, só os ossos.', criar: construirMao, variantes: [{ estilo: 'marfim' }, { estilo: 'raiox' }, { estilo: 'regioes' }, { estilo: 'marfim', carne: false }], quadros: [0, 1, 2], fundo: 'violeta' },
    'dente-em-corte': { descricao: 'Dente em corte no osso: esmalte com prismas, dentina com túbulos, polpa com vasos e nervo, cemento, ligamento com fibras, osso alveolar e gengiva; sangue e sinal nervoso percorrem a polpa. Variantes: molar, incisivo, molar com cárie.', criar: construirDente, variantes: [{ tipo: 'molar' }, { tipo: 'incisivo' }, { tipo: 'carie' }], quadros: [0, 1.5], fundo: 'violeta' },
  },
};
