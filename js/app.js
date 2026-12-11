import {
  CATEGORIES,
  CATEGORY_META,
  DEFAULT_PROMPTS,
  IMAGE_BUILDER_GROUPS,
  MUSIC_BUILDER_GROUPS,
} from './data.js';
import {
  assembleImagePrompt,
  assembleMusicPrompt,
  escapeHtml,
  filterPrompts,
  highlightPlaceholders,
  normalizePromptDraft,
  validateImportPayload,
} from './core.js';
import {
  downloadBackupJson,
  loadCustomPrompts,
  loadFavorites,
  loadTheme,
  saveCustomPrompts,
  saveFavorites,
  saveTheme,
} from './storage.js';

const state = {
  customPrompts: loadCustomPrompts(),
  favorites: loadFavorites(),
  category: 'all',
  query: '',
  pendingDeleteId: null,
  builderMode: 'image',
  builderPrimary: '',
  bilingual: true,
  imageSelection: {
    style: 'cinematic',
    lighting: 'golden',
    camera: 'closeup',
    details: ['texture', 'cleanbg'],
    negatives: ['anatomy', 'no-text'],
  },
  musicSelection: {
    genre: 'folk',
    instruments: ['guitar', 'piano'],
    vocal: 'soft-female',
    pacing: 'slow',
  },
};

const el = {
  themeToggle: document.getElementById('themeToggle'),
  statTotal: document.getElementById('statTotal'),
  statCustom: document.getElementById('statCustom'),
  categoryTabs: document.getElementById('categoryTabs'),
  searchInput: document.getElementById('searchInput'),
  promptGrid: document.getElementById('promptGrid'),
  emptyState: document.getElementById('emptyState'),
  resetFilterBtn: document.getElementById('resetFilterBtn'),
  openAddModalBtn: document.getElementById('openAddModalBtn'),
  exportBtn: document.getElementById('exportBtn'),
  importInput: document.getElementById('importInput'),
  modeImageBtn: document.getElementById('modeImageBtn'),
  modeMusicBtn: document.getElementById('modeMusicBtn'),
  builderPrimaryLabel: document.getElementById('builderPrimaryLabel'),
  builderPrimaryInput: document.getElementById('builderPrimaryInput'),
  builderGroups: document.getElementById('builderGroups'),
  bilingualRow: document.getElementById('bilingualRow'),
  bilingualToggle: document.getElementById('bilingualToggle'),
  builderOutput: document.getElementById('builderOutput'),
  builderCharCount: document.getElementById('builderCharCount'),
  copyBuilderBtn: document.getElementById('copyBuilderBtn'),
  saveBuilderBtn: document.getElementById('saveBuilderBtn'),
  clearBuilderBtn: document.getElementById('clearBuilderBtn'),
  modal: document.getElementById('promptModal'),
  modalTitle: document.getElementById('modalTitle'),
  closeModalBtn: document.getElementById('closeModalBtn'),
  cancelModalBtn: document.getElementById('cancelModalBtn'),
  promptForm: document.getElementById('promptForm'),
  promptIdInput: document.getElementById('promptIdInput'),
  promptTitleInput: document.getElementById('promptTitleInput'),
  promptCategoryInput: document.getElementById('promptCategoryInput'),
  promptNoteInput: document.getElementById('promptNoteInput'),
  promptTagsInput: document.getElementById('promptTagsInput'),
  promptContentInput: document.getElementById('promptContentInput'),
  modalError: document.getElementById('modalError'),
  toast: document.getElementById('toast'),
};

let toastTimer = null;

function showToast(message) {
  el.toast.textContent = message;
  el.toast.hidden = false;
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    el.toast.hidden = true;
  }, 2400);
}

async function copyText(text) {
  const value = String(text || '').trim();
  if (!value) {
    showToast('当前没有可复制的内容');
    return false;
  }

  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(value);
      return true;
    }
  } catch {
    // fall through to textarea fallback
  }

  const helper = document.createElement('textarea');
  helper.value = value;
  helper.setAttribute('readonly', '');
  helper.style.position = 'fixed';
  helper.style.opacity = '0';
  document.body.appendChild(helper);
  helper.select();
  let ok = false;
  try {
    ok = document.execCommand('copy');
  } catch {
    ok = false;
  }
  helper.remove();
  return ok;
}

function getAllPrompts() {
  return [...state.customPrompts, ...DEFAULT_PROMPTS];
}

function updateStats() {
  const all = getAllPrompts();
  el.statTotal.textContent = String(all.length);
  el.statCustom.textContent = String(state.customPrompts.length + state.favorites.size);
}

function renderCategoryTabs() {
  const all = getAllPrompts();
  const counts = {
    all: all.length,
    favorites: all.filter((p) => state.favorites.has(p.id)).length,
  };
  for (const key of Object.keys(CATEGORY_META)) {
    counts[key] = all.filter((p) => p.category === key).length;
  }

  el.categoryTabs.innerHTML = CATEGORIES.map((cat) => {
    const active = state.category === cat.id;
    return `
      <button
        type="button"
        role="tab"
        aria-selected="${active}"
        class="tab-pill ${active ? 'is-active' : ''}"
        data-category="${cat.id}"
      >
        <span>${escapeHtml(cat.label)}</span>
        <span class="tab-count">${counts[cat.id] ?? 0}</span>
      </button>
    `;
  }).join('');
}

function renderPromptCards() {
  const filtered = filterPrompts(getAllPrompts(), {
    category: state.category,
    query: state.query,
    favorites: state.favorites,
  });

  if (filtered.length === 0) {
    el.promptGrid.innerHTML = '';
    el.emptyState.hidden = false;
    return;
  }

  el.emptyState.hidden = true;
  el.promptGrid.innerHTML = filtered
    .map((item) => {
      const meta = CATEGORY_META[item.category] || { label: '通用' };
      const isFav = state.favorites.has(item.id);
      const isConfirmingDelete = state.pendingDeleteId === item.id;
      const tagsHtml = (item.tags || [])
        .map((t) => `<span class="mini-tag">#${escapeHtml(t)}</span>`)
        .join('');

      return `
        <article class="prompt-card" data-id="${escapeHtml(item.id)}">
          <div class="card-top">
            <div class="card-badges">
              <span class="cat-badge">${escapeHtml(meta.label)}</span>
              ${item.custom ? '<span class="custom-badge">本地自建</span>' : ''}
            </div>
            <button
              type="button"
              class="star-btn ${isFav ? 'is-active' : ''}"
              data-action="favorite"
              data-id="${escapeHtml(item.id)}"
              aria-label="${isFav ? '取消收藏' : '加入收藏'}"
              title="${isFav ? '取消收藏' : '加入收藏'}"
            >
              <svg viewBox="0 0 24 24" width="17" height="17" fill="${isFav ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
              </svg>
            </button>
          </div>

          <h3 class="card-title">${escapeHtml(item.title)}</h3>
          ${item.note ? `<p class="card-note">${escapeHtml(item.note)}</p>` : ''}

          <div class="prompt-preview">${highlightPlaceholders(item.content)}</div>

          ${tagsHtml ? `<div class="card-tags">${tagsHtml}</div>` : ''}

          <div class="card-actions">
            <div class="card-actions-left">
              <button type="button" class="btn btn-primary btn-sm" data-action="copy" data-id="${escapeHtml(item.id)}">
                一键复制
              </button>
              <button type="button" class="btn btn-ghost btn-sm" data-action="load-builder" data-id="${escapeHtml(item.id)}">
                载入拼装器
              </button>
            </div>
            ${
              item.custom
                ? `
              <div class="card-actions-right">
                <button type="button" class="btn btn-ghost btn-sm" data-action="edit" data-id="${escapeHtml(item.id)}">编辑</button>
                <button
                  type="button"
                  class="btn btn-danger-ghost btn-sm ${isConfirmingDelete ? 'is-confirming' : ''}"
                  data-action="delete"
                  data-id="${escapeHtml(item.id)}"
                >
                  ${isConfirmingDelete ? '确认删除？' : '删除'}
                </button>
              </div>
            `
                : ''
            }
          </div>
        </article>
      `;
    })
    .join('');
}

function renderWorkshop() {
  updateStats();
  renderCategoryTabs();
  renderPromptCards();
}

/* Builder */
function renderBuilderGroups() {
  const isImage = state.builderMode === 'image';
  const groups = isImage ? IMAGE_BUILDER_GROUPS : MUSIC_BUILDER_GROUPS;
  const selection = isImage ? state.imageSelection : state.musicSelection;

  el.modeImageBtn.classList.toggle('is-active', isImage);
  el.modeImageBtn.setAttribute('aria-selected', String(isImage));
  el.modeMusicBtn.classList.toggle('is-active', !isImage);
  el.modeMusicBtn.setAttribute('aria-selected', String(!isImage));

  el.builderPrimaryLabel.textContent = isImage ? '画面主体 / 修改意图' : '歌曲主题与情绪关键词';
  el.builderPrimaryInput.placeholder = isImage
    ? '例如：窗边看雨的小橘猫，手旁放着一杯温热乌龙茶'
    : '例如：雨停后的傍晚巷口，带着一点温柔与重新出发的期待';
  el.bilingualRow.hidden = !isImage;

  el.builderGroups.innerHTML = groups
    .map((group) => {
      const current = selection[group.id];
      const chipsHtml = group.options
        .map((opt) => {
          const selected = group.multi
            ? Array.isArray(current) && current.includes(opt.id)
            : current === opt.id;
          return `
            <button
              type="button"
              class="chip-btn ${selected ? 'is-selected' : ''}"
              data-group="${group.id}"
              data-option="${opt.id}"
              data-multi="${group.multi}"
              aria-pressed="${selected}"
            >
              ${escapeHtml(opt.zh)}
            </button>
          `;
        })
        .join('');

      return `
        <div class="chip-group">
          <p class="chip-group-label">${escapeHtml(group.label)}</p>
          <div class="chip-list">${chipsHtml}</div>
        </div>
      `;
    })
    .join('');
}

function syncBuilderOutput() {
  const text =
    state.builderMode === 'image'
      ? assembleImagePrompt({
          subject: state.builderPrimary,
          ...state.imageSelection,
          bilingual: state.bilingual,
        })
      : assembleMusicPrompt({
          theme: state.builderPrimary,
          ...state.musicSelection,
        });

  el.builderOutput.value = text;
  updateBuilderCharCount();
}

function updateBuilderCharCount() {
  el.builderCharCount.textContent = `${el.builderOutput.value.length} 字`;
}

function setBuilderMode(mode) {
  state.builderMode = mode === 'music' ? 'music' : 'image';
  renderBuilderGroups();
  syncBuilderOutput();
}

/* Modal */
function openPromptModal(options = {}) {
  const { prompt = null, prefillContent = '', prefillCategory = 'image' } = options;
  el.modalError.hidden = true;
  el.modalError.textContent = '';

  if (prompt) {
    el.modalTitle.textContent = '编辑本地提示词';
    el.promptIdInput.value = prompt.id;
    el.promptTitleInput.value = prompt.title;
    el.promptCategoryInput.value = prompt.category;
    el.promptNoteInput.value = prompt.note || '';
    el.promptTagsInput.value = (prompt.tags || []).join(', ');
    el.promptContentInput.value = prompt.content;
  } else {
    el.modalTitle.textContent = '新建本地提示词';
    el.promptIdInput.value = '';
    el.promptTitleInput.value = '';
    el.promptCategoryInput.value = prefillCategory;
    el.promptNoteInput.value = '';
    el.promptTagsInput.value = '';
    el.promptContentInput.value = prefillContent;
  }

  el.modal.hidden = false;
  window.setTimeout(() => el.promptTitleInput.focus(), 20);
}

function closePromptModal() {
  el.modal.hidden = true;
}

/* Theme */
function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  saveTheme(theme);
}

function bindEvents() {
  // Theme toggle
  el.themeToggle.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme') || loadTheme();
    const next = current === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    showToast(next === 'dark' ? '已切换至深色暗夜模式' : '已切换至极简浅色模式');
  });

  // Category tabs
  el.categoryTabs.addEventListener('click', (event) => {
    const btn = event.target.closest('[data-category]');
    if (!btn) return;
    state.category = btn.dataset.category;
    state.pendingDeleteId = null;
    renderWorkshop();
  });

  // Search
  el.searchInput.addEventListener('input', (event) => {
    state.query = event.target.value;
    state.pendingDeleteId = null;
    renderPromptCards();
  });

  el.resetFilterBtn.addEventListener('click', () => {
    state.category = 'all';
    state.query = '';
    el.searchInput.value = '';
    renderWorkshop();
  });

  // Card delegation
  el.promptGrid.addEventListener('click', async (event) => {
    const btn = event.target.closest('[data-action]');
    if (!btn) return;
    const { action, id } = btn.dataset;
    const prompt = getAllPrompts().find((p) => p.id === id);
    if (!prompt) return;

    if (action === 'copy') {
      const ok = await copyText(prompt.content);
      if (ok) {
        const original = btn.textContent;
        btn.textContent = '已复制 ✓';
        showToast(`已复制「${prompt.title}」`);
        window.setTimeout(() => {
          btn.textContent = original;
        }, 1400);
      } else {
        showToast('复制失败，请手动选中文本复制');
      }
      return;
    }

    if (action === 'favorite') {
      if (state.favorites.has(id)) {
        state.favorites.delete(id);
        showToast('已移出收藏');
      } else {
        state.favorites.add(id);
        showToast('已加入本地收藏');
      }
      saveFavorites(state.favorites);
      renderWorkshop();
      return;
    }

    if (action === 'load-builder') {
      const targetMode = prompt.category === 'music' ? 'music' : 'image';
      setBuilderMode(targetMode);
      el.builderOutput.value = prompt.content;
      updateBuilderCharCount();
      document.getElementById('builder').scrollIntoView({ behavior: 'smooth' });
      showToast(`已载入「${prompt.title}」，可直接微调`);
      return;
    }

    if (action === 'edit' && prompt.custom) {
      openPromptModal({ prompt });
      return;
    }

    if (action === 'delete' && prompt.custom) {
      if (state.pendingDeleteId !== id) {
        state.pendingDeleteId = id;
        renderPromptCards();
        return;
      }
      state.customPrompts = state.customPrompts.filter((p) => p.id !== id);
      state.favorites.delete(id);
      state.pendingDeleteId = null;
      saveCustomPrompts(state.customPrompts);
      saveFavorites(state.favorites);
      renderWorkshop();
      showToast('已删除该本地提示词');
    }
  });

  // Modal controls
  el.openAddModalBtn.addEventListener('click', () => openPromptModal());
  el.closeModalBtn.addEventListener('click', closePromptModal);
  el.cancelModalBtn.addEventListener('click', closePromptModal);
  el.modal.addEventListener('click', (event) => {
    if (event.target === el.modal) closePromptModal();
  });

  el.promptForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const editingId = el.promptIdInput.value.trim();
    const result = normalizePromptDraft({
      id: editingId || undefined,
      title: el.promptTitleInput.value,
      category: el.promptCategoryInput.value,
      note: el.promptNoteInput.value,
      tags: el.promptTagsInput.value,
      content: el.promptContentInput.value,
    });

    if (!result.ok) {
      el.modalError.textContent = result.error;
      el.modalError.hidden = false;
      return;
    }

    if (editingId) {
      state.customPrompts = state.customPrompts.map((item) =>
        item.id === editingId ? result.prompt : item
      );
      showToast('本地提示词已更新');
    } else {
      state.customPrompts = [result.prompt, ...state.customPrompts];
      showToast('已保存到你的浏览器本地卡片库');
    }

    saveCustomPrompts(state.customPrompts);
    closePromptModal();
    renderWorkshop();
  });

  // Backup export & import
  el.exportBtn.addEventListener('click', () => {
    downloadBackupJson(state.customPrompts, state.favorites);
    showToast('备份 JSON 已开始下载');
  });

  el.importInput.addEventListener('change', async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    try {
      const text = await file.text();
      const result = validateImportPayload(text);
      if (!result.ok) {
        showToast(result.error);
        return;
      }

      const existingMap = new Map(state.customPrompts.map((p) => [p.id, p]));
      for (const item of result.prompts) {
        existingMap.set(item.id, item);
      }
      state.customPrompts = [...existingMap.values()];
      for (const favId of result.favorites) {
        state.favorites.add(favId);
      }

      saveCustomPrompts(state.customPrompts);
      saveFavorites(state.favorites);
      renderWorkshop();
      showToast(`导入成功：合并 ${result.prompts.length} 条提示词`);
    } catch {
      showToast('读取备份文件失败，请重试');
    }
  });

  // Builder controls
  el.modeImageBtn.addEventListener('click', () => setBuilderMode('image'));
  el.modeMusicBtn.addEventListener('click', () => setBuilderMode('music'));

  el.builderPrimaryInput.addEventListener('input', (event) => {
    state.builderPrimary = event.target.value;
    syncBuilderOutput();
  });

  el.bilingualToggle.addEventListener('change', (event) => {
    state.bilingual = event.target.checked;
    syncBuilderOutput();
  });

  el.builderGroups.addEventListener('click', (event) => {
    const btn = event.target.closest('.chip-btn');
    if (!btn) return;
    const { group, option, multi } = btn.dataset;
    const target = state.builderMode === 'image' ? state.imageSelection : state.musicSelection;

    if (multi === 'true') {
      const list = Array.isArray(target[group]) ? [...target[group]] : [];
      const idx = list.indexOf(option);
      if (idx >= 0) {
        list.splice(idx, 1);
      } else {
        list.push(option);
      }
      target[group] = list;
    } else {
      target[group] = target[group] === option ? '' : option;
    }

    renderBuilderGroups();
    syncBuilderOutput();
  });

  el.builderOutput.addEventListener('input', updateBuilderCharCount);

  el.copyBuilderBtn.addEventListener('click', async () => {
    const ok = await copyText(el.builderOutput.value);
    showToast(ok ? '已复制拼装好的提示词' : '当前内容为空，先点选几个标签吧');
  });

  el.saveBuilderBtn.addEventListener('click', () => {
    const text = el.builderOutput.value.trim();
    if (!text) {
      showToast('请先拼装或输入一段提示词再保存');
      return;
    }
    openPromptModal({
      prefillContent: text,
      prefillCategory: state.builderMode === 'music' ? 'music' : 'image',
    });
  });

  el.clearBuilderBtn.addEventListener('click', () => {
    state.builderPrimary = '';
    el.builderPrimaryInput.value = '';
    if (state.builderMode === 'image') {
      state.imageSelection = { style: '', lighting: '', camera: '', details: [], negatives: [] };
    } else {
      state.musicSelection = { genre: '', instruments: [], vocal: '', pacing: '' };
    }
    renderBuilderGroups();
    syncBuilderOutput();
    showToast('已清空当前拼装配置');
  });

  // Jump shortcut from projects card
  document.querySelector('[data-jump-music="true"]')?.addEventListener('click', () => {
    setBuilderMode('music');
  });

  // Global keyboard shortcuts
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      if (!el.modal.hidden) {
        closePromptModal();
      } else if (document.activeElement === el.searchInput && el.searchInput.value) {
        state.query = '';
        el.searchInput.value = '';
        renderPromptCards();
      }
      return;
    }

    if (
      event.key === '/' &&
      el.modal.hidden &&
      !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName || '')
    ) {
      event.preventDefault();
      el.searchInput.focus();
    }
  });
}

function init() {
  renderWorkshop();
  renderBuilderGroups();
  syncBuilderOutput();
  bindEvents();
}

init();
