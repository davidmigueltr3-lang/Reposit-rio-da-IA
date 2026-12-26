// GOTA AMARELA E FIO DE CICATRIZ (N3 do plano de câmera do vídeo "gordura no fígado", planos p05, p06 e p08): dois efeitos que nascem NA SUPERFÍCIE do fígado.
// Em "pode estar enchendo de gordura" (p05) uma lente de vidro sobre o fígado mostra UMA célula entre as vizinhas e uma gota amarela se forma nela: nascem gotinhas, elas
// se juntam numa só, a gota cresce, empurra o núcleo para o lado e faz "plip" (uma onda corre pela célula). Em "sem você sentir nada" (p06) um fio branco risca o fígado UMA
// vez, com três ramos finos, e depois se apaga. 1 unidade = 1 cm, no MESMO sistema de coordenadas do `figado-estados` e do `corte-do-figado` (centro do fígado em torno de
// (-0,5; 10); a lente fica em (3,2; 10,8), modelada com 6 cm de raio e escalada 1,2: 7,2 cm). Sem texto e sem números (CONTRATO.md, regra 2).
//
// O fígado de baixo é a camada `contexto` (o saudável de `figadoSaudavel`, o mesmo de N1 e N2): na cena a peça entra com `base: false` por cima do fígado em estados.
//
// CAMADAS (de baixo para cima): fígado de baixo (+ tinta amarela que acompanha a gota: o "fígado que escurece de leve"), fio: sulco de sombra, halo, fio principal e
//   dois fios finos que o torcem, ramos; lente: sombra, vidro (aro, filete escuro, arco de luz, brilho), interior recortado pelo vidro: fundo, 6 células vizinhas em favo
//   (membrana clara), a célula do meio (grãos, retículo, golgi, 5 mitocôndrias, núcleo com nucléolo e cromatina), ondas do plip, gotinhas, a gota e as faíscas.
//   PIVÔS: o conjunto respira em torno do centro do fígado; a lente flutua em torno do próprio centro; o núcleo é empurrado e achatado pela gota; a gota cresce e balança
//   em torno do próprio centro (assenta com o plip); as ondas crescem do centro da gota.
//   MOVIMENTO (tudo função pura de t, laços fechados em 12 s; os períodos 3, 4 e 6 s dividem 12):
//   gota: de 0,8 a 6,0 s a gota se forma (o processo anda linear e cada estágio tem a sua curva: cinco gotinhas surgem escalonadas, de 0 a 35% do processo; entre 40 e 66% elas correm até o centro e são absorvidas; entre 48 e
//     100% a gota cresce com ease.out e o núcleo recua e se achata), plip em 6,1 s (duas ondas e a gota balança amortecida), segura até 9,0 s e desfaz de trás para a frente
//     até 11,6 s; a tinta amarela do fígado acompanha;
//   fio: o fio se desenha de 0,8 a 2,6 s (ease.inOut, uma faísca viaja na ponta), cada ramo nasce quando a ponta passa por ele, segura até 9,0 s e se apaga de uma ponta à outra
//     até 11,0 s;
//   plip: a gota já está formada e faz plip lento duas vezes (1,0 s e 7,0 s) com a célula e a lente respirando.
// FIEL / ESTILIZADO: fiel ao roteiro (a gordura se forma como gotas DENTRO das células do fígado; a cicatriz é um fio branco que risca a superfície); a lente de aumento e o
//   favo de células são desenho esquemático para explicar (não é histologia), o fígado não "se abre" para a célula; a gota que cresce e empurra o núcleo é a esteatose
//   macrovesicular desenhada; o fio é uma cicatriz isolada e só dá a ideia, a fibrose real é uma rede (ver `figado-estados`), e o tempo do desenho não é o tempo da doença.
// MEDIDO (folha 640x440, `folha.mjs --medir 1`): 0 erros, 0 células vazias, 0 cortadas; `indice.mjs` 0 erros e 0 avisos; camadas: nenhum solto sem dono; laço: quadro
//   em t = 0 e em t = 12 IGUAIS pixel a pixel nas 3 variantes; `medir_movimento.mjs`: sem salto nas 3 (a primeira rodada achou três: o desfazer da gota cruzava a janela das gotinhas em
//   0,15 s porque o processo passava por ease.inOut e cada estágio já tem curva própria; a faísca da ponta do fio aparecia de uma vez; a batida do plip entrava num quadro; os três
//   foram corrigidos). DETALHE: 161 regiões e 57 cores na mediana das 18 células (regiões 9 abaixo do piso de 170; cores acima do piso de 50 e abaixo do alvo de 66); encaixe `ok` nos 4
//   fundos e nos 4 humores (a peça inteira, com o fígado de baixo e o palco; sem o fígado de baixo não foi medido).
// LACUNAS: a lente e o favo são esquemáticos, sem referência de imagem de esteatose (nenhuma foi baixada nem medida); o fio é UMA cicatriz isolada e, de perto, parece uma corda
//   trançada (a fibrose real é rede, ver `figado-estados`); a tinta amarela do fígado de baixo CLAREIA (como o estado "gordura" de `figado-estados`, medido na NIDDK), enquanto o plano de
//   câmera diz que o fígado "escurece de leve" em p05: divergência que a cena decide; o fio e a lente estão em coordenadas do fígado e só encaixam sobre o `figado-estados` se a
//   cena usar o mesmo pivô e o mesmo centro; a peça não foi vista composta na cena com o Nico.
import { naPaleta, tons } from '../kit/cor.js';
import { daPeca, marcarCamada } from '../kit/camadas.js';
import { ease, lim, entre } from '../kit/anim.js';
import { circulo, elipse, anel, poligono, rad } from '../kit/forma.js';
import { recortar, brilho, arco, estrela4, pontos } from '../kit/detalhe.js';
import { ancora, dentro, amostrar, caixaDe, pilula, tubo, tubos, grupo } from './corpo_base.js';
import { DIGESTIVO_FORMAS as F } from './corpo_digestivo_formas.js';
import { figadoSaudavel, criarPalco } from './corpo_figado_corte.js';

const PERIODO = 12;
const S = amostrar(F.figado, 8, true);
const CAIXA = caixaDe(S);
const LENTE = { x: 3.2, y: 10.8, r: 6.0, esc: 1.2 }; // onde a lente fica, em coordenadas do fígado (r: raio modelado; a lente inteira escala 1,2: 7,2 cm)
const D0 = [1.0, -0.8], N0 = [-0.9, 0.8], RMAX = 1.9; // centro da gota e do núcleo na célula, raio final da gota (cm)
const COR_ = {
  aro: tons(naPaleta('#7C5CFF')), filete: tons(naPaleta('#2B2560')), fundo: tons(naPaleta('#9A4F86')), sombra: tons(naPaleta('#14122E')),
  vizinha: [tons(naPaleta('#E58FA8')), tons(naPaleta('#D97C9D'))], centro: tons(naPaleta('#FFC4D2')), membrana: tons(naPaleta('#FFE3EA')),
  graos: [naPaleta('#FFD9E2'), naPaleta('#F3A9BD'), naPaleta('#E58FA8')], vizGraos: [naPaleta('#F3A9BD'), naPaleta('#C96A8E'), naPaleta('#FFD9E2')],
  nucleo: tons(naPaleta('#8A4FD1')), nucleoViz: tons(naPaleta('#9D5BB8')), nucleolo: tons(naPaleta('#3A1A6A')), cromatina: [naPaleta('#B58BEA'), naPaleta('#6A3AA8')],
  mito: tons(naPaleta('#FF9A5A')), cristas: tons(naPaleta('#B84A2A')), reticulo: tons(naPaleta('#E0709A')), golgi: tons(naPaleta('#7DE3D0')),
  gota: tons(naPaleta('#FFD23F')), branco: tons(naPaleta('#FFFFFF')), gordura: tons(naPaleta('#F7C873')), faisca: tons(naPaleta('#FFF3C4')),
  fio: tons(naPaleta('#FFF1E6')), fino: tons(naPaleta('#F4D2AC')), sulco: tons(naPaleta('#4A1C12')),
};
const poe = (obj, op) => { obj.traverse((o) => { if (o.material) { if (o.userData.op0 === undefined) o.userData.op0 = o.material.opacity; o.material.transparent = true; o.material.opacity = o.userData.op0 * op; o.visible = op > 0.003; } }); };
const proprios = (obj) => { obj.traverse((o) => { if (o.material) o.material = o.material.clone(); }); return obj; };
const mix = (a, b, u) => a + (b - a) * u;

// hexágono de cantos arredondados (circunraio r), em torno da origem
function hexRedondo(r, rot = 0) {
  const v = Array.from({ length: 6 }, (_, k) => [r * Math.cos(rad(60 * k + rot)), r * Math.sin(rad(60 * k + rot))]), pts = [];
  v.forEach((p, k) => {
    const a = v[(k + 5) % 6], b = v[(k + 1) % 6];
    pts.push([p[0] + (a[0] - p[0]) * 0.15, p[1] + (a[1] - p[1]) * 0.15], [p[0] + (b[0] - p[0]) * 0.15, p[1] + (b[1] - p[1]) * 0.15]);
  });
  return amostrar(pts, 3, true);
}

// gota de raio 1 com volume em 3 tons: base escura, corpo deslocado para a luz, filete de luz e brilho (nenhuma peça é recortada: cabe dentro da base)
function gotaVolume(nome) {
  const t = COR_.gota;
  return grupo(nome, [
    circulo(1, tons(t.sombra), { grad: 'liso' }),
    circulo(0.84, t, { x: -0.1, y: 0.1, grad: 'r', forca: 0.5, z: 0.01 }),
    arco(0.62, 0.78, 125, 205, tons(t.luz), { op: 0.8, z: 0.02 }),
    brilho(0.22, { x: -0.4, y: 0.42, rot: 40, z: 0.03 }),
  ]);
}

// ---------- fio de cicatriz ----------
const FIO_CTRL = [[-12.6, 9.4], [-9.0, 12.6], [-4.6, 13.9], [-0.8, 11.2], [2.6, 8.9], [6.4, 10.4], [9.8, 13.8], [12.2, 14.6]];
const RAMOS = [{ u: 0.27, ang: 52, comp: 3.0 }, { u: 0.5, ang: -48, comp: 3.4 }, { u: 0.74, ang: 50, comp: 2.4 }];
const PARTES = 72; // trechos que o fio revela, um a um (0,55 cm cada): a ponta nunca fica muito atrás do fio

function construirFio() {
  const caminho = amostrar(FIO_CTRL, 10, false), n = caminho.length;
  const unidade = (i) => i / (n - 1);
  const tang = (c, i) => { const a = c[Math.max(0, i - 1)], b = c[Math.min(c.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
  const trecho = (c, i0, i1, larg) => { // um trecho do fio: sulco, halo, fio principal e dois fios finos que o torcem
    const pts = c.slice(i0, i1 + 1), w = pts.map((_, j) => larg(unidade(i0 + j)));
    const fino = [1, -1].map((s) => pts.map((p, j) => { const [tx, ty] = tang(c, i0 + j); return [p[0] - ty * s * 0.21 * Math.sin(2 * Math.PI * (unidade(i0 + j) * 11 + (s > 0 ? 0 : 0.5))), p[1] + tx * s * 0.21 * Math.sin(2 * Math.PI * (unidade(i0 + j) * 11 + (s > 0 ? 0 : 0.5)))]; }));
    return grupo('trecho', [
      tubo(pts.map(([x, y]) => [x + 0.07, y - 0.1]), w.map((v) => v * 1.5), COR_.sulco, { n: 1, grad: 'liso', op: 0.22, z: 0.005 }),
      tubo(pts, w.map((v) => v * 2.6), COR_.fio, { n: 1, grad: 'liso', op: 0.2, z: 0.01 }),
      tubo(pts, w, COR_.fio, { n: 1, grad: 'liso', op: 0.97, z: 0.02 }),
      tubos(fino, Math.max(0.06, w[0] * 0.4), COR_.fino, { op: 0.95, z: 0.03 }),
    ]);
  };
  const largura = (u) => 0.32 * (0.2 + 0.8 * Math.pow(Math.sin(Math.PI * u), 0.6)); // nasce e morre fino
  const g = grupo('fio-de-cicatriz');
  const pedacos = [];
  const por = Math.ceil((n - 1) / PARTES);
  for (let i = 0; i < n - 1; i += por) {
    const i1 = Math.min(n - 1, i + por), t = trecho(caminho, i, i1, largura);
    t.userData.ini = unidade(i); t.userData.fim = unidade(i1);
    g.add(t); pedacos.push(t);
  }
  // ramos finos: saem do fio, viram para o lado e afinam
  const ramos = RAMOS.map((r) => {
    const i = Math.round(r.u * (n - 1)), p0 = caminho[i], [tx, ty] = tang(caminho, i), a = rad(r.ang);
    const dx = tx * Math.cos(a) - ty * Math.sin(a), dy = tx * Math.sin(a) + ty * Math.cos(a);
    const ctrl = [p0, [p0[0] + dx * r.comp * 0.33 + dy * 0.25, p0[1] + dy * r.comp * 0.33 - dx * 0.25], [p0[0] + dx * r.comp * 0.66 - dy * 0.2, p0[1] + dy * r.comp * 0.66 + dx * 0.2], [p0[0] + dx * r.comp, p0[1] + dy * r.comp]];
    const c = amostrar(ctrl, 6, false).filter(([x, y]) => dentro(S, x, y));
    const m = c.length, ps = [];
    for (let k = 0; k < m - 1; k += 4) {
      const k1 = Math.min(m - 1, k + 4), pts = c.slice(k, k1 + 1), w = pts.map((_, j) => 0.12 * (1 - 0.7 * ((k + j) / (m - 1))));
      const tr = grupo('trecho-do-ramo', [tubo(pts, w.map((v) => v * 2.4), COR_.fio, { n: 1, grad: 'liso', op: 0.18, z: 0.01 }), tubo(pts, w, COR_.fio, { n: 1, grad: 'liso', op: 0.95, z: 0.02 })]);
      tr.userData.ini = k / (m - 1); tr.userData.fim = k1 / (m - 1);
      g.add(tr); ps.push(tr);
    }
    return { u: unidade(i), ps };
  });
  // faísca na ponta: estrelinha e um núcleo claro que viajam com a cabeça do fio
  const ponta = grupo('ponta', [estrela4(0.8, COR_.faisca, { z: 0.05 }), circulo(0.34, COR_.branco, { op: 0.7, z: 0.04 })], { z: 0.1 });
  g.add(ponta);
  const pontoEm = (u) => { const f = lim(u) * (n - 1), i = Math.min(n - 2, Math.floor(f)), k = f - i; return [mix(caminho[i][0], caminho[i + 1][0], k), mix(caminho[i][1], caminho[i + 1][1], k)]; };
  const mostrar = (u, cauda) => { // u: até onde o fio foi desenhado (0 a 1); cauda: de onde ele já foi apagado
    pedacos.forEach((t) => { t.visible = t.userData.ini < u && t.userData.fim > cauda; });
    ramos.forEach((r) => {
      const ub = lim((u - r.u) / 0.1), apaga = lim((cauda - (r.u - 0.1)) / 0.1);
      r.ps.forEach((t) => { t.visible = t.userData.ini < ub && t.userData.fim > apaga; });
    });
    const [x, y] = pontoEm(u), k = ease.suave(lim(u / 0.04)) * (1 - ease.suave(lim((u - 0.94) / 0.06))) * (0.85 + 0.15 * Math.sin(2 * Math.PI * u * 14)); // nasce e morre pequena: sem pop
    ponta.position.set(x, y, 0.1); ponta.scale.set(Math.max(k, 1e-4), Math.max(k, 1e-4), 1); ponta.visible = k > 0.02;
  };
  g.position.z = 0.12;
  mostrar(0, 0);
  return { g, mostrar };
}

// ---------- lente com a célula e a gota ----------
function construirLente(semente) {
  const R = LENTE.r, r = R - 0.4; // r: raio de dentro do vidro
  const lente = grupo('lente', [], { x: LENTE.x, y: LENTE.y, z: 0.6, esc: LENTE.esc });
  const sombra = circulo(R * 1.04, COR_.sombra, { x: 0.35, y: -0.45, op: 0.3, z: -0.1, grad: 'liso' });
  const filhos = [];
  // favo: a célula do meio (r 3,3) e as seis vizinhas, partidas pelo vidro
  const RC = 3.55, d = RC * Math.sqrt(3) + 0.1;
  const vizinhas = Array.from({ length: 6 }, (_, k) => {
    const a = rad(30 + 60 * k), x = Math.cos(a) * d, y = Math.sin(a) * d, pts = hexRedondo(RC - 0.1);
    const nx = x * (1 - 1.15 / d), ny = y * (1 - 1.15 / d), mx = x * (1 + 0.6 / d), my = y * (1 + 0.6 / d); // núcleo da vizinha (mais perto do centro, apagado) e uma mitocôndria do outro lado
    return [poligono(pts, COR_.vizinha[k % 2], { x, y, grad: 'r', forca: 0.35, z: 0.01 }), tubos([[...pts, pts[0]]], 0.12, COR_.membrana, { x, y, op: 0.65, z: 0.02 }), daPeca(pontos(12, semente + k, COR_.vizGraos, { w: 2.2, h: 2.2, x: x * 0.88, y: y * 0.88, rMin: 0.05, rMax: 0.13, op: 0.7, z: 0.03 })),
      grupo('nucleo-vizinho', [elipse(1.0, 0.88, tons(COR_.nucleoViz.sombra), { grad: 'liso' }), elipse(0.94, 0.82, COR_.nucleoViz, { x: -0.05, y: 0.05, grad: 'r', forca: 0.5, z: 0.01 }), circulo(0.24, COR_.nucleolo, { x: 0.12, y: -0.07, grad: 'liso', z: 0.02 })], { x: nx, y: ny, z: 0.05 }),
      pilula(0.8, 0.34, COR_.mito, { redondo: 1, grad: 'v', forca: 0.5, x: mx + 0.1, y: my - 0.2, rot: 25 + 60 * k, z: 0.06 })];
  }).flat();
  const ptsC = hexRedondo(RC - 0.1);
  const celula = grupo('celula', [poligono(ptsC, COR_.centro, { grad: 'r', forca: 0.4, z: 0.01 }), tubos([[...ptsC, ptsC[0]]], 0.16, COR_.membrana, { op: 0.9, z: 0.03 })], { z: 0.1 });
  const graos = grupo('graos', [daPeca(pontos(46, semente + 20, COR_.graos, { w: 3.8, h: 3.8, rMin: 0.05, rMax: 0.15, op: 0.65, z: 0 }))], { z: 0.12 });
  const reticulo = tubos([[[-2.3, -0.9], [-1.7, -1.4], [-1.0, -0.9], [-0.4, -1.5], [0.2, -1.1]], [[-2.4, 1.3], [-1.8, 1.8], [-1.0, 1.4], [-0.5, 2.0], [0.4, 1.7]], [[0.9, 2.1], [1.5, 2.4], [2.1, 1.9]]], 0.1, COR_.reticulo, { op: 0.85, z: 0.13 });
  const golgi = tubos([[[1.1, 0.6], [1.8, 0.95], [2.5, 0.5]], [[1.0, 0.95], [1.8, 1.35], [2.6, 0.9]], [[1.2, 1.3], [1.8, 1.7], [2.4, 1.3]]], 0.16, COR_.golgi, { op: 0.95, z: 0.14 });
  // mitocôndrias: pílulas laranja com cristas, cada uma num grupo para girar em torno do centro
  const mitos = [[-2.0, -1.9, 20], [2.0, -2.0, -30], [-0.6, 2.5, 8], [2.4, 0.2, 70], [-2.5, 0.4, -55]].map(([x, y, rot], k) => {
    const m = grupo('mitocondria', [pilula(0.95, 0.4, COR_.mito, { redondo: 1, grad: 'v', forca: 0.5 }), tubos([[[-0.3, -0.05], [-0.15, 0.1], [0, -0.05], [0.15, 0.1], [0.3, -0.05]]], 0.05, COR_.cristas, { op: 0.9, z: 0.01 })], { x, y, z: 0.15 });
    m.userData.base = [x, y, rot, k];
    m.rotation.z = rad(rot);
    return m;
  });
  // núcleo (elipse com volume), nucléolo e cromatina
  const nucleo = grupo('nucleo', [elipse(1.28, 1.12, tons(COR_.nucleo.sombra), { grad: 'liso' }), elipse(1.2, 1.05, COR_.nucleo, { x: -0.06, y: 0.06, grad: 'r', forca: 0.5, z: 0.01 }), circulo(0.34, COR_.nucleolo, { x: 0.18, y: -0.1, grad: 'r', forca: 0.4, z: 0.02 }), daPeca(pontos(16, semente + 30, COR_.cromatina, { w: 1.7, h: 1.4, rMin: 0.05, rMax: 0.12, op: 0.8, z: 0.03 })), brilho(0.22, { x: -0.45, y: 0.4, rot: 30, z: 0.04, op: 0.7 })], { x: N0[0], y: N0[1], z: 0.2 });
  // ondas do plip e gotas
  const ondas = [0, 1].map(() => proprios(anel(0.9, 1.0, COR_.branco, { z: 0.25, op: 0.7, grad: 'liso' })));
  const micros = [0.30, 0.24, 0.34, 0.22, 0.28].map((rr, k) => { const g = gotaVolume('gotinha'); g.userData = { rr, a: rad(35 + 72 * k + (k % 2) * 12), dist: 1.55 + 0.25 * (k % 3) }; g.position.z = 0.3 + k * 0.01; return g; });
  const grande = gotaVolume('gota'); grande.position.z = 0.4;
  const faiscas = [[-0.45, 0.5, 0.5], [0.4, -0.2, 0.34]].map(([x, y, rr]) => estrela4(rr, COR_.faisca, { z: 0.5 }));
  filhos.push(...vizinhas, celula, graos, reticulo, golgi, ...mitos, nucleo, ...ondas, ...micros, grande, ...faiscas);
  const vidro = recortar(circulo(r, COR_.fundo, { grad: 'r', forca: 0.5 }), filhos);
  const aro = anel(r, R, COR_.aro, { grad: 'h', forca: 0.5, z: 0.7 });
  const filete = anel(r - 0.16, r, COR_.filete, { op: 0.6, z: 0.65, grad: 'liso' });
  const brilhoArco = arco(r + 0.08, R - 0.1, 105, 170, COR_.branco, { op: 0.75, z: 0.75 });
  const brilhoPonto = brilho(0.38, { x: -R * 0.62, y: R * 0.66, rot: 40, z: 0.8 });
  lente.add(sombra, vidro, aro, filete, brilhoArco, brilhoPonto);
  return { lente, mitos, nucleo, celula, graos, ondas, micros, grande, faiscas };
}

export function construirGotaFio({ modo = 'gota', base = true, palco = true, semente = 7 } = {}) {
  const raiz = grupo('gota-e-fio');
  let tintaG = null;
  const fundo = base ? figadoSaudavel(6, (Sf) => { tintaG = poligono(Sf, COR_.gordura, { grad: 'd', forca: 0.35 }); return [tintaG]; }) : null;
  if (fundo) marcarCamada(fundo, 'contexto');
  const fio = modo === 'fio' ? construirFio() : null;
  const L = modo === 'fio' ? null : construirLente(semente);
  const conjunto = ancora(CAIXA.cx, CAIXA.cy, [...(fundo ? [fundo] : []), ...(fio ? [fio.g] : []), ...(L ? [L.lente] : [])], 'figado-pivo');
  raiz.add(conjunto);
  if (palco) criarPalco(raiz, CAIXA.cx + 3, CAIXA.cy + 0.5);

  const norm = (t0) => ((t0 % PERIODO) + PERIODO) % PERIODO;
  const OND = modo === 'plip' ? [1.0, 7.0] : [6.1];
  const animar = (t0) => {
    const t = norm(t0);
    if (modo === 'fio') {
      const u = entre(t, 0.8, 2.6), cauda = entre(t, 9.0, 11.0);
      fio.mostrar(u, cauda);
      if (tintaG) poe(tintaG, 0);
    } else {
      const forma = modo === 'plip' ? 1 : entre(t, 0.8, 6.0, ease.linear) * (1 - entre(t, 9.0, 11.6, ease.linear)); // linear: cada estágio já tem a sua curva (surge, correm, cresce); com ease.inOut aqui o desfazer cruzava a janela das gotinhas em 0,15 s
      if (tintaG) poe(tintaG, 0.72 * forma);
      const p = entre(forma, 0.55, 1.0);
      // lente: flutua e respira
      L.lente.position.set(LENTE.x, LENTE.y + 0.12 * Math.sin((2 * Math.PI * t) / 6), 0.6);
      L.lente.rotation.z = rad(0.8 * Math.sin((2 * Math.PI * t) / 4)); // (a escala 1,2 vem de grupo(...esc))
      L.celula.scale.setScalar(1 + 0.025 * p);
      L.graos.rotation.z = rad(25 * Math.sin((2 * Math.PI * t) / 6)); // os grãos vão e voltam 25 graus (uma volta inteira por laço aparece como salto no medidor)
      L.mitos.forEach((m) => { const [x, y, rot, k] = m.userData.base; m.position.set(x + 0.12 * Math.sin((2 * Math.PI * t) / 6 + k), y + 0.1 * Math.cos((2 * Math.PI * t) / 4 + k), 0.15); m.rotation.z = rad(rot + 8 * Math.sin((2 * Math.PI * t) / 4 + k * 1.3)); });
      // núcleo: o empurrão e o achatamento dependem da gota
      L.nucleo.position.set(N0[0] - 0.75 * p, N0[1] + 0.6 * p, 0.2);
      L.nucleo.rotation.z = rad(-20 * p);
      const nb = 1 + 0.015 * Math.sin((2 * Math.PI * t) / 3);
      L.nucleo.scale.set(nb * (1 - 0.14 * p), nb * (1 + 0.1 * p), 1);
      // gotinhas: surgem escalonadas (0 a 35%) e correm até o centro entre 40 e 66%, onde são absorvidas
      const m = entre(forma, 0.4, 0.66);
      L.micros.forEach((g, k) => {
        const { rr, a, dist } = g.userData, surge = ease.voltaOut(lim((forma - k * 0.05) / 0.14)), x0 = D0[0] + Math.cos(a) * dist, y0 = D0[1] + Math.sin(a) * dist;
        const v = ease.inOut(m), s = rr * surge * (1 - ease.in(m));
        g.position.set(mix(x0, D0[0], v), mix(y0, D0[1], v), 0.3 + k * 0.01);
        g.scale.set(Math.max(s, 1e-4), Math.max(s, 1e-4), 1);
        g.visible = s > 0.01;
      });
      // gota grande: cresce com ease.out depois que a primeira gotinha chega e balança amortecida a cada plip
      const bp = entre(forma, 0.5, 1.0, ease.out), entra = entre(forma, 0.48, 0.56, ease.suave);
      let wob = 0; // a batida do plip entra em 0,15 s (nada pula num quadro)
      OND.forEach((to) => { const tau = ((t - to) % PERIODO + PERIODO) % PERIODO; wob += Math.exp(-2.5 * tau) * Math.sin(2 * Math.PI * 2.2 * tau + 0.9) * ease.suave(lim(tau / 0.15)); });
      const R0 = (0.25 + (RMAX - 0.25) * bp) * entra * (1 + 0.02 * Math.sin((2 * Math.PI * t) / 4) * p);
      L.grande.position.set(D0[0], D0[1], 0.4);
      L.grande.scale.set(Math.max(R0 * (1 - 0.07 * wob * p), 1e-4), Math.max(R0 * (1 + 0.10 * wob * p), 1e-4), 1);
      L.grande.visible = R0 > 0.02;
      // ondas do plip: dois anéis que crescem a partir da gota e somem
      L.ondas.forEach((o, i) => {
        let s = 0, op = 0;
        OND.forEach((to) => { const tau = ((t - to - 0.25 * i) % PERIODO + PERIODO) % PERIODO, u = tau / 2.0; if (u < 1) { s = 0.5 + 3.4 * ease.out(u); op = Math.max(op, 0.65 * Math.pow(1 - u, 1.5) * lim(tau / 0.08)); } });
        o.position.set(D0[0], D0[1], 0.25);
        o.scale.set(Math.max(s, 1e-4), Math.max(s, 1e-4), 1);
        poe(o, op);
      });
      // faíscas no brilho da gota formada
      L.faiscas.forEach((f, k) => {
        const e = entre(forma, 0.9, 1.0) * (0.55 + 0.45 * Math.sin((2 * Math.PI * t) / 3 + k * 2.1));
        f.position.set(D0[0] - 0.5 * R0 + k * 0.9 * R0, D0[1] + 0.55 * R0 - k * 0.8 * R0, 0.5);
        f.scale.set(Math.max(e, 1e-4), Math.max(e, 1e-4), 1);
        f.visible = e > 0.02;
      });
    }
    const r = 1 + 0.012 * Math.sin((2 * Math.PI * t) / 4);
    conjunto.scale.set(r, r, 1);
    conjunto.rotation.y = 0.1 * Math.sin((2 * Math.PI * t) / 6);
  };
  animar(0);
  return { raiz, animar };
}

export const GOTA_E_FIO = {
  descricao: 'Dois efeitos que nascem na superfície do fígado: a gota amarela e o fio de cicatriz. Variante gota: uma lente de vidro sobre o fígado mostra uma célula entre as vizinhas e uma gota amarela se forma nela (cinco gotinhas surgem, correm e se juntam numa só, que cresce, empurra o núcleo e faz plip com ondas), e a tinta amarela do fígado acompanha. Variante fio: um fio branco com ramos finos risca o fígado uma vez, com uma faísca na ponta, e se apaga. Variante plip: a gota já formada faz plip lento duas vezes. Sem texto: a legenda é da cena.',
  criar: construirGotaFio,
  variantes: [{ modo: 'gota' }, { modo: 'fio' }, { modo: 'plip' }],
  quadros: [1.8, 3.0, 4.6, 7.4, 8.4, 10.0],
  fundo: 'violeta',
  celula: [640, 440],
  enquadrar: [-15.8, -1.0, 15.8, 20.5],
};
