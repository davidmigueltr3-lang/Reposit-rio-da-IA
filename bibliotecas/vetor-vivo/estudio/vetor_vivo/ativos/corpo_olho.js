// Olho em corte (córnea para +x, face nasal para -y), desenhado SOBRE A PRANCHA Gray 869 (corte horizontal do olho, Gray 1918, domínio
// público): silhueta de fora com o nervo e a bainha, vítreo, lente, face de trás da córnea, íris, corpo ciliar e canal hialoide vêm
// medidos de ativos/corpo_olho_formas.js (gerado por um script de extração (fora deste repositório)). Desenhado em milímetros e reduzido a 0,1 (1 unidade
// = 1 cm). O que a prancha não tem (pálpebras, cílios, músculos retos) é anatomia e fica na camada 'contexto'.
// Do centro para fora: a lente fica COLADA atrás da íris (a câmara anterior é rasa) e o vítreo só começa atrás dela; a retina (2
// faixas) e a coroide acompanham a parede, que se abre na ora serrata; o nervo é curto, com uma artéria só no meio.
// Anima: a pupila abre e fecha (as duas línguas da íris), o cristalino acomoda, as pálpebras piscam girando em torno do globo e, na
// variante com raios, a luz entra, converge na lente e chega à fóvea.
import { COR, tons, naPaleta } from '../kit/cor.js';
import { circulo, elipse, grupo, empilhar, poligono, rad } from '../kit/forma.js';
import { estrela4 } from '../kit/detalhe.js';
import { ease, entre, ciclo, vaiEVolta, piscada } from '../kit/anim.js';
import { marcarCamada } from '../kit/camadas.js';
import { BRANCO, tubo, vol, ancora, amostrar, linhaQueSeDesenha } from './corpo_base.js';
import { OLHO as OL } from './corpo_olho_formas.js';

const IRIS = { azul: COR.azul, castanho: tons(naPaleta('#A8652B')), verde: COR.verde };
const polar = (r, g) => [r * Math.cos(rad(g)), r * Math.sin(rad(g))];
const escala = (pts, f, [cx, cy]) => pts.map(([x, y]) => [cx + (x - cx) * f, cy + (y - cy) * f]);
const lisa = (v) => v * v * (3 - 2 * v);

// raio do contorno de fora na direção g (graus), a partir de (0, 0): a interseção mais distante do raio com o polígono
function raioEm(S, g) {
  const dx = Math.cos(rad(g)), dy = Math.sin(rad(g));
  let melhor = 0;
  for (let i = 0; i < S.length; i++) {
    const [x1, y1] = S[i], [x2, y2] = S[(i + 1) % S.length], ex = x2 - x1, ey = y2 - y1, den = dx * ey - dy * ex;
    if (Math.abs(den) < 1e-9) continue;
    const t = (x1 * ey - y1 * ex) / den, u = (x1 * dy - y1 * dx) / den;
    if (t > 0 && u >= 0 && u <= 1) melhor = Math.max(melhor, t);
  }
  return melhor;
}
const RAIO = Array.from({ length: 361 }, (_, i) => raioEm(OL.externo, i - 180));
const rg = (g) => RAIO[Math.max(0, Math.min(360, Math.round(g) + 180))];

// linha aberta deslocada d mm para fora do globo (a normal que se afasta de (0, 0))
function desloca(pts, d) {
  return pts.map((p, i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
    let nx = -(b[1] - a[1]), ny = b[0] - a[0];
    const l = Math.hypot(nx, ny) || 1;
    nx /= l; ny /= l;
    if (nx * p[0] + ny * p[1] < 0) { nx = -nx; ny = -ny; }
    return [p[0] + nx * d, p[1] + ny * d];
  });
}

// parede do globo: o contorno do vítreo da ora serrata de um lado, pelo fundo, até a do outro (sem o trecho que encosta na lente)
const V = OL.vitreo;
const PAREDE = amostrar([...V.slice(47), ...V.slice(0, 30)], 3, false);

// (anatomia) pálpebra: crescente concêntrico com o globo, de espessura que afina para trás; a margem fica a gM graus do eixo e o raio de
// dentro é o MAIOR raio do globo no trecho que ela percorre ao piscar (assim ela sobe na córnea sem atravessá-la)
function palpebra(lado, semente) {
  const gM = lado > 0 ? 22 : 21, gB = lado > 0 ? 84 : 78, curso = lado > 0 ? 26 : 17, N = 16;
  const dentro = [], fora = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N, g = gM + (gB - gM) * u;
    let r = 0;
    for (let q = g - curso; q <= g + 0.01; q += 2) r = Math.max(r, rg(lado * q));
    const ri = r + 0.12, esp = 2.7 - 1.15 * Math.pow(u, 0.8);
    dentro.push(polar(ri, lado * g)); fora.push(polar(ri + esp, lado * g));
  }
  const ri0 = Math.hypot(...dentro[0]), esp0 = Math.hypot(...fora[0]) - ri0;
  const tampa = [polar(ri0 + esp0 * 0.88, lado * (gM - 2.6)), polar(ri0 + esp0 * 0.5, lado * (gM - 4.6)), polar(ri0 + esp0 * 0.12, lado * (gM - 2.6))];
  // ponta de trás arredondada também (a pálpebra segue para a órbita; aqui ela termina sem corte reto)
  const riN = Math.hypot(...dentro[N]), espN = Math.hypot(...fora[N]) - riN;
  const tampaB = [polar(riN + espN * 0.12, lado * (gB + 2.4)), polar(riN + espN * 0.5, lado * (gB + 4.2)), polar(riN + espN * 0.88, lado * (gB + 2.4))];
  const contorno = [...dentro, ...tampaB, ...[...fora].reverse(), ...tampa];
  const pele = tons(naPaleta('#F7BFA3'));
  const corpo = vol(contorno, pele, { n: 3, semente, forca: 0.5, espec: [[...polar(ri0 + esp0 * 0.6, lado * (gM + 9)), 0.4, 80]] });
  // conjuntiva (a face de dentro, rosada) e a placa tarsal (firme, clara) perto da margem
  const conj = tubo(dentro.map((p) => [p[0] * 1.02, p[1] * 1.02]), 0.2, tons(naPaleta('#FF9BA8')), { grad: 'liso', n: 2, ponta: 'seca', z: 0.002, op: 0.9 });
  const tarso = tubo(fora.slice(0, 7).map((p, i) => [(p[0] + dentro[i][0]) / 2, (p[1] + dentro[i][1]) / 2]), 0.8, tons(naPaleta('#FFE3CF')), { grad: 'liso', n: 2, ponta: 'seca', z: 0.0015, op: 0.8 });
  // cílios: saem da face de fora da margem, para a frente, e se curvam um pouco para longe do eixo
  const nC = lado > 0 ? 8 : 5, compr = lado > 0 ? 2.6 : 1.7, cilios = [];
  for (let k = 0; k < nC; k++) {
    const g0 = gM - 1.4 + (k * 5.2) / nC, rb = ri0 + esp0 * 0.9 + 0.05 + 0.1 * Math.sin(k), base = polar(rb, lado * g0);
    const dirG = lado * (g0 - 6 - k * 0.8), a = polar(1, dirG), b = polar(1, lado * (g0 - 22 - k * 1.5));
    cilios.push(tubo([base, [base[0] + a[0] * compr * 0.5, base[1] + a[1] * compr * 0.5], [base[0] + a[0] * compr * 0.5 + b[0] * compr * 0.55, base[1] + a[1] * compr * 0.5 + b[1] * compr * 0.55]], [0.24, 0.16, 0.05], tons(naPaleta('#5B3FB0')), { grad: 'liso', n: 3, z: 0.003, ponta: 'seca' }));
  }
  return marcarCamada(ancora(0, 0, [corpo, tarso, conj, ...cilios], lado > 0 ? 'palpebraSup' : 'palpebraInf'), 'contexto');
}

// (anatomia) músculo reto: fuso colado na esclera, preso por um tendão curto e claro 6 mm atrás do limbo e engrossando para o fundo da órbita
function reto(lado, g0, g1, semente) {
  const N = 18, dentro = [], fora = [], tend = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N, g = g0 + (g1 - g0) * u, r = rg(lado * g) + 0.04;
    const esp = 0.28 + 1.3 * lisa(Math.min(1, u / 0.45)) * (1 - 0.2 * lisa(Math.max(0, (u - 0.7) / 0.3)));
    dentro.push(polar(r, lado * g)); fora.push(polar(r + esp, lado * g));
    if (u <= 0.22) tend.push([polar(r, lado * g), polar(r + esp, lado * g)]);
  }
  const corpo = vol([...dentro, ...[...fora].reverse()], tons(naPaleta('#FF7B72')), { n: 3, semente, forca: 0.5, luz: [-0.4, 0.6], espec: [] });
  const fibras = [0.3, 0.55, 0.78].map((f) => tubo(dentro.map((p, i) => [p[0] + (fora[i][0] - p[0]) * f, p[1] + (fora[i][1] - p[1]) * f]).slice(3), 0.07, tons(naPaleta('#C9374C')), { grad: 'liso', n: 2, ponta: 'seca', z: 0.002, op: 0.4 }));
  const tendao = poligono([...tend.map((p) => p[0]), ...tend.map((p) => p[1]).reverse()], tons(naPaleta('#FFE3C2')), { grad: 'liso', z: 0.003 });
  return marcarCamada(grupo(lado > 0 ? 'retoSup' : 'retoInf', [corpo, ...fibras, tendao]), 'contexto');
}

export function construirOlho({ iris = 'azul', raios = false, semente = 3 } = {}) {
  const raiz = grupo('olho');
  const E = OL.externo;

  // ---- esclera (e a bainha do nervo): a silhueta inteira, com uns vasos finos na frente
  const vasoEp = (g0, s) => { const r = rg(g0) - 0.4; return tubo([polar(r, g0), polar(r, g0 + 6 * s), polar(r, g0 + 13 * s)], [0.18, 0.14, 0.07], COR.vermelho, { grad: 'liso', op: 0.55, n: 3, ponta: 'seca' }); };
  const esclera = vol(E, COR.branco, { n: 2, semente, forca: 0.4, espec: [[3.5, 8.8, 0.9, 40]], filhos: [vasoEp(38, 1), vasoEp(52, 1), vasoEp(66, 1), vasoEp(-40, -1), vasoEp(-55, -1)] });

  // ---- nervo óptico: fibras amarelas saindo do disco, com a artéria central da retina no meio (curta, como na prancha)
  const fibrasN = [-2.7, -3.5, -4.3, -5.1, -5.9].map((y) => tubo([[-8.0, y], [-10.0, y], [-12.0, y]], 0.1, tons(naPaleta('#FFF3C2')), { grad: 'liso', n: 2, ponta: 'seca', op: 0.65, z: 0.001 }));
  const nervo = vol(OL.nervo, COR.amarelo, { n: 2, semente: semente + 1, forca: 0.45, rim: false, espec: [], filhos: fibrasN });
  const arteria = tubo(OL.arteria, 0.26, COR.vermelho, { grad: 'liso', n: 4, ponta: 'seca', z: 0.004, op: 0.95 });

  // ---- coroide e retina: faixas que acompanham a parede, de fora para dentro; a retina em duas camadas (fotorreceptores e fibras)
  const coroide = tubo(desloca(PAREDE, 0.55), 0.34, tons(naPaleta('#A53668')), { grad: 'liso', n: 1, ponta: 'seca' });
  const retinaF = tubo(desloca(PAREDE, 0.29), 0.19, tons(naPaleta('#FF9E6E')), { grad: 'liso', n: 1, ponta: 'seca', z: 0.0004 });
  const retinaI = tubo(desloca(PAREDE, 0.10), 0.19, tons(naPaleta('#FFD27A')), { grad: 'liso', n: 1, ponta: 'seca', z: 0.0008 });
  const fovea = elipse(0.4, 1.0, COR.amarelo, { x: OL.fovea[0] + 0.15, y: OL.fovea[1], z: 0.0012, grad: 'd' });

  // ---- vítreo: o gel, com o canal hialoide (faixa clara da lente ao disco) e uns filamentos
  const filamentos = [[[-2, 5], [-3, 2], [-1.5, -1]], [[0, 6], [-2.5, 3], [-1, 0.5]], [[-4, 3], [-5, 0], [-3.5, -3]]].map((p) => tubo(p, 0.07, BRANCO, { grad: 'liso', op: 0.3, n: 4, ponta: 'seca' }));
  const vitreo = vol(V, tons(naPaleta('#C8F1FF')), { n: 3, semente: semente + 2, forca: 0.35, rim: false, passo: 0.02, espec: [[-3.2, 3.6, 1.1, 35], [1.2, -6.2, 0.45, 35]], filhos: [poligono(amostrar(OL.canal, 2, true), tons(naPaleta('#F2FCFF')), { grad: 'liso', op: 0.45, z: 0.0004 }), ...filamentos] });

  // ---- corpo ciliar (rosa) com os processos, e a zônula (fibras finas até a lente)
  const ciliar = [OL.ciliarE, OL.ciliarD].map((pts, i) => vol(pts, tons(naPaleta('#FF8CA8')), { n: 3, semente: semente + 3 + i, forca: 0.4, espec: [], rim: false }));
  const lenteC = [8.05, 0];
  const zonula = [[[9.5, 3.9], [9.0, 3.5]], [[9.0, 4.1], [8.4, 3.7]], [[8.5, 4.3], [7.9, 3.4]], [[9.5, -3.9], [9.0, -3.5]], [[9.0, -4.1], [8.5, -3.7]], [[8.5, -4.3], [8.0, -3.4]], [[8.3, 4.2], [6.9, 1.6]], [[8.3, -4.2], [6.9, -1.7]]]
    .map((p) => tubo(p, 0.06, tons(naPaleta('#FFF1D0')), { grad: 'liso', n: 2, z: 0.001, op: 0.9 }));

  // ---- lente: biconvexa, clara, com camadas em cebola e um brilho; fica logo atrás da íris
  const lenteF = OL.lente;
  const lente = vol(lenteF, tons(naPaleta('#FFF1CC')), { n: 4, semente: semente + 5, forca: 0.35, passo: 0.02, espec: [[9.2, 1.9, 0.6, 80]], filhos: () => [0.8, 0.6, 0.4].map((f, i) => poligono(amostrar(escala(lenteF, f, lenteC), 2, true), i % 2 ? tons(naPaleta('#FFE3A3')) : tons(naPaleta('#FFF8E0')), { grad: 'd', forca: 0.4, op: 0.55, z: i * 0.0003 })) });
  const lenteG = ancora(lenteC[0], lenteC[1], [lente], 'cristalino');

  // ---- câmara anterior (humor aquoso): da face de trás da córnea à íris e à lente
  const CD = OL.corneaDentro;
  const aquoso = poligono(amostrar([...CD, [10.3, -3.5], [10.3, -2.3], [10.2, -1.4], [9.9, -1.4], [9.75, -0.2], [9.9, 1.5], [10.3, 1.5], [10.3, 2.5], [10.4, 3.5]], 2, true), tons(naPaleta('#E4F8FF')), { grad: 'v', forca: 0.3, op: 0.85 });

  // ---- íris: duas línguas finas presas no ângulo; a pupila é o vão entre as pontas
  const corIris = tons(IRIS[iris] ? IRIS[iris].base : IRIS.azul.base);
  const lingua = (pts, raizY, sem) => {
    const ponta = pts.reduce((m, p) => (Math.abs(p[1]) < Math.abs(m[1]) ? p : m), pts[0]);
    const v = vol(pts, corIris, { n: 2, rim: false, semente: sem, forca: 0.45, espec: [], filhos: [tubo([[ponta[0] + 0.32, ponta[1]], [ponta[0] - 0.32, ponta[1]]], 0.2, tons(naPaleta('#150F3A')), { grad: 'liso', n: 2, op: 0.9 })] });
    return ancora(10.05, raizY, [v], 'iris');
  };
  const irisE = lingua(OL.irisE, 4.3, semente + 6), irisD = lingua(OL.irisD, -4.5, semente + 7);

  // ---- córnea: a face de fora (a da prancha) e a de trás; um fio claro no epitélio e o reflexo
  const outro = [...E.slice(49), ...E.slice(0, 4)];
  const cornea = poligono(amostrar([...outro, ...CD], 2, true), tons(naPaleta('#BCE9FF')), { grad: 'v', forca: 0.5, z: 0.002 });
  const epitelio = tubo(desloca(outro, -0.12).map((p) => [p[0], p[1]]), 0.14, tons(naPaleta('#E6F8FF')), { grad: 'liso', n: 2, ponta: 'seca', op: 0.85, z: 0.003 });
  const reflexo = elipse(0.32, 1.6, tons(naPaleta('#FFFFFF')), { x: 12.8, y: 2.0, rot: 8, z: 0.03, grad: 'liso', op: 0.55 });
  const reflexo2 = circulo(0.2, tons(naPaleta('#FFFFFF')), { x: 13.0, y: 3.4, z: 0.031, grad: 'liso', op: 0.75 });

  // ---- contexto (anatomia): os dois músculos retos e as pálpebras
  const retoSup = reto(1, 76, 160, semente + 8), retoInf = reto(-1, 76, 144, semente + 9);
  const lidSup = palpebra(1, semente + 10), lidInf = palpebra(-1, semente + 11);

  const partes = [retoSup, retoInf, esclera, nervo, arteria, coroide, retinaF, retinaI, fovea, vitreo, ...ciliar, aquoso, ...zonula, lenteG, irisE, irisD, cornea, epitelio, reflexo, reflexo2, lidInf, lidSup];
  empilhar(raiz, partes, 0.001);

  // luz que entra e converge (variante): feixes que se desenham e uma faísca na fóvea
  const feixes = [];
  const rays = grupo('raios');
  const FV = OL.fovea;
  if (raios) {
    [-2.6, -1.1, 1.1, 2.6].forEach((y0) => {
      const g = linhaQueSeDesenha(amostrar([[24, y0], [13, y0], [9.8, y0 * 0.72], [6.6, y0 * 0.46], [-1, y0 * 0.16 + FV[1] * 0.7], [FV[0] + 0.2, FV[1]]], 6, false), 0.3, COR.amarelo, { partes: 16, z: 0.05 });
      rays.add(g); feixes.push(g);
    });
    raiz.add(rays);
  }
  const faisca = estrela4(1.1, tons(COR.amarelo.luz), { x: FV[0] + 0.1, y: FV[1], z: 0.06 });
  if (raios) raiz.add(faisca);
  raiz.scale.set(0.1, 0.1, 1);

  const animar = (t) => {
    // pupila: abre e fecha suave (laço de 4 s); a íris atrasa em relação à luz. O raio vai de 1,45 mm (a da prancha) a 3,15
    const aberta = vaiEVolta(t - 0.1, 4, ease.inOut), pupila = 1.45 + 1.7 * aberta;
    irisE.scale.set(1, (4.3 - pupila) / (4.3 - 1.45), 1); irisD.scale.set(1, (4.5 - pupila) / (4.5 - 1.45), 1);
    // cristalino acomoda: engrossa quando a pupila fecha (perto) com leve atraso
    const acomoda = ease.inOut(1 - vaiEVolta(t - 0.35, 4, ease.inOut));
    lenteG.scale.set(1 + 0.18 * acomoda, 1 - 0.05 * acomoda, 1);
    // piscada: a de cima gira 30 graus em torno do globo e a de baixo 22, até as margens se encontrarem
    const pi = piscada(t, 4, 0.3, 0.5) ** 2; // seno ao quadrado: parte e chega com velocidade zero
    lidSup.rotation.z = -rad(30) * pi; lidInf.rotation.z = rad(22) * pi;
    reflexo.scale.set(1, 1 - 0.2 * pi, 1);
    if (raios) {
      feixes.forEach((g, i) => { const u = entre(ciclo(t - i * 0.12, 4), 0.1, 0.55, ease.inOut); g.userData.revelar(u, 0.5); });
      const f = entre(ciclo(t, 4), 0.49, 0.58, ease.suave) * (1 - entre(ciclo(t, 4), 0.62, 0.85)); // abre suave, não de uma vez
      faisca.scale.setScalar(0.001 + f); faisca.rotation.z = f * 0.9;
    }
  };
  animar(0);
  return { raiz, animar };
}
