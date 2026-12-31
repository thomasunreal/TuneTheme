// Background service worker for TuneTheme: the layout for new installs.

// New installs start with New Glass. Only when nothing is stored: a reinstall
// brings the old choices back through Chrome sync, and updates change nothing.
chrome.runtime.onInstalled.addListener(({ reason }) => {
  if (reason !== 'install') return;
  chrome.storage.sync.get(null, (stored) => {
    if (!Object.keys(stored).length) chrome.storage.sync.set({ uiMode: 'glass' });
  });
});
