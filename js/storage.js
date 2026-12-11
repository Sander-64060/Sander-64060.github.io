const KEYS = {
  theme: 'scarlet_gallery_theme_v2',
  drawCount: 'scarlet_fortune_count_v2',
};

export function loadTheme() {
  try {
    const saved = window.localStorage.getItem(KEYS.theme);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // ignore storage errors
  }
  return 'dark';
}

export function saveTheme(theme) {
  try {
    window.localStorage.setItem(KEYS.theme, theme);
  } catch {
    // ignore storage errors
  }
}

export function loadDrawCount() {
  try {
    const raw = Number.parseInt(window.localStorage.getItem(KEYS.drawCount) || '0', 10);
    return Number.isFinite(raw) && raw >= 0 ? raw : 0;
  } catch {
    return 0;
  }
}

export function saveDrawCount(count) {
  try {
    window.localStorage.setItem(KEYS.drawCount, String(count));
  } catch {
    // ignore storage errors
  }
}
