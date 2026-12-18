import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
const root = new URL('../../public-frontend/nachtblau-interactive.com/', import.meta.url);
for (const name of ['index.html','index.htm','datenschutz.html','impressum.html','karriere.html','symbiose.html']) {
  test(name + ' links to the portfolio without an unverified countdown', async () => {
    const html = await readFile(new URL(name, root), 'utf8');
    assert.match(html, /aria-label="Projektübersicht"/);
    assert.match(html, /href="\/projekte\/"/);
    assert.doesNotMatch(html, /id="release-bar"|01\. Januar 2027|Early Access 2027/);
  });
}
