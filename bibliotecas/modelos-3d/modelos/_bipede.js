// Esqueleto compartilhado dos personagens de duas pernas (pessoa, astronauta, robô-amigo, alienígena).
// Hierarquia: raiz > quadril > tronco > { pescoço > cabeça, ombro E/D > braço > cotovelo > antebraço } ; quadril > { perna E/D > joelho > canela }.
// pose(t, acao) só ATRIBUI rotações a partir de t e da ação: é pura (mesmo t, mesma pose).
import { PAL } from '../nucleo/paleta.js';
import { caixa, esfera, capsula, cilindro, grupo, pivo, sombraDeChao } from '../nucleo/formas.js';

export const ACOES_BIPEDE = ['parado', 'andar', 'correr', 'acenar', 'pular', 'dancar'];

export function bipede(o = {}) {
  const k = (o.altura ?? 1.75) / 1.75, w = o.largura ?? 1;
  const pele = o.pele ?? PAL.peleClara, camisa = o.camisa ?? PAL.azul, calca = o.calca ?? PAL.grafite, sapato = o.sapato ?? PAL.tinta, braco = o.braco ?? camisa, perna = o.perna ?? calca;
  const cab = (o.cabeca ?? 0.125) * k, coxa = 0.44 * k, canela = 0.42 * k, tronco = 0.56 * k, brac = 0.3 * k, ante = 0.28 * k;
  const raiz = grupo('personagem'), quadril = pivo('quadril'); quadril.position.y = (coxa + canela + 0.04 * k) ;
  const parts = { raiz, quadril };
  // tronco
  const tr = pivo('tronco'); tr.position.y = 0.02 * k; parts.tronco = tr;
  tr.add(caixa(0.36 * w * k, tronco, 0.2 * k, camisa, { y: tronco / 2, raio: 0.3 }), caixa(0.33 * w * k, 0.14 * k, 0.19 * k, calca, { y: 0.0, raio: 0.3 }));
  const pesc = pivo('pescoco'); pesc.position.y = tronco; pesc.add(cilindro(0.05 * k, 0.055 * k, 0.08 * k, pele, { y: 0.03 * k }));
  const cabeca = pivo('cabeca'); cabeca.position.y = 0.06 * k; parts.cabeca = cabeca; cabeca.add(esfera(cab, pele, { y: cab, esc: [1, 1.08, 1] })); pesc.add(cabeca); tr.add(pesc); parts.cabecaCentro = cab; parts.pescoco = pesc;
  // braços
  for (const [lado, s] of [['E', 1], ['D', -1]]) {
    const om = pivo('ombro' + lado); om.position.set(s * (0.2 * w * k + 0.04 * k), tronco - 0.06 * k, 0);
    om.add(esfera(0.055 * k, braco, {}), capsula(0.045 * k, brac - 0.09 * k, braco, { y: -brac / 2 }));
    const co = pivo('cotovelo' + lado); co.position.y = -brac; co.add(capsula(0.04 * k, ante - 0.08 * k, pele, { y: -ante / 2 }), esfera(0.045 * k, pele, { y: -ante - 0.01 * k }));
    om.add(co); tr.add(om); parts['braco' + lado] = om; parts['ante' + lado] = co;
  }
  // pernas
  for (const [lado, s] of [['E', 1], ['D', -1]]) {
    const pe = pivo('perna' + lado); pe.position.set(s * 0.09 * w * k, 0, 0);
    pe.add(capsula(0.065 * k, coxa - 0.13 * k, perna, { y: -coxa / 2 }));
    const jo = pivo('joelho' + lado); jo.position.y = -coxa; jo.add(capsula(0.055 * k, canela - 0.11 * k, perna, { y: -canela / 2 }), caixa(0.11 * k, 0.07 * k, 0.24 * k, sapato, { y: -canela - 0.0, z: 0.05 * k, raio: 0.4 }));
    pe.add(jo); quadril.add(pe); parts['perna' + lado] = pe; parts['joelho' + lado] = jo;
  }
  quadril.add(tr); raiz.add(quadril, sombraDeChao(0.38 * k));
  const base = quadril.position.y;
  parts.pose = (t, acao = 'parado') => {
    const P = parts, sin = Math.sin;
    for (const n of ['bracoE', 'bracoD', 'anteE', 'anteD', 'pernaE', 'pernaD', 'joelhoE', 'joelhoD', 'tronco', 'cabeca', 'quadril']) { P[n].rotation.set(0, 0, 0); }
    P.bracoE.rotation.z = -0.08; P.bracoD.rotation.z = 0.08; P.quadril.position.y = base; P.quadril.rotation.y = 0;
    const respira = sin(t * 1.8) * 0.012;
    if (acao === 'andar' || acao === 'correr') {
      const f = acao === 'correr' ? 9 : 5.2, amp = acao === 'correr' ? 0.95 : 0.55, ph = t * f, s = sin(ph), c = sin(ph + Math.PI);
      P.pernaE.rotation.x = s * amp; P.pernaD.rotation.x = c * amp;
      P.joelhoE.rotation.x = Math.max(0, -sin(ph + 0.9)) * amp * 1.2; P.joelhoD.rotation.x = Math.max(0, -sin(ph + 0.9 + Math.PI)) * amp * 1.2;
      P.bracoE.rotation.x = c * amp * 0.9; P.bracoD.rotation.x = s * amp * 0.9;
      P.anteE.rotation.x = -(acao === 'correr' ? 1.3 : 0.3) - Math.max(0, c) * 0.3; P.anteD.rotation.x = -(acao === 'correr' ? 1.3 : 0.3) - Math.max(0, s) * 0.3;
      P.quadril.position.y = base + Math.abs(sin(ph)) * (acao === 'correr' ? 0.07 : 0.035) * k;
      P.tronco.rotation.x = acao === 'correr' ? 0.22 : 0.04; P.tronco.rotation.y = s * 0.12; P.cabeca.rotation.y = -s * 0.1;
    } else if (acao === 'acenar') {
      P.bracoD.rotation.z = 2.6; P.bracoD.rotation.x = 0; P.anteD.rotation.z = -0.5 + sin(t * 8) * 0.55; P.cabeca.rotation.z = sin(t * 2) * 0.05;
    } else if (acao === 'pular') {
      const u = Math.abs(sin(t * 3)); P.quadril.position.y = base + u * 0.35 * k; P.bracoE.rotation.z = -0.3 - u * 2.2; P.bracoD.rotation.z = 0.3 + u * 2.2; P.pernaE.rotation.x = -u * 0.3; P.pernaD.rotation.x = -u * 0.3; P.joelhoE.rotation.x = u * 0.6; P.joelhoD.rotation.x = u * 0.6;
    } else if (acao === 'dancar') {
      const b = sin(t * 6); P.quadril.position.y = base + Math.abs(b) * 0.03 * k; P.quadril.rotation.y = sin(t * 3) * 0.3; P.bracoE.rotation.z = -1.6 - b * 0.4; P.bracoD.rotation.z = 1.6 - b * 0.4; P.anteE.rotation.z = 0.5; P.anteD.rotation.z = -0.5; P.pernaE.rotation.x = b * 0.3; P.pernaD.rotation.x = -b * 0.3; P.joelhoE.rotation.x = Math.max(0, b) * 0.5; P.joelhoD.rotation.x = Math.max(0, -b) * 0.5; P.cabeca.rotation.z = sin(t * 3) * 0.12;
    } else { // parado: respira, balança de leve
      P.tronco.rotation.x = respira * 2; P.bracoE.rotation.x = sin(t * 1.8) * 0.03; P.bracoD.rotation.x = -sin(t * 1.8) * 0.03; P.cabeca.rotation.y = sin(t * 0.7) * 0.12; P.cabeca.rotation.x = sin(t * 0.9) * 0.03;
    }
  };
  return parts;
}
