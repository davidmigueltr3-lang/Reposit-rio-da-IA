// Casa em corte (vista frontal, 1 u = 1 m, centro em x = 0, chão em y = 0): dois andares, três cômodos vazios
// (sala e cozinha embaixo, quarto em cima) mais escada, terraço aberto e móveis simples. Sem pessoas, sem letras.
import {
  COR, FUNDO, tons, mistura, retangulo, circulo, elipse, poligono, caminho, traco, grupo, halo, rad,
  aleatorio, pilha, R, Rb, lote, fita, curvaQ, frac, pulso, lim, ease, fumaca, VIDRO_DIA, CONCRETO, MADEIRA, claro, escuro,
  volume, recortar, brilho, blobs, pontos, sombraDeChao, cameraCiclo, cadeia,
} from './cidades_base.js';
import { arbusto, arvoreRedonda } from './cidades_verde.js';
import { HORAS, ceuBase, camadaNuvens, montar, camada, aves } from './cidades_cenas.js';
import { naPaleta } from '../kit/cor.js'; // cor escrita direto segue a paleta do humor (kit/humor.js)
import { marcarCamada, daPeca } from '../kit/camadas.js'; // cenário por camada; luzes, vapor e plantas da casa = daPeca
import { camadaInteira } from './cidades_base.js';

const PALETAS = [
  { sala: COR.turquesa, cozinha: COR.amarelo, quarto: COR.rosa, movel: COR.magenta, madeira: COR.marrom },
  { sala: COR.coral, cozinha: COR.limao, quarto: COR.anil, movel: COR.turquesa, madeira: COR.areia },
  { sala: COR.roxo, cozinha: COR.ciano, quarto: COR.laranja, movel: COR.amarelo, madeira: COR.marrom },
];
// cor de parede: mistura com branco para ficar clara e deixar os móveis saltarem
const parede = (c) => tons(mistura(c.base, COR.branco.base, 0.45));

function casaCorte({ semente = 1 } = {}) {
  const Rn = aleatorio(semente), P = PALETAS[(semente - 1) % PALETAS.length];
  const raiz = grupo('casa-em-corte'), add = pilha(raiz, 0.004);
  const anim = [];
  const XL = -8.0, XR = 8.0, XP = 1.0;
  const Y0 = 0.3, Y1 = 3.0, Y2 = 3.35, Y3 = 6.05;
  const POCHE = tons(mistura(COR.anil.sombra, COR.tinta.base, 0.45));
  const madeira = tons(mistura(P.madeira.base, COR.areia.base, 0.35));

  // ---------- terreno (camada chão: grama, terra e a calçada em volta da casa) ----------
  add(marcarCamada(R(60, 0.7, COR.verde, -30, -0.7, { grad: 'v', forca: 0.5 }), 'chao'));
  add(marcarCamada(R(60, 6.0, COR.marrom, -30, -6.7, { grad: 'v', forca: 0.5 }), 'chao'));
  add(marcarCamada(R(17.2, 0.6, CONCRETO, -8.6, -0.5, { grad: 'v', forca: 0.4 }), 'chao'));

  // ---------- fundos dos cômodos (papel de parede em degradê) ----------
  add(R(XP - XL, Y1 - Y0, parede(P.sala), XL, Y0, { grad: 'v', forca: 0.35 }));
  add(R(XR - XP, Y1 - Y0, parede(P.cozinha), XP, Y0, { grad: 'v', forca: 0.35 }));
  add(R(XP + 5.6, Y3 - Y2, parede(P.quarto), -5.6, Y2, { grad: 'v', forca: 0.35 }));
  // faixas decorativas (rodapé e friso)
  add(R(XP - XL, 0.22, escuro(P.sala), XL, Y0, { grad: 'liso', op: 0.6 })); add(R(XR - XP, 0.22, escuro(P.cozinha), XP, Y0, { grad: 'liso', op: 0.6 }));
  add(R(XP + 5.6, 0.22, escuro(P.quarto), -5.6, Y2, { grad: 'liso', op: 0.6 }));
  // pisos
  add(R(XP - XL, 0.3, madeira, XL, 0, { grad: 'v', forca: 0.3 })); add(R(XR - XP, 0.3, tons(mistura(COR.cinza.base, COR.branco.base, 0.6)), XP, 0, { grad: 'v', forca: 0.3 }));
  const ladri = [];
  for (let k = 0; k < 14; k++) ladri.push({ x: XP + k * 0.5, y: 0, w: 0.04, h: 0.3, cor: tons(COR.cinza.sombra) });
  add(lote(ladri, { forca: 0.05 }));
  add(R(2.4, Y3 - Y2, parede(P.sala), XL, Y2, { grad: 'v', forca: 0.35 }));

  // ---------- móveis da SALA ----------
  // tapete
  add(elipse(2.3, 0.1, P.movel, { x: -2.4, y: Y0 + 0.02, grad: 'liso', op: 0.9 }));
  // sofá: encosto, assento, braços, almofadas, pés
  const sx = -2.4;
  add(Rb(2.7, 1.0, P.movel, sx, Y0 + 0.18, { raio: 0.3, grad: 'v', forca: 0.5 }));
  add(Rb(2.3, 0.5, claro(P.movel), sx, Y0 + 0.4, { raio: 0.2, grad: 'v', forca: 0.4 }));
  for (const s of [-1, 1]) add(Rb(0.45, 0.85, escuro(P.movel), sx + s * 1.2, Y0 + 0.2, { raio: 0.2, grad: 'h', forca: 0.5 }));
  add(Rb(0.8, 0.55, COR.amarelo, sx - 0.55, Y0 + 0.55, { raio: 0.2, grad: 'd', rot: -8 })); add(Rb(0.7, 0.5, COR.branco, sx + 0.5, Y0 + 0.55, { raio: 0.18, grad: 'd', rot: 6 }));
  for (const s of [-1, 1]) add(Rb(0.1, 0.2, COR.grafite, sx + s * 1.2, Y0, {}));
  // quadros na parede acima do sofá
  add(Rb(1.0, 0.8, COR.branco, sx - 0.6, 1.9, { grad: 'v' })); add(circulo(0.25, COR.laranja, { x: sx - 0.6, y: 2.25 })); add(poligono([[sx - 1.0, 1.95], [sx - 0.6, 2.3], [sx - 0.2, 1.95]], COR.verde, { grad: 'v' }));
  add(Rb(0.7, 0.9, COR.branco, sx + 0.7, 1.95, { grad: 'v' })); add(R(0.45, 0.6, COR.anil, sx + 0.475, 1.95 + 0.1, { grad: 'v' }));
  // mesa de centro
  add(Rb(1.3, 0.1, madeira, -2.4, Y0 + 0.5, { grad: 'v', forca: 0.4 }));
  for (const s of [-1, 1]) add(Rb(0.08, 0.5, COR.grafite, -2.4 + s * 0.52, Y0, {}));
  add(circulo(0.12, COR.verde, { x: -2.6, y: Y0 + 0.73 })); add(Rb(0.35, 0.18, COR.branco, -2.2, Y0 + 0.6, { raio: 0.05, grad: 'v' }));
  // estante com livros
  const ex = 0.1;
  add(Rb(1.5, 2.3, madeira, ex, Y0, { grad: 'h', forca: 0.4 }));
  [0.75, 1.5].forEach((y) => add(Rb(1.4, 0.07, escuro(madeira), ex, Y0 + y, {})));
  const livros = [];
  for (let r = 0; r < 3; r++) { let x = ex - 0.62; for (let k = 0; k < 6 && x < ex + 0.6; k++) { const w = Rn.faixa(0.1, 0.18), h = Rn.faixa(0.4, 0.62); livros.push({ x, y: Y0 + 0.07 + r * 0.75, w, h, cor: Rn.escolher([COR.magenta, COR.azul, COR.amarelo, COR.turquesa, COR.laranja, COR.roxo]) }); x += w + 0.02; } }
  add(lote(livros, { forca: 0.3 }));
  // televisão sobre móvel baixo, com tela que muda de cor
  const tx = -4.85;
  add(Rb(1.7, 0.6, madeira, tx, Y0, { grad: 'v', forca: 0.4 }));
  add(Rb(1.5, 0.9, COR.tinta, tx, Y0 + 0.65, { raio: 0.06, grad: 'v', forca: 0.3 }));
  const telas = [COR.ciano, COR.magenta, COR.amarelo].map((c) => add(Rb(1.36, 0.76, c, tx, Y0 + 0.72, { grad: 'd', forca: 0.5 })));
  const brilhoTV = add(daPeca(halo(2.4, COR.ciano.luz, 0.35, { x: tx, y: Y0 + 1.1 })));
  anim.push((t) => { const k = Math.floor(t / 0.45) % 3; telas.forEach((m, i) => { m.visible = i === k; }); });
  // luminária de piso
  const lx = -0.85;
  add(traco([[lx, Y0], [lx, 1.85]], 0.07, COR.grafite, { ponta: 'seca' }));
  add(poligono([[lx - 0.3, 1.5], [lx + 0.3, 1.5], [lx + 0.2, 2.1], [lx - 0.2, 2.1]], COR.amarelo, { grad: 'v', forca: 0.7 }));
  add(elipse(0.28, 0.06, COR.grafite, { x: lx, y: Y0 + 0.02 }));
  const hlp = add(daPeca(halo(1.8, COR.amarelo.luz, 0.5, { x: lx, y: 1.8 })));
  anim.push((t) => { const s = 1 + 0.04 * Math.sin(t * 3); hlp.scale.set(s, s, 1); });
  // ---------- escada (do térreo ao quarto) ----------
  const n = 11, ax = -7.85, bx = -5.75, ay = Y0, by = Y2;
  const dx = (bx - ax) / n, dy = (by - ay) / n, perfil = [[ax, ay]];
  for (let k = 0; k < n; k++) perfil.push([ax + k * dx, ay + (k + 1) * dy], [ax + (k + 1) * dx, ay + (k + 1) * dy]);
  perfil.push([bx, ay]);
  add(poligono(perfil, madeira, { grad: 'd', forca: 0.5 }));
  add(poligono([[ax, ay], [bx, by - 0.4], [bx, ay]], escuro(madeira), { grad: 'liso', op: 0.55 }));
  add(traco([[ax - 0.1, ay + 1.0], [bx - 0.1, by + 1.0]], 0.09, COR.grafite, { ponta: 'seca' }));
  const bal = [];
  for (let k = 0; k <= n; k += 2) bal.push({ x: ax + k * dx - 0.04 - 0.1, y: ay + k * dy + (k ? 0 : 0.0), w: 0.07, h: 1.0 });
  add(lote(bal.map((b) => ({ ...b, cor: COR.grafite })), { forca: 0.1 }));

  // ---------- móveis da COZINHA ----------
  const ky = Y0;
  // geladeira
  add(Rb(1.2, 2.2, COR.branco, 1.95, ky, { raio: 0.12, grad: 'h', forca: 0.6 }));
  add(R(1.18, 0.05, COR.cinza, 1.36, ky + 1.45, {})); add(R(0.07, 0.5, COR.cinza, 2.35, ky + 1.7, { })); add(R(0.07, 0.6, COR.cinza, 2.35, ky + 0.7, {}));
  // bancada com pia e fogão
  add(R(3.4, 0.95, P.movel, 2.9, ky, { grad: 'v', forca: 0.5 })); add(R(3.5, 0.12, COR.branco, 2.85, ky + 0.95, { grad: 'v', forca: 0.3 }));
  for (let k = 0; k < 3; k++) { add(R(0.04, 0.7, escuro(P.movel), 3.95 + k * 1.1, ky + 0.12, {})); add(R(0.14, 0.05, COR.cinza, 4.05 + k * 1.1 - 0.1, ky + 0.7, {})); }
  add(R(0.9, 0.22, COR.cinza, 3.1, ky + 1.04, { raio: 0.1, grad: 'v' })); add(traco([[3.55, ky + 1.07], [3.55, ky + 1.5], [3.35, ky + 1.5]], 0.07, COR.cinza, { ponta: 'seca' }));
  add(R(1.0, 0.1, COR.grafite, 4.9, ky + 1.07, {})); add(R(0.82, 0.3, COR.vermelho, 4.97, ky + 1.17, { raio: 0.08, grad: 'v' })); add(R(0.86, 0.07, claro(COR.vermelho), 4.95, ky + 1.47, {}));
  // armários de cima, janela e relógio
  add(R(2.3, 0.85, madeira, 2.9, 1.95, { grad: 'v', forca: 0.4 })); add(R(0.04, 0.8, escuro(madeira), 4.05, 1.97, {}));
  add(R(1.1, 1.1, COR.branco, 5.45, 1.45, { grad: 'v' })); add(R(0.95, 0.95, VIDRO_DIA, 5.52, 1.52, { grad: 'v', forca: 0.5 })); add(R(0.07, 0.95, COR.branco, 5.97, 1.52, {}));
  add(circulo(0.22, COR.branco, { x: 7.35, y: 2.45 })); add(R(0.05, 0.16, COR.grafite, 7.33, 2.45, {}));
  // vapor da panela
  const vap = fumaca({ x: 5.4, y: ky + 1.55, altura: 1.5, n: 4, raio: 0.16, vento: 0.25, periodo: 2.2, cor: COR.branco, z: 0.35 });
  raiz.add(vap.raiz); anim.push(vap.animar);
  // mesa com duas cadeiras e luminária pendente
  add(R(1.4, 0.1, madeira, 6.05, ky + 0.78, { grad: 'v', forca: 0.4 })); add(R(0.1, 0.78, COR.grafite, 6.7, ky, {}));
  for (const [cx, s] of [[5.7, 1], [7.7, -1]]) { add(R(0.4, 0.08, P.movel, cx - 0.2, ky + 0.5, {})); add(R(0.07, 0.5, COR.grafite, cx - 0.04, ky, {})); add(R(0.09, 0.75, P.movel, cx + s * -0.2 - 0.045 + (s > 0 ? 0 : 0), ky + 0.5, { grad: 'h' })); }
  add(traco([[6.75, Y1], [6.75, 2.15]], 0.05, COR.grafite, { ponta: 'seca' }));
  add(poligono([[6.35, 2.15], [7.15, 2.15], [6.95, 2.5], [6.55, 2.5]], COR.laranja, { grad: 'v' }));
  const hlc = add(daPeca(halo(2.2, COR.amarelo.luz, 0.45, { x: 6.75, y: 2.1 })));
  anim.push((t) => { const s = 1 + 0.05 * Math.sin(t * 2.4 + 1); hlc.scale.set(s, s, 1); });

  // ---------- QUARTO (em cima, sobre a sala) ----------
  const qy = Y2;
  const bx0 = -4.9;
  // cama
  add(R(0.22, 1.5, madeira, bx0 - 0.15, qy + 0.2, { grad: 'h', forca: 0.5 }));
  add(R(2.9, 0.5, madeira, bx0, qy + 0.2, { raio: 0.06, grad: 'v', forca: 0.4 }));
  add(R(2.8, 0.38, COR.branco, bx0 + 0.05, qy + 0.7, { raio: 0.14, grad: 'v', forca: 0.4 }));
  add(R(2.0, 0.5, P.movel, bx0 + 0.8, qy + 0.7, { raio: 0.14, grad: 'v', forca: 0.5 }));
  for (let k = 0; k < 3; k++) add(R(0.1, 0.5, claro(P.movel), bx0 + 1.1 + k * 0.5, qy + 0.72, { grad: 'liso', op: 0.5 }));
  add(elipse(0.45, 0.17, COR.branco, { x: bx0 + 0.45, y: qy + 1.0, grad: 'v', rot: 8 }));
  add(R(0.12, 0.2, COR.grafite, bx0, qy, {})); add(R(0.12, 0.2, COR.grafite, bx0 + 2.76, qy, {}));
  // criado-mudo com abajur
  const cx = -1.7;
  add(R(0.75, 0.7, madeira, cx, qy, { grad: 'h', forca: 0.4 })); add(R(0.5, 0.05, escuro(madeira), cx + 0.12, qy + 0.4, {}));
  add(R(0.1, 0.35, COR.grafite, cx + 0.33, qy + 0.7, {}));
  add(poligono([[cx + 0.1, qy + 1.05], [cx + 0.6, qy + 1.05], [cx + 0.5, qy + 1.4], [cx + 0.2, qy + 1.4]], COR.amarelo, { grad: 'v', forca: 0.7 }));
  const hlq = add(daPeca(halo(1.9, COR.amarelo.luz, 0.55, { x: cx + 0.375, y: qy + 1.2 })));
  anim.push((t) => { const s = 1 + 0.05 * Math.sin(t * 2.7 + 2); hlq.scale.set(s, s, 1); });
  // guarda-roupa
  const wx = -0.5;
  add(R(1.4, 2.4, madeira, wx, qy, { grad: 'h', forca: 0.5 })); add(R(0.05, 2.3, escuro(madeira), wx + 0.7, qy + 0.05, {}));
  add(R(0.06, 0.4, COR.cinza, wx + 0.58, qy + 1.1, {})); add(R(0.06, 0.4, COR.cinza, wx + 0.84, qy + 1.1, {}));
  // janela com cortinas que balançam
  const jx = -3.5;
  add(R(1.5, 1.5, COR.branco, jx - 0.1, qy + 1.4, { grad: 'v' })); add(R(1.3, 1.3, VIDRO_DIA, jx, qy + 1.5, { grad: 'v', forca: 0.5 })); add(R(0.07, 1.3, COR.branco, jx + 0.63, qy + 1.5, {}));
  add(circulo(0.22, COR.amarelo, { x: jx + 0.35, y: qy + 2.4, grad: 'r', op: 0.9 }));
  const cort = [grupo('cortina-e', [R(0.5, 1.7, COR.magenta, 0, -1.7, { grad: 'h', forca: 0.5 })], { x: jx - 0.2, y: qy + 3.0 - 0.1, z: 0.6 }), grupo('cortina-d', [R(0.5, 1.7, COR.magenta, -0.5, -1.7, { grad: 'h', forca: 0.5 })], { x: jx + 1.3, y: qy + 3.0 - 0.1, z: 0.6 })];
  cort.forEach((c) => raiz.add(c));
  add(R(1.9, 0.07, COR.grafite, jx - 0.3, qy + 2.97, {}));
  anim.push((t) => { cort[0].scale.x = 1 + 0.12 * Math.sin(t * 2 + 0.3); cort[1].scale.x = 1 + 0.12 * Math.sin(t * 2 + 1.5); });
  // lâmpada pendente e tapete
  add(elipse(1.7, 0.08, COR.anil, { x: -2.7, y: qy + 0.03, grad: 'liso', op: 0.85 }));
  const pend = grupo('pendente', [traco([[0, 0], [0, -0.7]], 0.05, COR.grafite, { ponta: 'seca' }), circulo(0.25, COR.amarelo, { y: -0.95, grad: 'r' })], { x: -2.7, y: Y3, z: 0.5 });
  raiz.add(pend);
  anim.push((t) => { pend.rotation.z = rad(Math.sin(t * 1.3) * 3); });

  // ---------- TERRAÇO (aberto, em cima da cozinha) ----------
  const guarda = [];
  for (let x = XP + 0.1; x < XR + 0.65; x += 0.36) guarda.push({ x, y: Y2, w: 0.07, h: 1.0, cor: COR.grafite });
  add(lote(guarda, { forca: 0.2 })); add(R(XR + 0.65 - XP, 0.1, claro(COR.grafite), XP, Y2 + 1.0, { grad: 'liso' }));
  const ar = arbusto({ semente: semente + 4, largura: 2.2, cor: COR.verde, flores: [COR.magenta, COR.amarelo] }); ar.raiz.position.set(7.0, Y2, 0.5); raiz.add(ar.raiz); anim.push(ar.animar);
  // mesinha com dois bancos e um vaso de flores
  add(Rb(1.0, 0.08, madeira, 3.6, Y2 + 0.72, { grad: 'v' })); add(Rb(0.08, 0.72, COR.grafite, 3.6, Y2, {}));
  [[2.8], [4.4]].forEach(([x]) => { add(elipse(0.28, 0.07, P.movel, { x, y: Y2 + 0.44 })); add(Rb(0.07, 0.44, COR.grafite, x, Y2, {})); });
  add(poligono([[3.45, Y2 + 0.8], [3.75, Y2 + 0.8], [3.8, Y2 + 1.1], [3.4, Y2 + 1.1]], COR.coral, { grad: 'h' }));
  add(circulo(0.12, COR.magenta, { x: 3.5, y: Y2 + 1.3 })); add(circulo(0.12, COR.amarelo, { x: 3.7, y: Y2 + 1.35 }));
  // toldo/pérgola: vigas de madeira com sombra
  const pg = [];
  for (let k = 0; k < 14; k++) pg.push({ x: XP + 0.2 + k * 0.52, y: Y3 + 0.25, w: 0.2, h: 0.18, cor: madeira });
  add(lote(pg, { forca: 0.4 })); add(R(XR - XP + 0.7, 0.12, escuro(madeira), XP, Y3 + 0.1, { grad: 'liso' }));
  add(R(0.14, Y3 - Y2 + 0.25, madeira, XR + 0.5, Y2, { grad: 'h' }));

  // ---------- paredes cortadas, lajes e telhado (poché escuro) ----------
  add(R(0.3, Y3 + 0.0, POCHE, XL - 0.3, 0, { grad: 'h', forca: 0.2 }));
  add(R(0.3, Y2, POCHE, XR, 0, { grad: 'h', forca: 0.2 }));
  add(R(XR - XL + 0.6, 0.3, POCHE, XL - 0.3, -0.3, { grad: 'liso' }));
  add(R(XR - XP + 0.8, 0.35, POCHE, XP - 0.2 + 0.0, Y1, { grad: 'liso' }));       // laje sob o terraço (cozinha)
  add(R(XP + 5.6 - 0.1, 0.35, POCHE, -5.6, Y1, { grad: 'liso' }));                 // laje sob o quarto
  add(R(0.2, 0.6, POCHE, XP - 0.1, Y1 - 0.6, { grad: 'liso' }));                   // verga da porta entre sala e cozinha
  add(R(0.2, Y3 - Y2, POCHE, XP - 0.1, Y2, { grad: 'liso' }));                     // parede entre quarto e terraço
  add(R(XP - XL + 1.6, 0.4, POCHE, XL - 0.8, Y3, { grad: 'liso' }));               // laje de cobertura do quarto
  add(R(XP - XL + 2.2, 0.15, claro(COR.vermelho), XL - 1.1, Y3 + 0.4, { grad: 'liso' }));
  // porta de vidro entre quarto e terraço
  add(R(0.14, 2.0, VIDRO_DIA, XP - 0.07, Y2 + 0.4, { grad: 'v', op: 0.7 }));
  // rodapé de sombra sob as lajes (dá profundidade ao corte)
  add(R(XP - XL, 0.12, escuro(P.sala), XL, Y1 - 0.12, { grad: 'liso', op: 0.5 }));
  add(R(XP + 5.6, 0.12, escuro(P.quarto), -5.6, Y3 - 0.12, { grad: 'liso', op: 0.5 }));

  // ---------- detalhes extras: ventilador de teto, relógio com ponteiros em ease, planta suspensa, bandeirinhas, tapete listrado ----------
  const vent = grupo('ventilador', [traco([[0, 0], [0, -0.5]], 0.05, COR.grafite, { ponta: 'seca' }), volume(0.4, 0.2, COR.grafite, { x: 0, y: -0.7, ancora: [0.5, 0], raio: 0.06, z: 0.001 })], { x: -2.4, y: Y1, z: 0.45 });
  const pas = [-1, 1].map((s) => elipse(0.9, 0.06, claro(P.movel), { x: s * 0.0, y: -0.78, grad: 'v', z: 0.002 }));
  pas.forEach((m) => vent.add(m)); raiz.add(vent);
  anim.push((t) => pas.forEach((m, i) => { const a = (t * 3.4 + i * 0.5) * 2 * Math.PI; m.position.x = Math.sin(a) * 0.45; m.scale.x = 0.3 + 0.7 * Math.abs(Math.cos(a)); }));
  const rel = grupo('relogio', [circulo(0.42, COR.branco, { grad: 'd' }), circulo(0.34, COR.branco, { grad: 'r', z: 0.001 })], { x: 6.1, y: 2.45, z: 0.35 });
  const hm = grupo('ponteiro-m', [Rb(0.05, 0.3, COR.grafite, 0, 0, { grad: 'liso' })], { z: 0.003 }), hh = grupo('ponteiro-h', [Rb(0.07, 0.2, COR.grafite, 0, 0, { grad: 'liso' })], { z: 0.002 });
  rel.add(hm, hh); raiz.add(rel);
  anim.push((t) => { const k = Math.floor(t / 2), u = ease.suave(lim(t / 2 - k)); hm.rotation.z = -rad(6 * k + 6 * u * (1 + 0.12 * Math.sin(Math.PI * u))); hh.rotation.z = -rad(60 + t * 0.5); });
  const planta = grupo('planta-suspensa', [traco([[0, 0], [0, -0.6]], 0.03, COR.grafite, { ponta: 'seca' }), volume(0.5, 0.4, COR.coral, { x: 0, y: -1.0, ancora: [0.5, 0], raio: 0.1 }), daPeca(blobs(16, semente + 3, COR.verde, { w: 0.9, h: 0.5, rMin: 0.08, rMax: 0.16, x: 0, y: -0.55, z: 0.002 })), fita(curvaQ([-0.2, -0.95], [-0.35, -1.5], [-0.3, -2.0], 6), 0.08, COR.verde, { grad: 'liso', z: 0.003 }), fita(curvaQ([0.2, -0.95], [0.4, -1.4], [0.3, -1.9], 6), 0.08, COR.limao, { grad: 'liso', z: 0.003 })], { x: -0.2, y: Y1, z: 0.4 });
  raiz.add(planta);
  anim.push((t) => { planta.rotation.z = rad(2.4 * Math.sin(2 * Math.PI * t / 3.8)); planta.children.slice(3).forEach((f, i) => { f.rotation.z = rad(5 * Math.sin(2 * Math.PI * (t / 3.8 - 0.15 - i * 0.12))); }); });
  const flags = [], cores = [COR.magenta, COR.amarelo, COR.turquesa, COR.laranja, COR.rosa, COR.limao];
  add(traco(curvaQ([XP + 0.2, Y3 + 0.7], [(XP + XR) / 2, Y3 + 0.2], [XR + 0.5, Y3 + 0.7], 12), 0.03, COR.grafite, { ponta: 'seca', z: 0.3 }));
  for (let k = 0; k < 11; k++) { const u = (k + 0.5) / 11, x = XP + 0.2 + (XR + 0.3 - XP) * u, y = Y3 + 0.7 - 1.0 * u * (1 - u) * 0.9; const f = grupo('bandeirinha', [poligono([[-0.17, 0], [0.17, 0], [0, -0.38]], cores[k % 6], { grad: 'v', forca: 0.4 })], { x, y, z: 0.31 }); raiz.add(f); flags.push([f, k]); }
  anim.push((t) => flags.forEach(([f, k]) => { f.rotation.z = rad(8 * Math.sin(2 * Math.PI * (t / 2.4 - k * 0.09))); }));
  add(lote(Array.from({ length: 8 }, (_, k) => ({ x: -4.4 + k * 0.5, y: Y0 + 0.02, w: 0.25, h: 0.06, cor: k % 2 ? COR.amarelo : COR.branco })), { forca: 0.1, z: 0.0 }).translateZ(0.2));
  add(daPeca(pontos(10, semente + 21, [COR.amarelo, COR.magenta, COR.turquesa], { w: 2.4, h: 0.1, rMin: 0.04, rMax: 0.07, x: -3.6, y: Y2 + 0.1, z: 0.25 }))); // confete no piso do quarto
  return { raiz, animar: (t) => anim.forEach((f) => f(t)) };
}


// ===================================================================== a casa em corte dentro de uma cena em camadas
// camadas: ceu d=22 · nuvens d=14 · colinas d=7 · arvores-ao-fundo d=3.5 · casa d=0 · primeiro-plano d=-1.2
export function casaEmCorte({ semente = 1, hora = 'dia' } = {}) {
  const Rn = aleatorio(semente + 30), P = HORAS[hora];
  // camadas (kit/camadas.js): a casa em corte fica sem marca, é o assunto (com móveis, luzes, vapor e a moita do terraço; o terreno
  // dela = chão); colinas = fundo; árvores ao lado = contexto; moitas, cerca e bokeh da frente = frente; céu, nuvens e aves se marcam sozinhos
  const casa = casaCorte({ semente });
  casa.raiz.scale.z = 0.3;
  const ceu = ceuBase(P, 60, semente, { H: 40, Y: 6, solX: -10.5, solY: 9, esc: 0.22 });
  const nuv = camadaNuvens(P, 60, semente + 1, { n: 4, y0: 6.5, y1: 11, wmin: 5, wmax: 9, v: 0.6 });
  // colinas suaves ao longe e árvores ao fundo
  const pts = [];
  for (let x = -40; x <= 40; x += 2) pts.push([x, 0.3 + 2.4 * (0.55 + 0.27 * Math.sin(x / 9 + semente) + 0.18 * Math.sin(x / 4 + 1))]);
  pts.push([40, -8], [-40, -8]);
  const col = marcarCamada(grupo('colinas', [poligono(pts, tons(mistura(COR.verde.base, P.ar, 0.55)), { grad: 'v', forca: 0.4 })]), 'fundo');
  const arv = marcarCamada(grupo('arvores-fundo'), 'contexto');
  const anim = [];
  for (let k = 0; k < 7; k++) { const a = arvoreRedonda({ semente: semente + k, escala: 0.34, cor: Rn.escolher([COR.verde, COR.limao, COR.turquesa]), folhasCaindo: false, passaro: false }); a.raiz.position.set((k < 4 ? -10.6 - k * 3.4 : 10.6 + (k - 4) * 3.4) + Rn.faixa(-0.6, 0.6), -0.2, 0.01 * k); a.raiz.scale.z = 0.2; arv.add(camadaInteira(a.raiz, 'contexto')); anim.push(a.animar); }
  // primeiro plano: moitas floridas e cerca nas pontas, bokeh, aves
  const fr = marcarCamada(grupo('frente'), 'frente');
  for (const [x, c] of [[-11.2, COR.verde], [11.8, COR.turquesa]]) { const a = arbusto({ semente: semente + Math.abs(x), largura: 3.4, cor: c, flores: [COR.magenta, COR.amarelo, COR.branco] }); a.raiz.position.set(x, -2.4, 0.02); fr.add(camadaInteira(a.raiz, 'frente')); anim.push(a.animar); }
  const cerca = [];
  for (let x = -12.8; x < -9.6; x += 0.6) cerca.push({ x, y: -3.2, w: 0.26, h: 1.3, cor: COR.branco });
  fr.add(lote(cerca, { forca: 0.35, z: 0.0 }).translateZ(0.04));
  fr.add(pontos(24, semente + 41, [P.sol.luz, tons(naPaleta('#FFFFFF'))], { w: 26, h: 12, rMin: 0.1, rMax: 0.6, op: 0.12, y: 3 }));
  const av = aves(P, 30, semente + 5, 4); av.raiz.scale.setScalar(0.3);
  const cam = cameraCiclo({ periodo: 12, ax: 0.9, ay: 0.25, az: 0.05, roll: 0.25, fase: semente * 0.13 });
  return montar([
    camada('ceu', ceu, 22), camada('nuvens', nuv, 14), { nome: 'colinas', raiz: col, d: 7, animar: null }, { nome: 'aves', raiz: av.raiz, d: 5, animar: av.anim },
    { nome: 'arvores-ao-fundo', raiz: arv, d: 3.5, animar: (t) => anim.slice(0, 7).forEach((f) => f(t)) },
    { nome: 'casa', raiz: casa.raiz, d: 0, animar: casa.animar }, { nome: 'primeiro-plano', raiz: fr, d: -1.2, animar: (t) => anim.slice(7).forEach((f) => f(t)) },
  ], cam, [-9, 8.5], { tam: 1.0, op: 0.1 });
}
