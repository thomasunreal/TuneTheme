// Start here: puts the theme's stylesheet on the page and switches the live
// features on and off. The features live in the files listed before this one in
// manifest.json; they share one scope, so load order only matters for code that
// runs right away.

// The theme, the CSS saved with it and the user's own CSS, in that order.
const STYLE_IDS = ['ytmusic-themes-custom-style', 'ytmusic-themes-saved-css', 'ytmusic-themes-own-css'];

// No "Reload app? Changes you made may not be saved" prompt. YouTube Music
// asks on every reload or close while music is queued, though there is
// nothing to lose. This listener is registered at document_start, before
// YT Music's own, and capture listeners run first, so stopping the event
// here means no handler asks for the prompt.
// With something to lose (music uploading, a playlist form or other dialog
// open, text typed outside the search bar) YT Music may still ask.
const UNSAVED_WORK =
  'ytmusic-upload-progression, ytmusic-stop-uploading, ytmusic-playlist-form, ytmusic-channel-creation-form-renderer, ytmusic-dialog, tp-yt-paper-dialog';

function hasUnsavedWork() {
  for (const el of document.querySelectorAll(UNSAVED_WORK)) {
    if (el.checkVisibility()) return true;
  }
  const field = document.activeElement;
  return Boolean(field?.matches?.('textarea, input:not([type="range"])') && field.value && !field.closest('ytmusic-search-box'));
}

window.addEventListener(
  'beforeunload',
  (event) => {
    if (!hasUnsavedWork()) event.stopImmediatePropagation();
  },
  true
);
const BACKDROP_ID = 'ytm-ambient-backdrop';

function applyCss(state) {
  const sheets = [buildYtmCss(state), ...ytmPastedCss(state)];
  let added = false;
  STYLE_IDS.forEach((id, i) => {
    let styleEl = document.getElementById(id);
    if (!sheets[i].trim()) {
      styleEl?.remove();
      return;
    }
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = id;
      added = true;
    }
    styleEl.textContent = sheets[i];
    if (added) (document.head || document.documentElement).appendChild(styleEl); // keeps the order
  });
}

// Keep style tag at the end of <head> if YT Music adds styles during load
const headObserver = new MutationObserver(() => {
  if (!document.head) return;
  const styles = STYLE_IDS.map((id) => document.getElementById(id)).filter(Boolean);
  if (styles.some((styleEl) => styleEl.parentNode !== document.head)) document.head.append(...styles);
});
headObserver.observe(document.documentElement, { childList: true, subtree: false });

// =========================================================================
// Live now-playing features (active only when the matching add-ons are ON)
// =========================================================================

const liveConfig = {
  backdrop: false,
  playing: false,
  smoothScroll: false,
  pageFade: true,
  isLight: false,
  palette: false
};

let liveObserver = null;
let liveObservedTarget = null;
let syncTimer = null;
let heartbeatTimer = null;
const boundVideos = new WeakSet();

function syncPlayingState() {
  if (!liveConfig.playing) return;
  const video = getPlayerVideo();
  let isPlaying;

  if (video) {
    if (!boundVideos.has(video)) {
      boundVideos.add(video);
      for (const evt of ['play', 'playing', 'pause', 'ended', 'waiting', 'emptied']) {
        video.addEventListener(evt, syncPlayingState);
      }
    }
    isPlaying = !video.paused && !video.ended;
  } else {
    const { playerBar } = refreshPlayerHosts();
    isPlaying = Boolean(isLive(playerBar) && playerBar.hasAttribute('playing'));
  }

  document.documentElement.setAttribute('data-ytm-playing', isPlaying ? 'true' : 'false');
}

// Warms up the next queued song's cover (fetch, palette, backdrop image) a few
// seconds into the current one, so the switch only has to apply cached work.
let nextPrefetchTimer = 0;

function nextQueuedArtUrl() {
  const { playerPage } = refreshPlayerHosts();
  if (!isLive(playerPage)) return '';
  // Items can sit in wrappers, so take document order rather than siblings.
  const items = playerPage.querySelectorAll('ytmusic-player-queue-item');
  let next = null;
  for (let i = 0; i < items.length - 1; i++) {
    if (items[i].hasAttribute('selected')) {
      next = items[i + 1];
      break;
    }
  }
  const raw = pictureUrl(next?.querySelector('img'));
  return raw.startsWith('data:') ? '' : upgradeArtUrl(raw);
}

function scheduleNextCoverPrefetch() {
  clearTimeout(nextPrefetchTimer);
  nextPrefetchTimer = setTimeout(() => {
    const url = nextQueuedArtUrl();
    if (!url || url === getCurrentArtUrl()) return;
    if (liveConfig.palette) loadArtPalette(url, () => {});
    if (liveConfig.backdrop) new Image().src = url;
  }, 3000);
}

let prefetchFor = '';

function runLiveTick() {
  if (liveConfig.backdrop || liveConfig.palette) {
    const art = getCurrentArtUrl();
    if (art && art !== prefetchFor) {
      prefetchFor = art;
      scheduleNextCoverPrefetch();
    }
  }
  // Nothing to show in a background tab; the visibilitychange handler catches up.
  // The mini player still follows the song's colors there.
  if (document.hidden && !mini.win) return;
  if (liveConfig.backdrop || liveConfig.palette) {
    const artUrl = getCurrentArtUrl();
    if (liveConfig.backdrop && !document.hidden) updateBackdrop(artUrl);
    if (liveConfig.palette) extractAlbumPalette(artUrl);
  }
  if (beat.enabled && !beat.analyser && !beat.failed) syncBeat();
  if (liveConfig.playing) {
    syncPlayingState();
  }
}

function scheduleLiveTick() {
  if (syncTimer !== null) return;
  syncTimer = setTimeout(() => {
    syncTimer = null;
    runLiveTick();
    ensureLiveObserver();
  }, 30);
}

function stopLiveTimers() {
  if (liveObserver) {
    liveObserver.disconnect();
    liveObserver = null;
    liveObservedTarget = null;
  }
  if (heartbeatTimer !== null) {
    clearInterval(heartbeatTimer);
    heartbeatTimer = null;
  }
}

function ensureLiveObserver() {
  const needAny = liveConfig.backdrop || liveConfig.playing || liveConfig.palette || beat.enabled;
  if (!needAny) {
    stopLiveTimers();
    return;
  }

  if (heartbeatTimer === null) {
    heartbeatTimer = setInterval(runLiveTick, 1000);
  }

  const { miniplayer, playerBar } = refreshPlayerHosts();
  const target =
    (isLive(miniplayer) && miniplayer) || (isLive(playerBar) && playerBar) || document.body;
  if (!target) return;

  if (liveObserver && liveObservedTarget === target) return;
  if (liveObserver) {
    liveObserver.disconnect();
    liveObserver = null;
  }

  liveObserver = new MutationObserver(scheduleLiveTick);
  liveObservedTarget = target;
  liveObserver.observe(target, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['src', 'playing']
  });
}

function syncLiveFeatures(state) {
  const addons = state?.addons || {};
  const { key: themeKey, theme: activeTheme } = ytmPageTheme(state);

  liveConfig.backdrop = ytmResolveBackground(state) === 'album';
  liveConfig.playing = Boolean(addons.spinningVinyl);
  liveConfig.smoothScroll = Boolean(addons.smoothScroll);
  liveConfig.pageFade = ytmAddonOn(state, 'pageTransitions');
  syncLyrics(ytmAddonOn(state, 'syncedLyrics'));
  syncVolumeWheel(ytmAddonOn(state, 'volumeScroll'));
  syncQueueButton(ytmAddonOn(state, 'immersivePlayer'));
  liveConfig.isLight = Boolean(themeKey !== 'off' && activeTheme?.isLight);
  liveConfig.palette = themeKey === 'album';

  if (liveConfig.smoothScroll) enableSmoothScroll();
  else disableSmoothScroll();

  if (addons.scrollLite) enableScrollLite();
  else disableScrollLite();

  if (!liveConfig.backdrop) removeBackdropEl();
  if (!liveConfig.playing) document.documentElement.removeAttribute('data-ytm-playing');
  if (!liveConfig.palette) clearAlbumPalette();
  beat.enabled = Boolean(addons.beatPulse);
  syncCinema(ytmAddonOn(state, 'cinemaMode'));
  syncBeat();

  if (!liveConfig.backdrop && !liveConfig.playing && !liveConfig.palette && !beat.enabled) {
    stopLiveTimers();
    return;
  }

  paintBackdrop(); // the new theme may blur or tint the cover differently
  if (document.body) {
    runLiveTick();
    ensureLiveObserver();
  } else {
    document.addEventListener(
      'DOMContentLoaded',
      () => {
        runLiveTick();
        ensureLiveObserver();
      },
      { once: true }
    );
  }
}

// Live ticks are skipped in background tabs; catch up when the tab returns.
document.addEventListener('visibilitychange', () => {
  if (document.hidden) return;
  startBeatLoop();
  if (liveConfig.backdrop || liveConfig.playing) runLiveTick();
});

// Apply saved theme and live features immediately
ytmReadState((state) => {
  applyCss(state);
  syncLiveFeatures(state);
  syncPageButton(state);
});

// Update live whenever the user changes theme, look mode, add-ons, or custom CSS in the popup
const LIVE_SETTINGS = ['theme', 'uiMode', 'background', 'pageButton', 'customTheme', 'density', 'addons', 'customCss'];
chrome.storage.onChanged.addListener((changes, areaName) => {
  if (areaName !== 'sync') return;
  const changed = Object.keys(changes);
  const settings = changed.some((key) => LIVE_SETTINGS.includes(key));
  if (!settings && !changed.some((key) => key.startsWith(YTM_SAVED_PREFIX))) return;
  if (!isExtensionAlive()) return;
  ytmReadState((state) => {
    if (!settings && !changes[state.theme]) return; // a saved theme that isn't in use
    applyCss(state);
    syncLiveFeatures(state);
    syncPageButton(state);
  });
});
