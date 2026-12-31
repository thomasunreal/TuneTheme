// Panel script: runs as the toolbar popup and, with ?embedded=1, inside the
// in-page panel on YouTube Music.

const EMBEDDED = new URLSearchParams(location.search).has('embedded');
if (EMBEDDED) document.documentElement.classList.add('embedded');

let currentState = {
  theme: YTM_DEFAULT_STATE.theme,
  uiMode: YTM_DEFAULT_STATE.uiMode,
  background: 'theme',
  pageButton: true,
  density: 'comfortable',
  customTheme: null,
  addons: { ...YTM_DEFAULT_STATE.addons },
  favorites: [],
  customCss: ''
};

const uiState = {
  tab: 'themes',
  filter: 'all',
  search: ''
};

// Show the installed version so it's obvious whether a reload picked up changes.
{
  const versionEl = document.getElementById('app-version');
  const { version, version_name: name } = chrome.runtime?.getManifest?.() || {};
  if (versionEl && version) versionEl.textContent = `v${name || version}`;
}

const categoryMap = new Map(YTM_CATEGORIES.map((cat) => [cat.id, cat]));
const subcategoryMap = new Map();
for (const cat of YTM_CATEGORIES) {
  for (const sub of cat.subcategories) subcategoryMap.set(sub.id, sub);
}

const builtInEntries = Object.entries(YTM_THEMES).filter(([key]) => key !== 'off');

// The saved themes, oldest first.
function savedKeys() {
  return Object.keys(currentState)
    .filter((key) => ytmSavedTheme(currentState, key))
    .sort((a, b) => currentState[a].at - currentState[b].at);
}

function themeEntries() {
  return [...builtInEntries, ...savedKeys().map((key) => [key, displayTheme(key)])];
}

const $ = (id) => document.getElementById(id);

// (i) button whose explanation shows in a shared tooltip on hover or focus.
function infoBtn(text, name) {
  const btn = el('button', 'info-btn');
  btn.type = 'button';
  btn.dataset.tip = text;
  btn.setAttribute('aria-label', `About ${name}`);
  return btn;
}

function showTip(btn) {
  const tip = document.getElementById('tip');
  if (!tip || !btn.dataset.tip) return;
  tip.textContent = btn.dataset.tip;
  tip.hidden = false;
  const r = btn.getBoundingClientRect();
  const w = tip.offsetWidth;
  const h = tip.offsetHeight;
  const left = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2));
  const below = r.bottom + 8 + h <= innerHeight - 8;
  tip.style.left = `${left}px`;
  tip.style.top = `${below ? r.bottom + 8 : r.top - 8 - h}px`;
  btn.setAttribute('aria-describedby', 'tip');
}

function hideTip() {
  const tip = document.getElementById('tip');
  if (tip) tip.hidden = true;
  document.querySelector('[aria-describedby="tip"]')?.removeAttribute('aria-describedby');
}

document.addEventListener('mouseover', (event) => {
  const btn = event.target.closest?.('.info-btn');
  if (btn) showTip(btn);
});
document.addEventListener('mouseout', (event) => {
  if (event.target.closest?.('.info-btn') && !event.relatedTarget?.closest?.('.info-btn')) hideTip();
});
document.addEventListener('focusin', (event) => {
  if (event.target.matches?.('.info-btn')) showTip(event.target);
});
document.addEventListener('focusout', hideTip);
document.addEventListener('scroll', hideTip, true);
document.addEventListener('click', (event) => {
  const btn = event.target.closest?.('.info-btn');
  if (!btn) return;
  event.preventDefault();
  event.stopPropagation();
  showTip(btn);
}, true);

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

const SVG_NS = 'http://www.w3.org/2000/svg';
function checkIcon() {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  const line = document.createElementNS(SVG_NS, 'polyline');
  line.setAttribute('points', '5 12.5 10 17 19 7');
  svg.appendChild(line);
  return svg;
}

// Chrome refuses a save when an item is too big (custom CSS) or there were too
// many in a minute. The panel then says so and goes back to what is stored,
// instead of showing a choice that isn't there. Resolves to true if it worked.
let saveErrorTimer = null;
function save(patch) {
  Object.assign(currentState, patch);
  return chrome.storage.sync.set(patch).then(
    () => true,
    (error) => {
      const reason = String(error?.message || error);
      const box = $('save-error');
      box.textContent = /PER_ITEM/i.test(reason)
        ? 'Not saved: that is more than Chrome can store. Make it shorter.'
        : /QUOTA_BYTES/i.test(reason)
          ? 'Not saved: the storage Chrome gives an extension is full. Delete a saved theme first.'
          : /WRITE_OPERATIONS|MAX_WRITE/i.test(reason)
            ? 'Not saved: too many changes in a short time. Try again in a minute.'
            : `Not saved: ${reason}`;
      box.hidden = false;
      clearTimeout(saveErrorTimer);
      saveErrorTimer = setTimeout(() => (box.hidden = true), 8000);
      if (!('customCss' in patch)) loadState();
      return false;
    }
  );
}

// Lists are rebuilt after a change, which threw the keyboard back to the top.
// Rebuild through this and the same control has the focus again afterwards.
function keepFocus(host, rebuild) {
  const key = host.contains(document.activeElement) ? document.activeElement.dataset.focusKey : null;
  rebuild();
  if (key) host.querySelector(`[data-focus-key="${CSS.escape(key)}"]`)?.focus({ preventScroll: true });
}

// Theme as shown in the panel; the Custom theme's colors and the saved themes
// come from storage.
function displayTheme(key) {
  const saved = ytmSavedTheme(currentState, key);
  if (saved) {
    return {
      ...ytmResolveTheme({ ...currentState, theme: key }).theme,
      name: saved.name,
      category: 'yours',
      subcategory: 'yours-all',
      lookalikeOf: undefined,
      tags: ['saved', 'my', 'own']
    };
  }
  if (key === 'custom') return ytmResolveTheme({ theme: 'custom', customTheme: currentState.customTheme }).theme;
  return YTM_THEMES[key];
}

function isFavorite(key) {
  return currentState.favorites.includes(key);
}

function isAddonActive(key) {
  return ytmAddonOn(currentState, key) && !ytmAddonPausedReason(key, currentState);
}

// ---------------------------------------------------------------- Filters

function isListed([key, theme]) {
  return !theme.lookalikeOf || currentState.theme === key || isFavorite(key);
}

function getFilters() {
  const listed = themeEntries().filter(isListed);
  const favCount = currentState.favorites.length;
  const lightCount = listed.filter(([key]) => displayTheme(key).isLight).length;
  return [
    { id: 'all', label: 'All', count: listed.length },
    { id: 'favorites', label: '★ Favorites', count: favCount },
    { id: 'dark', label: 'Dark', count: listed.length - lightCount },
    { id: 'light', label: 'Light', count: lightCount },
    ...YTM_CATEGORIES.map((cat) => ({
      id: `cat:${cat.id}`,
      label: cat.name,
      count: listed.filter(([, t]) => t.category === cat.id).length
    }))
  ];
}

function passesFilter(key, theme) {
  const filter = uiState.filter;
  if (filter === 'favorites') return isFavorite(key);
  if (filter === 'dark') return !displayTheme(key).isLight;
  if (filter === 'light') return Boolean(displayTheme(key).isLight);
  if (filter.startsWith('cat:')) return theme.category === filter.slice(4);
  return true;
}

function matchesSearch(key, theme, query) {
  if (!query) return true;
  const haystack = [
    key.startsWith(YTM_SAVED_PREFIX) ? '' : key,
    theme.name,
    categoryMap.get(theme.category)?.name || '',
    subcategoryMap.get(theme.subcategory)?.name || '',
    theme.isLight ? 'light' : 'dark',
    ...(theme.tags || [])
  ]
    .join(' ')
    .toLowerCase();
  return query.split(/\s+/).every((token) => haystack.includes(token));
}

function getFilteredEntries() {
  const query = uiState.search.trim().toLowerCase();
  return themeEntries().filter(
    ([key, theme]) => (query || isListed([key, theme])) && passesFilter(key, theme) && matchesSearch(key, theme, query)
  );
}

function renderFilterBar() {
  keepFocus($('filter-bar'), buildFilterBar);
}

function buildFilterBar() {
  const bar = $('filter-bar');
  bar.textContent = '';
  for (const filter of getFilters()) {
    if (filter.id === 'favorites' && filter.count === 0 && uiState.filter !== 'favorites') continue;
    const active = uiState.filter === filter.id;
    const chip = el('button', `chip${active ? ' active' : ''}`);
    chip.type = 'button';
    chip.dataset.focusKey = filter.id;
    chip.setAttribute('role', 'tab');
    chip.setAttribute('aria-selected', String(active));
    chip.append(el('span', '', filter.label), el('span', 'chip-count', String(filter.count)));
    chip.addEventListener('click', () => {
      uiState.filter = filter.id;
      renderFilterBar();
      renderThemes();
      $('themes-container').scrollTop = 0;
    });
    bar.appendChild(chip);
  }
  bar.querySelector('.chip.active')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
}

// ---------------------------------------------------------------- Theme tiles

// A theme's accent for marks on the dark panel (switches, rings, buttons). A
// near-black one, made for a light page, couldn't be seen here.
function panelAccent(accent) {
  const panel = [17, 17, 20];
  let color = ytmColor.parse(accent);
  if (!color || ytmColor.contrast(color, panel) >= 3) return accent;
  const [h, s] = ytmColor.toHsl(color);
  if (s < 0.15) return '#a1a1aa';
  for (let l = ytmColor.toHsl(color)[2]; l < 1 && ytmColor.contrast(color, panel) < 4.5; l += 0.03) color = ytmColor.fromHsl(h, s, l);
  return ytmColor.hex(color);
}

function createTile(key, rawTheme) {
  const theme = displayTheme(key) || rawTheme;
  const tile = el('div', `tile${currentState.theme === key ? ' active' : ''}`);
  tile.dataset.themeKey = key;
  tile.style.setProperty('--tile-accent', theme.accent || '#38bdf8');
  tile.style.setProperty('--tile-mark', panelAccent(theme.accent || '#38bdf8'));
  tile.style.setProperty('--tile-ink', theme.isLight ? '#0f172a' : '#ffffff');

  const select = el('button', 'tile-select');
  select.type = 'button';
  select.dataset.focusKey = `theme:${key}`;
  select.title = theme.name;
  select.setAttribute('aria-pressed', String(currentState.theme === key));

  const preview = el('span', 'tile-preview');
  preview.style.background = theme.swatch;
  preview.appendChild(el('span', 'tile-bar'));
  const check = el('span', 'tile-check');
  check.appendChild(checkIcon());
  preview.appendChild(check);

  if (theme.live) {
    const live = el('span', 'tile-live', 'Live');
    live.title = 'Follows the playing song';
    preview.appendChild(live);
  }

  select.append(preview, el('span', 'tile-name', theme.name));
  select.addEventListener('click', () => selectTheme(key));

  const fav = isFavorite(key);
  const favBtn = el('button', `fav-btn${fav ? ' is-fav' : ''}`, fav ? '★' : '☆');
  favBtn.type = 'button';
  favBtn.dataset.focusKey = `fav:${key}`;
  favBtn.title = fav ? 'Remove from favorites' : 'Add to favorites';
  favBtn.setAttribute('aria-label', `${fav ? 'Unfavorite' : 'Favorite'} ${theme.name}`);
  favBtn.setAttribute('aria-pressed', String(fav));
  favBtn.addEventListener('click', () => toggleFavorite(key));

  tile.append(select, favBtn);
  return tile;
}

function renderGroup(container, title, entries) {
  const group = el('section', 'group');
  const head = el('div', 'group-head');
  head.append(el('span', '', title), el('span', 'group-count', String(entries.length)));
  const grid = el('div', 'grid');
  for (const [key, theme] of entries) grid.appendChild(createTile(key, theme));
  group.append(head, grid);
  container.appendChild(group);
  return group;
}

function renderEmptyState(container) {
  const empty = el('div', 'empty');
  const favEmpty = uiState.filter === 'favorites' && !uiState.search.trim();
  empty.append(
    el('div', 'empty-title', favEmpty ? 'No favorites yet' : 'No matching themes'),
    el(
      'div',
      'empty-sub',
      favEmpty ? 'Hover a theme and click ☆ to pin it here.' : 'Try "neon", "catppuccin", "light" or "crt".'
    )
  );
  const btn = el('button', 'btn', favEmpty ? 'Browse all themes' : 'Clear filters');
  btn.type = 'button';
  btn.addEventListener('click', () => {
    uiState.filter = 'all';
    setSearch('');
    renderFilterBar();
  });
  empty.appendChild(btn);
  container.appendChild(empty);
}

function renderThemes() {
  keepFocus($('themes-container'), buildThemes);
}

function buildThemes() {
  const container = $('themes-container');
  container.textContent = '';
  const filtered = getFilteredEntries();
  if (!filtered.length) {
    renderEmptyState(container);
    return;
  }

  // Inside one category, group by its subcategories; otherwise by category.
  const filter = uiState.filter;
  if (filter.startsWith('cat:')) {
    const cat = categoryMap.get(filter.slice(4));
    for (const sub of cat?.subcategories || []) {
      const entries = filtered.filter(([, t]) => t.subcategory === sub.id);
      if (!entries.length) continue;
      const group = renderGroup(container, sub.name, entries);
      if (cat.id === 'yours') renderBuilder(group);
    }
    return;
  }
  for (const cat of YTM_CATEGORIES) {
    const entries = filtered.filter(([, t]) => t.category === cat.id);
    if (!entries.length) continue;
    const group = renderGroup(container, cat.name, entries);
    if (cat.id === 'yours') renderBuilder(group);
  }
}

function selectTheme(key) {
  const patch = { theme: key };
  // First time on Custom: start from the current theme's accent.
  if (key === 'custom' && !currentState.customTheme) {
    const from = displayTheme(currentState.theme);
    patch.customTheme = ytmNormalizeCustomTheme({
      ...YTM_CUSTOM_THEME_DEFAULT,
      accent: currentState.theme !== 'off' && from?.accent ? from.accent : YTM_CUSTOM_THEME_DEFAULT.accent
    });
  }
  save(patch);
  if (patch.customTheme) refreshTile('custom');
  updateHeader();
  updateBackgroundUi();
  renderExtras();
  markActiveTile(key);
  renderFilterBar(); // the counts change with a lookalike
  syncBuilder();
}

function markActiveTile(key) {
  for (const tile of document.querySelectorAll('.tile')) {
    const active = tile.dataset.themeKey === key;
    tile.classList.toggle('active', active);
    tile.querySelector('.tile-select')?.setAttribute('aria-pressed', String(active));
  }
}

// ---------------------------------------------------------------- Theme builder

const BUILDER_FIELDS = [
  { key: 'bg', label: 'Background' },
  { key: 'surface', label: 'Panels' },
  { key: 'accent', label: 'Accent' }
];

// Common fonts; the ones this computer has are offered. The name of
// any other installed font can be typed in, so nothing has to be downloaded.
const FONTS = [
  'Arial Black', 'Avenir Next', 'Bahnschrift', 'Century Gothic', 'Comic Sans MS', 'Consolas', 'Cooper Black',
  'Courier New', 'Didot', 'Franklin Gothic Medium', 'Futura', 'Georgia', 'Impact', 'Menlo', 'Palatino Linotype',
  'Segoe Script', 'Trebuchet MS', 'Verdana'
];
const OTHER_FONT = '*'; // never in a name

const FONT_FIELDS = [
  { key: 'font', id: 'title-font', label: 'Title font', tip: 'Section titles, and the title of a playlist, album or artist page', used: 'the titles keep their normal font' },
  { key: 'textFont', id: 'text-font', label: 'Text font', tip: 'Song names, artists, the sidebar, buttons and all other text', used: 'the text keeps its normal font' }
];

const fontWidths = document.createElement('canvas').getContext('2d');
// A font that is missing gives the width of the one after it, whichever that is.
function hasFont(name) {
  const width = (font) => {
    fontWidths.font = `72px ${font}`;
    return fontWidths.measureText('mmmwwwiiilllWQ@&').width;
  };
  return ['monospace', 'serif'].some((other) => width(`"${name}", ${other}`) !== width(other));
}

// One card under My Themes. For Custom it holds the three colors; for a saved
// theme also its name, its CSS and a way to delete it. It is made once and moved
// along when the list is rebuilt, so text that isn't applied yet stays there.
let builder = null;

function renderBuilder(group) {
  builder ||= createBuilder();
  group.appendChild(builder.card);
  syncBuilder();
}

function button(text, className, onClick) {
  const btn = el('button', className, text);
  btn.type = 'button';
  if (onClick) btn.addEventListener('click', onClick);
  return btn;
}

function createFontPicker(field) {
  const row = el('div', 'font-field');
  const label = el('label', 'font-label', field.label);
  label.htmlFor = field.id;
  label.title = field.tip;

  const select = document.createElement('select');
  select.id = select.dataset.focusKey = field.id;
  select.title = field.tip;
  const option = (value, text) => {
    const item = new Option(text, value);
    if (value && value !== OTHER_FONT) item.style.fontFamily = `"${value}"`;
    select.add(item);
  };
  option('', 'Normal');
  FONTS.filter(hasFont).forEach((font) => option(font, font));
  option(OTHER_FONT, 'Another font…');

  const other = nameInput('Name of a font on this computer');
  other.id = `${field.id}-name`;
  other.maxLength = 40;
  other.placeholder = 'Name of a font on this computer';
  const note = el('p', 'css-warning');
  note.setAttribute('aria-live', 'polite');

  select.addEventListener('change', () => {
    if (select.value !== OTHER_FONT) return setFont(field.key, select.value);
    other.hidden = false;
    other.value = '';
    other.focus();
  });
  other.addEventListener('change', () => setFont(field.key, other.value));
  other.addEventListener('blur', syncBuilder); // nothing typed: back to the font in use
  other.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') other.value = other.defaultValue;
    if (event.key === 'Enter' || event.key === 'Escape') other.blur();
    event.stopPropagation(); // Escape would close the panel
  });

  row.append(label, select, other, note);
  return { field, row, select, other, note };
}

function syncFontPicker({ field, select, other, note }, font = '') {
  if (document.activeElement === other) return;
  const listed = [...select.options].some((item) => item.value === font);
  select.value = listed ? font : OTHER_FONT;
  select.style.fontFamily = font && listed ? `"${font}"` : '';
  other.hidden = listed;
  other.value = other.defaultValue = listed ? '' : font;
  note.textContent = font && !hasFont(font) ? `“${font}” is not on this computer, so ${field.used}.` : '';
}

function setFont(key, name) {
  setColors({ ...builderColors(), [key]: name }, true);
}

function createBuilder() {
  const card = el('div', 'builder');
  card.id = 'theme-builder';

  const title = el('span', 'builder-title', 'Custom theme');
  const name = nameInput('Name of this theme');
  name.id = 'saved-name';
  name.dataset.focusKey = 'saved-name';
  name.addEventListener('change', () => renameTheme(card.dataset.key, name.value));
  name.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') name.value = currentState[card.dataset.key].name;
    if (event.key === 'Enter' || event.key === 'Escape') name.blur();
    event.stopPropagation(); // Escape would close the panel
  });
  const hint = el('span', 'builder-hint');
  const head = el('div', 'builder-head');
  head.append(title, name, hint);

  const colors = el('div');
  const fields = el('div', 'builder-fields');
  for (const field of BUILDER_FIELDS) {
    const label = el('label', 'color-field');
    const input = document.createElement('input');
    input.type = 'color';
    input.dataset.field = field.key;
    input.addEventListener('input', () => updateColor(field.key, input.value));
    input.addEventListener('change', () => updateColor(field.key, input.value, true));
    const copy = el('span', 'color-copy');
    copy.append(el('span', 'color-label', field.label), el('span', 'color-hex'));
    label.append(input, copy);
    fields.appendChild(label);
  }

  const actions = el('div', 'builder-actions');
  const shuffle = button('Shuffle', 'btn', shuffleColors);
  shuffle.title = 'Random matching colors';

  const code = document.createElement('input');
  code.id = 'theme-code';
  code.className = 'code-input';
  code.spellcheck = false;
  code.setAttribute('aria-label', 'Theme code');
  code.title = 'Share this code, or paste one and press Enter';
  code.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') applyThemeCode(code.value);
  });
  // What is pasted replaces the code that is there, wherever the cursor is.
  code.addEventListener('paste', (event) => {
    event.preventDefault();
    code.value = event.clipboardData.getData('text').trim();
    applyThemeCode(code.value);
  });
  // The first click selects the whole code; a second one places the cursor.
  code.addEventListener('pointerdown', () => {
    if (document.activeElement === code) return;
    code.addEventListener('click', () => {
      if (code.selectionStart === code.selectionEnd) code.select();
    }, { once: true });
  });
  // Left with something that isn't a code: show this theme's own again.
  code.addEventListener('blur', () => setTimeout(syncBuilder, 0));

  const copyBtn = button('Copy', 'btn', async () => {
    try {
      await navigator.clipboard.writeText(code.value);
      copyBtn.textContent = 'Copied';
    } catch {
      code.select();
      copyBtn.textContent = 'Press Ctrl+C';
    }
    setTimeout(() => (copyBtn.textContent = 'Copy'), 1400);
  });
  actions.append(shuffle, code, copyBtn);
  const fonts = FONT_FIELDS.map(createFontPicker);
  colors.append(fields, ...fonts.map((font) => font.row), actions);

  // Custom only: keep these colors under a name.
  const saveHost = el('div');
  const saveBtn = button('Save as theme', 'btn builder-save', () =>
    openSaveForm(saveHost, saveBtn, {
      note: currentState.customCss.trim() ? 'Your Custom CSS moves into this theme, so your other themes don’t get it anymore.' : '',
      css: () => currentState.customCss
    })
  );
  saveBtn.id = 'btn-colors-as-theme';

  // Saved themes only: their CSS, and deleting them.
  const css = el('details', 'custom-css builder-css');
  const badge = el('span', 'on-badge', 'On');
  const summary = el('summary');
  summary.append(el('span', 'card-title', 'CSS of this theme'), badge);
  const cssInput = document.createElement('textarea');
  cssInput.id = 'saved-css';
  cssInput.maxLength = YTM_CUSTOM_CSS_MAX;
  cssInput.spellcheck = false;
  cssInput.placeholder = '/* Only used with this theme */';
  cssInput.dataset.focusKey = 'saved-css';
  cssInput.setAttribute('aria-label', 'CSS of this theme');
  cssInput.addEventListener('keydown', (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
      event.preventDefault();
      applySavedCss();
    }
  });
  const status = el('span', 'css-status');
  status.setAttribute('aria-live', 'polite');
  const apply = button('Apply', 'btn primary', applySavedCss);
  apply.id = 'btn-saved-css';
  apply.title = 'Ctrl+Enter';
  const cssActions = el('div', 'css-actions');
  cssActions.append(status, apply);
  css.append(summary, cssInput, el('p', 'css-warning', document.querySelector('#custom-css-box .css-warning').textContent), cssActions);

  const remove = button('Delete theme', 'btn subtle builder-delete');
  remove.id = 'btn-delete-theme';
  const askToDelete = askTwice(remove, 'Click again to delete it for good', () => deleteTheme(card.dataset.key));

  card.append(head, colors, saveBtn, saveHost, css, remove);
  return { card, title, name, hint, colors, fonts, code, saveBtn, saveHost, css, badge, cssInput, status, remove, askToDelete };
}

// For what can't be undone: the button asks once more, and forgets it was asked
// after a moment. The second half of a double-click is not a yes. Returns a
// function to set that by hand.
function askTwice(btn, question, action) {
  const text = btn.textContent;
  let timer = 0;
  const ask = (sure) => {
    clearTimeout(timer);
    btn.classList.toggle('is-sure', sure);
    btn.textContent = sure ? question : text;
    if (sure) timer = setTimeout(() => ask(false), 4000);
  };
  btn.addEventListener('click', (event) => {
    if (event.detail > 1) return;
    const sure = btn.classList.contains('is-sure');
    ask(!sure);
    if (sure) action();
  });
  return ask;
}

function activeSaved() {
  return ytmSavedTheme(currentState, currentState.theme);
}

function builderColors() {
  return ytmNormalizeCustomTheme(activeSaved()?.colors || currentState.customTheme);
}

function syncBuilder() {
  if (!builder) return;
  const { card, title, name, hint, colors, code, saveBtn, saveHost, css, badge, cssInput, remove } = builder;
  const key = currentState.theme;
  const saved = activeSaved();
  card.hidden = !saved && key !== 'custom';
  if (card.hidden) return;

  const switched = card.dataset.key !== key;
  card.dataset.key = key;
  if (switched) {
    builder.askToDelete(false);
    saveHost.textContent = '';
    css.open = false;
  }

  title.hidden = Boolean(saved);
  name.hidden = css.hidden = remove.hidden = !saved;
  saveBtn.hidden = Boolean(saved || saveHost.firstChild);
  colors.hidden = Boolean(saved && !saved.colors);
  const madeFrom = { custom: 'Your own colors', off: 'Only CSS, no theme' };
  hint.textContent = saved
    ? madeFrom[saved.base] || `Made from ${YTM_THEMES[saved.base].name}`
    : 'Text contrast is adjusted automatically';

  if (saved) {
    if (switched || document.activeElement !== name) name.value = saved.name;
    // Text that isn't applied yet stays in the box.
    if (switched || cssInput.value === cssInput.dataset.stored) cssInput.value = saved.css;
    cssInput.dataset.stored = saved.css;
    badge.hidden = !saved.css.trim();
  }

  const theme = builderColors();
  for (const input of card.querySelectorAll('input[type=color]')) {
    const value = theme[input.dataset.field];
    if (input.value !== value) input.value = value;
    input.closest('.color-field').querySelector('.color-hex').textContent = value.toUpperCase();
  }
  for (const font of builder.fonts) syncFontPicker(font, theme[font.field.key]);
  if (document.activeElement !== code) code.value = ytmEncodeCustomTheme(theme);
}

let colorSaveTimer = null;
function setColors(next, immediate = false) {
  const colors = ytmNormalizeCustomTheme(next);
  const saved = activeSaved();
  const key = saved ? currentState.theme : 'custom';
  if (saved) currentState[key] = { ...saved, colors };
  else currentState.customTheme = colors;
  syncBuilder();
  refreshTile(key);
  updateHeader();
  // Color pickers fire many input events; storage.sync allows ~2 writes/sec.
  clearTimeout(colorSaveTimer);
  const write = () => save(saved ? { [key]: currentState[key] } : { customTheme: currentState.customTheme, theme: 'custom' });
  if (immediate) write();
  else colorSaveTimer = setTimeout(write, 350);
}

function updateColor(field, value, immediate) {
  setColors({ ...builderColors(), [field]: value }, immediate);
}

function shuffleColors() {
  const hex = (h, s, l) => ytmColor.hex(ytmColor.fromHsl(((h % 1) + 1) % 1, s, l));
  const h = Math.random();
  const accentHue = h + 0.25 + Math.random() * 0.5;
  const light = Math.random() < 0.25;
  const colors = light
    ? { bg: hex(h, 0.35, 0.94), surface: hex(h, 0.3, 0.985), accent: hex(accentHue, 0.7, 0.45) }
    : { bg: hex(h, 0.4, 0.07 + Math.random() * 0.05), surface: hex(h, 0.32, 0.15), accent: hex(accentHue, 0.78, 0.62) };
  setColors({ ...builderColors(), ...colors }, true); // the fonts stay
}

function applyThemeCode(value) {
  const decoded = ytmDecodeCustomTheme(value);
  const code = $('theme-code');
  if (!decoded) {
    code?.classList.add('is-invalid');
    setTimeout(() => code?.classList.remove('is-invalid'), 1200);
    return;
  }
  code?.blur();
  setColors(decoded, true);
}

function refreshTile(key) {
  const tile = document.querySelector(`.tile[data-theme-key="${CSS.escape(key)}"]`);
  if (tile) keepFocus($('themes-container'), () => tile.replaceWith(createTile(key, displayTheme(key))));
}

// ---------------------------------------------------------------- Saved themes

function nameInput(label) {
  const input = document.createElement('input');
  input.className = 'name-input';
  input.maxLength = YTM_SAVED_NAME_MAX;
  input.spellcheck = false;
  input.autocomplete = 'off';
  input.setAttribute('aria-label', label);
  return input;
}

// Two themes with the same name can't be told apart, so the second gets a number.
function freeName(wanted, ownKey) {
  const name = wanted.trim().replace(/\s+/g, ' ').slice(0, YTM_SAVED_NAME_MAX) || 'My theme';
  const taken = savedKeys().filter((key) => key !== ownKey).map((key) => currentState[key].name.toLowerCase());
  let free = name;
  for (let n = 2; taken.includes(free.toLowerCase()); n++) free = `${name.slice(0, YTM_SAVED_NAME_MAX - 3)} ${n}`;
  return free;
}

// Takes the place of the button that was clicked and asks for a name.
function openSaveForm(host, opener, { note, css }) {
  const form = el('div', 'save-form');
  const text = el('p', 'css-warning', note);
  const close = () => {
    host.textContent = '';
    opener.hidden = false;
    syncBuilder(); // no such button on a theme that is saved already
  };
  if (savedKeys().length >= YTM_SAVED_MAX) {
    text.textContent = `You have ${YTM_SAVED_MAX} saved themes, and that is the most there can be. Delete one first.`;
    form.append(text);
    host.replaceChildren(form);
    return;
  }

  const input = nameInput('Name for the new theme');
  input.dataset.focusKey = 'new-theme-name';
  input.value = freeName('My theme');
  let busy = false; // a double click on Save would save it twice
  const submit = async () => {
    if (busy) return;
    busy = true;
    const problem = await saveAsTheme(input.value, css());
    busy = false;
    if (problem) text.textContent = problem;
    else close();
  };
  const cancel = () => {
    close();
    opener.focus();
  };
  input.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') submit();
    if (event.key === 'Escape') cancel();
    event.stopPropagation(); // Escape would close the panel
  });
  const row = el('div', 'save-form-row');
  row.append(input, button('Cancel', 'btn', cancel), button('Save', 'btn primary', submit));
  form.append(row, text);
  host.replaceChildren(form);
  opener.hidden = true;
  input.focus();
  input.select();
}

// Keeps the look of this moment under a name and switches to it. The CSS moves
// along: left in the Custom CSS box it would be applied twice, and to every
// theme. Resolves to '' if it worked, and to what went wrong otherwise.
async function saveAsTheme(name, extraCss) {
  const from = activeSaved();
  const base = from ? from.base : currentState.theme;
  const css = [from?.css, extraCss].map((part) => part?.trim()).filter(Boolean).join('\n');
  if (!css && base !== 'custom') return 'Write some CSS first.';
  if (css.length > YTM_CUSTOM_CSS_MAX) {
    return `With the CSS this theme already has, that is ${css.length} characters. The most is ${YTM_CUSTOM_CSS_MAX}.`;
  }

  const at = Date.now();
  const key = YTM_SAVED_PREFIX + at.toString(36);
  const colors = base === 'custom' ? builderColors() : null;
  const patch = { [key]: { name: freeName(name), base, colors, css, at }, theme: key, customCss: '' };
  if (colors && !from) patch.customTheme = colors; // the last color may still be waiting to be stored
  clearTimeout(colorSaveTimer);

  const before = { ...currentState };
  if (!(await save(patch))) {
    currentState = before;
    return 'Not saved.';
  }
  const box = $('custom-css-input');
  updateCustomCssUi(box.value === before.customCss || box.value === extraCss);
  updateHeader();
  renderFilterBar();
  renderThemes();
  showActiveTheme();
  document.querySelector('.tile.active .tile-select')?.focus({ preventScroll: true });
  return '';
}

function renameTheme(key, wanted) {
  const saved = ytmSavedTheme(currentState, key);
  if (!saved) return;
  const name = freeName(wanted.trim() ? wanted : saved.name, key);
  builder.name.value = name;
  if (name === saved.name) return;
  save({ [key]: { ...saved, name } });
  refreshTile(key);
  updateHeader();
}

async function applySavedCss() {
  const { card, cssInput, status, badge } = builder;
  const key = card.dataset.key;
  const css = cssInput.value.slice(0, YTM_CUSTOM_CSS_MAX);
  const ok = await save({ [key]: { ...ytmSavedTheme(currentState, key), css } });
  if (ok) {
    cssInput.dataset.stored = css;
    badge.hidden = !css.trim();
  }
  status.textContent = ok ? (css.trim() ? 'Applied' : 'Cleared') : 'Not saved';
  setTimeout(() => (status.textContent = ''), 2400);
}

// Goes back to the theme it was made from first, so the page never misses one.
async function deleteTheme(key) {
  const saved = ytmSavedTheme(currentState, key);
  if (!saved) return;
  clearTimeout(colorSaveTimer);
  if (!(await save({ theme: saved.base, favorites: currentState.favorites.filter((item) => item !== key) }))) return;
  await chrome.storage.sync.remove(key);
  delete currentState[key];
  updateHeader();
  updateBackgroundUi();
  renderFilterBar();
  renderThemes();
}

function toggleFavorite(key) {
  const favorites = isFavorite(key)
    ? currentState.favorites.filter((item) => item !== key)
    : [...currentState.favorites, key];
  save({ favorites });
  renderFilterBar();
  if (uiState.filter === 'favorites') {
    renderThemes();
    return;
  }
  refreshTile(key);
}

function scrollToTile(key, block = 'center') {
  document
    .querySelector(`.tile[data-theme-key="${CSS.escape(key)}"]`)
    ?.scrollIntoView({ block, behavior: 'smooth' });
}

function showActiveTheme() {
  switchTab('themes');
  const key = currentState.theme;
  if (key === 'off' || !ytmHasTheme(currentState, key)) return;
  if (!getFilteredEntries().some(([k]) => k === key)) {
    uiState.filter = 'all';
    setSearch('');
    renderFilterBar();
  }
  scrollToTile(key);
}

function pickRandomTheme() {
  const pool = getFilteredEntries().length > 1 ? getFilteredEntries() : themeEntries().filter(isListed);
  const candidates = pool.filter(([key]) => key !== currentState.theme);
  if (!candidates.length) return;
  const [key] = candidates[Math.floor(Math.random() * candidates.length)];
  selectTheme(key);
  if (uiState.tab === 'themes') scrollToTile(key, 'nearest');
}

function setSearch(value) {
  uiState.search = value;
  const input = $('search-input');
  if (input.value !== value) input.value = value;
  renderThemes();
}

// ---------------------------------------------------------------- Header

function updateHeader() {
  const key = ytmHasTheme(currentState, currentState.theme) ? currentState.theme : YTM_DEFAULT_STATE.theme;
  const theme = displayTheme(key);
  const isOff = key === 'off';

  $('active-swatch').style.background = theme.swatch;
  const accent = isOff ? '#52525b' : panelAccent(theme.accent || '#38bdf8');
  $('active-theme').style.setProperty('--active-accent', accent);
  // The whole panel picks up the theme's accent (backdrop tint, switches, badges).
  document.documentElement.style.setProperty('--theme-accent', isOff ? '#a1a1aa' : accent);
  $('active-name').textContent = isOff ? 'Theme off' : theme.name;
  $('active-path').textContent = isOff
    ? 'Default YouTube Music colors'
    : categoryMap.get(theme.category)?.name || 'Custom theme';

  const offBtn = $('btn-off');
  offBtn.setAttribute('aria-pressed', String(isOff));
  offBtn.title = isOff ? 'Theme is off' : 'Turn theme off (default YouTube Music)';

  const activeCount =
    (currentState.uiMode === 'glass' ? 1 : 0) +
    (currentState.background === 'album' ? 1 : 0) +
    Object.keys(YTM_ADDONS).filter(isAddonActive).length;
  const badge = $('customize-count');
  badge.textContent = String(activeCount);
  badge.hidden = activeCount === 0;
}

function switchTab(tab) {
  uiState.tab = tab;
  $('view-themes').hidden = tab !== 'themes';
  $('view-customize').hidden = tab !== 'customize';
  for (const btn of document.querySelectorAll('.tab')) {
    const active = btn.dataset.tab === tab;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-selected', String(active));
  }
}

// ---------------------------------------------------------------- Customize

function setSegmented(attr, value) {
  for (const btn of document.querySelectorAll(`[data-${attr}]`)) {
    btn.setAttribute('aria-checked', String(btn.dataset[attr.replace(/-(\w)/g, (_, c) => c.toUpperCase())] === value));
  }
}

function updateModeUi() {
  const isGlass = currentState.uiMode === 'glass';
  setSegmented('ui-mode', currentState.uiMode);
  setSegmented('density', currentState.density);
  $('density-row').classList.toggle('is-paused', !isGlass);
  $('density-row').title = isGlass ? '' : 'Spacing applies to New Glass';
  $('mode-desc').dataset.tip = isGlass
    ? currentState.density === 'compact'
      ? 'Floating glass bars with tight spacing: rows use the full width, so more covers and songs fit.'
      : 'Floating glass top bar, detached sidebar and a compact player notch, with roomy cards.'
    : 'The normal YouTube Music layout in your theme colors. Glass-only extras and spacing are paused.';
}

function updateBackgroundUi() {
  const isAlbum = currentState.background === 'album';
  setSegmented('background', currentState.background);
  const themeOff = currentState.theme === 'off';
  $('background-desc').dataset.tip = isAlbum
    ? displayTheme(currentState.theme)?.isLight
      ? 'The playing track’s cover, blurred, fills the background. It is dark, so your light theme turns dark with it and keeps its accent color.'
      : 'The playing track’s cover, blurred, fills the background. Your theme still styles bars and controls.'
    : themeOff
      ? 'YouTube Music’s own background (no theme is selected).'
      : 'Your theme’s own background.';
}

function renderExtras() {
  keepFocus($('extras'), buildExtras);
}

// Windows' "reduce motion" setting is not in the stored state, so it is added here.
function addonNote(key) {
  if (key === 'beatPulse' && matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return 'Does nothing now: animations are turned off in Windows.';
  }
  return ytmAddonNote(key, currentState);
}

function buildExtras() {
  const host = $('extras');
  host.textContent = '';

  for (const group of YTM_ADDON_GROUPS) {
    const entries = Object.entries(YTM_ADDONS).filter(([, addon]) => addon.group === group.id);
    if (!entries.length) continue;

    // Rarely changed groups start folded and say how many are on.
    const onCount = entries.filter(([key]) => ytmAddonOn(currentState, key)).length;
    const collapsible = Boolean(group.collapsed);
    const card = el(collapsible ? 'details' : 'section', 'card extras-group');
    if (collapsible) {
      card.open = uiState.openGroups?.[group.id] ?? false;
      card.addEventListener('toggle', () => {
        uiState.openGroups = { ...(uiState.openGroups || {}), [group.id]: card.open };
      });
    }
    const head = el(collapsible ? 'summary' : 'div', 'card-head');
    head.appendChild(el('span', 'card-title', group.name));
    if (collapsible && onCount) head.appendChild(el('span', 'group-on', `${onCount} on`));
    card.appendChild(head);

    for (const [key, addon] of entries) {
      const reason = ytmAddonPausedReason(key, currentState);
      const row = el('div', `toggle-row${reason ? ' is-paused' : ''}`);
      const copy = el('div', 'toggle-copy');
      const head = el('div', 'toggle-head');
      const label = el('label', 'toggle-label', addon.label);
      label.htmlFor = `extra-${key}`;
      head.appendChild(label);
      // The explanation sits behind an (i); only a reason the switch does
      // nothing right now stays on screen.
      if (addon.description) {
        const info = infoBtn(addon.description, addon.label);
        info.dataset.focusKey = `info:${key}`;
        head.appendChild(info);
      }
      copy.appendChild(head);
      const note = reason || addonNote(key);
      if (note) copy.appendChild(el('span', 'toggle-desc', note));

      const sw = el('span', 'switch');
      const input = document.createElement('input');
      input.type = 'checkbox';
      input.id = label.htmlFor;
      input.checked = ytmAddonOn(currentState, key);
      input.dataset.focusKey = `extra:${key}`;
      input.addEventListener('change', () => {
        save({ addons: { ...(currentState.addons || {}), [key]: input.checked } });
        updateHeader();
      });
      sw.append(input, el('span', 'switch-track'));
      row.append(copy, sw);
      card.appendChild(row);
    }
    host.appendChild(card);
  }
}

// Text in the box that isn't applied yet stays there, whatever else is changed.
let shownCss = '';
function updateCustomCssUi(replace = false) {
  const css = typeof currentState.customCss === 'string' ? currentState.customCss : '';
  const box = $('custom-css-input');
  if (replace || box.value === shownCss) box.value = css;
  shownCss = css;
  $('custom-css-badge').hidden = !css.trim();
}

let statusTimer = null;
function showCssStatus(message) {
  const status = $('css-status');
  status.textContent = message;
  clearTimeout(statusTimer);
  statusTimer = setTimeout(() => {
    status.textContent = '';
  }, 2400);
}

async function saveCustomCss() {
  const css = $('custom-css-input').value.slice(0, YTM_CUSTOM_CSS_MAX);
  const before = currentState.customCss;
  const saved = await save({ customCss: css });
  if (!saved) {
    currentState.customCss = before; // the text stays in the box, to shorten
    showCssStatus('Not saved');
    return;
  }
  shownCss = css;
  $('custom-css-badge').hidden = !css.trim();
  showCssStatus(css.trim() ? 'Applied' : 'Cleared');
}

function renderCustomize() {
  updateModeUi();
  updateBackgroundUi();
  renderExtras();
  $('page-button-toggle').checked = currentState.pageButton !== false;
  updateCustomCssUi();
}

// ---------------------------------------------------------------- Events

function bindEvents() {
  for (const btn of document.querySelectorAll('.tab')) {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  }

  $('active-theme').addEventListener('click', showActiveTheme);
  $('btn-random').addEventListener('click', pickRandomTheme);
  $('btn-off').addEventListener('click', () => selectTheme('off'));

  if (EMBEDDED) {
    const closeBtn = $('btn-close');
    closeBtn.hidden = false;
    closeBtn.addEventListener('click', () => parent.postMessage({ type: 'ytm-themes:close' }, '*'));
  }

  for (const btn of document.querySelectorAll('[data-ui-mode]')) {
    btn.addEventListener('click', () => {
      save({ uiMode: btn.dataset.uiMode === 'glass' ? 'glass' : 'classic' });
      updateModeUi();
      renderExtras();
      updateHeader();
    });
  }

  for (const btn of document.querySelectorAll('[data-density]')) {
    btn.addEventListener('click', () => {
      save({ density: btn.dataset.density === 'compact' ? 'compact' : 'comfortable' });
      updateModeUi();
    });
  }

  for (const btn of document.querySelectorAll('[data-background]')) {
    btn.addEventListener('click', () => {
      save({ background: btn.dataset.background === 'album' ? 'album' : 'theme' });
      updateBackgroundUi();
      renderExtras(); // Cinema Mode's note names the background
      updateHeader();
    });
  }

  $('page-button-toggle').addEventListener('change', (event) => {
    save({ pageButton: event.target.checked });
  });

  askTwice($('btn-reset'), 'Click again to reset', () => {
    save({ uiMode: 'glass', background: 'theme', addons: {} });
    renderCustomize();
    updateHeader();
  });

  $('btn-save-css').addEventListener('click', saveCustomCss);
  askTwice($('btn-clear-css'), 'Really clear?', () => {
    $('custom-css-input').value = '';
    saveCustomCss();
  });
  $('btn-css-as-theme').addEventListener('click', () => {
    if (!$('custom-css-input').value.trim()) {
      showCssStatus('Write some CSS first');
      return;
    }
    openSaveForm($('css-as-theme'), $('btn-css-as-theme'), {
      note: 'Saves the theme you’re using together with this CSS. The box is emptied, so your other themes don’t get the CSS.',
      css: () => $('custom-css-input').value
    });
  });
  $('custom-css-input').addEventListener('keydown', (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
      event.preventDefault();
      saveCustomCss();
    }
  });

  $('search-input').addEventListener('input', (event) => setSearch(event.target.value));

  document.addEventListener('keydown', (event) => {
    const active = document.activeElement;
    const typing = active?.tagName === 'INPUT' || active?.tagName === 'TEXTAREA';
    if (event.key === '/' && !typing && !event.ctrlKey && !event.metaKey && !event.altKey) {
      event.preventDefault();
      switchTab('themes');
      $('search-input').focus();
    } else if (event.key === 'Escape') {
      if (active === $('search-input') && uiState.search) {
        event.preventDefault();
        setSearch('');
      } else if (EMBEDDED && active?.tagName !== 'TEXTAREA') {
        parent.postMessage({ type: 'ytm-themes:close', byKeyboard: true }, '*');
      }
    }
  });
}

function normalizeState(state) {
  const favorites = Array.isArray(state.favorites)
    ? state.favorites.filter((key) => key !== 'off' && ytmHasTheme(state, key))
    : [];
  return {
    ...savedThemesIn(state),
    theme: ytmHasTheme(state, state.theme) ? state.theme : YTM_DEFAULT_STATE.theme,
    uiMode: state.uiMode === 'glass' ? 'glass' : 'classic',
    background: ytmResolveBackground(state),
    pageButton: state.pageButton !== false,
    density: state.density === 'compact' ? 'compact' : 'comfortable',
    customTheme: state.customTheme ? ytmNormalizeCustomTheme(state.customTheme) : null,
    addons: { ...(state.addons || {}) },
    favorites,
    customCss: typeof state.customCss === 'string' ? state.customCss : ''
  };
}

function savedThemesIn(state) {
  return Object.fromEntries(
    Object.keys(state)
      .map((key) => [key, ytmSavedTheme(state, key)])
      .filter(([, saved]) => saved)
  );
}

bindEvents();

// Set by health.js when YouTube Music's page misses parts the themes rely on.
function showPageChanged(missing) {
  const box = $('page-changed');
  box.hidden = !Array.isArray(missing) || !missing.length;
  if (box.hidden) return;
  box.textContent = `YouTube Music seems to have changed (${missing.join(', ')}), so some things may look wrong. If so, try Old Look or turn the theme off.`;
}
chrome.storage.local.get('missingParts', ({ missingParts }) => showPageChanged(missingParts));
chrome.storage.local.onChanged.addListener((changes) => {
  if (changes.missingParts) showPageChanged(changes.missingParts.newValue);
});

function loadState(done) {
  ytmReadState((state) => {
    currentState = normalizeState(state);
    updateHeader();
    renderFilterBar();
    renderThemes();
    renderCustomize();
    done?.();
  });
}

loadState(() => {
  if (currentState.theme !== 'off') {
    requestAnimationFrame(() =>
      document.querySelector('.tile.active')?.scrollIntoView({ block: 'center' })
    );
  }
});

// The in-page panel and the toolbar popup can both be open; keep them in sync.
chrome.storage.onChanged?.addListener((changes, area) => {
  if (area !== 'sync') return;
  ytmReadState((state) => {
    const next = normalizeState(state);
    const themeChanged = next.theme !== currentState.theme;
    const favsChanged = next.favorites.join() !== currentState.favorites.join();
    const customChanged =
      JSON.stringify(next.customTheme) !== JSON.stringify(currentState.customTheme) &&
      document.activeElement?.type !== 'color';
    if (document.activeElement?.type === 'color') {
      // Colors are being picked here: what is stored runs a little behind.
      next.customTheme = currentState.customTheme;
      if (next[next.theme] && currentState[next.theme]) next[next.theme] = currentState[next.theme];
    }
    const savedChanged = JSON.stringify(savedThemesIn(next)) !== JSON.stringify(savedThemesIn(currentState));
    currentState = next;
    if (changes.customCss) updateCustomCssUi(); // changed in the other panel
    updateHeader();
    if (customChanged) refreshTile('custom');
    syncBuilder();
    if (favsChanged || savedChanged) {
      renderFilterBar();
      renderThemes();
    } else if (themeChanged) {
      markActiveTile(next.theme);
    }
    if (changes.uiMode || changes.density || changes.background || changes.addons || changes.pageButton || changes.theme) {
      updateModeUi();
      updateBackgroundUi();
      if (changes.uiMode || changes.addons || changes.theme || changes.background) renderExtras();
      $('page-button-toggle').checked = next.pageButton;
    }
  });
});
