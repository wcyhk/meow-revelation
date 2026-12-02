import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {PGlite} from '@electric-sql/pglite';

const db=new PGlite();
await db.exec(`create role anon;create role authenticated;create schema auth;create schema meow_community;
  create table auth.users(id uuid primary key);
  create function auth.jwt() returns jsonb language sql stable as $$select current_setting('request.jwt.claims')::jsonb$$;
  create function auth.uid() returns uuid language sql stable as $$select nullif(auth.jwt()->>'sub','')::uuid$$;
  grant usage on schema auth,meow_community to authenticated;
  grant usage on schema auth to anon;`);
const migration=await readFile(new URL('../../supabase/migrations/20261202031300_meow_boss_polish_poll.sql',import.meta.url),'utf8');
await db.exec(migration.replaceAll('2027-01-01','2200-01-01'));
const ids=[crypto.randomUUID(),crypto.randomUUID()];
for(const id of ids)await db.query('insert into auth.users values($1)',[id]);
const role=async(uid,name='authenticated',anonymous=false)=>{
  await db.exec('reset role');
  await db.query("select set_config('request.jwt.claims',$1,false)",[JSON.stringify({sub:uid,is_anonymous:anonymous})]);
  await db.exec('set role '+name);
};
const status=async()=>(await db.query('select public.meow_boss_polish_status() as result')).rows[0].result;
const vote=async candidate=>(await db.query('select public.meow_boss_polish_vote($1) as result',[candidate])).rows[0].result;
await role(null,'anon');
assert.equal((await status()).mine,null);
assert.equal((await status()).open,true);
await assert.rejects(()=>vote('floor-20'),error=>error.code==='42501');
await role(ids[0]);
await assert.rejects(()=>vote('floor-5'),error=>error.code==='22023');
assert.deepEqual((await vote('floor-20')).totals,{'floor-20':1});
assert.equal((await status()).mine,'floor-20');
assert.deepEqual((await vote('floor-40')).totals,{'floor-40':1});
await assert.rejects(()=>db.query('select * from meow_community.boss_polish_votes'),error=>error.code==='42501');
await role(ids[1],'authenticated',true);
await assert.rejects(()=>vote('floor-40'),error=>error.code==='42501');
await role(ids[1]);
assert.equal((await status()).mine,null);
assert.deepEqual((await vote('floor-40')).totals,{'floor-40':2});
await role(null,'anon');
assert.deepEqual((await status()).totals,{'floor-40':2});
assert.equal((await status()).mine,null);
await db.exec('reset role');
await db.exec(migration
  .replace(/create table[\s\S]*?create function public.meow_boss_polish_status\(\)/,'create or replace function public.meow_boss_polish_status()')
  .replace('create function public.meow_boss_polish_vote','create or replace function public.meow_boss_polish_vote')
  .replaceAll('2027-01-01','2000-01-01'));
await role(ids[0]);
assert.equal((await status()).open,false);
await assert.rejects(()=>vote('floor-80'),error=>error.code==='22023');
assert.deepEqual((await status()).totals,{'floor-40':2});
await db.close();
console.log('One vote per authenticated account, safe changes before deadline, expiry and public aggregate-only results passed.');
