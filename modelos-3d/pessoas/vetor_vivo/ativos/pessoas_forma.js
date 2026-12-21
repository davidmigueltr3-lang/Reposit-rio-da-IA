// Formas básicas da família `pessoas` (apoio de ativos/pessoas.js): medidas dos corpos, membros com volume de 3 tons,
// mão com dedos articulados, sapato com sola, contorno do tronco. Tudo sem contorno: o volume vem de sombra e faixa de luz
// recortadas pela silhueta (kit/detalhe.js recortar), como nas pessoas do exemplar `pessoa-rica` e no estudo de detalhe (R1, R2, R15).
// Convenção: a pessoa olha para +x; a luz vem da FRENTE e de cima (lado 'dir'): a sombra cai no lado de trás (-x) de cada peça
// e a faixa de luz corre junto à borda da frente. Origem de cada peça na articulação; y para cima; membros pendem para -y.
import { COR, PELE, CABELO, tons, mistura, hexParaRgb } from '../kit/cor.js';
import { retangulo, elipse, circulo, poligono, caminho, grupo, pivo, aplicar, rad } from '../kit/forma.js';
import { recortar, listras, pontos } from '../kit/detalhe.js';
import { daPeca } from '../kit/camadas.js'; // estampa de bolinhas: é da roupa (assunto)

export const K = 0.5523;
export const Zc = (n) => n * 0.002; // camadas de profundidade (ver pessoas.js): 1 camada = 0,002
export const lerp = (a, b, t) => a + (b - a) * t;
export const lim = (x, a, b) => Math.min(b, Math.max(a, x));
export const comZ = (obj, n) => { obj.position.z = Zc(n); return obj; };

// ---------- cores ----------
export function tom(c, padrao = 'cinza') {
  if (!c) return COR[padrao];
  if (typeof c === 'object') return c;
  if (c[0] === '#') return tons(c);
  return COR[c] || CABELO[c] || PELE[c] || COR[padrao];
}
export const tomCabelo = (c) => (typeof c === 'object' ? c : CABELO[c] || COR[c] || CABELO.castanho);
export const escuro = (t) => tons(t.sombra);
export const claro = (t) => tons(t.luz);
export const meioTom = (t, k = 0.5) => tons(mistura(t.base, t.sombra, k)); // entre a base e a sombra
export const meioLuz = (t, k = 0.5) => tons(mistura(t.base, t.luz, k));
export const lum = (hex) => { const [r, g, b] = hexParaRgb(hex); return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255; };

// ---------- medidas dos corpos (1 unidade = 1 m) ----------
// PROPORÇÃO (v6, depois de 'todo mundo gordinho'): cerca de 3,1 cabeças de altura nos adultos e 2,6 nas crianças, cabeça grande e quase quadrada
// como o quadro de referência do estilo, MAS com o corpo natural: tronco com cintura (a largura de perfil do tronco é 0,83 da altura do tronco no 'medio', 0,70 no
// 'magro', 0,97 no 'robusto'; a v5 tinha 1,17, 0,98 e 1,33: um bloco quadrado), pernas mais longas (0,39 da altura, eram 0,34) e membros mais finos (braço 0,20
// da cabeça, coxa 0,27). O quadro de referência é uma CRIANÇA (tronco redondo, pernas curtas): copiar a massa dela para adultos foi o erro da v5. O tipo 'obeso'
// existe, mas só entra quando é pedido (nunca no sorteio).
const BASE = {
  coxa: 0.32, canela: 0.30, tornozelo: 0.06, tronco: 0.48, pescoco: 0.03, rx: 0.27, ry: 0.28,
  ombroX: 0.40, cinturaX: 0.34, quadrilX: 0.38, braco: 0.23, antebraco: 0.21, mao: 0.068,
  wCoxa: 0.15, wJoelho: 0.125, wCanela: 0.11, wBraco: 0.11, wCotovelo: 0.095, wPulso: 0.085,
};
const TIPOS = {
  magro: { H: 1.72, kl: 1.04, kt: 1.0, kh: 1.0, larg: 0.85, tx: 0.86, cint: 0.92, barriga: -0.005, curva: 0, amp: 1.0, periodo: 0.86 },
  medio: { H: 1.65, kl: 1.0, kt: 1.0, kh: 1.0, larg: 1.0, tx: 1.0, cint: 0.94, barriga: 0, curva: 0, amp: 1.0, periodo: 0.8 },
  robusto: { H: 1.65, kl: 0.98, kt: 1.0, kh: 1.0, larg: 1.12, tx: 1.17, cint: 1.0, barriga: 0.03, curva: 0, amp: 0.92, periodo: 0.94 },
  obeso: { H: 1.65, kl: 0.96, kt: 1.0, kh: 1.0, larg: 1.32, tx: 1.45, cint: 1.1, barriga: 0.1, curva: 0, amp: 0.8, periodo: 1.05 },
  crianca: { H: 1.20, kl: 0.97, kt: 0.98, kh: 1.22, larg: 0.92, tx: 0.95, cint: 1.0, barriga: 0.008, curva: 0, amp: 1.05, periodo: 0.74 },
  idoso: { H: 1.56, kl: 0.97, kt: 0.95, kh: 1.0, larg: 0.92, tx: 0.98, cint: 1.04, barriga: 0.015, curva: 11, amp: 0.7, periodo: 1.2 },
};
export const CORPOS = Object.keys(TIPOS);
export const ALTURAS = Object.fromEntries(Object.entries(TIPOS).map(([k, v]) => [k, v.H]));

// medidas(corpo, altura?, escala?) -> dimensões em metros. altura (m) reescala o corpo inteiro; em 'crianca' muda também a cabeça. escala multiplica tudo sem mudar a proporção.
export function medidas(corpo = 'medio', altura, escala = 1, genero = 'm') {
  const T = TIPOS[corpo] || TIPOS.medio;
  const H0 = altura || T.H, H = H0 * escala; // escala: a pessoa inteira maior ou menor SEM mudar as proporções (a proporção da criança depende de H0, não de H)
  const kh = corpo === 'crianca' ? lim(T.kh - (H0 - 1.2) * 0.5, 1.02, 1.3) : T.kh; // criança menor tem a cabeça maior em proporção (cerca de 4 cabeças)
  const S = (BASE.coxa + BASE.canela) * T.kl + BASE.tornozelo + BASE.tronco * T.kt + BASE.pescoco + 2 * BASE.ry * kh;
  const c = H / S;
  const g = genero === 'f' ? 'f' : 'm', crianca = corpo === 'crianca';
  // sinais de gênero por FORMA (v7): homem = ombros largos, tronco reto, quadril estreito, pescoço grosso, mão maior; mulher = ombros estreitos, cintura, quadril largo,
  // busto sutil (só no perfil), pescoço fino, membros um pouco mais finos. Na criança os sinais são só uma sugestão (metade, sem busto).
  const k = crianca ? 0.5 : 1;
  const gOmbro = g === 'm' ? 1 + 0.05 * k : 1 - 0.07 * k, gCint = g === 'm' ? 1 : 1 - 0.12 * k, gQuad = g === 'm' ? 1 - 0.03 * k : 1 + 0.05 * k, gMembro = g === 'm' ? 1 + 0.03 * k : 1 - 0.07 * k;
  const L = c * T.larg * gMembro;
  return {
    genero: g, peito: g === 'f' && !crianca ? 0.03 * c : 0, pescocoW: g === 'm' ? 1.25 : 0.88,
    corpo, H, c, pe: c * 0.92, curva: T.curva, amp: T.amp, periodo: T.periodo, // pe: escala do sapato (v5: 0,92, o sapato da referência é um bloco curto; com 1,16 virava sapato de palhaço na perna curta)
    coxa: BASE.coxa * c * T.kl, canela: BASE.canela * c * T.kl, tornozelo: BASE.tornozelo * c,
    hipY: (BASE.coxa + BASE.canela) * c * T.kl + BASE.tornozelo * c,
    tronco: BASE.tronco * c * T.kt, pescoco: BASE.pescoco * c,
    rx: BASE.rx * c * kh, ry: BASE.ry * c * kh,
    ombroX: BASE.ombroX * c * T.tx * gOmbro, cinturaX: BASE.cinturaX * c * T.tx * T.cint * gCint, quadrilX: BASE.quadrilX * c * T.tx * gQuad,
    barriga: T.barriga * c,
    braco: BASE.braco * c, antebraco: BASE.antebraco * c, mao: BASE.mao * c * (crianca ? 1.1 : g === 'm' ? 1.1 : 0.95),
    wCoxa: BASE.wCoxa * L, wJoelho: BASE.wJoelho * L, wCanela: BASE.wCanela * L,
    wBraco: BASE.wBraco * L, wCotovelo: BASE.wCotovelo * L, wPulso: BASE.wPulso * L,
  };
}

// ---------- membros com volume ----------
// Largura numa estação t (0 = topo, 1 = base) por Hermite com tangentes contínuas: o perfil é suave, sem quinas.
export function larguraEm(est, t) {
  const n = est.length;
  if (t <= est[0][0]) return est[0][1];
  if (t >= est[n - 1][0]) return est[n - 1][1];
  let i = 0;
  while (i < n - 2 && t > est[i + 1][0]) i++;
  const [t0, w0] = est[i], [t1, w1] = est[i + 1], h = t1 - t0, u = (t - t0) / h;
  const tg = (k) => (k <= 0 ? (est[1][1] - est[0][1]) / (est[1][0] - est[0][0]) : k >= n - 1 ? (est[n - 1][1] - est[n - 2][1]) / (est[n - 1][0] - est[n - 2][0]) : (est[k + 1][1] - est[k - 1][1]) / (est[k + 1][0] - est[k - 1][0]));
  const m0 = tg(i) * h, m1 = tg(i + 1) * h, u2 = u * u, u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * w0 + (u3 - 2 * u2 + u) * m0 + (-2 * u3 + 3 * u2) * w1 + (u3 - u2) * m1;
}

// Contorno de um membro: topo em y = 0, base em y = -len, pontas redondas. est = [[t, largura], ...].
export function pontosMembro(len, est, n = 14, capBase = true) {
  const pts = [], r0 = est[0][1] / 2, rN = est[est.length - 1][1] / 2;
  for (let a = 180; a >= 0; a -= 20) pts.push([Math.cos(rad(a)) * r0, Math.sin(rad(a)) * r0]);
  for (let i = 1; i <= n; i++) { const t = i / n; pts.push([larguraEm(est, t) / 2, -t * len]); }
  if (capBase) for (let a = 0; a >= -180; a -= 20) pts.push([Math.cos(rad(a)) * rN, -len + Math.sin(rad(a)) * rN]);
  for (let i = n - 1; i >= 1; i--) { const t = i / n; pts.push([-larguraEm(est, t) / 2, -t * len]); }
  return pts;
}

// Volume de uma forma, no estilo chapado da referência: cor base e UMA faixa de sombra no lado de trás, recortada pela silhueta (sem faixa de luz, sem meia-sombra).
// bb = { x0, x1, y0, y1 } da forma. lado 'dir': a luz vem da frente (+x), a sombra cai atrás. (sombra/luz/forcaSombra: aceitos por compatibilidade; só sombra vale)
export function volumePoly(base, bb, cor, { lado = 'dir', sombra = true, forcaSombra = 0.8, extras = [] } = {}) {
  const t = tons(cor), w = bb.x1 - bb.x0, h = bb.y1 - bb.y0, cx = (bb.x0 + bb.x1) / 2, cy = (bb.y0 + bb.y1) / 2;
  const s = lado === 'dir' ? -1 : 1;
  const filhos = [];
  if (sombra) filhos.push(retangulo(w * 0.5, h + w * 0.5, tons(mistura(t.base, t.sombra, 0.42)), { x: cx + s * w * 0.31, y: cy, raio: w * 0.25, grad: 'liso', op: Math.min(1, forcaSombra + 0.1) }));
  return recortar(base, [...filhos, ...extras]);
}

// Membro rígido (pescoço, manga, short, rabo de cavalo) com a base e uma faixa de sombra. forca: força do degradê vertical da base.
export function membro(len, est, cor, { lado = 'dir', forca = 0.1, sombra = true, extras = [], capBase = true, forcaSombra = 0.8 } = {}) {
  const w = Math.max(...est.map((e) => e[1]));
  const base = poligono(pontosMembro(len, est, 14, capBase), cor, { grad: 'v', forca });
  return volumePoly(base, { x0: -w / 2, x1: w / 2, y0: -len - est[est.length - 1][1] / 2, y1: est[0][1] / 2 }, cor, { lado, sombra, extras, forcaSombra });
}

// Dobra de tecido: crescente sombreado (cotovelo, joelho, quadril). Use como `extras` de membro() ou volumePoly().
export function dobra(w, h, cor, o = {}) {
  const t = tons(cor);
  return caminho([['m', -w / 2, 0], ['q', 0, -h * 1.7, w / 2, 0], ['q', 0, -h * 0.45, -w / 2, 0], ['z']], tons(t.sombra), { grad: 'liso', op: 0.55, ...o });
}

// Listras com extensão exata (sem passar da caixa w x h: o kit listras() estende o padrão para além e infla a caixa do ativo).
export function listrasExatas(w, h, vertical, larg, gap, cor, o = {}) {
  const g = grupo('listras', []), passo = larg + gap, L = vertical ? w : h, n = Math.max(1, Math.floor(L / passo));
  for (let i = 0; i < n; i++) {
    const p = -L / 2 + (i + 0.5) * passo + (L - n * passo) / 2;
    g.add(vertical ? retangulo(larg, h, cor, { x: p, grad: 'liso', op: o.op ?? 1 }) : retangulo(w, larg, cor, { y: p, grad: 'liso', op: o.op ?? 1 }));
  }
  return aplicar(g, o);
}

// Estampa de tecido (para recortar dentro de uma peça): 'listras' horizontais, 'xadrez', 'pontos' ou 'risca' (risca de giz fina).
export function estampa(tipo, w, h, cor, semente, s, o = {}) {
  const horiz = (larg, gap, op) => { const g = grupo('listras', []), passo = larg + gap, n = Math.floor(h / passo); for (let i = 0; i < n; i++) g.add(retangulo(w, larg, cor, { y: -h / 2 + (i + 0.5) * passo + (h - n * passo) / 2, grad: 'liso', op })); return g; };
  const vert = (larg, gap, op) => { const g = grupo('risca', []), passo = larg + gap, n = Math.floor(w / passo); for (let i = 0; i < n; i++) g.add(retangulo(larg, h, cor, { x: -w / 2 + (i + 0.5) * passo + (w - n * passo) / 2, grad: 'liso', op })); return g; };
  switch (tipo) {
    case 'listras': return aplicar(horiz(0.04 * s, 0.055 * s, 0.9), o);
    case 'risca': return aplicar(vert(0.008 * s, 0.06 * s, 0.3), o);
    case 'xadrez': return aplicar(grupo('xadrez', [horiz(0.045 * s, 0.075 * s, 0.4), vert(0.045 * s, 0.075 * s, 0.4)]), o);
    case 'pontos': return daPeca(pontos(Math.max(8, Math.round((w * h) / (0.0042 * s * s))), semente, [cor], { w, h, rMin: 0.011 * s, rMax: 0.019 * s, op: 0.92, ...o }));
    default: return null;
  }
}

// Tira arredondada (cinto, punho, faixa refletiva): retângulo com pontas redondas.
export const tira = (w, h, cor, o = {}) => retangulo(w, h, cor, { raio: Math.min(h / 2, o.raio ?? h * 0.3), grad: o.grad || 'liso', ...o });

// ---------- tronco ----------
// Contorno do tronco (origem no quadril, ombros em y = tronco). corte: só da cintura para cima (busto).
export function caminhoTronco(M, { descer = 0, esp = 1, corte = false } = {}) {
  const h = M.tronco, ws = M.ombroX * esp, wc = M.cinturaX * esp, wq = M.quadrilX * esp, b = M.barriga;
  const homem = M.genero === 'm', bust = M.peito || 0;
  const rs = Math.min(homem ? 0.06 : 0.085, ws * 0.22), ds = homem ? 0.02 : 0.032, rb = Math.min(homem ? 0.022 : 0.05, wq * 0.14); // ombro cai ds abaixo do pescoço; rb = canto da barra
  // homem: frente e costas quase retas do quadril ao ombro (sem curva de peito nem cintura marcada); mulher: cintura e busto sutil no perfil
  const wF = homem ? wc / 2 + (ws / 2 - wc / 2) * 0.85 + b : wc / 2 + b, wB = homem ? wc / 2 + (ws / 2 - wc / 2) * 0.85 : wc / 2;
  const sup = [
    ['q', ws / 2 + bust, h * 0.62, ws / 2, h - rs - ds], ['q', ws / 2, h - ds, ws / 2 - rs, h - ds], ['q', ws * 0.2, h - ds * 0.9, 0.07, h + 0.004],
    ['l', -0.07, h + 0.004], ['q', -ws * 0.2, h - ds * 0.9, -ws / 2 + rs, h - ds],
    ['q', -ws / 2, h - ds, -ws / 2, h - rs - ds], ['q', -ws / 2, h * 0.62, -wB, h * 0.42],
  ];
  if (corte) return [['m', -wB, h * 0.34], ['l', wF, h * 0.34], ['l', wF, h * 0.46], ...sup, ['z']];
  return [
    ['m', -wq / 2 + rb, -descer], ['l', wq / 2 + b * 0.35 - rb, -descer], ['q', wq / 2 + b * 0.35, -descer, wq / 2 + b * 0.35, -descer + rb],
    ['q', wF + b * 0.25, h * 0.2, wF, h * 0.46],
    ...sup, ['q', -wB, h * 0.2, -wq / 2, -descer + rb], ['q', -wq / 2, -descer, -wq / 2 + rb, -descer], ['z'],
  ];
}

// Bordas aproximadas do tronco, para encaixar faixas e detalhes (y de 0 a tronco).
export function bordas(M, esp = 1) {
  const h = M.tronco, b = M.barriga;
  const F = (y) => { const k = lim(y / h, 0, 1); return k < 0.46 ? lerp(M.quadrilX * esp / 2 + b * 0.35, M.cinturaX * esp / 2 + b, k / 0.46) : lerp(M.cinturaX * esp / 2 + b, M.ombroX * esp / 2, Math.min(1, (k - 0.46) / 0.44)); };
  const B = (y) => { const k = lim(y / h, 0, 1); return -(k < 0.42 ? lerp(M.quadrilX * esp / 2, M.cinturaX * esp / 2, k / 0.42) : lerp(M.cinturaX * esp / 2, M.ombroX * esp / 2, Math.min(1, (k - 0.42) / 0.48))); };
  const faixa = (y, alt, cor, o = {}) => { const f = F(y) * (o.f ?? 0.97), bk = B(y) * (o.b ?? 0.97); return tira(f - bk, alt, cor, { x: (f + bk) / 2, y, ...o }); };
  return { F, B, faixa };
}

// Aba pendurada na cintura (saia, barra do jaleco, paletó): origem no quadril, cai para -y. Uma forma da cor da roupa com UMA sombra atrás (pregas e estampa:
// aceitas por compatibilidade, ignoradas: o desenho da referência não tem pregas nem estampa).
export function aba(M, cor, comp, larg, topo, { lado = 'dir' } = {}) {
  const wt = topo ?? M.quadrilX * 1.04, wb = larg;
  const base = caminho([['m', -wt / 2, 0.035], ['l', wt / 2 + 0.01, 0.035], ['l', wb / 2 + 0.02, -comp + 0.03], ['q', 0.01, -comp - 0.025, -wb / 2, -comp + 0.03], ['z']], cor, { grad: 'v', forca: 0.15 });
  const t = tons(cor), s = lado === 'dir' ? -1 : 1;
  return recortar(base, [retangulo(wb * 0.4, comp * 1.15, tons(mistura(t.base, t.sombra, 0.42)), { x: s * wb * 0.3, y: -comp / 2, raio: wb * 0.2, grad: 'liso', op: 0.9 })]);
}

// ---------- mão simples (luva): palma arredondada e polegar ----------
// Origem no punho, a mão pende para -y. A referência desenha a mão como uma forma arredondada com o polegar separado, sem dedos. aplicar({ curl, abre, polegar }):
// curl 0 (aberta) a 1 (fechada) achata a palma, abre e polegar giram o polegar. (ind: aceito por compatibilidade, ignorado.)
export function criarMao(M, cor) {
  const s = M.c * (M.corpo === 'crianca' ? 1.1 : 1) * 1.25, raiz = grupo('mao');
  const palma = elipse(0.034 * s, 0.05 * s, cor, { grad: 'liso' });
  palma.position.set(0, -0.045 * s, 0);
  const polegar = pivo(0.02 * s, -0.025 * s, [retangulo(0.02 * s, 0.042 * s, cor, { ancora: [0.5, 1], raio: 0.01 * s, grad: 'liso' })]);
  polegar.position.z = 0.0004;
  raiz.add(palma, polegar);
  const aplicar = ({ curl = 0.3, abre = 0, polegar: pg = 0 } = {}) => {
    palma.scale.set(1 - 0.08 * curl, 1 - 0.12 * curl, 1);
    polegar.rotation.z = rad(20 + abre * 35 - curl * 14 + pg);
  };
  aplicar();
  return { raiz, aplicar, palma };
}

// ---------- sapato simples: sola e cabedal em formas arredondadas ----------
// Origem no tornozelo, ponta para +x. tipo: 'tenis' | 'social' | 'bota'. Sem cadarço, ilhós, gola nem brilho: duas formas, como a referência.
// A geometria do contato com o chão (calcanhar em -0,062 s, ponta em 0,228 s, base em -tornozelo) é a que baixoDoPe() e o andar por IK usam.
export function criarSapato(M, { cor, solado = 'branco', tipo = 'tenis' } = {}) {
  const s = M.pe ?? M.c, h = M.tornozelo, t = tons(cor);
  const so = (tipo === 'social' ? 0.012 : tipo === 'bota' ? 0.03 : 0.024) * s;
  const a = (tipo === 'bota' ? 0.13 : 0.05) * s;
  const raiz = grupo('sapato');
  const solaCor = tom(solado);
  const sola = caminho([['m', -0.064 * s, -h + 0.004 * s], ['l', -0.066 * s, -h + so], ['l', 0.205 * s, -h + so], ['q', 0.232 * s, -h + so * 0.9, 0.228 * s, -h + so * 0.4], ['q', 0.222 * s, -h, 0.196 * s, -h], ['l', -0.05 * s, -h], ['z']], solaCor, { grad: 'liso' });
  sola.position.z = -0.0004;
  const cima = caminho([
    ['m', -0.058 * s, -h + so * 0.8], ['l', 0.15 * s, -h + so * 0.8],
    ['q', 0.214 * s, -h + so * 0.8, 0.2 * s, -h + so + 0.034 * s], ['q', 0.19 * s, -h + so + 0.064 * s, 0.1 * s, -h + so + 0.07 * s],
    ['l', 0.034 * s, a], ['l', -0.052 * s, a], ['q', -0.082 * s, -0.01 * s, -0.058 * s, -h + so * 0.8], ['z'],
  ], cor, { grad: 'v', forca: 0.25 });
  raiz.add(sola, cima);
  return raiz;
}
