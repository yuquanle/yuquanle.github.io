import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import worker from '../tools/visitors/worker.mjs';
import relay from '../tools/visitors/relay/public/_worker.js';

const site = 'https://yuquanle.github.io';
const route = 'https://example.org/views';
function fixture() {
  const db = new DatabaseSync(':memory:');
  db.exec(readFileSync(new URL('../tools/visitors/schema.sql', import.meta.url), 'utf8'));
  const env = {
    DB: {prepare(sql) {
      const q = db.prepare(sql);
      return {
        first: () => q.get(),
        bind(value) {return {run: () => ({meta:q.run({'1':value})})}}
      };
    }},
    BURST: {limit: async () => ({success:true})}
  };
  const get = () => worker.fetch(new Request(route), env);
  const post = (country, headers={}, body, url=route) => {
    const request = new Request(url, {method:'POST',headers:{Origin:site,...headers},body});
    request.cf = {country};
    return worker.fetch(request, env);
  };
  return {db, env, get, post};
}

test('Aggregate by country with unknowns included only in the total',async () => {
  const {db, get, post} = fixture();
  assert.deepEqual(await (await get()).json(), {total:0, counts:{}, updated:null});
  for (const code of ['CN','CN','JP',undefined,'XX','T1','invalid']) {
    assert.equal((await post(code)).status,204);
  }
  const {total, counts, updated} = await (await get()).json();
  assert.equal(total,7);
  assert.deepEqual(counts,{CN:2,JP:1});
  assert.equal(updated,new Date().toISOString().slice(0,10));
  assert.equal(db.prepare('SELECT count(*) AS n FROM visits').get().n,1);
  db.close();
});

test('Reject cross-site, non-empty, arbitrary URL, opted-out and excessive submissions',async () => {
  const {db,env,get,post} = fixture();
  assert.equal((await post('CN',{Origin:'https://attacker.example'})).status,403);
  assert.equal((await post('CN',{},'US')).status,403);
  assert.equal((await post('CN',{'Content-Length':'8'})).status,403);
  assert.equal((await post('CN',{},null,route+'?id=bad')).status,404);
  for (const key of ['DNT','Sec-GPC']) assert.equal((await post('CN',{[key]:'1'})).status,204);
  env.BURST.limit = () => ({success:false});
  assert.equal((await post('CN')).status,429);
  assert.equal((await (await get()).json()).total,0);
  db.close();
  assert.equal((await get()).status,503);
});

test('Backup forwards only the counter route and shares the primary budget and privacy checks',async t => {
  const {db,env,get,post}=fixture();
  t.after(()=>db.close());
  const bound={COUNTER:{fetch:request=>worker.fetch(request,env)}};
  const submit=(headers={},address=route)=>{
    const request=new Request(address,{method:'POST',headers:{Origin:site,...headers}});
    request.cf={country:'CN'};
    return relay.fetch(request,bound);
  };
  assert.equal((await submit({Origin:'https://invalid.example'})).status,403);
  assert.equal((await submit({},route+'?extra=1')).status,404);
  assert.equal((await relay.fetch(new Request(route,{method:'DELETE'}),bound)).status,405);
  assert.equal((await submit({'Sec-GPC':'1'})).status,204);
  assert.equal((await submit({'Content-Type':'text/plain'})).status,403);
  assert.equal((await submit()).status,204);
  assert.equal((await post('JP')).status,204);
  const response=await relay.fetch(new Request(route,{headers:{Origin:site}}),bound);
  assert.equal(response.headers.get('Access-Control-Allow-Origin'),site);
  assert.deepEqual(await response.json(),await (await get()).json());
  assert.deepEqual((await (await get()).json()).counts,{CN:1,JP:1});
  env.BURST.limit=()=>({success:false});
  assert.equal((await submit()).status,429);
  assert.equal((await (await get()).json()).total,2);
});

test('Site budget is enforced globally and rolls over at UTC midnight',async () => {
  const {db,get,post} = fixture();
  db.exec("UPDATE visits SET today=24999,updated=date('now')");
  assert.equal((await post('DE')).status,204);
  assert.equal((await post('US')).status,429);
  db.exec("UPDATE visits SET updated=date('now','-1 day')");
  assert.equal((await post('US')).status,204);
  assert.equal((await (await get()).json()).total,2);
  db.close();
});
