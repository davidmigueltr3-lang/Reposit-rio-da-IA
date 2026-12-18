// TEMPOS DO VÍDEO: a voz manda. Cada frase do roteiro tem o seu áudio (voz-guia ou voz final), medido; os planos do plano.json
// dizem em que palavra cada um começa; daí sai tempos.json, que a cena lê (quando cada plano começa e termina, os atos, a legenda
// e os efeitos). Assim a cena sempre segue a voz, sem alinhar nada à mão. Também grava PLANO.md (a tabela para a pessoa ler).
//   node estudio/vetor_vivo/ferramentas/tempos.mjs <projeto> [--voz guia|final]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { args, pastaProjeto, lerRoteiro, lerPlano, lerJson, gravarJson, hash, normal, sair, rel } from './comum.mjs';

export const INICIO = 0.15, LEAD = 0.1, PAUSA = 0.22, CAUDA = 0.9;
const LEG_V = 0.74, LEG_LARG_MAX = 0.70, LEG_EM = 64 / 1080; // tamanho da letra da legenda em fração da largura (9:16)

// ---- casa as falas dos planos com as palavras das frases: cada plano começa numa palavra de uma frase
export function alinhar(roteiro, plano) {
  const fr = roteiro.frases.map((f) => ({ id: f.id, texto: f.texto, palavras: [...f.texto.matchAll(/\S+/g)].map((m) => ({ w: normal(m[0]), bruto: m[0], pos: m.index })).filter((p) => p.w) }));
  let i = 0, j = 0;
  const out = [];
  const avancar = () => { while (i < fr.length && j >= fr[i].palavras.length) { i++; j = 0; } };
  for (const pl of plano.planos) {
    const ws = [...pl.fala.matchAll(/\S+/g)].map((m) => ({ w: normal(m[0]), bruto: m[0] })).filter((x) => x.w);
    if (!ws.length) {
      avancar();
      if (j !== 0) sair(`o plano ${pl.id} não tem fala, mas cai no meio da frase ${fr[i].id}: plano mudo só entre frases`);
      out.push({ id: pl.id, mudo: true, dur: Number(pl.dur ?? 0.8), antesDe: i });
      continue;
    }
    avancar();
    if (i >= fr.length) sair(`o plano ${pl.id} tem fala ("${pl.fala}") depois do fim do roteiro`);
    const ini = { frase: i, palavra: j, pos: fr[i].palavras[j].pos };
    for (const x of ws) {
      avancar();
      if (i >= fr.length) sair(`o plano ${pl.id} continua ("${x.bruto}") depois do fim do roteiro`);
      const esp = fr[i].palavras[j];
      if (x.w !== esp.w) sair(`o plano ${pl.id} diz "${x.bruto}", mas a frase ${fr[i].id} do roteiro segue com "${esp.bruto}".\nA fala dos planos, um depois do outro, tem de ser exatamente o texto do roteiro (frase ${fr[i].id}: "${fr[i].texto}").`);
      j++;
    }
    out.push({ id: pl.id, ...ini });
  }
  avancar();
  if (i < fr.length) sair(`a fala do roteiro sobra depois do último plano: a frase ${fr[i].id} ("${fr[i].palavras.slice(j).map((p) => p.bruto).join(' ')}") não está em nenhum plano`);
  return { frases: fr, planos: out };
}

// posições (caractere) onde um plano começa no meio de cada frase: a voz-guia mede o tempo de cada uma
export function cortesInternos(al) {
  const c = {};
  for (const p of al.planos) if (!p.mudo && p.palavra > 0) (c[al.frases[p.frase].id] ||= []).push(p.pos);
  return c;
}

// tempo (no áudio da frase) em que começa o caractere `pos`
function marcaDe(m, texto, pos) {
  if (m.marcas && m.marcas[pos] != null) return m.marcas[pos];
  const al = m.alinhamento;
  if (al && Array.isArray(al.characters)) {
    for (let k = pos; k < al.characters.length; k++) if (!/\s/.test(al.characters[k])) return al.character_start_times_seconds[k];
  }
  const letras = (s) => s.replace(/\s+/g, '').length || 1; // proporcional às letras
  return m.ini + (m.fim - m.ini) * (letras(texto.slice(0, pos)) / letras(texto));
}

// ---- a legenda: blocos de 1 a 3 palavras, quebrando na pontuação, que cabem em 70% da largura
const largura = (txt) => [...txt].reduce((s, ch) => s + (ch === ' ' ? 0.26 : /[MWÃÕ]/.test(ch) ? 0.82 : /[IJ1.,:;!'"]/.test(ch) ? 0.3 : 0.64), 0) * LEG_EM;
export function blocosDaFala(fala) {
  const pal = fala.split(/\s+/).filter(Boolean);
  const blocos = []; let atual = [];
  for (const p of pal) { atual.push(p); if (atual.length >= 3 || /[,.;:?!]$/.test(p)) { blocos.push(atual); atual = []; } }
  if (atual.length) blocos.push(atual);
  const juntos = [];
  for (const b of blocos) { const u = juntos[juntos.length - 1]; if (u && b.length === 1 && u.length + 1 <= 3 && !/[.?:!;]$/.test(u[u.length - 1])) u.push(...b); else juntos.push(b); }
  // um bloco não termina em palavra de ligação ("no fígado e" / "não sabia" vira "no fígado" / "e não sabia")
  for (let k = 0; k < juntos.length - 1; k++) {
    const b = juntos[k];
    while (b.length > 1 && LIGACAO.has(normal(b[b.length - 1])) && !/[,.;:?!]$/.test(b[b.length - 1]) && largura([b[b.length - 1], ...juntos[k + 1]].join(' ').toUpperCase()) <= LEG_LARG_MAX) juntos[k + 1].unshift(b.pop());
  }
  const fora = [];
  for (const b of juntos) {
    const t = b.join(' ');
    if (b.length > 1 && largura(t.toUpperCase()) > LEG_LARG_MAX) { const m = Math.ceil(b.length / 2); fora.push(b.slice(0, m), b.slice(m)); } else fora.push(b);
  }
  return fora.map((b) => b.join(' '));
}
const LIGACAO = new Set(['e', 'a', 'o', 'as', 'os', 'de', 'do', 'da', 'dos', 'das', 'em', 'no', 'na', 'nos', 'nas', 'um', 'uma', 'que', 'se', 'por', 'para', 'com', 'ao', 'aos', 'ou', 'mas', 'nem', 'sem', 'seu', 'sua']);
const textoDaLegenda = (s) => s.replace(/[,.;:]+$/g, '').replace(/^[—–-]\s*/, '').toLocaleUpperCase('pt-BR');

// ---- escolhe a voz: a final (ou o arquivo da pessoa) se estiver completa e em dia com o roteiro; senão a voz-guia
export function escolherVoz(pasta, roteiro, pedida = 'auto') {
  const ler = (p) => (fs.existsSync(p) ? lerJson(p) : null);
  const fin = ler(path.join(pasta, 'voz_final', 'medidas.json')), gui = ler(path.join(pasta, 'voz', 'medidas.json'));
  const faltas = (m) => (!m ? roteiro.frases.map((f) => f.id) : roteiro.frases.filter((f) => !m.frases[f.id] || m.frases[f.id].hash !== hash(f.texto) || !fs.existsSync(path.join(pasta, m.frases[f.id].arquivo))).map((f) => f.id));
  const ff = faltas(fin), fg = faltas(gui);
  if (pedida === 'final') return { medidas: ff.length ? null : fin, faltam: ff, tipo: fin?.tipo || 'final' };
  if (pedida === 'guia') return { medidas: fg.length ? null : gui, faltam: fg, tipo: gui?.tipo || 'guia' };
  if (fin && !ff.length) return { medidas: fin, faltam: [], tipo: fin.tipo || 'final' };
  if (fin && ff.length) console.log(`AVISO: a voz final é de um roteiro antigo (frases que mudaram ou faltam: ${ff.join(', ')}); usando a voz-guia.`);
  return { medidas: fg.length ? null : gui, faltam: fg, tipo: gui?.tipo || 'guia' };
}

export function calcularTempos(pasta, { voz = 'auto', silencioso = false } = {}) {
  const roteiro = lerRoteiro(pasta), plano = lerPlano(pasta);
  const al = alinhar(roteiro, plano);
  const esc = escolherVoz(pasta, roteiro, voz);
  if (!esc.medidas) sair(`falta a voz das frases ${esc.faltam.join(', ')} (rode: npm run video -- voz ${path.basename(pasta)})`);
  const M = esc.medidas;
  const pausaDe = (f) => Number(f.pausa ?? plano.pausa ?? PAUSA);
  // linha do tempo das frases (o áudio de cada uma é cortado no trecho falado, com uma folga)
  const fr = [];
  let t = Number(plano.inicio ?? INICIO);
  const mudosAntes = (i) => al.planos.filter((p) => p.mudo && p.antesDe === i);
  const iniMudo = {};
  roteiro.frases.forEach((f, i) => {
    for (const pm of mudosAntes(i)) { iniMudo[pm.id] = t; t += pm.dur; }
    const m = M.frases[f.id], t0Frase = t;
    const c0 = Math.max(0, m.ini - 0.04), c1 = Math.min(m.dur, m.fim + 0.08);
    const x = { id: f.id, texto: f.texto, arquivo: m.arquivo, corte: [+c0.toFixed(3), +c1.toFixed(3)], inicio: +t.toFixed(3), falaIni: +(t + m.ini - c0).toFixed(3), falaFim: +(t + m.fim - c0).toFixed(3), fim: +(t + c1 - c0).toFixed(3) };
    x.tempoDe = (pos) => (pos === 0 ? x.falaIni : t0Frase + marcaDe(m, f.texto, pos) - c0);
    fr.push(x);
    t += c1 - c0 + pausaDe(f);
  });
  for (const pm of mudosAntes(roteiro.frases.length)) { iniMudo[pm.id] = t; t += pm.dur; }
  const fimFala = fr[fr.length - 1].fim;
  const total = +(Math.max(t - pausaDe(roteiro.frases[roteiro.frases.length - 1]), fimFala) + Number(plano.cauda ?? CAUDA)).toFixed(3);
  // começo de cada plano
  const inicios = al.planos.map((p, k) => {
    if (k === 0) return 0;
    if (p.mudo) return iniMudo[p.id];
    const f = fr[p.frase];
    if (p.palavra === 0) { const ant = p.frase > 0 ? fr[p.frase - 1].falaFim + 0.05 : 0; return Math.max(ant, f.falaIni - LEAD); }
    return f.tempoDe(p.pos);
  });
  for (let k = 1; k < inicios.length; k++) if (!(inicios[k] > inicios[k - 1] + 0.05)) inicios[k] = inicios[k - 1] + 0.05; // nunca para trás
  const defPlano = Object.fromEntries(plano.planos.map((p) => [p.id, p]));
  const planos = al.planos.map((p, k) => ({ id: p.id, inicio: +inicios[k].toFixed(3), fim: +(k + 1 < inicios.length ? inicios[k + 1] : total).toFixed(3), fala: defPlano[p.id].fala, ato: defPlano[p.id].ato || null, ...(p.mudo ? { mudo: true } : { frase: fr[p.frase].id }) }));
  // legenda: por frase, cada trecho de plano dentro dela vira blocos no tempo proporcional às letras
  const legenda = [];
  if (plano.legenda !== false) {
    fr.forEach((f, i) => {
      const ps = al.planos.map((p, k) => ({ p, k })).filter(({ p }) => !p.mudo);
      // trechos da frase: [palavra inicial, plano] de cada plano que começa nela, mais o plano que vem de antes (se a frase começa no meio dele)
      const comecos = ps.filter(({ p }) => p.frase === i).map(({ p, k }) => ({ palavra: p.palavra, k }));
      if (!comecos.length || comecos[0].palavra > 0) { const antes = ps.filter(({ p }) => p.frase < i).pop(); if (antes) comecos.unshift({ palavra: 0, k: antes.k }); }
      const pals = al.frases[i].palavras;
      comecos.forEach((c, n) => {
        const ate = n + 1 < comecos.length ? comecos[n + 1].palavra : pals.length;
        const a = c.palavra === 0 ? f.falaIni : f.tempoDe(pals[c.palavra].pos);
        const b = n + 1 < comecos.length ? f.tempoDe(pals[ate].pos) : f.falaFim;
        const txt = f.texto.slice(pals[c.palavra].pos, ate < pals.length ? pals[ate].pos : f.texto.length).trim();
        const bl = blocosDaFala(txt), letras = bl.map((x) => x.replace(/\s+/g, '').length), tot = letras.reduce((s, x) => s + x, 0) || 1;
        let acc = a;
        bl.forEach((x, q) => {
          const t0 = acc, t1 = q === bl.length - 1 ? b : acc + ((b - a) * letras[q]) / tot;
          acc = t1;
          const tx = textoDaLegenda(x);
          legenda.push({ plano: planos[c.k].id, t0: +t0.toFixed(3), t1: +t1.toFixed(3), texto: tx, v: LEG_V, larg: +largura(tx).toFixed(4) });
        });
      });
      // o último bloco da frase fica um pouco depois de a voz acabar (sem invadir a frase seguinte)
      const ult = legenda[legenda.length - 1];
      if (ult) ult.t1 = +Math.min(f.falaFim + Math.min(0.35, pausaDe(roteiro.frases[i]) * 0.8), i + 1 < fr.length ? fr[i + 1].falaIni - 0.05 : total).toFixed(3);
    });
  }
  // atos: trechos seguidos de planos do mesmo ato
  const defAto = Object.fromEntries((plano.atos || []).map((a) => [a.id, a]));
  const atos = [];
  for (const p of planos) { const u = atos[atos.length - 1]; if (u && u.id === (p.ato || '_')) u.fim = p.fim; else atos.push({ ...(defAto[p.ato] || {}), id: p.ato || '_', inicio: p.inicio, fim: p.fim }); }
  // efeitos: "som" de cada plano (nome, ou { nome, em } com em em segundos depois do começo do plano, ou uma lista)
  const sons = [];
  for (const p of planos) {
    const s = defPlano[p.id].som;
    for (const x of Array.isArray(s) ? s : s ? [s] : []) {
      const e = typeof x === 'string' ? { nome: x, em: 0.05 } : { em: 0.05, ...x };
      sons.push({ plano: p.id, nome: e.nome, t: +(p.inicio + Number(e.em)).toFixed(3), ...(e.volume != null ? { volume: e.volume } : {}) });
    }
  }
  const out = { titulo: roteiro.titulo || '', voz: { tipo: esc.tipo, motor: M.motor || null, nome: M.voz || null }, total, frases: fr.map(({ tempoDe, ...x }) => x), planos, atos, legenda, sons };
  gravarJson(path.join(pasta, 'tempos.json'), out);
  fs.writeFileSync(path.join(pasta, 'PLANO.md'), tabela(out, plano, roteiro));
  if (!silencioso) resumo(out, roteiro, pasta);
  return out;
}

const s1 = (x) => x.toFixed(1).replace('.', ',');
function tabela(T, plano, roteiro) {
  const def = Object.fromEntries(plano.planos.map((p) => [p.id, p]));
  const L = [`# Plano de cenas: ${T.titulo || ''}`, '', `Gerado por \`npm run video -- tempos\` a partir de plano.json e da voz (${T.voz.tipo}${T.voz.nome ? ': ' + T.voz.nome : ''}). Não edite aqui: mude plano.json ou roteiro.json.`, '',
    `Duração: ${s1(T.total)} s · ${T.planos.length} planos · ${roteiro.frases.length} frases · ${T.atos.length} atos`, '',
    '| Plano | Tempo (s) | Fala | Ato | O que aparece | Peças | Texto na tela | Som |', '|---|---|---|---|---|---|---|---|'];
  const cel = (x) => String(x ?? '').replace(/\|/g, '/').replace(/\n/g, ' ');
  for (const p of T.planos) {
    const d = def[p.id];
    const pecas = Array.isArray(d.pecas) ? d.pecas.join(', ') : d.pecas;
    const som = Array.isArray(d.som) ? d.som.map((x) => (typeof x === 'string' ? x : x.nome)).join(', ') : typeof d.som === 'object' && d.som ? d.som.nome : d.som;
    L.push(`| ${p.id} | ${s1(p.inicio)}–${s1(p.fim)} | ${cel(p.fala || '(silêncio)')} | ${cel(p.ato)} | ${cel(d.mostra)} | ${cel(pecas)} | ${cel(d.texto)} | ${cel(som)} |`);
  }
  if ((plano.atos || []).length) {
    L.push('', '## Atos (um cenário por ato)', '', '| Ato | Tempo (s) | Cenário | Humor | Clima da trilha |', '|---|---|---|---|---|');
    for (const a of T.atos) L.push(`| ${cel(a.nome || a.id)} | ${s1(a.inicio)}–${s1(a.fim)} | ${cel(a.cenario)} | ${cel(a.humor)} | ${cel(a.clima)} |`);
  }
  return L.join('\n') + '\n';
}

function resumo(T, roteiro, pasta) {
  const curtos = T.planos.filter((p) => p.fim - p.inicio < 0.6);
  const f1 = T.frases[0];
  const palavras = roteiro.frases.reduce((s, f) => s + f.texto.split(/\s+/).length, 0);
  const falado = T.frases.reduce((s, f) => s + (f.falaFim - f.falaIni), 0);
  console.log(`tempos: ${T.planos.length} planos, ${T.frases.length} frases, ${s1(T.total)} s no total (voz ${T.voz.tipo}${T.voz.nome ? ': ' + T.voz.nome : ''}), ${Math.round((palavras / falado) * 60)} palavras por minuto`);
  console.log(`  gancho: a primeira frase vai de ${s1(f1.falaIni)} a ${s1(f1.falaFim)} s ("${f1.texto}")`);
  if (!/^voce /.test(normal(roteiro.frases[0].texto) + ' ')) console.log('  AVISO: a primeira palavra não é "Você" (regra do estilo: o vídeo fala com quem assiste desde a primeira palavra)');
  if (f1.falaFim > 3.2) console.log(`  AVISO: a promessa (a primeira frase) termina em ${s1(f1.falaFim)} s; o alvo é menos de 3 s`);
  if (T.total > 75) console.log(`  AVISO: ${s1(T.total)} s passa de 75 s; o alvo é de 60 a 70 s`);
  for (const p of curtos) console.log(`  AVISO: o plano ${p.id} tem só ${s1(p.fim - p.inicio)} s ("${p.fala}"): curto para ler; junte com o vizinho ou aceite como corte rápido`);
  console.log(`  ${rel(path.join(pasta, 'tempos.json'))} e PLANO.md gravados`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const A = args();
  calcularTempos(pastaProjeto(A._[0]), { voz: A.voz || 'auto' });
}
