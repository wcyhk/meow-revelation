import assert from 'node:assert/strict';
import {EncounterPlan} from '../eclipse/encounter-plan.mjs';
import {stages} from '../eclipse/expedition.mjs?v=execution-guards-1';
import {visitorFor} from '../eclipse/monster-bestiary.mjs?v=boss-foundry-1';

assert.equal(stages.length,100);

for(const seed of [0,1,101,0x12345678,0x80000000,0xffffffff]){
  const plan=new EncounterPlan(seed);
  const resumed=new EncounterPlan(seed);
  const expected=stages.map(stage=>visitorFor(stage,seed));
  for(const stage of [...stages].reverse()){
    assert.equal(plan.visitor(stage),expected[stage.floor-1]);
    assert.equal(resumed.visitor(stage),plan.visitor(stage));
  }
  const eligible=stages.find(stage=>plan.visitor(stage));
  assert.ok(eligible);
  assert.equal(plan.visitor({...eligible,boss:true}),null);
  assert.equal(plan.visitor({...eligible,objective:{}}),null);
}

const seed=0xbbbe4ab2;
const first=new EncounterPlan(seed);
const replay=new EncounterPlan(seed);
const original=first.huntRoll(0,'western-rifle');
replay.huntRoll(2,'blue-corporal');
replay.huntRoll(22,'nether-bow');
assert.deepEqual(replay.huntRoll(0,'western-rifle'),original);
assert.notDeepEqual(first.huntRoll(5,'western-rifle'),original);
assert.notDeepEqual(first.huntRoll(0,'blue-corporal'),original);
assert.notDeepEqual(new EncounterPlan(seed+1).huntRoll(0,'western-rifle'),original);

const buckets=[0,0,0];
for(let index=0;index<1024;index++){
  const plan=new EncounterPlan(Math.imul(index,0x9e3779b9));
  const {offset,seconds}=plan.huntRoll(5,'blue-corporal');
  assert.ok(Number.isInteger(offset)&&offset>=0&&offset<=2);
  assert.ok(seconds>=3.6&&seconds<9.4);
  buckets[offset]++;
}
assert.ok(buckets.every(count=>count>=250&&count<=430),buckets.join(', '));

console.log('All 100 visitor slots retain the existing eligibility and roster. Relic hunt draws replay by seed, floor, and weapon across all three delay buckets.');
