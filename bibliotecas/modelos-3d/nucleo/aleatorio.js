// Aleatório com semente (mulberry32). Os modelos NUNCA usam Math.random: a mesma semente dá sempre o mesmo modelo.
export function aleatorio(semente = 1) {
  let s = (Math.floor(semente) * 2654435761) >>> 0 || 1;
  const n = () => {
    s = (s + 0x6D2B79F5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    n,                                                  // 0..1
    faixa: (a, b) => a + (b - a) * n(),                 // a..b
    inteiro: (a, b) => Math.floor(a + (b - a + 1) * n()), // a..b (inclusive)
    escolher: (lista) => lista[Math.floor(n() * lista.length) % lista.length],
    sim: (p = 0.5) => n() < p,
  };
}
