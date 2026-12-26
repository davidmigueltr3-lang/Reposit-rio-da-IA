// Peças comuns da família "cidades" (vista lateral, 1 unidade = 1 metro, origem no chão, olha para +x; luz vem da ESQUERDA).
// Só usa ../kit/* e three. Aleatório só por aleatorio(semente); toda animação é função pura de t (kit/anim.js).
//
// O que há aqui: reexporta o kit; lote() (muitos retângulos numa malha só, com opacidade animável); janelasRicas() (moldura,
// vidro em 3 estados, peitoril); faixasDePiso(); fumaca() (blobs que sobem e somem com suavidade); fita()/curvaQ() (traços
// que afinam); camera de ciclo fechado para as cenas em camadas; e funções de ritmo (pulso, respiro) sempre suaves.
import * as THREE from 'three';
import { COR, tons, mistura, FUNDO } from '../kit/cor.js';
import { retangulo, circulo, elipse, poligono, caminho, traco, grupo, aplicar, halo, rad } from '../kit/forma.js';
import { aleatorio } from '../kit/aleatorio.js';
import { recortar, volume, esfera, brilho, arco, listras, pontos, nuvem as blobs, estrela4, haloEmAneis, cabo, sombraDeChao, bruma } from '../kit/detalhe.js';
import { ease, entre, chaves, mola, onda, ciclo, cadeia, atrasar, piscada, respirar, vaiEVolta, lim } from '../kit/anim.js';
import { cenaEmCamadas, reflexosDeLente } from '../kit/paralaxe.js';
import { marcarCamada, daPeca } from '../kit/camadas.js';

export { COR, tons, mistura, FUNDO, retangulo, circulo, elipse, poligono, caminho, traco, grupo, halo, rad, aleatorio, aplicar };
export { recortar, volume, esfera, brilho, arco, listras, pontos, blobs, estrela4, haloEmAneis, cabo, sombraDeChao, bruma };
export { ease, entre, chaves, mola, onda, ciclo, cadeia, atrasar, piscada, respirar, vaiEVolta, lim, cenaEmCamadas, reflexosDeLente };

// ---------- cores derivadas (sempre por tons/mistura: nada de hex solto) ----------
export const VIDRO_NOITE = tons(mistura(COR.roxo.sombra, COR.tinta.base, 0.55)); // janela apagada, de noite
export const VIDRO_DIA = tons(mistura(COR.azul.base, COR.ciano.base, 0.38)); // vidro de dia, reflete o céu
export const LUZ_JANELA = [COR.amarelo, COR.amarelo, COR.amarelo, tons(COR.laranja.luz), tons(COR.ciano.luz)];
export const CONCRETO = tons(mistura(COR.cinza.base, COR.branco.base, 0.45));
export const ASFALTO = tons(mistura(COR.grafite.base, COR.tinta.base, 0.35));
export const MADEIRA = tons(mistura(COR.marrom.base, COR.areia.base, 0.3));
export const claro = (c) => tons(c.luz);
export const escuro = (c) => tons(c.sombra);
// cor de névoa: mistura uma cor com o ar (perspectiva atmosférica): f = 0 cor pura, 1 cor do ar
export const nevoa = (cor, ar, f) => tons(mistura(cor.base || cor, ar, f));

// ---------- camadas (kit/camadas.js) ----------
// Peça da biblioteca aninhada como CENÁRIO de uma cena (árvore ao fundo, moita da frente): ela inteira, com o cenário próprio dela
// (o chão de parque da árvore: colinas, lua, bokeh, monte de grama), vira UMA camada da cena. Sem isto as marcas de dentro valem
// sobre a de fora e a lua de uma moita da frente sairia como fundo. Só tira marcas; não muda nada na tela.
export function camadaInteira(obj, nome) {
  obj.traverse((o) => { if (o !== obj && o.userData) delete o.userData.camada; });
  return marcarCamada(obj, nome);
}

// ---------- ordem de profundidade ----------
// pilha(g): devolve add(malha) que põe cada peça um pouco à frente da anterior (sem brigar na tela).
export function pilha(g, passo = 0.003) {
  let n = 0;
  const add = (m) => { m.position.z += n * passo; n++; g.add(m); return m; };
  add.n = () => n;
  return add;
}

// ---------- retângulo ancorado no canto inferior esquerdo / na base ----------
export const R = (w, h, cor, x, y, o = {}) => retangulo(w, h, cor, { ancora: [0, 0], x, y, ...o });
export const Rb = (w, h, cor, x, y, o = {}) => retangulo(w, h, cor, { ancora: [0.5, 0], x, y, ...o });

// âncora de enquadramento: malha INVISÍVEL que estende a caixa do ativo (a folha ignora halos, pontilhado e blobs instanciados no
// enquadramento; fumaça e copas que passam da silhueta precisam de uma âncora para não saírem cortadas na célula)
export function enquadre(raiz, x0, y0, x1, y1) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(Math.max(x1 - x0, 1e-3), Math.max(y1 - y0, 1e-3)), MAT_LOTE);
  m.position.set((x0 + x1) / 2, (y0 + y1) / 2, 0); m.visible = false; m.name = 'ancora-enquadramento';
  raiz.add(m);
  return m;
}

// ---------- ritmo suave ----------
export const frac = (x) => x - Math.floor(x);
export const suave = ease.suave;
// pulso 0..1 suave e periódico (nunca liga/desliga seco): nitidez > 1 deixa o "aceso" mais longo
export function pulso(t, periodo = 2, fase = 0, nitidez = 1) {
  const v = 0.5 + 0.5 * Math.sin(2 * Math.PI * (t / periodo + fase));
  return ease.suave(lim((v - 0.5) * nitidez + 0.5));
}
// piscar de farol de aeronave: sobe rápido, desce devagar
export function farol(t, periodo = 1.6, fase = 0) {
  const c = frac(t / periodo + fase);
  return c < 0.12 ? ease.out(c / 0.12) : Math.pow(1 - (c - 0.12) / 0.88, 2.2);
}
// câmera em ciclo FECHADO (o último instante encosta no primeiro): x, y em metros, zoom relativo, roll em graus
export function cameraCiclo({ periodo = 12, ax = 4, ay = 1.2, az = 0.07, roll = 0.5, fase = 0 } = {}) {
  return (t) => {
    const a = 2 * Math.PI * (t / periodo + fase);
    return { x: ax * Math.sin(a), y: ay * Math.sin(a + 1.1), zoom: 1 + (az * (1 - Math.cos(a))) / 2, roll: roll * Math.sin(a + 0.4) };
  };
}
// valor que anda em laço dentro de [a, b] com velocidade v (m/s)
export function laco(t, x0, v, a, b) { const L = b - a; return a + ((((x0 - a + v * t) % L) + L) % L); }

// ---------- lote: muitos retângulos numa malha só. animavel: material próprio, opacidade animável ----------
const MAT_LOTE = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide });
const CACHE_COR = new Map();
const cor3 = (hex) => { let c = CACHE_COR.get(hex); if (!c) CACHE_COR.set(hex, (c = new THREE.Color(hex))); return c; };
// itens: [{ x, y, w, h, cor }]  (x, y = canto inferior esquerdo; cor = tom { base, luz, sombra }); degradê vertical luz -> sombra
export function lote(itens, o = {}) {
  const n = itens.length;
  if (!n) return grupo('lote-vazio');
  const forca = o.forca ?? 0.42;
  const pos = new Float32Array(n * 12), col = new Float32Array(n * 12), idx = new Uint32Array(n * 6);
  const topo = new THREE.Color(), baixo = new THREE.Color();
  for (let i = 0; i < n; i++) {
    const it = itens[i], t = tons(it.cor), base = cor3(t.base);
    topo.copy(base).lerp(cor3(t.luz), forca);
    baixo.copy(base).lerp(cor3(t.sombra), forca);
    const x0 = it.x, y0 = it.y, x1 = x0 + it.w, y1 = y0 + it.h;
    pos.set([x0, y0, 0, x1, y0, 0, x1, y1, 0, x0, y1, 0], i * 12);
    col.set([baixo.r, baixo.g, baixo.b, baixo.r, baixo.g, baixo.b, topo.r, topo.g, topo.b, topo.r, topo.g, topo.b], i * 12);
    idx.set([i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3], i * 6);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.setIndex(new THREE.BufferAttribute(idx, 1));
  const mat = o.animavel ? new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, transparent: true }) : MAT_LOTE;
  return aplicar(new THREE.Mesh(g, mat), o);
}

// grade de janelas: devolve [{ i, j, x, y, w, h }] (canto inferior esquerdo)
export function grade({ x, y, cols, lins, dx, dy, jw, jh, pular }) {
  const out = [];
  for (let j = 0; j < lins; j++) for (let i = 0; i < cols; i++) {
    if (pular && pular(i, j)) continue;
    out.push({ i, j, x: x + i * dx, y: y + j * dy, w: jw, h: jh });
  }
  return out;
}
// centraliza uma grade de cols colunas de passo dx e janela jw dentro de uma largura w (a partir de x0)
export const xInicial = (x0, w, cols, dx, jw) => x0 + (w - ((cols - 1) * dx + jw)) / 2;

// ---------- janelas ricas: moldura, vidro em 3 estados (acesa, apagada com reflexo, com cortina), peitoril ----------
// Cada janela vira 3 a 5 retângulos, mas tudo entra em poucas malhas (lotes): moldura, vidro, detalhes, peitoril e uma malha
// de luz por GRUPO (cada grupo respira com fase própria: as luzes trocam de estado com brilho, sem ligar e desligar seco).
export function janelasRicas(Rn, rects, { pAcesa = 0.45, dia = false, vidro, moldura, grupos = 3, cortina = 0.3, luzes = LUZ_JANELA, cortinaCor = [COR.magenta, COR.coral, COR.roxo], peitoril = true, vivos = 0.6 } = {}) {
  const vd = vidro || (dia ? VIDRO_DIA : VIDRO_NOITE), mo = moldura || tons(COR.tinta.base);
  const quadros = [], vidros = [], detalhes = [], peitoris = [], luz = Array.from({ length: grupos }, () => []), cort = [];
  let nAcesas = 0;
  for (const r of rects) {
    const f = Math.min(r.w, r.h) * 0.1;
    quadros.push({ x: r.x - f, y: r.y - f, w: r.w + 2 * f, h: r.h + 2 * f, cor: mo });
    const acesa = Rn.sim(pAcesa);
    vidros.push({ x: r.x, y: r.y, w: r.w, h: r.h, cor: Rn.sim(0.5) ? vd : tons(vd.luz) });
    if (acesa) {
      const g = Rn.inteiro(0, grupos - 1), c = Rn.escolher(luzes);
      luz[g].push({ x: r.x, y: r.y, w: r.w, h: r.h, cor: c });
      nAcesas++;
      if (Rn.sim(cortina)) cort.push({ x: r.x, y: r.y + r.h * 0.42, w: r.w * Rn.faixa(0.3, 0.5), h: r.h * 0.58, cor: Rn.escolher(cortinaCor) }, { x: r.x + r.w * 0.5 - f, y: r.y, w: f * 2, h: r.h, cor: mo });
      else detalhes.push({ x: r.x + r.w * 0.1, y: r.y + r.h * 0.72, w: r.w * 0.8, h: r.h * 0.1, cor: tons(c.luz) });
    } else {
      detalhes.push({ x: r.x + r.w * 0.14, y: r.y + r.h * 0.62, w: r.w * 0.3, h: r.h * 0.26, cor: tons(vd.luz) }, { x: r.x + r.w * 0.55, y: r.y + r.h * 0.3, w: r.w * 0.16, h: r.h * 0.5, cor: tons(vd.luz) });
    }
    if (peitoril) peitoris.push({ x: r.x - f * 1.6, y: r.y - f - r.h * 0.07, w: r.w + f * 3.2, h: r.h * 0.07, cor: tons(mo.luz) });
  }
  const meshes = [lote(quadros, { forca: 0.15 }), lote(vidros, { forca: 0.5, z: 0.0003 }), lote(detalhes, { forca: 0.2, z: 0.0008 })];
  if (peitoril) meshes.push(lote(peitoris, { forca: 0.2, z: 0.0004 }));
  const lights = luz.map((l, i) => lote(l, { forca: 0.55, animavel: true, z: 0.0012 + i * 0.0001 }));
  meshes.push(...lights);
  if (cort.length) meshes.push(lote(cort, { forca: 0.3, z: 0.0018 }));
  const fases = lights.map((_, i) => ({ per: 5 + i * 2.3, fase: Rn.n() }));
  const animar = (t) => lights.forEach((m, i) => {
    if (!m.material || !('opacity' in m.material)) return;
    if (i === 0) { m.material.opacity = 1; return; } // o primeiro grupo fica sempre aceso; os outros respiram, cada um no seu tempo
    m.material.opacity = 0.1 + 0.9 * pulso(t, fases[i].per, fases[i].fase, 3.2 * vivos + 0.5);
  });
  animar(0);
  return { meshes, animar, nAcesas };
}

// faixas de piso (linhas escuras sutis a cada andar, com fio de luz embaixo): devolve um lote
export function faixasDePiso(w, y0, ah, n, cor, x = 0) {
  const it = [];
  for (let j = 1; j <= n; j++) it.push({ x: x - w / 2, y: y0 + j * ah - 0.14, w, h: 0.12, cor: escuro(cor) }, { x: x - w / 2, y: y0 + j * ah - 0.02, w, h: 0.05, cor: claro(cor) });
  return lote(it, { forca: 0.1 });
}

// ---------- fita: faixa que segue uma linha (tronco que afina, folha de palmeira, cabo). ancho = número ou f(s), s de 0 a 1 ----------
export function fita(pts, ancho, cor, o = {}) {
  const n = pts.length, E = [], D = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
    let dx = b[0] - a[0], dy = b[1] - a[1];
    const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
    const w = (typeof ancho === 'function' ? ancho(i / (n - 1)) : ancho) / 2;
    E.push([pts[i][0] - dy * w, pts[i][1] + dx * w]);
    D.push([pts[i][0] + dy * w, pts[i][1] - dx * w]);
  }
  return poligono([...E, ...D.reverse()], cor, o);
}
// curva quadrática amostrada em n+1 pontos
export function curvaQ(p0, c, p1, n = 12) {
  const out = [];
  for (let i = 0; i <= n; i++) { const u = i / n, a = (1 - u) * (1 - u), b = 2 * u * (1 - u), d = u * u; out.push([a * p0[0] + b * c[0] + d * p1[0], a * p0[1] + b * c[1] + d * p1[1]]); }
  return out;
}
// fio entre dois pontos com barriga (curva suave): n+1 pontos
export const fio = (a, b, barriga = 0.5, n = 14) => curvaQ(a, [(a[0] + b[0]) / 2, Math.min(a[1], b[1]) - barriga * 2], b, n);

// ---------- fumaça que sobe: blobs que crescem, derivam com o vento e somem com a opacidade (suave, em fila) ----------
// é da peça que a solta (chaminé, panela, bueiro): daPeca, segue a camada dela
export function fumaca({ x = 0, y = 0, altura = 12, n = 6, raio = 1, vento = 1.5, periodo = 6, cor = COR.cinza, fase = 0, z = 0, semente = 3 } = {}) {
  const raiz = daPeca(grupo('fumaca', [], { x, y, z }));
  const bolhas = [];
  for (let i = 0; i < n; i++) {
    const b = blobs(8, semente * 17 + i, cor, { w: raio * 2.0, h: raio * 1.5, rMin: raio * 0.34, rMax: raio * 0.66, op: 0.99, z: i * 0.006 });
    raiz.add(b); bolhas.push(b);
  }
  const animar = (t) => {
    bolhas.forEach((b, i) => {
      const ph = frac(t / periodo + i / n + fase), e = ease.out(ph);
      const s = (0.4 + 1.0 * ph) * Math.min(1, ph / 0.12);
      b.position.x = vento * e * 3.2 + Math.sin(ph * 7 + i * 1.7) * raio * 0.45 * ph;
      b.position.y = e * altura;
      b.scale.set(s, s, 1);
      b.rotation.z = rad(ph * 40 * (i % 2 ? 1 : -1));
      b.material.opacity = 0.96 * Math.min(1, ph / 0.1) * Math.pow(1 - ph, 1.4);
    });
  };
  animar(0);
  return { raiz, animar };
}

// ---------- corpo de prédio: volume de 3 tons (luz fina na borda esquerda, sombra na direita, sombra de oclusão embaixo) ----------
// Igual ao volume() do kit, mas com faixas de largura LIMITADA em metros (um prédio largo não ganha uma faixa de 4 m).
// Devolve UM grupo recortado pela silhueta: x = centro, y = base.
export function corpo(w, h, cor, { x = 0, y = 0, raio = 0.12, z = 0, sombraL, luzL, detalhes = [] } = {}) {
  const t = tons(cor), sl = sombraL ?? Math.min(w * 0.24, 3.4), ll = luzL ?? Math.min(w * 0.05, 0.8);
  const base = retangulo(w, h, cor, { ancora: [0.5, 0], raio, grad: 'h', forca: 0.3 });
  const sombra = retangulo(sl * 3, h * 1.3, tons(t.sombra), { x: w / 2 - sl + sl * 1.5, y: h / 2, raio: sl * 0.6, grad: 'v', forca: 0.2, op: 0.92, z: 0.0004 });
  const luz = retangulo(ll * 2, h * 0.97, tons(t.luz), { x: -w / 2 + ll * 0.6, y: h * 0.5 + 0.0, raio: ll * 0.9, op: 0.95, z: 0.0008 });
  const chao = retangulo(w * 1.2, Math.min(h * 0.12, 2.0), tons(t.sombra), { x: 0, y: 0, grad: 'v', forca: 0.4, op: 0.35, z: 0.0012 });
  const g = recortar(base, [sombra, luz, chao, ...detalhes]);
  return aplicar(g, { x, y, z });
}
// cornija: friso de topo (luz) com sombra embaixo
export function cornija(w, y, cor, esp = 0.32, x = 0) {
  return [retangulo(w * 1.05, esp, claro(cor), { ancora: [0.5, 0], x, y, raio: esp * 0.25, grad: 'v', forca: 0.3 }), retangulo(w * 1.02, esp * 0.5, escuro(cor), { ancora: [0.5, 0], x, y: y - esp * 0.5, grad: 'liso', op: 0.6 })];
}
