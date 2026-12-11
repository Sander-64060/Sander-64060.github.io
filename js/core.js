export function escapeHtml(value = '') {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function filterGalleryItems(items, category = 'all') {
  if (!Array.isArray(items)) return [];
  if (!category || category === 'all') return [...items];
  return items.filter((item) => item.category === category);
}

export function partitionGalleryByType(items) {
  const wallpapers = [];
  const avatars = [];
  for (const item of Array.isArray(items) ? items : []) {
    if (item.type === 'avatar') {
      avatars.push(item);
    } else {
      wallpapers.push(item);
    }
  }
  return { wallpapers, avatars };
}

export function countByCategory(items, categories) {
  const counts = { all: Array.isArray(items) ? items.length : 0 };
  for (const cat of categories) {
    if (cat.id === 'all') continue;
    counts[cat.id] = items.filter((item) => item.category === cat.id).length;
  }
  return counts;
}

export function pickRandomItem(items, excludeId = null, rng = Math.random) {
  if (!Array.isArray(items) || items.length === 0) return null;
  if (items.length === 1) return items[0];

  const pool = excludeId ? items.filter((item) => item.id !== excludeId) : items;
  const candidates = pool.length > 0 ? pool : items;
  const rawIndex = Math.floor(rng() * candidates.length);
  const index = Math.max(0, Math.min(candidates.length - 1, rawIndex));
  return candidates[index];
}

export function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return '00:00';
  const total = Math.floor(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatFortuneShareText(fortune, siteUrl = 'https://sander-64060.github.io/') {
  if (!fortune) return '';
  return [
    `【2027 新春好运签 · ${fortune.rank}】`,
    `关键词：${fortune.keyword}`,
    `${fortune.poem}`,
    `解签：${fortune.advice}`,
    `— 来自 Scarlet 的跨年创作小馆 ${siteUrl}`,
  ].join('\n');
}

export function getCircularIndex(currentIndex, delta, length) {
  if (!Number.isInteger(length) || length <= 0) return -1;
  return ((currentIndex + delta) % length + length) % length;
}
