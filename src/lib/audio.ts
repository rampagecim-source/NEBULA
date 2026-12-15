/**
 * Procedural deep-space ambience.
 *
 * Everything is synthesised with the Web Audio API — no audio files, no
 * network requests. A slow detuned pad, a breathing noise wash and sparse
 * bell tones routed through a feedback delay.
 */

const PAD_FREQUENCIES = [55, 82.41, 110, 130.81, 164.81];
const BELL_NOTES = [523.25, 587.33, 659.25, 783.99, 880];

type Ctor = typeof AudioContext;

function getAudioContextCtor(): Ctor | null {
  if (typeof window === "undefined") return null;
  const w = window as Window & { webkitAudioContext?: Ctor };
  return window.AudioContext ?? w.webkitAudioContext ?? null;
}

export class SpaceAmbience {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private noiseSource: AudioBufferSourceNode | null = null;
  private lfos: OscillatorNode[] = [];
  private bellTimer: ReturnType<typeof setTimeout> | null = null;
  private started = false;
  private volume = 0.55;

  get isRunning(): boolean {
    return this.started;
  }

  setVolume(value: number): void {
    this.volume = Math.min(1, Math.max(0, value));
    if (this.ctx && this.master && this.started) {
      this.master.gain.setTargetAtTime(this.volume * 0.3, this.ctx.currentTime, 0.25);
    }
  }

  async start(): Promise<void> {
    if (this.started) {
      await this.ctx?.resume();
      return;
    }

    const Ctor = getAudioContextCtor();
    if (!Ctor) return;

    const ctx = new Ctor();
    this.ctx = ctx;

    try {
      await ctx.resume();
    } catch {
      /* the context will be resumed by the next gesture */
    }

    const master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);
    this.master = master;

    // Shared reverb-ish feedback delay for a sense of enormous space.
    const delay = ctx.createDelay(2);
    delay.delayTime.value = 0.42;
    const feedback = ctx.createGain();
    feedback.gain.value = 0.34;
    const delayTone = ctx.createBiquadFilter();
    delayTone.type = "lowpass";
    delayTone.frequency.value = 1600;
    const delayWet = ctx.createGain();
    delayWet.gain.value = 0.55;

    delay.connect(feedback);
    feedback.connect(delayTone);
    delayTone.connect(delay);
    delay.connect(delayWet);
    delayWet.connect(master);

    // Pad
    const padFilter = ctx.createBiquadFilter();
    padFilter.type = "lowpass";
    padFilter.frequency.value = 900;
    padFilter.Q.value = 0.4;
    padFilter.connect(master);
    padFilter.connect(delay);

    const padGain = ctx.createGain();
    padGain.gain.value = 0.5;
    padGain.connect(padFilter);

    PAD_FREQUENCIES.forEach((freq, index) => {
      const osc = ctx.createOscillator();
      osc.type = index % 2 === 0 ? "sine" : "triangle";
      osc.frequency.value = freq;
      osc.detune.value = (index - 2) * 4;

      const voiceGain = ctx.createGain();
      voiceGain.gain.value = 0.06 / (1 + index * 0.25);

      // Very slow amplitude drift keeps the pad alive.
      const lfo = ctx.createOscillator();
      lfo.type = "sine";
      lfo.frequency.value = 0.021 + index * 0.013;
      const lfoDepth = ctx.createGain();
      lfoDepth.gain.value = 0.035;
      lfo.connect(lfoDepth);
      lfoDepth.connect(voiceGain.gain);
      lfo.start();

      osc.connect(voiceGain);
      voiceGain.connect(padGain);
      osc.start();

      this.lfos.push(lfo);
    });

    // Noise wash, like solar wind against a hull.
    const noiseBuffer = ctx.createBuffer(1, ctx.sampleRate * 6, ctx.sampleRate);
    const channel = noiseBuffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < channel.length; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02;
      channel[i] = last * 3.2;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;
    noise.loop = true;

    const noiseFilter = ctx.createBiquadFilter();
    noiseFilter.type = "bandpass";
    noiseFilter.frequency.value = 520;
    noiseFilter.Q.value = 0.9;

    const noiseGain = ctx.createGain();
    noiseGain.gain.value = 0.5;

    const sweep = ctx.createOscillator();
    sweep.type = "sine";
    sweep.frequency.value = 0.037;
    const sweepDepth = ctx.createGain();
    sweepDepth.gain.value = 260;
    sweep.connect(sweepDepth);
    sweepDepth.connect(noiseFilter.frequency);
    sweep.start();
    this.lfos.push(sweep);

    noise.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(master);
    noise.start();
    this.noiseSource = noise;

    this.started = true;
    master.gain.setTargetAtTime(this.volume * 0.3, ctx.currentTime, 1.4);

    this.scheduleBell();
  }

  private scheduleBell(): void {
    if (!this.started) return;
    const ctx = this.ctx;
    const master = this.master;
    if (!ctx || !master) return;

    const delayMs = 7000 + Math.random() * 9000;
    this.bellTimer = setTimeout(() => {
      if (!this.started) return;
      const note = BELL_NOTES[Math.floor(Math.random() * BELL_NOTES.length)];
      const now = ctx.currentTime;

      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.value = note;

      const partial = ctx.createOscillator();
      partial.type = "sine";
      partial.frequency.value = note * 2.004;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.055, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 5.5);

      const partialGain = ctx.createGain();
      partialGain.gain.value = 0.28;

      osc.connect(gain);
      partial.connect(partialGain);
      partialGain.connect(gain);
      gain.connect(master);

      osc.start(now);
      partial.start(now);
      osc.stop(now + 6);
      partial.stop(now + 6);

      this.scheduleBell();
    }, delayMs);
  }

  stop(): void {
    this.started = false;
    if (this.bellTimer) {
      clearTimeout(this.bellTimer);
      this.bellTimer = null;
    }
    const ctx = this.ctx;
    const master = this.master;

    if (ctx && master) {
      master.gain.setTargetAtTime(0, ctx.currentTime, 0.3);
    }

    this.lfos.forEach((lfo) => {
      try {
        lfo.stop(ctx ? ctx.currentTime + 0.8 : 0);
      } catch {
        /* already stopped */
      }
    });
    this.lfos = [];

    try {
      this.noiseSource?.stop(ctx ? ctx.currentTime + 0.8 : 0);
    } catch {
      /* already stopped */
    }
    this.noiseSource = null;

    const closing = ctx;
    setTimeout(() => {
      void closing?.close().catch(() => undefined);
    }, 900);

    this.ctx = null;
    this.master = null;
  }

  dispose(): void {
    this.stop();
  }
}

let instance: SpaceAmbience | null = null;

export function getAmbience(): SpaceAmbience {
  if (!instance) instance = new SpaceAmbience();
  return instance;
}
