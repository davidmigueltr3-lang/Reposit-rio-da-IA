// Cenário LIMPO da cena "rua viva": fachadas, cidade ao fundo, asfalto e calçada, desenhados para o QUADRO (e não tirados prontos da biblioteca).
// Por quê: a biblioteca de cidades é feita para mostrar o máximo de detalhe de cada prédio (placas de luzes que leem como semáforo, ares-condicionados,
// lanternas, janelas em grades sorteadas que invadem o prédio ao lado). Num quadro com assunto (duas pessoas andando) isso compete com o assunto.
// REGRAS DESTE CENÁRIO (hierarquia de foco):
//   1. O assunto leva o contraste e a saturação; o fundo RECUA por névoa (mistura com a cor do ar, mais forte quanto mais longe), por valor e por
//      ter poucas formas grandes.
//   2. Cada fachada tem só: corpo com sombra de lado, térreo, vitrine, porta, toldo, cornija e uma fileira de janelas ALINHADAS dentro do prédio
//      (margem fixa, mesma largura, mesmo passo). Nada de placa, ar-condicionado, lanterna ou sacada.
//   3. Janelas em tamanho de gente (1,1 x 1,45 m) e em lotes de uma malha só (lote): barato e sem recorte por stencil, então sem colisão de
//      referência de stencil com as pessoas e os carros.
//   4. Todo corpo se estende para baixo da base: o zoom da câmera desloca um plano em relação ao outro e nunca pode mostrar uma fresta de céu.
import { COR, FUNDO, tons, mistura, retangulo, circulo, poligono, grupo, aleatorio, pilha, R, lote, claro, escuro, CONCRETO, ASFALTO } from '../ativos/cidades_base.js';

// mistura uma cor com a cor do ar: f = 0 cor pura, 1 cor do ar (perspectiva atmosférica)
export const nevoa = (cor, ar, f) => tons(mistura(cor.base || cor, ar, f));

// ---------------------------------------------------------------- fachadas do outro lado da rua (base em y = 0 do grupo)
export function fachadasLimpas(P, { x0, x1, semente = 1, haze = 0.42 }) {
  const Rn = aleatorio(semente), g = grupo('fachadas'), add = pilha(g, 0.0004);
  const pal = [COR.roxo, COR.anil, COR.coral, COR.azul, COR.magenta], toldos = [COR.coral, COR.turquesa, COR.amarelo, COR.rosa];
  const T = (c, f = haze) => nevoa(c, P.ar, f);
  const molduras = [], acesas = [], apagadas = [], peitoris = [], portas = [];
  const luz = T(COR.amarelo, 0.62), vidro = T({ base: mistura(COR.azul.base, COR.ciano.base, 0.5) }, 0.5); // vidro aceso: amarelo já esmaecido pela névoa, para não gritar mais que as pessoas // vidro: quente se aceso, céu refletido se apagado
  let x = x0;
  const predios = [];
  while (x < x1) {
    // um andar (loja) ou dois (loja + sobrado): deixa o céu e a cidade de trás aparecerem acima das lojas
    const w = Rn.faixa(7.5, 11), pisos = Rn.sim(0.45) ? 2 : 1, hg = 3.0, h = pisos === 2 ? hg + 2.5 + 0.45 : hg + 0.95;
    const cx = x + w / 2, c = pal[Math.floor(Rn.n() * pal.length) % pal.length], t = T(c);
    const moldura = tons(mistura(t.sombra, '#FFFFFF', 0.12));
    predios.push({ cx, w, h });
    add(retangulo(w, h + 3, t, { x: cx, y: -3, ancora: [0.5, 0], grad: 'h', forca: 0.28 }));
    add(retangulo(w * 0.22, h + 3, tons(t.sombra), { x: cx + w * 0.39, y: -3, ancora: [0.5, 0], grad: 'liso', op: 0.4 })); // sombra do lado de lá
    add(retangulo(w, hg, tons(t.sombra), { x: cx, y: 0, ancora: [0.5, 0], grad: 'liso', op: 0.2 })); // térreo mais fundo
    add(retangulo(w * 1.04, 0.28, tons(t.luz), { x: cx, y: h - 0.28, ancora: [0.5, 0], grad: 'liso' })); // cornija
    add(retangulo(w * 1.02, 0.1, tons(t.sombra), { x: cx, y: h - 0.38, ancora: [0.5, 0], grad: 'liso', op: 0.45 }));
    // térreo: vitrine, porta e toldo
    const vw = w - 3.8, vx = x + 0.7, acesa = Rn.sim(0.55);
    molduras.push({ x: vx - 0.07, y: 0.43, w: vw + 0.14, h: 1.64, cor: moldura });
    (acesa ? acesas : apagadas).push({ x: vx, y: 0.5, w: vw, h: 1.5, cor: acesa ? luz : vidro });
    portas.push({ x: x + w - 2.0, y: 0, w: 1.05, h: 2.2, cor: tons(mistura(t.sombra, FUNDO.noite, 0.3)) });
    portas.push({ x: x + w - 1.83, y: 1.0, w: 0.71, h: 1.0, cor: acesa ? luz : vidro });
    const ac = T(Rn.escolher(toldos), haze * 1.15);
    add(retangulo(vw + 0.6, 0.5, ac, { x: vx + vw / 2, y: 2.25, ancora: [0.5, 0], grad: 'v', forca: 0.4 }));
    add(retangulo(vw + 0.6, 0.09, tons(ac.sombra), { x: vx + vw / 2, y: 2.25, ancora: [0.5, 0], grad: 'liso', op: 0.7 }));
    // janelas do sobrado: alinhadas, com margem fixa, mesma largura e passo
    if (pisos === 2) {
      const cols = Math.max(2, Math.floor((w - 1.8) / 2.4)), passo = (w - 1.8) / cols, jw = 1.1, jh = 1.4;
      for (let k = 0; k < cols; k++) {
        const jx = x + 0.9 + passo * k + (passo - jw) / 2, jy = hg + 0.55;
        molduras.push({ x: jx - 0.07, y: jy - 0.07, w: jw + 0.14, h: jh + 0.14, cor: moldura });
        (Rn.sim(0.55) ? acesas : apagadas).push({ x: jx, y: jy, w: jw, h: jh, cor: null });
        peitoris.push({ x: jx - 0.1, y: jy - 0.15, w: jw + 0.2, h: 0.09, cor: tons(t.luz) });
      }
    }
    x += w + (Rn.sim(0.25) ? Rn.faixa(3.0, 5.0) : Rn.faixa(0.4, 1.4));
  }
  for (const j of acesas) if (!j.cor) j.cor = luz;
  for (const j of apagadas) if (!j.cor) j.cor = vidro;
  add(lote(molduras, { forca: 0.05 }));
  add(lote(peitoris, { forca: 0.05 }));
  add(lote(portas, { forca: 0.2 }));
  add(lote(acesas, { forca: 0.3 }));
  add(lote(apagadas, { forca: 0.3 }));
  return { raiz: g, predios };
}

// ---------------------------------------------------------------- cidade ao fundo: silhuetas com névoa, quase sem janela
export function skylineLimpo(P, { x0, x1, semente = 1, haze = 0.6, wmin = 3.5, wmax = 7, hmin = 3.5, hmax = 9, janelas = false, antenas = true }) {
  const Rn = aleatorio(semente), g = grupo('skyline'), add = pilha(g, 0.0004);
  const pal = [COR.roxo, COR.anil, COR.magenta, COR.azul, COR.coral];
  const T = (c) => nevoa(c, P.ar, haze);
  const apagadas = [], acesas = [];
  let x = x0;
  while (x < x1) {
    const w = Rn.faixa(wmin, wmax), h = Rn.faixa(hmin, hmax), cx = x + w / 2, t = T(pal[Math.floor(Rn.n() * pal.length) % pal.length]);
    add(retangulo(w, h + 4, t, { x: cx, y: -4, ancora: [0.5, 0], grad: 'h', forca: 0.25 }));
    add(retangulo(w * 0.24, h + 4, tons(t.sombra), { x: cx + w * 0.38, y: -4, ancora: [0.5, 0], grad: 'liso', op: 0.35 }));
    const topo = Rn.n();
    if (topo < 0.25) add(retangulo(w * 0.55, 0.9, tons(t.luz), { x: cx, y: h, ancora: [0.5, 0], grad: 'liso' })); // casa de máquinas
    else if (topo < 0.45 && antenas) add(retangulo(0.1, 1.6, tons(t.sombra), { x: cx + w * 0.2, y: h, ancora: [0.5, 0], grad: 'liso' }));
    else add(retangulo(w * 1.03, 0.22, tons(t.luz), { x: cx, y: h - 0.22, ancora: [0.5, 0], grad: 'liso' }));
    if (janelas) {
      const cols = Math.max(1, Math.floor((w - 1.2) / 1.3)), pass = (w - 1.2) / cols;
      for (let r = 0; r < Math.floor((h - 1.2) / 1.6); r++) for (let k = 0; k < cols; k++) {
        const jx = x + 0.6 + pass * k + (pass - 0.5) / 2, jy = 0.8 + r * 1.6;
        (Rn.sim(0.1) ? acesas : apagadas).push({ x: jx, y: jy, w: 0.5, h: 0.7, cor: Rn.sim(0.1) ? tons(T(COR.amarelo)) : tons(mistura(t.base, P.ar, 0.15)) });
      }
    }
    x += w + Rn.faixa(0, 0.6);
  }
  if (apagadas.length) add(lote(apagadas, { forca: 0.1 }));
  if (acesas.length) { for (const a of acesas) a.cor = tons(T(COR.amarelo)); add(lote(acesas, { forca: 0.25 })); }
  // névoa do chão: uma faixa translúcida na base afunda os prédios no ar (profundidade)
  add(retangulo(x1 - x0, 3.4, tons(P.ar), { x: (x0 + x1) / 2, y: 0, ancora: [0.5, 0], grad: 'v', forca: 0.9, op: 0.32 }));
  return { raiz: g };
}

// ---------------------------------------------------------------- rua e calçada
export function asfaltoLimpo({ x0, x1 }) {
  const W = x1 - x0, g = grupo('asfalto'), add = pilha(g, 0.0004);
  add(R(W, 5.45, ASFALTO, x0, -3, { grad: 'v', forca: 0.3 })); // vai até o meio-fio do outro lado (2,45) e desce atrás da calçada: o zoom não mostra fresta
  add(R(W, 0.5, tons(mistura(ASFALTO.base, COR.roxo.base, 0.2)), x0, 1.95, { grad: 'liso' })); // sombra da calçada do outro lado
  const tr = [];
  for (let x = Math.floor(x0 / 5) * 5; x < x1; x += 5) tr.push({ x: x + 1, y: 1.26, w: 2.6, h: 0.1, cor: tons(mistura(COR.amarelo.base, ASFALTO.base, 0.25)) });
  add(lote(tr, { forca: 0.1 }));
  add(R(W, 0.3, claro(CONCRETO), x0, 2.45, { grad: 'v', forca: 0.3 })); // meio-fio do outro lado
  return { raiz: g };
}

export function calcadaChao({ x0, x1 }) {
  const W = x1 - x0, g = grupo('chao-calcada'), add = pilha(g, 0.0004);
  const piso = tons(mistura(CONCRETO.base, COR.roxo.base, 0.22)); // calçada um pouco mais escura e arroxeada: as pessoas leem melhor contra ela
  add(R(W, 7, piso, x0, -7, { grad: 'v', forca: 0.35 }));
  const juntas = [];
  for (let x = Math.floor(x0 / 2.6) * 2.6; x < x1; x += 2.6) juntas.push({ x, y: -7, w: 0.04, h: 7, cor: tons(mistura(CONCRETO.base, COR.roxo.base, 0.3)) });
  add(lote(juntas, { forca: 0.05 }));
  add(R(W, 0.2, claro(CONCRETO), x0, -0.2, { grad: 'v', forca: 0.3 }));
  add(R(W, 0.2, tons(mistura(COR.cinza.base, FUNDO.noite, 0.3)), x0, 0, { grad: 'v', forca: 0.5 })); // meio-fio
  return { raiz: g };
}
