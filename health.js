// Notices when YouTube Music changed its page. The themes and layouts hang on
// YouTube's own element names; if one is gone, part of the page can look wrong
// without any error. A missing part is noted, and the panel then says so with
// the way out. Nothing is sent anywhere and nothing shows on the page itself.
// Loaded before content.js.

const PAGE_PARTS = {
  'page area': 'ytmusic-app-layout > #content',
  'top bar': 'ytmusic-nav-bar > .left-content',
  'top bar buttons': 'ytmusic-nav-bar > .right-content',
  'search bar': 'ytmusic-search-box .search-box',
  sidebar: 'ytmusic-guide-renderer, #mini-guide',
  'player bar': 'ytmusic-miniplayer, ytmusic-player-bar',
  'player page': 'ytmusic-player-page #side-panel'
};
// Only there while something is playing. YT Music has two player bars and hands
// them out at random; these are the names the themes use in each.
const PLAYING_PARTS = {
  'player bar buttons': '.ytMusicMiniPlayerRightSection, ytmusic-player-bar .right-controls',
  'song in the player bar': '.ytmusicTrackInfoTitle, ytmusic-player-bar .title',
  'player bar controls': '.ytMusicMiniPlayerLeftSection, ytmusic-player-bar .left-controls'
};
const HEALTH_FIRST_MS = 15000;
const HEALTH_AGAIN_MS = 15000;
const HEALTH_SHOWN_MS = 3000;

function missingPageParts() {
  const layout = document.querySelector('ytmusic-app-layout');
  const playing = layout?.hasAttribute('player-ui-state') && layout.getAttribute('player-ui-state') !== 'INACTIVE';
  const parts = playing ? { ...PAGE_PARTS, ...PLAYING_PARTS } : PAGE_PARTS;
  return Object.keys(parts).filter((name) => !document.querySelector(parts[name]));
}

// Two looks, so a slow connection isn't mistaken for a changed page.
function checkPageParts(before = null) {
  if (!isExtensionAlive()) return;
  // In the background YT Music may not have drawn everything: look once it shows.
  if (document.hidden) {
    document.addEventListener('visibilitychange', () => setTimeout(() => checkPageParts(before), HEALTH_SHOWN_MS), { once: true });
    return;
  }
  // Not the app (sign-in, "browser not supported").
  if (!document.querySelector('ytmusic-app')) return;
  const missing = missingPageParts();
  if (missing.length && !before) {
    setTimeout(() => checkPageParts(missing), HEALTH_AGAIN_MS);
    return;
  }
  const gone = missing.filter((name) => before?.includes(name));
  if (gone.length) chrome.storage.local.set({ missingParts: gone });
  else chrome.storage.local.remove('missingParts');
}

window.addEventListener('load', () => setTimeout(checkPageParts, HEALTH_FIRST_MS), { once: true });
