// `mina-enterrada` e `varredura-do-solo`: o que o sensor de solo do robô "enxerga" debaixo da terra.
// Corte de terreno em camadas (grama, terra, pedra) com um artefato enterrado, e a varredura por radar de penetração no solo:
// ondas que descem, batem no objeto e voltam, desenhando uma curva em forma de hipérbole no radargrama.
//
// FIEL: o corte mostra o solo em camadas e o objeto a uma profundidade; o radar de solo emite ondas, o objeto reflete, e quanto mais
//       perto o sensor passa por cima do objeto mais forte é o retorno (o desenho da curva é uma hipérbole de verdade: y = y0 + k·√(a² + dx²)).
// ESTILIZADO: o artefato é uma peça genérica e didática (disco, caixa ou cilindro), sem fabricante, sem detalhe de espoleta nem de
//       funcionamento; tamanhos exagerados para ler em tela de celular; o radargrama é simplificado (sem ruído real nem calibração).
//
// PLANO DE ANIMAÇÃO (loop fechado de 4,8 s):
//   sensor ........ o sensor passa de um lado ao outro (vaiEVolta, suave) a 1 cm do chão, com o cabo atrás seguindo com atraso
//   ondas ......... 3 arcos nascem sob o sensor, descem e somem (escalonados); quando batem no objeto, 2 arcos de retorno sobem
//   objeto ........ brilha mais quanto mais perto do sensor; halo de alerta respira e a bandeirinha de marcação sobe por mola quando ele é achado
//   radargrama .... a curva se desenha ponto a ponto na medida em que o sensor avança; a linha de varredura anda com ele
//   terreno ....... mato balança com atraso (cadeia), poeira sobe
import { COR, tons, naPaleta, grupo, pivo, circulo, elipse, retangulo, anel, poligono, caminho, traco, halo, rad, recortar, volume, esfera, arco, listras, pontos, nuvem, sombraDeChao, aleatorio, daPeca,
  MIL, LUZ, painel, rebites, TAU, lim } from './robo_base.js';
import { ease, ciclo, onda, cadeia, vaiEVolta, surgeESome, entre, mola } from '../kit/anim.js';

const PERIODO = 4.8;
const hz = (p) => 1 / p;
const O = (h) => tons(h);

const TERRENOS = {
  grama: { topo: O(naPaleta('#3FAE5A')), terra: O(naPaleta('#8A5A3A')), fundo: O(naPaleta('#5B3F4E')), seixo: O(naPaleta('#C9B6A0')) },
  areia: { topo: O(naPaleta('#E9C77B')), terra: O(naPaleta('#C99A5B')), fundo: O(naPaleta('#8C6A55')), seixo: O(naPaleta('#F2E1B8')) },
  lama: { topo: O(naPaleta('#6B8A3A')), terra: O(naPaleta('#5A3D2C')), fundo: O(naPaleta('#3B2B3F')), seixo: O(naPaleta('#9A8878')) },
};

// Corte de terreno: bloco de terra com a linha do chão em y = 0 e a profundidade `prof` para baixo.
export function corteDeSolo({ w = 3.4, prof = 1.7, terreno = 'grama', semente = 1 } = {}) {
  const R = aleatorio(semente), Te = TERRENOS[terreno] || TERRENOS.grama;
  const g = grupo('corte-de-solo');
  const x0 = -w / 2, x1 = w / 2;
  const onde = (y, amp, fase, n = 14) => { const p = []; for (let i = 0; i <= n; i++) p.push([x0 + (w * i) / n, y + amp * Math.sin(i * 1.3 + fase) + amp * 0.5 * Math.sin(i * 2.9 + fase * 2)]); return p; };
  const faixa = (yTopo, yBase, cor, o = {}) => poligono([...onde(yTopo, 0.04, o.fase || 0), [x1, yBase], [x0, yBase]], cor, { grad: 'v', forca: 0.45, ...o });
  const base = retangulo(w, prof, Te.fundo, { x: 0, y: -prof / 2, raio: 0.1, grad: 'v', forca: 0.5 });
  const filhos = [
    faixa(-0.02, -prof * 0.7, Te.terra, { fase: 1 }),
    faixa(-prof * 0.32, -prof * 0.7, tons(Te.terra).sombra, { fase: 2, op: 0.55, grad: 'liso' }),
    faixa(-prof * 0.7, -prof, Te.fundo, { fase: 3 }),
    retangulo(0.13, prof, tons(Te.terra).luz, { x: x0 + 0.07, y: -prof / 2, grad: 'liso', op: 0.55 }),
    retangulo(0.45, prof, tons(Te.fundo).sombra, { x: x1 - 0.2, y: -prof / 2, grad: 'h', op: 0.6 }),
  ];
  // pedras (esferas achatadas, 3 tons), seixos e raízes
  for (let i = 0; i < 9; i++) {
    const rr = R.faixa(0.05, 0.14), x = R.faixa(x0 + 0.2, x1 - 0.2), y = -R.faixa(0.3, prof - 0.12);
    filhos.push(elipse(rr * 1.3, rr, Te.seixo, { x, y, rot: R.faixa(-30, 30), grad: 'd', z: 0.004 + i * 0.0003 }));
    filhos.push(elipse(rr * 0.8, rr * 0.45, tons(Te.seixo).luz, { x: x - rr * 0.3, y: y + rr * 0.35, rot: 10, grad: 'liso', op: 0.7, z: 0.005 + i * 0.0003 }));
  }
  filhos.push(daPeca(pontos(60, semente + 4, [tons(Te.terra).luz, tons(Te.fundo).luz, Te.seixo], { w: w - 0.2, h: prof - 0.3, rMin: 0.008, rMax: 0.025, op: 0.75, y: -prof / 2 - 0.05, z: 0.006 })));
  for (let k = 0; k < 3; k++) {
    const rx = R.faixa(x0 + 0.4, x1 - 0.4);
    filhos.push(traco([[rx, -0.05], [rx + R.faixa(-0.12, 0.12), -0.28], [rx + R.faixa(-0.2, 0.2), -0.5], [rx + R.faixa(-0.3, 0.3), -0.72]], 0.022, tons(O(naPaleta('#5B3F2E'))).base, { z: 0.007, ponta: 'seca', op: 0.8 }));
  }
  const terra = recortar(base, filhos);
  g.add(terra);
  // capa de grama: faixa verde com borda ondulada e tufos que balançam
  const capa = recortar(poligono([...onde(0.0, 0.035, 0.5), [x1, -0.18], [x0, -0.18]], Te.topo, { grad: 'v', forca: 0.5 }), [
    retangulo(w, 0.05, tons(Te.topo).luz, { y: -0.01, grad: 'liso', op: 0.8 }),
    retangulo(w, 0.06, tons(Te.topo).sombra, { y: -0.16, grad: 'liso', op: 0.8 }),
  ]);
  capa.position.z = 0.02;
  g.add(capa);
  const tufos = [];
  for (let i = 0; i < 14; i++) {
    const x = x0 + 0.15 + (i * (w - 0.3)) / 13 + R.faixa(-0.05, 0.05), alt = R.faixa(0.09, 0.2);
    const t = pivo(x, 0.0, [
      poligono([[-0.03, 0], [0.03, 0], [0.0, alt]], Te.topo, { grad: 'v', z: 0.03 }),
      poligono([[0.01, 0], [0.06, 0], [0.05, alt * 0.75]], tons(Te.topo).luz, { grad: 'liso', z: 0.031 }),
    ]);
    tufos.push(t); g.add(t);
  }
  g.userData.tufos = tufos;
  g.userData.dim = { w, prof };
  return g;
}

// Artefato enterrado: peça genérica e didática. Vista lateral. Origem no centro da base.
export function artefato(tipo = 'disco', escala = 1, cor = 'oliva') {
  const g = grupo('artefato-' + tipo);
  const c = MIL[cor] || MIL.oliva, T = tons(c);
  if (tipo === 'disco') {
    g.add(volume(0.78, 0.2, c, { y: 0.1, raio: 0.06 }));
    g.add(retangulo(0.78, 0.04, tons(MIL.noite).base, { y: 0.12, z: 0.01, grad: 'liso', op: 0.8 }));
    g.add(volume(0.34, 0.11, MIL.aco, { y: 0.255, raio: 0.05, z: 0.01 }));
    g.add(elipse(0.1, 0.035, tons(LUZ.alerta).base, { y: 0.31, z: 0.02, grad: 'r' }));
    g.add(rebites(4, -0.3, 0.09, 0.3, 0.09, 0.016, c, 0.02));
  } else if (tipo === 'caixa') {
    g.add(volume(0.62, 0.34, c, { y: 0.17, raio: 0.04 }));
    g.add(retangulo(0.62, 0.05, T.luz, { y: 0.33, z: 0.01, grad: 'liso', op: 0.8, raio: 0.02 }));
    g.add(traco([[-0.2, 0.34], [-0.2, 0.42], [0.2, 0.42], [0.2, 0.34]], 0.035, MIL.aco, { z: 0.01, grad: 'liso', ponta: 'seca' }));
    g.add(retangulo(0.36, 0.05, tons(LUZ.ambar).base, { y: 0.16, z: 0.01, grad: 'v', raio: 0.015 }));
    g.add(rebites(4, -0.24, 0.07, 0.24, 0.07, 0.014, c, 0.02));
  } else {
    g.add(volume(0.4, 0.5, c, { y: 0.25, raio: 0.1 }));
    g.add(retangulo(0.42, 0.05, tons(MIL.noite).base, { y: 0.14, z: 0.01, grad: 'liso', raio: 0.02 }));
    g.add(retangulo(0.42, 0.05, tons(MIL.noite).base, { y: 0.36, z: 0.01, grad: 'liso', raio: 0.02 }));
    g.add(elipse(0.14, 0.04, MIL.aco, { y: 0.5, z: 0.01, grad: 'v' }));
    g.add(elipse(0.05, 0.018, tons(LUZ.alerta).base, { y: 0.52, z: 0.02, grad: 'r' }));
  }
  g.scale.setScalar(escala);
  return g;
}

const ALTURA = { disco: 0.34, caixa: 0.44, cilindro: 0.52 };

// ---------------------------------------------------------------- mina-enterrada
export function criarMina({ tipo = 'disco', prof = 0.75, terreno = 'grama', semente = 1 } = {}) {
  const raiz = grupo('mina-enterrada');
  const solo = corteDeSolo({ terreno, semente });
  raiz.add(solo);
  const { w, prof: pt } = solo.userData.dim;
  const xm = 0.15, ym = -prof - 0.02; // base do artefato
  const art = artefato(tipo, 1.1);
  art.position.set(xm, ym, 0.05);
  raiz.add(art);
  // halo de alerta que aparece quando o sensor acha o objeto, e anéis de eco
  const alerta = daPeca(halo(0.95, LUZ.alerta.base, 0.9, { x: xm, y: ym + 0.22, z: 0.04 }));
  raiz.add(alerta);
  const ecos = [0, 1, 2].map((i) => daPeca(anel(0.3, 0.33, LUZ.alerta.base, { x: xm, y: ym + 0.22, z: 0.045, grad: 'liso', op: 0.5, proprio: true })));
  ecos.forEach((e) => raiz.add(e));
  // régua de profundidade (marcas sem número) na lateral e linha do chão
  const regua = grupo('regua', [], { x: -w / 2 - 0.16, z: 0.02 });
  regua.add(retangulo(0.04, pt, tons(MIL.aco).base, { y: -pt / 2, grad: 'h', raio: 0.02 }));
  for (let i = 0; i <= 6; i++) regua.add(retangulo(i % 2 ? 0.08 : 0.14, 0.022, tons(MIL.aco).luz, { x: 0.04, y: -(i * pt) / 6, grad: 'liso', raio: 0.01 }));
  const seta = grupo('seta', [poligono([[0, 0], [0.12, 0.07], [0.12, -0.07]], tons(LUZ.alerta), { grad: 'liso' })], { x: 0.0, y: ym + 0.2, z: 0.03 });
  regua.add(seta);
  raiz.add(regua);
  // bandeirinha de marcação que sobe por mola quando o objeto é achado
  const haste = pivo(xm, 0.0, [], { z: 0.08 });
  haste.add(traco([[0, 0], [0, 0.62]], 0.035, MIL.aco, { grad: 'liso', ponta: 'seca' }));
  const bandeira = pivo(0, 0.6, [poligono([[0, 0], [0.34, -0.1], [0, -0.2]], LUZ.alerta, { grad: 'v', z: 0.005 }), poligono([[0, -0.02], [0.2, -0.08], [0, -0.1]], tons(LUZ.alerta).luz, { grad: 'liso', op: 0.8, z: 0.006 })]);
  haste.add(bandeira);
  haste.add(elipse(0.07, 0.025, tons(MIL.noite).base, { y: 0.0, z: -0.01, grad: 'liso' }));
  raiz.add(haste);
  const animar = (t) => {
    const u = ciclo(t, PERIODO);
    solo.userData.tufos.forEach((p, i) => { p.rotation.z = rad(onda(t - i * 0.06, hz(2.4), 6, i)); });
    // o objeto é "achado" entre 1,2 s e 3,8 s do loop
    const achado = entre(u * PERIODO, 1.0, 1.5, ease.suave) * (1 - entre(u * PERIODO, 4.0, 4.6, ease.suave));
    const resp = 0.5 + 0.5 * Math.sin(TAU * t * hz(1.2));
    alerta.material.opacity = achado * (0.35 + 0.55 * resp);
    ecos.forEach((e, i) => { const v = ciclo(t * hz(1.2) - i / 3, 1); e.scale.setScalar(0.8 + v * 2.2); e.material.opacity = achado * 0.55 * surgeESome(v, 0.25); e.visible = e.material.opacity > 0.004; });
    art.position.y = ym + onda(t, hz(1.2), 0.004);
    seta.position.x = -0.02 + 0.05 * (0.5 + 0.5 * Math.sin(TAU * t * hz(1.2)));
    seta.scale.setScalar(0.85 + 0.3 * achado);
    const sobe = mola(u * PERIODO - 1.5, { freq: 9, amort: 5 }) * (1 - entre(u * PERIODO, 4.2, 4.7, ease.suave));
    haste.scale.y = 0.02 + 0.98 * Math.min(1.1, sobe);
    haste.visible = sobe > 0.02;
    bandeira.rotation.z = rad(onda(t - 0.12, hz(1.2), 8));
  };
  return { raiz, animar };
}

// ---------------------------------------------------------------- varredura-do-solo
export function criarVarredura({ tipo = 'disco', prof = 0.8, terreno = 'grama', semente = 1 } = {}) {
  const raiz = grupo('varredura-do-solo');
  const solo = corteDeSolo({ w: 3.6, prof: 1.5, terreno, semente });
  raiz.add(solo);
  const xm = 0.2, ym = -prof - 0.02;
  const art = artefato(tipo, 1.0);
  art.position.set(xm, ym, 0.05);
  raiz.add(art);
  const brilhoObj = daPeca(halo(0.9, LUZ.radar.base, 1, { x: xm, y: ym + 0.22, z: 0.04 }));
  raiz.add(brilhoObj);

  // sensor de solo (disco) com cabo e as ondas que descem
  const sensor = grupo('sensor', [], { z: 0.1 });
  sensor.add(elipse(0.34, 0.09, tons(MIL.noite).sombra, { y: 0.0, grad: 'liso' }));
  sensor.add(elipse(0.32, 0.08, MIL.cinza, { y: 0.02, grad: 'v', z: 0.002 }));
  sensor.add(elipse(0.22, 0.045, tons(MIL.noite).base, { y: 0.03, grad: 'liso', z: 0.004 }));
  sensor.add(elipse(0.1, 0.022, tons(LUZ.radar).base, { y: 0.032, grad: 'r', z: 0.006 }));
  sensor.add(retangulo(0.07, 0.4, MIL.aco, { y: 0.26, grad: 'h', raio: 0.03, z: -0.002 }));
  sensor.add(daPeca(halo(0.4, LUZ.radar.base, 0.6, { y: 0.03, z: -0.01 })));
  raiz.add(sensor);
  const ondas = [0, 1, 2, 3].map(() => daPeca(arco(0.5, 0.56, 215, 325, LUZ.radar.base, { z: 0.03, grad: 'liso', op: 0.6, proprio: true })));
  ondas.forEach((o) => { sensor.add(o); });
  const retornos = [0, 1].map(() => daPeca(arco(0.3, 0.34, 55, 125, naPaleta('#FFB347'), { z: 0.035, grad: 'liso', op: 0.6, proprio: true })));
  retornos.forEach((o) => raiz.add(o));

  // radargrama: painel escuro à direita-cima; a hipérbole se desenha ponto a ponto
  const pw = 1.5, ph = 0.95, px = 0.9, py = 1.15;
  const painelR = grupo('radargrama', [], { x: px, y: py, z: 0.2 });
  painelR.add(volume(pw + 0.12, ph + 0.12, MIL.noite, { raio: 0.1 }));
  const tela = recortar(retangulo(pw, ph, O(naPaleta('#04201A')), { raio: 0.07, grad: 'v', forca: 0.6, z: 0.01 }), [
    listras(pw, ph, 0, 0.02, 0.1, tons(LUZ.radar), { z: 0.012, op: 0.1, rot: 90 }),
    retangulo(pw, 0.05, tons(LUZ.radar).luz, { y: ph * 0.3, z: 0.013, grad: 'liso', op: 0.35 }),
    retangulo(pw, 0.03, tons(LUZ.radar).base, { y: ph * 0.05, z: 0.013, grad: 'liso', op: 0.2 }),
    retangulo(pw, 0.03, tons(LUZ.radar).base, { y: -ph * 0.2, z: 0.013, grad: 'liso', op: 0.2 }),
    arco(0.2, 0.5, 40, 140, tons(naPaleta('#FFFFFF')), { y: -0.2, z: 0.02, op: 0.08 }),
  ]);
  painelR.add(tela);
  const marca = retangulo(0.025, ph * 0.94, tons(LUZ.radar).luz, { y: 0, z: 0.03, grad: 'liso', op: 0.8 });
  painelR.add(marca);
  // curva de reflexão: hipérbole  y = y0 - k·(√(a² + (dx·L)²) - a), o desenho clássico do radar de solo ao passar sobre um objeto
  const NP = 26, pts = [];
  for (let i = 0; i < NP; i++) {
    const dx = (i / (NP - 1) - 0.5) * 2; // -1..1 em torno do objeto
    const x = dx * pw * 0.39, y = ph * 0.2 - 0.55 * (Math.sqrt(0.04 + dx * dx * 0.5) - 0.2);
    const d = circulo(0.026, i % 3 === 0 ? tons(naPaleta('#FFFFFF')) : LUZ.radar, { x, y, z: 0.04, grad: 'r' });
    pts.push({ m: d, x }); painelR.add(d);
  }
  const brilhoP = daPeca(halo(0.4, LUZ.radar.base, 0.5, { x: 0, y: ph * 0.28, z: 0.02 }));
  painelR.add(brilhoP);
  raiz.add(painelR);
  const xA = -1.35, xB = 1.45;
  const animar = (t) => {
    solo.userData.tufos.forEach((p, i) => { p.rotation.z = rad(onda(t - i * 0.06, hz(2.4), 5, i)); });
    const v = vaiEVolta(t, PERIODO, ease.suave); // 0 -> 1 -> 0
    const x = xA + (xB - xA) * v;
    sensor.position.set(x, 0.1 + onda(t, hz(1.2), 0.008), 0.1);
    sensor.rotation.z = rad(onda(t - 0.1, hz(PERIODO), 2));
    // ondas descendo (escalonadas) e retornos subindo
    const dist = Math.abs(x - xm);
    const forca = Math.exp(-dist * dist * 2.2);
    ondas.forEach((o, i) => { const u = ciclo(t * hz(1.2) - i / 4, 1); o.scale.setScalar(0.5 + u * 2.4); o.material.opacity = 0.6 * surgeESome(u, 0.2) * (1 - u * 0.5); o.visible = o.material.opacity > 0.004; });
    retornos.forEach((o, i) => { const u = ciclo(t * hz(1.2) - i / 2, 1); o.position.set(xm, ym + 0.3, 0.035); o.scale.setScalar(0.5 + u * 2.8); o.material.opacity = forca * 0.7 * surgeESome(u, 0.2); o.visible = o.material.opacity > 0.004; });
    brilhoObj.material.opacity = 0.1 + 0.9 * forca;
    art.scale.setScalar(1 + 0.03 * forca * Math.sin(TAU * t * hz(0.6)));
    // radargrama: a marca anda com o sensor e os pontos da curva aparecem quando ela passa
    const prog = v; // 0..1 da varredura
    const mx = (prog - 0.5) * pw * 0.94;
    marca.position.x = mx;
    // na ida a curva se desenha; na volta a marca recua e apaga os pontos na ordem inversa
    pts.forEach(({ m, x }) => {
      const passou = entre(mx - x, -0.02, 0.1, ease.suave);
      m.scale.setScalar(Math.max(0.001, passou));
    });
    brilhoP.material.opacity = 0.2 + 0.5 * forca;
  };
  return { raiz, animar };
}
