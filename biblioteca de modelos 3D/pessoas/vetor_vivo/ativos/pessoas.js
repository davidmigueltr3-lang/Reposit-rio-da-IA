// Família `pessoas` (vetor vivo, v2): kit MODULAR de figurantes para contar qualquer história, no nível de acabamento do exemplar
// `pessoa-rica` (ativos/_exemplo_v2.js) e acima dele. Arquivos: pessoas_forma.js (medidas, membros com volume, mão, sapato), pessoas_rosto.js
// (cabeça, rosto, 10 cabelos, acessórios de cabeça), pessoas_roupa.js (8 roupas, adereços de corpo, ocupações), pessoas_poses.js (poses em loop).
// Exporta `familia` (a folha) e, para outras famílias e cenas:
//   criarPessoa(opcoes) -> { raiz, animar(t, pose?), medidas, opcoes, juntas, velocidade, deslocamento(t), periodo }   (pose 'andando': velocidade média em m/s e deslocamento(t) em metros, com as arrancadas do passo, para o pé de apoio ficar parado no chão: x = x0 + deslocamento(t))      criarRetrato(opcoes + fundoCor) -> busto com fundo (avatar)
//   criarMultidao({ semente, n, fileiras }) -> { raiz, animar, pessoas }            (fileiras 1 = fila; 2 ou 3 = a de trás sobe um degrau)
// opcoes: { genero: 'm'|'f' (sinais de gênero por forma), corpo: 'magro'|'medio'|'robusto'|'obeso'|'crianca'|'idoso' (obeso só quando pedido), altura, pele: chave de PELE, cabelo: { estilo, cor: chave de CABELO,
//   corPeca (lenço, boné, elástico) }, roupa: { tipo, cor, cor2, corManga, estampa: 'listras'|'pontos'|'xadrez'|'risca', ... },
//   pose: 'parado'|'andando'|'correndo'|'sentado'|'acenando'|'apontando', semente, fase (0..1), periodo (s do ciclo de andar), ocupacao,
//   aderecos [corpo], cabeca [cabeça], oculos, bengala, olhos, sardas, detalhe (2 completo; 1 e 0 mais leves), recorte: 'busto',
//   rosto: { boca, piscar, olhar, sobr } (trava o rosto), fasePisca }. O que faltar é sorteado pela semente (mesma semente, mesma pessoa);
//   todo mundo leva ao menos 1 acessório (óculos, bolsa, mochila, brincos ou fones; relógio, colar, crachá e pulseira saíram na v4).
//
// PEÇAS POR PESSOA (tabela "Pessoa ou personagem" do contrato): cabeça grande com volume (crânio recortado: sombra, luz, queixo), orelha com
// interior, nariz com sombra projetada, olhos com esclera, íris, pupila, 2 brilhos, pálpebra, vinco e cílio, sobrancelhas, 4 bocas (sorriso,
// aberta com dentes e língua, "o", neutra), rubor, sardas, pescoço com sombra do queixo, cabelo em 2 tons com faixa de luz e mechas,
// roupa com volume de 4 tons, gola, bolsos, botões, cinto e estampa, dobras (cotovelo, joelho, quadril), braço e perna com 3 segmentos
// articulados, mão com 4 dedos de 2 falanges e polegar, sapato com sola com friso, cadarço e gola, acessório e sombra de chão.
// Receitas do kit: recortar (volume e rosto), arco (faixa de luz), pontos (sardas, estampa, bokeh), sombraDeChao, haloEmAneis,
// estrela4 (retrato), cabo (estetoscópio e tubos). Pessoa completa: 190 a 270 malhas; multidão de 14: cerca de 2600 (composição).
//
// FIEL (medido na caixa de cada item, no Node e na folha): escala 1 unidade = 1 m (adulto 1,69 a 1,80; criança 1,0 a 1,42;
//   idoso 1,62, perto de 1,60 curvado); origem nos pés, olhando para +x; cadeia quadril-joelho-tornozelo e ombro-cotovelo-mão com pivô;
//   no ciclo de andar o pé fica no chão (erro de milímetros) e no de correr há fase de voo; os loops fecham (estado em t e em t + período
//   iguais até 1e-15, medido para as 6 poses e 3 corpos); o cabelo e as abas de chapéu ficam acima das sobrancelhas (linha do cabelo
//   acima de 0,42 ry, abas acima de 0,45 ry), conferido em recortes em tamanho real (fones e óculos de proteção foram afastados dos olhos).
// ESTILIZADO: cabeça grande (cerca de 5,7 cabeças de altura), vista de 3/4 feita de perfil achatado (o braço e a perna de trás são mais
//   escuros e ficam atrás do tronco), olhos grandes com brilho, mão com dedos (sem unhas), ciclos de andar e correr desenhados
//   por chaves (não capturados de gente real), roupa com poucas dobras, sem costura realista. Tudo genérico e original: nenhuma insígnia,
//   emblema, logotipo, texto ou pessoa real (distintivo, crachá e remendo são peças lisas).
//
// ANIMAÇÃO (kit/anim.js; camadas separáveis, pivôs e movimento por item que anima):
//   adultos, criancas, idosos, ocupacoes, roupas, sorteados (parado, loop de 6 s): camadas sombra de chão, corpo (quadril, pernas), peito,
//     cabeça; pivôs: quadril, joelho, tornozelo, ombro, cotovelo, mão, dedo, pescoço; movimento: respiração do peito (0,5 Hz), troca de peso,
//     cabeça segue com atraso (t-0,07), olhar, sobrancelhas, piscada a cada 3 s (olho aberto, meio, fechado), boca troca (sorriso, aberta, "o", neutra),
//     cabelo e acessórios em cadeia (0,07 a 0,16 s de atraso por elo).
//   ciclo-de-andar e ciclo-de-corrida (1 s e 0,9 s, fechados): pernas por cinemática inversa (pé de apoio parado no chão; o correr tem fase de voo; a altura do
//     corpo sai do pé mais baixo); braço lidera (t), cotovelo atrasa (t-0,05), mão e dedos atrasam mais (t-0,11) e giram ao contrário da
//     aceleração do antebraço; tronco e cabeça balançam em 2x a cadência; saia e aba atrasam (t-0,11); na corrida há voo, a sombra encolhe.
//   poses: parado, sentado (cadeira com volume; bate o pé), acenando (o braço sobe com mola e assenta, o antebraço balança 3 vezes, desce),
//     apontando (o braço sobe com mola, o indicador estende, a cabeça acompanha, desce), andando e correndo como acima.
//   multidao: cada pessoa roda a própria pose, deslocada no tempo por pessoa (ninguém sincroniza); piscadas e bocas independentes.
//   cabelos e rostos (retrato): pessoa de busto sobre fundo (disco com volume, anel de luz, pontilhado, lua e brilhos de 4 pontas, bokeh que deriva
//     devagar); rostos trava as peças do rosto (4 bocas, olho meio e fechado). corpos: 5 corpos lado a lado, cada um com a sua fase de piscada.
import { COR, PELE, tons, mistura } from '../kit/cor.js';
import { elipse, circulo, retangulo, poligono, caminho, anel, grupo, pivo, rad } from '../kit/forma.js';
import { recortar, sombraDeChao, arco, pontos, haloEmAneis, estrela4 } from '../kit/detalhe.js';
import { aleatorio } from '../kit/aleatorio.js';
import { membroContinuo } from '../kit/membro.js';
import { marcarCamada } from '../kit/camadas.js'; // separa o cenário (fundo, ambiente, chão) da peça
import { respirar, piscada, onda } from '../kit/anim.js';
import { pose as poseDe, POSES, PERIODOS, baixoDoPe, marcha, corrida, CICLO_CORRER } from './pessoas_poses.js';
import {
  Zc, comZ, tom, escuro, meioTom, medidas, membro, volumePoly, tira, criarMao, criarSapato, caminhoTronco, aba, CORPOS, ALTURAS,
} from './pessoas_forma.js';
import { criarCabeca, ESTILOS_CABELO } from './pessoas_rosto.js';
import { roupa, adereco, ROUPAS, OCUPACOES } from './pessoas_roupa.js';

export { POSES, ESTILOS_CABELO, ROUPAS, CORPOS, medidas };
export const OCUPACOES_DISPONIVEIS = Object.keys(OCUPACOES);

const CORES_ROUPA = ['turquesa', 'laranja', 'amarelo', 'coral', 'verde', 'ciano', 'rosa', 'magenta', 'limao', 'azul', 'roxo', 'vermelho'];
const CORES_CALCA = ['anil', 'azul', 'grafite', 'marrom', 'roxo', 'cinza'];
const CABELOS_NATURAIS = ['preto', 'castanho', 'castanhoClaro', 'ruivo', 'loiro'];
const OLHOS = ['marrom', 'marrom', 'azul', 'cinza', 'turquesa'];
const PADRAO_ACESSORIOS = ['mochila', 'bolsa', 'oculos', 'brincos'];
const ACESSORIOS_CABECA = new Set(['oculos', 'fones', 'brincos', 'oculos-protecao', 'capacete', 'quepe', 'toque', 'capacete-astronauta']);

// Completa as opções que faltam com sorteio por semente (sempre na mesma ordem: mudar uma opção não muda as outras).
export function resolver(op) {
  const R = aleatorio(op.semente ?? 1);
  const sCorpo = R.n(), sPele = R.inteiro(0, 7), sEstilo = R.inteiro(0, ESTILOS_CABELO.length - 1), sCorC = R.inteiro(0, 4);
  const sRoupa = R.inteiro(0, ROUPAS.length - 1), sCor1 = R.inteiro(0, CORES_ROUPA.length - 1), sCor2 = R.inteiro(0, CORES_CALCA.length - 1);
  const sListra = R.sim(0.3), sPeca = R.inteiro(0, CORES_ROUPA.length - 1), sFase = R.n(), sAcess = R.inteiro(0, PADRAO_ACESSORIOS.length - 1);
  const sOlhos = R.inteiro(0, OLHOS.length - 1), sSardas = R.sim(0.2), sPisca = R.n(), sEst = R.inteiro(0, 5);
  const sGen = R.sim(0.5); // sorteado POR ÚLTIMO: as outras opções da mesma semente não mudam
  const oc = op.ocupacao ? OCUPACOES[op.ocupacao] : null;
  const corpo = op.corpo || (sCorpo < 0.2 ? 'magro' : sCorpo < 0.66 ? 'medio' : sCorpo < 0.76 ? 'robusto' : sCorpo < 0.89 ? 'crianca' : 'idoso');
  const cab = { ...(oc && oc.cabelo), ...op.cabelo };
  const rou = { ...(oc && oc.roupa), ...op.roupa };
  // gênero: explícito, ou deduzido de vestido e do estilo de cabelo, ou da ocupação, ou sorteado; depois cabelo e roupa saem da lista do gênero
  const ESTILOS_F = ['longo', 'coque', 'trancas', 'rabo', 'cacheado', 'lenco', 'curto'], ESTILOS_M = ['curto', 'topete', 'careca', 'bone', 'cacheado'];
  const genero = op.genero || (rou.tipo === 'vestido' ? 'f' : null) || (cab.estilo && ['longo', 'coque', 'trancas', 'rabo', 'lenco'].includes(cab.estilo) ? 'f' : null)
    || (cab.estilo && ['careca', 'topete', 'bone'].includes(cab.estilo) ? 'm' : null) || (oc && oc.genero) || (sGen ? 'm' : 'f');
  const listaE = genero === 'f' ? ESTILOS_F : ESTILOS_M, listaR = genero === 'f' ? ROUPAS : ROUPAS.filter((r) => r !== 'vestido');
  const estilo = cab.estilo || listaE[sEstilo % listaE.length];
  const tipo = rou.tipo || listaR[sRoupa % listaR.length];
  const pele = op.pele || Object.keys(PELE)[sPele];
  const corCabelo = cab.cor || (corpo === 'idoso' ? (sCorC % 2 ? 'grisalho' : 'branco') : CABELOS_NATURAIS[sCorC]);
  let aderecos = op.aderecos ?? (oc ? oc.aderecos : []);
  let cabeca = op.cabeca ?? (oc ? oc.cabeca : []);
  // todo mundo leva ao menos um acessório (contrato): se nada foi pedido, a semente escolhe um
  if (!op.ocupacao && op.aderecos === undefined && op.cabeca === undefined && !op.oculos && op.acessorio !== false) {
    const a0 = PADRAO_ACESSORIOS[sAcess], a = genero === 'm' && a0 === 'brincos' ? 'bolsa' : a0; // homem não leva brincos no sorteio
    if (ACESSORIOS_CABECA.has(a)) cabeca = [a]; else aderecos = [a];
  }
  if (op.oculos && !cabeca.includes('oculos') && !cabeca.includes('oculos-protecao')) cabeca = [...cabeca, 'oculos'];
  const escuraPele = ['ebano', 'castanha', 'bronze'].includes(pele);
  return {
    semente: op.semente ?? 1, corpo, genero, barba: op.barba, altura: op.altura, pele,
    cabelo: { estilo, cor: corCabelo, corPeca: cab.corPeca || CORES_ROUPA[sPeca], corAcento: cab.corAcento },
    roupa: { ...rou, tipo, cor: rou.cor || CORES_ROUPA[sCor1], cor2: rou.cor2 || CORES_CALCA[sCor2], listra: false,
      estampa: null }, // sem listra, xadrez nem pontos: roupa lisa (desenho da referência)
    escala: op.escala || 1, pose: op.pose || 'parado', fase: op.fase ?? (op.pose === 'andando' || op.pose === 'correndo' ? sFase : 0),
    periodo: op.periodo, aderecos, cabeca, bengala: !!op.bengala, detalhe: op.detalhe ?? 2, recorte: op.recorte, cadeira: op.cadeira, ocupacao: op.ocupacao,
    olhos: op.olhos || (escuraPele ? 'marrom' : OLHOS[sOlhos]), sardas: op.sardas ?? (sSardas && (corCabelo === 'ruivo' || pele === 'clara' || pele === 'rosada')),
    rosto: op.rosto, fasePisca: op.fasePisca ?? 0.6 + 0 * sPisca, armacao: op.armacao,
  };
}

// ---------- a pessoa ----------
export function criarPessoa(opcoes = {}) {
  const o = resolver(opcoes);
  const M = medidas(o.corpo, o.altura, o.escala, o.genero);
  const s = M.c, h = M.tronco, det = o.detalhe;
  const pele = PELE[o.pele] || PELE.trigo;
  const spec = roupa(o.roupa.tipo, o.roupa, M, det);
  const busto = o.recorte === 'busto';
  const periodo = o.periodo || M.periodo;
  const lg = spec.largMembro || 1;
  const add = (g, m, z) => { m.position.z = Zc(z); g.add(m); return m; };
  const raiz = grupo('pessoa'), corpoG = grupo('corpo');
  raiz.add(corpoG);
  const sombra = comZ(grupo('sombra', [sombraDeChao(0.72 * s, 0.3, { y: 0.004 }), sombraDeChao(0.5 * s, 0.16, { y: 0.004, z: 0.0004 })], { x: 0.07 * s }), -4);
  if (!busto) raiz.add(sombra);

  // ----- pernas (0 = perto da câmera, 1 = longe, mais escura) -----
  const pernas = busto ? [] : [false, true].map((longe) => {
    const tn = longe ? escuro : (t) => t;
    const z0 = longe ? 3 : 4;
    const hip = pivo(longe ? 0.035 * s : -0.012 * s, M.hipY);
    // perna = UMA fita contínua (coxa + canela, sem emenda no joelho), cor chapada com uma sombra atrás
    const f1 = M.coxa / (M.coxa + M.canela), entre = (u) => f1 + (1 - f1) * u;
    const estPerna = [[0, M.wCoxa * lg], [0.4 * f1, M.wCoxa * lg * 0.94], [f1, M.wJoelho * lg], [entre(0.28), M.wJoelho * lg * 1.04], [entre(0.7), M.wCanela * lg], [1, M.wCanela * lg * 0.85]];
    const fita = membroContinuo({ L1: M.coxa, L2: M.canela, est: estPerna, cor: tn(spec.coxa || pele), forca: 0.12, nome: 'perna', faixas: 'simples' });
    add(hip, fita.raiz, z0);
    if (spec.shorts) add(hip, membro(M.coxa * 0.64, [[0, M.wCoxa * lg * 1.14], [1, M.wCoxa * lg * 1.08]], tn(spec.shorts), { forca: 0, capBase: false }), z0 + 0.1);
    if (spec.detalhesCoxa) spec.detalhesCoxa(M, longe).forEach(([m, z], i) => add(hip, m, z0 + 0.3 + z + i * 0.04));
    const joelho = pivo(0, -M.coxa);
    if (spec.meia) { const m = membro(M.canela * 0.36, [[0, M.wCanela * 1.1], [1, M.wCanela * 0.96]], tn(spec.meia), { forca: 0, capBase: false }); m.position.y = -M.canela * 0.58; add(joelho, m, z0 + 0.25); }
    if (spec.detalhesCanela) spec.detalhesCanela(M, longe).forEach(([m, z], i) => add(joelho, m, z0 + 0.3 + z + i * 0.04));
    const pe = pivo(0, -M.canela);
    const sp = spec.sapato;
    add(pe, criarSapato(M, { cor: tn(sp.cor), solado: tn(tom(sp.solado)), detalhe: sp.detalhe ? tn(tom(sp.detalhe)) : 'luz', tipo: sp.tipo }), z0 + 0.5);
    joelho.add(pe);
    hip.add(joelho);
    corpoG.add(hip);
    return { hip, joelho, pe, fita };
  });

  // ----- tronco (o peito respira em separado do resto) -----
  const tronco = pivo(0, M.hipY);
  corpoG.add(tronco);
  const peito = grupo('peito');
  tronco.add(peito);
  {
    const base = caminho(caminhoTronco(M, { descer: spec.descer, esp: spec.esp, corte: busto }), spec.torso, { grad: 'v', forca: 0.15 });
    const wmax = Math.max(M.ombroX, M.quadrilX) * spec.esp, x1 = Math.max(wmax / 2, M.cinturaX / 2 + M.barriga), cxT = (x1 - wmax / 2) / 2;
    add(peito, volumePoly(base, { x0: -wmax / 2, x1, y0: busto ? h * 0.34 : -spec.descer, y1: h }, spec.torso), 6);
  }
  if (spec.detalhes) spec.detalhes().forEach(([m, z], i) => { if (!busto || (m.position.y > h * 0.36 && z > 7)) add(peito, m, z + i * 0.03); });
  let abaG = null;
  if (spec.aba && !busto) {
    abaG = pivo(0, M.hipY);
    add(abaG, aba(M, spec.aba.cor, spec.aba.comp, spec.aba.larg, spec.aba.topo, { pregas: spec.aba.pregas, estampa: o.roupa.tipo === 'vestido' ? o.roupa.estampa : null, semente: o.semente }), 5);
    corpoG.add(abaG);
  }

  // ----- pescoço, cabeça -----
  const pesc = pivo(0, h);
  tronco.add(pesc);
  {
    const wN = M.wBraco * 0.96 * M.pescocoW, len = M.pescoco + 0.045 * s;
    const pescoco = membro(len, [[0, wN], [1, wN * 1.06]], meioTom(pele, 0.18));
    pescoco.position.set(0.012 * s, M.pescoco + 0.012 * s, 0);
    add(pesc, pescoco, 10);
  }
  const rostoFixo = o.rosto;
  const cabeca = criarCabeca(M, pele, { barba: o.barba, cabelo: o.cabelo, olhos: o.olhos, sardas: o.sardas, detalhe: det, aderecosCabeca: o.cabeca, roupaCor: o.roupa.cor, roupaCor2: o.roupa.cor2, armacao: o.armacao });
  cabeca.raiz.position.set(0.025 * s, M.pescoco + 0.88 * M.ry, 0);
  pesc.add(cabeca.raiz);

  // ----- adereços de corpo -----
  const aderecosMao = [], aderecosAntebraco = [];
  for (const nome of o.aderecos) {
    for (const a of adereco(nome, M, { cor: o.roupa.cor, cor2: o.roupa.cor2 }, det)) {
      if (a.onde === 'tronco') add(peito, a.malha, a.z);
      else if (!busto) (a.onde === 'mao' ? aderecosMao : aderecosAntebraco).push(a);
    }
  }
  const colar = o.aderecos.includes('colar');
  void colar;

  // ----- braços (0 = perto, 1 = longe) -----
  const bracos = busto ? [] : [false, true].map((longe) => {
    const tn = longe ? escuro : (t) => t;
    const z0 = longe ? 2 : 17;
    const ombro = pivo(longe ? 0.045 * s : -0.015 * s, h - 0.05 * s);
    const longa = spec.manga === 'longa';
    // braço = UMA fita contínua (braço + antebraço, sem emenda no cotovelo), cor chapada com uma sombra atrás; manga curta e detalhes ficam por cima
    const fb = M.braco / (M.braco + M.antebraco), entreB = (u) => fb + (1 - fb) * u;
    const estBraco = [[0, M.wBraco * lg], [0.5 * fb, M.wBraco * lg * 0.97], [fb, M.wCotovelo * lg], [entreB(0.25), M.wCotovelo * lg * 1.04], [1, M.wPulso * lg]];
    const fitaB = membroContinuo({ L1: M.braco, L2: M.antebraco, est: estBraco, cor: tn(longa ? spec.corManga : pele), forca: 0.1, nome: 'braco', faixas: 'simples' });
    add(ombro, fitaB.raiz, z0);
    if (spec.manga === 'curta') add(ombro, membro(M.braco * 0.46, [[0, M.wBraco * lg * 1.2], [1, M.wBraco * lg * 1.25]], tn(spec.corManga), { forca: 0.1, capBase: false }), z0 + 0.3);
    if (spec.detalhesBraco) spec.detalhesBraco(M, longe, lg).forEach(([m, z], i) => add(ombro, m, z0 + 0.4 + z * 0.1 + i * 0.04));
    const cot = pivo(0, -M.braco);
    ombro.add(cot);
    if (spec.detalhesAntebraco) spec.detalhesAntebraco(M, longe, lg).forEach(([m, z], i) => add(cot, m, z0 + 0.7 + z * 0.1 + i * 0.04));
    const mao = pivo(0, -M.antebraco);
    cot.add(mao);
    const m = criarMao(M, tn(spec.luva || pele), { detalhe: det });
    add(mao, m.raiz, z0 + 1);
    if (!longe) {
      for (const a of aderecosAntebraco) add(cot, a.malha, z0 + 0.8 + a.z);
      for (const a of aderecosMao) add(mao, a.malha, z0 + 2 + (a.z - 19) * 0.2);
    }
    tronco.add(ombro);
    return { ombro, cot, mao, maoRig: m, fita: fitaB };
  });

  // ----- bengala (só parado): haste vai da mão até o chão -----
  let bengala = null;
  if (o.bengala && !busto) {
    const haste = volumePoly(retangulo(0.024 * s, 1, COR.marrom, { ancora: [0.5, 1], grad: 'h' }), { x0: -0.012 * s, x1: 0.012 * s, y0: -1, y1: 0 }, COR.marrom);
    const cabo = recortar(tira(0.1 * s, 0.034 * s, COR.marrom, { x: 0.035 * s, y: 0.005 * s, raio: 0.014 * s, grad: 'v' }), [tira(0.09 * s, 0.01 * s, tons(COR.marrom.luz), { x: 0.03 * s, y: 0.01 * s, grad: 'liso', op: 0.9 })]);
    bengala = pivo(0, -M.mao * 0.4, [haste, cabo]);
    haste.position.z = Zc(19); cabo.position.z = Zc(19.1);
    bracos[0].mao.add(bengala);
  }

  // ----- cadeira (pose sentado) com volume -----
  let cadeira = null;
  if (!busto && (o.pose === 'sentado' || o.cadeira)) {
    const ps = poseDe('sentado', 0);
    const dy = -(M.hipY + Math.min(baixoDoPe(M, ps.q[0], ps.j[0], ps.pe[0]), baixoDoPe(M, ps.q[1], ps.j[1], ps.pe[1])));
    const topo = M.hipY + dy - M.wCoxa * lg * 0.5 - 0.005 * s;
    cadeira = grupo('cadeira');
    const mad = COR.marrom;
    const peca = (w, hh, x, y, z, cor = mad) => { const r = volumePoly(retangulo(w, hh, cor, { raio: 0.012 * s, grad: 'v', forca: 0.3 }), { x0: -w / 2, x1: w / 2, y0: -hh / 2, y1: hh / 2 }, cor); r.position.set(x, y, Zc(z)); cadeira.add(r); };
    peca(0.04 * s, topo, -0.27 * s, topo / 2, -3.3);
    peca(0.04 * s, topo, 0.14 * s, topo / 2, -3.2);
    peca(0.05 * s, 0.5 * s, -0.31 * s, topo + 0.25 * s, -3.1);
    for (const y of [0.14, 0.3, 0.44]) peca(0.045 * s, 0.07 * s, -0.31 * s, topo + y * s, -3.05);
    peca(0.5 * s, 0.05 * s, -0.08 * s, topo - 0.025 * s, -3, tons(COR.laranja.sombra));
    cadeira.children[cadeira.children.length - 1].add(retangulo(0.42 * s, 0.02 * s, tons(COR.laranja.luz), { y: 0.01 * s, grad: 'liso', op: 0.8 }));
    raiz.add(cadeira);
  }

  // ----- aplica a pose (função PURA de t) -----
  const oscila = [...cabeca.oscila];
  const harm = (nome) => (nome === 'parado' || nome === 'sentado' ? 3 : nome === 'andando' || nome === 'correndo' ? 2 : 1);
  const animar = (t, nome = o.pose) => {
    const ctx = { fase: o.fase, amp: M.amp, periodo, M };
    const k = nome === 'correndo' ? 0.6 : 1;
    const p0 = poseDe(nome, t, ctx), pm = poseDe(nome, t - 0.05 * k, ctx), pl = poseDe(nome, t - 0.11 * k, ctx), ph = poseDe(nome, t - 0.07 * k, ctx);
    const usaBengala = bengala && nome === 'parado';
    const braco = [p0.o.slice(), p0.c.slice()];
    if (usaBengala) { braco[0][0] = 16; braco[1][0] = 26; pm.c[0] = 26; pl.o[0] = 16; pl.c[0] = 26; }
    const lean = p0.tr + M.curva;
    tronco.rotation.z = rad(-lean);
    pesc.rotation.z = rad(ph.cab + 0.8 * lean);
    // respiração: o peito sobe e alarga um pouco (0,5 Hz, 3 por loop de 6 s)
    const resp = nome === 'parado' || nome === 'sentado' ? respirar(t, 0.5, 0.011) : 1;
    peito.scale.set(resp, 1 / resp, 1);
    if (!busto) {
      for (let i = 0; i < 2; i++) {
        pernas[i].hip.rotation.z = rad(p0.q[i]);
        pernas[i].joelho.rotation.z = rad(p0.j[i]);
        pernas[i].pe.rotation.z = rad(p0.pe[i] - (p0.q[i] + p0.j[i]));
        pernas[i].fita.dobrar(rad(p0.j[i]));
        const oc = i === 0 && usaBengala ? braco[0][0] : p0.o[i], cc = i === 0 && usaBengala ? 26 : pm.c[i];
        bracos[i].ombro.rotation.z = rad(oc);
        bracos[i].cot.rotation.z = rad(cc);
        bracos[i].fita.dobrar(rad(cc));
        // a mão atrasa: gira ao contrário da aceleração do antebraço (ação sobreposta)
        const ang0 = oc + cc, angL = (i === 0 && usaBengala ? 16 + 26 : pl.o[i] + pl.c[i]);
        bracos[i].mao.rotation.z = rad(0.5 * (angL - ang0));
        bracos[i].maoRig.aplicar(pl.dedos[i]);
      }
      const baixo = Math.min(baixoDoPe(M, p0.q[0], p0.j[0], p0.pe[0]), baixoDoPe(M, p0.q[1], p0.j[1], p0.pe[1]));
      corpoG.position.y = -(M.hipY + baixo) + p0.ele;
      const ks = 1 - Math.min(0.4, p0.ele * 4);
      sombra.scale.set(ks, ks, 1);
      if (abaG) abaG.rotation.z = rad(0.36 * (pl.q[0] + pl.q[1]));
      if (bengala) {
        bengala.visible = usaBengala;
        if (usaBengala) {
          const a1 = -rad(lean) + rad(braco[0][0]), a2 = a1 + rad(26);
          const ox = -0.015 * s, oy = h - 0.05 * s, al = -rad(lean);
          const sy = ox * Math.sin(al) + oy * Math.cos(al);
          const maoY = M.hipY + corpoG.position.y + sy - M.braco * Math.cos(a1) - (M.antebraco + M.mao * 0.4) * Math.cos(a2);
          bengala.rotation.z = -a2;
          bengala.children[0].scale.y = Math.max(0.2, maoY);
        }
      }
    }
    // cabelo e pontas em cadeia: cada elo atrasa mais (ciclo inteiro por loop)
    const Lp = nome === 'andando' || nome === 'correndo' ? (nome === 'correndo' ? periodo * CICLO_CORRER : periodo) : (PERIODOS[nome] || 6);
    for (const e of oscila) e.no.rotation.z = rad((e.base || 0) + e.amp * (0.45 + p0.energia) * Math.sin((2 * Math.PI * e.hz * harm(nome) * (t - e.atraso)) / Lp + e.fase));
    // rosto por troca de peças
    const f = rostoFixo || {};
    const pisc = f.piscar ?? piscada(t, 3, 0.18, o.fasePisca);
    cabeca.aplicar({ piscar: pisc, boca: f.boca ?? p0.boca, olhar: f.olhar ?? p0.olhar, sobr: f.sobr ?? p0.sobr, sobrAng: f.sobrAng ?? 0 });
  };
  animar(0);

  const juntas = { corpo: corpoG, tronco, peito, pescoco: pesc, cabeca: cabeca.raiz, rosto: cabeca, pernas, bracos, aba: abaG, cadeira, sombra };
  // velocidade (m/s) do corpo para o pé de apoio não patinar no ciclo de andar (0 nas outras poses): x(t) = x0 + velocidade * t
  // andar por IK: o corpo anda em velocidade CONSTANTE v = passo duplo / período (o pé de apoio é que fica parado no chão): x(t) = v t
  const mg = o.pose === 'andando' ? marcha(M, M.amp, periodo) : o.pose === 'correndo' ? corrida(M, M.amp, periodo * CICLO_CORRER) : null;
  return { raiz, animar, medidas: M, opcoes: o, juntas, velocidade: mg ? mg.v : 0, deslocamento: mg ? (t) => mg.v * t : () => 0, periodo };
}

// ---------- retrato: busto com fundo (avatar), para cartões de personagem e telas ----------
// criarRetrato({ ...opcoes de criarPessoa, fundoCor: chave de COR }) -> { raiz, animar }. O fundo é um disco com volume, anel de luz,
// pontilhado e bokeh em duas escalas (receitas R4, R5, R9); o busto respira, pisca, troca a boca e balança o cabelo como a pessoa inteira.
export function criarRetrato(opcoes = {}) {
  const { fundoCor = 'anil', ...resto } = opcoes;
  const p = criarPessoa({ ...resto, recorte: 'busto', aderecos: resto.aderecos ?? [], cabeca: resto.cabeca ?? [] });
  const M = p.medidas, cy = M.hipY + M.tronco + M.pescoco + M.ry * 0.5, cx = 0.04, r = Math.max(0.46, M.ry * 3.2), cor = COR[fundoCor] || COR.anil;
  const raiz = grupo('retrato');
  const disco = recortar(circulo(r, tons(cor.sombra), { grad: 'liso' }), [
    circulo(r * 0.96, cor, { x: -0.03 * r, y: 0.05 * r, grad: 'r', forca: 0.6 }),
    arco(r * 0.84, r * 0.93, 118, 205, tons(cor.luz), { op: 0.85 }),
    pontos(30, (resto.semente ?? 1) + 5, [tons(cor.luz).base, COR.branco.base, tons(cor.sombra).base], { w: r * 1.7, h: r * 1.7, rMin: 0.006, rMax: 0.022, op: 0.45 }),
  ]);
  disco.position.set(cx, cy, Zc(-8));
  const bokeh = pontos(16, (resto.semente ?? 1) + 9, [tons(cor.luz).base, COR.branco.base, tons(COR[resto.fundoAcento || 'amarelo'].base).base, COR.rosa.base], { w: r * 2.1, h: r * 1.7, rMin: 0.025, rMax: 0.07, op: 0.26, x: cx, y: cy, z: Zc(-9) });
  const aro2 = anel(r * 0.7, r * 0.745, tons(cor.luz), { x: cx, y: cy, z: Zc(-7.7), grad: 'liso', op: 0.55 });
  const lua = recortar(circulo(r * 0.2, tons(cor.sombra), { grad: 'liso' }), [circulo(r * 0.18, cor, { x: -r * 0.02, y: r * 0.02, grad: 'r', forca: 0.6 }), arco(r * 0.14, r * 0.19, 100, 190, tons(cor.luz), { op: 0.9 })]);
  lua.position.set(cx + r * 0.62, cy - r * 0.55, Zc(-7.6));
  const aneis = haloEmAneis(r * 0.56, 3, tons(cor.luz), 0.1, { x: cx, y: cy, z: Zc(-9.5) });
  const acento = tons(COR[resto.fundoAcento || 'amarelo'].base);
  const aroEl = anel(r * 1.02, r * 1.06, acento, { x: cx, y: cy, z: Zc(-7.5), grad: 'liso' });
  const brilhos = [[-0.78, 0.7, 0.045], [0.82, 0.5, 0.06], [0.7, -0.6, 0.035]].map(([a, b, k], i) => estrela4(r * k, i === 1 ? acento : tons(COR.branco.base), { x: cx + a * r, y: cy + b * r, z: Zc(-7.4) }));
  // camadas (kit/camadas.js): disco, aros, lua e anéis = fundo; bokeh e brilhos = ambiente; o busto é o assunto
  [aneis, aroEl, aro2, disco, lua].forEach((o) => marcarCamada(o, 'fundo'));
  [bokeh, ...brilhos].forEach((o) => marcarCamada(o, 'ambiente'));
  raiz.add(aneis, bokeh, aroEl, aro2, disco, lua, ...brilhos, p.raiz);
  return { raiz, animar: (t, nome) => { p.animar(t, nome); bokeh.position.x = cx + onda(t, 1 / 6, 0.012); bokeh.position.y = cy + onda(t, 1 / 3, 0.008, 1); }, medidas: p.medidas, opcoes: p.opcoes, juntas: p.juntas };
}

// ---------- multidão: n pessoas variadas em fila, cada idade na sua escala ----------
export function criarMultidao({ semente = 1, n = 14, detalhe = 1, fileiras = 1 } = {}) {
  const R = aleatorio(semente);
  const nCriancas = Math.max(2, Math.round(n * 0.2)), nIdosos = Math.max(2, Math.round(n * 0.2)), nMagros = Math.round(n * 0.14), nRobustos = Math.round(n * 0.1), nObesos = n >= 12 ? 1 : 0; // o obeso existe, mas é exceção (1 em uma multidão grande)
  const corpos = [...Array(nCriancas).fill('crianca'), ...Array(nIdosos).fill('idoso'), ...Array(nMagros).fill('magro'), ...Array(nRobustos).fill('robusto'), ...Array(nObesos).fill('obeso')];
  while (corpos.length < n) corpos.push('medio');
  corpos.length = n;
  for (let i = corpos.length - 1; i > 0; i--) { const j = R.inteiro(0, i); [corpos[i], corpos[j]] = [corpos[j], corpos[i]]; }
  const tons8 = Object.keys(PELE);
  for (let i = tons8.length - 1; i > 0; i--) { const j = R.inteiro(0, i); [tons8[i], tons8[j]] = [tons8[j], tons8[i]]; }
  const civis = ['camiseta-calca', 'camiseta-calca', 'vestido', 'esportivo', 'casaco-inverno', 'uniforme', 'terno', 'jaleco', 'macacao-obra'];
  const estilosCrianca = ['curto', 'rabo', 'trancas', 'bone', 'cacheado', 'topete'];
  const estilosIdoso = ['careca', 'curto', 'coque', 'lenco', 'curto'];
  const posesGente = ['parado', 'parado', 'parado', 'parado', 'andando', 'andando', 'andando', 'acenando', 'apontando'];
  const raiz = grupo('multidao');
  const pessoas = [], desloc = [];
  let x = 0;
  for (let i = 0; i < n; i++) {
    const corpo = corpos[i];
    const pele = i < 8 ? tons8[i] : R.escolher(tons8);
    const estilo = corpo === 'crianca' ? R.escolher(estilosCrianca) : corpo === 'idoso' ? R.escolher(estilosIdoso) : R.escolher(ESTILOS_CABELO);
    const tipo = corpo === 'crianca' ? R.escolher(['camiseta-calca', 'vestido', 'esportivo', 'casaco-inverno']) : corpo === 'idoso' ? R.escolher(['camiseta-calca', 'vestido', 'terno', 'casaco-inverno']) : R.escolher(civis);
    const pose = R.escolher(posesGente);
    const p = criarPessoa({
      semente: semente * 100 + i, corpo, pele, altura: corpo === 'crianca' ? R.faixa(1.0, 1.45) : ALTURAS[corpo] * R.faixa(0.94, 1.06),
      cabelo: { estilo }, roupa: { tipo }, pose, fase: R.n(), detalhe, oculos: corpo === 'idoso' && R.sim(0.4), fasePisca: 0.6 + R.n() * 2,
    });
    const larg = Math.max(p.medidas.ombroX, p.medidas.cinturaX + p.medidas.barriga * 2) + 0.3;
    // fileiras > 1: a fila se divide em fileiras escalonadas (a de trás sobe um degrau e fica atrás), sem mudar a escala de ninguém
    const perFile = Math.ceil(n / fileiras), f = Math.floor(i / perFile), idx = i % perFile;
    if (idx === 0) x = f * (0.28 + 0.2 * (f % 2));
    else x += larg / 2 + R.faixa(0.12, 0.3);
    p.raiz.position.set(x, f * 0.34, -f * 0.5 + ((i * 5) % 7) * 0.04);
    x += larg / 2;
    raiz.add(p.raiz);
    pessoas.push(p);
    desloc.push(R.faixa(0, 6));
  }
  return { raiz, animar: (t) => pessoas.forEach((p, i) => p.animar(t + desloc[i])), pessoas };
}

// ---------- itens da folha ----------
const quadrosCiclo = (n, T) => Array.from({ length: n }, (_, k) => Math.round((k * T * 1e4) / n) / 1e4);
const lin = (c) => (v) => criarPessoa({ ...c, ...v });
const PISCA = 2.49; // instante em que o rosto está piscando e a boca mudou (loop de 6 s)

const ADULTOS = [
  { corpo: 'medio', pele: 'trigo', cabelo: { estilo: 'curto', cor: 'castanho' }, roupa: { tipo: 'camiseta-calca', cor: 'laranja', cor2: 'azul', corManga: 'branco', estampa: 'listras' }, olhos: 'marrom' },
  { corpo: 'magro', pele: 'ebano', cabelo: { estilo: 'cacheado', cor: 'preto' }, roupa: { tipo: 'vestido', cor: 'amarelo', cor2: 'magenta' }, cabeca: ['brincos'] },
  { corpo: 'obeso', pele: 'clara', cabelo: { estilo: 'careca' }, roupa: { tipo: 'terno', cor: 'grafite', cor2: 'vermelho' }, olhos: 'azul' },
  { corpo: 'medio', pele: 'castanha', cabelo: { estilo: 'trancas', cor: 'preto' }, roupa: { tipo: 'esportivo', cor: 'magenta', cor2: 'ciano' }, cabeca: ['fones'] },
  { corpo: 'magro', pele: 'dourada', cabelo: { estilo: 'longo', cor: 'preto' }, roupa: { tipo: 'casaco-inverno', cor: 'turquesa', cor2: 'laranja' }, aderecos: [], cabeca: [] },
  { corpo: 'robusto', pele: 'oliva', cabelo: { estilo: 'topete', cor: 'castanhoClaro' }, roupa: { tipo: 'camiseta-calca', cor: 'verde', cor2: 'marrom' }, aderecos: ['bolsa'], oculos: true },
  { corpo: 'medio', pele: 'rosada', cabelo: { estilo: 'rabo', cor: 'ruivo' }, roupa: { tipo: 'vestido', cor: 'turquesa', cor2: 'amarelo' }, sardas: true, olhos: 'verde' },
  { corpo: 'magro', pele: 'bronze', cabelo: { estilo: 'coque', cor: 'preto' }, roupa: { tipo: 'uniforme', cor: 'verde', cor2: 'grafite' } },
];
const CRIANCAS = [
  { corpo: 'crianca', altura: 1.0, pele: 'ebano', cabelo: { estilo: 'trancas', cor: 'preto' }, roupa: { tipo: 'vestido', cor: 'rosa', cor2: 'amarelo' } },
  { corpo: 'crianca', altura: 1.15, pele: 'clara', cabelo: { estilo: 'bone', cor: 'ruivo', corPeca: 'azul' }, roupa: { tipo: 'camiseta-calca', cor: 'verde', cor2: 'anil', listra: true }, aderecos: ['mochila'], sardas: true },
  { corpo: 'crianca', altura: 1.3, pele: 'dourada', cabelo: { estilo: 'rabo', cor: 'castanho' }, roupa: { tipo: 'esportivo', cor: 'turquesa', cor2: 'magenta' }, cabeca: ['fones'] },
  { corpo: 'crianca', altura: 1.42, pele: 'bronze', cabelo: { estilo: 'cacheado', cor: 'preto' }, roupa: { tipo: 'casaco-inverno', cor: 'coral', cor2: 'ciano' }, aderecos: [], cabeca: [] },
];
const IDOSOS = [
  { corpo: 'idoso', pele: 'rosada', cabelo: { estilo: 'careca', cor: 'branco' }, roupa: { tipo: 'camiseta-calca', cor: 'verde', cor2: 'marrom' }, oculos: true, bengala: true },
  { corpo: 'idoso', pele: 'oliva', cabelo: { estilo: 'coque', cor: 'branco' }, roupa: { tipo: 'vestido', cor: 'roxo', cor2: 'areia' }, oculos: true },
  { corpo: 'idoso', pele: 'ebano', cabelo: { estilo: 'curto', cor: 'grisalho' }, roupa: { tipo: 'terno', cor: 'anil', cor2: 'amarelo' }, bengala: true, aderecos: [] },
  { corpo: 'idoso', pele: 'dourada', cabelo: { estilo: 'lenco', cor: 'branco', corPeca: 'turquesa' }, roupa: { tipo: 'casaco-inverno', cor: 'laranja', cor2: 'amarelo' }, aderecos: ['bolsa'] },
];
const POSES_VARIANTES = [
  { pose: 'parado', corpo: 'medio', pele: 'trigo', cabelo: { estilo: 'curto', cor: 'castanho' }, roupa: { tipo: 'camiseta-calca', cor: 'turquesa', cor2: 'anil', estampa: 'listras' } },
  { pose: 'andando', fase: 0.13, corpo: 'magro', pele: 'castanha', cabelo: { estilo: 'rabo', cor: 'preto' }, roupa: { tipo: 'camiseta-calca', cor: 'amarelo', cor2: 'roxo', estampa: 'pontos' }, aderecos: ['bolsa'] },
  { pose: 'correndo', fase: 0.2, corpo: 'medio', pele: 'rosada', cabelo: { estilo: 'topete', cor: 'ruivo' }, roupa: { tipo: 'esportivo', cor: 'coral', cor2: 'ciano' }, cabeca: ['fones'] },
  { pose: 'sentado', corpo: 'robusto', pele: 'oliva', cabelo: { estilo: 'careca' }, roupa: { tipo: 'camiseta-calca', cor: 'verde', cor2: 'marrom' }, oculos: true },
  { pose: 'acenando', corpo: 'medio', pele: 'ebano', cabelo: { estilo: 'cacheado', cor: 'preto' }, roupa: { tipo: 'vestido', cor: 'magenta', cor2: 'amarelo' } },
  { pose: 'apontando', corpo: 'medio', pele: 'dourada', cabelo: { estilo: 'longo', cor: 'castanho' }, roupa: { tipo: 'camiseta-calca', cor: 'coral', cor2: 'roxo', estampa: 'xadrez' }, cabeca: ['brincos'] },
];
const OCUPACOES_VARIANTES = [
  { ocupacao: 'medico', corpo: 'medio', pele: 'trigo', cabelo: { estilo: 'curto', cor: 'castanho' } },
  { ocupacao: 'cientista', corpo: 'magro', pele: 'rosada', cabelo: { estilo: 'rabo', cor: 'ruivo' } },
  { ocupacao: 'operario', corpo: 'robusto', pele: 'bronze', cabelo: { estilo: 'curto', cor: 'preto' } },
  { ocupacao: 'policial', corpo: 'medio', pele: 'castanha', cabelo: { estilo: 'curto', cor: 'preto' } },
  { ocupacao: 'cozinheiro', corpo: 'robusto', pele: 'oliva', cabelo: { estilo: 'curto', cor: 'castanho' } },
  { ocupacao: 'professor', corpo: 'medio', pele: 'dourada', cabelo: { estilo: 'curto', cor: 'grisalho' } },
  { ocupacao: 'astronauta', corpo: 'magro', pele: 'ebano', cabelo: { estilo: 'curto', cor: 'preto' } },
  { ocupacao: 'estudante', corpo: 'crianca', altura: 1.55, pele: 'clara', cabelo: { estilo: 'bone', cor: 'castanhoClaro', corPeca: 'coral' } },
];
const CELULA = [270, 560];
const CELULA_L = [330, 560];

export const familia = {
  id: 'pessoas',
  nome: 'Pessoas',
  itens: {
    'adultos': { descricao: '8 adultos: magro, médio e robusto, 8 tons de pele, 8 cabelos, 7 roupas e 1 acessório cada. Quadros: parado e piscando.', criar: criarPessoa, variantes: ADULTOS, quadros: [0, PISCA], celula: CELULA, fundo: 'violeta' },
    'criancas': { descricao: '4 crianças de 1,00 a 1,42 m (cabeça proporcionalmente maior, olhos maiores): tranças, boné, rabo de cavalo e cacheado volumoso.', criar: criarPessoa, variantes: CRIANCAS, quadros: [0, PISCA], celula: CELULA, fundo: 'violeta' },
    'idosos': { descricao: '4 idosos com postura curvada: óculos, bengala (a haste vai até o chão), lenço, coque e cabelo grisalho ou branco.', criar: criarPessoa, variantes: IDOSOS, quadros: [0, PISCA], celula: CELULA, fundo: 'violeta' },
    'ciclo-de-andar': {
      descricao: 'Ciclo de andar em 8 quadros (1 s, loop fechado) com braço, mão, cabelo e saia em ação sobreposta; adulto, criança e idoso. O pé encosta no chão em todos os quadros.',
      criar: lin({ pose: 'andando', periodo: 1, fasePisca: 0.6 }), variantes: [ADULTOS[3], CRIANCAS[2], IDOSOS[3]], quadros: quadrosCiclo(8, 1), celula: [400, 560], fundo: 'violeta',
    },
    'ciclo-de-corrida': {
      descricao: 'Ciclo de corrida em 6 quadros: fase de voo, joelho alto, braços dobrados, tronco inclinado, cabelo e mãos que atrasam.',
      criar: lin({ pose: 'correndo', periodo: 1, fasePisca: 0.6 }), variantes: [ADULTOS[3], CRIANCAS[1], ADULTOS[0]], quadros: quadrosCiclo(6, CICLO_CORRER), celula: [540, 560], fundo: 'violeta',
    },
    'poses': { descricao: 'As 6 poses em loop: parado, andando, correndo, sentado (com cadeira), acenando (mola) e apontando (indicador estende).', criar: criarPessoa, variantes: POSES_VARIANTES, quadros: [0.5, 1.7], celula: CELULA_L, fundo: 'violeta' },
    'ocupacoes': {
      descricao: 'Médico, cientista, operário, policial, cozinheiro, professor, astronauta e estudante: roupa e adereços genéricos, sem insígnia.',
      criar: criarPessoa, variantes: OCUPACOES_VARIANTES, quadros: [0, PISCA], celula: CELULA, fundo: 'violeta',
    },
    'multidao': { descricao: '14 pessoas de 5 corpos e 8 tons de pele, com a escala certa entre idades, em 3 e 2 fileiras (cada fileira de trás sobe um degrau; criarMultidao sem fileiras faz uma fila só). Cada semente sorteia outra turma.', criar: ({ semente, fileiras }) => criarMultidao({ semente, n: 14, fileiras }), variantes: [{ semente: 1, fileiras: 3 }, { semente: 2, fileiras: 3 }, { semente: 3, fileiras: 2 }], quadros: [0.7, 2.49], celula: [760, 520], fundo: 'violeta' },
    'cabelos': {
      descricao: 'Os 10 estilos de cabelo em 2 tons com faixa de luz: careca, curto, longo, coque, cacheado volumoso, tranças, rabo de cavalo, topete, lenço e boné.',
      criar: criarRetrato,
      variantes: [
        { cabelo: { estilo: 'careca' }, pele: 'rosada', corpo: 'medio' }, { cabelo: { estilo: 'curto', cor: 'castanho' }, pele: 'trigo', corpo: 'medio' },
        { cabelo: { estilo: 'longo', cor: 'preto' }, pele: 'dourada', corpo: 'magro' }, { cabelo: { estilo: 'coque', cor: 'ruivo' }, pele: 'clara', corpo: 'magro', sardas: true },
        { cabelo: { estilo: 'cacheado', cor: 'preto' }, pele: 'ebano', corpo: 'medio' }, { cabelo: { estilo: 'trancas', cor: 'preto' }, pele: 'castanha', corpo: 'magro' },
        { cabelo: { estilo: 'rabo', cor: 'loiro' }, pele: 'rosada', corpo: 'magro', olhos: 'azul' }, { cabelo: { estilo: 'topete', cor: 'castanhoClaro' }, pele: 'oliva', corpo: 'robusto' },
        { cabelo: { estilo: 'lenco', cor: 'preto', corPeca: 'magenta' }, pele: 'bronze', corpo: 'magro' }, { cabelo: { estilo: 'bone', cor: 'castanho', corPeca: 'azul' }, pele: 'trigo', corpo: 'medio' },
      ].map((v, i) => ({ ...v, fundoCor: ['anil', 'magenta', 'turquesa', 'roxo', 'laranja', 'azul', 'coral', 'verde', 'ciano', 'rosa'][i], aderecos: i % 3 === 0 ? ['colar'] : [], cabeca: i % 3 === 1 ? ['brincos'] : [], roupa: { tipo: 'camiseta-calca', estampa: ['listras', 'pontos', 'xadrez', 'listras', 'pontos'][i % 5], cor: ['coral', 'turquesa', 'amarelo', 'azul', 'rosa', 'verde', 'laranja', 'roxo', 'ciano', 'limao'][i] } })),
      quadros: [0, PISCA], celula: [512, 512], fundo: 'violeta',
    },
    'rostos': {
      descricao: 'Rosto por troca de peças: sorriso, boca aberta com dentes e língua, "o", neutra, olho piscando (pálpebra desce) e olho fechado.',
      criar: (v) => criarRetrato({ cabelo: { estilo: 'curto', cor: 'castanho' }, pele: 'trigo', corpo: 'medio', roupa: { tipo: 'camiseta-calca', cor: 'coral', estampa: 'listras' }, cabeca: ['brincos'], fundoCor: 'anil', ...v }),
      variantes: [{ rosto: { boca: 'sorriso', piscar: 0 } }, { rosto: { boca: 'aberta', piscar: 0, sobr: 0.7 } }, { rosto: { boca: 'o', piscar: 0, sobr: 0.9 } }, { rosto: { boca: 'neutra', piscar: 0, sobr: -0.5, sobrAng: 8 } },
        { rosto: { boca: 'sorriso', piscar: 0.4 } }, { rosto: { boca: 'sorriso', piscar: 1 } }],
      quadros: [0, 3], celula: [512, 512], fundo: 'violeta',
    },
    'roupas': {
      descricao: 'As 8 roupas: camiseta e calça, vestido, jaleco, terno, macacão de obra, uniforme genérico, casaco de inverno e traje esportivo, cada uma com volume e detalhes.',
      criar: criarPessoa, celula: CELULA, quadros: [0, PISCA], fundo: 'violeta',
      variantes: [
        { roupa: { tipo: 'camiseta-calca', cor: 'laranja', cor2: 'azul' } }, { roupa: { tipo: 'vestido', cor: 'magenta', cor2: 'amarelo' } },
        { roupa: { tipo: 'jaleco', cor: 'branco', cor2: 'turquesa', botoes: true } }, { roupa: { tipo: 'terno', cor: 'grafite', cor2: 'vermelho' } },
        { roupa: { tipo: 'macacao-obra', cor: 'laranja', cor2: 'amarelo' } }, { roupa: { tipo: 'uniforme', cor: 'azul', cor2: 'grafite' } },
        { roupa: { tipo: 'casaco-inverno', cor: 'coral', cor2: 'ciano' } }, { roupa: { tipo: 'esportivo', cor: 'verde', cor2: 'amarelo' } },
      ].map((v, i) => ({ ...v, aderecos: [], cabeca: [], corpo: ['medio', 'magro', 'medio', 'robusto', 'medio', 'magro', 'medio', 'medio'][i], pele: ['trigo', 'castanha', 'clara', 'oliva', 'bronze', 'ebano', 'dourada', 'rosada'][i], cabelo: { estilo: ['curto', 'longo', 'rabo', 'careca', 'curto', 'coque', 'trancas', 'topete'][i], cor: 'castanho' } })),
    },
    'sorteados': {
      descricao: 'criarPessoa({ semente }) sem mais nada: corpo, pele, cabelo, roupa, cores e acessório saem da semente (mesma semente, mesma pessoa).',
      criar: criarPessoa, variantes: Array.from({ length: 8 }, (_, i) => ({ semente: i + 11 })), quadros: [0, PISCA], celula: CELULA, fundo: 'violeta',
    },
    'corpos': {
      descricao: 'Os 5 corpos lado a lado na mesma escala (magro, médio, robusto, criança de 1,20 m e idoso curvado), em 3 composições de pele, cabelo e roupa.',
      criar: ({ conjunto = 0 } = {}) => {
        const raiz = grupo('corpos');
        const LINHAS = [
          [['magro', 'ebano', 'curto'], ['medio', 'trigo', 'curto'], ['robusto', 'clara', 'careca'], ['crianca', 'dourada', 'rabo'], ['idoso', 'oliva', 'coque']],
          [['magro', 'bronze', 'topete'], ['medio', 'castanha', 'trancas'], ['robusto', 'oliva', 'curto'], ['crianca', 'ebano', 'cacheado'], ['idoso', 'rosada', 'lenco']],
          [['magro', 'rosada', 'longo'], ['medio', 'ebano', 'cacheado'], ['robusto', 'bronze', 'topete'], ['crianca', 'clara', 'bone'], ['idoso', 'castanha', 'careca']],
        ];
        const CORES = [['turquesa', 'laranja', 'verde', 'magenta', 'amarelo'], ['coral', 'azul', 'amarelo', 'turquesa', 'rosa'], ['verde', 'magenta', 'ciano', 'laranja', 'roxo']];
        const ps = LINHAS[conjunto % 3].map(([corpo, pele, estilo], i) => {
          const p = criarPessoa({ corpo, pele, cabelo: { estilo, cor: corpo === 'idoso' ? 'branco' : ['castanho', 'preto', 'ruivo'][(i + conjunto) % 3], corPeca: 'azul' }, roupa: { tipo: 'camiseta-calca', cor: CORES[conjunto % 3][i], cor2: 'anil' }, aderecos: [[], ['bolsa'], [], ['mochila'], []][(i + conjunto) % 5], semente: i + 1 + conjunto * 7, fasePisca: 0.6 + i * 0.3 });
          p.raiz.position.x = i * 0.74;
          raiz.add(p.raiz);
          return p;
        });
        return { raiz, animar: (t) => ps.forEach((p) => p.animar(t)) };
      },
      variantes: [{ conjunto: 0 }, { conjunto: 1 }, { conjunto: 2 }], quadros: [0, PISCA], celula: [640, 460], fundo: 'violeta',
    },
  },
};
