// MOTOR DO VÍDEO VERTICAL (Short ou Reels 9:16): a parte que se repete em todo vídeo do estilo, tirada do exemplo do fígado.
// A cena de um projeto só diz QUAIS peças entram, o CENÁRIO de cada ato e o que cada PLANO mostra; o motor cuida do resto:
//   - os tempos vêm de tempos.json (a voz manda: cada plano começa na palavra em que ele começa a ser falado);
//   - a câmera nunca para: em cada plano ela anda devagar (aproxima ou afasta) e, na emenda, viaja até o enquadramento seguinte
//     numa curva que sai e chega na velocidade certa; no fim ela volta ao primeiro enquadramento (o vídeo fecha em laço);
//   - cada peça entra com um "pop" que passa um pouco do tamanho e assenta, e sai encolhendo; o relógio dela conta desde que entrou;
//   - um cenário por ato: o fundo em degradê e a luz de trás mudam de cor na emenda (e o humor da paleta, se o ato pedir);
//   - a placa de texto curto entra depois de a câmera chegar e some antes de ela partir; enquanto ela está na tela, a legenda some;
//   - diagnosticar() confere margens da tela, faixa da legenda e peças fora do quadro em todos os instantes.
//
// Uso (projetos/<nome>/cena.js, que importa criarVideo deste arquivo, ../../kit/video.js):
//   export async function criarCena({ w, h, tempos }) {
//     const v = criarVideo({ tempos, w, h });
//     await v.peca('figado', { familia: 'corpo', item: 'figado-estados', opcoes: { estado: 'saudavel', palco: false }, largura: 0.55 });
//     v.cenario('gancho', { fundo: ['#2B1650', '#0B0A3A'], luz: 'anil' });
//     v.plano('p01', { mostra: ['figado'], camera: { alvo: 'figado', zoom: 1.2 }, placa: '3 EM 10' });
//     return v.cena();
//   }
//
// Coordenadas da TELA: u de 0 (esquerda) a 1 (direita), v de 0 (alto) a 1 (embaixo), no zoom 1. O terço de baixo é da legenda (74%)
// e da interface do aplicativo (abaixo de 82%); a margem direita (86%) é dos botões do Shorts e do Reels: nada importante ali.
import * as THREE from 'three';
import { COR, naPaleta, mistura } from './cor.js';
import { ease, lim } from './anim.js';
import { grupo, retangulo } from './forma.js';
import { soCamadas } from './camadas.js';
import { carregarFonte, placaDeTexto } from './texto.js';

export const ASP = 9 / 16, ALT0 = 10, LARG0 = ALT0 * ASP;
export const MARGEM = { dir: 0.86, topo: 0.12, base: 0.82, esq: 0.02 };
export const PLACA_V = 0.77, LEG_V = 0.74, LEG_MEIA = 0.022;
const ENT = 0.30, SAI = 0.16, H_SUAVE = 0.30, DUR_FECHA = 0.8, V_REPOUSO = 0.05;
const LUZES = ['anil', 'turquesa', 'laranja', 'magenta'];
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const MESMO = (a, b, k) => a + (b - a) * k;
export const naTela = (u, v) => [(u - 0.5) * LARG0, (0.5 - v) * ALT0]; // ponto da tela (zoom 1) -> mundo

// caixa das peças sólidas de um objeto (sem pontilhado, halo fraco nem sombra de chão), no mundo, com o objeto como está agora
export function caixaVis(obj) {
  let topo = obj; while (topo.parent) topo = topo.parent; topo.updateMatrixWorld(true);
  const b = new THREE.Box3(), t = new THREE.Box3();
  obj.traverse((o) => {
    if (!o.isMesh || o.isInstancedMesh || o.userData.semEnquadrar) return;
    for (let p = o; p; p = p.parent) if (!p.visible || p.name === 'chao') return;
    if (o.material && o.material.opacity < 0.5) return;
    if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
    t.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld);
    if (!t.isEmpty() && isFinite(t.min.x)) b.union(t);
  });
  return b;
}

const misturaEstado = (a, b, k) => {
  if (!a) return b; if (!b) return a;
  const o = { ...a };
  for (const [ch, v] of Object.entries(b)) o[ch] = typeof v === 'number' && typeof a[ch] === 'number' ? MESMO(a[ch], v, k) : (k < 0.5 ? a[ch] : v);
  return o;
};

export function criarVideo({ tempos, w = 1080, h = 1920, laco = true, fonte: nomeFonte } = {}) {
  if (!tempos || !Array.isArray(tempos.planos) || !tempos.planos.length) throw new Error('tempos.json sem planos: rode npm run video -- tempos <nome>');
  const planos = tempos.planos.map((p) => ({ ...p }));
  const D = tempos.total ?? planos[planos.length - 1].fim;
  const mundo = grupo('mundo'), fundoMundo = grupo('fundo-mundo'), tela = grupo('tela');
  const pecas = {}, cenarios = {}, specs = {}, extras = [];
  let ordem = 0;

  // ---------------------------------------------------------------- PEÇAS
  // def: { familia, item, opcoes, camadas (padrão ['assunto']), largura (fração da largura da tela) | altura (fração da altura),
  //        u, v (posição padrão na tela, no zoom 1), z, giro (graus), espelhar, periodo (s, para medir a caixa), t0 (atraso do relógio) }
  async function peca(nome, def = {}) {
    if (pecas[nome]) throw new Error(`a peça "${nome}" já existe`);
    let fam;
    try { fam = (await import(`../ativos/${def.familia}.js`)).familia; } catch (e) { throw new Error(`peça "${nome}": a família "${def.familia}" não existe (veja INDICE.md)\n${e.message}`); }
    const it = fam.itens[def.item];
    if (!it) throw new Error(`peça "${nome}": o item "${def.item}" não existe na família ${def.familia}. Itens: ${Object.keys(fam.itens).join(', ')}`);
    const o = await it.criar(def.opcoes || {});
    if (def.camadas !== false && o.raiz) soCamadas(o, def.camadas || ['assunto']);
    const anim = o.animar || (() => {});
    // mede a caixa no laço inteiro da peça (ela anda e respira) e centra
    const caixa = new THREE.Box3(), periodo = def.periodo ?? 4;
    for (let t = 0; t <= periodo + 1e-9; t += 0.5) { anim(t); caixa.union(caixaVis(o.raiz)); }
    anim(0);
    if (caixa.isEmpty()) throw new Error(`peça "${nome}": ${def.familia}/${def.item} não tem nada visível com essas opções`);
    const c = caixa.getCenter(new THREE.Vector3()), s = caixa.getSize(new THREE.Vector3());
    const k = def.altura ? (def.altura * ALT0) / s.y : ((def.largura ?? 0.5) * LARG0) / s.x;
    const dentro = grupo('dentro', [o.raiz]); dentro.position.set(-c.x, -c.y, 0);
    const ajustada = grupo('ajustada', [dentro]); ajustada.scale.set(def.espelhar ? -k : k, k, k);
    if (def.giro) ajustada.rotation.z = (def.giro * Math.PI) / 180;
    const g = grupo('peca-' + nome, [ajustada]); g.visible = false;
    (def.fundo ? fundoMundo : mundo).add(g);
    pecas[nome] = { nome, def, o, anim, g, k, larg: s.x * k, alt: s.y * k, z: def.z ?? 0.3 + 0.01 * ordem++ };
    return pecas[nome];
  }

  // ---------------------------------------------------------------- CENÁRIO POR ATO
  // def: { fundo: ['#cima', '#baixo'] (cores na paleta original: seguem o humor), luz: 'anil'|'turquesa'|'laranja'|'magenta'|null
  //        ou { anil: 0.5, laranja: 0.5 }, luzEm: [u, v] (onde fica a luz, no zoom 1), humor: 'neutro'|'serio'|'tenso'|'fofinho' }
  function cenario(ato, def = {}) { cenarios[ato] = def; }

  // ---------------------------------------------------------------- PLANOS
  // def: { mostra: ['peca', ...] ou { peca: { u, v, escala, estado, estadoAte } }, camera: { alvo: 'peca' | [u, v], zoom, tela: [u, v] },
  //        placa: 'TEXTO' | { texto, de, ate } (de e ate em fração do plano) }
  function plano(id, def = {}) {
    if (!planos.some((p) => p.id === id)) throw new Error(`o plano "${id}" não está em tempos.json (planos: ${planos.map((p) => p.id).join(', ')})`);
    specs[id] = def;
  }

  async function cena() {
    for (const p of planos) if (!specs[p.id]) specs[p.id] = { mostra: [] }; // plano sem composição: só o cenário
    const fonte = await carregarFonte(nomeFonte);
    const SPEC = (pl) => specs[pl.id];
    const mostraDe = (pl) => { const m = SPEC(pl).mostra || []; return Array.isArray(m) ? Object.fromEntries(m.map((n) => [n, {}])) : m; };
    for (const pl of planos) for (const n of Object.keys(mostraDe(pl))) if (!pecas[n]) throw new Error(`o plano ${pl.id} mostra "${n}", mas essa peça não foi criada com v.peca('${n}', ...)`);
    const atoDe = (pl) => pl.ato || SPEC(pl).ato || '_';
    const posDe = (n, pl) => { const e = mostraDe(pl)[n] || {}, d = pecas[n].def; return [e.u ?? d.u ?? 0.5, e.v ?? d.v ?? 0.45, e.escala ?? 1]; };
    const indicePlano = (t) => { let i = 0; for (let k = 0; k < planos.length; k++) if (t >= planos[k].inicio - 1e-9) i = k; return i; };
    const planoEm = (t) => planos[indicePlano(t)];
    const runsDe = (pred) => { const r = []; let cur = null; planos.forEach((pl) => { if (pred(pl)) { if (cur) { cur.b = pl.fim; cur.pls.push(pl); } else { cur = { a: pl.inicio, b: pl.fim, pls: [pl] }; r.push(cur); } } else cur = null; }); return r; };
    const runEm = (runs, t) => runs.find((x) => t >= x.a - 1e-9 && t < x.b + 1e-9);
    const RUN = Object.fromEntries(Object.keys(pecas).map((n) => [n, runsDe((pl) => n in mostraDe(pl))]));
    const primeiro = planos[0];
    const voltaNoFim = (n, t) => laco && t >= D - DUR_FECHA && n in mostraDe(primeiro);
    const presDe = (n, t) => {
      const r = runEm(RUN[n], t);
      if (r && r.a < 1e-6 && r.b > D - 1e-6) return 1; // na tela o vídeo inteiro
      if (voltaNoFim(n, t)) return ease.voltaOut(lim((t - (D - DUR_FECHA)) / ENT)); // o que abre o vídeo volta no fim (laço)
      if (!r) return 0;
      const bEf = laco && r.b > D - 1e-6 ? D - DUR_FECHA : r.b;
      const ent = r.a < 1e-6 ? 1 : ease.voltaOut(lim((t - r.a) / ENT)), sai = ease.suave(lim((bEf - t) / SAI));
      return ent * sai;
    };
    const relogioDe = (n, t) => { // tempo da peça: desde que ela entrou; no fecho do laço, o relógio chega ao do quadro 0 em t = D
      const t0 = pecas[n].def.t0 || 0, r = runEm(RUN[n], t);
      if (r && r.a < 1e-6 && r.b > D - 1e-6) return t + t0;
      if (voltaNoFim(n, t)) return t - D + t0;
      return (r ? t - r.a : t) + t0;
    };
    const suav = (t, f) => { // valor por plano, suavizado através da emenda: o parâmetro não salta
      const i = indicePlano(t), pl = planos[i], v = f(pl), prev = planos[i - 1], next = planos[i + 1];
      if (v == null) return v;
      if (prev && t - pl.inicio < H_SUAVE) { const p = f(prev); if (p != null) return MESMO(p, v, ease.suave(0.5 + (t - pl.inicio) / (2 * H_SUAVE))); }
      if (next && pl.fim - t < H_SUAVE) { const q = f(next); if (q != null) return MESMO(v, q, ease.suave(0.5 - (pl.fim - t) / (2 * H_SUAVE))); }
      return v;
    };

    // ---- fundo em degradê (preso à tela) e luzes de trás (no mundo)
    const bgGeo = new THREE.PlaneGeometry(LARG0 * 1.6, ALT0 * 1.3, 1, 1), bgCor = new THREE.BufferAttribute(new Float32Array(12), 3);
    bgGeo.setAttribute('color', bgCor);
    const bgMesh = new THREE.Mesh(bgGeo, new THREE.MeshBasicMaterial({ vertexColors: true, depthWrite: false }));
    bgMesh.position.z = -150; bgMesh.name = 'fundo-do-ato'; tela.add(bgMesh);
    const poeFundo = (cima, baixo) => { const a = new THREE.Color(cima), b = new THREE.Color(baixo); for (const [i, c] of [[0, a], [1, a], [2, b], [3, b]]) bgCor.setXYZ(i, c.r, c.g, c.b); bgCor.needsUpdate = true; };
    const FAM_AMB = (await import('../ativos/ambientes.js')).familia.itens;
    const usaLuz = Object.values(cenarios).some((c) => c.luz) || !Object.keys(cenarios).length;
    const luzes = {};
    if (usaLuz) for (const cor of LUZES) {
      const pl = await FAM_AMB['palco-de-luz'].criar({ cor });
      soCamadas(pl, ['fundo']);
      const g = grupo('luz-' + cor, [pl.raiz], { z: -3 }); g.visible = false; mundo.add(g); luzes[cor] = { g, o: pl };
    }
    const FUNDO_PADRAO = [COR.anil.sombra, naPaleta('#0B0A3A')];
    const ambienteDe = (ato) => {
      const c = cenarios[ato] || {};
      const f = c.fundo ? c.fundo.map((x) => naPaleta(x)) : FUNDO_PADRAO;
      const luz = c.luz === null ? {} : typeof c.luz === 'string' ? { [c.luz]: 1 } : c.luz || { anil: 1 };
      return { cima: f[0], baixo: f[1] ?? f[0], luz, luzEm: c.luzEm || [0.5, 0.42] };
    };
    const mixAmb = (a, b, k) => { const luz = {}; for (const c of new Set([...Object.keys(a.luz), ...Object.keys(b.luz)])) luz[c] = MESMO(a.luz[c] || 0, b.luz[c] || 0, k); return { cima: mistura(a.cima, b.cima, k), baixo: mistura(a.baixo, b.baixo, k), luz, luzEm: [MESMO(a.luzEm[0], b.luzEm[0], k), MESMO(a.luzEm[1], b.luzEm[1], k)] }; };
    const ambienteEm = (t) => {
      const i = indicePlano(t), pl = planos[i], prev = planos[i - 1], next = planos[i + 1];
      let am = ambienteDe(atoDe(pl));
      if (prev && atoDe(prev) !== atoDe(pl) && t - pl.inicio < H_SUAVE) am = mixAmb(ambienteDe(atoDe(prev)), am, ease.suave(0.5 + (t - pl.inicio) / (2 * H_SUAVE)));
      else if (next && atoDe(next) !== atoDe(pl) && pl.fim - t < H_SUAVE) am = mixAmb(am, ambienteDe(atoDe(next)), ease.suave(0.5 - (pl.fim - t) / (2 * H_SUAVE)));
      if (laco && t >= D - DUR_FECHA) am = mixAmb(am, ambienteDe(atoDe(primeiro)), ease.suave(lim((t - (D - DUR_FECHA)) / DUR_FECHA)));
      return am;
    };

    // ---- placas de texto (presas à tela)
    const placas = new Map();
    const placaDe = (txt) => {
      if (!placas.has(txt)) { const p = placaDeTexto(fonte, txt, { larguraMax: 0.74 * LARG0, cor: COR.branco.base, corSombra: COR.anil.sombra, corFundo: COR.grafite.base }); p.g.visible = false; p.g.position.set(0, (0.5 - PLACA_V) * ALT0, 5); tela.add(p.g); placas.set(txt, p); }
      return placas.get(txt);
    };
    const placaSpec = (pl) => { const p = SPEC(pl).placa; if (!p) return null; return typeof p === 'string' ? { texto: p, de: 0, ate: 1 } : Array.isArray(p) ? { texto: p[0], de: p[1] ?? 0, ate: p[2] ?? 1 } : { de: 0, ate: 1, ...p }; };
    for (const pl of planos) { const ps = placaSpec(pl); if (ps) placaDe(ps.texto); }

    // ---- câmera: cada plano tem uma composição (alvo, ponto da tela, zoom); planos seguidos com a mesma composição dividem um repouso
    const camDe = (pl) => {
      const c = SPEC(pl).camera || {};
      const mostra = Object.keys(mostraDe(pl));
      const alvo = c.alvo ?? (mostra.length ? mostra[0] : [0.5, 0.45]);
      let ax, ay;
      if (Array.isArray(alvo)) [ax, ay] = naTela(alvo[0], alvo[1]);
      else { if (!pecas[alvo]) throw new Error(`plano ${pl.id}: a câmera mira "${alvo}", que não é uma peça`); const [u, v] = posDe(alvo, pl); [ax, ay] = naTela(u, v); }
      const [tu, tv] = c.tela || (Array.isArray(alvo) ? alvo : [0.5, 0.42]);
      return { ax, ay, u: tu, v: tv, alt: ALT0 / (c.zoom || 1) };
    };
    const comp = (pl) => { const c = camDe(pl); return [c.ax, c.ay, c.u, c.v, c.alt].map((x) => x.toFixed(4)).join(':'); };
    const bez = (x1, y1, x2, y2) => (u) => {
      u = clamp(u); if (u <= 0) return 0; if (u >= 1) return 1;
      let lo = 0, hi = 1, sb = u;
      for (let i = 0; i < 32; i++) { const x = 3 * (1 - sb) * (1 - sb) * sb * x1 + 3 * (1 - sb) * sb * sb * x2 + sb * sb * sb; if (Math.abs(x - u) < 1e-7) break; if (x < u) lo = sb; else hi = sb; sb = (lo + hi) / 2; }
      return 3 * (1 - sb) * (1 - sb) * sb * y1 + 3 * (1 - sb) * sb * sb * y2 + sb * sb * sb;
    };
    const estadoCam = (ax, ay, u, v, alt) => ({ cx: ax - (u - 0.5) * alt * ASP, cy: ay + (v - 0.5) * alt, la: Math.log(alt) });
    const tamMov = (S, T) => Math.abs(T.la - S.la) + Math.hypot(T.cx - S.cx, T.cy - S.cy) / Math.exp((S.la + T.la) / 2);
    const dirMov = (S, T) => { const hh = Math.exp((S.la + T.la) / 2), ww = [(T.cx - S.cx) / hh, (T.cy - S.cy) / hh, T.la - S.la], n = Math.hypot(...ww) || 1; return ww.map((x) => x / n); };
    const grupos = [];
    planos.forEach((pl) => { const g = grupos[grupos.length - 1]; if (g && comp(g.pls[0]) === comp(pl)) g.pls.push(pl); else grupos.push({ pls: [pl] }); });
    const laDe = (g) => Math.log(camDe(g.pls[0]).alt);
    grupos.forEach((g, j) => { // o repouso continua no sentido da viagem vizinha maior: sem inversão, a câmera não para na emenda
      const pre = j > 0 ? laDe(g) - laDe(grupos[j - 1]) : 0, pos = j < grupos.length - 1 ? laDe(grupos[j + 1]) - laDe(g) : laDe(grupos[0]) - laDe(g);
      const m = Math.abs(pre) >= Math.abs(pos) ? pre : pos;
      g.d = Math.abs(m) < 0.02 ? (j % 2 ? -1 : 1) : (m > 0 ? -1 : 1);
    });
    const montarCamera = (amp) => {
      const chaves = grupos.map((g, i) => { const c = camDe(g.pls[0]); return { g, A: estadoCam(c.ax, c.ay, c.u, c.v, c.alt * Math.exp(g.d * amp(i))), B: estadoCam(c.ax, c.ay, c.u, c.v, c.alt * Math.exp(-g.d * amp(i))) }; });
      const durV = chaves.map((k, i) => (i === 0 ? 0 : clamp(0.4 + 0.6 * tamMov(chaves[i - 1].B, k.A), 0.4, 1.1)));
      const trechos = [];
      const fimRep = laco ? D - DUR_FECHA : D;
      chaves.forEach((k, i) => {
        const prox = chaves[i + 1];
        const arr = i === 0 ? 0 : k.g.pls[0].inicio + durV[i] / 2;
        const dep = i === chaves.length - 1 ? fimRep : prox.g.pls[0].inicio - durV[i + 1] / 2;
        trechos.push({ tipo: 'repouso', i, t0: arr, t1: Math.max(dep, arr + 0.05), S: k.A, T: k.B });
        if (i < chaves.length - 1) trechos.push({ tipo: 'viagem', i: i + 1, t0: Math.max(dep, arr + 0.05), t1: prox.g.pls[0].inicio + durV[i + 1] / 2, S: k.B, T: prox.A });
        else if (laco) trechos.push({ tipo: 'viagem', i: 0, t0: Math.max(dep, arr + 0.05), t1: D, S: k.B, T: chaves[0].A });
      });
      trechos.forEach((g) => { g.d = Math.max(g.t1 - g.t0, 1e-3); g.M = tamMov(g.S, g.T); g.v = g.M / g.d; g.mexe = g.M >= 0.01; g.dir = dirMov(g.S, g.T); });
      return { chaves, durV, trechos };
    };
    let { chaves, durV, trechos } = montarCamera(() => 0.002);
    { const amps = chaves.map((_, i) => { const r = trechos.find((x) => x.tipo === 'repouso' && x.i === i); return clamp((V_REPOUSO * (r ? r.t1 - r.t0 : 1)) / 2, 0.003, 0.09); }); ({ chaves, durV, trechos } = montarCamera((i) => amps[i])); }
    const cos3 = (x, y) => x.dir[0] * y.dir[0] + x.dir[1] * y.dir[1] + x.dir[2] * y.dir[2];
    trechos.forEach((g, j) => {
      if (g.tipo === 'repouso') { g.onda = (u) => clamp(u); return; }
      const q = trechos[(j - 1 + trechos.length) % trechos.length], nx = trechos[(j + 1) % trechos.length];
      let s0 = g.mexe && q.mexe ? (q.v * g.d / g.M) * clamp(0.5 + 0.5 * cos3(q, g)) : 0, s1 = g.mexe && nx.mexe ? (nx.v * g.d / g.M) * clamp(0.5 + 0.5 * cos3(g, nx)) : 0;
      s0 = clamp(s0, 0, 2.6); s1 = clamp(s1, 0, 2.6);
      const i0 = s0 < 0.15 ? 0.86 : 0.3, i1 = s1 < 0.15 ? 0.86 : 0.3;
      g.onda = bez(i0, clamp(s0 * i0, 0, 1), 1 - i1, clamp(1 - s1 * i1, 0, 1));
    });
    const camera = (t) => {
      t = clamp(t, 0, D);
      const g = trechos.find((x) => t >= x.t0 && t < x.t1) || trechos[trechos.length - 1], e = g.onda((t - g.t0) / g.d);
      return { plano: planoEm(t), alt: Math.exp(MESMO(g.S.la, g.T.la, e)), cx: MESMO(g.S.cx, g.T.cx, e), cy: MESMO(g.S.cy, g.T.cy, e), viagem: g.tipo === 'viagem' };
    };

    // ---- o instante t
    let ultima = null, pres = {};
    const animar = (t) => {
      const cam = camera(t), pl = cam.plano, tl = t - pl.inicio, dur = Math.max(pl.fim - pl.inicio, 1e-3), f = lim(tl / dur);
      ultima = cam;
      const zoom = ALT0 / cam.alt;
      mundo.scale.setScalar(zoom); mundo.position.set(-cam.cx * zoom, -cam.cy * zoom, 0);
      const zf = Math.pow(zoom, 0.4); fundoMundo.scale.setScalar(zf); fundoMundo.position.set(-cam.cx * zf * 0.4, -cam.cy * zf * 0.4, 0); // fundo com paralaxe: anda e aproxima menos
      // cenário
      const am = ambienteEm(t);
      poeFundo(am.cima, am.baixo);
      const [lx, ly] = naTela(am.luzEm[0], am.luzEm[1]);
      for (const [cor, L] of Object.entries(luzes)) { const wl = am.luz[cor] || 0; L.g.visible = wl > 0.01; L.g.position.set(lx, ly - 0.3, -3); L.g.scale.setScalar(2.2 * Math.max(Math.pow(wl, 0.7), 1e-4)); if (L.g.visible && L.o.animar) L.o.animar(t); }
      // peças
      pres = {};
      for (const [n, P] of Object.entries(pecas)) {
        const pr = presDe(n, t); pres[n] = pr;
        P.g.visible = pr > 0;
        if (!P.g.visible) continue;
        const naCena = (q) => (n in mostraDe(q) ? posDe(n, q) : null);
        const fim = voltaNoFim(n, t) && !(n in mostraDe(pl)) ? posDe(n, primeiro) : null; // voltando no fim: já no lugar do primeiro plano
        const u = fim ? fim[0] : suav(t, (q) => naCena(q)?.[0]) ?? P.def.u ?? 0.5, v = fim ? fim[1] : suav(t, (q) => naCena(q)?.[1]) ?? P.def.v ?? 0.45, esc = fim ? fim[2] : suav(t, (q) => naCena(q)?.[2]) ?? 1;
        const [x, y] = naTela(u, v);
        P.g.position.set(x, y, P.z);
        P.g.scale.setScalar(Math.max(pr * esc, 1e-4));
        const e = mostraDe(pl)[n] || {};
        const estado = e.estadoAte ? misturaEstado(e.estado, e.estadoAte, ease.inOut(f)) : e.estado;
        P.anim(relogioDe(n, t), estado);
      }
      // placas: entram depois de a câmera chegar e saem antes de ela partir
      placas.forEach((p) => { p.g.visible = false; });
      const ps = placaSpec(pl);
      if (ps) {
        const p = placaDe(ps.texto);
        const iG = chaves.findIndex((k) => k.g.pls.includes(pl)), rep = trechos.find((x) => x.tipo === 'repouso' && x.i === iG);
        const cheg = rep ? Math.max(rep.t0, pl.inicio) : pl.inicio, parte = rep ? Math.min(rep.t1, pl.fim) : pl.fim;
        const ti = Math.max(pl.inicio + ps.de * dur, cheg + 0.04), tf = Math.min(pl.inicio + ps.ate * dur, parte);
        const kp = t < ti || t > tf ? 0 : ease.voltaOut(lim((t - ti) / 0.25)) * ease.suave(lim((tf - t) / 0.12));
        if (kp > 0) { p.g.visible = true; p.g.scale.setScalar(Math.max(p.k0 * kp, 1e-4)); }
      }
      for (const fn of extras) fn(t, { plano: pl, f, tl, cam, pres, pecas });
    };
    animar(0);

    // ---- o que a legenda precisa saber: há texto da cena na tela agora?
    const textoNaTela = () => [...placas.values()].some((p) => p.g.visible && p.g.scale.x > 0.2 * p.k0);
    // ---- o melhor instante de cada plano para a folha de quadros: o meio do repouso da câmera (depois de a peça entrar)
    const momentos = () => Object.fromEntries(planos.map((pl) => {
      const w2 = trechos.filter((g) => g.tipo === 'repouso' && g.t1 > pl.inicio && g.t0 < pl.fim).map((g) => [Math.max(g.t0, pl.inicio), Math.min(g.t1, pl.fim)]).sort((a, b) => (b[1] - b[0]) - (a[1] - a[0]))[0];
      const [a, b] = w2 || [pl.inicio, pl.fim];
      const ps = placaSpec(pl);
      let tm = a + 0.6 * (b - a);
      if (ps) tm = Math.min(Math.max(tm, pl.inicio + ps.de * (pl.fim - pl.inicio) + 0.35), b - 0.02); // com placa: o instante em que ela já está inteira
      return [pl.id, +clamp(tm, pl.inicio + Math.min(0.35, (pl.fim - pl.inicio) / 2), pl.fim - 0.02).toFixed(3)];
    }));
    // ---- diagnóstico: peças dentro das margens e fora da faixa da legenda, nos repousos da câmera
    const aTela = (b) => ({ u0: 0.5 + b.min.x / LARG0, u1: 0.5 + b.max.x / LARG0, v0: 0.5 - b.max.y / ALT0, v1: 0.5 - b.min.y / ALT0 });
    const cruza = (a, b) => a.u0 < b.u1 && a.u1 > b.u0 && a.v0 < b.v1 && a.v1 > b.v0;
    const diagnosticar = ({ passo = 0.25 } = {}) => {
      const v = [], rel = [];
      let n = 0;
      const vistos = new Set();
      for (let t = 0.02; t < D - 0.01; t += passo) {
        animar(t); n++;
        const cam = ultima, pl = cam.plano;
        if (cam.viagem) continue;
        const r = `t=${t.toFixed(2)} ${pl.id}`;
        const leg = !textoNaTela() && (tempos.legenda || []).find((q) => t >= q.t0 && t < q.t1);
        const legBox = leg ? { u0: 0.5 - leg.larg / 2, u1: 0.5 + leg.larg / 2, v0: (leg.v ?? LEG_V) - LEG_MEIA + 0.01, v1: (leg.v ?? LEG_V) + LEG_MEIA - 0.01 } : null;
        for (const [nome, P] of Object.entries(pecas)) {
          if (!P.g.visible || Math.abs(pres[nome] - 1) > 0.02 || P.def.fundo || P.def.livre) continue;
          const b = caixaVis(P.g); if (b.isEmpty()) continue;
          const s = aTela(b), k = `${pl.id}:${nome}`;
          const ver = (cond, tipo, msg) => { if (cond && !vistos.has(k + tipo)) { vistos.add(k + tipo); v.push(`${r}: ${nome} ${msg}`); } }; // um aviso de cada tipo por plano e peça
          ver(s.u1 > MARGEM.dir + 0.005, 'dir', `passa da margem direita (u até ${s.u1.toFixed(2)}, limite ${MARGEM.dir}): afaste a câmera (zoom menor) ou mude a peça de lugar`);
          ver(s.u0 < MARGEM.esq, 'esq', `sai pela esquerda (u de ${s.u0.toFixed(2)})`);
          ver(s.v0 < MARGEM.topo, 'topo', `entra na margem de cima (v de ${s.v0.toFixed(2)}, limite ${MARGEM.topo})`);
          ver(s.v1 > MARGEM.base, 'base', `entra na faixa da interface embaixo (v até ${s.v1.toFixed(2)}, limite ${MARGEM.base})`);
          ver(legBox && cruza(s, legBox), 'leg', `fica embaixo da legenda "${leg && leg.texto}" (suba a peça ou diminua o zoom)`);
        }
      }
      for (const pl of planos) rel.push(`${pl.id}: ${pl.inicio.toFixed(2)}-${pl.fim.toFixed(2)} s, mostra ${Object.keys(mostraDe(pl)).join(', ') || '(só o cenário)'}${placaSpec(pl) ? `, placa "${placaSpec(pl).texto}"` : ''}`);
      animar(0);
      return { amostras: n, violacoes: v, relatorio: rel };
    };
    // ---- humor por ato (a paleta troca na página: o render reabre a página em cada trecho)
    let humores = null;
    if (Object.values(cenarios).some((c) => c.humor)) {
      humores = [];
      let atual;
      for (const pl of planos) { const hm = (cenarios[atoDe(pl)] || {}).humor || 'neutro'; if (hm !== atual) { humores.push([pl.inicio, hm]); atual = hm; } }
    }
    const raiz = grupo('video', [fundoMundo, mundo, tela]);
    return { raiz, animar, duracao: D, enquadre: { cx: 0, cy: 0, altura: ALT0 }, fundo: COR.anil.sombra, humores, diagnosticar, textoNaTela, momentos };
  }

  return { peca, cenario, plano, cena, mundo, tela, pecas, aCadaQuadro: (fn) => extras.push(fn), naTela, ALT0, LARG0 };
}
