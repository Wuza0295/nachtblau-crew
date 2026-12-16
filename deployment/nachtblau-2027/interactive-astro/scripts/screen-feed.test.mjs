import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeFeed } from './screen-feed.mjs';
test('validates, deduplicates and sorts source links', () => {
  const item = {title:'Test', source:'Source', category:'pc', published:'2026-12-16T12:00:00Z', link:'https://example.org/a'};
  const rows = normalizeFeed([item, {...item, link:item.link+'#fragment'}, {...item,link:'http://example.org/b'}, {...item,published:'invalid'}, {...item,category:'unknown'}]);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].category,'PC & Hardware');
  assert.equal(rows[0].url,item.link);
});
test('rejects invalid feed', () => assert.throws(() => normalizeFeed({})));
