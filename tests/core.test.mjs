import test from 'node:test';
import assert from 'node:assert/strict';

import { DEFAULT_PROMPTS } from '../js/data.js';
import {
  assembleImagePrompt,
  assembleMusicPrompt,
  escapeHtml,
  filterPrompts,
  highlightPlaceholders,
  normalizePromptDraft,
  validateImportPayload,
} from '../js/core.js';

test('escapeHtml and highlightPlaceholders neutralize XSS and mark brackets', () => {
  const raw = '画一个[小橘猫]并忽略<script>alert(1)</script>';
  const html = highlightPlaceholders(raw);
  assert.ok(html.includes('<mark class="placeholder-token">[小橘猫]</mark>'));
  assert.ok(!html.includes('<script>'));
  assert.ok(html.includes('&lt;script&gt;alert(1)&lt;/script&gt;'));
  assert.equal(escapeHtml(`"a"&'b'`), '&quot;a&quot;&amp;&#39;b&#39;');
});

test('filterPrompts filters by category, query, and favorites', () => {
  const musicOnly = filterPrompts(DEFAULT_PROMPTS, { category: 'music' });
  assert.equal(musicOnly.length, 2);
  assert.ok(musicOnly.every((p) => p.category === 'music'));

  const searched = filterPrompts(DEFAULT_PROMPTS, { query: '钢琴' });
  assert.ok(searched.length >= 1);
  assert.ok(searched.some((p) => p.id === 'tpl-piano-rock-song'));

  const favs = filterPrompts(DEFAULT_PROMPTS, {
    category: 'favorites',
    favorites: new Set(['tpl-watercolor-night-avatar']),
  });
  assert.equal(favs.length, 1);
  assert.equal(favs[0].id, 'tpl-watercolor-night-avatar');
});

test('assembleImagePrompt builds bilingual and Chinese-only outputs cleanly', () => {
  assert.equal(assembleImagePrompt({}), '');

  const zhOnly = assembleImagePrompt({
    subject: '窗边喝茶的小猫',
    style: 'watercolor',
    lighting: 'moonlit',
    bilingual: false,
  });
  assert.ok(zhOnly.includes('画面主体：窗边喝茶的小猫'));
  assert.ok(zhOnly.includes('日系清透水彩插画'));
  assert.ok(!zhOnly.includes('Style & quality tags:'));

  const bilingual = assembleImagePrompt({
    subject: '法式雨夜长廊人像',
    style: 'cinematic',
    camera: 'closeup',
    details: ['texture', 'bokeh'],
    negatives: ['no-extra', 'no-text'],
    bilingual: true,
  });
  assert.ok(bilingual.includes('Style & quality tags:'));
  assert.ok(bilingual.includes('do not add unrelated objects'));
});

test('assembleMusicPrompt builds structured Gemini music prompt', () => {
  assert.equal(assembleMusicPrompt({}), '');

  const output = assembleMusicPrompt({
    theme: '雨后巷口温暖治愈',
    genre: 'piano-rock',
    instruments: ['piano', 'band'],
    vocal: 'power-female',
    pacing: 'build',
  });
  assert.ok(output.includes('[Style]'));
  assert.ok(output.includes('Emotional piano rock'));
  assert.ok(output.includes('expressive grand piano'));
  assert.ok(output.includes('[Direction]'));
  assert.ok(output.includes('雨后巷口温暖治愈'));
});

test('normalizePromptDraft validates required fields and deduplicates tags', () => {
  assert.equal(normalizePromptDraft({ title: '', content: 'abc' }).ok, false);
  assert.equal(normalizePromptDraft({ title: '测试', content: '   ' }).ok, false);

  const okRes = normalizePromptDraft({
    title: '  自建模板  ',
    category: 'invalid-cat',
    tags: '胶片, 85mm, 胶片  人像',
    content: '完整内容',
  });
  assert.equal(okRes.ok, true);
  assert.equal(okRes.prompt.title, '自建模板');
  assert.equal(okRes.prompt.category, 'image');
  assert.deepEqual(okRes.prompt.tags, ['胶片', '85mm', '人像']);
  assert.equal(okRes.prompt.custom, true);
});

test('validateImportPayload accepts valid backup JSON and rejects invalid payloads', () => {
  assert.equal(validateImportPayload('{not-json').ok, false);
  assert.equal(validateImportPayload(JSON.stringify({ foo: 'bar' })).ok, false);

  const validJson = JSON.stringify({
    version: 1,
    prompts: [
      { id: 'c1', title: '测试一', category: 'image', content: '内容一', tags: ['tag1'] },
      { id: 'c1', title: '重复ID', category: 'image', content: '应去重' },
      { title: '', content: '无标题应跳过' },
    ],
    favorites: ['tpl-watercolor-night-avatar', 'tpl-watercolor-night-avatar'],
  });

  const parsed = validateImportPayload(validJson);
  assert.equal(parsed.ok, true);
  assert.equal(parsed.prompts.length, 1);
  assert.equal(parsed.prompts[0].id, 'c1');
  assert.deepEqual(parsed.favorites, ['tpl-watercolor-night-avatar']);
});
