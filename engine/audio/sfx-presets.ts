import type { SfxOptions, SfxPresetId } from '../core/types.ts';

export const SFX_PRESET_IDS: readonly SfxPresetId[] = [
  'jump', 'land', 'shoot', 'laser', 'hit', 'explosion', 'coin',
  'powerup', 'dash', 'alarm', 'victory', 'gameover', 'uiClick', 'uiHover',
  'cardFlip', 'woodTap', 'diceRoll', 'footstep', 'splash', 'swordClash', 'chime', 'pageTurn',
] as const;

type WaveKind = 'sine' | 'triangle' | 'square' | 'saw' | 'fm' | 'noise';

interface VoiceSpec {
  readonly wave: WaveKind;
  readonly freqStart: number;
  readonly freqEnd?: number;
  readonly sweepCurve?: number;
  readonly gain: number;
  readonly start?: number;
  readonly dur?: number;
  readonly attack?: number;
  readonly decayPower?: number;
  readonly fmRatio?: number;
  readonly fmIndex?: number;
  readonly vibratoHz?: number;
  readonly vibratoDepth?: number;
  readonly filterMode?: 'lp' | 'bp';
  readonly filterQ?: number;
}

interface PresetSpec {
  readonly duration: number;
  readonly peak: number;
  readonly seed: number;
  readonly voices: readonly VoiceSpec[];
}

const PRESETS: Readonly<Record<SfxPresetId, PresetSpec>> = {
  jump: {
    duration: 0.16, peak: 0.78, seed: 0x101,
    voices: [
      { wave: 'triangle', freqStart: 185, freqEnd: 590, sweepCurve: 0.65, gain: 1.0, attack: 0.04, decayPower: 1.2 },
      { wave: 'fm', freqStart: 370, freqEnd: 1180, sweepCurve: 0.65, fmRatio: 2, fmIndex: 1.1, gain: 0.35, decayPower: 1.8 },
    ],
  },
  land: {
    duration: 0.11, peak: 0.74, seed: 0x102,
    voices: [
      { wave: 'sine', freqStart: 155, freqEnd: 46, sweepCurve: 0.45, gain: 1.0, attack: 0.02, decayPower: 1.5 },
      { wave: 'noise', freqStart: 520, freqEnd: 140, filterMode: 'lp', filterQ: 1.3, gain: 0.55, attack: 0.01, decayPower: 1.9 },
    ],
  },
  shoot: {
    duration: 0.14, peak: 0.8, seed: 0x103,
    voices: [
      { wave: 'fm', freqStart: 820, freqEnd: 135, sweepCurve: 0.38, fmRatio: 1.5, fmIndex: 2.2, gain: 0.95, attack: 0.01, decayPower: 1.35 },
      { wave: 'noise', freqStart: 2200, freqEnd: 420, sweepCurve: 0.45, filterMode: 'bp', filterQ: 1.8, gain: 0.45, attack: 0.01, decayPower: 1.7 },
    ],
  },
  laser: {
    duration: 0.18, peak: 0.78, seed: 0x104,
    voices: [
      { wave: 'fm', freqStart: 1240, freqEnd: 240, sweepCurve: 0.5, fmRatio: 2.5, fmIndex: 2.6, vibratoHz: 42, vibratoDepth: 0.035, gain: 1.0, attack: 0.02, decayPower: 1.2 },
      { wave: 'saw', freqStart: 620, freqEnd: 120, sweepCurve: 0.5, gain: 0.3, attack: 0.02, decayPower: 1.4 },
    ],
  },
  hit: {
    duration: 0.13, peak: 0.8, seed: 0x105,
    voices: [
      { wave: 'square', freqStart: 240, freqEnd: 58, sweepCurve: 0.42, gain: 0.85, attack: 0.01, decayPower: 1.4 },
      { wave: 'noise', freqStart: 1400, freqEnd: 260, filterMode: 'bp', filterQ: 1.5, gain: 0.75, attack: 0.01, decayPower: 1.5 },
    ],
  },
  explosion: {
    duration: 0.46, peak: 0.82, seed: 0x106,
    voices: [
      { wave: 'sine', freqStart: 125, freqEnd: 28, sweepCurve: 0.4, gain: 1.0, attack: 0.01, decayPower: 1.35 },
      { wave: 'noise', freqStart: 1500, freqEnd: 150, sweepCurve: 0.45, filterMode: 'lp', filterQ: 1.6, gain: 0.95, attack: 0.01, decayPower: 1.15 },
      { wave: 'fm', freqStart: 190, freqEnd: 42, sweepCurve: 0.35, fmRatio: 1.41, fmIndex: 3.0, gain: 0.45, dur: 0.22, decayPower: 1.6 },
    ],
  },
  coin: {
    duration: 0.24, peak: 0.76, seed: 0x107,
    voices: [
      { wave: 'fm', freqStart: 987.77, fmRatio: 2.0, fmIndex: 1.2, gain: 0.9, start: 0, dur: 0.08, attack: 0.03, decayPower: 1.2 },
      { wave: 'fm', freqStart: 1318.51, fmRatio: 2.0, fmIndex: 1.0, gain: 1.0, start: 0.075, dur: 0.165, attack: 0.02, decayPower: 1.25 },
    ],
  },
  powerup: {
    duration: 0.38, peak: 0.78, seed: 0x108,
    voices: [
      { wave: 'triangle', freqStart: 523.25, gain: 0.85, start: 0.0, dur: 0.1, attack: 0.05, decayPower: 1.1 },
      { wave: 'triangle', freqStart: 659.25, gain: 0.9, start: 0.085, dur: 0.1, attack: 0.05, decayPower: 1.1 },
      { wave: 'triangle', freqStart: 783.99, gain: 0.95, start: 0.17, dur: 0.1, attack: 0.05, decayPower: 1.1 },
      { wave: 'fm', freqStart: 1046.5, fmRatio: 2.0, fmIndex: 1.1, vibratoHz: 14, vibratoDepth: 0.012, gain: 1.0, start: 0.25, dur: 0.13, attack: 0.04, decayPower: 1.15 },
    ],
  },
  dash: {
    duration: 0.16, peak: 0.76, seed: 0x109,
    voices: [
      { wave: 'noise', freqStart: 500, freqEnd: 2400, sweepCurve: 0.7, filterMode: 'bp', filterQ: 2.2, gain: 0.95, attack: 0.12, decayPower: 1.2 },
      { wave: 'triangle', freqStart: 220, freqEnd: 480, sweepCurve: 0.8, gain: 0.45, attack: 0.08, decayPower: 1.3 },
    ],
  },
  alarm: {
    duration: 0.34, peak: 0.78, seed: 0x10a,
    voices: [
      { wave: 'fm', freqStart: 740, freqEnd: 560, fmRatio: 1.5, fmIndex: 1.6, gain: 1.0, start: 0.0, dur: 0.15, attack: 0.05, decayPower: 0.8 },
      { wave: 'fm', freqStart: 740, freqEnd: 560, fmRatio: 1.5, fmIndex: 1.6, gain: 1.0, start: 0.18, dur: 0.16, attack: 0.05, decayPower: 0.8 },
    ],
  },
  victory: {
    duration: 0.62, peak: 0.78, seed: 0x10b,
    voices: [
      { wave: 'fm', freqStart: 523.25, fmRatio: 2, fmIndex: 1.2, gain: 0.85, start: 0.0, dur: 0.12, attack: 0.06, decayPower: 1.0 },
      { wave: 'fm', freqStart: 659.25, fmRatio: 2, fmIndex: 1.2, gain: 0.88, start: 0.12, dur: 0.12, attack: 0.06, decayPower: 1.0 },
      { wave: 'fm', freqStart: 783.99, fmRatio: 2, fmIndex: 1.2, gain: 0.92, start: 0.24, dur: 0.12, attack: 0.06, decayPower: 1.0 },
      { wave: 'fm', freqStart: 1046.5, fmRatio: 2, fmIndex: 1.4, vibratoHz: 7, vibratoDepth: 0.008, gain: 1.0, start: 0.36, dur: 0.26, attack: 0.05, decayPower: 1.05 },
      { wave: 'triangle', freqStart: 783.99, gain: 0.45, start: 0.36, dur: 0.26, attack: 0.05, decayPower: 1.1 },
    ],
  },
  gameover: {
    duration: 0.64, peak: 0.76, seed: 0x10c,
    voices: [
      { wave: 'saw', freqStart: 392.0, gain: 0.8, start: 0.0, dur: 0.15, attack: 0.06, decayPower: 1.0 },
      { wave: 'saw', freqStart: 369.99, gain: 0.8, start: 0.15, dur: 0.15, attack: 0.06, decayPower: 1.0 },
      { wave: 'saw', freqStart: 349.23, gain: 0.8, start: 0.3, dur: 0.15, attack: 0.06, decayPower: 1.0 },
      { wave: 'fm', freqStart: 293.66, freqEnd: 277.18, fmRatio: 1.0, fmIndex: 1.3, vibratoHz: 5.5, vibratoDepth: 0.014, gain: 0.95, start: 0.45, dur: 0.19, attack: 0.05, decayPower: 1.15 },
    ],
  },
  uiClick: {
    duration: 0.045, peak: 0.72, seed: 0x10d,
    voices: [{ wave: 'fm', freqStart: 1180, freqEnd: 460, sweepCurve: 0.45, fmRatio: 2.0, fmIndex: 1.1, gain: 1.0, attack: 0.04, decayPower: 1.2 }],
  },
  uiHover: {
    duration: 0.038, peak: 0.65, seed: 0x10e,
    voices: [{ wave: 'triangle', freqStart: 1420, freqEnd: 1680, sweepCurve: 0.8, gain: 1.0, attack: 0.08, decayPower: 1.15 }],
  },
  cardFlip: {
    duration: 0.095, peak: 0.72, seed: 0x10f,
    voices: [
      { wave: 'noise', freqStart: 2400, freqEnd: 950, sweepCurve: 0.6, filterMode: 'bp', filterQ: 2.1, gain: 0.9, attack: 0.06, decayPower: 1.8 },
      { wave: 'triangle', freqStart: 540, freqEnd: 290, sweepCurve: 0.5, gain: 0.4, start: 0.02, dur: 0.05, attack: 0.05, decayPower: 1.6 },
    ],
  },
  woodTap: {
    duration: 0.075, peak: 0.76, seed: 0x110,
    voices: [
      { wave: 'sine', freqStart: 620, freqEnd: 240, sweepCurve: 0.35, gain: 1.0, attack: 0.015, decayPower: 2.2 },
      { wave: 'triangle', freqStart: 980, freqEnd: 510, sweepCurve: 0.4, gain: 0.45, dur: 0.04, attack: 0.01, decayPower: 2.4 },
    ],
  },
  diceRoll: {
    duration: 0.24, peak: 0.74, seed: 0x111,
    voices: [
      { wave: 'triangle', freqStart: 880, freqEnd: 520, gain: 0.85, start: 0.0, dur: 0.035, attack: 0.02, decayPower: 2.0 },
      { wave: 'triangle', freqStart: 1020, freqEnd: 610, gain: 0.9, start: 0.055, dur: 0.035, attack: 0.02, decayPower: 2.0 },
      { wave: 'triangle', freqStart: 760, freqEnd: 460, gain: 0.8, start: 0.12, dur: 0.04, attack: 0.02, decayPower: 1.9 },
      { wave: 'noise', freqStart: 1800, freqEnd: 900, filterMode: 'bp', filterQ: 2.4, gain: 0.5, start: 0.0, dur: 0.2, attack: 0.05, decayPower: 1.5 },
    ],
  },
  footstep: {
    duration: 0.085, peak: 0.68, seed: 0x112,
    voices: [
      { wave: 'noise', freqStart: 720, freqEnd: 180, filterMode: 'lp', filterQ: 1.2, gain: 0.9, attack: 0.04, decayPower: 1.9 },
      { wave: 'sine', freqStart: 140, freqEnd: 52, sweepCurve: 0.45, gain: 0.7, dur: 0.06, attack: 0.02, decayPower: 1.8 },
    ],
  },
  splash: {
    duration: 0.34, peak: 0.74, seed: 0x113,
    voices: [
      { wave: 'noise', freqStart: 420, freqEnd: 2600, sweepCurve: 0.5, filterMode: 'bp', filterQ: 1.6, gain: 0.85, start: 0.0, dur: 0.14, attack: 0.06, decayPower: 1.2 },
      { wave: 'noise', freqStart: 2200, freqEnd: 520, sweepCurve: 0.6, filterMode: 'lp', filterQ: 1.4, gain: 0.8, start: 0.07, dur: 0.27, attack: 0.08, decayPower: 1.4 },
      { wave: 'sine', freqStart: 320, freqEnd: 680, sweepCurve: 0.7, gain: 0.3, start: 0.04, dur: 0.09, attack: 0.08, decayPower: 1.5 },
    ],
  },
  swordClash: {
    duration: 0.28, peak: 0.78, seed: 0x114,
    voices: [
      { wave: 'fm', freqStart: 1620, freqEnd: 1380, fmRatio: 2.76, fmIndex: 3.4, gain: 0.95, attack: 0.01, decayPower: 1.45 },
      { wave: 'fm', freqStart: 2440, freqEnd: 2120, fmRatio: 1.91, fmIndex: 2.2, gain: 0.6, dur: 0.22, attack: 0.01, decayPower: 1.6 },
      { wave: 'noise', freqStart: 3400, freqEnd: 1100, filterMode: 'bp', filterQ: 2.6, gain: 0.55, dur: 0.07, attack: 0.01, decayPower: 1.8 },
    ],
  },
  chime: {
    duration: 0.45, peak: 0.74, seed: 0x115,
    voices: [
      { wave: 'sine', freqStart: 1046.5, gain: 0.9, attack: 0.015, decayPower: 1.5 },
      { wave: 'fm', freqStart: 2093.0, fmRatio: 2.0, fmIndex: 0.9, gain: 0.42, dur: 0.34, attack: 0.015, decayPower: 1.75 },
      { wave: 'triangle', freqStart: 1567.98, gain: 0.32, start: 0.04, dur: 0.36, attack: 0.02, decayPower: 1.6 },
    ],
  },
  pageTurn: {
    duration: 0.18, peak: 0.68, seed: 0x116,
    voices: [
      { wave: 'noise', freqStart: 1200, freqEnd: 3200, sweepCurve: 0.65, filterMode: 'bp', filterQ: 1.9, gain: 0.75, start: 0.0, dur: 0.09, attack: 0.14, decayPower: 1.3 },
      { wave: 'noise', freqStart: 2800, freqEnd: 950, sweepCurve: 0.55, filterMode: 'bp', filterQ: 2.0, gain: 0.8, start: 0.06, dur: 0.12, attack: 0.08, decayPower: 1.6 },
    ],
  },
};

const clamp = (v: number, min: number, max: number): number => (v < min ? min : v > max ? max : v);

function sampleOsc(wave: Exclude<WaveKind, 'noise'>, phase: number, modPhase: number, fmIndex: number): number {
  const rad = phase * Math.PI * 2;
  if (wave === 'sine') return Math.sin(rad);
  if (wave === 'fm') return Math.sin(rad + fmIndex * Math.sin(modPhase * Math.PI * 2));
  const frac = phase - Math.floor(phase);
  if (wave === 'triangle') return 1 - 4 * Math.abs(frac - 0.5);
  if (wave === 'saw') return 2 * frac - 1;
  return Math.tanh(3.2 * Math.sin(rad));
}

export function synthesizeSfxBuffer(preset: SfxPresetId, sampleRate: number, opts?: SfxOptions): Float32Array {
  const spec = PRESETS[preset];
  const sr = clamp(Math.floor(sampleRate || 44100), 8000, 192000);
  const pitchMul = clamp(opts?.pitch ?? 1, 0.25, 4);
  const volMul = clamp(opts?.volume ?? 1, 0, 1);
  const length = Math.max(16, Math.round(spec.duration * sr));
  const out = new Float32Array(length);
  if (volMul === 0) return out;

  let rng = spec.seed >>> 0;
  const nextNoise = (): number => {
    rng ^= rng << 13;
    rng ^= rng >>> 17;
    rng ^= rng << 5;
    return ((rng >>> 0) / 0x80000000) - 1;
  };

  for (const voice of spec.voices) {
    const startIdx = Math.max(0, Math.round((voice.start ?? 0) * sr));
    const voiceLen = Math.max(1, Math.min(length - startIdx, Math.round((voice.dur ?? spec.duration - (voice.start ?? 0)) * sr)));
    const fStart = voice.freqStart * pitchMul;
    const fEnd = (voice.freqEnd ?? voice.freqStart) * pitchMul;
    const curve = voice.sweepCurve ?? 1;
    const atk = clamp(voice.attack ?? 0.03, 0.005, 0.5);
    const decPow = voice.decayPower ?? 1.4;
    const qDamp = clamp(1 / (voice.filterQ ?? 1.4), 0.15, 1.8);
    let phase = 0;
    let modPhase = 0;
    let svfLow = 0;
    let svfBand = 0;

    for (let i = 0; i < voiceLen; i++) {
      const u = i / voiceLen;
      const env = u < atk ? u / atk : Math.pow(1 - (u - atk) / (1 - atk), decPow);
      let freq = fStart + (fEnd - fStart) * Math.pow(u, curve);
      if (voice.vibratoHz && voice.vibratoDepth) {
        freq *= 1 + voice.vibratoDepth * Math.sin((2 * Math.PI * voice.vibratoHz * i) / sr);
      }
      let s = 0;
      if (voice.wave === 'noise') {
        const cutoff = clamp(freq, 30, sr * 0.42);
        const f = Math.min(0.85, 2 * Math.sin((Math.PI * cutoff) / sr));
        svfLow += f * svfBand;
        const high = nextNoise() - svfLow - qDamp * svfBand;
        svfBand += f * high;
        s = voice.filterMode === 'bp' ? svfBand : svfLow;
      } else {
        s = sampleOsc(voice.wave, phase, modPhase, (voice.fmIndex ?? 0) * (1 - 0.55 * u));
        phase += freq / sr;
        modPhase += (freq * (voice.fmRatio ?? 1)) / sr;
      }
      const idx = startIdx + i;
      out[idx] = (out[idx] ?? 0) + s * env * voice.gain;
    }
  }

  let mean = 0;
  for (let i = 0; i < length; i++) mean += out[i] ?? 0;
  mean /= length;

  const edge = Math.min(Math.floor(length * 0.15), Math.max(4, Math.round(sr * 0.0025)));
  let maxAbs = 0;
  for (let i = 0; i < length; i++) {
    let v = (out[i] ?? 0) - mean;
    if (i < edge) v *= 0.5 * (1 - Math.cos((Math.PI * i) / edge));
    else if (i >= length - edge) v *= 0.5 * (1 - Math.cos((Math.PI * (length - 1 - i)) / edge));
    out[i] = v;
    const a = Math.abs(v);
    if (a > maxAbs) maxAbs = a;
  }

  const targetPeak = Math.min(0.83, spec.peak * volMul);
  if (maxAbs > 1e-6) {
    const scale = targetPeak / maxAbs;
    for (let i = 0; i < length; i++) out[i] = (out[i] ?? 0) * scale;
  }
  return out;
}
