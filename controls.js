// Controls for YouTube Music: scroll-to-change-volume and the floating
// mini player. Loaded before content.js and shares its globals
// (getPlayerVideo, lyrics, liveConfig...), which are only used once running.

// =========================================================================
// YT Music's own player controls. Found by class, never by label: labels are
// translated. New <ytmusic-miniplayer> first, then the legacy player bar.
// =========================================================================

const PLAYER_BAR_SELECTOR = 'ytmusic-miniplayer, ytmusic-player-bar';
const PLAYER_CONTROLS = {
  previous: '.ytmusicPlayerControlsPreviousButton button, .previous-button',
  playPause: '.ytmusicPlayerControlsPlayPauseButton button, #play-pause-button',
  next: '.ytmusicPlayerControlsNextButton button, .next-button',
  like: 'like-button-view-model button, #button-shape-like button',
  volume: '.ytMusicMiniPlayerVolumeWrapper input[type="range"]',
  mute: '.ytMusicMiniPlayerMuteButton button, .volume'
};

function playerControl(name) {
  const { miniplayer, playerBar } = refreshPlayerHosts();
  for (const host of [miniplayer, playerBar]) {
    const el = isLive(host) && host.querySelector(PLAYER_CONTROLS[name]);
    if (el) return el;
  }
  return null;
}

// Short message pill, above the player bar or at the top of the mini player.
const TOAST_ID = 'ytm-themes-toast';

function showToast(text, doc = document) {
  if (!doc.body) return;
  let toast = doc.getElementById(TOAST_ID);
  if (!toast) {
    toast = doc.createElement('div');
    toast.id = TOAST_ID;
    toast.setAttribute('role', 'status');
    Object.assign(toast.style, {
      position: 'fixed',
      left: '50%',
      // Above the player bar; at the top of the mini player, off its buttons.
      [doc === document ? 'bottom' : 'top']: doc === document ? '104px' : '8px',
      transform: 'translateX(-50%)',
      zIndex: '2147483647',
      padding: '8px 14px',
      borderRadius: '999px',
      background: 'rgba(20, 20, 24, 0.94)',
      color: '#fff',
      font: '500 13px/1.3 Roboto, Arial, sans-serif',
      fontVariantNumeric: 'tabular-nums',
      whiteSpace: 'nowrap',
      boxShadow: '0 4px 14px rgba(0, 0, 0, 0.3)',
      pointerEvents: 'none',
      transition: 'opacity 160ms ease'
    });
    doc.body.appendChild(toast);
  }
  toast.textContent = text;
  toast.style.opacity = '1';
  clearTimeout(toast.hideTimer);
  toast.hideTimer = setTimeout(() => {
    toast.style.opacity = '0';
  }, 1100);
}

// =========================================================================
// Scroll to change volume: the wheel over the player bar (or anywhere on the
// mini player) turns the volume up or down.
// =========================================================================

const volumeWheel = { enabled: false, target: 0, heard: -1, rest: 0 };

function setPlayerVolume(percent) {
  const video = getPlayerVideo();
  if (!video) return;
  if (video.muted && percent > 0) {
    playerControl('mute')?.click();
    if (video.muted) video.muted = false;
  }
  // YT Music's own slider: it moves along, and YT Music remembers the volume.
  const slider = playerControl('volume');
  if (slider) {
    slider.value = String(percent);
    slider.dispatchEvent(new Event('input', { bubbles: true }));
    slider.dispatchEvent(new Event('change', { bubbles: true }));
  } else {
    // Legacy player bar: page.js passes it to YouTube's player.
    document.dispatchEvent(new CustomEvent('ytm-themes-volume', { detail: percent }));
    if (Math.abs(video.volume - percent / 100) > 0.01) video.volume = percent / 100;
  }
}

function changeVolumeByWheel(event, doc) {
  if (!volumeWheel.enabled || event.ctrlKey || event.metaKey) return;
  const video = getPlayerVideo();
  if (!video || !event.deltaY) return;
  event.preventDefault();
  event.stopImmediatePropagation();

  // One mouse notch is ~100px or 3 lines; trackpads send many small steps.
  const notches = event.deltaMode === 1 ? event.deltaY / 3 : event.deltaMode === 2 ? event.deltaY : event.deltaY / 100;
  volumeWheel.rest -= Math.max(-3, Math.min(3, notches));

  // YT Music can play a song quieter than the volume asked for (loudness), so
  // carry on from our own number unless something else changed the volume.
  const heard = video.volume;
  if (video.muted && volumeWheel.rest <= 0) {
    volumeWheel.rest = 0; // already silent; scrolling up unmutes at the old volume
    return;
  }
  const base = heard === volumeWheel.heard ? volumeWheel.target : Math.round(heard * 100);
  const step = base < 10 || (base === 10 && volumeWheel.rest < 0) ? 2 : 5;
  const change = Math.trunc(volumeWheel.rest * step);
  if (change) {
    volumeWheel.rest = 0;
    volumeWheel.target = Math.max(0, Math.min(100, base + change));
    setPlayerVolume(volumeWheel.target);
    volumeWheel.heard = video.volume;
    showToast(`Volume ${volumeWheel.target}%`, doc);
  }
}

function onPlayerBarWheel(event) {
  if (event.target instanceof Element && event.target.closest(PLAYER_BAR_SELECTOR)) changeVolumeByWheel(event, document);
}

function syncVolumeWheel(on) {
  if (on === volumeWheel.enabled) return;
  volumeWheel.enabled = on;
  // Capture: runs before Smooth Wheel Scrolling, which skips handled events.
  if (on) window.addEventListener('wheel', onPlayerBarWheel, { capture: true, passive: false });
  else window.removeEventListener('wheel', onPlayerBarWheel, { capture: true });
}

// =========================================================================
// Mini player: a small always-on-top window (Document Picture-in-Picture)
// with the cover, title, current synced lyric line, progress and controls.
// It only mirrors the tab: the music keeps playing there, and every button
// presses YT Music's own.
// =========================================================================

const MINI_CSS = `
:root { --accent: #fff; --ink: #fff; --veil: rgba(10, 12, 18, 0.62); color-scheme: dark; }
* { box-sizing: border-box; margin: 0; }
html, body { height: 100%; }
body {
  overflow: hidden;
  background: #0a0c12;
  color: var(--ink);
  font: 400 13px/1.35 var(--font, Roboto, "Segoe UI", Arial, sans-serif);
  user-select: none;
}
.bg { position: fixed; inset: -40px; background: center / cover no-repeat; filter: blur(28px) saturate(150%); }
.veil { position: fixed; inset: 0; background: var(--veil); }
.mini { position: relative; height: 100%; display: flex; align-items: center; gap: 14px; padding: 12px 14px; }
.cover {
  flex: 0 0 auto;
  height: min(100%, 42vw);
  aspect-ratio: 1;
  border-radius: 12px;
  object-fit: cover;
  background: rgba(127, 127, 127, 0.2);
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.35);
}
.cover:not([src]) { visibility: hidden; }
.side { flex: 1 1 0; min-width: 0; display: flex; flex-direction: column; justify-content: center; gap: 6px; }
.title, .artist { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.title { font-size: 15px; font-weight: 700; }
.artist { opacity: 0.75; font-size: 12px; }
.lyric {
  min-height: 2.6em;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
  font-weight: 600;
  line-height: 1.3;
}
.lyric[hidden] { display: none; }
.time { display: flex; align-items: center; gap: 8px; font-size: 11px; font-variant-numeric: tabular-nums; }
.time span { opacity: 0.75; }
input[type="range"] {
  -webkit-appearance: none;
  appearance: none;
  flex: 1 1 0;
  min-width: 0;
  height: 16px;
  background: transparent;
  cursor: pointer;
}
input[type="range"]::-webkit-slider-runnable-track {
  height: 4px;
  border-radius: 2px;
  background: linear-gradient(to right, var(--accent) var(--done, 0%), color-mix(in srgb, var(--ink) 25%, transparent) var(--done, 0%));
}
input[type="range"]::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: 12px;
  height: 12px;
  margin-top: -4px;
  border-radius: 50%;
  background: var(--ink);
}
.controls { display: flex; align-items: center; justify-content: center; gap: 6px; }
button {
  all: unset;
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  cursor: pointer;
  transition: background-color 120ms ease;
}
button:hover { background: color-mix(in srgb, var(--ink) 14%, transparent); }
button:focus-visible, input:focus-visible { outline: 2px solid var(--accent); outline-offset: 1px; }
button svg { width: 22px; height: 22px; fill: currentColor; pointer-events: none; }
.play { width: 40px; height: 40px; background: color-mix(in srgb, var(--ink) 16%, transparent); }
.play:hover { background: color-mix(in srgb, var(--ink) 26%, transparent); }
.like[aria-pressed="true"] { color: var(--accent); }
/* Too short for everything: the title and controls stay. */
@media (max-height: 150px) { .lyric { display: none; } }
@media (max-height: 115px) { .time { display: none; } }
/* Dragged taller: big cover on top. */
@media (min-height: 300px) and (max-aspect-ratio: 5/4) {
  .mini { flex-direction: column; justify-content: center; }
  .side { flex: 0 0 auto; width: 100%; text-align: center; }
  .cover { flex: 0 1 auto; height: auto; min-height: 0; max-width: 100%; max-height: calc(100vh - 210px); width: calc(100vh - 210px); }
  .lyric { font-size: 15px; }
}
`;

const MINI_ICONS = {
  previous: 'M6 6h2v12H6zM20 6v12l-10-6z',
  play: 'M8 5v14l11-7z',
  pause: 'M6 5h4v14H6zM14 5h4v14h-4z',
  next: 'M16 6h2v12h-2zM4 6v12l10-6z',
  like: 'M2 10h4v11H2zM22 11.2c0-1.1-.9-2-2-2h-6l.9-4.4v-.3c0-.4-.2-.8-.4-1.1L13.4 2.4 7.6 8.4C7.2 8.8 7 9.3 7 9.8V19c0 1.1.9 2 2 2h8.2c.8 0 1.5-.5 1.800-1.200l2.900-6.700c.1-.2.1-.5.1-.7z'
};
const MINI_VIDEO_EVENTS = ['timeupdate', 'play', 'pause', 'ended', 'seeked', 'durationchange', 'emptied'];
// Title and length don't change at the same instant between songs; wait until
// they have settled before looking up lyrics.
const MINI_LYRICS_SETTLE_MS = 1200;

const mini = { win: null, opening: false, els: null, video: null, art: '', dragging: false, songKey: '', songAt: 0, lyricTimer: 0 };

function miniPlayerSupported() {
  return 'documentPictureInPicture' in window;
}

async function toggleMiniPlayer() {
  if (mini.win) {
    mini.win.close();
    return;
  }
  if (mini.opening) return;
  if (!miniPlayerSupported()) {
    showToast('This browser has no mini player window');
    return;
  }
  mini.opening = true;
  try {
    const win = await window.documentPictureInPicture.requestWindow({ width: 400, height: 190 });
    buildMiniPlayer(win);
  } catch {
    showToast('Click the page once, then try the mini player again');
  } finally {
    mini.opening = false;
  }
}

function miniIcon(doc, path) {
  const svg = doc.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  const shape = doc.createElementNS('http://www.w3.org/2000/svg', 'path');
  shape.setAttribute('d', path);
  svg.appendChild(shape);
  return svg;
}

function buildMiniPlayer(win) {
  const doc = win.document;
  const make = (tag, className) => {
    const el = doc.createElement(tag);
    if (className) el.className = className;
    return el;
  };
  const button = (name, label, icon) => {
    const el = make('button', name);
    el.type = 'button';
    el.title = label;
    el.setAttribute('aria-label', label);
    el.appendChild(miniIcon(doc, MINI_ICONS[icon]));
    return el;
  };

  doc.title = 'YouTube Music';
  const style = make('style');
  style.textContent = MINI_CSS;
  doc.head.appendChild(style);

  const els = {
    root: doc.documentElement,
    bg: make('div', 'bg'),
    cover: make('img', 'cover'),
    title: make('div', 'title'),
    artist: make('div', 'artist'),
    lyric: make('div', 'lyric'),
    seek: make('input'),
    now: make('span'),
    total: make('span'),
    like: button('like', 'Like', 'like'),
    previous: button('previous', 'Previous', 'previous'),
    play: button('play', 'Play', 'play'),
    next: button('next', 'Next', 'next')
  };
  els.cover.alt = '';
  els.lyric.hidden = true;
  Object.assign(els.seek, { type: 'range', min: '0', max: '1', step: 'any', value: '0' });
  els.seek.setAttribute('aria-label', 'Seek');

  const time = make('div', 'time');
  time.append(els.now, els.seek, els.total);
  const controls = make('div', 'controls');
  controls.append(els.previous, els.play, els.next, els.like);
  const side = make('div', 'side');
  side.append(els.title, els.artist, els.lyric, time, controls);
  const main = make('div', 'mini');
  main.append(els.cover, side);
  doc.body.append(els.bg, make('div', 'veil'), main);

  for (const name of ['previous', 'next', 'like']) {
    els[name].addEventListener('click', () => {
      playerControl(name)?.click();
      setTimeout(refreshMiniPlayer, 150);
    });
  }
  els.play.addEventListener('click', togglePlayback);
  els.seek.addEventListener('input', () => {
    mini.dragging = true;
    paintMiniProgress(Number(els.seek.value));
  });
  els.seek.addEventListener('change', () => {
    mini.dragging = false;
    const video = getPlayerVideo();
    if (video) video.currentTime = Number(els.seek.value);
  });
  win.addEventListener('wheel', (event) => changeVolumeByWheel(event, doc), { passive: false });
  win.addEventListener('keydown', (event) => {
    if (event.key !== ' ' || event.target?.localName === 'button') return;
    event.preventDefault();
    togglePlayback();
  });
  win.addEventListener('pagehide', closeMiniPlayer);

  Object.assign(mini, { win, els, art: '', dragging: false, songKey: '', songAt: 0, lyricTimer: 0 });
  // The tab's own timers slow down once it is hidden, so use this window's.
  win.setInterval(refreshMiniPlayer, 1000);
  document.getElementById(MINI_BUTTON_ID)?.setAttribute('aria-pressed', 'true');
  refreshMiniPlayer();
}

function closeMiniPlayer() {
  bindMiniVideo(null);
  mini.win = null;
  mini.els = null;
  document.getElementById(MINI_BUTTON_ID)?.setAttribute('aria-pressed', 'false');
}

function togglePlayback() {
  const control = playerControl('playPause');
  const video = getPlayerVideo();
  if (control) control.click();
  else if (video?.paused) video.play().catch(() => {});
  else video?.pause();
}

function bindMiniVideo(video) {
  if (video === mini.video) return;
  for (const type of MINI_VIDEO_EVENTS) {
    mini.video?.removeEventListener(type, refreshMiniPlayer);
    video?.addEventListener(type, refreshMiniPlayer);
  }
  mini.video = video;
}

function clockText(seconds) {
  const s = Math.max(0, Math.floor(seconds || 0));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  return `${h ? `${h}:${String(m).padStart(2, '0')}` : m}:${String(s % 60).padStart(2, '0')}`;
}

function paintMiniProgress(seconds) {
  const { seek, now } = mini.els;
  const max = Number(seek.max) || 1;
  seek.style.setProperty('--done', `${Math.min(100, (seconds / max) * 100)}%`);
  now.textContent = clockText(seconds);
}

function setText(el, text) {
  if (el.textContent !== text) el.textContent = text;
}

function refreshMiniPlayer() {
  if (!mini.win) return;
  const { els } = mini;
  const video = getPlayerVideo();
  bindMiniVideo(video);

  const info = currentSongInfo();
  setText(els.title, info?.title || 'Nothing playing');
  setText(els.artist, info?.artist || '');

  const art = getCurrentArtUrl();
  if (art && art !== mini.art) {
    mini.art = art;
    els.cover.src = art;
    els.bg.style.backgroundImage = `url(${JSON.stringify(art)})`;
  }

  // Theme colors, read from the page so live album colors come along.
  const page = getComputedStyle(document.documentElement);
  const accent = page.getPropertyValue('--ytm-accent').trim() || '#ffffff';
  const light = liveConfig.isLight;
  els.root.style.setProperty('--accent', accent);
  els.root.style.setProperty('--font', page.getPropertyValue('--ytm-text-font').trim());
  els.root.style.setProperty('--ink', light ? '#0f172a' : '#ffffff');
  els.root.style.setProperty('--veil', light ? 'rgba(255, 255, 255, 0.76)' : 'rgba(10, 12, 18, 0.62)');

  const playing = Boolean(video && !video.paused && !video.ended);
  if (els.play.dataset.playing !== String(playing)) {
    els.play.dataset.playing = String(playing);
    els.play.title = playing ? 'Pause' : 'Play';
    els.play.setAttribute('aria-label', els.play.title);
    els.play.replaceChildren(miniIcon(els.play.ownerDocument, playing ? MINI_ICONS.pause : MINI_ICONS.play));
  }
  els.like.setAttribute('aria-pressed', String(playerControl('like')?.getAttribute('aria-pressed') === 'true'));

  const duration = video && Number.isFinite(video.duration) ? video.duration : 0;
  setText(els.total, clockText(duration));
  if (!mini.dragging) {
    els.seek.max = String(duration || 1);
    els.seek.value = String(video?.currentTime || 0);
    paintMiniProgress(video?.currentTime || 0);
  }

  stepMiniLyric();
}

// Timed lines for the playing song, or null. Shares the Lyrics tab's cache,
// and only runs with the Synced Lyrics extra on.
function miniLyricLines() {
  const song = lyrics.enabled ? lyricsSong() : null;
  if (!song) return null;
  if (song.key !== mini.songKey) {
    mini.songKey = song.key;
    mini.songAt = Date.now();
  }
  if (!lyrics.cache.has(song.key)) {
    if (Date.now() - mini.songAt >= MINI_LYRICS_SETTLE_MS) loadLyrics(song);
    return null;
  }
  const lines = lyrics.cache.get(song.key)?.lines;
  return lines?.length ? lines : null;
}

// Sleeps until the next line is due while a song with timed lyrics plays;
// otherwise only runs with refreshMiniPlayer.
function stepMiniLyric() {
  if (!mini.win) return;
  mini.win.clearTimeout(mini.lyricTimer);
  const { lyric } = mini.els;
  const video = getPlayerVideo();
  const lines = video && miniLyricLines();
  lyric.hidden = !lines;
  if (!lines) return;
  const index = lyricIndexAt(lines, video.currentTime + LYRICS_LEAD_S);
  setText(lyric, lines[index]?.text || '♪');
  if (!video.paused) mini.lyricTimer = mini.win.setTimeout(stepMiniLyric, msToNextLine(lines, index, video));
}
