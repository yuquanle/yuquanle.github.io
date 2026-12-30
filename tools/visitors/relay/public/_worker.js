// Only forward public statistics requests to the existing Worker via its service binding.
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname !== '/views' || url.search) return new Response(null, {status:404});
    if (request.method !== 'GET' && request.method !== 'POST') return new Response(null, {status:405});
    const origin = request.headers.get('Origin');
    if ((origin || request.method === 'POST') && origin !== 'https://yuquanle.github.io')
      return new Response(null, {status:403});
    return env.COUNTER.fetch(request);
  }
};
