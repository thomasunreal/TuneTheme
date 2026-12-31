// Immersive Player Page: menu notch, queue button, hiding controls, cover size.
// Shares its scope with the other page scripts (order: manifest.json); content.js
// loads last and switches everything on and off.

// ---- Immersive Player Page: queue button ----
// The queue and lyrics panel is hidden there; this button shows it. It lives
// inside the player page, so it comes and goes with it. Styled in styles/immersive.js.
const QUEUE_BUTTON_ID = 'ytm-queue-button';
let queueButtonTimer = 0;

function setQueueOpen(open) {
  document.documentElement.toggleAttribute('data-ytm-queue-open', open);
  const button = document.getElementById(QUEUE_BUTTON_ID);
  if (!button) return;
  button.title = open ? 'Hide queue and lyrics' : 'Show queue and lyrics';
  button.setAttribute('aria-label', button.title);
  button.setAttribute('aria-expanded', String(open));
}

function syncQueueButton(on) {
  clearTimeout(queueButtonTimer);
  syncIdleControls(on);
  syncNotchMenu(on);
  let button = document.getElementById(QUEUE_BUTTON_ID);
  if (!on) {
    watchPlayerSize(false);
    syncSongMark(false);
    if (button) refitPlayer();
    button?.remove();
    setQueueOpen(false);
    return;
  }
  if (button) return;
  const { playerPage } = refreshPlayerHosts();
  if (!isLive(playerPage)) {
    queueButtonTimer = setTimeout(() => syncQueueButton(true), 500); // page still loading
    return;
  }
  button = document.createElement('button');
  button.id = QUEUE_BUTTON_ID;
  button.type = 'button';
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  const arrow = document.createElementNS(SVG_NS, 'path');
  arrow.setAttribute('d', 'M12 8l7 8H5z');
  svg.appendChild(arrow);
  button.appendChild(svg);
  button.addEventListener('click', (event) => {
    event.stopPropagation();
    setQueueOpen(!document.documentElement.hasAttribute('data-ytm-queue-open'));
  });
  playerPage.appendChild(button);
  setQueueOpen(false);
  syncSongMark(true);
  watchPlayerSize(true);
  refitPlayer();
}

// ---- Immersive Player Page: the menu notch ----
// The sidebar is rolled up into the pill at the top left. Its menu button rolls
// the full menu down here, instead of folding YT Music's own sidebar, which would
// also change it on every other page. Styled in styles/immersive.js.
const notch = { on: false, observer: null, leaveTimer: 0 };
const LEAVE_MAX_MS = 600; // in case the end of the slide (300 ms) is never reported

// A link straight to a song: YT Music draws its sidebar first and opens the player
// page about half a second later. data-ytm-boot keeps the sidebar, the left pill and
// search out of sight until they have their place in the notch.
const BOOT_MAX_MS = 4000; // in case the player page doesn't open

function markDirectLink() {
  if (location.pathname !== '/watch') return;
  const root = document.documentElement;
  const until = performance.now() + BOOT_MAX_MS;
  root.setAttribute('data-ytm-boot', '');
  const look = () => {
    const open = document.querySelector('ytmusic-app-layout')?.hasAttribute('player-page-open');
    if (!open && performance.now() < until) requestAnimationFrame(look);
    else requestAnimationFrame(() => requestAnimationFrame(() => root.removeAttribute('data-ytm-boot')));
  };
  requestAnimationFrame(look);
}
markDirectLink();

function setMenuOpen(open) {
  document.documentElement.toggleAttribute('data-ytm-menu-open', open);
}

function isPlayerPageOpen() {
  return Boolean(refreshPlayerHosts().layout?.hasAttribute('player-page-open'));
}

// data-ytm-immersive goes on while the player page is open, because YT Music
// measures the page in the same moment it closes it: put on then, it is too late.
function enterPlayerPage(layout) {
  clearTimeout(notch.leaveTimer);
  layout.setAttribute('data-ytm-immersive', '');
  setMenuOpen(false);
}

// Leaving: while the page slides away, the notch opens into the sidebar of the next
// page with the same roll as its button, or folds when the sidebar is folded there.
function leavePlayerPage(layout) {
  if (!layout.hasAttribute('data-ytm-immersive')) return;
  setMenuOpen(Boolean(layout.querySelector(':scope > tp-yt-app-drawer#guide')?.hasAttribute('opened')));
  clearTimeout(notch.leaveTimer);
  notch.leaveTimer = setTimeout(endLeaving, LEAVE_MAX_MS);
}

function endLeaving() {
  clearTimeout(notch.leaveTimer);
  refreshPlayerHosts().layout?.removeAttribute('data-ytm-immersive');
  setMenuOpen(false);
}

function onPageSlideEnd(event) {
  if (event.propertyName !== 'transform' || event.target.localName !== 'ytmusic-player-page') return;
  if (!isPlayerPageOpen()) endLeaving();
}

function onNotchClick(event) {
  if (!event.target.closest?.('ytmusic-nav-bar #guide-button') || !isPlayerPageOpen()) return;
  event.preventDefault();
  event.stopImmediatePropagation();
  setMenuOpen(!document.documentElement.hasAttribute('data-ytm-menu-open'));
}

function syncNotchMenu(on) {
  if (on && !notch.observer) {
    const { layout } = refreshPlayerHosts();
    if (layout) {
      notch.observer = new MutationObserver(() => {
        if (layout.hasAttribute('player-page-open')) enterPlayerPage(layout);
        else leavePlayerPage(layout);
      });
      if (layout.hasAttribute('player-page-open')) enterPlayerPage(layout);
      notch.observer.observe(layout, { attributes: true, attributeFilter: ['player-page-open'] });
    }
  }
  if (notch.on === on) return;
  notch.on = on;
  window[on ? 'addEventListener' : 'removeEventListener']('click', onNotchClick, true);
  window[on ? 'addEventListener' : 'removeEventListener']('transitionend', onPageSlideEnd, true);
  if (on) return;
  notch.observer?.disconnect();
  notch.observer = null;
  endLeaving();
}

// ---- Immersive Player Page: song or music video ----
// data-ytm-song on ytmusic-app-layout says the player shows a song's cover, not a
// video. YT Music's own video-mode is also on for some songs shown as a cover. A
// :has() in the stylesheet could tell too, but made every song switch slow.
let songMarkObserver = null;

function syncSongMark(on) {
  songMarkObserver?.disconnect();
  songMarkObserver = null;
  const { layout } = refreshPlayerHosts();
  const player = on && document.querySelector('ytmusic-player#player');
  if (!layout || !player) {
    layout?.removeAttribute('data-ytm-song');
    return;
  }
  const update = () => layout.toggleAttribute('data-ytm-song', player.getAttribute('playback-mode') === 'ATV_PREFERRED');
  songMarkObserver = new MutationObserver(update);
  songMarkObserver.observe(player, { attributes: true, attributeFilter: ['playback-mode'] });
  update();
}

// YT Music only sizes and centers a video on window resizes, so it needs one
// whenever Immersive changes the player's size (video or cover, queue open).
function refitPlayer() {
  for (const delay of [100, 500]) setTimeout(() => window.dispatchEvent(new Event('resize')), delay);
}

const playerSize = { observer: null, width: 0 };

function watchPlayerSize(on) {
  playerSize.observer?.disconnect();
  playerSize.observer = null;
  const player = on && document.querySelector('ytmusic-player#player');
  if (!player) return;
  playerSize.observer = new ResizeObserver(([entry]) => {
    const width = Math.round(entry.contentRect.width);
    if (!width || width === playerSize.width) return;
    playerSize.width = width;
    refitPlayer();
  });
  playerSize.observer.observe(player);
}

// ---- Immersive Player Page: controls hide while the mouse is still ----
// Only sets data-ytm-idle on <html>; styles/immersive.js decides what fades, and only
// does so while a video is showing.
const IDLE_MS = 3000;
const IDLE_KEEP = [
  'ytmusic-nav-bar',
  'ytmusic-miniplayer',
  'ytmusic-player-bar',
  '#ytm-queue-button',
  'tp-yt-iron-dropdown',
  'ytmusic-menu-popup-renderer',
  'ytmusic-dialog'
].map((selector) => `${selector}:hover`).join();
const idle = { on: false, timer: 0, x: -1, y: -1 };

function wakeControls() {
  clearTimeout(idle.timer);
  document.documentElement.removeAttribute('data-ytm-idle');
  if (idle.on) idle.timer = setTimeout(hideControls, IDLE_MS);
}

function hideControls() {
  const video = getPlayerVideo();
  const root = document.documentElement;
  const busy =
    !video ||
    video.paused ||
    root.hasAttribute('data-ytm-queue-open') ||
    root.hasAttribute('data-ytm-menu-open') ||
    document.querySelector(IDLE_KEEP) ||
    document.querySelector('ytmusic-search-box:focus-within') ||
    document.querySelector(`#${PAGE_PANEL_ID}[data-open="true"]`);
  if (busy) wakeControls();
  else root.setAttribute('data-ytm-idle', '');
}

function onIdleMouseMove(event) {
  // Chrome also sends moves when something changes under a still mouse.
  if (event.screenX === idle.x && event.screenY === idle.y) return;
  idle.x = event.screenX;
  idle.y = event.screenY;
  wakeControls();
}

function onIdlePause(event) {
  if (event.target?.localName === 'video') wakeControls();
}

function syncIdleControls(on) {
  if (idle.on === on) return;
  idle.on = on;
  const change = on ? 'addEventListener' : 'removeEventListener';
  document[change]('mousemove', onIdleMouseMove, true);
  for (const type of ['pointerdown', 'wheel', 'keydown']) document[change](type, wakeControls, { capture: true, passive: true });
  document[change]('pause', onIdlePause, true);
  wakeControls();
}

// ---- Cover size after full screen ----
// YT Music sizes the player page's cover with padding on #main-panel that it
// only recalculates on window resizes. Leaving full screen fires its resize
// while the layout is still the full-screen one, so the padding was worked
// out for the wide screen and the cover stayed tiny until the next resize.
// A few extra resize events, once the layout has settled, fix it.
document.addEventListener('fullscreenchange', () => {
  for (const delay of [50, 250, 600]) {
    setTimeout(() => window.dispatchEvent(new Event('resize')), delay);
  }
});
