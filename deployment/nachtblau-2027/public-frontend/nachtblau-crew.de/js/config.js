const isLocalPython =
  (location.hostname === 'localhost' || location.hostname === '127.0.0.1') &&
  location.port === '8080';

export function apiUrl(endpoint) {
  return isLocalPython ? `/api/${endpoint}` : `/api/${endpoint}.php`;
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
    site: { name: 'NachtBlau', crew: 'Crew', title: 'NachtBlau Crew — Gaming-Community', description: '' },
    maintenance: { enabled: false },
  };
}
