// Prova dos AMBIENTES e da liberdade de camadas: a mesma pessoa do elenco, só a peça (soCamadas(..., ['assunto']), sem o palco que vinha
// colado nela), montada em quatro ambientes escolhidos de propósito. Inclui a peça branca (jaleco) no fundo claro, com o palco claro atrás.
// Uso: node vetor_vivo/render_cena.mjs --cena ambientes-demo --q "combo=claro" --t 2 --w 540 --h 960   (combo: palco, crepusculo, claro, tempestade)
import { FUNDO } from '../kit/cor.js';
import { grupo } from '../kit/forma.js';
import { soCamadas } from '../kit/camadas.js';
import { familia as AMB } from '../ativos/ambientes.js';
import { familia as ELENCO } from '../ativos/personagens.js';

const COMBOS = {
  // céu + palco atrás + chão + a peça + bokeh na frente
  palco: { fundo: FUNDO.noite, pecas: [['ceu', { tipo: 'noite' }], ['palco-de-luz', { cor: 'anil' }], ['chao', { tipo: 'luz' }], ['@nico', { expressao: 'feliz' }], ['bokeh', { tom: 'misto', frente: true }]] },
  crepusculo: { fundo: FUNDO.noite, pecas: [['ceu', { tipo: 'crepusculo' }], ['halo-de-foco', { cor: 'laranja' }], ['chao', { tipo: 'nevoa' }], ['@bia', { expressao: 'feliz' }], ['particulas', { tipo: 'faiscas' }]] },
  claro: { fundo: FUNDO.papel, pecas: [['palco-de-luz', { cor: 'rosa', claro: true }], ['chao', { tipo: 'sombra', claro: true }], ['@dra-lia', { expressao: 'feliz' }], ['bokeh', { tom: 'misto', claro: true }]] },
  tempestade: { fundo: FUNDO.noite, pecas: [['ceu', { tipo: 'tempestade' }], ['halo-de-foco', { cor: 'magenta' }], ['chao', { tipo: 'nevoa' }], ['@seu-bruno', { expressao: 'preocupado' }], ['particulas', { tipo: 'brasas' }]] },
};

async function montar(combo) {
  const raiz = grupo('combo'), partes = [];
  for (const [id, op] of combo.pecas) {
    const pessoa = id.startsWith('@');
    const it = pessoa ? ELENCO.itens[id.slice(1)] : AMB.itens[id];
    const o = await it.criar(op);
    if (pessoa) soCamadas(o, ['assunto']); // a peça sem o palco que vinha com ela
    raiz.add(o.raiz); partes.push(o);
  }
  return { raiz, animar: (t) => partes.forEach((o) => o.animar && o.animar(t)) };
}

// combo=todos: os quatro em sequência, 3 s cada, com corte seco (o fundo claro do terceiro vem de um plano de papel atrás de tudo)
export async function criarCena() {
  const nome = new URLSearchParams(location.search).get('combo') || 'palco';
  if (nome !== 'todos') {
    const combo = COMBOS[nome] || COMBOS.palco, m = await montar(combo);
    return { raiz: m.raiz, animar: m.animar, duracao: 12, enquadre: { cx: 0, cy: 1.3, altura: 4.4 }, fundo: combo.fundo };
  }
  const ordem = ['palco', 'crepusculo', 'claro', 'tempestade'], raiz = grupo('ambientes-demo'), ms = [];
  for (const n of ordem) { const m = await montar(COMBOS[n]); raiz.add(m.raiz); ms.push(m); }
  const { retangulo } = await import('../kit/forma.js'), { tons } = await import('../kit/cor.js');
  const papel = retangulo(8, 10, tons(FUNDO.papel), { y: 1.3, z: -5, grad: 'liso' });
  raiz.add(papel);
  const animar = (t) => {
    const k = Math.min(3, Math.floor(t / 3));
    ms.forEach((m, i) => { m.raiz.visible = i === k; if (i === k) m.animar(t); });
    papel.visible = ordem[k] === 'claro';
  };
  animar(0);
  return { raiz, animar, duracao: 12, enquadre: { cx: 0, cy: 1.3, altura: 4.4 }, fundo: FUNDO.noite };
}
