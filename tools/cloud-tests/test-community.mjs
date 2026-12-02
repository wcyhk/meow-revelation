import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {PGlite} from '@electric-sql/pglite';

const db=new PGlite();
await db.exec(`create role anon;create role authenticated;create schema auth;create schema realtime;
  create table auth.users(id uuid primary key);
  create function auth.jwt() returns jsonb language sql stable as $$select current_setting('request.jwt.claims')::jsonb$$;
  create function auth.uid() returns uuid language sql stable as $$select nullif(auth.jwt()->>'sub','')::uuid$$;
  grant usage on schema auth,realtime to anon,authenticated;
  create table realtime.messages(extension text);
  create function realtime.topic() returns text language sql stable as $$select current_setting('realtime.topic',true)$$;
  alter table realtime.messages enable row level security;
  grant select,insert on realtime.messages to authenticated;`);
for(const name of ['202611190001_player_rankings','20261202015408_meow_community_arena']){
  await db.exec(await readFile(new URL('../../supabase/migrations/'+name+'.sql',import.meta.url),'utf8'));
}
const ids=Array.from({length:4},()=>crypto.randomUUID());
const ticket=crypto.randomUUID().replaceAll('-','');
for(const id of ids)await db.query('insert into auth.users values($1)',[id]);
const setRole=async(uid,role='authenticated',anonymous=false)=>{
  await db.exec('reset role');
  await db.query("select set_config('request.jwt.claims',$1,false),set_config('realtime.topic',$2,false)",
    [JSON.stringify({sub:uid,is_anonymous:anonymous}),'meow:'+ticket]);
  await db.exec('set role '+role);
};
const one=async(query,...params)=>(await db.query(query,params)).rows[0].value;
const lantern=()=>one('select public.meow_offer_lantern(18::smallint,true) as value');
const totals=()=>one('select public.meow_lantern_totals() as value');
const arena=(make=false)=>one("select public.meow_arena_ticket($1,'coop',$2) as value",ticket,make);
await setRole(ids[0]);
assert.equal(await arena(true),'host');
await db.exec("insert into realtime.messages values('broadcast')");
await lantern();await lantern();
assert.deepEqual(await totals(),{total:1,goal:500,sightings:{}});
await setRole(ids[1]);
assert.equal(await one('select count(*)::int as value from realtime.messages'),0);
await assert.rejects(()=>db.exec("insert into realtime.messages values('broadcast')"),error=>error.code==='42501');
assert.equal(await arena(),'guest');
assert.equal(await one('select count(*)::int as value from realtime.messages'),1);
await lantern();
assert.deepEqual((await totals()).sightings,{});
await setRole(ids[2]);await lantern();
assert.equal(await arena(),null);
assert.equal(await one('select count(*)::int as value from realtime.messages'),0);
await setRole(ids[3],'authenticated',true);
assert.equal(await lantern(),false);
await setRole(null,'anon');
assert.deepEqual(await totals(),{total:3,goal:500,sightings:{18:3}});
await assert.rejects(()=>db.query('select * from meow_community.lanterns'),error=>error.code==='42501');
const run={id:crypto.randomUUID(),difficulty:'vigil',ruleset:'forest-1',highest_floor:50,cleared_ms:100000,
  elapsed_ms:101000,kills:80,weapon_id:'qilin',branch:null,result_status:'active',offline:true,
  revision:1,started_at:'2026-11-18T12:00:00Z',test_mode:false,practice:false};
await setRole(ids[0]);
await db.query('select public.meow_submit_run($1::jsonb)',[JSON.stringify(run)]);
const split=(elapsed=100000)=>one('select public.meow_submit_split($1,50::smallint,$2) as value',run.id,elapsed);
assert.equal(await split(90000),false);
assert.equal(await split(),true);
await setRole(ids[1]);
assert.equal(await split(),false);
await setRole(null,'anon');
assert.deepEqual((await db.query("select elapsed_ms from public.meow_split_ranking('vigil',50::smallint)")).rows,[{elapsed_ms:100000}]);
await db.close();
console.log('Lantern opt-in deduplication, three-player aggregation, verified splits and private room membership passed.');
