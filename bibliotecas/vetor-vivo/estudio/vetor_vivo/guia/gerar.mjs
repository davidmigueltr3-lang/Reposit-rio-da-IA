// Gera o GUIA DE USO (vetor_vivo/GUIA_DE_USO.md, para gente) e a lista de máquina (guia/catalogo_ia.json, para a IA ler antes de
// montar uma cena), juntando três fontes:
//   - os ativos (sem navegador): descrição, variantes, se anima e as CAMADAS que cada item tem de fato (kit/camadas.js);
//   - guia/usos.json: quando usar cada item (usos, momentos, humores pelo conteúdo, tags, combina com, evitar), escrito à mão;
//   - guia/encaixe.json: o encaixe MEDIDO em 4 fundos e 4 humores (node vetor_vivo/encaixe.mjs).
// Uso (de estudio/): node vetor_vivo/guia/gerar.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

globalThis.document = { createElement: () => ({ width: 0, height: 0, getContext: () => ({ createRadialGradient: () => ({ addColorStop() {} }), createLinearGradient: () => ({ addColorStop() {} }), fillRect() {}, set fillStyle(_) {} }) }) };
const AQUI = path.dirname(fileURLToPath(import.meta.url)), VV = path.resolve(AQUI, '..');
const { CAMADAS, nomesDasCamadas } = await import(pathToFileURL(path.join(VV, 'kit/camadas.js')).href);
const ler = (f) => (fs.existsSync(path.join(AQUI, f)) ? JSON.parse(fs.readFileSync(path.join(AQUI, f), 'utf8')) : null);
const usos = ler('usos.json') || {}, encaixe = (ler('encaixe.json') || { itens: {} }).itens;

const FAMS = fs.readdirSync(path.join(VV, 'ativos')).filter((f) => /^[a-z]+\.js$/.test(f)).map((f) => f.replace('.js', '')).sort();
const FUNDOS = ['noite', 'violeta', 'dia', 'claro'], HUMORES = ['fofinho', 'neutro', 'serio', 'tenso'];
const ROT = { serio: 'sério', fundo_serio: 'sério' }; // rótulos com acento para gente (as chaves seguem sem)
const rot = (n) => ROT[n] || n;
// o que pôr atrás quando a peça não se separa sozinha (resolve "fraco" e "some"; ver a prova em saida/universo/ambientes_demo.mp4)
const APOIO = { claro: "ambientes/palco-de-luz (claro) ou ambientes/halo-de-foco (claro) atrás", dia: "ambientes/halo-de-foco (claro) atrás", escuro: "ambientes/halo-de-foco ou ambientes/palco-de-luz atrás" };

const itens = {}, familias = {};
for (const fam of FAMS) {
  const F = (await import(pathToFileURL(path.join(VV, 'ativos', fam + '.js')).href)).familia;
  familias[fam] = { nome: F.nome || fam, para: (usos._familias && usos._familias[fam]) || '' };
  for (const [id, it] of Object.entries(F.itens)) {
    const vs = it.variantes && it.variantes.length ? it.variantes : [{}];
    const camadas = new Set();
    let anima = false;
    for (const v of vs) { const o = await it.criar(v); anima = anima || !!o.animar; for (const c of nomesDasCamadas(o)) camadas.add(c); }
    const chave = `${fam}/${id}`, u = usos[chave] || {}, e = encaixe[chave] || null;
    const medido = e ? Object.fromEntries(Object.entries(e).map(([k, m]) => [k, m.classe])) : null;
    const lista = (pref, nomes, cls) => nomes.filter((n) => medido && medido[`${pref}_${n}`] === cls);
    const precisa = medido ? [...lista('fundo', FUNDOS, 'fraco'), ...lista('fundo', FUNDOS, 'some')].map((f) => ({ condicao: `fundo ${rot(f)}`, apoio: f === 'claro' ? APOIO.claro : f === 'dia' ? APOIO.dia : APOIO.escuro }))
      .concat([...lista('humor', HUMORES, 'fraco'), ...lista('humor', HUMORES, 'some')].map((h) => ({ condicao: `humor ${rot(h)}`, apoio: APOIO.escuro }))) : [];
    itens[chave] = {
      familia: fam, item: id, descricao: it.descricao || '', variantes: vs.length, anima, fundoDaFolha: it.fundo || 'noite',
      camadas: [...camadas],
      usos: u.usos || [], momentos: u.momentos || [], humoresPeloConteudo: u.humores || [], tags: u.tags || [], combinaCom: u.combinaCom || [], evitar: u.evitar || '',
      encaixe: medido ? { fundosOk: lista('fundo', FUNDOS, 'ok'), humoresOk: lista('humor', HUMORES, 'ok'), precisaDeApoio: precisa } : null,
    };
  }
}

const ia = {
  gerado: new Date().toISOString().slice(0, 10),
  comoUsar: [
    'Escolha a peça pelo uso (usos, momentos, tags) e confira o encaixe medido no fundo e no humor do vídeo.',
    "Leve só o que precisa: soCamadas(peca, ['assunto']) tira o palco, o bokeh, o céu e o chão que vinham com a peça (kit/camadas.js).",
    'Monte o cenário de propósito com a família ambientes: céu (fundo), palco-de-luz ou halo-de-foco (fundo, atrás da peça), chao, bokeh ou particulas (ambiente, ou frente).',
    "Para usar uma peça inteira como cenário de outra (o prédio como fundo, a árvore como contexto): comoCamada(soCamadas(peca, ['assunto']), 'contexto').",
    'Onde o encaixe diz precisaDeApoio, ponha o apoio indicado atrás da peça (ex.: halo-de-foco no humor tenso; palco-de-luz claro atrás de peça branca no fundo claro).',
  ],
  camadas: CAMADAS,
  familias,
  itens,
};
fs.writeFileSync(path.join(AQUI, 'catalogo_ia.json'), JSON.stringify(ia, null, 1));

// ---------------------------------------------------------------- GUIA_DE_USO.md
const L = [];
const nome = (k) => '`' + k + '`';
L.push('# Guia de uso do Vetor vivo', '');
L.push(`Gerado por \`node vetor_vivo/guia/gerar.mjs\`. Fontes: os ativos, \`guia/usos.json\` (quando usar, escrito à mão) e \`guia/encaixe.json\` (encaixe medido com \`node vetor_vivo/encaixe.mjs\`). A mesma informação, para a IA, está em \`guia/catalogo_ia.json\`.`, '');
L.push('## Como montar uma cena', '');
for (const r of ia.comoUsar) L.push(`- ${r}`);
L.push('', 'Exemplo (veja a cena `cenas/ambientes_demo.js`):', '', '```js');
L.push("import { soCamadas } from '../kit/camadas.js';");
L.push("import { familia as AMB } from '../ativos/ambientes.js';");
L.push("import { familia as ELENCO } from '../ativos/personagens.js';");
L.push('');
L.push("const ceu = await AMB.itens.ceu.criar({ tipo: 'crepusculo' });");
L.push("const halo = await AMB.itens['halo-de-foco'].criar({ cor: 'laranja' });   // separa a peça do fundo");
L.push("const bia = soCamadas(await ELENCO.itens.bia.criar({ expressao: 'feliz' }), ['assunto']);   // só a peça, sem o palco dela");
L.push("const faiscas = await AMB.itens.particulas.criar({ tipo: 'faiscas' });");
L.push('[ceu, halo, bia, faiscas].forEach((o) => raiz.add(o.raiz));   // e em animar(t): cada o.animar(t)');
L.push('```', '');
L.push('## As camadas', '', '| Camada | O que é |', '|---|---|');
for (const [k, v] of Object.entries(CAMADAS)) L.push(`| ${nome(k)} | ${v} |`);
L.push('');
// encaixe: resumo
const cont = {};
for (const it of Object.values(itens)) for (const [cond, cls] of Object.entries((encaixe[`${it.familia}/${it.item}`] || {}))) { (cont[cond] ||= { ok: 0, fraco: 0, some: 0 })[cls.classe]++; }
if (Object.keys(cont).length) {
  L.push('## Encaixe de cor (medido)', '');
  L.push('Cada peça, sozinha, em 4 fundos e nos 4 humores. "ok": o contorno se separa do fundo; "fraco": separa pouco; "some": parte da peça some no fundo. É medido sem cenário atrás: com um halo de foco ou um palco atrás, "fraco" e "some" se resolvem.', '');
  L.push('| Condição | ok | fraco | some |', '|---|---|---|---|');
  for (const c of ['fundo_noite', 'fundo_violeta', 'fundo_dia', 'fundo_claro', 'humor_fofinho', 'humor_neutro', 'humor_serio', 'humor_tenso']) if (cont[c]) L.push(`| ${c.replace('_', ' ').replace('serio', 'sério')} | ${cont[c].ok} | ${cont[c].fraco} | ${cont[c].some} |`);
  L.push('', 'Duas regras saem daí:', '');
  L.push('- **Humor tenso:** a paleta escurece a peça junto com o fundo, e muitas ficam fracas. Ponha um `ambientes/halo-de-foco` (magenta ou vermelho) ou um palco atrás da peça.');
  L.push('- **Fundo claro:** peça branca (jaleco, ambulância, glóbulo branco) lava no fundo. Ponha `ambientes/palco-de-luz` com `claro: true` atrás, que dá um disco pastel para a peça se destacar.', '');
}
// por momento
const MOM = { gancho: 'Gancho (primeiros segundos)', explicacao: 'Explicação', comparacao: 'Comparação', escala: 'Escala (tamanho)', transicao: 'Transição', virada: 'Virada', fechamento: 'Fechamento' };
const porMom = {};
for (const [k, it] of Object.entries(itens)) for (const m of it.momentos) (porMom[m] ||= []).push(k);
if (Object.keys(porMom).length) {
  L.push('## Por momento do vídeo', '');
  for (const [m, rot] of Object.entries(MOM)) if (porMom[m]) L.push(`- **${rot}:** ${porMom[m].map(nome).join(', ')}`);
  L.push('');
}
// por família
for (const fam of FAMS) {
  const ks = Object.keys(itens).filter((k) => itens[k].familia === fam);
  L.push(`## ${familias[fam].nome}`, '');
  if (familias[fam].para) L.push(familias[fam].para, '');
  for (const k of ks) {
    const it = itens[k];
    L.push(`### ${nome(k)}`, '');
    if (it.usos.length) for (const u of it.usos) L.push(`- ${u}`);
    else L.push(`- ${it.descricao}`);
    const linha = [];
    if (it.humoresPeloConteudo.length) linha.push(`humores pelo conteúdo: ${it.humoresPeloConteudo.join(', ')}`);
    if (it.encaixe) linha.push(`encaixa sozinha em: ${[...it.encaixe.fundosOk.map((f) => 'fundo ' + rot(f)), ...it.encaixe.humoresOk.map((h) => 'humor ' + rot(h))].join(', ') || 'nenhuma condição medida'}`);
    linha.push(`camadas: ${it.camadas.join(', ')}`);
    L.push('', linha.join(' · ') + '.', '');
    if (it.encaixe && it.encaixe.precisaDeApoio.length) L.push(`Precisa de apoio em: ${[...new Set(it.encaixe.precisaDeApoio.map((p) => p.condicao))].join(', ')} (${[...new Set(it.encaixe.precisaDeApoio.map((p) => p.apoio))].join('; ')}).`, '');
    if (it.combinaCom.length) L.push(`Combina com: ${it.combinaCom.map(nome).join(', ')}.`, '');
    if (it.evitar) L.push(`Evite: ${it.evitar}`, '');
  }
}
fs.writeFileSync(path.join(VV, 'GUIA_DE_USO.md'), L.join('\n'));
console.log(`guia/catalogo_ia.json e GUIA_DE_USO.md: ${Object.keys(itens).length} itens em ${FAMS.length} famílias; ${Object.keys(usos).filter((k) => !k.startsWith('_')).length} com "quando usar"; ${Object.keys(encaixe).length} com encaixe medido`);
