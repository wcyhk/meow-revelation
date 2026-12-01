import assert from 'node:assert/strict';
import {arms} from '../eclipse/armory.mjs';
import {bossEffect,bossEffectsFor} from '../eclipse/boss-vfx.mjs';
import {enemySpec,patterns,stages} from '../eclipse/expedition.mjs';
import {chapterStage} from '../eclipse/journey-checkpoints.mjs';
import {twinSpec} from '../eclipse/lantern-route.mjs';
import {monsterBattle,monsterCatalogue} from '../eclipse/monster-bestiary.mjs';
import {difficulties,modeStage} from '../eclipse/nightfall.mjs';
import {relicHunterSpec} from '../eclipse/relic-hunt.mjs';
import {effects} from '../eclipse/vendor/00gamedevs/catalogue.mjs';
import {moonPincerPreview} from '../eclipse/warden-moon-assist.mjs';
import {moonSlashPattern} from '../eclipse/warden-moon-slash.mjs';
import {wardenReinforcementSpecs,wardenSummonPattern} from '../eclipse/warden-reinforcements.mjs';

const catalogue=new Map(effects.map(effect=>[effect.id,effect]));
const placements=new Set(['aim','line','self','projectile']);
function verify(pattern,phase,spec={}){
  const label=[spec.name,pattern,phase].filter(Boolean).join(' / ');
  const profile=bossEffect(pattern,phase,spec);
  assert(profile,label+' needs a spell effect');
  const asset=catalogue.get(profile.id);
  assert(asset?.type==='scene-object',label+' needs a scene-object asset');
  assert(placements.has(profile.placement),label+' needs known placement');
  assert(profile.duration>0&&profile.duration<=1.5,label+' needs a short effect');
  if(profile.placement==='projectile'){
    assert.equal(asset.category,'projectile',label);
    assert.equal(asset.playback,'continuous',label);
  }
  return profile;
}

const regular=Object.keys(patterns).map(pattern=>verify(pattern,0));
assert.equal(new Set(regular.map(profile=>profile.id)).size,regular.length);
assert.equal(bossEffect('unknown'),null);
assert.equal(bossEffect('relic-signature'),null);
for(const pattern of ['arenaBait','counterCharge','flush','seal'])verify(pattern,0);
const mode=difficulties.abyss;
const story=stages.filter(stage=>stage.boss).map(stage=>enemySpec(modeStage(stage,mode),'boss'));
const twins=stages.map(stage=>twinSpec(modeStage(stage,mode))).filter(Boolean);
const visitors=monsterCatalogue.map(entry=>monsterBattle(entry,70,mode));
const hunters=arms.filter(arm=>arm.guardian).map(weapon=>relicHunterSpec(weapon,70,mode));
const warden=story.at(-1);
const reprise=enemySpec(modeStage(chapterStage(stages.at(-1),true),mode),'boss');
const reinforcement=wardenReinforcementSpecs(mode);
const bosses=[...story,...twins,...visitors,...hunters,...reinforcement,reprise];
for(const spec of bosses){
  const preload=new Set(bossEffectsFor(spec));
  const moves=new Set([...spec.attacks,spec.finishing,spec.lastFinishing,spec.reinforcementMove].filter(Boolean));
  if(spec.relicWeapon)moves.add('relic-signature');
  for(const pattern of moves){
    for(const phase of spec.finalWarden?[0,1,2]:[0]){
      const effect=verify(pattern,phase,spec);
      assert(preload.has(effect.id),spec.name+' must preload '+effect.id);
    }
  }
}
for(const pattern of [moonSlashPattern,moonPincerPreview,wardenSummonPattern]){
  assert(bossEffectsFor(warden).includes(verify(pattern,2,warden).id));
}
for(const pattern of ['cleave','eclipse']){
  assert.equal(new Set([0,1,2].map(phase=>verify(pattern,phase,warden).id)).size,3);
}
console.log(`${regular.length} regular patterns, ${bosses.length} boss variants, ${hunters.length} hunters and all Warden phases covered.`);
