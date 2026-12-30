import test from 'node:test';
import assert from 'node:assert/strict';
import {canRecord, normalizeStats, recordVisit} from '../assets/js/visitors.mjs';

const url = new URL('https://yuquanle.github.io/#publications');
test('Only normal visits to the production homepage count', () => {
  assert.equal(canRecord(url, {}, 0, 2000),true);
  for (const loc of ['http://localhost:4186/', 'https://yuquanle.github.io/other/', 'https://example.org/'])
    assert.equal(canRecord(new URL(loc), {}, 0, 2000),false);
  for (const flags of [{globalPrivacyControl:true},{doNotTrack:'1'},{webdriver:true}])
    assert.equal(canRecord(url, flags, 0, 2000),false);
  assert.equal(canRecord(url, {}, 3000, 2000),false);
  assert.equal(canRecord(url, {}, 3000, 3000),true);
});

test('A refresh reuses a local expiry only. Requests have no body, credentials or referrer', async t => {
  const values = new Map();
  const seen = [];
  const env = {
    location:url, window:{}, navigator:{}, document:{visibilityState:'visible',addEventListener(){},removeEventListener(){}},
    localStorage:{getItem:k=>values.get(k),setItem:(k,v)=>values.set(k,v)},
    fetch:async (target,options)=>{seen.push({target,options});return {ok:false}}
  };
  for (const [name, value] of Object.entries(env)) {
    const old = Object.getOwnPropertyDescriptor(globalThis,name);
    Object.defineProperty(globalThis,name,{value,configurable:true});
    t.after(()=>old ? Object.defineProperty(globalThis,name,old) : delete globalThis[name]);
  }
  t.mock.timers.enable({apis:['setTimeout']});
  const endpoint='https://example.org/views';
  recordVisit(endpoint);
  t.mock.timers.tick(1499);
  assert.equal(seen.length,0);
  t.mock.timers.tick(1);
  recordVisit(endpoint);
  t.mock.timers.tick(30000);
  assert.equal(seen.length,1);
  assert.equal(values.size,1);
  assert.ok(Number(values.get('yl-visit-until'))>Date.now());
  const [{target,options}]=seen;
  assert.equal(target,endpoint);
  assert.equal(options.method,'POST');
  assert.equal(options.body,undefined);
  assert.equal(options.credentials,'omit');
  assert.equal(options.referrerPolicy,'no-referrer');
});

test('Missing regional data never creates a fake dot, total or unique count', () => {
  const stats = {total:4,counts:{CN:2,US:1},updated:'2026-12-01'};
  assert.deepEqual(normalizeStats(stats,{CN:[106,32]}),{
    total:4, regions:2, updated:stats.updated, points:[['CN',106,32,2]]
  });
  assert.deepEqual(normalizeStats({total:0,counts:{},updated:null},{}),{
    total:0,regions:0,updated:null,points:[]
  });
  for (const invalid of [{total:2},{total:-1},{counts:{US:0}},{counts:null},{updated:null}])
    assert.throws(() => normalizeStats({...stats,...invalid}, {}));
});
