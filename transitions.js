// Fades between pages.
// Shares its scope with the other page scripts (order: manifest.json); content.js
// loads last and switches everything on and off.

// -------------------------------------------------------------------------
// Page transitions: switching pages (Home, Explore, Library, a playlist…)
// fades the new page in over 240ms with a small upward glide, instead of
// an instant jump. YT Music changes the address ~80ms before it draws the
// new page, so the fade starts at the first change inside the page area
// after that: the old page stays until the new one is there (no blank
// flash). Opacity and transform only, so it runs on the compositor. The
// player page (/watch) is left alone: it has its own slide-up.
// -------------------------------------------------------------------------

// Fade the page out and back in. Clicking a link to another page fades the
// page's elements out right away (then holds), so the blurred cover
// backdrop behind them shows through; YT Music only changes the address
// ~0.4s later, once the new page's data is in. When the new page is drawn
// its elements fade in with a 16px glide. A click that turns out not to
// open a page fades back. Only #content fades: the top bar, sidebar and
// player stay.
const PAGE_FADE_OUT_MS = 450;
// Explore's tiles open their page in ~0.2s, before a 450ms fade-out could
// finish, so they get a quicker one.
const PAGE_FADE_OUT_QUICK_MS = 150;
const PAGE_FADE_MS = 300;
const PAGE_GLIDE_PX = 16;
// Give up waiting for the address to change after this long.
const PAGE_WAIT_MS = 3000;
let pageFadeFrom = location.pathname + location.search;
let pageFadeObserver = null;
let pageFadeTimer = 0;
let pageFadeOut = null;
let pageFadeOutAt = 0;
let pageFadeOutMs = PAGE_FADE_OUT_MS;
let pageWatchUntil = 0;

// Flying cover: opening an album or playlist from its cover keeps that cover on
// the page while the rest fades. It lifts a little, waits for the new page, then
// glides and grows into the page's big cover. A copy does the flying: it lies
// over #content, under the top bar, sidebar and player. Whenever the new page
// doesn't show the same picture, the copy just fades and it's the plain fade.
const FLIGHT_MS = 480;
const FLIGHT_LIFT = 1.04;
// How long the new page may take to show its cover once it is fading in.
const FLIGHT_TARGET_WAIT_MS = 250;
const FLIGHT_ITEMS = 'ytmusic-two-row-item-renderer, ytmusic-responsive-list-item-renderer, ytmusic-card-shelf-renderer';
let coverFlight = null;

function pageContent() {
  return document.querySelector('ytmusic-app-layout > #content');
}

function startPageBlur(duration = PAGE_FADE_OUT_MS) {
  if (pageFadeOut) return;
  const content = pageContent();
  if (!content) return;
  pageFadeOutAt = performance.now();
  pageFadeOutMs = duration;
  pageFadeOut = content.animate([{ opacity: 1 }, { opacity: 0 }], {
    duration,
    easing: 'ease-out',
    fill: 'forwards'
  });
}

function endPageFadeWait() {
  pageFadeObserver?.disconnect();
  pageFadeObserver = null;
  clearTimeout(pageFadeTimer);
}


// The picture a cover shows, whatever size it was asked in: ...=w226-h226,
// ...=s576, ...jpg?sqp=, and liked songs' own liked-songs-576.png.
function coverKey(img) {
  const src = pictureUrl(img);
  if (!/^https?:/.test(src)) return '';
  return src.replace(/[=?][^/]*$/, '').replace(/^(https:\/\/www\.gstatic\.com\/.*)[-@]\d+\.\w+$/, '$1');
}

function endCoverFlight(ms = 0) {
  const flight = coverFlight;
  if (!flight) return;
  coverFlight = null;
  removeEventListener('wheel', flight.stop, true);
  flight.hold?.cancel(); // the page's own cover shows again
  if (!ms) flight.el.remove();
  else flight.el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: ms, fill: 'forwards' }).finished.then(() => flight.el.remove(), () => {});
}

// Takes a copy of the clicked item's cover, or does nothing if it can't fly.
function liftCover(target) {
  endCoverFlight();
  const link = target.closest('a[href]');
  const item = link?.closest(FLIGHT_ITEMS);
  // Only links that open an album or playlist, not the artist's name below it.
  if (!item || reducedMotion?.matches || !/\/playlist$|\/browse\/(MPRE|VL)/.test(new URL(link.href).pathname)) return;
  const img = [...item.querySelectorAll('img')].find((el) => el.offsetWidth > 30);
  const key = coverKey(img);
  if (!key || !img.complete) return;
  const box = img.getBoundingClientRect();
  if (box.bottom < 0 || box.top > innerHeight) return;
  // Half scrolled out of its row: the copy would suddenly show all of it. Where
  // the row runs to the edge of the window, the window still cuts it off.
  const row = img.closest('#items')?.getBoundingClientRect();
  if (row && (box.left < row.left - 6 || (box.right > row.right + 6 && row.right < innerWidth - 20))) return;

  const el = document.createElement('div');
  el.id = 'ytm-cover-flight';
  el.setAttribute('aria-hidden', 'true');
  const radius = parseFloat(getComputedStyle(img).borderTopLeftRadius) || 0;
  Object.assign(el.style, {
    position: 'fixed',
    zIndex: 3,
    left: `${box.left}px`,
    top: `${box.top}px`,
    width: `${box.width}px`,
    height: `${box.height}px`,
    borderRadius: `${radius}px`,
    overflow: 'hidden',
    pointerEvents: 'none',
    transformOrigin: '0 0',
    willChange: 'transform',
    boxShadow: '0 14px 36px rgba(0, 0, 0, 0.4)'
  });
  // The size the new page uses, over the small one that is already there: sharp
  // when it has grown, and in the cache by the time the page asks for it.
  for (const src of [img.currentSrc, upgradeArtUrl(img.currentSrc)]) {
    const copy = new Image();
    copy.src = src;
    copy.alt = '';
    copy.style.cssText = 'position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover;';
    el.append(copy);
  }
  pageContent()?.after(el);
  const grown = ((FLIGHT_LIFT - 1) / 2) * -100;
  // Covers the play button of the hovered item gently instead of at once.
  el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 120 });
  const lift = el.animate([{ transform: 'none' }, { transform: `translate(${grown}%, ${grown}%) scale(${FLIGHT_LIFT})` }], {
    duration: 320,
    easing: 'cubic-bezier(0.2, 0, 0, 1)',
    fill: 'forwards'
  });
  // Scrolling moves the page away under the copy.
  const stop = () => endCoverFlight(120);
  const flight = { el, key, lift, radius, ratio: box.width / box.height, from: pageFadeFrom, hold: null, landing: false, stop };
  coverFlight = flight;
  // A quick page is there before the old one has faded out: its cover must not
  // show through while the copy is still on its way.
  const watch = () => {
    if (coverFlight !== flight || flight.hold) return;
    const cover = location.pathname + location.search !== flight.from && flightTarget();
    if (cover) holdCover(flight, cover);
    else requestAnimationFrame(watch);
  };
  requestAnimationFrame(watch);
}

// Keeps the page's own cover hidden until the copy has landed on it.
function holdCover(flight, img) {
  if (flight.hold?.effect.target === img) return;
  flight.hold?.cancel();
  flight.hold = img.animate([{ opacity: 0 }, { opacity: 0 }], { duration: 1e6 });
}

// The new page's own big cover, once it shows the same picture.
function flightTarget() {
  for (const img of document.querySelectorAll('ytmusic-responsive-header-renderer img')) {
    if (img.offsetWidth > 80 && coverKey(img) === coverFlight.key) return img;
  }
  return null;
}

// The new page is fading in: fly to its cover, or let go.
function landCover() {
  const flight = coverFlight;
  if (!flight || flight.landing) return;
  if (location.pathname + location.search === flight.from) {
    endCoverFlight(150); // the click didn't open a page after all
    return;
  }
  flight.landing = true;
  const until = performance.now() + FLIGHT_TARGET_WAIT_MS;
  const look = () => {
    if (coverFlight !== flight) return;
    const img = flightTarget();
    if (img) flyTo(img, flight);
    else if (performance.now() < until) requestAnimationFrame(look);
    else endCoverFlight(200);
  };
  look();
}

// Where the image will be once the page's glide has ended.
function restingBox(img) {
  const box = img.getBoundingClientRect();
  const page = pageContent()?.firstElementChild;
  const glide = page?.contains(img) ? new DOMMatrix(getComputedStyle(page).transform).m42 : 0;
  return new DOMRect(box.x, box.y - glide, box.width, box.height);
}

function flyTo(img, flight) {
  const { el } = flight;
  const to = restingBox(img);
  if (Math.abs(to.width / to.height - flight.ratio) > 0.03 || to.bottom < 0 || to.top > innerHeight) {
    endCoverFlight(200);
    return;
  }
  // Laid out at its final size and scaled down to where it is now, so it is
  // sharp at the end and only moves on the compositor.
  const now = el.getBoundingClientRect();
  const scale = now.width / to.width;
  const endRadius = parseFloat(getComputedStyle(img).borderTopLeftRadius) || flight.radius;
  flight.lift.cancel();
  Object.assign(el.style, { left: `${to.x}px`, top: `${to.y}px`, width: `${to.width}px`, height: `${to.height}px`, borderRadius: `${endRadius}px` });
  holdCover(flight, img);
  addEventListener('wheel', flight.stop, { capture: true, passive: true });
  const move = el.animate(
    [
      { transform: `translate(${now.x - to.x}px, ${now.y - to.y}px) scale(${scale})`, borderRadius: `${flight.radius / scale}px` },
      { transform: 'none', borderRadius: `${endRadius}px`, boxShadow: '0 0 0 rgba(0, 0, 0, 0)' }
    ],
    { duration: FLIGHT_MS, easing: 'cubic-bezier(0.3, 0, 0, 1)', fill: 'forwards' }
  );
  move.finished.then(async () => {
    if (!img.complete) await Promise.race([img.decode().catch(() => {}), new Promise((resolve) => setTimeout(resolve, 1500))]);
    if (coverFlight !== flight) return;
    // Something above it loaded late and pushed the page's cover along: blend.
    const box = restingBox(img);
    endCoverFlight(Math.hypot(box.x - to.x, box.y - to.y) > 1.5 || Math.abs(box.width - to.width) > 1.5 ? 160 : 0);
  }, () => {});
}

// Fades the page back in from wherever the fade-out got to.
function pageFadeIn() {
  endPageFadeWait();
  landCover(); // before the glide starts, to measure the page at rest
  const content = pageContent();
  if (!content || !pageFadeOut) return;
  const from = Number(getComputedStyle(content).opacity) || 0;
  pageFadeOut.cancel();
  pageFadeOut = null;
  content.animate([{ opacity: from }, { opacity: 1 }], {
    duration: PAGE_FADE_MS,
    easing: 'cubic-bezier(0.4, 0, 0.2, 1)'
  });
  // The glide moves the page inside #content, so fixed-position parts stay put.
  const page = content.firstElementChild && !content.firstElementChild.hidden ? content.firstElementChild : null;
  if (page && !reducedMotion?.matches) {
    page.animate([{ transform: `translateY(${PAGE_GLIDE_PX}px)` }, { transform: 'none' }], {
      duration: PAGE_FADE_MS,
      easing: 'cubic-bezier(0.2, 0, 0, 1)'
    });
  }
}

// The address changed: wait for the new page's first drawing, let the
// blur-out finish, then unblur.
function awaitNewPage() {
  const content = pageContent();
  if (!content) return;
  startPageBlur(); // back / forward: no click came first (fades out)
  endPageFadeWait();
  pageFadeObserver = new MutationObserver(() => {
    endPageFadeWait();
    // Let the fade-out finish first if the page came in very quickly.
    const left = pageFadeOutMs - (performance.now() - pageFadeOutAt);
    pageFadeTimer = setTimeout(pageFadeIn, Math.max(16, left));
  });
  pageFadeObserver.observe(content, { childList: true, subtree: true });
  // Nothing redrawn (e.g. a cached page): unblur anyway.
  pageFadeTimer = setTimeout(pageFadeIn, 1200);
}

function checkPageChange() {
  const to = location.pathname + location.search;
  const from = pageFadeFrom;
  if (to === from) return false;
  pageFadeFrom = to;
  if (liveConfig.pageFade && !from.startsWith('/watch') && !to.startsWith('/watch')) awaitNewPage();
  else pageFadeIn(); // e.g. the click started a song: no page to wait for
  return true;
}

// The address is checked each frame until it changes or PAGE_WAIT_MS pass.
// (The Navigation API's events don't reach this content script's isolated
// world reliably.)
function watchForPageChange() {
  const running = pageWatchUntil !== 0;
  pageWatchUntil = performance.now() + PAGE_WAIT_MS;
  if (running) return;
  const tick = () => {
    if (checkPageChange()) {
      pageWatchUntil = 0;
      return;
    }
    if (performance.now() > pageWatchUntil) {
      pageWatchUntil = 0;
      pageFadeIn(); // the click didn't open a page after all
      return;
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

// A click on a link to another page (sidebar entries, cards, artist and
// album names), not on play buttons, menus or anything that opens a song.
// Sidebar entries' own play buttons are buttons, so they don't count.
function isPageLinkClick(event) {
  if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return false;
  const target = event.target;
  if (!(target instanceof Element)) return false;
  // Explore's tiles (New releases, Charts, Moods and genres, and the genre
  // tiles) are buttons inside a navigation-button renderer, without an href.
  if (target.closest('ytmusic-navigation-button-renderer')) return 'quick';
  if (target.closest('button, ytmusic-play-button-renderer, ytmusic-menu-renderer, yt-button-shape, tp-yt-paper-icon-button, [role="button"]:not(tp-yt-paper-item)')) {
    return false;
  }
  // Sidebar entries are role="link" items without an href; the current
  // page's entry is marked active.
  const guideEntry = target.closest('ytmusic-guide-entry-renderer');
  if (guideEntry) return !guideEntry.hasAttribute('active');
  const link = target.closest('a[href]');
  if (!link || link.target === '_blank') return false;
  let url;
  try {
    url = new URL(link.href, location.href);
  } catch {
    return false;
  }
  if (url.origin !== location.origin || url.pathname.startsWith('/watch')) return false;
  return url.pathname + url.search !== location.pathname + location.search;
}

document.addEventListener(
  'click',
  (event) => {
    // The address can have changed without a click (Enter in the search bar).
    // Left as it was, the next click anywhere looked like a page change.
    if (!pageWatchUntil) pageFadeFrom = location.pathname + location.search;
    const link = liveConfig.pageFade && !location.pathname.startsWith('/watch') && isPageLinkClick(event);
    if (link) {
      startPageBlur(link === 'quick' ? PAGE_FADE_OUT_QUICK_MS : PAGE_FADE_OUT_MS);
      liftCover(event.target);
    }
    watchForPageChange();
  },
  true
);
window.addEventListener('popstate', watchForPageChange);
