// Apoio da família `robo` (robô militar de reconhecimento e seus sensores). Peças e receitas repetidas pelos itens.
// Escala: 1 unidade = 1 metro. O robô olha para +x, origem no chão, no centro da esteira. Tudo é GENÉRICO e original:
// nenhum modelo, fabricante, emblema, bandeira ou texto reais. Os sensores são ilustrativos (didáticos), não especificações.
//
// RECEITAS DO KIT USADAS: R1 volume de 3 tons (blindagem, painéis), R2 recorte por máscara (camuflagem dentro do casco, lentes),
// R3 brilho especular (lentes, esferas), R5 arco de luz, R6 halo suave (lentes, luzes, sensores), R7 pontilhado instanciado
// (rebites, grade de emissores), R9 cabo neon, R12 listras recortadas (faixa de aviso, reflexo de vidro), R16 sombra de chão.
//
// Tudo segue ../CONTRATO.md: sem contorno, sem texto, cor só por COR/tons/naPaleta, aleatório só por aleatorio().
import { COR, tons, mistura, naPaleta } from '../kit/cor.js';
import { circulo, elipse, retangulo, anel, poligono, caminho, traco, grupo, pivo, halo, fatia, rad } from '../kit/forma.js';
import { recortar, volume, esfera, arco, listras, pontos, nuvem, sombraDeChao } from '../kit/detalhe.js';
import { aleatorio } from '../kit/aleatorio.js';
import { daPeca } from '../kit/camadas.js';

export const TAU = Math.PI * 2;
export const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const O = (hex) => tons(hex);

// Cores de blindagem (escritas na paleta original, seguem o humor do vídeo) e de luz dos sensores.
export const MIL = {
  oliva: O(naPaleta('#5E7D3A')), areia: O(naPaleta('#BC9A5E')), cinza: O(naPaleta('#5F6B7A')), noite: O(naPaleta('#343B55')),
  aco: O(naPaleta('#8590A6')), borracha: O(naPaleta('#1D2036')), mato: O(naPaleta('#3F5A2B')), terra: O(naPaleta('#8A6A44')),
};
export const LUZ = {
  visao: tons(naPaleta('#35D7FF')), radar: tons(naPaleta('#3DF08A')), alerta: tons(naPaleta('#FF4A5E')),
  ambar: tons(naPaleta('#FFB347')), termica: tons(naPaleta('#FF5CA8')), branca: tons(naPaleta('#F4F1FF')),
};
export const blindagem = (nome) => MIL[nome] || COR[nome] || MIL.oliva;

// Painel de blindagem com volume de 3 tons.
export const painel = (w, h, cor, { raio = 0.06, ancora = [0.5, 0.5], lado = 'esq', ...o } = {}) => volume(w, h, cor, { raio, ancora, lado, ...o });

// Rebites em linha: bolinha de 3 tons (base + luz), sem sorteio, para ficar alinhado.
export function rebites(n, x0, y0, x1, y1, r, cor, z = 0.02) {
  const g = grupo('rebites');
  const t = tons(cor);
  for (let i = 0; i < n; i++) {
    const u = n === 1 ? 0.5 : i / (n - 1), x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u;
    g.add(circulo(r, t.sombra, { x, y, z, grad: 'liso' }));
    g.add(circulo(r * 0.72, t.base, { x: x - r * 0.08, y: y + r * 0.08, z: z + 0.001, grad: 'r' }));
    g.add(circulo(r * 0.28, t.luz, { x: x - r * 0.3, y: y + r * 0.3, z: z + 0.002, grad: 'liso', op: 0.9 }));
  }
  return g;
}

// Grade de respiros (frestas) com sombra interna.
export function frestas(n, w, h, cor, o = {}) {
  const g = grupo('frestas');
  for (let i = 0; i < n; i++) {
    g.add(retangulo(w, h, tons(cor).sombra, { y: -i * h * 1.9, raio: h / 2, grad: 'liso' }));
    g.add(retangulo(w * 0.9, h * 0.35, tons(cor).luz, { y: -i * h * 1.9 - h * 0.38, raio: h * 0.15, grad: 'liso', z: 0.001, op: 0.5 }));
  }
  g.position.set(o.x || 0, o.y || 0, o.z || 0);
  return g;
}

// Lente de sensor: aro metálico, vidro com degradê, brilho especular e halo (que o chamador anima).
export function lente(r, cor, { x = 0, y = 0, z = 0, aro = MIL.noite, halo: h = 1 } = {}) {
  const g = grupo('lente', [], { x, y, z });
  const t = tons(cor);
  g.add(circulo(r * 1.28, tons(aro).sombra, { grad: 'liso' }));
  g.add(anel(r * 1.02, r * 1.26, tons(aro).luz, { z: 0.001, grad: 'h', op: 0.9 }));
  const vidro = recortar(circulo(r, t.sombra, { z: 0.002, grad: 'liso' }), [
    circulo(r * 0.92, cor, { x: -r * 0.08, y: r * 0.1, grad: 'r', forca: 0.7, z: 0.001 }),
    circulo(r * 0.5, t.luz, { x: -r * 0.12, y: r * 0.14, grad: 'r', op: 0.8, z: 0.002 }),
    arco(r * 0.62, r * 0.84, 120, 200, tons(naPaleta('#FFFFFF')), { op: 0.75, z: 0.003 }),
  ]);
  g.add(vidro);
  g.add(circulo(r * 0.16, tons(naPaleta('#FFFFFF')), { x: -r * 0.34, y: r * 0.38, z: 0.006, grad: 'liso', op: 0.95 }));
  const luz = daPeca(halo(r * 2.6, naPaleta(t.base), 0.55 * h, { z: -0.002 }));
  g.add(luz);
  g.userData.luz = luz;
  g.userData.vidro = vidro;
  return g;
}

// Esteira de lagarta: percurso em "pista de corrida" (reta de cima, semicírculo da frente, reta de baixo, semicírculo de trás).
// Devolve { raiz, rodas, animar(t) }: as garras andam pelo percurso e as rodas giram. Loop fechado a cada `periodo` segundos.
export function esteira({ comp = 2.5, alt = 0.7, nGarras = 30, nRodas = 5, periodo = 0.6, cor = MIL.borracha, aco = MIL.aco, acento = LUZ.ambar } = {}) {
  const r = alt / 2, reta = comp - alt, P = 2 * reta + TAU * r, passo = P / nGarras;
  const raiz = grupo('esteira');
  const t = tons(cor), ta = tons(aco);
  // corpo da esteira: borracha com volume e o miolo mais claro onde as rodas giram
  raiz.add(volume(comp, alt, cor, { raio: r, y: r, lado: 'esq' }));
  raiz.add(retangulo(comp * 0.9, alt * 0.58, t.sombra, { y: r, raio: r * 0.58, z: 0.004, grad: 'liso', op: 0.85 }));
  // garras da esteira (elos): cada uma é um pequeno bloco com luz no topo, andando pelo percurso
  const garras = [];
  for (let i = 0; i < nGarras; i++) {
    const g = grupo('garra', [
      retangulo(0.09, 0.075, t.base, { raio: 0.02, grad: 'liso', ancora: [0.5, 0] }),
      retangulo(0.06, 0.02, t.luz, { y: 0.045, raio: 0.01, grad: 'liso', z: 0.001, op: 0.85, ancora: [0.5, 0] }),
    ], { z: 0.01 });
    garras.push(g); raiz.add(g);
  }
  const noPercurso = (s) => { // posição e ângulo no percurso, começando no topo à esquerda indo para +x
    let u = ((s % P) + P) % P;
    if (u < reta) return { x: -reta / 2 + u, y: alt, a: 0 };
    u -= reta;
    if (u < Math.PI * r) { const a = Math.PI / 2 - u / r; return { x: reta / 2 + Math.cos(a) * r, y: r + Math.sin(a) * r, a: a - Math.PI / 2 }; }
    u -= Math.PI * r;
    if (u < reta) return { x: reta / 2 - u, y: 0, a: Math.PI };
    u -= reta;
    const a = -Math.PI / 2 - u / r;
    return { x: -reta / 2 + Math.cos(a) * r, y: r + Math.sin(a) * r, a: a - Math.PI / 2 };
  };
  // rodas: de apoio (menores, em fileira), roda motriz na frente (dentada) e guia atrás
  const rodas = [];
  const roda = (x, y, raio, dentes) => {
    const g = grupo('roda', [], { x, y, z: 0.02 });
    g.add(circulo(raio, ta.sombra, { grad: 'liso' }));
    g.add(circulo(raio * 0.9, aco, { x: -raio * 0.05, y: raio * 0.06, grad: 'r', forca: 0.6, z: 0.001 }));
    const giro = grupo('giro', [], { z: 0.003 });
    for (let k = 0; k < (dentes || 5); k++) giro.add(retangulo(raio * 0.16, raio * 0.78, ta.sombra, { rot: (k * 360) / (dentes || 5), ancora: [0.5, 0], raio: raio * 0.05, grad: 'liso' }));
    if (dentes) for (let k = 0; k < dentes; k++) { const a = (k / dentes) * TAU; giro.add(retangulo(raio * 0.2, raio * 0.2, ta.luz, { x: Math.cos(a) * raio * 0.92, y: Math.sin(a) * raio * 0.92, rot: (a * 180) / Math.PI, grad: 'liso', z: 0.001 })); }
    g.add(giro);
    g.add(circulo(raio * 0.3, tons(acento).base, { z: 0.006, grad: 'r' }));
    g.add(circulo(raio * 0.12, tons(acento).luz, { x: -raio * 0.05, y: raio * 0.05, z: 0.007, grad: 'liso' }));
    g.add(arco(raio * 0.7, raio * 0.88, 110, 190, ta.luz, { z: 0.008, op: 0.8 }));
    g.userData.giro = giro;
    rodas.push(g); raiz.add(g);
    return g;
  };
  const ra = r * 0.84;
  for (let i = 0; i < nRodas; i++) roda(-reta / 2 + r * 0.2 + (i * (reta - r * 0.4)) / (nRodas - 1), r - 0.02, ra * 0.62, 5);
  roda(reta / 2 + r * 0.05, r, r * 0.8, 8);
  roda(-reta / 2 - r * 0.05, r, r * 0.8, 8);
  const animar = (t0) => {
    const desloc = (((t0 % periodo) + periodo) % periodo) / periodo * passo;
    garras.forEach((g, i) => { const p = noPercurso(i * passo + desloc); g.position.set(p.x, p.y, 0.01); g.rotation.z = p.a; });
    // roda de raio ra gira a mesma distância que a esteira anda: ângulo = deslocamento / raio (sentido horário, rola para +x)
    rodas.forEach((w, i) => { const rr = i < nRodas ? ra * 0.62 : r * 0.8; w.userData.giro.rotation.z = -(desloc / rr) - 0; });
  };
  return { raiz, rodas, animar, r, reta };
}

// Antena em cadeia de 3 segmentos (cada um segue o anterior): devolve o grupo-base, os pivôs e a luz da ponta.
export function antena(alt = 0.9, cor = MIL.aco, luzCor = LUZ.alerta) {
  const raiz = grupo('antena');
  const t = tons(cor);
  const n = 3, seg = alt / n, pivos = [];
  let pai = raiz;
  for (let i = 0; i < n; i++) {
    const p = pivo(0, i === 0 ? 0 : seg, [retangulo(0.05 - i * 0.012, seg * 1.04, t.base, { ancora: [0.5, 0], grad: 'h', raio: 0.02 })]);
    p.add(retangulo(0.012, seg * 0.9, t.luz, { x: -0.012, y: seg * 0.05, ancora: [0.5, 0], grad: 'liso', z: 0.001, op: 0.8 }));
    pai.add(p); pivos.push(p); pai = p;
  }
  const ponta = grupo('ponta', [circulo(0.05, tons(luzCor).base, { grad: 'r', z: 0.01 }), circulo(0.02, tons(luzCor).luz, { x: -0.012, y: 0.012, z: 0.011, grad: 'liso' })], { y: seg });
  const brilhoP = daPeca(halo(0.32, naPaleta(luzCor.base), 0.9, { z: 0.005 }));
  ponta.add(brilhoP);
  pai.add(ponta);
  return { raiz, pivos, ponta, brilho: brilhoP };
}

export { circulo, elipse, retangulo, anel, poligono, caminho, traco, grupo, pivo, halo, fatia, rad, recortar, volume, esfera, arco, listras, pontos, nuvem, sombraDeChao, aleatorio, daPeca, tons, mistura, naPaleta, COR };
