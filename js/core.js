import { CATEGORY_META, IMAGE_BUILDER_GROUPS, MUSIC_BUILDER_GROUPS } from './data.js';

const VALID_CATEGORIES = new Set(Object.keys(CATEGORY_META));
const MAX_IMPORT_ITEMS = 200;

export function escapeHtml(value = '') {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function highlightPlaceholders(text = '') {
  const safe = escapeHtml(text);
  return safe.replace(/\[([^\[\]\n]{1,64})\]/g, '<mark class="placeholder-token">[$1]</mark>');
}

export function filterPrompts(prompts, options = {}) {
  const { category = 'all', query = '', favorites = [] } = options;
  const favSet = favorites instanceof Set ? favorites : new Set(favorites);
  const normalizedQuery = String(query).trim().toLowerCase();

  return prompts.filter((item) => {
    if (category === 'favorites') {
      if (!favSet.has(item.id)) return false;
    } else if (category !== 'all' && item.category !== category) {
      return false;
    }

    if (!normalizedQuery) return true;

    const categoryInfo = CATEGORY_META[item.category];
    const haystack = [
      item.title,
      item.note,
      item.content,
      ...(Array.isArray(item.tags) ? item.tags : []),
      categoryInfo ? categoryInfo.label : '',
    ]
      .join(' ')
      .toLowerCase();

    return haystack.includes(normalizedQuery);
  });
}

function findOption(groups, groupId, optionId) {
  const group = groups.find((g) => g.id === groupId);
  if (!group) return null;
  return group.options.find((opt) => opt.id === optionId) || null;
}

export function assembleImagePrompt(config = {}) {
  const {
    subject = '',
    style = '',
    lighting = '',
    camera = '',
    details = [],
    negatives = [],
    bilingual = true,
  } = config;

  const trimmedSubject = String(subject).trim();
  const styleOpt = findOption(IMAGE_BUILDER_GROUPS, 'style', style);
  const lightingOpt = findOption(IMAGE_BUILDER_GROUPS, 'lighting', lighting);
  const cameraOpt = findOption(IMAGE_BUILDER_GROUPS, 'camera', camera);
  const detailOpts = (Array.isArray(details) ? details : [])
    .map((id) => findOption(IMAGE_BUILDER_GROUPS, 'details', id))
    .filter(Boolean);
  const negativeOpts = (Array.isArray(negatives) ? negatives : [])
    .map((id) => findOption(IMAGE_BUILDER_GROUPS, 'negatives', id))
    .filter(Boolean);

  const zhParts = [];
  if (trimmedSubject) {
    zhParts.push(`画面主体：${trimmedSubject}`);
  }
  if (styleOpt) zhParts.push(`画风质感：${styleOpt.zh}`);
  if (lightingOpt) zhParts.push(`光线氛围：${lightingOpt.zh}`);
  if (cameraOpt) zhParts.push(`镜头构图：${cameraOpt.zh}`);
  if (detailOpts.length > 0) {
    zhParts.push(`细节增强：${detailOpts.map((o) => o.zh).join('，')}`);
  }
  if (negativeOpts.length > 0) {
    zhParts.push(`避坑约束：${negativeOpts.map((o) => o.zh).join('，')}`);
  }

  if (zhParts.length === 0) return '';

  const zhLine = `${zhParts.join('；')}。`;
  if (!bilingual) return zhLine;

  const enParts = [
    styleOpt?.en,
    lightingOpt?.en,
    cameraOpt?.en,
    ...detailOpts.map((o) => o.en),
    ...negativeOpts.map((o) => o.en),
  ].filter(Boolean);

  if (enParts.length === 0) return zhLine;

  return `${zhLine}\nStyle & quality tags: ${enParts.join(', ')}.`;
}

export function assembleMusicPrompt(config = {}) {
  const {
    theme = '',
    genre = '',
    instruments = [],
    vocal = '',
    pacing = '',
  } = config;

  const trimmedTheme = String(theme).trim();
  const genreOpt = findOption(MUSIC_BUILDER_GROUPS, 'genre', genre);
  const instrumentOpts = (Array.isArray(instruments) ? instruments : [])
    .map((id) => findOption(MUSIC_BUILDER_GROUPS, 'instruments', id))
    .filter(Boolean);
  const vocalOpt = findOption(MUSIC_BUILDER_GROUPS, 'vocal', vocal);
  const pacingOpt = findOption(MUSIC_BUILDER_GROUPS, 'pacing', pacing);

  const styleTokens = [
    genreOpt?.en,
    instrumentOpts.length > 0 ? instrumentOpts.map((o) => o.en).join(', ') : '',
    vocalOpt?.en,
    pacingOpt?.en,
  ].filter(Boolean);

  if (!trimmedTheme && styleTokens.length === 0) return '';

  const sections = [];
  if (styleTokens.length > 0) {
    sections.push(`[Style]\n${styleTokens.join(', ')}.`);
  }

  const zhSummary = [
    genreOpt?.zh,
    instrumentOpts.length > 0 ? `核心乐器：${instrumentOpts.map((o) => o.zh).join(' + ')}` : '',
    vocalOpt?.zh,
    pacingOpt?.zh,
  ].filter(Boolean);

  if (trimmedTheme || zhSummary.length > 0) {
    const themeLines = [];
    if (trimmedTheme) themeLines.push(`主题情绪：${trimmedTheme}`);
    if (zhSummary.length > 0) themeLines.push(`编曲方向：${zhSummary.join(' / ')}`);
    sections.push(`[Direction]\n${themeLines.join('\n')}`);
  }

  return sections.join('\n\n');
}

export function normalizePromptDraft(draft = {}) {
  const title = String(draft.title || '').trim();
  const content = String(draft.content || '').trim();
  const note = String(draft.note || '').trim();
  const category = VALID_CATEGORIES.has(draft.category) ? draft.category : 'image';

  if (!title) {
    return { ok: false, error: '请填写提示词标题。' };
  }
  if (title.length > 80) {
    return { ok: false, error: '标题请控制在 80 字以内。' };
  }
  if (!content) {
    return { ok: false, error: '请填写提示词正文内容。' };
  }
  if (content.length > 5000) {
    return { ok: false, error: '正文请控制在 5000 字以内。' };
  }

  const rawTags = Array.isArray(draft.tags)
    ? draft.tags
    : String(draft.tags || '')
        .split(/[,，、\s]+/)
        .filter(Boolean);

  const tags = [...new Set(rawTags.map((t) => String(t).trim()).filter(Boolean))].slice(0, 6);

  return {
    ok: true,
    prompt: {
      id:
        typeof draft.id === 'string' && draft.id.trim()
          ? draft.id.trim()
          : `custom-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      title,
      category,
      note: note.slice(0, 200),
      tags,
      content,
      custom: true,
    },
  };
}

export function validateImportPayload(rawInput) {
  let parsed = rawInput;
  if (typeof rawInput === 'string') {
    try {
      parsed = JSON.parse(rawInput);
    } catch {
      return { ok: false, error: '文件内容不是有效的 JSON 格式。' };
    }
  }

  if (!parsed || typeof parsed !== 'object') {
    return { ok: false, error: '备份文件结构不正确。' };
  }

  const rawList = Array.isArray(parsed)
    ? parsed
    : Array.isArray(parsed.prompts)
      ? parsed.prompts
      : null;

  if (!rawList) {
    return { ok: false, error: '未在 JSON 中找到 prompts 数组。' };
  }

  if (rawList.length > MAX_IMPORT_ITEMS) {
    return { ok: false, error: `单次最多导入 ${MAX_IMPORT_ITEMS} 条提示词。` };
  }

  const validPrompts = [];
  const seenIds = new Set();

  for (const item of rawList) {
    if (!item || typeof item !== 'object') continue;
    const normalized = normalizePromptDraft(item);
    if (!normalized.ok) continue;
    if (seenIds.has(normalized.prompt.id)) continue;
    seenIds.add(normalized.prompt.id);
    validPrompts.push(normalized.prompt);
  }

  const favorites = Array.isArray(parsed.favorites)
    ? parsed.favorites.filter((id) => typeof id === 'string' && id.trim().length > 0)
    : [];

  if (validPrompts.length === 0 && favorites.length === 0) {
    return { ok: false, error: '文件中没有可导入的有效提示词或收藏记录。' };
  }

  return {
    ok: true,
    prompts: validPrompts,
    favorites: [...new Set(favorites)],
  };
}
