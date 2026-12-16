import { mkdir, readFile, writeFile, unlink } from 'node:fs/promises';
const dir = new URL('../dist/', import.meta.url);
await mkdir(new URL('projekte/', dir), { recursive: true });
const html = (await readFile(new URL('projekte.html', dir), 'utf8'))
  .replaceAll('https://nachtblau-interactive.com/projekte.html', 'https://nachtblau-interactive.com/projekte/');
await writeFile(new URL('projekte/index.html', dir), html);
await unlink(new URL('projekte.html', dir));
for (const name of ['sitemap-0.xml', 'sitemap-index.xml']) {
  const file = new URL(name, dir);
  const xml = (await readFile(file, 'utf8')).replaceAll('https://nachtblau-interactive.com/projekte.html', 'https://nachtblau-interactive.com/projekte/');
  await writeFile(file, xml);
}
