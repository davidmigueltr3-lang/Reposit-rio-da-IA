// VOZ FINAL na ElevenLabs, com a CHAVE DA PRÓPRIA PESSOA (no .env da raiz do projeto; nunca no chat):
//   ELEVENLABS_API_KEY=...     a chave (elevenlabs.io > Developers > API Keys)
//   ELEVENLABS_VOZ_ID=...      a voz escolhida (Voices > a voz > ID); ou "voz_final": { "id": "..." } no roteiro.json
//   ELEVENLABS_MODELO=...      opcional (padrão eleven_multilingual_v2)
//   node estudio/vetor_vivo/ferramentas/voz_final.mjs <projeto>               só mostra quanto vai gastar (nada é gerado)
//   node estudio/vetor_vivo/ferramentas/voz_final.mjs <projeto> --confirmo    gera UMA tomada por frase (só as que faltam ou mudaram)
//   node estudio/vetor_vivo/ferramentas/voz_final.mjs <projeto> --simular     testa o caminho sem internet e sem gastar (usa a voz-guia)
// Cada frase vem com o tempo de cada letra (endpoint with-timestamps), então as emendas dos planos saem exatas.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { args, pastaProjeto, lerRoteiro, lerJson, gravarJson, hash, rodar, duracao, trechoFalado, sair, FFMPEG, RAIZ_PROJETO, lerTexto } from './comum.mjs';

function lerEnv() {
  const out = {};
  const arq = path.join(RAIZ_PROJETO, '.env');
  if (fs.existsSync(arq)) for (const l of lerTexto(arq).split(/\r?\n/)) { const m = l.match(/^\s*([A-Za-z0-9_]+)\s*=\s*(.*?)\s*$/); if (m && !l.trim().startsWith('#')) out[m[1]] = m[2].replace(/^(['"])(.*)\1$/, '$2'); }
  return { ...out, ...process.env };
}

export function configVoz(pasta) {
  const roteiro = lerRoteiro(pasta);
  const cfg = roteiro.voz_final || {};
  const env = lerEnv();
  return { roteiro, cfg, chave: env.ELEVENLABS_API_KEY, voz: cfg.id || env.ELEVENLABS_VOZ_ID, modelo: cfg.modelo || env.ELEVENLABS_MODELO || 'eleven_multilingual_v2' };
}

// o que falta gerar (frases novas ou que mudaram) e quantos caracteres isso custa
export function planoDaVozFinal(pasta) {
  const C = configVoz(pasta);
  const arqMed = path.join(pasta, 'voz_final', 'medidas.json');
  const antes = fs.existsSync(arqMed) ? lerJson(arqMed) : null;
  const assinatura = hash([C.voz || '', C.modelo]);
  const valeAntes = antes && antes.tipo === 'final' && antes.assinatura === assinatura;
  const faltam = C.roteiro.frases.filter((f) => !(valeAntes && antes.frases[f.id] && antes.frases[f.id].hash === hash(f.texto) && fs.existsSync(path.join(pasta, antes.frases[f.id].arquivo))));
  return { ...C, antes: valeAntes ? antes : null, assinatura, faltam, caracteres: faltam.reduce((s, f) => s + f.texto.length, 0), total: C.roteiro.frases.reduce((s, f) => s + f.texto.length, 0) };
}

export function mostrarCusto(pasta, nome) {
  const P = planoDaVozFinal(pasta);
  console.log(`voz final (ElevenLabs, modelo ${P.modelo}): ${P.faltam.length} de ${P.roteiro.frases.length} frases a gerar, ${P.caracteres} caracteres.`);
  console.log(`  custo: cerca de 1 crédito por caractere nesse modelo, ou seja, uns ${P.caracteres} créditos da SUA conta (confira o preço do seu plano em elevenlabs.io). Uma tomada por frase, sem variações.`);
  console.log(P.chave ? '  chave: ok (.env)' : '  chave: FALTA ELEVENLABS_API_KEY no arquivo .env da pasta do projeto (copie .env.example para .env e cole a chave lá; nunca no chat)');
  console.log(P.voz ? `  voz: ${P.voz}` : '  voz: FALTA ELEVENLABS_VOZ_ID no .env (o ID da voz em elevenlabs.io > Voices)');
  console.log(`  para gerar, com o sim de quem paga: npm run video -- final ${nome} --confirmo`);
  return P;
}

export async function gerarVozFinal(pasta, { simular = false } = {}) {
  const P = planoDaVozFinal(pasta);
  const SAI = path.join(pasta, 'voz_final');
  fs.mkdirSync(SAI, { recursive: true });
  if (!simular && (!P.chave || !P.voz)) sair('falta a chave ou a voz no .env (ELEVENLABS_API_KEY e ELEVENLABS_VOZ_ID); veja o .env.example');
  const guia = simular ? lerJson(path.join(pasta, 'voz', 'medidas.json'), 'para simular, rode antes a voz-guia') : null;
  const frases = P.roteiro.frases;
  const med = { tipo: simular ? 'final-simulada' : 'final', motor: simular ? 'simulada' : 'elevenlabs', voz: simular ? 'voz-guia no lugar da final' : P.voz, modelo: P.modelo, assinatura: simular ? 'simulada' : P.assinatura, frases: {} };
  if (P.antes) for (const f of frases) if (!P.faltam.includes(f)) med.frases[f.id] = P.antes.frases[f.id];
  const lista = simular ? frases : P.faltam;
  for (const f of lista) {
    const i = frases.indexOf(f);
    const wav = path.join(SAI, `${f.id}.wav`);
    let alinhamento = null;
    if (simular) {
      fs.copyFileSync(path.join(pasta, guia.frases[f.id].arquivo), wav);
    } else {
      const corpo = {
        text: f.texto, model_id: P.modelo,
        voice_settings: { stability: P.cfg.estabilidade ?? 0.45, similarity_boost: P.cfg.semelhanca ?? 0.8, style: P.cfg.estilo ?? 0.2, use_speaker_boost: true },
        previous_text: i > 0 ? frases[i - 1].texto : undefined, next_text: frases[i + 1] ? frases[i + 1].texto : undefined,
      };
      let resposta = null;
      for (let tentativa = 1; tentativa <= 3 && !resposta; tentativa++) {
        const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(P.voz)}/with-timestamps?output_format=mp3_44100_128`, { method: 'POST', headers: { 'xi-api-key': P.chave, 'Content-Type': 'application/json' }, body: JSON.stringify(corpo) });
        if (r.ok) { resposta = await r.json(); break; }
        const txt = (await r.text()).slice(0, 400);
        if (r.status === 401) sair('a ElevenLabs recusou a chave (401): confira ELEVENLABS_API_KEY no .env');
        if (r.status === 402 || /quota|credits/i.test(txt)) sair('sem créditos na ElevenLabs para esta frase: ' + txt);
        if (r.status === 404) sair('voz não encontrada (404): confira ELEVENLABS_VOZ_ID');
        if (r.status === 429 || r.status >= 500) { console.log(`  a ElevenLabs pediu calma (${r.status}); tento de novo em ${tentativa * 4} s`); await new Promise((ok) => setTimeout(ok, tentativa * 4000)); continue; }
        sair(`a ElevenLabs respondeu ${r.status}: ${txt}`);
      }
      if (!resposta) sair('a ElevenLabs não respondeu depois de 3 tentativas (tentativa que falha não gera áudio)');
      const mp3 = path.join(SAI, `${f.id}.mp3`);
      fs.writeFileSync(mp3, Buffer.from(resposta.audio_base64, 'base64'));
      rodar(FFMPEG, ['-nostdin', '-v', 'error', '-y', '-i', mp3, '-ar', '44100', '-ac', '1', '-c:a', 'pcm_s16le', wav]);
      alinhamento = resposta.alignment || resposta.normalized_alignment || null;
    }
    const tf = trechoFalado(wav);
    med.frases[f.id] = { hash: hash(f.texto), arquivo: `voz_final/${f.id}.wav`, dur: +duracao(wav).toFixed(3), ini: +tf.ini.toFixed(3), fim: +tf.fim.toFixed(3), marcas: simular ? { ...guia.frases[f.id].marcas } : {}, ...(alinhamento ? { alinhamento } : {}) };
    console.log(`  ${f.id.padEnd(4)} ${(tf.fim - tf.ini).toFixed(2)} s  ${f.texto}`);
  }
  gravarJson(path.join(SAI, 'medidas.json'), med);
  console.log(`voz final ${simular ? 'SIMULADA ' : ''}pronta: ${lista.length} frase(s) ${simular ? 'copiadas da voz-guia' : 'geradas'} (${P.caracteres} caracteres)`);
  return med;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const A = args();
  const nome = A._[0], pasta = pastaProjeto(nome);
  if (A.confirmo || A.simular) await gerarVozFinal(pasta, { simular: !!A.simular });
  else mostrarCusto(pasta, nome);
}
