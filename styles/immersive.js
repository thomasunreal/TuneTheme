// Immersive Player Page. The behavior is in ../immersive.js.
// Loaded before themes.js, which puts the stylesheet together.

// Immersive Player Page: its layout holds while the page is open, and until it has
// slid away after closing (data-ytm-immersive, immersive.js), so nothing jumps.
const YTM_IMMERSIVE_PAGE = 'ytmusic-app-layout:is([player-page-open], [data-ytm-immersive])';

const YTM_IMMERSIVE_CSS = `
/* Below this width YT Music shows its phone player page, with the controls in
   the page itself. Immersive has no place there and used to push them off it. */
@media (max-width: 615.98px) {
  #ytm-queue-button { display: none; }
}
@media (min-width: 616px) {
/* A link straight to a song, until the player page is open (immersive.js). */
html[data-ytm-boot] ytmusic-app-layout > :is(tp-yt-app-drawer#guide, #mini-guide, #mini-guide-background) {
  visibility: hidden !important;
}
html[data-ytm-boot] ytmusic-app ytmusic-app-layout#layout > ytmusic-nav-bar :is(.left-content, .center-content) {
  visibility: hidden !important;
  transition: none !important;
}
/* The sidebar is rolled up into the left pill, so that is a whole pill again. */
html:not([data-ytm-menu-open]) ${YTM_IMMERSIVE_PAGE} ytmusic-nav-bar > .left-content {
  border-radius: var(--ytm-glass-radius, 999px) !important;
  border-bottom-color: var(--ytm-glass-border-strong, rgba(255, 255, 255, 0.18)) !important;
  box-shadow: var(--ytm-glass-shadow, 0 10px 30px rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.12));
}
ytmusic-app-layout[player-page-open] :is(#mini-guide, #mini-guide-background) {
  opacity: 0 !important;
  visibility: hidden !important;
  pointer-events: none !important;
  transition: opacity 240ms ease, visibility 0s linear 240ms;
}
/* The menu button (immersive.js) rolls the sidebar down out of the pill and back
   up into it. Its open or folded state on the other pages stays as it was, so
   the sidebar gets its full size here whatever that state is. */
${YTM_IMMERSIVE_PAGE} > tp-yt-app-drawer#guide {
  z-index: 5 !important;
  transition: none !important;
}
html:not([data-ytm-menu-open]) ${YTM_IMMERSIVE_PAGE} > tp-yt-app-drawer#guide {
  visibility: hidden !important;
  pointer-events: none !important;
  transition: visibility 0s linear 280ms !important;
}
html[data-ytm-menu-open] ${YTM_IMMERSIVE_PAGE} > tp-yt-app-drawer#guide {
  visibility: visible !important;
}
${YTM_IMMERSIVE_PAGE} > tp-yt-app-drawer#guide :is(#contentContainer, #guide-wrapper, #guide-content),
${YTM_IMMERSIVE_PAGE} > tp-yt-app-drawer#guide {
  width: 240px !important;
}
${YTM_IMMERSIVE_PAGE} > tp-yt-app-drawer#guide #contentContainer {
  visibility: inherit !important;
  transform: none !important;
  transition: none !important;
}
/* Clipped on the glass itself: a clipped parent would switch its blur off. */
tp-yt-app-drawer#guide {
  --ytm-roll-round: round 0 0 var(--ytm-glass-radius, 0px) var(--ytm-glass-radius, 0px);
  --ytm-roll-up: inset(0 var(--ytm-roll-narrow, 0px) 100% 0 var(--ytm-roll-round));
  --ytm-roll-down: inset(0 0 0 0 var(--ytm-roll-round));
}
html[dir="rtl"] tp-yt-app-drawer#guide {
  --ytm-roll-up: inset(0 0 100% var(--ytm-roll-narrow, 0px) var(--ytm-roll-round));
}
tp-yt-app-drawer#guide :is(#guide-wrapper, ytmusic-guide-renderer) {
  clip-path: var(--ytm-roll-up);
}
/* On other pages: the same shape, so it can roll up from here, with room for the shadow. */
tp-yt-app-drawer#guide[opened] :is(#guide-wrapper, ytmusic-guide-renderer) {
  clip-path: inset(0 -60px -60px -60px var(--ytm-roll-round));
}
${YTM_IMMERSIVE_PAGE} > tp-yt-app-drawer#guide :is(#guide-wrapper, ytmusic-guide-renderer) {
  clip-path: var(--ytm-roll-up) !important;
  transition: clip-path 280ms cubic-bezier(0.2, 0, 0, 1);
}
html[data-ytm-menu-open] ${YTM_IMMERSIVE_PAGE} > tp-yt-app-drawer#guide :is(#guide-wrapper, ytmusic-guide-renderer) {
  clip-path: var(--ytm-roll-down) !important;
}
${YTM_IMMERSIVE_PAGE} ytmusic-nav-bar {
  z-index: 6 !important; /* above the sidebar */
}
html[data-ytm-menu-open] ${YTM_IMMERSIVE_PAGE} ytmusic-nav-bar {
  opacity: 1 !important;
}
/* In narrow windows the sidebar brings its own menu button and logo; the top bar
   already shows them, so it starts below that. */
@media (max-width: 935.98px) {
  ${YTM_IMMERSIVE_PAGE} > tp-yt-app-drawer#guide ytmusic-guide-renderer {
    margin-top: calc(var(--ytm-nav-h, 64px) - var(--ytm-guide-lift, 0px)) !important;
  }
  ${YTM_IMMERSIVE_PAGE} > tp-yt-app-drawer#guide .guide-nav {
    display: none !important;
  }
}
/* Not over a full-screen video. */
ytmusic-app-layout[player-page-open][player-ui-state="FULLSCREEN"] > tp-yt-app-drawer#guide {
  display: none !important;
}
${YTM_IMMERSIVE_PAGE} ytmusic-player-page {
  top: 0 !important;
  inset-inline: 0 !important;
  width: 100vw !important;
  height: 100vh !important;
  z-index: 4 !important;
}
${YTM_IMMERSIVE_PAGE} ytmusic-player-page::before {
  content: "";
  position: fixed !important;
  inset: 0 !important;
  z-index: -1 !important;
  pointer-events: none !important;
  background: radial-gradient(ellipse 80% 70% at 50% 47%, transparent 0%, rgba(0, 0, 0, 0.5) 100%), rgba(0, 0, 0, 0.22);
}
${YTM_IMMERSIVE_PAGE} ytmusic-player-page > .content {
  box-sizing: border-box !important;
  padding: calc(var(--ytm-nav-h, 64px) + 28px) 64px calc(var(--ytm-notch-h, 72px) + 28px) !important;
  justify-content: center;
  align-items: center;
}
${YTM_IMMERSIVE_PAGE} ytmusic-player-page #main-panel {
  --ytm-cover: min(calc(100vh - 210px), 1040px);
  /* YT Music squares the cover with inline padding worked out from this
     panel's height. Here the height comes from the cover, and is 0 in full
     screen, so that padding shrank the cover to nothing for good. */
  padding: 0 !important;
  position: relative !important;
  flex: 0 1 var(--ytm-cover) !important;
  width: 100% !important; /* narrow windows stack the page, where the line above is a height */
  max-width: var(--ytm-cover) !important;
  margin-bottom: 0 !important;
}
${YTM_AV_SWITCH_CSS}
/* The switch sits just above the cover, out of the way of centering it. */
${YTM_IMMERSIVE_PAGE} ytmusic-player-page #main-panel > .av {
  position: absolute !important;
  bottom: 100% !important;
  left: 50% !important;
  transform: translateX(-50%) !important;
  padding: 0 0 12px !important;
}
/* Song mode only; music videos keep YT Music's own 16:9 sizing. */
ytmusic-app-layout[player-page-open] ytmusic-player-page ytmusic-player#player[playback-mode="ATV_PREFERRED"]:not([player-ui-state="FULLSCREEN"]) {
  width: 100% !important;
  max-width: none !important;
  height: auto !important;
  aspect-ratio: 1 / 1 !important;
}
ytmusic-app-layout[player-page-open] ytmusic-player-page ytmusic-player#player {
  border-radius: 18px;
  overflow: hidden !important;
  background: transparent;
  box-shadow: 0 30px 90px rgba(0, 0, 0, 0.6), 0 0 0 1px rgba(255, 255, 255, 0.08);
}
/* Full screen: from edge to edge. YT Music moves the picture up by the height of
   the top bar, but in Immersive the page already starts at the top. */
ytmusic-app-layout[player-page-open] ytmusic-player-page ytmusic-player#player[player-ui-state="FULLSCREEN"] {
  top: 0 !important;
  border-radius: 0 !important;
  box-shadow: none !important;
}
/* The frame above rounds the cover; a second radius leaves a gap in the corners. */
ytmusic-app-layout[player-page-open] ytmusic-player-page ytmusic-player#player :is(#song-image, #song-image img, #thumbnail) {
  border-radius: 0 !important;
  box-shadow: none !important;
}
${YTM_IMMERSIVE_PAGE} ytmusic-player-page {
  --ytm-queue-w: min(clamp(400px, 28vw, 760px), calc(100vw - 32px));
}
/* The queue is hidden until the arrow button (content.js) opens it. */
${YTM_IMMERSIVE_PAGE} ytmusic-player-page #side-panel {
  position: fixed !important;
  top: calc(var(--ytm-nav-h, 64px) + 28px) !important;
  inset-inline-end: 16px !important;
  /* Leaves room for the button, which sits above the player bar. */
  bottom: calc(var(--ytm-notch-h, 72px) + 3 * var(--ytm-glass-gap, 12px) + 44px) !important;
  width: var(--ytm-queue-w) !important;
  max-width: none !important;
  height: auto !important;
  max-height: none !important;
  margin: 0 !important;
  box-sizing: border-box;
  padding: 10px !important;
  border-radius: var(--ytm-glass-radius, 22px);
  background: var(--ytm-glass-surface-strong, rgba(12, 14, 20, 0.62)) !important;
  z-index: 5 !important;
  opacity: 0 !important;
  visibility: hidden !important;
  transform: translateY(16px) !important;
  transition: opacity 200ms ease, transform 200ms cubic-bezier(0.2, 0, 0, 1), visibility 0s linear 200ms;
}
html[data-ytm-queue-open] ${YTM_IMMERSIVE_PAGE} ytmusic-player-page #side-panel {
  opacity: 1 !important;
  visibility: visible !important;
  transform: none !important;
  transition-delay: 0s !important;
}
#ytm-queue-button {
  all: unset;
  position: fixed;
  inset-inline-end: 16px;
  bottom: calc(var(--ytm-notch-h, 72px) + 2 * var(--ytm-glass-gap, 12px));
  z-index: 6;
  box-sizing: border-box;
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  border: 1px solid var(--ytm-glass-border-strong, rgba(255, 255, 255, 0.18));
  background: var(--ytm-glass-surface-strong, rgba(14, 19, 32, 0.68));
  color: var(--ytmusic-text-primary, #fff);
  opacity: 0.7;
  cursor: pointer;
  transition: opacity 160ms ease;
}
#ytm-queue-button:hover,
#ytm-queue-button[aria-expanded="true"] {
  opacity: 1;
}
/* Not over a full-screen video. */
ytmusic-player-page[player-ui-state="FULLSCREEN"] #ytm-queue-button {
  display: none;
}
#ytm-queue-button:focus-visible {
  outline: 2px solid var(--ytm-accent, #38bdf8);
  outline-offset: 2px;
}
#ytm-queue-button svg {
  width: 24px;
  height: 24px;
  fill: currentColor;
  pointer-events: none;
  transition: transform 200ms ease;
}
#ytm-queue-button[aria-expanded="true"] svg {
  transform: rotate(180deg);
}
/* A 16:9 video is much lower than a square cover, so it can be wider. */
${YTM_IMMERSIVE_PAGE}:not([data-ytm-song]) ytmusic-player-page #main-panel {
  --ytm-cover: min(calc((100vh - 290px) * 1.35), calc(100vw - 160px), 1400px);
}
/* Video and a still mouse (content.js): only the picture stays. */
html[data-ytm-idle] ytmusic-app-layout#layout[player-page-open]:not([data-ytm-song]) :is(ytmusic-nav-bar, ytmusic-miniplayer, ytmusic-player-bar, #ytm-queue-button, #main-panel > .av, #song-media-window) {
  opacity: 0 !important;
  transition: opacity 500ms ease !important;
}
html[data-ytm-idle] ytmusic-app-layout#layout[player-page-open]:not([data-ytm-song]),
html[data-ytm-idle] ytmusic-app-layout#layout[player-page-open]:not([data-ytm-song]) * {
  cursor: none !important;
}
/* With the queue open the cover stays centered, shrinking if it has to. */
@media (min-width: 1200px) {
  html[data-ytm-queue-open] ${YTM_IMMERSIVE_PAGE}:not([data-ytm-song]) ytmusic-player-page #main-panel {
    --ytm-cover: min(calc((100vh - 290px) * 1.35), 1400px, calc(100vw - 2 * var(--ytm-queue-w) - 96px));
  }
  html[data-ytm-queue-open] ${YTM_IMMERSIVE_PAGE} ytmusic-player-page #main-panel {
    --ytm-cover: min(calc(100vh - 210px), 1040px, calc(100vw - 2 * var(--ytm-queue-w) - 96px));
  }
}
@media (prefers-reduced-motion: reduce) {
  ${YTM_IMMERSIVE_PAGE} > tp-yt-app-drawer#guide :is(#guide-wrapper, ytmusic-guide-renderer),
  ${YTM_IMMERSIVE_PAGE} ytmusic-player-page #side-panel,
  ${YTM_IMMERSIVE_PAGE} ytmusic-nav-bar > .left-content,
  ytmusic-app-layout[player-page-open] ytmusic-nav-bar .center-content {
    transition: none;
  }
  ytmusic-app-layout[data-ytm-immersive]:not([player-page-open]) ytmusic-nav-bar .center-content {
    animation: none !important;
  }
  ytmusic-app-layout[data-ytm-immersive]:not([player-page-open]) :is(#mini-guide, #mini-guide-background) {
    transition: none !important;
  }
}
/* Search is a magnifying glass at the end of the left pill. Hovering or
   focusing it opens the search field, and the pill grows along with it. */
${YTM_IMMERSIVE_PAGE} ytmusic-nav-bar {
  --ytm-menu-w: 146px;
  --ytm-search-w: 40px;
}
ytmusic-app-layout[player-page-open] ytmusic-nav-bar:has(ytmusic-search-box:is(:hover, :focus-within, [opened])) {
  --ytm-search-w: min(440px, calc(100vw - var(--ytm-menu-w) - 330px));
}
${YTM_IMMERSIVE_PAGE} ytmusic-nav-bar > .left-content {
  box-sizing: border-box !important;
  flex: none !important;
  justify-content: flex-start;
  width: calc(var(--ytm-menu-w) + var(--ytm-search-w) + 4px) !important;
  min-width: 0;
  transition: width 240ms cubic-bezier(0.2, 0, 0, 1);
}
/* Here YT Music puts the cast button beside search, so the pill has room for both. */
@media (max-width: 935.98px) {
  ${YTM_IMMERSIVE_PAGE} ytmusic-nav-bar {
    --ytm-search-w: 84px;
  }
  ytmusic-app-layout[player-page-open] ytmusic-nav-bar .center-content {
    justify-content: flex-start !important;
  }
  ytmusic-app-layout[player-page-open] ytmusic-nav-bar .center-content > ytmusic-search-box {
    flex: 1 1 0 !important;
  }
  ytmusic-app-layout[player-page-open] ytmusic-nav-bar .center-content > ytmusic-cast-button {
    flex: none !important;
  }
  ytmusic-app-layout[player-page-open] ytmusic-nav-bar .center-content > ytmusic-search-box:is(:focus-within, [opened]) {
    margin: 0 !important;
  }
  /* While searching, the field needs the whole pill. */
  ytmusic-app-layout[player-page-open] ytmusic-nav-bar .center-content > ytmusic-search-box:is(:focus-within, [opened]) ~ ytmusic-cast-button {
    display: none !important;
  }
}
ytmusic-app-layout[player-page-open] ytmusic-nav-bar .center-content {
  position: absolute !important;
  top: 0 !important;
  bottom: 0 !important;
  inset-inline: calc(var(--ytm-glass-gap, 0px) + var(--ytm-menu-w)) auto !important;
  width: var(--ytm-search-w) !important;
  min-width: 0;
  margin: 0 !important;
  padding: 0 !important;
  transform: none !important;
  z-index: 2 !important;
  transition: width 240ms cubic-bezier(0.2, 0, 0, 1);
}
ytmusic-app-layout[player-page-open] ytmusic-nav-bar > .right-content {
  margin-inline-start: auto !important;
}
ytmusic-app-layout[player-page-open] ytmusic-nav-bar ytmusic-search-box {
  width: 100% !important;
  min-width: 0;
  margin: 0 !important;
}
ytmusic-app-layout[player-page-open] ytmusic-nav-bar ytmusic-search-box .search-box {
  box-sizing: border-box !important;
  height: 36px !important;
  padding: 0 2px !important;
  border: none !important;
  border-radius: 999px !important;
  background: transparent !important;
  box-shadow: none;
  backdrop-filter: none;
  transition: background-color 240ms ease !important;
}
ytmusic-app-layout[player-page-open] ytmusic-nav-bar ytmusic-search-box:is(:hover, :focus-within, [opened]) .search-box {
  background: rgba(127, 127, 127, 0.18) !important;
}
ytmusic-app-layout[player-page-open] ytmusic-nav-bar ytmusic-search-box .search-button {
  flex: none !important;
  margin: 0 !important;
  margin-inline: 2px 8px !important;
}
ytmusic-app-layout[player-page-open] ytmusic-nav-bar ytmusic-search-box input {
  min-width: 0 !important;
  opacity: 0 !important;
  transition: opacity 160ms ease !important;
}
ytmusic-app-layout[player-page-open] ytmusic-nav-bar ytmusic-search-box:is(:hover, :focus-within, [opened]) input {
  opacity: 1 !important;
}
ytmusic-app-layout[player-page-open] ytmusic-nav-bar ytmusic-search-box:not(:is(:hover, :focus-within, [opened])) #clear-button {
  display: none !important;
}
ytmusic-app-layout[player-page-open] ytmusic-nav-bar {
  opacity: 0.45 !important;
}
${YTM_IMMERSIVE_PAGE} ytmusic-nav-bar {
  transition: opacity 220ms ease !important;
}
/* Leaving, with the sidebar folded on the other pages: its icons fade back in and
   the notch gets as narrow as it is there. */
ytmusic-app-layout[data-ytm-immersive]:not([player-page-open]) :is(#mini-guide, #mini-guide-background) {
  transition: opacity 240ms ease !important;
}
ytmusic-app[guide-collapsed] ytmusic-app-layout#layout[data-ytm-immersive]:not([player-page-open]) ytmusic-nav-bar {
  --ytm-search-w: -4px; /* search is not in it anymore */
}
/* Leaving: search is back in the middle at once, so it fades in there. */
ytmusic-app-layout[data-ytm-immersive]:not([player-page-open]) ytmusic-nav-bar .center-content {
  animation: ytm-search-back 280ms ease;
}
@keyframes ytm-search-back {
  from { opacity: 0; }
}
ytmusic-app-layout[player-page-open] ytmusic-nav-bar:hover,
ytmusic-app-layout[player-page-open] ytmusic-nav-bar:focus-within {
  opacity: 1 !important;
}
}`;

// Immersive Player Page in New Glass: the notch at the top left. Folded it holds
// the menu button, the red icon and search; open it is the head of the sidebar.
const YTM_IMMERSIVE_GLASS_CSS = `
@media (min-width: 616px) {
html:not([data-ytm-menu-open]) ${YTM_IMMERSIVE_PAGE} ytmusic-nav-bar {
  --ytm-menu-w: var(--ytm-folded-menu-w);
}
${ytmFoldedPillCss(`html:not([data-ytm-menu-open]) ${YTM_IMMERSIVE_PAGE}`)}
ytmusic-app-layout[player-page-open] ytmusic-nav-bar .center-content {
  transition: width 280ms cubic-bezier(0.2, 0, 0, 1), left 280ms cubic-bezier(0.2, 0, 0, 1), right 280ms cubic-bezier(0.2, 0, 0, 1);
}
/* The panel is the glass; the box around it starts further left. */
ytmusic-app-layout > tp-yt-app-drawer#guide #guide-wrapper#guide-wrapper {
  clip-path: none !important;
}
/* The pill starts at 116px wide; the sidebar widens along with it. */
tp-yt-app-drawer#guide {
  --ytm-roll-narrow: calc(240px - var(--ytm-folded-menu-w) - 44px);
}
html[data-ytm-menu-open] ${YTM_IMMERSIVE_PAGE} ytmusic-nav-bar {
  --ytm-menu-w: 196px; /* with search and the gap: 240px, as wide as the sidebar */
}
@media (max-width: 935.98px) {
  html[data-ytm-menu-open] ${YTM_IMMERSIVE_PAGE} ytmusic-nav-bar {
    --ytm-menu-w: 152px; /* the same with the cast button */
  }
}
ytmusic-app ${YTM_IMMERSIVE_PAGE}#layout ytmusic-nav-bar > .left-content {
  justify-content: flex-start;
  transition: width 280ms cubic-bezier(0.2, 0, 0, 1), padding 280ms cubic-bezier(0.2, 0, 0, 1), border-radius 120ms ease 160ms;
}
/* The wordmark slides out from behind the red icon as the pill gets wider. */
${YTM_IMMERSIVE_PAGE} ytmusic-nav-bar :is(ytmusic-logo, #guide-button) {
  transition: width 280ms cubic-bezier(0.2, 0, 0, 1), height 280ms cubic-bezier(0.2, 0, 0, 1), padding 280ms cubic-bezier(0.2, 0, 0, 1), margin 280ms cubic-bezier(0.2, 0, 0, 1);
}
html[data-ytm-menu-open] ${YTM_IMMERSIVE_PAGE} ytmusic-nav-bar ytmusic-logo {
  width: 71px !important;
  min-width: 24px !important;
  overflow: hidden !important;
}
html[data-ytm-menu-open] ytmusic-app ${YTM_IMMERSIVE_PAGE}#layout ytmusic-nav-bar > .left-content {
  border-radius: var(--ytm-glass-radius) var(--ytm-glass-radius) 0 0 !important;
  border-bottom-color: transparent !important;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.12) !important;
  transition-delay: 0s !important;
}
/* Search open: the pill is wider than the sidebar under it. */
html[data-ytm-menu-open] ytmusic-app ytmusic-app-layout#layout[player-page-open] ytmusic-nav-bar:has(ytmusic-search-box:is(:hover, :focus-within, [opened])) > .left-content {
  border-end-end-radius: var(--ytm-glass-radius) !important;
  border-bottom-color: var(--ytm-glass-border-strong, rgba(255, 255, 255, 0.18)) !important;
}
html[data-ytm-menu-open] ${YTM_IMMERSIVE_PAGE} ytmusic-guide-renderer {
  border-radius: 0 0 var(--ytm-glass-radius) var(--ytm-glass-radius) !important;
  border-top: none !important;
}
@media (prefers-reduced-motion: reduce) {
  ytmusic-app ${YTM_IMMERSIVE_PAGE}#layout ytmusic-nav-bar > .left-content,
  ${YTM_IMMERSIVE_PAGE} ytmusic-nav-bar :is(.center-content, ytmusic-logo, #guide-button) {
    transition: none;
  }
}
}`;
