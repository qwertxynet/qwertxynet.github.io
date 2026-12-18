import { audio, noise, mtof, tone } from './engine';

// Clicky keyboard interface sounds, all synthesized live: no audio files.
let enabled = false;
let lastHover = 0;
let lastType = 0;

function ready() {
  if (!enabled) return null;
  return audio();
}

// A short filtered noise burst (the "tick" of plastic on plastic).
function burst(ctx, dest, { t, dur, f, q = 1.2, type = 'bandpass', vol = 0.2 }) {
  const src = ctx.createBufferSource();
  src.buffer = noise(ctx);
  const flt = ctx.createBiquadFilter();
  flt.type = type;
  flt.frequency.value = f;
  flt.Q.value = q;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.002);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(flt);
  flt.connect(g);
  g.connect(dest);
  src.start(t, Math.random() * 0.5);
  src.stop(t + dur + 0.02);
}

// One mechanical key stroke: tick + plastic body + low thock. `p` varies the pitch a little.
function clack(ctx, dest, t, vol = 1, p = 1) {
  burst(ctx, dest, { t, dur: 0.018, f: 3600 * p, q: 0.9, vol: 0.32 * vol });
  tone(ctx, dest, { type: 'triangle', f: 950 * p, f2: 620 * p, t, dur: 0.035, vol: 0.09 * vol });
  tone(ctx, dest, { f: 150 * p, f2: 85, t: t + 0.004, dur: 0.06, vol: 0.22 * vol });
}

// A decaying sine "ping" (resonance of the keycap, the case or the spring).
function ping(ctx, dest, { t, f, f2 = f, dur, vol }) {
  const o = ctx.createOscillator();
  o.frequency.setValueAtTime(f, t);
  o.frequency.exponentialRampToValueAtTime(f2, t + dur);
  const g = ctx.createGain();
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g);
  g.connect(dest);
  o.start(t);
  o.stop(t + dur + 0.02);
}

// Logo keys play dry (no reverb), like a keyboard on the desk right in front of you.
function dryBus(a) {
  if (!a.keyBus) {
    a.keyBus = a.ctx.createGain();
    a.keyBus.gain.value = 0.55;
    a.keyBus.connect(a.master);
  }
  return a.keyBus;
}

// Each key gets its own slightly different pitch, like real keycaps; the glass X is harder plastic.
const keyTune = (i, glass) => (glass ? 1.18 : 0.92 + i * 0.025) * (0.97 + Math.random() * 0.06);

export const sfx = {
  setEnabled(v) {
    enabled = !!v;
  },

  // Mechanical switch, downstroke: the click jacket snaps, then the cap bottoms out on the housing.
  keyDown(i = 0, glass = false) {
    const a = ready();
    if (!a) return;
    const { ctx } = a;
    const out = dryBus(a);
    const p = keyTune(i, glass);
    const t = ctx.currentTime;
    // click jacket: a bright, very short snap with a tiny metallic ring
    burst(ctx, out, { t, dur: 0.007, f: 5200 * p, q: 0.7, type: 'highpass', vol: 0.5 });
    ping(ctx, out, { t, f: 5600 * p, dur: 0.012, vol: 0.05 });
    // bottom-out ~14 ms later: plastic-on-plastic thock + keycap and case resonance
    const tb = t + 0.014;
    burst(ctx, out, { t: tb, dur: 0.03, f: 1100 * p, q: 1.4, vol: 0.42 });
    ping(ctx, out, { t: tb, f: 230 * p, f2: 150 * p, dur: 0.07, vol: 0.32 });
    ping(ctx, out, { t: tb, f: 1650 * p, f2: 1500 * p, dur: 0.028, vol: 0.06 });
    burst(ctx, out, { t: tb, dur: 0.05, f: 380 * p, q: 0.9, type: 'lowpass', vol: 0.18 });
  },

  // Upstroke: the spring pushes the cap back up to a softer top-out tick, with a faint spring ping.
  keyUp(i = 0, glass = false) {
    const a = ready();
    if (!a) return;
    const { ctx } = a;
    const out = dryBus(a);
    const p = keyTune(i, glass);
    const t = ctx.currentTime + 0.004;
    burst(ctx, out, { t, dur: 0.006, f: 4200 * p, q: 0.8, type: 'highpass', vol: 0.22 });
    burst(ctx, out, { t: t + 0.006, dur: 0.018, f: 2300 * p, q: 2.5, vol: 0.14 });
    ping(ctx, out, { t: t + 0.006, f: 300 * p, f2: 240 * p, dur: 0.04, vol: 0.08 });
    ping(ctx, out, { t: t + 0.004, f: 3900 * p, dur: 0.09, vol: 0.006 });
  },

  click() {
    const a = ready();
    if (!a) return;
    clack(a.ctx, a.sfxBus, a.ctx.currentTime, 1, 0.95 + Math.random() * 0.1);
  },

  // One key per typed character (throttled so fast typing doesn't pile up).
  type() {
    const now = performance.now();
    if (now - lastType < 30) return;
    lastType = now;
    const a = ready();
    if (!a) return;
    clack(a.ctx, a.sfxBus, a.ctx.currentTime, 0.55, 0.85 + Math.random() * 0.3);
  },

  hover() {
    const now = performance.now();
    if (now - lastHover < 80) return;
    lastHover = now;
    const a = ready();
    if (!a) return;
    burst(a.ctx, a.sfxBus, { t: a.ctx.currentTime, dur: 0.01, f: 6500, type: 'highpass', vol: 0.05 });
  },

  // A plastic latch sliding open.
  open() {
    const a = ready();
    if (!a) return;
    const { ctx, sfxBus } = a;
    const t = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = noise(ctx);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.value = 2;
    bp.frequency.setValueAtTime(700, t);
    bp.frequency.exponentialRampToValueAtTime(2600, t + 0.12);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.09, t + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
    src.connect(bp);
    bp.connect(g);
    g.connect(sfxBus);
    src.start(t, Math.random() * 0.5);
    src.stop(t + 0.16);
    clack(ctx, sfxBus, t + 0.13, 0.8, 1.1);
  },

  close() {
    const a = ready();
    if (!a) return;
    clack(a.ctx, a.sfxBus, a.ctx.currentTime, 0.9, 0.8);
  },

  // The window won't close: two dull clacks and a low beep.
  nope() {
    const a = ready();
    if (!a) return;
    const t = a.ctx.currentTime;
    clack(a.ctx, a.sfxBus, t, 0.8, 0.7);
    clack(a.ctx, a.sfxBus, t + 0.09, 0.8, 0.7);
    tone(a.ctx, a.sfxBus, { type: 'square', f: 196, t: t + 0.12, dur: 0.16, vol: 0.05 });
  },

  // CRT power-on: a thunk, mains hum and flyback whine, then a warm two-note chime.
  startup() {
    const a = ready();
    if (!a) return;
    const { ctx, sfxBus } = a;
    const t = ctx.currentTime + 0.03;
    tone(ctx, sfxBus, { f: 90, f2: 40, t, dur: 0.25, vol: 0.3 });
    burst(ctx, sfxBus, { t, dur: 0.05, f: 1800, q: 0.6, vol: 0.12 });

    const hum = ctx.createOscillator();
    hum.type = 'sawtooth';
    hum.frequency.value = 60;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 260;
    const hg = ctx.createGain();
    hg.gain.setValueAtTime(0.0001, t);
    hg.gain.exponentialRampToValueAtTime(0.05, t + 0.2);
    hg.gain.exponentialRampToValueAtTime(0.0001, t + 1.6);
    hum.connect(lp);
    lp.connect(hg);
    hg.connect(sfxBus);
    hum.start(t);
    hum.stop(t + 1.7);
    tone(ctx, sfxBus, { f: 15700, t: t + 0.05, dur: 1.2, vol: 0.006, attack: 0.1 });

    [[76, 0.55], [83, 0.72]].forEach(([m, d]) => {
      tone(ctx, sfxBus, { f: mtof(m), t: t + d, dur: 1.6, vol: 0.1, attack: 0.01 });
      tone(ctx, sfxBus, { type: 'triangle', f: mtof(m - 12), t: t + d, dur: 1.2, vol: 0.05, attack: 0.01 });
    });
  },
};
