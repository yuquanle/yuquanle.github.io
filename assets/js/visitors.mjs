// Only the published homepage can send a bodyless visit. No ID, path, or coordinates.
const production = 'https://yuquanle.github.io';
const cooldown = 30 * 60 * 1000;
const key = 'yl-visit-until';
const options = {credentials:'omit', referrerPolicy:'no-referrer', redirect:'error'};

export function canRecord(url, client, until, now) {
  return url.origin === production && ['/', '/index.html'].includes(url.pathname)
    && !client.webdriver && !client.globalPrivacyControl && client.doNotTrack !== '1'
    && !(until > now && until <= now + cooldown);
}

async function request(url, method) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4500);
  try {
    const response = await fetch(url, {...options, method, signal:controller.signal});
    if (!response.ok) throw Error('Statistics unavailable');
    if (method === 'GET') return await response.json();
  } finally {
    clearTimeout(timer);
  }
}

export function recordVisit(endpoint) {
  if (!endpoint || window.top !== window.self || !canRecord(location, navigator, 0, Date.now())) return;
  let timer;
  function visible() {
    clearTimeout(timer);
    if (document.visibilityState !== 'visible') return;
    timer = setTimeout(() => {
      document.removeEventListener('visibilitychange', visible);
      let until;
      try { until = Number(localStorage.getItem(key)) } catch {}
      const now = Date.now();
      if (!canRecord(location, navigator, until, now)) return;
      // Throttle even if a request fails. Never retry a write automatically.
      try { localStorage.setItem(key, String(now + cooldown)) } catch {}
      request(endpoint, 'POST').catch(() => {});
    }, 1500);
  }
  document.addEventListener('visibilitychange', visible);
  visible();
}

export function normalizeStats(data, labels) {
  const {total, counts, updated} = data;
  if (!Number.isSafeInteger(total) || total < 0 || !counts || typeof counts !== 'object'
      || Array.isArray(counts) || (total === 0 ? updated !== null : !/^\d{4}-\d{2}-\d{2}$/.test(updated)))
    throw Error('Invalid aggregate');
  const points = [];
  let sum = 0;
  for (const [region, n] of Object.entries(counts)) {
    if (!/^[A-Z]{2}$/.test(region) || !Number.isSafeInteger(n) || n < 1) throw Error('Invalid region');
    sum += n;
    if (labels[region]) points.push([region,...labels[region],n]);
  }
  if (sum > total) throw Error('Invalid totals');
  return {total, updated, regions:Object.keys(counts).length, points};
}

export async function getVisitors(endpoint) {
  if (location.origin !== production || !endpoint) return null;
  const labels = new URL('../data/region-labels.json', import.meta.url);
  const [data, places] = await Promise.all([request(endpoint,'GET'), request(labels,'GET').catch(() => ({}))]);
  return normalizeStats(data, places);
}
