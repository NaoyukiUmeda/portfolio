import test from 'node:test';
import assert from 'node:assert/strict';
const api = await import('../../tools/card/content.mjs').catch(() => ({}));
const render = await import('../../tools/card/render.mjs').catch(() => ({}));
test('preview renders the supplied LINE contact', async () => {
  assert.equal(typeof api.loadContent, 'function');
  const content = await api.loadContent({mode:'preview'});
  assert.equal(content.profile.nameJa, '梅田尚亨');
  assert.equal(content.contacts.lineUrl, 'https://line.me/ti/p/J4pQMYIcD2');
  assert.equal(content.contacts.instagramUrl, 'https://www.instagram.com/nao_thingsinlife/');
  const html = render.renderCard(content);
  assert.equal((html.match(/aria-label="LINEでつながる"/g) || []).length, 2);
  assert.ok(html.includes('つくりたいものを相談する'));
  assert.doesNotMatch(html, /LINEは準備中/);
  assert.doesNotMatch(html, /href="#"/);
});
test('production rejects preview media and missing launch information', async () => {
  assert.equal(typeof api.loadContent, 'function');
  const content = await api.loadContent({mode:'preview'});
  content.contacts.lineUrl = null;
  const result = api.validateContent(content, {mode:'production'});
  assert.ok(result.errors.some(x => x.includes('LINE')));
  assert.ok(result.errors.some(x => x.includes('仮素材')));
});
test('unsafe links are rejected and arbitrary text is escaped', async () => {
  assert.equal(typeof api.loadContent, 'function');
  const content = await api.loadContent({mode:'preview'});
  content.contacts.instagramUrl = 'javascript:alert(1)';
  assert.ok(api.validateContent(content,{mode:'preview'}).errors.length);
  content.contacts.instagramUrl = 'https://www.instagram.com/nao_thingsinlife/';
  content.profile.motto = '<script>alert(1)</script>';
  const html=render.renderCard(content);
  assert.ok(html.includes('&lt;script&gt;'));
  assert.ok(!html.includes('<script>alert(1)</script>'));
});
test('all service summaries and works exist without client-side rendering', async () => {
  assert.equal(typeof api.loadContent, 'function');
  const html=render.renderCard(await api.loadContent({mode:'preview'}));
  for(const label of ['GOLMORE','クリエイティブ','健康・腸活','ゴルフ','ダーツ','ボウリング']) assert.ok(html.includes(label));
  assert.ok(html.includes('<details'));
  assert.ok(html.includes('id="card-media-dialog"'));
  assert.ok(!html.includes('<iframe'));
});
