const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

/**
 * Pequeno sintetizador Web Audio de efeitos originais para animação.
 * Não reproduz automaticamente: cada método só agenda som após chamada explícita do usuário.
 * O volume padrão é baixo; ajuste e revise a audição antes de publicar uma mixagem.
 */
export function criarSonsSinteticos(context, { volume = 0.24 } = {}) {
  if (!context?.createGain || !context?.createOscillator) {
    throw new TypeError('Informe um AudioContext ou OfflineAudioContext válido.');
  }
  const master = context.createGain();
  master.gain.value = clamp(Number(volume) || 0, 0, 0.75);
  master.connect(context.destination);
  let disposed = false;

  function envelope(node, when, attack, decay, peak) {
    const gain = context.createGain();
    gain.gain.setValueAtTime(0.0001, when);
    gain.gain.linearRampToValueAtTime(Math.max(0.0001, peak), when + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + attack + decay);
    node.connect(gain);
    gain.connect(master);
    return gain;
  }

  function tone({ from, to = from, duration = 0.35, type = 'sine', peak = 0.16, when = context.currentTime }) {
    if (disposed) return false;
    const osc = context.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(20, from), when);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, to), when + duration);
    const gain = envelope(osc, when, Math.min(0.035, duration * 0.2), Math.max(0.04, duration * 0.8), peak);
    osc.start(when);
    osc.stop(when + duration + 0.06);
    osc.onended = () => { osc.disconnect(); gain.disconnect(); };
    return true;
  }

  function noise({ duration = 0.22, frequency = 620, q = 0.6, peak = 0.10, when = context.currentTime, lowpass = false }) {
    if (disposed) return false;
    const sampleCount = Math.max(2, Math.ceil(context.sampleRate * duration));
    const buffer = context.createBuffer(1, sampleCount, context.sampleRate);
    const data = buffer.getChannelData(0);
    let seed = Math.floor(when * 1000) + sampleCount;
    for (let i = 0; i < sampleCount; i += 1) {
      seed = (seed * 16807) % 2147483647;
      data[i] = (seed / 1073741823.5 - 1) * (1 - i / sampleCount * 0.38);
    }
    const source = context.createBufferSource();
    source.buffer = buffer;
    const filter = context.createBiquadFilter();
    filter.type = lowpass ? 'lowpass' : 'bandpass';
    filter.frequency.setValueAtTime(frequency, when);
    filter.Q.value = q;
    const gain = context.createGain();
    gain.gain.setValueAtTime(0.0001, when);
    gain.gain.linearRampToValueAtTime(peak, when + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + duration);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    source.start(when);
    source.stop(when + duration + 0.03);
    source.onended = () => { source.disconnect(); filter.disconnect(); gain.disconnect(); };
    return true;
  }

  const effects = {
    onda(when = context.currentTime) {
      tone({ from: 240, to: 520, duration: 0.42, type: 'sine', peak: 0.105, when });
      tone({ from: 720, to: 390, duration: 0.28, type: 'sine', peak: 0.035, when: when + 0.035 });
    },
    impacto(when = context.currentTime) {
      tone({ from: 108, to: 46, duration: 0.24, type: 'sine', peak: 0.2, when });
      noise({ duration: 0.18, frequency: 430, q: 0.72, peak: 0.12, when, lowpass: true });
    },
    brilho(when = context.currentTime) {
      tone({ from: 660, to: 990, duration: 0.32, type: 'sine', peak: 0.075, when });
      tone({ from: 990, to: 1320, duration: 0.28, type: 'sine', peak: 0.038, when: when + 0.06 });
    },
    sopro(when = context.currentTime) {
      noise({ duration: 0.36, frequency: 860, q: 0.42, peak: 0.075, when });
      tone({ from: 330, to: 180, duration: 0.32, type: 'triangle', peak: 0.028, when });
    },
    pulso(when = context.currentTime) {
      tone({ from: 180, to: 220, duration: 0.09, type: 'triangle', peak: 0.075, when });
      tone({ from: 180, to: 220, duration: 0.09, type: 'triangle', peak: 0.055, when: when + 0.14 });
    },
    setVolume(value) { master.gain.value = clamp(Number(value) || 0, 0, 0.75); },
    dispose() { disposed = true; master.disconnect(); },
  };
  return effects;
}
