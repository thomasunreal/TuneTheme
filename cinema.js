// =========================================================================
// Cinema Mode.
// While a music video plays, its picture is sampled onto a 24x24 canvas ten
// times a second.
// Glow: works like Philips Ambilight. A ring of virtual LEDs sits along the
// player's edge, each with the color of the picture next to it, and lights the
// page behind: brightest at the edge, dimmer and more mixed further out, round at
// the corners. How much of each LED reaches each pixel never changes, so that is
// worked out once (glowWall) and a redraw only adds up colors.
// Loaded before content.js and uses its helpers at run time.
// =========================================================================

const CINEMA_ID = 'ytm-cinema';
const CINEMA_SIZE = 24;
const CINEMA_TICK_MS = 100;
// Glow: LEDs along the top and bottom, and along each side.
const GLOW_LEDS_X = 16;
const GLOW_LEDS_Y = 9;
const GLOW_DEPTH = 6; // sample pixels an LED looks into the picture; sees past black bars
const GLOW_WIDTH = 4; // and along the edge
const GLOW_W = 96; // canvas size
const GLOW_H = 64;
const GLOW_ASPECT = 16 / 9; // of the player
// Distances below are in player heights.
const GLOW_REACH = 0.36; // bigger: the light carries further
const GLOW_MIXING = 0.16; // bigger: neighboring colors blend sooner; keep above the LED spacing (0.11)
const GLOW_EASE_MS = 220; // a scene change is 90% there after about half a second
const GLOW_STEPS_MS = [33, 66]; // extra redraws between samples, so the fast fade stays smooth
const GLOW_SATURATION = 1.5; // averaging washes colors out
const GLOW_SCALE_X = 3; // canvas size, in player sizes
const GLOW_SCALE_Y = 3.6;
const glow = { canvas: null, ctx: null, wall: null, image: null, colors: null, target: null, weights: null, easedAt: 0, drawn: '', rect: '' };
const cinema = { on: false, timer: 0, ctx: null, reading: false };

// The playing video, or null for songs that only have a cover and for
// copy-protected videos (their picture can't be read).
function cinemaVideo() {
  const video = getPlayerVideo();
  if (!video || video.mediaKeys) return null;
  const mode = document.querySelector('ytmusic-player#player')?.getAttribute('playback-mode');
  return mode === 'ATV_PREFERRED' ? null : video;
}

function smallCanvas(width, height, options) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return { canvas, ctx: canvas.getContext('2d', options) };
}

// Every LED: its place on the player's edge (0 to 1) and its corner in the sample.
const GLOW_LEDS = (() => {
  const leds = [];
  const add = (u, v, wide, high) => {
    const at = (share, size) => Math.round(Math.max(0, Math.min(CINEMA_SIZE - size, share * CINEMA_SIZE - size / 2)));
    leds.push({ u, v, x: at(u, wide), y: at(v, high), wide, high });
  };
  for (let i = 0; i < GLOW_LEDS_X; i++) for (const v of [0, 1]) add((i + 0.5) / GLOW_LEDS_X, v, GLOW_WIDTH, GLOW_DEPTH);
  for (let i = 0; i < GLOW_LEDS_Y; i++) for (const u of [0, 1]) add(u, (i + 0.5) / GLOW_LEDS_Y, GLOW_DEPTH, GLOW_WIDTH);
  return leds;
})();

// Per lit canvas pixel: its brightness and each LED's share of its color.
function glowWall() {
  const smooth = (v) => { const n = Math.max(0, Math.min(1, v)); return n * n * (3 - 2 * n); };
  const pixels = [];
  let brightest = 0;
  for (let i = 0; i < GLOW_W * GLOW_H; i++) {
    const cx = ((i % GLOW_W) + 0.5) / GLOW_W;
    const cy = (Math.floor(i / GLOW_W) + 0.5) / GLOW_H;
    const u = (cx - 0.5) * GLOW_SCALE_X + 0.5;
    const v = (cy - 0.5) * GLOW_SCALE_Y + 0.5;
    let light = 0;
    let total = 0;
    const shares = GLOW_LEDS.map((led) => {
      const d = ((u - led.u) * GLOW_ASPECT) ** 2 + (v - led.v) ** 2;
      light += 1 / (d + GLOW_REACH ** 2);
      const share = (d + GLOW_MIXING ** 2) ** -1.5;
      total += share;
      return share;
    });
    brightest = Math.max(brightest, light);
    // Nothing may be left at the canvas edge, or it would show as a line.
    const edge = smooth((1 - Math.hypot((cx - 0.5) * 2, (cy - 0.5) * 2)) / 0.55);
    pixels.push({ i, light, edge, shares: shares.map((s) => s / total) });
  }
  for (const p of pixels) p.alpha = 255 * (p.light / brightest) ** 1.35 * p.edge;
  const lit = pixels.filter((p) => p.alpha >= 0.5);
  return {
    index: Uint16Array.from(lit, (p) => p.i),
    alpha: Float32Array.from(lit, (p) => p.alpha),
    shares: Float32Array.from(lit.flatMap((p) => p.shares))
  };
}

// Adds the LEDs up in squared values: closer to how light mixes, so two colors
// meet in a bright blend instead of a gray one.
function paintWall() {
  const { index, alpha, shares } = glow.wall;
  const { data } = glow.image;
  const count = GLOW_LEDS.length;
  const power = glow.colors.map((v) => Math.max(0, v) ** 2);
  for (let p = 0, s = 0; p < index.length; p++) {
    let r = 0;
    let g = 0;
    let b = 0;
    for (let n = 0; n < count * 3; n += 3, s++) {
      const share = shares[s];
      r += power[n] * share;
      g += power[n + 1] * share;
      b += power[n + 2] * share;
    }
    const at = index[p] * 4;
    data[at] = Math.sqrt(r);
    data[at + 1] = Math.sqrt(g);
    data[at + 2] = Math.sqrt(b);
    data[at + 3] = alpha[p];
  }
  glow.ctx.putImageData(glow.image, 0, 0);
}

// Takes the sample's LED colors as the glow's new target and eases towards it,
// also a few times before the next sample. Only the sample reads the video.
function drawGlow(data) {
  if (!glow.canvas) {
    ({ canvas: glow.canvas, ctx: glow.ctx } = smallCanvas(GLOW_W, GLOW_H));
    glow.canvas.id = CINEMA_ID;
    glow.wall = glowWall();
    glow.image = glow.ctx.createImageData(GLOW_W, GLOW_H);
    glow.canvas.setAttribute('aria-hidden', 'true');
  }
  const pixels = CINEMA_SIZE * CINEMA_SIZE;
  glow.weights ??= new Float32Array(pixels);
  for (let i = 0; i < pixels; i++) {
    const [, s, l] = ytmColor.toHsl([data[i * 4], data[i * 4 + 1], data[i * 4 + 2]]);
    glow.weights[i] = 0.25 + s * Math.max(0, 1 - Math.abs(l - 0.5) * 1.7) * 3;
  }
  glow.target ??= new Float32Array(GLOW_LEDS.length * 3);
  GLOW_LEDS.forEach((led, p) => {
    const sum = [0, 0, 0];
    let total = 0;
    for (let y = led.y; y < led.y + led.high; y++) {
      for (let x = led.x; x < led.x + led.wide; x++) {
        const i = y * CINEMA_SIZE + x;
        for (let n = 0; n < 3; n++) sum[n] += data[i * 4 + n] * glow.weights[i];
        total += glow.weights[i];
      }
    }
    const rgb = sum.map((v) => v / total);
    const gray = rgb[0] * 0.3 + rgb[1] * 0.59 + rgb[2] * 0.11;
    for (let n = 0; n < 3; n++) {
      glow.target[p * 3 + n] = gray + (rgb[n] - gray) * GLOW_SATURATION;
    }
  });
  easeGlow();
  for (const delay of GLOW_STEPS_MS) setTimeout(easeGlow, delay);
}

function easeGlow() {
  if (!glow.target || !glow.canvas) return;
  const now = performance.now();
  const mix = 1 - Math.exp(-Math.min(now - glow.easedAt, 200) / GLOW_EASE_MS);
  glow.easedAt = now;
  if (!glow.colors) glow.colors = glow.target.slice();
  else for (let i = 0; i < glow.colors.length; i++) glow.colors[i] += (glow.target[i] - glow.colors[i]) * mix;
  const key = Array.from(glow.colors, Math.round).join();
  if (key === glow.drawn) return;
  glow.drawn = key;
  paintWall();
}

// Centers the glow on the player, wherever the current layout puts it.
function placeGlow(player, page) {
  const a = player.getBoundingClientRect();
  const b = page.getBoundingClientRect();
  const width = a.width * GLOW_SCALE_X;
  const height = a.height * GLOW_SCALE_Y;
  const rect = [a.left - b.left - (width - a.width) / 2, a.top - b.top - (height - a.height) / 2, width, height].map(Math.round);
  if (rect.join() === glow.rect) return;
  glow.rect = rect.join();
  ['left', 'top', 'width', 'height'].forEach((side, i) => glow.canvas.style.setProperty(side, `${rect[i]}px`, 'important'));
}

function hideCinema() {
  glow.canvas?.removeAttribute('data-on');
  document.documentElement.removeAttribute('data-ytm-cinema');
}

function showCinema(player) {
  const { playerPage } = refreshPlayerHosts();
  if (!isLive(playerPage)) return;
  if (glow.canvas.parentElement !== playerPage) playerPage.prepend(glow.canvas);
  placeGlow(player, playerPage);
  glow.canvas.setAttribute('data-on', '');
  document.documentElement.setAttribute('data-ytm-cinema', '');
}

// The video's picture at sample size. The graphics card shrinks it; drawing the
// video straight onto a readable canvas copied every full frame out first.
async function sampleVideo(video) {
  const small = await createImageBitmap(video, { resizeWidth: CINEMA_SIZE, resizeHeight: CINEMA_SIZE, resizeQuality: 'low' });
  cinema.ctx ??= smallCanvas(CINEMA_SIZE, CINEMA_SIZE, { willReadFrequently: true }).ctx;
  cinema.ctx.drawImage(small, 0, 0);
  small.close();
  return cinema.ctx.getImageData(0, 0, CINEMA_SIZE, CINEMA_SIZE).data;
}

async function cinemaTick() {
  // The extension was updated or removed: this script is cut off, so take the
  // glow away instead of leaving its last picture on the page.
  if (!isExtensionAlive()) {
    syncCinema(false);
    return;
  }
  const video = cinemaVideo();
  const player = document.querySelector('ytmusic-player#player');
  const fullScreen = player?.getAttribute('player-ui-state') === 'FULLSCREEN';
  if (!cinema.on || !video || !player || !isPlayerPageOpen() || fullScreen || document.hidden) {
    hideCinema();
    return;
  }
  if (!video.videoWidth || video.readyState < 2) return; // buffering: hold the last picture

  if (cinema.reading) return;
  try {
    cinema.reading = true;
    const data = await sampleVideo(video);
    // It may have been switched off, or the page closed, in the meantime.
    if (cinema.on && isPlayerPageOpen()) {
      drawGlow(data);
      showCinema(player);
    }
  } catch {
    hideCinema();
  } finally {
    cinema.reading = false;
  }
}

function stopCinema() {
  clearInterval(cinema.timer);
  cinema.timer = 0;
}

// Paused, nothing ticks: without this the page behind stayed dimmed after the
// player page was closed. Opened again, the paused picture's glow is back.
const cinemaPage = {
  layout: null,
  settleTimer: 0,
  observer: new MutationObserver(() => {
    if (cinema.timer) return;
    cinemaTick();
    settleGlow();
  })
};

// The player grows into place for more than half a second after its page opens.
// While a video plays, the loop follows it; paused, this does.
function settleGlow() {
  clearInterval(cinemaPage.settleTimer);
  const end = performance.now() + 2000;
  cinemaPage.settleTimer = setInterval(() => {
    if (cinema.timer || performance.now() > end || !isPlayerPageOpen()) {
      clearInterval(cinemaPage.settleTimer);
      return;
    }
    const player = document.querySelector('ytmusic-player#player');
    const { playerPage } = refreshPlayerHosts();
    if (player && isLive(playerPage) && glow.canvas?.hasAttribute('data-on')) placeGlow(player, playerPage);
  }, CINEMA_TICK_MS);
}

function watchCinemaPage() {
  const layout = cinema.on ? refreshPlayerHosts().layout : null;
  if (layout === cinemaPage.layout) return;
  cinemaPage.observer.disconnect();
  cinemaPage.layout = layout;
  if (layout) cinemaPage.observer.observe(layout, { attributes: true, attributeFilter: ['player-page-open'] });
}

// Paused: the loop stops and the glow holds the last picture.
function syncCinemaLoop() {
  watchCinemaPage();
  const video = getPlayerVideo();
  const run = cinema.on && video && !video.paused && !video.ended;
  if (run && !cinema.timer) {
    cinema.timer = setInterval(cinemaTick, CINEMA_TICK_MS);
    cinemaTick();
  }
  if (!run) stopCinema();
}

for (const type of ['play', 'playing', 'pause', 'ended']) {
  document.addEventListener(
    type,
    (event) => {
      if (event.target?.localName === 'video' && cinema.on) syncCinemaLoop();
    },
    true
  );
}

function syncCinema(on) {
  cinema.on = on;
  if (!on) {
    hideCinema();
    glow.canvas?.remove();
    glow.colors = null;
    glow.target = null;
  }
  syncCinemaLoop();
}
