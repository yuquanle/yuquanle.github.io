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
  const timer = setTimeout(() => controller.abort(), method==='POST'?15000:8000);
  try {
    const response = await fetch(url, {...options, method, signal:controller.signal, keepalive:method==='POST'});
    if (!response.ok) throw Error('Statistics unavailable');
    if (method === 'GET') return await response.json();
  } finally {
    clearTimeout(timer);
  }
}

// Only race reads. If a POST reply is lost, a second write could count the same visit twice.
export function createReader(endpoint, backup) {
  let pending;
  let expires=0;
  async function probe(url) {
    const data=await request(url,'GET');
    normalizeStats(data,{});
    return {url,data};
  }
  function findRoute() {
    if (!backup || endpoint===backup) return probe(endpoint);
    return new Promise((resolve,reject)=>{
      let backupStarted=false;
      let failures=0;
      const fallback=()=>{
        if (backupStarted) return;
        backupStarted=true;
        probe(backup).then(resolve,fail);
      };
      const timer=setTimeout(fallback,900);
      function fail(error) {
        clearTimeout(timer);
        if (++failures===2) reject(error);
        else fallback();
      }
      probe(endpoint).then(result=>{clearTimeout(timer);resolve(result)},fail);
    });
  }
  return function read() {
    if (!pending || Date.now()>=expires) {
      expires=Date.now()+30000;
      pending=findRoute().catch(error=>{pending=null;throw error});
    }
    return pending;
  };
}

function blocked() {
  let until;
  try { until=Number(localStorage.getItem(key)) } catch {}
  return !canRecord(location,navigator,until,Date.now());
}

export function recordVisit(read) {
  if (window.top!==window.self || blocked()) return;
  let timer, busy=false, attempts=0, done=false;
  function stop() {
    done=true;
    clearTimeout(timer);
    document.removeEventListener('visibilitychange',schedule);
    window.removeEventListener('online',schedule);
  }
  function schedule() {
    clearTimeout(timer);
    if (!done && !busy && document.visibilityState==='visible')
      timer=setTimeout(send,1500);
  }
  async function send() {
    if (blocked() || attempts>=3) return stop();
    if (document.visibilityState!=='visible' || navigator.onLine===false) return;
    busy=true;
    let route;
    try {
      ++attempts;
      route=await read();
    } catch {
      busy=false;
      if (attempts>=3) return stop();
      if (document.visibilityState==='visible') timer=setTimeout(send,attempts===1?10000:45000);
      return;
    }
    stop();
    // Recheck after awaiting the network in case another tab won the race.
    if (blocked()) return;
    try { localStorage.setItem(key, String(Date.now()+cooldown)) } catch {}
    await request(route.url,'POST').catch(()=>{});
  }
  document.addEventListener('visibilitychange',schedule);
  window.addEventListener('online',schedule);
  schedule();
}

export function normalizeStats(data, labels) {
  const {total, counts, updated} = data;
  if (!Number.isSafeInteger(total) || total < 0 || !counts || typeof counts !== 'object'
      || Array.isArray(counts) || (total === 0 ? updated !== null : !/^\d{4}-\d{2}-\d{2}$/.test(updated)
      || !Number.isFinite(Date.parse(updated)) || new Date(updated).toISOString().slice(0,10)!==updated))
    throw Error('Invalid aggregate');
  const points = [];
  let sum = 0;
  for (const [region, n] of Object.entries(counts)) {
    if (!/^[A-Z]{2}$/.test(region) || !Number.isSafeInteger(n) || n < 1) throw Error('Invalid region');
    sum += n;
    const coords=labels?.[region];
    if (Array.isArray(coords) && coords.length===2 && coords.every(Number.isFinite)
        && Math.abs(coords[0])<=180 && Math.abs(coords[1])<=90) points.push([region,...coords,n]);
  }
  if (sum > total) throw Error('Invalid totals');
  return {total, updated, regions:Object.keys(counts).length, points};
}

export function snapshotStats(raw) {
  try {
    const data=JSON.parse(raw);
    if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}Z$/.test(data.captured) || !Number.isFinite(Date.parse(data.captured))) return null;
    return {...normalizeStats(data,data.labels),captured:data.captured,labels:data.labels};
  } catch {return null}
}

export async function getVisitors(read,saved) {
  const labels = new URL('../data/region-labels.json', import.meta.url);
  const {data}=await read();
  if (saved && (data.total<saved.total || data.updated<saved.updated)) return saved;
  let places=saved?.labels || {};
  if (Object.keys(data.counts).some(code=>!places[code]))
    places=await request(labels,'GET').catch(()=>places);
  return normalizeStats(data,places);
}
