// Puts the stylesheet together from the parts in styles/, for the chosen theme,
// layout, background and extras. Scoped strictly to https://music.youtube.com/*
//
// The parts are JavaScript strings, not .css files: that way one stylesheet is on
// the page before YouTube Music draws anything, with only what is switched on.
//
// !important only where it is needed: YouTube Music has a rule of its own that
// would win, or sets the same thing from its scripts (sizes, positions). Our own
// --ytm-* variables never need it.

const YTM_DEFAULT_STATE = {
  theme: 'midnight',
  // Used when nothing is stored. New installs get New Glass stored right away
  // (background.js).
  uiMode: 'classic',
  // '' = not chosen yet (falls back to the old ambientBackdrop add-on flag),
  // 'theme' = the theme's own static background, 'album' = blurred cover art.
  background: '',
  pageButton: true,
  // New Glass spacing: 'comfortable' (roomy cards) or 'compact' (uses the width).
  density: 'comfortable',
  customTheme: null,
  addons: {},
  favorites: [],
  customCss: ''
};

// Background source: the theme's gradient or the album art, never both, so a
// theme doesn't tint the art.
function ytmResolveBackground(state) {
  if (state?.background === 'album' || state?.background === 'theme') return state.background;
  return state?.addons?.ambientBackdrop ? 'album' : 'theme';
}

// =========================================================================
// Saved themes: one of the themes above (or three colors of your own) plus CSS,
// under a name. Each is a separate item in storage, because Chrome allows 8 KB
// per item. The name of that item ("saved:...") is also its key as a theme.
// =========================================================================

const YTM_SAVED_PREFIX = 'saved:';
const YTM_SAVED_MAX = 20;
const YTM_SAVED_NAME_MAX = 30;
const YTM_CUSTOM_CSS_MAX = 4000;

// The saved theme behind this key, checked and complete, or null.
function ytmSavedTheme(state, key) {
  if (typeof key !== 'string' || !key.startsWith(YTM_SAVED_PREFIX)) return null;
  const item = state?.[key];
  if (!item || typeof item !== 'object') return null;
  const base = Object.hasOwn(YTM_THEMES, item.base) ? item.base : YTM_DEFAULT_STATE.theme;
  return {
    name: String(item.name || '').trim().slice(0, YTM_SAVED_NAME_MAX) || 'My theme',
    base,
    colors: base === 'custom' ? ytmNormalizeCustomTheme(item.colors) : null,
    css: typeof item.css === 'string' ? item.css.slice(0, YTM_CUSTOM_CSS_MAX) : '',
    at: Number(item.at) || 0
  };
}

function ytmHasTheme(state, key) {
  return Boolean(ytmSavedTheme(state, key) || YTM_THEMES[key]);
}

// Everything in storage, with the defaults filled in. Reads all of it, because
// the names of the saved themes aren't known beforehand.
function ytmReadState(done) {
  chrome.storage.sync.get(null, (stored) => done({ ...YTM_DEFAULT_STATE, ...stored }));
}

// =========================================================================
// Palette engine: the Custom theme (3 picked colors) and the Album Palette
// theme (colors taken from the playing cover) share one template driven by
// --ytm-c-* variables. Contrast is fixed here so any 3 colors stay readable.
// =========================================================================

// Resolves the selected theme to one object, including the generated ones. For
// a saved theme, key and theme are those of the theme it was made from.
function ytmResolveTheme(state) {
  const saved = ytmSavedTheme(state, state?.theme);
  if (saved) return { ...ytmResolveTheme({ theme: saved.base, customTheme: saved.colors }), saved };
  const key = state?.theme && YTM_THEMES[state.theme] ? state.theme : YTM_DEFAULT_STATE.theme;
  const theme = YTM_THEMES[key];
  if (key === 'custom') {
    const custom = ytmNormalizeCustomTheme(state?.customTheme);
    const palette = ytmBuildPalette(custom);
    return {
      key,
      theme: {
        ...theme,
        isLight: palette.isLight,
        accent: palette.vars.accent,
        swatch: `radial-gradient(circle at 25% 20%, ${palette.vars.accent} 0 18%, transparent 46%), linear-gradient(150deg, ${palette.vars.surface}, ${palette.vars.bg})`,
        cssAccent: 'var(--ytm-c-accent)',
        titleFont: custom.font,
        textFont: custom.textFont,
        css: `${ytmPaletteVarsCss(palette)}\n${YTM_PALETTE_THEME_CSS}`
      }
    };
  }
  if (key === 'album') {
    const palette = ytmBuildPalette(YTM_ALBUM_FALLBACK);
    return {
      key,
      theme: {
        ...theme,
        isLight: false,
        cssAccent: 'var(--ytm-c-accent)',
        // art.js sets the live cover colors inline, on top of these.
        css: `${YTM_ALBUM_PALETTE_MOTION_CSS}\n${ytmPaletteVarsCss(palette)}\n${YTM_PALETTE_THEME_CSS}`
      }
    };
  }
  return { key, theme };
}

// The theme as the page shows it. The album background is the same for every
// theme, so a light one turns dark on it.
function ytmPageTheme(state) {
  const resolved = ytmResolveTheme(state);
  if (!resolved.theme.isLight || ytmResolveBackground(state) !== 'album') return resolved;
  return { ...resolved, theme: ytmDarkVersion(resolved.theme) };
}

// The --ytm-* values the stylesheets use, for a dark or a light theme.
function ytmTokensCss(accent, isLight) {
  if (isLight) {
    return `:root {
  --ytm-accent: ${accent};
  --ytm-on-accent: ${ytmInkOn(accent)};
  --ytm-chip-bg: rgba(15, 23, 42, 0.06);
  --ytm-chip-border: rgba(15, 23, 42, 0.14);
  --ytm-sidebar-border: rgba(15, 23, 42, 0.12);
  --ytm-scroll-thumb: rgba(15, 23, 42, 0.24);
  --ytm-scroll-thumb-hover: rgba(15, 23, 42, 0.42);
  --ytm-card-bg: rgba(255, 255, 255, 0.62);
  --ytm-card-border: rgba(15, 23, 42, 0.1);
  --ytm-text-boost: #1e293b;
  --ytm-lyric-dim: 0.7;
  --ytm-glass-surface: rgba(255, 255, 255, 0.62);
  --ytm-glass-surface-strong: rgba(255, 255, 255, 0.8);
  --ytm-glass-border: rgba(15, 23, 42, 0.13);
  --ytm-glass-border-strong: rgba(15, 23, 42, 0.16);
  --ytm-glass-popup: rgba(250, 252, 255, 0.95);
  --ytm-search-bg: rgba(255, 255, 255, 0.9);
  --ytm-search-border: rgba(15, 23, 42, 0.2);
  --ytm-progress-track: rgba(15, 23, 42, 0.2);
  --ytm-glass-panel-shadow: 0 10px 24px rgba(15, 23, 42, 0.08);
  --ytm-glass-shadow: 0 4px 14px rgba(15, 23, 42, 0.07), inset 0 1px 0 rgba(255, 255, 255, 0.6);
}`;
  }
  return `:root {
  --ytm-accent: ${accent};
  --ytm-on-accent: ${ytmInkOn(accent)};
  --ytm-chip-bg: rgba(255, 255, 255, 0.08);
  --ytm-chip-border: rgba(255, 255, 255, 0.14);
  --ytm-sidebar-border: rgba(255, 255, 255, 0.12);
  --ytm-scroll-thumb: rgba(255, 255, 255, 0.24);
  --ytm-scroll-thumb-hover: rgba(255, 255, 255, 0.42);
  --ytm-card-bg: rgba(255, 255, 255, 0.045);
  --ytm-card-border: rgba(255, 255, 255, 0.09);
  --ytm-text-boost: #cbd5e1;
  --ytm-glass-surface: rgba(18, 24, 38, 0.42);
  --ytm-glass-surface-strong: rgba(14, 19, 32, 0.68);
  --ytm-glass-border: rgba(255, 255, 255, 0.14);
  --ytm-glass-border-strong: rgba(255, 255, 255, 0.18);
  --ytm-glass-popup: rgba(12, 16, 26, 0.93);
  --ytm-search-bg: rgba(14, 18, 30, 0.74);
  --ytm-search-border: rgba(255, 255, 255, 0.24);
  --ytm-progress-track: rgba(255, 255, 255, 0.22);
  --ytm-glass-shadow: 0 4px 14px rgba(0, 0, 0, 0.18), inset 0 1px 0 rgba(255, 255, 255, 0.1);
}`;
}

function buildYtmCss(state) {
  const { key: themeKey, theme: resolvedTheme } = ytmPageTheme(state);
  const uiMode = state?.uiMode === 'glass' ? 'glass' : 'classic';
  const addons = state?.addons || {};
  const isAddonActive = (key) => !ytmAddonPausedReason(key, { ...state, uiMode }) && ytmAddonOn(state, key);
  const hasEnabledAddon = Object.keys(YTM_ADDONS).some((key) => !YTM_ADDONS[key].scriptOnly && isAddonActive(key));
  const useAlbumBackground = ytmResolveBackground(state) === 'album';
  const parts = [];

  if (themeKey !== 'off') {
    const theme = resolvedTheme;
    const accent = theme.cssAccent || theme.accent || '#38bdf8';
    const isLight = Boolean(theme.isLight);
    parts.push(ytmTokensCss(accent, isLight));
    if (theme.generated) parts.push(YTM_PALETTE_GLASS_VARS_CSS);
    parts.push(YTM_FAST_SCROLL_CSS, YTM_BASE_CSS);
    if (uiMode === 'glass') parts.push(YTM_CHIP_CSS);
    parts.push(promoteThemeBackgroundCss(theme.css, isLight));
    if (isLight) parts.push(YTM_LIGHT_TEXT_CSS);
    if (theme.titleFont || theme.textFont) parts.push(ytmFontsCss(theme.titleFont, theme.textFont));
  } else if (uiMode === 'glass' || hasEnabledAddon || useAlbumBackground) {
    parts.push(ytmTokensCss('#ff0033', false));
    parts.push(YTM_FAST_SCROLL_CSS);
    if (uiMode === 'glass') parts.push(YTM_CHIP_CSS);
  }

  if (useAlbumBackground) {
    if (themeKey === 'off') parts.push(YTM_SURFACE_RESET_CSS);
    parts.push(YTM_ALBUM_BACKDROP_CSS);
    // Palette themes tint the cover art with their own background color, so
    // the art and the palette read as one look instead of two.
    if (resolvedTheme.generated && !resolvedTheme.darkened) parts.push(YTM_ALBUM_PALETTE_TINT_CSS);
  }

  if (uiMode === 'glass') {
    parts.push(YTM_GLASS_CSS);
    if (state?.density === 'compact') parts.push(YTM_GLASS_COMPACT_CSS);
  }

  if (useAlbumBackground || isAddonActive('cinemaMode')) parts.push(ytmGrainCss(useAlbumBackground));

  for (const [key, addon] of Object.entries(YTM_ADDONS)) {
    if (isAddonActive(key)) {
      parts.push(addon.css);
    }
  }
  if (uiMode === 'glass' && isAddonActive('immersivePlayer')) parts.push(YTM_IMMERSIVE_GLASS_CSS);

  return parts.join('\n');
}

// The CSS saved with the theme, and the user's own. Each is a style sheet of its
// own, so a missing } in one can't swallow the other. Behind a rule of ours,
// however empty, @import does nothing: pasted CSS could otherwise bring in a
// sheet that its owner can change later.
function ytmPastedCss(state) {
  return [ytmPageTheme(state).saved?.css, state?.customCss].map((css) => (typeof css === 'string' && css.trim() ? `:root {}\n${css.trim()}` : ''));
}
