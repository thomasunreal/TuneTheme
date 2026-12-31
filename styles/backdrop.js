// What is behind the page: the blurred cover or the theme gradient, and the fine grain over it.
// Loaded before themes.js, which puts the stylesheet together.

// Read by paintBackdrop (art.js), which mixes the color in.
const YTM_ALBUM_PALETTE_TINT_CSS = `
#ytm-ambient-backdrop {
  --ytm-backdrop-tint: on;
}`;

// Album-art background layer, shown instead of the theme background. The blur is
// painted into the picture inside it (paintBackdrop in art.js); the filters here
// only say which one.
const YTM_ALBUM_BACKDROP_CSS = `
html {
  background: var(--ytm-album-base, #05070e) !important;
  background-image: none !important;
}
html::before {
  content: none;
}
body {
  background: transparent !important;
  background-image: none !important;
}
#ytm-ambient-backdrop {
  position: fixed !important;
  inset: -48px !important;
  z-index: -1 !important;
  pointer-events: none !important;
  transform: translate3d(0, 0, 0) scale(1.1) !important;
  --ytm-backdrop-filter: blur(48px) saturate(150%) brightness(0.5);
  opacity: 1 !important;
  transition: opacity 550ms ease !important;
  contain: strict !important;
  will-change: transform, opacity !important;
}
#ytm-ambient-backdrop > canvas {
  position: absolute !important;
  inset: 0 !important;
  width: 100% !important;
  height: 100% !important;
  object-fit: cover !important;
}
/* Bright or colorless covers blur into a flat gray that makes dark cards look
   dirty; content.js tags them so they get a deeper, softer blur. */
#ytm-ambient-backdrop[data-tone="bright"] {
  --ytm-backdrop-filter: blur(56px) saturate(140%) brightness(0.32);
}
#ytm-ambient-backdrop[data-tone="gray"] {
  --ytm-backdrop-filter: blur(72px) saturate(100%) brightness(0.3);
}
#ytm-ambient-backdrop:not([data-has-art="true"]) {
  opacity: 0 !important;
}`;

// With no theme, YT Music's own opaque layers (page gradient, mood photo,
// solid bars) cover the album-art background and leave a hard-edged band at
// the top. Clear them and give the bars a neutral glass surface instead.
const YTM_SURFACE_RESET_CSS = `
:root {
  --ytmusic-background: transparent !important;
  --ytmusic-general-background-a: transparent !important;
  --ytmusic-general-background-b: transparent !important;
  --ytmusic-general-background-c: transparent !important;
}
ytmusic-app,
ytmusic-app-layout,
ytmusic-browse-response,
ytmusic-tabbed-search-results-renderer,
ytmusic-section-list-renderer,
ytmusic-carousel-shelf-renderer,
ytmusic-shelf-renderer,
#content.ytmusic-app,
#content.ytmusic-app-layout,
ytmusic-nav-bar,
ytmusic-player-bar,
ytmusic-miniplayer,
#guide-wrapper {
  background: transparent !important;
  background-image: none !important;
}
img.image.ytmusic-fullbleed-thumbnail-renderer {
  opacity: 0 !important;
}
ytmusic-immersive-header-renderer img.image.ytmusic-fullbleed-thumbnail-renderer,
ytmusic-visual-header-renderer img.image.ytmusic-fullbleed-thumbnail-renderer {
  opacity: 1 !important;
  -webkit-mask-image: linear-gradient(to bottom, #000 58%, transparent 100%) !important;
  mask-image: linear-gradient(to bottom, #000 58%, transparent 100%) !important;
}
div.background-gradient.ytmusic-browse-response {
  background: transparent !important;
  background-image: none !important;
}
#nav-bar-background,
ytmusic-guide-renderer,
#mini-guide-background,
#player-bar-background {
  background: var(--ytm-glass-surface-strong, rgba(14, 19, 32, 0.68)) !important;
  backdrop-filter: var(--ytm-glass-blur, blur(14px) saturate(140%)) !important;
}`;

function promoteThemeBackgroundCss(themeCss, isLight) {
  const bgDecls = [];
  const cleanedCss = themeCss.replace(/html\s*,\s*body\s*\{([^}]*)\}/g, (_match, body) => {
    const otherDecls = [];
    for (const rawDecl of body.split(';')) {
      const trimmed = rawDecl.trim();
      if (!trimmed) continue;
      const colonIdx = trimmed.indexOf(':');
      if (colonIdx === -1) {
        otherDecls.push(trimmed);
        continue;
      }
      const prop = trimmed.slice(0, colonIdx).trim().toLowerCase();
      let value = trimmed.slice(colonIdx + 1).trim();
      if (prop === 'background' || prop === 'background-size') {
        if (prop === 'background') {
          value = value
            .replace(/\bfixed\b/gi, '')
            .replace(/\s+!important/i, ' !important')
            .replace(/[ \t]{2,}/g, ' ')
            .trim();
        }
        bgDecls.push(`${prop}: ${value};`);
      } else {
        otherDecls.push(trimmed);
      }
    }
    if (!otherDecls.length) return '';
    return `html,\nbody {\n  ${otherDecls.join(';\n  ')};\n}`;
  });

  if (!bgDecls.length) return cleanedCss;

  const layerCss = `html {
  background: ${isLight ? '#f8fafc' : '#05070e'} !important;
  background-image: none !important;
}
body {
  background: transparent !important;
  background-image: none !important;
}
html::before {
  content: "";
  position: fixed !important;
  inset: 0 !important;
  z-index: -2 !important;
  pointer-events: none !important;
  contain: strict;
  transform: translateZ(0) !important;
  ${bgDecls.join('\n  ')}
}`;

  return `${layerCss}\n${cleanedCss}`;
}

// Fine grain over the blurred cover and the Cinema Mode glow. A slow fade between two dark colors only
// has a dozen or so shades to go through, so it showed as wide bands with edges.
// A random step of at most GRAIN_LEVELS shades per pixel and color hides those
// edges, and is itself too faint to see. One small tile, made once and repeated.
// (Theme gradients don't need it: Chrome already does this for CSS gradients.)
const GRAIN_SIZE = 128;

const GRAIN_LEVELS = 5;

let grainUrl = null;

function ytmGrainUrl() {
  if (grainUrl !== null) return grainUrl;
  const canvas = document.createElement('canvas');
  canvas.width = GRAIN_SIZE;
  canvas.height = GRAIN_SIZE;
  const ctx = canvas.getContext('2d');
  if (!ctx) return (grainUrl = '');
  const tile = ctx.createImageData(GRAIN_SIZE, GRAIN_SIZE);
  for (let i = 0; i < tile.data.length; i++) {
    // The alpha is the strength; the average of two dice makes big steps rare.
    tile.data[i] = i % 4 === 3 ? GRAIN_LEVELS : ((Math.random() + Math.random()) / 2) * 255;
  }
  ctx.putImageData(tile, 0, 0);
  return (grainUrl = canvas.toDataURL());
}

// The player page darkens what is behind it, which makes new steps, so it gets a
// layer of its own: a weak one (two full ones would turn black into gray), and
// a full one over the Cinema Mode glow, which has none underneath.
function ytmGrainCss(albumBackground) {
  const url = ytmGrainUrl();
  if (!url) return '';
  const page = 'ytmusic-player-page::after';
  return `${albumBackground ? `body::after,\n${page}` : `html[data-ytm-cinema] ${page}`} {
  content: "" !important;
  display: block !important;
  position: fixed !important;
  inset: 0 !important;
  z-index: -1 !important;
  pointer-events: none !important;
  contain: strict !important;
  background: url("${url}") !important;
}
html:not([data-ytm-cinema]) ${page} {
  opacity: 0.6 !important;
}`;
}
