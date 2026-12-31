// Timed lyrics on the player page.
// Shares its scope with the other page scripts (order: manifest.json); content.js
// loads last and switches everything on and off.

// ---- Synced Lyrics ----
// YT Music's website only gets plain lyrics (its phone apps get timed ones).
// With this extra on, opening the Lyrics tab on the player page looks the
// song up on LRCLIB (lrclib.net, an open database of timed lyrics) and, if
// it has timed lyrics, shows them instead: large, the current line lit up
// and kept in view, a click on a line jumps there. No timed lyrics found:
// YT Music's own lyrics stay. Only title, artist and length are sent, only
// while the Lyrics tab or the mini player is open, once per song (cached).
const LYRICS_API = 'https://lrclib.net/api/';
// LRCLIB asks every client for its name, version and project page.
const LYRICS_CLIENT = (({ name, version, homepage_url: page }) => `${name} ${version} (${page})`)(chrome.runtime.getManifest());
const LYRICS_CACHE_MAX = 50;
// Light a line slightly before its timestamp, so it is lit as it's sung.
const LYRICS_LEAD_S = 0.15;
// Seconds the LRCLIB recording may differ in length from the one playing.
const LYRICS_DURATION_SLACK = 3;
const LYRICS_PANEL_ID = 'ytm-synced-lyrics';
const LYRICS_STYLE_ID = 'ytm-synced-lyrics-style';
const LYRICS_TAB = 'ytmusic-app-layout[player-page-open] ytmusic-player-page #tab-renderer[page-type="MUSIC_PAGE_TYPE_TRACK_LYRICS"]';
const LYRICS_CSS = `
html[data-ytm-lyrics] ${LYRICS_TAB} > :not(#${LYRICS_PANEL_ID}) { display: none !important; }
#${LYRICS_PANEL_ID} { display: none; }
html[data-ytm-lyrics] ${LYRICS_TAB} > #${LYRICS_PANEL_ID} {
  display: block;
  container-type: inline-size;
  position: relative;
  height: 100%;
  overflow: hidden;
  -webkit-mask-image: linear-gradient(transparent, #000 14%, #000 80%, transparent);
  mask-image: linear-gradient(transparent, #000 14%, #000 80%, transparent);
}
#${LYRICS_PANEL_ID} .ytm-lyrics-list {
  padding: 0 20px 0 8px;
  transition: transform 500ms cubic-bezier(0.2, 0, 0, 1);
  will-change: transform;
}
#${LYRICS_PANEL_ID} .ytm-lyric-line {
  font: 700 24px/1.3 Roboto, "YouTube Sans", Arial, sans-serif;
  font-size: clamp(24px, 5cqi, 36px); /* larger in a wider panel */
  color: var(--ytmusic-text-primary, #fff);
  opacity: var(--ytm-lyric-dim, 0.5);
  display: block;
  box-sizing: border-box;
  width: calc(100% + 16px);
  margin: 0 -8px; /* room for the keyboard outline */
  border: 0;
  background: none;
  text-align: start;
  padding: 9px 8px;
  cursor: pointer;
  transition: opacity 300ms ease;
}
#${LYRICS_PANEL_ID} .ytm-lyric-line:is(:hover, :focus-visible) { opacity: 0.8; }
#${LYRICS_PANEL_ID} .ytm-lyric-line.active { opacity: 1; }
#${LYRICS_PANEL_ID} .ytm-lyric-line:focus-visible {
  outline: 2px solid var(--ytm-accent, #38bdf8);
  outline-offset: -2px;
  border-radius: 8px;
}
#${LYRICS_PANEL_ID} .ytm-lyrics-note {
  font: 400 12px/1.4 Roboto, Arial, sans-serif;
  color: var(--ytmusic-text-secondary, #aaa);
  padding: 24px 8px 0;
}
@media (prefers-reduced-motion: reduce) {
  #${LYRICS_PANEL_ID} .ytm-lyrics-list { transition: none; }
}
`;
const lyrics = {
  enabled: false,
  timer: 0,
  stepTimer: 0,
  key: '', // song shown / being looked up
  loading: '',
  lines: null, // [{ t, text }] for lyrics.key, or null
  index: -1,
  panel: null,
  list: null,
  cache: new Map(), // song key -> { lines } | { instrumental: true } | null
  retryAt: 0, // after a 429 or network error
  failedKey: ''
};

function syncLyrics(on) {
  if (on === lyrics.enabled) return;
  lyrics.enabled = on;
  if (on) {
    if (!document.getElementById(LYRICS_STYLE_ID)) {
      const style = document.createElement('style');
      style.id = LYRICS_STYLE_ID;
      style.textContent = LYRICS_CSS;
      (document.head || document.documentElement).append(style);
    }
    lyrics.timer = setInterval(lyricsTick, 500);
    lyricsTick();
  } else {
    clearInterval(lyrics.timer);
    lyrics.timer = 0;
    clearTimeout(lyrics.stepTimer);
    document.documentElement.removeAttribute('data-ytm-lyrics');
    lyrics.panel?.remove();
    lyrics.panel = null;
    lyrics.key = '';
    lyrics.lines = null;
    document.getElementById(LYRICS_STYLE_ID)?.remove();
  }
}

// The playing song. The browser's media info is the steadiest source (YouTube
// Music's player markup changes between layouts); the tab title is the fallback.
function currentSongInfo() {
  const meta = navigator.mediaSession?.metadata;
  if (meta?.title) return { title: meta.title, artist: meta.artist || '' };
  const title = document.title.replace(/\s*[|\-–]\s*YouTube Music\s*$/i, '').trim();
  return title && !/^YouTube Music$/i.test(title) ? { title, artist: '' } : null;
}

// "(feat. X)" or "- Remastered 2011": left off when looking a song up.
const SONG_EXTRAS = /\s*[(\[][^)\]]*[)\]]|\s+-\s+.*\b(remaster(ed)?|version|edit|mix|live|mono|stereo)\b.*$/gi;

function lyricsSong() {
  const info = currentSongInfo();
  const video = getPlayerVideo();
  const duration = video && Number.isFinite(video.duration) ? Math.round(video.duration) : 0;
  if (!info?.title || !duration) return null;
  const title = info.title.replace(SONG_EXTRAS, '').trim() || info.title;
  const artist = (info.artist || '').trim();
  return { title, artist, duration, key: `${title}\n${artist}\n${duration}` };
}

async function lyricsFetch(path, params) {
  if (!isExtensionAlive()) throw new Error('the extension is gone');
  const response = await fetch(`${LYRICS_API}${path}?${new URLSearchParams(params)}`, {
    headers: { 'Lrclib-Client': LYRICS_CLIENT },
    credentials: 'omit',
    redirect: 'error' // LRCLIB never forwards; another website gets nothing
  });
  if (response.status === 404) return null;
  if (response.status === 429) {
    // Retry-After isn't readable cross-origin; wait 30s plus jitter.
    lyrics.retryAt = Date.now() + 30000 * (1 + Math.random() * 0.3);
    throw new Error('rate limited');
  }
  if (!response.ok) throw new Error(`LRCLIB ${response.status}`);
  return response.json();
}

// Exact lookup first, then a search by title and first artist, keeping only
// recordings of about the same length (another edit would be out of sync).
async function findLyrics(song) {
  if (song.artist) {
    const hit = await lyricsFetch('get', {
      track_name: song.title,
      artist_name: song.artist,
      duration: song.duration
    });
    if (hit?.instrumental) return { instrumental: true };
    const exact = timedLyrics(hit?.syncedLyrics);
    if (exact) return exact;
  }
  const firstArtist = song.artist.split(/,|&| x | feat\.? | ft\.? /i)[0].trim();
  const results = await lyricsFetch(
    'search',
    firstArtist ? { track_name: song.title, artist_name: firstArtist } : { q: song.title }
  );
  const close = (Array.isArray(results) ? results : [])
    .filter((r) => r.syncedLyrics && Math.abs(r.duration - song.duration) <= LYRICS_DURATION_SLACK)
    .sort((a, b) => Math.abs(a.duration - song.duration) - Math.abs(b.duration - song.duration));
  for (const { syncedLyrics } of close) {
    const found = timedLyrics(syncedLyrics);
    if (found) return found;
  }
  return null;
}

// Times in a form it can't read leave no lines. That counts as not found, or an
// empty panel would cover YT Music's own lyrics.
function timedLyrics(text) {
  const lines = parseLrc(text || '');
  return lines.length ? { lines } : null;
}

// Anyone can add lyrics to LRCLIB, so nothing there may keep the page busy. A
// long song has about 5,000 characters.
const LRC_MAX_CHARS = 100000;
const LRC_MAX_LINES = 1500;
const LRC_MAX_LINE_CHARS = 300; // a line is repeated for each of its times

function parseLrc(text) {
  const lines = [];
  for (const raw of String(text).slice(0, LRC_MAX_CHARS).split('\n', LRC_MAX_LINES)) {
    const stamps = [...raw.matchAll(/\[(\d+):(\d+(?:\.\d+)?)\]/g)];
    if (!stamps.length) continue;
    const words = raw.replace(/\[[^\][]*\]/g, '').trim().slice(0, LRC_MAX_LINE_CHARS);
    if (/^by\s+\S+\.(com|net|org)$/i.test(words)) continue; // uploader credit
    for (const stamp of stamps) lines.push({ t: Number(stamp[1]) * 60 + Number(stamp[2]), text: words });
  }
  lines.sort((a, b) => a.t - b.t);
  // Drop leading and repeated blank lines; a blank inside is a pause (♪).
  return lines.filter((line, i) => line.text || (i > 0 && lines[i - 1].text)).slice(0, LRC_MAX_LINES);
}

async function loadLyrics(song) {
  if (lyrics.loading === song.key) return;
  if (lyrics.failedKey === song.key && Date.now() < lyrics.retryAt) return;
  lyrics.loading = song.key;
  try {
    const found = await findLyrics(song);
    lyrics.cache.set(song.key, found);
    if (lyrics.cache.size > LYRICS_CACHE_MAX) lyrics.cache.delete(lyrics.cache.keys().next().value);
    lyrics.failedKey = '';
  } catch {
    lyrics.failedKey = song.key;
    lyrics.retryAt = Math.max(lyrics.retryAt, Date.now() + 30000);
  } finally {
    if (lyrics.loading === song.key) lyrics.loading = '';
  }
  lyricsTick();
}

function lyricsTick() {
  if (!lyrics.enabled) return;
  // The extension was updated or removed, but this script runs on until the page
  // is refreshed: no more lookups, and YT Music's own lyrics come back.
  if (!isExtensionAlive()) {
    syncLyrics(false);
    return;
  }
  const tab = document.querySelector(LYRICS_TAB);
  if (!tab) {
    clearTimeout(lyrics.stepTimer);
    return;
  }
  const song = lyricsSong();
  if (!song) return;
  if (song.key !== lyrics.key) {
    lyrics.key = song.key;
    lyrics.lines = null;
    document.documentElement.removeAttribute('data-ytm-lyrics');
  }
  if (!lyrics.cache.has(song.key)) {
    loadLyrics(song);
    return;
  }
  const found = lyrics.cache.get(song.key);
  if (!found) {
    document.documentElement.removeAttribute('data-ytm-lyrics'); // YT Music's own lyrics stay
    return;
  }
  if (!lyrics.panel?.isConnected || lyrics.panel.parentElement !== tab) {
    lyrics.panel?.remove();
    lyrics.panel = buildLyricsPanel();
    tab.prepend(lyrics.panel);
    lyrics.lines = null;
  }
  if (!lyrics.lines) renderLyrics(found);
  document.documentElement.setAttribute('data-ytm-lyrics', '');
  stepLyrics();
}

function buildLyricsPanel() {
  const panel = document.createElement('div');
  panel.id = LYRICS_PANEL_ID;
  lyrics.list = document.createElement('div');
  lyrics.list.className = 'ytm-lyrics-list';
  panel.append(lyrics.list);
  panel.addEventListener('click', (event) => {
    const line = event.target.closest?.('.ytm-lyric-line');
    const video = getPlayerVideo();
    const at = lyrics.lines?.[Number(line?.dataset.i)]?.t; // none on "Instrumental"
    if (!video || at === undefined) return;
    video.currentTime = at;
    lyrics.index = -2;
    stepLyrics();
  });
  // A mouse click must not leave the keyboard on the line: Space would then
  // jump back to it instead of pausing the song.
  panel.addEventListener('mousedown', (event) => event.preventDefault());
  panel.addEventListener('keydown', onLyricsKey);
  panel.addEventListener('focusout', (event) => {
    if (panel.contains(event.relatedTarget)) return; // on to the next line
    lyrics.index = -2; // back to the line being sung
    stepLyrics();
  });
  return panel;
}

// Tab stops once, at the line being sung; the arrows go through the others and
// Enter or Space jumps there.
function onLyricsKey(event) {
  const line = event.target.closest?.('button.ytm-lyric-line');
  if (!line || event.ctrlKey || event.altKey || event.metaKey) return;
  const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
  if (!step && event.key !== 'Enter' && event.key !== ' ') return;
  event.stopPropagation(); // these are YT Music's volume and pause keys
  if (!step) return; // the button's own click does the jump
  event.preventDefault();
  const next = lyrics.list.children[Number(line.dataset.i) + step];
  if (!next?.matches('button')) return;
  setLyricStop(next);
  next.focus({ preventScroll: true });
  centerLyric(next);
}

function setLyricStop(row) {
  lyrics.list.querySelector('.ytm-lyric-line[tabindex="0"]')?.setAttribute('tabindex', '-1');
  row.setAttribute('tabindex', '0');
}

// Keeps a line at ~38% of the panel's height.
function centerLyric(row) {
  const y = lyrics.panel.clientHeight * 0.38 - (row.offsetTop + row.offsetHeight / 2);
  lyrics.list.style.transform = `translateY(${Math.round(y)}px)`;
}

function renderLyrics(found) {
  lyrics.lines = found.lines || [];
  lyrics.index = -2;
  const rows = found.instrumental
    ? [Object.assign(document.createElement('div'), { className: 'ytm-lyric-line active', textContent: '♪ Instrumental' })]
    : lyrics.lines.map((line, i) => {
        const row = document.createElement('button');
        row.type = 'button';
        row.tabIndex = -1;
        row.className = 'ytm-lyric-line';
        row.dataset.i = String(i);
        row.textContent = line.text || '♪';
        return row;
      });
  const note = document.createElement('div');
  note.className = 'ytm-lyrics-note';
  note.textContent = 'Timed lyrics from LRCLIB';
  lyrics.list.replaceChildren(...rows, note);
}

// Index of the line being sung at t seconds, or -1 before the first.
function lyricIndexAt(lines, t) {
  let lo = 0;
  let hi = lines.length - 1;
  let index = -1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (lines[mid].t <= t) {
      index = mid;
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }
  return index;
}

// Milliseconds until the line after `index` is due. Looks again after a second
// at most, and never runs in circles while the song is buffering.
function msToNextLine(lines, index, video) {
  const next = lines[index + 1];
  if (!next) return 1000;
  const ms = ((next.t - LYRICS_LEAD_S - video.currentTime) / (video.playbackRate || 1)) * 1000;
  return Math.min(1000, Math.max(10, Math.ceil(ms)));
}

// Lights the current line and keeps it in view, then sleeps until the next line
// is due. The half-second tick and a jump in the song (below) call it too.
function stepLyrics() {
  clearTimeout(lyrics.stepTimer);
  const video = getPlayerVideo();
  if (!video || !lyrics.lines?.length || !lyrics.panel?.isConnected || !document.querySelector(LYRICS_TAB)) return;
  const index = lyricIndexAt(lyrics.lines, video.currentTime + LYRICS_LEAD_S);
  if (index !== lyrics.index) {
    const before = lyrics.list.querySelector('.ytm-lyric-line.active');
    before?.classList.remove('active');
    before?.removeAttribute('aria-current');
    lyrics.index = index;
    const row = lyrics.list.children[Math.max(0, index)];
    if (index >= 0) {
      row.classList.add('active');
      row.setAttribute('aria-current', 'true');
    }
    // Someone going through the lines with the keyboard keeps their place.
    if (!lyrics.list.contains(document.activeElement)) {
      setLyricStop(row);
      centerLyric(row);
    }
  }
  if (!video.paused) lyrics.stepTimer = setTimeout(stepLyrics, msToNextLine(lyrics.lines, index, video));
}

for (const type of ['seeking', 'seeked', 'playing']) {
  document.addEventListener(
    type,
    (event) => {
      if (lyrics.enabled && lyrics.lines && event.target?.localName === 'video') stepLyrics();
    },
    true
  );
}
