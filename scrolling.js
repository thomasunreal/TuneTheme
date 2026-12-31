// Smooth mouse-wheel scrolling, and Lite Glass While Scrolling.
// Shares its scope with the other page scripts (order: manifest.json); content.js
// loads last and switches everything on and off.

// =========================================================================
// GPU-compositor smooth mouse-wheel scrolling
// =========================================================================

const SECONDARY_SCROLLER_SELECTOR =
  'ytmusic-guide-renderer, #guide-wrapper, #side-panel, ytmusic-player-queue, tp-yt-paper-listbox, ytmusic-menu-popup-renderer, ytmusic-multi-page-menu-renderer, ytmusic-search-box[opened]';

let smoothScrollBound = false;
let lastWheelContainer = null;
let lastWheelCheckTime = 0;
const smoothScrollStates = new WeakMap();

function canContainerScroll(el, delta) {
  if (el.scrollHeight <= el.clientHeight + 1) return false;
  return delta > 0
    ? el.scrollTop + el.clientHeight < el.scrollHeight - 1
    : el.scrollTop > 1;
}

function findScrollContainer(startEl, delta) {
  let el = startEl instanceof Element ? startEl : startEl?.parentElement || null;
  while (el && el !== document.body && el !== document.documentElement) {
    const overflowY = getComputedStyle(el).overflowY;
    if (
      (overflowY === 'auto' || overflowY === 'scroll' || overflowY === 'overlay') &&
      canContainerScroll(el, delta)
    ) {
      return el;
    }
    el = el.parentElement;
  }

  const root = document.scrollingElement || document.documentElement;
  if (root && canContainerScroll(root, delta)) {
    return root;
  }

  return null;
}

function onSmoothWheel(event) {
  if (!liveConfig.smoothScroll) return;
  if (
    event.defaultPrevented ||
    event.ctrlKey ||
    event.metaKey ||
    event.altKey ||
    event.shiftKey
  ) {
    return;
  }
  if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
  const targetEl = event.target instanceof Element ? event.target : null;
  if (targetEl && targetEl.closest('input, textarea, select')) return;

  let delta = event.deltaY;
  if (delta === 0) return;
  if (event.deltaMode === 1) {
    delta *= 36;
  } else if (event.deltaMode === 2) {
    delta *= window.innerHeight * 0.85;
  } else if (Math.abs(delta) < 28) {
    return;
  }

  const now = performance.now();
  const root = document.scrollingElement || document.documentElement;
  let container = null;

  // Reuse the container for the whole wheel burst (sliding window) so the
  // getComputedStyle ancestor walk runs once per gesture, not every 250ms.
  if (lastWheelContainer && lastWheelContainer.isConnected && now - lastWheelCheckTime < 250) {
    const canReuse =
      lastWheelContainer === root
        ? !targetEl?.closest(SECONDARY_SCROLLER_SELECTOR)
        : Boolean(targetEl && lastWheelContainer.contains(targetEl));
    if (canReuse && canContainerScroll(lastWheelContainer, delta)) {
      container = lastWheelContainer;
    }
  }

  if (!container) {
    container = findScrollContainer(event.target, delta);
    lastWheelContainer = container;
  }
  lastWheelCheckTime = now;

  if (!container) return;

  // Read geometry once; each read after a DOM change forces a synchronous
  // layout, and YT Music appends rows to large playlists while you scroll.
  const scrollHeight = container.scrollHeight;
  const clientHeight = container.clientHeight;
  const currentTop = container.scrollTop;
  const maxScroll = Math.max(0, scrollHeight - clientHeight);
  if (maxScroll <= 0) return;

  event.preventDefault();

  let state = smoothScrollStates.get(container);
  if (!state) {
    state = { pos: currentTop, target: currentTop, lastSet: currentTop, rafId: 0, lastFrame: 0 };
    smoothScrollStates.set(container, state);
  }

  // Start from the real position when idle, when something else moved the
  // scroller (scrollbar drag, keyboard, page script), or when reversing.
  const movedExternally = Math.abs(currentTop - state.lastSet) > 2;
  const reversing = (delta > 0) !== (state.target > state.pos);
  if (!state.rafId || movedExternally) {
    state.pos = currentTop;
    state.target = currentTop;
  } else if (reversing && Math.abs(state.target - state.pos) > 1) {
    state.target = state.pos;
  }

  state.target = Math.max(0, Math.min(maxScroll, state.target + delta));

  if (!state.rafId) {
    // Move on this very event, so the first notch responds without waiting a frame.
    state.lastFrame = now - 16;
    stepSmoothScroll(container, state, now);
  }
}

// Exponential ease-out toward the target: every notch starts moving at full
// speed (no ease-in restart like `behavior: 'smooth'`): ~90% of a notch in 80ms.
const SMOOTH_SCROLL_TAU_MS = 40;

function stepSmoothScroll(container, state, time) {
  if (!container.isConnected) {
    state.rafId = 0;
    return;
  }
  // Stop if the user grabbed the scrollbar or a key scrolled mid-animation.
  const actual = container.scrollTop;
  if (Math.abs(actual - state.lastSet) > 2) {
    state.pos = state.target = state.lastSet = actual;
    state.rafId = 0;
    return;
  }

  const dt = Math.min(64, Math.max(1, time - state.lastFrame));
  state.lastFrame = time;
  const remaining = state.target - state.pos;
  if (Math.abs(remaining) < 0.5) {
    state.pos = state.target;
  } else {
    state.pos += remaining * (1 - Math.exp(-dt / SMOOTH_SCROLL_TAU_MS));
  }

  container.scrollTo({ top: state.pos, behavior: 'instant' });
  state.lastSet = container.scrollTop;

  if (state.pos === state.target) {
    state.rafId = 0;
    return;
  }
  state.rafId = requestAnimationFrame((t) => stepSmoothScroll(container, state, t));
}

function enableSmoothScroll() {
  if (smoothScrollBound) return;
  window.addEventListener('wheel', onSmoothWheel, { passive: false });
  smoothScrollBound = true;
}

function disableSmoothScroll() {
  if (smoothScrollBound) {
    window.removeEventListener('wheel', onSmoothWheel, { passive: false });
    smoothScrollBound = false;
  }
  lastWheelContainer = null;
  lastWheelCheckTime = 0;
}

// =========================================================================
// Lite Glass While Scrolling: flags <html> while any scroller is moving so CSS
// can drop backdrop-filter blur, which must be recomputed every frame for
// bars that sit over scrolling content.
// =========================================================================

const SCROLLING_CLASS = 'ytm-is-scrolling';
const SCROLL_IDLE_MS = 160;
let scrollLiteBound = false;
let scrollIdleTimer = null;
let lastScrollTime = 0;

function onAnyScroll() {
  lastScrollTime = performance.now();
  if (scrollIdleTimer !== null) return;
  document.documentElement.classList.add(SCROLLING_CLASS);
  scrollIdleTimer = setTimeout(checkScrollIdle, SCROLL_IDLE_MS);
}

// One timer per gesture instead of clearTimeout/setTimeout on every scroll event.
function checkScrollIdle() {
  const idleFor = performance.now() - lastScrollTime;
  if (idleFor >= SCROLL_IDLE_MS - 10) {
    scrollIdleTimer = null;
    document.documentElement.classList.remove(SCROLLING_CLASS);
  } else {
    scrollIdleTimer = setTimeout(checkScrollIdle, SCROLL_IDLE_MS - idleFor);
  }
}

function enableScrollLite() {
  if (scrollLiteBound) return;
  // Capture catches element scrollers too (scroll events don't bubble);
  // passive keeps the compositor from waiting on this listener.
  document.addEventListener('scroll', onAnyScroll, { capture: true, passive: true });
  scrollLiteBound = true;
}

function disableScrollLite() {
  if (scrollLiteBound) {
    document.removeEventListener('scroll', onAnyScroll, { capture: true, passive: true });
    scrollLiteBound = false;
  }
  if (scrollIdleTimer !== null) {
    clearTimeout(scrollIdleTimer);
    scrollIdleTimer = null;
  }
  document.documentElement.classList.remove(SCROLLING_CLASS);
}
