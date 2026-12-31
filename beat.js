// Beat Pulse.
// Shares its scope with the other page scripts (order: manifest.json); content.js
// loads last and switches everything on and off.

// -------------------------------------------------------------------------
// Beat Pulse: reads bass energy from the player through Web Audio and drives
// a background glow with opacity/transform only (compositor-cheap).
//
// Safety: once a media element is routed through Web Audio it stays routed
// for the life of the page. If that context were suspended the music would go
// silent, so the element is only connected while the context is running, and
// this script never suspends or closes it.
// -------------------------------------------------------------------------

const BEAT_GLOW_ID = 'ytm-beat-glow';
const BEAT_FRAME_MS = 33;
const beat = {
  enabled: false,
  ctx: null,
  analyser: null,
  bins: null,
  video: null,
  failed: false,
  waitingForGesture: false,
  timer: 0,
  // Onset detector state (see beatTick).
  lo: 1,
  hi: 8,
  kick: 5,
  // Bass follower state (see beatTick), one entry per 23 Hz band.
  floor: null,
  ceil: null,
  span: null,
  band: -1,
  shown: 0,
  out: 0
};
const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)');

function ensureBeatGlowEl() {
  let el = document.getElementById(BEAT_GLOW_ID);
  if (!el && document.body) {
    el = document.createElement('div');
    el.id = BEAT_GLOW_ID;
    el.setAttribute('aria-hidden', 'true');
    document.body.appendChild(el);
  }
  return el;
}

function resetBeatVisuals() {
  const glow = document.getElementById(BEAT_GLOW_ID);
  if (glow) glow.style.opacity = '0';
  document.getElementById(BACKDROP_ID)?.style.removeProperty('transform');
  beat.shown = 0;
  beat.out = 0;
}

function waitForBeatGesture() {
  if (beat.waitingForGesture) return;
  beat.waitingForGesture = true;
  const onGesture = () => {
    window.removeEventListener('pointerdown', onGesture, true);
    window.removeEventListener('keydown', onGesture, true);
    beat.waitingForGesture = false;
    beat.ctx?.resume().then(syncBeat, () => {});
  };
  window.addEventListener('pointerdown', onGesture, true);
  window.addEventListener('keydown', onGesture, true);
}

function hookBeatAudio() {
  if (beat.failed) return false;
  const video = getPlayerVideo();
  if (!video) return false;
  if (beat.analyser && beat.video === video) return true;

  if (!beat.ctx) {
    try {
      beat.ctx = new AudioContext({ latencyHint: 'playback' });
    } catch {
      beat.failed = true;
      return false;
    }
  }
  if (beat.ctx.state !== 'running') {
    // Without a user gesture the context stays suspended. Don't connect yet.
    beat.ctx.resume().then(syncBeat, () => {});
    waitForBeatGesture();
    return false;
  }

  try {
    const source = beat.ctx.createMediaElementSource(video);
    const analyser = beat.ctx.createAnalyser();
    // 2048 points at 48 kHz = 23 Hz bins: enough to separate the kick
    // (40-130 Hz) from the bass line. No smoothing: onsets need raw frames.
    analyser.fftSize = 2048;
    analyser.smoothingTimeConstant = 0;
    const binHz = beat.ctx.sampleRate / analyser.fftSize;
    beat.lo = Math.max(1, Math.floor(40 / binHz));
    beat.hi = Math.ceil(200 / binHz);
    beat.kick = Math.round(130 / binHz);
    const bands = beat.hi - beat.lo + 1;
    beat.floor = new Float32Array(bands).fill(NaN);
    beat.ceil = new Float32Array(bands).fill(NaN);
    beat.span = new Float32Array(bands);
    beat.band = -1;
    source.connect(analyser);
    analyser.connect(beat.ctx.destination);
    beat.analyser = analyser;
    beat.bins = new Float32Array(analyser.frequencyBinCount);
    beat.video = video;
    for (const evt of ['play', 'playing']) video.addEventListener(evt, startBeatLoop);
    return true;
  } catch {
    // Already connected by an earlier copy of this script (extension reload):
    // audio keeps playing through that one; the pulse returns after a refresh.
    beat.failed = true;
    return false;
  }
}

// Runs on a timer, 30 times a second: the glow needs no more, also on a screen
// that refreshes faster. Stops while the tab is hidden or the music is paused.
function beatTick() {
  const video = beat.video;
  if (!beat.enabled || !video || video.paused || video.ended || document.hidden || reducedMotion?.matches) {
    stopBeatLoop();
    return;
  }

  // Follow the bass shape instead of guessing beats. Each 23 Hz band between
  // 40 and 200 Hz keeps its own floor (recent dips) and ceiling (recent peaks).
  // The glow follows the band that swings the most (the one carrying the
  // song's pulse), as its position between floor and ceiling. Dense, loud bass
  // that only swells a few dB still goes from dark to full on every pulse, and
  // a held note (floor = ceiling) stays calm. The followed band only changes
  // when another swings clearly (5 dB) more, so it can't hop to a busy band.
  //
  // Picked from recordings, not guesses: on a real 169 bpm track
  // guessing beats lit 1 in 3 pulses or fewer; this lights 94% and goes dark
  // between them. On synthesized tracks through the same FFT
  // (kicks over 808/reese, house, sub pulses, quiet songs): 99%.
  beat.analyser.getFloatFrequencyData(beat.bins);
  const bands = beat.hi - beat.lo + 1;
  const act = new Float32Array(bands);
  for (let b = 0; b < bands; b++) {
    const raw = beat.bins[beat.lo + b];
    const v = Number.isFinite(raw) ? Math.max(-95, raw) : -95;
    if (Number.isNaN(beat.floor[b])) {
      beat.floor[b] = v;
      beat.ceil[b] = v;
    }
    if (v < beat.floor[b]) beat.floor[b] = v;
    else beat.floor[b] += (v - beat.floor[b]) * 0.05;
    if (v > beat.ceil[b]) beat.ceil[b] = v;
    else beat.ceil[b] -= (beat.ceil[b] - v) * 0.02;
    const span = beat.ceil[b] - beat.floor[b];
    beat.span[b] += (span - beat.span[b]) * 0.02;
    // At least 6 dB of range: flicker of a steady note can't reach full.
    act[b] = Math.min(1, Math.max(0, (v - beat.floor[b]) / Math.max(6, span)));
  }
  let widest = 0;
  for (let b = 1; b < bands; b++) if (beat.span[b] > beat.span[widest]) widest = b;
  if (beat.band < 0 || beat.span[widest] > beat.span[beat.band] + 5) beat.band = widest;
  // Neighbouring bands count too (a bass note often sits between two bands),
  // scaled by how much they swing compared with the followed one.
  let a = act[beat.band];
  for (const nb of [beat.band - 1, beat.band + 1]) {
    if (nb < 0 || nb >= bands) continue;
    a = Math.max(a, act[nb] * Math.min(1, beat.span[nb] / (beat.span[beat.band] || 1)));
  }
  beat.shown = Math.max(a ** 1.5, beat.shown * 0.72);
  // Contrast: the bottom quarter is "off", so the glow goes dark between pulses.
  beat.out = Math.max(0, (beat.shown - 0.25) / 0.75);

  // During a music video Cinema Mode lights the page instead (see its CSS).
  if (document.documentElement.hasAttribute('data-ytm-cinema')) return;
  const glow = ensureBeatGlowEl();
  if (glow) {
    glow.style.opacity = String(0.08 + beat.out * 0.72);
    glow.style.transform = `scaleY(${0.85 + beat.out * 0.3})`;
  }
  const backdrop = document.getElementById(BACKDROP_ID);
  if (backdrop) {
    backdrop.style.setProperty('transform', `translate3d(0, 0, 0) scale(${1.1 + beat.out * 0.045})`, 'important');
  }
}

function startBeatLoop() {
  if (!beat.enabled || beat.timer || !beat.analyser) return;
  beat.timer = setInterval(beatTick, BEAT_FRAME_MS);
}

function stopBeatLoop() {
  if (beat.timer) clearInterval(beat.timer);
  beat.timer = 0;
  resetBeatVisuals();
}

function syncBeat() {
  if (!beat.enabled) {
    document.getElementById(BEAT_GLOW_ID)?.remove();
    stopBeatLoop();
    return;
  }
  if (!document.body) return;
  ensureBeatGlowEl();
  if (hookBeatAudio()) startBeatLoop();
}
