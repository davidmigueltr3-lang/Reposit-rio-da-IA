// Cabeça da família `pessoas` (v5, apoio de ativos/pessoas.js): rosto de desenho infantil limpo, como o quadro de referência do estilo.
// (A v4, de olhos pequenos e cabeça de 5 cabeças, foi chamada de 'boneco assassino'; a v3 detalhada, de 'palhaço'.)
// REGRAS DO ROSTO (cada uma tem um motivo, ver CONTRATO.md "Linguagem de design das pessoas"):
//   - cabeça: quase quadrada de cantos redondos (superelipse), cor da pele, UMA sombra suave atrás. Sem luz de testa nem sombra de queixo.
//   - olhos: GRANDES e brancos (raio 0,32 da meia-largura da cabeça), quase se tocando, com uma pupila preta pequena (0,42 do olho) olhando para a frente; o de longe 10%
//     menor. Sem brilho, cílio, pálpebra nem sobrancelha (a expressão vem do olhar, da piscada e da boca).
//   - nariz: uma cunha arredondada, um tom mais escura que a pele, ENTRE os olhos e abaixo deles, DENTRO da silhueta.
//   - boca: um traço curvo pequeno e escuro (sorriso, aberta, "o" ou neutra), sob o nariz. Sem lábios, dentes, língua, rubor nem sardas.
//   - orelha: um oval da cor da pele, sem miolo. Cabelo: UMA cor chapada (os acessórios têm a deles), sem fios, sem faixa de luz.
// Coordenadas da cabeça: origem no centro da cabeça, a pessoa olha para +x (vista de 3/4). A linha do cabelo fica acima do topo dos olhos (y > 0,66 ry para x > 0).
// Camadas (Zc): cabelo atrás 0,5 · cabeça 11 · orelha 12 · nariz 12,6 · olhos 13 · boca 13,1 · cabelo da frente 14 · chapéu 15 · óculos 16.
import { COR, tons, mistura } from '../kit/cor.js';
import { retangulo, elipse, circulo, poligono, caminho, anel, grupo, pivo, rad } from '../kit/forma.js';
import { recortar } from '../kit/detalhe.js';
import { Zc, comZ, tom, tomCabelo, meioTom, lum, lerp, tira, membro } from './pessoas_forma.js';

export function pontosCabeca(rx, ry, queixo = 0.05, N = 2.6) {
  const pts = []; // superelipse: quase quadrada, cantos redondos (homem mais quadrada, com queixo largo; mulher mais redonda)
  for (let i = 0; i < 72; i++) {
    const a = (i / 72) * Math.PI * 2, c = Math.cos(a), sn = Math.sin(a);
    let x = rx * Math.sign(c) * Math.pow(Math.abs(c), 2 / N), y = ry * Math.sign(sn) * Math.pow(Math.abs(sn), 2 / N);
    if (sn < 0) x *= 1 - queixo * Math.pow(-sn, 1.7);
    pts.push([x, y]);
  }
  return pts;
}
export const arcoPts = (rx, ry, a0, a1, n, esc = 1) => Array.from({ length: n + 1 }, (_, i) => { const a = rad(a0 + ((a1 - a0) * i) / n); return [Math.cos(a) * rx * esc, Math.sin(a) * ry * esc]; });

const LINHA_CURTA = [[-0.64, -0.52], [-0.56, -0.1], [-0.52, 0.4], [-0.1, 0.7], [0.4, 0.76], [0.8, 0.74], [1.0, 0.66]];
const LINHA_LONGA = [[-0.72, -0.86], [-0.6, -0.5], [-0.52, 0.2], [-0.1, 0.7], [0.4, 0.76], [0.8, 0.74], [1.0, 0.66]];
const LINHA_TOPETE = [[-0.64, -0.52], [-0.56, -0.1], [-0.5, 0.45], [-0.1, 0.72], [0.3, 0.78], [0.7, 0.78], [1.0, 0.7]];

// capa de cabelo: UMA forma chapada (arco por cima da cabeça + linha do cabelo)
function tampa(C, t, { ate = 218, esp = 1.1, linha = LINHA_CURTA } = {}) {
  const { rx, ry } = C;
  return poligono([...arcoPts(rx, ry, 18, ate, 18, esp), ...linha.map(([x, y]) => [x * rx, y * ry])], t, { grad: 'liso' });
}

export const ESTILOS_CABELO = ['careca', 'curto', 'longo', 'coque', 'cacheado', 'trancas', 'rabo', 'topete', 'lenco', 'bone'];

// cabelo(estilo, C) -> { tras, frente, oscila } (malhas com z absoluto). C: { rx, ry, s, t (tom), pt (tom da peça) }. Tudo em uma cor chapada.
export function cabelo(estilo, C) {
  const { rx, ry, s, t } = C, tras = [], frente = [], oscila = [];
  const P = (x, y) => [x * rx, y * ry];
  switch (estilo) {
    case 'careca':
      break;
    case 'curto': {
      frente.push(comZ(tampa(C, t), 14)); // (a orelha do homem é desenhada POR CIMA do cabelo, ver criarCabeca)
      const mecha = elipse(0.34 * rx, 0.13 * ry, t, { grad: 'liso' }); // mecha da frente: desenha a franja, como o cabelo da referência
      mecha.position.set(0.62 * rx, 0.8 * ry, Zc(14.2)); mecha.rotation.z = rad(-16);
      frente.push(mecha);
      break;
    }
    case 'longo': {
      const pts = [[0.15, 1.05], [-0.4, 1.2], [-0.95, 0.95], [-1.3, 0.3], [-1.45, -0.5], [-1.45, -1.3], [-1.55, -2.0], [-1.45, -2.5], [-1.0, -2.65], [-0.5, -2.55], [-0.15, -2.2], [0.05, -1.6], [0.18, -1.0], [0.32, -0.7]].map(([x, y]) => P(x, y));
      const costas = poligono(pts, t, { grad: 'liso' });
      costas.position.set(0.1 * rx, -0.6 * ry, Zc(0.5));
      const no = pivo(-0.1 * rx, 0.6 * ry, [costas]);
      tras.push(no);
      oscila.push({ no, amp: 3.2, hz: 1, fase: 0.3, atraso: 0.12 });
      frente.push(comZ(tampa(C, t, { linha: LINHA_LONGA, ate: 224 }), 14));
      break;
    }
    case 'coque': {
      frente.push(comZ(tampa(C, t), 14));
      const coque = circulo(0.4 * rx, t, { grad: 'liso' });
      coque.position.set(-0.5 * rx, 1.1 * ry + 0.02 * rx, Zc(14.3));
      frente.push(coque);
      break;
    }
    case 'cacheado': {
      const nb = 8, cx = -0.2 * rx, cy = 0.4 * ry, ax = 1.15 * rx, ay = 0.95 * ry;
      for (let i = 0; i < nb; i++) {
        const a = lerp(-20, 205, i / (nb - 1)), r = 0.4 * rx;
        const cacho = circulo(r, t, { grad: 'liso' });
        cacho.position.set(cx + Math.cos(rad(a)) * ax, cy + Math.sin(rad(a)) * ay, Zc(0.3) + i * 0.0003);
        tras.push(cacho);
      }
      frente.push(comZ(tampa(C, t, { esp: 1.05 }), 14));
      break;
    }
    case 'trancas': {
      frente.push(comZ(tampa(C, t), 14));
      const trancaCadeia = (x, y, rot, segs, zBase) => {
        const seg = 0.07 * s;
        let ultimo = null, raizT = null;
        const links = [];
        for (let i = 0; i < segs; i++) {
          const w = lerp(0.075, 0.05, i / Math.max(1, segs - 1)) * s;
          const el = elipse(w / 2, seg * 0.66, t, { y: -seg * 0.5, rot: i % 2 ? 22 : -22, grad: 'liso' });
          el.position.z = 0.0003 * i;
          const nodo = pivo(0, i === 0 ? 0 : -seg, [el]);
          if (ultimo) ultimo.add(nodo); else raizT = nodo;
          ultimo = nodo; links.push(nodo);
        }
        const conta = circulo(0.026 * s, tom(C.pt), { y: -seg * 0.95, grad: 'liso' });
        conta.position.z = 0.0003 * segs;
        ultimo.add(conta);
        raizT.position.set(x, y, Zc(zBase));
        raizT.rotation.z = rad(rot);
        links.forEach((n, i) => oscila.push({ no: n, amp: 5.5, hz: 1, fase: 0.2, atraso: 0.07 * (i + 1), base: i === 0 ? rot : 0 }));
        return raizT;
      };
      tras.push(trancaCadeia(-0.95 * rx, -0.1 * ry, -14, 5, 0.5));
      frente.push(trancaCadeia(-0.3 * rx, -0.9 * ry, 8, 5, 9.6));
      break;
    }
    case 'rabo': {
      frente.push(comZ(tampa(C, t), 14));
      const nos = [];
      let ult = null, raizR = null;
      const comps = [[0.13, [[0, 0.1], [0.4, 0.092], [1, 0.07]]], [0.12, [[0, 0.07], [0.5, 0.062], [1, 0.045]]], [0.1, [[0, 0.045], [0.6, 0.04], [1, 0.012]]]];
      comps.forEach(([len, est], i) => {
        const m = membro(len * s * 1.25, est.map(([tt, w]) => [tt, w * s]), t, { forca: 0, sombra: false });
        const nodo = pivo(0, i === 0 ? 0 : -comps[i - 1][0] * s * 1.25 + 0.01 * s, [m]);
        if (ult) ult.add(nodo); else raizR = nodo;
        ult = nodo; nos.push(nodo);
      });
      raizR.position.set(-1.0 * rx, 0.5 * ry, Zc(0.5));
      raizR.rotation.z = rad(34);
      tras.push(raizR);
      nos.forEach((n, i) => oscila.push({ no: n, amp: 9, hz: 1, fase: 0.5, atraso: 0.09 * (i + 1), base: i === 0 ? 34 : 6 }));
      const elast = circulo(0.034 * s, tom(C.pt), { grad: 'liso' });
      elast.position.set(-0.98 * rx, 0.5 * ry, Zc(14.2));
      frente.push(elast);
      break;
    }
    case 'topete': {
      frente.push(comZ(tampa(C, t, { linha: LINHA_TOPETE }), 14));
      const topete = elipse(0.98 * rx, 0.4 * ry, t, { grad: 'liso' });
      topete.position.set(0.4 * rx, 1.04 * ry, Zc(14.2)); topete.rotation.z = rad(-24);
      frente.push(topete);
      break;
    }
    case 'lenco': {
      const pt = tom(C.pt);
      frente.push(comZ(poligono([...arcoPts(rx, ry, 14, 198, 18, 1.1), ...[[-0.86, -0.34], [-0.3, 0.1], [0.0, 0.5], [0.4, 0.56], [0.98, 0.54]].map(([x, y]) => P(x, y))], pt, { grad: 'liso' }), 14));
      frente.push(comZ(circulo(0.17 * rx, pt, { x: -1.08 * rx, y: -0.02 * ry, grad: 'liso' }), 14.2));
      for (const [rot, k] of [[-10, 0], [26, 1]]) {
        const cauda = pivo(-1.1 * rx, -0.04 * ry, [poligono([[0, 0.05 * s], [-0.1 * s, -0.09 * s], [-0.06 * s, -0.21 * s], [0.04 * s, -0.11 * s]], pt, { grad: 'liso' })], { rot });
        cauda.children[0].position.z = Zc(0.5);
        tras.push(cauda);
        oscila.push({ no: cauda, amp: 9, hz: 1, fase: 0.6 * k, atraso: 0.1 + 0.05 * k, base: rot });
      }
      break;
    }
    case 'bone': {
      const pt = tom(C.pt);
      tras.push(comZ(poligono([[-0.95, 0.25], [-1.04, -0.5], [-0.68, -0.64], [-0.46, 0.2]].map(([x, y]) => P(x, y)), t, { grad: 'liso' }), 0.5));
      frente.push(comZ(poligono([...arcoPts(rx, ry, 16, 188, 18, 1.1), ...[[-0.82, 0.1], [0.0, 0.5], [0.7, 0.54], [1.0, 0.54]].map(([x, y]) => P(x, y))], pt, { grad: 'liso' }), 15));
      frente.push(comZ(poligono([[0.5, 0.62], [1.1, 0.6], [1.72, 0.3], [1.74, 0.1], [1.12, 0.26], [0.5, 0.4]].map(([x, y]) => P(x, y)), tons(pt.sombra), { grad: 'liso' }), 15.1));
      break;
    }
    default:
      break;
  }
  for (const lista of [tras, frente]) lista.forEach((m, i) => { if (m.isMesh) m.position.z += i * 0.00025; });
  return { tras, frente, oscila };
}

// ---------- acessórios de cabeça (formas chapadas, sem brilho) ----------
export function aderecoCabeca(nome, C) {
  const { rx, ry } = C, L = [];
  const c1 = tom(C.cor), c2 = tom(C.cor2);
  const p = (m, z) => { L.push({ onde: 'cabeca', malha: comZ(m, z) }); };
  const olhoP = [C.ex[0] * rx, C.ey * ry], olhoL = [C.ex[1] * rx, C.ey * ry];
  switch (nome) {
    case 'oculos': { // dois aros finos, a ponte e a haste
      const cor = tom(C.armacao || 'grafite');
      for (const [[x, y], k] of [[olhoP, 1], [olhoL, 0.82]]) {
        const aro = anel(C.er * 1.28, C.er * 1.58, cor, { grad: 'liso' });
        aro.scale.set(k, 1, 1);
        p(grupo('lente', [aro], { x, y }), 16);
      }
      p(tira((C.ex[1] - C.ex[0]) * rx * 0.34, 0.03 * ry, cor, { x: (olhoP[0] + olhoL[0]) / 2 + 0.02 * rx, y: olhoP[1] + 0.02 * ry, grad: 'liso' }), 16.05);
      p(tira(0.9 * rx, 0.04 * ry, cor, { x: -0.55 * rx, y: olhoP[1] + 0.02 * ry, grad: 'liso' }), 15.9);
      break;
    }
    case 'oculos-protecao': { // tira atrás da orelha e uma lente translúcida em volta dos olhos
      p(tira(1.0 * rx, 0.18 * ry, COR.grafite, { x: -0.78 * rx, y: C.ey * ry, grad: 'liso' }), 15.8);
      p(elipse(0.98 * rx, 0.42 * ry, COR.ciano, { x: 0.3 * rx, y: C.ey * ry, op: 0.25, grad: 'liso' }), 16.2);
      p(anel(0.94 * rx, 1.02 * rx, COR.grafite, { x: 0.3 * rx, y: C.ey * ry, esc: [1, 0.44], grad: 'liso' }), 16.1);
      break;
    }
    case 'capacete': { // capacete de obra: cúpula e aba
      p(poligono([...arcoPts(1.14 * rx, 1.02 * ry, 0, 180, 24)].map(([x, y]) => [x + 0.02 * rx, y + 0.5 * ry]), c2, { grad: 'liso' }), 15);
      p(tira(2.7 * rx, 0.16 * ry, tons(c2.sombra), { x: 0.25 * rx, y: 0.52 * ry, grad: 'liso' }), 15.1);
      break;
    }
    case 'quepe': {
      p(tira(2.2 * rx, 0.7 * ry, c2, { x: -0.04 * rx, y: 0.92 * ry, raio: 0.2 * ry, grad: 'liso' }), 15);
      p(poligono([[0.5 * rx, 0.62 * ry], [1.2 * rx, 0.58 * ry], [1.62 * rx, 0.44 * ry], [1.5 * rx, 0.36 * ry], [0.5 * rx, 0.5 * ry]], COR.tinta, { grad: 'liso' }), 15.2);
      break;
    }
    case 'toque': { // chapéu de cozinheiro
      const b = COR.branco;
      p(tira(1.9 * rx, 0.42 * ry, b, { x: 0, y: 0.66 * ry, grad: 'liso' }), 15);
      [[-0.55, 1.42, 0.6], [0.55, 1.42, 0.6], [0.0, 1.78, 0.72], [0.0, 1.12, 0.72]].forEach(([x, y, r], i) => p(circulo(r * rx, b, { x: x * rx, y: y * ry, grad: 'liso' }), 15.05 + i * 0.01));
      break;
    }
    case 'capacete-astronauta': {
      p(circulo(1.55 * rx, COR.branco, { x: -0.02 * rx, y: 0.02 * ry, op: 0.18, grad: 'liso' }), 15);
      p(anel(1.43 * rx, 1.6 * rx, COR.branco, { x: -0.02 * rx, y: 0.02 * ry, grad: 'liso' }), 15.1);
      p(tira(2.6 * rx, 0.24 * ry, COR.cinza, { x: -0.02 * rx, y: -1.38 * ry, raio: 0.08 * ry, grad: 'liso' }), 15.3);
      break;
    }
    case 'fones': { // arco fino por cima da cabeça até a concha na orelha (nunca um anel fechado: lia como capacete de astronauta)
      const ext = arcoPts(0.97 * rx, 1.22 * ry, 60, 180, 14), int = arcoPts(0.97 * rx, 1.22 * ry, 60, 180, 14, 0.94).reverse();
      p(poligono([...ext, ...int].map(([x, y]) => [x, y - 0.1 * ry]), c1, { grad: 'liso' }), 15);
      p(circulo(0.2 * rx, c1, { x: -0.92 * rx, y: -0.1 * ry, grad: 'liso' }), 15.2);
      break;
    }
    case 'brincos':
      p(circulo(0.07 * rx, tons(COR.amarelo.base), { x: -0.9 * rx, y: -0.32 * ry, grad: 'liso' }), 12.2);
      break;
    default:
      break;
  }
  return L;
}

// ---------- a cabeça inteira ----------
// criarCabeca(M, pele, o) -> { raiz, aplicar(estado), oscila, olhos, sobr, extras }
// estado do rosto: { piscar (0..1), boca, olhar: [gx, gy], sobr (-1..1), sobrAng }
export function criarCabeca(M, pele, o = {}) {
  const { rx, ry, c: s } = M;
  const crianca = M.corpo === 'crianca';
  const raiz = grupo('cabeca');
  const H = tomCabelo(o.cabelo.cor);
  const homem = M.genero === 'm', pts = crianca ? pontosCabeca(rx, ry, 0.05, 2.6) : homem ? pontosCabeca(rx, ry, 0.025, 3.3) : pontosCabeca(rx, ry, 0.09, 2.4);
  const L = { ex: [-0.12, 0.58], ey: 0.24, er: (crianca ? 0.3 : homem ? 0.255 : 0.285) * rx }; // layout do rosto (x em unidades de rx, y em ry, raio do olho absoluto)

  // crânio: uma cor e UMA sombra suave atrás (o mesmo lado de sombra do tronco e dos membros)
  const cranio = recortar(poligono(pts, pele, { grad: 'v', forca: 0.1 }), [elipse(0.42 * rx, 0.95 * ry, tons(mistura(pele.base, pele.sombra, 0.2)), { x: -1.0 * rx, y: -0.1 * ry, grad: 'liso' })]);
  raiz.add(comZ(cranio, 11));

  // orelha: um oval da cor da pele, sem miolo
  const orelha = elipse((homem ? 0.12 : 0.1) * rx, (homem ? 0.19 : 0.16) * ry, tons(mistura(pele.base, pele.sombra, 0.22)), { grad: 'liso' });
  orelha.position.set(homem ? -0.64 * rx : -0.9 * rx, -0.1 * ry, Zc(homem ? 14.15 : 12)); // no homem a orelha fica por cima do cabelo curto
  raiz.add(orelha);

  // nariz: uma cunha arredondada, um tom mais escura que a pele, entre os olhos e abaixo deles, dentro da silhueta
  const nariz = elipse(0.12 * rx * (crianca ? 0.9 : homem ? 1.18 : 0.92), 0.19 * ry * (crianca ? 0.9 : homem ? 1.15 : 0.92), tons(mistura(pele.base, pele.sombra, 0.3)), { grad: 'liso' });
  nariz.position.set(0.34 * rx, -0.1 * ry, Zc(12.6));
  nariz.rotation.z = rad(18);
  raiz.add(nariz);

  // olhos: grandes e brancos, pupila preta pequena olhando para a frente (sem brilho); fechado = um traço curvo
  const criarOlho = (x, k) => {
    const a = L.er * k, b = L.er * k;
    const gaze = grupo('olhar', [circulo(a * 0.5, COR.tinta, { grad: 'liso' })]);
    const aberto = grupo('aberto', [elipse(a, b, tons(COR.branco), { grad: 'liso' }), gaze]);
    const fechado = grupo('fechado', [caminho([['m', -a * 0.8, 0], ['q', 0, -b * 0.9, a * 0.8, 0], ['q', 0, -b * 0.36, -a * 0.8, 0], ['z']], COR.tinta, { grad: 'liso' })]);
    fechado.visible = false;
    const g = grupo('olho', [aberto, fechado], { x, y: L.ey * ry });
    comZ(g, 13);
    return { g, aberto, fechado, gaze, a, b };
  };
  const olhos = [criarOlho(L.ex[0] * rx, 1), criarOlho(L.ex[1] * rx, 0.9)];
  olhos.forEach((e) => raiz.add(e.g));

  // sem sobrancelhas (o quadro de referência não tem; a expressão vem do olhar, da piscada e da boca)
  const sobr = [];

  // bocas (troca de peças): sorriso, aberta, "o" e neutra, todas pequenas e escuras, sob o nariz
  const lab = tons(mistura(pele.sombra, COR.vermelho.sombra, 0.55));
  const mx = 0.22 * rx, my = (crianca ? -0.5 : -0.52) * ry, w = 0.27 * rx * (crianca ? 0.9 : 1), hh = 0.07 * ry;
  const sorriso = grupo('sorriso', [caminho([['m', -w, 0.02 * ry], ['q', 0, -hh * 3.4, w, 0.02 * ry], ['q', 0, -hh * 1.0, -w, 0.02 * ry], ['z']], lab, { grad: 'liso' })]);
  const aberta = grupo('aberta', [caminho([['m', -w, 0.03 * ry], ['q', 0, -hh * 0.4, w, 0.03 * ry], ['q', 0, -hh * 5.4, -w, 0.03 * ry], ['z']], lab, { grad: 'liso' })]);
  const oBoca = grupo('o', [elipse(0.085 * rx, 0.1 * ry, lab, { grad: 'liso' })]);
  const neutra = grupo('neutra', [tira(w * 1.3, 0.04 * ry, lab, { raio: 0.02 * ry, grad: 'liso' })]);
  const bocas = { sorriso, aberta, o: oBoca, neutra };
  const boca = grupo('boca', [sorriso, aberta, oBoca, neutra], { x: mx, y: my });
  aberta.visible = false; oBoca.visible = false; neutra.visible = false;
  raiz.add(comZ(boca, 13.1));

  // barba e bigode (só quando pedidos): formas chapadas na cor do cabelo, sob a boca
  const corBarba = tons(mistura(H.base, COR.tinta.base, 0.25));
  if (o.barba === 'barba') raiz.add(comZ(poligono([[-0.78, -0.02], [-0.84, -0.5], [-0.55, -0.88], [0.1, -1.0], [0.6, -0.86], [0.88, -0.56], [0.8, -0.4], [0.55, -0.66], [0.2, -0.76], [-0.2, -0.66], [-0.52, -0.38], [-0.62, -0.02]].map(([x, y]) => [x * rx, y * ry]), corBarba, { grad: 'liso' }), 12.8));
  if (o.barba === 'bigode' || o.barba === 'barba') raiz.add(comZ(elipse(0.27 * rx, 0.065 * ry, corBarba, { x: 0.22 * rx, y: -0.33 * ry, rot: -4, grad: 'liso' }), 13.05));

  // cabelo e acessórios
  const C = { rx, ry, s, t: H, pt: tom(o.cabelo.corPeca, 'vermelho'), pele, ex: L.ex, ey: L.ey, er: L.er, homem };
  const pelo = cabelo(o.cabelo.estilo, C);
  pelo.tras.forEach((m) => raiz.add(m));
  pelo.frente.forEach((m) => raiz.add(m));
  const extras = [];
  for (const nome of o.aderecosCabeca || []) for (const a of aderecoCabeca(nome, { rx, ry, s, cor: o.roupaCor, cor2: o.roupaCor2, armacao: o.armacao, ex: L.ex, ey: L.ey, er: L.er })) { raiz.add(a.malha); extras.push(a); }

  // estado do rosto (função pura: só visible, position, rotation, scale)
  const aplicar = ({ piscar = 0, boca: b = 'sorriso', olhar = [0, 0], sobr: sb = 0, sobrAng = 0 } = {}) => {
    const fechado = piscar > 0.55;
    for (const e of olhos) {
      e.aberto.visible = !fechado; e.fechado.visible = fechado;
      e.aberto.scale.y = Math.max(0.3, 1 - 1.2 * piscar);
      e.gaze.position.set((0.3 + olhar[0] * 0.25) * e.a, olhar[1] * e.b * 0.22, 0.0006); // z acima do branco do olho: sem ele a pupila some
    }
    for (const k of Object.keys(bocas)) bocas[k].visible = k === b;
  };
  aplicar();
  return { raiz, aplicar, oscila: pelo.oscila, olhos, sobr, extras };
}
