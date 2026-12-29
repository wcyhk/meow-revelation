import assert from 'node:assert/strict';
import {validJourney} from '../eclipse/journey-checkpoints.mjs';
import {MirrorMemory,decodeRelay,encodeRelay,isRelayBreak,sampleGhost} from '../eclipse/journey-modes.mjs';
import {BattleReadability,urgentThreat} from '../eclipse/battle-readability.mjs';

const snapshot={floor:25,difficulty:'vigil',weapon:'qilin',relics:['moon'],hunted:[],
  routeSeed:123,arenaSeed:55,hp:100,ms:156000,kills:128,redraws:0,flags:{story:'試'},
  journal:[{title:'貓',record:'燈',chapter:'林'}],training:{},skills:[]};
assert.equal(validJourney(snapshot),false);
assert.equal(validJourney(snapshot,true),true);
assert.deepEqual(decodeRelay(encodeRelay(snapshot)),snapshot);
assert.equal(decodeRelay(encodeRelay(snapshot)+'!'),null);
assert.equal(decodeRelay(''),null);
assert.throws(()=>encodeRelay({...snapshot,floor:26}));
assert.equal(isRelayBreak(75),true);
assert.equal(isRelayBreak(100),false);
assert.deepEqual(sampleGhost({time:4,points:[[1,115,-65],[3,130,-41]]},2),{x:12.25,z:-5.3});
assert.equal(sampleGhost({time:4,points:[[1,0,0],[3,1,1]]},5),null);

const mirror=new MirrorMemory();
const weapon={id:'qilin',spell:{action:'wall'}};
mirror.remember(weapon,'strike','line');
mirror.remember(weapon,'strike','arc');
mirror.remember(weapon,'skill','wall');
assert.deepEqual(mirror.moves(weapon),['lance','sweep','prison']);
assert.deepEqual(new MirrorMemory(mirror.actions).moves(weapon),mirror.moves(weapon));

const near={kind:'line',x:0,z:0,radius:4,width:.5,angle:0,delay:.45,damage:8};
const friendly={...near,delay:.05,friendly:{credit:'skill'}};
const far={kind:'circle',x:10,z:8,radius:1,delay:.02,damage:12};
assert.equal(urgentThreat([friendly,far,near],{x:1,z:.25}),near);
assert.equal(urgentThreat([friendly,far,{...near,windup:{interrupted:true}}],{x:1,z:.25}),null);

const warnings=[];
const overlay=Object.create(BattleReadability.prototype);
const canvas={hidden:false};
const ctx=new Proxy(Object.create(null),{get:()=>()=>{}});
const owner={x:2,z:0,hp:50};
const hazard={x:10,z:10,kind:'circle',radius:1,delay:.65,damage:20,owner};
const view={width:400,height:700,project:()=>({x:NaN,y:310})};
Object.assign(overlay,{canvas,ctx,next:0,pinged:new WeakSet(),game:{
  state:'play',view,hero:{x:0,z:0},hazards:[hazard],audio:{edgeWarning:pan=>warnings.push(pan)},
}});
overlay.render(50);
assert.equal(canvas.hidden,true);
assert.deepEqual(warnings,[]);
view.project=()=>({x:485,y:340});
overlay.render(88);
assert.equal(canvas.hidden,true,'bright orange 2D outlines and off-screen arrows remain hidden');
assert.deepEqual(warnings,[.86]);
console.log('Journey checkpoint variants, Unicode relay, personal route interpolation, combat echo and warning priority passed.');
