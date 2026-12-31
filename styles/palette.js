// Colors worked out from three picked ones (Custom) or from the cover (Album Palette).
// Loaded before themes.js, which puts the stylesheet together.

const YTM_CUSTOM_THEME_DEFAULT = { bg: '#0b1020', surface: '#1a2238', accent: '#38bdf8' };

const YTM_ALBUM_FALLBACK = { bg: '#0d0f16', surface: '#171b26', accent: '#a78bfa' };

const YTM_PALETTE_KEYS = ['bg', 'bg-2', 'surface', 'accent', 'accent-2', 'text', 'text-2', 'on-accent'];

const ytmColor = {
  parse(hex) {
    const m = /^#?([0-9a-f]{6})$/i.exec(String(hex || '').trim());
    if (!m) return null;
    const n = parseInt(m[1], 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  },
  hex(rgb) {
    return `#${rgb.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('')}`;
  },
  mix(a, b, t) {
    return a.map((v, i) => v + (b[i] - v) * t);
  },
  luminance(rgb) {
    const [r, g, b] = rgb.map((v) => {
      const c = v / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  },
  contrast(a, b) {
    const la = ytmColor.luminance(a);
    const lb = ytmColor.luminance(b);
    return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
  },
  toHsl([r, g, b]) {
    r /= 255;
    g /= 255;
    b /= 255;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const l = (max + min) / 2;
    if (max === min) return [0, 0, l];
    const d = max - min;
    const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    let h;
    if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    return [h / 6, s, l];
  },
  fromHsl(h, s, l) {
    const hue = (p, q, t) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    };
    if (s === 0) return [l * 255, l * 255, l * 255];
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    return [hue(p, q, h + 1 / 3) * 255, hue(p, q, h) * 255, hue(p, q, h - 1 / 3) * 255];
  }
};

// The name of a font on the computer. It can come from someone else's theme code,
// so only what a name needs gets through: nothing that could end the CSS around it.
function ytmFontName(name) {
  if (typeof name !== 'string') return '';
  return name.replace(/[^\p{L}\p{N} .&'()-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 40);
}

function ytmNormalizeCustomTheme(input) {
  const out = { ...YTM_CUSTOM_THEME_DEFAULT };
  for (const key of Object.keys(out)) {
    if (ytmColor.parse(input?.[key])) out[key] = input[key].toLowerCase();
  }
  // Fonts are optional: "font" for the titles, "textFont" for all other text.
  for (const key of ['font', 'textFont']) {
    const font = ytmFontName(input?.[key]);
    if (font) out[key] = font;
  }
  return out;
}

// Section titles, page titles and the big top search result: what YouTube Music
// itself sets in another font than the rest.
const YTM_TITLES = `:is(
  ytmusic-carousel-shelf-basic-header-renderer .title,
  ytmusic-shelf-renderer .header .title,
  ytmusic-card-shelf-renderer .metadata-container .title,
  ytmusic-responsive-header-renderer .title,
  ytmusic-detail-header-renderer .title,
  ytmusic-immersive-header-renderer .title,
  ytmusic-visual-header-renderer .title
)`;

// A font without a bold version is used as it is: the browser's own fake bold
// smears it. YouTube Music sets a font on most parts by themselves, so the text
// font has to reach each of them (not the video, for its subtitles).
function ytmFontsCss(title, text) {
  const rest = 'Roboto, "Noto Naskh Arabic UI", Arial, sans-serif';
  const named = (font) => (font ? `"${font}", ` : '');
  const css = [];
  if (text) {
    css.push(`:root {
  --ytm-text-font: ${named(text)}${rest};
}
ytmusic-app {
  font-synthesis-weight: none;
}
ytmusic-app :not(:where(#movie_player, #movie_player *)) {
  font-family: var(--ytm-text-font) !important;
}`);
  }
  css.push(`${YTM_TITLES},
${YTM_TITLES} :is(a, yt-formatted-string) {
  font-family: ${named(title)}"YouTube Sans", ${rest} !important;
  font-synthesis-weight: none;
}`);
  return css.join('\n');
}

// Turns 3 picked colors into the full set of theme colors. Light or dark is
// decided by the background; text and accent are pushed until they contrast.
function ytmBuildPalette(input, overrides = {}) {
  const base = ytmNormalizeCustomTheme(input);
  let bg = ytmColor.parse(base.bg);
  let surface = ytmColor.parse(base.surface);
  let accent = ytmColor.parse(base.accent);
  const darkInk = [15, 23, 42];
  const lightInk = [248, 250, 252];
  const isLight = ytmColor.contrast(bg, darkInk) > ytmColor.contrast(bg, lightInk);
  const ink = isLight ? darkInk : lightInk;

  // Mid-tone backgrounds can't reach readable contrast with any text color;
  // move them just far enough toward light or dark to hit 4.5:1.
  const [bh, bs] = ytmColor.toHsl(bg);
  for (let i = 0; i < 30 && ytmColor.contrast(bg, ink) < 4.5; i++) {
    const l = ytmColor.toHsl(bg)[2];
    bg = ytmColor.fromHsl(bh, bs, Math.max(0, Math.min(1, l + (isLight ? 0.02 : -0.02))));
  }

  // The same text sits on the panels (sidebar, player bar, menus), which let some
  // background through. Panels it can't be read on move the same way, keeping
  // their hue; the second text color gets a little stronger before that.
  const lowest = (color) =>
    Math.min(...[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => ytmColor.contrast(color, ytmColor.mix(bg, surface, n / 10))));
  const strongText2 = ytmColor.contrast(ytmColor.mix(bg, ink, 0.8), bg) < 4.5 ? ink : ytmColor.mix(bg, ink, 0.8);
  const [sh, ss] = ytmColor.toHsl(surface);
  // Over 4.5:1, because a highlighted row is a little lighter than its panel.
  const goal = Math.min(5.4, ytmColor.contrast(strongText2, bg));
  for (let i = 0; i < 50 && lowest(strongText2) < goal; i++) {
    const l = ytmColor.toHsl(surface)[2];
    surface = ytmColor.fromHsl(sh, ss, Math.max(0, Math.min(1, l + (isLight ? 0.02 : -0.02))));
  }

  let text = ytmColor.mix(bg, ink, 0.9);
  if (ytmColor.contrast(text, bg) < 7 || lowest(text) < 4.5) text = ink;
  let text2 = ytmColor.mix(bg, ink, 0.62);
  for (let t = 0.66; t <= 1 && lowest(text2) < Math.min(goal, 5); t += 0.04) text2 = ytmColor.mix(bg, ink, t);
  if (lowest(text2) < 4.5) text2 = ink;

  // Nudge the accent toward the ink until it reads against background and panels.
  const [ah, as] = ytmColor.toHsl(accent);
  for (let i = 0; i < 40 && lowest(accent) < 3; i++) {
    const l = ytmColor.toHsl(accent)[2];
    accent = ytmColor.fromHsl(ah, as, Math.max(0, Math.min(1, l + (isLight ? -0.03 : 0.03))));
  }
  const [h2, s2, l2] = ytmColor.toHsl(accent);
  const accent2 = overrides.accent2 ? ytmColor.parse(overrides.accent2) : ytmColor.fromHsl((h2 + 0.1) % 1, s2, l2);
  const onAccent =
    ytmColor.contrast(accent, [255, 255, 255]) >= ytmColor.contrast(accent, [11, 13, 19]) ? [255, 255, 255] : [11, 13, 19];
  const bg2 = isLight ? ytmColor.mix(bg, [255, 255, 255], 0.45) : ytmColor.mix(bg, surface, 0.6);

  return {
    isLight,
    vars: {
      bg: ytmColor.hex(bg),
      'bg-2': ytmColor.hex(bg2),
      surface: ytmColor.hex(surface),
      accent: ytmColor.hex(accent),
      'accent-2': ytmColor.hex(accent2),
      text: ytmColor.hex(text),
      'text-2': ytmColor.hex(text2),
      'on-accent': ytmColor.hex(onAccent)
    }
  };
}

// Black or white, whichever reads better on the accent color.
function ytmInkOn(accent) {
  if (String(accent).startsWith('var(--ytm-c-')) return 'var(--ytm-c-on-accent)';
  const rgb = ytmColor.parse(accent);
  return rgb && ytmColor.contrast(rgb, [255, 255, 255]) > ytmColor.contrast(rgb, [11, 13, 19]) ? '#ffffff' : '#0b0d13';
}

function ytmPaletteVarsCss(palette) {
  return `:root {\n${YTM_PALETTE_KEYS.map((k) => `  --ytm-c-${k}: ${palette.vars[k]};`).join('\n')}\n}`;
}

// Short shareable code for a custom theme, e.g. "ytm:0b1020-1a2238-38bdf8", with
// the title font and the text font behind it if there are any ("-Cooper_Black+Georgia").
function ytmEncodeCustomTheme(theme) {
  const t = ytmNormalizeCustomTheme(theme);
  const colors = [t.bg, t.surface, t.accent].map((c) => c.slice(1)).join('-');
  const fonts = [t.font, t.textFont].map((font) => (font || '').replaceAll(' ', '_')).join('+').replace(/\+$/, '');
  return `ytm:${colors}${fonts && `-${fonts}`}`;
}

// Text around the code is fine. Half a code, or two run together, is not one:
// guessing would mix the colors of both.
function ytmDecodeCustomTheme(text) {
  const all = String(text || '').match(/ytm:\S*/gi) || [];
  const parts = all.length === 1 && /^ytm:([0-9a-f]{6})-([0-9a-f]{6})-([0-9a-f]{6})(?:-(\S+)|[^\w-]*)$/i.exec(all[0]);
  if (!parts || /ytm:/i.test(all[0].slice(4))) return null;
  const [, bg, surface, accent, fonts = ''] = parts;
  const [font, textFont] = fonts.replaceAll('_', ' ').split('+');
  return ytmNormalizeCustomTheme({ bg: `#${bg}`, surface: `#${surface}`, accent: `#${accent}`, font, textFont });
}

const YTM_PALETTE_THEME_CSS = `
:root {
  --ytmusic-text-primary: var(--ytm-c-text) !important;
  --ytmusic-text-secondary: var(--ytm-c-text-2) !important;
  --yt-spec-text-primary: var(--ytm-c-text) !important;
  --yt-spec-text-secondary: var(--ytm-c-text-2) !important;
  --yt-spec-icon-active-other: var(--ytm-c-text) !important;
  --yt-spec-icon-inactive: var(--ytm-c-text-2) !important;
  --yt-spec-brand-button-background: var(--ytm-c-accent) !important;
}
html,
body {
  background: radial-gradient(circle at 14% 10%, color-mix(in srgb, var(--ytm-c-accent) 24%, transparent) 0%, transparent 46%), radial-gradient(circle at 88% 92%, color-mix(in srgb, var(--ytm-c-accent-2) 18%, transparent) 0%, transparent 50%), linear-gradient(160deg, var(--ytm-c-bg-2) 0%, var(--ytm-c-bg) 62%) fixed !important;
  color: var(--ytm-c-text) !important;
}
#nav-bar-background {
  background: color-mix(in srgb, var(--ytm-c-surface) 80%, transparent) !important;
  backdrop-filter: blur(18px) saturate(140%) !important;
  border-bottom: 1px solid color-mix(in srgb, var(--ytm-c-text) 10%, transparent) !important;
}
ytmusic-guide-renderer,
#mini-guide-background {
  background: color-mix(in srgb, var(--ytm-c-surface) 70%, transparent) !important;
  backdrop-filter: blur(18px) !important;
  border-right: 1px solid color-mix(in srgb, var(--ytm-c-text) 10%, transparent) !important;
}
#player-bar-background {
  background: color-mix(in srgb, var(--ytm-c-surface) 90%, transparent) !important;
  backdrop-filter: blur(24px) saturate(140%) !important;
  border-top: 1px solid color-mix(in srgb, var(--ytm-c-text) 12%, transparent);
}
ytmusic-carousel-shelf-basic-header-renderer .title,
ytmusic-carousel-shelf-basic-header-renderer .title a,
ytmusic-shelf-renderer .title,
ytmusic-two-row-item-renderer .title a,
ytmusic-responsive-list-item-renderer .title,
ytmusic-responsive-list-item-renderer .title a,
ytmusic-tabs .tab.selected,
ytmusic-guide-entry-renderer .title,
ytmusic-player-bar .title,
ytmusic-miniplayer .ytmusicTrackInfoTitle,
ytmusic-miniplayer button,
ytmusic-miniplayer svg,
ytmusic-nav-bar yt-icon,
ytmusic-guide-renderer yt-icon,
ytmusic-player-bar yt-icon {
  color: var(--ytm-c-text) !important;
  fill: var(--ytm-c-text) !important;
}
ytmusic-two-row-item-renderer .subtitle,
ytmusic-two-row-item-renderer .subtitle a,
ytmusic-responsive-list-item-renderer .secondary-flex-columns,
ytmusic-responsive-list-item-renderer .secondary-flex-columns a,
ytmusic-tabs .tab,
ytmusic-guide-entry-renderer .subtitle,
ytmusic-player-bar .byline,
ytmusic-player-bar .time-info,
ytmusic-miniplayer .ytmusicTrackInfoByline,
ytmusic-miniplayer .ytMusicMiniPlayerTimeInfo {
  color: var(--ytm-c-text-2) !important;
}
ytmusic-search-box .search-box {
  background: color-mix(in srgb, var(--ytm-c-surface) 86%, transparent) !important;
  border: 1px solid color-mix(in srgb, var(--ytm-c-text) 14%, transparent) !important;
}
ytmusic-search-box input {
  color: var(--ytm-c-text) !important;
}
ytmusic-search-box input::placeholder {
  color: var(--ytm-c-text-2) !important;
}
/* YouTube Music puts a light layer over the playing row. */
ytmusic-player-queue-item[selected] :is(.byline, .duration) {
  color: var(--ytm-c-text) !important;
}
ytmusic-chip-cloud-chip-renderer a {
  background: color-mix(in srgb, var(--ytm-c-text) 8%, transparent) !important;
  border: 1px solid color-mix(in srgb, var(--ytm-c-text) 14%, transparent) !important;
  color: var(--ytm-c-text) !important;
}
ytmusic-chip-cloud-chip-renderer[is-selected] a {
  background: var(--ytm-c-accent) !important;
  border-color: var(--ytm-c-accent) !important;
  color: var(--ytm-c-on-accent) !important;
}
ytmusic-guide-entry-renderer[active] tp-yt-paper-item {
  background: color-mix(in srgb, var(--ytm-c-accent) 16%, transparent) !important;
  border-radius: 10px !important;
}
#progress-bar {
  --paper-slider-active-color: var(--ytm-c-accent) !important;
  --paper-slider-knob-color: var(--ytm-c-accent-2) !important;
  --paper-slider-container-color: color-mix(in srgb, var(--ytm-c-text) 18%, transparent) !important;
}`;

// A light theme over the blurred cover, which is dark: dark bars and light text
// in the theme's own accent color.
function ytmDarkVersion(theme) {
  const [h, s] = ytmColor.toHsl(ytmColor.parse(theme.accent));
  const shade = (l) => ytmColor.hex(ytmColor.fromHsl(h, Math.min(s, 0.3), l));
  const palette = ytmBuildPalette({
    bg: shade(0.06),
    surface: shade(0.12),
    accent: s < 0.15 ? '#d4d4d8' : theme.accent // black would end up a dull gray
  });
  palette.vars['accent-2'] = palette.vars.accent; // these themes have one accent
  return {
    ...theme,
    isLight: false,
    generated: true,
    darkened: true,
    cssAccent: 'var(--ytm-c-accent)',
    css: `${ytmPaletteVarsCss(palette)}\n${YTM_PALETTE_THEME_CSS}`
  };
}

// Glass surfaces follow the palette's surface color instead of a fixed tint.
const YTM_PALETTE_GLASS_VARS_CSS = `
:root {
  --ytm-glass-surface: color-mix(in srgb, var(--ytm-c-surface) 58%, transparent);
  --ytm-glass-surface-strong: color-mix(in srgb, var(--ytm-c-surface) 82%, transparent);
  --ytm-glass-popup: color-mix(in srgb, var(--ytm-c-surface) 96%, transparent);
  --ytm-glass-border: color-mix(in srgb, var(--ytm-c-text) 13%, transparent);
  --ytm-glass-border-strong: color-mix(in srgb, var(--ytm-c-text) 17%, transparent);
  --ytm-search-bg: color-mix(in srgb, var(--ytm-c-surface) 88%, transparent);
  --ytm-search-border: color-mix(in srgb, var(--ytm-c-text) 20%, transparent);
  --ytm-album-base: var(--ytm-c-bg);
}`;

// Album Palette: on a new song the big surfaces fade to its colors, while
// data-ytm-recolor is on (applyAlbumPalette in art.js). Fading the colors on :root
// instead restyled every element on the page in every frame. The transitions after
// the first two are the ones these parts can have already; leaving one out would
// stop it halfway. The gradient behind the page can only fade by its colors, so
// they are registered as colors.
const YTM_ALBUM_PALETTE_MOTION_CSS = `${YTM_PALETTE_KEYS.map(
  (k) => `@property --ytm-c-${k} {\n  syntax: '<color>';\n  inherits: true;\n  initial-value: #0d0f16;\n}`
).join('\n')}
@media (prefers-reduced-motion: no-preference) {
  html[data-ytm-recolor] :is(ytmusic-nav-bar > .left-content, ytmusic-nav-bar > .right-content, ytmusic-search-box .search-box, ytmusic-guide-renderer, ytmusic-miniplayer, ytmusic-player-bar, #nav-bar-background, #player-bar-background, #mini-guide-background, #side-panel, #ytm-queue-button) {
    transition: background-color 900ms ease, border-color 900ms ease, opacity 200ms ease, transform 300ms ease, bottom 500ms ease, height 200ms ease, width 280ms ease, padding 280ms ease, border-radius 120ms ease, clip-path 280ms ease !important;
  }
  html[data-ytm-recolor]::before {
    transition: ${YTM_PALETTE_KEYS.map((k) => `--ytm-c-${k} 900ms ease`).join(', ')};
  }
}`;
