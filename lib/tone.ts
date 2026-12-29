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
