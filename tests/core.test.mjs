import test from 'node:test';
import assert from 'node:assert/strict';

import {
  FORTUNES,
  GALLERY_CATEGORIES,
  GALLERY_ITEMS,
  ORIGINALS,
  PORTAL_LINKS,
  TRACKS,
} from '../js/data.js';
import {
  countByCategory,
  escapeHtml,
  filterGalleryItems,
  formatFortuneShareText,
  formatTime,
  getCircularIndex,
  partitionGalleryByType,
  pickRandomItem,
} from '../js/core.js';

test('curated datasets align cleanly into full 3-column rows and include portal slots', () => {
  assert.equal(TRACKS.length, 2);
  assert.equal(ORIGINALS.length, 3);
  assert.equal(GALLERY_ITEMS.length, 24);
  assert.equal(FORTUNES.length, 8);
  assert.ok(PORTAL_LINKS.length >= 4);

  const { wallpapers, avatars } = partitionGalleryByType(GALLERY_ITEMS);
  assert.equal(wallpapers.length, 15);
  assert.equal(wallpapers.length % 3, 0);
  assert.equal(avatars.length, 9);
  assert.equal(avatars.length % 3, 0);
});

test('filterGalleryItems and countByCategory work accurately', () => {
  const counts = countByCategory(GALLERY_ITEMS, GALLERY_CATEGORIES);
  assert.equal(counts.all, 24);
  assert.equal(counts.guoman, 4);
  assert.equal(counts.anime, 3);
  assert.equal(counts.scenery, 5);
  assert.equal(counts.blessing, 3);
  assert.equal(counts.avatar, 9);

  const avatars = filterGalleryItems(GALLERY_ITEMS, 'avatar');
  assert.equal(avatars.length, 9);
  assert.ok(avatars.every((item) => item.type === 'avatar'));
});

test('pickRandomItem avoids immediate repeat when possible', () => {
  const picked = pickRandomItem(FORTUNES, FORTUNES[0].id, () => 0);
  assert.notEqual(picked.id, FORTUNES[0].id);
  assert.equal(pickRandomItem([]), null);
  assert.equal(pickRandomItem([{ id: 'only' }], 'only').id, 'only');
});

test('formatTime and getCircularIndex handle edge cases cleanly', () => {
  assert.equal(formatTime(0), '00:00');
  assert.equal(formatTime(125.9), '02:05');
  assert.equal(formatTime(NaN), '00:00');
  assert.equal(formatTime(-5), '00:00');

  assert.equal(getCircularIndex(0, -1, 3), 2);
  assert.equal(getCircularIndex(2, 1, 3), 0);
  assert.equal(getCircularIndex(0, 1, 0), -1);
});

test('escapeHtml and formatFortuneShareText produce clean safe output', () => {
  assert.equal(escapeHtml('<img src="x" onerror=\'y\'>&'), '&lt;img src=&quot;x&quot; onerror=&#39;y&#39;&gt;&amp;');
  const share = formatFortuneShareText(FORTUNES[0], 'https://sander-64060.github.io/');
  assert.ok(share.includes('2027 新春好运签'));
  assert.ok(share.includes(FORTUNES[0].keyword));
  assert.ok(share.includes('Scarlet'));
});
