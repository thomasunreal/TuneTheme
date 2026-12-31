// The themes themselves and the groups they are shown in.
// Loaded before themes.js, which puts the stylesheet together.

const YTM_CATEGORIES = [
  {
    id: 'yours',
    name: 'My Themes',
    subcategories: [{ id: 'yours-all', name: 'My Themes' }]
  },
  {
    id: 'glass',
    name: 'Glass & Atmospheric',
    subcategories: [
      { id: 'night-space', name: 'Night & Deep Space' },
      { id: 'warm-cozy', name: 'Warm & Cozy' },
      { id: 'nature-organic', name: 'Nature & Organic' }
    ]
  },
  {
    id: 'dev-palettes',
    name: 'Dev & Editor Palettes',
    subcategories: [
      { id: 'catppuccin-family', name: 'Catppuccin Family' },
      { id: 'classic-ides', name: 'Classic Dark IDEs' },
      { id: 'modern-dev', name: 'Modern Dev Favorites' }
    ]
  },
  {
    id: 'neon-scifi',
    name: 'Neon & Sci-Fi',
    subcategories: [
      { id: 'synthwave-retro', name: 'Synthwave & Retrowave' },
      { id: 'cyber-arcade', name: 'Cyber & Arcade' }
    ]
  },
  {
    id: 'retro-craft',
    name: 'Retro & Craft',
    subcategories: [
      { id: 'terminals-tech', name: 'Terminals & Technical' },
      { id: 'analog-lounge', name: 'Analog & Lounge' },
      { id: 'gaming-pixel', name: 'Gaming & Pixel' }
    ]
  },
  {
    id: 'minimal-mono',
    name: 'Minimal & Monochrome',
    subcategories: [
      { id: 'true-dark', name: 'True Dark & OLED' },
      { id: 'brutalist-editorial', name: 'Brutalist & Editorial' }
    ]
  },
  {
    id: 'light-pastel',
    name: 'Light & Pastel',
    subcategories: [
      { id: 'crisp-airy', name: 'Crisp & Airy' },
      { id: 'soft-pastels', name: 'Soft Pastels' }
    ]
  },
  {
    id: 'aesthetic-seasonal',
    name: 'Aesthetic & Seasonal',
    subcategories: [
      { id: 'seasons-weather', name: 'Seasons & Weather' },
      { id: 'gemstones-luxury', name: 'Gemstones & Luxury' }
    ]
  }
];

function createDarkThemeCss({
  bg,
  navBg,
  navBorder,
  guideBg,
  guideBorder,
  playerBg,
  playerBorder,
  accent,
  knob,
  progressBg,
  blur = '20px',
  saturate = '140%',
  navShadow,
  playerShadow,
  bodyFont,
  bodyColor,
  searchBg,
  searchBorder,
  chipBg,
  chipBorder,
  chipColor,
  chipSelectedBg,
  chipSelectedText,
  sidebarActiveBg,
  sidebarActiveBorder,
  extraCss = ''
}) {
  const useBlur = Boolean(blur && blur !== 'none');
  const navBackdrop = useBlur
    ? `\n  backdrop-filter: blur(${blur}) saturate(${saturate}) !important;`
    : '';
  const guideBackdrop = useBlur
    ? `\n  backdrop-filter: blur(${blur === '20px' ? '18px' : blur}) !important;`
    : '';
  const playerBackdrop = useBlur
    ? `\n  backdrop-filter: blur(24px) saturate(${saturate}) !important;`
    : '';
  const knobColor = knob || accent;

  const blocks = [
    `html,
body {
  background: ${bg} !important;${bodyFont ? `\n  font-family: ${bodyFont} !important;` : ''}${bodyColor ? `\n  color: ${bodyColor} !important;` : ''}
}`,
    `#nav-bar-background {
  background: ${navBg} !important;${navBackdrop}
  border-bottom: ${navBorder} !important;${navShadow ? `\n  box-shadow: ${navShadow} !important;` : ''}
}`,
    `ytmusic-guide-renderer,
#mini-guide-background {
  background: ${guideBg} !important;${guideBackdrop}
  border-right: ${guideBorder} !important;
}`,
    `#player-bar-background {
  background: ${playerBg} !important;${playerBackdrop}
  border-top: ${playerBorder};${playerShadow ? `\n  box-shadow: ${playerShadow} !important;` : ''}
}`
  ];

  if (searchBg || searchBorder) {
    blocks.push(`ytmusic-search-box .search-box {${searchBg ? `\n  background: ${searchBg} !important;` : ''}${searchBorder ? `\n  border: ${searchBorder} !important;` : ''}
}`);
  }

  if (chipBg || chipBorder || chipColor) {
    blocks.push(`ytmusic-chip-cloud-chip-renderer a {${chipBg ? `\n  background: ${chipBg} !important;` : ''}${chipBorder ? `\n  border: ${chipBorder} !important;` : ''}${chipColor ? `\n  color: ${chipColor} !important;` : ''}
}`);
  }

  if (chipSelectedBg || chipSelectedText) {
    blocks.push(`ytmusic-chip-cloud-chip-renderer[is-selected] a {${chipSelectedBg ? `\n  background: ${chipSelectedBg} !important;` : ''}${chipSelectedText ? `\n  color: ${chipSelectedText} !important;` : ''}
}`);
  }

  if (sidebarActiveBg || sidebarActiveBorder) {
    blocks.push(`ytmusic-guide-entry-renderer[active] tp-yt-paper-item {${sidebarActiveBg ? `\n  background: ${sidebarActiveBg} !important;` : ''}${sidebarActiveBorder ? `\n  border-left: ${sidebarActiveBorder} !important;` : ''}
}`);
  }

  blocks.push(`#progress-bar {
  --paper-slider-active-color: ${accent} !important;
  --paper-slider-knob-color: ${knobColor} !important;${progressBg ? `\n  --paper-slider-container-color: ${progressBg} !important;` : ''}
}`);

  if (extraCss.trim()) {
    blocks.push(extraCss.trim());
  }

  return blocks.join('\n');
}

function createLightThemeCss({
  bg,
  navBg,
  navBorder,
  guideBg,
  guideBorder,
  playerBg,
  playerBorder,
  textPrimary,
  textSecondary,
  accent,
  knob,
  progressBg = 'rgba(15, 23, 42, 0.16)',
  searchBg = 'rgba(255, 255, 255, 0.88)',
  searchBorder = '1px solid rgba(15, 23, 42, 0.14)',
  chipBg = 'rgba(255, 255, 255, 0.8)',
  chipBorder = '1px solid rgba(15, 23, 42, 0.12)',
  chipSelectedBg,
  chipSelectedText = '#ffffff',
  sidebarActiveBg,
  cardShadow = '0 8px 20px rgba(15, 23, 42, 0.12)',
  blur = '20px',
  saturate = '145%',
  extraCss = ''
}) {
  const useBlur = Boolean(blur && blur !== 'none');
  const knobColor = knob || accent;
  const selBg = chipSelectedBg || accent;
  const activeBg = sidebarActiveBg || `color-mix(in srgb, ${accent} 14%, transparent)`;

  return `:root {
  --ytmusic-text-primary: ${textPrimary} !important;
  --ytmusic-text-secondary: ${textSecondary} !important;
  --yt-spec-text-primary: ${textPrimary} !important;
  --yt-spec-text-secondary: ${textSecondary} !important;
  --yt-spec-icon-active-other: ${textPrimary} !important;
  --yt-spec-icon-inactive: ${textSecondary} !important;
  --yt-spec-brand-button-background: ${accent} !important;
}
html,
body {
  background: ${bg} !important;
  color: ${textPrimary} !important;
}
#nav-bar-background {
  background: ${navBg} !important;${useBlur ? `\n  backdrop-filter: blur(${blur}) saturate(${saturate}) !important;` : ''}
  border-bottom: ${navBorder} !important;
}
ytmusic-guide-renderer,
#mini-guide-background {
  background: ${guideBg} !important;${useBlur ? `\n  backdrop-filter: blur(18px) !important;` : ''}
  border-right: ${guideBorder} !important;
}
#player-bar-background {
  background: ${playerBg} !important;${useBlur ? `\n  backdrop-filter: blur(24px) saturate(${saturate}) !important;` : ''}
  border-top: ${playerBorder};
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
  color: ${textPrimary} !important;
  fill: ${textPrimary} !important;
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
  color: ${textSecondary} !important;
}
ytmusic-search-box .search-box {
  background: ${searchBg} !important;
  border: ${searchBorder} !important;
  box-shadow: 0 2px 10px rgba(15, 23, 42, 0.06);
}
ytmusic-search-box input {
  color: ${textPrimary} !important;
}
ytmusic-chip-cloud-chip-renderer a {
  background: ${chipBg} !important;
  border: ${chipBorder} !important;
  color: ${textPrimary} !important;
}
ytmusic-chip-cloud-chip-renderer[is-selected] a {
  background: ${selBg} !important;
  color: ${chipSelectedText} !important;
}
ytmusic-guide-entry-renderer[active] tp-yt-paper-item {
  background: ${activeBg} !important;
  border-radius: 10px !important;
}
ytmusic-two-row-item-renderer .image-wrapper {
  box-shadow: ${cardShadow} !important;
}
#progress-bar {
  --paper-slider-active-color: ${accent} !important;
  --paper-slider-knob-color: ${knobColor} !important;
  --paper-slider-container-color: ${progressBg} !important;
}${extraCss.trim() ? `\n${extraCss.trim()}` : ''}`;
}

// lookalikeOf: hard to tell apart from that theme, so it isn't listed. It still
// works, shows up in a search, and stays listed for whoever uses or starred it.
const YTM_THEMES = {
  off: {
    name: 'Off (Default)',
    category: null,
    subcategory: null,
    swatch: 'linear-gradient(135deg, #27272a, #09090b)',
    accent: '#ef4444',
    tags: ['default', 'reset', 'none'],
    css: ''
  },

  // Generated themes: their CSS is built in buildYtmCss() from the shared
  // palette template (see ytmResolveTheme), not stored here.
  custom: {
    name: 'Custom',
    category: 'yours',
    subcategory: 'yours-all',
    generated: true,
    swatch: 'linear-gradient(135deg, #1a2238, #0b1020)',
    accent: '#38bdf8',
    tags: ['custom', 'builder', 'my', 'own', 'colors', 'diy'],
    css: ''
  },
  album: {
    name: 'Album Palette',
    category: 'yours',
    subcategory: 'yours-all',
    generated: true,
    live: true,
    swatch: 'conic-gradient(from 210deg, #f472b6, #a78bfa, #38bdf8, #34d399, #fbbf24, #f472b6)',
    accent: '#a78bfa',
    tags: ['album', 'cover', 'art', 'dynamic', 'auto', 'palette', 'live', 'song'],
    css: ''
  },

  // =========================================================================
  // 1. Glass & Atmospheric
  // =========================================================================
  // -- Night & Deep Space --
  midnight: {
    name: 'Midnight Glass',
    category: 'glass',
    subcategory: 'night-space',
    swatch: 'radial-gradient(circle at 20% 20%, #312e81, #0f172a 55%, #020617)',
    accent: '#38bdf8',
    tags: ['glass', 'dark', 'blue', 'indigo', 'default', 'frost'],
    css: `
html,
body {
  background: radial-gradient(circle at 15% 15%, #312e81 0%, #0f172a 45%, #020617 100%) fixed !important;
}
#nav-bar-background {
  background: rgba(15, 23, 42, 0.35) !important;
  backdrop-filter: blur(20px) saturate(140%) !important;
  border-bottom: 1px solid rgba(148, 163, 184, 0.14) !important;
}
ytmusic-guide-renderer,
#mini-guide-background {
  background: rgba(15, 23, 42, 0.28) !important;
  backdrop-filter: blur(18px) !important;
  border-right: 1px solid rgba(148, 163, 184, 0.12) !important;
}
#player-bar-background {
  background: rgba(15, 23, 42, 0.55) !important;
  backdrop-filter: blur(24px) saturate(140%) !important;
  border-top: 1px solid rgba(148, 163, 184, 0.16);
}
#progress-bar {
  --paper-slider-active-color: #38bdf8 !important;
  --paper-slider-knob-color: #38bdf8 !important;
}`
  },
  aurora: {
    name: 'Northern Aurora',
    category: 'glass',
    subcategory: 'night-space',
    swatch: 'linear-gradient(135deg, #064e3b 0%, #0f172a 50%, #4c1d95 100%)',
    accent: '#2dd4bf',
    tags: ['aurora', 'teal', 'violet', 'space', 'northern', 'glass'],
    css: `
html,
body {
  background:
    radial-gradient(ellipse at 20% 0%, rgba(45, 212, 191, 0.28) 0%, transparent 48%),
    radial-gradient(ellipse at 80% 15%, rgba(167, 139, 250, 0.28) 0%, transparent 50%),
    radial-gradient(ellipse at 50% 100%, rgba(56, 189, 248, 0.16) 0%, transparent 50%),
    #050a14 fixed !important;
}
#nav-bar-background {
  background: rgba(5, 10, 20, 0.42) !important;
  backdrop-filter: blur(22px) saturate(150%) !important;
  border-bottom: 1px solid rgba(45, 212, 191, 0.18) !important;
}
ytmusic-guide-renderer,
#mini-guide-background {
  background: rgba(5, 10, 20, 0.34) !important;
  backdrop-filter: blur(20px) !important;
  border-right: 1px solid rgba(167, 139, 250, 0.16) !important;
}
#player-bar-background {
  background: rgba(5, 10, 20, 0.62) !important;
  backdrop-filter: blur(26px) saturate(150%) !important;
  border-top: 1px solid rgba(45, 212, 191, 0.22);
}
#progress-bar {
  --paper-slider-active-color: #2dd4bf !important;
  --paper-slider-knob-color: #a78bfa !important;
}`
  },
  nebula: {
    name: 'Cosmic Nebula',
    category: 'glass',
    subcategory: 'night-space',
    swatch: 'radial-gradient(circle at 25% 25%, #c084fc, #3b0764 52%, #090418)',
    accent: '#c084fc',
    tags: ['space', 'galaxy', 'purple', 'violet', 'magenta', 'cosmic', 'glass'],
    css: createDarkThemeCss({
      bg: `radial-gradient(circle at 18% 12%, rgba(192, 132, 252, 0.28) 0%, transparent 44%),
    radial-gradient(circle at 82% 28%, rgba(236, 72, 153, 0.22) 0%, transparent 46%),
    radial-gradient(circle at 52% 95%, rgba(56, 189, 248, 0.18) 0%, transparent 50%),
    linear-gradient(165deg, #120624 0%, #090418 55%, #04030d 100%) fixed`,
      navBg: 'rgba(14, 6, 32, 0.48)',
      navBorder: '1px solid rgba(192, 132, 252, 0.2)',
      guideBg: 'rgba(12, 5, 26, 0.4)',
      guideBorder: '1px solid rgba(236, 72, 153, 0.14)',
      playerBg: 'rgba(10, 4, 22, 0.68)',
      playerBorder: '1px solid rgba(192, 132, 252, 0.24)',
      accent: '#c084fc',
      knob: '#f472b6',
      blur: '22px',
      saturate: '150%'
    })
  },
  eclipse: {
    name: 'Solar Eclipse',
    category: 'glass',
    subcategory: 'night-space',
    swatch: 'radial-gradient(circle at 50% 42%, #09090b 32%, #f59e0b 52%, #0c0a09 85%)',
    accent: '#f59e0b',
    tags: ['eclipse', 'gold', 'amber', 'corona', 'space', 'obsidian', 'glass'],
    css: createDarkThemeCss({
      bg: `radial-gradient(circle at 75% 18%, rgba(245, 158, 11, 0.2) 0%, rgba(234, 88, 12, 0.08) 28%, transparent 54%),
    radial-gradient(circle at 20% 85%, rgba(251, 146, 60, 0.12) 0%, transparent 45%),
    linear-gradient(180deg, #0b0a09 0%, #050506 100%) fixed`,
      navBg: 'rgba(12, 10, 9, 0.56)',
      navBorder: '1px solid rgba(245, 158, 11, 0.18)',
      guideBg: 'rgba(10, 8, 7, 0.52)',
      guideBorder: '1px solid rgba(251, 146, 60, 0.14)',
      playerBg: 'rgba(8, 7, 6, 0.78)',
      playerBorder: '1px solid rgba(245, 158, 11, 0.28)',
      accent: '#f59e0b',
      knob: '#fb923c',
      blur: '20px',
      saturate: '135%',
      playerShadow: '0 -4px 28px rgba(245, 158, 11, 0.1)'
    })
  },
  abyss: {
    name: 'Deep Abyss',
    category: 'glass',
    subcategory: 'night-space',
    swatch: 'radial-gradient(circle at 80% 20%, #0891b2, #041d2e 55%, #020c14)',
    accent: '#06b6d4',
    tags: ['ocean', 'deep', 'cyan', 'teal', 'trench', 'bioluminescent', 'glass'],
    css: createDarkThemeCss({
      bg: `radial-gradient(circle at 82% 16%, rgba(6, 182, 212, 0.24) 0%, transparent 45%),
    radial-gradient(circle at 14% 88%, rgba(14, 116, 144, 0.22) 0%, transparent 50%),
    linear-gradient(180deg, #041724 0%, #020c14 60%, #01060b 100%) fixed`,
      navBg: 'rgba(2, 14, 24, 0.52)',
      navBorder: '1px solid rgba(6, 182, 212, 0.18)',
      guideBg: 'rgba(2, 12, 20, 0.45)',
      guideBorder: '1px solid rgba(6, 182, 212, 0.12)',
      playerBg: 'rgba(1, 9, 16, 0.72)',
      playerBorder: '1px solid rgba(6, 182, 212, 0.24)',
      accent: '#06b6d4',
      knob: '#67e8f9',
      blur: '20px',
      saturate: '145%'
    })
  },

  // -- Warm & Cozy --
  amber: {
    name: 'Sunset Amber',
    category: 'glass',
    subcategory: 'warm-cozy',
    swatch: 'radial-gradient(circle at 20% 20%, #c2410c, #1c120d 55%, #0c0907)',
    accent: '#f59e0b',
    tags: ['warm', 'cozy', 'orange', 'amber', 'sunset', 'glass'],
    css: `
html,
body {
  background: radial-gradient(circle at 15% 15%, #7c2d12 0%, #1c120d 45%, #0c0907 100%) fixed !important;
}
#nav-bar-background {
  background: rgba(28, 18, 13, 0.42) !important;
  backdrop-filter: blur(20px) saturate(140%) !important;
  border-bottom: 1px solid rgba(251, 191, 36, 0.12) !important;
}
ytmusic-guide-renderer,
#mini-guide-background {
  background: rgba(24, 15, 11, 0.34) !important;
  backdrop-filter: blur(18px) !important;
  border-right: 1px solid rgba(251, 191, 36, 0.1) !important;
}
#player-bar-background {
  background: rgba(18, 12, 9, 0.62) !important;
  backdrop-filter: blur(24px) saturate(140%) !important;
  border-top: 1px solid rgba(245, 158, 11, 0.18);
}
#progress-bar {
  --paper-slider-active-color: #f59e0b !important;
  --paper-slider-knob-color: #f59e0b !important;
}`
  },
  rose: {
    name: 'Rosé Noir',
    category: 'glass',
    subcategory: 'warm-cozy',
    swatch: 'radial-gradient(circle at 18% 20%, #be185d, #1f1120 55%, #0b070d)',
    accent: '#f472b6',
    tags: ['pink', 'rose', 'noir', 'romantic', 'warm', 'glass'],
    css: `
html,
body {
  background: radial-gradient(circle at 12% 20%, #831843 0%, #1f1120 46%, #0b070d 100%) fixed !important;
}
#nav-bar-background {
  background: rgba(31, 17, 32, 0.45) !important;
  backdrop-filter: blur(20px) saturate(140%) !important;
  border-bottom: 1px solid rgba(244, 114, 182, 0.14) !important;
}
ytmusic-guide-renderer,
#mini-guide-background {
  background: rgba(25, 13, 27, 0.35) !important;
  backdrop-filter: blur(18px) !important;
  border-right: 1px solid rgba(244, 114, 182, 0.1) !important;
}
#player-bar-background {
  background: rgba(15, 9, 18, 0.65) !important;
  backdrop-filter: blur(24px) saturate(140%) !important;
  border-top: 1px solid rgba(244, 114, 182, 0.2);
}
#progress-bar {
  --paper-slider-active-color: #f472b6 !important;
  --paper-slider-knob-color: #f472b6 !important;
}`
  },
  velvet: {
    name: 'Crimson Velvet',
    category: 'glass',
    subcategory: 'warm-cozy',
    swatch: 'radial-gradient(circle at 20% 20%, #9f1239, #2a0812 55%, #0c0407)',
    accent: '#f43f5e',
    tags: ['crimson', 'red', 'wine', 'burgundy', 'velvet', 'warm', 'glass'],
    css: createDarkThemeCss({
      bg: `radial-gradient(circle at 18% 12%, rgba(190, 18, 60, 0.34) 0%, transparent 48%),
    radial-gradient(circle at 86% 86%, rgba(136, 19, 55, 0.26) 0%, transparent 48%),
    linear-gradient(160deg, #2a0812 0%, #16050a 56%, #0c0407 100%) fixed`,
      navBg: 'rgba(34, 8, 16, 0.5)',
      navBorder: '1px solid rgba(244, 63, 94, 0.18)',
      guideBg: 'rgba(26, 6, 12, 0.42)',
      guideBorder: '1px solid rgba(244, 63, 94, 0.12)',
      playerBg: 'rgba(18, 5, 9, 0.72)',
      playerBorder: '1px solid rgba(244, 63, 94, 0.24)',
      accent: '#f43f5e',
      knob: '#fda4af',
      blur: '20px',
      saturate: '140%'
    })
  },
  terracotta: {
    name: 'Desert Dusk',
    category: 'glass',
    subcategory: 'warm-cozy',
    swatch: 'radial-gradient(circle at 22% 20%, #c2410c, #4a1d12 52%, #1a0e0a)',
    accent: '#fb7185',
    tags: ['terracotta', 'desert', 'clay', 'rust', 'warm', 'dusk', 'cozy'],
    css: createDarkThemeCss({
      bg: `radial-gradient(circle at 15% 18%, rgba(234, 88, 12, 0.28) 0%, transparent 48%),
    radial-gradient(circle at 85% 82%, rgba(251, 113, 133, 0.18) 0%, transparent 50%),
    linear-gradient(160deg, #3b1810 0%, #1a0e0a 58%, #100806 100%) fixed`,
      navBg: 'rgba(36, 17, 12, 0.48)',
      navBorder: '1px solid rgba(251, 146, 60, 0.18)',
      guideBg: 'rgba(28, 14, 10, 0.4)',
      guideBorder: '1px solid rgba(251, 113, 133, 0.12)',
      playerBg: 'rgba(20, 10, 8, 0.68)',
      playerBorder: '1px solid rgba(234, 88, 12, 0.24)',
      accent: '#fb7185',
      knob: '#fb923c',
      blur: '20px',
      saturate: '135%'
    })
  },
  honey: {
    name: 'Golden Honey',
    category: 'glass',
    subcategory: 'warm-cozy',
    swatch: 'radial-gradient(circle at 20% 20%, #d97706, #291c0d 55%, #120c06)',
    accent: '#fbbf24',
    tags: ['gold', 'honey', 'yellow', 'warm', 'cozy', 'walnut', 'glass'],
    css: createDarkThemeCss({
      bg: `radial-gradient(circle at 20% 10%, rgba(251, 191, 36, 0.2) 0%, transparent 46%),
    radial-gradient(circle at 85% 88%, rgba(180, 83, 9, 0.28) 0%, transparent 50%),
    linear-gradient(160deg, #24180b 0%, #160f07 58%, #0d0804 100%) fixed`,
      navBg: 'rgba(30, 20, 10, 0.5)',
      navBorder: '1px solid rgba(251, 191, 36, 0.18)',
      guideBg: 'rgba(24, 16, 8, 0.42)',
      guideBorder: '1px solid rgba(251, 191, 36, 0.12)',
      playerBg: 'rgba(18, 12, 6, 0.72)',
      playerBorder: '1px solid rgba(251, 191, 36, 0.26)',
      accent: '#fbbf24',
      knob: '#fde68a',
      blur: '20px',
      saturate: '135%'
    })
  },

  // -- Nature & Organic --
  emerald: {
    name: 'Emerald Forest',
    category: 'glass',
    subcategory: 'nature-organic',
    swatch: 'radial-gradient(circle at 80% 15%, #059669, #06211a 55%, #030d0a)',
    accent: '#34d399',
    tags: ['green', 'emerald', 'forest', 'nature', 'glass'],
    css: `
html,
body {
  background: radial-gradient(circle at 80% 10%, #065f46 0%, #06211a 45%, #030d0a 100%) fixed !important;
}
#nav-bar-background {
  background: rgba(6, 33, 26, 0.42) !important;
  backdrop-filter: blur(20px) saturate(135%) !important;
  border-bottom: 1px solid rgba(52, 211, 153, 0.12) !important;
}
ytmusic-guide-renderer,
#mini-guide-background {
  background: rgba(6, 33, 26, 0.32) !important;
  backdrop-filter: blur(18px) !important;
  border-right: 1px solid rgba(52, 211, 153, 0.1) !important;
}
#player-bar-background {
  background: rgba(3, 18, 14, 0.65) !important;
  backdrop-filter: blur(24px) saturate(135%) !important;
  border-top: 1px solid rgba(52, 211, 153, 0.18);
}
#progress-bar {
  --paper-slider-active-color: #34d399 !important;
  --paper-slider-knob-color: #34d399 !important;
}`
  },
  moss: {
    name: 'Misty Pine',
    category: 'glass',
    subcategory: 'nature-organic',
    swatch: 'radial-gradient(circle at 25% 15%, #1b382e, #0c1d18 58%, #07110e)',
    accent: '#86efac',
    tags: ['pine', 'sage', 'moss', 'woodland', 'green', 'calm', 'nature'],
    css: createDarkThemeCss({
      bg: `radial-gradient(circle at 20% 8%, rgba(134, 239, 172, 0.14) 0%, transparent 45%),
    radial-gradient(circle at 80% 85%, rgba(27, 56, 46, 0.55) 0%, transparent 50%),
    linear-gradient(160deg, #132822 0%, #0c1d18 55%, #07110e 100%) fixed`,
      navBg: 'rgba(12, 29, 24, 0.5)',
      navBorder: '1px solid rgba(134, 239, 172, 0.14)',
      guideBg: 'rgba(10, 24, 20, 0.42)',
      guideBorder: '1px solid rgba(134, 239, 172, 0.1)',
      playerBg: 'rgba(7, 17, 14, 0.72)',
      playerBorder: '1px solid rgba(134, 239, 172, 0.2)',
      accent: '#86efac',
      knob: '#bbf7d0',
      blur: '20px',
      saturate: '130%'
    })
  },
  ocean: {
    name: 'Pacific Drift',
    category: 'glass',
    subcategory: 'nature-organic',
    swatch: 'radial-gradient(circle at 18% 20%, #0d9488, #042f2e 52%, #061826)',
    accent: '#22d3ee',
    tags: ['ocean', 'sea', 'pacific', 'teal', 'turquoise', 'nature', 'glass'],
    css: createDarkThemeCss({
      bg: `radial-gradient(circle at 15% 15%, rgba(13, 148, 136, 0.34) 0%, transparent 46%),
    radial-gradient(circle at 85% 88%, rgba(34, 211, 238, 0.18) 0%, transparent 48%),
    linear-gradient(160deg, #042f2e 0%, #061f2b 52%, #04121d 100%) fixed`,
      navBg: 'rgba(4, 34, 38, 0.46)',
      navBorder: '1px solid rgba(34, 211, 238, 0.18)',
      guideBg: 'rgba(4, 26, 32, 0.38)',
      guideBorder: '1px solid rgba(45, 212, 191, 0.12)',
      playerBg: 'rgba(3, 18, 25, 0.7)',
      playerBorder: '1px solid rgba(34, 211, 238, 0.24)',
      accent: '#22d3ee',
      knob: '#5eead4',
      blur: '20px',
      saturate: '140%'
    })
  },
  sakuraNight: {
    name: 'Midnight Sakura',
    category: 'glass',
    subcategory: 'nature-organic',
    swatch: 'radial-gradient(circle at 20% 20%, #f9a8d4, #281b3d 52%, #131126)',
    accent: '#f9a8d4',
    tags: ['sakura', 'cherry', 'blossom', 'japan', 'pink', 'night', 'nature'],
    css: createDarkThemeCss({
      bg: `radial-gradient(circle at 18% 12%, rgba(249, 168, 212, 0.22) 0%, transparent 44%),
    radial-gradient(circle at 84% 88%, rgba(167, 139, 250, 0.2) 0%, transparent 48%),
    linear-gradient(160deg, #1d1633 0%, #131126 58%, #0b0a18 100%) fixed`,
      navBg: 'rgba(22, 18, 42, 0.5)',
      navBorder: '1px solid rgba(249, 168, 212, 0.18)',
      guideBg: 'rgba(19, 16, 36, 0.42)',
      guideBorder: '1px solid rgba(249, 168, 212, 0.12)',
      playerBg: 'rgba(13, 11, 26, 0.72)',
      playerBorder: '1px solid rgba(249, 168, 212, 0.24)',
      accent: '#f9a8d4',
      knob: '#fbcfe8',
      blur: '22px',
      saturate: '140%'
    })
  },

  // =========================================================================
  // 2. Dev & Editor Palettes
  // =========================================================================
  // -- Catppuccin Family --
  catppuccin: {
    name: 'Catppuccin Mocha',
    category: 'dev-palettes',
    subcategory: 'catppuccin-family',
    swatch: 'radial-gradient(circle at 20% 20%, #cba6f7, #1e1e2e 55%, #11111b)',
    accent: '#cba6f7',
    tags: ['catppuccin', 'mocha', 'purple', 'lavender', 'dev', 'editor', 'ide'],
    css: `
html,
body {
  background: radial-gradient(circle at 20% 10%, #313244 0%, #1e1e2e 48%, #11111b 100%) fixed !important;
}
#nav-bar-background {
  background: rgba(24, 24, 37, 0.52) !important;
  backdrop-filter: blur(20px) saturate(130%) !important;
  border-bottom: 1px solid rgba(205, 214, 244, 0.1) !important;
}
ytmusic-guide-renderer,
#mini-guide-background {
  background: rgba(24, 24, 37, 0.42) !important;
  backdrop-filter: blur(18px) !important;
  border-right: 1px solid rgba(205, 214, 244, 0.08) !important;
}
#player-bar-background {
  background: rgba(17, 17, 27, 0.7) !important;
  backdrop-filter: blur(24px) saturate(130%) !important;
  border-top: 1px solid rgba(203, 166, 247, 0.18);
}
#progress-bar {
  --paper-slider-active-color: #cba6f7 !important;
  --paper-slider-knob-color: #cba6f7 !important;
}`
  },
  catppuccinMacchiato: {
    lookalikeOf: 'catppuccin',
    name: 'Catppuccin Macchiato',
    category: 'dev-palettes',
    subcategory: 'catppuccin-family',
    swatch: 'radial-gradient(circle at 20% 20%, #b7bdf8, #24273a 55%, #181926)',
    accent: '#b7bdf8',
    tags: ['catppuccin', 'macchiato', 'lavender', 'blue', 'dev', 'editor'],
    css: createDarkThemeCss({
      bg: 'radial-gradient(circle at 20% 12%, #363a4f 0%, #24273a 50%, #181926 100%) fixed',
      navBg: 'rgba(30, 32, 48, 0.56)',
      navBorder: '1px solid rgba(202, 211, 245, 0.12)',
      guideBg: 'rgba(30, 32, 48, 0.46)',
      guideBorder: '1px solid rgba(202, 211, 245, 0.09)',
      playerBg: 'rgba(24, 25, 38, 0.74)',
      playerBorder: '1px solid rgba(183, 189, 248, 0.2)',
      accent: '#b7bdf8',
      knob: '#c6a0f6',
      blur: '20px',
      saturate: '130%',
      sidebarActiveBg: 'rgba(183, 189, 248, 0.14)'
    })
  },
  catppuccinFrappe: {
    lookalikeOf: 'nord',
    name: 'Catppuccin Frappé',
    category: 'dev-palettes',
    subcategory: 'catppuccin-family',
    swatch: 'radial-gradient(circle at 20% 20%, #85c1dc, #303446 55%, #232634)',
    accent: '#85c1dc',
    tags: ['catppuccin', 'frappe', 'sapphire', 'blue', 'dev', 'editor'],
    css: createDarkThemeCss({
      bg: 'radial-gradient(circle at 18% 12%, #414559 0%, #303446 52%, #232634 100%) fixed',
      navBg: 'rgba(41, 44, 60, 0.6)',
      navBorder: '1px solid rgba(198, 208, 245, 0.12)',
      guideBg: 'rgba(41, 44, 60, 0.5)',
      guideBorder: '1px solid rgba(198, 208, 245, 0.1)',
      playerBg: 'rgba(35, 38, 52, 0.76)',
      playerBorder: '1px solid rgba(133, 193, 220, 0.22)',
      accent: '#85c1dc',
      knob: '#babbf1',
      blur: '20px',
      saturate: '130%',
      sidebarActiveBg: 'rgba(133, 193, 220, 0.14)'
    })
  },
  catppuccinLatte: {
    name: 'Catppuccin Latte',
    category: 'dev-palettes',
    subcategory: 'catppuccin-family',
    isLight: true,
    swatch: 'linear-gradient(135deg, #eff1f5 0%, #dce0e8 55%, #8839ef 100%)',
    accent: '#8839ef',
    tags: ['catppuccin', 'latte', 'light', 'pastel', 'mauve', 'dev', 'editor'],
    css: createLightThemeCss({
      bg: 'radial-gradient(circle at 16% 12%, rgba(203, 166, 247, 0.28) 0%, transparent 45%), radial-gradient(circle at 85% 90%, rgba(114, 135, 253, 0.18) 0%, transparent 45%), linear-gradient(160deg, #eff1f5 0%, #e6e9ef 60%, #dce0e8 100%) fixed',
      navBg: 'rgba(239, 241, 245, 0.82)',
      navBorder: '1px solid rgba(76, 79, 105, 0.12)',
      guideBg: 'rgba(230, 233, 239, 0.76)',
      guideBorder: '1px solid rgba(76, 79, 105, 0.1)',
      playerBg: 'rgba(220, 224, 232, 0.9)',
      playerBorder: '1px solid rgba(136, 57, 239, 0.24)',
      textPrimary: '#4c4f69',
      textSecondary: '#4f5267',
      accent: '#8839ef',
      knob: '#7287fd',
      searchBg: 'rgba(255, 255, 255, 0.84)',
      searchBorder: '1px solid rgba(76, 79, 105, 0.14)',
      chipBg: 'rgba(255, 255, 255, 0.72)',
      chipBorder: '1px solid rgba(76, 79, 105, 0.12)',
      progressBg: 'rgba(76, 79, 105, 0.18)'
    })
  },

  // -- Classic Dark IDEs --
  dracula: {
    name: 'Dracula',
    category: 'dev-palettes',
    subcategory: 'classic-ides',
    swatch: 'linear-gradient(135deg, #282a36 0%, #44475a 50%, #bd93f9 100%)',
    accent: '#bd93f9',
    tags: ['dracula', 'purple', 'pink', 'vampire', 'vscode', 'ide', 'dev'],
    css: createDarkThemeCss({
      bg: 'radial-gradient(circle at 18% 12%, #3a3d52 0%, #282a36 52%, #1e1f29 100%) fixed',
      navBg: 'rgba(30, 31, 41, 0.72)',
      navBorder: '1px solid rgba(189, 147, 249, 0.2)',
      guideBg: 'rgba(33, 34, 44, 0.65)',
      guideBorder: '1px solid rgba(98, 114, 164, 0.24)',
      playerBg: 'rgba(25, 26, 33, 0.86)',
      playerBorder: '1px solid rgba(255, 121, 198, 0.28)',
      accent: '#bd93f9',
      knob: '#ff79c6',
      blur: '18px',
      saturate: '130%',
      sidebarActiveBg: 'rgba(189, 147, 249, 0.16)',
      sidebarActiveBorder: '3px solid #bd93f9'
    })
  },
  nord: {
    name: 'Nord',
    category: 'dev-palettes',
    subcategory: 'classic-ides',
    swatch: 'linear-gradient(135deg, #2e3440 0%, #3b4252 55%, #88c0d0 100%)',
    accent: '#88c0d0',
    tags: ['nord', 'arctic', 'frost', 'slate', 'blue', 'ide', 'dev'],
    css: createDarkThemeCss({
      bg: 'radial-gradient(circle at 20% 10%, #3b4252 0%, #2e3440 55%, #242933 100%) fixed',
      navBg: 'rgba(46, 52, 64, 0.72)',
      navBorder: '1px solid rgba(136, 192, 208, 0.18)',
      guideBg: 'rgba(46, 52, 64, 0.62)',
      guideBorder: '1px solid rgba(76, 86, 106, 0.5)',
      playerBg: 'rgba(36, 41, 51, 0.86)',
      playerBorder: '1px solid rgba(136, 192, 208, 0.22)',
      accent: '#88c0d0',
      knob: '#8fbcbb',
      blur: '18px',
      saturate: '125%',
      sidebarActiveBg: 'rgba(136, 192, 208, 0.16)',
      sidebarActiveBorder: '3px solid #88c0d0'
    })
  },
  tokyoNight: {
    name: 'Tokyo Night',
    category: 'dev-palettes',
    subcategory: 'classic-ides',
    swatch: 'linear-gradient(135deg, #1a1b26 0%, #24283b 50%, #7aa2f7 100%)',
    accent: '#7aa2f7',
    tags: ['tokyo', 'night', 'blue', 'purple', 'vscode', 'ide', 'dev'],
    css: createDarkThemeCss({
      bg: 'radial-gradient(circle at 18% 12%, #24283b 0%, #1a1b26 52%, #13141c 100%) fixed',
      navBg: 'rgba(22, 22, 30, 0.7)',
      navBorder: '1px solid rgba(122, 162, 247, 0.18)',
      guideBg: 'rgba(22, 22, 30, 0.6)',
      guideBorder: '1px solid rgba(65, 72, 104, 0.35)',
      playerBg: 'rgba(20, 21, 29, 0.84)',
      playerBorder: '1px solid rgba(187, 154, 247, 0.24)',
      accent: '#7aa2f7',
      knob: '#bb9af7',
      blur: '20px',
      saturate: '135%',
      sidebarActiveBg: 'rgba(122, 162, 247, 0.16)',
      sidebarActiveBorder: '3px solid #7aa2f7'
    })
  },
  gruvboxDark: {
    name: 'Gruvbox Dark',
    category: 'dev-palettes',
    subcategory: 'classic-ides',
    swatch: 'linear-gradient(135deg, #282828 0%, #3c3836 52%, #fe8019 100%)',
    accent: '#fe8019',
    tags: ['gruvbox', 'retro', 'warm', 'orange', 'yellow', 'vim', 'ide', 'dev'],
    css: createDarkThemeCss({
      bg: 'radial-gradient(circle at 15% 15%, #3c3836 0%, #282828 52%, #1d2021 100%) fixed',
      navBg: 'rgba(29, 32, 33, 0.82)',
      navBorder: '1px solid rgba(254, 128, 25, 0.25)',
      guideBg: 'rgba(40, 40, 40, 0.78)',
      guideBorder: '1px solid rgba(102, 92, 84, 0.45)',
      playerBg: 'rgba(29, 32, 33, 0.92)',
      playerBorder: '1px solid rgba(250, 189, 47, 0.28)',
      accent: '#fe8019',
      knob: '#fabd2f',
      blur: '14px',
      saturate: '120%',
      sidebarActiveBg: 'rgba(254, 128, 25, 0.16)',
      sidebarActiveBorder: '3px solid #fabd2f',
      extraCss: `ytmusic-two-row-item-renderer .title a,
ytmusic-player-bar .title {
  color: #ebdbb2 !important;
}
ytmusic-two-row-item-renderer .subtitle,
ytmusic-two-row-item-renderer .subtitle a,
ytmusic-player-bar .byline {
  color: #a89984 !important;
}`
    })
  },
  oneDark: {
    name: 'One Dark Pro',
    category: 'dev-palettes',
    subcategory: 'classic-ides',
    swatch: 'linear-gradient(135deg, #282c34 0%, #21252b 55%, #61afef 100%)',
    accent: '#61afef',
    tags: ['atom', 'one dark', 'vscode', 'blue', 'purple', 'ide', 'dev'],
    css: createDarkThemeCss({
      bg: 'radial-gradient(circle at 20% 10%, #313640 0%, #282c34 55%, #21252b 100%) fixed',
      navBg: 'rgba(33, 37, 43, 0.78)',
      navBorder: '1px solid rgba(97, 175, 239, 0.18)',
      guideBg: 'rgba(33, 37, 43, 0.68)',
      guideBorder: '1px solid rgba(171, 178, 191, 0.12)',
      playerBg: 'rgba(27, 30, 35, 0.88)',
      playerBorder: '1px solid rgba(198, 120, 221, 0.24)',
      accent: '#61afef',
      knob: '#c678dd',
      blur: '18px',
      saturate: '125%',
      sidebarActiveBg: 'rgba(97, 175, 239, 0.15)',
      sidebarActiveBorder: '3px solid #61afef'
    })
  },

  // -- Modern Dev Favorites --
  rosePine: {
    name: 'Rosé Pine',
    category: 'dev-palettes',
    subcategory: 'modern-dev',
    swatch: 'radial-gradient(circle at 20% 20%, #ebbcba, #1f1d2e 55%, #191724)',
    accent: '#ebbcba',
    tags: ['rose pine', 'soho', 'muted', 'pink', 'iris', 'dev', 'editor'],
    css: createDarkThemeCss({
      bg: 'radial-gradient(circle at 18% 12%, #26233a 0%, #1f1d2e 48%, #191724 100%) fixed',
      navBg: 'rgba(25, 23, 36, 0.66)',
      navBorder: '1px solid rgba(235, 188, 186, 0.16)',
      guideBg: 'rgba(25, 23, 36, 0.56)',
      guideBorder: '1px solid rgba(196, 167, 231, 0.12)',
      playerBg: 'rgba(25, 23, 36, 0.82)',
      playerBorder: '1px solid rgba(235, 188, 186, 0.24)',
      accent: '#ebbcba',
      knob: '#c4a7e7',
      blur: '20px',
      saturate: '130%',
      sidebarActiveBg: 'rgba(235, 188, 186, 0.14)',
      extraCss: `ytmusic-two-row-item-renderer .title a,
ytmusic-player-bar .title {
  color: #e0def4 !important;
}`
    })
  },
  kanagawa: {
    lookalikeOf: 'tokyoNight',
    name: 'Kanagawa Wave',
    category: 'dev-palettes',
    subcategory: 'modern-dev',
    swatch: 'linear-gradient(135deg, #1f1f28 0%, #2a2a37 55%, #7e9cd8 100%)',
    accent: '#7e9cd8',
    tags: ['kanagawa', 'japanese', 'wave', 'gold', 'blue', 'neovim', 'dev'],
    css: createDarkThemeCss({
      bg: 'radial-gradient(circle at 18% 14%, #2a2a37 0%, #1f1f28 54%, #16161d 100%) fixed',
      navBg: 'rgba(22, 22, 29, 0.72)',
      navBorder: '1px solid rgba(126, 156, 216, 0.2)',
      guideBg: 'rgba(22, 22, 29, 0.62)',
      guideBorder: '1px solid rgba(220, 165, 97, 0.14)',
      playerBg: 'rgba(22, 22, 29, 0.86)',
      playerBorder: '1px solid rgba(220, 165, 97, 0.24)',
      accent: '#7e9cd8',
      knob: '#dca561',
      blur: '18px',
      saturate: '130%',
      sidebarActiveBg: 'rgba(126, 156, 216, 0.15)',
      extraCss: `ytmusic-two-row-item-renderer .title a,
ytmusic-player-bar .title {
  color: #dcd7ba !important;
}`
    })
  },
  monokai: {
    name: 'Monokai',
    category: 'dev-palettes',
    subcategory: 'modern-dev',
    swatch: 'linear-gradient(135deg, #272822 0%, #49483e 52%, #e6db74 100%)',
    accent: '#e6db74',
    tags: ['monokai', 'yellow', 'pink', 'sublime', 'vscode', 'dev', 'editor'],
    css: createDarkThemeCss({
      bg: 'radial-gradient(circle at 16% 12%, #34352d 0%, #272822 54%, #1e1f1c 100%) fixed',
      navBg: 'rgba(30, 31, 28, 0.78)',
      navBorder: '1px solid rgba(230, 219, 116, 0.2)',
      guideBg: 'rgba(30, 31, 28, 0.68)',
      guideBorder: '1px solid rgba(248, 248, 242, 0.08)',
      playerBg: 'rgba(23, 24, 20, 0.88)',
      playerBorder: '1px solid rgba(249, 38, 114, 0.28)',
      accent: '#e6db74',
      knob: '#f92672',
      blur: '16px',
      saturate: '125%',
      sidebarActiveBg: 'rgba(230, 219, 116, 0.14)',
      sidebarActiveBorder: '3px solid #f92672'
    })
  },
  everforest: {
    name: 'Everforest Dark',
    category: 'dev-palettes',
    subcategory: 'modern-dev',
    swatch: 'linear-gradient(135deg, #2d353b 0%, #343f44 55%, #a7c080 100%)',
    accent: '#a7c080',
    tags: ['everforest', 'forest', 'green', 'calm', 'neovim', 'dev', 'editor'],
    css: createDarkThemeCss({
      bg: 'radial-gradient(circle at 20% 10%, #374145 0%, #2d353b 54%, #232a2e 100%) fixed',
      navBg: 'rgba(35, 42, 46, 0.76)',
      navBorder: '1px solid rgba(167, 192, 128, 0.18)',
      guideBg: 'rgba(35, 42, 46, 0.66)',
      guideBorder: '1px solid rgba(167, 192, 128, 0.12)',
      playerBg: 'rgba(29, 35, 38, 0.88)',
      playerBorder: '1px solid rgba(167, 192, 128, 0.22)',
      accent: '#a7c080',
      knob: '#dbbc7f',
      blur: '18px',
      saturate: '120%',
      sidebarActiveBg: 'rgba(167, 192, 128, 0.14)',
      extraCss: `ytmusic-two-row-item-renderer .title a,
ytmusic-player-bar .title {
  color: #d3c6aa !important;
}`
    })
  },
  solarizedDark: {
    name: 'Solarized Dark',
    category: 'dev-palettes',
    subcategory: 'modern-dev',
    swatch: 'linear-gradient(135deg, #002b36 0%, #073642 55%, #2aa198 100%)',
    accent: '#2aa198',
    tags: ['solarized', 'cyan', 'blue', 'teal', 'classic', 'dev', 'editor'],
    css: createDarkThemeCss({
      bg: 'radial-gradient(circle at 20% 12%, #073642 0%, #002b36 58%, #001f27 100%) fixed',
      navBg: 'rgba(0, 36, 46, 0.82)',
      navBorder: '1px solid rgba(42, 161, 152, 0.22)',
      guideBg: 'rgba(0, 36, 46, 0.72)',
      guideBorder: '1px solid rgba(88, 110, 117, 0.35)',
      playerBg: 'rgba(0, 28, 36, 0.9)',
      playerBorder: '1px solid rgba(38, 139, 210, 0.28)',
      accent: '#2aa198',
      knob: '#268bd2',
      blur: '16px',
      saturate: '125%',
      sidebarActiveBg: 'rgba(42, 161, 152, 0.16)',
      extraCss: `ytmusic-two-row-item-renderer .title a,
ytmusic-player-bar .title {
  color: #93a1a1 !important;
}`
    })
  },

  // =========================================================================
  // 3. Neon & Sci-Fi
  // =========================================================================
  // -- Synthwave & Retrowave --
  cyberpunk: {
    name: 'Cyberpunk Neon',
    category: 'neon-scifi',
    subcategory: 'synthwave-retro',
    swatch: 'linear-gradient(135deg, #ff007f 0%, #090418 50%, #00f0ff 100%)',
    accent: '#00f0ff',
    tags: ['cyberpunk', 'neon', 'cyan', 'pink', 'magenta', 'scifi', 'synthwave'],
    css: `
html,
body {
  background:
    radial-gradient(circle at 10% 10%, rgba(255, 0, 127, 0.28) 0%, transparent 42%),
    radial-gradient(circle at 90% 85%, rgba(0, 240, 255, 0.22) 0%, transparent 45%),
    linear-gradient(160deg, #070312 0%, #0b061d 55%, #040914 100%) fixed !important;
}
#nav-bar-background {
  background: rgba(7, 3, 18, 0.65) !important;
  backdrop-filter: blur(20px) saturate(160%) !important;
  border-bottom: 1px solid rgba(0, 240, 255, 0.35) !important;
  box-shadow: 0 2px 18px rgba(0, 240, 255, 0.12) !important;
}
ytmusic-guide-renderer,
#mini-guide-background {
  background: rgba(8, 4, 20, 0.58) !important;
  backdrop-filter: blur(18px) !important;
  border-right: 1px solid rgba(255, 0, 127, 0.28) !important;
}
#player-bar-background {
  background: rgba(6, 3, 16, 0.78) !important;
  backdrop-filter: blur(24px) saturate(160%) !important;
  border-top: 1px solid rgba(0, 240, 255, 0.45);
  box-shadow: 0 -4px 28px rgba(255, 0, 127, 0.16) !important;
}
ytmusic-two-row-item-renderer .title a,
ytmusic-shelf-renderer .title {
  text-shadow: 0 0 12px rgba(0, 240, 255, 0.18);
}
#progress-bar {
  --paper-slider-active-color: #00f0ff !important;
  --paper-slider-knob-color: #ff007f !important;
}`
  },
  vaporwave: {
    name: 'Vaporwave Sunset',
    category: 'neon-scifi',
    subcategory: 'synthwave-retro',
    swatch: 'linear-gradient(160deg, #ff6ec7 0%, #7b2cbf 45%, #120458 100%)',
    accent: '#ff6ec7',
    tags: ['vaporwave', 'aesthetic', 'sunset', 'pink', 'purple', '80s', 'retro'],
    css: `
html,
body {
  background:
    radial-gradient(ellipse at 50% 0%, rgba(255, 110, 199, 0.34) 0%, transparent 52%),
    radial-gradient(circle at 85% 95%, rgba(0, 245, 212, 0.2) 0%, transparent 45%),
    linear-gradient(180deg, #2d0b4e 0%, #160738 48%, #0a0b24 100%) fixed !important;
}
#nav-bar-background {
  background: rgba(34, 9, 58, 0.5) !important;
  backdrop-filter: blur(22px) saturate(155%) !important;
  border-bottom: 1px solid rgba(255, 110, 199, 0.26) !important;
}
ytmusic-guide-renderer,
#mini-guide-background {
  background: rgba(24, 7, 46, 0.42) !important;
  backdrop-filter: blur(20px) !important;
  border-right: 1px solid rgba(0, 245, 212, 0.18) !important;
}
#player-bar-background {
  background: rgba(16, 6, 36, 0.72) !important;
  backdrop-filter: blur(26px) saturate(155%) !important;
  border-top: 1px solid rgba(255, 110, 199, 0.32);
}
ytmusic-chip-cloud-chip-renderer a {
  border-color: rgba(255, 110, 199, 0.25) !important;
}
#progress-bar {
  --paper-slider-active-color: #ff6ec7 !important;
  --paper-slider-knob-color: #00f5d4 !important;
}`
  },
  outrun: {
    name: 'Outrun Grid',
    category: 'neon-scifi',
    subcategory: 'synthwave-retro',
    swatch: 'linear-gradient(180deg, #ff9e00 0%, #ff2a85 45%, #19042e 100%)',
    accent: '#ff2a85',
    tags: ['outrun', 'synthwave', 'grid', '80s', 'magenta', 'orange', 'neon'],
    css: createDarkThemeCss({
      bg: `linear-gradient(rgba(255, 42, 133, 0.09) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255, 42, 133, 0.07) 1px, transparent 1px),
    radial-gradient(ellipse at 50% 0%, rgba(255, 158, 0, 0.28) 0%, transparent 48%),
    radial-gradient(ellipse at 50% 100%, rgba(255, 42, 133, 0.24) 0%, transparent 50%),
    linear-gradient(180deg, #1f0633 0%, #10031e 60%, #070212 100%) fixed`,
      navBg: 'rgba(20, 4, 34, 0.72)',
      navBorder: '1px solid rgba(255, 158, 0, 0.4)',
      navShadow: '0 2px 16px rgba(255, 158, 0, 0.14)',
      guideBg: 'rgba(16, 3, 30, 0.64)',
      guideBorder: '1px solid rgba(255, 42, 133, 0.3)',
      playerBg: 'rgba(12, 2, 24, 0.84)',
      playerBorder: '1px solid rgba(255, 42, 133, 0.5)',
      playerShadow: '0 -4px 26px rgba(255, 42, 133, 0.2)',
      accent: '#ff2a85',
      knob: '#ff9e00',
      blur: '18px',
      saturate: '155%',
      extraCss: `html,
body {
  background-size: 48px 48px, 48px 48px, cover, cover, cover !important;
}
ytmusic-carousel-shelf-basic-header-renderer .title,
ytmusic-shelf-renderer .title {
  text-shadow: 0 0 12px rgba(255, 42, 133, 0.42);
}`
    })
  },
  miamiVice: {
    name: 'Miami Neon',
    category: 'neon-scifi',
    subcategory: 'synthwave-retro',
    swatch: 'linear-gradient(135deg, #00f5d4 0%, #08111f 50%, #ff4d94 100%)',
    accent: '#00f5d4',
    tags: ['miami', 'vice', 'turquoise', 'pink', 'tropical', 'neon', '80s'],
    css: createDarkThemeCss({
      bg: `radial-gradient(circle at 12% 14%, rgba(0, 245, 212, 0.26) 0%, transparent 46%),
    radial-gradient(circle at 88% 82%, rgba(255, 77, 148, 0.26) 0%, transparent 48%),
    linear-gradient(160deg, #08111f 0%, #0e0a24 58%, #070b18 100%) fixed`,
      navBg: 'rgba(8, 17, 31, 0.58)',
      navBorder: '1px solid rgba(0, 245, 212, 0.34)',
      guideBg: 'rgba(8, 16, 28, 0.5)',
      guideBorder: '1px solid rgba(255, 77, 148, 0.24)',
      playerBg: 'rgba(6, 12, 24, 0.78)',
      playerBorder: '1px solid rgba(255, 77, 148, 0.38)',
      accent: '#00f5d4',
      knob: '#ff4d94',
      blur: '22px',
      saturate: '155%'
    })
  },

  // -- Cyber & Arcade --
  matrix: {
    name: 'Code Rain',
    category: 'neon-scifi',
    subcategory: 'cyber-arcade',
    swatch: 'linear-gradient(135deg, #000000 0%, #042b0e 55%, #00ff41 100%)',
    accent: '#00ff41',
    tags: ['matrix', 'hacker', 'green', 'code', 'mono', 'cyber', 'arcade'],
    css: createDarkThemeCss({
      bg: `repeating-linear-gradient(90deg, rgba(0, 255, 65, 0.03) 0px, rgba(0, 255, 65, 0.03) 1px, transparent 1px, transparent 22px),
    radial-gradient(circle at 50% 25%, #04210c 0%, #020804 55%, #010302 100%) fixed`,
      bodyFont: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
      bodyColor: '#86efac',
      navBg: 'rgba(1, 8, 3, 0.92)',
      navBorder: '1px solid rgba(0, 255, 65, 0.55)',
      navShadow: '0 2px 16px rgba(0, 255, 65, 0.16)',
      guideBg: 'rgba(1, 7, 3, 0.9)',
      guideBorder: '1px solid rgba(0, 255, 65, 0.32)',
      playerBg: 'rgba(0, 5, 2, 0.96)',
      playerBorder: '1px solid rgba(0, 255, 65, 0.6)',
      playerShadow: '0 -2px 20px rgba(0, 255, 65, 0.18)',
      accent: '#00ff41',
      knob: '#bbf7d0',
      progressBg: 'rgba(0, 255, 65, 0.2)',
      blur: 'none',
      extraCss: `ytmusic-carousel-shelf-basic-header-renderer .title,
ytmusic-shelf-renderer .title {
  color: #00ff41 !important;
  text-shadow: 0 0 10px rgba(0, 255, 65, 0.45);
}
ytmusic-two-row-item-renderer .image-wrapper {
  border: 1px solid rgba(0, 255, 65, 0.38) !important;
}`
    })
  },
  tron: {
    name: 'Neon Circuit',
    category: 'neon-scifi',
    subcategory: 'cyber-arcade',
    swatch: 'linear-gradient(135deg, #02060e 0%, #062138 55%, #00e5ff 100%)',
    accent: '#00e5ff',
    tags: ['tron', 'cyan', 'orange', 'scifi', 'grid', 'cyber', 'arcade'],
    css: createDarkThemeCss({
      bg: `radial-gradient(circle at 50% 10%, rgba(0, 229, 255, 0.14) 0%, transparent 45%),
    radial-gradient(circle at 90% 90%, rgba(255, 140, 0, 0.12) 0%, transparent 42%),
    linear-gradient(180deg, #030b18 0%, #02060e 100%) fixed`,
      navBg: 'rgba(2, 8, 18, 0.88)',
      navBorder: '1px solid #00e5ff',
      navShadow: '0 2px 18px rgba(0, 229, 255, 0.24)',
      guideBg: 'rgba(2, 8, 18, 0.82)',
      guideBorder: '1px solid rgba(0, 229, 255, 0.45)',
      playerBg: 'rgba(1, 5, 12, 0.94)',
      playerBorder: '1px solid #00e5ff',
      playerShadow: '0 -2px 20px rgba(0, 229, 255, 0.22)',
      accent: '#00e5ff',
      knob: '#ff8c00',
      progressBg: 'rgba(0, 229, 255, 0.22)',
      blur: '16px',
      saturate: '150%',
      extraCss: `ytmusic-two-row-item-renderer .image-wrapper {
  border: 1px solid rgba(0, 229, 255, 0.38) !important;
  box-shadow: 0 0 12px rgba(0, 229, 255, 0.14) !important;
}
ytmusic-chip-cloud-chip-renderer[is-selected] a {
  background: #ff8c00 !important;
  color: #02060e !important;
}`
    })
  },
  ultraviolet: {
    lookalikeOf: 'nebula',
    name: 'Ultraviolet Rave',
    category: 'neon-scifi',
    subcategory: 'cyber-arcade',
    swatch: 'linear-gradient(135deg, #a855f7 0%, #0b0318 52%, #a3e635 100%)',
    accent: '#a855f7',
    tags: ['ultraviolet', 'uv', 'rave', 'purple', 'lime', 'acid', 'neon'],
    css: createDarkThemeCss({
      bg: `radial-gradient(circle at 14% 12%, rgba(168, 85, 247, 0.3) 0%, transparent 45%),
    radial-gradient(circle at 86% 88%, rgba(163, 230, 53, 0.16) 0%, transparent 45%),
    linear-gradient(160deg, #130529 0%, #0b0318 55%, #06020e 100%) fixed`,
      navBg: 'rgba(13, 4, 28, 0.66)',
      navBorder: '1px solid rgba(168, 85, 247, 0.4)',
      guideBg: 'rgba(11, 3, 24, 0.58)',
      guideBorder: '1px solid rgba(163, 230, 53, 0.22)',
      playerBg: 'rgba(9, 2, 20, 0.82)',
      playerBorder: '1px solid rgba(163, 230, 53, 0.38)',
      accent: '#a855f7',
      knob: '#a3e635',
      blur: '20px',
      saturate: '160%',
      playerShadow: '0 -4px 24px rgba(168, 85, 247, 0.2)'
    })
  },
  laserRed: {
    name: 'Laser Crimson',
    category: 'neon-scifi',
    subcategory: 'cyber-arcade',
    swatch: 'linear-gradient(135deg, #ff1e56 0%, #0a0507 55%, #ffb703 100%)',
    accent: '#ff1e56',
    tags: ['akira', 'red', 'crimson', 'laser', 'anime', 'cyber', 'neon'],
    css: createDarkThemeCss({
      bg: `radial-gradient(circle at 12% 16%, rgba(255, 30, 86, 0.26) 0%, transparent 44%),
    radial-gradient(circle at 88% 84%, rgba(255, 183, 3, 0.14) 0%, transparent 46%),
    linear-gradient(160deg, #140509 0%, #0a0507 60%, #050203 100%) fixed`,
      navBg: 'rgba(14, 5, 8, 0.78)',
      navBorder: '1px solid rgba(255, 30, 86, 0.48)',
      navShadow: '0 2px 16px rgba(255, 30, 86, 0.16)',
      guideBg: 'rgba(12, 5, 7, 0.72)',
      guideBorder: '1px solid rgba(255, 30, 86, 0.26)',
      playerBg: 'rgba(8, 3, 5, 0.9)',
      playerBorder: '1px solid rgba(255, 30, 86, 0.55)',
      playerShadow: '0 -4px 26px rgba(255, 30, 86, 0.18)',
      accent: '#ff1e56',
      knob: '#ffb703',
      blur: '16px',
      saturate: '150%',
      extraCss: `ytmusic-two-row-item-renderer .image-wrapper {
  border: 1px solid rgba(255, 30, 86, 0.3) !important;
}`
    })
  },

  // =========================================================================
  // 4. Retro & Craft
  // =========================================================================
  // -- Terminals & Technical --
  terminal: {
    name: 'CRT Terminal',
    category: 'retro-craft',
    subcategory: 'terminals-tech',
    swatch: 'linear-gradient(135deg, #020a04 0%, #052e16 55%, #22c55e 100%)',
    accent: '#22c55e',
    tags: ['crt', 'terminal', 'green', 'mono', 'phosphor', 'retro', 'scanlines'],
    css: `
html,
body {
  background:
    repeating-linear-gradient(
      0deg,
      rgba(34, 197, 94, 0.04) 0px,
      rgba(34, 197, 94, 0.04) 1px,
      transparent 1px,
      transparent 3px
    ),
    radial-gradient(circle at 50% 40%, #052e16 0%, #020b05 60%, #010402 100%) fixed !important;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace !important;
  color: #86efac !important;
}
#nav-bar-background {
  background: rgba(2, 12, 5, 0.9) !important;
  border-bottom: 1px solid #22c55e !important;
  box-shadow: 0 2px 14px rgba(34, 197, 94, 0.2) !important;
}
ytmusic-guide-renderer,
#mini-guide-background {
  background: rgba(2, 12, 5, 0.88) !important;
  border-right: 1px solid rgba(34, 197, 94, 0.45) !important;
}
#player-bar-background {
  background: rgba(1, 8, 3, 0.95) !important;
  border-top: 1px solid #22c55e;
  box-shadow: 0 -2px 18px rgba(34, 197, 94, 0.18) !important;
}
ytmusic-search-box .search-box {
  background: rgba(2, 16, 6, 0.9) !important;
  border: 1px solid #22c55e !important;
  border-radius: 0 !important;
  box-shadow: inset 0 0 12px rgba(34, 197, 94, 0.18);
}
ytmusic-search-box input {
  color: #86efac !important;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace !important;
}
ytmusic-carousel-shelf-basic-header-renderer .title,
ytmusic-carousel-shelf-basic-header-renderer .title a,
ytmusic-shelf-renderer .header .title {
  color: #4ade80 !important;
  text-transform: uppercase;
  letter-spacing: 0.08em !important;
  text-shadow: 0 0 10px rgba(34, 197, 94, 0.5);
}
ytmusic-two-row-item-renderer .title a,
ytmusic-player-bar .title {
  color: #bbf7d0 !important;
}
ytmusic-two-row-item-renderer .subtitle,
ytmusic-two-row-item-renderer .subtitle a,
ytmusic-player-bar .byline,
ytmusic-player-bar .time-info {
  color: rgba(134, 239, 172, 0.72) !important;
}
ytmusic-chip-cloud-chip-renderer a {
  background: rgba(2, 20, 8, 0.85) !important;
  border: 1px solid rgba(34, 197, 94, 0.6) !important;
  border-radius: 0 !important;
  color: #86efac !important;
  text-transform: uppercase;
  font-size: 11px !important;
  letter-spacing: 0.06em;
}
ytmusic-chip-cloud-chip-renderer[is-selected] a {
  background: #22c55e !important;
  color: #020b05 !important;
  font-weight: 700 !important;
}
ytmusic-carousel-shelf-basic-header-renderer button {
  border: 1px solid #22c55e !important;
  border-radius: 0 !important;
  color: #4ade80 !important;
  background: transparent !important;
}
ytmusic-thumbnail-renderer,
ytmusic-thumbnail-renderer img,
ytmusic-two-row-item-renderer .image-wrapper {
  border-radius: 0 !important;
}
ytmusic-two-row-item-renderer .image-wrapper {
  border: 1px solid rgba(34, 197, 94, 0.45) !important;
}
ytmusic-two-row-item-renderer:hover .image-wrapper {
  border-color: #4ade80 !important;
  box-shadow: 0 0 18px rgba(34, 197, 94, 0.42) !important;
}
ytmusic-guide-entry-renderer[active] tp-yt-paper-item,
ytmusic-guide-entry-renderer tp-yt-paper-item:hover {
  background: rgba(34, 197, 94, 0.14) !important;
  border-left: 3px solid #22c55e !important;
  border-radius: 0 !important;
}
#progress-bar {
  --paper-slider-active-color: #22c55e !important;
  --paper-slider-knob-color: #86efac !important;
  --paper-slider-container-color: rgba(34, 197, 94, 0.25) !important;
}`
  },
  amberCrt: {
    name: 'Amber CRT',
    category: 'retro-craft',
    subcategory: 'terminals-tech',
    swatch: 'linear-gradient(135deg, #100800 0%, #3b2200 55%, #ffb000 100%)',
    accent: '#ffb000',
    tags: ['amber', 'crt', 'vt100', 'terminal', 'mono', 'scanlines', 'retro'],
    css: createDarkThemeCss({
      bg: `repeating-linear-gradient(0deg, rgba(255, 176, 0, 0.04) 0px, rgba(255, 176, 0, 0.04) 1px, transparent 1px, transparent 3px),
    radial-gradient(circle at 50% 40%, #2e1900 0%, #100800 62%, #080400 100%) fixed`,
      bodyFont: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
      bodyColor: '#fcd34d',
      navBg: 'rgba(14, 8, 0, 0.92)',
      navBorder: '1px solid #ffb000',
      navShadow: '0 2px 14px rgba(255, 176, 0, 0.2)',
      guideBg: 'rgba(14, 8, 0, 0.9)',
      guideBorder: '1px solid rgba(255, 176, 0, 0.42)',
      playerBg: 'rgba(10, 5, 0, 0.95)',
      playerBorder: '1px solid #ffb000',
      playerShadow: '0 -2px 16px rgba(255, 176, 0, 0.18)',
      accent: '#ffb000',
      knob: '#fde68a',
      progressBg: 'rgba(255, 176, 0, 0.25)',
      blur: 'none',
      searchBg: 'rgba(20, 11, 0, 0.9)',
      searchBorder: '1px solid #ffb000',
      chipBg: 'rgba(20, 11, 0, 0.85)',
      chipBorder: '1px solid rgba(255, 176, 0, 0.6)',
      chipColor: '#fcd34d',
      chipSelectedBg: '#ffb000',
      chipSelectedText: '#100800',
      sidebarActiveBg: 'rgba(255, 176, 0, 0.14)',
      sidebarActiveBorder: '3px solid #ffb000',
      extraCss: `ytmusic-carousel-shelf-basic-header-renderer .title,
ytmusic-shelf-renderer .header .title {
  color: #ffb000 !important;
  text-transform: uppercase;
  letter-spacing: 0.08em !important;
  text-shadow: 0 0 10px rgba(255, 176, 0, 0.48);
}
ytmusic-thumbnail-renderer,
ytmusic-thumbnail-renderer img,
ytmusic-two-row-item-renderer .image-wrapper,
ytmusic-chip-cloud-chip-renderer a {
  border-radius: 0 !important;
}
ytmusic-two-row-item-renderer .image-wrapper {
  border: 1px solid rgba(255, 176, 0, 0.45) !important;
}`
    })
  },
  blueprint: {
    name: 'Blueprint CAD',
    category: 'retro-craft',
    subcategory: 'terminals-tech',
    swatch: 'linear-gradient(135deg, #0c2d5c 0%, #174ea6 55%, #bae6fd 100%)',
    accent: '#7dd3fc',
    tags: ['blueprint', 'cad', 'grid', 'drafting', 'blue', 'technical', 'mono'],
    css: `
html,
body {
  background:
    linear-gradient(rgba(125, 211, 252, 0.08) 1px, transparent 1px),
    linear-gradient(90deg, rgba(125, 211, 252, 0.08) 1px, transparent 1px),
    linear-gradient(rgba(125, 211, 252, 0.04) 1px, transparent 1px),
    linear-gradient(90deg, rgba(125, 211, 252, 0.04) 1px, transparent 1px),
    linear-gradient(145deg, #0b2545 0%, #0f3460 55%, #071b34 100%) fixed !important;
  background-size: 64px 64px, 64px 64px, 16px 16px, 16px 16px, cover !important;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace !important;
}
#nav-bar-background {
  background: rgba(9, 31, 58, 0.88) !important;
  border-bottom: 1px dashed rgba(186, 230, 253, 0.5) !important;
}
ytmusic-guide-renderer,
#mini-guide-background {
  background: rgba(9, 31, 58, 0.82) !important;
  border-right: 1px dashed rgba(186, 230, 253, 0.4) !important;
}
#player-bar-background {
  background: rgba(6, 21, 42, 0.94) !important;
  border-top: 1.5px solid rgba(186, 230, 253, 0.55);
}
ytmusic-search-box .search-box {
  background: rgba(7, 27, 52, 0.72) !important;
  border: 1px dashed rgba(186, 230, 253, 0.55) !important;
  border-radius: 2px !important;
}
ytmusic-carousel-shelf-basic-header-renderer .title,
ytmusic-carousel-shelf-basic-header-renderer .title a,
ytmusic-shelf-renderer .header .title {
  color: #e0f2fe !important;
  text-transform: uppercase;
  letter-spacing: 0.1em !important;
  border-bottom: 1px solid rgba(125, 211, 252, 0.35) !important;
  padding-bottom: 2px !important;
}
ytmusic-thumbnail-renderer,
ytmusic-thumbnail-renderer img,
ytmusic-two-row-item-renderer .image-wrapper {
  border-radius: 2px !important;
}
ytmusic-two-row-item-renderer .image-wrapper {
  border: 1px solid rgba(186, 230, 253, 0.45) !important;
  outline: 1px dashed rgba(125, 211, 252, 0.25) !important;
  outline-offset: 3px;
}
ytmusic-chip-cloud-chip-renderer a {
  background: rgba(12, 45, 92, 0.55) !important;
  border: 1px solid rgba(186, 230, 253, 0.45) !important;
  border-radius: 2px !important;
  color: #e0f2fe !important;
}
ytmusic-guide-entry-renderer[active] tp-yt-paper-item {
  background: rgba(125, 211, 252, 0.14) !important;
  border: 1px dashed rgba(186, 230, 253, 0.55) !important;
  border-radius: 2px !important;
}
#progress-bar {
  --paper-slider-active-color: #7dd3fc !important;
  --paper-slider-knob-color: #ffffff !important;
  --paper-slider-container-color: rgba(186, 230, 253, 0.25) !important;
}`
  },
  dosBlue: {
    name: 'Turbo DOS',
    category: 'retro-craft',
    subcategory: 'terminals-tech',
    swatch: 'linear-gradient(135deg, #000084 0%, #0000aa 65%, #facc15 100%)',
    accent: '#facc15',
    tags: ['dos', 'borland', 'turbo', 'cobalt', 'blue', 'yellow', 'mono', 'retro'],
    css: createDarkThemeCss({
      bg: 'linear-gradient(180deg, #00009a 0%, #000084 60%, #000066 100%) fixed',
      bodyFont: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
      bodyColor: '#f8fafc',
      navBg: '#000066',
      navBorder: '2px solid #38bdf8',
      guideBg: '#000070',
      guideBorder: '2px solid #38bdf8',
      playerBg: '#000055',
      playerBorder: '2px solid #facc15',
      accent: '#facc15',
      knob: '#38bdf8',
      progressBg: 'rgba(250, 204, 21, 0.25)',
      blur: 'none',
      chipBg: '#0000aa',
      chipBorder: '1px solid #38bdf8',
      chipColor: '#f8fafc',
      chipSelectedBg: '#facc15',
      chipSelectedText: '#000066',
      sidebarActiveBg: '#006d6d',
      extraCss: `ytmusic-carousel-shelf-basic-header-renderer .title,
ytmusic-shelf-renderer .header .title {
  color: #facc15 !important;
  text-transform: uppercase;
  letter-spacing: 0.06em !important;
}
ytmusic-thumbnail-renderer,
ytmusic-thumbnail-renderer img,
ytmusic-two-row-item-renderer .image-wrapper,
ytmusic-chip-cloud-chip-renderer a {
  border-radius: 0 !important;
}
ytmusic-two-row-item-renderer .image-wrapper {
  border: 2px solid #38bdf8 !important;
}`
    })
  },

  // -- Analog & Lounge --
  espresso: {
    name: 'Vinyl Espresso',
    category: 'retro-craft',
    subcategory: 'analog-lounge',
    swatch: 'linear-gradient(135deg, #271a12 0%, #5c3a21 55%, #d6b27c 100%)',
    accent: '#d6b27c',
    tags: ['vinyl', 'espresso', 'coffee', 'warm', 'brown', 'brass', 'serif', 'lounge'],
    css: `
html,
body {
  background:
    radial-gradient(circle at 15% 15%, rgba(214, 178, 124, 0.16) 0%, transparent 45%),
    radial-gradient(circle at 85% 90%, rgba(120, 53, 15, 0.28) 0%, transparent 50%),
    linear-gradient(160deg, #1b120d 0%, #140d09 60%, #0d0805 100%) fixed !important;
}
#nav-bar-background {
  background: rgba(24, 15, 10, 0.85) !important;
  backdrop-filter: blur(18px) !important;
  border-bottom: 1px solid rgba(214, 178, 124, 0.35) !important;
}
ytmusic-guide-renderer,
#mini-guide-background {
  background: rgba(20, 13, 9, 0.82) !important;
  border-right: 1px solid rgba(214, 178, 124, 0.22) !important;
}
#player-bar-background {
  background: rgba(15, 9, 6, 0.92) !important;
  border-top: 2px solid rgba(214, 178, 124, 0.48);
}
ytmusic-carousel-shelf-basic-header-renderer .title,
ytmusic-carousel-shelf-basic-header-renderer .title a,
ytmusic-shelf-renderer .header .title {
  font-family: Georgia, "Times New Roman", serif !important;
  font-style: italic !important;
  letter-spacing: 0.01em !important;
  color: #f3e4c8 !important;
}
ytmusic-search-box .search-box {
  background: rgba(38, 25, 17, 0.72) !important;
  border: 1px solid rgba(214, 178, 124, 0.38) !important;
  border-radius: 6px !important;
}
ytmusic-two-row-item-renderer .image-wrapper {
  border: 2px solid rgba(214, 178, 124, 0.26) !important;
  box-shadow: 0 10px 24px rgba(0, 0, 0, 0.55) !important;
}
ytmusic-two-row-item-renderer .title a,
ytmusic-player-bar .title {
  color: #f8eed9 !important;
}
ytmusic-two-row-item-renderer .subtitle,
ytmusic-two-row-item-renderer .subtitle a,
ytmusic-player-bar .byline {
  color: rgba(214, 178, 124, 0.72) !important;
}
ytmusic-chip-cloud-chip-renderer a {
  background: rgba(45, 30, 20, 0.7) !important;
  border: 1px solid rgba(214, 178, 124, 0.32) !important;
  color: #f3e4c8 !important;
  border-radius: 4px !important;
}
ytmusic-chip-cloud-chip-renderer[is-selected] a {
  background: #d6b27c !important;
  color: #1b120d !important;
  font-weight: 600 !important;
}
ytmusic-guide-entry-renderer[active] tp-yt-paper-item {
  background: rgba(214, 178, 124, 0.16) !important;
  border-left: 3px solid #d6b27c !important;
}
ytmusic-guide-entry-renderer[active] .title {
  color: #f3e4c8 !important;
}
#progress-bar {
  --paper-slider-active-color: #d6b27c !important;
  --paper-slider-knob-color: #f3e4c8 !important;
  --paper-slider-container-color: rgba(214, 178, 124, 0.25) !important;
}`
  },
  cassette: {
    name: 'Cassette Tape',
    category: 'retro-craft',
    subcategory: 'analog-lounge',
    swatch: 'linear-gradient(135deg, #18181b 0%, #3f3f46 55%, #f97316 100%)',
    accent: '#f97316',
    tags: ['cassette', 'walkman', 'sony', 'orange', 'analog', 'retro', '80s'],
    css: createDarkThemeCss({
      bg: 'linear-gradient(160deg, #202024 0%, #18181b 55%, #111113 100%) fixed',
      navBg: 'rgba(24, 24, 27, 0.92)',
      navBorder: '2px solid #f97316',
      guideBg: 'rgba(20, 20, 23, 0.9)',
      guideBorder: '1px solid rgba(212, 212, 216, 0.2)',
      playerBg: 'rgba(15, 15, 17, 0.96)',
      playerBorder: '2px solid #f97316',
      accent: '#f97316',
      knob: '#d4d4d8',
      progressBg: 'rgba(249, 115, 22, 0.22)',
      blur: 'none',
      chipBg: '#27272a',
      chipBorder: '1px solid rgba(212, 212, 216, 0.25)',
      chipColor: '#e4e4e7',
      chipSelectedBg: '#f97316',
      chipSelectedText: '#09090b',
      sidebarActiveBg: 'rgba(249, 115, 22, 0.16)',
      sidebarActiveBorder: '3px solid #f97316',
      extraCss: `ytmusic-chip-cloud-chip-renderer a {
  text-transform: uppercase;
  letter-spacing: 0.06em;
  font-size: 11px !important;
  border-radius: 3px !important;
}
ytmusic-two-row-item-renderer .image-wrapper {
  border: 1px solid rgba(212, 212, 216, 0.22) !important;
}`
    })
  },
  jazzClub: {
    name: 'Midnight Jazz',
    category: 'retro-craft',
    subcategory: 'analog-lounge',
    swatch: 'radial-gradient(circle at 22% 20%, #e0b86c, #2d142c 52%, #120d1a)',
    accent: '#e0b86c',
    tags: ['jazz', 'brass', 'gold', 'burgundy', 'smoky', 'serif', 'lounge'],
    css: createDarkThemeCss({
      bg: `radial-gradient(circle at 18% 12%, rgba(224, 184, 108, 0.14) 0%, transparent 44%),
    radial-gradient(circle at 82% 88%, rgba(88, 28, 70, 0.34) 0%, transparent 50%),
    linear-gradient(160deg, #1b1024 0%, #120d1a 56%, #09060e 100%) fixed`,
      navBg: 'rgba(18, 13, 26, 0.84)',
      navBorder: '1px solid rgba(224, 184, 108, 0.32)',
      guideBg: 'rgba(16, 11, 22, 0.78)',
      guideBorder: '1px solid rgba(224, 184, 108, 0.18)',
      playerBg: 'rgba(12, 8, 18, 0.92)',
      playerBorder: '1px solid rgba(224, 184, 108, 0.42)',
      accent: '#e0b86c',
      knob: '#f5e1b5',
      blur: '18px',
      saturate: '130%',
      sidebarActiveBg: 'rgba(224, 184, 108, 0.14)',
      sidebarActiveBorder: '3px solid #e0b86c',
      extraCss: `ytmusic-carousel-shelf-basic-header-renderer .title,
ytmusic-carousel-shelf-basic-header-renderer .title a,
ytmusic-shelf-renderer .header .title {
  font-family: Georgia, "Times New Roman", serif !important;
  font-style: italic !important;
  color: #f5e6c8 !important;
}`
    })
  },
  artDeco: {
    name: 'Gatsby Art Deco',
    category: 'retro-craft',
    subcategory: 'analog-lounge',
    swatch: 'linear-gradient(135deg, #0b0b0d 0%, #1f1a10 55%, #d4af37 100%)',
    accent: '#d4af37',
    tags: ['art deco', 'gatsby', 'gold', 'champagne', 'luxury', 'serif', 'vintage'],
    css: createDarkThemeCss({
      bg: 'radial-gradient(circle at 50% 0%, rgba(212, 175, 55, 0.14) 0%, transparent 48%), linear-gradient(180deg, #101013 0%, #0b0b0d 100%) fixed',
      navBg: 'rgba(11, 11, 13, 0.94)',
      navBorder: '2px double rgba(212, 175, 55, 0.65)',
      guideBg: 'rgba(11, 11, 13, 0.9)',
      guideBorder: '1px solid rgba(212, 175, 55, 0.35)',
      playerBg: 'rgba(9, 9, 11, 0.96)',
      playerBorder: '2px double rgba(212, 175, 55, 0.72)',
      accent: '#d4af37',
      knob: '#f5e6ab',
      progressBg: 'rgba(212, 175, 55, 0.2)',
      blur: '10px',
      saturate: '120%',
      extraCss: `ytmusic-carousel-shelf-basic-header-renderer .title,
ytmusic-carousel-shelf-basic-header-renderer .title a,
ytmusic-shelf-renderer .header .title {
  font-family: Georgia, "Times New Roman", serif !important;
  text-transform: uppercase;
  letter-spacing: 0.16em !important;
  color: #f3df9b !important;
}
ytmusic-two-row-item-renderer .image-wrapper {
  border: 1px solid rgba(212, 175, 55, 0.45) !important;
  border-radius: 0 !important;
}`
    })
  },

  // -- Gaming & Pixel --
  gameboy: {
    name: 'Pocket DMG',
    category: 'retro-craft',
    subcategory: 'gaming-pixel',
    swatch: 'linear-gradient(135deg, #0f380f 0%, #306230 50%, #9bbc0f 100%)',
    accent: '#9bbc0f',
    tags: ['gameboy', 'dmg', 'nintendo', 'pixel', 'green', 'gaming', 'retro'],
    css: createDarkThemeCss({
      bg: 'linear-gradient(180deg, #1b431b 0%, #0f380f 65%, #0a290a 100%) fixed',
      bodyFont: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
      bodyColor: '#9bbc0f',
      navBg: '#0f380f',
      navBorder: '2px solid #8bac0f',
      guideBg: '#143d14',
      guideBorder: '2px solid #8bac0f',
      playerBg: '#0b2b0b',
      playerBorder: '2px solid #9bbc0f',
      accent: '#9bbc0f',
      knob: '#8bac0f',
      progressBg: 'rgba(139, 172, 15, 0.28)',
      blur: 'none',
      chipBg: '#1d4d1d',
      chipBorder: '2px solid #8bac0f',
      chipColor: '#9bbc0f',
      chipSelectedBg: '#9bbc0f',
      chipSelectedText: '#0f380f',
      sidebarActiveBg: '#306230',
      extraCss: `ytmusic-carousel-shelf-basic-header-renderer .title,
ytmusic-shelf-renderer .title,
ytmusic-two-row-item-renderer .title a,
ytmusic-player-bar .title {
  color: #9bbc0f !important;
}
ytmusic-two-row-item-renderer .subtitle,
ytmusic-two-row-item-renderer .subtitle a,
ytmusic-player-bar .byline {
  color: #8bac0f !important;
}
ytmusic-thumbnail-renderer,
ytmusic-thumbnail-renderer img,
ytmusic-two-row-item-renderer .image-wrapper,
ytmusic-chip-cloud-chip-renderer a {
  border-radius: 0 !important;
}
ytmusic-two-row-item-renderer .image-wrapper {
  border: 2px solid #8bac0f !important;
}`
    })
  },
  famicom: {
    name: '8-Bit Console',
    category: 'retro-craft',
    subcategory: 'gaming-pixel',
    swatch: 'linear-gradient(135deg, #2b0812 0%, #7f1d1d 55%, #e5c158 100%)',
    accent: '#e5c158',
    tags: ['famicom', 'nes', '8bit', 'gaming', 'maroon', 'gold', 'retro'],
    css: createDarkThemeCss({
      bg: 'radial-gradient(circle at 20% 10%, #450d1d 0%, #2b0812 52%, #18050a 100%) fixed',
      navBg: '#23070f',
      navBorder: '2px solid #e5c158',
      guideBg: '#1e060c',
      guideBorder: '2px solid rgba(229, 193, 88, 0.5)',
      playerBg: '#140408',
      playerBorder: '2px solid #e5c158',
      accent: '#e5c158',
      knob: '#dc2626',
      progressBg: 'rgba(229, 193, 88, 0.25)',
      blur: 'none',
      chipBg: '#360b17',
      chipBorder: '1px solid #e5c158',
      chipColor: '#f5e7b8',
      chipSelectedBg: '#dc2626',
      chipSelectedText: '#ffffff',
      sidebarActiveBg: 'rgba(229, 193, 88, 0.16)',
      sidebarActiveBorder: '3px solid #e5c158',
      extraCss: `ytmusic-thumbnail-renderer,
ytmusic-thumbnail-renderer img,
ytmusic-two-row-item-renderer .image-wrapper,
ytmusic-chip-cloud-chip-renderer a {
  border-radius: 2px !important;
}
ytmusic-two-row-item-renderer .image-wrapper {
  border: 2px solid rgba(229, 193, 88, 0.45) !important;
}`
    })
  },
  pipboy: {
    lookalikeOf: 'matrix',
    name: 'Wasteland HUD',
    category: 'retro-craft',
    subcategory: 'gaming-pixel',
    swatch: 'linear-gradient(135deg, #081108 0%, #143614 55%, #4af626 100%)',
    accent: '#4af626',
    tags: ['pipboy', 'fallout', 'hud', 'green', 'mono', 'scanlines', 'gaming'],
    css: createDarkThemeCss({
      bg: `repeating-linear-gradient(0deg, rgba(74, 246, 38, 0.045) 0px, rgba(74, 246, 38, 0.045) 1px, transparent 1px, transparent 4px),
    radial-gradient(circle at 50% 40%, #112611 0%, #081108 62%, #040904 100%) fixed`,
      bodyFont: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
      bodyColor: '#8df875',
      navBg: 'rgba(8, 17, 8, 0.94)',
      navBorder: '1px dashed rgba(74, 246, 38, 0.72)',
      guideBg: 'rgba(8, 17, 8, 0.9)',
      guideBorder: '1px dashed rgba(74, 246, 38, 0.5)',
      playerBg: 'rgba(5, 11, 5, 0.96)',
      playerBorder: '1px solid #4af626',
      accent: '#4af626',
      knob: '#bbf7d0',
      progressBg: 'rgba(74, 246, 38, 0.2)',
      blur: 'none',
      chipBg: 'rgba(10, 24, 10, 0.85)',
      chipBorder: '1px dashed rgba(74, 246, 38, 0.65)',
      chipColor: '#8df875',
      chipSelectedBg: '#4af626',
      chipSelectedText: '#040904',
      sidebarActiveBg: 'rgba(74, 246, 38, 0.14)',
      sidebarActiveBorder: '3px solid #4af626',
      extraCss: `ytmusic-carousel-shelf-basic-header-renderer .title,
ytmusic-shelf-renderer .header .title {
  color: #4af626 !important;
  text-transform: uppercase;
  letter-spacing: 0.1em !important;
  text-shadow: 0 0 8px rgba(74, 246, 38, 0.45);
}
ytmusic-two-row-item-renderer .image-wrapper {
  border: 1px dashed rgba(74, 246, 38, 0.5) !important;
  border-radius: 0 !important;
}`
    })
  },

  // =========================================================================
  // 5. Minimal & Monochrome
  // =========================================================================
  // -- True Dark & OLED --
  oled: {
    name: 'OLED Black',
    category: 'minimal-mono',
    subcategory: 'true-dark',
    swatch: 'linear-gradient(135deg, #000000, #18181b)',
    accent: '#ffffff',
    tags: ['oled', 'black', 'amoled', 'pure', 'minimal', 'dark'],
    css: `
html,
body {
  background: #000000 !important;
}
#nav-bar-background {
  background: rgba(0, 0, 0, 0.72) !important;
  backdrop-filter: blur(20px) !important;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08) !important;
}
ytmusic-guide-renderer,
#mini-guide-background {
  background: rgba(0, 0, 0, 0.85) !important;
  border-right: 1px solid rgba(255, 255, 255, 0.08) !important;
}
#player-bar-background {
  background: rgba(0, 0, 0, 0.88) !important;
  backdrop-filter: blur(24px) !important;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}
#progress-bar {
  --paper-slider-active-color: #ffffff !important;
  --paper-slider-knob-color: #ffffff !important;
}`
  },
  oledRed: {
    name: 'OLED Crimson',
    category: 'minimal-mono',
    subcategory: 'true-dark',
    swatch: 'linear-gradient(135deg, #000000 0%, #26040a 58%, #ff3b5c 100%)',
    accent: '#ff3b5c',
    tags: ['oled', 'amoled', 'red', 'crimson', 'black', 'dark', 'minimal'],
    css: createDarkThemeCss({
      bg: '#000000',
      navBg: 'rgba(0, 0, 0, 0.82)',
      navBorder: '1px solid rgba(255, 59, 92, 0.22)',
      guideBg: 'rgba(0, 0, 0, 0.9)',
      guideBorder: '1px solid rgba(255, 59, 92, 0.14)',
      playerBg: 'rgba(0, 0, 0, 0.92)',
      playerBorder: '1px solid rgba(255, 59, 92, 0.3)',
      accent: '#ff3b5c',
      knob: '#ff6b81',
      blur: '18px',
      saturate: '120%',
      sidebarActiveBg: 'rgba(255, 59, 92, 0.12)'
    })
  },
  oledBlue: {
    name: 'OLED Cobalt',
    category: 'minimal-mono',
    subcategory: 'true-dark',
    swatch: 'linear-gradient(135deg, #000000 0%, #0b1930 58%, #3b82f6 100%)',
    accent: '#3b82f6',
    tags: ['oled', 'amoled', 'blue', 'cobalt', 'black', 'dark', 'minimal'],
    css: createDarkThemeCss({
      bg: '#000000',
      navBg: 'rgba(0, 0, 0, 0.82)',
      navBorder: '1px solid rgba(59, 130, 246, 0.22)',
      guideBg: 'rgba(0, 0, 0, 0.9)',
      guideBorder: '1px solid rgba(59, 130, 246, 0.14)',
      playerBg: 'rgba(0, 0, 0, 0.92)',
      playerBorder: '1px solid rgba(59, 130, 246, 0.3)',
      accent: '#3b82f6',
      knob: '#93c5fd',
      blur: '18px',
      saturate: '120%',
      sidebarActiveBg: 'rgba(59, 130, 246, 0.12)'
    })
  },
  pitchCarbon: {
    lookalikeOf: 'slateMinimal',
    name: 'Matte Carbon',
    category: 'minimal-mono',
    subcategory: 'true-dark',
    swatch: 'linear-gradient(135deg, #121214 0%, #1c1c1f 55%, #a1a1aa 100%)',
    accent: '#a1a1aa',
    tags: ['carbon', 'matte', 'flat', 'grey', 'gray', 'silver', 'minimal'],
    css: createDarkThemeCss({
      bg: '#121214',
      navBg: '#121214',
      navBorder: '1px solid #27272a',
      guideBg: '#141416',
      guideBorder: '1px solid #27272a',
      playerBg: '#0e0e10',
      playerBorder: '1px solid #27272a',
      accent: '#a1a1aa',
      knob: '#e4e4e7',
      blur: 'none',
      sidebarActiveBg: 'rgba(161, 161, 170, 0.12)'
    })
  },

  // -- Brutalist & Editorial --
  brutalist: {
    name: 'Brutalist Mono',
    category: 'minimal-mono',
    subcategory: 'brutalist-editorial',
    swatch: 'linear-gradient(135deg, #171717 0%, #171717 50%, #e5e5e5 50%, #e5e5e5 100%)',
    accent: '#e5e5e5',
    tags: ['brutalist', 'mono', 'sharp', 'bw', 'minimal', 'editorial'],
    css: `
html,
body {
  background: #111111 !important;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace !important;
}
#nav-bar-background {
  background: #111111 !important;
  border-bottom: 2px solid #e5e5e5 !important;
}
ytmusic-guide-renderer,
#mini-guide-background {
  background: #141414 !important;
  border-right: 2px solid #3f3f46 !important;
}
#player-bar-background {
  background: #0a0a0a !important;
  border-top: 2px solid #e5e5e5;
}
ytmusic-thumbnail-renderer,
ytmusic-thumbnail-renderer img,
ytmusic-two-row-item-renderer .image-wrapper,
ytmusic-chip-cloud-chip-renderer a {
  border-radius: 0 !important;
}
ytmusic-two-row-item-renderer .image-wrapper {
  border: 1px solid #3f3f46 !important;
}
#progress-bar {
  --paper-slider-active-color: #f5f5f5 !important;
  --paper-slider-knob-color: #f5f5f5 !important;
}`
  },
  swissGrid: {
    name: 'Swiss Typographic',
    category: 'minimal-mono',
    subcategory: 'brutalist-editorial',
    swatch: 'linear-gradient(135deg, #141414 0%, #141414 55%, #e11d48 55%, #e11d48 100%)',
    accent: '#e11d48',
    tags: ['swiss', 'bauhaus', 'red', 'editorial', 'grid', 'sharp', 'minimal'],
    css: createDarkThemeCss({
      bg: '#141414',
      navBg: '#141414',
      navBorder: '2px solid #f4f4f5',
      guideBg: '#141414',
      guideBorder: '2px solid #3f3f46',
      playerBg: '#0c0c0c',
      playerBorder: '2px solid #e11d48',
      accent: '#e11d48',
      knob: '#f4f4f5',
      blur: 'none',
      chipBg: '#1c1c1e',
      chipBorder: '1px solid #52525b',
      chipSelectedBg: '#e11d48',
      chipSelectedText: '#ffffff',
      sidebarActiveBg: '#e11d48',
      extraCss: `ytmusic-carousel-shelf-basic-header-renderer .title,
ytmusic-shelf-renderer .header .title {
  text-transform: uppercase;
  letter-spacing: 0.08em !important;
  font-weight: 800 !important;
}
ytmusic-thumbnail-renderer,
ytmusic-thumbnail-renderer img,
ytmusic-two-row-item-renderer .image-wrapper,
ytmusic-chip-cloud-chip-renderer a {
  border-radius: 0 !important;
  color: var(--ytmusic-text-primary) !important;
}`
    })
  },
  slateMinimal: {
    name: 'Nordic Slate',
    category: 'minimal-mono',
    subcategory: 'brutalist-editorial',
    swatch: 'linear-gradient(135deg, #161920 0%, #242936 55%, #94a3b8 100%)',
    accent: '#94a3b8',
    tags: ['slate', 'nordic', 'calm', 'flat', 'minimal', 'cool', 'gray'],
    css: createDarkThemeCss({
      bg: '#161920',
      navBg: '#161920',
      navBorder: '1px solid #2b3140',
      guideBg: '#181c24',
      guideBorder: '1px solid #2b3140',
      playerBg: '#12151b',
      playerBorder: '1px solid #2b3140',
      accent: '#94a3b8',
      knob: '#cbd5e1',
      blur: 'none',
      sidebarActiveBg: 'rgba(148, 163, 184, 0.14)'
    })
  },
  inkPaper: {
    lookalikeOf: 'brutalist',
    name: 'Noir Ink',
    category: 'minimal-mono',
    subcategory: 'brutalist-editorial',
    swatch: 'linear-gradient(135deg, #0a0a0a 0%, #171717 70%, #ffffff 100%)',
    accent: '#f8fafc',
    tags: ['noir', 'ink', 'serif', 'editorial', 'minimal', 'black', 'white'],
    css: createDarkThemeCss({
      bg: '#0a0a0a',
      navBg: '#0a0a0a',
      navBorder: '1px solid rgba(255, 255, 255, 0.3)',
      guideBg: '#0a0a0a',
      guideBorder: '1px solid rgba(255, 255, 255, 0.18)',
      playerBg: '#050505',
      playerBorder: '1px solid rgba(255, 255, 255, 0.34)',
      accent: '#f8fafc',
      knob: '#f8fafc',
      blur: 'none',
      extraCss: `ytmusic-carousel-shelf-basic-header-renderer .title,
ytmusic-carousel-shelf-basic-header-renderer .title a,
ytmusic-shelf-renderer .header .title {
  font-family: Georgia, "Times New Roman", serif !important;
  letter-spacing: 0.02em !important;
}
ytmusic-two-row-item-renderer .image-wrapper {
  border: 1px solid rgba(255, 255, 255, 0.22) !important;
}`
    })
  },

  // =========================================================================
  // 6. Light & Pastel
  // =========================================================================
  // -- Crisp & Airy --
  arctic: {
    name: 'Arctic Frost (Light)',
    category: 'light-pastel',
    subcategory: 'crisp-airy',
    isLight: true,
    swatch: 'linear-gradient(135deg, #ffffff 0%, #dbeafe 55%, #2563eb 100%)',
    accent: '#2563eb',
    tags: ['light', 'white', 'arctic', 'frost', 'blue', 'clean', 'airy'],
    css: `
:root {
  --ytmusic-text-primary: #0f172a !important;
  --ytmusic-text-secondary: #475569 !important;
  --yt-spec-text-primary: #0f172a !important;
  --yt-spec-text-secondary: #475569 !important;
  --yt-spec-icon-active-other: #0f172a !important;
  --yt-spec-icon-inactive: #475569 !important;
  --yt-spec-brand-button-background: #2563eb !important;
}
html,
body {
  background:
    radial-gradient(circle at 12% 10%, rgba(147, 197, 253, 0.55) 0%, transparent 45%),
    radial-gradient(circle at 88% 90%, rgba(196, 181, 253, 0.45) 0%, transparent 45%),
    linear-gradient(160deg, #f8fafc 0%, #eff6ff 55%, #f1f5f9 100%) fixed !important;
  color: #0f172a !important;
}
#nav-bar-background {
  background: rgba(255, 255, 255, 0.78) !important;
  backdrop-filter: blur(20px) saturate(150%) !important;
  border-bottom: 1px solid rgba(15, 23, 42, 0.1) !important;
}
ytmusic-guide-renderer,
#mini-guide-background {
  background: rgba(255, 255, 255, 0.68) !important;
  backdrop-filter: blur(18px) !important;
  border-right: 1px solid rgba(15, 23, 42, 0.08) !important;
}
#player-bar-background {
  background: rgba(255, 255, 255, 0.88) !important;
  backdrop-filter: blur(24px) saturate(150%) !important;
  border-top: 1px solid rgba(37, 99, 235, 0.22);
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
  color: #0f172a !important;
  fill: #0f172a !important;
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
  color: #475569 !important;
}
ytmusic-search-box .search-box {
  background: rgba(255, 255, 255, 0.9) !important;
  border: 1px solid rgba(15, 23, 42, 0.14) !important;
  box-shadow: 0 2px 10px rgba(15, 23, 42, 0.06);
}
ytmusic-search-box input {
  color: #0f172a !important;
}
ytmusic-chip-cloud-chip-renderer a {
  background: rgba(255, 255, 255, 0.82) !important;
  border: 1px solid rgba(15, 23, 42, 0.12) !important;
  color: #0f172a !important;
}
ytmusic-chip-cloud-chip-renderer[is-selected] a {
  background: #2563eb !important;
  color: #ffffff !important;
}
ytmusic-guide-entry-renderer[active] tp-yt-paper-item {
  background: rgba(37, 99, 235, 0.12) !important;
  border-radius: 10px !important;
}
ytmusic-two-row-item-renderer .image-wrapper {
  box-shadow: 0 8px 20px rgba(15, 23, 42, 0.12) !important;
}
#progress-bar {
  --paper-slider-active-color: #2563eb !important;
  --paper-slider-knob-color: #1d4ed8 !important;
  --paper-slider-container-color: rgba(15, 23, 42, 0.16) !important;
}`
  },
  cloudPaper: {
    name: 'Warm Paper',
    category: 'light-pastel',
    subcategory: 'crisp-airy',
    isLight: true,
    swatch: 'linear-gradient(135deg, #faf6ef 0%, #ede3d2 60%, #c2410c 100%)',
    accent: '#c2410c',
    tags: ['light', 'paper', 'cream', 'warm', 'editorial', 'terracotta', 'sepia'],
    css: createLightThemeCss({
      bg: 'radial-gradient(circle at 18% 12%, rgba(251, 191, 36, 0.14) 0%, transparent 45%), linear-gradient(160deg, #faf6ef 0%, #f4ede1 60%, #ede3d2 100%) fixed',
      navBg: 'rgba(250, 246, 239, 0.84)',
      navBorder: '1px solid rgba(31, 25, 22, 0.12)',
      guideBg: 'rgba(244, 237, 225, 0.78)',
      guideBorder: '1px solid rgba(31, 25, 22, 0.1)',
      playerBg: 'rgba(240, 232, 218, 0.92)',
      playerBorder: '1px solid rgba(194, 65, 12, 0.24)',
      textPrimary: '#1f1916',
      textSecondary: '#625449',
      accent: '#c2410c',
      knob: '#ea580c',
      searchBg: 'rgba(255, 252, 246, 0.9)',
      searchBorder: '1px solid rgba(31, 25, 22, 0.14)',
      chipBg: 'rgba(255, 252, 246, 0.8)',
      chipBorder: '1px solid rgba(31, 25, 22, 0.12)',
      progressBg: 'rgba(31, 25, 22, 0.16)',
      cardShadow: '0 8px 20px rgba(31, 25, 22, 0.1)'
    })
  },
  solarizedLight: {
    name: 'Solarized Light',
    category: 'light-pastel',
    subcategory: 'crisp-airy',
    isLight: true,
    swatch: 'linear-gradient(135deg, #fdf6e3 0%, #eee8d5 58%, #268bd2 100%)',
    accent: '#268bd2',
    tags: ['light', 'solarized', 'cream', 'blue', 'dev', 'editor'],
    css: createLightThemeCss({
      bg: 'linear-gradient(160deg, #fdf6e3 0%, #f5eed8 58%, #eee8d5 100%) fixed',
      navBg: 'rgba(253, 246, 227, 0.86)',
      navBorder: '1px solid rgba(7, 54, 66, 0.12)',
      guideBg: 'rgba(238, 232, 213, 0.82)',
      guideBorder: '1px solid rgba(7, 54, 66, 0.1)',
      playerBg: 'rgba(238, 232, 213, 0.94)',
      playerBorder: '1px solid rgba(38, 139, 210, 0.28)',
      textPrimary: '#073642',
      textSecondary: '#4c6067',
      chipSelectedText: '#0b0d13',
      accent: '#268bd2',
      knob: '#2aa198',
      searchBg: 'rgba(255, 252, 244, 0.9)',
      searchBorder: '1px solid rgba(7, 54, 66, 0.14)',
      chipBg: 'rgba(255, 252, 244, 0.78)',
      chipBorder: '1px solid rgba(7, 54, 66, 0.14)',
      progressBg: 'rgba(7, 54, 66, 0.16)'
    })
  },
  minimalWhite: {
    name: 'Pure Studio',
    category: 'light-pastel',
    subcategory: 'crisp-airy',
    isLight: true,
    swatch: 'linear-gradient(135deg, #ffffff 0%, #f1f5f9 60%, #18181b 100%)',
    accent: '#18181b',
    tags: ['light', 'white', 'studio', 'minimal', 'clean', 'mono'],
    css: createLightThemeCss({
      bg: 'linear-gradient(180deg, #ffffff 0%, #f8fafc 100%) fixed',
      navBg: 'rgba(255, 255, 255, 0.9)',
      navBorder: '1px solid rgba(24, 24, 27, 0.1)',
      guideBg: 'rgba(248, 250, 252, 0.9)',
      guideBorder: '1px solid rgba(24, 24, 27, 0.08)',
      playerBg: 'rgba(255, 255, 255, 0.94)',
      playerBorder: '1px solid rgba(24, 24, 27, 0.12)',
      textPrimary: '#111827',
      textSecondary: '#4b5563',
      accent: '#18181b',
      knob: '#18181b',
      chipBg: '#f3f4f6',
      chipBorder: '1px solid rgba(24, 24, 27, 0.1)',
      progressBg: 'rgba(24, 24, 27, 0.15)',
      cardShadow: '0 8px 22px rgba(17, 24, 39, 0.1)'
    })
  },

  // -- Soft Pastels --
  sakuraLight: {
    name: 'Blossom Milk',
    category: 'light-pastel',
    subcategory: 'soft-pastels',
    isLight: true,
    swatch: 'linear-gradient(135deg, #fff5f7 0%, #ffe4e9 58%, #db2777 100%)',
    accent: '#db2777',
    tags: ['light', 'pastel', 'sakura', 'pink', 'cherry', 'blossom', 'cute'],
    css: createLightThemeCss({
      bg: 'radial-gradient(circle at 14% 12%, rgba(249, 168, 212, 0.42) 0%, transparent 46%), linear-gradient(160deg, #fff5f7 0%, #ffebf0 60%, #ffe4e9 100%) fixed',
      navBg: 'rgba(255, 245, 247, 0.84)',
      navBorder: '1px solid rgba(219, 39, 119, 0.14)',
      guideBg: 'rgba(255, 238, 243, 0.78)',
      guideBorder: '1px solid rgba(219, 39, 119, 0.1)',
      playerBg: 'rgba(255, 232, 239, 0.92)',
      playerBorder: '1px solid rgba(219, 39, 119, 0.24)',
      textPrimary: '#3b1d2a',
      textSecondary: '#7e4b62',
      accent: '#db2777',
      knob: '#ec4899',
      chipBg: 'rgba(255, 255, 255, 0.8)',
      chipBorder: '1px solid rgba(219, 39, 119, 0.16)',
      progressBg: 'rgba(59, 29, 42, 0.14)',
      cardShadow: '0 8px 20px rgba(131, 24, 67, 0.12)'
    })
  },
  matchaCream: {
    name: 'Matcha Latte',
    category: 'light-pastel',
    subcategory: 'soft-pastels',
    isLight: true,
    swatch: 'linear-gradient(135deg, #f3f7f0 0%, #e1ecd8 58%, #4d7c0f 100%)',
    accent: '#4d7c0f',
    tags: ['light', 'pastel', 'matcha', 'green', 'tea', 'calm', 'organic'],
    css: createLightThemeCss({
      bg: 'radial-gradient(circle at 82% 14%, rgba(163, 230, 53, 0.22) 0%, transparent 45%), linear-gradient(160deg, #f3f7f0 0%, #ebf2e6 60%, #e1ecd8 100%) fixed',
      navBg: 'rgba(243, 247, 240, 0.84)',
      navBorder: '1px solid rgba(77, 124, 15, 0.15)',
      guideBg: 'rgba(232, 240, 226, 0.78)',
      guideBorder: '1px solid rgba(77, 124, 15, 0.12)',
      playerBg: 'rgba(225, 236, 216, 0.92)',
      playerBorder: '1px solid rgba(77, 124, 15, 0.24)',
      textPrimary: '#1a2e1a',
      textSecondary: '#466046',
      accent: '#4d7c0f',
      knob: '#65a30d',
      chipBg: 'rgba(255, 255, 255, 0.78)',
      chipBorder: '1px solid rgba(77, 124, 15, 0.16)',
      progressBg: 'rgba(26, 46, 26, 0.15)',
      cardShadow: '0 8px 20px rgba(26, 46, 26, 0.1)'
    })
  },
  lavenderMist: {
    name: 'Lavender Cloud',
    category: 'light-pastel',
    subcategory: 'soft-pastels',
    isLight: true,
    swatch: 'linear-gradient(135deg, #f5f3ff 0%, #ede9fe 58%, #7c3aed 100%)',
    accent: '#7c3aed',
    tags: ['light', 'pastel', 'lavender', 'lilac', 'purple', 'soft', 'cloud'],
    css: createLightThemeCss({
      bg: 'radial-gradient(circle at 20% 12%, rgba(196, 181, 253, 0.42) 0%, transparent 48%), linear-gradient(160deg, #f5f3ff 0%, #ede9fe 60%, #e4ddfe 100%) fixed',
      navBg: 'rgba(245, 243, 255, 0.84)',
      navBorder: '1px solid rgba(124, 58, 237, 0.14)',
      guideBg: 'rgba(237, 233, 254, 0.78)',
      guideBorder: '1px solid rgba(124, 58, 237, 0.12)',
      playerBg: 'rgba(232, 226, 254, 0.92)',
      playerBorder: '1px solid rgba(124, 58, 237, 0.24)',
      textPrimary: '#1e1b4b',
      textSecondary: '#5b5687',
      accent: '#7c3aed',
      knob: '#8b5cf6',
      chipBg: 'rgba(255, 255, 255, 0.8)',
      chipBorder: '1px solid rgba(124, 58, 237, 0.16)',
      progressBg: 'rgba(30, 27, 75, 0.14)',
      cardShadow: '0 8px 20px rgba(46, 16, 101, 0.12)'
    })
  },
  peachSorbet: {
    name: 'Peach Sorbet',
    category: 'light-pastel',
    subcategory: 'soft-pastels',
    isLight: true,
    swatch: 'linear-gradient(135deg, #fff7ed 0%, #ffedd5 58%, #ea580c 100%)',
    accent: '#ea580c',
    tags: ['light', 'pastel', 'peach', 'apricot', 'coral', 'warm', 'summer'],
    css: createLightThemeCss({
      bg: 'radial-gradient(circle at 15% 15%, rgba(253, 186, 116, 0.4) 0%, transparent 48%), linear-gradient(160deg, #fff7ed 0%, #ffedd5 60%, #fee2c5 100%) fixed',
      navBg: 'rgba(255, 247, 237, 0.84)',
      navBorder: '1px solid rgba(234, 88, 12, 0.16)',
      guideBg: 'rgba(255, 237, 213, 0.78)',
      guideBorder: '1px solid rgba(234, 88, 12, 0.12)',
      playerBg: 'rgba(254, 229, 200, 0.92)',
      playerBorder: '1px solid rgba(234, 88, 12, 0.24)',
      textPrimary: '#2c1810',
      textSecondary: '#7c4e3b',
      chipSelectedText: '#0b0d13',
      accent: '#ea580c',
      knob: '#f97316',
      chipBg: 'rgba(255, 255, 255, 0.8)',
      chipBorder: '1px solid rgba(234, 88, 12, 0.16)',
      progressBg: 'rgba(44, 24, 16, 0.14)',
      cardShadow: '0 8px 20px rgba(124, 45, 18, 0.1)'
    })
  },

  // =========================================================================
  // 7. Aesthetic & Seasonal
  // =========================================================================
  // -- Seasons & Weather --
  autumnSpice: {
    lookalikeOf: 'terracotta',
    name: 'Autumn Maple',
    category: 'aesthetic-seasonal',
    subcategory: 'seasons-weather',
    swatch: 'radial-gradient(circle at 20% 20%, #ea580c, #3b130a 52%, #1f0c08)',
    accent: '#ea580c',
    tags: ['autumn', 'fall', 'maple', 'orange', 'crimson', 'season', 'cozy'],
    css: createDarkThemeCss({
      bg: `radial-gradient(circle at 18% 12%, rgba(234, 88, 12, 0.3) 0%, transparent 46%),
    radial-gradient(circle at 84% 86%, rgba(185, 28, 28, 0.24) 0%, transparent 48%),
    linear-gradient(160deg, #2a1009 0%, #1f0c08 55%, #120604 100%) fixed`,
      navBg: 'rgba(31, 12, 8, 0.54)',
      navBorder: '1px solid rgba(234, 88, 12, 0.22)',
      guideBg: 'rgba(26, 10, 7, 0.46)',
      guideBorder: '1px solid rgba(234, 88, 12, 0.14)',
      playerBg: 'rgba(18, 7, 4, 0.74)',
      playerBorder: '1px solid rgba(234, 88, 12, 0.28)',
      accent: '#ea580c',
      knob: '#fb923c',
      blur: '20px',
      saturate: '140%'
    })
  },
  winterFrost: {
    name: 'Glacier Night',
    category: 'aesthetic-seasonal',
    subcategory: 'seasons-weather',
    swatch: 'radial-gradient(circle at 80% 18%, #67e8f9, #0c284a 52%, #061326)',
    accent: '#67e8f9',
    tags: ['winter', 'glacier', 'ice', 'frost', 'blue', 'cyan', 'season'],
    css: createDarkThemeCss({
      bg: `radial-gradient(circle at 82% 14%, rgba(103, 232, 249, 0.22) 0%, transparent 46%),
    radial-gradient(circle at 18% 88%, rgba(56, 189, 248, 0.2) 0%, transparent 48%),
    linear-gradient(165deg, #0b203b 0%, #061326 56%, #030a14 100%) fixed`,
      navBg: 'rgba(6, 19, 38, 0.5)',
      navBorder: '1px solid rgba(103, 232, 249, 0.2)',
      guideBg: 'rgba(5, 16, 32, 0.42)',
      guideBorder: '1px solid rgba(103, 232, 249, 0.14)',
      playerBg: 'rgba(3, 10, 20, 0.72)',
      playerBorder: '1px solid rgba(103, 232, 249, 0.26)',
      accent: '#67e8f9',
      knob: '#e0f2fe',
      blur: '22px',
      saturate: '145%'
    })
  },
  springMeadow: {
    lookalikeOf: 'moss',
    name: 'Spring Bloom',
    category: 'aesthetic-seasonal',
    subcategory: 'seasons-weather',
    swatch: 'linear-gradient(135deg, #4ade80 0%, #081e1c 52%, #f472b6 100%)',
    accent: '#4ade80',
    tags: ['spring', 'bloom', 'meadow', 'mint', 'pink', 'floral', 'season'],
    css: createDarkThemeCss({
      bg: `radial-gradient(circle at 16% 12%, rgba(74, 222, 128, 0.22) 0%, transparent 46%),
    radial-gradient(circle at 86% 86%, rgba(244, 114, 182, 0.2) 0%, transparent 48%),
    linear-gradient(160deg, #0c2b26 0%, #081e1c 56%, #051312 100%) fixed`,
      navBg: 'rgba(8, 30, 28, 0.5)',
      navBorder: '1px solid rgba(74, 222, 128, 0.2)',
      guideBg: 'rgba(6, 24, 22, 0.42)',
      guideBorder: '1px solid rgba(244, 114, 182, 0.14)',
      playerBg: 'rgba(5, 19, 18, 0.72)',
      playerBorder: '1px solid rgba(74, 222, 128, 0.26)',
      accent: '#4ade80',
      knob: '#f472b6',
      blur: '20px',
      saturate: '145%'
    })
  },
  summerCoral: {
    name: 'Tropical Sunset',
    category: 'aesthetic-seasonal',
    subcategory: 'seasons-weather',
    swatch: 'linear-gradient(135deg, #fbbf24 0%, #3b0f3f 50%, #fb7185 100%)',
    accent: '#fb7185',
    tags: ['summer', 'tropical', 'sunset', 'coral', 'mango', 'season', 'warm'],
    css: createDarkThemeCss({
      bg: `radial-gradient(circle at 15% 10%, rgba(251, 191, 36, 0.24) 0%, transparent 45%),
    radial-gradient(circle at 86% 84%, rgba(251, 113, 133, 0.28) 0%, transparent 48%),
    linear-gradient(160deg, #240e38 0%, #140d29 58%, #0b0718 100%) fixed`,
      navBg: 'rgba(20, 13, 41, 0.5)',
      navBorder: '1px solid rgba(251, 113, 133, 0.24)',
      guideBg: 'rgba(16, 10, 34, 0.42)',
      guideBorder: '1px solid rgba(251, 191, 36, 0.16)',
      playerBg: 'rgba(12, 8, 26, 0.72)',
      playerBorder: '1px solid rgba(251, 113, 133, 0.3)',
      accent: '#fb7185',
      knob: '#fbbf24',
      blur: '22px',
      saturate: '150%'
    })
  },

  // -- Gemstones & Luxury --
  amethyst: {
    lookalikeOf: 'nebula',
    name: 'Royal Amethyst',
    category: 'aesthetic-seasonal',
    subcategory: 'gemstones-luxury',
    swatch: 'radial-gradient(circle at 22% 20%, #c084fc, #3b0764 52%, #130824)',
    accent: '#c084fc',
    tags: ['amethyst', 'gem', 'royal', 'purple', 'violet', 'luxury', 'crystal'],
    css: createDarkThemeCss({
      bg: `radial-gradient(circle at 20% 14%, rgba(168, 85, 247, 0.32) 0%, transparent 46%),
    radial-gradient(circle at 82% 86%, rgba(126, 34, 206, 0.26) 0%, transparent 48%),
    linear-gradient(160deg, #1d0a36 0%, #130824 58%, #0b0416 100%) fixed`,
      navBg: 'rgba(19, 8, 36, 0.58)',
      navBorder: '1px solid rgba(192, 132, 252, 0.26)',
      guideBg: 'rgba(15, 6, 28, 0.5)',
      guideBorder: '1px solid rgba(192, 132, 252, 0.16)',
      playerBg: 'rgba(11, 4, 22, 0.78)',
      playerBorder: '1px solid rgba(192, 132, 252, 0.32)',
      accent: '#c084fc',
      knob: '#e9d5ff',
      blur: '22px',
      saturate: '150%'
    })
  },
  sapphire: {
    name: 'Velvet Sapphire',
    category: 'aesthetic-seasonal',
    subcategory: 'gemstones-luxury',
    swatch: 'radial-gradient(circle at 22% 20%, #60a5fa, #1e3a8a 52%, #06112b)',
    accent: '#60a5fa',
    tags: ['sapphire', 'gem', 'royal', 'blue', 'velvet', 'luxury'],
    css: createDarkThemeCss({
      bg: `radial-gradient(circle at 20% 12%, rgba(59, 130, 246, 0.32) 0%, transparent 46%),
    radial-gradient(circle at 85% 88%, rgba(30, 64, 175, 0.3) 0%, transparent 50%),
    linear-gradient(160deg, #0b1e4d 0%, #06112b 58%, #030918 100%) fixed`,
      navBg: 'rgba(6, 17, 43, 0.58)',
      navBorder: '1px solid rgba(96, 165, 250, 0.26)',
      guideBg: 'rgba(5, 14, 36, 0.5)',
      guideBorder: '1px solid rgba(96, 165, 250, 0.16)',
      playerBg: 'rgba(3, 9, 24, 0.78)',
      playerBorder: '1px solid rgba(96, 165, 250, 0.32)',
      accent: '#60a5fa',
      knob: '#bfdbfe',
      blur: '22px',
      saturate: '150%'
    })
  },
  obsidianGold: {
    lookalikeOf: 'eclipse',
    name: 'Obsidian & Gold',
    category: 'aesthetic-seasonal',
    subcategory: 'gemstones-luxury',
    swatch: 'linear-gradient(135deg, #09090b 0%, #1c1917 58%, #eab308 100%)',
    accent: '#eab308',
    tags: ['obsidian', 'gold', 'black', 'luxury', 'premium', 'gem'],
    css: createDarkThemeCss({
      bg: `radial-gradient(circle at 80% 10%, rgba(234, 179, 8, 0.14) 0%, transparent 42%),
    linear-gradient(180deg, #0d0d10 0%, #09090b 100%) fixed`,
      navBg: 'rgba(9, 9, 11, 0.88)',
      navBorder: '1px solid rgba(234, 179, 8, 0.38)',
      guideBg: 'rgba(9, 9, 11, 0.84)',
      guideBorder: '1px solid rgba(234, 179, 8, 0.2)',
      playerBg: 'rgba(6, 6, 8, 0.94)',
      playerBorder: '1px solid rgba(234, 179, 8, 0.45)',
      accent: '#eab308',
      knob: '#fef08a',
      progressBg: 'rgba(234, 179, 8, 0.2)',
      blur: '18px',
      saturate: '125%',
      sidebarActiveBg: 'rgba(234, 179, 8, 0.14)',
      sidebarActiveBorder: '3px solid #eab308'
    })
  },
  jade: {
    name: 'Imperial Jade',
    category: 'aesthetic-seasonal',
    subcategory: 'gemstones-luxury',
    swatch: 'radial-gradient(circle at 20% 20%, #10b981, #064e3b 52%, #051916)',
    accent: '#10b981',
    tags: ['jade', 'emerald', 'gem', 'imperial', 'green', 'gold', 'luxury'],
    css: createDarkThemeCss({
      bg: `radial-gradient(circle at 18% 12%, rgba(16, 185, 129, 0.26) 0%, transparent 46%),
    radial-gradient(circle at 86% 88%, rgba(234, 179, 8, 0.1) 0%, transparent 45%),
    linear-gradient(160deg, #062b24 0%, #051916 58%, #020d0b 100%) fixed`,
      navBg: 'rgba(5, 25, 22, 0.6)',
      navBorder: '1px solid rgba(16, 185, 129, 0.28)',
      guideBg: 'rgba(4, 20, 18, 0.52)',
      guideBorder: '1px solid rgba(234, 179, 8, 0.18)',
      playerBg: 'rgba(2, 13, 11, 0.8)',
      playerBorder: '1px solid rgba(16, 185, 129, 0.34)',
      accent: '#10b981',
      knob: '#eab308',
      blur: '20px',
      saturate: '145%'
    })
  }
};

// Do not use :has() on the page's big containers (html, ytmusic-app-layout,
// ytmusic-player-page, #main-panel): Chrome then restyles the whole page every
// time something small changes inside them. YouTube Music does that dozens of
// times per song switch, which made a switch take twice as long. Use an attribute
// of the container itself, or one set by a script (data-ytm-song, immersive.js).
