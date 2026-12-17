import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
const projects = JSON.parse(await readFile(new URL('../src/data/inventory.json', import.meta.url), 'utf8'));
test('unique, safe slugs and evidenced classifications', () => {
  assert.equal(new Set(projects.map(p => p.slug)).size, projects.length);
  for (const p of projects) {
    assert.match(p.slug, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    assert.ok(['aktiv','pausiert','eingestellt','abgeschlossen','archiviert','ungeklaert'].includes(p.status));
    for (const key of ['description','activity','published','development','technology','issues','next']) assert.ok(p[key], p.slug + ':' + key);
    assert.equal(new URL(p.website).protocol, 'https:');
  }
});
test('historical versions are not promoted to active releases', () => {
  for (const slug of ['bluepole-grand-prix','iron-front','space-striker-3d','hybrixon']) {
    assert.equal(projects.find(p => p.slug === slug)?.status, 'ungeklaert');
  }
});
