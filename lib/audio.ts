"use client";

type Channel = {
  gain: GainNode;
  stop: () => void;
};

export class AmbientEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private channels: Record<string, Channel> = {};
  private muted = false;

  private ensure() {
    if (this.ctx) return;
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    this.ctx = new Ctx();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 0.55;
    this.master.connect(this.ctx.destination);
  }

  async resume() {
    this.ensure();
    if (this.ctx?.state === "suspended") await this.ctx.resume();
  }

  setMuted(muted: boolean) {
    this.muted = muted;
    if (this.master) this.master.gain.value = muted ? 0 : 0.55;
  }

  setVolume(id: string, volume: number) {
    this.ensure();
    if (!this.ctx || !this.master) return;
    if (volume <= 0.01) {
      this.channels[id]?.stop();
      delete this.channels[id];
      return;
    }
    if (!this.channels[id]) this.channels[id] = this.make(id);
    this.channels[id].gain.gain.setTargetAtTime(volume, this.ctx.currentTime, 0.08);
  }

  stopAll() {
    Object.values(this.channels).forEach((c) => c.stop());
    this.channels = {};
  }

  private noiseBuffer() {
    const ctx = this.ctx!;
    const buffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    return buffer;
  }

  private make(id: string): Channel {
    const ctx = this.ctx!;
    const masterGain = ctx.createGain();
    masterGain.gain.value = 0;
    masterGain.connect(this.master!);
    const nodes: AudioNode[] = [];
    const intervals: number[] = [];

    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer();
    src.loop = true;
    const filter = ctx.createBiquadFilter();

    if (id === "rain") {
      filter.type = "lowpass";
      filter.frequency.value = 1200;
      src.connect(filter);
      filter.connect(masterGain);
      src.start();
      nodes.push(src, filter);
    } else if (id === "cafe") {
      filter.type = "lowpass";
      filter.frequency.value = 600;
      src.connect(filter);
      filter.connect(masterGain);
      src.start();
      nodes.push(src, filter);
    } else if (id === "forest") {
      filter.type = "bandpass";
      filter.frequency.value = 900;
      filter.Q.value = 0.6;
      src.connect(filter);
      filter.connect(masterGain);
      src.start();
      const chirp = () => {
        if (!this.ctx) return;
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = "sine";
        o.frequency.setValueAtTime(1400 + Math.random() * 800, ctx.currentTime);
        o.frequency.exponentialRampToValueAtTime(900, ctx.currentTime + 0.18);
        g.gain.setValueAtTime(0.0001, ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.08, ctx.currentTime + 0.04);
        g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.22);
        o.connect(g);
        g.connect(masterGain);
        o.start();
        o.stop(ctx.currentTime + 0.24);
      };
      intervals.push(window.setInterval(chirp, 2400));
      nodes.push(src, filter);
    } else {
      filter.type = "lowpass";
      filter.frequency.value = 380;
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.value = 0.12;
      lfoGain.gain.value = 180;
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);
      lfo.start();
      src.connect(filter);
      filter.connect(masterGain);
      src.start();
      nodes.push(src, filter, lfo);
    }

    return {
      gain: masterGain,
      stop: () => {
        intervals.forEach(clearInterval);
        nodes.forEach((n) => {
          try {
            if (n instanceof AudioScheduledSourceNode) n.stop();
            n.disconnect();
          } catch {
            /* ignore */
          }
        });
        masterGain.disconnect();
      }
    };
  }
}

export const ambient = new AmbientEngine();
