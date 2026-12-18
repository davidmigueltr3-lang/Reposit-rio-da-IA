// Prédios da família "cidades", tipos 6 a 10: loja térrea, hospital, escola, fábrica e prédio antigo (ver cidades_predios.js).
// Mesmas opções: { semente, dia, cor }. Elevação frontal, 1 u = 1 m, centro em x = 0, base em y = 0, luz da esquerda.
import {
  COR, tons, mistura, retangulo, circulo, elipse, poligono, caminho, traco, grupo, halo, rad,
  aleatorio, R, Rb, lote, grade, xInicial, faixasDePiso, corpo, cornija, fumaca, claro, escuro,
  blobs, pontos, volume, recortar, listras, brilho, enquadre,
  VIDRO_DIA, VIDRO_NOITE, CONCRETO, MADEIRA, ASFALTO, ease, onda, frac, pulso, farol, lim, laco, cadeia,
} from './cidades_base.js';
import {
  arCondicionado, sacada, toldo, tubo, placa, vitrine, jardineira, lanterna, caixaDagua, antena, parabolica,
  paineisSolares, ventilador, bandeira, degraus, bandeirinhas,
} from './cidades_detalhes.js';
import { inicio, janelas, brilhoJanelas, fim } from './cidades_predios.js';
import { daPeca } from '../kit/camadas.js'; // brilho, plantas e hera do prédio seguem o prédio (kit/camadas.js)

// luz de uma janela única que respira (clone do material para animar a opacidade)
function luzViva(c, malha, periodo, fase, minimo = 0.5) {
  malha.material = malha.material.clone(); malha.material.transparent = true;
  c.anim.push((t) => { malha.material.opacity = c.dia ? 0.25 : minimo + (1 - minimo) * pulso(t, periodo, fase, 2.4); });
}

// ===================================================================== 6. loja térrea com toldo
export function loja({ semente = 6, dia = false, cor = COR.rosa } = {}) {
  const c = inicio('loja', semente, dia), { Rn, add } = c;
  const w = 13, h = 5.0;
  brilhoJanelas(c, w * 1.3, 8, 3);
  add(corpo(w, h, cor, { raio: 0.1 }));
  const tijolos = [];
  for (let k = 0; k < 4; k++) tijolos.push({ x: -w / 2, y: 0.4 + k * 0.28, w, h: 0.05, cor: escuro(cor) });
  add(lote(tijolos, { forca: 0.05, z: 0.002 }));
  cornija(w, h - 0.1, cor, 0.6).forEach(add);
  // platibanda com letreiro em branco e três pontos de cor; ar-condicionado e antena no telhado
  c.anim.push(placa(add, -1.4, h + 1.1, 7.0, 1.5, COR.turquesa, [COR.amarelo, COR.magenta, COR.laranja]));
  arCondicionado(add, 4.6, h + 0.1, 1.5); arCondicionado(add, 5.6, h + 0.1, 1.2);
  c.anim.push(antena(add, -5.6, h + 0.1, 4.0, { periodo: 2.1, luz: COR.vermelho }));
  // vitrine com produtos, reflexo e luz que respira; porta
  vitrine(add, -2.3, 0.65, 7.4, 2.8, VIDRO_NOITE, { luz: !dia, itens: 6, semente });
  add(volume(2.1, 3.3, COR.turquesa, { x: 3.7, y: 0, ancora: [0.5, 0], raio: 0.1, z: 0.003 }));
  const vd = add(retangulo(1.5, 2.4, tons(COR.amarelo.luz), { x: 3.7, y: 0.6, ancora: [0.5, 0], grad: 'v', raio: 0.06, op: dia ? 0.4 : 0.92, z: 0.005 }));
  luzViva(c, vd, 6.2, 0.1, 0.7);
  add(circulo(0.1, COR.amarelo, { x: 4.5, y: 1.5, z: 0.006 }));
  add(circulo(0.34, COR.amarelo, { x: 3.7, y: 3.7, grad: 'r', z: 0.006 })); // lâmpada de "aberto" sem texto
  // toldo listrado que ondula em fila
  c.anim.push(toldo(add, 0, 4.15, w + 0.8, 1.0, COR.magenta, COR.branco, { passo: 0.5 }));
  // caixotes de fruta na calçada com frutas em círculo
  [[5.6, COR.laranja], [6.5, COR.verde]].forEach(([x, f], k) => {
    add(volume(0.8, 0.5, MADEIRA, { x, y: 0, ancora: [0.5, 0], raio: 0.04, z: 0.008 }));
    for (let i = 0; i < 5; i++) add(circulo(0.16, i % 2 ? f : COR.amarelo, { x: x - 0.32 + i * 0.16, y: 0.58 + (i % 2) * 0.1, grad: 'r', z: 0.009 }));
  });
  // vasos, lanternas e placa pendurada que balança no braço de ferro
  [[-w / 2 - 0.6, COR.verde], [w / 2 + 0.2, COR.limao]].forEach(([x, f], k) => { add(volume(0.9, 0.8, COR.coral, { x, y: 0, ancora: [0.5, 0], raio: 0.1, z: 0.008 })); add(daPeca(blobs(16, semente + k, f, { w: 1.3, h: 1.0, rMin: 0.16, rMax: 0.32, x, y: 1.3, z: 0.01 }))); });
  c.anim.push(lanterna(add, 0, 3.5), lanterna(add, -w / 2 + 0.3, 3.0));
  add(traco([[w / 2 - 0.05, 3.9], [w / 2 + 1.2, 3.9]], 0.07, COR.grafite, { ponta: 'seca', z: 0.009 }));
  const pend = grupo('placa-pendente', [traco([[0, 0], [0, -0.35]], 0.04, COR.grafite, { ponta: 'seca' }), volume(0.9, 0.7, COR.amarelo, { x: 0, y: -1.05, ancora: [0.5, 0], raio: 0.1, z: 0.001 }), circulo(0.17, COR.magenta, { y: -0.7, grad: 'r', z: 0.003 })], { x: w / 2 + 0.75, y: 3.9, z: 0.012 });
  c.raiz.add(pend);
  c.anim.push((t) => { pend.rotation.z = rad(7 * Math.sin(2 * Math.PI * t / 3.4) + 2 * Math.sin(2 * Math.PI * t / 1.3)); });
  tubo(add, -w / 2 + 0.15, 0.3, h - 0.3, COR.cinza);
  c.anim.push(bandeirinhas(add, -w / 2 - 1.2, w / 2 + 1.2, 4.7, { barriga: 0.5, z: 0.02 }));
  // painéis de cor na fachada (divisão em blocos) e luminárias penduradas
  add(volume(2.2, 2.2, COR.turquesa, { x: -5.9, y: 0.7, ancora: [0.5, 0], raio: 0.08, z: 0.004 })); add(volume(1.4, 3.4, COR.amarelo, { x: 6.2, y: 0.4, ancora: [0.5, 0], raio: 0.08, z: 0.004 }));
  return fim(c, { largura: 16, altura: h + 6 });
}

// ===================================================================== 7. hospital (cruz simples)
export function hospital({ semente = 7, dia = false } = {}) {
  const c = inicio('hospital', semente, dia), { Rn, add } = c;
  const branco = COR.branco;
  brilhoJanelas(c, 40, 26, 12);
  const alas = [{ x: -11.5, w: 9, h: 14 }, { x: 11.5, w: 9, h: 14 }];
  for (const a of alas) {
    add(corpo(a.w, a.h, branco, { x: a.x, raio: 0.1 }));
    add(Rb(a.w + 0.6, 0.9, COR.turquesa, a.x, a.h - 0.4, { grad: 'v', z: 0.004 }));
    add(faixasDePiso(a.w, 0, 3.0, 4, branco, a.x));
    const jr = grade({ x: a.x - 3.3, y: 2.2, cols: 3, lins: 4, dx: 2.7, dy: 3.0, jw: 1.7, jh: 1.8 });
    janelas(c, jr, { moldura: tons(COR.turquesa.sombra), grupos: 3 });
    arCondicionado(add, a.x - 1.35, 0.9, 0.9);
  }
  add(corpo(14, 24, branco, { raio: 0.1 }));
  add(Rb(14.6, 1.0, COR.turquesa, 0, 23.4, { grad: 'v', z: 0.004 }));
  add(Rb(14, 0.8, COR.turquesa, 0, 12.0, { grad: 'liso', op: 0.9, z: 0.004 }));
  add(faixasDePiso(14, 0, 3.3, 7, branco));
  const jc = grade({ x: -5.5, y: 3.4, cols: 4, lins: 6, dx: 2.9, dy: 3.3, jw: 1.9, jh: 1.9, pular: (i, j) => j >= 4 && (i === 1 || i === 2) });
  janelas(c, jc, { moldura: tons(COR.turquesa.sombra), grupos: 3 });
  // entrada: portas de correr de vidro (duas folhas que abrem e fecham com ease), marquise e rampa
  add(Rb(5.6, 3.1, tons(COR.grafite.sombra), 0, 0, { raio: 0.1, z: 0.004 }));
  add(Rb(5.0, 2.7, tons(COR.amarelo.luz), 0, 0, { grad: 'v', op: dia ? 0.6 : 0.95, z: 0.005 }));
  const fo = [Rb(2.4, 2.7, VIDRO_DIA, -1.25, 0, { grad: 'v', z: 0.007, op: 0.85 }), Rb(2.4, 2.7, VIDRO_DIA, 1.25, 0, { grad: 'v', z: 0.007, op: 0.85 })];
  fo.forEach((m) => { add(m); add(retangulo(0.1, 2.7, COR.grafite, { x: m.position.x + (m.position.x < 0 ? 1.1 : -1.1), ancora: [0.5, 0], z: 0.008 })); });
  const fxs = fo.map((m) => m.position.x);
  c.anim.push((t) => { const u = frac(t / 7), a = u < 0.35 ? 0 : u < 0.5 ? ease.inOut((u - 0.35) / 0.15) : u < 0.8 ? 1 : 1 - ease.inOut((u - 0.8) / 0.2); fo[0].position.x = fxs[0] - 1.1 * a; fo[1].position.x = fxs[1] + 1.1 * a; });
  add(volume(8.4, 0.5, COR.turquesa, { x: 0, y: 3.2, ancora: [0.5, 0], raio: 0.08, z: 0.009 }));
  for (let k = 0; k < 7; k++) add(R(0.6, 0.55, k % 2 ? COR.branco : COR.vermelho, -4.2 + k * 1.2, 3.7, { grad: 'liso', z: 0.009 }));
  add(poligono([[3, 0], [8, 0], [3, 0.9]], CONCRETO, { z: 0.003 }));
  add(traco([[3, 1.9], [7.6, 0.9]], 0.06, COR.cinza, { ponta: 'seca', z: 0.01 }));
  // letreiro-cruz: disco branco com anel turquesa e cruz vermelha de cantos arredondados, que pulsa com halo
  const cx = 0, cy = 18.6;
  add(circulo(3.6, COR.turquesa, { x: cx, y: cy, grad: 'd', z: 0.01 })); add(circulo(3.1, COR.branco, { x: cx, y: cy, grad: 'd', forca: 0.4, z: 0.011 }));
  add(volume(1.1, 3.6, COR.vermelho, { x: cx, y: cy - 1.8, ancora: [0.5, 0], raio: 0.35, z: 0.012 })); add(volume(3.6, 1.1, COR.vermelho, { x: cx, y: cy - 0.55, ancora: [0.5, 0], raio: 0.35, z: 0.013 }));
  const hl = add(daPeca(halo(8, COR.vermelho.luz, 0.5, { x: cx, y: cy, z: 0.009 })));
  c.anim.push((t) => { const p = pulso(t, 3.2); hl.scale.setScalar(0.85 + 0.3 * p); hl.material.opacity = dia ? 0.12 : 0.25 + 0.4 * p; });
  // heliponto (círculo sem letra) com luzes de contorno que correm em fila
  add(volume(9, 0.45, COR.grafite, { x: 0, y: 24, ancora: [0.5, 0], raio: 0.08, z: 0.01 }));
  add(elipse(3.2, 0.42, COR.cinza, { x: 0, y: 24.5, grad: 'v', z: 0.012 })); add(elipse(2.1, 0.26, COR.grafite, { x: 0, y: 24.52, grad: 'liso', z: 0.013 }));
  const luzes = [];
  for (let k = 0; k < 8; k++) { const x = -4.1 + k * 1.17; luzes.push(add(circulo(0.22, COR.vermelho, { x, y: 24.7, grad: 'r', z: 0.014 }))); }
  c.anim.push((t) => luzes.forEach((m, k) => { const s = 0.5 + 0.7 * Math.max(0, Math.sin(2 * Math.PI * (t * 0.7 - k * 0.09))); m.scale.setScalar(s); }));
  arCondicionado(add, -5.2, 24.0, 1.1); c.anim.push(antena(add, 5.2, 24.0, 4.5, { periodo: 2.0 }));
  c.anim.push(lanterna(add, -3.2, 2.6), lanterna(add, 3.2, 2.6));
  jardineira(add, -8.4, 0.1, 2.6, { semente }); jardineira(add, 8.4, 0.1, 2.6, { semente: semente + 1, cor: COR.turquesa });
  return fim(c, { largura: 34, altura: 29 });
}

// ===================================================================== 8. escola (com pátio, balanço e bola que quica)
export function escola({ semente = 8, dia = false, cor = COR.amarelo } = {}) {
  const c = inicio('escola', semente, dia), { Rn, add } = c;
  brilhoJanelas(c, 46, 20, 6);
  const alas = [{ x: -11.5, w: 11, h: 8.5 }, { x: 11.5, w: 11, h: 8.5 }];
  for (const a of alas) {
    add(corpo(a.w, a.h, COR.laranja, { x: a.x, raio: 0.1 }));
    add(Rb(a.w + 0.6, 0.55, COR.azul, a.x, a.h, { grad: 'v', z: 0.004 }));
    add(faixasDePiso(a.w, 0, 3.2, 2, COR.laranja, a.x));
    const jr = grade({ x: a.x - 4.2, y: 1.4, cols: 4, lins: 2, dx: 2.7, dy: 3.2, jw: 1.6, jh: 1.8 });
    janelas(c, jr, { moldura: tons(COR.laranja.sombra), grupos: 3, cortina: 0.45, cortinaCor: [COR.azul, COR.turquesa, COR.verde] });
    arCondicionado(add, a.x + 4.9, 6.0, 0.8); tubo(add, a.x + (a.x < 0 ? -5.2 : 5.2), 0.3, a.h - 0.3);
  }
  add(corpo(11, 11.5, cor, { raio: 0.1 }));
  // frontão triangular com telhas, relógio sem números e ponteiros suaves
  const telhas = [];
  for (let k = 1; k < 7; k++) { const y = 11.8 + k * 0.45, f = (y - 11.4) / 4.2, xw = 6.2 * (1 - f); telhas.push({ x: -xw, y, w: xw * 2, h: 0.06, cor: escuro(COR.azul) }); }
  add(recortar(poligono([[-6.2, 11.4], [6.2, 11.4], [0, 15.6]], COR.azul, { grad: 'h', forca: 0.5, z: 0.004 }), [lote(telhas, { forca: 0.05, z: 0.001 })]));
  add(Rb(12.4, 0.5, escuro(COR.azul), 0, 11.1, { z: 0.006 }));
  add(circulo(1.5, COR.branco, { x: 0, y: 13.2, z: 0.007 })); add(circulo(1.25, COR.branco, { x: 0, y: 13.2, grad: 'd', forca: 0.35, z: 0.008 }));
  const ticks = [];
  for (let k = 0; k < 12; k++) { const a = rad(k * 30); ticks.push(circulo(0.06, COR.grafite, { x: Math.sin(a) * 1.05, y: 13.2 + Math.cos(a) * 1.05, grad: 'liso', z: 0.009 })); }
  ticks.forEach(add);
  const pM = grupo('ponteiro-m', [Rb(0.14, 1.0, COR.grafite, 0, 0, { grad: 'liso' })], { x: 0, y: 13.2, z: 0.5 }), pH = grupo('ponteiro-h', [Rb(0.2, 0.7, COR.grafite, 0, 0, { grad: 'liso' })], { x: 0, y: 13.2, z: 0.49 });
  c.raiz.add(pM, pH);
  // o ponteiro "bate" de minuto em minuto com ease (anda, passa um pouco e assenta)
  c.anim.push((t) => { const k = Math.floor(t / 2), u = ease.suave(lim(t / 2 - k)); pM.rotation.z = -rad(6 * k + 6 * (1 + 0.15 * Math.sin(Math.PI * u)) * u); pH.rotation.z = -rad(40 + t * 0.5); });
  for (let k = 0; k < 4; k++) add(volume(0.7, 7.4, COR.branco, { x: -3.9 + k * 2.6, y: 0.9, ancora: [0.5, 0], raio: 0.2, z: 0.007 }));
  add(Rb(10.4, 0.5, COR.branco, 0, 8.3, { grad: 'v', z: 0.008 }));
  add(volume(3.0, 3.0, COR.marrom, { x: 0, y: 0.9, ancora: [0.5, 0], raio: 0.12, z: 0.009 })); add(elipse(1.5, 0.9, COR.marrom, { x: 0, y: 3.9, grad: 'h', z: 0.01 }));
  const pt = [Rb(1.3, 3.2, tons(COR.amarelo.luz), -0.72, 0.9, { grad: 'v', op: dia ? 0.4 : 0.9, z: 0.011 }), Rb(1.3, 3.2, tons(COR.amarelo.luz), 0.72, 0.9, { grad: 'v', op: dia ? 0.4 : 0.9, z: 0.011 })];
  pt.forEach(add);
  degraus(add, 0, 8.0, 0.9, 3);
  const jc = grade({ x: -4.6, y: 9.2, cols: 2, lins: 1, dx: 7.0, dy: 0, jw: 2.1, jh: 1.7 });
  janelas(c, jc, { pAcesa: dia ? 0 : 1, grupos: 2, peitoril: false, moldura: tons(COR.amarelo.sombra) });
  c.anim.push(bandeira(add, 3.6, 15.0, COR.turquesa, COR.magenta, 6.5));
  c.anim.push(lanterna(add, -5.2, 5.0), lanterna(add, 5.2, 5.0));
  // pátio: balanço com pendência em ease, escorregador, bola que quica com squash, árvores
  const px = 19.5;
  add(traco([[px - 2.2, 0], [px - 1.0, 4.2], [px + 1.0, 4.2], [px + 2.2, 0]], 0.18, COR.azul, { ponta: 'redonda', z: 0.008 }));
  const bal = grupo('balanco', [traco([[0, 0], [0, -3.2]], 0.04, COR.cinza, { ponta: 'seca' }), traco([[0.9, 0], [0.9, -3.2]], 0.04, COR.cinza, { ponta: 'seca' }), volume(1.0, 0.18, COR.magenta, { x: 0.45, y: -3.35, ancora: [0.5, 0], raio: 0.05, z: 0.001 })], { x: px - 0.45, y: 4.2, z: 0.012 });
  c.raiz.add(bal);
  c.anim.push((t) => { const a = Math.sin(2 * Math.PI * t / 2.8); bal.rotation.z = rad(24 * (a < 0 ? -ease.out(-a) : ease.out(a))); });
  const esc = [poligono([[px + 3.4, 0], [px + 3.4, 3.0], [px + 4.1, 3.0], [px + 7.0, 0.35], [px + 7.0, 0]], COR.laranja, { grad: 'd', z: 0.009 }), traco([[px + 3.4, 3.0], [px + 7.0, 0.5]], 0.14, COR.amarelo, { ponta: 'redonda', z: 0.011 })];
  esc.forEach(add);
  add(traco([[px + 3.55, 0], [px + 3.55, 3.0]], 0.09, COR.cinza, { ponta: 'seca', z: 0.01 }));
  const bola = grupo('bola', [circulo(0.4, COR.vermelho, { grad: 'd' }), brilho(0.1, { x: -0.12, y: 0.14, z: 0.01 })], { x: px + 10.2, y: 0.4, z: 0.02 });
  c.raiz.add(bola);
  const sombraBola = add(elipse(0.4, 0.07, tons(COR.grafite.sombra), { x: px + 10.2, y: 0.03, grad: 'liso', op: 0.35, z: 0.001 }));
  c.anim.push((t) => { const u = frac(t / 1.3), v = Math.abs(Math.sin(Math.PI * u)); bola.position.y = 0.4 + 2.6 * (1 - Math.pow(1 - v, 2)) * (1 - 0.0); const k = 0.5 * Math.max(0, 1 - v * 6); bola.scale.set(1 + k, 1 - k, 1); sombraBola.scale.setScalar(1 - 0.5 * v); });
  [[-19.5, COR.verde], [px + 12.4, COR.limao]].forEach(([x, f], k) => { add(volume(0.6, 2.4, COR.marrom, { x, y: 0, ancora: [0.5, 0], raio: 0.2, z: 0.012 })); add(daPeca(blobs(34, semente + k, f, { w: 3.6, h: 3.0, rMin: 0.35, rMax: 0.8, x, y: 3.9, z: 0.014 }))); }); // árvores do pátio: da escola
  c.anim.push(bandeirinhas(add, -17, -6, 9.8, { barriga: 0.6, z: 0.02 }), bandeirinhas(add, 6, 17, 9.8, { barriga: 0.6, z: 0.02 }));
  return fim(c, { largura: 52, altura: 22 });
}

// ===================================================================== 9. fábrica
function chamine(add, x, h, wBase, wTopo, cor1, cor2) {
  const n = 6;
  for (let i = 0; i < n; i++) {
    const y0 = (h * i) / n, y1 = (h * (i + 1)) / n;
    const wa = wBase + (wTopo - wBase) * (i / n), wb = wBase + (wTopo - wBase) * ((i + 1) / n);
    add(poligono([[x - wa / 2, y0], [x + wa / 2, y0], [x + wb / 2, y1], [x - wb / 2, y1]], i % 2 ? cor2 : cor1, { grad: 'h', forca: 0.55, z: 0.002 * i }));
  }
  add(poligono([[x + wBase * 0.18, 0], [x + wBase / 2, 0], [x + wTopo / 2, h], [x + wTopo * 0.18, h]], tons(COR.roxo.sombra), { grad: 'liso', op: 0.35, z: 0.014 }));
  add(volume(wTopo + 0.8, 0.8, COR.grafite, { x, y: h - 0.1, ancora: [0.5, 0], raio: 0.1, z: 0.016 }));
  add(elipse((wTopo + 0.4) / 2, 0.18, tons(COR.tinta.base), { x, y: h + 0.7, grad: 'liso', z: 0.017 }));
}
export function fabrica({ semente = 9, dia = false } = {}) {
  const c = inicio('fabrica', semente, dia), { Rn, add } = c;
  brilhoJanelas(c, 50, 22, 8);
  // silo com cinta e escada
  add(volume(4.6, 12, COR.cinza, { x: -24, y: 0, ancora: [0.5, 0], raio: 0.3, z: 0.001 }));
  add(elipse(2.3, 1.5, claro(COR.cinza), { x: -24, y: 12, grad: 'v', z: 0.002 }));
  for (let k = 0; k < 4; k++) add(Rb(4.7, 0.3, escuro(COR.cinza), -24, 2 + k * 2.6, { grad: 'liso', op: 0.6, z: 0.003 }));
  add(traco([[-21.3, 1.5], [-21.3, 11.2]], 0.16, COR.grafite, { ponta: 'seca', z: 0.004 }));
  const deg = [];
  for (let y = 1.8; y < 11; y += 0.6) deg.push({ x: -21.6, y, w: 0.6, h: 0.07, cor: COR.grafite });
  add(lote(deg, { forca: 0.1, z: 0.005 }));
  // galpão de tijolo com dentes de serra
  const x0 = -19, w = 28, h = 11;
  add(recortar(retangulo(w, h, COR.coral, { x: x0 + w / 2, y: 0, ancora: [0.5, 0], grad: 'h', forca: 0.4, z: 0.001 }), [
    lote(Array.from({ length: 10 }, (_, k) => ({ x: x0, y: 1 + k, w, h: 0.07, cor: escuro(COR.coral) })), { forca: 0.05, z: 0.001 }),
    retangulo(w * 0.16, h * 1.3, escuro(COR.coral), { x: x0 + w * 0.93, y: h / 2, grad: 'v', forca: 0.2, op: 0.7, z: 0.002 }),
    retangulo(0.5, h, claro(COR.coral), { x: x0 + 0.2, y: h / 2, grad: 'liso', op: 0.8, z: 0.003 }),
  ]));
  for (let i = 0; i < 4; i++) {
    const xa = x0 + i * 7;
    add(recortar(poligono([[xa, h], [xa, h + 3.6], [xa + 7, h]], COR.roxo, { grad: 'd', forca: 0.6, z: 0.002 }), [lote(Array.from({ length: 5 }, (_, k) => ({ x: xa, y: h + 0.4 + k * 0.5, w: 7, h: 0.05, cor: escuro(COR.roxo) })), { forca: 0.05, z: 0.001 })]));
    add(R(0.4, 3.2, dia ? VIDRO_DIA : tons(COR.ciano.luz), xa, h, { grad: 'v', z: 0.004 }));
  }
  const jan = grade({ x: x0 + 2, y: 6.2, cols: 7, lins: 1, dx: 3.9, dy: 0, jw: 2.4, jh: 2.1 });
  janelas(c, jan, { pAcesa: dia ? 0.1 : 0.7, moldura: tons(COR.coral.sombra), grupos: 3, cortina: 0.1 });
  // portão de carga: porta de enrolar que sobe e desce com ease, luz laranja por dentro
  add(R(5.2, 4.2, COR.tinta, x0 + 3, 0, { grad: 'v', z: 0.004 }));
  add(R(4.6, 3.6, dia ? tons(COR.grafite.luz) : tons(COR.laranja.luz), x0 + 3.3, 0, { grad: 'v', op: 0.9, z: 0.005 }));
  const rolo = add(R(4.6, 3.6, COR.cinza, x0 + 3.3, 0.0, { grad: 'v', forca: 0.5, z: 0.006 }));
  const lamel = [];
  for (let k = 0; k < 8; k++) lamel.push({ x: x0 + 3.3, y: k * 0.45, w: 4.6, h: 0.05, cor: escuro(COR.cinza) });
  const lam = lote(lamel, { forca: 0.05, z: 0.007 }); add(lam);
  c.anim.push((t) => { const u = frac(t / 9), a = u < 0.2 ? 0 : u < 0.4 ? ease.inOut((u - 0.2) / 0.2) : u < 0.7 ? 1 : 1 - ease.inOut((u - 0.7) / 0.3); rolo.scale.y = 1 - 0.85 * a; lam.scale.y = 1 - 0.85 * a; rolo.position.y = 3.6 * 0 + 3.6 * a * 0.85; lam.position.y = 3.6 * a * 0.85; });
  // bloco alto de caldeiras com janela redonda
  add(corpo(10, 17, COR.coral, { x: 14, y: 0, raio: 0.08, z: 0.001 }));
  add(volume(10.8, 0.9, COR.roxo, { x: 14, y: 17, ancora: [0.5, 0], raio: 0.1, z: 0.004 }));
  add(circulo(2.4, COR.branco, { x: 13.4, y: 12.5, z: 0.006 })); add(circulo(1.9, dia ? VIDRO_DIA : COR.amarelo, { x: 13.4, y: 12.5, grad: 'd', z: 0.007 }));
  for (let k = 0; k < 8; k++) { const a = rad(k * 45); add(retangulo(0.07, 1.9, COR.branco, { x: 13.4, y: 12.5, rot: k * 22.5, grad: 'liso', z: 0.008 })); }
  add(volume(3.2, 5.0, COR.grafite, { x: 11.4, y: 0, ancora: [0.5, 0], raio: 0.1, z: 0.006 }));
  // engrenagem que gira com ease e luz giratória de alerta
  const dentes = Array.from({ length: 8 }, (_, k) => retangulo(0.4, 0.8, COR.grafite, { rot: k * 45, y: 0, ancora: [0.5, 0.5], z: 0.0 }));
  const eng = grupo('engrenagem', [circulo(1.0, COR.cinza, { grad: 'd' }), ...dentes.map((d, k) => { d.position.set(Math.sin(rad(k * 45)) * 1.1, Math.cos(rad(k * 45)) * 1.1, 0.001); return d; }), circulo(0.35, COR.grafite, { grad: 'liso', z: 0.002 })], { x: 16.5, y: 5.5, z: 0.02 });
  c.raiz.add(eng);
  c.anim.push((t) => { eng.rotation.z = rad(-(t * 38 + 22 * Math.sin(t * 0.9))); });
  const sirene = grupo('sirene', [daPeca(halo(2.4, COR.vermelho.base, 0.8)), circulo(0.28, COR.vermelho, { grad: 'r', z: 0.001 })], { x: -17.4, y: 12.0, z: 0.02 });
  add(Rb(0.6, 0.5, COR.grafite, -17.4, h, { z: 0.01 })); c.raiz.add(sirene);
  c.anim.push((t) => { const p = pulso(t, 2.4, 0.1, 2); sirene.children[0].material.opacity = 0.1 + 0.9 * p; sirene.scale.setScalar(0.7 + 0.5 * p); });
  // chaminés listradas e canos com vapor
  chamine(add, 22.5, 38, 3.2, 2.4, COR.vermelho, COR.branco);
  chamine(add, 27.5, 31, 2.8, 2.0, COR.vermelho, COR.branco);
  add(traco([[-19.5, 14.7], [-8, 14.7], [8, 17.5]], 0.45, COR.magenta, { ponta: 'redonda', z: 0.02 }));
  add(traco([[-24, 12.6], [-24, 14.7]], 0.45, COR.magenta, { z: 0.02 }));
  [-14, -4].forEach((x) => add(volume(0.9, 0.9, COR.amarelo, { x, y: 14.3, ancora: [0.5, 0], raio: 0.2, z: 0.022 })));
  const f1 = fumaca({ x: 22.5, y: 38.8, altura: 16, n: 7, raio: 1.6, vento: 2.4, periodo: 7, cor: COR.cinza, z: 0.7, semente: 1 });
  const f2 = fumaca({ x: 27.5, y: 31.8, altura: 16, n: 7, raio: 1.4, vento: 2.4, periodo: 7, fase: 0.45, cor: COR.cinza, z: 0.75, semente: 2 });
  const f3 = fumaca({ x: -8, y: 15.4, altura: 5, n: 4, raio: 0.5, vento: 1.2, periodo: 3.4, cor: COR.branco, z: 0.8, semente: 3 });
  c.raiz.add(f1.raiz, f2.raiz, f3.raiz); c.anim.push(f1.animar, f2.animar, f3.animar);
  c.anim.push(antena(add, 22.5, 38.8, 1.0, { periodo: 1.8 }));
  // esteira com caixas que andam em laço (ease na entrada e na saída) e caixotes empilhados
  add(R(9.6, 0.34, COR.grafite, 30.5 - 0.0, 0.9, { raio: 0.1, z: 0.01 }));
  [31.4, 38.4].forEach((x) => { add(circulo(0.32, COR.cinza, { x, y: 0.75, grad: 'd', z: 0.012 })); add(Rb(0.1, 0.6, COR.grafite, x, 0, { z: 0.011 })); });
  const caixas = [0, 1, 2].map((k) => { const m = volume(1.2, 0.9, [COR.laranja, COR.amarelo, COR.turquesa][k], { x: 0, y: 1.24, ancora: [0.5, 0], raio: 0.06, z: 0.02 }); c.raiz.add(m); return m; });
  c.anim.push((t) => caixas.forEach((m, k) => { const u = frac(t / 7 + k / 3); m.position.x = 31.2 + ease.inOut(u) * 7.8; m.scale.setScalar(Math.min(1, u * 8, (1 - u) * 8)); }));
  enquadre(c.raiz, -31, 0, 31, 57);
  return fim(c, { largura: 62, altura: 58 });
}

// ===================================================================== 10. prédio antigo com telhado de mansarda
function janelaArco(c, x, y, w, h, vidro, acesa, k) {
  const { add } = c;
  add(Rb(w + 0.5, h + 0.1, COR.branco, x, y - 0.1, { grad: 'v', forca: 0.3, z: 0.004 })); add(elipse((w + 0.5) / 2, (w + 0.5) / 2, COR.branco, { x, y: y + h, grad: 'v', forca: 0.3, z: 0.004 }));
  add(Rb(w, h, vidro, x, y, { grad: 'v', z: 0.005 })); add(elipse(w / 2, w / 2, vidro, { x, y: y + h, grad: 'v', z: 0.005 }));
  add(Rb(0.1, h + w / 2, COR.branco, x, y, { z: 0.007 }));
  add(Rb(w + 0.7, 0.16, claro(COR.areia), x, y - 0.32, { grad: 'v', z: 0.006 }));
  if (acesa) {
    const a = add(Rb(w, h, COR.amarelo, x, y, { grad: 'v', z: 0.006 })), b = add(elipse(w / 2, w / 2, COR.amarelo, { x, y: y + h, grad: 'v', z: 0.006 }));
    for (const m of [a, b]) { m.material = m.material.clone(); m.material.transparent = true; }
    c.anim.push((t) => { const o = c.dia ? 0.2 : 0.6 + 0.4 * pulso(t, 5.5 + (k % 4), k * 0.17, 2.4); a.material.opacity = b.material.opacity = o; });
  }
}
export function antigo({ semente = 10, dia = false, cor = COR.areia } = {}) {
  const c = inicio('antigo', semente, dia), { Rn, add } = c;
  const w = 17, h = 21, hm = 7.5;
  brilhoJanelas(c, w * 1.4, h + hm, 14);
  add(corpo(1.3, 3.4, COR.marrom, { x: -5.2, y: h + 2.5, raio: 0.05 })); add(corpo(1.3, 3.4, COR.marrom, { x: 4.4, y: h + 2.5, raio: 0.05 }));
  add(volume(1.8, 0.45, escuro(COR.marrom), { x: -5.2, y: h + 5.6, ancora: [0.5, 0], raio: 0.05, z: 0.01 })); add(volume(1.8, 0.45, escuro(COR.marrom), { x: 4.4, y: h + 5.6, ancora: [0.5, 0], raio: 0.05, z: 0.01 }));
  add(corpo(w, h, cor, { raio: 0.1 }));
  const pedra = [];
  for (let k = 1; k < 7; k++) pedra.push({ x: -w / 2, y: k * 1.0, w, h: 0.08, cor: escuro(cor) });
  for (let k = 0; k < 5; k++) for (let j = 0; j < 3; j++) pedra.push({ x: -w / 2 + 0.6 + k * 3.6 + (j % 2) * 1.8, y: 0, w: 0.07, h: 1.0, cor: escuro(cor) });
  add(lote(pedra.filter((p) => p.y + p.h <= 7.2), { forca: 0.05, z: 0.002 }));
  add(R(w, 1.6, escuro(cor), -w / 2, 0, { grad: 'v', forca: 0.3, z: 0.003 }));
  [7.3, 14.2].forEach((y) => add(volume(w + 0.7, 0.55, claro(cor), { x: 0, y, ancora: [0.5, 0], raio: 0.06, z: 0.004 })));
  add(volume(w + 1.2, 0.95, claro(cor), { x: 0, y: h - 0.4, ancora: [0.5, 0], raio: 0.08, z: 0.005 }));
  const dent = [];
  for (let k = 0; k < 30; k++) dent.push({ x: -w / 2 - 0.2 + k * 0.6, y: h - 0.55, w: 0.3, h: 0.28, cor: escuro(cor) });
  add(lote(dent, { forca: 0.1, z: 0.006 }));
  // mansarda: telhado inclinado de telhas, lucarnas, cumeeira
  const tel = [];
  for (let k = 1; k < 8; k++) { const yy = h + 0.3 + k * 0.9, m = (yy - h - 0.3) / (hm - 0.3); tel.push({ x: -w / 2 - 0.6 + m * 2.2, y: yy, w: w + 1.2 - m * 4.4, h: 0.09, cor: escuro(COR.turquesa) }); }
  const col = [];
  for (let k = 0; k < 14; k++) col.push({ x: -w / 2 + k * 1.26, y: h + 0.3, w: 0.06, h: hm - 0.3, cor: escuro(COR.turquesa) });
  add(recortar(poligono([[-w / 2 - 0.6, h + 0.3], [w / 2 + 0.6, h + 0.3], [w / 2 - 1.6, h + hm], [-w / 2 + 1.6, h + hm]], COR.turquesa, { grad: 'd', forca: 0.65, z: 0.006 }), [lote(tel, { forca: 0.05, z: 0.001 }), lote(col, { forca: 0.05, z: 0.001 })]));
  add(volume(w - 3.0, 0.5, escuro(COR.turquesa), { x: 0, y: h + hm - 0.1, ancora: [0.5, 0], raio: 0.05, z: 0.008 }));
  [-4.6, 0, 4.6].forEach((x, k) => {
    add(volume(2.0, 2.0, claro(cor), { x, y: h + 1.0, ancora: [0.5, 0], raio: 0.06, z: 0.009 }));
    add(poligono([[x - 1.35, h + 3.0], [x + 1.35, h + 3.0], [x, h + 4.4]], escuro(COR.turquesa), { grad: 'h', z: 0.01 }));
    add(Rb(1.2, 1.5, c.vidro, x, h + 1.3, { grad: 'v', z: 0.011 }));
    const l = add(Rb(1.2, 1.5, COR.amarelo, x, h + 1.3, { grad: 'v', z: 0.012 }));
    l.material = l.material.clone(); l.material.transparent = true;
    c.anim.push((t) => { l.material.opacity = dia ? 0.2 : 0.4 + 0.6 * pulso(t, 6 + k * 1.7, k * 0.3, 2.2); });
  });
  // janelas em arco, 3 andares x 4 colunas, com sacada de ferro no andar nobre
  const cx = [-6.0, -2.0, 2.0, 6.0];
  for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) {
    if (j === 0 && (i === 1 || i === 2)) continue;
    janelaArco(c, cx[i], 2.2 + j * 6.2, 1.7, 2.7, c.vidro, !dia && Rn.sim(0.55), j * 4 + i);
    if (j === 1) { const g = []; for (let b = 0; b < 8; b++) g.push({ x: cx[i] - 1.2 + b * 0.34, y: 8.0, w: 0.07, h: 0.8, cor: COR.grafite }); add(lote(g, { forca: 0.2, z: 0.008 })); add(Rb(2.8, 0.1, COR.grafite, cx[i], 8.8, { z: 0.009 })); add(Rb(2.8, 0.18, claro(cor), cx[i], 7.8, { z: 0.008 })); }
  }
  // porta central em arco, degraus, lampiões
  add(Rb(3.6, 3.6, COR.branco, 0, 1.0, { grad: 'v', z: 0.004 })); add(elipse(1.8, 1.8, COR.branco, { x: 0, y: 4.6, grad: 'v', z: 0.004 }));
  add(Rb(3.0, 3.5, COR.marrom, 0, 1.0, { grad: 'h', z: 0.006 })); add(elipse(1.5, 1.4, COR.marrom, { x: 0, y: 4.5, grad: 'h', z: 0.006 }));
  add(Rb(0.12, 3.5, escuro(COR.marrom), 0, 1.0, { z: 0.008 })); add(circulo(0.1, COR.amarelo, { x: 0.35, y: 2.6, z: 0.009 }));
  degraus(add, 0, 5.2, 1.0, 3);
  c.anim.push(lanterna(add, -2.6, 3.0), lanterna(add, 2.6, 3.0));
  // heras que sobem pela lateral esquerda e balançam (blobs em 5 tons), vasos nas sacadas
  const hera = daPeca(blobs(60, semente + 5, COR.verde, { w: 2.6, h: 12, rMin: 0.25, rMax: 0.6, x: -w / 2 + 0.6, y: 6.4, z: 0.02 }));
  c.raiz.add(hera);
  c.anim.push((t) => { hera.rotation.z = rad(1.6 * Math.sin(2 * Math.PI * t / 4.2)); hera.position.x = -w / 2 + 0.6 + 0.12 * Math.sin(2 * Math.PI * t / 3.1); });
  // relógio de ponteiros sem números no frontão e cata-vento que oscila com ease
  add(circulo(1.2, COR.branco, { x: 0, y: h + 6.0, z: 0.02 })); add(circulo(1.0, COR.branco, { x: 0, y: h + 6.0, grad: 'd', z: 0.021 }));
  const m1 = grupo('pm', [Rb(0.1, 0.8, COR.grafite, 0, 0, { grad: 'liso' })], { x: 0, y: h + 6.0, z: 0.5 }), m2 = grupo('ph', [Rb(0.15, 0.55, COR.grafite, 0, 0, { grad: 'liso' })], { x: 0, y: h + 6.0, z: 0.49 });
  c.raiz.add(m1, m2);
  c.anim.push((t) => { const k = Math.floor(t / 2.5), u = ease.suave(lim(t / 2.5 - k)); m1.rotation.z = -rad(6 * k + 6 * u * (1 + 0.15 * Math.sin(Math.PI * u))); m2.rotation.z = -rad(100 + t * 0.4); });
  const cata = grupo('cata-vento', [traco([[0, 0], [0, 1.6]], 0.07, COR.grafite, { ponta: 'seca' }), poligono([[-0.7, 1.5], [0.7, 1.75], [0.7, 1.35]], COR.laranja, { grad: 'h', z: 0.001 }), circulo(0.14, COR.amarelo, { y: 1.6, z: 0.002 })], { x: 0, y: h + hm - 0.1, z: 0.02 });
  c.raiz.add(cata);
  c.anim.push((t) => { cata.rotation.z = rad(5 * Math.sin(2 * Math.PI * t / 3.6)); });
  const f = fumaca({ x: 4.4, y: h + 6.2, altura: 8, n: 5, raio: 0.5, vento: 1.8, periodo: 6, cor: COR.cinza, z: 0.5, semente });
  c.raiz.add(f.raiz); c.anim.push(f.animar);
  enquadre(c.raiz, -11, 0, 11, h + hm + 14);
  return fim(c, { largura: 21, altura: h + hm + 8 });
}

export const PREDIOS_B = { loja, hospital, escola, fabrica, antigo };
