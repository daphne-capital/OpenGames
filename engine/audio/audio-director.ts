import { clamp } from '../core/math.ts';
import type { AudioDirectorInterface, MusicState, SfxOptions, SfxPresetId, ToneOptions, VolumeSettings } from '../core/types.ts';
import { createMusicSequencer, type MusicSequencer } from './music-sequencer.ts';
import { synthesizeSfxBuffer } from './sfx-presets.ts';

export interface FoleyProfile {
  readonly pitchScale?: number;
  readonly lowpassHz?: number;
  readonly gainScale?: number;
}

export interface AudioDirector extends AudioDirectorInterface {
  readonly context: AudioContext | null;
  setFoleyProfile(profile: FoleyProfile | null | undefined): void;
  dispose(): void;
}

type AudioContextCtor = typeof AudioContext;

function getAudioContextCtor(): AudioContextCtor | null {
  if (typeof window === 'undefined') return null;
  if (typeof AudioContext !== 'undefined') return AudioContext;
  const win = window as typeof window & { webkitAudioContext?: AudioContextCtor };
  return win.webkitAudioContext ?? null;
}

function isUrlMuted(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const params = new URLSearchParams(window.location.search);
    const m = params.get('mute') ?? params.get('muted');
    return m === '1' || m === 'true';
  } catch {
    return false;
  }
}

const nowMs = (): number => (typeof performance !== 'undefined' ? performance.now() : Date.now());

export function createAudioDirector(opts?: { readonly muted?: boolean }): AudioDirector {
  const Ctor = getAudioContextCtor();
  let volumes: VolumeSettings = {
    master: 0.9,
    music: 0.8,
    sfx: 0.9,
    muted: Boolean(opts?.muted) || isUrlMuted(),
  };

  let ctx: AudioContext | null = null;
  let masterGain: GainNode | null = null;
  let musicGain: GainNode | null = null;
  let sfxGain: GainNode | null = null;
  let sequencer: MusicSequencer | null = null;
  let desiredMusic: MusicState | null = null;
  let unlocked = false;
  let disposed = false;

  const bufferCache = new Map<SfxPresetId, AudioBuffer>();
  const customBuffers = new Map<string, AudioBuffer>();
  const activeLoops = new Map<string, { source: AudioBufferSourceNode; gain: GainNode; panner?: StereoPannerNode }>();
  const lastSfxTime = new Map<string, number>();
  let activeVoices = 0;
  const MAX_VOICES = 24;
  let foleyProfile: { pitchScale: number; lowpassHz: number | undefined; gainScale: number } = {
    pitchScale: 1,
    lowpassHz: undefined,
    gainScale: 1,
  };

  const syncGains = (): void => {
    if (!ctx || !masterGain || !musicGain || !sfxGain) return;
    const t = ctx.currentTime;
    masterGain.gain.setTargetAtTime(volumes.muted ? 0 : volumes.master, t, 0.015);
    musicGain.gain.setTargetAtTime(volumes.music, t, 0.015);
    sfxGain.gain.setTargetAtTime(volumes.sfx, t, 0.015);
  };

  const ensureContext = (): AudioContext | null => {
    if (disposed || !Ctor) return null;
    if (ctx) return ctx;
    try {
      ctx = new Ctor();
    } catch {
      return null;
    }

    musicGain = ctx.createGain();
    sfxGain = ctx.createGain();
    masterGain = ctx.createGain();

    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -14;
    compressor.knee.value = 12;
    compressor.ratio.value = 6;
    compressor.attack.value = 0.003;
    compressor.release.value = 0.16;

    const trimGain = ctx.createGain();
    trimGain.gain.value = 0.55;

    musicGain.connect(masterGain);
    sfxGain.connect(masterGain);
    masterGain.connect(compressor);
    compressor.connect(trimGain);
    trimGain.connect(ctx.destination);

    musicGain.gain.value = volumes.music;
    sfxGain.gain.value = volumes.sfx;
    masterGain.gain.value = volumes.muted ? 0 : volumes.master;

    sequencer = createMusicSequencer(ctx, musicGain);
    if (desiredMusic && !volumes.muted) sequencer.update(desiredMusic);
    return ctx;
  };

  let gpTimer: ReturnType<typeof setInterval> | null = null;
  const startGpPoll = (): void => {
    if (gpTimer !== null || unlocked || disposed) return;
    if (typeof navigator === 'undefined' || typeof navigator.getGamepads !== 'function') return;
    gpTimer = setInterval(() => {
      if (unlocked || disposed) {
        cleanupUnlockHooks();
        return;
      }
      const pads = navigator.getGamepads();
      let anyConnected = false;
      for (const pad of pads) {
        if (!pad) continue;
        anyConnected = true;
        if (pad.buttons.some((b) => b.pressed)) {
          unlock();
          return;
        }
      }
      if (!anyConnected && gpTimer !== null) {
        clearInterval(gpTimer);
        gpTimer = null;
      }
    }, 120);
  };

  const cleanupUnlockHooks = (): void => {
    if (typeof window !== 'undefined') {
      window.removeEventListener('pointerdown', handleUserGesture, true);
      window.removeEventListener('keydown', handleUserGesture, true);
      window.removeEventListener('touchstart', handleUserGesture, true);
      window.removeEventListener('gamepadconnected', startGpPoll);
    }
    if (gpTimer !== null) {
      clearInterval(gpTimer);
      gpTimer = null;
    }
  };

  const unlock = (): void => {
    if (disposed || !Ctor) return;
    const audioCtx = ensureContext();
    if (!audioCtx) return;
    const onReady = (): void => {
      unlocked = true;
      cleanupUnlockHooks();
      if (desiredMusic && !volumes.muted) sequencer?.update(desiredMusic);
    };
    if (audioCtx.state === 'suspended') {
      void audioCtx.resume().then(onReady).catch(() => {});
    } else if (audioCtx.state === 'running') {
      onReady();
    }
  };

  function handleUserGesture(): void {
    unlock();
  }

  if (typeof window !== 'undefined' && Ctor) {
    window.addEventListener('pointerdown', handleUserGesture, { capture: true, passive: true });
    window.addEventListener('keydown', handleUserGesture, { capture: true, passive: true });
    window.addEventListener('touchstart', handleUserGesture, { capture: true, passive: true });
    window.addEventListener('gamepadconnected', startGpPoll);
    if (typeof navigator !== 'undefined' && typeof navigator.getGamepads === 'function') {
      if (navigator.getGamepads().some((p) => p !== null && p.connected)) startGpPoll();
    }
  }

  const getPresetBuffer = (audioCtx: AudioContext, preset: SfxPresetId): AudioBuffer => {
    const cached = bufferCache.get(preset);
    if (cached) return cached;
    const pcm = synthesizeSfxBuffer(preset, audioCtx.sampleRate);
    const buf = audioCtx.createBuffer(1, pcm.length, audioCtx.sampleRate);
    buf.getChannelData(0).set(pcm);
    bufferCache.set(preset, buf);
    return buf;
  };

  const playAudioBuffer = (audioCtx: AudioContext, buf: AudioBuffer, sfxOpts?: SfxOptions, applyFoley = false): void => {
    if (!sfxGain || activeVoices >= MAX_VOICES) return;
    activeVoices += 1;
    const source = audioCtx.createBufferSource();
    source.buffer = buf;
    const jitter = 1 + (Math.random() * 2 - 1) * 0.03;
    const pitchScale = applyFoley ? foleyProfile.pitchScale : 1;
    const gainScale = applyFoley ? foleyProfile.gainScale : 1;
    const lowpassHz = applyFoley ? foleyProfile.lowpassHz : undefined;
    source.playbackRate.value = clamp((sfxOpts?.pitch ?? 1) * pitchScale * jitter, 0.25, 4);

    const voiceGain = audioCtx.createGain();
    voiceGain.gain.value = clamp((sfxOpts?.volume ?? 1) * gainScale, 0, 1.5);

    let lpFilter: BiquadFilterNode | null = null;
    if (lowpassHz !== undefined && lowpassHz < 16000 && typeof audioCtx.createBiquadFilter === 'function') {
      lpFilter = audioCtx.createBiquadFilter();
      lpFilter.type = 'lowpass';
      lpFilter.frequency.value = lowpassHz;
      lpFilter.Q.value = 0.707;
      source.connect(lpFilter);
      lpFilter.connect(voiceGain);
    } else {
      source.connect(voiceGain);
    }

    if (sfxOpts?.pan !== undefined && typeof audioCtx.createStereoPanner === 'function') {
      const panner = audioCtx.createStereoPanner();
      panner.pan.value = clamp(sfxOpts.pan, -1, 1);
      voiceGain.connect(panner);
      panner.connect(sfxGain);
      source.onended = () => {
        activeVoices = Math.max(0, activeVoices - 1);
        source.disconnect(); lpFilter?.disconnect(); voiceGain.disconnect(); panner.disconnect();
      };
    } else {
      voiceGain.connect(sfxGain);
      source.onended = () => {
        activeVoices = Math.max(0, activeVoices - 1);
        source.disconnect(); lpFilter?.disconnect(); voiceGain.disconnect();
      };
    }
    source.start();
  };

  const stopLoopInternal = (id: string, fadeSec = 0.06): void => {
    const entry = activeLoops.get(id);
    if (!entry) return;
    activeLoops.delete(id);
    const now = ctx?.currentTime ?? 0;
    try {
      if (fadeSec > 0 && ctx) {
        entry.gain.gain.cancelScheduledValues(now);
        entry.gain.gain.setTargetAtTime(0.0001, now, Math.max(0.008, fadeSec * 0.35));
        setTimeout(() => {
          try { entry.source.stop(); entry.source.disconnect(); entry.gain.disconnect(); entry.panner?.disconnect(); } catch { /* noop */ }
        }, Math.round(fadeSec * 1000) + 40);
      } else {
        entry.source.stop(); entry.source.disconnect(); entry.gain.disconnect(); entry.panner?.disconnect();
      }
    } catch { /* noop */ }
  };

  return {
    get context(): AudioContext | null {
      return ctx;
    },
    unlock,
    suspend(): void {
      if (ctx && ctx.state === 'running') void ctx.suspend().catch(() => {});
    },
    resume(): void {
      if (ctx && ctx.state === 'suspended' && !volumes.muted) void ctx.resume().catch(() => {});
    },
    async loadSfxBuffer(id: string, data: ArrayBuffer | Uint8Array): Promise<void> {
      const audioCtx = ensureContext();
      if (!audioCtx) return;
      let ab: ArrayBuffer;
      if (data instanceof Uint8Array) {
        const copy = new Uint8Array(data.byteLength);
        copy.set(data);
        ab = copy.buffer;
      } else {
        ab = data.slice(0);
      }
      const decoded = await audioCtx.decodeAudioData(ab);
      customBuffers.set(id, decoded);
    },
    playBuffer(id: string, sfxOpts?: SfxOptions): void {
      if (disposed || volumes.muted || !Ctor) return;
      const buf = customBuffers.get(id);
      if (!buf) return;
      const limitMs = sfxOpts?.rateLimitMs ?? 35;
      const now = nowMs();
      const prev = lastSfxTime.get(`buf:${id}`);
      if (prev !== undefined && now - prev < limitMs) return;
      lastSfxTime.set(`buf:${id}`, now);
      const audioCtx = ensureContext();
      if (!audioCtx) return;
      if (audioCtx.state === 'suspended') void audioCtx.resume().catch(() => {});
      playAudioBuffer(audioCtx, buf, sfxOpts);
    },
    playTone(freqHz: number, toneOpts?: ToneOptions): void {
      if (disposed || volumes.muted || !Ctor || activeVoices >= MAX_VOICES) return;
      const audioCtx = ensureContext();
      if (!audioCtx || !sfxGain || !musicGain) return;
      if (audioCtx.state === 'suspended') void audioCtx.resume().catch(() => {});
      const now = audioCtx.currentTime;
      const dur = clamp(toneOpts?.duration ?? 0.25, 0.02, 4.0);
      const atk = clamp(toneOpts?.attack ?? 0.012, 0.002, dur * 0.5);
      const rel = clamp(toneOpts?.release ?? 0.08, 0.01, dur);
      const vol = clamp(toneOpts?.volume ?? 0.25, 0, 1);
      const osc = audioCtx.createOscillator();
      osc.type = toneOpts?.wave ?? 'triangle';
      osc.frequency.setValueAtTime(clamp(freqHz, 30, 12000), now);
      if (toneOpts?.detune) osc.detune.setValueAtTime(toneOpts.detune, now);
      const gain = audioCtx.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(vol, now + atk);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + Math.max(atk + 0.01, dur));
      osc.connect(gain);
      const bus = toneOpts?.bus === 'music' ? musicGain : sfxGain;
      if (toneOpts?.pan !== undefined && typeof audioCtx.createStereoPanner === 'function') {
        const p = audioCtx.createStereoPanner();
        p.pan.value = clamp(toneOpts.pan, -1, 1);
        gain.connect(p);
        p.connect(bus);
      } else {
        gain.connect(bus);
      }
      activeVoices += 1;
      osc.onended = () => {
        activeVoices = Math.max(0, activeVoices - 1);
        osc.disconnect();
        gain.disconnect();
      };
      osc.start(now);
      osc.stop(now + dur + Math.min(0.05, rel));
    },
    playChord(freqsHz: readonly number[], toneOpts?: ToneOptions): void {
      if (!freqsHz.length) return;
      const perVoiceVol = clamp((toneOpts?.volume ?? 0.25) / Math.sqrt(freqsHz.length), 0.02, 0.6);
      for (const f of freqsHz) {
        this.playTone?.(f, { ...toneOpts, volume: perVoiceVol });
      }
    },
    startLoop(id: string, presetOrBufferId: string, sfxOpts?: SfxOptions): void {
      if (disposed || volumes.muted || !Ctor) return;
      const audioCtx = ensureContext();
      if (!audioCtx || !sfxGain) return;
      if (activeLoops.has(id)) return;
      const buf = customBuffers.get(presetOrBufferId) ?? getPresetBuffer(audioCtx, presetOrBufferId as SfxPresetId);
      if (audioCtx.state === 'suspended') void audioCtx.resume().catch(() => {});
      const source = audioCtx.createBufferSource();
      source.buffer = buf;
      source.loop = true;
      source.playbackRate.value = clamp(sfxOpts?.pitch ?? 1, 0.25, 4);
      const gain = audioCtx.createGain();
      gain.gain.setValueAtTime(0.001, audioCtx.currentTime);
      gain.gain.setTargetAtTime(clamp(sfxOpts?.volume ?? 0.5, 0, 1.5), audioCtx.currentTime, 0.04);
      source.connect(gain);
      let panner: StereoPannerNode | undefined;
      if (sfxOpts?.pan !== undefined && typeof audioCtx.createStereoPanner === 'function') {
        panner = audioCtx.createStereoPanner();
        panner.pan.value = clamp(sfxOpts.pan, -1, 1);
        gain.connect(panner);
        panner.connect(sfxGain);
      } else {
        gain.connect(sfxGain);
      }
      source.start();
      activeLoops.set(id, { source, gain, panner });
    },
    stopLoop(id: string, fadeSec = 0.06): void {
      stopLoopInternal(id, fadeSec);
    },
    sfx(preset: SfxPresetId, sfxOpts?: SfxOptions): void {
      if (disposed || volumes.muted || !Ctor) return;
      const limitMs = sfxOpts?.rateLimitMs ?? 35;
      const now = nowMs();
      const prev = lastSfxTime.get(preset);
      if (prev !== undefined && now - prev < limitMs) return;
      lastSfxTime.set(preset, now);

      const audioCtx = ensureContext();
      if (!audioCtx || !sfxGain) return;
      if (audioCtx.state === 'suspended') void audioCtx.resume().catch(() => {});
      playAudioBuffer(audioCtx, getPresetBuffer(audioCtx, preset), sfxOpts, true);
    },
    setFoleyProfile(profile: FoleyProfile | null | undefined): void {
      if (!profile) {
        foleyProfile = { pitchScale: 1, lowpassHz: undefined, gainScale: 1 };
        return;
      }
      foleyProfile = {
        pitchScale:
          profile.pitchScale !== undefined && Number.isFinite(profile.pitchScale)
            ? clamp(profile.pitchScale, 0.25, 4)
            : 1,
        lowpassHz:
          profile.lowpassHz !== undefined && Number.isFinite(profile.lowpassHz)
            ? clamp(profile.lowpassHz, 80, 22000)
            : undefined,
        gainScale:
          profile.gainScale !== undefined && Number.isFinite(profile.gainScale)
            ? clamp(profile.gainScale, 0, 1.5)
            : 1,
      };
    },
    setMusic(state: MusicState): void {
      if (disposed) return;
      desiredMusic = { ...desiredMusic, ...state, active: state.active ?? true };
      if (!Ctor || volumes.muted) return;
      if (ctx) sequencer?.update(desiredMusic);
    },
    stopMusic(): void {
      if (desiredMusic) desiredMusic = { ...desiredMusic, active: false };
      sequencer?.stop();
    },
    setVolumes(next: Partial<VolumeSettings>): void {
      volumes = {
        master: next.master !== undefined ? clamp(next.master, 0, 1) : volumes.master,
        music: next.music !== undefined ? clamp(next.music, 0, 1) : volumes.music,
        sfx: next.sfx !== undefined ? clamp(next.sfx, 0, 1) : volumes.sfx,
        muted: next.muted !== undefined ? Boolean(next.muted) : volumes.muted,
      };
      syncGains();
      if (volumes.muted) sequencer?.stop();
      else if (ctx && desiredMusic && (desiredMusic.active ?? true)) sequencer?.update(desiredMusic);
    },
    getVolumes: (): VolumeSettings => ({ ...volumes }),
    dispose(): void {
      if (disposed) return;
      disposed = true;
      cleanupUnlockHooks();
      for (const id of Array.from(activeLoops.keys())) stopLoopInternal(id, 0);
      sequencer?.dispose();
      sequencer = null;
      bufferCache.clear();
      customBuffers.clear();
      if (ctx) {
        void ctx.close().catch(() => {});
        ctx = null;
      }
    },
  };
}
