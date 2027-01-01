// PESSOA 3D toon (v9): o mesmo personagem da família `pessoas` (mesma semente, gênero, corpo, cores, cabelo, roupa e medidas) construído com formas 3D de verdade e sombreado chapado
// de duas faixas (ativos/pessoa3d_geo.js), para GIRAR em torno do eixo vertical de forma contínua: perfil puro (yaw 0), três quartos, frente (90), costas (270) e tudo no meio,
// sem troca de desenho nem achatamento. O ciclo de andar é o mesmo por cinemática inversa (pessoas_poses.js): os ângulos de quadril, joelho, pé, ombro e cotovelo são rotações
// em torno do eixo lateral, então valem em qualquer yaw; o balanço do peso, a torção do quadril e dos ombros e a cabeça que vira antes do corpo aparecem de graça no 3D.
// Eixos do personagem: +x a frente, +y para cima, +z o lado direito dele (no perfil à direita, o lado perto da câmera). yaw em graus: 0 = olha para a direita da tela (perfil puro),
// 90 = olha para a câmera, 180 = olha para a esquerda, 270 = de costas.
// Uso: const p = criarPessoa3D({ ...opcoes de criarPessoa });  p.animar(t, 'andando' | 'parado' | 'sentado' (com cadeira) | 'acenando' | 'correndo' | 'apontando', { yaw, yawCabeca, yawOlhos });
//      bengala: true leva uma bengala na vertical até a mão da frente (só parado).
//      (também aceita um número no lugar do objeto: só o yaw). A cabeça e os olhos podem ir na frente do corpo (yawCabeca, yawOlhos) para a virada ter antecipação.
import * as THREE from 'three';
import { COR, PELE, tons, mistura, naPaleta } from '../kit/cor.js';
import { respirar, piscada } from '../kit/anim.js';
import { sombraDeChao } from '../kit/detalhe.js';
import { pose as poseDe, PERIODOS, baixoDoPe, marcha, corrida, CICLO_CORRER } from './pessoas_poses.js';
import { tom, tomCabelo, medidas } from './pessoas_forma.js';
import { roupa } from './pessoas_roupa.js';
import { resolver } from './pessoas.js';
import { malha, pintar, par, chapado, superelip, cascaSuperelip, superficie, capsulaCone, loft, faixa, tubo, grp, orienta, lerp, lim } from './pessoa3d_geo.js';

const rad = (g) => (g * Math.PI) / 180;
const FR = 1.4; // largura de frente / profundidade de perfil do tronco

export function criarPessoa3D(opcoes = {}) {
  const o = resolver(opcoes), M = medidas(o.corpo, o.altura, o.escala, o.genero);
  const s = M.c, h = M.tronco, homem = M.genero === 'm', crianca = M.corpo === 'crianca';
  const pele = PELE[o.pele] || PELE.trigo, spec = roupa(o.roupa.tipo, o.roupa, M), lg = spec.largMembro || 1;
  const periodo = o.periodo || M.periodo, H = tomCabelo(o.cabelo.cor);
  const PP = par(pele, 0.32), PH = par(H, 0.4);
  const c2 = tom(o.roupa.cor2 || 'grafite');

  const raiz = new THREE.Group(); raiz.name = 'pessoa3d';
  const yawG = grp(0, 0, 0, 'yaw'), corpoG = grp(0, 0, 0, 'corpo');
  raiz.add(yawG); yawG.add(corpoG);
  const sombra = sombraDeChao(0.62 * s, 0.3, { y: 0.004 }); sombra.name = 'sombra'; sombra.position.z = -0.3; raiz.add(sombra); // decalque de chão, atrás do pé mais afastado

  // ---------- pernas ----------
  const hipX = M.wCoxa * lg * 0.5 + 0.014 * s;
  const parCoxa = spec.coxa ? par(spec.coxa) : PP, parCanela = spec.canela ? par(spec.canela) : PP, parShorts = spec.shorts ? par(spec.shorts) : null, parMeia = spec.meia ? par(spec.meia) : null;
  const sp = spec.sapato, sc = M.pe, La = 0.29 * sc, ww = M.wCanela * lg * 1.5 + 0.02 * sc, hs = M.tornozelo + 0.035 * sc, so = (sp.tipo === 'social' ? 0.014 : sp.tipo === 'bota' ? 0.03 : 0.026) * sc;
  const pernas = [0, 1].map((i) => {
    const hip = grp(0, M.hipY, (i === 0 ? 1 : -1) * hipX, 'quadril' + i);
    const rT = (M.wCoxa * lg) / 2, rJ = (M.wJoelho * lg) / 2, rC = (M.wCanela * lg * 0.85) / 2;
    const coxaG = capsulaCone(rT, rJ, M.coxa, 20, parShorts ? [-M.coxa * 0.64] : []);
    pintar(coxaG, (x, y) => (parShorts && y > -M.coxa * 0.64 ? parShorts : parCoxa));
    hip.add(malha(coxaG));
    const joelho = grp(0, -M.coxa, 0, 'joelho' + i); hip.add(joelho);
    const canelaG = capsulaCone(rJ, rC, M.canela, 20, parMeia ? [-M.canela * 0.45, -M.canela * 0.97] : []);
    pintar(canelaG, (x, y) => (parMeia && y < -M.canela * 0.45 && y > -M.canela * 0.97 ? parMeia : parCanela));
    joelho.add(malha(canelaG));
    const pe = grp(0, -M.canela, 0, 'pe' + i); joelho.add(pe);
    const cima = superelip(La / 2, hs / 2, ww / 2, 0.55, 0.55, 20, 12); cima.translate(0.083 * sc, (-M.tornozelo + 0.035 * sc) / 2, 0);
    const sola = superelip((La / 2) * 1.01, so / 2, (ww / 2) * 1.05, 0.5, 0.5, 20, 8); sola.translate(0.083 * sc, -M.tornozelo + so / 2, 0);
    pe.add(malha(cima, par(sp.cor)), malha(sola, par(tom(sp.solado))));
    // Cadarços tridimensionais acompanham o sapato e a articulação do pé.
    if (sp.tipo === 'tenis') for (const off of [-.025, .025]) {
      const cadarco = malha(new THREE.CylinderGeometry(.0035 * sc, .0035 * sc, ww * .58, 8), chapado(naPaleta('#F4EDE2')), 'detalhe-roupa');
      cadarco.rotation.x = Math.PI / 2; cadarco.position.set((.075 + off) * sc, .036 * sc, 0); pe.add(cadarco);
    }
    corpoG.add(hip);
    return { hip, joelho, pe };
  });

  // ---------- tronco (seções elípticas por altura), saia, pescoço ----------
  const tronco = grp(0, M.hipY, 0, 'tronco'); corpoG.add(tronco);
  const peito = grp(0, 0, 0, 'peito'); tronco.add(peito);
  const esp = spec.esp, descer = Math.max(spec.descer, 0.04 * s), ws = M.ombroX * esp, wq = M.quadrilX * esp, b = M.barriga;
  const wcDep = homem ? lerp(M.cinturaX, M.ombroX, 0.85) * esp : M.cinturaX * esp;
  const Wq = wq * FR * 1.02, Wsh = ws * FR, Wc = homem ? lerp(M.cinturaX * FR * esp, Wsh, 0.55) : M.cinturaX * FR * esp, ds = 0.03, rb = Math.min(0.05, Wq * 0.1);
  const K = [ // [y, profundidade, largura, deslocamento para a frente]
    [-descer, wq * 0.8, Wq * 0.8, 0], [-descer + rb * 0.8, wq * 0.96, Wq * 0.96, b * 0.1], [h * 0.14, wq, Wq, b * 0.18], [h * 0.46, wcDep, Wc, b * 0.4], [h * 0.64, ws * 0.98, Wsh * 0.96, M.peito * 0.7],
    [h - ds - 0.06 * s, ws, Wsh, M.peito * 0.25], [h - ds * 1.2, ws * 0.86, Wsh * 0.92, 0], [h - ds * 0.45, ws * 0.6, Wsh * 0.7, 0], [h + 0.002, 0.17 * s, 0.18 * s, 0], [h + 0.03 * s, 0.13 * s, 0.13 * s, 0],
  ];
  const rows = [];
  for (let k = 0; k < K.length - 1; k++) for (let q = 0; q < 4; q++) {
    const u = q / 4, w = 0.5 - 0.5 * Math.cos(Math.PI * u), A = K[k], B = K[k + 1];
    rows.push({ y: lerp(A[0], B[0], u), b: lerp(A[1], B[1], w) / 2, a: lerp(A[2], B[2], w) / 2, e: lerp(A[3], B[3], w) });
  }
  const L = K[K.length - 1]; rows.push({ y: L[0], b: L[1] / 2, a: L[2] / 2, e: L[3] });
  // seção do tronco numa altura y (interpolada entre as linhas do loft): serve ao ombro, à saia e aos acessórios
  function secaoEm(y) { let i = 0; while (i < rows.length - 2 && y > rows[i + 1].y) i++; const A = rows[i], B = rows[i + 1], u = lim((y - A.y) / (B.y - A.y || 1), 0, 1); return { a: lerp(A.a, B.a, u), b: lerp(A.b, B.b, u), e: lerp(A.e, B.e, u) }; }
  const parTorso = par(spec.torso, 0.45), parFaixa = o.roupa.tipo === 'macacao-obra' ? par(tom(o.roupa.cor2 || 'amarelo')) : null;
  const torsoG = loft(rows, 2.5, 30);
  pintar(torsoG, (x, y) => (parFaixa && Math.abs(y - 0.55 * h) < 0.03 * s ? parFaixa : parTorso));
  peito.add(malha(torsoG));
  // Gola discreta, com volume real e cor sombreada da camiseta.
  if (o.roupa.tipo === 'camiseta-calca') {
    const gola = malha(new THREE.TorusGeometry(.082 * s, .009 * s, 8, 32), par(tom(o.roupa.cor), .65), 'detalhe-roupa');
    gola.rotation.x = Math.PI / 2; gola.position.set(0, h + .006 * s, 0); gola.scale.set(1, 1.15, 1); peito.add(gola);
  }
  if (spec.aba) { // saia ou aba do casaco: nasce na cintura, SEGUE a seção do tronco (cobre o 'peplum' do tronco) e só então alarga
    const comp = spec.aba.comp, fl = spec.aba.larg, yTop = h * 0.3, sr = [];
    for (let q = 0; q <= 16; q++) {
      const u = q / 16, y = lerp(yTop, -comp, u), sec = secaoEm(Math.max(y, 0)), f = y >= 0 ? 0 : lim(-y / comp, 0, 1), fe = Math.pow(f, 0.7), k = 1.004 + 0.012 * u, g = Math.min(1, f * 5), g2 = g * g * (3 - 2 * g), bq = lerp(sec.b, Math.max(sec.b, wq / 2 * 1.08), g2), aq = lerp(sec.a, Math.max(sec.a, Wq / 2 * 1.02), g2); // a largura mínima (quadril) só entra abaixo da cintura, sem degrau
      sr.push({ y, b: bq * k + fl * 0.5 * fe, a: aq * k + fl * 0.4 * Math.pow(f, 2.0), e: sec.e * (1 - f) + 0.02 * s * fe }); // a largura LATERAL abre mais devagar (a mão que pende ao lado fica na frente da saia); a profundidade abre logo // alarga logo abaixo da cintura (o joelho que balança para a frente não pode furar a saia)
    }
    const NS = 30, NA = 2.2, EX = 2 / NA, abaG = loft(sr, NA, NS, false);
    var abaMesh = malha(abaG, par(spec.aba.cor, 0.42)); // eslint-disable-line no-var
    var abaPiv = grp(0, M.hipY, 0, 'aba'); abaPiv.add(abaMesh); corpoG.add(abaPiv); // eslint-disable-line no-var
    // O tecido ACOMPANHA as pernas: a cada quadro cada anel (abaixo do quadril) alarga para a frente, para trás e para os lados o suficiente para conter esferas ao longo da coxa, da canela e do pé,
    // e acompanha a inclinação do tronco acima da cintura. Onde a saia base já contém a perna (andar, parado) nada muda; ao correr, a coxa que sobe empurra o tecido em vez de furá-lo.
    const cs = (w, e) => Math.sign(Math.cos(w)) * Math.pow(Math.abs(Math.cos(w)), e), sn = (w, e) => Math.sign(Math.sin(w)) * Math.pow(Math.abs(Math.sin(w)), e);
    const Cu = [], Su = []; for (let i = 0; i < NS; i++) { const u = (i / NS) * Math.PI * 2; Cu.push(cs(u, EX)); Su.push(sn(u, EX)); }
    const rT = (M.wCoxa * lg) / 2, rJ = (M.wJoelho * lg) / 2, rC = (M.wCanela * lg * 0.85) / 2, kS = 0.012 * s, mrg = 0.012 * s, dyR = (yTop + comp) / 16;
    const smax = (a, b) => { const hh = Math.max(kS - Math.abs(a - b), 0) / kS; return Math.max(a, b) + hh * hh * kS * 0.25; };
    const DIR = [[1, 0], [0.77, 0.64], [0.77, -0.64], [0.34, 0.94], [0.34, -0.94], [-1, 0], [-0.77, 0.64], [-0.77, -0.64], [-0.34, 0.94], [-0.34, -0.94]];
    const tmp = new THREE.Vector3(), inv = new THREE.Matrix4(), mH = new THREE.Matrix4(), mK = new THREE.Matrix4(), mP = new THREE.Matrix4(), pA = abaG.attributes.position;
    var deformaAba = (lean, contem) => { // eslint-disable-line no-var
      const esf = [];
      if (contem) {
        abaPiv.updateMatrix(); inv.copy(abaPiv.matrix).invert();
        for (const pn of pernas) {
          pn.hip.updateMatrix(); pn.joelho.updateMatrix(); pn.pe.updateMatrix();
          mH.multiplyMatrices(inv, pn.hip.matrix); mK.multiplyMatrices(mH, pn.joelho.matrix); mP.multiplyMatrices(mK, pn.pe.matrix);
          for (let k = 0; k <= 8; k++) { tmp.set(0, -M.coxa * (k / 8), 0).applyMatrix4(mH); esf.push([tmp.x, tmp.y, tmp.z, lerp(rT, rJ, k / 8)]); }
          for (let k = 0; k <= 8; k++) { tmp.set(0, -M.canela * (k / 8), 0).applyMatrix4(mK); esf.push([tmp.x, tmp.y, tmp.z, lerp(rJ, rC, k / 8)]); }
          for (let k = 0; k <= 6; k++) { tmp.set(0.083 * sc - La / 2 + ww / 2 + (k / 6) * (La - ww), -M.tornozelo * 0.5, 0).applyMatrix4(mP); esf.push([tmp.x, tmp.y, tmp.z, ww * 0.62]); } // o pé inteiro (o sapato é quase uma caixa: as quinas passam da esfera, por isso raio maior): esferas coladas (sem vãos entre elas)
        }
      }
      abaPiv.userData.esferas = esf; // (diagnóstico) as esferas das pernas usadas neste quadro, no referencial da saia
      const sh = Math.sin(rad(lean));
      for (let j = 0; j < sr.length; j++) {
        const r0 = sr[j]; let a = r0.a, F = r0.e + r0.b, B = r0.e - r0.b;
        if (esf.length) {
          // entre dois anéis a superfície é uma reta: para conter a perna ENTRE eles, cada anel contém a perna em toda a faixa de meia distância entre anéis acima e abaixo dele
          const pts = [];
          for (const [x, y, z, r] of esf) {
            const dy = Math.max(0, Math.abs(r0.y - y) - dyR); if (dy >= r) continue;
            const hw = Math.sqrt(r * r - dy * dy);
            for (const [cx, cz] of DIR) pts.push([x + hw * cx, z + hw * cz]);
          }
          for (const [, pz] of pts) a = smax(a, Math.abs(pz) * 1.04 + mrg); // lateral: o anel tem que passar da perna
          for (let it = 0; it < 3; it++) for (const [px, pz] of pts) {
            const s2 = Math.max(0.25, Math.pow(Math.max(0, 1 - Math.pow(Math.abs(pz) / a, NA)), 1 / NA)), ee = (F + B) / 2;
            if (px >= ee) F = smax(F, (2 * (px + mrg) - B * (1 - s2)) / (1 + s2)); else B = -smax(-B, -(2 * (px - mrg) - F * (1 - s2)) / (1 + s2));
          }
        }
        const b = (F - B) / 2, e = (F + B) / 2 + Math.max(r0.y, 0) * sh;
        for (let i = 0; i < NS; i++) pA.setXYZ(j * NS + i, e + b * Cu[i], r0.y, a * Su[i]);
      }
      pA.needsUpdate = true; abaG.computeVertexNormals(); abaG.computeBoundingSphere(); abaG.computeBoundingBox();
    };
  }
  const pesc = grp(0, h, 0, 'pescoco'); tronco.add(pesc);
  const wN = M.wBraco * 0.96 * M.pescocoW;
  const pescG = capsulaCone(wN / 2, wN / 2 * 1.04, M.pescoco + 0.04 * s); pescG.translate(0, M.pescoco + 0.045 * s, 0);
  pesc.add(malha(pescG, par(tons(pele.base), 0.62)));

  // ---------- cabeça: superelipsoide com a frente em +x ----------
  const dx = M.rx * 1.0, dy = M.ry, dz = M.rx * 0.94, e1 = 0.8, e2 = crianca ? 0.78 : homem ? 0.62 : 0.82;
  const cab = grp(0, M.pescoco + 0.86 * M.ry, 0, 'cabeca'); pesc.add(cab);
  // nomes das partes da cabeça (lidos por medir_ordem.mjs): cada trecho novo da cabeça recebe o nome do trecho depois de construído
  const vistosCab = new Set(); const fecha = (nome) => { cab.traverse((m) => { if (!vistosCab.has(m)) { vistosCab.add(m); if (m.isMesh && !m.name) m.name = nome; } }); };
  cab.add(malha(superelip(dx, dy, dz, e1, e2, 36, 24), PP)); fecha('pele');
  const sup = superficie(dx, dy, dz, e1, e2);
  const noPonto = (y, z, fora = 0) => { const x = sup.xDe(y, z) ?? dx * 0.9, n = sup.normal(y, z); return { p: new THREE.Vector3(x, y, z).addScaledVector(n, fora), n }; };
  // orelhas: elipsoides achatados nos lados (no perfil puro a orelha fica no meio da cabeça)
  const parOrelha = par(tons(mistura(pele.base, pele.sombra, 0.22)), 0.5);
  for (const sg of [-1, 1]) { const g = superelip(0.12 * M.rx, (homem ? 0.19 : 0.16) * dy, 0.06 * M.rx, 1, 1, 14, 10); g.translate(-0.1 * dx, -0.1 * dy, sg * dz * 0.98); cab.add(malha(g, parOrelha)); }
  fecha('orelha');
  const er = (crianca ? 0.3 : homem ? 0.255 : 0.285) * M.rx, ex = er + 0.04 * M.rx, ey = 0.24 * dy;
  // olhos: globos brancos com a pupila preta pequena, olhando na direção do olhar; fechado = um arco
  const olhos = [-1, 1].map((sg) => {
    const { p, n } = noPonto(ey, sg * ex, -er * 0.42);
    const g = grp(p.x, p.y, p.z, 'olho'); orienta(g, n);
    const aberto = grp(0, 0, 0, 'aberto');
    aberto.add(malha(superelip(er * 0.66, er, er, 1, 1, 22, 16), chapado(naPaleta('#FFFFFF'))));
    const pupila = malha(superelip(er * 0.12, er * 0.5, er * 0.5, 1, 1, 16, 12), chapado(COR.tinta)); pupila.position.x = er * 0.62; aberto.add(pupila);
    const brilho = malha(superelip(er * 0.05, er * 0.105, er * 0.105, 1, 1, 10, 8), chapado(naPaleta('#FFFFFF'))); brilho.position.set(er * 0.12, er * 0.18, -er * 0.13); pupila.add(brilho);
    const fechado = grp(0, 0, 0, 'fechado'); fechado.visible = false;
    fechado.add(malha(tubo([[er * 0.55, -er * 0.05, -er * 0.8], [er * 0.64, er * 0.3, 0], [er * 0.55, -er * 0.05, er * 0.8]], er * 0.07, 10, 5), chapado(COR.tinta)));
    g.add(aberto, fechado); cab.add(g);
    return { g, aberto, fechado, pupila, er, sg };
  });
  fecha('olho');
  // Extensão local: duas sobrancelhas independentes para expressões.
  const sobrancelhas = [-1, 1].map((sg) => {
    const y0 = ey + er * 1.34, z0 = sg * ex, pts = [];
    for (let k = -2; k <= 2; k++) { const z = z0 + k * er * .27; const pt = noPonto(y0 + .04 * er * (1 - k * k / 4), z, .009 * s).p; pts.push([pt.x, pt.y - y0, z - z0]); }
    const g = grp(0, y0, z0, 'sobrancelha'); g.add(malha(tubo(pts, .008 * s, 10, 5), PH)); cab.add(g); return {g, y0, sg};
  });
  fecha('sobrancelha');
  // nariz: elipsoide que sai do rosto (no perfil puro aparece como o nariz)
  { const { p, n } = noPonto(-0.14 * dy, 0, -0.03 * M.rx), kn = crianca ? 0.9 : homem ? 1.18 : 0.92;
    const g = superelip(0.17 * M.rx * kn, 0.17 * dy * kn, 0.11 * M.rx * kn, 1, 1, 16, 10); const m = malha(g, par(tons(mistura(pele.base, pele.sombra, 0.3)), 0.5));
    orienta(m, n); m.position.copy(p); cab.add(m); }
  fecha('nariz');
  // boca: tubo curvo que acompanha o rosto
  const lab = chapado(tons(mistura(pele.sombra, COR.vermelho.sombra, 0.55))), wB = 0.27 * M.rx * (crianca ? 0.9 : 1), yB = -0.52 * dy;
  // com barba cheia o queixo é a barba: a boca fica NA FRENTE dela (superfície da barba = meio elipsoide só na frente da cabeça, de x = 0 a 1,1 dx)
  const bx = (y, z) => { if (o.barba !== 'barba') return -Infinity; const cx = dx * 0.55, a = dx * 0.55, cy = -0.72 * dy, bb = 0.32 * dy, cc = 0.98 * dz, t = 1 - Math.pow((y - cy) / bb, 2) - Math.pow(z / cc, 2); return t > 0 ? cx + a * Math.sqrt(t) : -Infinity; };
  const xSup = (y, z) => Math.max(sup.xDe(y, z) ?? dx * 0.8, bx(y, z));
  const arcoBoca = (curv, esp, k0 = 1) => { const pts = []; for (let k = -3; k <= 3; k++) { const z = (k / 3) * wB * k0, y = yB + curv * Math.pow(k / 3, 2), x = xSup(y, z) + 0.004; pts.push([x, y, z]); } return malha(tubo(pts, esp, 12, 5), lab); };
  const bocas = {
    sorriso: arcoBoca(0.075 * dy, 0.014 * s),
    neutra: arcoBoca(0, 0.013 * s, 1.2),
    triste: arcoBoca(-0.075 * dy, 0.014 * s),
    sorrisoLargo: arcoBoca(0.09 * dy, 0.014 * s, 1.5),
    tenso: arcoBoca(-0.006 * dy, 0.022 * s, 0.96),
  }; // variações de curvatura e abertura preservam a silhueta toon da boca
  const ovalBoca = (altura, largura, deslocamentoY = -0.02 * dy) => {
    const mesh = malha(superelip(0.012 * M.rx, altura, largura, 1, 1, 18, 12), lab);
    const { p, n } = noPonto(yB + deslocamentoY, 0, 0.006);
    orienta(mesh, n); mesh.position.copy(p); mesh.position.x += Math.max(0, bx(p.y, 0) - p.x);
    return mesh;
  };
  bocas.aberta = ovalBoca(0.1 * dy, 0.19 * M.rx);
  bocas.o = ovalBoca(0.11 * dy, 0.085 * M.rx);
  bocas.grito = ovalBoca(0.145 * dy, 0.125 * M.rx);
  bocas.biquinho = ovalBoca(0.042 * dy, 0.05 * M.rx, -0.01 * dy);
  const sorrisoDentes = new THREE.Group();
  sorrisoDentes.name = 'boca-sorriso-com-dentes';
  sorrisoDentes.add(arcoBoca(0.055 * dy, 0.011 * s, 1.32));
  const dentes = malha(superelip(0.009 * M.rx, 0.035 * dy, 0.15 * M.rx, 1, 1, 18, 10), chapado('#fff5e8'));
  const pontoDentes = noPonto(yB + 0.012 * dy, 0, 0.012); orienta(dentes, pontoDentes.n); dentes.position.copy(pontoDentes.p);
  sorrisoDentes.add(dentes); bocas.sorrisoDentes = sorrisoDentes;
  const lingua = new THREE.Group();
  lingua.name = 'boca-lingua-de-fora';
  const centroLingua = noPonto(yB - 0.005 * dy, 0, 0.01); orienta(lingua, centroLingua.n); lingua.position.copy(centroLingua.p);
  const baseLingua = malha(superelip(0.016 * M.rx, 0.14 * dy, 0.13 * M.rx, 1, 1, 18, 12), chapado('#e84e73'));
  baseLingua.position.x = 0.016 * M.rx; lingua.add(baseLingua);
  const pontaLingua = malha(superelip(0.012 * M.rx, 0.078 * dy, 0.09 * M.rx, 1, 1, 16, 10), chapado('#ff9aaf'));
  pontaLingua.position.set(0.026 * M.rx, -0.075 * dy, 0); lingua.add(pontaLingua); bocas.lingua = lingua;
  Object.values(bocas).forEach((m) => { cab.add(m); m.visible = false; }); bocas.sorriso.visible = true; fecha('boca');
  // barba e bigode (formas da cor do cabelo)
  if (o.barba === 'barba' || o.barba === 'bigode') {
    const parB = par(tons(mistura(H.base, COR.tinta.base, 0.25)), 0.4);
    const { p, n } = noPonto(-0.33 * dy, 0, 0.006); const bg = malha(superelip(0.03 * M.rx, 0.065 * dy, 0.3 * M.rx, 1, 1, 14, 8), parB); orienta(bg, n); bg.position.copy(p); cab.add(bg);
    if (o.barba === 'barba') { const g = superelip(dx * 0.55, dy * 0.32, dz * 0.98, 1, 1, 26, 12); g.translate(dx * 0.55, -0.72 * dy, 0); cab.add(malha(g, parB, 'barba')); } // barba só no queixo e na mandíbula da frente (não cobre a nuca nem o pescoço)
  }

  fecha('barba');
  // ---------- cabelo ----------
  const oscila = [];
  const estilo = o.cabelo.estilo, parPeca = par(tom(o.cabelo.corPeca, 'vermelho'), 0.45);
  const casca = (psiF, psiB, esc = 1.06, pares = PH) => {
    const g = cascaSuperelip(dx, dy, dz, e1, e2, esc, (u) => { const wf = (1 + Math.cos(u)) / 2; return rad(psiB + (psiF - psiB) * Math.pow(wf, 1.3)); }, 44, 16);
    cab.add(malha(g, pares, 'cabelo')); // a casca do cabelo leva o nome 'cabelo'; mechas, cachos, coque e tranças levam 'cabelo-extra'
  };
  const cadeia = (n, r0, r1, len, pares, x, y, z, base, atrasoK = 0.07) => {
    const raizC = grp(x, y, z); let pai = raizC;
    for (let i = 0; i < n; i++) {
      const no = grp(0, i === 0 ? 0 : -len, 0); const rr = lerp(r0, r1, i / Math.max(1, n - 1));
      no.add(malha(capsulaCone(rr, lerp(r0, r1, (i + 1) / n), len), pares));
      pai.add(no); pai = no;
      oscila.push({ no, amp: 6, hz: 1, fase: 0.3, atraso: atrasoK * (i + 1), base: i === 0 ? base : 0 });
    }
    cab.add(raizC);
  };
  switch (estilo) {
    case 'careca': break;
    // Variação adicionada: cabelo bem rente à cabeça.
    case 'raspado': { casca(64, -4, 1.015); break; }
    case 'curto': { casca(44, homem ? -16 : -34); const g = superelip(0.2 * M.rx, 0.15 * dy, 0.5 * M.rx, 1, 1, 14, 8); g.rotateZ(rad(-14)); g.translate(dx * 0.82, 0.78 * dy, -0.25 * dz); cab.add(malha(g, PH)); break; }
    case 'topete': { casca(46, homem ? -16 : -30); const g = superelip(0.55 * M.rx, 0.38 * dy, 0.5 * M.rx, 1, 1, 16, 10); g.rotateZ(rad(-16)); g.translate(0.2 * dx, 1.0 * dy, 0); cab.add(malha(g, PH)); break; }
    case 'longo': {
      casca(44, -34);
      const yb = -2.3 * dy, rowsH = [];
      for (let q = 0; q <= 10; q++) { const u = q / 10; rowsH.push({ y: lerp(0.2 * dy, yb, u), rx: dx * lerp(1.07, 1.12, u), rz: dz * lerp(1.07, 1.0, u * u) }); }
      cab.add(malha(faixa(rowsH, rad(100), rad(260), 26), PH)); // atrás da orelha: o cabelo cai pelas costas
      for (const sg of [-1, 1]) { // duas mechas na frente dos ombros (só em baixo)
        const mr = []; for (let q = 0; q <= 6; q++) { const u = q / 6; mr.push({ y: lerp(-0.7 * dy, -1.9 * dy, u), rx: dx * 0.55, rz: dz * lerp(1.04, 0.98, u) }); }
        cab.add(malha(faixa(mr, rad(sg > 0 ? 62 : 262), rad(sg > 0 ? 98 : 298), 8), PH));
      }
      break;
    }
    case 'coque': { casca(44, -30); const g = superelip(0.4 * M.rx, 0.4 * M.rx, 0.4 * M.rx, 1, 1, 18, 12); g.translate(-0.1 * dx, 1.12 * dy, 0); cab.add(malha(g, PH)); break; }
    case 'cacheado': {
      casca(44, -26, 1.04);
      for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2, ring = i % 2 ? 1.0 : 0.82, g = superelip(0.38 * M.rx, 0.38 * M.rx, 0.38 * M.rx, 1, 1, 12, 8); g.translate(-0.15 * dx + Math.cos(a) * dx * 1.0 * ring * (Math.cos(a) > 0.6 ? 0.55 : 1), 0.25 * dy + Math.sin(a * 0.5 + 0.2) * dy * 0.95 + (i % 2 ? 0.1 * dy : 0), Math.sin(a) * dz * 1.0 * ring); cab.add(malha(g, PH)); }
      for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2, g = superelip(0.4 * M.rx, 0.4 * M.rx, 0.4 * M.rx, 1, 1, 12, 8); g.translate(-0.15 * dx + Math.cos(a) * dx * 0.7, 0.95 * dy, Math.sin(a) * dz * 0.75); cab.add(malha(g, PH)); }
      break;
    }
    case 'trancas': { casca(44, -30); for (const sg of [-1, 1]) cadeia(6, 0.04 * s, 0.026 * s, 0.075 * s, PH, -0.1 * dx, -0.2 * dy, sg * dz * 1.0, sg * -8, 0.07); break; }
    case 'rabo': { casca(44, -30); cadeia(3, 0.05 * s, 0.026 * s, 0.14 * s, PH, -dx * 1.0, 0.5 * dy, 0, 30, 0.09); break; }
    case 'lenco': { casca(44, -20, 1.07, parPeca); const g = superelip(0.2 * M.rx, 0.2 * M.rx, 0.2 * M.rx, 1, 1, 12, 8); g.translate(-dx * 1.0, 0.5 * dy, 0); cab.add(malha(g, parPeca)); break; }
    case 'bone': { casca(40, -12, 1.08, parPeca); const g = superelip(0.55 * M.rx, 0.06 * dy, 0.85 * M.rx, 1, 1, 18, 6); g.translate(dx * 1.05, 0.7 * dy, 0); cab.add(malha(g, par(tons(parPeca[0].getHexString ? '#' + parPeca[0].getHexString() : naPaleta('#336699')), 0.5))); break; }
    default: break;
  }
  fecha('cabelo-extra');
  // acessórios da cabeça: poucos e chapados
  for (const nome of o.cabeca || []) {
    if (nome === 'oculos') {
      const parA = par(tom(o.armacao || 'grafite'), 0.4);
      for (const e of olhos) { // as lentes acompanham os olhos (que deslizam para trás no perfil)
        const t = new THREE.TorusGeometry(er * 1.5, 0.012 * s, 8, 28); t.rotateY(Math.PI / 2); const m = malha(t, parA); m.position.x = er * 0.5; e.g.add(m);
        e.g.add(malha(tubo([[er * 0.5, 0, e.sg * er * 1.5], [-dx * 0.85, 0, e.sg * (er * 1.5 + 0.02 * s)]], 0.009 * s, 6, 5), parA));
      }
      const ponte = malha(tubo([[dx * 0.98, ey, -0.3 * er], [dx * 1.0, ey + 0.05 * er, 0], [dx * 0.98, ey, 0.3 * er]], 0.01 * s, 6, 5), parA); cab.add(ponte);
    } else if (nome === 'fones') {
      const parF = par(tom(o.roupa.cor || 'rosa'), 0.4);
      const t = new THREE.TorusGeometry(dz * 1.07, 0.02 * s, 8, 28, Math.PI); t.rotateY(Math.PI / 2); t.rotateX(0); cab.add(malha(t, parF));
      for (const sg of [-1, 1]) { const g = superelip(0.09 * M.rx, 0.2 * M.rx, 0.2 * M.rx, 1, 1, 14, 10); g.translate(-0.1 * dx, -0.1 * dy, sg * dz * 1.04); cab.add(malha(g, parF)); }
    } else if (nome === 'brincos') {
      for (const sg of [-1, 1]) { const g = superelip(0.04 * M.rx, 0.07 * M.rx, 0.07 * M.rx, 1, 1, 10, 8); g.translate(-0.1 * dx, -0.32 * dy, sg * dz * 1.0); cab.add(malha(g, par(tons(COR.amarelo.base), 0.4))); }
    } else if (nome === 'capacete') {
      const g = cascaSuperelip(dx, dy, dz, e1, e2, 1.12, () => rad(8), 40, 14); cab.add(malha(g, par(tom(o.roupa.cor2 || 'amarelo'), 0.45)));
      const br = superelip(1.25 * dx, 0.06 * dy, 1.2 * dz, 1, 1, 24, 6); br.translate(0.1 * dx, 0.5 * dy, 0); cab.add(malha(br, par(tom(o.roupa.cor2 || 'amarelo'), 0.6)));
    } else if (nome === 'toque') {
      const parT = chapado(naPaleta('#FFFFFF'));
      for (const [x, y, z, r] of [[0, 1.5, 0, 0.7], [0, 1.15, 0, 0.8], [0, 1.4, -0.5, 0.55], [0, 1.4, 0.5, 0.55]]) { const g = superelip(r * M.rx, r * M.rx, r * M.rx, 1, 1, 14, 10); g.translate(x * dx, y * dy, z * dz); cab.add(malha(g, par(naPaleta('#F2F0FF'), 0.2))); }
      void parT;
    }
    fecha(nome); // o acessório da cabeça leva o próprio nome (oculos, fones, brincos, capacete, toque)
  }

  // ---------- braços e mãos ----------
  const Wsh2 = Wsh;
  // o braço pende ao lado da parte MAIS LARGA do tronco ao longo do seu alcance (do ombro à cintura): o tronco é mais largo na barriga ou no peito do que no ombro, e o braço não pode entrar nele
  let aBraco = 0; for (let k = 0; k <= 8; k++) aBraco = Math.max(aBraco, secaoEm(lerp(h * 0.3, h - 0.05 * s, k / 8)).a);
  aBraco += 0.004 * s;
  const bracos = [0, 1].map((i) => {
    const sgz = i === 0 ? 1 : -1, longa = spec.manga === 'longa';
    // o braço pende FORA do tronco (seu centro fica a meio raio da superfície): em perfil ele fica na frente do corpo
    const ombro = grp(0, h - 0.05 * s, sgz * (aBraco + M.wBraco * lg * 0.5), 'ombro' + i); tronco.add(ombro);
    const parManga = par(spec.corManga), parAnt = longa ? parManga : PP;
    const rS = (M.wBraco * lg) / 2, rE = (M.wCotovelo * lg) / 2, rW = (M.wPulso * lg) / 2;
    const sup = capsulaCone(rS, rE, M.braco, 20, spec.manga === 'curta' ? [-M.braco * 0.46] : []);
    pintar(sup, (x, y) => (spec.manga === 'sem' ? PP : spec.manga === 'curta' ? (y > -M.braco * 0.46 ? parManga : PP) : parManga));
    ombro.add(malha(sup));
    const cot = grp(0, -M.braco, 0, 'cotovelo' + i); ombro.add(cot);
    cot.add(malha(capsulaCone(rE, rW, M.antebraco), parAnt));
    const mao = grp(0, -M.antebraco, 0, 'mao' + i); cot.add(mao);
    const hg = superelip(M.mao * 0.8, M.mao * 0.95, M.mao * 0.7, 1, 1, 14, 10); hg.translate(0, -M.mao * 0.45, 0);
    mao.add(malha(hg, spec.luva ? par(spec.luva) : PP));
    // Dedos volumétricos discretos acompanham o mesmo pulso; não têm rig individual.
    const tomMao = spec.luva ? par(spec.luva) : PP;
    for (let k = 0; k < 4; k++) {
      const dedo = malha(superelip(M.mao * .17, M.mao * .27, M.mao * .15, 1, 1, 10, 8), tomMao);
      dedo.position.set(M.mao * .05, -M.mao * (1.22 + (k === 1 || k === 2 ? .06 : 0)), (k - 1.5) * M.mao * .29); mao.add(dedo);
    }
    const polegar = malha(superelip(M.mao * .19, M.mao * .30, M.mao * .17, 1, 1, 10, 8), tomMao);
    polegar.position.set(M.mao * .22, -M.mao * .65, sgz * M.mao * .70); polegar.rotation.x = sgz * .45; mao.add(polegar);
    return { ombro, cot, mao, sgz };
  });

  // ---------- adereços de corpo ----------
  for (const nome of o.aderecos) {
    if (nome === 'mochila' || nome === 'mochila-astronauta') {
      const cc = nome === 'mochila' ? c2 : tom('cinza'), g = superelip(0.09 * s, 0.4 * h, Wsh * 0.36, 0.5, 0.5, 20, 12);
      g.translate(-(ws / 2 + 0.07 * s), 0.52 * h, 0); peito.add(malha(g, par(cc, 0.45), 'mochila'));
    } else if (nome === 'bolsa') {
      // bolsa a tiracolo: a bolsa fica nas COSTAS, na cintura (z estreito, dentro do alcance do braço: em perfil o braço sempre passa na frente dela) e a alça cruza o peito pela superfície do tronco
      const cc = tom(o.roupa.corBolsa || 'marrom'), parB = par(cc, 0.45), sb = secaoEm(0.14 * h);
      const g = superelip(0.05 * s, 0.085 * s, 0.14 * s, 0.6, 0.6, 16, 10); g.translate(-(sb.b + 0.045 * s) + sb.e, 0.14 * h + 0.02 * s, -0.04 * s);
      peito.add(malha(g, parB, 'bolsa'));
      const sup = (y, uDeg, fora = 0.012 * s) => { const sc = secaoEm(y), u = (uDeg * Math.PI) / 180; return [sc.e + (sc.b + fora) * Math.sign(Math.cos(u)) * Math.pow(Math.abs(Math.cos(u)), 0.8), y, (sc.a + fora) * Math.sign(Math.sin(u)) * Math.pow(Math.abs(Math.sin(u)), 0.8)]; };
      const alca = []; for (let q = 0; q <= 12; q++) { const t = q / 12; alca.push(sup(lerp(0.93 * h, 0.14 * h, t), lerp(62, -90, t))); }
      for (const [y, u] of [[0.15 * h, -112], [0.15 * h, -140], [0.16 * h, -160]]) alca.push(sup(y, u));
      peito.add(malha(tubo(alca, 0.011 * s, 40, 5), par(cc, 0.6), 'alca'));
    }
  }
  if (o.roupa.tipo === 'terno') { const g = superelip(0.012 * s, 0.17 * h, 0.03 * s, 1, 1, 10, 8); g.translate(ws / 2 + 0.005, 0.6 * h, 0); peito.add(malha(g, par(c2, 0.5))); }

  // ---------- cadeira (pose sentado) e bengala ----------
  let cadeira = null;
  if (o.pose === 'sentado' || o.cadeira) {
    const ps = poseDe('sentado', 0), dyC = -(M.hipY + Math.min(baixoDoPe(M, ps.q[0], ps.j[0], ps.pe[0]), baixoDoPe(M, ps.q[1], ps.j[1], ps.pe[1])));
    const topo = M.hipY + dyC - M.wCoxa * lg * 0.5 - 0.005 * s, parMad = par(COR.marrom, 0.45), parAss = par(tons(COR.laranja.sombra), 0.4);
    cadeira = grp(0, 0, 0, 'cadeira');
    const peca = (w, hh, d, x, y, z, pares) => { const g = superelip(w / 2, hh / 2, d / 2, 0.3, 0.3, 10, 6); g.translate(x, y, z); cadeira.add(malha(g, pares)); };
    // pernas da cadeira em posição interna (dentro do alcance lateral da coxa): em perfil a perna da pessoa fica na frente delas
    for (const zz of [-0.09 * s, 0.09 * s]) { peca(0.04 * s, topo, 0.04 * s, -0.27 * s, topo / 2, zz, parMad); peca(0.04 * s, topo, 0.04 * s, 0.14 * s, topo / 2, zz, parMad); peca(0.05 * s, 0.5 * s, 0.05 * s, -0.31 * s, topo + 0.25 * s, zz, parMad); }
    for (const y of [0.14, 0.3, 0.44]) peca(0.045 * s, 0.07 * s, 0.4 * s, -0.31 * s, topo + y * s, 0, parMad);
    peca(0.5 * s, 0.05 * s, 0.32 * s, -0.08 * s, topo - 0.03 * s, 0, parAss);
    yawG.add(cadeira); // a cadeira gira com a pessoa
  }
  let bengala = null;
  if (o.bengala) {
    bengala = grp(0, 0, 0, 'bengala');
    const hasteG = capsulaCone(0.012 * s, 0.012 * s, 1); hasteG.translate(0, 1, 0); // de y = 0 (chão) a y = 1 (a escala y ajusta ao comprimento)
    const haste = malha(hasteG, par(COR.marrom, 0.4)); bengala.add(haste);
    const cabo = malha(superelip(0.06 * s, 0.017 * s, 0.017 * s, 1, 1, 10, 8), par(COR.marrom, 0.4)); cabo.position.set(0.035 * s, 0, 0); haste.userData.cabo = cabo; bengala.add(cabo);
    bengala.userData = { haste, cabo };
    raiz.add(bengala);
  }

  // ---------- a pose: função PURA de t ----------
  const harm = (nome) => (nome === 'parado' || nome === 'sentado' ? 3 : nome === 'andando' || nome === 'correndo' ? 2 : 1);
  const mg = o.pose === 'andando' ? marcha(M, M.amp, periodo) : o.pose === 'correndo' ? corrida(M, M.amp, periodo * CICLO_CORRER) : null;
  const qn = (x) => { const v = lim(x, 0, 1); return v * v * v * (v * (6 * v - 15) + 10); };
  const animar = (t, nome = o.pose, vista = {}) => {
    const v = typeof vista === 'number' ? { yaw: vista } : vista;
    const yaw = v.yaw ?? 0, yawC = v.yawCabeca ?? yaw, yawO = v.yawOlhos ?? yawC;
    yawG.rotation.y = -rad(yaw);
    cab.rotation.y = -rad(lim(yawC - yaw, -85, 85));
    // os olhos deslizam para trás no rosto quando a cabeça fica de perfil (o olho do perfil de um personagem de olhos grandes fica a ~15% da borda da frente, não colado nela)
    const kP = Math.pow(Math.abs(Math.cos(rad(yawC))), 1.5), exEf = lerp(ex, dz * 0.6, kP);
    for (const e of olhos) { const q = noPonto(ey, e.sg * exEf, -er * 0.42); e.g.position.copy(q.p); orienta(e.g, q.n); }
    const nm = ['parado', 'sentado', 'andando', 'correndo', 'apontando', 'acenando'].includes(nome) ? nome : 'parado';
    const base = nm === 'acenando' ? 'parado' : nm, tp = nm === 'acenando' ? 0 : t;
    const ctx = { fase: o.fase, amp: M.amp, periodo, M }, k = nm === 'correndo' ? 0.6 : 1;
    const p0 = poseDe(base, tp, ctx), pm = poseDe(base, tp - 0.05 * k, ctx), pl = poseDe(base, tp - 0.11 * k, ctx), ph = poseDe(base, tp - 0.07 * k, ctx);
    const caminha = nm === 'andando' || nm === 'correndo';
    const lean = p0.tr + M.curva;
    tronco.rotation.z = rad(-lean);
    pesc.rotation.z = rad(ph.cab + 0.8 * lean);
    const resp = nm === 'parado' || nm === 'sentado' ? respirar(t, 0.5, 0.011) : 1;
    peito.scale.set(resp, 1 / resp, 1);
    const bx = [0, 1];
    for (let i = 0; i < 2; i++) {
      pernas[i].hip.rotation.z = rad(p0.q[i]);
      pernas[i].joelho.rotation.z = rad(p0.j[i]);
      pernas[i].pe.rotation.z = rad(p0.pe[i] - (p0.q[i] + p0.j[i]));
      bx[i] = baixoDoPe(M, p0.q[i], p0.j[i], p0.pe[i]);
    }
    corpoG.position.y = -(M.hipY + Math.min(bx[0], bx[1])) + p0.ele;
    // peso: o corpo se desloca para o lado do pé de apoio (média numa janela curta: sem quina), o tronco inclina e torce em sentido contrário ao do quadril
    const pesoEm = (tt) => { const q = poseDe(base, tt, ctx); return Math.tanh((baixoDoPe(M, q.q[0], q.j[0], q.pe[0]) - baixoDoPe(M, q.q[1], q.j[1], q.pe[1])) / 0.04); };
    const w = caminha ? [-0.08, -0.04, 0, 0.04, 0.08].reduce((a, kk) => a + pesoEm(tp + kk), 0) / 5 : 0.7 * Math.sin((2 * Math.PI * t) / (PERIODOS[nm] || 6)); // o balanço de peso dá UMA volta por ciclo da pose (parado/sentado 6 s, acenando 2,4 s, apontando 4 s): senão o laço não fecha
    const A = (caminha ? 0.022 : 0.008) * s;
    // o peso desloca só o TRONCO (e a saia, que fica na cintura): as pernas ficam onde estão, então o pé de apoio não escorrega de lado (com o corpo inteiro deslocado ele andava até 0,2 m/s para o lado, invisível de perfil e patinando na frente e em 3/4)
    tronco.position.z = -A * w;
    if (abaPiv) abaPiv.position.z = -A * w;
    tronco.rotation.x = rad((caminha ? 1.7 : 0.6) * w);
    const giro = caminha ? lim((p0.q[0] - p0.q[1]) / 60, -1, 1) : 0;
    tronco.rotation.y = -rad(4 * giro); // os ombros giram contra o quadril
    pesc.rotation.x = -rad((caminha ? 1.9 : 0.8) * w);
    pesc.rotation.y = rad(3.2 * giro);
    if (abaPiv) { abaPiv.scale.z = 1 + 0.035 * Math.abs(w); abaPiv.rotation.x = rad(1.2 * w); deformaAba(lean, nm !== 'sentado'); }
    // braços: balanço no plano do passo + abertura para o lado; acenar levanta o braço de lado
    for (let i = 0; i < 2; i++) {
      const br = bracos[i];
      if (nm === 'acenando' && i === 1) {
        const u = (t % 2.4) / 2.4, subir = u < 0.5 ? qn(u / 0.2) : 1 - qn((u - 0.8) / 0.2), env = qn((u - 0.18) / 0.14) * (1 - qn((u - 0.72) / 0.12));
        br.ombro.rotation.set(rad(160 * subir + 6 * env * Math.sin(2 * Math.PI * 3 * u)), 0, 0, 'XYZ');
        br.cot.rotation.set(rad(subir * -12 + 22 * env * Math.sin(2 * Math.PI * 3.5 * u)), 0, 0, 'XYZ');
        br.mao.rotation.z = 0;
      } else {
        const usaBengala = bengala && nm === 'parado' && i === 0;
        const oc = usaBengala ? 16 : p0.o[i], cc = usaBengala ? 26 : pm.c[i];
        br.ombro.rotation.set(-br.sgz * rad(3 + 4 * Math.abs(Math.sin(rad(oc)))), 0, rad(oc), 'XYZ');
        br.cot.rotation.set(0, 0, rad(cc), 'XYZ');
        br.mao.rotation.z = usaBengala ? 0 : rad(0.5 * ((pl.o[i] + pl.c[i]) - (oc + cc)));
      }
    }
    if (bengala) { // a bengala fica na vertical, do chão até a mão da frente (o comprimento acompanha a altura da mão)
      bengala.visible = nm === 'parado';
      if (bengala.visible) { raiz.updateMatrixWorld(true); const v3 = new THREE.Vector3(); bracos[0].mao.getWorldPosition(v3); raiz.worldToLocal(v3); bengala.position.set(v3.x, 0, v3.z); bengala.rotation.y = -rad(yaw); bengala.userData.haste.scale.y = Math.max(0.2, v3.y - 0.02 * s); bengala.userData.cabo.position.y = v3.y - 0.02 * s; }
    }
    // cabelo em cadeia
    const Lp = caminha ? (nm === 'correndo' ? periodo * CICLO_CORRER : periodo) : (PERIODOS[nm] || 6);
    for (const e of oscila) e.no.rotation.z = rad((e.base || 0) + e.amp * (0.45 + p0.energia) * Math.sin((2 * Math.PI * e.hz * harm(nm) * (t - e.atraso)) / Lp + e.fase));
    // rosto: piscar, olhar (os olhos vão na frente da cabeça numa virada) e boca
    const f = o.rosto || {}, pisc = f.piscar ?? piscada(t, 3, 0.18, o.fasePisca), fechado = pisc > 0.55;
    const olhar = f.olhar ?? p0.olhar, lead = lim((yawO - yawC) / 50, -1, 1);
    for (const e of olhos) {
      // Fechamento unilateral e abertura ajustável: os valores padrão preservam os vídeos anteriores.
      const fechamento = f.piscarLado === e.sg ? 1 : pisc;
      const olhoFechado = fechamento > 0.55;
      e.aberto.visible = !olhoFechado; e.fechado.visible = olhoFechado;
      e.aberto.scale.y = Math.max(0.3, (f.aberturaOlhos ?? 1) * (1 - 1.2 * fechamento));
      e.pupila.position.set(e.er * 0.62, olhar[1] * e.er * 0.2, (0.5 * lead + 0.12 * olhar[0]) * e.er);
    }
    // Extensão local: sobrancelhas ajustáveis pelo adaptador; neutras por padrão.
    const sb = lim(Number.isFinite(f.sobr) ? f.sobr : 0, -1, 1);
    for (const b of sobrancelhas) { b.g.position.y = b.y0 + (sb + (f.sobrAssimetria ?? 0) * b.sg) * .055 * dy; b.g.rotation.x = -b.sg * Math.max(0, -sb) * .25 + (f.sobrAng ?? 0) * .2; }
    const bk = f.boca ?? (nm === 'acenando' ? 'aberta' : p0.boca);
    for (const kk of Object.keys(bocas)) bocas[kk].visible = kk === bk;
  };
  animar(0);
  const juntas = { corpo: corpoG, yaw: yawG, tronco, peito, pescoco: pesc, cabeca: cab, pernas, bracos, aba: abaPiv || null, sombra, cadeira, bengala };
  return { raiz, animar, medidas: M, opcoes: o, juntas, velocidade: mg ? mg.v : 0, deslocamento: mg ? (t) => mg.v * t : () => 0, periodo };
}
