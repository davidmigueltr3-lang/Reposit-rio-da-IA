// FÍGADO QUE CHORA (N14 do vídeo "gordura no fígado", plano p06): o fígado de frente enche de gordura (amarela e incha, como no item `figado-estados`), cai um pouco para a frente como quem soluça
// e escorre gotas de gordura pela borda de baixo, como lágrimas. É metáfora: o fígado não tem rosto e o "chorar" é só a gordura escorrendo. O tempo `u` é o tempo desde que as gotas de gordura
// chegaram ao fígado (u = 0 ainda saudável; a gordura sobe até u ≈ 1,6; as lágrimas começam em u ≈ 0,4). 1 unidade = 1 cm, como o resto da família `corpo`.
//
// CAMADAS (de baixo para cima): o fígado inteiro do `figado-estados` (todas as camadas dele, com o brilho oleoso da gordura) · lágrimas (uma gota com ponta, luz e reflexo cada).
// PIVÔS: o conjunto gira em torno do centro (cabeça baixa, até -3,5 graus) e soluça (escala em y, 2,6 Hz em rajadas); cada lágrima nasce num ponto da borda de baixo e escorre pela borda.
// MOVIMENTO (função pura de u): a gordura sobe por ease.suave com passada (mola, passa 8% e assenta); o fígado desce a cabeça com atraso de 0,15 s; o soluço entra e sai em rajadas de 0,7 s; cada
//   lágrima nasce pequena presa à borda (cresce em 0,25 s), solta, cai acelerando e esticando em y até 1,7x, e some (a opacidade entra e sai nas pontas: nada pula num quadro); as lágrimas saem
//   escalonadas (0,22 s) e cada uma repete com 1,5 s de período.
// FIEL / ESTILIZADO: o aumento e a cor do fígado são os dos estados do `figado-estados` (gordura +10% de largura e +18% de altura); as lágrimas são desenho para explicar.
import { naPaleta, tons } from '../kit/cor.js';
import { ease, lim, mola, entre } from '../kit/anim.js';
import { marcarCamada } from '../kit/camadas.js';
import { aleatorio } from '../kit/aleatorio.js';
import { poligono, circulo, grupo } from './corpo_base.js';
import { DIGESTIVO_FORMAS as F } from './corpo_digestivo_formas.js';
import { construirFigado } from './corpo_figado.js';

const poeP = (obj, k) => obj.traverse((o) => { if (o.material) { if (o.userData.op0 === undefined) o.userData.op0 = o.material.opacity; o.material.transparent = true; o.material.opacity = o.userData.op0 * k; } });

// pontos da borda de baixo do contorno do fígado (menor y de cada faixa de x), de onde as lágrimas saem
function bordaDeBaixo(n) {
  const pts = F.figado, xs = pts.map((p) => p[0]), x0 = Math.min(...xs), x1 = Math.max(...xs);
  const out = [];
  for (let k = 0; k < n; k++) {
    const xc = x0 + (x1 - x0) * (0.18 + (0.66 * k) / Math.max(1, n - 1));
    let melhor = null;
    for (const [x, y] of pts) if (Math.abs(x - xc) < (x1 - x0) * 0.06 && (melhor === null || y < melhor[1])) melhor = [x, y];
    if (melhor) out.push(melhor);
  }
  return out;
}

function gotaForma(r) { // gota com a ponta para cima: círculo embaixo (raio r), ponta a 2,2 r
  const pts = [[0, r * 2.2]];
  for (let k = 0; k <= 16; k++) { const a = Math.PI / 2 + 0.5 + ((2 * Math.PI - 1.0) * k) / 16; pts.push([r * Math.cos(a), r * Math.sin(a)]); }
  return pts;
}

export function construirChora({ lagrimas = 5, soluco = 1, gInicio = 0 } = {}) {
  const f = construirFigado({ estado: 'saudavel', palco: false });
  const raiz = grupo('figado-que-chora', [f.raiz]);
  const base = bordaDeBaixo(lagrimas);
  const cx0 = (Math.min(...F.figado.map((p) => p[0])) + Math.max(...F.figado.map((p) => p[0]))) / 2, cy0 = (Math.min(...F.figado.map((p) => p[1])) + Math.max(...F.figado.map((p) => p[1]))) / 2;
  const R = aleatorio(11);
  const ouro = tons(naPaleta('#F7C23B')), claro = tons(naPaleta('#FFF1A8'));
  const gotas = base.map(([x, y], k) => {
    const r = 1.5 + 0.5 * R.n();
    const corpo = poligono(gotaForma(r), ouro, { grad: 'd', forca: 0.6, z: 0.8, proprio: true });
    const luz = circulo(r * 0.28, claro, { x: -r * 0.3, y: -r * 0.2, grad: 'liso', z: 0.801, proprio: true });
    const g = grupo('lagrima', [corpo, luz]);
    marcarCamada(g, 'assunto');
    g.visible = false;
    raiz.add(g);
    return { g, x, y, k, atraso: 0.2 + 0.18 * k };
  });
  const animar = (u0) => {
    const u = u0;
    const g = u <= 0 ? gInicio : lim(gInicio + (1 - gInicio) * mola(u - 0.15, { freq: 5, amort: 3.2 }), 0, 1.06); // a gordura sobe (de `gInicio` a 1) com passada (passa uns 8% e assenta)
    const sx = 1 + 0.10 * g, sy = sx * (1 + 0.18 * g); // o inchaço do `figado-estados`: as lágrimas saem da borda do fígado já inchado
    f.animar(u, { g, i: 0, c: 0, n: 0 });
    // cabeça baixa e soluço
    const abaixa = entre(u, 0.3, 1.2, ease.suave);
    const rajada = Math.sin(Math.PI * lim(((u - 0.5) % 1.7) / 0.7)) * (((u - 0.5) % 1.7) < 0.7 && u > 0.5 ? 1 : 0);
    const sob = 1 + 0.012 * soluco * rajada * Math.sin(2 * Math.PI * 2.6 * u);
    const enche = u <= 0 ? 0 : lim((g - gInicio) / Math.max(1e-6, 1 - gInicio), 0, 1.06); // quanto da gordura nova já chegou
    raiz.rotation.z = -0.061 * abaixa;
    raiz.scale.set(1 + 0.08 * enche, sob * (1 + 0.14 * enche), 1);
    // lágrimas
    gotas.forEach(({ g: gt, x, y, atraso }) => {
      const t = u - atraso, c = ((t % 1.5) + 1.5) % 1.5, on = t >= 0;
      const vive = on && c < 1.15;
      gt.visible = vive;
      if (!vive) { gt.position.set(x, y, 0.8); gt.scale.set(0.001, 0.001, 1); poeP(gt, 0); return; } // fora de cena, sempre no mesmo estado (função pura de u)
      const nasce = ease.suave(lim(c / 0.25)), cai = lim((c - 0.25) / 0.9), desce = 14 * cai * cai;
      gt.position.set(cx0 + (x - cx0) * sx, cy0 + (y - cy0) * sy - 0.4 - desce, 0.8);
      gt.scale.set(nasce * (1 - 0.15 * cai), nasce * (1 + 0.7 * cai), 1);
      poeP(gt, ease.suave(lim(c / 0.2)) * (1 - ease.suave(lim((c - 0.8) / 0.35))));
    });
  };
  animar(0);
  return { raiz, animar };
}

export const FIGADO_QUE_CHORA = {
  descricao: 'Fígado de frente que enche de gordura (amarela, incha) e escorre gotas de gordura pela borda de baixo, como lágrimas, enquanto baixa a cabeça e soluça: o plano p06 do vídeo "gordura no fígado". O tempo é o de quando a gordura chegou (u = 0 ainda saudável). Metáfora: o fígado não tem rosto. Variantes: poucas gotas, mais gotas, e soluço forte.',
  criar: construirChora,
  variantes: [{ lagrimas: 3 }, { lagrimas: 5 }, { lagrimas: 7, soluco: 1.8 }],
  quadros: [0, 0.8, 1.6, 2.6],
  celula: [440, 440],
};
