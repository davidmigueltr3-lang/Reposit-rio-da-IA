// EXEMPLO: "Você tem gordura no fígado e não sabia?" (Short 9:16, 36 planos). É a cena completa do vídeo de referência do estilo,
// feita à mão com as peças da biblioteca: um palco só por ato (o fígado flutuando no meio e cada aparelho de explicação entrando POR CIMA,
// no mesmo lugar), a câmera que nunca para e atravessa o corte, um cenário por ato (o fundo em degradê muda de cor na emenda, o halo de
// luz de trás troca de cor), a escada de cinco degraus, o medidor de nível colado na tela (o fígado do degrau e o selo DEGRAU n) e as
// placas de texto curto. A legenda NÃO é desta cena: vem do cena.html, com os blocos de tempos.json.
// OS TEMPOS VÊM DA VOZ: tempos.json (npm run video -- tempos figado) diz quando cada plano começa e termina; a cena só sabe o que cada
// plano mostra (a tabela P abaixo) e deriva dali a câmera, as entradas e as saídas. Se a voz mudar, a cena acompanha sozinha.
// Unidade do mundo: metro (a pessoa do elenco tem 1,9). As peças da família corpo vêm em cm e são ajustadas por largura (ajustar). A câmera
// é a transformação do mundo: cada plano dá o PONTO do mundo que fica sobre (u, v) da tela e a ALTURA do quadro; entre planos a câmera
// anda numa curva que sai e chega na velocidade certa (nada escolhido à mão além dessas três grandezas).
// Teste negativo do diagnóstico: --q negativo=1 (o fígado do p07 vai para baixo da legenda, o foco do p05 sai do alvo, a placa do p11 cai
// sobre a grade...): o diagnóstico tem de acusar.
// Para um vídeo NOVO, o caminho mais curto é o motor kit/video.js (veja projetos/_modelo/cena.js); esta cena é a referência de nível.
import * as THREE from 'three';
import { COR, tons, naPaleta, mistura } from '../../kit/cor.js';
import { ease, lim, entre } from '../../kit/anim.js';
import { retangulo, circulo, elipse, grupo, rad } from '../../kit/forma.js';
import { soCamadas } from '../../kit/camadas.js';
import { carregarFonte } from '../../kit/texto.js';
import { criarPersonagem } from '../../ativos/personagens_elenco.js';
import { repouso, resolverComBase, pesosJanela, animarCorpo } from '../../ativos/personagens_poses.js';
import { misturar } from '../../ativos/personagens_rig.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const ASP = 9 / 16, ALT0 = 10; // o quadro no zoom 1 tem 10 de altura (e 5,625 de largura)
const NICO_X = -0.95, LIV = { x: 0.05, y: 1.5, larg: 1.1 }; // posições do mundo (m)
const ROSTO = [NICO_X, 1.58];
const MARGEM = { dir: 0.86, topo: 0.12, base: 0.82, esq: 0.02 }; // interface do Shorts: 14% livres à direita, 12% em cima, 18% embaixo
const MED = { larg: 0.36, vChip: 0.145, vFig: 0.283 }; // MEDIDOR DE NÍVEL: o fígado do nível (largura nominal 36%, 35 a 41% medido em pixel conforme o estado) com o centro FIXO em v 0,283: o mais alto é o inflamado, com brilho (0,193 do quadro, de 0,185 a 0,378), e o selo NÍVEL n fica em v 0,145 (de 0,12 a 0,17); a escada de barras saiu: ninguém via o estágio nela
const PLACA_V = 0.77; // altura da placa de texto: logo abaixo da legenda (74%), que some enquanto há placa (um texto por vez); a placa acaba antes da interface (82%) e dos pés do Nico (70%)
const LEG_MEIA = 0.022;
const NIVEL_TOPO = [2.4, 3.3, 4.2, 5.1, 6.0], NIVEL_X = (i) => -((5 * 4.0 + 4 * 0.38) / 2) + 2 + i * 4.38;

// ---------------------------------------------------------------------------------- tabela de composição por plano
// alt: altura do quadro (m); foco: [âncora, u, v]; nico: expressão ou 'pose:nome'; fig: [estado no início, estado no fim] (ou null: sem fígado); n2: modo de tempo do corte;
// lado: expressão do Seu Bruno de lado em cima da balança (a barriga encolhe em p31); pessoa: [quem, pose, expressão] (ou uma lista de três, o trio do final): a pessoa gorda de frente com o fígado na janela de raio X, e `est` o estado do fígado dela; n3: 'gota' | 'fio' | 'plip'; disp: aparelho [tipo, modo]; hud: [modo, ...]; stamp: n do NÍVEL; placas: [[texto, de, ate]] em fração do plano; interr: o "?" sobre o fígado
const E = { s: [0, 0, 0, 0], g: [1, 0, 0, 0], i: [0.55, 1, 0, 0], c: [0.05, 0.2, 1, 0], k: [0, 0, 1, 1] }; // saudável, gordura, inflamado, cicatriz, cirrótico (mistura g, i, c, n do `figado-estados`)
const P = {
  // GANCHO: a promessa "Você tem gordura no fígado e não sabia?" sai em 2,2 s e, em menos de 3 s, três coisas diferentes na tela com um ato já em andamento: (1) a pessoa gorda MASTIGANDO o hambúrguer
  // (a história do barrigudo já anda no quadro 0: T_BAR = -1,6), (2) o raio X que varre o corpo, (3) o fígado enchendo de gordura e pingando; depois as 10 pessoinhas com 3 acesas (3 EM 10) com a estatística e a placa por 2,6 s.
  // NÃO volta à pessoa de lado (a placa 3 EM 10 fica até o fim da frase) e o ato 2 troca de cenário (turquesa).
  p01: { alt: 2.95, foco: ['bar_barriga', 0.58, 0.48], bar: true },
  p02: { alt: 2.0, foco: ['bar_figado', 0.50, 0.56], bar: true },
  p03: { alt: 1.35, foco: ['bar_figado', 0.50, 0.50], bar: true },
  p04: { alt: 3.4, foco: ['fig', 0.43, 0.45], disp: ['pessoinhas', 'dez'], placas: [['3 EM 10', 0.26, 1]] },
  // ATO 2, A ESCADA (turquesa): o fígado piora devagar, a pergunta, e a escada de cinco degraus entra em cena
  p05: { alt: 3.8, foco: ['fig', 0.50, 0.50], fig: [E.s, E.k] }, // p05 a p07: a câmera se aproxima do fígado a cada plano (3,8, 3,4, 3,0): a pergunta vem em cima dele
  p06: { alt: 3.4, foco: ['fig', 0.50, 0.52], fig: [E.k, E.k], interr: true },
  p07: { alt: 3.0, foco: ['fig', 0.50, 0.54], fig: [E.k, E.i], interr: true },
  p08: { alt: 6.2, foco: ['esc', 0.44, 0.42], esc: true }, // a escada cabe entre a margem de cima (0,12) e a legenda (0,74)
  // ATO 3, OS DEGRAUS (um cenário por degrau)
  p09: { alt: 3.6, foco: ['fig', 0.50, 0.50], fig: [E.s, E.s], hud: ['ate', 1], stamp: 1 },
  p10: { alt: 3.4, foco: ['fig', 0.50, 0.55], disp: ['grade', 'entrada'], hud: ['ate', 1] },
  p11: { alt: 3.0, foco: ['disp', 0.50, 0.55], disp: ['grade', 'uma'], hud: ['ate', 1], placas: [['< 1 EM 20', 0.12, 1]] },
  p12: { alt: 3.0, foco: ['disp', 0.50, 0.55], disp: ['grade', 'sete'], hud: ['ate', 2], stamp: 2 },
  p13: { alt: 3.9, foco: ['disp', 0.50, 0.56], disp: ['painel', 'comparar'], hud: ['ate', 2] },
  p14: { alt: 3.8, foco: ['janela', 0.44, 0.458], pessoa: ['bia', 'pensando', 'neutro'], est: [E.g, E.g], hud: ['ate', 2] },
  p15: { alt: 3.0, foco: ['disp', 0.50, 0.55], disp: ['grade', 'inflamada'], hud: ['ate', 3], stamp: 3 },
  p16: { alt: 3.8, foco: ['janela', 0.44, 0.458], pessoa: ['seu-bruno', 'neutro', 'preocupado'], est: [E.i, E.i], hud: ['ate', 3] },
  p17: { alt: 3.6, foco: ['fig', 0.50, 0.50], fig: [E.i, E.c], hud: ['ate', 4], stamp: 4 },
  p18: { alt: 3.5, foco: ['disp', 0.38, 0.55], disp: ['fases', 'primeira'], hud: ['ate', 4], placas: [['7 ANOS', 0.15, 1]] },
  p19: { alt: 3.6, foco: ['fig', 0.50, 0.50], fig: [E.c, E.k], hud: ['ate', 5], stamp: 5 },
  p20: { alt: 3.6, foco: ['fig', 0.50, 0.50], fig: [E.k, E.k], hud: ['ate', 5] },
  p21: { alt: 3.6, foco: ['fig', 0.50, 0.50], fig: [E.k, E.k], hud: ['ate', 5], placas: [['CIRROSE', 0, 1]] },
  p22: { alt: 2.6, foco: ['disp', 0.50, 0.55], disp: ['pessoinhas', 'cem'], hud: ['ate', 5], placas: [['3–5 EM 100', 0.1, 1]] },
  p23: { alt: 3.4, foco: ['fig', 0.50, 0.55], cont: 'anos', hud: ['ate', 5] },
  // ATO 4, A VOLTA (amanhecer, humor neutro): a escada desce com o fígado (4 -> 1), o peso, o estudo
  p24: { alt: 3.6, foco: ['fig', 0.50, 0.50], fig: [E.c, E.i], figNivel: true, hud: ['descida', 4, 2.5] },
  p25: { alt: 3.6, foco: ['fig', 0.50, 0.50], fig: [E.i, E.s], figNivel: true, hud: ['descida', 2.5, 1] },
  p26: { alt: 4.45, foco: ['bal', 0.44, 0.459], lado: 'neutro', disp: ['balanca', 'sobe'], hud: ['ate', 2] },
  p27: { alt: 4.45, foco: ['bal', 0.44, 0.459], lado: 'neutro', disp: ['balanca', 'sobe'], hud: ['ate', 2] },
  p28: { alt: 4.45, foco: ['bal', 0.44, 0.459], lado: 'feliz', disp: ['balanca', 'cinco'], hud: ['ate', 2], placas: [['−5% DO PESO', 0, 1]] },
  p29: { alt: 3.0, foco: ['disp', 0.50, 0.55], atrasoDisp: 0.3, disp: ['grade', 'volta'], hud: ['descida', 2, 1] },
  p30: { alt: 3.6, foco: ['fig', 0.50, 0.50], fig: [E.i, E.s], hud: ['descida', 3, 2], placas: [['−7 A 10%', 0, 1]] },
  p31: { alt: 2.6, foco: ['disp', 0.50, 0.55], disp: ['pessoinhas', 'vinte'], hud: ['ate', 2], placas: [['ESTUDO: 45%', 0, 1]], halo: { anil: 0.55 } },
  p32: { alt: 2.6, foco: ['disp', 0.50, 0.55], disp: ['pessoinhas', 'vinte'], hud: ['ate', 2], placas: [['−10% OU MAIS', 0, 1]], halo: { anil: 0.55 } },
  p33: { alt: 3.8, foco: ['janela', 0.44, 0.458], pessoa: ['vo-ze', 'feliz', 'feliz'], est: [E.c, E.s], hud: ['descida', 4, 3] },
  // ATO 5, O EXAME (azul-petróleo de consultório; o fundo volta ao violeta no último quadro, o laço)
  p34: { alt: 4.0, foco: ['disp', 0.50, 0.567], disp: ['painel', 'varredura'], hud: ['ate', 3] },
  p35: { alt: 4.0, foco: ['disp', 0.50, 0.567], disp: ['painel', 'gordura'], hud: ['ate', 3] },
  p36: { alt: 6.6, foco: ['janela', 0.44, 0.52], pessoa: [['seu-bruno', 'camera', 'feliz'], ['bia', 'camera', 'feliz'], ['vo-ze', 'camera', 'feliz']], est: [E.s, E.s], figNivel: true, hud: ['laco'], placas: [['QUAL DEGRAU?', 0, 1]] },
};
// o ato de cada plano (o cenário): o número do plano decide
const ATO_DE = (id) => { const n = +id.slice(1); return n <= 4 ? 'gancho' : n <= 8 ? 'escada' : n <= 11 ? 'd1' : n <= 14 ? 'd2' : n <= 16 ? 'd3' : n <= 18 ? 'd4' : n <= 23 ? 'd5' : n <= 33 ? 'volta' : 'exame'; };
for (const [id, c] of Object.entries(P)) c.ato = ATO_DE(id);
// CENÁRIO POR ATO: fundo em degradê [cima, baixo] (todos de médios a escuros: as pessoinhas apagadas são lavanda quase branca e o "?" é branco) e os pesos do halo de luz de trás; as cores passam por naPaleta (seguem o humor)
const FUNDO_ATO = {
  gancho: [COR.anil.sombra, COR.anil.sombra],
  escada: [naPaleta('#0A4E66'), naPaleta('#0F6F8A')],
  d1: [naPaleta('#0F5A45'), naPaleta('#1B8566')],
  d2: [naPaleta('#6E3C0C'), naPaleta('#A8650F')],
  d3: [naPaleta('#7A1740'), naPaleta('#B02A58')],
  d4: [naPaleta('#3F3430'), naPaleta('#645049')],
  d5: [naPaleta('#241D31'), naPaleta('#443A55')],
  volta: [naPaleta('#2B1650'), naPaleta('#B4552F')],
  exame: [naPaleta('#0B3F57'), naPaleta('#1B7C9E')],
};
const HALO_ATO = { gancho: { anil: 1 }, escada: { turquesa: 1 }, d1: { turquesa: 1 }, d2: { laranja: 1 }, d3: { magenta: 1 }, d4: { anil: 0.45 }, d5: { anil: 0.3 }, volta: { laranja: 0.5 }, exame: { turquesa: 1 } };
const LAJE_DEGRAU = [naPaleta('#2FC46A'), naPaleta('#FFB02E'), naPaleta('#FF5C8A'), naPaleta('#B09A8E'), naPaleta('#8A7FA8')]; // a laje de cada degrau: a cor clara do cenário daquele degrau
const ESC = { x: 0.05, cy: 3.0, passo: 0.54, larg: 0.51, subida: 0.62, alto: 0.6, y0: 1.9, fig: 0.49 }; // a escada de cinco degraus (m): x do centro, y do centro do conjunto, passo, largura e altura de cada laje, subida, topo da 1ª laje, largura de cada fígado
// em que ponto do laço de cada aparelho o plano mostra: o estado que o espectador tem de identificar (não o começo do laço)
const T0_DISP = { 'pessoinhas:dez': 0, 'grade:uma': 3, 'grade:sete': 4.5, 'grade:inflamada': 4, 'grade:volta': 3, 'painel:comparar': 3, 'painel:varredura': 2, 'painel:gordura': 2, 'fases:fases': 1, 'fases:primeira': 2, 'fases:ultima': 3.5, 'pessoinhas:cem': 4, 'pessoinhas:vinte': 4, 'balanca:sobe': 1.5, 'balanca:cinco': 3 };
const MIX = (a, b, k) => a.map((x, j) => x + (b[j] - x) * k);
const MESMO = (a, b, k) => a + (b - a) * k;

export async function criarCena({ w = 1080, h = 1920, tempos } = {}) {
  const dbg = { negativo: typeof location !== 'undefined' && new URLSearchParams(location.search).get('negativo') === '1' };
  if (!tempos || !Array.isArray(tempos.planos)) throw new Error('o exemplo do fígado precisa de tempos.json (rode: npm run video -- tempos figado)');
  { // os planos de plano.json têm de ser os desta cena (p01 a p36, na ordem)
    const ids = tempos.planos.map((p) => p.id), esperados = Object.keys(P);
    if (ids.join() !== esperados.join()) throw new Error(`os planos de plano.json (${ids.join(', ')}) não são os desta cena (${esperados.join(', ')}). Esta cena é o exemplo fixo: para um vídeo novo use npm run video -- novo <nome>`);
  }
  const planos = tempos.planos.map(({ id, inicio, fim, fala }) => ({ id, inicio, fim, fala })), legenda = tempos.legenda || [];
  const FAM = (await import('../../ativos/corpo.js')).familia.itens;
  const PERS = (await import('../../ativos/personagens.js')).familia.itens;
  const AMB = (await import('../../ativos/ambientes.js')).familia.itens;
  const fonte = await carregarFonte('helvetiker_bold.typeface.json');

  // ---- caixa das peças sólidas de um objeto (sem pontilhado), no mundo, com o objeto como está agora
  const caixaVis = (obj) => {
    let topo0 = obj; while (topo0.parent) topo0 = topo0.parent; topo0.updateMatrixWorld(true); // desde a raiz: o diagnóstico anda no tempo sem desenhar, e as matrizes do mundo (a câmera) ficariam as do último quadro
    const b = new THREE.Box3(), t = new THREE.Box3();
    obj.traverse((o) => {
      if (!o.isMesh || o.isInstancedMesh || o.userData.semEnquadrar) return;
      for (let p = o; p; p = p.parent) if (!p.visible || p.name === 'chao') return; // o chão (sombra de contato) do personagem não é a peça
      if (o.material && o.material.opacity < 0.5) return; // sombras e halos fracos não contam como "peça"
      if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
      t.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld);
      if (!t.isEmpty() && isFinite(t.min.x)) b.union(t);
    });
    return b;
  };
  // ---- ajusta uma peça (em cm) à largura alvo (m) e centra a caixa dela na origem do grupo devolvido
  const ajustar = (o, largAlvo, { periodo = 6, passo = 0.5, y0 } = {}) => {
    const caixa = new THREE.Box3();
    for (let t = 0; t <= periodo; t += passo) { o.animar && o.animar(t); caixa.union(caixaVis(o.raiz)); }
    o.animar && o.animar(0);
    const c = caixa.getCenter(new THREE.Vector3()), s = caixa.getSize(new THREE.Vector3());
    const k = largAlvo / s.x, dentro = grupo('dentro', [o.raiz]);
    dentro.position.set(-c.x, -c.y, 0);
    const g = grupo('ajustada', [dentro]);
    g.scale.setScalar(k);
    return { g, k, c, larg: s.x, alt: s.y };
  };

  const mundo = grupo('mundo'), topo = grupo('ui');
  const criar = async (fam, id, op) => { const it = fam[id]; return it.criar(op); };

  // ---------------------------------------------------------------- palco: luz atrás do fígado e chão sob o Nico
  // um halo por variante (anil, turquesa, laranja, magenta): o ato decide o peso de cada um (a escala de 0 a 1; o material é compartilhado entre as peças, então não se anima opacidade); mais o plano de fundo em degradê, atrás de tudo
  const palcos = {};
  for (const cor of ['anil', 'turquesa', 'laranja', 'magenta']) {
    const pl = await criar(AMB, 'palco-de-luz', { cor });
    soCamadas(pl, ['fundo']); // fica só a luz de trás: o bokeh e a poeira (ambiente) cruzavam o foco, e o chão do palco (poça e névoa em faixas) fica de fora: o chão desta cena é o de baixo
    const g = grupo('palco-' + cor, [pl.raiz], { x: LIV.x, y: LIV.y - 0.3, z: -3 });
    g.scale.setScalar(2.2); g.visible = cor === 'anil';
    mundo.add(g); palcos[cor] = g;
  }
  const palcoG = palcos.anil;
  const bgGeo = new THREE.PlaneGeometry(14, 12, 1, 1), bgCor = new THREE.BufferAttribute(new Float32Array(12), 3);
  bgGeo.setAttribute('color', bgCor);
  const bgMesh = new THREE.Mesh(bgGeo, new THREE.MeshBasicMaterial({ vertexColors: true, depthWrite: false }));
  bgMesh.position.z = -150; bgMesh.name = 'fundo-do-ato';
  const poeFundo = (cima, baixo) => { const a = new THREE.Color(cima), b = new THREE.Color(baixo); for (const [i, c] of [[0, a], [1, a], [2, b], [3, b]]) bgCor.setXYZ(i, c.r, c.g, c.b); bgCor.needsUpdate = true; }; // PlaneGeometry: vértices 0 e 1 em cima, 2 e 3 embaixo
  topo.add(bgMesh);
  poeFundo(FUNDO_ATO.gancho[0], FUNDO_ATO.gancho[1]);
  const chao = grupo('chao', [elipse(2.6, 0.34, tons(COR.anil.luz), { grad: 'r', forca: 0.6, op: 0.35, z: -1 }), elipse(1.2, 0.16, tons(COR.branco.base), { grad: 'r', forca: 0.5, op: 0.18, z: -0.9 })], { x: -0.3, y: 0.02 });
  mundo.add(chao);

  // ---------------------------------------------------------------- o fígado e as peças que vivem nas coordenadas dele
  const n1 = await criar(FAM, 'figado-estados', { estado: 'saudavel', palco: false });
  const ajF = ajustar(n1, LIV.larg, { periodo: 4 });
  const chH = await criar(FAM, 'figado-que-chora', { lagrimas: 6, gInicio: 1.0 }); // o fígado do quadro 0: já cheio de gordura e pingando (o mesmo item do corte da barriga)
  const ajC = ajustar(chH, LIV.larg * 1.15, { periodo: 0 });
  const choraG = grupo('figado-pingando', [ajC.g], { x: LIV.x, y: LIV.y, z: 0.4 }); choraG.visible = false;
  const figMundo = grupo('figado-mundo', [ajF.g], { x: LIV.x, y: LIV.y, z: 0 });
  // N2 e N3 partilham as coordenadas do fígado (cm): mesma escala e mesmo deslocamento do N1
  const emCoordsDoFigado = (o) => { const dentro = grupo('dentro', [o.raiz]); dentro.position.set(-ajF.c.x, -ajF.c.y, 0); const g = grupo('ajustada', [dentro]); g.scale.setScalar(ajF.k); return g; };
  const n2 = await criar(FAM, 'corte-do-figado', { modo: 'ciclo', palco: false, medidorLigado: false });
  const n3 = { gota: await criar(FAM, 'gota-e-fio', { modo: 'gota', base: false, palco: false }), fio: await criar(FAM, 'gota-e-fio', { modo: 'fio', base: false, palco: false }), plip: await criar(FAM, 'gota-e-fio', { modo: 'plip', base: false, palco: false }) };
  const n2G = emCoordsDoFigado(n2), n3G = Object.fromEntries(Object.entries(n3).map(([k, o]) => [k, emCoordsDoFigado(o)]));
  figMundo.add(n2G, ...Object.values(n3G));
  mundo.add(figMundo, choraG);
  const LENTE_MUNDO = [LIV.x + (3.2 - ajF.c.x) * ajF.k, LIV.y + (10.8 - ajF.c.y) * ajF.k]; // centro da lente do N3 no mundo

  // ---------------------------------------------------------------- aparelhos de explicação (todos centrados no fígado, na mesma largura ~1,1 m)
  const LARG_DISP = { grade: 1.1, painel: 1.02, fases: 0.95, pessoinhas: 1.0, balanca: 0.42 };
  const { BALANCA } = await import('../../ativos/corpo_balanca.js');
  const disp = {};
  const mkDisp = async (tipo, modo) => {
    const id = { grade: 'grade-de-celulas', painel: 'painel-de-ultrassom', fases: 'barra-de-fases', pessoinhas: 'grupo-de-pessoinhas', balanca: 'balanca-de-banheiro' }[tipo];
    const o = await criar(FAM, id, { modo });
    if (o.raiz) soCamadas(o, ['assunto']);
    const aj = ajustar(o, tipo === 'pessoinhas' && modo === 'dez' ? 1.3 : LARG_DISP[tipo], { periodo: 12, passo: 1 });
    const g = tipo === 'balanca' ? grupo('balanca-g', [aj.g], { x: NICO_X, y: aj.alt * aj.k / 2 }) : grupo('disp-g', [aj.g], { x: LIV.x, y: LIV.y, z: 0.5 });
    g.visible = false;
    mundo.add(g);
    disp[`${tipo}:${modo}`] = { o, g, aj };
  };
  for (const [tipo, modo] of [['grade', 'entrada'], ['grade', 'uma'], ['grade', 'sete'], ['grade', 'inflamada'], ['grade', 'volta'], ['painel', 'comparar'], ['painel', 'varredura'], ['painel', 'gordura'], ['fases', 'fases'], ['fases', 'primeira'], ['fases', 'ultima'], ['pessoinhas', 'cem'], ['pessoinhas', 'vinte'], ['pessoinhas', 'dez'], ['balanca', 'sobe'], ['balanca', 'cinco']]) await mkDisp(tipo, modo);
  // ---------------------------------------------------------------- Nico: um corpo por expressão, todos no MESMO relógio (tempo absoluto da cena)
  // A troca de expressão só muda o rosto (o corpo de cada instância faz a mesma pose no mesmo t) e se esconde numa piscada. Poses (pensando, assustado) vêm do item nico-poses.
  const nico = {};
  for (const e of ['neutro', 'feliz', 'surpreso', 'preocupado']) { const P = criarPersonagem('nico', { expressao: e }); const g = grupo('nico-' + e, [P.raiz], { x: NICO_X, y: 0, z: 0.8 }); g.visible = false; mundo.add(g); nico[e] = { P, g }; }
  for (const pose of ['pensando', 'assustado']) { const o = await criar(PERS, 'nico-poses', { pose }); soCamadas(o, ['assunto']); const g = grupo('nico-' + pose, [o.raiz], { x: NICO_X, y: 0, z: 0.8 }); g.visible = false; mundo.add(g); nico['pose:' + pose] = { o, g }; }

  // ---------------------------------------------------------------- o BARRIGUDO (Seu Bruno de lado, barriga em corte, hambúrguer, raio X) e o fígado que chora dentro dele (planos p04 a p06)
  const BAR_X = 0.0, T_BAR = -1.6; // o item vive no tempo da história: τ = t - T_BAR; a história já está andando no quadro 0 (a mordida caiu em -0,1 s e ele mastiga, o raio X varre em 0,75 s, o fígado cresce em 1,5 s e pinga a partir de 1,7 s)
  const bar = await criar(PERS, 'barrigudo', { expressao: 'feliz', modo: 'segura' });
  const { ANC: ANC_B, TEMPOS: TEMPOS_B, CAVIDADE: CAVIDADE_B } = await import('../../ativos/personagens_barrigudo.js');
  const chora = await criar(FAM, 'figado-que-chora', { lagrimas: 5, gInicio: 0.85 });
  const kBar = ajF.k * (ANC_B.figadoLarg / LIV.larg); // o fígado do corte tem a largura de ANC_B.figadoLarg (m)
  const dentroChora = grupo('dentro', [chora.raiz]); dentroChora.position.set(-ajF.c.x, -ajF.c.y, 0);
  const chG = grupo('figado-no-corte', [dentroChora], { x: ANC_B.figado[0], y: ANC_B.figado[1], z: 0.6 }); chG.scale.setScalar(kBar);
  const barG = grupo('barrigudo-g', [bar.raiz, chG], { x: BAR_X, y: 0, z: 0.3 }); barG.visible = false; mundo.add(barG);

  // ---------------------------------------------------------------- as PESSOAS gordas de frente (elenco: Seu Bruno, Bia, Vô Zé), cada uma com a janela de raio X e o fígado DENTRO dela
  // Uma instância por (quem, pose, expressão): a pose e o rosto são fixos na instância, o corpo entra do repouso no relógio da corrida em que ela aparece. O fígado (figado-estados) fica na âncora da janela.
  const { ANC: ANC_F, JANELA: JANELA_F } = await import('../../ativos/personagens_barrigudo_frente.js');
  const PES_X = LIV.x;
  const NOMES_PES = { 'seu-bruno': 'Seu Bruno', bia: 'Bia', 'vo-ze': 'Vô Zé' };
  const pesChave = (e) => `${e.quem}|${e.pose}|${e.expr}`;
  const pessoasDe = (c) => (!c.pessoa ? [] : Array.isArray(c.pessoa[0]) ? c.pessoa.map(([quem, pose, expr], i, arr) => ({ quem, pose, expr, dx: (i - (arr.length - 1) / 2) * 0.95, esc: 0.78 })) : [{ quem: c.pessoa[0], pose: c.pessoa[1], expr: c.pessoa[2], dx: 0, esc: 1 }]);
  const pes = {};
  for (const cq of Object.values(P)) for (const e of pessoasDe(cq)) {
    const k = pesChave(e); if (pes[k]) continue;
    const o = await criar(PERS, 'barrigudo-de-frente', { quem: e.quem, pose: e.pose, expressao: e.expr });
    const lf = await criar(FAM, 'figado-estados', { estado: 'saudavel', palco: false });
    const ajL = ajustar(lf, ANC_F.figadoLarg, { periodo: 4 });
    ajL.g.position.set(ANC_F.figado[0], ANC_F.figado[1], 0.352);
    const g = grupo('pessoa-' + k, [o.raiz, ajL.g], { x: PES_X, y: 0, z: 0.8 }); g.visible = false; mundo.add(g);
    pes[k] = { o, lf, ajL, g, quem: e.quem, chave: k, pr: 0, esc: e.esc };
  }

  // ---------------------------------------------------------------- Seu Bruno DE LADO em cima da balança (p30, p31): a barriga encolhe (modo `parado` do item `barrigudo`, sem hambúrguer nem raio X); duas expressões no mesmo relógio, trocadas no corte p30 -> p31
  const ENC_LADO = { k: 0.15, t0: planos.length ? planos.find((q) => q.id === 'p28').inicio - planos.find((q) => q.id === 'p26').inicio + 0.2 : 2.0, t1: 0 }; ENC_LADO.t1 = ENC_LADO.t0 + 1.2; // o relógio é o da corrida (começa em p30)
  const LADO_X = NICO_X - 0.1, ladoPes = {};
  for (const expr of ['neutro', 'feliz']) {
    const o = await criar(PERS, 'barrigudo', { quem: 'seu-bruno', modo: 'parado', expressao: expr, encolhe: ENC_LADO });
    const g = grupo('lado-' + expr, [o.raiz], { x: LADO_X, y: 0, z: 0.8 }); g.visible = false; mundo.add(g);
    ladoPes[expr] = { o, g };
  }

  // ---------------------------------------------------------------- "?" (p07, p08) e placas de texto
  const textoMesh = (txt0, tam, cor, corSombra) => {
    // a fonte do three não tem acentos nem o sinal de menos: o sinal vira hífen e cada Í vira I com um acento agudo desenhado por cima
    const txt = txt0.replace(/−/g, '-').replace(/–/g, '-').replace(/Í/g, 'I');
    const shapes = fonte.generateShapes(txt, tam);
    const acentos = [];
    for (let k = 0; k < txt0.length; k++) if (txt0[k] === 'Í') { const pre = fonte.generateShapes(txt0.slice(0, k).replace(/−|–/g, '-').replace(/Í/g, 'I'), tam), gb = new THREE.ShapeGeometry(pre); gb.computeBoundingBox(); const x0 = pre.length ? gb.boundingBox.max.x : 0; const gi = new THREE.ShapeGeometry(fonte.generateShapes('I', tam)); gi.computeBoundingBox(); const wi = gi.boundingBox.max.x - gi.boundingBox.min.x; acentos.push([x0 + (pre.length ? tam * 0.06 : 0) + gi.boundingBox.min.x + wi / 2, wi]); }
    const geo = new THREE.ShapeGeometry(shapes);
    for (const [ax, wi] of acentos) { const y0 = tam * 0.80, hh = tam * 0.27, ww = wi * 2.0; const sh = new THREE.Shape(); sh.moveTo(ax - ww * 0.3, y0); sh.lineTo(ax + ww * 0.05, y0 + hh); sh.lineTo(ax + ww * 0.55, y0 + hh); sh.lineTo(ax + ww * 0.1, y0); sh.closePath(); const ga = new THREE.ShapeGeometry(sh); geo.copy(mergeGeometries([geo, ga])); }
    geo.computeBoundingBox();
    const bb = geo.boundingBox, w0 = bb.max.x - bb.min.x, h0 = bb.max.y - bb.min.y;
    geo.translate(-(bb.min.x + w0 / 2), -(bb.min.y + h0 / 2), 0);
    const f = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: new THREE.Color(cor), side: THREE.DoubleSide }));
    const s = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: new THREE.Color(corSombra), side: THREE.DoubleSide })); s.position.set(0.05 * tam, -0.07 * tam, -0.01);
    return { g: grupo('texto', [s, f]), larg: w0, alt: h0 };
  };
  const interr = textoMesh('?', 0.5, COR.branco.base, COR.anil.sombra);
  const interrG = grupo('interrogacao', [interr.g], { x: LIV.x + 0.1, y: LIV.y + 0.55, z: 1.2 }); interrG.visible = false; mundo.add(interrG);
  const placaCache = new Map();
  const placa = (txt) => { // placa escura com texto claro, em coordenadas da interface (altura do quadro = 10)
    if (placaCache.has(txt)) return placaCache.get(txt);
    const tam = 0.42, t = textoMesh(txt, tam, COR.branco.base, COR.anil.sombra);
    const k = Math.min(1, (0.74 * ALT0 * ASP - 0.7) / t.larg); // a placa cabe em 74% da largura da tela, com a folga do fundo
    const fundoP = retangulo(t.larg + 0.7 / k, t.alt + 0.55 / k, COR.grafite.base, { raio: 0.28 / k, op: 0.92, grad: 'liso', z: -0.02 });
    const g = grupo('placa', [fundoP, t.g], { z: 5 }); g.scale.setScalar(k); g.visible = false; topo.add(g);
    const r = { g, k0: k, larg: (t.larg + 0.7 / k) * k, alt: (t.alt + 0.55 / k) * k }; placaCache.set(txt, r); return r;
  };
  // ---------------------------------------------------------------- A ESCADA DE CINCO DEGRAUS (p08): cinco lajes subindo da esquerda para a direita, cada uma na cor do cenário do seu degrau, o fígado do degrau em cima e o número na frente
  // Entra em sequência com a fala ("Vem comigo: o fígado piora numa escada de cinco degraus"): as lajes sobem, os fígados entram, os números acendem em "cinco degraus"
  const ESC_ESTADOS = [E.s, E.g, E.i, E.c, E.k];
  const escG = grupo('escada', [], { x: ESC.x, y: ESC.cy, z: 0.5 }); escG.visible = false; mundo.add(escG);
  const escLaje = [], escFig = [], escNum = [];
  for (let i = 0; i < 5; i++) {
    const cxl = (i - 2) * ESC.passo, topoY = ESC.y0 + i * ESC.subida - ESC.cy, cor = LAJE_DEGRAU[i];
    const laje = grupo('laje', [retangulo(ESC.larg, ESC.alto, cor, { ancora: [0.5, 0], raio: 0.08, grad: 'v', forca: 0.5 }), retangulo(ESC.larg * 0.9, 0.07, tons(cor).luz, { ancora: [0.5, 1], y: ESC.alto - 0.04, z: 0.01, raio: 0.03, grad: 'liso' })], { x: cxl, y: topoY - ESC.alto });
    const fi = await criar(FAM, 'figado-estados', { estado: 'saudavel', palco: false });
    const aj = ajustar(fi, ESC.fig, { periodo: 4 });
    const fg = grupo('laje-figado', [aj.g], { x: cxl, y: topoY + 0.04 + (aj.alt * aj.k) / 2, z: 0.2 });
    const nt = textoMesh(String(i + 1), 0.34, COR.branco.base, tons(cor).sombra);
    const ng = grupo('laje-numero', [nt.g], { x: cxl, y: topoY - 0.30, z: 0.3 });
    escG.add(laje, fg, ng); escLaje.push(laje); escFig.push({ fi, fg }); escNum.push(ng);
  }

  // ---------------------------------------------------------------- MEDIDOR DE NÍVEL (interface, colada na tela, no alto)
  // O estado é o PRÓPRIO fígado, grande, mudando de aspecto a cada nível (1 saudável, 2 gordura, 3 inflamado, 4 cicatriz, 5 cirrótico), com o selo NÍVEL n e cinco pontos de
  // progresso. Aparece nos planos em que o herói NÃO é o fígado (aparelho, balança, contador); onde o herói é o fígado, ele mesmo mostra o estágio e só o selo fica no alto.
  const huds = new Map(); // (a escada de barras `escada-de-niveis` continua no kit, mas não entra mais neste vídeo)
  const hudChave = (s0) => s0.join(':');
  const NIVEIS = [E.s, E.g, E.i, E.c, E.k];
  const estadoDeNivel = (x) => { const i = Math.min(3, Math.max(0, Math.floor(x - 1))), u = lim(x - 1 - i); return MIX(NIVEIS[i], NIVEIS[i + 1], ease.suave(u)); };
  const mFig = await criar(FAM, 'figado-estados', { estado: 'saudavel', palco: false });
  const ajM = ajustar(mFig, MED.larg * ALT0 * ASP, { periodo: 4 });
  const medFigG = grupo('medidor-figado', [ajM.g], { x: 0, y: (0.5 - MED.vFig) * ALT0, z: 3 });
  const chipG = grupo('medidor-selo', [retangulo(3.35, 0.5, COR.grafite.base, { raio: 0.25, op: 0.92, grad: 'liso', z: -0.02 })], { x: 0, y: (0.5 - MED.vChip) * ALT0, z: 4 });
  const chipTextos = [1, 2, 3, 4, 5].map((n) => { const t = textoMesh(`DEGRAU ${n}`, 0.27, COR.branco.base, COR.anil.sombra); t.g.position.set(0.72, 0, 0.01); t.g.visible = false; chipG.add(t.g); return t; });
  const chipPontos = [0, 1, 2, 3, 4].map((i) => { const pt = circulo(0.075, COR.branco, { x: -1.42 + i * 0.22, y: 0, z: 0.01, proprio: true }); chipG.add(pt); return pt; });
  const medG = grupo('medidor', [medFigG, chipG]); medG.visible = false; topo.add(medG);
  const poeUi = (obj, op) => obj.traverse((o) => { if (o.material) { if (o.userData.op0 === undefined) o.userData.op0 = o.material.opacity; o.material.transparent = true; o.material.opacity = o.userData.op0 * op; } });

  // ---------------------------------------------------------------- raiz da cena
  const raiz = grupo('gordura-figado', [mundo, topo]);
  const D = planos.length ? planos[planos.length - 1].fim : 57.6;
  const planoEm = (t) => { let i = 0; for (let k = 0; k < planos.length; k++) if (t >= planos[k].inicio - 1e-9) i = k; return planos[i]; };
  const ancora = (nome, plano) => {
    if (nome === 'rosto') return ROSTO;
    if (nome === 'balanca') return [NICO_X, 0.55];
    if (nome === 'gota') return LENTE_MUNDO;
    if (nome === 'esc') return [ESC.x, ESC.cy];
    if (nome === 'bal') return [LADO_X + 0.15, 0.92];
    if (nome === 'janela') return [PES_X + ANC_F.janela[0], ANC_F.janela[1]];
    if (nome === 'bar_barriga') return [BAR_X + ANC_B.barriga[0], ANC_B.barriga[1]];
    if (nome === 'bar_boca') return [BAR_X + ANC_B.boca[0], ANC_B.boca[1]];
    if (nome === 'bar_figado') return [BAR_X + ANC_B.figado[0], ANC_B.figado[1]];
    return [LIV.x, LIV.y]; // fig, disp
  };

  // ---------------------------------------------------------------- câmera: ondas de Bézier, a câmera nunca para (o método do estúdio do espaço: `camera_onda`)
  // Cada plano tem uma COMPOSIÇÃO (âncora, u, v, altura do quadro): o estado da câmera é (cx, cy, ln da altura), e o foco fica preso em (u, v) enquanto a altura anda.
  //   repouso: o plano parado anda 8% em ln da altura (aproxima ou afasta, no sentido da viagem vizinha maior), com o foco no mesmo ponto da tela; planos seguidos de mesma composição dividem um repouso só;
  //   viagem: de um plano ao outro, centrada na emenda, com 0,3 a 0,8 s conforme o tamanho do movimento; a viagem é uma Bézier com influência como no editor de gráfico de
  //   velocidade do After Effects (0,86 onde a ponta é de repouso: pico agudo e cauda longa; 0,3 onde a velocidade vem do vizinho) e a velocidade das pontas é a média
  //   harmônica das dos trechos vizinhos, só na medida em que o sentido é o mesmo (numa inversão a câmera para suave). O último trecho leva ao estado inicial do p01: o laço fecha.
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const bez = (x1, y1, x2, y2) => (u) => {
    u = clamp(u); if (u <= 0) return 0; if (u >= 1) return 1;
    let lo = 0, hi = 1, sb = u;
    for (let i = 0; i < 32; i++) { const x = 3 * (1 - sb) * (1 - sb) * sb * x1 + 3 * (1 - sb) * sb * sb * x2 + sb * sb * sb; if (Math.abs(x - u) < 1e-7) break; if (x < u) lo = sb; else hi = sb; sb = (lo + hi) / 2; }
    return 3 * (1 - sb) * (1 - sb) * sb * y1 + 3 * (1 - sb) * sb * sb * y2 + sb * sb * sb;
  };
  const estadoCam = (ax, ay, u, v, alt) => ({ cx: ax - (u - 0.5) * alt * ASP, cy: ay + (v - 0.5) * alt, la: Math.log(alt) });
  const tamMov = (S, T) => Math.abs(T.la - S.la) + Math.hypot(T.cx - S.cx, T.cy - S.cy) / Math.exp((S.la + T.la) / 2);
  const dirMov = (S, T) => { const h = Math.exp((S.la + T.la) / 2), w = [(T.cx - S.cx) / h, (T.cy - S.cy) / h, T.la - S.la], n = Math.hypot(...w) || 1; return w.map((x) => x / n); };
  // planos seguidos com a MESMA composição (p01 a p03, p10 a p12, p19 a p21...) são um repouso só: um repouso por plano faria a câmera aproximar e voltar a cada emenda
  const comp = (pl) => { const c = P[pl.id]; return `${c.foco.join(':')}:${c.alt}`; };
  const grupos = [];
  planos.forEach((pl) => { const g = grupos[grupos.length - 1]; if (g && comp(g.pls[0]) === comp(pl)) g.pls.push(pl); else grupos.push({ pls: [pl] }); });
  const laDe = (g) => Math.log(P[g.pls[0].id].alt);
  grupos.forEach((g, j) => { // o sentido do repouso continua o movimento da viagem vizinha maior (se a altura muda): sem inversão, a câmera não para na emenda
    const pre = j > 0 ? laDe(g) - laDe(grupos[j - 1]) : 0, pos = j < grupos.length - 1 ? laDe(grupos[j + 1]) - laDe(g) : laDe(grupos[0]) - laDe(g);
    const m = Math.abs(pre) >= Math.abs(pos) ? pre : pos;
    g.d = Math.abs(m) < 0.02 ? (j % 2 ? -1 : 1) : (m > 0 ? -1 : 1); // d = +1: aproxima (a altura diminui); -1: afasta
  });
  // montarCamera(amp): as chaves, as durações das viagens e os trechos (repouso e viagem); `amp(i)` é a amplitude do repouso do grupo i (em ln da altura, para cada lado).
  // A amplitude é decidida em DUAS passadas: o repouso só existe entre duas viagens, e uma amplitude fixa numa janela curta (p03 e p36: 0,05 a 0,1 s) virava um tranco de 1 a 2 alturas por segundo,
  // enquanto numa janela longa (p05 a p07, 6 s) a câmera quase parava; agora cada repouso anda a V_REPOUSO alturas de quadro por segundo (constante), qualquer que seja a janela.
  const DUR_FECHA = 0.8, V_REPOUSO = 0.05;
  const montarCamera = (amp) => {
    const chaves = grupos.map((g, i) => {
      const pl = g.pls[0], c = P[pl.id], [nome, u0, v] = c.foco, [ax, ay] = ancora(nome);
      const u = u0 + (dbg.negativo && g.pls.some((x) => x.id === 'p05') ? 0.09 : 0); // teste negativo: o foco do p05 sai do alvo
      return { g, pl, A: estadoCam(ax, ay, u, v, c.alt * Math.exp(g.d * amp(i))), B: estadoCam(ax, ay, u, v, c.alt * Math.exp(-g.d * amp(i))) };
    });
    const durV = chaves.map((k, i) => (i === 0 ? 0 : clamp(0.4 + 0.6 * tamMov(chaves[i - 1].B, k.A), 0.4, 1.1)));
    const trechos = [];
    chaves.forEach((k, i) => {
      const prox = chaves[i + 1];
      const arr = i === 0 ? 0 : k.g.pls[0].inicio + durV[i] / 2;
      const dep = i === chaves.length - 1 ? D - DUR_FECHA : prox.g.pls[0].inicio - durV[i + 1] / 2;
      trechos.push({ tipo: 'repouso', i, t0: arr, t1: Math.max(dep, arr + 0.05), S: k.A, T: k.B });
      if (i < chaves.length - 1) trechos.push({ tipo: 'viagem', i: i + 1, t0: Math.max(dep, arr + 0.05), t1: prox.g.pls[0].inicio + durV[i + 1] / 2, S: k.B, T: prox.A });
      else trechos.push({ tipo: 'viagem', i: 0, t0: Math.max(dep, arr + 0.05), t1: D, S: k.B, T: chaves[0].A });
    });
    trechos.forEach((g) => { g.d = g.t1 - g.t0; g.M = tamMov(g.S, g.T); g.v = g.M / g.d; g.mexe = g.M >= 0.01; g.dir = dirMov(g.S, g.T); });
    return { chaves, durV, trechos };
  };
  let { chaves, durV, trechos } = montarCamera(() => 0.002);
  { const amps = chaves.map((_, i) => { const r = trechos.find((x) => x.tipo === 'repouso' && x.i === i); return clamp((V_REPOUSO * (r ? r.t1 - r.t0 : 1)) / 2, 0.003, 0.09); }); ({ chaves, durV, trechos } = montarCamera((i) => amps[i])); }
  // repouso: velocidade constante (o plano nunca fica parado); viagem: Bézier que sai e chega JÁ na velocidade do repouso vizinho (só na medida em que o sentido é o mesmo)
  const cos3 = (x, y) => x.dir[0] * y.dir[0] + x.dir[1] * y.dir[1] + x.dir[2] * y.dir[2];
  trechos.forEach((g, j) => {
    if (g.tipo === 'repouso') { g.onda = (u) => clamp(u); return; }
    const q = trechos[(j - 1 + trechos.length) % trechos.length], nx = trechos[(j + 1) % trechos.length];
    let s0 = g.mexe && q.mexe ? (q.v * g.d / g.M) * clamp(0.5 + 0.5 * cos3(q, g)) : 0, s1 = g.mexe && nx.mexe ? (nx.v * g.d / g.M) * clamp(0.5 + 0.5 * cos3(g, nx)) : 0;
    s0 = clamp(s0, 0, 2.6); s1 = clamp(s1, 0, 2.6);
    const i0 = s0 < 0.15 ? 0.86 : 0.3, i1 = s1 < 0.15 ? 0.86 : 0.3; // influência alta onde a ponta é quase parada: pico agudo e cauda longa
    g.onda = bez(i0, clamp(s0 * i0, 0, 1), 1 - i1, clamp(1 - s1 * i1, 0, 1));
  });
  const camera = (t) => {
    t = ((t % D) + D) % D;
    const g = trechos.find((x) => t >= x.t0 && t < x.t1) || trechos[trechos.length - 1], e = g.onda((t - g.t0) / g.d);
    const la = MESMO(g.S.la, g.T.la, e);
    return { plano: planoEm(t), alt: Math.exp(la), cx: MESMO(g.S.cx, g.T.cx, e), cy: MESMO(g.S.cy, g.T.cy, e), viagem: g.tipo === 'viagem' };
  };

  // ---------------------------------------------------------------- tempo contínuo, entrada e saída das peças, atuação do Nico
  // O relógio de uma peça NÃO é o do plano: é o tempo desde que ela entrou em cena (a primeira emenda de uma sequência de planos que a mostram). Assim, planos seguidos com a mesma
  // peça não a reiniciam. Toda troca de peça é animada: a peça sai por pop (0,16 s) e a seguinte entra por pop com passada (0,30 s), em sequência na mesma zona (nunca duas ao mesmo tempo);
  // a troca de MODO da mesma peça (escada, aparelho, lente) se esconde num aperto de escala; a troca de expressão do Nico se esconde numa piscada.
  const ENT = 0.30, SAI = 0.16, H_SUAVE = 0.30;
  const indicePlano = (t) => { let i = 0; for (let k = 0; k < planos.length; k++) if (t >= planos[k].inicio - 1e-9) i = k; return i; };
  const runsDe = (pred) => { // sequências de planos seguidos em que a peça aparece
    const r = []; let cur = null;
    planos.forEach((pl) => { if (pred(P[pl.id])) { if (cur) { cur.b = pl.fim; cur.pls.push(pl); } else { cur = { a: pl.inicio, b: pl.fim, pls: [pl] }; r.push(cur); } } else cur = null; });
    return r;
  };
  const runEm = (runs, t) => runs.find((x) => t >= x.a - 1e-9 && t < x.b + 1e-9);
  const presDe = (runs, t, atraso = 0) => { // 0 a ~1,1: pop de entrada com passada, pop de saída; no começo e no fim do vídeo a peça já está lá (o laço)
    const r = runEm(runs, t); if (!r) return 0;
    const bEf = r.b > D - 1e-6 ? D - DUR_FECHA : r.b; // no fim do vídeo tudo sai por pop ANTES da viagem de fechamento; o fígado do quadro 0 entra no fim dela
    const ent = r.a < 1e-6 ? 1 : ease.voltaOut(lim((t - r.a - atraso) / ENT)), sai = ease.suave(lim((bEf - t) / SAI));
    return ent * sai;
  };
  const trocasDe = (runs, chave) => runs.flatMap((r) => r.pls.filter((pl, i) => i > 0 && chave(P[pl.id]) !== chave(P[r.pls[i - 1].id])).map((pl) => pl.inicio)); // emendas em que o modo muda
  const aperto = (t, trocas) => { // a troca de modo acontece com a peça apertada (0,55): aperta em 0,12 s e volta com passada em 0,28 s
    let k = 1;
    for (const s of trocas) { if (t >= s - 0.12 && t < s) k = 1 - 0.45 * ease.suave((t - (s - 0.12)) / 0.12); else if (t >= s && t < s + 0.28) k = 0.55 + 0.45 * ease.voltaOut((t - s) / 0.28); }
    return k;
  };
  const suav = (t, f) => { // valor por plano, suavizado através da emenda (meia janela H_SUAVE de cada lado): o parâmetro não salta
    const i = indicePlano(t), pl = planos[i], v = f(pl), prev = planos[i - 1], next = planos[i + 1];
    if (v == null) return v;
    if (prev && t - pl.inicio < H_SUAVE) { const p = f(prev); if (p != null) return MESMO(p, v, ease.suave(0.5 + (t - pl.inicio) / (2 * H_SUAVE))); }
    if (next && pl.fim - t < H_SUAVE) { const q = f(next); if (q != null) return MESMO(v, q, ease.suave(0.5 - (pl.fim - t) / (2 * H_SUAVE))); }
    return v;
  };
  // cenário do ato: fundo em degradê e pesos dos halos; mistura na emenda (0,3 s de cada lado) e, no fecho do laço, volta ao violeta do gancho
  const mixHalo = (a, b, k) => { const o = {}; for (const c of new Set([...Object.keys(a), ...Object.keys(b)])) o[c] = MESMO(a[c] || 0, b[c] || 0, k); return o; };
  const ambienteDe = (c) => ({ cima: FUNDO_ATO[c.ato][0], baixo: FUNDO_ATO[c.ato][1], halo: c.halo || HALO_ATO[c.ato] }); // `halo` no plano troca só o halo (o grupo de pessoinhas do estudo precisa de fundo escuro: o halo laranja o clareava)
  const mixAmb = (a, b, k) => ({ cima: mistura(a.cima, b.cima, k), baixo: mistura(a.baixo, b.baixo, k), halo: mixHalo(a.halo, b.halo, k) });
  const ambienteEm = (t) => {
    const i = indicePlano(t), pl = planos[i], prev = planos[i - 1], next = planos[i + 1];
    const difere = (a, b) => a.ato !== b.ato || a.halo !== b.halo;
    let am = ambienteDe(P[pl.id]);
    if (prev && difere(P[prev.id], P[pl.id]) && t - pl.inicio < H_SUAVE) am = mixAmb(ambienteDe(P[prev.id]), am, ease.suave(0.5 + (t - pl.inicio) / (2 * H_SUAVE)));
    else if (next && difere(P[next.id], P[pl.id]) && pl.fim - t < H_SUAVE) am = mixAmb(am, ambienteDe(P[next.id]), ease.suave(0.5 - (pl.fim - t) / (2 * H_SUAVE)));
    if (t >= D - DUR_FECHA) am = mixAmb(am, ambienteDe({ ato: 'gancho' }), ease.suave(lim((t - (D - DUR_FECHA)) / DUR_FECHA)));
    return am;
  };
  const chaveDisp = (c) => (c.disp ? `${c.disp[0]}:${c.disp[1]}` : null);
  const hudCh = (c) => (c.hud ? hudChave(c.hud) : null);
  const RUN = { chora: runsDe((c) => !!c.chora), n2: runsDe((c) => !!c.n2), fig: runsDe((c) => !!c.fig), n3: runsDe((c) => !!c.n3), interr: runsDe((c) => !!c.interr), hud: runsDe((c) => !!c.hud), nico: runsDe((c) => !!c.nico), bar: runsDe((c) => !!c.bar), esc: runsDe((c) => !!c.esc) };
  const RUN_LADO = runsDe((c0) => !!c0.lado);
  const RUN_PES = {}; for (const k of Object.keys(pes)) RUN_PES[k] = runsDe((c0) => pessoasDe(c0).some((e) => pesChave(e) === k));
  const RUN_TIPO = {}, RUN_CHAVE = {}, TROCA_DISP = {};
  for (const tipo of new Set(Object.keys(disp).map((k) => k.split(':')[0]))) { RUN_TIPO[tipo] = runsDe((c) => !!c.disp && c.disp[0] === tipo); TROCA_DISP[tipo] = trocasDe(RUN_TIPO[tipo], chaveDisp); }
  for (const k of Object.keys(disp)) RUN_CHAVE[k] = runsDe((c) => chaveDisp(c) === k);
  TROCA_DISP.balanca = []; // o Nico está em cima da balança: ela não aperta
  const RUN_HUDK = {}; for (const k of huds.keys()) RUN_HUDK[k] = runsDe((c) => hudCh(c) === k); // o relógio de cada modo da escada começa quando o modo entra (o laço dela não pode estar em outra fase)
  const TROCA = { n3: trocasDe(RUN.n3, (c) => c.n3), hud: trocasDe(RUN.hud, hudCh) };
  // ciclo do corte (N2): UM relógio contínuo de p01 a p03 (o pedaço sobe, sai e o contorno se enche sem pular): pontos [t da cena, t do ciclo do corte]
  const ancN2 = [[0, 0], [1.0, 1.0], [planos[1].fim, 4.3], [planos[2].fim, 9.0]];
  const cicloN2 = (t) => { for (let i = 1; i < ancN2.length; i++) if (t <= ancN2[i][0]) { const [t0, c0] = ancN2[i - 1], [t1, c1] = ancN2[i]; return c0 + (c1 - c0) * lim((t - t0) / (t1 - t0)); } return ancN2[ancN2.length - 1][1]; };

  // ---- atuação do Nico: repouso vivo (balanço e respiração maiores que os do laço do elenco) + UMA reação por plano, em tempo absoluto, com mola
  const ATOS = {
    neutro: { torso: 1, cabeca: 2 },
    surpreso: { torso: -7, cabeca: -6, bE: [-20, 10, 0], bD: [20, 10, 0] },
    surpresoLeve: { torso: -5, cabeca: -4, bE: [-10, 8, 0], bD: [12, 8, 0] }, // com a lente no plano, o Nico fica no canto: braços menos abertos
    feliz: { torso: 3, cabeca: 5, bE: [-14, 14, 0], bD: [18, 22, 0] },
    preocupado: { torso: 7, cabeca: 10, bE: [-4, 22, 0], bD: [4, 22, 0] },
  };
  RUN.nico.forEach((r) => { r.segs = r.pls.filter((pl) => !P[pl.id].nico.startsWith('pose:')).map((pl, i, arr) => ({ t0: pl.inicio + 0.1, t1: i < arr.length - 1 ? arr[i + 1].inicio + 0.1 : pl.fim + 0.5, spec: ATOS[P[pl.id].ato || P[pl.id].nico] || ATOS.neutro })); });
  const estadoNico = (Pn, segs) => (tt) => {
    const rep = repouso(Pn, tt, { sway: 1.7, bob: 0.007 });
    const Rn = resolverComBase(Pn, rep); let Rr = Rn;
    for (const s of segs) { if (tt < s.t0 - 0.02) continue; Rr = misturar(Rr, resolverComBase(Pn, { ...rep, ...s.spec, peE: undefined, peD: undefined, pE: undefined, pD: undefined }), pesosJanela(tt, s.t0, s.t1)); }
    Rr.pE = Rn.pE; Rr.pD = Rn.pD;
    return Rr;
  };
  // piscadas: periódicas (a cada ~3 s) e uma em cada troca de expressão (a troca de instância acontece com os olhos fechados)
  const piscadas = []; for (let b = 0.8; b < D; b += 3.0 + 0.4 * Math.sin(b * 2.3)) piscadas.push(b);
  RUN.nico.forEach((r) => r.pls.forEach((pl, i) => { if (i > 0 && P[pl.id].nico !== P[r.pls[i - 1].id].nico) piscadas.push(pl.inicio); }));
  const piscar = (t) => { let m = 0; for (const b of piscadas) { const u = Math.abs(t - b) / 0.09; if (u < 1) m = Math.max(m, 0.5 * (1 + Math.cos(Math.PI * u))); } return m; };
  const olhosEm = (Pn, p) => Pn.J.olhos.forEach((o) => { o.aberto.visible = p < 0.4; o.fechado.visible = p >= 0.4; o.aberto.scale.y = p < 0.4 ? 1 - p * 0.9 : 1; });

  // ---- contadores de tempo (no lugar do calendário que vira): o tempo é um NÚMERO que sobe, com a unidade escrita
  const planoDe = (id) => planos.find((p) => p.id === id);
  const grandeCache = new Map();
  const numeroGrande = (num, rotulo) => {
    const ch = `${num}|${rotulo}`; if (grandeCache.has(ch)) return grandeCache.get(ch);
    const d = textoMesh(num, 1.3, COR.branco.base, COR.anil.sombra), l = textoMesh(rotulo, 0.44, COR.branco.base, COR.anil.sombra);
    d.g.position.set(0, 0.45, 0.01); l.g.position.set(0, -0.95, 0.01);
    const g = grupo('numero-grande', [retangulo(3.5, 3.1, COR.grafite.base, { raio: 0.5, op: 0.92, grad: 'liso', z: -0.02 }), d.g, l.g], { z: 5 });
    g.visible = false; topo.add(g); grandeCache.set(ch, g); return g;
  };
  const contador = (t) => { // devolve { grande, txt, rot, k } ou null
    const p3 = planoDe('p03'), u0 = p3.inicio - 0.25, u1 = p3.inicio + 0.55; // (desligado: o contador de semanas saiu com o gancho antigo)
    if (false && t >= u0 && t < p3.inicio + 0.6) { // (o contador de semanas saiu com o gancho antigo) // 1 a 6 semanas em 0,8 s, com a unidade escrita; fecha em "6 SEMANAS"
      const x = lim((t - u0) / (u1 - u0)), n = Math.min(6, 1 + Math.floor(x * 6)), ini = u0 + ((n - 1) / 6) * (u1 - u0);
      return { grande: false, txt: n < 6 ? `SEMANA ${n}` : '6 SEMANAS', k: ease.voltaOut(lim((t - u0) / 0.25)) * (1 + 0.12 * Math.max(0, 1 - (t - ini) / 0.10)) };
    }
    const p25 = planoDe('p23'), a0 = p25.inicio + 0.12, a1 = a0 + 1.0; // o contador de anos é o p23
    if (t >= p25.inicio && t < p25.fim) { // 1 a 20 anos em 1 s, centrado no quadro; fecha em "20+"
      const x = lim((t - a0) / (a1 - a0)), n = Math.min(20, 1 + Math.floor(x * 20)), ini = a0 + ((n - 1) / 20) * (a1 - a0);
      return { grande: true, txt: n < 20 ? String(n) : '20+', rot: 'ANOS', k: ease.voltaOut(lim((t - p25.inicio) / 0.3)) * (1 + 0.10 * Math.max(0, 1 - (t - ini) / 0.08)) * (t > p25.fim - 0.2 ? ease.suave((p25.fim - t) / 0.2) : 1) };
    }
    return null;
  };
  for (let n = 1; n <= 6; n++) placa(n < 6 ? `SEMANA ${n}` : '6 SEMANAS');
  for (let n = 1; n <= 20; n++) numeroGrande(n < 20 ? String(n) : '20+', 'ANOS');

  const objetosDaCena = () => ({ 'fígado': [ajF.g, n2G, ajC.g], lente: Object.values(n3G), Nico: Object.values(nico).map((n) => n.g), ...Object.fromEntries([...new Set(Object.keys(disp).map((k) => k.split(':')[0]))].map((tp) => ['aparelho:' + tp, Object.entries(disp).filter(([k]) => k.startsWith(tp + ':')).map(([, d]) => d.g)])), 'interrogação': [interrG], escada: [escG], selo: [chipG], medidor: [medFigG], barrigudo: [barG], ...Object.fromEntries(Object.entries(NOMES_PES).map(([q, nome]) => [nome, [...Object.values(pes).filter((p) => p.quem === q).map((p) => p.g), ...(q === 'seu-bruno' ? Object.values(ladoPes).map((l) => l.g) : [])]])), placa: [...placaCache.values()].map((q) => q.g), contador: [...grandeCache.values()] });
  globalThis.__objetosDaCena = () => Object.fromEntries(Object.entries(objetosDaCena()).map(([k, gs]) => [k, gs.some((g) => g.visible)]));

  // nível do medidor (1 a 5, com fração) a cada instante: vem da especificação `hud` do plano; entre planos o nível anda suavizado pela emenda (o fígado do medidor muda de aspecto)
  const nivelBruto = (c0, t, pl0) => {
    const h = c0.hud; if (!h) return null;
    const f0 = lim((t - pl0.inicio) / (pl0.fim - pl0.inicio));
    if (h[0] === 'ate') return h[1];
    if (h[0] === 'descida') return MESMO(h[1], h[2], ease.inOut(f0)); // reverso: o nível desce
    if (h[0] === 'laco') return 1 + 4 * (0.5 - 0.5 * Math.cos((2 * Math.PI * (t - pl0.inicio)) / 1.8)); // 1 a 5 em ciclo (o fim do vídeo)
    if (h[0] === 'piscando') return 1;
    return null; // 'apagada': sem medidor ainda
  };
  const nivelEm = (t) => {
    const i = indicePlano(t), pl0 = planos[i], v0 = nivelBruto(P[pl0.id], t, pl0);
    if (v0 == null) return null;
    const prev = planos[i - 1], next = planos[i + 1];
    if (prev && t - pl0.inicio < H_SUAVE) { const q = nivelBruto(P[prev.id], t, prev); if (q != null) return MESMO(q, v0, ease.suave(0.5 + (t - pl0.inicio) / (2 * H_SUAVE))); }
    if (next && pl0.fim - t < H_SUAVE) { const q = nivelBruto(P[next.id], t, next); if (q != null) return MESMO(v0, q, ease.suave(0.5 - (pl0.fim - t) / (2 * H_SUAVE))); }
    return v0;
  };
  RUN.chip = runsDe((c0) => !!c0.hud && c0.hud[0] !== 'apagada');
  RUN.med = runsDe((c0) => !!c0.hud && c0.hud[0] !== 'apagada' && !c0.fig && !c0.n2 && !c0.pessoa && !c0.lado);

  // ---------------------------------------------------------------- o instante t
  let ultima = null, ultimaPres = {};
  const animar = (t) => {
    const cam = camera(t), pl = cam.plano, c = P[pl.id], tl = t - pl.inicio, dur = pl.fim - pl.inicio, f = lim(tl / dur);
    ultima = cam;
    const zoom = ALT0 / cam.alt;
    mundo.scale.setScalar(zoom);
    mundo.position.set(-cam.cx * zoom, -cam.cy * zoom, 0);
    const fecha = t >= D - DUR_FECHA, pr = { n2: c.n2 ? presDe(RUN.n2, t) : 0, chora: c.chora ? presDe(RUN.chora, t) : 0, fig: c.fig ? presDe(RUN.fig, t) : 0, n3: c.n3 ? presDe(RUN.n3, t) * aperto(t, TROCA.n3) : 0, disp: 0, bar: c.bar ? presDe(RUN.bar, t) : (fecha ? ease.voltaOut(lim((t - (D - DUR_FECHA)) / ENT)) : 0), lado: c.lado ? presDe(RUN_LADO, t) : 0, nico: c.nico ? presDe(RUN.nico, t) : 0, interr: c.interr ? presDe(RUN.interr, t) : 0, hud: 0, chip: 0, med: 0, esc: c.esc ? presDe(RUN.esc, t) : 0 };
    const lvl = nivelEm(t);
    pr.chip = lvl != null ? presDe(RUN.chip, t) : 0; pr.med = lvl != null && !c.fig && !c.n2 && !c.pessoa && !c.lado ? presDe(RUN.med, t) : 0; pr.hud = pr.chip;
    // fígado (n1), corte (n2) e lente (n3): moram no mesmo grupo; esc e posição são parâmetros por plano, suavizados na emenda
    const esc = suav(t, (q) => { const cq = P[q.id]; return cq.fig ? (cq.figPeq ? 0.40 : (cq.figEsc || 1)) : undefined; }) ?? 1;
    const px = suav(t, (q) => (P[q.id].fig ? (P[q.id].figPeq ? LIV.x + 0.70 : LIV.x + (P[q.id].figDx || 0)) : undefined)) ?? LIV.x;
    const py = suav(t, (q) => (P[q.id].fig ? (P[q.id].figPeq ? LIV.y + 0.05 : LIV.y) : undefined)) ?? LIV.y;
    figMundo.visible = pr.n2 > 0 || pr.fig > 0 || pr.n3 > 0;
    ajF.g.visible = pr.fig > 0; ajF.g.scale.setScalar(ajF.k * Math.max(pr.fig, 1e-4));
    n2G.visible = pr.n2 > 0; n2G.scale.setScalar(ajF.k * Math.max(pr.n2, 1e-4));
    const mix = c.figNivel && lvl != null ? estadoDeNivel(lvl) : (c.fig ? MIX(c.fig[0], c.fig[1], ease.inOut(f)) : E.s);
    n1.animar(t, { g: mix[0], i: mix[1], c: mix[2], n: mix[3] });
    figMundo.scale.setScalar(esc);
    figMundo.position.set(px, py - (dbg.negativo && pl.id === 'p07' ? (0.74 - 0.45) * c.alt : 0), 0); // teste negativo: o fígado do p07 desce até a faixa da legenda
    if (pr.n2 > 0) n2.animar(c.n2 ? cicloN2(t) : 0);
    choraG.visible = pr.chora > 0; ajC.g.scale.setScalar(ajC.k * Math.max(pr.chora, 1e-4)); // o fígado que pinga: no relógio da corrida (começa já com as gotas caindo); no fecho do laço volta a entrar, como no quadro 0
    if (pr.chora > 0) { const rc = runEm(RUN.chora, t); chH.animar(1.2 + (rc ? t - rc.a : t - (D - DUR_FECHA))); }
    for (const [k, g] of Object.entries(n3G)) { g.visible = c.n3 === k && pr.n3 > 0; g.scale.setScalar(ajF.k * Math.max(pr.n3, 1e-4)); if (g.visible) n3[k].animar(k === 'gota' ? 0.8 + tl * 2.9 : k === 'fio' ? 0.8 + tl * 1.3 : 1.0 + tl); }
    // aparelhos: relógio contínuo desde que a mesma peça entrou (p10 e p11 não recomeçam); troca de modo apertada; troca de tipo em pop
    for (const [k, d] of Object.entries(disp)) {
      const fechando = false; // (o fecho do laço agora é a pessoa mordendo, como no quadro 0)
      const on = (!!c.disp && chaveDisp(c) === k) || fechando; d.g.visible = on;
      if (!on) continue;
      if (fechando) { const pf = ease.voltaOut(lim((t - (D - DUR_FECHA)) / ENT)); pr.disp = pf; d.o.animar(t - (D - DUR_FECHA)); d.g.scale.setScalar(Math.max(pf, 1e-4)); continue; }
      const tipo = c.disp[0], ra = runEm(RUN_CHAVE[k], t).a, p = presDe(RUN_TIPO[tipo], t, c.disp[1] === 'entrada' ? -ENT : (c.atrasoDisp || 0)) * aperto(t, TROCA_DISP[tipo]); // o modo 'entrada' já traz a entrada dele: sem pop de entrada por cima
      pr.disp = p;
      d.o.animar(c.disp[1] === 'entrada' ? (t - ra) * 2 + 0.4 : (t - ra) + (T0_DISP[k] ?? 0.5)); // a entrada do kit só começa em 0,4 s do tempo dela: pula esse começo vazio
      d.g.scale.setScalar(Math.max(p, 1e-4));
    }
    // cenário do ato (fundo em degradê e halos)
    { const am = ambienteEm(t); poeFundo(am.cima, am.baixo); for (const [cor, g] of Object.entries(palcos)) { const w = am.halo[cor] || 0; g.visible = w > 0.01; g.scale.setScalar(2.2 * Math.max(Math.pow(w, 0.7), 1e-4)); } }
    // a escada de cinco degraus (p08): lajes, fígados e números entram em sequência com a fala
    escG.visible = pr.esc > 0;
    if (pr.esc > 0) {
      escG.scale.setScalar(Math.max(Math.min(pr.esc, 1), 1e-4));
      const re = runEm(RUN.esc, t), tau = re ? t - re.a : 99;
      for (let i = 0; i < 5; i++) {
        escLaje[i].scale.set(1, Math.max(ease.voltaOut(lim((tau - (0.05 + 0.13 * i)) / 0.42)), 1e-4), 1);
        const kf = ease.voltaOut(lim((tau - (0.95 + 0.17 * i)) / 0.32)); escFig[i].fg.scale.setScalar(Math.max(kf, 1e-4));
        const e = ESC_ESTADOS[i]; escFig[i].fi.animar(t, { g: e[0], i: e[1], c: e[2], n: e[3] });
        escNum[i].scale.setScalar(Math.max(ease.voltaOut(lim((tau - (2.5 + 0.14 * i)) / 0.28)), 1e-4));
      }
    }
    // "?" (p06, p07): acima do fígado (p06, p07) e ao lado da cabeça da Bia (p08), nunca sobre o fígado nem sobre a janela; a posição anda suavizada pela emenda
    interrG.visible = pr.interr > 0;
    if (pr.interr > 0) {
      const k = 0.6 * pr.interr;
      interrG.scale.setScalar(Math.max(k, 1e-4));
      const xq = suav(t, (q) => (P[q.id].interr ? (P[q.id].pessoa ? PES_X + 0.42 : LIV.x + (P[q.id].figDx || 0) + 0.22 * (P[q.id].figEsc || 1)) : undefined)) ?? LIV.x;
      const yq = suav(t, (q) => (P[q.id].interr ? (P[q.id].pessoa ? 1.78 : LIV.y + (ajF.alt * ajF.k * (P[q.id].figEsc || 1)) / 2 + 0.02 + (interr.alt * 0.6) / 2) : undefined)) ?? LIV.y;
      interrG.position.set(xq, yq + 0.02 * Math.abs(Math.sin(t * 3.2)) - (dbg.negativo && pl.id === 'p06' ? yq - LIV.y : 0), 1.2); // teste negativo: o "?" do p06 desce até o meio do fígado
    }
    // barrigudo: a história inteira de p04 a p06 num relógio só (τ desde o início de p04); entra e sai por pop a partir dos pés; o fígado do corte começa a chorar quando as gotas chegam
    barG.visible = pr.bar > 0; barG.scale.setScalar(Math.max(pr.bar, 1e-4));
    if (pr.bar > 0) { const tau = fecha && !c.bar ? -T_BAR - (D - t) : t - T_BAR; bar.animar(tau); chora.animar(tau - TEMPOS_B.figadoCresce); chG.visible = bar.revelado(tau); chG.position.set(ANC_B.figado[0] + (dbg.negativo && pl.id === 'p03' ? 0.35 : 0), ANC_B.figado[1], 0.6); } // teste negativo: o fígado do p06 sai da cavidade
    // Nico: corpos no mesmo relógio; reação do plano; troca de expressão na piscada; entrada e saída por pop a partir dos pés
    for (const n of Object.values(nico)) n.g.visible = false;
    if (c.nico) {
      const n = nico[c.nico], r = runEm(RUN.nico, t);
      n.g.visible = true; n.g.scale.setScalar(Math.max(pr.nico, 1e-4));
      n.g.position.set(NICO_X + (dbg.negativo && pl.id === 'p00' ? 0.9 : 0), suav(t, (q) => (P[q.id].nico ? (P[q.id].nicoNaBalanca ? BALANCA.pisa.y * disp['balanca:sobe'].aj.k : 0) : undefined)) ?? 0, 0.8); // teste negativo: o Nico do p29 anda para cima do fígado
      if (n.P) { animarCorpo(n.P, t, estadoNico(n.P, r.segs), { respHz: 2, resp: 0.012, fala: null }); olhosEm(n.P, piscar(t)); }
      else n.o.animar(t - r.a);
    }
    // Seu Bruno de lado na balança: relógio da corrida (p30 em diante), pop sem passada, em cima da plataforma; a barriga encolhe dentro do item
    Object.values(ladoPes).forEach((l) => { l.g.visible = false; });
    if (c.lado) {
      const l = ladoPes[c.lado], r = runEm(RUN_LADO, t);
      l.g.visible = pr.lado > 0; l.g.scale.setScalar(Math.max(Math.min(pr.lado, 1), 1e-4));
      l.g.position.set(LADO_X, BALANCA.pisa.y * disp['balanca:sobe'].aj.k, 0.8);
      l.o.animar(t - r.a);
    }
    // pessoas gordas de frente: cada uma no relógio da corrida em que aparece (entra por pop a partir dos pés); o fígado dentro da janela segue o estado do plano (o trio do fim defasa 0,45 s entre si)
    Object.values(pes).forEach((p) => { p.g.visible = false; p.pr = 0; });
    pessoasDe(c).forEach((e, i, arr) => {
      const k = pesChave(e), p = pes[k], r = runEm(RUN_PES[k], t), pp = presDe(RUN_PES[k], t);
      if (pp <= 0 || !r) return;
      p.g.visible = true; p.pr = pp; p.esc = e.esc;
      p.g.scale.setScalar(Math.max(Math.min(pp, 1) * e.esc, 1e-4)); // entra por pop sem passar do tamanho (o chapéu e o rabo bateriam no selo do alto)
      p.g.position.set(PES_X + e.dx + (dbg.negativo && pl.id === 'p14' ? 0.95 : 0), 0, 0.8); // teste negativo: a Bia do p29 sai pela margem direita
      p.o.animar(t - r.a);
      const lvlI = arr.length > 1 ? 1 + 4 * (0.5 - 0.5 * Math.cos((2 * Math.PI * Math.max(0, t - pl.inicio - i * 0.45)) / 1.8)) : lvl;
      const m = c.figNivel && lvlI != null ? estadoDeNivel(lvlI) : MIX(c.est[0], c.est[1], ease.inOut(f));
      p.ajL.g.position.x = ANC_F.figado[0] + (dbg.negativo && pl.id === 'p16' ? 0.35 : 0); // teste negativo: o fígado do p16 sai da janela
      p.lf.animar(t, { g: m[0], i: m[1], c: m[2], n: m[3] });
    });
    // interface: medidor de nível (o fígado do nível + selo NÍVEL n + pontos); entra e sai por pop e o selo dá uma pulsada quando o nível sobe; teste negativo: o fígado do medidor do p10 encolhe
    medG.visible = pr.chip > 0;
    const nI = Math.min(5, Math.max(1, Math.round(lvl ?? 1)));
    chipG.position.y = (0.5 - MED.vChip) * ALT0 - (dbg.negativo && pl.id === 'p12' ? 0.065 * ALT0 : 0); // teste negativo: o selo do p12 desce sobre o topo do fígado do medidor
    chipG.visible = pr.chip > 0; chipG.scale.setScalar(Math.max(pr.chip * (1 + (c.stamp ? 0.16 * Math.sin(Math.PI * lim(tl / 0.35)) : 0)), 1e-4));
    medFigG.visible = pr.med > 0; medFigG.scale.setScalar(Math.max(Math.min(pr.med, 1) * (dbg.negativo && pl.id === 'p10' ? 0.5 : 1), 1e-4)); // sem passada: crescer além de 1 encostaria no selo
    if (pr.med > 0) { const m0 = estadoDeNivel(lvl ?? 1); mFig.animar(t, { g: m0[0], i: m0[1], c: m0[2], n: m0[3] }); }
    chipTextos.forEach((x, j) => { x.g.visible = j + 1 === nI; });
    chipPontos.forEach((q, j) => { const lig = j + 1 <= nI; poeUi(q, lig ? 1 : 0.25); q.scale.setScalar(j + 1 === nI ? 1.5 : 1); });
    placaCache.forEach((p) => { p.g.visible = false; }); grandeCache.forEach((g) => { g.visible = false; });
    const fimK = t > D - DUR_FECHA - SAI ? ease.suave(lim((D - DUR_FECHA - t) / SAI)) : 1; // as placas também saem por pop antes da viagem de fechamento
    const iCh = chaves.findIndex((k) => k.g.pls[0] === pl), cheg = iCh > 0 ? pl.inicio + durV[iCh] / 2 : pl.inicio; // a placa só entra depois que a câmera chegou
    const ct = contador(t);
    if (ct && !ct.grande) { const p = placa(ct.txt); p.g.visible = true; p.g.position.set(0, (0.5 - PLACA_V) * ALT0, 5); p.g.scale.setScalar(Math.max(p.k0 * ct.k, 1e-4)); }
    if (ct && ct.grande) { const g = numeroGrande(ct.txt, ct.rot); g.visible = true; g.position.set(0, (0.5 - 0.55) * ALT0, 5); g.scale.setScalar(Math.max(ct.k, 1e-4)); }
    (c.placas || []).forEach(([txt, a, b]) => {
      if (f < a - 1e-9 || f > b + 1e-9 || /^6 SEMANAS/.test(txt)) return; // "6 SEMANAS" é o contador (acima)
      const p = placa(txt);
      const iG = chaves.findIndex((k) => k.g.pls.includes(pl)), trG = trechos.find((x) => x.tipo === 'repouso' && x.i === iG), parte = trG ? trG.t1 : pl.fim; // a placa sai antes de a câmera partir
      const ti = Math.max(pl.inicio + a * dur, cheg + 0.04), tf = Math.min(pl.inicio + b * dur, parte), kp = ease.voltaOut(lim((t - ti) / 0.25)) * (b >= 1 - 1e-9 ? ease.suave(lim((tf - t) / 0.12)) : 1);
      if (kp <= 0) return;
      p.g.visible = true; p.g.scale.setScalar(Math.max(p.k0 * fimK * kp, 1e-4));
      p.g.position.set(0, (0.5 - PLACA_V) * ALT0 - (dbg.negativo && pl.id === 'p11' ? -2.4 : 0), 5);
      p.g.userData.v = PLACA_V;
    });
    topo.position.set(0, 0, 0);
    ultimaPres = pr;
    // auditoria por pixel: `globalThis.__isolar = nome` desenha SÓ aquele objeto sobre o fundo liso (para comparar máscaras de dois objetos)
    const iso = globalThis.__isolar;
    bgMesh.visible = !iso; chao.visible = !iso; if (iso) Object.values(palcos).forEach((g) => { g.visible = false; });
    if (iso) for (const [nome, gs] of Object.entries(objetosDaCena())) if (nome !== iso) gs.forEach((g) => { g.visible = false; });
  };
  animar(0);

  // ---------------------------------------------------------------- diagnóstico de composição: foco, margens, legenda, placa, escada e, agora, PEÇA CONTRA PEÇA em todos os instantes (viagens e emendas incluídos)
  // a câmera já está no `mundo` (escala e posição): as caixas da cena já são coordenadas de tela, com o quadro de altura ALT0
  const aTelaUi = (b) => ({ u0: 0.5 + b.min.x / (ALT0 * ASP), u1: 0.5 + b.max.x / (ALT0 * ASP), v0: 0.5 - b.max.y / ALT0, v1: 0.5 - b.min.y / ALT0 });
  const cruza = (a, b) => a.u0 < b.u1 && a.u1 > b.u0 && a.v0 < b.v1 && a.v1 > b.v0;
  const areaX = (a, b) => Math.max(0, Math.min(a.u1, b.u1) - Math.max(a.u0, b.u0)) * Math.max(0, Math.min(a.v1, b.v1) - Math.max(a.v0, b.v0));
  const area = (a) => (a.u1 - a.u0) * (a.v1 - a.v0);
  const f2 = (x) => x.toFixed(2);
  const PERMITIDO = (a, b) => (a === 'fígado' && b === 'lente') || (a === 'lente' && b === 'fígado') || (a.startsWith('Nico') && b.startsWith('balança')) || (b.startsWith('Nico') && a.startsWith('balança'));
  const insetPolyCena = (pts, d) => pts.map(([x, y], i) => { const a = pts[(i - 1 + pts.length) % pts.length], b = pts[(i + 1) % pts.length]; let tx = b[0] - a[0], ty = b[1] - a[1]; const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l; return [x - ty * d, y + tx * d]; });
  const diagnosticar = ({ passo = 0.25 } = {}) => {
    const v = [], rel = [], porPlano = {}, pares = {};
    let n = 0;
    for (let t = 0.02; t < D - 0.01; t += passo) {
      animar(t); n++;
      const cam = ultima, pl = cam.plano, c = P[pl.id], pr = ultimaPres;
      const caixas = [];
      const add = (nome, obj, p) => { if (!obj.visible || p < 0.05) return; const b = caixaVis(obj); if (!b.isEmpty()) caixas.push({ nome, p, ...aTelaUi(b) }); };
      if (ajF.g.visible && figMundo.visible) add('fígado', ajF.g, pr.fig);
      if (n2G.visible && figMundo.visible) add('fígado', n2G, pr.n2);
      if (choraG.visible) add('fígado', ajC.g, pr.chora);
      Object.entries(n3G).forEach(([k, g]) => { if (g.visible && figMundo.visible) add('lente', g, pr.n3); });
      Object.entries(disp).forEach(([k, d]) => { if (d.g.visible) add(k, d.g, pr.disp); });
      Object.entries(nico).forEach(([k, nn]) => { if (nn.g.visible) add('Nico', nn.g, pr.nico); });
      if (interrG.visible) add('"?"', interrG, pr.interr);
      if (escG.visible) add('escada', escG, pr.esc);
      if (barG.visible) add('barrigudo', barG, pr.bar);
      Object.values(ladoPes).forEach((l) => { if (l.g.visible) add('Seu Bruno', l.g, pr.lado); });
      Object.values(pes).forEach((p) => { if (!p.g.visible || p.pr < 0.05) return; const b = new THREE.Box3(); p.o.alto.forEach((g) => b.union(caixaVis(g))); b.union(caixaVis(p.ajL.g)); if (!b.isEmpty()) caixas.push({ nome: NOMES_PES[p.quem], p: p.pr, ...aTelaUi(b) }); }); // a caixa da pessoa é da cabeça à barriga: as pernas ficam sob a legenda de propósito
      grandeCache.forEach((g) => { if (g.visible) add('contador', g, 1); });
      const hudBox = medG.visible ? aTelaUi(caixaVis(medG)) : null;
      const medFigBox = medFigG.visible ? aTelaUi(caixaVis(medFigG)) : null;
      const placas = [...placaCache.values()].filter((p) => p.g.visible).map((p) => aTelaUi(caixaVis(p.g)));
      const grandeVis = [...grandeCache.values()].some((g) => g.visible), leg = legenda.find((q) => t >= q.t0 && t < q.t1 && placas.length === 0 && !grandeVis);
      const legBox = leg ? { u0: 0.5 - leg.larg / 2, u1: 0.5 + leg.larg / 2, v0: leg.v - LEG_MEIA + 0.01, v1: leg.v + LEG_MEIA - 0.01 } : null; // folga de 0,01: o pé do Nico encostando na borda da legenda não é cobrir
      const rotulo = `t=${t.toFixed(2)} ${pl.id}${cam.viagem ? ' (viagem)' : ''}`;
      // peça contra peça, em TODOS os instantes (também nas viagens): o que o espectador vê
      const todos = [...caixas, ...(hudBox ? [{ nome: 'medidor', p: 1, ...hudBox }] : []), ...placas.map((b) => ({ nome: 'placa', p: 1, ...b }))];
      for (let i = 0; i < todos.length; i++) for (let j = i + 1; j < todos.length; j++) {
        const a = todos[i], b = todos[j];
        if (PERMITIDO(a.nome, b.nome) || a.p < 0.3 || b.p < 0.3) continue;
        if (!['placa', 'contador'].includes(a.nome) && !['placa', 'contador'].includes(b.nome)) continue; // objeto contra objeto e contra a escada: auditoria por pixel (a caixa do Nico com braços dá alarme falso)
        const ax = areaX(a, b), menor = Math.min(area(a), area(b));
        if (menor > 0 && ax / menor > 0.015) { const k = `${pl.id} ${a.nome} x ${b.nome}`; pares[k] = (pares[k] || 0) + 1; v.push(`${rotulo}: ${a.nome} e ${b.nome} se sobrepõem (${Math.round((100 * ax) / menor)}% da menor)`); }
      }
      if (barG.visible && pl.id === 'p03' && Math.abs(pr.bar - 1) < 0.02) { // o fígado do corte tem de caber (a geometria não depende da câmera: confere também nas viagens, e o p03 é curto e quase não tem repouso) na cavidade (folga de 1 cm), mesmo inchado e soluçando
        const fb = caixaVis(chora.raiz.children[0]), lx = (v1, eixo) => (v1 - (eixo === 'x' ? mundo.position.x : mundo.position.y)) / mundo.scale.x - (eixo === 'x' ? BAR_X : 0);
        const pts = [[fb.min.x, fb.min.y], [fb.max.x, fb.min.y], [fb.max.x, fb.max.y], [fb.min.x, fb.max.y], [(fb.min.x + fb.max.x) / 2, fb.min.y], [(fb.min.x + fb.max.x) / 2, fb.max.y], [fb.min.x, (fb.min.y + fb.max.y) / 2], [fb.max.x, (fb.min.y + fb.max.y) / 2]].map(([x, y]) => [lx(x, 'x'), lx(y, 'y')]);
        const folga = insetPolyCena(CAVIDADE_B, 0.01), dentroP = (px, py) => { let c = false; for (let i = 0, j = folga.length - 1; i < folga.length; j = i++) { const [xi, yi] = folga[i], [xj, yj] = folga[j]; if ((yi > py) !== (yj > py) && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) c = !c; } return c; };
        const fora = pts.filter(([x, y]) => !dentroP(x, y)).length;
        if (fora) v.push(`${rotulo}: o fígado do corte sai da cavidade (${fora} de 8 pontos da caixa fora do contorno, com folga de 1 cm)`);
      }
      if (cam.viagem) continue; // a câmera está numa viagem entre planos: foco, margens e legenda valem no repouso de cada plano
      // foco no alvo: a âncora do plano cai em (u, v) da tela (tolerância de 0,03 e 0,025)
      const [nomeF, u, vv] = c.foco, [ax, ay] = ancora(nomeF);
      const su = 0.5 + (ax - cam.cx) / (cam.alt * ASP), sv = 0.5 - (ay - cam.cy) / cam.alt;
      if (Math.abs(su - u) > 0.03 || Math.abs(sv - vv) > 0.025) v.push(`${rotulo}: o foco ${nomeF} está em (${f2(su)}; ${f2(sv)}) e o plano pede (${f2(u)}; ${f2(vv)})`);
      if (sv > 0.68) v.push(`${rotulo}: o foco ${nomeF} está em v=${f2(sv)}, na faixa da legenda e da interface`);
      for (const b of caixas) {
        const nomeB = b.nome;
        if (Math.abs(b.p - 1) > 0.02 || nomeB === 'barrigudo') continue; // em entrada ou saída (pop com passada): as margens valem com a peça inteira; o barrigudo é um close (corta o quadro de propósito)
        if (b.u1 > MARGEM.dir + 0.005 && !(nomeB === 'fígado' && c.n2)) v.push(`${rotulo}: ${nomeB} passa da margem direita (u até ${f2(b.u1)}, limite ${MARGEM.dir})`); // o pedaço do corte sai do quadro de propósito
        if (b.u0 < MARGEM.esq) v.push(`${rotulo}: ${nomeB} sai pela esquerda (u de ${f2(b.u0)})`);
        if (b.v0 < MARGEM.topo && !hudBox) v.push(`${rotulo}: ${nomeB} entra na margem de cima (v de ${f2(b.v0)})`);
        if (nomeB !== 'Nico' && b.v1 > MARGEM.base) v.push(`${rotulo}: ${nomeB} entra na faixa da interface (v até ${f2(b.v1)})`);
        if (legBox && cruza(b, legBox)) v.push(`${rotulo}: a legenda "${leg.texto}" cobre ${nomeB} (v ${f2(b.v0)}-${f2(b.v1)}, legenda ${f2(legBox.v0)}-${f2(legBox.v1)})`);
      }
      if (medFigBox && Math.abs(pr.med - 1) < 0.02 && medFigBox.u1 - medFigBox.u0 < 0.29) v.push(`${rotulo}: o fígado do medidor é pequeno demais para ler (${f2(medFigBox.u1 - medFigBox.u0)} da largura, mínimo 0,29)`); // piso de legibilidade do estágio do fígado
      if (barG.visible && pl.id === 'p03' && Math.abs(pr.bar - 1) < 0.02) { const bf = aTelaUi(caixaVis(chG)); if (bf.u1 - bf.u0 < 0.35) v.push(`${rotulo}: o fígado do corte (o fígado que chora) é pequeno demais (${f2(bf.u1 - bf.u0)} da largura, mínimo 0,35)`); } // piso de legibilidade do clímax do gancho
      for (const p of Object.values(pes)) { // o fígado de cada pessoa tem de caber na janela de raio X (folga de 1 cm) e, sozinha na tela, ter largura legível
        if (!p.g.visible || Math.abs(p.pr - 1) > 0.02) continue;
        const fb = caixaVis(p.ajL.g), xs = [fb.min.x, (fb.min.x + fb.max.x) / 2, fb.max.x], ys = [fb.min.y, (fb.min.y + fb.max.y) / 2, fb.max.y];
        const pts = []; for (const sx of xs) for (const sy of ys) if (!(sx === xs[1] && sy === ys[1])) pts.push([((sx - mundo.position.x) / mundo.scale.x - p.g.position.x) / p.esc, (sy - mundo.position.y) / mundo.scale.y / p.esc]);
        const folga = insetPolyCena(JANELA_F, 0.01), fora = pts.filter(([x, y]) => { let c2 = false; for (let i = 0, j = folga.length - 1; i < folga.length; j = i++) { const [xi, yi] = folga[i], [xj, yj] = folga[j]; if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c2 = !c2; } return !c2; }).length;
        if (fora) v.push(`${rotulo}: o fígado de ${NOMES_PES[p.quem]} sai da janela de raio X (${fora} de 8 pontos da caixa fora do contorno, com folga de 1 cm)`);
        const bl = aTelaUi(fb); if (pessoasDe(c).length === 1 && bl.u1 - bl.u0 < 0.12) v.push(`${rotulo}: o fígado de ${NOMES_PES[p.quem]} é pequeno demais para ler (${f2(bl.u1 - bl.u0)} da largura, mínimo 0,12)`);
      }
      if (hudBox && legBox && cruza(hudBox, legBox)) v.push(`${rotulo}: a legenda cobre o medidor`);
      if (legBox && legBox.u1 > MARGEM.dir) v.push(`${rotulo}: a legenda "${leg.texto}" passa da margem direita (u até ${f2(legBox.u1)}, limite ${MARGEM.dir})`);
      if (!porPlano[pl.id]) porPlano[pl.id] = { cam: `alt ${cam.alt.toFixed(2)} m`, foco: `${nomeF} em (${f2(su)}; ${f2(sv)})`, caixas: caixas.map((b) => `${b.nome} u ${f2(b.u0)}-${f2(b.u1)} v ${f2(b.v0)}-${f2(b.v1)}`).join(' | '), escada: hudBox ? `v ${f2(hudBox.v0)}-${f2(hudBox.v1)}` : '-', placas: placas.length };
    }
    planos.forEach((pl) => { const w = trechos.filter((g) => g.tipo === 'repouso' && g.t1 > pl.inicio && g.t0 < pl.fim).map((g) => [Math.max(g.t0, pl.inicio), Math.min(g.t1, pl.fim)]).sort((a, b) => (b[1] - b[0]) - (a[1] - a[0]))[0]; if (w) rel.push(`REPOUSO ${pl.id} ${w[0].toFixed(3)} ${w[1].toFixed(3)}`); });
    for (const [id, r] of Object.entries(porPlano)) rel.push(`${id}: ${r.cam}; foco ${r.foco}; ${r.caixas}; escada ${r.escada}${r.placas ? '; placa' : ''}`);
    for (const [k, nn] of Object.entries(pares)) rel.push(`SOBREPOSIÇÃO ${k}: ${nn} instante(s)`);
    animar(0);
    return { amostras: n, violacoes: v, relatorio: rel };
  };

  // movimento do Nico no MUNDO (m, sem a câmera): caixa dele a cada quadro, para medir suavidade (aceleração) e saltos; `globalThis.__medirNico(t0, t1, fps)`
  globalThis.__medirNico = (t0, t1, fps = 60) => {
    const out = [];
    for (let t = t0; t < t1; t += 1 / fps) {
      animar(t);
      const n = Object.values(nico).find((q) => q.g.visible);
      if (!n) { out.push([t, null]); continue; }
      const b = caixaVis(n.g), z = mundo.scale.x, px = mundo.position.x, py = mundo.position.y;
      out.push([t, +((b.min.x - px) / z).toFixed(5), +((b.max.x - px) / z).toFixed(5), +((b.min.y - py) / z).toFixed(5), +((b.max.y - py) / z).toFixed(5), +(n.g.scale.x).toFixed(4)]);
    }
    animar(0);
    return out;
  };

  // câmera por quadro (para o gráfico de velocidade e aceleração): devolve { t, cx, cy, alt } a cada passo
  const trilhaDaCamera = (fps = 60) => { const out = []; for (let t = 0; t < D; t += 1 / fps) { const c = camera(t); out.push([t, c.cx, c.cy, c.alt]); } return out; };
  globalThis.__trilhaCamera = trilhaDaCamera;
  const humores = planos.length ? [[0, 'neutro'], [planos.find((p) => p.id === 'p19').inicio, 'serio'], [planos.find((p) => p.id === 'p24').inicio, 'neutro']] : null;
  // a legenda some enquanto a cena mostra um texto (placa ou contador): um texto por vez
  const textoNaTela = () => [...placaCache.values()].some((p) => p.g.visible && p.g.scale.x > 0.2 * p.k0) || [...grandeCache.values()].some((g) => g.visible && g.scale.x > 0.2);
  // o melhor instante de cada plano para a folha de quadros: no repouso da câmera, depois de a placa entrar inteira
  const momentos = () => Object.fromEntries(planos.map((pl) => {
    const w2 = trechos.filter((g) => g.tipo === 'repouso' && g.t1 > pl.inicio && g.t0 < pl.fim).map((g) => [Math.max(g.t0, pl.inicio), Math.min(g.t1, pl.fim)]).sort((a, b) => (b[1] - b[0]) - (a[1] - a[0]))[0];
    const [a, b] = w2 || [pl.inicio, pl.fim], dur = pl.fim - pl.inicio, pc = (P[pl.id].placas || [])[0];
    let tm = a + 0.6 * (b - a);
    if (pc) tm = Math.min(Math.max(tm, pl.inicio + pc[1] * dur + 0.35), b - 0.02);
    return [pl.id, +Math.min(Math.max(tm, pl.inicio + Math.min(0.35, dur / 2)), pl.fim - 0.02).toFixed(3)];
  }));
  return { raiz, animar, duracao: D, enquadre: { cx: 0, cy: 0, altura: ALT0 }, fundo: COR.anil.sombra, diagnosticar, humores, textoNaTela, momentos };
}
