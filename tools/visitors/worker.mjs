// A counter per region, stored together so one read always costs one row.
const site = 'https://yuquanle.github.io';
// One atomic statement enforces the site-wide budget across all edge locations.
const increment = `UPDATE visits SET
  total = total + 1,
  counts = json_set(counts, ?1, COALESCE(json_extract(counts, ?1), 0) + 1),
  today = CASE WHEN updated = date('now') THEN today + 1 ELSE 1 END,
  updated = date('now')
  WHERE id = 1 AND (updated IS NOT date('now') OR today < 25000)`;

export function regionCode(value) {
  return typeof value === 'string' && /^[A-Z]{2}$/.test(value) && value !== 'XX' ? value : 'ZZ';
}

const headers = {
  'Access-Control-Allow-Origin': site,
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff'
};
const empty = status => new Response(null, {status, headers});

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const origin = request.headers.get('Origin');
    if (origin && origin !== site) return empty(403);
    if (url.search || url.pathname !== '/views') return empty(404);
    try {
      if (request.method === 'POST') {
        // workerd can supply a ReadableStream even on an empty POST.
        if (origin !== site || request.headers.has('Content-Type') ||
            request.headers.has('Transfer-Encoding') || (request.headers.get('Content-Length') ?? '0') !== '0')
          return empty(403);
        if (request.headers.get('DNT') === '1' || request.headers.get('Sec-GPC') === '1' ||
            request.cf?.botManagement?.verifiedBot) return empty(204);
        const {success} = await env.BURST.limit({key: 'homepage-writes'});
        if (!success) return empty(429);
        const region = regionCode(request.cf?.country);
        const result = await env.DB.prepare(increment).bind('$.' + region).run();
        return empty(result.meta.changes === 1 ? 204 : 429);
      }
      if (request.method !== 'GET') return empty(405);
      const cache = globalThis.caches?.default;
      const hit = await cache?.match(url.href);
      if (hit) return hit;
      const {total, updated, counts: raw} = await env.DB.prepare('SELECT total, counts, updated FROM visits WHERE id = 1').first();
      const counts = JSON.parse(raw);
      delete counts.ZZ;
      const response = Response.json({total, updated, counts}, {
        headers: {...headers, 'Cache-Control': total ? 'public, max-age=300' : 'public, max-age=15'}
      });
      if (cache) ctx.waitUntil(cache.put(url.href, response.clone()).catch(() => {}));
      return response;
    } catch {
      return empty(503);
    }
  }
};
