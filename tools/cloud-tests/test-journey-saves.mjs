import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {PGlite} from '@electric-sql/pglite';

const db=new PGlite();
try{
  await db.exec(`create role anon; create role authenticated; create schema auth;
    create table auth.users (id uuid primary key);
    create function auth.jwt() returns jsonb language sql stable as $$
      select coalesce(nullif(current_setting('request.jwt.claims',true),''),'{}')::jsonb $$;
    create function auth.uid() returns uuid language sql stable as $$ select nullif(auth.jwt()->>'sub','')::uuid $$;
    grant usage on schema auth to anon,authenticated;`);
  await db.exec(await readFile(new URL('../../supabase/migrations/20261202012339_meow_journey_saves.sql',import.meta.url),'utf8'));
  const a='11511111-1111-4111-8111-111111111111',b='22522222-2222-4222-8222-222222222222';
  await db.query('insert into auth.users values ($1),($2)',[a,b]);
  async function as(uid,{role='authenticated',anonymous=false}={}){
    await db.exec('reset role');
    await db.query("select set_config('request.jwt.claims',$1,false)",[JSON.stringify({sub:uid,is_anonymous:anonymous})]);
    await db.exec(role==='anon'?'set role anon':'set role authenticated');
  }
  const checkpoint=floor=>JSON.stringify({floor,weapon:'flameblade',difficulty:'blood'});
  const save=(uid,body)=>db.query('insert into public.meow_journey_saves (player_id,checkpoint) values ($1,$2::jsonb) returning revision',[uid,body]);
  const get=()=>db.query('select * from public.meow_journey_saves');
  const update=(uid,revision,payload)=>db.query(
    'update public.meow_journey_saves set checkpoint=$3::jsonb where player_id=$1 and revision=$2 returning revision,checkpoint',
    [uid,revision,payload]);
  await as(a);
  await assert.rejects(()=>save(a,checkpoint(100)),error=>error.code==='23514');
  await assert.rejects(()=>save(a,JSON.stringify({floor:7,weapon:'qilin'})),error=>error.code==='23514');
  assert.equal((await save(a,checkpoint(12))).rows[0].revision,1);
  await assert.rejects(()=>save(b,checkpoint(12)),error=>error.code==='42501');
  assert.equal((await update(a,1,checkpoint(63))).rows[0].revision,2);
  assert.equal((await update(a,1,checkpoint(28))).rows.length,0);
  assert.equal((await get()).rows[0].checkpoint.floor,63);
  await assert.rejects(()=>db.query('update public.meow_journey_saves set revision=8'),error=>error.code==='42501');
  await as(b);
  assert.equal((await get()).rows.length,0);
  assert.equal((await update(a,2,checkpoint(70))).rows.length,0);
  assert.equal((await save(b,checkpoint(72))).rows[0].revision,1);
  assert.equal((await get()).rows[0].player_id,b);
  await as(a,{anonymous:true});
  assert.equal((await get()).rows.length,0);
  await as(null,{role:'anon'});
  await assert.rejects(get,error=>error.code==='42501');
  console.log('Cloud save isolation, device conflict revisions, bounds and anonymous access verified in PostgreSQL.');
}finally{await db.close();}
