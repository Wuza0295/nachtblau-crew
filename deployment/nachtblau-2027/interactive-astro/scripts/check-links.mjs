import { readdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve('dist');
const htmlFiles = [];
async function walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) await walk(full);
    else if (entry.name.endsWith('.html')) htmlFiles.push(full);
  }
}
await walk(root);
const errors = [];
const external = new Set();
const siteOrigin = 'https://nachtblau-interactive.com';
// These existing applications are preserved in the hosting snapshot.
const hostedPaths = new Set(['/lumina/', '/nightscope/', '/polaris-os/']);
for (const file of htmlFiles) {
  const html = await readFile(file, 'utf8');
  const links = [...html.matchAll(/\b(?:href|src)="([^"]+)"/g)].map((match) => match[1]);
  for (const link of links) {
    if (/^(?:#|mailto:|tel:|data:|javascript:)/i.test(link)) continue;
    let pathname = link;
    let absoluteOnSite = false;
    if (/^https?:\/\//i.test(link)) {
      const url = new URL(link);
      if (url.origin !== siteOrigin) { external.add(url.href.split('#')[0]); continue; }
      absoluteOnSite = true;
      pathname = url.pathname;
    }
    pathname = pathname.split(/[?#]/, 1)[0];
    const relative = decodeURIComponent(pathname).replace(/^\//, '');
    const candidates = pathname.endsWith('/')
      ? [path.join(root, relative, 'index.html')]
      : [path.join(root, relative), path.join(root, relative, 'index.html'), path.join(root, `${relative}.html`), path.join(root, `${relative}.html/index.html`)];
    let exists = false;
    for (const candidate of candidates) {
      try { if ((await stat(candidate)).isFile()) { exists = true; break; } } catch {}
    }
    if (!exists && hostedPaths.has(pathname)) continue;
    if (!exists && absoluteOnSite) external.add(new URL(link).href.split('#')[0]);
    else if (!exists) errors.push(`${path.relative(root, file)} -> ${link}`);
  }
}
console.log(`Checked ${htmlFiles.length} HTML files; found ${external.size} unique external URLs.`);
if (errors.length) {
  console.error('Broken internal links:');
  for (const error of errors) console.error(`  ${error}`);
  process.exitCode = 1;
} else console.log('All internal links and local assets resolve.');

if (process.env.CHECK_EXTERNAL === '1') {
  const failures = [];
  for (const url of external) {
    try {
      let response = await fetch(url, { method: 'HEAD', redirect: 'follow', signal: AbortSignal.timeout(10000) });
      if (!response.ok) response = await fetch(url, { method: 'GET', redirect: 'follow', signal: AbortSignal.timeout(10000) });
      if (!response.ok) failures.push(`${response.status} ${url}`);
    } catch (error) { failures.push(`${error.message} ${url}`); }
  }
  if (failures.length) {
    console.error('External link failures (some hosts reject HEAD requests):');
    for (const failure of failures) console.error(`  ${failure}`);
    process.exitCode = 1;
  } else console.log('All external URLs responded successfully to HEAD requests.');
}
