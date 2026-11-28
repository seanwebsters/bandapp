/**
 * Procedural audio: every sound effect and every music preview is synthesised
 * live with WebAudio, so the platform ships with zero audio files and no
 * licensing risk. Artist configs describe each album's sound (tempo, key,
 * mode, progression, timbre) and the same synth plays it.
 */
import type { MusicSpec } from '../artists/types';

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let sfxOn = true;
let musicOn = false;

function ac(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const C = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!C) return null;
    ctx = new C();
    master = ctx.createGain();
    master.gain.value = 0.55;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14;
    master.connect(comp).connect(ctx.destination);
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

export function setSfx(on: boolean) {
  sfxOn = on;
}
export function setMusicEnabled(on: boolean) {
  musicOn = on;
  if (!on) stopAmbient();
}
export function unlockAudio() {
  ac();
}

function tone(freq: number, dur: number, opts: { type?: OscillatorType; vol?: number; at?: number; slide?: number; attack?: number } = {}) {
  const c = ac();
  if (!c || !master || !sfxOn) return;
  const t = c.currentTime + (opts.at ?? 0);
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = opts.type ?? 'sine';
  o.frequency.setValueAtTime(freq, t);
  if (opts.slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq * opts.slide), t + dur);
  const v = opts.vol ?? 0.2;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(v, t + (opts.attack ?? 0.008));
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(master);
  o.start(t);
  o.stop(t + dur + 0.05);
}

function noise(dur: number, opts: { vol?: number; at?: number; freq?: number; q?: number; type?: BiquadFilterType } = {}) {
  const c = ac();
  if (!c || !master || !sfxOn) return;
  const t = c.currentTime + (opts.at ?? 0);
  const len = Math.floor(c.sampleRate * dur);
  const buf = c.createBuffer(1, len, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = c.createBufferSource();
  src.buffer = buf;
  const f = c.createBiquadFilter();
  f.type = opts.type ?? 'bandpass';
  f.frequency.value = opts.freq ?? 2000;
  f.Q.value = opts.q ?? 1;
  const g = c.createGain();
  g.gain.value = opts.vol ?? 0.2;
  src.connect(f).connect(g).connect(master);
  src.start(t);
}

const PENTA = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];
const mtof = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

export const sfx = {
  tap() {
    tone(880, 0.06, { type: 'triangle', vol: 0.08 });
  },
  swap() {
    noise(0.12, { freq: 1800, q: 0.8, vol: 0.12 });
    tone(520, 0.1, { type: 'sine', vol: 0.06, slide: 1.6 });
  },
  invalid() {
    tone(220, 0.12, { type: 'triangle', vol: 0.12 });
    tone(196, 0.14, { type: 'triangle', vol: 0.12, at: 0.08 });
  },
  match(combo: number) {
    const base = 72 + Math.min(combo, 8) * 2;
    const n = PENTA[Math.min(combo, PENTA.length - 3)];
    tone(mtof(base + n), 0.22, { type: 'triangle', vol: 0.14 });
    tone(mtof(base + n + 7), 0.18, { type: 'sine', vol: 0.08, at: 0.03 });
    tone(mtof(base + n + 12), 0.3, { type: 'sine', vol: 0.05, at: 0.06 });
  },
  create() {
    [0, 4, 7, 12].forEach((s, k) => tone(mtof(79 + s), 0.18, { type: 'triangle', vol: 0.09, at: k * 0.04 }));
  },
  zap() {
    noise(0.35, { freq: 3500, q: 3, vol: 0.22, type: 'bandpass' });
    tone(1400, 0.3, { type: 'sawtooth', vol: 0.06, slide: 0.25 });
  },
  boom() {
    tone(110, 0.5, { type: 'sine', vol: 0.4, slide: 0.35 });
    noise(0.45, { freq: 400, q: 0.6, vol: 0.35, type: 'lowpass' });
  },
  disco() {
    for (let k = 0; k < 10; k++) tone(mtof(84 + PENTA[k]), 0.25, { type: 'sine', vol: 0.06, at: k * 0.035 });
    noise(0.6, { freq: 8000, q: 0.5, vol: 0.08, type: 'highpass' });
  },
  box() {
    noise(0.15, { freq: 900, q: 2, vol: 0.25 });
    tone(160, 0.12, { type: 'square', vol: 0.05, slide: 0.6 });
  },
  light() {
    tone(1568, 0.25, { type: 'sine', vol: 0.06 });
  },
  star(k = 0) {
    tone(mtof(76 + k * 4), 0.4, { type: 'triangle', vol: 0.16 });
    tone(mtof(88 + k * 4), 0.5, { type: 'sine', vol: 0.07, at: 0.05 });
  },
  win() {
    const seq = [0, 4, 7, 12, 16, 19, 24];
    seq.forEach((s, k) => tone(mtof(72 + s), 0.45, { type: 'triangle', vol: 0.12, at: k * 0.08 }));
    [0, 4, 7].forEach((s) => tone(mtof(60 + s), 1.4, { type: 'sine', vol: 0.08, at: 0.56, attack: 0.05 }));
  },
  lose() {
    [7, 3, 0, -5].forEach((s, k) => tone(mtof(64 + s), 0.4, { type: 'triangle', vol: 0.1, at: k * 0.16 }));
  },
  build() {
    noise(0.3, { freq: 600, q: 0.7, vol: 0.18 });
    [0, 5, 9, 12, 17].forEach((s, k) => tone(mtof(67 + s), 0.3, { type: 'triangle', vol: 0.1, at: 0.1 + k * 0.07 }));
  },
  reveal() {
    for (let k = 0; k < 14; k++) tone(mtof(72 + PENTA[k % PENTA.length] + (k > 10 ? 12 : 0)), 0.3, { type: 'sine', vol: 0.05, at: k * 0.05 });
    tone(mtof(60), 1.6, { type: 'triangle', vol: 0.08, at: 0.7, attack: 0.1 });
  },
  coin() {
    tone(1318, 0.08, { type: 'square', vol: 0.05 });
    tone(1760, 0.2, { type: 'square', vol: 0.05, at: 0.06 });
  },
};

// ------------------------------------------------------------------- music

const SCALES: Record<MusicSpec['scale'], number[]> = {
  major: [0, 2, 4, 5, 7, 9, 11],
  minor: [0, 2, 3, 5, 7, 8, 10],
  dorian: [0, 2, 3, 5, 7, 9, 10],
  lydian: [0, 2, 4, 6, 7, 9, 11],
  mixolydian: [0, 2, 4, 5, 7, 9, 10],
};

function rng(seed: number) {
  let s = seed >>> 0 || 1;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

export interface Playback {
  stop(): void;
  duration: number;
  startedAt: number;
}

/**
 * Render an original short composition from a MusicSpec: pad chords, a bass
 * line, a seeded melody and a drum groove. Deterministic per seed.
 */
export function playPreview(spec: MusicSpec, seed: number, bars = 8, onEnd?: () => void, volume = 1): Playback | null {
  const c = ac();
  if (!c || !master) return null;
  const out = c.createGain();
  out.gain.value = 0.8 * volume;
  const delay = c.createDelay();
  delay.delayTime.value = (60 / spec.bpm) * 0.75;
  const fb = c.createGain();
  fb.gain.value = 0.28;
  const wet = c.createGain();
  wet.gain.value = 0.25;
  out.connect(master);
  out.connect(delay);
  delay.connect(fb).connect(delay);
  delay.connect(wet).connect(master);

  const scale = SCALES[spec.scale];
  const beat = 60 / spec.bpm;
  const t0 = c.currentTime + 0.08;
  const r = rng(seed * 7919 + spec.root);
  const nodes: AudioScheduledSourceNode[] = [];
  const note = (m: number, t: number, d: number, type: OscillatorType, v: number, detune = 0) => {
    const o = c.createOscillator();
    const g = c.createGain();
    const f = c.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = type === 'sawtooth' || type === 'square' ? 2400 : 6000;
    o.type = type;
    o.frequency.value = mtof(m);
    o.detune.value = detune;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(v, t + Math.min(0.06, d * 0.3));
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(f).connect(g).connect(out);
    o.start(t);
    o.stop(t + d + 0.05);
    nodes.push(o);
  };
  const deg = (d: number, oct = 0) => spec.root + scale[((d % 7) + 7) % 7] + 12 * (Math.floor(d / 7) + oct);
  const drum = (kind: 'k' | 's' | 'h', t: number) => {
    if (kind === 'k') {
      const o = c.createOscillator();
      const g = c.createGain();
      o.frequency.setValueAtTime(150, t);
      o.frequency.exponentialRampToValueAtTime(45, t + 0.18);
      g.gain.setValueAtTime(0.5, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
      o.connect(g).connect(out);
      o.start(t);
      o.stop(t + 0.35);
      nodes.push(o);
      return;
    }
    const len = Math.floor(c.sampleRate * (kind === 's' ? 0.2 : 0.05));
    const buf = c.createBuffer(1, len, c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2);
    const src = c.createBufferSource();
    src.buffer = buf;
    const f = c.createBiquadFilter();
    f.type = kind === 's' ? 'bandpass' : 'highpass';
    f.frequency.value = kind === 's' ? 1800 : 8000;
    const g = c.createGain();
    g.gain.value = kind === 's' ? 0.28 : 0.09;
    src.connect(f).connect(g).connect(out);
    src.start(t);
    nodes.push(src);
  };

  // Seeded motif reused across bars for a memorable hook.
  const motif: { step: number; deg: number; len: number }[] = [];
  let s = 0;
  while (s < 8) {
    const len = r() < 0.6 ? 1 : 2;
    if (r() < 0.78) motif.push({ step: s, deg: Math.floor(r() * 6) - 1, len });
    s += len;
  }

  for (let bar = 0; bar < bars; bar++) {
    const chord = spec.progression[bar % spec.progression.length];
    const tb = t0 + bar * beat * 4;
    // Pad
    [0, 2, 4].forEach((k, i) => note(deg(chord + k, -1), tb, beat * 4, spec.pad, 0.035, i * 6 - 6));
    note(deg(chord + 6, -1), tb, beat * 4, spec.pad, 0.018, 4);
    // Bass
    for (let b = 0; b < 4; b++) note(deg(chord, -2), tb + b * beat, beat * 0.9, 'triangle', 0.12);
    // Melody (motif, varied every second bar)
    if (bar >= 1) {
      for (const m of motif) {
        const sw = m.step % 2 === 1 ? (spec.swing ?? 0) * beat : 0;
        const varied = bar % 2 === 1 && m.step >= 6 ? m.deg + 2 : m.deg;
        note(deg(chord + varied, 1), tb + m.step * beat * 0.5 + sw, m.len * beat * 0.5 * 0.95, spec.lead, 0.06);
      }
    }
    // Drums
    if (bar >= 2) {
      for (let b = 0; b < 8; b++) {
        const t = tb + b * beat * 0.5 + (b % 2 ? (spec.swing ?? 0) * beat : 0);
        if (b % 4 === 0 || (b === 5 && spec.bpm > 100)) drum('k', t);
        if (b === 2 || b === 6) drum('s', t);
        drum('h', t);
      }
    }
  }
  const duration = bars * beat * 4;
  const timer = window.setTimeout(() => onEnd?.(), duration * 1000 + 300);
  return {
    duration,
    startedAt: t0,
    stop() {
      window.clearTimeout(timer);
      out.gain.setTargetAtTime(0.0001, c.currentTime, 0.08);
      wet.gain.setTargetAtTime(0.0001, c.currentTime, 0.08);
      setTimeout(() => nodes.forEach((n) => { try { n.stop(); } catch { /* already stopped */ } }), 400);
    },
  };
}

export function audioTime() {
  return ctx?.currentTime ?? 0;
}

// Ambient world loop: a quiet repeat of the current album's preview.
let ambient: Playback | null = null;
let ambientSpec: MusicSpec | null = null;
export function startAmbient(spec: MusicSpec) {
  if (!musicOn) return;
  if (ambient && ambientSpec === spec) return;
  stopAmbient();
  ambientSpec = spec;
  const loop = () => {
    if (!musicOn || ambientSpec !== spec) return;
    ambient = playPreview(spec, 3, 16, loop, 0.35);
  };
  loop();
}
export function stopAmbient() {
  ambient?.stop();
  ambient = null;
  ambientSpec = null;
}
