// Fichas dos veículos de rua em vista lateral (sedan, hatch, suv, van, picape, táxi, polícia, ambulância, bombeiro, caminhão, ônibus).
// Cada ficha é lida por veiculo() em carros_base.js. Unidade: metro; origem no centro entre as rodas; frente em +x.
// Todos os desenhos são genéricos e inventados aqui: nenhuma silhueta copia um modelo real.
// Movimento próprio de cada peça (além do plano comum descrito em carros_base.js):
//   taxi ........... letreiro do teto com halo que respira (vaiEVolta)
//   policia ........ barra de sirene com 2 lâmpadas que alternam com transição suave + holofote
//   ambulancia ..... idem, com 2ª barra traseira; cruz arredondada genérica (a cruz vermelha oficial é símbolo protegido)
//   bombeiro ....... escada no teto e mangueira enrolada seguem a carroceria com atraso e passam do ponto; sirene
//   picape ......... carga solta (caixas, barris) quica com atraso e amplitude diferentes por peça (cadeia)
//   caminhao ....... para-lama de borracha pendular (atrasa, passa do ponto), baú que segue a cabine com atraso, chaminé com fumaça
//   onibus ......... passageiros em pé seguem a carroceria (atraso por pessoa), placa de linha com brilho
import { COR, tons } from '../kit/cor.js';
import { circulo, elipse, retangulo, anel, poligono, traco, grupo, pivo } from '../kit/forma.js';
import { volume } from '../kit/detalhe.js';
import { halo } from '../kit/forma.js';
import { vaiEVolta } from '../kit/anim.js';
import { daPeca } from '../kit/camadas.js'; // brilho do letreiro e das luzes de gabarito é da peça (assunto)
import { veiculo, suavizar, sirene, fumaca, animavel, opac, noTopo, caixaVol } from './carros_base.js';

const T = (h) => tons(h);
const BR = COR.branco;
const rad = (g) => (g * Math.PI) / 180;

// peça que segue a carroceria com atraso e passa do ponto: sobe com o heave atrasado e inclina com o pitch atrasado
function seguir(ctx, obj, y0, { atraso = 0.1, k = 0.04, kr = 1.2, fase = 0 } = {}) {
  ctx.anim.push((t, S) => {
    const tl = t - atraso;
    obj.position.y = y0 + k * S.heave(tl);
    obj.rotation.z = rad(-kr * S.pitch(tl) + 0.8 * Math.sin(6.283 * 0.9 * t + fase));
  });
  return obj;
}

// ---------- carros de passeio ----------
export const SEDAN = {
  nome: 'sedan', cor: 'magenta', acento: 'amarelo', L: 4.64,
  rodas: [{ x: -1.38, R: 0.34 }, { x: 1.38, R: 0.34 }],
  perfil: [[-2.32, 0.24, 0.08], [-2.34, 0.66, 0.12], [-2.24, 0.94, 0.12], [-1.58, 0.98, 0.05], [-0.96, 1.42, 0.2], [0.3, 1.44, 0.22],
    [1.06, 1.0, 0.05], [1.98, 0.92, 0.22], [2.34, 0.72, 0.16], [2.34, 0.24, 0.08]],
  vidros: [[[-1.4, 1.03], [-0.98, 1.35], [-0.3, 1.35], [-0.3, 1.03]], [[-0.14, 1.03], [-0.14, 1.35], [0.36, 1.36], [0.93, 1.03]]],
  bancos: [[-0.72, 1.02], [0.14, 1.02]],
  portas: [[-0.95, 0.3, 0.96], [-0.22, 0.3, 1.36], [0.88, 0.3, 0.96]],
  macanetas: [[-0.6, 0.84], [0.5, 0.84]],
  ombro: [-2.0, 1.8, 0.86], teto: null, tetoY: 1.0,
  retrovisor: [0.98, 1.06], antena: [-1.4, 0.99], tampa: [-1.95, 0.8], escape: [-2.05, 0.14],
  paraChoques: [[-2.24, 0.34, 0.26, 0.18], [2.24, 0.34, 0.26, 0.18]],
  farol: [2.27, 0.74, 0.2, 0.13],
  lanterna: [-2.29, 0.76, 0.12, 0.18],
  extras: (c) => ({ frente: [
    // spoiler traseiro e frisos (2ª cor): pequenos volumes
    poligono([[-2.3, 0.98], [-2.04, 1.03], [-2.04, 1.07], [-2.3, 1.03]], COR.grafite, { grad: 'v' }),
    retangulo(0.06, 0.05, COR.grafite, { x: -2.18, y: 0.97, grad: 'liso' }),
  ] }),
};

export const HATCH = {
  nome: 'hatch', cor: 'turquesa', acento: 'amarelo', L: 3.98,
  rodas: [{ x: -1.2, R: 0.32 }, { x: 1.2, R: 0.32 }],
  perfil: [[-1.98, 0.24, 0.08], [-2.0, 0.62, 0.12], [-1.94, 1.0, 0.14], [-1.62, 1.38, 0.2], [0.12, 1.42, 0.22], [0.86, 1.0, 0.05],
    [1.62, 0.94, 0.2], [1.98, 0.74, 0.16], [1.98, 0.24, 0.08]],
  vidros: [[[-1.8, 1.04], [-1.55, 1.33], [-0.32, 1.33], [-0.32, 1.04]], [[-0.16, 1.04], [-0.16, 1.33], [0.2, 1.34], [0.74, 1.04]]],
  bancos: [[-0.95, 1.03], [0.05, 1.03]],
  portas: [[-0.7, 0.3, 0.96], [-0.24, 0.3, 1.33], [0.7, 0.3, 0.96]],
  macanetas: [[-0.5, 0.84], [0.42, 0.84]],
  ombro: [-1.8, 1.5, 0.86], teto: null, tetoY: 1.0,
  retrovisor: [0.7, 1.07], antena: [-1.25, 1.39], tampa: [-1.78, 0.84], escape: [-1.7, 0.14],
  paraChoques: [[-1.9, 0.34, 0.24, 0.17], [1.9, 0.34, 0.24, 0.17]],
  farol: [1.92, 0.76, 0.18, 0.12],
  lanterna: [-1.95, 0.8, 0.1, 0.2],
  extras: () => ({ frente: [
    poligono([[-1.7, 1.37], [-1.28, 1.44], [-1.26, 1.48], [-1.7, 1.42]], COR.grafite, { grad: 'v' }),          // aerofólio no alto da tampa
    retangulo(0.05, 0.08, COR.grafite, { x: -1.55, y: 1.37, grad: 'liso' }),
  ] }),
};

export const SUV = {
  nome: 'suv', cor: 'laranja', acento: 'grafite', L: 4.76, massa: 1.3,
  rodas: [{ x: -1.42, R: 0.4, raios: 6 }, { x: 1.42, R: 0.4, raios: 6 }], soleira: 0.32, folgaArco: 0.1,
  perfil: [[-2.38, 0.3, 0.08], [-2.4, 0.8, 0.12], [-2.38, 1.12, 0.14], [-2.3, 1.7, 0.2], [0.42, 1.74, 0.22], [1.14, 1.16, 0.06],
    [2.0, 1.06, 0.22], [2.38, 0.86, 0.18], [2.38, 0.3, 0.08]],
  vidros: [[[-2.22, 1.22], [-2.19, 1.64], [-0.3, 1.65], [-0.3, 1.22]], [[-0.14, 1.22], [-0.14, 1.65], [0.46, 1.66], [1.05, 1.22]]],
  bancos: [[-1.55, 1.21, 1.1], [-0.8, 1.21, 1.1], [0.1, 1.21, 1.1]],
  portas: [[-0.82, 0.36, 1.1], [-0.22, 0.36, 1.65], [0.86, 0.36, 1.1]],
  macanetas: [[-0.55, 1.0], [0.5, 1.0]],
  ombro: [-2.1, 1.8, 1.0], saia: [0.32, 0.2],
  retrovisor: [1.1, 1.26], antena: [-2.1, 1.74], tampa: [-2.1, 1.0], escape: [-2.15, 0.2],
  paraChoques: [[-2.32, 0.44, 0.26, 0.2], [2.32, 0.44, 0.26, 0.2]],
  farol: [2.31, 0.92, 0.2, 0.14],
  lanterna: [-2.35, 0.98, 0.1, 0.3],
  extras: (c) => {
    const trilho = [traco([[-2.0, 1.79], [0.2, 1.79]], 0.045, COR.grafite, { ponta: 'seca' }), retangulo(0.05, 0.08, COR.grafite, { x: -1.9, y: 1.76 }), retangulo(0.05, 0.08, COR.grafite, { x: 0.1, y: 1.76 })];
    const estribo = retangulo(2.3, 0.07, COR.grafite, { x: 0.0, y: 0.34, raio: 0.03, grad: 'v', op: 0.95 });
    const frente = [...trilho, estribo];
    if (c.o.bagageiro) { // caixa de teto: volume de 3 tons com friso
      const cx = volume(1.5, 0.3, COR[c.o.bagageiro], { raio: 0.14, x: -0.9, y: 1.96, ancora: [0.5, 0.5], z: 0.01 });
      frente.push(cx, retangulo(1.3, 0.03, T(COR[c.o.bagageiro].luz), { x: -0.9, y: 2.04, grad: 'liso', z: 0.03, op: 0.8 }));
    }
    return { frente };
  },
};

export const PICAPE = {
  nome: 'picape', cor: 'azul', acento: 'amarelo', L: 5.36, massa: 1.3,
  rodas: [{ x: -1.6, R: 0.38 }, { x: 1.6, R: 0.38 }], soleira: 0.3, folgaArco: 0.1,
  perfil: [[-2.68, 0.3, 0.08], [-2.7, 1.08, 0.1], [-0.62, 1.1, 0.04], [-0.52, 1.78, 0.18], [0.5, 1.8, 0.22], [1.15, 1.14, 0.05],
    [2.2, 1.06, 0.2], [2.68, 0.86, 0.16], [2.68, 0.3, 0.08]],
  vidros: [[[-0.42, 1.18], [-0.38, 1.7], [0.5, 1.72], [1.02, 1.18]]],
  bancos: [[0.3, 1.17]],
  portas: [[-0.5, 0.36, 1.12], [1.0, 0.36, 1.12], [-2.5, 0.36, 1.08]],
  macanetas: [[0.5, 0.92]],
  ombro: [-2.4, 2.1, 0.98],
  retrovisor: [1.0, 1.22], antena: [-0.4, 1.78], tampa: [-0.3, 0.92], escape: [-2.2, 0.16],
  paraChoques: [[-2.62, 0.4, 0.26, 0.2], [2.62, 0.4, 0.26, 0.2]],
  farol: [2.62, 0.94, 0.2, 0.14],
  lanterna: [-2.66, 0.98, 0.1, 0.24],
  extras: (c) => {
    // borda da caçamba (volume) e carga solta que quica com atraso diferente por peça (variantes: vazia, caixas, barris)
    const frente = [volume(2.08, 0.1, COR.grafite, { raio: 0.04, x: -1.65, y: 1.14, z: 0.02 }), retangulo(2.0, 0.02, T(COR.cinza.luz), { x: -1.65, y: 1.17, grad: 'liso', z: 0.04, op: 0.7 })];
    const peca = (g, y0, i, k = 0.06) => { frente.push(seguir(c, g, y0, { atraso: 0.12 + i * 0.07, k, kr: 2.5 + i, fase: i * 1.3 })); };
    const carga = c.o.carga;
    if (carga === 'caixas') {
      [[-1.9, 1.4, 0.62, 0.5, 'amarelo'], [-1.15, 1.35, 0.56, 0.4, 'turquesa'], [-1.85, 1.83, 0.5, 0.36, 'coral']].forEach(([x, y, w, h, cn], i) => {
        const g = grupo('caixa', [volume(w, h, COR[cn], { raio: 0.04 }), retangulo(w * 0.5, 0.04, T(COR[cn].luz), { y: h * 0.28, grad: 'liso', z: 0.05, op: 0.7 }), retangulo(0.04, h, T(COR[cn].sombra), { grad: 'liso', z: 0.05, op: 0.5 })], { x, y });
        peca(g, y, i);
      });
    } else if (carga === 'barris') {
      [-2.1, -1.6, -1.1].forEach((x, i) => {
        const g = grupo('barril', [volume(0.38, 0.62, COR.verde, { raio: 0.1 }), retangulo(0.38, 0.05, COR.grafite, { y: 0.14, grad: 'v', z: 0.05 }), retangulo(0.38, 0.05, COR.grafite, { y: -0.14, grad: 'v', z: 0.05 }), elipse(0.15, 0.03, T(COR.verde.luz), { y: 0.3, grad: 'liso', z: 0.05 })], { x, y: 1.45 });
        peca(g, 1.45, i, 0.05);
      });
    }
    return { frente };
  },
};

// ---------- taxi (sedan com lâmpada de teto e faixa quadriculada; sem texto) ----------
export const TAXI = {
  ...SEDAN, nome: 'taxi', cor: 'amarelo', ombro: null,
  extras: (c) => {
    const p = [retangulo(1.8, 0.26, BR, { x: 0, y: 0.65, grad: 'liso' })];
    const n = 16, w = 1.8 / n;
    for (let i = 0; i < n; i++) p.push(retangulo(w, 0.13, COR.tinta, { x: -0.9 + w * (i + 0.5), y: i % 2 ? 0.715 : 0.585, grad: 'liso' }));
    p.push(retangulo(1.8, 0.02, T(COR.tinta.base), { x: 0, y: 0.52, grad: 'liso', op: 0.5 }));
    const letreiro = grupo('letreiro', [volume(0.52, 0.15, COR.amarelo, { raio: 0.05 }), retangulo(0.3, 0.05, BR, { y: 0.01, raio: 0.02, grad: 'liso', z: 0.05, op: 0.85 })], { x: -0.3, y: 1.56 });
    const base = retangulo(0.58, 0.05, COR.grafite, { x: -0.3, y: 1.465, raio: 0.02 });
    const h1 = daPeca(animavel(noTopo(halo(0.55, COR.amarelo.luz, 0.5, { x: -0.3, y: 1.56, z: 0.1 })))); // brilho do letreiro: do táxi
    c.anim.push((t) => { const k = 0.7 + 0.3 * vaiEVolta(t, 2.2); h1.scale.setScalar(k); opac(h1, k); });
    return { pintura: p, frente: [base, letreiro], topo: [h1] };
  },
};

// ---------- viatura de polícia (sedan; faixas genéricas, sem emblema) ----------
export const POLICIA = {
  ...SEDAN, nome: 'carro-de-policia', cor: 'azul', acento: 'branco', ombro: null,
  extras: (c) => {
    const faixa = COR[c.o.faixa || 'vermelho'];
    const painel = poligono(suavizar([[-2.0, 0.28, 0.03], [-2.0, 0.86, 0.03], [0.9, 0.86, 0.03], [1.22, 0.28, 0.03]], 0.05), c.acento, { grad: 'v', forca: 0.4 });
    const risca = poligono(suavizar([[-2.0, 0.86, 0.01], [-2.0, 0.92, 0.01], [0.96, 0.92, 0.01], [1.0, 0.86, 0.01]], 0.02), faixa, { grad: 'liso' });
    const risca2 = poligono([[-2.0, 0.56], [1.1, 0.56], [1.13, 0.6], [-2.0, 0.6]], faixa, { grad: 'liso', op: 0.9 });
    const holofote = grupo('holofote', [circulo(0.06, COR.grafite, { grad: 'r' }), circulo(0.04, T(COR.amarelo.luz), { grad: 'r', z: 0.02 }), circulo(0.016, BR, { x: -0.01, y: 0.012, grad: 'liso', z: 0.03 })], { x: 0.92, y: 1.22 });
    const defensa = volume(0.12, 0.42, COR.grafite, { raio: 0.04, x: 2.4, y: 0.5, ancora: [0.5, 0.5], z: 0.05 });
    return { pintura: [painel, risca, risca2], frente: [holofote, defensa], topo: sirene(c, -0.3, 1.455, { larg: 0.66, ligada: c.o.sirene !== false }) };
  },
};

// ---------- van, ambulância ----------
const VAN_PERFIL = [[-2.7, 0.28, 0.1], [-2.72, 1.0, 0.12], [-2.7, 2.0, 0.16], [-2.6, 2.1, 0.2], [1.5, 2.12, 0.28], [2.3, 1.3, 0.18], [2.66, 1.02, 0.18], [2.7, 0.3, 0.08]];
const VAN_BASE = {
  L: 5.46, massa: 1.4, rodas: [{ x: -1.65, R: 0.36 }, { x: 1.65, R: 0.36 }], soleira: 0.3, folgaArco: 0.09, perfil: VAN_PERFIL,
  paraChoques: [[-2.64, 0.4, 0.26, 0.2], [2.62, 0.4, 0.26, 0.2]],
  farol: [2.64, 1.04, 0.18, 0.16], lanterna: [-2.67, 1.25, 0.1, 0.34],
  retrovisor: [2.2, 1.42], escape: [-2.2, 0.16], tampa: [-2.5, 1.0],
};
const JANELA_CABINE = [[1.0, 1.36], [1.0, 1.96], [1.55, 1.99], [2.17, 1.36]];
export const VAN = {
  ...VAN_BASE, nome: 'van', cor: 'turquesa', acento: 'amarelo',
  vidros: [JANELA_CABINE, [[-1.95, 1.5], [-1.95, 1.96], [-0.62, 1.96], [-0.62, 1.5]], [[-0.4, 1.5], [-0.4, 1.96], [0.82, 1.96], [0.82, 1.5]]],
  bancos: [[1.45, 1.35], [-1.3, 1.5], [0.2, 1.5]],
  portas: [[-0.5, 0.36, 1.98], [0.95, 0.36, 1.98], [2.1, 0.36, 1.3]],
  macanetas: [[0.6, 1.2], [1.5, 1.2]],
  ombro: [-2.5, 1.0, 1.3], saia: [0.3, 0.24],
  extras: (c) => {
    const pintura = [retangulo(5.2, 0.2, c.acento, { x: -0.1, y: 0.98, raio: 0.04, grad: 'v', forca: 0.4 }), retangulo(5.2, 0.03, T(c.acento.luz), { x: -0.1, y: 1.08, grad: 'liso', op: 0.8 }),
      retangulo(1.5, 0.06, T(c.cor.sombra), { x: -0.1, y: 1.6, grad: 'liso', op: 0.5 })]; // trilho da porta de correr
    const rack = [traco([[-2.2, 2.2], [0.9, 2.2]], 0.04, COR.grafite, { ponta: 'seca' }), retangulo(0.05, 0.1, COR.grafite, { x: -2.1, y: 2.15 }), retangulo(0.05, 0.1, COR.grafite, { x: 0.8, y: 2.15 })];
    const ventoinha = volume(0.5, 0.1, COR.cinza, { raio: 0.04, x: -1.6, y: 2.19, z: 0.02 });
    return { pintura, frente: [...rack, ventoinha] };
  },
};

export const AMBULANCIA = {
  ...VAN_BASE, nome: 'ambulancia', cor: 'branco', acento: 'laranja',
  vidros: [JANELA_CABINE, [[-2.3, 1.55], [-2.3, 1.9], [-1.95, 1.9], [-1.95, 1.55]]],
  bancos: [[1.45, 1.35]],
  portas: [[-1.2, 0.36, 1.98], [0.95, 0.36, 1.98]],
  macanetas: [[0.6, 1.2], [1.5, 1.2]],
  saia: [0.3, 0.24],
  extras: (c) => {
    // faixa lateral, cruz arredondada genérica (a cor é sempre a do acento) e duas barras de sirene
    const faixa = [retangulo(5.2, 0.22, c.acento, { x: -0.1, y: 0.98, raio: 0.04, grad: 'v', forca: 0.4 }), retangulo(5.2, 0.05, c.acento, { x: -0.1, y: 0.78, grad: 'liso' }), retangulo(5.2, 0.025, T(c.acento.luz), { x: -0.1, y: 1.1, grad: 'liso', op: 0.8 })];
    const cruz = [retangulo(0.78, 0.24, c.acento, { x: -0.55, y: 1.55, raio: 0.1, grad: 'v', forca: 0.4 }), retangulo(0.24, 0.78, c.acento, { x: -0.55, y: 1.55, raio: 0.1, grad: 'v', forca: 0.4 }), retangulo(0.5, 0.04, T(c.acento.luz), { x: -0.55, y: 1.6, grad: 'liso', op: 0.75, z: 0.01 })];
    const trazeira = grupo('lanterna-teto', [retangulo(0.5, 0.05, COR.grafite, { raio: 0.02 }), circulo(0.04, COR.laranja, { x: -0.1, y: 0.05, grad: 'r' }), circulo(0.04, COR.laranja, { x: 0.1, y: 0.05, grad: 'r' })], { x: -2.4, y: 2.15 });
    return { pintura: [...faixa, ...cruz], frente: [trazeira, volume(0.6, 0.12, COR.cinza, { raio: 0.05, x: -0.5, y: 2.19, z: 0.02 })], topo: sirene(c, 1.0, 2.14, { larg: 0.7, ligada: c.o.sirene !== false }) };
  },
};

// ---------- caminhão (cabine + baú) ----------
export const CAMINHAO = {
  nome: 'caminhao', cor: 'laranja', acento: 'turquesa', L: 8.7, massa: 2,
  rodas: [{ x: 3.0, R: 0.52, raios: 6 }, { x: -2.2, R: 0.52, raios: 6 }, { x: -3.55, R: 0.52, raios: 6 }], soleira: 0.52, folgaArco: 0.1,
  perfil: [[2.15, 0.55, 0.05], [2.15, 2.9, 0.15], [3.3, 3.0, 0.25], [3.95, 2.2, 0.2], [4.3, 2.05, 0.12], [4.3, 0.55, 0.1]],
  vidros: [[[2.4, 2.12], [2.4, 2.86], [3.22, 2.9], [3.9, 2.2]]],
  bancos: [[2.9, 2.1, 1.15]],
  portas: [[2.32, 0.7, 2.9], [3.98, 0.7, 2.1]],
  macanetas: [[3.5, 1.85]],
  saia: [0.55, 0.3], retrovisor: [3.95, 2.35], escape: null, tampa: [2.6, 1.2],
  paraChoques: [[4.27, 0.7, 0.26, 0.24]],
  farol: [4.27, 1.25, 0.14, 0.26],
  lanterna: [-4.33, 1.5, 0.1, 0.36],
  extras: (c) => {
    const ac = c.acento, frente = [];
    // chassi, baú com volume (segue a cabine com atraso), faixa na cor da cabine, nervuras e para-choque traseiro
    frente.push(retangulo(6.5, 0.32, COR.tinta, { x: -1.1, y: 0.78, grad: 'liso' }));
    const bau = grupo('bau', [caixaVol(6.15, 2.5, ac, { raio: 0.1 }), retangulo(6.15, 0.2, c.cor, { y: 0.62, grad: 'v', forca: 0.4, z: 0.05 }), retangulo(6.15, 0.04, T(c.cor.luz), { y: 0.72, grad: 'liso', z: 0.06, op: 0.8 })], { x: -1.15, y: 2.2 });
    for (let i = 0; i < 7; i++) bau.add(retangulo(0.035, 2.2, tons(ac.sombra), { x: -2.75 + i * 0.85, y: 0, grad: 'liso', op: 0.4, z: 0.05 }));
    for (let i = 0; i < 6; i++) bau.add(retangulo(0.16, 0.06, i % 2 ? COR.vermelho : BR, { x: -2.9 + i * 0.17, y: -1.0, grad: 'liso', z: 0.06 })); // fita refletiva
    seguir(c, bau, 2.2, { atraso: 0.16, k: 0.05, kr: 0.8 });
    frente.push(bau, retangulo(0.1, 0.5, COR.grafite, { x: -4.28, y: 0.9, raio: 0.04 }));
    // para-lama de borracha pendular atrás das rodas
    const lama = pivo(-4.1, 1.0, [retangulo(0.34, 0.5, COR.grafite, { y: -0.25, raio: 0.04, grad: 'v' }), retangulo(0.2, 0.2, T(COR.cinza.luz), { y: -0.25, grad: 'liso', z: 0.02, op: 0.55 })]);
    c.anim.push((t, S) => { lama.rotation.z = rad(-6 + 9 * S.pitch(t - 0.2) + 3 * Math.sin(6.283 * 0.8 * t)); });
    frente.push(lama);
    // luzes de gabarito no teto da cabine, tanque de combustível entre os eixos, degrau, painel no baú com rebites e lanterna de ré
    for (const lx of [2.55, 2.8, 3.05]) frente.push(circulo(0.04, COR.laranja, { x: lx, y: 3.03, grad: 'r', z: 0.03 }), daPeca(halo(0.2, COR.laranja.luz, 0.5, { x: lx, y: 3.05, z: 0.9 })));
    frente.push(volume(1.1, 0.42, COR.cinza, { raio: 0.2, x: 0.5, y: 0.66, z: -0.01 }), retangulo(0.04, 0.44, COR.grafite, { x: 0.15, y: 0.66, grad: 'liso', z: 0.03 }), retangulo(0.04, 0.44, COR.grafite, { x: 0.85, y: 0.66, grad: 'liso', z: 0.03 }));
    frente.push(volume(0.6, 0.07, COR.grafite, { raio: 0.03, x: 3.05, y: 0.62, z: 0.04 }), volume(0.7, 0.07, COR.grafite, { raio: 0.03, x: 3.05, y: 1.0, z: 0.04 }));
    bau.add(retangulo(4.4, 1.0, tons(ac.sombra), { x: 0.2, y: 0.1, raio: 0.1, grad: 'v', op: 0.4, z: 0.04 }));
    for (let i = 0; i < 10; i++) bau.add(circulo(0.028, T(ac.luz), { x: -1.85 + i * 0.5, y: 0.55, grad: 'r', z: 0.07 }), circulo(0.028, T(ac.luz), { x: -1.85 + i * 0.5, y: -0.35, grad: 'r', z: 0.07 }));
    // chaminé de escape atrás da cabine
    frente.push(retangulo(0.12, 1.5, COR.cinza, { x: 2.0, y: 1.8, raio: 0.05, grad: 'h' }), retangulo(0.16, 0.08, T(COR.cinza.luz), { x: 2.0, y: 2.58, raio: 0.03, grad: 'liso' }));
    const fum = fumaca(2.0, 2.65, { escala: 1.1, sentido: -1 });
    c.anim.push((t) => fum.animar(t));
    frente.push(fum.g);
    return { frente };
  },
};

// ---------- ônibus urbano ----------
const janelasOnibus = [];
for (let i = 0; i < 7; i++) { const x0 = -4.95 + i * 1.05; janelasOnibus.push([[x0, 1.5], [x0, 2.68], [x0 + 0.93, 2.68], [x0 + 0.93, 1.5]]); }
janelasOnibus.push([[3.38, 0.78], [3.38, 2.68], [3.8, 2.68], [3.8, 0.78]], [[3.84, 0.78], [3.84, 2.68], [4.26, 2.68], [4.26, 0.78]]);
janelasOnibus.push([[4.4, 1.5], [4.4, 2.8], [4.85, 2.8], [4.97, 2.4], [4.97, 1.5]]);
export const ONIBUS = {
  nome: 'onibus', cor: 'amarelo', acento: 'grafite', L: 10.7, massa: 2.4,
  rodas: [{ x: -2.8, R: 0.5, raios: 6 }, { x: 2.8, R: 0.5, raios: 6 }], soleira: 0.5, folgaArco: 0.1,
  perfil: [[-5.3, 0.45, 0.15], [-5.34, 1.0, 0.1], [-5.3, 3.1, 0.28], [4.6, 3.16, 0.3], [5.05, 2.75, 0.3], [5.12, 1.0, 0.12], [5.1, 0.45, 0.12]],
  vidros: janelasOnibus,
  bancos: [[-4.45, 1.48, 1.2], [-3.4, 1.48, 1.2], [-2.35, 1.48, 1.3], [-0.25, 1.48, 1.2], [0.8, 1.48, 1.25], [1.85, 1.48, 1.2], [4.1, 0.9, 1.2]],
  portas: [[3.34, 0.6, 2.75], [3.82, 0.6, 2.75], [4.3, 0.6, 2.75]],
  saia: [0.45, 0.38], retrovisor: [4.95, 2.55], escape: [-4.6, 0.3], tampa: [-3.5, 0.9],
  paraChoques: [[-5.28, 0.6, 0.26, 0.26], [5.06, 0.6, 0.26, 0.26]],
  farol: [5.08, 1.15, 0.14, 0.26],
  lanterna: [-5.33, 1.3, 0.1, 0.42],
  extras: (c) => {
    const pintura = [retangulo(10.2, 0.22, c.acento, { x: -0.1, y: 1.2, grad: 'v', forca: 0.4 }), retangulo(10.2, 0.08, c.acento, { x: -0.1, y: 2.98, grad: 'liso' }), retangulo(10.2, 0.03, T(c.acento.luz), { x: -0.1, y: 1.3, grad: 'liso', op: 0.8 }),
      retangulo(10.2, 0.05, T(c.cor.luz), { x: -0.1, y: 3.06, grad: 'liso', op: 0.9 })];
    const frente = [volume(2.0, 0.24, COR.cinza, { raio: 0.08, x: -1.2, y: 3.28, z: 0.02 }), volume(0.6, 0.18, COR.cinza, { raio: 0.06, x: 1.2, y: 3.26, z: 0.02 })];
    // placa de linha (sem letra): barra âmbar acesa com brilho
    const placa = grupo('placa', [retangulo(0.9, 0.2, COR.tinta, { raio: 0.04, grad: 'liso' }), retangulo(0.7, 0.08, COR.laranja, { raio: 0.03, grad: 'v', z: 0.01 }), retangulo(0.5, 0.02, BR, { y: 0.0, grad: 'liso', z: 0.02, op: 0.5 })], { x: 4.78, y: 3.0, z: 0.02 });
    frente.push(placa);
    return { pintura, frente };
  },
};

// ---------- caminhão de bombeiro (genérico: escada, compartimentos e sirene; sem emblema) ----------
export const BOMBEIRO = {
  nome: 'carro-de-bombeiro', cor: 'vermelho', acento: 'amarelo', L: 8.5, massa: 2,
  rodas: [{ x: 2.9, R: 0.5, raios: 6 }, { x: -2.5, R: 0.5, raios: 6 }], soleira: 0.52, folgaArco: 0.1,
  perfil: [[-4.2, 0.52, 0.12], [-4.22, 2.5, 0.14], [2.2, 2.56, 0.1], [2.3, 3.08, 0.2], [3.5, 3.1, 0.25], [4.08, 2.35, 0.2], [4.2, 2.1, 0.12], [4.2, 0.52, 0.1]],
  vidros: [[[2.45, 2.3], [2.45, 3.0], [2.95, 3.02], [2.95, 2.3]], [[3.05, 2.3], [3.05, 3.02], [3.4, 3.03], [3.95, 2.3]]],
  bancos: [[2.7, 2.3, 1.1], [3.3, 2.3, 1.1]],
  portas: [[2.32, 0.7, 3.0], [3.0, 0.7, 2.3]],
  saia: [0.52, 0.3], retrovisor: [3.98, 2.45], escape: [-3.6, 0.3], tampa: [2.5, 1.3],
  paraChoques: [[4.17, 0.65, 0.28, 0.24], [-4.17, 0.65, 0.28, 0.24]],
  farol: [4.17, 1.25, 0.14, 0.26],
  lanterna: [-4.22, 1.5, 0.1, 0.4],
  extras: (c) => {
    const pintura = [retangulo(6.2, 0.14, c.acento, { x: -1.0, y: 1.78, grad: 'liso' }), retangulo(6.2, 0.03, T(c.acento.luz), { x: -1.0, y: 1.84, grad: 'liso', op: 0.8 })];
    for (const cx of [-3.4, -1.55, 0.3]) {
      pintura.push(retangulo(1.55, 1.05, T(c.cor.sombra), { x: cx, y: 1.28, raio: 0.06, grad: 'v', op: 0.7 }), retangulo(1.55, 0.03, T(c.cor.luz), { x: cx, y: 1.78, grad: 'liso', op: 0.6 }));
      for (let k = 0; k < 4; k++) pintura.push(retangulo(1.4, 0.025, T(c.cor.luz), { x: cx, y: 0.95 + k * 0.22, grad: 'liso', op: 0.5 }));
      pintura.push(retangulo(0.1, 0.05, COR.grafite, { x: cx, y: 0.88, raio: 0.02, grad: 'liso' }));
    }
    // escada: trilhos com volume e degraus; segue a carroceria com atraso (passa do ponto)
    const escada = grupo('escada', [], { x: -1.0, y: 2.86 });
    escada.add(volume(6.0, 0.05, COR.branco, { raio: 0.02, y: -0.12 }), volume(6.0, 0.05, COR.branco, { raio: 0.02, y: 0.12 }));
    for (let i = 0; i < 16; i++) escada.add(retangulo(0.03, 0.3, T(COR.cinza.luz), { x: -2.85 + i * 0.39, y: 0, grad: 'liso', z: 0.03 }));
    seguir(c, escada, 2.86, { atraso: 0.14, k: 0.06, kr: 1.6 });
    // mangueira enrolada no meio (carretel com anéis) e luzes de trabalho
    const carretel = grupo('carretel', [circulo(0.3, COR.vermelho, { grad: 'd' }), anel(0.16, 0.24, COR.cinza, { grad: 'liso' }), anel(0.07, 0.15, COR.grafite, { grad: 'liso', z: 0.01 }), circulo(0.04, T(COR.cinza.luz), { grad: 'r', z: 0.02 })], { x: -2.6, y: 2.12, z: 0.1 });
    c.anim.push((t, S) => { carretel.rotation.z = rad(2 * S.pitch(t - 0.18)); carretel.position.y = 2.12 + 0.05 * S.heave(t - 0.18); });
    const lampadas = [circulo(0.05, T(COR.amarelo.luz), { x: 2.25, y: 2.45, grad: 'r' })];
    return { pintura, frente: [escada, carretel, ...lampadas], topo: sirene(c, 3.0, 3.14, { larg: 0.9, ligada: c.o.sirene !== false }) };
  },
};

// criadores prontos (usados pelo trânsito e pela folha)
export const criar = {
  sedan: (o) => veiculo(SEDAN, o), hatch: (o) => veiculo(HATCH, o), suv: (o) => veiculo(SUV, o), van: (o) => veiculo(VAN, o),
  picape: (o) => veiculo(PICAPE, o), caminhao: (o) => veiculo(CAMINHAO, o), onibus: (o) => veiculo(ONIBUS, o), taxi: (o) => veiculo(TAXI, o),
  ambulancia: (o) => veiculo(AMBULANCIA, o), policia: (o) => veiculo(POLICIA, o), bombeiro: (o) => veiculo(BOMBEIRO, o),
};
