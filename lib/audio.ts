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

const CHIRPS: Record<string, { notes: number[]; type: OscillatorType; gap: number; vol: number }> = {
  terra: { notes: [196, 247], type: "sine", gap: 0.11, vol: 0.18 },
  mallow: { notes: [587, 740], type: "triangle", gap: 0.09, vol: 0.14 },
  blueprint: { notes: [392, 494, 587], type: "triangle", gap: 0.07, vol: 0.12 },
  sprout: { notes: [330, 415, 523], type: "sine", gap: 0.08, vol: 0.16 },
  clover: { notes: [262, 330, 392], type: "triangle", gap: 0.1, vol: 0.14 },
  sage: { notes: [174, 220, 261], type: "sine", gap: 0.14, vol: 0.16 }
};

let chirpCtx: AudioContext | null = null;

export function playBuddyChirp(id: string) {
  if (typeof window === "undefined") return;
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!chirpCtx) chirpCtx = new Ctx();
  void chirpCtx.resume();
  const voice = CHIRPS[id] ?? CHIRPS.mallow;
  const t0 = chirpCtx.currentTime;
  voice.notes.forEach((freq, i) => {
    const o = chirpCtx!.createOscillator();
    const g = chirpCtx!.createGain();
    o.type = voice.type;
    o.frequency.value = freq;
    const start = t0 + i * voice.gap;
    g.gain.setValueAtTime(0.0001, start);
    g.gain.exponentialRampToValueAtTime(voice.vol, start + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, start + 0.16);
    o.connect(g);
    g.connect(chirpCtx!.destination);
    o.start(start);
    o.stop(start + 0.18);
  });
}
