// The playing song's cover: finding it, the blurred backdrop, and the accent
// and palette sampled from it.
// Shares its scope with the other page scripts (order: manifest.json); content.js
// loads last and switches everything on and off.

// Art lookups are scoped to the player hosts. A document-wide
// `document.querySelector('ytmusic-player-bar img')` matches right-to-left,
// so it tests every <img> on the page; a 1,000-track playlist has thousands.
const MINIPLAYER_ART_SELECTORS = ['.ytmusicTrackInfoThumbnail', 'img'];
const PLAYER_BAR_ART_SELECTORS = [
  '.thumbnail-image-wrapper img',
  'img.image',
  'img[src*="googleusercontent"], img[src*="ggpht"], img[src*="ytimg"]'
];
const PLAYER_PAGE_ART_SELECTORS = ['#song-image img'];

let lastArtUrl = '';

// While YouTube Music waits for a cover, its picture can have an empty address,
// and .src then answers with the address of the page itself.
function pictureUrl(img) {
  return img?.currentSrc || (img?.getAttribute('src') ? img.src : '');
}

function upgradeArtUrl(url) {
  if (!url) return '';
  if (!/^https?:\/\//i.test(url)) return '';
  if (/googleusercontent\.com|ggpht\.com/i.test(url)) {
    return url.replace(/=w\d+-h\d+/, '=w544-h544');
  }
  return url;
}

function smallArtUrl(url) {
  return /googleusercontent\.com|ggpht\.com/i.test(url) ? url.replace(/=w\d+-h\d+/, '=w64-h64') : url;
}

// One small picture per cover, shared by everything that samples it (tone
// and palette), also while it is still loading.
const ART_IMG_CACHE_MAX = 12;
const artImgCache = new Map();
// Covers that failed to load: not asked for again right away.
const ART_RETRY_MS = 30000;
const artRetryAt = new Map();

function fetchArtImage(url) {
  let pending = artImgCache.get(url);
  if (pending) {
    artImgCache.delete(url);
    artImgCache.set(url, pending);
    return pending;
  }
  if (Date.now() < (artRetryAt.get(url) || 0)) return Promise.resolve(null);
  pending = new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous'; // or its pixels can't be read
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = smallArtUrl(url);
  });
  // Failures are not cached, so it is tried again after a while.
  pending.then((img) => {
    if (img) {
      artRetryAt.delete(url);
      return;
    }
    if (artRetryAt.size >= ART_IMG_CACHE_MAX) artRetryAt.delete(artRetryAt.keys().next().value);
    artRetryAt.set(url, Date.now() + ART_RETRY_MS);
    if (artImgCache.get(url) === pending) artImgCache.delete(url);
  });
  artImgCache.set(url, pending);
  if (artImgCache.size > ART_IMG_CACHE_MAX) artImgCache.delete(artImgCache.keys().next().value);
  return pending;
}

// =========================================================================
// Cached player hosts: the player bar, miniplayer, and player page are direct
// children of <ytmusic-app-layout>, so they are found by scanning a few dozen
// children instead of walking the whole (playlist-sized) DOM every tick.
// =========================================================================

const playerHosts = { layout: null, miniplayer: null, playerBar: null, playerPage: null, video: null };
let lastHostFallbackScan = 0;

function isLive(el) {
  return Boolean(el && el.isConnected);
}

function refreshPlayerHosts() {
  if (!isLive(playerHosts.layout)) {
    // ytmusic-app-layout sits near the top of the document, so this stops early.
    playerHosts.layout = document.querySelector('ytmusic-app-layout');
  }

  const hasPlayerHost = isLive(playerHosts.miniplayer) || isLive(playerHosts.playerBar);
  if (hasPlayerHost && isLive(playerHosts.playerPage)) return playerHosts;

  const layout = playerHosts.layout;
  if (layout) {
    for (const child of layout.children) {
      switch (child.localName) {
        case 'ytmusic-miniplayer':
          playerHosts.miniplayer = child;
          break;
        case 'ytmusic-player-bar':
          playerHosts.playerBar = child;
          break;
        case 'ytmusic-player-page':
          playerHosts.playerPage = child;
          break;
        default:
          break;
      }
    }
  }

  // Fallback for unexpected layouts: a full-document lookup, at most every 5s.
  if (!isLive(playerHosts.miniplayer) && !isLive(playerHosts.playerBar)) {
    const now = performance.now();
    if (now - lastHostFallbackScan > 5000) {
      lastHostFallbackScan = now;
      playerHosts.miniplayer = document.querySelector('ytmusic-miniplayer');
      playerHosts.playerBar = document.querySelector('ytmusic-player-bar');
      if (!isLive(playerHosts.playerPage)) {
        playerHosts.playerPage = document.querySelector('ytmusic-player-page');
      }
    }
  }

  return playerHosts;
}

function getPlayerVideo() {
  if (isLive(playerHosts.video)) return playerHosts.video;
  const { playerPage } = refreshPlayerHosts();
  playerHosts.video =
    (isLive(playerPage) && playerPage.querySelector('video')) ||
    document.querySelector('video');
  return playerHosts.video;
}

function readArtFrom(host, selectors) {
  if (!isLive(host)) return '';
  for (const selector of selectors) {
    const img = host.querySelector(selector);
    if (!img) continue;
    const raw = pictureUrl(img);
    if (!raw || raw.startsWith('data:image/gif')) continue;
    const upgraded = upgradeArtUrl(raw);
    if (upgraded) return upgraded;
  }
  return '';
}

function getCurrentArtUrl() {
  const { miniplayer, playerBar, playerPage } = refreshPlayerHosts();
  return (
    readArtFrom(miniplayer, MINIPLAYER_ART_SELECTORS) ||
    readArtFrom(playerBar, PLAYER_BAR_ART_SELECTORS) ||
    readArtFrom(playerPage, PLAYER_PAGE_ART_SELECTORS)
  );
}

function ensureBackdropEl() {
  let el = document.getElementById(BACKDROP_ID);
  if (!el && document.body) {
    el = document.createElement('div');
    el.id = BACKDROP_ID;
    el.setAttribute('aria-hidden', 'true');
    document.body.prepend(el);
  }
  return el;
}

// The blurred cover is painted once into a small picture, which the graphics card
// then only stretches over the page. With a CSS blur Chrome worked out the whole
// screen's blur again on every frame of scrolling. An eighth of the size loses
// nothing: at a 48px blur there is no detail left that small.
const BACKDROP_SHRINK = 8;
const BACKDROP_FADE_MS = 600;
const backdrop = { img: null, look: '', size: '' };

function removeBackdropEl() {
  const el = document.getElementById(BACKDROP_ID);
  if (el) el.remove();
  lastArtUrl = '';
  Object.assign(backdrop, { img: null, look: '', size: '' });
}

function updateBackdrop(url) {
  const el = ensureBackdropEl();
  if (!el) return;

  if (!url) {
    el.dataset.hasArt = 'false';
    lastArtUrl = '';
    backdrop.img = null;
    return;
  }
  if (url === lastArtUrl) {
    if (!el.firstChild) paintBackdrop(); // the page dropped the layer; this is a new one
    return;
  }

  lastArtUrl = url;
  const next = new Image();
  next.onload = () => {
    if (lastArtUrl !== url) return;
    backdrop.img = next;
    paintBackdrop();
  };
  next.onerror = () => {
    if (lastArtUrl !== url) return;
    backdrop.img = null;
    el.dataset.hasArt = 'false';
  };
  next.src = url;
  applyArtTone(el, url);
}

// Paints the cover again if anything about it changed: the song, the theme's
// filter or tint, the cover's tone, or the window size.
function paintBackdrop() {
  const el = document.getElementById(BACKDROP_ID);
  const { img } = backdrop;
  if (!el || !img) return;
  const css = getComputedStyle(el);
  const filter = css.getPropertyValue('--ytm-backdrop-filter').trim();
  // Album Palette fades its colors in; take where they are going, not halfway.
  const tint = css.getPropertyValue('--ytm-backdrop-tint').trim() && (document.documentElement.style.getPropertyValue('--ytm-c-bg') || css.getPropertyValue('--ytm-c-bg'));
  const width = el.offsetWidth;
  const height = el.offsetHeight;
  const look = [img.src, filter, tint].join('|');
  const size = `${width}x${height}`;
  const shown = el.dataset.hasArt === 'true';
  if (!width || !height || (shown && look === backdrop.look && size === backdrop.size)) return;

  const picture = blurredCover(img, filter, tint, width, height);
  if (!picture) return;
  const old = [...el.children];
  el.append(picture);
  const done = () => old.forEach((one) => one.remove());
  // A new song fades over the old one. The first cover fades in with the layer
  // itself, and a new window size is the same picture.
  if (shown && old.length && look !== backdrop.look) {
    picture.animate([{ opacity: 0 }, { opacity: 1 }], { duration: BACKDROP_FADE_MS, easing: 'ease' }).finished.then(done, done);
  } else {
    done();
  }
  Object.assign(backdrop, { look, size });
  el.dataset.hasArt = 'true';
}

function blurredCover(img, filter, tint, width, height) {
  const w = Math.ceil(width / BACKDROP_SHRINK);
  const h = Math.ceil(height / BACKDROP_SHRINK);
  const sharp = smallCanvas(w, h);
  // Kept in normal memory: a restart of the graphics driver would empty it.
  const soft = smallCanvas(w, h, { willReadFrequently: true });
  if (!sharp.ctx || !soft.ctx) return null;
  // Fills the page, cut off evenly (background-size: cover).
  const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
  const wide = img.naturalWidth * scale;
  const high = img.naturalHeight * scale;
  sharp.ctx.imageSmoothingQuality = 'high';
  sharp.ctx.drawImage(img, (w - wide) / 2, (h - high) / 2, wide, high);
  if (tint) {
    sharp.ctx.globalAlpha = 0.4;
    sharp.ctx.fillStyle = tint;
    sharp.ctx.fillRect(0, 0, w, h);
  }
  soft.ctx.filter = filter.replace(/blur\(([\d.]+)px\)/, (_, px) => `blur(${px / BACKDROP_SHRINK}px)`);
  soft.ctx.drawImage(sharp.canvas, 0, 0);
  return soft.canvas;
}

// Stretched while the window is being resized, painted at the new size after.
let backdropResizeTimer = 0;
window.addEventListener('resize', () => {
  clearTimeout(backdropResizeTimer);
  if (backdrop.img) backdropResizeTimer = setTimeout(paintBackdrop, 150);
});

// Tags the backdrop as "bright" or "gray" for covers that would blur into a
// flat light-gray wash, so CSS can give them a deeper, softer treatment.
const TONE_CACHE_MAX = 40;
const toneCache = new Map();

function applyArtTone(el, url) {
  const cached = toneCache.get(url);
  if (cached !== undefined) {
    el.dataset.tone = cached;
    return;
  }
  el.dataset.tone = '';
  fetchArtImage(url).then((img) => {
    if (!img) return;
    {
        try {
          const size = 16;
          const canvas = document.createElement('canvas');
          canvas.width = size;
          canvas.height = size;
          const ctx = canvas.getContext('2d', { willReadFrequently: true });
          if (!ctx) return;
          ctx.drawImage(img, 0, 0, size, size);
          const { data } = ctx.getImageData(0, 0, size, size);
          let lum = 0;
          let sat = 0;
          let n = 0;
          for (let i = 0; i < data.length; i += 4) {
            const [, s, l] = ytmColor.toHsl([data[i], data[i + 1], data[i + 2]]);
            lum += l;
            sat += s * (1 - Math.abs(l - 0.5) * 2);
            n++;
          }
          lum /= n;
          sat /= n;
          const tone = sat < 0.1 ? 'gray' : lum > 0.6 ? 'bright' : '';
          if (toneCache.size >= TONE_CACHE_MAX) toneCache.delete(toneCache.keys().next().value);
          toneCache.set(url, tone);
          if (lastArtUrl === url && el.dataset.tone !== tone) {
            el.dataset.tone = tone;
            paintBackdrop();
          }
        } catch {
          /* leave the default treatment */
        }
    }
  });
}

// -------------------------------------------------------------------------
// Album Palette theme: takes the 2 strongest hues of the playing cover and
// turns them into the full theme palette (bg, surface, accent, text).
// -------------------------------------------------------------------------

const PALETTE_CACHE_MAX = 30;
const paletteCache = new Map();
let lastPaletteKey = '';

function clearAlbumPalette() {
  const style = document.documentElement.style;
  for (const key of YTM_PALETTE_KEYS) style.removeProperty(`--ytm-c-${key}`);
  lastPaletteKey = '';
}

// While the mark is on, the big surfaces fade to the new colors
// (YTM_ALBUM_PALETTE_MOTION_CSS). Only then: they have transitions of their own.
const RECOLOR_MS = 900;
let recolorTimer = 0;

function applyAlbumPalette(vars) {
  const root = document.documentElement;
  const style = root.style;
  root.setAttribute('data-ytm-recolor', '');
  clearTimeout(recolorTimer);
  recolorTimer = setTimeout(() => root.removeAttribute('data-ytm-recolor'), RECOLOR_MS + 100);
  for (const key of YTM_PALETTE_KEYS) style.setProperty(`--ytm-c-${key}`, vars[key], 'important');
  paintBackdrop(); // it is tinted with the palette
}

function paletteFromPixels(data) {
  // 18 hue bins of 20°, weighted by saturation and by how far from black/white.
  const BINS = 18;
  const weight = new Float64Array(BINS);
  const sinSum = new Float64Array(BINS);
  const cosSum = new Float64Array(BINS);
  const satSum = new Float64Array(BINS);
  let total = 0;
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 180) continue;
    const [h, s, l] = ytmColor.toHsl([data[i], data[i + 1], data[i + 2]]);
    const w = s * Math.max(0, 1 - Math.abs(l - 0.5) * 1.7);
    if (w <= 0.02) continue;
    const bin = Math.min(BINS - 1, Math.floor(h * BINS));
    weight[bin] += w;
    sinSum[bin] += Math.sin(h * Math.PI * 2) * w;
    cosSum[bin] += Math.cos(h * Math.PI * 2) * w;
    satSum[bin] += s * w;
    total += w;
  }

  const hueOf = (bin) => ((Math.atan2(sinSum[bin], cosSum[bin]) / (Math.PI * 2)) + 1) % 1;
  let first = 0;
  for (let b = 1; b < BINS; b++) if (weight[b] > weight[first]) first = b;
  let second = -1;
  for (let b = 0; b < BINS; b++) {
    const dist = Math.min(Math.abs(b - first), BINS - Math.abs(b - first));
    if (dist >= 3 && weight[b] > total * 0.06 && (second < 0 || weight[b] > weight[second])) second = b;
  }

  // Grayscale covers get a quiet neutral palette.
  if (total < 8) {
    return ytmBuildPalette({ bg: '#0e0f12', surface: '#191b20', accent: '#d4d4d8' }).vars;
  }

  const h1 = hueOf(first);
  const s1 = satSum[first] / weight[first];
  const h2 = second >= 0 ? hueOf(second) : (h1 + 0.08) % 1;
  const s2 = second >= 0 ? satSum[second] / weight[second] : s1;
  const bgSat = Math.min(0.55, s1) * 0.7;
  const toHex = (h, s, l) => ytmColor.hex(ytmColor.fromHsl(h, s, l));

  return ytmBuildPalette(
    {
      bg: toHex(h1, bgSat, 0.085),
      surface: toHex(h1, bgSat * 0.85, 0.13),
      accent: toHex(h1, Math.min(0.85, Math.max(0.55, s1)), 0.64)
    },
    { accent2: toHex(h2, Math.min(0.85, Math.max(0.5, s2)), 0.62) }
  ).vars;
}

// Cover -> palette vars (cached), so a cover is fetched and sampled once.
// `done(null)` on failure.
function loadArtPalette(url, done) {
  const cached = paletteCache.get(url);
  if (cached) {
    done(cached);
    return;
  }
  fetchArtImage(url).then((img) => {
    if (!img) {
      done(null);
      return;
    }
    try {
      const size = 32;
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) {
        done(null);
        return;
      }
      ctx.drawImage(img, 0, 0, size, size);
      const pixels = ctx.getImageData(0, 0, size, size).data;
      const vars = paletteFromPixels(pixels);
      if (paletteCache.size >= PALETTE_CACHE_MAX) paletteCache.delete(paletteCache.keys().next().value);
      paletteCache.set(url, vars);
      done(vars);
    } catch {
      done(null);
    }
  });
}

function extractAlbumPalette(url) {
  if (!url) return;
  if (url === lastPaletteKey) return;
  lastPaletteKey = url;
  loadArtPalette(url, (vars) => {
    if (!liveConfig.palette || lastPaletteKey !== url) return;
    if (!vars) {
      lastPaletteKey = '';
      return;
    }
    applyAlbumPalette(vars);
  });
}
