// The extras in the panel, with the styles of the small ones, and when each one runs.
// Loaded before themes.js, which puts the stylesheet together.

// Sections the panel groups extras into, in display order.
const YTM_ADDON_GROUPS = [
  { id: 'pages', name: 'Pages & lists' },
  { id: 'player', name: 'Now playing' },
  { id: 'reactive', name: 'Reactive' },
  { id: 'performance', name: 'Performance', collapsed: true }
];

const YTM_ADDONS = {
  pageTransitions: {
    group: 'pages',
    label: 'Page Transitions',
    description: 'Switching pages (Home, Explore, Library, a playlist) fades the page\u2019s elements out as you click, so the blurred cover backdrop shows through, and fades the new page\u2019s elements in with a small upward glide (top bar, sidebar and player stay visible), instead of an instant jump. The cover of an album or playlist you open flies into its new place. Off: YouTube Music\u2019s instant switch.',
    defaultOn: true,
    // Runs in content.js only: being on must not pull in theme CSS when the
    // theme is off.
    scriptOnly: true,
    live: true,
    css: ''
  },
  glassCards: {
    group: 'pages',
    label: 'Glass Section Cards',
    // Part of the New Glass look: skipped in Old Look so switching back really
    // returns the original layout. The user's on/off choice is kept.
    glassOnly: true,
    description: 'Puts each home row, track list, and album header on its own glass card so sections stand apart.',
    css: `
/* Home and search rows: the card is a pseudo-element behind the row. It reaches
   20px past the row on both sides, into the page's side margin, so nothing
   inside the row moves or touches the border. */
ytmusic-section-list-renderer #contents > ytmusic-carousel-shelf-renderer,
ytmusic-section-list-renderer #contents > ytmusic-shelf-renderer {
  position: relative !important;
  isolation: isolate !important;
}
/* Rows end at the border of their card instead of at the edge of the window. */
html:not(.library) ytmusic-section-list-renderer #contents > ytmusic-carousel-shelf-renderer {
  --ytm-row-bleed: 19px !important;
}
ytmusic-section-list-renderer #contents > ytmusic-carousel-shelf-renderer::before,
ytmusic-section-list-renderer #contents > ytmusic-shelf-renderer::before {
  content: "";
  position: absolute !important;
  top: 12px !important;
  bottom: 8px !important;
  left: -20px !important;
  right: -20px !important;
  z-index: -1 !important;
  pointer-events: none !important;
}
/* An artist's song list ends in a "Show all" button right at its bottom edge. */
ytmusic-section-list-renderer #contents > ytmusic-shelf-renderer::before {
  bottom: -12px !important;
}
/* Playlist and album pages: track list and header column. */
ytmusic-playlist-shelf-renderer,
ytmusic-responsive-header-renderer {
  box-sizing: border-box !important;
  margin-top: 12px !important;
}
ytmusic-playlist-shelf-renderer {
  padding: 8px 12px 12px !important;
}
ytmusic-responsive-header-renderer {
  padding: 20px !important;
}
/* Album track list: a shelf-renderer like home rows, but its first row starts at
   the very top, so the inset card cut through the first title. Pad it like the
   playlist list and let the card fill the whole shelf. */
ytmusic-section-list-renderer #contents > ytmusic-shelf-renderer[is-album-detail-page] {
  box-sizing: border-box;
  margin-top: 12px !important;
  padding: 8px 12px 12px !important;
}
ytmusic-section-list-renderer #contents > ytmusic-shelf-renderer[is-album-detail-page]::before {
  inset: 0 !important;
}
/* Same tint, border and radius as the sidebar. No backdrop-filter: these cards
   scroll with the page, and a live blur would be recomputed every frame. */
ytmusic-section-list-renderer #contents > ytmusic-carousel-shelf-renderer::before,
ytmusic-section-list-renderer #contents > ytmusic-shelf-renderer::before,
ytmusic-playlist-shelf-renderer,
ytmusic-responsive-header-renderer {
  background: var(--ytm-glass-surface-strong, rgba(14, 19, 32, 0.68)) !important;
  border: 1px solid var(--ytm-glass-border-strong, rgba(255, 255, 255, 0.18)) !important;
  border-radius: var(--ytm-glass-radius, 22px) !important;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.08);
}`
  },
  spinningVinyl: {
    group: 'player',
    label: 'Spinning Vinyl Cover',
    description: 'Turns the player bar art into a record that spins only while playing.',
    live: true,
    css: `
@keyframes ytm-vinyl-spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}
ytmusic-miniplayer .ytmusicTrackInfoThumbnailWrapper,
ytmusic-player-bar .thumbnail-image-wrapper {
  border-radius: 50% !important;
  overflow: hidden !important;
  position: relative !important;
  box-shadow: 0 0 0 2px rgba(255, 255, 255, 0.16), 0 4px 12px rgba(0, 0, 0, 0.45) !important;
}
/* The ring and shadow lie outside the record; this box starts right at its edge
   and cut them off. The text next to it cuts itself off. */
ytmusic-miniplayer .ytmusicTrackInfoHost,
ytmusic-player-bar .middle-controls {
  overflow: visible !important;
}
/* A record is round: not squeezed by a long title, nor wide like a video. */
ytmusic-miniplayer .ytmusicTrackInfoThumbnailWrapper,
ytmusic-player-bar .thumbnail-image-wrapper {
  flex: none !important;
  width: auto !important;
  aspect-ratio: 1 / 1 !important;
}
ytmusic-player-bar .thumbnail-image-wrapper {
  height: 40px !important;
}
ytmusic-miniplayer .ytmusicTrackInfoThumbnail,
ytmusic-player-bar .thumbnail-image-wrapper img {
  width: 100% !important;
  height: 100% !important;
  object-fit: cover !important;
}
ytmusic-miniplayer .ytmusicTrackInfoThumbnailWrapper::after,
ytmusic-player-bar .thumbnail-image-wrapper::after {
  content: "" !important;
  position: absolute !important;
  top: 50% !important;
  left: 50% !important;
  width: 8px !important;
  height: 8px !important;
  border-radius: 50% !important;
  background: rgba(12, 14, 20, 0.85) !important;
  border: 1.5px solid rgba(255, 255, 255, 0.55) !important;
  transform: translate(-50%, -50%) !important;
  pointer-events: none !important;
  z-index: 2 !important;
}
ytmusic-miniplayer .ytmusicTrackInfoThumbnail,
ytmusic-player-bar .thumbnail-image-wrapper img,
ytmusic-player-bar img.image {
  border-radius: 50% !important;
  /* 20 small steps a second: at this size the edge moves half a pixel at a
     time, so it looks smooth. Turning it on every screen refresh made Chrome
     redraw the blurred bar behind it each time, half a processor core. */
  animation: ytm-vinyl-spin 12s steps(240) infinite !important;
  will-change: transform !important;
  animation-play-state: paused !important;
}
:root[data-ytm-playing="true"] ytmusic-miniplayer .ytmusicTrackInfoThumbnail,
:root[data-ytm-playing="true"] ytmusic-player-bar .thumbnail-image-wrapper img,
:root[data-ytm-playing="true"] ytmusic-player-bar img.image {
  animation-play-state: running !important;
}
@media (prefers-reduced-motion: reduce) {
  ytmusic-miniplayer .ytmusicTrackInfoThumbnail,
  ytmusic-player-bar .thumbnail-image-wrapper img,
  ytmusic-player-bar img.image {
    animation: none !important;
  }
}`
  },
  hoverGlow: {
    group: 'pages',
    label: 'Album Art Hover Glow',
    description: 'Adds a soft theme-accent halo around hovered album and artist art.',
    css: `
ytmusic-carousel {
  padding-top: 12px !important;
  padding-bottom: 14px !important;
  margin-top: -6px !important;
}
ytmusic-carousel #items {
  padding: 8px 10px 14px 10px !important;
}
ytmusic-two-row-item-renderer .image-wrapper {
  transition: box-shadow 220ms ease !important;
}
ytmusic-two-row-item-renderer:hover .image-wrapper {
  box-shadow:
    0 0 0 1.5px color-mix(in srgb, var(--ytm-accent, #38bdf8) 70%, white 15%),
    0 10px 28px color-mix(in srgb, var(--ytm-accent, #38bdf8) 42%, transparent),
    0 14px 30px rgba(0, 0, 0, 0.45) !important;
}`
  },
  compactRows: {
    group: 'pages',
    label: 'Compact Playlist & Queue',
    description: 'Tightens track list and Up Next spacing so ~35% more songs fit on screen.',
    css: `
ytmusic-responsive-list-item-renderer {
  --ytm-cover-radius: 6px; /* 14px would make a circle of a 28px cover */
  --ytmusic-list-item-height: 36px !important;
  --ytmusic-responsive-list-item-thumbnail-size: 28px !important;
  --ytmusic-responsive-list-item-padding: 2px !important;
  --ytm-row-intrinsic-h: 46px;
  min-height: 36px !important;
  height: auto !important;
  padding-top: 3px !important;
  padding-bottom: 3px !important;
  margin-bottom: 0 !important;
}
ytmusic-responsive-list-item-renderer .left-items,
ytmusic-responsive-list-item-renderer .thumbnail-container,
ytmusic-responsive-list-item-renderer ytmusic-thumbnail-renderer,
ytmusic-responsive-list-item-renderer #thumbnail {
  width: 28px !important;
  height: 28px !important;
  min-width: 28px;
  max-height: 28px !important;
}
ytmusic-responsive-list-item-renderer .title-column,
ytmusic-responsive-list-item-renderer .secondary-flex-columns {
  line-height: 1.25 !important;
  padding-top: 0 !important;
  padding-bottom: 0 !important;
}
ytmusic-player-queue-item {
  --ytmusic-list-item-height: 38px !important;
  --ytm-row-intrinsic-h: 38px;
  min-height: 38px !important;
  height: 38px !important;
  padding-top: 2px !important;
  padding-bottom: 2px !important;
}
ytmusic-player-queue-item .left-items,
ytmusic-player-queue-item ytmusic-thumbnail-renderer {
  width: 28px !important;
  height: 28px !important;
  min-width: 28px;
}`
  },
  smoothScroll: {
    group: 'performance',
    label: 'Smooth Wheel Scrolling',
    description: 'Glides mouse-wheel steps smoothly with low-latency easing (keeps trackpads native).',
    css: `
html,
body {
  scroll-behavior: auto;
}
ytmusic-responsive-list-item-renderer,
ytmusic-player-queue-item {
  content-visibility: auto !important;
  contain-intrinsic-size: auto var(--ytm-row-intrinsic-h, 56px);
}`
  },
  scrollLite: {
    group: 'performance',
    label: 'Lite Glass While Scrolling',
    description: 'Pauses frosted blur on bars over the page while you scroll. Smoother long playlists on integrated GPUs.',
    css: `
:root.ytm-is-scrolling #nav-bar-background,
:root.ytm-is-scrolling #player-bar-background,
:root.ytm-is-scrolling ytmusic-nav-bar > .left-content,
:root.ytm-is-scrolling ytmusic-nav-bar > .right-content,
:root.ytm-is-scrolling ytmusic-search-box .search-box,
:root.ytm-is-scrolling ytmusic-tabs.stuck,
:root.ytm-is-scrolling ytmusic-tabs[stuck],
:root.ytm-is-scrolling ytmusic-miniplayer,
:root.ytm-is-scrolling ytmusic-player-bar,
:root.ytm-is-scrolling ytmusic-player-page #side-panel {
  backdrop-filter: none !important;
}`
  },
  beatPulse: {
    group: 'reactive',
    label: 'Beat Pulse',
    description: 'A soft glow behind the page pulses with the bass. Starts after your first click on the page. With Cinema Mode on too, they take turns: Cinema Mode lights the player page during music videos, Beat Pulse does the rest.',
    live: true,
    css: `
#ytm-beat-glow {
  position: fixed !important;
  left: 0 !important;
  right: 0 !important;
  bottom: 0 !important;
  height: 55vh !important;
  z-index: -1 !important;
  pointer-events: none !important;
  background: radial-gradient(ellipse 70% 100% at 50% 100%, color-mix(in srgb, var(--ytm-accent, #38bdf8) 60%, transparent) 0%, transparent 72%) !important;
  opacity: 0;
  transform-origin: 50% 100% !important;
  will-change: opacity, transform !important;
  contain: strict !important;
}
@media (prefers-reduced-motion: reduce) {
  #ytm-beat-glow {
    display: none !important;
  }
}
/* Cinema Mode is lighting the page: two glows at once turn muddy. */
html[data-ytm-cinema] #ytm-beat-glow {
  opacity: 0 !important;
  transition: opacity 700ms ease !important;
}`
  },
  cinemaMode: {
    group: 'reactive',
    label: 'Cinema Mode',
    description: 'While a music video plays, the rough colors of the picture light up the page around it, like Philips Ambilight on a wall. Does nothing for songs that only have a cover.',
    live: true,
    css: `
#ytm-cinema {
  position: absolute !important; /* placed over the player by cinema.js */
  z-index: -1 !important;
  pointer-events: none !important;
  opacity: 0;
  transition: opacity 700ms ease !important;
}
#ytm-cinema[data-on] {
  opacity: 0.9;
}
/* A shadow would darken the page right where the light is brightest. */
html[data-ytm-cinema] ytmusic-app-layout[player-page-open] ytmusic-player-page :is(ytmusic-player#player, #player, #main-panel, #song-media-window, #song-video, #movie_player) {
  box-shadow: none !important;
}
/* The blurred cover would mix into the glow and muddy it. */
html[data-ytm-cinema] #ytm-ambient-backdrop {
  opacity: 0.2 !important;
}`
  },
  syncedLyrics: {
    group: 'player',
    label: 'Synced Lyrics',
    description: 'On the player page\u2019s Lyrics tab, shows timed lyrics with the current line lit up and kept in view, like the phone app; click a line to jump there. Looks the song up on LRCLIB (lrclib.net, an open lyrics database): only the title, artist and length are sent, and only while the Lyrics tab or the mini player is open. No timed lyrics found: YouTube Music\u2019s own lyrics stay.',
    // Runs in content.js only.
    scriptOnly: true,
    live: true,
    css: ''
  },
  miniPlayer: {
    group: 'player',
    label: 'Mini Player Button',
    description: 'Adds a button to the top bar that opens a small always-on-top window with the cover, controls and progress, in your theme\u2019s colors. With Synced Lyrics on it also shows the current line. Drag it taller for a big cover. Needs Chrome or Edge.',
    defaultOn: true,
    // Runs in content.js and controls.js only.
    scriptOnly: true,
    css: ''
  },
  volumeScroll: {
    group: 'player',
    label: 'Scroll to Change Volume',
    description: 'Turn the mouse wheel over the player bar, or over the mini player, to change the volume.',
    defaultOn: true,
    // Runs in controls.js only.
    scriptOnly: true,
    css: ''
  },
  immersivePlayer: {
    group: 'player',
    label: 'Immersive Player Page',
    description: 'Full-screen now playing: a large, centered cover above the player bar, with the top bar dimmed and the menu folded into a small notch at the top left; its button rolls the full menu down. Search becomes a magnifying glass that opens on hover. The arrow button at the bottom right shows or hides the queue and lyrics. During videos the controls fade out when the mouse is still for 3 seconds.',
    css: YTM_IMMERSIVE_CSS
  },
  hideScrollbars: {
    group: 'pages',
    label: 'Hide Scrollbars',
    description: 'Hides visual scrollbars while keeping wheel and trackpad scrolling.',
    css: `
*,
html,
body,
ytmusic-guide-renderer,
#guide-wrapper,
#sections {
  scrollbar-width: none !important;
  -ms-overflow-style: none !important;
}
*::-webkit-scrollbar,
html::-webkit-scrollbar,
body::-webkit-scrollbar {
  width: 0 !important;
  height: 0 !important;
  display: none !important;
}`
  }
};

// An add-on's switch: its stored value, or its default when never touched
// (so a default-on add-on is on for existing settings too).
function ytmAddonOn(state, key) {
  const value = state?.addons?.[key];
  return value === undefined ? Boolean(YTM_ADDONS[key]?.defaultOn) : Boolean(value);
}

// Why an extra is switched off right now, or '' if it can run.
function ytmAddonPausedReason(key, state) {
  const addon = YTM_ADDONS[key];
  if (!addon) return 'unknown';
  if (addon.glassOnly && state?.uiMode !== 'glass') return 'Paused in Old Look.';
  return '';
}

// What an extra that shares something with another one does right now: when it
// runs, and which one gets the page if both are on. Shown under its switch in the
// panel; '' = nothing to explain.
function ytmAddonNote(key, state) {
  const on = (other) => ytmAddonOn(state, other) && !ytmAddonPausedReason(other, state);
  if (key === 'cinemaMode') {
    return on(key) && ytmResolveBackground(state) === 'album'
      ? 'During music videos. Dims the album art background.'
      : 'During music videos.';
  }
  if (key === 'beatPulse') {
    return on('cinemaMode') ? 'Pauses while Cinema Mode lights up a music video.' : 'During songs and music videos.';
  }
  return '';
}
