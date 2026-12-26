// CORTE DO FÍGADO E CONTORNO QUE CRESCE (N2 do plano de câmera do vídeo "gordura no fígado", planos p02 e p03): "quem doa um pedaço do fígado vê ele crescer de volta".
// O fígado inteiro é cortado em dois por um corte limpo: o PEDAÇO (a parte da direita, 39% da área do desenho) se solta, sobe da superfície e sai para a direita; o RESTO
// fica com a face do corte à mostra e o contorno tracejado do que saiu fica no lugar (os traços marcham); depois o contorno se enche, em time-lapse, ATÉ 80% DA ÁREA DO
// DESENHO INTEIRO (não até 100%: o resto do buraco continua tracejado). 1 unidade = 1 cm. Sem texto e sem números (CONTRATO.md, regra 2): "6 SEMANAS" e "~80% DO TAMANHO"
// são da legenda da cena, e o calendário que vira é o `corpo/calendario-que-vira`.
//
// O desenho é o do `figado-estados` no estado saudável (mesma receita de camadas, `figadoSaudavel`, o contorno da Gray 1224), cortado por uma linha quase reta de (-1,7; 17,3)
// a (-3,2; 4,7), em cima da fenda do ligamento falciforme. As camadas do fígado inteiro são recortadas de novo por cada silhueta (resto, pedaço e região que cresce): as
// duas metades se encaixam sem emenda de luz e o quadro em t = 0 é o fígado saudável inteiro. `CORTE` exporta as medidas (parte que sai, fração que cresce, centro do corte).
//
// CAMADAS (de baixo para cima): palco (fundo e ambiente, como no fígado em estados; `palco: false` tira), região que cresce (z -0,12: tecido novo com o relevo do fígado, brilho
//   pêssego atrás e fio de luz no gume), RESTO do fígado (z 0, com a face do corte: faixa de salmão claro em duas tonalidades, lóbulos, três vasos cortados e fio de luz no gume),
//   sombra do pedaço, PEDAÇO (z 0,08; sobe até 0,88 ao sair, com a mesma face do corte do outro lado), contorno tracejado (z 0,2: uns 50 traços brancos que marcham), faíscas no
//   gume do tecido novo (7 estrelinhas) e o MEDIDOR DE ÁREA (camada `contexto`, `medidorLigado: false` tira): uma barra com a largura do fígado (= 100% da área do desenho) cujo
//   enchimento é o que resta do fígado, a parte nova entra em pêssego e a marca branca é o 80%. Não é texto nem número: o "80%" da legenda é da cena, a barra mostra de onde ele vem.
//   PIVÔS: o conjunto respira em torno do centro do fígado; o pedaço gira em torno do próprio centro; a região que cresce vive num quadro (T(C) R(b) S R(-b) T(-C)) que escala
//   SÓ na direção perpendicular ao corte, presa à linha do corte, com o relevo junto (o crescente de sombra da borda encolhe com ele).
//   MOVIMENTO (tudo função pura de t, laços fechados em 12 s; os períodos 4 s, 6 s e 1,5 s dividem 12):
//   corte: inteiro com o tracejado (0-1,2 s), o pedaço sobe, gira 7 graus e vai 6,5 cm para a direita (1,2-3,2 s, ease.inOut), fica no ar e balança (3,2-8,2 s), volta e encaixa
//     (8,2-10,2 s); a face do corte acende junto com o descolar e apaga quando encaixa; os traços da linha do corte somem quando o pedaço descola;
//   cresce: o pedaço não está (já saiu); a região abre de 0 a 49% da largura do pedaço em 6 s (ease.out: a velocidade de time-lapse cai no fim, "freia"), segura e se fecha
//     (9,4-11,2 s) para o laço fechar; o brilho e as faíscas acompanham a velocidade de crescimento; a face do corte do resto some assim que o tecido novo a cobre;
//   ciclo: a história inteira em 12 s (inteiro, o pedaço sai e segue para fora do quadro, o contorno se enche até 80%, segura, e volta tudo de trás para a frente a partir de 9,6 s).
// FIEL / ESTILIZADO: fiel ao roteiro (a doação tira um pedaço, o corte é limpo, o fígado cresce de volta e chega perto, não a 100%); o corte pela fenda falciforme é desenho (na
//   doação real o plano do corte depende do enxerto); 39% e 80% são ÁREAS DO DESENHO DE FRENTE, não volumes (o 80% que a legenda diz é o da fonte do roteiro); o crescimento
//   por revelação da região vizinha ao corte é desenho para explicar, o fígado real cresce em todo o resto; a face do corte é desenho (sem referência de peça operada).
// MEDIDO (folha 672x420, `folha.mjs --medir 1`): 0 erros, 0 células vazias, 0 cortadas; `indice.mjs` 0 erros e 0 avisos; camadas: nenhum solto sem dono; laço: quadro em
//   t = 0 e em t = 12 IGUAIS pixel a pixel nas 3 variantes. `medir_movimento.mjs` acusa SALTO nos traços do contorno em t = 12,00 s (e uma volta de 2 pi na rotação quando a tangente
//   passa por +-pi): é só o laço dos traços voltando (8 passos inteiros, o quadro é idêntico), não um salto visível. DETALHE: 190 regiões e 53 cores na mediana das 15 células (nos
//   pisos de 170 e 50; alvo 208 e 66); encaixe `ok` nos 4 fundos e nos 4 humores. A primeira folha media 110 regiões e 27 cores: o palco, a face do corte mais larga e o medidor de área
//   subiram o número (o medidor, camada `contexto`, deu +40 regiões sozinho).
// LACUNAS: o tecido novo é o pedaço comprimido contra o corte (desenho para explicar, o fígado real cresce em todo o resto) e a face do corte não tem referência de peça operada; a
//   fração 39% e o 80% são áreas do desenho de frente; o medidor de área não estava no plano de câmera (é opcional: `medidorLigado: false`, e a cena pode deixar só o assunto); o
//   tracejado de 0,34 cm de espessura é grosso de propósito (traços finos não contam como região e somem em 9:16); a peça não foi vista composta com o calendário nem com a legenda.
import { naPaleta, tons } from '../kit/cor.js';
import { daPeca, marcarCamada } from '../kit/camadas.js';
import { aleatorio } from '../kit/aleatorio.js';
import { ease, lim, entre } from '../kit/anim.js';
import { retangulo, circulo, rad } from '../kit/forma.js';
import { recortar, estrela4 } from '../kit/detalhe.js';
import { P, vol, tubo, tubos, sulcos, ancora, dentro, amostrar, inflar, caixaDe, poligono, pontos, grupo } from './corpo_base.js';
import { DIGESTIVO_FORMAS as F } from './corpo_digestivo_formas.js';

const PERIODO = 12;
const SEMENTE = 6;
const DX = 6.5, DY = 1.0, GIRO = -7, ALTURA = 0.8; // quanto o pedaço anda, sobe e gira ao sair
const SAIDA = 17; // no modo ciclo ele segue mais 17 cm para a direita e sai do quadro
const FINAL = 0.80; // fração da área do desenho inteiro que o contorno enche
const MARGEM = 1.4; // a máscara da região que cresce passa 1,4 cm para dentro do resto (escondida atrás dele)
const COR_ = {
  face: tons(naPaleta('#F2A58A')), faceSombra: tons(naPaleta('#7A3420')), faceLuz: tons(naPaleta('#FFFFFF')), vasos: [naPaleta('#FFE9C7'), naPaleta('#B01E2B'), naPaleta('#3F7BFF')],
  traco: tons(naPaleta('#FFFFFF')), sombra: tons(naPaleta('#14122E')), novo: tons(naPaleta('#FFD9B0')), faisca: tons(naPaleta('#FFF3C4')), lumen: tons(naPaleta('#2A1A6B')), lobulos: [naPaleta('#FFC8B0'), naPaleta('#D9765E'), naPaleta('#B8574A')], faceMeio: tons(naPaleta('#D9765E')), calha: tons(naPaleta('#3A3380')), marca: tons(naPaleta('#FFFFFF')),
};
const proprios = (obj) => { obj.traverse((o) => { if (o.material) o.material = o.material.clone(); }); return obj; }; // clone antes de animar opacidade (ver corpo_celulas.js)
const poe = (obj, op) => { obj.traverse((o) => { if (o.material) { if (o.userData.op0 === undefined) o.userData.op0 = o.material.opacity; o.material.transparent = true; o.material.opacity = o.userData.op0 * op; o.visible = op > 0.003; } }); };
const area = (p) => { let a = 0; for (let i = 0; i < p.length; i++) { const [x0, y0] = p[i], [x1, y1] = p[(i + 1) % p.length]; a += x0 * y1 - x1 * y0; } return Math.abs(a) / 2; };

// O fígado saudável inteiro, com a MESMA receita do estado saudável de `figado-estados` (corpo_figado.js): volume em 3 tons, falciforme, luz quente e sombra roxa, mosqueado, relevo, veias.
export function figadoSaudavel(semente = SEMENTE, extra = null) { // extra(S, b): camadas a mais (lista), logo depois da falciforme
  return vol(F.figado, P.figado, {
    z: 0, semente: semente + 4, veias: 6, passo: 0.035, forca: 0.85, espec: [[-8.5, 13.0, 1.3, 12], [-12.0, 8.5, 0.5, 12]],
    filhos: (S, b) => {
      const L = [sulcos([[[0.9, 16.0], [0.2, 13.0], [-0.9, 9.8], [-2.2, 6.8], [-3.4, 3.9]]], P.figado, { larg: 0.45, lab: 0.55, nome: 'falciforme' })];
      L.push(poligono(S, tons(naPaleta('#FF9A5A')), { grad: 'd', forca: 0.95, op: 0.28 }), poligono(S, tons(naPaleta('#7A3CC8')), { grad: 'r', forca: 0.9, op: 0.16 }));
      L.push(pontos(1100, semente + 9, [tons(naPaleta('#E07A55')).base, tons(naPaleta('#8E3428')).base, tons(naPaleta('#FFB38A')).base, tons(naPaleta('#6A2A4A')).base], { w: b.w * 0.97, h: b.h * 0.92, x: b.cx, y: b.cy, rMin: 0.05, rMax: 0.2, op: 0.2 }));
      const FISS = [[[-7.5, 14.0], [-8.2, 11.0], [-9.4, 8.0], [-10.2, 5.5]], [[5.0, 12.4], [3.8, 10.2], [2.4, 8.0]]].map((r) => r.filter(([x, y]) => dentro(S, x, y))).filter((r) => r.length >= 3);
      L.push(grupo('relevo', [sulcos(FISS, P.figado, { larg: 0.3, lab: 0.4, nome: 'fissuras' }), tubos([[...inflar(S, -0.4), inflar(S, -0.4)[0]]], 0.2, tons(naPaleta('#FFC9A8')), { op: 0.3 })]));
      const RAMOS = [[[-1.0, 14.4], [-4.0, 12.6], [-7.5, 10.2], [-11.0, 7.2], [-12.8, 5.2]], [[-1.0, 14.4], [-2.4, 11.2], [-4.4, 8.2], [-6.4, 5.4], [-7.4, 3.6]], [[-1.0, 14.4], [2.0, 13.2], [5.6, 11.8], [9.2, 10.8], [12.0, 11.4]]];
      L.push(grupo('veias-hepaticas', RAMOS.map((r) => {
        const dp = []; for (const q of r) { if (!dentro(S, q[0], q[1])) break; dp.push(q); }
        if (dp.length < 3) return grupo('vazio');
        const cm = amostrar(dp, 7, false), ws = cm.map((_, i) => 0.62 * (1 - 0.8 * (i / (cm.length - 1))));
        return tubo(cm, ws, P.veia, { z: 0, op: 0.9, n: 4 });
      })));
      if (extra) L.splice(1, 0, ...extra(S, b)); // logo depois da falciforme, como as tintas de estado do fígado em estados: por baixo da luz, do mosqueado, do relevo e das veias
      L.forEach((f, i) => { f.position.z += i * 0.006; });
      return L;
    },
  });
}

// Recorta as camadas de um fígado inteiro (vol: o 1º filho é a base) por OUTRA silhueta: tira o stencil do pai e o refaz com a base nova.
function recortarComo(inteiro, base, extra = []) {
  const filhos = inteiro.children.slice(1);
  filhos.forEach((f) => f.traverse((o) => { if (o.material) o.material.stencilWrite = false; }));
  return recortar(base, [...filhos, ...extra]);
}

// ---- geometria do corte (calculada uma vez: só números do contorno amostrado) ----
const S = amostrar(F.figado, 8, true);
const perto = (x, y) => S.reduce((m, [sx, sy], i) => { const d = Math.hypot(sx - x, sy - y); return d < m[1] ? [i, d] : m; }, [0, 1e9])[0];
const iT = perto(-1.7, 17.3), iB = perto(-3.4, 4.6);
const T = S[iT], B = S[iB];
const dl = Math.hypot(T[0] - B[0], T[1] - B[1]), dir = [(T[0] - B[0]) / dl, (T[1] - B[1]) / dl], nor = [dir[1], -dir[0]]; // dir: ao longo do corte, para cima; nor: para o lado do pedaço
const OFF = [0, 0.18, -0.12, 0.2, -0.1, 0]; // desvio lateral (cm) dos pontos de controle: o corte é quase reto ("limpo")
const corte = amostrar(OFF.map((o, k) => { const u = k / (OFF.length - 1); return [B[0] + (T[0] - B[0]) * u + nor[0] * o, B[1] + (T[1] - B[1]) * u + nor[1] * o]; }), 6, false);
const arco = S.slice(iB, iT + 1); // contorno externo do pedaço (de baixo para cima)
const interior = corte.slice(1, -1);
const POLI_PEDACO = [...arco, ...interior.map(([x, y]) => [x - nor[0] * 0.06, y - nor[1] * 0.06]).reverse()]; // passa 0,6 mm para dentro do resto: sem fresta entre as metades
const POLI_RESTO = [...S.slice(iT), ...S.slice(0, iB + 1), ...interior];
const POLI_PEDACO_EXATO = [...arco, ...interior.slice().reverse()];
const PARTE = area(POLI_PEDACO_EXATO) / area(S); // fração da área do desenho que sai
const FRACAO_CRESCE = (FINAL - (1 - PARTE)) / PARTE; // fração da largura do pedaço que o contorno enche para o desenho chegar a 80% da área
export const CORTE = { dx: DX, dy: DY, parte: PARTE, final: FINAL, cresce: FRACAO_CRESCE, centro: [(T[0] + B[0]) / 2, (T[1] + B[1]) / 2] };
const C = CORTE.centro, BETA = Math.atan2(-dir[0], dir[1]); // quadro local do corte: x' = perpendicular (para o pedaço), y' = ao longo (para cima)
const local = ([x, y]) => [(x - C[0]) * nor[0] + (y - C[1]) * nor[1], (x - C[0]) * dir[0] + (y - C[1]) * dir[1]];
const TL = local(T), BL = local(B);
const centroDe = (p) => { let x = 0, y = 0; p.forEach(([a, b]) => { x += a; y += b; }); return [x / p.length, y / p.length]; };
const CP = centroDe(POLI_PEDACO_EXATO);

// face do corte: faixa de salmão claro com vasos cortados e fio de luz no gume, no quadro local do corte. lado -1 = no resto, +1 = no pedaço.
function faceDoCorte(lado, semente) {
  const w = 1.5, comp = (TL[1] - BL[1]) + 2.0, yc = (TL[1] + BL[1]) / 2, x0 = lado < 0 ? -w : -0.4;
  const g = grupo('face-do-corte', [
    retangulo(w + 0.4, comp, COR_.face, { x: x0 + (w + 0.4) / 2, y: yc, grad: lado < 0 ? 'hr' : 'h', forca: 0.55 }),
    retangulo(0.2, comp, COR_.faceSombra, { x: lado * w, y: yc, op: 0.35, z: 0.01 }),
    retangulo(w * 0.5, comp, COR_.faceMeio, { x: lado * w * 0.62, y: yc, op: 0.5, z: 0.012 }), // faixa de meio-tom: a face do corte tem duas faixas de tom, a de fora mais clara
    retangulo(0.1, comp, COR_.faceLuz, { x: lado * 0.1, y: yc, op: 0.55, z: 0.02 }),
    daPeca(pontos(15, semente, COR_.vasos, { w: w * 0.7, h: comp - 2.2, x: lado * w * 0.5, y: yc, rMin: 0.07, rMax: 0.17, op: 0.9, z: 0.03 })),
    daPeca(pontos(46, semente + 5, COR_.lobulos, { w: w * 0.85, h: comp - 2.0, x: lado * w * 0.5, y: yc, rMin: 0.06, rMax: 0.14, op: 0.8, z: 0.025 })), // lóbulos da superfície do corte, em três tons de salmão
    ...[-4.2, 0.4, 4.6].flatMap((dy, k) => [circulo(0.4 - 0.04 * k, P.veia, { x: lado * 0.62, y: yc + dy, grad: 'r', forca: 0.5, z: 0.04 }), circulo(0.17, COR_.lumen, { x: lado * 0.62, y: yc + dy, grad: 'liso', z: 0.05 })]), // três vasos grandes cortados: anel azul e luz escura
  ], { x: C[0], y: C[1], z: 0.1 }); // z 0,1: acima das camadas do fígado (sobem até 0,05), senão a face fica por baixo
  g.rotation.z = BETA;
  return g;
}

// Palco que vem com a peça (camadas fundo e ambiente, como no fígado em estados): disco e aro de luz, bokeh e estrelas; a cena leva só o assunto com soCamadas(peca, ['assunto']).
export function criarPalco(raiz, cx, cy) {
  const disco = circulo(24, tons(naPaleta('#5B3FD6')), { grad: 'r', forca: 0.9, op: 0.5, z: -6, x: cx, y: cy }), aro = circulo(30, tons(naPaleta('#7C5CFF')), { grad: 'r', forca: 0.7, op: 0.22, z: -6.2, x: cx, y: cy });
  marcarCamada(disco, 'fundo'); marcarCamada(aro, 'fundo');
  const bokeh = pontos(46, SEMENTE + 70, [tons(naPaleta('#9C8CFF')).base, tons(naPaleta('#6FB6FF')).base, tons(naPaleta('#FF9EDB')).base, tons(naPaleta('#FFD18A')).base, tons(naPaleta('#7DE3D0')).base], { w: 48, h: 30, x: cx, y: cy, rMin: 0.3, rMax: 1.6, op: 0.2, z: -5 });
  marcarCamada(bokeh, 'ambiente');
  const R2 = aleatorio(SEMENTE + 80);
  for (let k = 0; k < 8; k++) { const e = estrela4(R2.faixa(0.5, 1.1), tons(naPaleta('#C9B8FF')), { x: cx + R2.faixa(-21, 21), y: cy + R2.faixa(-11, 12), z: -5.5, op: 0.5 }); marcarCamada(e, 'ambiente'); raiz.add(e); }
  raiz.add(disco, aro, bokeh);
}

export function construirCorte({ modo = 'ciclo', palco = true, medidorLigado = true } = {}) {
  const raiz = grupo('corte-do-figado');
  // ---- resto, pedaço e região que cresce: o mesmo fígado inteiro recortado por três silhuetas ----
  const baseDe = (poli) => poligono(poli, tons(P.figado.sombra), { grad: 'liso' });
  const faceResto = faceDoCorte(-1, 31), facePedaco = faceDoCorte(1, 37); // recortar() clona os materiais dos filhos: dá para animar a opacidade
  const resto = recortarComo(figadoSaudavel(), baseDe(POLI_RESTO), [faceResto]);
  const pedaco = recortarComo(figadoSaudavel(), baseDe(POLI_PEDACO), [facePedaco]);
  pedaco.position.z = 0.08;
  // região que cresce: máscara, camadas do fígado, brilho e gume vivem num quadro que escala SÓ na direção perpendicular ao corte, preso à linha do corte
  // (T(C) R(beta) S R(-beta) T(-C)): o tecido novo é o pedaço comprimido contra o corte, com o relevo junto (o crescente de sombra da borda encolhe com ele)
  const maskMundo = [B, ...arco.slice(1, -1), T, [T[0] - nor[0] * MARGEM, T[1] - nor[1] * MARGEM], [B[0] - nor[0] * MARGEM, B[1] - nor[1] * MARGEM]];
  const cresce = recortarComo(figadoSaudavel(), poligono(maskMundo, tons(P.figado.sombra), { grad: 'liso' }));
  const frente = [B, ...arco.slice(1, -1), T]; // só o gume de fora (sem a margem escondida atrás do resto)
  const luzNova = proprios(poligono(inflar(frente, 0.45), COR_.novo, { grad: 'liso', op: 0.55, z: -0.02 })); // brilho de tecido novo, atrás
  const bordaNova = proprios(tubos([inflar(frente, -0.14)], 0.17, COR_.novo, { op: 0.9, z: 0.08 })); // fio de luz no gume do tecido novo (o gume que o recorte da máscara não tem)
  const deslocado = grupo('deslocado', [luzNova, cresce, bordaNova], { x: -C[0], y: -C[1] });
  const desfaz = grupo('desfaz-giro', [deslocado]);
  desfaz.rotation.z = -BETA;
  const escalaCorte = grupo('escala-do-corte', [desfaz]);
  const regiao = grupo('regiao-que-cresce', [escalaCorte], { x: C[0], y: C[1], z: -0.12 });
  regiao.rotation.z = BETA;
  // sombra do pedaço (só aparece quando ele sobe)
  const sombraPedaco = proprios(poligono(POLI_PEDACO, COR_.sombra, { grad: 'liso', op: 0.3, x: 0.35, y: -0.6, z: -0.05 }));
  const pivPedaco = ancora(CP[0], CP[1], [sombraPedaco, pedaco], 'pedaco');
  // ---- contorno tracejado do pedaço (marcham em volta do buraco) ----
  const caminho = [...arco, ...interior.slice().reverse()];
  const acum = [0];
  for (let i = 1; i <= caminho.length; i++) { const a = caminho[i - 1], c = caminho[i % caminho.length]; acum.push(acum[i - 1] + Math.hypot(c[0] - a[0], c[1] - a[1])); }
  const LC = acum[caminho.length], N = Math.round(LC / 1.9), PASSO = LC / N, LA = acum[arco.length - 1]; // LA: onde o contorno externo acaba e a linha do corte começa
  const sobre = (s) => {
    s = ((s % LC) + LC) % LC;
    let i = 1; while (acum[i] < s) i++;
    const a = caminho[i - 1], c = caminho[i % caminho.length], u = (s - acum[i - 1]) / (acum[i] - acum[i - 1] || 1);
    return [a[0] + (c[0] - a[0]) * u, a[1] + (c[1] - a[1]) * u];
  };
  const tracos = Array.from({ length: N }, () => retangulo(PASSO * 0.62, 0.34, COR_.traco, { raio: 0.17, op: 0.95, z: 0.2 }));
  // faíscas na frente do crescimento: sete estrelinhas no gume do tecido novo (posição no quadro local do corte, escalando com a máscara)
  const FRAC = [0.16, 0.28, 0.4, 0.5, 0.62, 0.74, 0.86];
  const gumes = FRAC.map((u) => local(arco[Math.round(u * (arco.length - 1))]));
  const faiscas = gumes.map((_, k) => estrela4(0.7 + 0.15 * (k % 3), COR_.faisca, { z: 0.3 }));
  const quadroFaiscas = grupo('quadro-das-faiscas', faiscas, { x: C[0], y: C[1] });
  quadroFaiscas.rotation.z = BETA;
  // medidor de área: barra com a largura do fígado (= 100% da área do desenho); o enchimento é o que resta do fígado, a parte nova entra em pêssego e a marca branca é o 80%.
  // Não é texto nem número: o "80%" da legenda é da cena; a barra mostra de onde ele vem. Camada contexto: a cena pode ficar só com o assunto.
  const MED_W = 28, MED_H = 1.1, MED_Y = -0.7, MED_X = caixaDe(S).cx;
  const enchBase = retangulo(MED_W, MED_H, P.figado, { ancora: [0, 0.5], x: -MED_W / 2, grad: 'v', forca: 0.5 });
  const enchNovo = retangulo(MED_W, MED_H, COR_.novo, { ancora: [0, 0.5], x: -MED_W / 2, grad: 'v', forca: 0.4, z: 0.02 });
  const calhaMed = recortar(retangulo(MED_W, MED_H, COR_.calha, { raio: MED_H / 2, grad: 'v', forca: 0.4 }), [enchBase, enchNovo, retangulo(MED_W * 0.96, 0.18, COR_.marca, { y: MED_H * 0.22, raio: 0.09, op: 0.22, z: 0.05 })]);
  const marcas80 = [0.2, 0.4, 0.6].map((u) => retangulo(0.14, MED_H * 1.3, COR_.marca, { x: -MED_W / 2 + u * MED_W, op: 0.5, z: 0.08 }));
  const marca80 = retangulo(0.3, MED_H * 1.9, COR_.marca, { x: -MED_W / 2 + FINAL * MED_W, raio: 0.1, z: 0.09 });
  const medidor = grupo('medidor-de-area', [calhaMed, ...marcas80, marca80], { x: MED_X, y: MED_Y });
  marcarCamada(medidor, 'contexto');
  if (medidorLigado) raiz.add(medidor);
  // palco que veio com a peça (camadas fundo e ambiente, como no fígado em estados): a cena leva só o assunto com soCamadas(peca, ['assunto'])
  const caixa = caixaDe(S);
  const conjunto = ancora(caixa.cx, caixa.cy, [regiao, resto, pivPedaco, quadroFaiscas, ...tracos], 'figado-pivo');
  raiz.add(conjunto);
  if (palco) criarPalco(raiz, caixa.cx + 3, caixa.cy + 0.5);

  // ---- linha do tempo por modo: sep (0 encaixado, 1 fora), ex (0 a 1: segue para fora do quadro), f (fração da largura do pedaço que o contorno enche) e ver (o pedaço está em cena) ----
  const norm = (t0) => ((t0 % PERIODO) + PERIODO) % PERIODO;
  const LINHA = {
    corte: (t) => ({ sep: entre(t, 1.2, 3.2) * (1 - entre(t, 8.2, 10.2)), ex: 0, f: 0, ver: true }),
    cresce: (t) => ({ sep: 1, ex: 0, f: FRACAO_CRESCE * entre(t, 1.0, 7.0, ease.out) * (1 - entre(t, 9.4, 11.2)), ver: false }),
    ciclo: (t) => ({
      sep: entre(t, 1.0, 2.6) * (1 - entre(t, 10.0, 11.6)),
      ex: entre(t, 3.0, 4.6, ease.in) * (1 - entre(t, 9.6, 10.6, ease.out)),
      f: FRACAO_CRESCE * entre(t, 3.8, 9.0, ease.out) * (1 - entre(t, 9.6, 10.8)),
      ver: true,
    }),
  }[modo];
  const animar = (t0) => {
    const t = norm(t0), { sep, ex, f, ver } = LINHA(t);
    // pedaço: sobe, gira e anda; balança no ar enquanto fica fora; no ciclo ele segue para fora do quadro
    const bob = 0.15 * Math.sin((2 * Math.PI * t) / 4) * sep * (1 - ex);
    pivPedaco.position.set(CP[0] + DX * sep + SAIDA * ex, CP[1] + DY * sep + bob + 1.5 * ex, ALTURA * sep);
    pivPedaco.rotation.z = rad(GIRO * sep - 5 * ex);
    const e = 1 + 0.03 * sep - 0.08 * ex;
    pivPedaco.scale.set(e, e, 1);
    pivPedaco.visible = ver && ex < 0.999;
    poe(sombraPedaco, sep * (1 - ex)); // a sombra (op 0,3) só aparece quando o pedaço sobe
    // face do corte: acende ao descolar; no resto apaga quando o tecido novo cobre
    const aberta = ease.suave(lim(sep / 0.12));
    poe(facePedaco, aberta);
    poe(faceResto, aberta * (1 - ease.suave(lim(f / (0.15 * FRACAO_CRESCE))))); // a face do corte some quando o tecido novo a cobre
    // região que cresce: tudo escala só na direção perpendicular ao corte
    const fe = Math.max(f, 1e-4), g = f / FRACAO_CRESCE;
    escalaCorte.scale.x = fe;
    regiao.visible = f > 0.002;
    poe(luzNova, lim(f / 0.03) * 0.9 * Math.pow(1 - g, 1.2) * (g > 0.995 ? 0 : 1));
    poe(bordaNova, lim(f / 0.02));
    // faíscas no gume: piscam a cada 1,5 s e apagam quando o crescimento freia
    const viva = lim(f / 0.03) * Math.pow(Math.max(0, 1 - g), 0.8);
    faiscas.forEach((st, k) => {
      const pisca = 0.55 + 0.45 * Math.sin((2 * Math.PI * t) / 1.5 + k * 1.7), k0 = viva * pisca;
      st.position.set(gumes[k][0] * f, gumes[k][1], 0.3);
      st.scale.set(k0, k0, 1);
      st.visible = k0 > 0.02;
    });
    // medidor: o que resta do fígado (1 - parte que saiu) e, em pêssego logo depois, o que cresceu
    const resta = 1 - PARTE * sep, nova = PARTE * f;
    enchBase.scale.x = Math.max(resta, 1e-4);
    enchNovo.position.x = -MED_W / 2 + resta * MED_W;
    enchNovo.scale.x = Math.max(nova, 1e-4);
    enchNovo.visible = nova > 0.002;
    // contorno tracejado: marcha (8 passos em 12 s)
    const off = (t / PERIODO) * 8 * PASSO;
    const corteViva = 1 - ease.suave(lim(sep / 0.05)); // a linha do corte tracejada some quando o pedaço descola (a face do corte aparece no lugar)
    tracos.forEach((d, i) => {
      const sp = i * PASSO + off, ds = ((sp % LC) + LC) % LC, p1 = sobre(sp - 0.3), p2 = sobre(sp + 0.3);
      const noCorte = ease.suave(lim((ds - LA) / 0.5)) * ease.suave(lim((LC - ds) / 0.5)), k = 1 - noCorte * (1 - corteViva);
      d.position.set((p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2, 0.2);
      d.rotation.z = Math.atan2(p2[1] - p1[1], p2[0] - p1[0]);
      d.scale.set(k, k, 1);
      d.visible = k > 0.02;
    });
    // o conjunto respira (4 s) e balança em y (6 s)
    const r = 1 + 0.012 * Math.sin((2 * Math.PI * t) / 4);
    conjunto.scale.set(r, r, 1);
    conjunto.rotation.y = 0.1 * Math.sin((2 * Math.PI * t) / 6);
  };
  animar(0);
  return { raiz, animar };
}

export const CORTE_DO_FIGADO = {
  descricao: 'Corte limpo do fígado e o contorno que cresce, para "quem doa um pedaço do fígado vê ele crescer de volta": o fígado saudável inteiro, com o pedaço da direita (40% da área do desenho) marcado por um contorno tracejado que marcha; o pedaço sobe, gira e sai para a direita deixando a face do corte (salmão claro, vasos cortados) e o contorno do que saiu; depois o contorno se enche a partir da face do corte, em time-lapse, até 80% da área do desenho inteiro e para (o resto do buraco segue tracejado). Variantes: corte (o pedaço sai e volta), cresce (o pedaço já saiu e o contorno se enche) e ciclo (a história inteira em 12 s). Sem texto: "6 SEMANAS" e "~80% DO TAMANHO" são da legenda da cena.',
  criar: construirCorte,
  variantes: [{ modo: 'corte' }, { modo: 'cresce' }, { modo: 'ciclo' }],
  quadros: [0.6, 2.1, 3.4, 6.0, 8.5],
  fundo: 'violeta',
  celula: [672, 420],
  enquadrar: [-15.8, -2.6, 21.8, 21.2],
};
