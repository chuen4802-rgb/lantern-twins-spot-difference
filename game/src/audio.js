// Synthesized sound for Lantern Twins. No audio files: every effect is a few
// oscillators and a gain envelope, created lazily on the first user gesture
// so the page stays silent (and autoplay-policy clean) until then.

let ctx = null;
let master = null;
let muted = false;

function ensure() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return true;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return false;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
  return true;
}

export function setMuted(value) {
  muted = value;
  if (master) master.gain.value = muted ? 0 : 0.5;
}

export function isMuted() {
  return muted;
}

/** One enveloped tone. type: oscillator type; slideTo bends the pitch. */
function tone(freq, { at = 0, dur = 0.18, type = 'sine', vol = 0.22, slideTo = null } = {}) {
  if (muted || !ensure()) return;
  const t0 = ctx.currentTime + at;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(vol, t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

/** Soft noise puff, for misses and page turns. */
function noise({ at = 0, dur = 0.16, vol = 0.12, freq = 900 } = {}) {
  if (muted || !ensure()) return;
  const t0 = ctx.currentTime + at;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  filter.Q.value = 0.9;
  const gain = ctx.createGain();
  gain.gain.value = vol;
  src.connect(filter).connect(gain).connect(master);
  src.start(t0);
}

const PENTA = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51];

/** Found one: a bright pluck that climbs the pentatonic scale with combo. */
export function sfxFound(combo = 0) {
  const base = PENTA[Math.min(combo, PENTA.length - 1)];
  tone(base, { dur: 0.28, type: 'triangle', vol: 0.26 });
  tone(base * 2, { at: 0.045, dur: 0.22, type: 'sine', vol: 0.14 });
  tone(base * 1.5, { at: 0.09, dur: 0.3, type: 'triangle', vol: 0.16 });
}

/** Misclick: a low, forgiving thud rather than a harsh buzz. */
export function sfxMiss() {
  tone(196, { dur: 0.22, type: 'sine', vol: 0.2, slideTo: 130 });
  noise({ dur: 0.12, vol: 0.07, freq: 420 });
}

/** Hint: a little shimmering arpeggio. */
export function sfxHint() {
  [1567.98, 2093.0, 2637.02].forEach((f, i) => {
    tone(f, { at: i * 0.07, dur: 0.34, type: 'sine', vol: 0.1 });
  });
}

/** UI click. */
export function sfxClick() {
  tone(740, { dur: 0.07, type: 'triangle', vol: 0.12 });
}

/** Last-seconds tick. */
export function sfxTick() {
  tone(1174.66, { dur: 0.06, type: 'square', vol: 0.045 });
}

/** Win: a short lantern-festival fanfare. */
export function sfxWin() {
  const seq = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.51];
  seq.forEach((f, i) => {
    tone(f, { at: i * 0.13, dur: 0.42, type: 'triangle', vol: 0.24 });
    tone(f / 2, { at: i * 0.13, dur: 0.42, type: 'sine', vol: 0.12 });
  });
  noise({ at: 0.55, dur: 0.5, vol: 0.05, freq: 3200 });
}

/** Time out: two descending notes, no drama. */
export function sfxLose() {
  tone(392, { dur: 0.34, type: 'triangle', vol: 0.2 });
  tone(311.13, { at: 0.26, dur: 0.5, type: 'triangle', vol: 0.2 });
}

/** Level start: a soft two-note "lanterns lit". */
export function sfxStart() {
  tone(659.25, { dur: 0.2, type: 'triangle', vol: 0.16 });
  tone(987.77, { at: 0.1, dur: 0.3, type: 'triangle', vol: 0.16 });
}
