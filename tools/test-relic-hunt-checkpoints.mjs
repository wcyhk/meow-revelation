import assert from 'node:assert/strict';
import {EncounterPlan} from '../eclipse/encounter-plan.mjs';
import {JourneyCheckpoints} from '../eclipse/journey-checkpoints.mjs?v=boss-borrow-1';
import {RelicHunt} from '../eclipse/relic-hunt.mjs';

const seed=0x8e11a37d;
const level=8;
const weapon={id:'western-rifle'};
const encounterPlan=new EncounterPlan(seed);
const game={level,encounterPlan};
const roll=encounterPlan.huntRoll(level,weapon.id);
const hunt=new RelicHunt(game,weapon);
assert.equal(hunt.floor,level+1+roll.offset);
assert.equal(hunt.remaining,roll.seconds);
hunt.remaining-=1.25;
const pending=hunt.checkpoint();

const data=new Map();
const storage={getItem:key=>data.get(key)??null,setItem:(key,value)=>data.set(key,value)};
const checkpoints=new JourneyCheckpoints(storage);
const save={floor:10,difficulty:'vigil',weapon:weapon.id,relics:[],hunted:[],skills:[],
  routeSeed:seed,arenaSeed:0,hp:8,ms:1000,kills:1,redraws:0,flags:{},training:{},journal:[]};
assert.equal(checkpoints.save(save),true);
assert.equal(new JourneyCheckpoints(storage).data.latest.pendingHunt,undefined);
assert.equal(checkpoints.save({...save,pendingHunt:pending}),true);
const restored=new JourneyCheckpoints(storage).data.latest;
const continued=new RelicHunt({level:restored.floor,encounterPlan:new EncounterPlan(restored.routeSeed)},weapon,restored.pendingHunt);
assert.deepEqual(continued.checkpoint(),pending);

assert.equal(checkpoints.save({...save,pendingHunt:{...pending,weapon:'blue-corporal'}}),false);
assert.equal(checkpoints.save({...save,pendingHunt:{...pending,floor:10.5}}),false);
assert.equal(checkpoints.save({...save,pendingHunt:{...pending,remaining:10}}),false);
assert.equal(checkpoints.save({...save,pendingHunt:{...pending,remaining:0}}),false);
const replacement=new RelicHunt(game,{id:'blue-corporal'},pending);
assert.deepEqual(replacement.checkpoint(),new RelicHunt(game,{id:'blue-corporal'}).checkpoint());

hunt.state='arriving';
assert.equal(hunt.checkpoint(),null);
assert.equal(checkpoints.save({...save,pendingHunt:null}),true);
assert.equal(new JourneyCheckpoints(storage).data.latest.pendingHunt,null);
const fixture=new RelicHunt({level},weapon);
assert.ok(fixture.floor>=level+1&&fixture.floor<=level+3);
assert.ok(fixture.remaining>=3.6&&fixture.remaining<9.4);

console.log('Legacy, pending and empty hunt checkpoints load. Resuming keeps the existing eligibility floor and countdown.');
