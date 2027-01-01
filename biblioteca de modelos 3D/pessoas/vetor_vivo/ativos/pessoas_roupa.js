// Roupas e acessórios de corpo da família `pessoas` (v4, apoio de ativos/pessoas.js): formas chapadas e poucas, no desenho da referência medida.
// REGRAS: cada roupa é a sua cor lisa com UMA sombra atrás (feita pelo volumePoly), no máximo UM detalhe (um triângulo de gola, uma gravata, uma faixa, um
// emblema pequeno) e nada de bolso, botão, cinto, costura, listra, relógio, colar ou crachá. Cada pessoa leva no máximo 5 cores (pele, cabelo, blusa, calça, sapato).
// Tudo genérico: sem insígnia, emblema, logotipo, texto nem pessoa real. Coordenadas: tronco com origem no quadril e ombros em y = tronco; coxa e canela com origem
// na articulação, caindo para -y. Cada detalhe é [malha, camada]; a camada é absoluta no tronco (7 a 9) e relativa (0 a 1) nos membros.
import { COR, tons, mistura } from '../kit/cor.js';
import { retangulo, elipse, circulo, poligono, grupo, rad } from '../kit/forma.js';
import { Zc, tom, tira, bordas } from './pessoas_forma.js';

export const ROUPAS = ['camiseta-calca', 'vestido', 'jaleco', 'terno', 'macacao-obra', 'uniforme', 'casaco-inverno', 'esportivo'];

// roupa(tipo, o, M, det) -> especificação lida por criarPessoa.
// { torso, descer, esp, manga ('curta'|'longa'|'sem'), corManga, coxa, canela (null = pele), shorts, meia, sapato:{cor,solado,tipo}, luva,
//   aba, largMembro, detalhes(), detalhesCoxa, detalhesCanela, detalhesBraco, detalhesAntebraco }
export function roupa(tipo, o, M) {
  const c1 = tom(o.cor), c2 = tom(o.cor2, 'grafite');
  const s = M.c, h = M.tronco, ws = M.ombroX, B = bordas(M);
  const base = { esp: 1, descer: 0, manga: 'curta', corManga: c1, coxa: null, canela: null, sapato: { cor: tom(o.sapato || 'marrom'), solado: 'branco', tipo: 'tenis' }, luva: null, largMembro: 1, shorts: null, meia: null };
  switch (tipo) {
    case 'vestido':
      return { ...base, torso: c1, manga: o.manga || 'curta', sapato: { cor: tom(o.sapato || o.cor2 || 'magenta'), solado: 'tinta', tipo: 'social' }, aba: { cor: c1, comp: 0.48 * s, larg: 0.6 * s, pregas: 0 } };
    case 'jaleco': {
      const calca = tom(o.calca || 'grafite');
      return { ...base, torso: c1, descer: 0.03 * s, manga: 'longa', corManga: c1, coxa: calca, canela: calca, sapato: { cor: tom(o.sapato || 'marrom'), solado: 'tinta', tipo: 'social' },
        aba: { cor: c1, comp: (o.curto ? 0.18 : 0.44) * s, larg: 0.5 * s, topo: M.quadrilX * 1.1, pregas: 0 },
        detalhes: () => [[poligono([[0.04 * ws, h - 0.004], [0.37 * ws, h - 0.004], [0.14 * ws, 0.42 * h]], c2, { grad: 'liso' }), 7]] };
    }
    case 'terno':
      return { ...base, torso: c1, descer: 0.05 * s, manga: 'longa', corManga: c1, coxa: tons(c1.base), canela: tons(c1.base), sapato: { cor: tom(o.sapato || 'marrom'), solado: 'tinta', tipo: 'social' },
        aba: { cor: c1, comp: 0.16 * s, larg: 0.42 * s, topo: M.quadrilX * 1.08, pregas: 0 },
        detalhes: () => [[poligono([[0.02 * ws, h - 0.004], [0.37 * ws, h - 0.004], [0.2 * ws, 0.44 * h]], COR.branco, { grad: 'liso' }), 7],
          [poligono([[0.17 * ws, 0.93 * h], [0.29 * ws, 0.93 * h], [0.32 * ws, 0.56 * h], [0.24 * ws, 0.46 * h], [0.15 * ws, 0.56 * h]], c2, { grad: 'liso' }), 7.3]] };
    case 'macacao-obra': {
      const faixa = tom(o.cor2 || 'amarelo');
      return { ...base, torso: c1, manga: 'longa', corManga: c1, coxa: tons(c1.base), canela: tons(c1.base), sapato: { cor: tom(o.sapato || 'marrom'), solado: 'tinta', tipo: 'bota' }, luva: o.luva ? tom(o.luva) : null, largMembro: 1.06,
        detalhes: () => [[B.faixa(h * 0.55, 0.06 * s, faixa, { grad: 'liso' }), 7]] };
    }
    case 'uniforme':
      return { ...base, torso: c1, manga: 'longa', corManga: c1, coxa: c2, canela: c2, sapato: { cor: tom(o.sapato || 'marrom'), solado: 'tinta', tipo: 'social' } };
    case 'casaco-inverno': {
      const calca = tom(o.calca || 'grafite');
      return { ...base, torso: c1, esp: 1.22, manga: 'longa', corManga: c1, coxa: calca, canela: calca, sapato: { cor: tom(o.sapato || 'marrom'), solado: 'cinza', tipo: 'bota' }, luva: c2, largMembro: 1.2,
        aba: { cor: c1, comp: 0.22 * s, larg: 0.5 * s, topo: M.quadrilX * 1.28, pregas: 0 },
        detalhes: () => [[elipse(M.ombroX * 0.3, 0.05 * s, c2, { y: h + 0.01 * s, grad: 'liso' }), 10.4]] };
    }
    case 'esportivo':
      return { ...base, torso: c1, manga: 'curta', corManga: c1, shorts: c2, meia: tom(o.meia || 'branco'), sapato: { cor: tom(o.sapato || 'branco'), solado: 'branco', tipo: 'tenis' } };
    case 'camiseta-calca':
    default:
      return { ...base, torso: c1, manga: 'curta', corManga: o.corManga ? tom(o.corManga) : c1, coxa: c2, canela: c2, sapato: { cor: tom(o.sapato || 'branco'), solado: o.solado || 'branco', tipo: 'tenis' } };
  }
}

// ---------- adereços de corpo: poucos e chapados ----------
// adereco(nome, M, ctx) -> [{ onde: 'tronco'|'mao'|'antebraco', malha, z }]
export function adereco(nome, M, ctx) {
  const s = M.c, h = M.tronco, ws = M.ombroX, L = [];
  const c2 = tom(ctx.cor2);
  const p = (onde, malha, z) => L.push({ onde, malha, z });
  switch (nome) {
    case 'mochila':
      p('tronco', tira(0.2 * s, 0.38 * s, c2, { x: -ws / 2 - 0.05 * s, y: 0.52 * h, raio: 0.07 * s, grad: 'liso' }), 1);
      p('tronco', poligono([[-0.09 * s, h - 0.01], [-0.03 * s, h - 0.01], [-0.045 * s, 0.34 * h], [-0.12 * s, 0.34 * h]], tons(c2.sombra), { grad: 'liso' }), 9);
      break;
    case 'mochila-astronauta':
      p('tronco', tira(0.22 * s, 0.4 * s, COR.cinza, { x: -ws / 2 - 0.07 * s, y: 0.52 * h, raio: 0.04 * s, grad: 'liso' }), 1);
      break;
    case 'bolsa':
      p('tronco', poligono([[-0.06 * s, h], [-0.03 * s, h], [0.1 * s, 0.1 * h], [0.07 * s, 0.1 * h]], tons(c2.sombra), { grad: 'liso' }), 8.5);
      p('tronco', tira(0.15 * s, 0.12 * s, c2, { x: 0.09 * s, y: 0.06 * h, raio: 0.03 * s, grad: 'liso' }), 8.6);
      break;
    case 'avental':
      p('tronco', poligono([[-0.14 * s, 0.82 * h], [0.2 * s, 0.82 * h], [0.27 * s, 0.22 * h], [0.27 * s, -0.34 * s], [-0.13 * s, -0.34 * s], [-0.15 * s, 0.22 * h]], c2, { grad: 'liso' }), 8.2);
      break;
    case 'livro':
      p('mao', tira(0.18 * s, 0.24 * s, c2, { x: 0.06 * s, y: -0.02 * s, raio: 0.012 * s, grad: 'liso' }), 19);
      break;
    default:
      break;
  }
  return L;
}

// Roupa, adereços de cabeça e de corpo padrão de cada ocupação (genéricos, sem insígnia).
export const OCUPACOES = {
  medico: { genero: 'f', roupa: { tipo: 'jaleco', cor: 'branco', cor2: 'turquesa', calca: 'turquesa' }, aderecos: [], cabeca: [], cabelo: { estilo: 'curto' } },
  cientista: { genero: 'f', roupa: { tipo: 'jaleco', cor: 'branco', cor2: 'azul', calca: 'grafite' }, aderecos: [], cabeca: ['oculos-protecao'], cabelo: { estilo: 'rabo' } },
  operario: { genero: 'm', roupa: { tipo: 'macacao-obra', cor: 'laranja', cor2: 'amarelo' }, aderecos: [], cabeca: ['capacete'], cabelo: { estilo: 'curto' } },
  policial: { genero: 'm', roupa: { tipo: 'uniforme', cor: 'azul', cor2: 'grafite' }, aderecos: [], cabeca: ['quepe'], cabelo: { estilo: 'curto' } },
  cozinheiro: { genero: 'f', roupa: { tipo: 'jaleco', cor: 'branco', cor2: 'coral', curto: true, calca: 'cinza' }, aderecos: ['avental'], cabeca: ['toque'], cabelo: { estilo: 'curto' } },
  professor: { genero: 'm', roupa: { tipo: 'terno', cor: 'marrom', cor2: 'laranja' }, aderecos: ['livro'], cabeca: ['oculos'], cabelo: { estilo: 'curto' } },
  astronauta: { genero: 'f', roupa: { tipo: 'macacao-obra', cor: 'branco', cor2: 'azul', luva: 'cinza', sapato: 'cinza' }, aderecos: ['mochila-astronauta'], cabeca: ['capacete-astronauta'], cabelo: { estilo: 'curto' } },
  estudante: { genero: 'm', roupa: { tipo: 'camiseta-calca', cor: 'ciano', cor2: 'azul' }, aderecos: ['mochila'], cabeca: [], cabelo: { estilo: 'bone' } },
};
