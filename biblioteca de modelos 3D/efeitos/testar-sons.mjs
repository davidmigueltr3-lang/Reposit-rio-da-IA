import assert from 'node:assert/strict';
import { criarSonsSinteticos } from './index.mjs';

const events = [];
class FakeParam {
  constructor(value = 0) { this.value = value; }
  setValueAtTime(value, time) { this.value = value; events.push(['set', value, time]); }
  linearRampToValueAtTime(value, time) { this.value = value; events.push(['linear', value, time]); }
  exponentialRampToValueAtTime(value, time) { this.value = value; events.push(['exponential', value, time]); }
}
class FakeNode {
  constructor(type) { this.type = type; this.connections = []; this.gain = new FakeParam(); }
  connect(node) { this.connections.push(node); return node; }
  disconnect() { this.disconnected = true; }
  start(time) { this.startedAt = time; events.push(['start', this.type, time]); }
  stop(time) { this.stoppedAt = time; events.push(['stop', this.type, time]); }
}
class FakeAudioContext {
  currentTime = 0;
  sampleRate = 8_000;
  destination = new FakeNode('destination');
  created = [];
  createGain() { const node = new FakeNode('gain'); this.created.push(node); return node; }
  createOscillator() { const node = new FakeNode('oscillator'); this.created.push(node); node.frequency = new FakeParam(); return node; }
  createBuffer(_channels, length) {
    const channel = new Float32Array(length);
    return { getChannelData: () => channel };
  }
  createBufferSource() { const node = new FakeNode('buffer-source'); this.created.push(node); return node; }
  createBiquadFilter() { const node = new FakeNode('biquad'); this.created.push(node); node.frequency = new FakeParam(); node.Q = { value: 0 }; return node; }
}

assert.throws(() => criarSonsSinteticos(null), TypeError, 'exige AudioContext');
const context = new FakeAudioContext();
const audio = criarSonsSinteticos(context);
const master = context.created[0];
assert(master?.connections.includes(context.destination), 'cria um ganho mestre ligado à saída');
assert.equal(events.filter(([type]) => type === 'start').length, 0, 'não agenda áudio ao criar o sintetizador');
assert.equal(master.gain.value, 0.24, 'volume inicial conservador');

for (const cue of ['onda', 'impacto', 'brilho', 'sopro', 'pulso']) {
  const before = events.filter(([type]) => type === 'start').length;
  audio[cue](2);
  const after = events.filter(([type]) => type === 'start').length;
  assert(after > before, `${cue} agenda ao menos uma fonte`);
}
const starts = events.filter(([type]) => type === 'start');
const stops = events.filter(([type]) => type === 'stop');
assert.equal(starts.length, stops.length, 'cada fonte tem parada agendada');
assert(starts.every(([, , time]) => Number.isFinite(time)), 'inícios com tempos finitos');
assert(stops.every(([, , time]) => Number.isFinite(time) && time > 2), 'paradas depois do início');

audio.setVolume(2);
assert.equal(master.gain.value, 0.75, 'volume limitado a 75%');
audio.setVolume(-2);
assert.equal(master.gain.value, 0, 'volume mínimo limitado a zero');
audio.dispose();
assert.equal(master.disconnected, true, 'dispose libera o ganho mestre');
const beforeDisposedCue = events.filter(([type]) => type === 'start').length;
audio.impacto(3);
assert.equal(events.filter(([type]) => type === 'start').length, beforeDisposedCue, 'não cria fontes após dispose');

console.log(JSON.stringify({ resultado: 'APROVADO', cues: 5, fontes: starts.length, semAutoplay: true, volumeLimitado: true, dispose: true }, null, 2));
