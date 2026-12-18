// `robo-militar`: robô de reconhecimento sobre esteiras, em vista lateral (olha para +x). Um blindado não tripulado GENÉRICO e original:
// casco com volume de 3 tons, camuflagem recortada pelo casco, faixa de aviso, respiros, rebites, cabeça de sensores (lente de visão
// noturna, lente térmica, grade de emissores infravermelhos), prato de radar que gira, antena em cadeia e um braço articulado que
// varre o solo com um sensor de minas.
//
// FIEL: escala (2,5 m de esteira, 2,0 m de altura até o ombro, 1 unidade = 1 metro); a garra da esteira anda a mesma distância que a roda
//       gira; o braço mantém o sensor paralelo ao solo (compensa os dois ângulos); o prato de radar gira e por isso encolhe em x.
// ESTILIZADO: proporções de personagem (cabeça grande), blindagem sem soldas reais, sem armamento, sem emblema, bandeira ou texto;
//       os sensores são ilustrativos, não a especificação de um modelo de verdade.
//
// PLANO DE ANIMAÇÃO (camadas separáveis, pivôs nos lugares certos; loop fechado de 4,8 s):
//   esteira ... garras andam pelo percurso e as rodas giram (período 0,6 s, 8 voltas no loop)
//   corpo ..... pivô no chão: sobe/desce (heave 1,2 s) e cabeceia de leve; cabeça, braço e antena vão no corpo e seguem com atraso
//   cabeça .... pivô no pescoço: "olha" de um lado a outro (4,8 s), lente e emissores respiram, feixe de luz infravermelha varre à frente
//   radar ..... prato gira (2,4 s) e a escala em x vai de 1 a -1 passando por quase 0; a luz do alimentador pisca
//   antena .... cadeia de 3 pivôs, cada um atrasado 0,12 s; luz da ponta pisca com transição suave
//   braço ..... ombro e cotovelo varrem o solo (2,4 s), o cotovelo atrasa; o sensor compensa o ângulo e fica paralelo ao chão;
//               os anéis de varredura sob o sensor se abrem em ciclo
//   leds ...... barra de bateria acende em sequência (escalonado)
import { COR, tons, naPaleta, grupo, pivo, circulo, elipse, retangulo, anel, poligono, caminho, traco, halo, fatia, rad, recortar, volume, esfera, arco, listras, nuvem, sombraDeChao, aleatorio, daPeca,
  MIL, LUZ, blindagem, painel, rebites, frestas, lente, esteira, antena, TAU } from './robo_base.js';
import { ease, ciclo, onda, cadeia, vaiEVolta, surgeESome } from '../kit/anim.js';

const PERIODO = 4.8;
const hz = (p) => 1 / p;

export function criarRobo({ cor = 'oliva', acento = 'laranja', camuflagem = true, radar = 'prato', semente = 1 } = {}) {
  const R = aleatorio(semente);
  const casco = blindagem(cor), ac = COR[acento] || COR.laranja;
  const raiz = grupo('robo-militar');
  const T = tons(casco);

  // ---- esteira (parte de baixo, fica à frente do casco)
  const est = esteira({ acento: ac });
  est.raiz.position.set(0, 0, 0.12);

  // ---- corpo (tudo o que sobe e desce na suspensão)
  const corpo = grupo('corpo');
  const camadasCorpo = [];

  // casco: polígono com a frente inclinada, recortado com sombra, faixa de luz, camuflagem e painéis
  const pontosCasco = [[-1.28, 0.56], [1.36, 0.56], [1.4, 0.86], [1.12, 1.2], [-1.02, 1.2], [-1.3, 0.94]];
  const filhosCasco = [
    retangulo(3.2, 0.42, T.sombra, { y: 0.56, ancora: [0.5, 0], grad: 'v', op: 0.9 }),
    retangulo(2.7, 0.07, T.luz, { y: 1.17, x: 0.05, ancora: [0.5, 1], raio: 0.03, grad: 'liso', op: 0.95 }),
  ];
  if (camuflagem) {
    const manchas = [[-0.7, 0.98, 1.3, 0.5, 'mato'], [0.35, 0.78, 1.1, 0.42, 'terra'], [0.9, 1.02, 0.8, 0.36, 'mato'], [-1.0, 0.72, 0.8, 0.34, 'terra']];
    manchas.forEach(([x, y, w, h, c], i) => filhosCasco.push(nuvem(14, semente * 5 + i, MIL[c], { w, h, rMin: 0.07, rMax: 0.17, x, y, z: 0.002 + i * 0.0004, op: 0.95 })));
  }
  const cascoG = recortar(poligono(pontosCasco, casco, { grad: 'v', forca: 0.4 }), filhosCasco);
  cascoG.position.z = -0.02;
  corpo.add(daPeca(cascoG));

  // para-lamas sobre a esteira (chapa fina com luz no topo)
  corpo.add(painel(2.7, 0.085, MIL.noite, { y: 0.74, z: 0.16, raio: 0.04 }));
  corpo.add(retangulo(2.5, 0.022, tons(MIL.noite).luz, { y: 0.775, z: 0.165, grad: 'liso', op: 0.8, raio: 0.01 }));

  // painéis do casco: três placas rebitadas, uma faixa de aviso, respiros e a barra de bateria
  const placaA = painel(0.78, 0.34, casco, { x: -0.62, y: 0.98, z: 0.03, raio: 0.05 });
  const placaB = painel(0.66, 0.34, casco, { x: 0.2, y: 0.98, z: 0.03, raio: 0.05, lado: 'dir' });
  corpo.add(placaA, placaB);
  const aviso = recortar(retangulo(0.5, 0.12, ac, { x: 0.86, y: 0.76, z: 0.04, raio: 0.02, grad: 'liso' }),
    [listras(0.6, 0.2, 35, 0.07, 0.07, tons(MIL.borracha), { x: 0.86, y: 0.76, z: 0.045 })]);
  corpo.add(aviso);
  corpo.add(rebites(5, -0.95, 1.1, -0.3, 1.1, 0.02, casco, 0.05), rebites(4, -0.2, 1.1, 0.4, 1.1, 0.02, casco, 0.05));
  corpo.add(rebites(3, -0.95, 0.85, -0.3, 0.85, 0.02, casco, 0.05));
  const respiros = frestas(5, 0.34, 0.03, MIL.noite, { x: -1.05, y: 1.08, z: 0.05 });
  corpo.add(respiros);
  // gancho de reboque e farol de trabalho
  corpo.add(traco([[1.36, 0.66], [1.5, 0.66], [1.5, 0.58]], 0.05, MIL.aco, { z: 0.05, grad: 'liso' }));
  const farol = lente(0.08, LUZ.ambar, { x: 1.28, y: 1.0, z: 0.06, aro: MIL.noite, halo: 0.9 });
  corpo.add(farol);
  // barra de bateria (5 células que acendem em sequência)
  const leds = [0, 1, 2, 3, 4].map((i) => {
    const l = grupo('led', [retangulo(0.075, 0.11, tons(ac).sombra, { grad: 'liso', raio: 0.015 }), retangulo(0.075, 0.11, tons(ac).luz, { grad: 'v', raio: 0.015, z: 0.001, proprio: true })], { x: -0.35 + i * 0.1, y: 0.76, z: 0.06 });
    return l;
  });
  leds.forEach((l) => corpo.add(l));

  // torre: tronco com a frente inclinada
  const pontosTorre = [[-0.82, 1.18], [0.62, 1.18], [0.62, 1.52], [0.36, 1.84], [-0.56, 1.84], [-0.82, 1.54]];
  const torre = recortar(poligono(pontosTorre, casco, { grad: 'v', forca: 0.4 }), [
    retangulo(1.6, 0.26, T.sombra, { y: 1.18, ancora: [0.5, 0], grad: 'v', op: 0.85, x: -0.1 }),
    retangulo(1.4, 0.06, T.luz, { y: 1.82, x: -0.1, ancora: [0.5, 1], raio: 0.03, grad: 'liso', op: 0.95 }),
    retangulo(0.1, 0.7, T.luz, { x: -0.8, y: 1.5, raio: 0.04, grad: 'liso', op: 0.55 }),
  ]);
  torre.position.z = 0.0;
  corpo.add(daPeca(torre));
  corpo.add(painel(0.62, 0.26, casco, { x: -0.3, y: 1.5, z: 0.04, raio: 0.04 }));
  corpo.add(frestas(3, 0.3, 0.028, MIL.noite, { x: -0.3, y: 1.58, z: 0.06 }));
  corpo.add(rebites(4, -0.58, 1.32, 0.3, 1.32, 0.018, casco, 0.05));
  corpo.add(retangulo(0.42, 0.05, tons(ac).base, { x: 0.28, y: 1.32, z: 0.05, raio: 0.02, grad: 'v' }));

  // cabo neon que sai da cabeça e desce pela torre
  const caboNeon = daPeca(grupo('cabo', [], { z: 0.07 }));
  caboNeon.add(traco([[0.32, 1.84], [0.4, 1.66], [0.5, 1.46], [0.56, 1.3]], 0.05, tons(MIL.noite).base, { grad: 'liso' }));
  caboNeon.add(traco([[0.32, 1.84], [0.4, 1.66], [0.5, 1.46], [0.56, 1.3]], 0.016, LUZ.visao, { z: 0.002, grad: 'liso', op: 0.9 }));
  corpo.add(caboNeon);

  // ---- radar: mastro e prato (ou cúpula)
  const mastro = grupo('mastro', [], { x: -0.45, y: 1.84, z: 0.02 });
  mastro.add(volume(0.1, 0.42, MIL.aco, { ancora: [0.5, 0], raio: 0.03 }));
  mastro.add(painel(0.34, 0.1, MIL.noite, { raio: 0.04, y: 0.02, ancora: [0.5, 0] }));
  let prato = null, luzRadar = null;
  if (radar === 'prato') {
    prato = pivo(0, 0.48, [], { z: 0.01 });
    const casca = recortar(caminho([['m', -0.34, 0.12], ['q', 0.0, -0.24, 0.34, 0.12], ['q', 0.0, 0.0, -0.34, 0.12], ['z']], MIL.aco, { grad: 'v', forca: 0.5 }), [
      retangulo(0.8, 0.05, tons(MIL.aco).luz, { y: 0.1, grad: 'liso', op: 0.9 }),
      retangulo(0.8, 0.08, tons(MIL.aco).sombra, { y: -0.04, grad: 'liso', op: 0.7 }),
    ]);
    prato.add(elipse(0.36, 0.2, tons(MIL.noite).sombra, { y: 0.02, grad: 'liso', op: 0.55, z: -0.01 }));
    prato.add(casca);
    prato.add(traco([[0, 0], [0.04, 0.3]], 0.03, MIL.aco, { z: 0.01, grad: 'liso' }));
    luzRadar = circulo(0.05, tons(LUZ.radar).base, { x: 0.04, y: 0.32, z: 0.03, grad: 'r' });
    prato.add(luzRadar, daPeca(halo(0.3, LUZ.radar.base, 0.8, { x: 0.04, y: 0.32, z: 0.02 })));
    mastro.add(prato);
  } else {
    const domo = esfera(0.28, MIL.aco, { y: 0.55, z: 0.02 });
    mastro.add(domo);
    mastro.add(arco(0.18, 0.26, 20, 160, tons(LUZ.radar), { y: 0.55, z: 0.04, op: 0.55 }));
    prato = pivo(0, 0.55, [circulo(0.05, tons(LUZ.radar).base, { z: 0.05, grad: 'r' })]);
    luzRadar = prato.children[0];
    mastro.add(prato);
  }
  corpo.add(mastro);

  // ---- antena em cadeia (atrás da torre)
  const ant = antena(1.0, MIL.aco, LUZ.alerta);
  ant.raiz.position.set(-0.78, 1.5, 0.0);
  ant.raiz.rotation.z = rad(8);
  corpo.add(ant.raiz);

  // ---- cabeça de sensores (pivô no pescoço)
  const cabeca = pivo(0.18, 1.86, [], { z: 0.1 });
  cabeca.add(retangulo(0.3, 0.16, tons(MIL.noite).sombra, { x: 0.0, y: 0.0, ancora: [0.5, 0.5], raio: 0.03, grad: 'liso', z: -0.01 }));
  const T2 = tons(MIL.noite);
  const crânio = recortar(retangulo(1.0, 0.56, casco, { y: 0.36, x: 0.18, raio: 0.16, grad: 'v', forca: 0.4 }), [
    retangulo(1.1, 0.2, T.sombra, { y: 0.2, x: 0.18, grad: 'v', op: 0.85 }),
    retangulo(0.9, 0.05, T.luz, { y: 0.6, x: 0.12, raio: 0.025, grad: 'liso', op: 0.95 }),
    retangulo(0.08, 0.4, T.luz, { x: -0.3, y: 0.36, raio: 0.04, grad: 'liso', op: 0.55 }),
  ]);
  cabeca.add(crânio);
  // visor escuro na frente, com aro, lente de visão noturna, lente térmica e emissores infravermelhos
  const visor = recortar(retangulo(0.62, 0.38, MIL.noite, { x: 0.36, y: 0.36, raio: 0.1, grad: 'v', forca: 0.5, z: 0.01 }), [
    retangulo(0.7, 0.06, T2.luz, { x: 0.36, y: 0.5, grad: 'liso', op: 0.35, z: 0.012 }),
    listras(0.7, 0.4, 30, 0.04, 0.2, tons(naPaleta('#FFFFFF')), { x: 0.36, y: 0.36, z: 0.013, op: 0.06 }),
  ]);
  cabeca.add(visor);
  const lenteVisao = lente(0.115, LUZ.visao, { x: 0.45, y: 0.36, z: 0.03, aro: MIL.aco, halo: 1 });
  const lenteTerm = lente(0.062, LUZ.termica, { x: 0.22, y: 0.45, z: 0.03, aro: MIL.aco, halo: 0.8 });
  cabeca.add(lenteVisao, lenteTerm);
  const emissores = grupo('emissores', [], { x: 0.19, y: 0.28, z: 0.03 });
  const ledsIR = [];
  for (let j = 0; j < 2; j++) for (let i = 0; i < 4; i++) {
    const e = circulo(0.018, tons(LUZ.ambar).base, { x: (i - 1.5) * 0.045, y: -j * 0.05, grad: 'r', proprio: true });
    emissores.add(e); ledsIR.push(e);
  }
  cabeca.add(emissores);
  cabeca.add(daPeca(halo(0.18, LUZ.ambar.base, 0.35, { x: 0.19, y: 0.25, z: 0.025 })));
  cabeca.add(rebites(3, -0.22, 0.58, 0.0, 0.58, 0.016, casco, 0.03));
  cabeca.add(rebites(2, 0.5, 0.1, 0.66, 0.1, 0.016, casco, 0.03));
  // feixe infravermelho: leque de luz à frente da lente (varre com a cabeça)
  const feixe = daPeca(grupo('feixe', [
    fatia(2.3, -11, 11, naPaleta('#35D7FF'), { grad: 'liso', op: 0.12 }),
    fatia(2.3, -5, 5, naPaleta('#BFF3FF'), { grad: 'liso', op: 0.1, z: 0.001 }),
  ], { x: 0.5, y: 0.36, z: -0.05 }));
  cabeca.add(feixe);
  corpo.add(cabeca);

  // ---- braço de varredura (ombro no casco, cotovelo, sensor de solo)
  const ombro = pivo(1.12, 0.95, [], { z: 0.2 });
  const L1 = 0.78, L2 = 0.82;
  const tubo = (L, w, c, o = {}) => volume(w, L, c, { raio: w / 2, ancora: [0.5, 1], ...o });
  const segSup = grupo('seg-sup', [tubo(L1, 0.15, casco), traco([[0, -0.08], [0, -L1 + 0.12]], 0.02, MIL.noite, { x: 0.02, z: 0.01, grad: 'liso', op: 0.7 })]);
  ombro.add(segSup);
  ombro.add(esfera(0.13, MIL.aco, { z: 0.02 }));
  const cotovelo = pivo(0, -L1, [], {});
  const segInf = grupo('seg-inf', [tubo(L2, 0.12, casco, { z: -0.005 }), retangulo(0.14, 0.12, tons(ac).base, { y: -0.18, z: 0.01, raio: 0.02, grad: 'v' })]);
  cotovelo.add(segInf);
  cotovelo.add(esfera(0.1, MIL.aco, { z: 0.02 }));
  ombro.add(cotovelo);
  const mao = pivo(0, -L2, [], {});
  // sensor de solo: disco achatado com bobina (anéis) e luz central
  const disco = grupo('sensor-solo', [], { z: 0.01 });
  disco.add(retangulo(0.06, 0.12, MIL.aco, { y: 0.06, grad: 'h' }));
  disco.add(elipse(0.3, 0.075, tons(MIL.noite).sombra, { y: -0.04, grad: 'liso' }));
  disco.add(elipse(0.28, 0.065, MIL.cinza, { y: -0.02, grad: 'v', z: 0.002 }));
  disco.add(elipse(0.2, 0.04, tons(MIL.noite).base, { y: -0.015, grad: 'liso', z: 0.004 }));
  disco.add(elipse(0.1, 0.022, tons(LUZ.radar).base, { y: -0.012, grad: 'r', z: 0.006 }));
  disco.add(arco(0.18, 0.26, 150, 205, tons(MIL.cinza).luz, { y: 0.04, z: 0.008, op: 0.7, esc: [1, 0.3] }));
  mao.add(disco);
  const ondasSolo = [0, 1, 2].map((i) => daPeca(elipse(0.3, 0.07, LUZ.radar.base, { y: -0.1, z: -0.01, grad: 'liso', op: 0.4, proprio: true })));
  ondasSolo.forEach((o) => mao.add(o));
  cotovelo.add(mao);
  // pistão hidráulico (do casco até o meio do braço superior)
  const pistao = grupo('pistao', [retangulo(0.075, 0.38, MIL.aco, { ancora: [0.5, 0], grad: 'h', raio: 0.025 }), retangulo(0.05, 0.3, tons(MIL.aco).luz, { y: 0.34, ancora: [0.5, 0], grad: 'liso', raio: 0.02, z: 0.001 })], { x: 0.9, y: 0.76, z: 0.19 });
  pistao.rotation.z = rad(-50);
  corpo.add(pistao);
  corpo.add(ombro);

  // ---- montagem
  raiz.add(sombraDeChao(3.3, 0.38, { y: 0.015, z: -0.2 }));
  raiz.add(est.raiz);
  raiz.add(corpo);

  const animar = (t) => {
    est.animar(t);
    // suspensão: o corpo sobe e desce a cada 1,2 s e cabeceia um pouco; cabeça e braço seguem com atraso
    corpo.position.y = onda(t, hz(1.2), 0.012);
    corpo.rotation.z = rad(onda(t, hz(1.2), 0.35, 0.8));
    // cabeça olha de um lado a outro (sobe e desce no pescoço) e os sensores respiram
    cabeca.rotation.z = rad(onda(t - 0.15, hz(PERIODO), 5, 0.3));
    cabeca.position.y = 1.86 + onda(t - 0.2, hz(1.2), 0.01);
    const resp = 0.5 + 0.5 * Math.sin(TAU * t * hz(2.4));
    lenteVisao.userData.luz.material.opacity = 0.35 + 0.65 * resp;
    lenteVisao.scale.setScalar(1 + 0.04 * resp);
    lenteTerm.userData.luz.material.opacity = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(TAU * t * hz(1.2) + 1));
    ledsIR.forEach((e, i) => { e.scale.setScalar(0.8 + 0.3 * (0.5 + 0.5 * Math.sin(TAU * (t * hz(1.2) - i * 0.12)))); });
    feixe.children.forEach((f, i) => { f.material.opacity = (i ? 0.1 : 0.12) * (0.55 + 0.45 * resp); });
    feixe.rotation.z = rad(onda(t - 0.1, hz(PERIODO), 4, 0.6));
    // radar: o prato gira (escala em x passa por quase zero), a luz do alimentador pisca
    const giro = TAU * t * hz(2.4);
    if (radar === 'prato') prato.scale.x = Math.cos(giro) * 0.96 + (Math.cos(giro) >= 0 ? 0.04 : -0.04);
    else prato.rotation.z = rad(onda(t, hz(2.4), 6));
    luzRadar.scale.setScalar(0.8 + 0.4 * (0.5 + 0.5 * Math.sin(TAU * t * hz(1.2))));
    // antena em cadeia
    const va = cadeia(t, 3, (u) => onda(u, hz(2.4), 4, 0.5), { atraso: 0.12, amp: 1.25 });
    ant.pivos.forEach((p, i) => { p.rotation.z = rad(va[i]); });
    const pisca = ease.suave(Math.max(0, Math.sin(TAU * t * hz(1.2))));
    ant.brilho.material.opacity = 0.15 + 0.85 * pisca;
    // braço: ombro varre, cotovelo atrasa, sensor compensa para ficar paralelo ao solo
    const a1 = 32 + onda(t, hz(2.4), 7);
    const a2 = 42 + onda(t - 0.18, hz(2.4), 11, 0.3);
    ombro.rotation.z = rad(a1);
    cotovelo.rotation.z = rad(a2);
    mao.rotation.z = rad(-(a1 + a2) + onda(t - 0.3, hz(2.4), 3, 0.4));
    ondasSolo.forEach((o, i) => { const u = ciclo(t * hz(1.2) - i / 3, 1); o.scale.set(0.4 + u * 1.3, 0.4 + u * 1.3, 1); o.material.opacity = 0.5 * surgeESome(u, 0.25); });
    pistao.rotation.z = rad(-50 + (a1 - 32) * 0.6);
    // barra de bateria: as células acendem em sequência e o ciclo recomeça
    leds.forEach((l, i) => { const u = (ciclo(t * hz(2.4), 1) * 6 - i); l.children[1].material.opacity = 0.25 + 0.75 * ease.suave(Math.min(1, Math.max(0, u))) * (u > 5.2 ? Math.max(0, 1 - (u - 5.2) * 1.2) : 1); });
  };
  return { raiz, animar };
}
