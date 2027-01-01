// Tokens de cor do estilo "vetor vivo" (cores chapadas e saturadas, fundo escuro, 3 subcores por cor).
// Regra de ouro (a mesma de espaco/design.js): sombra nunca é preto, ela puxa para o roxo; luz puxa para o quente.
// Toda cor do kit é um "tom": { base, luz, sombra }. Ninguém escreve hex solto num ativo: usa COR.x, PELE.x, CABELO.x
// ou tons('#rrggbb'), que calcula luz e sombra pela regra. Sem biblioteca: roda no navegador e no Node (testável).

const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

export function hexParaRgb(hex) {
  const h = hex.replace('#', '');
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}
export function rgbParaHex(r, g, b) {
  return '#' + [r, g, b].map((v) => Math.round(lim(v, 0, 255)).toString(16).padStart(2, '0')).join('').toUpperCase();
}
export function rgbParaHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2;
  if (mx === mn) return [0, 0, l];
  const d = mx - mn, s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
  let h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, s, l];
}
export function hslParaRgb(h, s, l) {
  h = ((h % 360) + 360) % 360;
  const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = l - c / 2;
  const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  return [(r + m) * 255, (g + m) * 255, (b + m) * 255];
}
const hslParaHex = (h, s, l) => rgbParaHex(...hslParaRgb(h, s, l));

// gira o matiz h em direção a alvo, no máximo "max" graus, pelo caminho mais curto
function paraAngulo(h, alvo, max) {
  const d = ((alvo - h + 540) % 360) - 180;
  return (h + Math.max(-max, Math.min(max, d)) + 360) % 360;
}

const CACHE = new Map();
// A regra que tira a luz e a sombra de cada cor. O padrão é a regra da casa (luz para o quente, sombra para o roxo); um humor
// (kit/humor.js) troca a regra junto com a paleta, por exemplo a sombra fria do tenso. definirRegraTons limpa o cache.
export const REGRA_TONS_PADRAO = Object.freeze({ luzH: 48, luzMax: 10, luzS: 0.04, luzL: 0.13, sombraH: 272, sombraMax: 18, sombraS: 0.06, sombraL: 0.19, sombraNeutroH: 270, sombraNeutroS: 0.14 });
const REGRA = { ...REGRA_TONS_PADRAO };
export function definirRegraTons(regra = {}) {
  Object.assign(REGRA, REGRA_TONS_PADRAO, regra);
  CACHE.clear();
}
// Cor escrita direto num ativo (hex do desenho, na paleta original do kit) -> a mesma cor na paleta do humor ativo (kit/humor.js).
// Sem humor, ou no fofinho, devolve o próprio hex (o desenho fica idêntico). O humor instala a transferência com definirTransferencia.
let TRANSFERENCIA = null;
export function naPaleta(hex) { return TRANSFERENCIA ? TRANSFERENCIA(hex) : hex; }
export function definirTransferencia(fn) { TRANSFERENCIA = fn; }
// tons('#E6287E') -> { base, luz, sombra }. Aceita também um tom já pronto (devolve igual).
export function tons(base) {
  if (typeof base !== 'string') return base;
  const k = base.toUpperCase();
  if (CACHE.has(k)) return CACHE.get(k);
  const [h, s, l] = rgbParaHsl(...hexParaRgb(k));
  const cinza = s < 0.08; // neutros não ganham matiz na luz, mas a sombra ganha um toque de matiz (roxo no padrão)
  const luz = hslParaHex(cinza ? h : paraAngulo(h, REGRA.luzH, REGRA.luzMax), lim(s + REGRA.luzS), lim(l + REGRA.luzL, 0, 0.94));
  const sombra = hslParaHex(cinza ? REGRA.sombraNeutroH : paraAngulo(h, REGRA.sombraH, REGRA.sombraMax), cinza ? REGRA.sombraNeutroS : lim(s + REGRA.sombraS), lim(l - REGRA.sombraL, 0.06, 1));
  const t = { base: k, luz, sombra };
  CACHE.set(k, t);
  return t;
}

// mistura dois hex (t=0 -> a, t=1 -> b)
export function mistura(a, b, t) {
  const A = hexParaRgb(a), B = hexParaRgb(b);
  return rgbParaHex(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t);
}

// ---------- fundos (o espaço e a noite são escuros, quase pretos com tom azul-violeta) ----------
export const FUNDO = {
  abismo: '#050519',
  noite: '#0B0A3A',
  violeta: '#1D1070',
  ametista: '#3A1A9A',
  crepusculo: '#5A2AB8',
  dia: '#BFEFFF',
  aurora: '#FFE9C4',
  papel: '#F4F1FF',
};

// ---------- acentos (a família de cores do estilo) ----------
export const BASE = {
  magenta: '#E6287E', laranja: '#FF8A1F', amarelo: '#FFD13D', limao: '#B8E83A', verde: '#2FC46A',
  turquesa: '#19CFC0', ciano: '#35D7FF', azul: '#2F6BFF', anil: '#5B3FE8', roxo: '#8A3FE0',
  rosa: '#FF7DB5', vermelho: '#F2384A', coral: '#FF6A5C', marrom: '#8B5A3C', areia: '#F2D49A',
  branco: '#F4F1FF', cinza: '#8C88B8', grafite: '#2E2B55', tinta: '#14122E',
};
export const COR = Object.fromEntries(Object.entries(BASE).map(([nome, hex]) => [nome, tons(hex)]));

// ---------- pessoas ----------
export const PELE_HEX = {
  clara: '#FFD6BF', rosada: '#F7BFA3', trigo: '#EBC08A', dourada: '#D9A066',
  oliva: '#B98558', bronze: '#96603F', castanha: '#6E4230', ebano: '#4A2A24',
};
export const CABELO_HEX = {
  preto: '#1B1633', castanho: '#5A3524', castanhoClaro: '#8C5A33', ruivo: '#D8542A', loiro: '#F0C14B',
  grisalho: '#C9C6DC', branco: '#F1EEFF', azul: '#2F6BFF', rosa: '#FF7DB5', verde: '#19CFC0',
};
export const PELE = Object.fromEntries(Object.entries(PELE_HEX).map(([n, h]) => [n, tons(h)]));
export const CABELO = Object.fromEntries(Object.entries(CABELO_HEX).map(([n, h]) => [n, tons(h)]));
