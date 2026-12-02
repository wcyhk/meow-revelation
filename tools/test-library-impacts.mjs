import assert from 'node:assert/strict';
import {arms} from '../eclipse/armory.mjs';
import {spellAsset,spellLoaders} from '../eclipse/spell-library.mjs';

globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
const {Scenery}=await import('../eclipse/scenery.mjs');
const expected=[
  ['cannon','impact-frame'],
  ['hundun','interactive-ground-fog'],
  ['nether-sword','anime-flame-shield'],
  ['blood-axe','smoke-column'],
];

for(const [weaponId,id] of expected){
  const weapon=arms.find(arm=>arm.id===weaponId);
  assert.ok(weapon,weaponId);
  assert.equal(typeof spellLoaders[id],'function',id+' has a library loader');
  const drawn=[];
  const view=Object.create(Scenery.prototype);
  view.feedback={subdued:false};
  view.combatSpellFx={cue(...args){drawn.push(args);return true;}};
  const point={x:-2.35,y:.61,z:1.17};
  const aim={dx:-.8,dz:.6};
  const cue={weapon,aim};
  view.relicImpactVfx(cue,point);
  view.relicImpactVfx(cue,{x:4,z:-3});
  assert.equal(drawn.length,1,id+' plays once per skill on confirmed contact');
  assert.deepEqual(drawn[0].slice(0,2),[id,point],id+' keeps its original asset and confirmed position');
  assert.equal(drawn[0][7].angle,Math.atan2(aim.dz,aim.dx),id+' uses real aim');
  if(id!=='impact-frame')assert.equal(drawn[0][7].primary,true,id+' is visible in the mobile draw budget');
}

assert.equal(spellAsset('soul-siphon','line','blood'),'soul-siphon','The blood axe keeps its directional claw visual');
console.log('Four native 00GameDevs effects run once at real weapon contact with matching position and aim.');
