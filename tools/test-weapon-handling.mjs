import assert from 'node:assert/strict';
import {handlingMove,reclaimHealth,prepareReprisal,recoilOil} from '../eclipse/weapon-handling.mjs';
import {openingRelics,skinTechnique} from '../eclipse/relic-tactics.mjs';
import {validJourney,JourneyCheckpoints} from '../eclipse/journey-checkpoints.mjs';
import {slotStores} from '../eclipse/local-expedition-slots.mjs';
const base={shape:'arc',width:1.5,reach:1,wind:.24,step:.12,force:1.1};
const hero={x:1,z:2,vx:4,vz:0,combo:1,moveSpeed:5,maxHp:100,hp:76,lanternOut:0,braceOil:1,braceDown:{time:.3}};
const spear={weapon:{id:'qilin',form:'spear'},isBlocked:()=>true};
assert.equal(handlingMove(spear,base,hero,1,0).shape,'line');
assert.ok(handlingMove({weapon:{form:'sword'},isBlocked:()=>false},base,hero,1,0).step>base.step);
const foe={hp:47,x:2,z:2};
prepareReprisal(hero,foe,100,76,5);
assert.equal(reclaimHealth(hero,foe,5.2,'basic',{move:{shape:'arrow'}}),0);
assert.ok(reclaimHealth(hero,foe,5.2,'basic',{move:{shape:'line'}})>7);
assert.equal(reclaimHealth(hero,foe,5.3,'basic',{move:{shape:'line'}}),0);
assert.equal(recoilOil(hero),true);
assert.equal(recoilOil(hero),false);
const pool=[{id:'a',reach:2},{id:'b',reach:2.2},{id:'c',reach:2.8},{id:'d',reach:6.1}];
assert.deepEqual(openingRelics(pool,'b').map(item=>item.id),['b','d','a']);
const stats={spellDamage:100,spellRadius:5};
skinTechnique(stats,'focused');
assert.ok(Math.abs(stats.spellDamage-114)<.001);
assert.ok(Math.abs(stats.spellRadius-4.3)<.001);
const save={floor:10,difficulty:'vigil',weapon:'qilin',relics:[],hunted:[],routeSeed:1,arenaSeed:2,hp:96,ms:1,kills:3,
  redraws:0,flags:{},training:{},journal:[],skills:[]};
const key='meow.journey-checkpoints.v1',memory=new Map([[key,JSON.stringify({version:1,latest:save,chapterTwo:null})]]);
const storage={getItem:name=>memory.get(name),setItem:(name,value)=>memory.set(name,value)};
const checkpoints=new JourneyCheckpoints(storage);
assert.deepEqual(checkpoints.recovery(),save);
assert.equal(JSON.parse(memory.get(key)).version,2);
assert.ok(validJourney({...save,spellTuning:'focused',pausedSchools:['fire']}));
assert.equal(validJourney({...save,spellTuning:'bad'}),false);
assert.equal(checkpoints.save({...save,floor:20}),true);
assert.deepEqual(checkpoints.recovery(),save);
const interruptedMemory=new Map([[key,JSON.stringify({version:2,latest:save,chapterTwo:null})]]);
let blocked=true;
const limited={
  getItem:name=>interruptedMemory.get(name)??null,
  setItem(name,value){if(blocked)throw new Error('Storage quota exceeded');interruptedMemory.set(name,value);},
};
const interrupted=slotStores(limited,'main').checkpoints;
assert.equal(interrupted.save({...save,floor:20}),false);
assert.equal(interrupted.storagePending,true);
slotStores(limited,'two');
const returned=slotStores(limited,'main').checkpoints;
assert.equal(returned.data.latest.floor,20,'An interrupted save survives switching away from the slot');
assert.equal(returned.storagePending,true);
blocked=false;
returned.refresh();
assert.equal(returned.storagePending,false);
assert.equal(new JourneyCheckpoints(limited).data.latest.floor,20,'Refreshing retries the new checkpoint');

const otherTab=new JourneyCheckpoints({
  getItem:name=>interruptedMemory.get(name)??null,
  setItem:(name,value)=>interruptedMemory.set(name,value),
});
blocked=true;
assert.equal(returned.save({...save,floor:40}),false);
assert.equal(otherTab.save({...save,floor:30}),true);
blocked=false;
returned.refresh();
assert.equal(returned.storagePending,false);
otherTab.refresh();
assert.equal(otherTab.data.latest.floor,40,'Retry saves a higher checkpoint after a write from another tab');

blocked=true;
assert.equal(returned.save({...save,floor:50,savedAt:100}),false);
const newerChapter={...save,floor:50,savedAt:200,weapon:'western-rifle'};
assert.equal(otherTab.save(newerChapter),true);
returned.refresh();
assert.equal(returned.storagePending,false,'A newer saved checkpoint clears the local pending state');
assert.deepEqual(returned.data,{latest:newerChapter,chapterTwo:newerChapter});

console.log('Weapon handling, rank perks, reserved draw, casting trade-off, and readable pre-update backup passed.');
