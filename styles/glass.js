// The New Glass layout: floating top bar, sidebar and player bar.
// Loaded before themes.js, which puts the stylesheet together.

// Song / Video switch above the cover: a themed pill that only shows while the
// mouse is on the cover (or on the switch). Used by New Glass and Immersive.
const YTM_AV_SWITCH_CSS = `
ytmusic-app-layout[player-page-open] ytmusic-player-page #main-panel > .av {
  opacity: 0 !important;
  transition: opacity 200ms ease 250ms;
}
ytmusic-app-layout[player-page-open] ytmusic-player-page #main-panel > .av:is(:hover, :has(:focus-visible), :has(~ ytmusic-player:hover)) {
  opacity: 1 !important;
  transition-delay: 0s;
}
/* In full screen the mouse is always on the video, so hover can't hide it. */
ytmusic-app-layout[player-page-open] ytmusic-player-page[player-ui-state="FULLSCREEN"] #main-panel > .av {
  visibility: hidden !important;
}
ytmusic-app-layout[player-page-open] ytmusic-player-page #main-panel .av-toggle {
  box-sizing: border-box;
  gap: 2px;
  height: 36px !important;
  padding: 3px !important;
  border: 1px solid var(--ytm-glass-border-strong, rgba(255, 255, 255, 0.18));
  border-radius: 999px;
  background: var(--ytm-glass-surface-strong, rgba(14, 19, 32, 0.68));
}
ytmusic-app-layout[player-page-open] ytmusic-player-page #main-panel .av-toggle > button {
  height: 28px !important;
  margin: 0 !important;
  padding: 0 14px !important;
  border: none;
  border-radius: 999px;
  background: transparent;
  color: var(--ytmusic-text-secondary, rgba(255, 255, 255, 0.7)) !important;
  font-size: 13px;
  line-height: 28px;
  transition: background-color 160ms ease, color 160ms ease;
}
ytmusic-app-layout[player-page-open] ytmusic-player-page #main-panel .av-toggle > button:hover,
ytmusic-app-layout[player-page-open] ytmusic-player-page #main-panel .av-toggle > button[aria-pressed="true"] {
  color: var(--ytmusic-text-primary, #fff) !important;
}
ytmusic-app-layout[player-page-open] ytmusic-player-page #main-panel .av-toggle > button[aria-pressed="true"] {
  background: color-mix(in srgb, var(--ytm-accent, #38bdf8) 32%, transparent);
}
ytmusic-app-layout[player-page-open] ytmusic-player-page #main-panel .av-toggle > button:focus-visible {
  outline: 2px solid var(--ytm-accent, #38bdf8);
}
`;

// The left pill with the menu folded: only the menu button and the red icon.
const ytmFoldedPillCss = (page) => `
${page} ytmusic-nav-bar > .left-content {
  padding: 0 4px !important;
  gap: 0;
  justify-content: center;
}
${page} ytmusic-nav-bar #guide-button {
  margin: 0 !important;
  width: 36px !important;
  height: 36px !important;
  padding: 6px !important;
  flex: none !important;
}
${page} ytmusic-nav-bar ytmusic-logo {
  width: 24px !important;
  min-width: 24px;
  margin: 0 !important;
  overflow: hidden !important;
  flex: none !important;
  direction: ltr; /* the red icon is on the left in every language */
}`;

const YTM_GLASS_CSS = `
/* =========================================================================
   New Glass UI Mode: Floating oval capsules, clean sidebar, music notch
   ========================================================================= */

/* 0. Shared glass tokens: every floating surface uses the same blur, border,
      shadow, radius and spacing so the capsules, sidebar and notch match. */
:root {
  --ytm-glass-gap: 12px;
  --ytm-glass-pill-h: 44px;
  --ytm-glass-radius: 22px;
  --ytm-glass-blur: blur(14px) saturate(140%);
  --ytm-nav-h: 64px;
  --ytm-notch-h: 76px;
  --ytm-folded-menu-w: 72px; /* left pill with the menu folded, see 2c */
}

/* 1. Top bar floating capsules (no full-width dark slab) */
ytmusic-app-layout #nav-bar-background.ytmusic-app-layout,
#nav-bar-background {
  background: transparent !important;
  background-image: none !important;
  border: none !important;
  box-shadow: none !important;
  backdrop-filter: none !important;
}
/* YT Music keeps the scrollbar's width free at the right of the top bar. In Arabic
   and Hebrew the menu starts there, and has to line up with the sidebar. */
html[dir="rtl"] ytmusic-nav-bar {
  right: 0 !important;
}
/* YT Music's full-width divider under the top bar cuts across the floating pills. */
#nav-bar-divider {
  display: none !important;
}
ytmusic-nav-bar > .left-content,
ytmusic-nav-bar > .right-content,
ytmusic-search-box .search-box {
  background: var(--ytm-glass-surface-strong, rgba(14, 19, 32, 0.68)) !important;
  backdrop-filter: var(--ytm-glass-blur, blur(14px) saturate(140%));
  border: 1px solid var(--ytm-glass-border-strong, rgba(255, 255, 255, 0.18)) !important;
  box-shadow: var(--ytm-glass-shadow, 0 10px 30px rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.12));
  box-sizing: border-box !important;
  height: var(--ytm-glass-pill-h) !important;
  border-radius: 999px !important;
}
ytmusic-nav-bar > .left-content,
ytmusic-nav-bar > .right-content {
  padding: 0 12px !important;
  transform: translateZ(0) !important;
}
/* Align the pills on one line: left pill flush with the sidebar, right pill
   flush with the window edge (YT Music otherwise parks it ~100px in). */
ytmusic-nav-bar > .left-content {
  margin-inline-start: var(--ytm-glass-gap) !important;
}
ytmusic-nav-bar > .right-content {
  top: calc((var(--ytm-nav-h) - var(--ytm-glass-pill-h)) / 2) !important;
  inset-inline-end: var(--ytm-glass-gap) !important;
}
ytmusic-nav-bar .center-content {
  display: flex !important;
  align-items: center !important;
}
/* YT Music lines the search bar up with its centered 1478px column. Rows here
   use the full width (2d), so it's centered in the window instead. */
@media (min-width: 1150px) {
  ytmusic-nav-bar .center-content {
    position: absolute !important;
    left: 50% !important;
    right: auto !important;
    width: 480px !important;
    margin: 0 !important;
    padding: 0 !important;
    transform: translateX(-50%) !important;
  }
  ytmusic-nav-bar .center-content ytmusic-search-box {
    width: 100% !important;
    margin: 0 !important;
  }
  ytmusic-nav-bar > .right-content {
    position: absolute !important;
  }
}
/* Narrower: the pills sit side by side, so keep the same gap between them and
   to the window edge. */
@media (max-width: 1149px) {
  ytmusic-nav-bar > .right-content {
    margin-inline-end: var(--ytm-glass-gap) !important;
  }
  ytmusic-nav-bar .center-content {
    box-sizing: border-box !important;
    padding-inline-end: var(--ytm-glass-gap) !important;
  }
}
ytmusic-search-box .search-box {
  transition: border-color 160ms ease, box-shadow 160ms ease !important;
}
ytmusic-search-box .search-box:focus-within {
  border-color: var(--ytm-accent, #38bdf8) !important;
  box-shadow: 0 0 0 2px color-mix(in srgb, var(--ytm-accent, #38bdf8) 30%, transparent), 0 8px 26px rgba(0, 0, 0, 0.34);
}

/* 2. Clean floating glass sidebar (no dark rectangular box behind it) */
tp-yt-app-drawer#guide,
tp-yt-app-drawer#guide #contentContainer,
#contentContainer.tp-yt-app-drawer,
ytmusic-app-layout #guide-wrapper,
#guide-wrapper.ytmusic-app-layout,
ytmusic-app-layout #mini-guide-background,
#mini-guide-background.ytmusic-app-layout {
  background: transparent !important;
  background-image: none !important;
  border: none !important;
  box-shadow: none;
  backdrop-filter: none !important;
}
ytmusic-guide-renderer {
  /* The top pill sits centered in the nav row, leaving (nav-h - pill-h) / 2
     below it. The sidebar is pulled up by that much so it starts right at the
     pill's bottom edge: pill and sidebar form one panel (see 2b). */
  --ytm-guide-lift: calc((var(--ytm-nav-h) - var(--ytm-glass-pill-h)) / 2);
  margin: calc(0px - var(--ytm-guide-lift)) 0 0 !important;
  margin-inline-start: var(--ytm-glass-gap) !important;
  /* The guide container is taller than the viewport; size the panel itself so
     its bottom edge keeps the same gap as everything else. */
  height: calc(100vh - var(--ytm-nav-h) - var(--ytm-glass-gap) + var(--ytm-guide-lift)) !important;
  border-radius: var(--ytm-glass-radius) !important;
  background: var(--ytm-glass-surface-strong, rgba(14, 19, 32, 0.68)) !important;
  backdrop-filter: var(--ytm-glass-blur, blur(14px) saturate(140%)) !important;
  border: 1px solid var(--ytm-glass-border-strong, rgba(255, 255, 255, 0.18)) !important;
  box-shadow: var(--ytm-glass-shadow, 0 10px 30px rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.12));
  box-sizing: border-box !important;
  overflow: hidden !important;
  contain: layout paint;
  transform: translateZ(0) !important;
}
ytmusic-guide-entry-renderer tp-yt-paper-item {
  border-radius: 999px !important;
  margin: 2px 8px !important;
}
#divider.ytmusic-guide-renderer {
  margin: 8px 16px !important;
  opacity: 0.35 !important;
}

/* 2b. Left pill + sidebar as one panel: the pill keeps its rounded top, the
       sidebar its rounded bottom, and no border or shadow runs between them.
       Also on the player page, where the sidebar stays (Immersive Player
       rolls it up into the pill). Not in narrow windows, where
       YT Music hides the sidebar. */
@media (min-width: 792px) {
  ytmusic-app ytmusic-nav-bar > .left-content {
    border-radius: var(--ytm-glass-radius) var(--ytm-glass-radius) 0 0 !important;
    border-bottom-color: transparent !important;
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.12);
  }
  ytmusic-app ytmusic-guide-renderer {
    border-radius: 0 0 var(--ytm-glass-radius) var(--ytm-glass-radius) !important;
    border-top: none !important;
    box-shadow: var(--ytm-glass-panel-shadow, 0 14px 30px rgba(0, 0, 0, 0.3));
  }
}

/* 2c. Folded menu: the pill is as narrow as the mini sidebar (72px), so it
       holds the menu button and only the red YouTube icon, not the wordmark. */
${ytmFoldedPillCss(':where(html:not([data-ytm-menu-open])) ytmusic-app[guide-collapsed] ytmusic-app-layout#layout')}

/* 2d. Wide screens: rows use the window's width instead of YT Music's
       centered 1478px column (more covers per row). Compact trims the side
       margins further (YTM_GLASS_COMPACT_CSS, applied after this). */
@media (min-width: 1150px) {
  /* YT Music sets its 1478px cap on ytmusic-app, so override it there. */
  html:not(.library) ytmusic-app {
    --ytmusic-content-width: calc(100vw - var(--ytmusic-guide-width, 240px) - var(--ytmusic-scrollbar-width, 15px) - 120px) !important;
  }
}
/* Card sizes no longer follow the row width (YT Music sizes them from it):
   covers are at most 196px, so wide rows show more, not bigger. On smaller
   screens they shrink until as many fit as in YT Music's own layout: 6, or 5
   on small laptops. Videos get the same height (16:9), song-list columns stay
   about as wide as on a normal screen. */
ytmusic-carousel {
  --ytm-card-count: 6;
  --ytm-card-w: clamp(132px, calc((var(--ytmusic-content-width, 1228px) - 24px * (var(--ytm-card-count) - 1) - 12px) / var(--ytm-card-count)), 196px);
}
@media (max-width: 1330px) {
  ytmusic-carousel {
    --ytm-card-count: 5;
  }
}
ytmusic-carousel ytmusic-two-row-item-renderer[aspect-ratio*="SQUARE"] {
  width: var(--ytm-card-w) !important;
}
ytmusic-carousel ytmusic-two-row-item-renderer[aspect-ratio*="16_9"] {
  width: calc(var(--ytm-card-w) * 16 / 9) !important;
}
ytmusic-carousel ytmusic-responsive-list-item-renderer {
  width: 480px !important;
}
/* A row whose items already fit is only as wide as its items and starts at the
   same left edge as the full-width rows; longer rows still fill the width and
   scroll. (Centered, short rows sat far to the right on very wide screens.) */
ytmusic-section-list-renderer #contents > ytmusic-carousel-shelf-renderer {
  width: fit-content !important;
  min-width: min(600px, var(--ytmusic-content-width, 100%)) !important;
  max-width: var(--ytmusic-content-width, 100%) !important;
  margin-inline: max(0px, calc((100% - var(--ytmusic-content-width, 100%)) / 2)) auto !important;
}
ytmusic-section-list-renderer #contents > ytmusic-carousel-shelf-renderer div.ytmusic-shelf,
ytmusic-section-list-renderer #contents > ytmusic-carousel-shelf-renderer ytmusic-carousel {
  width: auto !important;
  max-width: 100% !important;
}
ytmusic-section-list-renderer #contents > ytmusic-carousel-shelf-renderer ytmusic-carousel #items {
  width: max-content !important;
  max-width: 100% !important;
  /* YT Music centers one to three covers in the row's minimum width. */
  margin-inline: 0 auto !important;
}

/* Long rows run on to the edge of the window. Cut off at the side margin, the
   covers left an empty strip that looked like a bar. The same space follows
   the last item, so scrolled to the end it lines up with the header again. */
@media (min-width: 1150px) {
  html:not(.library) ytmusic-section-list-renderer #contents > ytmusic-carousel-shelf-renderer {
    --ytm-row-bleed: max(0px, calc((100vw - var(--ytmusic-guide-width, 240px) - var(--ytmusic-scrollbar-width, 15px) - var(--ytmusic-content-width, 100vw)) / 2));
  }
  html:not(.library) ytmusic-section-list-renderer #contents > ytmusic-carousel-shelf-renderer ytmusic-carousel {
    margin-inline-end: calc(-1 * var(--ytm-row-bleed)) !important;
    max-width: none !important;
  }
  html:not(.library) ytmusic-section-list-renderer #contents > ytmusic-carousel-shelf-renderer ytmusic-carousel #items {
    box-sizing: border-box;
    padding-inline-end: max(8px, var(--ytm-row-bleed)) !important;
  }
}

/* 3. Compact Floating Music Notch (new <ytmusic-miniplayer> + legacy <ytmusic-player-bar>) */
:root,
ytmusic-app,
ytmusic-app-layout {
  --ytmusic-player-bar-height: 0px !important;
}
ytmusic-app-layout,
ytmusic-app-layout #content,
#content.ytmusic-app-layout,
ytmusic-app-layout > [slot="content"] {
  bottom: 0 !important;
  margin-bottom: 0 !important;
  max-height: none !important;
}
ytmusic-browse-response,
ytmusic-search-page {
  padding-bottom: calc(var(--ytm-notch-h) + 2 * var(--ytm-glass-gap)) !important;
}
/* Player page opening: YT Music slides the page up over 0.3s and only then
   hides the page behind it in one step, so the blurred background popped in
   at the end. Fading that page out over the same 0.3s (and back in on
   close) lets the blur come in together with the slide. Opacity only, so it
   stays on the compositor. */
ytmusic-app-layout > #content {
  transition: opacity 300ms cubic-bezier(0.2, 0, 0.6, 1);
}
ytmusic-app-layout[player-page-open] > #content {
  opacity: 0 !important;
}
/* Player page: album art and the Up Next panel end one gap above the notch
   instead of running underneath it. */
ytmusic-app-layout[player-page-open] ytmusic-player-page #main-panel,
ytmusic-app-layout[player-page-open] ytmusic-player-page #side-panel {
  margin-bottom: calc(var(--ytm-notch-h) + 2 * var(--ytm-glass-gap)) !important;
}
ytmusic-app-layout #player-bar-background.ytmusic-app-layout,
ytmusic-app-layout[player-visible_] #player-bar-background.ytmusic-app-layout,
#layout #player-bar-background,
#player-bar-background {
  display: none !important;
  visibility: hidden !important;
  opacity: 0 !important;
  height: 0 !important;
  pointer-events: none !important;
}
ytmusic-miniplayer.ytMusicMiniPlayerHost,
ytmusic-miniplayer[slot="player-bar"],
ytmusic-miniplayer {
  container-type: normal !important;
  position: fixed !important;
  bottom: var(--ytm-glass-gap) !important;
  left: 0 !important;
  right: 0 !important;
  margin-left: auto !important;
  margin-right: auto !important;
  width: min(940px, calc(100vw - 32px)) !important;
  min-width: 0 !important;
  max-width: calc(100vw - 32px) !important;
  height: var(--ytm-notch-h) !important;
  border-radius: 999px !important;
  background: var(--ytm-glass-surface-strong, rgba(14, 19, 32, 0.68)) !important;
  backdrop-filter: var(--ytm-glass-blur, blur(14px) saturate(140%)) !important;
  border: 1px solid var(--ytm-glass-border-strong, rgba(255, 255, 255, 0.18)) !important;
  box-shadow: var(--ytm-glass-shadow, 0 10px 30px rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.12)) !important;
  box-sizing: border-box !important;
  transform: translateZ(0) !important;
  will-change: transform !important;
  /* Equal columns on both sides keep play/pause in the exact middle, whatever
     the length of the title, time or like count. */
  display: grid !important;
  grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr) !important;
  align-items: center !important;
  gap: 12px !important;
  padding: 0 22px 16px !important;
  box-sizing: border-box !important;
  overflow: visible !important;
  z-index: 90 !important;
  --yt-sys-color-baseline--ten-percent-layer: var(--ytm-progress-track, rgba(255, 255, 255, 0.22)) !important;
}
/* Progress bar: moved inside the notch along its bottom edge. YT Music's
   range input is only 3-5px tall (and grows on hover), which made it fiddly
   to grab. The input is now a steady 20px hit area; only a 4px strip of its
   own background (YT Music paints the fill there) is drawn. */
ytmusic-miniplayer .ytMusicMiniPlayerProgressBarWrapper {
  position: absolute !important;
  top: auto !important;
  bottom: 4px !important;
  transform: none !important;
  left: 38px !important; /* in line with the cover */
  right: 38px !important;
  width: auto !important;
  height: 20px !important;
  display: flex !important;
  align-items: center !important;
  z-index: 4 !important;
}
ytmusic-miniplayer .ytMusicMiniPlayerProgressBar,
ytmusic-miniplayer .ytMusicMiniPlayerProgressBar:hover,
ytmusic-miniplayer .ytMusicMiniPlayerProgressBar:active,
ytmusic-miniplayer .ytMusicMiniPlayerProgressBar:focus-visible {
  -webkit-appearance: none !important;
  appearance: none !important;
  width: 100% !important;
  height: 20px !important;
  margin: 0 !important;
  cursor: pointer !important;
  background-size: 100% 4px !important;
  background-position: center !important;
  background-repeat: no-repeat !important;
  box-shadow: none !important;
  transition: background-size 120ms ease !important;
  /* Rounds the ends of the strip: a half circle on each side, all between. */
  --ytm-cap: 2px;
  -webkit-mask:
    radial-gradient(circle at 100% 50%, #000 calc(var(--ytm-cap) - 0.25px), transparent calc(var(--ytm-cap) + 0.25px)) left / var(--ytm-cap) 100% no-repeat,
    radial-gradient(circle at 0 50%, #000 calc(var(--ytm-cap) - 0.25px), transparent calc(var(--ytm-cap) + 0.25px)) right / var(--ytm-cap) 100% no-repeat,
    linear-gradient(#000, #000) center / calc(100% - 2 * var(--ytm-cap)) 100% no-repeat !important;
}
ytmusic-miniplayer .ytMusicMiniPlayerProgressBarWrapper:hover .ytMusicMiniPlayerProgressBar,
ytmusic-miniplayer .ytMusicMiniPlayerProgressBar:active {
  background-size: 100% 6px !important;
  --ytm-cap: 3px;
}
ytmusic-miniplayer .ytMusicMiniPlayerProgressBar::-webkit-slider-runnable-track {
  height: 20px !important;
}
ytmusic-miniplayer .ytMusicMiniPlayerProgressBar::-webkit-slider-thumb,
ytmusic-miniplayer .ytMusicMiniPlayerProgressBar:hover::-webkit-slider-thumb,
ytmusic-miniplayer .ytMusicMiniPlayerProgressBar:active::-webkit-slider-thumb,
ytmusic-miniplayer.ytMusicMiniPlayerHost:hover .ytMusicMiniPlayerProgressBar::-webkit-slider-thumb {
  -webkit-appearance: none !important;
  appearance: none !important;
  box-sizing: border-box !important;
  width: 14px !important;
  height: 14px !important;
  margin-top: 3px !important;
  border-radius: 50% !important;
  background: #ffffff !important;
  border: 2px solid var(--ytm-accent, #38bdf8) !important;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.4) !important;
  transition: transform 120ms ease !important;
}
ytmusic-miniplayer .ytMusicMiniPlayerProgressBarWrapper:hover .ytMusicMiniPlayerProgressBar::-webkit-slider-thumb {
  transform: scale(1.15) !important;
}
ytmusic-miniplayer .ytMusicMiniPlayerLeftSection,
ytmusic-miniplayer .ytMusicMiniPlayerMiddleSection,
ytmusic-miniplayer .ytMusicMiniPlayerRightSection {
  position: static !important;
  top: auto !important;
  right: auto !important;
  bottom: auto !important;
  left: auto !important;
  transform: none !important;
  margin: 0 !important;
  padding: 0 !important;
  width: auto !important;
  box-sizing: border-box !important;
}
ytmusic-miniplayer .ytMusicMiniPlayerLeftSection {
  display: flex !important;
  align-items: center !important;
  flex: 1 1 200px !important;
  min-width: 120px !important;
  overflow: hidden !important;
}
ytmusic-miniplayer .ytmusicTrackInfoHost {
  display: flex !important;
  align-items: center !important;
  gap: 10px !important;
  width: 100% !important;
  min-width: 0 !important;
  overflow: hidden !important;
}
ytmusic-miniplayer .ytmusicTrackInfoThumbnailWrapper {
  display: block !important;
  width: 42px !important;
  height: 42px !important;
  min-width: 42px !important;
  aspect-ratio: 1 / 1 !important;
  border-radius: 10px !important;
  overflow: hidden !important;
  flex-shrink: 0 !important;
}
ytmusic-miniplayer .ytmusicTrackInfoThumbnail {
  width: 100% !important;
  height: 100% !important;
  object-fit: cover !important;
}
ytmusic-miniplayer .ytmusicTrackInfoContentInfoWrapper {
  display: flex !important;
  flex-direction: column !important;
  justify-content: center !important;
  min-width: 0 !important;
  overflow: hidden !important;
}
ytmusic-miniplayer .ytmusicTrackInfoTitle {
  display: block !important;
  font-size: 13px !important;
  font-weight: 600 !important;
  white-space: nowrap !important;
  overflow: hidden !important;
  text-overflow: ellipsis !important;
}
ytmusic-miniplayer .ytmusicTrackInfoByline {
  display: block !important;
  font-size: 11.5px !important;
  opacity: 0.92 !important;
  white-space: nowrap !important;
  overflow: hidden !important;
  text-overflow: ellipsis !important;
}
ytmusic-miniplayer .ytMusicMiniPlayerMiddleSection {
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
  flex: 0 0 auto !important;
}
ytmusic-miniplayer .ytmusicPlayerControlsMainControls {
  display: flex !important;
  align-items: center !important;
  gap: 2px !important;
  width: auto !important;
}
ytmusic-miniplayer .ytMusicMiniPlayerRightSection {
  display: flex !important;
  align-items: center !important;
  justify-content: flex-end !important;
  flex: 0 1 auto !important;
  min-width: 0 !important;
  gap: 6px !important;
}
ytmusic-miniplayer .ytMusicMiniPlayerVolumeWrapper {
  position: relative !important;
}
ytmusic-miniplayer .ytMusicMiniPlayerTimeInfo {
  display: block !important;
  font-size: 11px !important;
  opacity: 0.92 !important;
  white-space: nowrap !important;
}
ytmusic-miniplayer .ytMusicMiniPlayerActionBar {
  display: flex !important;
  align-items: center !important;
}
/* Player page: a long title is cut off. While the mouse is on the bar it wraps
   and the bar grows upward; the cover, buttons and progress bar are held at the
   bottom, so nothing clickable moves. A title that fits changes nothing. */
ytmusic-app-layout[player-page-open] ytmusic-miniplayer {
  --ytm-bar-row: calc(var(--ytm-notch-h) - 18px); /* minus padding and border */
  border-radius: calc(var(--ytm-notch-h) / 2) !important;
  grid-template-rows: minmax(0, 1fr) !important;
  align-items: end !important;
  interpolate-size: allow-keywords;
  transition: height 200ms cubic-bezier(0.2, 0, 0, 1) !important;
}
ytmusic-app-layout[player-page-open] ytmusic-miniplayer:hover {
  height: auto !important;
}
ytmusic-app-layout[player-page-open] ytmusic-miniplayer :is(.ytMusicMiniPlayerMiddleSection, .ytMusicMiniPlayerRightSection) {
  height: var(--ytm-bar-row) !important;
}
ytmusic-app-layout[player-page-open] ytmusic-miniplayer .ytMusicMiniPlayerLeftSection {
  align-self: stretch !important;
  align-items: stretch !important;
  min-height: var(--ytm-bar-row) !important;
}
ytmusic-app-layout[player-page-open] ytmusic-miniplayer .ytmusicTrackInfoHost {
  height: auto !important;
}
ytmusic-app-layout[player-page-open] ytmusic-miniplayer .ytmusicTrackInfoThumbnailWrapper {
  align-self: flex-end !important;
  margin-bottom: calc((var(--ytm-bar-row) - 42px) / 2) !important;
}
/* The artist and album links under the title are clickable too: the text hangs
   from the bottom, so only the title's extra lines go up. */
ytmusic-app-layout[player-page-open] ytmusic-miniplayer .ytmusicTrackInfoContentInfoWrapper {
  align-self: stretch !important;
  justify-content: flex-end !important;
  padding-bottom: 9px !important;
}
ytmusic-app-layout[player-page-open] ytmusic-miniplayer:hover .ytmusicTrackInfoContentInfoWrapper {
  padding-top: 9px !important;
}
/* Stays wrapped until the bar has shrunk again. */
ytmusic-app-layout[player-page-open] ytmusic-miniplayer .ytmusicTrackInfoTitle,
ytmusic-app-layout[player-page-open] ytmusic-miniplayer .ytmusicTrackInfoTitle > span {
  flex-shrink: 0 !important;
  transition: text-wrap-mode 0s linear 200ms allow-discrete !important;
}
ytmusic-app-layout[player-page-open] ytmusic-miniplayer:hover .ytmusicTrackInfoTitle,
ytmusic-app-layout[player-page-open] ytmusic-miniplayer:hover .ytmusicTrackInfoTitle > span {
  white-space: normal !important;
  overflow-wrap: anywhere !important;
  transition-delay: 0s !important;
}
@media (prefers-reduced-motion: reduce) {
  ytmusic-app-layout[player-page-open] ytmusic-miniplayer,
  ytmusic-app-layout[player-page-open] ytmusic-miniplayer .ytmusicTrackInfoTitle,
  ytmusic-app-layout[player-page-open] ytmusic-miniplayer .ytmusicTrackInfoTitle > span {
    transition: none !important;
  }
}
/* Narrower windows: the right side has to fit in its half, so the least used
   items go first (time, captions, then shuffle and repeat). */
@media (max-width: 970px) {
  ytmusic-miniplayer .ytMusicMiniPlayerTimeInfo {
    display: none !important;
  }
}
@media (max-width: 850px) {
  ytmusic-miniplayer .ytMusicMiniPlayerRightSection > div:not([class*="ytMusic"]) {
    display: none !important;
  }
}
@media (max-width: 770px) {
  ytmusic-miniplayer .ytmusicPlayerControlsShuffleButton,
  ytmusic-miniplayer .ytmusicPlayerControlsRepeatButton {
    display: none !important;
  }
}
@media (max-width: 820px) {
  ytmusic-miniplayer .ytMusicMiniPlayerLeftSection {
    max-width: 165px !important;
  }
}
ytmusic-app :is(#layout, ytmusic-app-layout) > ytmusic-player-bar {
  position: fixed !important;
  bottom: var(--ytm-glass-gap) !important;
  left: 0 !important;
  right: 0 !important;
  margin-left: auto !important;
  margin-right: auto !important;
  width: min(880px, calc(100vw - 32px)) !important;
  min-width: 0 !important;
  max-width: calc(100vw - 32px) !important;
  height: 66px !important;
  border-radius: 999px !important;
  background: var(--ytm-glass-surface-strong, rgba(14, 19, 32, 0.68)) !important;
  backdrop-filter: var(--ytm-glass-blur, blur(14px) saturate(140%)) !important;
  border: 1px solid var(--ytm-glass-border-strong, rgba(255, 255, 255, 0.18)) !important;
  box-shadow: var(--ytm-glass-shadow, 0 10px 30px rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.12));
  box-sizing: border-box !important;
  transform: translateZ(0) !important;
  will-change: transform !important;
  display: grid !important;
  grid-template-columns: auto minmax(0, 1fr) auto !important;
  grid-template-areas: "start middle end" !important;
  align-items: center;
  gap: 10px;
  padding: 0 16px !important;
  box-sizing: border-box !important;
  overflow: visible !important;
  z-index: 90 !important;
}
ytmusic-app-layout[player-ui-state="INACTIVE"] > [slot="player-bar"],
ytmusic-app-layout[player-ui-state="INACTIVE"] ytmusic-player-bar,
ytmusic-player-bar[hidden],
ytmusic-miniplayer[hidden] {
  display: none !important;
}
/* YT Music fixes both side groups at 328px, for a bar as wide as the window.
   In the 880px notch that left ~170px for the cover, title and like buttons,
   which then ran under the right-hand buttons. */
ytmusic-player-bar .left-controls,
ytmusic-player-bar #left-controls {
  grid-area: start !important;
  width: auto !important;
  padding: 0 !important;
  margin: 0 !important;
  gap: 2px;
}
ytmusic-player-bar .middle-controls,
ytmusic-player-bar #middle-controls {
  grid-area: middle !important;
  min-width: 0 !important;
  overflow: hidden !important;
  margin: 0 auto !important;
  padding: 0 6px !important;
}
ytmusic-player-bar .right-controls,
ytmusic-player-bar #right-controls {
  grid-area: end !important;
  width: auto !important;
  /* The volume slider opens over the progress bar and must get the clicks. */
  z-index: 5 !important;
  padding: 0 !important;
  margin: 0 !important;
  justify-self: end !important;
}
/* The title shortens instead of pushing the like buttons out. */
ytmusic-player-bar .middle-controls {
  max-width: 100% !important;
  box-sizing: border-box !important;
}
ytmusic-player-bar .content-info-wrapper {
  min-width: 0;
}
ytmusic-player-bar .content-info-wrapper :is(.title, .byline-wrapper, .subtitle, .byline) {
  min-width: 0;
  max-width: 100% !important;
}
/* Laid out as flex by YT Music, which cuts the text off without an ellipsis. */
ytmusic-player-bar .content-info-wrapper .byline {
  display: block !important;
  white-space: nowrap !important;
}
ytmusic-player-bar .content-info-wrapper .byline > * {
  display: inline !important;
}
/* The volume slider takes 100px in the row even while hidden: let it pop up
   above the mute button instead. */
ytmusic-player-bar #volume-slider {
  position: absolute !important;
  inset-inline-start: 0 !important;
  bottom: 100% !important;
  box-sizing: border-box;
  width: 132px !important;
  padding: 0 8px !important;
  border-radius: 999px;
  background: var(--ytm-glass-popup, rgba(12, 16, 26, 0.93));
}
/* A clicked slider keeps the focus and would stay open over the progress bar. */
ytmusic-player-bar .right-controls:not(:hover) #volume-slider {
  opacity: 0 !important;
  pointer-events: none !important;
}
ytmusic-player-bar #progress-bar {
  left: 34px !important;
  right: 34px !important;
  width: calc(100% - 68px) !important;
  --paper-slider-height: 4px !important;
}
/* Player page: the bar grows upward for a long title here too (see the new
   player bar above). */
ytmusic-app #layout[player-page-open] > ytmusic-player-bar {
  --ytm-bar-row: 64px;
  border-radius: 33px !important;
  grid-template-rows: minmax(0, 1fr);
  align-items: end;
  interpolate-size: allow-keywords;
  transition: height 200ms cubic-bezier(0.2, 0, 0, 1);
}
ytmusic-app #layout[player-page-open] > ytmusic-player-bar:hover {
  height: auto !important;
}
ytmusic-app #layout[player-page-open] > ytmusic-player-bar :is(.left-controls, .right-controls, .middle-controls-buttons) {
  height: var(--ytm-bar-row) !important;
  align-items: center;
}
ytmusic-app #layout[player-page-open] > ytmusic-player-bar .middle-controls {
  align-self: stretch;
  align-items: flex-end;
  min-height: var(--ytm-bar-row) !important;
}
/* On the bottom edge instead of the top one, which moves when the bar grows. */
ytmusic-app #layout[player-page-open] > ytmusic-player-bar #progress-bar {
  top: auto !important;
  bottom: -34px !important; /* YT Music also shifts it up by half its 34px */
}
ytmusic-app #layout[player-page-open] > ytmusic-player-bar .thumbnail-image-wrapper {
  margin-bottom: calc((var(--ytm-bar-row) - 40px) / 2) !important;
}
ytmusic-app #layout[player-page-open] > ytmusic-player-bar .content-info-wrapper {
  align-self: stretch;
  display: flex !important;
  flex-direction: column;
  justify-content: flex-end;
  box-sizing: border-box;
  padding-bottom: 12px !important;
}
ytmusic-app #layout[player-page-open] > ytmusic-player-bar:hover .content-info-wrapper {
  padding-top: 12px !important;
}
ytmusic-app #layout[player-page-open] > ytmusic-player-bar .content-info-wrapper > .title {
  flex-shrink: 0;
  transition: text-wrap-mode 0s linear 200ms allow-discrete;
}
ytmusic-app #layout[player-page-open] > ytmusic-player-bar:hover .content-info-wrapper > .title {
  white-space: normal;
  overflow-wrap: anywhere !important;
  transition-delay: 0s;
}
@media (prefers-reduced-motion: reduce) {
  ytmusic-app #layout[player-page-open] > ytmusic-player-bar,
  ytmusic-app #layout[player-page-open] > ytmusic-player-bar .content-info-wrapper > .title {
    transition: none;
  }
}
@media (max-width: 1120px) {
  /* The notch spans the sidebar here: stop the sidebar one gap above it. */
  ytmusic-guide-renderer {
    height: calc(100vh - var(--ytm-nav-h) - var(--ytm-notch-h) - 3 * var(--ytm-glass-gap)) !important;
  }
}

/* 4. Clean glass polish (no faint boxes around shelves) */
ytmusic-chip-cloud-chip-renderer a {
  background: var(--ytm-glass-surface, rgba(18, 24, 38, 0.42)) !important;
  border: 1px solid var(--ytm-glass-border-strong, rgba(255, 255, 255, 0.18)) !important;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.1) !important;
}
ytmusic-tabs.stuck,
ytmusic-tabs[stuck] {
  background: var(--ytm-glass-surface-strong, rgba(14, 19, 32, 0.68)) !important;
  backdrop-filter: var(--ytm-glass-blur, blur(14px) saturate(140%)) !important;
  border-radius: 0 0 var(--ytm-glass-radius) var(--ytm-glass-radius) !important;
  border-bottom: 1px solid var(--ytm-glass-border-strong, rgba(255, 255, 255, 0.18)) !important;
  box-shadow: var(--ytm-glass-shadow, 0 10px 30px rgba(0, 0, 0, 0.3)) !important;
}
/* Album cover: the frame carries the rounding and glow. YT Music's frame clips
   with its own smaller radius, so a glow or radius on the image inside only
   showed up as a colored wedge in the corners. */
ytmusic-player-page ytmusic-player#player {
  background: transparent;
}
ytmusic-player-page ytmusic-player#player:where([playback-mode="ATV_PREFERRED"]:not([player-ui-state="FULLSCREEN"])) {
  border-radius: var(--ytm-glass-radius);
  overflow: hidden !important;
  box-shadow:
    0 22px 54px rgba(0, 0, 0, 0.55),
    0 0 36px color-mix(in srgb, var(--ytm-accent, #38bdf8) 22%, transparent);
}
ytmusic-player-page ytmusic-player#player :is(#song-image, #song-image img, #thumbnail) {
  border-radius: 0 !important;
  box-shadow: none;
}
ytmusic-player-page #side-panel {
  background: var(--ytm-glass-surface-strong, rgba(14, 19, 32, 0.68)) !important;
  backdrop-filter: var(--ytm-glass-blur, blur(14px) saturate(140%));
  border: 1px solid var(--ytm-glass-border-strong, rgba(255, 255, 255, 0.18));
  box-shadow: var(--ytm-glass-shadow, 0 10px 30px rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.12));
  box-sizing: border-box;
  border-radius: var(--ytm-glass-radius);
  padding: 10px !important;
}
/* "Lite Glass While Scrolling" removes blur mid-scroll; in Glass mode the
   surfaces over content switch to the opaque popup tint so text stays legible. */
:root.ytm-is-scrolling ytmusic-nav-bar > .left-content,
:root.ytm-is-scrolling ytmusic-nav-bar > .right-content,
:root.ytm-is-scrolling ytmusic-search-box .search-box,
:root.ytm-is-scrolling ytmusic-tabs.stuck,
:root.ytm-is-scrolling ytmusic-tabs[stuck],
:root.ytm-is-scrolling ytmusic-miniplayer,
:root.ytm-is-scrolling ytmusic-player-bar {
  background: var(--ytm-glass-popup, rgba(12, 16, 26, 0.93)) !important;
}
/* Popups stay more opaque than the chrome so menu text is always readable. */
tp-yt-paper-listbox,
ytmusic-menu-popup-renderer,
ytmusic-multi-page-menu-renderer,
ytmusic-search-box[opened] #suggestion-list {
  background: var(--ytm-glass-popup, rgba(12, 16, 26, 0.93)) !important;
  backdrop-filter: var(--ytm-glass-blur, blur(14px) saturate(140%));
  border: 1px solid var(--ytm-glass-border-strong, rgba(255, 255, 255, 0.18)) !important;
  border-radius: var(--ytm-glass-radius) !important;
  box-shadow: var(--ytm-glass-shadow, 0 10px 30px rgba(0, 0, 0, 0.3));
}
/* Only here: a long menu has to scroll. */
ytmusic-search-box[opened] #suggestion-list {
  overflow: hidden !important;
}
/* YT Music puts messages and the corner player just above its own bar, whose
   height is set to 0 above. Lift them over the floating one. */
#toast,
tp-yt-paper-toast {
  margin-bottom: calc(var(--ytm-notch-h) + var(--ytm-glass-gap)) !important;
}
@media (max-width: 1360px) { /* wider windows have room for it beside the bar */
  ytmusic-app-layout:not([player-page-open]) ytmusic-player#player {
    translate: 0 calc(-1 * (var(--ytm-notch-h) + var(--ytm-glass-gap)));
  }
}
/* Calmer home: YT Music's 45px shelf titles shout inside glass cards. */
ytmusic-carousel-shelf-basic-header-renderer .title,
ytmusic-carousel-shelf-basic-header-renderer .title a {
  font-size: 30px !important;
  line-height: 36px !important;
  letter-spacing: -0.01em !important;
}

${YTM_AV_SWITCH_CSS}
/* Immersive queue button: the floating player bar leaves the corner free. */
@media (min-width: 1091px) {
  html #ytm-queue-button {
    bottom: calc(var(--ytm-glass-gap, 12px) + (var(--ytm-notch-h, 72px) - 44px) / 2);
  }
  html ytmusic-app-layout[player-page-open] ytmusic-player-page #side-panel {
    bottom: calc(var(--ytm-notch-h, 72px) + 28px) !important;
  }
}
`;

// Compact New Glass: lets rows use the full width (more covers per row instead
// of YT Music's centered 1478px column), trims shelf and chip spacing, and
// widens the playlist/album page. Uses YT Music's own width variables so a
// collapsed sidebar still lines up.
const YTM_GLASS_COMPACT_CSS = `
@media (min-width: 1150px) {
  /* YT Music sets its 1478px cap on ytmusic-app, so override it there. */
  html:not(.library) ytmusic-app {
    --ytmusic-content-width: calc(100vw - var(--ytmusic-guide-width, 240px) - var(--ytmusic-scrollbar-width, 15px) - 88px) !important;
  }
}
ytmusic-browse-response ytmusic-chip-cloud-chip-renderer {
  padding-top: 6px !important;
  padding-bottom: 4px !important;
}
ytmusic-section-list-renderer #contents > ytmusic-carousel-shelf-renderer,
ytmusic-section-list-renderer #contents > ytmusic-shelf-renderer {
  margin-bottom: 4px !important;
}
ytmusic-section-list-renderer #contents > ytmusic-carousel-shelf-renderer ytmusic-carousel {
  margin-bottom: 6px !important;
}
ytmusic-two-column-browse-results-renderer {
  max-width: none !important;
  margin: 0 28px !important;
}
ytmusic-two-column-browse-results-renderer > #secondary {
  max-width: none !important;
  flex: 1 1 auto !important;
}
ytmusic-two-column-browse-results-renderer ytmusic-shelf-renderer[is-album-detail-page] {
  width: auto !important;
  max-width: none !important;
  margin-left: 0 !important;
  margin-right: 0 !important;
}`;
