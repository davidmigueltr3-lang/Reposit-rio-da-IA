// VOZ-GUIA GRÁTIS: uma gravação por frase do roteiro, com a voz do próprio computador, para montar e conferir o vídeo antes de
// gastar com a voz final. macOS: o "say" (Luciana, ou a primeira voz em português do Brasil); Windows: a voz do sistema (SAPI,
// de preferência a Microsoft Maria); Linux: o espeak-ng. Sem nenhuma, a voz sai muda com tempos estimados (o vídeo sai igual, sem fala).
//   node estudio/vetor_vivo/ferramentas/voz_guia.mjs <projeto> [--voz Luciana] [--taxa 190] [--muda] [--refazer]
// Onde um plano começa no meio de uma frase, a ferramenta grava também o começo da frase até ali e mede onde ele termina: é o tempo
// exato da emenda (sem reconhecimento de fala). Só refaz o que mudou (cada frase guarda a marca do seu texto).
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { args, pastaProjeto, lerRoteiro, lerPlano, lerJson, gravarJson, hash, rodar, existe, duracao, trechoFalado, vozMudaDuracao, FFMPEG } from './comum.mjs';
import { alinhar, cortesInternos } from './tempos.mjs';

export function gerarVozGuia(pasta, A = {}) {
  const roteiro = lerRoteiro(pasta), plano = lerPlano(pasta);
  const cortes = cortesInternos(alinhar(roteiro, plano));
  const cfg = roteiro.voz_guia || {};
  const VOZ = path.join(pasta, 'voz');
  fs.mkdirSync(VOZ, { recursive: true });
  const arqMed = path.join(VOZ, 'medidas.json');
  let antes = fs.existsSync(arqMed) && !A.refazer ? lerJson(arqMed) : null;

  function motor() {
    if (A.muda) return { tipo: 'muda' };
    if (process.platform === 'darwin' && existe('say')) {
      const lista = rodar('say', ['-v', '?']);
      const pedida = A.voz || cfg.mac || 'Luciana';
      const tem = (n) => lista.split('\n').some((l) => l.startsWith(n + ' ') || l.startsWith(n + '\t'));
      let voz = tem(pedida) ? pedida : null;
      if (!voz) { const l = lista.split('\n').find((x) => /pt_BR/.test(x)); voz = l ? l.split(/\s{2,}|\s+\(/)[0].trim() : null; }
      if (!voz) console.log('AVISO: nenhuma voz em português do Brasil no macOS (Ajustes > Acessibilidade > Conteúdo Falado > Vozes do Sistema); usando a voz padrão');
      return { tipo: 'say', voz, taxa: +(A.taxa || cfg.taxa || 190) };
    }
    if (process.platform === 'win32') {
      const r = spawnSync('powershell', ['-NoProfile', '-Command', "Add-Type -AssemblyName System.Speech; (New-Object System.Speech.Synthesis.SpeechSynthesizer).GetInstalledVoices() | % { $_.VoiceInfo.Name + '|' + $_.VoiceInfo.Culture }"], { encoding: 'utf8' });
      const vozes = (r.stdout || '').split(/\r?\n/).filter(Boolean).map((l) => l.split('|'));
      if (!r.error && vozes.length) {
        const pt = vozes.find((v) => /pt-BR/i.test(v[1])) || vozes.find((v) => /^pt/i.test(v[1]));
        if (!pt) console.log('AVISO: o Windows não tem voz em português (Configurações > Hora e idioma > Fala > Adicionar vozes); usando a primeira voz');
        return { tipo: 'sapi', voz: (pt || vozes[0])[0], taxa: +(A.taxa || cfg.taxaWindows || 0) };
      }
    }
    for (const b of ['espeak-ng', 'espeak']) if (existe(b)) return { tipo: 'espeak', bin: b, taxa: +(A.taxa || cfg.espeak || 165) };
    console.log('AVISO: sem voz no sistema (no Linux, instale o espeak-ng); a voz-guia sai muda, com tempos estimados');
    return { tipo: 'muda' };
  }
  const M = motor();
  const assinatura = hash([M.tipo, M.voz || '', M.taxa || 0]);
  if (antes && antes.assinatura !== assinatura) antes = null; // outra voz: refaz tudo

  function falar(texto, wav) {
    if (M.tipo === 'say') {
      const aiff = wav.replace(/\.wav$/, '.aiff');
      rodar('say', [...(M.voz ? ['-v', M.voz] : []), '-r', String(M.taxa), '-o', aiff, texto]);
      rodar(FFMPEG, ['-nostdin', '-v', 'error', '-y', '-i', aiff, '-ar', '44100', '-ac', '1', '-c:a', 'pcm_s16le', wav]);
      fs.rmSync(aiff, { force: true });
    } else if (M.tipo === 'sapi') {
      const esc = (x) => x.replace(/'/g, "''");
      const bruto = wav.replace(/\.wav$/, '_sapi.wav');
      rodar('powershell', ['-NoProfile', '-Command', `Add-Type -AssemblyName System.Speech; $s = New-Object System.Speech.Synthesis.SpeechSynthesizer; $s.SelectVoice('${esc(M.voz)}'); $s.Rate = ${M.taxa | 0}; $s.SetOutputToWaveFile('${esc(bruto)}'); $s.Speak('${esc(texto)}'); $s.Dispose()`]);
      rodar(FFMPEG, ['-nostdin', '-v', 'error', '-y', '-i', bruto, '-ar', '44100', '-ac', '1', '-c:a', 'pcm_s16le', wav]);
      fs.rmSync(bruto, { force: true });
    } else if (M.tipo === 'espeak') {
      const bruto = wav.replace(/\.wav$/, '_espeak.wav');
      rodar(M.bin, ['-v', 'pt-br', '-s', String(M.taxa), '-w', bruto, texto]);
      rodar(FFMPEG, ['-nostdin', '-v', 'error', '-y', '-i', bruto, '-ar', '44100', '-ac', '1', '-c:a', 'pcm_s16le', wav]);
      fs.rmSync(bruto, { force: true });
    } else {
      rodar(FFMPEG, ['-nostdin', '-v', 'error', '-y', '-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=mono', '-t', vozMudaDuracao(texto).toFixed(3), '-c:a', 'pcm_s16le', wav]);
    }
  }

  const med = { tipo: M.tipo === 'muda' ? 'muda' : 'guia', motor: M.tipo, voz: M.voz || null, taxa: M.taxa || null, assinatura, frases: {} };
  const tmp = path.join(VOZ, '_comeco.wav');
  let feitas = 0, reaproveitadas = 0;
  console.log(`voz-guia (${M.tipo === 'muda' ? 'muda' : M.voz || M.tipo}): ${roteiro.frases.length} frases`);
  for (const f of roteiro.frases) {
    const wav = path.join(VOZ, `${f.id}.wav`);
    const h = hash(f.texto);
    const velho = antes && antes.frases[f.id] && antes.frases[f.id].hash === h && fs.existsSync(wav) ? antes.frases[f.id] : null;
    let m = velho ? { ...velho, marcas: { ...velho.marcas } } : null;
    if (!m) {
      falar(f.texto, wav);
      const tf = M.tipo === 'muda' ? { ini: 0, fim: duracao(wav), total: duracao(wav) } : trechoFalado(wav);
      m = { hash: h, arquivo: `voz/${f.id}.wav`, dur: +tf.total.toFixed(3), ini: +tf.ini.toFixed(3), fim: +tf.fim.toFixed(3), marcas: {} };
      feitas++;
    } else reaproveitadas++;
    // emendas no meio da frase: grava o começo até ali e mede onde a fala dele termina
    for (const pos of cortes[f.id] || []) {
      if (m.marcas[pos] != null || M.tipo === 'muda') continue;
      const comeco = f.texto.slice(0, pos).trim();
      falar(comeco, tmp);
      const tc = trechoFalado(tmp);
      m.marcas[pos] = +Math.min(Math.max(tc.fim + 0.02, m.ini + 0.05), m.fim - 0.05).toFixed(3);
    }
    // marcas em ordem (um começo de frase sintetizado sozinho pode sair mais longo que o seguinte)
    const ps = Object.keys(m.marcas).map(Number).sort((a, b) => a - b);
    for (let k = 1; k < ps.length; k++) if (m.marcas[ps[k]] <= m.marcas[ps[k - 1]] + 0.08) m.marcas[ps[k]] = +(m.marcas[ps[k - 1]] + 0.08).toFixed(3);
    med.frases[f.id] = m;
    console.log(`  ${f.id.padEnd(4)} ${(m.fim - m.ini).toFixed(2)} s falados${velho ? ' (já estava pronta)' : ''}  ${f.texto}`);
  }
  fs.rmSync(tmp, { force: true });
  // tira gravações de frases que saíram do roteiro
  for (const arq of fs.readdirSync(VOZ)) if (/\.wav$/.test(arq) && !med.frases[arq.replace(/\.wav$/, '')]) fs.rmSync(path.join(VOZ, arq), { force: true });
  gravarJson(arqMed, med);
  console.log(`voz-guia pronta: ${feitas} frase(s) gravada(s), ${reaproveitadas} reaproveitada(s)`);
  return med;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const A = args();
  gerarVozGuia(pastaProjeto(A._[0]), A);
}
