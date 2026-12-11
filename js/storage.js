const KEYS = {
  prompts: 'sander_lab_custom_prompts_v1',
  favorites: 'sander_lab_favorites_v1',
  theme: 'sander_lab_theme_v1',
};

function safeRead(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function safeWrite(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function loadCustomPrompts() {
  const data = safeRead(KEYS.prompts, []);
  return Array.isArray(data) ? data : [];
}

export function saveCustomPrompts(prompts) {
  return safeWrite(KEYS.prompts, prompts);
}

export function loadFavorites() {
  const data = safeRead(KEYS.favorites, []);
  return new Set(Array.isArray(data) ? data : []);
}

export function saveFavorites(favSet) {
  return safeWrite(KEYS.favorites, [...favSet]);
}

export function loadTheme() {
  try {
    const stored = window.localStorage.getItem(KEYS.theme);
    if (stored === 'dark' || stored === 'light') return stored;
  } catch {
    // ignore storage errors
  }
  return 'light';
}

export function saveTheme(theme) {
  try {
    window.localStorage.setItem(KEYS.theme, theme);
  } catch {
    // ignore storage errors
  }
}

export function downloadBackupJson(customPrompts, favoriteSet) {
  const payload = {
    version: 1,
    exportedAt: new Date().toISOString(),
    source: 'https://Sander-64060.github.io/',
    prompts: customPrompts,
    favorites: [...favoriteSet],
  };

  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const dateStamp = new Date().toISOString().slice(0, 10);
  const link = document.createElement('a');
  link.href = url;
  link.download = `sander-prompts-backup-${dateStamp}.json`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
