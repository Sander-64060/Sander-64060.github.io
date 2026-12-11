import {
  FORTUNES,
  GALLERY_CATEGORIES,
  GALLERY_ITEMS,
  ORIGINALS,
  TRACKS,
} from './data.js';
import {
  countByCategory,
  escapeHtml,
  filterGalleryItems,
  formatFortuneShareText,
  formatTime,
  getCircularIndex,
  pickRandomItem,
} from './core.js';
import {
  loadDrawCount,
  loadTheme,
  saveDrawCount,
  saveTheme,
} from './storage.js';
import { createFireworksController } from './fireworks.js';

const ALL_LIGHTBOX_ITEMS = [...ORIGINALS, ...GALLERY_ITEMS];

const state = {
  trackIndex: 0,
  miniVisible: false,
  galleryCategory: 'all',
  lightboxList: ALL_LIGHTBOX_ITEMS,
  lightboxIndex: -1,
  lastFortuneId: null,
  lastBlindBoxId: null,
  drawCount: loadDrawCount(),
};

const el = {
  themeToggle: document.getElementById('themeToggle'),
  heroPlayBtn: document.getElementById('heroPlayBtn'),
  heroFramePlayBtn: document.getElementById('heroFramePlayBtn'),
  ambientBrowseBtn: document.getElementById('ambientBrowseBtn'),
  cinemaVideo: document.getElementById('cinemaVideo'),
  cinemaNowTitle: document.getElementById('cinemaNowTitle'),
  cinemaNowGenre: document.getElementById('cinemaNowGenre'),
  trackList: document.getElementById('trackList'),
  trackQuote: document.getElementById('trackQuote'),
  trackNote: document.getElementById('trackNote'),
  originalsShowcase: document.getElementById('originalsShowcase'),
  galleryTabs: document.getElementById('galleryTabs'),
  galleryGrid: document.getElementById('galleryGrid'),
  drawCountBadge: document.getElementById('drawCountBadge'),
  drawFortuneBtn: document.getElementById('drawFortuneBtn'),
  randomBoxBtn: document.getElementById('randomBoxBtn'),
  fortuneCard: document.getElementById('fortuneCard'),
  miniPlayer: document.getElementById('miniPlayer'),
  miniProgressTrack: document.getElementById('miniProgressTrack'),
  miniProgressFill: document.getElementById('miniProgressFill'),
  miniCover: document.getElementById('miniCover'),
  miniTitle: document.getElementById('miniTitle'),
  miniTime: document.getElementById('miniTime'),
  miniPrevBtn: document.getElementById('miniPrevBtn'),
  miniPlayBtn: document.getElementById('miniPlayBtn'),
  miniPlayIcon: document.getElementById('miniPlayIcon'),
  miniNextBtn: document.getElementById('miniNextBtn'),
  miniCloseBtn: document.getElementById('miniCloseBtn'),
  lightbox: document.getElementById('lightbox'),
  lightboxBadge: document.getElementById('lightboxBadge'),
  lightboxTitle: document.getElementById('lightboxTitle'),
  lightboxImg: document.getElementById('lightboxImg'),
  lightboxCaption: document.getElementById('lightboxCaption'),
  lightboxDownload: document.getElementById('lightboxDownload'),
  lightboxClose: document.getElementById('lightboxClose'),
  lightboxPrev: document.getElementById('lightboxPrev'),
  lightboxNext: document.getElementById('lightboxNext'),
  fireworksCanvas: document.getElementById('fireworksCanvas'),
  toast: document.getElementById('toast'),
};

const fireworks = createFireworksController(el.fireworksCanvas);
let toastTimer = null;

function showToast(message) {
  el.toast.textContent = message;
  el.toast.hidden = false;
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    el.toast.hidden = true;
  }, 2500);
}

async function copyText(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // fallback below
  }

  const helper = document.createElement('textarea');
  helper.value = text;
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

/* Cinema & Mini Player */
function showMiniPlayer(visible) {
  state.miniVisible = visible;
  el.miniPlayer.hidden = !visible;
  document.body.classList.toggle('has-mini-player', visible);
}

function updateMiniPlayIcon(isPlaying) {
  el.miniCover.classList.toggle('is-spinning', isPlaying);
  el.miniPlayIcon.innerHTML = isPlaying
    ? '<rect x="6" y="4" width="4" height="16"></rect><rect x="14" y="4" width="4" height="16"></rect>'
    : '<polygon points="6 4 20 12 6 20 6 4"></polygon>';
}

function renderTrackList() {
  const active = TRACKS[state.trackIndex];
  const isPlaying = !el.cinemaVideo.paused && !el.cinemaVideo.ended;

  el.cinemaNowTitle.textContent = `${active.number} · ${active.title}`;
  el.cinemaNowGenre.textContent = active.genre;
  el.trackQuote.textContent = active.highlight;
  el.trackNote.textContent = active.note;

  el.miniCover.src = active.poster;
  el.miniTitle.textContent = `${active.title} · ${active.subtitle}`;

  el.trackList.innerHTML = TRACKS.map((track, idx) => {
    const selected = idx === state.trackIndex;
    const statusText = selected ? (isPlaying ? '播放中' : '当前选中') : '点击播放';
    return `
      <button type="button" class="track-card ${selected ? 'is-active' : ''}" data-track-index="${idx}">
        <img src="${escapeHtml(track.poster)}" alt="${escapeHtml(track.title)}" class="track-thumb" />
        <div class="track-info">
          <div class="track-row">
            <span class="track-num">${escapeHtml(track.number)}</span>
            <span class="track-title">${escapeHtml(track.title)}</span>
          </div>
          <div class="track-sub">${escapeHtml(track.genre)}</div>
        </div>
        <span class="track-status">${statusText}</span>
      </button>
    `;
  }).join('');
}

function selectTrack(index, autoplay = true) {
  const safeIndex = getCircularIndex(index, 0, TRACKS.length);
  const track = TRACKS[safeIndex];
  const changed = safeIndex !== state.trackIndex;
  state.trackIndex = safeIndex;

  if (changed || !el.cinemaVideo.getAttribute('src')) {
    el.cinemaVideo.poster = track.poster;
    el.cinemaVideo.src = track.src;
    el.cinemaVideo.load();
  }

  renderTrackList();

  if (autoplay) {
    showMiniPlayer(true);
    const playPromise = el.cinemaVideo.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        showToast('请点一下放映区播放键开启声音');
      });
    }
  }
}

/* Originals Showcase */
function renderOriginals() {
  el.originalsShowcase.innerHTML = ORIGINALS.map((item, idx) => `
    <figure class="original-card ${item.aspect === 'wide' ? 'is-wide' : ''}">
      <button
        type="button"
        class="original-media-btn"
        data-open-lightbox="originals"
        data-item-id="${escapeHtml(item.id)}"
        aria-label="放大查看 ${escapeHtml(item.title)}"
      >
        <img
          src="${escapeHtml(item.src)}"
          alt="${escapeHtml(item.title)}"
          width="${item.width}"
          height="${item.height}"
          loading="${idx === 0 ? 'eager' : 'lazy'}"
        />
      </button>
      <figcaption class="original-plaque">
        <div>
          <span class="plaque-index">NO. 0${idx + 1} · SCARLET ORIGINAL</span>
          <h3 class="plaque-title">${escapeHtml(item.title)}</h3>
          <p class="plaque-caption">${escapeHtml(item.caption)}</p>
        </div>
        <a href="${escapeHtml(item.src)}" download="${escapeHtml(item.downloadName)}" class="btn btn-secondary btn-sm">
          高清保存
        </a>
      </figcaption>
    </figure>
  `).join('');
}

/* Curated Gallery */
function renderGalleryTabs() {
  const counts = countByCategory(GALLERY_ITEMS, GALLERY_CATEGORIES);
  el.galleryTabs.innerHTML = GALLERY_CATEGORIES.map((cat) => {
    const active = state.galleryCategory === cat.id;
    return `
      <button
        type="button"
        role="tab"
        aria-selected="${active}"
        class="filter-pill ${active ? 'is-active' : ''}"
        data-gallery-category="${cat.id}"
      >
        <span>${escapeHtml(cat.label)}</span>
        <span class="filter-count">${counts[cat.id] ?? 0}</span>
      </button>
    `;
  }).join('');
}

function renderGalleryGrid() {
  const items = filterGalleryItems(GALLERY_ITEMS, state.galleryCategory);
  el.galleryGrid.classList.toggle('is-avatar-mode', state.galleryCategory === 'avatar');

  el.galleryGrid.innerHTML = items
    .map((item) => {
      const isAvatar = item.type === 'avatar';
      return `
        <article class="gallery-card ${isAvatar ? 'is-avatar' : ''}">
          <button
            type="button"
            class="gallery-thumb-btn"
            data-open-lightbox="gallery"
            data-item-id="${escapeHtml(item.id)}"
            aria-label="全屏查看 ${escapeHtml(item.title)}"
          >
            <img
              src="${escapeHtml(item.src)}"
              alt="${escapeHtml(item.title)}"
              width="${item.width}"
              height="${item.height}"
              loading="lazy"
            />
            <span class="gallery-cat-tag">${escapeHtml(item.categoryLabel)}</span>
          </button>

          <div class="gallery-body">
            <h3 class="gallery-title">${escapeHtml(item.title)}</h3>
            <p class="gallery-caption">${escapeHtml(item.caption)}</p>
            <div class="gallery-footer">
              <button
                type="button"
                class="gallery-link-btn"
                data-open-lightbox="gallery"
                data-item-id="${escapeHtml(item.id)}"
              >
                查看大图
              </button>
              <a
                href="${escapeHtml(item.src)}"
                download="${escapeHtml(item.downloadName)}"
                class="gallery-dl-link"
              >
                ${isAvatar ? '存为头像' : '保存壁纸'}
              </a>
            </div>
          </div>
        </article>
      `;
    })
    .join('');
}

/* Lightbox */
function renderLightbox() {
  const item = state.lightboxList[state.lightboxIndex];
  if (!item) return;

  el.lightboxBadge.textContent = item.categoryLabel || 'Scarlet 馆藏';
  el.lightboxTitle.textContent = item.title;
  el.lightboxImg.src = item.src;
  el.lightboxImg.alt = item.title;
  el.lightboxCaption.textContent = item.caption || '';
  el.lightboxDownload.href = item.src;
  el.lightboxDownload.setAttribute('download', item.downloadName || 'scarlet-art.jpg');
}

function openLightboxById(itemId, scope = 'all') {
  let list = ALL_LIGHTBOX_ITEMS;
  if (scope === 'originals') {
    list = ORIGINALS;
  } else if (scope === 'gallery') {
    list = filterGalleryItems(GALLERY_ITEMS, state.galleryCategory);
  }

  const idx = list.findIndex((item) => item.id === itemId);
  if (idx < 0) return;

  state.lightboxList = list;
  state.lightboxIndex = idx;
  renderLightbox();
  el.lightbox.hidden = false;
  document.body.style.overflow = 'hidden';
}

function openSingleLightbox(customItem) {
  state.lightboxList = [customItem];
  state.lightboxIndex = 0;
  renderLightbox();
  el.lightbox.hidden = false;
  document.body.style.overflow = 'hidden';
}

function closeLightbox() {
  el.lightbox.hidden = true;
  document.body.style.overflow = '';
}

function stepLightbox(delta) {
  if (el.lightbox.hidden || state.lightboxList.length <= 1) return;
  state.lightboxIndex = getCircularIndex(state.lightboxIndex, delta, state.lightboxList.length);
  renderLightbox();
}

/* 2027 Fortune & Blind Box */
function updateDrawCountUI() {
  el.drawCountBadge.textContent = `已摇签 ${state.drawCount} 次`;
}

function animateFortuneCard() {
  el.fortuneCard.classList.remove('is-shaking');
  // force reflow to restart animation cleanly
  void el.fortuneCard.offsetWidth;
  el.fortuneCard.classList.add('is-shaking');
}

function renderFortuneResult(fortune) {
  el.fortuneCard.classList.remove('is-idle');
  el.fortuneCard.innerHTML = `
    <div class="fortune-result">
      <div>
        <span class="fortune-rank">${escapeHtml(fortune.rank)}</span>
        <h4 class="fortune-keyword">${escapeHtml(fortune.keyword)}</h4>
        <p class="fortune-poem">${escapeHtml(fortune.poem)}</p>
        <p class="fortune-advice">${escapeHtml(fortune.advice)}</p>
        <div class="fortune-actions">
          <a href="${escapeHtml(fortune.image)}" download="${escapeHtml(fortune.downloadName)}" class="btn btn-primary btn-sm">
            保存这张好运图
          </a>
          <button type="button" class="btn btn-gold btn-sm" id="copyFortuneBtn">
            复制签文发朋友
          </button>
          <button type="button" class="btn btn-ghost btn-sm" id="redrawFortuneBtn">
            再摇一签
          </button>
        </div>
      </div>

      <figure class="fortune-gift-card">
        <button type="button" class="fortune-gift-btn" id="previewGiftBtn" aria-label="点击放大查看附赠好运图">
          <img src="${escapeHtml(fortune.image)}" alt="${escapeHtml(fortune.giftLabel)}" />
        </button>
        <figcaption class="fortune-gift-label">${escapeHtml(fortune.giftLabel)}</figcaption>
      </figure>
    </div>
  `;

  document.getElementById('copyFortuneBtn')?.addEventListener('click', async () => {
    const ok = await copyText(formatFortuneShareText(fortune));
    showToast(ok ? '签文已复制，快发给朋友沾沾喜气吧' : '复制失败，可以手动选中文字');
  });

  document.getElementById('redrawFortuneBtn')?.addEventListener('click', drawFortune);

  document.getElementById('previewGiftBtn')?.addEventListener('click', () => {
    openSingleLightbox({
      title: `${fortune.rank} · ${fortune.keyword}`,
      categoryLabel: '2027 新春签赠图',
      src: fortune.image,
      downloadName: fortune.downloadName,
      caption: fortune.poem,
    });
  });
}

function renderBlindBoxResult(item) {
  const isAvatar = item.type === 'avatar';
  el.fortuneCard.classList.remove('is-idle');
  el.fortuneCard.innerHTML = `
    <div class="fortune-result">
      <div>
        <span class="fortune-rank">新春盲盒 · ${escapeHtml(item.categoryLabel)}</span>
        <h4 class="fortune-keyword">${escapeHtml(item.title)}</h4>
        <p class="fortune-poem">${escapeHtml(item.caption)}</p>
        <p class="fortune-advice">盲盒已拆开！如果正好戳中你的审美，点下方直接把这张${isAvatar ? '新年头像' : '高清壁纸'}带走吧。</p>
        <div class="fortune-actions">
          <a href="${escapeHtml(item.src)}" download="${escapeHtml(item.downloadName)}" class="btn btn-primary btn-sm">
            ${isAvatar ? '存为新年头像' : '保存高清壁纸'}
          </a>
          <button type="button" class="btn btn-gold btn-sm" id="rerollBoxBtn">
            再拆一个盲盒
          </button>
        </div>
      </div>

      <figure class="fortune-gift-card">
        <button type="button" class="fortune-gift-btn" id="previewBoxBtn" aria-label="点击放大查看盲盒图片">
          <img src="${escapeHtml(item.src)}" alt="${escapeHtml(item.title)}" />
        </button>
        <figcaption class="fortune-gift-label">${escapeHtml(item.categoryLabel)} · 点击看大图</figcaption>
      </figure>
    </div>
  `;

  document.getElementById('rerollBoxBtn')?.addEventListener('click', drawBlindBox);
  document.getElementById('previewBoxBtn')?.addEventListener('click', () => {
    openSingleLightbox(item);
  });
}

function drawFortune() {
  const picked = pickRandomItem(FORTUNES, state.lastFortuneId);
  if (!picked) return;
  state.lastFortuneId = picked.id;
  state.drawCount += 1;
  saveDrawCount(state.drawCount);
  updateDrawCountUI();
  renderFortuneResult(picked);
  animateFortuneCard();
  fireworks.burst();
  showToast(`抽中「${picked.rank} · ${picked.keyword}」`);
}

function drawBlindBox() {
  const picked = pickRandomItem(GALLERY_ITEMS, state.lastBlindBoxId);
  if (!picked) return;
  state.lastBlindBoxId = picked.id;
  renderBlindBoxResult(picked);
  animateFortuneCard();
  fireworks.burst();
  showToast(`盲盒解锁：${picked.title}`);
}

/* Events */
function bindEvents() {
  // Theme toggle
  el.themeToggle.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme') || loadTheme();
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    saveTheme(next);
    showToast(next === 'dark' ? '已切回暗夜绯红电影馆' : '已切换至暖宣纸美术馆');
  });

  // Hero playback actions
  const launchAlleyFireworks = () => {
    document.getElementById('cinema').scrollIntoView({ behavior: 'smooth' });
    selectTrack(0, true);
  };
  el.heroPlayBtn.addEventListener('click', launchAlleyFireworks);
  el.heroFramePlayBtn.addEventListener('click', launchAlleyFireworks);

  el.ambientBrowseBtn.addEventListener('click', () => {
    if (el.cinemaVideo.paused) {
      selectTrack(state.trackIndex, true);
    } else {
      showMiniPlayer(true);
    }
    document.getElementById('originals').scrollIntoView({ behavior: 'smooth' });
    showToast('已开启背景续播，慢慢逛展吧');
  });

  // Track selection
  el.trackList.addEventListener('click', (event) => {
    const btn = event.target.closest('[data-track-index]');
    if (!btn) return;
    const idx = Number.parseInt(btn.dataset.trackIndex, 10);
    if (idx === state.trackIndex) {
      if (el.cinemaVideo.paused) {
        selectTrack(idx, true);
      } else {
        el.cinemaVideo.pause();
      }
      return;
    }
    selectTrack(idx, true);
  });

  // Sync video events with mini player & track list
  el.cinemaVideo.addEventListener('play', () => {
    showMiniPlayer(true);
    updateMiniPlayIcon(true);
    renderTrackList();
  });

  el.cinemaVideo.addEventListener('pause', () => {
    updateMiniPlayIcon(false);
    renderTrackList();
  });

  el.cinemaVideo.addEventListener('ended', () => {
    const nextIdx = getCircularIndex(state.trackIndex, 1, TRACKS.length);
    selectTrack(nextIdx, true);
    showToast(`自动续播下一首：《${TRACKS[nextIdx].title}》`);
  });

  el.cinemaVideo.addEventListener('timeupdate', () => {
    const cur = el.cinemaVideo.currentTime || 0;
    const dur = el.cinemaVideo.duration || 0;
    el.miniTime.textContent = `${formatTime(cur)} / ${formatTime(dur)}`;
    const pct = dur > 0 ? Math.min(100, (cur / dur) * 100) : 0;
    el.miniProgressFill.style.width = `${pct}%`;
  });

  // Mini player controls
  el.miniPlayBtn.addEventListener('click', () => {
    if (el.cinemaVideo.paused) {
      el.cinemaVideo.play().catch(() => showToast('请点一下播放键开启声音'));
    } else {
      el.cinemaVideo.pause();
    }
  });

  el.miniPrevBtn.addEventListener('click', () => {
    selectTrack(getCircularIndex(state.trackIndex, -1, TRACKS.length), true);
  });

  el.miniNextBtn.addEventListener('click', () => {
    selectTrack(getCircularIndex(state.trackIndex, 1, TRACKS.length), true);
  });

  el.miniCloseBtn.addEventListener('click', () => {
    el.cinemaVideo.pause();
    showMiniPlayer(false);
  });

  el.miniProgressTrack.addEventListener('click', (event) => {
    const dur = el.cinemaVideo.duration;
    if (!Number.isFinite(dur) || dur <= 0) return;
    const rect = el.miniProgressTrack.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
    el.cinemaVideo.currentTime = dur * ratio;
  });

  // Gallery tabs
  el.galleryTabs.addEventListener('click', (event) => {
    const btn = event.target.closest('[data-gallery-category]');
    if (!btn) return;
    state.galleryCategory = btn.dataset.galleryCategory;
    renderGalleryTabs();
    renderGalleryGrid();
  });

  // Lightbox triggers
  document.addEventListener('click', (event) => {
    const trigger = event.target.closest('[data-open-lightbox]');
    if (!trigger) return;
    openLightboxById(trigger.dataset.itemId, trigger.dataset.openLightbox);
  });

  el.lightboxClose.addEventListener('click', closeLightbox);
  el.lightboxPrev.addEventListener('click', () => stepLightbox(-1));
  el.lightboxNext.addEventListener('click', () => stepLightbox(1));
  el.lightbox.addEventListener('click', (event) => {
    if (event.target === el.lightbox || event.target.classList.contains('lightbox-stage')) {
      closeLightbox();
    }
  });

  // Fortune actions
  el.drawFortuneBtn.addEventListener('click', drawFortune);
  el.randomBoxBtn.addEventListener('click', drawBlindBox);

  // Keyboard shortcuts
  document.addEventListener('keydown', (event) => {
    if (el.lightbox.hidden) return;
    if (event.key === 'Escape') closeLightbox();
    if (event.key === 'ArrowLeft') stepLightbox(-1);
    if (event.key === 'ArrowRight') stepLightbox(1);
  });
}

function init() {
  renderTrackList();
  renderOriginals();
  renderGalleryTabs();
  renderGalleryGrid();
  updateDrawCountUI();
  bindEvents();
}

init();
