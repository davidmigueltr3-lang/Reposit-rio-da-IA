// Cena em CAMADAS com paralaxe proporcional à profundidade e câmera que nunca fica parada.
// Como o estilo faz: o fundo é um conjunto de planos (céu, montanhas, prédios longe, prédios perto, árvores, primeiro plano).
// Quando a câmera se move ou dá zoom, cada plano se move numa proporção diferente: o primeiro plano rápido e grande, o fundo
// lento e pequeno. Planos longe são mais claros e menos saturados (bruma, ver detalhe.js). Reflexos de lente atravessam o quadro.
//
// Profundidade d de cada camada: 0 = plano de ação; d > 0 = fundo (quanto maior, mais longe e mais lento); d < 0 = primeiro plano
// (mais rápido que a ação). O fator de movimento é f = 1 / (1 + d * k); k = 0.35 por padrão (use d entre -1.5 e 8).
// ORDEM DE DESENHO (z): por padrão z = -d * 0.1 + i * 0.001 (camadas muito próximas); uma camada pode trazer `z` próprio (c.z) para uma folga
// grande e explícita entre planos. O zoom escala só x e y da camada, NUNCA o z: a ordem entre planos não muda com o zoom (antes o zoom
// multiplicava o z de dentro da camada e um plano podia passar para trás de outro; achado num vídeo com zoom de 1,9x).
import * as THREE from 'three';
import { rad } from './forma.js';
import { deriva } from './anim.js';

export function cenaEmCamadas({ camadas, camera = (t) => deriva(t), k = 0.35 }) {
  const raiz = new THREE.Group();
  const slots = camadas.map((c, i) => {
    const slot = new THREE.Group();
    slot.name = c.nome || `camada-${i}`;
    slot.add(c.raiz);
    slot.position.z = c.z ?? -c.d * 0.1 + i * 0.001; // a ordem de desenho segue a profundidade (ou o z explícito da camada); 0,1 por unidade para ativos espessos não invadirem a camada vizinha
    raiz.add(slot);
    return { slot, d: Math.max(c.d, -1 / k + 0.15), animar: c.animar };
  });
  const animar = (t) => {
    const cam = camera(t);
    raiz.rotation.z = rad(cam.roll || 0);
    for (const s of slots) {
      const f = 1 / (1 + s.d * k);
      s.slot.position.x = -cam.x * f;
      s.slot.position.y = -cam.y * f;
      const sc = Math.pow(cam.zoom || 1, f);
      s.slot.scale.set(sc, sc, 1); // só x e y: o z não é escalado pelo zoom
      if (s.animar) s.animar(t); // cada camada pode ter o próprio movimento (nuvens, fumaça, luzes que piscam)
    }
  };
  animar(0);
  return { raiz, animar };
}

// Reflexos de lente (círculos e anéis translúcidos) que atravessam o quadro quando a câmera se move.
// luz = [x, y] da fonte; n reflexos ao longo da reta que liga a luz ao centro; cam = { x, y } da câmera em animar.
export function reflexosDeLente(luz, n, { tamanho = 0.5, op = 0.16 } = {}) {
  const raiz = new THREE.Group(), itens = [];
  for (let i = 0; i < n; i++) {
    const frac = -0.35 - i * 0.55, r = tamanho * (0.5 + ((i * 37) % 7) / 10);
    const m = new THREE.Mesh(new THREE.RingGeometry(r * (i % 2 ? 0.0 : 0.82), r, 40), new THREE.MeshBasicMaterial({ color: i % 2 ? 0xffffff : 0xffe9a8, transparent: true, opacity: op * (i % 2 ? 1.4 : 1), side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }));
    raiz.add(m);
    itens.push({ m, frac });
  }
  const animar = (cam = { x: 0, y: 0 }) => {
    for (const { m, frac } of itens) m.position.set(luz[0] * frac - cam.x * (1 + frac) * 0.6, luz[1] * frac - cam.y * (1 + frac) * 0.6, 0);
  };
  animar();
  return { raiz, animar };
}
