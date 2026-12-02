import assert from 'node:assert/strict';
import {arms} from '../eclipse/armory.mjs?v=emberlight-1';
import {blessings} from '../eclipse/blessings.mjs?v=boss-borrow-1';
import {compareRelics} from '../eclipse/relic-swap-comparison.mjs';

const spear=arms.find(weapon=>weapon.id==='qilin');
const bow=arms.find(weapon=>weapon.id==='stormbow');
const base={floor:5,relics:[],training:{}};
const [spearBase,bowBase]=compareRelics(spear,bow,base);
assert.ok(bowBase.reach>spearBase.reach);
assert.equal(spearBase.cooldown,spear.cooldown);
assert.equal(bowBase.active,null);

const relics=Object.freeze(['reach','wind','moon','shell','conductor'].map(id=>blessings.find(relic=>relic.id===id)));
const training=Object.freeze({focus:2});
const [spearBuild,bowBuild]=compareRelics(spear,bow,{...base,relics,training});
assert.ok(spearBuild.reach>spearBase.reach);
assert.ok(spearBuild.windup<spearBase.windup);
assert.ok(spearBuild.cycle<spearBase.cycle);
assert.ok(bowBuild.cooldown<bowBase.cooldown);
assert.equal(spearBuild.active.id,'frostlance');
assert.equal(bowBuild.active.id,'rail');
assert.ok(spearBuild.fusions.some(fusion=>fusion.id==='counter'));
const [spearPinned,bowPinned]=compareRelics(spear,bow,{...base,relics,training,fusionPin:'counter'});
assert.equal(spearPinned.active.id,'counter');
assert.equal(bowPinned.active.id,'counter');
const [spearMissingPin]=compareRelics(spear,bow,{...base,relics,training,fusionPin:'steam'});
assert.equal(spearMissingPin.active.id,'frostlance');

for(const weapon of arms){
  const [equipped,candidate]=compareRelics(spear,weapon,{...base,relics,training});
  assert.equal(equipped.weapon,spear);
  assert.equal(candidate.weapon,weapon);
  for(const stat of ['reach','windup','cycle','cooldown']){
    assert.ok(Number.isFinite(candidate[stat])&&candidate[stat]>0,`${weapon.id}: ${stat}`);
  }
  assert.ok(candidate.windup<candidate.cycle);
}
console.log(`Relic comparison verified for ${arms.length} relics, including blessing and training modifiers and pinned fusions.`);
