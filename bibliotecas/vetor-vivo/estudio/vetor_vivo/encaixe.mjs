// ESTUDO DE ENCAIXE: mede, para cada item (só a peça, 1ª variante, 1º instante), se ele se separa do fundo em 4 fundos (paleta fofinho)
// e nos 4 humores (no fundo do próprio item). Usa folha.mjs --encaixe (ver folha.js: borda, razao, some, separa) e grava guia/encaixe.json.
// Uso (de estudio/): node vetor_vivo/encaixe.mjs [--familia corpo,espaco]   (uma folha por vez, em prioridade baixa; ~1 min por família)
// Classe por condição: "ok" (o contorno separa em 50% ou mais e menos de 20% da peça some no fundo), "fraco" (separa menos de 50% ou
// some mais de 20%), "some" (separa menos de 30% ou some mais de 30%). Limite: a peça é medida sozinha, sem o cenário que a cena puser
// atrás (um halo de foco atrás resolve "fraco" e "some", e isso não aparece aqui); partes finas (osso, fio) medem pior do que se veem.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const AQUI = path.dirname(fileURLToPath(import.meta.url)), RAIZ = path.resolve(AQUI, '..');
const arg = (n, pad) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : pad; };
const fams = (arg('familia', null) || fs.readdirSync(path.join(AQUI, 'ativos')).filter((f) => /^[a-z]+\.js$/.test(f) && f !== 'ambientes.js').map((f) => f.replace('.js', '')).join(',')).split(',');
const CONDICOES = [['fundo', 'noite'], ['fundo', 'violeta'], ['fundo', 'dia'], ['fundo', 'claro'], ['humor', 'fofinho'], ['humor', 'neutro'], ['humor', 'serio'], ['humor', 'tenso']];
export const classe = (m) => (!m ? null : m.separa < 0.3 || m.some > 0.3 ? 'some' : m.separa < 0.5 || m.some > 0.2 ? 'fraco' : 'ok');

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'encaixe-'));
const arq = path.join(AQUI, 'guia', 'encaixe.json');
const res = fs.existsSync(arq) ? JSON.parse(fs.readFileSync(arq, 'utf8')) : { itens: {} };
for (const fam of fams) {
  for (const [tipo, valor] of CONDICOES) {
    const saida = path.join(tmp, `${fam}_${tipo}_${valor}`);
    const extra = tipo === 'fundo' ? ['--fundo', valor] : valor === 'fofinho' ? [] : ['--humor', valor];
    try {
      execFileSync('node', ['vetor_vivo/folha.mjs', '--familia', fam, '--uma', '1', '--encaixe', '1', '--camadas', 'assunto', '--c', '400', '--saida', saida, ...extra], { cwd: RAIZ, stdio: 'ignore' });
    } catch { /* célula vazia faz a folha sair com 1; as medidas continuam valendo */ }
    const j = path.join(saida, `folha_${fam}.json`);
    if (!fs.existsSync(j)) { console.log(`${fam} ${tipo} ${valor}: sem resultado`); continue; }
    for (const p of JSON.parse(fs.readFileSync(j, 'utf8'))) {
      const m = { separa: p.separa, some: p.some, borda: p.borda, razao: p.razao };
      ((res.itens[`${fam}/${p.item}`] ||= {})[`${tipo}_${valor}`] = { ...m, classe: classe(m) });
    }
    console.log(`${fam} ${tipo} ${valor}: ok`);
  }
}
res.gerado = new Date().toISOString().slice(0, 10);
res.metodo = 'folha.mjs --encaixe: só a peça, 1ª variante, 1º instante, célula de 400 px; classes como no cabeçalho de encaixe.mjs';
fs.mkdirSync(path.dirname(arq), { recursive: true });
fs.writeFileSync(arq, JSON.stringify(res, null, 1));
fs.rmSync(tmp, { recursive: true, force: true });
console.log(`gravado ${path.relative(RAIZ, arq)} (${Object.keys(res.itens).length} itens)`);
