import assert from 'node:assert/strict';
import {arms} from '../eclipse/armory.mjs';
import {bossCueProfile,bossEffect,bossEffectsFor,bossEffectShapes,bossWarmEffects} from '../eclipse/boss-vfx.mjs';
import {enemySpec,patterns,stages} from '../eclipse/expedition.mjs';
import {chapterStage} from '../eclipse/journey-checkpoints.mjs';
import {twinSpec} from '../eclipse/lantern-route.mjs';
import {monsterBattle,monsterCatalogue} from '../eclipse/monster-bestiary.mjs';
import {difficulties,modeStage} from '../eclipse/nightfall.mjs';
import {relicHunterSpec} from '../eclipse/relic-hunt.mjs';
import {moonPincerPreview} from '../eclipse/warden-moon-assist.mjs';
import {moonSlashPattern} from '../eclipse/warden-moon-slash.mjs';
import {wardenReinforcementSpecs,wardenSummonPattern} from '../eclipse/warden-reinforcements.mjs';
import {telegraph} from '../eclipse/threats.mjs';
import {auroraLeviathan,orbitalLance,spellAsset,spellAssets,spellLoaders} from '../eclipse/spell-library.mjs';

const placements=new Set(['aim','line','self','projectile']);
function verify(pattern,phase,spec={}){
  const label=[spec.name,pattern,phase].filter(Boolean).join(' / ');
  const profile=bossEffect(pattern,phase,spec);
  assert(profile,label+' needs a spell effect');
  const asset=spellAssets.get(profile.id);
  assert(asset?.type==='scene-object',label+' needs a scene-object asset');
  assert(['00gamedevs','chiro-vfx'].includes(asset.source)&&typeof spellLoaders[profile.id]==='function',
    label+' needs a loader from an approved library');
  assert(placements.has(profile.placement),label+' needs known placement');
  const maxDuration=profile.id===auroraLeviathan?1.62:1.5;
  assert(profile.duration>0&&profile.duration<=maxDuration,label+' needs a short effect');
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
      const shapes=bossEffectShapes(pattern,effect);
      for(const shape of shapes){
        const {id}=bossEffect(pattern,phase,spec,shape);
        assert.equal(id,spellAsset(id,shape,spec.effect),spec.name+' must cast the same asset that it preloads');
        assert(preload.has(id),spec.name+' must preload '+id);
      }
    }
  }
  for(const event of ['entrance','phase','defeat']){
    const cue=bossCueProfile(spec,event,spec.finalWarden?2:0);
    assert.equal(cue.id,spellAsset(cue.id,'area',cue.effect));
    if(event!=='phase'||spec.phases.length)assert(preload.has(cue.id),spec.name+' must preload '+cue.id);
  }
}
for(const pattern of [moonSlashPattern,moonPincerPreview,wardenSummonPattern]){
  const profile=verify(pattern,2,warden);
  for(const shape of bossEffectShapes(pattern,profile))
    assert(bossEffectsFor(warden).includes(bossEffect(pattern,2,warden,shape).id));
}
for(const pattern of ['cleave','eclipse']){
  assert.equal(new Set([0,1,2].map(phase=>verify(pattern,phase,warden).id)).size,3);
}
assert.equal(bossEffect('moonSlash',2,warden,'line').id,'starblade-cataclysm');
assert.equal(bossEffect('wardenSummon',2,warden,'area').id,'astral-gate');
assert.equal(bossEffect('eclipse',1,warden,'area').id,orbitalLance);
assert.equal(bossEffect('eclipse',1,warden,'line').id,'charged-beam');
assert.ok(bossEffectsFor(warden).includes(orbitalLance));
assert.equal(bossEffect('cross',0,{effect:'ice'},'line').id,'continuous-beam');
assert.equal(bossEffect('spiral',0,reinforcement[2],'projectile').id,'spiral-gale');
const waterBoss={effect:'water',attacks:['ring','cross','feathers']};
const aurora=spellAssets.get(auroraLeviathan);
assert.equal(aurora.source,'chiro-vfx');
assert.equal(aurora.fallback,'tidal-surge');
assert.equal(spellAssets.get(aurora.fallback).source,'00gamedevs');
assert.equal(spellAsset(aurora.fallback,'area','water'),aurora.fallback);
assert.equal(bossEffect('ring',0,waterBoss,'area').id,auroraLeviathan);
assert(bossEffectsFor(waterBoss).includes(auroraLeviathan),'the water boss ring preloads Aurora Leviathan');
assert.equal(bossEffect('ring',0,{effect:'fire'},'area').id,'astral-convergence');
for(const [shape,expected] of [['line','continuous-beam'],['projectile','plasma-bolt']]){
  const id=spellAsset(auroraLeviathan,shape,'water');
  assert.equal(id,expected);
  assert.equal(spellAssets.get(id).source,'00gamedevs');
}
for(const pattern of Object.keys(patterns)){
  const spec={name:'coverage',effect:'fire',tint:0xffaa66,chapterTrial:true};
  const owner={kind:'boss',x:0,z:0,spec,summons:0,hp:4};
  const game={stage:{ bearing:.3, room:6, zone:{color:spec.tint,effect:spec.effect} },hazards:[],
    view:{warning(){}},bound(){},isBlocked:()=>false};
  telegraph(game,pattern,owner,{x:3,z:4},{owner,delay:1,damage:1,radius:2,phase:1});
  const shapes=bossEffectShapes(pattern,bossEffect(pattern,1,spec));
  for(const hazard of game.hazards){
    const shape=hazard.kind==='line'||hazard.kind==='cone'?'line':hazard.kind==='release'?'projectile':'area';
    assert(shapes.includes(shape),pattern+' must preload this actual '+hazard.kind+' hazard');
  }
}
const tribunal=modeStage(stages[94],mode);
const judges=[enemySpec(tribunal,'boss'),twinSpec(tribunal)];
const warmed=bossWarmEffects(judges,tribunal.floor);
for(const id of ['darkchain-detonation','starblade-cataclysm','soul-siphon','pulse-beam','golden-chain-rain',
  'prism-parry','arc-ray','ice-shatter','shockwave','thunder-strike','wind-vortex','magma-fissure','sustained-arc']){
  assert(warmed.has(id)&&spellLoaders[id],`The twins warm ${id} before the first attack or tablet shatter`);
}
assert(!bossWarmEffects(judges).has('golden-chain-rain'),'story lookahead only prepares opening attacks');
console.log(`${regular.length} regular patterns, ${bosses.length} boss variants, ${hunters.length} hunters and all Warden phases covered.`);
