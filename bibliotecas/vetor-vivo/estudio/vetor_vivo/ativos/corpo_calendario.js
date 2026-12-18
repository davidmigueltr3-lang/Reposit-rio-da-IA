// CALENDÁRIO QUE VIRA (N10 do plano de câmera do vídeo "gordura no fígado", planos p03 e p25): calendário de parede de folhas que se viram por cima da espiral:
// semanas ("6 SEMANAS", o fígado doado que cresce de volta) e anos ("mais de 20 anos", a cicatriz que leva tempo). 1 unidade = 1 cm do desenho (quadro de 13 x 17; a cena
// escala pela largura). Sem texto e sem números (CONTRATO.md, regra 2): as folhas são só cores, barras e pontinhos; "6 SEMANAS" e "20 ANOS" são da legenda da cena.
//
// CAMADAS (de baixo para cima): sombra, quadro em 3 tons com a faixa do alto e o furo do prego, as folhas empilhadas (7, a de cima na frente; cada uma com FRENTE e VERSO), e a
//   espiral de oito argolas por cima. A frente da folha de semana tem 7 linhas (selo colorido do dia, barra, quadradinho, alguns com visto); a de ano tem 12 quadrinhos de
//   mês (faixa colorida e grade de 7 x 5 pontinhos, os fins de semana em coral). PIVÔS: o quadro balança em torno do prego; cada folha vira em torno da linha da espiral.
// MOVIMENTO (tudo função pura de t, laços fechados em 12 s; o balanço de 6 s divide 12): o quadro balança 0,6 grau em 6 s; cada folha vira por cima: a frente encolhe até a linha da
//   espiral com ease.inOut (cos de meia volta), o verso aparece acima dela, termina de virar e some em 0,35 s; semanas: seis folhas, uma a cada 1,1 s, 0,5 s cada; anos: seis
//   folhas, uma a cada 1,4 s, 0,7 s cada (mais devagar, o "devagar" do roteiro); depois de segurar, as folhas voltam de baixo para cima entre 9,9 e 11,6 s (ease.out), para o
//   laço fechar. parado: só o balanço e uma tremida de 0,004 na folha de cima.
// FIEL / ESTILIZADO: fiel só ao que o roteiro diz (semanas viram, depois anos); a contagem de folhas (6) é do desenho: o número de folhas NÃO é o número de semanas nem de anos
//   da legenda, que vêm do roteiro e da fonte (80% do tamanho em 6 semanas: página de hospital, sem estudo; "mais de 20 anos": Lancet GH 2024).
// MEDIDO (folha 520x640, `folha.mjs --medir 1`): 0 erros, 0 células vazias, 0 cortadas; `indice.mjs` 0 erros e 0 avisos; camadas: nenhum solto sem dono; `medir_movimento.mjs`:
//   nenhum salto visível nas 3 variantes; laço: quadro em t = 0 e em t = 12 IGUAIS pixel a pixel nas 3 variantes. DETALHE: 185 regiões (acima do piso de 170) e 46 cores (ABAIXO do
//   piso de 50: LACUNA declarada); ENCAIXE: `ok` nos fundos noite e violeta e em todos os humores, `fraco` nos fundos dia e claro (quadro claro). LACUNAS: o verso da folha que vira sobe até 12,8 acima da espiral (fora do quadro da folha); só a paleta violeta; a peça escalada na cena não foi
//   vista fora da folha.
import { naPaleta, tons } from '../kit/cor.js';
import { daPeca } from '../kit/camadas.js';
import { ease, lim, entre } from '../kit/anim.js';
import { retangulo, circulo, anel, poligono, poligonos, grupo, rad } from '../kit/forma.js';
import { volume, sombraDeChao } from '../kit/detalhe.js';
import { ancora, semCaixa } from './corpo_base.js';
import { arredondar } from './corpo_balanca.js';

const PERIODO = 12;
const K = 7; // folhas empilhadas
const W = 13, H = 17, Y_BIND = 5.6, SW = 11.4, SH = 12.8, Y_PREGO = 8.0;
export const CALENDARIO = { largura: W, altura: H };
const COR_ = {
  quadro: tons(naPaleta('#E9E2FF')), faixa: tons(naPaleta('#FF8672')), folha: tons(naPaleta('#FFF8EC')), verso: tons(naPaleta('#E8DDCB')), barra: tons(naPaleta('#C9BDF0')), furo: tons(naPaleta('#2B2560')),
  argola: tons(naPaleta('#9C8CFF')), miolo: tons(naPaleta('#14122E')), mes: tons(naPaleta('#F1EAFB')), ponto: tons(naPaleta('#5A4FB0')), fim: tons(naPaleta('#FF7A66')), visto: tons(naPaleta('#2FBF8F')),
  sombra: tons(naPaleta('#14122E')),
  dias: [tons(naPaleta('#FF8672')), tons(naPaleta('#FFC83D')), tons(naPaleta('#5EE6C8')), tons(naPaleta('#7C9CFF')), tons(naPaleta('#C98AFF')), tons(naPaleta('#FF7AA8')), tons(naPaleta('#9BE36B'))],
};
const poe = (obj, op) => { obj.traverse((o) => { if (o.material) { if (o.userData.op0 === undefined) o.userData.op0 = o.material.opacity; o.material.transparent = true; o.material.opacity = o.userData.op0 * op; o.visible = op > 0.003; } }); };
const proprios = (obj) => { obj.traverse((o) => { if (o.material) o.material = o.material.clone(); }); return obj; }; // clone antes de animar opacidade (ver corpo_celulas.js)
const ret = (x, y, w, h, r, passos = 3) => arredondar([[x - w / 2, y - h / 2], [x + w / 2, y - h / 2], [x + w / 2, y + h / 2], [x - w / 2, y + h / 2]], r, passos);

// frente da folha (y de -12,8 a 0, a linha da espiral em y = 0): semana ou ano; k varia as cores de uma folha para outra
function frenteDa(tipo, k) {
  const g = grupo(`frente-${tipo}`);
  const acento = COR_.dias[(k + 2) % 7];
  g.add(retangulo(SW, SH, COR_.folha, { y: -SH / 2, raio: 0.4, grad: 'v', forca: 0.3 }), retangulo(SW * 0.94, 0.22, tons(COR_.folha.sombra), { y: -SH + 0.4, raio: 0.1, op: 0.28, z: 0.005 }));
  g.add(poligonos(Array.from({ length: 9 }, (_, i) => ret(-4.8 + i * 1.2, -0.45, 0.34, 0.2, 0.08, 2)), COR_.furo, { grad: 'liso', op: 0.55, z: 0.01 })); // furinhos de picote
  if (tipo === 'semana') {
    g.add(retangulo(SW * 0.9, 1.3, acento, { y: -1.55, raio: 0.45, grad: 'v', forca: 0.4, z: 0.01 }), ...[-1, 0, 1].map((j) => circulo(0.2, tons(COR_.folha.luz), { x: j * 0.7 - 3.5, y: -1.55, z: 0.02, op: 0.9 })));
    const linhas = [], quad = [], vistos = [];
    for (let i = 0; i < 7; i++) {
      const y = -3.25 - i * 1.37;
      g.add(retangulo(0.95, 0.95, COR_.dias[(i + k) % 7], { x: -4.5, y, raio: 0.3, grad: 'v', forca: 0.4, z: 0.015 }));
      linhas.push(ret(-0.2, y, 7.2 - ((i * 7 + k * 3) % 5) * 0.55, 0.36, 0.14));
      quad.push(ret(4.6, y, 0.72, 0.72, 0.16));
      if ((i + k) % 3 !== 0) vistos.push([[4.28, y - 0.02], [4.52, y - 0.28], [4.98, y + 0.26], [4.52, y - 0.08]]);
    }
    g.add(poligonos(linhas, COR_.barra, { grad: 'liso', z: 0.015 }), poligonos(quad, COR_.barra, { grad: 'liso', z: 0.015 }), poligonos(vistos, COR_.visto, { grad: 'liso', z: 0.02 }));
  } else {
    const fundos = [], pontos = [], fins = [], faixas = [[], [], [], []];
    for (let m = 0; m < 12; m++) {
      const col = m % 3, lin = Math.floor(m / 3), cx = (col - 1) * 3.6, cy = -1.8 - lin * 2.85;
      fundos.push(ret(cx, cy, 3.3, 2.62, 0.3));
      faixas[(m + k) % 4].push(ret(cx, cy + 1.0, 3.3, 0.55, 0.12, 2));
      for (let d = 0; d < 7; d++) for (let s = 0; s < 5; s++) {
        const x = cx + (d - 3) * 0.4, y = cy + 0.5 - s * 0.32 - 0.35;
        (d >= 5 ? fins : pontos).push(ret(x, y, 0.15, 0.15, 0.05, 2));
      }
    }
    g.add(poligonos(fundos, COR_.mes, { grad: 'liso', z: 0.01 }), ...faixas.map((f, i) => poligonos(f, COR_.dias[(i * 2 + k) % 7], { grad: 'liso', z: 0.015 })), poligonos(pontos, COR_.ponto, { grad: 'liso', op: 0.9, z: 0.02 }), poligonos(fins, COR_.fim, { grad: 'liso', op: 0.95, z: 0.02 }));
  }
  return g;
}

export function construirCalendario({ modo = 'semanas', semente = 5 } = {}) {
  const raiz = grupo('calendario-que-vira');
  const sombra = daPeca(sombraDeChao(W * 0.9, 0.25, { y: -H / 2 - 0.5, z: -0.3 }));
  const quadro = volume(W, H, COR_.quadro, { raio: 0.9, z: 0 });
  semCaixa(quadro);
  const faixa = retangulo(W - 0.5, 2.7, COR_.faixa, { y: H / 2 - 1.5, raio: 0.7, grad: 'v', forca: 0.5, z: 0.02 });
  const furo = grupo('prego', [circulo(0.42, COR_.furo, { grad: 'r', forca: 0.4 }), circulo(0.14, tons(naPaleta('#FFFFFF')), { x: -0.12, y: 0.12, z: 0.01, op: 0.7 })], { y: Y_PREGO, z: 0.05 });
  const tipo = modo === 'anos' ? 'ano' : 'semana';
  const nFlips = modo === 'parado' ? 0 : 6;
  const dur = modo === 'anos' ? 0.7 : 0.5, T = (i) => (modo === 'anos' ? 0.8 + 1.4 * i : 1.0 + 1.1 * i);
  const Rt = (i) => 9.9 + 0.2 * (K - 1 - i);
  const folhas = [];
  for (let i = 0; i < K; i++) {
    const frente = frenteDa(tipo, i);
    const verso = proprios(grupo('verso', [retangulo(SW, SH, COR_.verso, { y: SH / 2, raio: 0.4, grad: 'v', forca: 0.3 }), retangulo(SW * 0.9, 0.3, tons(COR_.verso.sombra), { y: SH - 0.5, raio: 0.12, op: 0.35, z: 0.005 })]));
    const g = grupo(`folha-${i + 1}`, [frente, verso], { y: Y_BIND - 0.07 * i, z: 0.3 - 0.03 * i });
    verso.visible = false;
    folhas.push({ g, frente, verso });
  }
  const argolas = grupo('espiral', Array.from({ length: 8 }, (_, j) => grupo('argola', [anel(0.3, 0.46, COR_.argola, { grad: 'liso' }), circulo(0.22, COR_.miolo, { z: 0.01, op: 0.8 })], { x: (j - 3.5) * 1.4, y: Y_BIND + 0.1, z: 0.6 })));
  const balanco = ancora(0, Y_PREGO, [quadro, faixa, ...folhas.map((f) => f.g), argolas, furo], 'balanco');
  raiz.add(sombra, balanco);

  const norm = (t0) => ((t0 % PERIODO) + PERIODO) % PERIODO;
  const animar = (t0) => {
    const t = norm(t0);
    balanco.rotation.z = rad(0.6) * Math.sin((2 * Math.PI * t) / 6);
    folhas.forEach((f, i) => {
      const vira = i < nFlips, u = vira ? entre(t, T(i), T(i) + dur, ease.inOut) : 0;
      const resto = entre(t, Rt(i), Rt(i) + 0.5, ease.out);
      const frente = vira ? (t < Rt(i) ? Math.max(0, Math.cos(Math.PI * u)) : resto) : 1;
      f.frente.scale.set(1, Math.max(0.0001, frente), 1); f.frente.visible = frente > 0.003;
      const vs = vira && t < Rt(i) ? Math.max(0, -Math.cos(Math.PI * u)) : 0, some = vira ? entre(t, T(i) + dur + 0.05, T(i) + dur + 0.4, ease.linear) : 0;
      f.verso.scale.set(1, Math.max(0.0001, vs), 1); f.verso.visible = vs > 0.003 && some < 0.999; poe(f.verso, 1 - some);
    });
    if (modo === 'parado') folhas[0].g.scale.set(1, 1 + 0.004 * Math.sin((2 * Math.PI * t) / 3), 1);
  };
  animar(0);
  return { raiz, animar };
}

export const CALENDARIO_QUE_VIRA = {
  descricao: 'Calendário de parede de folhas que se viram por cima da espiral, sem texto nem números: semanas (folha de agenda com sete linhas coloridas, seis folhas viram, uma a cada 1,1 s) e anos (folha de doze quadrinhos de mês, seis folhas viram mais devagar). O quadro balança no prego, as folhas voltam de baixo para cima no fim do laço. Variantes: semanas, anos e parado. A legenda ("6 SEMANAS", "20 ANOS") é da cena e o número de folhas do desenho não é o número da legenda.',
  criar: construirCalendario,
  variantes: [{ modo: 'semanas' }, { modo: 'anos' }, { modo: 'parado' }],
  quadros: [0.6, 1.3, 3.0, 6.0, 8.2, 10.8],
  fundo: 'violeta',
  celula: [520, 640],
  enquadrar: [-7.6, -9.8, 7.6, 9.6],
};
