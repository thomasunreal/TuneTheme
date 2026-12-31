// The theme button in the top bar and the panel it opens.
// Shares its scope with the other page scripts (order: manifest.json); content.js
// loads last and switches everything on and off.

// =========================================================================
// In-page theme button: a palette button in YT Music's top bar that opens the
// same panel as the toolbar popup, embedded as an extension frame (it has full
// chrome.storage access, so changes apply exactly as they do from the popup).
// =========================================================================

const PAGE_UI_STYLE_ID = 'ytm-themes-ui-style';
const PAGE_BUTTON_ID = 'ytm-themes-page-button';
const PAGE_PANEL_ID = 'ytm-themes-page-panel';
const MINI_BUTTON_ID = 'ytm-themes-mini-button';
const EXTENSION_ORIGIN = new URL(chrome.runtime.getURL('')).origin;
const SVG_NS = 'http://www.w3.org/2000/svg';

let pageButtonEnabled = false;
let miniButtonEnabled = false;
let pageButtonObserver = null;
let pageButtonRetryTimer = null;

const PAGE_UI_CSS = `
/* Plain lists on purpose: Chrome tests every element on the page against an :is(). */
#${PAGE_BUTTON_ID},
#${MINI_BUTTON_ID} {
  all: unset;
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  margin: 0 4px 0 0;
  border-radius: 50%;
  color: var(--ytmusic-text-primary, #fff);
  cursor: pointer;
  flex-shrink: 0;
  transition: background-color 120ms ease;
}
#${PAGE_BUTTON_ID}:hover,
#${MINI_BUTTON_ID}:hover,
#${PAGE_BUTTON_ID}[aria-expanded="true"],
#${MINI_BUTTON_ID}[aria-pressed="true"] {
  background: color-mix(in srgb, currentColor 14%, transparent);
}
#${PAGE_BUTTON_ID}:focus-visible,
#${MINI_BUTTON_ID}:focus-visible {
  outline: 2px solid var(--ytm-accent, #38bdf8);
  outline-offset: 1px;
}
#${PAGE_BUTTON_ID} svg,
#${MINI_BUTTON_ID} svg {
  width: 22px;
  height: 22px;
  pointer-events: none;
}
#${PAGE_PANEL_ID} {
  position: fixed;
  top: 70px;
  inset-inline-end: 12px; /* on the side of its button */
  width: 390px;
  height: min(560px, calc(100vh - 90px));
  z-index: 2300;
  border-radius: 22px;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.12);
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.08);
  /* Frosted glass over YouTube Music itself, like the New Glass panels. */
  background: rgba(16, 16, 20, 0.62);
  -webkit-backdrop-filter: blur(28px) saturate(160%);
  backdrop-filter: blur(28px) saturate(160%);
  opacity: 0;
  transform: translateY(-6px) scale(0.98);
  transform-origin: top right;
  pointer-events: none;
  /* Closed: also out of reach of the keyboard. */
  visibility: hidden;
  transition: opacity 140ms ease, transform 140ms ease, visibility 0s linear 140ms;
}
#${PAGE_PANEL_ID}[data-open="true"] {
  opacity: 1;
  transform: none;
  pointer-events: auto;
  visibility: visible;
  transition-delay: 0s;
}
#${PAGE_PANEL_ID} iframe {
  display: block;
  width: 100%;
  height: 100%;
  border: 0;
  /* Same scheme as the panel, so Chrome keeps the frame see-through. */
  color-scheme: dark;
  background: transparent;
}`;

function ensurePageUiStyle() {
  if (document.getElementById(PAGE_UI_STYLE_ID)) return;
  const style = document.createElement('style');
  style.id = PAGE_UI_STYLE_ID;
  style.textContent = PAGE_UI_CSS;
  (document.head || document.documentElement).appendChild(style);
}

// Built with DOM APIs: YT Music enforces Trusted Types, so no innerHTML.
function createPaletteIcon() {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '1.8');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');
  const outline = document.createElementNS(SVG_NS, 'path');
  outline.setAttribute(
    'd',
    'M12 3a9 9 0 1 0 0 18c1.1 0 1.8-.9 1.8-1.9 0-.5-.2-.9-.5-1.3-.3-.3-.5-.8-.5-1.3 0-1 .8-1.8 1.8-1.8H17a4 4 0 0 0 4-4C21 6.6 17 3 12 3z'
  );
  svg.appendChild(outline);
  for (const [cx, cy] of [[7.5, 11], [10, 7], [14.5, 7], [17, 11]]) {
    const dot = document.createElementNS(SVG_NS, 'circle');
    dot.setAttribute('cx', String(cx));
    dot.setAttribute('cy', String(cy));
    dot.setAttribute('r', '1.2');
    dot.setAttribute('fill', 'currentColor');
    dot.setAttribute('stroke', 'none');
    svg.appendChild(dot);
  }
  return svg;
}

// A window with a smaller one in its corner.
function createMiniPlayerIcon() {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '1.8');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');
  const outline = document.createElementNS(SVG_NS, 'path');
  outline.setAttribute('d', 'M21 10V7a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h5');
  const inner = document.createElementNS(SVG_NS, 'path');
  inner.setAttribute('d', 'M14 14h7v5h-7z');
  inner.setAttribute('fill', 'currentColor');
  svg.append(outline, inner);
  return svg;
}

function getPagePanel() {
  return document.getElementById(PAGE_PANEL_ID);
}

function isPagePanelOpen() {
  return getPagePanel()?.dataset.open === 'true';
}

// byKeyboard: opened or closed with a key. The keyboard then moves into the
// panel, and back to the button afterwards.
function setPagePanelOpen(open, byKeyboard = false) {
  let panel = getPagePanel();
  if (open && !panel) {
    if (!isExtensionAlive()) return;
    panel = document.createElement('div');
    panel.id = PAGE_PANEL_ID;
    const frame = document.createElement('iframe');
    frame.title = 'TuneTheme';
    frame.src = chrome.runtime.getURL('popup.html?embedded=1');
    panel.appendChild(frame);
    document.body.appendChild(panel);
    // Let the closed state paint once so the open transition runs.
    requestAnimationFrame(() => requestAnimationFrame(() => setPagePanelOpen(true, byKeyboard)));
    return;
  }
  if (!panel) return;
  const button = document.getElementById(PAGE_BUTTON_ID);
  const frame = panel.querySelector('iframe');
  panel.dataset.open = open ? 'true' : 'false';
  button?.setAttribute('aria-expanded', String(open));
  if (open) {
    if (byKeyboard) frame?.focus({ preventScroll: true });
    return;
  }
  // A closed panel that kept the focus swallowed every key, Space included.
  if (document.activeElement === frame) frame.blur();
  if (byKeyboard) button?.focus({ preventScroll: true });
  if (!pageButtonEnabled) setTimeout(removeUnusedPanel, 200); // after it has faded out
}

// Without its button the panel can't be opened again. While it is open it stays:
// the button may just have been switched off in there, next to unsaved text.
function removeUnusedPanel() {
  if (!pageButtonEnabled && !isPagePanelOpen()) getPagePanel()?.remove();
}

// After the extension is reloaded or updated, Chrome cuts this script off from
// the extension but leaves it running in open tabs until they are refreshed.
// Any chrome.runtime call then throws "Extension context invalidated".
function isExtensionAlive() {
  try {
    return Boolean(chrome.runtime?.id);
  } catch {
    return false;
  }
}

function showStaleNotice(button) {
  const id = 'ytm-themes-stale-note';
  if (document.getElementById(id)) return;
  const note = document.createElement('div');
  note.id = id;
  note.setAttribute('role', 'status');
  note.textContent = 'Themes was updated. Refresh the page to open it.';
  const r = button.getBoundingClientRect();
  const edge = document.documentElement.dir === 'rtl' ? r.left : window.innerWidth - r.right;
  Object.assign(note.style, {
    position: 'fixed',
    top: `${Math.round(r.bottom + 10)}px`,
    insetInlineEnd: `${Math.max(12, Math.round(edge))}px`,
    zIndex: '2147483647',
    padding: '8px 12px',
    borderRadius: '10px',
    background: 'rgba(20, 20, 24, 0.94)',
    color: '#fff',
    font: '500 13px/1.3 Roboto, Arial, sans-serif',
    boxShadow: '0 4px 14px rgba(0, 0, 0, 0.3)',
    pointerEvents: 'none'
  });
  document.body.appendChild(note);
  setTimeout(() => note.remove(), 4000);
}

function onPageButtonClick(event) {
  event.preventDefault();
  event.stopPropagation();
  if (!isExtensionAlive()) {
    getPagePanel()?.remove();
    showStaleNotice(event.currentTarget);
    return;
  }
  setPagePanelOpen(!isPagePanelOpen(), event.detail === 0);
}

function anyPageButton() {
  return pageButtonEnabled || miniButtonEnabled;
}

function pageButtonsMissing() {
  return (
    (pageButtonEnabled && !document.getElementById(PAGE_BUTTON_ID)?.isConnected) ||
    (miniButtonEnabled && !document.getElementById(MINI_BUTTON_ID)?.isConnected)
  );
}

// Adds the theme and mini player buttons that are switched on.
function ensurePageButton() {
  if (!anyPageButton()) return;
  const host = document.querySelector('ytmusic-nav-bar > .right-content');
  if (!host) return;

  ensurePageUiStyle();
  let button = document.getElementById(PAGE_BUTTON_ID);
  if (!button && pageButtonEnabled) {
    button = document.createElement('button');
    button.id = PAGE_BUTTON_ID;
    button.type = 'button';
    button.title = 'Themes';
    button.setAttribute('aria-label', 'Open TuneTheme');
    button.setAttribute('aria-expanded', 'false');
    button.appendChild(createPaletteIcon());
    button.addEventListener('click', onPageButtonClick);
  }
  if (button && button.parentElement !== host) host.prepend(button);

  let miniButton = document.getElementById(MINI_BUTTON_ID);
  if (!miniButton && miniButtonEnabled) {
    miniButton = document.createElement('button');
    miniButton.id = MINI_BUTTON_ID;
    miniButton.type = 'button';
    miniButton.title = 'Mini player';
    miniButton.setAttribute('aria-label', 'Mini player');
    miniButton.setAttribute('aria-pressed', String(Boolean(mini.win)));
    miniButton.appendChild(createMiniPlayerIcon());
    miniButton.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();
      toggleMiniPlayer();
    });
  }
  if (miniButton && miniButton.parentElement !== host) host.prepend(miniButton);

  // YT Music can re-render the top bar; put the button back if it is dropped.
  if (!pageButtonObserver) {
    pageButtonObserver = new MutationObserver(() => {
      if (pageButtonsMissing()) ensurePageButton();
    });
  }
  pageButtonObserver.disconnect();
  pageButtonObserver.observe(host, { childList: true });
}

function waitForPageButtonHost(attempt = 0) {
  if (pageButtonRetryTimer !== null) return;
  if (!anyPageButton() || document.querySelector('ytmusic-nav-bar > .right-content')) {
    ensurePageButton();
    return;
  }
  if (attempt > 60) return;
  pageButtonRetryTimer = setTimeout(() => {
    pageButtonRetryTimer = null;
    waitForPageButtonHost(attempt + 1);
  }, 500);
}

function syncPageButton(state) {
  pageButtonEnabled = state?.pageButton !== false;
  miniButtonEnabled = ytmAddonOn(state, 'miniPlayer') && miniPlayerSupported();
  if (!anyPageButton()) pageButtonObserver?.disconnect();
  if (!miniButtonEnabled) document.getElementById(MINI_BUTTON_ID)?.remove();
  if (!pageButtonEnabled) {
    document.getElementById(PAGE_BUTTON_ID)?.remove();
    removeUnusedPanel();
  }
  if (anyPageButton()) waitForPageButtonHost();
}

// Close on outside click, Escape on the page, or Escape/close inside the panel.
document.addEventListener(
  'pointerdown',
  (event) => {
    if (!isPagePanelOpen()) return;
    const target = event.target;
    if (target instanceof Node && (getPagePanel()?.contains(target) || document.getElementById(PAGE_BUTTON_ID)?.contains(target))) {
      return;
    }
    setPagePanelOpen(false);
  },
  true
);
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && isPagePanelOpen()) setPagePanelOpen(false, true);
});
window.addEventListener('message', (event) => {
  if (event.origin !== EXTENSION_ORIGIN) return;
  if (event.data?.type === 'ytm-themes:close') setPagePanelOpen(false, Boolean(event.data.byKeyboard));
});
document.addEventListener('yt-navigate-finish', () => ensurePageButton());
