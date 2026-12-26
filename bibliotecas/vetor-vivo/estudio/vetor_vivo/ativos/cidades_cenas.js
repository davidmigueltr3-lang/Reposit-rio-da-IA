// Cenários em CAMADAS da família "cidades": skyline de dia (manhã, meio-dia, pôr do sol), skyline de noite, bairro completo.
// Cada cena usa cenaEmCamadas (kit/paralaxe.js): cada camada tem profundidade d (0 = ação, > 0 fundo e mais lento, < 0 primeiro plano
// e mais rápido), as camadas de longe ganham bruma (mais claras e menos saturadas), e a câmera NUNCA para (ciclo fechado de 12 s com
// deriva, zoom suave e roll mínimo) com reflexos de lente na direção do sol ou da lua.
//
// Camadas (de longe para perto): ceu d=22 · nuvens d=14 · cidade-longe d=9 · nuvens-baixas d=6 · cidade-meio d=3.5 · cidade-perto d=0
// (e bairro-perto d=0 no bairro) · frente d=-1.2 (copas, fios e aves). Pivôs: nuvens e aves andam em laço; luzes de janela e faróis
// respiram; copas balançam em fila; a câmera desliza e dá zoom por camada.
import {
  COR, FUNDO, tons, mistura, retangulo, circulo, elipse, poligono, caminho, traco, grupo, halo, rad,
  aleatorio, pilha, R, Rb, lote, grade, janelasRicas, faixasDePiso, corpo, cornija, claro, escuro, nevoa,
  blobs, pontos, estrela4, haloEmAneis, recortar, arco, brilho, volume, ease, frac, pulso, farol, lim, laco, curvaQ, fio,
  cameraCiclo, cenaEmCamadas, reflexosDeLente, CONCRETO, ASFALTO, VIDRO_DIA, VIDRO_NOITE, fumaca,
} from './cidades_base.js';
import { arCondicionado, sacada, toldo, tubo, placa, lanterna, caixaDagua, antena, paineisSolares, jardineira, degraus } from './cidades_detalhes.js';
import { PREDIOS_A } from './cidades_predios.js';
import { PREDIOS_B } from './cidades_predios2.js';
import { naPaleta } from '../kit/cor.js'; // cor escrita direto segue a paleta do humor (kit/humor.js)
import { marcarCamada } from '../kit/camadas.js';

const PREDIOS = { ...PREDIOS_A, ...PREDIOS_B };

// ---------------------------------------------------------------- paletas por hora
const HORAS = {
  dia: { ceu: tons(mistura(FUNDO.dia, COR.azul.base, 0.18)), base: tons(FUNDO.aurora), ar: mistura(FUNDO.papel, FUNDO.dia, 0.55), sol: COR.amarelo, solX: -70, solY: 92, noite: false, escuro: 0, pAcesa: 0.06, paleta: [COR.anil, COR.magenta, COR.laranja, COR.coral, COR.azul, COR.turquesa, COR.roxo, COR.rosa], nuvem: COR.branco, vidro: VIDRO_DIA, rima: COR.amarelo },
  tarde: { ceu: tons(mistura(FUNDO.crepusculo, COR.magenta.base, 0.25)), base: tons(mistura(COR.laranja.base, COR.rosa.base, 0.45)), ar: mistura(COR.rosa.base, COR.laranja.base, 0.5), sol: COR.laranja, solX: 55, solY: 28, noite: false, escuro: 0.22, pAcesa: 0.22, paleta: [COR.roxo, COR.anil, COR.magenta, COR.coral, COR.azul], nuvem: COR.rosa, vidro: tons(mistura(COR.laranja.base, COR.rosa.base, 0.5)), rima: COR.laranja },
  manha: { ceu: tons(mistura(FUNDO.dia, COR.rosa.base, 0.25)), base: tons(mistura(FUNDO.aurora, COR.rosa.base, 0.25)), ar: mistura(FUNDO.aurora, COR.rosa.base, 0.35), sol: COR.amarelo, solX: -88, solY: 22, noite: false, escuro: 0.06, pAcesa: 0.14, paleta: [COR.turquesa, COR.azul, COR.rosa, COR.coral, COR.anil, COR.laranja], nuvem: COR.branco, vidro: VIDRO_DIA, rima: COR.amarelo },
  noite: { ceu: tons(FUNDO.violeta), base: tons(mistura(FUNDO.noite, COR.anil.base, 0.35)), ar: mistura(FUNDO.violeta, COR.anil.base, 0.4), sol: COR.areia, solX: 70, solY: 86, noite: true, escuro: 0.58, pAcesa: 0.5, paleta: [COR.anil, COR.roxo, COR.azul, COR.magenta, COR.turquesa], nuvem: COR.roxo, vidro: VIDRO_NOITE, rima: COR.ciano },
  noiteQuente: { ceu: tons(mistura(FUNDO.noite, COR.magenta.sombra, 0.35)), base: tons(mistura(FUNDO.violeta, COR.coral.base, 0.3)), ar: mistura(FUNDO.violeta, COR.coral.base, 0.35), sol: COR.rosa, solX: -64, solY: 78, noite: true, escuro: 0.55, pAcesa: 0.55, paleta: [COR.roxo, COR.magenta, COR.anil, COR.coral], nuvem: COR.magenta, vidro: VIDRO_NOITE, rima: COR.laranja },
};

// ---------------------------------------------------------------- céu, sol, lua, estrelas, nuvens, aves
// camadas (kit/camadas.js): o céu, o sol e a lua = fundo; bokeh, poeira, estrelas, brilhos e estrela cadente = ambiente
function ceuBase(P, W, semente, { H = 120, Y = 60, solX = P.solX, solY = P.solY, esc = 1 } = {}) {
  const g = marcarCamada(grupo('ceu'), 'fundo'), add = pilha(g, 0.01);
  add(retangulo(W * 2.4, 230 * esc, P.ceu, { x: 0, y: Y, grad: 'v', forca: 0.95, esc: [1, -1] }));
  for (let i = 0; i < 5; i++) { const hh = 90 * esc * (1 - i * 0.18); add(retangulo(W * 2.4, hh, P.base, { x: 0, y: Y * 0.1 - 35 * esc + hh / 2, grad: 'v', forca: 0.7, op: 0.2, esc: [1, -1] })); }
  // bokeh suave de luz no ar (círculos grandes e translúcidos) e poeira brilhante
  add(marcarCamada(pontos(26, semente + 3, [P.ar, P.base.luz, P.sol.luz], { w: W * 1.6, h: H * 0.75, rMin: 1.2 * esc, rMax: 6.5 * esc, op: 0.1, x: 0, y: Y * 0.8 }), 'ambiente'));
  add(marcarCamada(pontos(60, semente + 9, [tons(naPaleta('#FFFFFF'))], { w: W * 1.6, h: H * 0.9, rMin: 0.12 * esc, rMax: 0.45 * esc, op: 0.35, x: 0, y: Y * 0.87 }), 'ambiente'));
  const anim = [];
  if (P.noite) {
    // lua com crateras recortadas, luz de borda, brilho especular e halo em anéis
    const r = 7.5 * esc, lua = grupo('lua', [], { x: solX, y: solY, z: 0.2 });
    lua.add(haloEmAneis(r * 1.3, 6, tons(P.sol.luz), 0.06, { z: -0.05 }));
    lua.add(halo(r * 5.5, P.sol.luz, 0.45, { z: -0.04 }));
    const base = circulo(r, tons(P.sol.sombra), { grad: 'liso' });
    const cr = [[-2.2, 2.0, 1.7], [2.6, -1.4, 2.2], [0.6, 3.5, 1.0], [-3.4, -2.6, 1.3], [3.8, 3.0, 0.9]].map(([x, y, rr]) => elipse(rr * esc, rr * 0.86 * esc, tons(P.sol.sombra), { x: x * esc, y: y * esc, grad: 'd', op: 0.6, z: 0.02 }));
    lua.add(recortar(base, [circulo(r * 0.97, P.sol, { x: -0.35, y: 0.4, grad: 'r', forca: 0.5, z: 0.01 }), ...cr, arco(r * 0.84, r * 0.95, 120, 205, tons(P.sol.luz), { op: 0.8, z: 0.05 })]));
    lua.add(brilho(r * 0.2, { x: -r * 0.4, y: r * 0.45, z: 0.06 }));
    add(lua);
    // estrelas: duas camadas que piscam em contrafase, e brilhos de 4 pontas escalonados
    const e1 = marcarCamada(pontos(150, semente + 21, [tons(naPaleta('#FFFFFF')), P.sol.luz, COR.ciano.luz], { w: W * 1.7, h: H, rMin: 0.1 * esc, rMax: 0.34 * esc, op: 0.99, x: 0, y: Y }), 'ambiente');
    const e2 = marcarCamada(pontos(120, semente + 22, [tons(naPaleta('#FFFFFF')), COR.amarelo.luz], { w: W * 1.7, h: H, rMin: 0.1 * esc, rMax: 0.3 * esc, op: 0.99, x: 0, y: Y }), 'ambiente');
    add(e1); add(e2);
    const gl = [[-90, 96, 1.6], [-35, 108, 1.1], [30, 76, 1.3], [88, 100, 1.5], [10, 118, 0.9]].map(([x, y, s]) => add(marcarCamada(estrela4(s * esc, tons(COR.amarelo.luz), { x: x * esc, y: Y + (y - 60) * esc }), 'ambiente')));
    // estrela cadente que cruza o céu de tempos em tempos (entra e sai com ease)
    const cad = marcarCamada(grupo('cadente', [poligono([[0, 0], [-9, 1.4], [-9, -1.4]], tons(naPaleta('#FFFFFF')), { grad: 'liso', op: 0.7 }), circulo(0.55, tons(naPaleta('#FFFFFF')), { grad: 'liso' })], { z: 0.3 }), 'ambiente');
    g.add(cad);
    anim.push((t) => {
      e1.material.opacity = 0.45 + 0.5 * pulso(t, 3.1, 0.1); e2.material.opacity = 0.45 + 0.5 * pulso(t, 2.3, 0.6);
      gl.forEach((m, k) => m.scale.setScalar(0.55 + 0.6 * Math.max(0, Math.sin(2 * Math.PI * (t / 4.5 - k * 0.19)))));
      const u = frac(t / 9 + 0.55), v = ease.out(lim(u / 0.28));
      cad.visible = u < 0.3; cad.position.set((58 - 70 * v) * esc, Y + (44 - 24 * v) * esc, 0.3); cad.scale.setScalar(Math.sin(Math.PI * lim(u / 0.3)));
    });
  } else {
    const r = (solY < 40 ? 10 : 8) * esc, sol = grupo('sol', [], { x: solX, y: solY, z: 0.2 });
    sol.add(haloEmAneis(r * 1.25, 6, tons(P.sol.base), 0.07, { z: -0.05 }));
    sol.add(halo(r * 6, P.sol.luz, 0.55, { z: -0.04 }));
    sol.add(recortar(circulo(r, tons(P.sol.sombra), { grad: 'liso' }), [circulo(r * 1.04, P.sol, { x: -0.15, y: 0.15, grad: 'r', forca: 0.35, z: 0.01 }), arco(r * 0.82, r * 0.95, 115, 200, tons(P.sol.luz), { op: 0.85, z: 0.05 })]));
    sol.add(estrela4(r * 1.9, tons(P.sol.luz), { z: -0.02 }));
    add(sol);
    anim.push((t) => { sol.rotation.z = rad(4 * Math.sin(2 * Math.PI * t / 12)); sol.children[1].material.opacity = 0.4 + 0.1 * Math.sin(2 * Math.PI * t / 6); });
  }
  return { raiz: g, anim: (t) => anim.forEach((f) => f(t)) };
}

// nuvem grande de blobs em 5 tons; desliza em laço (entra e sai encolhendo) com velocidade v
function nuvemCeu(w, semente, cor, fumo = 0) {
  return blobs(Math.round(w * 1.1), semente, cor, { w, h: w * 0.2, rMin: w * 0.035, rMax: w * 0.095, op: 0.99 });
}
function camadaNuvens(P, W, semente, { n = 5, y0 = 70, y1 = 105, wmin = 28, wmax = 52, v = 1.4, fumo }) {
  const Rn = aleatorio(semente), g = marcarCamada(grupo('nuvens'), 'fundo'), itens = []; // nuvens são céu: camada fundo
  for (let i = 0; i < n; i++) {
    const nv = nuvemCeu(Rn.faixa(wmin, wmax), semente * 7 + i, P.nuvem), x0 = Rn.faixa(-W * 0.7, W * 0.7), y = Rn.faixa(y0, y1), vi = v * Rn.faixa(0.7, 1.3);
    nv.position.set(x0, y, i * 0.02); g.add(nv); itens.push([nv, x0, vi, y]);
  }
  const L = W * 1.5;
  return { raiz: g, anim: (t) => itens.forEach(([nv, x0, vi, y]) => { const x = laco(t, x0, vi, -L / 2, L / 2); nv.position.x = x; const e = lim((L / 2 - Math.abs(x)) / 40); nv.scale.setScalar(Math.max(0.001, ease.suave(e))); nv.position.y = y + 0.5 * Math.sin(2 * Math.PI * (t / 14 + x0 * 0.01)); }) };
}

function aves(P, W, semente, n = 6) {
  const Rn = aleatorio(semente), g = marcarCamada(grupo('aves'), 'ambiente'), itens = []; // aves soltas no ar: camada ambiente
  const cor = P.noite ? tons(COR.areia.base) : tons(COR.grafite.base);
  for (let i = 0; i < n; i++) {
    const asaE = poligono([[0, 0], [-1.6, 0.5], [-1.2, -0.05], [0, -0.15]], cor, { grad: 'liso' }), asaD = poligono([[0, 0], [1.6, 0.5], [1.2, -0.05], [0, -0.15]], cor, { grad: 'liso' });
    const pe = grupo('asa-e', [asaE]), pd = grupo('asa-d', [asaD]);
    const ave = grupo('ave', [pe, pd, circulo(0.28, cor, { y: -0.12, grad: 'liso', z: 0.001 })], { z: i * 0.01 });
    const s = Rn.faixa(0.8, 1.5), x0 = Rn.faixa(-W * 0.4, W * 0.4), y = Rn.faixa(40, 78), v = Rn.faixa(2.5, 4.5);
    ave.scale.setScalar(s); g.add(ave); itens.push({ ave, pe, pd, x0, y, v, fase: Rn.n() * 6.28 });
  }
  const L = W * 1.3;
  return { raiz: g, anim: (t) => itens.forEach((o) => {
    const x = laco(t, o.x0, o.v, -L / 2, L / 2);
    o.ave.position.set(x, o.y + 2.2 * Math.sin(2 * Math.PI * (t / 6 + o.fase)), o.ave.position.z);
    const a = Math.sin(2 * Math.PI * (t * 1.5 + o.fase)), k = a < 0 ? -ease.out(-a) : ease.out(a);
    o.pe.rotation.z = rad(26 * k); o.pd.rotation.z = rad(-26 * k);
    o.ave.visible = Math.abs(x) < L / 2 - 6;
  }) };
}

// ---------------------------------------------------------------- camada de prédios (silhuetas na distância, detalhes de perto)
// tipo: 'longe' (bruma forte, sem frescuras) | 'meio' | 'perto' (fachada completa: toldos, ares-condicionados, sacadas, placas)
function camadaPredios(P, W, semente, tipo, cfg) {
  const Rn = aleatorio(semente), raiz = grupo('cidade-' + tipo), add = pilha(raiz, 0.0008), anim = [];
  const perto = tipo === 'perto', longe = tipo === 'longe';
  const f = { longe: 0.78, meio: 0.42, perto: 0 }[tipo];
  const tom = (c) => tons(mistura(mistura(c.base, FUNDO.noite, P.escuro), P.ar, f));
  const dx = longe ? 3.6 : 2.7, dy = longe ? 4.8 : 3.4, jw = longe ? 1.6 : 1.5, jh = longe ? 2.2 : 1.9;
  const bld = [], rects = [];
  let x = -W / 2;
  while (x < W / 2) {
    const w = Rn.faixa(cfg.w[0], cfg.w[1]), h = Rn.faixa(cfg.h[0], cfg.h[1]), cx = x + w / 2, c = Rn.escolher(cfg.paleta || P.paleta), t = tom(c);
    bld.push({ cx, w, h, c, t, tipoTopo: Rn.escolher(cfg.topos) });
    x += w + Rn.faixa(cfg.gap[0], cfg.gap[1]);
  }
  for (const b of bld) {
    const { cx, w, h, t } = b;
    if (longe) {
      add(R(w, h, t, cx - w / 2, 0, { grad: 'h', forca: 0.3 }));
      add(R(Math.min(w * 0.22, 2.6), h, tons(t.sombra), cx + w / 2 - Math.min(w * 0.22, 2.6), 0, { grad: 'liso', op: 0.5 }));
    } else add(corpo(w, h, t, { x: cx, y: 0, raio: 0.12 }));
    // topo
    const tp = b.tipoTopo;
    if (tp === 'plano' || (longe && tp === 'caixa')) { if (longe) add(R(w * 1.04, 0.55, claro(t), cx - w * 0.52, h - 0.1, { grad: 'liso' })); else cornija(w, h - 0.1, t, 0.5, cx).forEach(add); }
    else if (tp === 'antena') {
      add(traco([[cx + w * 0.2, h], [cx + w * 0.2, h + (longe ? 8 : 12)]], longe ? 0.28 : 0.2, claro(t), { ponta: 'seca', grad: 'liso' }));
      if (!longe) { cornija(w, h - 0.1, t, 0.5, cx).forEach(add); anim.push(antena(add, cx - w * 0.25, h, 6 + Rn.faixa(0, 6), { periodo: 1.6 + Rn.n() * 0.8, fase: Rn.n(), luz: COR.vermelho })); }
      else add(circulo(0.45, tons(COR.vermelho.base), { x: cx + w * 0.2, y: h + 8.3, grad: 'liso' }));
    } else if (tp === 'degraus') {
      add((longe ? R(w * 0.62, 4, t, cx - w * 0.31, h, { grad: 'h', forca: 0.3 }) : corpo(w * 0.62, 3.6 + h * 0.05, t, { x: cx, y: h, raio: 0.06, z: 0.0005 })));
      add((longe ? R(w * 0.3, 3, claro(t), cx - w * 0.15, h + 4, { grad: 'h', forca: 0.3 }) : corpo(w * 0.3, 3.0, t, { x: cx, y: h + 3.6 + h * 0.05, raio: 0.05, z: 0.0005 })));
      if (!longe) { add(retangulo(w * 0.5, 0.4, claro(t), { x: cx, y: h + 3.6 + h * 0.05, ancora: [0.5, 0], z: 0.002 })); anim.push(antena(add, cx, h + 6.6 + h * 0.05, 4, { periodo: 1.9, fase: Rn.n() })); }
    } else if (tp === 'inclinado') {
      add(poligono([[cx - w / 2, h], [cx + w / 2, h], [cx - w / 2, h + w * 0.34]], longe ? claro(t) : claro(t), { grad: 'liso', z: 0.0005 }));
      if (!longe) add(poligono([[cx + w / 2, h], [cx - w / 2, h + w * 0.34], [cx - w / 2 + w * 0.22, h + w * 0.34 * 0.78]], t, { grad: 'liso', op: 0.55, z: 0.001 }));
    } else if (tp === 'cupula') {
      const r = w * 0.36;
      add(caminho([['m', cx - r, h], ['q', cx - r, h + r * 1.15, cx, h + r * 1.15], ['q', cx + r, h + r * 1.15, cx + r, h], ['z']], longe ? claro(t) : claro(t), { grad: 'v', forca: 0.4 }));
      add(traco([[cx, h + r * 1.1], [cx, h + r * 1.1 + 5]], 0.25, claro(t), { ponta: 'seca' }));
    } else if (tp === 'caixa') {
      cornija(w, h - 0.1, t, 0.5, cx).forEach(add);
      caixaDagua(add, cx - w * 0.22, h, Math.min(1.0, w * 0.1), 1.8, COR.cinza);
      arCondicionado(add, cx + w * 0.2, h + 0.1, 1.3);
    } else if (tp === 'painel') {
      cornija(w, h - 0.1, t, 0.5, cx).forEach(add);
      paineisSolares(add, cx, h + 0.55, Math.min(w * 0.55, 4.5), 16);
    } else { add(poligono([[cx - w * 0.45, h], [cx + w * 0.45, h], [cx, h + w * 0.7]], claro(t), { grad: 'h', forca: 0.4 })); }
    // janelas
    const cols = Math.max(1, Math.floor((w - 1.8) / dx)), lins = Math.max(1, Math.floor((h - 2.4) / dy)), x0 = cx - ((cols - 1) * dx + jw) / 2;
    for (const r of grade({ x: x0, y: perto ? 3.4 : 1.8, cols, lins: perto ? Math.max(1, lins - 1) : lins, dx, dy, jw, jh })) rects.push(r);
  }
  // janelas (um conjunto de lotes por camada): longe sem moldura nem peitoril, perto com tudo
  const vidro = longe ? tons(mistura(P.vidro.base, P.ar, 0.65)) : tons(mistura(P.vidro.base, P.ar, f * 0.7));
  const jr = janelasRicas(Rn, rects, { pAcesa: P.pAcesa * (longe ? 0.6 : 1), dia: !P.noite, vidro, moldura: longe ? tons(mistura(FUNDO.noite, P.ar, 0.6)) : tons(mistura(COR.tinta.base, P.ar, f)), grupos: 3, peitoril: !longe, cortina: perto ? 0.35 : 0.1, luzes: P.noite ? undefined : [P.sol, tons(P.sol.luz)] });
  jr.meshes.forEach(add);
  anim.push(jr.animar);
  // fachada completa nos prédios de perto: toldos, ares-condicionados, sacadas, tubo, placa e lanternas (por cima das janelas)
  if (perto) {
    bld.forEach((b, i) => {
      const { cx, w, h, c } = b;
      if (w > 9) anim.push(toldo(add, cx, 3.6, Math.min(w * 0.7, 9), 0.8, Rn.escolher([COR.magenta, COR.turquesa, COR.laranja, COR.verde]), COR.branco, { passo: 0.4 }));
      for (let k = 0; k < 2; k++) arCondicionado(add, cx - w / 2 + 1.4 + Rn.faixa(0, w - 3), 6 + Rn.faixa(0, Math.max(1, h - 9)), 0.8);
      if (w > 11 && h > 12) sacada(add, cx + Rn.faixa(-w * 0.2, w * 0.2), 8.4, 2.6, { semente: i + 1 });
      if (h > 14 && !cfg.leve) tubo(add, cx + w / 2 - 0.5, 0.4, h - 0.6, COR.cinza);
      if (!cfg.leve) {
        if (w > 12) anim.push(placa(add, cx - w * 0.3, 4.9, 1.9, 0.9, COR.tinta, [Rn.escolher([COR.amarelo, COR.ciano]), COR.magenta, COR.laranja]));
        anim.push(lanterna(add, cx - 1.6, 2.7), lanterna(add, cx + 1.6, 2.7));
      }
    });
  }
  return { raiz, anim: (t) => anim.forEach((f) => f(t)), bld };
}

// chão da cidade: calçada com juntas, meio-fio, pista com faixa tracejada e reflexos de luz (de noite); camada chão
function chaoCidade(P, W, semente) {
  const g = marcarCamada(grupo('chao'), 'chao'), add = pilha(g, 0.002);
  add(R(W, 3.4, CONCRETO, -W / 2, -3.4, { grad: 'v', forca: 0.4 }));
  const j = [];
  for (let k = 0; k <= W / 2.6; k++) j.push({ x: -W / 2 + k * 2.6, y: -3.4, w: 0.08, h: 3.4, cor: escuro(COR.cinza) });
  add(lote(j, { forca: 0.05, z: 0.001 }));
  add(R(W, 0.45, tons(COR.branco.base), -W / 2, -3.85, { grad: 'v', forca: 0.4 }));
  add(R(W, 26.2, ASFALTO, -W / 2, -30.05, { grad: 'v', forca: 0.5, esc: 1 }));
  const tr = [];
  for (let k = 0; k < W / 6; k++) tr.push({ x: -W / 2 + 1 + k * 6, y: -7.0, w: 3.0, h: 0.22, cor: COR.amarelo });
  add(lote(tr, { forca: 0.1, z: 0.001 }));
  if (P.noite) {
    const r = [];
    for (let k = 0; k < 26; k++) r.push(elipse(0.5 + (k % 3) * 0.35, 2.6 + (k % 4) * 0.8, tons(mistura(COR.amarelo.base, COR.laranja.base, (k % 5) / 5)), { x: -W / 2 + 8 + k * (W / 27), y: -7.3 - (k % 3) * 0.3, grad: 'v', forca: 0.7, op: 0.16, z: 0.004 }));
    r.forEach(add);
  }
  return g;
}

// primeiro plano: copas de árvore enormes nos cantos (fora de foco), fios com barriga e poeira; balançam em fila
// camada frente inteira (a poeira daqui é o bokeh da frente, como em kit/camadas.js)
function camadaFrente(P, W, semente, { copas = true, fios = true } = {}) {
  const Rn = aleatorio(semente), g = marcarCamada(grupo('frente'), 'frente'), add = pilha(g, 0.003), anim = [];
  const verde = P.noite ? tons(mistura(COR.verde.base, FUNDO.noite, 0.55)) : P.escuro ? tons(mistura(COR.verde.base, COR.roxo.base, 0.3)) : COR.verde;
  if (copas) {
    [[-W * 0.36, 1], [W * 0.38, -1]].forEach(([x, s], k) => {
      add(poligono([[x - 1.5, -9], [x + 1.5, -9], [x + 0.8, 24], [x - 0.8, 24]], tons(mistura(COR.marrom.base, FUNDO.noite, P.noite ? 0.55 : 0.15)), { grad: 'h', z: 0 }));
      const cp = blobs(110, semente + k, verde, { w: 44, h: 34, rMin: 3.0, rMax: 6.5, x, y: 34, z: 0.01 });
      add(cp);
      const cp2 = blobs(60, semente + k + 7, tons(mistura(COR.limao.base, P.ar, 0.25)), { w: 30, h: 20, rMin: 2.4, rMax: 5, x: x + s * 6, y: 40, z: 0.02, op: 0.9 });
      add(cp2);
      anim.push((t) => { cp.rotation.z = rad(1.2 * Math.sin(2 * Math.PI * (t / 7 + k * 0.3))); cp2.rotation.z = rad(1.6 * Math.sin(2 * Math.PI * (t / 7 - 0.12 + k * 0.3))); cp.position.x = x + 0.6 * Math.sin(2 * Math.PI * t / 6); cp2.position.x = x + s * 6 + 0.9 * Math.sin(2 * Math.PI * (t / 6 - 0.15)); });
    });
  }
  if (fios) {
    const cor = P.noite ? tons(COR.grafite.base) : tons(COR.grafite.sombra);
    for (const [y, b] of [[46, 5], [42, 4.2], [38.5, 3.5]]) add(traco(curvaQ([-W * 0.6, y + 3], [0, y - b], [W * 0.6, y + 3], 26), 0.14, cor, { ponta: 'seca', grad: 'liso' }));
    for (const x of [-W * 0.45, -W * 0.05, W * 0.33]) { add(poligono([[x - 0.5, -9], [x + 0.5, -9], [x + 0.3, 50], [x - 0.3, 50]], tons(mistura(COR.cinza.base, FUNDO.noite, P.noite ? 0.6 : 0.2)), { grad: 'h' })); add(Rb(8, 0.5, tons(COR.grafite.base), x, 46, { z: 0.002 })); }
  }
  const poeira = pontos(46, semente + 40, [P.noite ? tons(P.sol.luz) : tons(naPaleta('#FFFFFF')), P.sol.luz], { w: W * 0.8, h: 70, rMin: 0.3, rMax: 1.6, op: 0.12, y: 30 });
  add(poeira);
  anim.push((t) => { poeira.position.x = 3 * Math.sin(2 * Math.PI * t / 12); poeira.position.y = 30 + 2 * Math.sin(2 * Math.PI * (t / 9 + 0.2)); });
  return { raiz: g, anim: (t) => anim.forEach((f) => f(t)) };
}

// ---------------------------------------------------------------- monta a cena
function montar(camadas, cam, luz, { tam = 3, op = 0.12 } = {}) {
  // cada camada ocupa só uma fatia fina de profundidade (cenaEmCamadas separa as camadas em 0,1 por unidade de d): achata o z interno
  // da camada (a ordem de desenho dentro dela se mantém) para que uma camada nunca invada a vizinha
  for (const c of camadas) {
    c.raiz.updateMatrixWorld(true);
    let mn = 1e9, mx = -1e9;
    c.raiz.traverse((m) => { if (m.isMesh) { const z = m.matrixWorld.elements[14]; if (z < mn) mn = z; if (z > mx) mx = z; } });
    const r = mx - mn;
    if (r > 0.05) c.raiz.scale.z *= 0.05 / r;
  }
  const cena = cenaEmCamadas({ camadas, camera: cam });
  const refl = reflexosDeLente(luz, 5, { tamanho: tam, op });
  marcarCamada(refl.raiz, 'frente'); // reflexo de lente: na frente de tudo, é da câmera e não da peça
  refl.raiz.position.z = 6; cena.raiz.add(refl.raiz);
  const a = cena.animar;
  cena.animar = (t) => { a(t); refl.animar(cam(t)); };
  cena.animar(0);
  return cena;
}
const camada = (nome, c, d) => ({ nome, raiz: c.raiz, d, animar: c.anim });

// ===================================================================== skyline-dia / skyline-noite
export function cenaSkyline({ semente = 1, hora = 'dia' } = {}) {
  const P = HORAS[hora], W = 320;
  const ceu = ceuBase(P, W, semente);
  const nuv1 = camadaNuvens(P, W, semente + 1, { n: 6, y0: 82, y1: 118, wmin: 34, wmax: 62, v: 1.0 });
  const longe = camadaPredios(P, W, semente + 2, 'longe', { w: [8, 15], h: [26, 70], gap: [0, 1.2], topos: ['plano', 'antena', 'degraus', 'cupula', 'inclinado', 'plano'] });
  const nuv2 = camadaNuvens(P, W, semente + 3, { n: 3, y0: 52, y1: 74, wmin: 30, wmax: 52, v: 2.2 });
  const meio = camadaPredios(P, W, semente + 4, 'meio', { w: [11, 20], h: [22, 66], gap: [0.5, 3], topos: ['plano', 'antena', 'degraus', 'caixa', 'inclinado', 'painel', 'cupula'] });
  const perto = camadaPredios(P, W, semente + 5, 'perto', { w: [14, 24], h: [14, 34], gap: [1.5, 5], topos: ['plano', 'caixa', 'painel', 'antena', 'degraus'] });
  perto.raiz.add(chaoCidade(P, W, semente));
  // camadas (kit/camadas.js): a fileira de perto fica sem marca, é o assunto (a rua dela = chão); a do meio = contexto; a de longe = fundo
  marcarCamada(longe.raiz, 'fundo'); marcarCamada(meio.raiz, 'contexto');
  const frente = camadaFrente(P, W, semente + 6, { copas: true, fios: true });
  const av = aves(P, W, semente + 7, 7);
  const cam = cameraCiclo({ periodo: 12, ax: 11, ay: 1.8, az: 0.08, roll: 0.45, fase: semente * 0.07 });
  return montar([
    camada('ceu', ceu, 22), camada('nuvens-longe', nuv1, 14), camada('cidade-longe', longe, 9), camada('aves', av, 7.5), camada('nuvens-baixas', nuv2, 6),
    camada('cidade-meio', meio, 3.5), camada('cidade-perto', perto, 0), camada('frente', frente, -1.2),
  ], cam, [P.solX, P.solY], { tam: 5, op: P.noite ? 0.09 : 0.13 });
}

// ===================================================================== bairro completo (prédios reais em fileira, rua com postes e árvores)
export function cenaBairro({ semente = 1, hora = 'dia' } = {}) {
  const P = HORAS[hora], W = 320, Rn = aleatorio(semente * 11 + 3);
  const ceu = ceuBase(P, W, semente);
  const nuv = camadaNuvens(P, W, semente + 1, { n: 5, y0: 78, y1: 112, wmin: 30, wmax: 58, v: 1.2 });
  const longe = camadaPredios(P, W, semente + 2, 'longe', { w: [8, 14], h: [26, 54], gap: [0, 1.5], topos: ['plano', 'antena', 'degraus', 'cupula', 'inclinado'] });
  const meio = camadaPredios(P, W, semente + 4, 'meio', { w: [10, 18], h: [18, 40], gap: [0.5, 3], topos: ['plano', 'antena', 'degraus', 'caixa', 'painel'] });
  marcarCamada(longe.raiz, 'fundo'); marcarCamada(meio.raiz, 'fundo'); // a cidade ao longe e no meio é o pano de fundo do bairro
  // fileira de prédios completos em escala real, sorteados por semente
  const fileira = grupo('fileira'), af = pilha(fileira, 0.0);
  const anim = [];
  const opcoes = ['casa', 'loja', 'residencial', 'antigo', 'comercial', 'hospital', 'escola', 'casa', 'loja'];
  const ordem = opcoes.map((o) => [Rn.n(), o]).sort((a, b) => a[0] - b[0]).map((a) => a[1]);
  const largura = { casa: 17, loja: 15, residencial: 16, antigo: 20, comercial: 22, hospital: 32, escola: 40 };
  let x = -78;
  const cores = [COR.coral, COR.anil, COR.rosa, COR.turquesa];
  let k = 0;
  for (const tipo of ordem) {
    const w = largura[tipo];
    if (x + w > 86) break;
    const b = PREDIOS[tipo]({ semente: semente * 5 + k, dia: !P.noite, ...(tipo === 'residencial' ? { cor: cores[k % 4] } : {}) });
    b.raiz.position.set(x + w / 2, 0, k * 0.02); b.raiz.scale.z = 0.1;
    fileira.add(b.raiz); anim.push(b.animar);
    // árvore entre prédios (contexto)
    if (Rn.sim(0.7)) {
      const tx = x + w + 2.2, tr = marcarCamada(grupo('arvore', [poligono([[-0.4, 0], [0.4, 0], [0.25, 3.4], [-0.25, 3.4]], COR.marrom, { grad: 'h' }), blobs(34, k + 40, Rn.escolher([COR.verde, COR.limao, COR.turquesa]), { w: 4.6, h: 4.2, rMin: 0.5, rMax: 1.1, y: 5.2, z: 0.01 })], { x: tx, y: 0, z: k * 0.02 + 0.01 }), 'contexto');
      tr.scale.z = 0.1; fileira.add(tr);
      anim.push((t) => { tr.children[1].rotation.z = rad(1.6 * Math.sin(2 * Math.PI * (t / 5 + k * 0.17))); });
      x += 4.4;
    }
    x += w + 3;
    k++;
  }
  // camadas (kit/camadas.js): a fileira de prédios fica sem marca, é o assunto (com o contexto, a calçada e o bokeh de cada prédio já
  // marcados em fim()); árvores entre prédios e postes = contexto; a rua = chão
  const perto = { raiz: grupo('bairro-perto'), anim: (t) => anim.forEach((f) => f(t)) };
  perto.raiz.add(chaoCidade(P, W, semente), fileira);
  // postes de luz altos na calçada e hidrantes
  const postes = marcarCamada(grupo('postes'), 'contexto');
  for (const px of [-62, -20, 24, 66]) {
    const p = grupo('poste', [poligono([[-0.2, 0], [0.2, 0], [0.12, 8.5], [-0.12, 8.5]], tons(COR.grafite.base), { grad: 'h' }), Rb(1.2, 0.3, tons(COR.grafite.base), 0, 0), traco([[0, 8.3], [1.4, 8.8]], 0.12, tons(COR.grafite.base), { ponta: 'seca' }), volume(1.5, 0.4, COR.grafite, { x: 1.9, y: 8.55, ancora: [0.5, 0], raio: 0.15, z: 0.002 }), circulo(0.22, COR.amarelo, { x: 1.9, y: 8.5, grad: 'r', z: 0.003 }), halo(3.6, COR.amarelo.luz, P.noite ? 0.85 : 0.35, { x: 1.9, y: 8.2, z: 0.004 })], { x: px, y: -1.4, z: 0.9 });
    p.scale.z = 0.1; postes.add(p);
    anim.push((t) => { p.children[5].material.opacity = (P.noite ? 0.55 : 0.2) + 0.2 * pulso(t, 5 + px * 0.01, px * 0.01); });
  }
  perto.raiz.add(postes);
  const frente = camadaFrente(P, W, semente + 6, { copas: true, fios: true });
  const av = aves(P, W, semente + 7, 6);
  const cam = cameraCiclo({ periodo: 12, ax: 10, ay: 1.5, az: 0.075, roll: 0.4, fase: semente * 0.09 });
  return montar([
    camada('ceu', ceu, 22), camada('nuvens', nuv, 14), camada('cidade-longe', longe, 9), camada('aves', av, 7), camada('cidade-meio', meio, 3.5),
    camada('bairro-perto', perto, 0), camada('frente', frente, -1.2),
  ], cam, [P.solX, P.solY], { tam: 5, op: P.noite ? 0.09 : 0.12 });
}

export { HORAS, ceuBase, camadaNuvens, camadaPredios, chaoCidade, camadaFrente, aves, montar, camada };
