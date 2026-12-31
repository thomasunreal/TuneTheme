// Look of the page in every theme: clear surfaces, chips, scrollbars, text on light themes.
// Loaded before themes.js, which puts the stylesheet together.

const YTM_BASE_CSS = `
:root {
  --ytmusic-background: transparent !important;
  --ytmusic-general-background-a: transparent !important;
  --ytmusic-general-background-b: transparent !important;
  --ytmusic-general-background-c: transparent !important;
  --ytmusic-sticky-element-shadow-color: transparent !important;
  --yt-sys-color-baseline--static-brand-red: var(--ytm-accent, #38bdf8) !important;
  --yt-sys-color-baseline--static-magenta: var(--ytm-accent, #38bdf8) !important;
  /* YouTube Music's grays are picked for a black page; on a colored theme they
     turn too faint. Themes with their own text colors override this. */
  --ytmusic-text-secondary: rgba(255, 255, 255, 0.78) !important;
  --ytmusic-overlay-text-secondary: rgba(255, 255, 255, 0.78) !important;
  --ytmusic-guide-signin-promo-text-secondary: rgba(255, 255, 255, 0.78) !important;
}

ytmusic-app,
ytmusic-app-layout,
ytmusic-browse-response,
ytmusic-tabbed-search-results-renderer,
ytmusic-tabs,
ytmusic-tabs .tab-container,
ytmusic-section-list-renderer,
ytmusic-carousel-shelf-renderer,
ytmusic-shelf-renderer,
ytmusic-carousel,
.ytmusic-shelf,
#content.ytmusic-app,
#content.ytmusic-app-layout,
#contents.ytmusic-section-list-renderer,
ytmusic-nav-bar,
ytmusic-player-bar,
ytmusic-miniplayer,
#guide-wrapper {
  background: transparent !important;
  background-image: none !important;
  backdrop-filter: none !important;
}

.ytMusicMiniPlayerProgressBar {
  accent-color: var(--ytm-accent, #38bdf8) !important;
}

/* Frosted sticky tabs bar when scrolling search/tabbed pages */
ytmusic-tabs.stuck,
ytmusic-tabs[stuck] {
  background: var(--ytm-glass-surface-strong, rgba(14, 19, 32, 0.68)) !important;
  backdrop-filter: blur(14px) saturate(140%) !important;
  border-bottom: 1px solid var(--ytm-glass-border, rgba(255, 255, 255, 0.14)) !important;
  box-shadow: 0 10px 28px rgba(0, 0, 0, 0.26) !important;
}
ytmusic-tabs.stuck .tab-container,
ytmusic-tabs[stuck] .tab-container {
  background: transparent !important;
  background-image: none !important;
}

/* Clear the built-in top mood photo/gradient without hiding content */
img.image.ytmusic-fullbleed-thumbnail-renderer {
  opacity: 0 !important;
}

div.background-gradient.ytmusic-browse-response {
  background: transparent !important;
  background-image: none !important;
}

/* Preserve artist hero/profile banners while feathering smoothly into custom themes */
ytmusic-immersive-header-renderer,
ytmusic-visual-header-renderer,
ytmusic-immersive-header-renderer .content-container-wrapper,
ytmusic-visual-header-renderer .content-container-wrapper {
  background: transparent !important;
}

ytmusic-immersive-header-renderer img.image.ytmusic-fullbleed-thumbnail-renderer,
ytmusic-visual-header-renderer img.image.ytmusic-fullbleed-thumbnail-renderer {
  filter: none !important;
  opacity: 1 !important;
  -webkit-mask-image: linear-gradient(to bottom, #000 58%, transparent 100%) !important;
  mask-image: linear-gradient(to bottom, #000 58%, transparent 100%) !important;
}

ytmusic-immersive-header-renderer .gradient-container,
ytmusic-visual-header-renderer .gradient-container {
  background: linear-gradient(
    to bottom,
    transparent 0%,
    rgba(0, 0, 0, 0.22) 55%,
    rgba(0, 0, 0, 0.48) 84%,
    transparent 100%
  ) !important;
}

/* Keep the sidebar playlist hover play-button triangle dark & crisp */
ytmusic-guide-entry-renderer ytmusic-play-button-renderer,
ytmusic-guide-entry-renderer #play-button {
  --ytmusic-play-button-icon-color: #0f172a !important;
  --ytmusic-play-button-background-color: #ffffff !important;
  --ytmusic-play-button-active-background-color: #ffffff !important;
}

ytmusic-guide-entry-renderer ytmusic-play-button-renderer yt-icon,
ytmusic-guide-entry-renderer ytmusic-play-button-renderer svg,
ytmusic-guide-entry-renderer ytmusic-play-button-renderer path,
ytmusic-guide-entry-renderer #play-button yt-icon,
ytmusic-guide-entry-renderer #play-button svg,
ytmusic-guide-entry-renderer #play-button path {
  fill: #0f172a !important;
  color: #0f172a !important;
}

/* Crisp, readable search bar and suggestions dropdown */
ytmusic-search-box .search-box {
  background: var(--ytm-search-bg, rgba(14, 18, 30, 0.74)) !important;
  border: 1px solid var(--ytm-search-border, rgba(255, 255, 255, 0.24)) !important;
}
ytmusic-search-box[opened] .search-box {
  background: var(--ytm-glass-popup, rgba(12, 16, 26, 0.93)) !important;
  border-color: var(--ytm-glass-border-strong, rgba(255, 255, 255, 0.18)) !important;
}
ytmusic-search-box[opened] #suggestion-list {
  background: var(--ytm-glass-popup, rgba(12, 16, 26, 0.93)) !important;
  backdrop-filter: blur(18px) saturate(150%) !important;
  border: 1px solid var(--ytm-glass-border-strong, rgba(255, 255, 255, 0.18)) !important;
  border-radius: 18px !important;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.58) !important;
  overflow: hidden !important;
}
ytmusic-search-box[opened] ytmusic-search-suggestions-section {
  background: transparent !important;
  border: none !important;
  border-radius: 0 !important;
}
/* YT Music reuses id="suggestions" inside every section; only the outer list
   is the dropdown, so the inner ones stay flat (no box-in-a-box). */
ytmusic-search-box ytmusic-search-suggestions-section #suggestions {
  background: transparent !important;
  backdrop-filter: none !important;
  border: none !important;
  border-radius: 0 !important;
  box-shadow: none !important;
}
ytmusic-search-box ytmusic-search-suggestions-section + ytmusic-search-suggestions-section {
  border-top: 1px solid var(--ytm-glass-border, rgba(255, 255, 255, 0.12)) !important;
}
/* Nothing to show yet: no empty bar under the search box. */
ytmusic-search-box #suggestion-list:not(:has(ytmusic-search-suggestion, ytmusic-search-suggestions-section)) {
  display: none !important;
}

/* YouTube Music dims these a second time on top of the lighter text color. */
ytmusic-player-page .tab-header .tab-content,
ytmusic-player-queue .autoplay .title {
  opacity: 1 !important;
}
/* The search bar's hint is half transparent, too faint over a photo. */
ytmusic-search-box input::placeholder {
  color: color-mix(in srgb, var(--ytmusic-text-primary, #fff) 74%, transparent) !important;
  opacity: 1 !important;
}
/* Universal clean polish shared by Old Look and New Glass */
ytmusic-carousel {
  padding-top: 10px !important;
  padding-bottom: 10px !important;
  margin-top: -6px !important;
}
ytmusic-carousel #items {
  padding-top: 6px !important;
  padding-bottom: 8px !important;
  padding-left: 4px !important;
  padding-right: 4px !important;
}
ytmusic-thumbnail-renderer,
ytmusic-thumbnail-renderer img,
ytmusic-two-row-item-renderer .image-wrapper {
  border-radius: var(--ytm-cover-radius, 14px) !important;
  overflow: hidden !important;
}
ytmusic-two-row-item-renderer:has(.title a[href^="channel/"]) .image-wrapper,
ytmusic-two-row-item-renderer:has(.title a[href^="channel/"]) ytmusic-thumbnail-renderer,
ytmusic-two-row-item-renderer:has(.title a[href^="channel/"]) ytmusic-thumbnail-renderer img,
ytmusic-two-row-item-renderer a.image-wrapper[href^="channel/"] {
  border-radius: 50% !important;
}
ytmusic-two-row-item-renderer {
  transition: transform 200ms cubic-bezier(0.22, 1, 0.36, 1) !important;
}
ytmusic-two-row-item-renderer:hover {
  transform: translateY(-4px) !important;
}
ytmusic-chip-cloud-chip-renderer a {
  border-radius: 999px !important;
}
ytmusic-responsive-list-item-renderer,
ytmusic-player-queue-item {
  content-visibility: auto !important;
  contain-intrinsic-size: auto var(--ytm-row-intrinsic-h, 56px);
}
html,
body,
ytmusic-guide-renderer,
#guide-wrapper,
#sections,
#side-panel,
ytmusic-player-queue,
ytmusic-playlist-shelf-renderer,
ytmusic-search-box #suggestions,
ytmusic-menu-popup-renderer {
  scrollbar-width: thin;
  scrollbar-color: var(--ytm-scroll-thumb, rgba(255, 255, 255, 0.24)) transparent !important;
}
html::-webkit-scrollbar,
body::-webkit-scrollbar,
ytmusic-guide-renderer::-webkit-scrollbar,
#guide-wrapper::-webkit-scrollbar,
#sections::-webkit-scrollbar,
#side-panel::-webkit-scrollbar,
ytmusic-player-queue::-webkit-scrollbar,
ytmusic-playlist-shelf-renderer::-webkit-scrollbar,
ytmusic-search-box #suggestions::-webkit-scrollbar,
ytmusic-menu-popup-renderer::-webkit-scrollbar {
  width: 6px !important;
  height: 6px !important;
}
html::-webkit-scrollbar-track,
body::-webkit-scrollbar-track,
ytmusic-guide-renderer::-webkit-scrollbar-track,
#guide-wrapper::-webkit-scrollbar-track,
#sections::-webkit-scrollbar-track,
#side-panel::-webkit-scrollbar-track,
ytmusic-player-queue::-webkit-scrollbar-track,
ytmusic-playlist-shelf-renderer::-webkit-scrollbar-track,
ytmusic-search-box #suggestions::-webkit-scrollbar-track,
ytmusic-menu-popup-renderer::-webkit-scrollbar-track {
  background: transparent !important;
}
html::-webkit-scrollbar-thumb,
body::-webkit-scrollbar-thumb,
ytmusic-guide-renderer::-webkit-scrollbar-thumb,
#guide-wrapper::-webkit-scrollbar-thumb,
#sections::-webkit-scrollbar-thumb,
#side-panel::-webkit-scrollbar-thumb,
ytmusic-player-queue::-webkit-scrollbar-thumb,
ytmusic-playlist-shelf-renderer::-webkit-scrollbar-thumb,
ytmusic-search-box #suggestions::-webkit-scrollbar-thumb,
ytmusic-menu-popup-renderer::-webkit-scrollbar-thumb {
  background: var(--ytm-scroll-thumb, rgba(255, 255, 255, 0.22)) !important;
  border-radius: 999px !important;
}
html::-webkit-scrollbar-thumb:hover,
body::-webkit-scrollbar-thumb:hover,
ytmusic-guide-renderer::-webkit-scrollbar-thumb:hover,
#guide-wrapper::-webkit-scrollbar-thumb:hover,
#sections::-webkit-scrollbar-thumb:hover,
#side-panel::-webkit-scrollbar-thumb:hover,
ytmusic-player-queue::-webkit-scrollbar-thumb:hover,
ytmusic-playlist-shelf-renderer::-webkit-scrollbar-thumb:hover,
ytmusic-search-box #suggestions::-webkit-scrollbar-thumb:hover,
ytmusic-menu-popup-renderer::-webkit-scrollbar-thumb:hover {
  background: var(--ytm-scroll-thumb-hover, rgba(255, 255, 255, 0.4)) !important;
}
`;

// Smooth scrolling. YouTube marks the invisible press effect of every button
// with will-change, six per song row, and each mark splits the page into more
// layers that Chrome sorts again on every frame. Without the mark a playlist
// scrolls at 200 frames a second instead of 20-30; the effect itself stays.
const YTM_FAST_SCROLL_CSS = `
.ytSpecTouchFeedbackShapeStroke,
.ytSpecTouchFeedbackShapeFill {
  will-change: auto !important;
}
`;

// Text that stays readable whatever the theme does. YouTube Music colors most
// text and icons through its own shared settings and assumes a dark page, so
// themes that only recolor single elements leave white text on white (light
// themes) or black text on dark glass (chips). Placed before the theme's own
// CSS: a theme that picks its own chip colors still wins.
const YTM_CHIP_CSS = `
ytmusic-chip-cloud-chip-renderer a {
  color: var(--ytmusic-text-primary, #fff) !important;
}
ytmusic-chip-cloud-chip-renderer[is-selected] a {
  background: var(--ytm-accent, #38bdf8) !important;
  color: var(--ytm-on-accent, #0b0d13) !important;
}
ytmusic-chip-cloud-chip-renderer a :is(.text, yt-icon, svg) {
  color: inherit !important;
  fill: currentColor !important;
}
`;

// Light themes and light palettes: YouTube Music's settings turned around.
const YTM_LIGHT_TEXT_CSS = `
:root {
  --ytmusic-text-disabled: color-mix(in srgb, var(--ytmusic-text-primary) 45%, transparent) !important;
  --ytmusic-text-primary-inverse: #ffffff !important;
  --ytmusic-inverted-background: #1e293b !important;
  --ytmusic-overlay-text-primary: var(--ytmusic-text-primary) !important;
  --ytmusic-overlay-text-secondary: var(--ytmusic-text-secondary) !important;
  --ytmusic-overlay-text-disabled: var(--ytmusic-text-disabled) !important;
  --ytmusic-player-page-tab-text-color: var(--ytmusic-text-secondary) !important;
  --ytmusic-player-page-tab-disabled-text-color: var(--ytmusic-text-disabled) !important;
  --ytmusic-guide-signin-promo-text-secondary: var(--ytmusic-text-secondary) !important;
  --ytmusic-guide-divider: rgba(15, 23, 42, 0.14) !important;
  --ytmusic-guide-hover: rgba(15, 23, 42, 0.08) !important;
  --ytmusic-menu-item-focus-background-color: rgba(15, 23, 42, 0.06) !important;
  --ytmusic-menu-renderer-button-hover-background: rgba(15, 23, 42, 0.08) !important;
  --ytmusic-color-white1-alpha10: rgba(15, 23, 42, 0.1) !important;
  --ytmusic-color-white1-alpha15: rgba(15, 23, 42, 0.15) !important;
  --ytmusic-color-white1-alpha20: rgba(15, 23, 42, 0.2) !important;
  --ytmusic-color-white1-alpha30: rgba(15, 23, 42, 0.3) !important;
  --ytmusic-color-white1-alpha50: var(--ytmusic-text-secondary) !important;
  --ytmusic-color-white1-alpha70: var(--ytmusic-text-secondary) !important;
  --yt-spec-static-overlay-text-primary: var(--ytmusic-text-primary) !important;
  --yt-sys-color-baseline--text-primary: var(--ytmusic-text-primary) !important;
  --yt-sys-color-baseline--text-secondary: var(--ytmusic-text-secondary) !important;
  --yt-sys-color-baseline--outline: rgba(15, 23, 42, 0.2) !important;
  --yt-sys-color-baseline--tonal-background: rgba(15, 23, 42, 0.08) !important;
  --yt-sys-color-baseline--mono-tonal-hover: rgba(15, 23, 42, 0.14) !important;
  --yt-sys-color-baseline--additive-background: rgba(15, 23, 42, 0.08) !important;
  --yt-sys-color-baseline--menu-background: #fbfcfe !important;
  --yt-sys-color-baseline--raised-background: #fbfcfe !important;
  --ytmusic-menu-popup-background: #fbfcfe !important;
  --ytmusic-dialog-background-color: #fbfcfe !important;
  --ytmusic-brand-background-solid: #fbfcfe !important;
  --ytmusic-setting-single-option-menu-dropdown-background: #fbfcfe !important;
  --ytmusic-confirm-dialog-outline: rgba(15, 23, 42, 0.2) !important;
  --paper-dialog-background-color: #fbfcfe !important;
  --paper-listbox-background-color: #fbfcfe !important;
  --paper-menu-background-color: #fbfcfe !important;
}
/* The hint in the search bar: half transparent is too faint on light. */
ytmusic-search-box input::placeholder {
  color: var(--ytmusic-text-secondary) !important;
}
/* Explore's tiles are a heavy gray on a light page. */
ytmusic-navigation-button-renderer button {
  background-color: color-mix(in srgb, var(--ytmusic-text-primary) 8%, transparent) !important;
}
/* Dialogs and menus. Most follow the settings above, these have fixed colors. */
ytmusic-menu-popup-renderer yt-icon,
ytmusic-menu-popup-renderer yt-icon svg {
  color: var(--ytmusic-text-primary) !important;
  fill: currentColor !important;
}
:is(ytmusic-flow-root-renderer, yt-confirm-dialog-renderer, yt-fancy-dismissible-dialog-renderer, yt-report-form-modal-renderer, yt-report-details-form-renderer)[dialog][dialog][dialog],
ytmusic-upsell-dialog-renderer,
ytmusic-add-by-url-dialog-view-model,
tp-yt-paper-listbox.yt-dropdown-menu {
  background: #fbfcfe !important;
  color: var(--ytmusic-text-primary) !important;
}
ytmusic-notification-text-renderer #toast {
  background: #1e293b !important;
}
ytmusic-notification-text-renderer #toast * {
  color: #ffffff !important;
}
/* On top of pictures and video the text stays white, as YouTube Music made it. */
ytmusic-item-thumbnail-overlay-renderer,
ytmusic-immersive-header-renderer,
ytmusic-visual-header-renderer,
ytmusic-player#player {
  --ytmusic-text-primary: #ffffff !important;
  --ytmusic-text-secondary: rgba(255, 255, 255, 0.86) !important;
  --ytmusic-overlay-text-primary: #ffffff !important;
  --ytmusic-overlay-text-secondary: rgba(255, 255, 255, 0.86) !important;
  --yt-sys-color-baseline--text-primary: #ffffff !important;
}
/* The logo is one picture with a white wordmark. This color filter takes the
   green out of every color, which turns white dark and leaves red as it is. */
ytmusic-logo img {
  filter: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='f' color-interpolation-filters='sRGB'%3E%3CfeColorMatrix values='1 -.94 0 0 0 0 .09 0 0 0 0 -.84 1 0 0 0 0 0 1 0'/%3E%3C/filter%3E%3C/svg%3E#f") !important;
}
/* Artist pages: the photo ends in a dark edge instead of fading into the light
   page, so the white text on it stays readable to the last line. */
:is(ytmusic-immersive-header-renderer, ytmusic-visual-header-renderer) img.image.ytmusic-fullbleed-thumbnail-renderer {
  -webkit-mask-image: none !important;
  mask-image: none !important;
}
:is(ytmusic-immersive-header-renderer, ytmusic-visual-header-renderer) .gradient-container {
  background: linear-gradient(to bottom, transparent 0%, rgba(0, 0, 0, 0.45) 45%, rgba(0, 0, 0, 0.78) 100%) !important;
}
/* Old Look: YouTube Music hides the top bar's background over that photo. */
#nav-bar-background {
  opacity: 1 !important;
}
/* Top search result: a dark photo fade made for a dark page. */
ytmusic-card-shelf-renderer .immersive-background,
ytmusic-card-shelf-renderer ytmusic-fullbleed-thumbnail-renderer {
  display: none !important;
}
ytmusic-card-shelf-renderer .card-content-container::before {
  background: rgba(255, 255, 255, 0.62) !important;
}
ytmusic-card-shelf-renderer .card-content-container {
  border-radius: 14px !important;
}
/* The big play button on playlists and albums: white on white. */
ytmusic-responsive-header-renderer ytmusic-play-button-renderer {
  background: #1e293b !important;
}
/* YouTube's buttons have fixed colors instead of settings. */
.ytSpecButtonShapeNextMono:is(.ytSpecButtonShapeNextOutline, .ytSpecButtonShapeNextText, .ytSpecButtonShapeNextTonal) {
  color: var(--ytmusic-text-primary) !important;
}
.ytSpecButtonShapeNextMono.ytSpecButtonShapeNextOutline {
  border-color: rgba(15, 23, 42, 0.24) !important;
}
.ytSpecButtonShapeNextMono.ytSpecButtonShapeNextTonal {
  background-color: rgba(15, 23, 42, 0.08) !important;
}
.ytSpecButtonShapeNextMono.ytSpecButtonShapeNextFilled {
  background-color: #1e293b !important;
  color: #ffffff !important;
}
:is(ytmusic-immersive-header-renderer, ytmusic-visual-header-renderer) .ytSpecButtonShapeNextMono.ytSpecButtonShapeNextFilled {
  background-color: #ffffff !important;
  color: #0f172a !important;
}
:is(ytmusic-immersive-header-renderer, ytmusic-visual-header-renderer) .ytSpecButtonShapeNextMono.ytSpecButtonShapeNextTonal {
  background-color: rgba(255, 255, 255, 0.18) !important;
}
`;
