const categories = { pc:'PC & Hardware', console:'Konsolen', konsolen:'Konsolen', gaming:'Gaming', general:'Gaming', steam:'Gaming' };
export function normalizeFeed(input) {
  if (!Array.isArray(input)) throw new TypeError('Expected a feed array');
  const found = new Map();
  for (const item of input) {
    if (!item || typeof item !== 'object') continue;
    const title = String(item.title ?? '').trim(), source = String(item.source ?? '').trim();
    const category = categories[String(item.category ?? '').toLowerCase()];
    const date = new Date(item.published ?? '');
    let url;
    try { url = new URL(item.link); } catch { continue; }
    if (url.protocol !== 'https:' || !title || !source || !category || !Number.isFinite(date.getTime())) continue;
    url.hash = '';
    if (!found.has(url.href)) found.set(url.href, {title, url:url.href, source, category, published:date.toISOString()});
  }
  return [...found.values()].sort((a,b) => b.published.localeCompare(a.published));
}
