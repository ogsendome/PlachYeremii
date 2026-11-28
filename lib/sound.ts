"use client";
// Generated ambient sounds via the Web Audio API: no audio files, no licensing.

export type SoundId = "rain" | "white" | "pink" | "brown" | "waves" | "binaural";

export const SOUNDS: { id: SoundId; label: string; note: string }[] = [
  { id: "rain", label: "Rain", note: "Soft, filtered noise" },
  { id: "pink", label: "Pink noise", note: "Balanced, like a waterfall" },
  { id: "brown", label: "Brown noise", note: "Deep, low rumble" },
  { id: "white", label: "White noise", note: "Masks chatter" },
  { id: "waves", label: "Ocean waves", note: "Slow swells" },
  { id: "binaural", label: "Binaural 10 Hz", note: "Headphones needed · 200/210 Hz" },
];

function noiseBuffer(ctx: AudioContext, kind: "white" | "pink" | "brown", seconds = 4) {
  const len = ctx.sampleRate * seconds;
  const buf = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0, last = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      if (kind === "white") d[i] = w * 0.5;
      else if (kind === "pink") {
        b0 = 0.99886 * b0 + w * 0.0555179;
        b1 = 0.99332 * b1 + w * 0.0750759;
        b2 = 0.969 * b2 + w * 0.153852;
        b3 = 0.8665 * b3 + w * 0.3104856;
        b4 = 0.55 * b4 + w * 0.5329522;
        b5 = -0.7616 * b5 - w * 0.016898;
        d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11;
        b6 = w * 0.115926;
      } else {
        last = (last + 0.02 * w) / 1.02;
        d[i] = last * 3.5;
      }
    }
  }
  return buf;
}

type Layer = { gain: GainNode; nodes: AudioNode[]; stop: () => void };

export class Mixer {
  ctx: AudioContext | null = null;
  master: GainNode | null = null;
  layers = new Map<SoundId, Layer>();

  private ensure() {
    if (!this.ctx) {
      this.ctx = new AudioContext();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.8;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === "suspended") this.ctx.resume();
    return this.ctx;
  }

  setVolume(id: SoundId, v: number) {
    if (v <= 0) return this.stop(id);
    const ctx = this.ensure();
    let layer = this.layers.get(id);
    if (!layer) {
      layer = this.build(ctx, id);
      this.layers.set(id, layer);
    }
    layer.gain.gain.setTargetAtTime(v * (id === "binaural" ? 0.25 : 0.6), ctx.currentTime, 0.15);
  }

  stop(id: SoundId) {
    const l = this.layers.get(id);
    if (!l || !this.ctx) return;
    l.gain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.1);
    const t = setTimeout(() => l.stop(), 400);
    this.layers.delete(id);
    void t;
  }

  stopAll() {
    for (const id of [...this.layers.keys()]) this.stop(id);
  }

  close() {
    this.stopAll();
    setTimeout(() => this.ctx?.close().catch(() => {}), 500);
  }

  private build(ctx: AudioContext, id: SoundId): Layer {
    const gain = ctx.createGain();
    gain.gain.value = 0;
    gain.connect(this.master!);
    const stops: (() => void)[] = [];
    const src = (kind: "white" | "pink" | "brown") => {
      const s = ctx.createBufferSource();
      s.buffer = noiseBuffer(ctx, kind);
      s.loop = true;
      s.start();
      stops.push(() => s.stop());
      return s;
    };
    if (id === "white" || id === "pink" || id === "brown") {
      src(id).connect(gain);
    } else if (id === "rain") {
      const s = src("pink");
      const hp = ctx.createBiquadFilter();
      hp.type = "highpass";
      hp.frequency.value = 400;
      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 6000;
      s.connect(hp).connect(lp).connect(gain);
      // droplets: tiny bursts of filtered noise
      const drops = src("white");
      const dropGain = ctx.createGain();
      dropGain.gain.value = 0;
      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = 3200;
      bp.Q.value = 6;
      drops.connect(bp).connect(dropGain).connect(gain);
      const iv = setInterval(() => {
        const t = ctx.currentTime + Math.random() * 0.2;
        dropGain.gain.setValueAtTime(0.25 + Math.random() * 0.35, t);
        dropGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.03 + Math.random() * 0.05);
      }, 70);
      stops.push(() => clearInterval(iv));
    } else if (id === "waves") {
      const s = src("brown");
      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 900;
      const amp = ctx.createGain();
      amp.gain.value = 0.55;
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 0.09;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 0.45;
      lfo.connect(lfoGain).connect(amp.gain);
      lfo.start();
      stops.push(() => lfo.stop());
      s.connect(lp).connect(amp).connect(gain);
    } else if (id === "binaural") {
      const merger = ctx.createChannelMerger(2);
      const l = ctx.createOscillator();
      const r = ctx.createOscillator();
      l.frequency.value = 200;
      r.frequency.value = 210;
      l.connect(merger, 0, 0);
      r.connect(merger, 0, 1);
      merger.connect(gain);
      l.start();
      r.start();
      stops.push(() => (l.stop(), r.stop()));
    }
    return {
      gain,
      nodes: [],
      stop: () => {
        stops.forEach((f) => {
          try {
            f();
          } catch {}
        });
        gain.disconnect();
      },
    };
  }
}

export function chime() {
  try {
    const ctx = new AudioContext();
    [660, 880].forEach((f, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = "sine";
      o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, ctx.currentTime + i * 0.18);
      g.gain.exponentialRampToValueAtTime(0.2, ctx.currentTime + i * 0.18 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + i * 0.18 + 0.9);
      o.connect(g).connect(ctx.destination);
      o.start(ctx.currentTime + i * 0.18);
      o.stop(ctx.currentTime + i * 0.18 + 1);
    });
    setTimeout(() => ctx.close(), 1800);
  } catch {}
}
