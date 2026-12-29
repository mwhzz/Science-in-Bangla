import type { Mix } from "./labs/fourier";

/** একটা ঢেউ দেড় সেকেন্ড বাজায়। বাজার মাঝে ঢেউ বদলালে শব্দও সঙ্গে সঙ্গে বদলায় */
export function makeTone(base = 220, long = 1.6) {
  let ctx: AudioContext | null = null, osc: OscillatorNode | null = null, gain: GainNode | null = null;
  const shape = (mix: Mix) => { const top = Math.max(2, ...mix.map((m) => m[0] + 1)), im = new Float32Array(top); for (const [k, b] of mix) im[k] = b; return ctx!.createPeriodicWave(new Float32Array(top), im, { disableNormalization: true }); };
  const stop = () => { try { osc?.stop(); } catch { /* আগেই থেমেছে */ } osc = null; };
  return {
    play(mix: Mix) {
      try {
        ctx ??= new AudioContext(); void ctx.resume(); stop(); const now = ctx.currentTime, one = ctx.createOscillator(); gain = ctx.createGain(); one.frequency.value = base; if (mix.length) one.setPeriodicWave(shape(mix));
        gain.gain.setValueAtTime(0, now); gain.gain.linearRampToValueAtTime(mix.length ? 0.11 : 0, now + 0.05); gain.gain.setValueAtTime(mix.length ? 0.11 : 0, now + long - 0.25); gain.gain.linearRampToValueAtTime(0, now + long);
        one.connect(gain).connect(ctx.destination); one.start(now); one.stop(now + long); one.onended = () => { if (osc === one) osc = null; }; osc = one;
      } catch { /* শব্দ না চললেও ল্যাব চলে */ }
    },
    change(mix: Mix) { if (osc && ctx && mix.length) osc.setPeriodicWave(shape(mix)); },
    end() { stop(); void ctx?.close(); ctx = null; },
  };
}

/** চলতে থাকা একটা সুর, প্রতি মুহূর্তে যার উচ্চতা আর জোর বদলানো যায়। খবর আসা থামলে নিজেই চুপ হয়ে যায় */
export function makeSiren() {
  let ctx: AudioContext | null = null, osc: OscillatorNode | null = null, gain: GainNode | null = null;
  return {
    on() {
      try {
        ctx ??= new AudioContext(); void ctx.resume(); if (osc) return; osc = ctx.createOscillator(); gain = ctx.createGain(); gain.gain.value = 0;
        osc.setPeriodicWave(ctx.createPeriodicWave(new Float32Array(5), new Float32Array([0, 1, 0.35, 0.2, 0.08]))); osc.connect(gain).connect(ctx.destination); osc.start();
      } catch { /* শব্দ না চললেও ল্যাব চলে */ }
    },
    set(f: number, loud: number) { if (!ctx || !osc || !gain) return; const t = ctx.currentTime; if (f > 0) osc.frequency.setTargetAtTime(f, t, 0.012); gain.gain.cancelScheduledValues(t); gain.gain.setTargetAtTime(loud * 0.16, t, 0.03); gain.gain.setTargetAtTime(0, t + 0.2, 0.04); },
    /** সনিক বুম: ছোট ভারী ধাক্কা */
    boom() { if (!ctx || !osc) return; const t = ctx.currentTime; for (const d of [0, 0.13]) { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = "triangle"; o.frequency.setValueAtTime(170, t + d); o.frequency.exponentialRampToValueAtTime(45, t + d + 0.25); g.gain.setValueAtTime(0.0001, t + d); g.gain.exponentialRampToValueAtTime(0.5, t + d + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.42); o.connect(g).connect(ctx.destination); o.start(t + d); o.stop(t + d + 0.45); } },
    off() { try { osc?.stop(); } catch { /* আগেই থেমেছে */ } osc = null; void ctx?.close(); ctx = null; },
  };
}
