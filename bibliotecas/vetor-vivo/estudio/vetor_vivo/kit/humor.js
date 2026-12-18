// HUMOR do vídeo: troca a PALETA de cores das peças, não é filtro por cima do quadro (regra do estilo).
// Cada token do kit (COR, FUNDO) passa a valer a cor do humor, e a regra que tira a luz e a sombra de cada cor muda junto
// (no fofinho a sombra puxa para o roxo e a luz para o quente; no sério a sombra fica escura e acinzentada; no tenso ela vai para o carmim escuro e a luz para o vermelho).
// PELE e CABELO não mudam (nem a cor nem a regra): a pessoa continua a mesma em todo humor. Com a regra do tenso, a sombra da pele saía verde.
// A regra de cada humor só gira a sombra para matizes entre o vermelho e o roxo: girar para o verde-azulado faz as cores quentes passarem pelo verde.
// FOFINHO = a paleta original do kit (rosa e lilás): aplicar o fofinho não muda nada.
//
// Tem de ser aplicado ANTES de importar a cena e os ativos: alguns módulos fixam cores no topo do arquivo quando carregam.
// cena.html faz isso com ?humor=<nome> (render_cena.mjs --humor <nome>). Trocar de humor no meio de um vídeo = renderizar cada trecho
// com o seu humor (o quadro é função pura de t) e juntar; a página não troca de paleta depois de montar as peças.
import { BASE, COR, FUNDO, PELE, CABELO, PELE_HEX, CABELO_HEX, tons, definirRegraTons, definirTransferencia, hexParaRgb, rgbParaHsl, hslParaRgb, rgbParaHex } from './cor.js';

const ORIGINAL = { base: { ...BASE }, fundo: { ...FUNDO } };

// ---- transferência de uma cor escrita direto (naPaleta): acha o token ORIGINAL mais próximo (em Lab), guarda a diferença em matiz,
// saturação e luminosidade e aplica essa diferença ao mesmo token na paleta do humor. Pele e cabelo (perto de PELE_HEX/CABELO_HEX) ficam iguais.
const lab = (hex) => {
  const f = (c) => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
  const [r, g, b] = hexParaRgb(hex).map(f);
  const x = (0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.9505, y = 0.2126 * r + 0.7152 * g + 0.0722 * b, z = (0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.089;
  const h = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  return [116 * h(y) - 16, 500 * (h(x) - h(y)), 200 * (h(y) - h(z))];
};
const dE = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const TOKENS_ORIGINAIS = [...Object.entries(ORIGINAL.base).map(([k, h]) => ['base', k, h, lab(h)]), ...Object.entries(ORIGINAL.fundo).map(([k, h]) => ['fundo', k, h, lab(h)])];
// protegidas: pele e cabelo NATURAL (os cabelos de fantasia azul, rosa, verde e branco têm a cor dos tokens e seguem o humor)
const CABELO_NATURAL = ['preto', 'castanho', 'castanhoClaro', 'ruivo', 'loiro', 'grisalho'];
const PROTEGIDAS = [...Object.values(PELE_HEX), ...CABELO_NATURAL.map((n) => CABELO_HEX[n])].map(lab);
function transferenciaPara(h) {
  const cache = new Map();
  return (hex) => {
    if (typeof hex !== 'string' || !/^#[0-9a-f]{6}$/i.test(hex)) return hex;
    const k = hex.toUpperCase();
    if (cache.has(k)) return cache.get(k);
    const L = lab(k);
    let r = k;
    let melhor = null;
    for (const t of TOKENS_ORIGINAIS) { const d = dE(t[3], L); if (!melhor || d < melhor.d) melhor = { t, d }; }
    const pele = Math.min(...PROTEGIDAS.map((p) => dE(p, L)));
    if (!(pele < 6 && pele < melhor.d)) { // fica igual só se está mais perto de uma pele ou cabelo natural do que de qualquer token
      const [grupo, nome, orig] = melhor.t, novo = grupo === 'base' ? (h.paleta[nome] || orig) : (h.fundo[nome] || orig);
      if (novo !== orig) {
        const [h0, s0, l0] = rgbParaHsl(...hexParaRgb(orig)), [hx, sx, lx] = rgbParaHsl(...hexParaRgb(k)), [h1, s1, l1] = rgbParaHsl(...hexParaRgb(novo));
        const dh = ((hx - h0 + 540) % 360) - 180, cinza = s0 < 0.08 || s1 < 0.08;
        const lim = (v) => Math.min(1, Math.max(0, v));
        r = rgbParaHex(...hslParaRgb(cinza ? h1 : h1 + dh, lim(s1 + (sx - s0)), lim(l1 + (lx - l0))));
      }
    }
    cache.set(k, r);
    return r;
  };
}

// paleta: só os tokens que mudam (o resto fica como no kit). regra: o que muda na luz e na sombra (ver REGRA_TONS_PADRAO em cor.js).
// cena: o que as cenas leem para o resto do clima (vinheta, deriva e tremor da câmera, mola dos movimentos, rosto padrão); não é cor.
export const HUMORES = {
  fofinho: {
    descricao: 'rosa, lilás e pastel quente sobre violeta; mola e quique',
    paleta: {},
    fundo: {},
    regra: {},
    cena: { vinheta: 0.14, deriva: 1, tremor: 0, mola: 1, rosto: 'sorriso' },
  },
  neutro: {
    descricao: 'as mesmas famílias de cor, menos doces e menos roxas; fundo azul-noite',
    paleta: {
      magenta: '#D23C78', laranja: '#F28A2E', amarelo: '#F5C84A', limao: '#A9D445', verde: '#36B56E', turquesa: '#22B5A8', ciano: '#45C2E8',
      azul: '#3569E0', anil: '#4C5BC9', roxo: '#7458C2', rosa: '#E68AAE', vermelho: '#E0474F', coral: '#F0705E', marrom: '#88603F',
      areia: '#E9D3A6', branco: '#F3F2F6', cinza: '#8D8FA6', grafite: '#2B2E47', tinta: '#13152A',
    },
    fundo: { abismo: '#06081A', noite: '#0E1230', violeta: '#1A2257', ametista: '#2C3A86', crepusculo: '#4656A6', dia: '#CBE7F6', aurora: '#FAE8CC', papel: '#F2F3F7' },
    regra: { luzH: 45, sombraH: 255, sombraMax: 14, sombraNeutroH: 245 },
    cena: { vinheta: 0.12, deriva: 0.8, tremor: 0, mola: 0.6, rosto: 'neutro' },
  },
  serio: {
    descricao: 'ardósia, azul-marinho e ocre; pouca saturação, sombras frias e cinzentas',
    paleta: {
      magenta: '#9C3550', laranja: '#C7843E', amarelo: '#D8B254', limao: '#9BAA5C', verde: '#4A8763', turquesa: '#3F8783', ciano: '#6CA4BC',
      azul: '#34507F', anil: '#4A5878', roxo: '#5F5274', rosa: '#B48E96', vermelho: '#B3473F', coral: '#C27360', marrom: '#6E5040',
      areia: '#D4C4A4', branco: '#E9E8E4', cinza: '#8A8F98', grafite: '#2A2F38', tinta: '#14171C',
    },
    fundo: { abismo: '#07090C', noite: '#11161E', violeta: '#1C2430', ametista: '#2B3544', crepusculo: '#435061', dia: '#C7D3DC', aurora: '#E3DACA', papel: '#ECEBE6' },
    regra: { luzH: 42, luzMax: 6, luzS: 0, sombraH: 260, sombraMax: 12, sombraS: -0.1, sombraL: 0.17, sombraNeutroH: 225, sombraNeutroS: 0.08 },
    cena: { vinheta: 0.22, deriva: 0.4, tremor: 0, mola: 0.2, rosto: 'serio' },
  },
  tenso: {
    descricao: 'quase preto, vermelho de alarme e laranja queimado; sombras carmim escuras e pouco saturadas, luz que puxa para o vermelho',
    paleta: {
      magenta: '#B81E3C', laranja: '#E0561F', amarelo: '#F0A21E', limao: '#8B9A3B', verde: '#2D6A4A', turquesa: '#1F6A6B', ciano: '#3B8BA3',
      azul: '#1E2F5C', anil: '#2C2645', roxo: '#4A1F3B', rosa: '#A3474F', vermelho: '#E02430', coral: '#D44A3A', marrom: '#4B3124',
      areia: '#B5A385', branco: '#DAD4CE', cinza: '#6D6870', grafite: '#1E1A21', tinta: '#0B090D',
    },
    fundo: { abismo: '#040304', noite: '#0D090C', violeta: '#1A0F15', ametista: '#28131B', crepusculo: '#3B1A1F', dia: '#857A75', aurora: '#BE9677', papel: '#D3CBC2' },
    regra: { luzH: 20, luzMax: 14, sombraH: 330, sombraMax: 22, sombraS: -0.08, sombraL: 0.24, sombraNeutroH: 300, sombraNeutroS: 0.1 },
    cena: { vinheta: 0.34, deriva: 0.5, tremor: 1, mola: 0, rosto: 'preocupado' },
  },
};
export const HUMOR_ATUAL = { nome: 'fofinho' };

// troca a paleta do kit para a do humor. Devolve o humor (com .cena para as cenas lerem).
export function aplicarHumor(nome = 'fofinho') {
  const h = HUMORES[nome];
  if (!h) throw new Error(`humor desconhecido: ${nome} (use ${Object.keys(HUMORES).join(', ')})`);
  definirRegraTons({}); // pele e cabelo pela regra da casa, em todo humor
  for (const k of Object.keys(PELE_HEX)) PELE[k] = tons(PELE_HEX[k]);
  for (const k of Object.keys(CABELO_HEX)) CABELO[k] = tons(CABELO_HEX[k]);
  definirRegraTons(h.regra);
  for (const k of Object.keys(ORIGINAL.base)) { BASE[k] = h.paleta[k] || ORIGINAL.base[k]; COR[k] = tons(BASE[k]); }
  for (const k of Object.keys(ORIGINAL.fundo)) FUNDO[k] = h.fundo[k] || ORIGINAL.fundo[k];
  definirTransferencia(nome === 'fofinho' ? null : transferenciaPara(h)); // cores escritas direto nos ativos (naPaleta) seguem o humor
  HUMOR_ATUAL.nome = nome;
  return h;
}
