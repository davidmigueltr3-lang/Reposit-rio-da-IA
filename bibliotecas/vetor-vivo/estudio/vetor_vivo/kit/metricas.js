// Métrica de DETALHE de uma imagem (a meta de acabamento em números). O mesmo código mede os quadros da referência e as
// nossas folhas, para a comparação ser justa (mesmo método, mesmo tamanho). Pura: só recebe pixels RGB, roda no Node.
//
//   regioes  quantas regiões de cor chapada (4-vizinhança, cor quantizada a 4 bits/canal) com área >= 0,02% da imagem.
//            Em arte vetorial chapada, uma região é, na prática, uma forma visível. É o melhor proxy de "quantas peças".
//   cores    quantas cores distintas (4 bits/canal) cobrem >= 0,1% da imagem.
//   bordas   fração de pixels com gradiente de luminância forte (Sobel): o quanto a imagem é "recortada" em peças.
//
// Limites (declarados, não escondidos): degradês suaves viram faixas na quantização e somam regiões nos dois lados; o JPEG/H.264
// da referência acrescenta ruído nas bordas. Por isso o número vale para comparar ordem de grandeza e tendência, não para o
// último dígito.

export function metricas(rgb, w, h) {
  const n = w * h;
  const q = new Uint16Array(n), luma = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const r = rgb[i * 3], g = rgb[i * 3 + 1], b = rgb[i * 3 + 2];
    q[i] = ((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4);
    luma[i] = 0.299 * r + 0.587 * g + 0.114 * b;
  }
  // cores
  const cont = new Map();
  for (let i = 0; i < n; i++) cont.set(q[i], (cont.get(q[i]) || 0) + 1);
  let cores = 0;
  for (const c of cont.values()) if (c >= n * 0.001) cores++;
  // regiões (componentes conexos de mesma cor quantizada)
  const minArea = Math.max(8, Math.round(n * 0.0002));
  const visto = new Uint8Array(n), pilha = new Int32Array(n);
  let regioes = 0, areaTotal = 0;
  for (let i = 0; i < n; i++) {
    if (visto[i]) continue;
    const cor = q[i];
    let topo = 0, area = 0;
    pilha[topo++] = i;
    visto[i] = 1;
    while (topo) {
      const p = pilha[--topo];
      area++;
      const x = p % w, y = (p / w) | 0;
      if (x > 0 && !visto[p - 1] && q[p - 1] === cor) { visto[p - 1] = 1; pilha[topo++] = p - 1; }
      if (x < w - 1 && !visto[p + 1] && q[p + 1] === cor) { visto[p + 1] = 1; pilha[topo++] = p + 1; }
      if (y > 0 && !visto[p - w] && q[p - w] === cor) { visto[p - w] = 1; pilha[topo++] = p - w; }
      if (y < h - 1 && !visto[p + w] && q[p + w] === cor) { visto[p + w] = 1; pilha[topo++] = p + w; }
    }
    if (area >= minArea) { regioes++; areaTotal += area; }
  }
  // bordas (Sobel na luminância)
  let bordas = 0;
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      const gx = -luma[i - w - 1] - 2 * luma[i - 1] - luma[i + w - 1] + luma[i - w + 1] + 2 * luma[i + 1] + luma[i + w + 1];
      const gy = -luma[i - w - 1] - 2 * luma[i - w] - luma[i - w + 1] + luma[i + w - 1] + 2 * luma[i + w] + luma[i + w + 1];
      if (Math.abs(gx) + Math.abs(gy) > 90) bordas++;
    }
  }
  return {
    regioes,
    cores,
    bordas: Math.round((bordas / n) * 10000) / 100, // em % da imagem
    areaMediaRegiao: regioes ? Math.round(areaTotal / regioes) : 0,
  };
}
