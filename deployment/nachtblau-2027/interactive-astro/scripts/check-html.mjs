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
for (const file of htmlFiles) {
  const html = await readFile(file, 'utf8');
  const relative = path.relative(root, file);
  if (/<meta http-equiv="refresh" content="0;url=\/projekte\/hybrixon.html"/i.test(html)) {
    if (!html.includes('rel="canonical" href="https://nachtblau-interactive.com/projekte/hybrixon.html"') || !html.includes('name="robots" content="noindex"')) errors.push(relative + ': invalid legacy redirect');
    continue;
  }
  const required = [
    ['German document language', /<html\b[^>]*\blang="de"/i],
    ['page title', /<title>[^<]+<\/title>/i],
    ['description metadata', /<meta\b(?=[^>]*\bname="description")(?=[^>]*\bcontent="[^"]+")[^>]*>/i],
    ['canonical URL', /<link\b(?=[^>]*\brel="canonical")(?=[^>]*\bhref="https:\/\/nachtblau-interactive\.com(?:\/[^\"]*)?")[^>]*>/i],
    ['main landmark', /<main\b/i],
    ['navigation landmark', /<nav\b[^>]*aria-label=/i],
    ['skip link to main content', /<a\b[^>]*class="skip-link"[^>]*href="#main-content"/i],
    ['main content target', /<main\b[^>]*id="main-content"/i],
  ];
  for (const [label, pattern] of required) {
    if (!pattern.test(html)) errors.push(`${relative}: missing ${label}`);
  }
  const headingCount = [...html.matchAll(/<h1\b/gi)].length;
  if (headingCount !== 1) errors.push(`${relative}: expected one h1, found ${headingCount}`);
  for (const image of html.matchAll(/<img\b[^>]*>/gi)) {
    if (!/\balt="/i.test(image[0])) errors.push(`${relative}: image is missing alt text`);
  }
  for (const anchor of html.matchAll(/<a\b[^>]*>/gi)) {
    if (/\btarget="_blank"/i.test(anchor[0]) && !/\brel="[^"]*noopener/i.test(anchor[0])) {
      errors.push(`${relative}: target=_blank link is missing rel=noopener`);
    }
  }
  if (/nacht-blau\.de/i.test(html)) errors.push(`${relative}: output references the protected nacht-blau.de site`);
}

const robots = await readFile(path.join(root, 'robots.txt'), 'utf8');
if (!robots.includes('Sitemap: https://nachtblau-interactive.com/sitemap-index.xml')) {
  errors.push('robots.txt: sitemap index URL is missing or incorrect');
}
const sitemap = await readFile(path.join(root, 'sitemap-0.xml'), 'utf8');
const sitemapUrls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
if (sitemapUrls.length !== htmlFiles.length - 1) {
  errors.push(`sitemap-0.xml: expected ${htmlFiles.length - 1} pages, found ${sitemapUrls.length}`);
}
for (const url of sitemapUrls) {
  const parsed = new URL(url);
  if (parsed.origin !== 'https://nachtblau-interactive.com') {
    errors.push(`sitemap-0.xml: unexpected origin ${parsed.origin}`);
    continue;
  }
  const relative = parsed.pathname.endsWith('/') ? decodeURIComponent(parsed.pathname.replace(/^\//, '')) + 'index.html' : decodeURIComponent(parsed.pathname.replace(/^\//, ''));
  const target = path.join(root, relative);
  try {
    if (!(await stat(target)).isFile()) errors.push(`sitemap-0.xml: missing file for ${parsed.pathname}`);
  } catch {
    errors.push(`sitemap-0.xml: missing file for ${parsed.pathname}`);
  }
}

console.log(`Checked ${htmlFiles.length} built pages, metadata, landmarks, headings, image alternatives and sitemap entries.`);
if (errors.length) {
  console.error('HTML quality failures:');
  for (const error of errors) console.error(`  ${error}`);
  process.exitCode = 1;
} else {
  console.log('HTML quality checks passed.');
}
