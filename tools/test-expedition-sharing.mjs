import test from 'node:test';
import assert from 'node:assert/strict';
import {completedConditions,encodeBossTrail,encodeBossTrial,makeBossTrial,readBossTrail,readBossTrial} from '../eclipse/expedition-sharing.mjs';
import {bossGuideLinks} from '../eclipse/boss-guide-links.mjs';
import {blessings} from '../eclipse/blessings.mjs';

const bosses=[{id:'floor-5'}];
const weapons=[
  {id:'pole',reach:3.2,spell:'stamp'},
  {id:'bow',reach:6.5,spell:'arc'},
  {id:'axe',reach:2.4,spell:'slam'},
];

test('friend movement export only accepts finite coordinates and a known arena',()=>{
  const route={id:'floor-5',points:[[-.6,6.4],[0,6],[.8,5],[1.5,3]],seed:34589,difficulty:'blood'};
  const code=encodeBossTrail(route);
  assert.deepEqual(readBossTrail(code,bosses),route);
  assert.equal(readBossTrail(encodeBossTrail({...route,id:'other'}),bosses),null);
  assert.equal(readBossTrail(encodeBossTrail({...route,points:[[1,2],[1,20],[1,3]]}),bosses),null);
});

test('shared rules preserve a deterministic melee draw and cap actual total blessing ranks',()=>{
  const trial=makeBossTrial({boss:bosses[0],weapon:weapons[1],seed:321,phase:1,nearOnly:true,limit:3,
    ranks:new Map(blessings.slice(0,7).map(item=>[item.id,3]))},weapons);
  assert.notEqual(trial.weapon,'bow');
  assert.equal(trial.ranks.reduce((count,[,rank])=>count+rank,0),3);
  const code=encodeBossTrial(trial);
  assert.deepEqual(readBossTrial(code,bosses,weapons,()=>2),trial);
  assert.equal(readBossTrial(code,bosses,weapons,()=>0),null);
  assert.equal(readBossTrial(encodeBossTrial({...trial,weapon:'bow'}),bosses,weapons,()=>2),null);
});

test('one relic, arena-only and no downs remain independent conditions',()=>{
  assert.deepEqual(completedConditions({downs:0,weapons:new Set(['bow']),invalidBossDamage:false,bossWins:20}),
    ['noDown','counter','oneRelic']);
  assert.deepEqual(completedConditions({downs:1,weapons:new Set(['bow','pole']),invalidBossDamage:false,bossWins:19}),[]);
  assert.deepEqual(completedConditions({downs:1,weapons:new Set(['bow']),invalidBossDamage:true,bossWins:20}),['oneRelic']);
});

test('guide metadata covers all fixed bosses with distinct four-language video ids and chapters',()=>{
  assert.deepEqual(Object.keys(bossGuideLinks).map(Number),Array.from({length:20},(_,i)=>(i+1)*5));
  for(const {since,videos,spans} of Object.values(bossGuideLinks)){
    assert.ok(Number.isFinite(Date.parse(since)));
    assert.equal(new Set(videos).size,4);
    assert.ok(videos.every(id=>/^[a-zA-Z0-9_-]{11}$/.test(id)));
    assert.ok(spans.length>=4);
    assert.ok(spans.every(([,second])=>Number.isInteger(second)&&second>=0&&second<180));
  }
});
