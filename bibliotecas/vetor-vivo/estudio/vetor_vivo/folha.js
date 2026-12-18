// Folha de contato de uma família de ativos: renderiza cada item (e cada variante e cada instante de animação) numa célula
// com câmera ortográfica enquadrada pela caixa do ativo, e AUDITA cada célula (vazia? cortada na borda?).
// Uso: folha.html?familia=cidades  (ver folha.mjs). O módulo ativos/<familia>.js exporta `familia` (ver CONTRATO.md).
import * as THREE from 'three';
import { FUNDO } from './kit/cor.js';
import { soCamadas } from './kit/camadas.js';

const FUNDOS = {
  noite: [FUNDO.noite, FUNDO.abismo],
  violeta: [FUNDO.violeta, FUNDO.noite],
  dia: [FUNDO.dia, FUNDO.aurora],
  claro: [FUNDO.papel, '#DDD6F7'],
};
const TEXTURAS = {};
function texturaFundo(nome) {
  if (TEXTURAS[nome]) return TEXTURAS[nome];
  const [c0, c1] = FUNDOS[nome] || FUNDOS.noite;
  const c = document.createElement('canvas');
  c.width = 4; c.height = 256;
  const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, c0); gr.addColorStop(1, c1);
  g.fillStyle = gr; g.fillRect(0, 0, 4, 256);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return (TEXTURAS[nome] = t);
}

// Caixa de enquadramento do ativo: ignora o que se marca com userData.semEnquadrar (halo, bokeh, nuvem, pontilhado instanciado),
// que de outro modo faria o assunto ficar minúsculo na célula.
function caixaDe(raiz) {
  raiz.updateMatrixWorld(true);
  const b = new THREE.Box3(), t = new THREE.Box3();
  raiz.traverse((o) => {
    if (!o.isMesh || o.userData.semEnquadrar || o.isInstancedMesh) return;
    if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
    t.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld);
    b.union(t);
  });
  return b;
}

// ENCAIXE de uma peça num fundo (estudo de cor). A silhueta exata vem de um render à parte (mascara): mesma cena e câmera, cada
// material clonado em branco chapado (o recorte por stencil continua valendo), fundo preto; o que é aditivo ou mais transparente que
// 50% (brilho, sombra de contato, fumaça, vidro fino) fica de fora: a pergunta é se o CORPO da peça se separa do fundo.
//   borda: mediana do ΔE (Lab, 1976) entre a cor 1 px DENTRO do contorno e a do fundo 4 px FORA dele (nas 4 direções): quanto o
//          contorno se separa do fundo. Abaixo de ~15 a borda se dissolve;
//   razao: mediana da razão de luminância (WCAG) nos mesmos pares: abaixo de 1,5 a peça só se separa pela cor, não pela luz;
//   some:  fração da silhueta cuja cor final fica a menos de ΔE 10 do fundo vazio no mesmo pixel (partes que somem no fundo);
//   separa: fração do contorno com ΔE > 20. É a que decide se a silhueta se lê: o pneu escuro de um carro some no fundo escuro e
//          puxa a mediana para baixo, mas o resto do contorno separa (separa alto) e o carro se lê bem.
function lab(r, g, b) {
  const f = (c) => { c /= 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
  const R = f(r), G = f(g), B = f(b);
  const X = (0.4124 * R + 0.3576 * G + 0.1805 * B) / 0.95047, Y = 0.2126 * R + 0.7152 * G + 0.0722 * B, Z = (0.0193 * R + 0.1192 * G + 0.9505 * B) / 1.08883;
  const h = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  return [116 * h(Y) - 16, 500 * (h(X) - h(Y)), 200 * (h(Y) - h(Z)), Y];
}
function mascara(raiz, renderer, cena, cam, w, h, lerPixels) {
  const trocas = [];
  raiz.traverse((o) => {
    if (!o.isMesh || !o.material || Array.isArray(o.material)) return;
    const m0 = o.material, m = m0.clone(), ic = o.instanceColor || null;
    if (m0.blending === THREE.AdditiveBlending || (m0.transparent && m0.opacity < 0.5)) m.visible = false; // brilho, sombra de contato, fumaça e vidro fino não são o corpo da peça
    else if (m.color) { m.color = new THREE.Color(1, 1, 1); m.map = null; m.vertexColors = false; }
    if (ic) o.instanceColor = null;
    trocas.push([o, m0, ic]); o.material = m;
  });
  const bg = cena.background; cena.background = new THREE.Color(0, 0, 0);
  renderer.render(cena, cam);
  const px = lerPixels(w, h);
  cena.background = bg;
  for (const [o, m0, ic] of trocas) { o.material.dispose(); o.material = m0; if (ic) o.instanceColor = ic; }
  const M = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) M[i] = px[i * 4] + px[i * 4 + 1] + px[i * 4 + 2] > 90 ? 1 : 0;
  return M;
}
function medirEncaixe(com, base, M, w, h) {
  const dE = [], razoes = []; let n = 0, some = 0;
  const L = (i) => lab(com[i * 4], com[i * 4 + 1], com[i * 4 + 2]);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x; if (!M[i]) continue;
    n++;
    const a = L(i), b = lab(base[i * 4], base[i * 4 + 1], base[i * 4 + 2]);
    if (Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < 10) some++;
    // par de contorno: (x, y) é o último pixel de peça antes do fundo (serrilhado, meio a meio); a amostra de DENTRO é 1 px para trás
    // (com mais 1 px de peça atrás dela) e a de FORA é 4 px adiante (com 3 px adiante também já fundo)
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x1 = x + dx, y1 = y + dy, xi = x - dx, yi = y - dy, xj = x - 2 * dx, yj = y - 2 * dy, x3 = x + 3 * dx, y3 = y + 3 * dy, x4 = x + 4 * dx, y4 = y + 4 * dy;
      if (x4 < 0 || y4 < 0 || x4 >= w || y4 >= h || xj < 0 || yj < 0 || xj >= w || yj >= h) continue;
      if (M[y1 * w + x1] || !M[yi * w + xi] || !M[yj * w + xj] || M[y3 * w + x3] || M[y4 * w + x4]) continue;
      const d = L(yi * w + xi), f = L(y4 * w + x4);
      dE.push(Math.hypot(d[0] - f[0], d[1] - f[1], d[2] - f[2]));
      razoes.push((Math.max(d[3], f[3]) + 0.05) / (Math.min(d[3], f[3]) + 0.05));
    }
  }
  const med = (v) => { if (!v.length) return 0; const o = [...v].sort((p, q) => p - q); return o[Math.floor(o.length / 2)]; };
  const separa = dE.length ? dE.filter((d) => d > 20).length / dE.length : 0;
  return { borda: Math.round(med(dE) * 10) / 10, razao: Math.round(med(razoes) * 100) / 100, some: n ? Math.round((some / n) * 1000) / 1000 : 0, separa: Math.round(separa * 100) / 100, area: Math.round((n / (w * h)) * 1000) / 1000 };
}

export async function montarFolha(canvas, nomeFamilia, { largura = 1680, celula = 280, itens = null, camadas = null, fundo = null, uma = false, encaixe = false, silhueta = false } = {}) {
  // camadas: lista (kit/camadas.js) para mostrar só parte do item (ex.: ['assunto']); fundo: força o fundo da célula ('noite', 'violeta', 'dia', 'claro')
  // uma: só a 1ª variante no 1º instante de cada item (varreduras rápidas); encaixe: mede o encaixe da peça no fundo em cada célula (medirEncaixe)
  // silhueta: a célula sai como a MÁSCARA da peça (branco no preto, a mesma do encaixe), sem rótulo: para comparar com uma prancha
  const mod = await import(`./ativos/${nomeFamilia}.js`);
  const fam = mod.familia;
  if (!fam || !fam.itens) throw new Error(`ativos/${nomeFamilia}.js precisa exportar "familia" com "itens" (ver CONTRATO.md)`);

  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, stencil: true }); // stencil: recortar() em kit/detalhe.js
  renderer.setPixelRatio(1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const MARG = 16, TOPO = 64, CAB = 56, GAP = 8;
  const blocos = [];
  for (const [id, item] of Object.entries(fam.itens)) {
    if (itens && !itens.includes(id)) continue; // --item a,b: só estes itens (para olhar de perto sem a folha inteira)
    const [cw, ch] = item.celula || [celula, celula];
    const variantes = (item.variantes && item.variantes.length ? item.variantes : [{}]).slice(0, uma ? 1 : undefined);
    const quadros = (item.quadros && item.quadros.length ? item.quadros : [0]).slice(0, uma ? 1 : undefined);
    const cols = Math.max(1, Math.floor((largura - 2 * MARG + GAP) / (cw + GAP)));
    const total = variantes.length * quadros.length;
    blocos.push({ id, item, cw, ch, variantes, quadros, cols, alt: CAB + Math.ceil(total / cols) * (ch + GAP) });
  }
  const altura = TOPO + blocos.reduce((a, b) => a + b.alt + 14, 0) + MARG;
  canvas.width = largura;
  canvas.height = altura;
  const g = canvas.getContext('2d');
  g.fillStyle = '#07061C';
  g.fillRect(0, 0, largura, altura);
  g.fillStyle = '#F4F1FF';
  g.font = 'bold 30px "Helvetica Neue", Arial, sans-serif';
  g.fillText(`${fam.nome || fam.id}  ·  ${Object.keys(fam.itens).length} itens`, MARG, 40);

  const relatorio = { familia: fam.id || nomeFamilia, celulas: 0, itens: Object.keys(fam.itens).length, vazias: [], cortadas: [], erros: [], posicoes: [] };
  const off = document.createElement('canvas');
  const og = off.getContext('2d', { willReadFrequently: true });
  const lerPixels = (cw, ch) => {
    off.width = cw; off.height = ch;
    og.drawImage(renderer.domElement, 0, 0);
    return og.getImageData(0, 0, cw, ch).data;
  };

  let y = TOPO;
  for (const b of blocos) {
    g.fillStyle = '#F4F1FF';
    g.font = 'bold 22px "Helvetica Neue", Arial, sans-serif';
    g.fillText(b.id, MARG, y + 24);
    g.fillStyle = '#A9A3D9';
    g.font = '15px "Helvetica Neue", Arial, sans-serif';
    g.fillText((b.item.descricao || '').slice(0, 170), MARG, y + 46);

    let idx = 0;
    for (let vi = 0; vi < b.variantes.length; vi++) {
      let obj = null, caixa = null;
      try {
        obj = await b.item.criar(b.variantes[vi]);
        caixa = new THREE.Box3();
        for (const t of b.quadros) {
          if (obj.animar) obj.animar(t);
          obj.raiz.updateMatrixWorld(true);
          caixa.union(caixaDe(obj.raiz));
        }
        // a caixa sai do item inteiro, ANTES de tirar camadas: o enquadramento fica igual em todos os modos e o cenário sozinho também aparece
        if (camadas) soCamadas(obj, camadas);
        if (b.item.enquadrar) {
          const [x0, y0, x1, y1] = b.item.enquadrar;
          caixa = new THREE.Box3(new THREE.Vector3(x0, y0, -50), new THREE.Vector3(x1, y1, 50));
        }
      } catch (e) {
        relatorio.erros.push(`${b.id}[v${vi}]: ${e && e.message ? e.message : e}`);
      }
      for (const t of b.quadros) {
        const col = idx % b.cols, lin = Math.floor(idx / b.cols);
        const x = MARG + col * (b.cw + GAP), yy = y + CAB + lin * (b.ch + GAP);
        idx++;
        relatorio.celulas++;
        const rotulo = `${b.id} v${vi}${b.quadros.length > 1 ? ' t=' + Number(t.toFixed(2)) : ''}`;
        const pos = { item: b.id, variante: vi, t, rotulo, x, y: yy, w: b.cw, h: b.ch, cobertura: 0 };
        relatorio.posicoes.push(pos);
        const cena = new THREE.Scene();
        cena.background = texturaFundo(fundo || b.variantes[vi].fundoFolha || b.item.fundo || 'noite'); // fundoFolha: a variante pede outro fundo (versão clara de um ambiente)
        renderer.setSize(b.cw, b.ch, false);
        const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, -200, 200);
        renderer.render(cena, cam);
        const base = lerPixels(b.cw, b.ch);
        if (!obj || caixa.isEmpty()) {
          g.drawImage(off, x, yy);
          g.strokeStyle = '#F2384A'; g.lineWidth = 3;
          g.strokeRect(x + 1.5, yy + 1.5, b.cw - 3, b.ch - 3);
          relatorio.vazias.push(rotulo);
          continue;
        }
        if (obj.animar) obj.animar(t);
        cena.add(obj.raiz);
        const aspecto = b.cw / b.ch, c = caixa.getCenter(new THREE.Vector3()), s = caixa.getSize(new THREE.Vector3());
        const meiaH = Math.max((s.y * 1.12) / 2, (s.x * 1.12) / (2 * aspecto), 1e-3);
        cam.left = c.x - meiaH * aspecto; cam.right = c.x + meiaH * aspecto; cam.top = c.y + meiaH; cam.bottom = c.y - meiaH;
        cam.updateProjectionMatrix();
        renderer.render(cena, cam);
        const com = lerPixels(b.cw, b.ch);
        let diferentes = 0, naBorda = false;
        for (let py = 0; py < b.ch; py++) {
          for (let px = 0; px < b.cw; px++) {
            const k = (py * b.cw + px) * 4;
            if (Math.abs(com[k] - base[k]) + Math.abs(com[k + 1] - base[k + 1]) + Math.abs(com[k + 2] - base[k + 2]) > 18) {
              diferentes++;
              if (px < 2 || py < 2 || px >= b.cw - 2 || py >= b.ch - 2) naBorda = true;
            }
          }
        }
        const cobertura = diferentes / (b.cw * b.ch);
        pos.cobertura = cobertura;
        g.drawImage(off, x, yy);
        // o encaixe renderiza a máscara no mesmo canvas de leitura: só depois de a célula colorida ir para a folha
        if (encaixe) Object.assign(pos, medirEncaixe(com, base, mascara(obj.raiz, renderer, cena, cam, b.cw, b.ch, lerPixels), b.cw, b.ch));
        if (silhueta) { mascara(obj.raiz, renderer, cena, cam, b.cw, b.ch, lerPixels); g.drawImage(off, x, yy); } // o canvas de leitura ficou com a máscara
        else {
          g.fillStyle = 'rgba(244,241,255,0.78)';
          g.font = '12px "Helvetica Neue", Arial, sans-serif';
          g.fillText(rotulo, x + 6, yy + 15);
        }
        // "cortada na borda" vale só para o ASSUNTO: esconde halo, bokeh e nuvem (userData.semEnquadrar), que se estendem de propósito
        let naBordaSujeito = naBorda;
        const ocultos = [];
        obj.raiz.traverse((o) => { if (o.userData && o.userData.semEnquadrar && o.visible) { o.visible = false; ocultos.push(o); } });
        if (ocultos.length) {
          renderer.render(cena, cam);
          const so = lerPixels(b.cw, b.ch);
          naBordaSujeito = false;
          for (let py = 0; py < b.ch && !naBordaSujeito; py++) {
            for (let px = 0; px < b.cw; px++) {
              if (!(px < 2 || py < 2 || px >= b.cw - 2 || py >= b.ch - 2)) { px = Math.max(px, b.cw - 3); continue; }
              const k = (py * b.cw + px) * 4;
              if (Math.abs(so[k] - base[k]) + Math.abs(so[k + 1] - base[k + 1]) + Math.abs(so[k + 2] - base[k + 2]) > 18) { naBordaSujeito = true; break; }
            }
          }
          ocultos.forEach((o) => { o.visible = true; });
        }
        if (cobertura < 0.002) {
          relatorio.vazias.push(rotulo);
          g.strokeStyle = '#F2384A'; g.lineWidth = 3;
          g.strokeRect(x + 1.5, yy + 1.5, b.cw - 3, b.ch - 3);
        } else if (naBordaSujeito && !b.item.enquadrar) {
          relatorio.cortadas.push(rotulo);
        }
        cena.remove(obj.raiz);
      }
    }
    y += b.alt + 14;
  }
  renderer.dispose();
  return { canvas, relatorio };
}
