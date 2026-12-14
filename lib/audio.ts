"use client";

export const SOUND_IDS = ["rain", "cafe", "forest", "waves", "lofi", "storm", "fire", "wind"] as const;
export type SoundId = (typeof SOUND_IDS)[number];

export const SOUND_FILES: Record<SoundId, string> = {
  rain: "/sounds/rain.mp3",
  cafe: "/sounds/cafe.mp3",
  forest: "/sounds/forest.mp3",
  waves: "/sounds/waves.mp3",
  lofi: "/sounds/lofi.mp3",
  storm: "/sounds/storm.mp3",
  fire: "/sounds/fire.wav",
  wind: "/sounds/wind.wav"
};

class AmbientEngine {
  private audios: Partial<Record<SoundId, HTMLAudioElement>> = {};
  private volumes: Record<string, number> = {};
  private sessionOn = false;
  private muted = false;

  private el(id: SoundId) {
    if (typeof window === "undefined") return null;
    let a = this.audios[id];
    if (!a) {
      a = new Audio(SOUND_FILES[id]);
      a.loop = true;
      a.preload = "auto";
      a.volume = 0;
      this.audios[id] = a;
    }
    return a;
  }

  private shouldPlay(id: string) {
    const vol = this.volumes[id] ?? 0;
    return this.sessionOn && !this.muted && vol > 0.02;
  }

  private async sync() {
    const jobs: Promise<void>[] = [];
    for (const id of SOUND_IDS) {
      const a = this.el(id);
      if (!a) continue;
      const vol = Math.min(1, Math.max(0, this.volumes[id] ?? 0));
      a.volume = vol;
      if (this.shouldPlay(id)) {
        if (a.paused) {
          jobs.push(
            a.play().then(
              () => undefined,
              () => undefined
            )
          );
        }
      } else if (!a.paused) {
        a.pause();
      }
    }
    await Promise.all(jobs);
  }

  async start() {
    this.sessionOn = true;
    await this.sync();
  }

  pause() {
    this.sessionOn = false;
    Object.values(this.audios).forEach((a) => a?.pause());
  }

  stopAll() {
    this.sessionOn = false;
    Object.values(this.audios).forEach((a) => {
      if (!a) return;
      a.pause();
      try {
        a.currentTime = 0;
      } catch {
        /* ignore */
      }
    });
  }

  setMuted(muted: boolean) {
    this.muted = muted;
    void this.sync();
  }

  setVolume(id: string, volume: number) {
    this.volumes[id] = volume;
    void this.sync();
  }

  setMix(mix: Record<string, number>) {
    for (const id of SOUND_IDS) this.volumes[id] = mix[id] ?? 0;
    void this.sync();
  }

  isRunning() {
    return this.sessionOn;
  }
}

export const ambient = new AmbientEngine();

let chirpCtx: AudioContext | null = null;
let noiseBuf: AudioBuffer | null = null;
let voiceGain = 0.85;

export function setBuddyVoiceGain(v: number) {
  voiceGain = Math.min(1, Math.max(0, v));
}

export function getBuddyVoiceGain() {
  return voiceGain;
}

function audioCtx() {
  if (typeof window === "undefined") return null;
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!chirpCtx) chirpCtx = new Ctx();
  return chirpCtx;
}

function getNoise(ctx: AudioContext) {
  if (noiseBuf && noiseBuf.sampleRate === ctx.sampleRate) return noiseBuf;
  const n = Math.floor(ctx.sampleRate * 0.45);
  const buf = ctx.createBuffer(1, n, ctx.sampleRate);
  const d = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < n; i++) {
    const white = Math.random() * 2 - 1;
    last = last * 0.92 + white * 0.08;
    d[i] = last * 3.2;
  }
  noiseBuf = buf;
  return buf;
}

type ToneOpts = {
  type: OscillatorType;
  freq: number;
  start: number;
  dur: number;
  peak: number;
  attack?: number;
  slide?: number;
  filter?: { type: BiquadFilterType; freq: number; q?: number };
  vibrato?: { rate: number; depth: number };
};

function tone(ctx: AudioContext, dest: AudioNode, opts: ToneOpts) {
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = opts.type;
  o.frequency.setValueAtTime(Math.max(20, opts.freq), opts.start);
  if (opts.slide) {
    o.frequency.exponentialRampToValueAtTime(Math.max(20, opts.slide), opts.start + opts.dur * 0.85);
  }
  const attack = opts.attack ?? 0.012;
  g.gain.setValueAtTime(0.0001, opts.start);
  g.gain.exponentialRampToValueAtTime(Math.max(0.0002, opts.peak), opts.start + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, opts.start + opts.dur);
  if (opts.vibrato) {
    const lfo = ctx.createOscillator();
    const lg = ctx.createGain();
    lfo.frequency.value = opts.vibrato.rate;
    lg.gain.value = opts.vibrato.depth;
    lfo.connect(lg);
    lg.connect(o.frequency);
    lfo.start(opts.start);
    lfo.stop(opts.start + opts.dur + 0.02);
  }
  if (opts.filter) {
    const f = ctx.createBiquadFilter();
    f.type = opts.filter.type;
    f.frequency.value = opts.filter.freq;
    f.Q.value = opts.filter.q ?? 1;
    o.connect(f);
    f.connect(g);
  } else {
    o.connect(g);
  }
  g.connect(dest);
  o.start(opts.start);
  o.stop(opts.start + opts.dur + 0.03);
}

function puff(ctx: AudioContext, dest: AudioNode, opts: {
  start: number;
  dur: number;
  peak: number;
  freq: number;
  type?: BiquadFilterType;
  q?: number;
}) {
  const src = ctx.createBufferSource();
  src.buffer = getNoise(ctx);
  const f = ctx.createBiquadFilter();
  f.type = opts.type ?? "bandpass";
  f.frequency.value = opts.freq;
  f.Q.value = opts.q ?? 2.4;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, opts.start);
  g.gain.exponentialRampToValueAtTime(Math.max(0.0002, opts.peak), opts.start + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, opts.start + opts.dur);
  src.connect(f);
  f.connect(g);
  g.connect(dest);
  src.start(opts.start);
  src.stop(opts.start + opts.dur + 0.02);
}

function voiceTerra(ctx: AudioContext, dest: AudioNode, t0: number, m: number) {
  puff(ctx, dest, { start: t0, dur: 0.16, peak: 0.42 * m, freq: 180, type: "lowpass", q: 0.7 });
  tone(ctx, dest, { type: "sine", freq: 98, slide: 72, start: t0, dur: 0.22, peak: 0.55 * m, attack: 0.008, filter: { type: "lowpass", freq: 420 } });
  tone(ctx, dest, { type: "triangle", freq: 147, start: t0 + 0.14, dur: 0.18, peak: 0.32 * m, attack: 0.01, filter: { type: "lowpass", freq: 520 } });
}

function voiceMallow(ctx: AudioContext, dest: AudioNode, t0: number, m: number) {
  puff(ctx, dest, { start: t0, dur: 0.22, peak: 0.18 * m, freq: 2400, type: "highpass", q: 0.6 });
  tone(ctx, dest, {
    type: "triangle",
    freq: 698,
    slide: 932,
    start: t0,
    dur: 0.42,
    peak: 0.38 * m,
    attack: 0.04,
    filter: { type: "lowpass", freq: 2200, q: 0.6 }
  });
  tone(ctx, dest, {
    type: "sine",
    freq: 1046,
    start: t0 + 0.16,
    dur: 0.28,
    peak: 0.16 * m,
    attack: 0.05,
    filter: { type: "lowpass", freq: 2800 }
  });
}

function voiceBlueprint(ctx: AudioContext, dest: AudioNode, t0: number, m: number) {
  const notes = [523, 659, 784, 1046];
  notes.forEach((freq, i) => {
    tone(ctx, dest, {
      type: "square",
      freq,
      start: t0 + i * 0.055,
      dur: 0.07,
      peak: 0.16 * m,
      attack: 0.004,
      filter: { type: "lowpass", freq: 1600, q: 0.8 }
    });
  });
}

function voiceSprout(ctx: AudioContext, dest: AudioNode, t0: number, m: number) {
  const notes = [
    { f: 1174, d: 0 },
    { f: 1396, d: 0.07 },
    { f: 1760, d: 0.13 },
    { f: 2093, d: 0.2 }
  ];
  notes.forEach((n) => {
    tone(ctx, dest, {
      type: "sine",
      freq: n.f,
      slide: n.f * 1.06,
      start: t0 + n.d,
      dur: 0.09,
      peak: 0.34 * m,
      attack: 0.006,
      filter: { type: "highpass", freq: 700 }
    });
  });
  puff(ctx, dest, { start: t0 + 0.02, dur: 0.08, peak: 0.1 * m, freq: 3200, type: "bandpass", q: 4 });
}

function voiceClover(ctx: AudioContext, dest: AudioNode, t0: number, m: number) {
  puff(ctx, dest, { start: t0, dur: 0.2, peak: 0.22 * m, freq: 1400, type: "bandpass", q: 1.1 });
  tone(ctx, dest, { type: "triangle", freq: 392, start: t0, dur: 0.16, peak: 0.28 * m, attack: 0.02 });
  tone(ctx, dest, { type: "triangle", freq: 523, start: t0 + 0.11, dur: 0.16, peak: 0.26 * m, attack: 0.02 });
  tone(ctx, dest, { type: "sine", freq: 659, start: t0 + 0.22, dur: 0.22, peak: 0.22 * m, attack: 0.03, filter: { type: "lowpass", freq: 1800 } });
}

function voiceSage(ctx: AudioContext, dest: AudioNode, t0: number, m: number) {
  tone(ctx, dest, {
    type: "sine",
    freq: 196,
    slide: 174,
    start: t0,
    dur: 0.38,
    peak: 0.48 * m,
    attack: 0.06,
    vibrato: { rate: 4.6, depth: 7 },
    filter: { type: "lowpass", freq: 640, q: 0.8 }
  });
  tone(ctx, dest, {
    type: "sine",
    freq: 146,
    slide: 130,
    start: t0 + 0.28,
    dur: 0.42,
    peak: 0.36 * m,
    attack: 0.05,
    vibrato: { rate: 3.8, depth: 5 },
    filter: { type: "lowpass", freq: 520 }
  });
}

const VOICES: Record<string, (ctx: AudioContext, dest: AudioNode, t0: number, m: number) => void> = {
  terra: voiceTerra,
  mallow: voiceMallow,
  blueprint: voiceBlueprint,
  sprout: voiceSprout,
  clover: voiceClover,
  sage: voiceSage
};

export function playBuddyChirp(id: string) {
  if (typeof window === "undefined") return;
  const ctx = audioCtx();
  if (!ctx) return;
  const m = voiceGain;
  if (m <= 0.01) return;
  void ctx.resume();
  const master = ctx.createGain();
  master.gain.value = 0.9;
  master.connect(ctx.destination);
  const t0 = ctx.currentTime + 0.01;
  const voice = VOICES[id] ?? VOICES.mallow;
  voice(ctx, master, t0, m);
}
