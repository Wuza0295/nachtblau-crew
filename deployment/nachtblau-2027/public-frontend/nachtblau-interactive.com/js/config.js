const isLocalDev =
  location.hostname === 'localhost' || location.hostname === '127.0.0.1';

export function apiUrl(endpoint) {
  return isLocalDev ? `/api/${endpoint}` : `/api/${endpoint}.php`;
}

let siteConfig = null;

export async function loadSiteConfig() {
  if (siteConfig) return siteConfig;
  try {
    const res = await fetch(apiUrl('config'));
    if (res.ok) siteConfig = await res.json();
  } catch { /* Fallback */ }
  if (!siteConfig) siteConfig = getDefaultConfig();
  return siteConfig;
}

export function getSiteConfig() {
  return siteConfig || getDefaultConfig();
}

function getDefaultConfig() {
  return {
    site: {
      name: 'NachtBlau',
      studio: 'Interactive',
      title: 'NachtBlau Interactive — Lumina: Infinite Frontier',
      description: '',
    },
    maintenance: { enabled: false },
  };
}
