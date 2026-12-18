// Vistas de FRENTE e de COSTAS da família `pessoas` (v8) e o conjunto de vistas (lado direito, frente, lado esquerdo, costas) com virada.
// Por que existe: a pessoa original só existe de lado (3/4). Aqui o MESMO personagem (mesma semente, cores, cabelo, roupa, medidas) ganha a vista de frente e de costas,
// com o mesmo ciclo de andar por cinemática inversa PROJETADO: a altura de cada articulação vem da mesma pose (o pé mais baixo encosta no chão, sem afundar), as pernas e os
// braços encurtam na tela pelo cosseno do ângulo (o passo vai em direção à câmera), o quadril balança para o lado do pé de apoio, o tronco e a cabeça compensam.
// Uso:
//   const p = criarPessoaVista({ ...opcoes, vista: 'frente' | 'costas', pose: 'parado' | 'andando' | 'acenando' });   // mesma API de criarPessoa: raiz, animar(t), medidas, juntas...
//   const v = criarPessoaVistas({ ...opcoes });  v.animar(t, nome, yaw)  // yaw em graus: 0 lado direito, 90 frente, 180 lado esquerdo, 270 costas; entre as vistas há uma virada com achatamento
// O deslocamento do andar (velocidade, deslocamento) é ao longo da profundidade: quem monta a cena decide como mover (descer na tela e crescer, por exemplo).
import { COR, PELE, tons, mistura, naPaleta } from '../kit/cor.js';
import { elipse, circulo, retangulo, poligono, caminho, grupo, pivo, rad } from '../kit/forma.js';
import { recortar, sombraDeChao } from '../kit/detalhe.js';
import { membroContinuo } from '../kit/membro.js';
import { respirar, piscada } from '../kit/anim.js';
import { pose as poseDe, PERIODOS, baixoDoPe, marcha } from './pessoas_poses.js';
import { Zc, comZ, tom, escuro, meioTom, tomCabelo, medidas, volumePoly, membro, lerp, lim } from './pessoas_forma.js';
import { roupa } from './pessoas_roupa.js';
import { resolver, criarPessoa } from './pessoas.js';
import { pontosCabeca, arcoPts } from './pessoas_rosto.js';

const FR = 1.4; // largura de frente / profundidade de perfil do tronco

// ---------- cabelo de frente e de costas (formas chapadas, na cor do cabelo) ----------
function cabeloVista(estilo, C, costas) {
  const { rx, ry, s, t, pt } = C, tras = [], frente = [], oscila = [];
  const P = (x, y) => [x * rx, y * ry];
  const contorno = pontosCabeca(rx, ry, C.qx, C.N); // 72 pontos, de 0 a 360 graus: o boné segue o MESMO contorno da cabeça (superelipse), sem deixar cantos de pele
  const arco = (a0, a1, esc = 1.08) => contorno.filter((_, i) => i * 5 >= a0 - 1 && i * 5 <= a1 + 1).map(([x, y]) => [x * esc, y * esc]);
  const LINHA = [[-1.0, 0.1], [-0.98, 0.45], [-0.7, 0.72], [-0.2, 0.8], [0.3, 0.78], [0.75, 0.7], [0.98, 0.45], [1.0, 0.1]];
  const bone = (linha = LINHA, cor = t) => poligono([...arco(8, 172), ...linha.map(([x, y]) => P(x, y))], cor, { grad: 'liso' });
  // de costas a cabeça é coberta até a nuca: topo + borda baixa (baixo = quanto desce, em ry)
  const cobertura = (baixo, cor = t) => poligono([...arco(0, 180, 1.07), ...[[-1.05, -0.05], [-0.92, -baixo * 0.7], [-0.5, -baixo * 0.97], [0, -baixo], [0.5, -baixo * 0.97], [0.92, -baixo * 0.7], [1.05, -0.05]].map(([x, y]) => P(x, y))], cor, { grad: 'liso' });
  const cadeia = (x, y, rot, n, zBase, atraso) => { // trança: elos em cadeia que balançam
    let ult = null, raizT = null;
    const seg = 0.075 * s;
    for (let i = 0; i < n; i++) {
      const w = lerp(0.085, 0.055, i / Math.max(1, n - 1)) * s;
      const el = elipse(w / 2, seg * 0.66, t, { y: -seg * 0.5, rot: i % 2 ? 22 : -22, grad: 'liso' });
      el.position.z = 0.0003 * i;
      const no = pivo(0, i === 0 ? 0 : -seg, [el]);
      if (ult) ult.add(no); else raizT = no;
      ult = no;
      oscila.push({ no, amp: 5, hz: 1, fase: 0.2, atraso: 0.07 * (i + 1), base: i === 0 ? rot : 0 });
    }
    const conta = circulo(0.03 * s, tom(pt), { y: -seg * 0.95, grad: 'liso' }); conta.position.z = 0.0003 * n; ult.add(conta);
    raizT.position.set(x, y, Zc(zBase)); raizT.rotation.z = rad(rot);
    return raizT;
  };
  switch (estilo) {
    case 'careca': break;
    case 'curto': case 'topete': {
      if (costas) frente.push(comZ(cobertura(C.homem ? 0.45 : 0.62), 14));
      else {
        frente.push(comZ(bone(estilo === 'topete' ? LINHA.map(([x, y]) => [x, y > 0.5 ? y + 0.05 : y]) : LINHA), 14));
        const mecha = elipse(0.46 * rx, 0.14 * ry, t, { x: -0.3 * rx, y: 0.84 * ry, rot: 14, grad: 'liso' }); mecha.position.z = Zc(14.2); frente.push(mecha);
      }
      if (estilo === 'topete') { const tp = elipse(0.9 * rx, 0.38 * ry, t, { x: 0.22 * rx, y: 1.04 * ry, rot: -16, grad: 'liso' }); tp.position.z = Zc(14.3); frente.push(tp); }
      break;
    }
    case 'longo': {
      if (costas) {
        frente.push(comZ(cobertura(0.7), 14));
        tras.push(comZ(poligono([[-1.0, -0.3], [-1.1, -1.0], [-1.05, -1.8], [-0.7, -2.1], [0.7, -2.1], [1.05, -1.8], [1.1, -1.0], [1.0, -0.3]].map(([x, y]) => P(x, y)), t, { grad: 'liso' }), 9.8));
      } else {
        frente.push(comZ(bone(), 14));
        for (const sg of [-1, 1]) tras.push(comZ(poligono([[0.95, 0.3], [1.14, -0.3], [1.2, -1.4], [1.0, -2.2], [0.76, -2.05], [0.8, -1.0], [0.9, -0.1]].map(([x, y]) => P(sg * x, y)), t, { grad: 'liso' }), 9.8));
      }
      break;
    }
    case 'coque': {
      frente.push(comZ(costas ? cobertura(0.55) : bone(), 14));
      const c = circulo(0.4 * rx, t, { y: 1.12 * ry + 0.02 * rx, grad: 'liso' }); c.position.z = Zc(14.3); frente.push(c);
      break;
    }
    case 'cacheado': {
      const nb = 10;
      for (let i = 0; i < nb; i++) {
        const a = lerp(-15, 195, i / (nb - 1)), cacho = circulo(0.4 * rx, t, { grad: 'liso' });
        cacho.position.set(Math.cos(rad(a)) * 1.12 * rx, 0.3 * ry + Math.sin(rad(a)) * 1.0 * ry, Zc(0.3) + i * 0.0003);
        tras.push(cacho);
      }
      frente.push(comZ(costas ? cobertura(0.5) : bone(), 14));
      break;
    }
    case 'trancas': {
      frente.push(comZ(costas ? cobertura(0.55) : bone(), 14));
      for (const sg of [-1, 1]) (costas ? frente : tras).push(cadeia(sg * 0.92 * rx, -0.2 * ry, sg * -8, 6, costas ? 14.4 : 9.7));
      break;
    }
    case 'rabo': {
      frente.push(comZ(costas ? cobertura(0.5) : bone(), 14));
      const nos = [];
      let ult = null, raizR = null;
      [[0.13, 0.1, 0.07], [0.12, 0.07, 0.045], [0.1, 0.045, 0.012]].forEach(([len, w0, w1], i) => {
        const m = membro(len * s * 1.3, [[0, w0 * s], [0.5, (w0 * 0.85 + w1 * 0.15) * s], [1, w1 * s]], t, { forca: 0, sombra: false });
        const no = pivo(0, i === 0 ? 0 : -0.13 * s * 1.3 + 0.01 * s, [m]);
        if (ult) ult.add(no); else raizR = no;
        ult = no; nos.push(no);
      });
      raizR.position.set(costas ? 0 : -0.95 * rx, costas ? 0.5 * ry : 0.5 * ry, Zc(costas ? 14.5 : 0.5));
      raizR.rotation.z = rad(costas ? 0 : 30);
      (costas ? frente : tras).push(raizR);
      nos.forEach((n, i) => oscila.push({ no: n, amp: 9, hz: 1, fase: 0.5, atraso: 0.09 * (i + 1), base: i === 0 ? (costas ? 0 : 30) : 4 }));
      break;
    }
    case 'lenco': {
      frente.push(comZ(costas ? cobertura(0.5, tom(pt)) : bone(LINHA, tom(pt)), 14));
      const no = circulo(0.2 * rx, tom(pt), { x: costas ? 0 : -1.0 * rx, y: costas ? -0.45 * ry : 0.5 * ry, grad: 'liso' }); no.position.z = Zc(14.3); frente.push(no);
      break;
    }
    case 'bone': {
      frente.push(comZ(costas ? cobertura(0.45, tom(pt)) : bone(LINHA, tom(pt)), 15));
      if (!costas) { const aba = elipse(0.95 * rx, 0.13 * ry, tons(tom(pt).sombra), { y: 0.72 * ry, grad: 'liso' }); aba.position.z = Zc(15.1); frente.push(aba); }
      else { const fita = retangulo(0.5 * rx, 0.08 * ry, tons(tom(pt).sombra), { y: 0.25 * ry, grad: 'liso', raio: 0.03 * ry }); fita.position.z = Zc(15.1); frente.push(fita); }
      break;
    }
    default: break;
  }
  return { tras, frente, oscila };
}

// ---------- sapato de frente / de costas ----------
function sapatoVista(M, sp, tn, costas) {
  const s = M.pe, h = M.tornozelo, w = (M.wCanela * 1.55 + 0.02 * s) * (costas ? 0.9 : 1), so = (sp.tipo === 'social' ? 0.014 : 0.026) * s;
  const raiz = grupo('sapato-vista');
  const cima = retangulo(w, h + 0.035 * s, tn(sp.cor), { y: 0.035 * s, ancora: [0.5, 1], raio: Math.min(w * 0.4, 0.03 * s), grad: 'v', forca: 0.2 });
  const sola = retangulo(w * 1.05, so, tn(tom(sp.solado)), { y: -h + so, ancora: [0.5, 1], raio: so * 0.45, grad: 'liso' });
  sola.position.z = 0.0004;
  raiz.add(cima, sola);
  return raiz;
}

// ---------- acessórios da cabeça nas duas vistas ----------
function acessoriosCabeca(nome, C, costas) {
  const { rx, ry } = C, L = [];
  const c1 = tom(C.cor), c2 = tom(C.cor2);
  const p = (m, z) => L.push(comZ(m, z));
  switch (nome) {
    case 'oculos': {
      const cor = tom(C.armacao || 'grafite');
      if (costas) { p(retangulo(2.1 * rx, 0.03 * ry, cor, { y: C.ey * ry, grad: 'liso' }), 15.9); break; }
      for (const sg of [-1, 1]) {
        const aro = elipse(C.er * 1.45, C.er * 1.45, tons(COR.branco.base), { grad: 'liso', op: 0.001 });
        void aro;
        const r1 = circulo(C.er * 1.5, cor, { x: sg * C.ex * rx, y: C.ey * ry, grad: 'liso' }), r2 = circulo(C.er * 1.28, tons(COR.branco.base), { x: sg * C.ex * rx, y: C.ey * ry, grad: 'liso', op: 0.18 });
        p(r1, 15.8); p(r2, 15.85);
        const furo = circulo(C.er * 1.28, tons(naPaleta('#FFFFFF')), { x: sg * C.ex * rx, y: C.ey * ry, grad: 'liso', op: 0.0 }); void furo;
      }
      p(retangulo(C.er * 0.5, 0.035 * ry, cor, { y: C.ey * ry, grad: 'liso' }), 16.1);
      break;
    }
    case 'oculos-protecao': {
      p(retangulo(2.15 * rx, 0.16 * ry, COR.grafite, { y: C.ey * ry, grad: 'liso' }), 15.8);
      if (!costas) p(retangulo(1.9 * rx, 0.5 * ry, COR.ciano, { y: C.ey * ry, raio: 0.2 * ry, op: 0.25, grad: 'liso' }), 16.2);
      break;
    }
    case 'fones': {
      const ext = arcoPts(1.04 * rx, 1.22 * ry, 0, 180, 18), int = arcoPts(1.04 * rx, 1.22 * ry, 0, 180, 18, 0.94).reverse();
      p(poligono([...ext, ...int].map(([x, y]) => [x, y - 0.1 * ry]), c1, { grad: 'liso' }), 15);
      for (const sg of [-1, 1]) p(circulo(0.2 * rx, c1, { x: sg * 1.02 * rx, y: -0.1 * ry, grad: 'liso' }), 15.2);
      break;
    }
    case 'brincos':
      for (const sg of [-1, 1]) p(circulo(0.07 * rx, tons(COR.amarelo.base), { x: sg * 1.0 * rx, y: -0.34 * ry, grad: 'liso' }), 14.5);
      break;
    case 'capacete': {
      p(poligono(arcoPts(1.14 * rx, 1.02 * ry, 0, 180, 24).map(([x, y]) => [x, y + 0.5 * ry]), c2, { grad: 'liso' }), 15);
      p(retangulo(2.5 * rx, 0.16 * ry, tons(c2.sombra), { y: 0.52 * ry, grad: 'liso' }), 15.1);
      break;
    }
    case 'quepe': {
      p(retangulo(2.15 * rx, 0.7 * ry, c2, { y: 0.92 * ry, raio: 0.2 * ry, grad: 'liso' }), 15);
      if (!costas) p(retangulo(1.5 * rx, 0.12 * ry, COR.tinta, { y: 0.55 * ry, raio: 0.05 * ry, grad: 'liso' }), 15.2);
      break;
    }
    case 'toque': {
      p(retangulo(1.9 * rx, 0.42 * ry, COR.branco, { y: 0.66 * ry, grad: 'liso' }), 15);
      [[-0.55, 1.42, 0.6], [0.55, 1.42, 0.6], [0, 1.78, 0.72], [0, 1.12, 0.72]].forEach(([x, y, r], i) => p(circulo(r * rx, COR.branco, { x: x * rx, y: y * ry, grad: 'liso' }), 15.05 + i * 0.01));
      break;
    }
    case 'capacete-astronauta': {
      p(circulo(1.55 * rx, COR.branco, { y: 0.02 * ry, op: 0.18, grad: 'liso' }), 15);
      break;
    }
    default: break;
  }
  return L;
}

// ---------- a pessoa de frente ou de costas ----------
export function criarPessoaVista(opcoes = {}) {
  const costas = opcoes.vista === 'costas', vista = costas ? 'costas' : 'frente';
  const o = resolver(opcoes), M = medidas(o.corpo, o.altura, o.escala, o.genero);
  const s = M.c, h = M.tronco, homem = M.genero === 'm', crianca = M.corpo === 'crianca';
  const pele = PELE[o.pele] || PELE.trigo, spec = roupa(o.roupa.tipo, o.roupa, M), lg = spec.largMembro || 1;
  const periodo = o.periodo || M.periodo;
  const add = (g, m, z) => { m.position.z = Zc(z); g.add(m); return m; };
  const raiz = grupo('pessoa-' + vista), corpoG = grupo('corpo');
  raiz.add(corpoG);
  const sombra = comZ(grupo('sombra', [sombraDeChao(0.62 * s, 0.3, { y: 0.004 }), sombraDeChao(0.42 * s, 0.16, { y: 0.004, z: 0.0004 })]), -4);
  raiz.add(sombra);

  const Wsh = M.ombroX * FR * spec.esp, Wq = M.quadrilX * FR * 1.02 * spec.esp, Wc = (homem ? lerp(M.cinturaX * FR, Wsh, 0.55) : M.cinturaX * FR) * spec.esp, hipX = M.wCoxa * lg * 0.5 + 0.014 * s;
  const lado = (i) => (i === 0 ? -1 : 1);

  // ----- pernas: o tubo se estica na vertical pelo cosseno do ângulo (o passo vai em direção à câmera) -----
  const pernas = [0, 1].map((i) => {
    const g = pivo(lado(i) * hipX, M.hipY);
    const f1 = M.coxa / (M.coxa + M.canela), entre = (u) => f1 + (1 - f1) * u;
    const est = [[0, M.wCoxa * lg], [0.4 * f1, M.wCoxa * lg * 0.94], [f1, M.wJoelho * lg], [entre(0.28), M.wJoelho * lg * 1.04], [entre(0.7), M.wCanela * lg], [1, M.wCanela * lg * 0.85]];
    const fita = membroContinuo({ L1: M.coxa, L2: M.canela, est, cor: spec.coxa || pele, forca: 0.12, nome: 'perna-' + vista, faixas: 'simples' });
    const tubo = grupo('tubo-perna'); tubo.add(fita.raiz);
    if (spec.shorts) { const sh = retangulo(M.wCoxa * lg * 1.14, M.coxa * 0.64, tom(spec.shorts), { y: M.wCoxa * 0.05, ancora: [0.5, 1], raio: 0.02 * s, grad: 'v', forca: 0.1 }); sh.position.z = 0.0004; tubo.add(sh); }
    if (spec.meia) { const me = retangulo(M.wCanela * lg * 1.1, M.canela * 0.36, tom(spec.meia), { y: -M.coxa - M.canela * 0.22, ancora: [0.5, 1], grad: 'liso' }); me.position.z = 0.0004; tubo.add(me); }
    g.add(tubo);
    const sap = sapatoVista(M, spec.sapato, (c) => c, costas); sap.position.z = Zc(0.5); g.add(sap);
    corpoG.add(g);
    return { g, tubo, sap, fita };
  });

  // ----- tronco, saia e detalhes -----
  const tronco = pivo(0, M.hipY);
  corpoG.add(tronco);
  const peito = grupo('peito');
  tronco.add(peito);
  const descer = spec.descer, rs = Math.min(0.085, Wsh * 0.2), ds = 0.03, rb = Math.min(0.05, Wq * 0.1);
  const base = caminho([
    ['m', -Wq / 2 + rb, -descer], ['l', Wq / 2 - rb, -descer], ['q', Wq / 2, -descer, Wq / 2, -descer + rb], ['q', Wq / 2, h * 0.22, Wc / 2, h * 0.46],
    ['q', Wsh / 2, h * 0.64, Wsh / 2, h - rs - ds], ['q', Wsh / 2, h - ds, Wsh / 2 - rs, h - ds], ['q', Wsh * 0.2, h - ds * 0.9, 0.08, h + 0.004], ['l', -0.08, h + 0.004],
    ['q', -Wsh * 0.2, h - ds * 0.9, -(Wsh / 2 - rs), h - ds], ['q', -Wsh / 2, h - ds, -Wsh / 2, h - rs - ds], ['q', -Wsh / 2, h * 0.64, -Wc / 2, h * 0.46],
    ['q', -Wq / 2, h * 0.22, -Wq / 2, -descer + rb], ['q', -Wq / 2, -descer, -Wq / 2 + rb, -descer], ['z'],
  ], spec.torso, { grad: 'v', forca: 0.15 });
  add(peito, volumePoly(base, { x0: -Wsh / 2, x1: Wsh / 2, y0: -descer, y1: h }, spec.torso), 6);
  const c2 = tom(o.roupa.cor2 || 'grafite');
  const tipo = o.roupa.tipo, det = [];
  if (tipo === 'jaleco' && !costas) det.push([poligono([[-0.07 * s, h - 0.005], [0.07 * s, h - 0.005], [0, 0.45 * h]], tom(o.roupa.cor2 || 'turquesa'), { grad: 'liso' }), 7], [retangulo(0.014 * s, 0.9 * h, tons(spec.torso.sombra), { y: 0.45 * h, grad: 'liso', op: 0.6 }), 7.1]);
  if (tipo === 'terno' && !costas) det.push([poligono([[-0.09 * s, h - 0.005], [0.09 * s, h - 0.005], [0, 0.44 * h]], COR.branco, { grad: 'liso' }), 7], [poligono([[-0.025 * s, 0.93 * h], [0.025 * s, 0.93 * h], [0.035 * s, 0.56 * h], [0, 0.46 * h], [-0.035 * s, 0.56 * h]], c2, { grad: 'liso' }), 7.3]);
  if (tipo === 'macacao-obra') det.push([retangulo(Wc * 1.02, 0.06 * s, tom(o.roupa.cor2 || 'amarelo'), { y: 0.55 * h, grad: 'liso' }), 7]);
  if (tipo === 'casaco-inverno') det.push([elipse(Wsh * 0.26, 0.055 * s, c2, { y: h + 0.01 * s, grad: 'liso' }), 10.4]);
  det.forEach(([m, z], i) => add(peito, m, z + i * 0.03));
  let abaG = null;
  if (spec.aba) {
    abaG = pivo(0, M.hipY);
    const topo = Wq / 2 * 1.02, fund = Wq / 2 + spec.aba.larg * 0.42;
    add(abaG, poligono([[-topo, 0.02], [topo, 0.02], [fund, -spec.aba.comp], [-fund, -spec.aba.comp]], spec.aba.cor, { grad: 'v', forca: 0.2 }), 5);
    corpoG.add(abaG);
  }

  // ----- adereços de corpo: poucos e chapados -----
  for (const nome of o.aderecos) {
    if (nome === 'mochila' || nome === 'mochila-astronauta') {
      const cor = nome === 'mochila' ? c2 : tom('cinza');
      if (costas) add(peito, volumePoly(retangulo(Wsh * 0.7, h * 0.78, cor, { x: 0, y: 0.5 * h, raio: 0.07 * s, grad: 'liso' }), { x0: -Wsh * 0.35, x1: Wsh * 0.35, y0: 0.11 * h, y1: 0.89 * h }, cor), 10);
      else for (const sg of [-1, 1]) add(peito, retangulo(0.05 * s, 0.8 * h, tons(cor.sombra), { x: sg * Wsh * 0.26, y: 0.5 * h, grad: 'liso' }), 9);
    } else if (nome === 'bolsa') {
      const cor = c2, sg = costas ? -1 : 1;
      add(peito, poligono([[-Wsh * 0.3 * sg, h * 0.95], [-Wsh * 0.2 * sg, h * 0.95], [Wsh * 0.34 * sg, 0.1 * h], [Wsh * 0.24 * sg, 0.1 * h]], tons(cor.sombra), { grad: 'liso' }), 8.5);
      add(peito, retangulo(0.15 * s, 0.12 * s, cor, { x: Wsh * 0.36 * sg, y: 0.05 * h, raio: 0.03 * s, grad: 'liso' }), 8.6);
    } else if (nome === 'avental' && !costas) {
      add(peito, poligono([[-0.14 * s, 0.82 * h], [0.14 * s, 0.82 * h], [0.2 * s, 0.22 * h], [0.2 * s, -0.34 * s], [-0.2 * s, -0.34 * s], [-0.2 * s, 0.22 * h]], c2, { grad: 'liso' }), 8.2);
    }
  }

  // ----- pescoço e cabeça -----
  const pesc = pivo(0, h);
  tronco.add(pesc);
  const wN = M.wBraco * 0.96 * M.pescocoW;
  add(pesc, retangulo(wN, M.pescoco + 0.06 * s, meioTom(pele, 0.18), { y: M.pescoco + 0.03 * s, ancora: [0.5, 1], grad: 'liso' }), 10);
  const cab = pivo(0, M.pescoco + 0.86 * M.ry);
  pesc.add(cab);
  const rx = M.rx, ry = M.ry, N = crianca ? 2.6 : homem ? 3.3 : 2.4, qx = crianca ? 0.05 : homem ? 0.025 : 0.09;
  const H = tomCabelo(o.cabelo.cor);
  const cranio = recortar(poligono(pontosCabeca(rx, ry, qx, N), pele, { grad: 'v', forca: 0.1 }), [elipse(0.42 * rx, 0.95 * ry, tons(mistura(pele.base, pele.sombra, 0.2)), { x: -1.0 * rx, y: -0.1 * ry, grad: 'liso' })]);
  add(cab, cranio, 11);
  for (const sg of [-1, 1]) add(cab, elipse((homem ? 0.12 : 0.1) * rx, (homem ? 0.19 : 0.16) * ry, tons(mistura(pele.base, pele.sombra, 0.22)), { x: sg * 1.0 * rx, y: -0.1 * ry, grad: 'liso' }), 10.5);
  const L = { er: (crianca ? 0.3 : homem ? 0.255 : 0.285) * rx, ey: 0.24 };
  L.ex = (L.er + 0.04 * rx) / rx;
  let olhos = [], boca = null, bocas = null;
  if (!costas) {
    olhos = [-1, 1].map((sg) => {
      const a = L.er;
      const gaze = grupo('olhar', [circulo(a * 0.5, COR.tinta, { grad: 'liso' })]);
      const aberto = grupo('aberto', [elipse(a, a, tons(COR.branco), { grad: 'liso' }), gaze]);
      const fechado = grupo('fechado', [caminho([['m', -a * 0.8, 0], ['q', 0, -a * 0.9, a * 0.8, 0], ['q', 0, -a * 0.36, -a * 0.8, 0], ['z']], COR.tinta, { grad: 'liso' })]);
      fechado.visible = false;
      const g = grupo('olho', [aberto, fechado], { x: sg * L.ex * rx, y: L.ey * ry });
      add(cab, g, 13);
      return { aberto, fechado, gaze, a };
    });
    add(cab, elipse(0.12 * rx * (crianca ? 0.9 : homem ? 1.18 : 0.92), 0.17 * ry * (crianca ? 0.9 : homem ? 1.15 : 0.92), tons(mistura(pele.base, pele.sombra, 0.3)), { y: -0.14 * ry, grad: 'liso' }), 12.6);
    const lab = tons(mistura(pele.sombra, COR.vermelho.sombra, 0.55)), w = 0.27 * rx * (crianca ? 0.9 : 1), hh = 0.07 * ry;
    const sorriso = grupo('sorriso', [caminho([['m', -w, 0.02 * ry], ['q', 0, -hh * 3.4, w, 0.02 * ry], ['q', 0, -hh, -w, 0.02 * ry], ['z']], lab, { grad: 'liso' })]);
    const aberta = grupo('aberta', [caminho([['m', -w, 0.03 * ry], ['q', 0, -hh * 0.4, w, 0.03 * ry], ['q', 0, -hh * 5.4, -w, 0.03 * ry], ['z']], lab, { grad: 'liso' })]);
    const oB = grupo('o', [elipse(0.085 * rx, 0.1 * ry, lab, { grad: 'liso' })]);
    const neutra = grupo('neutra', [retangulo(w * 1.3, 0.04 * ry, lab, { raio: 0.02 * ry, grad: 'liso' })]);
    bocas = { sorriso, aberta, o: oB, neutra };
    boca = grupo('boca', [sorriso, aberta, oB, neutra], { x: 0, y: -0.52 * ry });
    aberta.visible = false; oB.visible = false; neutra.visible = false;
    add(cab, boca, 13.1);
    const corB = tons(mistura(H.base, COR.tinta.base, 0.25));
    if (o.barba === 'barba') add(cab, poligono([[-0.84, -0.02], [-0.9, -0.5], [-0.6, -0.88], [0, -1.0], [0.6, -0.88], [0.9, -0.5], [0.84, -0.02], [0.66, -0.4], [0.3, -0.66], [0, -0.7], [-0.3, -0.66], [-0.66, -0.4]].map(([x, y]) => [x * rx, y * ry]), corB, { grad: 'liso' }), 12.8);
    if (o.barba === 'bigode' || o.barba === 'barba') add(cab, elipse(0.3 * rx, 0.065 * ry, corB, { y: -0.33 * ry, grad: 'liso' }), 13.05);
  }
  const C = { rx, ry, s, qx, N, t: H, pt: tom(o.cabelo.corPeca, 'vermelho'), homem, ex: L.ex, ey: L.ey, er: L.er, cor: o.roupa.cor, cor2: o.roupa.cor2, armacao: o.armacao };
  const pelo = cabeloVista(o.cabelo.estilo, C, costas);
  pelo.tras.forEach((m) => cab.add(m));
  pelo.frente.forEach((m) => cab.add(m));
  for (const nome of o.cabeca || []) acessoriosCabeca(nome, C, costas).forEach((m) => cab.add(m));

  // ----- braços: o tubo encurta pelo cosseno do ângulo de balanço; levantar o braço para o lado (acenar) gira o ombro -----
  const bracos = [0, 1].map((i) => {
    const sg = lado(i), longa = spec.manga === 'longa';
    const ombro = pivo(sg * (Wsh / 2 - M.wBraco * lg * 0.28), h - 0.05 * s);
    const fb = M.braco / (M.braco + M.antebraco), entreB = (u) => fb + (1 - fb) * u;
    const est = [[0, M.wBraco * lg], [0.5 * fb, M.wBraco * lg * 0.97], [fb, M.wCotovelo * lg], [entreB(0.25), M.wCotovelo * lg * 1.04], [1, M.wPulso * lg]];
    const fita = membroContinuo({ L1: M.braco, L2: M.antebraco, est, cor: longa ? spec.corManga : pele, forca: 0.1, nome: 'braco-' + vista, faixas: 'simples' });
    const tubo = grupo('tubo-braco'); tubo.add(fita.raiz);
    if (spec.manga === 'curta') { const m = membro(M.braco * 0.46, [[0, M.wBraco * lg * 1.2], [1, M.wBraco * lg * 1.25]], tom(spec.corManga), { forca: 0.1, capBase: false }); m.position.z = 0.0004; tubo.add(m); }
    add(ombro, tubo, 17);
    const mao = elipse(M.mao * 0.78, M.mao * 0.9, tom(spec.luva || pele), { grad: 'liso' });
    add(ombro, mao, 17.5);
    tronco.add(ombro);
    return { ombro, tubo, mao, fita, sg };
  });

  // ----- a pose: função PURA de t -----
  const oscila = [...pelo.oscila];
  const harm = (nome) => (nome === 'parado' ? 3 : nome === 'andando' ? 2 : 1);
  const mg = o.pose === 'andando' ? marcha(M, M.amp, periodo) : null;
  const animar = (t, nome = o.pose) => {
    const nm = nome === 'andando' || nome === 'acenando' ? nome : 'parado';
    const ctx = { fase: o.fase, amp: M.amp, periodo, M };
    const tp = nm === 'acenando' ? 0 : t; // acenando: o corpo fica parado e só o braço e o balanço do peso se movem (o loop é o do aceno, 2,4 s)
    const p0 = poseDe(nm === 'acenando' ? 'parado' : nm, tp, ctx), ph = poseDe(nm === 'acenando' ? 'parado' : nm, tp - 0.07, ctx);
    const caminhando = nm === 'andando';
    // pernas: altura do tornozelo = a mesma da pose de lado; o comprimento na tela encurta pelo cosseno
    const fw = [0, 1], bx = [0, 1];
    for (let i = 0; i < 2; i++) {
      const a1 = rad(p0.q[i]), a2 = rad(p0.q[i] + p0.j[i]);
      const ay = -(M.coxa * Math.cos(a1) + M.canela * Math.cos(a2));
      pernas[i].tubo.scale.y = Math.max(0.2, -ay / (M.coxa + M.canela));
      fw[i] = M.coxa * Math.sin(a1) + M.canela * Math.sin(a2);
      bx[i] = baixoDoPe(M, p0.q[i], p0.j[i], p0.pe[i]);
      pernas[i].sap.position.y = bx[i] + M.tornozelo; // o fundo do sapato desenhado é o ponto mais baixo REAL do pé (calcanhar ou ponta): sem flutuar quando o pé gira
    }
    // a perna que está mais para a frente (mais perto da câmera) fica na frente
    const frenteI = (fw[0] > fw[1]) === !costas ? 0 : 1;
    pernas[frenteI].g.position.z = Zc(4.5); pernas[1 - frenteI].g.position.z = Zc(3);
    pernas[frenteI].sap.position.z = Zc(0.5); pernas[1 - frenteI].sap.position.z = Zc(0.5);
    const baixo = Math.min(bx[0], bx[1]);
    corpoG.position.y = -(M.hipY + baixo) + p0.ele;
    // balanço do quadril para o lado do pé de apoio (o pé mais baixo), tronco e cabeça compensam
    const nm2 = nm === 'acenando' ? 'parado' : nm;
    const pesoEm = (tt) => { const q = poseDe(nm2, tt, ctx); return Math.tanh((baixoDoPe(M, q.q[0], q.j[0], q.pe[0]) - baixoDoPe(M, q.q[1], q.j[1], q.pe[1])) / 0.04); };
    const w = caminhando ? [-0.08, -0.04, 0, 0.04, 0.08].reduce((a, k) => a + pesoEm(t + k), 0) / 5 : 0.7 * Math.sin((2 * Math.PI * t) / (nm === 'acenando' ? 2.4 : 6)); // (o balanço parado tem o período do loop da pose) média numa janela curta: o peso passa de uma perna à outra sem quina
    const A = (caminhando ? 0.022 : 0.008) * s;
    corpoG.position.x = A * w;
    tronco.rotation.z = rad((caminhando ? 1.7 : 0.6) * w);
    pesc.rotation.z = rad(-(caminhando ? 1.9 : 0.8) * w + 0.3 * ph.cab);
    pesc.position.x = -0.5 * A * w;
    const resp = nm === 'parado' ? respirar(t, 0.5, 0.011) : 1;
    peito.scale.set(resp, 1 / resp, 1);
    if (abaG) { abaG.scale.x = 1 + 0.035 * Math.abs(w); abaG.rotation.z = rad(1.2 * w); }
    // braços
    for (let i = 0; i < 2; i++) {
      const b = bracos[i];
      let abd = 3, ay, k;
      if (nm === 'acenando' && i === 1) {
        // o braço sobe para o lado e desce por curvas C2 (sem arrancada), e o aceno só começa depois que o braço assentou: o envelope liga e desliga o balanço sem degrau
        const qn = (x) => { const v = lim(x, 0, 1); return v * v * v * (v * (6 * v - 15) + 10); };
        const u = (t % 2.4) / 2.4, subir = u < 0.5 ? qn(u / 0.2) : 1 - qn((u - 0.8) / 0.2), env = qn((u - 0.18) / 0.14) * (1 - qn((u - 0.72) / 0.12));
        b.ombro.rotation.z = rad(160 * subir + 6 * env * Math.sin(2 * Math.PI * 3 * u));
        const bb = rad(subir * -12 + 22 * env * Math.sin(2 * Math.PI * 3.5 * u));
        b.fita.dobrar(bb);
        b.tubo.scale.y = 1;
        // a mão acompanha a ponta do antebraço (no sistema do ombro)
        b.mao.position.set(M.antebraco * Math.sin(bb), -(M.braco + M.antebraco * Math.cos(bb)), 0);
      } else {
        const a1 = rad(p0.o[i]), a2 = rad(p0.o[i] + (nm === 'andando' ? p0.c[i] : p0.c[i] * 0.4));
        ay = -(M.braco * Math.cos(a1) + M.antebraco * Math.cos(a2));
        k = Math.max(0.3, -ay / (M.braco + M.antebraco));
        abd = 3 + 5 * Math.abs(Math.sin(a1));
        b.ombro.rotation.z = rad(b.sg * abd);
        b.fita.dobrar(0);
        b.tubo.scale.y = k;
        b.mao.position.set(0, ay, 0);
      }
      b.mao.visible = true;
    }
    // cabelo em cadeia
    const Lp = caminhando ? periodo : (PERIODOS[nm] || 6);
    for (const e of oscila) e.no.rotation.z = rad((e.base || 0) + e.amp * (0.45 + p0.energia) * Math.sin((2 * Math.PI * e.hz * harm(nm) * (t - e.atraso)) / Lp + e.fase));
    // rosto
    if (!costas) {
      const f = o.rosto || {};
      const pisc = f.piscar ?? piscada(t, 3, 0.18, o.fasePisca), fechado = pisc > 0.55;
      const olhar = f.olhar ?? [0.05 * Math.sin(t * 0.7), 0.04 * Math.sin(t * 0.5 + 1)];
      for (const e of olhos) { e.aberto.visible = !fechado; e.fechado.visible = fechado; e.aberto.scale.y = Math.max(0.3, 1 - 1.2 * pisc); e.gaze.position.set(olhar[0] * e.a * 0.5, olhar[1] * e.a * 0.4, 0.0006); }
      const bk = f.boca ?? (nm === 'acenando' ? 'aberta' : p0.boca);
      for (const kk of Object.keys(bocas)) bocas[kk].visible = kk === bk;
    }
  };
  animar(0);
  const juntas = { corpo: corpoG, tronco, peito, pescoco: pesc, cabeca: cab, pernas, bracos, aba: abaG, sombra };
  return { raiz, animar, medidas: M, opcoes: o, juntas, vista, velocidade: mg ? mg.v : 0, deslocamento: mg ? (t) => mg.v * t : () => 0, periodo };
}

// ---------- as quatro vistas do mesmo personagem, com virada ----------
// criarPessoaVistas(opcoes) -> { raiz, animar(t, nome, yaw), lado, frente, costas, medidas, opcoes }
// yaw (graus): 0 = lado direito (olha para +x), 90 = frente, 180 = lado esquerdo, 270 = costas. Perto da fronteira entre duas vistas (a 45 graus do centro) a figura
// achata na horizontal, como a virada de um personagem de desenho: a troca acontece escondida no achatamento.
export function criarPessoaVistas(opcoes = {}) {
  const base = { ...opcoes }; delete base.vista;
  const lado = criarPessoa(base), frente = criarPessoaVista({ ...base, vista: 'frente' }), costas = criarPessoaVista({ ...base, vista: 'costas' });
  const ladoG = grupo('lado', [lado.raiz]);
  const raiz = grupo('pessoa-vistas', [ladoG, frente.raiz, costas.raiz]);
  const suave = (u) => { const x = lim(u, 0, 1); return x * x * (3 - 2 * x); };
  const animar = (t, nome = base.pose, yaw = 0) => {
    const y = ((yaw % 360) + 360) % 360, idx = Math.round(y / 90) % 4;
    const f = y % 90, d = Math.min(f, 90 - f); // d = distância ao centro da vista mais próxima? (0 no centro de uma vista, 45 na fronteira): f = 0 é o centro
    const squash = 1 - 0.32 * suave((d - 28) / 17);
    const alvo = idx === 0 || idx === 2 ? ladoG : idx === 1 ? frente.raiz : costas.raiz;
    ladoG.visible = alvo === ladoG; frente.raiz.visible = alvo === frente.raiz; costas.raiz.visible = alvo === costas.raiz;
    ladoG.scale.x = (idx === 2 ? -1 : 1) * (alvo === ladoG ? squash : 1);
    frente.raiz.scale.x = alvo === frente.raiz ? squash : 1; costas.raiz.scale.x = alvo === costas.raiz ? squash : 1;
    (alvo === ladoG ? lado : alvo === frente.raiz ? frente : costas).animar(t, nome);
  };
  animar(0, base.pose, 0);
  return { raiz, animar, lado, frente, costas, medidas: lado.medidas, opcoes: lado.opcoes, velocidade: lado.velocidade, deslocamento: lado.deslocamento, periodo: lado.periodo };
}
