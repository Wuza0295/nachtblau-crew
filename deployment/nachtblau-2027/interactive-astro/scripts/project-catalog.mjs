import { readFile, writeFile } from 'node:fs/promises';
const input = new URL('../src/data/inventory.json', import.meta.url);
const output = new URL('../../public-frontend/nachtblau-interactive.com/js/project-catalog.js', import.meta.url);
const items = JSON.parse(await readFile(input, 'utf8'));
const publicItems = items.map(p => Object.fromEntries(['slug','name','status','category','development','published'].map(k => [k,p[k]])));
const content = '// Generated from interactive-astro/src/data/inventory.json.\nexport const projects = ' + JSON.stringify(publicItems, null, 2) + ';\n';
if (process.argv.includes('--check')) {
  if (await readFile(output, 'utf8') !== content) throw Error('Project catalog is out of sync');
} else await writeFile(output, content);
