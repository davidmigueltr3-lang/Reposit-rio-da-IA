// Gerador pseudo-aleatório com semente (mulberry32). Todo ativo que varia (cidade, multidão, colônia, estrelas)
// usa isto, nunca Math.random: o mesmo ativo com a mesma semente sai igual, e a folha de contato é reproduzível.

export function aleatorio(semente = 1) {
  let a = (semente >>> 0) || 1;
  const n = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    n, // 0 a 1
    faixa: (x, y) => x + (y - x) * n(),
    inteiro: (x, y) => Math.floor(x + (y - x + 1) * n()),
    escolher: (lista) => lista[Math.floor(n() * lista.length)],
    sim: (p = 0.5) => n() < p,
  };
}
